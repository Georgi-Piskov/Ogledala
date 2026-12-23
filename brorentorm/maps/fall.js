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

/* Наклон: сборът от тежестите по разстояние от средата, в „клетки“. Над 1 плочата хлъзга. */
function fallTilt(ms){ let x=0,y=0; fallToks(ms).forEach(t=>{ const k=tokCell(t); if(fallZone(ms,k)!=='plat') return; const o=fallOff(k), w=t.fw||1; x+=w*o[0]; y+=w*o[1]; }); x/=8; y/=8; return {x,y,m:Math.hypot(x,y)}; }
function fallDir8(v){ const a=Math.atan2(v.y,v.x); return [Math.round(Math.cos(a)),Math.round(Math.sin(a))]; }
function fallDirName(d){ return ({'1,0':'надясно','-1,0':'наляво','0,1':'надолу','0,-1':'нагоре','1,1':'надолу и надясно','-1,1':'надолу и наляво','1,-1':'нагоре и надясно','-1,-1':'нагоре и наляво'})[d[0]+','+d[1]]||''; }

/* Мести пулче по клетки в посока, докато има свободно място и не опре в стената. Връща записа за анимацията. */
function fallShove(ms,t,dx,dy,n){ const x0=t.x,y0=t.y; let k=tokCell(t); if(!k) return null; let [c,r]=keyCR(k);
  for(let i=0;i<n;i++){ const nk=(c+dx)+','+(r+dy); if(fallZone(ms,nk)==='wall'||occupiedBy(nk,t)) break; c+=dx; r+=dy; }
  const nk=c+','+r; if(nk===k) return null; moveTokTo(t,nk); return {id:t.id,x0,y0}; }

/* Пукнатина или откъсване на плоча */
function fallCrack(ms,key,notes,hard){ const f=ms.fall; if(fallD(key)>FALL_RK) return; const st=fallCellSt(ms,key); if(st>=2) return;
  const nst=hard?2:st+1; f.cells[key]=nst; const [x,y]=fallXY(key);
  if(nst>=2){ pushFx('fall_break',x,y,{}); const on=fallToks(ms).filter(t=>tokCell(t)===key); if(notes) notes.push('Плоча се откъсна'+(on.length?' под '+fallNames(on)+' — вече пада свободно':'')+'.'); }
  else pushFx('fall_chip',x,y,{}); }

/* ---------- Управление от Водещия ---------- */
function fallStart(){ if(IS_PLAYER) return; const f=MS().fall; if(f.on&&!f.done) return; Object.assign(f,{on:true,done:false,stage:0,breath:1,rocks:[],rt:0,coughs:0});
  pushFx('fall_start',W/2,H/2,{}); speak('Хапката слиза. Ние преглъщаме.'); log('🍖 <b>Плочата се откъсва.</b> Падането започва.','warn'); save(true); buildTraps(); }
function fallReset(){ if(IS_PLAYER) return; const ms=MS(); ms.fall=null; fallFresh(ms); ms.round=0; ms.trails={}; ms.pend=(ms.pend||[]).filter(p=>!/^fall_/.test(p.kind));
  ms.tokens=ms.tokens.filter(t=>!t.fk); ms.tokens.filter(t=>t.type==='pc').forEach((t,i)=>{ const p=M.start(i); const k=plateAt(M,p[0]*W,p[1]*H); if(k) moveTokTo(t,k); if(t.cond) delete t.cond.prone; });
  buildTokens(); log('Гърлото е върнато в началото: плочата е цяла, слузите ги няма, героите са в средата.'); save(true); buildTraps(); buildSave(); }
