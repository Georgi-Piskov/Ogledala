/* ============================================================
   Карта II · Гърлото — „Хапката“
   Парче каменно небце пада в гърлото на Броренторм. Групата е върху него.
   Договорът с ядрото е в LEVEL-API.md. Всички имена тук започват с fall / FALL_.
   ============================================================ */

/* ---------- Геометрия (в клетки; светът е 16×16 клетки по 5 фута) ---------- */
const FALL_RIN=3.3;   /* плочите отвъд този радиус са външният пръстен, който Свиването мачка */
const FALL_N=16;            // клетки по страна
const FALL_RP=4;            // радиус на плочата: 40 фута ширина
const FALL_RK=4.35;         // клетка е част от плочата, ако центърът ѝ е до това разстояние (8×8 без четирите ъгъла)
const FALL_RS=6;            // радиус на гърлото: 10 фута празно около плочата
/* Наклонът (правилата му са при fallTilt и fallTip) */
const FALL_D8=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];   // осемте посоки
const FALL_TW=5;            // толкова тежест накланя плочата с една стъпка; тежест = съществото (Гълтачът — трима) × клетките му до средата
const FALL_TMAX=4;          // най-силният наклон, в стъпки по 5 фута
const FALL_FW=8;            // толкова тежест към хранопровода минава разклонението
/* Картинките: гърлото (подложката) и плочата (кръг върху черно, 8×8 плочи по диаметъра). Без тях всичко се рисува с код. */
const fallBg=new Image(); fallBg.src='assets/fall_map.jpg';
const fallSlab=new Image(); fallSlab.src='assets/fall_slab.jpg';
function fallHas(im){ return im.complete&&im.naturalWidth>0; }
/* Измерено върху fall_slab.jpg, в части от ширината ѝ: средната фуга (jx,jy), ширина и височина на една плоча (tx,ty), център и радиус на диска. */
const FALL_SLAB={jx:628/1254, jy:605/1254, tx:148/1254, ty:151/1254, dc:628/1254, dr:594/1254};
/* Образи на слузите върху черно — рисуват се със „screen“, така че черното изчезва и остава прозрачното желе. */
const fallSpr={cube:new Image(), bub:new Image(), eat:new Image()}; fallSpr.cube.src='assets/fall_cube.jpg'; fallSpr.bub.src='assets/fall_bub.jpg';
fallSpr.eat.src='assets/fall_eat.jpg';   // Разяждачът е върху бяло и се рисува с multiply: бялото изчезва, остава черната слуз

/* ---------- Етапи на падането ---------- */
const FALL_ST=[
  {n:'Откъсването',  dm:'Подът се откъсва и пада. Нищо не удря този рунд — нека усетят, че плочата се клати под тежестта им.'},
  {n:'Сливиците',    dm:'Две издутини стесняват гърлото отляво и отдясно. Мачкат крайните плочи и всеки, който е в празното от тези страни.'},
  {n:'Гласните струни', dm:'Каменен процеп отгоре надолу. Безопасна е само средната ивица, широка 20 фута. Всичко извън нея се остъргва към средата.'},
  {n:'Свиването',    dm:'Стените се свиват и мачкат външния пръстен на плочата: здравите плочи там се пукат, пукнатите се откъсват. Който е в празното, е между стената и ръба.'},
  {n:'Разклонението',dm:'Гърлото се раздвоява. Плочата върви към трахеята. Насочва се само с тежест: групата трябва да я наклони към хранопровода. Проверката е при следващия рунд.'},
  {n:'Свиването',    dm:'Хранопроводът преглъща. Стените мачкат външния пръстен още веднъж: пукнатото се откъсва.'},
  {n:'Дъното',       dm:'Плочата се разбива в стомаха. Колкото повече плочи липсват, толкова по-тежък е ударът.'}
];
/* Какво носи влизането във всеки етап — показва се на Водещия рунд по-рано като „Следва“. */
const FALL_NX=['',
  'Сливиците: Сила 14, 3d6 за всеки в двете крайни колони и за падналите в празното отляво и отдясно. Крайните колони се пукат.',
  'Гласните струни: Ловкост 15, 4d6 за всеки извън средната ивица от 20 фута; остъргва ги към нея.',
  'Свиването: външният пръстен на плочата се пука, а пукнатото се откъсва. Сила 14, 3d6 за всеки в празното.',
  'Разклонението: нищо не удря. Плочата тръгва към трахеята.',
  'Свиването: външният пръстен се пука или откъсва. Сила 14, 3d6 за всеки в празното.',
  'Дъното: Ловкост 13 за всички; щетата расте с липсващите плочи.'];
const FALL_MOB={
  /* дискът на пулчето е почти прозрачен и без букви, за да се вижда образът на слузта; остават червеният кръг и името */
  cube:{name:'Гълтач',   ini:'', color:'#6fd6b022', hp:63, w:3, icon:'🟩', stat:'Gelatinous Cube',
    info:'КБ 6, скорост 15 ф. Пипало +4: 3d6 киселина. Поглъщане: Ловкост 12, иначе 3d6 киселина и героят е вътре — обездвижен, без въздух, 6d6 в началото на всеки ход на Гълтача; измъкване: действие, Сила 12.',
    rule:'Тук: тежи за трима и се хлъзга с плячката си.'},
  bub: {name:'Мехур',    ini:'', color:'#e39ab822', hp:52, w:1, icon:'🫧', stat:'Ochre Jelly + летене 30 ф',
    info:'КБ 8. Пипало +4: 2d6+2 и 1d6 киселина. Имунитет: мълния и сечащо (от тях се разделя на две).',
    rule:'Тук: лети в празното, хваща с пипало и дърпа от плочата.'},
  eat: {name:'Разяждач', ini:'', color:'#4a4f3a22', hp:68, w:1, icon:'⚫', stat:'Black Pudding',
    info:'КБ 7, скорост 20 ф. Пипало +5: 1d6+3 и 4d8 киселина; немагическа броня губи 1 КБ. Имунитет: киселина, студ, мълния, сечащо (от мълния и сечащо се разделя).',
    rule:'Тук: всеки рунд пука плочата под себе си.'}
};

/* ---------- Местни променливи на екрана ---------- */
let fallPh=0, fallLast=0, fallTv={x:0,y:0}, fallKeys=null;

/* ---------- Помощни ---------- */
function fallCw(){ return plateGeom(M).cw; }
function fallOff(key){ const [c,r]=keyCR(key); return [c+.5-FALL_N/2, r+.5-FALL_N/2]; }
function fallD(key){ const o=fallOff(key); return Math.hypot(o[0],o[1]); }
function fallPlatKeys(){ if(fallKeys) return fallKeys; fallKeys=[]; for(let c=0;c<FALL_N;c++) for(let r=0;r<FALL_N;r++){ const k=c+','+r; if(fallD(k)<=FALL_RK) fallKeys.push(k); } return fallKeys; }
function fallCellSt(ms,key){ return (ms.fall.cells&&ms.fall.cells[key])||0; }
/* 'plat' здрава плоча · 'hole' липсваща плоча · 'gap' празното · 'wall' стената */
function fallZone(ms,key){ if(!key) return 'wall'; const d=fallD(key); if(d<=FALL_RK) return fallCellSt(ms,key)<2?'plat':'hole'; return d<=FALL_RS?'gap':'wall'; }
function fallOnPlat(ms,t){ return fallZone(ms,tokCell(t))==='plat'; }
function fallFree(ms,t){ const z=fallZone(ms,tokCell(t)); return z==='gap'||z==='hole'; }
function fallXY(key){ const [c,r]=keyCR(key); return plateCenter(M,c,r); }
function fallToks(ms){ return ms.tokens.filter(t=>!t.hidden&&!(t.fk&&t.hp!=null&&t.hp<=0)); }
function fallAlive(ms){ return fallToks(ms).filter(t=>fallZone(ms,tokCell(t))!=='wall'); }
function fallN(p){ return p.dmg?p.dmg.total:(p.n||0); }
function fallNum(v){ return v.toFixed(1).replace('.',','); }
function fallNames(list){ return list.map(t=>esc(t.name)).join(', '); }

/* Тежестта: всеки върху плочата тежи (fw, Гълтачът — за трима) според клетките си до средата. Който е в празното, не тежи. */
function fallWeight(ms){ let x=0,y=0; fallToks(ms).forEach(t=>{ const k=tokCell(t); if(fallZone(ms,k)!=='plat') return; const o=fallOff(k), w=t.fw||1; x+=w*o[0]; y+=w*o[1]; }); return {x,y}; }
/* Наклонът: тежестта (x,y) и тласъкът на гърлото p — посока 0…7 с дължина една стъпка, -1 няма. n — стъпки по 5 фута, d — към коя от осемте посоки. */
function fallSum(x,y,p){ x/=FALL_TW; y/=FALL_TW; if(p>=0){ const [a,b]=FALL_D8[p], q=a&&b?Math.SQRT1_2:1; x+=a*q; y+=b*q; } const m=Math.hypot(x,y), n=Math.min(FALL_TMAX,Math.floor(m+.5)); return {x,y,m,n,d:n?(Math.round(Math.atan2(y,x)/(Math.PI/4))+8)&7:-1}; }
function fallTilt(ms,p){ const w=fallWeight(ms); return fallSum(w.x,w.y,p==null?ms.fall.dir:p); }
/* посоката на следващия тласък: коя да е от осемте, но никога сегашната */
function fallNext(d){ return d>=0?(d+1+Math.floor(Math.random()*7))%8:Math.floor(Math.random()*8); }
function fallDirName(d){ return ({'1,0':'надясно','-1,0':'наляво','0,1':'надолу','0,-1':'нагоре','1,1':'надолу и надясно','-1,1':'надолу и наляво','1,-1':'нагоре и надясно','-1,-1':'нагоре и наляво'})[d[0]+','+d[1]]||''; }
function fallTiltTxt(t){ return t.n?fallDirName(FALL_D8[t.d])+', '+t.n+(t.n===1?' стъпка':' стъпки')+' ('+t.n*5+' фута)':'равна плоча'; }
/* погълнатият е в клетката на Гълтача: не се плъзга сам, а с него */
function fallIn(ms,t){ if(t.fk==='cube') return null; const k=tokCell(t); return fallToks(ms).find(q=>q.fk==='cube'&&tokCell(q)===k)||null; }

/* Мести пулче по клетки в посока, докато има свободно място и не опре в стената. Връща записа за анимацията (n — изминатите клетки).
   off: плъзгане по наклона — който веднъж е паднал от ръба или в дупка, продължава само в празното, не стъпва пак отгоре;
   спират го само фигури, които се виждат и са живи — в скрита или разтекла се никой не се блъска. */
function fallShove(ms,t,dx,dy,n,off){ const x0=t.x,y0=t.y; let k=tokCell(t); if(!k) return null; let [c,r]=keyCR(k), i=0, out=false; const busy=nk=>off?fallToks(ms).some(o=>o!==t&&tokCell(o)===nk):occupiedBy(nk,t);
  for(;i<n;i++){ const nk=(c+dx)+','+(r+dy), z=fallZone(ms,nk); if(z==='wall'||(off&&out&&z==='plat')||busy(nk)) break; if(z!=='plat') out=true; c+=dx; r+=dy; }
  if(!i) return null; moveTokTo(t,c+','+r); delete t.walk; if(ms.trails) delete ms.trails[t.id]; return {id:t.id,x0,y0,n:i}; }

/* Пукнатина или откъсване на плоча */
function fallCrack(ms,key,notes,hard){ const f=ms.fall; if(fallD(key)>FALL_RK) return; const st=fallCellSt(ms,key); if(st>=2) return;
  const nst=hard?2:st+1; f.cells[key]=nst; const [x,y]=fallXY(key);
  if(nst>=2){ pushFx('fall_break',x,y,{}); const on=fallToks(ms).filter(t=>tokCell(t)===key); if(notes) notes.push('Плоча се откъсна'+(on.length?' под '+fallNames(on)+' — вече пада свободно':'')+'.'); }
  else pushFx('fall_chip',x,y,{}); }

/* ---------- Управление от Водещия ---------- */
function fallStart(){ if(IS_PLAYER) return; const f=MS().fall; if(f.on&&!f.done) return; Object.assign(f,{on:true,done:false,stage:0,breath:1,rocks:[],rt:0,coughs:0,dir:-1,next:fallNext(-1)});
  pushFx('fall_start',W/2,H/2,{}); speak('Хапката слиза. Ние преглъщаме.'); log('🍖 <b>Плочата се откъсва.</b> Падането започва.','warn'); save(true); buildTraps(); }
function fallReset(){ if(IS_PLAYER) return; const ms=MS(), ev=!!ms.fall.ev; ms.fall=null; fallFresh(ms); ms.fall.ev=ev; ms.round=0; ms.trails={}; ms.pend=(ms.pend||[]).filter(p=>!/^fall_/.test(p.kind));
  ms.tokens=ms.tokens.filter(t=>!t.fk); ms.tokens.filter(t=>t.type==='pc').forEach((t,i)=>{ const p=M.start(i); const k=plateAt(M,p[0]*W,p[1]*H); if(k) moveTokTo(t,k); if(t.cond) delete t.cond.prone; });
  buildTokens(); log('Гърлото е върнато в началото: плочата е цяла, слузите ги няма, героите са в средата.'); save(true); buildTraps(); buildSave(); }
function fallStage(d){ if(IS_PLAYER) return; const f=MS().fall; f.stage=Math.max(0,Math.min(FALL_ST.length-1,f.stage+d)); f.done=false; log('Етап: '+FALL_ST[f.stage].n+' (сменен на ръка).'); save(true); buildTraps(); }
/* Събитията на гърлото: Сливиците, струните, Свиването, Разклонението, дъхът и камъните. Изключени — рундът е само наклон и плъзгане; етапът се помни. */
function fallEvents(){ if(IS_PLAYER) return; const f=MS().fall; f.ev=!f.ev; if(!f.ev) f.rocks=[]; log(f.ev?'Събитията на гърлото са <b>включени</b>: всеки рунд гърлото минава и на следващия си етап.':'Събитията на гърлото са <b>изключени</b>: рундът е само наклон и плъзгане.'); save(true); buildTraps(); }
/* Краят, когато събитията са изключени: плочата стига дъното с бутон. */
function fallBottom(){ if(IS_PLAYER) return; const ms=MS(), f=ms.fall, notes=[]; if(!f||!f.on||f.done) return; ms.pend=(ms.pend||[]).filter(p=>p.kind!=='fall_slide'); f.stage=FALL_ST.length-1; fallEnter(ms,f.stage,notes); log(notes.join('<br>'),'warn'); save(true); buildSave(); buildTraps(); buildTokens(); }
function fallBottomAsk(){ if(IS_PLAYER) return; askConfirm({icon:'💥',title:'Плочата стига дъното?',text:'Разбива се и падането свършва: Ловкост 13 за всички, а щетата расте с липсващите плочи.',yes:'💥 Дъното',no:'Още не',onYes:fallBottom}); }
function fallForkPass(){ if(IS_PLAYER) return; const f=MS().fall; f.forkOk=!f.forkOk; log(f.forkOk?'Разклонението ще бъде минато без проверка.':'Разклонението пак се решава от тежестта.'); save(true); buildTraps(); }
function fallResetAsk(){ if(confirm('Гърлото започва отначало: плочата става цяла, слузите изчезват, героите се връщат в средата.')) fallReset(); }
function fallCellCycle(key){ if(IS_PLAYER) return; const ms=MS(); if(fallD(key)>FALL_RK) return; const st=(fallCellSt(ms,key)+1)%3; if(st) ms.fall.cells[key]=st; else delete ms.fall.cells[key];
  const [x,y]=fallXY(key); if(st===2) pushFx('fall_break',x,y,{}); else if(st===1) pushFx('fall_chip',x,y,{}); save(true); buildTraps(); }
function fallSpawn(kind){ if(IS_PLAYER) return; const ms=MS(), mob=FALL_MOB[kind]; if(!mob) return;
  let pool=[]; const keys=fallPlatKeys();
  if(kind==='bub'){ for(let c=0;c<FALL_N;c++) for(let r=0;r<FALL_N;r++){ const k=c+','+r; if(fallZone(ms,k)==='gap') pool.push(k); } }
  else pool=keys.filter(k=>fallZone(ms,k)==='plat'&&(kind==='cube'?(fallD(k)>1.8&&fallD(k)<3.2):fallD(k)>1.5));
  pool=pool.filter(k=>!occupiedBy(k,null)); if(!pool.length){ toast('Няма свободно място.'); return; }
  const key=pool[Math.floor(Math.random()*pool.length)], [x,y]=fallXY(key);
  const n=ms.tokens.filter(t=>t.fk===kind).length+1;
  ms.tokens.push({id:'npc'+Date.now()+Math.floor(Math.random()*1e3),name:mob.name+' '+n,ini:mob.ini,color:mob.color,type:'npc',x,y,hp:mob.hp,max:mob.hp,hidden:false,fk:kind,fw:mob.w,born:Date.now()});
  pushFx('fall_spawn',x,y,{k:kind}); log(mob.icon+' <b>'+mob.name+'</b> '+(kind==='bub'?'изплува в празното.':'пльосва върху плочата.'),'warn'); save(true); buildTokens(); buildTraps(); }

