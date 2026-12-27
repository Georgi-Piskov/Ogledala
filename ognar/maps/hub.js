/* ============================================================
   Залата на Огнар · Хъб — план отгоре на целия комплекс (16:9).
   Договорът с ядрото е в brorentorm-pages/LEVEL-API.md (версия 1.5, „Храмове“). Имената тук започват с hub / HUB_,
   освен двете таблици от брифа — AREAS и GAMES, — които четат и другите нива на храма.

   Какво има:
   · AREAS — 17-те места (9 вътре, 8 вън), очертани по общата карта. Всяко е област на хъба; място с готова карта (map:'<id на ниво>') се отваря с клик.
   · GAMES — празна. Тук по-късно влизат игрите на Георги, по една на място (виж бележката при таблицата).
   · „Партито е тук“ — едно място от AREAS; мести го Водещият (бутон в „Сцена“ или Alt + клик върху областта).
   · Ден и вечер — едно състояние за целия храм; четат го и другите нива (hubNight(), hubDnTick()).
   · Таблица на съревнованията — празна; Водещият я включва и изключва за двата екрана.
   В общото състояние (S.maps.hub.og) е само промененото: {at, night, sb:{on,rows}} и хората на храма {np, cr, notes} (виж maps/ognar_common.js).
   Горе в лентата стоят само Комплексът и мястото, в което сте — останалите места се отварят от картата, от „Сцена“ и от „Врати“.
   На екрана за играчите няма имена на места, няма очертания и няма числа: виждат картата и знака на партито.
   Видът е рисуван (листове ohub_fx_*.webp и общите fx_*.webp) — виж „Рисуване“ долу; старото чертане стои там като резерва.
   ============================================================ */

/* ---------- Местата. poly и at се пишат в пиксели на картината assets/hub_map.jpg (1536 × 1024) и веднага долу се превръщат в части (0–1).
   Мерено е по общата карта от ChatGPT (assets/src/complex_gpt_src.jpg); проверява се с налагане: python assets/src/ognar_paint.py → assets/src/over_hub.jpg ----------
   where: 'in' (помещение) / 'out' (двор).   what: едно изречение за Водещия.
   form:  формата на мястото като терен за съревнование (раздел 4.4 на брифа) или null.
   map:   id на нивото с картата на мястото или null (още няма карта).
   grid, npcs: за картата на мястото, когато я има (грид; id-та на именуваните, които са там).
   game:  гнездото за игра — id от GAMES или null. Засега навсякъде null. */
const HUB_W=1536, HUB_H=1024;
const AREAS={
  hall:   {n:1, name:'Голямата зала', where:'in', what:'Дълго огнище, дълги маси, високото място, много врати; сърцето на комплекса.', form:'дълга маса вътре', map:'hall', grid:{cols:45,rows:15,ft:5}, npcs:[], game:null, at:[455,445], poly:[[362,330],[1283,330],[1283,560],[362,560]]},
  kitchen:{n:2, name:'Кухните и опушвалнята', where:'in', what:'Огньове, ями за печене, кошове.', form:null, map:null, grid:null, npcs:[], game:null, at:[490,292], poly:[[375,172],[600,172],[600,328],[375,328]]},
  mead:   {n:3, name:'Медоварната и избата', where:'in', what:'Каци, делви, стълба надолу.', form:null, map:null, grid:null, npcs:[], game:null, at:[700,292], poly:[[600,172],[795,172],[795,328],[600,328]]},
  armory: {n:4, name:'Оръжейната', where:'in', what:'Каменни и обсидианови оръжия, щитове, работилница.', form:null, map:null, grid:null, npcs:[], game:null, at:[878,292], poly:[[795,172],[962,172],[962,328],[795,328]]},
  sleep:  {n:5, name:'Дългите спални', where:'in', what:'Семейни нарове, завеси, сандъци.', form:null, map:null, grid:null, npcs:[], game:null, at:[1100,292], poly:[[962,172],[1242,172],[1242,328],[962,328]]},
  kids:   {n:6, name:'Залата на децата', where:'in', what:'Място за игра и учене; тук се вижда, че Огнар е и бог на семейството.', form:null, map:null, grid:null, npcs:[], game:null, at:[500,692], poly:[[378,565],[622,565],[622,718],[378,718]]},
  names:  {n:7, name:'Стената на имената', where:'in', what:'Имена и белези на тези, които са седели на масите.', form:null, map:null, grid:null, npcs:[], game:null, at:[800,700], poly:[[622,565],[985,565],[985,718],[622,718]]},
  bath:   {n:8, name:'Парната баня', where:'in', what:'Камъни, пара, каца със студена вода.', form:'тясно помещение с прегради', map:null, grid:null, npcs:[], game:null, at:[1130,692], poly:[[985,565],[1272,565],[1272,718],[985,718]]},
  hearth: {n:9, name:'Огнището на Огнар', where:'in', what:'Вътрешното светилище с огън, който не се гаси.', form:null, map:null, grid:null, npcs:[], game:null, at:[1390,522], poly:[[1500,442],[1485,497],[1445,537],[1390,552],[1335,537],[1295,497],[1280,442],[1295,387],[1335,347],[1390,332],[1445,347],[1485,387]]},
  gate:   {n:10, name:'Портата и мостът', where:'out', what:'Входът към комплекса: мост над пропастта и порта с две стражници.', form:null, map:null, grid:null, npcs:[], game:null, at:[205,455], poly:[[0,410],[145,410],[145,285],[268,285],[268,612],[145,612],[145,500],[0,500]]},
  yard:   {n:11, name:'Големият двор', where:'out', what:'Открито място пред залата, където се събират всички.', form:'широко открито поле', map:null, grid:null, npcs:[], game:null, at:[320,470], poly:[[270,290],[372,290],[372,720],[270,720]]},
  ring:   {n:12, name:'Кръгът', where:'out', what:'Утъпкан кръг, ограден с камъни.', form:'кръг', map:null, grid:null, npcs:[], game:null, at:[265,792], poly:[[373,778],[359,832],[319,872],[265,886],[211,872],[171,832],[157,778],[171,724],[211,684],[265,670],[319,684],[359,724]]},
  field:  {n:13, name:'Дългото поле', where:'out', what:'Дълга права ивица.', form:'дълга права', map:null, grid:null, npcs:[], game:null, at:[795,862], poly:[[412,765],[1178,765],[1178,905],[412,905]]},
  cliff:  {n:14, name:'Скалата', where:'out', what:'Отвесна скална стена над комплекса, откъм север.', form:'отвесна стена', map:null, grid:null, npcs:[], game:null, at:[1090,78], poly:[[790,0],[1240,0],[1240,168],[985,168],[985,110],[790,62]]},
  water:  {n:15, name:'Водата', where:'out', what:'Фиордът под платото, с дървен пристан.', form:'вода', map:null, grid:null, npcs:[], game:null, at:[1370,845], poly:[[1238,785],[1505,785],[1536,700],[1536,1024],[1300,1024],[1238,905]]},
  pens:   {n:16, name:'Кошарите', where:'out', what:'Кози и други животни.', form:'вкопана площадка', map:null, grid:null, npcs:[], game:null, at:[300,125], poly:[[205,68],[460,68],[460,150],[335,160],[335,235],[265,235],[265,190],[205,190]]},
  mound:  {n:17, name:'Могилата', where:'out', what:'Каменен кораб или гробна могила над комплекса.', form:null, map:null, grid:null, npcs:[], game:null, at:[1400,100], poly:[[1250,60],[1300,40],[1420,35],[1510,60],[1520,130],[1420,150],[1290,150],[1240,120]]}
};
const HUB_IDS=Object.keys(AREAS);
HUB_IDS.forEach(id=>{ const a=AREAS[id]; a.at=[a.at[0]/HUB_W,a.at[1]/HUB_H]; a.poly=a.poly.map(p=>[p[0]/HUB_W,p[1]/HUB_H]); });
/* огньовете, които остават да светят вечер: [x, y, радиус] в пиксели на картината */
const HUB_FIRES=[[520,456,58],[640,456,58],[760,456,58],[880,456,58],[1000,456,58],[1390,440,92],[405,215,40],[500,265,44],[180,355,30],[180,525,30],[1140,380,26],[1140,512,26],[680,660,18],[755,660,18],[835,660,18],[935,660,18],[1105,630,24]];

