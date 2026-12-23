/* ============================================================
   Залата на Огнар · Голямата зала — карта отгоре с грид по 5 фута (45 × 15 клетки).
   Договорът с ядрото е в brorentorm-pages/LEVEL-API.md (версия 1.5). Имената тук започват с hall / HALL_.
   Зависи от maps/hub.js (зарежда се преди него): hubNight(), hubDnTick(), hubSetNight(), hubDnCard(), hubTab(), hubBoardSync(), AREAS.

   Хората в залата са на два слоя и НЕ са пулчета на ядрото:
   · Именувани (HALL_NPC): тук е само това, което може да види и играч — къде стои денем и къде вечер, кой образ е, колко е едър.
     Името, белегът жив/паднал и бележките (какъв е, какво иска, какво знае, как говори) са в maps/hall_dm.js, който се зарежда
     само на екран на Водещия. Името стига до играчите чак с „представи се“ — тогава Водещият го записва в общото състояние.
   · Тълпа: безименни фигури по пейките, смятат се от едно число (HALL_SEED) и не са в състоянието.
   В общото състояние (S.maps.hall.hall) е само промененото:
     np:{id:{s:1,           показан на играчите
             i:'Име',       представил се е (името, което виждат играчите)
             m:[x,y,фаза]}} преместен от Водещия (важи за деня или за вечерта, в която е преместен)
     crowd:1|0              тълпата се вижда ли при играчите
     notes:{id:'…'}         бележки на Водещия — шифровани с ключ от dmSeal; екран на играч не може да ги прочете
   Ден и вечер: едно състояние за целия храм (hub.js). Денем залата е полупразна и светла; вечер всички са на масите и свети огнището.
   Рисуват се само фигурите в кадър.
   Подложката assets/hall_map.jpg е от ChatGPT (изворът е assets/src/hall_gpt_src.jpg); HALL_GEO е мерена по нея.
   ============================================================ */
const HALL_W=2172, HALL_H=724, HALL_C=45, HALL_R=15, HALL_CW=HALL_W/HALL_C, HALL_SEED=71423;
const HALL_AMB_DAY=[210,204,192], HALL_AMB_NIGHT=[46,43,60];

/* ---------- Геометрията на залата, в пиксели на картината assets/hall_map.jpg (2172 × 724). Правоъгълниците са [x0,y0,x1,y1].
   Мерено е по картината; проверява се с налагане: python assets/src/ognar_paint.py → assets/src/over_hall.jpg ---------- */
const HALL_GEO={
  room:[75,62,2100,650],                                               // вътрешността (между стените)
  hearth:[400,312,1625,392],                                           // огънят в дългото огнище; каменният му ръб е с ~35 px по-широк
  dais:[1735,115,2100,605],                                            // високото място заедно със стъпалата
  chair:[1875,135,2035,425],                                           // огромният празен стол
  /* масите: x0–x1 е дъската, y — оста ѝ; n и s са линиите, на които седят хората на северната и на южната пейка */
  tables:[{x0:310,x1:683,y:213,n:166,s:258},{x0:850,x1:1215,y:213,n:166,s:258},{x0:1378,x1:1690,y:213,n:166,s:258},
          {x0:308,x1:675,y:476,n:433,s:521},{x0:850,x1:1215,y:476,n:433,s:521},{x0:1378,x1:1688,y:476,n:433,s:521}],
  seats:7,                                                             // места на една пейка
  braziers:[[1813,160],[1813,497]],                                    // двата каменни мангала на високото място
  /* вратите: side = стената (w/n/s/e), x,y = средата на отвора, w = ширина, to = накъде води (id от AREAS) */
  doors:[{id:'dW',side:'w',x:75,y:355,w:150,to:'yard'},
         {id:'dN1',side:'n',x:342,y:62,w:100,to:'kitchen'},{id:'dN2',side:'n',x:911,y:62,w:100,to:'mead'},{id:'dN3',side:'n',x:1752,y:62,w:100,to:'sleep'},
         {id:'dS1',side:'s',x:342,y:650,w:100,to:'kids'},{id:'dS2',side:'s',x:912,y:650,w:100,to:'names'},{id:'dS3',side:'s',x:1413,y:650,w:100,to:'names'},{id:'dS4',side:'s',x:1740,y:650,w:100,to:'bath'},
         {id:'dE',side:'e',x:2100,y:345,w:160,to:'hearth'}],
  /* мотивите от живота на Огнар — къде са в картината (за бележките на Водещия; на екрана не се надписват) */
  motifs:{horns:[1955,180],axes:[527,105],bolt:[1145,100],belt:[1432,98],spears:[1565,105],axes2:[1058,610],stand:[532,610]}
};
/* огньовете за общата светлина на ядрото (части от W/H): девет по огнището + двата мангала */
const HALL_FIRES=(()=>{ const h=HALL_GEO.hearth, o=[]; for(let i=0;i<9;i++) o.push([h[0]+45+(h[2]-h[0]-90)*i/8,(h[1]+h[3])/2]); HALL_GEO.braziers.forEach(b=>o.push(b)); return o.map(p=>[p[0]/HALL_W,p[1]/HALL_H]); })();

/* ---------- Именуваните: само видимото. d = къде е денем, n = къде е вечер (пиксели на картината) или null = не е в залата.
   p = кой образ (номер в assets/hall_faces.webp); sz = едрина (1 човек, 1.15 голиат, .85 джудже, .7 дете); look = временният образ, докато няма портрет. ---------- */
