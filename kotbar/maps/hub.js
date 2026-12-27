/* Хъбът на „Островът на Котбар“: островът отгоре, върху гърба на жива костенурка, която плува (виж края на файла). Оттук Водещият влиза в стаите и мести знака „партито е тук“.
   Обикалянето е свободно (временно решение, виж kotbar-ostrov.md): знакът отива, където го пратиш; препоръчаният ред е 1 → 4.
   На екрана на играчите има само картината, знакът, изминатият път и огън на прага на минатите стаи — без имена, числа и обяснения.
   Играч може да посочи място („Натам?“): това е само предложение — там светва кръг, а дали партито тръгва, решава Водещият.
   Стая, чиято карта още не е заредена (няма я в maps/levels.js), не се отваря; щом се появи, бутонът ѝ става сам. */

/* Местата (части от W/H на assets/khub_base.jpg — островът върху костенурката, 1024 × 1536, главата е горе).
   at = къде стои знакът; way = пътят от мястото до кръстопътя на долната тераса (от стая в стая се минава през нея);
   fire = прагът, където гори огънят на мината стая; poly = очертанието. Имената, номерата и текстовете ги вижда само Водещият.
   Кое къде е: Пристанът — долните стълби; Залата на трофеите — оградените руини с арките и басейна горе; Стаята на късмета —
   площадката с кръглия фонтан; Арената — широката долна тераса; Сметката — постройката с червения покрив.
   Числата идват от assets/src/khub_turtle/turtle_build.py (там са в точки). */
const HUB_PL=[
 {id:'dock',n:'⚓',name:'Пристанът',kind:'начало',at:[.471,.779],way:[[.471,.749],[.467,.713]],fire:null,
  poly:[[.396,.745],[.547,.745],[.547,.807],[.396,.807]],
  read:'Лодката опира в камък, не в пясък. Бряг няма: стените излизат право от водата, зелени до височината на прилива и сиви нагоре. Къс кей, едно колче за въжето и врата без крило. Зад нея — малка стая без покрив: няколко делви, плетен кош, сандък с изгнил капак. От стената ви гледа седнала котка, издялана в камъка.',
  dm:'<b>Начало.</b> Тук партито слиза от лодката. Островът е само стаи — няма двор и няма пътеки отвън. Всички коридори излизат в голямата зала с колоните, така че от стая в стая се минава през нея. Покриви няма, затова всичко се вижда отгоре.<br><b>Ред (временно):</b> свободно обикаляне; препоръчан ред 1 → 2 → 3 → 4 — наученото в първите две стаи служи в Арената и в Сметката. Докато партито само минава през голямата зала, подът ѝ е гол камък; Арената се буди, когато ти решиш.'},
 {id:'trophy',n:1,name:'Залата на трофеите',kind:'проучване',battle:'trophy',at:[.467,.424],way:[[.467,.456],[.467,.483],[.467,.521],[.525,.555],[.525,.618],[.479,.645],[.467,.659],[.467,.713]],fire:[.436,.486],
  poly:[[.340,.294],[.596,.294],[.596,.474],[.340,.474]],
  read:'Дълга зала без покрив. От двете страни — сводести ниши, във всяка по една каменна поставка, а в дъното още три под голяма седнала котка. Дъждът е мил плочите с години и редовете, издълбани по тях, пак се четат.',
  dm:'<b>Проучване, не бой.</b> Плочите под трофеите са сметководната книга на ловец, който е и измамник — някои лъжат и това личи по самите глави. Сред трофеите са четирите вида котки от Арената: който гледа внимателно, научава слабостите им. Цените по плочите са уликата за Сметката.'},
 {id:'luck',n:2,name:'Стаята на късмета',kind:'загадка',battle:'luck',at:[.420,.615],way:[[.444,.635],[.479,.645],[.467,.659],[.467,.713]],fire:[.408,.638],
  poly:[[.256,.542],[.410,.522],[.535,.522],[.674,.529],[.674,.624],[.592,.626],[.547,.650],[.395,.650],[.344,.624],[.256,.624]],
  read:'Кръгла стая. Осем каменни котки седят в кръг по стената, всяка на своя поставка, и всички гледат към средата. Там, в пода, е нареден цвят от светли и тъмни камъчета, а около него — четири котки, които се гонят в кръг.',
  dm:'<b>Загадка.</b> Късметът тук не се създава, а се мести. Наградата от стаята е „хвърлям с Барона“: веднъж в Арената партито избира следващия под, вместо да чака реда (в панела на Арената това са бутоните за ръчен избор).'},
 {id:'arena',n:3,name:'Арената',kind:'бой',battle:'arena',at:[.330,.708],way:[[.467,.713]],fire:[.383,.733],
  poly:[[.217,.678],[.383,.678],[.391,.684],[.547,.684],[.555,.678],[.684,.678],[.684,.734],[.637,.742],[.549,.742],[.395,.742],[.322,.721],[.234,.706]],
  read:'Най-голямата зала на острова. Шест дебели колони, на всяка — седнала котка. Подът е от големи плочи, а от двете страни няма нищо: плочите свършват и долу е морето. Между плочите се вижда тънка, много права фуга.',
  dm:'<b>Бой.</b> Подът се сменя всеки рунд — шипове, лава, сняг, лед; четири големи котки, по една у дома на всеки под. Всичко е в раздел „Капани“ на картата на Арената.<br>Всички коридори излизат тук. Докато партито само минава, залата спи.'},
 {id:'bill',n:4,name:'Сметката',kind:'пазарене',battle:'bill',at:[.631,.325],way:[[.631,.303],[.598,.286],[.562,.285],[.562,.322],[.521,.361],[.518,.400],[.467,.456],[.467,.483],[.467,.521],[.525,.555],[.525,.618],[.479,.645],[.467,.659],[.467,.713]],fire:[.668,.306],
  poly:[[.601,.316],[.715,.316],[.715,.408],[.601,.408]],
  read:'Последната стая мирише на восък и стара кожа. Рафтове с рабоши — нарязани пръчки, вързани на снопове — до тавана, който го няма; стомни, наредени като войници. По средата — каменна маса, по-голяма от легло, и нищо върху нея.',
  dm:'<b>Пазарене с високи залози.</b> Котбар е „къщата“. Залозите са неща, които болят, а не монети. Той лъже за нещо в сделката — как да се хване, пише в плочите от Залата на трофеите.'}
];
const HUB_GOLD='232,197,108';

/* местни за екрана: знакът, който върви по пътя, и това, което мишката сочи */
let hubWalk=null, hubSeenTs=-1, hubHover=null, hubSea=null, hubSeaTry=0, hubSoft=null, hubShade=null;

function hubSt(){ const ms=S&&S.maps&&S.maps.hub; return ms?ms.isle:null; }
function hubPl(id){ return HUB_PL.find(p=>p.id===id)||null; }
function hubReady(p){ return !!(p&&p.battle&&MAPS[p.battle]); }
/* пътят между две места: до голямата зала по коридора на едното и нагоре по коридора на другото */
function hubRoute(a,b){ const A=hubPl(a), B=hubPl(b); if(!A||!B) return []; if(a===b) return [[A.at[0]*W,A.at[1]*H]]; /* двата пътя водят до кръстопътя; общият им край се изрязва, за да не слиза знакът до терасата и да се връща по същите камъни */ const wa=A.way||[], wb=B.way||[], eq=(p,q)=>p[0]===q[0]&&p[1]===q[1]; let k=0; while(k<wa.length&&k<wb.length&&eq(wa[wa.length-1-k],wb[wb.length-1-k])) k++; const cut=Math.max(0,k-1); return [A.at].concat(wa.slice(0,wa.length-cut),wb.slice(0,wb.length-k).reverse(),[B.at]).map(p=>[p[0]*W,p[1]*H]); }
function hubLen(pts){ let L=0; for(let i=1;i<pts.length;i++) L+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]); return L; }
/* точка и посока на разстояние d по начупена линия */
function hubAlong(pts,d){ for(let i=1;i<pts.length;i++){ const dx=pts[i][0]-pts[i-1][0], dy=pts[i][1]-pts[i-1][1], l=Math.hypot(dx,dy)||1e-6; if(d<=l||i===pts.length-1){ const k=Math.max(0,Math.min(1,d/l)); return [pts[i-1][0]+dx*k,pts[i-1][1]+dy*k,dx/l,dy/l]; } d-=l; } return [pts[0][0],pts[0][1],1,0]; }

/* ---------- действия на Водещия ---------- */
function hubGo(id,by){ if(IS_PLAYER) return; const st=hubSt(), p=hubPl(id); if(!st||!p) return; S.maps.hub.zoneActive=id; if(st.at===id){ save(true); buildScene(); return; }
  st.at=id; st.ts=Date.now(); st.ask=null; st.path=(st.path||[]).concat(id).slice(-10); log(`📍 Партито е при „${p.name}“${by?` — посочи ${esc(by)}`:''}.`); save(true); buildScene(); }