/* ---------- Игрите. Засега няма нито една: правилата ги измисля Георги.
   Когато дойде игра, тук влиза един запис с ключ id-то на мястото, а в AREAS[място].game се пише същият ключ.
   Нищо друго в хъба не се пипа. Формата на записа (от брифа, раздел 4.4):
     GAMES.ring={ name:'…',
       setup(S){ … },        // какво се слага на картата на мястото
       panel(S){ … },        // HTML за Водещия (излиза в картата на мястото в „Сцена“)
       playerView(S){ … },   // какво виждат играчите
       score(S){ … } };      // ред за общата таблица: {t:'кой срещу кого', r:'изход'}
   ---------- */
const GAMES={};
function hubGame(id){ const a=AREAS[id]; return (a&&a.game&&GAMES[a.game])||null; }

/* ---------- Състояние ---------- */
const HUB_OG0=()=>({at:'gate',night:0,sb:{on:0,rows:[]},np:{},cr:{},notes:{}});
function hubFresh(ms){ if(!ms.og||typeof ms.og!=='object') ms.og=HUB_OG0(); const o=ms.og; if(!AREAS[o.at]) o.at='gate'; o.night=o.night?1:0;
  if(!o.sb||typeof o.sb!=='object') o.sb={on:0,rows:[]}; if(!Array.isArray(o.sb.rows)) o.sb.rows=[]; o.sb.on=o.sb.on?1:0;
  /* хората на храма (maps/ognar_common.js): показани, представили се, преместени, скрита тълпа, бележки */
  if(!o.np||typeof o.np!=='object') o.np={}; if(!o.cr||typeof o.cr!=='object') o.cr={}; if(!o.notes||typeof o.notes!=='object') o.notes={}; }
/* състоянието на храма се чете и от другите нива (залата): винаги от картата hub */
function hubOg(){ const ms=S&&S.maps&&S.maps.hub; if(!ms) return HUB_OG0(); if(!ms.og) hubFresh(ms); return ms.og; }
function hubNight(){ return !!hubOg().night; }
/* плавният преход ден ↔ вечер е местен за всеки екран (по часовник, не по кадри): 0 = ден, 1 = вечер */
let hubDnK=null, hubDnT=0;
function hubDnTick(){ const tg=hubNight()?1:0, t=performance.now(); if(hubDnK==null){ hubDnK=tg; hubDnT=t; return hubDnK; } const dt=Math.min(400,t-hubDnT); hubDnT=t;
  if(dt>0&&hubDnK!==tg){ hubDnK+=(tg-hubDnK)*(1-Math.exp(-dt/450)); if(Math.abs(tg-hubDnK)<.004) hubDnK=tg; } return hubDnK; }

