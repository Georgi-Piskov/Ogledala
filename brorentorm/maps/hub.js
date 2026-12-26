/* Хъб: кинематографичната карта, която показва на коя стъпка е партито. */
registerMap({ id:'hub', kind:'hub', order:0, title:'Устата на Броренторм', kicker:'Карта I · Входът', sub:'Той беше един от вас. Сега е бог — и е гладен.<br>Единственият път навътре минава през зъбите му.', img:'assets/head.jpg', video:'assets/intro_hub.mp4', W:1672, H:941, gridPx:46, grid:false,
 eyes:[[.447,.125],[.598,.118]], glow:[.526,.41], covers:[[.345,.735],[.435,.775],[.60,.77],[.69,.72]], lights:[],
 start:i=>[(.40+i*.033),(.975-((i%2)*.025))],
 /* три стъпки: мостът, стълбите с брадата, устата. Текстовете на старите седем зони са събрани по стъпки. */
 zones:[
 {id:'st1',n:1,name:'Мостът',battle:'z1',poly:[[.22,1],[.78,1],[.60,.80],[.44,.80]],read:'Пътят е по-стар от всяка държава, която познавате. Плочи, вдлъбнати от милиони стъпки, водят между коленичили фигури — не статуи, а хора, станали камък по средата на молитвата си. Факлите в оброчните купи горят, без някой да ги пали. Отпред, толкова голяма, че първо я мислите за планина, се издига глава. Очите ѝ светят в зелено. Устата ѝ е отворена. И чака.',dm:'<b>Коленичилите</b> са истински — провалили се поклонници, погълнати до глезена и вкаменени от Погледа. Пътят е пъзел с гладни плочи — <b>отвори battle map-а</b> за тази зона; там са признаците и правилата.'},
 {id:'st2',n:2,name:'Стълбите с брадата',battle:'z2',poly:[[.20,.80],[.80,.80],[.74,.635],[.64,.50],[.40,.50],[.27,.635]],read:'Пътят свършва в поле от срутени камъни — къдрици от брадата, паднали преди векове. Тук мъглата е по-рядка и усещате защо: двете зелени очи горе не просто светят. Те гледат. Светлината им бавно се плъзга по камъните като пръст, който брои.<br><br>Стъпалата са изсечени направо в къдриците на брадата — каменни въжета, дебели колкото човек, усукани едно през друго. Мъх покрива всяко второ стъпало. Някои къдрици звънтят кухо под крака. Високо горе, където стъпалата свършват, долната устна виси като балкон.',dm:'<b>Предверието — Погледът.</b> Лъчът на Погледа минава през зоната на всеки рунд (на battle map-а на зоната). Четири големи камъка дават <b>пълно укритие</b> (◯). Между две укрития ~20 фута — Атлетика DC 12, за да се стигне навреме.<br><b>Брадата.</b> Изкачване: <b>Атлетика DC 13 на всеки 20 фута</b> (труден терен). Провал с 5+ = падане. ~60 фута до устната. Две кухи къдрици (капани), мъх на горните стъпала.'},
 {id:'st3',n:3,name:'Устата',battle:'z3',poly:[[.40,.50],[.64,.50],[.61,.445],[.60,.395],[.59,.35],[.575,.295],[.48,.295],[.465,.35],[.455,.395],[.44,.445]],read:'Устната е широка колкото площад. Когато първият от вас стъпи на нея, камъкът под краката ви става топъл. После — глас. Не от устата. От самия камък, от цялата планина, отвсякъде.<br><br>Над входа висят зъби — колони от камък, нащърбени, всеки колкото врата. Между тях минава светлина отвътре — оранжева, топла, като огън в огнище. Един зъб липсва. Дупката е тъмна.<br><br>Подът на устата е гладък, влажен и леко наклонен навътре. Не е камък — или не съвсем. Под мъха има нещо, което прилича на кожа на език, а по ръбовете му капе слюнка, която съска по камъка.<br><br>В дъното на устата, където светлината свършва, виси камбана от камък — мъжецът на бога. Под нея гърлото се спуска надолу в тъмно. Въздухът оттам е топъл и мирише на... вечеря.',dm:'<b>Долната устна.</b> Първото същество на устната задейства <b>Гласа</b>. Броренторм говори <b>само в първо лице множествено число</b> („ние, коремът“) и нарича всичко с думи за храна — никога „ти“, само „хапка“, „парче“, „храна“. Религия DC 16: разпознават в речта човека, когото са познавали.<br><b>Зъбите.</b> Зъбите са <b>решетка</b>. Падат при грешен отговор, мълчание, удар по зъб или докосване. Проучване DC 15 показва жлебовете. Механизмът е в лявата част на устната — Крадски инструменти DC 17.<br><b>Езикът.</b> Езикът е <b>наклоняема плоча</b>. Центърът е полиран; по ръбовете има жлебове (Възприятие DC 12). Повече от едно средно същество в центъра = накланя се.<br><b>Мъжецът — гърлото.</b> Минаване под камбаната: <b>групова Скритост DC 14</b>. Всеки силен шум я удря. Оттук започва <b>Карта II — Гърлото</b>.'}],
 traps:[
 {id:'t1',zone:'z1',icon:'⬚',name:'Гладните плочи',x:.50,y:.90,desc:'Плочите на пътя. Около една четвърт от тях са гладни — осем различни вида.',detect:'Виж battle map „Зона 1“ — шест общи признака и по един собствен за всеки тип плоча.',trigger:'Същество или хвърлен предмет върху гладна плоча.',effect:'Според типа на плочата — решава се на battle map-а със спасително хвърляне. Всяко стъпване: Глад +1 (2 и 4 — буди се поклонник; 3 — Погледът се обръща към пътя; 5 — коремът се обръща).',disarm:'Храна върху плочата я засища за около 10 минути. Заобикаляне по признаците.',fx:'wake'},
 {id:'t1b',zone:'z1',icon:'🗿',name:'Коленичилите',x:.36,y:.84,desc:'Двамата големи поклонници край пътя. Камък, докато не ги събудят.',detect:'Проучване DC 13 — пукнатините минават по ставите.',trigger:'Гладна плоча, Камбаната, или нападение срещу тях.',effect:'Поставя 2 токена „Каменен поклонник“.',disarm:'Ослепяване на Погледа (двете очи) ги спира за 1 минута.',fx:'wake2'},
 {id:'t2',zone:'z2',icon:'👁',name:'Погледът на Броренторм',x:.522,y:.125,desc:'Двете изумрудени очи. Лъчът им преминава през Предверието всеки рунд.',detect:'Автоматично — лъчът се вижда. Какво прави — от вкаменените поклонници (Религия DC 12).',trigger:'Същество в лъча без пълно укритие.',effect:'Мъдрост DC 15. Провал: 3d8 психична + „Видян“. Втори провал: Обездвижен. Трети: Вкаменен до Greater Restoration.',disarm:'Пълно укритие зад камъните. Сляп лъч: 30+ щета по едно око (AC 17) го гаси за 1 минута. Dispel Magic DC 17 отлага с 1d4 рунда.',dmg:'3d8',save:'WIS 15',fx:'beam'},
 {id:'t3a',zone:'z3',icon:'🪨',name:'Кухата къдрица (ляво)',x:.405,y:.595,desc:'Каменна къдрица, която звънти кухо. Ронлива.',detect:'Възприятие DC 13 — тънки пукнатини, сух отлепен мъх.',trigger:'Тежест на същество.',effect:'Ловкост DC 13 или падане 20 фута (4d6 удар, повален). Грохотът привлича Погледа — Сканиране веднага.',disarm:'Заобикаляне: Атлетика DC 15. Въже отгоре премахва хвърлянето.',dmg:'4d6',save:'DEX 13',fx:'rocks'},
 {id:'t3b',zone:'z3',icon:'🪨',name:'Кухата къдрица (дясно)',x:.625,y:.575,desc:'Втората ронлива къдрица, точно под устната.',detect:'Възприятие DC 13.',trigger:'Тежест на същество.',effect:'Ловкост DC 13 или падане 30 фута (6d6 удар, повален). Грохот → Сканиране.',disarm:'Атлетика DC 15 за заобикаляне, или въже.',dmg:'6d6',save:'DEX 13',fx:'rocks'},
 {id:'t3c',zone:'z3',icon:'🌿',name:'Мъхът на горните стъпала',x:.53,y:.545,desc:'Последните 15 фута стъпала са хлъзгави от влажен мъх.',detect:'Възприятие DC 10 — мъхът лъщи.',trigger:'Движение без внимание (Dash или бой).',effect:'Акробатика DC 12 или подхлъзване 10 фута, 1d6 удар, повален.',disarm:'Остъргване (1 минута) или половин скорост.',dmg:'1d6',save:'DEX 12',fx:'slip'},
 {id:'t4',zone:'z4',icon:'🗣',name:'Гласът на Броренторм',x:.52,y:.47,desc:'Камъкът проговаря, щом първият стъпи на устната. Задава една гатанка.',detect:'Не е капан за откриване — а за отговаряне.',trigger:'Първото същество на устната.',effect:'Гатанка: „Нещо влиза цяло. Излиза на части. И никога не се връща.“ Отговор: храната. Верен: зъбите остават вдигнати. Грешен/мълчание (3 рунда): решетката пада, Сканирането се удвоява.',disarm:'Религия DC 16 преди отговора: разпознават речта му — предимство (подсказка: „всичко при него е храна“).',fx:'voice'},
 {id:'t5',zone:'z5',icon:'🦷',name:'Зъбната решетка',x:.525,y:.42,desc:'Зъбите са решетка, която се спуска в жлебове от двете страни на устата.',detect:'Проучване DC 15 — жлебове и изтъркани ръбове по страничните зъби.',trigger:'Грешен отговор, мълчание, удар по зъб, докосване на зъб.',effect:'Ловкост DC 14 или 4d10 удар и Обездвижен (Сила DC 16). После: дупката на липсващия зъб — Малки минават; Средни: Акробатика DC 15, 1d6. Повдигане: групова Сила DC 20 (мин. 2).',disarm:'Крадски инструменти DC 17 при механизма в левия край на устната.',dmg:'4d10',save:'DEX 14',fx:'gate'},
 {id:'t6',zone:'z6',icon:'👅',name:'Наклоненият език',x:.527,y:.372,desc:'Полираната плоча в центъра на устата се накланя към гърлото.',detect:'Възприятие DC 12 — центърът е полиран, по ръбовете има жлебове.',trigger:'Повече от едно средно същество в центъра.',effect:'Ловкост DC 13 или плъзгане 20 фута в гърлото (Карта II, отделен) + 2d6 киселина. Успех: хваща се за ръба, Повален.',disarm:'Заклинване с прът: Атлетика DC 13 — 1 минута. Ръбове: Акробатика DC 10 на 10 фута.',dmg:'2d6',save:'DEX 13',fx:'tilt'},
 {id:'t7',zone:'z7',icon:'🔔',name:'Камбаната на глада',x:.527,y:.325,desc:'Мъжецът — каменна камбана. Удари ли, богът преглъща.',detect:'Вижда се. Религия DC 14: „гладът му се буди от шум“.',trigger:'Групова Скритост DC 14; всеки силен шум я удря.',effect:'3 рунда до преглъщането. Всеки още в устата: 6d10 удар (Ловкост DC 15 половина), погълнат — в Гърлото, повален. Всички Коленичили се будят.',disarm:'Увиване на езичето с плат: Ловкост на ръцете DC 14.',dmg:'6d10',save:'DEX 15',fx:'bell'}],
 hooks:{
  drawGround(now){ hubFxPrep(); hubMist(); hubFires(now); },
  drawUnder(now){ drawSteps(now); },
  enter(){ stepDisp=null; hubFxReset(); hubBase(); }
 }
});