/* ---------- Рунд ---------- */
/* Без събитията: убитите слузи се разтичат, Разяждачът пука плочата под себе си, гърлото бута и всичко се плъзга. Със събитията — и те, както са си били. */
function fallRound(ms,notes){ const f=ms.fall; if(!f||!f.on||f.done) return;
  // 0. Убитите слузи се разтичат
  const dead=ms.tokens.filter(t=>t.fk&&t.hp!=null&&t.hp<=0); if(dead.length){ ms.tokens=ms.tokens.filter(t=>!dead.includes(t)); notes.push(fallNames(dead)+' се разтича и изчезва.'); buildTokens(); }
  // 1. Камъните, които хвърляха сянка, падат
  if(f.ev) (f.rocks||[]).forEach(key=>{ if(fallD(key)>FALL_RK||fallCellSt(ms,key)>=2) return; const [x,y]=fallXY(key); const tg=fallToks(ms).filter(t=>tokCell(t)===key);
    pushFx('fall_rock',x,y,{}); fallCrack(ms,key,notes); if(tg.length) newPend('fall_rock',tg,{x,y,key,dc:14,dexpr:'3d6',dmg:roll('3d6')}); });
  f.rocks=[];
  // 2. Разяждачите ядат плочата под себе си
  fallToks(ms).filter(t=>t.fk==='eat').forEach(t=>{ const k=tokCell(t); if(fallZone(ms,k)==='plat'){ fallCrack(ms,k,notes); notes.push(esc(t.name)+' разяжда плочата под себе си.'); } });
  // 3–5. Гърлото
  if(f.ev&&!fallGullet(ms,notes)) return;
  // 6. Нов тласък, нов наклон и плъзгане
  fallTip(ms,notes);
  // 7. Нови сенки
  if(f.ev) fallNewRocks(ms); }
/* Тласъкът: гърлото бута плочата в посоката, която Водещият вече е видял, и тя се накланя според него и тежестта. Всичко върху нея се плъзга натам. */
function fallTip(ms,notes){ const f=ms.fall; f.dir=f.next; f.next=fallNext(f.dir);
  const n0=(ms.pend||[]).length; ms.pend=(ms.pend||[]).filter(p=>p.kind!=='fall_slide'); if(ms.pend.length<n0) notes.push('Предишното плъзгане не беше решено и отпада.');
  const t=fallTilt(ms); notes.push('Гърлото бута плочата <b>'+fallDirName(FALL_D8[f.dir])+'</b>. '+(t.n?'Наклон: <b>'+fallTiltTxt(t)+'</b>.':'Тежестта го уравновесява: плочата е равна и никой не се плъзга.')); pushFx('fall_tilt',W/2,H/2,{d:t.d,n:t.n}); if(!t.n) return;
  /* hidden тук значи само „без общото предупреждение“: то люлее екраните и дърпа камерата, а тук се вижда самата плоча. Кой хвърля, се вижда както винаги. */
  const on=fallToks(ms).filter(q=>fallOnPlat(ms,q)&&!fallIn(ms,q)).map(q=>({id:q.id,name:q.name,hidden:true})), [dx,dy]=FALL_D8[t.d];
  if(on.length) newPend('fall_slide',on,{x:W/2,y:H/2,dc:t.n>1?14:12,dx,dy,n:t.n}); }
/* Събитията на гърлото: разклонението, следващият пръстен, дъхът. Връща false, ако рундът свършва с тях (кашлица или дъно). */
function fallGullet(ms,notes){ const f=ms.fall, cx=W/2, cy=H/2;
  // 3. Разклонението се решава, преди да продължим надолу
  if(f.stage===4){ const ok=f.forkOk||fallWeight(ms).x*f.fork>=FALL_FW; f.forkOk=false;
    if(!ok){ f.coughs=(f.coughs||0)+1; f.stage=1; f.breath=2; const all=fallAlive(ms);
      pushFx('fall_cough',cx,cy,{}); speak('Хапката тръгна накриво.'); notes.push('<b>Грешната тръба.</b> Богът се закашля и изстрелва плочата нагоре — обратно при Сливиците.');
      newPend('fall_cough',all,{x:cx,y:cy,dc:14,dexpr:'3d8',dmg:roll('3d8')}); fallNewRocks(ms); return false; }
    notes.push('Плочата се плъзга в <b>хранопровода</b>.'); }
  // 4. Следващият пръстен на гърлото
  f.stage=Math.min(FALL_ST.length-1,f.stage+1); notes.push('Гърлото: <b>'+FALL_ST[f.stage].n+'</b>.'); fallEnter(ms,f.stage,notes);
  if(f.done) return false;
  // 5. Дъхът се обръща
  f.breath=f.breath===1?2:1;
  if(f.breath===2){ const edge=fallToks(ms).filter(t=>{ const k=tokCell(t); if(fallZone(ms,k)!=='plat') return false; const [c,r]=keyCR(k); return [[1,0],[-1,0],[0,1],[0,-1]].some(d=>fallZone(ms,(c+d[0])+','+(r+d[1]))!=='plat'); });
    notes.push('<b>Издишване.</b> Тласък нагоре: падналите в празното стъпват обратно на ръба с половината си движение.');
    pushFx('fall_gust',cx,cy,{out:1}); if(edge.length) newPend('fall_gust',edge,{x:cx,y:cy,dc:12}); }
  else { notes.push('<b>Вдишване.</b> Тегли надолу: стрелбата е с неизгодна позиция, летящите кацат в края на хода си или падат, скоковете са двойни.'); pushFx('fall_gust',cx,cy,{out:0}); }
  return true; }
function fallNewRocks(ms){ const f=ms.fall; const pool=fallPlatKeys().filter(k=>fallZone(ms,k)==='plat'); const n=Math.min(pool.length,f.stage>=3?3:2); f.rocks=[];
  // едната сянка винаги пада върху герой: средата на плочата не е безопасна
  const occ=pool.filter(k=>fallToks(ms).some(t=>t.type==='pc'&&tokCell(t)===k)); if(occ.length&&n>0){ const k=occ[Math.floor(Math.random()*occ.length)]; f.rocks.push(k); pool.splice(pool.indexOf(k),1); }
  while(f.rocks.length<n&&pool.length){ const j=Math.floor(Math.random()*pool.length); f.rocks.push(pool.splice(j,1)[0]); } f.rt=Date.now(); }

function fallEnter(ms,st,notes){ const f=ms.fall, cx=W/2, cy=H/2;
  if(st===1){ fallPlatKeys().forEach(k=>{ if(Math.abs(fallOff(k)[0])>=3.5) fallCrack(ms,k,notes); });
    const tg=fallToks(ms).filter(t=>{ const k=tokCell(t), z=fallZone(ms,k); if(z==='wall') return false; const o=fallOff(k); return Math.abs(o[0])>=3.5||((z==='gap'||z==='hole')&&Math.abs(o[0])>=Math.abs(o[1])); });
    pushFx('fall_crush',cx,cy,{side:1}); newPend('fall_crush',tg,{x:cx,y:cy,dc:14,dexpr:'3d6',dmg:roll('3d6'),what:'Сливиците'}); }
  else if(st===2){ const tg=fallToks(ms).filter(t=>{ const k=tokCell(t); return fallZone(ms,k)!=='wall'&&Math.abs(fallOff(k)[0])>=2; });
    pushFx('fall_cords',cx,cy,{}); newPend('fall_scrape',tg,{x:cx,y:cy,dc:15,dexpr:'4d6',dmg:roll('4d6')}); }
  else if(st===3||st===5){ let cr=0,br=0; const fell=[]; fallPlatKeys().forEach(k=>{ if(fallD(k)<=FALL_RIN) return; const s0=fallCellSt(ms,k); if(s0>=2) return; f.cells[k]=s0+1; if(s0+1>=2){ br++; fallToks(ms).forEach(t=>{ if(tokCell(t)===k) fell.push(t); }); } else cr++; });
    if(cr||br) notes.push('Стените мачкат външния пръстен на плочата: '+[cr?cr+' плочи се пукат':'',br?br+' се откъсват':''].filter(Boolean).join(', ')+'.'+(fell.length?' <b>Без под остават:</b> '+fallNames(fell)+'.':''));
    const tg=fallToks(ms).filter(t=>fallFree(ms,t)&&fallZone(ms,tokCell(t))==='gap');
    pushFx('fall_crush',cx,cy,{side:0}); newPend('fall_crush',tg,{x:cx,y:cy,dc:14,dexpr:'3d6',dmg:roll('3d6'),what:'Свиването'}); }
  else if(st===4){ notes.push('Плочата върви към едната тръба. Проверката на тежестта е при следващия рунд.'); pushFx('fall_fork',cx,cy,{}); }
  else if(st===6){ const broken=fallPlatKeys().filter(k=>fallCellSt(ms,k)>=2).length; const dice=2+Math.floor(broken/10); const all=fallAlive(ms); f.done=true; f.rocks=[]; fallPlatKeys().forEach(k=>{ if(!f.cells[k]) f.cells[k]=1; });   /* каквото е останало от плочата, се напуква при удара */
    pushFx('fall_land',cx,cy,{}); speak('Добре дошла, хапко.'); notes.push('<b>Плочата се разбива в стомаха.</b> Липсващи плочи: '+broken+' → '+dice+'d6.');
    newPend('fall_land',all,{x:cx,y:cy,dc:13,dexpr:dice+'d6',dmg:roll(dice+'d6')}); } }

/* ---------- Спасителни хвърляния ---------- */
function fallRes(p){ const ms=MS(); const fail=[],ok=[]; (p.targets||[]).forEach(tg=>{ const t=ms.tokens.find(o=>o.id===tg.id); if(!t) return; (tg.res?ok:fail).push(t); }); return {ms,fail,ok}; }
function fallDmgLine(p,R,half){ const a=[]; if(R.fail.length) a.push(fallNames(R.fail)+' — <b>'+fallN(p)+'</b>'); if(R.ok.length) a.push(fallNames(R.ok)+' — '+(half?'<b>'+Math.floor(fallN(p)/2)+'</b>':'нищо')); return a.join('; '); }
const FALL_PEND={
  fall_rock:{
    spec(p){ return {icon:'🪨',name:'Падащ камък',col:'#b9b2a2',ab:'Ловкост',dc:p.dc,dmg:p.dexpr,dt:'удар',half:true,eff:'<b>Провал:</b> пълна щета и Повален. <b>Успех:</b> половин щета.'}; },
    kick(p){ return 'Сянката стана камък'; }, anchor(p){ return [p.x,p.y]; },
    fire(p){ const R=fallRes(p); R.fail.forEach(t=>setCond(t,'prone',1)); log('🪨 Камък: '+fallDmgLine(p,R,true)+'.','warn'); save(true); } },
  fall_crush:{
    spec(p){ return {icon:'🫀',name:p.what||'Свиването',col:'#c46a66',ab:'Сила',dc:p.dc,dmg:p.dexpr,dt:'удар',half:true,eff:'<b>Провал:</b> пълна щета и Обездвижен до края на следващия си ход. <b>Успех:</b> половин щета.'}; },
    kick(p){ return 'Стената притиска'; }, anchor(p){ return [p.x,p.y]; },
    fire(p){ const R=fallRes(p); if(!R.fail.length&&!R.ok.length){ log('🫀 '+(p.what||'Свиването')+': никой не е на пътя на стените.'); save(true); return; }
      log('🫀 '+(p.what||'Свиването')+': '+fallDmgLine(p,R,true)+(R.fail.length?'. Обездвижени: '+fallNames(R.fail):'')+'.','warn'); save(true); } },
  fall_scrape:{
    spec(p){ return {icon:'🎚',name:'Гласните струни',col:'#d8c0a8',ab:'Ловкост',dc:p.dc,dmg:p.dexpr,dt:'удар',half:true,eff:'Всеки извън средната ивица е остърган към нея. <b>Провал:</b> пълна щета и Повален. <b>Успех:</b> половин щета.'}; },
    kick(p){ return 'Процепът минава'; }, anchor(p){ return [p.x,p.y]; },
    fire(p){ const R=fallRes(p), mv=[]; R.fail.concat(R.ok).forEach(t=>{ const o=fallOff(tokCell(t)); const dx=o[0]<0?1:-1; const n=Math.ceil(Math.abs(o[0])-1.5); const m=fallShove(R.ms,t,dx,0,n); if(m) mv.push(m); });
      R.fail.forEach(t=>setCond(t,'prone',1)); pushFx('fall_move',p.x,p.y,{mv}); if(R.fail.length||R.ok.length) log('🎚 Гласните струни: '+fallDmgLine(p,R,true)+'.','warn'); else log('🎚 Гласните струни минават — всички са в средната ивица.','good'); save(true); } },
  fall_gust:{
    spec(p){ return {icon:'🌬',name:'Издишването',col:'#9fc4e8',ab:'Сила',dc:p.dc,dmg:'—',dt:'',half:false,eff:'За всеки на ръба на плочата. <b>Провал:</b> избутан 5 фута навън — в празното. <b>Успех:</b> остава.'}; },
    kick(p){ return 'Тласък отдолу'; }, anchor(p){ return [p.x,p.y]; },
    fire(p){ const R=fallRes(p), mv=[]; R.fail.forEach(t=>{ const o=fallOff(tokCell(t)); const a=Math.atan2(o[1],o[0]); const m=fallShove(R.ms,t,Math.round(Math.cos(a)),Math.round(Math.sin(a)),1); if(m) mv.push(m); });
      pushFx('fall_move',p.x,p.y,{mv}); if(R.fail.length) log('🌬 Издишването избутва от ръба: '+fallNames(R.fail)+'.','warn'); save(true); } },
  fall_slide:{
    spec(p){ return {icon:'⚖',name:'Плочата се накланя',col:'#d2bda6',ab:'Сила или Ловкост',dc:p.dc,dmg:'—',dt:'',half:false,eff:'<b>Провал:</b> плъзга се '+p.n*5+' фута '+fallDirName([p.dx,p.dy])+'. <b>Успех:</b> '+(p.n>1?'5 фута по-малко.':'остава на място.')}; },
    kick(p){ return 'Наклон '+p.n*5+' фута'; }, anchor(p){ return [p.x,p.y]; },
    /* първо най-ниските по наклона, за да не си пречат; заета клетка спира този зад нея; Гълтачът носи погълнатия */
    fire(p){ const R=fallRes(p), ms=R.ms, live=fallToks(ms), mv=[], by={}, off=[], low=t=>{ const o=fallOff(tokCell(t)); return o[0]*p.dx+o[1]*p.dy; };
      const go=(t,m)=>{ mv.push(m); (by[m.n]=by[m.n]||[]).push(t); if(fallFree(ms,t)) off.push(t); };
      R.fail.map(t=>[t,p.n]).concat(R.ok.map(t=>[t,p.n-1])).filter(([t,n])=>n>0&&live.includes(t)&&fallOnPlat(ms,t)&&!fallIn(ms,t)).sort((a,b)=>low(b[0])-low(a[0])).forEach(([t,n])=>{
        const prey=t.fk==='cube'?live.filter(q=>fallIn(ms,q)===t):[], m=fallShove(ms,t,p.dx,p.dy,n,1); if(!m) return; go(t,m);
        prey.forEach(q=>{ const x0=q.x, y0=q.y; q.x=t.x; q.y=t.y; delete q.walk; if(ms.trails) delete ms.trails[q.id]; go(q,{id:q.id,x0,y0,n:m.n}); }); });
      pushFx('fall_move',p.x,p.y,{mv}); const L=Object.keys(by).map(Number).sort((a,b)=>b-a).map(n=>fallNames(by[n])+' — '+n*5+' фута').join('; ');
      log('⚖ '+(L?'Плъзгане '+fallDirName([p.dx,p.dy])+': '+L+'.':'Никой не се плъзга.')+(off.length?' <b>Извън плочата:</b> '+fallNames(off)+'.':''),'warn'); save(true); } },
  fall_cough:{
    spec(p){ return {icon:'💨',name:'Кашлицата',col:'#f0e6d0',ab:'Издръжливост',dc:p.dc,dmg:p.dexpr,dt:'гръм',half:true,eff:'<b>Провал:</b> пълна щета и Повален. <b>Успех:</b> половин щета.'}; },
    kick(p){ return 'Грешната тръба'; }, anchor(p){ return [p.x,p.y]; },
    fire(p){ const R=fallRes(p); R.fail.forEach(t=>setCond(t,'prone',1)); log('💨 Кашлицата: '+fallDmgLine(p,R,true)+'.','warn'); save(true); } },
  fall_land:{
    spec(p){ return {icon:'💥',name:'Дъното',col:'#9ad06a',ab:'Ловкост',dc:p.dc,dmg:p.dexpr,dt:'удар',half:true,eff:'Който е бил извън плочата, получава още 2d6. <b>Провал:</b> пълна щета и Повален. <b>Успех:</b> половин щета.'}; },
    kick(p){ return 'Плочата се разбива'; }, anchor(p){ return [p.x,p.y]; },
    fire(p){ const R=fallRes(p); R.fail.forEach(t=>setCond(t,'prone',1)); const off=R.fail.concat(R.ok).filter(t=>fallFree(R.ms,t));
      log('💥 Дъното: '+fallDmgLine(p,R,true)+(off.length?'. Извън плочата (+2d6 = <b>'+roll('2d6').total+'</b>): '+fallNames(off):'')+'.','warn'); save(true); } }
};

