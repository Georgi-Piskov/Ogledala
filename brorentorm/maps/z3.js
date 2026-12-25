/* Стъпка 3 — Устата (Зъбите и думата). */
registerMap({ id:'z3', kind:'battle', order:30, tab:'Устата', title:'Устата', kicker:'Карта I · Стъпка 3', sub:'Зъбите висят над вас като решетка.<br>Нещо зад тях чака.', img:'assets/usta.jpg', video:'assets/intro_usta.mp4', vfit:'contain', W:1024, H:1536, gridPx:40, grid:true, teeth:true, pilgrims:true, amb:[212,206,214],
 plates:{x0:323/1024,x1:720/1024,y0:567/1536,y1:1202/1536,cols:10,none:true},
 lights:[[.1758,.1693],[.8242,.1693],[.1396,.8841],[.8623,.8841]], covers:[], eyes:null, glow:null,
 start:i=>[(.383+(i%4)*.078+(i>=4?.039:0)),(.9+Math.floor(i/4)*.047)],
 zones:[
 {id:'u1',n:1,name:'Прагът',poly:[[.06,1],[.94,1],[.94,.855],[.06,.855]],read:'Стъпалата свършват пред долната устна. Отвъд нея няма под — има език: широк, тъмночервен, разграфен на квадрати като дъска за игра. Около него, в два реда, стоят зъбите — каменни блокове, всеки колкото човешки ръст, и на всеки е изсечен по един знак. Четирите мангала горят равно и без дим. Отвътре лъха топло.',dm:'Безопасна зона — оттук се вижда цялата загадка. <b>Всеки зъб е буква</b> (30 зъба — азбуката). Долната челюст: А–П. Горната: Р–Я. Групата трябва да изпише <b>МАЙКАТА</b>, като натиска зъбите един по един.<br><b>Гатанката</b> (чернова, довърши я според света си): „Преди да имаш име, тя те викаше. Преди да имаш глас, тя те чуваше.“ Отговорът е с определителен член — <b>Майката</b>.'},
 {id:'u2',n:2,name:'Езикът и зъбите',poly:[[.215,.855],[.785,.855],[.785,.2],[.215,.2]],read:'Езикът е топъл под краката и едва доловимо се надига и спада. На небцето, над главите ви, има седем тъмни кръга в дъга. Зъбите не са заковани — всеки поддава леко, като клавиш.',dm:'<b>Натискане:</b> кликни зъб → „Натисни зъба“. Зъбът потъва, изскача обратно и <b>винаги</b> удря своите 4 квадрата на езика — и при вярна буква.<br>• <b>Долен зъб</b> (А–П): капка киселина пада отгоре.<br>• <b>Горен зъб</b> (Р–Я): каменен шип изскача от езика и се прибира без следа. До горен зъб се стига с катерене, повдигане или магия.<br>Мястото на всеки зъб е <b>постоянно</b> и изглежда случайно — играчите трябва да помнят кой зъб къде удря. Ти виждаш зоната на избрания зъб (или всички — „Всички зони“); играчите виждат удара чак когато дойде.<br><b>Вярна буква:</b> светва кръг на небцето и статуята я изрича. <b>Грешна буква:</b> всички натиснати досега зъби удрят наведнъж, кръговете гаснат, думата започва отначало.<br>М, А, Й, К са долни зъби (шест натискания с киселина); Т е горен — шестото натискане е с шип. „А“ се натиска три пъти и удря все на същото място.<br>Ако някой стои в зоната: прозорец с Ловкост DC — ✓ Успех или ✗ Провал, после анимацията.'},
 {id:'u3',n:3,name:'Мъжецът и гърлото',poly:[[.36,.2],[.64,.2],[.64,.035],[.36,.035]],read:'В дъното, над тъмния отвор на гърлото, виси каменна камбана — мъжецът на бога. Гърлото е отворено и свети отвътре, оранжево и топло. Изглежда като път.',dm:'<b>Камбаната</b> се удря <b>след седмата буква</b> — тогава гърлото се отваря наистина. Ударена по-рано, се брои за грешка (всичко натиснато удря наведнъж).<br><b>Гърлото</b> изглежда проходимо през цялото време, но преди думата е примамка: който тръгне надолу, бива изплют обратно на езика (реши сам цената). Изход → следващата карта.'}],
 traps:[],
 hooks:{
  fresh(ms){ if(!ms.word) ms.word={prog:0,pressed:[],ready:false,solved:false,tries:0,dc:14,dmg:'2d6',half:true}; },
  enter(){ selTooth=-1; selBell=false; hovTooth=-1; hovBell=false; z3Look(); },
  leave(){ selTooth=-1; selBell=false; hovTooth=-1; hovBell=false; },
  drawGround(now){ z3Ground(now); },
  grid(){ drawTongueGrid(performance.now()); return true; },
  drawUnder(now){ drawTeeth(now); },
  drawOver(now){ z3Drip(now); },
  lights(now){ teethLights(now); },
  panel(){ return teethPanel(); },
  hover(x,y,dragging){ hovTooth=dragging?-1:toothAt(x,y); hovBell=!dragging&&hovTooth<0&&bellAt(x,y); return hovTooth>=0||hovBell; },
  click(x,y){ const ti=toothAt(x,y);
    if(ti>=0){ if(IS_PLAYER) askTooth(ti); else selectTooth(ti); return true; }
    if(bellAt(x,y)){ if(IS_PLAYER) askTooth(-1); else { selBell=true; selTooth=-1; showPane('traps'); buildTraps(); } return true; }
    return false; },
  playerAct(d){ if(d.k==='tooth') doPTooth(d); },
  reqLabel(q){ return `<b>${esc(reqWho(q))}</b> иска да ${q.i<0?'удари <b>камбаната</b>':`натисне зъб <b>„${(TEETH[q.i]||{}).l||'?'}“</b>`}`; },
  reqDenied(){ return 'Водещият спира ръката ви.'; }
 },
 pend:{ teeth:{
  spec(p){ return teethSpec(p); },
  fire(p){ fireTeethNow(p); },
  draw(p,now,pu){ if(M.teeth) drawTeethPend(p,now,pu); },
  anchor(p){ return zoneCenter(p.fires[p.fires.length-1]); },
  kick(p){ return p.why==='wrong'?'Грешна буква · думата започва отначало':(TEETH[p.fires[0]].j==='lo'?'Натиснат долен зъб':'Натиснат горен зъб'); }
 } }
});

/* ================= Карта „Зъбите и думата“ ================= */
const TEETH=[
 {l:'А',j:'lo',x:253,y:917,rx:38,ry:42,z:[7,11]}, {l:'Б',j:'lo',x:266,y:996,rx:40,ry:39,z:[7,0]}, {l:'В',j:'lo',x:283,y:1076,rx:40,ry:42,z:[8,2]},
 {l:'Г',j:'lo',x:308,y:1140,rx:31,ry:37,z:[3,0]}, {l:'Д',j:'lo',x:342,y:1194,rx:31,ry:46,z:[0,6]}, {l:'Е',j:'lo',x:389,y:1240,rx:27,ry:40,z:[7,9]},
 {l:'Ж',j:'lo',x:443,y:1262,rx:27,ry:34,z:[4,7]}, {l:'З',j:'lo',x:495,y:1272,rx:24,ry:30,z:[1,12]}, {l:'И',j:'lo',x:546,y:1272,rx:26,ry:30,z:[4,2]},
 {l:'Й',j:'lo',x:596,y:1263,rx:24,ry:34,z:[6,2]}, {l:'К',j:'lo',x:644,y:1241,rx:24,ry:39,z:[1,0]}, {l:'Л',j:'lo',x:692,y:1197,rx:28,ry:46,z:[4,5]},
 {l:'М',j:'lo',x:721,y:1144,rx:29,ry:36,z:[5,12]}, {l:'Н',j:'lo',x:747,y:1079,rx:40,ry:41,z:[2,6]}, {l:'О',j:'lo',x:762,y:1003,rx:39,ry:43,z:[6,4]},
 {l:'П',j:'lo',x:777,y:920,rx:38,ry:40,z:[8,5]}, {l:'Р',j:'up',x:264,y:618,rx:30,ry:30,z:[3,14]}, {l:'С',j:'up',x:275,y:565,rx:26,ry:32,z:[3,12]},
 {l:'Т',j:'up',x:290,y:512,rx:24,ry:36,z:[2,2]}, {l:'У',j:'up',x:317,y:466,rx:22,ry:45,z:[3,10]}, {l:'Ф',j:'up',x:360,y:430,rx:22,ry:50,z:[0,2]},
 {l:'Х',j:'up',x:412,y:402,rx:28,ry:40,z:[5,14]}, {l:'Ц',j:'up',x:479,y:388,rx:38,ry:43,z:[6,7]}, {l:'Ч',j:'up',x:554,y:389,rx:36,ry:43,z:[8,7]},
 {l:'Ш',j:'up',x:617,y:404,rx:25,ry:39,z:[2,8]}, {l:'Щ',j:'up',x:667,y:430,rx:22,ry:48,z:[1,10]}, {l:'Ъ',j:'up',x:708,y:466,rx:22,ry:44,z:[5,9]},
 {l:'Ь',j:'up',x:742,y:498,rx:22,ry:34,z:[1,4]}, {l:'Ю',j:'up',x:765,y:548,rx:26,ry:30,z:[3,4]}, {l:'Я',j:'up',x:760,y:608,rx:32,ry:31,z:[5,0]}];
const TMASK=['.########.','.########.','##########','##########','##########','##########','##########','##########','##########','.########.','.########.','.########.','.########.','.########.','..######..','...####...'];
/* ---------- Карта „Зъбите и думата“ (стъпка 3 — Устата) ----------
   Всеки зъб е буква. Натиснат зъб потъва, изскача обратно и ВИНАГИ удря своите 4 квадрата на езика:
   долен зъб — капка киселина отгоре, горен зъб — каменен шип от пода. Мястото на всеки зъб е постоянно.
   Вярна буква → светва кръг на небцето. Грешна → всички натиснати досега удрят наведнъж, думата започва отначало.
   След последната буква се удря камбаната; ударена по-рано, се брои за грешка. */