/* ---------- Действия на Водещия ---------- */
let hubSel=null, hubHov=null, hubPin=null, hubNames=true;
function hubRefresh(){ if(IS_PLAYER) return; buildTraps(); if(M&&M.id==='hub') buildScene(); }
function hubSetAt(id){ if(IS_PLAYER||!AREAS[id]) return; const o=hubOg(); if(o.at===id) return; o.at=id; log(`📍 Партито е при „${esc(AREAS[id].name)}“.`); save(true); hubRefresh(); }
function hubSetNight(v){ if(IS_PLAYER) return; const o=hubOg(); v=v?1:0; if(o.night===v) return; o.night=v; log(v?'☾ Вечер: всички са на масите.':'☀ Ден: дворовете са пълни, залата е полупразна.'); save(true); hubRefresh(); }
function hubPick(id){ if(IS_PLAYER) return; hubSel=(hubSel===id)?null:id; if(M&&M.id==='hub'&&hubSel){ MS().zoneActive=hubSel; } hubRefresh(); }
function hubOpen(id){ if(IS_PLAYER) return; const a=AREAS[id]; if(!a||!a.map||!MAPS[a.map]) return; hubSetAt(id); goMap(a.map); }
/* таблицата на съревнованията: празна, докато Водещият не впише ред */
function hubSbToggle(){ if(IS_PLAYER) return; const sb=hubOg().sb; sb.on=sb.on?0:1; save(true); hubRefresh(); hubBoardSync(true); }
function hubSbAdd(){ if(IS_PLAYER) return; const sb=hubOg().sb; if(sb.rows.length>=24){ toast('Таблицата е пълна.'); return; } sb.rows.push({a:hubSel&&AREAS[hubSel].form?hubSel:'',t:'',r:''}); save(true); hubRefresh(); hubBoardSync(true); }
function hubSbSet(i,k,v){ if(IS_PLAYER) return; const r=hubOg().sb.rows[i]; if(!r||!['a','t','r'].includes(k)) return; r[k]=String(v==null?'':v).slice(0,k==='a'?12:80); save(true); hubBoardSync(true); }
function hubSbDel(i){ if(IS_PLAYER) return; const rows=hubOg().sb.rows; if(!rows[i]) return; askConfirm({icon:'✕',title:'Махаш реда от таблицата?',text:'„↶ Назад“ го връща.',yes:'✕ Махни',onYes:()=>{ hubOg().sb.rows.splice(i,1); save(true); hubRefresh(); hubBoardSync(true); }}); }

/* ---------- Таблицата на двата екрана (DOM, над картата; показва се във всяко ниво на храма) ---------- */
let hubBoardSig='';
function hubCss(){ if(document.getElementById('hubCss')) return; const st=document.createElement('style'); st.id='hubCss';
  st.textContent=`#hubBoard{position:absolute;left:14px;top:calc(var(--tbh,52px) + 12px);z-index:6;max-width:min(430px,60vw);max-height:60vh;overflow:auto;display:none;pointer-events:none;
    background:rgba(14,12,10,.86);border:1px solid rgba(232,197,108,.55);border-radius:12px;padding:10px 14px 12px;box-shadow:0 14px 40px rgba(0,0,0,.55);color:#e9e2d0;font:13px/1.35 Manrope,system-ui,sans-serif}
  #hubBoard.show{display:block}#hubBoard h3{margin:0 0 6px;font:700 15px 'Cormorant Garamond',serif;letter-spacing:.08em;text-transform:uppercase;color:#e8c56c}
  #hubBoard table{border-collapse:collapse;width:100%}#hubBoard td{padding:4px 10px 4px 0;border-top:1px solid rgba(255,255,255,.08);vertical-align:top}
  #hubBoard td.pl{color:#b9b09a;white-space:nowrap}#hubBoard td.rs{color:#f3d27a;font-weight:700;text-align:right;padding-right:0}
  .hubArea{display:flex;align-items:center;gap:6px;padding:5px 0;border-bottom:1px solid #1c212b;font-size:12.5px}.hubArea b{flex:1;font-weight:600;cursor:pointer}.hubArea.here b{color:var(--gold2)}
  #mapSwitch button:not(.on):not(:first-child){display:none}
  .hubSbRow{display:grid;grid-template-columns:96px 1fr 74px 26px;gap:4px;margin:4px 0}.hubSbRow input,.hubSbRow select{min-width:0;width:100%;font-size:12px}`;
  document.head.appendChild(st); }
function hubBoardSync(force){ if(typeof FRAME==='number'&&FRAME%20&&!force) return; let el=document.getElementById('hubBoard'); const sb=hubOg().sb; let sig; try{ sig=JSON.stringify(sb); }catch(e){ sig=''; }
  if(!el){ hubCss(); el=document.createElement('div'); el.id='hubBoard'; (document.getElementById('app')||document.body).appendChild(el); hubBoardSig=''; }
  if(sig===hubBoardSig) return; hubBoardSig=sig; el.classList.toggle('show',!!sb.on); if(!sb.on){ el.innerHTML=''; return; }
  el.innerHTML=`<h3>Съревнования</h3><table>${sb.rows.filter(r=>r&&(r.t||r.r||r.a)).map(r=>`<tr><td class="pl">${esc(AREAS[r.a]?AREAS[r.a].name:'')}</td><td>${esc(r.t||'')}</td><td class="rs">${esc(r.r||'')}</td></tr>`).join('')}</table>`; }

/* ---------- Геометрия ---------- */
function hubAreaAt(x,y){ for(let i=HUB_IDS.length-1;i>=0;i--){ const a=AREAS[HUB_IDS[i]]; if(inPoly(x,y,a.poly)) return HUB_IDS[i]; } return null; }
function hubPath(poly){ ctx.beginPath(); poly.forEach((p,i)=>i?ctx.lineTo(p[0]*W,p[1]*H):ctx.moveTo(p[0]*W,p[1]*H)); ctx.closePath(); }

/* ---------- Рисуване ----------
   Рисуваният вид идва от листове през товарача на храма (maps/ognar_common.js: ogFxAdd, ogFxGet, ogSh, ogTint, ogCv, ogFxDef, ogRowFrame, ogFlame):
     ohub_fx_mark — стълбът с рогата и глинената купа (знакът на партито);  ohub_fx_cord — шнур с костени мъниста (очертанията при Водещия);
     fx_flame — живият огън;  fx_ring — пръстените мъгла около знака.
   Докато лист го няма, неговата част се рисува по стария начин (функциите с 0 накрая); закъснял лист минава на новия вид сам.
   Състоянието е същото: всичко тук е само вид и нищо не се праща. Този файл се зарежда преди ognar_common.js, затова товарачът се вика чак при рисуване. */