/* ---------- Ефекти ----------
   Звуците, друсането и проблясъкът по ръба на екрана са както винаги; тук се решава само какво се вижда.
   Няма ли го още рисувания лист, ефектът върви по стария начин (fall_ring, fall_hit, fall_gone, fall_cords). */
Object.assign(PFX,{
  fall_start:(x,y,o,w)=>{ if(fallSh('sinew')){ addAnim('fall_snap',x,y,{},1200); fallRim(26,1); fallBits(x,y,w,{n:26,rim:1,dn:1}); } else addAnim('fall_ring',x,y,{col:'255,220,180',r:w*9},1200); sfx('rumble'); shake=Math.max(shake,22); },
  fall_rock:(x,y,o,w)=>{ addAnim('fall_hit',x,y,{},650); sfx('stone'); shake=Math.max(shake,9); if(fallSh('rock')) later(FALL_HIT,()=>{ fallBits(x,y,w,{n:12}); for(let i=0;i<9;i++){ const a=rnd(0,7), v=rnd(.6,2.1); parts.push({k:'dust',x:x+Math.cos(a)*w*.25,y:y+Math.sin(a)*w*.2,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.8,fr:.93,g:0,r:rnd(9,19),l:rnd(30,60),a:rnd(.14,.26)}); } }); else sparks(x,y,22,'196,186,168',{sp0:2,sp1:7,l0:14,l1:32}); addLight(x,y,w*3,'255,230,190',.6,400); },
  fall_chip:(x,y,o,w)=>{ if(fxS('stone')){ fallBits(x,y,w,{n:7,s:.7}); for(let i=0;i<4;i++) parts.push({k:'dust',x:x+rnd(-.3,.3)*w,y:y+rnd(-.3,.3)*w,vx:rnd(-.4,.4),vy:rnd(-.4,.2),fr:.96,g:0,r:rnd(7,14),l:rnd(26,48),a:rnd(.08,.16)}); } else sparks(x,y,10,'170,160,146',{sp0:1,sp1:4,l0:10,l1:22}); sfx('stone'); },
  fall_break:(x,y,o,w)=>{ const own=ANIM.some(a=>a.type==='fall_gone'&&Math.hypot(a.x-x,a.y-y)<4&&Date.now()-a.t0<600); if(!own) addAnim('fall_gone',x,y,{w},fallFull()?1500:900); sfx('stone'); shake=Math.max(shake,12); if(fxS('stone')){ fallBits(x,y,w,{n:11,dn:1}); for(let i=0;i<7;i++) parts.push({k:'dust',x:x+rnd(-.4,.4)*w,y:y+rnd(-.4,.4)*w,vx:rnd(-.7,.7),vy:rnd(-.7,.4),fr:.96,g:0,r:rnd(10,20),l:rnd(30,64),a:rnd(.1,.2)}); } else sparks(x,y,26,'150,140,126',{sp0:2,sp1:8,l0:16,l1:36}); },
  fall_crush:(x,y,o,w)=>{ const sd=!!(o&&o.side); if(fallSh(sd?'tonsil':'fold')){ addAnim('fall_slam',x,y,{side:sd?1:0},900); later(150,()=>{ fallRim(sd?18:30,0,sd); fallBits(x,y,w,{n:sd?14:22,rim:1,side:sd?1:0}); }); } else addAnim('fall_ring',x,y,{col:'200,90,84',r:w*7,inw:1},900); sfx('slam'); shake=Math.max(shake,16); vflash('120,30,30',.22); },
  fall_cords:(x,y,o,w)=>{ addAnim('fall_cords',x,y,{w},1100); if(fallSh('cord')) later(230,()=>{ for(let i=0;i<16;i++){ const s=i%2?1:-1; parts.push({k:'dust',x:x+s*w*rnd(1.9,2.3),y:y+rnd(-3.6,3.6)*w,vx:-s*rnd(.1,.9),vy:rnd(-.2,.2),fr:.96,g:0,r:rnd(8,18),l:rnd(30,64),a:rnd(.1,.2)}); } }); sfx('bell'); shake=Math.max(shake,14); vflash('240,220,200',.2); },
  fall_fork:(x,y,o,w)=>{ sfx('tell'); if(fallSh('fork')&&fallSh('pipes')) addAnim('fall_open',x,y,{},1400); else addAnim('fall_ring',x,y,{col:'200,220,255',r:w*8},1400); },
  fall_cough:(x,y,o,w)=>{ if(fallSh('wind')&&fxS('mist')) addAnim('fall_blow',x,y,{out:1,c:1},1000); else addAnim('fall_ring',x,y,{col:'255,245,225',r:w*11},1000); sfx('rumble'); sfx('slam'); shake=Math.max(shake,32); vflash('255,240,220',.5); },
  fall_gust:(x,y,o,w)=>{ const out=o&&o.out?1:0; if(fallSh('wind')&&fxS('mist')) addAnim('fall_blow',x,y,{out},1100); else addAnim('fall_ring',x,y,{col:out?'190,220,255':'90,110,150',r:w*8,inw:out?0:1},1100); sfx('tell'); },
  /* плъзгане: фигурата тръгва бавно, набира скорост и спира от триенето; която излита от ръба, не спира. D — докато набира скорост */
  fall_move:(x,y,o,w)=>{ const mv=(o&&o.mv)||[]; mv.forEach((m,i)=>{ const t=tokById(m.id); if(!t) return; const n=m.n||1, d=i*45, off=fallFree(MS(),t), T=430+170*n, D=T*(off?.9:.7071); tokGlide(m.id,m.x0,m.y0,d,D,0,{ease:'in'}); if(!off) later(d+D*.68,()=>fallCoast(m.id));
      if(fxS('puff')&&tokShown(t)) addAnim('fall_scuff',m.x0,m.y0,{x1:t.x,y1:t.y,d,n,D,off:off?1:0},d+T+760); }); if(mv.length) sfx('slip'); },
  /* смяна на рунда: плочата изскърцва и се накланя (самото движение е във fallSway), от вдигнатия ѝ ръб се рони прах */
  fall_tilt:(x,y,o,w)=>{ const n=o&&o.n||0; if(n) sfx('tilt'); shake=Math.max(shake,n?3+n:0); if(n){ const u=FALL_D8[o.d], a0=Math.atan2(u[1],u[0]); for(let i=0;i<6+3*n;i++){ const lo=i%3===0, a=a0+(lo?0:Math.PI)+rnd(-.95,.95), v=rnd(.2,.9); parts.push({k:'dust',x:x+Math.cos(a)*w*rnd(3.8,4.15),y:y+Math.sin(a)*w*rnd(3.8,4.15),vx:Math.cos(a)*v,vy:Math.sin(a)*v,fr:.965,g:0,r:rnd(9,20),l:rnd(34,72),a:rnd(.1,.2),delay:Math.floor(rnd(0,9))}); } } },
  fall_land:(x,y,o,w)=>{ if(fallSh('burst')){ addAnim('fall_burst',x,y,{},1400); fallBits(x,y,w,{n:20,rim:1,dn:1}); for(let i=0;i<20;i++){ const a=rnd(0,7), r=w*rnd(4,5.8); steam(x+Math.cos(a)*r,y+Math.sin(a)*r,1,{spr:'vapor',r0:16,r1:34,a:.16,vz0:.3,vz1:.9,l0:60,l1:130,delay:34}); } } else addAnim('fall_ring',x,y,{col:'170,230,110',r:w*12},1400); sfx('slam'); sfx('acid'); shake=Math.max(shake,40); vflash('150,220,90',.45); },
  fall_spawn:(x,y,o,w)=>{ const k=o&&o.k; sfx('acid'); if(fallSh('goo')) addAnim('fall_splat',x,y,{k},760); else sparks(x,y,18,k==='bub'?'230,160,190':'120,220,180',{sp0:1,sp1:5,l0:14,l1:30}); addLight(x,y,w*2.5,k==='bub'?'230,150,160':k==='eat'?'176,184,96':'120,220,180',.5,500); }
});
const FALL_HIT=140;   /* толкова милисекунди пада камъкът, преди да удари */
/* втората половина на плъзгането: оттук фигурата вече не набира скорост, а забавя, без да трепне */
function fallCoast(id){ const g=TOKFX[id]&&TOKFX[id].glide, t=tokById(id); if(!g||!t||g.ease!=='in') return; const k=Math.max(.3,Math.min(.97,(Date.now()-g.t0)/g.dur)), e=k*k; tokGlide(id,g.x0+(t.x-g.x0)*e,g.y0+(t.y-g.y0)*e,0,g.dur*(1-e)/k,0); }
Object.assign(ANIMD,{
  fall_ring:{ over:(a,k)=>{ const kk=a.o.inw?1-k:k; ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.strokeStyle='rgba('+a.o.col+','+(.55*(1-k))+')'; ctx.lineWidth=10*(1-k)+2; ctx.beginPath(); ctx.arc(a.x,a.y,Math.max(1,a.o.r*kk),0,7); ctx.stroke(); ctx.restore(); } },
  /* камъкът идва отгоре, удря и се пръсва; парчетата остават под фигурите */
  fall_hit:{ under:(a,k)=>{ const e=fallSh('rock'); if(!e) return; const w=fallCw(), ms=k*a.dur-FALL_HIT; if(ms<0) return; const u=Math.min(1,ms/(a.dur-FALL_HIT)), i=fallRk(a.x,a.y); fxRing(a.x,a.y,w*(.5+.95*easeO(u)),'206,186,168',.6*(1-u)); const s=w*1.16*(1+.42*easeO(u)); shadowBlob(a.x,a.y+w*.06,w*.62*(1+.3*u),w*.52*(1+.3*u),.5*(1-u)); fallPc(e,[i*200,200,200,200],a.x,a.y,s,s,fallRa(i),u<.45?1:1-(u-.45)/.55); },
    over:(a,k)=>{ const e=fallTint('rock','226,190,176'); if(!e){ ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.fillStyle='rgba(255,235,200,'+(.5*(1-k))+')'; ctx.beginPath(); ctx.arc(a.x,a.y,20+60*k,0,7); ctx.fill(); ctx.restore(); return; } const ms=k*a.dur; if(ms>=FALL_HIT) return; const w=fallCw(), u=ms/FALL_HIT, i=fallRk(a.x,a.y), s=w*1.16*(1.6-.6*u*u); fallPc(e,[i*200,0,200,200],a.x,a.y-w*1.7*(1-u*u),s,s,fallRa(i),Math.min(1,.25+u*1.5)); } },
  /* откъснатата плоча: парчетата ѝ се рисуват под плочата, от fallShards */
  fall_gone:{ under:(a,k)=>{ if(fallFull()) return; const w=a.o.w||96; ctx.save(); ctx.translate(a.x,a.y); for(let i=0;i<4;i++){ ctx.save(); const ox=(i%2?.25:-.25)*w, oy=(i<2?-.25:.25)*w; ctx.translate(ox*(1+k*.4),oy*(1+k*.4)); ctx.rotate(k*(i%2?1.4:-1.1)); const s=(1-k)*.46*w; ctx.globalAlpha=1-k; ctx.fillStyle=['#7a766c','#8b877b','#66625a','#837d70'][i]; ctx.fillRect(-s/2,-s/2,s,s); ctx.restore(); } ctx.restore(); } },
  fall_cords:{ over:(a,k)=>{ if(fallSh('cord')) return; const w=a.o.w||96, g=Math.sin(k*Math.PI); ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.fillStyle='rgba(240,215,190,'+(.28*g)+')'; ctx.fillRect(a.x-FALL_RS*w,a.y-FALL_RS*w,(FALL_RS-2)*w,FALL_RS*2*w); ctx.fillRect(a.x+2*w,a.y-FALL_RS*w,(FALL_RS-2)*w,FALL_RS*2*w); ctx.restore(); } },
  /* каменни късчета: хвърчат от удара; dn — под тях няма под и потъват в гърлото */
  fall_bits:{ over:(a,k)=>{ const e=fxT('stone','212,170,152'); if(!e) return; const o=a.o, w=fallCw(), q=prng((a.t0+Math.round(a.x)*7)>>>0), t=k*a.dur/1000, cx=W/2, cy=H/2; for(let i=0;i<o.n;i++){ let an=q()*6.283, v=w*(.9+2.2*q()), vz=w*(2.2+3*q()), s0=w*(.07+.13*q()*q())*(o.s||1), sp=(q()-.5)*14, x0=a.x, y0=a.y; const id=(q()*24)|0;
      if(o.rim){ if(o.side) an=(i%2?0:Math.PI)+(q()-.5)*1.5; x0+=Math.cos(an)*w*FALL_RP; y0+=Math.sin(an)*w*FALL_RP; an+=(q()-.5)*1.2; v*=.5; } else { x0+=Math.cos(an)*w*.2; y0+=Math.sin(an)*w*.2; }
      const T=vz*2/(w*13), d=(1-Math.exp(-t*3))/3, z=vz*t-w*6.5*t*t; let x=x0+Math.cos(an)*v*d, y=y0+Math.sin(an)*v*d*.85, s=s0, al=1;
      if(t>T){ const u=t-T; if(o.dn){ const m=1/(1+u*u*7); x=cx+(x-cx)*(.4+.6*m); y=cy+(y-cy)*(.4+.6*m); s*=m; al=1-u/Math.max(.05,a.dur/1000-T); } else al=1-u/Math.max(.05,a.dur/1000-T); } else s*=1+z/(w*4);
      fxR(e,id,x,y-(z>0?z*.55:0),s,s,sp*Math.min(t,T),Math.max(0,al)); } } },
  /* вдишване, издишване, кашлица: пара и струи въздух между стената и плочата */
  fall_blow:{ over:(a,k)=>{ const M1=fxT('mist',a.o.out?'238,222,206':'150,128,128'), e=fallSh('wind'), w=fallCw(), c=a.o.c, q=prng(a.t0>>>0), u=easeO(k); if(!e||!M1) return; const far=cam.s*DPR<.6;
      for(let i=0,n=far?11:16;i<n;i++){ const an=(i+q()*.6)/n*6.283, j=.8+.4*q(), z=w*(2.2+1.6*q()), p=a.o.out?u:1-u, r=w*(FALL_RP+.1+(c?5.2:3.2)*p*j); fxR(M1,i%6,a.x+Math.cos(an)*r,a.y+Math.sin(an)*r,z*(.7+.9*k),z*.62*(.7+.9*k),an+Math.PI/2,(c?.6:.38)*Math.min(1,k*8)*Math.pow(1-k,1.1)); }
      for(let i=0,n=(far?14:22)+(c?8:0);i<n;i++){ const an=q()*6.283, d=q()*.35, t=(k-d)/.62, j=(q()*10)|0, L=w*(1.6+1.7*q()); if(t<=0||t>=1) continue; const p=a.o.out?t:1-t, r=w*(FALL_RP+.4+(c?5:3.2)*p); fallStreak(e,j,a.x+Math.cos(an)*r,a.y+Math.sin(an)*r,L,a.o.out?an:an+Math.PI,(c?.8:.6)*Math.sin(Math.PI*t)); }
      const G=c&&fallTint('goo','232,214,204'); if(G) for(let i=0;i<26;i++){ const an=q()*6.283, d=q()*.2, t=(k-d)/.8, z=q(), s=w*(.07+.13*z*z); if(t<=0||t>=1) continue; const r=w*(FALL_RP-.4+7*easeO(t)); fallPc(G,FALL_R.drop[i%7],a.x+Math.cos(an)*r,a.y+Math.sin(an)*r,s*1.9*(1+t),s*(1+t),an,.7*Math.min(1,t*8)*(1-t)); } } },
  fall_splat:{ under:(a,k)=>{ const G=fallTint('goo',FALL_GOO[a.o.k]||FALL_GOO.cube); if(!G) return; const w=fallCw(), f=Math.min(3.999,k*4.4), i=Math.floor(f), s=w*(a.o.k==='cube'?3.1:2.3)*(.75+.3*easeO(k)); fallPc(G,[i*240,0,240,240],a.x,a.y,s,s,(a.t0%628)/100,k<.7?1:(1-k)/.3); } },
  /* диря от плъзгане: където в този миг минава фигурата, по камъка остават две бледи драскотини и се вдига прах; в празното няма по какво */
  fall_scuff:{ under:(a,k)=>{ const e=fxT('puff','255,240,226'), o=a.o, ms=k*a.dur-(o.d||0); if(!e||ms<0) return; const w=fallCw(), f=MS(), q=prng((a.t0+Math.round(a.x))>>>0), D=o.D||400, n=3+4*(o.n||1), X=o.x1-a.x, Y=o.y1-a.y, L=Math.hypot(X,Y)||1, nx=-Y/L*w*.17, ny=X/L*w*.17; ctx.save(); ctx.strokeStyle='#f4dfcc'; ctx.lineWidth=w*.028; ctx.lineCap='round';
      for(let i=0;i<n;i++){ const p=(i+.4)/n, jx=(q()-.5)*w*.4, jy=(q()-.5)*w*.24, z=.8+.5*q(), x=a.x+X*p, y=a.y+Y*p, at=o.off||p<.5?D*Math.sqrt(p):D*.7071*(2-Math.sqrt(2-2*p)), t=(ms-at)/760; if(t<=0||t>=1||fallZone(f,plateAt(M,x,y))!=='plat'||Math.hypot(x-W/2,y-H/2)>w*4) continue;
        const hx=X/n*.55, hy=Y/n*.55, b=y+w*.2; ctx.globalAlpha=.34*(1-t)*(.5+.5*z); ctx.beginPath(); [1,-1].forEach(g=>{ ctx.moveTo(x+g*nx-hx,b+g*ny-hy); ctx.lineTo(x+g*nx+hx,b+g*ny+hy); }); ctx.stroke();
        const s=w*(.3+.62*Math.sqrt(t))*z; fxR(e,3+i%3,x+jx-X/L*w*.16*t,b+w*.06+jy-w*.1*t,s,s*.82,i*1.7+t*.7,.78*Math.pow(1-t,1.4)); } ctx.restore(); } },
  /* по-долните се рисуват от fallDrawGround, под плочата или върху нея */
  fall_snap:{}, fall_slam:{}, fall_open:{}, fall_burst:{}
});