/* ---------- Хъб: чист екран, който само показва на коя стъпка е партито ---------- */
const STEP_AT={st1:[.50,.90],st2:[.515,.60],st3:[.527,.39]};
/* stepDisp и lastStepTs са в ядрото (core.js) — там са и общите stepIdx/setStep/stepMove/buildStepBar, които тези тук заместват за Броренторм */
function stepIdx(){ const i=MAPS.hub.zones.findIndex(z=>z.id===(S&&S.step||'st1')); return i<0?0:i; }
function setStep(zid){ if(IS_PLAYER) return; const z=MAPS.hub.zones.find(z=>z.id===zid); if(!z||S.step===zid) return; S.step=zid; S.stepTs=Date.now(); lastStepTs=S.stepTs; S.maps.hub.zoneActive=zid; log(`📍 Партито е на стъпка ${z.n} — „${z.name}“.`); save(true); buildScene(); buildStepBar(); }
function stepMove(d){ const zs=MAPS.hub.zones; setStep(zs[Math.max(0,Math.min(zs.length-1,stepIdx()+d))].id); }
function buildStepBar(){ const el=document.getElementById('stepBar'); if(!el||!S) return; if(M.kind!=='hub'){ el.classList.remove('show'); return; } const zs=MAPS.hub.zones; const i=stepIdx();
  el.innerHTML=`<div class="st-pips">${zs.map((z,j)=>`<span class="pip ${j<i?'done':j===i?'cur':''}"${IS_PLAYER?'':` title="${z.n}. ${z.name}" onclick="setStep('${z.id}')"`}>${j===i?z.n:''}</span>`).join('<i></i>')}</div><div class="st-t"><small>Стъпка ${zs[i].n} от ${zs.length}</small><b>${zs[i].name}</b></div>`; el.classList.add('show'); }