function fallStage(d){ if(IS_PLAYER) return; const f=MS().fall; f.stage=Math.max(0,Math.min(FALL_ST.length-1,f.stage+d)); f.done=false; log('Етап: '+FALL_ST[f.stage].n+' (сменен на ръка).'); save(true); buildTraps(); }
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
function fallRound(ms,notes){ const f=ms.fall; if(!f||!f.on||f.done) return; const cx=W/2, cy=H/2;
  // 0. Убитите слузи се разтичат
  const dead=ms.tokens.filter(t=>t.fk&&t.hp!=null&&t.hp<=0); if(dead.length){ ms.tokens=ms.tokens.filter(t=>!dead.includes(t)); notes.push(fallNames(dead)+' се разтича и изчезва.'); buildTokens(); }
  // 1. Камъните, които хвърляха сянка, падат
  (f.rocks||[]).forEach(key=>{ if(fallD(key)>FALL_RK||fallCellSt(ms,key)>=2) return; const [x,y]=fallXY(key); const tg=fallToks(ms).filter(t=>tokCell(t)===key);
    pushFx('fall_rock',x,y,{}); fallCrack(ms,key,notes); if(tg.length) newPend('fall_rock',tg,{x,y,key,dc:14,dexpr:'3d6',dmg:roll('3d6')}); });
  f.rocks=[];
  // 2. Разяждачите ядат плочата под себе си
  fallToks(ms).filter(t=>t.fk==='eat').forEach(t=>{ const k=tokCell(t); if(fallZone(ms,k)==='plat'){ fallCrack(ms,k,notes); notes.push(esc(t.name)+' разяжда плочата под себе си.'); } });
  // 3. Разклонението се решава, преди да продължим надолу
  if(f.stage===4){ const tl=fallTilt(ms); const ok=f.forkOk||tl.x*f.fork>=1; f.forkOk=false;
    if(!ok){ f.coughs=(f.coughs||0)+1; f.stage=1; f.breath=2; const all=fallAlive(ms);
      pushFx('fall_cough',cx,cy,{}); speak('Хапката тръгна накриво.'); notes.push('<b>Грешната тръба.</b> Богът се закашля и изстрелва плочата нагоре — обратно при Сливиците.');
      newPend('fall_cough',all,{x:cx,y:cy,dc:14,dexpr:'3d8',dmg:roll('3d8')}); fallNewRocks(ms); return; }
    notes.push('Плочата се плъзга в <b>хранопровода</b>.'); }
  // 4. Следващият пръстен на гърлото
  f.stage=Math.min(FALL_ST.length-1,f.stage+1); notes.push('Гърлото: <b>'+FALL_ST[f.stage].n+'</b>.'); fallEnter(ms,f.stage,notes);
  if(f.done) return;
  // 5. Дъхът се обръща
  f.breath=f.breath===1?2:1;
  if(f.breath===2){ const edge=fallToks(ms).filter(t=>{ const k=tokCell(t); if(fallZone(ms,k)!=='plat') return false; const [c,r]=keyCR(k); return [[1,0],[-1,0],[0,1],[0,-1]].some(d=>fallZone(ms,(c+d[0])+','+(r+d[1]))!=='plat'); });
    notes.push('<b>Издишване.</b> Тласък нагоре: падналите в празното стъпват обратно на ръба с половината си движение.');
    pushFx('fall_gust',cx,cy,{out:1}); if(edge.length) newPend('fall_gust',edge,{x:cx,y:cy,dc:12}); }
  else { notes.push('<b>Вдишване.</b> Тегли надолу: стрелбата е с неизгодна позиция, летящите кацат в края на хода си или падат, скоковете са двойни.'); pushFx('fall_gust',cx,cy,{out:0}); }
  // 6. Плочата се хлъзга натам, накъдето тежи
  const tl=fallTilt(ms); if(tl.m>=1){ const d=fallDir8(tl), n=tl.m>=2.2?2:1; const on=fallToks(ms).filter(t=>fallOnPlat(ms,t));
    notes.push('Плочата се накланя '+fallDirName(d)+(n>1?' — силно':'')+'.'); if(on.length) newPend('fall_slide',on,{x:cx,y:cy,dc:n>1?14:12,dx:d[0],dy:d[1],n}); }
  // 7. Нови сенки
  fallNewRocks(ms); }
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
    spec(p){ return {icon:'⚖',name:'Плочата се накланя',col:'#e8c56c',ab:'Сила или Ловкост',dc:p.dc,dmg:'—',dt:'',half:false,eff:'<b>Провал:</b> хлъзга се '+(p.n*5)+' фута '+fallDirName([p.dx,p.dy])+'. <b>Успех:</b> задържа се.'}; },
    kick(p){ return 'Тежестта е на една страна'; }, anchor(p){ return [p.x,p.y]; },
    fire(p){ const R=fallRes(p), mv=[]; const s=p.dx*1+p.dy*1;
      R.fail.sort((a,b)=>{ const oa=fallOff(tokCell(a)), ob=fallOff(tokCell(b)); return (ob[0]*p.dx+ob[1]*p.dy)-(oa[0]*p.dx+oa[1]*p.dy); }).forEach(t=>{ const m=fallShove(R.ms,t,p.dx,p.dy,p.n); if(m) mv.push(m); });
      const off=R.fail.filter(t=>fallFree(R.ms,t)); pushFx('fall_move',p.x,p.y,{mv});
      if(R.fail.length) log('⚖ Хлъзгат се: '+fallNames(R.fail)+(off.length?'. <b>Извън плочата:</b> '+fallNames(off):'')+'.','warn'); save(true); } },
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

/* ---------- Ефекти ---------- */
Object.assign(PFX,{
  fall_start:(x,y,o,w)=>{ addAnim('fall_ring',x,y,{col:'255,220,180',r:w*9},1200); sfx('rumble'); shake=Math.max(shake,22); },
  fall_rock:(x,y,o,w)=>{ addAnim('fall_hit',x,y,{},650); sfx('stone'); shake=Math.max(shake,9); sparks(x,y,22,'196,186,168',{sp0:2,sp1:7,l0:14,l1:32}); addLight(x,y,w*3,'255,230,190',.6,400); },
  fall_chip:(x,y,o,w)=>{ sparks(x,y,10,'170,160,146',{sp0:1,sp1:4,l0:10,l1:22}); sfx('stone'); },
  fall_break:(x,y,o,w)=>{ addAnim('fall_gone',x,y,{w},900); sfx('stone'); shake=Math.max(shake,12); sparks(x,y,26,'150,140,126',{sp0:2,sp1:8,l0:16,l1:36}); },
  fall_crush:(x,y,o,w)=>{ addAnim('fall_ring',x,y,{col:'200,90,84',r:w*7,inw:1},900); sfx('slam'); shake=Math.max(shake,16); vflash('120,30,30',.22); },
  fall_cords:(x,y,o,w)=>{ addAnim('fall_cords',x,y,{w},1100); sfx('bell'); shake=Math.max(shake,14); vflash('240,220,200',.2); },
  fall_fork:(x,y,o,w)=>{ sfx('tell'); addAnim('fall_ring',x,y,{col:'200,220,255',r:w*8},1400); },
  fall_cough:(x,y,o,w)=>{ addAnim('fall_ring',x,y,{col:'255,245,225',r:w*11},1000); sfx('rumble'); sfx('slam'); shake=Math.max(shake,32); vflash('255,240,220',.5); },
  fall_gust:(x,y,o,w)=>{ addAnim('fall_ring',x,y,{col:o&&o.out?'190,220,255':'90,110,150',r:w*8,inw:o&&o.out?0:1},1100); sfx('tell'); },
  fall_move:(x,y,o,w)=>{ ((o&&o.mv)||[]).forEach((m,i)=>tokGlide(m.id,m.x0,m.y0,i*60,520,0)); if(o&&o.mv&&o.mv.length) sfx('stone'); },
  fall_land:(x,y,o,w)=>{ addAnim('fall_ring',x,y,{col:'170,230,110',r:w*12},1400); sfx('slam'); sfx('acid'); shake=Math.max(shake,40); vflash('150,220,90',.45); },
  fall_spawn:(x,y,o,w)=>{ sfx('acid'); sparks(x,y,18,o&&o.k==='bub'?'230,160,190':'120,220,180',{sp0:1,sp1:5,l0:14,l1:30}); addLight(x,y,w*2.5,'120,220,180',.5,500); }
});
Object.assign(ANIMD,{
  fall_ring:{ over:(a,k)=>{ const kk=a.o.inw?1-k:k; ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.strokeStyle='rgba('+a.o.col+','+(.55*(1-k))+')'; ctx.lineWidth=10*(1-k)+2; ctx.beginPath(); ctx.arc(a.x,a.y,Math.max(1,a.o.r*kk),0,7); ctx.stroke(); ctx.restore(); } },
  fall_hit:{ over:(a,k)=>{ ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.fillStyle='rgba(255,235,200,'+(.5*(1-k))+')'; ctx.beginPath(); ctx.arc(a.x,a.y,20+60*k,0,7); ctx.fill(); ctx.restore(); } },
  fall_gone:{ under:(a,k)=>{ const w=a.o.w||96; ctx.save(); ctx.translate(a.x,a.y); for(let i=0;i<4;i++){ ctx.save(); const ox=(i%2?.25:-.25)*w, oy=(i<2?-.25:.25)*w; ctx.translate(ox*(1+k*.4),oy*(1+k*.4)); ctx.rotate(k*(i%2?1.4:-1.1)); const s=(1-k)*.46*w; ctx.globalAlpha=1-k; ctx.fillStyle=['#7a766c','#8b877b','#66625a','#837d70'][i]; ctx.fillRect(-s/2,-s/2,s,s); ctx.restore(); } ctx.restore(); } },
  fall_cords:{ over:(a,k)=>{ const w=a.o.w||96, g=Math.sin(k*Math.PI); ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.fillStyle='rgba(240,215,190,'+(.28*g)+')'; ctx.fillRect(a.x-FALL_RS*w,a.y-FALL_RS*w,(FALL_RS-2)*w,FALL_RS*2*w); ctx.fillRect(a.x+2*w,a.y-FALL_RS*w,(FALL_RS-2)*w,FALL_RS*2*w); ctx.restore(); } }
});

