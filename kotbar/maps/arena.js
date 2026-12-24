/* ============================================================
   Островът на Котбар · Арената с четирите пода
   Бойна карта 24×30 клетки по 5 фута. Подът е от 8×10 големи плочи (всяка 3×3 клетки), които се обръщат
   на вълна от центъра при „▶ Следващ рунд“: камък → шипове → лава → сняг → лед → шипове …
   Стените, шестте колони и ръбът към морето са еднакви във всички подове.
   Договорът с ядрото е в brorentorm-pages/LEVEL-API.md. Всички имена тук започват с arena / ARENA_.
   Числата (DC, щета, статистики на котките) и източниците им са в kotbar-ostrov.md.
   ============================================================ */

/* ---------- Геометрия ---------- */
const ARENA_COLS=24, ARENA_ROWS=30;
/* Подът върху работните картинки, в части от ширината/височината (печата го assets/src/arena_make.py) */
const ARENA_GEO={x0:.02539,x1:.9774,y0:.08193,y1:.89867};
/* Колоните: център в клетки и радиус; клетка е „върху колона“, ако центърът ѝ е в този кръг */
const ARENA_PIL=[[5.15,5.91],[18.81,5.91],[5.15,14.9],[18.81,14.9],[5.15,23.8],[18.81,23.8]], ARENA_PIL_R=1.75;
/* Подовете по реда на смяната. worst е най-тежкият елемент: само той действа в мига на смяната. */
const ARENA_FLOORS=[
  {id:'spikes',name:'Шипове',icon:'🦴',worst:'c',amb:[200,192,182]},
  {id:'lava',  name:'Лава',  icon:'🌋',worst:'g',amb:[176,134,118]},
  {id:'snow',  name:'Сняг',  icon:'❄', worst:'k',amb:[206,211,222]},
  {id:'ice',   name:'Лед',   icon:'🧊',worst:'t',amb:[190,204,224]}
];
const ARENA_AMB0=[212,206,198];
/* Маските: 30 реда по 24 знака, по клетки. Начертани са по картинките (assets/src/arena_preview_*.jpg ги показва наложени).
   шипове: s шипове · p яма · c плоча, която пропада        лава: l лава · g отвор на гейзер · (точка = базалт)
   сняг:   d дълбок сняг · r преспа · k пукнатина под снега   лед:  i лед · t тънък лед · b леден блок      точка = гол камък */
const ARENA_MASK={
 spikes:[
  '......sss...ppp...sss...',
  '......sss...ppp...sss...',
  '......sss...ppp...sss...',
  'sss......sss............',
  'sss......sss............',
  'sss......sss............',
  '.........pppcccsss......',
  '.........pppcccsss......',
  '.........pppcccsss......',
  'ssss.....sss......pppsss',
  'ssss.....sss......pppsss',
  'ssss.....sss......pppsss',
  '......ccc...sss.........',
  '......ccc...sss.........',
  '......ccc...sss.........',
  '............ppp.........',
  '............ppp.........',
  '............ppp.........',
  'sss...ssssss......sss...',
  'sss...ssssss......sss...',
  'sss...ssssss......sss...',
  '......ppp...ccc......sss',
  '......ppp...ccc......sss',
  '......ppp...ccc......sss',
  '............sss.........',
  '............sss.........',
  '............sss.........',
  'sss...sss......ppp...sss',
  'sss...sss......ppp...sss',
  'sss...sss......ppp...sss',
 ],
 lava:[
  '...ll..lllllllllllll....',
  '.lll.llllllll..ll.lllll.',
  '.ll..lllll.ll.llll...ll.',
  '.ll...lll..gg.llll..lll.',
  'lll.ll.lll...lllllll.ll.',
  '.llllll.ll..llllllll.l..',
  '.l..lll.....llll.lll..l.',
  '....ll..lll..lll.lll.lll',
  '..ll...lllll..lll...lll.',
  '...llllllll..llllllll...',
  'lll.ll.ll...llll.l..lll.',
  'llll...ll.lll..gg..llll.',
  '.lll...gg.llll.gg...lll.',
  '.l..lll...lllll..lll.ll.',
  '.l.llll.ll...lll.lll.ll.',
  '.l..lll.llll.....lll.lll',
  '.l..ll.llll..lll..ll.ll.',
  '.ll...llll..lllll...lll.',
  '.llll..ll...llllllllllll',
  'lllll..lllll..lllllllll.',
  'llll..llllll....ll..ll..',
  'lll...lllll..lll.....l..',
  '.ll.lll.l..lllll.lll.lll',
  '.l.llll.ll.lllll.lll.lll',
  'll.llll.lll..lll.lll.ll.',
  'lll.ll.lll.ll.ll.lll.ll.',
  'llll..lll..gglllll..lll.',
  '.llll.lllllllll....lll..',
  'llllllll.llllll..lllll.l',
  'l..lllll.....llllllll..l',
 ],
 snow:[
  'dddddddrrrrddddddddddddd',
  'dddddddrrrrddddkd..ddddd',
  'dddddddrrrrdddkkd..ddddd',
  'ddddddddddddkkkddddddddd',
  'ddddddddddkkkddddddddddd',
  'ddddddddddkddrrrdddddddd',
  'ddddddddkkkddrrrdddddddd',
  'dddddddkkddddrrrdddddddd',
  'dddddddddddddddddddddddd',
  'drrrrrdddddddd...ddddddd',
  'drrrrrddddddddd..ddkkkdd',
  'dddddddddddrrrdddkkkdddd',
  'dddddddddddrrrddkkdddddd',
  'dddddddddddrrrdkdddddddd',
  'ddddddddddddddkkdddddddd',
  'dddddddddddddkkddddddddd',
  'ddddddddddddkkdddddddddd',
  'dddddd..ddddddddddrrrrrd',
  'dddddd..ddddddddddrrrrrd',
  'dddddd.dddddddddddrrrrrd',
  'ddddddddddkddddddddddddd',
  'dddddddddkkddddddddddddd',
  'ddddddddkkdddddddddddddd',
  'ddddddddkdddrrrddddddddd',
  'ddddddddkdddrrrddddddddd',
  'dddddddkkdddrrrddddddddd',
  'ddddddkkdddddddddddddddd',
  'drrrrrrddddddddd...ddddd',
  'drrrrrrddddddddddddddddd',
  'dddddddddddddddddddddddd',
 ],
 ice:[
  'iiiiiiiiiiiiiiiiiiiiiiii',
  'iiiiiiiiiiiiitttttiiiiii',
  'iiiiiiibbiiiitttttiiiiii',
  'iiiiiiiibbiiiiiiiiiiiiii',
  'iiiiiiiiibiiiiiiiiiiiiii',
  'iiiiiiiiiiiiiibbiiiiiiii',
  'iiiiiiiiiiiiibbiiiiiiiii',
  'iiiiiiiiiiiiiiiiiiiiiiii',
  'iiiiiiiiiiiiiiiiiiiiiiii',
  'iibbiitttiibbiiiiiiiiiii',
  'iibbbitttibbbbiiiiiiiiii',
  'iiiiiiiiiibbbiibbiiiiiii',
  'iiiiiiiiiiibiiibbiiiiiii',
  'iiiiiiiiiiiiiiiiiiiiiiii',
  'iiiiiiiiiiiiiiiiiiiiiiii',
  'iiiiiiiiiiiiiiiiiiiiiiii',
  'iiiiiiiibbiittttiiiiiiii',
  'iiiiiiibbbiittttiiiiiiii',
  'iiiiiiibbiiiiiiiiiiiiiii',
  'iibbbiiiiiiiiiibbbiiiiii',
  'iibbiiiiiiiiiibbbiiiiiii',
  'iiiiiiiiiiiiiibbiiiiiiii',
  'iiiiiiiiiiiiiiiiiiiiiiii',
  'iiiiiiiiiiiiiiiiiiiiiiii',
  'iiiiiitttiiibbiiiiiiiiii',
  'iiiiiitttiiibbbiiiiiiiii',
  'iiiiiitttiiiibbiiiiiiiii',
  'iiiiiiiiiiiiiiiiiiiiiiii',
  'iiiiiiiiiiiiiiiiiiiiiiii',
  'iiiiiiiiiiiiiiiiiiiiiiii',
 ],
};
/* Димът над лавата: център в клетки и радиус. Не е в маската, защото се носи над лава и над базалт. */
const ARENA_SMOKE=[[17,1.6,1.7],[7.8,9.4,1.6],[1.9,19,1.7],[17,18.6,1.7]];

/* ---------- Какво прави всяка клетка ----------
   Действа, когато същество влезе в нея за пръв път в рунда или започне хода си там (DMG 2024, Environmental Effects).
   flip: действа само в мига на смяната. opens: целият къс (плоча, парче тънък лед, пукнатина) се отваря за всички върху него.
   Числата са за нива 5–10 (DMG 2024, „Building a Trap“: досаден DC 12–14 и 2d10; смъртоносен DC 15–17 и 4d10; със състояние — по-малко щета). */
const ARENA_FX={
  s:{icon:'🦴',name:'Шиповете',kick:'Кост от пода',col:'#d9cdb0',ab:'Ловкост',dc:13,dice:['2d10'],dt:'пронизваща',half:true,
     eff:'Труден терен. <b>Провал:</b> пълна щета. <b>Успех:</b> половин щета.'},
  p:{icon:'🕳',name:'Ямата',kick:'Яма с шипове на дъното',col:'#c98f6a',ab:'Ловкост',dc:13,dice:['2d6','2d8'],dt:'удар от падането и пронизваща',half:false,prone:1,down:1,
     eff:'<b>Провал:</b> пада 20 фута върху шиповете и е Повален на дъното; нагоре са 20 фута катерене. <b>Успех:</b> хваща се за ръба и остава горе.'},
  c:{icon:'🕳',name:'Пропадащата плоча',kick:'Плочата поддава',col:'#ffb04a',ab:'Ловкост',dc:15,dice:['2d6','2d8'],dt:'удар от падането и пронизваща',half:false,prone:1,down:1,opens:1,
     eff:'Цялата плоча (15 × 15 фута) пропада под всички върху нея. <b>Провал:</b> пада 20 фута върху шипове, Повален на дъното. <b>Успех:</b> отскача на здравия камък до ръба.'},
  l:{icon:'🌋',name:'Лавата',kick:'Течащ камък',col:'#ff8a3c',ab:'Ловкост',dc:15,dice:['4d10'],dt:'огън',half:true,
     eff:'<b>Провал:</b> пълна щета. <b>Успех:</b> половин щета.'},
  g:{icon:'♨',name:'Гейзерът',kick:'Отворът изригва',col:'#ffd24a',ab:'Ловкост',dc:15,dice:['3d10'],dt:'огън',half:true,prone:1,push:2,flip:1,air:1,
     eff:'За всеки до 5 фута от отвора и до 30 фута над него. <b>Провал:</b> пълна щета, отхвърлен 10 фута от отвора и Повален (летящият пада). <b>Успех:</b> половин щета, остава на място.'},
  i:{icon:'🧊',name:'Ледът',kick:'Хлъзгав лед',col:'#9fd8f2',ab:'Ловкост',dc:12,dice:[],dt:'',half:false,prone:1,slide:2,
     eff:'Труден терен. <b>Провал:</b> Повален и се плъзга 10 фута по посоката, в която се е движел. <b>Успех:</b> остава на крака.'},
  t:{icon:'💧',name:'Тънкият лед',kick:'Ледът се пука',col:'#4f8fe0',ab:'Ловкост',dc:15,dice:['2d10'],dt:'студ',half:false,down:1,opens:1,
     eff:'Целият тъмен къс лед се чупи под всички върху него. <b>Провал:</b> пада в ледената вода: пълна щета; излизането обратно върху леда му струва цялото движение. <b>Успех:</b> отскача на здравия лед до ръба.'},
  k:{icon:'❄',name:'Пукнатината',kick:'Снежният мост пада',col:'#c9a8ff',ab:'Ловкост',dc:15,dice:['2d6'],dt:'удар от падането',half:false,prone:1,rest:1,down:1,opens:1,
     eff:'Цялата пукнатина се отваря под всички върху нея. <b>Провал:</b> пада 20 фута, Повален и затрупан — Обездвижен, докато не се изрови (действие, Сила (Атлетика) DC 13) или някой не го изтегли. <b>Успех:</b> хваща се за ръба.'}
};
/* Имена и цветове на клетките за Водещия (слоят „Типове“) */
const ARENA_T={
  s:['шипове','217,205,176'],p:['яма','220,90,70'],c:['пропадаща плоча','255,176,74'],
  l:['лава','255,120,40'],g:['гейзер','255,225,70'],
  d:['дълбок сняг','225,232,245'],r:['преспа','175,150,255'],k:['пукнатина','255,90,210'],
  i:['лед','150,215,245'],t:['тънък лед','60,130,255'],b:['леден блок','255,255,255']
};
/* Сила на пода: по-меко / по книга / по-тежко */
const ARENA_TIER=[{n:'по-меко',dc:-2,k:.5},{n:'по книга',dc:0,k:1},{n:'по-тежко',dc:2,k:1.5}];
/* Бюджет за среща по герой (DMG 2024 / SRD 5.2.1): нисък, умерен, висок */
const ARENA_XP={5:[500,750,1100],6:[600,1000,1400],7:[750,1300,1700],8:[1000,1700,2100],9:[1300,2000,2600],10:[1600,2300,3100]};