const HALL_NPC=[
  {id:'og01',p:0, sz:1.15,d:[1925,492], n:[1925,492], look:{skin:'#a9a39b',hair:'#e6e2da',gol:1,cl:'#6d5a3e'}},
  {id:'og02',p:1, sz:1,   d:[345,112],  n:[770,288],  look:{skin:'#c99a74',hair:'#5a3a22',cl:'#8a7a5c'}},
  {id:'og03',p:2, sz:.85, d:null,       n:[990,116],  look:{skin:'#d4a585',hair:'#b5532a',cl:'#7a5a2c',braid:1}},
  {id:'og04',p:3, sz:1,   d:[1295,215], n:[1690,352], look:{skin:'#b9a48e',hair:'#8d8a84',cl:'#4c5560'}},
  {id:'og05',p:4, sz:1.15,d:null,       n:[337,166],  look:{skin:'#9b978f',hair:null,gol:1,cl:'#7d6a4a'}},
  {id:'og06',p:5, sz:1.15,d:null,       n:[1032,521], look:{skin:'#8f949a',hair:null,gol:1,cl:'#5a4a3a'}},
  {id:'og07',p:6, sz:1,   d:null,       n:[1492,433], look:{skin:'#d1a988',hair:'#3a2a20',cl:'#8c4b3a',braid:1}},
  {id:'og08',p:7, sz:1,   d:null,       n:[1540,433], look:{skin:'#b7b0a6',hair:'#4a4038',cl:'#56606a'}},
  {id:'og09',p:8, sz:.7,  d:[770,470],  n:[1985,505], look:{skin:'#d8ad8a',hair:'#c9a05a',cl:'#a98a4a'}},
  {id:'og10',p:9, sz:1.15,d:[125,225],  n:[125,225],  look:{skin:'#8d9298',hair:null,gol:1,cl:'#4a4640'}},
  {id:'og11',p:10,sz:1.15,d:null,       n:[990,258],  look:{skin:'#a59f96',hair:'#2e2a28',gol:1,cl:'#7a6a3a',braid:1}},
  {id:'og12',p:11,sz:1.15,d:null,       n:[1716,213], look:{skin:'#a09a92',hair:null,gol:1,cl:'#3f5a4a'}},
  {id:'og13',p:12,sz:1,   d:null,       n:[228,346],  look:{skin:'#9aa0a8',hair:'#6a6660',cl:'#5c4a3a',horn:1}},
  {id:'og14',p:13,sz:1,   d:[2062,300], n:[1850,300], look:{skin:'#cfa686',hair:'#1e1a18',cl:'#6a6258',braid:1}}
];
const HALL_BY={}; HALL_NPC.forEach(n=>HALL_BY[n.id]=n);
if(typeof AREAS!=='undefined'&&AREAS.hall) AREAS.hall.npcs=HALL_NPC.map(n=>n.id);   // таблицата на местата знае кои именувани са тук
/* Образите: когато листовете с портрети дойдат, се режат в един файл (решетка) и тук се пише src. Докато е null, се рисува временен образ. */
const HALL_FACE={src:'assets/hall_faces.webp',cols:6,cell:256};
/* бележките за Водещия са в отделен файл и не се зареждат на екран на играч */
if(!IS_PLAYER){ const hallDmS=document.createElement('script'); hallDmS.src='maps/hall_dm.js?v='+(window.BUILD||'0'); hallDmS.onload=()=>{ try{ if(M&&M.id==='hall') buildTraps(); }catch(e){} }; document.head.appendChild(hallDmS); }
function hallDm(id){ return (!IS_PLAYER&&window.HALL_DM&&window.HALL_DM[id])||null; }

/* ---------- Състояние ---------- */
function hallFresh(ms){ if(!ms.hall||typeof ms.hall!=='object') ms.hall={np:{},crowd:1,notes:{}}; const f=ms.hall; if(!f.np||typeof f.np!=='object') f.np={}; if(!f.notes||typeof f.notes!=='object') f.notes={}; if(f.crowd==null) f.crowd=1; }
function hallSt(){ const ms=S&&S.maps&&S.maps.hall; if(!ms) return {np:{},crowd:1,notes:{}}; if(!ms.hall) hallFresh(ms); return ms.hall; }
function hallNp(id){ return hallSt().np[id]||{}; }
function hallNpW(id){ const f=hallSt(); return f.np[id]||(f.np[id]={}); }
function hallNpTidy(id){ const f=hallSt(), q=f.np[id]; if(q&&!q.s&&!q.i&&!q.m) delete f.np[id]; }
function hallPhase(){ return hubNight()?1:0; }
/* къде е човекът сега (пиксели) или null, ако не е в залата */
function hallPos(n,ph){ if(ph==null) ph=hallPhase(); const q=hallNp(n.id); if(q.m&&q.m[2]===ph) return [q.m[0],q.m[1]]; const c=ph?n.n:n.d; return c?[c[0],c[1]]:null; }
function hallSees(n){ return !IS_PLAYER||!!hallNp(n.id).s; }
function hallR(n){ return HALL_CW*.46*(n.sz||1); }
function hallNpcAt(x,y){ for(let i=HALL_NPC.length-1;i>=0;i--){ const n=HALL_NPC[i]; if(!hallSees(n)) continue; const p=hallPos(n); if(p&&Math.hypot(p[0]-x,p[1]-y)<=hallR(n)*1.08) return n; } return null; }
/* името, което този екран има право да покаже: при Водещия — от бележките; при играчите — само след „представи се“ */
function hallName(n){ const q=hallNp(n.id); if(IS_PLAYER) return q.i||''; const d=hallDm(n.id); return (d&&d.name)||q.i||''; }

/* ---------- Действия на Водещия ---------- */
let hallSel=null, hallDrag=null, hallDoorsOn=true;
function hallUi(){ if(IS_PLAYER) return; buildTraps(); }
/* Хрониката пътува в общото състояние, затова в нея влиза само име, което играчите вече знаят */
function hallLogName(n){ const q=hallNp(n.id); return q.i?esc(q.i):'някой, който още не се е представил'; }
function hallShow(id,v){ if(IS_PLAYER||!HALL_BY[id]) return; const n=HALL_BY[id], q=hallNpW(id); v=v==null?!q.s:!!v; if(!!q.s===v){ hallNpTidy(id); return; }
  if(v) q.s=1; else delete q.s; hallNpTidy(id); log(`${v?'👁 Показан':'◌ Скрит'}: ${hallLogName(n)}.`); const p=hallPos(n); if(v&&p&&M.id==='hall') pushFx('hall_show',p[0],p[1],{}); save(true); hallUi(); }
function hallIntro(id,v){ if(IS_PLAYER||!HALL_BY[id]) return; const n=HALL_BY[id], d=hallDm(id); if(!d||!d.name){ toast('Бележките още не са заредени.'); return; } const q=hallNpW(id); v=v==null?!q.i:!!v; if(!!q.i===v){ hallNpTidy(id); return; }
  if(v){ q.i=String(d.name).slice(0,40); const was=!!q.s; q.s=1; log(`🗣 Представи се: ${esc(d.name)}.`); const p=hallPos(n); if(p&&M.id==='hall') pushFx('hall_name',p[0],p[1],{n:q.i,r:hallR(n),nw:was?0:1}); }
  else { delete q.i; log('🗣 Едно име пак е скрито.'); } hallNpTidy(id); save(true); hallUi(); }