/* ---------- Рисуване ----------
   Всичко живо се рисува от листове: свои (assets/fall_*.webp) и общите fx_* на двигателя. Теглят се при отваряне на картата;
   докато някой лист го няма, неговият ефект се рисува по стария начин. Тук няма правила, само вид, и нищо не се пази в общото състояние.
   Листовете се правят от assets/src/fx_fall/fall_fx_make.py; той печата и числата във FALL_R. */
function fallHash(c,r){ let h=(c*73856093)^(r*19349663); h=(h^(h>>>13))*1274126177; return ((h^(h>>>16))>>>0)/4294967295; }
function fallBlobPath(cx,cy,r,seed,amp){ ctx.beginPath(); for(let i=0;i<=48;i++){ const a=i/48*Math.PI*2; const rr=r*(1+amp*Math.sin(a*5+seed)+amp*.7*Math.sin(a*9+seed*2.3)); const x=cx+Math.cos(a)*rr, y=cy+Math.sin(a)*rr; if(i) ctx.lineTo(x,y); else ctx.moveTo(x,y); } ctx.closePath(); }
const FALL_SN=['edge','rock','wind','fold','sinew','tonsil','cord','fork','pipes','lake','burst','swirl','goo','cube','bones','bub','tent','eat','rot'], FALL_FX=['stone','crack','puff','mist','ring'], FALL_S={}, FALL_GOO={cube:'112,190,128',bub:'214,132,140',eat:'44,46,30'};
const FALL_R={bub:[[0,0,320,320],[320,0,320,320]],burst:[620,0.399],cord:[[0,0,300,900],[304,0,300,900],76],cube:[[0,0,340,340],[340,0,340,340]],drop:[[388,277,35,36],[280,278,63,53],[321,321,84,77],[274,346,27,26],[419,349,27,26],[283,398,59,45],[387,402,29,29]],edge:[190,72],hole:0.486,pipe:[[0,0,560,560],[560,0,560,560]],sinew:[400,120],tent:[[0,0,480,48],[0,48,480,48],[0,96,480,48],[0,144,480,48],[0,192,480,48],[0,240,480,48]],tonsil:[[0,0,451,640],[455,0,450,640]]};
function fallCv(w,h){ const c=document.createElement('canvas'); c.width=Math.max(1,Math.round(w)); c.height=Math.max(1,Math.round(h)); return c; }
/* лист като платно с две умалени копия, за да не трепти отдалеч; докато не е дошъл — null */
function fallSh(n){ const e=FALL_S[n]; return e&&e.ok?e:null; }
function fallMips(e,im,w,h){ [1,.5,.25].forEach((k,l)=>{ const c=fallCv(w*k,h*k), g=c.getContext('2d'); g.imageSmoothingQuality='high'; g.drawImage(l?e.m[l-1]:im,0,0,c.width,c.height); e.m[l]=c; }); return e; }
/* първо идва подложката, листовете — след нея, по два наведнъж, общите най-накрая. Прекъснато теглене се пробва пак до пет пъти, без да бави следващия. */
let fallQ=0; function fallLoad(){ if(!fallBg.complete) return; for(let n;fallQ<2&&(n=FALL_SN.find(n=>!FALL_S[n]));) fallGet(n); if(!fallQ) FALL_FX.forEach(fxS); }
function fallGet(n){ const e=FALL_S[n]={ok:0,m:[],n:0}, i=new Image(), src='assets/fall_'+n+'.webp'; let run=1; fallQ++; const next=()=>{ if(run){ run=0; fallQ--; fallLoad(); } };
  const done=()=>{ if(i.naturalWidth){ fallMips(e,i,i.naturalWidth,i.naturalHeight); e.ok=1; } next(); };
  i.onload=()=>{ if(i.decode) i.decode().then(done,done); else done(); }; i.onerror=()=>{ next(); if(++e.n<5) setTimeout(()=>{ i.src=src+'?'+e.n; },1500*e.n); }; i.src=src; }
function fallReady(){ return fallHas(fallBg)&&fallHas(fallSlab)&&FALL_SN.every(fallSh)&&FALL_FX.every(fxS); }
/* при влизане: листовете тръгват, а сивата мъгла на двигателя се маха — тук въздухът си е наш */
function fallLook(){ fallLook0(); if(fallBg.complete) fallLoad(); else ['load','error'].forEach(v=>fallBg.addEventListener(v,fallLoad,{once:true})); for(let i=parts.length-1;i>=0;i--) if(parts[i].perm==='mist') parts.splice(i,1); }
let fallPrev=null, fallCt={}, fallSeen=null; function fallLook0(){ fallPrev=null; fallCt={}; fallSeen=null; fallPb=null; fallTs={x:0,y:0}; }
/* парче r=[x,y,ш,в] от лист върху платно g, с център x,y; l — кое умалено копие, fl обръща огледално */
function fallPut(g,e,l,r,x,y,w,h,rot,al,fl){ if(!e||al<=.004||w<=0||h<=0) return; const q=l===2?.25:l?.5:1, A=g.globalAlpha; g.globalAlpha=A*(al<1?al:1);
  if(rot||fl){ g.save(); const c=Math.cos(rot||0), s=Math.sin(rot||0), f=fl?-1:1; g.transform(c*f,s*f,-s,c,x,y); g.drawImage(e.m[l],r[0]*q,r[1]*q,r[2]*q,r[3]*q,-w/2,-h/2,w,h); g.restore(); }
  else g.drawImage(e.m[l],r[0]*q,r[1]*q,r[2]*q,r[3]*q,x-w/2,y-h/2,w,h); g.globalAlpha=A; }
function fallPc(e,r,x,y,w,h,rot,al,fl){ if(!e) return; const k=w*cam.s*DPR/r[2]; fallPut(ctx,e,k<.27?2:k<.54?1:0,r,x,y,w,h,rot,al,fl); }
function fallAll(e){ return [0,0,e.m[0].width,e.m[0].height]; }
/* оцветено копие на сив лист */
const FALL_T={}; function fallTint(n,rgb){ const k=n+rgb; if(FALL_T[k]) return FALL_T[k]; const e=fallSh(n); if(!e) return null; const o=e.m[0], c=fallCv(o.width,o.height), g=c.getContext('2d'); g.drawImage(o,0,0); g.globalCompositeOperation='multiply'; g.fillStyle='rgb('+rgb+')'; g.fillRect(0,0,c.width,c.height); g.globalCompositeOperation='destination-in'; g.drawImage(o,0,0); return FALL_T[k]=fallMips({m:[]},c,c.width,c.height); }
function fallAn(type){ const n=Date.now(); for(let i=ANIM.length-1;i>=0;i--){ const a=ANIM[i]; if(a.type===type){ const k=(n-a.t0)/a.dur; if(k>=0&&k<=1) return {a,k}; } } return null; }
function fallRk(x,y){ return Math.floor(fallHash(Math.round(x),Math.round(y))*4)&3; }
function fallRa(i){ return [.4,-.7,1.9,-2.3][i]; }
/* струя въздух: дебелата ѝ глава сочи накъдето духа */
function fallStreak(e,j,x,y,L,an,al){ fallPc(e,[(j%2)*400,(j>>1)*76,400,76],x,y,L,L*.17,an,al); }
function fallBits(x,y,w,o){ if(fxS('stone')) addAnim('fall_bits',x,y,o,o.dn?1300:950); }
/* прах от ръба на плочата */
function fallRim(n,out,side){ const w=fallCw(); for(let i=0;i<n;i++){ const a=side?(i%2?0:Math.PI)+rnd(-.75,.75):rnd(0,6.283), v=(out?1:-.3)*rnd(.3,1.4); parts.push({k:'dust',x:W/2+Math.cos(a)*w*rnd(3.8,4.2),y:H/2+Math.sin(a)*w*rnd(3.8,4.2),vx:Math.cos(a)*v,vy:Math.sin(a)*v,fr:.965,g:0,r:rnd(12,26),l:rnd(34,76),a:rnd(.12,.24),delay:Math.floor(rnd(0,5))}); } }

/* --- гърлото: подложката и плочата като платна (от <img> всяко рисуване е няколко пъти по-скъпо) --- */
let fallBm=null, fallFm=null; function fallBgM(){ return fallBm||(fallHas(fallBg)?fallBm=fallMips({m:[]},fallBg,fallBg.naturalWidth,fallBg.naturalHeight):null); }
const FALL_SK=1.5; function fallSR(){ return FALL_RP*fallCw()*1.09; }
function fallSlabCv(){ const R=fallSR(), c=fallCv(R*2*FALL_SK,R*2*FALL_SK), g=c.getContext('2d'); g.setTransform(FALL_SK,0,0,FALL_SK,-(W/2-R)*FALL_SK,-(H/2-R)*FALL_SK); g.imageSmoothingQuality='high'; return g; }
/* цялата здрава плоча; от нея се режат пукнатите и откъснатите парчета */
function fallFull(){ if(fallFm) return fallFm; if(!fallHas(fallSlab)) return null; const g=fallSlabCv(), cw=fallCw(), cx=W/2, cy=H/2, RP=FALL_RP*cw, A=FALL_SLAB, sx=cw/A.tx, sy=cw/A.ty, X0=cx-A.jx*sx, Y0=cy-A.jy*sy;   // фугите на картинката лягат върху мрежата
  g.save(); g.beginPath(); g.arc(cx,cy,RP*1.012,0,7); g.clip(); g.drawImage(fallSlab,cx-RP*1.18,cy-RP*1.18,RP*2.36,RP*2.36);              // подложка, за да няма черно по ръба
  g.beginPath(); g.ellipse(X0+A.dc*sx,Y0+A.dc*sy,A.dr*sx,A.dr*sy,0,0,7); g.clip(); g.drawImage(fallSlab,X0,Y0,sx,sy); g.restore();
  g.strokeStyle='rgba(0,0,0,.42)'; g.lineWidth=10; g.beginPath(); g.arc(cx,cy,RP*1.012,0,7); g.stroke(); return fallFm=g.canvas; }
/* една плоча от цялата, нарисувана около (0,0) */
function fallTile(g,c,r,s){ const cw=fallCw(), R=fallSR(), k=FALL_SK; const X=(c*cw-(W/2-R))*k, Y=(r*cw-(H/2-R))*k; g.drawImage(fallFm,X,Y,cw*k,cw*k,-s/2,-s/2,s,s); }
/* пукната плоча: разместена в леглото си, с цепнатини от удара; u — колко е стигнала пукнатината */
function fallCrk(g,key,u){ const [c,r]=keyCR(key), cw=fallCw(), x=(c+.5)*cw, y=(r+.5)*cw, h=fallHash(c+3,r+5), h2=fallHash(c+11,r+2), e=fxS('crack'); g.save(); g.beginPath(); g.rect(x-cw/2,y-cw/2,cw,cw); g.clip(); g.beginPath(); g.arc(W/2,H/2,FALL_RP*cw*1.012,0,7); g.clip();
  g.save(); g.fillStyle='rgba(16,9,8,'+Math.min(1,u*2)+')'; g.fillRect(x-cw/2,y-cw/2,cw,cw); g.translate(x+(h-.5)*3.4*u,y+(h2-.5)*3.4*u); g.rotate((h<.5?-1:1)*(.014+.022*h2)*u); fallTile(g,c,r,cw*(1-.035*u)); g.fillStyle='rgba(18,9,7,'+(.16*u)+')'; g.fillRect(-cw/2,-cw/2,cw,cw); g.restore();
  g.translate(x,y); g.rotate(Math.floor(h2*4)*Math.PI/2+(h-.5)*.5); const i=Math.floor(h*3), s=cw*(.5+.95*u);
  if(e){ g.globalAlpha=Math.min(1,u*2.5); const p=[i%e.c*e.w,0,e.w,e.h]; g.drawImage(e.im,p[0],p[1],p[2],p[3],-s/2,-s/2,s,s); const j=3+Math.floor(h2*2.99), z=s*1.15; g.globalAlpha*=.8; g.rotate(1.1); g.drawImage(e.im,(j%e.c)*e.w,Math.floor(j/e.c)*e.h,e.w,e.h,-z/2,-z/2,z,z); }
  else { g.strokeStyle='rgba(12,9,8,.85)'; g.lineWidth=3; g.lineJoin='round'; for(let j=0;j<3;j++){ let a=fallHash(c+j*5,r+j*11)*Math.PI*2, px=0, py=0; g.beginPath(); g.moveTo(0,0); for(let q=0;q<4;q++){ a+=(fallHash(c+q+j*3,r+q*7+j)-.5)*1.5; px+=Math.cos(a)*cw*.15*u; py+=Math.sin(a)*cw*.15*u; g.lineTo(px,py); } g.stroke(); } }
  g.restore(); }
/* отчупените ръбове около липсваща плоча: дебелината ѝ потъва към тъмното */
const FALL_ED=[[0,-1,0,.36,0],[-1,0,-Math.PI/2,.27,.34],[1,0,Math.PI/2,.24,.42],[0,1,Math.PI,.17,.5]];
function fallEdges(g,ms,key){ const e=fallSh('edge'), [c,r]=keyCR(key), cw=fallCw(), x=(c+.5)*cw, y=(r+.5)*cw; if(!e) return; [3,2,1,0].forEach(i=>{ const [dx,dy,ro,dep,dk]=FALL_ED[i]; if(fallZone(ms,(c+dx)+','+(r+dy))!=='plat') return; const v=dx?r:c, o=dx?c:r, sg=(i===0||i===2)?v&3:3-(v&3), row=(o*2+i*3)%5, d=dep*cw, X=x+dx*(cw/2-d/2), Y=y+dy*(cw/2-d/2);
    fallPut(g,e,0,[sg*FALL_R.edge[0]+1,row*FALL_R.edge[1],FALL_R.edge[0]-2,FALL_R.edge[1]],X,Y,cw+1,d,ro,1); if(dk) fallPut(g,fallEdgeD(e),0,[sg*FALL_R.edge[0]+1,row*FALL_R.edge[1],FALL_R.edge[0]-2,FALL_R.edge[1]],X,Y,cw+1,d,ro,dk*1.3); }); }
let fallEdD=null; function fallEdgeD(e){ if(fallEdD) return fallEdD; const c=fallCv(e.m[0].width,e.m[0].height), g=c.getContext('2d'); g.drawImage(e.m[0],0,0); g.globalCompositeOperation='source-in'; g.fillStyle='#0c0505'; g.fillRect(0,0,c.width,c.height); return fallEdD={m:[c]}; }
/* плочата в сегашното ѝ състояние; прерисува се само когато нещо по нея се смени */
let fallSlb=null; const FALL_GR=420;
function fallSlabM(ms,now){ if(!fallFull()) return null; const keys=fallPlatKeys(); let sig=(fallSh('edge')?'e':'')+(fxS('crack')?'c':''); keys.forEach(k=>{ const s=fallCellSt(ms,k); sig+=s===1&&fallCt[k]&&now-fallCt[k]<FALL_GR?3:s; }); if(fallSlb&&fallSlb.sig===sig) return fallSlb;
  const g=fallSlabCv(), cw=fallCw(); g.save(); g.beginPath(); keys.forEach(k=>{ if(fallCellSt(ms,k)<2){ const [c,r]=keyCR(k); g.rect(c*cw-.4,r*cw-.4,cw+.8,cw+.8); } }); g.clip(); const R=fallSR(); g.drawImage(fallFm,W/2-R,H/2-R,R*2,R*2); g.restore();
  keys.forEach(k=>{ if(fallCellSt(ms,k)===1&&!(fallCt[k]&&now-fallCt[k]<FALL_GR)) fallCrk(g,k,1); });
  g.save(); g.beginPath(); g.arc(W/2,H/2,FALL_RP*cw*1.012,0,7); g.clip(); keys.forEach(k=>{ if(fallCellSt(ms,k)>=2) fallEdges(g,ms,k); }); g.restore();
  const m=fallMips({m:[],sig},g.canvas,g.canvas.width,g.canvas.height), n=m.m[1].width, c=fallCv(n,n), q=c.getContext('2d'); q.drawImage(m.m[1],0,0); q.globalCompositeOperation='source-atop'; q.fillStyle='rgba(26,13,12,.8)'; q.fillRect(0,0,n,n);
  /* страната на плочата, от горния ръб надолу: все по-тъмна */ m.side=['rgba(96,62,50,.4)','rgba(62,37,31,.62)'].map(v=>{ const d=fallCv(n,n), h=d.getContext('2d'); h.drawImage(m.m[1],0,0); h.globalCompositeOperation='source-atop'; h.fillStyle=v; h.fillRect(0,0,n,n); return d; }).concat(c);
  const u=fallCv(n*FALL_UN/2,n*FALL_UN/2), z=u.getContext('2d'), e=u.width/2; z.globalAlpha=.5; z.drawImage(SPR.dark,0,0,u.width,u.height); z.globalAlpha=1; z.drawImage(c,e-n/4,e-n/4-n*.012,n/2,n/2); m.under=u; return fallSlb=m; }
