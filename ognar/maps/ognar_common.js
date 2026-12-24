/* ============================================================
   Залата на Огнар · Общата част за всички места на храма.
   Зарежда се след maps/hub.js и преди местата (виж maps/levels.js). Имената тук започват с og / OG_.
   Как се прави ново място с нея — в zalata-na-ognar.md, раздел „Как се прави ново място“.

   Какво дава:
   · ogPeople(списък, 'файл_dm')  — вписва именувани хора в регистъра на храма (само видимото: образ, едрина).
                                    Името, белегът жив/паднал и бележките са в maps/<файл_dm>.js, който се зарежда само при Водещия.
   · ogSheet(ключ, {src,cols,cell}) — още един лист с портрети.
   · ogPlace({...})               — прави ниво за едно място от AREAS: картинка, грид, врати, огньове, кой къде стои денем и вечер, тълпа.
                                    Сама попълва AREAS[id].map, .grid и .npcs и вика registerMap.
   Останалото е вътре: показан/скрит, „представи се“, бележки само при Водещия, картата на човек при играчите,
   влаченето на хора от Водещия, тълпата, светлината ден/вечер, панелът „Хора“.

   Общото състояние е едно за храма — S.maps.hub.og (до at, night и sb от hub.js) — и държи само промененото:
     np:{id:{s:1,                   показан на играчите (важи във всяко място, където човекът отиде)
             i:'Име',               представил се е (името, което виждат играчите)
             m:[x,y,фаза,място]}}   преместен от Водещия (важи за деня или за вечерта, в която е преместен)
     cr:{място:1}                   тълпата на това място е скрита за играчите
     notes:{id:'…'}                 бележки на Водещия — шифровани с ключ от dmSeal; екран на играч не може да ги прочете
   Тълпата се смята от едно число за място и не е в състоянието. Рисуват се само фигурите в кадър.
   ============================================================ */

/* ---------- Регистър ---------- */
const OG_NPC=[], OG_BY={}, OG_PLACES={}, OG_HOME={};          // OG_HOME[id]=[денем, вечер], всяко {pl,x,y} или null
const OG_SHEETS={a:{src:'assets/hall_faces.webp',cols:6,cell:256}};
window.OG_DM=window.OG_DM||{};
const OG_DMF={};
function ogDmFile(name){ if(IS_PLAYER||!name||OG_DMF[name]) return; OG_DMF[name]=1; const s=document.createElement('script'); s.src='maps/'+name+'.js?v='+(window.BUILD||'0'); s.onload=()=>{ try{ if(ogP()) buildTraps(); else if(M&&M.id==='hub') buildScene(); }catch(e){} }; document.head.appendChild(s); }
function ogSheet(key,def){ OG_SHEETS[key]=def; }
function ogPeople(list,dmFile){ (list||[]).forEach(n=>{ if(!n||!n.id) return; if(OG_BY[n.id]){ console.warn('ogPeople: повторен човек',n.id); return; } OG_BY[n.id]=n; OG_NPC.push(n); if(!OG_HOME[n.id]) OG_HOME[n.id]=[null,null]; }); ogDmFile(dmFile); }
function ogDm(id){ return (!IS_PLAYER&&window.OG_DM&&window.OG_DM[id])||null; }
function ogP(){ return (typeof M!=='undefined'&&M&&OG_PLACES[M.id])||null; }

/* ---------- Състояние ---------- */
function ogSt(){ const o=hubOg(); if(!o.np||typeof o.np!=='object') o.np={}; if(!o.notes||typeof o.notes!=='object') o.notes={}; if(!o.cr||typeof o.cr!=='object') o.cr={};
  /* запис от пробата (преди общата част): хората на залата бяха в S.maps.hall.hall */
  const old=typeof S!=='undefined'&&S&&S.maps&&S.maps.hall&&S.maps.hall.hall; if(old&&typeof old==='object'){ try{ Object.keys(old.np||{}).forEach(id=>{ const q=old.np[id]; if(!q||o.np[id]) return; const z={}; if(q.s) z.s=1; if(q.i) z.i=q.i; if(Array.isArray(q.m)) z.m=[q.m[0],q.m[1],q.m[2],'hall']; o.np[id]=z; }); Object.keys(old.notes||{}).forEach(id=>{ if(!o.notes[id]) o.notes[id]=old.notes[id]; }); if(old.crowd===0) o.cr.hall=1; }catch(e){} delete S.maps.hall.hall; }
  return o; }
function ogNp(id){ return ogSt().np[id]||{}; }
function ogNpW(id){ const f=ogSt(); return f.np[id]||(f.np[id]={}); }
function ogNpTidy(id){ const f=ogSt(), q=f.np[id]; if(q&&!q.s&&!q.i&&!q.m) delete f.np[id]; }
function ogPhase(){ return hubNight()?1:0; }
/* къде е човекът в тази фаза: {pl,x,y} или null (не е в нито едно готово място) */
function ogWhere(n,ph){ if(ph==null) ph=ogPhase(); const q=ogNp(n.id); if(q.m&&q.m[2]===ph&&OG_PLACES[q.m[3]]) return {pl:q.m[3],x:q.m[0],y:q.m[1],mv:1}; const h=OG_HOME[n.id]; return (h&&h[ph])||null; }
/* мястото му върху картата на това място (пиксели) или null, ако сега не е тук */
function ogPos(n,ph,pl){ const w=ogWhere(n,ph); return w&&w.pl===(pl||(M&&M.id))?[w.x,w.y]:null; }
function ogSees(n){ return !IS_PLAYER||!!ogNp(n.id).s; }
function ogR(n){ const P=ogP(); return (P?P.cw:48)*.46*(n.sz||1); }
function ogNpcAt(x,y){ if(!ogP()) return null; for(let i=OG_NPC.length-1;i>=0;i--){ const n=OG_NPC[i]; if(!ogSees(n)) continue; const p=ogPos(n); if(p&&Math.hypot(p[0]-x,p[1]-y)<=ogR(n)*1.08) return n; } return null; }
/* името, което този екран има право да покаже: при Водещия — от бележките; при играчите — само след „представи се“ */
function ogName(n){ const q=ogNp(n.id); if(IS_PLAYER) return q.i||''; const d=ogDm(n.id); return (d&&d.name)||q.i||''; }
/* именуваните, които сега са на това място (за хъба и за панела) */
function ogAreaPeople(pl,ph){ return OG_NPC.filter(n=>{ const w=ogWhere(n,ph); return w&&w.pl===pl; }); }