const WORD='МАЙКАТА';
const PAL=[0,1,2,3,4,5,6].map(k=>[517+(k-3)*34,478+Math.pow(Math.abs(k-3),1.5)*5]);
const BELL={x:513,y:161,r:46}, THROAT={x:513,y:232};
let selTooth=-1, selBell=false, showZones=false, hovTooth=-1, hovBell=false, stainLocal=null;
function wordSt(){ const ms=MS(); if(!ms.word) ms.word={prog:0,pressed:[],ready:false,solved:false,tries:0,dc:14,dmg:'2d6',half:true}; return ms.word; }
function toothAt(x,y){ if(!M.teeth) return -1; for(let i=0;i<TEETH.length;i++){ const t=TEETH[i]; const a=(x-t.x)/(t.rx+2), b=(y-t.y)/(t.ry+2); if(a*a+b*b<=1) return i; } return -1; }
function bellAt(x,y){ return !!M.teeth&&Math.hypot(x-BELL.x,y-BELL.y)<=BELL.r; }
function zoneCells(i){ const [c,r]=TEETH[i].z; return [[c,r],[c+1,r],[c,r+1],[c+1,r+1]]; }
function zoneCenter(i){ const g=plateGeom(M); const [c,r]=TEETH[i].z; return [g.x0+(c+1)*g.cw,g.y0+(r+1)*g.ch]; }
function jawName(t){ return t.j==='lo'?'долна челюст':'горна челюст'; }
function selectTooth(i){ selTooth=i; selBell=false; if(!IS_PLAYER){ showPane('traps'); buildTraps(); } }
function pressTooth(i,by){ if(IS_PLAYER||!M.teeth) return; const ms=MS(); const w=wordSt(); const t=TEETH[i]; if(!t) return;
  if(w.solved){ toast('Думата вече е изречена — гърлото е отворено.'); return; }
  if((ms.pend||[]).some(p=>p.kind==='teeth')){ toast('Първо отбележи изхода от предишното натискане.'); return; }
  selTooth=i; selBell=false; w.stain=null; if(by) log(`🖐 ${typeof by==='string'?'<b>'+esc(by)+'</b> натиска':'Играчите натискат'} зъб от своя екран.`); pushFx('th_press',t.x,t.y,{i});
  const ok=!w.ready&&t.l===WORD[w.prog]; let fires=[i];
  if(ok){ w.pressed.push(i); w.prog++; pushFx('th_ok',PAL[w.prog-1][0],PAL[w.prog-1][1],{n:w.prog,l:t.l});
    log(`🦷 Зъб <b>„${t.l}“</b> (${jawName(t)}) — <span class="good">вярна буква</span>, ${w.prog} от ${WORD.length}.`,'good');
    if(w.prog===WORD.length){ w.ready=true; log('<span class="good">Седемте кръга светят.</span> Остава камбаната.','good'); const mid=M.id; setTimeout(()=>{ if(M.id===mid) speak('Ммм… Точно тази хапка чакахме.'); },1900); } }
  else { fires=[...new Set(w.pressed.concat([i]))]; const had=w.prog; w.tries=(w.tries||0)+1; w.pressed=[]; w.prog=0; w.ready=false; pushFx('th_bad',PAL[3][0],PAL[3][1],{});
    log(`🦷 Зъб <b>„${t.l}“</b> (${jawName(t)}) — <span class="dmg">грешна буква</span>.${had?` Всички ${fires.length} натиснати зъба удрят наведнъж.`:''} Думата започва отначало.`,'warn'); const mid=M.id; setTimeout(()=>{ if(M.id===mid) speak('Кх-кхх… Задавихме се. Отначало, парчета.'); },1700); }
  fireTeeth(fires,ok?'press':'wrong'); save(true); buildTraps(); }
function ringBell(by){ if(IS_PLAYER||!M.teeth) return; const ms=MS(); const w=wordSt(); if(w.solved){ toast('Гърлото вече е отворено.'); return; }
  if((ms.pend||[]).some(p=>p.kind==='teeth')){ toast('Първо отбележи изхода от предишното натискане.'); return; }
  if(by) log(`🖐 ${typeof by==='string'?'<b>'+esc(by)+'</b> удря':'Играчите удрят'} камбаната от своя екран.`);
  pushFx('th_bell',BELL.x,BELL.y,{});
  if(w.ready){ w.solved=true; pushFx('th_open',THROAT.x,THROAT.y,{}); log('<span class="good">🔔 Камбаната удря след седмата буква — гърлото се отваря.</span>','good'); const mid=M.id; setTimeout(()=>{ if(M.id===mid) speak('Преглъщаме. Надолу, парчета — гърлото е отворено.'); },1500); }
  else { const fires=w.pressed.slice(); w.tries=(w.tries||0)+1; w.pressed=[]; w.prog=0; w.ready=false; pushFx('th_bad',PAL[3][0],PAL[3][1],{}); log(`<span class="dmg">🔔 Камбаната е ударена преди думата — брои се за грешка.</span>${fires.length>1?` Всички ${fires.length} натиснати зъба удрят наведнъж.`:fires.length?' Натиснатият зъб удря отново.':''}`,'warn'); const mid=M.id; setTimeout(()=>{ if(M.id===mid) speak('Рано. Нищо не сме преглътнали още.'); },1500); if(fires.length) fireTeeth(fires,'wrong'); }
  save(true); buildTraps(); }
function resetWord(){ const w=wordSt(); w.stain=null; w.prog=0; w.pressed=[]; w.ready=false; w.solved=false; MS().pend=(MS().pend||[]).filter(p=>p.kind!=='teeth'); log('Думата е нулирана от Водещия.'); save(true); buildSave(); buildTraps(); }
/* кой стои в зоните на задействаните зъби */
function fireTeeth(fires,why){ const ms=MS(); const w=wordSt(); const hit={}; const live=ms.tokens.filter(t=>!t.hidden&&!(t.cond&&t.cond.stone===2));
  fires.forEach(i=>{ const set=new Set(zoneCells(i).map(([c,r])=>c+','+r)); live.forEach(t=>{ const k=tokCell(t); if(k&&set.has(k)) (hit[t.id]=hit[t.id]||[]).push(i); }); });
  const targets=live.filter(t=>hit[t.id]);
  const p={id:newPid(),kind:'teeth',fires,why,dmg:roll(w.dmg)||roll('2d6'),dexpr:roll(w.dmg)?w.dmg:'2d6',dc:+w.dc||14,half:w.half!==false,t0:Date.now(),targets:targets.map(t=>({id:t.id,name:t.name,res:null,z:hit[t.id]}))};
  if(!targets.length){ fireTeethNow(p); return; }
  ms.pend=ms.pend||[]; ms.pend.push(p); const [x,y]=zoneCenter(fires[fires.length-1]); pushFx('p_tell',x,y,{n:targets.length});
  log(`⚠ ${teethSpec(p).name}: спасително <b>Ловкост DC ${p.dc}</b> — ${targets.map(t=>esc(t.name)).join(', ')}.`,'warn'); save(true); buildSave(); }
function teethSpec(p){ const one=p.fires.length===1?TEETH[p.fires[0]]:null; const lo=p.fires.some(i=>TEETH[i].j==='lo'), up=p.fires.some(i=>TEETH[i].j==='up');
  return {icon:one?(one.j==='lo'?'💧':'🗡'):'🦷',name:one?(one.j==='lo'?`Зъб „${one.l}“ — киселинна капка`:`Зъб „${one.l}“ — каменен шип`):`Грешна буква — ${p.fires.length} зъба наведнъж`,col:lo?'#b6e04c':'#c3cbe0',ab:'Ловкост',dc:p.dc,dmg:p.dexpr,dt:lo&&up?'киселина / пробождане':lo?'киселина':'пробождане',half:p.half,
   eff:(one?(one.j==='lo'?'Капка киселина пада от небцето върху четирите квадрата на този зъб.':'Каменен шип изскача от езика в четирите квадрата на този зъб и се прибира без следа.'):'Всички зъби, натиснати в този опит, удрят своите места едновременно.')+` <b>Провал:</b> пълната щета. <b>Успех:</b> ${p.half?'половината':'без щета'}.${p.fires.length>1?' Който стои в няколко зони, понася всяка от тях.':''}`}; }
function fireTeethNow(p){ const ms=MS(); const tk=[], lines=[]; const d=p.dmg?p.dmg.total:0;
  p.targets.forEach(tg=>{ const t=ms.tokens.find(o=>o.id===tg.id); if(!t) return; const ok=!!tg.res; const zs=tg.z||[]; const full=d*Math.max(1,zs.length); const amt=ok?(p.half?Math.floor(full/2):0):full; const kinds=[...new Set(zs.map(i=>TEETH[i].j==='lo'?'киселина':'пробождане'))].join(' + ');
    tk.push({id:t.id,ok:ok?1:0,x:R1(t.x),y:R1(t.y),ft:amt?'−'+amt:'ИЗБЯГВА',a:zs.some(i=>TEETH[i].j==='lo')?1:0}); lines.push(`<span class="${ok?'good':'dmg'}">${ok?'✓':'✗'} ${esc(t.name)}</span>: ${amt?`<b>${amt}</b> ${kinds}`:'без щета'}`); });
  { const ac=p.fires.filter(i=>TEETH[i].j==='lo'); wordSt().stain=ac.length?{id:p.id,f:ac}:null; }
  const [x,y]=zoneCenter(p.fires[p.fires.length-1]); pushFx('th_fire',x,y,{f:p.fires,tk,sid:p.id});
  const s=teethSpec(p); log(`${s.icon} <b>${s.name}</b>. `+(lines.length?`Щета <span class="dmg">${d}</span> (${p.dexpr}: ${p.dmg.rolls.join('+')}).<br>`+lines.join('<br>'):'Никой не стои там.'),'warn'); save(true); }
/* --- рисуване ---
   Всичко живо в Устата се рисува от листове: свои (assets/z3_*.webp) и общите fx_* на двигателя. Теглят се при отваряне на картата;
   докато някой лист го няма, неговият ефект се рисува с код, по стария начин. Тук няма правила, само вид.
   Листовете се правят от assets/src/fx_z3/z3_fx_make.py; той печата и правоъгълниците в Z3_R. */
const Z3_N=['niche','bell','bowls','tongue','stud','grid','mask','wet','drool','pool','splash','drop','wound','spike'], Z3_FX=['flame','mist','puff','ring','stone'], Z3_S={};
const Z3_R={
 spike:[[0,0,83,206],[85,0,85,206],[172,0,86,206],[260,0,94,206],[209,208,92,114],[303,208,103,100],[0,208,99,123],[101,208,106,123]],
 gob:[[0,0,162,216],[164,0,162,216],[328,0,162,216],[492,0,162,216]], thread:[[74,218,35,194],[37,218,35,195],[111,218,35,191],[0,218,35,196]],
 hang:[[392,0,54,135],[168,0,54,220],[280,0,54,165],[0,0,54,258],[336,0,54,142],[112,0,54,226],[224,0,54,176],[56,0,54,251]],
 spit:[[462,260,34,48],[272,260,38,60],[448,0,46,74],[0,260,84,62],[86,260,78,62],[376,260,84,50],[166,260,104,62],[312,260,62,58]],
 bell:[0,0,294,347], clap:[296,0,64,64],
 mask:[[426,179],[113,492],[0,337],[467,492],[190,0],[298,337],[217,641],[125,778],[226,778],[327,641],[262,492],[312,0],[0,641],[149,337],[0,179],[408,337],[333,778],[523,641],[116,641],[425,0],[0,0],[0,492],[146,179],[289,179],[363,492],[95,0],[520,0],[428,641],[452,778],[0,778]] };
function z3Cv(w,h){ const c=document.createElement('canvas'); c.width=Math.max(1,Math.round(w)); c.height=Math.max(1,Math.round(h)); return c; }
/* лист като платно с две умалени копия; докато не е дошъл — null */
function z3Sh(n){ const e=Z3_S[n]; return e&&e.ok?e:null; }
/* първо идва подложката, листовете — след нея, по два наведнъж, общите най-накрая: на бавна връзка картината не чака живота в нея.
   Прекъснато теглене се пробва пак до пет пъти, без да бави следващия лист. */