function hallShowAll(v){ if(IS_PLAYER) return; const ph=hallPhase(); const go=()=>{ HALL_NPC.forEach(n=>{ if(!hallPos(n,ph)) return; const q=hallNpW(n.id); if(v) q.s=1; else delete q.s; hallNpTidy(n.id); }); log(v?'👁 Показани са всички именувани, които са в залата.':'◌ Скрити са всички именувани в залата.'); save(true); hallUi(); };
  if(v) go(); else askConfirm({icon:'◌',title:'Скриваш всички именувани в залата?',text:'Имената на представилите се остават.',yes:'Скрий',onYes:go}); }
function hallMoveTo(id,x,y){ if(IS_PLAYER||!HALL_BY[id]) return; const cw=HALL_CW; if(MS().grid){ x=(Math.floor(x/cw)+.5)*cw; y=(Math.floor(y/cw)+.5)*cw; } x=Math.max(cw*.5,Math.min(HALL_W-cw*.5,x)); y=Math.max(cw*.5,Math.min(HALL_H-cw*.5,y));
  hallNpW(id).m=[Math.round(x*10)/10,Math.round(y*10)/10,hallPhase()]; save(true); hallUi(); }
function hallHome(id){ if(IS_PLAYER) return; const q=hallNp(id); if(!q.m) return; delete q.m; hallNpTidy(id); save(true); hallUi(); }
function hallCrowd(){ if(IS_PLAYER) return; const f=hallSt(); f.crowd=f.crowd?0:1; save(true); hallUi(); }
function hallPick(id){ if(IS_PLAYER) return; hallSel=(hallSel===id)?null:id; hallUi(); }
function hallGo(id){ const n=HALL_BY[id]; const p=n&&hallPos(n); if(p){ if(M.id!=='hall') return; flyToXY(p[0],p[1]); } }

/* ---------- Бележките на Водещия: шифровани в общото състояние (AES-GCM, ключ от dmSeal — играч не може да го сметне) ---------- */
let hallKeyP=null; const hallNoteTxt={}, hallNoteSrc={};
function hallKey(){ if(IS_PLAYER) return Promise.resolve(null); if(!hallKeyP) hallKeyP=(async()=>{ const hex=await dmSeal('ognar|belezhki'); if(!hex) return null; return crypto.subtle.importKey('raw',new Uint8Array(hex.match(/../g).map(h=>parseInt(h,16))),'AES-GCM',false,['encrypt','decrypt']); })().catch(()=>null); return hallKeyP; }
function hallB64(u){ let s=''; for(let i=0;i<u.length;i++) s+=String.fromCharCode(u[i]); return btoa(s); }
function hallU8(b){ const s=atob(b), u=new Uint8Array(s.length); for(let i=0;i<s.length;i++) u[i]=s.charCodeAt(i); return u; }
async function hallSeal(txt){ const k=await hallKey(); if(!k) return null; const iv=crypto.getRandomValues(new Uint8Array(12)); const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(txt))); const o=new Uint8Array(12+ct.length); o.set(iv); o.set(ct,12); return hallB64(o); }
async function hallOpen(b){ const k=await hallKey(); if(!k) return null; try{ const u=hallU8(b); return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},k,u.slice(12))); }catch(e){ return null; } }
async function hallSetNote(id,txt){ if(IS_PLAYER||!HALL_BY[id]) return; txt=String(txt==null?'':txt).trim().slice(0,400); const f=hallSt();
  if(!txt){ if(!f.notes[id]) return; delete f.notes[id]; delete hallNoteTxt[id]; delete hallNoteSrc[id]; save(true); hallUi(); return; }
  if(hallNoteTxt[id]===txt&&f.notes[id]) return; const c=await hallSeal(txt); if(!c){ toast('Бележката не се записа — няма ключ на Водещия.'); return; }
  hallSt().notes[id]=c; hallNoteTxt[id]=txt; hallNoteSrc[id]=c; save(true); hallUi(); }
/* разшифрова новодошлите бележки (друг екран на Водещия, презареждане) и прерисува панела, щом са готови */
function hallNotesSync(){ if(IS_PLAYER) return; const nt=hallSt().notes; for(const id in hallNoteSrc){ if(!nt[id]){ delete hallNoteSrc[id]; delete hallNoteTxt[id]; } }
  for(const id in nt){ const c=nt[id]; if(hallNoteSrc[id]===c) continue; hallNoteSrc[id]=c; hallOpen(c).then(t=>{ if(hallNoteSrc[id]!==c) return; hallNoteTxt[id]=t==null?'':t; if(M&&M.id==='hall') buildTraps(); }); } }

/* ---------- Образи: изрезка от листа с портрети или временен образ, нарисуван тук ---------- */
let hallAtlas=null; const hallFaceC={};
function hallAtlasImg(){ if(!HALL_FACE.src) return null; if(!hallAtlas){ hallAtlas=new Image(); hallAtlas.onload=()=>{ for(const k in hallFaceC) delete hallFaceC[k]; try{ if(!IS_PLAYER&&M&&M.id==='hall') buildTraps(); }catch(e){} }; hallAtlas.src=HALL_FACE.src; } return hallAtlas.complete&&hallAtlas.naturalWidth?hallAtlas:null; }
function hallBust(g,s,L){ const hs=hashStr(L.cl+L.skin)%360; const bg=g.createRadialGradient(s*.5,s*.42,s*.05,s*.5,s*.5,s*.6); bg.addColorStop(0,`hsl(${hs},18%,34%)`); bg.addColorStop(1,`hsl(${hs},22%,13%)`); g.fillStyle=bg; g.fillRect(0,0,s,s);
  g.fillStyle=L.cl; g.beginPath(); g.ellipse(s*.5,s*1.02,s*.44,s*.36,0,0,7); g.fill(); g.fillStyle='rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(s*.5,s*.8,s*.14,s*.1,0,0,7); g.fill();
  if(L.horn){ g.strokeStyle='#d8cfb8'; g.lineWidth=s*.07; g.lineCap='round'; [-1,1].forEach(d=>{ g.beginPath(); g.moveTo(s*(.5+d*.14),s*.3); g.quadraticCurveTo(s*(.5+d*.38),s*.16,s*(.5+d*.34),s*.44); g.stroke(); }); }
  g.fillStyle=L.skin; g.beginPath(); g.ellipse(s*.5,s*.47,s*.19,s*.235,0,0,7); g.fill();
  if(L.hair){ g.fillStyle=L.hair; g.beginPath(); g.ellipse(s*.5,s*.36,s*.2,s*.15,0,Math.PI,0); g.fill(); if(L.braid){ g.beginPath(); g.ellipse(s*.31,s*.6,s*.05,s*.2,.12,0,7); g.fill(); g.beginPath(); g.ellipse(s*.69,s*.6,s*.05,s*.2,-.12,0,7); g.fill(); } }
  if(L.gol){ g.strokeStyle='rgba(32,36,46,.75)'; g.lineWidth=s*.022; g.beginPath(); g.moveTo(s*.41,s*.27); g.lineTo(s*.44,s*.5); g.moveTo(s*.59,s*.27); g.lineTo(s*.56,s*.5); g.moveTo(s*.5,s*.25); g.lineTo(s*.5,s*.36); g.stroke(); }
  g.fillStyle='rgba(20,16,14,.78)'; g.beginPath(); g.ellipse(s*.43,s*.46,s*.022,s*.016,0,0,7); g.ellipse(s*.57,s*.46,s*.022,s*.016,0,0,7); g.fill(); }