const HUB_FXN=['flame','ring','mark','cord'], HUB_OWN={mark:[1,1],cord:[1,2]}, HUB_FXS={};
/* живите огньове върху нарисуваните: [x0,y0,x1,y1,брой,височина,сила] в пиксели на картината; всяка редица се изпича веднъж (36 кадъра) */
const HUB_ROWS=[[540,464,1012,464,9,31,1.5],[1373,453,1408,453,3,46,1.5],[405,219,405,219,1,15,1.4],[500,269,500,269,1,17,1.4],[180,359,180,359,1,19,1.5],[180,529,180,529,1,19,1.5],[1140,384,1140,384,1,17,1.5],[1140,516,1140,516,1,17,1.5],[680,663,680,663,1,9,1.4],[755,663,755,663,1,9,1.4],[835,663,835,663,1,9,1.4],[935,663,935,663,1,9,1.4]];
let hubFxF=null, hubFxNv=null, hubFxL=null, hubFxLean=0, hubFxN=0, hubFxOn=false, hubFxAll=false; const hubFxHi={};
function hubFxReset(){ hubFxLean=0; hubFxN=0; }
function hubFxOk(){ return typeof ogSh==='function'&&typeof ogFxGet==='function'; }
/* Листовете на общата карта. Двата нейни (mark, cord) се теглят с товарача на храма, но се пазят тук, в HUB_FXS — така готовността на
   листовете в местата (ogFxReady) не зависи от общата карта. Общите (flame, ring) стоят в таблицата на храма, както ги ползват и местата.
   Първо идва подложката, после листовете, по два наведнъж. Искат се чак когато общата карта наистина е на екрана: общото състояние сочи
   нея, при играч то вече е дошло, и са минали двайсет кадъра — за да не се тегли нищо, ако играта вече е в някое от местата. */
function hubFxE(n){ return HUB_OWN[n]?HUB_FXS[n]:OG_FXS[n]; }
function hubSh(n){ if(ogFxOff) return null; const e=hubFxE(n); return e&&e.ok?e:null; }
function hubFxLoad(){ if(hubFxAll||!hubFxOk()) return; if(!hubFxOn){ if(!S||S.view!=='hub'||(IS_PLAYER&&!(S.rev>0&&typeof PG!=='undefined'&&PG.got))){ hubFxN=0; return; } if(++hubFxN<20) return; hubFxOn=true; }
  const b=getImg('hub'); if(!b||!b.complete||!b.naturalWidth) return;
  for(let n;ogFxQ<2&&(n=HUB_FXN.find(n=>!hubFxE(n)));){ if(!HUB_OWN[n]){ ogFxGet(n); continue; }
    ogFxAdd(n,HUB_OWN[n][0],HUB_OWN[n][1],'ohub_fx_'); ogFxGet(n); HUB_FXS[n]=OG_FXS[n]; delete OG_FXS[n]; delete OG_FXD[n]; }
  hubFxAll=HUB_FXN.every(n=>{ const e=hubFxE(n); return e&&e.ok; }); }   /* всичко е дошло: повече не се гледа */
function hubFxReady(){ return hubFxOk()&&HUB_FXN.every(n=>hubSh(n)); }
function hubFxTint(e,col){ let q=e.t[col]; if(!q){ const c=ogCv(e.im.width,e.im.height), g=c.getContext('2d'); g.drawImage(e.im,0,0); g.globalCompositeOperation='multiply'; g.fillStyle=`rgb(${col})`; g.fillRect(0,0,c.width,c.height); g.globalCompositeOperation='destination-in'; g.drawImage(e.im,0,0); q=e.t[col]={ok:1,im:c,w:e.w,h:e.h,c:e.c,m:[]}; } return q; }

function hubDraw(now){ const o=hubOg(); const k=hubDnTick(); const u=1/cam.s; hubBoardSync(); hubFxLoad();
  /* вечер: картината притъмнява, огньовете остават */
  if(!hubFxNight(now,k)) hubNight0(now,k);
  /* Водещ: очертания и имена на местата. При играчите няма нито едното. */
  if(!IS_PLAYER){ if(!hubFxAreas(o)) hubAreas0(o,u); hubNames0(u); }
  /* „Партито е тук“ — това е единственото, което хъбът показва на играчите */
  const A=AREAS[o.at]||AREAS.gate; const tx=A.at[0]*W, ty=A.at[1]*H; if(!hubPin) hubPin=[tx,ty]; hubPin[0]+=(tx-hubPin[0])*.07; hubPin[1]+=(ty-hubPin[1])*.07;
  if(!hubFxMark(now,hubPin[0],hubPin[1],u,tx)) hubMark0(now,hubPin[0],hubPin[1],u); }

/* --- вечерта: тъмното е изпечено веднъж и около огньовете е пробито, там картината остава топла и светла; пламъците са живи и денем --- */
function hubFxVeil(){ const q=.5, c=ogCv(W*q,H*q), g=c.getContext('2d'); g.fillStyle='rgba(6,9,26,.6)'; g.fillRect(0,0,c.width,c.height);
  const pool=(col0,col1,kr)=>HUB_FIRES.forEach(f=>{ const r=f[2]*kr*q, x=f[0]*q, y=f[1]*q, gr=g.createRadialGradient(x,y,0,x,y,r); gr.addColorStop(0,col0); gr.addColorStop(.4,col1); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(x-r,y-r,2*r,2*r); });
  g.globalCompositeOperation='destination-out'; pool('rgba(0,0,0,.78)','rgba(0,0,0,.42)',2.5);
  g.globalCompositeOperation='source-over'; pool('rgba(255,150,64,.13)','rgba(255,120,40,.06)',1.7); return c; }