/* ---------- Действия на Водещия ---------- */
let ogSel=null, ogDrag=null, ogDoorsOn=true, ogAwayOpen=false;
function ogUi(){ if(IS_PLAYER) return; buildTraps(); }
/* Хрониката пътува в общото състояние, затова в нея влиза само име, което играчите вече знаят */
function ogLogName(n){ const q=ogNp(n.id); return q.i?esc(q.i):'някой, който още не се е представил'; }
function ogShow(id,v){ if(IS_PLAYER||!OG_BY[id]) return; const n=OG_BY[id], q=ogNpW(id); v=v==null?!q.s:!!v; if(!!q.s===v){ ogNpTidy(id); return; }
  if(v) q.s=1; else delete q.s; ogNpTidy(id); log(`${v?'👁 Показан':'◌ Скрит'}: ${ogLogName(n)}.`); const p=ogPos(n); if(v&&p) pushFx('og_show',p[0],p[1],{}); save(true); ogUi(); }
function ogIntro(id,v){ if(IS_PLAYER||!OG_BY[id]) return; const n=OG_BY[id], d=ogDm(id); if(!d||!d.name){ toast('Бележките още не са заредени.'); return; } const q=ogNpW(id); v=v==null?!q.i:!!v; if(!!q.i===v){ ogNpTidy(id); return; }
  if(v){ q.i=String(d.name).slice(0,40); const was=!!q.s; q.s=1; log(`🗣 Представи се: ${esc(d.name)}.`); const p=ogPos(n); if(p) pushFx('og_name',p[0],p[1],{n:q.i,r:ogR(n),nw:was?0:1}); }
  else { delete q.i; log('🗣 Едно име пак е скрито.'); } ogNpTidy(id); save(true); ogUi(); }
function ogShowAll(v){ if(IS_PLAYER||!ogP()) return; const ph=ogPhase(); const go=()=>{ OG_NPC.forEach(n=>{ if(!ogPos(n,ph)) return; const q=ogNpW(n.id); if(v) q.s=1; else delete q.s; ogNpTidy(n.id); }); log(v?'👁 Показани са всички именувани, които са тук.':'◌ Скрити са всички именувани тук.'); save(true); ogUi(); };
  if(v) go(); else askConfirm({icon:'◌',title:'Скриваш всички именувани тук?',text:'Имената на представилите се остават.',yes:'Скрий',onYes:go}); }
function ogMoveTo(id,x,y){ const P=ogP(); if(IS_PLAYER||!OG_BY[id]||!P) return; const cw=P.cw; if(MS().grid){ x=(Math.floor(x/cw)+.5)*cw; y=(Math.floor(y/cw)+.5)*cw; } x=Math.max(cw*.5,Math.min(P.W-cw*.5,x)); y=Math.max(cw*.5,Math.min(P.H-cw*.5,y));
  ogNpW(id).m=[Math.round(x*10)/10,Math.round(y*10)/10,ogPhase(),P.id]; save(true); ogUi(); }
/* довежда човек от друго място тук — в средата на това, което Водещият гледа */
function ogBring(id){ const P=ogP(); if(IS_PLAYER||!OG_BY[id]||!P) return; const w=toWorld((vw-(typeof sideW==='function'?sideW():0))/2,vh/2); ogMoveTo(id,Math.max(P.cw,Math.min(P.W-P.cw,w[0])),Math.max(P.cw,Math.min(P.H-P.cw,w[1]))); ogSel=id; ogUi(); }
function ogHome(id){ if(IS_PLAYER) return; const q=ogNp(id); if(!q.m) return; delete q.m; ogNpTidy(id); save(true); ogUi(); }
function ogCrowd(){ const P=ogP(); if(IS_PLAYER||!P) return; const f=ogSt(); if(f.cr[P.id]) delete f.cr[P.id]; else f.cr[P.id]=1; save(true); ogUi(); }
function ogPick(id){ if(IS_PLAYER) return; ogSel=(ogSel===id)?null:id; ogUi(); }
function ogGo(id){ const n=OG_BY[id]; const p=n&&ogPos(n); if(p) flyToXY(p[0],p[1]); }

/* ---------- Бележките на Водещия: шифровани в общото състояние (AES-GCM, ключ от dmSeal — играч не може да го сметне) ---------- */
let ogKeyP=null; const ogNoteTxt={}, ogNoteSrc={};
function ogKey(){ if(IS_PLAYER) return Promise.resolve(null); if(!ogKeyP) ogKeyP=(async()=>{ const hex=await dmSeal('ognar|belezhki'); if(!hex) return null; return crypto.subtle.importKey('raw',new Uint8Array(hex.match(/../g).map(h=>parseInt(h,16))),'AES-GCM',false,['encrypt','decrypt']); })().catch(()=>null); return ogKeyP; }
function ogB64(u){ let s=''; for(let i=0;i<u.length;i++) s+=String.fromCharCode(u[i]); return btoa(s); }
function ogU8(b){ const s=atob(b), u=new Uint8Array(s.length); for(let i=0;i<s.length;i++) u[i]=s.charCodeAt(i); return u; }
async function ogSeal(txt){ const k=await ogKey(); if(!k) return null; const iv=crypto.getRandomValues(new Uint8Array(12)); const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(txt))); const o=new Uint8Array(12+ct.length); o.set(iv); o.set(ct,12); return ogB64(o); }
async function ogOpen(b){ const k=await ogKey(); if(!k) return null; try{ const u=ogU8(b); return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},k,u.slice(12))); }catch(e){ return null; } }
async function ogSetNote(id,txt){ if(IS_PLAYER||!OG_BY[id]) return; txt=String(txt==null?'':txt).trim().slice(0,400); const f=ogSt();
  if(!txt){ if(!f.notes[id]) return; delete f.notes[id]; delete ogNoteTxt[id]; delete ogNoteSrc[id]; save(true); ogUi(); return; }
  if(ogNoteTxt[id]===txt&&f.notes[id]) return; const c=await ogSeal(txt); if(!c){ toast('Бележката не се записа — няма ключ на Водещия.'); return; }
  ogSt().notes[id]=c; ogNoteTxt[id]=txt; ogNoteSrc[id]=c; save(true); ogUi(); }