function hallFace(n){ const at=hallAtlasImg(); const k=n.id+(at?'a':'b'); if(hallFaceC[k]) return hallFaceC[k]; const s=at?HALL_FACE.cell:128; const c=document.createElement('canvas'); c.width=c.height=s; const g=c.getContext('2d');
  if(at){ const cl=HALL_FACE.cell; g.drawImage(at,(n.p%HALL_FACE.cols)*cl,Math.floor(n.p/HALL_FACE.cols)*cl,cl,cl,0,0,s,s); } else hallBust(g,s,n.look||{skin:'#c9a07a',hair:'#3a2a20',cl:'#6a5a44'}); hallFaceC[k]=c; return c; }
const hallUrlC={};
function hallFaceUrl(n){ const at=hallAtlasImg(); const k=n.id+(at?'a':'b'); if(!hallUrlC[k]){ try{ const c=document.createElement('canvas'); c.width=c.height=96; c.getContext('2d').drawImage(hallFace(n),0,0,96,96); hallUrlC[k]=c.toDataURL('image/webp',.8); }catch(e){ hallUrlC[k]=''; } } return hallUrlC[k]; }

/* ---------- Тълпата: фигури отгоре, по една на място на пейка. Смятат се веднъж; в състоянието ги няма. ---------- */
let hallCrowdL=null, hallSpr=null;
function hallRng(seed){ let a=seed>>>0; return ()=>{ a=(a+0x6D2B79F5)>>>0; let t=a; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }; }
function hallMkSpr(o){ const s=64, c=document.createElement('canvas'); c.width=c.height=s; const g=c.getContext('2d'); g.translate(s/2,s/2);   /* гледа „нагоре“ (към масата) */
  g.fillStyle='rgba(0,0,0,.36)'; g.beginPath(); g.ellipse(2.5,5,21,14,0,0,7); g.fill();
  const gr=g.createLinearGradient(0,-10,0,15); gr.addColorStop(0,o.cl2); gr.addColorStop(1,o.cl); g.fillStyle=gr; g.beginPath(); g.ellipse(0,3.5,20,11.5,0,0,7); g.fill(); g.strokeStyle='rgba(0,0,0,.5)'; g.lineWidth=1.2; g.stroke();
  g.fillStyle=o.skin; [-1,1].forEach(d=>{ g.beginPath(); g.ellipse(d*13.5,-7.5,4,6.5,d*.4,0,7); g.fill(); g.strokeStyle='rgba(0,0,0,.35)'; g.lineWidth=.8; g.stroke(); });
  if(o.fur){ g.fillStyle=o.fur; g.beginPath(); g.ellipse(0,6,13.5,6,0,0,7); g.fill(); }
  g.fillStyle=o.hair||o.skin; g.beginPath(); g.arc(0,-1.5,8.6,0,7); g.fill(); g.strokeStyle='rgba(0,0,0,.55)'; g.lineWidth=1; g.stroke();
  if(o.hair){ g.fillStyle=o.skin; g.beginPath(); g.ellipse(0,-7.4,5,2.8,0,0,7); g.fill(); }
  if(o.gol){ g.strokeStyle='rgba(30,34,44,.7)'; g.lineWidth=1.4; g.beginPath(); g.moveTo(-3.6,-8.4); g.lineTo(-2,3); g.moveTo(3.6,-8.4); g.lineTo(2,3); g.stroke(); }
  if(o.braid&&o.hair){ g.strokeStyle=o.hair; g.lineWidth=3.2; g.lineCap='round'; g.beginPath(); g.moveTo(0,6); g.lineTo(0,15); g.stroke(); }
  return c; }
function hallSprites(){ if(hallSpr) return hallSpr; const R=hallRng(HALL_SEED+7); const pick=a=>a[Math.floor(R()*a.length)];
  const CL=[['#6b4a2e','#8a6540'],['#7c6a3c','#a08a52'],['#4d5a44','#6a7a5c'],['#7a3f2e','#9c5a40'],['#4a5563','#66758a'],['#8a8170','#b0a690'],['#5a4636','#7a6048'],['#3f4a52','#5a6a74']];
  const SK=['#c99a74','#d6ae8c','#b98a66','#a87850','#e0bfa0'], GS=['#a9a39b','#9b978f','#8f949a','#a59f96'], HR=['#2a221c','#5a3a22','#8d8a84','#b5532a','#c9a05a','#3a2a20','#e2ded4'], FUR=[null,null,'#cfc6b2','#5c5046','#8a7a66'];
  hallSpr=[]; for(let i=0;i<18;i++){ const gol=i%3===0; const cl=pick(CL); hallSpr.push(hallMkSpr({cl:cl[0],cl2:cl[1],skin:gol?pick(GS):pick(SK),hair:gol?(R()<.25?pick(HR):null):(R()<.12?null:pick(HR)),gol,fur:pick(FUR),braid:R()<.3})); } return hallSpr; }
