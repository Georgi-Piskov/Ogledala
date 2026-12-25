/* ============================================================
   Връзка между екраните — по образеца на „Залата на огледалата“ (GitHub Pages, без акаунти).
   · Три публични MQTT релета едновременно; ако едно не работи, играта върви през другите.
   · Състоянието S е „запазено“ съобщение {s,sig} на всяко реле + в браузъра на Водещия. sig = SHA-256(ключ + '|' + JSON).
   · S има номер rev — печели по-високият. Екран не пише, преди да е заредил играта (HYD).
   · Екран без ключа на Водещия е екран за играчите: не пише състояние, а праща заявки (act),
     които записва „водещият екран“ — последно ползваният екран на Водещия.
   · Показалци (ptr), сигнали (ping), живо влачене (drag) и камера (cam) не са в състоянието.
   Стаята е отделна за Броренторм и за всеки храм (window.TEMPLE); хешът на ключа е общ за тях (отделен от Залата). Ключът е в dm-key.json и не се качва никъде.
   ============================================================ */
/* dmHash2: втори ключ на Водещия (за втория компютър на Георги, 25.12.2026). Важат и двата; при синхронизиране на ядрото този ред да се запази. */
const PG={ room:ROOM, dmHash:'4556c1b693d6cb3ff5a0a6119fd7c1fe77c52ac72d3118b87865f5ae2f9ba6c4', dmHash2:'195bc27781a84df6b4e7d3bb3331774edf9bb663e28b616c092198192b28f839',
  urls:(window.__mqttUrls||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt']),
  cl:[], key:null, got:false, chain:Promise.resolve(), fixT:null, bad:false };
let HYD=false, maxRev=0, myAct=0, pendingSave=false, netT=null, lastPub=0, lastCamTs=0;
let FATAL=false, netT0=0, offSince=0, dmGone=0, netWasOff=false;
const PEERS={}, NS={rx:{act:0,dm:0,drag:0},tx:0,pubs:0,snaps:0,err:''};

async function sha256hex(t){ const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)); return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join(''); }
/* вика се от boot.js преди всичко друго: грешен или липсващ ключ = екран за играчите */
async function checkKey(){ if(IS_PLAYER) return; let k=(location.hash.match(/[#&]dm=([^&]+)/)||[])[1]||'', ok=false;
  try{ k=decodeURIComponent(k); const kh=await sha256hex(k); ok=kh===PG.dmHash||kh===PG.dmHash2; }catch(e){}
  if(ok) PG.key=k; else { IS_PLAYER=true; PG.bad=true; } }
/* Отпечатък, който е еднакъв на всички екрани на Водещия и който играч не може да сметне: SHA-256(ключ + текст).
   За нива, които трябва да скрият нещо в общото състояние (например коя е вярната вещ). Самият ключ не излиза от ядрото. При играч връща null. */
async function dmSeal(text){ if(IS_PLAYER||!PG.key) return null; try{ return await sha256hex(PG.key+'|seal|'+String(text)); }catch(e){ return null; } }
/* темите на всеки храм са отделни: друго начало и друга стая */
const pgTopic=t=>(TPL?'temple-'+TPL.id:'brorentorm')+'/'+PG.room+'/'+t;
const pgOn=()=>PG.cl.some(c=>c.connected);
function pgPub(t,obj,qos){ let msg; try{ msg=JSON.stringify(obj); }catch(e){ return 0; } let n=0; PG.cl.forEach(c=>{ if(c.connected){ try{ c.publish(pgTopic(t),msg,{qos:qos||0,retain:false}); n++; }catch(e){} } }); if(n) NS.tx++; return n; }
function liveOut(topic,obj){ return pgPub(topic,obj,0); }
function pgPubState(){ if(IS_PLAYER||!HYD||!PG.key||!pgOn()) return; let j; try{ j=JSON.stringify(S); }catch(e){ return; }
  PG.chain=PG.chain.then(async()=>{ const sig=await sha256hex(PG.key+'|'+j), msg='{"s":'+j+',"sig":"'+sig+'"}'; let n=0; PG.cl.forEach(c=>{ if(c.connected){ try{ c.publish(pgTopic('state'),msg,{qos:1,retain:true}); n++; }catch(e){} } }); if(n) NS.pubs++; }).catch(e=>{ NS.err=String(e&&e.message||e).slice(0,80); }); }
const okState=n=>!!n&&n.v===SCHEMA&&!!n.maps&&typeof n.rev==='number';
function newer(n){ return n.rev>(S.rev|0)||(n.rev===(S.rev|0)&&String(n.wid||'')>String(S.wid||'')); }
function incoming(n){ if(!okState(n)) return; if(n.rev>maxRev) maxRev=n.rev; if(!newer(n)) return; if(!IS_PLAYER&&drag&&drag.k!=='pan') return;
  /* първото състояние, което екранът получава, е запазеното: старите реплики, ефекти и стъпки в него не се разиграват наново */
  if(!PG.first){ PG.first=true; markSeen(n); }
  mergeIncoming(n); if(!IS_PLAYER){ try{ lastJSON=JSON.stringify(S); localStorage.setItem(KEY,lastJSON); }catch(e){} } syncTools(); }
async function pgState(m){ const st=m&&m.s; if(!okState(st)) return; NS.snaps++;
  if(IS_PLAYER){ PG.got=true; incoming(st); netStatus(); return; }
  let ok=false; try{ ok=(await sha256hex(PG.key+'|'+JSON.stringify(st)))===m.sig; }catch(e){}
  if(ok){ PG.got=true; incoming(st); }
  else if(st.rev>=(S.rev|0)&&!(st.rev===S.rev&&st.wid===S.wid)){ /* състояние без подписа на Водещия: не се приема и се връща истинското */
    if(st.rev>maxRev) maxRev=st.rev; NS.err='чуждо състояние — върнато'; clearTimeout(PG.fixT); PG.fixT=setTimeout(()=>{ if(HYD) save(true); },400); } }
function pgMsg(topic,payload){ let m; try{ m=JSON.parse(payload.toString()); }catch(e){ return; } const t=topic.slice(topic.lastIndexOf('/')+1);
  if(t==='state') pgState(m);
  else if(t==='act'){ NS.rx.act++; onAct(m); }
  else if(t==='dm'){ if(m&&m.cid&&m.cid!==CID){ NS.rx.dm++; seePeer(m.cid,m.act); } }
  else if(t==='ptr'){ if(m&&m.cid&&(m.cid!==CID||(m.x===null&&m.by&&m.by!==CID))) ptrIn(m); }
  else if(t==='ping'){ if(m&&m.id&&m.cid!==CID) pingIn(m); }
  else if(t==='drag'){ if(!m||!m.cid||m.cid===CID||!m.d) return; NS.rx.drag++; pRecv({type:'drag',cid:m.cid,data:m.d}); }
  else if(t==='cam'){ if(IS_PLAYER&&m&&m.ts>lastCamTs&&M){ lastCamTs=m.ts; flyToZone(m.zone); } } }
function pgUp(){ netStatus(); if(IS_PLAYER){ setTimeout(netStatus,4600); return; }
  setTimeout(()=>{ if(!HYD) hydrated(); if(!(S.rev>0)) save(true); else pgPubState(); beat(); },HYD?1200:2400); }
function hydrated(){ if(HYD) return; HYD=true; if(pendingSave){ pendingSave=false; save(true); } netLabel(); }
function pgStart(){
  netT0=performance.now();
  if(IS_PLAYER){ HYD=true; warn('Свързване с играта…'); if(PG.bad) toast('Това не е адресът на Водещия — отварям екрана за играчите.'); }
  const sc=document.createElement('script'); sc.src='vendor/mqtt.min.js';
  sc.onerror=()=>{ fatal('Връзката с другите екрани не се зареди.'); hydrated(); };
  sc.onload=()=>{ if(!window.mqtt||typeof mqtt.connect!=='function'){ fatal('Връзката с другите екрани не се зареди.'); hydrated(); return; }
    PG.urls.forEach((u,i)=>{ let c; try{ c=mqtt.connect(u,{clientId:'br'+CID+i+Math.random().toString(36).slice(2,6),clean:true,keepalive:30,reconnectPeriod:2500,connectTimeout:9000,queueQoSZero:false,resubscribe:false}); }catch(e){ NS.err=String(e).slice(0,80); return; }
      c._u=u; PG.cl.push(c);
      c.on('connect',()=>{ c.subscribe(pgTopic('#'),{qos:1},err=>{ if(err){ NS.err='абонамент: '+String(err.message||err).slice(0,60); return; } pgUp(); }); });
      c.on('message',pgMsg); c.on('close',()=>netStatus()); c.on('error',e=>{ NS.err=String(e&&e.message||e).slice(0,80); }); }); };
  document.head.appendChild(sc);
  setTimeout(()=>{ if(!pgOn()&&!HYD) hydrated(); netStatus(); },10000);
  /* запазеното състояние се опреснява редовно: реле, което го е изгубило или е било изключено, го получава пак */
  setInterval(()=>{ if(!IS_PLAYER&&HYD&&pgOn()) pgPubState(); },20000);
  setInterval(()=>{ beat(); netStatus(); },3000); }

/* ---------- Няколко екрана на Водещия: заявките на играчите записва само последно ползваният ---------- */
function seePeer(cid,act){ if(!cid||cid===CID) return; const was=!!PEERS[cid]&&Date.now()-PEERS[cid].seen<10000; PEERS[cid]={act:+act||0,seen:Date.now()}; if(!was){ netStatus(); beat(); } }
function dmPeers(){ const t=Date.now(); return Object.keys(PEERS).filter(k=>t-PEERS[k].seen<10000); }
function isLeader(){ for(const k of dmPeers()){ const a=PEERS[k].act||0; if(a>myAct||(a===myAct&&k>CID)) return false; } return true; }
function beat(){ if(IS_PLAYER) return; pgPub('dm',{cid:CID,act:myAct}); }
function touch(){ if(IS_PLAYER) return; const t=Date.now(), first=t-myAct>1500; myAct=t; if(first) beat(); }
addEventListener('pointerdown',touch,true); addEventListener('keydown',touch,true);
/* при играчите „свързан“ значи, че и екранът на Водещия е на линия (той се обажда на всеки 3 секунди) */
function netLabel(){ const el=document.getElementById('net'); if(!el) return; const on=pgOn(), n=IS_PLAYER?0:dmPeers().length, dm=!IS_PLAYER||dmPeers().length>0; let t=on?(IS_PLAYER?(dm?'свързан':'без Водещ'):(HYD?'синхронизация':'зареждане…')):'офлайн'; if(n) t+=' · Водещ ×'+(n+1);
  el.textContent=t; el.title=n?('Отворени са '+(n+1)+' екрана на Водещия. Ходовете на играчите записва екранът, който си ползвал последно.'):(IS_PLAYER&&on&&!dm?'Свързан си, но екранът на Водещия не е на линия.':''); el.classList.toggle('ok',on&&HYD&&!n&&dm); el.classList.toggle('warn',n>0||(on&&!dm)); }
function warn(t){ if(FATAL) return; const el=document.getElementById('warn'); if(!el) return; el.textContent=t||''; el.style.display=t?'block':'none'; }
/* съобщение, което остава на екрана, с бутон за презареждане */
function fatal(msg){ FATAL=true; if(window.__fatal) window.__fatal(msg); }
/* състоянието на връзката с думи, на двата екрана: няма връзка · Водещият още не е отворил играта · Водещият не е на линия */
function netStatus(){ netLabel(); if(FATAL||!netT0) return; const on=pgOn(), now=performance.now(); let t='';
  if(on){ if(netWasOff){ netWasOff=false; toast('Връзката е възстановена.'); } offSince=0; } else if(!offSince) offSince=now;
  if(!on){ if(now-offSince>5000&&now-netT0>9000){ netWasOff=true; t=IS_PLAYER?'Няма връзка с играта. Провери интернета — страницата ще се свърже сама.':'Няма връзка — промените не стигат до играчите. Провери интернета; страницата ще се свърже сама.'; } else if(IS_PLAYER&&!PG.got) t='Свързване с играта…'; }
  else if(IS_PLAYER){ const dm=dmPeers().length>0; if(dm) dmGone=0; else if(!dmGone) dmGone=now;
    if(!PG.got) t=now-netT0>4500?'Водещият още не е отворил играта. Щом я отвори, картата ще се появи сама.':'Свързване с играта…';
    else if(!dm&&now-dmGone>9000) t='Водещият не е на линия в момента. Играта ще продължи сама, щом се върне.'; }
  warn(t); }

/* ---------- Зареждане и запис ---------- */
function load(){ let st=null; if(!IS_PLAYER){ try{ const j=localStorage.getItem(KEY); if(j) st=JSON.parse(j); }catch(e){} } /* играчът винаги тръгва от това, което издаде Водещият */
  S=migrate(st); maxRev=S.rev|0; try{ lastJSON=JSON.stringify(S); }catch(e){} }
let saveT=null;
/* всяко записване вдига номера на версията (rev) над най-големия видян — печели последното действие, без да зависим от часовниците */
function save(immediate){ if(IS_PLAYER) return; if(Object.isFrozen(S)) S=thaw(S); if(!HYD){ pendingSave=true; return; } histBefore();
  S.v=SCHEMA; S.rev=Math.max(S.rev|0,maxRev)+1; maxRev=S.rev; S.wid=CID; S.ts=Date.now(); clearTimeout(saveT); saveT=setTimeout(persist,immediate?0:60); }
function persist(){ try{ lastJSON=JSON.stringify(S); localStorage.setItem(KEY,lastJSON); }catch(e){} netPush(); }
/* към релетата — най-много около 4 пъти в секунда; живото движение върви отделно по тема drag */
function netPush(){ if(IS_PLAYER||!HYD||netT) return; const dt=performance.now()-lastPub; netT=setTimeout(()=>{ netT=null; lastPub=performance.now(); pgPubState(); },Math.max(40,250-dt)); }

/* ---------- Заявки от играчите ---------- */
const SEEN_ACT=new Set();
function sendAct(d){ const m={cid:CID,n:Math.random(),d}; pgPub('act',m,1); }
function onAct(m){ if(IS_PLAYER||!HYD||!m||m.cid===CID||!m.d) return; const id=m.cid+':'+m.n; if(SEEN_ACT.has(id)) return; SEEN_ACT.add(id); if(SEEN_ACT.size>5000) SEEN_ACT.clear();
  if(!isLeader()) return; const d=m.d;
  try{ if(d.type==='move') pRecv({type:'move',cid:m.cid,data:d.data}); else if(d.type==='shape') shapeAct(d.data); }catch(e){ console.warn('act',e); } }

/* ---------- ↶ Назад: състоянието преди всяко действие на екрана на Водещия (последните 40) ---------- */
const HIST=[]; let lastJSON=null, lastSaveAt=0, undoing=false;
function histBefore(){ if(undoing) return; const t=performance.now(), gap=t-lastSaveAt; lastSaveAt=t; if(gap<400||!lastJSON) return; if(HIST[HIST.length-1]===lastJSON) return; HIST.push(lastJSON); if(HIST.length>40) HIST.shift(); syncUndo(); }
function syncUndo(){ const b=document.getElementById('bUndo'); if(b) b.disabled=!HIST.length; }
function undo(){ if(IS_PLAYER||!HIST.length) return; touch(); const j=HIST.pop();
  try{ const prev=migrate(JSON.parse(j)); prev.rev=Math.max(S.rev|0,maxRev); undoing=true; drag=null; S=prev;
    if(S.view!==M.id) switchMap(S.view,false); else { fogRebuild(); buildAll(); buildSave(); buildStepBar(); }
    save(true); toast('Върнах една стъпка назад.'); }catch(e){ console.warn('undo',e); }
  undoing=false; lastSaveAt=performance.now(); syncUndo(); syncTools(); }

/* ---------- Диагностика (Shift+D) ---------- */
function diagText(){ const pe=dmPeers().length; let sz=0; try{ sz=JSON.stringify(S).length; }catch(e){}
  return 'релета: '+(PG.cl.length?PG.cl.map(c=>{ let h=c._u; try{ h=new URL(c._u).host.replace(/^broker\./,'').replace(/:\d+$/,''); }catch(e){} return h+(c.connected?' ✓':' ✗'); }).join(' · '):'няма')+(HYD?'':' · зарежда…')
    +'\nполучени: заявки '+NS.rx.act+', Водещ '+NS.rx.dm+', влачене '+NS.rx.drag+', състояния '+NS.snaps+' · пратени '+NS.tx+' · публикувани състояния '+NS.pubs+' · версия '+(S?S.rev:0)+' · '+Math.round(sz/1024)+' KB'
    +'\nекрани на Водещия: '+(pe+(IS_PLAYER?0:1))+(IS_PLAYER?'':(isLeader()?' · този записва ходовете на играчите':' · ходовете записва друг екран'))+'\nстая: '+(IS_LOCAL?'местна проба ('+ROOM.slice(ROOM0.length+1)+') — не е истинската игра':'на играта')+(NS.err?'\nбележка: '+NS.err:''); }
let diagOn=false; setInterval(()=>{ const d=document.getElementById('diag'); if(!d) return; d.style.display=diagOn?'block':'none'; if(diagOn) d.textContent=diagText(); },1000);
addEventListener('keydown',e=>{ const tg=e.target&&e.target.tagName; if(tg==='INPUT'||tg==='TEXTAREA') return; if(e.shiftKey&&(e.key==='D'||e.key==='Д'||e.code==='KeyD')) diagOn=!diagOn; });
