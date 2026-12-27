/* ============================================================
   Островът на Котбар · Стаята на късмета — „Наредените зарове“
   Зала без покрив; в средата ѝ — игрална маса от камък, 13 × 17 клетки по 5 фута, с морска вода наоколо. Три зара от кост, големи колкото
   човек, се прекатурват клетка по клетка; три гнезда ги чакат. Шест стъклени очи в северния край са часовникът на Къщата.
   Тук е само това, което вижда всеки екран: рисуването, бутането и синхронизацията. Правилата на заровете, решението,
   панелът и бележките на Водещия са в maps/luck_dm.js, който се зарежда само на екран с ключа — екран на играч не го изтегля.
   Договорът с ядрото е в brorentorm-pages/LEVEL-API.md. Всички имена тук започват с luck / LUCK_.
   Бележките, вариантите и източниците са в luck-staya.md.
   Ефектите се рисуват от листове (раздел „Листовете“ по-долу); файлът се сглобява от assets/src/fx_luck/luck_fx_build.py.
   ============================================================ */

/* ---------- Геометрия и подредба ---------- */
const LUCK_COLS=13, LUCK_ROWS=17;
/* Масата върху работната картинка, в части от ширината/височината (печата го assets/src/luck_make.py) */
const LUCK_GEO={x0:.19531,x1:.80566,y0:.21347,y1:.75366};
/* # кула от жетони · 1 2 3 гнездо с толкова шипа · P плоча с лапа · a b c плочите, от които тръгват трите зара · e око на Къщата (в пода) */
const LUCK_MAP=[
  '...eee.eee...',
  '.###.........',
  '.#1#...####..',
  '......#2...P.',
  '..P....####..',
  '.............',
  '....#....#...',
  '3............',
  '......#....#.',
  '..#..........',
  '........#....',
  '.....#.......',
  '.............',
  '...a..b..c...',
  '.............',
  '.............',
  '.............'
];
const LUCK_STACK=new Set(), LUCK_PLATE=new Set(), LUCK_SOCK=[], LUCK_EYES=[], LUCK_HOME=[];
LUCK_MAP.forEach((row,r)=>{ for(let c=0;c<LUCK_COLS;c++){ const ch=row[c], k=c+','+r;
  if(ch==='#') LUCK_STACK.add(k); else if(ch==='P') LUCK_PLATE.add(k); else if(ch==='e') LUCK_EYES.push([c,r]);
  else if(ch==='1'||ch==='2'||ch==='3') LUCK_SOCK.push({c,r,n:+ch}); else if(ch==='a'||ch==='b'||ch==='c'){ LUCK_PLATE.add(k); LUCK_HOME['abc'.indexOf(ch)]=[c,r]; } } });
/* какво показват заровете, преди някой да ги е пипнал: горе, юг, изток */
const LUCK_F0=[[1,2,3],[2,3,1],[3,1,2]];
const LUCK_DIR={N:[0,-1],S:[0,1],E:[1,0],W:[-1,0]};
const LUCK_DIRN={N:'север',S:'юг',E:'изток',W:'запад'};
const LUCK_EYE_N=6, LUCK_TEMPO=15;
/* мостчетата: единствените клетки извън масата, по които се върви. Южното е от входа; северното (към запечатаната врата) го има само на правоъгълната картинка */
const LUCK_BRIDGE_C=6, LUCK_BRIDGE_N=true;
/* наклонът на изгледа за високите неща (зарове, кули): колко се отмества връх, висок една клетка */
const LUCK_OX=.14, LUCK_OY=.27;

/* ---------- Бележките и правилата на Водещия: отделен файл, само при него ---------- */
if(!IS_PLAYER){ const luckDmS=document.createElement('script'); luckDmS.src='maps/luck_dm.js?v='+(window.BUILD||'0'); luckDmS.onload=()=>{ try{ if(M&&M.id==='luck') buildTraps(); }catch(e){} }; document.head.appendChild(luckDmS); }
function luckDm(){ return (!IS_PLAYER&&window.LUCK_DM)||null; }

/* ---------- Местни променливи на екрана ---------- */
let luckSel=-1, luckHov=-1;
const luckAn={}, luckTexC={}; let luckAir=null;

/* ---------- Предметите от листа (assets/luck_items.png): осем полета по 256 px, 4 × 2; всеки предмет запълва полето си до 4 px от ръба ----------
   Докато атласът не е зареден (или ако го няма), всичко се рисува с код — играта не зависи от него. */
const LUCK_IT={bone:0,paw:1,sock:2,eye0:3,basalt:4,horn:5,glass:6,eye1:7};
const luckItems=new Image(); let luckItemsUp=false;
luckItems.onload=()=>{ luckItemsUp=true; for(const k in luckTexC) delete luckTexC[k]; };
luckItems.src='assets/luck_items.png?v='+(window.BUILD||'0');
function luckItemsOk(){ return luckItemsUp&&luckItems.naturalWidth>0; }
/* предмет k, вписан в квадрат със страна s около (x,y) */
function luckSprite0(k,x,y,s){ const c=LUCK_IT[k], d=s*256/248; ctx.drawImage(luckItems,(c%4)*256,Math.floor(c/4)*256,256,256,x-d/2,y-d/2,d,d); }

/* ---------- Помощни ---------- */
function luckL(){ const ms=MS(); return ms&&ms.luck||null; }
function luckIn(c,r){ return c>=0&&c<LUCK_COLS&&r>=0&&r<LUCK_ROWS; }
function luckXY(c,r){ return plateCenter(M,c,r); }
function luckHash(a,b){ let h=(a*73856093)^(b*19349663); h=(h^(h>>>13))*1274126177; return ((h^(h>>>16))>>>0)/4294967295; }
function luckSockAt(c,r){ return LUCK_SOCK.find(s=>s.c===c&&s.r===r)||null; }
/* зар в клетката (без потъналите) */
function luckDieAt(L,c,r,except){ for(let i=0;i<L.dice.length;i++){ const d=L.dice[i]; if(i!==except&&d.st!==3&&d.c===c&&d.r===r) return i; } return -1; }
function luckDieAtXY(x,y){ const L=luckL(); if(!L) return -1; const k=plateAt(M,x,y); if(!k) return -1; const [c,r]=keyCR(k); return luckDieAt(L,c,r,-1); }
function luckLit(L){ return L.tempo>0?Math.min(LUCK_EYE_N,L.n/L.tempo):0; }
/* накъде би тръгнал зарът, ако го бута това пулче: само от съседната клетка по права */
function luckDirFrom(t,d){ const k=t&&tokCell(t); if(!k) return null; const [c,r]=keyCR(k); const dx=d.c-c, dy=d.r-r; if(Math.abs(dx)+Math.abs(dy)!==1) return null; return dx===1?'E':dx===-1?'W':dy===1?'S':'N'; }
/* свободна ли е клетката за зар */
function luckFree(L,c,r,except){ if(!luckIn(c,r)) return false; if(LUCK_STACK.has(c+','+r)) return false; if(luckDieAt(L,c,r,except)>=0) return false; return !tokInCell(c,r); }
/* наградата — за другите нива на острова (Арената): чия е и използвана ли е */
function luckBoon(){ const L=S&&S.maps&&S.maps.luck&&S.maps.luck.luck; if(!L||!L.done) return {who:'',used:false}; return {who:L.done>0?'party':'house',used:!!L.used}; }
function luckBoonUse(v){ if(IS_PLAYER) return; const L=S&&S.maps&&S.maps.luck&&S.maps.luck.luck; if(!L||!L.done) return; L.used=v===false?0:1; log(L.used?(L.done>0?'🎲 „Хвърлям с Барона“ е използвано: групата избра пода.':'🎲 Барона хвърли срещу групата: дългът е платен.'):'🎲 „Хвърлям с Барона“ е върнато като неизползвано.'); save(true); if(M&&M.hooks&&M.hooks.panel) buildTraps(); }

/* ---------- Действия (записва само екранът на Водещия) ---------- */
function luckSay(opt,txt){ if(opt&&opt.cid) pushFx('pmsg',0,0,{txt,to:opt.cid}); else if(!opt||!opt.quiet) toast(txt); }
function luckEyeTick(L,was){ const a=Math.floor(Math.min(LUCK_EYE_N,was)+1e-9), b=Math.floor(luckLit(L)+1e-9); if(b>a){ const e=LUCK_EYES[Math.min(LUCK_EYE_N,b)-1]; const [x,y]=luckXY(e[0],e[1]); pushFx('luck_eye',x,y,{k:b}); } }
/* край: всички наредени → групата печели; очите светнали → Къщата прибира */
function luckJudge(L){ if(L.done) return;
  if(L.dice.every(d=>d.st===2)){ L.done=1; L.used=0; pushFx('luck_win',W/2,H/2,{}); log('🎲 <b>Трите зара са в гнездата си.</b> Групата печели „хвърлям с Барона“.','good'); return; }
  if(L.tempo>0&&L.n>=L.tempo*LUCK_EYE_N&&!L.toss){ L.done=-1; L.used=0; const gone=[]; L.dice.forEach((d,i)=>{ if(d.st!==2){ d.st=3; gone.push(i); } }); pushFx('luck_house',W/2,H/2,{d:gone}); log('🎲 <b>Шестте очи светят.</b> Къщата прибира заровете.','warn'); } }
/* хвърляне: зарът виси във въздуха, докато Водещият впише какво е паднало на масата */
function luckTossStart(L,i,opt,free){ const d=L.dice[i]; L.toss={i,by:(opt&&opt.by)||'',who:(opt&&opt.who)||'',free:free?1:0,t:Date.now()}; const [x,y]=luckXY(d.c,d.r); pushFx('luck_toss',x,y,{i});
  log(`🎲 Плочата подхвърля зара${L.toss.who?' — хвърля <b>'+esc(L.toss.who)+'</b>':''}.`); if(!IS_PLAYER){ try{ showPane('traps'); }catch(e){} } }
