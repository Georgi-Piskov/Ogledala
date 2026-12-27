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
   - Видът идва от рисувани листове (assets/self_fx_*.webp); докато някой не е дошъл, неговият ефект се рисува с код.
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
const selfArt={st:null,copy:{},old:{},stone:{},eyes:{},tmp:null,im:null,imSrc:null};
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
  if(selfArt.st&&selfArt.st.img) return selfArt.st; { const q=selfSh('statue'); if(q) return selfArt.fx||(selfArt.fx=selfStatueSheet(q)); }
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
function selfMakeCopy(i,again){ const pc=PCS[i], id=selfCopyId(i); if(selfArt.copy[id]&&!again) return; if(typeof BBS==='undefined'||typeof BBI==='undefined'){ selfArt.copy[id]='none'; return; }
  const d=BBS[pc.id], e=BBI[pc.id]; if(!d){ selfArt.copy[id]='none'; return; } if(!e||!e.ok||!e.im) return;      // образът на героя още не е зареден — пак след малко
  if(!selfCopyLook()&&!selfFxGone('vein')&&!selfFxGone('statue')&&Date.now()-selfFxT0<6000) return;      // камъкът и пукнатините по него идват от два листа: изчакват се малко, без тях става по стария начин
  selfArt.copy[id]='busy'; selfArt.old[id]=!selfCopyLook();
  try{ const im=e.im, h=Math.min(720,im.naturalHeight), k=h/im.naturalHeight, w=Math.max(1,Math.round(im.naturalWidth*k)), p=Math.round(h*.035);
    const a=document.createElement('canvas'); a.width=w; a.height=h; const ga=a.getContext('2d'); ga.imageSmoothingQuality='high'; ga.drawImage(im,0,0,w,h);
    ga.globalCompositeOperation='saturation'; ga.globalAlpha=.42; ga.fillStyle='#808080'; ga.fillRect(0,0,w,h);
    ga.globalCompositeOperation='multiply'; ga.globalAlpha=1; ga.fillStyle='rgb(176,132,146)'; ga.fillRect(0,0,w,h);
    const N=selfCopyLook(); if(N) selfCopyBody(ga,w,h);
    ga.globalCompositeOperation='destination-in'; ga.drawImage(im,0,0,w,h); ga.globalCompositeOperation='source-over';
    const s=document.createElement('canvas'); s.width=w; s.height=h; const gs=s.getContext('2d'); gs.drawImage(im,0,0,w,h); gs.globalCompositeOperation='source-in'; gs.fillStyle='#ff2d1c'; gs.fillRect(0,0,w,h); if(N) selfCopyRim(gs,ga,s,w,h);
    const W2=w+2*p, H2=h+2*p; const c=document.createElement('canvas'); c.width=W2; c.height=H2; const g=c.getContext('2d');
    g.shadowColor=N?'rgba(255,52,24,.8)':'rgba(255,40,24,.95)'; g.shadowBlur=p*(N?.75:.85); g.drawImage(s,p,p); if(!N) g.drawImage(s,p,p); g.shadowBlur=0; g.shadowColor='transparent';
    const o=N?Math.max(1.1,h*.003):Math.max(1.5,h*.0045); for(let n=0;n<8;n++){ const an=n/8*Math.PI*2; g.drawImage(s,p+Math.cos(an)*o,p+Math.sin(an)*o); }
    g.drawImage(a,p,p);
    const eyes=(SELF_EYES[pc.id]||[]).map(([ex,ey])=>[(ex*w+p)/W2,(ey*h+p)/H2]);
    g.globalCompositeOperation='lighter'; eyes.forEach(([ex,ey])=>{ const x=ex*W2,y=ey*H2,r=h*.017; const rg=g.createRadialGradient(x,y,0,x,y,r); rg.addColorStop(0,'rgba(255,236,200,1)'); rg.addColorStop(.3,'rgba(255,70,36,.95)'); rg.addColorStop(1,'rgba(255,40,20,0)'); g.fillStyle=rg; g.fillRect(x-r,y-r,r*2,r*2); });
    g.globalCompositeOperation='source-over';
    c.toBlob(b=>{ if(!b){ selfArt.copy[id]='none'; return; } BBS[id]={src:URL.createObjectURL(b),ax:(d.ax*w+p)/W2,ay:(d.ay*h+p)/H2,hm:(d.hm||1.8)*H2/h,b:d.b,sc:d.sc}; selfArt.eyes[id]=eyes; if(N) selfArt.stone[id]=selfStoneOf(im,w,h,p); selfArt.copy[id]='ok'; try{ if(again) selfSwap(id); else bbGet({id}); }catch(x){} },'image/png');
  }catch(x){ console.warn('self: образът на копието не стана',x); selfArt.copy[id]='none'; } }
/* новият образ сменя стария чак когато е готов: дотогава на картата стои старият и копието не примигва */
function selfSwap(id){ const u=BBI[id]&&BBI[id].d.src, e={d:BBS[id],ok:false,mips:[],ar:2/3,tries:0}; let n=0; bbLoad(id,e); const go=()=>{ if(e.ok||++n>200){ BBI[id]=e; if(u&&/^blob:/.test(u)) URL.revokeObjectURL(u); } else setTimeout(go,30); }; go(); }
function selfPrepArt(){ selfPrepOne(); selfFxPrep(); }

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
  const NL=selfNew(); if(NL){ selfShatter(i,px,py); selfFlash.push({t0:Date.now(),x:px,y:py-hS*.5,s:hS*2.1}); }
  if(!NL) debris(px,py-hS*.45,54,{z0:3,z1:hS*.9,sp0:.5,sp1:3,vz0:-.3,vz1:3,r0:1.5,r1:5,spread:w*.3,l0:110,l1:200,delay:8}); steam(px,py-hS*.3,8,{spread:w*.35,r0:8,r1:16,a:.24,spr:'dust',vz0:.3,vz1:.9});
  sparks(px,py-hS*.55,18,'255,90,60',{sp0:1,sp1:3.4}); addLight(px,py,w*4.2,'255,70,48',.85,1500); shockRing(px,py,NL?'150,112,88':'255,90,60',w*2.2,650,3); shake=Math.max(shake,6); sfx('break'); sfx('rocks');
  if(!t||!tokShown(t)) return;
  const fx=tfx(id); fx.glide={t0:Date.now()+SELF_HOLD,dur:SELF_HOP,x0:px,y0:py,h:w*.85,puff:1}; if(NL&&selfArt.stone[id]) selfCrust[id]=Date.now(); else { fx.tint={t0:Date.now()-150,dur:1000,col:'156,150,140',a:.94,fl:0}; tokShake(id,0,SELF_HOLD,2.4); }
  later(SELF_HOLD+SELF_HOP,()=>{ const q=MS().tokens.find(o=>o.id===id); if(!q||!tokShown(q)) return; sfx('slam'); shake=Math.max(shake,4); addLight(q.x,q.y,w*2.6,'255,60,40',.6,900); }); }
Object.assign(PFX,{
 self_wake:(x,y,o,w)=>{ let n=0; ((o&&o.l)||[]).forEach(e=>{ const id=selfCopyId(e.i); const t=MS().tokens.find(q=>q.id===id); if(!t||!tokShown(t)) return;      // скрито копие: при играчите статуята си стои
     const dl=n*((o&&o.gap)||0); n++; selfWake[e.i]={t0:Date.now()+dl}; tfx(id).glide={t0:Date.now()+dl+SELF_CRACK+900,dur:1,x0:-1e5,y0:-1e5};                     // пулчето не се вижда, докато камъкът се пука
     later(dl,()=>sfx('tell')); later(dl+SELF_CRACK,()=>selfBurst(e.i)); });
   if(!n) return; sfx('stone'); flickerUntil=Math.max(flickerUntil,Date.now()+SELF_CRACK+n*((o&&o.gap)||0)+900); if(n>1) cineFocus(x,y,19,SELF_CRACK+n*(o.gap||0)+SELF_HOLD+SELF_HOP+900); },
 self_fall:(x,y,o,w)=>{ if(o&&o.h&&IS_PLAYER) return; selfRubT[o.i]=Date.now(); addAnim('self_fall',x,y,o,620);
   if(selfNew()) selfChips(o.i,x,y,w); else debris(x,y-w*.55,48,{z0:2,z1:w*1.2,sp0:.4,sp1:2.6,vz0:-.2,vz1:2.8,r0:1.4,r1:4.8,spread:w*.28,l0:100,l1:190,delay:14}); steam(x,y-w*.2,7,{spread:w*.3,r0:7,r1:14,a:.22,spr:'dust',vz0:.3,vz1:.8});
   sparks(x,y-w*.6,14,'255,90,60',{sp0:.8,sp1:2.8}); addLight(x,y,w*3.4,'255,80,50',.7,1100); shake=Math.max(shake,7); sfx('rocks'); later(240,()=>sfx('slam')); },
 self_back:(x,y,o,w)=>{ delete selfWake[o.i]; delete selfRubT[o.i]; landPuff(x,y); sfx('close'); },
 self_reset:(x,y,o,w)=>{ selfWake={}; selfRubT={}; sfx('close'); },
 self_glow:(x,y,o,w)=>{ sfx('tell'); addLight(x,y,w*9,'255,196,120',.45,1500); }
});
Object.assign(ANIMD,{
 /* копието се срутва: образът му сивее, сляга се и изчезва в праха */
 self_fall:{ over:(a,k,now)=>{ if(typeof BBI==='undefined') return; const id=selfCopyId(a.o.i); if(selfDrawFall(a,k,id)) return; const e=BBI[id]; if(!e||!e.ok||!e.mips.length) return; const t={id}; const fh=bbH(t), fw=fh*e.ar; const m=e.mips[Math.min(1,e.mips.length-1)];
   const kk=easeO(k); ctx.globalAlpha=Math.max(0,1-k*1.15); ctx.translate(a.x+rnd(-2,2)*(1-k),a.y); ctx.scale(1+kk*.22,1-kk*.72); ctx.filter='none'; ctx.drawImage(m.c,0,0,m.w,m.h,-fw*e.d.ax,-fh*e.d.ay,fw,fh); } }
});