/* ---------- Котките ----------
   Основа: Saber-Toothed Tiger (SRD 5.2.1, CR 2), вдигнат до CR 6 (2 300 XP) по мерките на Chimera и Young White Dragon.
   home: подът, на който котката е у дома · weak: противоположният под. */
const ARENA_CAT_XP=2300;
const ARENA_CAT={
  spk:{name:'Тръногрив',home:'spikes',weak:'snow',color:'#b9a98a',glow:'230,214,170',hp:114,el:'пронизваща',
       own:'<em>Бодли.</em> Който го улучи с ръкопашна атака от до 5 фута, получава 3 (1d6) пронизваща щета.',img:'assets/arena_cat_spk.webp',bb:'assets/arena_catbb_spk.webp'},
  lav:{name:'Жаролап',home:'lava',weak:'ice',color:'#e2703a',glow:'255,130,50',hp:114,el:'огън',
       own:'<em>Жар.</em> Имунитет към огън. Каквото запалимо докосне, пламва.',img:'assets/arena_cat_lav.webp',bb:'assets/arena_catbb_lav.webp'},
  snw:{name:'Преспник',home:'snow',weak:'spikes',color:'#e8eef5',glow:'235,242,255',hp:114,el:'студ',
       own:'<em>Снежна козина.</em> Устойчивост към студ. В преспа се скрива с бонус действие без проверка; докато е скрит там, първата му атака е с предимство.',img:'assets/arena_cat_snw.webp',bb:'assets/arena_catbb_snw.webp'},
  ice:{name:'Скрежозъб',home:'ice',weak:'lava',color:'#8fd0ea',glow:'150,215,255',hp:114,el:'студ',
       own:'<em>Ледени нокти.</em> Имунитет към студ. Ледът не го бави и не го хлъзга.',img:'assets/arena_cat_ice.webp',bb:'assets/arena_catbb_ice.webp'}
};
const ARENA_CAT_KEYS=['spk','lav','snw','ice'];
/* Откъде излизат: по една от всяка страна на горната стена */
const ARENA_DEN={spk:[3,1],lav:[9,1],snw:[16,1],ice:[21,1]};
function arenaCatCard(k){ const C=ARENA_CAT[k]; const hf=ARENA_FLOORS.find(f=>f.id===C.home), wf=ARENA_FLOORS.find(f=>f.id===C.weak);
  return `<div class="stat"><span class="n">${C.name}</span><br><span class="muted">Голям звяр · CR 6 (2 300 XP) · у дома: ${hf.name.toLowerCase()} · уязвим: ${wf.name.toLowerCase()}</span>`+
  `<p><em>КБ</em> 15 &nbsp; <em>ТЖ</em> ${C.hp} (12d10+48) &nbsp; <em>Скорост</em> 50 фута</p>`+
  `<div class="ab"><div><b>СИЛ</b>20 (+5)</div><div><b>ЛОВ</b>17 (+3)</div><div><b>ИЗД</b>18 (+4)</div><div><b>ИНТ</b>3 (−4)</div><div><b>МЪД</b>12 (+1)</div><div><b>ХАР</b>8 (−1)</div></div>`+
  `<p><em>Спасителни</em> Сила +8, Ловкост +6 &nbsp; <em>Умения</em> Възприятие +4, Прикриване +9 &nbsp; <em>Сетива</em> тъмно зрение 60 фута, пасивно Възприятие 14</p>`+
  `<p>${C.own}</p>`+
  `<p><em>Пада на крака.</em> Подът никога не го поваля; първите 20 фута падане не му нанасят щета.</p>`+
  `<p><em>Скок със засилване.</em> С 10 фута засилване скача до 25 фута на дължина — през ями, лава и от колона на колона.</p>`+
  `<p><em>У дома (${hf.name.toLowerCase()}).</em> Подът не му действа. Атаките и спасителните му хвърляния са с предимство.</p>`+
  `<p><em>Извън стихията си (${wf.name.toLowerCase()}).</em> Атаките срещу него са с предимство, спасителните му срещу пода са със затруднение, а подът му нанася двойна щета. Няма „Измъкване“.</p>`+
  `<p><em>Множествена атака.</em> Две Раздирания. Едното може да е Замах.</p>`+
  `<p><em>Раздиране.</em> Ръкопашна, +8, обсег 5 фута. Щета 14 (2d8+5) порезна и 3 (1d6) ${C.el}.</p>`+
  `<p><em>Замах.</em> Сила DC 16, едно същество до 5 фута. Провал: 9 (1d8+5) удар и избутан 10 фута по права линия. Успех: половин щета, без избутване.</p>`+
  `<p><em>Измъкване (бонус действие).</em> Оттегляне или Скриване.</p></div>`; }

/* ---------- Местни променливи на екрана ---------- */
let arenaShown=-2, arenaFlip=null, arenaTellT=0, arenaShownT=0, arenaDriftC=null, arenaNextSeen=null, arenaTypes=true, arenaAmbNow=null;
try{ arenaTypes=localStorage.getItem('kotbar_arena_types')!=='0'; }catch(e){}
const arenaRolls={}, arenaFace={}, arenaClus={};
/* ctx.filter го няма в Safari: там оцветяването на котките се заменя с прозрачност */
const arenaFilterOk=(()=>{ try{ const c=document.createElement('canvas').getContext('2d'); c.filter='blur(1px)'; return c.filter==='blur(1px)'; }catch(e){ return false; } })();
const arenaArt={pil:null,cat:{},fl:{}};
/* картинка с до четири повторни опита (изпуснат файл при слаба връзка не оставя пода или котка невидими) */
function arenaLoad(src){ const im=new Image(); let n=0; im.onerror=()=>{ if(n++<4) setTimeout(()=>{ im.src=src+(src.includes('?')?'&':'?')+'r='+n; },900*n); else im._bad=1; }; im.src=src; return im; }
function arenaOk(im){ return !!(im&&im.complete&&im.naturalWidth>0); }
function arenaFloorImg(f){ const id=ARENA_FLOORS[f].id; return arenaArt.fl[id]||(arenaArt.fl[id]=arenaLoad('assets/arena_'+id+'.jpg')); }
function arenaCatImg(k){ return arenaArt.cat[k]||(arenaArt.cat[k]=arenaLoad(ARENA_CAT[k].img)); }
function arenaPilImg(){ return arenaArt.pil||(arenaArt.pil=arenaLoad('assets/arena_pillars.webp')); }

/* ---------- Помощни ---------- */
function arenaHash(a,b){ let h=(a*73856093)^(b*19349663); h=(h^(h>>>13))*1274126177; return ((h^(h>>>16))>>>0)/4294967295; }
function arenaPillar(c,r){ for(let i=0;i<ARENA_PIL.length;i++){ const p=ARENA_PIL[i]; if((c+.5-p[0])*(c+.5-p[0])+(r+.5-p[1])*(r+.5-p[1])<ARENA_PIL_R*ARENA_PIL_R) return i; } return -1; }
function arenaIn(c,r){ return c>=0&&c<ARENA_COLS&&r>=0&&r<ARENA_ROWS; }
/* знакът на клетка в под f, без колоните: '' е гол камък */
function arenaRaw(f,c,r){ if(f<0||!arenaIn(c,r)) return ''; const row=ARENA_MASK[ARENA_FLOORS[f].id][r]; const ch=row?row[c]:'.'; return (!ch||ch==='.')?'':ch; }
function arenaChar(f,key){ if(f<0||!key) return ''; const [c,r]=keyCR(key); if(arenaPillar(c,r)>=0) return 'O'; return arenaRaw(f,c,r); }
/* късовете от еднакви съседни клетки за всеки под: {ch,id,cells[],set,cx,cy} */
function arenaClusters(f){ if(arenaClus[f]) return arenaClus[f]; const out={list:[],by:{}}; const seen={};
  for(let r=0;r<ARENA_ROWS;r++) for(let c=0;c<ARENA_COLS;c++){ const k=c+','+r; if(seen[k]) continue; const ch=arenaChar(f,k); if(!'pcgtk'.includes(ch)||!ch) continue;
    const cells=[], st=[[c,r]]; seen[k]=1; while(st.length){ const [a,b]=st.pop(); cells.push(a+','+b); [[1,0],[-1,0],[0,1],[0,-1]].forEach(d=>{ const x=a+d[0],y=b+d[1],kk=x+','+y; if(arenaIn(x,y)&&!seen[kk]&&arenaChar(f,kk)===ch){ seen[kk]=1; st.push([x,y]); } }); }
    const cl={ch,id:ch+out.list.filter(o=>o.ch===ch).length,cells,set:new Set(cells)}; let sx=0,sy=0; cells.forEach(q=>{ const [a,b]=keyCR(q); sx+=a+.5; sy+=b+.5; }); cl.cx=sx/cells.length; cl.cy=sy/cells.length;
    out.list.push(cl); cells.forEach(q=>out.by[q]=cl); }
  return arenaClus[f]=out; }
function arenaClusOf(f,key){ return f<0?null:(arenaClusters(f).by[key]||null); }
function arenaIsOpen(ms,key){ const cl=arenaClusOf(ms.arena.floor,key); return !!(cl&&(ms.arena.open||[]).includes(cl.id)); }
/* какво е клетката в този миг: пропадналата плоча вече е яма */
function arenaNow(ms,key){ let ch=arenaChar(ms.arena.floor,key); if(ch==='c'&&arenaIsOpen(ms,key)) ch='p'; return ch; }
function arenaXY(c,r){ return plateCenter(M,c,r); }
/* −1 във водата отляво, 1 отдясно, 0 на сушата */
function arenaSea(t){ const g=plateGeom(M); if(t.y<g.y0-g.ch*.2||t.y>g.y0+g.ch*(ARENA_ROWS+.2)) return 0; return t.x<g.x0?-1:(t.x>g.x0+g.cw*ARENA_COLS?1:0); }
function arenaCat(t){ return t&&t.ak?ARENA_CAT[t.ak]:null; }
function arenaFloorId(ms){ const f=ms.arena.floor; return f>=0?ARENA_FLOORS[f].id:''; }
function arenaHome(ms,t){ const C=arenaCat(t); return !!C&&C.home===arenaFloorId(ms); }
function arenaWeak(ms,t){ const C=arenaCat(t); return !!C&&C.weak===arenaFloorId(ms); }
function arenaDead(t){ return t.type==='npc'&&t.max>0&&t.hp!=null&&t.hp<=0; }
/* действа ли клетка от вид ch на това същество */
function arenaAffects(ms,t,ch){ const fx=ARENA_FX[ch]; if(!fx||arenaDead(t)) return false; if(arenaCat(t)){ if(arenaHome(ms,t)) return false; if(ch==='i') return false; } if(t.fl&&!fx.air) return false; return true; }
function arenaWasHit(ar,t,ch){ return ((ar.hit||{})[t.id]||'').includes(ch); }
function arenaMark(ar,t,ch){ ar.hit=ar.hit||{}; if(!arenaWasHit(ar,t,ch)) ar.hit[t.id]=(ar.hit[t.id]||'')+ch; }
function arenaNames(list){ return list.map(t=>esc(t.name)).join(', '); }
function arenaTier(){ const ms=MS(); const v=ms&&ms.arena?ms.arena.tier:1; return ARENA_TIER[v]?v:1; }
function arenaDice(expr,tier){ const m=/^(\d+)d(\d+)$/.exec(expr); if(!m) return expr; const n=Math.max(1,Math.round(+m[1]*ARENA_TIER[tier].k)); return n+'d'+m[2]; }
function arenaDc(ch){ return ARENA_FX[ch].dc+ARENA_TIER[arenaTier()].dc; }
function arenaDmgTxt(ch){ const fx=ARENA_FX[ch]; return fx.dice.length?fx.dice.map(d=>arenaDice(d,arenaTier())).join(' + '):'—'; }
/* Щетата се хвърля на екрана на Водещия и не влиза в общото състояние — до играчите не стига число. */
function arenaRoll(p){ let R=arenaRolls[p.id]; if(R) return R; const fx=ARENA_FX[p.k]; const parts=fx.dice.map(d=>roll(arenaDice(d,arenaTier()))); R=arenaRolls[p.id]={total:parts.reduce((a,b)=>a+b.total,0),parts}; return R; }
function arenaAfter(f){ return f<0?0:(f+1)%ARENA_FLOORS.length; }
function arenaNextOf(ar){ return (ar.next===-1||(ar.next>=0&&ar.next<ARENA_FLOORS.length))?ar.next:arenaAfter(ar.floor); }
function arenaFloorName(f){ return f<0?'Камък':ARENA_FLOORS[f].name; }

