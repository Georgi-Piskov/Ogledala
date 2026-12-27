/* ============================================================
   Островът на Котбар · Залата на трофеите — стая за проучване, карта отгоре с грид по 5 фута (16 × 24 клетки).
   Договорът с ядрото е в brorentorm-pages/LEVEL-API.md (версия 1.5). Всички имена тук започват с trophy / TROPHY_.

   Шестнайсет поставки (една е празна), пред всяка — плоча; шест мангала, които се палят и гасят.
   Какво има в този файл (стига и до екрана на играч): къде са поставките и мангалите, кой образ е на всяка,
   текстът на плочата (него героите го четат) и кои глави отварят очи на тъмно.
   Какво НЯМА тук: дали плочата лъже, уликата, какво научава групата, проверките с техните DC и репликите на
   шепнещите глави — те са в maps/trophy_dm.js, който се зарежда само на екран на Водещия.

   В общото състояние (S.maps.trophy.trophy) е само промененото:
     br    число, битове 0–5: кои мангали горят
     show  № на трофея, чийто образ и плоча са отворени сега при играчите (0 = нищо); sn се вдига при всяка смяна
     seen  [№…] показаните досега — играч може сам да ги отвори пак с клик върху поставката
     wh    {n,h,to,t} последният шепот: h = от коя глава, to = id на героя или '*', t = текстът
     dm    отметките на Водещия (кое е разбрано, минали проверки, котките, пазаренето) — шифровани с ключ от dmSeal
   Светлината: M.lights се пренарежда всеки кадър според br, затова ядрото само слага светлинните петна и осветява
   фигурите. Огънят, жарта, димът, очите и изблиците се рисуват от листове (раздел „Листовете с ефекти“ по-долу);
   без листовете рисува старият вид. Файлът се сглобява от assets/src/fx_trophy/trophy_fx_build.py. Подложката assets/trophy_map.jpg е от ChatGPT (assets/src/trophy_gpt_src.jpg) с угасени
   мангали; образите са в assets/trophy_faces.webp — и двете ги прави assets/src/trophy_make.py.
   ============================================================ */
const TROPHY_W=1024, TROPHY_H=1536, TROPHY_COLS=16, TROPHY_CW=64;
const TROPHY_AMB=[44,42,60];
/* мангалите — пиксели на подложката; ярка светлина до TROPHY_BRIGHT клетки (20 фута), полумрак до TROPHY_DIM (40 фута) */
const TROPHY_BRZ=[[330,335],[695,335],[330,668],[695,668],[330,1055],[693,1058]];
const TROPHY_BRZ_F=TROPHY_BRZ.map(b=>[b[0]/TROPHY_W,b[1]/TROPHY_H]);
const TROPHY_BRIGHT=4, TROPHY_DIM=8, TROPHY_NEAR=3.1, TROPHY_NEAR_B=1.7;
/* поставките: n = номер (и образ № n−1 в листа), x,y = средата, px,py = плочата на пода, pl = редовете на плочата.
   w:1 = глава, която отваря очи извън ярката светлина (eyes — къде са очите ѝ на подложката; fw — образът ѝ на тъмно). */
const TROPHY_PED=[
  {n:1, x:165,y:220, px:165,py:304, pl:['Преспник.','Бялото поле, по първия сняг.','Проследен по дирята и настигнат в дълбокото. Удушен с ремък.','Платено: нищо. Чист късмет.']},
  {n:2, x:165,y:428, px:165,py:512, pl:['Глашатай.','Сухата гора.','Викаше ме с гласа на майка ми. Отидох.','Платено: три нощи без сън. Наспах се после.']},
  {n:3, x:165,y:636, px:165,py:720, w:1, fw:16, eyes:[[146,621],[178,621]], pl:['Кръвопийца.','Солниците. Даваше назаем.','Изведена по пладне, с чувал на главата. Чувалът се смъкна наполовина.','Платено: един живот. Останаха осем.']},
  {n:4, x:165,y:844, px:165,py:928, pl:['Василиск.','Каменната градина.','Показах му собствените му очи в черно стъкло.','Платено: своя вещ. Огледалото на майка ми. Още ми липсва.']},
  {n:5, x:165,y:1052,px:165,py:1136,pl:['Глиган-човекоядец.','Нивите край Долни брод.','Изяде трима орачи. Свален след три дни гонитба.','Платено: само късмет.']},
  {n:6, x:165,y:1260,px:165,py:1344,pl:['Скрежозъб.','Ледът над Сивото езеро.','Удушен върху собствения му лед, с голи лапи.','Платено: малко късмет.']},
  {n:7, x:862,y:220, px:862,py:304, pl:['Жаролап.','Гърлото на Червения хълм.','Подмамен върху езерото, което му замразих. Изстина, преди да скочи.','Платено: едно заклинание. Имам и други.']},
  {n:8, x:862,y:428, px:862,py:512, pl:['Рогач-кръвник.','Двата хълма.','Заведох го в пасището на Каменния овен. Свършиха се един друг.','Платено: един живот. Останаха седем.']},
  {n:9, x:862,y:636, px:862,py:720, w:1, fw:17, eyes:[[845,621],[876,621]], pl:['Кръвопиец.','Горният град. Съдеше.','Кол в сърцето, в собствената му съдебна зала.','Платено: късмет и нищо друго.']},
  {n:10,x:862,y:844, px:862,py:928, pl:['Каменен овен.','Двата хълма.','Виж Рогача. Аз само гледах.','Платено: една нощ без сън. Гледах до зори.']},
  {n:11,x:862,y:1052,px:862,py:1136,pl:['Грифон.','Гнездото над Белия зъбер.','Взет жив. Умря от старост в двора ми.','Платено: своя вещ. Нашийникът ми. Не си го взех.']},
  {n:12,x:862,y:1260,px:862,py:1344,pl:['Тръногрив.','Бодливата клисура.','Никой не го удря отблизо два пъти. Извиках снега и стрелях отдалеч.','Платено: едно заклинание. Дреболия.']},
  {n:13,x:512,y:300, px:512,py:408, pl:['Змей.','Проломът.','Двубой от зори до мрак. Сам.','Платено: късметът на смелите.']},
  {n:14,x:512,y:585, px:512,py:650, pl:['Княз на кръвопийците.','Кулата над прохода.','Двубой от залез до изгрев.','Платено: късмет. Повече, отколкото ми се полага.']},
  {n:15,x:512,y:838, px:512,py:928, pl:['— — —','Не е убита.','Хвана ме в лъжа.','Платено: двойно.']},
  {n:16,x:512,y:1120,px:512,py:1215,pl:['Блатен бивняк.','Тресавището при Трите върби.','Свален цял. Нито драскотина по бивните.','Платено: късмет.']}
];
const TROPHY_BY={}; TROPHY_PED.forEach(p=>TROPHY_BY[p.n]=p);
const TROPHY_SK={inv:'Разследване',ins:'Проницателност',med:'Медицина',nat:'Природа',arc:'Аркана',rel:'Религия',his:'История',prc:'Възприятие',sur:'Оцеляване'};
/* листът с образите: решетка, клетка по клетка (прави го assets/src/trophy_make.py) */
const TROPHY_FACE={src:'assets/trophy_faces.webp',cols:6,cell:336};
/* бележките за Водещия са в отделен файл и не се зареждат на екран на играч */
if(!IS_PLAYER){ const trophyDmS=document.createElement('script'); trophyDmS.src='maps/trophy_dm.js?v='+(window.BUILD||'0'); trophyDmS.onload=()=>{ try{ if(M&&M.id==='trophy') buildTraps(); }catch(e){} }; document.head.appendChild(trophyDmS); }
function trophyDm(n){ return (!IS_PLAYER&&window.TROPHY_DM&&window.TROPHY_DM.T&&window.TROPHY_DM.T[n])||null; }