function luckPush(i,dir,opt){ opt=opt||{}; if(IS_PLAYER) return false; const D=luckDm(), L=luckL(); if(!L||!LUCK_DIR[dir]) return false; if(!D){ toast('Бележките още не са заредени.'); return false; }
  const d=L.dice[i]; if(!d||d.st===3) return false;
  if(L.done){ luckSay(opt,'Масата е притихнала.'); return false; }
  if(L.toss){ luckSay(opt,'Зарът още е във въздуха.'); return false; }
  if(d.st===2){ luckSay(opt,'Зарът не помръдва.'); return false; }
  if(d.st===0){ luckTossStart(L,i,opt,true); save(true); buildTraps(); return true; }
  const [dx,dy]=LUCK_DIR[dir], nc=d.c+dx, nr=d.r+dy; const who=opt.who?`<b>${esc(opt.who)}</b> бута`:'Бутнат е';
  const was=luckLit(L); const [x0,y0]=luckXY(d.c,d.r); const R=D.roll(i,d.f,d.q,dir); const from={f:d.f.slice(),q:d.q.slice()};
  if(!luckIn(nc,nr)){ /* през ръба: във водата; Къщата го връща на неговата плоча и взима едно око */
    const home=luckHomeFree(L,i); d.c=home[0]; d.r=home[1]; d.st=0; d.f=R.f; d.q=R.q; L.n+=L.tempo||0;
    pushFx('luck_fall',x0,y0,{i,dir,ff:from.f,fq:from.q,tf:R.f,tq:R.q}); log(`🌊 ${who} зара на ${LUCK_DIRN[dir]} — през ръба, във водата. Къщата го връща на плочата му.`,'warn');
    luckEyeTick(L,was); luckJudge(L); save(true); buildTraps(); return true; }
  if(LUCK_STACK.has(nc+','+nr)||luckDieAt(L,nc,nr,i)>=0||tokInCell(nc,nr)){ luckSay(opt,'Зарът няма накъде.'); return false; }
  d.c=nc; d.r=nr; d.f=R.f; d.q=R.q; L.n++;
  const [x,y]=luckXY(nc,nr); pushFx('luck_roll',x,y,{i,dir,ff:from.f,fq:from.q,tf:R.f,tq:R.q}); log(`🎲 ${who} зара на ${LUCK_DIRN[dir]}.`);
  const sk=luckSockAt(nc,nr);
  if(LUCK_PLATE.has(nc+','+nr)) luckTossStart(L,i,opt,false);
  else if(sk&&D.fits(i,d.f,sk.n)){ d.st=2; pushFx('luck_seat',x,y,{i}); log('🎲 Зарът ляга в гнездото.','good'); }
  luckEyeTick(L,was); luckJudge(L); save(true); buildTraps(); return true; }
/* къде се връща паднал зар: неговата плоча, а ако е заета — най-близката свободна клетка */
function luckHomeFree(L,i){ const h=LUCK_HOME[i]; if(luckFree(L,h[0],h[1],i)) return h; let best=h,bd=1e9; for(let r=0;r<LUCK_ROWS;r++) for(let c=0;c<LUCK_COLS;c++){ if(!luckFree(L,c,r,i)||luckSockAt(c,r)) continue; const dd=Math.hypot(c-h[0],r-h[1]); if(dd<bd){ bd=dd; best=[c,r]; } } return best; }
/* Водещият вписва какво е паднало на масата (1–6) */
function luckTossLand(v){ if(IS_PLAYER) return false; const D=luckDm(), L=luckL(); if(!L||!L.toss||!D) return false; v=Math.round(+v); if(!(v>=1&&v<=6)) return false;
  const i=L.toss.i, d=L.dice[i], who=L.toss.who; const R=D.land(i,v); d.f=R.f; d.q=R.q; d.st=1; L.toss=null; const [x,y]=luckXY(d.c,d.r);
  pushFx('luck_land',x,y,{i}); log(`🎲 Хвърлено${who?' от <b>'+esc(who)+'</b>':''}: вписано <b>${v}</b>.`);
  /* който стои до плочата, отскача */
  const ms=MS(); const near=ms.tokens.filter(t=>{ const k=tokCell(t); if(!k||t.hidden) return false; const [c,r]=keyCR(k); return Math.max(Math.abs(c-d.c),Math.abs(r-d.r))===1; });
  luckJudge(L); save(true);
  if(near.length){ newPend('luck_hit',near,{x,y,i});
    /* ядрото записва в общия дневник трудността на хвърлянето; дневникът стига и до екраните на играчите, затова редът се заменя с такъв без число */
    const last=S.log&&S.log.length?S.log[S.log.length-1]:null; if(last&&/DC/.test(last.h)&&/Зарът пада/.test(last.h)){ last.h='🎲 <b>Зарът пада на плочата</b>: спасително хвърляне — '+near.map(t=>esc(t.name)).join(', ')+'.'; save(true); try{ buildLog(); }catch(e){} } }
  buildTraps(); return true; }
function luckTossRandom(){ return luckTossLand(1+Math.floor(Math.random()*6)); }
/* Къщата прибира заклещен зар: връща го на плочата му срещу едно око */
function luckHouseTake(i){ if(IS_PLAYER) return; const L=luckL(); if(!L||L.done||L.toss) return; const d=L.dice[i]; if(!d||d.st!==1) return; const was=luckLit(L); const [x0,y0]=luckXY(d.c,d.r); const h=luckHomeFree(L,i);
  d.c=h[0]; d.r=h[1]; d.st=0; L.n+=L.tempo||0; pushFx('luck_back',x0,y0,{i}); log('🎲 Къщата прибира зара и го връща на плочата му.','warn'); luckEyeTick(L,was); luckJudge(L); save(true); buildTraps(); }
function luckClock(dn){ if(IS_PLAYER) return; const L=luckL(); if(!L||L.done) return; const was=luckLit(L); L.n=Math.max(0,L.n+dn); luckEyeTick(L,was); luckJudge(L); save(true); buildTraps(); }
function luckSetTempo(v){ if(IS_PLAYER) return; const L=luckL(); if(!L||L.done) return; v=Math.round(+v); if(!(v>=0&&v<=60)) return; const fr=L.tempo>0?L.n/L.tempo:0; L.tempo=v; if(v>0) L.n=Math.round(Math.min(LUCK_EYE_N-.01,fr)*v); log(v?`🎲 Часовникът на Къщата: око на всеки <b>${v}</b> бутания.`:'🎲 Часовникът на Къщата е спрян.'); save(true); buildTraps(); }
function luckSelect(i){ luckSel=(luckSel===i?-1:i); buildTraps(); }
function luckReset(){ if(IS_PLAYER) return; const ms=MS(); const keep=ms.luck?ms.luck.tempo:LUCK_TEMPO; ms.luck=null; luckFresh(ms); ms.luck.tempo=keep; ms.pend=(ms.pend||[]).filter(p=>p.kind!=='luck_hit'); luckSel=-1;
  pushFx('luck_new',W/2,H/2,{}); log('🎲 Нова игра: заровете са на плочите си, очите са тъмни.'); save(true); buildTraps(); buildSave(); }
function luckResetAsk(){ askConfirm({icon:'↺',title:'Нова игра на масата?',text:'Заровете се връщат на плочите си, очите угасват, наградата (или дългът) се заличава.',yes:'Нова игра',onYes:luckReset}); }
/* бутане от екран на играч: своят герой трябва да е до зара; зарът тръгва право от него */
function luckPlayerPush(i){ const L=luckL(); if(!L) return; const me=typeof MEID==='string'?MEID:''; if(!PCS.some(p=>p.id===me)){ needMe(); return; } const t=MS().tokens.find(o=>o.id===me); if(!t) return;
  const dir=luckDirFrom(t,L.dice[i]); if(!dir){ toast(`${t.name} не е до зара.`); return; } playerAsk('luckpush',{i,dir}); }

/* ---------- Ефекти, които виждат всички екрани ---------- */
/* Без близък план на камерата: масата се събира цялата на екрана, а загадката се решава с поглед върху всичко. */
Object.assign(PFX,{
  luck_roll:(x,y,o,w)=>{ luckAn[o.i]={k:'roll',dir:o.dir,ff:o.ff,fq:o.fq,tf:o.tf,tq:o.tq,t0:performance.now(),dur:430}; later(330,()=>{ sfx('stone'); shake=Math.max(shake,3); }); },
  luck_fall:(x,y,o,w)=>{ luckAn[o.i]={k:'fall',dir:o.dir,ff:o.ff,fq:o.fq,tf:o.tf,tq:o.tq,x,y,t0:performance.now(),dur:1900}; later(520,()=>{ sfx('acid'); const d=LUCK_DIR[o.dir]; sparks(x+d[0]*w,y+d[1]*w,30,'220,240,255',{sp0:1,sp1:6,l0:16,l1:38}); addAnim('luck_splash',x+d[0]*w,y+d[1]*w,{w},1400); }); },
  luck_back:(x,y,o,w)=>{ luckAn[o.i]={k:'back',t0:performance.now(),dur:700}; sfx('stone'); },
  luck_toss:(x,y,o,w)=>{ sfx('tell'); shake=Math.max(shake,5); sparks(x,y,14,'236,226,200',{sp0:1,sp1:4,l0:12,l1:26}); },
  luck_land:(x,y,o,w)=>{ luckAn[o.i]={k:'land',t0:performance.now(),dur:460}; later(300,()=>{ sfx('slam'); shake=Math.max(shake,10); landPuff(x,y); }); },
  luck_seat:(x,y,o,w)=>{ const a0=luckAn[o.i]; if(a0&&a0.k==='roll') a0.seat=1; else luckAn[o.i]={k:'seat',t0:performance.now(),dur:520}; later(520,()=>{ sfx('close'); shake=Math.max(shake,6); addLight(x,y,w*3,'255,200,120',.7,900); sparks(x,y,18,'255,214,150',{sp0:1,sp1:4,l0:16,l1:34}); }); later(900,()=>sfx('bell')); },
  luck_eye:(x,y,o,w)=>{ sfx('tell'); addLight(x,y,w*2.4,'255,176,70',.8,900); sparks(x,y,10,'255,190,90',{sp0:.6,sp1:2.4,l0:16,l1:32}); },
  luck_win:(x,y,o,w)=>{ later(700,()=>{ sfx('bell'); LUCK_EYES.forEach((e,j)=>{ const [ex,ey]=luckXY(e[0],e[1]); later(j*110,()=>{ addLight(ex,ey,w*2.6,'170,240,225',.8,1200); sparks(ex,ey,12,'190,245,230',{sp0:.6,sp1:3,l0:18,l1:40}); }); }); }); later(1500,()=>sfx('rumble')); },
  luck_house:(x,y,o,w)=>{ const t=performance.now(); (o.d||[]).forEach(i=>{ luckAn[i]={k:'sink',t0:t,dur:1500}; }); sfx('rumble'); shake=Math.max(shake,12); later(900,()=>sfx('close')); },
  luck_new:(x,y,o,w)=>{ for(const k in luckAn) delete luckAn[k]; sfx('stone'); },
  luck_hit:(x,y,o,w)=>{ const vis=id=>{ const t=MS().tokens.find(q=>q.id===id); return t&&tokShown(t); }; (o.f||[]).filter(vis).forEach((id,i)=>{ tokShake(id,i*60,520,w*.07); tokTint(id,i*60,900,'236,226,200',.6); }); if((o.f||[]).some(vis)) sfx('slam'); }
});
Object.assign(ANIMD,{
  luck_splash:{ over:(a,k)=>{ const w=a.o.w||60; ctx.save(); for(let i=0;i<3;i++){ const kk=k-i*.16; if(kk<=0||kk>=1) continue; ctx.strokeStyle=`rgba(225,244,255,${.7*(1-kk)})`; ctx.lineWidth=3; ctx.beginPath(); ctx.ellipse(a.x,a.y,w*(.3+1.1*kk),w*(.2+.7*kk),0,0,7); ctx.stroke(); } ctx.restore(); } }
});