/* Мести пулче по клетки в посока, докато има място. Спира пред колона, леден блок и заето поле; отляво и отдясно пада в морето. */
function arenaShove(ms,t,dx,dy,n,iceOnly){ const k0=tokCell(t); if(!k0||(!dx&&!dy)) return null; const x0=t.x,y0=t.y; let [c,r]=keyCR(k0), sea=0;
  for(let i=0;i<n;i++){ const nc=c+dx,nr=r+dy; if(nr<0||nr>=ARENA_ROWS) break; if(nc<0||nc>=ARENA_COLS){ sea=nc<0?-1:1; break; }
    const nk=nc+','+nr, ch=arenaNow(ms,nk); if(ch==='O'||ch==='b'||occupiedBy(nk,t)) break; if(iceOnly&&ch!=='i'&&ch!=='t'){ c=nc; r=nr; break; } c=nc; r=nr; }
  if(sea){ const g=plateGeom(M); t.x=sea<0?g.x0-g.cw*.5:g.x0+g.cw*(ARENA_COLS+.5); t.y=g.y0+(r+.5)*g.ch; return {id:t.id,x0,y0,sea}; }
  const nk=c+','+r; if(nk===k0) return null; moveTokTo(t,nk); return {id:t.id,x0,y0,key:nk,from:k0}; }
/* най-близкото свободно поле извън къса (за който се е хванал за ръба) */
function arenaEscape(ms,t,set){ const k0=tokCell(t); if(!k0) return null; const [c0,r0]=keyCR(k0); let best=null,bd=1e9;
  for(let r=0;r<ARENA_ROWS;r++) for(let c=0;c<ARENA_COLS;c++){ const k=c+','+r; if(set.has(k)) continue; const ch=arenaNow(ms,k); if(ch==='O'||ch==='b'||ch==='p'||ch==='l'||ch==='c'||ch==='t'||ch==='k') continue; if(occupiedBy(k,t)) continue; const d=Math.hypot(c-c0,r-r0); if(d<bd){ bd=d; best=k; } }
  if(!best||best===k0) return null; const x0=t.x,y0=t.y; moveTokTo(t,best); return {id:t.id,x0,y0}; }
/* пада в морето */
function arenaSplash(t){ if(IS_PLAYER) return; const d=roll('1d6'); pushFx('arena_splash',t.x,t.y,{id:t.id});
  log(`🌊 <b>${esc(t.name)}</b> пада през ръба в морето: 10 фута, <b>${d.total}</b> удар (реакция, Атлетика или Акробатика DC 15 — наполовина). Обратно: плуване и 10 фута катерене по мокрия ръб (Атлетика DC 12; всеки фут струва два).`,'warn'); save(true); }

/* ---------- Задействане на клетка ---------- */
function arenaTrigger(t,key,opt){ opt=opt||{}; if(IS_PLAYER||!key) return false; const ms=MS(), ar=ms.arena; if(!ar||ar.floor<0) return false;
  const ch=arenaNow(ms,key), fx=ARENA_FX[ch]; if(!fx||fx.flip||!arenaAffects(ms,t,ch)) return false; if(!opt.force&&arenaWasHit(ar,t,ch)) return false; if(pendingFor(t.id)) return false;
  let tg=[t]; const cl=(fx.opens||fx.down)?arenaClusOf(ar.floor,key):null;
  if(fx.opens&&cl&&!ar.open.includes(cl.id)) tg=ms.tokens.filter(o=>o===t||(cl.set.has(tokCell(o))&&arenaAffects(ms,o,ch)&&!pendingFor(o.id)));
  tg.forEach(o=>arenaMark(ar,o,ch));
  const dir={}; if(opt.from&&opt.from!==key){ const a=keyCR(opt.from), b=keyCR(key); dir[t.id]=[Math.sign(b[0]-a[0]),Math.sign(b[1]-a[1])]; }
  const [c,r]=keyCR(key); const [x,y]=arenaXY(c,r);
  newPend('arena_fx',tg,{k:ch,key,x,y,dir,cl:cl?cl.id:null}); return true; }
/* действало ли би (за спиране на хода на играч върху клетката) */
function arenaWould(t,key){ const ms=MS(), ar=ms.arena; if(!ar||ar.floor<0||!key) return false; const ch=arenaNow(ms,key), fx=ARENA_FX[ch]; return !!fx&&!fx.flip&&arenaAffects(ms,t,ch)&&!arenaWasHit(ar,t,ch); }
/* „начало на ход“: кои стоят върху действаща клетка и още не са хвърляли този рунд */
function arenaDue(ms){ const ar=ms.arena, out=[]; if(!ar||ar.floor<0) return out; ms.tokens.forEach(t=>{ const k=tokCell(t); if(!k||pendingFor(t.id)) return; const ch=arenaNow(ms,k), fx=ARENA_FX[ch]; if(fx&&!fx.flip&&arenaAffects(ms,t,ch)&&!arenaWasHit(ar,t,ch)) out.push({t,k,ch}); }); return out; }
function arenaTurn(id){ if(IS_PLAYER) return; const t=tokById(id); if(!t) return; if(!arenaTrigger(t,tokCell(t),{})) toast('Тук няма какво да му действа.'); buildTraps(); }
function arenaTurnAll(ch){ if(IS_PLAYER) return; const ms=MS(), ar=ms.arena; const due=arenaDue(ms).filter(d=>d.ch===ch); if(!due.length) return;
  if(ARENA_FX[ch].opens||due.length===1){ due.forEach(d=>arenaTrigger(d.t,d.k,{})); buildTraps(); return; }
  due.forEach(d=>arenaMark(ar,d.t,ch)); newPend('arena_fx',due.map(d=>d.t),{k:ch,key:due[0].k,x:due[0].t.x,y:due[0].t.y,dir:{},cl:null}); buildTraps(); }

/* ---------- Рунд: подът се обръща ---------- */
function arenaRound(ms,notes){ const ar=ms.arena; if(!ar) return; const from=ar.floor, to=arenaNextOf(ar);
  /* плочите изхвърлят обратно горе всичко, което е паднало под тях */
  (ar.down||[]).forEach(id=>{ const t=ms.tokens.find(o=>o.id===id); if(t&&t.cond) delete t.cond.rest; });
  ar.floor=to; ar.next=arenaAfter(to); ar.open=[]; ar.hit={}; ar.down=[]; ar.n=(ar.n||0)+1;
  pushFx('arena_flip',W/2,H/2,{a:from,b:to});
  if(to<0){ notes.push('Подът се обръща: <b>гол камък</b>.'); return; }
  const F=ARENA_FLOORS[to], w=F.worst, fx=ARENA_FX[w]; notes.push(`Подът се обръща: ${F.icon} <b>${F.name}</b>.`);
  const cls=arenaClusters(to).list.filter(c=>c.ch===w); const hitNames=[];
  cls.forEach(cl=>{ const [x,y]=arenaXY(cl.cx-.5,cl.cy-.5);
    let tg;
    if(w==='g'){ pushFx('arena_geyser',x,y,{}); tg=ms.tokens.filter(t=>{ const k=tokCell(t); if(!k||!arenaAffects(ms,t,'g')) return false; const [c,r]=keyCR(k); return cl.cells.some(q=>{ const [a,b]=keyCR(q); return Math.max(Math.abs(a-c),Math.abs(b-r))<=1; }); }); }
    else tg=ms.tokens.filter(t=>cl.set.has(tokCell(t))&&arenaAffects(ms,t,w));
    if(!tg.length) return; tg.forEach(t=>{ arenaMark(ar,t,w); hitNames.push(t); });
    newPend('arena_fx',tg,{k:w,key:w==='g'?cl.cells[0]:tokCell(tg[0]),x:w==='g'?x:tg[0].x,y:w==='g'?y:tg[0].y,dir:{},cl:cl.id}); });
  if(hitNames.length) notes.push(`${fx.icon} ${fx.name}: <b>${arenaNames(hitNames)}</b>.`);
  if(F.id==='snow') notes.push('Виелица: стрелбата с оръжие е със затруднение; летящите кацат в края на хода си или падат.'); }

/* ---------- Спасителното хвърляне ---------- */
const ARENA_PEND={ arena_fx:{
  spec(p){ const fx=ARENA_FX[p.k]||ARENA_FX.s; const o={icon:fx.icon,name:fx.name,col:fx.col,ab:fx.ab,dc:arenaDc(p.k),dmg:arenaDmgTxt(p.k),dt:fx.dt,half:fx.half,eff:fx.eff};
    if(!IS_PLAYER){ if(fx.dice.length) o.total=arenaRoll(p).total; const ms=MS(); const wk=(p.targets||[]).map(tg=>ms.tokens.find(t=>t.id===tg.id)).filter(t=>t&&arenaWeak(ms,t)); if(wk.length) o.eff+=` <b>Извън стихията си:</b> ${arenaNames(wk)} — хвърля със затруднение, двойна щета.`; }
    return o; },
  kick(p){ return (ARENA_FX[p.k]||ARENA_FX.s).kick; },
  anchor(p){ return [p.x,p.y]; },
  fire(p){ const ms=MS(), ar=ms.arena, fx=ARENA_FX[p.k]; if(!ar||!fx) return; const R=fx.dice.length?arenaRoll(p):{total:0}; delete arenaRolls[p.id];
    const fail=[], ok=[]; (p.targets||[]).forEach(tg=>{ const t=ms.tokens.find(o=>o.id===tg.id); if(t) (tg.res?ok:fail).push(t); });
    const cl=p.cl?arenaClusters(ar.floor).list.find(c=>c.id===p.cl):null; const mv=[], lines=[], after=[];
    if(fx.opens&&cl&&!ar.open.includes(cl.id)){ ar.open.push(cl.id); const [bx,by]=arenaXY(cl.cx-.5,cl.cy-.5); pushFx('arena_break',bx,by,{k:p.k,n:cl.cells.length}); }
    const hurt=(t,full)=>{ let d=fx.dice.length?(full?R.total:(fx.half?Math.floor(R.total/2):0)):0; const wk=arenaWeak(ms,t); if(d&&wk) d*=2; return d; };
    const tell=(t,full)=>{ const d=hurt(t,full); const cat=!!arenaCat(t); const tags=[];
      if(full){ if(fx.prone&&!cat){ setCond(t,'prone',1); tags.push('Повален'); } if(fx.rest&&!cat){ setCond(t,'rest',1); tags.push('затрупан'); } if(fx.down){ ar.down.push(t.id); if(!fx.prone) tags.push('във водата'); } if(p.k==='g'&&t.fl){ delete t.fl; tags.push('пада от въздуха'); } }
      if(arenaWeak(ms,t)&&d) tags.push('двойна щета');
      lines.push(`${esc(t.name)} — ${d?'<b>'+d+'</b>':(full&&!fx.dice.length?'провал':'нищо')}${tags.length?' ('+tags.join(', ')+')':''}`);
      if(d&&t.type==='npc'&&t.max>0&&t.hp!=null) after.push(()=>setHp(t.id,Math.max(0,t.hp-d))); };
    fail.forEach(t=>tell(t,true)); ok.forEach(t=>tell(t,false));
    /* движение: плъзгане по леда, отхвърляне от гейзера, отскачане от ръба */
    const moved=[];
    if(fx.slide) fail.forEach(t=>{ const d=(p.dir||{})[t.id]; if(!d) return; const m=arenaShove(ms,t,d[0],d[1],fx.slide,true); if(m){ mv.push(m); moved.push([t,m]); } });
    if(fx.push) fail.forEach(t=>{ const g=plateGeom(M); const dx=t.x-p.x, dy=t.y-p.y; const a=(Math.abs(dx)<1&&Math.abs(dy)<1)?arenaHash(Math.round(t.x),Math.round(t.y))*6.283:Math.atan2(dy,dx); const m=arenaShove(ms,t,Math.round(Math.cos(a)),Math.round(Math.sin(a)),fx.push,false); if(m){ mv.push(m); moved.push([t,m]); } });
    if(fx.down&&cl) ok.forEach(t=>{ const m=arenaEscape(ms,t,cl.set); if(m) mv.push(m); });
    const ids=t=>t.id;
    pushFx('arena_hit',p.x,p.y,{k:p.k,f:fail.map(ids),s:ok.map(ids),mv});
    log(`${fx.icon} <b>${fx.name}</b>: ${lines.join('; ')}.`,fail.length?'warn':'good');
    after.forEach(f=>f());
    /* където са спрели: море или нова клетка, която действа */
    moved.forEach(([t,m])=>{ if(m.sea) arenaSplash(t); else if(m.key) later(650,()=>{ const t2=MS().tokens.find(o=>o.id===t.id); if(t2&&tokCell(t2)===m.key){ arenaTrigger(t2,m.key,{from:m.from}); buildTraps(); } }); });
    save(true); }
}};

