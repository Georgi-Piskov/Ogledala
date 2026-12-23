/* ---------- Кръгът (id self): последната зала. Седем статуи в кръг; Водещият ги събужда и те слизат като копия на героите. ----------
   Договорът е LEVEL-API.md. Всичко тук носи представката self / SELF_. Ядрото не е пипано.

   Какво има:
   - Седем безлики статуи върху постаментите от подложката (рисува ги нивото, защото после слизат). Статуя i ↔ герой PCS[i].
   - „Събуди всички“ / „Събуди“ на статуя: камъкът се пука, от него излиза образът на героя и копието слиза в кръга.
     Копието е обикновено същество (пулче от тип npc), което Водещият мести; образът му е образът на героя, потъмнен, с червен кант и очи.
   - Копията в панела: точки живот (максимумът се вписва от листа на героя), −/+, скрий/покажи, „Падна“.
     Паднало копие се разпада на отломки, които остават на картата.
   - Прикритието е описано в SELF_COV и се рисува само на екрана на Водещия (превключвател).
   - Реплики на Броренторм: чернови + поле за собствена.
   Бойни правила извън това няма — копието ползва листа на своя герой.

   Мерки: SELF_PED, SELF_RING и SELF_COV са в пиксели на ИЗХОДНАТА картинка (assets/src/self_map_gpt_src.jpg, страна SELF_SRC).
   Подложката в играта е същата картинка, увеличена до SELF_W (assets/src/self_make.py). */

const SELF_SRC=1254, SELF_W=1792, SELF_N=28, SELF_K=SELF_W/SELF_SRC;
/* центровете на седемте постамента — правилен седмоъгълник, първият е горе в средата, нататък по часовниковата стрелка */
const SELF_PED=[[627,274],[860,388],[921,641],[769,841],[482,841],[330,641],[391,388]];
const SELF_PEDR=40;
const SELF_POS=['горе','горе вдясно','вдясно','долу вдясно','долу вляво','вляво','горе вляво'];
/* кръгът: център, вътрешен ръб на плетеницата, външен ръб */
const SELF_RING={x:627,y:573,r0:279,r1:333};
/* прикритие: c — t пълно, q три четвърти, h половин; s — c кръг [x,y,r], l легнала колона [x1,y1,x2,y2,полуширина], p многоъгълник */
const SELF_COV=[
 {c:'t',n:'колона',s:'c',p:[128,132,93]},
 {c:'t',n:'колона',s:'c',p:[1121,134,94]},
 {c:'t',n:'колона',s:'c',p:[128,1092,96]},
 {c:'t',n:'колона',s:'c',p:[1124,1092,96]},
 {c:'q',n:'съборена колона',s:'l',p:[862,179,958,222,30]},
 {c:'q',n:'съборена колона',s:'l',p:[201,898,284,958,30]},
 {c:'h',n:'срутена стена',s:'p',p:[[158,297],[196,288],[224,264],[246,250],[284,250],[300,268],[318,272],[318,296],[282,300],[250,322],[200,326],[196,346],[186,374],[192,398],[166,402],[152,372],[158,344]]},
 {c:'h',n:'срутена стена',s:'p',p:[[1001,456],[1028,434],[1112,430],[1116,404],[1154,404],[1154,470],[1010,474]]},
 {c:'h',n:'срутена стена',s:'p',p:[[934,906],[946,889],[1080,887],[1085,926],[1040,937],[940,933]]},
 {c:'h',n:'купа с жар',s:'c',p:[162,620,43]},
 {c:'h',n:'купа с жар',s:'c',p:[1091,620,43]},
 {c:'h',n:'отломка',s:'c',p:[839,160,15]},
 {c:'h',n:'отломка',s:'c',p:[915,252,14]},
 {c:'h',n:'отломка',s:'c',p:[160,859,18]},
 {c:'h',n:'отломка',s:'c',p:[268,1008,20]}
];
const SELF_CC={t:{s:'rgba(255,96,80,.95)',f:'rgba(255,96,80,.08)',m:'пълно'},q:{s:'rgba(255,170,70,.95)',f:'rgba(255,170,70,.07)',m:'¾'},h:{s:'rgba(250,228,110,.9)',f:'rgba(250,228,110,.05)',m:'½'}};

/* копието: име под пулчето, цвят на подставката, очи (части от ширината и височината на образа на героя) */
const SELF_NAME=n=>'Не-'+n;
const SELF_RED='#b3202a';
const SELF_EYES={pc1:[[.406,.185],[.483,.180]],pc2:[[.398,.085],[.464,.081]],pc3:[[.486,.085],[.535,.086]],pc4:[[.448,.073],[.491,.072]],pc5:[[.572,.084]],pc6:[[.451,.068],[.508,.064]],pc7:[[.475,.086],[.531,.0875]]};
const SELF_SH=1.95;                              // ръст на статуята в клетки (по-едра от човек: камъкът е черупка)
const SELF_CRACK=1150, SELF_HOLD=560, SELF_HOP=640, SELF_GAP=230;      // ms: пукане, образът стои, скок от постамента, през колко тръгва следващата статуя
const SELF_AMB0=[152,144,150], SELF_AMB1=[118,96,108];                 // светлината преди и след събуждането

/* Репликите на Броренторм — ЧЕРНОВИ, Георги ги пише. Само „ние“; героите са хапка, парче, храна; никога „ти/вие“.
   g:0 — преди (нищо в тях не издава какво ще стане); g:1 — след събуждането. */
const SELF_LINES=[
 {g:0,n:'Пристигането',t:'Ммм. Стигнаха. Седем хапки, сдъвкани от пътя и още топли. Ние ги усещаме по пода си.'},
 {g:0,n:'Дъното',t:'Тук е дъното ни. Оттук нищо не пада по-надолу. Тук се спира. Тук се чака.'},
 {g:0,n:'Кръгът',t:'Кръгът е стар колкото глада ни. Каквото влезе в него, ние го помним. Всяко парче. Всеки вкус.'},
 {g:0,n:'Вкусът',t:'Ние вкусихме всяка хапка по пътя надолу. Страха ѝ. Гордостта ѝ. Малките ѝ лъжи. Ние знаем какво носи в себе си.'},
 {g:0,n:'Въпросът',t:'Какво търси храната на дъното ни? Нека каже. Ние имаме време. Ние имаме само време.'},
 {g:0,n:'Поканата',t:'Нека хапките влязат в кръга. Нека застанат там, където ги виждаме най-добре.'},
 {g:1,n:'След събуждането',t:'Ето. Хапка срещу хапка. Ние ще изядем онази, която остане.'},
 {g:1,n:'При паднало копие',t:'Едното парче се счупи. Ние не казваме кое беше истинското.'}
];
const SELF_WAKE_LINE='Ние не дъвчем онова, което може да се сдъвче само. Нека всяко парче срещне себе си.';

let selfCov=false; try{ selfCov=localStorage.getItem('br_self_cov')==='1'; }catch(e){}
let selfWake={}, selfRubT={}, selfTxt='', selfDk=0, selfGl=0, selfTick=0, selfLast=0;
const selfArt={st:null,copy:{},eyes:{},tmp:null,im:null,imSrc:null};
/* По желание: картинка на статуята вместо нарисуваната с код — прозрачен фон, фигурата изправена, стъпалата най-долу в средата
   (виж assets/src/self_prompts.txt). Една и съща за седемте. Ако липсва или не се зареди, остава нарисуваната. */
const SELF_OPT={statue:null};      // например 'assets/self_statue.webp'

