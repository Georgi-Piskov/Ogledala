/* ============================================================
   Карта II · Залата на везната — „Везната“
   Каменна зала, гледана от първо лице. Проекция на Броренторм държи везна; на едното блюдо има шепа
   скъпоценни камъни. Наоколо лежат 48 вещи. Всеки герой взима по една и я слага на другото блюдо.
   Каквото и да сложат, камъните остават долу и богът добавя още — докато някой не сложи вярната вещ.
   По избор на Водещия има и втора половина (още една вещ върху вярната).

   Договорът с ядрото е в LEVEL-API.md. Всички имена тук започват със scale / SCALE_.
   Сцената няма мрежа и пулчета: героите стоят извън картината (start връща място извън света),
   а на екрана ги представят медальоните най-долу.
   Коя вещ е вярната не пише никъде в явен вид: тук и в общото състояние стои само отпечатък —
   dmSeal('veznata|' + сол + '|' + id на вещта) от договора (LEVEL-API 1.4). Разпознава го само екран на Водещия.
   Останалите настройки (наказание, реплики, опити, камъни) са в общото състояние (ms.scale.cfg), за да са
   еднакви на всички екрани на Водещия. Чакащите стъпки (реплика, наказание, наредено слагане) също са там
   (ms.scale.due) — довършва ги който и да е екран на Водещия, и след презареждане.

   ЗАВИСИМОСТИ ИЗВЪН ДОГОВОРА (core/net.js; в LEVEL-API 1.4 няма равностойни). Който ги преименува или
   смени смисъла им в ядрото, трябва да пипне и scaleTick() тук — иначе чакащите стъпки спират:
     isLeader()  — чакащите стъпки ги изпълнява само водещият екран на Водещия (иначе два екрана ги пускат по два пъти);
     HYD         — не се изпълнява нищо, преди екранът да е получил общото състояние;
     undoing     — вдига се, докато се изпълнява чакаща стъпка, за да не влезе тя като отделна стъпка за „↶ Назад“
                   (иначе „Назад“ връща състояние с просрочена стъпка и тя се изпълнява пак).
   Картинките се правят от assets/src/scale_make.py, листовете на ефектите (scale_fx_*.webp) — от assets/src/fx_scale/scale_fx_make.py.
   ============================================================ */

/* ---------- Вещите. Редът е редът на клетките в assets/scale_items.webp (8 колони по 256 px). ---------- */
const SCALE_ITEMS=[
  {id:'head',n:'Каменна глава',z:1.4},{id:'mill',n:'Воденичен камък',z:1.4},{id:'block',n:'Гранитен блок',z:1.3},{id:'hammer',n:'Обсидианов чук',z:1.1},
  {id:'ball',n:'Каменно кълбо',z:1.1},{id:'anchor',n:'Каменна котва',z:1.3},{id:'drum',n:'Къс от колона',z:1.35},{id:'mirror',n:'Обсидианово огледало',z:.95},
  {id:'heart',n:'Глинено сърце',z:.8},{id:'urn',n:'Урна с пепел',z:1.05},{id:'book',n:'Книга',z:.95},{id:'bird',n:'Птица в клетка',z:1.1},
  {id:'mask',n:'Нефритена маска',z:1},{id:'amber',n:'Кехлибар',z:.8},{id:'lapis',n:'Лазурит',z:.8},{id:'silk',n:'Топ коприна',z:1},
  {id:'shoe',n:'Детска обувка',z:.66},{id:'bread',n:'Хляб',z:.82},{id:'doll',n:'Парцалена кукла',z:.85},{id:'beads',n:'Молитвена броеница',z:.72},
  {id:'pomegr',n:'Нар',z:.7},{id:'wheat',n:'Сноп жито',z:1},{id:'knife',n:'Кремъчен нож',z:.8},{id:'soil',n:'Шепа пръст',z:.78},
  {id:'cskull',n:'Кристален череп',z:.95},{id:'pearls',n:'Перлени нанизи',z:.85},{id:'tusk',n:'Бивник с резба',z:1.35},{id:'feather',n:'Перо',z:.9},
  {id:'skull',n:'Череп',z:.9},{id:'letter',n:'Писмо',z:.7},{id:'hair',n:'Кичур коса',z:.66},{id:'candle',n:'Свещ',z:.85},
  {id:'hourglass',n:'Пясъчен часовник',z:.95},{id:'conch',n:'Раковина',z:.95},{id:'idol',n:'Идол от слонова кост',z:.9},{id:'lily',n:'Цвете',z:.95},
  {id:'eye',n:'Око',z:.5,lie:{r:-.5,fy:.58}},{id:'pebble',n:'Речно камъче',z:.56},{id:'needle',n:'Игла с конец',z:.6},{id:'tooth',n:'Млечен зъб',z:.5},
  {id:'scallop',n:'Мидена черупка',z:.62},{id:'ring',n:'Костен пръстен',z:.52},{id:'dice',n:'Зарове',z:.56},{id:'key',n:'Костен ключ',z:.6},
  {id:'vial',n:'Стъкленица',z:.6},{id:'bowl',n:'Празна паница',z:.8},{id:'nest',n:'Гнездо с яйце',z:.8},{id:'crown',n:'Корона от рог',z:.95}
];
/* ширина и височина на изрязаната вещ в клетката ѝ (от scale_make.py → scale_atlas.json) */
const SCALE_WH=[[180,240],[178,240],[240,212],[183,240],[230,240],[214,240],[175,240],[218,240],[172,240],[178,240],[207,240],[180,240],[211,240],[234,240],[240,228],[240,210],[240,218],[240,202],[206,240],[238,240],[229,240],[208,240],[240,239],[240,197],[222,240],[240,171],[216,240],[208,240],[231,240],[240,189],[153,240],[132,240],[146,240],[211,240],[101,240],[206,240],[240,131],[240,180],[228,240],[175,240],[240,220],[240,183],[240,184],[240,209],[120,240],[240,186],[240,205],[240,177]];
/* къде вещта допира камъка: [среда, ширина] на долния ѝ край в дялове от клетката и каква част от него е плътна (fx_scale/scale_veshti_make.py stapki) */
const SCALE_FT=[[.041,.293,1],[-.021,.426,1],[-.178,.387,1],[.266,.18,1],[-.006,.52,1],[-.049,.691,1],[-.002,.605,1],[.01,.473,1],[-.027,.266,1],[-.002,.387,1],[.021,.605,1],[-.002,.699,1],[.035,.633,.932],[-.084,.48,1],[-.123,.402,1],[-.025,.363,1],[-.17,.512,1],[0,.609,1],[.025,.637,.663],[.107,.332,1],[0,.555,1],[-.256,.293,.8],[-.371,.195,1],[.141,.289,1],[-.141,.508,1],[.082,.445,1],[-.207,.414,1],[-.305,.055,1],[-.053,.645,.667],[-.189,.387,1],[-.102,.359,.989],[.004,.5,1],[-.002,.566,1],[.213,.293,1],[.01,.215,1],[-.295,.059,1],[-.027,.477,1],[-.062,.586,1],[-.021,.848,.465],[-.008,.445,.526],[.008,.539,1],[-.002,.582,1],[.215,.336,1],[.303,.184,1],[-.002,.449,1],[-.004,.531,1],[-.096,.527,.763],[-.08,.652,1]];
const SCALE_CELL=256, SCALE_COLS=8, SCALE_BOT=(256-8)/256;
const SCALE_SOIL='soil';      // вещта за втората половина
const SCALE_G0=9;             // камъни на блюдото в началото

/* ---------- Къде лежат вещите: редове от дъното на залата към нас. y е мястото, на което стъпват; k е размерът на клетка при z=1. ---------- */
const SCALE_ROWS=[
  {y:877, x0:62,  x1:96,  k:76,  j:0,  ids:['eye']},                                                       // лявата пейка
  {y:885, x0:8,   x1:142, k:76,  j:.3, ids:['hourglass','candle']},
  {y:884, x0:882, x1:1016,k:76,  j:.3, ids:['urn','idol']},                                                // дясната пейка
  {y:938, x0:150, x1:875, k:84,  j:1,  ids:['head','drum','tusk','crown','cskull','block','mill']},        // подът пред подиума
  {y:990, x0:110, x1:915, k:96,  j:.4, ids:['mask','conch','book','lily','pearls','amber','anchor']},      // стъпалата
  {y:1050,x0:95,  x1:950, k:110, j:.4, ids:['doll','scallop','feather','lapis','nest','silk','bird']},
  {y:1126,x0:35,  x1:990, k:124, j:.4, ids:['ball','bread','hair','letter','shoe','wheat','hammer']},
  {y:1207,x0:60,  x1:965, k:134, j:.5, ids:['skull','bowl','mirror','pomegr','vial','beads']},             // масата, отзад
  {y:1244,x0:40,  x1:985, k:150, j:.5, ids:['key','soil','ring','needle','heart','tooth','knife','dice','pebble']} // масата, отпред
];
function scaleH(n){ const v=Math.sin(n*127.1+311.7)*43758.5453; return v-Math.floor(v); }
function scaleIdx(id){ return SCALE_ITEMS.findIndex(o=>o.id===id); }
const SCALE_POS=[], SCALE_ORD=[];
(function(){ SCALE_ROWS.forEach((r,ri)=>{ r.ids.forEach((id,j)=>{ const i=scaleIdx(id); if(i<0) return; const n=r.ids.length;
    SCALE_POS[i]={x:r.x0+(r.x1-r.x0)*(j+.5)/n+(scaleH(i*3.1)-.5)*14, y:r.y+(scaleH(i*7.7)-.5)*r.k*.16*(r.j==null?1:r.j), s:r.k*SCALE_ITEMS[i].z, row:ri}; }); });
  SCALE_ITEMS.forEach((o,i)=>{ if(!SCALE_POS[i]) SCALE_POS[i]={x:80+i*18,y:1244,s:120*o.z,row:8}; SCALE_ORD.push(i); });
  SCALE_ORD.sort((a,b)=>SCALE_POS[a].y-SCALE_POS[b].y||SCALE_POS[a].x-SCALE_POS[b].x); })();

/* ---------- Везната (всичко в пиксели на света 1024x1536) ---------- */
const SCALE_GEO={px:513, py:392, L:210, C:215, R:76, ry:17, D:30, dais:852, by:262, bw:400, bh:420};   // by/bw/bh: средата и най-големият размер на проекцията (над вратата)
/* места за камъните върху блюдото: купчина, която расте от средата нагоре и настрани */
const SCALE_SLOTS=(function(){ const a=[]; for(let r=0;r<13;r++){ const n=Math.max(1,Math.round(9-r*.7)); for(let j=0;j<n;j++){ const c=j-(n-1)/2, h=scaleH(r*31+j*7);
      a.push({x:c*13.5+(h-.5)*7, y:-r*8.6-(scaleH(r*17+j*3)*4), o:r+Math.abs(c)*.55+h*.6}); } } a.sort((p,q)=>p.o-q.o); return a; })();
/* времена на сцената с претеглянето (ms от началото) */
const SCALE_T={land:650, verd:2300, gems:2750, back:3900, endBad:4700, snap:3500, door:5200, endOk:8300, lift:1700, door2:3400, endDust:6400, doorMs:2600};

/* ---------- Картинки ---------- */
const scaleIm={items:new Image(), gems:new Image(), bror:new Image()};
scaleIm.items.src='assets/scale_items.webp'; scaleIm.gems.src='assets/scale_gems.webp';
scaleIm.bror.onerror=function(){ if(!this._j){ this._j=1; this.src='assets/scale_bror.jpg'; } };   // снимката на Броренторм: scale_bror.png или scale_bror.jpg
scaleIm.bror.src='assets/scale_bror.png';
function scaleHas(im){ return im.complete&&im.naturalWidth>0; }

/* ---------- Местни променливи на екрана ---------- */
let scaleA=0, scaleAV=0, scalePh=[0,0], scalePhV=[0,0], scaleLast=0, scaleInit=false, scaleV=null, scaleSeq=null, scaleWas=null;
let scaleHov=-1, scaleSel=-1, scaleSig='', scaleBrorC=null, scaleMsgT=null, scaleIv=null, scaleVts=0, scaleMask=null;
const scaleDisp={}, scaleHit={};

/* ---------- Настройките: общи за всички екрани на Водещия (в състоянието на картата) ---------- */
/* отпечатъкът на вярната вещ по подразбиране (сол '0'); смята се на място от ключа на Водещия, ключът не се записва никъде */
const SCALE_FP0='1ee7a6a52e4ca8ca521cc039112e406d6919228cec90d20694bcafa3d6c1bcc4';
const SCALE_WIN_ANY='Тежи. Колкото и да трупаме срещу него — тежи. Минете, парчета.';
const SCALE_ASK_ANY='Тежи. И ще тежи. Какво го прави леко, парчета?';
function scaleCfgDef(){ return { dust:false, addGems:5,
  txt:{ sayWrong:true,
    invite:'Влезте, парчета. Ние държим везната, а на нея — шепа от нашите камъни. Сложете срещу тях нещо, което тежи повече. Всеки от вас — по едно.',
    wrong:'Леко е. Ние добавяме още.',
    wrong0:'Леко е.',
    win:'Тежи. Колкото и да трупаме срещу него — тежи. То никога не се насища. Ние го знаем по-добре от всички. Минете, парчета.',
    dustAsk:'Тежи. И ще тежи, докато гледа. Какво го насища, парчета?',
    dustWrong:'Още тежи.',
    dustWin:'Шепа пръст. Само тя го насища. Така беше и с нас. Минете.' },
  pen:{ mode:'save', ab:'Мъдрост', dc:14, dice:'2d6', dt:'психическа', half:true, who:'one', stepDice:1, stepDc:1,
    text:'Камъните на блюдото проблясват. Нещо във вас иска още.' } }; }
function scaleSt(){ return S&&S.maps&&S.maps.scale?S.maps.scale.scale:null; }
function scaleCfg(){ const d=scaleCfgDef(), sc=scaleSt(), o=(sc&&sc.cfg)||{}; const c=Object.assign({},d,o); c.txt=Object.assign({},d.txt,o.txt||{}); c.pen=Object.assign({},d.pen,o.pen||{}); return c; }
function scaleSet(path,v,rebuild){ if(IS_PLAYER) return; const sc=scaleSt(); if(!sc) return; if(!sc.cfg) sc.cfg={}; const p=path.split('.'); let o=sc.cfg; for(let i=0;i<p.length-1;i++){ if(!o[p[i]]||typeof o[p[i]]!=='object') o[p[i]]={}; o=o[p[i]]; } o[p[p.length-1]]=v; save(true); if(rebuild) buildTraps(); }

/* ---------- Вярната вещ: в състоянието е само отпечатъкът; екран с ключа намира коя вещ му отговаря ---------- */
let scaleAnsK='', scaleAnsI=-1, scaleDefI=-1, scaleAnsP=null;
function scaleFp(salt,id){ return dmSeal('veznata|'+salt+'|'+id); }
function scaleFpSig(){ const sc=scaleSt(), c=(sc&&sc.cfg)||{}; return (c.ah&&c.as)?c.as+'|'+c.ah:'0|'+SCALE_FP0; }
function scaleAnsReady(){ return scaleAnsK===scaleFpSig(); }
function scaleAnsLoad(){ const k=scaleFpSig(); if(scaleAnsP&&scaleAnsP.k===k) return scaleAnsP.p; if(IS_PLAYER) return Promise.resolve(-1);
  const p=(async()=>{ const cut=k.indexOf('|'), salt=k.slice(0,cut), h=k.slice(cut+1); let idx=-1;
    if(!await scaleFp('0','')){ if(scaleAnsP&&scaleAnsP.k===k) scaleAnsP=null; return -1; }      // екран без ключ: няма как да се разпознае
    if(scaleDefI<0) for(let i=0;i<SCALE_ITEMS.length;i++){ if(await scaleFp('0',SCALE_ITEMS[i].id)===SCALE_FP0){ scaleDefI=i; break; } }
    if(salt==='0'&&h===SCALE_FP0) idx=scaleDefI; else for(let i=0;i<SCALE_ITEMS.length;i++){ if(await scaleFp(salt,SCALE_ITEMS[i].id)===h){ idx=i; break; } }
    if(idx<0) idx=scaleDefI;
    scaleAnsK=k; scaleAnsI=idx; if(M&&M.id==='scale'){ buildTraps(); scaleSig=''; } return idx; })().catch(e=>{ console.warn('scale',e); return -1; });
  scaleAnsP={k,p}; return p; }
/* -1, докато отпечатъкът се смята (няколко милисекунди) и на екраните на играчите */
function scaleAnsIdx(){ if(IS_PLAYER) return -1; if(scaleAnsReady()) return scaleAnsI; scaleAnsLoad(); return -1; }
function scaleSetAns(id){ if(IS_PLAYER||scaleIdx(id)<0) return; const salt=Math.random().toString(36).slice(2,10)+Date.now().toString(36);
  scaleFp(salt,id).then(h=>{ const sc=scaleSt(); if(!sc||!h) return; if(!sc.cfg) sc.cfg={}; sc.cfg.as=salt; sc.cfg.ah=h; scaleAnsK=salt+'|'+h; scaleAnsI=scaleIdx(id); scaleAnsP=null; save(true); buildTraps(); scaleSig=''; }); }
/* репликата за дадения случай; ако вярната вещ е сменена, а репликата е още подразбиращата се, се казва неутралната */
function scaleLine(k){ const c=scaleCfg(), d=scaleCfgDef().txt; let t=c.txt[k]; const other=scaleAnsReady()&&scaleDefI>=0&&scaleAnsI!==scaleDefI;
  if(other&&k==='win'&&t===d.win) t=SCALE_WIN_ANY; if(other&&k==='dustAsk'&&t===d.dustAsk) t=SCALE_ASK_ANY; return String(t||''); }

/* ---------- Помощни ---------- */
function scaleFresh(ms){ const d={held:{},tried:{},gems:SCALE_G0,on:-1,on2:-1,stage:0,open:0,ans:-1,tries:{},extra:{},wrong:0,total:0,max:0,bt:0,due:[],said:[]};
  if(!ms.scale) ms.scale=d; else for(const k in d) if(ms.scale[k]==null) ms.scale[k]=d[k]; }