const FALL_UN=1.32;   /* платното със сянката е толкова пъти по-широко от плочата */
/* какво се вижда от гърлото: без събитията то е в началния си вид, каквото и да помни етапът */
function fallVw(f){ return f.ev||f.done?f:Object.assign({},f,{stage:0,rocks:[],breath:0}); }
/* Накъде клони плочата за окото. Тежестта се смята от мястото, на което фигурата е в този миг, затова плочата мърда под стъпките ѝ. Силата щраква към стъпките на правилото, но усеща и по-малкото. */
function fallAim(ms,f){ if(!f.on||f.done) return [0,0]; let x=0,y=0; const cw=fallCw(); fallToks(ms).forEach(t=>{ const P=dispPos(t), k=plateAt(M,P.x,P.y); if(!k||fallZone(ms,k)!=='plat') return; const w=t.fw||1; x+=w*(P.x-W/2)/cw; y+=w*(P.y-H/2)/cw; });
  const q=fallSum(x,y,f.dir), v=q.n?FALL_D8[q.d]:[0,0], a=.7*q.n/(Math.hypot(v[0],v[1])||1), b=.3*Math.min(FALL_TMAX,q.m)/(q.m||1); return [v[0]*a+q.x*b,v[1]*a+q.y*b]; }
/* тежка плоча на вода: тръгва, прехвърля малко и се връща */
let fallTs={x:0,y:0}; function fallSway(ms,f,dt){ const [X,Y]=fallAim(ms,f); for(let t=dt;t>0;t-=20){ const h=Math.min(20,t)/1000; fallTs.x+=((X-fallTv.x)*19-fallTs.x*3.8)*h; fallTs.y+=((Y-fallTv.y)*19-fallTs.y*3.8)*h; fallTv.x+=fallTs.x*h; fallTv.y+=fallTs.y*h; } }
/* камъчета по плочата: лежат, докато е равна; наклони ли се, тръгват надолу, набират скорост и падат през ръба или в дупките */
let fallPb=null; function fallPeb(ms,p){ const K=fallPlatKeys(); let k=K[0]; for(let i=0;i<9;i++){ k=K[Math.random()*K.length|0]; if(fallCellSt(ms,k)<2) break; } const o=fallOff(k); p.x=o[0]+rnd(-.45,.45); p.y=o[1]+rnd(-.45,.45); if(Math.hypot(p.x,p.y)>3.9){ p.x*=.8; p.y*=.8; } p.vx=p.vy=p.t=0; p.s=.07+.1*Math.random()*Math.random()*2; p.i=Math.random()*24|0; p.r=rnd(0,6.28); return p; }
function fallPebs(ms,dt,tm){ const w=fallCw(), cx=W/2, cy=H/2, e=fxT('stone','222,208,200'), D=fxT('puff','206,184,168'), n=cam.s*DPR<.45?13:22, h=dt/1000; if(!fallPb) fallPb=Array.from({length:22},()=>fallPeb(ms,{a:1}));
  for(let i=0;i<n;i++){ const p=fallPb[i]; p.a=Math.min(1,p.a+h*2.5); const st=tm<.45?Math.max(0,1-5*h):1; p.vx=(p.vx+(fallTv.x*1.2-p.vx*.5)*h)*st; p.vy=(p.vy+(fallTv.y*1.2-p.vy*.5)*h)*st; p.x+=p.vx*h; p.y+=p.vy*h; const v=Math.hypot(p.vx,p.vy); p.r+=(p.vx<0?-1:1)*v/p.s*.55*h;
    if(p.t){ p.t+=h; if(p.t>.7){ fallPeb(ms,p); p.a=0; continue; } } else if(Math.hypot(p.x,p.y)>4.1||fallCellSt(ms,Math.floor(p.x+FALL_N/2)+','+Math.floor(p.y+FALL_N/2))>=2) p.t=.001;
    const z=1/(1+p.t*p.t*4), al=p.a*(1-p.t/.7), s=w*p.s*z, x=cx+p.x*w*(.35+.65*z), y=cy+p.y*w*(.35+.65*z), hop=p.t?0:Math.abs(Math.sin(p.r*1.4))*w*.03*Math.min(1,v/2); if(fxOff(x,y,20)) continue;
    if(!p.t) shadowBlob(x+2,y+3,s*.7,s*.5,.5*al); if(e) fxR(e,p.i,x,y-hop,s*1.35,s*1.35,p.r,al); else { ctx.fillStyle='rgba(30,26,22,'+.6*al+')'; ctx.beginPath(); ctx.arc(x,y,Math.max(.5,s*.4),0,7); ctx.fill(); }
    if(D&&i%3===0&&v>1.1&&!p.t) fxR(D,3+i%3,x-p.vx*w*.09,y-p.vy*w*.09,s*3.4,s*2.8,p.r*.2,.16*Math.min(1,v/3)*al); } }
/* светло към вдигнатата страна, тъмно към ниската: готова ивица, която само се завърта */
let fallTg=null; function fallTiltG(){ if(fallTg) return fallTg; const c=fallCv(256,4), g=c.getContext('2d'), q=g.createLinearGradient(0,0,256,0); [[0,'255,232,206',.44],[.44,'255,232,206',0],[.5,'10,3,3',0],[1,'10,3,3',.84]].forEach(p=>q.addColorStop(p[0],'rgba('+p[1]+','+p[2]+')')); g.fillStyle=q; g.fillRect(0,0,256,4); return fallTg=c; }
/* какво се е сменило по плочата от миналия кадър: пукнатината тръгва, а откъснатото пада, дори когато стената е смачкала целия пръстен наведнъж */
function fallWatch(ms,now){ const keys=fallPlatKeys(), was=fallPrev, cur={}; let n=0; keys.forEach(k=>{ const s=cur[k]=fallCellSt(ms,k); if(!was||s<=was[k]) { if(!s) delete fallCt[k]; return; } if(s===1) fallCt[k]=now; else if(s>=2&&fallFull()){ const [x,y]=fallXY(k); if(!ANIM.some(a=>a.type==='fall_gone'&&Math.hypot(a.x-x,a.y-y)<4&&Date.now()-a.t0<900)) addAnim('fall_gone',x,y,{w:fallCw(),d:Math.floor(fallHash(n++,3)*260)},1760); } }); fallPrev=cur; }
/* на какво се троши една плоча: четири нареждания от клинове, срязани през средата */
const FALL_FR=[]; function fallFrac(i,few){ const id=i+(few?4:0); if(FALL_FR[id]) return FALL_FR[id]; const q=prng(i*977+41), n=few?4:6, C=[.5+(q()-.5)*.3,.5+(q()-.5)*.3], P=[], out=[]; const edge=a=>{ const x=Math.cos(a), y=Math.sin(a), t=Math.min(x>0?(1-C[0])/x:x<0?-C[0]/x:9,y>0?(1-C[1])/y:y<0?-C[1]/y:9); return [C[0]+x*t,C[1]+y*t]; };
  for(let j=0;j<n;j++){ const a=(j+.15+.7*q())/n*6.283; P.push({a,e:edge(a),m:.4+.25*q()}); } const K=[[1,1],[0,1],[0,0],[1,0]].map(p=>({a:(Math.atan2(p[1]-C[1],p[0]-C[0])+6.283)%6.283,p}));
  P.forEach((p,j)=>{ const u=P[(j+1)%n], a1=u.a>p.a?u.a:u.a+6.283, cs=K.map(k=>({a:k.a<p.a?k.a+6.283:k.a,p:k.p})).filter(k=>k.a>p.a&&k.a<a1).sort((x,y)=>x.a-y.a).map(k=>k.p), mid=v=>[C[0]+(v.e[0]-C[0])*v.m,C[1]+(v.e[1]-C[1])*v.m]; if(few||j%3===1) out.push([C,p.e,...cs,u.e]); else { out.push([C,mid(p),mid(u)]); out.push([mid(p),p.e,...cs,u.e,mid(u)]); } });
  return FALL_FR[id]=out.map(p=>({p,c:[p.reduce((s,v)=>s+v[0],0)/p.length-.5,p.reduce((s,v)=>s+v[1],0)/p.length-.5]})); }
/* откъснатите парчета пропадат към дъното: смаляват се, въртят се и потъмняват; рисуват се под плочата */
function fallShards(){ if(!fallFull()) return; const L=ANIM.filter(a=>a.type==='fall_gone'), few=L.length>5||cam.s*DPR<.5, w=fallCw(), cx=W/2, cy=H/2, N=Date.now(); L.forEach(a=>{ const ms=N-a.t0-(a.o.d||0); if(N<a.t0||N>a.t0+a.dur) return; const c=Math.floor(a.x/w), r=Math.floor(a.y/w), q=prng(c*131+r*17+5); fallFrac((c+r*3)&3,few).forEach((sh,i)=>{ const sp=(q()-.5)*4.4, de=.03*i+.1*q(), t=Math.max(0,ms/1000-de), z=t*t*2.6, s=1/(1+z), al=t<.75?1:1-(t-.75)/.45; if(al<=0) return;
    const X=a.x+sh.c[0]*w*(1+t*.9), Y=a.y+sh.c[1]*w*(1+t*.9), x=cx+(X-cx)*(.3+.7*s), y=cy+(Y-cy)*(.3+.7*s); ctx.save(); ctx.globalAlpha=al; ctx.translate(x,y); ctx.rotate(sp*t); ctx.scale(s,s); ctx.translate(-sh.c[0]*w,-sh.c[1]*w); ctx.beginPath(); sh.p.forEach((v,j)=>j?ctx.lineTo((v[0]-.5)*w,(v[1]-.5)*w):ctx.moveTo((v[0]-.5)*w,(v[1]-.5)*w)); ctx.closePath(); ctx.save(); ctx.clip(); fallTile(ctx,c,r,w); ctx.restore(); ctx.fillStyle='rgba(12,5,5,'+Math.min(.82,.08+z*.5)+')'; ctx.fill(); ctx.strokeStyle='rgba(10,5,4,.7)'; ctx.lineWidth=2.4; ctx.stroke(); ctx.restore(); }); }); }

/* Вятърът на падането: шум през лентов филтър, докато плочата пада. Издишването свири по-високо, вдишването бучи. */
let fallWindN=null;
function fallWind(live,breath){ const want=live&&soundOn&&AC;
  if(!want){ if(fallWindN){ const a=fallWindN; fallWindN=null; try{ a.g.gain.setTargetAtTime(0,AC.currentTime,.35); setTimeout(()=>{ try{ a.n.stop(); a.lfo.stop(); }catch(e){} },1600); }catch(e){} } return; }
  if(!fallWindN){ try{ const g=AC.createGain(); g.gain.value=0; g.connect(AC.destination); const n=AC.createBufferSource(); n.buffer=noiseBuf(3); n.loop=true;
      const f=AC.createBiquadFilter(); f.type='bandpass'; f.frequency.value=520; f.Q.value=1.1; n.connect(f); f.connect(g); n.start();
      const lfo=AC.createOscillator(); lfo.frequency.value=.23; const lg=AC.createGain(); lg.gain.value=130; lfo.connect(lg); lg.connect(f.frequency); lfo.start(); fallWindN={g,n,f,lfo}; }catch(e){ fallWindN=null; return; } }
  const t=AC.currentTime; fallWindN.g.gain.setTargetAtTime(breath===2?.16:.11,t,.6); fallWindN.f.frequency.setTargetAtTime(breath===2?880:430,t,.9); }
/* гърлото лети нагоре покрай плочата: същата картинка, увеличавана към нас на два слоя, които се преливат */
function fallZoom(e,r,cx,cy,w,h,ph,z,rot,fl){ const p0=(ph%1+1)%1, p1=(p0+.5)%1, s0=Math.pow(z,p0), s1=Math.pow(z,p1); fallPc(e,r,cx,cy,w*s0,h*s0,rot,1,fl); fallPc(e,r,cx,cy,w*s1,h*s1,rot,Math.pow(Math.cos(p0*Math.PI),2),fl); }
/* това, което профучава покрай нас: люспи камък и капки, изскачат изпод плочата и отлитат към стената */
function fallFlecks(now){ const e=fxT('stone','170,138,126'), G=fallTint('goo','214,176,168'), w=fallCw(), far=cam.s*DPR<.6; for(let i=0,n=far?10:20;i<n;i++){ const q=fallPh*1.5+fallHash(i,31), m=Math.floor(q), p=q-m, a=fallHash(i+m*7,m+i*3)*6.283, r=w*2.4*Math.pow(2,p*2.2), x=W/2+Math.cos(a)*r, y=H/2+Math.sin(a)*r, s=w*(.05+.1*fallHash(i,8))*(1+2.2*p), al=Math.min(1,p*5)*Math.min(1,(1-p)*3)*.85; if(fxOff(x,y,20)) continue; if(i%3){ if(e) fxR(e,(i*5+m)%24,x,y,s*1.5,s*1.5,fallPh*9*(i%2?1:-1)+i,al); } else if(G) fallPc(G,FALL_R.drop[i%7],x,y,s*1.5,s*.8,a,al*.6); } }
/* езерото на дъното: два пласта, които се влачат един срещу друг; отдалеч е само мътна светлина в тъмното */
function fallLake(now,R,al,near){ const e=fallSh('lake'); if(!e) return false; const cx=W/2, cy=H/2, r=fallAll(e); fallPc(e,r,cx,cy,R*2,R*2,now/41000,al); fallPc(e,r,cx,cy,R*2.1,R*2.1,1.9-now/29000,al*(.42+.12*Math.sin(now/1900))); if(!near) return true;
  const G=fallTint('goo','190,190,104'), w=fallCw(); for(let i=0;i<13;i++){ const T=2300+1700*fallHash(i,5), q=now/T+fallHash(i,6), m=Math.floor(q), p=q-m, a=fallHash(i,m)*6.283, d=w*(1+5*Math.sqrt(fallHash(m,i+9))), x=cx+Math.cos(a)*d, y=cy+Math.sin(a)*d, s=w*(.16+.3*fallHash(i,2)); if(p<.72) blit(fxBub('206,208,132'),x,y,s*(.25+.4*p),Math.min(1,p*5)*.8); else if(G) fallPc(G,[Math.min(3,1+Math.floor((p-.72)*10.7))*240,0,240,240],x,y,s*2.6,s*2.6,a,(1-p)*2.2); }
  fxRing(cx,cy,w*FALL_RP*(1.13+.015*Math.sin(now/800)),'204,202,132',.34+.06*Math.sin(now/1100)); return true; }
/* сухожилията, които държат плочата преди падането; при откъсването се скъсват и отскачат към стената и под плочата */
const FALL_SW=[[.18,0,1],[.72,2,.86],[1.35,1,.95],[1.98,3,1.05],[2.7,2,.9],[3.3,0,1],[3.86,3,.88],[4.52,1,1.04],[5.12,0,.9],[5.75,2,1]];
function fallSinew(f,now){ const e=fallSh('sinew'), w=fallCw(), S=fallAn('fall_snap'); if(!e||(f.on&&!S)) return; const [sw,sh]=FALL_R.sinew; FALL_SW.forEach(([an,v,z],i)=>{ const a=an+.012*Math.sin(now/1500+i*2), c=Math.cos(a), s=Math.sin(a), r0=w*3.72, r1=w*6.5, L=r1-r0, h=w*.92*z;
    if(!S){ const m=(r0+r1)/2, b=1+.02*Math.sin(now/900+i); fallPc(e,[0,v*sh,sw,sh],W/2+c*m,H/2+s*m,L,h*b,a,1); return; } const k=S.k, u=easeO(Math.min(1,k*2.2)), al=k<.45?1:1-(k-.45)/.55, wob=.3*Math.sin(k*19+i)*(1-k), l=L*(1-.42*u);
    fallPc(e,[sw,v*sh,sw,sh],W/2+c*(r1-l/2),H/2+s*(r1-l/2),l,h*(1+.25*u),a+Math.PI+wob,al); fallPc(e,[sw,v*sh,sw,sh],W/2+c*(r0+l/2-L*.1*u),H/2+s*(r0+l/2-L*.1*u),l,h,a-wob,al); }); }
/* разклонението: два хода под плочата — единият сух, на твърди пръстени, през които духа; другият тъмен, мокър и тих */
function fallFork(f,now){ const e=fallSh('fork'), P=fallSh('pipes'); if(!e||!P) return false; const w=fallCw(), cx=W/2, cy=H/2, RS=FALL_RS*w, o=fallAn('fall_open'), k=o?easeO(Math.min(1,o.k*1.7)):1, tr=-f.fork, D=RS*2.34; ctx.save(); ctx.globalAlpha=k; ctx.beginPath(); ctx.arc(cx,cy,RS*1.03,0,7); ctx.clip();
  [[tr,FALL_R.pipe[0],fallPh*2.1,1.5],[f.fork,FALL_R.pipe[1],fallPh*.8,1.4]].forEach(([s,r,ph,z])=>{ ctx.save(); ctx.beginPath(); ctx.rect(s>0?cx:cx-RS*1.05,cy-RS*1.05,RS*1.05,RS*2.1); ctx.clip(); fallZoom(P,r,cx+s*RS*.5,cy,D,D,ph,z,0); ctx.restore(); });
  const z=RS*2.1*(1.3-.3*k)*(1+.006*Math.sin(now/900)); fallPc(e,fallAll(e),cx,cy,z,z,0,1,f.fork<0); ctx.restore(); return true; }