function hallCrowdList(){ if(hallCrowdL) return hallCrowdL; const R=hallRng(HALL_SEED), G=HALL_GEO, L=[];
  const taken=ph=>HALL_NPC.map(n=>ph?n.n:n.d).filter(Boolean);
  const free=(x,y,ph)=>!taken(ph).some(c=>Math.hypot(c[0]-x,c[1]-y)<HALL_CW*.8);
  G.tables.forEach(t=>{ const len=t.x1-t.x0; for(let i=0;i<G.seats;i++){ const x=t.x0+27+(len-54)*i/(G.seats-1); [['n',Math.PI],['s',0]].forEach(sd=>{ const y=t[sd[0]], kid=R()<.17, a=sd[1]+(R()-.5)*.5;
      L.push({x:x+(R()-.5)*8,y:y+(R()-.5)*5,a,v:Math.floor(R()*18),sc:kid?.64:(.94+R()*.14),d:R()<.13&&free(x,y,0)?1:0,n:R()<.82&&free(x,y,1)?1:0}); }); } });
  /* на крак: вечер — край огнището и при вратите; денем — двама-трима */
  [[520,286,3.14],[905,288,3.0],[1300,286,3.3],[1480,418,.1],[1090,420,-.15],[600,420,.2],[345,300,2.2],[350,408,.9],[1668,300,-2.3],[250,150,1.2],[1640,118,-1.6],[690,118,1.5],[1250,610,-.4],[850,600,.3],[1845,560,-1.2]].forEach((s,i)=>{ L.push({x:s[0],y:s[1],a:s[2],v:Math.floor(R()*18),sc:.96+R()*.12,d:i%5===1&&free(s[0],s[1],0)?1:0,n:free(s[0],s[1],1)?1:0}); });
  hallCrowdL=L; return L; }

/* ---------- Рисуване ---------- */
function hallView(pad){ const a=toWorld(0,0), b=toWorld(vw,vh); return [a[0]-pad,a[1]-pad,b[0]+pad,b[1]+pad]; }
/* под светлината: тълпата се осветява от огнището заедно с пода */
function hallDrawGround(now){ const k=hubDnTick(); M.amb=[0,1,2].map(i=>Math.round(HALL_AMB_DAY[i]+(HALL_AMB_NIGHT[i]-HALL_AMB_DAY[i])*k)); hubBoardSync();
  if(IS_PLAYER&&!hallSt().crowd) return; const V=hallView(HALL_CW), sp=hallSprites(), cw=HALL_CW, L=hallCrowdList();
  for(let i=0;i<L.length;i++){ const f=L[i]; const al=Math.min(1,(f.d?1-k:0)+(f.n?k:0)); if(al<.02||f.x<V[0]||f.x>V[2]||f.y<V[1]||f.y>V[3]) continue; const s=cw*1.12*f.sc;
    ctx.save(); ctx.globalAlpha=al; ctx.translate(f.x,f.y); ctx.rotate(f.a); ctx.drawImage(sp[f.v],-s/2,-s/2,s,s); ctx.restore(); } }
function hallLum(x,y,now){ let L=null; try{ L=typeof lightAt==='function'?lightAt(x,y,now):null; }catch(e){} if(!L) return 1; return Math.min(1,(L[0]+L[1]+L[2])/3/215); }
function hallDrawNpc(n,p,now,ghost){ const q=hallNp(n.id); const R=hallR(n), u=1/cam.s; const X=p[0], Y=p[1]; const shown=!!q.s, sel=!IS_PLAYER&&hallSel===n.id; const d=hallDm(n.id);
  ctx.save(); ctx.globalAlpha=(ghost?.55:1)*((!IS_PLAYER&&!shown)?.62:1);
  ctx.fillStyle='rgba(0,0,0,.42)'; ctx.beginPath(); ctx.ellipse(X+R*.14,Y+R*.2,R*1.06,R*.98,0,0,7); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(X,Y,R,0,7); ctx.clip(); ctx.drawImage(hallFace(n),X-R,Y-R,R*2,R*2); const dk=1-hallLum(X,Y,now); if(dk>.03){ ctx.fillStyle=`rgba(12,9,22,${Math.min(.62,dk*.7)})`; ctx.fillRect(X-R,Y-R,R*2,R*2); } ctx.restore();
  ctx.lineWidth=Math.max(1.6*u,R*.13); ctx.strokeStyle=(!IS_PLAYER&&!shown)?'rgba(190,196,210,.85)':'#d9c08a'; if(!IS_PLAYER&&!shown) ctx.setLineDash([R*.28,R*.2]); ctx.beginPath(); ctx.arc(X,Y,R,0,7); ctx.stroke(); ctx.setLineDash([]);
  ctx.lineWidth=Math.max(.7*u,R*.04); ctx.strokeStyle='rgba(20,14,8,.8)'; ctx.beginPath(); ctx.arc(X,Y,R*1.07,0,7); ctx.stroke();
  if(sel){ ctx.lineWidth=2.2*u; ctx.strokeStyle='#f6dc92'; ctx.beginPath(); ctx.arc(X,Y,R*1.22+2*u*(.5+.5*Math.sin(now/300)),0,7); ctx.stroke(); }
  /* белегът жив/паднал — само при Водещия */
  if(d&&d.tag){ ctx.globalAlpha=1; ctx.beginPath(); ctx.arc(X+R*.78,Y-R*.78,Math.max(3.2*u,R*.2),0,7); ctx.fillStyle=d.tag==='fallen'?'#9fc4e8':'#e8a44c'; ctx.fill(); ctx.lineWidth=1.2*u; ctx.strokeStyle='rgba(10,8,6,.85)'; ctx.stroke(); }
  ctx.restore();
  const nm=hallName(n); if(nm&&!ghost){ ctx.save(); const intro=!!q.i; ctx.font=`${intro?600:500} ${11*u}px Manrope,system-ui,sans-serif`; ctx.textAlign='center'; ctx.textBaseline='top'; ctx.lineJoin='round'; ctx.lineWidth=3*u; ctx.strokeStyle='rgba(0,0,0,.82)'; const tx=fitName(nm,Math.max(HALL_CW*3,110*u)); const ty=Y+R+4*u; ctx.strokeText(tx,X,ty); ctx.fillStyle=(IS_PLAYER||intro)?'#fff':'rgba(214,220,232,.8)'; ctx.fillText(tx,X,ty); ctx.restore(); } }