/* ---------- Рисуване: зарът ---------- */
const LUCK_V={E:[1,0,0],W:[-1,0,0],S:[0,1,0],N:[0,-1,0],U:[0,0,1],D:[0,0,-1]};
const LUCK_PIPS={1:[[.5,.5]],2:[[.27,.27],[.73,.73]],3:[[.27,.27],[.5,.5],[.73,.73]],4:[[.27,.27],[.73,.27],[.27,.73],[.73,.73]],5:[[.27,.27],[.73,.27],[.5,.5],[.27,.73],[.73,.73]],6:[[.27,.24],[.27,.5],[.27,.76],[.73,.24],[.73,.5],[.73,.76]]};
/* стена на зара: стара кост с пробити точки; b е осветеността (стените отстрани са по-тъмни) */
function luckTex(val,q,b){ const key=val+':'+(q?1:0)+':'+b; let t=luckTexC[key]; if(t) return t; const n=112; t=document.createElement('canvas'); t.width=t.height=n; const g=t.getContext('2d'); const sh=b/10;
  const rr=(x,y,w,h,r)=>{ g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); };
  rr(1,1,n-2,n-2,15); g.save(); g.clip();
  if(luckItemsOk()){ const c=LUCK_IT.bone; g.drawImage(luckItems,(c%4)*256+20,Math.floor(c/4)*256+20,216,216,0,0,n,n); g.fillStyle=`rgba(46,32,16,${((1-sh)*.8).toFixed(3)})`; g.fillRect(0,0,n,n); } else {
  const lg=g.createLinearGradient(0,0,n,n); lg.addColorStop(0,`rgb(${Math.round(244*sh)},${Math.round(234*sh)},${Math.round(208*sh)})`); lg.addColorStop(1,`rgb(${Math.round(218*sh)},${Math.round(204*sh)},${Math.round(170*sh)})`); g.fillStyle=lg; g.fillRect(0,0,n,n);
  /* влакна и косъмчета пукнатини */
  for(let i=0;i<46;i++){ const y=luckHash(i,7)*n, a=.03+.05*luckHash(i,9); g.strokeStyle=`rgba(${luckHash(i,3)>.5?'255,250,235':'120,96,60'},${a})`; g.lineWidth=.6+luckHash(i,5); g.beginPath(); g.moveTo(-4,y); g.bezierCurveTo(n*.3,y+(luckHash(i,11)-.5)*10,n*.7,y+(luckHash(i,13)-.5)*10,n+4,y+(luckHash(i,15)-.5)*8); g.stroke(); }
  g.strokeStyle=`rgba(70,52,30,${.22*sh})`; g.lineWidth=.9; for(let i=0;i<3;i++){ let x=luckHash(i,21)*n, y=luckHash(i,23)*n, a=luckHash(i,25)*6.28; g.beginPath(); g.moveTo(x,y); for(let s=0;s<5;s++){ a+=(luckHash(i*7+s,27)-.5)*1.4; x+=Math.cos(a)*9; y+=Math.sin(a)*9; g.lineTo(x,y); } g.stroke(); } }
  /* заобленият ръб */
  const eg=g.createRadialGradient(n/2,n/2,n*.36,n/2,n/2,n*.74); eg.addColorStop(0,'rgba(0,0,0,0)'); eg.addColorStop(1,`rgba(60,40,18,${.5})`); g.fillStyle=eg; g.fillRect(0,0,n,n);
  g.restore(); rr(1.5,1.5,n-3,n-3,15); g.strokeStyle=`rgba(${Math.round(120*sh)},${Math.round(98*sh)},${Math.round(64*sh)},.9)`; g.lineWidth=2; g.stroke();
  /* точките: пробити дупки */
  (LUCK_PIPS[val]||[]).forEach(p=>{ const x=(q?1-p[1]:p[0])*n, y=(q?p[0]:p[1])*n, r=n*.088; const pg=g.createRadialGradient(x-r*.25,y-r*.3,r*.1,x,y,r); pg.addColorStop(0,'rgb(18,12,8)'); pg.addColorStop(1,`rgb(${Math.round(58*sh)},${Math.round(40*sh)},${Math.round(24*sh)})`); g.fillStyle=pg; g.beginPath(); g.arc(x,y,r,0,7); g.fill();
    g.strokeStyle=`rgba(255,246,222,${.55*sh})`; g.lineWidth=1.6; g.beginPath(); g.arc(x,y,r+.6,.35,2.2); g.stroke(); g.strokeStyle='rgba(40,26,12,.5)'; g.beginPath(); g.arc(x,y,r+.6,3.5,5.4); g.stroke(); });
  return luckTexC[key]=t; }
/* Куб с ръб a, стъпил в центъра (bx,by) на клетката. faces: [{n,u,v,val,q}] — стена по нормала и двете оси на рисунката ѝ.
   o.rot={d:[dx,dy],phi,gap}: върнат назад около задния си долен ръб (прекатурване); o.R: свободно въртене около центъра (във въздуха);
   o.lift: над пода; o.hs: колко от височината се вижда (потънал в гнездо). Изгледът е отгоре с лек наклон: виждат се горната, южната и източната стена. */
function luckCube(bx,by,a,faces,o){ o=o||{}; const hs=o.hs==null?1:o.hs, lift=o.lift||0, R=o.R||null, rot=o.rot||null, h=a/2;
  const turn=(x,y,z,vec)=>{ if(R){ const dz=vec?z:z-h; const nx=R[0]*x+R[1]*y+R[2]*dz, ny=R[3]*x+R[4]*y+R[5]*dz, nz=R[6]*x+R[7]*y+R[8]*dz; x=nx; y=ny; z=vec?nz:nz+h; }
    if(!vec) z*=hs;
    if(rot){ const d=rot.d, px=vec?0:-d[0]*h, py=vec?0:-d[1]*h; const rx=x-px, ry=y-py; const pd=rx*d[0]+ry*d[1], pa=-rx*d[1]+ry*d[0]; const cs=Math.cos(rot.phi), sn=Math.sin(rot.phi); const pd2=pd*cs-z*sn, pu2=pd*sn+z*cs; x=px+pd2*d[0]-pa*d[1]; y=py+pd2*d[1]+pa*d[0]; z=pu2;
      if(!vec){ const sl=(rot.gap||0)*(rot.phi/(Math.PI/2)); x-=d[0]*sl; y-=d[1]*sl; } }
    return [x,y,z]; };
  const pr=p=>{ const q=turn(p[0],p[1],p[2],false); const z=q[2]+lift; return [bx+q[0]-z*LUCK_OX,by+q[1]-z*LUCK_OY]; };
  const list=[]; faces.forEach(f=>{ const n=LUCK_V[f.n], u=LUCK_V[f.u], v=LUCK_V[f.v]; const nn=turn(n[0],n[1],n[2],true); const vis=nn[0]*LUCK_OX+nn[1]*LUCK_OY+nn[2]; if(vis<=.02) return;
    const c=[n[0]*h,n[1]*h,n[2]*h+h]; const p00=pr([c[0]-u[0]*h-v[0]*h,c[1]-u[1]*h-v[1]*h,c[2]-u[2]*h-v[2]*h]), p10=pr([c[0]+u[0]*h-v[0]*h,c[1]+u[1]*h-v[1]*h,c[2]+u[2]*h-v[2]*h]), p01=pr([c[0]-u[0]*h+v[0]*h,c[1]-u[1]*h+v[1]*h,c[2]-u[2]*h+v[2]*h]);
    const lit=Math.max(0,(-.25*nn[0]+.3*nn[1]+.92*nn[2])); const b=Math.max(5,Math.min(10,Math.round((.57+.43*lit)*10))); const cc=turn(c[0],c[1],c[2],false);
    list.push({p00,p10,p01,f,b,dep:cc[0]*LUCK_OX+cc[1]*LUCK_OY+cc[2]}); });
  list.sort((x,y)=>x.dep-y.dep); const al=o.alpha==null?1:o.alpha;
  list.forEach(q=>{ ctx.save(); ctx.globalAlpha*=al; ctx.transform(q.p10[0]-q.p00[0],q.p10[1]-q.p00[1],q.p01[0]-q.p00[0],q.p01[1]-q.p00[1],q.p00[0],q.p00[1]); ctx.drawImage(luckTex(o.blank?0:q.f.val,q.f.q,q.b),0,0,1,1); ctx.restore(); }); }