/* разшифрова новодошлите бележки (друг екран на Водещия, презареждане) и прерисува панела, щом са готови */
function ogNotesSync(){ if(IS_PLAYER) return; const nt=ogSt().notes; for(const id in ogNoteSrc){ if(!nt[id]){ delete ogNoteSrc[id]; delete ogNoteTxt[id]; } }
  for(const id in nt){ const c=nt[id]; if(ogNoteSrc[id]===c) continue; ogNoteSrc[id]=c; ogOpen(c).then(t=>{ if(ogNoteSrc[id]!==c) return; ogNoteTxt[id]=t==null?'':t; if(ogP()) buildTraps(); }); } }

/* ---------- Образи: изрезка от лист с портрети или временен образ, нарисуван тук ---------- */
const ogAtl={}, ogFaceC={}, ogUrlC={};
function ogAtlas(key){ const sh=OG_SHEETS[key||'a']; if(!sh||!sh.src) return null; let a=ogAtl[sh.src]; if(!a){ a=ogAtl[sh.src]=new Image(); a.onload=()=>{ for(const k in ogFaceC) delete ogFaceC[k]; for(const k in ogUrlC) delete ogUrlC[k]; try{ if(!IS_PLAYER&&ogP()) buildTraps(); }catch(e){} }; a.src=sh.src; } return a.complete&&a.naturalWidth?a:null; }
function ogBust(g,s,L){ const hs=hashStr(L.cl+L.skin)%360; const bg=g.createRadialGradient(s*.5,s*.42,s*.05,s*.5,s*.5,s*.6); bg.addColorStop(0,`hsl(${hs},18%,34%)`); bg.addColorStop(1,`hsl(${hs},22%,13%)`); g.fillStyle=bg; g.fillRect(0,0,s,s);
  g.fillStyle=L.cl; g.beginPath(); g.ellipse(s*.5,s*1.02,s*.44,s*.36,0,0,7); g.fill(); g.fillStyle='rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(s*.5,s*.8,s*.14,s*.1,0,0,7); g.fill();
  if(L.horn){ g.strokeStyle='#d8cfb8'; g.lineWidth=s*.07; g.lineCap='round'; [-1,1].forEach(d=>{ g.beginPath(); g.moveTo(s*(.5+d*.14),s*.3); g.quadraticCurveTo(s*(.5+d*.38),s*.16,s*(.5+d*.34),s*.44); g.stroke(); }); }
  g.fillStyle=L.skin; g.beginPath(); g.ellipse(s*.5,s*.47,s*.19,s*.235,0,0,7); g.fill();
  if(L.hair){ g.fillStyle=L.hair; g.beginPath(); g.ellipse(s*.5,s*.36,s*.2,s*.15,0,Math.PI,0); g.fill(); if(L.braid){ g.beginPath(); g.ellipse(s*.31,s*.6,s*.05,s*.2,.12,0,7); g.fill(); g.beginPath(); g.ellipse(s*.69,s*.6,s*.05,s*.2,-.12,0,7); g.fill(); } }
  if(L.gol){ g.strokeStyle='rgba(32,36,46,.75)'; g.lineWidth=s*.022; g.beginPath(); g.moveTo(s*.41,s*.27); g.lineTo(s*.44,s*.5); g.moveTo(s*.59,s*.27); g.lineTo(s*.56,s*.5); g.moveTo(s*.5,s*.25); g.lineTo(s*.5,s*.36); g.stroke(); }
  g.fillStyle='rgba(20,16,14,.78)'; g.beginPath(); g.ellipse(s*.43,s*.46,s*.022,s*.016,0,0,7); g.ellipse(s*.57,s*.46,s*.022,s*.016,0,0,7); g.fill(); }
const OG_LOOK0={skin:'#c9a07a',hair:'#3a2a20',cl:'#6a5a44'};
function ogHasFace(n){ if(n.p==null||n.p<0) return null; const at=ogAtlas(n.sheet), sh=OG_SHEETS[n.sheet||'a']; return at&&(Math.floor(n.p/sh.cols)+1)*sh.cell<=at.naturalHeight?at:null; }   /* образ, който още го няма в листа, се рисува временно */
function ogFace(n){ const at=ogHasFace(n); const k=n.id+(at?'a':'b'); if(ogFaceC[k]) return ogFaceC[k]; const sh=OG_SHEETS[n.sheet||'a']; const s=at?sh.cell:128; const c=document.createElement('canvas'); c.width=c.height=s; const g=c.getContext('2d');
  if(at){ const cl=sh.cell; g.drawImage(at,(n.p%sh.cols)*cl,Math.floor(n.p/sh.cols)*cl,cl,cl,0,0,s,s); } else ogBust(g,s,n.look||OG_LOOK0); ogFaceC[k]=c; return c; }
function ogFaceUrl(n){ const at=ogHasFace(n); const k=n.id+(at?'a':'b'); if(!ogUrlC[k]){ try{ const c=document.createElement('canvas'); c.width=c.height=96; c.getContext('2d').drawImage(ogFace(n),0,0,96,96); ogUrlC[k]=c.toDataURL('image/webp',.8); }catch(e){ ogUrlC[k]=''; } } return ogUrlC[k]; }