/* ---------- листовете ----------
   Всичко живо в Кръга се рисува от листове: свои (assets/self_fx_*.webp) и общите fx_* на двигателя. Теглят се при отваряне на картата;
   докато някой го няма, неговият ефект се рисува с код, по стария начин (функциите с 0 накрая). Тук няма правила, само вид: нищо не се
   пази в общото състояние и нищо не се праща. Правят се от assets/src/fx_self/self_fx_make.py.
   Седемте статуи са една и съща картинка с едни и същи пукнатини: видът им не казва коя на кой герой е. */
const SELF_FXN={statue:[1,1],braid:[1,1],coals:[2,2],floor:[1,1],vein:[1,1],rub:[2,2],brand:[2,2],smoke:[6,2],shard:[6,4],burst:[3,2]}, SELF_FXC=['flame','mist','puff','stone','ring'], SELF_FXS={};
let selfFxQ=0, selfFxT0=0, selfUp=[], selfBk={}, selfShat=[], selfFlash=[], selfCrust={}, selfBr={}, selfSeen={}, selfRubSeen={};
function selfCv(w,h){ const c=document.createElement('canvas'); c.width=Math.max(1,Math.round(w)); c.height=Math.max(1,Math.round(h)); return c; }
/* лист като платно с две умалени копия; докато не е дошъл — null */
function selfSh(n){ const e=SELF_FXS[n]; return e&&e.ok?e:null; }
function selfFxGone(n){ const e=SELF_FXS[n]; return !!e&&!e.ok&&e.n>=5; }
function selfFxReady(){ return Object.keys(SELF_FXN).every(selfSh)&&SELF_FXC.every(fxS); }
/* първо идва подложката, листовете — след нея, по два наведнъж, общите най-накрая. Прекъснато теглене се пробва пак до пет пъти, без да бави следващия лист. */
function selfLoad(){ if(!getImg('self').complete) return; for(let n;selfFxQ<2&&(n=Object.keys(SELF_FXN).find(n=>!SELF_FXS[n]));) selfFxGet(n); if(!selfFxQ) SELF_FXC.forEach(fxS); }
function selfFxGet(n){ const e=SELF_FXS[n]={ok:0,m:[],n:0,c:SELF_FXN[n][0],r:SELF_FXN[n][1],t:{}}, i=new Image(), src='assets/self_fx_'+n+'.webp'; let run=1; selfFxQ++; const next=()=>{ if(run){ run=0; selfFxQ--; selfLoad(); } };
  const done=()=>{ if(i.naturalWidth){ selfMips(e,i,i.naturalWidth,i.naturalHeight); e.ok=1; } next(); };
  i.onload=()=>{ if(i.decode) i.decode().then(done,done); else done(); }; i.onerror=()=>{ next(); if(++e.n<5) setTimeout(()=>{ i.src=src+'?'+e.n; },1500*e.n); }; i.src=src; }
function selfMips(e,im,w,h){ [1,.5,.25].forEach((k,l)=>{ const c=selfCv(w*k,h*k), g=c.getContext('2d'); g.imageSmoothingQuality='high'; g.drawImage(l?e.m[l-1]:im,0,0,c.width,c.height); e.m[l]=c; }); return e; }
/* оцветено копие на лист (умножение); цветовете са малко и постоянни */
function selfTn(n,col){ const e=selfSh(n); if(!e) return null; if(e.t[col]) return e.t[col]; const o=e.m[0], c=selfCv(o.width,o.height), g=c.getContext('2d'); g.drawImage(o,0,0); g.globalCompositeOperation='multiply'; g.fillStyle=`rgb(${col})`; g.fillRect(0,0,c.width,c.height); g.globalCompositeOperation='destination-in'; g.drawImage(o,0,0); return e.t[col]=selfMips({ok:1,m:[],c:e.c,r:e.r},c,c.width,c.height); }
/* клетка i от лист, с център x,y в точки от картата; fl обръща огледално */
function selfPc(e,i,x,y,w,h,rot,al,fl){ if(!e||al<=.004||w<=0||h<=0) return; const W0=e.m[0].width/e.c, k=w*cam.s*DPR/W0, im=e.m[k<.27?2:k<.54?1:0], cw=im.width/e.c, ch=im.height/e.r, sx=(i%e.c)*cw, sy=Math.floor(i/e.c)*ch, g=ctx.globalAlpha; ctx.globalAlpha=g*(al<1?al:1);
  if(rot||fl){ const c=Math.cos(rot||0), s=Math.sin(rot||0), f=fl?-1:1; ctx.save(); ctx.transform(c*f,s*f,-s,c,x,y); ctx.drawImage(im,sx,sy,cw,ch,-w/2,-h/2,w,h); ctx.restore(); }
  else ctx.drawImage(im,sx,sy,cw,ch,x-w/2,y-h/2,w,h); ctx.globalAlpha=g; }
/* картинка, огряна от светлината на залата (както двигателят огрява героите): пази се и се прави наново само когато светлината се е сменила видимо */
const SELF_LC={}; function selfLit(key,im,L,ev){ if(!L) return im; const q=L.slice(0,3).map(v=>Math.min(255,Math.round(v/12)*12)).join(); let o=SELF_LC[key]; if(o&&o.im===im&&(o.q===q||FRAME-o.f<(ev||4)&&FRAME>=o.f)) return o.c;
  if(!o) o=SELF_LC[key]={c:selfCv(1,1)}; const c=o.c, g=c.getContext('2d'); if(c.width!==im.width||c.height!==im.height){ c.width=im.width; c.height=im.height; } g.globalCompositeOperation='source-over'; g.clearRect(0,0,c.width,c.height); g.drawImage(im,0,0); g.globalCompositeOperation='multiply'; g.fillStyle=`rgb(${q})`; g.fillRect(0,0,c.width,c.height); g.globalCompositeOperation='destination-in'; g.drawImage(im,0,0); o.im=im; o.q=q; o.f=FRAME; return c; }
/* подложката: ако тегленето ѝ се е прекъснало, пробва се пак (без нея двигателят не рисува нищо); листовете тръгват след нея.
   Ядрото има и свой повторен опит (imgGuard): който пръв смени адреса, той тегли, другият отстъпва — затова се гледа дали адресът е още същият. */
let selfBn=0, selfBw=0; function selfBase(){ const b=getImg('self'); if(b.complete&&b.naturalWidth){ selfLoad(); return; } if(selfBw) return; selfBw=1; const ok=()=>{ selfBw=0; b.removeEventListener('error',no); selfLoad(); }, no=()=>{ if(++selfBn<6){ const was=b.src; setTimeout(()=>{ if(b.src===was&&b.complete&&!b.naturalWidth) b.src=MAPS.self.img+'?'+selfBn; },900*selfBn); } else selfLoad(); }; b.addEventListener('load',ok,{once:true}); b.addEventListener('error',no); if(b.complete) no(); }
/* влизане в картата: листовете тръгват; от мъглата на двигателя не остава нищо, тук прахът е рисуван (selfHaze) */
function selfLook(){ selfFxT0=selfFxT0||Date.now(); selfBase(); selfFxReset(); }
function selfFxReset(){ selfUp=[]; selfBk={}; selfShat=[]; selfFlash=[]; selfCrust={}; selfBr={}; selfSeen={}; selfRubSeen={}; }
function selfNew(){ return !!(selfSh('statue')&&selfSh('vein')&&selfSh('shard')&&selfSh('burst')); }
function selfFxPrep(){ if(fxS('mist')) for(let i=parts.length-1;i>=0;i--) if(parts[i].perm==='mist') parts.splice(i,1); }
/* заготовките (образите на копията, стъпките на пукнатините, резените на кръга, парчетата) се правят по една на няколко кадъра: така влизането и първото събуждане не засичат */
let selfWm=0, selfWn=0; const SELF_WM=[()=>selfPieces(),()=>selfRingAt(SELF_WARM),()=>selfFloorAt(SELF_WARM),()=>selfRingAt(SELF_HOT),()=>selfFloorAt(SELF_HOT),()=>selfTn('smoke','44,22,24'),()=>selfTn('smoke','255,84,48'),()=>selfTn('smoke','128,110,96'),()=>selfFlakes()];
function selfFxWarm(){ if(selfPrepOne()||selfWn++%2||!selfFxReady()) return; if(selfCk.length<SELF_CN) selfCrackStep(selfCk.length); else if(selfWm<SELF_WM.length) SELF_WM[selfWm++](); }
function selfPrepOne(){ for(let i=0;i<7;i++){ const id=selfCopyId(i); if(!selfArt.copy[id]){ selfMakeCopy(i); if(selfArt.copy[id]) return true; } }
  /* листовете са закъснели и образът е станал по стария начин: прави се наново, щом дойдат */
  if(selfCopyLook()) for(let i=0;i<7;i++){ const id=selfCopyId(i); if(selfArt.old[id]&&selfArt.copy[id]==='ok'){ selfMakeCopy(i,1); return true; } } return false; }
let selfGlS={}; function selfSoft(rgb){ return selfGlS[rgb]||(selfGlS[rgb]=mkSprite(128,radial([[0,`rgba(${rgb},1)`],[.35,`rgba(${rgb},.5)`],[.7,`rgba(${rgb},.13)`],[1,`rgba(${rgb},0)`]]))); }

/* ---------- статуята ---------- */
function selfStatueSheet(e){ const c=e.m[0], sil=selfCv(c.width,c.height), g=sil.getContext('2d'); g.drawImage(c,0,0); g.globalCompositeOperation='source-in'; g.fillStyle='#050406'; g.fillRect(0,0,c.width,c.height);
  /* отблясък отдолу, от светещата плетеница */
  const up=['255,148,78','255,66,40'].map(col=>{ const u=selfCv(c.width/2,c.height/2), h=u.getContext('2d'); h.drawImage(c,0,0,u.width,u.height); h.globalCompositeOperation='multiply'; h.fillStyle=`rgb(${col})`; h.fillRect(0,0,u.width,u.height); h.globalCompositeOperation='destination-in'; const lg=h.createLinearGradient(0,u.height,0,u.height*.25); lg.addColorStop(0,'rgba(0,0,0,1)'); lg.addColorStop(1,'rgba(0,0,0,0)'); h.fillStyle=lg; h.fillRect(0,0,u.width,u.height); h.drawImage(c,0,0,u.width,u.height); return u; });
  return {c,sil,up,m:e.m,w:c.width,h:c.height,ax:.5,ay:.976,fx:1}; }