function hubFxNight(now,k){ const fl=hubFxOk()&&ogSh('flame'); if(!fl) return false;
  if(k>.01){ if(!hubFxNv) hubFxNv=hubFxVeil(); ctx.globalAlpha=k; ctx.drawImage(hubFxNv,0,0,W,H); ctx.globalAlpha=1; }
  if(!hubFxF) hubFxF=ogFxDef({rows:HUB_ROWS},0x0b5e).rows;
  const al=.55+.45*k, q=cam.s*DPR; ctx.save(); ctx.globalCompositeOperation='lighter';
  if(k>.01) for(let i=0;i<HUB_FIRES.length;i++){ const f=HUB_FIRES[i]; if(f[2]*q<12||fxOff(f[0],f[1],f[2])) continue; blit(SPR.fire,f[0],f[1],f[2]*.85,.3*k*(.8+.14*Math.sin(now/170+i*2.1)+.06*Math.sin(now/47+i))); }
  for(let i=0;i<hubFxF.length;i++){ const G=hubFxF[i]; if(HUB_ROWS[i][5]*q<6.5||fxOff(G.x0+G.w/2,G.y0+G.h/2,(G.w+G.h)/2)) continue;   /* пламък под шест-седем точки на екрана не се различава: на телефон с цялата карта остават огнищата и факлите на портата */
    const t=now/82+i*11.3, kk=Math.floor(t), v=t-kk; ctx.globalAlpha=al*(1-v); ctx.drawImage(ogRowFrame(G,fl,kk%36),G.x0,G.y0,G.w,G.h); ctx.globalAlpha=al*v; ctx.drawImage(ogRowFrame(G,fl,(kk+1)%36),G.x0,G.y0,G.w,G.h); }
  ctx.restore(); ctx.globalAlpha=1; return true; }
function hubNight0(now,k){ if(k>.01){ ctx.save(); ctx.fillStyle=`rgba(6,9,26,${.58*k})`; ctx.fillRect(0,0,W,H); ctx.globalCompositeOperation='lighter';
    HUB_FIRES.forEach((f,i)=>{ const fl=.8+.14*Math.sin(now/170+i*2.1)+.06*Math.sin(now/47+i); blit(SPR.fire,f[0],f[1],f[2]*1.7,.62*k*fl); }); ctx.restore(); } }

/* --- очертанията при Водещия: шнур с костени мъниста по ръба на всяко място. Всички се изпичат в един слой (един drawImage на кадър);
       слоят се пече наново само при смяна на мащаба, на мястото на партито или на готовите карти. Посоченото и избраното място са отделни малки платна:
       по-дебел шнур, а самата картина вътре просветва. --- */
function hubFxZq(){ return Math.pow(2,Math.round(Math.log2(Math.max(.05,cam.s))*3)/3); }
/* шнур по многоъгълник P (в точки на платното g); th — дебелина, row — 0 с мъниста / 1 гол, dash — на парчета */
function hubFxCord(g,e,P,th,row,dash,al){ const per=th*2.1, tw=Math.max(4,Math.round(per*2)), tile=ogCv(tw,Math.max(2,Math.round(th))), tg=tile.getContext('2d'); tg.imageSmoothingQuality='high'; tg.drawImage(e.im,0,row*e.h,e.w,e.h,0,0,tile.width,tile.height);
  g.globalAlpha=al; for(let i=0;i<P.length;i++){ const p=P[i], r=P[(i+1)%P.length], L=Math.hypot(r[0]-p[0],r[1]-p[1]); if(L<.5) continue; const n=Math.max(1,Math.round(L/per)), pl=L/n, c=(r[0]-p[0])/L, s=(r[1]-p[1])/L;
    g.setTransform(c,s,-s,c,p[0],p[1]); for(let j=0;j<n;j++){ if(dash&&j%2) continue; g.drawImage(tile,(j%2)*tw/2,0,tw/2,tile.height,j*pl,-th/2,pl+.4,th); } }
  g.setTransform(1,0,0,1,0,0);
  if(!row){ const bw=th*.62; for(let i=0;i<P.length;i++) g.drawImage(tile,tw*.25-tw*.085,0,tw*.17,tile.height,P[i][0]-bw/2,P[i][1]-th*.6,bw,th*1.2); }   /* на всеки ъгъл — мънисто */
  g.globalAlpha=1; }
function hubFxShadow(g,t,th){ g.shadowColor='rgba(8,5,2,.9)'; g.shadowBlur=Math.max(1.5,th*.55); g.shadowOffsetY=th*.14; g.drawImage(t,0,0); g.shadowColor='rgba(0,0,0,0)'; g.shadowBlur=0; g.shadowOffsetY=0; }
function hubFxBake(e,o,zq,key){ const sc=Math.max(.4,Math.min(vw<700?1:1.5,zq*DPR)), t=ogCv(W*sc,H*sc), g=t.getContext('2d'), warm=hubFxTint(e,'255,196,120'), k=sc/zq; g.imageSmoothingQuality='high';
  const one=id=>{ const a=AREAS[id], here=o.at===id, ready=!!(a.map&&MAPS[a.map]); hubFxCord(g,here&&warm?warm:e,a.poly.map(p=>[p[0]*W*sc,p[1]*H*sc]),(here?5:ready?4.2:3.2)*k,ready?0:1,!ready,here?1:ready?.86:.62); };
  HUB_IDS.forEach(id=>{ if(o.at!==id) one(id); }); if(AREAS[o.at]) one(o.at);
  const c=ogCv(t.width,t.height); hubFxShadow(c.getContext('2d'),t,4.2*k); return {c,key}; }