function luckFaces(f,q,plain){ return [{n:'U',u:'E',v:'S',val:f[0],q:q[0]},{n:'S',u:'E',v:'D',val:plain?0:f[1],q:q[1]},{n:'E',u:'D',v:'S',val:plain?0:f[2],q:q[2]}]; }
/* стените на куба в КРАЙНАТА му поза при прекатурване: трите видими накрая и онази, която се е виждала в началото и се скрива */
function luckRollFaces(an){ const F=luckFaces(an.tf,an.tq,false); const ff=an.ff, fq=an.fq;
  if(an.dir==='N') F.push({n:'N',u:'E',v:'U',val:ff[0],q:fq[0]}); else if(an.dir==='S') F.push({n:'D',u:'E',v:'N',val:ff[1],q:fq[1]}); else if(an.dir==='E') F.push({n:'D',u:'W',v:'S',val:ff[2],q:fq[2]}); else F.push({n:'W',u:'U',v:'S',val:ff[0],q:fq[0]});
  return F; }
const LUCK_BLANK=[{n:'U',u:'E',v:'S',val:0,q:0},{n:'D',u:'E',v:'N',val:0,q:0},{n:'S',u:'E',v:'D',val:0,q:0},{n:'N',u:'E',v:'U',val:0,q:0},{n:'E',u:'D',v:'S',val:0,q:0},{n:'W',u:'U',v:'S',val:0,q:0}];
function luckRotM(ax,ay){ const ca=Math.cos(ax),sa=Math.sin(ax),cb=Math.cos(ay),sb=Math.sin(ay); /* Rx(ax)·Ry(ay) */ return [cb,0,sb, sa*sb,ca,-sa*cb, -ca*sb,sa,ca*cb]; }
function luckEase(k){ return k<0?0:k>1?1:1-Math.pow(1-k,3); }
/* рисува заровете: air=false — стъпилите по масата (под пулчетата); air=true — подхвърления (над всичко) */
function luckDrawDice(now,air){ const L=luckL(); if(!L) return; const g=plateGeom(M), a=g.cw*.82, gap=g.cw-a; const ord=[0,1,2].sort((i,j)=>(L.dice[i].r-L.dice[j].r)||(L.dice[i].c-L.dice[j].c));
  ord.forEach(i=>{ const d=L.dice[i]; let an=luckAn[i]; if(an&&now-an.t0>an.dur){ if(an.k==='fall'){ an=luckAn[i]={k:'back',t0:now,dur:700}; } else if(an.k==='roll'&&an.seat){ an=luckAn[i]={k:'seat',t0:now,dur:520}; } else { delete luckAn[i]; an=null; } }
    const up=!!(L.toss&&L.toss.i===i); const [x,y]=luckXY(d.c,d.r);
    if(air){ if(!up||(an&&an.k==='roll')) return; if(!luckAir||luckAir.i!==i||luckAir.t!==L.toss.t) luckAir={i,t:L.toss.t,t0:now}; const k=luckEase((now-luckAir.t0)/380), t=now/1000; const lift=a*(1.55*k+.16*Math.sin(t*3.1)*k); shadowBlob(x+a*.06,y+a*.1,a*(.62-.2*k),a*(.5-.16*k),.5-.2*k);
      luckCube(x,y,a,LUCK_BLANK,{lift,R:luckRotM(t*5.3,t*4.1)}); return; }
    if(up&&!(an&&an.k==='roll')) return;
    if(d.st===3&&!(an&&an.k==='sink')) return;
    const k=an?(now-an.t0)/an.dur:0;
    if(an&&an.k==='roll'&&k>=0){ const e=luckEase(k); shadowBlob(x+a*.07-LUCK_DIR[an.dir][0]*g.cw*(1-e),y+a*.12-LUCK_DIR[an.dir][1]*g.cw*(1-e),a*.66,a*.56,.5); luckCube(x,y,a,luckRollFaces(an),{rot:{d:LUCK_DIR[an.dir],phi:(1-e)*Math.PI/2,gap}}); return; }
    if(an&&an.k==='fall'){ /* търкулва се през ръба и потъва */ const dv=LUCK_DIR[an.dir]; const k1=Math.min(1,k/.24), e=luckEase(k1), k2=Math.max(0,(k-.24)/.4); if(k2>=1) return;
      const fx=an.x+dv[0]*g.cw, fy=an.y+dv[1]*g.cw; ctx.save(); ctx.globalAlpha=1-k2; luckCube(fx,fy,a*(1-.35*k2),luckRollFaces(an),{rot:{d:dv,phi:(1-e)*Math.PI/2,gap},lift:-a*.5*k2}); ctx.restore(); return; }
    if(an&&an.k==='back'){ ctx.save(); ctx.globalAlpha=luckEase(k); shadowBlob(x+a*.07,y+a*.12,a*.66,a*.56,.5*luckEase(k)); luckCube(x,y,a,luckFaces(d.f,d.q,false),{lift:a*.5*(1-luckEase(k))}); ctx.restore(); return; }
    if(an&&an.k==='land'){ const kk=Math.min(1,k/.62); const fall=1-kk*kk, bounce=k>.62?Math.sin((k-.62)/.38*Math.PI)*.12:0; shadowBlob(x+a*.07,y+a*.12,a*(.44+.22*kk),a*(.36+.2*kk),.3+.2*kk); luckCube(x,y,a,luckFaces(d.f,d.q,false),{lift:a*(1.55*fall+bounce)}); return; }
    if(an&&an.k==='sink'){ const e=luckEase(k); ctx.save(); ctx.globalAlpha=1-e*e; luckCube(x,y,a,luckFaces(d.f,d.q,e>.05),{hs:Math.max(.02,1-e)}); ctx.restore(); return; }
    const sk=luckSockAt(d.c,d.r);
    if(d.st===2){ const e=(an&&an.k==='seat')?luckEase(Math.max(0,k)):1; luckCube(x,y,a,luckFaces(d.f,d.q,e>.3),{hs:1-.64*e}); return; }
    shadowBlob(x+a*.07,y+a*.12,a*.66,a*.56,.5);
    if(sk){ /* не пасва: стои върху шиповете и се клати */ const wob=Math.abs(Math.sin(now/260+i*2))*.05; luckCube(x,y,a,luckFaces(d.f,d.q,false),{lift:a*.1,rot:{d:[(i%2)?1:-1,0],phi:wob,gap:0}}); return; }
    luckCube(x,y,a,luckFaces(d.f,d.q,false),{}); }); }

/* ---------- Рисуване: масата ---------- */
function luckSquare(x,y,s){ ctx.beginPath(); const r=s*.1; ctx.moveTo(x-s/2+r,y-s/2); ctx.arcTo(x+s/2,y-s/2,x+s/2,y+s/2,r); ctx.arcTo(x+s/2,y+s/2,x-s/2,y+s/2,r); ctx.arcTo(x-s/2,y+s/2,x-s/2,y-s/2,r); ctx.arcTo(x-s/2,y-s/2,x+s/2,y-s/2,r); ctx.closePath(); }
/* гнездо: вдлъбнат квадрат с кант от кост и толкова шипа, колкото е числото му */
function luckDrawSock0(s,g,now,L){ const [x,y]=luckXY(s.c,s.r), w=g.cw, sz=w*.88; const di=luckDieAt(L,s.c,s.r,-1); const seated=di>=0&&L.dice[di].st===2;
  ctx.save();
  if(luckItemsOk()){ /* от картинката се взима само вдлъбнатината с канта; рамката ѝ е самата маса */ const c=LUCK_IT.sock, d=w*.98; ctx.drawImage(luckItems,(c%4)*256+34,Math.floor(c/4)*256+34,188,188,x-d/2,y-d/2,d,d); if(seated){ luckSquare(x,y,sz); ctx.lineWidth=w*.035; ctx.strokeStyle='rgba(255,214,150,.9)'; ctx.stroke(); } } else {
  luckSquare(x,y,sz); const gr=ctx.createLinearGradient(x,y-sz/2,x,y+sz/2); gr.addColorStop(0,'rgb(9,15,17)'); gr.addColorStop(.35,'rgb(22,34,36)'); gr.addColorStop(1,'rgb(30,46,48)'); ctx.fillStyle=gr; ctx.fill();
  ctx.lineWidth=w*.045; ctx.strokeStyle=seated?'rgb(255,214,150)':'rgb(202,192,166)'; ctx.stroke();
  ctx.save(); luckSquare(x,y,sz); ctx.clip(); const ig=ctx.createLinearGradient(x,y-sz/2,x,y-sz/2+sz*.3); ig.addColorStop(0,'rgba(0,0,0,.6)'); ig.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=ig; ctx.fillRect(x-sz/2,y-sz/2,sz,sz*.3);
  const jg=ctx.createLinearGradient(x-sz/2,y,x-sz/2+sz*.26,y); jg.addColorStop(0,'rgba(0,0,0,.5)'); jg.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=jg; ctx.fillRect(x-sz/2,y-sz/2,sz*.26,sz); ctx.restore(); }
  if(di<0||(L.toss&&L.toss.i===di)){ (LUCK_PIPS[s.n]||[]).forEach(p=>{ const px=x+(p[0]-.5)*sz*.92, py=y+(p[1]-.5)*sz*.92, r=w*.066;
      ctx.fillStyle='rgba(0,0,0,.55)'; ctx.beginPath(); ctx.ellipse(px+r*.5,py+r*.7,r*1.05,r*.95,0,0,7); ctx.fill();
      const sg=ctx.createRadialGradient(px-r*.35,py-r*.4,r*.1,px,py,r); sg.addColorStop(0,'rgb(236,228,204)'); sg.addColorStop(1,'rgb(150,140,116)'); ctx.fillStyle=sg; ctx.beginPath(); ctx.arc(px,py,r,0,7); ctx.fill(); }); }
  if(seated){ ctx.globalCompositeOperation='lighter'; const pu=.55+.2*Math.sin(now/520+s.c); const gg=ctx.createRadialGradient(x,y,w*.2,x,y,w*1.05); gg.addColorStop(0,`rgba(255,196,110,${.2*pu})`); gg.addColorStop(1,'rgba(255,170,80,0)'); ctx.fillStyle=gg; ctx.fillRect(x-w*1.1,y-w*1.1,w*2.2,w*2.2); }
  ctx.restore(); }