function selfStMip(A,hS){ const k=hS*cam.s*DPR/A.h; return k<.27?2:k<.54?1:0; }
/* пукнатините тръгват от гърдите и пълзят навън: тъмен процеп, а в него жар */
const selfTmp=[]; function selfTmpC(n,w,h){ const c=selfTmp[n]||(selfTmp[n]=selfCv(w,h)); if(c.width!==w||c.height!==h){ c.width=w; c.height=h; } const g=c.getContext('2d'); g.globalCompositeOperation='source-over'; g.globalAlpha=1; g.clearRect(0,0,w,h); return [c,g]; }
let selfVnD=null; function selfVeinDark(){ return selfVnD||(selfVnD=selfTn('vein','26,12,8')); }
/* дванадесет готови стъпки, еднакви за всички статуи: правят се по една на кадър още преди да потрябват, после са само картинка върху картинка */
const SELF_CN=12, selfCk=[]; function selfCrackStep(j){ if(selfCk[j]) return selfCk[j]; const im=selfSh('statue').m[0], w=Math.round(im.width*.75), h=Math.round(im.height*.75), kc=(j+1)/SELF_CN, [m,gm]=selfTmpC(0,w,h), c=selfCv(w,h), g=c.getContext('2d'), cx=w*.5, cy=h*.236, r=Math.max(2,h*(.06+.86*Math.pow(kc,1.25)));
  const rg=gm.createRadialGradient(cx,cy,r*.55,cx,cy,r); rg.addColorStop(0,'rgba(0,0,0,1)'); rg.addColorStop(1,'rgba(0,0,0,0)'); const cut=S=>{ gm.globalCompositeOperation='source-over'; gm.clearRect(0,0,w,h); gm.drawImage(S,0,0,w,h); gm.globalCompositeOperation='destination-in'; gm.fillStyle=rg; gm.fillRect(0,0,w,h); };
  cut(selfVeinDark().m[0]); const o=1.4; g.globalAlpha=.9; [[-o,0],[o,0],[0,-o],[0,o]].forEach(([x,y])=>g.drawImage(m,x,y)); cut(selfSh('vein').m[0]); g.globalAlpha=.35+.65*kc; g.drawImage(m,0,0); g.globalCompositeOperation='lighter'; g.globalAlpha=.75*kc*kc; g.drawImage(m,0,0);
  if(kc>.45){ const q=(kc-.45)/.55, b=g.createRadialGradient(cx,cy*1.3,0,cx,cy*1.3,h*.55); b.addColorStop(0,`rgba(255,120,48,${.5*q*q})`); b.addColorStop(1,'rgba(255,60,24,0)'); g.globalCompositeOperation='source-over'; g.globalAlpha=1; g.fillStyle=b; g.fillRect(0,0,w,h); }
  g.globalCompositeOperation='destination-in'; g.globalAlpha=1; g.drawImage(im,0,0,w,h); return selfCk[j]=c; }
function selfDrawStatue(i,now){ const A=selfStatueArt(); if(!A.fx){ selfDrawStatue0(i,now); return; } const [x,y]=selfPedXY(i), cw=cellW(), hS=cw*SELF_SH, wS=hS*A.w/A.h; if(fxOff(x,y-hS*.5,hS)) return; const wk=selfWake[i], N=selfNew(); let kc=0; if(wk&&selfState().st[i]!==0){ kc=Math.max(0,(Date.now()-wk.t0)/SELF_CRACK); if(kc>1) kc=0; }      // след пукането статуя стои само когато копието ѝ е скрито: тогава е цяла, като другите
 
  if(kc>0&&!N){ selfDrawStatue0(i,now); return; }
  let bk=1; if(selfBk[i]){ bk=(Date.now()-selfBk[i])/SELF_BACK; if(bk>=1||bk<0||kc>0){ delete selfBk[i]; bk=1; } }
  let jx=0,jy=0; if(kc>0){ const a=kc*kc*1.9; jx=rnd(-a,a); jy=rnd(-a,a)*.35; } const fy=y+cw*.14, sh=bk<1?bk*bk:1;
  shadowBlob(x+hS*.3,fy+cw*.04,hS*.46,cw*.26,.42*sh); shadowBlob(x,fy,wS*.86,cw*.3,.6*sh);
  const l=selfStMip(A,hS), L=lightAt(x,y,now), al=bk<1?Math.max(0,(bk-.72)/.28):1; if(bk<1) selfGather(i,x,fy,bk,L); if(al<=0) return;
  const im=selfLit('st'+i,A.m[l],L);
  ctx.save(); ctx.translate(x+jx,fy+jy); ctx.globalAlpha=al; ctx.drawImage(im,-wS*A.ax,-hS*A.ay,wS,hS); if(kc>0){ const z=kc*SELF_CN-1, j=Math.floor(z), v=z-j; if(j>=0) ctx.drawImage(selfCrackStep(Math.min(SELF_CN-1,j)),-wS*A.ax,-hS*A.ay,wS,hS); if(j<SELF_CN-1){ ctx.globalAlpha=al*v; ctx.drawImage(selfCrackStep(j+1),-wS*A.ax,-hS*A.ay,wS,hS); } }
  ctx.globalCompositeOperation='lighter'; const g=selfGl*al*(.3+.06*Math.sin(now/700+i)); if(g>.01){ const r=Math.min(1,selfDk); if(r<.98){ ctx.globalAlpha=g*(1-r); ctx.drawImage(A.up[0],-wS*A.ax,-hS*A.ay,wS,hS); } if(r>.02){ ctx.globalAlpha=g*r; ctx.drawImage(A.up[1],-wS*A.ax,-hS*A.ay,wS,hS); } }
  if(kc>0) blit(selfSoft('255,84,40'),0,-hS*.62,hS*(.3+.42*kc),.42*kc*kc*(.9+.1*Math.sin(now/47)));
  ctx.restore(); }

/* статуята отгоре, пред героя зад нея: името под пулчето му остава отгоре (под него статуята вече е нарисувана) */
function selfDrawStatueOver(i,now){ const [x,y]=selfPedXY(i), cw=cellW(), hS=cw*SELF_SH; ctx.save(); if(cam.s>1.3||M.kind==='battle') MS().tokens.forEach(t=>{ if(!tokShown(t)) return; const P=dispPos(t); if(Math.abs(P.x-x)>cw*1.9||P.y>=y||P.y<y-hS*1.25) return; ctx.font=`600 ${11/cam.s}px Manrope`; const e=isBB(t)&&BBI[t.id], r=e&&e.d?cw*.36*(e.d.b||1):tokR0(), npc=t.type==='npc', w=Math.max(npc?r*2.2:0,ctx.measureText(fitName(t.name,Math.max(cw*2.3,92/cam.s))).width+4/cam.s), ly=P.y+r+(npc?2:4/Math.sqrt(cam.s)-2/cam.s), h=(npc?9/Math.sqrt(cam.s)-2:2/cam.s)+13/cam.s; ctx.beginPath(); ctx.rect(0,0,W,H); ctx.rect(P.x-w/2,ly,w,h); ctx.clip('evenodd'); });
  selfDrawStatue(i,now); ctx.restore(); }

/* ---------- строшаване: образът се реже на парчета по случайни стени; едни и същи за всички статуи ---------- */
function selfCut(im,seed,nx,ny){ const W0=im.width, H0=im.height, R=prng(seed), S=[]; for(let r=0;r<ny;r++) for(let c=0;c<nx;c++) S.push([(c+.5+(R()-.5)*.6)*W0/nx,(r+.5+(R()-.5)*.6)*H0/ny]);
  const P=[]; S.forEach(([sx,sy],n)=>{ let p=[[0,0],[W0,0],[W0,H0],[0,H0]]; S.forEach(([tx,ty],m)=>{ if(m===n||!p.length) return; const mx=(sx+tx)/2, my=(sy+ty)/2, dx=tx-sx, dy=ty-sy, f=q=>(q[0]-mx)*dx+(q[1]-my)*dy, o=[]; p.forEach((a,j)=>{ const b=p[(j+1)%p.length], fa=f(a), fb=f(b); if(fa<=0) o.push(a); if(fa*fb<0){ const t=fa/(fa-fb); o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]); } }); p=o; });
    if(p.length<3) return; const xs=p.map(q=>q[0]), ys=p.map(q=>q[1]); const x=Math.floor(Math.min(...xs)), y=Math.floor(Math.min(...ys)); P.push({p,x,y,w:Math.ceil(Math.max(...xs))-x,h:Math.ceil(Math.max(...ys))-y}); });
  const T=5; let X=0,Y=0,rh=0; const AW=Math.max(256,Math.ceil(W0*1.6)); P.forEach(q=>{ if(X+q.w+T>AW){ X=0; Y+=rh; rh=0; } q.sx=X; q.sy=Y; X+=q.w+T+2; rh=Math.max(rh,q.h+T+2); }); const at=selfCv(AW,Y+rh), g=at.getContext('2d'), one=selfCv(1,1), h=one.getContext('2d');
  P.forEach(q=>{ one.width=q.w+T; one.height=q.h+T; const path=()=>{ h.beginPath(); q.p.forEach((a,j)=>j?h.lineTo(a[0]-q.x,a[1]-q.y):h.moveTo(a[0]-q.x,a[1]-q.y)); h.closePath(); }; h.save(); path(); h.clip(); h.drawImage(im,-q.x,-q.y); h.restore(); h.globalCompositeOperation='source-atop'; path(); h.lineWidth=2.6; h.strokeStyle='rgba(18,11,8,.55)'; h.stroke();
    /* дебелината на камъка: същото парче, тъмно, малко надолу и вдясно */
    g.save(); g.shadowColor='rgb(38,27,21)'; g.shadowOffsetX=3; g.shadowOffsetY=4; g.drawImage(one,q.sx,q.sy); g.restore(); q.cx=(q.x+q.w/2)/W0; q.cy=(q.y+q.h/2)/H0; });
  return {at,P,w:W0,h:H0}; }