/* ---------- Тълпата: фигури отгоре. Смятат се веднъж за място; в състоянието ги няма. ---------- */
let ogSpr=null;
function ogRng(seed){ let a=seed>>>0; return ()=>{ a=(a+0x6D2B79F5)>>>0; let t=a; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }; }
function ogMkSpr(o){ const s=64, c=document.createElement('canvas'); c.width=c.height=s; const g=c.getContext('2d'); g.translate(s/2,s/2);   /* гледа „нагоре“ (към −y) */
  g.fillStyle='rgba(0,0,0,.36)'; g.beginPath(); g.ellipse(2.5,5,21,14,0,0,7); g.fill();
  const gr=g.createLinearGradient(0,-10,0,15); gr.addColorStop(0,o.cl2); gr.addColorStop(1,o.cl); g.fillStyle=gr; g.beginPath(); g.ellipse(0,3.5,20,11.5,0,0,7); g.fill(); g.strokeStyle='rgba(0,0,0,.5)'; g.lineWidth=1.2; g.stroke();
  g.fillStyle=o.skin; [-1,1].forEach(d=>{ g.beginPath(); g.ellipse(d*13.5,-7.5,4,6.5,d*.4,0,7); g.fill(); g.strokeStyle='rgba(0,0,0,.35)'; g.lineWidth=.8; g.stroke(); });
  if(o.fur){ g.fillStyle=o.fur; g.beginPath(); g.ellipse(0,6,13.5,6,0,0,7); g.fill(); }
  g.fillStyle=o.hair||o.skin; g.beginPath(); g.arc(0,-1.5,8.6,0,7); g.fill(); g.strokeStyle='rgba(0,0,0,.55)'; g.lineWidth=1; g.stroke();
  if(o.hair){ g.fillStyle=o.skin; g.beginPath(); g.ellipse(0,-7.4,5,2.8,0,0,7); g.fill(); }
  if(o.gol){ g.strokeStyle='rgba(30,34,44,.7)'; g.lineWidth=1.4; g.beginPath(); g.moveTo(-3.6,-8.4); g.lineTo(-2,3); g.moveTo(3.6,-8.4); g.lineTo(2,3); g.stroke(); }
  if(o.braid&&o.hair){ g.strokeStyle=o.hair; g.lineWidth=3.2; g.lineCap='round'; g.beginPath(); g.moveTo(0,6); g.lineTo(0,15); g.stroke(); }
  return c; }
function ogSprites(){ if(ogSpr) return ogSpr; const R=ogRng(71430); const pick=a=>a[Math.floor(R()*a.length)];
  const CL=[['#6b4a2e','#8a6540'],['#7c6a3c','#a08a52'],['#4d5a44','#6a7a5c'],['#7a3f2e','#9c5a40'],['#4a5563','#66758a'],['#8a8170','#b0a690'],['#5a4636','#7a6048'],['#3f4a52','#5a6a74']];
  const SK=['#c99a74','#d6ae8c','#b98a66','#a87850','#e0bfa0'], GS=['#a9a39b','#9b978f','#8f949a','#a59f96'], HR=['#2a221c','#5a3a22','#8d8a84','#b5532a','#c9a05a','#3a2a20','#e2ded4'], FUR=[null,null,'#cfc6b2','#5c5046','#8a7a66'];
  ogSpr=[]; for(let i=0;i<18;i++){ const gol=i%3===0; const cl=pick(CL); ogSpr.push(ogMkSpr({cl:cl[0],cl2:cl[1],skin:gol?pick(GS):pick(SK),hair:gol?(R()<.25?pick(HR):null):(R()<.12?null:pick(HR)),gol,fur:pick(FUR),braid:R()<.3})); } return ogSpr; }
/* crowd на мястото е функция(h) или списък [x,y,ъгъл,денем,вечер,едрина]. Помощникът h:
     h.row(x0,y0,x1,y1,брой,ъгъл,{d,n,kid,jit}) — редица (пейка): d и n са вероятността мястото да е заето денем и вечер;
     h.spot(x,y,ъгъл,денем,вечер,едрина)        — един човек на крак (денем/вечер = 1 или 0);
     h.R() — случайно число 0–1 (едно и също на всички екрани); h.cw — клетката в пиксели.
   Ъгъл 0 гледа на север (нагоре), Math.PI — на юг. Място, заето от именуван, остава празно. */
function ogCrowdList(P){ if(P._cr) return P._cr; const R=ogRng(P.seed), L=[], cw=P.cw;
  const T=[0,1].map(ph=>OG_NPC.map(n=>{ const h=OG_HOME[n.id]; return h&&h[ph]&&h[ph].pl===P.id?h[ph]:null; }).filter(Boolean));
  const free=(x,y,ph)=>!T[ph].some(c=>Math.hypot(c.x-x,c.y-y)<cw*.8);
  const put=(x,y,a,d,n,sc)=>{ L.push({x,y,a,v:Math.floor(R()*18),sc:sc||(.94+R()*.14),d:d&&free(x,y,0)?1:0,n:n&&free(x,y,1)?1:0}); };
  const h={R,cw,
    row(x0,y0,x1,y1,cnt,a,o){ o=o||{}; const pd=o.d==null?.15:o.d, pn=o.n==null?.8:o.n, pk=o.kid==null?.15:o.kid, j=o.jit==null?1:o.jit;
      for(let i=0;i<cnt;i++){ const t=cnt>1?i/(cnt-1):.5; const kid=R()<pk; const aa=(a||0)+(R()-.5)*.5; put(x0+(x1-x0)*t+(R()-.5)*8*j,y0+(y1-y0)*t+(R()-.5)*5*j,aa,R()<pd,R()<pn,kid?.64:0); } },
    spot(x,y,a,d,n,sc){ put(x,y,a==null?R()*6.283:a,d==null?1:d,n==null?1:n,sc); } };
  try{ if(typeof P.crowd==='function') P.crowd(h); else (P.crowd||[]).forEach(s=>h.spot(s[0],s[1],s[2],s[3],s[4],s[5])); }catch(e){ console.warn('ogCrowdList',P.id,e); }
  P._cr=L; return L; }

/* ---------- Рисуване ---------- */
function ogView(pad){ const a=toWorld(0,0), b=toWorld(vw,vh); return [a[0]-pad,a[1]-pad,b[0]+pad,b[1]+pad]; }
/* под светлината: тълпата се осветява от огньовете заедно с пода */
function ogDrawGround(now){ const P=ogP(); if(!P) return; const k=hubDnTick(); M.amb=[0,1,2].map(i=>Math.round(P.amb.day[i]+(P.amb.night[i]-P.amb.day[i])*k)); hubBoardSync();
  if(IS_PLAYER&&ogSt().cr[P.id]) return; const cw=P.cw, V=ogView(cw), sp=ogSprites(), L=ogCrowdList(P);
  for(let i=0;i<L.length;i++){ const f=L[i]; const al=Math.min(1,(f.d?1-k:0)+(f.n?k:0)); if(al<.02||f.x<V[0]||f.x>V[2]||f.y<V[1]||f.y>V[3]) continue; const s=cw*1.12*f.sc;
    ctx.save(); ctx.globalAlpha=al; ctx.translate(f.x,f.y); ctx.rotate(f.a); ctx.drawImage(sp[f.v],-s/2,-s/2,s,s); ctx.restore(); } }