/* ---------- Състояние ---------- */
function trophyFresh(ms){ if(!ms.trophy||typeof ms.trophy!=='object') ms.trophy={}; const f=ms.trophy; if(typeof f.br!=='number') f.br=63; if(typeof f.show!=='number') f.show=0; if(typeof f.sn!=='number') f.sn=0; if(!Array.isArray(f.seen)) f.seen=[]; if(f.wh===undefined) f.wh=null; if(typeof f.dm!=='string') f.dm=''; }
function trophySt(){ const ms=S&&S.maps&&S.maps.trophy; if(!ms) return {br:63,show:0,sn:0,seen:[],wh:null,dm:''}; if(!ms.trophy||!Array.isArray(ms.trophy.seen)) trophyFresh(ms); return ms.trophy; }
function trophyLit(i){ return !!((trophySt().br>>i)&1); }
/* светлината на едно място: 2 ярка, 1 полумрак, 0 тъмно */
function trophyLight(x,y){ let best=1e9; for(let i=0;i<TROPHY_BRZ.length;i++){ if(!trophyLit(i)) continue; const d=Math.hypot(TROPHY_BRZ[i][0]-x,TROPHY_BRZ[i][1]-y); if(d<best) best=d; } const c=best/TROPHY_CW; return c<=TROPHY_BRIGHT?2:(c<=TROPHY_DIM?1:0); }
function trophyAwake(p){ return !!p.w&&trophyLight(p.x,p.y)<2; }
function trophyPcs(){ return ((MS()||{}).tokens||[]).filter(t=>t.type==='pc'&&!t.hidden); }
/* героите пред поставката: до TROPHY_NEAR клетки от средата ѝ или пред плочата */
function trophyIsNear(t,p){ const r=TROPHY_NEAR*TROPHY_CW; return Math.hypot(t.x-p.x,t.y-p.y)<=r||Math.hypot(t.x-p.px,t.y-p.py)<=r*.75; }
function trophyNear(p){ return trophyPcs().filter(t=>trophyIsNear(t,p)).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y)); }
function trophyPedAt(x,y){ for(const p of TROPHY_PED){ if(Math.hypot(x-p.x,y-p.y)<=70||(Math.abs(x-p.px)<=36&&Math.abs(y-p.py)<=21)) return p; } return null; }
function trophyBrzAt(x,y){ for(let i=0;i<TROPHY_BRZ.length;i++){ if(Math.hypot(x-TROPHY_BRZ[i][0],y-TROPHY_BRZ[i][1])<=38) return i; } return -1; }
function trophyMine(){ const id=(typeof MEID==='string')?MEID:''; return id?(((MS()||{}).tokens||[]).find(t=>t.id===id&&!t.hidden)||null):null; }
function trophyHero(id){ const h=PCS.find(q=>q.id===id); return h?h.name:''; }

/* ---------- Образите ---------- */
let trophyAtlas=null; const trophyUrlC={};
function trophyAtlasImg(){ if(!trophyAtlas){ trophyAtlas=new Image(); let n=0; const v='?v='+(window.BUILD||'0');
    trophyAtlas.onerror=()=>{ if(n++<4) setTimeout(()=>{ trophyAtlas.src=TROPHY_FACE.src+v+'&r='+n; },900*n); };
    trophyAtlas.onload=()=>{ for(const k in trophyUrlC) delete trophyUrlC[k]; try{ if(M&&M.id==='trophy'){ if(!IS_PLAYER) buildTraps(); if(trophyCardN) trophyCardOpen(trophyCardN); } }catch(e){} };
    trophyAtlas.src=TROPHY_FACE.src+v; }
  return trophyAtlas.complete&&trophyAtlas.naturalWidth?trophyAtlas:null; }
function trophyFace(i,size){ const at=trophyAtlasImg(); const c=document.createElement('canvas'); c.width=c.height=size; const g=c.getContext('2d');
  if(at){ const cl=TROPHY_FACE.cell; g.drawImage(at,(i%TROPHY_FACE.cols)*cl,Math.floor(i/TROPHY_FACE.cols)*cl,cl,cl,0,0,size,size); } else { g.fillStyle='#17140f'; g.fillRect(0,0,size,size); } return c; }
function trophyFaceUrl(i){ if(!trophyAtlasImg()) return ''; if(trophyUrlC[i]==null){ try{ trophyUrlC[i]=trophyFace(i,112).toDataURL('image/webp',.8); }catch(e){ trophyUrlC[i]=''; } } return trophyUrlC[i]; }

/* ---------- Отметките на Водещия: шифровани в общото състояние (AES-GCM, ключ от dmSeal — играч не може да го сметне) ---------- */
let trophyMk={k:{},c:{},cat:{},bar:{}}, trophyMkSrc='', trophyKeyP=null, trophyMkSeq=0;
function trophyKey(){ if(IS_PLAYER) return Promise.resolve(null); if(!trophyKeyP) trophyKeyP=(async()=>{ const hex=await dmSeal('kotbar|trophy|otmetki'); if(!hex) return null; return crypto.subtle.importKey('raw',new Uint8Array(hex.match(/../g).map(h=>parseInt(h,16))),'AES-GCM',false,['encrypt','decrypt']); })().catch(()=>null); return trophyKeyP; }
function trophyB64(u){ let s=''; for(let i=0;i<u.length;i++) s+=String.fromCharCode(u[i]); return btoa(s); }
function trophyU8(b){ const s=atob(b), u=new Uint8Array(s.length); for(let i=0;i<s.length;i++) u[i]=s.charCodeAt(i); return u; }
async function trophyMkSave(){ if(IS_PLAYER) return; const my=++trophyMkSeq; const k=await trophyKey(); if(!k){ toast('Отметките не се записаха — няма ключ на Водещия.'); return; }
  const iv=crypto.getRandomValues(new Uint8Array(12)); const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(JSON.stringify(trophyMk)))); if(my!==trophyMkSeq) return;
  const o=new Uint8Array(12+ct.length); o.set(iv); o.set(ct,12); const b=trophyB64(o); trophyMkSrc=b; trophySt().dm=b; save(true); }
/* отметките, дошли от друг екран на Водещия или след презареждане */
function trophyMkSync(){ if(IS_PLAYER) return; const b=trophySt().dm||''; if(b===trophyMkSrc) return; trophyMkSrc=b; if(!b){ trophyMk={k:{},c:{},cat:{},bar:{}}; return; }
  trophyKey().then(async k=>{ if(!k||trophyMkSrc!==b) return; try{ const u=trophyU8(b); const o=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},k,u.slice(12)))); if(trophyMkSrc!==b) return;
    trophyMk={k:o.k||{},c:o.c||{},cat:o.cat||{},bar:o.bar||{}}; if(M&&M.id==='trophy') buildTraps(); }catch(e){} }); }
function trophyTick(g,key){ if(IS_PLAYER||!trophyMk[g]) return; if(trophyMk[g][key]) delete trophyMk[g][key]; else trophyMk[g][key]=1; trophyUi(); trophyMkSave(); }

/* ---------- Действия на Водещия ---------- */
let trophySel=0, trophyTo='*', trophyRefOpen=false, trophyMute=false;
function trophyUi(){ if(IS_PLAYER) return; buildTraps(); }
function trophyBrz(i,v,who){ if(IS_PLAYER||!TROPHY_BRZ[i]) return; const st=trophySt(); const on=!!((st.br>>i)&1); v=v==null?!on:!!v; if(v===on) return;
  st.br=v?(st.br|(1<<i)):(st.br&~(1<<i)); log(`${v?'🔥 Запален':'🌑 Угасен'} е мангал ${i+1}${who?' — '+esc(who):''}.`); pushFx('trophy_brz',TROPHY_BRZ[i][0],TROPHY_BRZ[i][1],{on:v?1:0}); save(true); trophyUi(); }