/* старият вид на стъпките: рисува се, докато листовете не са дошли */
function hubSteps0(now){ const zs=M.zones; if(!zs||!zs.length) return; const pts=zs.map(z=>{ const a=STEP_AT[z.id]; if(a) return [a[0]*W,a[1]*H]; const b=polyBounds(z.poly); return [b.cx*W,b.cy*H]; }); const i=Math.min(stepIdx(),pts.length-1); const u=1/cam.s;
  if(!stepDisp) stepDisp=[pts[i][0],pts[i][1]]; stepDisp[0]+=(pts[i][0]-stepDisp[0])*.07; stepDisp[1]+=(pts[i][1]-stepDisp[1])*.07; const X=stepDisp[0],Y=stepDisp[1];
  ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round';
  /* пътеката: изминатото — плътно, предстоящото — едва загатнато */
  const seg=(a,b)=>{ ctx.beginPath(); for(let j=a;j<=b;j++){ j===a?ctx.moveTo(pts[j][0],pts[j][1]):ctx.lineTo(pts[j][0],pts[j][1]); } };
  if(i<pts.length-1){ seg(i,pts.length-1); ctx.setLineDash([2*u,7*u]); ctx.lineWidth=2*u; ctx.strokeStyle='rgba(255,244,214,.34)'; ctx.stroke(); ctx.setLineDash([]); }
  if(i>0){ seg(0,i); ctx.lineWidth=5*u; ctx.strokeStyle='rgba(10,8,6,.5)'; ctx.stroke(); ctx.lineWidth=2.4*u; ctx.strokeStyle='rgba(232,197,108,.85)'; ctx.stroke(); }
  pts.forEach((p,j)=>{ if(j===i) return; ctx.beginPath(); ctx.arc(p[0],p[1],(j<i?4.2:3.6)*u,0,7); ctx.fillStyle=j<i?'#e8c56c':'rgba(12,12,14,.75)'; ctx.fill(); ctx.lineWidth=1.4*u; ctx.strokeStyle=j<i?'rgba(10,8,6,.8)':'rgba(255,244,214,.6)'; ctx.stroke(); });
  /* партито: пулсиращо сияние + карфица с номера на стъпката */
  const pu=.5+.5*Math.sin(now/520); ctx.globalCompositeOperation='lighter'; blit(SPR.fire,X,Y,(34+8*pu)*u,.55); ctx.globalCompositeOperation='source-over';
  for(let k=0;k<2;k++){ const t=((now/1700)+k*.5)%1; ctx.beginPath(); ctx.ellipse(X,Y,(8+26*t)*u,(8+26*t)*u*.55,0,0,7); ctx.strokeStyle=`rgba(243,210,122,${.6*(1-t)})`; ctx.lineWidth=2*u; ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(X,Y,7*u,3.6*u,0,0,7); ctx.fillStyle='rgba(0,0,0,.45)'; ctx.fill();
  const R=13*u, bob=(2+1.6*Math.sin(now/600))*u, cy=Y-R*2.25-bob; ctx.beginPath(); ctx.moveTo(X,Y-bob); ctx.bezierCurveTo(X-R*.35,Y-bob-R*.9,X-R,cy+R*.75,X-R,cy); ctx.arc(X,cy,R,Math.PI,0); ctx.bezierCurveTo(X+R,cy+R*.75,X+R*.35,Y-bob-R*.9,X,Y-bob); ctx.closePath();
  const g=ctx.createLinearGradient(X,cy-R,X,Y); g.addColorStop(0,'#f6dc92'); g.addColorStop(1,'#b98d36'); ctx.fillStyle=g; ctx.shadowColor='rgba(0,0,0,.55)'; ctx.shadowBlur=6*DPR; ctx.fill(); ctx.shadowBlur=0; ctx.lineWidth=1.6*u; ctx.strokeStyle='rgba(20,14,6,.85)'; ctx.stroke();
  ctx.beginPath(); ctx.arc(X,cy,R*.66,0,7); ctx.fillStyle='#14110c'; ctx.fill(); ctx.fillStyle='#f6dc92'; ctx.font=`800 ${R*.9}px Manrope,system-ui,sans-serif`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(String(zs[i].n),X,cy+R*.05);
  ctx.restore(); }

/* ---------- листовете: новият вид на Входа ----------
   Всичко живо по картината се рисува от листове: свои (assets/hub_fx_*.webp) и общите fx_* на двигателя. Докато някой го няма, неговият
   ефект се рисува с код, по стария начин. Тук няма правила, само вид: нищо не се пази в общото състояние и нищо не се праща.
   Очите, устата, лъчът и зъбите ги рисува двигателят; за тази карта функциите му минават през hubOld и се връщат към него, ако лист липсва.
   Листовете се правят от assets/src/fx_hub/hub_fx_make.py. */
const HUB_FXN={cover:[5,1],mark:[2,1],vein:[2,1],green:[1,2],warm:[1,1],front:[1,1],ray:[2,1],teeth:[5,1]}, HUB_FXC=['flame','mist','puff','stone'], HUB_FXS={};
let hubFxQ=0;
function hubCv(w,h){ const c=document.createElement('canvas'); c.width=Math.max(1,Math.round(w)); c.height=Math.max(1,Math.round(h)); return c; }
/* лист с две умалени копия; докато не е дошъл — null */
function hubSh(n){ const e=HUB_FXS[n]; return e&&e.ok?e:null; }
function hubFxReady(){ return Object.keys(HUB_FXN).every(hubSh)&&HUB_FXC.every(fxS); }
/* първо идва подложката, после листовете, по два наведнъж, общите най-накрая. Прекъснато теглене се пробва пак до пет пъти, без да бави следващия лист. */
function hubLoad(){ if(!getImg('hub').complete) return; for(let n;hubFxQ<2&&(n=Object.keys(HUB_FXN).find(n=>!HUB_FXS[n]));) hubFxGet(n); if(!hubFxQ) HUB_FXC.forEach(fxS); }
function hubFxGet(n){ const e=HUB_FXS[n]={ok:0,m:[],n:0,c:HUB_FXN[n][0],r:HUB_FXN[n][1]}, i=new Image(), src='assets/hub_fx_'+n+'.webp'; let run=1; hubFxQ++; const next=()=>{ if(run){ run=0; hubFxQ--; hubLoad(); } };
  const done=()=>{ if(i.naturalWidth){ [1,.5,.25].forEach((k,l)=>{ const c=hubCv(i.naturalWidth*k,i.naturalHeight*k), g=c.getContext('2d'); g.imageSmoothingQuality='high'; g.drawImage(l?e.m[l-1]:i,0,0,c.width,c.height); e.m[l]=c; }); e.ok=1; } next(); };
  i.onload=()=>{ if(i.decode) i.decode().then(done,done); else done(); }; i.onerror=()=>{ next(); if(++e.n<5) setTimeout(()=>{ i.src=src+'?'+e.n; },1500*e.n); }; i.src=src; }
/* подложката: прекъснато теглене се пробва пак (без нея двигателят не рисува нищо); листовете тръгват след нея */
let hubBn=0, hubBw=0; function hubBase(){ const b=getImg('hub'); if(b.complete&&b.naturalWidth){ hubLoad(); return; } if(hubBw) return; hubBw=1; const ok=()=>{ hubBw=0; b.removeEventListener('error',no); hubLoad(); }, no=()=>{ if(++hubBn<6) setTimeout(()=>{ b.src=MAPS.hub.img+'?'+hubBn; },900*hubBn); else hubLoad(); }; b.addEventListener('load',ok,{once:true}); b.addEventListener('error',no); if(b.complete) no(); }
/* клетка i с център x,y в точки от картата; [u0,u1] — само ивица от нея по височина */
function hubPc(e,i,x,y,w,h,al,u0,u1){ if(al<=.004) return; const W0=e.m[0].width/e.c, k=w*cam.s*DPR/W0, im=e.m[k<.27?2:k<.54?1:0], cw=im.width/e.c, ch=im.height/e.r, a=u0||0, b=u1==null?1:u1; ctx.globalAlpha=Math.min(1,al); ctx.drawImage(im,(i%e.c)*cw,(Math.floor(i/e.c)+a)*ch,cw,ch*(b-a),x-w/2,y-h/2,w,h); ctx.globalAlpha=1; }
/* изрез, който ляга точно върху мястото си от подложката: x0,y0 — къде почва листът, останалото — кое парче от него */
function hubLay(e,x0,y0,row,x,y,w,h,al){ if(al<=.004) return; const k=cam.s*DPR, l=k<.27?2:k<.54?1:0, q=[1,.5,.25][l], im=e.m[l]; ctx.globalAlpha=Math.min(1,al); ctx.drawImage(im,(x-x0)*q,(y-y0)*q+row*im.height/e.r,w*q,h*q,x,y,w,h); ctx.globalAlpha=1; }

/* --- мъглата: рисувани ивици, които пълзят зад статуите и стълбовете. Върви по часа — на всички екрани е еднаква. --- */
const HUB_BANKS=[[.60,820,.0062,.05,.13,0],[.655,980,-.0048,.55,.17,1],[.70,760,.0081,.30,.17,2],[.735,1040,.0055,.82,.21,3],[.765,880,-.0069,.18,.19,4],[.80,1120,.0074,.62,.17,5],[.47,520,.0036,.02,.09,2],[.50,560,-.0033,.93,.10,4]];
let hubMc=null, hubMf=-9; function hubMist(){ const e=fxT('mist','196,200,216'), f=hubSh('front'); if(!e||!f) return; const q=.3;
  if(!hubMc||FRAME-hubMf>=(vw<700?9:5)||FRAME<hubMf){ hubMf=FRAME; hubMc=hubMc||hubCv(W*q,H*q); const g=hubMc.getContext('2d'), t=Date.now()/1000; g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation='source-over'; g.clearRect(0,0,hubMc.width,hubMc.height); g.setTransform(q,0,0,q,0,0);
    HUB_BANKS.forEach(([y,w,v,p,a,i],n)=>{ const far=n>5, u=((t*v*(far?.8:1)+p)%1+1)%1, x=far?(n===6?-120+u*420:W-300+u*420):-w*.5+u*(W+w), h=w*.40, al=a*(far?Math.sin(u*Math.PI):1)*(.85+.15*Math.sin(t/7+n*2)); g.globalAlpha=al; g.drawImage(e.im,(i%e.c)*e.w,Math.floor(i/e.c)*e.h,e.w,e.h,x-w/2,y*H-h/2+5*Math.sin(t/9+n),w,h); });
    g.globalAlpha=1; g.globalCompositeOperation='destination-out'; g.drawImage(f.m[1],0,0,W,H); }
  /* само ивицата, в която има мъгла: горе е небе, а долу зидът я закрива */ const y0=330, y1=862; if(fxOff(W/2,(y0+y1)/2,W)) return; ctx.drawImage(hubMc,0,y0*q,hubMc.width,(y1-y0)*q,0,y0,W,y1-y0); }

/* --- огньовете край пътя: нарисуваният пламък се покрива с въздуха зад него и на мястото му гори жив --- */
const HUB_FIRES=[[334,672,64],[1353,675,64],[600,735,37],[1134,735,37],[827,798,45]], HUB_COVER=[[306,605],[1322,608],[574,672],[1105,670],[799,737]];
/* далечните са по няколко точки: пламъчето им само трепти върху нарисуваното */
const HUB_FAR=[[892,677,13],[875,783,14],[689,765,13],[1037,765,14],[736,772,9],[991,773,9],[895,780,8],[768,778,6],[964,778,6],[945,778,6],[922,783,6]];
function hubFlame(e,x,y,h,i,al,now){ const t=now/82+i*7.3, f=Math.floor(t), u=t-f, fl=flickF(i,now*1.2), hh=h*(1.08*fl-.08), w=h*.76*(1.35-.35*fl), ax=.09*Math.sin(now/900+i*2)+.05*Math.sin(now/370+i*3); ctx.transform(i%2?-1:1,0,ax,1,x,y); ctx.globalAlpha=al*(1-u); fxC(e,f%36,-w/2,-hh*.917,w,hh); ctx.globalAlpha=al*u; fxC(e,(f+1)%36,-w/2,-hh*.917,w,hh); ctx.globalAlpha=1; const s=i%2?-1:1; ctx.transform(s,0,-ax*s,1,-x*s+ax*s*y,-y); }
function hubFires(now){ const e=fxS('flame'), c=hubSh('cover'); if(!e||!c) return;
  ctx.save(); ctx.globalCompositeOperation='lighter'; HUB_FIRES.forEach(([x,y,h],i)=>{ if(fxOff(x,y-h*.4,h*1.6)) return; const b=flickF(i+11,now); blit(SPR.fglow,x,y-h*.3,h*1.35*b,.8*b); hubFlame(e,x,y,h,i,1,now); });
  HUB_FAR.forEach(([x,y,h],i)=>{ if(fxOff(x,y,h*2)) return; const b=flickF(i+3,now*1.3); blit(SPR.fire,x,y-h*.35,h*1.5*b,.55*b*b); if(h>10&&cam.s>.5) hubFlame(e,x,y,h,i+6,.5,now); }); ctx.restore(); }

/* --- устата: огънят в залата диша по сводовете, а мокрите плочи го връщат --- */
let hubEmb=[]; function hubMouth(now){ const e=hubSh('warm'); const br=.5+.5*Math.sin(now/1900)*.7+.15*Math.sin(now/730+1), fl=flickF(20,now); ctx.save(); ctx.globalCompositeOperation='lighter';
  blit(SPR.mouth,877,392,118,.55+.4*br); hubLay(e,640,200,0,770,250,214,200,(.35+.6*br)*fl); hubLay(e,640,200,0,740,766,225,175,.25+.32*flickF(4,now*1.1)+.12*Math.sin(now/520));
  /* искри: тръгват от огъня в дъното, вият се и гаснат под свода */
  if(!hubEmb.length) for(let i=0;i<30;i++) hubEmb.push({l:0,d:Math.random()*160}); const mn=1.15/cam.s; hubEmb.forEach(p=>{ if(p.d>0){ p.d--; return; } if(p.l<=0){ const s=(Math.random()+Math.random()-1); p.x=877+s*62; p.y=428-Math.random()*8; p.vx=s*.12; p.vy=-rnd(.25,.75); p.L=p.l=rnd(90,230); p.r=rnd(.7,1.7); p.q=Math.random()*6.3; } p.l--; const u=1-p.l/p.L; p.vx+=Math.sin(p.l*.07+p.q)*.012; p.x+=p.vx; p.y+=p.vy*(1-u*.45); if(p.y<296) p.l=Math.min(p.l,12); blit(SPR.spk,p.x,p.y,Math.max(p.r*2.6,mn),Math.min(1,u*9)*Math.min(1,p.l/45)*(.75+.25*Math.sin(p.l*.4+p.q))); if(p.l<=0) p.d=Math.random()*40; });
  ctx.restore(); }

/* --- очите: светят самите кристали, блясък минава по шлифа им, а зеленото се стеле надолу по скулите --- */
const HUB_EYE=[[752,119],[1002,118]]; let hubGc=null, hubLook=0; function hubEyes(now){ const e=hubSh('green'), beam=beamGround(); hubLook+=((beam?1:0)-hubLook)*.06; const br=.5+.5*Math.sin(now/1350), k=hubLook; ctx.save(); ctx.globalCompositeOperation='lighter';
  hubLay(e,430,40,1,430,40,880,260,.22+.2*br+.3*k);
  const me=fxT('mist','70,255,150'); if(me) for(let s=0;s<2;s++) for(let i=0,n=vw<700?2:4;i<n;i++){ const u=((now/11000+i/n+s*.13)%1), x=s?1035+u*215:718-u*205, y=140+u*112, w=70+150*u; if(fxOff(x,y,w*.6)) continue; fxR(me,(i+s*2)%6,x,y+4*Math.sin(now/1500+i*2),w,w*.42,(s?1:-1)*.46,Math.sin(u*Math.PI)*(.13+.08*k)); }
  HUB_EYE.forEach(([x,y],i)=>{ if(fxOff(x,y,80)) return; const b=.5+.5*Math.sin(now/1350+i*.5), a=.25+.3*b+.45*k; blit(SPR.eye,x,y,62+26*k,.45+.25*b+.3*k); hubLay(e,430,40,0,x-48,y-26,96,52,a);
    const g0=((now/5200+i*.18)%1)*2.6-.4; if(g0<1.5){ hubGc=hubGc||hubCv(96,52); const g=hubGc.getContext('2d'), m=e.m[0]; g.globalCompositeOperation='source-over'; g.clearRect(0,0,96,52); g.drawImage(m,x-48-430,y-26-40,96,52,0,0,96,52); g.globalCompositeOperation='source-in'; const cx=g0*96, lg=g.createLinearGradient(cx-26,-8,cx+10,12); lg.addColorStop(0,'rgba(190,255,215,0)'); lg.addColorStop(.6,'rgba(214,255,230,1)'); lg.addColorStop(1,'rgba(190,255,215,0)'); g.fillStyle=lg; g.fillRect(0,0,96,52); ctx.globalAlpha=.85; ctx.drawImage(hubGc,x-48,y-26,96,52); ctx.globalAlpha=1; } });
  ctx.restore(); }

/* --- лъчът на Погледа. Кого хваща, решава двигателят: неговата функция минава докрай, само че под празен изрез, без да нарисува нищо. --- */
let hubPl=null; function hubBeam(now){ const b=beamGround(); ctx.save(); ctx.beginPath(); ctx.rect(-9,-9,0,0); ctx.clip(); hubOld.beam(now); ctx.restore(); if(!b) return; const e=hubSh('ray'), al=Math.min(1,b.k/.07,(1-b.k)/.07); ctx.save(); ctx.globalCompositeOperation='lighter'; const gy=(b.gy0+b.gy1)/2+26;
  /* осветеното място: самата картина, огряна в зелено */
  const im=getImg('hub'), rw=b.hw*2.5, rh=(b.gy1-b.gy0)*1.35, w=160, h=112; hubPl=hubPl||hubCv(w,h); const g=hubPl.getContext('2d'); g.globalCompositeOperation='source-over'; g.clearRect(0,0,w,h); const sx=im.naturalWidth/W, sy=im.naturalHeight/H; g.drawImage(im,(b.gx-rw/2)*sx,(gy-rh/2)*sy,rw*sx,rh*sy,0,0,w,h); g.globalCompositeOperation='multiply'; g.fillStyle='rgb(96,255,160)'; g.fillRect(0,0,w,h); g.globalCompositeOperation='destination-in'; g.save(); g.scale(1,h/w); const rg=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2); rg.addColorStop(0,'rgba(0,0,0,1)'); rg.addColorStop(.55,'rgba(0,0,0,.72)'); rg.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=rg; g.fillRect(0,0,w,w); g.restore();
  for(let i=0;i<2;i++){ ctx.globalAlpha=al*(i?.3:1); ctx.drawImage(hubPl,b.gx-rw/2,gy-rh/2,rw,rh); } ctx.globalAlpha=1; ctx.save(); ctx.translate(b.gx,gy); ctx.scale(1,rh/rw); blit(SPR.beam,0,0,rw*.5,.75*al); ctx.restore();
  HUB_EYE.forEach(([x,y],i)=>{ const dx=b.gx-x, dy=gy+22-y, L=Math.hypot(dx,dy), a=Math.atan2(dy,dx)-Math.PI/2, br=.9+.1*Math.sin(now/260+i*2); ctx.save(); ctx.translate(x,y); ctx.rotate(a); hubPc(e,0,0,L*.52,b.hw*3,L*1.04,.50*al*br); hubPc(e,1,3*Math.sin(now/700+i),L*.5,b.hw*2.1,L,.26*al*(1.9-br)); ctx.restore(); });
  ctx.restore(); }