/* ---------- Рисуване ---------- */
function fallHash(c,r){ let h=(c*73856093)^(r*19349663); h=(h^(h>>>13))*1274126177; return ((h^(h>>>16))>>>0)/4294967295; }
function fallBlobPath(cx,cy,r,seed,amp){ ctx.beginPath(); for(let i=0;i<=48;i++){ const a=i/48*Math.PI*2; const rr=r*(1+amp*Math.sin(a*5+seed)+amp*.7*Math.sin(a*9+seed*2.3)); const x=cx+Math.cos(a)*rr, y=cy+Math.sin(a)*rr; if(i) ctx.lineTo(x,y); else ctx.moveTo(x,y); } ctx.closePath(); }

/* Вятърът на падането: шум през лентов филтър, докато плочата пада. Издишването свири по-високо, вдишването бучи. */
let fallWindN=null;
function fallWind(live,breath){ const want=live&&soundOn&&AC;
  if(!want){ if(fallWindN){ const a=fallWindN; fallWindN=null; try{ a.g.gain.setTargetAtTime(0,AC.currentTime,.35); setTimeout(()=>{ try{ a.n.stop(); a.lfo.stop(); }catch(e){} },1600); }catch(e){} } return; }
  if(!fallWindN){ try{ const g=AC.createGain(); g.gain.value=0; g.connect(AC.destination); const n=AC.createBufferSource(); n.buffer=noiseBuf(3); n.loop=true;
      const f=AC.createBiquadFilter(); f.type='bandpass'; f.frequency.value=520; f.Q.value=1.1; n.connect(f); f.connect(g); n.start();
      const lfo=AC.createOscillator(); lfo.frequency.value=.23; const lg=AC.createGain(); lg.gain.value=130; lfo.connect(lg); lg.connect(f.frequency); lfo.start(); fallWindN={g,n,f,lfo}; }catch(e){ fallWindN=null; return; } }
  const t=AC.currentTime; fallWindN.g.gain.setTargetAtTime(breath===2?.16:.11,t,.6); fallWindN.f.frequency.setTargetAtTime(breath===2?880:430,t,.9); }