function scalePcs(ms){ return (ms||MS()).tokens.filter(t=>t.type==='pc'); }
function scaleTok(ms,id){ return (ms||MS()).tokens.find(t=>t.id===id&&t.type==='pc')||null; }
function scaleName(i){ return SCALE_ITEMS[i]?SCALE_ITEMS[i].n:'?'; }
function scaleLoc(sc,i){ if(sc.on===i) return {k:'pan',n:0}; if(sc.on2===i) return {k:'pan',n:1}; for(const id in sc.held) if(sc.held[id]===i) return {k:'hand',id}; return {k:'home'}; }
function scaleLimit(sc,tok){ return sc.max>0&&((sc.tries||{})[tok]||0)>=sc.max+((sc.extra||{})[tok]||0); }
function scaleAT(stage,dust,wrong){ if(stage>=2&&dust) return .13; if(stage>=1) return -.28; return .17+Math.min(.09,(wrong||0)*.012); }
function scaleHandXY(id){ const p=scalePcs(), j=Math.max(0,p.findIndex(t=>t.id===id)), n=p.length||1; return {x:W/2+(j-(n-1)/2)*Math.min(132,(W-90)/n), y:1492}; }
function scaleEnd(side,a){ const G=SCALE_GEO, s=side?1:-1; return {x:G.px+s*G.L*Math.cos(a), y:G.py-s*G.L*Math.sin(a)}; }
function scalePanXY(side){ const G=SCALE_GEO, e=scaleEnd(side,scaleA), ph=scalePh[side]||0; return {x:e.x+Math.sin(ph)*G.C, y:e.y+Math.cos(ph)*G.C, ex:e.x, ey:e.y}; }
function scalePanRest(side){ const G=SCALE_GEO, e=scaleEnd(side,scaleAT(MS().scale.stage,MS().scale.on2>=0,MS().scale.wrong)); return {x:e.x,y:e.y+G.C}; }
function scaleScatter(k){ return {x:W/2+(scaleH(k*5.3)-.5)*640, y:868+scaleH(k*9.1)*130, s:18+scaleH(k*2.7)*10}; }
function scaleDiceAdd(expr,k){ const m=String(expr||'').replace(/\s/g,'').match(/^(\d*)d(\d+)([+-]\d+)?$/i); if(!m) return '2d6'; return (Math.max(1,(+m[1]||1)+k))+'d'+m[2]+(m[3]||''); }
/* редовете на Везната в Хрониката носят невидим белег, за да може „Отначало“ да изтрие само тях */
const SCALE_TAG='<i data-sc></i>';
function scaleLog(html,cls){ log(SCALE_TAG+html,cls); }
function scaleSpeak(t){ if(IS_PLAYER||!t) return; const sc=scaleSt(); if(sc){ sc.said=(sc.said||[]).filter(x=>x!==t).slice(-15); sc.said.push(t); } speak(t); }
/* кратък знак само за екрана на един герой */
function scaleNote(tok,t,i){ if(IS_PLAYER||!tok||!t) return; const P=SCALE_POS[i]||{x:W/2,y:H/2}; pushFx('scale_note',P.x,P.y,{to:tok,t:String(t).slice(0,160),i:i==null?-1:i}); }

/* ---------- Действия на Водещия (и на играчите — през playerAct) ---------- */
function scaleRefresh(){ if(!IS_PLAYER) buildTraps(); scaleCardSync(true); }
function scaleTake(i,tok,byP){ if(IS_PLAYER) return; const ms=MS(), sc=ms.scale, t=scaleTok(ms,tok); i=+i; if(!t||!SCALE_ITEMS[i]) return;
  if(sc.stage>=2){ if(!byP) toast('Везната вече отсъди.'); return; }
  const loc=scaleLoc(sc,i);
  if(loc.k!=='home'){ if(loc.k==='hand'&&loc.id===tok) return; const o=loc.k==='hand'?scaleTok(ms,loc.id):null;
    toast(byP?t.name+' посяга към „'+scaleName(i)+'“, но тя вече е '+(o?'у '+o.name:'на везната')+'.':'Тази вещ не е на мястото си.');
    if(byP) scaleNote(tok,'Друга ръка беше по-бърза.',i); return; }
  if(scaleLimit(sc,tok)){ toast(t.name+' няма повече опити.'); if(byP) scaleNote(tok,'Ръката вече е претеглена.',i); return; }
  const old=sc.held[tok]; sc.held[tok]=i; sc.due=(sc.due||[]).filter(d=>!(d.k==='put'&&d.tok===tok)); const P=SCALE_POS[i]; pushFx('scale_take',P.x,P.y,{i,by:tok});
  scaleLog('🖐 <b>'+esc(t.name)+'</b> взима „'+esc(scaleName(i))+'“'+(old!=null?' и оставя „'+esc(scaleName(old))+'“':'')+'.'); save(true); if(!byP) scaleCardClose(); scaleRefresh(); }
function scaleBack(tok,byP,quiet){ if(IS_PLAYER) return; const ms=MS(), sc=ms.scale, t=scaleTok(ms,tok); if(!t||sc.held[tok]==null) return; const i=sc.held[tok]; delete sc.held[tok];
  sc.due=(sc.due||[]).filter(d=>!(d.k==='put'&&d.tok===tok));
  const P=SCALE_POS[i]; if(!quiet) pushFx('scale_back',P.x,P.y,{i,by:tok,dm:byP?0:1}); scaleLog('↩ <b>'+esc(t.name)+'</b> връща „'+esc(scaleName(i))+'“ на мястото ѝ.'+(byP?'':' <span class="muted">(Водещият)</span>')); save(true); if(!quiet) scaleRefresh(); }
/* един общ ефект за всички: ефекти, пуснати в една и съща милисекунда, не стигат сигурно до другите екрани (номерата им не са подредени) */
function scaleBackAll(){ if(IS_PLAYER) return; const sc=MS().scale, ids=Object.keys(sc.held); if(!ids.length) return; ids.forEach(id=>scaleBack(id,false,true)); pushFx('scale_back',W/2,H/2,{dm:1,bys:ids}); scaleRefresh(); }
/* чакаща стъпка: влиза в състоянието и я изпълнява scaleTick на водещия екран */
function scaleDue(d,ms){ const sc=MS().scale; d.at=Date.now()+ms; sc.due=(sc.due||[]).slice(-12); sc.due.push(d); }
function scalePut(tok,byP){ if(IS_PLAYER) return; const ms=MS(), sc=ms.scale, t=scaleTok(ms,tok); if(!t||sc.held[tok]==null) return; const i=sc.held[tok];
  if(sc.stage>=2){ if(!byP) toast('Везната вече отсъди.'); return; }
  if(!scaleAnsReady()){ scaleAnsLoad().then(()=>{ if(M&&M.id==='scale'&&scaleAnsReady()) scalePut(tok,byP); }); return; }
  const left=(sc.bt||0)-Date.now();
  if(left>0&&left<12000){ if(!byP) toast('Везната още се люлее — след малко.'); sc.due=(sc.due||[]).filter(d=>!(d.k==='put'&&d.tok===tok)); sc.due.push({k:'put',tok,at:sc.bt+160}); save(true); scaleRefresh(); return; }
  const c=scaleCfg(), P=scalePanXY(1), g0=sc.gems, w0=sc.wrong, st=sc.stage, nm=esc(scaleName(i)), n=(sc.total||0)+1;
  delete sc.held[tok]; sc.due=(sc.due||[]).filter(d=>!(d.k==='put'&&d.tok===tok)); sc.tries[tok]=(sc.tries[tok]||0)+1; sc.total=n;
  if(st===0&&i===scaleAnsI){ sc.on=i; sc.ans=i; if(c.dust) sc.stage=1; else { sc.stage=2; sc.open=1; } sc.bt=Date.now()+(c.dust?SCALE_T.door+300:SCALE_T.endOk);
    pushFx('scale_put',P.x,P.y,{i,by:tok,ok:1,g0,w0,st,n,fin:c.dust?0:1});
    scaleLog('⚖ <b>'+esc(t.name)+'</b> слага „'+nm+'“ — <span class="good">блюдото с камъните излита нагоре.</span>'+(c.dust?'':' Изходът се отваря.'),'good');
    scaleDue({k:'say',l:c.dust?'dustAsk':'win'},c.dust?4400:5700); }
  else if(st===1&&i===scaleIdx(SCALE_SOIL)){ sc.on2=i; sc.stage=2; sc.open=1; sc.bt=Date.now()+SCALE_T.endDust;
    pushFx('scale_put',P.x,P.y,{i,by:tok,ok:2,g0,w0,st,n});
    scaleLog('⚖ <b>'+esc(t.name)+'</b> посипва „'+esc(scaleName(sc.on))+'“ с „'+nm+'“ — <span class="good">блюдото олеква. Изходът се отваря.</span>','good'); scaleDue({k:'say',l:'dustWin'},3700); }
  else { const tr=sc.tried[i]=sc.tried[i]||[]; if(!tr.includes(tok)) tr.push(tok); sc.wrong=(sc.wrong||0)+1;
    const add=st===0?Math.max(0,Math.min(12,Math.round(+c.addGems||0))):0; sc.gems=Math.min(SCALE_SLOTS.length,sc.gems+add); sc.bt=Date.now()+SCALE_T.endBad;
    pushFx('scale_put',P.x,P.y,{i,by:tok,ok:0,g0,g:sc.gems-g0,w0,st,n});
    scaleLog('⚖ <b>'+esc(t.name)+'</b> слага „'+nm+'“ — <span class="dmg">везната не помръдва.</span>'+(sc.gems>g0?' Богът добавя още камъни.':''),'warn');
    if(c.txt.sayWrong) scaleDue({k:'say',l:st===1?'dustWrong':sc.gems>g0?'wrong':'wrong0',soft:1},2600);
    scaleDue({k:'pen',tok,i,n:sc.wrong},3300); }
  save(true); scaleRefresh(); }
function scalePenalty(tok,i,n){ if(IS_PLAYER) return; const ms=MS(), c=scaleCfg().pen; if(!ms.scale||c.mode==='none') return;
  if(c.mode==='text'){ if(c.text){ pushFx('scale_txt',W/2,H/2,{t:String(c.text).slice(0,400)}); scaleLog('⚖ Цената: <i>'+esc(c.text)+'</i>','warn'); save(true); } return; }
  let dc=Math.max(1,+c.dc||14), dice=roll(c.dice||'')?String(c.dice).replace(/\s/g,''):'2d6';
  if(c.mode==='grow'){ dc+=(n-1)*(+c.stepDc||0); dice=scaleDiceAdd(dice,(n-1)*(+c.stepDice||0)); }
  const tg=c.who==='all'?scalePcs(ms):scalePcs(ms).filter(t=>t.id===tok);
  newPend('scale_pen',tg,{x:SCALE_GEO.px,y:1160,ab:c.ab||'Мъдрост',dc,dexpr:dice,dmg:roll(dice),dt:c.dt||'',half:!!c.half,eff:String(c.text||'').slice(0,400),n,it:i}); }
/* Чакащите стъпки. Изпълнява ги водещият екран на Водещия, докато е в залата; закъснелите — щом се върне или презареди.
   „↶ Назад“ и „Отначало“ ги махат заедно със състоянието, в което са записани. */
function scaleTick(){ const sc=scaleSt(); if(!sc||!M||M.id!=='scale') return;
  /* реплика, върната с „Назад“ или изтрита от „Отначало“, спира да се изписва на всеки екран */
  const vt=S.voice?S.voice.ts:0; if(vt<scaleVts) hideVoice(); scaleVts=vt;
  if(IS_PLAYER||!HYD||!sc.due||!sc.due.length||!isLeader()) return; const now=Date.now(); let guard=0;
  /* стъпката е част от слагането, което я е наредило: „↶ Назад“ връща и двете наведнъж (иначе върнатата стъпка би се изпълнила пак) */
  const u=undoing; undoing=true;
  try{ for(;;){ const j=sc.due.findIndex(d=>d.at<=now); if(j<0||++guard>8) break; const d=sc.due.splice(j,1)[0]; save(true);
      if(d.k==='say'){ if(!(d.soft&&now-d.at>20000)){ const t=scaleLine(d.l); if(t) scaleSpeak(t); } }
      else if(d.k==='pen') scalePenalty(d.tok,d.i,d.n);
      else if(d.k==='put') scalePut(d.tok,true); } }
  finally{ undoing=u; } }
function scaleReveal(){ if(IS_PLAYER) return; if(!scaleAnsReady()){ scaleAnsLoad().then(()=>{ if(scaleAnsReady()) scaleReveal(); }); return; } const sc=MS().scale, i=scaleAnsI; if(i<0) return; sc.ans=i; const P=SCALE_POS[i]; pushFx('scale_show',P.x,P.y,{i});
  scaleLog('👁 Водещият разкрива отговора: „'+esc(scaleName(i))+'“.'); save(true); scaleRefresh(); }
function scaleReset(){ if(IS_PLAYER) return; const ms=MS(), old=ms.scale||{}, said=(old.said||[]).slice(); ms.scale=null; scaleFresh(ms); ms.scale.max=old.max||0; if(old.cfg) ms.scale.cfg=old.cfg;
  ms.pend=(ms.pend||[]).filter(p=>!/^scale_/.test(p.kind)); S.preq=(S.preq||[]).filter(q=>!(q.k&&/^sc[tpb]_/.test(q.k)));
  /* редовете на Везната и казаните тук реплики издават отговора на късно дошъл играч — махат се от общото състояние; редовете на другите карти остават */
  S.log=(S.log||[]).filter(l=>{ const h=(l&&l.h)||''; return !(h.indexOf('data-sc')>=0||h.indexOf('Цената на везната')>=0||said.some(v=>h.indexOf(v)>=0)); });
  if(S.voice&&said.indexOf(S.voice.text)>=0) S.voice=null;
  pushFx('scale_reset',W/2,H/2,{}); scaleLog('Везната е върната в началото: вещите са по местата си, камъните са шепа.'); save(true); buildSave(); buildPReq(); scaleRefresh(); }
function scaleAskReveal(){ if(IS_PLAYER) return; askConfirm({icon:'👁',title:'Разкриваш отговора?',text:'Вярната вещ светва на екраните на всички играчи. Не се връща назад без „Отначало“.',yes:'👁 Разкрий',onYes:scaleReveal}); }
function scaleAskBackAll(){ if(IS_PLAYER) return; const n=Object.keys(MS().scale.held).length; if(!n){ toast('Никой не държи вещ.'); return; } askConfirm({icon:'↩',title:'Връщаш всички вещи?',text:'Вещите в ръцете на героите ('+n+') се връщат по местата си. Опитите остават.',yes:'↩ Върни ги',onYes:scaleBackAll}); }
function scaleAskReset(){ askConfirm({icon:'↺',title:'Везната отначало?',text:'Вещите се връщат по местата си, опитите се нулират. Настройките остават.',yes:'↺ Отначало',onYes:scaleReset}); }
function scaleSay(k){ if(IS_PLAYER) return; const t=scaleLine(k); if(t) scaleSpeak(t); }
function scaleSetMax(v){ if(IS_PLAYER) return; MS().scale.max=Math.max(0,Math.min(20,Math.round(+v||0))); save(true); buildTraps(); scaleSig=''; }
function scaleMore(tok){ if(IS_PLAYER) return; const ms=MS(), sc=ms.scale, t=scaleTok(ms,tok); if(!t) return; sc.extra=sc.extra||{}; sc.extra[tok]=(sc.extra[tok]||0)+1; scaleLog('⚖ <b>'+esc(t.name)+'</b> получава още един опит.'); save(true); buildTraps(); scaleSig=''; }

/* ---------- Заявки от екрана на играчите ---------- */
function scaleMe(id){ const el=document.getElementById('meSel'); if(el){ el.value=id; el.dispatchEvent(new Event('change')); } if(MEID!==id){ MEID=id; try{ localStorage.setItem('brorentorm_me',id); }catch(e){} } scaleCardSync(true); }
function scaleMine(){ return IS_PLAYER&&MEID&&scaleTok(MS(),MEID)?MEID:''; }
function scaleAsk(a,i){ const me=scaleMine(), q=scaleWeigh(); if(!me){ toast('Първо изберете кой сте.'); return; } const k='sc'+a[0]+'_'+me;
  if(playerAsk(k,{a,i:i==null?-1:i,tok:me})){ if(q) q.ask=me; scaleCardClose(); } }
function scaleAct(d){ if(IS_PLAYER||!d||!scaleTok(MS(),d.tok)) return; if(d.a==='take') scaleTake(d.i,d.tok,true); else if(d.a==='put') scalePut(d.tok,true); else if(d.a==='back') scaleBack(d.tok,true); }
function scaleReqLabel(q){ const t=scaleTok(MS(),q.tok), n=t?'<b>'+esc(t.name)+'</b>':'Някой', sc=MS().scale, h=sc.held[q.tok];
  if(q.a==='take'){ const loc=scaleLoc(sc,q.i); return n+' иска да вземе „'+esc(scaleName(q.i))+'“'+(loc.k!=='home'?' <i class="muted">(вече не е на мястото си)</i>':''); }
  if(q.a==='put') return n+' иска да сложи „'+esc(scaleName(h))+'“ на везната';
  return n+' иска да остави „'+esc(scaleName(h))+'“'; }

/* ---------- Спасителното хвърляне при грешна вещ ---------- */
const SCALE_PEND={ scale_pen:{
  spec(p){ return {icon:'⚖',name:'Цената на везната',col:'#e8c56c',ab:p.ab,dc:p.dc,dmg:p.dexpr,dt:p.dt,half:p.half,
    eff:(p.eff?esc(p.eff)+' ':'')+'<b>Провал:</b> пълната щета. <b>Успех:</b> '+(p.half?'половината.':'нищо.')}; },
  kick(p){ return 'Грешна вещ · опит '+(p.n||1); }, anchor(p){ return [p.x,p.y]; },
  fire(p){ const ms=MS(), d=p.dmg?p.dmg.total:0, a=[]; (p.targets||[]).forEach(tg=>{ const amt=tg.res?(p.half?Math.floor(d/2):0):d; a.push('<span class="'+(tg.res?'good':'dmg')+'">'+(tg.res?'✓':'✗')+' '+esc(tg.name)+'</span>: '+(amt?'<b>'+amt+'</b>'+(p.dt?' '+esc(p.dt):''):'без щета')); });
    /* играчите виждат изхода върху медальона на героя — без числа */
    pushFx('scale_pen',p.x,p.y,{r:(p.targets||[]).map(t=>[t.id,t.res?1:0]),half:p.half?1:0}); scaleLog('⚖ <b>Цената на везната</b> ('+esc(p.dexpr)+'): '+a.join('; ')+'.','warn'); save(true); } } };