/* плоча с лапа */
function luckDrawPlate0(c,r,g,now,hot){ const [x,y]=luckXY(c,r), w=g.cw, sz=w*.86;
  if(luckItemsOk()){ ctx.save(); luckSprite('paw',x,y,w*.9); if(hot){ ctx.globalCompositeOperation='lighter'; const gg=ctx.createRadialGradient(x,y,w*.1,x,y,w*.9); gg.addColorStop(0,`rgba(255,236,190,${.22+.1*Math.sin(now/160)})`); gg.addColorStop(1,'rgba(255,236,190,0)'); ctx.fillStyle=gg; ctx.fillRect(x-w,y-w,w*2,w*2); } ctx.restore(); return; }
  ctx.save(); luckSquare(x,y,sz); const gr=ctx.createLinearGradient(x-sz/2,y-sz/2,x+sz/2,y+sz/2); gr.addColorStop(0,'rgb(186,180,164)'); gr.addColorStop(1,'rgb(150,144,128)'); ctx.fillStyle=gr; ctx.fill(); ctx.lineWidth=w*.03; ctx.strokeStyle='rgba(60,54,44,.85)'; ctx.stroke();
  luckSquare(x,y,sz*.9); ctx.lineWidth=w*.012; ctx.strokeStyle='rgba(255,250,236,.35)'; ctx.stroke();
  const paw=(ox,oy)=>{ ctx.beginPath(); ctx.ellipse(x+ox,y+w*.1+oy,w*.17,w*.14,0,0,7); [[-.2,-.1,.07,-.4],[-.075,-.2,.075,-.1],[.075,-.2,.075,.1],[.2,-.1,.07,.4]].forEach(t=>{ ctx.moveTo(x+ox+w*t[0]+w*t[2],y+oy+w*t[1]); ctx.ellipse(x+ox+w*t[0],y+oy+w*t[1],w*t[2],w*t[2]*1.25,t[3],0,7); }); };
  ctx.fillStyle='rgba(255,250,236,.4)'; paw(w*.012,w*.016); ctx.fill(); ctx.fillStyle='rgb(88,82,70)'; paw(0,0); ctx.fill();
  if(hot){ ctx.globalCompositeOperation='lighter'; const gg=ctx.createRadialGradient(x,y,w*.1,x,y,w*.9); gg.addColorStop(0,`rgba(255,236,190,${.22+.1*Math.sin(now/160)})`); gg.addColorStop(1,'rgba(255,236,190,0)'); ctx.fillStyle=gg; ctx.fillRect(x-w,y-w,w*2,w*2); }
  ctx.restore(); }