function trophyBrzAll(v){ if(IS_PLAYER) return; const st=trophySt(); const was=st.br; st.br=v?63:0; if(was===st.br) return; log(v?'🔥 Всички мангали са запалени.':'🌑 Всички мангали са угасени.');
  TROPHY_BRZ.forEach((b,i)=>{ if(((was>>i)&1)!==((st.br>>i)&1)) pushFx('trophy_brz',b[0],b[1],{on:v?1:0,q:1}); }); save(true); trophyUi(); }
function trophyShow(n,who){ if(IS_PLAYER) return; const p=TROPHY_BY[n]; if(!p) return; const st=trophySt(); st.show=n; st.sn=(st.sn||0)+1; if(!st.seen.includes(n)) st.seen.push(n);
  log(`👁 На играчите е показан трофей № ${n}${who?' — поиска '+esc(who):''}.`); pushFx('trophy_show',p.x,p.y,{}); save(true); trophyUi(); }
function trophyHide(){ if(IS_PLAYER) return; const st=trophySt(); if(!st.show) return; st.show=0; st.sn=(st.sn||0)+1; save(true); trophyUi(); }
function trophyPick(n,keep){ if(IS_PLAYER) return; trophySel=(trophySel===n&&!keep)?0:n; const p=TROPHY_BY[trophySel];
  if(p&&p.w){ const nr=trophyNear(p); trophyTo=(trophyLight(p.x,p.y)===1&&nr.length)?nr[0].id:'*'; }
  trophyUi(); const el=document.getElementById('trophyCardDm'); if(el&&trophySel) el.scrollIntoView({block:'nearest'}); }
function trophyGo(n){ const p=TROPHY_BY[n]; if(p&&M.id==='trophy') flyToXY(p.x,p.y); }
function trophySetTo(id){ trophyTo=id; trophyUi(); }
function trophyWhisper(n,txt){ if(IS_PLAYER) return; const p=TROPHY_BY[n]; txt=String(txt==null?'':txt).trim().slice(0,320); if(!p||!txt) return; const st=trophySt(); const to=(trophyTo==='*'||trophyHero(trophyTo))?trophyTo:'*';
  st.wh={n:Date.now(),h:n,to,t:txt}; log(`🕯 Шепот към ${to==='*'?'всички':esc(trophyHero(to))}: <i>${esc(txt)}</i>`); save(true); trophyUi(); }
function trophySay(n,i){ const d=trophyDm(n); const L=d&&d.whisper&&d.whisper.lines[i]; if(L) trophyWhisper(n,L.t); }
function trophySayFree(n){ const el=document.getElementById('trophyFree'); const t=el?el.value:''; if(!String(t).trim()) return; trophyWhisper(n,t); if(el) el.value=''; }
function trophyWhClear(){ if(IS_PLAYER) return; const st=trophySt(); if(!st.wh) return; st.wh=null; save(true); trophyUi(); }
/* проверка през общия прозорец: за героите пред поставката; ако няма никой там — за всички */
function trophyCheck(n,ci){ if(IS_PLAYER) return; const p=TROPHY_BY[n], d=trophyDm(n); const c=d&&d.checks&&d.checks[ci]; if(!p||!c) return; let tg=trophyNear(p); if(!tg.length) tg=trophyPcs(); if(!tg.length){ toast('На картата няма герои.'); return; }
  /* ядрото записва новото хвърляне в Хрониката заедно с DC, а Хрониката пътува до играчите — докато го записва, DC е „—“ */
  trophySel=n; trophyMute=true; try{ newPend('trophy_chk',tg,{tid:n,c:ci,sk:c.sk}); } finally { trophyMute=false; } buildSave(); trophyUi(); }
function trophyReset(){ if(IS_PLAYER) return; askConfirm({icon:'↺',title:'Залата отначало?',text:'Мангалите се палят, показаното и отметките се изчистват, героите се връщат пред вратата.',yes:'Отначало',onYes:()=>{ const ms=MS(), st=trophySt();
    st.br=63; st.show=0; st.sn=(st.sn||0)+1; st.seen=[]; st.wh=null; st.dm=''; trophyMk={k:{},c:{},cat:{},bar:{}}; trophyMkSrc=''; trophyMkSeq++; trophySel=0; trophyTo='*'; ms.pend=[];
    ms.tokens.filter(t=>t.type==='pc').forEach(t=>{ const i=PCS.findIndex(h=>h.id===t.id); if(i<0) return; const s=trophyStart(i); t.x=s[0]*TROPHY_W; t.y=s[1]*TROPHY_H; delete t.walk; });
    log('↺ Залата на трофеите е отначало.'); save(true); buildSave(); buildTokens(); trophyUi(); }}); }
function trophyStart(i){ return [(6.5+(i%4))/TROPHY_COLS,(20.5+Math.floor(i/4))/24]; }

/* ---------- Екранът за играчите: образът с плочата и шепотът ---------- */
function trophyCss(){ if(document.getElementById('trophyCss')) return; const st=document.createElement('style'); st.id='trophyCss';
  st.textContent=`#trophyCard{position:absolute;left:50%;top:50%;transform:translate(-50%,-48%) scale(.97);z-index:11;opacity:0;pointer-events:none;transition:opacity .25s,transform .25s;cursor:pointer;width:min(88vw,430px,56vh);display:flex;flex-direction:column;align-items:center}
  #trophyCard.show{opacity:1;pointer-events:auto;transform:translate(-50%,-50%)}
  #trophyCard canvas{width:100%;height:auto;aspect-ratio:1;border-radius:10px;border:2px solid #6b6252;box-shadow:0 24px 70px rgba(0,0,0,.8),0 0 0 7px rgba(12,10,8,.72);display:block;background:#14110d}
  .trophyPl{margin-top:12px;width:100%;box-sizing:border-box;padding:13px 18px 14px;background:linear-gradient(#3a352d,#262219);border:1px solid #6b6252;border-radius:4px;box-shadow:inset 0 2px 0 rgba(255,255,255,.07),inset 0 -3px 8px rgba(0,0,0,.5),0 12px 34px rgba(0,0,0,.6);text-align:center;color:#d9cfba;font:500 18px/1.36 'Cormorant Garamond',Georgia,serif;text-shadow:0 1px 0 rgba(0,0,0,.85)}
  .trophyPl b{display:block;font-weight:700;font-size:20px;letter-spacing:.14em;text-transform:uppercase;margin-bottom:4px}.trophyPl span{display:block}
  .trophyPl i{display:block;margin-top:7px;padding-top:7px;border-top:1px solid rgba(217,207,186,.22);font-style:normal;letter-spacing:.03em}
  #trophyWh{position:absolute;left:50%;bottom:11vh;transform:translate(-50%,10px);z-index:12;opacity:0;pointer-events:none;transition:opacity .9s,transform .9s;display:flex;align-items:center;gap:14px;width:max-content;max-width:min(92vw,640px);padding:13px 22px 13px 13px;background:rgba(7,5,10,.88);border:1px solid rgba(150,36,36,.55);border-radius:14px;box-shadow:0 18px 60px rgba(0,0,0,.8);cursor:pointer}
  #trophyWh.show{opacity:1;pointer-events:auto;transform:translate(-50%,0)}#trophyWh canvas{width:74px;height:74px;border-radius:50%;flex:none;border:1px solid rgba(150,36,36,.6)}
  #trophyWh p{margin:0;font:italic 500 21px/1.35 'Cormorant Garamond',Georgia,serif;color:#eadede;text-shadow:0 0 14px rgba(190,40,40,.45)}
  .trophyRow{display:flex;align-items:center;gap:7px;padding:5px 2px;border-bottom:1px solid #1c212b;font-size:12.5px;cursor:pointer}.trophyRow.sel{background:rgba(201,162,76,.1)}.trophyRow .no{width:20px;text-align:right;color:var(--muted)}.trophyRow .nm{flex:1;font-weight:600;min-width:0}.trophyRow .st{font-size:11px;color:var(--muted);white-space:nowrap}
  .trophyTag{font-size:10px;letter-spacing:.08em;text-transform:uppercase;padding:2px 7px;border-radius:999px;border:1px solid;white-space:nowrap}.trophyTag.lie{color:#f0998e;border-color:#7a2f28}.trophyTag.true{color:#93d6a8;border-color:#2c6a43}.trophyTag.open{color:#c9c2b0;border-color:#5c5749}
  .trophyFc{width:66px;height:66px;border-radius:8px;flex:none;background:#222 center/cover;border:2px solid #6b6252}
  .trophyPlDm{margin:8px 0;padding:8px 10px;background:#1b1813;border-left:3px solid #6b6252;font:500 14.5px/1.4 'Cormorant Garamond',Georgia,serif;color:#d9cfba}
  .trophyChk{display:flex;gap:8px;align-items:flex-start;margin:6px 0;font-size:12px;line-height:1.4}.trophyChk .btn{flex:none}.trophyChk.done span{color:#93d6a8}
  .trophyLn{display:flex;gap:8px;align-items:flex-start;margin:5px 0;font-size:12.5px;line-height:1.4}.trophyLn .btn{flex:none}.trophyLn small{display:block;color:var(--muted);font-size:10.5px;letter-spacing:.05em;text-transform:uppercase}.trophyLn.pay small{color:#e0a84c}
  .trophyTk{display:flex;gap:8px;align-items:flex-start;margin:6px 0;font-size:12.5px;line-height:1.4;cursor:pointer}.trophyTk input{margin-top:3px;flex:none}.trophyTk small{color:var(--muted)}
  .trophyHd{margin-top:6px;padding:5px 8px;border-radius:7px;border:1px solid #2a2f3a;font-size:12px;cursor:pointer}.trophyHd.awake{border-color:#7a2f28;background:rgba(150,36,36,.12)}
  .trophyLast{margin:8px 0;padding:7px 9px;border-radius:7px;background:rgba(150,36,36,.1);border:1px solid #4a2320;font-size:12px;line-height:1.4}
  #trophyFree{flex:1;min-width:0;background:#10131a;color:#e6e0d2;border:1px solid var(--line);border-radius:8px;padding:6px 8px;font:12.5px Manrope,system-ui,sans-serif}`;
  document.head.appendChild(st); }