/* --- зъбите: каменните колони излизат изпод нарисуваните зъби и застават зад камъните на прага --- */
const HUB_TX=[801,832,865,931,958]; function hubGate(){ if(!S.gate) return; const e=hubSh('teeth'), k=Math.min(1,(Date.now()-S.gate)/1000), v=1-Math.pow(1-k,2.2), top=.262*H, len=.19*H, y=top-len*(1-v); if(fxOff(877,345,150)) return; ctx.save(); ctx.beginPath(); [[784,331],[815,331],[816,285],[845,280],[850,277],[881,275],[884,276],[915,276],[919,281],[945,285],[945,332],[975,331],[975,398],[954,398],[953,427],[929,428],[928,444],[841,444],[840,428],[820,427],[818,399],[784,399]].forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y)); ctx.closePath(); ctx.clip();
  HUB_TX.forEach((x,i)=>{ const d=i===0||i===4?0:4+i%2*3; if(y+len+d<270) return; hubPc(e,i,x,y+len/2+d,34,len,1); }); ctx.globalCompositeOperation='lighter'; blit(SPR.mouth,877,430,80,.55); ctx.restore(); }

/* --- къде е партито: пътят се нажежава под стъпките му, а на всяка от трите стъпки чака каменна купа. Гори само тази, до която са стигнали;
   минатите тлеят, следващите са студени. --- */