let z3Q=0; function z3Load(){ if(!getImg('z3').complete) return; for(let n;z3Q<2&&(n=Z3_N.find(n=>!Z3_S[n]));) z3Get(n); if(!z3Q) Z3_FX.forEach(fxS); }
function z3Get(n){ const e=Z3_S[n]={ok:0,m:[],n:0}, i=new Image(), src='assets/z3_'+n+'.webp'; let run=1; z3Q++; const next=()=>{ if(run){ run=0; z3Q--; z3Load(); } };
  const done=()=>{ if(i.naturalWidth){ z3Mips(e,i,i.naturalWidth,i.naturalHeight); e.ok=1; } next(); };
  i.onload=()=>{ if(i.decode) i.decode().then(done,done); else done(); }; i.onerror=()=>{ next(); if(++e.n<5) setTimeout(()=>{ i.src=src+'?'+e.n; },1500*e.n); }; i.src=src; }
function z3Mips(e,im,w,h){ [1,.5,.25].forEach((k,l)=>{ const c=z3Cv(w*k,h*k), g=c.getContext('2d'); g.imageSmoothingQuality='high'; g.drawImage(l?e.m[l-1]:im,0,0,c.width,c.height); e.m[l]=c; }); return e; }
/* парче r=[x,y,ш,в] от лист, с център x,y в точки от картата; fl обръща огледално */
function z3Pc(e,r,x,y,w,h,rot,al,fl){ if(!e||al<=.004||h<=0) return; const k=w*cam.s*DPR/r[2], l=k<.27?2:k<.54?1:0, q=l===2?.25:l?.5:1, g=ctx.globalAlpha; ctx.globalAlpha=g*(al<1?al:1);
  if(rot||fl){ ctx.save(); const c=Math.cos(rot||0), s=Math.sin(rot||0), f=fl?-1:1; ctx.transform(c*f,s*f,-s,c,x,y); ctx.drawImage(e.m[l],r[0]*q,r[1]*q,r[2]*q,r[3]*q,-w/2,-h/2,w,h); ctx.restore(); }
  else ctx.drawImage(e.m[l],r[0]*q,r[1]*q,r[2]*q,r[3]*q,x-w/2,y-h/2,w,h); ctx.globalAlpha=g; }
/* същото, но закачено за горния си край: нишка, която се люлее */
function z3Hang(e,r,x,y,w,h,a,al){ z3Pc(e,r,x-Math.sin(a)*h/2,y+Math.cos(a)*h/2,w,h,a,al); }
/* затъмнено копие за раните и шиповете: те се рисуват след светлинната карта, а трябва да са като езика около тях */
const Z3_DM={}; function z3Dim(n){ if(!useLight) return z3Sh(n); if(Z3_DM[n]) return Z3_DM[n]; const e=z3Sh(n); if(!e) return null; const o=e.m[0], c=z3Cv(o.width,o.height), g=c.getContext('2d'); g.drawImage(o,0,0); g.globalCompositeOperation='source-atop'; g.fillStyle=`rgba(0,0,0,${1-(M.amb[0]+M.amb[1]+M.amb[2])/765})`; g.fillRect(0,0,c.width,c.height); return Z3_DM[n]=z3Mips({m:[]},c,c.width,c.height); }
/* пламък, прах и камъчета идват от общите листове; тук се тегли всичко при влизане, а от мъглата на двигателя остава само тази, която ние рисуваме */
function z3Look(){ const b=getImg('z3'); if(b.complete) z3Load(); else { b.addEventListener('load',z3Load,{once:true}); b.addEventListener('error',z3Load,{once:true}); } z3Reset(); for(let i=parts.length-1,f=0;i>=0;i--) if(parts[i].perm==='mist'||(parts[i].perm==='fire'&&f++%2)) parts.splice(i,1); }
function z3Ready(){ return Z3_N.every(z3Sh)&&Z3_FX.every(fxS); }
/* помни само този екран: кога е ударена камбаната и колко кръга са светили, преди да угаснат */
let z3Bt=0, z3P={n:0,was:0,t:0}; function z3Reset(){ z3Bt=0; z3P={n:0,was:0,t:0}; }
/* --- дъхът на бога: бавно вдишване, по-дълго издишване; езикът се надига с него, от гърлото лъха --- */
const Z3_BR=9600;
function z3Br(now){ const t=(now/Z3_BR)%1, u=t<.42?t/.42:1-(t-.42)/.58; return u*u*(3-2*u); }
function z3Ex(now){ const t=(now/Z3_BR)%1; return t<.42?0:Math.sin((t-.42)/.58*Math.PI); }
const Z3_TR=[304,552,436,684]; let z3Tg=null; /* езикът, изрязан от подложката с размит край */
function z3Heave(now){ const s=1+.0075*z3Br(now); ctx.transform(s,0,0,s,521*(1-s),905*(1-s)); }
function z3Tongue(now){ const [x,y,w,h]=Z3_TR; if(!z3Tg){ const e=z3Sh('tongue'), img=getImg(M.id); if(!e||!img.complete||!img.naturalWidth) return; const k=img.naturalWidth/W; z3Tg=z3Cv(w*k,h*k); const g=z3Tg.getContext('2d'); g.imageSmoothingQuality='high'; g.drawImage(img,x*k,y*k,w*k,h*k,0,0,z3Tg.width,z3Tg.height); g.globalCompositeOperation='destination-in'; g.drawImage(e.m[0],0,0,z3Tg.width,z3Tg.height); }
  ctx.save(); z3Heave(now); ctx.drawImage(z3Tg,x,y,w,h);
  /* влагата по езика и венците проблясва ту тук, ту там */
  const e=z3Sh('wet'), q=Math.sin(now/2100); if(e){ ctx.globalCompositeOperation='lighter'; z3Pc(e,[q>0?0:568,0,568,1000],516,822,568,1000,0,.42*Math.abs(q)); } ctx.restore(); }
/* --- нишата: стена зад камбаната, а след думата — отвореното гърло --- */
let z3Oc=null;
function z3Throat(now){ const w=wordSt(), e=z3Sh('bell')&&z3Sh('niche'), X=513, Y=176; if(fxOff(X,Y,190)) return;
  const a=w.solved?ANIM.find(a=>a.type==='th_open'):null, k=!w.solved?0:a?Math.max(0,Math.min(1,(Date.now()-a.t0)/2300)):1;
  if(e){ if(k<1) z3Pc(e,[0,0,356,464],X,Y,178,232,0,1); if(k>=1) z3Pc(e,[356,0,356,464],X,Y,178,232,0,1);
    else if(k>0){ /* камъкът се разтваря от средата навън */ const c=z3Oc||(z3Oc=z3Cv(267,348)), g=c.getContext('2d'), u=k*k*(3-2*k), r=20+250*u; g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation='source-over'; g.clearRect(0,0,267,348); g.drawImage(e.m[0],356,0,356,464,0,0,267,348); g.globalCompositeOperation='destination-in'; g.setTransform(1,0,0,1.22,134,188); const q=g.createRadialGradient(0,0,r*.7,0,0,r); q.addColorStop(0,'rgba(0,0,0,1)'); q.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=q; g.fillRect(-400,-400,800,800); ctx.drawImage(c,X-89,Y-116,178,232); } }
  if(e&&k<1){ /* топлото отвътре огрява стената зад камбаната */ ctx.save(); ctx.globalCompositeOperation='lighter'; const g=(.78+.22*z3Ex(now))*(1-k); blit(SPR.fglow,X,206,112,g); blit(SPR.fire,X,204,84,.34*g); ctx.restore(); }
  if(k>0){ const p=.72+.28*z3Ex(now); ctx.save(); ctx.globalCompositeOperation='lighter'; if(e){ blit(SPR.fglow,X,176,150,.55*k*p); blit(SPR.fire,X,178,118,.5*k*p); } else { blit(SPR.fire,THROAT.x,THROAT.y,150,.75*p); blit(SPR.mouth,THROAT.x,THROAT.y-10,230,.9*p); } ctx.restore(); if(Math.random()<.3) parts.push({k:'ember2',x:THROAT.x+rnd(-50,50),y:THROAT.y+rnd(-20,30),vx:rnd(-.3,.3),vy:rnd(-.2,.9),g:0,fr:.99,r:rnd(.6,1.6),l:rnd(50,110),a:1}); } }
/* каменната камбана виси на жила: едва се поклаща, а ударена се залюлява и езикът ѝ изостава */
function z3Bell(now){ const e=z3Sh('niche')&&z3Sh('bell'), X=512.4, Y=62; if(!e||fxOff(X,150,120)) return; const s=(Date.now()-z3Bt)/1000, sw=(t,A,p)=>t>0&&t<9?A*Math.exp(-t/1.8)*Math.sin(t*5.6-p):0;
  const id=.0065*Math.sin(now/1900)+.005*Math.sin(now/1270+1), a=id+sw(s,.15,0), b=id*1.6+sw(s-.05,.25,.45), so=wordSt().solved, cx=X-Math.sin(b)*136, cy=Y+Math.cos(b)*139;
  shadowBlob(X-Math.sin(a)*110+7,Y+106,74,84,so?.5:.22); shadowBlob(cx+1,cy+15,20,18,so?0:.6); z3Hang(e,Z3_R.clap,cx,cy,25.6,25.6,0,1); z3Hang(e,Z3_R.bell,X-Math.sin(a)*8,Y+Math.cos(a)*8,117.6,138.8,a,1);
  const R=z3Rim(-1,'255,128,48'); if(R){ /* светлината отвътре я огражда: слабо преди думата, силно след нея */ const o=ANIM.find(a=>a.type==='th_open'), k=so?o?Math.max(0,Math.min(1,(Date.now()-o.t0)/2300)):1:0; ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=.24+.1*z3Ex(now)+k*(.31+.15*z3Ex(now)); ctx.translate(X,Y); ctx.rotate(a); ctx.drawImage(R.c,-R.w/2,77.4-R.h/2,R.w,R.h); ctx.restore(); } }
/* --- мангалите: каменни купи с жар върху нарисуваните; пламъкът им е равен и без дим --- */
const Z3_BW=[[181,262],[843,262],[143,1354],[883,1354]], Z3_FL=[[181.2,264,1],[845.6,263,1],[148,1362,1.3],[885.3,1362,1.3]];
function z3Bowls(){ const e=fxS('flame')&&z3Sh('bowls'); if(e) Z3_BW.forEach(([x,y],i)=>{ if(!fxOff(x,y,70)) z3Pc(e,[(i&1)*298,(i>>1)*298,298,298],x,y,124.2,124.2,0,1); }); }
function z3Flames(now){ const e=fxS('flame'), far=cam.s*DPR<.75; if(!e) return; ctx.save(); ctx.globalCompositeOperation='lighter';
  Z3_FL.forEach(([x,y,s],i)=>{ if(fxOff(x,y-22*s,48*s)) return; const b=flickF(i,now)*bowlF(i);
    [[-9.5,1.5,.6,13],[9,2.5,.66,24],[0,0,1,0]].forEach(([ox,oy,k,ph],j)=>{ if(far&&j<2) return; const t=now/86+ph+i*9.7, f=Math.floor(t), u=t-f, h=50*s*k*(.4+.6*b), w=h*.74; ctx.save(); ctx.transform(j&1?-1:1,0,.06*Math.sin(now/930+ph+i)+.03*Math.sin(now/410+ph),1,x+ox*s,y+oy*s); ctx.globalAlpha=.92*(1-u); fxC(e,f%36,-w/2,-h*.917,w,h); ctx.globalAlpha=.92*u; fxC(e,(f+1)%36,-w/2,-h*.917,w,h); ctx.restore(); }); }); ctx.restore(); }