/* ---------- Ефекти: всеки екран разиграва сцената сам ---------- */
Object.assign(PFX,{
  scale_take:(x,y,o,w)=>{ if(o) scaleWasHeld([o.by],o.i); scaleHush(()=>{ sfx('close'); addAnim('scale_puff',x,y,{s:o&&SCALE_POS[o.i]?SCALE_POS[o.i].s:110},900); }); },
  scale_back:(x,y,o,w)=>{ if(o) scaleWasHeld(o.bys||[o.by]); scaleHush(()=>{ sfx('close'); const me=scaleMine(); if(o&&o.dm&&me&&(o.by===me||(o.bys||[]).indexOf(me)>=0)) toast('Вещта се връща на мястото си.'); }); },
  scale_note:(x,y,o,w)=>{ if(!o||!o.to||o.to!==scaleMine()) return; scaleHush(()=>{ toast(o.t); sfx('close');
    const sc=MS().scale, loc=sc&&o.i>=0?scaleLoc(sc,o.i):null; if(loc&&loc.k==='hand'){ const h=scaleHandXY(loc.id); addAnim('scale_ring',h.x,h.y-30,{r:70},1100); } }); },
  scale_show:(x,y,o,w)=>{ sfx('tell'); addLight(x,y,160,'246,220,146',.8,1600); addAnim('scale_ring',x,y,{r:120},1600); },
  scale_reset:(x,y,o,w)=>{ scaleSeq=scaleWas=null; for(const k in scaleDisp) delete scaleDisp[k]; for(const k in scaleHit) delete scaleHit[k]; scaleLookReset(); scaleInit=false; scaleCardClose(); hideVoice(); const m=document.getElementById('scaleMsg'); if(m) m.classList.remove('show'); },
  /* изходът от цената: провал — медальонът на героя се тресе и пламва; успех — бледа вълна. Без числа. */
  scale_pen:(x,y,o,w)=>{ const r=(o&&o.r)||[], me=scaleMine(); let bad=0;
    r.forEach((q,j)=>{ const id=q[0], ok=q[1]; scaleHit[id]={t0:Date.now()+j*140,ok,half:o.half?1:0}; if(!ok) bad++;
      later(j*140,()=>{ const h=scaleHandXY(id); if(ok) addAnim('scale_ring',h.x,h.y,{r:54},1100);
        else { sparks(h.x,h.y-6,22,'255,120,70',{sp0:1,sp1:5,l0:16,l1:42}); addLight(h.x,h.y,150,'255,90,50',.75,900); sfx('stone'); } }); });
    if(r.some(q=>!q[1]&&q[0]===me)){ vflash('214,70,44',.42); shake=Math.max(shake,9); } else if(bad){ vflash('232,197,108',.22); shake=Math.max(shake,4); } sfx('tell'); },
  scale_txt:(x,y,o,w)=>{ scaleMsg(o&&o.t); sfx('tell'); },
  scale_put:(x,y,o,w)=>{ const T=SCALE_T, q=scaleSeq={i:o.i,by:o.by,ok:o.ok,g0:o.g0||0,g:o.g||0,w0:o.w0||0,st:o.st||0,n:o.n||0,fin:o.fin?1:0,t0:Date.now(),end:o.ok===1?(o.fin?T.endOk:T.door+300):o.ok===2?T.endDust:T.endBad}; if(IS_PLAYER) q.see=scaleBefore(q);
    const on=fn=>()=>{ if(scaleSeq===q) fn(); };        // сцена, върната с „Назад“, не довършва звуците и тласъците си
    /* картичката се затваря само ако показва тази вещ или слага собственият герой — не под пръста на друг играч */
    if(scaleSel===o.i||(o.by&&o.by===scaleMine())) scaleCardClose();
    later(T.land,on(()=>{ sfx('stone'); scaleAV-=o.ok===2?.12:.55; scalePhV[1]+=.5; const P=scalePanXY(1); addAnim(o.ok===2?'scale_soil':'scale_puff',P.x,P.y+(o.ok===2?0:4),{s:120},o.ok===2?1700:900); }));
    if(o.ok===0){ later(T.verd,on(()=>{ sfx('close'); scaleAV+=.5; shake=Math.max(shake,3); }));
      if(o.g) later(T.gems,on(()=>{ sfx('tell'); for(let k=0;k<o.g;k++) later(k*70+380,on(()=>{ scaleAV+=.1; const P=scalePanXY(0); sparks(P.x+rnd(-30,30),P.y-rnd(8,40),4,'255,240,200',{sp0:1,sp1:3,l0:8,l1:18}); })); }));
      later(T.back,on(()=>sfx('close'))); }
    else if(o.ok===1){ later(T.snap,on(()=>{ sfx('slam'); sfx('bell'); scaleAV-=2.6; scalePhV[0]-=1.4; scalePhV[1]+=.8; shake=Math.max(shake,16); vflash('246,226,160',.55); const P=scalePanXY(0); addLight(P.x,P.y,300,'255,236,180',.9,900); sparks(P.x,P.y-30,40,'255,244,210',{sp0:2,sp1:9,l0:14,l1:40}); }));
      if(o.fin) later(T.door,on(()=>{ sfx('gate'); sfx('rumble'); shake=Math.max(shake,12); })); }
    else { later(T.lift,on(()=>{ sfx('tilt'); }));
      later(T.door2,on(()=>{ sfx('gate'); sfx('rumble'); shake=Math.max(shake,12); })); } }
});
Object.assign(ANIMD,{
  /* вълна светлина */
  scale_ring:{ over:(a,k)=>{ ctx.globalCompositeOperation='lighter'; const R=a.o.r||100; scaleWave(a.x,a.y,26+R*easeO(k),.95*(1-k)); if(k>.12) scaleWave(a.x,a.y,22+R*.8*easeO((k-.12)/.88),.45*(1-k)*(1-k)); } },
  /* прах: вещ се отделя от камъка или ляга на него — еднакъв за всяка */
  scale_puff:{ under:(a,k)=>{ const e=fxT('puff',SCALE_DUST), s=a.o.s||110, u=easeO(k); if(!e) return; for(let j=0;j<6;j++){ const d=(j-2.5)/2.5, w=s*(.26+.42*u)*(.8+.4*scaleH(j*3.3)); fxR(e,3+j,a.x+d*s*(.22+.42*u),a.y-3-s*.07*u*(1+scaleH(j)),w,w*.62,d*.7*u,.9*Math.min(1,k*9)*Math.pow(1-k,1.5)); } } },
  /* прах, който се сипе от разцепената стена (d: 1) или се вдига от прага ѝ (d: 0) */
  scale_sift:{ under:(a,k)=>{ const e=fxT('puff',SCALE_DUST); if(!e) return; const q=fxH(a.x,a.y), w=a.o.s*(1+1.3*k); fxR(e,3+q%6,a.x+(a.o.d?0:(q%2?14:-14)*k),a.y+(a.o.d?110*k*k+18*k:-10*k),w,w*(a.o.d?1.3:.7),q+k,.42*Math.min(1,k*6)*Math.pow(1-k,1.2)); } },
  /* вещта е в ръката */
  scale_gleam:{ over:(a,k)=>{ ctx.globalCompositeOperation='lighter'; const s=a.o.s||90; scaleGl(2,0,a.x,a.y-10*k,s*(1.2+.9*k),k*.5,1-k); scaleBl(SCALE_WARM,a.x,a.y,s*1.5,s*1.5,.34*(1-k)*(1-k)); } },
  /* шепа пръст се разсипва: тъмен прах, бучки и трохи */
  scale_soil:{ over:(a,k)=>{ const e=fxT('puff','112,76,46'), st=fxT('stone','120,84,56'), u=easeO(k); if(e) for(let j=0;j<12;j++){ const d=(scaleH(j*2.1)-.5)*2, w=(34+60*u)*(.7+.6*scaleH(j*4.7)); fxR(e,j%4?3+j%6:j%3,a.x+d*(26+52*u),a.y-14-44*scaleH(j*5.9)*u+20*k*k,w,w*.86,d*2*u,.8*Math.min(1,k*8)*Math.pow(1-k,1.3)); }
    if(st&&k<.5) for(let j=0;j<18;j++){ const t=k*1.7-scaleH(j*1.3)*.12; if(t<0||t>.62) continue; const d=scaleH(j*7.1)-.5, x=a.x+d*70+d*190*t, y=a.y-26-(60+120*scaleH(j*3.7))*t+620*t*t, w=5+6*scaleH(j*9.1); fxR(st,j,x,y,w,w,j+t*9*(d>0?1:-1),Math.min(1,(.62-t)*7)); } } } });

/* ---------- Какво се вижда в този миг (състоянието + текущата сцена на претегляне) ---------- */
/* Слагането влиза в общото състояние веднага, а везната отсъжда чак след няколко секунди. Дотогава екранът на играч показва залата, каквато
   е била преди слагането (сложената вещ — на блюдото), еднакво за вярна и за грешна вещ: картата, курсорът, ръцете на героите. Иначе
   изчезнал бутон или вещ, взета междувременно, казват присъдата преди везната. При Водещия нищо не чака.
   scaleWas — състоянието отпреди последното съобщение; q.see — какво се вижда, докато сцената q претегля; q.ask — героят, който междувременно
   е натиснал нещо в картата: молбата му тръгва веднага, а какво е станало с нея, се вижда след присъдата. Дотогава картата на вещта в ръката му
   е без бутони — иначе „Сложи“ би сложило друга вещ, ако той току-що е поискал да смени тази. */
function scaleWeigh(){ const q=scaleSeq; return q&&q.see&&Date.now()-q.t0<(q.ok===1?SCALE_T.snap:SCALE_T.verd)&&(MS().scale.total||0)>=q.n?q:null; }
function scaleSee(){ const q=scaleWeigh(); return q?q.see:MS().scale; }
function scaleAsked(){ const q=scaleWeigh(); return !!(q&&q.ask&&q.ask===scaleMine()); }
function scaleBefore(q){ const sc=MS().scale, was=scaleWas&&(scaleWas.total||0)===q.n-1, b=was?scaleWas:Object.assign({},sc,{due:[],tried:Object.assign({},sc.tried,{[q.i]:(sc.tried[q.i]||[]).filter(id=>id!==q.by)})}), held=Object.assign({},b.held), fx=S.fx||[]; delete held[q.by];
  /* екранът току-що влиза и няма предишно състояние: взетото след слагането още не личи */
  if(!was) for(let k=fx.length-1;k>=0&&fx[k].type!=='scale_put';k--) if(fx[k].type==='scale_take') delete held[fx[k].o.by];
  return Object.assign({},b,{held,stage:q.st,on:q.st?b.on:q.i,on2:q.st?q.i:-1,tries:sc.tries}); }
/* взето или върнато преди слагането, но дошло в едно съобщение с него */
function scaleWasHeld(ids,i){ if(!scaleWas||scaleWeigh()) return; const held=Object.assign({},scaleWas.held); ids.forEach(id=>{ if(i==null) delete held[id]; else held[id]=i; }); scaleWas=Object.assign({},scaleWas,{held}); }
/* каквото дойде, докато везната претегля, се чува и вижда след присъдата */
function scaleHush(fn){ const q=scaleWeigh(); if(q) later(q.t0+(q.ok===1?SCALE_T.snap:SCALE_T.verd)-Date.now()+20,fn); else fn(); }
function scaleView(){ const sc=MS().scale, T=SCALE_T, dust=sc.on2>=0;
  const V={gems:sc.stage>=1?0:sc.gems, gFrom:-1, gT:0, aT:scaleAT(sc.stage,dust,sc.wrong), door:sc.open?1:0, snap:0, tr:0, hold:-1, burst:-1, floor:sc.stage>=1?1:0, g0:sc.gems, bror:sc.open?.3:1, hideOn:0};
  const q=scaleSeq; if(!q) return V; const t=Date.now()-q.t0; if(t>q.end||t<0){ scaleSeq=null; return V; }
  if(q.n&&(sc.total||0)<q.n){ scaleSeq=null; scaleAV=0; return V; }          // „↶ Назад“ или „Отначало“ по средата на претеглянето
  const old=scaleAT(q.st,false,q.w0);
  if(q.ok===0){ V.hold=t<T.back?q.i:-1; V.gems=q.g0; if(t>=T.gems){ V.gems=q.g0+q.g; V.gFrom=q.g0; V.gT=t-T.gems; } else V.aT=old*(t>T.land&&t<T.verd?.82:1); if(q.st>=1){ V.gems=0; V.gFrom=-1; } }
  else if(q.ok===1){ V.g0=q.g0; if(t<T.snap){ V.gems=q.g0; V.aT=old*(t>T.land?.82:1); V.tr=t>T.verd?(t-T.verd)/(T.snap-T.verd):0; V.door=0; V.floor=0; V.bror=1; V.hideOn=t<T.land?1:0; }
    else { V.gems=0; V.snap=t<T.snap+900?1:0; V.burst=(t-T.snap)/1000; V.floor=0; V.door=q.fin?Math.max(0,Math.min(1,(t-T.door)/T.doorMs)):0; V.bror=1-.7*V.door; } }
  else { if(t<T.lift){ V.aT=old; V.hideOn=t<T.land?2:0; } V.door=Math.max(0,Math.min(1,(t-T.door2)/T.doorMs)); V.bror=1-.7*V.door; }
  return V; }
function scaleStep(now){ const real=Math.max(0,Math.min(1500,now-(scaleLast||now))); scaleLast=now; const V=scaleV=scaleView();
  if(!scaleInit){ scaleInit=true; scaleA=V.aT; scaleAV=0; scalePh=[0,0]; scalePhV=[0,0]; }
  const aT=V.aT+(V.tr?Math.sin(now/31)*.006*V.tr+Math.sin(now/53)*.004*V.tr:0), K=V.snap?64:24, C=V.snap?4.2:2.5;
  for(let left=Math.min(real,600); left>0; left-=16){ const dt=Math.min(16,left)/1000, a0=scaleAV;      // на малки стъпки: не се разпада при рядък кадър
    scaleAV+=(-K*(scaleA-aT)-C*scaleAV)*dt; scaleA+=scaleAV*dt; if(scaleA>.5){ scaleA=.5; scaleAV*=-.3; } if(scaleA<-.5){ scaleA=-.5; scaleAV*=-.3; }
    for(let s=0;s<2;s++){ scalePhV[s]+=(-20*scalePh[s]-1.5*scalePhV[s]+(scaleAV-a0)*(s?-9:9))*dt; scalePh[s]+=scalePhV[s]*dt; scalePh[s]=Math.max(-.5,Math.min(.5,scalePh[s])); } }
  return real; }

/* ---------- Рисуване ---------- */
/* Рисуваните листове: assets/scale_fx_*.webp (правят се от assets/src/fx_scale/scale_fx_make.py) и общите fx_*.webp на двигателя.
   Докато лист не е дошъл, нещото се рисува по стария начин (функциите с 0 накрая). Листовете, редът и времето им са еднакви за всички вещи. */
const SCALE_N=['wood','rope','pan','medal','glint','wisp','rays','gate','niche'], SCALE_FX=['puff','stone','flame'], SCALE_S={};
const SCALE_R={ beam:[0,0,1000,151], stir:[0,154,190,299], ptr:[193,154,44,227], tog:[240,154,92,36], knot:[335,154,64,64], tas:[402,154,78,213],
  rope:[[0,0,1000,26],[0,29,1000,26],[0,58,1000,26]], bead:[268,108,64,54], pan:[[0,0,520,125],[0,128,520,127]], front:[[523,0,520,125],[523,128,520,127]], gate:[0,0,437,864] };
const SCALE_GATE={x0:422.4,x1:603.6,y:459,bot:830,ix:417.9,iy:454.5,iw:190.1,ih:375.4};      // отворът в стената и мястото на картината с коридора
function scaleCv(w,h){ const c=document.createElement('canvas'); c.width=Math.max(1,Math.round(w)); c.height=Math.max(1,Math.round(h)); return c; }
function scaleSh(n){ const e=SCALE_S[n]; return e&&e.ok?e:null; }
/* намалени копия: дребното на екрана се рисува от тях — по-леко е и не трепти */
function scaleMips(e,im,w,h){ [1,.5,.25].forEach((k,l)=>{ const c=scaleCv(w*k,h*k), g=c.getContext('2d'); g.imageSmoothingQuality='high'; g.drawImage(l?e.m[l-1]:im,0,0,c.width,c.height); e.m[l]=c; }); return e; }
/* първо подложката, после листовете — по два наведнъж, общите накрая; прекъснато теглене се пробва пак до пет пъти, без да бави следващия */
let scaleQ=0; function scaleLoad(){ if(!getImg('scale').complete) return; for(let n;scaleQ<2&&(n=SCALE_N.find(n=>!SCALE_S[n]));) scaleGet(n); if(!scaleQ) SCALE_FX.forEach(fxS); }
function scaleGet(n){ const e=SCALE_S[n]={ok:0,m:[],n:0}, i=new Image(), src='assets/scale_fx_'+n+'.webp'; let run=1; scaleQ++; const next=()=>{ if(run){ run=0; scaleQ--; scaleLoad(); } };
  const done=()=>{ if(i.naturalWidth){ scaleMips(e,i,i.naturalWidth,i.naturalHeight); e.ok=1; } next(); };
  i.onload=()=>{ if(i.decode) i.decode().then(done,done); else done(); }; i.onerror=()=>{ next(); if(++e.n<5) setTimeout(()=>{ i.src=src+'?'+e.n; },1500*e.n); }; i.src=src; }
function scaleReady(){ return SCALE_N.every(scaleSh)&&SCALE_FX.every(fxS); }
function scaleLook(){ const b=getImg('scale'); if(b.complete) scaleLoad(); else { b.addEventListener('load',scaleLoad,{once:true}); b.addEventListener('error',scaleLoad,{once:true}); } scaleLookReset(); }
/* помни само този екран: коя вещ е летяла и откъде идва */
let scaleTr={}; function scaleLookReset(){ scaleTr={}; }
/* парче r=[x,y,ш,в] от лист с център x,y; fl обръща огледално */
function scalePc(e,r,x,y,w,h,rot,al,fl){ if(!e||al<=.004||h<=0) return; const k=w*cam.s*DPR/r[2], l=k<.27?2:k<.54?1:0, q=l===2?.25:l?.5:1, g=ctx.globalAlpha; ctx.globalAlpha=g*(al<1?al:1);
  if(rot||fl){ ctx.save(); const c=Math.cos(rot||0), s=Math.sin(rot||0), f=fl?-1:1; ctx.transform(c*f,s*f,-s,c,x,y); ctx.drawImage(e.m[l],r[0]*q,r[1]*q,r[2]*q,r[3]*q,-w/2,-h/2,w,h); ctx.restore(); }
  else ctx.drawImage(e.m[l],r[0]*q,r[1]*q,r[2]*q,r[3]*q,x-w/2,y-h/2,w,h); ctx.globalAlpha=g; }