let trophyCardN=0, trophyWhT=null, trophyBase=false, trophySnSeen=0, trophyWhSeen=0;
function trophyHost(){ return document.getElementById('app')||document.body; }
function trophyCardClose(){ trophyCardN=0; const el=document.getElementById('trophyCard'); if(el) el.classList.remove('show'); }
function trophyCardOpen(n){ const p=TROPHY_BY[n]; if(!p) return; trophyCss(); let el=document.getElementById('trophyCard'); if(!el){ el=document.createElement('div'); el.id='trophyCard'; el.onclick=trophyCardClose; trophyHost().appendChild(el); }
  el.innerHTML=''; el.appendChild(trophyFace(n-1,TROPHY_FACE.cell)); const d=document.createElement('div'); d.className='trophyPl';
  p.pl.forEach((t,i)=>{ if(!t) return; const s=document.createElement(i===0?'b':(i===p.pl.length-1?'i':'span')); s.textContent=t; d.appendChild(s); }); el.appendChild(d); trophyCardN=n; el.classList.add('show'); }
function trophyWhHide(){ clearTimeout(trophyWhT); const el=document.getElementById('trophyWh'); if(el) el.classList.remove('show'); }
function trophyWhShow(w){ const p=TROPHY_BY[w.h]; trophyCss(); let el=document.getElementById('trophyWh'); if(!el){ el=document.createElement('div'); el.id='trophyWh'; el.onclick=trophyWhHide; trophyHost().appendChild(el); }
  el.innerHTML=''; if(p&&p.fw!=null) el.appendChild(trophyFace(p.fw,148)); const t=document.createElement('p'); t.textContent=String(w.t||''); el.appendChild(t); el.classList.add('show');
  clearTimeout(trophyWhT); trophyWhT=setTimeout(trophyWhHide,Math.max(12000,String(w.t||'').length*95)); try{ sfx('tell'); }catch(e){} }
/* играч: следи какво показва Водещият. Първото получено състояние само се запомня — стар шепот не се повтаря на нов екран. */
function trophySync(){ if(!IS_PLAYER||!S||!(S.rev>0)) return; const st=trophySt(); const wn=st.wh?st.wh.n:0;
  if(!trophyBase){ trophyBase=true; trophySnSeen=st.sn; trophyWhSeen=wn; if(st.show) trophyCardOpen(st.show); return; }
  if(st.sn!==trophySnSeen){ trophySnSeen=st.sn; if(st.show) trophyCardOpen(st.show); else trophyCardClose(); }
  if(wn!==trophyWhSeen){ trophyWhSeen=wn; const me=(typeof MEID==='string')?MEID:''; if(st.wh&&(st.wh.to==='*'||(me&&st.wh.to===me))) trophyWhShow(st.wh); else trophyWhHide(); }
  if(trophyCardN&&!st.seen.includes(trophyCardN)) trophyCardClose(); }

/* ---------- Рисуване ---------- */
function trophyDrawGround0(now){ M.amb=TROPHY_AMB; M.lights=TROPHY_BRZ_F.filter((b,i)=>trophyLit(i)); trophySync();
  for(let i=0;i<TROPHY_BRZ.length;i++){ if(trophyLit(i)&&Math.random()<.035) sparks(TROPHY_BRZ[i][0],TROPHY_BRZ[i][1]-4,1,'#ffc870',{dir:-1.57,arc:.6,sp0:.3,sp1:1.1,l0:18,l1:44}); } }
function trophyLights0(now,cw){ lightPool(512,70,cw*3.2,'120,140,200',.2); lightPool(512,1470,cw*3.2,'120,140,200',.2);
  TROPHY_PED.forEach(p=>{ if(!trophyAwake(p)) return; const k=.75+.25*Math.sin(now/700+p.n); p.eyes.forEach(e=>lightPool(e[0],e[1],cw*.42,'255,70,48',.85*k)); lightPool(p.x,p.y-10,cw*1.5,'150,30,30',.16*k); }); }