/* топлият дъх: ивици, които се точат от дъното на устата и от нишата и се разтварят */
function z3Haze(now){ const e=fxT('mist','255,216,190'); if(!e) return; const ex=.4+.6*z3Ex(now), n=cam.s*DPR<.75?4:6; for(let j=0;j<n;j++){ const T=j<2?6200:8600, q=now/T+j*.37, m=Math.floor(q), k=q-m, h=fxH(m*31+j*7,j*13+m*5), o=(h%97)/97-.5, up=j<2; const x=up?513+o*90:513+o*190+o*90*k, y=up?262+k*74:560+k*(230+h%60), w=(up?70:120)*(1+1.5*k); if(fxOff(x,y,w*.6)) continue; fxR(e,h%6,x,y,w,w*.62,o*.7+.25*Math.sin(now/5200+j),Math.sin(Math.PI*k)*(up?.17:.15)*ex); } }
/* --- слюнка: провисва от горните зъби, натежава, капе и пак се събира --- */
const Z3_DR=[[365.5,478,3,92,11900,22,632],[661.5,478,7,98,13700,22,636],[323.5,508,1,60,10300,22,0],[700,505,6,66,12700,20,0],[398,441,4,44,9100,0,600],[631,442,0,40,14300,0,596],[318,555,5,58,15100,8,0],[470,430,0,25,16700,0,0],[574,431,4,24,17900,0,0]];
function z3Drool(now){ const e=z3Sh('drool'); if(!e) return; const far=cam.s*DPR<.6, ex=z3Ex(now); Z3_DR.forEach(([x,y,n,L,T,cut,ly],i)=>{ if(fxOff(x,y+L*.6,L)||far&&L<30) return; const R=Z3_R.hang[n], r=[R[0],R[1]+cut,R[2],R[3]-cut], c=now+i*4337, t=(c%T)/T, k=L/r[3], w=r[2]*k, a=.03*Math.sin(now/1400+i*2)+.035*ex*(x<513?1:-1);
    const g=t<.8?t/.8:0, st=.74+.4*g*g; if(t<.8) z3Hang(e,r,x,y,w*(1.12-.16*g),L*st,a,.85);
    else { /* капката се откъсва, нишката се прибира */ const q=(t-.8)*T, cu=46, b=.56+.5*Math.exp(-q/70)*Math.cos(q/45)+.1*Math.min(1,q/1600); z3Hang(e,[r[0],r[1],r[2],r[3]-cu],x,y,w,L*b*(r[3]-cu)/r[3]*1.2,a,.85); const back=(t-.94)/.06; if(back>0) z3Hang(e,r,x,y,w*1.12,L*.74,a,.85*back);
      if(!ly) { if(q<620){ const f=q/620; z3Pc(e,Z3_R.spit[1],x,y+L*1.1+f*f*96,L*.08+1.6,(L*.08+1.6)*(1.6+f),0,.8*(1-f*f)); } }
      else { const y0=y+L*1.1, F=540, sd=L*.075+1.4; if(q<F){ const f=q/F; z3Pc(e,Z3_R.spit[1],x,y0+(ly-y0)*f*f,sd,sd*(1.6+.9*f),0,.9); } else { const p=q-F; if(p>140){ const f=(p-140)/(T*.2-F-140); z3Pc(e,Z3_R.spit[i&1?5:6],x,ly+1,16+6*Math.min(1,p/700),(16+6*Math.min(1,p/700))*.6,0,.75*(1-f)); } if(p<330){ const f=p/330; z3Pc(e,Z3_R.spit[i&1?3:4],x,ly-2,7+13*easeO(f),(7+13*easeO(f))*.76,0,.9*(1-f*f)); } } } } }); }
/* --- буквите по зъбите, издълбани в камъка; натиснатите тлеят --- */
function z3Letter(i,now,used,x,y){ const t=TEETH[i], fs=Math.min(t.rx,t.ry)*1.02, G=glyph(t.l,fs,used); if(used){ ctx.save(); ctx.globalCompositeOperation='lighter'; blit(SPR.fire,x,y+1,fs*.95,.24+.05*Math.sin(now/780+i)+.03*Math.sin(now/310+i*2)); ctx.restore(); } ctx.drawImage(cam.s*DPR<1.7?G.h:G.c,x-G.S/2,y+1-G.S/2,G.S,G.S); }
/* --- седемте кръга на небцето: копчета от стар камък; събудят ли се, в процепа им свети жар --- */
function z3Studs(now){ const w=wordSt(), e=z3Sh('stud'), S=37; if(w.prog!==z3P.n) z3P={n:w.prog,was:w.prog<z3P.n?z3P.n:0,t:now};
  PAL.forEach(([x,y],k)=>{ if(fxOff(x,y,24)) return; const lit=k<w.prog;
    if(!e){ ctx.beginPath(); ctx.arc(x,y,13,0,7); ctx.fillStyle=lit?'rgba(40,26,8,.9)':'rgba(6,4,4,.78)'; ctx.fill(); ctx.lineWidth=1.6; ctx.strokeStyle=lit?'rgba(255,176,104,.95)':'rgba(170,150,130,.35)'; ctx.stroke(); }
    const a=lit?ANIM.find(a=>a.type==='th_ok'&&a.o.n===k+1):null, up=lit?(a?Math.max(0,Math.min(1,(Date.now()-a.t0)/420)):1):k<z3P.was?Math.max(0,1-(now-z3P.t)/900):0, v=k*2%3;
    if(e&&up<1) z3Pc(e,[v*112,0,112,112],x,y,S,S,0,1); if(up<=0) return; if(e) z3Pc(e,[v*112,112,112,112],x,y,S,S,0,up*(.93+.07*Math.sin(now/640+k*2.1)));
    ctx.save(); ctx.globalCompositeOperation='lighter'; blit(SPR.fire,x,y,25+2*Math.sin(now/760+k),(.38+.06*Math.sin(now/520+k*1.7))*up); ctx.restore(); const G=glyph(WORD[k],16,true); ctx.globalAlpha=up; ctx.drawImage(G.c,x-G.S/2,y+.5-G.S/2,G.S,G.S); ctx.globalAlpha=1; }); }
/* --- киселината остава по квадратите, докато не се натисне следващият зъб --- */
function z3Stains(now,top){ const w=wordSt(); if(!w.stain||!w.stain.f) return; const g=plateGeom(M), e=z3Sh('pool'), loc=stainLocal&&stainLocal.id===w.stain.id?stainLocal:null;
  w.stain.f.forEach(i=>{ const t=TEETH[i]; if(!t) return; const ord=loc?Math.max(0,(loc.f||[]).indexOf(i)):0, k=loc?Math.max(0,Math.min(1,(Date.now()-loc.at-((loc.f||[]).length>1?ord*110:0)-800)/600)):1; if(k<=0) return; const [c,r]=t.z, x=g.x0+c*g.cw, y=g.y0+r*g.ch, X=x+g.cw, Y=y+g.ch; if(fxOff(X,Y,60)) return;
    if(e){ const u=easeO(k), sk=(i&3)%3?0:.66, z=g.cw*(sk?2.26:2.34)*(.46+.54*u), R=[(i&1)*236,(i>>1&1)*236,236,236], ro=(i*3&3)*1.5708+.12*Math.sin(i*7)+sk, fl=i&4; /* двете по-квадратни локви лягат накриво */
      if(top){ /* над браздите: през плиткото те едва прозират */ z3Pc(e,R,X,Y,z,z,ro,.5*Math.min(1,k*2),fl); return; }
      fxSlabGlow({x,y,w:g.cw*2,h:g.ch*2},'170,206,78',.3*k); z3Pc(e,R,X,Y,z,z,ro,Math.min(1,k*2.4),fl); ctx.save(); ctx.globalCompositeOperation='lighter'; z3Pc(e,R,X,Y,z,z,ro,(.13+.08*Math.sin(now/930+i*1.9))*k,fl); ctx.restore();
      if(Math.random()<.13*k) parts.push({k:'bubble',x:X+rnd(-g.cw*.72,g.cw*.72),y:Y+rnd(-g.ch*.72,g.ch*.72),vx:0,vy:0,g:0,r:rnd(.5,1),l:28,a:.75}); if(Math.random()<.035) steam(X,Y,1,{spread:g.cw*.7,r0:5,r1:10,a:.16,spr:'vapor',vz0:.2,vz1:.5}); return; }
    if(top) return; ctx.save(); ctx.globalAlpha=k; ctx.fillStyle='rgba(140,214,40,.26)'; ctx.fillRect(x,y,g.cw*2,g.ch*2); for(let q=0;q<4;q++){ const R={x:x+(q%2)*g.cw,y:y+(q>>1)*g.ch,w:g.cw,h:g.ch}; R.cx=R.x+R.w/2; R.cy=R.y+R.h/2; drawAcidBlob(R,i*7919+q*977+13,1.12,now,2); } ctx.strokeStyle='rgba(206,250,110,.8)'; ctx.lineWidth=1.6; ctx.strokeRect(x+1,y+1,g.cw*2-2,g.ch*2-2); ctx.restore(); }); }
/* всичко, което лежи по самата уста: рисува се под светлината и под фигурите */
function z3Ground(now){ ctx.save(); z3Throat(now); z3Bell(now); z3Bowls(); z3Tongue(now); ctx.save(); z3Heave(now); z3Stains(now); ctx.restore(); z3Studs(now); const w=wordSt(); TEETH.forEach((t,i)=>{ if(!fxOff(t.x,t.y,t.ry)) z3Letter(i,now,w.pressed.includes(i),t.x,t.y); }); z3Drool(now); ctx.restore(); }
/* квадратите: бразди, врязани в плътта на езика */
function drawTongueGrid(now){ const e=z3Sh('grid'), g=plateGeom(M); ctx.save(); if(e){ z3Heave(now); const s=cam.s*DPR; z3Pc(e,[0,0,667,1048],521.5,884.5,417,655,0,1); if(s<1.1) z3Pc(e,[0,0,667,1048],521.5,884.5,417,655,0,Math.min(.8,(1.1-s)*1.2)); z3Stains(now,1); }
  else { ctx.strokeStyle='rgba(255,236,224,.2)'; ctx.lineWidth=1/cam.s; ctx.beginPath(); for(let r=0;r<g.rows&&r<TMASK.length;r++) for(let c=0;c<g.cols;c++){ if(TMASK[r][c]==='#') ctx.rect(g.x0+c*g.cw,g.y0+r*g.ch,g.cw,g.ch); } ctx.stroke(); } ctx.restore(); }
/* зъбът, изрязан от подложката, и тъмният му силует */
const Z3_TC=[]; function z3Tooth(i){ if(Z3_TC[i]) return Z3_TC[i]; const e=z3Sh('mask'), img=getImg(M.id), t=TEETH[i]; if(!e||!t||!img.complete||!img.naturalWidth) return null; const w=(t.rx+9)*2, h=(t.ry+9)*2, k=img.naturalWidth/W, q=Z3_R.mask[i]; const cut=fn=>{ const c=z3Cv(w*k,h*k), g=c.getContext('2d'); fn(g,c); g.globalCompositeOperation='destination-in'; g.drawImage(e.m[0],q[0],q[1],w*1.5,h*1.5,0,0,c.width,c.height); return c; };
  return Z3_TC[i]={w,h,c:cut((g,c)=>g.drawImage(img,(t.x-w/2)*k,(t.y-h/2)*k,w*k,h*k,0,0,c.width,c.height)),s:cut((g,c)=>{ g.fillStyle='#1c0708'; g.fillRect(0,0,c.width,c.height); })}; }