function selfPieces(){ return selfArt.pcs||(selfArt.pcs=selfCut(selfSh('statue').m[1],4711,2,6)); }
/* полетът на едно парче: тръгва от мястото си, пада с тежестта, удря пода, приплъзва се и остава да легне */
const SELF_G=880, SELF_BACK=640; function selfFly(b,t){ const g=SELF_G, tl=(b.vz+Math.sqrt(b.vz*b.vz+2*g*b.z))/g, u=Math.min(t,tl), s=t>tl?1-Math.exp(-(t-tl)*9):0; return {x:b.x+b.vx*u+b.vx*.09*s,y:b.gy*Math.min(1,u/tl)+b.gy*.12*s,z:Math.max(0,b.z+b.vz*u-g*u*u/2)+(t>tl?Math.max(0,Math.sin(Math.min(1,(t-tl)/.13)*Math.PI))*2.4:0),a:b.a*u,f:t>tl?1:0}; }
function selfShatter(i,x,y){ const C=selfPieces(), cw=cellW(), hS=cw*SELF_SH, wS=hS*C.w/C.h, A=selfStatueArt(), R=prng((i*977+31)>>>0), B=[];
  C.P.forEach((q,n)=>{ const ox=(q.cx-A.ax)*wS, z=(A.ay-q.cy)*hS, s=ox<0?-1:1; B.push({q,x:ox,z:Math.max(2,z),vx:ox*(2.4+2.6*R())+s*R()*46,vz:40+R()*170,gy:(R()-.32)*cw*.95,a:(R()-.5)*9,o:1300+R()*1300}); });
  for(let n=0;n<16;n++){ const an=R()*6.283; B.push({k:n<3?12+n*2:n<8?12+(n*5)%6:18+n%6,x:Math.cos(an)*wS*.3,z:hS*(.15+.75*R()),vx:Math.cos(an)*(60+90*R()),vz:60+R()*190,gy:(Math.sin(an)*.62+.1)*cw,a:(R()-.5)*11,o:1700+R()*1500,s:cw*(.42+.16*R())}); }
  selfShat.push({t0:Date.now(),i,x,y:y+cw*.14,B:B.sort((a,b)=>a.gy-b.gy)}); }
/* дребните късове при срутено копие */
function selfChips(i,x,y,w){ const R=prng((i*577+91)>>>0), B=[]; for(let n=0;n<13;n++){ const an=R()*6.283, v=26+58*R(); B.push({k:n<5?12+n:18+n%6,x:Math.cos(an)*w*.16,z:w*(.25+.95*R()),vx:Math.cos(an)*v,vz:20+R()*110,gy:(Math.sin(an)*.5+.12)*w*.95,a:(R()-.5)*9,o:1500+R()*2200,s:w*(.34+.14*R())}); } selfShat.push({t0:Date.now()+120,i,x,y:y+w*.12,B:B.sort((a,b)=>a.gy-b.gy)}); }
function selfPart(b,at,D,k,x,y,a,al,sq){ if(al<=.01) return; ctx.save(); ctx.globalAlpha=al; ctx.translate(x,y); if(a) ctx.rotate(a); if(b.k!=null){ const s=b.s, cw=D.width/6, ch=D.height/4; ctx.scale(1,sq); ctx.drawImage(D,(b.k%6)*cw,Math.floor(b.k/6)*ch,cw,ch,-s/2,-s/2,s,s); } else { const q=b.q; ctx.scale(k,k*sq); ctx.drawImage(at,q.sx,q.sy,q.w+4,q.h+5,-q.w/2,-q.h/2,q.w+4,q.h+5); } ctx.restore(); }
function selfDrawShat(){ if(!selfShat.length||!selfNew()) return; const n=Date.now(), cw=cellW(), C=selfPieces(), k=cw*SELF_SH/C.h, D0=selfSh('shard').m[1]; selfShat=selfShat.filter(s=>n-s.t0<4600&&n>=s.t0-200); selfShat.forEach(s=>{ if(fxOff(s.x,s.y,cw*4)) return; const L=lightAt(s.x,s.y,performance.now()), at=selfLit('sp'+s.i,C.at,L,20), D=selfLit('sd',D0,L,20), ms=n-s.t0; if(ms<0) return; s.B.forEach(b=>{ const al=1-Math.max(0,Math.min(1,(ms-b.o)/800)); if(al<=0) return; const p=selfFly(b,ms/1000); if(p.z<30&&cam.s*DPR>.5) shadowBlob(s.x+p.x+p.z*.2,s.y+p.y+3,cw*.14,cw*.08,.42*al*(1-p.z/30)); selfPart(b,at,D,k,s.x+p.x,s.y+p.y-p.z,p.a,al,p.f?.78:1); }); }); }
/* връщане: парчетата се вдигат от пода и се сглобяват обратно в статуята */
function selfGather(i,x,y,k,L){ if(!selfNew()) return; const C=selfPieces(), A=selfStatueArt(), cw=cellW(), hS=cw*SELF_SH, wS=hS*C.w/C.h, at=selfLit('sp'+i,C.at,L,20), R=prng(i*331+7); C.P.forEach(q=>{ const r=R(), an=R()*6.283, d=R()*.16, u=Math.max(0,Math.min(1,(k-d-(1-q.cy)*.2)/.52)), e=u*u*(3-2*u), sx=Math.cos(an)*cw*(.45+.5*r), sy=Math.sin(an)*cw*.4, hx=(q.cx-A.ax)*wS, hy=(q.cy-A.ay)*hS; selfPart({q},at,null,hS/C.h,x+sx+(hx-sx)*e,y+sy+(hy-sy)*e-Math.sin(Math.PI*e)*cw*.18,(r-.5)*3*(1-e),Math.min(1,k*7)*(k>.86?(1-k)/.14:1),.78+.22*e); }); }
/* светлината, която излиза от строшения камък */
function selfDrawFlash(){ if(!selfFlash.length) return; const e=selfSh('burst'), n=Date.now(); selfFlash=selfFlash.filter(f=>n-f.t0<720&&n>=f.t0-50); if(!e) return; ctx.save(); ctx.globalCompositeOperation='lighter'; selfFlash.forEach(f=>{ const ms=n-f.t0; if(fxOff(f.x,f.y,f.s)) return; const T=[0,50,110,220,390,560,720]; let i=0; while(i<5&&ms>=T[i+1]) i++; const u=(ms-T[i])/(T[i+1]-T[i]), s=f.s*(1+ms/2600), a=i===5?1-u:1; selfPc(e,i,f.x,f.y,s,s,0,a*(1-u*.9)*.95); if(i<5) selfPc(e,i+1,f.x,f.y,s,s,0,u*.95); }); ctx.restore(); }

/* ---------- копието ---------- */
function selfCopyLook(){ return !!(selfSh('vein')&&selfSh('statue')); }
/* тялото: тъмно, долу още по-тъмно, а през него прозират същите пукнатини, които строшиха камъка */
function selfCopyBody(g,w,h){ const V=selfSh('vein').m[0]; g.globalAlpha=1; g.globalCompositeOperation='multiply'; const lg=g.createLinearGradient(0,0,0,h); lg.addColorStop(0,'rgb(222,200,204)'); lg.addColorStop(.5,'rgb(196,166,170)'); lg.addColorStop(1,'rgb(112,84,88)'); g.fillStyle=lg; g.fillRect(0,0,w,h);
  const vw0=Math.max(w*1.05,h*.42); g.globalCompositeOperation='lighter'; g.globalAlpha=.5; g.drawImage(V,V.width*.1,V.height*.1,V.width*.8,V.height*.9,(w-vw0)/2,h*.12,vw0,h*.9); g.globalAlpha=1; }
/* кантът: жар отдолу, която нагоре гасне, и отблясък по самото тяло отляво */
function selfCopyRim(gs,ga,s,w,h){ const e=selfCv(w,h), q=e.getContext('2d'), o=h*.013; q.drawImage(s,0,0); q.globalCompositeOperation='destination-out'; q.drawImage(s,o,-o*.45); q.globalCompositeOperation='source-in'; q.fillStyle='rgb(255,74,38)'; q.fillRect(0,0,w,h);
  ga.save(); ga.globalCompositeOperation='source-atop'; ga.globalAlpha=.5; const f=selfCv(w*.3,h*.3); f.getContext('2d').drawImage(e,0,0,f.width,f.height); ga.imageSmoothingQuality='high'; ga.drawImage(f,0,0,w,h); ga.restore();
  const lg=gs.createLinearGradient(0,0,0,h); lg.addColorStop(0,'#c02a18'); lg.addColorStop(.55,'#e8381c'); lg.addColorStop(1,'#ff6a30'); gs.globalCompositeOperation='source-in'; gs.fillStyle=lg; gs.fillRect(0,0,w,h); }
/* същата фигура от камък: така излиза от статуята и така се разпада */
function selfStoneOf(im,w,h,p){ const k=Math.min(1,380/(h+2*p)), c=selfCv((w+2*p)*k,(h+2*p)*k), g=c.getContext('2d'), S=selfSh('statue').m[0], q=[p*k,p*k,w*k,h*k]; g.imageSmoothingQuality='high'; g.drawImage(im,...q);
  g.globalCompositeOperation='saturation'; g.fillStyle='#808080'; g.fillRect(0,0,c.width,c.height); g.globalCompositeOperation='screen'; g.fillStyle='rgb(40,40,40)'; g.fillRect(0,0,c.width,c.height); g.globalCompositeOperation='source-over'; g.fillStyle='rgba(126,122,118,.5)'; g.fillRect(0,0,c.width,c.height); g.globalCompositeOperation='multiply'; g.fillStyle='rgb(200,194,192)'; g.fillRect(0,0,c.width,c.height);
  g.globalCompositeOperation='overlay'; g.globalAlpha=.85; const sw=S.width*.5, sh=S.height*.3; for(let y=0;y<c.height;y+=c.width*sh/sw) g.drawImage(S,S.width*.25,S.height*.62,sw,sh,0,y,c.width,c.width*sh/sw); g.globalAlpha=1; g.globalCompositeOperation='destination-in'; g.drawImage(im,...q); return c; }