/* ---------- Управление от Водещия ---------- */
function arenaPick(f){ if(IS_PLAYER) return; const ar=MS().arena; if(f<-1||f>=ARENA_FLOORS.length) return; ar.next=f; log(`Следващият под е избран на ръка: <b>${arenaFloorName(f)}</b>.`); save(true); buildTraps(); }
function arenaSetTier(v){ if(IS_PLAYER) return; const ar=MS().arena; if(!ARENA_TIER[v]) return; ar.tier=v; for(const k in arenaRolls) delete arenaRolls[k]; log(`Сила на пода: <b>${ARENA_TIER[v].n}</b>.`); save(true); buildTraps(); buildSave(); }
function arenaSetLvl(v){ if(IS_PLAYER) return; const ar=MS().arena; if(!ARENA_XP[v]) return; ar.lvl=v; save(true); buildTraps(); }
function arenaCfg(kind,what,v){ if(IS_PLAYER) return; const ar=MS().arena; if(!ARENA_CAT[kind]) return; v=Math.round(+v); if(!isFinite(v)) return;
  if(what==='n') ar.cfg.n[kind]=Math.max(0,Math.min(6,v)); else { ar.cfg.hp[kind]=Math.max(1,Math.min(999,v)); }
  save(true); buildTraps(); buildTokens(); }
function arenaToggleTypes(){ arenaTypes=!arenaTypes; try{ localStorage.setItem('kotbar_arena_types',arenaTypes?'1':'0'); }catch(e){} buildTraps(); }
function arenaFly(id){ if(IS_PLAYER) return; const t=tokById(id); if(!t) return; if(t.fl) delete t.fl; else t.fl=1; save(true); buildTraps(); }
function arenaHp(id,d){ if(IS_PLAYER) return; const t=tokById(id); if(!t||t.hp==null) return; setHp(id,Math.max(0,Math.min(t.max||999,t.hp+d))); }
function arenaSpawn(kind){ if(IS_PLAYER) return; const ms=MS(), ar=ms.arena, C=ARENA_CAT[kind]; if(!C) return; const den=ARENA_DEN[kind]; const [dx,dy]=arenaXY(den[0],den[1]); const [x,y]=freeSpot(dx,dy);
  const n=ms.tokens.filter(t=>t.ak===kind).length+1; const hp=(ar.cfg.hp[kind])||C.hp;
  ms.tokens.push({id:'arena_'+kind+Date.now().toString(36)+Math.floor(Math.random()*1e3),name:C.name+(n>1?' '+n:''),ini:'',color:C.color+'14',type:'npc',x,y,hp,max:hp,hidden:!!spawnHidden,ak:kind});
  if(!spawnHidden) pushFx('arena_cat',x,y,{k:kind}); log(`🐾 <b>${C.name}</b> излиза на арената${spawnHidden?' (скрит)':''}.`,'warn'); save(true); buildTokens(); buildTraps(); }
function arenaSpawnAll(){ if(IS_PLAYER) return; const ar=MS().arena; ARENA_CAT_KEYS.forEach(k=>{ const have=MS().tokens.filter(t=>t.ak===k).length; for(let i=have;i<(ar.cfg.n[k]||0);i++) arenaSpawn(k); }); }
function arenaReset(){ if(IS_PLAYER) return; const ms=MS(); const keep=ms.arena?{tier:ms.arena.tier,lvl:ms.arena.lvl,cfg:ms.arena.cfg}:{}; ms.arena=null; arenaFresh(ms); Object.assign(ms.arena,keep);
  ms.round=0; ms.trails={}; ms.pend=(ms.pend||[]).filter(p=>p.kind!=='arena_fx'); ms.tokens=ms.tokens.filter(t=>!t.ak);
  ms.tokens.filter(t=>t.type==='pc').forEach((t,i)=>{ const q=M.start(i); t.x=q[0]*W; t.y=q[1]*H; delete t.fl; delete t.walk; if(t.cond){ delete t.cond.prone; delete t.cond.rest; } });
  pushFx('arena_flip',W/2,H/2,{a:-2,b:-1}); log('Арената е върната в началото: гол камък, без котки, героите са при портата.'); save(true); buildTokens(); buildTraps(); buildSave(); }
function arenaResetAsk(){ askConfirm({icon:'↺',title:'Арената започва отначало?',text:'Подът става гол камък, котките изчезват, героите се връщат при портата.',yes:'Отначало',onYes:arenaReset}); }

/* ---------- Ефекти, които виждат всички екрани ---------- */
Object.assign(PFX,{
  arena_flip:(x,y,o,w)=>{ if(!o) return; if(o.a===-2){ arenaFlip=null; arenaShown=o.b; arenaTellT=performance.now(); return; }
    arenaFlip={a:o.a,b:o.b,t0:performance.now(),lag:175,dur:620}; sfx('rumble'); shake=Math.max(shake,9); [260,620,980,1340].forEach(ms=>later(ms,()=>{ sfx('stone'); shake=Math.max(shake,4); })); },
  arena_geyser:(x,y,o,w)=>{ later(900,()=>{ addAnim('arena_geyser',x,y,{w},1500); sfx('acid'); sfx('slam'); shake=Math.max(shake,12); addLight(x,y,w*6,'255,170,70',.9,1300); sparks(x,y,46,'255,190,90',{sp0:2,sp1:9,l0:18,l1:44}); steam(x,y,16,{spread:w*.6,r0:w*.25,r1:w*.5,a:.3}); }); },
  arena_break:(x,y,o,w)=>{ const k=o&&o.k; sfx(k==='t'?'acid':'rocks'); shake=Math.max(shake,k==='t'?6:12); if(k==='t'){ sparks(x,y,26,'200,235,255',{sp0:1,sp1:6,l0:14,l1:34}); steam(x,y,10,{spread:w,r0:w*.2,r1:w*.4,a:.25}); } else debris(x,y,k==='k'?14:28,{spread:w*1.2,col:k==='k'?['#eef2f8','#d7dfea','#c3cddc']:undefined}); },
  arena_hit:(x,y,o,w)=>{ o=o||{}; const k=o.k, f=o.f||[], vis=id=>{ const t=MS().tokens.find(q=>q.id===id); return t&&tokShown(t); };
    (o.mv||[]).forEach((m,i)=>{ if(vis(m.id)) tokGlide(m.id,m.x0,m.y0,i*70,k==='i'?620:460,k==='g'?w*.5:0); });
    const tint={s:'230,214,170',p:'40,30,24',c:'40,30,24',l:'255,120,40',g:'255,170,60',i:'190,230,255',t:'90,150,255',k:'235,240,255'}[k]||'255,255,255';
    f.filter(vis).forEach((id,i)=>{ tokShake(id,i*60,520,w*.07); tokTint(id,i*60,900,tint,.6); });
    if(k==='l'||k==='g'){ sparks(x,y,24,'255,150,60',{sp0:1,sp1:6,l0:14,l1:34}); addLight(x,y,w*3.5,'255,130,50',.7,700); sfx('acid'); }
    else if(k==='s'){ sparks(x,y,14,'220,208,180',{sp0:1,sp1:5,l0:10,l1:24}); sfx('stone'); }
    else if(k==='i'){ sfx('slip'); }
    else if(k==='t'){ sparks(x,y,18,'200,235,255',{sp0:1,sp1:5,l0:12,l1:28}); sfx('acid'); }
    else { sfx('slam'); shake=Math.max(shake,7); }
    if(f.some(vis)||(o.s||[]).some(vis)) cineFocus(x,y,9,2600); },
  arena_splash:(x,y,o,w)=>{ addAnim('arena_splash',x,y,{w},1400); sfx('acid'); sparks(x,y,26,'220,240,255',{sp0:1,sp1:6,l0:16,l1:36}); if(o&&o.id){ const t=MS().tokens.find(q=>q.id===o.id); if(t&&tokShown(t)) cineFocus(x,y,9,2400); } },
  arena_cat:(x,y,o,w)=>{ const C=ARENA_CAT[o&&o.k]; if(!C) return; sfx('tell'); addLight(x,y,w*3,C.glow,.6,800); sparks(x,y,16,C.glow,{sp0:1,sp1:4,l0:14,l1:30}); }
});
Object.assign(ANIMD,{
  arena_geyser:{ over:(a,k)=>{ const w=a.o.w||60; const up=Math.sin(Math.min(1,k*1.6)*Math.PI/2), fade=1-k; ctx.save(); ctx.globalCompositeOperation='lighter';
      let g=ctx.createRadialGradient(a.x,a.y,0,a.x,a.y,w*(1.1+1.6*up)); g.addColorStop(0,`rgba(255,245,200,${.9*fade})`); g.addColorStop(.3,`rgba(255,170,60,${.6*fade})`); g.addColorStop(1,'rgba(255,90,20,0)'); ctx.fillStyle=g; ctx.fillRect(a.x-w*3,a.y-w*3,w*6,w*6);
      ctx.strokeStyle=`rgba(255,200,120,${.7*fade})`; ctx.lineWidth=w*.12*(1-k)+2; ctx.beginPath(); ctx.arc(a.x,a.y,w*(.4+2.1*k),0,7); ctx.stroke(); ctx.restore(); } },
  arena_splash:{ over:(a,k)=>{ const w=a.o.w||60; ctx.save(); for(let i=0;i<3;i++){ const kk=k-i*.16; if(kk<=0||kk>=1) continue; ctx.strokeStyle=`rgba(225,244,255,${.7*(1-kk)})`; ctx.lineWidth=3; ctx.beginPath(); ctx.ellipse(a.x,a.y,w*(.3+1.3*kk),w*(.2+.85*kk),0,0,7); ctx.stroke(); } ctx.restore(); } }
});

/* ---------- Рисуване: подът ---------- */
function arenaFloorRect(g){ return [g.x0,g.y0,g.cw*ARENA_COLS,g.ch*ARENA_ROWS]; }
/* парче от картинка на пода (f) или от основата (f<0) върху същото място в света */
function arenaBlit(f,x,y,w,h){ const im=f<0?getImg(M.id):arenaFloorImg(f);
  if(arenaOk(im)){ const kx=im.naturalWidth/W, ky=im.naturalHeight/H; ctx.drawImage(im,x*kx,y*ky,w*kx,h*ky,x,y,w,h); return; }
  /* резерва, ако картинката не се е заредила: клетките се оцветяват по вид */
  if(f<0) return; const g=plateGeom(M); const c0=Math.round((x-g.x0)/g.cw), r0=Math.round((y-g.y0)/g.ch), nc=Math.round(w/g.cw), nr=Math.round(h/g.ch);
  const base={spikes:'#3a3836',lava:'#3a2420',snow:'#dfe6f0',ice:'#a9cfe6'}[ARENA_FLOORS[f].id]; ctx.fillStyle=base; ctx.fillRect(x,y,w,h);
  for(let r=r0;r<r0+nr;r++) for(let c=c0;c<c0+nc;c++){ const ch=arenaRaw(f,c,r); if(!ch||!ARENA_T[ch]) continue; ctx.fillStyle='rgba('+ARENA_T[ch][1]+',.7)'; ctx.fillRect(g.x0+c*g.cw+2,g.y0+r*g.ch+2,g.cw-4,g.ch-4); } }