function hallDrawUnder(now){ const V=hallView(HALL_CW*2), u=1/cam.s;
  /* Водещ: накъде води всяка врата (временно, докато дойде общата карта) */
  if(!IS_PLAYER&&hallDoorsOn){ ctx.save(); ctx.font=`600 ${10.5*u}px Manrope,system-ui,sans-serif`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineWidth=3*u; ctx.strokeStyle='rgba(8,7,6,.85)'; ctx.lineJoin='round';
    HALL_GEO.doors.forEach(d=>{ const a=AREAS[d.to]; if(!a) return; const off={w:[58,0],e:[-58,0],n:[0,44],s:[0,-44]}[d.side]; ctx.save(); ctx.translate(d.x+off[0],d.y+off[1]); if(d.side==='w'||d.side==='e') ctx.rotate(-Math.PI/2); const t='→ '+a.name; ctx.strokeText(t,0,0); ctx.fillStyle='rgba(246,220,146,.92)'; ctx.fillText(t,0,0); ctx.restore(); }); ctx.restore(); }
  HALL_NPC.forEach(n=>{ if(!hallSees(n)) return; let p=hallPos(n); if(!p) return; if(hallDrag&&hallDrag.id===n.id&&hallDrag.moved){ hallDrawNpc(n,p,now,true); p=[hallDrag.x,hallDrag.y]; } if(p[0]<V[0]||p[0]>V[2]||p[1]<V[1]||p[1]>V[3]) return; hallDrawNpc(n,p,now,false); }); }
/* дневна светлина през вратите и димоотводите; вечер — само луна на праговете */
function hallLights(now,cw){ const k=hubDnTick(), G=HALL_GEO, h=G.hearth; const day=1-k; const hy=(h[1]+h[3])/2;
  G.doors.forEach(d=>{ const inx={w:[70,0],e:[-70,0],n:[0,70],s:[0,-70]}[d.side]; const x=d.x+inx[0], y=d.y+inx[1]; if(day>.02) lightPool(x,y,cw*2.4+d.w,'214,226,255',.34*day); if(k>.02) lightPool(x,y,cw*1.4+d.w*.5,'120,140,200',.1*k); });
  if(day>.02) for(let i=0;i<4;i++) lightPool(h[0]+(h[2]-h[0])*(i+.5)/4,hy,cw*5,'236,232,214',.16*day);
  /* вечер огнището гори по-силно */
  if(k>.02) for(let i=0;i<6;i++){ const fl=.86+.1*Math.sin(now/140+i*1.9)+.05*Math.sin(now/43+i); lightPool(h[0]+(h[2]-h[0])*(i+.5)/6,hy,cw*7.5,'255,150,70',.3*k*fl); } }

/* ---------- Ефекти, които виждат всички екрани ---------- */
Object.assign(PFX,{
  hall_show:(x,y,o,w)=>{ addLight(x,y,w*2.6,'255,214,150',.5,900); },
  hall_name:(x,y,o,w)=>{ if(o&&o.nw) addLight(x,y,w*2.6,'255,214,150',.5,900); if(o&&o.n) floatT(x,y-(o.r||w*.5)-w*.2,String(o.n),'#f6dc92'); }
});

/* ---------- Екранът за играчите: клик върху показан човек отваря образа му (и името, ако се е представил). Нищо друго. ---------- */
function hallCss(){ if(document.getElementById('hallCss')) return; const st=document.createElement('style'); st.id='hallCss';
  st.textContent=`#hallCard{position:absolute;left:50%;bottom:8vh;transform:translate(-50%,12px);z-index:11;opacity:0;pointer-events:none;transition:opacity .18s,transform .18s;text-align:center;cursor:pointer}
  #hallCard.show{opacity:1;pointer-events:auto;transform:translate(-50%,0)}#hallCard canvas{width:min(46vw,230px);height:min(46vw,230px);border-radius:50%;border:3px solid #d9c08a;box-shadow:0 18px 50px rgba(0,0,0,.65),0 0 0 6px rgba(12,10,8,.7);display:block;margin:0 auto}
  #hallCard b{display:block;margin-top:10px;font:700 22px 'Cormorant Garamond',serif;letter-spacing:.04em;color:#f3ead6;text-shadow:0 2px 8px #000}
  .hallRow{display:flex;align-items:center;gap:7px;padding:5px 0;border-bottom:1px solid #1c212b;font-size:12.5px}.hallRow.sel{background:rgba(201,162,76,.08)}.hallRow .nm{flex:1;cursor:pointer;font-weight:600;min-width:0}.hallRow .nm small{display:block;font-weight:400;color:var(--muted);font-size:11px}
  .hallFc{width:30px;height:30px;border-radius:50%;flex:none;background:#222 center/cover;border:2px solid #6b6252}.hallFc.on{border-color:#d9c08a}.hallFc.big{width:64px;height:64px}
  .hallTag{font-size:10px;letter-spacing:.08em;text-transform:uppercase;padding:2px 7px;border-radius:999px;border:1px solid}.hallTag.living{color:#f0b866;border-color:#7a5524}.hallTag.fallen{color:#a8cdf0;border-color:#34506e}
  #hallNote{width:100%;min-height:58px;box-sizing:border-box;resize:vertical;background:#10131a;color:#e6e0d2;border:1px solid var(--line);border-radius:8px;padding:6px 8px;font:12.5px/1.4 Manrope,system-ui,sans-serif}`;
  document.head.appendChild(st); }
let hallCardId=null;
function hallCardHide(){ hallCardId=null; const el=document.getElementById('hallCard'); if(el) el.classList.remove('show'); }
function hallCardShow(n){ hallCss(); let el=document.getElementById('hallCard'); if(!el){ el=document.createElement('div'); el.id='hallCard'; el.onclick=hallCardHide; (document.getElementById('app')||document.body).appendChild(el); }
  const c=document.createElement('canvas'); c.width=c.height=256; c.getContext('2d').drawImage(hallFace(n),0,0,256,256); const nm=hallName(n); el.innerHTML=''; el.appendChild(c); if(nm){ const b=document.createElement('b'); b.textContent=nm; el.appendChild(b); } hallCardId=n.id; el.classList.add('show'); }