/* къде точно двигателят рисува фигурата */
/* наклонът, с който двигателят рисува фигурата (отскок, тръпка, ходене, вдигане): очите и кората вървят с нея */
function selfRot(P,now){ let r=0; if(P.lean){ const L=Math.hypot(P.lean[0],P.lean[1])||1; r+=Math.min(.4,L/cellW()*1.5)*(P.lean[0]/L); } if(P.walking) r+=Math.sin((P.wu||0)*Math.PI)*.05; if(P.lift>.05) r+=Math.sin(now/190)*.05*P.lift; return r; }
function selfFig(t){ if(!isBB(t)) return null; const e=BBI[t.id], F=BBF[t.id], P=dispPos(t); if(!e||!F||P.x<-9e4||P.pr>.12||P.rot||P.sq) return null; const cw=cellW(), K3=bbK(), fh=bbH(t), hB=cw/1.524*.07*K3, rB=cw*.36*(e.d.b||1); return {x:P.x+(P.lean?P.lean[0]:0),y:P.y+(P.lean?P.lean[1]:0)-K3*(P.hop||0)-(P.lift||0)*tokR0()*.5-hB+rB*.3,fw:fh*e.ar,fh,fx:F.fx,d:e.d,P}; }
/* каменната кора се лющи на люспи: десет стъпки от една и съща мозайка */
let selfFlk=null; function selfFlakes(){ if(selfFlk) return selfFlk; const w=72,h=108,R=prng(60217),S=[]; for(let n=0;n<64;n++) S.push([R()*w,R()*h,R()]); const V=new Float32Array(w*h); for(let y=0;y<h;y++) for(let x=0;x<w;x++){ let b=1e9,v=0; for(const s of S){ const d=(x-s[0])**2+(y-s[1])**2; if(d<b){ b=d; v=s[2]; } } V[y*w+x]=.25*(1-y/h)+.75*v; }
  return selfFlk=[...Array(10)].map((_,j)=>{ const c=selfCv(w,h), g=c.getContext('2d'), D=g.createImageData(w,h); for(let n=0;n<w*h;n++) D.data[n*4+3]=V[n]>(j+.5)/10?255:0; g.putImageData(D,0,0); return c; }); }
const selfCrC={}; function selfDrawCrust(now){ for(const id in selfCrust){ const ms=Date.now()-selfCrust[id], t=MS().tokens.find(q=>q.id===id); if(ms>1150||ms<-50||!t||!selfArt.stone[id]||!tokShown(t)){ delete selfCrust[id]; delete selfCrC[id]; continue; } const G=selfFig(t); if(!G) continue; if(MS().tokens.some(q=>{ if(q===t||!tokShown(q)) return false; const p=dispPos(q); return p.y>G.P.y&&p.y-G.P.y<G.fh*1.2&&Math.abs(p.x-G.P.x)<cellW(); })) continue;
    const k=Math.max(0,(ms-140)/1010), im=selfLit('cr'+id,selfArt.stone[id],lightAt(G.P.x,G.P.y,now),20), j=k>0?Math.min(9,Math.floor(k*10)):-1, o=selfCrC[id]||(selfCrC[id]={c:selfCv(im.width,im.height),j:-2}), c=o.c; if(o.j!==j){ o.j=j; const g=c.getContext('2d'); g.globalCompositeOperation='source-over'; g.clearRect(0,0,c.width,c.height); g.drawImage(im,0,0); if(j>=0){ g.globalCompositeOperation='destination-in'; g.imageSmoothingEnabled=true; g.drawImage(selfFlakes()[j],0,0,c.width,c.height); } }
    ctx.save(); ctx.globalAlpha=t.hidden?.5:1; ctx.translate(G.x,G.y); ctx.rotate(selfRot(G.P,now)); ctx.scale(G.fx,1); ctx.drawImage(c,-G.fw*G.d.ax,-G.fh*G.d.ay,G.fw,G.fh); ctx.restore(); } }
/* около живото копие: жар в пода под краката му (остава да гасне, където е минало), тъмен дим и няколко искри */
function selfAura(t,P,al,now){ const B=selfSh('brand'), S=selfTn('smoke','44,22,24'), H=selfTn('smoke','255,84,48'); if(!B||!S) return false; const cw=cellW(), n=Date.now(), q=selfBr[t.id]||(selfBr[t.id]=[]), l=q[q.length-1]; if(!l||l.out||Math.hypot(P.x-l.x,P.y-l.y)>cw*.55){ if(l&&!l.out) l.out=n; q.push({x:P.x,y:P.y,t0:n}); if(q.length>9) q.shift(); }
  if(fxOff(P.x,P.y,cw*3)) return true; const h=fxH(P.x*0+selfIdx(t)*97,31), up=(P.hop||0)>2?.3:1; ctx.save(); ctx.globalCompositeOperation='lighter'; blit(selfSoft('255,50,28'),P.x,P.y,cw*.95,(.2+.05*Math.sin(now/520+h))*al*up);
  for(let j=q.length-1;j>=0;j--){ const b=q[j], a=b.out?1-(n-b.out)/2600:1; if(a<=0){ q.splice(j,1); continue; } const g=Math.min(1,(n-b.t0)/420), v=fxH(b.x,b.y); selfPc(B,v%4,b.x,b.y,cw*1.75*(.6+.4*g),cw*1.5*(.6+.4*g),v%7*.9,al*g*a*a*(b.out?.8:.72+.2*Math.sin(now/430+v))); } ctx.restore();
  const e=BBS[t.id], fh=bbH(t), hh=Math.max(cw*.9,fh), far=cam.s*DPR<.6; for(let j=0;j<(far?2:4);j++){ const T=2300+j*370, z=now/T+j*.27+h*.01, m=Math.floor(z), u=z-m, r=fxH(m*37+j*11+h,j*5+3), red=j===3, ox=((r%100)/100-.5)*cw*.7, H1=hh*(.55+.4*u), W1=H1*.5; if(red) ctx.globalCompositeOperation='lighter'; selfPc(red?H:S,r%12,P.x+ox,P.y-hh*(.22+.55*u),W1,H1,((r>>3)%10-5)*.03,Math.sin(Math.PI*Math.min(1,u*1.05))*(red?.3:.85)*al*up,r&1); ctx.globalCompositeOperation='source-over'; }
  if(!far){ ctx.globalCompositeOperation='lighter'; for(let j=0;j<4;j++){ const T=1500+j*410, z=now/T+j*.31+h*.07, m=Math.floor(z), u=z-m, r=fxH(m*53+j*17,h+j); blit(SPR.spk,P.x+((r%100)/100-.5)*cw*.9+Math.sin(u*7+r)*3,P.y+cw*.1-u*hh*1.05,2.1+(r%3)*.5,(1-u)*Math.min(1,u*7)*.8*al*up); } ctx.globalCompositeOperation='source-over'; } return true; }
function selfEye(x,y,r,al,i,now){ if(!selfCopyLook()) return false; const f=.85+.1*Math.sin(now/330+i*2)+.05*Math.sin(now/97+i); blit(selfSoft('255,58,26'),x,y,r*1.5*f,.8*al); ctx.globalAlpha=1; ctx.save(); ctx.translate(x,y); ctx.scale(.62,1); blit(selfSoft('255,216,150'),0,-r*.06,r*.62,al); ctx.restore(); return true; }
/* копието се срутва: вкаменява се отдолу нагоре, пуква се и парчетата му падат там, където остават отломките */
function selfDrawFall(a,k,id){ const st=selfArt.stone[id], e=BBI[id]; if(!st||!selfNew()||!e||!e.ok) return false; const t={id}, cw=cellW(), fh=bbH(t), fw=fh*e.ar, ms=k*620, L=lightAt(a.x,a.y,performance.now()); if(!a.cut) a.cut=selfCut(st,a.o.i*71+5,3,5); const C=a.cut, oy=-cw/1.524*.07*bbK()+cw*.36*(e.d.b||1)*.3;
  ctx.translate(a.x,a.y+oy); if(ms<150){ const u=ms/150, m=e.mips[Math.min(1,e.mips.length-1)], im=selfLit('fa'+id,st,L,20); const j=1.4*u; ctx.translate(rnd(-j,j),0); ctx.drawImage(m.c,0,0,m.w,m.h,-fw*e.d.ax,-fh*e.d.ay,fw,fh); ctx.save(); ctx.beginPath(); ctx.rect(-fw,-fh*1.1*u,fw*2,fh*1.1*u+cw*.3); ctx.clip(); ctx.drawImage(im,-fw*e.d.ax,-fh*e.d.ay,fw,fh); ctx.restore(); return true; }
  const at=selfLit('fc'+id,C.at,L,20), t1=(ms-150)/1000, s=fh/C.h, out=1-Math.max(0,(ms-430)/190); C.P.forEach((q,n)=>{ const r=fxH(n*41+a.o.i*7,n*19), z0=(e.d.ay-q.cy)*fh, x0=(q.cx-e.d.ax)*fw, dl=Math.max(0,(1-q.cy)*.05), u=Math.max(0,t1-dl), z=z0-1500*u*u/2, zz=Math.max(-(r%10)*.02*cw+cw*.04,z), ld=z<=0?1:0; selfPart({q},at,null,s,x0*(1+u*1.5)+((r%21)-10)*u*2.6,-zz,((r%13)-6)*.16*Math.min(1,u*4),out,ld?.75:1); }); return true; }