function fallDrawGround(now){ const ms=MS(), f=ms.fall; if(!f) return; const cw=fallCw(), cx=W/2, cy=H/2, RS=FALL_RS*cw, RP=FALL_RP*cw;
  const dt=Math.min(100,now-(fallLast||now)); fallLast=now; const live=f.on&&!f.done; fallPh+=dt*(live?.00042:.00003); fallWind(live,f.breath);
  const br=f.breath===2?1:f.breath===1?-1:0;
  // --- гърлото под плочата ---
  const art=fallHas(fallBg); let g;
  if(art){ // същата картинка, увеличавана към нас на два слоя, които се преливат: гърлото лети нагоре покрай плочата
    const p0=((fallPh*.9)%1+1)%1, p1=(p0+.5)%1, s0=Math.pow(2,p0), s1=Math.pow(2,p1);
    ctx.drawImage(fallBg,cx-W*s0/2,cy-H*s0/2,W*s0,H*s0);
    ctx.globalAlpha=Math.pow(Math.cos(p0*Math.PI),2); ctx.drawImage(fallBg,cx-W*s1/2,cy-H*s1/2,W*s1,H*s1); ctx.globalAlpha=1; }
  else { g=ctx.createRadialGradient(cx,cy,0,cx,cy,W*.75); g.addColorStop(0,'#090305'); g.addColorStop(.45,'#3b1418'); g.addColorStop(1,'#14070a'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); }
  /* гърлото потъва в мрак към краищата на картата и отвъд тях — без шевове и черни ивици на широк екран */
  g=ctx.createRadialGradient(cx,cy,W*.40,cx,cy,W*.56); g.addColorStop(0,'rgba(10,3,5,0)'); g.addColorStop(1,'rgba(10,3,5,1)'); ctx.fillStyle=g; ctx.fillRect(-W*2,-H*2,W*5,H*5);
  if(f.stage>=5){ const gl=f.done?.75:.3+.12*Math.sin(now/400); g=ctx.createRadialGradient(cx,cy,0,cx,cy,RS); g.addColorStop(0,'rgba(150,220,90,'+gl+')'); g.addColorStop(1,'rgba(60,110,30,0)'); ctx.fillStyle=g; ctx.fillRect(cx-RS,cy-RS,RS*2,RS*2); }
  ctx.save(); ctx.lineJoin='round';
  for(let i=0;i<(art?0:9);i++){ const p=((fallPh+i/9)%1+1)%1; const r=W*.8*Math.pow(p,1.8); const al=Math.min(1,p*4)*(1-p*.5);
    fallBlobPath(cx,cy,r,i*1.7,.035); ctx.lineWidth=5+34*p; ctx.strokeStyle='rgba(112,44,46,'+(.5*al)+')'; ctx.stroke(); ctx.lineWidth=1.5+5*p; ctx.strokeStyle='rgba(214,140,120,'+(.22*al)+')'; ctx.stroke(); }
  ctx.restore();
  // --- разклонението: две тръби под плочата ---
  if(f.on&&f.stage===4){ const tr=-f.fork; ctx.save(); ctx.beginPath(); ctx.arc(cx,cy,RS,0,7); ctx.clip();
    // хранопроводът: тъмен, мокър, тих
    ctx.fillStyle='rgba(4,9,5,.78)'; ctx.fillRect(f.fork>0?cx:cx-RS,cy-RS,RS,RS*2);
    for(let i=0;i<7;i++){ const a=fallHash(i,7)*Math.PI-Math.PI/2, rr=RS*(.72+.24*fallHash(i,3)); const x=cx+f.fork*Math.cos(a)*rr, y=cy+Math.sin(a)*rr; const tw=.5+.5*Math.sin(now/700+i*2.1); ctx.fillStyle='rgba(120,200,110,'+(.16+.2*tw)+')'; ctx.beginPath(); ctx.ellipse(x,y,5,13,0,0,7); ctx.fill(); }
    // трахеята: хрущялни пръстени, през които духа
    const pc=cx+tr*RS*.55; for(let i=0;i<6;i++){ const p=((fallPh*2.2+i/6)%1); ctx.strokeStyle='rgba(222,212,198,'+(.34*(1-p)+.05)+')'; ctx.lineWidth=5+7*p; ctx.beginPath(); ctx.arc(pc,cy,RS*(.2+.75*p),0,7); ctx.stroke(); }
    // преградата
    ctx.fillStyle='#4a1c20'; ctx.fillRect(cx-cw*.55,cy-RS,cw*1.1,RS*2); ctx.fillStyle='rgba(214,140,120,.25)'; ctx.fillRect(cx-cw*.55,cy-RS,5,RS*2); ctx.fillRect(cx+cw*.55-5,cy-RS,5,RS*2);
    ctx.restore(); }
  // --- стената ---
  const sq=(live&&(f.stage===3||f.stage===5))?.1+.06*Math.sin(now/520):0; const RSe=RS*(1-sq);
  if(art&&sq>0){ // свиването върху картинката: месест пръстен, който стеснява прохода
    ctx.save(); ctx.beginPath(); ctx.arc(cx,cy,RS+cw*.3,0,Math.PI*2); ctx.arc(cx,cy,RSe,0,Math.PI*2,true); const rg=ctx.createRadialGradient(cx,cy,RSe,cx,cy,RS+cw*.3); rg.addColorStop(0,'rgba(150,70,66,.95)'); rg.addColorStop(.5,'rgba(96,34,36,.9)'); rg.addColorStop(1,'rgba(70,24,26,0)'); ctx.fillStyle=rg; ctx.fill('evenodd'); ctx.restore(); }
  ctx.save(); ctx.beginPath(); ctx.rect(0,0,W,H); ctx.arc(cx,cy,RSe,0,Math.PI*2,true); ctx.fillStyle=art?'rgba(0,0,0,0)':'rgba(22,8,11,.78)'; ctx.fill('evenodd');
  ctx.beginPath(); ctx.rect(0,0,W,H); ctx.arc(cx,cy,RSe,0,Math.PI*2,true); ctx.clip('evenodd');
  for(let i=0;i<(art?0:44);i++){ const a=i/44*Math.PI*2+fallHash(i,1)*.1; const p=((fallPh*1.6+fallHash(i,2))%1); const r0=RSe+p*W*.45, r1=r0+30+70*p; ctx.strokeStyle='rgba(150,74,70,'+(.26*(1-p))+')'; ctx.lineWidth=3+5*p; ctx.beginPath(); ctx.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0); ctx.lineTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1); ctx.stroke(); }
  ctx.restore();
  if(!art||sq>0){ ctx.strokeStyle='rgba(190,104,94,.5)'; ctx.lineWidth=9; ctx.beginPath(); ctx.arc(cx,cy,RSe,0,7); ctx.stroke(); ctx.strokeStyle='rgba(0,0,0,.45)'; ctx.lineWidth=16; ctx.beginPath(); ctx.arc(cx,cy,RSe-12,0,7); ctx.stroke(); }
  // --- сливиците ---
  if(live&&f.stage===1){ const k=.9+.1*Math.sin(now/380); [-1,1].forEach(s=>{ const lx=cx+s*(RS+cw*.9); const gg=ctx.createRadialGradient(lx-s*cw*1.6,cy-cw*.6,cw*.3,lx,cy,cw*3.6); gg.addColorStop(0,'#a8605c'); gg.addColorStop(.6,'#5c2426'); gg.addColorStop(1,'#2a0e11'); ctx.fillStyle=gg; ctx.beginPath(); ctx.ellipse(lx,cy,cw*3.4*k,cw*3.9,0,0,7); ctx.fill(); ctx.strokeStyle='rgba(0,0,0,.4)'; ctx.lineWidth=6; ctx.stroke(); }); }
  // --- плочата ---
  const keys=fallPlatKeys(), P=plateGeom(M); const tl=fallTilt(ms); fallTv.x+=(tl.x-fallTv.x)*.08; fallTv.y+=(tl.y-fallTv.y)*.08; const tm=Math.hypot(fallTv.x,fallTv.y), tk=Math.min(1,tm/2.2);
  const ux=tm>.01?fallTv.x/tm:0, uy=tm>.01?fallTv.y/tm:0, sh=tk*cw*.16;      // плочата „потъва“ леко към ниската страна
  ctx.save(); ctx.translate(ux*sh,uy*sh);
  ctx.save(); ctx.beginPath(); keys.forEach(k=>{ if(fallCellSt(ms,k)<2){ const [c,r]=keyCR(k); ctx.rect(P.x0+c*P.cw-.5,P.y0+r*P.ch-.5,P.cw+1,P.ch+1); } }); ctx.clip();
  if(fallHas(fallSlab)){ const A=FALL_SLAB, sx=cw/A.tx, sy=cw/A.ty, X0=cx-A.jx*sx, Y0=cy-A.jy*sy;   // фугите на картинката лягат върху мрежата
    ctx.save(); ctx.beginPath(); ctx.arc(cx,cy,RP*1.012,0,7); ctx.clip(); ctx.drawImage(fallSlab,cx-RP*1.18,cy-RP*1.18,RP*2.36,RP*2.36);              // подложка, за да няма черно по ръба
    ctx.beginPath(); ctx.ellipse(X0+A.dc*sx,Y0+A.dc*sy,A.dr*sx,A.dr*sy,0,0,7); ctx.clip(); ctx.drawImage(fallSlab,X0,Y0,sx,sy); ctx.restore();
    ctx.strokeStyle='rgba(0,0,0,.42)'; ctx.lineWidth=10; ctx.beginPath(); ctx.arc(cx,cy,RP*1.012,0,7); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(cx,cy,RP+cw*.08,0,7); ctx.fillStyle='#716c62'; ctx.fill(); ctx.save(); ctx.clip();
    keys.forEach(k=>{ if(fallCellSt(ms,k)>=2) return; const [c,r]=keyCR(k); const h=fallHash(c,r); ctx.fillStyle='rgba('+(h>.5?'255,246,226':'0,0,0')+','+(.03+.1*Math.abs(h-.5))+')'; ctx.fillRect(P.x0+c*P.cw,P.y0+r*P.ch,P.cw,P.ch); ctx.strokeStyle='rgba(20,16,12,.42)'; ctx.lineWidth=2.2; ctx.strokeRect(P.x0+c*P.cw+1,P.y0+r*P.ch+1,P.cw-2,P.ch-2); });
    ctx.restore(); ctx.strokeStyle='rgba(0,0,0,.5)'; ctx.lineWidth=14; ctx.beginPath(); ctx.arc(cx,cy,RP+cw*.08,0,7); ctx.stroke(); ctx.strokeStyle='rgba(255,240,214,.16)'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(cx,cy,RP-cw*.06,0,7); ctx.stroke(); }
  // пукнатини
  keys.forEach(k=>{ if(fallCellSt(ms,k)!==1) return; const [c,r]=keyCR(k); const x=P.x0+(c+.5)*P.cw, y=P.y0+(r+.5)*P.ch; ctx.strokeStyle='rgba(12,9,8,.85)'; ctx.lineWidth=3; ctx.lineJoin='round';
    for(let j=0;j<3;j++){ let a=fallHash(c+j*5,r+j*11)*Math.PI*2, px=x, py=y; ctx.beginPath(); ctx.moveTo(px,py); for(let s=0;s<4;s++){ a+=(fallHash(c+s+j*3,r+s*7+j)-.5)*1.5; px+=Math.cos(a)*P.cw*.15; py+=Math.sin(a)*P.cw*.15; ctx.lineTo(px,py); } ctx.stroke(); }
    ctx.strokeStyle='rgba(255,236,200,.13)'; ctx.lineWidth=1; ctx.strokeRect(x-P.cw*.4,y-P.ch*.4,P.cw*.8,P.ch*.8); });
  // наклон: ниската страна тъмнее, по плочата се търкалят камъчета
  if(tk>.04){ const lg=ctx.createLinearGradient(cx-ux*RP,cy-uy*RP,cx+ux*RP,cy+uy*RP); lg.addColorStop(0,'rgba(255,244,220,'+(.12*tk)+')'); lg.addColorStop(.5,'rgba(0,0,0,0)'); lg.addColorStop(1,'rgba(0,0,0,'+(.5*tk)+')'); ctx.fillStyle=lg; ctx.fillRect(cx-RP-cw,cy-RP-cw,RP*2+cw*2,RP*2+cw*2);
    if(tk>.22){ for(let i=0;i<16;i++){ const p=((now/(2600-1500*tk)+fallHash(i,9))%1); const side=(fallHash(i,4)-.5)*2*RP*.85; const along=(p-.5)*2*RP; const x=cx+ux*along-uy*side, y=cy+uy*along+ux*side; ctx.fillStyle='rgba(30,26,22,'+(.55*Math.sin(p*Math.PI))+')'; ctx.beginPath(); ctx.arc(x,y,2.5+2.5*fallHash(i,5),0,7); ctx.fill(); ctx.strokeStyle='rgba(30,26,22,'+(.25*Math.sin(p*Math.PI))+')'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x-ux*14*tk,y-uy*14*tk); ctx.stroke(); } } }
  ctx.restore();
  // ръбове на липсващите плочи
  keys.forEach(k=>{ if(fallCellSt(ms,k)<2) return; const [c,r]=keyCR(k); const x=P.x0+c*P.cw, y=P.y0+r*P.ch, th=P.cw*.13;
    // дебелината на плочата се вижда там, където съседната плоча още стои
    if(fallZone(ms,c+','+(r-1))==='plat'){ const lg=ctx.createLinearGradient(0,y,0,y+th); lg.addColorStop(0,'#8d7b6c'); lg.addColorStop(1,'#3a2f29'); ctx.fillStyle=lg; ctx.fillRect(x,y,P.cw,th); }
    if(fallZone(ms,(c-1)+','+r)==='plat'){ const lg=ctx.createLinearGradient(x,0,x+th,0); lg.addColorStop(0,'#7c6c5f'); lg.addColorStop(1,'#33292400'); ctx.fillStyle=lg; ctx.fillRect(x,y,th,P.ch); }
    if(fallZone(ms,(c+1)+','+r)==='plat'){ ctx.fillStyle='rgba(0,0,0,.5)'; ctx.fillRect(x+P.cw-th*.5,y,th*.5,P.ch); }
    if(fallZone(ms,c+','+(r+1))==='plat'){ ctx.fillStyle='rgba(0,0,0,.5)'; ctx.fillRect(x,y+P.ch-th*.5,P.cw,th*.5); } });
  // сенки на падащите камъни
  if(live){ const kk=Math.min(1,(Date.now()-(f.rt||0))/7000); (f.rocks||[]).forEach((k,i)=>{ if(fallCellSt(ms,k)>=2) return; const [x,y]=fallXY(k); const pu=.5+.5*Math.sin(now/260+i); ctx.fillStyle='rgba(0,0,0,'+(.2+.3*kk+.06*pu)+')'; ctx.beginPath(); ctx.ellipse(x,y,cw*(.2+.26*kk),cw*(.16+.22*kk),.4+i,0,7); ctx.fill();
      if(!IS_PLAYER){ ctx.strokeStyle='rgba(255,150,90,.7)'; ctx.lineWidth=2; ctx.setLineDash([6,5]); ctx.strokeRect(x-cw*.44,y-cw*.44,cw*.88,cw*.88); ctx.setLineDash([]); } }); }
  ctx.restore();
  // --- гласните струни: две ципи, между тях процеп ---
  if(live&&f.stage===2){ const wob=Math.sin(now/90)*3; [-1,1].forEach(s=>{ ctx.save(); ctx.beginPath(); ctx.arc(cx,cy,RSe,0,7); ctx.clip(); const x0=cx+s*(2*cw+wob); const lg=ctx.createLinearGradient(x0,0,cx+s*RS,0); lg.addColorStop(0,'rgba(236,206,180,.5)'); lg.addColorStop(.12,'rgba(190,130,112,.3)'); lg.addColorStop(1,'rgba(120,56,54,.42)'); ctx.fillStyle=lg; ctx.fillRect(Math.min(x0,cx+s*RS),cy-RS,Math.abs(cx+s*RS-x0),RS*2); ctx.strokeStyle='rgba(255,236,214,.75)'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(x0,cy-RS); ctx.lineTo(x0,cy+RS); ctx.stroke(); ctx.restore(); }); }
  // --- за Водещия: надписи при разклонението ---
  if(!IS_PLAYER&&f.on&&f.stage===4){ ctx.save(); ctx.font='800 '+(cw*.3)+'px Manrope'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineWidth=5; ctx.strokeStyle='rgba(0,0,0,.8)';
    [[f.fork,'хранопровод ✓','#9ad06a'],[-f.fork,'трахея ✗','#ff9a7a']].forEach(a=>{ const x=cx+a[0]*(RP+cw), y=cy-RS-cw*.45; ctx.strokeText(a[1],x,y); ctx.fillStyle=a[2]; ctx.fillText(a[1],x,y); }); ctx.restore(); }
}