/* светлините (рисуват се с „lighter“): glint — ред 0 проблясъци, 1 петна от пречупена светлина, 2 прашинки, 3 избухвания; wisp — кичури дим; rays — сноп и ветрило */
function scaleGl(row,i,x,y,s,rot,al){ const q=((i%4)+4)%4; scalePc(scaleSh('glint'),[q*192,row*192,192,192],x,y,s,s,rot,al); }
function scaleWi(i,x,y,w,h,rot,al,fl){ const q=((i%8)+8)%8; scalePc(scaleSh('wisp'),[(q%4)*192,(q>>2)*256,192,256],x,y,w,h,rot,al,fl); }
const SCALE_DUST='208,196,180';      // прахът е от камъка на залата
const SCALE_WARM=mkSprite(128,radial([[0,'rgba(255,232,184,1)'],[.35,'rgba(255,206,132,.42)'],[1,'rgba(255,180,90,0)']])), SCALE_RED=mkSprite(128,radial([[0,'rgba(255,120,60,1)'],[.4,'rgba(236,72,34,.5)'],[1,'rgba(200,40,20,0)']])),
  SCALE_SHADE=mkSprite(128,radial([[0,'rgba(13,10,7,1)'],[.45,'rgba(13,10,7,.62)'],[1,'rgba(13,10,7,0)']])), SCALE_ME=mkSprite(160,radial([[0,'rgba(255,226,160,0)'],[.6,'rgba(255,226,160,0)'],[.7,'rgba(255,236,190,1)'],[.78,'rgba(255,208,120,.5)'],[1,'rgba(255,190,90,0)']]));
const scaleRingSp=(a,b)=>mkSprite(256,radial([[0,'rgba('+b+',0)'],[.74,'rgba('+b+',0)'],[.88,'rgba('+b+',.34)'],[.93,'rgba('+a+',1)'],[.965,'rgba('+b+',.4)'],[1,'rgba('+b+',0)']])), SCALE_WV=scaleRingSp('255,246,222','255,214,140'), SCALE_WVR=scaleRingSp('255,190,120','255,84,40');
/* вълна светлина с радиус r: мек пръстен и прашинки, които тя отнася навън; средата остава чиста */
function scaleWave(x,y,r,al,red){ if(al<=.004) return; const d=r/.93*2; scaleBl(red?SCALE_WVR:SCALE_WV,x,y,d,d,al); if(!red&&r>30) scaleGl(2,Math.round(x),x,y,r*2.5,r*.004,al*.8); }
function scaleBl(sp,x,y,w,h,al){ if(al<=.004) return; const g=ctx.globalAlpha; ctx.globalAlpha=g*(al<1?al:1); ctx.drawImage(sp,x-w/2,y-h/2,w,h); ctx.globalAlpha=g; }

/* вещите и камъните се пазят като платна с намалени копия: от <img> всяко рисуване е няколко пъти по-скъпо */
const SCALE_ART={}; function scaleArt(n){ const im=scaleIm[n]; if(!scaleHas(im)) return null; const e=SCALE_ART[n]; if(e&&e.src===im.src) return e; return SCALE_ART[n]=scaleMips({m:[],src:im.src},im,im.naturalWidth,im.naturalHeight); }
function scaleLv(e,k){ return e.m[k<.27?2:k<.54?1:0]; }
function scaleSprite(i,x,y,s,al,lie,rot){ const e=scaleArt('items'); if(!e) return; if(al!=null) ctx.globalAlpha=al; const im=scaleLv(e,s*cam.s*DPR/SCALE_CELL), c=im.width/SCALE_COLS, L=lie&&SCALE_ITEMS[i].lie, sx=(i%SCALE_COLS)*c, sy=Math.floor(i/SCALE_COLS)*c;
  if(L){ const h=(SCALE_WH[i]||[200,200])[1]/SCALE_CELL*s; ctx.save(); ctx.translate(x,y-h*L.fy*.5); ctx.rotate(L.r); ctx.scale(1,L.fy); ctx.drawImage(im,sx,sy,c,c,-s/2,h/2-s*SCALE_BOT,s,s); ctx.restore(); }
  else if(rot){ ctx.save(); ctx.translate(x,y-s*.45); ctx.rotate(rot); ctx.drawImage(im,sx,sy,c,c,-s/2,s*.45-s*SCALE_BOT,s,s); ctx.restore(); }
  else ctx.drawImage(im,sx,sy,c,c,x-s/2,y-s*SCALE_BOT,s,s);
  if(al!=null) ctx.globalAlpha=1; }
/* сянката на вещта върху камъка: мек тъмен силует по очертанието ѝ и петно там, където тя наистина го допира; една и съща сметка за всички */
let scaleSdA=null; function scaleShadeArt(){ const e=scaleArt('items'); if(!e) return null; if(scaleSdA&&scaleSdA.src===e.src) return scaleSdA;
  const im=e.m[1], c=im.width/SCALE_COLS, q=c/1.2, m=(c-q)/2, a=scaleCv(im.width,im.height), t=a.getContext('2d'), o=scaleCv(im.width,im.height), g=o.getContext('2d');
  SCALE_ITEMS.forEach((k,i)=>{ const x=(i%SCALE_COLS)*c, y=Math.floor(i/SCALE_COLS)*c; t.drawImage(im,x,y,c,c,x+m,y+m,q,q); }); g.shadowColor='rgb(9,7,5)'; g.shadowBlur=c*.05; g.shadowOffsetX=4000; g.drawImage(a,-4000,0); return scaleSdA=scaleMips({m:[],src:e.src},o,o.width,o.height); }
function scaleShadow(i,d,b){ const s=d.s, L=SCALE_ITEMS[i].lie, f=L?null:SCALE_FT[i], w=f?f[1]*s:b.w, e=scaleShadeArt(); scaleBl(SCALE_SHADE,d.x+(f?f[0]*s:0),d.y-1,w*1.2+s*.12,Math.max(8,w*.2+s*.03),.62*(f?f[2]:1)); if(!e) return;
  const W1=s*1.2, m=s*.1, im=scaleLv(e,W1*cam.s*DPR/(e.m[0].width/SCALE_COLS)), c=im.width/SCALE_COLS, sx=(i%SCALE_COLS)*c, sy=Math.floor(i/SCALE_COLS)*c, dy=1.5+s*.022, g=ctx.globalAlpha; ctx.globalAlpha=g*.7;
  if(L){ const h=(SCALE_WH[i]||[200,200])[1]/SCALE_CELL*s; ctx.save(); ctx.translate(d.x,d.y-h*L.fy*.5+dy); ctx.rotate(L.r); ctx.scale(1,L.fy); ctx.drawImage(im,sx,sy,c,c,-s/2-m,h/2-s*SCALE_BOT-m,W1,W1); ctx.restore(); } else ctx.drawImage(im,sx,sy,c,c,d.x-s/2-m,d.y-s*SCALE_BOT-m+dy,W1,W1); ctx.globalAlpha=g; }
/* ореолът на посочената вещ: светлина по силуета ѝ, смятана еднакво за всяка */
const SCALE_HL={}; function scaleHaloImg(i){ if(SCALE_HL[i]) return SCALE_HL[i]; const e=scaleArt('items'); if(!e) return null; const ks=Object.keys(SCALE_HL); if(ks.length>7) delete SCALE_HL[ks[0]];
  const im=e.m[1], c=im.width/SCALE_COLS, o=scaleCv(c*1.4,c*1.4), g=o.getContext('2d'), m=c*.2; g.shadowColor='rgba(255,214,140,1)'; g.shadowBlur=c*.13; g.shadowOffsetX=4000; for(let k=0;k<2;k++) g.drawImage(im,(i%SCALE_COLS)*c,Math.floor(i/SCALE_COLS)*c,c,c,m-4000,m,c,c); return SCALE_HL[i]=o; }
function scaleHalo(i,x,y,s,al,lie){ const o=scaleHaloImg(i); if(!o) return; const L=lie&&SCALE_ITEMS[i].lie, w=s*1.4, m=s*.2; ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=al;
  if(L){ const h=(SCALE_WH[i]||[200,200])[1]/SCALE_CELL*s; ctx.translate(x,y-h*L.fy*.5); ctx.rotate(L.r); ctx.scale(1,L.fy); ctx.drawImage(o,-s/2-m,h/2-s*SCALE_BOT-m,w,w); } else ctx.drawImage(o,x-s/2-m,y-s*SCALE_BOT-m,w,w); ctx.restore(); }
function scaleGem(k,x,y,s,rot,al){ const e=scaleArt('gems'); if(!e) return; const g=Math.floor(scaleH(k*3.7)*16)%16, im=scaleLv(e,s*cam.s*DPR/(e.m[0].width/4)), c=im.width/4, a=ctx.globalAlpha; if(al!=null) ctx.globalAlpha=a*al;
  const co=Math.cos(rot||0), si=Math.sin(rot||0); ctx.transform(co,si,-si,co,x,y); ctx.drawImage(im,(g%4)*c,Math.floor(g/4)*c,c,c,-s/2,-s/2,s,s); ctx.transform(co,-si,si,co,-co*x-si*y,si*x-co*y); ctx.globalAlpha=a; }
function scaleBox(i,p){ const wh=SCALE_WH[i]||[200,200], w=wh[0]/SCALE_CELL*p.s, h=wh[1]/SCALE_CELL*p.s; return {x0:p.x-w/2,x1:p.x+w/2,y0:p.y-h,y1:p.y,w,h}; }

/* --- Проекцията: образ от топла светлина, целият в един тон; зеленото от head.jpg тук не свети, за да не е то най-яркото в залата --- */
function scaleBrorEyes(p,w,h){ const n=w*h, R=Math.max(3,Math.round(w*.024)); let a=new Float32Array(n), b=new Float32Array(n); for(let i=0;i<n;i++){ const r=p[i*4], g=p[i*4+1], q=p[i*4+2]; a[i]=Math.max(0,Math.min(1,(g-Math.max(r,q)-18)/50)); }
  for(let k=0;k<2;k++) for(const [st,ln,m,sk] of [[1,w,h,w],[w,h,w,1]]){ for(let j=0;j<m;j++){ let s=0; const o=j*sk; for(let i=-R;i<ln;i++){ if(i+R<ln) s+=a[o+(i+R)*st]; if(i-R-1>=0) s-=a[o+(i-R-1)*st]; if(i>=0) b[o+i*st]=s/(2*R+1); } } [a,b]=[b,a]; }
  for(let i=0;i<n;i++){ const t=Math.max(0,Math.min(1,(a[i]-.05)/.3)); a[i]=t*t*(3-2*t); } return a; }
function scaleBrorBuild(){ const im=scaleIm.bror; if(!scaleHas(im)) return null; if(scaleBrorC&&scaleBrorC._s===im.src) return scaleBrorC;
  const k=Math.min(SCALE_GEO.bw/im.naturalWidth,SCALE_GEO.bh/im.naturalHeight), w=Math.max(8,Math.round(im.naturalWidth*k)), h=Math.max(8,Math.round(im.naturalHeight*k));
  /* чете се от отделно платно в паметта: четенето от обикновено платно чака видеокартата да довърши всичко преди него — без ускорение това спираше екрана за до 10 s */
  const c=scaleCv(w,h), x=c.getContext('2d'), t=scaleCv(w,h).getContext('2d',{willReadFrequently:true}); t.drawImage(im,0,0,w,h);
  try{ const d=t.getImageData(0,0,w,h), p=d.data, A=[30,16,7], B=[206,158,100], C=[255,242,212], E=scaleBrorEyes(p,w,h);
    for(let yy=0;yy<h;yy++){ const v=(yy/h-.5)*2, bot=Math.min(1,(1-yy/h)/.24), tq=Math.max(0,Math.min(1,(yy/h-.12)/.2)), top=tq*tq*(3-2*tq);      // горе се разтваря под пробива в скалата
      for(let xx=0;xx<w;xx++){ const u=(xx/w-.5)*2, o=(yy*w+xx)*4, r=p[o], g=p[o+1], b=p[o+2], ex=E[yy*w+xx], l0=Math.min(1,Math.pow((r*.3+g*.59+b*.11)/255,1.02)*1.5), l=l0+(.27+(Math.min(l0,.6)-.27)*.25-l0)*ex;
        const ed=.045*Math.sin(Math.atan2(v,u)*7+1.3)+.03*Math.sin(Math.atan2(v,u)*13); let m=1-Math.max(0,(Math.hypot(u,v*.96)-.56+ed)/.4); m=Math.max(0,Math.min(1,m)); m=m*m*(3-2*m)*bot*top;
        for(let j=0;j<3;j++) p[o+j]=l<.5?A[j]+(B[j]-A[j])*l*2:B[j]+(C[j]-B[j])*(l-.5)*2;
        p[o+3]=p[o+3]*m; } }
    x.putImageData(d,0,0); }catch(e){ x.drawImage(im,0,0,w,h); }
  c._s=im.src; c.o=scaleCv(w+60,h); c.g=c.o.getContext('2d'); c.f=-9; return scaleBrorC=c; }
/* образът трепти на меки ивици, както въздух над жарава; когато стената се отваря, се разкъсва на кичури и се събира пак, по-блед */
function scaleBrorWave(c,V,now){ if(FRAME-c.f<2&&c.f<=FRAME) return c.o; c.f=FRAME; const g=c.g, w=c.width, h=c.height, b=V.door>0&&V.door<1?Math.sin(V.door*Math.PI):0, S=8; g.clearRect(0,0,w+60,h);
  for(let y=0,n=0;y<h;y+=S,n++){ const q=Math.min(S,h-y), dx=Math.sin(y*.031+now/900)*1.7+Math.sin(y*.083-now/510)*.9+(b?b*24*Math.sin(n*2.4+now/420)*scaleH(n*1.7):0);
    g.globalAlpha=Math.max(0,.87+.13*Math.sin(y*.045-now/760)-(b?b*.7*scaleH(n*3.1+Math.floor(now/160)):0)); g.drawImage(c,0,y,w,q,30+dx,y,w,q); } return c.o; }
function scaleDrawBror(V,now){ const G=SCALE_GEO, c=scaleBrorBuild(), br=.5+.5*Math.sin(now/1900), a=V.bror*(.9+.07*br+.03*Math.sin(now/410)), wi=scaleSh('wisp'), ra=scaleSh('rays'), b=V.door>0&&V.door<1?Math.sin(V.door*Math.PI):0;
  ctx.save(); ctx.globalCompositeOperation='lighter';
  // светлината, от която е направен: излиза от подиума и се разтваря нагоре
  if(ra){ ctx.save(); ctx.translate(G.px,G.dais-4); ctx.scale(1,-1); scalePc(ra,[400,0,400,500],0,235,470,480,0,(.12+.035*br)*a); scalePc(ra,[400,0,400,500],Math.sin(now/2700)*8,200,300,410,0,(.09+.03*Math.sin(now/1300))*a,1); ctx.restore(); }
  scaleBl(SCALE_WARM,G.px,G.dais,300,64,.42*a);
  if(wi) for(let j=0;j<3;j++){ const p=(now/(6200+j*900)+j*.37)%1; scaleWi(j*3+Math.floor(now/(6200+j*900)+j*.37),G.px+(j-1)*42+Math.sin(now/1500+j*2)*10,G.dais-60-p*300,90+70*p,190+60*p,(j-1)*.12,.24*a*Math.sin(p*Math.PI),j&1); }
  ctx.restore();
  if(!c) return; const w=c.width, h=c.height, z=1+.007*Math.sin(now/1900+.6), y=G.by+Math.sin(now/1900)*5, W1=(w+60)*z, H1=h*z;
  scaleBl(SCALE_SHADE,G.px,y+h*.13,w*1.3,h*.98,.78*a);
  const o=scaleBrorWave(c,V,now); ctx.save(); ctx.globalAlpha=.8*a; ctx.drawImage(o,G.px-W1/2,y-H1/2,W1,H1); ctx.globalCompositeOperation='screen'; ctx.globalAlpha=.42*a; ctx.drawImage(o,G.px-W1/2,y-H1/2,W1,H1);
  // кичури по краищата на образа
  ctx.globalAlpha=1; ctx.globalCompositeOperation='lighter';
  if(wi) for(let j=0;j<8;j++){ const T=5200+scaleH(j*4.1)*3600, u=now/T+scaleH(j*7.3), p=u%1, n=Math.floor(u), sd=j&1?1:-1, xx=G.px+sd*(96+76*scaleH(j*2.9+n)+22*p); scaleWi(j+n*3,xx,y+150-p*210,96+50*p,170+40*p,sd*(.1+.25*p),(.3+.35*b)*(a+.3*b)*Math.sin(p*Math.PI),j&2); }
  ctx.restore(); }

/* --- Изходът: стената се разцепва по арката и двете ѝ половини влизат настрани; зад тях е коридорът --- */
function scaleArch(x0,x1,y,bot){ const r=(x1-x0)/2; ctx.beginPath(); ctx.moveTo(x0,bot); ctx.lineTo(x0,y+r); ctx.arc(x0+r,y+r,r,Math.PI,0); ctx.lineTo(x1,bot); ctx.closePath(); }
function scaleDrawDoor(V,now){ const k=V.door; if(k<=0) return; const ga=scaleSh('gate'), hall=getImg('scale'); if(!ga||!hall.naturalWidth) return scaleDoor0(V,now);
  const G=SCALE_GEO, D=SCALE_GATE, hw=(D.x1-D.x0)/2, m=Math.max(0,Math.min(1,(k-.13)/.8)), e=m*m*(3-2*m), pu=.88+.08*Math.sin(now/1300)+.04*Math.sin(now/470), mv=k<1&&m>0?1:0, jx=mv?Math.sin(now/23)*.5:0, seam=Math.min(1,k/.13);
  ctx.save();
  if(m>0){ scalePc(ga,SCALE_R.gate,D.ix+D.iw/2,D.iy+D.ih/2,D.iw,D.ih,0,Math.min(1,m*9));
    ctx.save(); scaleArch(D.x0,D.x1,D.y,D.bot); ctx.clip(); ctx.globalCompositeOperation='lighter'; scaleBl(SCALE_WARM,G.px,641,90,104,.3*pu); scaleBl(SCALE_WARM,G.px,650,260,380,.09*pu*e); scaleGl(2,Math.floor(now/7000),G.px+Math.sin(now/2600)*14,650+Math.sin(now/3100)*16,190,now/19000,.55); ctx.globalCompositeOperation='source-over';
    if(e<1) for(let s=-1;s<2;s+=2){ const x=s<0?D.x0-hw*e+jx:G.px+hw*e+jx, sx=s<0?D.x0:G.px, edge=s<0?x+hw:x, hh=D.bot-D.y+2, q=hall.naturalWidth/W; ctx.drawImage(hall,sx*q,(D.y-1)*q,hw*q,hh*q,x,D.y-1,hw,hh);
        /* дебелината на камъка: тъмен ръб и тънка светла линия от коридора */
        const t=Math.min(1,m*8), g=ctx.createLinearGradient(edge,0,edge-s*-1*13,0); g.addColorStop(0,'rgba(255,226,170,'+(.75*t)+')'); g.addColorStop(.12,'rgba(92,80,66,'+(.8*t)+')'); g.addColorStop(1,'rgba(34,28,22,0)'); ctx.fillStyle=g; ctx.fillRect(s<0?edge-13:edge,D.y-1,13,hh); }
    ctx.restore(); }
  // светлината: първо шев по средата и по арката, после ветрило по пода
  ctx.globalCompositeOperation='lighter'; const sl=seam*Math.max(0,1-m*3.2);
  if(sl>0){ const hh=(D.bot-D.y)*seam; scaleBl(SCALE_WARM,G.px,D.bot-hh/2,9+26*m*seam,hh*1.5,.95*sl); scaleBl(SCALE_WARM,G.px,D.bot-hh/2,70,hh*1.7,.35*sl); ctx.lineCap='round'; [[7,.12],[2.4,.4]].forEach(q=>{ ctx.strokeStyle='rgba(255,226,168,'+(q[1]*sl)+')'; ctx.lineWidth=q[0]; scaleArch(D.x0,D.x1,D.y,D.bot); ctx.stroke(); }); }
  if(e>0){ scaleBl(SCALE_WARM,G.px,650,680,700,.13*e*pu); const ra=scaleSh('rays'); if(ra){ scalePc(ra,[400,0,400,500],G.px,D.bot+246,430+330*e,500,0,.36*e*pu); scalePc(ra,[400,0,400,500],G.px+Math.sin(now/3300)*16,D.bot+190,330+180*e,390,0,.2*e*(1.6-pu),1); }
    for(let j=0;j<3;j++){ const u=now/5200+j*.333, p=u%1; scaleGl(2,j+Math.floor(u),G.px+(scaleH(j*3+Math.floor(u))-.5)*160*p,700+p*230,110+190*p,j+p*.5,.6*e*Math.sin(p*Math.PI)); } }
  ctx.restore();
  if(mv&&Math.random()<.5){ const s=Math.random()<.5?-1:1; addAnim('scale_sift',G.px+s*hw*(.2+.85*Math.random()),D.y+rnd(-8,46),{s:rnd(16,34),d:1},rnd(700,1300)); if(Math.random()<.4) addAnim('scale_sift',G.px+s*hw*e,D.bot-rnd(0,8),{s:rnd(24,44),d:0},rnd(700,1200)); } }