/* ---------- отломките ---------- */
function selfDrawRubble(r){ const E=selfSh('rub'); if(!E){ selfDrawRubble0(r); return; } const cw=cellW(), t0=selfRubT[r.i], ms=t0?Date.now()-t0:1e9, k=Math.min(1,(ms-260)/480); if(k<=0||fxOff(r.x,r.y,cw*1.6)) return; const now=performance.now(), s=(r.seed||1)>>>0, S=cw*1.42, l=S*cam.s*DPR/300<.27?2:S*cam.s*DPR/300<.54?1:0; const im=selfLit('rb'+r.i,E.m[l],lightAt(r.x,r.y,now)), c=im.width/2, i=s%4;
  ctx.save(); ctx.globalAlpha=k; shadowBlob(r.x+cw*.06,r.y+cw*.09,cw*.8,cw*.56,.62*k); ctx.globalAlpha=k; ctx.translate(r.x,r.y); if(s>>3&1) ctx.scale(-1,1); const g=1-.12*(1-k); ctx.drawImage(im,(i%2)*c,(i>>1)*c,c,c,-S/2,-S*g/2,S,S*g); ctx.restore();
  if(ms<9000){ const e=Math.max(0,1-ms/5200), B=selfSh('brand'); if(e>0&&B){ ctx.save(); ctx.globalCompositeOperation='lighter'; blit(selfSoft('255,70,36'),r.x,r.y,cw*.85,.34*e*k); selfPc(B,(s>>2)%4,r.x,r.y-cw*.03,cw*1.02,cw*.86,s%6,k*Math.pow(e,.7)*(.85+.15*Math.sin(now/210))); ctx.restore(); }
    const D=selfTn('smoke','128,110,96'); if(D) for(let j=0;j<3;j++){ const z=now/2700+j*.35, m=Math.floor(z), u=z-m, h=fxH(m*31+j,s%991), a=Math.sin(Math.PI*u)*.6*Math.max(0,1-ms/9000)*k; selfPc(D,h%12,r.x+((h%50)/50-.5)*cw*.7,r.y-cw*(.3+.5*u),cw*(.4+.3*u),cw*(.8+.5*u),0,a,h&1); } } }

/* ---------- кръгът ---------- */
/* светещата плетеница е нарязана на 84 резена с меки, застъпени краища: всеки си има своя яркост и вълната минава гладко */
const SELF_RN=84, SELF_RT=108, selfRg={}; function selfRingAt(col){ if(selfRg[col]) return selfRg[col]; const e=selfTn('braid',col); if(!e) return null; const [cx,cy]=selfXY(SELF_RING.x,SELF_RING.y), rm=(SELF_RING.r0+SELF_RING.r1)/2*SELF_K, ox=Math.round(cx)-496, oy=Math.round(cy)-496, st=Math.PI*2/SELF_RN, im=e.m[0], gap=Math.asin((SELF_PEDR*SELF_K+4)/rm), T=[], tc=selfCv(SELF_RT,SELF_RT), g=tc.getContext('2d');
  for(let n=0;n<SELF_RN;n++){ const a=-Math.PI/2+n*st, d=Math.abs(((n*st)%(Math.PI*2/7)+Math.PI/7)%(Math.PI*2/7)-Math.PI/7); if(d<gap-st) continue; T.push({a,x:cx+Math.cos(a)*rm,y:cy+Math.sin(a)*rm}); }
  const N=11, at=selfCv(N*SELF_RT,Math.ceil(T.length/N)*SELF_RT), ga=at.getContext('2d'); T.forEach((q,n)=>{ const x0=q.x-SELF_RT/2, y0=q.y-SELF_RT/2; g.globalCompositeOperation='source-over'; g.clearRect(0,0,SELF_RT,SELF_RT); g.drawImage(im,ox-x0,oy-y0); g.globalCompositeOperation='destination-in';
    if(g.createConicGradient){ const w=g.createConicGradient(q.a-Math.PI,cx-x0,cy-y0), f=st/(Math.PI*2); w.addColorStop(0,'rgba(0,0,0,0)'); w.addColorStop(.5-f,'rgba(0,0,0,0)'); w.addColorStop(.5,'rgba(0,0,0,1)'); w.addColorStop(.5+f,'rgba(0,0,0,0)'); w.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=w; g.fillRect(0,0,SELF_RT,SELF_RT); }
    else { g.beginPath(); g.moveTo(cx-x0,cy-y0); g.arc(cx-x0,cy-y0,rm*1.3,q.a-st/2,q.a+st/2); g.closePath(); g.fill(); } q.i=n; ga.drawImage(tc,(n%N)*SELF_RT,Math.floor(n/N)*SELF_RT); });
  return selfRg[col]=Object.assign(selfMips({ok:1,m:[],c:N,r:Math.ceil(T.length/N)},at,at.width,at.height),{T}); }
/* пукнатините по пода: четири пръстена, през които пулсът върви от средата навън */
const selfFr={}; function selfFloorAt(col){ if(selfFr[col]) return selfFr[col]; const e=selfTn('floor',col); if(!e) return null; const s=404, R=[]; for(let n=0;n<4;n++){ const c=selfCv(s,s), g=c.getContext('2d'); g.drawImage(e.m[0],0,0,s,s); g.globalCompositeOperation='destination-in'; const r=s/2, w=g.createRadialGradient(r,r,0,r,r,r), m=n/3; if(m>0) w.addColorStop(Math.max(0,m-1/3),`rgba(0,0,0,${n===1?0:0})`); w.addColorStop(m,'rgba(0,0,0,1)'); if(m<1) w.addColorStop(m+1/3,'rgba(0,0,0,0)'); g.fillStyle=w; g.fillRect(0,0,s,s); R.push(c); } return selfFr[col]=R; }
const SELF_WARM='255,138,66', SELF_HOT='255,70,40';
function selfRingGlow(now){ if(!selfSh('braid')||!selfSh('floor')){ selfRingGlow0(now); return; } const n=Date.now(), wake=[]; for(const i in selfWake){ const d=n-selfWake[i].t0; if(d>0&&d<SELF_CRACK+1300) wake.push([-Math.PI/2+i*Math.PI*2/7,d<SELF_CRACK?Math.pow(d/SELF_CRACK,2):1-(d-SELF_CRACK)/1300]); } if(selfGl<.01&&!wake.length&&selfDk<.02) return;
  const [cx,cy]=selfXY(SELF_RING.x,SELF_RING.y), r0=SELF_RING.r0*SELF_K; if(fxOff(cx,cy,SELF_RING.r1*SELF_K)) return; ctx.save(); ctx.globalCompositeOperation='lighter';
  const draw=(E,mix,w)=>{ if(mix<.02) return; const S=SELF_RT; E.T.forEach(q=>{ if(fxOff(q.x,q.y,50)) return; const d=Math.abs(Math.atan2(Math.sin(q.a+Math.PI/2),Math.cos(q.a+Math.PI/2)))/Math.PI, on=Math.max(0,Math.min(1,selfGl*1.7-d*.7)); let a=on*(.56+.4*(.5+.5*Math.sin(now/620-q.a*3))+.1*Math.sin(now/1130+q.a*5)); if(w) wake.forEach(([b,v])=>{ const z=Math.atan2(Math.sin(q.a-b),Math.cos(q.a-b))/.34; a+=v*1.1*Math.exp(-z*z); }); selfPc(E,q.i,q.x,q.y,S,S,0,Math.min(1,a)*mix); }); };
  draw(selfRingAt(SELF_WARM),1-selfDk,0); if(selfDk>.02||wake.length){ const m=Math.max(selfDk,wake.length?.02+wake.reduce((m,v)=>Math.max(m,v[1]),0):0); draw(selfRingAt(SELF_HOT),Math.min(1,m),1); }
  const fl=(F,a)=>{ if(a<.01) return; F.forEach((c,j)=>{ ctx.globalAlpha=Math.min(1,a*(.62+.38*Math.sin(now/760-j*1.15))); ctx.drawImage(c,cx-404,cy-404,808,808); }); ctx.globalAlpha=1; }; if(selfDk<.98) fl(selfFloorAt(SELF_WARM),selfGl*(1-selfDk)*.2); if(selfDk>.02) fl(selfFloorAt(SELF_HOT),selfDk*(.36+.24*selfGl));
  /* отблясъкът на плетеницата върху тъмния под */
  if(selfGl>.02){ const p=.5+.5*Math.sin(now/1300); ctx.globalAlpha=(.55+.2*p)*selfGl; if(selfDk<.98){ ctx.globalAlpha*=1-selfDk; ctx.drawImage(selfRim(SELF_WARM),cx-r0,cy-r0,r0*2,r0*2); } if(selfDk>.02){ ctx.globalAlpha=(.55+.2*p)*selfGl*selfDk; ctx.drawImage(selfRim(SELF_HOT),cx-r0,cy-r0,r0*2,r0*2); } }
  /* искри, които се вдигат от светещите гънки */
  if(cam.s*DPR>.45) for(let j=0;j<18;j++){ const T=2100+j*137, z=now/T+j*.37, m=Math.floor(z), u=z-m, h=fxH(m*61+j*29,j*7+m), a=h/9973*6.283, q=((a+Math.PI/2)%(Math.PI*2/7)+Math.PI*2/7)%(Math.PI*2/7); if(q<.17||q>Math.PI*2/7-.17) continue; const r=(SELF_RING.r0+SELF_RING.r1)/2*SELF_K+(h%30-15), x=cx+Math.cos(a)*r+Math.sin(u*5+h)*4, y=cy+Math.sin(a)*r-u*(26+h%22); blit(SPR.spk,x,y,2+(h%3)*.5,(1-u)*Math.min(1,u*6)*.7*selfGl); }
  ctx.restore(); }
const selfRm={}; function selfRim(col){ return selfRm[col]||(selfRm[col]=mkSprite(384,radial([[0,`rgba(${col},0)`],[.62,`rgba(${col},0)`],[.9,`rgba(${col},.07)`],[.985,`rgba(${col},.19)`],[1,`rgba(${col},0)`]]))); }

/* ---------- залата ---------- */
/* двете каменни купи: жарта диша, над нея гори малък пламък */
const SELF_BOWL=[[229.8,864.6],[1561.6,864.4]];
function selfBowls(now){ const E=selfSh('coals'), F=fxS('flame'); if(!E||!F) return; const far=cam.s*DPR<.5; SELF_BOWL.forEach(([x,y],i)=>{ if(fxOff(x,y-20,80)) return; const b=flickF(i,now)*bowlF(i), z=now/1700+i*.5, m=Math.floor(z), u=z-m, s=u*u*(3-2*u); ctx.globalAlpha=1; selfPc(E,(m*3+i)%4,x,y,86,83,0,1); selfPc(E,((m+1)*3+i)%4,x,y,86,83,0,s);
    ctx.save(); ctx.globalCompositeOperation='lighter'; blit(selfSoft('255,128,48'),x,y-6,62,.4*b); [[-15,5,.62,13],[14,7,.68,24],[-1,-7,.8,5],[0,9,1,0]].forEach(([ox,oy,k,ph],j)=>{ if(far&&j<2) return; const t=now/84+ph+i*9.7, f=Math.floor(t), v=t-f, h=58*k*(.4+.6*b), w=h*.74; ctx.save(); ctx.transform(j&1?-1:1,0,.07*Math.sin(now/930+ph+i)+.03*Math.sin(now/410+ph),1,x+ox,y+oy); ctx.globalAlpha=.9*(1-v); fxC(F,f%36,-w/2,-h*.917,w,h); ctx.globalAlpha=.9*v; fxC(F,(f+1)%36,-w/2,-h*.917,w,h); ctx.restore(); }); ctx.restore(); }); ctx.globalAlpha=1; }