/* око на Къщата: стъклена леща в пода; f е колко е светнало */
function luckDrawEye0(j,g,now,L){ const e=LUCK_EYES[j]; const [x,y]=luckXY(e[0],e[1]), w=g.cw, r=w*(luckItemsOk()?.29:.25); const lit=luckLit(L); let f=Math.max(0,Math.min(1,lit-j)); let col='255,170,60';
  if(L.done>0){ f=.75+.25*Math.sin(now/380+j*.9); col='150,235,215'; } else if(L.done<0){ f=.7+.3*Math.sin(now/240+j*1.3); col='255,110,50'; }
  ctx.save(); ctx.fillStyle='rgba(0,0,0,.5)'; ctx.beginPath(); ctx.arc(x+r*.12,y+r*.16,r*1.2,0,7); ctx.fill();
  ctx.fillStyle='rgb(200,190,164)'; ctx.beginPath(); ctx.arc(x,y,r*1.18,0,7); ctx.fill();
  const sp=luckItemsOk();
  if(sp){ luckSprite('eye0',x,y,r*2.08); if(f>0&&!L.done){ ctx.globalAlpha=Math.min(1,f); luckSprite('eye1',x,y,r*2.08); ctx.globalAlpha=1; } }
  else { const dg=ctx.createRadialGradient(x-r*.3,y-r*.35,r*.1,x,y,r); dg.addColorStop(0,'rgb(64,86,82)'); dg.addColorStop(1,'rgb(12,20,20)'); ctx.fillStyle=dg; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fill(); }
  if(f>0){ if(!sp||L.done){ const ag=ctx.createRadialGradient(x,y,0,x,y,r); ag.addColorStop(0,`rgba(255,246,214,${.95*f})`); ag.addColorStop(.5,`rgba(${col},${.9*f})`); ag.addColorStop(1,`rgba(${col},${.35*f})`); ctx.globalAlpha=sp?.7:1; ctx.fillStyle=ag; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fill(); ctx.globalAlpha=1; }
    ctx.globalCompositeOperation='lighter'; const hg=ctx.createRadialGradient(x,y,r*.6,x,y,r*3); hg.addColorStop(0,`rgba(${col},${.32*f})`); hg.addColorStop(1,`rgba(${col},0)`); ctx.fillStyle=hg; ctx.fillRect(x-r*3,y-r*3,r*6,r*6); ctx.globalCompositeOperation='source-over'; }
  if(!sp){ ctx.fillStyle='rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(x-r*.34,y-r*.4,r*.24,r*.13,-.6,0,7); ctx.fill(); } ctx.restore(); }
/* кула от големи жетони: базалт, рог или стъкло */
/* кулата от картинката: отместване на центъра ѝ спрямо клетката и големина, в клетки */
const LUCK_STK=[-.089,-.125,1];
const LUCK_CHIP=[{a:'rgb(58,60,68)',b:'rgb(24,25,30)',s:'rgba(200,204,214,.5)',t:'rgba(160,166,180,.5)'},{a:'rgb(214,160,78)',b:'rgb(128,82,30)',s:'rgba(255,236,190,.6)',t:'rgba(96,58,18,.55)'},{a:'rgb(96,176,152)',b:'rgb(30,84,74)',s:'rgba(226,255,244,.65)',t:'rgba(18,60,52,.55)'}];
function luckDrawStack(c,r,g){ const [x0,y0]=luckXY(c,r), w=g.cw; const kind=Math.floor(luckHash(c*5+1,r*3+2)*3), n=3+Math.floor(luckHash(c*7,r*11)*3), C=LUCK_CHIP[kind], R=w*.37, th=w*.1;
  if(luckItemsOk()){ /* на картинката кулата е разместена нагоре-наляво; долният жетон ляга в средата на клетката */ shadowBlob(x0+w*.1,y0+w*.14,w*.47,w*.42,.6); luckSprite(['basalt','horn','glass'][kind],x0+w*LUCK_STK[0],y0+w*LUCK_STK[1],w*LUCK_STK[2]); return; }
  shadowBlob(x0+w*.1,y0+w*.14,R*1.25,R*1.1,.6);
  for(let i=0;i<n;i++){ const jx=(luckHash(c*13+i,r*17)-.5)*w*.07, jy=(luckHash(c*19,r*23+i)-.5)*w*.07; const z=i*th; const x=x0+jx-z*LUCK_OX, y=y0+jy-z*LUCK_OY, xt=x-th*LUCK_OX, yt=y-th*LUCK_OY;
    ctx.fillStyle=C.b; ctx.beginPath(); ctx.arc(x,y,R,0,7); ctx.arc(xt,yt,R,0,7); ctx.fill(); ctx.beginPath(); ctx.moveTo(x-R*.9,y+R*.44); ctx.lineTo(xt-R*.9,yt+R*.44); ctx.lineTo(xt+R*.44,yt-R*.9); ctx.lineTo(x+R*.44,y-R*.9); ctx.closePath(); ctx.fill();
    const gr=ctx.createRadialGradient(xt-R*.3,yt-R*.35,R*.1,xt,yt,R); gr.addColorStop(0,C.a); gr.addColorStop(1,C.b); ctx.fillStyle=gr; ctx.beginPath(); ctx.arc(xt,yt,R,0,7); ctx.fill();
    ctx.strokeStyle=C.t; ctx.lineWidth=w*.02; ctx.beginPath(); ctx.arc(xt,yt,R*.97,0,7); ctx.stroke();
    if(i===n-1){ const a0=luckHash(c,r)*6.28; ctx.strokeStyle=C.s; ctx.lineWidth=w*.05; for(let s=0;s<6;s++){ const a=a0+s*1.0472; ctx.beginPath(); ctx.arc(xt,yt,R*.86,a,a+.3); ctx.stroke(); }
      ctx.lineWidth=w*.016; ctx.beginPath(); ctx.arc(xt,yt,R*.58,0,7); ctx.stroke(); ctx.fillStyle=C.s; ctx.beginPath(); ctx.ellipse(xt-R*.3,yt-R*.36,R*.22,R*.1,-.6,0,7); ctx.fill(); } } }
function luckDrawGround0(now){ const L=luckL(); if(!L) return; const g=plateGeom(M);
  LUCK_EYES.forEach((e,j)=>luckDrawEye(j,g,now,L));
  LUCK_PLATE.forEach(k=>{ const [c,r]=keyCR(k); const di=luckDieAt(L,c,r,-1); luckDrawPlate(c,r,g,now,!!(L.toss&&di===L.toss.i)); });
  LUCK_SOCK.forEach(s=>luckDrawSock(s,g,now,L)); }
function luckGrid(){ const g=plateGeom(M); ctx.save(); ctx.strokeStyle='rgba(255,255,255,.13)'; ctx.lineWidth=1/cam.s; ctx.beginPath();
  for(let c=0;c<=LUCK_COLS;c++){ const x=g.x0+c*g.cw; ctx.moveTo(x,g.y0); ctx.lineTo(x,g.y0+g.ch*LUCK_ROWS); }
  for(let r=0;r<=LUCK_ROWS;r++){ const y=g.y0+r*g.ch; ctx.moveTo(g.x0,y); ctx.lineTo(g.x0+g.cw*LUCK_COLS,y); }
  ctx.stroke(); ctx.restore(); return true; }
function luckArrow0(x,y,dir,w,col){ const d=LUCK_DIR[dir]; ctx.save(); ctx.translate(x,y); ctx.rotate(Math.atan2(d[1],d[0])); ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(w*.3,0); ctx.lineTo(-w*.12,-w*.24); ctx.lineTo(-w*.04,0); ctx.lineTo(-w*.12,w*.24); ctx.closePath(); ctx.fill(); ctx.restore(); }
function luckDrawUnder(now){ const L=luckL(); if(!L) return; const g=plateGeom(M), w=g.cw;
  /* кулите и заровете, от север на юг, за да се застъпват правилно */
  const things=[]; LUCK_STACK.forEach(k=>{ const [c,r]=keyCR(k); things.push([r,c,0]); }); things.sort((a,b)=>(a[0]-b[0])||(a[1]-b[1])); things.forEach(t=>luckDrawStack(t[1],t[0],g));
  luckDrawDice(now,false);
  if(IS_PLAYER){ /* накъде ще тръгне зарът, ако героят на този екран го бутне */
    if(luckHov>=0&&!L.done&&!L.toss){ const d=L.dice[luckHov], me=typeof MEID==='string'?MEID:''; const t=MS().tokens.find(o=>o.id===me); const dir=t&&d&&d.st<2?luckDirFrom(t,d):null; if(dir){ const dv=LUCK_DIR[dir]; const [x,y]=luckXY(d.c+dv[0],d.r+dv[1]); luckArrow(x,y,dir,w,`rgba(255,246,222,${.5+.2*Math.sin(now/200)})`); } }
    return; }
  /* слой за Водещия: избраният зар със стрелките му */
  const D=luckDm();
  if(luckSel>=0&&L.dice[luckSel]&&L.dice[luckSel].st<2&&!L.done){ const d=L.dice[luckSel]; const [x,y]=luckXY(d.c,d.r); ctx.save(); ctx.strokeStyle='rgba(232,197,108,.95)'; ctx.lineWidth=3/cam.s+1.5; ctx.setLineDash([8,6]); ctx.lineDashOffset=-now/60; ctx.strokeRect(x-w*.48,y-w*.48,w*.96,w*.96); ctx.restore();
    if(d.st===1&&!L.toss) for(const dir in LUCK_DIR){ const dv=LUCK_DIR[dir], nc=d.c+dv[0], nr=d.r+dv[1]; const ok=!luckIn(nc,nr)||(!LUCK_STACK.has(nc+','+nr)&&luckDieAt(L,nc,nr,luckSel)<0&&!tokInCell(nc,nr)); const [ax,ay]=[x+dv[0]*w,y+dv[1]*w]; luckArrow(ax,ay,dir,w,!luckIn(nc,nr)?'rgba(120,200,255,.9)':ok?'rgba(232,197,108,.95)':'rgba(140,140,140,.4)'); } }
  if(D&&D.overlay) D.overlay(now,L,g); }
function luckDrawOver0(now){ luckDrawDice(now,true); }
/* стрелка на избрания зар под тази точка (само при Водещия) */
function luckArrowAt(x,y){ const L=luckL(); if(!L||luckSel<0) return null; const d=L.dice[luckSel]; if(!d||d.st!==1) return null; const g=plateGeom(M); const [dx,dy]=[x-(g.x0+(d.c+.5)*g.cw),y-(g.y0+(d.r+.5)*g.ch)];
  for(const dir in LUCK_DIR){ const dv=LUCK_DIR[dir]; if(Math.abs(dx-dv[0]*g.cw)<g.cw*.5&&Math.abs(dy-dv[1]*g.ch)<g.ch*.5) return dir; } return null; }

/* ---------- Състояние ---------- */
function luckFresh(ms){ if(!ms.luck) ms.luck={v:1,dice:LUCK_HOME.map((h,i)=>({c:h[0],r:h[1],f:LUCK_F0[i].slice(),q:[0,0,0],st:0})),n:0,tempo:LUCK_TEMPO,toss:null,done:0,used:0};
  const L=ms.luck; if(!Array.isArray(L.dice)||L.dice.length!==3) L.dice=LUCK_HOME.map((h,i)=>({c:h[0],r:h[1],f:LUCK_F0[i].slice(),q:[0,0,0],st:0}));
  L.dice.forEach((d,i)=>{ if(!Array.isArray(d.f)||d.f.length!==3) d.f=LUCK_F0[i].slice(); if(!Array.isArray(d.q)||d.q.length!==3) d.q=[0,0,0]; if(!(d.st>=0&&d.st<=3)) d.st=0; if(!luckIn(d.c,d.r)){ d.c=LUCK_HOME[i][0]; d.r=LUCK_HOME[i][1]; } });
  if(typeof L.n!=='number') L.n=0; if(typeof L.tempo!=='number') L.tempo=LUCK_TEMPO; if(L.toss===undefined) L.toss=null; if(typeof L.done!=='number') L.done=0; if(typeof L.used!=='number') L.used=0; }
/* началото на герой i: в южния край на масата, пред мостчето; никой не започва в съседство със зар */
function luckStart(i){ const P=[[5,16],[6,16],[7,16],[4,15],[6,15],[8,15],[5,15]][i%7]; return [LUCK_GEO.x0+(P[0]+.5)*(LUCK_GEO.x1-LUCK_GEO.x0)/LUCK_COLS, LUCK_GEO.y0+(P[1]+.5)*(LUCK_GEO.y1-LUCK_GEO.y0)/LUCK_ROWS]; }

/* ============================================================
   Листовете: новият вид на ефектите в Стаята на късмета
   Светлините, блясъците, плисъкът, прахът и костените дреболии се рисуват от листове: свои (assets/luck_fx_*.webp) и копия на общите
   fx_* на Броренторм. Ядрото не дава общите листове на храмовете (fxS връща null), затова тук има свое зареждане; рисува се с
   fxC/fxR на ядрото (с по-малките копия за далечен изглед). Докато някой лист го няма, неговият ефект се рисува по стария начин
   (функциите с 0 накрая); щом листът дойде, следващият кадър вече е с новия вид.
   Тук няма правила, само вид: нищо не се пази в общото състояние и нищо не се праща. Звуците, времената и разтърсванията са същите.
   Листовете ги прави assets/src/fx_luck/luck_fx_make.py; този файл се сглобява в maps/luck.js от luck_fx_build.py.
   ============================================================ */
const LUCK_FXN={light:[4,4],bone:[4,2],mark:[3,2]}, LUCK_FXC={puff:[3,3],ring:[2,2],stone:[6,4]}, LUCK_FXS={};
let luckFxQ=0;
function luckSh(n){ const e=LUCK_FXS[n]; return e&&e.ok?e:null; }
function luckFxAll(){ return Object.keys(LUCK_FXN).concat(Object.keys(LUCK_FXC)); }
function luckFxReady(){ return luckFxAll().every(luckSh); }
function luckFxOk(){ for(let i=0;i<arguments.length;i++) if(!luckSh(arguments[i])) return false; return true; }
/* първо идва подложката, после листовете, по два наведнъж. Прекъснато теглене се пробва пак до пет пъти, без да бави следващия лист. */
function luckFxLoad(){ const b=getImg('luck'); if(!b.complete||!b.naturalWidth) return; for(let n;luckFxQ<2&&(n=luckFxAll().find(n=>!LUCK_FXS[n]));) luckFxGet(n); }
function luckFxGet(n){ const d=LUCK_FXN[n]||LUCK_FXC[n], e=LUCK_FXS[n]={ok:0,n:0,c:d[0],r:d[1],m:[],t:{}}, i=new Image(), src='assets/'+(LUCK_FXN[n]?'luck_fx_':'fx_')+n+'.webp'; let run=1; luckFxQ++; const next=()=>{ if(run){ run=0; luckFxQ--; luckFxLoad(); } };
  /* пази се като платно: от <img> всяко рисуване е няколко пъти по-скъпо */
  const done=()=>{ if(i.naturalWidth){ const c=document.createElement('canvas'); c.width=i.naturalWidth; c.height=i.naturalHeight; c.getContext('2d').drawImage(i,0,0); e.im=c; e.w=c.width/d[0]; e.h=c.height/d[1]; e.ok=1; } next(); };
  i.onload=()=>{ if(i.decode) i.decode().then(done,done); else done(); }; i.onerror=()=>{ next(); if(++e.n<5) setTimeout(()=>{ i.src=src+'?'+e.n; },1500*e.n); }; i.src=src; }
/* оцветено копие на лист: белите светлини и сивият прах се умножават по цвета. hard — два пъти по-плътно копие: една малка рисунка вместо две големи една върху друга */
function luckTint(n,col,hard){ const e=luckSh(n); if(!e) return null; const key=hard?col+'*':col; let q=e.t[key]; if(!q){ const c=document.createElement('canvas'); c.width=e.im.width; c.height=e.im.height; const g=c.getContext('2d'); g.drawImage(e.im,0,0); g.globalCompositeOperation='multiply'; g.fillStyle=`rgb(${col})`; g.fillRect(0,0,c.width,c.height); g.globalCompositeOperation='destination-in'; g.drawImage(e.im,0,0); if(hard){ g.globalCompositeOperation='source-over'; g.drawImage(c,0,0); } q=e.t[key]={ok:1,im:c,w:e.w,h:e.h,c:e.c,m:[]}; } return q; }
/* листът с предметите като платно с по-малки копия: рисува се като листовете (по-леко от <img>, по-чисто отдалеч) */
let luckItE=null, luckItN=0;
/* прекъснато теглене на листа с предметите се пробва пак, както листовете с ефекти */
luckItems.onerror=()=>{ if(++luckItN<5) setTimeout(()=>{ luckItems.src='assets/luck_items.png?v='+(window.BUILD||'0')+'&r='+luckItN; },1500*luckItN); };
function luckIt(){ if(luckItE) return luckItE; if(!luckItemsOk()) return null; const c=document.createElement('canvas'); c.width=luckItems.naturalWidth; c.height=luckItems.naturalHeight; c.getContext('2d').drawImage(luckItems,0,0); return luckItE={ok:1,im:c,w:256,h:256,c:4,m:[],t:{}}; }
function luckSprite(k,x,y,s){ const e=luckIt(); if(!e) return luckSprite0(k,x,y,s); const d=s*256/248; fxC(e,LUCK_IT[k],x-d/2,y-d/2,d,d); }
/* клетка i от лист e, вписана в квадрат със страна s около (x,y), със сила al */
function luckSp(e,i,x,y,s,al){ if(!e||al<=.004) return; const a0=ctx.globalAlpha; ctx.globalAlpha=a0*(al>1?1:al); fxC(e,i,x-s/2,y-s/2,s,s); ctx.globalAlpha=a0; }
/* завъртяна клетка: само люспите в ударите и показалецът на играча */
function luckSpR(e,i,x,y,s,rot,al){ if(!e||al<=.004) return; const a0=ctx.globalAlpha; fxR(e,i,x,y,s,s,rot,a0*(al>1?1:al)); ctx.globalAlpha=a0; }
/* сила във времето: расте от a до b, държи до c, гасне до d */
function luckEnv(k,a,b,c,d){ return k<=a||k>=d?0:k<b?(k-a)/(b-a):k>c?(d-k)/(d-c):1; }

/* --- масата --- */
function luckDrawGround(now){ luckFxLoad(); luckDrawGround0(now); }
/* око на Къщата: костен обков, стъклена леща, а светлината му пада по плочата наоколо */
function luckDrawEye(j,g,now,L){ const B=luckSh('bone'), K=luckSh('mark'), E=luckIt(); if(!B||!K||!E||!luckSh('light')) return luckDrawEye0(j,g,now,L);
  const e=LUCK_EYES[j]; const [x,y]=luckXY(e[0],e[1]), w=g.cw, r=w*.29; let f=Math.max(0,Math.min(1,luckLit(L)-j)), c=0, col='255,170,60';
  if(L.done>0){ f=.75+.25*Math.sin(now/380+j*.9); c=1; col='150,235,215'; } else if(L.done<0){ f=.7+.3*Math.sin(now/240+j*1.3); c=2; col='255,110,50'; }
  if(f>0) luckSp(luckTint('light',col,1),j%4,x,y,r*6.4,f);
  /* лещата ляга в отвора на обкова и застъпва вътрешния му ръб: иначе обковът скрива ръба на стъклото и незапаленото око прилича на празен пръстен */
  shadowBlob(x+r*.14,y+r*.2,r*1.5,r*1.5,.5);
  luckSp(B,6+(j&1),x,y,r*2.75,1);
  luckSprite('eye0',x,y,r*1.86);
  if(f>0) luckSp(K,c,x,y,r*1.86*256/248*1.28,f); }
/* плоча с лапа: когато зарът виси над нея, издълбаната лапа свети */
function luckDrawPlate(c,r,g,now,hot){ const K=luckSh('mark'), E=luckIt(); if(!K||!E||!luckSh('light')) return luckDrawPlate0(c,r,g,now,hot);
  const [x,y]=luckXY(c,r), w=g.cw; luckSprite('paw',x,y,w*.9);
  if(hot){ const pu=.5+.5*Math.sin(now/160); luckSp(luckTint('light','255,236,190',1),1,x,y,w*2.2,.62+.3*pu); luckSp(luckTint('mark','255,244,214'),3,x,y,w*.9*256/248*1.28,.72+.28*pu); } }
/* гнездо: вдлъбнатина с костен кант и толкова костени шипа, колкото е числото му; легнал зар кара канта да свети */
function luckDrawSock(s,g,now,L){ const B=luckSh('bone'), K=luckSh('mark'), E=luckIt(); if(!B||!K||!E||!luckSh('light')) return luckDrawSock0(s,g,now,L);
  const [x,y]=luckXY(s.c,s.r), w=g.cw, sz=w*.88, d=w*.98; const di=luckDieAt(L,s.c,s.r,-1); const seated=di>=0&&L.dice[di].st===2;
  if(seated){ const pu=.55+.2*Math.sin(now/520+s.c); luckSp(luckTint('light','255,190,110',1),s.n%4,x,y,w*2.1,.66*pu); }
  const im=fxM(E,d*256/188), q=im.width/E.im.width; ctx.drawImage(im,(LUCK_IT.sock*256+34)*q,34*q,188*q,188*q,x-d/2,y-d/2,d,d);
  if(di<0||(L.toss&&L.toss.i===di)){ (LUCK_PIPS[s.n]||[]).forEach((p,i)=>{ const px=x+(p[0]-.5)*sz*.92, py=y+(p[1]-.5)*sz*.92, r=w*.072; shadowBlob(px+r*.5,py+r*.7,r*1.3,r*1.2,.6); luckSp(B,(i+s.n)%4,px,py,r*2.2,1); }); }
  if(seated){ const pu=.55+.2*Math.sin(now/520+s.c); luckSp(luckTint('mark','255,214,150'),4,x,y,d*1.28,.5+.6*pu); } }
/* накъде ще тръгне зарът (екранът на играч): костен показалец вместо начертана стрелка. Стрелките на Водещия са без промяна. */
function luckArrow(x,y,dir,w,col){ const B=IS_PLAYER?luckSh('bone'):null; if(!B) return luckArrow0(x,y,dir,w,col); const d=LUCK_DIR[dir], m=/,\s*([\d.]+)\)\s*$/.exec(col), al=m?Math.min(1,+m[1]+.25):1;
  shadowBlob(x+w*.04,y+w*.06,w*.3,w*.3,.45*al); luckSpR(B,4,x,y,w*.6,Math.atan2(d[1],d[0]),al); }
/* подхвърленият зар: около него се носят прашинки. Не се въртят (завъртяното рисуване тежи на телефон): четирите ленти се преливат една в друга */
function luckDrawOver(now){ const L=luckL(), T=L&&L.toss?luckTint('light','236,226,200',1):null;
  if(T){ const d=L.dice[L.toss.i], an=luckAn[L.toss.i]; if(d&&!(an&&an.k==='roll')){ const g=plateGeom(M), a=g.cw*.82, [x,y]=luckXY(d.c,d.r), z=a*2.05, cx=x-z*LUCK_OX, cy=y-z*LUCK_OY, t=now/1000;
      const ph=t*1.6, i=Math.floor(ph), fr=ph-i; luckSp(T,12+i%4,cx,cy,a*2.5,.9*(1-fr)); luckSp(T,12+(i+1)%4,cx,cy,a*2.5,.9*fr); } }
  luckDrawDice(now,true); }

/* --- кратките изблици: всеки е запис в ANIM от вид luck_fx; o.k казва кой --- */
const LUCK_DUST='206,200,184', LUCK_FOAM='225,244,255';
function luckChips(a,k,n,sc){ const S=luckTint('stone','168,186,182'); if(!S) return; const w=a.o.w, e=luckEase(k), h=fxH(a.x,a.y);
  for(let i=0;i<n;i++){ const an=(h%63)/10+i*6.283/n+((h>>i)&3)*.21, ds=w*sc*(.4+(1+((h+i*7)%5)*.12)*e); luckSpR(S,(h+i*5)%24,a.x+Math.cos(an)*ds,a.y+Math.sin(an)*ds*.86,w*sc*(.2-.05*k),an*2+k*(5+i),Math.min(1,(1-k)*2.4)); } }
function luckPuffs(a,k,n,sc,col,al){ const P=luckTint('puff',col); if(!P) return; const w=a.o.w, e=luckEase(k), h=fxH(a.x,a.y);
  for(let i=0;i<n;i++){ const an=(h%63)/10+i*6.283/n, ds=w*sc*(.42+.62*e); luckSp(P,(h+i)%3,a.x+Math.cos(an)*ds,a.y+Math.sin(an)*ds*.86,w*sc*(.6+.5*e),al*Math.pow(1-k,1.5)); } }
const LUCK_FXD={
  /* зарът се прекатурва и тупва: прах изпод предния му ръб */
  kick:{ u(a,k){ const P=luckTint('puff',LUCK_DUST); if(!P) return; const w=a.o.w, D=LUCK_DIR[a.o.d]||[0,1], e=luckEase(k);
    for(let i=0;i<2;i++){ const s=i?1:-1, px=a.x+D[0]*w*(.44+.2*e)-D[1]*s*w*.24, py=a.y+D[1]*w*(.44+.2*e)+D[0]*s*w*.24; luckSp(P,(fxH(a.x,a.y)+i)%3,px,py,w*(.4+.36*e),.42*(1-k)); } } },
  /* подхвърлен зар пада на плочата: ударен пръстен, прах и откъртени люспи от масата */
  slam:{ u(a,k){ const w=a.o.w, e=luckEase(k); luckSp(luckTint('ring',LUCK_DUST),fxH(a.x,a.y)%4,a.x,a.y,w*(1+1.3*e),.6*(1-k)); luckPuffs(a,k,5,1,LUCK_DUST,.5); },
         o(a,k){ luckChips(a,k,4,1); } },
  /* плочата подхвърля зара: блясък по лапата и пръстен прах */
  burst:{ u(a,k){ const w=a.o.w, e=luckEase(k), c='236,226,200'; luckSp(luckTint('ring',c),fxH(a.x,a.y)%4,a.x,a.y,w*(.8+1.1*e),.5*(1-k)); luckSp(luckTint('light',c,1),4+fxH(a.x,a.y)%4,a.x,a.y,w*(1.3+.6*k),.8*luckEnv(k,0,.12,.25,.8)); } },
  /* зар ляга в гнездото: топъл блясък, пръстен и прашинки, които се вдигат */
  seat:{ u(a,k){ const w=a.o.w, e=luckEase(k); luckSp(luckTint('ring','255,214,150'),fxH(a.x,a.y)%4,a.x,a.y,w*(.9+1.2*e),.6*(1-k)); },
         o(a,k){ const w=a.o.w, T=luckTint('light','255,214,150',1); luckSp(T,4+fxH(a.x,a.y)%4,a.x,a.y,w*(1.9+.8*k),luckEnv(k,0,.1,.25,.7)); const m=luckEnv(k,.05,.25,.6,1); luckSp(T,12+fxH(a.x,a.y)%4,a.x,a.y-w*.35*k,w*(1.7+.5*k),m); } },
  /* око светва (кехлибар), победа (морскозелено) или Къщата прибира (червено): блясък и пръстен в цвета му */
  eye:{ u(a,k){ const w=a.o.w, e=luckEase(k); luckSp(luckTint('ring',a.o.c),fxH(a.x,a.y)%4,a.x,a.y,w*(.7+.9*e),.55*(1-k)); },
        o(a,k){ const w=a.o.w; luckSp(luckTint('light',a.o.c,1),4+(fxH(a.x,a.y)+1)%4,a.x,a.y,w*(1.1+.6*k),.85*luckEnv(k,0,.1,.25,.75)); } },
  /* победа: над всяко гнездо се вдигат прашинки */
  motes:{ o(a,k){ const w=a.o.w, T=luckTint('light',a.o.c,1), h=fxH(a.x,a.y); const m=luckEnv(k,0,.15,.6,1); luckSp(T,12+h%4,a.x,a.y-w*.5*k,w*(1.7+.7*k),m); luckSp(T,4+h%4,a.x,a.y,w*(1.4+.6*k),.8*luckEnv(k,0,.08,.2,.5)); } },
  /* Къщата прибира зар: тъмна мъгла го поглъща */
  sink:{ u(a,k){ const w=a.o.w, e=luckEase(k); luckSp(luckTint('ring','40,34,30'),fxH(a.x,a.y)%4,a.x,a.y,w*(.9+.9*e),.5*(1-k)); },
         o(a,k){ const w=a.o.w, e=luckEase(k), P=luckTint('puff','30,25,22',1), h=fxH(a.x,a.y), m=.85*luckEnv(k,0,.2,.7,1); luckSp(P,3+h%3,a.x-w*.06,a.y-w*.12,w*(1+.7*e),m); luckSp(P,3+(h+1)%3,a.x+w*.1,a.y-w*.02,w*(.7+.6*e),m*.7); } },
  /* зар отскача и удря стоящия до плочата: прах и люспи около героя */
  hit:{ u(a,k){ luckPuffs(a,k,3,.8,LUCK_DUST,.5); },
        o(a,k){ luckChips(a,k,3,.75); } },
  /* Къщата връща зара на плочата му: воден прах и пяна, която се разнася */
  back:{ u(a,k){ const w=a.o.w, e=luckEase(k); luckSp(luckTint('light',LUCK_FOAM),11,a.x,a.y,w*(1.1+.7*e),.5*(1-k)); luckPuffs(a,k,2,.7,'220,230,228',.36); } }
};
Object.assign(ANIMD,{ luck_fx:{ under:(a,k,now)=>{ const f=LUCK_FXD[a.o.k]; if(f&&f.u) f.u(a,k,now); }, over:(a,k,now)=>{ const f=LUCK_FXD[a.o.k]; if(f&&f.o) f.o(a,k,now); } } });
/* зар пада във водата: корона от пръски, после пяна, която се разнася и разкъсва */
const LUCK_SPLASH0=ANIMD.luck_splash.over;
ANIMD.luck_splash.over=(a,k,now)=>{ const T=luckTint('light',LUCK_FOAM,1); if(!T) return LUCK_SPLASH0(a,k,now); const w=a.o.w||60;
  luckSp(T,10,a.x,a.y,w*(1.5+1.1*luckEase((k-.22)/.6)),.85*luckEnv(k,.22,.36,.55,.86));
  luckSp(T,11,a.x,a.y,w*(2+1*luckEase((k-.5)/.5)),.8*luckEnv(k,.5,.66,.8,1));
  luckSp(T,8,a.x,a.y-w*.1,w*(.8+.8*k/.2),luckEnv(k,0,.03,.1,.22));
  luckSp(T,9,a.x,a.y-w*.16,w*(1.3+.9*luckEase((k-.08)/.4)),luckEnv(k,.08,.16,.3,.5)); };

/* събитията: същите звуци, разтърсвания и движения на заровете (старите функции), плюс рисуваните изблици */
const LUCK_PFX0={}; Object.keys(PFX).forEach(k=>{ if(/^luck_/.test(k)) LUCK_PFX0[k]=PFX[k]; });
function luckFx(k,x,y,w,dur,o){ addAnim('luck_fx',x,y,Object.assign({k,w},o||{}),dur); }
Object.assign(PFX,{
  luck_roll:(x,y,o,w)=>{ LUCK_PFX0.luck_roll(x,y,o,w); later(330,()=>luckFx('kick',x,y,w,560,{d:o.dir})); },
  luck_fall:(x,y,o,w)=>{ LUCK_PFX0.luck_fall(x,y,o,w); later(1900,()=>{ const L=luckL(), d=L&&L.dice[o.i]; if(d&&d.st!==3){ const [hx,hy]=luckXY(d.c,d.r); luckFx('back',hx,hy,w,700); } }); },
  luck_back:(x,y,o,w)=>{ LUCK_PFX0.luck_back(x,y,o,w); const L=luckL(), d=L&&L.dice[o.i]; if(d){ const [hx,hy]=luckXY(d.c,d.r); luckFx('back',hx,hy,w,700); } },
  luck_toss:(x,y,o,w)=>{ LUCK_PFX0.luck_toss(x,y,o,w); luckFx('burst',x,y,w,620); },
  /* вместо праха на ядрото (в храмовете той е в стария си вид) — рисуван удар; без листове остава старият прах */
  luck_land:(x,y,o,w)=>{ luckAn[o.i]={k:'land',t0:performance.now(),dur:460}; later(300,()=>{ sfx('slam'); shake=Math.max(shake,10); if(luckFxOk('puff','ring','stone')) luckFx('slam',x,y,w,950); else landPuff(x,y); }); },
  luck_seat:(x,y,o,w)=>{ LUCK_PFX0.luck_seat(x,y,o,w); later(520,()=>luckFx('seat',x,y,w,1300)); },
  luck_eye:(x,y,o,w)=>{ LUCK_PFX0.luck_eye(x,y,o,w); luckFx('eye',x,y,w,850,{c:'255,176,70'}); },
  luck_win:(x,y,o,w)=>{ LUCK_PFX0.luck_win(x,y,o,w); later(700,()=>{ LUCK_EYES.forEach((e,j)=>{ const [ex,ey]=luckXY(e[0],e[1]); later(j*110,()=>luckFx('eye',ex,ey,w,950,{c:'170,240,225'})); }); LUCK_SOCK.forEach((s,j)=>{ const [sx,sy]=luckXY(s.c,s.r); later(300+j*260,()=>luckFx('motes',sx,sy,w,1900,{c:'190,245,230'})); }); }); },
  luck_house:(x,y,o,w)=>{ LUCK_PFX0.luck_house(x,y,o,w); const L=luckL(); (o.d||[]).forEach(i=>{ const d=L&&L.dice[i]; if(d){ const [dx,dy]=luckXY(d.c,d.r); luckFx('sink',dx,dy,w,1500); } }); LUCK_EYES.forEach((e,j)=>{ const [ex,ey]=luckXY(e[0],e[1]); later(j*70,()=>luckFx('eye',ex,ey,w,900,{c:'255,110,50'})); }); },
  luck_hit:(x,y,o,w)=>{ LUCK_PFX0.luck_hit(x,y,o,w); (o.f||[]).forEach((id,i)=>{ const t=MS().tokens.find(q=>q.id===id); if(t&&tokShown(t)) later(i*60,()=>luckFx('hit',t.x,t.y,w,800)); }); }
});

/* ---------- Регистриране ---------- */
registerMap({
  id:'luck', kind:'battle', order:20,
  tab:'Късметът',
  title:'Стаята на късмета', kicker:'Островът на Котбар', sub:'Маса от камък. Три зара от кост.',
  img:'assets/luck_base.jpg', video:null, vfit:'cover',
  W:1536, H:2270, gridPx:72, grid:true,
  plates:{x0:LUCK_GEO.x0,x1:LUCK_GEO.x1,y0:LUCK_GEO.y0,y1:LUCK_GEO.y1,cols:LUCK_COLS,none:true},
  lights:[], amb:[208,206,200], covers:[], eyes:null, glow:null,
  start:luckStart,
  zones:[{id:'lk1',n:1,name:'Масата',poly:[[0,0],[1,0],[1,1],[0,1]],dm:'Всичко за управление, състоянието на заровете и решението са в раздел „Капани“.'}],
  traps:[],
  hooks:{
    fresh:luckFresh,
    enter(){ luckSel=-1; luckHov=-1; luckAir=null; for(const k in luckAn) delete luckAn[k]; },
    leave(){ luckSel=-1; luckHov=-1; },
    drawGround:luckDrawGround, grid:luckGrid, drawUnder:luckDrawUnder, drawOver:luckDrawOver,
    panel(){ const D=luckDm(); return D?D.panel():'<div class="card" id="luckWait"><p class="muted">Бележките на Водещия се зареждат…</p></div>'; },
    /* кулите и заровете не се прекрачват; извън масата се върви само по мостчетата */
    block(t,k,c,r){ const L=luckL(); if(!L) return false; if(!k) return (c===LUCK_BRIDGE_C&&(r>=LUCK_ROWS||(LUCK_BRIDGE_N&&r<0)))?false:'отпред е водата.'; if(LUCK_STACK.has(k)) return true; return luckDieAt(L,c,r,-1)>=0; },
    hover(x,y,dragging){ const i=dragging?-1:luckDieAtXY(x,y); luckHov=i; if(i>=0) return true; return !IS_PLAYER&&!!luckArrowAt(x,y); },
    click(x,y,e){ const L=luckL(); if(!L) return false; const i=luckDieAtXY(x,y);
      if(IS_PLAYER){ if(i<0) return false; if(L.dice[i].st>=2) return true; luckPlayerPush(i); return true; }
      const dir=luckArrowAt(x,y); if(dir&&i<0){ luckPush(luckSel,dir,{dm:1}); return true; }
      if(i>=0){ luckSelect(i); try{ showPane('traps'); }catch(x){} return true; }
      return false; },
    playerAct(d){ if(d.k!=='luckpush') return; const L=luckL(); if(!L) return; const i=d.i|0; const t=MS().tokens.find(o=>o.id===d.by); const die=L.dice[i]; if(!t||!die){ return; }
      const dir=luckDirFrom(t,die); if(!dir){ pushFx('pmsg',0,0,{txt:`${t.name} не е до зара.`,to:d.cid||''}); return; } luckPush(i,dir,{by:d.by,who:reqWho(d),cid:d.cid||''}); },
    reqLabel(q){ return `<b>${esc(reqWho(q))}</b> иска да бутне зара на ${LUCK_DIRN[q.dir]||'…'}`; },
    reqDenied(q){ return 'Водещият спира ръката ви.'; }
  },
  pend:{ luck_hit:{
    spec(p){ const D=luckDm(); return D?D.hitSpec(p):{icon:'🎲',name:'',col:'#d9cdb0',ab:'Ловкост',dc:'',dmg:'—',dt:'',half:false,eff:'',logDc:false}; },
    kick(p){ return 'Зарът пада на плочата'; },
    anchor(p){ return [p.x,p.y]; },
    fire(p){ const D=luckDm(); if(D) D.hitFire(p); }
  }}
});