function ogLum(x,y,now){ let L=null; try{ L=typeof lightAt==='function'?lightAt(x,y,now):null; }catch(e){} if(!L) return 1; return Math.min(1,(L[0]+L[1]+L[2])/3/215); }
function ogDrawNpc(n,p,now,ghost){ const P=ogP(), q=ogNp(n.id); const R=ogR(n), u=1/cam.s; const X=p[0], Y=p[1]; const shown=!!q.s, sel=!IS_PLAYER&&ogSel===n.id; const d=ogDm(n.id);
  ctx.save(); ctx.globalAlpha=(ghost?.55:1)*((!IS_PLAYER&&!shown)?.62:1);
  ctx.fillStyle='rgba(0,0,0,.42)'; ctx.beginPath(); ctx.ellipse(X+R*.14,Y+R*.2,R*1.06,R*.98,0,0,7); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(X,Y,R,0,7); ctx.clip(); ctx.drawImage(ogFace(n),X-R,Y-R,R*2,R*2); const dk=1-ogLum(X,Y,now); if(dk>.03){ ctx.fillStyle=`rgba(12,9,22,${Math.min(.62,dk*.7)})`; ctx.fillRect(X-R,Y-R,R*2,R*2); } ctx.restore();
  ctx.lineWidth=Math.max(1.6*u,R*.13); ctx.strokeStyle=(!IS_PLAYER&&!shown)?'rgba(190,196,210,.85)':'#d9c08a'; if(!IS_PLAYER&&!shown) ctx.setLineDash([R*.28,R*.2]); ctx.beginPath(); ctx.arc(X,Y,R,0,7); ctx.stroke(); ctx.setLineDash([]);
  ctx.lineWidth=Math.max(.7*u,R*.04); ctx.strokeStyle='rgba(20,14,8,.8)'; ctx.beginPath(); ctx.arc(X,Y,R*1.07,0,7); ctx.stroke();
  if(sel){ ctx.lineWidth=2.2*u; ctx.strokeStyle='#f6dc92'; ctx.beginPath(); ctx.arc(X,Y,R*1.22+2*u*(.5+.5*Math.sin(now/300)),0,7); ctx.stroke(); }
  /* белегът жив/паднал — само при Водещия */
  if(d&&d.tag){ ctx.globalAlpha=1; ctx.beginPath(); ctx.arc(X+R*.78,Y-R*.78,Math.max(3.2*u,R*.2),0,7); ctx.fillStyle=d.tag==='fallen'?'#9fc4e8':'#e8a44c'; ctx.fill(); ctx.lineWidth=1.2*u; ctx.strokeStyle='rgba(10,8,6,.85)'; ctx.stroke(); }
  ctx.restore();
  const nm=ogName(n); if(nm&&!ghost){ ctx.save(); const intro=!!q.i; ctx.font=`${intro?600:500} ${11*u}px Manrope,system-ui,sans-serif`; ctx.textAlign='center'; ctx.textBaseline='top'; ctx.lineJoin='round'; ctx.lineWidth=3*u; ctx.strokeStyle='rgba(0,0,0,.82)'; const tx=fitName(nm,Math.max(P.cw*3,110*u)); const ty=Y+R+4*u; ctx.strokeText(tx,X,ty); ctx.fillStyle=(IS_PLAYER||intro)?'#fff':'rgba(214,220,232,.8)'; ctx.fillText(tx,X,ty); ctx.restore(); } }
const OG_DOFF={w:[1,0],e:[-1,0],n:[0,1],s:[0,-1]};
function ogDrawUnder(now){ const P=ogP(); if(!P) return; const V=ogView(P.cw*2), u=1/cam.s;
  /* Водещ: накъде води всяка врата */
  if(!IS_PLAYER&&ogDoorsOn&&P.doors.length){ ctx.save(); ctx.font=`600 ${10.5*u}px Manrope,system-ui,sans-serif`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineWidth=3*u; ctx.strokeStyle='rgba(8,7,6,.85)'; ctx.lineJoin='round';
    P.doors.forEach(d=>{ const a=AREAS[d.to]; if(!a) return; const o=OG_DOFF[d.side]||[0,0]; const hz=d.side==='w'||d.side==='e'; ctx.save(); ctx.translate(d.x+o[0]*P.cw*1.2,d.y+o[1]*P.cw*.92); if(hz) ctx.rotate(-Math.PI/2); const t='→ '+a.name; ctx.strokeText(t,0,0); ctx.fillStyle=a.map&&MAPS[a.map]?'rgba(246,220,146,.95)':'rgba(230,224,208,.7)'; ctx.fillText(t,0,0); ctx.restore(); }); ctx.restore(); }
  OG_NPC.forEach(n=>{ if(!ogSees(n)) return; let p=ogPos(n); if(!p) return; if(ogDrag&&ogDrag.id===n.id&&ogDrag.moved){ ogDrawNpc(n,p,now,true); p=[ogDrag.x,ogDrag.y]; } if(p[0]<V[0]||p[0]>V[2]||p[1]<V[1]||p[1]>V[3]) return; ogDrawNpc(n,p,now,false); }); }
/* Светлината на мястото. Огньовете от fires горят винаги (общата светлина на ядрото) и се усилват вечер.
   Денем: вътре — светлина от вратите към двора и от sun (димоотвори, прозорци); вън — небето е в amb.
   Вечер: вътре — слабо топло сияние от вратите към съседните помещения и луна на праговете към двора. */
function ogLights(now,cw){ const P=ogP(); if(!P) return; const k=hubDnTick(), day=1-k;
  if(P.inside) P.doors.forEach(d=>{ if(d.dark) return; const o=OG_DOFF[d.side]||[0,0]; const x=d.x+o[0]*cw*1.45, y=d.y+o[1]*cw*1.45; const out=d.out!=null?d.out:!!(AREAS[d.to]&&AREAS[d.to].where==='out');
    if(out){ if(day>.02) lightPool(x,y,cw*2.4+d.w,'214,226,255',.34*day); if(k>.02) lightPool(x,y,cw*1.4+d.w*.5,'120,140,200',.1*k); } else { if(day>.02) lightPool(x,y,cw*1.6+d.w*.6,'232,226,210',.12*day); if(k>.02) lightPool(x,y,cw*1.3+d.w*.5,'255,170,96',.07*k); } });
  if(day>.02) for(let i=0;i<P.sun.length;i++){ const s=P.sun[i]; lightPool(s[0],s[1],cw*(s[2]||5),s[4]||'236,232,214',(s[3]||.16)*day); }
  if(k>.02) for(let i=0;i<P.fires.length;i++){ const f=P.fires[i]; const fl=.86+.1*Math.sin(now/140+i*1.9)+.05*Math.sin(now/43+i); lightPool(f[0],f[1],cw*(f[2]||6),'255,150,70',.3*k*fl*(f[3]==null?1:f[3])); } }