/* каменната арфа: два перваза с опънати струни; трептят, а след удара — силно */
function fallHarp(now){ const e=fallSh('cord'); if(!e) return false; const w=fallCw(), cx=W/2, cy=H/2, RS=FALL_RS*w, o=fallAn('fall_cords'), ms=o?o.k*o.a.dur:9e3, inn=ms<240?1-Math.pow(ms/240,2):0, amp=1.4+Math.max(0,8*(1-(ms-200)/900))*(ms>200&&ms<1100?1:0), C=FALL_R.cord, n=cam.s*DPR<.6?10:22, H0=RS*2, ww=(FALL_RS-2)*w; ctx.save(); ctx.beginPath(); ctx.arc(cx,cy,RS*1.01,0,7); ctx.clip();
  [-1,1].forEach((s,i)=>{ const x0=cx+s*(2*w+ww/2+inn*ww), R=C[i], lw=C[2], st=R[2]-lw, dw=ww*st/R[2], dl=ww*lw/R[2], sx=s<0?R[0]:R[0]+lw, lx=s<0?R[0]+st:R[0], X=x0+s*dl/2, LX=x0-s*dw/2; for(let j=0;j<n;j++){ const y=cy-RS+(j+.5)*H0/n, v=(j+.5)/n*Math.PI, d=amp*(Math.sin(now/37+i*2)*Math.sin(v)+.4*Math.sin(now/23+i)*Math.sin(v*2)); fallPc(e,[sx,R[1]+R[3]*j/n,st,R[3]/n],X+d,y,dw,H0/n+.8,0,.82); } shadowBlob(LX-s*w*.1,cy,dl*1.5,RS*1.05,.42); fallPc(e,[lx,R[1],lw,R[3]],LX,cy,dl,H0,0,1); }); ctx.restore(); return true; }
/* --- мрежата: само в празното и в дупките; по плочата фугите са нарисувани --- */
let fallGp=null; function fallGrid(){ if(!fallHas(fallSlab)) return false; const ms=MS(), cw=fallCw(); let sig=''; fallPlatKeys().forEach(k=>{ sig+=fallCellSt(ms,k)>=2?1:0; }); if(!fallGp||fallGp.sig!==sig){ const p=new Path2D(); for(let c=0;c<FALL_N;c++) for(let r=0;r<FALL_N;r++){ const z=fallZone(ms,c+','+r); if(z==='gap'||z==='hole') p.rect(c*cw,r*cw,cw,cw); } fallGp={sig,p}; }
  ctx.save(); ctx.strokeStyle='rgba(255,232,214,.13)'; ctx.lineWidth=1/cam.s; ctx.stroke(fallGp.p); ctx.restore(); return true; }
/* готова картинка вместо градиент всеки кадър: на устройство без видеокарта градиентът сам струваше колкото всичко останало */
let fallDk=null; function fallDark(){ const R=W*.57, cx=W/2, cy=H/2, F=W*2; if(!fallDk){ const c=fallCv(512,512), g=c.getContext('2d'), q=g.createRadialGradient(256,256,256*.42/.57,256,256,256); q.addColorStop(0,'rgba(10,3,5,0)'); q.addColorStop(1,'rgba(10,3,5,1)'); g.fillStyle=q; g.fillRect(0,0,512,512); fallDk=c; }
  ctx.drawImage(fallDk,cx-R,cy-R,R*2,R*2); ctx.fillStyle='#0a0305'; ctx.fillRect(cx-F,cy-F,F*2,F-R+1); ctx.fillRect(cx-F,cy+R-1,F*2,F-R+1); ctx.fillRect(cx-F,cy-R,F-R+1,R*2); ctx.fillRect(cx+R-1,cy-R,F-R+1,R*2); }
function fallDrawGround(now){ const ms=MS(); if(!ms.fall) return; const f=fallVw(ms.fall), cw=fallCw(), cx=W/2, cy=H/2, RS=FALL_RS*cw, RP=FALL_RP*cw; ctx.save();
  const dt=Math.max(0,Math.min(100,now-(fallLast||now))); fallLast=now; const live=f.on&&!f.done; fallPh+=dt*(live?.00042:.00003); fallWind(live,f.breath); fallWatch(ms,now);
  const br=f.breath===2?1:f.breath===1?-1:0;
  // --- гърлото под плочата ---
  const B=fallBgM(), art=!!B, F=fallSh('fold'), slam=fallAn('fall_slam'), hit=slam?(slam.k<.17?easeO(slam.k/.17):Math.pow(1-(slam.k-.17)/.83,1.6)):0; let g;
  const pit=live&&(f.stage===3||f.stage===5), sq=(pit?.1+.06*Math.sin(now/520):0)+(slam&&!slam.a.o.side?.25*hit:0), RSe=RS*(1-sq);
  if(art){ const ox=7*Math.sin(now/2600), oy=6*Math.sin(now/3300+1); fallZoom(B,fallAll(B),cx+ox,cy+oy,W,H,fallPh*.9,2,.03*Math.sin(now/7000));
    if(F&&live&&f.stage!==4){ /* по-близка гънка, която ни подминава */ const q=fallPh*.31, m=Math.floor(q), p=q-m, D=RS/FALL_R.hole*2*(1.03+1.25*p*p); fallPc(F,fallAll(F),cx,cy,D,D,m*2.4,.8*Math.sin(Math.PI*Math.min(1,p*1.15))); } }
  else { g=ctx.createRadialGradient(cx,cy,0,cx,cy,W*.75); g.addColorStop(0,'#090305'); g.addColorStop(.45,'#3b1418'); g.addColorStop(1,'#14070a'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); }
  if(f.stage>=5&&!fallLake(now,f.done?RS*1.12:RS*.98,f.done?1:.5+.06*Math.sin(now/700),f.done)){ const gl=f.done?.75:.3+.12*Math.sin(now/400); g=ctx.createRadialGradient(cx,cy,0,cx,cy,RS); g.addColorStop(0,'rgba(150,220,90,'+gl+')'); g.addColorStop(1,'rgba(60,110,30,0)'); ctx.fillStyle=g; ctx.fillRect(cx-RS,cy-RS,RS*2,RS*2); }
  if(!art){ ctx.save(); ctx.lineJoin='round'; for(let i=0;i<9;i++){ const p=((fallPh+i/9)%1+1)%1; const r=W*.8*Math.pow(p,1.8); const al=Math.min(1,p*4)*(1-p*.5);
    fallBlobPath(cx,cy,r,i*1.7,.035); ctx.lineWidth=5+34*p; ctx.strokeStyle='rgba(112,44,46,'+(.5*al)+')'; ctx.stroke(); ctx.lineWidth=1.5+5*p; ctx.strokeStyle='rgba(214,140,120,'+(.22*al)+')'; ctx.stroke(); } ctx.restore(); }
  // --- разклонението: две тръби под плочата ---
  if(f.on&&f.stage===4&&!fallFork(f,now)){ const tr=-f.fork; ctx.save(); ctx.beginPath(); ctx.arc(cx,cy,RS,0,7); ctx.clip();
    ctx.fillStyle='rgba(4,9,5,.78)'; ctx.fillRect(f.fork>0?cx:cx-RS,cy-RS,RS,RS*2);
    for(let i=0;i<7;i++){ const a=fallHash(i,7)*Math.PI-Math.PI/2, rr=RS*(.72+.24*fallHash(i,3)); const x=cx+f.fork*Math.cos(a)*rr, y=cy+Math.sin(a)*rr; const tw=.5+.5*Math.sin(now/700+i*2.1); ctx.fillStyle='rgba(120,200,110,'+(.16+.2*tw)+')'; ctx.beginPath(); ctx.ellipse(x,y,5,13,0,0,7); ctx.fill(); }
    const pc=cx+tr*RS*.55; for(let i=0;i<6;i++){ const p=((fallPh*2.2+i/6)%1); ctx.strokeStyle='rgba(222,212,198,'+(.34*(1-p)+.05)+')'; ctx.lineWidth=5+7*p; ctx.beginPath(); ctx.arc(pc,cy,RS*(.2+.75*p),0,7); ctx.stroke(); }
    ctx.fillStyle='#4a1c20'; ctx.fillRect(cx-cw*.55,cy-RS,cw*1.1,RS*2); ctx.fillStyle='rgba(214,140,120,.25)'; ctx.fillRect(cx-cw*.55,cy-RS,5,RS*2); ctx.fillRect(cx+cw*.55-5,cy-RS,5,RS*2);
    ctx.restore(); }
  // --- стената по стария начин, докато гънките не са дошли ---
  if(!F){ if(art&&sq>0){ ctx.save(); ctx.beginPath(); ctx.arc(cx,cy,RS+cw*.3,0,Math.PI*2); ctx.arc(cx,cy,RSe,0,Math.PI*2,true); const rg=ctx.createRadialGradient(cx,cy,RSe,cx,cy,RS+cw*.3); rg.addColorStop(0,'rgba(150,70,66,.95)'); rg.addColorStop(.5,'rgba(96,34,36,.9)'); rg.addColorStop(1,'rgba(70,24,26,0)'); ctx.fillStyle=rg; ctx.fill('evenodd'); ctx.restore(); }
    if(!art){ ctx.save(); ctx.beginPath(); ctx.rect(0,0,W,H); ctx.arc(cx,cy,RSe,0,Math.PI*2,true); ctx.fillStyle='rgba(22,8,11,.78)'; ctx.fill('evenodd'); ctx.beginPath(); ctx.rect(0,0,W,H); ctx.arc(cx,cy,RSe,0,Math.PI*2,true); ctx.clip('evenodd');
      for(let i=0;i<44;i++){ const a=i/44*Math.PI*2+fallHash(i,1)*.1; const p=((fallPh*1.6+fallHash(i,2))%1); const r0=RSe+p*W*.45, r1=r0+30+70*p; ctx.strokeStyle='rgba(150,74,70,'+(.26*(1-p))+')'; ctx.lineWidth=3+5*p; ctx.beginPath(); ctx.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0); ctx.lineTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1); ctx.stroke(); } ctx.restore(); }
    if(!art||sq>0){ ctx.strokeStyle='rgba(190,104,94,.5)'; ctx.lineWidth=9; ctx.beginPath(); ctx.arc(cx,cy,RSe,0,7); ctx.stroke(); ctx.strokeStyle='rgba(0,0,0,.45)'; ctx.lineWidth=16; ctx.beginPath(); ctx.arc(cx,cy,RSe-12,0,7); ctx.stroke(); } }
  if(live) fallFlecks(now); fallSinew(f,now);
  // --- плочата ---
  const keys=fallPlatKeys(), P=plateGeom(M); fallSway(ms,f,dt); const tm=Math.hypot(fallTv.x,fallTv.y), tq=tm+.5*Math.min(1,tm), ux=tm>.01?fallTv.x/tm:0, uy=tm>.01?fallTv.y/tm:0, an=Math.atan2(uy,ux);
  const SL=fallSlabM(ms,now), R0=fallSR(), alive=()=>{ ctx.beginPath(); keys.forEach(k=>{ if(fallCellSt(ms,k)<2){ const [c,r]=keyCR(k); ctx.rect(P.x0+c*P.cw-.5,P.y0+r*P.ch-.5,P.cw+1,P.ch+1); } }); };
  /* накланя се около средата си: слиза към ниската страна и се скъсява по наклона — толкова малко, че фигурите да стоят върху своите плочи. tq: и една стъпка да личи */
  ctx.save(); ctx.translate(cx+ux*cw*.04*tq,cy+uy*cw*.04*tq); ctx.rotate(an); ctx.scale(1-.0145*tq,1); ctx.rotate(-an); ctx.translate(-cx,-cy);
  if(SL){ /* сянката и дебелината ѝ: вижда се отдолу и откъм вдигнатата страна */ const th=cw*.14*tq, ex=-ux*th, ey=6-uy*th, U=R0*FALL_UN, L=Math.max(1,Math.min(5,Math.ceil(th/12))); if(!f.done) ctx.drawImage(SL.under,cx-U+ex,cy-U+cw*.2+ey,U*2,U*2); fallShards(); for(let i=L;i>0;i--) ctx.drawImage(SL.side[L>1?Math.min(2,Math.floor((i-1)*3/L)):2],cx-R0+ex*i/L,cy-R0+ey*i/L,R0*2,R0*2);
    fallPc(SL,fallAll(SL),cx,cy,R0*2,R0*2,0,1); keys.forEach(k=>{ if(fallCellSt(ms,k)===1&&fallCt[k]&&now-fallCt[k]<FALL_GR) fallCrk(ctx,k,easeO((now-fallCt[k])/FALL_GR)); }); }
  else { ctx.save(); alive(); ctx.clip(); ctx.beginPath(); ctx.arc(cx,cy,RP+cw*.08,0,7); ctx.fillStyle='#716c62'; ctx.fill(); ctx.save(); ctx.clip();
    keys.forEach(k=>{ if(fallCellSt(ms,k)>=2) return; const [c,r]=keyCR(k); const h=fallHash(c,r); ctx.fillStyle='rgba('+(h>.5?'255,246,226':'0,0,0')+','+(.03+.1*Math.abs(h-.5))+')'; ctx.fillRect(P.x0+c*P.cw,P.y0+r*P.ch,P.cw,P.ch); ctx.strokeStyle='rgba(20,16,12,.42)'; ctx.lineWidth=2.2; ctx.strokeRect(P.x0+c*P.cw+1,P.y0+r*P.ch+1,P.cw-2,P.ch-2); });
    ctx.restore(); ctx.strokeStyle='rgba(0,0,0,.5)'; ctx.lineWidth=14; ctx.beginPath(); ctx.arc(cx,cy,RP+cw*.08,0,7); ctx.stroke(); ctx.strokeStyle='rgba(255,240,214,.16)'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(cx,cy,RP-cw*.06,0,7); ctx.stroke();
    keys.forEach(k=>{ if(fallCellSt(ms,k)!==1) return; const [c,r]=keyCR(k); const x=P.x0+(c+.5)*P.cw, y=P.y0+(r+.5)*P.ch; ctx.strokeStyle='rgba(12,9,8,.85)'; ctx.lineWidth=3; ctx.lineJoin='round';
      for(let j=0;j<3;j++){ let a=fallHash(c+j*5,r+j*11)*Math.PI*2, px=x, py=y; ctx.beginPath(); ctx.moveTo(px,py); for(let s=0;s<4;s++){ a+=(fallHash(c+s+j*3,r+s*7+j)-.5)*1.5; px+=Math.cos(a)*P.cw*.15; py+=Math.sin(a)*P.cw*.15; ctx.lineTo(px,py); } ctx.stroke(); } }); ctx.restore(); }
  // ръбове на липсващите плочи по стария начин
  if(!SL||!fallSh('edge')) keys.forEach(k=>{ if(fallCellSt(ms,k)<2) return; const [c,r]=keyCR(k); const x=P.x0+c*P.cw, y=P.y0+r*P.ch, th=P.cw*.13;
    if(fallZone(ms,c+','+(r-1))==='plat'){ const lg=ctx.createLinearGradient(0,y,0,y+th); lg.addColorStop(0,'#8d7b6c'); lg.addColorStop(1,'#3a2f29'); ctx.fillStyle=lg; ctx.fillRect(x,y,P.cw,th); }
    if(fallZone(ms,(c-1)+','+r)==='plat'){ const lg=ctx.createLinearGradient(x,0,x+th,0); lg.addColorStop(0,'#7c6c5f'); lg.addColorStop(1,'#33292400'); ctx.fillStyle=lg; ctx.fillRect(x,y,th,P.ch); }
    if(fallZone(ms,(c+1)+','+r)==='plat'){ ctx.fillStyle='rgba(0,0,0,.5)'; ctx.fillRect(x+P.cw-th*.5,y,th*.5,P.ch); }
    if(fallZone(ms,c+','+(r+1))==='plat'){ ctx.fillStyle='rgba(0,0,0,.5)'; ctx.fillRect(x,y+P.ch-th*.5,P.cw,th*.5); } });
  // наклон: вдигнатата страна свети по ръба, ниската тъмнее, камъчетата се търкалят натам
  if(tm>.12){ ctx.save(); alive(); ctx.clip(); ctx.beginPath(); ctx.arc(cx,cy,RP*1.02,0,7); ctx.clip(); ctx.translate(cx,cy); ctx.rotate(an); const R=RP*1.05; ctx.globalAlpha=Math.min(1,Math.pow(tq/(FALL_TMAX+.5),.55)); ctx.drawImage(fallTiltG(),-R,-R,R*2,R*2); const eg=ctx.createLinearGradient(-RP,0,-RP*.2,0); eg.addColorStop(0,'rgba(255,226,198,.7)'); eg.addColorStop(1,'rgba(255,226,198,0)'); ctx.strokeStyle=eg; ctx.lineWidth=cw*.07; ctx.beginPath(); ctx.arc(0,0,RP*.985,Math.PI-1.37,Math.PI+1.37); ctx.stroke(); ctx.restore(); }
  fallPebs(ms,dt,tm);
  // сенки на падащите камъни: силуетът на самия камък, който ще падне; пред него се сипе дребно
  if(live){ const kk=Math.min(1,(Date.now()-(f.rt||0))/7000), RK=fallSh('rock'); (f.rocks||[]).forEach((k,i)=>{ if(fallCellSt(ms,k)>=2) return; const [x,y]=fallXY(k); const pu=.5+.5*Math.sin(now/260+i);
      if(RK){ const j=fallRk(x,y), s=cw*(.5+.74*kk)*(1+.02*pu), a=fallRa(j)+.05*Math.sin(now/900+i), S=fallShade(RK); fallPc(S,[j*256,0,256,256],x,y,s*1.28,s*1.28,a,(.36+.08*pu)*(1-kk)+.12); fallPc(S,[j*256,256,256,256],x,y,s*1.28,s*1.28,a,(.12+.36*kk+.05*pu)*Math.min(1,.4+kk));
        const E=fxT('stone','200,184,174'); if(E&&cam.s*DPR>.45) for(let n=0;n<3;n++){ const q=now/(900-260*kk)+n*.37+i*.21, m=Math.floor(q), p=q-m, a2=fallHash(m+n*5,i+3)*6.283, d=cw*.42*Math.sqrt(fallHash(m,n+i)), z=(1-p)*(1-p), gx=x+Math.cos(a2)*d, gy=y+Math.sin(a2)*d, sz=cw*(.05+.05*fallHash(n,m))*(1+1.6*z); if(p<.8) fxR(E,(m+n*3)%24,gx,gy-cw*.9*z,sz,sz,q*5,Math.min(1,p*4)); else fxR(E,(m+n*3)%24,gx,gy,sz,sz,q*5,(1-p)*5); } }
      else { ctx.fillStyle='rgba(0,0,0,'+(.2+.3*kk+.06*pu)+')'; ctx.beginPath(); ctx.ellipse(x,y,cw*(.2+.26*kk),cw*(.16+.22*kk),.4+i,0,7); ctx.fill(); }
      if(!IS_PLAYER){ ctx.strokeStyle='rgba(255,150,90,.7)'; ctx.lineWidth=2; ctx.setLineDash([6,5]); ctx.strokeRect(x-cw*.44,y-cw*.44,cw*.88,cw*.88); ctx.setLineDash([]); } }); }
  ctx.restore();
  // --- стените, които стигат до плочата: гънката на свиването и двете сливици притискат ръба ѝ ---
  if(F&&sq>0){ const D=RSe/FALL_R.hole*2; ctx.save(); fallPc(F,fallAll(F),cx,cy,D*(1+.012*Math.sin(now/700)),D*(1-.012*Math.sin(now/700)),.05*Math.sin(now/1900),pit?1:Math.min(1,hit*3)); ctx.restore(); }
  if(live&&f.stage===1){ const T=fallSh('tonsil'); if(T){ const ent=slam&&slam.a.o.side?(slam.k<.17?1-Math.pow(slam.k/.17,2):0):0; [-1,1].forEach((s,i)=>{ const R=FALL_R.tonsil[i], h=cw*8.1*(1+.012*Math.sin(now/380+i)+.05*hit), w=h*R[2]/R[3]*(1+.02*Math.sin(now/520+i*2)), tip=cw*(3.72-.3*hit+.05*Math.sin(now/380+i)+2.6*ent), x=cx+s*(tip+w/2); shadowBlob(x-s*w*.06,cy+cw*.12,w*.56,h*.53,.55); fallPc(T,R,x,cy,w,h,.02*Math.sin(now/1300+i),1); }); }
    else { const k=.9+.1*Math.sin(now/380); [-1,1].forEach(s=>{ const lx=cx+s*(RS+cw*.9); const gg=ctx.createRadialGradient(lx-s*cw*1.6,cy-cw*.6,cw*.3,lx,cy,cw*3.6); gg.addColorStop(0,'#a8605c'); gg.addColorStop(.6,'#5c2426'); gg.addColorStop(1,'#2a0e11'); ctx.fillStyle=gg; ctx.beginPath(); ctx.ellipse(lx,cy,cw*3.4*k,cw*3.9,0,0,7); ctx.fill(); ctx.strokeStyle='rgba(0,0,0,.4)'; ctx.lineWidth=6; ctx.stroke(); }); } }
  { const o=fallAn('fall_burst'), e=fallSh('burst'); if(o&&e){ const q=o.k*o.a.dur, i=q<110?0:q<280?1:q<560?2:3, C=FALL_R.burst, D=RP*2.08/C[1]*(.97+.2*easeO(o.k)); fxRing(cx,cy,RP*(1.1+.9*easeO(o.k)),'204,202,132',.6*(1-o.k)); fallPc(e,[(i&1)*C[0],(i>>1)*C[0],C[0],C[0]],cx,cy,D,D,.3,i<3?1:Math.max(0,1-(q-700)/600)); } }
  /* гърлото потъва в мрак към краищата на картата и отвъд тях — без шевове и черни ивици на широк екран */
  fallDark();
  // --- гласните струни: два каменни перваза с опънати струни, между тях процеп ---
  if(live&&f.stage===2&&!fallHarp(now)){ const wob=Math.sin(now/90)*3; [-1,1].forEach(s=>{ ctx.save(); ctx.beginPath(); ctx.arc(cx,cy,RSe,0,7); ctx.clip(); const x0=cx+s*(2*cw+wob); const lg=ctx.createLinearGradient(x0,0,cx+s*RS,0); lg.addColorStop(0,'rgba(236,206,180,.5)'); lg.addColorStop(.12,'rgba(190,130,112,.3)'); lg.addColorStop(1,'rgba(120,56,54,.42)'); ctx.fillStyle=lg; ctx.fillRect(Math.min(x0,cx+s*RS),cy-RS,Math.abs(cx+s*RS-x0),RS*2); ctx.strokeStyle='rgba(255,236,214,.75)'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(x0,cy-RS); ctx.lineTo(x0,cy+RS); ctx.stroke(); ctx.restore(); }); }
  // --- за Водещия: надписи при разклонението ---
  if(!IS_PLAYER&&f.on&&f.stage===4){ ctx.save(); ctx.font='800 '+(cw*.3)+'px Manrope'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineWidth=5; ctx.strokeStyle='rgba(0,0,0,.8)';
    [[f.fork,'хранопровод ✓','#9ad06a'],[-f.fork,'трахея ✗','#ff9a7a']].forEach(a=>{ const x=cx+a[0]*(RP+cw), y=cy-RS-cw*.45; ctx.strokeText(a[1],x,y); ctx.fillStyle=a[2]; ctx.fillText(a[1],x,y); }); ctx.restore(); }
  ctx.restore(); }