const Z3_FR={3:4,12:11}; /* върховете на Д и Л стоят пред Г и М */
/* мек ореол, който следва силуета на зъба (i ≥ 0) или на камбаната (i < 0) */
const Z3_RM={}; function z3Rim(i,rgb){ const id=i+'|'+rgb; if(Z3_RM[id]) return Z3_RM[id]; const e=z3Sh(i<0?'bell':'mask'); if(!e) return null; const t=TEETH[i], w=i<0?117.6:(t.rx+9)*2, h=i<0?138.8:(t.ry+9)*2, r=i<0?Z3_R.bell:[Z3_R.mask[i][0],Z3_R.mask[i][1],w*1.5,h*1.5], q=2, p=12;
  const s=z3Cv((w+p*2)*q,(h+p*2)*q), a=s.getContext('2d'), c=z3Cv(s.width,s.height), g=c.getContext('2d'); a.drawImage(e.m[0],r[0],r[1],r[2],r[3],p*q,p*q,w*q,h*q); a.globalCompositeOperation='source-in'; a.fillStyle=`rgb(${rgb})`; a.fillRect(0,0,s.width,s.height);
  /* сянка от рисунка извън платното = размит силует */ const far=s.width*2, blur=(b,al)=>{ g.shadowColor=`rgba(${rgb},${al})`; g.shadowOffsetX=far; g.shadowBlur=b*q; g.drawImage(s,-far,0); }; blur(3.5,1); blur(9,.8); g.globalCompositeOperation='destination-out'; blur(5,1); blur(5,.7); return Z3_RM[id]={c,w:w+p*2,h:h+p*2}; }
function z3Mark(i,rgb,al,n){ const R=z3Rim(i,rgb); if(!R) return false; const x=i<0?512.4:TEETH[i].x, y=i<0?139.4:TEETH[i].y; ctx.save(); if(i>=0) ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=al; for(let j=0;j<(n||1);j++) ctx.drawImage(R.c,x-R.w/2,y-R.h/2,R.w,R.h); ctx.restore(); return true; }
function drawTeeth(now){ const g=plateGeom(M); ctx.save();
  /* Водещ: зони (избраният зъб или всички) */
  if(!IS_PLAYER){ const list=showZones?TEETH.map((t,i)=>i):(selTooth>=0?[selTooth]:[]); list.forEach(i=>{ const t=TEETH[i]; const [c,r]=t.z; const x=g.x0+c*g.cw,y=g.y0+r*g.ch; const col=t.j==='lo'?'182,224,76':'195,203,224'; const sel=i===selTooth; ctx.fillStyle=`rgba(${col},${sel?.22:.1})`; ctx.fillRect(x+1,y+1,g.cw*2-2,g.ch*2-2); ctx.setLineDash([5/cam.s,4/cam.s]); ctx.lineWidth=(sel?2.2:1.2)/cam.s; ctx.strokeStyle=`rgba(${col},${sel?.95:.6})`; ctx.strokeRect(x+1.5,y+1.5,g.cw*2-3,g.ch*2-3); ctx.setLineDash([]); ctx.font=`800 ${g.cw*.5}px Manrope,system-ui,sans-serif`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle=`rgba(${col},${sel?.95:.7})`; ctx.fillText(t.l,x+g.cw,y+g.ch); }); }
  ANIM.forEach(a=>{ if(a.type!=='th_spike') return; const ms=Date.now()-a.t0; if(ms<0||ms>=a.dur||!revealedAt(a.x,a.y)||!z3Sh('spike')) return; z3Wounds(a,ms); if(ms>=240) z3Spikes(a,ms,0); });
  z3Flames(now); z3Haze(now);
  /* посоченият зъб или камбаната светват по ръба; избраното от Водещия е по-ярко */
  const el=(i,w,col)=>{ const t=TEETH[i]; ctx.beginPath(); if(i<0) ctx.arc(BELL.x,BELL.y,BELL.r,0,7); else ctx.ellipse(t.x,t.y,t.rx+3,t.ry+3,0,0,7); ctx.lineWidth=w/cam.s; ctx.strokeStyle=col; ctx.stroke(); };
  if(hovTooth>=0&&hovTooth!==selTooth&&!z3Mark(hovTooth,'255,226,188',.8)) el(hovTooth,1.6,'rgba(255,236,190,.6)');
  if(!IS_PLAYER&&selTooth>=0&&!z3Mark(selTooth,'232,197,108',1,2)) el(selTooth,2.4,'#e8c56c');
  if(hovBell&&!selBell&&!z3Mark(-1,'255,226,188',.75)) el(-1,1.6,'rgba(255,236,190,.6)');
  if(!IS_PLAYER&&selBell&&!z3Mark(-1,'232,197,108',1,2)) el(-1,2.4,'#e8c56c');
  ctx.restore(); }
/* --- каменните шипове ---
   Местата им в зоната са в квадрати от средата ѝ: големият е в средата, по-малките го ограждат. Никой не излиза точно в средата на квадрат,
   където стоят фигурите. Колони: x, y, лист (0–3 високи, 4–7 ниски, −1 някой от правите високи), височина в квадрати, закъснение. */
const Z3_SP=[[0,-.96,1,1.2,40],[-.9,-.92,4,.74,70],[.92,-.88,6,.78,60],[-1,-.12,0,1.2,30],[1.01,-.06,3,1.25,45],[.5,.01,7,.5,80],[-.5,.03,5,.48,65],[0,.14,-1,2.65,0],[-.94,.92,7,.84,55],[.93,.95,5,.8,75],[-.03,1,4,.86,50]];
/* разкъсаният език под шипа: 0 подутина, 1 цепнатина, 2 звезда, 3 дупка; петото парче в листа е предната ѝ устна */
function z3Wound(e,v,st,x,y,S,al){ const a=Math.max(0,Math.min(3,st)), i=Math.floor(a), f=a-i; z3Pc(e,[i*160,v*160,160,160],x,y,S,S*.94,0,al); if(f>.02) z3Pc(e,[(i+1)*160,v*160,160,160],x,y,S,S*.94,0,al*f); }
const Z3_SC=[]; function z3Spots(i){ if(Z3_SC[i]) return Z3_SC[i]; const w=cellW(), [X,Y]=zoneCenter(i); return Z3_SC[i]=Z3_SP.map(([ox,oy,s,h,d],j)=>{ const r=Z3_R.spike[s<0?1+i%3:s<4?(s+i)%4:4+(s+i)%4], H1=h*w, W1=H1*r[2]/r[3]; return {x:X+ox*w,y:Y+oy*w,r,h:H1,w:W1,d,v:(j+i)&1,fl:(j*5+i*3)>>1&1,S:s<4?W1*1.95+4:W1*1.72+4}; }); }
/* пътят на шипа: 240–410 мс изскача с размах, до 510 се наглася, стои и накрая се прибира */
function z3Rise(ms,d,dur){ const q=ms-240-d, r0=dur-1500+d*2, r1=dur-400; if(q<0) return 0; if(q<170) return 1.16*easeO(q/170); if(q<280) return 1.16-.16*(q-170)/110; if(ms<r0) return 1; if(ms<r1){ const e=(ms-r0)/(r1-r0); return 1-e*e*(3-2*e); } return 0; }
function z3Spike(e,p,k){ if(k<=.01) return; const r=p.r, f=Math.min(1,k); z3Pc(e,[r[0],r[1],r[2],r[3]*f],p.x,p.y-p.h*k/2+p.S*.15,p.w,p.h*k,0,1,p.fl); }
/* предната устна на дупката минава пред основата на шипа */
function z3Lip(e,p){ z3Pc(e,[640,p.v*160,160,160],p.x,p.y-p.S*.06,p.S,p.S*.94,0,1); }
/* шипът е пред фигура, ако тя стъпва зад него и никоя по-предна не се застъпва с него */
function z3Front(p){ const w=cellW(), q=w*.34+p.w*.4; let b=false; for(const t of MS().tokens){ if(!tokShown(t)) continue; const P=dispPos(t); if(Math.abs(P.x-p.x)>q) continue; if(P.y>p.y){ if(P.y-p.y<w*2.2) return false; } else if(p.y-P.y<w*2.4&&p.y-p.h<P.y) b=true; } return b; }
/* името под фигурата остава четливо: предните шипове не минават през него */
function z3Names(X,Y){ const w=cellW(); MS().tokens.forEach(t=>{ if(!tokShown(t)) return; const P=dispPos(t); if(Math.abs(P.x-X)>w*3||Math.abs(P.y-Y)>w*3) return; const e=isBB(t)?bbGet(t):null, r=e?w*.36*(e.d.b||1):tokR0(), x=P.x+(P.lean?P.lean[0]:0), y=P.y+(P.lean?P.lean[1]:0)+r+(t.type==='npc'?9:4)/Math.sqrt(cam.s);
  ctx.font=`600 ${11/cam.s}px Manrope`; const q=ctx.measureText(fitName(t.name,Math.max(w*2.3,92/cam.s))).width/2+3/cam.s; ctx.beginPath(); ctx.rect(X-w*9,Y-w*9,w*18,w*18); ctx.rect(x-q,y-2/cam.s,q*2,15/cam.s); ctx.clip('evenodd'); }); }
/* top=0: след браздите и под фигурите; top=1: само шиповете, които стоят пред някоя фигура */
function z3Spikes(a,ms,top){ const E=z3Dim('spike'), V=z3Dim('wound'); if(!E||!V) return false; const Q=z3Spots(a.o.i).filter(p=>z3Rise(ms,p.d,a.dur)>.01&&(!top||z3Front(p))); if(top&&Q.length) z3Names(a.x,a.y);
  Q.forEach(p=>{ const r=z3Rise(ms,p.d,a.dur); if(!top) shadowBlob(p.x+p.w*.42,p.y+p.w*.04,p.w*.95,p.w*.42,.55*Math.min(1,r)); z3Spike(E,p,r); shadowBlob(p.x,p.y+p.S*.13,p.w*.62,p.S*.09,.5*Math.min(1,r)); z3Lip(V,p); }); return true; }