/* ---------- Ефекти, които виждат всички екрани ---------- */
Object.assign(PFX,{
  og_show:(x,y,o,w)=>{ addLight(x,y,w*2.6,'255,214,150',.5,900); },
  og_name:(x,y,o,w)=>{ if(o&&o.nw) addLight(x,y,w*2.6,'255,214,150',.5,900); if(o&&o.n) floatT(x,y-(o.r||w*.5)-w*.2,String(o.n),'#f6dc92'); }
});

/* ---------- Екранът за играчите: клик върху показан човек отваря образа му (и името, ако се е представил). Нищо друго. ---------- */
function ogCss(){ if(document.getElementById('ogCss')) return; const st=document.createElement('style'); st.id='ogCss';
  st.textContent=`#ogCard{position:absolute;left:50%;bottom:8vh;transform:translate(-50%,12px);z-index:11;opacity:0;pointer-events:none;transition:opacity .18s,transform .18s;text-align:center;cursor:pointer}
  #ogCard.show{opacity:1;pointer-events:auto;transform:translate(-50%,0)}#ogCard canvas{width:min(46vw,230px);height:min(46vw,230px);border-radius:50%;border:3px solid #d9c08a;box-shadow:0 18px 50px rgba(0,0,0,.65),0 0 0 6px rgba(12,10,8,.7);display:block;margin:0 auto}
  #ogCard b{display:block;margin-top:10px;font:700 22px 'Cormorant Garamond',serif;letter-spacing:.04em;color:#f3ead6;text-shadow:0 2px 8px #000}
  .ogRow{display:flex;align-items:center;gap:7px;padding:5px 0;border-bottom:1px solid #1c212b;font-size:12.5px}.ogRow.sel{background:rgba(201,162,76,.08)}.ogRow .nm{flex:1;cursor:pointer;font-weight:600;min-width:0}.ogRow .nm small{display:block;font-weight:400;color:var(--muted);font-size:11px}
  .ogFc{width:30px;height:30px;border-radius:50%;flex:none;background:#222 center/cover;border:2px solid #6b6252}.ogFc.on{border-color:#d9c08a}.ogFc.big{width:64px;height:64px}
  .ogTag{font-size:10px;letter-spacing:.08em;text-transform:uppercase;padding:2px 7px;border-radius:999px;border:1px solid}.ogTag.living{color:#f0b866;border-color:#7a5524}.ogTag.fallen{color:#a8cdf0;border-color:#34506e}
  #ogNote{width:100%;min-height:58px;box-sizing:border-box;resize:vertical;background:#10131a;color:#e6e0d2;border:1px solid var(--line);border-radius:8px;padding:6px 8px;font:12.5px/1.4 Manrope,system-ui,sans-serif}`;
  document.head.appendChild(st); }
let ogCardId=null;
function ogCardHide(){ ogCardId=null; const el=document.getElementById('ogCard'); if(el) el.classList.remove('show'); }
function ogCardShow(n){ ogCss(); let el=document.getElementById('ogCard'); if(!el){ el=document.createElement('div'); el.id='ogCard'; el.onclick=ogCardHide; (document.getElementById('app')||document.body).appendChild(el); }
  const c=document.createElement('canvas'); c.width=c.height=256; c.getContext('2d').drawImage(ogFace(n),0,0,256,256); const nm=ogName(n); el.innerHTML=''; el.appendChild(c); if(nm){ const b=document.createElement('b'); b.textContent=nm; el.appendChild(b); } ogCardId=n.id; el.classList.add('show'); }
/* показаният образ изчезва, ако Водещият скрие човека или той вече не е тук */
function ogCardCheck(){ if(!ogCardId) return; const n=OG_BY[ogCardId]; if(!n||!ogP()||!ogSees(n)||!ogPos(n)) ogCardHide(); }

/* ---------- Водещият влачи човек по картата (те не са пулчета на ядрото, затова влаченето е тук) ---------- */
addEventListener('pointerdown',e=>{ if(IS_PLAYER||!ogP()||e.button!==0||e.shiftKey||e.altKey||e.target!==cv) return; if(tool!=='pan'||UT) return;
  const w=toWorld(e.clientX,e.clientY); if(tokenAt(w[0],w[1])) return; const n=ogNpcAt(w[0],w[1]); if(!n) return; const p=ogPos(n);
  e.stopPropagation(); ogDrag={id:n.id,dx:p[0]-w[0],dy:p[1]-w[1],sx:e.clientX,sy:e.clientY,x:p[0],y:p[1],moved:false,pl:M.id}; cv.classList.add('dragging'); },true);
addEventListener('pointermove',e=>{ if(!ogDrag) return; const w=toWorld(e.clientX,e.clientY); ogDrag.x=w[0]+ogDrag.dx; ogDrag.y=w[1]+ogDrag.dy; if(Math.hypot(e.clientX-ogDrag.sx,e.clientY-ogDrag.sy)>4) ogDrag.moved=true; e.stopPropagation(); },true);
function ogDragEnd(e,cancel){ if(!ogDrag) return; const d=ogDrag; ogDrag=null; cv.classList.remove('dragging'); if(e) e.stopPropagation(); if(cancel||IS_PLAYER||!ogP()||M.id!==d.pl) return;
  if(d.moved) ogMoveTo(d.id,d.x,d.y); else { ogSel=d.id; showPane('traps'); ogUi(); const el=document.getElementById('ogCardDm'); if(el) el.scrollIntoView({block:'nearest'}); } }
addEventListener('pointerup',e=>ogDragEnd(e,false),true); addEventListener('pointercancel',e=>ogDragEnd(e,true),true);