function arenaDrawGround(now){ const ms=MS(), ar=ms.arena; if(!ar) return; const g=plateGeom(M); const [fx,fy,fw,fh]=arenaFloorRect(g);
  /* светлината клони към тази на пода */
  { const want=(arenaFlip?arenaFlip.b:ar.floor)>=0?ARENA_FLOORS[arenaFlip?arenaFlip.b:ar.floor].amb:ARENA_AMB0; if(!arenaAmbNow) arenaAmbNow=want.slice(); for(let i=0;i<3;i++) arenaAmbNow[i]+=(want[i]-arenaAmbNow[i])*.04; M.amb=arenaAmbNow.map(v=>Math.round(v)); }
  if(arenaFlip&&now-arenaFlip.t0>arenaFlip.lag*6.2+arenaFlip.dur+450){ arenaShown=arenaFlip.b; arenaFlip=null; arenaTellT=now; arenaShownT=now; }
  if(!arenaFlip&&arenaShown!==ar.floor){ arenaShown=ar.floor; arenaTellT=now; arenaShownT=0; }
  { const nx=arenaNextOf(ar); if(nx!==arenaNextSeen){ arenaNextSeen=nx; arenaTellT=now; } }
  const F=arenaFlip;
  if(!F){ if(arenaShown>=0){ arenaBlit(arenaShown,fx,fy,fw,fh); arenaLive(now,g,arenaShown); } arenaDrawOpen(ms,g,now); arenaTells(ar,g,now); return; }
  /* вълната: всяка голяма плоча се обръща като жетон, от центъра навън */
  const el=now-F.t0, sw=g.cw*3, sh=g.ch*3;
  for(let j=0;j<ARENA_ROWS/3;j++) for(let i=0;i<ARENA_COLS/3;i++){ const d=Math.hypot(i-3.5,j-4.5), p=(el-d*F.lag)/F.dur, x=g.x0+i*sw, y=g.y0+j*sh;
    if(p<=0){ if(F.a>=0) arenaBlit(F.a,x,y,sw,sh); continue; }
    if(p>=1){ if(F.b>=0) arenaBlit(F.b,x,y,sw,sh); continue; }
    const ang=p*Math.PI, sx=Math.abs(Math.cos(ang)), up=Math.sin(ang), src=p<.5?F.a:F.b;
    ctx.fillStyle='#06080b'; ctx.fillRect(x,y,sw,sh);                                   // празното под плочата
    const dg=ctx.createLinearGradient(x,y,x+sw,y); dg.addColorStop(0,'rgba(0,0,0,.0)'); dg.addColorStop(.5,'rgba(60,80,100,.25)'); dg.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=dg; ctx.fillRect(x,y,sw,sh);
    ctx.save(); ctx.translate(x+sw/2,y+sh/2-up*g.ch*.14); const k=1+.07*up; ctx.scale(Math.max(.03,sx)*k,k); ctx.translate(-(x+sw/2),-(y+sh/2));
    arenaBlit(src,x,y,sw,sh); ctx.fillStyle=`rgba(${p<.5?'0,0,0':'255,250,235'},${p<.5?.6*(1-sx):.22*(1-sx)})`; ctx.fillRect(x,y,sw,sh);
    ctx.strokeStyle=`rgba(255,244,220,${.5*up})`; ctx.lineWidth=3; ctx.strokeRect(x+1.5,y+1.5,sw-3,sh-3); ctx.restore(); }
  /* колоните не се обръщат с плочите: над вълната стоят тези от основната картинка */
  const pim=arenaPilImg(); if(arenaOk(pim)){ const tot=F.lag*6.2+F.dur; ctx.save(); ctx.globalAlpha=Math.max(0,Math.min(1,(tot+450-el)/350)); ctx.drawImage(pim,0,0,W,H); ctx.restore(); }
}
/* Преспите: на картинката на снега не личат като отделни неща, затова се дорисуват по маската — светла купчина със синя сянка.
   Рисува се сянката на клетките (самите те са извън платното), веднъж, върху отделно платно. */
function arenaDriftArt(f,g){ const key=Math.round(g.cw*10); if(arenaDriftC&&arenaDriftC.key===key) return arenaDriftC; const k=.5, cw=g.cw*k, ch=g.ch*k, OFF=20000;
  const cv2=document.createElement('canvas'); cv2.width=Math.ceil(cw*ARENA_COLS); cv2.height=Math.ceil(ch*ARENA_ROWS); const q=cv2.getContext('2d');
  /* всяка клетка дава неравна елипса; заедно са една купчина с начупен ръб, а по-малките отгоре я правят на гърбици */
  const pass=(col,blur,sc,dx,dy,seed)=>{ q.shadowColor=col; q.shadowBlur=blur; q.shadowOffsetX=OFF+dx; q.shadowOffsetY=dy; q.fillStyle='#000'; q.beginPath();
    for(let r=0;r<ARENA_ROWS;r++) for(let c=0;c<ARENA_COLS;c++){ if(arenaRaw(f,c,r)!=='r'||arenaPillar(c,r)>=0) continue; const j=seed?.5:.3;
      const ex=(c+.5+(arenaHash(c*7+seed,r*3)-.5)*j)*cw-OFF, ey=(r+.5+(arenaHash(c*5,r*11+seed)-.5)*j)*ch, rx=(.66+.26*arenaHash(c+seed,r*13))*cw*sc, ry=(.62+.24*arenaHash(c*17,r+seed))*ch*sc;
      q.moveTo(ex+rx,ey); q.ellipse(ex,ey,rx,ry,0,0,6.2832); } q.fill(); };
  pass('rgba(40,62,112,.7)',cw*.34,1,cw*.3,cw*.36,0);            // синята сянка, надолу и надясно
  pass('rgba(236,242,252,.98)',cw*.16,1,0,0,0);                   // купчината
  pass('rgba(118,146,198,.42)',cw*.26,.5,cw*.2,cw*.24,3);         // синкава гънка под всяка гърбица
  pass('rgba(255,255,255,.95)',cw*.2,.46,-cw*.1,-cw*.14,3);       // огряният гръб на гърбицата
  return arenaDriftC={key,c:cv2}; }
/* живото по пода: лавата диша, димът се носи, ледът проблясва, преспите лежат */
function arenaLive(now,g,f){ const id=ARENA_FLOORS[f].id; const [fx,fy,fw,fh]=arenaFloorRect(g);
  if(id==='lava'){ const im=arenaFloorImg(f); if(arenaOk(im)){ const kx=im.naturalWidth/W, ky=im.naturalHeight/H; ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=.09+.07*Math.sin(now/760); ctx.drawImage(im,fx*kx,fy*ky,fw*kx,fh*ky,fx,fy,fw,fh); ctx.restore(); }
    arenaClusters(f).list.filter(c=>c.ch==='g').forEach((cl,i)=>{ const [x,y]=arenaXY(cl.cx-.5,cl.cy-.5); const pu=.55+.25*Math.sin(now/170+i*2)+.2*Math.sin(now/61+i); ctx.save(); ctx.globalCompositeOperation='lighter'; const gr=ctx.createRadialGradient(x,y,0,x,y,g.cw*1.5); gr.addColorStop(0,`rgba(255,220,130,${.5*pu})`); gr.addColorStop(1,'rgba(255,110,30,0)'); ctx.fillStyle=gr; ctx.fillRect(x-g.cw*1.5,y-g.cw*1.5,g.cw*3,g.cw*3); ctx.restore(); });
    if(FRAME%5===0&&parts.length<900){ const c=Math.floor(Math.random()*ARENA_COLS), r=Math.floor(Math.random()*ARENA_ROWS); if(arenaRaw(f,c,r)==='l'){ const [x,y]=arenaXY(c,r); sparks(x,y,1,'255,160,70',{sp0:.3,sp1:1.2,l0:30,l1:70,dir:-1.57,arc:.7}); } } }
  else if(id==='snow'){ const D=arenaDriftArt(f,g); ctx.save(); ctx.globalAlpha=Math.max(0,Math.min(1,(now-arenaShownT)/900)); ctx.drawImage(D.c,fx,fy,fw,fh); ctx.restore(); }
  else if(id==='ice'){ ctx.save(); ctx.globalCompositeOperation='lighter'; for(let i=0;i<14;i++){ const ph=((now/2600+arenaHash(i,3))%1); const c=Math.floor(arenaHash(i,Math.floor(now/2600+arenaHash(i,3)))*ARENA_COLS), r=Math.floor(arenaHash(i+40,Math.floor(now/2600+arenaHash(i,3)))*ARENA_ROWS); if(arenaRaw(f,c,r)!=='i') continue; const [x,y]=arenaXY(c,r); const a=Math.sin(ph*Math.PI)*.8, s=g.cw*.28; ctx.strokeStyle=`rgba(235,250,255,${a})`; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(x-s,y); ctx.lineTo(x+s,y); ctx.moveTo(x,y-s); ctx.lineTo(x,y+s); ctx.stroke(); } ctx.restore(); } }
/* отворените късове: пропаднала плоча, счупен лед, зейнала пукнатина */
const arenaHoleC={};
function arenaHoleArt(f,cl,g){ const key=f+':'+cl.id+':'+Math.round(g.cw*10); let h=arenaHoleC[key]; if(h) return h;
  let c0=99,c1=-1,r0=99,r1=-1; cl.cells.forEach(q=>{ const [c,r]=keyCR(q); c0=Math.min(c0,c); c1=Math.max(c1,c); r0=Math.min(r0,r); r1=Math.max(r1,r); });
  const m=g.cw*.9, x=g.x0+c0*g.cw-m, y=g.y0+r0*g.ch-m; const cv2=document.createElement('canvas'); cv2.width=Math.ceil((c1-c0+1)*g.cw+2*m); cv2.height=Math.ceil((r1-r0+1)*g.ch+2*m); const q=cv2.getContext('2d'); const t=cl.ch==='t', OFF=20000;
  /* рисува се само сянката на правоъгълниците (самите те са извън платното): размит ръб без ctx.filter */
  /* тънкият лед е петно (запълнени клетки); пукнатината е дебела крива през центровете на клетките */
  const pass=(col,blur,grow,n)=>{ q.shadowColor=col; q.shadowBlur=blur; q.shadowOffsetX=OFF; q.shadowOffsetY=0; q.fillStyle='#000'; q.strokeStyle='#000'; q.lineCap='round'; q.lineJoin='round'; q.lineWidth=g.cw*(t?.9:.62)+2*grow;
    for(let i=0;i<n;i++){ if(t) cl.cells.forEach(k=>{ const [c,r]=keyCR(k); q.fillRect(g.x0+c*g.cw-x-grow-OFF,g.y0+r*g.ch-y-grow,g.cw+2*grow,g.ch+2*grow); });
      q.beginPath(); cl.cells.forEach(k=>{ const [c,r]=keyCR(k); const cx=g.x0+(c+.5)*g.cw-x-OFF, cy=g.y0+(r+.5)*g.ch-y; q.moveTo(cx,cy); q.lineTo(cx+.01,cy); [[1,0],[0,1],[1,1],[-1,1]].forEach(d=>{ if(cl.set.has((c+d[0])+','+(r+d[1]))){ q.moveTo(cx,cy); q.lineTo(cx+d[0]*g.cw,cy+d[1]*g.ch); } }); }); q.stroke(); } };
  pass(t?'rgba(196,232,246,.8)':'rgba(240,244,251,.9)',g.cw*.3,g.cw*.16,1);
  pass(t?'rgb(7,32,50)':'rgb(7,10,20)',g.cw*.16,t?-g.cw*.06:0,3);
  return arenaHoleC[key]={c:cv2,x,y}; }
