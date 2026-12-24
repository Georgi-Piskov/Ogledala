/* Хъбът на „Островът на Котбар“: островът отгоре. Оттук Водещият влиза в стаите и мести знака „партито е тук“.
   Обикалянето е свободно (временно решение, виж kotbar-ostrov.md): знакът отива, където го пратиш; препоръчаният ред е 1 → 4.
   На екрана на играчите има само картината, знакът, изминатият път и огън на прага на минатите стаи — без имена, числа и обяснения.
   Играч може да посочи място („Натам?“): това е само предложение — там светва кръг, а дали партито тръгва, решава Водещият.
   Стая, чиято карта още не е заредена (няма я в maps/levels.js), не се отваря; щом се появи, бутонът ѝ става сам. */

/* Местата (части от W/H на assets/island.jpg). at = къде стои знакът; way = пътят от мястото до голямата зала (всички
   коридори излизат там, така че от стая в стая се минава през нея; пътят слиза покрай колоните до свободната ивица
   между първия и втория им ред и върви по нея); fire = прагът, където гори огънят на мината стая;
   poly = очертанието. Имената, номерата и текстовете ги вижда само Водещият. */
const HUB_PL=[
 {id:'dock',n:'⚓',name:'Пристанът',kind:'начало',at:[.086,.372],way:[[.128,.372],[.178,.345],[.212,.415],[.262,.497],[.288,.578],[.300,.665]],fire:null,
  poly:[[.018,.335],[.072,.335],[.075,.215],[.118,.150],[.205,.125],[.262,.150],[.297,.205],[.300,.345],[.258,.395],[.240,.470],[.150,.490],[.122,.415],[.062,.405],[.058,.515],[.018,.515]],
  read:'Лодката опира в камък, не в пясък. Бряг няма: стените излизат право от водата, зелени до височината на прилива и сиви нагоре. Къс кей, едно колче за въжето и врата без крило. Зад нея — малка стая без покрив: няколко делви, плетен кош, сандък с изгнил капак. От стената ви гледа седнала котка, издялана в камъка.',
  dm:'<b>Начало.</b> Тук партито слиза от лодката. Островът е само стаи — няма двор и няма пътеки отвън. Всички коридори излизат в голямата зала с колоните, така че от стая в стая се минава през нея. Покриви няма, затова всичко се вижда отгоре.<br><b>Ред (временно):</b> свободно обикаляне; препоръчан ред 1 → 2 → 3 → 4 — наученото в първите две стаи служи в Арената и в Сметката. Докато партито само минава през голямата зала, подът ѝ е гол камък; Арената се буди, когато ти решиш.'},
 {id:'trophy',n:1,name:'Залата на трофеите',kind:'проучване',battle:'trophy',at:[.392,.235],way:[[.392,.365],[.392,.500],[.392,.545],[.436,.578],[.436,.665]],fire:[.392,.395],
  poly:[[.290,.085],[.330,.020],[.458,.020],[.492,.085],[.492,.350],[.458,.392],[.325,.392],[.290,.350]],
  read:'Дълга зала без покрив. От двете страни — сводести ниши, във всяка по една каменна поставка, а в дъното още три под голяма седнала котка. Дъждът е мил плочите с години и редовете, издълбани по тях, пак се четат.',
  dm:'<b>Проучване, не бой.</b> Плочите под трофеите са сметководната книга на ловец, който е и измамник — някои лъжат и това личи по самите глави. Сред трофеите са четирите вида котки от Арената: който гледа внимателно, научава слабостите им. Цените по плочите са уликата за Сметката.'},
 {id:'luck',n:2,name:'Стаята на късмета',kind:'загадка',battle:'luck',at:[.611,.200],way:[[.594,.350],[.593,.500],[.593,.545],[.551,.578],[.551,.665]],fire:[.593,.392],
  poly:[[.611,.022],[.655,.035],[.693,.072],[.718,.128],[.727,.195],[.718,.262],[.693,.318],[.655,.355],[.611,.368],[.567,.355],[.529,.318],[.504,.262],[.495,.195],[.504,.128],[.529,.072],[.567,.035]],
  read:'Кръгла стая. Осем каменни котки седят в кръг по стената, всяка на своя поставка, и всички гледат към средата. Там, в пода, е нареден цвят от светли и тъмни камъчета, а около него — четири котки, които се гонят в кръг.',
  dm:'<b>Загадка.</b> Късметът тук не се създава, а се мести. Наградата от стаята е „хвърлям с Барона“: веднъж в Арената партито избира следващия под, вместо да чака реда (в панела на Арената това са бутоните за ръчен избор).'},
 {id:'arena',n:3,name:'Арената',kind:'бой',battle:'arena',at:[.500,.745],way:[[.500,.665]],fire:[.478,.503],
  poly:[[.232,.475],[.765,.475],[.765,.987],[.232,.987]],
  read:'Най-голямата зала на острова. Шест дебели колони, на всяка — седнала котка. Подът е от големи плочи, а от двете страни няма нищо: плочите свършват и долу е морето. Между плочите се вижда тънка, много права фуга.',
  dm:'<b>Бой.</b> Подът се сменя всеки рунд — шипове, лава, сняг, лед; четири големи котки, по една у дома на всеки под. Всичко е в раздел „Капани“ на картата на Арената.<br>Всички коридори излизат тук. Докато партито само минава, залата спи.'},
 {id:'bill',n:4,name:'Сметката',kind:'пазарене',battle:'bill',at:[.795,.405],way:[[.772,.450],[.737,.503],[.722,.578],[.708,.665]],fire:[.757,.478],
  poly:[[.735,.125],[.800,.085],[.935,.125],[.972,.175],[.968,.455],[.905,.475],[.800,.455],[.762,.440],[.705,.405]],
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
function hubRoute(a,b){ const A=hubPl(a), B=hubPl(b); if(!A||!B) return []; if(a===b) return [[A.at[0]*W,A.at[1]*H]]; return [A.at].concat(A.way||[],(B.way||[]).slice().reverse(),[B.at]).map(p=>[p[0]*W,p[1]*H]); }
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
function hubResetAsk(){ if(IS_PLAYER) return; askConfirm({icon:'⛵',title:'Островът — отначало?',text:'Знакът се връща на пристана, пътят и отметките „мината“ се изтриват. Картите на стаите не се пипат.',yes:'Отначало',no:'Не',onYes:hubReset}); }

/* ---------- раздел „Сцена“ на Водещия ---------- */
function hubScene(){ const st=hubSt(); if(!st) return ''; const ms=S.maps.hub, cur=hubPl(st.at)||HUB_PL[0]; const rooms=HUB_PL.filter(p=>p.battle), nDone=rooms.filter(p=>st.done.includes(p.id)).length;
  let h=`<div class="card" id="hubCard" style="border-color:var(--gold)"><div class="zhead"><div class="ticon">📍</div><div class="tname" id="hubAt">Партито е при: ${cur.name}</div><span class="pill" id="hubCnt">${nDone} от ${rooms.length} минати</span></div>`
   +`<p class="muted" style="margin:6px 0 0">Обикалянето е свободно: знакът отива, където го пратиш, а играчите виждат само него и изминатия път. Препоръчан ред: 1 → 2 → 3 → 4. На прага на мината стая гори огън.</p>`
   +`<div class="row"><button class="btn sm warn" id="hubReset" onclick="hubResetAsk()">⟲ Отначало</button></div></div>`;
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

/* ---------- рисуване ---------- */
function hubSoftSpr(){ if(hubSoft) return hubSoft; const c=document.createElement('canvas'); c.width=c.height=128; const q=c.getContext('2d'); const g=q.createRadialGradient(64,64,0,64,64,64); g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(.5,'rgba(255,255,255,.35)'); g.addColorStop(1,'rgba(255,255,255,0)'); q.fillStyle=g; q.fillRect(0,0,128,128); return hubSoft=c; }
function hubShadeSpr(){ if(hubShade) return hubShade; const c=document.createElement('canvas'); c.width=c.height=128; const q=c.getContext('2d'); q.fillStyle='#fff'; q.fillRect(0,0,128,128); const g=q.createRadialGradient(64,64,0,64,64,64); g.addColorStop(0,'rgba(132,144,170,1)'); g.addColorStop(.55,'rgba(196,203,218,1)'); g.addColorStop(1,'rgba(255,255,255,1)'); q.fillStyle=g; q.beginPath(); q.arc(64,64,64,0,7); q.fill(); return hubShade=c; }
/* Къде е морето: чете се от самата картина (синьо-зеленото надделява над червеното), веднъж. Там проблясва водата. */
function hubSeaCells(){ if(hubSea) return hubSea; if(hubSeaTry>6) return null; const im=getImg('hub'); if(!im||!im.complete||!im.naturalWidth) return null; hubSeaTry++;
  try{ const cw=96, ch=Math.round(96*H/W), c=document.createElement('canvas'); c.width=cw; c.height=ch; const q=c.getContext('2d'); q.drawImage(im,0,0,cw,ch); const d=q.getImageData(0,0,cw,ch).data, out=[];
    for(let y=1;y<ch-1;y++) for(let x=1;x<cw-1;x++){ const i=(y*cw+x)*4, r=d[i], g=d[i+1], b=d[i+2]; if(b>r+14&&g>r+8&&r<110) out.push([(x+.5)/cw,(y+.5)/ch]); }
    hubSea=out; }catch(e){ hubSea=[]; }
  return hubSea; }
function hubRnd(i,k){ const v=Math.sin(i*127.1+k*311.7)*43758.5453; return v-Math.floor(v); }
function hubSeaLife(now){ const sea=hubSeaCells(); if(!sea||sea.length<40) return; const sp=hubSoftSpr(); ctx.save(); ctx.globalCompositeOperation='lighter';
  for(let i=0;i<54;i++){ const per=2600+hubRnd(i,1)*3400, tt=now/per+hubRnd(i,2), ep=Math.floor(tt), k=tt-ep; const a=Math.sin(k*Math.PI); if(a<.05) continue; const c=sea[Math.floor(hubRnd(i,ep%977+3)*sea.length)%sea.length];
    const x=(c[0]+(hubRnd(i,ep%991+5)-.5)*.008)*W, y=(c[1]+(hubRnd(i,ep%983+7)-.5)*.008)*H, r=W*(.003+.0035*hubRnd(i,4)); ctx.globalAlpha=.3*a; ctx.drawImage(sp,x-r*2.6,y-r*.7,r*5.2,r*1.4); ctx.globalAlpha=.5*a; ctx.drawImage(sp,x-r*.6,y-r*.6,r*1.2,r*1.2); }
  ctx.restore(); }
/* сенки на облаци, които минават бавно над острова */
function hubClouds(now){ const c=hubShadeSpr(); ctx.save(); ctx.beginPath(); ctx.rect(0,0,W,H); ctx.clip(); ctx.globalCompositeOperation='multiply'; ctx.globalAlpha=.55;
  for(let i=0;i<3;i++){ const per=95000+i*37000, k=((now/per)+i*.37)%1, x=(-.4+1.8*k)*W, y=(.2+.3*i+.05*Math.sin(now/21000+i))*H, rx=W*(.27+.05*i), ry=H*(.22+.04*i); ctx.drawImage(c,x-rx,y-ry,rx*2,ry*2); }
  ctx.restore(); }
/* ръбът на картината се стопява в черното около нея */
function hubEdge(){ const e=W*.035; ctx.save(); [[0,0,e,0,0,0,e,H],[W,0,W-e,0,W-e,0,e,H],[0,0,0,e,0,0,W,e],[0,H,0,H-e,0,H-e,W,e]].forEach(a=>{ const g=ctx.createLinearGradient(a[0],a[1],a[2],a[3]); g.addColorStop(0,'rgba(0,0,0,1)'); g.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=g; ctx.fillRect(a[4],a[5],a[6],a[7]); }); ctx.restore(); }

/* стъпки по пътя от d0 до d1 (световни пиксели); al = колко личат */
function hubFeet(pts,d0,d1,al){ const gap=W*.0105, rx=W*.0034, ry=W*.0019; let n=0; for(let d=gap*1.6;d<d1-gap*.5;d+=gap,n++){ if(d<d0) continue; const p=hubAlong(pts,d), side=(n%2?1:-1)*W*.0027, x=p[0]-p[3]*side, y=p[1]+p[2]*side, ang=Math.atan2(p[3],p[2]);
   ctx.beginPath(); ctx.ellipse(x+W*.0006,y+W*.0011,rx,ry,ang,0,7); ctx.fillStyle=`rgba(14,10,6,${.55*al})`; ctx.fill(); ctx.beginPath(); ctx.ellipse(x,y,rx*.86,ry*.8,ang,0,7); ctx.fillStyle=`rgba(${HUB_GOLD},${.85*al})`; ctx.fill(); } }
function hubPath(st,walkD){ const ids=(st.path||[]).filter(id=>hubPl(id)); if(ids.length<2) return; ctx.save();
  for(let j=1;j<ids.length;j++){ const pts=hubRoute(ids[j-1],ids[j]), L=hubLen(pts), last=j===ids.length-1, age=ids.length-1-j; hubFeet(pts,0,last&&walkD!=null?walkD:L,Math.max(.25,1-age*.22)); }
  ctx.restore(); }
function hubFires(now,st){ (st.done||[]).forEach((id,j)=>{ const p=hubPl(id); if(!p||!p.fire) return; const x=p.fire[0]*W, y=p.fire[1]*H; const fl=.84+.16*Math.sin(now/130+j*2.1)*Math.sin(now/71+j); const r=W*.02; ctx.save(); ctx.globalCompositeOperation='lighter'; blit(SPR.fire,x,y,r*2.6*fl,.32); blit(SPR.fire,x,y-r*.1,r*fl,.95); blit(hubSoftSpr(),x,y-r*.12,r*.3,.9); ctx.restore(); }); }
/* знакът: върви по пътя, когато мястото се смени, иначе стои */
function hubMarkerAt(now,st){ const p=hubPl(st.at)||HUB_PL[0]; if(st.ts!==hubSeenTs){ const first=hubSeenTs===-1; hubSeenTs=st.ts; const ids=(st.path||[]).filter(id=>hubPl(id)); hubWalk=null;
    if(!first&&ids.length>=2&&ids[ids.length-1]===st.at){ const pts=hubRoute(ids[ids.length-2],st.at), L=hubLen(pts); if(L>2) hubWalk={pts,L,t0:now,ms:1300+L/W*4200}; } }
  if(hubWalk){ const k=Math.min(1,(now-hubWalk.t0)/hubWalk.ms), e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2, d=hubWalk.L*e, q=hubAlong(hubWalk.pts,d); if(k>=1) hubWalk=null; return [q[0],q[1],k>=1?null:d]; }
  return [p.at[0]*W,p.at[1]*H,null]; }
function hubMarker(now,X,Y,u){ ctx.save(); const pu=.5+.5*Math.sin(now/520); ctx.globalCompositeOperation='lighter'; blit(SPR.fire,X,Y,(34+8*pu)*u,.5); ctx.globalCompositeOperation='source-over';
  for(let k=0;k<2;k++){ const t=((now/1700)+k*.5)%1; ctx.beginPath(); ctx.ellipse(X,Y,(8+26*t)*u,(8+26*t)*u*.55,0,0,7); ctx.strokeStyle=`rgba(243,210,122,${.6*(1-t)})`; ctx.lineWidth=2*u; ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(X,Y,7*u,3.6*u,0,0,7); ctx.fillStyle='rgba(0,0,0,.45)'; ctx.fill();
  const R=13*u, bob=(2+1.6*Math.sin(now/600))*u, cy=Y-R*2.25-bob; ctx.beginPath(); ctx.moveTo(X,Y-bob); ctx.bezierCurveTo(X-R*.35,Y-bob-R*.9,X-R,cy+R*.75,X-R,cy); ctx.arc(X,cy,R,Math.PI,0); ctx.bezierCurveTo(X+R,cy+R*.75,X+R*.35,Y-bob-R*.9,X,Y-bob); ctx.closePath();
  const g=ctx.createLinearGradient(X,cy-R,X,Y); g.addColorStop(0,'#f6dc92'); g.addColorStop(1,'#b98d36'); ctx.fillStyle=g; ctx.shadowColor='rgba(0,0,0,.55)'; ctx.shadowBlur=6*DPR; ctx.fill(); ctx.shadowBlur=0; ctx.lineWidth=1.6*u; ctx.strokeStyle='rgba(20,14,6,.85)'; ctx.stroke();
  ctx.beginPath(); ctx.arc(X,cy,R*.62,0,7); ctx.fillStyle='#14110c'; ctx.fill(); ctx.beginPath(); ctx.arc(X,cy,R*.27,0,7); ctx.fillStyle='#f6dc92'; ctx.fill();
  ctx.restore(); }
/* посоченото от играч място: кръг, който пулсира, докато Водещият реши */
function hubAskRing(now,st,u){ const a=st.ask, p=a&&hubPl(a.to); if(!p) return; const X=p.at[0]*W, Y=p.at[1]*H; ctx.save(); for(let k=0;k<3;k++){ const t=((now/1500)+k/3)%1; ctx.beginPath(); ctx.ellipse(X,Y,(10+34*t)*u,(10+34*t)*u*.6,0,0,7); ctx.strokeStyle=`rgba(255,250,235,${.75*(1-t)})`; ctx.lineWidth=2.2*u; ctx.stroke(); } ctx.beginPath(); ctx.arc(X,Y,3.2*u,0,7); ctx.fillStyle='rgba(255,250,235,.9)'; ctx.fill(); ctx.restore(); }
function hubHoverGlow(){ if(!IS_PLAYER||!hubHover) return; const p=hubPl(hubHover); if(!p) return; ctx.save(); ctx.beginPath(); p.poly.forEach(([x,y],i)=>i?ctx.lineTo(x*W,y*H):ctx.moveTo(x*W,y*H)); ctx.closePath(); ctx.fillStyle='rgba(255,244,214,.07)'; ctx.fill(); ctx.strokeStyle='rgba(255,244,214,.3)'; ctx.lineWidth=1.5/cam.s; ctx.stroke(); ctx.restore(); }
function hubDrawUnder(now){ const st=hubSt(); if(!st) return; hubClouds(now); hubSeaLife(now); hubEdge(); hubHoverGlow(); hubFires(now,st); const m=hubMarkerAt(now,st); hubPath(st,m[2]); hubAskRing(now,st,1/cam.s); hubMarker(now,m[0],m[1],1/cam.s); }

registerMap({ id:'hub', kind:'hub', order:0, tab:'Островът', title:'Островът на Котбар', kicker:'Храмът на бога-котка', sub:'Бряг няма. Стените излизат право от водата.',
 img:'assets/island.jpg', W:1536, H:1024, gridPx:46, grid:false,
 hint:{touch:'Влачете с пръст, за да разгледате. „Сочи“ показва на всички къде гледате; задържане на празно място праща сигнал.',mouse:'Влачете, за да разгледате. „Сочи“ или Shift + мишката показва на всички къде гледате.'},
 start:i=>[.03+i*.012,.60],
 zones:HUB_PL.map(p=>({id:p.id,n:p.n,name:p.name,read:p.read,dm:p.dm,poly:p.poly,battle:p.battle})),
 traps:[],
 hooks:{
  fresh(ms){ if(!ms.isle||typeof ms.isle!=='object') ms.isle={at:'dock',path:['dock'],done:[],ask:null,ts:0}; const st=ms.isle; if(!hubPl(st.at)) st.at='dock'; if(!Array.isArray(st.path)||!st.path.length) st.path=[st.at]; if(!Array.isArray(st.done)) st.done=[]; if(st.ask===undefined) st.ask=null; if(!ms.zoneActive||!hubPl(ms.zoneActive)) ms.zoneActive=st.at; },
  /* общата мъгла на ядрото излиза извън картината и сивее върху черното около нея — тук я няма; живото са облаците и водата */
  enter(){ hubWalk=null; hubSeenTs=-1; hubHover=null; for(let i=parts.length-1;i>=0;i--) if(parts[i].perm==='mist') parts.splice(i,1); },
  leave(){ hubHover=null; },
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