/* ---------- Панелът „Хора“ (разделът на нивото при Водещия) ---------- */
const OG_TAG={living:'жив',fallen:'паднал'};
function ogWhereTxt(n,ph){ const w=ogWhere(n,ph), d=ogDm(n.id)||{}; if(w&&AREAS[w.pl]) return AREAS[w.pl].name; return (ph?d.night:d.day)||'не е в комплекса'; }
function ogRowHtml(n,here){ const q=ogNp(n.id), d=ogDm(n.id)||{}; const fu=ogFaceUrl(n);
  return `<div class="ogRow ${ogSel===n.id?'sel':''}" id="ogRow_${n.id}"><div class="ogFc ${q.s?'on':''}" style="background-image:url('${fu}')"></div><div class="nm" onclick="ogPick('${n.id}')">${esc(d.name||'…')}<small>${esc(d.role||'')}${here?'':' · '+esc(ogWhereTxt(n,ogPhase()))}</small></div>`+
    (d.tag?`<span class="ogTag ${d.tag}">${OG_TAG[d.tag]||''}</span>`:'')+
    (here?`<button class="btn sm ${q.s?'on':''}" id="ogShow_${n.id}" title="Вижда ли се на екрана на играчите" onclick="ogShow('${n.id}')">${q.s?'👁 показан':'◌ скрит'}</button><button class="btn sm ${q.i?'on':''}" id="ogIntro_${n.id}" title="Името се появява при играчите" onclick="ogIntro('${n.id}')">${q.i?'🗣 с име':'🗣 без име'}</button><button class="btn sm" onclick="ogGo('${n.id}')">🎯</button>`
         :(q.i?`<span class="pill rev">с име</span>`:'')+`<button class="btn sm" id="ogBring_${n.id}" title="Довежда го тук, пред теб (важи за ${ogPhase()?'тази вечер':'този ден'})" onclick="ogBring('${n.id}')">↪ тук</button>`)+`</div>`; }
function ogPanel(){ const P=ogP(); if(!P) return ''; ogCss(); ogNotesSync(); const f=ogSt(), ph=ogPhase(); let h=hubDnCard();
  const here=OG_NPC.filter(n=>ogPos(n,ph)), away=OG_NPC.filter(n=>!ogPos(n,ph));
  if(!Object.keys(window.OG_DM||{}).length) h+=`<p class="muted">Бележките за хората се зареждат…</p>`;
  const sel=ogSel&&OG_BY[ogSel]?OG_BY[ogSel]:null;
  if(sel){ const d=ogDm(sel.id)||{}, q=ogNp(sel.id), inH=!!ogPos(sel,ph);
    h+=`<div class="card" id="ogCardDm" style="border-color:var(--gold)"><div class="zhead"><div class="ogFc big ${q.s?'on':''}" style="background-image:url('${ogFaceUrl(sel)}')"></div><div class="tname">${esc(d.name||'…')}<div class="muted" style="font-weight:400">${esc(d.role||'')}</div></div>${d.tag?`<span class="ogTag ${d.tag}">${OG_TAG[d.tag]}</span>`:''}</div>`+
      `<div class="kv"><div>Денем</div><div>${esc(d.day||'')}</div><div>Вечер</div><div>${esc(d.night||'')}</div><div>Какъв е</div><div>${esc(d.who||'')}</div><div>Иска</div><div>${esc(d.wants||'')}</div><div>Знае</div><div>${esc(d.knows||'')}</div><div>Говори</div><div><b>${esc(d.speech||'')}</b></div></div>`+
      `<textarea id="ogNote" maxlength="400" placeholder="Твоя бележка (само при теб)" onchange="ogSetNote('${sel.id}',this.value)">${esc(ogNoteTxt[sel.id]||'')}</textarea>`+
      `<div class="row">${inH?`<button class="btn sm ${q.s?'on':'ok'}" id="ogSelShow" onclick="ogShow('${sel.id}')">${q.s?'◌ Скрий от играчите':'👁 Покажи на играчите'}</button><button class="btn sm ${q.i?'on':''}" id="ogSelIntro" onclick="ogIntro('${sel.id}')">${q.i?'🗣 Скрий името':'🗣 Представи се'}</button><button class="btn sm" onclick="ogGo('${sel.id}')">🎯</button>`
        :`<span class="muted">Сега е другаде: ${esc(ogWhereTxt(sel,ph))}.</span><button class="btn sm" onclick="ogBring('${sel.id}')">↪ Доведи тук</button>${q.i?`<button class="btn sm on" onclick="ogIntro('${sel.id}')">🗣 Скрий името</button>`:''}`}${q.m&&q.m[2]===ph?`<button class="btn sm" id="ogSelHome" onclick="ogHome('${sel.id}')">↺ На мястото му</button>`:''}</div></div>`; }
  h+=`<h4>Тук сега — ${ph?'вечер':'ден'}</h4>`+(here.length?here.map(n=>ogRowHtml(n,true)).join(''):`<p class="muted">Няма никого от именуваните.</p>`);
  h+=`<div class="row"><button class="btn sm" id="ogAllOn" onclick="ogShowAll(true)">👁 Покажи всички тук</button><button class="btn sm" id="ogAllOff" onclick="ogShowAll(false)">◌ Скрий всички</button><button class="btn sm ${f.cr[P.id]?'':'on'}" id="ogCrowdB" title="Безименните фигури" onclick="ogCrowd()">${f.cr[P.id]?'Тълпата: скрита':'Тълпата: видима'}</button></div>`;
  if(away.length){ h+=`<h4 style="cursor:pointer" id="ogAwayH" onclick="ogAwayOpen=!ogAwayOpen;buildTraps()">Другаде сега · ${away.length} ${ogAwayOpen?'▴':'▾'}</h4>`; if(ogAwayOpen||(sel&&!ogPos(sel,ph))) h+=away.map(n=>ogRowHtml(n,false)).join(''); }
  /* врати: към съседните места с готова карта */
  const nb=[]; P.doors.forEach(d=>{ if(AREAS[d.to]&&!nb.includes(d.to)) nb.push(d.to); });
  h+=`<h4>Врати</h4><div class="row" id="ogDoors"><button class="btn sm" onclick="goMap('hub')">⌂ Комплексът</button>${nb.map(id=>{ const a=AREAS[id], ok=!!(a.map&&MAPS[a.map]); return ok?`<button class="btn sm ok" id="ogDoor_${id}" title="Партито минава там" onclick="hubOpen('${id}')">→ ${esc(a.name)}</button>`:`<span class="pill" title="Картата на това място още не е направена">${esc(a.name)}</span>`; }).join('')}</div>`;
  const g=typeof hubGame==='function'?hubGame(P.id):null; if(g&&typeof g.panel==='function'){ try{ h+=`<h4>${esc(g.name||'Игра')}</h4><div>${g.panel(S)||''}</div>`; }catch(e){} }
  if(P.xpanel){ try{ h+=P.xpanel()||''; }catch(e){} }
  h+=`<p class="muted" style="margin-top:10px">Клик върху човек на картата го избира; влачене го мести (важи за ${ph?'тази вечер':'този ден'}). Играчите виждат само показаните, а името — след „Представи се“. Точката горе вдясно на жетона (жив / паднал) е само при теб.</p>`+
    `<div class="row"><button class="btn sm ${ogDoorsOn?'on':''}" onclick="ogDoorsOn=!ogDoorsOn;buildTraps()">Надписи на вратите (само при теб)</button></div>`;
  return h; }