/* сянката на камъка: силуетът му, размит (горе) и почти остър (долу) */
let fallShd=null; function fallShade(e){ if(fallShd) return fallShd; const c=fallCv(1024,512), g=c.getContext('2d'); for(let i=0;i<4;i++) [20,5].forEach((b,j)=>{ g.save(); g.beginPath(); g.rect(i*256,j*256,256,256); g.clip(); g.shadowColor='rgba(14,6,6,1)'; g.shadowOffsetX=4096; g.shadowBlur=b; g.drawImage(e.m[0],i*200,0,200,200,i*256+28-4096,j*256+28,200,200); g.restore(); }); return fallShd=fallMips({m:[]},c,1024,512); }

/* --- трите слузи --- */
/* колко се е надигнала след появата си: 0 … 1, с леко подскачане */
function fallGrow(t,now){ if(!fallSeen){ fallSeen={}; MS().tokens.forEach(q=>{ fallSeen[q.id]=-1e9; }); } const a=fallSeen[t.id]==null?(fallSeen[t.id]=now):fallSeen[t.id], k=(now-a)/520; return k>=1?1:k<=0?.02:1-Math.pow(1-k,3)*Math.cos(k*5.2); }
function fallCubeUp(t,P,now,g){ const e=fallSh('cube'), B=fallSh('bones'); if(!e) return false; const w=fallCw(), q=Math.sin(now/500+t.x), mv=Math.min(1,Math.hypot(t.x-P.x,t.y-P.y)/w), s=w*2.02*g, sx=s*(1+.022*q+.05*mv*Math.sin(now/90)), sy=s*(1-.022*q-.05*mv*Math.sin(now/90)), R=FALL_R.cube; const f=.5+.5*Math.sin(now/1900+t.y);
  shadowBlob(P.x+w*.07,P.y+w*.14,s*.66,s*.64,.62); fallPc(e,R[0],P.x,P.y,sx,sy,0,.9);
  if(B&&g>.6) FALL_BN.forEach(([i,x,y,z,a],j)=>{ const u=now/2600+j*1.7+t.x; fallPc(B,[(i&3)*120,(i>>2)*120,120,120],P.x+sx*(x+.035*Math.sin(u)),P.y+sy*(y+.035*Math.cos(u*.83)),s*z,s*z,a+.22*Math.sin(u*.61),.86); });
  fallPc(e,R[1],P.x,P.y,sx,sy,0,.26+.4*f); return true; }
const FALL_BN=[[0,.27,-.22,.27,.2],[2,-.25,.2,.36,.3],[3,.2,.24,.25,-.5],[1,-.24,-.24,.22,.9],[6,.02,.33,.15,0],[5,-.03,-.33,.17,1.4],[4,.34,.05,.16,-.8]];
/* пипало: рисувано на къси парчета, всяко завърта следващото */
function fallTent(e,r,x,y,a,L,now,ph,n,al){ const h=L*r[3]/r[2], l=L/n; for(let i=0;i<n;i++){ a+=(.1+.2*i/n)*Math.sin(now/430+ph-i*.75)*(7/n); const c=Math.cos(a), s=Math.sin(a); fallPc(e,[r[0]+r[2]*i/n,r[1],r[2]/n,r[3]],x+c*l/2,y+s*l/2,l*1.07,h,a,al); x+=c*l; y+=s*l; } }
function fallBub(t,P,now,g){ const e=fallSh('bub'), T=fallSh('tent'); if(!e||!T) return false; const w=fallCw(), far=cam.s*DPR<.6, bob=Math.sin(now/600+t.x)*w*.06, x=P.x, y=P.y+bob, q=Math.sin(now/450+t.y), s=w*1.36*g, ro=Math.sin(now/1700+t.x)*.25; if(fallOnPlat(MS(),t)) shadowBlob(x+w*.12,P.y+w*.34,s*.5,s*.34,.5);
  for(let i=0;i<8;i++){ const a=ro+i*.7854, R=FALL_R.tent[i%6]; fallTent(T,R,x+Math.cos(a)*s*.455,y+Math.sin(a)*s*.455,a,w*(.66+.12*((i*5)%3))*g,now,i*1.9+t.x,far?4:8,.95); }
  const f=.5+.5*Math.sin(now/1500+t.x); fallPc(e,FALL_R.bub[0],x,y,s*(1+.03*q),s*(1-.03*q),ro,.92); fallPc(e,FALL_R.bub[1],x,y,s*(1+.03*q),s*(1-.03*q),ro,.62*f); return true; }
function fallEat(t,P,now,g){ const e=fallSh('eat'); if(!e) return false; const w=fallCw(), on=fallOnPlat(MS(),t), s=w*1.8*g*(1+.022*Math.sin(now/420+t.y)), u=now/2600+t.x, i=Math.floor(u)&3, f=u-Math.floor(u), j=(i+1)&3, C=k=>[(k&1)*300,(k>>1)*300,300,300], ro=Math.sin(now/2300+t.x)*.14;
  if(on){ const R=fallSh('rot'), [c,r]=keyCR(tokCell(t)||'0,0'), v=Math.min(3,1+(fallCellSt(MS(),c+','+r)?1:0)+((c+r)&1)); if(R&&Math.hypot(t.x-P.x,t.y-P.y)<w*.4) fallPc(R,[(v&1)*220,(v>>1)*220,220,220],t.x,t.y,w*1.95*g,w*1.95*g,(c*3+r)*.7,.88);
    if(Math.random()<.07&&parts.length<900){ const a=rnd(0,6.283); steam(P.x+Math.cos(a)*w*.66,P.y+Math.sin(a)*w*.6,1,{spr:'vapor',r0:4,r1:9,a:.2,vz0:.25,vz1:.6,l0:40,l1:80}); } }
  else blit(SPR.vapor,P.x,P.y,s*.74,.2+.03*Math.sin(now/800));   /* върху тъмното празно черната слуз се губи: бледо сияние я отделя от фона */
  shadowBlob(P.x+w*.03,P.y+w*.07,s*.5,s*.48,on?.5:0); const a=f<.5?i:j, b=f<.5?j:i, al=f<.5?2*f:2-2*f; fallPc(e,C(a),P.x,P.y,s,s,ro,1); fallPc(e,C(b),P.x,P.y,s,s,ro,al*al*(3-2*al));
  if(cam.s*DPR>.45) for(let n=0;n<6;n++){ const q=now/(700+n*130)+n*.31, m=Math.floor(q), p=q-m, h=fallHash(m,n+4)*6.283; blit(fxBub('176,186,92'),P.x+Math.cos(h)*s*.4,P.y+Math.sin(h)*s*.38,1.4+4.4*p,Math.min(1,p*5)*Math.min(1,(1-p)*6)*.9); } return true; }

function fallDrawUnder(now){ const ms=MS(); if(!ms.fall) return; const f=fallVw(ms.fall), cw=fallCw(); fallBreath(f,now);
  ms.tokens.forEach(t=>{ if(t.hidden&&IS_PLAYER) return; const k=tokCell(t), z=fallZone(ms,k), P=dispPos(t);
    if(f.on&&(z==='gap'||z==='hole')&&t.fk!=='bub'){ const e=fallSh('swirl'); if(e){ if(!f.done&&(z==='hole'||Math.hypot(P.x-W/2,P.y-H/2)>FALL_RP*cw)){ const i=fallHash(t.id.length*7+t.id.charCodeAt(t.id.length-1),3)*4&3, s=cw*(t.fk==='cube'?2.9:1.72); fallPc(e,[(i&1)*300,(i>>1)*300,300,300],P.x,P.y,s,s,now/620,.6); fallPc(e,[((i+1)&1)*300,((i+1)>>1&1)*300,300,300],P.x,P.y,s*1.2,s*1.2,now/980+2,.38); } }
      else { ctx.save(); ctx.translate(t.x,t.y); ctx.rotate(now/400); ctx.strokeStyle='rgba(200,224,255,.6)'; ctx.lineWidth=3; ctx.setLineDash([10,9]); ctx.beginPath(); ctx.arc(0,0,cw*.52,0,7); ctx.stroke(); ctx.restore(); } }
    if(!t.fk) return; const g=fallGrow(t,now);
    if(t.hp!=null&&t.hp<=0){ const G=fallTint('goo',FALL_GOO[t.fk]||FALL_GOO.cube); if(G){ /* разтича се: от нея остава локва */ const s=cw*(t.fk==='cube'?2.5:1.9); fallPc(G,[0,240,240,240],P.x,P.y,s,s*.94,t.x,.9); return; } }
    if(t.fk==='cube'&&fallCubeUp(t,P,now,g)) return; if(t.fk==='bub'&&fallBub(t,P,now,g)) return; if(t.fk==='eat'&&fallEat(t,P,now,g)) return;
    /* по стария начин, докато листовете не са дошли */
    if(t.fk==='cube'&&fallHas(fallSpr.cube)){ const s=cw*(2.2+.05*Math.sin(now/500+t.x)); ctx.save(); ctx.translate(t.x,t.y); ctx.fillStyle='rgba(0,0,0,.4)'; ctx.fillRect(-s*.42+8,-s*.42+10,s*.84,s*.84); const q=s*.445; ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(-q,-q,q*2,q*2,q*.16); else ctx.rect(-q,-q,q*2,q*2); ctx.clip(); ctx.globalAlpha=.84; ctx.drawImage(fallSpr.cube,-s/2,-s/2,s,s); ctx.restore(); }
    else if(t.fk==='cube'){ const s=cw*(1.86+.05*Math.sin(now/500+t.x)); ctx.save(); ctx.translate(t.x,t.y); ctx.fillStyle='rgba(0,0,0,.35)'; ctx.fillRect(-s/2+8,-s/2+10,s,s); const g=ctx.createLinearGradient(-s/2,-s/2,s/2,s/2); g.addColorStop(0,'rgba(150,240,205,.5)'); g.addColorStop(1,'rgba(40,130,105,.55)'); ctx.fillStyle=g; ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(-s/2,-s/2,s,s,s*.12); else ctx.rect(-s/2,-s/2,s,s); ctx.fill(); ctx.strokeStyle='rgba(200,255,235,.55)'; ctx.lineWidth=4; ctx.stroke(); ctx.restore(); }
    if(t.fk==='eat'&&fallHas(fallSpr.eat)){ const s=cw*(1.55+.05*Math.sin(now/420+t.y)); ctx.save(); ctx.translate(t.x,t.y);
      if(!fallOnPlat(MS(),t)){ const gg=ctx.createRadialGradient(0,0,s*.12,0,0,s*.62); gg.addColorStop(0,'rgba(196,206,150,.55)'); gg.addColorStop(1,'rgba(150,170,90,0)'); ctx.fillStyle=gg; ctx.fillRect(-s*.62,-s*.62,s*1.24,s*1.24); }
      ctx.rotate(Math.sin(now/2300+t.x)*.2); ctx.globalCompositeOperation='multiply'; ctx.drawImage(fallSpr.eat,-s/2,-s/2,s,s); ctx.restore(); }
    else if(t.fk==='eat'){ ctx.save(); ctx.fillStyle='rgba(14,16,10,.82)'; fallBlobPath(t.x,t.y,cw*(.62+.04*Math.sin(now/300+t.y)),now/900+t.x,.07); ctx.fill(); ctx.strokeStyle='rgba(150,190,70,.5)'; ctx.lineWidth=3; ctx.stroke();
      for(let i=0;i<5;i++){ const p=((now/900+fallHash(i,Math.round(t.x)))%1), a=fallHash(i,3)*7; ctx.fillStyle='rgba(180,220,90,'+(.5*(1-p))+')'; ctx.beginPath(); ctx.arc(t.x+Math.cos(a)*cw*.4,t.y+Math.sin(a)*cw*.4,2+5*p,0,7); ctx.fill(); } ctx.restore(); }
  }); }