/* показаният образ изчезва, ако Водещият скрие човека */
function hallCardCheck(){ if(!hallCardId) return; const n=HALL_BY[hallCardId]; if(!n||M.id!=='hall'||!hallSees(n)||!hallPos(n)) hallCardHide(); }

/* ---------- Водещият влачи човек по картата (те не са пулчета на ядрото, затова влаченето е тук) ---------- */
addEventListener('pointerdown',e=>{ if(IS_PLAYER||!M||M.id!=='hall'||e.button!==0||e.shiftKey||e.altKey||e.target!==cv) return; if(tool!=='pan'||UT) return;
  const w=toWorld(e.clientX,e.clientY); if(tokenAt(w[0],w[1])) return; const n=hallNpcAt(w[0],w[1]); if(!n) return; const p=hallPos(n);
  e.stopPropagation(); hallDrag={id:n.id,dx:p[0]-w[0],dy:p[1]-w[1],sx:e.clientX,sy:e.clientY,x:p[0],y:p[1],moved:false}; cv.classList.add('dragging'); },true);
addEventListener('pointermove',e=>{ if(!hallDrag) return; const w=toWorld(e.clientX,e.clientY); hallDrag.x=w[0]+hallDrag.dx; hallDrag.y=w[1]+hallDrag.dy; if(Math.hypot(e.clientX-hallDrag.sx,e.clientY-hallDrag.sy)>4) hallDrag.moved=true; e.stopPropagation(); },true);
function hallDragEnd(e,cancel){ if(!hallDrag) return; const d=hallDrag; hallDrag=null; cv.classList.remove('dragging'); if(e) e.stopPropagation(); if(cancel||IS_PLAYER||!M||M.id!=='hall') return;
  if(d.moved) hallMoveTo(d.id,d.x,d.y); else { hallSel=d.id; showPane('traps'); hallUi(); const el=document.getElementById('hallCardDm'); if(el) el.scrollIntoView({block:'nearest'}); } }
addEventListener('pointerup',e=>hallDragEnd(e,false),true); addEventListener('pointercancel',e=>hallDragEnd(e,true),true);

/* ---------- Панелът „Хора“ (разделът на нивото при Водещия) ---------- */
const HALL_TAG={living:'жив',fallen:'паднал'};
function hallRowHtml(n,here){ const q=hallNp(n.id), d=hallDm(n.id)||{}; const fu=hallFaceUrl(n);
  return `<div class="hallRow ${hallSel===n.id?'sel':''}" id="hallRow_${n.id}"><div class="hallFc ${q.s?'on':''}" style="background-image:url('${fu}')"></div><div class="nm" onclick="hallPick('${n.id}')">${esc(d.name||'…')}<small>${esc(d.role||'')}${here?'':' · '+esc((hallPhase()?d.night:d.day)||'не е в залата')}</small></div>`+
    (d.tag?`<span class="hallTag ${d.tag}">${HALL_TAG[d.tag]||''}</span>`:'')+
    (here?`<button class="btn sm ${q.s?'on':''}" id="hallShow_${n.id}" title="Вижда ли се на екрана на играчите" onclick="hallShow('${n.id}')">${q.s?'👁 показан':'◌ скрит'}</button><button class="btn sm ${q.i?'on':''}" id="hallIntro_${n.id}" title="Името се появява при играчите" onclick="hallIntro('${n.id}')">${q.i?'🗣 с име':'🗣 без име'}</button><button class="btn sm" onclick="hallGo('${n.id}')">🎯</button>`:(q.i?`<span class="pill rev">с име</span>`:''))+`</div>`; }
function hallPanel(){ hallCss(); hallNotesSync(); const f=hallSt(), ph=hallPhase(); let h=hubDnCard();
  const here=HALL_NPC.filter(n=>hallPos(n,ph)), away=HALL_NPC.filter(n=>!hallPos(n,ph));
  if(!window.HALL_DM) h+=`<p class="muted">Бележките за хората се зареждат…</p>`;
  const sel=hallSel&&HALL_BY[hallSel]?HALL_BY[hallSel]:null;
  if(sel){ const d=hallDm(sel.id)||{}, q=hallNp(sel.id), inHall=!!hallPos(sel,ph);
    h+=`<div class="card" id="hallCardDm" style="border-color:var(--gold)"><div class="zhead"><div class="hallFc big ${q.s?'on':''}" style="background-image:url('${hallFaceUrl(sel)}')"></div><div class="tname">${esc(d.name||'…')}<div class="muted" style="font-weight:400">${esc(d.role||'')}</div></div>${d.tag?`<span class="hallTag ${d.tag}">${HALL_TAG[d.tag]}</span>`:''}</div>`+
      `<div class="kv"><div>Денем</div><div>${esc(d.day||'')}</div><div>Вечер</div><div>${esc(d.night||'')}</div><div>Какъв е</div><div>${esc(d.who||'')}</div><div>Иска</div><div>${esc(d.wants||'')}</div><div>Знае</div><div>${esc(d.knows||'')}</div><div>Говори</div><div><b>${esc(d.speech||'')}</b></div></div>`+
      `<textarea id="hallNote" maxlength="400" placeholder="Твоя бележка (само при теб)" onchange="hallSetNote('${sel.id}',this.value)">${esc(hallNoteTxt[sel.id]||'')}</textarea>`+
      `<div class="row">${inHall?`<button class="btn sm ${q.s?'on':'ok'}" id="hallSelShow" onclick="hallShow('${sel.id}')">${q.s?'◌ Скрий от играчите':'👁 Покажи на играчите'}</button><button class="btn sm ${q.i?'on':''}" id="hallSelIntro" onclick="hallIntro('${sel.id}')">${q.i?'🗣 Скрий името':'🗣 Представи се'}</button><button class="btn sm" onclick="hallGo('${sel.id}')">🎯</button>`:`<span class="muted">Сега не е в залата.</span>${q.i?`<button class="btn sm on" onclick="hallIntro('${sel.id}')">🗣 Скрий името</button>`:''}`}${q.m&&q.m[2]===ph?`<button class="btn sm" id="hallSelHome" onclick="hallHome('${sel.id}')">↺ На мястото му</button>`:''}</div></div>`; }
  h+=`<h4>В залата сега — ${ph?'вечер':'ден'}</h4>`+(here.length?here.map(n=>hallRowHtml(n,true)).join(''):`<p class="muted">Няма никого от именуваните.</p>`);
  h+=`<div class="row"><button class="btn sm" id="hallAllOn" onclick="hallShowAll(true)">👁 Покажи всички тук</button><button class="btn sm" id="hallAllOff" onclick="hallShowAll(false)">◌ Скрий всички</button><button class="btn sm ${f.crowd?'on':''}" id="hallCrowdB" title="Безименните фигури по пейките" onclick="hallCrowd()">${f.crowd?'Тълпата: видима':'Тълпата: скрита'}</button></div>`;
  if(away.length) h+=`<h4>Другаде сега</h4>`+away.map(n=>hallRowHtml(n,false)).join('');
  h+=`<p class="muted" style="margin-top:10px">Клик върху човек на картата го избира; влачене го мести (важи за ${ph?'тази вечер':'този ден'}). Играчите виждат само показаните, а името — след „Представи се“. Точката горе вдясно на жетона (жив / паднал) е само при теб.</p>`+
    `<div class="row"><button class="btn sm ${hallDoorsOn?'on':''}" onclick="hallDoorsOn=!hallDoorsOn;buildTraps()">Надписи на вратите (само при теб)</button></div>`;
  return h; }