function fallDrawUnder(now){ const ms=MS(), f=ms.fall; if(!f) return; const cw=fallCw();
  ms.tokens.forEach(t=>{ if(t.hidden&&IS_PLAYER) return; const k=tokCell(t), z=fallZone(ms,k);
    if(f.on&&(z==='gap'||z==='hole')&&t.fk!=='bub'){ ctx.save(); ctx.translate(t.x,t.y); ctx.rotate(now/400); ctx.strokeStyle='rgba(200,224,255,.6)'; ctx.lineWidth=3; ctx.setLineDash([10,9]); ctx.beginPath(); ctx.arc(0,0,cw*.52,0,7); ctx.stroke(); ctx.restore(); }
    if(t.fk==='cube'&&fallHas(fallSpr.cube)){ const s=cw*(2.2+.05*Math.sin(now/500+t.x)); ctx.save(); ctx.translate(t.x,t.y); ctx.fillStyle='rgba(0,0,0,.4)'; ctx.fillRect(-s*.42+8,-s*.42+10,s*.84,s*.84); const q=s*.445; ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(-q,-q,q*2,q*2,q*.16); else ctx.rect(-q,-q,q*2,q*2); ctx.clip(); ctx.globalAlpha=.84; ctx.drawImage(fallSpr.cube,-s/2,-s/2,s,s); ctx.restore(); }
    else if(t.fk==='cube'){ const s=cw*(1.86+.05*Math.sin(now/500+t.x)); ctx.save(); ctx.translate(t.x,t.y); ctx.fillStyle='rgba(0,0,0,.35)'; ctx.fillRect(-s/2+8,-s/2+10,s,s); const g=ctx.createLinearGradient(-s/2,-s/2,s/2,s/2); g.addColorStop(0,'rgba(150,240,205,.5)'); g.addColorStop(1,'rgba(40,130,105,.55)'); ctx.fillStyle=g; ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(-s/2,-s/2,s,s,s*.12); else ctx.rect(-s/2,-s/2,s,s); ctx.fill(); ctx.strokeStyle='rgba(200,255,235,.55)'; ctx.lineWidth=4; ctx.stroke(); ctx.restore(); }
    if(t.fk==='eat'&&fallHas(fallSpr.eat)){ const s=cw*(1.55+.05*Math.sin(now/420+t.y)); ctx.save(); ctx.translate(t.x,t.y);
      /* върху тъмното празно черната слуз се губи: бледо зеленикаво сияние отдолу я отделя от фона */
      if(!fallOnPlat(MS(),t)){ const gg=ctx.createRadialGradient(0,0,s*.12,0,0,s*.62); gg.addColorStop(0,'rgba(196,206,150,.55)'); gg.addColorStop(1,'rgba(150,170,90,0)'); ctx.fillStyle=gg; ctx.fillRect(-s*.62,-s*.62,s*1.24,s*1.24); }
      ctx.rotate(Math.sin(now/2300+t.x)*.2); ctx.globalCompositeOperation='multiply'; ctx.drawImage(fallSpr.eat,-s/2,-s/2,s,s); ctx.restore(); }
    else if(t.fk==='eat'){ ctx.save(); ctx.fillStyle='rgba(14,16,10,.82)'; fallBlobPath(t.x,t.y,cw*(.62+.04*Math.sin(now/300+t.y)),now/900+t.x,.07); ctx.fill(); ctx.strokeStyle='rgba(150,190,70,.5)'; ctx.lineWidth=3; ctx.stroke();
      for(let i=0;i<5;i++){ const p=((now/900+fallHash(i,Math.round(t.x)))%1), a=fallHash(i,3)*7; ctx.fillStyle='rgba(180,220,90,'+(.5*(1-p))+')'; ctx.beginPath(); ctx.arc(t.x+Math.cos(a)*cw*.4,t.y+Math.sin(a)*cw*.4,2+5*p,0,7); ctx.fill(); } ctx.restore(); }
  }); }