/* раните се рисуват над браздите: дупката прекъсва и тях */
function z3Wounds(a,ms){ const V=z3Dim('wound'), cl=a.dur-440; if(V) z3Spots(a.o.i).forEach(p=>z3Wound(V,p.v,ms<cl?3*(ms-p.d*.5)/225:3-3.3*(ms-cl)/330,p.x,p.y-p.S*.06,p.S,ms<cl?Math.min(1,ms/45):Math.max(0,Math.min(1,(a.dur-ms)/120)))); }
/* каменен шип, видян отгоре — само докато листът го няма */
function drawSpike(x,y,R,s,al){ if(s<=.01) return; const n=8; const ax=x-R*.1*s, ay=y-R*.66*s; ctx.save(); ctx.globalAlpha=al;
  /* сянка, хвърлена надолу-надясно */
  ctx.fillStyle='rgba(0,0,0,.5)'; ctx.beginPath(); ctx.moveTo(x-R*.75*s,y+R*.35*s); ctx.lineTo(x+R*1.55*s,y+R*1.1*s); ctx.lineTo(x+R*.8*s,y-R*.3*s); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x,y+R*.08*s,R*s*1.04,R*s*.8,0,0,7); ctx.fillStyle='rgba(12,4,4,.7)'; ctx.fill();
  const P=[]; for(let i=0;i<n;i++){ const a=i/n*Math.PI*2+.25; const rr=R*s*(.84+.16*Math.sin(i*2.3+1)); P.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr*.78]); }
  for(let i=0;i<n;i++){ const p=P[i],q=P[(i+1)%n]; const mx=(p[0]+q[0])/2-x, my=(p[1]+q[1])/2-y; const d=Math.hypot(mx,my)||1; const lit=Math.max(0,Math.min(1,.5+(-mx*.75-my*.66)/d*.6)); const v=Math.round(52+168*lit*lit); ctx.fillStyle=`rgb(${v+8},${v},${Math.round(v*.9)})`; ctx.beginPath(); ctx.moveTo(p[0],p[1]); ctx.lineTo(q[0],q[1]); ctx.lineTo(ax,ay); ctx.closePath(); ctx.fill(); ctx.strokeStyle='rgba(14,10,8,.7)'; ctx.lineWidth=.9; ctx.stroke(); }
  ctx.strokeStyle='rgba(255,246,226,.75)'; ctx.lineWidth=1.1; ctx.beginPath(); ctx.moveTo(P[4][0],P[4][1]); ctx.lineTo(ax,ay); ctx.lineTo(P[6][0],P[6][1]); ctx.stroke();
  ctx.fillStyle='rgba(255,252,240,.95)'; ctx.beginPath(); ctx.arc(ax,ay,Math.max(1,R*.06*s),0,7); ctx.fill(); ctx.restore(); }