/* ---------- помощни ---------- */
function selfXY(x,y){ return [x*SELF_K,y*SELF_K]; }
function selfPedXY(i){ return selfXY(SELF_PED[i][0],SELF_PED[i][1]); }
function selfCopyId(i){ return 'self_'+PCS[i].id; }
function selfIdx(t){ if(!t||typeof t.id!=='string'||t.id.indexOf('self_')!==0) return -1; return PCS.findIndex(p=>'self_'+p.id===t.id); }
function selfTok(i){ const id=selfCopyId(i); return MS().tokens.find(t=>t.id===id)||null; }
function selfState(){ const ms=MS(); return ms&&ms.self; }
function selfFresh(ms){ const f=ms.self; const seven=v=>[v,v,v,v,v,v,v];
  if(!f||f.v!==1){ ms.self={v:1,st:seven(0),on:seven(1),mx:seven(0),glow:0,say:1,rub:[]}; return; }
  ['st','on','mx'].forEach(k=>{ if(!Array.isArray(f[k])||f[k].length!==7) f[k]=seven(k==='on'?1:0); }); if(!Array.isArray(f.rub)) f.rub=[]; if(f.say==null) f.say=1; }
/* стои ли статуята на постамента на ТОЗИ екран: и докато камъкът още се пука, и (при играчите) докато копието ѝ е скрито */
function selfStatueUp(i){ const f=selfState(); if(!f) return false; const s=f.st[i]; if(s===0) return true; const wk=selfWake[i]; if(wk&&Date.now()<wk.t0+SELF_CRACK) return true;
  if(IS_PLAYER){ if(s===2){ const t=selfTok(i); if(t&&t.hidden) return true; } if(s===3&&f.rub.some(r=>r.i===i&&r.h)) return true; } return false; }
/* копие, което този екран вижда и което вече е излязло от камъка */
function selfOut(t){ const i=selfIdx(t); if(i<0||!tokShown(t)) return false; const wk=selfWake[i]; return !(wk&&Date.now()<wk.t0+SELF_CRACK); }

/* ---------- образите ---------- */
/* безликата статуя: фигура с качулка, изтрита до гладко — една и съща за седемте */
function selfStatueFrom(im){ const h=Math.min(720,im.naturalHeight), w=Math.max(1,Math.round(im.naturalWidth*h/im.naturalHeight)); const c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d'); g.imageSmoothingQuality='high'; g.drawImage(im,0,0,w,h);
  const s=document.createElement('canvas'); s.width=w; s.height=h; const gs=s.getContext('2d'); gs.drawImage(c,0,0); gs.globalCompositeOperation='source-in'; gs.fillStyle='#050406'; gs.fillRect(0,0,w,h); return {c,sil:s,w,h,ax:.5,ay:.975,img:1}; }