/* ---------- Ново място ---------- */
function ogPlace(def){ if(!def||!def.id) throw new Error('ogPlace: липсва id'); const id=def.id, A=AREAS[id]; if(!A) throw new Error('ogPlace: няма място „'+id+'“ в AREAS');
  const W=def.W, H=def.H, cols=def.cols, cw=W/cols, rows=def.rows||Math.round(H/cw); const inside=def.inside!=null?!!def.inside:A.where==='in';
  const P={id,W,H,cols,rows,cw,inside,
    amb:{day:(def.amb&&def.amb.day)||(inside?[210,204,192]:[255,252,244]),night:(def.amb&&def.amb.night)||(inside?[46,43,60]:[62,68,100])},
    doors:def.doors||[], fires:def.fires||[], sun:def.sun||[], block:def.block||[], crowd:def.crowd||null, seed:def.seed||hashStr('og-'+id), geo:def.geo||null, xpanel:(def.hooks&&def.hooks.panel)||null};
  OG_PLACES[id]=P;
  /* кой къде стои тук денем (d) и вечер (n) */
  const ppl=def.people||{}; Object.keys(ppl).forEach(k=>{ const hm=OG_HOME[k]||(OG_HOME[k]=[null,null]); ['d','n'].forEach((fk,ph)=>{ const c=ppl[k][fk]; if(!c) return; if(hm[ph]&&hm[ph].pl!==id) console.warn(`ogPlace: ${k} вече е в „${hm[ph].pl}“ ${ph?'вечер':'денем'}; „${id}“ го слага и при себе си`); hm[ph]={pl:id,x:c[0],y:c[1]}; }); });
  A.map=id; A.grid={cols,rows,ft:5}; A.npcs=Object.keys(ppl);
  try{ const hz=MAPS.hub&&MAPS.hub.zones.find(z=>z.id===id); if(hz){ hz.battle=id; hz.dm=String(hz.dm||'').replace(' Картата на мястото още не е направена.',''); } }catch(e){}
  const fr=p=>[p[0]/W,p[1]/H];
  const zones=(def.zones||[]).map((z,i)=>({id:z.id||(id+'_'+(i+1)),n:z.n||i+1,name:z.name,poly:(z.rect?[[z.rect[0],z.rect[1]],[z.rect[2],z.rect[1]],[z.rect[2],z.rect[3]],[z.rect[0],z.rect[3]]]:z.poly).map(fr),read:z.read||'',dm:z.dm||''}));
  /* start: функция i=>[част,част]; или [колона,ред] на първия герой (останалите по двама зад него; startDir:'h' — настрани); или списък от клетки [[колона,ред],…] */
  const st=def.start; const start=typeof st==='function'?st:(st&&Array.isArray(st[0]))?(i=>{ const c=st[i%st.length]; return [(c[0]+.5)/cols,(c[1]+.5)/rows]; }):(i=>{ const c=st||[1,1], v=def.startDir!=='h', a=i%2, b=Math.floor(i/2); return [(c[0]+.5+(v?a:b))/cols,(c[1]+.5+(v?b:a))/rows]; });
  const X=def.hooks||{};
  registerMap({
    id, kind:'battle', order:def.order!=null?def.order:10+(A.n||0), tab:def.tab||A.name,
    title:def.title||A.name, kicker:def.kicker||'Залата на Огнар', sub:def.sub||'',
    img:def.img, video:null, vfit:'cover', W, H, gridPx:cw, grid:def.grid!==false,
    plates:{x0:0,x1:1,y0:0,y1:1,cols,none:true},
    lights:P.fires.map(f=>[f[0]/W,f[1]/H]), amb:P.amb.day.slice(), covers:[], eyes:null, glow:null,
    start, zones, traps:[], pilgrims:false,
    hooks:Object.assign({},X,{
      fresh(ms){ if(X.fresh) X.fresh(ms); },
      enter(){ ogSel=null; ogDrag=null; ogCss(); hubCss(); hubTab('Хора'); ogCardHide(); hubBoardSync(true); if(X.enter) X.enter(); },
      leave(){ ogDrag=null; ogCardHide(); if(X.leave) X.leave(); },
      drawGround(now){ ogDrawGround(now); if(X.drawGround) X.drawGround(now); },
      drawUnder(now){ if(X.drawUnder) X.drawUnder(now); ogDrawUnder(now); },
      lights(now,c){ ogLights(now,c); if(X.lights) X.lights(now,c); },
      drawOver(now){ if(IS_PLAYER&&typeof FRAME==='number'&&FRAME%10===0) ogCardCheck(); if(X.drawOver) X.drawOver(now); },
      hover(x,y){ return !!((X.hover&&X.hover(x,y))||ogNpcAt(x,y)); },
      click(x,y,e){ if(X.click&&X.click(x,y,e)) return true; const n=ogNpcAt(x,y);
        if(IS_PLAYER){ if(n){ if(ogCardId===n.id) ogCardHide(); else ogCardShow(n); return true; } if(ogCardId) ogCardHide(); return false; }
        if(n){ ogSel=n.id; showPane('traps'); ogUi(); return true; } if(ogSel){ ogSel=null; ogUi(); } return false; },
      panel:ogPanel
    })
  });
  return P; }