/* дъхът: струи въздух в празното — навътре при вдишване, навън при издишване; при разклонението духа само от трахеята. Без събитията въздухът просто профучава нагоре, все еднакво. */
function fallBreath(f,now){ const e=fallSh('wind'); if(!e||!f.on||f.done) return; const out=f.breath!==1, cw=fallCw(), far=cam.s*DPR<.6, w=fallTint('wind',out?'250,232,214':'176,150,150'); for(let i=0,n=far?22:40;i<n;i++){ const q=now/((out?900:1350)*(.8+.5*fallHash(i,25)))+fallHash(i,22), m=Math.floor(q), p=q-m, a=fallHash(i,m*3+21)*6.283; if(f.stage===4&&Math.cos(a)*(-f.fork)<.15) continue; const u=out?p*(.6+.4*p):1-p*(.6+.4*p), r=cw*(FALL_RP+.35+u*3.3), L=cw*(1.5+1.7*fallHash(i,23))*(.7+.6*u), x=W/2+Math.cos(a)*r, y=H/2+Math.sin(a)*r; if(fxOff(x,y,L)) continue; fallStreak(w,(i*3+m)%10,x,y,L,out?a:a+Math.PI,(!f.breath?.42:out?.62:.5)*Math.sin(p*Math.PI)); } }

function fallDrawOver(now){ const ms=MS(); if(!ms.fall) return; const f=fallVw(ms.fall), cw=fallCw(), cx=W/2, cy=H/2, RS=FALL_RS*cw, RP=FALL_RP*cw;
  ms.tokens.forEach(t=>{ if(t.hidden&&IS_PLAYER) return; const dead=t.hp!=null&&t.hp<=0;
    if(t.fk==='cube'&&fallSh('cube')){ if(dead) return; /* желето минава и пред погълнатия, но едва: фигурата и името се четат */ const P=dispPos(t), s=cw*2.02*fallGrow(t,now); fallPc(fallSh('cube'),FALL_R.cube[1],P.x,P.y,s,s,0,.2); return; }
    if(t.fk==='bub'&&fallSh('bub')&&fallSh('tent')) return;
    if(t.fk==='cube'&&fallHas(fallSpr.cube)){ const s=cw*2.2; ctx.save(); ctx.translate(t.x,t.y); ctx.globalCompositeOperation='screen'; ctx.globalAlpha=.3; ctx.drawImage(fallSpr.cube,-s/2,-s/2,s,s); ctx.restore(); }
    else if(t.fk==='cube'){ const s=cw*1.86; ctx.save(); ctx.translate(t.x,t.y); ctx.globalCompositeOperation='lighter'; const g=ctx.createLinearGradient(-s/2,-s/2,s/2,s/2); g.addColorStop(0,'rgba(190,255,230,.2)'); g.addColorStop(.5,'rgba(120,220,190,.05)'); g.addColorStop(1,'rgba(60,160,130,.14)'); ctx.fillStyle=g; ctx.fillRect(-s/2,-s/2,s,s); ctx.restore(); }
    if(t.fk==='bub'&&fallHas(fallSpr.bub)){ const bob=Math.sin(now/600+t.x)*cw*.06, s=cw*(1.95+.06*Math.sin(now/450+t.y)); ctx.save(); ctx.translate(t.x,t.y+bob); ctx.rotate(Math.sin(now/1700+t.x)*.25); ctx.globalCompositeOperation='screen'; ctx.drawImage(fallSpr.bub,-s/2,-s/2,s,s); ctx.restore(); }
    else if(t.fk==='bub'){ const bob=Math.sin(now/600+t.x)*cw*.05, r=cw*.6; ctx.save(); ctx.translate(t.x,t.y+bob); const g=ctx.createRadialGradient(-r*.3,-r*.35,r*.1,0,0,r); g.addColorStop(0,'rgba(255,225,238,.5)'); g.addColorStop(.7,'rgba(226,140,176,.28)'); g.addColorStop(1,'rgba(150,70,110,.45)'); ctx.fillStyle=g; fallBlobPath(0,0,r,now/700+t.y,.05); ctx.fill();
      ctx.strokeStyle='rgba(226,150,180,.5)'; ctx.lineWidth=3; for(let i=0;i<4;i++){ const a=1+i*.42+Math.sin(now/500+i)*.15; ctx.beginPath(); ctx.moveTo(Math.cos(a)*r*.7,Math.sin(a)*r*.7); ctx.quadraticCurveTo(Math.cos(a)*r*1.3+Math.sin(now/300+i)*6,Math.sin(a)*r*1.3,Math.cos(a)*r*1.5,Math.sin(a)*r*1.7); ctx.stroke(); } ctx.restore(); } });
  // дъхът по стария начин, докато листът му не е дошъл
  if(!fallSh('wind')&&f.on&&!f.done&&f.breath){ const out=f.breath===2; ctx.save(); ctx.lineCap='round';
    for(let i=0;i<46;i++){ const a=fallHash(i,21)*Math.PI*2; if(f.stage===4&&Math.cos(a)*(-f.fork)<.15) continue; let p=((now/(out?900:1300)+fallHash(i,22))%1); if(!out) p=1-p; const r=RP+cw*.15+p*(RS-RP+cw*1.4), len=cw*(.25+.5*fallHash(i,23));
      ctx.strokeStyle=(out?'rgba(214,232,255,':'rgba(120,140,180,')+(.34*Math.sin(p*Math.PI))+')'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r); ctx.lineTo(cx+Math.cos(a)*(r+len),cy+Math.sin(a)*(r+len)); ctx.stroke(); }
    ctx.restore(); } }

/* светъл пояс само по стените: наготово, защото всяко петно светлина е цял градиент */
let fallHl=null; function fallHalo(){ if(fallHl) return fallHl; const c=fallCv(256,256), g=c.getContext('2d'), q=g.createRadialGradient(128,128,0,128,128,128); [[.24,0],[.4,.2],[.56,.46],[.7,.42],[.86,.16],[1,0]].forEach(p=>q.addColorStop(p[0],'rgba(206,132,112,'+p[1]+')')); g.fillStyle=q; g.fillRect(0,0,256,256); return fallHl=c; }
function fallLights(now,cw){ const f=MS().fall&&fallVw(MS().fall); lightPool(W/2,H/2,FALL_RS*cw*1.6,'214,150,130',.62); if(fallSh('fold')){ const R=cw*11.4; lmx.globalAlpha=.9+.1*Math.sin(now/900); lmx.drawImage(fallHalo(),W/2-R,H/2-R,R*2,R*2); lmx.globalAlpha=1; } if(f&&f.stage>=5) lightPool(W/2,H/2,FALL_RS*cw*1.2,'150,220,90',f.done?.7:.3); }

/* ---------- Панел на Водещия ---------- */
function fallPanel(){ const ms=MS(), f=ms.fall; if(!f) return ''; const st=FALL_ST[f.stage], ev=f.ev, live=f.on&&!f.done; const broken=fallPlatKeys().filter(k=>fallCellSt(ms,k)>=2).length, cracked=fallPlatKeys().filter(k=>fallCellSt(ms,k)===1).length;
  const off=ms.tokens.filter(t=>t.fk!=='bub'&&fallFree(ms,t));
  let h='<div class="card"><div class="zhead"><div class="ticon">🍖</div><div class="tname">Хапката — '+(f.on?(f.done?'на дъното':ev?'етап '+f.stage+' от '+(FALL_ST.length-1):'пада'):'преди падането')+'</div></div>';
  /* главният бутон стои винаги на едно място, веднага под заглавието */
  if(!f.on) h+='<div class="row"><button class="btn" onclick="fallStart()">🍖 Започни падането</button></div>';
  else if(!f.done) h+='<div class="row"><button class="btn" onclick="nextRound()">▶ Следващ рунд</button></div>';
  /* наклонът сега и следващият тласък: виждат се само тук */
  if(live) h+='<p>Наклон: <b>'+fallTiltTxt(fallTilt(ms))+'</b>.</p><p>Следващият рунд бута плочата <b>'+fallDirName(FALL_D8[f.next])+'</b>. Ако никой не мръдне: '+fallTiltTxt(fallTilt(ms,f.next))+'.</p>';
  if(ev||f.done) h+='<p><b>'+esc(st.n)+'.</b> '+esc(st.dm)+'</p>';
  if(f.done) h+='<p><b>Плочата е на дъното.</b> Падането свърши; оттук групата продължава към Везната.</p>';
  if(live&&ev){ const rk=(f.rocks||[]).length;
    const nx=f.stage===4?'проверката на тежестта. Ако към хранопровода е под '+FALL_FW+' — <b>Кашлицата</b> (Издръжливост 14, 3d8 за всички) и обратно при Сливиците. Ако стига: '+FALL_NX[5]:FALL_NX[Math.min(FALL_NX.length-1,f.stage+1)];
    h+='<p><b>Следва:</b> '+(rk?'сенките падат (Ловкост 14, 3d6 за който е под тях); ':'')+nx+' '+(f.breath===1?'После издишване: Сила 12 за всеки на ръба.':'После вдишване.')+'</p>'; }
  if(f.on) h+='<p class="muted">'+(ev?'Дъх: <b>'+(f.breath===2?'издишване':'вдишване')+'</b> · ':'')+'Пукнати плочи: '+cracked+' · Липсват: '+broken+'</p>';
  if(f.on&&off.length) h+='<p>В празното: <b>'+fallNames(off)+'</b> — половин скорост, атаките са с неизгодна позиция.</p>';
  if(live&&ev&&f.stage===4) h+='<p>Хранопроводът е <b>'+(f.fork>0?'вдясно':'вляво')+'</b> (тъмната, мокра, тиха тръба). От трахеята духа. Гледа се само тежестта, без тласъка: нужни са поне '+FALL_FW+' към хранопровода; сега: <b>'+fallNum(fallWeight(ms).x*f.fork)+'</b>.'+(f.coughs?' Кашляния дотук: '+f.coughs+'.':'')+'</p><div class="row"><button class="btn sm'+(f.forkOk?' on':'')+'" onclick="fallForkPass()">'+(f.forkOk?'✓ Ще мине без проверка':'Мини без проверка')+'</button></div>';
  h+='<div class="row">'+Object.keys(FALL_MOB).map(k=>'<button class="btn sm" title="'+FALL_MOB[k].stat+', '+FALL_MOB[k].hp+' ТЖ" onclick="fallSpawn(\''+k+'\')">'+FALL_MOB[k].icon+' '+FALL_MOB[k].name+'</button>').join('')+'</div>';
  if(!f.done) h+='<div class="row"><button class="btn sm'+(ev?' on':'')+'" title="Сливиците, Гласните струни, Свиването, Разклонението, дъхът и падащите камъни" onclick="fallEvents()">'+(ev?'✓ ':'')+'Събития на гърлото</button>'+(live&&!ev?'<button class="btn sm" onclick="fallBottomAsk()">💥 Дъното</button>':'')+'</div>';
  h+='<div class="row">'+(ev?'<button class="btn sm" onclick="fallStage(-1)">◀ Етап</button><button class="btn sm" onclick="fallStage(1)">Етап ▶</button>':'')+'<button class="btn sm" onclick="fallResetAsk()">↺ Отначало</button></div>';
  h+='<p class="muted"><b>Наклонът.</b> Всеки нов рунд гърлото бута плочата с 1 стъпка в нова посока. Тежестта я накланя още: всяка фигура дава по 1 за всяка клетка между нея и средата (Гълтачът — по 3) и всеки '+FALL_TW+' са още една стъпка към нея. Най-много '+FALL_TMAX+' стъпки.</p>';
  h+='<p class="muted"><b>Плъзгането.</b> Всичко върху плочата се плъзга към ниския край, по 5 фута на стъпка. Сила или Ловкост 12, а при 2 и повече стъпки 14: успехът е 5 фута по-малко. Заета клетка спира този зад нея. Който мине ръба, продължава в празното.</p>';
  h+='<p class="muted">Alt + клик върху плоча: здрава → пукната → липсва.</p>';
  h+='<p class="muted"><b>Гълтач</b> — Gelatinous Cube: поглъща и се хлъзга с плячката си (героят в неговата клетка). <b>Мехур</b> — Ochre Jelly с летене: хваща с пипало и дърпа в празното. <b>Разяждач</b> — Black Pudding: всеки рунд пука плочата под себе си.</p></div>';
  return h; }

function fallFresh(ms){ if(!ms.fall) ms.fall={on:false,done:false,stage:0,breath:0,cells:{},rocks:[],rt:0,fork:Math.random()<.5?-1:1,coughs:0,forkOk:false}; const f=ms.fall; if(!f.cells) f.cells={}; if(!f.rocks) f.rocks=[];
  /* наклонът дойде по-късно: в стара записана стая тези полета ги няма. dir — тласъкът сега (-1 няма), next — следващият, ev — събитията на гърлото */
  if(!(f.dir>=-1&&f.dir<8)) f.dir=-1; if(!(f.next>=0&&f.next<8)) f.next=fallNext(f.dir); f.ev=!!f.ev; }

/* ---------- Регистриране ---------- */
registerMap({
  id:'fall', kind:'battle', order:40,
  tab:'Гърлото',
  title:'Хапката', kicker:'Карта II · Гърлото', sub:'Думата беше изречена.<br>Гърлото приема.',
  img:'assets/fall_map.jpg', video:null, vfit:'cover',
  W:1536, H:1536, gridPx:96, grid:true,
  plates:{x0:0,x1:1,y0:0,y1:1,cols:FALL_N,none:true},
  lights:[], amb:[120,96,100], covers:[], eyes:null, glow:null,
  start:i=>[(6.5+(i%4))/FALL_N, (7.5+Math.floor(i/4))/FALL_N],
  zones:[{id:'fa1',n:1,name:'Хапката',poly:[[0,0],[1,0],[1,1],[0,1]],
    read:'Подът под вас се откъсва. Надолу няма дъно — само топъл, влажен дъх, който идва и си отива.',
    dm:'Плочата пада, докато решиш, че стига дъното. Всеки рунд гърлото я бута в нова посока, тежестта на всички върху нея я накланя още и всичко се плъзга към ниската страна. Никой не казва на играчите за наклона — виждат го по плочата. Който падне от нея, пада редом в празното: половин скорост, неизгодна позиция при атака. Сливиците, Гласните струни, Свиването, Разклонението, дъхът и камъните се пускат със „Събития на гърлото“.'}],
  traps:[],
  hooks:{
    fresh:fallFresh,
    enter(){ fallLast=0; fallTv={x:0,y:0}; fallTs={x:0,y:0}; fallLook(); }, leave(){ fallWind(false,0); }, arrived(){ if(!IS_PLAYER) buildTraps(); },
    drawGround:fallDrawGround, grid:fallGrid, drawUnder:fallDrawUnder, drawOver:fallDrawOver, lights:fallLights,
    panel:fallPanel, round:fallRound,
    /* „Токени“: числата и правилата на слузите, не на Каменния поклонник */
    tokenInfo(t){ const m=FALL_MOB[t.fk]; return m?'<b>'+m.stat+'</b> · '+m.info:null; },
    tokenDown(t){ return FALL_MOB[t.fk]?esc(t.name)+' се разтича. Вече не тежи на плочата; изчезва в началото на следващия рунд.':undefined; },
    mobs(){ return '<div class="row">'+Object.keys(FALL_MOB).map(k=>'<button class="btn sm" onclick="fallSpawn(\''+k+'\')">'+FALL_MOB[k].icon+' + '+FALL_MOB[k].name+'</button>').join('')+'</div>'
      +'<div class="card" style="margin-top:12px">'+Object.keys(FALL_MOB).map(k=>'<p><b>'+FALL_MOB[k].icon+' '+FALL_MOB[k].name+'</b> — '+FALL_MOB[k].stat+', '+FALL_MOB[k].hp+' ТЖ. '+FALL_MOB[k].info+' <span class="muted">'+FALL_MOB[k].rule+'</span></p>').join('')+'</div>'; },
    click(x,y,e){ if(IS_PLAYER||!e||!e.altKey) return false; const k=plateAt(M,x,y); if(!k||fallD(k)>FALL_RK) return false; fallCellCycle(k); return true; }
  },
  pend:FALL_PEND
});