/* посочено (hov) или избрано (sel) място: платно колкото мястото — картината му (за просветване) и дебелият шнур */
function hubFxHigh(e,id,zq,sel){ const key=id+'|'+zq+'|'+(sel?1:0); let h=hubFxHi[key]; if(h) return h; const a=AREAS[id], b=polyBounds(a.poly), sc=Math.max(.4,Math.min(1.5,zq*DPR)), th=(sel?7:5.6)*sc/zq, pad=th*2+4;
  const x0=b.x0*W-pad/sc, y0=b.y0*H-pad/sc, w=b.w*W+2*pad/sc, hh=b.h*H+2*pad/sc, P=a.poly.map(p=>[(p[0]*W-x0)*sc,(p[1]*H-y0)*sc]);
  const t=ogCv(w*sc,hh*sc), g=t.getContext('2d'); g.imageSmoothingQuality='high'; hubFxCord(g,e,P,th,0,false,1); const c=ogCv(t.width,t.height); hubFxShadow(c.getContext('2d'),t,th);
  let lit=null; const im=getImg('hub'); if(im&&im.complete&&im.naturalWidth){ const q=Math.min(sc,.75); lit=ogCv(w*q,hh*q); const lg=lit.getContext('2d'); lg.drawImage(im,x0*im.naturalWidth/W,y0*im.naturalHeight/H,w*im.naturalWidth/W,hh*im.naturalHeight/H,0,0,lit.width,lit.height);
    lg.globalCompositeOperation='destination-in'; lg.beginPath(); a.poly.forEach((p,i)=>{ const X=(p[0]*W-x0)*q, Y=(p[1]*H-y0)*q; i?lg.lineTo(X,Y):lg.moveTo(X,Y); }); lg.closePath(); lg.fill(); }
  const ks=Object.keys(hubFxHi); if(ks.length>40) ks.forEach(k=>delete hubFxHi[k]);
  return hubFxHi[key]={c,lit,x:x0,y:y0,w,h:hh}; }
function hubFxAreas(o){ const e=hubFxOk()&&hubSh('cord'); if(!e) return false; const zq=hubFxZq(); let key=zq+'|'+DPR+'|'+(vw<700?1:0)+'|'+o.at+'|'; for(let i=0;i<HUB_IDS.length;i++){ const a=AREAS[HUB_IDS[i]]; key+=a.map&&MAPS[a.map]?1:0; }
  if(!hubFxL||hubFxL.key!==key) hubFxL=hubFxBake(e,o,zq,key);
  ctx.drawImage(hubFxL.c,0,0,W,H);
  for(let j=0;j<2;j++){ const id=j?hubSel:hubHov; if(!id||!AREAS[id]||(!j&&id===hubSel)) continue; const h=hubFxHigh(e,id,zq,j);
    if(h.lit){ ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=j?.24:.15; ctx.drawImage(h.lit,h.x,h.y,h.w,h.h); ctx.globalCompositeOperation='source-over'; ctx.globalAlpha=1; }
    ctx.drawImage(h.c,h.x,h.y,h.w,h.h); }
  return true; }
function hubAreas0(o,u){ ctx.save(); ctx.lineJoin='round';
  HUB_IDS.forEach(id=>{ const a=AREAS[id]; const here=o.at===id, sel=hubSel===id, hov=hubHov===id, ready=!!(a.map&&MAPS[a.map]);
    hubPath(a.poly); if(hov||sel){ ctx.fillStyle=`rgba(232,197,108,${sel?.16:.1})`; ctx.fill(); }
    ctx.lineWidth=(sel?2.6:ready?2:1.2)*u; ctx.strokeStyle=sel?'rgba(246,220,146,.95)':here?'rgba(246,220,146,.8)':ready?'rgba(232,197,108,.7)':'rgba(255,244,214,.34)'; if(!ready&&!sel){ ctx.setLineDash([5*u,4*u]); } ctx.stroke(); ctx.setLineDash([]); });
  ctx.restore(); }
/* имената на местата — само при Водещия; това е текст и остава чертан */
function hubNames0(u){ if(!hubNames) return; ctx.save(); ctx.lineJoin='round'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineWidth=3.2*u; ctx.strokeStyle='rgba(8,7,6,.85)';
  HUB_IDS.forEach(id=>{ const a=AREAS[id]; const b=polyBounds(a.poly); const big=hubSel===id||hubHov===id; ctx.font=`${big?700:600} ${(big?13.5:11.5)*u}px Manrope,system-ui,sans-serif`; const tx=(a.map&&MAPS[a.map]?'⚔ ':'')+a.name; const ty=(b.y0+.014)*H+9*u; ctx.strokeText(tx,b.cx*W,ty); ctx.fillStyle=a.map&&MAPS[a.map]?'#f6dc92':'rgba(240,232,212,.92)'; ctx.fillText(tx,b.cx*W,ty); });
  ctx.restore(); }

/* --- „Партито е тук“: издялан стълб с овнешки рога и глинена купа, в която гори огън; около петата му се разширяват пръстени топла мъгла.
       При местене стълбът се носи по същия път и за същото време, навежда се напред, а искрите остават зад него. --- */
function hubFxMark(now,X,Y,u,tx){ if(!hubFxOk()) return false; const e=hubSh('mark'), fl=ogSh('flame'), rg=ogTint('ring','255,206,130'); if(!e||!fl||!rg) return false;
  const S=Math.max(Math.min(92,Math.max(60,vw*.17))*u,64), g=S/92,   /* на телефон знакът е по-дребен, за да не закрива цяла стая */
  pu=.5+.5*Math.sin(now/520), vx=(tx-X)/g, mv=Math.min(1,Math.abs(vx)/50); hubFxLean+=(Math.max(-1,Math.min(1,vx/70))*.2-hubFxLean)*.16; const a=Math.abs(hubFxLean)<.002?0:hubFxLean, c=Math.cos(a), s=Math.sin(a);
  ctx.save(); ctx.globalCompositeOperation='lighter'; blit(SPR.fire,X,Y,(40+9*pu)*g,.55); ctx.globalCompositeOperation='source-over';
  for(let j=0;j<2;j++){ const t=((now/1700)+j*.5)%1, r=(10+32*t)*g; fxR(rg,j,X,Y,r*2.16,r*2.16*.55,0,.8*(1-t)); }
  ctx.globalCompositeOperation='source-over'; ctx.transform(c,s,-s,c,X,Y); fxC(e,0,-S/2,-S*.93,S,S);
  ctx.globalCompositeOperation='lighter'; ogFlame(fl,S*.005,-S*.725,S*.4,41,.95,now); ctx.transform(c,-s,s,c,-c*X-s*Y,s*X-c*Y);
  /* искри от купата; в движение остават назад */
  const bx=X+s*S*.725, by=Y-c*S*.725; for(let j=0;j<2;j++){ const T=1300+500*ogH(j,9), t=now/T+ogH(4,j), k=t-Math.floor(t), life=Math.floor(t), ang=ogH(life,j*5+2)*6.283, d=S*(.08+.34*k);
    blit(SPR.spk,bx+Math.cos(ang)*d*.5-hubFxLean*S*3.2*k*mv,by-S*.1-d*(.6+.4*Math.abs(Math.sin(ang))),Math.max(.9*u,S*.026*(1-.5*k)),(1-k)*(1-k)*.9); }
  ctx.restore(); ctx.globalAlpha=1; return true; }