function scaleDoor0(V,now){ const k=V.door; if(k<=0) return; const G=SCALE_GEO, e=easeO(k), wd=18+150*e, top=452, bot=G.dais-16;
  ctx.save(); ctx.fillStyle='rgba(0,0,0,'+(.55*e)+')'; ctx.fillRect(G.px-wd/2-10,top-12,wd+20,bot-top+12);
  let g=ctx.createLinearGradient(0,top,0,bot); g.addColorStop(0,'rgba(255,250,232,'+(.98*e)+')'); g.addColorStop(.7,'rgba(255,232,180,'+(.95*e)+')'); g.addColorStop(1,'rgba(255,214,150,'+(.9*e)+')');
  ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(G.px-wd/2,bot); ctx.lineTo(G.px-wd/2,top+wd*.5); ctx.arc(G.px,top+wd*.5,wd/2,Math.PI,0); ctx.lineTo(G.px+wd/2,bot); ctx.closePath(); ctx.fill();
  ctx.globalCompositeOperation='lighter'; const pu=.85+.15*Math.sin(now/420);
  g=ctx.createRadialGradient(G.px,(top+bot)/2,10,G.px,(top+bot)/2,420); g.addColorStop(0,'rgba(255,236,190,'+(.55*e*pu)+')'); g.addColorStop(1,'rgba(255,236,190,0)'); ctx.fillStyle=g; ctx.fillRect(G.px-420,top-260,840,bot-top+520);
  g=ctx.createLinearGradient(0,bot,0,bot+520); g.addColorStop(0,'rgba(255,232,180,'+(.42*e)+')'); g.addColorStop(1,'rgba(255,232,180,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(G.px-wd/2,bot); ctx.lineTo(G.px+wd/2,bot); ctx.lineTo(G.px+wd/2+260,bot+520); ctx.lineTo(G.px-wd/2-260,bot+520); ctx.closePath(); ctx.fill();
  ctx.restore();
  if(k<1&&Math.random()<.6) parts.push({k:'dust',x:G.px+rnd(-wd/2-20,wd/2+20),y:top+rnd(-10,30),vx:rnd(-.3,.3),vy:rnd(.4,1.6),g:.02,r:rnd(6,16),l:rnd(40,90),a:.35}); }

/* --- Везната --- */
/* въже: опънатото е едно парче; когато блюдото се люлее, се отпуска и по него минава вълна */
function scaleRope(j,x0,y0,x1,y1,th,sl,ph){ const e=scaleSh('rope'), r=SCALE_R.rope[j], dx=x1-x0, dy=y1-y0, L=Math.hypot(dx,dy)||1, nx=-dy/L, ny=dx/L; if(sl<.6){ scalePc(e,r,(x0+x1)/2,(y0+y1)/2,L+1,th,Math.atan2(dy,dx),1); return; }
  const n=8, pt=t=>{ const o=Math.sin(t*Math.PI)*sl*Math.sin(ph)+Math.sin(t*Math.PI*2+ph*1.7)*sl*.35; return [x0+dx*t+nx*o,y0+dy*t+ny*o]; }; let a=pt(0);
  for(let i=0;i<n;i++){ const b=pt((i+1)/n), l=Math.hypot(b[0]-a[0],b[1]-a[1]); scalePc(e,[r[0]+i*125,r[1],125,r[3]],(a[0]+b[0])/2,(a[1]+b[1])/2,l+1.2,th,Math.atan2(b[1]-a[1],b[0]-a[0]),1); a=b; } }
/* това, което лежи в блюдото: същото и при старото, и при новото рисуване */
function scalePanStuff(side,V,now,x,y){ const sc=MS().scale, gl=scaleSh('glint');
  if(side===0){ // камъните на бога
    const n=Math.min(V.gems,SCALE_SLOTS.length); if(!n) return; const top=SCALE_SLOTS[Math.max(0,n-1)].y;
    scaleBl(SCALE_SHADE,x,y+7,Math.min(150,60+n*8),20,.7);
    if(gl){ ctx.save(); ctx.globalCompositeOperation='lighter'; for(let j=0;j<2;j++){ const u=now/7400+j*.5, p=u%1; scaleGl(1,Math.floor(u)*3+j,x+(j?26:-22),y-34+top*.3,150,Math.sin(u*2)*.25+j,.3*Math.sin(p*Math.PI)); } ctx.restore(); }   // петната, които камъните хвърлят по стената зад тях
    for(let k=0;k<n;k++){ const s=SCALE_SLOTS[k], sz=30+scaleH(k*1.9)*9, r0=(scaleH(k*4.3)-.5)*1.6; let gy=y+7+s.y, gx=x+s.x; if(V.gFrom>=0&&k>=V.gFrom){ const tt=V.gT-(k-V.gFrom)*70; if(tt<0) continue; const f=Math.min(1,tt/380), sg=k&1?1:-1;
        if(f<1){ const Y=q=>gy-(1-q*q)*300; for(let j=2;j>0;j--){ const q=f-j*.075; if(q>0) scaleGem(k,gx,Y(q),sz,r0+(1-q)*4*sg,.2/j); } scaleGem(k,gx,Y(f),sz,r0+(1-f)*4*sg,Math.min(1,f*7));
          if(f<.3){ ctx.save(); ctx.globalCompositeOperation='lighter'; scaleGl(3,k,gx,Y(f),84,k,.8*(1-f/.3)); ctx.restore(); } continue; }
        const b=(tt-380)/240; if(b<1){ gy-=9*Math.sin(b*Math.PI)*(1-b*.4); gx+=sg*2*(1-b)*b*4; if(gl){ ctx.save(); ctx.globalCompositeOperation='lighter'; scaleGl(0,k,gx,gy-4,64,k,1-b); ctx.restore(); } } }
      scaleGem(k,gx,gy,sz,r0); }
    ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineCap='round';
    for(let k=0;k<n;k++){ const ph=((now/1100+scaleH(k*6.1)*9)%(gl?5:3)); if(ph>.42||(!gl&&(k&1))) continue; const s=SCALE_SLOTS[k], a=Math.sin(ph/.42*Math.PI), gx=x+s.x-3+scaleH(k*2.3)*6, gy=y+2+s.y, L=9*a+2;
      if(gl){ scaleGl(0,k+Math.floor(now/5500),gx,gy,44+26*scaleH(k*5.7),k+a*.25,a); continue; }
      ctx.strokeStyle='rgba(255,252,236,'+(.9*a)+')'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(gx-L,gy); ctx.lineTo(gx+L,gy); ctx.moveTo(gx,gy-L); ctx.lineTo(gx,gy+L); ctx.stroke(); }
    ctx.restore(); return; }
  /* вещите на героите; долетялата вещ се вижда веднага — и вярната, и грешната, иначе разликата личи */
  const put=(i,t)=>{ scaleBl(SCALE_SHADE,t.x,t.y-2,scaleBox(i,t).w*1.15,13,.75); scaleSprite(i,t.x,t.y,t.s); };
  [sc.on,sc.on2].forEach((i,n)=>{ if(i<0||scaleFlying(i)||(V.hideOn===n+1&&!scaleDisp[i])) return; put(i,scalePanItem(i,n)); });
  if(V.hold>=0&&!scaleFlying(V.hold)&&V.hold!==sc.on) put(V.hold,scalePanItem(V.hold,sc.on>=0?2:0)); }
/* играчът, който държи вещ, вижда къде се слага (само на своя екран) */
function scaleHere(){ if(!IS_PLAYER) return false; const sc=scaleSee(), me=scaleMine(); return !!(me&&sc.held[me]!=null&&sc.stage<2); }
function scaleDrawPan(side,V,now){ const G=SCALE_GEO, P=scalePanXY(side), pa=scaleSh('pan'), wd=scaleSh('wood'), ph=scalePh[side]||0, j=side, w=158, h=57, cy=9.2, ry=7.4, rot=-ph*.55, c=Math.cos(rot), s=Math.sin(rot), at=(x,y)=>[P.x+x*c-y*s,P.y+x*s+y*c];
  const sl=Math.min(9,Math.abs(scalePhV[side]||0)*3.4+Math.abs(scaleAV)*2.2), pr=now/95+side*2, hx=P.ex, hy=P.ey+4;
  const bk=at(0,-ry-1), le=at(-G.R+1,-1), ri=at(G.R-1,-1);
  scaleRope(1,hx,hy,bk[0],bk[1],4.6,sl*.7,pr+1);                                                        // задното въже
  const bowl=(r,al)=>{ const q=at(0,h/2-cy); scalePc(pa,r,q[0],q[1],w,h,rot,al); };
  bowl(SCALE_R.pan[j],1); const here=side===1&&scaleHere(), pu=.5+.5*Math.sin(now/520);
  if(here){ ctx.save(); ctx.globalCompositeOperation='lighter'; bowl(SCALE_R.pan[j],.16+.2*pu); scaleBl(SCALE_WARM,P.x,P.y-1,150,26,.5+.3*pu); scaleBl(SCALE_WARM,P.x,P.y-26,150,110,.16+.12*pu); ctx.restore(); }
  scalePanStuff(side,V,now,P.x,P.y);
  bowl(SCALE_R.front[j],1);
  if(here){ ctx.save(); ctx.globalCompositeOperation='lighter'; bowl(SCALE_R.front[j],.12+.2*pu); for(let i=0;i<3;i++){ const u=now/3400+i/3, p=u%1; scaleGl(2,i+Math.floor(u),P.x+(i-1)*24,P.y-8-p*70,104,i*1.3,.85*Math.sin(p*Math.PI)); } ctx.restore(); }
  scaleRope(0,hx,hy,le[0],le[1],5.4,sl,pr); scaleRope(0,hx,hy,ri[0],ri[1],5.4,sl,pr+2.4);               // предните въжета
  [le,ri].forEach((q,i)=>{ const a=-ph*1.3-(scalePhV[side]||0)*.12+Math.sin(now/1100+i*2+side)*.03; scalePc(wd,SCALE_R.tas,q[0]-Math.sin(a)*19,q[1]+Math.cos(a)*19,14,38,a,1); scalePc(wd,SCALE_R.knot,q[0],q[1],12,12,i?.6:-.5,1); }); }
function scalePanItem(i,n){ const P=scalePanXY(1), z=SCALE_ITEMS[i].z; return {x:P.x+(n===2?22:n===1?4:0), y:P.y+9-(n===1?16:0), s:n===1?66:Math.max(70,Math.min(132,104*z))}; }
function scaleDrawScale(V,now){ const wd=scaleSh('wood'); if(!wd||!scaleSh('rope')||!scaleSh('pan')) return scaleScale0(V,now); const G=SCALE_GEO, R=SCALE_R;
  // струята светлина, на която виси
  ctx.save(); ctx.globalCompositeOperation='lighter'; const br=.5+.5*Math.sin(now/1900); scaleBl(SCALE_WARM,G.px,G.py-190,5,230,.5+.15*br); scaleBl(SCALE_WARM,G.px,G.py-104,54,54,.4+.12*br); for(let j=0;j<2;j++){ const u=now/4300+j*.5, p=u%1; scaleWi(j*4+Math.floor(u)*5,G.px+Math.sin(now/1700+j)*2,G.py-150-p*70,40,170,0,.4*Math.sin(p*Math.PI),j); } ctx.restore();
  scaleDrawPan(0,V,now); scaleDrawPan(1,V,now);
  const sw=Math.max(-.05,Math.min(.05,scaleAV*.02)); scalePc(wd,R.stir,G.px+sw*50,G.py-47,64,101,sw,1);                       // стремето от рог
  ctx.save(); ctx.translate(G.px,G.py); ctx.rotate(-scaleA);
  scalePc(wd,R.ptr,0,-44,12,62,0,1);                                                                    // стрелката
  scalePc(wd,R.beam,0,0,450,68,0,1);
  ctx.restore(); }
function scaleCord(x0,y0,x1,y1){ ctx.strokeStyle='rgba(40,28,16,.55)'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x1,y1); ctx.stroke(); ctx.strokeStyle='#d6bf96'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x1,y1); ctx.stroke(); }
function scalePan0(side,V,now){ const G=SCALE_GEO, P=scalePanXY(side), x=P.x, y=P.y, R=G.R, ry=G.ry;
  ctx.save(); ctx.lineCap='round';
  scaleCord(P.ex,P.ey,x,y-ry);                                                                        // задното въже
  let g=ctx.createLinearGradient(x-R,y-ry,x+R,y+ry); g.addColorStop(0,'#2c2620'); g.addColorStop(1,'#66594a'); ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(x,y,R,ry,0,0,7); ctx.fill();   // вътрешността
  scalePanStuff(side,V,now,x,y);
  // купата отвън
  g=ctx.createLinearGradient(x-R,y,x+R*.6,y+G.D+10); g.addColorStop(0,'#d9ccb2'); g.addColorStop(.5,'#a99a82'); g.addColorStop(1,'#5f5345'); ctx.fillStyle=g;
  ctx.beginPath(); ctx.moveTo(x-R,y); ctx.ellipse(x,y,R,ry,0,Math.PI,0,true); ctx.bezierCurveTo(x+R*.9,y+G.D*1.3,x-R*.9,y+G.D*1.3,x-R,y); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='rgba(40,30,20,.5)'; ctx.lineWidth=1.5; ctx.stroke();
  ctx.strokeStyle='rgba(244,234,212,.85)'; ctx.lineWidth=2.4; ctx.beginPath(); ctx.ellipse(x,y,R,ry,0,Math.PI,0,true); ctx.stroke();
  ctx.strokeStyle='rgba(60,46,32,.35)'; ctx.lineWidth=1; for(let j=0;j<3;j++){ ctx.beginPath(); ctx.ellipse(x,y+7+j*6,R*(.9-j*.13),ry*(.95-j*.1),0,.25,Math.PI-.25); ctx.stroke(); }
  scaleCord(P.ex,P.ey,x-R+3,y); scaleCord(P.ex,P.ey,x+R-3,y);                                           // предните въжета
  ctx.fillStyle='#efe6cf'; ctx.strokeStyle='#6e5d40'; ctx.lineWidth=1.2; [[x-R+3,y],[x+R-3,y]].forEach(q=>{ ctx.beginPath(); ctx.arc(q[0],q[1],3.4,0,7); ctx.fill(); ctx.stroke(); });
  // играчът, който държи вещ, вижда къде се слага (само на своя екран)
  if(side===1&&scaleHere()){ const pu=.5+.5*Math.sin(now/330); ctx.globalCompositeOperation='lighter'; ctx.strokeStyle='rgba(246,220,146,'+(.25+.4*pu)+')'; ctx.lineWidth=3; ctx.beginPath(); ctx.ellipse(x,y,R+8+4*pu,ry+6+2*pu,0,0,7); ctx.stroke(); }
  ctx.restore(); }
function scaleScale0(V,now){ const G=SCALE_GEO;
  ctx.save(); ctx.lineCap='round';
  // нишката светлина, на която виси
  let g=ctx.createLinearGradient(0,G.py-96,0,G.py-270); g.addColorStop(0,'rgba(255,232,184,.9)'); g.addColorStop(1,'rgba(255,232,184,0)'); ctx.strokeStyle=g; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(G.px,G.py-96); ctx.lineTo(G.px,G.py-270); ctx.stroke();
  ctx.save(); ctx.globalCompositeOperation='lighter'; g=ctx.createRadialGradient(G.px,G.py-98,1,G.px,G.py-98,30); g.addColorStop(0,'rgba(255,232,184,.6)'); g.addColorStop(1,'rgba(255,232,184,0)'); ctx.fillStyle=g; ctx.fillRect(G.px-30,G.py-128,60,60); ctx.restore();
  scalePan0(0,V,now); scalePan0(1,V,now);
  // стремето (кост) и халката
  ctx.strokeStyle='rgba(40,30,18,.6)'; ctx.lineWidth=9; ctx.beginPath(); ctx.moveTo(G.px-15,G.py); ctx.lineTo(G.px-15,G.py-58); ctx.quadraticCurveTo(G.px,G.py-82,G.px+15,G.py-58); ctx.lineTo(G.px+15,G.py); ctx.stroke();
  ctx.strokeStyle='#efe4c8'; ctx.lineWidth=6; ctx.stroke(); ctx.strokeStyle='rgba(255,255,255,.5)'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(G.px-17,G.py-4); ctx.lineTo(G.px-17,G.py-56); ctx.stroke();
  ctx.strokeStyle='rgba(40,30,18,.6)'; ctx.lineWidth=7; ctx.beginPath(); ctx.arc(G.px,G.py-86,10,0,7); ctx.stroke(); ctx.strokeStyle='#efe4c8'; ctx.lineWidth=4; ctx.stroke();
  // рамото (дърво) със стрелката
  ctx.save(); ctx.translate(G.px,G.py); ctx.rotate(-scaleA);
  ctx.fillStyle='#efe4c8'; ctx.strokeStyle='rgba(50,38,22,.7)'; ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(-4,-8); ctx.lineTo(0,-60); ctx.lineTo(4,-8); ctx.closePath(); ctx.fill(); ctx.stroke();
  g=ctx.createLinearGradient(0,-13,0,12); g.addColorStop(0,'#a57a48'); g.addColorStop(.45,'#7a5430'); g.addColorStop(1,'#3f2814'); ctx.fillStyle=g;
  ctx.beginPath(); ctx.moveTo(-G.L-6,-5); ctx.quadraticCurveTo(-G.L*.5,-9,0,-13); ctx.quadraticCurveTo(G.L*.5,-9,G.L+6,-5); ctx.lineTo(G.L+6,4); ctx.quadraticCurveTo(G.L*.5,8,0,11); ctx.quadraticCurveTo(-G.L*.5,8,-G.L-6,4); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='rgba(30,18,8,.7)'; ctx.lineWidth=1.4; ctx.stroke();
  ctx.strokeStyle='rgba(255,226,180,.4)'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(-G.L,-4); ctx.quadraticCurveTo(-G.L*.5,-8,0,-11.5); ctx.quadraticCurveTo(G.L*.5,-8,G.L,-4); ctx.stroke();
  ctx.strokeStyle='rgba(40,24,10,.35)'; ctx.lineWidth=1; for(let j=0;j<4;j++){ ctx.beginPath(); ctx.moveTo(-G.L*.9+j*14,-2+j*1.6); ctx.quadraticCurveTo(0,-7+j*3.4,G.L*.9-j*20,-1+j*1.4); ctx.stroke(); }
  [-G.L,G.L].forEach(ex=>{ ctx.fillStyle='#efe4c8'; ctx.strokeStyle='#6e5d40'; ctx.lineWidth=1.3; ctx.beginPath(); ctx.arc(ex,0,8.5,0,7); ctx.fill(); ctx.stroke(); ctx.fillStyle='#6e5d40'; ctx.beginPath(); ctx.arc(ex,0,2.4,0,7); ctx.fill(); });
  ctx.fillStyle='#efe4c8'; ctx.strokeStyle='#6e5d40'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.arc(0,0,15,0,7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0,0,9,0,7); ctx.stroke(); ctx.fillStyle='#4a3a26'; ctx.beginPath(); ctx.arc(0,0,3.2,0,7); ctx.fill();
  ctx.restore(); ctx.restore(); }