function hubEnter(id){ if(IS_PLAYER) return; const p=hubPl(id); if(!hubReady(p)){ toast('Тази стая още няма карта.'); return; } hubGo(id); goMap(p.battle); }
function hubDone(id){ if(IS_PLAYER) return; const st=hubSt(), p=hubPl(id); if(!st||!p||!p.battle) return; const i=st.done.indexOf(id); if(i>=0) st.done.splice(i,1); else st.done.push(id); log(i>=0?`„${p.name}“ пак е отворена сметка.`:`✓ „${p.name}“ е мината.`,i>=0?'':'good'); save(true); buildScene(); }
function hubCam(id){ if(IS_PLAYER) return; flyToZone(id); pushCam(id); }
function hubReset(){ if(IS_PLAYER) return; const st=hubSt(); if(!st) return; st.at='dock'; st.path=['dock']; st.done=[]; st.ask=null; st.ts=Date.now(); S.maps.hub.zoneActive='dock'; log('⛵ Островът — отначало: партито е на пристана.'); save(true); buildScene(); }
/* играч сочи място: предложение, което чака Водещия (не мести знака само) */
function hubSuggest(id,by){ if(IS_PLAYER) return; const st=hubSt(), p=hubPl(id); if(!st||!p||st.at===id) return; st.ask={to:id,by:String(by||'Гост').slice(0,24),ts:Date.now()}; log(`🧭 ${esc(st.ask.by)} сочи към „${p.name}“.`); toast(`${st.ask.by} сочи към „${p.name}“.`); save(true); buildScene(); }
function hubAskYes(){ if(IS_PLAYER) return; const st=hubSt(); if(!st||!st.ask) return; const a=st.ask; st.ask=null; hubGo(a.to,a.by); }
function hubAskNo(){ if(IS_PLAYER) return; const st=hubSt(); if(!st||!st.ask) return; st.ask=null; save(true); buildScene(); }
/* костенурката: плува или е спряла — важи за всички екрани */
function hubSwim(){ if(IS_PLAYER) return; const st=hubSt(); if(!st) return; st.stop=st.stop?0:1; log(st.stop?'🐢 Костенурката спира.':'🐢 Костенурката заплува.'); save(true); buildScene(); }
function hubResetAsk(){ if(IS_PLAYER) return; askConfirm({icon:'⛵',title:'Островът — отначало?',text:'Знакът се връща на пристана, пътят и отметките „мината“ се изтриват. Картите на стаите не се пипат.',yes:'Отначало',no:'Не',onYes:hubReset}); }

/* ---------- раздел „Сцена“ на Водещия ---------- */
function hubScene(){ const st=hubSt(); if(!st) return ''; const ms=S.maps.hub, cur=hubPl(st.at)||HUB_PL[0]; const rooms=HUB_PL.filter(p=>p.battle), nDone=rooms.filter(p=>st.done.includes(p.id)).length;
  let h=`<div class="card" id="hubCard" style="border-color:var(--gold)"><div class="zhead"><div class="ticon">📍</div><div class="tname" id="hubAt">Партито е при: ${cur.name}</div><span class="pill" id="hubCnt">${nDone} от ${rooms.length} минати</span></div>`
   +`<p class="muted" style="margin:6px 0 0">Обикалянето е свободно: знакът отива, където го пратиш, а играчите виждат само него и изминатия път. Препоръчан ред: 1 → 2 → 3 → 4. На прага на мината стая гори огън.</p>`
   +`<div class="row"><button class="btn sm warn" id="hubReset" onclick="hubResetAsk()">⟲ Отначало</button></div></div>`
   +`<div class="card" id="hubSwim"><div class="zhead"><div class="ticon">🐢</div><div class="tname">Костенурката</div><span class="pill ${st.stop?'':'rev'}" id="hubSwimSt">${st.stop?'спряла':'плува'}</span></div><div class="row"><button class="btn sm ${st.stop?'ok':''}" id="hubSwimBtn" onclick="hubSwim()">${st.stop?'▶ Да заплува':'⏸ Да спре'}</button></div></div>`;
  if(st.ask&&hubPl(st.ask.to)) h+=`<div class="card" id="hubAsk" style="border-color:#1f5a38"><div class="zhead"><div class="ticon">🧭</div><div class="tname"><b>${esc(st.ask.by)}</b> сочи към „${hubPl(st.ask.to).name}“</div></div><div class="row"><button class="btn sm ok" id="hubAskYes" onclick="hubAskYes()">📍 Тръгваме</button><button class="btn sm danger" id="hubAskNo" onclick="hubAskNo()">✗ Не</button></div></div>`;
  HUB_PL.forEach(p=>{ const act=ms.zoneActive===p.id, here=st.at===p.id, ok=hubReady(p), done=st.done.includes(p.id);
   h+=`<div class="card zone ${act?'active':''}" id="hubP_${p.id}" onclick="setActiveZone('${p.id}')"><div class="zhead"><div class="znum">${p.n}</div><div class="zname">${p.name}</div>`
     +(p.battle?(ok?`<button class="btn sm ok" id="hubIn_${p.id}" onclick="event.stopPropagation();hubEnter('${p.id}')">⚔ Влез</button>`:`<span class="pill" id="hubNo_${p.id}" title="Картата на тази стая още не е в maps/levels.js">няма карта</span>`):'')
     +`<span class="pill ${here?'rev':''}">${here?'тук':done?'мината':p.kind}</span></div>`;
   if(act) h+=`<div class="readaloud">${p.read}</div><div class="dmnote">${p.dm}</div><div class="row">`
     +(here?'':`<button class="btn sm ok" id="hubHere_${p.id}" onclick="event.stopPropagation();hubGo('${p.id}')">📍 Партито е тук</button>`)
     +(p.battle?`<button class="btn sm" id="hubDone_${p.id}" onclick="event.stopPropagation();hubDone('${p.id}')">${done?'↺ Не е мината':'✓ Мината'}</button>`:'')
     +`<button class="btn sm" id="hubCam_${p.id}" onclick="event.stopPropagation();hubCam('${p.id}')">🎥 Насочи екраните</button></div>`;
   h+=`</div>`; });
  return h; }

/* ---------- рисуване: старият вид (с 0 накрая). Рисува се, докато листовете не са дошли; новият е в края на файла ---------- */
function hubSoftSpr(){ if(hubSoft) return hubSoft; const c=document.createElement('canvas'); c.width=c.height=128; const q=c.getContext('2d'); const g=q.createRadialGradient(64,64,0,64,64,64); g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(.5,'rgba(255,255,255,.35)'); g.addColorStop(1,'rgba(255,255,255,0)'); q.fillStyle=g; q.fillRect(0,0,128,128); return hubSoft=c; }
function hubShadeSpr(){ if(hubShade) return hubShade; const c=document.createElement('canvas'); c.width=c.height=128; const q=c.getContext('2d'); q.fillStyle='#fff'; q.fillRect(0,0,128,128); const g=q.createRadialGradient(64,64,0,64,64,64); g.addColorStop(0,'rgba(132,144,170,1)'); g.addColorStop(.55,'rgba(196,203,218,1)'); g.addColorStop(1,'rgba(255,255,255,1)'); q.fillStyle=g; q.beginPath(); q.arc(64,64,64,0,7); q.fill(); return hubShade=c; }
/* Къде е морето: чете се от самата картина (синьо-зеленото надделява над червеното), веднъж. Там проблясва водата. */
function hubSeaCells(){ if(hubSea) return hubSea; if(hubSeaTry>6) return null; const im=getImg('hub'); if(!im||!im.complete||!im.naturalWidth) return null; hubSeaTry++;
  try{ const cw=96, ch=Math.round(96*H/W), c=document.createElement('canvas'); c.width=cw; c.height=ch; const q=c.getContext('2d'); q.drawImage(im,0,0,cw,ch); const d=q.getImageData(0,0,cw,ch).data, out=[];
    for(let y=1;y<ch-1;y++) for(let x=1;x<cw-1;x++){ const i=(y*cw+x)*4, r=d[i], g=d[i+1], b=d[i+2]; if(b>r+14&&g>r+8&&r<110&&!hubTuIn((x+.5)/cw*W,(y+.5)/ch*H)) out.push([(x+.5)/cw,(y+.5)/ch]); }
    hubSea=out; }catch(e){ hubSea=[]; }
  return hubSea; }
function hubRnd(i,k){ const v=Math.sin(i*127.1+k*311.7)*43758.5453; return v-Math.floor(v); }
function hubSeaLife0(now){ const sea=hubSeaCells(); if(!sea||sea.length<40) return; const sp=hubSoftSpr(); ctx.save(); ctx.globalCompositeOperation='lighter';
  for(let i=0;i<54;i++){ const per=2600+hubRnd(i,1)*3400, tt=now/per+hubRnd(i,2), ep=Math.floor(tt), k=tt-ep; const a=Math.sin(k*Math.PI); if(a<.05) continue; const c=sea[Math.floor(hubRnd(i,ep%977+3)*sea.length)%sea.length];
    const x=(c[0]+(hubRnd(i,ep%991+5)-.5)*.008)*W, y=(c[1]+(hubRnd(i,ep%983+7)-.5)*.008)*H, r=W*(.003+.0035*hubRnd(i,4)); ctx.globalAlpha=.3*a; ctx.drawImage(sp,x-r*2.6,y-r*.7,r*5.2,r*1.4); ctx.globalAlpha=.5*a; ctx.drawImage(sp,x-r*.6,y-r*.6,r*1.2,r*1.2); }
  ctx.restore(); }
/* сенки на облаци, които минават бавно над острова */
function hubClouds0(now){ const c=hubShadeSpr(); ctx.save(); ctx.beginPath(); ctx.rect(0,0,W,H); ctx.clip(); ctx.globalCompositeOperation='multiply'; ctx.globalAlpha=.55;
  for(let i=0;i<3;i++){ const per=95000+i*37000, k=((now/per)+i*.37)%1, x=(-.4+1.8*k)*W, y=(.2+.3*i+.05*Math.sin(now/21000+i))*H, rx=W*(.27+.05*i), ry=H*(.22+.04*i); ctx.drawImage(c,x-rx,y-ry,rx*2,ry*2); }
  ctx.restore(); }