/* прахът в залата: бавни пластове и прашинки там, където пада светлина */
const SELF_SUN=[[896,300,240],[896,1420,250],[600,560,210],[1190,1150,210],[420,1130,190],[1340,520,190]];
function selfHaze(now){ const e=fxT('mist',selfDk>.5?'176,128,118':'206,186,158'); if(!e) return; ctx.save(); ctx.beginPath(); ctx.rect(0,0,W,H); ctx.clip(); for(let j=0;j<8;j++){ const T=31000+j*4300, z=now/T+j*.383, m=Math.floor(z), u=z-m, h=fxH(m*31+j*7,j*13+m*5), w=430+h%240, x=W*(.12+.76*((h%89)/89))+(j%2?1:-1)*(u-.5)*260, y=H*(.12+.76*((h%61)/61)); if(fxOff(x,y,w*.6)) continue; fxR(e,h%6,x,y,w,w*.52,(h%40-20)*.01,Math.sin(Math.PI*u)*.17); } ctx.restore();
  if(cam.s*DPR<.55) return; ctx.save(); ctx.globalCompositeOperation='lighter'; for(let j=0;j<42;j++){ const [sx,sy,sr]=SELF_SUN[j%6], T=9000+j*311, z=now/T+j*.291, m=Math.floor(z), u=z-m, h=fxH(m*17+j*41,j*3+m), a=h/9973*6.283, r=sr*Math.sqrt((h%97)/97), x=sx+Math.cos(a)*r+Math.sin(u*6+j)*14, y=sy+Math.sin(a)*r*.8+u*34; if(fxOff(x,y,4)) continue; blit(selfSoft('255,226,178'),x,y,1.7+(h%4)*.45,Math.sin(Math.PI*u)*(.34+.22*Math.sin(now/600+j))*(1-.55*selfDk)); } ctx.restore(); }
/* мрежата: същите линии на същите места, но врязани в камъка — тъмна бразда и осветен ръб */
function selfGrid(){ if(!selfSh('statue')) return false; const g=cellW(), w=1/cam.s, d=Math.max(.9*w,.7); ctx.save(); const ln=o=>{ ctx.beginPath(); for(let x=0;x<=W;x+=g){ ctx.moveTo(x+o,0); ctx.lineTo(x+o,H); } for(let y=0;y<=H;y+=g){ ctx.moveTo(0,y+o); ctx.lineTo(W,y+o); } ctx.stroke(); }; ctx.lineWidth=d*1.15; ctx.strokeStyle='rgba(14,9,6,.36)'; ln(0); ctx.lineWidth=d*.8; ctx.strokeStyle='rgba(255,236,206,.13)'; ln(d); ctx.restore(); return true; }

/* ---------- какво се е сменило от миналия кадър (само за вида) ---------- */
function selfWatch(){ const f=selfState(), n=Date.now(); for(let i=0;i<7;i++){ const up=selfStatueUp(i), wk=selfWake[i]; if(selfUp[i]===false&&up&&!(wk&&n<wk.t0+SELF_CRACK)&&selfNew()){ selfBk[i]=n; const [x,y]=selfPedXY(i); steam(x,y+4,5,{spread:cellW()*.3,r0:6,r1:12,a:.2,spr:'dust',vz0:.1,vz1:.4}); } selfUp[i]=up; }
  if(!selfNew()) return; const puff=(x,y)=>steam(x,y-6,6,{spread:cellW()*.26,r0:6,r1:13,a:.24,spr:'smoke',vz0:.25,vz1:.7}), out={}; MS().tokens.forEach(t=>{ if(!selfOut(t)) return; const P=dispPos(t); if(P.x>-9e4) out[t.id]=[P.x,P.y]; }); for(const id in selfSeen) if(!out[id]){ const i=PCS.findIndex(p=>'self_'+p.id===id), w=selfWake[i]; if(!(selfRubT[i]&&n-selfRubT[i]<2500)&&f.st[i]!==3&&!(w&&n<w.t0+SELF_CRACK+900)) puff(...selfSeen[id]); delete selfBr[id]; } selfSeen=out;
  const rb={}; f.rub.forEach(r=>{ if(!(IS_PLAYER&&r.h)) rb[r.i]=[r.x,r.y]; }); for(const i in selfRubSeen) if(!rb[i]) puff(...selfRubSeen[i]); selfRubSeen=rb; }

/* ---------- рисуване ---------- */
function selfDrawGround(now){ const f=selfState(); if(!f) return;
  if((selfTick++%20)===0) selfPrepArt(); selfFxWarm(); selfWatch();
  /* светлината пада, докато има будно копие, което този екран вижда */
  const any=MS().tokens.some(selfOut); const dt=Math.max(0,Math.min(1500,now-(selfLast||now))); selfLast=now;      // по време, не по кадри: и бавен екран потъмнява за същото време
  selfDk+=((any?1:0)-selfDk)*(1-Math.exp(-dt/650)); selfGl+=((f.glow?1:0)-selfGl)*(1-Math.exp(-dt/450));
  M.amb=SELF_AMB0.map((v,n)=>Math.round(v+(SELF_AMB1[n]-v)*selfDk)); }
function selfLights(now,cw){ const f=selfState(); if(!f) return; const [cx,cy]=selfXY(SELF_RING.x,SELF_RING.y); const R=SELF_RING.r1*SELF_K;
  if(selfGl>.01){ const p=.5+.5*Math.sin(now/900); const col=selfDk>.5?'255,70,48':'255,200,128'; lightPool(cx,cy,R*1.25,col,(.16+.1*p)*selfGl); }
  MS().tokens.forEach(t=>{ if(!selfOut(t)) return; const P=dispPos(t); lightPool(P.x,P.y,cw*1.5,'255,56,40',.2+.06*Math.sin(now/300+P.x)); }); }
function selfRingGlow0(now){ if(selfGl<.01) return; const [cx,cy]=selfXY(SELF_RING.x,SELF_RING.y); const r0=SELF_RING.r0*SELF_K, r1=SELF_RING.r1*SELF_K, rm=(r0+r1)/2; const red=selfDk; const col=`${255},${Math.round(196-130*red)},${Math.round(120-76*red)}`;
  const gap=Math.asin(Math.min(.9,(SELF_PEDR*SELF_K+6)/rm)); ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineCap='butt';
  for(let i=0;i<7;i++){ const a0=-Math.PI/2+i*Math.PI*2/7+gap, a1=-Math.PI/2+(i+1)*Math.PI*2/7-gap, n=7; for(let s=0;s<n;s++){ const b0=a0+(a1-a0)*s/n, b1=a0+(a1-a0)*(s+1)/n+.004; const wv=.5+.5*Math.sin(now/620-(b0+b1)*1.5);
      ctx.strokeStyle=`rgba(${col},${(.1+.2*wv)*selfGl})`; ctx.lineWidth=(r1-r0)*.62; ctx.beginPath(); ctx.arc(cx,cy,rm,b0,b1); ctx.stroke();
      ctx.strokeStyle=`rgba(${col},${(.08+.26*wv)*selfGl})`; ctx.lineWidth=(r1-r0)*.12; ctx.beginPath(); ctx.arc(cx,cy,rm,b0,b1); ctx.stroke(); } }
  const p=.5+.5*Math.sin(now/1300); const rg=ctx.createRadialGradient(cx,cy,r0*.2,cx,cy,r0); rg.addColorStop(0,`rgba(${col},0)`); rg.addColorStop(.82,`rgba(${col},${(.03+.03*p)*selfGl})`); rg.addColorStop(1,`rgba(${col},${(.1+.07*p)*selfGl})`); ctx.fillStyle=rg; ctx.beginPath(); ctx.arc(cx,cy,r0,0,7); ctx.fill();
  ctx.restore(); }
function selfDrawStatue0(i,now){ const A=selfStatueArt(); const [x,y]=selfPedXY(i); const cw=cellW(), hS=cw*SELF_SH, wS=hS*A.w/A.h; const wk=selfWake[i]; let kc=0; if(wk&&selfState().st[i]!==0) kc=Math.max(0,Math.min(1,(Date.now()-wk.t0)/SELF_CRACK));
  let jx=0,jy=0; if(kc>0){ const a=kc*kc*2.8; jx=rnd(-a,a); jy=rnd(-a,a)*.4; } const fy=y+cw*.14;
  shadowBlob(x+hS*.3,fy+cw*.04,hS*.46,cw*.26,.42); shadowBlob(x,fy,wS*.6,cw*.3,.55);
  ctx.save(); ctx.translate(x+jx,fy+jy); ctx.drawImage(kc>0?selfCrackArt(i,kc):A.c,-wS*A.ax,-hS*A.ay,wS,hS);
  const L=lightAt(x,y,now); if(L){ const d=Math.max(0,Math.min(.72,1-(L[0]+L[1]+L[2])/765*1.06)); if(d>.01){ ctx.globalAlpha=d; ctx.drawImage(A.sil,-wS*A.ax,-hS*A.ay,wS,hS); ctx.globalAlpha=1; } }
  if(kc>0){ ctx.globalCompositeOperation='lighter'; const r=hS*(.3+.5*kc); const rg=ctx.createRadialGradient(0,-hS*.5,0,0,-hS*.5,r); rg.addColorStop(0,`rgba(255,70,40,${.34*kc})`); rg.addColorStop(1,'rgba(255,60,30,0)'); ctx.fillStyle=rg; ctx.fillRect(-r,-hS*.5-r,r*2,r*2); }
  ctx.restore(); }