/* нарисуваните хора и факлата вървят пред пукнатината, не под нея */
const HUB_MEN=[[[816,802],[811,780],[817,752],[835,752],[841,780],[836,802]],[[775,880],[776,812],[780,800],[790,797],[790,787],[797,783],[804,785],[808,797],[816,806],[824,814],[822,824],[815,823],[812,880]],[[845,811],[848,787],[853,781],[855,775],[861,775],[863,781],[868,785],[872,793],[873,780],[875,780],[876,808],[869,810],[868,817],[864,818],[864,829],[854,829],[853,818],[847,815]],[[877,802],[879,783],[882,780],[887,780],[891,786],[891,802],[888,812],[882,812]]];
const HUB_FOOT={st3:[.527,.4525]}, HUB_SZ=[1,.92,.84]; let hubLit=null, hubTr=[];
/* двата вида на пукнатината (нажежена и студена) по извивката на пътя, без хората: рисува се веднъж и пак чак когато приближаването се смени осезаемо */
let hubPt=null; function hubPath(V,P,u){ const w0=Math.max(1,Math.min(3,15*u/54)); if(hubPt&&Math.abs(hubPt.w-w0)<.12*w0) return hubPt.c; const q=2, x0=P[0][0]-90, y0=P[0][1], y1=P[P.length-1][1], N=40, im=V.m[0], cw=im.width/V.c, at=y=>{ let j=0; while(j<P.length-2&&y<P[j+1][1]) j++; const a=P[j], b=P[j+1]; return a[0]+(b[0]-a[0])*(a[1]-y)/(a[1]-b[1]); };
  const c=[0,1].map(i=>{ const c=hubCv(180*q,(y0-y1)*q), g=c.getContext('2d'); g.imageSmoothingQuality='high'; g.scale(q,q); g.translate(-x0,-y1); for(let n=0;n<N;n++){ const a=n/N, h=(y0-y1)/N, ya=y0-h*n, yb=ya-h, w=(54-29*a)*w0*(i?1:1.05), xa=at(ya), xb=at(yb), yc=(ya+yb)/2; g.save(); g.transform(1,0,(xa-xb)/h,1,-(xa-xb)/h*yc,0); g.globalAlpha=Math.min(1,.5+n/5); g.drawImage(im,i*cw,(1-a-1/N)*im.height,cw,im.height/N,(xa+xb)/2-w/2,yb,w,h+.25); g.restore(); }
    g.globalCompositeOperation='destination-out'; HUB_MEN.forEach(m=>{ g.beginPath(); m.forEach(([x,y],k)=>k?g.lineTo(x,y):g.moveTo(x,y)); g.fill(); }); return c; });
  hubPt={w:w0,c}; return c; }