let z3Hot=null; function z3Red(){ return z3Hot||(z3Hot=mkSprite(64,radial([[0,'rgba(255,120,70,.95)'],[.4,'rgba(236,48,24,.5)'],[1,'rgba(190,20,10,0)']]))); }
Object.assign(ANIMD,{
 /* зъбът хлътва в гнездото си и се връща; буквата е издълбана в него и слиза заедно с него */
 th_press:{ under:(a,k,now)=>{ const i=a.o.i, t=TEETH[i]; if(!t) return; const C=z3Tooth(i), d=k<.35?easeO(k/.35):1-easeO((k-.35)/.65);
   if(C){ const s=1-.12*d, S=n=>ctx.drawImage(C.s,-C.w*n/2,-C.h*n/2,C.w*n,C.h*n), pr=wordSt().pressed; ctx.save(); ctx.translate(t.x,t.y); /* гнездото: тъмно към ръба, без очертание */ [[1.035,.22],[1.01,.4],[.98,.75]].forEach(([n,o])=>{ ctx.globalAlpha=Math.min(1,d*2.4)*o; S(n); }); ctx.globalAlpha=1; ctx.translate(0,2.6*d); ctx.scale(s,s); ctx.drawImage(C.c,-C.w/2,-C.h/2,C.w,C.h); z3Letter(i,now,pr.includes(i),0,0); ctx.globalAlpha=.5*d; S(1); ctx.restore(); const f=Z3_FR[i], F=f&&z3Tooth(f), u=TEETH[f]; if(F){ ctx.drawImage(F.c,u.x-F.w/2,u.y-F.h/2,F.w,F.h); z3Letter(f,now,pr.includes(f),u.x,u.y); } return; }
   const img=getImg(M.id); if(!img.complete||!img.naturalWidth) return; const s=1-.14*d; const fx=img.naturalWidth/W, fy=img.naturalHeight/H; const bx=t.x-t.rx-4,by=t.y-t.ry-4,bw=t.rx*2+8,bh=t.ry*2+8; ctx.beginPath(); ctx.ellipse(t.x,t.y,t.rx+3,t.ry+3,0,0,7); ctx.clip(); ctx.fillStyle=`rgba(24,4,4,${.85*d})`; ctx.fillRect(bx,by,bw,bh); ctx.translate(t.x,t.y+2*d); ctx.scale(s,s); ctx.translate(-t.x,-t.y); ctx.drawImage(img,bx*fx,by*fy,bw*fx,bh*fy,bx,by,bw,bh); ctx.fillStyle=`rgba(0,0,0,${.38*d})`; ctx.fillRect(bx,by,bw,bh); } },
 /* киселинна капка: пада от небцето (ударът е на 42% от времето) */
 th_acid:{ under:(a,k)=>{ if(k>=.42) return; const t=k/.42, z=cellW()*(3.1-.8*t); ctx.globalAlpha=.14+.5*t*t; ctx.drawImage(fxSoft('shade'),a.x-z/2,a.y-z/2,z,z); },
  over:(a,k,now)=>{ const g=plateGeom(M); const cw=g.cw; const x=a.x,y=a.y; const T=.42, D=z3Sh('drop'), P=z3Sh('splash');
   if(D&&P){ if(k<T){ /* буцата набъбва горе, откъсва се и се издължава, колкото по-бързо пада */ const t=k/T, v=Math.max(0,(t-.3)/.7), u=v*v, gr=Math.min(1,t/.34), f=t*5+(Math.round(x)&3), i=Math.floor(f), q=f-i, s=cw*2.5*(1.14-.18*u)*(.3+.7*Math.sin(gr*1.5708)), yb=y+cw*.42-(1-u)*cw*3.5, al=Math.min(1,t*6); const put=(j,o)=>{ const h=s*(.88+.36*u), w=s*.75*(1.1-.22*u); z3Pc(D,Z3_R.gob[j&3],x,yb-h*.48,w,h,.05*Math.sin(t*9),al*o); }; put(i,q<.5?1:2-2*q); put(i+1,q<.5?2*q:1); return; }
     const q=(k-T)*a.dur, S=[40,45,55,70,75,80,85,95], t=(k-T)/(1-T); let i=0,s=0; while(i<7&&q>s+S[i]) s+=S[i++]; const f=(q-s)/S[i]; fxSlabGlow({x:x-cw,y:y-g.ch,w:cw*2,h:g.ch*2},'206,250,120',.5*Math.max(0,1-q/320)); fxRing(x,y,cw*(.5+1.45*easeO(t)),'190,208,96',.5*(1-t)); if(f<1) z3Pc(P,[(i&3)*244,(i>>2)*244,244,244],x,y,cw*3.1*(1+.05*f),cw*3.1*(1+.05*f),(a.t0%628)/100,i<7?1:1-f); return; }
   if(k<T){ const t=k/T; ctx.fillStyle=`rgba(0,0,0,${.12+.34*t})`; ctx.beginPath(); ctx.ellipse(x,y,cw*(1.25-.3*t),cw*(1.1-.28*t),0,0,7); ctx.fill(); const r=cw*(2.1-1.5*t*t); const yy=y-(1-t)*(1-t)*cw*1.6; const gr=ctx.createRadialGradient(x-r*.3,yy-r*.3,r*.05,x,yy,r); gr.addColorStop(0,`rgba(245,255,170,${.3+.6*t})`); gr.addColorStop(.55,`rgba(176,224,60,${.22+.6*t})`); gr.addColorStop(1,`rgba(96,140,20,${.1+.5*t})`); ctx.fillStyle=gr; ctx.beginPath(); ctx.arc(x,yy,r,0,7); ctx.fill(); }
   else { const t=(k-T)/(1-T); const [c,r]=a.o.z; const fade=Math.max(0,1-t*1.15); ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.fillStyle=`rgba(176,236,60,${.5*Math.max(0,1-t*3)})`; ctx.fillRect(g.x0+c*g.cw,g.y0+r*g.ch,g.cw*2,g.ch*2); ctx.restore();
     for(let i=0;i<4;i++){ const R={x:g.x0+(c+i%2)*g.cw,y:g.y0+(r+(i>>1))*g.ch,w:g.cw,h:g.ch}; R.cx=R.x+R.w/2; R.cy=R.y+R.h/2; ctx.save(); ctx.globalAlpha=fade; drawAcidBlob(R,a.t0%100000+i*977,Math.min(1,.5+t*2.2),now,2); ctx.restore(); }
     ctx.strokeStyle=`rgba(210,255,110,${.7*(1-t)})`; ctx.lineWidth=3*(1-t)+.5; ctx.beginPath(); ctx.ellipse(x,y,cw*(.5+1.5*easeO(t)),cw*(.45+1.35*easeO(t)),0,0,7); ctx.stroke(); } } },
 /* каменен шип: езикът се издува и се цепи → шипът изскача → стои → прибира се, а езикът се затваря без следа */
 th_spike:{ under:(a,k)=>{ const ms=k*a.dur; if(z3Sh('wound')&&z3Sh('spike')) return; /* рисува ги drawTeeth, след браздите */
    const cw=plateGeom(M).cw; const fr=Math.min(1,ms/240); const al=ms<a.dur-350?1:Math.max(0,(a.dur-ms)/350); ctx.globalAlpha=al; strokeCracks(cracks('sp'+a.t0,a.t0%1e6+9,8,4),a.x,a.y,cw*1.25,fr,'rgba(18,8,8,.85)','rgba(240,210,200,.3)',1.5); },
   over:(a,k)=>{ const ms=k*a.dur; if(z3Spikes(a,ms,1)) return;
    const cw=plateGeom(M).cw; const r0=a.dur-1500, r1=a.dur-400; let s=0; if(ms>=240&&ms<410) s=1.18*easeO((ms-240)/170); else if(ms>=410&&ms<510) s=1.18-.18*((ms-410)/100); else if(ms>=510&&ms<r0) s=1; else if(ms>=r0&&ms<r1){ const e=(ms-r0)/(r1-r0); s=1-e*e*(3-2*e); } drawSpike(a.x,a.y,cw*.95,s,1); } },
 /* вярна буква: жарта в кръга пламва */
 th_ok:{ over:(a,k)=>{ ctx.globalCompositeOperation='lighter'; blit(SPR.fire,a.x,a.y,28+44*easeO(k),.85*(1-k)); if(!fxRing(a.x,a.y,13+36*easeO(k),'255,182,112',.75*(1-k))){ ctx.strokeStyle=`rgba(255,196,130,${.9*(1-k)})`; ctx.lineWidth=3*(1-k)+.5; ctx.beginPath(); ctx.arc(a.x,a.y,13+46*easeO(k),0,7); ctx.stroke(); } } },
 /* грешна буква: кръговете лумват червено, а устата се закашля — топъл лъх и пръски слюнка навън */
 th_bad:{ over:(a,k)=>{ ctx.globalCompositeOperation='lighter'; PAL.forEach(([x,y],i)=>blit(z3Red(),x,y,24+13*k,Math.pow(1-k,1.2)*(.86+.14*Math.sin(k*40+i*2)))); ctx.globalCompositeOperation='source-over';
   const e=fxT('mist','255,216,190'), d=z3Sh('drool'), q=prng(a.t0>>>0), u=easeO(k); if(e) for(let j=0;j<6;j++){ const an=(j-2.5)*.34+(q()-.5)*.2, L=40+270*u*(.8+.4*q()), z=70+250*u; fxR(e,j,513+Math.sin(an)*L,545+Math.cos(an)*L,z,z*.7,an*.6+j,.4*Math.min(1,k*9)*Math.pow(1-k,1.3)); }
   if(d) for(let j=0;j<16;j++){ const an=(q()-.5)*1.7, L=120+380*q(), T=.42+.3*q(), z=3.6+5*q(), p=k/T, x=513+Math.sin(an)*L*Math.min(1,p), y=540+Math.cos(an)*L*Math.min(1,p); if(p<1) z3Pc(d,Z3_R.spit[j%3],x,y-Math.sin(p*Math.PI)*52,z,z*1.6,Math.PI-an,.9*Math.min(1,p*8)); else z3Pc(d,Z3_R.spit[5+(j&1)],x,y,z*2.1,z*1.25,0,.75*Math.max(0,1-(k-T)/(1-T))); } } },
 th_bell:{ over:(a,k)=>{ ctx.globalCompositeOperation='lighter'; for(let i=0;i<3;i++){ const t=k*1.4-i*.2; if(t<0||t>1) continue; const r=BELL.r*(.8+2.8*t); if(!fxRing(a.x,a.y,r,'176,132,92',[.3,.17,.1][i]*Math.min(1,t*6)*Math.pow(1-t,1.2))){ ctx.strokeStyle=`rgba(255,214,150,${.7*(1-t)})`; ctx.lineWidth=3*(1-t)+.6; ctx.beginPath(); ctx.arc(a.x,a.y,r,0,7); ctx.stroke(); } } blit(SPR.fire,a.x,a.y+40,70,.3*(1-k)); } },
 th_open:{ over:(a,k)=>{ const u=easeO(k); ctx.globalCompositeOperation='lighter'; blit(SPR.fire,a.x,a.y-20,90+230*u,.62*Math.min(1,k*7)*Math.pow(1-k,1.1)); if(k<.9) fxRing(513,188,18+118*Math.min(1,k*1.15),'255,112,40',.34*Math.min(1,k*6)*(1-k/.9),1.2); ctx.globalCompositeOperation='source-over'; const e=fxT('mist','255,176,118'); if(e) for(let j=0;j<5;j++){ const t=k*1.5-j*.1; if(t<=0||t>=1) continue; const o=(j-2)*.3; fxR(e,j,513+Math.sin(o)*230*t,240+Math.cos(o)*250*t,90+230*t,(90+230*t)*.66,o+j,.34*Math.sin(Math.PI*t)); } } }
});
Object.assign(PFX,{
 th_press:(x,y,o,w)=>{ addAnim('th_press',x,y,o,560); sfx('close'); shake=Math.max(shake,3); const t=TEETH[o.i]||{rx:26,ry:36}; for(let i=0;i<3;i++) parts.push({k:'dust',x:x+rnd(-10,10),y:y+rnd(-10,10),vx:rnd(-.3,.3),vy:rnd(-.4,0),g:0,r:rnd(4,7),l:rnd(25,45),a:.16}); /* слюнката се изцежда по ръба на венеца */ for(let i=0;i<9;i++){ const an=rnd(0,6.28); parts.push({k:'bubble',x:x+Math.cos(an)*t.rx*1.03,y:y+Math.sin(an)*t.ry*1.03,vx:0,vy:0,g:0,r:rnd(.3,.9),l:rnd(18,34),a:.7,col:'236,214,206',delay:Math.floor(rnd(2,16))}); } },
 th_ok:(x,y,o,w)=>{ addAnim('th_ok',x,y,o,900); addLight(x,y,w*4,'255,196,130',.7,900); sfx('tell'); sparks(x,y,9,'255,170,90',{sp0:.5,sp1:2,l0:14,l1:34}); floatT(x,y+w*.4,'„'+(o.l||'')+'…“','#ffcf9c',120,1); },
 th_bad:(x,y,o,w)=>{ addAnim('th_bad',x,y,o,1100); /* угасналите кръгове изпускат дим */ PAL.slice(0,z3P.n||z3P.was).forEach(([a,b])=>steam(a,b,2,{spread:5,r0:4,r1:7,a:.3,spr:'smoke',vz0:.3,vz1:.7,delay:24})); shake=Math.max(shake,14); vflash('224,72,60',.75); sfx('slam'); addLight(x,y,w*7,'255,70,50',.7,1000); floatT(x,y+w*.4,'ГРЕШНА БУКВА','#ff9488',200,1); },
 th_bell:(x,y,o,w)=>{ addAnim('th_bell',x,y,o,1500); z3Bt=Date.now(); /* от свода се рони прах */ for(let i=0;i<9;i++) parts.push({k:'dust',x:x+rnd(-70,70),y:y-rnd(60,92),vx:rnd(-.12,.12),vy:rnd(.15,.7),g:.004,r:rnd(8,15),l:rnd(50,95),a:.1,delay:Math.floor(rnd(0,14))}); debris(x,y+60,7,{sp0:.1,sp1:.6,vz0:0,vz1:.4,z0:110,z1:140,r0:.6,r1:1.5,spread:62,delay:16}); shake=Math.max(shake,8); sfx('bell'); addLight(x,y,w*5,'255,200,130',.8,1400); },
 th_open:(x,y,o,w)=>{ addAnim('th_open',x,y,o,2600); addLight(x,y,w*9,'255,160,80',.9,2600); sfx('rumble'); for(let i=0;i<50;i++) parts.push({k:'ember2',x:x+rnd(-60,60),y:y+rnd(-30,40),vx:rnd(-.6,.6),vy:rnd(.2,1.8),g:0,fr:.985,r:rnd(.7,1.9),l:rnd(60,130),a:1,delay:Math.floor(rnd(0,40))}); debris(x,y-10,26,{sp0:.6,sp1:2.4,vz0:1,vz1:3.6,r0:.8,r1:2.6,spread:44,delay:46}); for(let i=0;i<12;i++) parts.push({k:'dust',x:x+rnd(-70,70),y:y+rnd(-50,50),vx:rnd(-.5,.5),vy:rnd(-.1,.7),g:0,fr:.98,r:rnd(9,18),l:rnd(60,110),a:.26,delay:Math.floor(rnd(0,50))}); floatT(x,y+w*2.2,'ГЪРЛОТО Е ОТВОРЕНО','#ffcf9c',700,1); cineFocus(x,y+w*3,12,4200); },
 /* задействани зъби: по една анимация за всяка зона + изходът за всяко пулче */
 th_fire:(x,y,o,w)=>{ const f=o.f||[]; const many=f.length>1; stainLocal={id:o.sid,at:Date.now(),f}; let anyAcid=false, cx=0, cy=0;
   f.forEach((i,n)=>{ const t=TEETH[i]; if(!t) return; const [zx,zy]=zoneCenter(i); cx+=zx; cy+=zy; const d=many?n*110:0;
     if(t.j==='lo'){ anyAcid=true; ANIM.push({type:'th_acid',x:zx,y:zy,o:{z:t.z,i},t0:Date.now()+d,dur:1700});
       later(d+714,()=>{ sfx('acid'); shake=Math.max(shake,6); addLight(zx,zy,w*3,'170,240,60',.75,1500); for(let j=0;j<26;j++){ const an=rnd(0,7), sp=rnd(.5,2.2); parts.push({k:'acid',x:zx+rnd(-w*.3,w*.3),y:zy+rnd(-w*.3,w*.3),vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,g:0,r:rnd(1,2.4),l:200,a:.95,z:0,vz:rnd(1.4,3.6),gz:-.15}); } steam(zx,zy,8,{spread:w*.7,r0:6,r1:12,a:.28,spr:'vapor',vz0:.3,vz1:.8,delay:30}); }); }
     else { ANIM.push({type:'th_spike',x:zx,y:zy,o:{z:t.z,i},t0:Date.now()+d,dur:5200});
       later(d+238,()=>{ sfx('stone'); shake=Math.max(shake,12); addLight(zx,zy,w*2.6,'255,244,224',.6,500); debris(zx,zy,22,{sp0:1,sp1:3.6,vz0:2,vz1:5.5,r0:.9,r1:2.8,spread:w*.5}); for(let j=0;j<10;j++) parts.push({k:'dust',x:zx+rnd(-w,w),y:zy+rnd(-w,w),vx:rnd(-.8,.8),vy:rnd(-.8,.8),g:0,fr:.95,r:rnd(8,16),l:rnd(40,70),a:.3}); }); } });
   if(f.length) cineFocus(cx/f.length,cy/f.length,many?13:8,f.some(i=>TEETH[i]&&TEETH[i].j==='up')?5600:3300);
   (o.tk||[]).forEach(k=>{ const th=k.a?714:238;
     if(k.ok){ tokHopD(k.id,Math.max(0,th-220),w*.45,1,520); floatT(k.x,k.y,k.ft,k.ft==='ИЗБЯГВА'?FT.good:FT.half,th+120); }
     else if(k.a){ tokTint(k.id,th,1700,'170,255,60',.6,1); tokShake(k.id,th,900,2); for(let i=0;i<5;i++) later(th+80+i*230,()=>steam(k.x,k.y,2,{spread:w*.2,r0:4,r1:8,a:.3,spr:'vapor',vz0:.4,vz1:.9})); later(th,()=>vflash('150,232,60',.6)); floatT(k.x,k.y,k.ft,FT.bad,th+140,1); }
     else { tokHopD(k.id,th,w*.7,1,620); tokTint(k.id,th,450,'255,250,235',.8); tokShake(k.id,th+620,260,2); later(th,()=>vflash('235,225,205',.7)); floatT(k.x,k.y,k.ft,FT.bad,th+140,1); } }); }
});
/* издълбана буква: тъмен улей с вътрешна сянка горе-ляво и светъл ръб долу-дясно; натиснатата е пълна с жар */
const GLY={};
function glyph(l,fs,used){ const key=l+'|'+Math.round(fs)+'|'+(used?1:0); if(GLY[key]) return GLY[key]; const k=4, px=fs*k, pad=Math.ceil(px*.3), Sz=Math.ceil(px)+pad*2; const mk=()=>{ const c=document.createElement('canvas'); c.width=c.height=Sz; return c; }; const font=`700 ${px}px 'Playfair Display',Georgia,serif`;
  const put=(x,col,dx,dy)=>{ x.font=font; x.textAlign='center'; x.textBaseline='middle'; x.fillStyle=col; x.fillText(l,Sz/2+(dx||0),Sz/2+(dy||0)); if(used){ /* жарта прелива над улея: буквата е по-плътна и се чете отдалеч */ x.lineWidth=px*.055; x.lineJoin='round'; x.strokeStyle=col; x.strokeText(l,Sz/2+(dx||0),Sz/2+(dy||0)); } };
  const A=mk(), a=A.getContext('2d'); const gr=a.createLinearGradient(0,pad,0,Sz-pad);
  if(used){ gr.addColorStop(0,'#c23a0a'); gr.addColorStop(.32,'#f56a1c'); gr.addColorStop(.68,'#ffa643'); gr.addColorStop(1,'#ffdc98'); } else { gr.addColorStop(0,'rgba(18,9,5,.92)'); gr.addColorStop(1,'rgba(62,38,24,.8)'); }
  put(a,gr);
  const B=mk(), b=B.getContext('2d'); b.fillStyle='#000'; b.fillRect(0,0,Sz,Sz); b.globalCompositeOperation='destination-out'; put(b,'#000');
  a.save(); a.globalCompositeOperation='source-atop'; a.shadowColor=used?'rgba(96,16,0,.8)':'rgba(0,0,0,1)'; a.shadowBlur=px*.07; a.shadowOffsetX=Sz*2+px*.055; a.shadowOffsetY=px*.075; a.drawImage(B,-Sz*2,0); a.shadowColor=used?'rgba(255,226,180,.6)':'rgba(255,224,196,.22)'; a.shadowBlur=px*.04; a.shadowOffsetX=Sz*2-px*.03; a.shadowOffsetY=-px*.035; a.drawImage(B,-Sz*2,0); a.restore();
  const C=mk(), c=C.getContext('2d'); const d=px*.034; if(used){ /* овъглено около жарта */ c.shadowColor='rgba(24,4,0,.95)'; c.shadowBlur=px*.13; put(c,'rgba(30,6,2,.9)'); put(c,'rgba(30,6,2,.9)'); c.shadowColor='transparent'; c.shadowBlur=0; } else { put(c,'rgba(255,247,230,.72)',d,d*1.25); put(c,'rgba(16,6,3,.42)',-d*.7,-d*.85); } c.globalCompositeOperation='destination-out'; put(c,'#000'); c.globalCompositeOperation='source-over'; c.drawImage(A,0,0);
  const h=document.createElement('canvas'); h.width=h.height=Math.ceil(Sz/2); const hg=h.getContext('2d'); hg.imageSmoothingQuality='high'; hg.drawImage(C,0,0,h.width,h.height); return GLY[key]={c:C,h,S:Sz/k}; }