function selfDrawRubble0(r){ const cw=cellW(); const R=prng((r.seed||1)>>>0); const t0=selfRubT[r.i]; const k=t0?Math.min(1,(Date.now()-t0-260)/480):1; if(k<=0) return; ctx.save(); ctx.globalAlpha=k; shadowBlob(r.x+cw*.05,r.y+cw*.06,cw*.7,cw*.5,.6); blit(SPR.dust,r.x,r.y,cw*.62,.3);
  const P=[]; for(let n=0;n<30;n++){ const an=R()*6.283, d=Math.pow(R(),.7)*cw*(n<5?.2:.44); P.push({x:r.x+Math.cos(an)*d,y:r.y+Math.sin(an)*d*.82,s:cw*(.035+R()*.055)*(n<5?2.1:1),a:R()*6.283,v:(66+R()*52)|0,q:[.75+R()*.5,.75+R()*.5,.75+R()*.5,.75+R()*.5,.75+R()*.5]}); } P.sort((a,b)=>a.y-b.y);
  P.forEach(p=>{ const poly=(dx,dy)=>{ ctx.beginPath(); for(let j=0;j<5;j++){ const an=p.a+j/5*6.283, rr=p.s*p.q[j]; const px=p.x+dx+Math.cos(an)*rr, py=p.y+dy+Math.sin(an)*rr*.82; if(j) ctx.lineTo(px,py); else ctx.moveTo(px,py); } ctx.closePath(); };
    ctx.fillStyle='rgba(0,0,0,.45)'; poly(p.s*.22,p.s*.26); ctx.fill(); ctx.fillStyle=`rgb(${p.v+8},${p.v},${p.v-14})`; poly(0,0); ctx.fill(); ctx.strokeStyle='rgba(18,15,12,.7)'; ctx.lineWidth=Math.max(.6,p.s*.08); ctx.stroke();
    ctx.fillStyle='rgba(255,240,205,.13)'; ctx.beginPath(); ctx.ellipse(p.x-p.s*.2,p.y-p.s*.24,p.s*.42,p.s*.26,p.a,0,7); ctx.fill(); });
  if(t0){ const e=1-Math.min(1,(Date.now()-t0)/5200); if(e>0){ ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=1; const rr=cw*.7, rg=ctx.createRadialGradient(r.x,r.y,0,r.x,r.y,rr); rg.addColorStop(0,`rgba(255,70,40,${.3*e})`); rg.addColorStop(1,'rgba(255,60,30,0)'); ctx.fillStyle=rg; ctx.fillRect(r.x-rr,r.y-rr,rr*2,rr*2); } }
  ctx.restore(); }
/* статуята минава над пулчетата само когато зад нея стои пулче, а пред нея няма */
function selfStatueOver(i){ const [x,y]=selfPedXY(i); const cw=cellW(), hS=cw*SELF_SH; let back=false, front=false; MS().tokens.forEach(t=>{ if(!tokShown(t)) return; const P=dispPos(t); if(Math.abs(P.x-x)>cw*1.3) return; if(P.y<y&&P.y>y-hS*1.25) back=true; else if(P.y>=y&&P.y<y+cw*2.2) front=true; }); return back&&!front; }
function selfDrawUnder(now){ const f=selfState(); if(!f) return; const cw=cellW();
  selfBowls(now); selfRingGlow(now); selfHaze(now);
  f.rub.forEach(r=>{ if(IS_PLAYER&&r.h) return; selfDrawRubble(r); });
  for(let i=0;i<7;i++) if(selfStatueUp(i)) selfDrawStatue(i,now); selfDrawFlash(); selfDrawShat();
  /* копията хвърлят по-тъмна сянка и тлеят отдолу */
  MS().tokens.forEach(t=>{ if(!selfOut(t)) return; const P=dispPos(t); if(P.x<-9e4) return; const al=t.hidden?.5:1; shadowBlob(P.x+cw*.2,P.y+cw*.1,cw*1.02,cw*.66,.62*al); if(selfAura(t,P,al,now)) return;
    ctx.save(); ctx.globalCompositeOperation='lighter'; const p=.5+.5*Math.sin(now/340+P.x*.01), rr=cw*.78; const rg=ctx.createRadialGradient(P.x,P.y,cw*.2,P.x,P.y,rr); rg.addColorStop(0,`rgba(255,48,30,${(.2+.12*p)*al})`); rg.addColorStop(1,'rgba(255,40,24,0)'); ctx.fillStyle=rg; ctx.beginPath(); ctx.ellipse(P.x,P.y,rr,rr*.78,0,0,7); ctx.fill(); ctx.restore(); }); }
function selfCovPath(o){ const k=SELF_K, p=o.p; if(o.s==='c'){ ctx.beginPath(); ctx.arc(p[0]*k,p[1]*k,p[2]*k,0,7); return [p[0]*k,p[1]*k]; } if(o.s==='l'){ capsulePath(p[0]*k,p[1]*k,p[2]*k,p[3]*k,p[4]*k); return [(p[0]+p[2])/2*k,(p[1]+p[3])/2*k]; }
  ctx.beginPath(); let sx=0,sy=0; p.forEach((q,n)=>{ if(n) ctx.lineTo(q[0]*k,q[1]*k); else ctx.moveTo(q[0]*k,q[1]*k); sx+=q[0]; sy+=q[1]; }); ctx.closePath(); return [sx/p.length*k,sy/p.length*k]; }
function selfDrawCover(){ const f=selfState(); const lw=1.5/cam.s, fs=11/cam.s; ctx.save(); ctx.lineJoin='round'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.font=`700 ${fs}px Manrope`;
  const one=(o)=>{ const C=SELF_CC[o.c]; ctx.setLineDash(o.c==='h'?[7/cam.s,5/cam.s]:[]); ctx.lineWidth=lw*(o.c==='t'?1.5:1); ctx.strokeStyle=C.s; ctx.fillStyle=C.f; const m=selfCovPath(o); ctx.fill(); ctx.stroke();
    if(o.s==='c'&&o.p[2]<24) return; ctx.setLineDash([]); ctx.lineWidth=3/cam.s; ctx.strokeStyle='rgba(0,0,0,.75)'; ctx.strokeText(C.m,m[0],m[1]); ctx.fillStyle=C.s; ctx.fillText(C.m,m[0],m[1]); };
  SELF_COV.forEach(one); for(let i=0;i<7;i++) one({c:selfStatueUp(i)?'q':'h',s:'c',p:[SELF_PED[i][0],SELF_PED[i][1],SELF_PEDR+2]});
  f.rub.forEach(r=>one({c:'h',s:'c',p:[r.x/SELF_K,r.y/SELF_K,cellW()*.5/SELF_K]})); ctx.restore(); }
function selfDrawOver(now){ const f=selfState(); if(!f) return; const cw=cellW();
  for(let i=0;i<7;i++) if(selfStatueUp(i)&&selfStatueOver(i)) selfDrawStatueOver(i,now);
  selfDrawCrust(now);
  /* очите на копията светят и в тъмното */
  if(typeof BBI!=='undefined'&&typeof BBF!=='undefined') MS().tokens.forEach(t=>{ const i=selfIdx(t); if(i<0||!selfOut(t)||!isBB(t)) return; const ey=selfArt.eyes[t.id]; const e=BBI[t.id]; if(!ey||!e||!e.ok) return; const wk=selfWake[i]; if(wk&&Date.now()<wk.t0+SELF_CRACK+SELF_HOLD*.7) return;
    const P=dispPos(t); if(P.x<-9e4||P.pr>.12||P.rot||P.sq||(t.cond&&(t.cond.pit||t.cond.grab))) return; const F=BBF[t.id]; if(!F) return; let X=P.x,Y=P.y; if(P.lean){ X+=P.lean[0]; Y+=P.lean[1]; }
    const K3=bbK(), fh=bbH(t), fw=fh*e.ar, hB=cw/1.524*.07*K3, rB=cw*.36*(e.d.b||1), up=K3*(P.hop||0)+(P.lift||0)*tokR0()*.5, oy=Y-up-hB+rB*.3; const al=(t.hidden?.5:1)*(.75+.25*Math.sin(now/260+i)), ra=selfRot(P,now), rc=Math.cos(ra), rs=Math.sin(ra);
    ctx.save(); ctx.globalCompositeOperation='lighter'; ey.forEach(([ex,eyy])=>{ const lx=(ex-e.d.ax)*fw*F.fx, ly=(eyy-e.d.ay)*fh, x=X+lx*rc-ly*rs, y=oy+lx*rs+ly*rc, r=Math.max(fh*.03,1.7/cam.s); if(selfEye(x,y,r,al,i,now)) return; const rg=ctx.createRadialGradient(x,y,0,x,y,r); rg.addColorStop(0,`rgba(255,230,190,${al})`); rg.addColorStop(.28,`rgba(255,64,36,${.85*al})`); rg.addColorStop(1,'rgba(255,40,20,0)'); ctx.fillStyle=rg; ctx.fillRect(x-r,y-r,r*2,r*2); }); ctx.restore(); });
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
    enter(){ selfWake={}; selfRubT={}; selfLast=0; selfDk=MS().tokens.some(t=>selfIdx(t)>=0&&tokShown(t))?1:0; selfGl=selfState()&&selfState().glow?1:0; selfLook(); selfPrepArt(); },
    leave(){ selfWake={}; M.amb=SELF_AMB0.slice(); },
    drawGround:selfDrawGround, grid:selfGrid, drawUnder:selfDrawUnder, drawOver:selfDrawOver, lights:selfLights,
    panel:selfPanel,
    tokenInfo(t){ const i=selfIdx(t); return i<0?null:'Копие на <b>'+esc(PCS[i].name)+'</b> — ползва неговия лист. Управлява се от „Капани“ → Статуи и копия.'; },
    tokenDown(t){ const i=selfIdx(t); if(i<0) return undefined; selfFall(i); return false; },
    mobs(){ return '<p class="muted" style="margin-top:10px">Копията на героите слизат от статуите: „Капани“ → Кръгът.</p>'; }
  }
});