function hubFxSteps(now){ ctx.save(); const zs=M.zones, V=hubSh('vein'), K=hubSh('mark'), F=fxS('flame'), u=1/cam.s, i=Math.min(stepIdx(),zs.length-1), P=zs.map(z=>{ const a=HUB_FOOT[z.id]||STEP_AT[z.id]; return [a[0]*W,a[1]*H]; });
  if(!stepDisp) stepDisp=P[i].slice(); if(!hubLit) hubLit=P.map((p,j)=>j===i?1:0); const px=stepDisp[0], py=stepDisp[1]; stepDisp[0]+=(P[i][0]-px)*.07; stepDisp[1]+=(P[i][1]-py)*.07; const X=stepDisp[0], Y=stepDisp[1], away=Math.hypot(P[i][0]-X,P[i][1]-Y);
  hubLit=hubLit.map((v,j)=>v+((j===i&&away<26?1:0)-v)*.1);
  /* пукнатината: слага се готова от hubPath на резени; нажежена е само докъдето са стигнали */
  const y0=P[0][1], y1=P[P.length-1][1], N=14, C=hubPath(V,P,u); ctx.globalAlpha=.34; ctx.drawImage(C[1],P[0][0]-90,y1,180,y0-y1); ctx.globalAlpha=1; ctx.globalCompositeOperation='lighter';
  for(let n=0;n<N;n++){ const a=n/N, h=(y0-y1)/N, ya=y0-h*n, on=Math.max(0,Math.min(1,(ya-Y)/26)); if(on<=0||fxOff(P[0][0],ya-h/2,90)) continue; const c=C[0], ch=c.height/N; ctx.globalAlpha=on*(.58+.24*Math.sin(now/620-a*9)); ctx.drawImage(c,0,c.height-ch*(n+1),c.width,ch,P[0][0]-90,ya-h,180,h); }
  ctx.globalCompositeOperation='source-over'; ctx.globalAlpha=1;
  /* купите: далечната първа */
  const big=Math.max(28*u,44), top=[]; for(let j=P.length-1;j>=0;j--){ const q=hubLit[j], h=big*HUB_SZ[j]*(.6+.4*q), w=h*.7, [x,y]=P[j], past=j<i?.55:0, hot=Math.max(q,past); top[j]=y-h*.95; ctx.globalAlpha=1;
    ctx.save(); ctx.translate(x,y); ctx.scale(1,.34); blit(SPR.dark,0,0,w*.72,.75); ctx.globalCompositeOperation='lighter'; if(q>.02) blit(SPR.fglow,0,0,h*1.5*flickF(j+30,now),.85*q); ctx.restore();
    hubPc(K,1,x,y-h/2+h*.03,w,h,1); hubPc(K,0,x,y-h/2+h*.03,w,h,hot*flickF(j+30,now)); ctx.save(); ctx.translate(x,y+h*.03); ctx.scale(1,.2); blit(SPR.dark,0,0,w*.62,.55); ctx.restore();
    if(j<i&&q<.5){ ctx.globalCompositeOperation='lighter'; blit(SPR.fire,x+w*.06,top[j]+h*.02,h*.32,(.5+.25*Math.sin(now/900+j*2))*(1-q)); ctx.globalCompositeOperation='source-over'; } }
  /* огънят, който носят: стои в купата, а докато вървят, лети ниско над пътя и пуска искри */
  const fh=big*HUB_SZ[i]*.98, mv=Math.min(1,away/60), fx=X+big*.02, fy=Y-(P[i][1]-top[i])*(1-mv*.45)+fh*.05; ctx.globalCompositeOperation='lighter'; blit(SPR.fglow,fx,fy-fh*.3,fh*1.25*flickF(31,now),.95); hubFlame(F,fx,fy,fh*(1-.25*mv),31,1,now); hubFlame(F,fx,fy,fh*.62,38,.6,now);
  if(mv>.12&&hubTr.length<90) for(let n=0;n<2;n++) hubTr.push({x:fx+rnd(-.12,.12)*fh,y:fy-rnd(0,.4)*fh,vx:rnd(-.3,.3)*u,vy:rnd(-.5,.1)*u,l:rnd(18,44),r:rnd(1.6,3.2)*u});
  if(hubLit[i]>.3&&Math.random()<.10&&hubTr.length<90) hubTr.push({x:fx+rnd(-.1,.1)*fh,y:fy-fh*.35,vx:rnd(-.2,.2)*u,vy:-rnd(.3,.8)*u,l:rnd(26,60),r:rnd(1.2,2.1)*u});
  hubTr=hubTr.filter(p=>{ p.x+=p.vx; p.y+=p.vy; p.vx+=Math.sin(p.l*.2+p.r)*.02*u; if(--p.l<=0) return false; blit(SPR.spk,p.x,p.y,p.r,Math.min(1,p.l/18)); return true; }); ctx.restore(); }