function arenaDrawOpen(ms,g,now){ const ar=ms.arena; if(ar.floor<0||!(ar.open||[]).length||arenaFlip) return; const L=arenaClusters(ar.floor).list;
  ar.open.forEach(id=>{ const cl=L.find(c=>c.id===id); if(!cl) return; const ch=cl.ch;
    if(ch!=='c'){ /* пукнатина и тънък лед: едно слято тъмно петно с мек светъл ръб */
      const H=arenaHoleArt(ar.floor,cl,g); ctx.save(); ctx.drawImage(H.c,H.x,H.y);
      if(ch==='t'){ ctx.globalCompositeOperation='lighter'; cl.cells.forEach(q=>{ const [c,r]=keyCR(q); const [x,y]=arenaXY(c,r);
          for(let i=0;i<2;i++){ const ph=now/900+arenaHash(c*7+i,r)*6; ctx.strokeStyle=`rgba(150,205,235,${.16+.1*Math.sin(ph)})`; ctx.lineWidth=2; ctx.beginPath(); ctx.ellipse(x+Math.sin(ph*.7)*g.cw*.15,y+(i-.5)*g.ch*.4,g.cw*.3,g.ch*.08,0,0,7); ctx.stroke(); } });
        ctx.globalCompositeOperation='source-over'; /* плаващи късове лед */
        cl.cells.forEach(q=>{ const [c,r]=keyCR(q); if(arenaHash(c*13,r*17)<.45) return; const [x0,y0]=arenaXY(c,r); const a0=arenaHash(c,r*3)*6.28+now/5200, x=x0+Math.cos(now/2300+c)*g.cw*.1, y=y0+Math.sin(now/2700+r)*g.ch*.1, s=g.cw*(.16+.14*arenaHash(c*2,r*2));
          ctx.fillStyle='rgba(214,236,248,.9)'; ctx.strokeStyle='rgba(255,255,255,.75)'; ctx.lineWidth=1.2; ctx.beginPath(); for(let i=0;i<5;i++){ const a=a0+i*1.2566, rr=s*(.7+.5*arenaHash(c*5+i,r*9)); if(i) ctx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr); else ctx.moveTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr); } ctx.closePath(); ctx.fill(); ctx.stroke(); }); }
      ctx.restore(); return; }
    /* пропадналата плоча: квадратен отвор с шипове на дъното и начупен ръб */
    ctx.save(); ctx.beginPath(); cl.cells.forEach(q=>{ const [c,r]=keyCR(q); ctx.rect(g.x0+c*g.cw-.5,g.y0+r*g.ch-.5,g.cw+1,g.ch+1); });
    ctx.fillStyle='#050506'; ctx.fill(); ctx.clip();
    ctx.fillStyle='rgba(200,188,160,.5)'; cl.cells.forEach(q=>{ const [c,r]=keyCR(q); const [x,y]=arenaXY(c,r); for(let i=0;i<3;i++){ const ox=(arenaHash(c*5+i,r)-.5)*g.cw*.7, oy=(arenaHash(c,r*5+i)-.5)*g.ch*.6, s=g.cw*(.05+.05*arenaHash(c+i,r+i)); ctx.beginPath(); ctx.moveTo(x+ox,y+oy-s*2.2); ctx.lineTo(x+ox-s,y+oy+s); ctx.lineTo(x+ox+s,y+oy+s); ctx.closePath(); ctx.fill(); } });
    ctx.restore();
    ctx.save(); ctx.lineCap='round'; ctx.strokeStyle='rgba(120,112,100,.9)'; ctx.lineWidth=5; ctx.beginPath();
    cl.cells.forEach(q=>{ const [c,r]=keyCR(q); const x=g.x0+c*g.cw, y=g.y0+r*g.ch; const j=(a,b)=>(arenaHash(a*3+c,b*5+r)-.5)*g.cw*.12;
      if(!cl.set.has(c+','+(r-1))){ ctx.moveTo(x,y+j(1,1)); ctx.lineTo(x+g.cw*.5,y+j(2,1)); ctx.lineTo(x+g.cw,y+j(3,1)); }
      if(!cl.set.has(c+','+(r+1))){ ctx.moveTo(x,y+g.ch+j(1,2)); ctx.lineTo(x+g.cw*.5,y+g.ch+j(2,2)); ctx.lineTo(x+g.cw,y+g.ch+j(3,2)); }
      if(!cl.set.has((c-1)+','+r)){ ctx.moveTo(x+j(1,3),y); ctx.lineTo(x+j(2,3),y+g.ch*.5); ctx.lineTo(x+j(3,3),y+g.ch); }
      if(!cl.set.has((c+1)+','+r)){ ctx.moveTo(x+g.cw+j(1,4),y); ctx.lineTo(x+g.cw+j(2,4),y+g.ch*.5); ctx.lineTo(x+g.cw+j(3,4),y+g.ch); } });
    ctx.stroke(); ctx.restore(); }); }
/* издайниците за следващия под: дребни знаци, изведени от неговата маска. Нищо не се надписва. */
function arenaTells(ar,g,now){ const nf=arenaNextOf(ar); if(nf<0||nf===ar.floor||arenaFlip) return; const k=Math.max(0,Math.min(1,(now-arenaTellT-1500)/4000)); if(k<=0) return; const id=ARENA_FLOORS[nf].id;
  ctx.save();
  if(id==='lava'){ /* жарава във фугите на големите плочи, там, където ще е лавата */
    ctx.globalCompositeOperation='lighter'; ctx.lineCap='round';
    for(let grp=0;grp<3;grp++){ const fl=.55+.45*Math.sin(now/(330+grp*90)+grp*2.1); ctx.strokeStyle=`rgba(255,118,36,${.34*k*fl})`; ctx.lineWidth=g.cw*.06; ctx.beginPath();
      for(let r=0;r<ARENA_ROWS;r++) for(let c=0;c<ARENA_COLS;c++){ const ch=arenaRaw(nf,c,r); if(ch!=='l'||(c*7+r*13)%3!==grp||arenaPillar(c,r)>=0) continue; const x=g.x0+c*g.cw, y=g.y0+r*g.ch;
        if(c%3===0){ ctx.moveTo(x,y+g.ch*.12); ctx.lineTo(x,y+g.ch*.88); } if(c%3===2){ ctx.moveTo(x+g.cw,y+g.ch*.12); ctx.lineTo(x+g.cw,y+g.ch*.88); }
        if(r%3===0){ ctx.moveTo(x+g.cw*.12,y); ctx.lineTo(x+g.cw*.88,y); } if(r%3===2){ ctx.moveTo(x+g.cw*.12,y+g.ch); ctx.lineTo(x+g.cw*.88,y+g.ch); } }
      ctx.stroke(); }
    arenaClusters(nf).list.filter(c=>c.ch==='g').forEach((cl,i)=>{ const [x,y]=arenaXY(cl.cx-.5,cl.cy-.5); for(let j=0;j<3;j++){ const ph=((now/2400+j/3+i*.17)%1); const gr=ctx.createRadialGradient(x,y-ph*g.ch*.9,0,x,y-ph*g.ch*.9,g.cw*(.25+.35*ph)); gr.addColorStop(0,`rgba(235,235,235,${.16*k*(1-ph)})`); gr.addColorStop(1,'rgba(235,235,235,0)'); ctx.fillStyle=gr; ctx.fillRect(x-g.cw,y-g.ch*1.6,g.cw*2,g.ch*2.2); } }); }
  else if(id==='spikes'){ /* дупчици, откъдето ще излязат шиповете; косъм пукнатина по плочата, която ще пропадне */
    ctx.fillStyle=`rgba(8,6,5,${.62*k})`; ctx.beginPath();
    for(let r=0;r<ARENA_ROWS;r++) for(let c=0;c<ARENA_COLS;c++){ if(arenaRaw(nf,c,r)!=='s'||arenaPillar(c,r)>=0) continue; const x=g.x0+c*g.cw, y=g.y0+r*g.ch; for(let i=0;i<3;i++){ const qx=x+(.18+.64*arenaHash(c*3+i,r*7))*g.cw, qy=y+(.18+.64*arenaHash(c*11,r*3+i))*g.ch; ctx.moveTo(qx+g.cw*.035,qy); ctx.arc(qx,qy,g.cw*.035,0,7); } }
    ctx.fill(); ctx.strokeStyle=`rgba(10,8,7,${.3*k})`; ctx.lineWidth=1.3; ctx.lineJoin='round'; ctx.beginPath();
    arenaClusters(nf).list.filter(c=>c.ch==='c').forEach(cl=>{ let [x,y]=arenaXY(cl.cx-.5,cl.cy-.5); let a=arenaHash(Math.round(cl.cx*9),Math.round(cl.cy*9))*6.28; x-=Math.cos(a)*g.cw; y-=Math.sin(a)*g.cw; ctx.moveTo(x,y); for(let s=0;s<6;s++){ a+=(arenaHash(s+Math.round(cl.cx*5),s*3)-.5)*1.3; x+=Math.cos(a)*g.cw*.36; y+=Math.sin(a)*g.cw*.36; ctx.lineTo(x,y); } }); ctx.stroke(); }
  else if(id==='snow'){ /* тънък скреж там, където ще натрупат преспите; снежинките са в arenaDrawOver */
    for(let r=0;r<ARENA_ROWS;r++) for(let c=0;c<ARENA_COLS;c++){ if(arenaRaw(nf,c,r)!=='r'||arenaPillar(c,r)>=0) continue; const [x,y]=arenaXY(c,r); const gr=ctx.createRadialGradient(x,y,0,x,y,g.cw*.95); gr.addColorStop(0,`rgba(250,252,255,${.13*k})`); gr.addColorStop(1,'rgba(250,252,255,0)'); ctx.fillStyle=gr; ctx.fillRect(x-g.cw,y-g.cw,g.cw*2,g.cw*2); } }
  else if(id==='ice'){ /* скреж по колоните; тъмна влага там, където ледът ще е тънък */
    ARENA_PIL.forEach((p,i)=>{ const x=g.x0+p[0]*g.cw, y=g.y0+(p[1]-.35)*g.ch, R=g.cw*1.62; ctx.strokeStyle=`rgba(222,243,255,${.4*k})`; ctx.lineWidth=g.cw*.09; ctx.setLineDash([g.cw*.22,g.cw*.13,g.cw*.07,g.cw*.19]); ctx.lineDashOffset=i*7; ctx.beginPath(); ctx.arc(x,y,R,0,7); ctx.stroke(); ctx.setLineDash([]);
      for(let j=0;j<9;j++){ const a=arenaHash(i*13+j,5)*6.283, rr=R*(.82+.3*arenaHash(i,j*7)), tw=.5+.5*Math.sin(now/500+j*1.7+i); ctx.fillStyle=`rgba(240,250,255,${.55*k*tw})`; ctx.beginPath(); ctx.arc(x+Math.cos(a)*rr,y+Math.sin(a)*rr,g.cw*.04,0,7); ctx.fill(); } });
    for(let r=0;r<ARENA_ROWS;r++) for(let c=0;c<ARENA_COLS;c++){ if(arenaRaw(nf,c,r)!=='t'||arenaPillar(c,r)>=0) continue; const [x,y]=arenaXY(c,r); const gr=ctx.createRadialGradient(x,y,0,x,y,g.cw*.9); gr.addColorStop(0,`rgba(14,44,84,${.15*k})`); gr.addColorStop(1,'rgba(14,44,84,0)'); ctx.fillStyle=gr; ctx.fillRect(x-g.cw,y-g.cw,g.cw*2,g.cw*2); } }
  ctx.restore(); }

/* ---------- Рисуване: мрежа, котки, слой за Водещия ---------- */
function arenaGrid(){ const g=plateGeom(M); ctx.save(); ctx.strokeStyle='rgba(255,255,255,.15)'; ctx.lineWidth=1/cam.s; ctx.beginPath();
  for(let c=0;c<=ARENA_COLS;c++){ const x=g.x0+c*g.cw; ctx.moveTo(x,g.y0); ctx.lineTo(x,g.y0+g.ch*ARENA_ROWS); }
  for(let r=0;r<=ARENA_ROWS;r++){ const y=g.y0+r*g.ch; ctx.moveTo(g.x0,y); ctx.lineTo(g.x0+g.cw*ARENA_COLS,y); }
  ctx.stroke(); ctx.restore(); return true; }
