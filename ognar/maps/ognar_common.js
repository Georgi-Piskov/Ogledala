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
   Рисувани ефекти (листове със спрайтове): fx в ogPlace — жар, живи пламъци, искри, дим, пара, мъгла; рамките на жетоните и тълпата
   са общи за всички места. Листовете се теглят тук (ogFxLoad), защото ядрото не ги дава на храмовете. Докато лист го няма, се рисува
   старият вид (ogDrawGround0, ogDrawNpc0). Виж „Рисувани ефекти“ по-долу и zalata-na-ognar.md.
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
function ogSprites0(){ if(ogSpr) return ogSpr; const R=ogRng(71430); const pick=a=>a[Math.floor(R()*a.length)];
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
function ogDrawGround0(now){ const P=ogP(); if(!P) return; const k=hubDnTick(); M.amb=[0,1,2].map(i=>Math.round(P.amb.day[i]+(P.amb.night[i]-P.amb.day[i])*k)); hubBoardSync();
  if(IS_PLAYER&&ogSt().cr[P.id]) return; const cw=P.cw, V=ogView(cw), sp=ogSprites0(), L=ogCrowdList(P);
  for(let i=0;i<L.length;i++){ const f=L[i]; const al=Math.min(1,(f.d?1-k:0)+(f.n?k:0)); if(al<.02||f.x<V[0]||f.x>V[2]||f.y<V[1]||f.y>V[3]) continue; const s=cw*1.12*f.sc;
    ctx.save(); ctx.globalAlpha=al; ctx.translate(f.x,f.y); ctx.rotate(f.a); ctx.drawImage(sp[f.v],-s/2,-s/2,s,s); ctx.restore(); } }
function ogLum(x,y,now){ let L=null; try{ L=typeof lightAt==='function'?lightAt(x,y,now):null; }catch(e){} if(!L) return 1; return Math.min(1,(L[0]+L[1]+L[2])/3/215); }
function ogDrawNpc0(n,p,now,ghost){ const P=ogP(), q=ogNp(n.id); const R=ogR(n), u=1/cam.s; const X=p[0], Y=p[1]; const shown=!!q.s, sel=!IS_PLAYER&&ogSel===n.id; const d=ogDm(n.id);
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

/* ---------- Рисувани ефекти: листове със спрайтове ----------
   Ядрото не дава общите листове на храмовете (fxS започва с „if(TPL) return null“), затова храмът ги тегли сам:
   по два наведнъж, след подложката на мястото; прекъснато теглене се пробва пак до пет пъти. Записите са в същия вид
   като на ядрото ({im,w,h,c,m,t}) и се рисуват с неговите fxR/fxC.
   Общите (копия от Броренторм): assets/fx_flame, fx_puff, fx_mist, fx_ring. Своите: assets/ognar_fx_rim (рамките на жетоните),
   ognar_fx_folk (тълпата). Друго ниво добавя свой лист с ogFxAdd('име',колони,редове,'представка_') и го взима с ogSh('име').
   fx на място (всичко в пиксели на картината; нищо от това не е в общото състояние):
     embers:[[x0,y0,x1,y1,сила?]]        жар — парче от самата подложка, което диша (взима се топлото и светлото в правоъгълника)
     flames:[[x,y,височина,искри?,сила?]] жив пламък с основа в (x,y); искри: 1 — да; сила 0–1 (1, ако я няма)
     rows:[[x0,y0,x1,y1,брой,височина,сила?]] редица пламъци (дълго огнище); изпича се — тежи колкото един пламък
     smoke:[[x,y,r,{dx,dy,n,T,al,wisp}]] дим: n кълба, които растат и се носят по (dx,dy); wisp:1 — тънки струйки
     steam:[[x,y,r,{dx,dy,n,T,al}]]      пара (същото, бяла)
     mist:[[x,y,ширина,{n,span,T,al}]]   воали мъгла, които се носят настрани */
const OG_FXD={flame:[9,4,'fx_'],puff:[3,3,'fx_'],mist:[2,3,'fx_'],ring:[2,2,'fx_'],rim:[2,2,'ognar_fx_'],folk:[6,3,'ognar_fx_']}, OG_FXS={};
let ogFxQ=0, ogFxOff=false;                                   // ogFxOff — за проверките: все едно листовете ги няма
function ogFxAdd(n,cols,rows,prefix){ if(!OG_FXD[n]) OG_FXD[n]=[cols,rows,prefix||'ognar_fx_']; }
function ogSh(n){ if(ogFxOff) return null; const e=OG_FXS[n]; return e&&e.ok?e:null; }
function ogFxReady(){ return Object.keys(OG_FXD).every(n=>OG_FXS[n]&&OG_FXS[n].ok); }
/* първо идва подложката, после листовете, по два наведнъж */
function ogFxLoad(){ if(typeof M==='undefined'||!M||!OG_PLACES[M.id]) return; const b=getImg(M.id); if(!b||!b.complete||!b.naturalWidth) return; for(let n;ogFxQ<2&&(n=Object.keys(OG_FXD).find(n=>!OG_FXS[n]));) ogFxGet(n); }
function ogFxGet(n){ const d=OG_FXD[n], e=OG_FXS[n]={ok:0,n:0,c:d[0],r:d[1],m:[],t:{}}, i=new Image(), src='assets/'+d[2]+n+'.webp'; let run=1; ogFxQ++; const next=()=>{ if(run){ run=0; ogFxQ--; ogFxLoad(); } };
  /* пази се като платно: от <img> всяко рисуване е няколко пъти по-скъпо */
  const done=()=>{ if(i.naturalWidth){ const c=document.createElement('canvas'); c.width=i.naturalWidth; c.height=i.naturalHeight; c.getContext('2d').drawImage(i,0,0); e.im=c; e.w=c.width/d[0]; e.h=c.height/d[1]; e.ok=1; } next(); };
  i.onload=()=>{ if(i.decode) i.decode().then(done,done); else done(); }; i.onerror=()=>{ next(); if(++e.n<5) setTimeout(()=>{ i.src=src+'?'+e.n; },1500*e.n); }; i.src=src; }
function ogCv(w,h){ const c=document.createElement('canvas'); c.width=Math.max(1,Math.ceil(w)); c.height=Math.max(1,Math.ceil(h)); return c; }
/* оцветено копие на лист: сивият лист, умножен по цвета (дим, пара, пръстен; потъмнена рамка) */
function ogTint(n,col){ const e=ogSh(n); if(!e) return null; let q=e.t[col]; if(!q){ const c=ogCv(e.im.width,e.im.height), g=c.getContext('2d'); g.drawImage(e.im,0,0); g.globalCompositeOperation='multiply'; g.fillStyle=`rgb(${col})`; g.fillRect(0,0,c.width,c.height); g.globalCompositeOperation='destination-in'; g.drawImage(e.im,0,0); q=e.t[col]={ok:1,im:c,w:e.w,h:e.h,c:e.c,m:[]}; } return q; }
function ogH(a,b){ let h=(Math.imul(a|0,374761393)+Math.imul(b|0,668265263))|0; h=Math.imul(h^(h>>>13),1274126177); return ((h^(h>>>16))>>>0)/4294967296; }
/* fx от описанието на мястото. Единичните пламъци се рисуват всеки кадър; редицата (дълго огнище) се изпича веднъж като 36 кадъра
   на цялата редица и после е две рисувания на кадър, колкото и пламъка да има. Разместването е едно и също на всички екрани. */
function ogFxDef(fx,seed){ if(!fx) return null; const R=ogRng((seed>>>0)^0x5f3a), F={embers:fx.embers||[],flames:(fx.flames||[]).map(f=>f.slice()),rows:[],sparks:[],smoke:fx.smoke||[],steam:fx.steam||[],mist:fx.mist||[]};
  F.flames.forEach((f,i)=>{ if(f[4]==null) f[4]=1; f[5]=i; if(f[3]) for(let j=0;j<2;j++) F.sparks.push([f[0],f[1],f[2],i*3+j]); });
  (fx.rows||[]).forEach((r,ri)=>{ const n=r[4]||6, h=r[5]||60, fl=[]; for(let i=0;i<n;i++){ const t=n>1?(i+.5)/n:.5; fl.push([r[0]+(r[2]-r[0])*t+(R()-.5)*((r[2]-r[0])/n)*.5,r[1]+(r[3]-r[1])*t+(R()-.5)*6,h*(.82+.36*R()),(r[6]==null?1:r[6])*(.9+.2*R()),100+ri*40+i]); }
    const m=h*1.5, G={fl,x0:Math.min(r[0],r[2])-m,y0:Math.min(r[1],r[3])-m*1.15,fr:[]}; G.w=Math.max(r[0],r[2])+m-G.x0; G.h=Math.max(r[1],r[3])+m*.3-G.y0; G.q=G.w>600?.75:1; F.rows.push(G);
    for(let i=0;i<Math.max(1,Math.round(n/3));i++){ const f=fl[Math.floor(R()*n)]; F.sparks.push([f[0],f[1],f[2],900+ri*40+i]); } });
  return F; }
/* един кадър (0–35) от изпечената редица */
function ogRowFrame(G,e,k){ let c=G.fr[k]; if(c) return c; c=G.fr[k]=ogCv(G.w*G.q,G.h*G.q); const g=c.getContext('2d'), q=G.q, P2=6.2832*k/36; g.imageSmoothingQuality='high'; g.globalCompositeOperation='lighter';
  for(let j=0;j<G.fl.length;j++){ const f=G.fl[j], i=f[4], fk=(k+i*7)%36, fl=1+.07*Math.sin(P2*7+i*1.7)+.05*Math.sin(P2*13+i*2.9), hh=f[2]*(1.08*fl-.08), w=f[2]*.76*(1.35-.35*fl), ax=.09*Math.sin(P2*3+i*2)+.05*Math.sin(P2*8+i*3), sg=i%2?-1:1;
    g.setTransform(q*sg,0,q*ax,q,q*(f[0]-G.x0),q*(f[1]-G.y0)); g.globalAlpha=Math.min(1,.56*f[3]); g.drawImage(e.im,(fk%e.c)*e.w,Math.floor(fk/e.c)*e.h,e.w,e.h,-w/2,-hh*.917,w,hh); }
  return c; }

/* жарта: топлото и светлото от самата подложка, нарязано на застъпващи се парчета, които дишат поотделно */
const ogEmbC={};
function ogEmber(P,i){ const key=P.id+':'+i; if(ogEmbC[key]!==undefined) return ogEmbC[key]; const img=getImg(P.id); if(!img||!img.complete||!img.naturalWidth) return null;
  const r=P.fx.embers[i], x0=r[0], y0=r[1], w=r[2]-r[0], h=r[3]-r[1], q=.5, kx=img.naturalWidth/P.W, ky=img.naturalHeight/P.H;
  try{ const c=ogCv(w*q,h*q), g=c.getContext('2d'); g.drawImage(img,x0*kx,y0*ky,w*kx,h*ky,0,0,c.width,c.height); const D=g.getImageData(0,0,c.width,c.height), d=D.data, cw=c.width, ch=c.height, fe=5;
    for(let y=0;y<ch;y++) for(let x=0;x<cw;x++){ const p=(y*cw+x)*4, R=d[p], G=d[p+1], B=d[p+2]; let a=Math.max(0,Math.min(1,(R-B-56)/104))*Math.max(0,Math.min(1,(R-112)/96))*Math.max(0,Math.min(1,(R-G-8)/40)); a*=Math.min(1,x/fe,y/fe,(cw-1-x)/fe,(ch-1-y)/fe); d[p+3]=Math.round(255*Math.max(0,a)); }
    g.putImageData(D,0,0);
    const hz=w>=h, L=hz?c.width:c.height, n=Math.max(1,Math.round((hz?w:h)/240)), out=[];
    if(n===1) out.push({c,x:x0,y:y0,w,h});
    else { const seg=L/n; for(let j=0;j<=n;j++){ const a=Math.max(0,(j-1)*seg), b=Math.min(L,(j+1)*seg), pw=hz?b-a:c.width, ph=hz?c.height:b-a, pc=ogCv(pw,ph), pg=pc.getContext('2d'); pg.drawImage(c,hz?-a:0,hz?0:-a);
        const gr=hz?pg.createLinearGradient(0,0,pc.width,0):pg.createLinearGradient(0,0,0,pc.height), m=(j*seg-a)/Math.max(1,b-a); gr.addColorStop(0,j===0?'rgba(0,0,0,1)':'rgba(0,0,0,0)'); gr.addColorStop(Math.max(.001,Math.min(.999,m)),'rgba(0,0,0,1)'); gr.addColorStop(1,j===n?'rgba(0,0,0,1)':'rgba(0,0,0,0)');
        pg.globalCompositeOperation='destination-in'; pg.fillStyle=gr; pg.fillRect(0,0,pc.width,pc.height); out.push({c:pc,x:hz?x0+a/q:x0,y:hz?y0:y0+a/q,w:hz?(b-a)/q:w,h:hz?h:(b-a)/q}); } }
    return ogEmbC[key]=out; }catch(e){ return ogEmbC[key]=null; } }
/* жив пламък: два съседни кадъра се преливат; полюшва се като огньовете в другите нива */
function ogFlame(e,x,y,h,i,al,now){ const t=now/82+i*7.3, f=Math.floor(t), u=t-f, fl=flickF(i,now*1.2), hh=h*(1.08*fl-.08), w=h*.76*(1.35-.35*fl), ax=.09*Math.sin(now/900+i*2)+.05*Math.sin(now/370+i*3), s=i%2?-1:1;
  ctx.transform(s,0,ax,1,x,y); ctx.globalAlpha=al*(1-u); fxC(e,f%36,-w/2,-hh*.917,w,hh); ctx.globalAlpha=al*u; fxC(e,(f+1)%36,-w/2,-hh*.917,w,hh); ctx.globalAlpha=1; ctx.transform(s,0,-ax*s,1,-x*s+ax*s*y,-y); }
/* под пулчетата и над светлината: жар, пламъци, искри (светят сами) */
function ogFxUnder(now){ const P=ogP(), F=P&&P.fx; if(!F) return; const fl=ogSh('flame'); if(!fl) return; const V=ogView(P.cw*3);
  ctx.save(); ctx.globalCompositeOperation='lighter';
  for(let i=0;i<F.embers.length;i++){ const r=F.embers[i]; if(r[2]<V[0]||r[0]>V[2]||r[3]<V[1]||r[1]>V[3]) continue; const L=ogEmber(P,i); if(!L) continue; const base=(r[4]==null?.5:r[4])*.62;
    for(let j=0;j<L.length;j++){ const p=L[j]; if(p.x+p.w<V[0]||p.x>V[2]) continue; ctx.globalAlpha=base*(.5+.5*Math.sin(now/760+j*2.1+i*1.7)*Math.sin(now/1210+j*1.3+i)+.14*Math.sin(now/173+j*4.4)); if(ctx.globalAlpha>.01) ctx.drawImage(p.c,p.x,p.y,p.w,p.h); } }
  ctx.globalAlpha=1;
  for(let i=0;i<F.rows.length;i++){ const G=F.rows[i]; if(G.x0+G.w<V[0]||G.x0>V[2]||G.y0+G.h<V[1]||G.y0>V[3]) continue; const t=now/82+i*11.3, k=Math.floor(t), u=t-k;
    ctx.globalAlpha=1-u; ctx.drawImage(ogRowFrame(G,fl,k%36),G.x0,G.y0,G.w,G.h); ctx.globalAlpha=u; ctx.drawImage(ogRowFrame(G,fl,(k+1)%36),G.x0,G.y0,G.w,G.h); }
  ctx.globalAlpha=1;
  for(let i=0;i<F.flames.length;i++){ const f=F.flames[i]; if(f[0]<V[0]||f[0]>V[2]||f[1]<V[1]||f[1]-f[2]>V[3]) continue; ogFlame(fl,f[0],f[1],f[2],f[5],.56*f[4],now); }
  if(typeof SPR!=='undefined'&&SPR.spk) for(let i=0;i<F.sparks.length;i++){ const f=F.sparks[i]; if(f[0]<V[0]||f[0]>V[2]||f[1]<V[1]||f[1]>V[3]) continue;
    const j=f[3], T=1700+900*ogH(j,3), t=now/T+ogH(5,j), k=t-Math.floor(t), life=Math.floor(t), a=ogH(life,j*7+1)*6.283, d=f[2]*(.5+1.5*k), r=Math.max(.9/cam.s,f[2]*.045*(1-.5*k));
    blit(SPR.spk,f[0]+Math.cos(a)*d*.55+Math.sin(now/300+j)*f[2]*.05,f[1]-f[2]*.35-d*(.6+.4*Math.abs(Math.sin(a))),r,(1-k)*(1-k)*.9); }
  ctx.restore(); ctx.globalAlpha=1; }
/* върху пода, под светлината: дим, пара и мъгла — огньовете ги осветяват, а вечер потъмняват заедно със залата */
function ogFxPuffs(L,e,now,wispDef){ for(let i=0;i<L.length;i++){ const s=L[i], o=s[3]||{}, n=o.n||3, T=o.T||7000, al=o.al==null?.24:o.al, dx=o.dx||0, dy=o.dy==null?-1:o.dy, wisp=o.wisp==null?wispDef:o.wisp; if(fxOff(s[0],s[1],s[2]*4)) continue;
    for(let j=0;j<n;j++){ const t=now/T+j/n+ogH(i,j), k=t-Math.floor(t), life=Math.floor(t), h1=ogH(life*3+j,i*5+2), h2=ogH(life+j*7,i+11), d=s[2]*(.15+1.5*k), z=s[2]*(.8+1.7*k)*(.85+.3*h2);
      fxR(e,wisp?6+Math.floor(h1*3)%3:Math.floor(h1*6)%6,s[0]+dx*d+(h1-.5)*s[2]*.5,s[1]+dy*d+(h2-.5)*s[2]*.3,z,z,0,al*Math.sin(Math.PI*Math.min(1,k*1.15))*(1-.35*k)); } } }
function ogFxGround(now){ const P=ogP(), F=P&&P.fx; if(!F) return;
  if(F.smoke.length){ const e=ogTint('puff','168,160,150'); if(e) ogFxPuffs(F.smoke,e,now,0); }
  if(F.steam.length){ const e=ogTint('puff','238,240,242'); if(e) ogFxPuffs(F.steam,e,now,0); }
  if(F.mist.length){ const e=ogTint('mist','232,236,240'); if(e) for(let i=0;i<F.mist.length;i++){ const s=F.mist[i], o=s[3]||{}, n=o.n||2, T=o.T||16000, al=o.al==null?.2:o.al, span=o.span==null?s[2]*.8:o.span; if(fxOff(s[0],s[1],s[2]+span)) continue;
      for(let j=0;j<n;j++){ const t=now/T+j/n+ogH(i+3,j), k=t-Math.floor(t), life=Math.floor(t), h1=ogH(life+j*5,i*3+7), w=s[2]*(.8+.4*h1); fxR(e,Math.floor(h1*6)%6,s[0]+(k-.5)*span*(j%2?-1:1),s[1]+(h1-.5)*s[2]*.25,w,w*e.h/e.w,0,al*Math.sin(Math.PI*k)); } } }
  ctx.globalAlpha=1; }
/* човек се показва или се представя: пръстен от топла мъгла, който се разтваря (върху проблясъка от светлина) */
const ogPings=[];
function ogFxPing(x,y,w){ ogPings.push({x,y,w,t0:Date.now()}); if(ogPings.length>12) ogPings.shift(); }
function ogFxPings(now){ if(!ogPings.length) return; const e=ogTint('ring','255,214,150'), tn=Date.now(); for(let i=ogPings.length-1;i>=0;i--){ const p=ogPings[i], k=(tn-p.t0)/900; if(k>=1){ ogPings.splice(i,1); continue; } if(!e||k<0) continue;
    ctx.save(); ctx.globalCompositeOperation='lighter'; const s=p.w*(1.5+3.4*k); fxR(e,i%4,p.x,p.y,s,s,0,Math.pow(1-k,1.6)*.85); ctx.restore(); } }

/* тълпата: рисувани хора отгоре (лист folk: ред 1 — шестима голиати, после дванадесет други), нарязани веднъж на 18 отделни фигури
   в същия ред като старите (всяка трета е голиат). Под светлината, както преди. Докато листът го няма — старите, чертани тук. */
let ogSprP=null;
function ogSprites(){ const fk=ogSh('folk'); if(!fk) return ogSprites0(); if(!ogSprP){ ogSprP=[]; for(let v=0;v<18;v++){ const ci=v%3===0?v/3:6+v-Math.floor(v/3)-1, c=ogCv(96,96), g=c.getContext('2d'); g.imageSmoothingQuality='high'; g.drawImage(fk.im,(ci%fk.c)*fk.w,Math.floor(ci/fk.c)*fk.h,fk.w,fk.h,0,0,96,96); ogSprP.push(c); } } return ogSprP; }
function ogDrawGround(now){ ogFxLoad(); if(!ogSh('folk')){ ogDrawGround0(now); ogFxGround(now); return; }
  const P=ogP(); if(!P) return; const k=hubDnTick(); M.amb=[0,1,2].map(i=>Math.round(P.amb.day[i]+(P.amb.night[i]-P.amb.day[i])*k)); hubBoardSync();
  if(!(IS_PLAYER&&ogSt().cr[P.id])){ const cw=P.cw, V=ogView(cw), sp=ogSprites(), L=ogCrowdList(P);
    for(let i=0;i<L.length;i++){ const f=L[i]; const al=Math.min(1,(f.d?1-k:0)+(f.n?k:0)); if(al<.02||f.x<V[0]||f.x>V[2]||f.y<V[1]||f.y>V[3]) continue; const s=cw*.92*f.sc;
      /* дете не е с ръст на голиат: взима съседната фигура */
      ctx.save(); ctx.globalAlpha=al; ctx.translate(f.x,f.y); ctx.rotate(f.a); ctx.drawImage(sp[f.sc<.8&&f.v%3===0?f.v+1:f.v],-s/2,-s/2,s,s); ctx.restore(); } }
  ogFxGround(now); }
/* жетонът на именуван: образът му в рисувана рамка (лист rim: 0 кост — показан; 1 плетено дърво — още непоказан, само при Водещия;
   2 кожа с рог — избраният, само при Водещия). Вечер рамката потъмнява заедно с образа. Белегът жив/паднал и името са както преди. */
const OG_RIM_IN=.362, OG_RIM_DK=['255,255,255','206,198,200','156,148,160','112,104,124'];
function ogDrawNpc(n,p,now,ghost){ if(!ogSh('rim')) return ogDrawNpc0(n,p,now,ghost);
  const P=ogP(), q=ogNp(n.id); const R=ogR(n), u=1/cam.s; const X=p[0], Y=p[1]; const shown=!!q.s, sel=!IS_PLAYER&&ogSel===n.id; const d=ogDm(n.id);
  const Rp=R*.88, S=Rp*.955/OG_RIM_IN, dk=1-ogLum(X,Y,now), rim=ogTint('rim',OG_RIM_DK[Math.min(3,Math.floor(dk*4.6))]);
  ctx.save(); ctx.globalAlpha=(ghost?.55:1)*((!IS_PLAYER&&!shown)?.62:1);
  ctx.fillStyle='rgba(0,0,0,.42)'; ctx.beginPath(); ctx.ellipse(X+R*.14,Y+R*.2,R*1.06,R*.98,0,0,7); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(X,Y,Rp,0,7); ctx.clip(); ctx.drawImage(ogFace(n),X-Rp,Y-Rp,Rp*2,Rp*2); if(dk>.03){ ctx.fillStyle=`rgba(12,9,22,${Math.min(.62,dk*.7)})`; ctx.fillRect(X-Rp,Y-Rp,Rp*2,Rp*2); } ctx.restore();
  fxC(rim,(!IS_PLAYER&&!shown)?1:0,X-S/2,Y-S/2,S,S);
  if(sel){ const S2=S*(1.2+.03*Math.sin(now/300)); ctx.globalAlpha=.9; fxC(ogSh('rim'),2,X-S2/2,Y-S2/2,S2,S2); }
  /* белегът жив/паднал — само при Водещия */
  if(d&&d.tag){ ctx.globalAlpha=1; ctx.beginPath(); ctx.arc(X+R*.78,Y-R*.78,Math.max(3.2*u,R*.2),0,7); ctx.fillStyle=d.tag==='fallen'?'#9fc4e8':'#e8a44c'; ctx.fill(); ctx.lineWidth=1.2*u; ctx.strokeStyle='rgba(10,8,6,.85)'; ctx.stroke(); }
  ctx.restore();
  const nm=ogName(n); if(nm&&!ghost){ ctx.save(); const intro=!!q.i; ctx.font=`${intro?600:500} ${11*u}px Manrope,system-ui,sans-serif`; ctx.textAlign='center'; ctx.textBaseline='top'; ctx.lineJoin='round'; ctx.lineWidth=3*u; ctx.strokeStyle='rgba(0,0,0,.82)'; const tx=fitName(nm,Math.max(P.cw*3,110*u)); const ty=Y+R+4*u; ctx.strokeText(tx,X,ty); ctx.fillStyle=(IS_PLAYER||intro)?'#fff':'rgba(214,220,232,.8)'; ctx.fillText(tx,X,ty); ctx.restore(); } }

/* ---------- Ефекти, които виждат всички екрани ---------- */
Object.assign(PFX,{
  og_show:(x,y,o,w)=>{ addLight(x,y,w*2.6,'255,214,150',.5,900); ogFxPing(x,y,w); },
  og_name:(x,y,o,w)=>{ if(o&&o.nw){ addLight(x,y,w*2.6,'255,214,150',.5,900); ogFxPing(x,y,w); } if(o&&o.n) floatT(x,y-(o.r||w*.5)-w*.2,String(o.n),'#f6dc92'); }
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
    doors:def.doors||[], fires:def.fires||[], sun:def.sun||[], block:def.block||[], crowd:def.crowd||null, seed:def.seed||hashStr('og-'+id), geo:def.geo||null, xpanel:(def.hooks&&def.hooks.panel)||null, fx:ogFxDef(def.fx,def.seed||hashStr('og-'+id))};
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
      drawUnder(now){ if(X.drawUnder) X.drawUnder(now); ogFxUnder(now); ogDrawUnder(now); ogFxPings(now); },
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
