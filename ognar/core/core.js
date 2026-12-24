/* ============================================================
   УСТАТА НА БРОРЕНТОРМ — Карта I. Хъб (кинематографична карта) + battle maps.
   Ядро. Нивата са в maps/, връзката (релета, подпис, заявки от играчите) — в core/net.js, показалците и формите — в core/tools.js.
   ============================================================ */
/* без ключ в адреса екранът е за играчите; самият ключ се проверява в boot.js, преди играта да тръгне */
let IS_PLAYER=!/[#&]dm=/.test(location.hash);
addEventListener('hashchange',()=>location.reload());
/* Стаята на играта. На местен адрес (localhost, 127.x, *.localhost, домашна мрежа, файл от диска) стаята е отделна — проба на този компютър
   не пише в истинската игра. ?room=име дава своя стая на проверка и се приема само на местен адрес; качената страница не го гледа. */
/* Храм: друга игра върху същия двигател (window.TEMPLE в index.html на храма, преди скриптовете). Без него това е Броренторм и нищо не се променя.
   Храмът има своя стая, свой запис в браузъра на Водещия и свои заглавия; ключът на Водещия е общият. Виж „Храмове“ в LEVEL-API.md. */
const TPL=(()=>{ const t=window.TEMPLE; if(!t||typeof t!=='object') return null; const s=v=>typeof v==='string'?v:'';
  const id=/^[A-Za-z0-9][A-Za-z0-9_-]{0,23}$/.test(s(t.id))?t.id:'temple';
  return {id, room:/^[A-Za-z0-9_-]{6,40}$/.test(s(t.room))?t.room:'temple-'+id, title:s(t.title)||id, sub:s(t.sub), voice:s(t.voice)||s(t.title)||id, start:s(t.start)}; })();
const SITE=TPL?TPL.title:'Устата на Броренторм';
const ROOM0=TPL?TPL.room:'vyy8zmef471ibc';
const IS_LOCAL=(()=>{ const h=location.hostname; return location.protocol==='file:'||!h||h==='localhost'||h==='[::1]'||h==='::1'||/\.(localhost|test|local)$/.test(h)||/^(127|10)\.\d+\.\d+\.\d+$/.test(h)||/^192\.168\.\d+\.\d+$/.test(h)||/^172\.(1[6-9]|2\d|3[01])\.\d+\.\d+$/.test(h); })();
const ROOM=(()=>{ if(!IS_LOCAL) return ROOM0; let q=''; try{ q=new URLSearchParams(location.search).get('room')||''; }catch(e){} return ROOM0+'-local'+(/^[A-Za-z0-9_-]{1,32}$/.test(q)?'-'+q:''); })();
/* записаната игра в браузъра на Водещия е отделна за всяка стая */
const SCHEMA=2, KEY=(TPL?'temple_'+TPL.id+'_v1':'brorentorm_pages_v1')+(ROOM===ROOM0?'':':'+ROOM);
/* Мъглата на войната е изключена за Карта I: всичко е видимо за играчите, няма четка и бутони за разкриване. (true я връща.) */
const FOG=false;
const PLAYER_URL=location.origin+location.pathname+location.search;
/* екран, който се пипа с пръст (телефон, таблет): без съвети за мишка и клавиши */
const TOUCH=!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches);

/* ---------- Партито, същества, глас ---------- */
const PCS=[{id:'pc1',name:'Арчибалд',ini:'Ар',color:'#e0a84c'},{id:'pc2',name:'Бартрон',ini:'Ба',color:'#d9534f'},{id:'pc3',name:'Бохемонт',ini:'Бо',color:'#7f8fe6'},{id:'pc4',name:'Галандел',ini:'Га',color:'#5cc98a'},{id:'pc5',name:'Лия',ini:'Ли',color:'#e68ac0'},{id:'pc6',name:'Мурадин',ini:'Му',color:'#b08968'},{id:'pc7',name:'Никс',ini:'Ни',color:'#9bd5e6'}];
const CREATURE={name:'Каменен поклонник',hp:52,ac:16,color:'#8e9aaa',html:`<div class="stat"><span class="n">Каменен поклонник</span><br><span class="muted">Средна конструкция, без мироглед · CR 3</span><p><em>КБ</em> 16 (естествена броня) &nbsp; <em>ТЖ</em> 52 (8d8+16) &nbsp; <em>Скорост</em> 20 фута</p><div class="ab"><div><b>СИЛ</b>18 (+4)</div><div><b>ЛОВ</b>8 (−1)</div><div><b>ИЗД</b>15 (+2)</div><div><b>ИНТ</b>3 (−4)</div><div><b>МЪД</b>11 (+0)</div><div><b>ХАР</b>1 (−5)</div></div><p><em>Устойчивост</em> пронизваща, порезна &nbsp; <em>Уязвимост</em> гръм &nbsp; <em>Имунитет</em> отрова, психична; изтощение, отровен, уплашен, очарован, вкаменен</p><p><em>Сетива</em> сляпо зрение 30 фута · Пасивно възприятие 10</p><p><em>Каменна молитва.</em> Падне ли на 0 ТЖ, коленичи и за 1 час се възстановява напълно — освен ако Погледът е угаснал.</p><p><em>Множествена атака.</em> Две атаки Удар.</p><p><em>Удар.</em> Ръкопашна, +6 към улучване, обсег 5 фута. Щета 13 (2d8+4) удар.</p><p><em>Молитвен захват.</em> Хваща същество (бягство DC 14). Хванатото същество е <b>показано на Погледа</b> — няма укритие от лъча.</p></div>`};
const VOICE={
 riddle:'Ммм. Стъпки. Малки. Гладни ли сте — или сте храна? Не отговаряйте. Храната винаги казва, че е гладна. ... Слушайте. Ние, коремът, задаваме един въпрос на всяко нещо, което иска да влезе. Нещо влиза цяло. Излиза на части. И никога не се връща. Какво е то?',
 right:'Да. ... Хайде, влизайте, парчета. Зъбите няма да ви докоснат. Днес.',
 wrong:'Грешно. Значи сте храна. Храната не говори. Храната се дъвче.',
 silent:'Мълчание. Ние, коремът, познаваме това мълчание. Така мълчи хапката, преди да бъде сдъвкана.',
 bell:'... Какво беше това? А. Да. Вечеря.',
 enter:'Топло е, нали? Вътре винаги е топло. Не бързайте, парчета. Нататък има време за всичко. Най-вече за вас.',
 plates:'Ммм. Някой стъпи на гладна плоча. Коремът усеща всяка трохичка.'
};

/* ---------- Нива: всяко ниво е отделен файл в maps/ и се записва тук (виж LEVEL-API.md) ---------- */
const MAPS={}, MAP_ORDER=[], PEND={};
function registerMap(def){ if(!def||!def.id) throw new Error('registerMap: липсва id');
  ['lights','covers','zones','traps'].forEach(k=>{ if(!Array.isArray(def[k])) def[k]=[]; });
  ['kicker','sub'].forEach(k=>{ if(def[k]==null) def[k]=''; }); if(def.title==null) def.title=def.tab||def.id;
  def.zones.forEach((z,j)=>{ if(z.n==null) z.n=j+1; ['name','read','dm'].forEach(k=>{ if(z[k]==null) z[k]=''; }); });
  def.hooks=def.hooks||{}; def.pend=def.pend||{}; if(typeof def.order!=='number') def.order=1000; if(!def.start) def.start=i=>[.3+(i%4)*.1,.9-Math.floor(i/4)*.06];
  Object.assign(PEND,def.pend); MAPS[def.id]=def; const i=MAP_ORDER.indexOf(def.id); if(i>=0) MAP_ORDER.splice(i,1);
  let at=MAP_ORDER.findIndex(id=>MAPS[id].order>def.order); if(at<0) at=MAP_ORDER.length; MAP_ORDER.splice(at,0,def.id); return def; }
/* кука на текущото ниво: hook('click',x,y) → M.hooks.click(x,y); липсваща кука връща undefined */
function hook(name){ const h=M&&M.hooks&&M.hooks[name]; if(!h) return undefined; return h.apply(M,Array.prototype.slice.call(arguments,1)); }

/* ---------- Състояние ---------- */
let S=null;
/* Началната карта: при Броренторм е хъбът; при храм — TEMPLE.start или първата по order. */
function homeMap(){ if(!TPL) return 'hub'; return (TPL.start&&MAPS[TPL.start])?TPL.start:MAP_ORDER[0]; }
/* Стъпките на партито (S.step) са зоните на хъба. При Броренторм ги води maps/hub.js, който замества четирите функции долу със свои.
   При храм: хъб (kind:'hub') със steps:true получава същата лента и карта „Стъпка N от M“; без steps хъбът е само списък с области. */
let stepDisp=null, lastStepTs=0;
function stepsMap(){ if(MAPS.hub&&MAPS.hub.kind==='hub') return MAPS.hub; const id=MAP_ORDER.find(id=>MAPS[id].kind==='hub'); return id?MAPS[id]:null; }
function hubSteps(Mm){ Mm=Mm||M; return !TPL||(!!Mm&&Mm.steps===true&&Mm.zones.length>0); }
function firstStep(){ if(!TPL) return 'st1'; const h=stepsMap(); return h&&h.zones[0]?h.zones[0].id:null; }
function stepIdx(){ const h=stepsMap(); if(!h) return 0; const i=h.zones.findIndex(z=>z.id===(S&&S.step)); return i<0?0:i; }
function setStep(zid){ if(IS_PLAYER) return; const h=stepsMap(); const z=h&&h.zones.find(z=>z.id===zid); if(!z||S.step===zid) return; S.step=zid; S.stepTs=Date.now(); lastStepTs=S.stepTs; if(S.maps[h.id]) S.maps[h.id].zoneActive=zid; log(`📍 Партито е на стъпка ${z.n} — „${z.name}“.`); save(true); buildScene(); buildStepBar(); }
function stepMove(d){ const h=stepsMap(); if(!h||!h.zones.length) return; setStep(h.zones[Math.max(0,Math.min(h.zones.length-1,stepIdx()+d))].id); }
function buildStepBar(){ const el=document.getElementById('stepBar'); if(!el||!S||!M) return; if(M.kind!=='hub'||!hubSteps()||!M.zones.length){ el.classList.remove('show'); return; } const zs=M.zones, i=Math.min(stepIdx(),zs.length-1);
  el.innerHTML=`<div class="st-pips">${zs.map((z,j)=>`<span class="pip ${j<i?'done':j===i?'cur':''}"${IS_PLAYER?'':` title="${z.n}. ${z.name}" onclick="setStep('${z.id}')"`}>${j===i?z.n:''}</span>`).join('<i></i>')}</div><div class="st-t"><small>Стъпка ${zs[i].n} от ${zs.length}</small><b>${zs[i].name}</b></div>`; el.classList.add('show'); }
function freshMapState(M){ const tokens=PCS.map((p,i)=>{ const [x,y]=M.start(i); return {id:p.id,name:p.name,ini:p.ini,color:p.color,type:'pc',x:x*M.W,y:y*M.H,hp:null,max:null,hidden:false}; }); const traps={}; M.traps.forEach(t=>traps[t.id]={state:'hidden',x:t.x,y:t.y}); const zones={}; M.zones.forEach(z=>zones[z.id]={rev:false}); const st={tokens,traps,zones,strokes:[],fogV:0,allRev:false,grid:M.grid,gridPx:M.gridPx,zoneActive:null}; if(M.plates){ st.seed=Math.floor(Math.random()*1e9); st.hungry=M.plates.none?[]:genHungry(M,st.seed); st.ptype=M.plates.none?{}:genTypes(M,st.hungry,st.seed); st.sated={}; st.hunger=0; st.teases=0; st.round=0; st.hz=[]; st.pend=[]; st.spoken={}; st.gaze={}; st.gazeT=M.plates.none?{}:gazeTargets(M,st.hungry,st.ptype); } st.shapes=[]; if(M.hooks&&M.hooks.fresh) M.hooks.fresh(st); return st; }
function freshState(){ const maps={}; MAP_ORDER.forEach(id=>maps[id]=freshMapState(MAPS[id])); return {v:2,view:homeMap(),viewTs:0,step:firstStep(),maps,scaleFt:5,log:[],voice:null,fx:[],beam:null,gate:0,alarm:null,riddle:null,ts:0,rev:0,wid:''}; }
function migrate(st){ try{ if(!st||st.v!==2||!st.maps) return freshState(); MAP_ORDER.forEach(id=>{ const Mm=MAPS[id]; if(!st.maps[id]){ st.maps[id]=freshMapState(Mm); return; } const ms=st.maps[id]; const f=freshMapState(Mm); ms.traps=ms.traps||{}; Mm.traps.forEach(t=>{ if(!ms.traps[t.id]) ms.traps[t.id]={state:'hidden',x:t.x,y:t.y}; }); ms.zones=ms.zones||{}; Mm.zones.forEach(z=>{ if(!ms.zones[z.id]) ms.zones[z.id]={rev:false}; }); if(!Array.isArray(ms.tokens)||!ms.tokens.length) ms.tokens=f.tokens; ms.strokes=ms.strokes||[]; if(ms.gridPx==null) ms.gridPx=Mm.gridPx; if(ms.grid==null) ms.grid=Mm.grid; if(Mm.plates&&!Array.isArray(ms.hungry)){ ms.seed=f.seed; ms.hungry=f.hungry; ms.ptype=f.ptype; ms.sated={}; ms.hunger=0; ms.gaze={}; ms.gazeT=f.gazeT; } if(Mm.plates&&!ms.ptype){ ms.ptype=genTypes(Mm,ms.hungry,ms.seed||1); ms.gazeT=gazeTargets(Mm,ms.hungry,ms.ptype); } if(Mm.plates&&!ms.gazeT) ms.gazeT=gazeTargets(Mm,ms.hungry,ms.ptype); if(Mm.plates){ ms.hz=ms.hz||[]; ms.pend=(ms.pend||[]).filter(p=>p&&p.kind&&Array.isArray(p.targets)); ms.round=ms.round||0; ms.teases=ms.teases||0; ms.spoken=ms.spoken||{}; } if(!ms.sated) ms.sated={}; if(!ms.gaze) ms.gaze={}; if(!Array.isArray(ms.shapes)) ms.shapes=[]; if(Mm.hooks&&Mm.hooks.fresh) Mm.hooks.fresh(ms); (ms.tokens||[]).forEach(t=>{ if(t.type==='npc'&&t.ini==='КП'&&!t.model) t.model='pilgrim'; }); }); if(typeof st.rev!=='number'||!isFinite(st.rev)) st.rev=0; if(typeof st.wid!=='string') st.wid=''; if(!MAPS[st.view]) st.view=homeMap(); if(TPL){ const h=stepsMap(); if(!h||!h.zones.some(z=>z.id===st.step)) st.step=firstStep(); } else { const OLD={z1:'st1',z2:'st2',z3:'st2',z4:'st3',z5:'st3',z6:'st3',z7:'st3'}; if(OLD[st.step]) st.step=OLD[st.step]; if(!st.step||!MAPS.hub.zones.some(z=>z.id===st.step)) st.step='st1'; } st.log=st.log||[]; st.fx=st.fx||[]; return st; }catch(e){ console.warn('migrate',e); return freshState(); } }
let lastFx=0,lastVoiceTs=0,lastBeam=0,lastFogV=-1,lastViewTs=0;
/* данните от базата и от стаята идват като замразени (read-only) обекти — работим с копие, иначе нищо не може да се промени */
function thaw(o){ try{ return JSON.parse(JSON.stringify(o)); }catch(e){ return o; } }
function mergeIncoming(n){ S=migrate(thaw(n)); if(S.view!==M.id || S.viewTs>lastViewTs){ switchMap(S.view,true); } else if(MS().fogV!==lastFogV) fogRebuild(); runNewEvents(); tipCheck(); syncCondLegend(); if(!IS_PLAYER) buildAll(); buildSave(); buildStepBar(); }
function runNewEvents(){ (S.fx||[]).forEach(f=>{ if(f.id>lastFx){ lastFx=f.id; if(f.map===M.id) spawnFx(f.type,f.x,f.y,f.o||{}); } }); if(S.voice&&S.voice.ts>lastVoiceTs){ lastVoiceTs=S.voice.ts; showVoice(S.voice.text,S.voice.who); } if(S.stepTs&&S.stepTs>lastStepTs){ lastStepTs=S.stepTs; if(M.kind==='hub'){ const z=M.zones[stepIdx()]; if(z) showZoneLabel(z); } } if(S.beam&&S.beam.start>lastBeam){ lastBeam=S.beam.start; beamLocal={start:S.beam.start}; sfx('beam'); } updateAlarm(); }
/* Първото състояние след отваряне или презареждане: репликите, ефектите, лъчът и стъпките в него вече са минали — не се разиграват наново. */
function markSeen(st){ if(!st) return; lastFx=Math.max(0,...(st.fx||[]).map(f=>f.id)); lastVoiceTs=st.voice?st.voice.ts:0; lastBeam=st.beam?st.beam.start:0; if(typeof lastStepTs!=='undefined') lastStepTs=st.stepTs||0;
  for(const id in (st.maps||{})){ const ms=st.maps[id]||{}; const tr=ms.trails||{}; for(const k in tr){ if(tr[k]&&tr[k].id) TRSEEN[tr[k].id]=-1e12; } (ms.tokens||[]).forEach(t=>{ if(t.walk&&t.walk.id) WALKSEEN[t.walk.id]=-1e12; }); } }

/* ---------- Плочи (пъзелът на зона 1) ---------- */
function prng(seed){ let a=seed>>>0; return ()=>{ a=(a+0x6D2B79F5)>>>0; let t=a; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }; }
function plateGeom(Mm){ const P=Mm.plates; const cw=(P.x1-P.x0)*Mm.W/P.cols; const rows=Math.round((P.y1-P.y0)*Mm.H/cw); const ch=(P.y1-P.y0)*Mm.H/rows; return {cw,ch,rows,cols:P.cols,x0:P.x0*Mm.W,y0:P.y0*Mm.H}; }
function plateCenter(Mm,c,r){ const g=plateGeom(Mm); return [g.x0+(c+.5)*g.cw,g.y0+(r+.5)*g.ch]; }
function plateAt(Mm,x,y){ if(!Mm.plates) return null; const g=plateGeom(Mm); const c=Math.floor((x-g.x0)/g.cw),r=Math.floor((y-g.y0)/g.ch); if(c<0||c>=g.cols||r<0||r>=g.rows) return null; return c+','+r; }
function keyCR(k){ return k.split(',').map(Number); }
function plateRect(c,r){ const g=plateGeom(M); const x=g.x0+c*g.cw,y=g.y0+r*g.ch; return {x,y,w:g.cw,h:g.ch,cx:x+g.cw/2,cy:y+g.ch/2}; }
function cellW(){ return M.plates?plateGeom(M).cw:46; }
function easeO(t){ t=Math.max(0,Math.min(1,t)); return 1-Math.pow(1-t,3); }
function genHungry(Mm,seed){ const g=plateGeom(Mm); const R=prng(seed); const set=new Set(); const sb=Mm.plates.safeBottom||0; for(let r=1;r<g.rows-sb;r++){ let n=1+Math.floor(R()*3); if(r===1) n=1; const cols=[...Array(g.cols).keys()].sort(()=>R()-.5).slice(0,n); cols.forEach(c=>set.add(c+','+r)); } return [...set]; }

/* Осем типа гладни плочи. Общите признаци важат за всички; всеки тип има и свой. */
const PT_ORDER=['pit','stone','slam','acid','suck','gas','pulse','fire'];
const PT={
 pit:{icon:'🕳',name:'Гърлото',col:'#e0483c',ab:'Ловкост',dc:14,dmg:'2d6',dt:'удар',
  tell:'Почукана с прът кънти кухо, а ехото се връща след цяла секунда (Възприятие DC 13). По ставите ѝ няма нито един лишей — дори по външния ръб.',
  eff:'Плочата се разтваря като сфинктер. <b>Провал:</b> падане 20 фута в шахтата — 2d6 удар, повален. <b>Успех:</b> хваща се за ръба и се изтъркулва на съседна плоча (повален). След 2 рунда плочата се затваря: вътре е мрак и 1d6 киселина/рунд; изход — Сила DC 18 отвътре или 25 щета по плочата (КБ 17) отвън.',
  obj:'Плочата се разтваря и предметът изчезва; след цяла секунда отдолу идва мокър, далечен удар.',
  voice:'Ммм. Хапка падна право в гърлото. Ние, коремът, обичаме храна, която сама намира пътя.'},
 stone:{icon:'🗿',name:'Коленичването',col:'#aab3bd',ab:'Мъдрост',dc:14,
  tell:'В камъка има две плитки вдлъбнатини на разстояние колкото колене — изтъркани от хора, коленичили тук (Проучване DC 15). Над нея мъглата стои мъртва — не се оттича. Статуите по бордюра гледат точно такива плочи.',
  eff:'Тих, неустоим зов да коленичиш и да се молиш. <b>Провал:</b> коленичи — повален и обездвижен; в началото на следващия си ход: Издръжливост DC 14 или <b>Вкаменен</b> — още една статуя по пътя. Съюзник може да го изтръгне преди това (действие, Атлетика или Убеждаване DC 14). <b>Успех:</b> устоява.',
  obj:'Нищо. Предметът си стои. Тази плоча не яде предмети — яде волята.',
  voice:'Коленичи, парче. Коленичилата храна не бяга.'},
 slam:{icon:'✋',name:'Ръцете на поклонника',col:'#d9b45a',ab:'Ловкост',dc:15,dmg:'3d10',dt:'удар',half:true,
  tell:'Дланите на най-близката статуя не са долепени — между тях има пръст разстояние, а по плочата лежи фин каменен прах (Проучване DC 14).',
  eff:'Най-близката статуя се извръща и стоварва каменните си длани върху плочата. <b>Провал:</b> 3d10 удар и повален. <b>Успех:</b> половината. Плочата става на чакъл — труден терен. При Глад 3+ статуята остава будна.',
  obj:'Дланите на статуята се стоварват — предметът е на прах. Статуята бавно се връща в молитва.',
  voice:'Нашите поклонници още помнят как се меси тесто.'},
 acid:{icon:'💧',name:'Слюнката',col:'#b6e04c',ab:'Ловкост',dc:13,dmg:'3d6',dt:'киселина',half:true,
  tell:'Ставите около нея са разядени и по-широки, ръбовете — заоблени като подсмукнат бонбон; мирише на оцет и жлъчка (Оцеляване или Медицина DC 13).',
  eff:'Ставите бликват жълто-зелена слюнка — плочата и четирите съседни. <b>Провал:</b> 3d6 киселина. <b>Успех:</b> половината. Остава локва за 3 рунда: труден терен, 2d4 киселина при влизане или в началото на хода. Кожа, кост и дърво по екипировката се разяждат.',
  obj:'Ставите изсъскват, предметът пуши и се топи като захар.',
  voice:'Слюнката потече. Значи е време за ядене.'},
 suck:{icon:'🌀',name:'Вдишването',col:'#7fb2e6',ab:'Сила',dc:14,
  tell:'Мъглата над нея не просто се оттича — върти се бавно, като вода към отточна дупка (Възприятие DC 15 при наблюдение).',
  eff:'Плочата вдишва. Всички до 10 фута — <b>Провал:</b> издърпани 10 фута към нея; който стигне плочата, потъва до коленете (обездвижен, 1d6 киселина/ход, Сила DC 15 за освобождаване). <b>Успех:</b> устоява. Издърпан върху друга гладна плоча — задейства и нея.',
  obj:'Мъглата се завихря, предметът е изтръгнат и погълнат.',
  voice:'Ние вдишваме. Храната идва сама.'},
 gas:{icon:'☁',name:'Оригването',col:'#b3b84a',ab:'Издръжливост',dc:14,
  tell:'В росата по съседните плочи се надигат ситни мехурчета; мирише на развалени яйца (Възприятие DC 12 — по миризмата).',
  eff:'Плочата се надига и изригва гнил газ — сфера 15 фута, силно затъмнено. <b>Провал:</b> отровен и губи действието си (повръща); повтаря в края на всеки свой ход. <b>Успех:</b> задържа дъха си. Облакът пълзи 5 фута/рунд нагоре по пътя, 3 рунда.',
  obj:'Тежко, мокро оригване. Облакът тръгва нагоре по пътя.',
  voice:'Ммм. Пардон. Предишното парче беше тежко.'},
 pulse:{icon:'💓',name:'Пулсът',col:'#e06a8a',ab:'Сила',dc:13,
  tell:'Длан или чаша вода върху нея — бавен пулс, около шест удара в минута; от време на време плочата едва забележимо подскача (Възприятие DC 14).',
  eff:'Удар на сърце под пътя — вълна минава по целия ред. Всички в реда — <b>Провал:</b> повалени и отблъснати 10 фута назад. <b>Успех:</b> остават на крака. Отблъснат върху гладна плоча — задейства и нея.',
  obj:'Предметът подскача — веднъж, дваж — в ритъма на огромно сърце.',
  voice:'Чувате ли? Това сме ние. Гладни сме.'},
 fire:{icon:'🔥',name:'Жлъчният огън',col:'#ff8a3c',ab:'Ловкост',dc:14,dmg:'4d6',dt:'огън',half:true,
  tell:'Пламъкът на най-близката купа клони към нея по-силно, отколкото към всяка друга плоча; в ставите има сажди (Възприятие DC 13).',
  eff:'Пламъкът от най-близката купа е засмукан по земята до плочата — линия 5 фута. Всички по линията — <b>Провал:</b> 4d6 огън. <b>Успех:</b> половината. Купата угасва за 1 рунд.',
  obj:'Огнен език пробягва по земята от купата до предмета и го овъглява.',
  voice:'Огънят е за готвене. Храната — за ядене.'}
};
const PT_W={pit:22,stone:12,slam:12,acid:14,suck:12,gas:10,pulse:9,fire:9};
function genTypes(Mm,hungry,seed){ const R=prng((seed^0x5bd1e995)>>>0); const g=plateGeom(Mm); const edge=k=>{ const c=+k.split(',')[0]; return c<=1||c>=g.cols-2; }; const keys=hungry.slice(); for(let i=keys.length-1;i>0;i--){ const j=Math.floor(R()*(i+1)); const t=keys[i]; keys[i]=keys[j]; keys[j]=t; } const out={}; PT_ORDER.forEach(t=>{ const k=keys.find(k=>!out[k]&&(t!=='slam'||edge(k))); if(k) out[k]=t; }); keys.forEach(k=>{ if(out[k]) return; const cand=PT_ORDER.filter(t=>t!=='slam'||edge(k)); let tot=0; cand.forEach(t=>tot+=PT_W[t]); let x=R()*tot; for(const t of cand){ x-=PT_W[t]; if(x<=0){ out[k]=t; break; } } if(!out[k]) out[k]='pit'; }); return out; }
/* Всяка статуя гледа плочата на Коленичването, която я е вкаменила. */
function gazeTargets(Mm,hungry,ptype){ const out={}; const pool0=ptype?hungry.filter(k=>ptype[k]==='stone'):[]; const pool=pool0.length?pool0:hungry; Mm.traps.filter(t=>t.fx==='statue').forEach(t=>{ const sx=t.x*Mm.W,sy=t.y*Mm.H; let best=null,bd=1e9; pool.forEach(k=>{ const [c,r]=keyCR(k); const [px,py]=plateCenter(Mm,c,r); const d=Math.hypot(px-sx,(py-sy)*1.6); if(d<bd){ bd=d; best=k; } }); out[t.id]=best; }); return out; }
function isHungry(k){ const ms=MS(); if(!ms.hungry||!ms.hungry.includes(k)) return false; return !(ms.sated&&ms.sated[k]); }
let showTypes=true, selPlate=null, plateFx=[];
function reshufflePlates(){ if(!M.plates) return; const ms=MS(); ms.seed=Math.floor(Math.random()*1e9); ms.hungry=genHungry(M,ms.seed); ms.ptype=genTypes(M,ms.hungry,ms.seed); ms.sated={}; ms.gaze={}; ms.gazeT=gazeTargets(M,ms.hungry,ms.ptype); ms.hunger=0; ms.teases=0; ms.pend=(ms.pend||[]).filter(p=>p.kind!=='plate'); pushFx('reshuffle',W/2,H/2,{}); speak('Коремът се обръща. Всичко, което беше сито, пак е гладно.'); log('<span class="dmg">🔀 Коремът се обръща — нова шарка и нови типове плочи.</span> Гладът се връща на 0.','warn'); const on=ms.tokens.filter(t=>!t.hidden&&tokCell(t)&&!(t.cond&&(t.cond.stone===2||t.cond.pit))&&!pendingFor(t.id)); if(on.length) addFollow('turn',on); save(true); buildSave(); buildTraps(); buildScene(); }
function askReshuffle(){ const n=(MS().pend||[]).length; askConfirm({icon:'🔀',title:'Коремът се обръща?',text:(n?`Има ${n===1?'едно нерешено хвърляне':n+' нерешени хвърляния'} — тези за плочите ще се изгубят. `:'')+'Нова шарка и нови типове плочи; Гладът се връща на 0.',yes:'🔀 Обърни',onYes:()=>reshufflePlates()}); }
function plateAction(k,act){ const ms=MS(); const [c,r]=keyCR(k); const [x,y]=plateCenter(M,c,r); const isH=ms.hungry.includes(k); const h=isHungry(k); const P=isH?PT[ms.ptype[k]||'pit']:null;
  if(act==='inspect') log(isH?`🔍 Плоча ${c+1}/${r+1} — ${P.icon} <b>${P.name}</b>: ${P.tell}`:`🔍 Плоча ${c+1}/${r+1}: студена, влажна, с лишеи по ставите. Нищо особено.`);
  if(act==='object'){ if(h){ triggerPlate(k,{obj:true}); return; } log(`🪨 Плоча ${c+1}/${r+1}: предметът остава на плочата. Нищо.`); }
  if(act==='feed'){ if(h){ ms.sated[k]=1; pushFx('feed',x,y); log(`<span class="good">🍖 Плоча ${c+1}/${r+1} е нахранена — сита за около 10 минути игрово време.</span> Мъглата спира да се оттича в нея.`,'good'); } else log(`🍖 Плоча ${c+1}/${r+1}: храната остава върху камъка. Нищо.`); }
  if(act==='unsate'){ delete ms.sated[k]; log(`Плоча ${c+1}/${r+1} отново е гладна.`); }
  save(true); buildTraps(); }
function setPlateType(k,t){ const ms=MS(); if(!t){ ms.hungry=ms.hungry.filter(x=>x!==k); delete ms.ptype[k]; delete ms.sated[k]; } else { if(!ms.hungry.includes(k)) ms.hungry.push(k); ms.ptype[k]=t; } ms.gazeT=gazeTargets(M,ms.hungry,ms.ptype); save(true); buildTraps(); }

/* --- помощни --- */
function tokCell(t){ return plateAt(M,t.x,t.y); }
function setCond(t,c,v){ t.cond=t.cond||{}; if(v) t.cond[c]=v; else delete t.cond[c]; }
function moveTokTo(t,k){ const [c,r]=keyCR(k); const [x,y]=plateCenter(M,c,r); t.x=x; t.y=y; }
function neighbors(k){ const [c,r]=keyCR(k); const g=plateGeom(M); const out=[]; for(let dc=-1;dc<=1;dc++) for(let dr=-1;dr<=1;dr++){ if(!dc&&!dr) continue; const cc=c+dc,rr=r+dr; if(cc<0||cc>=g.cols||rr<0||rr>=g.rows) continue; out.push(cc+','+rr); } return out; }
function safeNeighbor(k,prefer){ const ms=MS(); const occ=new Set(ms.tokens.map(tokCell)); const [c,r]=keyCR(k); const pf=prefer?keyCR(prefer):[c,r+1]; const sc=n=>{ const A=keyCR(n); return Math.hypot(A[0]-pf[0],A[1]-pf[1])+(occ.has(n)?3:0)+((ms.hz||[]).some(h=>h.k==='acid'&&h.cells.some(([a,b])=>a+','+b===n))?1.5:0); }; const cand=neighbors(k).filter(n=>!isHungry(n)&&!(ms.hz||[]).some(h=>(h.k==='pit'||h.k==='sealed')&&h.key===n)); cand.sort((a,b)=>sc(a)-sc(b)); return cand[0]||k; }
function occupiedBy(k,except){ return MS().tokens.some(o=>o!==except&&!(o.cond&&o.cond.pit===2)&&tokCell(o)===k); }
function pullToward(t,k,n){ const cur=tokCell(t); if(!cur) return; let [c,r]=keyCR(cur); const [c0,r0]=keyCR(k); for(let i=0;i<n;i++){ if(c===c0&&r===r0) break; const nc=c+Math.sign(c0-c), nr=r+Math.sign(r0-r); if(occupiedBy(nc+','+nr,t)) break; c=nc; r=nr; } moveTokTo(t,c+','+r); }
function pushBack(t,n){ const cur=tokCell(t); if(!cur) return; const g=plateGeom(M); let [c,r]=keyCR(cur); for(let i=0;i<n;i++){ const nr=Math.min(g.rows-1,r+1); if(nr===r||occupiedBy(c+','+nr,t)) break; r=nr; } moveTokTo(t,c+','+r); }
function chainTo(t,p,ch){ const k=tokCell(t); if(!k||k===p.key||!isHungry(k)||(p.chain||0)>=2) return; ch.push({tid:t.id,k}); }
function nearestStatueTo(x,y,all){ let best=null,bd=1e9; M.traps.filter(t=>t.fx==='statue'&&(all||MS().traps[t.id].state!=='triggered')).forEach(t=>{ const st=MS().traps[t.id]; const d=Math.hypot(st.x*W-x,st.y*H-y); if(d<bd){ bd=d; best=t; } }); return best; }
function nearestBowl(x,y){ const dark=new Set((MS().hz||[]).filter(h=>h.k==='dark').map(h=>h.bi)); let best=null,bd=1e9; (M.lights||[]).forEach(([lx,ly],i)=>{ if(dark.has(i)) return; const d=Math.hypot(lx*W-x,ly*H-y); if(d<bd){ bd=d; best=[lx*W,ly*H,i]; } }); return best||[x-80,y,-1]; }
function crossCells(c,r){ const g=plateGeom(M); return [[c,r],[c-1,r],[c+1,r],[c,r-1],[c,r+1]].filter(([a,b])=>a>=0&&a<g.cols&&b>=0&&b<g.rows); }
function distToSeg(px,py,x1,y1,x2,y2){ const dx=x2-x1,dy=y2-y1; const L=dx*dx+dy*dy||1; let t=((px-x1)*dx+(py-y1)*dy)/L; t=Math.max(0,Math.min(1,t)); return Math.hypot(px-(x1+t*dx),py-(y1+t*dy)); }
function setGaze(id,v){ MS().gaze[id]=v; save(true); buildTraps(); }

/* --- задействане: стъпване → прозорец със спасително хвърляне → изход и анимация --- */
const R1=v=>Math.round(v*10)/10;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const AB={STR:'Сила',DEX:'Ловкост',CON:'Издръжливост',INT:'Интелект',WIS:'Мъдрост',CHA:'Харизма'};
/* последващи хвърляния: минават през същия прозорец като плочите */
const FU={
 kneel:{icon:'🙏',name:'Каменната молитва',col:'#aab3bd',ab:'Издръжливост',dc:14,eff:'Камъкът пълзи нагоре по краката на коленичилия. <b>Провал:</b> <b>Вкаменен</b> — още една статуя по пътя (до Greater Restoration). <b>Успех:</b> изтръгва се от зова и се изправя.'},
 gasr:{icon:'☁',name:'Гнилият газ',col:'#b3b84a',ab:'Издръжливост',dc:14,eff:'Стои в облака или вече е отровен. <b>Провал:</b> отровен — губи действието си (повръща). <b>Успех:</b> задържа дъха си и отровата отминава.'},
 turn:{icon:'🔀',name:'Коремът се обръща',col:'#e0483c',ab:'Ловкост',dc:12,eff:'Целият път се надига и се пренарежда под краката. <b>Провал:</b> повален. <b>Успех:</b> остава на крака.'}
};
function newPid(){ return 'p'+Date.now().toString(36)+Math.floor(Math.random()*1e5).toString(36); }
function pendKw(s){ return s&&typeof s.kw==='string'&&s.kw?esc(s.kw):'Спасително хвърляне'; }
function pendSpec(p){ if(PEND[p.kind]) return PEND[p.kind].spec(p); if(p.kind==='plate'){ const P=PT[p.type]||PT.pit; return {icon:P.icon,name:P.name,col:P.col,ab:P.ab,dc:P.dc,dmg:P.dmg,dt:P.dt,half:P.half,eff:P.eff}; }
  if(p.kind==='trap'){ const t=M.traps.find(t=>t.id===p.trap)||{}; const m=String(t.save||'').match(/([A-Z]{3})\s*(\d+)/)||[]; return {icon:t.icon||'⚠',name:t.name||'Капан',col:'#e6a03c',ab:AB[m[1]]||m[1]||'Спасително',dc:+m[2]||10,dmg:t.dmg,dt:'',half:false,eff:t.effect||''}; }
  return FU[p.type]||FU.turn; }
function pendingFor(tid){ const ms=MS(); return ((ms&&ms.pend)||[]).some(p=>p.targets.some(t=>t.id===tid&&t.res==null)); }
function isPilgrim(t){ return t.type==='npc'&&(t.model==='pilgrim'||t.ini==='КП'); }
function inGasCloud(t){ const g=plateGeom(M); return (MS().hz||[]).some(h=>{ if(h.k!=='gas') return false; const [gx,gy]=plateCenter(M,h.c,h.r); return Math.hypot((t.x-gx)/g.cw,(t.y-gy)/g.ch)<=3.05; }); }
/* статуята, която удря: най-близката още каменна или будна и наблизо; празен постамент не удря */
function slamSource(x,y){ const ms=MS(); const cw=cellW(); let best=null,bd=1e9,any=null,ad=1e9; M.traps.filter(t=>t.fx==='statue').forEach(t=>{ const st=ms.traps[t.id]; const d=Math.hypot(st.x*W-x,st.y*H-y); if(d<ad){ ad=d; any={t,tk:null}; } const tk=ms.tokens.find(o=>o.sid===t.id&&!(o.hp!=null&&o.hp<=0)); if(st.state==='triggered'){ if(!tk) return; const dt=Math.hypot(tk.x-x,tk.y-y); if(dt>cw*4.5) return; if(dt<bd){ bd=dt; best={t,tk}; } return; } if(d<bd){ bd=d; best={t,tk:null}; } }); return best||any; }
function triggerPlate(k,opts){ opts=opts||{}; const ms=MS(); if(!M.plates||!ms.hungry||!ms.hungry.includes(k)) return; ms.pend=ms.pend||[];
  if(ms.pend.some(p=>p.kind==='plate'&&p.key===k)) return;
  const type=(ms.ptype&&ms.ptype[k])||'pit'; const P=PT[type]; const [c,r]=keyCR(k); const R=plateRect(c,r); const x=R.cx,y=R.cy; const obj=!!opts.obj;
  if(obj&&type==='stone'){ log(`🪨 Плоча ${c+1}/${r+1}: предметът си стои. Нищо. <span class="muted">(${P.icon} ${P.name} не реагира на предмети)</span>`); return; }
  const o={c,r,obj:obj?1:0};
  if(type==='slam'){ const s=slamSource(x,y); if(s){ const ss=ms.traps[s.t.id]; o.sx=R1(ss.x*W); o.sy=R1(ss.y*H); o.sid=s.t.id; if(s.tk){ o.sx=R1(s.tk.x); o.sy=R1(s.tk.y); o.stk=s.tk.id; } } else { o.sx=x-120; o.sy=y; } }
  if(type==='fire'){ const b=nearestBowl(x,y); o.bx=R1(b[0]); o.by=R1(b[1]); o.bi=b[2]; }
  if(type==='acid') o.cells=crossCells(c,r);
  const by=opts.by||null; const targets=plateTargets(type,k,o);
  targets.sort((a,b)=>((a.id===by?0:1)-(b.id===by?0:1))||(Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)));
  const p={id:newPid(),kind:'plate',type,key:k,o,dmg:P.dmg?roll(P.dmg):null,chain:opts.chain||0,from:opts.from||null,by,t0:Date.now(),targets:targets.map(t=>({id:t.id,name:t.name,res:null}))};
  if(!targets.length){ firePend(p); return; }
  ms.pend.push(p); pushFx('p_tell',x,y,{c,r,n:targets.length});
  const who=by&&ms.tokens.find(t=>t.id===by);
  log(`⚠ ${P.icon} <b>${P.name}</b> — плоча ${c+1}/${r+1}${obj?' (хвърлен предмет)':who?` (стъпи ${esc(who.name)})`:''}. Спасително <b>${P.ab} DC ${P.dc}</b>: ${targets.map(t=>esc(t.name)).join(', ')}.`,'warn');
  save(true); buildSave(); buildTraps(); }
function hungerEffects(x,y,spoke){ const ms=MS(); const h=ms.hunger||0; const mid=M.id; if(h===2||h===4){ const ns=nearestStatueTo(x,y); if(ns){ log(`Глад ${h}: <b>${ns.name}</b> се пропуква по ставите и се изправя.`,'warn'); setTimeout(()=>{ if(M.id===mid&&MS().traps[ns.id]&&MS().traps[ns.id].state!=='triggered') triggerTrap(ns.id); },2600); } } if(h===3){ log('<span class="warn">Глад 3: Погледът се обръща към пътя — Сканиране всеки рунд.</span>','warn'); if(!spoke&&!TPL) setTimeout(()=>{ if(M.id===mid) speak(VOICE.plates); },3200); } if(h>=5&&!(ms.turnAt&&Date.now()-ms.turnAt<9000)){ ms.turnAt=Date.now(); log('<span class="dmg">Глад 5: коремът се обръща!</span>','warn'); setTimeout(()=>{ if(M.id===mid) reshufflePlates(); },3600); } }
function plateTargets(type,k,o){ const ms=MS(); const g=plateGeom(M); const toks=ms.tokens.filter(t=>!t.hidden&&!(t.cond&&(t.cond.stone===2||t.cond.pit))&&!((type==='stone'||type==='gas')&&isPilgrim(t))); const [c,r]=keyCR(k); const [x,y]=plateCenter(M,c,r);
  if(type==='pit'||type==='stone'||type==='slam') return toks.filter(t=>tokCell(t)===k);
  if(type==='acid'){ const set=new Set(o.cells.map(([a,b])=>a+','+b)); return toks.filter(t=>set.has(tokCell(t))); }
  if(type==='suck') return toks.filter(t=>Math.max(Math.abs(t.x-x)/g.cw,Math.abs(t.y-y)/g.ch)<=2.05);
  if(type==='gas') return toks.filter(t=>Math.hypot((t.x-x)/g.cw,(t.y-y)/g.ch)<=3.05);
  if(type==='pulse') return toks.filter(t=>Math.abs(t.y-y)<g.ch*.5&&t.x>=g.x0&&t.x<=g.x0+g.cols*g.cw);
  if(type==='fire') return toks.filter(t=>distToSeg(t.x,t.y,o.bx,o.by,x,y)<g.cw*.6);
  return []; }
/* изходите: променят състоянието и връщат текст за Хрониката (msg) и кратък надпис над пулчето (ft) */
const pdm=p=>p.dmg?p.dmg.total:0;
const OUTCOME={
 pit:(t,ok,p)=>{ if(ok){ moveTokTo(t,safeNeighbor(p.key,p.from)); setCond(t,'prone',1); return {msg:'хваща се за ръба и се изтъркулва на съседна плоча — повален',ft:'ХВАЩА СЕ ЗА РЪБА'}; } moveTokTo(t,p.key); setCond(t,'pit',1); setCond(t,'prone',1); return {msg:`пада в шахтата — <b>${pdm(p)}</b> удар, повален`,ft:'−'+pdm(p)}; },
 stone:(t,ok)=>{ if(ok) return {msg:'устоява на зова',ft:'УСТОЯВА'}; setCond(t,'stone',1); setCond(t,'prone',1); setCond(t,'rest',1); return {msg:'коленичи — повален и обездвижен; на следващия рунд: Издръжливост DC 14 или Вкаменен',ft:'КОЛЕНИЧИ'}; },
 slam:(t,ok,p)=>{ const d=pdm(p); if(ok) return {msg:`отскача изпод дланите — половин щета, <b>${Math.floor(d/2)}</b> удар`,ft:'−'+Math.floor(d/2)}; setCond(t,'prone',1); return {msg:`<b>${d}</b> удар и повален`,ft:'−'+d}; },
 acid:(t,ok,p)=>{ const d=pdm(p); return ok?{msg:`половин щета — <b>${Math.floor(d/2)}</b> киселина`,ft:'−'+Math.floor(d/2)}:{msg:`<b>${d}</b> киселина`,ft:'−'+d}; },
 fire:(t,ok,p)=>{ const d=pdm(p); return ok?{msg:`половин щета — <b>${Math.floor(d/2)}</b> огън`,ft:'−'+Math.floor(d/2)}:{msg:`<b>${d}</b> огън`,ft:'−'+d}; },
 suck:(t,ok,p,ch)=>{ if(ok) return {msg:'устоява на вдишването',ft:'УСТОЯВА'}; if(tokCell(t)!==p.key) pullToward(t,p.key,2); if(tokCell(t)===p.key){ setCond(t,'grab',1); setCond(t,'rest',1); return {msg:'издърпан върху плочата — потъва до коленете (обездвижен, 1d6 киселина/ход, Сила DC 15)',ft:'ПОГЪЛНАТ ДО КОЛЕНЕТЕ',g:1}; } chainTo(t,p,ch); return {msg:'издърпан 10 фута към плочата',ft:'ИЗДЪРПАН'}; },
 gas:(t,ok)=>{ if(ok) return {msg:'задържа дъха си',ft:'ЗАДЪРЖА ДЪХА'}; setCond(t,'poison',1); return {msg:'отровен — губи действието си (повръща)',ft:'ОТРОВЕН'}; },
 pulse:(t,ok,p,ch)=>{ if(ok) return {msg:'остава на крака',ft:'НА КРАКА'}; setCond(t,'prone',1); pushBack(t,2); chainTo(t,p,ch); return {msg:'повален и отблъснат 10 фута назад',ft:'ПОВАЛЕН'}; }
};
function resolveT(id,tid,ok){ const ms=MS(); const p=(ms.pend||[]).find(p=>p.id===id); if(!p) return; const tg=p.targets.find(t=>t.id===tid); if(!tg) return; tg.res=ok?1:0; if(p.targets.every(t=>t.res!=null)){ ms.pend=ms.pend.filter(x=>x.id!==id); firePend(p); } else { save(true); buildSave(); } }
function resolveAll(id,ok){ const ms=MS(); const p=(ms.pend||[]).find(p=>p.id===id); if(!p) return; p.targets.forEach(t=>{ if(t.res==null) t.res=ok?1:0; }); ms.pend=ms.pend.filter(x=>x.id!==id); firePend(p); }
function dismissPend(id){ const ms=MS(); const p=(ms.pend||[]).find(p=>p.id===id); ms.pend=(ms.pend||[]).filter(p=>p.id!==id); if(p){ const s=pendSpec(p); log(`✕ ${s.icon} ${s.name}: отменено от Водещия — нищо не се случва.`); } save(true); buildSave(); buildTraps(); }
function firePend(p){ if(p.kind==='plate') firePlate(p); else if(PEND[p.kind]) PEND[p.kind].fire(p); else fireFollow(p); buildSave(); buildTraps(); buildTokens(); }
function firePlate(p){ const ms=MS(); const type=p.type, P=PT[type], k=p.key; const [c,r]=keyCR(k); const R=plateRect(c,r); const x=R.cx,y=R.cy; const o=p.o; const obj=!!o.obj; const mid=M.id;
  if(type==='pit') addHazard({k:'pit',key:k,rounds:obj?1:2});
  if(type==='acid') addHazard({k:'acid',cells:o.cells,rounds:3});
  if(type==='gas') addHazard({k:'gas',c,r,rounds:3});
  if(type==='slam'&&!(ms.hz||[]).some(h=>h.k==='rubble'&&h.key===k)) addHazard({k:'rubble',key:k,rounds:-1});
  if(type==='fire'){ addHazard({k:'scorch',x0:o.bx,y0:o.by,x1:x,y1:y,rounds:1}); if(o.bi>=0) addHazard({k:'dark',bi:o.bi,rounds:1}); }
  const tk=[], lines=[], chains=[];
  p.targets.forEach(tg=>{ const t=ms.tokens.find(t=>t.id===tg.id); if(!t) return; const ok=!!tg.res; const x0=t.x,y0=t.y; const res=OUTCOME[type](t,ok,p,chains); tk.push({id:t.id,ok:ok?1:0,x0:R1(x0),y0:R1(y0),x1:R1(t.x),y1:R1(t.y),ft:res.ft,g:res.g?1:0}); lines.push(`<span class="${ok?'good':'dmg'}">${ok?'✓':'✗'} ${esc(t.name)}</span>: ${res.msg}`); });
  o.tk=tk; pushFx('p_'+type,x,y,o);
  let spoke=false; ms.spoken=ms.spoken||{}; if(!obj&&!ms.spoken[type]&&P.voice){ ms.spoken[type]=1; spoke=true; setTimeout(()=>{ if(M.id===mid) speak(P.voice); },2600); }
  log(`${P.icon} <b>${P.name}</b> — плоча ${c+1}/${r+1}${obj?' (хвърлен предмет)':''}. `+(obj?P.obj+' ':'')+(p.dmg&&tk.length?`Щета <span class="dmg">${p.dmg.total}</span> (${P.dmg}: ${p.dmg.rolls.join('+')})${P.half?', половината при успех':''}. `:'')+(lines.length?'<br>'+lines.join('<br>'):(obj?'':'Никой не е в обсега.')),'warn');
  if(obj){ ms.teases=(ms.teases||0)+1; if(ms.teases%2===0){ ms.hunger=(ms.hunger||0)+1; log('Коремът се дразни от трохите. <b>Глад +1</b>.','warn'); hungerEffects(x,y,spoke); } }
  else { ms.hunger=(ms.hunger||0)+1; hungerEffects(x,y,spoke); }
  if(type==='slam'&&o.sid&&(ms.hunger||0)>=3&&ms.traps[o.sid].state!=='triggered') setTimeout(()=>{ if(M.id===mid&&MS().traps[o.sid]&&MS().traps[o.sid].state!=='triggered') triggerTrap(o.sid); },2200);
  chains.forEach((ch,i)=>setTimeout(()=>{ if(M.id!==mid) return; const t=MS().tokens.find(q=>q.id===ch.tid); if(!t||tokCell(t)!==ch.k||!isHungry(ch.k)) return; log(`⛓ ${esc(t.name)} се озовава върху друга гладна плоча!`,'warn'); triggerPlate(ch.k,{by:t.id,chain:(p.chain||0)+1}); },2500+i*350));
  save(true); }
function addFollow(type,toks,extra){ const ms=MS(); if(!toks.length) return null; ms.pend=ms.pend||[]; const p=Object.assign({id:newPid(),kind:type==='trap'?'trap':'follow',type,t0:Date.now(),targets:toks.map(t=>({id:t.id,name:t.name,res:null}))},extra||{}); ms.pend.push(p); return p; }
function fireFollow(p){ const ms=MS(); const s=pendSpec(p); const tk=[], lines=[]; const dmg=p.dmg?p.dmg.total:0;
  p.targets.forEach(tg=>{ const t=ms.tokens.find(t=>t.id===tg.id); if(!t) return; const ok=!!tg.res; t.cond=t.cond||{}; let msg='',ft='';
    if(p.type==='kneel'){ if(ok){ delete t.cond.stone; delete t.cond.rest; delete t.cond.prone; msg='изтръгва се от зова и се изправя'; ft='СВОБОДЕН'; } else { t.cond.stone=2; delete t.cond.prone; delete t.cond.poison; t.cond.rest=1; msg='<b>Вкаменен</b> — още една статуя по пътя'; ft='ВКАМЕНЕН'; } }
    else if(p.type==='gasr'){ if(ok){ delete t.cond.poison; msg='задържа дъха си — отровата отминава'; ft='ДИША'; } else { t.cond.poison=1; msg='отровен — губи действието си (повръща)'; ft='ОТРОВЕН'; } }
    else if(p.type==='turn'){ if(ok){ msg='остава на крака'; ft='НА КРАКА'; } else { t.cond.prone=1; msg='повален'; ft='ПОВАЛЕН'; } }
    else { if(ok){ msg='преминава без шум'; ft='ПРЕМИНАВА'; } else { t.cond.prone=1; msg=(dmg?`<b>${dmg}</b> щета, `:'')+'повален'; ft=dmg?'−'+dmg:'ПОВАЛЕН'; } }
    tk.push({id:t.id,ok:ok?1:0,x:R1(t.x),y:R1(t.y),ft}); lines.push(`<span class="${ok?'good':'dmg'}">${ok?'✓':'✗'} ${esc(t.name)}</span>: ${msg}`); });
  const a=tk[0]||{x:W/2,y:H/2}; pushFx('p_fu',a.x,a.y,{type:p.type,tk});
  log(`${s.icon} <b>${s.name}</b> — ${s.ab} DC ${s.dc}.`+(lines.length?'<br>'+lines.join('<br>'):''),'warn'); save(true); }

/* --- трайни ефекти и рундове --- */
function addHazard(h){ const ms=MS(); h.id='h'+Date.now()+Math.floor(Math.random()*1e4); h.born=Date.now(); h.seed=Math.floor(Math.random()*1e9); ms.hz=ms.hz||[]; ms.hz.push(h); }
function removeHz(id){ const ms=MS(); const h=(ms.hz||[]).find(z=>z.id===id); if(h&&h.k==='pit'){ const [c,r]=keyCR(h.key); const R=plateRect(c,r); pushFx('p_pitclose',R.cx,R.cy,{c,r}); } ms.hz=(ms.hz||[]).filter(z=>z.id!==id); save(true); buildTraps(); }
function breakSealed(id){ const ms=MS(); const h=(ms.hz||[]).find(z=>z.id===id); if(!h) return; ms.tokens.forEach(t=>{ if(t.cond&&t.cond.pit===2&&tokCell(t)===h.key) t.cond.pit=1; }); h.k='pit'; h.rounds=1; h.born=Date.now(); const [c,r]=keyCR(h.key); const R=plateRect(c,r); pushFx('p_pit',R.cx,R.cy,{c,r}); log(`⛏ Плочата на ${c+1}/${r+1} е разбита — шахтата е отворена за 1 рунд.`,'good'); save(true); buildTraps(); buildTokens(); }
const HZN={pit:'🕳 Отворена шахта',sealed:'🕳 Затворена шахта — някой е вътре',acid:'💧 Локва слюнка',gas:'☁ Газов облак',rubble:'✋ Чакъл — труден терен',scorch:'🔥 Сажди',dark:'🔥 Угаснала купа'};
function hzWhere(z){ if(z.key){ const [c,r]=keyCR(z.key); return `${c+1}/${r+1}`; } if(z.cells){ const [c,r]=z.cells[0]; return `${c+1}/${r+1}`; } if(z.k==='gas') return `ред ${z.r+1}`; return ''; }
function nextRound(force){ const ms=MS();
  { const n=(ms.pend||[]).filter(p=>p.targets.some(t=>t.res==null)).length; const ev=window.event; if(n&&force!==true&&!IS_PLAYER&&ev&&ev.type==='click'){ askConfirm({icon:'⏳',title:'Има нерешени хвърляния',text:`${n===1?'Едно спасително хвърляне още чака':n+' спасителни хвърляния още чакат'} изход. Следващ рунд въпреки това?`,yes:'▶ Следващ рунд',no:'Първо хвърлянията',onYes:()=>nextRound(true)}); return false; } }
  ms.round=(ms.round||0)+1; const notes=[]; ms.hz=ms.hz||[];
  ms.hz.forEach(h=>{ if(h.rounds>0) h.rounds--; if(h.k==='gas'&&h.rounds>0) h.r=Math.max(0,h.r-1); });
  ms.hz.filter(h=>h.k==='pit'&&h.rounds===0).forEach(h=>{ const [c,r]=keyCR(h.key); const R=plateRect(c,r); pushFx('p_pitclose',R.cx,R.cy,{c,r}); const inside=ms.tokens.filter(t=>t.cond&&t.cond.pit===1&&tokCell(t)===h.key); inside.forEach(t=>setCond(t,'pit',2)); if(inside.length){ h.k='sealed'; h.rounds=-1; notes.push(`🕳 Плочата се затваря над <b>${inside.map(t=>esc(t.name)).join(', ')}</b> — мрак, 1d6 киселина/рунд. Изход: Сила DC 18 отвътре или 25 щета по плочата (КБ 17) отвън.`); } else notes.push(`🕳 Шахтата на ${c+1}/${r+1} се затваря.`); });
  ms.hz=ms.hz.filter(h=>h.rounds!==0);
  ms.hz=ms.hz.filter(h=>!(h.k==='sealed'&&!ms.tokens.some(t=>t.cond&&t.cond.pit===2&&tokCell(t)===h.key)));
  ms.tokens.forEach(t=>{ const cd=t.cond||{}; const k=tokCell(t);
    ms.hz.forEach(h=>{ if(h.k==='acid'&&k&&!cd.pit&&cd.stone!==2&&h.cells.some(([a,b])=>a+','+b===k)){ const d=roll('2d4'); notes.push(`💧 ${esc(t.name)} стои в слюнка: <b>${d.total}</b> киселина.`); } });
    if(cd.grab){ const d=roll('1d6'); notes.push(`🦷 ${esc(t.name)} е погълнат до коленете: <b>${d.total}</b> киселина (Сила DC 15 за освобождаване).`); }
    if(cd.pit===2){ const d=roll('1d6'); notes.push(`🕳 ${esc(t.name)} е затворен под плочата: <b>${d.total}</b> киселина.`); } });
  /* задължителните хвърляния за рунда минават през прозореца */
  const kn=ms.tokens.filter(t=>t.cond&&t.cond.stone===1&&!pendingFor(t.id));
  const gs=ms.tokens.filter(t=>!t.hidden&&!isPilgrim(t)&&!(t.cond&&(t.cond.stone||t.cond.pit))&&!pendingFor(t.id)&&((t.cond&&t.cond.poison)||inGasCloud(t)));
  if(kn.length){ addFollow('kneel',kn); notes.push(`🙏 ${kn.map(t=>esc(t.name)).join(', ')} — на колене: Издръжливост DC 14 или Вкаменен.`); }
  if(gs.length){ addFollow('gasr',gs); notes.push(`☁ ${gs.map(t=>esc(t.name)).join(', ')} — газът: Издръжливост DC 14 или отровен.`); }
  const first=kn[0]||gs[0]; if(first) pushFx('p_tell',first.x,first.y,{n:kn.length+gs.length});
  hook('round',ms,notes);
  log(`<b>— Рунд ${ms.round} —</b>`+(notes.length?'<br>'+notes.join('<br>'):' Нищо ново.'),'warn'); save(true); buildSave(); buildTraps(); buildTokens(); }
const CONDS=[['prone','⤵','Повален'],['rest','⛓','Обездвижен'],['poison','☠','Отровен'],['grab','🦷','Погълнат до коленете'],['pit','🕳','В шахтата (2-ри клик: затворена)'],['stone','🙏','Коленичил (2-ри клик: Вкаменен)']];
function toggleCond(id,k){ const t=MS().tokens.find(t=>t.id===id); if(!t) return; t.cond=t.cond||{}; if(k==='stone'||k==='pit'){ t.cond[k]=((t.cond[k]||0)+1)%3; if(!t.cond[k]) delete t.cond[k]; if(k==='stone'&&t.cond.stone===2){ delete t.cond.prone; delete t.cond.poison; t.cond.rest=1; log(`🗿 ${t.name} се вкаменява — още една статуя по пътя.`,'warn'); pushFx('p_kneel',t.x,t.y,{}); } } else { if(t.cond[k]) delete t.cond[k]; else t.cond[k]=1; } save(true); buildTokens(); }
/* ---------- Текуща карта ---------- */
let M=null, W=0, H=0; const MS=()=>S.maps[M.id];
const IMGS={}; function getImg(id){ if(!IMGS[id]){ const i=new Image(); i.src=MAPS[id].img; IMGS[id]=i; } return IMGS[id]; }
const FOGS={}; function getFog(id){ if(!FOGS[id]){ const c=document.createElement('canvas'); c.width=MAPS[id].W; c.height=MAPS[id].H; FOGS[id]=c; } return FOGS[id]; }
let fog=null,fctx=null;
/* Общи инструменти, които на това ниво нямат смисъл. Нивото ги изброява в hide:[…]; ниво-сцена (kind:'scene') без hide крие всички от SCENE_HIDE.
   Имена: grid (Грид), ruler (Линийка), spell (Магии), edit (Редакция), 3d, light (Светлина), pown (Местят), mobs (ново същество в „Токени“), tokens (раздел „Токени“).
   „Редакция“ се крие и сама, щом нивото няма маркери за капани. */
const TOOL_NAMES=['grid','ruler','spell','edit','3d','light','pown','mobs','tokens'], SCENE_HIDE=['grid','ruler','spell','edit','3d','light','pown','mobs'];
function hiddenTools(Mm){ Mm=Mm||M; const h=new Set(Array.isArray(Mm.hide)?Mm.hide:(Mm.kind==='scene'?SCENE_HIDE:[])); if(!Mm.traps||!Mm.traps.length) h.add('edit'); return h; }
function toolOff(n){ return !!M&&hiddenTools().has(n); }
/* ниво, на което играчите не местят пулчета (сцена) — за текстовете */
function noMoves(){ return !!M&&(M.kind==='scene'||toolOff('pown')); }
function syncHidden(){ const hs=hiddenTools(); TOOL_NAMES.forEach(n=>document.body.classList.toggle('no-'+n,hs.has(n)));
  if((tool==='ruler'&&hs.has('ruler'))||(tool==='edit'&&hs.has('edit'))){ tool='pan'; cv.className=''; rulerLocal=null; }
  if(hs.has('spell')){ try{ const b=document.getElementById('spell'); if(b) b.classList.remove('show'); if(typeof UT!=='undefined'&&UT&&UT.place) setUT(null); }catch(e){} }
  if(hs.has('tokens')&&!IS_PLAYER){ const on=document.querySelector('#sideTabs button.on'); if(on&&on.dataset.p==='tokens') showPane('scene'); } }
function switchMap(id,fromRemote){ if(!MAPS[id]) id=homeMap(); if(M) hook('leave'); M=MAPS[id]; W=M.W; H=M.H; fog=getFog(id); fctx=fog.getContext('2d'); getImg(id); lastViewTs=S.viewTs||0; parts.length=0; ANIM.length=0; for(const k in DISP) delete DISP[k]; seedParticles(); fogRebuild(); beamLocal=null; selPlate=null; cv.style.cursor=''; closeAsk(); hideTip(); hoverTrap=null; hook('enter'); fit(); buildMapSwitch(); document.getElementById('titleSub').textContent=(M.kicker||(TPL?TPL.sub:''))+(M.kind==='battle'?(M.kicker||(TPL&&TPL.sub)?' · ':'')+M.title:''); if(fromRemote||IS_PLAYER){ showIntro(); } document.body.classList.toggle('hub',M.kind==='hub'); syncHidden(); document.title=(M.kind==='hub'||!M.title||M.title===SITE)?SITE:M.title+' — '+SITE; stepDisp=null; if(M.kind==='hub'){ tool='pan'; cv.className=''; if(!IS_PLAYER) showPane('scene'); } if(!IS_PLAYER) buildAll(); cine=null; buildSave(); buildStepBar(); if(typeof fitTopbar==='function') fitTopbar(); }
/* Какво носи героят от карта в карта: „скрит“, точките живот и трайните състояния (вкаменен, затворен в шахтата).
   Краткотрайните (повален, обездвижен, погълнат до коленете, отровен, коленичил, в шахтата) остават на картата, където са получени.
   Ниво може да обяви свое трайно състояние: CARRY.ime=v=>!!v */
const CARRY={stone:v=>v===2,pit:v=>v===2};
function carryParty(from,to){ const a=S.maps[from], b=S.maps[to]; if(!a||!b||from===to) return; (a.tokens||[]).forEach(t=>{ if(t.type!=='pc') return; const u=(b.tokens||[]).find(o=>o.id===t.id&&o.type==='pc'); if(!u) return;
  u.hidden=!!t.hidden; u.hp=t.hp==null?null:t.hp; u.max=t.max==null?null:t.max; const ca=t.cond||{}; u.cond=u.cond||{};
  for(const k in CARRY){ if(CARRY[k](ca[k])) u.cond[k]=ca[k]; else if(CARRY[k](u.cond[k])) delete u.cond[k]; }
  if(u.hidden){ delete u.walk; if(b.trails) delete b.trails[u.id]; } }); }
function goMap(id){ if(S.view===id) return; if(!IS_PLAYER&&MAPS[id]) carryParty(S.view,id); S.view=id; S.viewTs=Date.now(); switchMap(id,false); showIntro(); log(`Преминаване към карта „${MAPS[id].title}“.`); save(true); }

/* ---------- Канвас, камера ---------- */
const cv=document.getElementById('map'),ctx=cv.getContext('2d');
let DPR=Math.min(1.5,window.devicePixelRatio||1);
const cam={s:1,x:0,y:0}; let vw=0,vh=0,userMoved=false;
function resize(){ if(!innerWidth||!innerHeight) return; vw=innerWidth; vh=innerHeight; cv.width=Math.floor(vw*DPR); cv.height=Math.floor(vh*DPR); cv.style.width=vw+'px'; cv.style.height=vh+'px'; }
/* завъртян телефон: изгледът се пренарежда, дори картата да е била местена */
/* нов размер на екрана: изгледът се събира наново, ако не е местен на ръка или ако екранът е завъртян (легнал ↔ изправен).
   Вика се от събитието resize, от наблюдателя на размера и от цикъла на рисуване — който пръв усети промяната. */
function resized(){ const had=vw>0&&vh>0, land=vw>vh; resize(); if(!userMoved||(had&&(vw>vh)!==land)) fit(); }
addEventListener('resize',resized);
function sideW(){ return (IS_PLAYER||document.getElementById('side').classList.contains('hidden'))?0:Math.min(380,innerWidth*.92); }
/* „Събери“: бойната карта застава под горната лента и оставя място за имената долу */
function topH(){ const tb=document.getElementById('topbar'); return Math.max(0,Math.min((tb&&tb.offsetHeight)||52,vh*.3)); }
function fit(){ const battle=!!(M&&M.kind==='battle'); const aw=vw-sideW(), top=battle?topH():0, bot=battle?18:0, ah=Math.max(80,vh-top-bot); const s=Math.min(aw/W,ah/H); cam.s=s; cam.x=(aw-W*s)/2; cam.y=top+(ah-H*s)/2; userMoved=false; camAnim=null; }
function toWorld(px,py){ return [(px-cam.x)/cam.s,(py-cam.y)/cam.s]; }
let camAnim=null;
function flyTo(x,y,s,ms=900){ camAnim={x0:cam.x,y0:cam.y,s0:cam.s,x1:x,y1:y,s1:s,t0:performance.now(),ms}; userMoved=true; }
function flyToZone(zid){ if(zid==='fit'){ fit(); return; } const z=M.zones.find(z=>z.id===zid); if(!z) return; const b=polyBounds(z.poly); const pad=1.25; const aw=vw-sideW(); const s=Math.min(aw/(b.w*W*pad),vh/(b.h*H*pad),6); const fs=Math.min(aw/W,vh/H); /* зона, голяма колкото цялата карта: събраният изглед, а не по-дребен от него */ if(s<=fs*1.02){ const c={x:cam.x,y:cam.y,s:cam.s}; fit(); const t={x:cam.x,y:cam.y,s:cam.s}; cam.x=c.x; cam.y=c.y; cam.s=c.s; flyTo(t.x,t.y,t.s,600); userMoved=false; } else flyTo(aw/2-b.cx*W*s,vh/2-b.cy*H*s,s); showZoneLabel(z); }
function polyBounds(p){ let x0=1,y0=1,x1=0,y1=0; p.forEach(([x,y])=>{x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}); return {x0,y0,x1,y1,w:x1-x0,h:y1-y0,cx:(x0+x1)/2,cy:(y0+y1)/2}; }
function inPoly(px,py,poly){ let c=false; for(let i=0,j=poly.length-1;i<poly.length;j=i++){ const xi=poly[i][0]*W,yi=poly[i][1]*H,xj=poly[j][0]*W,yj=poly[j][1]*H; if(((yi>py)!==(yj>py))&&(px<(xj-xi)*(py-yi)/(yj-yi)+xi)) c=!c; } return c; }
function zoneAt(x,y){ for(let i=M.zones.length-1;i>=0;i--) if(inPoly(x,y,M.zones[i].poly)) return M.zones[i]; return null; }

/* ---------- Мъгла ---------- */
function fogReset(){ fctx.globalCompositeOperation='source-over'; fctx.fillStyle='#000'; fctx.fillRect(0,0,W,H); }
function fogBrush(x,y,r){ fctx.globalCompositeOperation='destination-out'; const g=fctx.createRadialGradient(x,y,r*.35,x,y,r); g.addColorStop(0,'rgba(0,0,0,1)'); g.addColorStop(1,'rgba(0,0,0,0)'); fctx.fillStyle=g; fctx.beginPath(); fctx.arc(x,y,r,0,Math.PI*2); fctx.fill(); }
function fogZone(z,reveal){ fctx.globalCompositeOperation=reveal?'destination-out':'source-over'; fctx.save(); fctx.filter='blur(22px)'; fctx.fillStyle='#000'; fctx.beginPath(); z.poly.forEach(([x,y],i)=>i?fctx.lineTo(x*W,y*H):fctx.moveTo(x*W,y*H)); fctx.closePath(); fctx.fill(); fctx.restore(); fctx.filter='none'; }
function fogRebuild(){ const ms=MS(); lastFogV=ms.fogV; fogReset(); if(ms.allRev){ fctx.globalCompositeOperation='source-over'; fctx.clearRect(0,0,W,H); } M.zones.forEach(z=>{ if(ms.zones[z.id]&&ms.zones[z.id].rev) fogZone(z,true); }); (ms.strokes||[]).forEach(k=>{ if(k.e){ fctx.globalCompositeOperation='source-over'; fctx.fillStyle='#000'; fctx.beginPath(); fctx.arc(k.x,k.y,k.r,0,7); fctx.fill(); } else fogBrush(k.x,k.y,k.r); }); }
function fogSave(){ const ms=MS(); ms.fogV=(ms.fogV||0)+1; lastFogV=ms.fogV; save(true); }
let lastStroke=null;
function fogStroke(x,y,erase){ if(lastStroke&&Math.hypot(lastStroke[0]-x,lastStroke[1]-y)<22) return; lastStroke=[x,y]; const r=erase?70:90; const ms=MS(); ms.strokes=ms.strokes||[]; ms.strokes.push({x:Math.round(x),y:Math.round(y),r,e:erase?1:0}); if(ms.strokes.length>700) ms.strokes.splice(0,100); if(erase){ fctx.globalCompositeOperation='source-over'; fctx.fillStyle='#000'; fctx.beginPath(); fctx.arc(x,y,r,0,7); fctx.fill(); } else fogBrush(x,y,r); }

/* ---------- Спрайтове и частици ---------- */
function mkSprite(size,fn){ const c=document.createElement('canvas'); c.width=c.height=size; fn(c.getContext('2d'),size); return c; }
function radial(stops){ return (g,size)=>{ const r=size/2; const gr=g.createRadialGradient(r,r,0,r,r,r); stops.forEach(([o,c])=>gr.addColorStop(o,c)); g.fillStyle=gr; g.fillRect(0,0,size,size); }; }
const SPR={mist:mkSprite(256,radial([[0,'rgba(200,205,215,1)'],[1,'rgba(200,205,215,0)']])),dust:mkSprite(128,radial([[0,'rgba(160,150,130,1)'],[1,'rgba(160,150,130,0)']])),eye:mkSprite(256,radial([[0,'rgba(80,255,140,.45)'],[.4,'rgba(40,220,110,.18)'],[1,'rgba(20,200,90,0)']])),mouth:mkSprite(256,radial([[0,'rgba(255,150,60,.22)'],[1,'rgba(255,120,40,0)']])),beam:mkSprite(256,radial([[0,'rgba(120,255,170,.35)'],[1,'rgba(60,255,140,0)']])),fire:mkSprite(128,radial([[0,'rgba(255,190,90,.55)'],[.5,'rgba(255,130,40,.18)'],[1,'rgba(255,100,30,0)']]))};
Object.assign(SPR,{vapor:mkSprite(128,radial([[0,'rgba(178,226,96,1)'],[1,'rgba(150,210,70,0)']])),ash:mkSprite(128,radial([[0,'rgba(70,64,58,1)'],[1,'rgba(60,55,50,0)']])),gas:mkSprite(128,radial([[0,'rgba(150,158,70,1)'],[.5,'rgba(118,122,52,.55)'],[1,'rgba(100,100,40,0)']])),dark:mkSprite(128,radial([[0,'rgba(0,0,0,.95)'],[.6,'rgba(8,6,4,.6)'],[1,'rgba(0,0,0,0)']]))});
function blit(sp,x,y,r,alpha){ ctx.globalAlpha=alpha; ctx.drawImage(sp,x-r,y-r,r*2,r*2); ctx.globalAlpha=1; }
const parts=[]; let shake=0,beamLocal=null,rippleT=0;
function rnd(a,b){ return a+Math.random()*(b-a); }
function seedParticles(){ if(M.glow){ for(let i=0;i<40;i++) parts.push({k:'ember',x:M.glow[0]*W+rnd(-40,40),y:M.glow[1]*H+rnd(0,40),vx:rnd(-.3,.3),vy:rnd(-.8,-.2),g:-.002,r:rnd(.5,1.4),l:rnd(100,260),a:rnd(.4,1),perm:'ember'}); } const n=M.kind==='hub'?26:16; for(let i=0;i<n;i++) parts.push({k:'mist',x:rnd(0,W),y:M.kind==='hub'?rnd(.55,.98)*H:rnd(0,1)*H,vx:rnd(.15,.5),vy:rnd(-.05,.05),g:0,r:M.kind==='hub'?rnd(80,220):rnd(60,160),l:1e9,a:M.kind==='hub'?rnd(.05,.14):rnd(.04,.10),perm:'mist'}); (M.lights||[]).forEach(([lx,ly])=>{ for(let i=0;i<6;i++) parts.push({k:'ember',x:lx*W+rnd(-6,6),y:ly*H+rnd(-6,6),vx:rnd(-.15,.15),vy:rnd(-.5,-.15),g:-.001,r:rnd(.4,1),l:rnd(40,120),a:rnd(.4,.9),perm:'fire',ox:lx*W,oy:ly*H}); }); }
function spawnFx(type,x,y,o){ o=o||{};
 /* при играчите ефектът не показва къде е скрито пулче: целите в o.tk, които са скрити, отпадат */
 if(IS_PLAYER&&Array.isArray(o.tk)&&o.tk.length){ const vis=o.tk.filter(q=>{ const t=q&&tokById(q.id); return !t||tokShown(t); }); if(vis.length!==o.tk.length){ if(!vis.length&&type==='p_fu') return; o=Object.assign({},o,{tk:vis}); } }
 if(type==='pmsg'){ if(o.to&&o.to!==CID) return; if(o.txt) toast(o.txt); return; } if(PFX[type]){ FTmulti=(o.tk||[]).length>1; FTi=0; try{ PFX[type](x,y,o,cellW()); }catch(e){ console.warn('pfx',e); } return; } try{ fx3(type,x,y,o); }catch(e){ console.warn('fx3',e); } if(type==='rocks'){ for(let i=0;i<70;i++) parts.push({k:'rock',x:x+rnd(-30,30),y:y+rnd(-20,10),vx:rnd(-2.2,2.2),vy:rnd(-5,-1),g:.28,r:rnd(2,7),l:rnd(60,120),a:1}); for(let i=0;i<40;i++) parts.push({k:'dust',x:x+rnd(-40,40),y:y+rnd(-10,30),vx:rnd(-.8,.8),vy:rnd(-1.2,-.2),g:-.005,r:rnd(14,40),l:rnd(90,160),a:.5}); shake=14; sfx('rocks'); }
 if(type==='slip'){ for(let i=0;i<25;i++) parts.push({k:'dust',x:x+rnd(-30,30),y:y+rnd(-10,10),vx:rnd(-.6,.6),vy:rnd(-.8,-.1),g:-.004,r:rnd(10,24),l:rnd(60,110),a:.35}); sfx('slip'); }
 if(type==='statue') addAnim('p_wake',x,y,{},1800);
 if(type==='wake'||type==='wake2'||type==='statue'){ const st3=type==='statue'; for(let i=0;i<(st3?20:50);i++) parts.push({k:'dust',x:x+rnd(-60,60)*(st3?.5:1),y:y+rnd(-40,40)*(st3?.6:1),vx:rnd(-1,1)*(st3?.6:1),vy:rnd(-1,-.1),g:-.004,r:st3?rnd(10,26):rnd(16,46),l:rnd(80,150)*(st3?.7:1),a:st3?.3:.45}); shake=8; sfx('rocks'); }
 if(type==='plate'){ for(let i=0;i<30;i++) parts.push({k:'glowo',x:x+rnd(-25,25),y:y+rnd(-25,25),vx:rnd(-.3,.3),vy:rnd(-1.2,-.3),g:-.01,r:rnd(1.5,4),l:rnd(50,110),a:.9}); shake=5; sfx('rumble'); }
 if(type==='gate'){ shake=18; sfx('gate'); for(let i=0;i<60;i++) parts.push({k:'dust',x:(M.glow?M.glow[0]:.5)*W+rnd(-110,110),y:.45*H+rnd(-10,10),vx:rnd(-1.5,1.5),vy:rnd(-1.4,-.2),g:-.004,r:rnd(16,50),l:rnd(80,160),a:.5}); }
 if(type==='swallow'){ plateFx.push({x,y,t:Date.now(),kind:'swallow'}); shake=5; sfx('swallow'); } if(type==='feed'){ plateFx.push({x,y,t:Date.now(),kind:'feed'}); sfx('rumble'); for(let i=0;i<20;i++) parts.push({k:'glowo',x:x+rnd(-20,20),y:y+rnd(-20,20),vx:rnd(-.2,.2),vy:rnd(-.6,-.1),g:-.005,r:rnd(1,3),l:rnd(40,90),a:.7}); }
 if(type==='tilt'){ rippleT=performance.now(); shake=6; sfx('tilt'); } if(type==='bell'){ shake=22; sfx('bell'); }
 if(type==='reshuffle'){ addAnim('p_turn',x,y,{},2000); shake=18; sfx('gate'); }
 if(type==='p_pitclose'){ addAnim('p_pitclose',x,y,o,700); shake=5; sfx('close'); }
 if(type==='p_kneel'){ addAnim('p_kneel',x,y,o,900); sfx('close'); }
 }
/* Номерата на ефектите растат строго: два ефекта в една милисекунда иначе излизаха неподредени и другите екрани пропускаха втория. */
function pushFx(type,x,y,o){ const prev=(S.fx&&S.fx.length)?S.fx[S.fx.length-1].id:0; const id=Math.max(Date.now()+Math.random(),prev+.01,lastFx+.01); S.fx=(S.fx||[]).slice(-24); S.fx.push({id,type,x,y,o:o||null,map:M.id}); lastFx=id; spawnFx(type,x,y,o||{}); save(true); }

/* ---------- Рисуване ---------- */
let hoverZone=null,hoverTrap=null,tool='pan',lastFrame=0,drawErr=0;
function ensureSize(){ const w=innerWidth,h=innerHeight; if(!w||!h) return false; const d=Math.min(1.5,window.devicePixelRatio||1); if(w!==vw||h!==vh||d!==DPR||cv.width!==Math.floor(w*d)||cv.height!==Math.floor(h*d)){ DPR=d; resized(); } return true; }
function draw(now){ requestAnimationFrame(draw); if(now-lastFrame<24) return; lastFrame=now; if(!ensureSize()) return; try{ drawFrame(now); }catch(e){ if(drawErr++<3) console.error('draw',e); } }
['fullscreenchange','webkitfullscreenchange','pageshow','visibilitychange','orientationchange'].forEach(ev=>addEventListener(ev,()=>{ setTimeout(()=>{ if(innerWidth&&innerHeight) resized(); },60); }));
try{ new ResizeObserver(()=>{ if(innerWidth&&innerHeight&&(innerWidth!==vw||innerHeight!==vh)) resized(); }).observe(document.documentElement); }catch(e){}
function drawFrame(now){
  if(camAnim){ const k=Math.min(1,(now-camAnim.t0)/camAnim.ms); const e=1-Math.pow(1-k,3); cam.x=camAnim.x0+(camAnim.x1-camAnim.x0)*e; cam.y=camAnim.y0+(camAnim.y1-camAnim.y0)*e; cam.s=camAnim.s0+(camAnim.s1-camAnim.s0)*e; if(k>=1) camAnim=null; }
  ctx.setTransform(DPR,0,0,DPR,0,0); ctx.fillStyle='#000'; ctx.fillRect(0,0,vw,vh);
  let sx=0,sy=0; if(shake>0){ sx=rnd(-shake,shake); sy=rnd(-shake,shake); shake*=.86; if(shake<.3) shake=0; }
  ctx.setTransform(cam.s*DPR,0,0,cam.s*DPR,(cam.x+sx)*DPR,(cam.y+sy)*DPR);
  const img=getImg(M.id); if(!img.complete||!img.naturalWidth) return; ctx.drawImage(img,0,0,W,H);
  if(rippleT){ const k=(now-rippleT)/1400; if(k<1){ const z=M.zones.find(z=>z.id==='z6'); if(z){ ctx.save(); ctx.globalAlpha=.35*(1-k); ctx.strokeStyle='#ffd9a0'; ctx.lineWidth=3; const b=polyBounds(z.poly); for(let i=0;i<3;i++){ const rr=(k*120+i*30)%140; ctx.beginPath(); ctx.ellipse(b.cx*W,b.cy*H,rr,rr*.35,0,0,Math.PI*2); ctx.stroke(); } ctx.restore(); } } else rippleT=0; }
  FRAME++; if(IS_PLAYER) cineTick(); if(FRAME%15===0) syncCondLegend(); SX=sx; SY=sy; drawPlates(now); hook('drawGround',now); drawStatueGone(now); drawHazards('under',now); drawAnims('under',now); drawPending(now); drawLighting(now); drawLights(now); drawMouthGlow(now); drawEyes(now); drawBeam(now); drawGate(now); emitAmbient(); drawParticles(); if(M.kind==='hub'){ hook('drawUnder',now); } else { drawZones(); drawGrid(); hook('drawUnder',now); drawShapes(now); drawFog(); drawCovers(); drawTraps(now); drawMoves('under',now); drawTokens(now); draw3D(now,sx,sy); drawMoves('over',now); hook('drawOver',now); } drawAnims('over',now); drawHazards('over',now); drawRuler(); drawShapeTop(now); drawPointers(now); }
function drawLights(now){ if(!M.lights||!M.lights.length) return; const ms=MS(); const pt=ms.ptype||{}; const dark=new Set((ms.hz||[]).filter(h=>h.k==='dark').map(h=>h.bi)); const cw=M.plates?plateGeom(M).cw:46; ctx.save(); ctx.globalCompositeOperation='lighter'; M.lights.forEach(([lx,ly],i)=>{ if(dark.has(i)) return; const p=(.8+.2*Math.sin(now/120+i*1.7)+.1*Math.sin(now/37+i))*bowlF(i); const x=lx*W,y=ly*H; let dx=0,dy=0,str=1; if(M.plates&&ms.hungry){ let best=null,bd=1e9,bf=null,bfd=1e9; ms.hungry.forEach(k=>{ if(!isHungry(k)) return; const [c,r]=keyCR(k); const [px,py]=plateCenter(M,c,r); const d=Math.hypot(px-x,py-y); if(d<bd){ bd=d; best=[px,py]; } if(pt[k]==='fire'&&d<bfd){ bfd=d; bf=[px,py]; } }); if(bf&&bfd<cw*5){ best=bf; bd=bfd; str=1.6; } if(best){ dx=(best[0]-x)/bd; dy=(best[1]-y)/bd; } } { const sk=ANIM.find(a=>a.type==='p_suck'&&Date.now()-a.t0<a.dur); if(sk){ const d=Math.hypot(sk.x-x,sk.y-y)||1; if(d<cw*9){ dx=(sk.x-x)/d; dy=(sk.y-y)/d; str=2.6; } } } blit(SPR.fire,x+dx*9*str,y+dy*9*str,80,p); if(dx||dy){ for(let j=1;j<=5;j++){ const f=j/5; const fl=.8+.2*Math.sin(now/70+i*2.3+j); const d=(5+22*f)*str*fl; blit(SPR.fire,x+dx*d+Math.sin(now/110+j)*1.5,y+dy*d+Math.cos(now/130+j)*1.5,(16-10*f)*(str>1?1.15:1),(.55-.4*f)*p); } } }); ctx.restore(); }
function drawPlates(now){ if(!M.plates||M.plates.none||!MS().hungry) return; const ms=MS(); const g=plateGeom(M); const pt=ms.ptype||{}; const img=getImg(M.id); ctx.save();
  // сухи плочи (без роса) — едва по-бледи; разядени фуги при Слюнката; едва доловим пулс
  ms.hungry.forEach(k=>{ const [c,r]=keyCR(k); const x=g.x0+c*g.cw,y=g.y0+r*g.ch; const sat=!isHungry(k); ctx.fillStyle=sat?'rgba(120,160,120,.05)':'rgba(236,226,200,.075)'; ctx.fillRect(x+2,y+2,g.cw-4,g.ch-4); if(pt[k]==='acid'){ ctx.strokeStyle='rgba(28,32,12,.34)'; ctx.lineWidth=2.4; ctx.strokeRect(x+.5,y+.5,g.cw-1,g.ch-1); } if(pt[k]==='pulse'&&!sat){ const ph=(now+((c*1310+r*710)%9000))%9000; if(ph<260){ const lift=Math.sin(ph/260*Math.PI); ctx.save(); const s=1+.03*lift; ctx.translate(x+g.cw/2,y+g.ch/2); ctx.scale(s,s); ctx.translate(-(x+g.cw/2),-(y+g.ch/2)); ctx.drawImage(img,x,y,g.cw,g.ch,x,y,g.cw,g.ch); ctx.restore(); } } });
  // Водещ: типовете
  if(!IS_PLAYER&&showTypes){ ms.hungry.forEach(k=>{ const [c,r]=keyCR(k); const x=g.x0+c*g.cw,y=g.y0+r*g.ch; const sat=!isHungry(k); const P=PT[pt[k]]||PT.pit; ctx.globalAlpha=.9; ctx.strokeStyle=sat?'#39e07a':P.col; ctx.setLineDash([4/cam.s,3/cam.s]); ctx.lineWidth=1.6/cam.s; ctx.strokeRect(x+3,y+3,g.cw-6,g.ch-6); ctx.setLineDash([]); if(cam.s*g.cw>26){ ctx.font=`${g.cw*.28}px system-ui`; ctx.textAlign='left'; ctx.textBaseline='top'; ctx.fillText(P.icon,x+4,y+3); } ctx.globalAlpha=1; }); }
  // мъглата се оттича в гладните плочи (не и над Коленичването); над Вдишването се върти
  if(Math.random()<.5){ const list=ms.hungry.filter(k=>isHungry(k)&&pt[k]!=='stone'); if(list.length){ const k=list[Math.floor(Math.random()*list.length)]; const [c,r]=keyCR(k); const [px,py]=plateCenter(M,c,r); const ang=Math.random()*Math.PI*2; const d=g.cw*rnd(1.2,2.4); parts.push({k:'wisp',x:px+Math.cos(ang)*d,y:py+Math.sin(ang)*d,tx:px,ty:py,vx:0,vy:0,g:0,r:rnd(10,18),l:rnd(140,220),a:rnd(.10,.18),sw:pt[k]==='suck'?.45:0}); } }
  // мехурчета в росата около Оригването
  ms.hungry.forEach(k=>{ if(pt[k]!=='gas'||!isHungry(k)||Math.random()>.012) return; const [c,r]=keyCR(k); const [px,py]=plateCenter(M,c,r); const ang=Math.random()*Math.PI*2, d=g.cw*rnd(.7,1.4); parts.push({k:'bubble',x:px+Math.cos(ang)*d,y:py+Math.sin(ang)*d,vx:0,vy:0,g:0,r:.5,l:24,a:.55,col:'235,240,215'}); });
  // погледи на разчетените статуи
  M.traps.filter(t=>t.fx==='statue'&&ms.gaze&&ms.gaze[t.id]&&ms.gazeT&&ms.gazeT[t.id]).forEach(t=>{ const st=ms.traps[t.id]; const [c,r]=keyCR(ms.gazeT[t.id]); const [px,py]=plateCenter(M,c,r); ctx.strokeStyle='rgba(200,230,255,.35)'; ctx.setLineDash([2,6]); ctx.lineWidth=1.2/cam.s; ctx.beginPath(); ctx.moveTo(st.x*W,st.y*H); ctx.lineTo(px,py); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle='rgba(200,230,255,.25)'; ctx.beginPath(); ctx.arc(px,py,6,0,7); ctx.fill(); });
  // избрана плоча (Водещ)
  if(!IS_PLAYER&&selPlate){ const [c,r]=keyCR(selPlate); ctx.strokeStyle='#e8c56c'; ctx.lineWidth=2.5/cam.s; ctx.strokeRect(g.x0+c*g.cw+1,g.y0+r*g.ch+1,g.cw-2,g.ch-2); }
  // хранене
  for(let i=plateFx.length-1;i>=0;i--){ const f=plateFx[i]; const k=(Date.now()-f.t)/1600; if(k>1){ plateFx.splice(i,1); continue; } if(f.kind==='feed'){ ctx.strokeStyle=`rgba(120,255,170,${.5*(1-k)})`; ctx.lineWidth=2; ctx.beginPath(); ctx.ellipse(f.x,f.y,g.cw*(.2+.35*k),g.ch*(.15+.25*k),0,0,7); ctx.stroke(); } }
  ctx.restore(); }
/* ---------- Анимации и трайни ефекти на капаните ---------- */
const ANIM=[]; const CRK={}; const GASD={}; const DISP={};
/* ---------- 3D миниатюри, светлина, физика на отломките ---------- */
let FRAME=0, SX=0, SY=0, flickerUntil=0; const TOKFX={}; const LIGHTS=[]; const LBL3=[]; const GONE={};
let use3D=true, useLight=true; try{ use3D=localStorage.getItem('br_3d')!=='0'; useLight=localStorage.getItem('br_light')!=='0'; }catch(e){}
const STONE=['#7a766c','#8b877b','#66625a','#9a958a','#57534c','#837d70'];
function hexRGB(c){ const a=c.split(',').map(Number); return (a[0]<<16)|(a[1]<<8)|a[2]; }
function addLight(x,y,r,col,I,dur){ LIGHTS.push({x,y,r,col,I,t0:Date.now(),dur}); if(LIGHTS.length>28) LIGHTS.shift(); if(use3D&&window.MINI3D&&MINI3D.flash){ try{ MINI3D.flash(x,y,hexRGB(col),I*1.8,dur,r*1.7); }catch(e){} } }
const BF=[]; let BFf=-1; function bowlF(i){ if(BFf!==FRAME){ BFf=FRAME; BF.length=0; } if(BF[i]==null) BF[i]=Date.now()<flickerUntil?(Math.random()<.32?.06:.4+.6*Math.random()):1; return BF[i]; }
function tokHop(t,h,n,dur){ (TOKFX[t.id]=TOKFX[t.id]||{}).hop={t0:Date.now(),dur,h,n}; }
function tokLean(t,dx,dy,dur){ (TOKFX[t.id]=TOKFX[t.id]||{}).lean={t0:Date.now(),dur,dx,dy}; }
function tokensNear(x,y,rad){ return MS().tokens.filter(t=>!(t.cond&&t.cond.pit===2)&&Math.hypot(t.x-x,t.y-y)<=rad); }
function debris(x,y,n,o){ o=o||{}; const col=o.col||STONE; const sp=o.spread==null?8:o.spread; for(let i=0;i<n;i++){ if(parts.length>1400) break; const an=o.dir!=null?o.dir+rnd(-(o.arc||.6),(o.arc||.6)):rnd(0,7), v=rnd(o.sp0||.6,o.sp1||2.6); parts.push({k:'rock3',x:x+rnd(-sp,sp),y:y+rnd(-sp,sp)*.8,z:rnd(o.z0||0,o.z1||6),vx:Math.cos(an)*v,vy:Math.sin(an)*v*.8,vz:rnd(o.vz0==null?1.5:o.vz0,o.vz1||4.5),gz:o.gz||.32,g:0,r:rnd(o.r0||1.2,o.r1||3.4),rot:rnd(0,7),vr:rnd(-.3,.3),seed:rnd(0,9),col:col[i%col.length],l:rnd(o.l0||80,o.l1||150),a:1,delay:o.delay?Math.floor(rnd(0,o.delay)):0}); } }
function sparks(x,y,n,col,o){ o=o||{}; for(let i=0;i<n;i++){ if(parts.length>1400) break; const an=o.dir!=null?o.dir+rnd(-(o.arc||.5),(o.arc||.5)):rnd(0,7), v=rnd(o.sp0||2,o.sp1||6); parts.push({k:'spark',x:x+rnd(-2,2),y:y+rnd(-2,2),vx:Math.cos(an)*v,vy:Math.sin(an)*v,g:o.g||0,fr:.9,r:rnd(.6,1.4),l:rnd(o.l0||10,o.l1||24),a:1,col,delay:o.delay?Math.floor(rnd(0,o.delay)):0}); } }
function steam(x,y,n,o){ o=o||{}; const sp=o.spread==null?6:o.spread; for(let i=0;i<n;i++){ if(parts.length>1400) break; parts.push({k:'steam',x:x+rnd(-sp,sp),y:y+rnd(-sp,sp),z:o.z||0,vz:rnd(o.vz0||.25,o.vz1||.6),vx:rnd(-.15,.15)+(o.vx||0),vy:rnd(-.08,.08)+(o.vy||0),g:0,r:rnd(o.r0||5,o.r1||10),gr:o.gr||.12,l:rnd(o.l0||60,o.l1||110),a:o.a||.22,spr:o.spr||'mist',delay:o.delay?Math.floor(rnd(0,o.delay)):0}); } }
function shockRing(x,y,col,r1,dur,w){ addAnim('ring',x,y,{col,r1,w:w||3},dur||700); }
function landPuff(x,y){ const w=cellW(); for(let i=0;i<9;i++){ const an=rnd(0,7); parts.push({k:'dust',x:x+Math.cos(an)*w*.32,y:y+Math.sin(an)*w*.32,vx:Math.cos(an)*.7,vy:Math.sin(an)*.7,g:0,fr:.93,r:rnd(5,10),l:rnd(30,50),a:.3}); } }
function tokShown(t){ if(!IS_PLAYER) return true; const cd=t.cond||{}; if(t.hidden||cd.pit===2) return false; if(FOG&&t.type==='npc'){ const z=zoneAt(t.x,t.y); if(z&&!(MS().zones[z.id]&&MS().zones[z.id].rev)) return false; } return true; }
function is3D(t){ return !!(t&&t.model&&use3D&&window.MINI3D&&MINI3D.ready&&MINI3D.hasModel); }
function shadowBlob(x,y,rx,ry,a){ if(a<=.005||rx<=0||ry<=0) return; ctx.save(); ctx.translate(x,y); ctx.scale(rx,ry); ctx.globalAlpha=Math.min(1,a); ctx.drawImage(SPR.dark,-1,-1,2,2); ctx.restore(); }
function tokR0(){ return M.kind==='battle'?(M.plates?plateGeom(M).cw:MS().gridPx)*.42:20/Math.sqrt(cam.s); }
function toggle3D(){ use3D=!use3D; try{ localStorage.setItem('br_3d',use3D?'1':'0'); }catch(e){} if(window.MINI3D&&MINI3D.setEnabled) MINI3D.setEnabled(use3D); syncTools(); toast(use3D?'3D миниатюри и фигури: включени':'3D миниатюри и фигури: изключени (класически токени)'); }
function toggleLight(){ useLight=!useLight; try{ localStorage.setItem('br_light',useLight?'1':'0'); }catch(e){} syncTools(); toast(useLight?'Динамична светлина: включена':'Динамична светлина: изключена'); }
/* --- рухналата обвивка на статуята (остава на постамента, когато поклонникът се изправи) --- */
function goneDecal(id,x,y){ if(GONE[id]) return GONE[id]; const img=getImg(M.id); if(!img.complete||!img.naturalWidth) return null; const S2=112, Z=2; const c=document.createElement('canvas'); c.width=c.height=S2*Z; const g=c.getContext('2d');
  const sc=document.createElement('canvas'); sc.width=sc.height=S2; const sg=sc.getContext('2d'); sg.drawImage(img,x-S2/2,y-S2/2,S2,S2,0,0,S2,S2); let D=null; try{ D=sg.getImageData(0,0,S2,S2).data; }catch(e){}
  const px=(u,v)=>{ if(!D) return [104,100,92]; const ix=Math.max(0,Math.min(S2-1,Math.round(u+S2/2))), iy=Math.max(0,Math.min(S2-1,Math.round(v+S2/2))); const o=(iy*S2+ix)*4; return [D[o],D[o+1],D[o+2]]; };
  const R=prng(hashStr(id)); const rr=(a,b)=>a+R()*(b-a);
  // околният цвят на постамента (пръстен около статуята)
  let ar=0,ag=0,ab=0,n=0; for(let i=0;i<48;i++){ const an=i/48*Math.PI*2; const q=px(Math.cos(an)*44,Math.sin(an)*50); ar+=q[0]; ag+=q[1]; ab+=q[2]; n++; } ar/=n; ag/=n; ab/=n;
  g.scale(Z,Z); g.translate(S2/2,S2/2);
  // 1) запълване с камък в цвета на постамента, с мек ръб
  const gr=g.createRadialGradient(0,-2,18,0,-2,48); gr.addColorStop(0,`rgba(${ar|0},${ag|0},${ab|0},1)`); gr.addColorStop(.72,`rgba(${ar|0},${ag|0},${ab|0},.96)`); gr.addColorStop(1,`rgba(${ar|0},${ag|0},${ab|0},0)`); g.save(); g.scale(.86,1); g.fillStyle=gr; g.beginPath(); g.arc(0,-2,48,0,7); g.fill(); g.restore();
  for(let i=0;i<900;i++){ const a=rr(0,7), d=Math.sqrt(R())*40; const u=Math.cos(a)*d*.86, v=Math.sin(a)*d-2; const q=px(rr(-44,44),rr(-48,48)); const k=rr(.75,1.15); g.fillStyle=`rgba(${q[0]*k|0},${q[1]*k|0},${q[2]*k|0},${rr(.25,.6)})`; g.fillRect(u,v,rr(1,2.6),rr(1,2.6)); }
  // 2) тъмна вдлъбнатина там, където е бил коленичилият
  const dg=g.createRadialGradient(0,4,4,0,4,30); dg.addColorStop(0,'rgba(8,7,6,.55)'); dg.addColorStop(1,'rgba(8,7,6,0)'); g.fillStyle=dg; g.beginPath(); g.ellipse(0,4,30,24,0,0,7); g.fill();
  // 3) пукнатини по постамента
  g.lineCap='round'; for(let b=0;b<7;b++){ let a=b/7*Math.PI*2+rr(0,.6), u=0, v=6; g.strokeStyle='rgba(16,14,12,.55)'; g.lineWidth=rr(.6,1.2); g.beginPath(); g.moveTo(u,v); for(let s=0;s<5;s++){ a+=rr(-.5,.5); u+=Math.cos(a)*rr(4,8); v+=Math.sin(a)*rr(4,8); g.lineTo(u,v); } g.stroke(); }
  // 4) купчина отломки от каменната обвивка (по-гъсто отпред/долу)
  const chunks=[]; for(let i=0;i<92;i++){ const a=rr(0,7), d=Math.pow(R(),.7)*34; const u=Math.cos(a)*d*.95, v=Math.sin(a)*d*.9+rr(0,10); const sz=rr(2.4,8.5)*(1-d/60); chunks.push([u,v,sz,a]); } chunks.sort((p,q)=>p[1]-q[1]);
  chunks.forEach(([u,v,sz])=>{ const q=px(rr(-30,30),rr(-40,36)); const k=rr(.85,1.2); const base=[Math.min(255,q[0]*k),Math.min(255,q[1]*k),Math.min(255,q[2]*k)]; const nv=5+Math.floor(R()*3); const pts=[]; const rot=rr(0,7); for(let j=0;j<nv;j++){ const an=rot+j/nv*Math.PI*2; const rad=sz*rr(.6,1); pts.push([u+Math.cos(an)*rad,v+Math.sin(an)*rad*.8]); }
    g.fillStyle='rgba(0,0,0,.4)'; g.beginPath(); pts.forEach(([a,b],j)=>j?g.lineTo(a+1.6,b+2.2):g.moveTo(a+1.6,b+2.2)); g.closePath(); g.fill();
    g.fillStyle=`rgb(${base[0]|0},${base[1]|0},${base[2]|0})`; g.beginPath(); pts.forEach(([a,b],j)=>j?g.lineTo(a,b):g.moveTo(a,b)); g.closePath(); g.fill();
    g.fillStyle='rgba(255,240,220,.22)'; g.beginPath(); g.moveTo(pts[0][0],pts[0][1]); for(let j=1;j<Math.ceil(nv/2);j++) g.lineTo(pts[j][0],pts[j][1]); g.lineTo(u,v); g.closePath(); g.fill();
    g.strokeStyle='rgba(20,18,16,.45)'; g.lineWidth=.5; g.beginPath(); pts.forEach(([a,b],j)=>j?g.lineTo(a,b):g.moveTo(a,b)); g.closePath(); g.stroke(); });
  // 5) прах
  for(let i=0;i<14;i++){ const a=rr(0,7), d=rr(4,36); g.globalAlpha=rr(.05,.13); g.drawImage(SPR.dust,Math.cos(a)*d-12,Math.sin(a)*d-12,24,24); } g.globalAlpha=1;
  GONE[id]={c,S2}; return GONE[id]; }
function drawStatueGone(now){ if(!M.plates) return; const ms=MS(); M.traps.forEach(t=>{ if(t.fx!=='statue') return; const st=ms.traps[t.id]; if(!st||st.state!=='triggered') return; if(IS_PLAYER&&!revealedAt(t.x*W,t.y*H)) return; const d=goneDecal(t.id,t.x*W,t.y*H); if(!d) return; const age=st.wt?Date.now()-st.wt:1e9; const a=Math.min(1,Math.max(0,(age-250)/650)); if(a<=0) return; ctx.save(); ctx.globalAlpha=a; ctx.drawImage(d.c,t.x*W-d.S2/2,t.y*H-d.S2/2,d.S2,d.S2); ctx.restore(); }); }
/* --- динамична светлина: светлинна карта (½ резолюция), умножена върху сцената --- */
const LMC=document.createElement('canvas'); const lmx=LMC.getContext('2d');
function lightPool(x,y,r,col,I){ if(I<=.003||r<=1) return; const g=lmx.createRadialGradient(x,y,0,x,y,r); const a=Math.min(1,I); g.addColorStop(0,`rgba(${col},${a})`); g.addColorStop(.35,`rgba(${col},${a*.55})`); g.addColorStop(1,`rgba(${col},0)`); lmx.fillStyle=g; lmx.fillRect(x-r,y-r,r*2,r*2); }
function drawLighting(now){ if(!useLight||M.kind!=='battle') return; const q=.5; const w=Math.max(1,Math.ceil(vw*q)),h=Math.max(1,Math.ceil(vh*q)); if(LMC.width!==w||LMC.height!==h){ LMC.width=w; LMC.height=h; }
  lmx.setTransform(1,0,0,1,0,0); lmx.globalCompositeOperation='source-over'; lmx.fillStyle=M.amb?`rgb(${M.amb.join(',')})`:'rgb(140,136,164)'; lmx.fillRect(0,0,w,h);
  lmx.setTransform(cam.s*q,0,0,cam.s*q,(cam.x+SX)*q,(cam.y+SY)*q); lmx.globalCompositeOperation='lighter';
  const ms=MS(); const cw=cellW(); const dark=new Set((ms.hz||[]).filter(h=>h.k==='dark').map(h=>h.bi));
  (M.lights||[]).forEach(([lx,ly],i)=>{ if(dark.has(i)) return; const p=(.88+.08*Math.sin(now/120+i*1.7)+.05*Math.sin(now/37+i))*bowlF(i); lightPool(lx*W,ly*H,cw*5.6,'255,170,92',.6*p); lightPool(lx*W,ly*H,cw*1.9,'255,214,150',.32*p); });
  hook('lights',now,cw);
  (ms.hz||[]).forEach(h=>{ if(h.k==='acid') h.cells.forEach(([c,r])=>{ const [x,y]=plateCenter(M,c,r); lightPool(x,y,cw*1.6,'150,232,60',.3+.06*Math.sin(now/260+c)); }); if(h.k==='scorch') lightPool(h.x1,h.y1,cw*1.5,'255,120,40',.32+.1*Math.sin(now/90)); if(h.k==='gas'){ const [x,y]=plateCenter(M,h.c,h.r); lightPool(x,y,cw*3.2,'190,205,90',.14); } if(h.k==='pit'){ const [c,r]=keyCR(h.key); const [x,y]=plateCenter(M,c,r); lightPool(x,y,cw*.9,'255,80,50',.16+.08*Math.sin(now/400)); } }); (ms.pend||[]).forEach(p=>{ if(p.kind!=='plate') return; const [c,r]=keyCR(p.key); const [x,y]=plateCenter(M,c,r); lightPool(x,y,cw*1.6,rgbOf(PT[p.type].col),.24+.14*Math.sin(now/170)); });
  const tn=Date.now(); for(let i=LIGHTS.length-1;i>=0;i--){ const L=LIGHTS[i]; const k=(tn-L.t0)/L.dur; if(k>1){ LIGHTS.splice(i,1); continue; } if(k<0) continue; const e=k<.08?k/.08:Math.pow(1-(k-.08)/.92,1.5); lightPool(L.x,L.y,L.r,L.col,L.I*e); }
  ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.globalCompositeOperation='multiply'; ctx.drawImage(LMC,0,0,cv.width,cv.height); ctx.restore(); }
/* --- постоянни изпарения от опасностите --- */
function emitAmbient(){ if(!M.plates||parts.length>1100) return; const ms=MS(); const cw=cellW(); (ms.hz||[]).forEach(h=>{
  if(h.k==='pit'&&Math.random()<.2){ const [c,r]=keyCR(h.key); const [x,y]=plateCenter(M,c,r); steam(x,y,1,{spread:cw*.22,r0:6,r1:12,a:.15,vz0:.35,vz1:.8,gr:.16}); }
  if(h.k==='acid'&&Math.random()<.3){ const [c,r]=h.cells[Math.floor(Math.random()*h.cells.length)]; const [x,y]=plateCenter(M,c,r); steam(x,y,1,{spread:cw*.38,r0:4,r1:9,a:.2,spr:'vapor',vz0:.2,vz1:.55}); }
  if(h.k==='scorch'&&Math.random()<.35){ const f=Math.random(); const x=h.x0+(h.x1-h.x0)*f, y=h.y0+(h.y1-h.y0)*f; if(Math.random()<.55) steam(x,y,1,{spread:4,r0:4,r1:8,a:.2,spr:'ash',vz0:.4,vz1:.9}); else sparks(x,y,1,'255,160,60',{sp0:.2,sp1:.8,l0:20,l1:40}); }
  if(h.k==='rubble'&&Math.random()<.02){ const [c,r]=keyCR(h.key); const [x,y]=plateCenter(M,c,r); steam(x,y,1,{spread:cw*.3,r0:5,r1:9,a:.1,spr:'dust',vz0:.1,vz1:.3}); } }); }
/* --- по-силни ефекти: светлина, отломки, подскачащи миниатюри --- */
function fx3(type,x,y,o){ const w=cellW(); const ms=MS();
  if(type==='statue'||type==='wake'||type==='wake2'){ const pts=type==='wake2'?[[.14*W,.74*H],[.86*W,.74*H]]:[[x,y]]; pts.forEach(([px,py])=>{ debris(px,py,40,{z0:4,z1:w*1.15,sp0:.25,sp1:1.7,vz0:-.4,vz1:2,r0:1.3,r1:4.4,spread:w*.3,l0:110,l1:190,delay:56}); sparks(px,py-w*.5,12,'200,255,220',{sp0:.8,sp1:2.6,delay:30}); addLight(px,py,w*3.2,'130,255,170',.6,1900); steam(px,py,5,{spread:w*.3,r0:6,r1:12,a:.16,spr:'dust',vz0:.3,vz1:.8,delay:40}); }); }
  if(type==='p_kneel'){ addLight(x,y,w*1.6,'215,225,240',.55,900); debris(x,y,10,{sp0:.4,sp1:1.4,vz0:1,vz1:2.6,r0:.8,r1:2,spread:w*.25}); }
  if(type==='reshuffle'){ flickerUntil=Date.now()+2300; addLight(W/2,H*.03,W*.7,'255,90,60',.4,2300); for(let i=0;i<10;i++) setTimeout(()=>{ const g=M.plates?plateGeom(M):null; if(!g) return; const c=Math.floor(rnd(0,g.cols)), r=Math.floor(rnd(0,g.rows)); const [cx,cy]=plateCenter(M,c,r); debris(cx,cy,5,{sp0:.4,sp1:1.6,vz0:1.4,vz1:3.2,r0:.8,r1:2,spread:w*.4}); },i*180); }
  if(type==='plate'){ addLight(x,y,w*2.2,'255,170,80',.5,900); }
  if(type==='rocks'){ debris(x,y,30,{sp0:1,sp1:3.4,vz0:2,vz1:5.5,r0:1.5,r1:4.5,spread:20}); }
}

/* ---------- Хореография на капаните: общото действие + отделен изход за всяко пулче ---------- */
function tfx(id){ return TOKFX[id]||(TOKFX[id]={}); }
function tokGlide(id,x0,y0,delay,dur,h,o){ tfx(id).glide=Object.assign({t0:Date.now()+delay,dur,x0,y0,h:h||0},o||{}); }
function tokShake(id,delay,dur,amp){ tfx(id).shake={t0:Date.now()+delay,dur,amp}; }
function tokTint(id,delay,dur,col,a,fl){ tfx(id).tint={t0:Date.now()+delay,dur,col,a,fl:fl||0}; }
function tokSquash(id,delay,dur,sx,sy){ tfx(id).sq={t0:Date.now()+delay,dur,sx,sy}; }
function tokSpin(id,delay,dur,turns){ tfx(id).spin={t0:Date.now()+delay,dur,turns}; }
function tokFall(id,delay,dur){ tfx(id).fall={t0:Date.now()+delay,dur}; }
function tokHopD(id,delay,h,n,dur){ tfx(id).hop={t0:Date.now()+delay,dur,h,n}; }
function tokLeanD(id,delay,dx,dy,dur){ tfx(id).lean={t0:Date.now()+delay,dur,dx,dy}; }
/* допълнителните канали на пулчето: плъзгане/полет, треперене, падане, въртене, сплескване, оцветяване, вкаменяване */
function tokFxExtra(t,p,fx){ const n=Date.now();
  if(fx.glide){ const g=fx.glide; const k=(n-g.t0)/g.dur; if(k<0){ p.x=g.x0; p.y=g.y0; } else if(k<1){ const e=g.ease==='in'?k*k:1-(1-k)*(1-k); p.x=g.x0+(t.x-g.x0)*e; p.y=g.y0+(t.y-g.y0)*e; if(g.h) p.hop=Math.max(p.hop,g.h*Math.sin(k*Math.PI)); } else { if(g.puff) landPuff(t.x,t.y); delete fx.glide; } }
  if(fx.shake){ const s=fx.shake; const k=(n-s.t0)/s.dur; if(k>=0&&k<1){ const a=s.amp*(1-k*.6); const j=[rnd(-a,a),rnd(-a,a)]; p.lean=p.lean?[p.lean[0]+j[0],p.lean[1]+j[1]]:j; } else if(k>=1) delete fx.shake; }
  if(fx.fall){ const f=fx.fall; const k=(n-f.t0)/f.dur; if(k<0) p.s=1; else if(k<1) p.s=1-.38*k*k; else delete fx.fall; }
  if(fx.spin){ const s=fx.spin; const k=(n-s.t0)/s.dur; if(k>=0&&k<1) p.rot=s.turns*Math.PI*2*(1-(1-k)*(1-k)); else if(k>=1) delete fx.spin; }
  if(fx.sq){ const q=fx.sq; const k=(n-q.t0)/q.dur; if(k>=0&&k<1){ const e=k<.1?k/.1:Math.pow(1-(k-.1)/.9,2); p.sq=[1+(q.sx-1)*e,1+(q.sy-1)*e]; } else if(k>=1) delete fx.sq; }
  if(fx.tint){ const q=fx.tint; const k=(n-q.t0)/q.dur; if(k>=0&&k<1){ let e=k<.15?k/.15:1-(k-.15)/.85; if(q.fl===1) e*=.7+.3*Math.sin(n/45); if(q.fl===2) e*=.6+.4*Math.sin(n/260); p.tint=[q.col,q.a*e]; } else if(k>=1) delete fx.tint; }
  if(fx.petr){ const q=fx.petr; const k=(n-q.t0)/q.dur; if(k<0) p.petr=0; else if(k<1) p.petr=k; else delete fx.petr; } }
let FTmulti=false, FTi=0; /* при няколко цели надписите са по-малки и стъпаловидни, за да не се застъпват */
function floatT(x,y,t,col,delay,big){ if(!t) return; const b=big&&!FTmulti; ANIM.push({type:'ftext',x,y,o:{t,col,big:b?1:0,row:FTmulti?(FTi++%3):0},t0:Date.now()+(delay||0),dur:b?2000:1800}); }
function later(ms,fn){ const mid=M.id; setTimeout(()=>{ if(M.id===mid){ try{ fn(); }catch(e){ console.warn('fx',e); } } },ms); }
function rgbOf(hex){ let h=String(hex||'#c9a24c').replace('#',''); if(h.length===3) h=h.split('').map(x=>x+x).join(''); const n=parseInt(h,16)||0; return `${n>>16&255},${n>>8&255},${n&255}`; }
function vflash(rgb,k){ const el=document.getElementById('vflash'); if(!el||!el.animate) return; el.style.boxShadow=`inset 0 0 ${Math.round(Math.min(vw,vh)*.3)}px rgba(${rgb},.65)`; try{ el.animate([{opacity:Math.min(1,k||.7)},{opacity:0}],{duration:700,easing:'ease-out'}); }catch(e){} }
const FT={bad:'#ff9488',good:'#8ef0b4',half:'#f3c977',stone:'#d5dbe0',sick:'#cfdc6a'};
/* статуите, чийто поглед е върху тази плоча */
function gazers(key){ const ms=MS(); const out=[]; M.traps.forEach(t=>{ if(t.fx!=='statue') return; const st=ms.traps[t.id]; if(!st||st.state==='triggered') return; if(ms.gazeT&&ms.gazeT[t.id]===key) out.push([st.x*W,st.y*H]); }); return out.slice(0,4); }
/* кино-камера за екрана на играчите: приближава капана, после се връща */
let cine=null;
function cineFocus(x,y,cells,hold){ if(!IS_PLAYER||S.cine===false||M.kind!=='battle') return; if(drag) return; /* играчът влачи пулче или картата: изгледът не му се дърпа изпод пръста */ if(!cine){ const a=camAnim; /* камерата още лети (напр. обратно от предишния близък план): връщаме се към целта на полета, не към междинното положение */ cine={ret:a?{x:a.x1,y:a.y1,s:a.s1,um:userMoved}:{x:cam.x,y:cam.y,s:cam.s,um:userMoved},until:0}; } cine.until=Math.max(cine.until,Date.now()+(hold||2800)); const s=Math.min(6,Math.max(cam.s,Math.min(vw,vh)/(cellW()*cells))); flyTo(vw/2-x*s,vh/2-y*s,s,750); }
function cineTick(){ if(!cine) return; if(drag){ cine.until=Math.max(cine.until,Date.now()+900); return; } if(((MS()||{}).pend||[]).length){ cine.until=Math.max(cine.until,Date.now()+700); return; } if(Date.now()>cine.until&&!camAnim){ const r=cine.ret; cine=null; flyTo(r.x,r.y,r.s,1200); userMoved=r.um; } }
const PFX={
 p_tell:(x,y,o,w)=>{ if(IS_PLAYER&&o.hid) return; if(o.c!=null){ addAnim('p_tell',x,y,o,900); for(let i=0;i<10;i++) parts.push({k:'dust',x:x+rnd(-w*.5,w*.5),y:y+rnd(-w*.5,w*.5),vx:rnd(-.3,.3),vy:rnd(-.5,-.1),g:0,r:rnd(6,12),l:rnd(40,70),a:.28}); debris(x,y,6,{sp0:.3,sp1:1.1,vz0:1.2,vz1:2.6,r0:.7,r1:1.6,spread:w*.4}); } shake=Math.max(shake,4); sfx('tell'); cineFocus(x,y,o.n>1?10:7,5000); },
 /* 🕳 Гърлото */
 p_pit:(x,y,o,w)=>{ addAnim('p_pit',x,y,o,900);
   for(let i=0;i<26;i++){ const an=rnd(0,7), d=w*rnd(.3,.62); parts.push({k:'fall',x:x+Math.cos(an)*d,y:y+Math.sin(an)*d,tx:x,ty:y,vx:0,vy:0,g:0,r:rnd(1.2,3.2),l:rnd(30,60),a:1}); }
   for(let i=0;i<16;i++) parts.push({k:'dust',x:x+rnd(-w*.6,w*.6),y:y+rnd(-w*.6,w*.6),vx:rnd(-.5,.5),vy:rnd(-.5,.5),g:0,r:rnd(10,22),l:rnd(50,90),a:.35});
   shake=Math.max(shake,8); sfx('pit'); addLight(x,y,w*1.9,'255,90,50',.4,1100);
   later(950,()=>{ steam(x,y,7,{spread:w*.22,r0:7,r1:14,a:.2,vz0:.5,vz1:1.2,gr:.2}); });
   cineFocus(x,y,6,3200);
   (o.tk||[]).forEach(k=>{
     if(k.ok){ tokShake(k.id,0,240,2.2); tokGlide(k.id,k.x0,k.y0,240,440,w*.55,{puff:1});
       later(250,()=>{ const an=Math.atan2(k.y1-y,k.x1-x); const ex=x+Math.cos(an)*w*.48, ey=y+Math.sin(an)*w*.48; sparks(ex,ey,14,'255,236,200',{dir:an+Math.PI,arc:1.1,sp0:1,sp1:3.6}); debris(ex,ey,8,{sp0:.4,sp1:1.4,vz0:1,vz1:2.4,r0:.7,r1:1.8,spread:4}); });
       floatT(k.x1,k.y1,k.ft,FT.good,620); }
     else { tokShake(k.id,0,280,2.6); tokFall(k.id,280,640); tokSpin(k.id,280,640,.9);
       later(940,()=>{ shake=Math.max(shake,14); addLight(x,y,w*2.6,'255,70,40',.75,700); steam(x,y,8,{spread:w*.25,r0:7,r1:13,a:.24,spr:'dust',vz0:.6,vz1:1.4}); debris(x,y,12,{sp0:.5,sp1:1.8,vz0:2.4,vz1:5,r0:.8,r1:2.2,spread:w*.3}); vflash('224,72,60',.8); });
       floatT(x,y,k.ft,FT.bad,1000,1); } }); },
 /* 🗿 Коленичването */
 p_stone:(x,y,o,w)=>{ const k0=(o.tk||[])[0]; const ok=!!(k0&&k0.ok); addAnim('p_stone',x,y,o,ok?1500:2600);
   for(let i=0;i<30;i++){ const an=rnd(0,7), d=w*rnd(1,1.6); parts.push({k:'conv',x:x+Math.cos(an)*d,y:y+Math.sin(an)*d,tx:x,ty:y,vx:0,vy:0,g:0,r:rnd(1,2.4),l:rnd(50,80),a:.9}); }
   sfx('stone'); addLight(x,y,w*2.4,'140,255,180',.6,ok?1200:2000);
   gazers(o.c+','+o.r).forEach(([sx,sy],i)=>ANIM.push({type:'gazeray',x,y,o:{sx,sy},t0:Date.now()+i*90,dur:ok?900:1900}));
   cineFocus(x,y,7,ok?2600:3600);
   (o.tk||[]).forEach(k=>{
     if(k.ok){ tokShake(k.id,150,420,1.4); tokTint(k.id,250,650,'200,255,220',.55); tokHopD(k.id,560,w*.32,1,440);
       later(560,()=>{ shockRing(k.x1,k.y1,'190,255,215',w*2.3,700,4); sparks(k.x1,k.y1,26,'200,255,220',{sp0:1.5,sp1:5}); addLight(k.x1,k.y1,w*3,'220,255,235',.9,700); sfx('break'); });
       floatT(k.x1,k.y1,k.ft,FT.good,700); }
     else { tokShake(k.id,200,800,1.5); tokTint(k.id,300,2000,'150,160,150',.45); tokSquash(k.id,900,800,1.08,.82);
       later(1000,()=>{ addAnim('p_kneel',k.x1,k.y1,{},900); debris(k.x1,k.y1,10,{sp0:.4,sp1:1.4,vz0:1,vz1:2.6,r0:.8,r1:2,spread:w*.25}); sfx('close'); addLight(k.x1,k.y1,w*1.6,'215,225,240',.55,900); vflash('120,220,160',.55); });
       floatT(k.x1,k.y1,k.ft,FT.stone,1100,1); } }); },
 /* ✋ Ръцете на поклонника — ударът пада на 765 ms */
 p_slam:(x,y,o,w)=>{ addAnim('p_slam',x,y,o,1700); sfx('slamPre'); const stk=o.stk&&MS().tokens.find(t=>t.id===o.stk); if(stk&&window.MINI3D&&MINI3D.slam) MINI3D.slam(stk.id);
   const sx=o.sx!=null?o.sx:x-100, sy=o.sy!=null?o.sy:y; let dx=x-sx, dy=y-sy; const dl=Math.hypot(dx,dy)||1; dx/=dl; dy/=dl;
   later(765,()=>{ shake=Math.max(shake,24); sfx('slam');
     for(let i=0;i<40;i++) parts.push({k:'rock',x:x+rnd(-14,14),y:y+rnd(-14,14),vx:rnd(-3,3),vy:rnd(-3,3),g:0,fr:.9,r:rnd(1.5,4),l:rnd(25,50),a:1});
     for(let i=0;i<20;i++) parts.push({k:'dust',x:x+rnd(-20,20),y:y+rnd(-20,20),vx:rnd(-1.2,1.2),vy:rnd(-1.2,1.2),g:0,fr:.96,r:rnd(14,30),l:rnd(60,110),a:.45});
     debris(x,y,30,{sp0:1.4,sp1:4.2,vz0:2,vz1:6.5,r0:1,r1:3.4,spread:w*.25}); sparks(x,y,22,'255,236,200',{sp0:2,sp1:7.5}); addLight(x,y,w*3.4,'255,240,214',1,700); shockRing(x,y,'235,225,205',w*2.8,650,4); });
   cineFocus((x+sx)/2,(y+sy)/2,7,3000);
   (o.tk||[]).forEach(k=>{
     if(k.ok){ tokLeanD(k.id,470,dx*w*.5,dy*w*.5,1000); tokHopD(k.id,470,w*.3,1,430); later(790,()=>landPuff(k.x1+dx*w*.5,k.y1+dy*w*.5)); floatT(k.x1,k.y1,k.ft,FT.half,900); }
     else { tokShake(k.id,250,500,1.3); tokSquash(k.id,765,900,1.4,.45); tokTint(k.id,765,420,'255,250,235',.8); later(765,()=>vflash('235,225,205',.8)); floatT(k.x1,k.y1,k.ft,FT.bad,900,1); } }); },
 /* 💧 Слюнката */
 p_acid:(x,y,o,w)=>{ addAnim('p_acid',x,y,o,2200); sfx('acid'); shake=Math.max(shake,5);
   (o.cells||[]).forEach(([c,r],ci)=>{ const R=plateRect(c,r);
     for(let i=0;i<14;i++){ const e=Math.floor(rnd(0,4)), f=Math.random(); const px=e===0?R.x+R.w*f:e===1?R.x+R.w:e===2?R.x+R.w*f:R.x; const py=e===0?R.y:e===1?R.y+R.h*f:e===2?R.y+R.h:R.y+R.h*f; const an=Math.atan2(py-R.cy,px-R.cx)+rnd(-.6,.6); const sp=rnd(.4,1.4); parts.push({k:'acid',x:px,y:py,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,g:0,r:rnd(1,2.2),l:200,a:.95,z:0,vz:rnd(1.6,3.4),gz:-.15,delay:Math.floor(rnd(8,30))}); }
     addLight(R.cx,R.cy,w*2,'150,240,60',.55,2400); steam(R.cx,R.cy,4,{spread:w*.3,r0:5,r1:10,spr:'vapor',a:.24,delay:50});
     later(180+ci*70,()=>{ shockRing(R.cx,R.cy,'190,255,90',w*.85,520,2); sparks(R.cx,R.cy,8,'200,255,110',{sp0:.8,sp1:2.6,l0:14,l1:26}); }); });
   cineFocus(x,y,7,3200);
   (o.tk||[]).forEach(k=>{
     if(k.ok){ tokHopD(k.id,260,w*.5,1,560); floatT(k.x1,k.y1,k.ft,FT.half,650); }
     else { tokTint(k.id,330,1700,'170,255,60',.6,1); tokShake(k.id,330,1000,2); for(let i=0;i<6;i++) later(400+i*230,()=>steam(k.x1,k.y1,2,{spread:w*.2,r0:4,r1:8,spr:'vapor',a:.3,vz0:.4,vz1:.9})); later(330,()=>vflash('150,232,60',.6)); floatT(k.x1,k.y1,k.ft,FT.bad,650,1); } }); },
 /* 🌀 Вдишването */
 p_suck:(x,y,o,w)=>{ addAnim('p_suck',x,y,o,2600); sfx('suck');
   for(let i=0;i<40;i++) parts.push({k:'spiral',cx:x,cy:y,ang:rnd(0,7),rad:w*rnd(1.6,2.8),vr:rnd(.6,1.4),va:rnd(.03,.06),x,y,vx:0,vy:0,g:0,r:rnd(1,2.5),l:400,a:.8,delay:Math.floor(rnd(0,40))});
   for(let i=0;i<26;i++){ const an=rnd(0,7), d=w*rnd(1.6,3); parts.push({k:'conv',x:x+Math.cos(an)*d,y:y+Math.sin(an)*d,tx:x,ty:y,vx:0,vy:0,g:0,r:rnd(1,2.2),l:rnd(60,100),a:.7,delay:Math.floor(rnd(0,55))}); }
   cineFocus(x,y,8,4000);
   (o.tk||[]).forEach(k=>{ const d=Math.hypot(k.x0-x,k.y0-y); const ux=d>4?(x-k.x0)/d:0, uy=d>4?(y-k.y0)/d:0;
     if(k.ok){ if(d>4) tokLeanD(k.id,150,-ux*w*.2,-uy*w*.2,2300); tokShake(k.id,200,2100,.9);
       for(let i=0;i<5;i++) later(300+i*380,()=>parts.push({k:'dust',x:k.x0+ux*w*.3,y:k.y0+uy*w*.3,vx:ux*.8,vy:uy*.8,g:0,fr:.94,r:rnd(5,9),l:rnd(30,50),a:.3}));
       floatT(k.x0,k.y0,k.ft,FT.good,1300); }
     else { const mv=Math.hypot(k.x1-k.x0,k.y1-k.y0)>2; if(d>4) tokLeanD(k.id,0,ux*w*.22,uy*w*.22,620);
       if(mv){ tokGlide(k.id,k.x0,k.y0,480,1250,0,{ease:'in'}); for(let i=0;i<8;i++) later(520+i*150,()=>{ const f=Math.pow((i+1)/8,2); parts.push({k:'dust',x:k.x0+(k.x1-k.x0)*f+rnd(-3,3),y:k.y0+(k.y1-k.y0)*f+rnd(-3,3),vx:-ux*.4,vy:-uy*.4,g:0,fr:.95,r:rnd(6,11),l:rnd(35,60),a:.32}); }); }
       if(k.g){ later(1800,()=>{ tokSquash(k.id,0,600,1.1,.78); shockRing(x,y,'255,120,90',w*.95,520,3); addLight(x,y,w*1.7,'255,70,40',.55,800); vflash('224,72,60',.6); }); floatT(x,y,k.ft,FT.bad,1950,1); }
       else floatT(k.x1,k.y1,k.ft,FT.bad,1750); } }); },
 /* ☁ Оригването */
 p_gas:(x,y,o,w)=>{ addAnim('p_gas',x,y,o,1800); shake=Math.max(shake,6); sfx('gas'); addLight(x,y,w*3.4,'200,214,90',.5,1900);
   for(let i=0;i<14;i++) parts.push({k:'bubble',x:x+rnd(-20,20),y:y+rnd(-20,20),vx:0,vy:0,g:0,r:.8,l:28,a:.7,delay:Math.floor(rnd(0,20)),col:'210,200,110'});
   later(330,()=>{ shockRing(x,y,'205,214,96',w*2.6,900,3); steam(x,y,10,{spread:w*.3,r0:8,r1:16,a:.3,spr:'gas',vz0:.5,vz1:1.3,gr:.25}); debris(x,y,8,{sp0:.5,sp1:1.8,vz0:1.6,vz1:3.4,r0:.7,r1:1.8,spread:w*.35}); });
   cineFocus(x,y,10,3400);
   (o.tk||[]).forEach(k=>{ const d=Math.hypot(k.x0-x,k.y0-y); const ux=d>4?(k.x0-x)/d:0, uy=d>4?(k.y0-y)/d:0;
     if(k.ok){ if(d>4) tokLeanD(k.id,420,ux*w*.18,uy*w*.18,1200); floatT(k.x1,k.y1,k.ft,FT.good,950); }
     else { tokTint(k.id,520,2300,'150,190,60',.5,2); tokShake(k.id,800,1500,1.5); [950,1400,1850].forEach(ms=>later(ms,()=>sparks(k.x1,k.y1,6,'175,205,70',{sp0:.5,sp1:1.7,l0:16,l1:30}))); floatT(k.x1,k.y1,k.ft,FT.sick,950,1); } }); },
 /* 💓 Пулсът — два удара, вълната тръгва от плочата по реда */
 p_pulse:(x,y,o,w)=>{ addAnim('p_pulse',x,y,o,1500); shake=Math.max(shake,12); later(330,()=>{ shake=Math.max(shake,10); }); sfx('pulse'); vflash('255,64,56',.4);
   addLight(x,y,w*3.6,'255,64,56',.75,900); later(330,()=>addLight(x,y,w*3.2,'255,64,56',.6,850));
   [0,330].forEach(d=>later(d,()=>debris(x,y,10,{sp0:.6,sp1:2.4,vz0:2.2,vz1:4.6,r0:.8,r1:2.2,spread:w*.45})));
   if(M.plates){ const g=plateGeom(M); for(let c=0;c<g.cols;c++){ const [cx,cy]=plateCenter(M,c,o.r); later(Math.abs(c-o.c)*55,()=>debris(cx,cy,3,{sp0:.3,sp1:1.2,vz0:1.6,vz1:3,r0:.7,r1:1.8,spread:w*.4})); } }
   cineFocus(x,y,11,3000);
   (o.tk||[]).forEach(k=>{ const d=Math.abs(Math.round((k.x0-x)/w))*55;
     if(k.ok){ tokHopD(k.id,d,w*.5,2,680); later(d+700,()=>landPuff(k.x1,k.y1)); floatT(k.x1,k.y1,k.ft,FT.good,d+760); }
     else { tokGlide(k.id,k.x0,k.y0,d,640,w*1.05,{puff:1}); tokSpin(k.id,d,640,1); later(d+640,()=>{ shake=Math.max(shake,7); tokShake(k.id,0,260,2); }); floatT(k.x1,k.y1,k.ft,FT.bad,d+720,1); } }); },
 /* 🔥 Жлъчният огън — главата на пламъка стига плочата на ~630 ms */
 p_fire:(x,y,o,w)=>{ const bx=o.bx!=null?o.bx:x-80, by=o.by!=null?o.by:y; addAnim('p_fire',x,y,o,1800); sfx('fire');
   for(let i=0;i<30;i++){ const f=Math.random(); parts.push({k:'ember2',x:bx+(x-bx)*f+rnd(-6,6),y:by+(y-by)*f+rnd(-6,6),vx:rnd(-.6,.6),vy:rnd(-.6,.6),g:0,fr:.97,r:rnd(.6,1.6),l:rnd(40,90),a:1,delay:Math.floor(f*20)}); }
   sparks(bx,by,16,'255,200,110',{sp0:1,sp1:4}); addLight(bx,by,w*2.6,'255,170,80',.9,600);
   for(let i=0;i<=4;i++){ const f=i/4; later(f*420,()=>addLight(bx+(x-bx)*f,by+(y-by)*f,w*2.4,'255,138,48',.9,1300)); }
   later(430,()=>{ addLight(x,y,w*3,'255,170,80',.85,1500); sparks(x,y,26,'255,190,90',{sp0:1.5,sp1:5}); addAnim('firecol',x,y,{},1100); shake=Math.max(shake,7); });
   later(1150,()=>steam(x,y,10,{spread:w*.4,r0:7,r1:14,a:.26,spr:'ash',vz0:.5,vz1:1.1}));
   const L=Math.hypot(x-bx,y-by)||1; const px=-(y-by)/L, py=(x-bx)/L;
   cineFocus((x+bx)/2,(y+by)/2,Math.max(7,L/w+4),3200);
   (o.tk||[]).forEach(k=>{ const f=Math.max(0,Math.min(1,((k.x0-bx)*(x-bx)+(k.y0-by)*(y-by))/(L*L))); const th=Math.round(630*(1-Math.cbrt(1-f))); const side=((k.x0-bx)*px+(k.y0-by)*py)>=0?1:-1;
     if(k.ok){ const t0=Math.max(0,th-200); tokLeanD(k.id,t0,px*side*w*.42,py*side*w*.42,800); tokHopD(k.id,t0,w*.3,1,430); floatT(k.x1,k.y1,k.ft,FT.half,th+300); }
     else { tokTint(k.id,th,1300,'255,140,40',.75,1); tokShake(k.id,th,520,2.2); later(th,()=>{ sparks(k.x1,k.y1,18,'255,180,80',{sp0:1,sp1:4}); addLight(k.x1,k.y1,w*2,'255,150,60',.8,700); vflash('255,138,60',.6); }); [300,600,900].forEach(ms=>later(th+ms,()=>steam(k.x1,k.y1,2,{spread:w*.15,r0:5,r1:9,a:.28,spr:'ash',vz0:.5,vz1:1}))); floatT(k.x1,k.y1,k.ft,FT.bad,th+260,1); } }); },
 /* последващи хвърляния: вкаменяване / газ / обръщането на корема / капан-маркер */
 p_fu:(x,y,o,w)=>{ const tk=o.tk||[]; if(!tk.length) return; let cx=0,cy=0; tk.forEach(k=>{ cx+=k.x; cy+=k.y; }); cineFocus(cx/tk.length,cy/tk.length,tk.length>1?11:6,3000);
   tk.forEach((k,i)=>{ const d=i*140;
     if(o.type==='kneel'){
       if(k.ok){ tokShake(k.id,d,380,1.4); tokTint(k.id,d+100,650,'200,255,220',.55); tokHopD(k.id,d+420,w*.32,1,440); later(d+420,()=>{ shockRing(k.x,k.y,'190,255,215',w*2.3,700,4); sparks(k.x,k.y,26,'200,255,220',{sp0:1.5,sp1:5}); addLight(k.x,k.y,w*3,'220,255,235',.9,700); sfx('break'); }); floatT(k.x,k.y,k.ft,FT.good,d+560); }
       else { tfx(k.id).petr={t0:Date.now()+d+150,dur:1500}; tokShake(k.id,d,1000,1.2); later(d+150,()=>{ addAnim('p_stone',k.x,k.y,{},2300); sfx('stone'); addLight(k.x,k.y,w*2.4,'140,255,180',.6,2000); for(let j=0;j<24;j++){ const an=rnd(0,7), dd=w*rnd(.9,1.5); parts.push({k:'conv',x:k.x+Math.cos(an)*dd,y:k.y+Math.sin(an)*dd,tx:k.x,ty:k.y,vx:0,vy:0,g:0,r:rnd(1,2.4),l:rnd(50,80),a:.9}); } }); later(d+1500,()=>{ addAnim('p_kneel',k.x,k.y,{},900); debris(k.x,k.y,14,{sp0:.4,sp1:1.6,vz0:1,vz1:3,r0:.8,r1:2.2,spread:w*.3}); shake=Math.max(shake,8); sfx('close'); vflash('120,220,160',.7); }); floatT(k.x,k.y,k.ft,FT.stone,d+1500,1); } }
     else if(o.type==='gasr'){
       if(k.ok){ tokHopD(k.id,d,w*.22,1,380); floatT(k.x,k.y,k.ft,FT.good,d+200); }
       else { tokTint(k.id,d,2000,'150,190,60',.5,2); tokShake(k.id,d+150,1300,1.5); [300,750,1200].forEach(ms=>later(d+ms,()=>sparks(k.x,k.y,6,'175,205,70',{sp0:.5,sp1:1.7,l0:16,l1:30}))); floatT(k.x,k.y,k.ft,FT.sick,d+300,1); } }
     else if(o.type==='turn'){
       if(k.ok){ tokHopD(k.id,d,w*.4,1,460); later(d+470,()=>landPuff(k.x,k.y)); floatT(k.x,k.y,k.ft,FT.good,d+420); }
       else { tokSpin(k.id,d,560,.75); tokHopD(k.id,d,w*.45,1,560); later(d+560,()=>{ landPuff(k.x,k.y); tokShake(k.id,0,260,2); }); floatT(k.x,k.y,k.ft,FT.bad,d+520,1); } }
     else {
       if(k.ok){ tokHopD(k.id,d,w*.3,1,420); floatT(k.x,k.y,k.ft,FT.good,d+300); }
       else { tokSpin(k.id,d,520,.6); tokShake(k.id,d,520,2.4); later(d,()=>{ for(let j=0;j<18;j++) parts.push({k:'dust',x:k.x+rnd(-w*.5,w*.5),y:k.y+rnd(-w*.3,w*.3),vx:rnd(-.6,.6),vy:rnd(-.8,-.1),g:-.004,r:rnd(8,18),l:rnd(50,90),a:.35}); debris(k.x,k.y,10,{sp0:.6,sp1:2,vz0:1.4,vz1:3.4,r0:.8,r1:2.2,spread:w*.3}); shake=Math.max(shake,6); sfx('slip'); }); floatT(k.x,k.y,k.ft,FT.bad,d+380,1); } } }); }
};
/* предупреждение: плочата потрепва и свети, а целите са оградени, докато чакаме хвърлянето */
function drawPending(now){ const ms=MS(); const q=(ms&&ms.pend)||[]; if(!q.length) return; const img=getImg(M.id); const pu=.5+.5*Math.sin(now/170); const r0=tokR0();
  q.forEach(p=>{ const s=pendSpec(p); const rgb=rgbOf(s.col); if(PEND[p.kind]){ if(PEND[p.kind].draw) PEND[p.kind].draw(p,now,pu); }
    if(p.kind==='plate'&&M.plates){ const [c,r]=keyCR(p.key); const R=plateRect(c,r); if(!(IS_PLAYER&&!revealedAt(R.cx,R.cy))){ const j=Math.sin(now/38)*.7, sc=1+.025*pu; ctx.save(); ctx.fillStyle=`rgba(0,0,0,${.3+.18*pu})`; ctx.fillRect(R.x+2,R.y+3,R.w,R.h); ctx.translate(R.cx+j,R.cy); ctx.scale(sc,sc); ctx.translate(-R.cx,-R.cy); if(img.complete&&img.naturalWidth) ctx.drawImage(img,R.x,R.y,R.w,R.h,R.x,R.y,R.w,R.h); ctx.restore();
        ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.strokeStyle=`rgba(${rgb},${.35+.45*pu})`; ctx.lineWidth=2; ctx.strokeRect(R.x+1,R.y+1,R.w-2,R.h-2); ctx.lineWidth=8; ctx.strokeStyle=`rgba(${rgb},${.08+.13*pu})`; ctx.strokeRect(R.x+1,R.y+1,R.w-2,R.h-2); ctx.restore();
        if(Math.random()<.22) parts.push({k:'dust',x:R.cx+rnd(-R.w*.5,R.w*.5),y:R.cy+rnd(-R.h*.5,R.h*.5),vx:rnd(-.15,.15),vy:rnd(-.5,-.15),g:0,r:rnd(3,7),l:rnd(30,55),a:.22}); } }
    p.targets.forEach(tg=>{ const t=ms.tokens.find(o=>o.id===tg.id); if(!t||!tokShown(t)) return; const P=dispPos(t); const rr=r0*1.32*(1+.05*pu); ctx.save(); ctx.translate(P.x,P.y); ctx.rotate(now/650); ctx.setLineDash([rr*.5,rr*.33]); ctx.lineCap='round'; ctx.lineWidth=Math.max(2/cam.s,r0*.11); ctx.strokeStyle=tg.res==null?`rgba(${rgb},${.6+.35*pu})`:(tg.res?'rgba(57,224,122,.95)':'rgba(224,72,60,.95)'); ctx.beginPath(); ctx.arc(0,0,rr,0,Math.PI*2); ctx.stroke(); ctx.restore(); }); }); }
function addAnim(type,x,y,o,dur){ ANIM.push({type,x,y,o:o||{},t0:Date.now(),dur}); }
function revealedAt(x,y){ if(!FOG||!IS_PLAYER) return true; const ms=MS(); if(ms.allRev) return true; const z=zoneAt(x,y); return !!(z&&ms.zones[z.id]&&ms.zones[z.id].rev); }
function hashStr(s){ let h=2166136261; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; }
function crackSet(seed,branches,segs){ const R=prng(seed); const out=[]; for(let b=0;b<branches;b++){ let a=b/branches*Math.PI*2+R()*.7; let x=0,y=0; const line=[[0,0]]; for(let s=0;s<segs;s++){ a+=(R()-.5)*1.1; const L=.1+R()*.16; x+=Math.cos(a)*L; y+=Math.sin(a)*L; line.push([x,y]); } out.push(line); } return out; }
function cracks(id,seed,b,s){ return CRK[id]||(CRK[id]=crackSet(seed>>>0,b,s)); }
function strokeCracks(lines,cx,cy,scale,frac,dark,light,lw){ ctx.save(); ctx.translate(cx,cy); ctx.lineCap='round'; ctx.lineJoin='round'; [[light,lw*.9,.7],[dark,lw,0]].forEach(([col,wid,off])=>{ ctx.strokeStyle=col; ctx.lineWidth=wid; ctx.beginPath(); lines.forEach(L=>{ const n=L.length-1; const upto=frac*n; ctx.moveTo(L[0][0]*scale+off,L[0][1]*scale+off); for(let i=1;i<=n;i++){ if(i-1>=upto) break; let px=L[i][0],py=L[i][1]; if(i>upto){ const t=upto-(i-1); px=L[i-1][0]+(L[i][0]-L[i-1][0])*t; py=L[i-1][1]+(L[i][1]-L[i-1][1])*t; } ctx.lineTo(px*scale+off,py*scale+off); } }); ctx.stroke(); }); ctx.restore(); }
function roundRectPath(x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
function capsulePath(x1,y1,x2,y2,r){ const a=Math.atan2(y2-y1,x2-x1); ctx.beginPath(); ctx.arc(x1,y1,r,a+Math.PI/2,a+Math.PI*1.5); ctx.arc(x2,y2,r,a-Math.PI/2,a+Math.PI/2); ctx.closePath(); }
const FING=[-5.2,-1.8,1.8,5.2], FLEN=[8.5,10.5,10,7.5];
function drawStoneHand(x,y,ang,sc,al,m){ ctx.save(); ctx.translate(x,y); ctx.rotate(ang); ctx.scale(sc,sc*m); ctx.globalAlpha=al;
  ctx.save(); ctx.translate(2.2,2.8*m); ctx.fillStyle='rgba(0,0,0,.35)'; roundRectPath(-10,-7,15,14,4); ctx.fill(); FING.forEach((oy,i)=>{ capsulePath(4,oy,4+FLEN[i],oy,1.8); ctx.fill(); }); ctx.restore();
  const gr=ctx.createLinearGradient(-10,-9,14,9); gr.addColorStop(0,'#b2b0a8'); gr.addColorStop(.55,'#85837c'); gr.addColorStop(1,'#56544f'); ctx.fillStyle=gr; ctx.strokeStyle='rgba(28,26,24,.55)'; ctx.lineWidth=.8;
  FING.forEach((oy,i)=>{ capsulePath(4,oy,4+FLEN[i],oy,1.8); ctx.fill(); ctx.stroke(); });
  capsulePath(-3,-6.5,2.5,-11,1.9); ctx.fill(); ctx.stroke();
  roundRectPath(-10,-7,15,14,4); ctx.fill(); ctx.stroke();
  ctx.strokeStyle='rgba(30,28,25,.45)'; ctx.lineWidth=.6; ctx.beginPath(); ctx.moveTo(-6,-3); ctx.lineTo(-1,1); ctx.moveTo(-7,3); ctx.lineTo(-3,5); ctx.stroke(); ctx.restore(); }
function drawHoodedTop(x,y,s,al){ ctx.save(); ctx.globalAlpha=al; ctx.fillStyle='#d9d6cb'; ctx.beginPath(); ctx.ellipse(x,y+s*.25,s*.85,s*.5,0,0,7); ctx.fill(); ctx.beginPath(); ctx.arc(x,y-s*.2,s*.42,0,7); ctx.fill(); ctx.fillStyle='rgba(40,40,38,.8)'; ctx.beginPath(); ctx.arc(x,y-s*.3,s*.2,0,7); ctx.fill(); ctx.restore(); }
/* шахта: дупка с месест ръб + плочата, разтворена на четири венчелистчета */
function drawPitHole(R,open,now){ if(open<=0) return; const {cx,cy,w}=R; const br=1+.035*Math.sin(now/650); const rad=w*.8*br*(.35+.65*open); const n=22; ctx.save(); ctx.beginPath(); for(let i=0;i<=n;i++){ const a=i/n*Math.PI*2; const j=.9+.16*(Math.sin(i*2.71+R.x*.13)*.5+.5)+.05*Math.sin(now/300+i); const px=cx+Math.cos(a)*rad*j, py=cy+Math.sin(a)*rad*j; i?ctx.lineTo(px,py):ctx.moveTo(px,py); } ctx.closePath(); const g=ctx.createRadialGradient(cx,cy,0,cx,cy,rad*1.05); g.addColorStop(0,'#000'); g.addColorStop(.5,'#060202'); g.addColorStop(.8,'#3a140f'); g.addColorStop(1,'#70392e'); ctx.globalAlpha=Math.min(1,open*1.4); ctx.fillStyle=g; ctx.fill(); ctx.lineWidth=3; ctx.strokeStyle='rgba(28,24,20,.9)'; ctx.stroke(); ctx.lineWidth=1.2; ctx.strokeStyle='rgba(210,195,170,.28)'; ctx.beginPath(); ctx.arc(cx,cy,rad*1.08,0,7); ctx.stroke(); ctx.strokeStyle='rgba(255,205,175,.18)'; ctx.lineWidth=1; for(let i=0;i<4;i++){ ctx.beginPath(); ctx.arc(cx,cy,rad*(.22+.15*i),-1.2+i*.8+now/2400,-.5+i*.8+now/2400); ctx.stroke(); } ctx.restore(); }
function drawPetals(R,k){ const img=getImg(M.id); if(!img.complete||!img.naturalWidth) return; const {x,y,w,h,cx,cy}=R; const s=1-k; if(s<.02) return; const P=[[[x,y],[x+w,y],[cx,y],'y'],[[x+w,y],[x+w,y+h],[x+w,cy],'x'],[[x+w,y+h],[x,y+h],[cx,y+h],'y'],[[x,y+h],[x,y],[x,cy],'x']];
  P.forEach(([a,b,m,ax])=>{ const apx=m[0]+(cx-m[0])*s, apy=m[1]+(cy-m[1])*s; ctx.save(); ctx.beginPath(); ctx.moveTo(a[0],a[1]); ctx.lineTo(b[0],b[1]); ctx.lineTo(apx,apy); ctx.closePath(); ctx.clip(); ctx.translate(m[0],m[1]); ctx.scale(ax==='x'?s:1,ax==='y'?s:1); ctx.translate(-m[0],-m[1]); ctx.drawImage(img,x,y,w,h,x,y,w,h); ctx.restore(); ctx.save(); ctx.beginPath(); ctx.moveTo(a[0],a[1]); ctx.lineTo(b[0],b[1]); ctx.lineTo(apx,apy); ctx.closePath(); ctx.fillStyle=`rgba(0,0,0,${.5*k})`; ctx.fill(); ctx.strokeStyle='rgba(0,0,0,.6)'; ctx.lineWidth=1; ctx.stroke(); ctx.restore(); }); }
function drawAcidBlob(R,seed,grow,now,rounds){ const rr=prng(seed>>>0); const n=12; const pts=[]; for(let i=0;i<n;i++){ const a=i/n*Math.PI*2; const rad=R.w*(.36+.18*rr()); pts.push([Math.cos(a)*rad,Math.sin(a)*rad]); } const fade=rounds===1?.65:1; const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2]; ctx.save(); ctx.translate(R.cx,R.cy); ctx.scale(grow,grow); ctx.beginPath(); const m0=mid(pts[n-1],pts[0]); ctx.moveTo(m0[0],m0[1]); for(let i=0;i<n;i++){ const m=mid(pts[i],pts[(i+1)%n]); ctx.quadraticCurveTo(pts[i][0],pts[i][1],m[0],m[1]); } ctx.closePath(); const gr=ctx.createRadialGradient(0,0,0,0,0,R.w*.55); gr.addColorStop(0,`rgba(205,235,70,${.5*fade})`); gr.addColorStop(.7,`rgba(150,185,30,${.4*fade})`); gr.addColorStop(1,`rgba(90,120,10,${.28*fade})`); ctx.fillStyle=gr; ctx.fill(); ctx.strokeStyle=`rgba(230,255,120,${.4*fade})`; ctx.lineWidth=1; ctx.stroke(); ctx.globalCompositeOperation='lighter'; const sh=((now/1100)+(seed%17)/17)%1; ctx.fillStyle=`rgba(240,255,170,${.14*fade})`; ctx.beginPath(); ctx.ellipse(-R.w*.22+R.w*.44*sh,-R.w*.08,R.w*.13,R.w*.05,-.5,0,7); ctx.fill(); ctx.restore(); if(Math.random()<.07*grow) parts.push({k:'bubble',x:R.cx+rnd(-R.w*.3,R.w*.3),y:R.cy+rnd(-R.h*.3,R.h*.3),vx:0,vy:0,g:0,r:.8,l:28,a:.75}); }
function drawRubble(R,h){ const rr=prng(h.seed>>>0); blit(SPR.dust,R.cx,R.cy,R.w*.75,.32); strokeCracks(cracks('rb'+h.id,h.seed,8,4),R.cx,R.cy,R.w*.9,1,'rgba(22,20,18,.85)','rgba(215,205,185,.3)',1.5); for(let i=0;i<9;i++){ const px=R.cx+(rr()-.5)*R.w*.8, py=R.cy+(rr()-.5)*R.h*.8, s=2+rr()*4.5, a0=rr()*6; const c1=(120+rr()*40)|0, c2=(116+rr()*40)|0, c3=(108+rr()*36)|0; ctx.save(); ctx.translate(px,py); ctx.rotate(a0); const poly=d=>{ ctx.beginPath(); ctx.moveTo(-s+d,-s*.6+d); ctx.lineTo(s*.8+d,-s*.4+d); ctx.lineTo(s*.5+d,s*.7+d); ctx.lineTo(-s*.7+d,s*.5+d); ctx.closePath(); }; ctx.fillStyle='rgba(0,0,0,.38)'; poly(1.3); ctx.fill(); ctx.fillStyle=`rgb(${c1},${c2},${c3})`; poly(0); ctx.fill(); ctx.restore(); } }
function drawGasCloud(h,now){ const g=plateGeom(M); const [tx,ty]=plateCenter(M,h.c,h.r); const d=GASD[h.id]||(GASD[h.id]={x:tx,y:ty}); d.x+=(tx-d.x)*.03; d.y+=(ty-d.y)*.03; if(IS_PLAYER&&!revealedAt(d.x,d.y)) return; const grow=easeO((Date.now()-h.born)/1500); const rr=prng(h.seed>>>0); const base=(IS_PLAYER?.5:.3)*(h.rounds===1?.6:1); for(let i=0;i<20;i++){ const a0=rr()*Math.PI*2, dist=Math.sqrt(rr())*2.5*g.cw*grow, sz=g.cw*(1.0+rr()*.9), sp=(rr()-.5)*.0004, al=.5+.5*rr(); const a=a0+now*sp; const br=1+.08*Math.sin(now/700+i); blit(SPR.gas,d.x+Math.cos(a)*dist,d.y+Math.sin(a)*dist*.9,sz*br*Math.max(.3,grow),base*al); } }
const HZD={
 pit:(h,L,now)=>{ if(L!=='under') return; const [c,r]=keyCR(h.key); const R=plateRect(c,r); const op=easeO((Date.now()-h.born)/700); drawPitHole(R,op,now); if(op<1) drawPetals(R,op); },
 sealed:(h,L,now)=>{ if(L!=='under') return; const [c,r]=keyCR(h.key); const R=plateRect(c,r); ctx.strokeStyle='rgba(0,0,0,.6)'; ctx.lineWidth=1.3; ctx.beginPath(); ctx.moveTo(R.x+3,R.y+3); ctx.lineTo(R.x+R.w-3,R.y+R.h-3); ctx.moveTo(R.x+R.w-3,R.y+3); ctx.lineTo(R.x+3,R.y+R.h-3); ctx.stroke(); if(!IS_PLAYER){ ctx.globalCompositeOperation='lighter'; const p=.5+.5*Math.sin(now/380); ctx.strokeStyle=`rgba(255,70,40,${.1+.15*p})`; ctx.lineWidth=2.2; ctx.stroke(); } },
 acid:(h,L,now)=>{ if(L!=='under') return; const grow=easeO((Date.now()-h.born)/900); h.cells.forEach(([c,r],i)=>drawAcidBlob(plateRect(c,r),h.seed+i*977,grow,now,h.rounds)); },
 rubble:(h,L)=>{ if(L!=='under') return; const [c,r]=keyCR(h.key); drawRubble(plateRect(c,r),h); },
 scorch:(h,L,now)=>{ if(L!=='under') return; ctx.lineCap='round'; ctx.strokeStyle='rgba(20,12,8,.42)'; ctx.lineWidth=plateGeom(M).cw*.5; ctx.beginPath(); ctx.moveTo(h.x0,h.y0); ctx.lineTo(h.x1,h.y1); ctx.stroke(); ctx.globalCompositeOperation='lighter'; const Ln=Math.hypot(h.x1-h.x0,h.y1-h.y0); const n=Math.floor(Ln/9); for(let i=0;i<n;i++){ const f=i/n; const fl=Math.sin(now/90+i*1.7); if(fl>.55){ ctx.fillStyle=`rgba(255,${(120+fl*60)|0},40,${(fl-.55)*1.4})`; const px=h.x0+(h.x1-h.x0)*f+Math.sin(i*7.1)*4, py=h.y0+(h.y1-h.y0)*f+Math.cos(i*3.3)*4; ctx.fillRect(px-1,py-1,2.2,2.2); } } },
 dark:(h,L)=>{ if(L!=='under') return; const b=M.lights&&M.lights[h.bi]; if(!b) return; const x=b[0]*W,y=b[1]*H; blit(SPR.dark,x,y,30,.9); if(Math.random()<.25) parts.push({k:'smoke',x:x+rnd(-4,4),y:y+rnd(-4,4),vx:rnd(-.25,.25),vy:rnd(-.45,-.1),g:0,r:rnd(5,9),l:rnd(50,90),a:.35}); },
 gas:(h,L,now)=>{ if(L!=='over') return; drawGasCloud(h,now); }
};
function drawHazards(L,now){ if(!M.plates) return; const ms=MS(); (ms.hz||[]).forEach(h=>{ const f=HZD[h.k]; if(!f) return; ctx.save(); try{ f(h,L,now); }catch(e){} ctx.restore(); }); }
const ANIMD={
 ring:{ under:(a,k)=>{ ctx.globalAlpha=(1-k)*.7; ctx.strokeStyle=`rgba(${a.o.col},1)`; ctx.lineWidth=(a.o.w||3)*(1-k)+.5; ctx.beginPath(); ctx.ellipse(a.x,a.y,a.o.r1*easeO(k),a.o.r1*easeO(k)*.92,0,0,7); ctx.stroke(); } },
 p_pit:{ under:(a,k)=>{ const w=cellW(); ctx.globalAlpha=.45*(1-k); ctx.strokeStyle='#aaa08c'; ctx.lineWidth=w*.16*(1-k)+1; ctx.beginPath(); ctx.arc(a.x,a.y,w*(.5+.9*easeO(k)),0,7); ctx.stroke(); } },
 p_pitclose:{ under:(a,k,now)=>{ const R=plateRect(a.o.c,a.o.r); drawPitHole(R,1-k,now); drawPetals(R,1-easeO(k)); } },
 p_stone:{ over:(a,k)=>{ const w=cellW(); const a1=k<.25?k/.25:Math.max(0,1-(k-.25)/.6); ctx.globalCompositeOperation='lighter'; blit(SPR.eye,a.x,a.y,w*1.5,.7*a1); blit(SPR.eye,a.x,a.y,w*.6,.5*a1); ctx.globalCompositeOperation='source-over'; const rad=w*1.1*Math.min(1,k*1.8); const fade=k>.75?1-(k-.75)/.25:1; ctx.save(); ctx.beginPath(); ctx.arc(a.x,a.y,rad,0,7); ctx.clip(); ctx.globalCompositeOperation='saturation'; ctx.fillStyle='#808080'; ctx.globalAlpha=Math.min(1,k*2)*fade; ctx.fillRect(a.x-rad,a.y-rad,rad*2,rad*2); ctx.globalCompositeOperation='source-over'; ctx.globalAlpha=.14*fade; ctx.fillStyle='#b8b6ae'; ctx.fillRect(a.x-rad,a.y-rad,rad*2,rad*2); ctx.restore(); ctx.globalAlpha=fade; strokeCracks(cracks('st'+a.t0,a.t0%1e6,9,4),a.x,a.y,w*.85,Math.min(1,k*1.6),'rgba(30,30,28,.85)','rgba(225,222,210,.5)',1.3); const gh=Math.max(0,Math.sin(Math.min(1,Math.max(0,(k-.3)/.55))*Math.PI)); if(gh>0&&!(a.o.tk&&a.o.tk[0]&&a.o.tk[0].ok)) drawHoodedTop(a.x,a.y,w*.42,.38*gh); } },
 p_kneel:{ over:(a,k)=>{ const w=cellW(); ctx.globalAlpha=1-k; strokeCracks(cracks('kn'+a.t0,a.t0%1e6+7,6,3),a.x,a.y,w*.6,Math.min(1,k*2.5),'rgba(30,30,28,.8)','rgba(220,220,210,.4)',1.1); ctx.globalAlpha=.5*(1-k); ctx.strokeStyle='#cfccc2'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(a.x,a.y,w*(.3+.4*k),0,7); ctx.stroke(); } },
 p_slam:{ over:(a,k)=>{ const w=cellW(); const sx=a.o.sx!=null?a.o.sx:a.x-100, sy=a.o.sy!=null?a.o.sy:a.y; let dx=a.x-sx, dy=a.y-sy; const dl=Math.hypot(dx,dy)||1; dx/=dl; dy/=dl; const ang=Math.atan2(dy,dx); const px=-dy, py=dx; const hands=[[a.x+px*w*.36,a.y+py*w*.36,1],[a.x-px*w*.36,a.y-py*w*.36,-1]]; const T=.45;
   const eg=Math.max(0,Math.sin(Math.min(1,k/.7)*Math.PI)); if(eg>0&&!(a.o.stk&&use3D&&window.MINI3D&&MINI3D.hasModel)){ ctx.save(); ctx.globalCompositeOperation='lighter'; blit(SPR.eye,sx+px*5,sy+py*5,9,eg); blit(SPR.eye,sx-px*5,sy-py*5,9,eg); ctx.restore(); }
   if(k<T){ const t=k/T; hands.forEach(([hx,hy])=>{ ctx.save(); ctx.translate(hx-dx*w*.3*(1-t),hy-dy*w*.3*(1-t)); ctx.rotate(ang); const sc=1.8-.8*t; ctx.scale(sc,sc*.8); ctx.fillStyle=`rgba(0,0,0,${.12+.5*t})`; ctx.beginPath(); ctx.ellipse(w*.16,0,w*.5,w*.28,0,0,7); ctx.fill(); ctx.restore(); }); }
   if(k>=T-.04&&k<.9){ const t=(k-(T-.04))/(.9-(T-.04)); const al=t<.6?1:1-(t-.6)/.4; const sq=k<T+.05?1.08:1; hands.forEach(([hx,hy,m])=>drawStoneHand(hx-dx*w*.45,hy-dy*w*.45,ang,w/17*sq,al,m)); }
   if(k>=T){ const t=(k-T)/(1-T); if(t<.15){ ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.fillStyle=`rgba(255,250,230,${.5*(1-t/.15)})`; ctx.beginPath(); ctx.arc(a.x,a.y,w*.9,0,7); ctx.fill(); ctx.restore(); } ctx.strokeStyle=`rgba(220,210,190,${.55*(1-t)})`; ctx.lineWidth=3*(1-t)+1; ctx.beginPath(); ctx.arc(a.x,a.y,w*(.4+2.2*easeO(t)),0,7); ctx.stroke(); strokeCracks(cracks('sl'+a.t0,a.t0%1e6+3,8,4),a.x,a.y,w*.9,Math.min(1,t*4),'rgba(25,22,20,.85)','rgba(210,200,180,.35)',1.6); } } },
 p_acid:{ under:(a,k)=>{ const cells=a.o.cells||[]; const al=k<.2?k/.2:Math.max(0,1-(k-.2)/.8); ctx.globalCompositeOperation='lighter'; ctx.strokeStyle=`rgba(190,255,70,${.75*al})`; ctx.lineWidth=2.4; cells.forEach(([c,r])=>{ const R=plateRect(c,r); ctx.strokeRect(R.x+1,R.y+1,R.w-2,R.h-2); }); ctx.lineWidth=7; ctx.strokeStyle=`rgba(160,230,40,${.2*al})`; cells.forEach(([c,r])=>{ const R=plateRect(c,r); ctx.strokeRect(R.x+1,R.y+1,R.w-2,R.h-2); }); } },
 p_suck:{ over:(a,k,now)=>{ const w=cellW(); const R0=w*2.7; const env=k<.15?k/.15:(k>.8?(1-k)/.2:1); const rot=now/1000*(2+5*k); const tg=ctx.createRadialGradient(a.x,a.y,0,a.x,a.y,w*.8); tg.addColorStop(0,`rgba(0,0,0,${.85*env})`); tg.addColorStop(.6,`rgba(10,6,4,${.4*env})`); tg.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=tg; ctx.beginPath(); ctx.arc(a.x,a.y,w*.8,0,7); ctx.fill(); for(let arm=0;arm<3;arm++){ for(let j=0;j<18;j++){ const f=j/18; const rad=R0*(1-f)*(1-.25*k)+w*.15; const an=rot+arm*2.094+f*3.6; blit(SPR.mist,a.x+Math.cos(an)*rad,a.y+Math.sin(an)*rad,w*(.75-.5*f),.3*env*(.35+f)); } } ctx.lineCap='round'; for(let arm=0;arm<3;arm++){ ctx.strokeStyle=`rgba(235,238,245,${.28*env})`; ctx.lineWidth=1.6; ctx.beginPath(); for(let j=0;j<=24;j++){ const f=j/24; const rad=R0*.95*(1-f)+w*.2; const an=rot*1.2+arm*2.094+f*4; const px=a.x+Math.cos(an)*rad, py=a.y+Math.sin(an)*rad; j?ctx.lineTo(px,py):ctx.moveTo(px,py); } ctx.stroke(); } ctx.strokeStyle=`rgba(230,235,245,${.2*env})`; ctx.lineWidth=1; ctx.beginPath(); for(let i=0;i<14;i++){ const an=i/14*Math.PI*2+rot*.3; const ph=((now/600+i*.37)%1); const r1=R0*(1-ph), r2=Math.max(w*.2,r1-w*.6); ctx.moveTo(a.x+Math.cos(an)*r1,a.y+Math.sin(an)*r1); ctx.lineTo(a.x+Math.cos(an+.25)*r2,a.y+Math.sin(an+.25)*r2); } ctx.stroke(); } },
 p_gas:{ under:(a,k)=>{ if(k>.35||!M.plates) return; const R=plateRect(a.o.c,a.o.r); const t=k/.35; const s=1+.13*Math.sin(t*Math.PI); const img=getImg(M.id); ctx.fillStyle=`rgba(0,0,0,${.4*Math.sin(t*Math.PI)})`; ctx.fillRect(R.x+3,R.y+4,R.w,R.h); ctx.translate(R.cx,R.cy); ctx.scale(s,s); ctx.translate(-R.cx,-R.cy); ctx.drawImage(img,R.x,R.y,R.w,R.h,R.x,R.y,R.w,R.h); },
  over:(a,k)=>{ if(k<.2) return; const t=(k-.2)/.8; const w=cellW(); for(let i=0;i<22;i++){ const an=i/22*Math.PI*2+i*.37; const dist=w*2.6*easeO(t)*(.55+.45*((i*7)%5)/5); blit(SPR.gas,a.x+Math.cos(an)*dist,a.y+Math.sin(an)*dist,w*(.6+.8*t),(IS_PLAYER?.55:.38)*(t<.85?1:.3+(1-t)/.15*.7)); } } },
 p_pulse:{ under:(a,k)=>{ if(!M.plates) return; const g=plateGeom(M); const r=a.o.r, c0=a.o.c; const img=getImg(M.id); const tms=k*a.dur; for(const beat of [0,330]){ for(let c=0;c<g.cols;c++){ const d=Math.abs(c-c0)*55+beat; const lt=(tms-d)/240; if(lt<0||lt>1) continue; const lift=Math.sin(lt*Math.PI); const R=plateRect(c,r); ctx.save(); ctx.fillStyle=`rgba(0,0,0,${.55*lift})`; ctx.fillRect(R.x+2+4*lift,R.y+2+6*lift,R.w-2,R.h-2); const s=1+.15*lift; ctx.translate(R.cx,R.cy); ctx.scale(s,s); ctx.translate(-R.cx,-R.cy); ctx.drawImage(img,R.x,R.y,R.w,R.h,R.x,R.y,R.w,R.h); ctx.fillStyle=`rgba(190,30,45,${.26*lift})`; ctx.fillRect(R.x,R.y,R.w,R.h); ctx.restore(); } } const g2=plateGeom(M); const R0=plateRect(0,r); const fl=Math.max(0,1-k*2.2); if(fl>0){ ctx.globalCompositeOperation='lighter'; ctx.fillStyle=`rgba(255,60,70,${.22*fl})`; ctx.fillRect(R0.x,R0.y-2,g2.cw*g2.cols,R0.h+4); } },
  over:(a,k)=>{ const w=cellW(); for(const b of [0,.22]){ const t=(k-b)/.55; if(t<0||t>1) continue; ctx.strokeStyle=`rgba(255,120,130,${.45*(1-t)})`; ctx.lineWidth=2.5*(1-t)+.5; ctx.beginPath(); ctx.ellipse(a.x,a.y,w*(.4+3.6*t),w*(.3+1.1*t),0,0,7); ctx.stroke(); } } },
 p_fire:{ over:(a,k,now)=>{ const bx=a.o.bx,by=a.o.by,ex=a.x,ey=a.y; const head=easeO(k/.35); const Ln=Math.hypot(ex-bx,ey-by); const n=Math.max(4,Math.floor(Ln/7)); const fade=k<.6?1:Math.max(0,1-(k-.6)/.4); ctx.globalCompositeOperation='lighter'; for(let i=0;i<=n;i++){ const f=i/n; if(f>head) break; const px=bx+(ex-bx)*f+Math.sin(i*1.3+now/60)*2.5, py=by+(ey-by)*f+Math.cos(i*1.7+now/70)*2.5; const fl=.75+.25*Math.sin(now/45+i*2.1); const tail=1-Math.max(0,head-f)*.5; blit(SPR.fire,px,py,(13+9*fl)*tail,.85*fade*fl); } ctx.strokeStyle=`rgba(255,230,150,${.55*fade})`; ctx.lineWidth=3; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(bx,by); ctx.lineTo(bx+(ex-bx)*head,by+(ey-by)*head); ctx.stroke(); if(head>=1){ const t=(k-.35)/.65; blit(SPR.fire,ex,ey,30+40*Math.sin(Math.min(1,t*2)*Math.PI*.5),.9*fade); } } },
 p_wake:{ under:(a,k)=>{ const w=cellW(); strokeCracks(cracks('wk'+a.t0,a.t0%1e6+11,7,3),a.x,a.y,w*.8,Math.min(1,k*2.5),'rgba(20,20,18,.85)','rgba(220,220,210,.35)',1.5*(1-k*.5)); }, over:(a,k)=>{ if(use3D&&window.MINI3D&&MINI3D.hasModel) return; const eg=Math.max(0,Math.sin(Math.min(1,k/.6)*Math.PI)); ctx.globalCompositeOperation='lighter'; blit(SPR.eye,a.x-4,a.y-6,10,eg); blit(SPR.eye,a.x+4,a.y-6,10,eg); } },
 p_turn:{ under:(a,k)=>{ if(!M.plates) return; const g=plateGeom(M); const img=getImg(M.id); const tms=k*a.dur; for(let r=0;r<g.rows;r++){ const d=(g.rows-1-r)*45; const lt=(tms-d)/300; if(lt<0||lt>1) continue; const lift=Math.sin(lt*Math.PI); for(let c=0;c<g.cols;c++){ const R=plateRect(c,r); ctx.save(); ctx.fillStyle=`rgba(0,0,0,${.35*lift})`; ctx.fillRect(R.x+3*lift,R.y+4*lift,R.w,R.h); const s=1+.07*lift; ctx.translate(R.cx,R.cy); ctx.rotate((((c*7+r*3)%5)-2)*.02*lift); ctx.scale(s,s); ctx.translate(-R.cx,-R.cy); ctx.drawImage(img,R.x,R.y,R.w,R.h,R.x,R.y,R.w,R.h); ctx.restore(); } } } },
 p_tell:{ under:(a,k)=>{ if(a.o.c==null) return; const w=cellW(); ctx.globalAlpha=1-k; strokeCracks(cracks('tl'+a.t0,a.t0%1e6+5,6,3),a.x,a.y,w*.55,Math.min(1,k*3),'rgba(20,18,16,.8)','rgba(230,220,200,.35)',1.2); ctx.strokeStyle='rgba(230,220,200,.6)'; ctx.lineWidth=2*(1-k)+.5; ctx.beginPath(); ctx.arc(a.x,a.y,w*(.45+.8*easeO(k)),0,7); ctx.stroke(); } },
 ftext:{ over:(a,k)=>{ const w=cellW(); const fs=Math.max(w*(a.o.big?.42:.3),(a.o.big?20:15)/cam.s); const yy=a.y-w*.72-fs*(.2+1.5*easeO(k))-fs*1.12*(a.o.row||0); const al=k<.1?k/.1:(k>.72?(1-k)/.28:1); const sc=k<.12?1.4-.4*(k/.12):1; ctx.globalAlpha=Math.max(0,al); ctx.translate(a.x,yy); ctx.scale(sc,sc); ctx.font=`800 ${fs}px Manrope,system-ui,sans-serif`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineJoin='round'; ctx.lineWidth=fs*.24; ctx.strokeStyle='rgba(6,7,9,.92)'; ctx.strokeText(a.o.t,0,0); ctx.fillStyle=a.o.col; ctx.fillText(a.o.t,0,0); } },
 gazeray:{ over:(a,k)=>{ const al=k<.2?k/.2:1-(k-.2)/.8; const g=ctx.createLinearGradient(a.o.sx,a.o.sy,a.x,a.y); g.addColorStop(0,`rgba(140,255,180,${.75*al})`); g.addColorStop(1,`rgba(140,255,180,${.1*al})`); ctx.globalCompositeOperation='lighter'; ctx.strokeStyle=g; ctx.lineCap='round'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(a.o.sx,a.o.sy); ctx.lineTo(a.x,a.y); ctx.stroke(); ctx.lineWidth=9; ctx.globalAlpha=.22; ctx.stroke(); ctx.globalAlpha=1; blit(SPR.eye,a.o.sx,a.o.sy,14,al); } },
 firecol:{ over:(a,k,now)=>{ const w=cellW(); const up=easeO(Math.min(1,k/.25)); const fade=k<.5?1:Math.max(0,1-(k-.5)/.5); ctx.globalCompositeOperation='lighter'; for(let i=0;i<9;i++){ const f=i/8; const fl=.75+.25*Math.sin(now/40+i*1.9); blit(SPR.fire,a.x+Math.sin(now/70+i)*2.5*(1+f),a.y-f*w*1.5*up,w*.62*(1-f*.55)*fl,.85*fade*(1-f*.35)); } } }
};
function drawAnims(L,now){ for(let i=ANIM.length-1;i>=0;i--){ const a=ANIM[i]; const k=(Date.now()-a.t0)/a.dur; if(k>1){ if(L==='over') ANIM.splice(i,1); continue; } if(k<0) continue; const d=ANIMD[a.type]; const fn=d&&d[L]; if(!fn) continue; if(IS_PLAYER&&!revealedAt(a.x,a.y)) continue; ctx.save(); try{ fn(a,k,now); }catch(e){} ctx.restore(); } }
function dispPos(t){ let p=DISP[t.id]; if(p&&p.f===FRAME) return p; const ts=(t.cond&&t.cond.pit)?.62:1; const dr=!!(drag&&drag.k==='tok'&&drag.t===t&&drag.moved); if(!p||Math.hypot(p.x-t.x,p.y-t.y)>500||dr){ p=DISP[t.id]={x:t.x,y:t.y,s:p?p.s:ts,lift:p?p.lift:0,wl:p?p.wl:0}; } else if(t.model){ const dx=t.x-p.x,dy=t.y-p.y,d=Math.hypot(dx,dy); const st=Math.max(d*.09,cellW()*.085); if(d<=st){ p.x=t.x; p.y=t.y; } else { p.x+=dx/d*st; p.y+=dy/d*st; } } else { p.x+=(t.x-p.x)*.16; p.y+=(t.y-p.y)*.16; } p.walking=0; { const wk=t.walk; if(wk&&wk.pts&&wk.pts.length>1&&!dr){ let sn=WALKSEEN[wk.id]; if(sn==null) sn=WALKSEEN[wk.id]=(Math.abs(Date.now()-(wk.t0||0))>12000)?-1e12:performance.now(); const wc=WALKC[wk.id]||(WALKC[wk.id]=walkCum(wk.pts)); const dd=(performance.now()-sn)/1000*(wk.spd||200); if(dd<wc.tot){ let i=1; while(i<wc.cum.length-1&&wc.cum[i]<dd) i++; const a=wk.pts[i-1],b=wk.pts[i]; const sg=(wc.cum[i]-wc.cum[i-1])||1; const u=(dd-wc.cum[i-1])/sg; p.x=a[0]+(b[0]-a[0])*u; p.y=a[1]+(b[1]-a[1])*u; p.walking=1; p.wu=dd/(cellW()*.5); } } } p.s+=(ts-p.s)*.07; p.lift+=((dr?1:0)-p.lift)*(dr?.25:.3); if(p.lift>.5) p.wl=1; if(!dr&&p.wl&&p.lift<.12){ p.wl=0; landPuff(t.x,t.y); } p.hop=0; p.lean=null; p.rot=0; p.sq=null; p.tint=null; p.petr=1; p.pr=(p.pr||0)+(((t.cond&&t.cond.prone&&!t.cond.stone&&!t.cond.pit)?1:0)-(p.pr||0))*.14; const fx=TOKFX[t.id]; if(fx){ const n=Date.now(); if(fx.hop){ const k=(n-fx.hop.t0)/fx.hop.dur; if(k>=0&&k<1) p.hop=fx.hop.h*Math.abs(Math.sin(k*Math.PI*fx.hop.n))*(1-k*.5); else if(k>=1) delete fx.hop; } if(fx.lean){ const k=(n-fx.lean.t0)/fx.lean.dur; if(k>=0&&k<1){ const e=Math.sin(Math.min(1,k*4)*Math.PI/2)*(k>.75?(1-k)/.25:1); p.lean=[fx.lean.dx*e,fx.lean.dy*e]; } else if(k>=1) delete fx.lean; } } if(fx) tokFxExtra(t,p,fx); if(p.walking&&!t.model) p.hop=Math.max(p.hop,Math.abs(Math.sin(p.wu*Math.PI))*cellW()*.09); p.f=FRAME; return p; }
function drawMouthGlow(now){ if(!M.glow) return; const p=.8+.2*Math.sin(now/300)+.1*Math.sin(now/90); ctx.save(); ctx.globalCompositeOperation='lighter'; blit(SPR.mouth,M.glow[0]*W,M.glow[1]*H,120,p); ctx.restore(); }
function drawEyes(now){ if(!M.eyes) return; ctx.save(); ctx.globalCompositeOperation='lighter'; M.eyes.forEach(([ex,ey],i)=>{ blit(SPR.eye,ex*W,ey*H,70,.75+.25*Math.sin(now/700+i)); }); ctx.restore(); }
function beamGround(){ if(!beamLocal||M.kind!=='hub') return null; const k=(Date.now()-beamLocal.start)/6000; if(k>1) return null; const e=.5-.5*Math.cos(k*Math.PI); return {k,gx:(.22+.56*e)*W,gy0:.655*H,gy1:.83*H,hw:62}; }
function drawBeam(now){ const b=beamGround(); if(!b){ if(beamLocal&&Date.now()-beamLocal.start>6000){ if(!IS_PLAYER&&M.kind==='hub'){ const got=[...(beamLocal.set||[])]; if(got.length) log(`<span class="warn">Погледът хвана:</span> ${got.join(', ')} — Мъдрост DC 15 или 3d8 психична + „Видян“`,'warn'); else log('Сканиране завърши — никой не е хванат в лъча.'); } beamLocal=null; } return; }
  if(!IS_PLAYER){ beamLocal.set=beamLocal.set||new Set(); MS().tokens.forEach(t=>{ if(t.hidden) return; const inZ=t.y>.64*H&&t.y<.845*H&&Math.abs(t.x-b.gx)<b.hw+16; if(!inZ) return; const cov=M.covers.some(([cx,cy])=>Math.hypot(t.x-cx*W,t.y-cy*H)<46); if(!cov) beamLocal.set.add(t.name); }); }
  ctx.save(); ctx.globalCompositeOperation='lighter'; M.eyes.forEach(([ex,ey])=>{ const x=ex*W,y=ey*H; const g=ctx.createLinearGradient(x,y,b.gx,b.gy1); g.addColorStop(0,'rgba(60,255,140,.02)'); g.addColorStop(.6,'rgba(60,255,140,.10)'); g.addColorStop(1,'rgba(90,255,160,.30)'); ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(x-14,y); ctx.lineTo(x+14,y); ctx.lineTo(b.gx+b.hw,b.gy1); ctx.lineTo(b.gx-b.hw,b.gy1); ctx.closePath(); ctx.fill(); }); ctx.save(); ctx.translate(b.gx,(b.gy0+b.gy1)/2); ctx.scale(1,(b.gy1-b.gy0)*.75/(b.hw*1.4)); blit(SPR.beam,0,0,b.hw*1.4,1); ctx.restore(); ctx.restore(); }
function drawGate(now){ if(!S.gate||M.kind!=='hub') return; const k=Math.min(1,(Date.now()-S.gate)/1000); const e=1-Math.pow(1-k,2.2); const top=.262*H,bottom=.452*H,x0=.470*W,x1=.580*W,len=bottom-top; ctx.save(); ctx.beginPath(); ctx.rect(x0-6,top-2,(x1-x0)+12,len+8); ctx.clip(); const n=6; for(let i=0;i<n;i++){ if(i===3) continue; const tw=(x1-x0)/n*.82,tx=x0+(x1-x0)*(i+.5)/n; const ty=top-len*(1-e); const g=ctx.createLinearGradient(tx-tw/2,0,tx+tw/2,0); g.addColorStop(0,'#4b4f54'); g.addColorStop(.35,'#a8a79f'); g.addColorStop(.6,'#8d8c86'); g.addColorStop(1,'#3b3f44'); ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(tx-tw/2,ty-40); ctx.lineTo(tx+tw/2,ty-40); ctx.lineTo(tx+tw*.36,ty+len*.78); ctx.quadraticCurveTo(tx+tw*.1,ty+len,tx,ty+len*.98); ctx.quadraticCurveTo(tx-tw*.1,ty+len,tx-tw*.36,ty+len*.78); ctx.closePath(); ctx.fill(); ctx.strokeStyle='rgba(20,22,26,.7)'; ctx.lineWidth=2; ctx.stroke(); ctx.strokeStyle='rgba(0,0,0,.35)'; ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(tx-tw*.2,ty+len*.15); ctx.lineTo(tx-tw*.05,ty+len*.45); ctx.lineTo(tx-tw*.18,ty+len*.62); ctx.stroke(); } if(k<1){ ctx.fillStyle=`rgba(120,110,90,${.35*(1-k)})`; ctx.fillRect(x0-6,bottom-30,(x1-x0)+12,40); } ctx.restore(); }
function drawParticles(){ for(let i=parts.length-1;i>=0;i--){ const p=parts[i]; if(p.delay>0){ p.delay--; continue; } p.x+=p.vx; p.y+=p.vy; p.vy+=p.g; p.l--; if(p.fr){ p.vx*=p.fr; p.vy*=p.fr; }
  if(p.perm==='ember'){ if(p.l<=0||p.y<M.glow[1]*H-120){ p.x=M.glow[0]*W+rnd(-40,40); p.y=M.glow[1]*H+rnd(0,40); p.vy=rnd(-.8,-.2); p.l=rnd(100,260); } ctx.globalAlpha=p.a*Math.min(1,p.l/60); ctx.fillStyle='#ffb040'; ctx.fillRect(p.x-p.r,p.y-p.r,p.r*2,p.r*2); ctx.globalAlpha=1; continue; }
  if(p.perm==='fire'){ if(p.l<=0||p.y<p.oy-40){ p.x=p.ox+rnd(-6,6); p.y=p.oy+rnd(-4,4); p.vy=rnd(-.5,-.15); p.l=rnd(40,120); } ctx.globalAlpha=p.a*Math.min(1,p.l/30); ctx.fillStyle='#ffc870'; ctx.fillRect(p.x-p.r,p.y-p.r,p.r*2,p.r*2); ctx.globalAlpha=1; continue; }
  if(p.perm==='mist'){ if(p.x>W+p.r) p.x=-p.r; blit(SPR.mist,p.x,p.y,p.r,p.a); continue; }
  if(p.k==='rock3'){ p.vz-=p.gz; p.z+=p.vz; if(p.z<=0){ p.z=0; if(p.vz<-1.1){ p.vz=-p.vz*.36; p.vx*=.6; p.vy*=.6; p.vr*=.6; } else { p.vz=0; p.vx*=.78; p.vy*=.78; p.vr*=.7; } } p.rot+=p.vr; if(p.l<=0){ parts.splice(i,1); continue; } const a=Math.min(1,p.l/25); ctx.globalAlpha=a*.34*Math.max(.18,1-p.z/60); ctx.fillStyle='#000'; ctx.beginPath(); ctx.ellipse(p.x+p.z*.24,p.y+p.z*.08,p.r*1.15,p.r*.75,0,0,7); ctx.fill(); ctx.globalAlpha=a; ctx.save(); ctx.translate(p.x,p.y-p.z*.85); ctx.rotate(p.rot); ctx.fillStyle=p.col; ctx.beginPath(); for(let j=0;j<5;j++){ const an=j*1.2566; const rr=p.r*(.62+.38*Math.abs(Math.sin(j*2.7+p.seed))); if(j) ctx.lineTo(Math.cos(an)*rr,Math.sin(an)*rr); else ctx.moveTo(Math.cos(an)*rr,Math.sin(an)*rr); } ctx.closePath(); ctx.fill(); ctx.fillStyle='rgba(255,238,214,.3)'; ctx.beginPath(); ctx.arc(-p.r*.22,-p.r*.3,p.r*.42,0,7); ctx.fill(); ctx.restore(); ctx.globalAlpha=1; continue; }
  if(p.k==='steam'){ p.z+=p.vz; p.r+=p.gr; if(p.l<=0){ parts.splice(i,1); continue; } p.age=(p.age||0)+1; const a=p.a*Math.min(1,p.l/40)*Math.min(1,p.age/12); blit(SPR[p.spr]||SPR.mist,p.x,p.y-p.z*.85,p.r,a); continue; }
  if(p.k==='spark'){ if(p.l<=0){ parts.splice(i,1); continue; } const a=Math.min(1,p.l/10); ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.strokeStyle=`rgba(${p.col},${a})`; ctx.lineWidth=p.r; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(p.x-p.vx*2.4,p.y-p.vy*2.4); ctx.stroke(); ctx.restore(); continue; }
  if(p.k==='wisp'){ const dx=p.tx-p.x,dy=p.ty-p.y,d=Math.hypot(dx,dy)||1; p.vx=dx/d*.35+(p.sw?-dy/d*p.sw:0); p.vy=dy/d*.35+(p.sw?dx/d*p.sw:0); if(d<6||p.l<=0){ parts.splice(i,1); continue; } const a=p.a*Math.min(1,p.l/60)*Math.min(1,d/40); blit(SPR.mist,p.x,p.y,p.r*(.6+.4*Math.min(1,d/80)),a); continue; }
  if(p.k==='spiral'){ p.rad-=p.vr; p.ang+=p.va*(1+40/Math.max(6,p.rad)); p.x=p.cx+Math.cos(p.ang)*p.rad; p.y=p.cy+Math.sin(p.ang)*p.rad; if(p.rad<4||p.l<=0){ parts.splice(i,1); continue; } ctx.globalAlpha=p.a*Math.min(1,p.rad/20); ctx.fillStyle='#cfc8b8'; ctx.fillRect(p.x-p.r,p.y-p.r,p.r*2,p.r*2); ctx.globalAlpha=1; continue; }
  if(p.k==='fall'||p.k==='conv'){ p.x+=(p.tx-p.x)*.07; p.y+=(p.ty-p.y)*.07; p.r*=p.k==='fall'?.95:.975; if(p.r<.35||p.l<=0){ parts.splice(i,1); continue; } ctx.globalAlpha=p.a*Math.min(1,p.l/20); ctx.fillStyle=p.k==='fall'?'#4a4540':'#cfccc2'; ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,7); ctx.fill(); ctx.globalAlpha=1; continue; }
  if(p.k==='acid'){ p.z+=p.vz; p.vz+=p.gz; if((p.z<=0&&p.vz<0)||p.l<=0){ for(let j=0;j<2;j++) parts.push({k:'bubble',x:p.x+rnd(-2,2),y:p.y+rnd(-2,2),vx:0,vy:0,g:0,r:.6,l:22,a:.7}); parts.splice(i,1); continue; } ctx.fillStyle='rgba(0,0,0,.25)'; ctx.beginPath(); ctx.arc(p.x+p.z*.3,p.y+p.z*.4,p.r*.8,0,7); ctx.fill(); ctx.fillStyle='rgba(205,245,80,.9)'; ctx.beginPath(); ctx.arc(p.x,p.y-p.z*.55,p.r*(1+p.z/22),0,7); ctx.fill(); continue; }
  if(p.k==='bubble'){ p.r+=.13; if(p.l<=0){ parts.splice(i,1); continue; } ctx.strokeStyle=`rgba(${p.col||'225,255,150'},${p.a*p.l/28})`; ctx.lineWidth=.8; ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,7); ctx.stroke(); continue; }
  if(p.k==='smoke'){ p.r+=.12; if(p.l<=0){ parts.splice(i,1); continue; } blit(SPR.dust,p.x,p.y,p.r,p.a*Math.min(1,p.l/40)); continue; }
  if(p.k==='ember2'){ if(p.l<=0){ parts.splice(i,1); continue; } ctx.globalAlpha=Math.min(1,p.l/30); ctx.fillStyle=(i%2)?'#ffcf6a':'#ff8a3c'; ctx.fillRect(p.x-p.r,p.y-p.r,p.r*2,p.r*2); ctx.globalAlpha=1; continue; }
  if(p.l<=0){ parts.splice(i,1); continue; } const a=p.a*Math.min(1,p.l/40); if(p.k==='rock'){ ctx.fillStyle=`rgba(70,72,70,${a})`; ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,7); ctx.fill(); } else if(p.k==='dust'){ blit(SPR.dust,p.x,p.y,p.r,a); } else if(p.k==='glowo'){ ctx.fillStyle=`rgba(255,170,80,${a})`; ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,7); ctx.fill(); } } }
function drawZones(){ if(IS_PLAYER) return; const ms=MS(); M.zones.forEach(z=>{ const act=(ms.zoneActive===z.id),hov=(hoverZone&&hoverZone.id===z.id); ctx.save(); ctx.beginPath(); z.poly.forEach(([x,y],i)=>i?ctx.lineTo(x*W,y*H):ctx.moveTo(x*W,y*H)); ctx.closePath(); if(act){ ctx.fillStyle='rgba(201,162,76,.10)'; ctx.fill(); ctx.strokeStyle='rgba(232,197,108,.9)'; ctx.setLineDash([8,6]); ctx.lineWidth=2/cam.s; ctx.stroke(); } else if(hov){ ctx.fillStyle='rgba(255,255,255,.06)'; ctx.fill(); ctx.strokeStyle='rgba(255,255,255,.35)'; ctx.lineWidth=1.5/cam.s; ctx.stroke(); } else { ctx.strokeStyle='rgba(255,255,255,.10)'; ctx.lineWidth=1/cam.s; ctx.stroke(); } if(polyBounds(z.poly).h*H*cam.s>60){ const b=polyBounds(z.poly); ctx.font=`${13/cam.s}px Manrope`; ctx.fillStyle='rgba(232,197,108,.75)'; ctx.textAlign='center'; ctx.fillText(z.n+' · '+z.name.toUpperCase(),b.cx*W,b.y0*H+14/cam.s); } ctx.restore(); }); }
function drawGrid(){ const ms=MS(); if(!ms.grid) return; if(hook('grid')) return; let g=ms.gridPx,ox=0,oy=0; if(M.plates){ const pg=plateGeom(M); g=pg.cw; ox=pg.x0%g; oy=pg.y0%pg.ch; } ctx.save(); ctx.strokeStyle=M.kind==='battle'?'rgba(255,255,255,.17)':'rgba(255,255,255,.13)'; ctx.lineWidth=1/cam.s; ctx.beginPath(); for(let x=ox;x<=W;x+=g){ ctx.moveTo(x,0); ctx.lineTo(x,H); } for(let y=oy;y<=H;y+=(M.plates?plateGeom(M).ch:g)){ ctx.moveTo(0,y); ctx.lineTo(W,y); } ctx.stroke(); ctx.restore(); }
function drawFog(){ if(!FOG) return; ctx.save(); ctx.globalAlpha=IS_PLAYER?1:.55; ctx.drawImage(fog,0,0); ctx.restore(); }
function drawCovers(){ if(!M.covers.length) return; if(FOG&&IS_PLAYER&&!(MS().zones.z2&&MS().zones.z2.rev)) return; ctx.save(); M.covers.forEach(([x,y])=>{ ctx.beginPath(); ctx.arc(x*W,y*H,46,0,7); ctx.strokeStyle='rgba(120,200,255,.55)'; ctx.setLineDash([4,4]); ctx.lineWidth=1.5/cam.s; ctx.stroke(); ctx.font=`${10/cam.s}px Manrope`; ctx.fillStyle='rgba(120,200,255,.8)'; ctx.textAlign='center'; ctx.fillText('УКРИТИЕ',x*W,y*H-50); }); ctx.restore(); }
const STATE_COL={hidden:'#6b7280',spotted:'#e6a03c',triggered:'#e0483c',disarmed:'#39e07a'};
function drawTraps(now){ const ms=MS(); M.traps.forEach(t=>{ const st=ms.traps[t.id]; if(!st) return; if(isStatueMark(t)&&(IS_PLAYER||tool!=='edit')) return; if(IS_PLAYER&&(st.state==='hidden'||(FOG&&!(ms.zones[t.zone]&&ms.zones[t.zone].rev)))) return; const x=st.x*W,y=st.y*H; const r=14/Math.sqrt(cam.s); const col=t.fx==='safe'&&st.state==='spotted'?'#39e07a':STATE_COL[st.state]; ctx.save(); if(st.state==='hidden') ctx.globalAlpha=.75; const hov=hoverTrap&&hoverTrap.id===t.id; const pulse=(st.state==='spotted'||st.state==='triggered')&&t.fx!=='safe'?1+.12*Math.sin(now/250):1; ctx.beginPath(); ctx.arc(x,y,r*pulse+4,0,7); ctx.fillStyle=col+'33'; ctx.fill(); ctx.beginPath(); ctx.arc(x,y,r*pulse,0,7); ctx.fillStyle='rgba(10,12,16,.92)'; ctx.fill(); ctx.strokeStyle=col; ctx.lineWidth=(hov?3:2)/Math.sqrt(cam.s); ctx.stroke(); ctx.font=`${r*1.15}px system-ui`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle='#fff'; ctx.fillText(t.icon,x,y+1); if(cam.s>1.6||hov){ ctx.font=`600 ${11/cam.s}px Manrope`; ctx.fillStyle=col; ctx.textBaseline='top'; ctx.lineWidth=3/cam.s; ctx.strokeStyle='rgba(0,0,0,.8)'; ctx.lineJoin='round'; ctx.strokeText(t.name,x,y+r+5/cam.s); ctx.fillText(t.name,x,y+r+5/cam.s); } ctx.restore(); }); }

/* ---------- ходове от екрана на играчите ---------- */
const CID=Math.random().toString(36).slice(2,9); let PSEQ=0; const PDSEQ={};
const PDRAG={}, MYREQ={}, SEENMV=new Set(), WALKSEEN={}, WALKC={}, TRSEEN={};
const PM_LAB={auto:'🚶 Играчите: свободно',ask:'✋ Играчите: с одобрение',off:'⛔ Играчите: спрени'};
function moveBlock(t){ const c=t.cond||{}; if(pendingFor(t.id)) return 'чака спасително хвърляне'; if(c.stone===2) return 'вкаменен'; if(c.stone) return 'коленичил'; if(c.pit===2) return 'затворен в шахта'; if(c.pit) return 'в шахтата'; if(c.rest) return 'обездвижен'; if(c.grab) return 'погълнат до коленете'; return null; }
function cellOfXY(x,y){ if(M.kind!=='battle') return null; if(M.plates){ const g=plateGeom(M); return [Math.floor((x-g.x0)/g.cw),Math.floor((y-g.y0)/g.ch)]; } const g=MS().gridPx||46; return [Math.floor(x/g),Math.floor(y/g)]; }
function cellCenterCR(c,r){ if(M.plates){ const g=plateGeom(M); return [g.x0+(c+.5)*g.cw,g.y0+(r+.5)*g.ch]; } const g=MS().gridPx||46; return [(c+.5)*g,(r+.5)*g]; }
function plateKeyCR(c,r){ if(!M.plates) return null; const g=plateGeom(M); return (c>=0&&c<g.cols&&r>=0&&r<g.rows)?c+','+r:null; }
function lineCells(a,b){ const out=[]; const dx=b[0]-a[0], dy=b[1]-a[1], n=Math.max(Math.abs(dx),Math.abs(dy)); for(let k=1;k<=n;k++) out.push([Math.round(a[0]+dx*k/n),Math.round(a[1]+dy*k/n)]); return out; }
function tokInCell(c,r,except){ const [x,y]=cellCenterCR(c,r); const h=cellW()*.45; return MS().tokens.find(o=>o!==except&&!(o.cond&&o.cond.pit===2)&&Math.abs(o.x-x)<h&&Math.abs(o.y-y)<h); }
function openPitAt(k){ return !!k&&(MS().hz||[]).some(h=>h.k==='pit'&&h.key===k); }
function playerTokAt(x,y){ const t=tokenAt(x,y); return t&&t.type==='pc'&&!t.hidden?t:null; }
function walkCum(pts){ const cum=[0]; for(let i=1;i<pts.length;i++) cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1])); return {cum,tot:cum[cum.length-1]}; }
function feetLab(path){ if(!path||path.length<2) return null; return ((path.length-1)*(S.scaleFt||5))+' фута'; }
/* Водещият прилага хода: пулчето върви поле по поле; гладна плоча по пътя го спира и се задейства;
   кука block(t,key,c,r) на нивото обявява поле за непроходимо — пулчето спира ПРЕДИ него */
function applyPlayerMove(d){ if(IS_PLAYER||!d||d.map!==M.id) return; const ms=MS(); const t=ms.tokens.find(o=>o.id===d.tok); if(!t||t.type!=='pc') return;
  S.mvDone=(S.mvDone||[]).slice(-40); if(S.mvDone.includes(d.mid)) return; S.mvDone.push(d.mid);
  const blk=moveBlock(t); if(blk){ pushFx('pmsg',t.x,t.y,{txt:`${t.name} не може да се движи (${blk}).`}); save(true); return; }
  let pts=[], rest=[], stopK=null, why=null, whyTxt=null, prevK=null;
  if(M.kind==='battle'&&Array.isArray(d.path)&&d.path.length){
    const c0=cellOfXY(t.x,t.y); let seq=d.path.map(p=>[p[0]|0,p[1]|0]);
    if(seq[0][0]!==c0[0]||seq[0][1]!==c0[1]) seq=[c0].concat(lineCells(c0,seq[0])).concat(seq.slice(1));
    const cont=[seq[0]]; for(let i=1;i<seq.length;i++){ const L=cont[cont.length-1]; const gap=Math.max(Math.abs(seq[i][0]-L[0]),Math.abs(seq[i][1]-L[1])); if(gap>1) lineCells(L,seq[i]).forEach(s=>cont.push(s)); else if(gap===1) cont.push(seq[i]); } seq=cont.slice(0,90);
    const walked=[seq[0]]; prevK=plateKeyCR(seq[0][0],seq[0][1]);
    for(let i=1;i<seq.length;i++){ const [c,r]=seq[i]; const k=plateKeyCR(c,r); const [cx,cy]=cellCenterCR(c,r);
      if(cx<0||cy<0||cx>W||cy>H){ why='edge'; rest=seq.slice(i); break; }
      if(openPitAt(k)){ why='pit'; rest=seq.slice(i); break; }
      const occ=tokInCell(c,r,t); if(occ&&occ.type!=='pc'){ why='blocked'; rest=seq.slice(i); break; }
      { const bl=hook('block',t,k,c,r); if(bl){ why='blocked'; whyTxt=typeof bl==='string'?bl:null; rest=seq.slice(i); break; } }
      walked.push(seq[i]);
      if(k&&!occ&&hook('stopAt',t,k,c,r)){ stopK=k; rest=seq.slice(i+1); break; }
      prevK=k||prevK; }
    while(walked.length>1){ const L=walked[walked.length-1]; if(tokInCell(L[0],L[1],t)){ rest.unshift(walked.pop()); if(stopK&&plateKeyCR(L[0],L[1])===stopK) stopK=null; } else break; }
    pts=walked.map(([c,r])=>cellCenterCR(c,r)); rest=rest.map(([c,r])=>cellCenterCR(c,r));
  } else { const raw=(Array.isArray(d.pts)&&d.pts.length?d.pts:[[d.x,d.y]]).filter(p=>p&&isFinite(p[0])&&isFinite(p[1])); const all=[[t.x,t.y]].concat(raw).map(p=>[Math.max(0,Math.min(W,p[0])),Math.max(0,Math.min(H,p[1]))]); pts=[all[0]]; all.forEach(p=>{ const L=pts[pts.length-1]; if(Math.hypot(p[0]-L[0],p[1]-L[1])>6) pts.push(p); }); if(pts.length>120) pts=pts.filter((p,i)=>i%2===0||i===pts.length-1); }
  const fromK=M.plates?plateAt(M,t.x,t.y):null; const moved=pts.length>1; const fin=pts[pts.length-1];
  const spd=M.kind==='battle'?cellW()/.24:320; const R=v=>Math.round(v*10)/10; const wid='w'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  if(moved){ t.x=fin[0]; t.y=fin[1]; if(t.cond&&fromK!==(M.plates?plateAt(M,t.x,t.y):null)){ delete t.cond.pit; delete t.cond.grab; } }
  t.walk={id:wid,mid:d.mid,pts:moved?pts.map(p=>[R(p[0]),R(p[1])]):[],spd,t0:Date.now()};
  ms.trails=ms.trails||{}; ms.trails[t.id]={id:wid,pts:t.walk.pts,rest:rest.map(p=>[R(p[0]),R(p[1])]),col:t.color,why:why||(stopK?'trap':null)};
  if(moved){ const z=zoneAt(t.x,t.y); if(z) checkZoneEntry(t,z); }
  if(why==='pit') pushFx('pmsg',t.x,t.y,{txt:`${t.name} спира — отпред зее отвор.`}); else if(why==='blocked') pushFx('pmsg',t.x,t.y,{txt:`${t.name} спира — ${whyTxt||'пътят е препречен.'}`});
  if(moved&&d.by&&d.by!==t.id) log(`🚶 <b>${esc(reqWho(d))}</b> мести <b>${esc(t.name)}</b>.`);
  save(true); try{ buildTokens(); buildPReq(); if(M.hooks.panel) buildTraps(); }catch(e){}
  { let len=0; for(let i=1;i<pts.length;i++) len+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]); const tid=t.id, pk=prevK, mid=M.id;
    setTimeout(()=>{ if(M.id!==mid) return; const t2=MS().tokens.find(o=>o.id===tid); if(!t2||!moved) return; const k2=M.plates?plateAt(M,t2.x,t2.y):null; if(stopK&&k2!==stopK) return; hook('arrived',t2,{key:k2,from:pk,by:'player'}); },len/spd*1000+80); } }
function approvePReq(mid){ const q=(S.preq||[]).find(x=>x.mid===mid); S.preq=(S.preq||[]).filter(x=>x.mid!==mid); if(q){ if(q.k){ save(true); hook('playerAct',q); } else applyPlayerMove(q); } else save(true); buildPReq(); }
function rejectPReq(mid){ const q=(S.preq||[]).find(x=>x.mid===mid); S.preq=(S.preq||[]).filter(x=>x.mid!==mid); if(q){ const t=MS().tokens.find(o=>o.id===q.tok); pushFx('pmsg',0,0,{txt:q.k?(hook('reqDenied',q)||'Водещият отказва.'):`Водещият връща хода${t?' на '+t.name:''}.`,to:q.cid||''}); } save(true); buildPReq(); }
function flyToXY(x,y){ const aw=vw-sideW(); const s=Math.max(cam.s,M.kind==='battle'?1.4:2.2); flyTo(aw/2-x*s,vh/2-y*s,s); }
/* кой играч праща молбата (името на героя му или „Гост“) */
function reqWho(q){ const h=PCS.find(p=>p.id===(q&&q.by)); return h?h.name:String((q&&q.byName)||'Гост').slice(0,24); }
function preqHTML(){ const ms=MS(); const qs=(S.preq||[]).filter(q=>q.map===M.id);
  return qs.map(q=>{ if(q.k){ const lab=String(hook('reqLabel',q)||'Играчите искат да направят нещо'), who=esc(reqWho(q)); return `<div class="preq"><span>${lab}${lab.includes(who)?'':` <i class="pq-by">· праща ${who}</i>`}</span><button class="btn sm ok" onclick="approvePReq('${q.mid}')">✓ Нека</button><button class="btn sm danger" onclick="rejectPReq('${q.mid}')">✗ Не</button></div>`; } const t=ms.tokens.find(o=>o.id===q.tok); const n=q.path?Math.max(0,q.path.length-1):0; const other=q.by&&q.by!==q.tok; return `<div class="preq"><span>${other?`<b>${esc(reqWho(q))}</b> мести <b>${t?esc(t.name):'?'}</b>`:`<b>${t?esc(t.name):'?'}</b> иска да мине`}${n?` ${n} ${n===1?'поле':'полета'} (${n*(S.scaleFt||5)} фута)`:''}</span><button class="btn sm" title="Покажи" onclick="flyToXY(${Math.round(q.x)},${Math.round(q.y)})">🎯</button><button class="btn sm ok" onclick="approvePReq('${q.mid}')">✓ Нека мине</button><button class="btn sm danger" onclick="rejectPReq('${q.mid}')">✗ Не</button></div>`; }).join(''); }
/* молбите на играчите стоят горе в средата; докато има прозорец за хвърляне, се нареждат над него — така не се крият едно друго */
function buildPReq(){ const el=document.getElementById('preqDock'); if(!el) return; if(IS_PLAYER){ el.innerHTML=''; return; } if(((MS()||{}).pend||[]).length){ el.innerHTML=''; buildSave(); return; } el.innerHTML=preqHTML(); }
const PO_LAB={own:'👤 Местят: само своето',any:'👥 Местят: всяко'};
function cyclePO(){ if(IS_PLAYER) return; S.pown=(S.pown||'own')==='own'?'any':'own'; save(true); syncTools(); toast(S.pown==='own'?'Всеки играч мести само своя герой.':'Всеки играч с избран герой може да мести всяко пулче на партито.'); }
/* екран без избран герой не мести: покана да каже кой е */
let needT=null; function needMe(){ toast('Избери кой си от „Аз съм…“ горе — тогава местиш героя си.'); const el=document.getElementById('meSel'); if(!el) return; el.classList.add('nudge'); clearTimeout(needT); needT=setTimeout(()=>el.classList.remove('nudge'),2600); }
function cyclePM(){ const o=['auto','ask','off']; S.pmode=o[(o.indexOf(S.pmode||'auto')+1)%3]; save(true); syncTools(); toast((noMoves()?{auto:'Играчите действат свободно от своя екран.',ask:'Действията на играчите чакат твоето одобрение.',off:'Играчите не могат да действат от своя екран.'}:{auto:'Играчите местят пулчетата си свободно.',ask:'Ходовете на играчите чакат твоето одобрение.',off:'Играчите не могат да местят пулчета.'})[S.pmode]); }
/* ---------- Прозорец за спасително хвърляне (Водещ) и лента за екрана на играчите ---------- */
let saveShown=null, saveAt=0;
const tokById=id=>((S&&M&&MS()||{}).tokens||[]).find(o=>o.id===id);
/* нов прозорец не приема клик в първите 400 ms: бърз втори клик не бива да отбележи изхода на следващия герой */
function swGuard(){ return performance.now()-saveAt<400; }
/* числото на щетата: p.dmg от roll(); число в spec.total или p.dmg; или p.n, когато spec.dmg е зар (напр. '3d6') */
function swDmg(p,s){ if(typeof s.total==='number') return {total:s.total,rolls:null}; if(p.dmg&&typeof p.dmg==='object'&&typeof p.dmg.total==='number') return p.dmg; if(typeof p.dmg==='number') return {total:p.dmg,rolls:null}; if(typeof p.n==='number'&&/\dd\d/i.test(String(s.dmg||''))) return {total:p.n,rolls:null}; return null; }
function pendAnchor(p){ const ms=MS(); if(PEND[p.kind]&&PEND[p.kind].anchor) return PEND[p.kind].anchor(p); if(p.kind==='plate'&&M.plates){ const [c,r]=keyCR(p.key); return plateCenter(M,c,r); } const t=ms.tokens.find(o=>o.id===(p.targets[0]||{}).id); return t?[t.x,t.y]:[W/2,H/2]; }
function focusPend(id){ const p=((MS()||{}).pend||[]).find(p=>p.id===id); if(!p) return; const a=pendAnchor(p); flyToXY(a[0],a[1]); }
function buildSave(){ const dock=document.getElementById('saveDock'), ban=document.getElementById('saveBanner'); if(!dock||!ban||!S) return; const ms=MS(); const q=(ms&&ms.pend)||[];
  if(IS_PLAYER){ dock.innerHTML='';
    /* играчите виждат само имената на видимите пулчета; хвърляне само за скрити пулчета не се обявява */
    const vis=q.map(p=>({p,who:p.targets.filter(t=>t.res==null).map(t=>ms.tokens.find(o=>o.id===t.id)).filter(t=>t&&tokShown(t))})).filter(v=>v.who.length);
    if(!vis.length){ ban.classList.remove('show'); return; } const p=vis[0].p, s=pendSpec(p); const me=typeof MEID==='string'?MEID:''; const who=vis[0].who.slice().sort((a,b)=>(a.id===me?0:1)-(b.id===me?0:1));
    ban.style.setProperty('--c',s.col); ban.innerHTML=`<span class="sb-k">${pendKw(s)}</span><b>${s.ab}</b><span class="sb-n">${who.map(t=>t.id===me?`<em>${esc(t.name)}</em>`:esc(t.name)).join(' · ')}</span>${vis.length>1?`<span class="sb-more">и още ${vis.length-1} ${vis.length===2?'хвърляне':'хвърляния'}</span>`:''}`; ban.classList.add('show'); return; }
  ban.classList.remove('show'); const pq=document.getElementById('preqDock');
  if(!q.length){ dock.innerHTML=''; saveShown=null; if(pq) pq.innerHTML=preqHTML(); return; }
  if(pq) pq.innerHTML='';
  const p=q[0], s=pendSpec(p); const fresh=saveShown!==p.id;
  if(fresh){ saveShown=p.id; saveAt=performance.now(); }
  let kick='Спасително хвърляне'; if(p.kind==='plate'){ const [c,r]=keyCR(p.key); const by=p.by&&ms.tokens.find(t=>t.id===p.by); kick=`Гладна плоча ${c+1}/${r+1}`+(p.o.obj?' · хвърлен предмет':p.chain?' · верижна реакция':by?' · стъпи '+esc(by.name):''); } else if(p.kind==='trap') kick='Капан · задействан'; else if(PEND[p.kind]) kick=PEND[p.kind].kick?PEND[p.kind].kick(p):pendKw(s); else kick='Рунд '+(ms.round||0);
  const D=swDmg(p,s); const dmg=D?D.total:0; const dx=(s.dmg&&/\d/.test(String(s.dmg)))?String(s.dmg):'';
  const sd=D?`<div class="sw-dmg">Щета при провал <b>${dmg}</b>${dx||s.dt?` <span>(${dx}${s.dt?(dx?' ':'')+s.dt:''}${D.rolls?': '+D.rolls.join('+'):''})</span>`:''}${s.half?` · при успех <b>${Math.floor(dmg/2)}</b>`:''}</div>`:'';
  const n=p.targets.length, multi=n>1, left=p.targets.filter(t=>t.res==null).length;
  const rows=p.targets.map(tg=>{ const t=ms.tokens.find(o=>o.id===tg.id); return `<div class="sw-row"><div class="tokdot" style="background:${t?t.color:'#888'}">${t?esc(t.ini):'?'}</div><div class="sw-tn">${esc(tg.name)}${t&&t.hidden?'<i class="sw-hid">скрит</i>':''}</div><button class="sw-b fail ${tg.res===0?'on':''}" onclick="swGuard()||resolveT('${p.id}','${tg.id}',false)">✗ Провал</button><button class="sw-b ok ${tg.res===1?'on':''}" onclick="swGuard()||resolveT('${p.id}','${tg.id}',true)">✓ Успех</button></div>`; }).join('');
  const next=q.slice(1).map(x=>{ const z=pendSpec(x); return `${z.icon} ${esc(z.name)} (${x.targets.filter(t=>t.res==null).length})`; });
  const t0=ms.tokens.find(o=>o.id===(p.targets[0]||{}).id); const oldRows=dock.querySelector('.sw-rows'), sc=(!fresh&&oldRows)?oldRows.scrollTop:0; const pr=preqHTML();
  dock.innerHTML=`${pr?`<div class="sw-preq">${pr}</div>`:''}<div class="savewin ${fresh?'in':''} ${n>5?'many':''}" style="--c:${s.col}">
    <div class="sw-head"><div class="sw-ic">${s.icon}</div><div style="min-width:0"><div class="sw-kick">${kick}</div><div class="sw-name">${esc(s.name)}</div></div><div class="sw-x"><button class="btn sm" title="Покажи на картата" onclick="focusPend('${p.id}')">🎯</button><button class="btn sm" title="Отмени — нищо не се случва" onclick="swGuard()||dismissPend('${p.id}')">✕</button></div></div>
    <div class="sw-dc"><span>${pendKw(s)}</span><b>${s.ab}</b><i><small>DC</small>${s.dc}</i></div>${sd}
    ${multi?`<div class="sw-all"><span>${left?`Остават ${left} от ${n}`:'Всички са отбелязани'}</span><button class="btn sm danger" onclick="swGuard()||resolveAll('${p.id}',false)">останалите ✗</button><button class="btn sm ok" onclick="swGuard()||resolveAll('${p.id}',true)">останалите ✓</button></div>`:''}
    <div class="sw-eff">${s.eff||''}</div><div class="sw-rows">${rows}</div>
    <div class="sw-foot"><span style="flex:1">${multi?'Анимацията тръгва, щом всички са отбелязани.':(t0&&t0.type==='npc'?'Хвърляш ти — отбележи изхода.':'Играчът хвърля — отбележи изхода.')}</span></div>${next.length?`<div class="sw-next" title="${next.join(' · ')}">Следват още ${next.length}: ${next.join(' · ')}</div>`:''}</div>`;
  { const nw=dock.querySelector('.sw-rows'); if(nw&&sc) nw.scrollTop=sc; }
  if(fresh) placeSave(p); else clampSave(); }
/* прозорецът застава там, където не закрива плочата и засегнатите пулчета, и винаги се събира на екрана */
function placeSave(p){ const dock=document.getElementById('saveDock'); if(!dock.querySelector('.savewin')) return; const aw=vw-sideW(); const w=Math.max(280,Math.min(440,aw-24)); dock.style.width=w+'px'; const h=dock.offsetHeight||320; const ms=MS();
  const pts=[pendAnchor(p)].concat(p.targets.map(tg=>{ const t=ms.tokens.find(o=>o.id===tg.id); return t?[t.x,t.y]:null; }).filter(Boolean)).map(([x,y])=>[cam.x+x*cam.s,cam.y+y*cam.s]);
  const cands=[[(aw-w)/2,62],[(aw-w)/2,vh-h-vh*.04],[14,Math.max(62,(vh-h)/2)],[aw-w-14,Math.max(62,(vh-h)/2)]]; let best=cands[0],bs=-1;
  cands.forEach(c=>{ let d=170; pts.forEach(([px,py])=>{ const dx=Math.max(c[0]-px,0,px-(c[0]+w)), dy=Math.max(c[1]-py,0,py-(c[1]+h)); d=Math.min(d,Math.hypot(dx,dy)); }); if(d>bs+1){ bs=d; best=c; } });
  dock.style.left=Math.max(8,best[0])+'px'; dock.style.top=Math.max(56,Math.min(best[1],vh-h-8))+'px'; }
function clampSave(){ const dock=document.getElementById('saveDock'); if(!dock.firstElementChild) return; const h=dock.offsetHeight, top=parseFloat(dock.style.top)||62; if(top+h>vh-8) dock.style.top=Math.max(56,vh-h-8)+'px'; }
/* --- рисуване: живо влачене, чакащи ходове, стъпки --- */
function hexA(hex,a){ let h=String(hex||'#d8c08a').replace('#',''); if(h.length===3) h=h.split('').map(x=>x+x).join(''); const n=parseInt(h,16)||0; return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`; }
function drawCellPath(cells,col,a,gx,gy){ if(!cells||!cells.length) return; const cw=cellW(); const ch=M.plates?plateGeom(M).ch:cw; ctx.save();
  cells.forEach(([c,r],i)=>{ if(i===0) return; const [x,y]=cellCenterCR(c,r); ctx.fillStyle=hexA(col,a*.17); ctx.strokeStyle=hexA(col,a*.6); ctx.lineWidth=1.6/cam.s; ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(x-cw*.44,y-ch*.44,cw*.88,ch*.88,cw*.14); else ctx.rect(x-cw*.44,y-ch*.44,cw*.88,ch*.88); ctx.fill(); ctx.stroke(); });
  ctx.strokeStyle=hexA(col,a*.95); ctx.lineWidth=Math.max(2/cam.s,cw*.065); ctx.lineCap='round'; ctx.lineJoin='round'; ctx.setLineDash([cw*.16,cw*.13]); ctx.beginPath(); cells.forEach(([c,r],i)=>{ const [x,y]=cellCenterCR(c,r); if(i) ctx.lineTo(x,y); else ctx.moveTo(x,y); }); if(gx!=null) ctx.lineTo(gx,gy); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }
function drawFreePath(pts,col,a,gx,gy){ if(!pts||!pts.length) return; ctx.save(); ctx.strokeStyle=hexA(col,a*.95); ctx.lineWidth=3/cam.s; ctx.lineCap='round'; ctx.lineJoin='round'; ctx.setLineDash([9/cam.s,7/cam.s]); ctx.beginPath(); pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); if(gx!=null) ctx.lineTo(gx,gy); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }
function drawGhostTok(t,x,y,a,label,pend){ const r=tokR0(); ctx.save(); ctx.globalAlpha=a; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fillStyle=t.color; ctx.fill(); ctx.lineWidth=2.5/Math.sqrt(cam.s); ctx.strokeStyle='rgba(255,255,255,.95)'; if(pend){ ctx.setLineDash([5/cam.s,4/cam.s]); ctx.lineDashOffset=-performance.now()/50/cam.s; } ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle='#0b0d11'; ctx.font=`800 ${r*.78}px Manrope`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(t.ini,x,y+1); ctx.globalAlpha=1;
  if(label){ ctx.font=`700 ${12/cam.s}px Manrope`; ctx.textBaseline='bottom'; ctx.lineWidth=3/cam.s; ctx.strokeStyle='rgba(0,0,0,.85)'; ctx.lineJoin='round'; ctx.strokeText(label,x,y-r-4/cam.s); ctx.fillStyle='#f3e7c9'; ctx.fillText(label,x,y-r-4/cam.s); } ctx.restore(); }
function drawFootprints(pts,col,a){ if(!pts||pts.length<2||a<=0) return; const cw=cellW(); const step=cw*.34; ctx.save(); ctx.fillStyle=hexA(col,.95); let side=1, carry=step*.6; const n=pts.length-1;
  for(let i=1;i<pts.length;i++){ const [x0,y0]=pts[i-1],[x1,y1]=pts[i]; const L=Math.hypot(x1-x0,y1-y0); if(L<1) continue; const ux=(x1-x0)/L, uy=(y1-y0)/L, ang=Math.atan2(uy,ux); let s=carry;
    while(s<L){ const px=x0+ux*s-uy*side*cw*.085, py=y0+uy*s+ux*side*cw*.085; const f=(i-1+s/L)/n; ctx.globalAlpha=a*(.3+.7*f); ctx.save(); ctx.translate(px,py); ctx.rotate(ang); ctx.beginPath(); ctx.ellipse(cw*.035,0,cw*.075,cw*.04,0,0,7); ctx.fill(); ctx.beginPath(); ctx.ellipse(-cw*.07,0,cw*.034,cw*.031,0,0,7); ctx.fill(); ctx.restore(); side=-side; s+=step; }
    carry=s-L; } ctx.restore(); }
function drawRest(from,rest,col,a){ if(!rest||!rest.length||!from) return; const cw=cellW(); ctx.save(); ctx.globalAlpha=a*.55; ctx.strokeStyle=hexA(col,1); ctx.lineWidth=Math.max(1.5/cam.s,cw*.04); ctx.setLineDash([cw*.1,cw*.12]); ctx.beginPath(); ctx.moveTo(from[0],from[1]); rest.forEach(p=>ctx.lineTo(p[0],p[1])); ctx.stroke(); ctx.setLineDash([]); const e=rest[rest.length-1]; ctx.beginPath(); ctx.arc(e[0],e[1],cw*.24,0,7); ctx.stroke(); ctx.restore(); }
function drawMoves(layer,now){ const ms=MS(); const pn=performance.now();
  if(layer==='under'){ const trs=ms.trails||{}; for(const id in trs){ const tr=trs[id]; if(!tr||!tr.id) continue; { const tk=ms.tokens.find(o=>o.id===id); if(!tk||tk.hidden) continue; } let sn=TRSEEN[tr.id]; if(sn==null) sn=TRSEEN[tr.id]=pn; const age=(pn-sn)/1000; if(age>20) continue; const a=Math.min(1,(20-age)/6); drawFootprints(tr.pts,tr.col,a*.85); if(tr.rest&&tr.rest.length&&tr.pts&&tr.pts.length) drawRest(tr.pts[tr.pts.length-1],tr.rest,tr.col,a); } }
  (S.preq||[]).forEach(q=>{ if(q.map!==M.id) return; const t=ms.tokens.find(o=>o.id===q.tok); if(!t) return; if(layer==='under'){ if(q.path) drawCellPath(q.path,t.color,.85); else drawFreePath([[t.x,t.y]].concat(q.pts||[]),t.color,.85); } else drawGhostTok(t,q.x,q.y,.62,IS_PLAYER?'чака Водещия':(feetLab(q.path)||'иска да мине'),true); });
  for(const id in MYREQ){ const q=MYREQ[id]; const t=ms.tokens.find(o=>o.id===id); const inPre=(S.preq||[]).some(x=>x.mid===q.mid); if(!t||(t.walk&&t.walk.mid===q.mid)||(q.wait&&!inPre)||q.map!==M.id){ delete MYREQ[id]; continue; } if(inPre){ q.wait=1; continue; } if(pn-q.at>4500){ delete MYREQ[id]; toast('Ходът не стигна до Водещия — опитайте пак.'); continue; } if(layer==='under'){ if(q.path) drawCellPath(q.path,t.color,.75); else drawFreePath(q.pts||[],t.color,.75); } else drawGhostTok(t,q.x,q.y,.55,'…',true); }
  for(const id in PDRAG){ const d=PDRAG[id]; if(pn-d.at>1600||d.map!==M.id){ delete PDRAG[id]; continue; } const t=ms.tokens.find(o=>o.id===d.tok); if(!t) continue; if(layer==='under'){ if(d.path) drawCellPath(d.path,t.color,.9,d.x,d.y); else drawFreePath(d.pts||[],t.color,.9,d.x,d.y); } else drawGhostTok(t,d.x,d.y,.72,feetLab(d.path),false); }
  if(drag&&drag.k==='ptok'){ const t=drag.t; if(layer==='under'){ if(drag.path) drawCellPath(drag.path,t.color,1,drag.gx,drag.gy); else drawFreePath(drag.pts,t.color,1,drag.gx,drag.gy); } else drawGhostTok(t,drag.gx,drag.gy,.85,feetLab(drag.path),false); } }
function endPDrag(){ const d0=drag; if(!d0) return; pSend('drag',{tok:d0.t.id,map:M.id,end:1,seq:++PSEQ}); if(!d0.moved) return; const pathOK=d0.path?d0.path.length>1:Math.hypot(d0.gx-d0.t.x,d0.gy-d0.t.y)>8; if(!pathOK) return;
  const d={mid:CID+'-'+Date.now().toString(36),tok:d0.t.id,map:M.id,path:d0.path,pts:d0.path?null:d0.pts.concat([[d0.gx,d0.gy]]),x:d0.path?cellCenterCR(...d0.path[d0.path.length-1])[0]:d0.gx,y:d0.path?cellCenterCR(...d0.path[d0.path.length-1])[1]:d0.gy,ts:Date.now(),by:MEID||'',byName:ME().name,cid:CID};
  MYREQ[d.tok]=Object.assign({},d,{at:performance.now()}); pSend('move',d); }
/* ---------- Състояния: един символ + цвят + дума за всяко; едни и същи на картата, в легендата и в панела ---------- */
/* Официалните състояния са по правилата от 2024 (Rules Glossary / SRD 5.2): Prone, Restrained, Poisoned, Petrified.
   „Погълнат“, „В шахтата“, „Затворен“ и „Коленичил“ са състояния на тази карта — описани чрез официалните (IMPL). */
const COND={
 prone:{name:'Повален',en:'Prone',lab:'Повален',short:'ПОВАЛЕН',eff:'затруднени атаки · става за ½ скорост',rule:'Може само да пълзи или да стане за половината от скоростта си. Атаките му са със затруднение (Disadvantage). Атаките срещу него са с предимство (Advantage) от до 5 фута, иначе — със затруднение.'},
 rest:{name:'Обездвижен',en:'Restrained',lab:'Обездвижен',short:'ОБЕЗДВИЖЕН',eff:'скорост 0 · затруднени атаки и Ловкост',rule:'Скорост 0. Атаките срещу него са с предимство, а неговите — със затруднение. Затруднение на спасителните хвърляния с Ловкост.'},
 poison:{name:'Отровен',en:'Poisoned',lab:'Отровен',short:'ОТРОВЕН',eff:'затруднени атаки и проверки',rule:'Затруднение (Disadvantage) на атаките и на проверките на характеристики. От газа на Оригването: губи и действието си; Издръжливост DC 14 в края на хода.'},
 grab:{name:'Погълнат до коленете',lab:'Погълнат',short:'ПОГЪЛНАТ',eff:'Обездвижен · 1d6 киселина на ход',rule:'Обездвижен (Restrained) и 1d6 киселина на ход. Сила DC 15, за да се измъкне.'},
 pit:{name:'В шахтата',lab:'В шахтата',short:'В ШАХТАТА',col:'#d9a273',eff:'Повален · затваря се след 2 рунда',rule:'Паднал на 20 фута — Повален (Prone). Плочата се затваря след 2 рунда.'},
 sealed:{name:'Затворен в шахтата',lab:'Затворен',short:'ЗАТВОРЕН',eff:'мрак · 1d6 киселина на рунд',rule:'Под затворената плоча: пълен мрак, 1d6 киселина на рунд. Сила DC 18 отвътре или 25 щета по плочата (КБ 17) отвън.'},
 kneel:{name:'Коленичил',lab:'Коленичил',short:'КОЛЕНИЧИЛ',eff:'Повален + Обездвижен · Изд. 14',rule:'Повален (Prone) и Обездвижен (Restrained). Следващия рунд: Издръжливост DC 14 или Вкаменен (Petrified).'},
 stone:{name:'Вкаменен',en:'Petrified',lab:'Вкаменен',short:'ВКАМЕНЕН',eff:'недееспособен · скорост 0',rule:'Недееспособен (Incapacitated): без действия, бонус действия и реакции. Скорост 0. Атаките срещу него са с предимство. Автоматичен провал на спасителните със Сила и Ловкост. Устойчивост на всички щети; имунитет към Отровен.'}
};
Object.assign(COND.prone,{col:'#f0b24a'}); Object.assign(COND.rest,{col:'#8fb4ff'}); Object.assign(COND.poison,{col:'#a6d94a'}); Object.assign(COND.grab,{col:'#ff6b5e'}); Object.assign(COND.sealed,{col:'#ff6b5e'}); Object.assign(COND.kneel,{col:'#8fe8b8'}); Object.assign(COND.stone,{col:'#cfd4da'});
/* играчите не виждат числата за спасяване (DC): за тях текстовете са без тях */
Object.assign(COND.poison,{ruleP:'Затруднение (Disadvantage) на атаките и на проверките на характеристики. От газа на Оригването: губи и действието си; ново спасително хвърляне в края на хода.'}); Object.assign(COND.grab,{ruleP:'Обездвижен (Restrained) и 1d6 киселина на ход. Проверка със Сила, за да се измъкне.'}); Object.assign(COND.sealed,{ruleP:'Под затворената плоча: пълен мрак, 1d6 киселина на рунд. Излиза се със Сила отвътре или като плочата бъде разбита отвън.'}); Object.assign(COND.kneel,{effP:'Повален + Обездвижен',ruleP:'Повален (Prone) и Обездвижен (Restrained). Следващия рунд: спасително хвърляне с Издръжливост или Вкаменен (Petrified).'});
const cEff=C=>(IS_PLAYER&&C.effP)||C.eff, cRule=C=>(IS_PLAYER&&C.ruleP)||C.rule;
const IMPL={kneel:['prone','rest'],grab:['rest'],pit:['prone']};
function condTitle(k){ const C=COND[k]; return `<b style="color:${C.col}">${C.name}${C.en?` <em>${C.en}</em>`:''}</b>`; }
/* за легендата и подсказката: състоянията + официалните, които те включват */
function condExpand(list){ const out=[]; list.forEach(k=>{ if(!out.includes(k)) out.push(k); (IMPL[k]||[]).forEach(j=>{ if(!out.includes(j)) out.push(j); }); }); return out; }
/* символите са в поле 24×24: f — запълнен контур, s — линия */
const CI={
 prone:{f:'M3 13.5a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0zM10 11.7h10.3a1.8 1.8 0 0 1 0 3.6H10a1.8 1.8 0 0 1 0-3.6zM2 18.6h20v1.7H2zM11.1 2h1.8v3.6h2.3L12 9.2 8.8 5.6h2.3z'},
 rest:{f:'M2.8 12a5.4 5.4 0 1 0 10.8 0a5.4 5.4 0 1 0-10.8 0zM5.4 12a2.8 2.8 0 1 0 5.6 0a2.8 2.8 0 1 0-5.6 0zM10.4 12a5.4 5.4 0 1 0 10.8 0a5.4 5.4 0 1 0-10.8 0zM13 12a2.8 2.8 0 1 0 5.6 0a2.8 2.8 0 1 0-5.6 0z'},
 poison:{f:'M12 2.6a7.2 7.2 0 0 0-7.2 7.2c0 2.7 1.4 4.8 3.6 6V19a1.6 1.6 0 0 0 1.6 1.6h4A1.6 1.6 0 0 0 15.6 19v-3.2c2.2-1.2 3.6-3.3 3.6-6A7.2 7.2 0 0 0 12 2.6zM7 10.3a2.1 2.1 0 1 0 4.2 0a2.1 2.1 0 1 0-4.2 0zM12.8 10.3a2.1 2.1 0 1 0 4.2 0a2.1 2.1 0 1 0-4.2 0zM12 13.1l-1.1 2h2.2zM10.4 17.6h1v3h-1zM12.6 17.6h1v3h-1z'},
 grab:{f:'M2.5 4h19v3.6L19.1 12l-2.4-4.4L14.4 12 12 7.6 9.6 12 7.3 7.6 4.9 12 2.5 7.6zM2.5 20h19v-2.4L19.1 13.2l-2.4 4.4-2.3-4.4L12 17.6l-2.4-4.4-2.3 4.4-2.4-4.4-2.4 4.4z'},
 pit:{f:'M2.5 17.2a9.5 4.3 0 1 0 19 0a9.5 4.3 0 1 0-19 0zM11 1.8h2v5.6h2.8L12 12 8.2 7.4H11z'},
 sealed:{f:'M2.5 6.5h19v3.4h-19zM4.5 11.4h15v9.1h-15zM10.9 13.4h2.2v5h-2.2z'},
 kneel:{f:'M10.2 4.8a2.7 2.7 0 1 0 5.4 0a2.7 2.7 0 1 0-5.4 0z',s:'M12.9 9.2v6.2L7.6 20h10.6M12.9 11l-4.6 1.4V9.2'},
 stone:{f:'M12 2.2c-3.4 0-5.7 2.7-5.7 6.4 0 2 .5 3.7 1.1 5.2L5.8 17h12.4l-1.6-3.2c.6-1.5 1.1-3.2 1.1-5.2 0-3.7-2.3-6.4-5.7-6.4zM9.5 9.1a2.5 3 0 1 0 5 0a2.5 3 0 1 0-5 0zM4 18.3h16v3.5H4z'}
};
function condList(cd){ cd=cd||{}; const out=[]; if(cd.stone===2) out.push('stone'); else if(cd.stone===1) out.push('kneel'); if(cd.pit===2) out.push('sealed'); else if(cd.pit) out.push('pit'); if(cd.grab) out.push('grab'); if(cd.poison) out.push('poison'); if(cd.rest&&!cd.stone&&!cd.grab) out.push('rest'); if(cd.prone&&!cd.stone&&!cd.pit) out.push('prone'); return out; }
function condIcon(k,cx,cy,r,col){ const I=CI[k]; if(!I) return; const P=I._p||(I._p={f:I.f?new Path2D(I.f):null,s:I.s?new Path2D(I.s):null}); ctx.save(); ctx.translate(cx,cy); ctx.scale(r/12,r/12); ctx.translate(-12,-12); if(P.f){ ctx.fillStyle=col; ctx.fill(P.f,'evenodd'); } if(P.s){ ctx.strokeStyle=col; ctx.lineWidth=2.4; ctx.lineCap='round'; ctx.lineJoin='round'; ctx.stroke(P.s); } ctx.restore(); }
function condSvg(k,size){ const I=CI[k], c=COND[k].col; return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" style="flex:none">${I.f?`<path d="${I.f}" fill="${c}" fill-rule="evenodd"/>`:''}${I.s?`<path d="${I.s}" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`:''}</svg>`; }
/* върху картата: етикетите се събират и се рисуват най-отгоре, без да се застъпват.
   Много близо — символ, дума и кратко „какво ми пречи“; по-далеч — символ и дума; общ план — само символът (думите са в легендата). */
const CHQ=[];
function drawConds(t,X,Y,r0,cd,headY){ const L=condList(cd); if(!L.length) return; CHQ.push({t,X,top:headY!=null?headY:Y-r0*.55,L,r0,al:ctx.globalAlpha}); }
function flushConds(){ if(!CHQ.length) return; const scr=cellW()*cam.s;
  if(scr<56){ CHQ.forEach(q=>{ const rr=Math.max(q.r0*.36,8/cam.s); const n=q.L.length; ctx.save(); ctx.globalAlpha=q.al; q.L.forEach((k,i)=>{ const C=COND[k]; const bx=q.X+(i-(n-1)/2)*rr*2.15, by=q.top-rr*.5; ctx.beginPath(); ctx.arc(bx,by,rr,0,7); ctx.fillStyle='rgba(9,10,13,.94)'; ctx.fill(); ctx.lineWidth=Math.max(1/cam.s,rr*.16); ctx.strokeStyle=C.col; ctx.stroke(); condIcon(k,bx,by,rr*.66,C.col); }); ctx.restore(); }); CHQ.length=0; return; }
  const eff=scr>=78; const r0=CHQ[0].r0; const fs=Math.min(Math.max(r0*.36,10.5/cam.s),14/cam.s), fe=fs*.84; const h=eff?fs*2.95:fs*1.8, ic=eff?fs*2.35:fs*1.85, gap=fs*.28, pad=fs*.8; const fN=`800 ${fs}px Manrope,system-ui,sans-serif`, fE=`600 ${fe}px Manrope,system-ui,sans-serif`; const placed=[];
  CHQ.sort((a,b)=>b.top-a.top);
  CHQ.forEach(q=>{ const rows=q.L.map(k=>{ const C=COND[k]; ctx.font=fN; let tw=ctx.measureText(C.short).width; if(eff){ ctx.font=fE; tw=Math.max(tw,ctx.measureText(cEff(C)).width); } return {k,C,w:ic+tw+pad}; });
    const bw=Math.max(...rows.map(r=>r.w)), bh=rows.length*(h+gap)-gap; const x0=q.X-bw/2; let y1=q.top-gap, n=0; const hit=()=>placed.some(p=>x0<p.x+p.w+gap&&x0+bw+gap>p.x&&(y1-bh)<p.y+p.h+gap&&y1+gap>p.y); while(hit()&&n++<14) y1-=(h+gap)*.5; placed.push({x:x0,y:y1-bh,w:bw,h:bh});
    ctx.save(); ctx.globalAlpha=q.al; ctx.textBaseline='middle'; ctx.textAlign='left';
    if(y1<q.top-gap-1){ ctx.strokeStyle=q.t.color||'#fff'; ctx.lineWidth=Math.max(1.4/cam.s,fs*.12); ctx.beginPath(); ctx.moveTo(q.X,q.top); ctx.lineTo(q.X,y1); ctx.stroke(); ctx.beginPath(); ctx.arc(q.X,q.top,fs*.22,0,7); ctx.fillStyle=q.t.color||'#fff'; ctx.fill(); }
    rows.forEach((r,i)=>{ const x=q.X-r.w/2, y=y1-(i+1)*(h+gap)+gap; roundRectPath(x,y,r.w,h,eff?h*.3:h/2); ctx.fillStyle='rgba(9,10,13,.93)'; ctx.fill(); ctx.lineWidth=Math.max(1/cam.s,fs*.11); ctx.strokeStyle=r.C.col; ctx.stroke(); condIcon(r.k,x+ic*.5,y+h/2,eff?fs*.92:fs*.65,r.C.col);
      if(eff){ ctx.font=fN; ctx.fillStyle='#f3efe6'; ctx.fillText(r.C.short,x+ic,y+h*.33); ctx.font=fE; ctx.fillStyle=r.C.col; ctx.fillText(cEff(r.C),x+ic,y+h*.71); } else { ctx.font=fN; ctx.fillStyle='#f3efe6'; ctx.fillText(r.C.short,x+ic,y+h/2+fs*.05); } });
    ctx.restore(); });
  CHQ.length=0; }
/* легенда: само състоянията, които в момента ги има на картата — за Водещия и за играчите */
let condSig=null, condOpen=null;
function condToggle(){ condOpen=!condOpen; condSig=null; syncCondLegend(); }
function syncCondLegend(){ const el=document.getElementById('condLegend'); if(!el||!S) return; const ms=MS(); const set=[]; (M.kind==='hub'?[]:(ms.tokens||[])).forEach(t=>{ if(!tokShown(t)) return; condList(t.cond).forEach(k=>{ if(!set.includes(k)) set.push(k); }); }); const full=condExpand(set); const order=Object.keys(COND).filter(k=>full.includes(k));
  if(condOpen==null) condOpen=!(innerWidth<760||innerHeight<520); /* на телефон е свита, докато играчът не я отвори */
  const sig=order.join(',')+'|'+(condOpen?1:0); if(sig===condSig) return; condSig=sig; if(!order.length){ el.classList.remove('show'); el.innerHTML=''; return; }
  /* играчите виждат и правилото; при Водещия е сбито — пълният текст излиза при посочване на пулчето */
  el.classList.toggle('mini',!IS_PLAYER); el.classList.toggle('shut',IS_PLAYER&&!condOpen);
  el.innerHTML=IS_PLAYER?`<button class="cl-h" onclick="condToggle()" title="${condOpen?'Скрий обясненията':'Покажи обясненията'}"><span>Състояния</span>${condOpen?'':order.map(k=>condSvg(k,16)).join('')}<i>${condOpen?'▾ скрий':'▸'}</i></button>`+(condOpen?order.map(k=>`<div class="cl-row">${condSvg(k,20)}<div>${condTitle(k)}<span>${cRule(COND[k])}</span></div></div>`).join(''):''):order.map(k=>`<div class="cl-m" title="${COND[k].rule}">${condSvg(k,15)}${condTitle(k)}<i>${COND[k].eff}</i></div>`).join(''); el.classList.add('show'); }
function showTokTip(tk,cx,cy){ const L=tk?condList(tk.cond):[]; if(!tk||!L.length){ hideTip(); return; } tipFor={k:'tok',id:tk.id,map:M.id}; tip.innerHTML=`<b>${esc(tk.name)}</b>`+condExpand(L).map(k=>`<div class="cl-row">${condSvg(k,18)}<div>${condTitle(k)}<span>${cRule(COND[k])}</span></div></div>`).join(''); tip.style.display='block'; const r=tip.getBoundingClientRect(); tip.style.left=Math.min(cx+16,vw-r.width-10)+'px'; tip.style.top=Math.min(cy+16,vh-r.height-10)+'px'; }
/* ---------- Билборд пулчета: изрязана 2D фигура, изправена върху подставка (като хартиена миниатюра) ----------
   Нов герой = един ред тук + картинка с прозрачен фон в assets/. ax, ay: къде са стъпалата в картинката (0–1); hm: ръст в метри; sc: увеличение спрямо 3D миниатюрите (по подразбиране 1.25); b: размер на подставката (1 = обичайната, по-малко за дребни герои). */
const BBS={ pc7:{src:'assets/nikstra.webp',ax:.49,ay:.99,hm:1.8}, pc4:{src:'assets/galandel.webp',ax:.5,ay:.995,hm:1.85}, pc1:{src:'assets/archibald.webp',ax:.47,ay:.985,hm:.9,b:.78}, pc3:{src:'assets/bohemont.webp',ax:.51,ay:.975,hm:1.8}, pc6:{src:'assets/muradin.webp',ax:.463,ay:.985,hm:1.4}, pc5:{src:'assets/lia.webp',ax:.5,ay:.99,hm:1.8}, pc2:{src:'assets/bartron.webp',ax:.475,ay:.99,hm:1.8} };
const BBI={}, BBF={}, BBQ=[], BBO=[];
/* намалените копия на фигурата; на всяко се помни един непрозрачен пиксел — изчезне ли, копията се правят наново (bbWatch) */
function bbBuild(e,im){ let w=im.naturalWidth,h=im.naturalHeight; if(!w||!h) throw new Error('празна картинка'); e.ar=w/h; const mips=[{c:im,w,h}]; let src=im; while(h>90){ w=Math.max(1,Math.round(w/2)); h=Math.max(1,Math.round(h/2)); const c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d',{willReadFrequently:true}); /* копието живее в обикновената памет: не изчезва с графичната и се чете евтино */ g.imageSmoothingQuality='high'; g.drawImage(src,0,0,w,h); mips.push({c,w,h}); src=c; }
  try{ const m=mips[mips.length-1]; if(m.c.getContext){ const d=m.c.getContext('2d').getImageData(0,0,m.w,m.h).data; let bi=-1,ba=0; for(let i=3;i<d.length;i+=4){ if(d[i]>ba){ ba=d[i]; bi=(i-3)/4; } } if(ba>60){ const fx=(bi%m.w+.5)/m.w, fy=(Math.floor(bi/m.w)+.5)/m.h; mips.forEach(q=>{ if(!q.c.getContext) return; q.px=Math.min(q.w-1,Math.floor(fx*q.w)); q.py=Math.min(q.h-1,Math.floor(fy*q.h)); q.a0=q.c.getContext('2d').getImageData(q.px,q.py,1,1).data[3]; }); } } }catch(x){}
  e.mips=mips; e.ok=true; e.err=0; }
function bbLoad(id,e){ e.tries=(e.tries||0)+1; e.err=0; const im=new Image(); e.im=im; im.onload=()=>{ try{ bbBuild(e,im); }catch(x){ console.warn('bb',x); e.ok=false; e.err=Date.now(); } }; im.onerror=()=>{ e.ok=false; e.err=Date.now(); console.warn('bb: липсва',e.d.src); }; im.src=e.d.src+(e.tries>1?(e.d.src.includes('?')?'&':'?')+'r='+e.tries:''); }
function bbGet(t){ const d=BBS[t.id]; if(!d) return null; let e=BBI[t.id]; if(!e){ e=BBI[t.id]={d,ok:false,mips:[],ar:2/3,tries:0}; bbLoad(t.id,e); } return e.ok?e:null; }
function bbLost(e){ for(const m of e.mips){ if(!m.c.getContext) continue; try{ if(m.c.width!==m.w||m.c.height!==m.h) return true; const g=m.c.getContext('2d'); if(g.isContextLost&&g.isContextLost()) return true; if(m.a0>60&&g.getImageData(m.px,m.py,1,1).data[3]===0) return true; }catch(x){ return true; } } return false; }
/* вика се на всеки няколко секунди, при връщане към раздела и след загубен графичен контекст; force=true прави всичко наново */
function bbWatch(force){ let n=0; for(const id in BBI){ const e=BBI[id]; if(!e.ok){ if(e.err&&Date.now()-e.err>4000&&e.tries<6) bbLoad(id,e); continue; } if(force||bbLost(e)){ n++; try{ bbBuild(e,e.im); }catch(x){ e.ok=false; bbLoad(id,e); } } } if(n){ BBC.width=BBC.height=1; } return n; }
setInterval(()=>bbWatch(false),5000);
document.addEventListener('visibilitychange',()=>{ if(!document.hidden) setTimeout(()=>bbWatch(false),300); });
function isBB(t){ return !!(use3D&&t&&BBS[t.id]&&bbGet(t)); }
function bbK(){ return (window.MINI3D&&MINI3D.K)||.85; }
function bbH(t){ const d=t&&BBS[t.id]; return cellW()/1.524*((d&&d.hm)||1.8)*bbK()*((d&&d.sc)||1.25)*(M.kind==='hub'?1.45:1); }
/* светлината на сцената върху фигурата: същите огньове и проблясъци като в светлинната карта */
function lightAt(x,y,now){ if(!useLight||M.kind!=='battle') return null; let [r,g,b]=M.amb||[140,136,164]; const cw=cellW(); const ms=MS();
  const add=(lx,ly,rad,col,I)=>{ const d=Math.hypot(lx-x,ly-y)/rad; if(d>=1||I<=0) return; const f=Math.min(1,I)*(d<.35?1-d/.35*.45:.55*(1-(d-.35)/.65)); const c=col.split(','); r+=c[0]*f; g+=c[1]*f; b+=c[2]*f; };
  const dark=new Set((ms.hz||[]).filter(h=>h.k==='dark').map(h=>h.bi));
  (M.lights||[]).forEach(([lx,ly],i)=>{ if(dark.has(i)) return; const p=(.88+.08*Math.sin(now/120+i*1.7)+.05*Math.sin(now/37+i))*bowlF(i); add(lx*W,ly*H,cw*5.6,'255,170,92',.6*p); add(lx*W,ly*H,cw*1.9,'255,214,150',.32*p); });
  const tn=Date.now(); LIGHTS.forEach(L=>{ const k=(tn-L.t0)/L.dur; if(k<0||k>1) return; const e=k<.08?k/.08:Math.pow(1-(k-.08)/.92,1.5); add(L.x,L.y,L.r,L.col,L.I*e); });
  return [Math.min(255,r*1.22+16)|0,Math.min(255,g*1.22+14)|0,Math.min(255,b*1.22+12)|0]; }
const BBC=document.createElement('canvas'), bbx=BBC.getContext('2d');
function bbCompose(e,pxH,o){ let m=e.mips[0]; for(const q of e.mips){ if(q.h>=pxH) m=q; else break; } if(!o) return m; const w=m.w,h=m.h; if(BBC.width!==w||BBC.height!==h){ BBC.width=w; BBC.height=h; }
  bbx.globalCompositeOperation='source-over'; bbx.globalAlpha=1; bbx.clearRect(0,0,w,h); bbx.drawImage(m.c,0,0,w,h);
  if(o.gray>0){ bbx.globalCompositeOperation='saturation'; bbx.globalAlpha=Math.min(1,o.gray); bbx.fillStyle='#808080'; bbx.fillRect(0,0,w,h); bbx.globalCompositeOperation='source-over'; bbx.globalAlpha=Math.min(1,o.gray)*.36; bbx.fillStyle='#b4b1a8'; bbx.fillRect(0,0,w,h); }
  if(o.light){ bbx.globalCompositeOperation='multiply'; bbx.globalAlpha=1; bbx.fillStyle=`rgb(${o.light})`; bbx.fillRect(0,0,w,h); }
  if(o.dark>0){ bbx.globalCompositeOperation='source-over'; bbx.globalAlpha=Math.min(1,o.dark); bbx.fillStyle='#000'; bbx.fillRect(0,0,w,h); }
  if(o.tint){ bbx.globalCompositeOperation='source-over'; bbx.globalAlpha=Math.max(0,Math.min(1,o.tint[1])); bbx.fillStyle=`rgb(${o.tint[0]})`; bbx.fillRect(0,0,w,h); }
  bbx.globalCompositeOperation='destination-in'; bbx.globalAlpha=1; bbx.drawImage(m.c,0,0,w,h); bbx.globalCompositeOperation='source-over';
  return {c:BBC,w,h}; }
function drawBB(q,now){ const t=q.t,P=q.P,X=q.X,Y=q.Y; const e=bbGet(t); if(!e) return; const cd=t.cond||{}; const r0=tokR0(); const K3=bbK(); const cw=cellW(); const fh=bbH(t), fw=fh*e.ar, hB=cw/1.524*.07*K3, rB=cw*.36*(M.kind==='hub'?1.45:1)*(e.d.b||1), fo=rB*.3;
  let al=t.hidden?.5:1; if((drag&&drag.k==='ptok'&&drag.t===t)||MYREQ[t.id]||PDRAG[t.id]||(S.preq||[]).some(r=>r.tok===t.id)) al*=.42; if(cd.pit===2) al*=.3;
  const up=K3*(P.hop||0)+(P.lift||0)*r0*.5; const sink=Math.max(cd.pit?Math.min(1,(1-P.s)/.38)*(cd.pit===2?1:.72):0,cd.grab?.2:0); const kk=Math.min(1,up/(fh*.5)); const pr=P.pr||0;
  /* накъде гледа: обръща се като хартиена фигура, когато тръгне наляво */
  const F=BBF[t.id]||(BBF[t.id]={px:X,face:1,fx:1}); const dx=X-F.px; if(Math.abs(dx)<cw*3){ if(dx>.3) F.face=1; else if(dx<-.3) F.face=-1; } F.px=X; F.fx+=(F.face-F.fx)*.2;
  /* сянка + подставка в цвета на героя */
  shadowBlob(X+fh*.3*(1-pr*.6)+up*.35,Y+r0*.16,fh*.46*(1-kk*.25)*(1-sink*.7),r0*.52*(1-kk*.3),.4*al*(1-kk*.55)*(1-sink));
  shadowBlob(X+up*.2,Y+up*.06,rB*1.3*(1-kk*.35),rB*1.02*(1-kk*.35),.55*al*(1-kk*.6));
  ctx.save(); ctx.globalAlpha=al*(1-sink*.85); const by=Y-up; const bs=cd.pit?P.s:1; { const bg=ctx.createRadialGradient(X,by,0,X,by,rB*bs); bg.addColorStop(0,'rgba(34,31,40,.9)'); bg.addColorStop(1,'rgba(14,13,17,.82)'); ctx.beginPath(); ctx.arc(X,by,rB*bs,0,7); ctx.fillStyle=bg; ctx.fill(); } ctx.lineWidth=Math.max(1.4/cam.s,rB*.12); ctx.strokeStyle=t.color; ctx.stroke(); ctx.lineWidth=Math.max(.6/cam.s,rB*.035); ctx.strokeStyle='rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(X,by,rB*bs*.86,0,7); ctx.stroke(); ctx.restore();
  if(cd.grab){ ctx.save(); ctx.globalAlpha=al; ctx.fillStyle='rgba(60,20,10,.7)'; ctx.beginPath(); ctx.ellipse(X,Y,rB*.95,rB*.6,0,0,7); ctx.fill(); ctx.restore(); }
  if(cd.stone===1){ ctx.save(); ctx.globalCompositeOperation='lighter'; blit(SPR.eye,X,Y-fh*.3,fh*.75,.26+.16*Math.sin(now/420)); ctx.restore(); }
  /* фигурата */
  const light=lightAt(X,Y,now); const gray=cd.stone?(cd.stone===2?.4+.6*P.petr:.4):0; let tint=P.tint; if(!tint&&cd.poison) tint=['150,200,60',.16+.1*Math.sin(now/300)];
  const im=bbCompose(e,fh*cam.s*DPR,(light||gray||tint||sink>0)?{light,gray,tint,dark:sink*.5}:null);
  ctx.save(); ctx.globalAlpha=al; ctx.translate(X,Y-up-hB+fo);
  if(sink>0){ ctx.beginPath(); ctx.rect(-fw*2,-fh*3,fw*4,fh*3); ctx.clip(); ctx.translate(0,sink*fh); }
  let rot=-pr*1.3*(F.face<0?-1:1); if(P.lean){ const L=Math.hypot(P.lean[0],P.lean[1])||1; rot+=Math.min(.4,L/cw*1.5)*(P.lean[0]/L); } if(P.walking) rot+=Math.sin((P.wu||0)*Math.PI)*.05; if(P.lift>.05) rot+=Math.sin(now/190)*.05*P.lift;
  ctx.rotate(rot); if(P.rot){ ctx.translate(0,-fh*.5); ctx.rotate(P.rot); ctx.translate(0,fh*.5); }
  let sx=F.fx, sy=1+.007*Math.sin(now/950+(hashStr(t.id)%7)); if(P.sq){ sx*=P.sq[0]; sy*=P.sq[1]; } ctx.scale(sx,sy);
  ctx.shadowColor='rgba(0,0,0,.6)'; ctx.shadowBlur=2.2*DPR; ctx.drawImage(im.c,0,0,im.w,im.h,-fw*e.d.ax,-fh*e.d.ay,fw,fh); ctx.restore();
  if(cd.poison){ const pp=.5+.5*Math.sin(now/300); ctx.save(); ctx.strokeStyle=`rgba(150,200,60,${(.35+.4*pp)*al})`; ctx.lineWidth=Math.max(1.5/cam.s,rB*.08); ctx.beginPath(); ctx.arc(X,by,rB*1.14,0,7); ctx.stroke(); ctx.restore(); }
  ctx.save(); try{ drawTokLabels(t,X,Y,rB,r0,cd,Y-up-hB+fo-fh*(1-.7*pr)*(1-sink)); }catch(x){} ctx.restore(); }
/* ред на рисуване: по-далечните първи; ако 3D поклонник стои пред фигурата и я застъпва, тя минава под 3D слоя */
function flushBB(now){ BBO.length=0; if(!BBQ.length) return; const ms=MS(); const has3=use3D&&window.MINI3D&&MINI3D.ready&&MINI3D.hasModel; const t3=has3?ms.tokens.filter(o=>is3D(o)&&tokShown(o)):[]; BBQ.sort((a,b)=>a.Y-b.Y);
  BBQ.forEach(q=>{ const fh=bbH(q.t); const behind=t3.some(o=>{ const p=dispPos(o); return p.y>q.Y&&p.y-q.Y<fh*1.3&&Math.abs(p.x-q.X)<fh*.8; }); if(behind){ ctx.save(); try{ drawBB(q,now); }catch(x){ if(drawErr++<5) console.error('bb',x); } ctx.restore(); } else BBO.push(q); }); BBQ.length=0; }
Object.keys(BBS).forEach(id=>bbGet({id}));
function drawTokLabels(t,X,Y,r,r0,cd,headY){ if(t.hidden&&!IS_PLAYER) ctx.globalAlpha=.55;
  drawConds(t,X,Y,r0,cd,headY);
  if(t.type==='npc'&&t.max){ const w=r*2.2,h=4/Math.sqrt(cam.s); ctx.fillStyle='rgba(0,0,0,.6)'; ctx.fillRect(X-w/2,Y+r+3,w,h); ctx.fillStyle=t.hp/t.max>.5?'#39e07a':t.hp/t.max>.25?'#e6a03c':'#e0483c'; ctx.fillRect(X-w/2,Y+r+3,w*Math.max(0,t.hp/t.max),h); }
  if(cam.s>1.3||M.kind==='battle'){ ctx.font=`600 ${11/cam.s}px Manrope`; ctx.fillStyle='#fff'; ctx.textBaseline='top'; ctx.textAlign='center'; ctx.lineWidth=3/cam.s; ctx.strokeStyle='rgba(0,0,0,.8)'; ctx.lineJoin='round'; const ly=Y+r+(t.type==='npc'?9:4)/Math.sqrt(cam.s); const nm=fitName(t.name,Math.max(cellW()*2.3,92/cam.s)); ctx.strokeText(nm,X,ly); ctx.fillText(nm,X,ly); } }
/* дълго име не минава върху съседите: реже се с „…“ */
let NMC={}, NMN=0;
function fitName(name,maxW){ name=String(name==null?'':name); const k=name+'|'+Math.round(maxW*cam.s/6); let v=NMC[k]; if(v!=null) return v; v=name; if(ctx.measureText(v).width>maxW){ while(v.length>2&&ctx.measureText(v+'…').width>maxW) v=v.slice(0,-1); v=v.replace(/\s+$/,'')+'…'; } if(++NMN>600){ NMC={}; NMN=0; } NMC[k]=v; return v; }
function drawTokens(now){ const ms=MS(); LBL3.length=0; BBQ.length=0; const R0=tokR0(); const K3=window.MINI3D&&MINI3D.K||.85; const ppm=cellW()/1.524;
  ms.tokens.forEach(t=>{ if(!tokShown(t)) return; const cd=t.cond||{}; const P=dispPos(t); let X=P.x,Y=P.y; if(P.lean){ X+=P.lean[0]; Y+=P.lean[1]; } const r0=R0; if(isBB(t)){ BBQ.push({t,P,X,Y}); return; }
  if(is3D(t)){ const fh=MINI3D.figH(); const up=K3*((P.lift||0)*.55*ppm+(P.hop||0)); const k=Math.min(1,up/(fh*.5)); const al=(t.hidden?.5:1)*(cd.pit===2?.25:1)*Math.max(0,1-(1-P.s)*1.8);
    shadowBlob(X+fh*.3+up*.35,Y+r0*.16,fh*.46*(1-k*.25),r0*.52*(1-k*.3),.4*al*(1-k*.55)); shadowBlob(X+up*.2,Y+up*.06,r0*1.12*(1-k*.35),r0*.78*(1-k*.35),.62*al*(1-k*.65));
    const hy=Y-up; LBL3.push(()=>drawTokLabels(t,X,Y,r0,r0,cd,hy-fh)); return; }
  let r=r0*P.s; const hy=K3*(P.hop||0)+(P.lift||0)*r0*.45; ctx.save(); if(t.hidden) ctx.globalAlpha=.5; if((drag&&drag.k==='ptok'&&drag.t===t)||MYREQ[t.id]||PDRAG[t.id]||(S.preq||[]).some(q=>q.tok===t.id)) ctx.globalAlpha*=.42; if(cd.pit===2) ctx.globalAlpha*=.3;
  const ks=Math.min(.6,hy/r0*.5); ctx.beginPath(); ctx.arc(X+2/cam.s+hy*.35,Y+3/cam.s+hy*.12,r*1.05*(1-ks*.4),0,7); ctx.fillStyle=`rgba(0,0,0,${.45*(1-ks)})`; ctx.fill(); Y-=hy; if(cd.stone===1){ ctx.save(); ctx.globalCompositeOperation='lighter'; blit(SPR.eye,X,Y,r*2.2,.3+.18*Math.sin(now/420)); ctx.restore(); } ctx.save(); if(P.rot||P.sq){ ctx.translate(X,Y); if(P.rot) ctx.rotate(P.rot); if(P.sq) ctx.scale(P.sq[0],P.sq[1]); ctx.translate(-X,-Y); }
  ctx.beginPath(); ctx.arc(X,Y,r,0,7); ctx.fillStyle=t.color; ctx.fill(); ctx.lineWidth=2.5/Math.sqrt(cam.s); ctx.strokeStyle=t.type==='pc'?'rgba(255,255,255,.85)':'rgba(255,90,70,.9)'; ctx.stroke(); ctx.fillStyle='#0b0d11'; ctx.font=`800 ${r*.78}px Manrope`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(t.ini,X,Y+1);
  if(P.s<.99){ ctx.fillStyle=`rgba(0,0,0,${.5*(1-P.s)/.38})`; ctx.beginPath(); ctx.arc(X,Y,r,0,7); ctx.fill(); }
  if(cd.stone){ ctx.save(); ctx.beginPath(); ctx.arc(X,Y,r,0,7); ctx.clip(); ctx.globalCompositeOperation='saturation'; ctx.fillStyle='#808080'; const pk=cd.stone===2?P.petr:1; ctx.globalAlpha=cd.stone===2?.65+.35*pk:.65; ctx.fillRect(X-r,Y-r,r*2,r*2); ctx.globalCompositeOperation='source-over'; ctx.globalAlpha=cd.stone===2?.22+.28*pk:.22; ctx.fillStyle='#a9a69c'; ctx.fillRect(X-r,Y-r,r*2,r*2); ctx.globalAlpha=1; if(cd.stone===2) strokeCracks(cracks('tk'+t.id,hashStr(t.id),6,3),X,Y,r*1.1,pk,'rgba(30,30,28,.8)','rgba(230,230,220,.3)',1); ctx.restore(); }
  if(cd.poison){ const pp=.5+.5*Math.sin(now/300); ctx.strokeStyle=`rgba(150,200,60,${.35+.4*pp})`; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(X,Y,r+3,0,7); ctx.stroke(); }
  if(cd.grab){ ctx.fillStyle='rgba(60,20,10,.6)'; ctx.beginPath(); ctx.ellipse(X,Y+r*.45,r*.95,r*.45,0,0,7); ctx.fill(); }
  if(P.tint){ ctx.save(); ctx.globalAlpha=Math.min(1,P.tint[1]); ctx.fillStyle='rgb('+P.tint[0]+')'; ctx.beginPath(); ctx.arc(X,Y,r,0,7); ctx.fill(); ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=Math.min(1,P.tint[1]*.8); ctx.strokeStyle='rgb('+P.tint[0]+')'; ctx.lineWidth=r*.22; ctx.beginPath(); ctx.arc(X,Y,r*1.12,0,7); ctx.stroke(); ctx.restore(); } ctx.restore();
  drawTokLabels(t,X,Y,r,r0,cd,null); ctx.restore(); }); flushBB(now); }
function draw3D(now,sx,sy){ if(use3D&&window.MINI3D&&MINI3D.ready&&MINI3D.hasModel){ let ok=false; try{ ok=MINI3D.render(now,sx,sy); }catch(e){ if(drawErr++<5) console.error('3d',e); } if(ok){ ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha=1; ctx.drawImage(MINI3D.canvas,0,0); ctx.restore(); } } BBO.forEach(q=>{ ctx.save(); try{ drawBB(q,now); }catch(e){ if(drawErr++<5) console.error('bb',e); } ctx.restore(); }); BBO.length=0; LBL3.forEach(f=>{ ctx.save(); try{ f(); }catch(e){} ctx.restore(); }); ctx.save(); try{ flushConds(); }catch(e){ CHQ.length=0; if(drawErr++<5) console.error('conds',e); } ctx.restore(); }
let rulerLocal=null;
function drawRuler(){ const r=rulerLocal; if(!r) return; ctx.save(); ctx.strokeStyle='#e8c56c'; ctx.lineWidth=2/cam.s; ctx.setLineDash([6/cam.s,4/cam.s]); ctx.beginPath(); ctx.moveTo(r.x0,r.y0); ctx.lineTo(r.x1,r.y1); ctx.stroke(); const d=Math.hypot(r.x1-r.x0,r.y1-r.y0); const ft=Math.round(d/MS().gridPx*S.scaleFt/5)*5; ctx.font=`700 ${13/cam.s}px Manrope`; ctx.fillStyle='#e8c56c'; ctx.lineWidth=3/cam.s; ctx.strokeStyle='rgba(0,0,0,.8)'; ctx.strokeText(ft+' фута',(r.x0+r.x1)/2+8/cam.s,(r.y0+r.y1)/2-8/cam.s); ctx.fillText(ft+' фута',(r.x0+r.x1)/2+8/cam.s,(r.y0+r.y1)/2-8/cam.s); ctx.restore(); }

/* ---------- Вход ---------- */
let drag=null;
cv.addEventListener('contextrestored',()=>bbWatch(true));
function tokenAt(x,y){ if(M.kind==='hub') return null; const ms=MS(); const r=(M.kind==='battle'?(M.plates?plateGeom(M).cw:ms.gridPx)*.45:22/Math.sqrt(cam.s)); for(let i=ms.tokens.length-1;i>=0;i--){ const t=ms.tokens[i]; if(t.hidden&&IS_PLAYER) continue; if(Math.hypot(t.x-x,t.y-y)<r) return t; } for(let i=ms.tokens.length-1;i>=0;i--){ const t=ms.tokens[i]; if(!isBB(t)||(t.hidden&&IS_PLAYER)) continue; const fh=bbH(t); if(Math.abs(t.x-x)<fh*.3&&y<t.y&&y>t.y-fh) return t; } if(use3D&&window.MINI3D&&MINI3D.hasModel){ const fh=MINI3D.figH(); for(let i=ms.tokens.length-1;i>=0;i--){ const t=ms.tokens[i]; if(!is3D(t)||(t.hidden&&IS_PLAYER)) continue; if(Math.abs(t.x-x)<r*.7&&y<t.y&&y>t.y-fh*1.05) return t; } } return null; }
function isStatueMark(t){ return t.icon==='🗿'||t.fx==='statue'||t.fx==='wake2'; }
function trapAt(x,y){ if(M.kind==='hub') return null; const ms=MS(); for(const t of M.traps){ const st=ms.traps[t.id]; if(!st) continue; if(IS_PLAYER&&isStatueMark(t)) continue; if(IS_PLAYER&&(st.state==='hidden'||(FOG&&!(ms.zones[t.zone]&&ms.zones[t.zone].rev)))) continue; if(Math.hypot(st.x*W-x,st.y*H-y)<18/Math.sqrt(cam.s)) return t; } return null; }
function snap(v,axis){ if(!(M.kind==='battle'&&MS().grid)) return v; if(M.plates){ const pg=plateGeom(M); const g=axis==='y'?pg.ch:pg.cw, o=axis==='y'?pg.y0%pg.ch:pg.x0%pg.cw; return (Math.floor((v-o)/g)+.5)*g+o; } const g=MS().gridPx; return (Math.floor(v/g)+.5)*g; }
cv.addEventListener('pointerdown',e=>{ try{ cv.setPointerCapture(e.pointerId); }catch(x){} if(tipPin) hideTip(); if(IS_PLAYER&&cine&&camAnim){ camAnim=null; cine.until=Math.max(cine.until,Date.now()+1500); } /* натискане по време на полета на камерата го спира: пулчето не бяга изпод пръста */ const [x,y]=toWorld(e.clientX,e.clientY); if(uiDown(e,x,y)) return; if(tool==='fog'&&!IS_PLAYER){ drag={k:'fog',erase:e.shiftKey||e.button===2}; fogStroke(x,y,drag.erase); return; } if(tool==='ruler'){ rulerLocal={x0:x,y0:y,x1:x,y1:y}; drag={k:'ruler'}; return; } if(tool==='edit'&&!IS_PLAYER){ const tr=trapAt(x,y); if(tr){ drag={k:'trap',t:tr}; return; } } if(IS_PLAYER){ const pk=playerTokAt(x,y); if(pk&&e.button===0){ const pm=S.pmode||'auto'; const blk=moveBlock(pk); const me=typeof MEID==='string'&&PCS.some(p=>p.id===MEID)?MEID:''; if(pm==='off') toast('Водещият е спрял движението засега.'); else if(!me) needMe(); else if((S.pown||'own')==='own'&&pk.id!==me) toast(`Местиш само своя герой — ${ME().name}.`); else if(blk) toast(`${pk.name} не може да се движи (${blk}).`); else if(MYREQ[pk.id]||(S.preq||[]).some(q=>q.tok===pk.id)) toast(`Ходът на ${pk.name} чака Водещия.`); else { const c0=cellOfXY(pk.x,pk.y); drag={k:'ptok',t:pk,dx:pk.x-x,dy:pk.y-y,gx:pk.x,gy:pk.y,moved:false,path:c0?[c0]:null,pts:[[pk.x,pk.y]],seq:0,ls:0}; cv.classList.add('dragging'); return; } } }
  const tk=IS_PLAYER?null:tokenAt(x,y); if(tk&&e.button===0&&!(e.altKey&&M.hooks.click)){ drag={k:'tok',t:tk,dx:tk.x-x,dy:tk.y-y,moved:false,fromPlate:M.plates?plateAt(M,tk.x,tk.y):null}; cv.classList.add('dragging'); return; } drag={k:'pan',x:cam.x,y:cam.y,sx:e.clientX,sy:e.clientY,moved:false}; cv.classList.add('dragging'); });
cv.addEventListener('pointermove',e=>{ const [x,y]=toWorld(e.clientX,e.clientY); if(uiMove(e,x,y)) return; const lvHov=!!hook('hover',x,y,!!drag); if(drag){ if(drag.k==='pan'){ const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy; if(Math.hypot(dx,dy)>3) drag.moved=true; cam.x=drag.x+dx; cam.y=drag.y+dy; userMoved=true; } else if(drag.k==='tok'){ drag.t.x=x+drag.dx; drag.t.y=y+drag.dy; drag.moved=true; save(); dmDragOut(drag.t); } else if(drag.k==='ptok'){ drag.gx=x+drag.dx; drag.gy=y+drag.dy; if(Math.hypot(drag.gx-drag.t.x,drag.gy-drag.t.y)>4) drag.moved=true; if(drag.path){ const c=cellOfXY(drag.gx,drag.gy); const last=drag.path[drag.path.length-1]; if(c[0]!==last[0]||c[1]!==last[1]){ lineCells(last,c).forEach(sc=>{ const idx=drag.path.findIndex(p=>p[0]===sc[0]&&p[1]===sc[1]); if(idx>=0) drag.path.length=idx+1; else if(drag.path.length<80) drag.path.push(sc); }); } } else { const lp=drag.pts[drag.pts.length-1]; if(Math.hypot(drag.gx-lp[0],drag.gy-lp[1])>10/cam.s) drag.pts.push([drag.gx,drag.gy]); if(drag.pts.length>240) drag.pts.splice(1,1); } const n=performance.now(); if(n-drag.ls>80){ drag.ls=n; pSend('drag',{tok:drag.t.id,map:M.id,x:drag.gx,y:drag.gy,path:drag.path,pts:drag.path?null:drag.pts,seq:++PSEQ}); } } else if(drag.k==='fog'){ fogStroke(x,y,drag.erase); } else if(drag.k==='ruler'){ rulerLocal.x1=x; rulerLocal.y1=y; } else if(drag.k==='trap'){ MS().traps[drag.t.id].x=x/W; MS().traps[drag.t.id].y=y/H; save(); } return; } const tr=trapAt(x,y); hoverTrap=tr; hoverZone=zoneAt(x,y); const htk=tr?null:tokenAt(x,y); cv.style.cursor=(tr||htk||lvHov)?'pointer':uiCursor(); if(tr) showTip(tr,e.clientX,e.clientY); else showTokTip(htk,e.clientX,e.clientY); });
cv.addEventListener('pointerup',e=>{ const [x,y]=toWorld(e.clientX,e.clientY); cv.classList.remove('dragging'); if(uiUp(e,x,y)) return; if(drag){ if(drag.k==='tok'){ if(!drag.moved&&!IS_PLAYER){ showPane('tokens'); } else { drag.t.x=snap(drag.t.x,'x'); drag.t.y=snap(drag.t.y,'y'); const z=zoneAt(drag.t.x,drag.t.y); if(z&&!IS_PLAYER&&drag.t.type==='pc') checkZoneEntry(drag.t,z); if(!IS_PLAYER&&M.plates){ const k=plateAt(M,drag.t.x,drag.t.y); if(k!==drag.fromPlate&&drag.t.cond){ delete drag.t.cond.pit; delete drag.t.cond.grab; } hook('arrived',drag.t,{key:k,from:drag.fromPlate,by:'dm'}); } else if(!IS_PLAYER) hook('arrived',drag.t,{key:null,from:null,by:'dm'}); save(true); if(!IS_PLAYER&&M.hooks.panel) buildTraps(); } } else if(drag.k==='pan'&&!drag.moved){ const tr=trapAt(x,y); if(tr){ if(IS_PLAYER){ showTip(tr,e.clientX,e.clientY); tipPin=true; } else openTrap(tr); } else { const pk=(!IS_PLAYER&&M.plates&&!M.plates.none)?plateAt(M,x,y):null; if(hook('click',x,y,e)){ } else if(pk){ selPlate=pk; showPane('traps'); buildTraps(); } else { const z=zoneAt(x,y); if(z&&!IS_PLAYER) setActiveZone(z.id); } } } else if(drag.k==='ptok'){ const d0=drag; endPDrag(); if(!d0.moved&&e.pointerType!=='mouse'){ showTokTip(d0.t,e.clientX,e.clientY); tipPin=tip.style.display==='block'; } } else if(drag.k==='fog'){ lastStroke=null; fogSave(); } else if(drag.k==='trap'){ log(`Маркер „${drag.t.name}“ → (${(x/W).toFixed(3)}, ${(y/H).toFixed(3)})`); save(true); } else if(drag.k==='ruler'){ setTimeout(()=>{rulerLocal=null},1800); } } drag=null; });
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{ e.preventDefault(); const [wx,wy]=toWorld(e.clientX,e.clientY); const f=Math.exp(-e.deltaY*.0012); const ns=Math.min(8,Math.max(.1,cam.s*f)); cam.x=e.clientX-wx*ns; cam.y=e.clientY-wy*ns; cam.s=ns; userMoved=true; camAnim=null; },{passive:false});
let pinch=null; cv.addEventListener('touchstart',e=>{ if(e.touches.length===2){ pinch={d:Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY),s:cam.s}; drag=null; } },{passive:true});
cv.addEventListener('touchmove',e=>{ if(pinch&&e.touches.length===2){ const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY); const cx=(e.touches[0].clientX+e.touches[1].clientX)/2,cy=(e.touches[0].clientY+e.touches[1].clientY)/2; const [wx,wy]=toWorld(cx,cy); const ns=Math.min(8,Math.max(.1,pinch.s*d/pinch.d)); cam.x=cx-wx*ns; cam.y=cy-wy*ns; cam.s=ns; userMoved=true; camAnim=null; } },{passive:true});
cv.addEventListener('touchend',()=>{pinch=null});
/* клавишите се разпознават по мястото си на клавиатурата, затова работят и когато се пише на кирилица */
const KBG={'г':'g','ф':'f','р':'r','е':'e','х':'h','м':'m','л':'l','п':'p','ц':'c','я':'z','д':'d'};
function keyOf(e){ const c=e.code||''; if(/^Key[A-Z]$/.test(c)) return c.slice(3).toLowerCase(); if(/^Digit\d$/.test(c)) return c.slice(5); const k=String(e.key||'').toLowerCase(); return KBG[k]||k; }
addEventListener('keydown',e=>{ if(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'||e.target.tagName==='SELECT') return; if(e.ctrlKey||e.metaKey||e.altKey) return; const k=keyOf(e); if(M.kind==='hub'&&'gfreml'.includes(k)&&k.length===1) return; { const off={g:'grid',r:'ruler',e:'edit',m:'3d',l:'light'}[k]; if(off&&toolOff(off)) return; } if(k==='g') toggleGrid(); if(k==='f'&&!IS_PLAYER) setTool('fog'); if(k==='r') setTool('ruler'); if(k==='e'&&!IS_PLAYER) setTool('edit'); if(k==='escape') setTool('pan'); if(k==='0') fit(); if(/^[1-7]$/.test(k)){ const z=M.zones[+k-1]; if(z) flyToZone(z.id); } if(k==='h'&&!IS_PLAYER) document.getElementById('sideToggle').click(); if(k==='m') toggle3D(); if(k==='l') toggleLight(); });

/* ---------- Tooltip / етикети ---------- */
const tip=document.getElementById('tip');
let tipFor=null, tipPin=false;
function hideTip(){ tip.style.display='none'; tipFor=null; tipPin=false; }
/* след ново състояние: обяснението остава само ако това, за което е, още е там */
function tipCheck(){ if(!tipFor||tip.style.display!=='block') return; if(tipFor.map!==M.id){ hideTip(); return; } if(tipFor.k==='tok'){ const t=tokById(tipFor.id); if(!t||!tokShown(t)||!condList(t.cond).length) hideTip(); } else if(tipFor.k==='trap'){ const st=MS().traps[tipFor.id]; if(!st||(IS_PLAYER&&st.state==='hidden')) hideTip(); } }
function showTip(tr,cx,cy){ if(!tr){ hideTip(); return; } tipFor={k:'trap',id:tr.id,map:M.id}; const st=MS().traps[tr.id].state; const lab={hidden:'скрит (само Водещ)',spotted:'открит',triggered:'задействан',disarmed:'обезвреден'}[st]; tip.innerHTML=`<b>${tr.icon} ${tr.name}</b><div class="st">${lab}</div>${(IS_PLAYER&&st==='hidden')?'':`<div style="margin-top:4px">${tr.desc}</div>`}`; tip.style.display='block'; const r=tip.getBoundingClientRect(); tip.style.left=Math.min(cx+16,vw-r.width-10)+'px'; tip.style.top=Math.min(cy+16,vh-r.height-10)+'px'; }
let zlT=null; function showZoneLabel(z){ if(IS_PLAYER) return; /* името на зоната е бележка за Водещия („2. Плочите“ издава капана) */ const el=document.getElementById('zoneLabel'); el.querySelector('span').textContent=z.n+'. '+z.name; el.classList.add('show'); clearTimeout(zlT); zlT=setTimeout(()=>el.classList.remove('show'),3500); }
let toastT=null; function toast(m){ const el=document.getElementById('toast'); if(!m){ el.classList.remove('show'); return; } el.textContent=m; el.classList.add('show'); clearTimeout(toastT); toastT=setTimeout(()=>el.classList.remove('show'),2600); }

/* ---------- Логика ---------- */
function setActiveZone(id){ MS().zoneActive=id; save(true); buildScene(); }
function checkZoneEntry(tok,z){ if(!TPL&&M.id==='hub'&&z.id==='z4'&&!S.riddle&&MS().traps.t4.state!=='triggered') triggerTrap('t4'); }
function toggleGrid(){ MS().grid=!MS().grid; save(true); syncTools(); }
function setTool(t){ if(t==='fog'&&!FOG) return; if(UT&&t!=='pan') UT=null; tool=(tool===t)?'pan':t; cv.className=tool==='fog'?'tool-fog':tool==='ruler'?'tool-ruler':''; syncTools(); toast({fog:'Мъгла: влачи = разкрий · Shift/десен бутон = скрий',ruler:'Линийка: влачи между две точки',edit:'Редакция: влачи маркерите на капаните',pan:''}[tool]); }
function syncTools(){ const on=(id,v)=>document.getElementById(id).classList.toggle('on',v); on('bGrid',MS().grid); on('bFog',tool==='fog'); on('bRuler',tool==='ruler'); on('bEdit',tool==='edit'); on('b3D',use3D); on('bLight',useLight); const pmb=document.getElementById('bPM'); if(pmb){ const pm=S.pmode||'auto'; splitLab(pmb,PM_LAB[pm]); pmb.classList.toggle('on',pm!=='off'); } const pob=document.getElementById('bPO'); if(pob){ const po=S.pown||'own'; if(pob.dataset.po!==po){ pob.dataset.po=po; splitLab(pob,PO_LAB[po]); } pob.classList.toggle('on',po==='any'); pob.style.display=(S.pmode||'auto')==='off'?'none':''; } syncUiTools(); }
function log(html,cls){ if(IS_PLAYER) return; const t=new Date(); const hh=String(t.getHours()).padStart(2,'0')+':'+String(t.getMinutes()).padStart(2,'0'); S.log=(S.log||[]).slice(-80); S.log.push({t:hh,h:html,c:cls||''}); save(true); buildLog(); }
function roll(expr){ const m=expr.replace(/\s/g,'').match(/^(\d*)d(\d+)([+-]\d+)?$/i); if(!m) return null; const n=+(m[1]||1),d=+m[2],mod=+(m[3]||0); const r=[]; for(let i=0;i<n;i++) r.push(1+Math.floor(Math.random()*d)); return {rolls:r,mod,total:r.reduce((a,b)=>a+b,0)+mod,expr}; }
function setTrapState(id,st){ MS().traps[id].state=st; save(true); buildTraps(); }
function nearestStatue(x,y){ let best=null,bd=1e9; M.traps.filter(t=>t.fx==='statue'&&MS().traps[t.id].state!=='triggered').forEach(t=>{ const st=MS().traps[t.id]; const d=Math.hypot(st.x*W-x,st.y*H-y); if(d<bd){ bd=d; best=t; } }); return best; }
/* ефектите voice, bell, wake, wake2, statue и plate са на Броренторм (гатанката, камбаната, Каменният поклонник): в друг храм капан с такова fx само се отбелязва като задействан */
const BROR_FX=['voice','bell','wake','wake2','statue','plate'];
function triggerTrap(id){ let t=M.traps.find(t=>t.id===id); const st=MS().traps[id]; if(!t||!st) return; if(TPL&&BROR_FX.includes(t.fx)) t=Object.assign({},t,{fx:'none'}); if(t.fx==='statue'&&st.state==='triggered') return; if(M.kind==='battle'&&t.save&&t.fx!=='statue'){ const z=M.zones.find(z=>z.id===t.zone); const toks=z?MS().tokens.filter(o=>o.type==='pc'&&!o.hidden&&!(o.cond&&(o.cond.stone===2||o.cond.pit))&&inPoly(o.x,o.y,z.poly)&&!pendingFor(o.id)):[]; if(toks.length){ st.state='triggered'; addFollow('trap',toks,{trap:t.id,dmg:t.dmg?roll(t.dmg):null}); pushFx('p_tell',st.x*W,st.y*H,{n:toks.length}); log(`⚠ <b>${t.icon} ${t.name}</b> — спасително ${t.save}: ${toks.map(o=>esc(o.name)).join(', ')}.`,'warn'); save(true); buildSave(); buildTraps(); buildScene(); return; } } st.state='triggered'; const x=st.x*W,y=st.y*H; let msg=`<b>${t.icon} ${t.name}</b> — задействан.`;
  if(t.dmg){ const r=roll(t.dmg); msg+=` Щета <span class="dmg">${r.total}</span> (${t.dmg}: ${r.rolls.join('+')})${t.save?`, спасително ${t.save}`:''}.`; }
  if(t.fx==='voice'){ speak(VOICE.riddle); S.riddle='asked'; msg+=' Броренторм задава гатанката.'; }
  else if(t.fx==='beam'){ startBeam(); msg+=' Сканиране.'; }
  else if(t.fx==='gate'){ S.gate=Date.now(); pushFx('gate',x,y); }
  else if(t.fx==='bell'){ S.alarm={start:Date.now(),rounds:3}; pushFx('bell',x,y); speak(VOICE.bell); msg+=' <span class="dmg">Устата се затваря — 3 рунда.</span>'; }
  else if(t.fx==='wake'){ pushFx('wake',x,y); spawnCreature(1,x,y); msg+=' Най-близкият Коленичил се надига.'; }
  else if(t.fx==='wake2'){ pushFx('wake2',x,y); spawnCreature(2,x,y,[[.14*W,.74*H],[.86*W,.74*H]]); msg+=' Двамата поклонници се изправят.'; }
  else if(t.fx==='statue'){ st.wt=Date.now(); pushFx('statue',x,y); spawnCreature(1,x,y,[[x,y]],t.name,{exact:1,sid:t.id}); msg+=' Камъкът се пропуква по ставите — поклонникът се изправя.'; }
  else if(t.fx==='plate'){ pushFx('plate',x,y); speak(VOICE.plates); const ns=nearestStatue(x,y); if(ns){ msg+=` Плочата простенва — <b>${ns.name}</b> се събужда.`; setTimeout(()=>triggerTrap(ns.id),900); } }
  else if(t.fx==='safe'){ st.state='spotted'; msg=`<b>${t.icon} ${t.name}</b> — безопасна, отбелязана.`; }
  else if(t.fx&&t.fx!=='none') pushFx(t.fx,x,y);
  log(msg,'warn'); save(true); buildTraps(); buildScene(); updateAlarm(); }
let spawnHidden=false; /* бутонът „новите: скрити“ в Токени — нивата го четат, когато пускат същество от панела си */
/* най-близката свободна клетка — ново същество не пада върху друго пулче */
function freeSpot(x,y){ if(M.kind!=='battle') return [x,y]; const c0=cellOfXY(x,y); if(!c0) return [x,y]; for(let r=0;r<7;r++){ for(let dr=-r;dr<=r;dr++) for(let dc=-r;dc<=r;dc++){ if(Math.max(Math.abs(dc),Math.abs(dr))!==r) continue; const [cx,cy]=cellCenterCR(c0[0]+dc,c0[1]+dr); if(cx<0||cy<0||cx>W||cy>H) continue; if(!tokInCell(c0[0]+dc,c0[1]+dr,null)) return [cx,cy]; } } return [x,y]; }
function spawnCreature(n,x,y,positions,label,o){ o=o||{}; for(let i=0;i<n;i++){ const id='npc'+Date.now()+i; let pos=positions?positions[i]:[x+rnd(-80,80),y+rnd(-40,40)]; if(!o.exact) pos=positions?[snap(pos[0],'x'),snap(pos[1],'y')]:freeSpot(pos[0],pos[1]); MS().tokens.push({id,name:label||(CREATURE.name+(n>1?' '+(i+1):'')),ini:'КП',color:CREATURE.color,type:'npc',x:pos[0],y:pos[1],hp:CREATURE.hp,max:CREATURE.hp,hidden:!!o.hidden,model:'pilgrim',born:Date.now(),sid:o.sid||null}); } save(true); buildTokens(); }
function startBeam(){ const start=Date.now(); S.beam={start}; lastBeam=start; beamLocal={start}; sfx('beam'); save(true); }
let autoBeam=null; function toggleAutoBeam(){ if(autoBeam){ clearInterval(autoBeam); autoBeam=null; } else { startBeam(); autoBeam=setInterval(startBeam,45000); } buildScene(); }
/* Чий е гласът: speak(text,who) → who; иначе voice на нивото; иначе гласът на храма (TEMPLE.voice); при Броренторм — той. */
function voiceName(who){ return who||(M&&M.voice)||(TPL?TPL.voice:'Броренторм'); }
let VOICE_WHO0=null;
function voiceWhoSet(who){ const el=document.getElementById('voiceWho'); if(!el) return; if(VOICE_WHO0==null) VOICE_WHO0=el.textContent; const t=(who||TPL||(M&&M.voice))?voiceName(who):VOICE_WHO0; if(el.textContent!==t) el.textContent=t; }
function speak(text,who){ S.voice={text,ts:Date.now()}; if(who) S.voice.who=String(who).slice(0,40); lastVoiceTs=S.voice.ts; showVoice(text,S.voice.who); log(`<span class="voice">${esc(voiceName(S.voice.who))}:</span> <i>${text}</i>`); save(true); }
let voiceTimer=null, voiceHide=null;
function showVoice(text,who){ voiceWhoSet(who); const el=document.getElementById('voice'),tx=document.getElementById('voiceText'); el.classList.add('show'); tx.innerHTML='<span class="cur"></span>'; let i=0; clearInterval(voiceTimer); clearTimeout(voiceHide); sfx('rumble'); voiceTimer=setInterval(()=>{ i++; tx.innerHTML=text.slice(0,i)+'<span class="cur"></span>'; tx.scrollTop=tx.scrollHeight; if(i>=text.length){ clearInterval(voiceTimer); voiceHide=setTimeout(()=>{ tx.innerHTML=text; tx.scrollTop=tx.scrollHeight; voiceHide=setTimeout(hideVoice,Math.max(9000,text.length*60)); },300); } },34); }
function hideVoice(){ clearInterval(voiceTimer); clearTimeout(voiceHide); document.getElementById('voice').classList.remove('show'); }
document.getElementById('voiceBox').addEventListener('click',hideVoice);
function answerRiddle(kind){ S.riddle=kind; if(kind==='right'){ speak(VOICE.right); log('<span class="good">Гатанката е решена. Зъбите остават вдигнати.</span>','good'); setTrapState('t4','disarmed'); } else { speak(kind==='wrong'?VOICE.wrong:VOICE.silent); setTimeout(()=>{ if(M.id==='hub') triggerTrap('t5'); },2600); } save(true); buildScene(); }
function updateAlarm(){ const el=document.getElementById('alarm'); if(!S.alarm){ el.classList.remove('show'); return; } el.classList.add('show'); el.querySelector('b').textContent=S.alarm.rounds; if(S.alarm.rounds<=0){ el.querySelector('span').textContent='преглътнати'; el.querySelector('b').textContent='∅'; } else el.querySelector('span').textContent=S.alarm.rounds===1?'рунд до преглъщането':'рунда до преглъщането'; }
function alarmTick(){ if(!S.alarm) return; S.alarm.rounds--; shake=16; sfx('bell'); if(S.alarm.rounds<=0){ const r=roll('6d10'); log(`<span class="dmg">Броренторм преглъща.</span> Всички в устата: <span class="dmg">${r.total}</span> удар (Ловкост DC 15 за половина) и попадат в Гърлото повалени.`,'warn'); speak(VOICE.enter); } else log(`Устата се затваря — остават ${S.alarm.rounds} рунда.`,'warn'); save(true); updateAlarm(); buildScene(); }
function alarmStop(){ S.alarm=null; save(true); updateAlarm(); buildScene(); }

/* ---------- Звук ---------- */
let AC=null,soundOn=false,ambNodes=null;
function audioInit(){ if(AC) return; try{ AC=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} }
function toggleSound(){ audioInit(); if(!AC) return; soundOn=!soundOn; splitLab(document.getElementById('bSound'),soundOn?'🔊 Звук':'🔇 Звук'); document.getElementById('bSound').classList.toggle('on',soundOn); if(soundOn){ AC.resume().catch(()=>{}); ambientStart(); } else ambientStop(); }
function noiseBuf(sec){ const b=AC.createBuffer(1,AC.sampleRate*sec,AC.sampleRate); const d=b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; return b; }
function ambientStart(){ if(ambNodes) return; const g=AC.createGain(); g.gain.value=0; g.connect(AC.destination); g.gain.linearRampToValueAtTime(.9,AC.currentTime+3); const n=AC.createBufferSource(); n.buffer=noiseBuf(4); n.loop=true; const f=AC.createBiquadFilter(); f.type='lowpass'; f.frequency.value=420; f.Q.value=.7; const ng=AC.createGain(); ng.gain.value=.045; n.connect(f); f.connect(ng); ng.connect(g); n.start(); const lfo=AC.createOscillator(); lfo.frequency.value=.07; const lg=AC.createGain(); lg.gain.value=250; lfo.connect(lg); lg.connect(f.frequency); lfo.start(); const o1=AC.createOscillator(); o1.frequency.value=52; const o2=AC.createOscillator(); o2.frequency.value=52.6; const og=AC.createGain(); og.gain.value=.05; o1.connect(og); o2.connect(og); og.connect(g); o1.start(); o2.start(); ambNodes={g,n,lfo,o1,o2}; }
function ambientStop(){ if(!ambNodes) return; const a=ambNodes; a.g.gain.linearRampToValueAtTime(0,AC.currentTime+1); setTimeout(()=>{ try{a.n.stop();a.lfo.stop();a.o1.stop();a.o2.stop();}catch(e){} },1200); ambNodes=null; }
function sfx(kind){ if(!soundOn||!AC) return; const t=AC.currentTime; const out=AC.createGain(); out.connect(AC.destination);
  if(kind==='rocks'||kind==='slip'||kind==='gate'){ const n=AC.createBufferSource(); n.buffer=noiseBuf(2); const f=AC.createBiquadFilter(); f.type='lowpass'; f.frequency.setValueAtTime(kind==='gate'?300:900,t); f.frequency.exponentialRampToValueAtTime(80,t+1.4); n.connect(f); f.connect(out); out.gain.setValueAtTime(kind==='slip'?.25:.7,t); out.gain.exponentialRampToValueAtTime(.001,t+1.6); n.start(t); n.stop(t+1.7); if(kind==='gate'){ const o=AC.createOscillator(); o.frequency.setValueAtTime(70,t+.6); o.frequency.exponentialRampToValueAtTime(30,t+1.6); const g=AC.createGain(); g.gain.setValueAtTime(.6,t+.6); g.gain.exponentialRampToValueAtTime(.001,t+1.8); o.connect(g); g.connect(AC.destination); o.start(t+.6); o.stop(t+1.9); } }
  if(kind==='bell'){ [1,2.0,2.98,4.2].forEach((h,i)=>{ const o=AC.createOscillator(); o.frequency.value=110*h; const g=AC.createGain(); g.gain.setValueAtTime(.35/(i+1),t); g.gain.exponentialRampToValueAtTime(.001,t+5-i); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t+5.2); }); }
  if(kind==='beam'){ const o=AC.createOscillator(); o.type='triangle'; o.frequency.setValueAtTime(220,t); o.frequency.linearRampToValueAtTime(660,t+6); const g=AC.createGain(); g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(.08,t+1); g.gain.linearRampToValueAtTime(.0001,t+6); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t+6.1); }
  if(kind==='rumble'){ const o=AC.createOscillator(); o.frequency.value=38; const o2=AC.createOscillator(); o2.frequency.value=41; const g=AC.createGain(); g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(.35,t+.8); g.gain.linearRampToValueAtTime(.0001,t+5); o.connect(g); o2.connect(g); g.connect(AC.destination); o.start(t); o2.start(t); o.stop(t+5.1); o2.stop(t+5.1); }
  if(kind==='swallow'){ const o=AC.createOscillator(); o.type='sine'; o.frequency.setValueAtTime(180,t); o.frequency.exponentialRampToValueAtTime(40,t+.5); const g=AC.createGain(); g.gain.setValueAtTime(.5,t); g.gain.exponentialRampToValueAtTime(.001,t+.7); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t+.75); const n=AC.createBufferSource(); n.buffer=noiseBuf(1); const f=AC.createBiquadFilter(); f.type='bandpass'; f.frequency.value=600; const ng=AC.createGain(); ng.gain.setValueAtTime(.25,t); ng.gain.exponentialRampToValueAtTime(.001,t+.4); n.connect(f); f.connect(ng); ng.connect(AC.destination); n.start(t); n.stop(t+.5); }
  const nz=sec=>{ const n=AC.createBufferSource(); n.buffer=noiseBuf(sec); return n; };
  const env=(g,t0,a,pk,d)=>{ g.gain.setValueAtTime(.0001,t0); g.gain.exponentialRampToValueAtTime(pk,t0+a); g.gain.exponentialRampToValueAtTime(.0001,t0+a+d); };
  const thud=(t0,f0,f1,pk,d)=>{ const o=AC.createOscillator(); o.type='sine'; o.frequency.setValueAtTime(f0,t0); o.frequency.exponentialRampToValueAtTime(f1,t0+d); const g=AC.createGain(); env(g,t0,.01,pk,d); o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0+d+.05); };
  const hit=(t0,type,f,q,pk,a,d,f2)=>{ const n=nz(a+d+.1); const fl=AC.createBiquadFilter(); fl.type=type; fl.frequency.setValueAtTime(f,t0); if(f2) fl.frequency.exponentialRampToValueAtTime(f2,t0+a+d); fl.Q.value=q; const g=AC.createGain(); env(g,t0,a,pk,d); n.connect(fl); fl.connect(g); g.connect(AC.destination); n.start(t0); n.stop(t0+a+d+.1); };
  if(kind==='tell'){ hit(t,'lowpass',240,1.2,.3,.25,.5,90); thud(t+.05,48,34,.35,.5); }
  if(kind==='break'){ hit(t,'highpass',2200,.8,.3,.004,.35); thud(t,180,90,.25,.25); }
  if(kind==='pit'){ hit(t,'bandpass',420,2.5,.45,.05,.6,200); thud(t+.95,70,32,.6,.5); hit(t+1.0,'bandpass',900,1.2,.12,.01,.35); }
  if(kind==='close'){ hit(t,'bandpass',300,2,.35,.05,.45,150); thud(t+.45,60,35,.45,.3); }
  if(kind==='stone'){ hit(t,'lowpass',700,.7,.25,.3,2.0,250); [110,138.6,164.8,220].forEach((f,i)=>{ const o=AC.createOscillator(); o.type='sine'; o.frequency.value=f*(1+(i-1.5)*.003); const g=AC.createGain(); g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.05,t+.9); g.gain.exponentialRampToValueAtTime(.0001,t+2.6); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t+2.7); }); for(let i=0;i<10;i++) hit(t+.2+Math.random()*1.8,'highpass',2500,1,.08,.003,.04); }
  if(kind==='slamPre'){ hit(t,'lowpass',200,.7,.18,.5,.25,900); }
  if(kind==='slam'){ thud(t,80,28,1,.7); hit(t,'lowpass',1400,.7,.7,.005,.6,90); }
  if(kind==='acid'){ hit(t+.2,'highpass',3200,.7,.22,.15,1.6); for(let i=0;i<14;i++) hit(t+.3+Math.random()*1.4,'highpass',4500,1,.06,.002,.03); }
  if(kind==='suck'){ hit(t,'bandpass',260,1.4,.45,1.5,.25,1500); setTimeout(()=>sfx('swallow'),1750); }
  if(kind==='gas'){ const o=AC.createOscillator(); o.type='sawtooth'; o.frequency.setValueAtTime(85,t+.15); o.frequency.exponentialRampToValueAtTime(55,t+1.05); const l=AC.createOscillator(); l.frequency.value=11; const lg=AC.createGain(); lg.gain.value=14; l.connect(lg); lg.connect(o.frequency); const f=AC.createBiquadFilter(); f.type='lowpass'; f.frequency.value=480; const g=AC.createGain(); env(g,t+.15,.05,.4,.95); o.connect(f); f.connect(g); g.connect(AC.destination); o.start(t+.15); l.start(t+.15); o.stop(t+1.3); l.stop(t+1.3); hit(t+.15,'bandpass',260,1,.2,.05,.9); }
  if(kind==='pulse'){ [0,.33].forEach((d,i)=>{ thud(t+d,58,36,i?.7:.9,.3); hit(t+d,'lowpass',160,.7,.25,.005,.15); }); }
  if(kind==='fire'){ hit(t,'bandpass',700,.9,.35,.25,.9,2600); for(let i=0;i<16;i++) hit(t+.2+Math.random()*1.3,'highpass',2000,1,.07,.002,.05); }
  if(kind==='tilt'){ const o=AC.createOscillator(); o.frequency.setValueAtTime(140,t); o.frequency.exponentialRampToValueAtTime(45,t+1.2); const g=AC.createGain(); g.gain.setValueAtTime(.4,t); g.gain.exponentialRampToValueAtTime(.001,t+1.3); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t+1.4); } }

/* ---------- Интро (видео) ---------- */
const introEl=document.getElementById('intro'),introVideo=document.getElementById('introVideo'),introImg=document.getElementById('introImg');
let introTimer=null;
function showIntro(){ introEl.classList.remove('gone'); document.getElementById('introKicker').textContent=M.kicker; document.getElementById('introTitle').innerHTML=TPL?(M.title||esc(TPL.title)):(M.kind==='hub'?'Устата на <b>Броренторм</b>':M.title); document.getElementById('introSub').innerHTML=M.sub;
  /* картината на предишната карта не стои под новото заглавие, докато новата се изтегли */
  if(introImg.getAttribute('src')!==M.img){ introImg.style.visibility='hidden'; introImg.onload=introImg.onerror=()=>{ introImg.style.visibility=''; }; introImg.src=M.img; } else if(introImg.complete) introImg.style.visibility='';
  /* видеото на предишната карта се спира наистина: иначе тръгва под новото заглавие, щом се изтегли */
  introVideo.oncanplay=introVideo.onended=introVideo.onerror=null; introVideo.classList.remove('show'); introVideo.pause(); if(introVideo.getAttribute('src')){ introVideo.removeAttribute('src'); try{ introVideo.load(); }catch(e){} } clearTimeout(introTimer);
  if(IS_PLAYER){ const hn=document.getElementById('introHint'); if(hn) hn.textContent=introHintText(); }
  introVideo.style.objectFit=M.vfit||'cover';
  if(M.video){ introVideo.src=M.video; introVideo.loop=false; introVideo.oncanplay=()=>{ introVideo.classList.add('show'); introVideo.play().catch(()=>{}); }; introVideo.onended=()=>{ if(IS_PLAYER) hideIntro(); else introVideo.classList.remove('show'); }; introVideo.onerror=()=>{ introVideo.classList.remove('show'); if(IS_PLAYER) introTimer=setTimeout(hideIntro,9000); }; } else if(IS_PLAYER) introTimer=setTimeout(hideIntro,9000); }
/* подсказката под заглавието при играчите: според нивото (hint) и според това дали екранът е с пръст или с мишка */
function introHintText(){ const h=M.hint; if(typeof h==='string') return h; if(h&&typeof h==='object') return (TOUCH?h.touch:h.mouse)||h.touch||h.mouse||'';
  if(noMoves()) return TOUCH?'Докоснете нещо в сцената, за да го разгледате. „Сочи“ показва на всички къде гледате; задържане на празно място праща сигнал.':'Кликнете върху нещо в сцената, за да го разгледате. „Сочи“ или Shift + мишката показва на всички къде гледате.';
  return TOUCH?'Влачете пулчетата си с пръст — Водещият вижда пътя ви. „Сочи“ показва на всички къде гледате; задържане на празно място праща сигнал.':'Влачете пулчетата си — Водещият вижда пътя ви. „Сочи“ или Shift + мишката показва на всички къде гледате.'; }
function hideIntro(){ introEl.classList.add('gone'); setTimeout(()=>{ introVideo.pause(); },1200); }

/* ---------- Панел ---------- */
const $=s=>document.querySelector(s);
function stLabel(s){ return {hidden:'скрит',spotted:'открит',triggered:'задействан',disarmed:'обезвреден'}[s]; }
function buildAll(){ buildPReq(); buildSave(); buildScene(); buildTraps(); buildTokens(); buildDice(); buildLog(); syncTools(); updateAlarm(); buildMapSwitch(); }
function buildMapSwitch(){ const el=document.getElementById('mapSwitch'); el.innerHTML=MAP_ORDER.map(id=>`<button class="${M.id===id?'on':''}" onclick="goMap('${id}')">${TPL?(MAPS[id].kind==='hub'?'⌂ ':'⚔ ')+(MAPS[id].tab||MAPS[id].title||id):(id==='hub'?'⌂ Хъб':'⚔ '+(MAPS[id].tab||'Зона '+id.replace('z','')))}</button>`).join('');  if(typeof fitTopbar==='function') fitTopbar(); }
let resetArmed=false;
function buildScene(){ if(IS_PLAYER) return; const el=$('#p-scene'); const ms=MS(); let h='';
  /* кука scene(): нивото само пише раздел „Сцена“. Ядрото слага най-горе общия ред (Интро · Целият изглед · Нулирай) и после неговия HTML — без стъпки, зони и настройки. */
  { let own; try{ own=hook('scene'); }catch(e){ console.warn('scene',e); } if(typeof own==='string'){ el.innerHTML=`<div class="row"><button class="btn sm" onclick="showIntro()">🎬 Интро</button><button class="btn sm" onclick="fit();pushCam('fit')" title="Връща твоя и екрана на играчите към цялата картина">⤢ Целият изглед</button><button class="btn sm ${resetArmed?'danger':'warn'}" onclick="resetAll()">${resetArmed?'Сигурен? Нулирай!':'Нулирай всичко'}</button></div>`+own; return; } }
  if(M.kind==='hub'){ const zs=M.zones; const steps=hubSteps(); const ci=steps?stepIdx():-1;
    h+=`<div class="row"><button class="btn sm" onclick="showIntro()">🎬 Интро</button><button class="btn sm" onclick="fit();pushCam('fit')" title="Връща твоя и екрана на играчите към цялата картина">⤢ Целият изглед</button><button class="btn sm ${resetArmed?'danger':'warn'}" onclick="resetAll()">${resetArmed?'Сигурен? Нулирай!':'Нулирай всичко'}</button></div>`;
    if(steps&&zs[ci]) h+=`<div class="card" style="border-color:var(--gold)"><div class="zhead"><div class="ticon">📍</div><div class="tname">Стъпка ${zs[ci].n} от ${zs.length} — ${zs[ci].name}</div></div><p class="muted" style="margin:6px 0 0">Този екран само показва докъде е стигнало партито. Капаните и пулчетата са на battle map-овете.</p><div class="row"><button class="btn sm" ${ci===0?'disabled':''} onclick="stepMove(-1)">◀ Назад</button><button class="btn sm ok" ${ci===zs.length-1?'disabled':''} onclick="stepMove(1)">Напред ▶</button></div></div>`;
    zs.forEach((z,j)=>{ const act=ms.zoneActive===z.id; h+=`<div class="card zone ${act?'active':''}" onclick="setActiveZone('${z.id}')"><div class="zhead"><div class="znum">${z.n}</div><div class="zname">${z.name}</div>${z.battle&&MAPS[z.battle]?`<button class="btn sm ok" onclick="event.stopPropagation();${steps?`setStep('${z.id}');`:''}goMap('${z.battle}')">⚔ ${TPL?(MAPS[z.battle].tab||MAPS[z.battle].title||'Карта'):'Battle map'}</button>`:''}${steps?`<span class="pill ${j===ci?'rev':''}">${j<ci?'минато':j===ci?'тук':'предстои'}</span>`:''}</div>`;
      if(act) h+=`<div class="readaloud">${z.read}</div><div class="dmnote">${z.dm}</div><div class="row">${!steps||j===ci?'':`<button class="btn sm ok" onclick="event.stopPropagation();setStep('${z.id}')">📍 Партито е тук</button>`}<button class="btn sm" onclick="event.stopPropagation();flyToZone('${z.id}');pushCam('${z.id}')">🎥 Насочи екраните</button></div>`;
      h+=`</div>`; });
    el.innerHTML=h; return; }
  h+=`<div class="row">${FOG?`<button class="btn sm" onclick="revealAll(true)">Разкрий всичко</button><button class="btn sm danger" onclick="revealAll(false)">Скрий всичко</button>`:''}<button class="btn sm" onclick="showIntro()">🎬 Интро</button><button class="btn sm ${resetArmed?'danger':'warn'}" onclick="resetAll()">${resetArmed?'Сигурен? Нулирай!':'Нулирай всичко'}</button></div>`;
  if(M.kind==='hub'){ h+=`<div class="card"><div class="zhead"><div class="ticon">👁</div><div class="tname">Погледът</div><span class="pill">${S.beam?'':'в покой'}</span></div><div class="row"><button class="btn sm warn" onclick="startBeam()">Сканиране сега</button><button class="btn sm ${autoBeam?'on':''}" onclick="toggleAutoBeam()">${autoBeam?'⏹ Спри авто (45 с)':'▶ Авто на 45 с'}</button></div></div>`; }
  if(S.alarm) h+=`<div class="card" style="border-color:#5a2a26"><div class="zhead"><div class="ticon">🔔</div><div class="tname">Преглъщане — ${S.alarm.rounds} рунда</div></div><div class="row"><button class="btn sm danger" onclick="alarmTick()">− Рунд</button><button class="btn sm" onclick="alarmStop()">Спри</button></div></div>`;
  if(S.riddle==='asked') h+=`<div class="card" style="border-color:#1f5a38"><div class="zhead"><div class="ticon">🗣</div><div class="tname">Гатанката е зададена</div></div><p class="muted">Отговор: <b>храната</b> (хапка, ядене — всичко, което се яде).</p><div class="row"><button class="btn sm ok" onclick="answerRiddle('right')">✓ Верен</button><button class="btn sm danger" onclick="answerRiddle('wrong')">✗ Грешен</button><button class="btn sm warn" onclick="answerRiddle('silent')">… Мълчание</button></div></div>`;
  M.zones.forEach(z=>{ const zs=ms.zones[z.id]; const act=ms.zoneActive===z.id; h+=`<div class="card zone ${act?'active':''}" onclick="setActiveZone('${z.id}')"><div class="zhead"><div class="znum">${z.n}</div><div class="zname">${z.name}</div>${z.battle?`<button class="btn sm ok" onclick="event.stopPropagation();goMap('${z.battle}')">⚔ Battle map</button>`:''}${FOG?`<span class="pill ${zs.rev?'rev':''}">${zs.rev?'разкрита':'в мъгла'}</span>`:''}</div>`;
    if(act){ h+=`<div class="readaloud">${z.read}</div><div class="dmnote">${z.dm}</div><div class="row">${FOG?`<button class="btn sm ${zs.rev?'':'ok'}" onclick="event.stopPropagation();revealZone('${z.id}',${!zs.rev})">${zs.rev?'Скрий зоната':'Разкрий зоната'}</button>`:''}<button class="btn sm" onclick="event.stopPropagation();flyToZone('${z.id}');pushCam('${z.id}')">🎥 Насочи екраните</button>${!TPL&&z.id==='z4'?`<button class="btn sm warn" onclick="event.stopPropagation();triggerTrap('t4')">🗣 Гласът</button>`:''}${!TPL&&z.id==='z7'?`<button class="btn sm" onclick="event.stopPropagation();speak(VOICE.enter)">🗣 „Топло е, нали?“</button><button class="btn sm ok" onclick="event.stopPropagation();nextMap()">Към гърлото →</button>`:''}${!TPL&&z.id==='b3'?`<button class="btn sm ok" onclick="event.stopPropagation();setStep('st2');goMap('hub')">↑ Към стълбите (хъб, стъпка 2)</button>`:''}</div>`; const tr=M.traps.filter(t=>t.zone===z.id); if(tr.length) h+=`<h4>Капани в зоната</h4>`+tr.map(t=>`<div class="muted" style="margin:3px 0">${t.icon} ${t.name} — <span class="tstate ${ms.traps[t.id].state}">${stLabel(ms.traps[t.id].state)}</span></div>`).join(''); }
    h+=`</div>`; });
  h+=`<h4>Настройки</h4><div class="card"><div class="kv"><div>Грид (px)</div><div><input type="range" min="20" max="140" value="${ms.gridPx}" oninput="MS().gridPx=+this.value;save()"></div><div>Фута на клетка</div><div><input type="number" value="${S.scaleFt}" onchange="S.scaleFt=+this.value;save(true)"></div></div><p class="muted">Клавиши: <kbd>G</kbd> грид · <kbd>R</kbd> линийка · <kbd>E</kbd> редакция · <kbd>H</kbd> панел · <kbd>1</kbd>–<kbd>7</kbd> зона · <kbd>0</kbd> събери</p></div>`;
  el.innerHTML=h; }
function revealZone(id,rev){ const z=M.zones.find(z=>z.id===id); const ms=MS(); ms.zones[id].rev=rev; if(!rev) ms.allRev=false; fogRebuild(); fogSave(); if(rev) log(`Зона ${z.n} „${z.name}“ е разкрита.`); buildScene(); }
function revealAll(rev){ const ms=MS(); M.zones.forEach(z=>{ ms.zones[z.id].rev=rev; }); ms.allRev=rev; ms.strokes=[]; fogRebuild(); fogSave(); buildScene(); }
function pushCam(zid){ liveOut('cam',{cid:CID,zone:zid,ts:Date.now()}); }
function resetAll(){ if(!resetArmed){ resetArmed=true; toast('Натисни още веднъж за потвърждение.'); buildScene(); setTimeout(()=>{resetArmed=false;buildScene()},4000); return; } resetArmed=false; { const rv=Math.max(S.rev|0,maxRev); S=freshState(); S.rev=rv; } switchMap(homeMap(),false); fogSave(); save(true); buildAll(); }
function nextMap(){ speak('Нататък, парчета. Гърлото е дълго, а ние сме търпеливи.'); log('<span class="good">Партито влиза в Гърлото — Карта II (предстои).</span>','good'); }
let openTrapId=null;
function buildTraps(){ if(IS_PLAYER) return; const el=$('#p-traps'); const ms=MS(); let h=`<p class="muted">Клик на маркер върху картата или тук. Играчите виждат само откритите, задействаните и обезвредените капани.</p>`;
  const lvPanel=hook('panel'); if(lvPanel!=null){ h=lvPanel; } else if(M.plates&&!M.plates.none&&ms.hungry){ const pt=ms.ptype||{}; const hc=ms.hungry.filter(isHungry).length; const cnt={}; ms.hungry.forEach(k=>{ const t=pt[k]; cnt[t]=(cnt[t]||0)+1; });
    h+=`<div class="card" style="border-color:#5a4320"><div class="zhead"><div class="ticon">⬚</div><div class="tname">Плочите</div><span class="pill">гладни ${hc} · глад ${ms.hunger||0} · рунд ${ms.round||0}</span></div>`;
    h+=`<div class="row" style="gap:4px">${PT_ORDER.map(t=>`<span class="pill" title="${PT[t].name}" style="border-color:${PT[t].col}66;color:${PT[t].col}">${PT[t].icon} ${cnt[t]||0}</span>`).join('')}</div>`;
    if((ms.pend||[]).length) h+=`<p style="margin:8px 0 0;font-size:12px;color:#f3c977">⏳ Чака спасително хвърляне: ${ms.pend.map(p=>{ const s=pendSpec(p); return s.icon+' '+s.name; }).join(' · ')} — виж прозореца върху картата.</p>`;
    if(selPlate){ const [c,r]=keyCR(selPlate); const isH=ms.hungry.includes(selPlate); const type=pt[selPlate]; const P=isH?(PT[type]||PT.pit):null; const hg=isHungry(selPlate);
      h+=`<div class="card" style="margin-top:10px;${P?`border-color:${P.col}`:''}"><div class="zhead"><div class="ticon">${P?P.icon:'⬚'}</div><div class="tname">Плоча ${c+1} / ${r+1} — ${P?P.name:'обикновена'}</div><span class="tstate ${hg?'triggered':'disarmed'}">${hg?'гладна':isH?'сита':'безопасна'}</span></div>`;
      if(P) h+=`<div class="kv"><div>Признак</div><div>${P.tell}</div><div>Ефект</div><div>${P.eff}</div><div>Спасително</div><div><b>${P.ab} DC ${P.dc}</b>${P.dmg?` · ${P.dmg} ${P.dt}`:''}</div></div>`;
      h+=`<div class="row"><button class="btn sm" onclick="plateAction('${selPlate}','inspect')">🔍 Разчитане</button><button class="btn sm" onclick="plateAction('${selPlate}','object')">🪨 Предмет</button><button class="btn sm ok" onclick="plateAction('${selPlate}','feed')">🍖 Храна</button>${hg?`<button class="btn sm danger" onclick="triggerPlate('${selPlate}',{})">⚡ Задействай</button>`:''}${isH&&!hg?`<button class="btn sm warn" onclick="plateAction('${selPlate}','unsate')">↺ Пак гладна</button>`:''}</div>`;
      h+=`<div class="row" style="gap:4px"><span class="muted" style="align-self:center">Тип:</span>${PT_ORDER.map(t=>`<button class="btn sm ${isH&&type===t?'on':''}" title="${PT[t].name}" onclick="setPlateType('${selPlate}','${t}')">${PT[t].icon}</button>`).join('')}${isH?`<button class="btn sm" title="Направи безопасна" onclick="setPlateType('${selPlate}',null)">⬚</button>`:''}</div></div>`; }
    else h+=`<p class="muted" style="margin-top:8px">Кликни плоча на картата. Щом пулче стъпи на гладна плоча, върху картата излиза прозорец със спасителното хвърляне и DC — след хвърлянето натисни ✓ Успех или ✗ Провал и анимацията се разиграва според изхода.</p>`;
    if((ms.hz||[]).length) h+=`<h4>Активни ефекти</h4>`+ms.hz.map(z=>`<div class="tok"><div class="tokname">${HZN[z.k]||z.k} <span class="muted">${hzWhere(z)}</span></div><span class="muted">${z.rounds>0?z.rounds+' р.':'∞'}</span>${z.k==='sealed'?`<button class="btn sm warn" onclick="breakSealed('${z.id}')">⛏ Разбий</button>`:''}<button class="btn sm" onclick="removeHz('${z.id}')">✕</button></div>`).join('');
    h+=`<div class="row"><button class="btn sm ok" onclick="nextRound()">▶ Следващ рунд</button><button class="btn sm" onclick="MS().hunger=Math.max(0,(MS().hunger||0)-1);save(true);buildTraps()">Глад −</button><button class="btn sm" onclick="MS().hunger=(MS().hunger||0)+1;save(true);buildTraps()">Глад +</button><button class="btn sm ${showTypes?'on':''}" onclick="showTypes=!showTypes;buildTraps()">👁 Типове</button><button class="btn sm ${S.cine===false?'':'on'}" title="Екранът за играчите приближава капана, докато траят хвърлянето и анимацията" onclick="S.cine=(S.cine===false);save(true);buildTraps()">🎥 Кино-камера</button><button class="btn sm warn" onclick="askReshuffle()">🔀 Коремът се обръща</button></div></div>`; }
  M.zones.forEach(z=>{ const tr=M.traps.filter(t=>t.zone===z.id); if(!tr.length) return; h+=`<h4>${z.n}. ${z.name}</h4>`; tr.forEach(t=>{ const st=ms.traps[t.id].state; const op=openTrapId===t.id; h+=`<div class="card trap ${st} ${op?'open':''}" id="tr-${t.id}"><div class="thead" onclick="toggleTrap('${t.id}')"><div class="ticon">${t.icon}</div><div class="tname">${t.name}</div><span class="tstate ${st}">${stLabel(st)}</span></div><div class="tbody"><p>${t.desc}</p><div class="kv"><div>Откриване</div><div>${t.detect}</div><div>Задействане</div><div>${t.trigger}</div><div>Ефект</div><div>${t.effect}</div><div>Обезвреждане</div><div>${t.disarm}</div>${t.dmg?`<div>Щета</div><div><b>${t.dmg}</b>${t.save?` · ${t.save}`:''}</div>`:''}</div><div class="row"><button class="btn sm warn" onclick="setTrapState('${t.id}','spotted')">👁 Открит</button>${t.fx==='safe'?'':`<button class="btn sm danger" onclick="triggerTrap('${t.id}')">⚡ Задействай</button>`}<button class="btn sm ok" onclick="setTrapState('${t.id}','disarmed')">✓ Обезвреден</button><button class="btn sm" onclick="setTrapState('${t.id}','hidden')">↺ Скрий</button><button class="btn sm" onclick="flyToTrap('${t.id}')">🎯</button>${t.fx==='statue'&&M.plates?`<button class="btn sm ${ms.gaze&&ms.gaze[t.id]?'on':''}" onclick="setGaze('${t.id}',${!(ms.gaze&&ms.gaze[t.id])})">👁 Погледът е разчетен</button>`:''}</div></div></div>`; }); });
  el.innerHTML=h; }
function toggleTrap(id){ openTrapId=openTrapId===id?null:id; buildTraps(); }
function openTrap(t){ if(IS_PLAYER) return; openTrapId=t.id; showPane('traps'); buildTraps(); const el=document.getElementById('tr-'+t.id); if(el) el.scrollIntoView({behavior:'smooth',block:'center'}); }
function flyToTrap(id){ const st=MS().traps[id]; const aw=vw-sideW(); const s=Math.max(cam.s,M.kind==='battle'?1.2:2.2); flyTo(aw/2-st.x*W*s,vh/2-st.y*H*s,s); }
function condRow(t){ const cd=t.cond||{}; const B=[['prone','prone'],['rest','rest'],['poison','poison'],['grab','grab'],['pit',cd.pit===2?'sealed':'pit'],['stone',cd.stone===2?'stone':'kneel']]; return `<div class="condrow">${B.map(([k,ic])=>`<button class="cchip ${cd[k]?'on':''}" style="--c:${COND[ic].col}" title="${COND[ic].rule}${k==='pit'?' (втори клик: Затворен)':k==='stone'?' (втори клик: Вкаменен)':''}" onclick="toggleCond('${t.id}','${k}')">${condSvg(ic,14)}<span>${COND[ic].lab}</span></button>`).join('')}</div>`; }
function buildTokens(){ if(IS_PLAYER) return; const el=$('#p-tokens'); const ms=MS(); let h=`<h4>Партито</h4>`; ms.tokens.filter(t=>t.type==='pc').forEach(t=>{ h+=`<div class="tok"><div class="tokdot" style="background:${t.color}">${t.ini}</div><div class="tokname">${t.name}</div><button class="btn sm ${t.hidden?'':'on'}" onclick="toggleHide('${t.id}')">${t.hidden?'скрит':'видим'}</button><button class="btn sm" onclick="centerTok('${t.id}')">🎯</button></div>`+condRow(t); });
  const npcs=ms.tokens.filter(t=>t.type==='npc'); h+=`<h4>Същества</h4>`; if(!npcs.length) h+=`<p class="muted">Няма същества на картата.</p>`;
  npcs.forEach(t=>{ const info=hook('tokenInfo',t); h+=`<div class="tok"><div class="tokdot" style="background:${t.color}">${esc(t.ini)}</div><div class="tokname">${esc(t.name)}</div><div class="hp"><input type="number" value="${t.hp}" onchange="setHp('${t.id}',+this.value)">/${t.max}</div><button class="btn sm ${t.hidden?'':'on'}" title="Скрито същество не се вижда на екрана на играчите" onclick="toggleHide('${t.id}')">${t.hidden?'скрит':'видим'}</button><button class="btn sm" onclick="centerTok('${t.id}')">🎯</button><button class="btn sm danger" title="Махни от картата" onclick="askRemoveTok('${t.id}')">✕</button></div>`+(info?`<div class="tokinfo">${info}</div>`:'')+condRow(t); });
  /* описанието и бутоните за съществата идват от нивото (кука mobs); Каменният поклонник остава само където нивото каже pilgrims:true */
  const mobs=hook('mobs'); const pil=mobs==null&&!!M.pilgrims&&!TPL;
  h+=`<div class="row mobadd">${pil?`<button class="btn sm" onclick="spawnCreature(1,.5*W,.86*H,null,null,{hidden:spawnHidden})">+ Каменен поклонник</button>`:''}<input type="text" id="newTokName" maxlength="28" placeholder="име на ново същество" style="width:150px"><button class="btn sm" onclick="addCustomTok()">+ Добави</button><button class="btn sm ${spawnHidden?'on':''}" title="Новите същества се появяват скрити за играчите — за засада. После „скрит → видим“ до името." onclick="spawnHidden=!spawnHidden;buildTokens();if(M.hooks.panel)buildTraps()">${spawnHidden?'◌ новите: скрити':'● новите: видими'}</button><button class="btn sm" onclick="gatherParty()">Събери партито в началото</button></div>`;
  if(mobs!=null) h+=mobs; else if(pil) h+=`<div class="card" style="margin-top:12px">${CREATURE.html}</div>`; el.innerHTML=h; }
function toggleHide(id){ const t=MS().tokens.find(t=>t.id===id); if(!t) return; t.hidden=!t.hidden; if(t.hidden){ delete t.walk; if(MS().trails) delete MS().trails[t.id]; } save(true); buildTokens(); if(M.hooks.panel) buildTraps(); }
/* 0 точки живот: нивото казва какво става (кука tokenDown); без нея — общо съобщение, а за Каменния поклонник — неговото правило */
function setHp(id,v){ const t=MS().tokens.find(t=>t.id===id); if(!t) return; const was=t.hp; t.hp=v; save(true);
  if(v<=0&&!(was<=0)){ const r=hook('tokenDown',t); if(typeof r==='string') log(r,'good'); else if(r===undefined) log(isPilgrim(t)?`${esc(t.name)} пада на 0 — коленичи отново (Каменна молитва).`:`${esc(t.name)} пада на 0 точки живот.`,'good'); }
  buildTokens(); if(M.hooks.panel) buildTraps(); }
function removeTok(id){ MS().tokens=MS().tokens.filter(t=>t.id!==id); if(MS().trails) delete MS().trails[id]; save(true); buildTokens(); if(M.hooks.panel) buildTraps(); }
function askRemoveTok(id){ const t=MS().tokens.find(t=>t.id===id); if(!t) return; askConfirm({icon:'✕',title:`Махаш „${esc(t.name)}“ от картата?`,text:'„↶ Назад“ го връща.',yes:'✕ Махни',onYes:()=>removeTok(id)}); }
function centerTok(id){ const t=MS().tokens.find(t=>t.id===id); const aw=vw-sideW(); const s=Math.max(cam.s,1.8); flyTo(aw/2-t.x*s,vh/2-t.y*s,s); }
function addCustomTok(){ const name=String((document.getElementById('newTokName')||{}).value||'').trim().slice(0,28)||'Същество'; const [x0,y0]=toWorld((vw-sideW())/2,vh/2); const [x,y]=freeSpot(Math.max(0,Math.min(W,x0)),Math.max(0,Math.min(H,y0))); MS().tokens.push({id:'c'+Date.now().toString(36)+Math.floor(Math.random()*1e4),name,ini:name.slice(0,2),color:'#c9a24c',type:'npc',x:M.kind==='battle'?x:snap(x,'x'),y:M.kind==='battle'?y:snap(y,'y'),hp:10,max:10,hidden:spawnHidden}); save(true); buildTokens(); if(M.hooks.panel) buildTraps(); }
function gatherParty(){ MS().tokens.filter(t=>t.type==='pc').forEach((t,i)=>{ const idx=PCS.findIndex(p=>p.id===t.id); const [x,y]=M.start(idx); t.x=x*W; t.y=y*H; }); save(true); }
function buildDice(){ if(IS_PLAYER) return; const el=$('#p-dice'); el.innerHTML=`<div class="dres" id="dres">—<small>хвърли</small></div><div class="dice">${[4,6,8,10,12,20,100].map(d=>`<button onclick="doRoll('1d${d}')">d${d}</button>`).join('')}<button onclick="doRoll('1d20',1)" title="Предимство: по-голямото от две хвърляния">d20 ▲</button><button onclick="doRoll('1d20',-1)" title="Затруднение (неизгодна позиция): по-малкото от две хвърляния">d20 ▼</button></div><div class="row"><input type="text" id="dexpr" placeholder="напр. 4d10+2" style="flex:1" onkeydown="if(event.key==='Enter')doRoll(this.value)"><button class="btn" onclick="doRoll(document.getElementById('dexpr').value)">Хвърли</button></div><h4>Бързи проверки</h4><div class="row">${['Възприятие 14','Религия 13','Атлетика 13','Ловкост 13','Мъдрост 15','Скритост 14'].map(s=>`<span class="pill">${s}</span>`).join('')}</div><p class="muted">Щетите на капаните се хвърлят автоматично при „Задействай“ и отиват в Хрониката.</p>`; }
function doRoll(expr,adv){ let r=roll(expr); if(!r){ toast('Формат: 2d6+3'); return; } let txt=`${r.total}`; let sub=`${expr}${r.rolls.length>1?' · '+r.rolls.join(' + ')+(r.mod?(r.mod>0?' + ':' − ')+Math.abs(r.mod):''):''}`; if(adv){ const r2=roll(expr); const best=adv>0?Math.max(r.total,r2.total):Math.min(r.total,r2.total); sub=`${adv>0?'предимство':'затруднение'} · ${r.total} / ${r2.total}`; txt=`${best}`; r.total=best; } const el=document.getElementById('dres'); if(el) el.innerHTML=`${txt}<small>${sub}</small>`; log(`🎲 ${expr}${adv?(adv>0?' (предимство)':' (затруднение)'):''}: <b>${r.total}</b> <span class="muted">${sub}</span>`); }
function buildLog(){ if(IS_PLAYER) return; const el=$('#p-log'); el.innerHTML=`<div class="row"><button class="btn sm" onclick="askConfirm({icon:'🗒',title:'Изчистваш Хрониката?',text:'Всички записи изчезват. „↶ Назад“ ги връща.',yes:'Изчисти',onYes:()=>{S.log=[];save(true);buildLog()}})">Изчисти</button></div><div class="log">${(S.log||[]).slice().reverse().map(l=>`<div><span class="t">${l.t}</span><span class="${l.c}">${l.h}</span></div>`).join('')||'<p class="muted">Празно.</p>'}</div>`; }
function showPane(p){ document.querySelectorAll('#sideTabs button').forEach(b=>b.classList.toggle('on',b.dataset.p===p)); document.querySelectorAll('.pane').forEach(x=>x.classList.toggle('on',x.id==='p-'+p)); }
document.querySelectorAll('#sideTabs button').forEach(b=>b.onclick=()=>showPane(b.dataset.p));

/* ---------- Заявки от екрана на играчите (общи за всички нива) ----------
   Играчите не пишат състояние. Живото влачене върви по тема drag, а готовият ход или действие — като заявка (act),
   която записва водещият екран на Водещия. Повторенията през релетата се отсяват по номер (seq) и по номер на заявката (mid). */
function pSend(type,data){ if(type==='drag') liveOut('drag',{cid:CID,d:data}); else sendAct({type,data}); }
function pRecv(m){ if(!m||m.cid===CID||!m.data) return; const d=m.data;
  if(m.type==='drag'){ if(typeof d.seq==='number'){ if((PDSEQ[m.cid]||0)>=d.seq) return; PDSEQ[m.cid]=d.seq; }
    if(d.dm){ dmDragIn(d); return; } if(d.sh){ shapeDragIn(d); return; }
    if(d.end) delete PDRAG[d.tok]; else PDRAG[d.tok]=Object.assign({},d,{at:performance.now()}); }
  else if(m.type==='move') onPMove(d); }
function onPMove(d){ if(IS_PLAYER||!d||!d.mid||SEENMV.has(d.mid)) return; SEENMV.add(d.mid); if(SEENMV.size>4000) SEENMV.clear();
  if((S.mvDone||[]).includes(d.mid)||(S.preq||[]).some(q=>q.mid===d.mid)) return; if(d.map!==M.id) return; const pm=S.pmode||'auto'; if(pm==='off') return;
  /* пулче мести само екран с избран герой; при „Местят: само своето“ — само своето. Действията на нивата (зъб, лост…) не са пулчета и минават */
  if(!d.k){ if(!PCS.some(p=>p.id===d.by)) return; if((S.pown||'own')==='own'&&d.by!==d.tok) return; }
  if(pm==='ask'){ S.preq=(S.preq||[]).filter(q=>d.k?q.k!==d.k:(!!q.k||q.tok!==d.tok)); S.preq.push(d); save(true); buildPReq(); return; }
  if(d.k){ S.mvDone=(S.mvDone||[]).slice(-40); S.mvDone.push(d.mid); hook('playerAct',d); return; }
  applyPlayerMove(d); }
/* действие на ниво от екрана на играчите (зъб, лост…): спазва бутона „Играчите: свободно / с одобрение / спрени“ */
function playerAsk(k,data){ if(!IS_PLAYER) return false; const pm=S.pmode||'auto';
  if(pm==='off'){ toast('Водещият е спрял действията засега.'); return false; }
  if((S.preq||[]).some(q=>q.k===k)){ toast('Предишното действие чака Водещия.'); return false; }
  pSend('move',Object.assign({k,map:M.id,mid:k+Date.now().toString(36)+CID,by:(typeof MEID==='string'&&MEID)||'',byName:ME().name,cid:CID},data||{})); if(pm==='ask') toast('Изпратено — чака Водещия.'); return true; }
/* прозорец за потвърждение (долу на екрана) */
let askOpen=null;
function askConfirm(o){ askOpen=o||{}; const el=document.getElementById('toothAsk'); if(!el) return;
  el.innerHTML=`<div class="ta-win"><div class="ta-l">${askOpen.icon||'?'}</div><div class="ta-t"><b>${askOpen.title||''}</b><span>${askOpen.text||''}</span></div><div class="ta-b"><button class="btn danger" id="askYes" onclick="confirmAsk()">${askOpen.yes||'Да'}</button><button class="btn" onclick="closeAsk()">${askOpen.no||'Откажи'}</button></div></div>`; el.classList.add('show'); document.body.classList.add('asking'); }
function closeAsk(){ askOpen=null; document.body.classList.remove('asking'); const el=document.getElementById('toothAsk'); if(el){ el.classList.remove('show'); el.innerHTML=''; } }
function confirmAsk(){ const o=askOpen; if(!o) return; closeAsk(); if(o.onYes) o.onYes(); }
/* ново спасително хвърляне от ниво: видът е описан в pend:{...} на нивото */
function newPend(kind,toks,extra){ if(IS_PLAYER) return null; const ms=MS(); const p=Object.assign({id:newPid(),kind,t0:Date.now(),targets:(toks||[]).map(t=>({id:t.id,name:t.name,res:null}))},extra||{});
  if(!p.targets.length){ firePend(p); return p; }
  ms.pend=ms.pend||[]; ms.pend.push(p); const a=pendAnchor(p); const hid=(toks||[]).every(t=>t&&t.hidden)?1:0; pushFx('p_tell',a[0],a[1],hid?{n:p.targets.length,hid:1}:{n:p.targets.length}); const s=pendSpec(p);
  log(`⚠ ${s.icon} <b>${s.name}</b>: ${typeof s.kw==='string'&&s.kw?esc(s.kw).toLowerCase():'спасително'} <b>${s.ab}${(s.dc==null||s.logDc===false)?'':' DC '+s.dc}</b> — ${p.targets.map(t=>esc(t.name)).join(', ')}.`,'warn'); save(true); buildSave(); return p; }
/* Водещият влачи пулче: другите екрани го виждат на живо, без да чакат записа */
let dmDragT=0;
function dmDragOut(t){ const n=performance.now(); if(n-dmDragT<60) return; dmDragT=n; liveOut('drag',{cid:CID,d:{dm:1,tok:t.id,map:M.id,x:R1(t.x),y:R1(t.y),seq:++PSEQ}}); }
function dmDragIn(d){ if(!M||d.map!==M.id||!isFinite(d.x)||!isFinite(d.y)) return; if(drag&&drag.k==='tok'&&drag.t.id===d.tok) return; const t=MS().tokens.find(o=>o.id===d.tok); if(t){ t.x=d.x; t.y=d.y; } }