function arenaDrawUnder(now){ const ms=MS(), ar=ms.arena; if(!ar) return; const g=plateGeom(M); const shown=arenaFlip?-1:arenaShown;
  /* слой за Водещия: типовете клетки и най-тежкият елемент на следващия под */
  if(!IS_PLAYER&&arenaTypes&&!arenaFlip){
    if(shown>=0){ const w=ARENA_FLOORS[shown].worst; for(let r=0;r<ARENA_ROWS;r++) for(let c=0;c<ARENA_COLS;c++){ const ch=arenaRaw(shown,c,r); if(!ch||!ARENA_T[ch]||arenaPillar(c,r)>=0) continue; const x=g.x0+c*g.cw, y=g.y0+r*g.ch; ctx.fillStyle='rgba('+ARENA_T[ch][1]+','+(ch===w?.3:.16)+')'; ctx.fillRect(x+2,y+2,g.cw-4,g.ch-4); if(ch===w||ch==='p'){ ctx.strokeStyle='rgba('+ARENA_T[ch][1]+',.85)'; ctx.lineWidth=2; ctx.strokeRect(x+3,y+3,g.cw-6,g.ch-6); } }
      if(ARENA_FLOORS[shown].id==='lava'){ ctx.save(); ctx.strokeStyle='rgba(200,200,215,.7)'; ctx.setLineDash([8,6]); ctx.lineWidth=2; ARENA_SMOKE.forEach(s=>{ ctx.beginPath(); ctx.arc(g.x0+s[0]*g.cw,g.y0+s[1]*g.ch,s[2]*g.cw,0,7); ctx.stroke(); }); ctx.restore(); } }
    const nf=arenaNextOf(ar); if(nf>=0&&nf!==ar.floor){ const w=ARENA_FLOORS[nf].worst; ctx.save(); ctx.setLineDash([7,5]); ctx.lineWidth=2.5; ctx.strokeStyle='rgba('+ARENA_T[w][1]+',.95)';
      arenaClusters(nf).list.filter(c=>c.ch===w).forEach(cl=>{ cl.cells.forEach(q=>{ const [c,r]=keyCR(q); const cs=w==='g'?[[c-1,r-1],[c,r-1],[c+1,r-1],[c-1,r],[c,r],[c+1,r],[c-1,r+1],[c,r+1],[c+1,r+1]]:[[c,r]]; cs.forEach(([a,b])=>{ if(arenaIn(a,b)) ctx.strokeRect(g.x0+a*g.cw+5,g.y0+b*g.ch+5,g.cw-10,g.ch-10); }); }); }); ctx.restore(); } }
  /* котките и вълничките около падналите в морето */
  ms.tokens.forEach(t=>{ if(!tokShown(t)) return; const P=dispPos(t);
    if(arenaSea(t)){ ctx.save(); for(let i=0;i<2;i++){ const ph=((now/1500+i*.5+arenaHash(Math.round(t.x),i))%1); ctx.strokeStyle=`rgba(225,244,255,${.55*(1-ph)})`; ctx.lineWidth=2.5; ctx.beginPath(); ctx.ellipse(P.x,P.y+g.ch*.15,g.cw*(.35+.5*ph),g.ch*(.2+.3*ph),0,0,7); ctx.stroke(); } ctx.restore(); }
    if(t.fl){ ctx.save(); ctx.fillStyle='rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(P.x+g.cw*.28,P.y+g.ch*.42,g.cw*.34,g.ch*.2,0,0,7); ctx.fill(); ctx.strokeStyle='rgba(235,245,255,.55)'; ctx.lineWidth=2; ctx.setLineDash([5,6]); ctx.beginPath(); ctx.arc(P.x,P.y,g.cw*.56,0,7); ctx.stroke(); ctx.restore(); }
    const C=arenaCat(t); if(!C) return;
    /* в 3D изгледа котката е изправена фигура (ядрото я рисува); в плоския — изглед отгоре, обърнат по движението */
    if(!BBS[t.id]) BBS[t.id]={src:C.bb,ax:.5,ay:.97,hm:3,sc:1.25};
    const im=arenaCatImg(t.ak); const dead=arenaDead(t), home=!dead&&arenaHome(ms,t)&&shown>=0, weak=!dead&&arenaWeak(ms,t)&&shown>=0;
    /* накъде гледа: по последното движение; в началото — към героите */
    let F=arenaFace[t.id]; if(!F) F=arenaFace[t.id]={x:P.x,y:P.y,a:Math.PI,to:Math.PI}; const mdx=P.x-F.x, mdy=P.y-F.y; if(Math.hypot(mdx,mdy)>g.cw*.12){ F.to=Math.atan2(mdy,mdx)+Math.PI/2; F.x=P.x; F.y=P.y; } let da=F.to-F.a; while(da>Math.PI) da-=6.283; while(da<-Math.PI) da+=6.283; F.a+=da*.12;
    if(home){ ctx.save(); ctx.globalCompositeOperation='lighter'; const pu=.6+.4*Math.sin(now/420+t.x); const gr=ctx.createRadialGradient(P.x,P.y,g.cw*.2,P.x,P.y,g.cw*1.7); gr.addColorStop(0,`rgba(${C.glow},${.34*pu})`); gr.addColorStop(1,`rgba(${C.glow},0)`); ctx.fillStyle=gr; ctx.fillRect(P.x-g.cw*1.8,P.y-g.cw*1.8,g.cw*3.6,g.cw*3.6); ctx.restore(); }
    if(isBB(t)||!arenaOk(im)) return;
    const h=g.cw*3.2, w=h*im.naturalWidth/im.naturalHeight; ctx.save(); ctx.translate(P.x,P.y); ctx.rotate(F.a+(dead?.9:0)+Math.sin(now/900+t.x)*.015);
    ctx.globalAlpha=(t.hidden?.45:1)*(dead?.55:1);
    { const sg=ctx.createRadialGradient(0,0,0,0,0,1); sg.addColorStop(0,'rgba(0,0,0,.5)'); sg.addColorStop(.6,'rgba(0,0,0,.34)'); sg.addColorStop(1,'rgba(0,0,0,0)'); ctx.save(); ctx.translate(g.cw*.12,h*.1+g.cw*.14); ctx.scale(w*.6,h*.52); ctx.fillStyle=sg; ctx.beginPath(); ctx.arc(0,0,1,0,7); ctx.fill(); ctx.restore(); }        // сянка
    if(arenaFilterOk) ctx.filter=dead?'grayscale(1) brightness(.55)':(weak?'saturate(.4) brightness(.82)':'none'); else if(dead||weak) ctx.globalAlpha*=dead?.7:.85;
    ctx.drawImage(im,-w/2,-h*.4,w,h);
    if(home){ ctx.globalCompositeOperation='lighter'; ctx.globalAlpha*=.16+.08*Math.sin(now/300+t.y); ctx.drawImage(im,-w/2,-h*.4,w,h); }
    ctx.restore(); }); }
function arenaDrawOver(now){ const ms=MS(), ar=ms.arena; if(!ar) return; const g=plateGeom(M); const shown=arenaFlip?-1:arenaShown; const id=shown>=0?ARENA_FLOORS[shown].id:'';
  /* димът над лавата закрива каквото е в него */
  if(id==='lava'){ ctx.save(); ARENA_SMOKE.forEach((s,i)=>{ const x0=g.x0+s[0]*g.cw, y0=g.y0+s[1]*g.ch, R=s[2]*g.cw; for(let j=0;j<6;j++){ const a=now/(2600+j*340)+j*1.05+i, rr=R*(.25+.3*arenaHash(i,j)); const x=x0+Math.cos(a)*rr, y=y0+Math.sin(a*1.3)*rr*.8, r=R*(.62+.22*Math.sin(now/1300+j)); const gr=ctx.createRadialGradient(x,y,0,x,y,r); const al=IS_PLAYER?.34:.17; gr.addColorStop(0,`rgba(70,66,66,${al})`); gr.addColorStop(.6,`rgba(92,88,88,${al*.6})`); gr.addColorStop(1,'rgba(92,88,88,0)'); ctx.fillStyle=gr; ctx.fillRect(x-r,y-r,r*2,r*2); } }); ctx.restore(); }
  /* снегът: виелица, докато подът е сняг; първи снежинки, когато снегът е следващият */
  let dens=0; if(id==='snow') dens=1; else if(!arenaFlip&&ar.floor>=0||ar.floor===-1){ const nf=arenaNextOf(ar); if(nf>=0&&ARENA_FLOORS[nf].id==='snow'&&nf!==ar.floor&&!arenaFlip) dens=.16*Math.max(0,Math.min(1,(now-arenaTellT-1500)/4000)); }
  if(dens>0){ const n=Math.round(170*dens), t=now/1000, bl=id==='snow'; ctx.save(); ctx.beginPath(); ctx.rect(0,0,W,H); ctx.clip(); ctx.strokeStyle='rgba(255,255,255,.75)'; ctx.fillStyle='rgba(255,255,255,.82)'; ctx.lineCap='round';
    for(let i=0;i<n;i++){ const h1=arenaHash(i,1), h2=arenaHash(i,2), h3=arenaHash(i,3); const sp=.6+.8*h3; const x=(h1*W+t*(bl?150:26)*sp)%W, y=(h2*H+t*(bl?210:70)*sp)%H; const r=g.cw*(.03+.045*h3);
      if(bl){ ctx.lineWidth=r*.7; ctx.globalAlpha=.22+.4*h1; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x-g.cw*.3*sp,y-g.cw*.42*sp); ctx.stroke(); } else { ctx.globalAlpha=.5+.4*h1; ctx.beginPath(); ctx.arc(x+Math.sin(t*1.3+i)*g.cw*.12,y,r,0,7); ctx.fill(); } }
    ctx.restore(); } }
function arenaLights(now,cw){ const ms=MS(), ar=ms.arena; if(!ar||arenaFlip||arenaShown<0) return; const f=arenaShown, g=plateGeom(M);
  if(ARENA_FLOORS[f].id==='lava'){ for(let j=0;j<ARENA_ROWS/3;j++) for(let i=0;i<ARENA_COLS/3;i++){ let n=0; for(let a=0;a<3;a++) for(let b=0;b<3;b++) if(arenaRaw(f,i*3+a,j*3+b)==='l') n++; if(n<5) continue; lightPool(g.x0+(i*3+1.5)*g.cw,g.y0+(j*3+1.5)*g.ch,cw*3.2,'255,112,44',.12+.02*n+.03*Math.sin(now/600+i+j)); }
    arenaClusters(f).list.filter(c=>c.ch==='g').forEach((cl,i)=>{ const [x,y]=arenaXY(cl.cx-.5,cl.cy-.5); lightPool(x,y,cw*3.4,'255,190,90',.4+.12*Math.sin(now/140+i)); }); } }

/* ---------- Панел на Водещия ---------- */
function arenaFloorLine(f){ if(f<0) return 'Гол камък. Нищо не действа.'; const id=ARENA_FLOORS[f].id; const L=ch=>`<b>${ARENA_FX[ch].name.toLowerCase()}</b> ${ARENA_FX[ch].ab} ${arenaDc(ch)}${ARENA_FX[ch].dice.length?', '+arenaDmgTxt(ch)+' '+ARENA_FX[ch].dt:''}`;
  if(id==='spikes') return `${L('s')} (половин при успех), труден терен · ${L('p')} · ${L('c')} — при смяната.`;
  if(id==='lava') return `${L('l')} (половин при успех) · ${L('g')} — при смяната, до 5 фута от отвора и 30 фута нагоре · димът е силно затъмнен (Heavily Obscured).`;
  if(id==='snow') return `Дълбокият сняг е труден терен · в преспа средно или по-дребно същество е силно затъмнено и може да се скрие (Прикриване DC 15) · ${L('k')} — при смяната · виелица: стрелбата с оръжие е със затруднение, летящите кацат в края на хода си или падат, Възприятие със затруднение.`;
  return `${L('i')} (по SRD е DC 10), труден терен · ${L('t')} — при смяната · ледените блокове са ¾ укритие (+5 КБ и Ловкост) и се катерят.`; }