function hubMark0(now,X,Y,u){ ctx.save(); const pu=.5+.5*Math.sin(now/520); ctx.globalCompositeOperation='lighter'; blit(SPR.fire,X,Y,(34+8*pu)*u,.55); ctx.globalCompositeOperation='source-over';
  for(let j=0;j<2;j++){ const t=((now/1700)+j*.5)%1; ctx.beginPath(); ctx.ellipse(X,Y,(8+26*t)*u,(8+26*t)*u*.55,0,0,7); ctx.strokeStyle=`rgba(243,210,122,${.6*(1-t)})`; ctx.lineWidth=2*u; ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(X,Y,7*u,3.6*u,0,0,7); ctx.fillStyle='rgba(0,0,0,.45)'; ctx.fill();
  const R=13*u, bob=(2+1.6*Math.sin(now/600))*u, cy=Y-R*2.25-bob; ctx.beginPath(); ctx.moveTo(X,Y-bob); ctx.bezierCurveTo(X-R*.35,Y-bob-R*.9,X-R,cy+R*.75,X-R,cy); ctx.arc(X,cy,R,Math.PI,0); ctx.bezierCurveTo(X+R,cy+R*.75,X+R*.35,Y-bob-R*.9,X,Y-bob); ctx.closePath();
  const g=ctx.createLinearGradient(X,cy-R,X,Y); g.addColorStop(0,'#f6dc92'); g.addColorStop(1,'#b98d36'); ctx.fillStyle=g; ctx.shadowColor='rgba(0,0,0,.55)'; ctx.shadowBlur=6*DPR; ctx.fill(); ctx.shadowBlur=0; ctx.lineWidth=1.6*u; ctx.strokeStyle='rgba(20,14,6,.85)'; ctx.stroke();
  ctx.beginPath(); ctx.arc(X,cy,R*.62,0,7); ctx.fillStyle='#14110c'; ctx.fill(); ctx.beginPath(); ctx.arc(X,cy,R*.26,0,7); ctx.fillStyle='#f6dc92'; ctx.fill();
  ctx.restore(); }

/* ---------- Панелът на хъба: раздел „Сцена“ при Водещия (кука scene()). Вика се често — само чете състоянието. ---------- */
function hubDnCard(){ const n=hubNight(); return `<div class="card" id="hubDn"><div class="zhead"><div class="ticon">${n?'☾':'☀'}</div><div class="tname">${n?'Вечер':'Ден'}</div><span class="pill">${n?'всички са на масите':'дворовете са пълни'}</span></div>`+
  `<div class="row"><button class="btn sm ${n?'':'on'}" id="hubDay" onclick="hubSetNight(0)">☀ Ден</button><button class="btn sm ${n?'on':''}" id="hubNightB" onclick="hubSetNight(1)">☾ Вечер</button></div></div>`; }
function hubPanel(){ const o=hubOg(); const here=AREAS[o.at]||AREAS.gate; let h=hubDnCard();
  h+=`<div class="card" style="border-color:var(--gold)"><div class="zhead"><div class="ticon">📍</div><div class="tname" id="hubHere">Партито е при: ${esc(here.name)}</div></div><p class="muted" style="margin:6px 0 0">📍 до името мести маркера. На картата: клик върху място с готова карта го отваря; Alt + клик мести маркера там.</p></div>`;
  const sel=hubSel&&AREAS[hubSel]?hubSel:null;
  if(sel){ const a=AREAS[sel]; const g=hubGame(sel); h+=`<div class="card" id="hubCard"><div class="zhead"><div class="ticon">${a.where==='in'?'⌂':'❖'}</div><div class="tname">${esc(a.name)}</div><span class="pill">${a.where==='in'?'вътре':'вън'}</span></div>`+
    ((MAPS.hub.zones.find(z=>z.id===sel)||{}).read?`<div class="readaloud">${MAPS.hub.zones.find(z=>z.id===sel).read}</div>`:'')+
    `<div class="kv"><div>Какво е</div><div>${esc(a.what)}</div><div>Карта</div><div>${a.map&&MAPS[a.map]?'готова':'още няма'}</div>${a.form?`<div>Терен</div><div>${esc(a.form)}</div>`:''}<div>Игра</div><div>${g?esc(g.name||''):(a.form?'гнездото е празно':'—')}</div></div>`+
    (g&&typeof g.panel==='function'?`<div>${g.panel(S)||''}</div>`:'')+
    hubPeopleRow(sel)+
    `<div class="row">${o.at===sel?'':`<button class="btn sm ok" onclick="hubSetAt('${sel}')">📍 Партито е тук</button>`}${a.map&&MAPS[a.map]?`<button class="btn sm ok" onclick="hubOpen('${sel}')">⚔ Отвори картата</button>`:''}<button class="btn sm" onclick="if(M.id!=='hub')goMap('hub');flyToZone('${sel}');pushCam('${sel}')">🎥 Насочи екраните</button></div></div>`; }
  ['in','out'].forEach(wh=>{ h+=`<h4>${wh==='in'?'Вътре':'Вън'}</h4>`; HUB_IDS.filter(id=>AREAS[id].where===wh).forEach(id=>{ const a=AREAS[id]; const ready=!!(a.map&&MAPS[a.map]);
    h+=`<div class="hubArea ${o.at===id?'here':''}" id="hubA_${id}"><b onclick="hubPick('${id}')">${esc(a.name)}</b>${a.form?`<span class="pill" title="Терен за съревнование: ${esc(a.form)}. Гнездото за игра е ${hubGame(id)?'пълно':'празно'}.">${hubGame(id)?'игра':'терен'}</span>`:''}${ready?`<button class="btn sm ok" id="hubGo_${id}" onclick="hubOpen('${id}')">⚔</button>`:''}<button class="btn sm ${o.at===id?'on':''}" id="hubAt_${id}" title="Партито е тук" onclick="hubSetAt('${id}')">📍</button></div>`; }); });
  /* таблицата на съревнованията */
  const sb=o.sb; h+=`<h4>Съревнования</h4><div class="card" id="hubSb"><div class="row" style="margin-top:0"><button class="btn sm ${sb.on?'on':''}" id="hubSbB" onclick="hubSbToggle()">${sb.on?'◉ Таблицата е на двата екрана':'○ Покажи таблицата на двата екрана'}</button><button class="btn sm" id="hubSbAddB" onclick="hubSbAdd()">+ Ред</button></div>`;
  if(!sb.rows.length) h+=`<p class="muted" style="margin:8px 0 0">Празна е. Редовете са свободен текст: място, кой срещу кого, изход. Игрите и правилата им идват по-късно.</p>`;
  sb.rows.forEach((r,i)=>{ h+=`<div class="hubSbRow"><select onchange="hubSbSet(${i},'a',this.value)"><option value="">място</option>${HUB_IDS.map(id=>`<option value="${id}" ${r.a===id?'selected':''}>${esc(AREAS[id].name)}</option>`).join('')}</select><input type="text" maxlength="80" placeholder="кой срещу кого" value="${esc(r.t||'')}" onchange="hubSbSet(${i},'t',this.value)"><input type="text" maxlength="80" placeholder="изход" value="${esc(r.r||'')}" onchange="hubSbSet(${i},'r',this.value)"><button class="btn sm danger" onclick="hubSbDel(${i})">✕</button></div>`; });
  h+=`</div><div class="row"><button class="btn sm ${hubNames?'on':''}" onclick="hubNames=!hubNames;hubRefresh()">Имена върху картата (само при теб)</button></div>`;
  return h; }
/* кои именувани са сега на това място — само при Водещия (имената идват от бележките му) */
function hubPeopleRow(id){ if(IS_PLAYER||typeof ogAreaPeople!=='function') return ''; const L=ogAreaPeople(id); if(!L.length) return ''; return `<div class="kv"><div>Хора сега</div><div>${L.map(n=>esc(ogName(n)||'…')).join(', ')}</div></div>`; }
/* надписът на раздела на ниво (в index.html стои общото „Капани“): залата го прави „Хора“ */
function hubTab(txt){ const b=document.querySelector('#sideTabs button[data-p="traps"]'); if(b&&b.textContent!==txt) b.textContent=txt; }

registerMap({
  id:'hub', kind:'hub', order:0, tab:'Комплексът',
  title:'Залата на Огнар', kicker:'Храмът на Огнар', sub:'Денем се мерят. Вечер сядат на една маса.<br>Вратите са много и нито една не е залостена.',
  img:'assets/hub_map.jpg', video:null, vfit:'cover',
  W:HUB_W, H:HUB_H, gridPx:46, grid:false,
  lights:[], covers:[], eyes:null, glow:null,
  hint:{touch:'„Сочи“ показва на всички къде гледате; задържане на празно място праща сигнал.',mouse:'„Сочи“ или Shift + мишката показва на всички къде гледате.'},
  start:i=>[(190+(i%4)*14)/HUB_W,(440+Math.floor(i/4)*14)/HUB_H],
  /* зоните са местата от AREAS: така ядрото насочва камерата към тях (🎥, клавиши 1–7); текстът за четене излиза в картата на избраното място */
  zones:HUB_IDS.map(id=>{ const a=AREAS[id]; return {id, n:a.n, name:a.name, poly:a.poly, battle:a.map||undefined,
    read:id==='gate'?'Мостът е от цели дънери, вързани с въжета, дебели колкото ръка, и под него няма нищо — само вятър и далечният блясък на фиорда. Отсреща се издига порта от цели стволове, достатъчно висока за великан, с по една стражница от двете страни. Крилата ѝ стоят отворени. От другата страна мирише на дим и на печено, и някой се смее с цяло гърло.'
        :id==='hall'?'Залата е по-дълга, отколкото стига гласът. Покривът ѝ е от щитове — дърво и кожа, наредени като люспи, — а гредите под него са одялани като копия. По средата, от единия край до другия, гори огнище. От двете му страни са масите: дълги, изтъркани от лакти, с пейки, на които кракът на човек не стига пода. В дъното има високо място със стол, издялан за някой много по-едър от всички тук. Столът е празен.':'',
    dm:esc(a.what)+(a.form?` <b>Терен за съревнование:</b> ${esc(a.form)}. Гнездото за игра е празно.`:'')+(a.map?'':' Картата на мястото още не е направена.')}; }),
  traps:[],
  hooks:{
    fresh:hubFresh,
    enter(){ hubPin=null; hubHov=null; hubFxReset(); hubCss(); hubBoardSync(true); },
    leave(){ hubHov=null; },
    drawUnder:hubDraw,
    hover(x,y){ if(IS_PLAYER) return false; hubHov=hubAreaAt(x,y); return !!hubHov; },
    click(x,y,e){ if(IS_PLAYER) return false; const id=hubAreaAt(x,y); if(!id){ if(hubSel){ hubSel=null; hubRefresh(); } return false; }
      if(e&&e.altKey){ hubSetAt(id); return true; }
      const a=AREAS[id]; if(a.map&&MAPS[a.map]){ hubOpen(id); return true; }
      hubSel=id; MS().zoneActive=id; hubRefresh(); return true; },
    scene:hubPanel            // целият раздел „Сцена“ на хъба е този панел (кука scene() на ядрото, договор 1.5)
  }
});
