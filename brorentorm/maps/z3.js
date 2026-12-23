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
  enter(){ selTooth=-1; selBell=false; hovTooth=-1; hovBell=false; },
  leave(){ selTooth=-1; selBell=false; hovTooth=-1; hovBell=false; },
  grid(){ drawTongueGrid(); return true; },
  drawUnder(now){ drawTeeth(now); },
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
/* --- рисуване --- */
function drawTongueGrid(){ const g=plateGeom(M); ctx.save(); ctx.strokeStyle='rgba(255,236,224,.2)'; ctx.lineWidth=1/cam.s; ctx.beginPath(); for(let r=0;r<g.rows&&r<TMASK.length;r++) for(let c=0;c<g.cols;c++){ if(TMASK[r][c]==='#') ctx.rect(g.x0+c*g.cw,g.y0+r*g.ch,g.cw,g.ch); } ctx.stroke(); ctx.restore(); }
function drawTeeth(now){ const w=wordSt(); const g=plateGeom(M); ctx.save();
  /* гърлото: отворено след думата */
  if(w.solved){ ctx.save(); ctx.globalCompositeOperation='lighter'; const p=.75+.25*Math.sin(now/600); blit(SPR.fire,THROAT.x,THROAT.y,150,.75*p); blit(SPR.mouth,THROAT.x,THROAT.y-10,230,.9*p); ctx.restore(); if(Math.random()<.3) parts.push({k:'ember2',x:THROAT.x+rnd(-50,50),y:THROAT.y+rnd(-20,30),vx:rnd(-.3,.3),vy:rnd(-.2,.9),g:0,fr:.99,r:rnd(.6,1.6),l:rnd(50,110),a:1}); }
  /* киселината остава по плочките, докато не се натисне следващият зъб */
  if(w.stain&&w.stain.f){ const loc=stainLocal&&stainLocal.id===w.stain.id?stainLocal:null; w.stain.f.forEach(i=>{ const t=TEETH[i]; if(!t) return; const ord=loc?Math.max(0,(loc.f||[]).indexOf(i)):0; const k=loc?Math.max(0,Math.min(1,(Date.now()-loc.at-((loc.f||[]).length>1?ord*110:0)-800)/600)):1; if(k<=0) return; const [c,r]=t.z; const x=g.x0+c*g.cw,y=g.y0+r*g.ch; ctx.save(); ctx.globalAlpha=k; ctx.fillStyle='rgba(140,214,40,.26)'; ctx.fillRect(x,y,g.cw*2,g.ch*2); for(let q=0;q<4;q++){ const R={x:x+(q%2)*g.cw,y:y+(q>>1)*g.ch,w:g.cw,h:g.ch}; R.cx=R.x+R.w/2; R.cy=R.y+R.h/2; drawAcidBlob(R,i*7919+q*977+13,1.12,now,2); } ctx.strokeStyle='rgba(206,250,110,.8)'; ctx.lineWidth=1.6; ctx.strokeRect(x+1,y+1,g.cw*2-2,g.ch*2-2); ctx.restore(); }); }
  /* Водещ: зони (избраният зъб или всички) */
  if(!IS_PLAYER){ const list=showZones?TEETH.map((t,i)=>i):(selTooth>=0?[selTooth]:[]); list.forEach(i=>{ const t=TEETH[i]; const [c,r]=t.z; const x=g.x0+c*g.cw,y=g.y0+r*g.ch; const col=t.j==='lo'?'182,224,76':'195,203,224'; const sel=i===selTooth; ctx.fillStyle=`rgba(${col},${sel?.22:.1})`; ctx.fillRect(x+1,y+1,g.cw*2-2,g.ch*2-2); ctx.setLineDash([5/cam.s,4/cam.s]); ctx.lineWidth=(sel?2.2:1.2)/cam.s; ctx.strokeStyle=`rgba(${col},${sel?.95:.6})`; ctx.strokeRect(x+1.5,y+1.5,g.cw*2-3,g.ch*2-3); ctx.setLineDash([]); ctx.font=`800 ${g.cw*.5}px Manrope,system-ui,sans-serif`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle=`rgba(${col},${sel?.95:.7})`; ctx.fillText(t.l,x+g.cw,y+g.ch); }); }
  /* седемте кръга на небцето */
  PAL.forEach(([x,y],k)=>{ const lit=k<w.prog; ctx.beginPath(); ctx.arc(x,y,13,0,7); ctx.fillStyle=lit?'rgba(40,26,8,.9)':'rgba(6,4,4,.78)'; ctx.fill(); ctx.lineWidth=1.6; ctx.strokeStyle=lit?'rgba(246,220,146,.95)':'rgba(170,150,130,.35)'; ctx.stroke();
    if(lit){ ctx.save(); ctx.globalCompositeOperation='lighter'; blit(SPR.fire,x,y,26+3*Math.sin(now/300+k),.55); ctx.restore(); ctx.font='800 15px Manrope,system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle='#f6dc92'; ctx.fillText(WORD[k],x,y+1); } });
  /* буквите по зъбите — издълбани в камъка */
  TEETH.forEach((t,i)=>{ const fs=Math.min(t.rx,t.ry)*1.02; const used=w.pressed.includes(i); const G=glyph(t.l,fs,used); if(used){ ctx.save(); ctx.globalCompositeOperation='lighter'; blit(SPR.fire,t.x,t.y+1,fs*.95,.22+.06*Math.sin(now/400+i)); ctx.restore(); } ctx.drawImage(G.c,t.x-G.S/2,t.y+1-G.S/2,G.S,G.S);
    if(i===hovTooth&&i!==selTooth){ ctx.beginPath(); ctx.ellipse(t.x,t.y,t.rx+3,t.ry+3,0,0,7); ctx.lineWidth=1.6/cam.s; ctx.strokeStyle='rgba(255,236,190,.6)'; ctx.stroke(); }
    if(!IS_PLAYER&&i===selTooth){ ctx.beginPath(); ctx.ellipse(t.x,t.y,t.rx+4,t.ry+4,0,0,7); ctx.lineWidth=2.4/cam.s; ctx.strokeStyle='#e8c56c'; ctx.stroke(); } });
  if(hovBell&&!selBell){ ctx.beginPath(); ctx.arc(BELL.x,BELL.y,BELL.r,0,7); ctx.lineWidth=1.6/cam.s; ctx.strokeStyle='rgba(255,236,190,.6)'; ctx.stroke(); }
  if(!IS_PLAYER&&selBell){ ctx.beginPath(); ctx.arc(BELL.x,BELL.y,BELL.r,0,7); ctx.lineWidth=2.4/cam.s; ctx.strokeStyle='#e8c56c'; ctx.stroke(); }
  ctx.restore(); }
/* каменен шип, видян отгоре */
function drawSpike(x,y,R,s,al){ if(s<=.01) return; const n=8; const ax=x-R*.1*s, ay=y-R*.66*s; ctx.save(); ctx.globalAlpha=al;
  /* сянка, хвърлена надолу-надясно */
  ctx.fillStyle='rgba(0,0,0,.5)'; ctx.beginPath(); ctx.moveTo(x-R*.75*s,y+R*.35*s); ctx.lineTo(x+R*1.55*s,y+R*1.1*s); ctx.lineTo(x+R*.8*s,y-R*.3*s); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x,y+R*.08*s,R*s*1.04,R*s*.8,0,0,7); ctx.fillStyle='rgba(12,4,4,.7)'; ctx.fill();
  const P=[]; for(let i=0;i<n;i++){ const a=i/n*Math.PI*2+.25; const rr=R*s*(.84+.16*Math.sin(i*2.3+1)); P.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr*.78]); }
  for(let i=0;i<n;i++){ const p=P[i],q=P[(i+1)%n]; const mx=(p[0]+q[0])/2-x, my=(p[1]+q[1])/2-y; const d=Math.hypot(mx,my)||1; const lit=Math.max(0,Math.min(1,.5+(-mx*.75-my*.66)/d*.6)); const v=Math.round(52+168*lit*lit); ctx.fillStyle=`rgb(${v+8},${v},${Math.round(v*.9)})`; ctx.beginPath(); ctx.moveTo(p[0],p[1]); ctx.lineTo(q[0],q[1]); ctx.lineTo(ax,ay); ctx.closePath(); ctx.fill(); ctx.strokeStyle='rgba(14,10,8,.7)'; ctx.lineWidth=.9; ctx.stroke(); }
  ctx.strokeStyle='rgba(255,246,226,.75)'; ctx.lineWidth=1.1; ctx.beginPath(); ctx.moveTo(P[4][0],P[4][1]); ctx.lineTo(ax,ay); ctx.lineTo(P[6][0],P[6][1]); ctx.stroke();
  ctx.fillStyle='rgba(255,252,240,.95)'; ctx.beginPath(); ctx.arc(ax,ay,Math.max(1,R*.06*s),0,7); ctx.fill(); ctx.restore(); }