try{ if(document.fonts&&document.fonts.ready) document.fonts.ready.then(()=>{ for(const k in GLY) delete GLY[k]; }); }catch(e){}
/* --- играчите натискат зъб от своя екран: само през прозорец за потвърждение --- */
function askTooth(i){ if(!IS_PLAYER||!M.teeth) return; const w=wordSt(); const pm=S.pmode||'auto'; if(pm==='off'){ toast('Водещият е спрял действията засега.'); return; } if(w.solved){ toast('Гърлото вече е отворено.'); return; } if((MS().pend||[]).some(p=>p.kind==='teeth')){ toast('Първо спасителното хвърляне.'); return; } if((S.preq||[]).some(q=>q.k==='tooth')){ toast('Предишното натискане чака Водещия.'); return; }
  const bell=i<0, t=TEETH[i];
  askConfirm({icon:bell?'🔔':t.l, title:bell?'Удряте камбаната?':`Натискате зъб „${t.l}“?`, text:(bell?'Мъжецът на бога.':jawName(t)[0].toUpperCase()+jawName(t).slice(1)+'.')+' Връщане назад няма.', yes:bell?'🔔 Удари':'⬇ Натисни',
    onYes:()=>{ if(playerAsk('tooth',{i})&&(S.pmode||'auto')!=='ask') toast(i<0?'Камбаната…':`Зъб „${TEETH[i].l}“…`); }}); }
function doPTooth(d){ const who=reqWho(d); if(d.i<0) ringBell(who); else if(TEETH[d.i]) pressTooth(d.i,who); }
/* --- панел за Водещия --- */
function teethPanel(){ const ms=MS(); const w=wordSt(); let h=`<div class="card" style="border-color:#5a4320"><div class="zhead"><div class="ticon">🦷</div><div class="tname">Зъбите и думата</div><span class="pill">${w.solved?'решено':w.ready?'чака камбаната':'опит '+((w.tries||0)+1)}</span></div>`;
  h+=`<div class="wordrow">${WORD.split('').map((ch,k)=>`<span class="wl ${k<w.prog?'on':k===w.prog&&!w.ready&&!w.solved?'next':''}">${ch}</span>`).join('')}</div>`;
  if((ms.pend||[]).some(p=>p.kind==='teeth')) h+=`<p style="margin:6px 0 0;font-size:12px;color:#f3c977">⏳ Чака спасително хвърляне — виж прозореца върху картата.</p>`;
  const row=(lab,from,to)=>`<div class="tgrid"><span class="muted">${lab}</span>${TEETH.slice(from,to).map((t,k)=>{ const i=from+k; return `<button class="tb1 ${i===selTooth?'sel':''} ${w.pressed.includes(i)?'used':''}" onclick="selectTooth(${i})">${t.l}</button>`; }).join('')}</div>`;
  h+=row('Горни',16,30)+row('Долни',0,16);
  if(selTooth>=0){ const t=TEETH[selTooth]; const [c,r]=t.z; h+=`<div class="card" style="margin:8px 0 4px;border-color:${t.j==='lo'?'#b6e04c':'#c3cbe0'}"><div class="zhead"><div class="ticon">${t.j==='lo'?'💧':'🗡'}</div><div class="tname">Зъб „${t.l}“ — ${jawName(t)}</div></div><p class="muted" style="margin:6px 0">${t.j==='lo'?'Капка киселина пада':'Каменен шип изскача'} в квадрати ${c+1}–${c+2} / ${r+1}–${r+2} на езика (очертани на картата само за теб).${t.j==='up'?' До горен зъб се стига с катерене, повдигане или магия.':''}</p><div class="row"><button class="btn sm danger" onclick="pressTooth(${selTooth})">⬇ Натисни зъба</button><button class="btn sm" onclick="selTooth=-1;buildTraps()">Откажи</button></div></div>`; }
  else h+=`<p class="muted" style="margin:8px 0 0">Кликни зъб на картата или буква тук, после „Натисни зъба“. Зъбът удря своите 4 квадрата всеки път — и при вярна буква.</p>`;
  h+=`<div class="row"><button class="btn sm ${selBell?'on':''} ${w.ready?'ok':''}" onclick="ringBell()">🔔 Удари камбаната</button><button class="btn sm ${showZones?'on':''}" onclick="showZones=!showZones;buildTraps()">👁 Всички зони</button><button class="btn sm warn" onclick="askConfirm({icon:'↺',title:'Нулираш думата?',text:'Натиснатите букви и чакащото хвърляне се изчистват. „↶ Назад“ ги връща.',yes:'↺ Нулирай',onYes:()=>resetWord()})">↺ Нулирай думата</button><button class="btn sm ${S.cine===false?'':'on'}" title="Екранът за играчите приближава мястото на удара" onclick="S.cine=(S.cine===false);save(true);buildTraps()">🎥 Кино-камера</button></div>`;
  h+=`<div class="kv" style="margin-top:10px"><div>Ловкост DC</div><div><input type="number" min="5" max="30" value="${+w.dc||14}" onchange="wordSt().dc=Math.max(1,+this.value||14);save(true)" style="width:80px"></div><div>Щета</div><div><input type="text" value="${esc(w.dmg||'2d6')}" onchange="if(roll(this.value)){wordSt().dmg=this.value.replace(/\\s/g,'');save(true)}else{toast('Формат: 2d6 или 3d8+2');this.value=wordSt().dmg}" style="width:80px"></div><div>При успех</div><div><button class="btn sm ${w.half!==false?'on':''}" onclick="wordSt().half=!(wordSt().half!==false);save(true);buildTraps()">${w.half!==false?'половин щета':'без щета'}</button></div></div></div>`;
  return h; }
function teethLights(now){ const w=wordSt(); const cw=cellW(); const b=z3Ex(now); lightPool(THROAT.x,THROAT.y,cw*(w.solved?7:4.2),'255,128,64',w.solved?.75:.24+.1*b); lightPool(BELL.x,BELL.y,cw*2,'255,200,140',w.ready&&!w.solved?.35+.2*Math.sin(now/520):.12); PAL.forEach(([x,y],k)=>{ if(k<w.prog) lightPool(x,y,cw*1.5,'255,190,124',.3); }); if(w.stain&&w.stain.f&&!(stainLocal&&stainLocal.id===w.stain.id&&Date.now()-stainLocal.at<900)) w.stain.f.forEach(i=>{ const [x,y]=zoneCenter(i); lightPool(x,y,cw*1.9,'172,214,86',.26+.05*Math.sin(now/900+i)); }); }
/* чака се хвърлянето: над квадратите натежава капка и от небцето се точат нишки, или езикът се издува там, откъдето ще излязат шиповете */
function drawTeethPend(p,now,pu){ const g=plateGeom(M), w=g.cw, pv=.5+.5*Math.sin(now/560), V=z3Sh('wound'); p.fires.forEach(i=>{ const t=TEETH[i]; const [c,r]=t.z; const x=g.x0+c*w,y=g.y0+r*g.ch,X=x+w,Y=y+g.ch, lo=t.j==='lo', rgb=lo?'190,226,92':'255,214,184', gl=lo?1:.62; if(fxOff(X,Y,70)) return;
  if(lo){ const z=w*(2.75-.2*pv+.04*Math.sin(now/90)); ctx.globalAlpha=.42+.16*pv; ctx.drawImage(fxSoft('shade'),X-z/2,Y-z/2,z,z); ctx.globalAlpha=1; if(Math.random()<.05) steam(X,Y,1,{spread:w*.8,r0:4,r1:8,a:.15,spr:'vapor',vz0:.2,vz1:.5}); }
  else if(V){ z3Spots(i).forEach((q,j)=>{ const u=.5+.5*Math.sin(now/480-j*1.3); z3Wound(V,q.v,.55+1.05*u,q.x,q.y-q.S*.06-1.2*u,q.S*(.9+.12*u),1); }); if(Math.random()<.06) debris(X,Y,1,{sp0:.1,sp1:.5,vz0:.7,vz1:1.7,r0:.5,r1:1.1,spread:w*.9,l0:26,l1:46}); }
  fxSlabGlow({x,y,w:w*2,h:g.ch*2},rgb,(.42+.36*pv)*gl); for(let q=0;q<4;q++) fxSlabGlow({x:x+(q&1)*w,y:y+(q>>1)*g.ch,w,h:g.ch},rgb,(.13+.15*pv)*gl); }); }
const Z3_TH=[[-.55,.66,0,1900],[.48,-.34,1,2300],[.06,.22,2,2100],[.62,.74,3,2600],[-.6,-.5,1,2800]];
function z3Drip(now){ const q=MS().pend; if(!q||!q.length) return; const e=z3Sh('drop'), P=z3Sh('splash'), w=cellW(); if(!e||!P) return;
  q.forEach(p=>{ if(p.kind==='teeth') p.fires.forEach(i=>{ if(TEETH[i].j!=='lo') return; const [X,Y]=zoneCenter(i); if(fxOff(X,Y-w,w*2.6)||!revealedAt(X,Y)) return;
    Z3_TH.forEach(([ox,oy,n,T],j)=>{ const t=((now+i*613+j*877)%T)/T, x=X+ox*w, y=Y+oy*w, top=y-w*2.3, u=Math.min(1,t/.68), yb=y-w*(1.05-.8*u*u), sz=w*.34;
      if(t<.68) z3Pc(e,Z3_R.thread[n],x+Math.sin(now/700+j)*1.2,(top+yb)/2,w*.34,yb-top,0,Math.min(1,t*7));
      else { const f=(t-.68)/.32, h=(yb-top)*(1-.5*Math.min(1,f*3)); z3Pc(e,[Z3_R.thread[n][0],218,35,120],x,top+h/2*.62,w*.3,h*.62,0,Math.max(0,1-f*2.6));
        if(f<.38){ const v=f/.38; z3Pc(e,Z3_R.gob[j&3],x,yb+(y-yb)*v*v-sz*.4,sz*.8,sz*(1+.5*v),0,1); } else { const v=(f-.38)/.62, m=Math.min(6,3+Math.floor(v*4)); z3Pc(P,[(m&3)*244,(m>>2)*244,244,244],x,y,w*(.5+.16*v),w*(.38+.12*v),0,.9*(1-v*v)); } } }); }); }); }