function arenaBoonUse(){ if(IS_PLAYER) return; if(typeof luckBoonUse==='function'){ luckBoonUse(); buildTraps(); } }
function arenaPanel(){ const ms=MS(), ar=ms.arena; if(!ar) return ''; const f=ar.floor, nf=arenaNextOf(ar); const cats=ms.tokens.filter(t=>t.ak), pcs=ms.tokens.filter(t=>t.type==='pc');
  let h=`<div class="card" id="arenaCard"><div class="zhead"><div class="ticon">🐾</div><div class="tname">Арената — ${f<0?'гол камък':ARENA_FLOORS[f].icon+' '+ARENA_FLOORS[f].name} · рунд ${ms.round||0}</div></div>`;
  h+=`<div class="row"><button class="btn" id="arenaNext" onclick="nextRound()">▶ Следващ рунд</button></div>`;
  h+=`<p id="arenaNow"><b>Сега:</b> ${arenaFloorLine(f)}</p>`;
  /* следващият под и кой стои върху най-тежкия му елемент */
  if(nf>=0){ const w=ARENA_FLOORS[nf].worst, L=arenaClusters(nf).list.filter(c=>c.ch===w); const on=ms.tokens.filter(t=>{ const k=tokCell(t); if(!k||t.fl&&w!=='g') return false; const C=arenaCat(t); if(C&&C.home===ARENA_FLOORS[nf].id) return false; if(w==='g'){ const [c,r]=keyCR(k); return L.some(cl=>cl.cells.some(q=>{ const [a,b]=keyCR(q); return Math.max(Math.abs(a-c),Math.abs(b-r))<=1; })); } return L.some(cl=>cl.set.has(k)); });
    h+=`<p id="arenaNx"><b>Следва:</b> ${ARENA_FLOORS[nf].icon} ${ARENA_FLOORS[nf].name}. При смяната хвърлят само стоящите върху: <b>${ARENA_T[w][0]}</b> (${ARENA_FX[w].ab} ${arenaDc(w)}).${on.length?' Сега там са: <b>'+arenaNames(on)+'</b>.':' Сега там няма никой.'}</p>`; }
  else h+=`<p id="arenaNx"><b>Следва:</b> гол камък.</p>`;
  h+=`<div class="row">`+ARENA_FLOORS.map((F,i)=>`<button class="btn sm${nf===i?' on':''}" id="arenaPick${i}" onclick="arenaPick(${i})">${F.icon} ${F.name}</button>`).join('')+`<button class="btn sm${nf===-1?' on':''}" id="arenaPickN" onclick="arenaPick(-1)">▫ Камък</button></div>`;
  /* наградата от Стаята на късмета (maps/luck.js, ако е заредена): напомняне, докато не се използва */
  { let lb=null; try{ lb=(typeof luckBoon==='function')?luckBoon():null; }catch(e){} if(lb&&lb.who&&!lb.used) h+=`<div class="dmnote" id="arenaBoon">🎲 ${lb.who==='party'?'<b>Групата хвърля с Барона:</b> веднъж те избират следващия под — с бутоните горе.':'<b>Барона хвърля срещу групата:</b> веднъж ти избираш пода срещу тях.'} <button class="btn sm" id="arenaBoonUse" onclick="arenaBoonUse()">✓ Използвано</button></div>`; }
  h+=`<p class="muted">Редът върви сам: шипове → лава → сняг → лед. Бутоните горе избират следващия на ръка („хвърлям с Барона“). Издайниците по пода показват на играчите какво идва — без думи.</p>`;
  /* начало на ход */
  const due=arenaDue(ms); if(due.length){ const by={}; due.forEach(d=>(by[d.ch]=by[d.ch]||[]).push(d));
    h+=`<p><b>Начало на ход</b> — стоят върху действаща клетка и още не са хвърляли този рунд:</p>`;
    Object.keys(by).forEach(ch=>{ h+=`<div class="row">`+by[ch].map(d=>`<button class="btn sm" id="arenaTurn_${d.t.id}" onclick="arenaTurn('${d.t.id}')">${ARENA_FX[ch].icon} ${esc(d.t.name)}</button>`).join('')+(by[ch].length>1&&!ARENA_FX[ch].opens?`<button class="btn sm" id="arenaAll_${ch}" onclick="arenaTurnAll('${ch}')">всички · ${ARENA_FX[ch].name.toLowerCase()}</button>`:'')+`</div>`; }); }
  const wet=ms.tokens.filter(t=>arenaSea(t)); if(wet.length) h+=`<p>🌊 В морето: <b>${arenaNames(wet)}</b> — плуване (всеки фут струва два) и 10 фута катерене по мокрия ръб, Атлетика DC 12.</p>`;
  const dn=(ar.down||[]).map(id=>ms.tokens.find(t=>t.id===id)).filter(Boolean); if(dn.length) h+=`<p>⬇ Долу (яма, вода, пукнатина): <b>${arenaNames(dn)}</b>. При следващата смяна плочата ги изхвърля обратно горе.</p>`;
  /* котките */
  if(cats.length){ h+=`<p><b>Котките</b></p>`; cats.forEach(t=>{ const C=arenaCat(t); const st=arenaDead(t)?'паднал':(f>=0&&arenaHome(ms,t)?'<b style="color:#8fe8b8">у дома</b>':(f>=0&&arenaWeak(ms,t)?'<b style="color:#ff9a7a">извън стихията си</b>':'—'));
      h+=`<div class="row" id="arenaCat_${t.id}" style="align-items:center;gap:4px"><span style="flex:1;min-width:0">${esc(t.name)}${t.hidden?' <span class="muted">(скрит)</span>':''} · <b>${t.hp}</b>/${t.max} · ${st}</span><button class="btn sm" onclick="arenaHp('${t.id}',-10)">−10</button><button class="btn sm" onclick="arenaHp('${t.id}',-5)">−5</button><button class="btn sm" onclick="arenaHp('${t.id}',-1)">−1</button><button class="btn sm" onclick="arenaHp('${t.id}',5)">+5</button><button class="btn sm" onclick="centerTok('${t.id}')">🎯</button></div>`; }); }
  /* летене */
  h+=`<p><b>Лети</b> (подът не му действа; гейзерът и виелицата — да):</p><div class="row">`+pcs.map(t=>`<button class="btn sm${t.fl?' on':''}" id="arenaFly_${t.id}" onclick="arenaFly('${t.id}')">${t.fl?'🪽 ':''}${esc(t.name)}</button>`).join('')+`</div>`;
  /* настройки */
  h+=`<p><b>Сила на пода</b></p><div class="row">`+ARENA_TIER.map((T,i)=>`<button class="btn sm${arenaTier()===i?' on':''}" id="arenaTier${i}" onclick="arenaSetTier(${i})">${T.n}</button>`).join('')+`<button class="btn sm${arenaTypes?' on':''}" id="arenaTypesB" onclick="arenaToggleTypes()">👁 Типове</button></div>`;
  const lv=ARENA_XP[ar.lvl]?ar.lvl:8, B=ARENA_XP[lv], nCats=ARENA_CAT_KEYS.reduce((a,k)=>a+(ar.cfg.n[k]||0),0), xp=nCats*ARENA_CAT_XP;
  h+=`<p><b>Котки за пускане</b> — по ${ARENA_CAT_XP} XP (CR 6)</p><table style="width:100%;font-size:12px"><tr><td></td><td>брой</td><td>ТЖ</td></tr>`+ARENA_CAT_KEYS.map(k=>`<tr><td>${ARENA_CAT[k].name}</td><td><input type="number" min="0" max="6" id="arenaN_${k}" value="${ar.cfg.n[k]||0}" style="width:52px" onchange="arenaCfg('${k}','n',this.value)"></td><td><input type="number" min="1" max="999" id="arenaH_${k}" value="${ar.cfg.hp[k]||ARENA_CAT[k].hp}" style="width:64px" onchange="arenaCfg('${k}','hp',this.value)"></td></tr>`).join('')+`</table>`;
  h+=`<div class="row"><button class="btn sm" id="arenaSpawnAll" onclick="arenaSpawnAll()">🐾 Пусни котките</button><button class="btn sm" id="arenaRs" onclick="arenaResetAsk()">↺ Отначало</button></div>`;
  h+=`<p class="muted" id="arenaXp">Бюджет за 7 герои на ниво <select id="arenaLvl" onchange="arenaSetLvl(+this.value)">${Object.keys(ARENA_XP).map(v=>`<option value="${v}"${+v===lv?' selected':''}>${v}</option>`).join('')}</select>: нисък ${B[0]*7} · умерен ${B[1]*7} · висок ${B[2]*7} XP. Избраните котки: <b>${xp} XP</b>${xp>B[2]*7?' — над високия':xp>B[1]*7?' — между умерен и висок':xp>B[0]*7?' — между нисък и умерен':' — под ниския'}. Подът не е в сметката.</p>`;
  h+=`<details><summary>Правила на арената</summary>`+
     `<p><b>Кога действа клетка:</b> когато същество влезе в нея за пръв път в рунда или започне хода си там. При смяната хвърлят само стоящите върху най-тежкия елемент на новия под. Котка у дома не страда от своя под; подът никога не поваля котка.</p>`+
     ARENA_FLOORS.map((F,i)=>`<p>${F.icon} <b>${F.name}.</b> ${arenaFloorLine(i)}</p>`).join('')+
     `<p><b>Ръбът.</b> Отляво и отдясно няма стена: избутаният пада 10 фута в морето (1d6; реакция, Атлетика или Акробатика DC 15 — наполовина) и се връща с плуване и катерене (Атлетика DC 12).</p>`+
     `<p><b>Колоните</b> са високи 10 фута, пълно укритие зад тях, катерят се (20 фута движение) и са здрава земя при всеки под. <b>Избутване:</b> Замахът на котките, Shove (Сила или Ловкост срещу DC 8 + Сила + бонус), магии. Влачи избутания с мишката — клетката му действа сама. <b>Alt + клик</b> върху същество задейства клетката под него още веднъж (второ бутане в същия рунд).</p>`+
     `<p><b>Летене.</b> Клетките не действат на летящ. Гейзерите стигат 30 фута нагоре. При сняг летящият каца в края на хода си или пада (Strong Wind). Котките скачат 25 фута със засилване — и от колона. <b>Телепорт.</b> Пристигането е влизане в клетката; междинните клетки не действат. Към място в дима или в преспа не се вижда.</p></details>`;
  h+=`</div>`; return h; }

function arenaFresh(ms){ if(!ms.arena) ms.arena={floor:-1,next:0,open:[],hit:{},down:[],tier:1,lvl:8,n:0,cfg:{n:{},hp:{}}};
  const ar=ms.arena; if(!Array.isArray(ar.open)) ar.open=[]; if(!ar.hit||typeof ar.hit!=='object') ar.hit={}; if(!Array.isArray(ar.down)) ar.down=[]; if(ar.tier==null) ar.tier=1; if(!ar.lvl) ar.lvl=8;
  if(!ar.cfg) ar.cfg={n:{},hp:{}}; if(!ar.cfg.n) ar.cfg.n={}; if(!ar.cfg.hp) ar.cfg.hp={}; ARENA_CAT_KEYS.forEach(k=>{ if(ar.cfg.n[k]==null) ar.cfg.n[k]=1; if(!ar.cfg.hp[k]) ar.cfg.hp[k]=ARENA_CAT[k].hp; }); }
/* началото на герой i: пред портата долу */
function arenaStart(i){ const c=[9,11,13,10,12,14,11][i%7], r=[29,29,29,28,28,28,27][i%7]; return [ARENA_GEO.x0+(c+.5)*(ARENA_GEO.x1-ARENA_GEO.x0)/ARENA_COLS, ARENA_GEO.y0+(r+.5)*(ARENA_GEO.y1-ARENA_GEO.y0)/ARENA_ROWS]; }

/* ---------- Регистриране ---------- */
registerMap({
  id:'arena', kind:'battle', order:30,
  tab:'Арената',
  title:'Арената', kicker:'Островът на Котбар', sub:'Шест колони. От двете страни — морето.',
  img:'assets/arena_base.jpg', video:null, vfit:'cover',
  W:1536, H:2238, gridPx:61, grid:true,
  plates:{x0:ARENA_GEO.x0,x1:ARENA_GEO.x1,y0:ARENA_GEO.y0,y1:ARENA_GEO.y1,cols:ARENA_COLS,none:true},
  lights:[], amb:ARENA_AMB0.slice(), covers:[], eyes:null, glow:null,
  start:arenaStart,
  zones:[{id:'ar1',n:1,name:'Арената',poly:[[0,0],[1,0],[1,1],[0,1]],
    dm:'Бой срещу големите котки върху под, който се обръща всеки рунд. Нищо не се обяснява на играчите: издайниците за следващия под са по самия под и по колоните. Всичко за управление е в раздел „Капани“.'}],
  traps:[],
  hooks:{
    fresh:arenaFresh,
    enter(){ arenaShown=-2; arenaFlip=null; arenaAmbNow=null; arenaTellT=performance.now(); },
    leave(){ arenaFlip=null; },
    drawGround:arenaDrawGround, grid:arenaGrid, drawUnder:arenaDrawUnder, drawOver:arenaDrawOver, lights:arenaLights,
    panel:arenaPanel, round:arenaRound,
    stopAt(t,key){ return arenaWould(t,key); },
    arrived(t,info){ if(IS_PLAYER) return; const ms=MS(); if(!ms.arena) return;
      if(arenaSea(t)){ if(info&&info.from) arenaSplash(t); buildTraps(); return; }
      if(info&&info.key&&info.key!==info.from) arenaTrigger(t,info.key,{from:info.from}); buildTraps(); },
    /* Alt + клик на Водещия върху същество: клетката под него действа още веднъж (второ бутане в същия рунд) */
    click(x,y,e){ if(IS_PLAYER||!e||!e.altKey) return false; const t=tokenAt(x,y); if(!t) return false; const k=tokCell(t); if(!k){ if(arenaSea(t)){ arenaSplash(t); return true; } return false; }
      if(!arenaTrigger(t,k,{force:true})) toast('Тази клетка не му действа.'); buildTraps(); return true; },
    tokenInfo(t){ const C=arenaCat(t); if(!C) return null; const ms=MS(); const st=ms.arena.floor>=0&&arenaHome(ms,t)?' · <b>у дома</b>: предимство, подът не му действа':(ms.arena.floor>=0&&arenaWeak(ms,t)?' · <b>извън стихията си</b>: атаките срещу него с предимство, двойна щета от пода':'');
      return `КБ 15 · Раздиране ×2: +8, 2d8+5 и 1d6 ${C.el} · Замах: Сила DC 16, 1d8+5 и 10 фута избутване${st}`; },
    tokenDown(t){ const C=arenaCat(t); return C?`🐾 <b>${esc(t.name)}</b> пада.`:undefined; },
    mobs(){ return '<div class="row">'+ARENA_CAT_KEYS.map(k=>`<button class="btn sm" id="arenaAdd_${k}" onclick="arenaSpawn('${k}')">🐾 + ${ARENA_CAT[k].name}</button>`).join('')+'</div>'+
      '<div class="card" style="margin-top:12px">'+ARENA_CAT_KEYS.map(arenaCatCard).join('<hr style="border:0;border-top:1px solid rgba(255,255,255,.12);margin:10px 0">')+'</div>'; }
  },
  pend:ARENA_PEND
});