function trophyEyes0(now){
  /* очите на будните глави — виждат ги всички (старият вид: резерва, докато листът не е дошъл) */
  TROPHY_PED.forEach(p=>{ if(!trophyAwake(p)) return; const k=.7+.3*Math.sin(now/700+p.n); ctx.save(); ctx.globalCompositeOperation='lighter';
    p.eyes.forEach(e=>{ const g=ctx.createRadialGradient(e[0],e[1],0,e[0],e[1],8); g.addColorStop(0,`rgba(255,210,190,${.95*k})`); g.addColorStop(.3,`rgba(255,60,40,${.7*k})`); g.addColorStop(1,'rgba(255,30,20,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(e[0],e[1],8,0,7); ctx.fill(); }); ctx.restore(); }); }
function trophyDmLayer(now){ const st=trophySt(); if(IS_PLAYER) return;
  /* само при Водещия: номерата, присъдата на цвят, какво е показано, кой е буден */
  ctx.save(); ctx.textAlign='center'; ctx.textBaseline='middle';
  TROPHY_PED.forEach(p=>{ const d=trophyDm(p.n); const col=!d?'#5a5a5a':(d.v==='lie'?'#b8483e':(d.v==='true'?'#3d8a58':'#7a7466')); const bx=p.x-54, by=p.y-56;
    if(trophyAwake(p)){ ctx.lineWidth=3; ctx.strokeStyle=`rgba(220,50,40,${.45+.3*Math.sin(now/400)})`; ctx.beginPath(); ctx.arc(p.x,p.y,76,0,7); ctx.stroke(); }
    if(st.show===p.n){ ctx.lineWidth=4; ctx.strokeStyle='#f6dc92'; ctx.beginPath(); ctx.arc(p.x,p.y,71,0,7); ctx.stroke(); }
    if(trophySel===p.n){ ctx.lineWidth=2.5; ctx.strokeStyle='rgba(255,255,255,.9)'; ctx.setLineDash([9,7]); ctx.beginPath(); ctx.arc(p.x,p.y,80,0,7); ctx.stroke(); ctx.setLineDash([]); }
    ctx.beginPath(); ctx.arc(bx,by,15,0,7); ctx.fillStyle=col; ctx.fill(); ctx.lineWidth=2.5; ctx.strokeStyle=st.seen.includes(p.n)?'#f6dc92':'rgba(10,8,6,.9)'; ctx.stroke();
    ctx.font='700 15px Manrope,system-ui,sans-serif'; ctx.fillStyle='#fff'; ctx.fillText(String(p.n),bx,by+1);
    if(trophyMk.k[p.n]){ ctx.beginPath(); ctx.arc(bx+15,by-12,5.5,0,7); ctx.fillStyle='#f6dc92'; ctx.fill(); ctx.lineWidth=1.5; ctx.strokeStyle='rgba(10,8,6,.9)'; ctx.stroke(); } });
  ctx.font='700 13px Manrope,system-ui,sans-serif'; TROPHY_BRZ.forEach((b,i)=>{ ctx.lineWidth=3; ctx.strokeStyle='rgba(8,7,6,.85)'; ctx.strokeText(String(i+1),b[0]+40,b[1]-30); ctx.fillStyle=trophyLit(i)?'#ffcf8a':'#9aa0ac'; ctx.fillText(String(i+1),b[0]+40,b[1]-30); });
  ctx.restore(); }

/* ---------- Ефекти, които виждат всички екрани ---------- */
Object.assign(PFX,{
  trophy_brz:(x,y,o,w)=>{ if(o&&o.on){ addLight(x,y,w*5,'255,190,110',.8,900); sparks(x,y,14,'#ffc870',{sp0:.6,sp1:2.4,l0:14,l1:34}); if(!o.q) sfx('close'); }
    else { steam(x,y,14,{r0:6,r1:12,l0:70,l1:130,a:.26,spread:10}); if(!(o&&o.q)) sfx('tell'); } },
  trophy_show:(x,y,o,w)=>{ addLight(x,y,w*2.4,'255,224,170',.55,1100); }
});

/* ---------- Панелът на залата (раздел „Капани“ при Водещия) ---------- */
function trophyTag(v){ return v?`<span class="trophyTag ${v}">${{lie:'лъже','true':'вярна',open:'кука'}[v]||''}</span>`:''; }
function trophyPanel(){ trophyCss(); trophyMkSync(); const st=trophySt(), D=window.TROPHY_DM; let h='';
  if(!D) h+=`<p class="muted">Бележките за трофеите се зареждат…</p>`;
  h+=`<div class="card"><div class="zhead"><div class="ticon">🔥</div><div class="tname">Мангали</div></div><div class="row">`+
    TROPHY_BRZ.map((b,i)=>`<button class="btn sm ${trophyLit(i)?'on':''}" id="trophyBrz_${i}" onclick="trophyBrz(${i})">${trophyLit(i)?'🔥':'🌑'} ${i+1}</button>`).join('')+
    `</div><div class="row"><button class="btn sm" id="trophyBrzOn" onclick="trophyBrzAll(true)">Запали всички</button><button class="btn sm" id="trophyBrzOff" onclick="trophyBrzAll(false)">Угаси всички</button></div>`+
    TROPHY_PED.filter(p=>p.w).map(p=>{ const L=trophyLight(p.x,p.y), d=trophyDm(p.n)||{}; return `<div class="trophyHd ${L<2?'awake':''}" id="trophyHd_${p.n}" onclick="trophyPick(${p.n},1)"><b>№ ${p.n} · ${esc(d.name||'')}</b> — ${['на тъмно: чува се в цялата зала','в полумрак: шепне на онзи до нея','на светло: мълчи'][L]}</div>`; }).join('')+`</div>`;
  if(st.wh) h+=`<div class="trophyLast" id="trophyLast">🕯 Последен шепот → <b>${st.wh.to==='*'?'всички':esc(trophyHero(st.wh.to))}</b>: <i>${esc(st.wh.t)}</i> <button class="btn sm" id="trophyWhClear" onclick="trophyWhClear()">Скрий при играчите</button></div>`;
  const sel=trophySel&&TROPHY_BY[trophySel]?TROPHY_BY[trophySel]:null;
  if(sel){ const d=trophyDm(sel.n)||{}, n=sel.n, shown=st.show===n;
    h+=`<div class="card" id="trophyCardDm" style="border-color:var(--gold)"><div class="zhead"><div class="trophyFc" style="background-image:url('${trophyFaceUrl(n-1)}')"></div><div class="tname">№ ${n} · ${esc(d.name||sel.pl[0])}<div class="muted" style="font-weight:400">${esc(d.kind||'')}</div></div>${trophyTag(d.v)}</div>`+
      `<div class="trophyPlDm">${sel.pl.filter(Boolean).map(esc).join('<br>')}</div>`+
      (d.clue?`<div class="kv"><div>На образа</div><div>${esc(d.clue)}</div><div>Истината</div><div>${esc(d.truth||'')}</div><div>Научават</div><div><b>${esc(d.learn||'')}</b></div></div>`:'')+
      ((d.checks||[]).map((c,i)=>`<div class="trophyChk ${trophyMk.c[n+'.'+i]?'done':''}"><button class="btn sm" id="trophyChk_${n}_${i}" onclick="trophyCheck(${n},${i})">🎲 ${TROPHY_SK[c.sk]||c.sk} DC ${c.dc}</button><span>${trophyMk.c[n+'.'+i]?'✓ ':''}${esc(c.ok)}</span></div>`).join(''))+
      `<div class="row"><button class="btn sm ${shown?'on':'ok'}" id="trophyShowB" onclick="${shown?'trophyHide()':`trophyShow(${n})`}">${shown?'◌ Скрий от играчите':'👁 Покажи на играчите'}</button><button class="btn sm" onclick="trophyGo(${n})">🎯</button>`+
      `<button class="btn sm ${trophyMk.k[n]?'on':''}" id="trophyKnow" onclick="trophyTick('k',${n})">${trophyMk.k[n]?'💡 Разбрано':'💡 Групата го разбра'}</button></div>`;
    if(d.whisper){ const W=d.whisper, L=trophyLight(sel.x,sel.y), nr=trophyNear(sel).map(t=>t.id);
      h+=`<h4>Шепотът</h4><div class="kv"><div>Говори</div><div><b>${esc(W.rule)}</b></div><div>Каква е</div><div>${esc(W.who)}</div><div>Иска</div><div>${esc(W.wants)}</div><div>Цена</div><div>${esc(W.price)}</div><div>Дава</div><div>${esc(W.gives)}</div></div>`+
        (L===2?`<p class="muted" id="trophySilent">Сега е на светло и мълчи. Угаси мангала до нея.</p>`:`<p class="muted" id="trophySilent">${L===1?'Полумрак: шепне само на онзи, който стои до нея.':'Тъмно: чува я цялата зала.'}</p>`)+
        `<div class="row" id="trophyToRow"><button class="btn sm ${trophyTo==='*'?'on':''}" id="trophyTo_all" onclick="trophySetTo('*')">На всички</button>`+
        PCS.map(q=>`<button class="btn sm ${trophyTo===q.id?'on':''}" id="trophyTo_${q.id}" title="${esc(q.name)}" onclick="trophySetTo('${q.id}')">${nr.includes(q.id)?'● ':''}${esc(q.name)}</button>`).join('')+`</div>`+
        W.lines.map((ln,i)=>`<div class="trophyLn ${ln.pay?'pay':''}"><button class="btn sm" id="trophySay_${n}_${i}" onclick="trophySay(${n},${i})">➤</button><span><small>${esc(ln.k)}</small>${esc(ln.t)}</span></div>`).join('')+
        `<div class="row"><input id="trophyFree" maxlength="300" placeholder="Свой шепот — само въпрос…"><button class="btn sm" id="trophyFreeB" onclick="trophySayFree(${n})">➤</button></div>`; }
    h+=`</div>`; }
  h+=`<h4>Трофеите</h4>`+TROPHY_PED.map(p=>{ const d=trophyDm(p.n)||{}; return `<div class="trophyRow ${trophySel===p.n?'sel':''}" id="trophyRow_${p.n}" onclick="trophyPick(${p.n})"><span class="no">${p.n}</span><span class="nm">${esc(d.name||p.pl[0])}</span>${trophyTag(d.v)}<span class="st">${st.show===p.n?'👁 сега':(st.seen.includes(p.n)?'видян':'')}</span><span class="st">${trophyMk.k[p.n]?'💡':''}</span></div>`; }).join('');
  if(D){ h+=`<h4>Какво знае групата за котките</h4>`+D.CATS.map(c=>`<label class="trophyTk"><input type="checkbox" id="trophyCat_${c.k}" ${trophyMk.cat[c.k]?'checked':''} onchange="trophyTick('cat','${c.k}')"><span><b>${esc(c.name)}</b> — ${esc(c.t)} <small>№ ${c.src.join(', ')}</small></span></label>`).join('');
    h+=`<h4>Какво знае групата за пазаренето</h4>`+D.BAR.map(c=>`<label class="trophyTk"><input type="checkbox" id="trophyBar_${c.k}" ${trophyMk.bar[c.k]?'checked':''} onchange="trophyTick('bar','${c.k}')"><span><b>${esc(c.t)}</b> <span class="muted">${esc(c.d)}</span> <small>№ ${c.src.join(', ')}</small></span></label>`).join('');
    h+=`<details class="trophyRef" ${trophyRefOpen?'open':''} ontoggle="trophyRefOpen=this.open"><summary>Правилата на залата</summary><p style="font-size:12.5px;line-height:1.5">${D.RULES}</p></details>`; }
  h+=`<p class="muted" style="margin-top:10px">Клик върху поставка я избира, клик върху мангал го пали или гаси. Цветът на номера (червен — лъже, зелен — вярна), номерата и кръговете са само при теб. Играчите виждат само образа и плочата, които им покажеш; показаното могат да отворят пак сами.</p>`+
    `<div class="row"><button class="btn sm warn" id="trophyReset" onclick="trophyReset()">↺ Отначало</button></div>`;
  return h; }

/* ---------- Проверките: общият прозорец на ядрото. В чакащото хвърляне пътуват само № на трофея и умението; DC и текстът са при Водещия. ---------- */
const TROPHY_PEND={ trophy_chk:{
  spec(p){ const o={icon:'🔎',name:'Проверка',kw:'Проверка',logDc:false,col:'#c9a24c',ab:TROPHY_SK[p.sk]||'Проверка',dc:'—',dmg:'—',dt:'',half:false,eff:''}; if(IS_PLAYER) return o;
    const d=trophyDm(p.tid), c=d&&d.checks&&d.checks[p.c]; if(!c) return o; o.name='№ '+p.tid+' · '+d.name; if(!trophyMute) o.dc=c.dc; o.eff='<b>Успех:</b> '+esc(c.ok); return o; },
  kick(p){ return 'Проверка при трофей'; },
  anchor(p){ const q=TROPHY_BY[p.tid]; return q?[q.x,q.y]:[TROPHY_W/2,TROPHY_H/2]; },
  fire(p){ if(IS_PLAYER) return; const ok=p.targets.some(t=>t.res===1);
    log(`🔎 ${esc(TROPHY_SK[p.sk]||'Проверка')} при трофей № ${p.tid}: ${p.targets.map(t=>esc(t.name)+(t.res===1?' ✓':' ✗')).join(', ')}.`,ok?'good':'');
    if(ok){ trophyMk.c[p.tid+'.'+p.c]=1; trophyMkSave(); } trophySel=p.tid; save(true); trophyUi(); }
}};

/* ---------- Листовете с ефекти ----------
   Ядрото не дава общите листове на храмовете (fxS връща нищо при храм), затова залата си ги тегли сама: два свои
   (assets/trophy_fx_fire.webp — пламък с прозрачност; assets/trophy_fx_set.webp — ореоли, блясъци, жар, прашинки) и три общи
   (assets/fx_puff, fx_ring, fx_mist). Записите са в същия вид като на ядрото и се рисуват с неговите fxC/fxR.
   Докато листът го няма, рисува старият вид (функциите с 0 накрая); питането е на всеки кадър, така че закъснял лист
   минава на новия вид от следващия кадър. Прави ги assets/src/fx_trophy/trophy_fx_make.py. */
const TROPHY_FXN={fire:[9,2],set:[4,3]}, TROPHY_FXC={puff:[3,3],ring:[2,2],mist:[2,3]}, TROPHY_FXS={}, TROPHY_FXL=Object.keys(TROPHY_FXN).concat(Object.keys(TROPHY_FXC));
let trophyFxQ=0;
function trophySh(n){ const e=TROPHY_FXS[n]; return e&&e.ok?e:null; }
function trophyFxAll(){ return TROPHY_FXL; }
function trophyFxReady(){ for(let i=0;i<TROPHY_FXL.length;i++) if(!trophySh(TROPHY_FXL[i])) return false; return true; }
function trophyFxOk(){ for(let i=0;i<arguments.length;i++) if(!trophySh(arguments[i])) return false; return true; }
/* първо идва подложката, после листовете, по два наведнъж. Прекъснато теглене се пробва пак до пет пъти, без да бави следващия лист. */
function trophyFxLoad(){ if(TROPHY_FXL.every(n=>TROPHY_FXS[n])) return; const b=getImg('trophy'); if(!b.complete||!b.naturalWidth) return; for(let n;trophyFxQ<2&&(n=TROPHY_FXL.find(n=>!TROPHY_FXS[n]));) trophyFxGet(n); }
function trophyFxGet(n){ const d=TROPHY_FXN[n]||TROPHY_FXC[n], e=TROPHY_FXS[n]={ok:0,n:0,c:d[0],r:d[1],m:[],t:{}}, i=new Image(), src='assets/'+(TROPHY_FXN[n]?'trophy_fx_':'fx_')+n+'.webp'; let run=1; trophyFxQ++; const next=()=>{ if(run){ run=0; trophyFxQ--; trophyFxLoad(); } };
  /* пази се като платно: от <img> всяко рисуване е няколко пъти по-скъпо */
  const done=()=>{ if(i.naturalWidth){ const c=document.createElement('canvas'); c.width=i.naturalWidth; c.height=i.naturalHeight; c.getContext('2d').drawImage(i,0,0); e.im=c; e.w=c.width/d[0]; e.h=c.height/d[1]; e.ok=1; } next(); };
  i.onload=()=>{ if(i.decode) i.decode().then(done,done); else done(); }; i.onerror=()=>{ next(); if(++e.n<5) setTimeout(()=>{ i.src=src+'?'+e.n; },1500*e.n); }; i.src=src; }
/* оцветено копие на лист: белите светлини и сивият дим се умножават по цвета — веднъж, не на всеки кадър.
   hard — два пъти по-плътно копие: една малка рисунка вместо две големи една върху друга */
function trophyTint(n,col,hard){ const e=trophySh(n); if(!e) return null; const key=hard?col+'*':col; let q=e.t[key]; if(!q){ const c=document.createElement('canvas'); c.width=e.im.width; c.height=e.im.height; const g=c.getContext('2d'); g.drawImage(e.im,0,0); g.globalCompositeOperation='multiply'; g.fillStyle=`rgb(${col})`; g.fillRect(0,0,c.width,c.height); g.globalCompositeOperation='destination-in'; g.drawImage(e.im,0,0); if(hard){ g.globalCompositeOperation='source-over'; g.drawImage(c,0,0); } q=e.t[key]={ok:1,im:c,w:e.w,h:e.h,c:e.c,m:[]}; } return q; }

/* ---------- Рисуване от листовете ---------- */
/* отворът на всяка купа върху подложката: отместване на средата и двата радиуса */
const TROPHY_BOWL=[[0,3,24,18],[0,3,24,18],[0,3,24,18],[0,3,24,18],[0,3,24,18],[1,0,26,19]];
/* кога е запален (+) или угасен (−) всеки мангал на този екран — само за разпалването и гаснещата жар; не е в общото състояние */
const trophyBT=[0,0,0,0,0,0], TROPHY_NOL=[];
let trophyOwn=false, trophyLitL=TROPHY_NOL;
/* Огънят вече е от листа, затова списъкът M.lights се изпразва, докато ядрото рисува своите пламъци (иначе ще ги сложи
   отгоре), и се връща в drawUnder — преди фигурите, които се осветяват по него. Светлите петна по пода ги слага
   trophyLights със същите числа като ядрото. Ако Водещият е сложил „тъмно“ върху мангал (общото средство на ядрото, то
   смята по същия списък), залата не се меси и огънят остава в стария вид. */
function trophyDrawGround(now){ trophyFxLoad(); trophyDrawGround0(now); trophyOwn=trophyFxOk('fire','set')&&!(MS().hz||[]).some(h=>h.k==='dark'); if(trophyOwn){ trophyLitL=M.lights; M.lights=TROPHY_NOL; } }
function trophyLights(now,cw){ if(trophyOwn) trophyLitL.forEach((b,j)=>{ const p=.9*flickF(j,now)*bowlF(j), x=b[0]*W, y=b[1]*H; lightPool(x,y,cw*5.6,'255,170,92',.6*p); lightPool(x,y,cw*1.9,'255,214,150',.32*p); }); trophyLights0(now,cw); }
/* двете преливащи се клетки: едната плътна, другата набира — без притъмняване по средата */
function trophyMix(u){ return [Math.min(1,2-2*u),Math.min(1,2*u)]; }
/* Отдалеч (цялата зала на екрана) мангалът е две рисувания: жарта и един кадър от пламъка. Дишането на жарта, ореолът по ръба
   и преливането между кадрите се виждат само отблизо и само тогава се рисуват — на телефон без видеокарта тежи всяко рисуване. */
function trophyFires(now){ const F=trophySh('fire'), E=trophySh('set'), near=cam.s>=.62, G=near?trophyTint('set','255,176,96',1):null, tn=Date.now(); let j=0;
  for(let i=0;i<TROPHY_BRZ.length;i++){ const B=TROPHY_BOWL[i], x=TROPHY_BRZ[i][0]+B[0], y=TROPHY_BRZ[i][1]+B[1], ex=x-B[2]*1.1, ey=y-B[3]*1.1, ew=B[2]*2.2, eh=B[3]*2.2, bt=trophyBT[i];
    if(!trophyLit(i)){ /* току-що угасен: жарта под пепелта тлее още малко и се слива с нарисуваната пепел */
      if(bt<0&&tn+bt<5200&&!fxOff(x,y,60)){ const q=(tn+bt)/5200, a=Math.max(0,1-q*3.2)*.8; ctx.globalAlpha=(1-q)*(1-q)*.92; fxC(E,6,ex,ey,ew,eh); if(a>.02){ ctx.globalAlpha=a; fxC(E,4,ex,ey,ew,eh); } }
      continue; }
    const jj=j++; if(fxOff(x,y,110)) continue;
    const up=bt>0?Math.min(1,(tn-bt)/560):1, g=up*(2-up), fl=flickF(jj,now), p=.9*fl;
    const h=82*g*(1.08*fl-.08), w=62*g*(1.3-.3*fl), fx=x-w/2, fy=y+9-h*.917;
    if(!near){ const f=Math.floor(now/100+i*5.3); ctx.globalAlpha=Math.min(1,.35+.65*g); fxC(E,up<1?4:5,ex,ey,ew,eh); ctx.globalAlpha=1; fxC(F,f%18,fx,fy,w,h); continue; }
    /* жарта в купата диша: силната се прелива върху слабата */
    ctx.globalAlpha=Math.min(1,.35+.65*g); fxC(E,4,ex,ey,ew,eh); ctx.globalAlpha=g*(.5+.38*Math.sin(now/540+i*1.9)); fxC(E,5,ex,ey,ew,eh);
    /* светлината ѝ по ръба на купата и по пода до нея */
    ctx.globalAlpha=Math.min(1,.5*p*g); fxC(G,0,x-58,y-64,116,116);
    /* пламъкът: два съседни кадъра от листа се преливат */
    const t=now/150+i*5.3, f=Math.floor(t), m=trophyMix(t-f);
    ctx.globalAlpha=m[0]; fxC(F,f%18,fx,fy,w,h); if(m[1]>.02){ ctx.globalAlpha=m[1]; fxC(F,(f+1)%18,fx,fy,w,h); } }
  ctx.globalAlpha=1; }
/* очите на будните глави — виждат ги всички: два въглена и рехава тъмночервена омара около главата */
function trophyEyes(now){ const R=trophyTint('set','255,58,40',1), C=trophyTint('set','255,196,170',1), Mi=trophyTint('mist','150,28,28');
  TROPHY_PED.forEach(p=>{ if(!trophyAwake(p)||fxOff(p.x,p.y,130)) return; const k=.7+.3*Math.sin(now/700+p.n);
    /* омарата се вижда само отблизо; отдалеч е тънка черта през очите и не се рисува */
    if(Mi&&cam.s>=.62){ const t=now/2600+p.n*1.7, f=Math.floor(t), dx=Math.sin(now/1900+p.n)*7, m=trophyMix(t-f); fxR(Mi,f%6,p.x+dx,p.y+4,176,124,0,.2*k*m[0]); fxR(Mi,(f+1)%6,p.x-dx,p.y+4,176,124,0,.2*k*m[1]); }
    /* плътно червено сияние и светло ядро: без наслагване със светлина окото трябва само да е ярко, иначе отдалеч се губи */
    p.eyes.forEach(e=>{ fxR(R,0,e[0],e[1],46,46,0,k); fxR(C,0,e[0],e[1],19,19,0,k); }); }); }
function trophyDrawUnder(now){ if(trophyOwn){ M.lights=trophyLitL; trophyFires(now); }
  if(trophyFxOk('set')) trophyEyes(now); else trophyEyes0(now);
  trophyDmLayer(now); }

/* ---------- Събитията: същите звуци, проблясъци и искри (старите функции) плюс рисуваните изблици ---------- */
const TROPHY_PFX0={}; Object.keys(PFX).forEach(k=>{ if(/^trophy_/.test(k)) TROPHY_PFX0[k]=PFX[k]; });
function trophyFx(k,x,y,w,dur,o){ addAnim('trophy_fx',x,y,Object.assign({k,w},o||{}),dur); }
Object.assign(PFX,{
  trophy_brz:(x,y,o,w)=>{ const i=trophyBrzAt(x,y), on=!!(o&&o.on); if(i>=0) trophyBT[i]=(on?1:-1)*Date.now();
    if(on){ TROPHY_PFX0.trophy_brz(x,y,o,w); trophyFx('lit',x,y,w,760,{i}); }
    /* гасене: вместо парата на ядрото (в храмовете тя е в стария си вид) — рисуван дим; без листовете остава старата */
    else if(trophyFxOk('puff')){ if(!(o&&o.q)) sfx('tell'); trophyFx('out',x,y,w,4200,{i}); }
    else TROPHY_PFX0.trophy_brz(x,y,o,w); },
  trophy_show:(x,y,o,w)=>{ TROPHY_PFX0.trophy_show(x,y,o,w); trophyFx('show',x,y,w,1300); }
});
ANIMD.trophy_fx={ over:(a,k,now)=>{ const o=a.o, w=o.w||cellW(), x=a.x, y=a.y, i=o.i|0;
  if(o.k==='lit'){ /* запалване: блясък над жарта и топла светлина, която се разлива по пода */
    const G=trophyTint('set','255,178,96',1); if(!G) return;
    const e=k<.22?k/.22:1-(k-.22)/.78, s=w*(1.1+1.5*k), h=w*(1.3+1.7*easeO(k)); fxR(G,i%2,x,y,h,h,0,.62*(1-k)*(1-k)); fxR(G,2+i%2,x,y-4,s,s,0,.95*e); }
  else if(o.k==='out'){ /* гасене: три кълба дим се вдигат и се разнасят, после тънка струйка */
    const P=trophyTint('puff','132,126,120'); if(!P) return; const T=a.dur*k;
    for(let j=0;j<3;j++){ const q=(T-j*190)/1500; if(q<=0||q>=1) continue; const s=w*(.5+1.05*q)*(1+.14*j), px=x+(j-1)*w*.14*q+Math.sin(now/600+j*2)*2, py=y-4-w*(.25+1.05*q);
      fxR(P,(q<.4?0:3)+(i+j)%3,px,py,s,s,0,.52*Math.min(1,q*6)*(1-q)); }
    if(T>700){ const q=(T-700)/(a.dur-700), s=w*(.8+.5*q); fxR(P,6+i%3,x,y-w*(.55+.5*q),s,s,0,.34*Math.min(1,q*5)*(1-q)); } }
  else if(o.k==='show'){ /* образът се показва: прахът около поставката се вдига на светлината */
    const R=trophyTint('ring','255,226,176'), Mo=trophyTint('set','255,232,190');
    if(R){ const s=w*(2.1+1.3*easeO(k)); fxR(R,fxH(x,y)%4,x,y,s,s*.94,0,.3*(1-k)); }
    if(Mo){ const t=k*3, f=Math.floor(t), m=trophyMix(t-f), s=w*2.3, al=.7*Math.sin(Math.PI*k); fxR(Mo,8+f%4,x,y-w*.3*k,s,s,0,al*m[0]); fxR(Mo,8+(f+1)%4,x,y-w*.3*k,s,s,0,al*m[1]); } }
} };

registerMap({
  id:'trophy', kind:'battle', order:10,
  tab:'Трофеите',
  title:'Залата на трофеите', kicker:'Островът на Котбар', sub:'Шестнайсет поставки.<br>Една е празна.',
  img:'assets/trophy_map.jpg', video:null, vfit:'cover',
  W:TROPHY_W, H:TROPHY_H, gridPx:TROPHY_CW, grid:true,
  plates:{x0:0,x1:1,y0:0,y1:1,cols:TROPHY_COLS,none:true},
  lights:[], amb:TROPHY_AMB.slice(), covers:[], eyes:null, glow:null,
  start:trophyStart,
  zones:[{id:'tr1',n:1,name:'Залата на трофеите',poly:[[0,0],[1,0],[1,1],[0,1]],
    dm:'Стая за проучване, не за бой. Под всяка глава има плоча: какво е, къде и как е убито, каква е била цената. Половината плочи лъжат и това личи по самите глави. Четирите котки от Арената са тук; цените по плочите са уликата за „Сметката“. Главите на кръвопийците мълчат на светло и шепнат на тъмно. Всичко за управление е в раздел „Капани“.'}],
  traps:[],
  pilgrims:false,
  hooks:{
    fresh:trophyFresh,
    enter(){ trophySel=0; trophyTo='*'; trophyBase=false; trophyCss(); trophyCardClose(); trophyWhHide(); trophyAtlasImg(); trophyBT.fill(0); },
    leave(){ trophyCardClose(); trophyWhHide(); },
    drawGround:trophyDrawGround, drawUnder:trophyDrawUnder, lights:trophyLights,
    hover(x,y){ if(!IS_PLAYER) return !!trophyPedAt(x,y)||trophyBrzAt(x,y)>=0; const t=trophyMine(); const b=trophyBrzAt(x,y); if(b>=0) return !!t&&Math.hypot(t.x-TROPHY_BRZ[b][0],t.y-TROPHY_BRZ[b][1])<=TROPHY_NEAR_B*TROPHY_CW;
      const p=trophyPedAt(x,y); return !!p&&(trophySt().seen.includes(p.n)||(!!t&&trophyIsNear(t,p))); },
    click(x,y,e){ const b=trophyBrzAt(x,y), p=b>=0?null:trophyPedAt(x,y);
      if(!IS_PLAYER){ if(b>=0){ trophyBrz(b); return true; } if(p){ showPane('traps'); trophyPick(p.n,1); return true; } return false; }
      if(trophyCardN){ trophyCardClose(); return true; }
      const t=trophyMine();
      if(b>=0){ if(!t||Math.hypot(t.x-TROPHY_BRZ[b][0],t.y-TROPHY_BRZ[b][1])>TROPHY_NEAR_B*TROPHY_CW) return false; const on=trophyLit(b);
        askConfirm({icon:on?'🌑':'🔥',title:on?'Гасите мангала?':'Палите мангала?',text:'',yes:on?'Угаси':'Запали',onYes:()=>playerAsk('trophy_brz',{i:b})}); return true; }
      if(p){ if(trophySt().seen.includes(p.n)){ trophyCardOpen(p.n); return true; } if(t&&trophyIsNear(t,p)){ playerAsk('trophy_look',{n:p.n}); return true; } }
      return false; },
    playerAct(d){ if(IS_PLAYER) return; const t=d.by?MS().tokens.find(o=>o.id===d.by):null; const no=txt=>pushFx('pmsg',0,0,{txt,to:d.cid||''});
      if(d.k==='trophy_brz'){ const b=TROPHY_BRZ[d.i]; if(!b) return; if(!t||Math.hypot(t.x-b[0],t.y-b[1])>TROPHY_NEAR_B*TROPHY_CW){ no('Мангалът е далеч.'); return; } trophyBrz(d.i,null,reqWho(d)); }
      else if(d.k==='trophy_look'){ const p=TROPHY_BY[d.n]; if(!p) return; if(!t||!trophyIsNear(t,p)){ no('Оттук не се вижда добре.'); return; } trophyShow(p.n,reqWho(d)); } },
    reqLabel(q){ if(q.k==='trophy_brz') return `<b>${esc(reqWho(q))}</b> иска да ${trophyLit(q.i)?'угаси':'запали'} мангал ${q.i+1}`;
      if(q.k==='trophy_look') return `<b>${esc(reqWho(q))}</b> разглежда трофей № ${q.n} — да го види ли отблизо`; return ''; },
    reqDenied(q){ return q.k==='trophy_brz'?'Водещият спира ръката ви.':'Още не.'; },
    panel:trophyPanel
  },
  pend:TROPHY_PEND
});