function selfStatueArt(){ if(SELF_OPT.statue&&selfArt.imSrc!==SELF_OPT.statue){ selfArt.imSrc=SELF_OPT.statue; const im=new Image(); im.onload=()=>{ if(selfArt.imSrc!==im.dataset.src) return; try{ selfArt.st=selfStatueFrom(im); }catch(e){ console.warn('self: картинката на статуята не стана',e); } }; im.onerror=()=>console.warn('self: липсва',im.dataset.src); im.dataset.src=SELF_OPT.statue; im.src=SELF_OPT.statue; }
  if(selfArt.st) return selfArt.st; const w=240,h=360,q=2; const c=document.createElement('canvas'); c.width=w*q; c.height=h*q; const g=c.getContext('2d'); g.scale(q,q); const R=prng(7741);
  const body=()=>{ g.beginPath(); g.moveTo(120,8); g.bezierCurveTo(154,8,166,40,161,70); g.bezierCurveTo(188,80,198,104,194,140); g.bezierCurveTo(191,190,187,236,197,300); g.lineTo(202,345);
    g.bezierCurveTo(160,356,80,356,38,345); g.lineTo(43,300); g.bezierCurveTo(53,236,49,190,46,140); g.bezierCurveTo(42,104,52,80,79,70); g.bezierCurveTo(74,40,86,8,120,8); g.closePath(); };
  body(); let lg=g.createLinearGradient(40,0,200,0); lg.addColorStop(0,'#aaa390'); lg.addColorStop(.42,'#888170'); lg.addColorStop(1,'#48443b'); g.fillStyle=lg; g.fill();
  g.save(); body(); g.clip();
  lg=g.createLinearGradient(0,0,0,h); lg.addColorStop(0,'rgba(255,244,214,.16)'); lg.addColorStop(.45,'rgba(0,0,0,0)'); lg.addColorStop(1,'rgba(20,14,8,.5)'); g.fillStyle=lg; g.fillRect(0,0,w,h);
  /* гънки на робата */
  [[70,96,60,330],[96,150,84,340],[120,186,120,346],[146,150,158,340],[172,96,182,330]].forEach(([x0,y0,x1,y1],n)=>{ const bx=(x0+x1)/2+(n-2)*5;
    g.strokeStyle='rgba(26,22,18,.3)'; g.lineWidth=3; g.beginPath(); g.moveTo(x0,y0); g.quadraticCurveTo(bx,(y0+y1)/2,x1,y1); g.stroke();
    g.strokeStyle='rgba(255,250,235,.13)'; g.lineWidth=1.6; g.beginPath(); g.moveTo(x0-3,y0); g.quadraticCurveTo(bx-3,(y0+y1)/2,x1-3,y1); g.stroke(); });
  /* ръкави и сключени ръце */
  g.strokeStyle='rgba(26,22,18,.34)'; g.lineWidth=3; g.beginPath(); g.moveTo(58,108); g.quadraticCurveTo(70,160,104,176); g.moveTo(182,108); g.quadraticCurveTo(170,160,136,176); g.stroke();
  g.fillStyle='#938c7a'; g.strokeStyle='rgba(26,22,18,.5)'; g.lineWidth=1.6; g.beginPath(); g.ellipse(112,176,16,10,-.2,0,7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(128,178,16,10,.2,0,7); g.fill(); g.stroke();
  /* отворът на качулката и гладкото място, където е било лицето */
  let rg=g.createRadialGradient(118,56,2,120,58,30); rg.addColorStop(0,'#57534a'); rg.addColorStop(1,'#2c2a25'); g.fillStyle=rg; g.beginPath(); g.ellipse(120,58,24,30,0,0,7); g.fill();
  rg=g.createRadialGradient(114,52,2,120,60,24); rg.addColorStop(0,'#9d9684'); rg.addColorStop(1,'#6f6a5c'); g.fillStyle=rg; g.beginPath(); g.ellipse(120,61,16,21,0,0,7); g.fill();
  g.strokeStyle='rgba(40,36,30,.35)'; g.lineWidth=2.4; g.lineCap='round'; g.beginPath(); g.moveTo(113,48); g.quadraticCurveTo(121,62,116,78); g.stroke();
  /* ерозия: точки, ямки, пукнатини, мъх */
  for(let n=0;n<1700;n++){ const x=R()*w,y=R()*h,s=.5+R()*2.2; g.fillStyle=R()<.6?`rgba(18,14,10,${.06+R()*.16})`:`rgba(255,244,214,${.04+R()*.12})`; g.fillRect(x,y,s,s); }
  for(let n=0;n<44;n++){ const x=40+R()*160,y=20+R()*320,s=2+R()*6; g.fillStyle=n%3?`rgba(18,14,10,${.1+R()*.16})`:`rgba(120,104,70,${.1+R()*.12})`; g.beginPath(); g.ellipse(x,y,s,s*(.5+R()*.5),R()*3,0,7); g.fill(); }
  g.strokeStyle='rgba(20,16,12,.55)'; g.lineWidth=1.3; g.lineJoin='round';
  [[150,84],[66,210],[150,250]].forEach(([x,y])=>{ g.beginPath(); g.moveTo(x,y); let a=R()*6; for(let k=0;k<5;k++){ a+=(R()-.5)*1.4; x+=Math.cos(a)*11; y+=Math.abs(Math.sin(a))*13; g.lineTo(x,y); } g.stroke(); });
  lg=g.createLinearGradient(0,290,0,350); lg.addColorStop(0,'rgba(70,92,40,0)'); lg.addColorStop(1,'rgba(70,92,40,.3)'); g.fillStyle=lg; g.fillRect(0,290,w,60);
  g.restore(); body(); g.strokeStyle='rgba(22,20,17,.92)'; g.lineWidth=3; g.lineJoin='round'; g.stroke();
  const s=document.createElement('canvas'); s.width=c.width; s.height=c.height; const gs=s.getContext('2d'); gs.drawImage(c,0,0); gs.globalCompositeOperation='source-in'; gs.fillStyle='#050406'; gs.fillRect(0,0,s.width,s.height);
  return selfArt.st={c,sil:s,w:c.width,h:c.height,ax:.5,ay:.972}; }
/* статуята, докато се пука: пукнатините са само върху камъка, през тях излиза червена светлина */
function selfCrackArt(i,kc){ const A=selfStatueArt(); const c=selfArt.tmp||(selfArt.tmp=document.createElement('canvas')); if(c.width!==A.w||c.height!==A.h){ c.width=A.w; c.height=A.h; }
  const g=c.getContext('2d'); g.globalCompositeOperation='source-over'; g.globalAlpha=1; g.clearRect(0,0,A.w,A.h); g.drawImage(A.c,0,0); g.globalCompositeOperation='source-atop';
  const L=crackSet(9100+i*131,8,6); const cx=A.w*.5, cy=A.h*.44, sc=A.h*.46; g.lineCap='round'; g.lineJoin='round';
  const path=()=>{ g.beginPath(); L.forEach(ln=>{ const n=ln.length-1, up=kc*n; g.moveTo(cx+ln[0][0]*sc,cy+ln[0][1]*sc*1.5);
    for(let k=1;k<=n;k++){ if(k-1>=up) break; let px=ln[k][0],py=ln[k][1]; if(k>up){ const t=up-(k-1); px=ln[k-1][0]+(px-ln[k-1][0])*t; py=ln[k-1][1]+(py-ln[k-1][1])*t; } g.lineTo(cx+px*sc,cy+py*sc*1.5); } }); };
  g.strokeStyle=`rgba(255,64,36,${.3+.5*kc})`; g.lineWidth=A.w*(.022+.03*kc); path(); g.stroke(); g.strokeStyle='rgba(24,14,10,.92)'; g.lineWidth=A.w*.011; path(); g.stroke();
  g.strokeStyle=`rgba(255,214,170,${.25+.7*kc*kc})`; g.lineWidth=A.w*.005; path(); g.stroke();
  g.fillStyle=`rgba(255,56,28,${.26*kc*kc})`; g.fillRect(0,0,A.w,A.h); g.globalCompositeOperation='source-over'; return c; }
/* образът на копието: образът на героя от ядрото (BBS/BBI), потъмнен, с червен кант и очи; влиза в BBS като фигура на пулчето self_pcN */
function selfMakeCopy(i){ const pc=PCS[i], id=selfCopyId(i); if(selfArt.copy[id]) return; if(typeof BBS==='undefined'||typeof BBI==='undefined'){ selfArt.copy[id]='none'; return; }
  const d=BBS[pc.id], e=BBI[pc.id]; if(!d){ selfArt.copy[id]='none'; return; } if(!e||!e.ok||!e.im) return;      // образът на героя още не е зареден — пак след малко
  selfArt.copy[id]='busy';
  try{ const im=e.im, h=Math.min(720,im.naturalHeight), k=h/im.naturalHeight, w=Math.max(1,Math.round(im.naturalWidth*k)), p=Math.round(h*.035);
    const a=document.createElement('canvas'); a.width=w; a.height=h; const ga=a.getContext('2d'); ga.imageSmoothingQuality='high'; ga.drawImage(im,0,0,w,h);
    ga.globalCompositeOperation='saturation'; ga.globalAlpha=.42; ga.fillStyle='#808080'; ga.fillRect(0,0,w,h);
    ga.globalCompositeOperation='multiply'; ga.globalAlpha=1; ga.fillStyle='rgb(176,132,146)'; ga.fillRect(0,0,w,h);
    ga.globalCompositeOperation='destination-in'; ga.drawImage(im,0,0,w,h); ga.globalCompositeOperation='source-over';
    const s=document.createElement('canvas'); s.width=w; s.height=h; const gs=s.getContext('2d'); gs.drawImage(im,0,0,w,h); gs.globalCompositeOperation='source-in'; gs.fillStyle='#ff2d1c'; gs.fillRect(0,0,w,h);
    const W2=w+2*p, H2=h+2*p; const c=document.createElement('canvas'); c.width=W2; c.height=H2; const g=c.getContext('2d');
    g.shadowColor='rgba(255,40,24,.95)'; g.shadowBlur=p*.85; g.drawImage(s,p,p); g.drawImage(s,p,p); g.shadowBlur=0; g.shadowColor='transparent';
    const o=Math.max(1.5,h*.0045); for(let n=0;n<8;n++){ const an=n/8*Math.PI*2; g.drawImage(s,p+Math.cos(an)*o,p+Math.sin(an)*o); }
    g.drawImage(a,p,p);
    const eyes=(SELF_EYES[pc.id]||[]).map(([ex,ey])=>[(ex*w+p)/W2,(ey*h+p)/H2]);
    g.globalCompositeOperation='lighter'; eyes.forEach(([ex,ey])=>{ const x=ex*W2,y=ey*H2,r=h*.017; const rg=g.createRadialGradient(x,y,0,x,y,r); rg.addColorStop(0,'rgba(255,236,200,1)'); rg.addColorStop(.3,'rgba(255,70,36,.95)'); rg.addColorStop(1,'rgba(255,40,20,0)'); g.fillStyle=rg; g.fillRect(x-r,y-r,r*2,r*2); });
    g.globalCompositeOperation='source-over';
    c.toBlob(b=>{ if(!b){ selfArt.copy[id]='none'; return; } BBS[id]={src:URL.createObjectURL(b),ax:(d.ax*w+p)/W2,ay:(d.ay*h+p)/H2,hm:(d.hm||1.8)*H2/h,b:d.b,sc:d.sc}; selfArt.eyes[id]=eyes; selfArt.copy[id]='ok'; try{ bbGet({id}); }catch(x){} },'image/png');
  }catch(x){ console.warn('self: образът на копието не стана',x); selfArt.copy[id]='none'; } }
function selfPrepArt(){ for(let i=0;i<7;i++) selfMakeCopy(i); }

/* ---------- действията на Водещия ---------- */
function selfSpawn(i){ const ms=MS(), f=ms.self; if(f.st[i]!==0) return null; const pc=PCS[i]; const [px,py]=selfPedXY(i); const [cx,cy]=selfXY(SELF_RING.x,SELF_RING.y); const d=Math.hypot(cx-px,cy-py)||1, g=cellW();
  const [x,y]=freeSpot(px+(cx-px)/d*g*1.7,py+(cy-py)/d*g*1.7); const mx=Math.max(0,Math.round(+f.mx[i]||0)); const id=selfCopyId(i);
  ms.tokens=ms.tokens.filter(t=>t.id!==id); ms.tokens.push({id,name:SELF_NAME(pc.name),ini:pc.ini,color:SELF_RED,type:'npc',x,y,hp:mx,max:mx,hidden:!!spawnHidden,sf:i,pc:pc.id,born:Date.now()}); f.st[i]=2; return {i,h:spawnHidden?1:0}; }
function selfWakeList(list){ if(IS_PLAYER) return; const ms=MS(), f=ms.self; const first=!f.st.some(s=>s>0); const l=list.map(selfSpawn).filter(Boolean); if(!l.length) return;
  const [cx,cy]=selfXY(SELF_RING.x,SELF_RING.y); f.glow=1; pushFx('self_wake',cx,cy,{l,gap:SELF_GAP});
  log(`⚡ ${l.length>1?'Статуите се събуждат':'Статуята се събужда'}: <b>${l.map(e=>esc(PCS[e.i].name)).join(', ')}</b>. Всяко копие ползва листа на своя герой.`,'warn');
  if(first&&f.say&&!l.every(e=>e.h)) speak(SELF_WAKE_LINE); save(true); buildTokens(); buildTraps(); }
function selfAskFirst(n,go){ const f=selfState(); if(f.st.some(s=>s>0)){ go(); return; }
  askConfirm({icon:'⚡',title:n>1?'Статуите се събуждат?':'Статуята се събужда?',text:(n>1?n+' копия слизат':'Копието слиза')+' от '+(n>1?'постаментите':'постамента')+' пред играчите. Назад има само с „Отначало“.',yes:'⚡ Събуди',onYes:go}); }
function selfWakeAll(){ if(IS_PLAYER) return; const f=selfState(); const list=[0,1,2,3,4,5,6].filter(i=>f.st[i]===0&&f.on[i]); if(!list.length){ toast('Няма статуя за събуждане.'); return; } selfAskFirst(list.length,()=>selfWakeList(list)); }
function selfWakeI(i){ if(IS_PLAYER) return; const f=selfState(); if(f.st[i]!==0) return; selfAskFirst(1,()=>selfWakeList([i])); }
function selfOn(i,v){ if(IS_PLAYER) return; selfState().on[i]=v?1:0; save(true); buildTraps(); }
function selfMax(i,v){ if(IS_PLAYER) return; const f=selfState(); v=Math.max(0,Math.min(999,Math.round(+v||0))); f.mx[i]=v; const t=selfTok(i); if(t){ const full=!t.max||t.hp>=t.max; t.max=v; if(full||t.hp>v) t.hp=v; } save(true); buildTokens(); buildTraps(); }
function selfSetHp(i,v){ if(IS_PLAYER) return; const t=selfTok(i); if(!t) return; if(!t.max){ toast('Първо впиши максимума на точките живот от листа на героя.'); buildTraps(); return; } setHp(t.id,Math.max(0,Math.min(t.max,Math.round(+v||0)))); }
function selfHp(i,d){ const t=selfTok(i); if(!t) return; selfSetHp(i,(+t.hp||0)+d); }
function selfHide(i){ if(IS_PLAYER) return; const t=selfTok(i); if(!t) return; if(!t.hidden){ toggleHide(t.id); return; }
  t.hidden=false; const [cx,cy]=selfXY(SELF_RING.x,SELF_RING.y); pushFx('self_wake',cx,cy,{l:[{i,h:0}],gap:0}); save(true); buildTokens(); buildTraps(); }      // показването разиграва събуждането
function selfFall(i){ if(IS_PLAYER) return; const ms=MS(), f=ms.self; const t=selfTok(i); if(!t||f.st[i]!==2) return; const hid=!!t.hidden, x=Math.round(t.x), y=Math.round(t.y), nm=t.name;
  ms.tokens=ms.tokens.filter(q=>q!==t); if(ms.trails) delete ms.trails[t.id]; f.st[i]=3; f.rub=f.rub.filter(r=>r.i!==i); f.rub.push({i,x,y,seed:Math.floor(Math.random()*1e6),h:hid?1:0});
  pushFx('self_fall',x,y,{i,h:hid?1:0}); log(`🪨 <b>${esc(nm)}</b> се разпада на камъни. Отломките остават на пода — труден терен и ниско прикритие.`,'good'); save(true); buildTokens(); buildTraps(); }
function selfFallAsk(i){ const t=selfTok(i); if(!t) return; askConfirm({icon:'🪨',title:`„${esc(t.name)}“ пада?`,text:'Копието се разпада на отломки, които остават на картата.',yes:'🪨 Падна',onYes:()=>selfFall(i)}); }
function selfBack(i){ if(IS_PLAYER) return; const ms=MS(), f=ms.self; const id=selfCopyId(i); ms.tokens=ms.tokens.filter(t=>t.id!==id); if(ms.trails) delete ms.trails[id]; f.rub=f.rub.filter(r=>r.i!==i); f.st[i]=0;
  const [x,y]=selfPedXY(i); pushFx('self_back',x,y,{i}); save(true); buildTokens(); buildTraps(); }
function selfBackAsk(i){ askConfirm({icon:'↺',title:`Статуя ${i+1} се връща на постамента?`,text:'Копието или отломките ѝ изчезват от картата.',yes:'↺ Върни',onYes:()=>selfBack(i)}); }
function selfReset(){ if(IS_PLAYER) return; const ms=MS(), f=ms.self; ms.tokens=ms.tokens.filter(t=>selfIdx(t)<0); if(ms.trails) Object.keys(ms.trails).forEach(k=>{ if(k.indexOf('self_')===0) delete ms.trails[k]; });
  f.st=[0,0,0,0,0,0,0]; f.rub=[]; f.glow=0; const [cx,cy]=selfXY(SELF_RING.x,SELF_RING.y); pushFx('self_reset',cx,cy,{}); log('↺ Кръгът започва отначало: статуите са на постаментите.'); save(true); buildTokens(); buildTraps(); }
function selfResetAsk(){ askConfirm({icon:'↺',title:'Кръгът започва отначало?',text:'Статуите се връщат на постаментите, копията и отломките изчезват. Героите остават където са; вписаните точки живот се пазят.',yes:'↺ Отначало',onYes:selfReset}); }
function selfGlow(){ if(IS_PLAYER) return; const f=selfState(); f.glow=f.glow?0:1; const [cx,cy]=selfXY(SELF_RING.x,SELF_RING.y); if(f.glow) pushFx('self_glow',cx,cy,{}); save(true); buildTraps(); }
function selfSayW(){ if(IS_PLAYER) return; const f=selfState(); f.say=f.say?0:1; save(true); buildTraps(); }
function selfCovT(){ selfCov=!selfCov; try{ localStorage.setItem('br_self_cov',selfCov?'1':'0'); }catch(e){} buildTraps(); }
function selfSay(n){ if(IS_PLAYER) return; const l=SELF_LINES[n]; if(l) speak(l.t); }
function selfSayWake(){ if(!IS_PLAYER) speak(SELF_WAKE_LINE); }
function selfSayOwn(){ if(IS_PLAYER) return; const v=String(selfTxt||'').replace(/[<>]/g,'').trim().slice(0,400); if(!v){ toast('Полето за реплика е празно.'); return; } speak(v); }

/* ---------- ефектите (на всеки екран) ---------- */
function selfBurst(i){ const id=selfCopyId(i); const t=MS().tokens.find(q=>q.id===id); const [px,py]=selfPedXY(i); const w=cellW(), hS=w*SELF_SH;
  debris(px,py-hS*.45,54,{z0:3,z1:hS*.9,sp0:.5,sp1:3,vz0:-.3,vz1:3,r0:1.5,r1:5,spread:w*.3,l0:110,l1:200,delay:8}); steam(px,py-hS*.3,8,{spread:w*.35,r0:8,r1:16,a:.24,spr:'dust',vz0:.3,vz1:.9});
  sparks(px,py-hS*.55,18,'255,90,60',{sp0:1,sp1:3.4}); addLight(px,py,w*4.2,'255,70,48',.85,1500); shockRing(px,py,'255,90,60',w*2.2,650,3); shake=Math.max(shake,6); sfx('break'); sfx('rocks');
  if(!t||!tokShown(t)) return;
  const fx=tfx(id); fx.glide={t0:Date.now()+SELF_HOLD,dur:SELF_HOP,x0:px,y0:py,h:w*.85,puff:1}; fx.tint={t0:Date.now()-150,dur:1000,col:'156,150,140',a:.94,fl:0}; tokShake(id,0,SELF_HOLD,2.4);
  later(SELF_HOLD+SELF_HOP,()=>{ const q=MS().tokens.find(o=>o.id===id); if(!q||!tokShown(q)) return; sfx('slam'); shake=Math.max(shake,4); addLight(q.x,q.y,w*2.6,'255,60,40',.6,900); }); }
Object.assign(PFX,{
 self_wake:(x,y,o,w)=>{ let n=0; ((o&&o.l)||[]).forEach(e=>{ const id=selfCopyId(e.i); const t=MS().tokens.find(q=>q.id===id); if(!t||!tokShown(t)) return;      // скрито копие: при играчите статуята си стои
     const dl=n*((o&&o.gap)||0); n++; selfWake[e.i]={t0:Date.now()+dl}; tfx(id).glide={t0:Date.now()+dl+SELF_CRACK+900,dur:1,x0:-1e5,y0:-1e5};                     // пулчето не се вижда, докато камъкът се пука
     later(dl,()=>sfx('tell')); later(dl+SELF_CRACK,()=>selfBurst(e.i)); });
   if(!n) return; sfx('stone'); flickerUntil=Math.max(flickerUntil,Date.now()+SELF_CRACK+n*((o&&o.gap)||0)+900); if(n>1) cineFocus(x,y,19,SELF_CRACK+n*(o.gap||0)+SELF_HOLD+SELF_HOP+900); },
 self_fall:(x,y,o,w)=>{ if(o&&o.h&&IS_PLAYER) return; selfRubT[o.i]=Date.now(); addAnim('self_fall',x,y,o,620);
   debris(x,y-w*.55,48,{z0:2,z1:w*1.2,sp0:.4,sp1:2.6,vz0:-.2,vz1:2.8,r0:1.4,r1:4.8,spread:w*.28,l0:100,l1:190,delay:14}); steam(x,y-w*.2,7,{spread:w*.3,r0:7,r1:14,a:.22,spr:'dust',vz0:.3,vz1:.8});
   sparks(x,y-w*.6,14,'255,90,60',{sp0:.8,sp1:2.8}); addLight(x,y,w*3.4,'255,80,50',.7,1100); shake=Math.max(shake,7); sfx('rocks'); later(240,()=>sfx('slam')); },
 self_back:(x,y,o,w)=>{ delete selfWake[o.i]; delete selfRubT[o.i]; landPuff(x,y); sfx('close'); },
 self_reset:(x,y,o,w)=>{ selfWake={}; selfRubT={}; sfx('close'); },
 self_glow:(x,y,o,w)=>{ sfx('tell'); addLight(x,y,w*9,'255,196,120',.45,1500); }
});
Object.assign(ANIMD,{
 /* копието се срутва: образът му сивее, сляга се и изчезва в праха */
 self_fall:{ over:(a,k,now)=>{ if(typeof BBI==='undefined') return; const id=selfCopyId(a.o.i); const e=BBI[id]; if(!e||!e.ok||!e.mips.length) return; const t={id}; const fh=bbH(t), fw=fh*e.ar; const m=e.mips[Math.min(1,e.mips.length-1)];
   const kk=easeO(k); ctx.globalAlpha=Math.max(0,1-k*1.15); ctx.translate(a.x+rnd(-2,2)*(1-k),a.y); ctx.scale(1+kk*.22,1-kk*.72); ctx.filter='none'; ctx.drawImage(m.c,0,0,m.w,m.h,-fw*e.d.ax,-fh*e.d.ay,fw,fh); } }
});

/* ---------- рисуване ---------- */
function selfDrawGround(now){ const f=selfState(); if(!f) return;
  if((selfTick++%20)===0) selfPrepArt();
  /* светлината пада, докато има будно копие, което този екран вижда */
  const any=MS().tokens.some(selfOut); const dt=Math.max(0,Math.min(1500,now-(selfLast||now))); selfLast=now;      // по време, не по кадри: и бавен екран потъмнява за същото време
  selfDk+=((any?1:0)-selfDk)*(1-Math.exp(-dt/650)); selfGl+=((f.glow?1:0)-selfGl)*(1-Math.exp(-dt/450));
  M.amb=SELF_AMB0.map((v,n)=>Math.round(v+(SELF_AMB1[n]-v)*selfDk)); }
function selfLights(now,cw){ const f=selfState(); if(!f) return; const [cx,cy]=selfXY(SELF_RING.x,SELF_RING.y); const R=SELF_RING.r1*SELF_K;
  if(selfGl>.01){ const p=.5+.5*Math.sin(now/900); const col=selfDk>.5?'255,70,48':'255,200,128'; lightPool(cx,cy,R*1.25,col,(.16+.1*p)*selfGl); }
  MS().tokens.forEach(t=>{ if(!selfOut(t)) return; const P=dispPos(t); lightPool(P.x,P.y,cw*1.5,'255,56,40',.2+.06*Math.sin(now/300+P.x)); }); }
function selfRingGlow(now){ if(selfGl<.01) return; const [cx,cy]=selfXY(SELF_RING.x,SELF_RING.y); const r0=SELF_RING.r0*SELF_K, r1=SELF_RING.r1*SELF_K, rm=(r0+r1)/2; const red=selfDk; const col=`${255},${Math.round(196-130*red)},${Math.round(120-76*red)}`;
  const gap=Math.asin(Math.min(.9,(SELF_PEDR*SELF_K+6)/rm)); ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineCap='butt';
  for(let i=0;i<7;i++){ const a0=-Math.PI/2+i*Math.PI*2/7+gap, a1=-Math.PI/2+(i+1)*Math.PI*2/7-gap, n=7; for(let s=0;s<n;s++){ const b0=a0+(a1-a0)*s/n, b1=a0+(a1-a0)*(s+1)/n+.004; const wv=.5+.5*Math.sin(now/620-(b0+b1)*1.5);
      ctx.strokeStyle=`rgba(${col},${(.1+.2*wv)*selfGl})`; ctx.lineWidth=(r1-r0)*.62; ctx.beginPath(); ctx.arc(cx,cy,rm,b0,b1); ctx.stroke();
      ctx.strokeStyle=`rgba(${col},${(.08+.26*wv)*selfGl})`; ctx.lineWidth=(r1-r0)*.12; ctx.beginPath(); ctx.arc(cx,cy,rm,b0,b1); ctx.stroke(); } }
  const p=.5+.5*Math.sin(now/1300); const rg=ctx.createRadialGradient(cx,cy,r0*.2,cx,cy,r0); rg.addColorStop(0,`rgba(${col},0)`); rg.addColorStop(.82,`rgba(${col},${(.03+.03*p)*selfGl})`); rg.addColorStop(1,`rgba(${col},${(.1+.07*p)*selfGl})`); ctx.fillStyle=rg; ctx.beginPath(); ctx.arc(cx,cy,r0,0,7); ctx.fill();
  ctx.restore(); }
function selfDrawStatue(i,now){ const A=selfStatueArt(); const [x,y]=selfPedXY(i); const cw=cellW(), hS=cw*SELF_SH, wS=hS*A.w/A.h; const wk=selfWake[i]; let kc=0; if(wk&&selfState().st[i]!==0) kc=Math.max(0,Math.min(1,(Date.now()-wk.t0)/SELF_CRACK));
  let jx=0,jy=0; if(kc>0){ const a=kc*kc*2.8; jx=rnd(-a,a); jy=rnd(-a,a)*.4; } const fy=y+cw*.14;
  shadowBlob(x+hS*.3,fy+cw*.04,hS*.46,cw*.26,.42); shadowBlob(x,fy,wS*.6,cw*.3,.55);
  ctx.save(); ctx.translate(x+jx,fy+jy); ctx.drawImage(kc>0?selfCrackArt(i,kc):A.c,-wS*A.ax,-hS*A.ay,wS,hS);
  const L=lightAt(x,y,now); if(L){ const d=Math.max(0,Math.min(.72,1-(L[0]+L[1]+L[2])/765*1.06)); if(d>.01){ ctx.globalAlpha=d; ctx.drawImage(A.sil,-wS*A.ax,-hS*A.ay,wS,hS); ctx.globalAlpha=1; } }
  if(kc>0){ ctx.globalCompositeOperation='lighter'; const r=hS*(.3+.5*kc); const rg=ctx.createRadialGradient(0,-hS*.5,0,0,-hS*.5,r); rg.addColorStop(0,`rgba(255,70,40,${.34*kc})`); rg.addColorStop(1,'rgba(255,60,30,0)'); ctx.fillStyle=rg; ctx.fillRect(-r,-hS*.5-r,r*2,r*2); }
  ctx.restore(); }
function selfDrawRubble(r){ const cw=cellW(); const R=prng((r.seed||1)>>>0); const t0=selfRubT[r.i]; const k=t0?Math.min(1,(Date.now()-t0-260)/480):1; if(k<=0) return; ctx.save(); ctx.globalAlpha=k; shadowBlob(r.x+cw*.05,r.y+cw*.06,cw*.7,cw*.5,.6); blit(SPR.dust,r.x,r.y,cw*.62,.3);
  const P=[]; for(let n=0;n<30;n++){ const an=R()*6.283, d=Math.pow(R(),.7)*cw*(n<5?.2:.44); P.push({x:r.x+Math.cos(an)*d,y:r.y+Math.sin(an)*d*.82,s:cw*(.035+R()*.055)*(n<5?2.1:1),a:R()*6.283,v:(66+R()*52)|0,q:[.75+R()*.5,.75+R()*.5,.75+R()*.5,.75+R()*.5,.75+R()*.5]}); } P.sort((a,b)=>a.y-b.y);
  P.forEach(p=>{ const poly=(dx,dy)=>{ ctx.beginPath(); for(let j=0;j<5;j++){ const an=p.a+j/5*6.283, rr=p.s*p.q[j]; const px=p.x+dx+Math.cos(an)*rr, py=p.y+dy+Math.sin(an)*rr*.82; if(j) ctx.lineTo(px,py); else ctx.moveTo(px,py); } ctx.closePath(); };
    ctx.fillStyle='rgba(0,0,0,.45)'; poly(p.s*.22,p.s*.26); ctx.fill(); ctx.fillStyle=`rgb(${p.v+8},${p.v},${p.v-14})`; poly(0,0); ctx.fill(); ctx.strokeStyle='rgba(18,15,12,.7)'; ctx.lineWidth=Math.max(.6,p.s*.08); ctx.stroke();
    ctx.fillStyle='rgba(255,240,205,.13)'; ctx.beginPath(); ctx.ellipse(p.x-p.s*.2,p.y-p.s*.24,p.s*.42,p.s*.26,p.a,0,7); ctx.fill(); });
  if(t0){ const e=1-Math.min(1,(Date.now()-t0)/5200); if(e>0){ ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=1; const rr=cw*.7, rg=ctx.createRadialGradient(r.x,r.y,0,r.x,r.y,rr); rg.addColorStop(0,`rgba(255,70,40,${.3*e})`); rg.addColorStop(1,'rgba(255,60,30,0)'); ctx.fillStyle=rg; ctx.fillRect(r.x-rr,r.y-rr,rr*2,rr*2); } }
  ctx.restore(); }
/* статуята минава над пулчетата само когато зад нея стои пулче, а пред нея няма */
function selfStatueOver(i){ const [x,y]=selfPedXY(i); const cw=cellW(), hS=cw*SELF_SH; let back=false, front=false; MS().tokens.forEach(t=>{ if(!tokShown(t)) return; const P=dispPos(t); if(Math.abs(P.x-x)>cw*1.3) return; if(P.y<y&&P.y>y-hS*1.25) back=true; else if(P.y>=y&&P.y<y+cw*2.2) front=true; }); return back&&!front; }
function selfDrawUnder(now){ const f=selfState(); if(!f) return; const cw=cellW();
  selfRingGlow(now);
  f.rub.forEach(r=>{ if(IS_PLAYER&&r.h) return; selfDrawRubble(r); });
  for(let i=0;i<7;i++) if(selfStatueUp(i)) selfDrawStatue(i,now);
  /* копията хвърлят по-тъмна сянка и тлеят отдолу */
  MS().tokens.forEach(t=>{ if(!selfOut(t)) return; const P=dispPos(t); if(P.x<-9e4) return; const al=t.hidden?.5:1; shadowBlob(P.x+cw*.2,P.y+cw*.1,cw*1.02,cw*.66,.62*al);
    ctx.save(); ctx.globalCompositeOperation='lighter'; const p=.5+.5*Math.sin(now/340+P.x*.01), rr=cw*.78; const rg=ctx.createRadialGradient(P.x,P.y,cw*.2,P.x,P.y,rr); rg.addColorStop(0,`rgba(255,48,30,${(.2+.12*p)*al})`); rg.addColorStop(1,'rgba(255,40,24,0)'); ctx.fillStyle=rg; ctx.beginPath(); ctx.ellipse(P.x,P.y,rr,rr*.78,0,0,7); ctx.fill(); ctx.restore(); }); }
function selfCovPath(o){ const k=SELF_K, p=o.p; if(o.s==='c'){ ctx.beginPath(); ctx.arc(p[0]*k,p[1]*k,p[2]*k,0,7); return [p[0]*k,p[1]*k]; } if(o.s==='l'){ capsulePath(p[0]*k,p[1]*k,p[2]*k,p[3]*k,p[4]*k); return [(p[0]+p[2])/2*k,(p[1]+p[3])/2*k]; }
  ctx.beginPath(); let sx=0,sy=0; p.forEach((q,n)=>{ if(n) ctx.lineTo(q[0]*k,q[1]*k); else ctx.moveTo(q[0]*k,q[1]*k); sx+=q[0]; sy+=q[1]; }); ctx.closePath(); return [sx/p.length*k,sy/p.length*k]; }
function selfDrawCover(){ const f=selfState(); const lw=1.5/cam.s, fs=11/cam.s; ctx.save(); ctx.lineJoin='round'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.font=`700 ${fs}px Manrope`;
  const one=(o)=>{ const C=SELF_CC[o.c]; ctx.setLineDash(o.c==='h'?[7/cam.s,5/cam.s]:[]); ctx.lineWidth=lw*(o.c==='t'?1.5:1); ctx.strokeStyle=C.s; ctx.fillStyle=C.f; const m=selfCovPath(o); ctx.fill(); ctx.stroke();
    if(o.s==='c'&&o.p[2]<24) return; ctx.setLineDash([]); ctx.lineWidth=3/cam.s; ctx.strokeStyle='rgba(0,0,0,.75)'; ctx.strokeText(C.m,m[0],m[1]); ctx.fillStyle=C.s; ctx.fillText(C.m,m[0],m[1]); };
  SELF_COV.forEach(one); for(let i=0;i<7;i++) one({c:selfStatueUp(i)?'q':'h',s:'c',p:[SELF_PED[i][0],SELF_PED[i][1],SELF_PEDR+2]});
  f.rub.forEach(r=>one({c:'h',s:'c',p:[r.x/SELF_K,r.y/SELF_K,cellW()*.5/SELF_K]})); ctx.restore(); }
function selfDrawOver(now){ const f=selfState(); if(!f) return; const cw=cellW();
  for(let i=0;i<7;i++) if(selfStatueUp(i)&&selfStatueOver(i)) selfDrawStatue(i,now);
  /* очите на копията светят и в тъмното */
  if(typeof BBI!=='undefined'&&typeof BBF!=='undefined') MS().tokens.forEach(t=>{ const i=selfIdx(t); if(i<0||!selfOut(t)||!isBB(t)) return; const ey=selfArt.eyes[t.id]; const e=BBI[t.id]; if(!ey||!e||!e.ok) return; const wk=selfWake[i]; if(wk&&Date.now()<wk.t0+SELF_CRACK+SELF_HOLD*.7) return;
    const P=dispPos(t); if(P.x<-9e4||P.pr>.12||P.rot||P.sq||(t.cond&&(t.cond.pit||t.cond.grab))) return; const F=BBF[t.id]; if(!F) return; let X=P.x,Y=P.y; if(P.lean){ X+=P.lean[0]; Y+=P.lean[1]; }
    const K3=bbK(), fh=bbH(t), fw=fh*e.ar, hB=cw/1.524*.07*K3, rB=cw*.36*(e.d.b||1), up=K3*(P.hop||0)+(P.lift||0)*tokR0()*.5, oy=Y-up-hB+rB*.3; const al=(t.hidden?.5:1)*(.75+.25*Math.sin(now/260+i));
    ctx.save(); ctx.globalCompositeOperation='lighter'; ey.forEach(([ex,eyy])=>{ const x=X+(ex-e.d.ax)*fw*F.fx, y=oy+(eyy-e.d.ay)*fh, r=Math.max(fh*.03,1.7/cam.s); const rg=ctx.createRadialGradient(x,y,0,x,y,r); rg.addColorStop(0,`rgba(255,230,190,${al})`); rg.addColorStop(.28,`rgba(255,64,36,${.85*al})`); rg.addColorStop(1,'rgba(255,40,20,0)'); ctx.fillStyle=rg; ctx.fillRect(x-r,y-r,r*2,r*2); }); ctx.restore(); });
  if(IS_PLAYER) return;
  /* само за Водещия: чия е статуята и прикритието */
  ctx.save(); ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.font=`700 ${11/cam.s}px Manrope`; ctx.lineJoin='round';
  for(let i=0;i<7;i++){ if(f.st[i]!==0) continue; const [x,y]=selfPedXY(i); const ty=y+SELF_PEDR*SELF_K+9/cam.s; const tx=(i+1)+' · '+PCS[i].ini+(f.on[i]?'':' ✕'); ctx.lineWidth=3/cam.s; ctx.strokeStyle='rgba(0,0,0,.8)'; ctx.strokeText(tx,x,ty); ctx.fillStyle=f.on[i]?'rgba(232,197,108,.95)':'rgba(154,150,140,.9)'; ctx.fillText(tx,x,ty); }
  ctx.restore(); if(selfCov) selfDrawCover(); }

/* ---------- панелът на Водещия ---------- */
function selfPanel(){ const ms=MS(), f=ms.self; if(!f) return ''; const tk=[0,1,2,3,4,5,6].map(selfTok);
  const nS=f.st.filter(s=>s===0).length, nA=tk.filter((t,i)=>t&&f.st[i]===2).length, nF=f.st.filter(s=>s===3).length, can=[0,1,2,3,4,5,6].filter(i=>f.st[i]===0&&f.on[i]).length;
  let h='<div class="card" id="selfCard" style="border-color:#5a2a26"><div class="zhead"><div class="ticon">◯</div><div class="tname">Кръгът</div><span class="pill" id="selfCount">статуи '+nS+' · копия '+nA+' · паднали '+nF+'</span></div>';
  h+='<div class="row"><button class="btn '+(can?'danger':'')+'" id="selfGo" style="flex:1 1 100%;justify-content:center;padding:10px 12px;font-size:13px" '+(can?'':'disabled')+' onclick="selfWakeAll()">⚡ '+(can?'Събуди всички ('+can+')':'Няма статуя за събуждане')+'</button></div>';
  h+='<div class="row"><button class="btn sm '+(f.glow?'on':'')+'" id="selfGlowB" title="Плетеницата по ръба на кръга тлее и пулсира на всички екрани" onclick="selfGlow()">✨ Кръгът свети</button>'
    +'<button class="btn sm '+(selfCov?'on':'')+'" id="selfCovB" title="Очертанията на прикритието — само на този екран" onclick="selfCovT()">▦ Прикритие</button>'
    +'<button class="btn sm '+(f.say?'on':'')+'" id="selfSayWB" title="При първото събуждане Броренторм казва репликата за събуждането" onclick="selfSayW()">🗣 Реплика при събуждане</button>'
    +'<button class="btn sm warn" id="selfRs" onclick="selfResetAsk()">↺ Отначало</button></div>';
  if(spawnHidden) h+='<p class="muted" style="margin:8px 0 0;color:#f3c977">В „Токени“ е избрано „новите: скрити“ — копията ще слязат скрити, а играчите ще виждат статуите на място, докато не ги покажеш.</p>';
  h+='<p class="muted" style="margin:8px 0 0">Преди събуждането статуите са еднакви и безлики. Числото и буквите под всяка ги вижда само този екран.</p></div>';
  /* статуи и копия */
  h+='<div class="card" id="selfRows"><div class="zhead"><div class="ticon">🗿</div><div class="tname">Статуи и копия</div></div>';
  h+='<p class="muted" style="margin:6px 0 2px"><b>Копието ползва листа на своя герой</b> — същите КБ, атаки, заклинания, умения и спасителни хвърляния. Тук се пазят само точките живот: впиши максимума от листа.</p>';
  for(let i=0;i<7;i++){ const pc=PCS[i], s=f.st[i], t=tk[i]; const head='<div class="tokdot" style="background:'+pc.color+'">'+pc.ini+'</div><div class="tokname" title="Статуя '+(i+1)+' — '+SELF_POS[i]+'">'+(i+1)+'. '+esc(pc.name)+'</div>';
    const mxIn='<input type="number" min="0" max="999" id="selfM'+i+'" title="Максимум точки живот от листа на героя" placeholder="ТЖ" value="'+(f.mx[i]||'')+'" onchange="selfMax('+i+',this.value)" style="width:50px;padding:3px 5px;text-align:center">';
    if(s===0){ h+='<div class="tok" id="selfRow'+i+'" style="gap:6px;white-space:nowrap">'+head+'<label class="muted" title="Статуята на герой, който тази вечер не играе, не се събужда със „Събуди всички“" style="display:flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" id="selfOn'+i+'" '+(f.on[i]?'checked':'')+' onchange="selfOn('+i+',this.checked)">играе</label><div class="hp">'+mxIn+'</div><button class="btn sm danger" id="selfW'+i+'" onclick="selfWakeI('+i+')">⚡ Събуди</button></div>'; }
    else if(s===2&&t){ h+='<div class="tok" id="selfRow'+i+'" style="border-bottom:none;padding-bottom:2px">'+head+'<span class="pill" style="'+(t.hidden?'':'border-color:#5a2a26;color:#f0a39b')+'">'+(t.hidden?'скрито':'будно')+'</span><div class="hp"><input type="number" id="selfH'+i+'" title="Точки живот сега" value="'+(t.max?t.hp:'')+'" '+(t.max?'':'disabled placeholder="—"')+' onchange="selfSetHp('+i+',this.value)">/'+mxIn+'</div></div>'
      +'<div class="tok" style="padding-top:2px;gap:5px;flex-wrap:wrap">'
      +[-10,-5,-1].map(d=>'<button class="btn sm danger" id="selfD'+i+'_'+(-d)+'" '+(t.max?'':'disabled')+' onclick="selfHp('+i+','+d+')">'+d+'</button>').join('')+'<button class="btn sm ok" id="selfU'+i+'" '+(t.max?'':'disabled')+' onclick="selfHp('+i+',5)">+5</button>'
      +'<button class="btn sm '+(t.hidden?'on':'')+'" id="selfHd'+i+'" title="Скрито копие не се вижда на екрана на играчите — там статуята още стои на постамента" onclick="selfHide('+i+')">'+(t.hidden?'покажи':'скрий')+'</button>'
      +'<button class="btn sm warn" id="selfF'+i+'" style="margin-left:auto" onclick="selfFallAsk('+i+')">🪨 Падна</button><button class="btn sm" id="selfB'+i+'" title="Върни статуята на постамента" onclick="selfBackAsk('+i+')">↺</button></div>'; }
    else { h+='<div class="tok" id="selfRow'+i+'">'+head+'<span class="pill">'+(s===3?'паднало':'махнато')+'</span><button class="btn sm" id="selfB'+i+'" onclick="selfBackAsk('+i+')">↺ На постамента</button></div>'; } }
  h+='<p class="muted" style="margin:8px 0 0">Стигнат ли точките живот 0, копието пада само. Копията се местят с мишката като всяко същество; „Токени“ има и състоянията им.</p></div>';
  /* гласът */
  h+='<div class="card" id="selfVoice"><div class="zhead"><div class="ticon">🗣</div><div class="tname">Гласът на Броренторм</div><span class="pill">чернови</span></div>';
  h+='<p class="muted" style="margin:6px 0 2px">Говори само с „ние“ и никога не казва „ти“ или „вие“ — героите са хапка, парче, храна. Един клик пуска репликата на всички екрани.</p>';
  const line=(tx,nm,id,fn)=>'<div style="display:flex;align-items:flex-start;gap:8px;padding:6px 0;border-bottom:1px solid #1c212b"><button class="btn sm" id="'+id+'" onclick="'+fn+'" title="Кажи">▶</button><div style="flex:1;font-size:12.5px;line-height:1.35"><span class="muted" style="font-size:10.5px;letter-spacing:.08em;text-transform:uppercase">'+nm+'</span><br><i>'+esc(tx)+'</i></div></div>';
  h+='<h4 style="margin-top:10px">Преди</h4>'+SELF_LINES.map((l,n)=>l.g===0?line(l.t,l.n,'selfSay'+n,'selfSay('+n+')'):'').join('');
  h+='<h4>Събуждането и след него</h4>'+line(SELF_WAKE_LINE,'При събуждането','selfSayWk','selfSayWake()')+SELF_LINES.map((l,n)=>l.g===1?line(l.t,l.n,'selfSay'+n,'selfSay('+n+')'):'').join('');
  h+='<h4>Собствена реплика</h4><textarea id="selfTx" rows="3" maxlength="400" placeholder="Напиши какво казва Броренторм…" oninput="selfTxt=this.value" style="width:100%;background:#0b0d11;border:1px solid var(--line);color:var(--text);border-radius:8px;padding:7px 9px;font-family:inherit;font-size:13px;resize:vertical">'+esc(selfTxt)+'</textarea>';
  h+='<div class="row"><button class="btn sm ok" id="selfSayOwn" onclick="selfSayOwn()">🗣 Кажи</button><button class="btn sm" onclick="hideVoice()">Скрий гласа</button></div></div>';
  /* прикритието */
  const sw=c=>'<b style="color:'+SELF_CC[c].s+'">'+SELF_CC[c].m+'</b>';
  h+='<div class="card" id="selfCovCard"><div class="zhead"><div class="ticon">▦</div><div class="tname">Прикритие</div><span class="pill">'+(selfCov?'показано':'скрито')+'</span></div>';
  h+='<div class="kv" style="grid-template-columns:54px 1fr"><div>'+sw('t')+'</div><div>четирите колони в ъглите — зад тях няма видимост</div><div>'+sw('q')+'</div><div>двете съборени колони; постамент, докато статуята е на него</div><div>'+sw('h')+'</div><div>срутените стени, двете купи с жар, празен постамент, едрите отломки; отломките от паднало копие са и труден терен</div></div>';
  h+='<p class="muted" style="margin:4px 0 0">Очертанията се виждат само тук. Играчите гледат картината и преценяват сами.</p></div>';
  return h; }

/* ---------- Регистриране ---------- */
registerMap({
  id:'self', kind:'battle', order:60,
  tab:'Кръгът',
  title:'Кръгът', kicker:'Карта II · Дъното', sub:'Тук нищо не пада по-надолу.<br>Тук се спира.',
  img:'assets/self_map.jpg', video:null, vfit:'cover',
  W:SELF_W, H:SELF_W, gridPx:SELF_W/SELF_N, grid:true,
  plates:{x0:0,x1:1,y0:0,y1:1,cols:SELF_N,none:true},
  lights:[[162/SELF_SRC,620/SELF_SRC],[1091/SELF_SRC,620/SELF_SRC]], amb:SELF_AMB0.slice(), covers:[], eyes:null, glow:null,
  start:i=>[(12.5+(i%4))/SELF_N,(23.5-Math.floor(i/4))/SELF_N],          // пред вратата долу: четирима отпред, трима зад тях
  zones:[{id:'se1',n:1,name:'Кръгът',poly:[[0,0],[1,0],[1,1],[0,1]],
    read:'Залата е по-голяма от всичко досега и е суха. В средата на пода е вдълбан кръг, обточен с каменна плетеница — като брада, сплетена в пръстен. По ръба му, на равни разстояния, стоят седем постамента. На всеки има по една фигура с качулка, изтрита от времето до гладко. Лица нямат. Две каменни купи с жар тлеят отстрани, в ъглите се издигат четири колони, а между тях лежи каквото е паднало от тавана. Вратата зад гърба ви се затваря без звук.',
    dm:'<b>Последната зала.</b> Разговорът с Броренторм е твой — черновите реплики и полето за собствена са в „Капани“. Статуите са седем, по една на герой, но докато спят са еднакви: нищо на екрана на играчите не казва чии са. Когато решиш — <b>„Събуди всички“</b>: камъкът се пука, копията слизат в кръга и светлината пада. Всяко копие ползва листа на своя герой; тук се пазят само точките му живот. Паднало копие става купчина камъни — труден терен и ниско прикритие. Прикритието в залата е описано в панела и се очертава само на твоя екран.'}],
  traps:[],
  pilgrims:false,
  hooks:{
    fresh:selfFresh,
    enter(){ selfWake={}; selfRubT={}; selfLast=0; selfDk=MS().tokens.some(t=>selfIdx(t)>=0&&tokShown(t))?1:0; selfGl=selfState()&&selfState().glow?1:0; selfPrepArt(); },
    leave(){ selfWake={}; M.amb=SELF_AMB0.slice(); },
    drawGround:selfDrawGround, drawUnder:selfDrawUnder, drawOver:selfDrawOver, lights:selfLights,
    panel:selfPanel,
    tokenInfo(t){ const i=selfIdx(t); return i<0?null:'Копие на <b>'+esc(PCS[i].name)+'</b> — ползва неговия лист. Управлява се от „Капани“ → Статуи и копия.'; },
    tokenDown(t){ const i=selfIdx(t); if(i<0) return undefined; selfFall(i); return false; },
    mobs(){ return '<p class="muted" style="margin-top:10px">Копията на героите слизат от статуите: „Капани“ → Кръгът.</p>'; }
  }
});