/* ръбът на картината се стопява в черното около нея */
function hubEdge0(){ const e=W*.035; ctx.save(); [[0,0,e,0,0,0,e,H],[W,0,W-e,0,W-e,0,e,H],[0,0,0,e,0,0,W,e],[0,H,0,H-e,0,H-e,W,e]].forEach(a=>{ const g=ctx.createLinearGradient(a[0],a[1],a[2],a[3]); g.addColorStop(0,'rgba(0,0,0,1)'); g.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=g; ctx.fillRect(a[4],a[5],a[6],a[7]); }); ctx.restore(); }

/* стъпки по пътя от d0 до d1 (световни пиксели); al = колко личат */
function hubFeet0(pts,d0,d1,al){ const gap=W*.0142, rx=W*.0046, ry=W*.0026; let n=0; for(let d=gap*1.6;d<d1-gap*.5;d+=gap,n++){ if(d<d0) continue; const p=hubAlong(pts,d), side=(n%2?1:-1)*W*.0036, x=p[0]-p[3]*side, y=p[1]+p[2]*side, ang=Math.atan2(p[3],p[2]);
   ctx.beginPath(); ctx.ellipse(x+W*.0006,y+W*.0011,rx,ry,ang,0,7); ctx.fillStyle=`rgba(14,10,6,${.55*al})`; ctx.fill(); ctx.beginPath(); ctx.ellipse(x,y,rx*.86,ry*.8,ang,0,7); ctx.fillStyle=`rgba(${HUB_GOLD},${.85*al})`; ctx.fill(); } }
function hubPath0(st,walkD){ const ids=(st.path||[]).filter(id=>hubPl(id)); if(ids.length<2) return; ctx.save();
  for(let j=1;j<ids.length;j++){ const pts=hubRoute(ids[j-1],ids[j]), L=hubLen(pts), last=j===ids.length-1, age=ids.length-1-j; hubFeet(pts,0,last&&walkD!=null?walkD:L,Math.max(.25,1-age*.22)); }
  ctx.restore(); }
function hubFires0(now,st){ (st.done||[]).forEach((id,j)=>{ const p=hubPl(id); if(!p||!p.fire) return; const x=p.fire[0]*W, y=p.fire[1]*H; const fl=.84+.16*Math.sin(now/130+j*2.1)*Math.sin(now/71+j); const r=W*.02; ctx.save(); ctx.globalCompositeOperation='lighter'; blit(SPR.fire,x,y,r*2.6*fl,.32); blit(SPR.fire,x,y-r*.1,r*fl,.95); blit(hubSoftSpr(),x,y-r*.12,r*.3,.9); ctx.restore(); }); }
/* знакът: върви по пътя, когато мястото се смени, иначе стои */
function hubMarkerAt(now,st){ const p=hubPl(st.at)||HUB_PL[0]; if(st.ts!==hubSeenTs){ const first=hubSeenTs===-1; hubSeenTs=st.ts; const ids=(st.path||[]).filter(id=>hubPl(id)); hubWalk=null;
    if(!first&&ids.length>=2&&ids[ids.length-1]===st.at){ const pts=hubRoute(ids[ids.length-2],st.at), L=hubLen(pts); if(L>2) hubWalk={pts,L,t0:now,ms:1300+L/W*4200}; } }
  if(hubWalk){ const k=Math.min(1,(now-hubWalk.t0)/hubWalk.ms), e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2, d=hubWalk.L*e, q=hubAlong(hubWalk.pts,d); if(k>=1) hubWalk=null; return [q[0],q[1],k>=1?null:d]; }
  return [p.at[0]*W,p.at[1]*H,null]; }