/* плавно местене на вещите: всяка догонва мястото, което ѝ се полага */
function scaleTarget(i,V){
  if(V.hold===i) return Object.assign({k:'pan'},scalePanItem(i,MS().scale.on>=0?2:0));
  const loc=scaleLoc(scaleSee(),i);
  if(loc.k==='pan') return Object.assign({k:'pan'},scalePanItem(i,loc.n));
  if(loc.k==='hand'){ const h=scaleHandXY(loc.id); return {k:'hand',x:h.x,y:h.y-24,s:Math.max(58,Math.min(104,96*SCALE_ITEMS[i].z))}; }
  const p=SCALE_POS[i]; return {k:'home',x:p.x,y:p.y,s:p.s}; }
function scaleFlying(i){ const d=scaleDisp[i]; return !!(d&&d.fly); }
function scaleMoveItems(V,dt){ const f=1-Math.exp(-dt/120);
  for(let i=0;i<SCALE_ITEMS.length;i++){ const t=scaleTarget(i,V); let d=scaleDisp[i]; if(!d){ d=scaleDisp[i]={x:t.x,y:t.y,s:t.s,k:t.k,fly:false,lift:0}; continue; }
    const dist=Math.hypot(t.x-d.x,t.y-d.y); if(dist<(t.k==='pan'?10:2.5)){ d.x=t.x; d.y=t.y; d.s=t.s; d.fly=false; d.lift*=.7; d.k=t.k; continue; }
    d.fly=true; d.k=t.k; d.x+=(t.x-d.x)*f; d.y+=(t.y-d.y)*f; d.s+=(t.s-d.s)*f; d.lift+=(Math.min(70,dist*.22)-d.lift)*Math.min(1,f*1.6); } }
/* следата на летящите вещи и прахът там, където са се отделили или кацнали */
function scaleTrail(dt){ const f=1-Math.exp(-dt/210); for(let i=0;i<SCALE_ITEMS.length;i++){ const d=scaleDisp[i], q=scaleTr[i]; if(!d) continue;
    if(d.fly){ if(!q) scaleTr[i]={x:d.x,y:d.y-d.lift}; else { q.x+=(d.x-q.x)*f; q.y+=(d.y-d.lift-q.y)*f; } }
    else if(q){ delete scaleTr[i]; if(d.k==='home') addAnim('scale_puff',d.x,d.y,{s:d.s},900); else if(d.k==='hand') addAnim('scale_gleam',d.x,d.y-d.s*.4,{s:d.s},620); } } }

function scaleDrawGround(now){ const ms=MS(); if(!ms.scale) return; if(IS_PLAYER&&!scaleWeigh()) scaleWas=ms.scale; const dt=scaleStep(now), V=scaleV; scaleMoveItems(V,dt); scaleTrail(dt);
  scaleDrawAir(V,now); scaleDrawDoor(V,now); scaleDrawBror(V,now); scaleDrawScale(V,now);
  // прашинки в светлината
  ctx.save(); ctx.globalCompositeOperation='lighter';
  if(scaleSh('glint')) for(let k=0;k<7;k++){ const T=11000+scaleH(k)*9000, u=now/T+scaleH(k*2.2), p=u%1, n=Math.floor(u); scaleGl(2,k+n,SCALE_GEO.px+(scaleH(k*3.3+n)-.5)*250+Math.sin(now/2100+k)*16,130+((k+.5)/7)*560+p*150,130+70*scaleH(k*5),k+p*.7*(k&1?1:-1),.8*Math.sin(p*Math.PI)); }
  else for(let k=0;k<26;k++){ const p=((now/(9000+scaleH(k)*9000)+scaleH(k*2.2))%1), x=SCALE_GEO.px+(scaleH(k*3.3)-.5)*300+Math.sin(now/1700+k)*14, y=120+p*720;
    ctx.fillStyle='rgba(255,244,214,'+(.28*Math.sin(p*Math.PI))+')'; ctx.beginPath(); ctx.arc(x,y,1.2+scaleH(k*5)*1.6,0,7); ctx.fill(); } ctx.restore();
  scaleCardSync(); scaleTick(); scalePlaceSave(); }
/* огънят в купите: нарисуваният пламък оживява с пламъка от другите карти; четирите са еднакви и не сочат нищо */
const SCALE_FIRE=[[133,466,1],[889,466,1],[205,507,.68],[817,507,.68]];
function scaleFires(now){ const F=fxS('flame'), far=cam.s*DPR<.5; ctx.save(); ctx.globalCompositeOperation='lighter';
  SCALE_FIRE.forEach(([x,y,k],i)=>{ if(fxOff(x,y-20,100)) return; const b=flickF(i+3,now); scaleBl(SCALE_WARM,x,y-26*k,210*k,190*k,.17*b*b); if(!F) return;
    [[0,0,1,5],[-7,1,.66,19],[7,1,.7,31]].forEach(([ox,oy,z,ph],j)=>{ if(far&&j) return; const t=now/84+ph+i*9.7, f=Math.floor(t), v=t-f, h=62*k*z*(.55+.45*b), w=h*.74; ctx.save(); ctx.transform(j&1?-1:1,0,.06*Math.sin(now/930+ph+i),1,x+ox*k,y+oy);
      ctx.globalAlpha=.62*(1-v); fxC(F,f%36,-w/2,-h*.917,w,h); ctx.globalAlpha=.62*v; fxC(F,(f+1)%36,-w/2,-h*.917,w,h); ctx.restore(); }); }); ctx.restore(); }
/* денят в залата: два снопа от пробива в скалата горе (той е малко вдясно), които бавно се разместват, и огънят в четирите каменни купи */
function scaleDrawAir(V,now){ scaleFires(now); const ra=scaleSh('rays'); if(!ra) return; ctx.save(); ctx.globalCompositeOperation='lighter'; const G=SCALE_GEO; scalePc(ra,[0,0,400,500],G.px+20+Math.sin(now/4700)*10,452,400,800,.05,.075+.035*Math.sin(now/3100)); scalePc(ra,[0,0,400,500],G.px+20-Math.sin(now/5900)*14,440,320,770,.05,.06+.035*Math.sin(now/3700+2),1); ctx.restore(); }
/* прозорецът „Цената на везната“ при Водещия застава в черното вляво от картината, когато там има място — така не закрива масата */
function scalePlaceSave(){ if(IS_PLAYER) return; const p=(MS().pend||[])[0]; if(!p||p.kind!=='scale_pen') return; const dock=document.getElementById('saveDock'); if(!dock||!dock.querySelector('.savewin')) return;
  const free=cam.x; if(free<300) return; const w=Math.min(440,Math.floor(free-14)), l=Math.max(8,Math.floor((free-w)/2))+'px';
  if(dock.style.left===l&&dock.style.width===w+'px') return; dock.style.width=w+'px'; dock.style.left=l; dock.style.top='62px'; }

/* камък на пода: сянка и петно светлина под него */
function scaleFloorGem(k,s,now,al){ scaleBl(SCALE_SHADE,s.x,s.y+s.s*.3,s.s*1.25,s.s*.42,.62*al); if(k%4===0){ ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.translate(s.x,s.y+s.s*.3); ctx.scale(1,.42); scaleGl(1,k>>2,(k&4?1:-1)*s.s*.7,0,s.s*3.4,k,(.42+.12*Math.sin(now/1300+k))*al); ctx.restore(); }
  scaleGem(k,s.x,s.y,s.s,(scaleH(k*4.3)-.5)*3);
  const ph=((now/1100+scaleH(k*6.1)*9)%7); if(ph<.42){ const a=Math.sin(ph/.42*Math.PI); ctx.save(); ctx.globalCompositeOperation='lighter'; scaleGl(0,k,s.x-2,s.y-3,46,k,a*al); ctx.restore(); } }
/* полетът на камък k от блюдото до пода */
function scaleBurstAt(k,b){ const P0=scaleEnd(0,scaleAT(0,false,scaleSeq?scaleSeq.w0:0)), gr=1900, s=SCALE_SLOTS[k], S1=scaleScatter(k), x0=P0.x+s.x, y0=P0.y+SCALE_GEO.C+7+s.y, T=.75+scaleH(k*8.3)*.55, t=Math.max(0,Math.min(b,T)), vx=(S1.x-x0)/T, vy=(S1.y-y0)/T-gr*T/2, f=t/T;
  return {x:x0+vx*t,y:y0+vy*t+gr*t*t/2,s:(30+scaleH(k*1.9)*9)*(1-f)+S1.s*f,r:(scaleH(k*4.3)-.5)*(3+(1-f)*14),f,T}; }

/* --- Медальоните: каменен пръстен и глинено лице в цвета на героя. st: 0 цял, 1 пукнат, 2 угаснал --- */
const SCALE_MD={}; function scaleMedal(col,j,st){ const e=scaleSh('medal'); if(!e) return null; const key=col+'|'+j+'|'+st; if(SCALE_MD[key]) return SCALE_MD[key]; const ks=Object.keys(SCALE_MD); if(ks.length>40) delete SCALE_MD[ks[0]];
  const o={m:[]}, c=scaleCv(176,176), g=c.getContext('2d'); g.drawImage(e.m[0],j*176,(st===1?1:0)*176,176,176,0,0,176,176); g.save(); g.beginPath(); g.arc(88,88,61,0,7); g.clip(); g.globalCompositeOperation='multiply'; g.fillStyle=col; g.fillRect(0,0,176,176); g.globalCompositeOperation='source-over'; const q=g.createRadialGradient(72,66,6,88,88,64); q.addColorStop(0,'rgba(255,255,255,.3)'); q.addColorStop(.5,'rgba(255,255,255,0)'); q.addColorStop(1,'rgba(20,10,4,.42)'); g.fillStyle=q; g.fillRect(0,0,176,176); g.restore();
  if(st===2){ g.globalCompositeOperation='source-atop'; g.fillStyle='rgba(12,9,6,.66)'; g.fillRect(0,0,176,176); }
  return SCALE_MD[key]=scaleMips(o,c,176,176); }
/* топче от същата глина: белегът на пробвалия и броят слагания */
const SCALE_BD={}; function scaleBead(col){ return SCALE_BD[col]||(SCALE_BD[col]=mkSprite(48,g=>{ g.fillStyle='rgba(14,8,4,.92)'; g.beginPath(); g.arc(24,24,23.5,0,7); g.fill(); g.fillStyle='#fbf2df'; g.beginPath(); g.arc(24,24,20,0,7); g.fill(); g.fillStyle=col; g.beginPath(); g.arc(24,24,16.6,0,7); g.fill(); const q=g.createRadialGradient(18,16,1,24,24,18); q.addColorStop(0,'rgba(255,255,255,.55)'); q.addColorStop(.45,'rgba(255,255,255,0)'); q.addColorStop(1,'rgba(20,8,0,.4)'); g.fillStyle=q; g.fill(); })); }
function scaleDrawMed(t,j,now,me,sc){ const h=scaleHandXY(t.id), r=24, out=scaleLimit(sc,t.id), ht=scaleHit[t.id], M0=scaleMedal(t.color,j%4,out?2:0); let hk=-1;
  if(ht){ const k=(Date.now()-ht.t0)/2600; if(k>=1) delete scaleHit[t.id]; else if(k>=0) hk=k; }
  ctx.save(); const bad=hk>=0&&!ht.ok, f=1-hk; if(bad){ const a=7*f*f; ctx.translate(rnd(-a,a),rnd(-a,a)); }
  if(!M0){ scaleMed0(t,h,r,me,out,hk,ht); ctx.restore(); return; }
  const D=64, full=[0,0,176,176];
  scaleBl(SCALE_SHADE,h.x,h.y+4,D*1.3,D*1.3,.8);
  if(bad){ ctx.globalCompositeOperation='lighter'; scaleBl(SCALE_RED,h.x,h.y,150,150,.95*f*f); const fl=fxS('flame'); if(fl&&hk<.6){ const q=Math.floor(now/62), a=Math.min(1,hk*14)*(1-hk/.6); [[-17,-20,40,64,3],[15,-22,44,70,17],[0,-30,50,82,28]].forEach(o=>fxR(fl,(q+o[4]+j*5)%36,h.x+o[0],h.y+o[1],o[2],o[3],0,.9*a)); } ctx.globalCompositeOperation='source-over'; }
  if(t.id===me){ ctx.globalCompositeOperation='lighter'; scaleBl(SCALE_ME,h.x,h.y,88,88,.8+.2*Math.sin(now/800)); ctx.globalCompositeOperation='source-over'; }
  scalePc(M0,full,h.x,h.y,D,D,0,1);
  if(bad){ const ck=hk<.72?1:1-(hk-.72)/.28; scalePc(scaleMedal(t.color,j%4,1),full,h.x,h.y,D,D,0,ck); ctx.globalCompositeOperation='lighter'; scaleBl(SCALE_RED,h.x,h.y,D*.95,D*.95,.5*f*f*(.7+.3*Math.sin(now/70))); ctx.globalCompositeOperation='source-over'; }
  ctx.font='800 19px Manrope,system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.globalAlpha=out?.55:1; ctx.fillStyle='rgba(255,248,232,.4)'; ctx.fillText(t.ini||'',h.x,h.y+2.2); ctx.fillStyle='#14110c'; ctx.fillText(t.ini||'',h.x,h.y+1); ctx.globalAlpha=1;
  const n=Math.min(9,(sc.tries||{})[t.id]||0), ro=scaleSh('rope'); for(let i=0;i<n;i++){ const x=h.x-(n-1)*4.8+i*9.6, y=h.y+r+11; if(ro) scalePc(ro,SCALE_R.bead,x,y,9.4,8,0,1); else { ctx.beginPath(); ctx.arc(x,y-2,2.8,0,7); ctx.fillStyle='rgba(232,214,180,.85)'; ctx.fill(); } }
  if(hk>=0){ ctx.globalCompositeOperation='lighter'; if(bad) scaleWave(h.x,h.y,r+8+24*easeO(hk),.9*f*f,1); else { scaleBl(SCALE_WARM,h.x,h.y,120,120,.3*f*f); scaleWave(h.x,h.y,r+8+(ht.half?6:22)*easeO(hk),.95*f); if(!ht.half) scaleWave(h.x,h.y,r+8+9*easeO(hk),.6*f); } }
  ctx.restore(); }