registerMap({
  id:'hall', kind:'battle', order:10, tab:'Голямата зала',
  title:'Голямата зала', kicker:'Залата на Огнар', sub:'Огънят е един за всички.<br>Мястото на масата се пази с лакти.',
  img:'assets/hall_map.jpg', video:null, vfit:'cover',
  W:HALL_W, H:HALL_H, gridPx:HALL_CW, grid:true,
  plates:{x0:0,x1:1,y0:0,y1:1,cols:HALL_C,none:true},
  lights:HALL_FIRES, amb:HALL_AMB_DAY.slice(), covers:[], eyes:null, glow:null,
  start:i=>[(2.5+(i%2))/HALL_C,(6.5+Math.floor(i/2))/HALL_R],             // вътре, пред главната врата
  zones:[
    {id:'h1',n:1,name:'Залата',poly:[[75/HALL_W,62/HALL_H],[2100/HALL_W,62/HALL_H],[2100/HALL_W,650/HALL_H],[75/HALL_W,650/HALL_H]],
     read:'Залата е по-дълга, отколкото стига гласът. Покривът ѝ е от щитове — дърво и кожа, наредени като люспи, — а гредите под него са одялани като копия. По средата, почти от единия край до другия, гори огнище. От двете му страни са масите: дълги, изтъркани от лакти, с пейки, на които кракът на човек не стига пода. В дъното има високо място със стол, издялан за някой много по-едър от всички тук. Столът е празен.',
     dm:'<b>Мащабът е на голиат:</b> пейките са до кръста на човек, масите — до гърдите, вратите се отварят с рамо. Клетката е 5 фута. <b>Денем</b> залата е полупразна и светла; <b>вечер</b> всички са на масите и свети само огънят — сменя се от „Хора“. Хората са в раздел „Хора“: показваш ги един по един, името излиза след „Представи се“.'},
    {id:'h2',n:2,name:'Високото място',poly:[[1735/HALL_W,115/HALL_H],[2100/HALL_W,115/HALL_H],[2100/HALL_W,605/HALL_H],[1735/HALL_W,605/HALL_H]],
     read:'Високото място е на три стъпала над пода — стъпала за голиат, до коляното за всеки друг. В двата му ъгъла горят каменни мангали. Между тях е столът: облегалката му е издялана като две кози глави с навити рога и опира в гредите. Пред него е постлана бяла кожа. Столът е празен.',
     dm:'<b>Огнар не присъства</b> — столът е празен (временно решение, чака Георги). Мотивите от живота му се виждат, без никой да ги назовава: рогата на облегалката; поясът, окачен сам между два стълба на северната стена; огромната стрела от балиста на поставка до него; стойките с каменни брадви на двете дълги стени. На южната стена, близо до главната врата, има <b>празна стойка</b> с две чатала — за нещо дълго. Мечът липсва. Никой в залата не го споменава пръв.'},
    {id:'h3',n:3,name:'Огнището',poly:[[365/HALL_W,297/HALL_H],[1655/HALL_W,297/HALL_H],[1655/HALL_W,405/HALL_H],[365/HALL_W,405/HALL_H]],
     read:'Огнището е изкопано в пода и е дълго почти колкото залата. Камъните по ръба му са изгладени от подметки и от дъната на рогове. Димът се вдига право нагоре и излиза през покрива, без да люти на очите.',
     dm:'Огнището няма праг по средата: минава се покрай двата му края. Вечер светлината идва оттук и от двата мангала на високото място.'},
    {id:'h4',n:4,name:'Главната врата',poly:[[75/HALL_W,240/HALL_H],[290/HALL_W,240/HALL_H],[290/HALL_W,460/HALL_H],[75/HALL_W,460/HALL_H]],
     read:'Вратата е от цели дъски, обшити с кожа, и се отваря с рамо. Дръжките са два рога, излъскани от длани — на височина, удобна за някой с цяла глава над вас.',
     dm:'Оттук се излиза на Големия двор. Останалите осем врати водят към другите помещения — надписите им са върху картата само при теб. Оръжейната няма своя врата към залата в тази картина (виж бележките).'}],
  traps:[],
  pilgrims:false,
  hooks:{
    fresh:hallFresh,
    enter(){ hallSel=null; hallDrag=null; hallCss(); hubTab('Хора'); hallCardHide(); hubBoardSync(true); },
    leave(){ hallDrag=null; hallCardHide(); },
    drawGround:hallDrawGround, drawUnder:hallDrawUnder, lights:hallLights,
    drawOver(){ if(IS_PLAYER&&typeof FRAME==='number'&&FRAME%10===0) hallCardCheck(); },
    hover(x,y){ return !!hallNpcAt(x,y); },
    click(x,y,e){ const n=hallNpcAt(x,y); if(IS_PLAYER){ if(n){ if(hallCardId===n.id) hallCardHide(); else hallCardShow(n); return true; } if(hallCardId){ hallCardHide(); } return false; }
      if(n){ hallSel=n.id; showPane('traps'); hallUi(); return true; } if(hallSel){ hallSel=null; hallUi(); } return false; },
    panel:hallPanel
  }
});