Object.assign(ANIMD,{
 th_press:{ under:(a,k)=>{ const t=TEETH[a.o.i]; const img=getImg(M.id); if(!t||!img.complete||!img.naturalWidth) return; const d=k<.35?easeO(k/.35):1-easeO((k-.35)/.65); const s=1-.14*d; const fx=img.naturalWidth/W, fy=img.naturalHeight/H; const bx=t.x-t.rx-4,by=t.y-t.ry-4,bw=t.rx*2+8,bh=t.ry*2+8; ctx.beginPath(); ctx.ellipse(t.x,t.y,t.rx+3,t.ry+3,0,0,7); ctx.clip(); ctx.fillStyle=`rgba(24,4,4,${.85*d})`; ctx.fillRect(bx,by,bw,bh); ctx.translate(t.x,t.y+2*d); ctx.scale(s,s); ctx.translate(-t.x,-t.y); ctx.drawImage(img,bx*fx,by*fy,bw*fx,bh*fy,bx,by,bw,bh); ctx.fillStyle=`rgba(0,0,0,${.38*d})`; ctx.fillRect(bx,by,bw,bh); } },
 /* киселинна капка: пада от небцето (ударът е на 42% от времето) */
 th_acid:{ over:(a,k,now)=>{ const g=plateGeom(M); const cw=g.cw; const x=a.x,y=a.y; const T=.42;
   if(k<T){ const t=k/T; ctx.fillStyle=`rgba(0,0,0,${.12+.34*t})`; ctx.beginPath(); ctx.ellipse(x,y,cw*(1.25-.3*t),cw*(1.1-.28*t),0,0,7); ctx.fill(); const r=cw*(2.1-1.5*t*t); const yy=y-(1-t)*(1-t)*cw*1.6; const gr=ctx.createRadialGradient(x-r*.3,yy-r*.3,r*.05,x,yy,r); gr.addColorStop(0,`rgba(245,255,170,${.3+.6*t})`); gr.addColorStop(.55,`rgba(176,224,60,${.22+.6*t})`); gr.addColorStop(1,`rgba(96,140,20,${.1+.5*t})`); ctx.fillStyle=gr; ctx.beginPath(); ctx.arc(x,yy,r,0,7); ctx.fill(); }
   else { const t=(k-T)/(1-T); const [c,r]=a.o.z; const fade=Math.max(0,1-t*1.15); ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.fillStyle=`rgba(176,236,60,${.5*Math.max(0,1-t*3)})`; ctx.fillRect(g.x0+c*g.cw,g.y0+r*g.ch,g.cw*2,g.ch*2); ctx.restore();
     for(let i=0;i<4;i++){ const R={x:g.x0+(c+i%2)*g.cw,y:g.y0+(r+(i>>1))*g.ch,w:g.cw,h:g.ch}; R.cx=R.x+R.w/2; R.cy=R.y+R.h/2; ctx.save(); ctx.globalAlpha=fade; drawAcidBlob(R,a.t0%100000+i*977,Math.min(1,.5+t*2.2),now,2); ctx.restore(); }
     ctx.strokeStyle=`rgba(210,255,110,${.7*(1-t)})`; ctx.lineWidth=3*(1-t)+.5; ctx.beginPath(); ctx.ellipse(x,y,cw*(.5+1.5*easeO(t)),cw*(.45+1.35*easeO(t)),0,0,7); ctx.stroke(); } } },
 /* каменен шип: пукнатини → изскача → стои → прибира се без следа */
 th_spike:{ under:(a,k)=>{ const cw=plateGeom(M).cw; const ms=k*a.dur; const fr=Math.min(1,ms/240); const al=ms<a.dur-350?1:Math.max(0,(a.dur-ms)/350); ctx.globalAlpha=al; strokeCracks(cracks('sp'+a.t0,a.t0%1e6+9,8,4),a.x,a.y,cw*1.25,fr,'rgba(18,8,8,.85)','rgba(240,210,200,.3)',1.5); },
   over:(a,k)=>{ const cw=plateGeom(M).cw; const ms=k*a.dur; const r0=a.dur-1500, r1=a.dur-400; let s=0; if(ms>=240&&ms<410) s=1.18*easeO((ms-240)/170); else if(ms>=410&&ms<510) s=1.18-.18*((ms-410)/100); else if(ms>=510&&ms<r0) s=1; else if(ms>=r0&&ms<r1){ const e=(ms-r0)/(r1-r0); s=1-e*e*(3-2*e); } drawSpike(a.x,a.y,cw*.95,s,1); } },
 th_ok:{ over:(a,k)=>{ ctx.globalCompositeOperation='lighter'; blit(SPR.fire,a.x,a.y,30+70*easeO(k),.9*(1-k)); ctx.strokeStyle=`rgba(246,220,146,${.9*(1-k)})`; ctx.lineWidth=3*(1-k)+.5; ctx.beginPath(); ctx.arc(a.x,a.y,13+46*easeO(k),0,7); ctx.stroke(); } },
 th_bad:{ over:(a,k)=>{ ctx.globalCompositeOperation='lighter'; PAL.forEach(([x,y])=>{ ctx.fillStyle=`rgba(255,70,50,${.7*(1-k)})`; ctx.beginPath(); ctx.arc(x,y,13+10*k,0,7); ctx.fill(); }); } },
 th_bell:{ over:(a,k)=>{ ctx.globalCompositeOperation='lighter'; for(let i=0;i<3;i++){ const t=k*1.4-i*.2; if(t<0||t>1) continue; ctx.strokeStyle=`rgba(255,214,150,${.7*(1-t)})`; ctx.lineWidth=3*(1-t)+.6; ctx.beginPath(); ctx.arc(a.x,a.y,BELL.r*(.6+2.6*t),0,7); ctx.stroke(); } blit(SPR.fire,a.x,a.y,70,.5*(1-k)); } },
 th_open:{ over:(a,k)=>{ ctx.globalCompositeOperation='lighter'; blit(SPR.fire,a.x,a.y,120+260*easeO(k),.85*(1-k*.7)); } }
});
Object.assign(PFX,{
 th_press:(x,y,o,w)=>{ addAnim('th_press',x,y,o,560); sfx('close'); shake=Math.max(shake,3); for(let i=0;i<6;i++) parts.push({k:'dust',x:x+rnd(-10,10),y:y+rnd(-10,10),vx:rnd(-.3,.3),vy:rnd(-.4,0),g:0,r:rnd(5,9),l:rnd(25,45),a:.22}); },
 th_ok:(x,y,o,w)=>{ addAnim('th_ok',x,y,o,900); addLight(x,y,w*4,'246,220,146',.7,900); sfx('tell'); floatT(x,y+w*.4,'„'+(o.l||'')+'…“','#f6dc92',120,1); },
 th_bad:(x,y,o,w)=>{ addAnim('th_bad',x,y,o,1100); shake=Math.max(shake,14); vflash('224,72,60',.75); sfx('slam'); addLight(x,y,w*7,'255,70,50',.7,1000); floatT(x,y+w*.4,'ГРЕШНА БУКВА','#ff9488',200,1); },
 th_bell:(x,y,o,w)=>{ addAnim('th_bell',x,y,o,1500); shake=Math.max(shake,8); sfx('bell'); addLight(x,y,w*5,'255,200,130',.8,1400); },
 th_open:(x,y,o,w)=>{ addAnim('th_open',x,y,o,2600); addLight(x,y,w*9,'255,160,80',.9,2600); sfx('rumble'); for(let i=0;i<50;i++) parts.push({k:'ember2',x:x+rnd(-60,60),y:y+rnd(-30,40),vx:rnd(-.6,.6),vy:rnd(.2,1.8),g:0,fr:.985,r:rnd(.7,1.9),l:rnd(60,130),a:1,delay:Math.floor(rnd(0,40))}); floatT(x,y+w*2.2,'ГЪРЛОТО Е ОТВОРЕНО','#f6dc92',700,1); cineFocus(x,y+w*3,12,4200); },
 /* задействани зъби: по една анимация за всяка зона + изходът за всяко пулче */
 th_fire:(x,y,o,w)=>{ const f=o.f||[]; const many=f.length>1; stainLocal={id:o.sid,at:Date.now(),f}; let anyAcid=false, cx=0, cy=0;
   f.forEach((i,n)=>{ const t=TEETH[i]; if(!t) return; const [zx,zy]=zoneCenter(i); cx+=zx; cy+=zy; const d=many?n*110:0;
     if(t.j==='lo'){ anyAcid=true; ANIM.push({type:'th_acid',x:zx,y:zy,o:{z:t.z},t0:Date.now()+d,dur:1700});
       later(d+714,()=>{ sfx('acid'); shake=Math.max(shake,6); addLight(zx,zy,w*3,'170,240,60',.75,1500); for(let j=0;j<26;j++){ const an=rnd(0,7), sp=rnd(.5,2.2); parts.push({k:'acid',x:zx+rnd(-w*.3,w*.3),y:zy+rnd(-w*.3,w*.3),vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,g:0,r:rnd(1,2.4),l:200,a:.95,z:0,vz:rnd(1.4,3.6),gz:-.15}); } steam(zx,zy,8,{spread:w*.7,r0:6,r1:12,a:.28,vz0:.3,vz1:.8,delay:30}); }); }
     else { ANIM.push({type:'th_spike',x:zx,y:zy,o:{z:t.z},t0:Date.now()+d,dur:5200});
       later(d+238,()=>{ sfx('stone'); shake=Math.max(shake,12); addLight(zx,zy,w*2.6,'255,244,224',.6,500); debris(zx,zy,22,{sp0:1,sp1:3.6,vz0:2,vz1:5.5,r0:.9,r1:2.8,spread:w*.5}); for(let j=0;j<10;j++) parts.push({k:'dust',x:zx+rnd(-w,w),y:zy+rnd(-w,w),vx:rnd(-.8,.8),vy:rnd(-.8,.8),g:0,fr:.95,r:rnd(8,16),l:rnd(40,70),a:.3}); }); } });
   if(f.length) cineFocus(cx/f.length,cy/f.length,many?13:8,f.some(i=>TEETH[i]&&TEETH[i].j==='up')?5600:3300);
   (o.tk||[]).forEach(k=>{ const th=k.a?714:238;
     if(k.ok){ tokHopD(k.id,Math.max(0,th-220),w*.45,1,520); floatT(k.x,k.y,k.ft,k.ft==='ИЗБЯГВА'?FT.good:FT.half,th+120); }
     else if(k.a){ tokTint(k.id,th,1700,'170,255,60',.6,1); tokShake(k.id,th,900,2); for(let i=0;i<5;i++) later(th+80+i*230,()=>steam(k.x,k.y,2,{spread:w*.2,r0:4,r1:8,a:.3,vz0:.4,vz1:.9})); later(th,()=>vflash('150,232,60',.6)); floatT(k.x,k.y,k.ft,FT.bad,th+140,1); }
     else { tokHopD(k.id,th,w*.7,1,620); tokTint(k.id,th,450,'255,250,235',.8); tokShake(k.id,th+620,260,2); later(th,()=>vflash('235,225,205',.7)); floatT(k.x,k.y,k.ft,FT.bad,th+140,1); } }); }
});
/* издълбана буква: тъмен улей с вътрешна сянка горе-ляво и светъл ръб долу-дясно */
const GLY={};
function glyph(l,fs,used){ const key=l+'|'+Math.round(fs)+'|'+(used?1:0); if(GLY[key]) return GLY[key]; const k=4, px=fs*k, pad=Math.ceil(px*.3), Sz=Math.ceil(px)+pad*2; const mk=()=>{ const c=document.createElement('canvas'); c.width=c.height=Sz; return c; }; const font=`700 ${px}px 'Playfair Display',Georgia,serif`;
  const put=(x,col,dx,dy)=>{ x.font=font; x.textAlign='center'; x.textBaseline='middle'; x.fillStyle=col; x.fillText(l,Sz/2+(dx||0),Sz/2+(dy||0)); };
  const A=mk(), a=A.getContext('2d'); const gr=a.createLinearGradient(0,pad,0,Sz-pad);
  if(used){ gr.addColorStop(0,'#a8690c'); gr.addColorStop(.55,'#efc04e'); gr.addColorStop(1,'#ffeeb0'); } else { gr.addColorStop(0,'rgba(18,9,5,.92)'); gr.addColorStop(1,'rgba(62,38,24,.8)'); }
  put(a,gr);
  const B=mk(), b=B.getContext('2d'); b.fillStyle='#000'; b.fillRect(0,0,Sz,Sz); b.globalCompositeOperation='destination-out'; put(b,'#000');
  a.save(); a.globalCompositeOperation='source-atop'; a.shadowColor=used?'rgba(80,34,0,.9)':'rgba(0,0,0,1)'; a.shadowBlur=px*.07; a.shadowOffsetX=Sz*2+px*.055; a.shadowOffsetY=px*.075; a.drawImage(B,-Sz*2,0); a.shadowColor=used?'rgba(255,250,220,.7)':'rgba(255,224,196,.22)'; a.shadowBlur=px*.04; a.shadowOffsetX=Sz*2-px*.03; a.shadowOffsetY=-px*.035; a.drawImage(B,-Sz*2,0); a.restore();
  const C=mk(), c=C.getContext('2d'); const d=px*.034; put(c,'rgba(255,247,230,.72)',d,d*1.25); put(c,'rgba(16,6,3,.42)',-d*.7,-d*.85); c.globalCompositeOperation='destination-out'; put(c,'#000'); c.globalCompositeOperation='source-over'; c.drawImage(A,0,0);
  return GLY[key]={c:C,S:Sz/k}; }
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
function teethLights(now){ const w=wordSt(); const cw=cellW(); const b=.5+.5*Math.sin(now/1700); lightPool(THROAT.x,THROAT.y,cw*(w.solved?7:4.2),'255,128,64',w.solved?.75:.24+.1*b); lightPool(BELL.x,BELL.y,cw*2,'255,200,140',w.ready&&!w.solved?.35+.2*Math.sin(now/260):.12); PAL.forEach(([x,y],k)=>{ if(k<w.prog) lightPool(x,y,cw*1.5,'246,214,140',.3); }); if(w.stain&&w.stain.f&&!(stainLocal&&stainLocal.id===w.stain.id&&Date.now()-stainLocal.at<900)) w.stain.f.forEach(i=>{ const [x,y]=zoneCenter(i); lightPool(x,y,cw*1.9,'150,232,60',.26+.05*Math.sin(now/300+i)); }); }
function drawTeethPend(p,now,pu){ const g=plateGeom(M); p.fires.forEach(i=>{ const t=TEETH[i]; const [c,r]=t.z; const x=g.x0+c*g.cw,y=g.y0+r*g.ch; const col=t.j==='lo'?'182,224,76':'225,228,240'; ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.fillStyle=`rgba(${col},${.06+.1*pu})`; ctx.fillRect(x,y,g.cw*2,g.ch*2); ctx.strokeStyle=`rgba(${col},${.4+.45*pu})`; ctx.lineWidth=2; ctx.strokeRect(x+1,y+1,g.cw*2-2,g.ch*2-2); ctx.restore(); }); }