function fallDrawOver(now){ const ms=MS(), f=ms.fall; if(!f) return; const cw=fallCw(), cx=W/2, cy=H/2, RS=FALL_RS*cw, RP=FALL_RP*cw;
  ms.tokens.forEach(t=>{ if(t.hidden&&IS_PLAYER) return;
    if(t.fk==='cube'&&fallHas(fallSpr.cube)){ const s=cw*2.2; ctx.save(); ctx.translate(t.x,t.y); ctx.globalCompositeOperation='screen'; ctx.globalAlpha=.3; ctx.drawImage(fallSpr.cube,-s/2,-s/2,s,s); ctx.restore(); }
    else if(t.fk==='cube'){ const s=cw*1.86; ctx.save(); ctx.translate(t.x,t.y); ctx.globalCompositeOperation='lighter'; const g=ctx.createLinearGradient(-s/2,-s/2,s/2,s/2); g.addColorStop(0,'rgba(190,255,230,.2)'); g.addColorStop(.5,'rgba(120,220,190,.05)'); g.addColorStop(1,'rgba(60,160,130,.14)'); ctx.fillStyle=g; ctx.fillRect(-s/2,-s/2,s,s); ctx.restore(); }
    if(t.fk==='bub'&&fallHas(fallSpr.bub)){ const bob=Math.sin(now/600+t.x)*cw*.06, s=cw*(1.95+.06*Math.sin(now/450+t.y)); ctx.save(); ctx.translate(t.x,t.y+bob); ctx.rotate(Math.sin(now/1700+t.x)*.25); ctx.globalCompositeOperation='screen'; ctx.drawImage(fallSpr.bub,-s/2,-s/2,s,s); ctx.restore(); }
    else if(t.fk==='bub'){ const bob=Math.sin(now/600+t.x)*cw*.05, r=cw*.6; ctx.save(); ctx.translate(t.x,t.y+bob); const g=ctx.createRadialGradient(-r*.3,-r*.35,r*.1,0,0,r); g.addColorStop(0,'rgba(255,225,238,.5)'); g.addColorStop(.7,'rgba(226,140,176,.28)'); g.addColorStop(1,'rgba(150,70,110,.45)'); ctx.fillStyle=g; fallBlobPath(0,0,r,now/700+t.y,.05); ctx.fill();
      ctx.strokeStyle='rgba(226,150,180,.5)'; ctx.lineWidth=3; for(let i=0;i<4;i++){ const a=1+i*.42+Math.sin(now/500+i)*.15; ctx.beginPath(); ctx.moveTo(Math.cos(a)*r*.7,Math.sin(a)*r*.7); ctx.quadraticCurveTo(Math.cos(a)*r*1.3+Math.sin(now/300+i)*6,Math.sin(a)*r*1.3,Math.cos(a)*r*1.5,Math.sin(a)*r*1.7); ctx.stroke(); } ctx.restore(); } });
  // дъхът: ивици в празното — навътре при вдишване, навън при издишване; при разклонението духа само от трахеята
  if(f.on&&!f.done&&f.breath){ const out=f.breath===2; ctx.save(); ctx.lineCap='round';
    for(let i=0;i<46;i++){ const a=fallHash(i,21)*Math.PI*2; if(f.stage===4&&Math.cos(a)*(-f.fork)<.15) continue; let p=((now/(out?900:1300)+fallHash(i,22))%1); if(!out) p=1-p; const r=RP+cw*.15+p*(RS-RP+cw*1.4), len=cw*(.25+.5*fallHash(i,23));
      ctx.strokeStyle=(out?'rgba(214,232,255,':'rgba(120,140,180,')+(.34*Math.sin(p*Math.PI))+')'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r); ctx.lineTo(cx+Math.cos(a)*(r+len),cy+Math.sin(a)*(r+len)); ctx.stroke(); }
    ctx.restore(); } }