function scaleMed0(t,h,r,me,out,hk,ht){ if(t.id===me){ ctx.strokeStyle='rgba(246,220,146,.95)'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(h.x,h.y,r+5,0,7); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(h.x,h.y,r,0,7); const gg=ctx.createRadialGradient(h.x-7,h.y-8,2,h.x,h.y,r); gg.addColorStop(0,'#fff'); gg.addColorStop(.25,t.color); gg.addColorStop(1,'rgba(0,0,0,.55)'); ctx.fillStyle=t.color; ctx.fill(); ctx.globalAlpha=.4; ctx.fillStyle=gg; ctx.fill(); ctx.globalAlpha=1; ctx.lineWidth=2.4; ctx.strokeStyle='rgba(14,11,8,.9)'; ctx.stroke();
  ctx.font='800 19px Manrope,system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle='#14110c'; ctx.fillText(t.ini||'',h.x,h.y+1);
  const n=Math.min(9,(MS().scale.tries||{})[t.id]||0); for(let j=0;j<n;j++){ ctx.beginPath(); ctx.arc(h.x-(n-1)*4.5+j*9,h.y+r+9,2.8,0,7); ctx.fillStyle='rgba(232,214,180,.85)'; ctx.fill(); }
  if(out){ ctx.beginPath(); ctx.arc(h.x,h.y,r+1,0,7); ctx.fillStyle='rgba(8,7,6,.6)'; ctx.fill(); }                  // ръката вече е претеглена: медальонът угасва
  if(hk>=0){ const f=1-hk; ctx.globalCompositeOperation='lighter'; if(!ht.ok) scaleBl(SCALE_RED,h.x,h.y,(r+30)*2,(r+30)*2,.85*f); ctx.strokeStyle=ht.ok?'rgba(255,244,218,'+(.8*f)+')':'rgba(255,120,80,'+(.9*f)+')'; ctx.lineWidth=2.8; ctx.beginPath(); ctx.arc(h.x,h.y,r+4+(ht.ok?(ht.half?8:20)*easeO(hk):10*hk),0,7); ctx.stroke(); } }

function scaleDrawUnder(now){ const ms=MS(), sc=scaleSee(); if(!sc) return; const V=scaleV||scaleView(), pcs=scalePcs(ms), dmAns=scaleAnsIdx();
  // камъните, разпилени по пода след отсъждането; кацналите минават тук, докато другите още летят
  if(V.floor||V.burst>=0){ const n=Math.min(V.g0||sc.gems,44); for(let k=0;k<n;k++){ if(V.floor) scaleFloorGem(k,scaleScatter(k),now,1); else { const q=scaleBurstAt(k,V.burst); if(q.f>=1) scaleFloorGem(k,scaleScatter(k),now,Math.min(1,(V.burst-q.T)*4)); } } }
  ctx.save();
  SCALE_ORD.forEach(i=>{ const d=scaleDisp[i]; if(!d||d.fly||d.k!=='home') return; const b=scaleBox(i,d);
    scaleShadow(i,d,b);
    if(sc.ans===i){ const pu=.5+.5*Math.sin(now/620), cy=d.y-b.h/2, z=Math.max(b.w,b.h); ctx.save(); ctx.globalCompositeOperation='lighter'; scaleBl(SCALE_WARM,d.x,cy,z*2.3,z*2.3,.55+.2*pu); scaleGl(3,1,d.x,cy,z*2.7,now/9000,.6+.25*pu); scaleGl(3,2,d.x,cy,z*2.2,-now/7000,.35*(1.4-pu)); ctx.restore(); scaleHalo(i,d.x,d.y,d.s,.9,true); }
    const on=i===scaleSel?1:i===scaleHov?.7:0; if(on) scaleHalo(i,d.x,d.y,d.s,on*(.86+.14*Math.sin(now/420)),true);
    scaleSprite(i,d.x,d.y,d.s,null,true);
    if(on){ ctx.save(); ctx.globalCompositeOperation='lighter'; scaleSprite(i,d.x,d.y,d.s,i===scaleSel?.34:.22,true); ctx.restore(); }
  });
  /* белезите са над всички вещи, за да не ги закрива съседната: топче в цвета на героя под пробваната вещ, ★ над вярната (само при Водещия) */
  const z=1/cam.s;
  SCALE_ORD.forEach(i=>{ const d=scaleDisp[i]; if(!d||d.fly||d.k!=='home') return; const b=scaleBox(i,d), tr=sc.tried[i];
    if(tr&&tr.length){ const r=Math.max(d.s*.05,5.5*z), q=(r+1.6*z)*1.04, x0=d.x-(tr.length-1)*r*1.3; tr.forEach((id,j)=>{ const t=pcs.find(o=>o.id===id); scaleBl(scaleBead(t?t.color:'#999'),x0+j*r*2.6,d.y+r*1.5,q*2,q*2,1); }); }
    if(i===dmAns){ ctx.save(); ctx.setLineDash([5*z,4*z]); ctx.strokeStyle='rgba(232,197,108,.95)'; ctx.lineWidth=1.8*z; ctx.beginPath(); ctx.ellipse(d.x,d.y-b.h/2,b.w*.62+5*z,b.h*.62+5*z,0,0,7); ctx.stroke(); ctx.setLineDash([]);
      const fs=Math.max(d.s*.2,18*z), sy=d.y-b.h-b.h*.12-9*z; ctx.font='700 '+fs+'px Manrope,system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='alphabetic'; ctx.fillStyle='#e8c56c'; ctx.strokeStyle='rgba(0,0,0,.85)'; ctx.lineWidth=3.2*z; ctx.lineJoin='round'; ctx.strokeText('★',d.x,sy); ctx.fillText('★',d.x,sy); ctx.restore(); } });
  ctx.restore();
  // ръцете: медальон за всеки герой, над него — вещта, която държи
  const me=scaleMine(); let g=ctx.createLinearGradient(0,1432,0,H); g.addColorStop(0,'rgba(8,7,6,0)'); g.addColorStop(.45,'rgba(8,7,6,.62)'); g.addColorStop(1,'rgba(8,7,6,.86)'); ctx.fillStyle=g; ctx.fillRect(0,1432,W,H-1432);
  pcs.forEach((t,j)=>{ const hi=sc.held[t.id]; scaleDrawMed(t,j,now,me,sc);
    if(hi!=null){ const d=scaleDisp[hi]; if(d&&!d.fly&&d.k==='hand'){ const on=hi===scaleHov||hi===scaleSel; if(on) scaleHalo(hi,d.x,d.y,d.s,.85); scaleSprite(hi,d.x,d.y,d.s); if(on){ ctx.save(); ctx.globalCompositeOperation='lighter'; scaleSprite(hi,d.x,d.y,d.s,.26); ctx.restore(); } } } }); }

function scaleDrawOver(now){ const ms=MS(), sc=ms.scale; if(!sc) return; const V=scaleV||scaleView();
  // вещите, които летят към ръка, блюдо или обратно: накланят се по посоката си и оставят прах във въздуха
  SCALE_ORD.forEach(i=>{ const d=scaleDisp[i]; if(!d||!d.fly) return; const q=scaleTr[i]||{x:d.x,y:d.y-d.lift}, y=d.y-d.lift, dx=d.x-q.x, dy=y-q.y, v=Math.min(1,Math.hypot(dx,dy)/60);
    scaleBl(SCALE_SHADE,d.x,d.y+4,d.s*.7,d.s*.17,.42*Math.max(0,Math.min(1,(d.y-835)/50)));      // над пода няма къде да падне сянка
    if(v>.05){ ctx.save(); ctx.globalCompositeOperation='lighter'; for(let j=1;j<4;j++) scaleGl(2,i+j,d.x-dx*j*.55,y-d.s*.42-dy*j*.55,d.s*(1.25-.12*j),j*1.7,v*(.95-.22*j)); ctx.restore(); }
    scaleSprite(i,d.x,y,d.s,null,false,Math.max(-.3,Math.min(.3,dx*.0032))); });
  // камъните, изхвърлени от блюдото
  if(V.burst>=0){ const n=Math.min(V.g0,44), b=V.burst; if(b<.9){ const P=scaleBurstAt(0,0), u=b/.9; ctx.save(); ctx.globalCompositeOperation='lighter'; scaleGl(3,0,P.x,P.y-20,150+430*easeO(u),.3,Math.pow(1-u,1.4)); scaleGl(3,2,P.x,P.y-20,90+620*easeO(u),-.9,.7*Math.pow(1-u,2)); scaleGl(1,1,P.x+10,P.y-40,260+260*u,u,.8*(1-u)); ctx.restore(); }
    for(let k=0;k<n;k++){ const q=scaleBurstAt(k,b); if(q.f<1){ for(let j=2;j>0;j--){ const g=scaleBurstAt(k,b-j*.026); scaleGem(k,g.x,g.y,g.s,g.r,.24/j); } scaleGem(k,q.x,q.y,q.s,q.r); if(k%3===0){ ctx.save(); ctx.globalCompositeOperation='lighter'; scaleGl(0,k,q.x,q.y,60,k,Math.abs(Math.sin(b*9+k))); ctx.restore(); } }
      else if(b-q.T<.55){ const u=(b-q.T)/.55, e=fxT('puff',SCALE_DUST); if(e) fxR(e,3+k%6,q.x,q.y+4,26+40*u,18+26*u,k,.5*(1-u)); } } } }

/* ---------- Клик и посочване ---------- */
/* Маска на прозрачността на изрязаните вещи (по SCALE_MK x SCALE_MK на вещ) — попадението се мери по това, което се вижда. */
const SCALE_MK=128;
function scaleMaskBuild(){ if(scaleMask||!scaleHas(scaleIm.items)) return scaleMask;
  try{ const rows=Math.ceil(SCALE_ITEMS.length/SCALE_COLS), c=document.createElement('canvas'); c.width=SCALE_COLS*SCALE_MK; c.height=rows*SCALE_MK; const x=c.getContext('2d',{willReadFrequently:true});
    x.drawImage(scaleIm.items,0,0,c.width,c.height); const d=x.getImageData(0,0,c.width,c.height).data, m=new Uint8Array(c.width*c.height); for(let k=0;k<m.length;k++) m[k]=d[k*4+3]; scaleMask={m,w:c.width}; }
  catch(e){ scaleMask={m:null,w:0}; }
  return scaleMask; }
/* непрозрачен ли е образът на вещ i (нарисувана на d) в точката x,y от света */
function scaleOpaque(i,d,x,y){ const s=d.s, L=d.k==='home'&&SCALE_ITEMS[i].lie; let u, v;
  if(L){ const h=(SCALE_WH[i]||[200,200])[1]/SCALE_CELL*s, px=x-d.x, py=y-(d.y-h*L.fy*.5), c=Math.cos(L.r), n=Math.sin(L.r); u=(px*c+py*n+s/2)/s; v=((-px*n+py*c)/L.fy-(h/2-s*SCALE_BOT))/s; }
  else { u=(x-(d.x-s/2))/s; v=(y-(d.y-s*SCALE_BOT))/s; }
  if(!(u>=0&&u<1&&v>=0&&v<1)) return false; const mk=scaleMaskBuild();
  if(!mk||!mk.m){ const b=scaleBox(i,d); return x>=b.x0&&x<=b.x1&&y>=b.y0&&y<=b.y1; }
  return mk.m[(Math.floor(i/SCALE_COLS)*SCALE_MK+Math.floor(v*SCALE_MK))*mk.w+(i%SCALE_COLS)*SCALE_MK+Math.floor(u*SCALE_MK)]>96; }
/* вещите, които могат да се кликнат, от най-горната към най-долната — в реда, обратен на рисуването */
function scaleHitList(){ const sc=scaleSee(), a=[];
  for(const id in sc.held){ const i=sc.held[id], d=scaleDisp[i]; if(d&&!d.fly&&d.k==='hand') a.push([i,d]); }
  for(let n=SCALE_ORD.length-1;n>=0;n--){ const i=SCALE_ORD[n], d=scaleDisp[i]; if(d&&!d.fly&&d.k==='home') a.push([i,d]); }
  if(sc.on2>=0&&!scaleFlying(sc.on2)) a.push([sc.on2,Object.assign({k:'pan'},scalePanItem(sc.on2,scaleV&&scaleV.hold===sc.on2?2:1))]);
  if(sc.on>=0&&!scaleFlying(sc.on)) a.push([sc.on,Object.assign({k:'pan'},scalePanItem(sc.on,0))]);
  return a; }
function scaleItemAt(x,y){ const L=scaleHitList(); for(const q of L) if(scaleOpaque(q[0],q[1],x,y)) return q[0];
  /* няма точно попадение: най-близката видима вещ на малко отстояние (пръстът е по-неточен от мишката) */
  const R=((typeof TOUCH!=='undefined'&&TOUCH)?16:7)/cam.s;
  for(let ring=1;ring<=2;ring++){ const r=R*ring/2; for(let k=0;k<8;k++){ const a=k*Math.PI/4+(ring-1)*.39, px=x+Math.cos(a)*r, py=y+Math.sin(a)*r; for(const q of L) if(scaleOpaque(q[0],q[1],px,py)) return q[0]; } }
  return -1; }
function scalePanAt(x,y){ const P=scalePanXY(1); return Math.abs(x-P.x)<SCALE_GEO.R+14&&y>P.y-110&&y<P.y+SCALE_GEO.D+16; }
function scaleHandAt(x,y){ const p=scalePcs(); for(const t of p){ const h=scaleHandXY(t.id); if(Math.hypot(x-h.x,y-h.y)<32) return t.id; } return ''; }
function scaleHover(x,y,dragging){ if(dragging){ scaleHov=-1; return false; } const i=scaleItemAt(x,y); scaleHov=i; if(i>=0) return true; const sc=scaleSee(); if(scalePanAt(x,y)&&(sc.on>=0||(scaleMine()&&sc.held[scaleMine()]!=null))) return true; const h=scaleHandAt(x,y); return !!(h&&sc.held[h]!=null); }
function scaleClick(x,y,e){ const sc=scaleSee(); if(!sc) return false; const h=scaleHandAt(x,y);
  if(h&&sc.held[h]!=null){ scaleCardOpen(sc.held[h]); return true; }
  /* блюдото: който държи вещ, вижда своята (за да я сложи) — и когато на блюдото вече лежи друга */
  if(scalePanAt(x,y)){ const me=scaleMine(); if(me&&sc.held[me]!=null&&sc.stage<2){ scaleCardOpen(sc.held[me]); return true; } }
  const i=scaleItemAt(x,y); if(i>=0){ scaleCardOpen(i); return true; }
  if(scalePanAt(x,y)&&sc.on>=0){ scaleCardOpen(sc.on); return true; }
  if(scaleSel>=0){ scaleCardClose(); return true; }
  return false; }

/* ---------- Картата с уголемената вещ (собствен слой върху платното) ---------- */
function scaleDom(){ if(document.getElementById('scaleCard')) return; const st=document.createElement('style'); st.id='scaleCss';
  st.textContent='#scaleCard{position:absolute;left:50%;bottom:calc(12px + env(safe-area-inset-bottom,0px));transform:translate(-50%,16px);z-index:11;opacity:0;pointer-events:none;transition:opacity .18s,transform .18s;width:min(360px,94vw)}'
   +'body:not(.player):not(.sidehidden) #scaleCard,body:not(.player):not(.sidehidden) #scaleMsg{left:calc((100% - var(--side))/2)}'
   +'#scaleCard.show{opacity:1;pointer-events:auto;transform:translate(-50%,0)}'
   +'body.scale-on #voice{bottom:auto;top:calc(var(--tbh,52px) + 74px)}'
   +'.sc-win{position:relative;background:linear-gradient(180deg,rgba(30,26,21,.97),rgba(14,13,12,.98));border:1px solid #6b5a3a;border-radius:16px;padding:10px 14px 14px;box-shadow:0 22px 60px rgba(0,0,0,.65),0 0 0 4px rgba(232,197,108,.06);text-align:center;color:var(--text)}'
   +'.sc-win canvas{width:min(230px,50vw,34vh);height:min(230px,50vw,34vh);display:block;margin:0 auto}'
   +".sc-name{font:700 22px 'Playfair Display',Georgia,serif;color:#f1e4c4;margin:0 0 6px}"
   +'.sc-st{min-height:22px;font-size:12.5px;color:var(--muted);display:flex;gap:6px;justify-content:center;align-items:center;flex-wrap:wrap;margin-bottom:10px}'
   +'.sc-pip{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;font-size:10px;font-weight:800;color:#14110c;border:1px solid rgba(0,0,0,.55)}'
   +'.sc-btns{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.sc-btns .btn{padding:10px 16px;font-size:14px;cursor:pointer}.sc-btns .btn.sm{padding:6px 10px;font-size:12px}.sc-btns .btn.go{border-color:var(--gold);color:var(--gold2)}'
   +'.sc-x,.sc-nav{position:absolute;background:rgba(21,25,33,.7);border:1px solid var(--line);color:var(--text);border-radius:10px;cursor:pointer;font-size:18px;line-height:1}'
   +'.sc-x{right:8px;top:8px;width:32px;height:32px}.sc-nav{top:92px;width:36px;height:56px;font-size:24px}.sc-nav.l{left:8px}.sc-nav.r{right:8px}'
   +".sc-god{font:italic 500 17px 'Cormorant Garamond',Georgia,serif;color:#bfe9d2;text-shadow:0 0 14px rgba(46,230,135,.2)}"
   +'.sc-cfg textarea{display:block;width:100%;background:#0b0d11;border:1px solid var(--line);color:var(--text);border-radius:8px;padding:7px 9px;font-family:inherit;font-size:13px;line-height:1.4;resize:vertical}.sc-cfg textarea:focus{outline:none;border-color:var(--gold)}'
   +'.sc-out{border-color:#7a3028;color:#f0a094}'
   /* телефон настрани: картината е тясна колона в средата — гласът отива в празното вляво от нея */
   +'@media (orientation:landscape) and (max-height:520px){body.scale-on.player #voice{left:8px;right:auto;transform:none;bottom:auto;top:calc(var(--tbh,52px) + 6px);width:calc(50vw - 33.4vh - 22px);max-width:330px}body.scale-on.player #voiceText{max-height:none}}'
   +"#scaleMsg{position:absolute;left:50%;top:44%;transform:translateX(-50%);z-index:9;width:max-content;max-width:min(680px,90vw);padding:12px 22px;border-radius:14px;background:rgba(12,14,18,.94);border:1px solid var(--gold);color:#f1e4c4;font:500 19px/1.4 'Cormorant Garamond',Georgia,serif;text-align:center;opacity:0;transition:opacity .5s;pointer-events:none}#scaleMsg.show{opacity:1}";
  document.head.appendChild(st); const host=document.getElementById('app')||document.body;
  const c=document.createElement('div'); c.id='scaleCard'; host.appendChild(c); const m=document.createElement('div'); m.id='scaleMsg'; host.appendChild(m); }
function scaleMsg(t){ scaleDom(); const el=document.getElementById('scaleMsg'); if(!el||!t) return; el.textContent=t; el.classList.add('show'); clearTimeout(scaleMsgT); scaleMsgT=setTimeout(()=>el.classList.remove('show'),Math.max(6000,t.length*70)); }
function scaleCardOpen(i){ scaleDom(); scaleSel=i; scaleSig=''; scaleCardSync(true); }
function scaleCardClose(){ scaleSel=-1; const el=document.getElementById('scaleCard'); if(el){ el.classList.remove('show'); } }
function scaleCardStep(dir){ if(scaleSel<0) return; const vis=SCALE_ORD.slice().sort((a,b)=>SCALE_POS[b].row-SCALE_POS[a].row||SCALE_POS[a].x-SCALE_POS[b].x), n=vis.length, j=vis.indexOf(scaleSel); scaleCardOpen(vis[(j+dir+n)%n]); }
function scalePip(t){ return '<span class="sc-pip" style="background:'+t.color+'" title="'+esc(t.name)+'">'+esc(t.ini||'')+'</span>'; }
function scaleCardHtml(i){ const ms=MS(), sc=scaleSee(), pcs=scalePcs(ms), loc=scaleLoc(sc,i), me=scaleMine(), done=sc.stage>=2; let st='', b='';
  const tr=(sc.tried[i]||[]).map(id=>pcs.find(t=>t.id===id)).filter(Boolean); if(tr.length) st+='<span>На везната я слагаха:</span>'+tr.map(scalePip).join('');
  if(loc.k==='hand'){ const t=pcs.find(o=>o.id===loc.id); if(t) st+='<span>В ръцете на</span>'+scalePip(t)+'<span>'+esc(t.name)+'</span>'; }
  if(loc.k==='pan') st+='<span>На везната.</span>';
  const wait=id=>(sc.due||[]).some(d=>d.k==='put'&&d.tok===id);
  if(!IS_PLAYER){ if(i===scaleAnsIdx()) st+='<span style="color:var(--gold2)">★ вярната вещ (вижда се само тук)</span>';
    if(done){ }
    else if(loc.k==='home') b='<span class="muted" style="width:100%;font-size:12px">Дай я на:</span>'+pcs.map(t=>{ const o=scaleLimit(sc,t.id); return '<button class="btn sm" style="border-color:'+t.color+(o?';opacity:.45':'')+'"'+(o?' title="няма повече опити"':'')+' onclick="scaleTake('+i+',\''+t.id+'\')">'+esc(t.name)+'</button>'; }).join('');
    else if(loc.k==='hand'){ if(wait(loc.id)) st+='<span>Чака везната да се успокои.</span>'; b='<button class="btn go" onclick="scalePut(\''+loc.id+'\')">⚖ Сложи на везната</button><button class="btn" onclick="scaleBack(\''+loc.id+'\')">↩ Върни</button>'; } }
  else if(done){ }
  else if(!me) b='<span class="muted" style="width:100%;font-size:12px">Кой сте?</span>'+pcs.map(t=>'<button class="btn sm" style="border-color:'+t.color+'" onclick="scaleMe(\''+t.id+'\')">'+esc(t.name)+'</button>').join('');
  else if((S.preq||[]).some(q=>q.k&&/^sc[tpb]_/.test(q.k)&&q.tok===me)) st+='<span>Чака Водещия…</span>';
  else if(loc.k==='hand'&&loc.id===me){ if(wait(me)||scaleAsked()) st+='<span>Везната още се люлее…</span>'; else b='<button class="btn go" id="scalePutB" onclick="scaleAsk(\'put\')">⚖ Сложи на везната</button><button class="btn" id="scaleBackB" onclick="scaleAsk(\'back\')">Остави</button>'; }
  else if(loc.k==='home'&&scaleLimit(sc,me)) st+='<span class="sc-god" id="scaleSpent">Ръката вече е претеглена.</span>';
  else if(loc.k==='home') b='<button class="btn go" id="scaleTakeB" onclick="scaleAsk(\'take\','+i+')">Вземи</button>';
  return '<div class="sc-win"><button class="sc-x" onclick="scaleCardClose()" aria-label="Затвори">✕</button><button class="sc-nav l" onclick="scaleCardStep(-1)" aria-label="Предишна">‹</button><button class="sc-nav r" onclick="scaleCardStep(1)" aria-label="Следваща">›</button>'
    +'<canvas id="scaleCardCv" width="460" height="460"></canvas><div class="sc-name">'+esc(scaleName(i))+'</div><div class="sc-st">'+st+'</div><div class="sc-btns">'+b+'</div></div>'; }
function scaleCardSync(force){ const el=document.getElementById('scaleCard'); if(!el||scaleSel<0||!M||M.id!=='scale') return; const sc=scaleSee(); if(!sc) return;
  const sig=scaleSel+'|'+JSON.stringify(sc.held)+'|'+JSON.stringify(sc.tried[scaleSel]||0)+'|'+sc.on+'|'+sc.on2+'|'+sc.stage+'|'+sc.max+'|'+JSON.stringify(sc.tries)+'|'+JSON.stringify(sc.extra||0)+'|'+(sc.due||[]).filter(d=>d.k==='put').length+'|'+MEID+'|'+(S.preq||[]).length+'|'+scaleAnsIdx()+'|'+(scaleHas(scaleIm.items)?1:0)+(scaleSh('niche')?1:0)+(scaleAsked()?1:0);
  if(sig===scaleSig&&!force) return; scaleSig=sig; el.innerHTML=scaleCardHtml(scaleSel); el.classList.add('show');
  const cv2=document.getElementById('scaleCardCv'); if(cv2&&scaleHas(scaleIm.items)){ const x=cv2.getContext('2d'), i=scaleSel, loc=scaleLoc(sc,i), gone=IS_PLAYER&&loc.k==='hand'&&loc.id!==scaleMine();   // взета от друг: в картичката остава само сянката ѝ
    const ni=scaleSh('niche'), g=x.createRadialGradient(230,250,10,230,250,230); if(ni){ /* една и съща ниша за всички вещи */ x.save(); x.beginPath(); const q=26; x.moveTo(q,0); x.arcTo(460,0,460,460,q); x.arcTo(460,460,0,460,q); x.arcTo(0,460,0,0,q); x.arcTo(0,0,460,0,q); x.clip(); x.drawImage(ni.m[0],0,0,460,460); x.restore(); const w=360*(SCALE_WH[i]||[200])[0]/240; x.globalAlpha=gone?.3:.85; x.drawImage(SCALE_SHADE,230-w/2,400,w,42); x.globalAlpha=1; }
    else { g.addColorStop(0,'rgba(232,197,108,.16)'); g.addColorStop(1,'rgba(232,197,108,0)'); x.fillStyle=g; x.fillRect(0,0,460,460); x.fillStyle='rgba(0,0,0,.4)'; x.beginPath(); x.ellipse(230,424,150*(SCALE_WH[i]||[200])[0]/240,13,0,0,7); x.fill(); }
    x.imageSmoothingQuality='high'; x.globalAlpha=gone?.22:1; x.drawImage(scaleIm.items,(i%SCALE_COLS)*SCALE_CELL,Math.floor(i/SCALE_COLS)*SCALE_CELL,SCALE_CELL,SCALE_CELL,20,14,420,420); x.globalAlpha=1; } }

/* ---------- Панел на Водещия ---------- */
function scalePanel(){ const ms=MS(), sc=ms.scale; if(!sc) return ''; const c=scaleCfg(), p=c.pen, pcs=scalePcs(ms), E=s=>esc(String(s==null?'':s)), ai=scaleAnsIdx(), soil=E(scaleName(scaleIdx(SCALE_SOIL)));
  const stTxt=sc.stage>=2?'изходът е отворен':sc.stage===1?'вярната вещ е на везната — чака втората':'върви';
  let h='<div class="sc-cfg"><div class="card" style="border-color:#5a4320"><div class="zhead"><div class="ticon">⚖</div><div class="tname">Везната</div><span class="pill">'+stTxt+'</span></div>';
  h+='<p class="muted" style="margin:6px 0">Опити общо: <b>'+(sc.total||0)+'</b> · грешни: <b>'+(sc.wrong||0)+'</b> · камъни на блюдото: <b>'+(sc.stage>=1?0:sc.gems)+'</b></p>';
  h+='<div class="row"><button class="btn sm" id="scaleInv" onclick="scaleSay(\'invite\')">🗣 Покана</button><button class="btn sm" id="scaleRv" onclick="scaleAskReveal()">👁 Разкрий отговора</button><button class="btn sm" id="scaleBa" onclick="scaleAskBackAll()">↩ Върни всички вещи</button><button class="btn sm warn" id="scaleRs" onclick="scaleAskReset()">↺ Отначало</button></div>';
  h+='<p class="muted" style="margin:8px 0 0">Кликни вещ в залата, за да я дадеш на герой; после „Сложи на везната“ тук или върху вещта. Играчите правят същото от своя екран („Аз съм…“).</p></div>';
  // вярната вещ
  h+='<div class="card"><div class="zhead"><div class="ticon">★</div><div class="tname">Вярната вещ</div></div><div class="kv"><div>Вещ</div><div><select id="scaleAns" onchange="scaleSetAns(this.value)" style="max-width:200px">'+(ai<0?'<option value="" selected>…</option>':'')+SCALE_ITEMS.map((o,i)=>'<option value="'+o.id+'"'+(i===ai?' selected':'')+'>'+E(o.n)+'</option>').join('')+'</select></div>';
  h+='<div>Втора половина</div><div><button class="btn sm '+(c.dust?'on':'')+'" id="scaleDust" onclick="scaleSet(\'dust\',!scaleCfg().dust,1)">'+(c.dust?'включена':'изключена')+'</button></div></div>';
  h+='<p class="muted" style="margin:4px 0 0">Еднаква е на всички екрани на Водещия. Към играчите пътува само отпечатък, не името ѝ; на картата е с ★ само при теб. Втора половина: след вярната вещ изходът остава затворен, докато някой не я посипе с „'+soil+'“ — тогава блюдото олеква.</p></div>';
  // кой държи какво
  h+='<div class="card"><div class="zhead"><div class="ticon">🖐</div><div class="tname">Кой държи какво</div></div>';
  pcs.forEach(t=>{ const hi=sc.held[t.id], n=(sc.tries||{})[t.id]||0, lim=sc.max?sc.max+((sc.extra||{})[t.id]||0):0, out=scaleLimit(sc,t.id), wait=(sc.due||[]).some(d=>d.k==='put'&&d.tok===t.id);
    h+='<div class="tok"><div class="tokdot" style="background:'+t.color+'">'+E(t.ini)+'</div><div class="tokname">'+E(t.name)+' <span class="muted">· опити '+n+(lim?' от '+lim:'')+'</span>'+(out?' <span class="pill sc-out">няма опити</span>':'')+'<br><span style="font-weight:500">'+(hi!=null?'„'+E(scaleName(hi))+'“'+(wait?' <span class="muted">· чака везната</span>':''):'<span class="muted">—</span>')+'</span></div>'
    +(hi!=null?'<button class="btn sm ok" onclick="scalePut(\''+t.id+'\')">⚖ Сложи</button><button class="btn sm" title="Върни вещта на мястото ѝ" onclick="scaleBack(\''+t.id+'\')">↩</button>':'')
    +(sc.max?'<button class="btn sm" title="Още един опит само за '+E(t.name)+'" onclick="scaleMore(\''+t.id+'\')">+1 опит</button>':'')+'</div>'; });
  h+='<div class="kv" style="margin-top:8px"><div>Опити на герой</div><div><input type="number" min="0" max="20" value="'+(+sc.max||0)+'" onchange="scaleSetMax(this.value)" style="width:70px"> <span class="muted">0 = без ограничение</span></div></div></div>';
  // пробваните вещи
  const tried=Object.keys(sc.tried).filter(k=>(sc.tried[k]||[]).length);
  h+='<div class="card"><div class="zhead"><div class="ticon">✗</div><div class="tname">Пробвани вещи</div><span class="pill">'+tried.length+'</span></div>'+(tried.length?tried.map(k=>'<p style="margin:4px 0;font-size:12.5px">„'+E(scaleName(+k))+'“ — '+sc.tried[k].map(id=>{ const t=pcs.find(o=>o.id===id); return t?E(t.name):'?'; }).join(', ')+'</p>').join(''):'<p class="muted" style="margin:4px 0">Още нищо.</p>')+'</div>';
  // наказанието
  const md=[['none','нищо'],['text','само текст'],['save','хвърляне'],['grow','нарастваща цена']], AB=['Сила','Ловкост','Издръжливост','Интелект','Мъдрост','Харизма'];
  h+='<div class="card" style="border-color:#5a4320"><div class="zhead"><div class="ticon">⚠</div><div class="tname">Наказание за грешна вещ</div></div><div class="row">'+md.map(m=>'<button class="btn sm '+(p.mode===m[0]?'on':'')+'" onclick="scaleSet(\'pen.mode\',\''+m[0]+'\',1)">'+m[1]+'</button>').join('')+'</div>';
  if(p.mode==='save'||p.mode==='grow'){ h+='<div class="kv"><div>Характеристика</div><div><select onchange="scaleSet(\'pen.ab\',this.value)">'+AB.map(a=>'<option'+(a===p.ab?' selected':'')+'>'+a+'</option>').join('')+'</select></div>'
    +'<div>DC</div><div><input type="number" min="1" max="30" value="'+(+p.dc||14)+'" onchange="scaleSet(\'pen.dc\',Math.max(1,+this.value||14))" style="width:70px"></div>'
    +'<div>Зарове</div><div><input type="text" value="'+E(p.dice)+'" onchange="if(roll(this.value)){scaleSet(\'pen.dice\',this.value.replace(/\\s/g,\'\'))}else{toast(\'Формат: 2d6 или 3d8+2\');this.value=scaleCfg().pen.dice}" style="width:70px"> <input type="text" value="'+E(p.dt)+'" onchange="scaleSet(\'pen.dt\',this.value)" style="width:110px" placeholder="вид щета"></div>'
    +'<div>При успех</div><div><button class="btn sm '+(p.half?'on':'')+'" onclick="scaleSet(\'pen.half\',!scaleCfg().pen.half,1)">'+(p.half?'половин щета':'без щета')+'</button></div>'
    +'<div>Върху</div><div><button class="btn sm '+(p.who!=='all'?'on':'')+'" onclick="scaleSet(\'pen.who\',\'one\',1)">пробвалия</button> <button class="btn sm '+(p.who==='all'?'on':'')+'" onclick="scaleSet(\'pen.who\',\'all\',1)">всички</button></div>';
    if(p.mode==='grow') h+='<div>Всеки следващ</div><div>+<input type="number" min="0" max="5" value="'+(+p.stepDice||0)+'" onchange="scaleSet(\'pen.stepDice\',Math.max(0,+this.value||0))" style="width:52px"> зар · DC +<input type="number" min="0" max="5" value="'+(+p.stepDc||0)+'" onchange="scaleSet(\'pen.stepDc\',Math.max(0,+this.value||0))" style="width:52px"></div>';
    h+='</div>'; }
  if(p.mode!=='none') h+='<textarea rows="2" style="margin-top:6px" placeholder="'+(p.mode==='text'?'Текстът, който виждат всички':'Описание в прозореца за хвърлянето (само за теб)')+'" onchange="scaleSet(\'pen.text\',this.value)">'+E(p.text)+'</textarea>';
  h+='<div class="kv"><div>Камъни на грешка</div><div><input type="number" min="0" max="12" value="'+(+c.addGems||0)+'" onchange="scaleSet(\'addGems\',Math.max(0,Math.min(12,+this.value||0)))" style="width:70px"></div></div>';
  h+='<p class="muted" style="margin:4px 0 0">„Нарастваща цена“: при всяка следваща грешка (общо за групата) се добавят зарове и DC. Хвърлянето излиза в общия прозорец; играчите виждат изхода върху медальона на героя, без числа.</p></div>';
  // репликите
  const ln=[['invite','Покана'],['wrong','При грешка, когато добавяме камъни'],['wrong0','При грешка без нови камъни'],['win','При вярната вещ']].concat(c.dust?[['dustAsk','След вярната вещ (втора половина)'],['dustWrong','При грешка във втората половина'],['dustWin','При втората вещ']]:[]);
  h+='<div class="card"><div class="zhead"><div class="ticon">🗣</div><div class="tname">Репликите на Броренторм</div></div>';
  ln.forEach(l=>{ h+='<div style="display:flex;align-items:center;gap:6px;margin-top:8px"><span class="muted" style="flex:1;font-size:12px">'+l[1]+'</span>'+(l[0]==='wrong'?'<button class="btn sm '+(c.txt.sayWrong?'on':'')+'" onclick="scaleSet(\'txt.sayWrong\',!scaleCfg().txt.sayWrong,1)">'+(c.txt.sayWrong?'казва я сам':'мълчи')+'</button>':'')+'<button class="btn sm" onclick="scaleSay(\''+l[0]+'\')">🗣</button></div><textarea rows="2" id="scaleTx_'+l[0]+'" onchange="scaleSet(\'txt.'+l[0]+'\',this.value)">'+E(c.txt[l[0]])+'</textarea>'; });
  h+='<p class="muted" style="margin:6px 0 0">Говори само в първо лице множествено число („ние“) и никога не казва „ти“. Репликите са общи за всички екрани на Водещия.</p></div></div>';
  return h; }

/* ---------- Регистриране ---------- */
registerMap({
  id:'scale', kind:'scene', order:50,      // не е 'battle': без кино-камера и без общата светлина на бойните карти
  tab:'Везната',
  title:'Везната', kicker:'Карта II · Залата на везната', sub:'Тук никой не дъвче.<br>Тук се мери.',
  img:'assets/scale_hall.jpg', video:null, vfit:'cover',
  W:1024, H:1536, gridPx:64, grid:false,
  lights:[], covers:[], eyes:null, glow:null,
  start:i=>[-.6-(i%4)*.1,-.4-Math.floor(i/4)*.1],          // героите не стоят в картината — представят ги медальоните долу
  zones:[{id:'sc1',n:1,name:'Залата на везната',poly:[[0,0],[1,0],[1,1],[0,1]],
    read:'Тук е сухо, топло и тихо. Същият камък като отвън, огън в каменни купи, светлина от пукнатина високо горе. В светлината стои той — какъвто го помните, само че през него се вижда стената. В ръката му виси везна. На едното ѝ блюдо лежи шепа скъпоценни камъни; другото е празно. А наоколо, по стъпалата и по масата пред вас, са натрупани вещи — тежки и леки, скъпи и никакви, сякаш всеки, минал оттук, е оставил по нещо.',
    dm:'<b>Притчата за окото.</b> Каквото и да сложат, блюдото с камъните остава долу и богът добавя още. Единственото, което натежава, е <b>окото</b> — човешкото око никога не се насища, затова тежи повече от всяко богатство. Не подсказвай: уликата е в самата везна — камъните, които растат след всяка грешка.<br>Всеки герой взима по една вещ и я слага на везната. Грешната вещ се връща на мястото си и остава белязана с цвета на героя. Вярната вещ, наказанията и репликите се настройват в „Капани“ и са еднакви на всички твои екрани. По избор — втората половина: шепа пръст върху окото го прави леко („само гробът насища окото“).'}],
  traps:[],
  hooks:{
    fresh:scaleFresh,
    enter(){ scaleDom(); scaleLook(); document.body.classList.add('scale-on'); scaleSeq=scaleWas=null; scaleInit=false; scaleLast=0; scaleHov=-1; scaleSel=-1; scaleSig=''; for(const k in scaleDisp) delete scaleDisp[k]; for(const k in scaleHit) delete scaleHit[k];
      scaleVts=S&&S.voice?S.voice.ts:0; clearInterval(scaleIv); scaleIv=setInterval(scaleTick,500);      // часовникът върви и когато разделът е на заден план и не се рисува
      /* който влиза, докато везната претегля (презаредена страница), гледа сцената отначало, а не готовата присъда */
      const f=IS_PLAYER&&(S.fx||[]).filter(f=>f.type==='scale_put').pop(), t=f?Date.now()-f.id:-1; if(t>=0&&t<SCALE_T.snap&&f.o.n===MS().scale.total) PFX.scale_put(f.x,f.y,f.o);
      if(!IS_PLAYER){ scaleAnsLoad(); try{ localStorage.removeItem('br_scale_cfg'); }catch(e){} } },      // старото място на настройките (само в браузъра на един екран) вече не се ползва
    leave(){ document.body.classList.remove('scale-on'); clearInterval(scaleIv); scaleIv=null; scaleCardClose(); scaleSeq=null; const m=document.getElementById('scaleMsg'); if(m) m.classList.remove('show'); },
    grid(){ return true; },
    drawGround:scaleDrawGround, drawUnder:scaleDrawUnder, drawOver:scaleDrawOver,
    panel:scalePanel,
    hover:scaleHover, click:scaleClick,
    playerAct(d){ if(d&&d.k&&/^sc[tpb]_/.test(d.k)) scaleAct(d); },
    reqLabel:scaleReqLabel,
    reqDenied(q){ return 'Водещият спира ръката ви.'; }
  },
  pend:SCALE_PEND
});