function hubMarker0(now,X,Y,u){ ctx.save(); const pu=.5+.5*Math.sin(now/520); ctx.globalCompositeOperation='lighter'; blit(SPR.fire,X,Y,(34+8*pu)*u,.5); ctx.globalCompositeOperation='source-over';
  for(let k=0;k<2;k++){ const t=((now/1700)+k*.5)%1; ctx.beginPath(); ctx.ellipse(X,Y,(8+26*t)*u,(8+26*t)*u*.55,0,0,7); ctx.strokeStyle=`rgba(243,210,122,${.6*(1-t)})`; ctx.lineWidth=2*u; ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(X,Y,7*u,3.6*u,0,0,7); ctx.fillStyle='rgba(0,0,0,.45)'; ctx.fill();
  const R=13*u, bob=(2+1.6*Math.sin(now/600))*u, cy=Y-R*2.25-bob; ctx.beginPath(); ctx.moveTo(X,Y-bob); ctx.bezierCurveTo(X-R*.35,Y-bob-R*.9,X-R,cy+R*.75,X-R,cy); ctx.arc(X,cy,R,Math.PI,0); ctx.bezierCurveTo(X+R,cy+R*.75,X+R*.35,Y-bob-R*.9,X,Y-bob); ctx.closePath();
  const g=ctx.createLinearGradient(X,cy-R,X,Y); g.addColorStop(0,'#f6dc92'); g.addColorStop(1,'#b98d36'); ctx.fillStyle=g; ctx.shadowColor='rgba(0,0,0,.55)'; ctx.shadowBlur=6*DPR; ctx.fill(); ctx.shadowBlur=0; ctx.lineWidth=1.6*u; ctx.strokeStyle='rgba(20,14,6,.85)'; ctx.stroke();
  ctx.beginPath(); ctx.arc(X,cy,R*.62,0,7); ctx.fillStyle='#14110c'; ctx.fill(); ctx.beginPath(); ctx.arc(X,cy,R*.27,0,7); ctx.fillStyle='#f6dc92'; ctx.fill();
  ctx.restore(); }
/* посоченото от играч място: кръг, който пулсира, докато Водещият реши */
function hubAskRing0(now,st,u){ const a=st.ask, p=a&&hubPl(a.to); if(!p) return; const X=p.at[0]*W, Y=p.at[1]*H; ctx.save(); for(let k=0;k<3;k++){ const t=((now/1500)+k/3)%1; ctx.beginPath(); ctx.ellipse(X,Y,(10+34*t)*u,(10+34*t)*u*.6,0,0,7); ctx.strokeStyle=`rgba(255,250,235,${.75*(1-t)})`; ctx.lineWidth=2.2*u; ctx.stroke(); } ctx.beginPath(); ctx.arc(X,Y,3.2*u,0,7); ctx.fillStyle='rgba(255,250,235,.9)'; ctx.fill(); ctx.restore(); }
function hubHoverGlow0(){ if(!IS_PLAYER||!hubHover) return; const p=hubPl(hubHover); if(!p) return; ctx.save(); ctx.beginPath(); p.poly.forEach(([x,y],i)=>i?ctx.lineTo(x*W,y*H):ctx.moveTo(x*W,y*H)); ctx.closePath(); ctx.fillStyle='rgba(255,244,214,.07)'; ctx.fill(); ctx.strokeStyle='rgba(255,244,214,.3)'; ctx.lineWidth=1.5/cam.s; ctx.stroke(); ctx.restore(); }
function hubDrawUnder0(now){ const st=hubSt(); if(!st) return; hubClouds(now); hubSeaLife(now); hubEdge(); hubHoverGlow(); hubFires(now,st); const m=hubMarkerAt(now,st); hubPath(st,m[2]); hubAskRing(now,st,1/cam.s); hubMarker(now,m[0],m[1],1/cam.s); }

registerMap({ id:'hub', kind:'hub', order:0, tab:'Островът', title:'Островът на Котбар', kicker:'Храмът на бога-котка', sub:'Бряг няма. Стените излизат право от водата.',
 img:'assets/khub_base.jpg', W:1024, H:1536, gridPx:46, grid:false,
 hint:{touch:'Влачете с пръст, за да разгледате. „Сочи“ показва на всички къде гледате; задържане на празно място праща сигнал.',mouse:'Влачете, за да разгледате. „Сочи“ или Shift + мишката показва на всички къде гледате.'},
 start:i=>[.42+i*.03,.79],
 zones:HUB_PL.map(p=>({id:p.id,n:p.n,name:p.name,read:p.read,dm:p.dm,poly:p.poly,battle:p.battle})),
 traps:[],
 hooks:{
  fresh(ms){ if(!ms.isle||typeof ms.isle!=='object') ms.isle={at:'dock',path:['dock'],done:[],ask:null,ts:0}; const st=ms.isle; if(!hubPl(st.at)) st.at='dock'; if(!Array.isArray(st.path)||!st.path.length) st.path=[st.at]; if(!Array.isArray(st.done)) st.done=[]; if(st.ask===undefined) st.ask=null; if(st.stop!==1) st.stop=0; if(!ms.zoneActive||!hubPl(ms.zoneActive)) ms.zoneActive=st.at; },
  /* общата мъгла на ядрото излиза извън картината и сивее върху черното около нея — тук я няма; живото са облаците и водата */
  enter(){ hubWalk=null; hubSeenTs=-1; hubHover=null; hubTuReset(); for(let i=parts.length-1;i>=0;i--) if(parts[i].perm==='mist') parts.splice(i,1); },
  leave(){ hubHover=null; hubTuSkipOff(); },
  scene(){ return hubScene(); },
  drawUnder(now){ hubDrawUnder(now); },
  hover(x,y,dragging){ const st=hubSt(); const z=dragging?null:zoneAt(x,y); hubHover=z?z.id:null; return IS_PLAYER&&!!z&&!!st&&z.id!==st.at; },
  click(x,y){ if(!IS_PLAYER) return false; const st=hubSt(), z=zoneAt(x,y); if(!st||!z||z.id===st.at) return false; askConfirm({icon:'🧭',title:'Натам?',text:'',yes:'Тръгваме',no:'Не',onYes:()=>playerAsk('hubgo',{to:z.id})}); return true; },
  /* при „Играчите: свободно“ ядрото вика това веднага — тогава е само предложение; при „с одобрение“ идва чак след „✓ Нека“ и мести знака */
  playerAct(d){ if(!d||d.k!=='hubgo'||!hubPl(d.to)) return; if((S.mvDone||[]).includes(d.mid)) hubSuggest(d.to,reqWho(d)); else hubGo(d.to,reqWho(d)); },
  reqLabel(q){ const p=hubPl(q&&q.to); return `<b>${esc(reqWho(q))}</b> сочи към „${p?p.name:'?'}“ — партито да тръгне натам?`; },
  reqDenied(){ return 'Не сега.'; }
 }
});

/* ---------- листовете: новият вид на Острова ----------
   Всичко живо по картината се рисува от листове: свои (assets/khub_fx_*.webp) и копия на общите fx_* на Броренторм.
   Ядрото не дава общите листове на храмовете (fxS връща null), затова тук има свое зареждане; самото рисуване е с fxR/fxC на ядрото.
   Докато някой лист го няма, неговият ефект се рисува с код, по стария начин (функциите с 0 накрая). Тук няма правила, само вид:
   нищо не се пази в общото състояние и нищо не се праща. Листовете ги прави assets/src/fx_hub/khub_fx_make.py,
   а тези на костенурката — assets/src/khub_turtle/turtle_make.py. Нивото се сглобява от assets/src/khub_turtle/turtle_build.py. */
const HUB_FXN={deep:[1,1],isle:[1,1],fin:[8,6],back:[8,5],head:[7,2],sea:[4,3],bowl:[4,1],feet:[4,1]}, HUB_FXC={flame:[9,4],puff:[3,3],ring:[2,2]}, HUB_FXS={};
let hubFxQ=0;
function hubSh(n){ const e=HUB_FXS[n]; return e&&e.ok?e:null; }
function hubFxAll(){ return Object.keys(HUB_FXN).concat(Object.keys(HUB_FXC)); }
function hubFxReady(){ return hubFxAll().every(hubSh); }
/* първо идва подложката, после листовете, по два наведнъж. Прекъснато теглене се пробва пак до пет пъти, без да бави следващия лист. */
function hubFxLoad(){ const b=getImg('hub'); if(!b.complete||!b.naturalWidth) return; for(let n;hubFxQ<2&&(n=hubFxAll().find(n=>!HUB_FXS[n]));) hubFxGet(n); }
function hubFxGet(n){ const d=HUB_FXN[n]||HUB_FXC[n], e=HUB_FXS[n]={ok:0,n:0,c:d[0],r:d[1],m:[],t:{}}, i=new Image(), src='assets/'+(HUB_FXN[n]?'khub_fx_':'fx_')+n+'.webp'; let run=1; hubFxQ++; const next=()=>{ if(run){ run=0; hubFxQ--; hubFxLoad(); } };
  /* пази се като платно: от <img> всяко рисуване е няколко пъти по-скъпо */
  const done=()=>{ if(i.naturalWidth){ const c=document.createElement('canvas'); c.width=i.naturalWidth; c.height=i.naturalHeight; c.getContext('2d').drawImage(i,0,0); e.im=c; e.w=c.width/d[0]; e.h=c.height/d[1]; e.ok=1; } next(); };
  i.onload=()=>{ if(i.decode) i.decode().then(done,done); else done(); }; i.onerror=()=>{ next(); if(++e.n<5) setTimeout(()=>{ i.src=src+'?'+e.n; },1500*e.n); }; i.src=src; }
/* оцветено копие на лист: сив лист, умножен по цвета (мъгла, кълба, пръстен); flat — само очертанието му, залято с цвета (стъпките стават жар) */
function hubTint(n,col,flat){ const e=hubSh(n); if(!e) return null; const k=(flat?'f':'')+col; let q=e.t[k]; if(!q){ const c=document.createElement('canvas'); c.width=e.im.width; c.height=e.im.height; const g=c.getContext('2d'); g.drawImage(e.im,0,0); g.globalCompositeOperation=flat?'source-in':'multiply'; g.fillStyle=`rgb(${col})`; g.fillRect(0,0,c.width,c.height); if(!flat){ g.globalCompositeOperation='destination-in'; g.drawImage(e.im,0,0); } q=e.t[k]={ok:1,im:c,w:e.w,h:e.h,c:e.c,m:[]}; } return q; }
let hubDarkS=null; function hubDark(){ return hubDarkS||(hubDarkS=mkSprite(96,radial([[0,'rgba(8,7,6,.9)'],[.55,'rgba(8,7,6,.5)'],[1,'rgba(8,7,6,0)']]))); }
/* на цялата карта на телефон купите и кръгът се рисуват по-едри, за да личат */
function hubBig(){ return Math.max(1,Math.min(2.6,28/(W*.03*cam.s))); }
function hubFxReset(){ hubWalk=null; hubSeenTs=-1; hubLitT=0; hubWasWalk=false; hubTuReset(); }

/* --- сенки на облаци: рисувани кълба вместо кръгли петна; същите места и същата скорост --- */
function hubClouds(now){ /* сянката е тъмносиньо петно с формата на кълбото, положено обикновено (не с умножение): на око е същото, а без видеокарта е в пъти по-леко */ const e=hubTint('puff','0,10,34',1); if(!e) return hubClouds0(now); const live=hubTuOk(), far=live?2.2:1; if(live&&(hubTu.lite&16)) return; ctx.save(); if(!live){ ctx.beginPath(); ctx.rect(0,0,W,H); ctx.clip(); }
  for(let i=0;i<3;i++){ const per=(95000+i*37000)*far, k=((now/per)+i*.37)%1, x=live?(-1.6+4.2*k)*W:(-.4+1.8*k)*W, y=(.2+.3*i+.05*Math.sin(now/21000+i))*H, rx=W*(.27+.05*i), ry=H*(.22+.04*i); if(fxOff(x,y,rx*1.3)) continue; fxR(e,3+i,x,y,rx*2.3,ry*2.3,0,.27); }
  ctx.restore(); }

/* --- морето: отблясъци по същите места и в същите мигове, и гребени пяна, които се надигат и стапят --- */
function hubSeaLife(now){ const e=hubSh('sea'); if(!e) return hubSeaLife0(now); const sea=hubSeaCells(); if(!sea||sea.length<40) return; const q=e.h/e.w; ctx.save(); ctx.globalCompositeOperation='lighter';
  for(let i=0;i<54;i++){ const per=2600+hubRnd(i,1)*3400, tt=now/per+hubRnd(i,2), ep=Math.floor(tt), k=tt-ep; const a=Math.sin(k*Math.PI); if(a<.05) continue; const c=sea[Math.floor(hubRnd(i,ep%977+3)*sea.length)%sea.length];
    const x=(c[0]+(hubRnd(i,ep%991+5)-.5)*.008)*W, y=(c[1]+(hubRnd(i,ep%983+7)-.5)*.008)*H, s=W*(.035+.026*hubRnd(i,4)); if(fxOff(x,y,s)) continue; fxR(e,4+(i+ep)%4,x,y,s,s*q,0,.8*a); }
  for(let i=0,n=vw<700?10:18;i<n;i++){ const per=5200+hubRnd(i,11)*4600, tt=now/per+hubRnd(i,12), ep=Math.floor(tt), k=tt-ep; const a=Math.sin(k*Math.PI); if(a<.05) continue; const c=sea[Math.floor(hubRnd(i+60,ep%977+3)*sea.length)%sea.length];
    const s=W*(.05+.035*hubRnd(i,14)), x=c[0]*W+(k-.5)*W*.014, y=c[1]*H+(k-.5)*W*.006; if(fxOff(x,y,s)) continue; fxR(e,(i+ep)%4,x,y,s,s*q,0,.55*a*a); }
  ctx.restore(); }

/* --- ръбът: далечното море се губи в морска мъгла, а после в черното около картината --- */
function hubEdge(){ const e=hubTint('mist','186,204,210'); if(!e) return hubEdge0(); const t=Date.now()/1000; ctx.save(); ctx.beginPath(); ctx.rect(0,0,W,H); ctx.clip();
  for(let i=0;i<10;i++){ const side=i%4, u=((t*(.004+.002*hubRnd(i,21))+hubRnd(i,22))%1), w=W*(.34+.14*hubRnd(i,23)), h=w*.46, al=.2*Math.sin(u*Math.PI); if(al<.02) continue;
    let x, y; if(side===0){ x=-w*.3+u*(W+w*.6); y=H*.01; } else if(side===1){ x=W+w*.3-u*(W+w*.6); y=H*.99; } else if(side===2){ x=W*.004; y=-w*.3+u*(H+w*.6); } else { x=W*.996; y=H+w*.3-u*(H+w*.6); }
    if(fxOff(x,y,w*.6)) continue; /* по страничните ръбове същата мъгла е изправена: разтегля се по другата ос, без завъртане */ if(side>1) fxR(e,i%6,x,y,h,w,0,al); else fxR(e,i%6,x,y,w,h,0,al); }
  ctx.restore(); hubEdge0(); }

/* --- стъпките: опърлени следи, в които тлее жар — там, където е минал огънят. Същият път и същата крачка; по-старите гаснат. --- */
/* Без видеокарта всяко завъртяно рисуване е скъпо, а по целия път стъпките са над сто. Затова:
   жарта и искрата на една стъпка са изпечени в една картинка — две рисувания на стъпка вместо три;
   отсечка, по която вече не се върви, не се променя — изпича се цяла (за сегашното приближение) в две платна, следите и жарта,
   и после е две рисувания за цялата отсечка. Стъпка по стъпка се рисува само отсечката, по която огънят лети в момента. Видът е същият. */
function hubFootSpr(){ const e=hubSh('feet'), h=hubTint('feet','255,168,58',1); if(!e||!h) return null; let q=e.t.bake; if(!q){ const D=Math.ceil(Math.max(e.w,e.h)*1.3), c=document.createElement('canvas'); c.width=D*e.c; c.height=D; const g=c.getContext('2d'); g.globalCompositeOperation='lighter';
    for(let i=0;i<e.c;i++){ const cx=i*D+D/2, cy=D/2, r=e.h*.55; g.save(); g.beginPath(); g.rect(i*D,0,D,D); g.clip(); g.drawImage(h.im,i*e.w,0,e.w,e.h,cx-e.w*.45,cy-e.h*.45,e.w*.9,e.h*.9); g.globalAlpha=.16/.72; g.drawImage(SPR.spk,cx-r,cy-r,r*2,r*2); g.restore(); }
    q=e.t.bake={ok:1,im:c,w:D,h:D,c:e.c,m:[]}; } return q; }
function hubFeetF(){ return Math.round(Math.max(1,Math.min(1.3,.62/cam.s))*10)/10; }
function hubFeetTw(){ return .86+.14*Math.sin(Date.now()/420); }
function hubFeet(pts,d0,d1,al){ const e=hubSh('feet'), b=hubFootSpr(); if(!b) return hubFeet0(pts,d0,d1,al); const f=hubFeetF(), gap=W*.0142, hh=W*.0151*f, ww=hh*e.w/e.h, S=hh*b.w/e.h, tw=hubFeetTw(), P=[]; let n=0;
  for(let d=gap*1.6;d<d1-gap*.5;d+=gap,n++){ if(d<d0) continue; const p=hubAlong(pts,d), side=(n%2?1:-1)*W*.0046*f, x=p[0]-p[3]*side, y=p[1]+p[2]*side; if(fxOff(x,y,hh)) continue; P.push([(n%2)+2*((n>>1)%2),x,y,Math.atan2(p[3],p[2])+1.5708]); }
  P.forEach(q=>fxR(e,q[0],q[1],q[2],ww*1.12,hh*1.12,q[3],.66*al)); ctx.globalCompositeOperation='lighter'; P.forEach(q=>fxR(b,q[0],q[1],q[2],S,S,q[3],.72*al*tw)); ctx.globalCompositeOperation='source-over'; }
/* r без p: до четири парчета */
function hubCut(r,p){ if(r[0]>=p[2]||p[0]>=r[2]||r[1]>=p[3]||p[1]>=r[3]) return [r]; const o=[], y0=Math.max(r[1],p[1]), y1=Math.min(r[3],p[3]); if(r[1]<p[1]) o.push([r[0],r[1],r[2],p[1]]); if(r[3]>p[3]) o.push([r[0],p[3],r[2],r[3]]); if(r[0]<p[0]) o.push([r[0],y0,p[0],y1]); if(r[2]>p[2]) o.push([p[2],y0,r[2],y1]); return o; }
function hubSeg(a,b,pts,L){ const e=hubSh('feet'), sp=hubFootSpr(), f=hubFeetF(), z=cam.s*DPR, kz=z>1.3?2:z>.65?1:.5, key='seg:'+a+'>'+b+':'+f+':'+kz; let s=e.t[key]; if(s) return s;
  const gap=W*.0142, hh=W*.0151*f, ww=hh*e.w/e.h, S=hh*sp.w/e.h, m=S*.75+W*.0046*f+2; let x0=1e9, y0=1e9, x1=-1e9, y1=-1e9; pts.forEach(p=>{ x0=Math.min(x0,p[0]); y0=Math.min(y0,p[1]); x1=Math.max(x1,p[0]); y1=Math.max(y1,p[1]); }); x0-=m; y0-=m; x1+=m; y1+=m;
  let k=kz; if((x1-x0)*(y1-y0)*k*k>1.5e6) k=Math.sqrt(1.5e6/((x1-x0)*(y1-y0)));
  const mk=()=>{ const c=document.createElement('canvas'); c.width=Math.max(1,Math.ceil((x1-x0)*k)); c.height=Math.max(1,Math.ceil((y1-y0)*k)); return c; }, c1=mk(), c2=mk(), q1=c1.getContext('2d'), q2=c2.getContext('2d'); q1.globalAlpha=.66; q2.globalAlpha=.72; q2.globalCompositeOperation='lighter'; let n=0;
  for(let d=gap*1.6;d<L-gap*.5;d+=gap,n++){ const p=hubAlong(pts,d), side=(n%2?1:-1)*W*.0046*f, x=p[0]-p[3]*side, y=p[1]+p[2]*side, i=(n%2)+2*((n>>1)%2), r=Math.atan2(p[3],p[2])+1.5708;
    q1.setTransform(k,0,0,k,(x-x0)*k,(y-y0)*k); q1.rotate(r); q1.drawImage(e.im,i*e.w,0,e.w,e.h,-ww*.56,-hh*.56,ww*1.12,hh*1.12); q2.setTransform(k,0,0,k,(x-x0)*k,(y-y0)*k); q2.rotate(r); q2.drawImage(sp.im,i*sp.w,0,sp.w,sp.h,-S/2,-S/2,S,S); }
  const old=Object.keys(e.t).filter(t=>t.indexOf('seg:')===0); if(old.length>36) old.forEach(t=>{ delete e.t[t]; });
  /* ивиците: по една около всяко коляно на пътя, без застъпване (иначе застъпеното би се нарисувало два пъти) */
  const R=[]; for(let i=1;i<pts.length;i++){ let add=[[Math.min(pts[i-1][0],pts[i][0])-m,Math.min(pts[i-1][1],pts[i][1])-m,Math.max(pts[i-1][0],pts[i][0])+m,Math.max(pts[i-1][1],pts[i][1])+m]]; R.forEach(p=>{ add=[].concat.apply([],add.map(r=>hubCut(r,p))); }); add.forEach(r=>R.push(r)); }
  return e.t[key]={ok:1,im:c1,g:c2,m:[],x:x0,y:y0,k,R}; }
function hubPath(st,walkD){ if(!hubFootSpr()) return hubPath0(st,walkD); const ids=(st.path||[]).filter(id=>hubPl(id)); if(ids.length<2) return; const ga=ctx.globalAlpha, tw=hubFeetTw();
  for(let j=1;j<ids.length;j++){ const pts=hubRoute(ids[j-1],ids[j]), L=hubLen(pts), last=j===ids.length-1, al=Math.max(.25,1-(ids.length-1-j)*.22); if(L<=0) continue;
    if(last&&walkD!=null){ hubFeet(pts,0,walkD,al); continue; }
    const s=hubSeg(ids[j-1],ids[j],pts,L), R=s.R.filter(r=>!fxOff((r[0]+r[2])/2,(r[1]+r[3])/2,Math.max(r[2]-r[0],r[3]-r[1])*.75)), put=im=>R.forEach(r=>ctx.drawImage(im,(r[0]-s.x)*s.k,(r[1]-s.y)*s.k,(r[2]-r[0])*s.k,(r[3]-r[1])*s.k,r[0],r[1],r[2]-r[0],r[3]-r[1]));
    ctx.globalAlpha=al; put(s.im); ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=al*tw; put(s.g); ctx.globalCompositeOperation='source-over'; }
  ctx.globalAlpha=ga; }

/* --- огънят: жив пламък от листа; същото трептене като на огньовете в другите нива --- */
function hubFlame(e,x,y,h,i,al,now){ const t=now/82+i*7.3, f=Math.floor(t), u=t-f, fl=flickF(i,now*1.2), hh=h*(1.08*fl-.08), w=h*.76*(1.35-.35*fl), ax=.09*Math.sin(now/900+i*2)+.05*Math.sin(now/370+i*3); ctx.transform(i%2?-1:1,0,ax,1,x,y); ctx.globalAlpha=al*(1-u); fxC(e,f%36,-w/2,-hh*.917,w,hh); ctx.globalAlpha=al*u; fxC(e,(f+1)%36,-w/2,-hh*.917,w,hh); ctx.globalAlpha=1; const s=i%2?-1:1; ctx.transform(s,0,-ax*s,1,-x*s+ax*s*y,-y); }
/* каменна купа: cell 0 студена, 1 въглени, 2 жар, 3 ярка жар; fire — колко гори (0…1) */
function hubBowl(b,f,x,y,s,cell,fire,i,now,sh){ ctx.globalAlpha=sh||.55; ctx.drawImage(hubDark(),x-s*.62,y-s*.5,s*1.5,s*1.4); ctx.globalAlpha=1; fxR(b,cell,x,y,s,s,0,1);
  if(cell>1||fire>0){ ctx.save(); ctx.globalCompositeOperation='lighter'; const fl=flickF(i,now); blit(SPR.fire,x,y,s*(.8+.9*fire)*fl,(.28+.4*fire)*fl); if(fire>0) hubFlame(f,x,y+s*.1,s*1.05*fire,i,Math.min(1,fire*1.6),now); ctx.restore(); } }
/* минатите стаи: малка купа на прага, в която гори огън */
function hubFires(now,st){ const b=hubSh('bowl'), f=hubSh('flame'); if(!b||!f) return hubFires0(now,st); const s=W*.019*hubBig();
  (st.done||[]).forEach((id,j)=>{ const p=hubPl(id); if(!p||!p.fire) return; const x=p.fire[0]*W, y=p.fire[1]*H; if(fxOff(x,y,s*3)) return; /* светлината на огъня по прага */ const fl=flickF(j+5,now); ctx.globalCompositeOperation='lighter'; blit(SPR.fire,x,y,s*3*fl,.62*fl); ctx.globalCompositeOperation='source-over'; hubBowl(b,f,x,y,s,3,.85,j+5,now,.3); }); }

/* --- къде е партито: каменна купа на всяко място, през което са минали; гори само тази, при която са. Когато тръгнат, огънят лети ниско над пътя и пали следващата. --- */
let hubLitT=0, hubWasWalk=false;
function hubMarker(now,X,Y,u,st,walkD){ const b=hubSh('bowl'), f=hubSh('flame'); if(!b||!f||!st) return hubMarker0(now,X,Y,u); const s=W*.03*hubBig(), walking=walkD!=null;
  if(hubWasWalk&&!walking) hubLitT=now; hubWasWalk=walking; const lit=Math.max(0,1-(now-hubLitT)/700);
  const seen=[]; (st.path||[]).forEach(id=>{ if(hubPl(id)&&!seen.includes(id)) seen.push(id); }); if(!seen.includes(st.at)) seen.push(st.at);
  seen.forEach((id,i)=>{ const p=hubPl(id), x=p.at[0]*W, y=p.at[1]*H, here=id===st.at; if(fxOff(x,y,s*3)) return; if(here) hubBowl(b,f,x,y,s,walking?1:3,walking?0:1,i,now); else hubBowl(b,f,x,y,s*.8,2,0,i,now); });
  ctx.save(); ctx.globalCompositeOperation='lighter';
  if(walking&&hubWalk){ /* огънят в полет: сияние, пламък и искри, които остават зад него */
    const y=Y-s*.3, fl=flickF(3,now); blit(SPR.fire,X,y,s*1.7*fl,.6); for(let j=1;j<8;j++){ const q=hubAlong(hubWalk.pts,Math.max(0,walkD-j*W*.011)), w=Math.sin(now/90+j*1.9); blit(SPR.spk,q[0]+w*s*.12,q[1]-s*.3-j*s*.03,Math.max(s*.1*(1-j/9),1.2/cam.s),.8*(1-j/8)); } hubFlame(f,X,y+s*.35,s*1.1,3,1,now); }
  else { /* купата, при която са: светлината ѝ диша по плочите, от огъня се вдигат искри */
    const pu=.5+.5*Math.sin(now/520); blit(SPR.fire,X,Y,s*(2+.3*pu+1.2*lit),.34+.1*pu+.4*lit);
    for(let k=0;k<5;k++){ const ph=((now/1500)+k/5)%1; blit(SPR.spk,X+Math.sin(k*2.4+ph*4)*s*.3,Y-s*.5-ph*s*1.5,Math.max(s*.07,1.1/cam.s),.85*(1-ph)*Math.min(1,ph*8)); } }
  ctx.restore(); }

/* --- посоченото от играч място: пръстен от топла мъгла, който се разширява и гасне, с искра в средата --- */
function hubAskRing(now,st,u){ const a=st.ask, p=a&&hubPl(a.to); if(!p) return; const e=hubTint('ring','255,236,196'); if(!e) return hubAskRing0(now,st,u); const X=p.at[0]*W, Y=p.at[1]*H, big=hubBig(); ctx.save(); ctx.globalCompositeOperation='lighter';
  for(let k=0;k<3;k++){ const t=((now/1500)+k/3)%1, r=W*(.014+.04*t)*big; fxR(e,k,X,Y,r*2.2,r*2.2*.62,0,.9*(1-t)*Math.min(1,t*6)); }
  blit(SPR.spk,X,Y,W*.007*big*(1+.25*Math.sin(now/210)),.95); ctx.restore(); }

/* --- стаята под мишката на играч: самата картина просветва; няма очертание --- */
function hubHoverGlow(){ if(!IS_PLAYER||!hubHover) return; const p=hubPl(hubHover), im=getImg('hub'); if(!p) return; if(!hubSh('bowl')||!im.complete||!im.naturalWidth) return hubHoverGlow0();
  let x0=1,y0=1,x1=0,y1=0; p.poly.forEach(([x,y])=>{ x0=Math.min(x0,x); y0=Math.min(y0,y); x1=Math.max(x1,x); y1=Math.max(y1,y); }); const kx=im.naturalWidth, ky=im.naturalHeight;
  ctx.save(); ctx.beginPath(); p.poly.forEach(([x,y],i)=>i?ctx.lineTo(x*W,y*H):ctx.moveTo(x*W,y*H)); ctx.closePath(); ctx.clip(); ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=.27; if(hubTuOk()){ const b=HUB_TU.isle.box; ctx.drawImage(hubSh('isle').im,x0*W-b[0],y0*H-b[1],(x1-x0)*W,(y1-y0)*H,x0*W,y0*H,(x1-x0)*W,(y1-y0)*H); } else ctx.drawImage(im,x0*kx,y0*ky,(x1-x0)*kx,(y1-y0)*ky,x0*W,y0*H,(x1-x0)*W,(y1-y0)*H); ctx.restore(); }

function hubDrawUnder(now){ const st=hubSt(); if(!st) return; hubFxLoad(); if(hubTuOk()) return hubTuDraw(now,st); hubClouds(now); hubSeaLife(now); hubEdge(); hubHoverGlow(); const m=hubMarkerAt(now,st); hubPath(st,m[2]); hubFires(now,st); hubAskRing(now,st,1/cam.s); hubMarker(now,m[0],m[1],1/cam.s,st,m[2]); }

/* ---------- живата костенурка ----------
   Островът е върху гърба на морска костенурка, която плува нагоре по екрана. Подложката (assets/khub_base.jpg) е цялата карта,
   неподвижна; тя се вижда, докато листовете на костенурката не са дошли. Щом дойдат и петте (морето, островът, предните плавници,
   задните с опашката, главата), картата се рисува наново от тях всеки кадър: морето тече надолу, плавниците гребат, главата се
   поклаща и мига, островът едва-едва се надига с всеки мах. Кадрите на гребането са изпечени предварително в листовете
   (assets/src/khub_turtle/turtle_make.py) — тук нищо голямо не се върти; съседните кадри се преливат в малко платно.
   Общото състояние пази само едно: isle.stop (1 = спряла). Мигът от маха, пяната и течението са местни за всеки екран. */
const HUB_TU={"ax":506,"isle":{"box":[46,211,984,1326]},"fin":{"box":[7,304,378,621],"n":48,"cols":8,"ph":[0.0,0.049,0.1076,0.1256,0.1386,0.1495,0.1591,0.168,0.1762,0.1841,0.1917,0.1991,0.2064,0.2136,0.2208,0.228,0.2354,0.2429,0.2507,0.2589,0.2677,0.2773,0.2882,0.3016,0.3228,0.4019,0.4431,0.4735,0.5071,0.5998,0.635,0.6613,0.6839,0.7043,0.7233,0.7414,0.7589,0.7759,0.7928,0.8095,0.8263,0.8434,0.8608,0.8788,0.8977,0.918,0.9402,0.966]},"leg":{"box":[93,1125,312,1450],"n":24,"at":0},"tail":{"box":[170,1197,389,1522],"n":16,"at":24},"back":{"cols":8},"head":{"box":[399,88,613,394],"n":13,"cols":7,"lid":30,"per":7,"eyes":[[11,74,139,69],[13,74,142,69],[16,73,144,70],[19,73,147,70],[22,72,150,71],[25,72,153,71],[27,71,156,71],[30,71,158,72],[33,71,161,72],[36,70,164,73],[39,70,167,73],[41,69,170,74],[44,69,172,74]]},"deep":{"tile":1158}};
const HUB_TU_T=5600, HUB_TU_V=36, HUB_TU_REST=.44, HUB_TU_RH=2316;
/* Лекият вид — за екран, който не смогва (телефон без видеокарта). Включва се сам (hubTuPace) и остава до презареждане. Какво олекотява:
   1 морето се рисува от копие в точния размер на екрана, без мащабиране, и тече на цели точки; 2 островът — също от копие в точния размер, и се надига
   на цели точки, без разтягане; 4 кадрите на плавниците се рисуват направо от листа (съседният се наслагва отгоре), без малкото платно за преливане;
   8 наполовина по-малко отблясъци и гребени; 16 без сенките на облаците (те са големи меки петна върху цялото море). */
const HUB_TU_LITE=/*LITE*/31, HUB_TU_SKIP=1;
let hubTu={t:0,ph:.5,v:1,sv:1,oy:0,acc:0,blinkAt:0,blinkT:0,wk:[],fi:0,pp:.5,still:false,b:0}, hubTuC={};
function hubTuOk(){ return !!(HUB_TU&&hubSh('deep')&&hubSh('isle')&&hubSh('fin')&&hubSh('back')&&hubSh('head')); }
function hubTuReset(){ hubTu.t=0; hubTu.wk.length=0; hubTu.pt=0; }
/* Подложката под живата костенурка. Ядрото рисува картинката на картата в началото на всеки кадър, а живият вид веднага я покрива цялата с морето —
   на телефон без видеокарта това е най-скъпото нещо в кадъра, нарисувано напразно. Затова, докато Островът е отворен и костенурката е жива,
   рисуването точно на тази картинка върху главното платно се прескача. Слага се при първия жив кадър и се маха при излизане от Острова (hooks.leave);
   файловете на ядрото не са пипани, другите карти не го усещат. Ако листовете ги няма, подложката се рисува както винаги. */
function hubTuSkipOn(){ if(ctx.__hubSkip||!HUB_TU_SKIP) return; const base=getImg('hub'), P=CanvasRenderingContext2D.prototype; ctx.__hubSkip=1;
  ctx.drawImage=function(im){ if(im===base&&arguments.length===5&&M&&M.id==='hub'&&hubTuOk()) return; return P.drawImage.apply(this,arguments); }; }
function hubTuSkipOff(){ if(ctx.__hubSkip){ delete ctx.drawImage; delete ctx.__hubSkip; } }
/* смогва ли екранът: средното време между кадрите, на порции по 45 кадъра. Играта върви на 33 ms за кадър; три поредни порции над 37.5 ms включват
   лекия вид. Първите четири секунди не се броят (тогава още се теглят и разгъват картинки и всеки екран е бавен). */
function hubTuPace(){ const q=hubTu, t=performance.now(), dt=q.pt?t-q.pt:0; q.pt=t; if(!q.p0) q.p0=t; if(q.lite||dt<=0||dt>250||t-q.p0<4000) return; q.pn=(q.pn||0)+1; q.ps=(q.ps||0)+dt;
  if(q.pn>=45){ const avg=q.ps/q.pn; q.pn=q.ps=0; q.slow=avg>37.5?(q.slow||0)+1:0; if(q.slow>=3) q.lite=HUB_TU_LITE; } }
/* тласъкът на маха: силен, докато плавниците бутат назад, после затихва (костенурката се плъзга) */
function hubTuSurge(p){ return p<.36?Math.sin(Math.PI*p/.36):0; }
/* върхът на предния ляв плавник в този миг (за пяната зад него) */
function hubTuTip(p){ const f=p<.34?30-34*Math.pow(p/.34,3)*((p/.34)*((p/.34)*6-15)+10):p<.5?-4+4*(p-.34)/.16:30*(p-.5)/.5, a=(152+f)*Math.PI/180; return [322+Math.cos(a)*285,418+Math.sin(a)*285]; }
function hubTuSpawn(x,y,cell,s,al,life,grow){ const q=hubTu; if(q.wk.length>44) q.wk.shift(); q.wk.push({x,y,o:q.oy,t:q.t,c:cell,s,al,life,g:grow||0,d:(hubRnd(q.wk.length+q.t%97,3)-.5)}); }
function hubTuStep(now,st){ const q=hubTu, first=!q.t; let dt=first?0:now-q.t; q.t=now; if(dt<0) dt=0; if(dt>250) dt=33; const want=st.stop?0:1, AX=HUB_TU.ax;
  /* екран, който се отваря при спряла костенурка, я заварва спряла — без да я гледа как спира */
  if(first&&!want){ q.sv=0; q.ph=HUB_TU_REST; }
  /* тежко тръгване и спиране: последният мах се довършва до плъзгането и там застива; морето забавя чак след него и спира плавно */
  const left=want?1:((HUB_TU_REST-q.ph)%1+1)%1, tgt=want?1:(left>1e-6?.62:0), lin=dt/7000;
  q.sv+=(tgt-q.sv)*Math.min(1,dt/2100); q.sv=tgt>q.sv?Math.min(tgt,q.sv+lin):Math.max(tgt,q.sv-lin);
  let adv=dt/HUB_TU_T; if(!want) adv=left<1e-6?0:Math.min(left,adv);
  const p0=q.ph; q.ph=(q.ph+adv)%1; const moved=dt/1000*HUB_TU_V*q.sv*(.8+.34*hubTuSurge(q.ph)); q.oy=(q.oy+moved)%(HUB_TU_RH*HUB_TU.deep.tile); q.acc+=moved;
  q.still=!want&&adv===0&&q.sv===0;
  /* пяна: зад върховете на предните плавници, докато бутат; зад задните, опашката и покрай черупката — според изминатото море */
  if(adv>0) [.1,.17,.24,.3].forEach((c,k)=>{ if(p0<c&&q.ph>=c){ const t=hubTuTip(c); for(let s=0;s<2;s++) hubTuSpawn(s?2*AX-t[0]:t[0],t[1]+8,k%4,W*(.085+.02*k),.6,3400,.5); } });
  if(q.acc>52){ q.acc=0; const n=(q.wkN=(q.wkN||0)+1), r=k=>hubRnd(n,k);
    hubTuSpawn(n%2?188:2*AX-188,1385+r(1)*30,n%4,W*(.07+.03*r(2)),.42,4200,.6); hubTuSpawn(262+r(3)*16,1492,(n+2)%4,W*.055,.34,3600,.5);
    if(n%2===0){ const sd=n%4?1:-1; hubTuSpawn(494+sd*(432+r(4)*14),900+r(5)*230,(n>>1)%4,W*(.06+.03*r(6)),.36,4600,.7); } }
  for(let i=q.wk.length-1;i>=0;i--) if(now-q.wk[i].t>q.wk[i].life) q.wk.splice(i,1);
  /* мигане: на 3–7 секунди, за малко */
  if(!q.blinkAt||now<q.blinkAt-9000) q.blinkAt=now+2500+hubRnd(now%991,5)*3000; if(now>=q.blinkAt){ q.blinkT=now; q.blinkAt=now+3200+hubRnd(now%977,6)*4200; }
  /* люлеенето на целия остров с маха */
  q.b=q.sv*Math.sin(2*Math.PI*(q.ph-.13)); }
/* морето: плочки, които покриват всичко видимо и текат надолу */
function hubTuSea(){ const e=hubSh('deep'), TS=HUB_TU.deep.tile, x0=-cam.x/cam.s, y0=-cam.y/cam.s, x1=x0+vw/cam.s, y1=y0+vh/cam.s, oy=hubTu.oy%TS;
  for(let ty=Math.floor((y0-oy)/TS)*TS+oy;ty<y1;ty+=TS) for(let tx=Math.floor(x0/TS)*TS;tx<x1;tx+=TS) ctx.drawImage(e.im,tx,ty,TS+1,TS+1); }
/* отблясъци и гребени пяна, които морето носи надолу; пяната зад плавниците; носовата вълна пред гърдите */
function hubTuIn(x,y){ const dx=(x-494)/408, dy=(y-834)/436; return dx*dx+dy*dy<1; }
/* лекият вид на морето и острова: копие в точния размер на екрана, рисувано без мащабиране на цели точки. Докато мащабът се мени (приближаване), копие
   не се прави — рисува се по обикновения начин; прави се, щом мащабът се задържи няколко кадъра. */
function hubTuFast(key,sheet,w,h){ let c=hubTuC[key]; if(c&&c.width===w&&c.height===h) return c; const q=hubTu, k=key+'W';
  if(q[k]!==w){ q[k]=w; q[key+'F']=0; } if(++q[key+'F']<5||w>2600||h>2600||w<8) return null;
  c=hubTuC[key]=c||document.createElement('canvas'); c.width=w; c.height=h; c.getContext('2d').drawImage(sheet.im,0,0,w,h); return c; }
function hubTuSeaL(){ const m=ctx.getTransform(), n=Math.round(HUB_TU.deep.tile*m.a), c=hubTuFast('sea',hubSh('deep'),n,n); if(!c) return hubTuSea();
  const cw=ctx.canvas.width, ch=ctx.canvas.height, x0=((Math.round(m.e)%n)+n)%n-n, y0=((Math.round(m.f+hubTu.oy*m.a)%n)+n)%n-n;
  ctx.save(); ctx.setTransform(1,0,0,1,0,0); for(let y=y0;y<ch;y+=n) for(let x=x0;x<cw;x+=n) ctx.drawImage(c,x,y); ctx.restore(); }
function hubTuIsleL(){ const b=HUB_TU.isle.box, m=ctx.getTransform(), c=hubTuFast('isle',hubSh('isle'),Math.round((b[2]-b[0])*m.a),Math.round((b[3]-b[1])*m.a)); if(!c) return hubTuIsle();
  ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(c,Math.round(m.e+b[0]*m.a),Math.round(m.f+b[1]*m.a)); ctx.restore(); }
/* кадър направо от листа: по-близкият от двата съседни е плътен, другият се наслагва отгоре с каквото му се пада */
function hubTuDirect(e,i,j,u,b,mir){ const AX=HUB_TU.ax, bw=b[2]-b[0], bh=b[3]-b[1], a=u<.5?i:j, o=u<.5?j:i, al=u<.5?u:1-u;
  if(fxOff(mir?2*AX-(b[0]+b[2])/2:(b[0]+b[2])/2,(b[1]+b[3])/2,bw*.75)) return; if(mir) ctx.transform(-1,0,0,1,2*AX,0);
  ctx.drawImage(hubTuCell(e,a),b[0],b[1],bw,bh);
  if(al>.07){ const ga=ctx.globalAlpha; ctx.globalAlpha=ga*al; ctx.drawImage(hubTuCell(e,o),b[0],b[1],bw,bh); ctx.globalAlpha=ga; }
  if(mir) ctx.transform(-1,0,0,1,2*AX,0); }
function hubTuSeaLife(now){ const e=hubSh('sea'); if(!e) return; const q=hubTu, qh=e.h/e.w, RH=HUB_TU_RH, AX=HUB_TU.ax, ga=ctx.globalAlpha, few=q.lite&8?2:1; ctx.globalCompositeOperation='lighter';
  for(let i=0;i<60;i+=few){ const per=2600+hubRnd(i,1)*3400, tt=now/per+hubRnd(i,2), ep=Math.floor(tt), k=tt-ep, a=Math.sin(k*Math.PI); if(a<.05) continue;
    const x=(hubRnd(i,ep%977+3)*2.6-.8)*W, y=(hubRnd(i,ep%983+7)*RH+q.oy)%RH-390, s=W*(.05+.04*hubRnd(i,4)); if(fxOff(x,y,s)||hubTuIn(x,y)) continue; fxR(e,4+(i+ep)%4,x,y,s,s*qh,0,.8*a); }
  for(let i=0;i<14;i+=few){ const per=6200+hubRnd(i,11)*5200, tt=now/per+hubRnd(i,12), ep=Math.floor(tt), k=tt-ep, a=Math.sin(k*Math.PI); if(a<.05) continue;
    const s=W*(.08+.06*hubRnd(i,14)), x=(hubRnd(i+60,ep%977+3)*2.6-.8)*W, y=(hubRnd(i+60,ep%983+7)*RH+q.oy)%RH-390; if(fxOff(x,y,s)||hubTuIn(x,y)) continue; fxR(e,(i+ep)%4,x,y,s,s*qh,0,.5*a*a); }
  ctx.globalCompositeOperation='source-over';
  /* дирята: пяна, която остава на място в морето и се стапя */
  q.wk.forEach(p=>{ const k=(now-p.t)/p.life; if(k<0||k>=1) return; let dy=q.oy-p.o; if(dy<0) dy+=RH*HUB_TU.deep.tile; const s=p.s*(1+p.g*k), x=p.x+p.d*W*.03*k, y=p.y+dy; if(fxOff(x,y,s)) return; fxR(e,p.c,x,y,s,s*qh,0,p.al*Math.min(1,k*7)*(1-k)*(1-k)); });
  /* носовата вълна: гребени от двете страни на врата, които се плъзгат назад по ръба на черупката и гаснат */
  if(q.sv>.02){ const sg=.55+.6*hubTuSurge(q.ph); for(let i=0;i<6;i++){ const sd=i%2?1:-1, u=((q.oy/210)+(i>>1)/3+(i%2)*.17)%1, th=(.2+u*.8)*sd, x=494+Math.sin(th)*(452+26*u), y=838-Math.cos(th)*(486+20*u), s=W*(.2+.07*u); if(fxOff(x,y,s)) continue; fxR(e,(i+((q.oy/210)|0))%4,x,y,s,s*qh,0,Math.min(1,.95*q.sv*sg*Math.sin(Math.PI*u))); } }
  ctx.globalAlpha=ga; }
/* клетка от лист като свое малко платно. Причината: когато се рисува парче от голямо платно, Chrome брои целия лист към паметта на кадъра при всяко
   такова рисуване; над прага изрисува всичко натрупано веднага, на главната нишка — на телефон без видеокарта това са десетки милисекунди на кадър.
   Листът се нарязва целият наведнъж при първото рисуване; на листовете с плавниците после голямото платно се освобождава (иначе паметта се удвоява). */
function hubTuCell(e,i){ let m=e.cells; if(!m){ m=e.cells=[]; for(let k=0;k<e.c*e.r;k++){ const c=m[k]=document.createElement('canvas'); c.width=e.w; c.height=e.h; c.getContext('2d').drawImage(e.im,(k%e.c)*e.w,Math.floor(k/e.c)*e.h,e.w,e.h,0,0,e.w,e.h); }
    if(e.free){ e.im.width=e.im.height=1; } } return m[i]; }
/* два съседни кадъра от лист, прелети в малко платно (точно преливане: без просветляване и без скок) */
function hubTuMix(e,key,i,j,u){ let c=hubTuC[key]; if(!c||c.width!==e.w||c.height!==e.h){ c=hubTuC[key]=document.createElement('canvas'); c.width=e.w; c.height=e.h; c.g=c.getContext('2d'); }
  const g=c.g, w=e.w, h=e.h; if(u<.015) u=0; g.globalCompositeOperation='copy'; g.globalAlpha=1-u; g.drawImage(hubTuCell(e,i),0,0);
  if(u){ g.globalCompositeOperation='lighter'; g.globalAlpha=u; g.drawImage(hubTuCell(e,j),0,0); } return c; }
function hubTuPut(c,b,mir){ if(mir){ const AX=HUB_TU.ax; if(fxOff(2*AX-(b[0]+b[2])/2,(b[1]+b[3])/2,(b[2]-b[0])*.75)) return; ctx.transform(-1,0,0,1,2*AX,0); ctx.drawImage(c,b[0],b[1],b[2]-b[0],b[3]-b[1]); ctx.transform(-1,0,0,1,2*AX,0); } else { if(fxOff((b[0]+b[2])/2,(b[1]+b[3])/2,(b[2]-b[0])*.75)) return; ctx.drawImage(c,b[0],b[1],b[2]-b[0],b[3]-b[1]); } }
/* кой кадър от гребането е в миг p: кадрите не са през равно време, а през равен път на върха */
function hubTuFin(p){ const ph=HUB_TU.fin.ph, n=ph.length; let i=hubTu.fi; if(!(ph[i]<=p)) i=0; while(i+1<n&&ph[i+1]<=p) i++; hubTu.fi=i; const a=ph[i], b=i+1<n?ph[i+1]:1; return [i,(i+1)%n,(p-a)/(b-a)]; }
function hubTuBody(now){ const q=hubTu, T=HUB_TU, fin=hubSh('fin'), back=hubSh('back'), head=hubSh('head'), L=q.lite&4; fin.free=back.free=1;
  /* опашката и задните плавници: не в крак с предните и един с друг */
  const cyc=(p,n,at)=>{ const f=((p%1)+1)%1*n, i=Math.floor(f)%n; return [at+i,at+(i+1)%n,f-Math.floor(f)]; };
  const part=(e,key,k,box,mir)=>{ if(L) hubTuDirect(e,k[0],k[1],k[2],box,mir); else hubTuPut(hubTuMix(e,key,k[0],k[1],k[2]),box,mir); };
  part(back,'tail',cyc(q.ph*2+.2,T.tail.n,T.tail.at),T.tail.box,0);
  part(back,'legL',cyc(q.ph+.47,T.leg.n,T.leg.at),T.leg.box,0);
  part(back,'legR',cyc(q.ph+.92,T.leg.n,T.leg.at),T.leg.box,1);
  const k=hubTuFin(q.ph); if(L){ hubTuDirect(fin,k[0],k[1],k[2],T.fin.box,0); hubTuDirect(fin,k[0],k[1],k[2],T.fin.box,1); } else { const c=hubTuMix(fin,'fin',k[0],k[1],k[2]); hubTuPut(c,T.fin.box,0); hubTuPut(c,T.fin.box,1); }
  /* главата: поклаща се бавно, вратът се протяга с маха; мигането е клепач върху очите */
  const sw=(.42+.3*q.sv)*(.62*Math.sin(now/3300)+.38*Math.sin(now/7100+1.3)), f=Math.max(0,Math.min(T.head.n-1.001,(sw+1)/2*(T.head.n-1))), i=Math.floor(f);
  const b0=T.head.box, dy=-(2.5+4*q.sv)*Math.sin(2*Math.PI*(q.ph-.2))-1.5*Math.sin(now/2300), b=[b0[0],b0[1]+dy,b0[2],b0[3]+dy], blink=now-q.blinkT<190, fr=Math.round(f), ey=T.head.eyes[fr], LD=T.head.lid, cx=(T.head.n%head.c)*head.w, cy=Math.floor(T.head.n/head.c)*head.h;
  const lids=(g,x,y)=>{ for(let s=0;s<2;s++){ const id=fr*2+s; g.drawImage(head.im,cx+(id%T.head.per)*LD,cy+Math.floor(id/T.head.per)*LD,LD,LD,x+ey[s*2],y+ey[s*2+1],LD,LD); } };
  if(L){ hubTuDirect(head,i,i+1,f-i,b,0); if(blink&&!fxOff((b[0]+b[2])/2,(b[1]+b[3])/2,(b[2]-b[0])*.75)) lids(ctx,b[0],b[1]); }
  else { const h=hubTuMix(head,'head',i,i+1,f-i); if(blink){ const g=h.g; g.globalCompositeOperation='source-over'; g.globalAlpha=1; lids(g,0,0); } hubTuPut(h,b,0); } }
function hubTuIsle(){ const e=hubSh('isle'), b=HUB_TU.isle.box; ctx.drawImage(e.im,b[0],b[1],b[2]-b[0],b[3]-b[1]); }
/* целият кадър в живия вид. Всичко върху костенурката (островът, пътят, огньовете, знакът) се надига заедно с нея. */
function hubTuDraw(now,st){ const q=hubTu, L=q.lite|0; hubTuSkipOn(); hubTuPace(); hubTuStep(now,st); if(L&1) hubTuSeaL(); else hubTuSea(); hubTuSeaLife(now);
  const AX=HUB_TU.ax; ctx.save(); if(L&2){ const z=cam.s*DPR; ctx.translate(0,Math.round(-2.4*q.b*z)/z); } else { const s=1+.0048*q.b; ctx.transform(s,0,0,s,AX*(1-s),830*(1-s)-2.4*q.b); }
  hubTuBody(now); if(L&2) hubTuIsleL(); else hubTuIsle(); hubHoverGlow(); const m=hubMarkerAt(now,st); hubPath(st,m[2]); hubFires(now,st); hubAskRing(now,st,1/cam.s); hubMarker(now,m[0],m[1],1/cam.s,st,m[2]); ctx.restore();
  hubClouds(now); }