function fallLights(now,cw){ const f=MS().fall; lightPool(W/2,H/2,FALL_RS*cw*1.6,'214,150,130',.62); if(f&&f.stage>=5) lightPool(W/2,H/2,FALL_RS*cw*1.2,'150,220,90',f.done?.7:.3); }

/* ---------- Панел на Водещия ---------- */
function fallPanel(){ const ms=MS(), f=ms.fall; if(!f) return ''; const st=FALL_ST[f.stage], tl=fallTilt(ms); const d=fallDir8(tl); const broken=fallPlatKeys().filter(k=>fallCellSt(ms,k)>=2).length, cracked=fallPlatKeys().filter(k=>fallCellSt(ms,k)===1).length;
  const off=ms.tokens.filter(t=>t.fk!=='bub'&&fallFree(ms,t)); const tiltTxt=tl.m<.35?'равна':(tl.m<1?'клати се ':'<b>накланя се</b> ')+(tl.m>=.35?fallDirName(d):'')+' ('+fallNum(tl.m)+')';
  let h='<div class="card"><div class="zhead"><div class="ticon">🍖</div><div class="tname">Хапката — '+(f.on?(f.done?'на дъното':'етап '+f.stage+' от '+(FALL_ST.length-1)):'преди падането')+'</div></div>';
  /* главният бутон стои винаги на едно място, веднага под заглавието */
  if(!f.on) h+='<div class="row"><button class="btn" onclick="fallStart()">🍖 Започни падането</button></div>';
  else if(!f.done) h+='<div class="row"><button class="btn" onclick="nextRound()">▶ Следващ рунд</button></div>';
  h+='<p><b>'+esc(st.n)+'.</b> '+esc(st.dm)+'</p>';
  if(f.on&&f.done) h+='<p><b>Плочата е на дъното.</b> Падането свърши; оттук групата продължава към Везната.</p>';
  if(f.on){ if(!f.done){ const rk=(f.rocks||[]).length;
      const nx=f.stage===4?'проверката на тежестта. Ако наклонът към хранопровода е под 1,0 — <b>Кашлицата</b> (Издръжливост 14, 3d8 за всички) и обратно при Сливиците. Ако стига: '+FALL_NX[5]:FALL_NX[Math.min(FALL_NX.length-1,f.stage+1)];
      h+='<p><b>Следва:</b> '+(rk?'сенките падат (Ловкост 14, 3d6 за който е под тях); ':'')+nx+' '+(f.breath===1?'После издишване: Сила 12 за всеки на ръба.':'После вдишване.')+'</p>'; }
    h+='<p class="muted">Дъх: <b>'+(f.breath===2?'издишване':'вдишване')+'</b> · Плоча: '+tiltTxt+' · Пукнати: '+cracked+' · Липсват: '+broken+'</p>';
    if(off.length) h+='<p>В празното: <b>'+fallNames(off)+'</b> — половин скорост, атаките са с неизгодна позиция.</p>';
    if(f.stage===4&&!f.done) h+='<p>Хранопроводът е <b>'+(f.fork>0?'вдясно':'вляво')+'</b> (тъмната, мокра, тиха тръба). От трахеята духа. Нужен е наклон поне 1,0 към хранопровода; сега: <b>'+fallNum(tl.x*f.fork)+'</b>.'+(f.coughs?' Кашляния дотук: '+f.coughs+'.':'')+'</p><div class="row"><button class="btn sm'+(f.forkOk?' on':'')+'" onclick="fallForkPass()">'+(f.forkOk?'✓ Ще мине без проверка':'Мини без проверка')+'</button></div>'; }
  h+='<div class="row">'+Object.keys(FALL_MOB).map(k=>'<button class="btn sm" title="'+FALL_MOB[k].stat+', '+FALL_MOB[k].hp+' ТЖ" onclick="fallSpawn(\''+k+'\')">'+FALL_MOB[k].icon+' '+FALL_MOB[k].name+'</button>').join('')+'</div>';
  h+='<div class="row"><button class="btn sm" onclick="fallStage(-1)">◀ Етап</button><button class="btn sm" onclick="fallStage(1)">Етап ▶</button><button class="btn sm" onclick="fallResetAsk()">↺ Отначало</button></div>';
  h+='<p class="muted">Alt + клик върху плоча: здрава → пукната → липсва. Наклонът се смята сам от това къде стоят всички; Гълтачът тежи за трима.</p>';
  h+='<p class="muted"><b>Гълтач</b> — Gelatinous Cube: поглъща и се хлъзга с плячката си. <b>Мехур</b> — Ochre Jelly с летене: хваща с пипало и дърпа в празното. <b>Разяждач</b> — Black Pudding: всеки рунд пука плочата под себе си.</p></div>';
  return h; }

function fallFresh(ms){ if(!ms.fall) ms.fall={on:false,done:false,stage:0,breath:0,cells:{},rocks:[],rt:0,fork:Math.random()<.5?-1:1,coughs:0,forkOk:false}; if(!ms.fall.cells) ms.fall.cells={}; if(!ms.fall.rocks) ms.fall.rocks=[]; }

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
    dm:'Шест рунда падане. Всеки рунд: камъните със сянка падат, гърлото се сменя, дъхът се обръща, плочата се хлъзга към тежката страна. Никой не казва на играчите за наклона — виждат го по плочата. Който падне от плочата, пада редом с нея в празното: половин скорост, неизгодна позиция при атака, изложен на стените.'}],
  traps:[],
  hooks:{
    fresh:fallFresh,
    enter(){ fallLast=0; fallTv={x:0,y:0}; }, leave(){ fallWind(false,0); }, arrived(){ if(!IS_PLAYER) buildTraps(); },
    drawGround:fallDrawGround, drawUnder:fallDrawUnder, drawOver:fallDrawOver, lights:fallLights,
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