/* мъглата и точките на двигателя отпадат, щом рисуваните са тук; прахът му става по-тънък и в цвета на скалата */
function hubFxPrep(){ /* кръпките върху нарисуваните пламъци отиват под мъглата, за да не си личат */ const c=hubSh('cover'); if(c&&fxS('flame')) HUB_COVER.forEach(([x,y],i)=>{ if(!fxOff(x+28,y+36,46)) hubPc(c,i,x+28,y+36,56,72,1); });
  const m=fxS('mist')&&hubSh('front'), w=hubSh('warm'), p=fxS('puff'); for(let i=parts.length-1;i>=0;i--){ const q=parts[i]; if((m&&q.perm==='mist')||(w&&q.perm==='ember')) parts.splice(i,1); else if(p&&q.k==='dust'){ q.k='steam'; q.spr='ash'; q.z=0; q.vz=0; q.gr=.02; q.a*=.42; q.r*=.8; } } }
function hubFxReset(){ hubLit=null; hubTr=[]; hubEmb=[]; hubLook=0; hubMf=-9; }
const hubOld={eyes:drawEyes,mouth:drawMouthGlow,beam:drawBeam,gate:drawGate};
drawEyes=function(now){ if(M.id==='hub'&&hubSh('green')) hubEyes(now); else hubOld.eyes(now); };
drawMouthGlow=function(now){ if(M.id==='hub'&&hubSh('warm')) hubMouth(now); else hubOld.mouth(now); };
drawBeam=function(now){ if(M.id==='hub'&&hubSh('ray')&&getImg('hub').naturalWidth) hubBeam(now); else hubOld.beam(now); };
drawGate=function(now){ if(M.id==='hub'&&hubSh('teeth')) hubGate(); else hubOld.gate(now); };
function drawSteps(now){ if(hubSh('mark')&&hubSh('vein')&&fxS('flame')&&M.zones.every(z=>STEP_AT[z.id])) hubFxSteps(now); else hubSteps0(now); }
