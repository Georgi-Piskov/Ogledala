/* ============================================================
   Карта I · Стъпка 2 — „Стълбите с брадата“ · „Вкусването“
   Игра с думи, не промъкване. Броренторм иска да разбере дали влезлите се познават: героите се описват
   един друг с по една дума. Истината ги качва по брадата, грешките ги смъкват към пропастта.

   Един рунд има пет фази (ms.z2.ph): 1 Погледнатият · 2 Думите · 3 Разкриването · 4 Познаването · 5 Истината.
   0 е покой между рундовете.

   ТАЙНАТА. Състоянието пътува през публични релета и го виждат всички екрани. Затова неразкритите думи и
   кой коя е написал НЕ са в ms.z2: пазят се само на екрана на Водещия (z2Sec, памет + localStorage).
   В общото състояние: до фаза 3 — само кой е предал (sub); от фаза 3 — разбърканите думи без автори (words);
   авторът на дума се записва в общото състояние едва при разкриването ѝ във фаза 5.

   Договорът с ядрото е в LEVEL-API.md. Всички имена тук започват с z2 / Z2_.
   Подложката assets/z2_map.jpg е истинската картинка (assets/src/z2_map_gpt_src.jpg); мерките по нея и кичурите,
   които покриват плочите (assets/z2_covers.png), идват от assets/src/z2_fit.py.
   ============================================================ */

/* ---------- Геометрия (светът е 20 × 30 клетки по 51,2 px) ---------- */
const Z2_C=20, Z2_R=30, Z2_CW=51.2;
/* Осемте площадки отдолу нагоре: 0 е ронещият се ръб над пропастта, 7 е долната устна. Числото е средата на нарисуваната тераса,
   в клетки от горния ръб (измерено по картинката: 1355, 1194, 917, 803, 689.5, 576, 462.5 и 119.5 px). */
const Z2_PY=[26.4,23.32,17.91,15.68,13.47,11.25,9.03,2.38];
/* Всеки герой има свой улей: x = 4,3 + 1,9 · (поредният му номер). Равната част на терасите е от 197 до 826 px — седемте улея са от 220 до 804 px. */
const Z2_LX0=4.3, Z2_LDX=1.9;
/* Трите каменни плочи с редовете от гатанката (център в px върху картинката). Докато редът не е отворен, плочата е покрита с кичур. */
const Z2_SEC=[{x:203,y:1062},{x:815,y:1062},{x:199,y:287}];
const Z2_PLW=76, Z2_PLH=100, Z2_TW=128, Z2_TH=152;   // плоча с рамката; плочка на кичура в assets/z2_covers.png
/* Темите по подразбиране (сменят се от панела). Гласът ги изговаря така: „Гледаме <име>. С една дума, парчета: <тема>?“ */
const Z2_THEMES=['какъв е','от какво се страхува','какво крие','какво ще направи, когато няма изход','какво му дължите','какво ще остане от него','за какво ще излъже'];
/* Редовете от гатанката за Устата (отговорът горе е МАЙКАТА; редовете не казват думата). */
const Z2_LINES=['Преди да имаш име, тя те викаше.','Преди да имаш глас, тя те чуваше.','Преди да имаш зъби, тя те хранеше.'];
/* Числата по подразбиране — всички се сменят от панела. */
const Z2_SET={tl:60,start:2,up:1,down:1,tgAll:2,tgHalf:1,tgBad:1,broDown:1,dc:14,dcH:15};
/* Гласът на Броренторм: само „ние“; героите са „хапка“, „парче“. */
const Z2_V={one:'Една от тези думи е наша.', bro:'Ние познаваме тази хапка по-добре от тях.', broOk:'Чуха гласа ни.', all:'Помнят се. Помним ги и ние.',
  end:'Достатъчно. Вкусихме ги. Устата ни е отворена.', lq:'А ние? Кои бяхме ние?'};
const Z2_PH=['покой','Погледнатият','Думите','Разкриването','Познаването','Истината'];
const Z2_SK='brorentorm_z2_secret';

const z2Cov=new Image(); z2Cov.src='assets/z2_covers.png';

/* ---------- Местни променливи на екрана ---------- */
let z2Gd=null, z2Sd=null, z2CardT=null, z2Sec=null, z2Bound=false, z2Mids=null, z2SoonT=null, z2FxT=0;
let z2WAt=0, z2Rev={}, z2BrT={};                      // кога са изплували думите / кога е разкрита дума / кога е сплетена плитка (за анимациите)
let z2UiIv=0, z2UiSig='', z2Ed=false, z2MyW={}, z2Wait=null, z2Pick={}, z2PickRid='';   // екранът на играча

/* ---------- Помощни ---------- */
function z2Cw(){ return Z2_CW; }
function z2Pcs(ms){ return (ms.tokens||[]).filter(t=>t.type==='pc'&&!t.hidden); }
function z2Tok(ms,id){ return (ms.tokens||[]).find(t=>t.id===id); }
function z2Name(ms,id){ if(id==='bro') return 'Броренторм'; const t=z2Tok(ms,id)||PCS.find(p=>p.id===id); return t?t.name:'?'; }
function z2Col(ms,id){ if(id==='bro') return '#39e07a'; const t=z2Tok(ms,id)||PCS.find(p=>p.id===id); return t?t.color:'#cfc8b4'; }
function z2Lane(id){ const i=PCS.findIndex(p=>p.id===id); return i<0?0:i; }
function z2XY(id,h){ return [(Z2_LX0+Z2_LDX*z2Lane(id))*Z2_CW, Z2_PY[Math.max(0,Math.min(7,h|0))]*Z2_CW]; }
function z2H(z,id){ return typeof z.h[id]==='number'?z.h[id]:z.start; }
function z2Order(ms){ const z=ms.z2; return z2Pcs(ms).filter(t=>!z.done.includes(t.id)).sort((a,b)=>z2Lane(a.id)-z2Lane(b.id)); }
function z2Authors(ms){ const z=ms.z2; return z2Pcs(ms).filter(t=>t.id!==z.tg).sort((a,b)=>z2Lane(a.id)-z2Lane(b.id)); }
function z2Clean(w){ return String(w==null?'':w).replace(/[<>&"'`\\]/g,'').trim().split(/\s+/)[0].slice(0,22); }
function z2Soon(){ clearTimeout(z2SoonT); z2SoonT=setTimeout(()=>{ if(M&&M.id==='z2'&&!IS_PLAYER) buildTraps(); },280); }   // панелът се пренарежда малко след промяна в поле, за да не изяде клика върху съседен бутон
/* Ефектите. Ядрото номерира всеки ефект с Date.now()+Math.random() и екранът на играча пуска само тези с номер над последния видян.
   Два ефекта в една милисекунда могат да излязат с разменени номера и тогава вторият се губи при играчите. Затова след всеки свой
   ефект нивото подрежда номерата във възходящ ред (и още веднъж накрая на същото действие — заради ефектите, които ядрото добавя само). */
function z2FxFix(){ const f=S.fx||[]; for(let i=1;i<f.length;i++) if(!(f[i].id>f[i-1].id)) f[i].id=f[i-1].id+.001; if(f.length&&f[f.length-1].id>lastFx) lastFx=f[f.length-1].id; }
function z2Fx(type,x,y,o){ pushFx(type,x,y,o); z2FxFix(); if(!z2FxT){ z2FxT=1; Promise.resolve().then(()=>{ z2FxT=0; z2FxFix(); }); } }
function z2Uid(p){ return p+Date.now().toString(36)+Math.random().toString(36).slice(2,7); }
function z2Dice(v,def){ v=String(v||'').replace(/\s/g,''); return /^\d+d\d+([+-]\d+)?$/i.test(v)?v:def; }
function z2Ask(ms){ const z=ms.z2; return 'Гледаме '+z2Name(ms,z.tg)+'. С една дума, парчета: '+z.th+'?'; }

/* ---------- Тайното: само на екрана на Водещия ---------- */
function z2S(){ if(IS_PLAYER) return {rid:'',w:{},bro:'',map:{},lq:{},hist:[]};
  if(!z2Sec){ try{ const j=localStorage.getItem(Z2_SK); if(j) z2Sec=JSON.parse(j); }catch(e){} if(!z2Sec||typeof z2Sec!=='object') z2Sec={}; }
  const s=z2Sec; ['w','map','lq'].forEach(k=>{ if(!s[k]||typeof s[k]!=='object') s[k]={}; }); if(!Array.isArray(s.hist)) s.hist=[]; if(typeof s.bro!=='string') s.bro=''; if(typeof s.rid!=='string') s.rid=''; return s; }
function z2SSave(){ if(IS_PLAYER||!z2Sec) return; try{ localStorage.setItem(Z2_SK,JSON.stringify(z2Sec)); }catch(e){} }
function z2WordOf(a){ const s=z2S(); return a==='bro'?s.bro:(s.w[a]||''); }

/* ---------- Състояние ---------- */
function z2Blank(){ return {v:2,ph:0,rn:0,rid:'',tg:null,nx:null,done:[],th:'',thI:-1,thU:[],t0:0,sub:[],words:[],gc:0,h:{},br:[],wrong:0,held:{},
  themes:Z2_THEMES.slice(),lines:Z2_LINES.slice(),shown:[0,0,0],lineAt:[2,4,6],wake:[3,6],dmg:'2d6',dmgF:'6d6',lq:null}; }
function z2Fresh(ms){ let fresh=false;
  if(!ms.z2||ms.z2.v!==2){ fresh=true; ms.z2=z2Blank(); ms.grid=false; if(ms.pend) ms.pend=ms.pend.filter(p=>!/^z2_/.test(p.kind)); if(ms.tokens) ms.tokens=ms.tokens.filter(t=>!(t.type==='npc'&&(t.z2||(t.sid&&/^zk/.test(t.sid))))); }
  const z=ms.z2; for(const k in Z2_SET) if(typeof z[k]!=='number'||!isFinite(z[k])) z[k]=Z2_SET[k];
  ['done','thU','sub','words','br'].forEach(k=>{ if(!Array.isArray(z[k])) z[k]=[]; }); if(!Array.isArray(z.themes)||!z.themes.length) z.themes=Z2_THEMES.slice(); if(!Array.isArray(z.lines)) z.lines=Z2_LINES.slice();
  if(!Array.isArray(z.shown)) z.shown=[0,0,0]; if(!Array.isArray(z.lineAt)) z.lineAt=[2,4,6]; if(!Array.isArray(z.wake)) z.wake=[3,6]; if(!z.h||typeof z.h!=='object') z.h={}; if(!z.held||typeof z.held!=='object') z.held={};
  (ms.tokens||[]).forEach(t=>{ if(t.type==='pc'&&(fresh||typeof z.h[t.id]!=='number')){ z.h[t.id]=z.start; const p=z2XY(t.id,z.start); t.x=p[0]; t.y=p[1]; } }); }

/* ---------- Движение по площадките (само Водещият) ---------- */
function z2Put(ms,id,h,why){ const z=ms.z2, t=z2Tok(ms,id); if(!t) return; h=Math.max(0,Math.min(7,h)); const h0=z2H(z,id), x0=t.x, y0=t.y; z.h[id]=h; const p=z2XY(id,h); t.x=p[0]; t.y=p[1];
  if(Math.hypot(x0-t.x,y0-t.y)>2) z2Fx('z2_move',t.x,t.y,{id,x0:Math.round(x0),y0:Math.round(y0),up:h>h0?1:0,why:why||''}); }
/* има ли плитка с герой, стоящ по-високо, и не е ли вече спасен този рунд */
function z2Holder(ms,id){ const z=ms.z2; if(z.held[id]) return null; const h=z2H(z,id); for(const b of z.br){ if(b[0]!==id&&b[1]!==id) continue; const o=b[0]===id?b[1]:b[0]; if(z2Tok(ms,o)&&z2H(z,o)>h) return o; } return null; }
function z2Rise(ms,id,n,why){ const z=ms.z2; if(n<=0||!z2Tok(ms,id)) return; const h=z2H(z,id); if(h>=7) return; z2Put(ms,id,h+n,'up'); const nh=z2H(z,id);
  log('🧶 '+esc(z2Name(ms,id))+' се качва на площадка '+nh+(nh>=7?' — <b>долната устна</b>, в безопасност':'')+(why?' ('+why+')':'')+'.','good'); }
/* смъкване с една площадка: плитката може да удържи; под площадка 0 героят увисва над пропастта */
function z2Slip(ms,id,o){ o=o||{}; const z=ms.z2, t=z2Tok(ms,id); if(!t||t.hidden) return ''; const h=z2H(z,id), nm=esc(z2Name(ms,id));
  if(h>=7||o.n===0) return 'safe';   // на устната никой не се смъква
  const by=z2Holder(ms,id); if(by){ z.held[id]=1; z2Fx('z2_hold',t.x,t.y,{id,by}); log('🧶 Плитката с '+esc(z2Name(ms,by))+' удържа <b>'+nm+'</b> — не се смъква.','good'); return 'held'; }
  if(h<=0){ z2Fx('z2_hang',t.x,t.y,{id}); newPend('z2_hang',[t],{x:t.x,y:t.y,dc:z.dcH,dexpr:z.dmgF,dmg:roll(z.dmgF)}); log('🕳 <b>'+nm+'</b> няма къде да се смъкне — увисва над пропастта.','warn'); return 'hang'; }
  z2Put(ms,id,h-Math.max(1,o.n||1),'down'); log('🧶 Брадата под <b>'+nm+'</b> поддава — смъква се на площадка '+z2H(z,id)+(o.why?' ('+o.why+')':'')+'.','warn');
  if(o.dmg) newPend('z2_slip',[t],{x:t.x,y:t.y,dc:z.dc,dexpr:z.dmg,dmg:roll(z.dmg)}); return 'slip'; }
function z2Wake(){ if(IS_PLAYER) return; const ms=MS(), z=ms.z2, cw=Z2_CW; const all=z2Pcs(ms), low=(all.filter(t=>z2H(z,t.id)<7).length?all.filter(t=>z2H(z,t.id)<7):all).slice().sort((a,b)=>z2H(z,a.id)-z2H(z,b.id))[0];
  const h=low?z2H(z,low.id):0, y=Z2_PY[h]*cw, xs=(!low||low.x<W/2)?[3.2,16.75,1.9,18.1]:[16.75,3.2,18.1,1.9]; const free=xs.map(c=>c*cw).find(x=>!ms.tokens.some(t=>Math.hypot(t.x-x,t.y-y)<cw*.8)); const x=free||xs[0]*cw;
  const n=ms.tokens.filter(t=>t.z2).length+1; spawnCreature(1,x,y,[[x,y]],'Каменен поклонник'+(n>1?' '+n:''),{exact:1}); const nt=ms.tokens[ms.tokens.length-1]; if(nt) nt.z2=1; z2Fx('z2_shift',x,y,{});
  log('🗿 От брадата се откъсва <b>Каменен поклонник</b> (CR 3, 52 ТЖ) — на площадка '+h+'.','warn'); save(true); buildTokens(); buildTraps(); }

/* ---------- Фазите (само Водещият) ---------- */
function z2Go(){ if(IS_PLAYER) return; const z=MS().z2; if(z.lq&&z.lq.on&&!z.lq.words) return z2LqShow();
  if(z.ph===0) return z2Begin(z.nx); if(z.ph===1) return z2Words(); if(z.ph===2) return z2Reveal(); if(z.ph===3) return z2Guess(); if(z.ph===4) return z2Truth();
  const nx=z.words.find(w=>!w.r); if(nx) z2Show(nx.w); else z2Close(); }
/* 1 · Погледнатият: светлината пада върху герой, Броренторм задава темата */
function z2Begin(id){ if(IS_PLAYER) return; const ms=MS(), z=ms.z2, ord=z2Order(ms); const t=ord.find(o=>o.id===id)||ord[0]; if(!t){ toast('Всички са били Погледнати.'); return; }
  let i=z.thI; if(!(i>=0&&i<z.themes.length)){ i=z.themes.findIndex((x,k)=>!z.thU.includes(k)); if(i<0){ z.thU=[]; i=0; } }
  z.ph=1; z.tg=t.id; z.nx=null; z.rid=z2Uid('r'); z.th=z.themes[i]; z.thC=i; z.thI=-1; z.sub=[]; z.words=[]; z.gc=0; z.held={}; z.t0=0; z.lq=null;
  const s=z2S(); s.rid=z.rid; s.w={}; s.bro=''; s.map={}; z2SSave();
  z2Fx('z2_gaze',t.x,t.y,{id:t.id}); log('👁 Рунд '+(z.rn+1)+': Погледът пада върху <b>'+esc(t.name)+'</b>. Тема: <i>'+esc(z.th)+'</i>.'); speak(z2Ask(ms)); save(true); buildTraps(); }
function z2PickTg(id){ if(IS_PLAYER) return; const ms=MS(), z=ms.z2; if(z.ph===0){ z.nx=id||null; save(true); buildTraps(); return; }
  if(z.ph!==1) return; const t=z2Order(ms).find(o=>o.id===id); if(!t) return; z.tg=t.id; z2Fx('z2_gaze',t.x,t.y,{id:t.id}); log('👁 Погледът се мести върху <b>'+esc(t.name)+'</b>.'); speak(z2Ask(ms)); save(true); buildTraps(); }
function z2Theme(i){ if(IS_PLAYER) return; const ms=MS(), z=ms.z2; i=+i; if(!(i>=0&&i<z.themes.length)){ if(z.ph===0){ z.thI=-1; save(true); buildTraps(); } return; }
  if(z.ph===0){ z.thI=i; } else if(z.ph===1){ z.th=z.themes[i]; z.thC=i; speak(z2Ask(ms)); } else return; save(true); buildTraps(); }
/* 2 · Думите: всеки друг пише една дума, тайно, с таймер */
function z2Words(){ if(IS_PLAYER) return; const z=MS().z2; if(z.ph!==1) return; z.ph=2; z.t0=Date.now(); if(typeof z.thC==='number'&&!z.thU.includes(z.thC)) z.thU.push(z.thC); z2Fx('z2_ask',0,0,{}); save(true); buildTraps(); }
function z2DmWord(id,v){ if(IS_PLAYER) return; const ms=MS(), z=ms.z2, s=z2S(); if(z.ph<1||z.ph>2) return; if(s.rid!==z.rid){ s.rid=z.rid; s.w={}; s.bro=''; s.map={}; } const w=z2Clean(v);
  if(id==='bro'){ s.bro=w; } else { if(!z2Authors(ms).some(t=>t.id===id)) return; if(w){ s.w[id]=w; if(!z.sub.includes(id)) z.sub.push(id); } else { delete s.w[id]; z.sub=z.sub.filter(x=>x!==id); } }
  z2SSave(); save(true); z2Soon(); }
/* 3 · Разкриването: думите изплуват разбъркани и без имена */
function z2Reveal(){ if(IS_PLAYER) return; const ms=MS(), z=ms.z2, s=z2S(); if(z.ph!==2) return; if(s.rid!==z.rid){ toast('Думите за този рунд не са на този екран.'); return; }
  const list=z.sub.filter(id=>s.w[id]&&z2Tok(ms,id)).map(id=>({a:id,t:s.w[id]})); if(s.bro) list.push({a:'bro',t:s.bro}); if(!list.length){ toast('Още няма нито една дума.'); return; }
  for(let i=list.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); const x=list[i]; list[i]=list[j]; list[j]=x; }
  const pos=z2Layout(ms,list.map(o=>o.t)); s.map={}; z.words=list.map((o,k)=>{ const w=z2Uid('w'); s.map[w]=o.a; return {w,t:o.t,p:pos[k]}; }); z.sub=z.sub.filter(id=>s.w[id]); z.gc=0; z.ph=3; z2SSave();
  const t=z2Tok(ms,z.tg); z2Fx('z2_words',t?t.x:W/2,t?t.y:H/2,{}); log('🧶 '+z.words.length+' думи изплуват в брадата около '+esc(z2Name(ms,z.tg))+'.'); if(s.bro) speak(Z2_V.one); save(true); buildTraps(); }
/* 4 · Познаването: Погледнатият връзва всяка дума за автор */
function z2Guess(){ if(IS_PLAYER) return; const z=MS().z2; if(z.ph!==3) return; z.ph=4; z.gc=0; z2Fx('z2_ask',0,0,{}); save(true); buildTraps(); }
function z2Cands(ms){ const z=ms.z2, s=z2S(); const c=z.sub.slice().sort((a,b)=>z2Lane(a)-z2Lane(b)); if(IS_PLAYER?z.words.length>z.sub.length:!!s.bro) c.push('bro'); return c; }
function z2DmGuess(wid,a){ if(IS_PLAYER) return; const ms=MS(), z=ms.z2; if(z.ph!==4&&z.ph!==5) return; const wd=z.words.find(w=>w.w===wid); if(!wd||wd.r) return; a=a||null; if(a&&!z2Cands(ms).includes(a)) return;
  if(a){ const o=z.words.find(w=>w!==wd&&w.g===a&&!w.r); if(o) o.g=wd.g||null; } wd.g=a; save(true); z2Soon(); }
function z2DmConfirm(){ if(IS_PLAYER) return; const z=MS().z2; if(z.ph!==4) return; z.gc=1; z2Fx('z2_link',0,0,{}); save(true); buildTraps(); }
/* 5 · Истината: Водещият разкрива думите една по една */
function z2Truth(){ if(IS_PLAYER) return; const z=MS().z2; if(z.ph!==4) return; z.ph=5; z.gc=1; z2Fx('z2_ask',0,0,{}); save(true); buildTraps(); }
function z2Show(wid){ if(IS_PLAYER) return; const ms=MS(), z=ms.z2, s=z2S(); if(z.ph!==5) return; const i=z.words.findIndex(w=>w.w===wid), wd=z.words[i]; if(!wd||wd.r) return; const a=s.map[wid]; if(!a){ toast('Авторът на тази дума не е на този екран.'); return; }
  const same=(x,y)=>String(x||'').toLocaleLowerCase()===String(y||'').toLocaleLowerCase(); const ok=!!wd.g&&(wd.g===a||same(z2WordOf(wd.g),wd.t));
  wd.a=a; wd.r=1; wd.ok=ok?1:0; const tg=z.tg, an=esc(z2Name(ms,a)), p=z2WXY(ms,i);
  s.hist.push({r:z.rn+1,tg,th:z.th,a,w:wd.t,g:wd.g||'',ok:ok?1:0}); if(s.hist.length>400) s.hist=s.hist.slice(-400); z2SSave();
  z2Fx('z2_true',p[0],p[1],{w:wid,ok:ok?1:0}); if(!ok) z.wrong++;
  if(a==='bro'){ if(ok){ log('👁 „'+esc(wd.t)+'“ — думата на Броренторм. <b>Позната.</b>','good'); speak(Z2_V.broOk); }
    else { log('👁 „'+esc(wd.t)+'“ беше думата на <b>Броренторм</b>, взета за дума на '+esc(z2Name(ms,wd.g||'?'))+'. Всеки без плитка се смъква.','warn'); speak(Z2_V.bro);
      z2Pcs(ms).filter(t=>!z.br.some(b=>b[0]===t.id||b[1]===t.id)).forEach(t=>z2Slip(ms,t.id,{n:z.broDown,why:'без плитка'})); } }
  else if(ok){ log('🧶 „'+esc(wd.t)+'“ — <b>'+an+'</b>. Позната.','good'); z2Rise(ms,a,z.up,'позната дума');
    if(tg&&a!==tg&&!z.br.some(b=>(b[0]===a&&b[1]===tg)||(b[0]===tg&&b[1]===a))){ z.br.push([a,tg]); const t=z2Tok(ms,a); z2Fx('z2_braid',t?t.x:0,t?t.y:0,{a,b:tg}); log('🧶 Плитка се сплита между '+an+' и '+esc(z2Name(ms,tg))+'.','good'); } }
  else { log('🧶 „'+esc(wd.t)+'“ беше на <b>'+an+'</b>'+(wd.g?', а не на '+esc(z2Name(ms,wd.g)):'')+'. Сбъркана.','warn'); z2Slip(ms,a,{n:z.down,dmg:1,why:'сбъркана дума'}); }
  if(!ok&&z.wake.includes(z.wrong)){ log('🗿 Сбъркана дума № '+z.wrong+'.','warn'); z2Wake(); }
  save(true); buildTraps(); buildTokens(); }
/* край на рунда: присъдата за Погледнатия, ред от гатанката, следващият */
function z2Verdict(z){ const n=z.words.length, c=z.words.filter(w=>w.ok).length; return !n?0:c===n?z.tgAll:(c*2>=n?z.tgHalf:-z.tgBad); }
function z2Close(){ if(IS_PLAYER) return; const ms=MS(), z=ms.z2; if(z.ph!==5||z.words.some(w=>!w.r)) return; const tg=z.tg, v=z2Verdict(z), n=z.words.length, c=z.words.filter(w=>w.ok).length;
  log('👁 '+esc(z2Name(ms,tg))+' позна '+c+' от '+n+'.',v>0?'good':'warn'); if(v>0) z2Rise(ms,tg,v,c===n?'позна всичко':'позна поне половината'); else if(v<0) z2Slip(ms,tg,{n:-v,why:'не ги позна'}); if(n&&c===n) speak(Z2_V.all);
  if(tg&&!z.done.includes(tg)) z.done.push(tg); z.rn++; z.ph=0; z.tg=null; z.words=[]; z.sub=[]; z.gc=0; z.held={}; z.rid=''; const s=z2S(); s.rid=''; s.w={}; s.bro=''; s.map={}; z2SSave();
  z2Fx('z2_gaze',W/2,Z2_PY[7]*Z2_CW,{}); const li=z.lineAt.indexOf(z.rn); if(li>=0&&li<z.lines.length&&!z.shown[li]&&(z.lines[li]||'').trim()) z2Line(li,1);
  if(!z2Order(ms).length){ log('👁 Всеки беше Погледнат. Вкусването свърши.','good'); if(!(n&&c===n)) speak(Z2_V.end); }
  save(true); buildTraps(); buildTokens(); }
function z2Back(){ if(IS_PLAYER) return; const z=MS().z2; if(z.ph===2){ z.ph=1; z.t0=0; } else if(z.ph===3){ z.ph=2; z.words=[]; z.gc=0; z2S().map={}; z2SSave(); z.t0=Date.now(); } else if(z.ph===4){ z.ph=3; z.gc=0; z.words.forEach(w=>{ delete w.g; }); }
  else if(z.ph===5&&!z.words.some(w=>w.r)){ z.ph=4; z.gc=0; } else if(z.ph===1){ z.ph=0; z.nx=z.tg; z.tg=null; z.rid=''; } else return; save(true); buildTraps(); }
/* редовете от гатанката */
function z2Line(i,auto){ if(IS_PLAYER) return; const z=MS().z2, s=Z2_SEC[i]; if(!s) return; z.shown[i]=1; z2Fx('z2_line',s.x,s.y,{i}); log('📜 Кичур се разтваря. Изсечено под него: <i>'+esc(z.lines[i]||'')+'</i>','good'); if(!auto){ save(true); buildTraps(); } }
function z2LineHide(i){ if(IS_PLAYER) return; MS().z2.shown[i]=0; save(true); buildTraps(); }
/* „Последният въпрос“: всички пишат по една дума за самия Броренторм */
function z2Lq(){ if(IS_PLAYER) return; const z=MS().z2; if(z.ph!==0){ toast('Първо довърши рунда.'); return; } z.lq={on:1,sub:[],words:null,rid:z2Uid('q')}; const s=z2S(); s.lq={}; z2SSave(); z2Fx('z2_gaze',W/2,Z2_PY[7]*Z2_CW,{}); speak(Z2_V.lq); save(true); buildTraps(); }
function z2LqWord(id,v){ if(IS_PLAYER) return; const ms=MS(), z=ms.z2, s=z2S(); if(!z.lq||!z.lq.on||z.lq.words) return; const w=z2Clean(v); if(!z2Tok(ms,id)) return; if(w){ s.lq[id]=w; if(!z.lq.sub.includes(id)) z.lq.sub.push(id); } else { delete s.lq[id]; z.lq.sub=z.lq.sub.filter(x=>x!==id); } z2SSave(); save(true); z2Soon(); }
function z2LqShow(){ if(IS_PLAYER) return; const ms=MS(), z=ms.z2, s=z2S(); if(!z.lq||z.lq.words) return; const ids=z.lq.sub.filter(id=>s.lq[id]); if(!ids.length){ toast('Още няма нито една дума.'); return; }
  const list=ids.map(id=>s.lq[id]); for(let i=list.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); const x=list[i]; list[i]=list[j]; list[j]=x; }
  ids.forEach(id=>s.hist.push({r:'последният въпрос',tg:'bro',th:'Кои бяхме ние?',a:id,w:s.lq[id],g:'',ok:-1})); z2SSave(); z.lq.words=list; z2Fx('z2_words',W/2,H/2,{}); log('👁 За Броренторм: '+list.map(w=>'„'+esc(w)+'“').join(', ')+'.'); save(true); buildTraps(); }
function z2LqOff(){ if(IS_PLAYER) return; MS().z2.lq=null; save(true); buildTraps(); }
/* поправки на ръка */
function z2Adj(id,d){ if(IS_PLAYER) return; const ms=MS(), z=ms.z2; z2Put(ms,id,z2H(z,id)+d,d>0?'up':'down'); save(true); buildTraps(); }
function z2BrDel(i){ if(IS_PLAYER) return; MS().z2.br.splice(i,1); save(true); buildTraps(); }
function z2WrongAdj(d){ if(IS_PLAYER) return; const z=MS().z2; z.wrong=Math.max(0,z.wrong+d); save(true); buildTraps(); }
function z2Set(k,v){ if(IS_PLAYER) return; const z=MS().z2;
  if(k==='dmg') z.dmg=z2Dice(v,'2d6'); else if(k==='dmgF') z.dmgF=z2Dice(v,'6d6'); else if(k==='wake'||k==='lineAt') z[k]=String(v).split(/[^0-9]+/).map(Number).filter(n=>n>0).slice(0,6);
  else { v=+v; if(!isFinite(v)) return; const lim={tl:[5,600],start:[0,6],up:[0,3],down:[0,3],tgAll:[0,4],tgHalf:[0,4],tgBad:[0,3],broDown:[0,3],dc:[1,30],dcH:[1,30]}[k]; if(!lim) return; z[k]=Math.max(lim[0],Math.min(lim[1],Math.round(v))); }
  save(true); z2Soon(); }
function z2SetLine(i,v){ if(IS_PLAYER) return; MS().z2.lines[i]=String(v||'').slice(0,300); save(true); z2Soon(); }
function z2SetThemes(v){ if(IS_PLAYER) return; const z=MS().z2; const l=String(v||'').split(/\n+/).map(s=>s.trim().slice(0,120)).filter(Boolean).slice(0,20); if(!l.length) return; z.themes=l; z.thU=[]; z.thI=-1; save(true); z2Soon(); }
function z2Reset(){ if(IS_PLAYER) return; askConfirm({icon:'↺',title:'Вкусването започва отначало?',text:'Всички се връщат на началната площадка; плитките и рундовете се нулират. Списъкът с изговорените думи остава.',yes:'Отначало',onYes:z2ResetDo}); }
function z2ResetDo(){ if(IS_PLAYER) return; const ms=MS(), old=ms.z2||{}; ms.z2=null; ms.tokens=ms.tokens.filter(t=>!(t.type==='npc'&&t.z2)); ms.pend=(ms.pend||[]).filter(p=>!/^z2_/.test(p.kind)); ms.trails={}; ms.tokens.forEach(t=>{ if(t.type==='pc'&&t.cond) delete t.cond.prone; });
  z2Fresh(ms); const z=ms.z2; ['themes','lines','lineAt','wake','dmg','dmgF'].concat(Object.keys(Z2_SET)).forEach(k=>{ if(old[k]!=null) z[k]=old[k]; }); z.h={}; z2Fresh(ms);
  const s=z2S(); s.rid=''; s.w={}; s.bro=''; s.map={}; s.lq={}; z2SSave(); z2Gd=null; z2CardHide(); log('Вкусването е върнато в началото.'); save(true); buildTraps(); buildTokens(); buildSave(); }
function z2Exit(){ if(IS_PLAYER) return; if(typeof setStep==='function') setStep('st3'); if(MAPS.z3) goMap('z3'); else goMap('hub'); }
/* списъкът с изговорените думи (само при Водещия) */
function z2HistText(){ const ms=MS(), s=z2S(); return s.hist.map(e=>(typeof e.r==='number'?'Рунд '+e.r:e.r)+' · за '+z2Name(ms,e.tg)+' („'+e.th+'“) · '+z2Name(ms,e.a)+': '+e.w+(e.ok<0?'':e.ok?' · познато':' · сбъркано'+(e.g?' (взето за '+z2Name(ms,e.g)+')':''))).join('\n'); }
function z2HistCopy(){ const t=z2HistText(); try{ navigator.clipboard.writeText(t).then(()=>toast('Копирано.'),()=>toast('Не успях да копирам.')); }catch(e){ toast('Не успях да копирам.'); } }
function z2HistClr(){ if(IS_PLAYER) return; askConfirm({icon:'🗑',title:'Изтриваш списъка с думите?',text:'Връщане няма.',yes:'Изтрий',onYes:()=>{ z2S().hist=[]; z2SSave(); buildTraps(); }}); }

/* ---------- Заявки от играчите: дума (z2w) и познаване (z2g) ----------
   Вървят като обикновена заявка (act → move), но НЕ минават през „Играчите: свободно / с одобрение / спрени“:
   при „с одобрение“ ядрото би сложило думата в общото състояние (S.preq), а при „спрени“ би я изхвърлило.
   Затова на екрана на Водещия onPMove е обвит: заявките с вид z2… идват направо тук. */
function z2Bind(){ if(z2Bound) return; z2Bound=true; if(IS_PLAYER) return; z2Mids=new Set();
  if(typeof onPMove==='function'){ const orig=onPMove; onPMove=function(d){ if(d&&typeof d.k==='string'&&d.k.slice(0,2)==='z2'){ z2Act(d); return; } return orig(d); }; }
  window.addEventListener('storage',e=>{ if(e.key===Z2_SK){ z2Sec=null; if(M&&M.id==='z2') buildTraps(); } }); }
function z2Act(d){ if(IS_PLAYER||!M||M.id!=='z2'||d.map!=='z2'||!d.mid||z2Mids.has(d.mid)) return; z2Mids.add(d.mid); if(z2Mids.size>3000) z2Mids.clear(); const ms=MS(), z=ms.z2, s=z2S(), who=String(d.who||'');
  if(d.k==='z2w'){ const w=z2Clean(d.w); if(!w) return;
    if(z.lq&&z.lq.on&&!z.lq.words&&d.rid===z.lq.rid){ if(!z2Pcs(ms).some(t=>t.id===who)) return; s.lq[who]=w; if(!z.lq.sub.includes(who)) z.lq.sub.push(who); z2SSave(); save(true); buildTraps(); return; }
    if(z.ph!==2||d.rid!==z.rid||!z2Authors(ms).some(t=>t.id===who)) return; if(s.rid!==z.rid){ s.rid=z.rid; s.w={}; s.bro=''; s.map={}; }
    s.w[who]=w; if(!z.sub.includes(who)) z.sub.push(who); z2SSave(); save(true); buildTraps(); }
  else if(d.k==='z2g'){ if(z.ph!==4||z.gc||d.rid!==z.rid||who!==z.tg||!d.g||typeof d.g!=='object') return; const c=z2Cands(ms), used={};
    z.words.forEach(wd=>{ const a=d.g[wd.w]; wd.g=(typeof a==='string'&&c.includes(a)&&!used[a])?a:null; if(wd.g) used[wd.g]=1; }); z.gc=1; z2Fx('z2_link',0,0,{}); log('🧶 '+esc(z2Name(ms,who))+' върза думите.'); save(true); buildTraps(); } }

/* ---------- Спасителни хвърляния ---------- */
const Z2_PEND={
  z2_slip:{ spec(p){ return {icon:'🧶',name:'Брадата поддава',col:'#c9b98a',ab:'Сила',dc:p.dc,dmg:p.dexpr||'',dt:'удар',half:true,eff:'<b>Провал:</b> пълна щета. <b>Успех:</b> половин.'}; },
    kick(p){ return 'Смъква се'; }, anchor(p){ return [p.x,p.y]; },
    fire(p){ const ms=MS(), tot=p.dmg?p.dmg.total:0; (p.targets||[]).forEach(tg=>{ const t=z2Tok(ms,tg.id); if(!t) return; const n=tg.res?Math.floor(tot/2):tot; z2Fx('z2_hurt',t.x,t.y,{id:t.id,n}); log('🧶 '+esc(t.name)+' поема <b>'+n+'</b> ('+(p.dexpr||'')+(tg.res?', половин':'')+').',tg.res?'good':'warn'); }); save(true); } },
  z2_hang:{ spec(p){ return {icon:'🕳',name:'Над пропастта',col:'#ff8a6a',ab:'Сила',dc:p.dc,dmg:p.dexpr||'',dt:'удар',half:false,eff:'<b>Провал:</b> пада, поема щетата, връща се на площадка 0, съборен. <b>Успех:</b> издърпва се обратно.'}; },
    kick(p){ return 'Виси'; }, anchor(p){ return [p.x,p.y]; },
    fire(p){ const ms=MS(), tot=p.dmg?p.dmg.total:0; (p.targets||[]).forEach(tg=>{ const t=z2Tok(ms,tg.id); if(!t) return;
      if(tg.res){ z2Fx('z2_hold',t.x,t.y,{id:t.id}); log('🕳 '+esc(t.name)+' се издърпва обратно на ръба.','good'); }
      else { setCond(t,'prone',1); z2Fx('z2_fall',t.x,t.y,{id:t.id,n:tot}); log('🕳 <b>'+esc(t.name)+'</b> пада в пропастта: <b>'+tot+'</b> ('+(p.dexpr||'')+'). Брадата го издърпва обратно на площадка 0, съборен.','warn'); } }); save(true); } } };

/* ---------- Ефекти ---------- */
Object.assign(PFX,{
  z2_gaze:(x,y,o,w)=>{ sfx('beam'); addAnim('z2_ring',x,y,{r:w*3.2,col:'120,255,170'},1100); if(o&&o.id) cineFocus(x,y,12,2600); },
  z2_ask:(x,y,o,w)=>{ sfx('tell'); },
  z2_words:(x,y,o,w)=>{ z2WAt=Date.now(); z2Rev={}; sfx('rumble'); cineFocus(x,y,16,5200); },
  z2_link:(x,y,o,w)=>{ sfx('close'); },
  z2_true:(x,y,o,w)=>{ if(o&&o.w) z2Rev[o.w]=Date.now(); if(o&&o.ok){ sfx('bell'); sparks(x,y,26,'246,220,146',{sp0:1,sp1:5,l0:14,l1:34}); addLight(x,y,w*4,'246,220,146',.7,900); } else { sfx('slam'); shake=Math.max(shake,10); vflash('224,80,60',.45); debris(x,y,16,{}); } cineFocus(x,y,14,3000); },
  z2_move:(x,y,o,w)=>{ if(o&&o.id) tokGlide(o.id,o.x0,o.y0,0,o.up?900:620,0); sfx('stone'); if(o&&!o.up){ debris(o.x0,o.y0,14,{}); shake=Math.max(shake,6); } else sparks(x,y,12,'214,206,180',{sp0:1,sp1:3,l0:10,l1:22}); },
  z2_braid:(x,y,o,w)=>{ if(o) z2BrT[o.a+'|'+o.b]=Date.now(); sfx('close'); sparks(x,y,18,'232,220,180',{sp0:1,sp1:4,l0:12,l1:28}); },
  z2_hold:(x,y,o,w)=>{ sfx('tell'); if(o&&o.id){ tokShake(o.id,0,500,4); tokTint(o.id,0,800,'#e8dcb4',.5,1); } },
  z2_hang:(x,y,o,w)=>{ sfx('rumble'); shake=Math.max(shake,12); debris(x,y,22,{}); if(o&&o.id) tokShake(o.id,0,900,6); cineFocus(x,y,9,2600); },
  z2_hurt:(x,y,o,w)=>{ if(o&&o.n) floatT(x,y-w*.6,'−'+o.n,'#ff9a7a',0,0); if(o&&o.id) tokTint(o.id,0,700,'#ff5a4a',.55,1); },
  z2_fall:(x,y,o,w)=>{ sfx('slam'); shake=Math.max(shake,16); vflash('224,80,60',.5); if(o&&o.id) tokFall(o.id,0,900); if(o&&o.n) floatT(x,y-w*.6,'−'+o.n,'#ff9a7a',500,1); },
  z2_shift:(x,y,o,w)=>{ sfx('stone'); shake=Math.max(shake,10); debris(x,y,22,{}); cineFocus(x,y,9,2400); },
  z2_line:(x,y,o,w)=>{ sfx('stone'); debris(x,y,16,{}); addLight(x,y,w*3,'246,220,146',.6,1200); cineFocus(x,y,8,2600); later(900,()=>z2CardShow(o.i)); },
  z2_card:(x,y,o,w)=>{ z2CardShow(o.i); }
});
Object.assign(ANIMD,{
  z2_ring:{ over:(a,k)=>{ ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.strokeStyle='rgba('+a.o.col+','+(.5*(1-k))+')'; ctx.lineWidth=8*(1-k)+1.5; ctx.beginPath(); ctx.arc(a.x,a.y,Math.max(1,a.o.r*easeO(k)),0,7); ctx.stroke(); ctx.restore(); } }
});

/* ---------- Картата с ред от гатанката (на всички екрани) ---------- */
function z2Host(){ const v=document.getElementById('voice'); return (v&&v.parentElement)||document.body; }
function z2CardHide(){ clearTimeout(z2CardT); const el=document.getElementById('z2Card'); if(el) el.style.display='none'; }
function z2CardShow(i){ if(!M||M.id!=='z2') return; const z=MS().z2; if(!z||!z.shown[i]) return; const txt=(z.lines[i]||'').trim(); if(!txt) return;
  let el=document.getElementById('z2Card'); if(!el){ el=document.createElement('div'); el.id='z2Card'; el.style.cssText='position:absolute;inset:0;z-index:11;display:none;align-items:center;justify-content:center;background:rgba(4,5,6,.5);cursor:pointer'; el.onclick=z2CardHide; z2Host().appendChild(el); }
  el.innerHTML='<div data-i="'+i+'" style="max-width:min(720px,86vw);padding:30px 46px 28px;border-radius:14px;text-align:center;background:radial-gradient(130% 170% at 50% 0%,rgba(46,42,34,.97),rgba(14,13,11,.96));border:1px solid rgba(232,197,108,.34);box-shadow:0 0 70px rgba(232,197,108,.1),0 30px 90px rgba(0,0,0,.7)">'+
    '<div style="font-size:10px;letter-spacing:.35em;text-transform:uppercase;color:#c9a24c;opacity:.85;margin-bottom:14px">Изсечено под брадата</div>'+
    '<div id="z2CardText" style="font-family:\'Cormorant Garamond\',serif;font-size:clamp(22px,3vw,38px);line-height:1.32;color:#efe7d2;text-shadow:0 0 18px rgba(232,197,108,.14)">'+esc(txt).split(/\n+/).map(l=>'<div>'+l+'</div>').join('')+'</div></div>';
  el.style.display='flex'; clearTimeout(z2CardT); z2CardT=setTimeout(z2CardHide,16000); }
function z2LineAt(x,y){ return Z2_SEC.findIndex(s=>Math.abs(x-s.x)<=Z2_PLW/2+8&&Math.abs(y-s.y)<=Z2_PLH/2+8); }

/* ---------- Екранът на играча: поле за една дума, избор на автор. Без правила и без числа. ---------- */
function z2Send(k,data){ const m=Object.assign({k,map:'z2',mid:z2Uid(k),who:MEID,by:MEID,cid:CID},data); pSend('move',m); return m; }
function z2UiMe(id){ const el=document.getElementById('meSel'); if(el){ el.value=id; el.dispatchEvent(new Event('change')); } if(MEID!==id){ MEID=id; try{ localStorage.setItem('brorentorm_me',id); }catch(e){} } z2UiSig=''; z2UiSync(); }
function z2UiRid(z){ return (z.lq&&z.lq.on&&!z.lq.words)?z.lq.rid:z.rid; }
function z2UiSend(){ const el=document.getElementById('z2In'); if(!el) return; const w=z2Clean(el.value); if(!w||!MEID){ el.focus(); return; } const z=MS().z2, rid=z2UiRid(z); z2MyW[rid]=w; z2Ed=false;
  const m=z2Send('z2w',{w,rid}); z2Wait={rid,m,at:Date.now(),n:0}; z2UiSig=''; z2UiSync(); }
function z2UiEdit(){ z2Ed=true; z2UiSig=''; z2UiSync(); }
function z2UiPick(wid,a){ const z=MS().z2; for(const k in z2Pick) if(z2Pick[k]===a&&k!==wid) z2Pick[k]=z2Pick[wid]||null; z2Pick[wid]=z2Pick[wid]===a?null:a; z2UiSig=''; z2UiSync(); }
function z2UiConfirm(){ const z=MS().z2; if(z.words.some(w=>!z2Pick[w.w])) return; const g={}; z.words.forEach(w=>{ g[w.w]=z2Pick[w.w]; }); const m=z2Send('z2g',{g,rid:z.rid}); z2Wait={rid:z.rid,m,at:Date.now(),n:0,g:1}; z2UiSig=''; z2UiSync(); }
function z2UiSync(){ if(!M||M.id!=='z2') return; const ms=MS(), z=ms&&ms.z2; if(!z) return;
  if(!IS_PLAYER){ const e=document.getElementById('z2tm'); if(e&&z.ph===2&&z.t0){ const r=Math.max(0,Math.ceil(z.tl-(Date.now()-z.t0)/1000)); const s=r>0?'остават '+r+' s':'времето изтече'; if(e.textContent!==s) e.textContent=s; } return; }
  if(!z2UiIv) z2UiIv=setInterval(()=>{ if(M&&M.id==='z2') z2UiSync(); else { clearInterval(z2UiIv); z2UiIv=0; } },400);
  const me=MEID, isPc=z2Pcs(ms).some(t=>t.id===me), lq=!!(z.lq&&z.lq.on&&!z.lq.words), rid=z2UiRid(z), sub=lq?z.lq.sub:z.sub, wordPh=lq||z.ph===2;
  if(z2Wait){ const acked=z2Wait.g?!!z.gc:sub.includes(me); if(acked||z2Wait.rid!==rid||(!z2Wait.g&&!wordPh)) z2Wait=null; else if(Date.now()-z2Wait.at>2600){ if(z2Wait.n>=3){ z2Wait=null; toast('Не стигна до Водещия — опитайте пак.'); z2UiSig=''; } else { z2Wait.n++; z2Wait.at=Date.now(); pSend('move',z2Wait.m); } } }
  if(z2PickRid!==z.rid){ z2PickRid=z.rid; z2Pick={}; z2Ed=false; }
  let mode=''; if(wordPh){ if(!me) mode='who'; else if(isPc&&(lq||me!==z.tg)) mode=z2Wait&&!z2Wait.g?'wait':(sub.includes(me)&&!z2Ed?'sent':'word'); }
  else if(z.ph===4&&me===z.tg&&!z.gc) mode=z2Wait&&z2Wait.g?'gwait':'guess';
  const cap=lq?['','#39e07a',Z2_V.lq]:(z.ph>=1&&z.ph<=5&&z.tg?[z2Name(ms,z.tg),z2Col(ms,z.tg),z.th]:null);
  const sig=[mode,rid,z.ph,cap?cap.join('|'):'',me,wordPh&&!lq?z.t0+'/'+z.tl:'',mode==='guess'?z.words.map(w=>w.w+':'+(z2Pick[w.w]||'')).join():''].join('~'); if(sig===z2UiSig) return; z2UiSig=sig;
  let el=document.getElementById('z2Ui'); if(!el){ el=document.createElement('div'); el.id='z2Ui'; el.style.cssText='position:absolute;inset:0;z-index:9;pointer-events:none;font-family:Manrope,system-ui,sans-serif'; z2Host().appendChild(el); }
  const keep=document.getElementById('z2In'), kv=keep&&document.activeElement===keep?keep.value:null; let h='';
  if(cap) h+='<div id="z2Cap" style="position:absolute;left:50%;top:'+(innerWidth<720?78:62)+'px;transform:translateX(-50%);max-width:86vw;text-align:center;padding:10px 26px 12px;border-radius:14px;background:radial-gradient(120% 160% at 50% 0%,rgba(10,20,14,.82),rgba(5,6,8,.72));border:1px solid rgba(46,230,135,.22)">'+
    (cap[0]?'<div style="font:700 13px Manrope;letter-spacing:.3em;text-transform:uppercase;color:'+cap[1]+'">'+esc(cap[0])+'</div>':'')+'<div style="font-family:\'Cormorant Garamond\',serif;font-size:clamp(20px,2.6vw,32px);line-height:1.2;color:#e9e4d3">'+esc(cap[2])+'</div></div>';
  const chip=(lab,col,on,fn)=>'<button onclick="'+fn+'" style="pointer-events:auto;cursor:pointer;margin:2px;padding:6px 11px;border-radius:999px;font:600 13px Manrope;white-space:nowrap;color:'+(on?'#0c0d0f':'#ece6d4')+';background:'+(on?col:'rgba(20,21,27,.86)')+';border:2px solid '+col+'">'+esc(lab)+'</button>';
  let box='';
  if(wordPh&&!lq&&z.t0){ const left=Math.max(0,z.tl-(Date.now()-z.t0)/1000), pc=Math.max(0,Math.min(100,left/z.tl*100));   // таймерът: кичур, който се свива
    box+='<div style="height:12px;margin:0 auto 12px;width:min(460px,70vw)"><div id="z2Tm" data-left="'+left.toFixed(1)+'" style="height:100%;margin:0 auto;width:'+pc.toFixed(1)+'%;border-radius:6px;background:repeating-linear-gradient(115deg,#cfc6a8 0 7px,#8d866f 7px 14px);box-shadow:0 0 0 1px rgba(0,0,0,.6),0 2px 8px rgba(0,0,0,.6)"></div></div>'; }
  if(mode==='who') box+='<div style="text-align:center"><div style="font:600 13px Manrope;color:#cfc8b4;margin-bottom:6px">Аз съм…</div>'+z2Pcs(ms).sort((a,b)=>z2Lane(a.id)-z2Lane(b.id)).map(t=>chip(t.name,t.color,false,'z2UiMe(\''+t.id+'\')')).join('')+'</div>';
  else if(mode==='word'){ const v=kv!=null?kv:(z2MyW[rid]||''); box+='<div style="display:flex;gap:8px;justify-content:center;pointer-events:auto"><input id="z2In" type="text" maxlength="22" autocomplete="off" autocapitalize="off" spellcheck="false" value="'+esc(v)+'" oninput="if(/\\s/.test(this.value)) this.value=this.value.replace(/\\s+/g,\'\')" onkeydown="if(event.key===\'Enter\') z2UiSend()" style="width:min(340px,58vw);padding:12px 16px;border-radius:12px;border:2px solid '+z2Col(ms,me)+';background:rgba(12,13,16,.94);color:#f1ead8;font:600 22px \'Cormorant Garamond\',serif;text-align:center;outline:none">'+
      '<button id="z2Ok" onclick="z2UiSend()" style="cursor:pointer;width:52px;border-radius:12px;border:0;background:'+z2Col(ms,me)+';color:#0c0d0f;font:700 22px Manrope">➤</button></div>'; }
  else if(mode==='wait'||mode==='sent') box+='<div style="text-align:center;pointer-events:auto"><span id="z2Mine" style="display:inline-block;padding:10px 22px;border-radius:12px;border:2px solid '+z2Col(ms,me)+';background:rgba(12,13,16,.9);color:#f1ead8;font:600 22px \'Cormorant Garamond\',serif;opacity:'+(mode==='wait'?.55:1)+'">'+(z2MyW[rid]?esc(z2MyW[rid]):'✓')+'</span>'+(mode==='sent'?' <button id="z2Edit" onclick="z2UiEdit()" style="cursor:pointer;margin-left:6px;padding:9px 12px;border-radius:10px;border:1px solid #4a4f5c;background:rgba(20,21,27,.86);color:#ece6d4;font:600 15px Manrope">✎</button>':'')+'</div>';
  else if(mode==='guess'||mode==='gwait'){ const c=z2Cands(ms), all=z.words.every(w=>z2Pick[w.w]);
    box+='<div id="z2Guess" style="pointer-events:auto;max-height:62vh;overflow:auto;scrollbar-width:thin;scrollbar-color:#5a5546 transparent;padding:8px 14px 10px;border-radius:14px;background:rgba(9,10,12,.9);border:1px solid rgba(232,197,108,.28);opacity:'+(mode==='gwait'?.55:1)+'">'+z.words.map(w=>'<div data-w="'+w.w+'" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:3px 0;border-bottom:1px solid rgba(255,255,255,.06)"><div style="min-width:150px;font:600 23px \'Cormorant Garamond\',serif;color:#f1ead8">'+esc(w.t)+'</div><div>'+
      c.map(a=>chip(a==='bro'?'👁 Броренторм':z2Name(ms,a),z2Col(ms,a),z2Pick[w.w]===a,'z2UiPick(\''+w.w+'\',\''+a+'\')')).join('')+'</div></div>').join('')+
      '<div style="text-align:center;margin-top:8px"><button id="z2GOk" '+(all&&mode==='guess'?'':'disabled')+' onclick="z2UiConfirm()" style="cursor:pointer;padding:9px 34px;border-radius:12px;border:0;background:'+(all?'#e8c56c':'#4a4638')+';color:#0c0d0f;font:700 20px Manrope">✓</button></div></div>'; }
  if(box) h+='<div id="z2Box" style="position:absolute;left:50%;bottom:'+(mode==='guess'||mode==='gwait'?'3vh':'calc(7vh + 128px)')+';transform:translateX(-50%);width:min('+(mode==='guess'||mode==='gwait'?'1000px':'760px')+',96vw)">'+box+'</div>';
  el.innerHTML=h; const tm=document.getElementById('z2Tm'); if(tm){ const left=+tm.dataset.left; requestAnimationFrame(()=>{ tm.style.transition='width '+left+'s linear'; tm.style.width='0%'; }); }
  if(mode==='word'&&kv!=null){ const i=document.getElementById('z2In'); if(i){ i.focus(); try{ i.setSelectionRange(kv.length,kv.length); }catch(e){} } } }
function z2UiOff(){ const el=document.getElementById('z2Ui'); if(el) el.innerHTML=''; z2UiSig=''; }

/* ---------- Рисуване ---------- */
/* къде стоят думите около Погледнатия: по две на ред, над и под него */
function z2Slots(ms,n){ const z=ms.z2, cw=Z2_CW, ty=z.tg?Z2_PY[z2H(z,z.tg)]:15; const rows=[]; [2.3,-2.3,3.9,-3.9,5.5,-5.5,7.1,-7.1,8.7,-8.7,10.3,-10.3].forEach(d=>{ const y=ty+d; if(y>1.2&&y<Z2_R-1.2) rows.push(y); });
  const use=rows.slice(0,Math.ceil(n/2)).sort((a,b)=>a-b), out=[]; for(let i=0;i<n;i++){ const last=i===n-1&&n%2===1; out.push([(last?10:(i%2?14.3:5.7))*cw,use[Math.min(Math.floor(i/2),use.length-1)]*cw]); } return out; }
/* Подреждането на думите се смята веднъж, при разкриването (от Водещия), и се пази в състоянието — така плочите не скачат,
   когато героите после се качват и смъкват. Търси се място близо до Погледнатия, което не закрива пулче и не застъпва друга плоча. */
function z2Layout(ms,texts){ const z=ms.z2, cw=Z2_CW, ty=z.tg?Z2_PY[z2H(z,z.tg)]:15, placed=[], out=[];
  const tw=t=>{ let w=t.length*.34; try{ ctx.save(); ctx.font='600 '+(cw*.72)+'px "Cormorant Garamond",serif'; w=ctx.measureText(t).width/cw; ctx.restore(); }catch(e){} return Math.min(6.6,w)+1.7; };
  const toks=(ms.tokens||[]).filter(t=>!t.hidden).map(t=>[t.x/cw-.8,t.y/cw-1.75,t.x/cw+.8,t.y/cw+1.05]), hit=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
  const plq=Z2_SEC.map(q=>[(q.x-Z2_PLW/2)/cw,(q.y-Z2_PLH/2)/cw,(q.x+Z2_PLW/2)/cw,(q.y+Z2_PLH/2)/cw]);
  texts.forEach(t=>{ const w=tw(t); let best=null;
    for(let y=1.5;y<=Z2_R-1.5;y+=.5) for(const x0 of [5.6,14.4,10,7.8,12.2]){ const x=Math.max(w/2+.3,Math.min(Z2_C-w/2-.3,x0)), r=[x-w/2,y-.64,x+w/2,y+1.2]; if(placed.some(q=>hit(q,r))) continue;
      const sc=toks.filter(k=>hit(k,r)).length*40+plq.filter(k=>hit(k,r)).length*12+Math.abs(y-ty)*1.5+Math.abs(x0-10)*.05; if(!best||sc<best.sc) best={sc,x,y,r}; }
    if(!best) best={x:10,y:15,r:[0,0,0,0]}; placed.push(best.r); out.push([Math.round(best.x*10)/10,Math.round(best.y*10)/10]); }); return out; }
function z2WXY(ms,i){ const z=ms.z2, wd=z.words[i]; return wd&&wd.p?[wd.p[0]*Z2_CW,wd.p[1]*Z2_CW]:z2Slots(ms,z.words.length)[i]; }
/* кичурът, който покрива плоча: изрязан е от самата картинка, затова брадата изглежда цяла; при отваряне се отдръпва настрани и избледнява */
function z2DrawStrand(i,vis){ if(vis<=.01||!z2Cov.complete||!z2Cov.naturalWidth) return; const s=Z2_SEC[i], dir=s.x<W/2?-1:1, e=easeO(1-vis);
  ctx.save(); ctx.globalAlpha=Math.min(1,vis*1.6); ctx.drawImage(z2Cov,i*Z2_TW,0,Z2_TW,Z2_TH,s.x-Z2_TW/2+dir*e*Z2_TW*.4,s.y-Z2_TH/2,Z2_TW,Z2_TH); ctx.restore(); }
function z2DrawGround(now){ const ms=MS(), z=ms.z2; if(!z) return; const cw=Z2_CW;
  // изсечените редове върху трите плочи и кичурите, които ги покриват
  if(!z2Sd) z2Sd=z.shown.map(v=>v?1:0); Z2_SEC.forEach((s,i)=>{ const tg=z.shown[i]?1:0; z2Sd[i]+=Math.max(-.02,Math.min(.02,tg-z2Sd[i])); const k=z2Sd[i];
    if(k>.02){ ctx.save(); ctx.lineCap='round'; for(let r=0;r<5;r++){ const yy=s.y-22+r*11, wv=18+18*Math.abs(Math.sin(i*3.1+r*1.7)), x0=s.x-18;
        ctx.strokeStyle='rgba(255,250,232,'+(.3*k)+')'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(x0,yy+1.4); ctx.lineTo(x0+wv,yy+1.4); ctx.stroke();
        ctx.strokeStyle='rgba(34,30,20,'+(.82*k)+')'; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(x0,yy); ctx.lineTo(x0+wv,yy); ctx.stroke(); }
      if(k>.9){ const pu=.5+.5*Math.sin(now/700+i), R=Z2_PLH*.8, g=ctx.createRadialGradient(s.x,s.y,0,s.x,s.y,R); g.addColorStop(0,'rgba(246,220,146,'+(.16+.12*pu)+')'); g.addColorStop(1,'rgba(246,220,146,0)');
        ctx.globalCompositeOperation='lighter'; ctx.fillStyle=g; ctx.fillRect(s.x-R,s.y-R,R*2,R*2); } ctx.restore(); }
    z2DrawStrand(i,1-k); });
  // Погледът: петно бледозелена светлина върху Погледнатия (в покой лежи на устната)
  const tt=z.tg&&z2Tok(ms,z.tg), g=tt?[tt.x,tt.y]:[W/2,Z2_PY[7]*cw]; if(!z2Gd) z2Gd=g.slice(); z2Gd[0]+=(g[0]-z2Gd[0])*.06; z2Gd[1]+=(g[1]-z2Gd[1])*.06;
  const R=cw*(tt?2.4:3.4), pu=.92+.08*Math.sin(now/850); const gr=ctx.createRadialGradient(z2Gd[0],z2Gd[1],0,z2Gd[0],z2Gd[1],R); gr.addColorStop(0,'rgba(150,255,190,'+(.5*pu)+')'); gr.addColorStop(.7,'rgba(110,240,160,'+(.34*pu)+')'); gr.addColorStop(1,'rgba(90,225,140,0)');
  ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.fillStyle=gr; ctx.fillRect(z2Gd[0]-R,z2Gd[1]-R,R*2,R*2); ctx.restore(); }
/* плитка между двама герои */
function z2DrawBraid(a,b,k,now){ const dx=b.x-a.x, dy=b.y-a.y, L=Math.hypot(dx,dy); if(L<4) return; const nx=-dy/L, ny=dx/L, sag=Math.min(60,L*.16), N=Math.max(14,Math.round(L/9)), amp=6;
  const pt=u=>{ const s=Math.sin(u*Math.PI)*sag; return [a.x+dx*u, a.y+dy*u+s]; };
  ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round'; ctx.beginPath(); for(let i=0;i<=N*k;i++){ const p=pt(i/N); i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]); } ctx.strokeStyle='rgba(0,0,0,.45)'; ctx.lineWidth=17; ctx.stroke(); ctx.strokeStyle='rgba(255,214,120,.16)'; ctx.lineWidth=13; ctx.stroke(); ctx.restore();
  for(let st=0;st<2;st++){ ctx.beginPath(); for(let i=0;i<=N*k;i++){ const u=i/N, p=pt(u), o=Math.sin(u*N*.9+st*Math.PI)*amp*Math.sin(u*Math.PI*.98+.02); const x=p[0]+nx*o, y=p[1]+ny*o; i?ctx.lineTo(x,y):ctx.moveTo(x,y); }
    ctx.lineCap='round'; ctx.lineJoin='round'; ctx.strokeStyle='rgba(10,7,3,.9)'; ctx.lineWidth=8.5; ctx.stroke(); ctx.strokeStyle=st?'#c79a3e':'#f3d98c'; ctx.lineWidth=4.5; ctx.stroke(); } }
function z2DrawUnder(now){ const ms=MS(), z=ms.z2; if(!z) return; const cw=Z2_CW;
  z.br.forEach(b=>{ const A=z2Tok(ms,b[0]), B=z2Tok(ms,b[1]); if(!A||!B||(IS_PLAYER&&(A.hidden||B.hidden))) return; const t0=z2BrT[b[0]+'|'+b[1]]; z2DrawBraid(A,B,t0?Math.min(1,(Date.now()-t0)/1100):1,now); });
  if(IS_PLAYER) return; const u=1/cam.s; ctx.save(); ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.lineJoin='round';   // номерата на площадките — само за Водещия
  Z2_PY.forEach((y,p)=>{ const t=p+(p===7?' · устната':p===0?' · ръбът':''); ctx.font='700 '+(11*u)+'px Manrope'; ctx.lineWidth=3*u; ctx.strokeStyle='rgba(0,0,0,.85)'; ctx.strokeText(t,cw*.25,y*cw); ctx.fillStyle='#e8c56c'; ctx.fillText(t,cw*.25,y*cw); }); ctx.restore(); }
function z2DrawWord(wd,p,i,now,ms,z){ now=Date.now(); const cw=Z2_CW, t0=z2WAt?z2WAt+i*380:0, k=t0?Math.max(0,Math.min(1,(now-t0)/900)):1; if(k<=0) return; const e=easeO(k);
  let fs=cw*.72; ctx.font='600 '+fs+'px "Cormorant Garamond",serif'; let tw=ctx.measureText(wd.t).width; const maxW=cw*6.6; if(tw>maxW){ fs*=maxW/tw; ctx.font='600 '+fs+'px "Cormorant Garamond",serif'; tw=maxW; }
  const bw=tw+cw*.9, bh=cw*1.08, x=p[0], y=p[1]+(1-e)*cw*.6, rv=z2Rev[wd.w], rk=rv?Math.min(1,(now-rv)/700):1;
  ctx.save(); ctx.globalAlpha=e;
  if(wd.g&&!(wd.r&&wd.ok)){ const gt=z2Tok(ms,wd.g); if(gt||wd.g==='bro'){ const gx=gt?gt.x:W/2, gy=gt?gt.y:cw*1.2; ctx.strokeStyle=z2Col(ms,wd.g); ctx.globalAlpha=e*(wd.r?.25:.7); ctx.lineWidth=2.5; ctx.setLineDash([7,6]); ctx.beginPath(); ctx.moveTo(x,y); ctx.quadraticCurveTo((x+gx)/2,Math.min(y,gy)-cw*.6,gx,gy); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha=e; } }
  ctx.strokeStyle='rgba(190,182,158,.8)'; ctx.lineWidth=3; [-1,1].forEach(s=>{ ctx.beginPath(); ctx.moveTo(x+s*bw/2,y); ctx.bezierCurveTo(x+s*(bw/2+cw*.5),y-cw*.5,x+s*(bw/2+cw*.7),y+cw*.5,x+s*(bw/2+cw*.25),y+cw*.42); ctx.stroke(); });
  const rr=bh/2; ctx.beginPath(); ctx.moveTo(x-bw/2+rr,y-bh/2); ctx.arcTo(x+bw/2,y-bh/2,x+bw/2,y+bh/2,rr); ctx.arcTo(x+bw/2,y+bh/2,x-bw/2,y+bh/2,rr); ctx.arcTo(x-bw/2,y+bh/2,x-bw/2,y-bh/2,rr); ctx.arcTo(x-bw/2,y-bh/2,x+bw/2,y-bh/2,rr); ctx.closePath();
  ctx.fillStyle='rgba(14,13,11,.9)'; ctx.fill(); ctx.lineWidth=wd.r?4:2.5; ctx.strokeStyle=wd.r?(wd.ok?'rgba(246,220,146,'+(.6+.4*rk)+')':'rgba(224,84,62,'+(.6+.4*rk)+')'):(wd.g?z2Col(ms,wd.g):'rgba(207,198,168,.75)'); ctx.stroke();
  ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle=wd.r&&!wd.ok?'#e8b4a6':'#f1ead8'; ctx.fillText(wd.t,x,y+fs*.04);
  if(wd.r){ ctx.globalAlpha=e*rk; const nm=z2Name(ms,wd.a); ctx.font='700 '+(cw*.36)+'px Manrope'; const nw=ctx.measureText(nm).width+cw*.5; ctx.fillStyle='rgba(8,8,8,.88)'; ctx.fillRect(x-nw/2,y+bh/2+2,nw,cw*.52); ctx.fillStyle=z2Col(ms,wd.a); ctx.fillText(nm,x,y+bh/2+2+cw*.27);
    if(!wd.ok){ ctx.strokeStyle='rgba(224,84,62,.9)'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(x-bw*.3,y-bh*.5); ctx.lineTo(x-bw*.08,y-bh*.05); ctx.lineTo(x-bw*.2,y+bh*.12); ctx.lineTo(x+bw*.05,y+bh*.5); ctx.stroke(); } }
  ctx.restore(); }
function z2DrawOver(now){ const ms=MS(), z=ms.z2; if(!z) return; const cw=Z2_CW;
  // кой вече е предал дума: малко възелче над пулчето
  const sub=(z.lq&&z.lq.on&&!z.lq.words)?z.lq.sub:(z.ph===2?z.sub:[]); sub.forEach(id=>{ const t=z2Tok(ms,id); if(!t||(t.hidden&&IS_PLAYER)) return; const x=t.x+cw*.36, y=t.y-cw*.5, pu=.5+.5*Math.sin(now/500+t.x); ctx.save(); ctx.fillStyle='rgba(10,9,8,.85)'; ctx.beginPath(); ctx.arc(x,y,cw*.2,0,7); ctx.fill();
    ctx.strokeStyle='rgba(232,214,160,'+(.75+.25*pu)+')'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(x-cw*.045,y,cw*.085,0,7); ctx.stroke(); ctx.beginPath(); ctx.arc(x+cw*.045,y,cw*.085,0,7); ctx.stroke(); ctx.restore(); });
  if(z.words.length) z.words.forEach((wd,i)=>z2DrawWord(wd,z2WXY(ms,i),i,now,ms,z));
  else if(z.lq&&z.lq.words){ const keep=z.tg; z.tg=null; const sl=z2Slots(ms,z.lq.words.length); z.tg=keep; z.lq.words.forEach((t,i)=>z2DrawWord({w:'q'+i,t},sl[i],i,now,ms,z)); }
  z2UiSync(); }
function z2Lights(now,cw){ const z=MS().z2; if(!z) return; const g=z2Gd||[W/2,Z2_PY[7]*cw]; lightPool(g[0],g[1],cw*3.6,'150,255,190',.36); lightPool(W/2,cw*2,cw*9,'214,150,130',.3);
  Z2_SEC.forEach((s,i)=>{ if(z.shown[i]) lightPool(s.x,s.y,cw*2,'246,220,146',.22); }); }

/* ---------- Панел на Водещия ---------- */
/* ядрото пренаписва целия раздел при всяка промяна; ако Водещият пише в поле, връщаме му мястото и написаното */
function z2Keep(){ const ae=document.activeElement; if(!ae||!ae.id||ae.id.slice(0,2)!=='z2'||!/^(INPUT|TEXTAREA)$/.test(ae.tagName)) return; const id=ae.id, v=ae.value; let a=null,b=null; try{ a=ae.selectionStart; b=ae.selectionEnd; }catch(e){}
  Promise.resolve().then(()=>{ const e=document.getElementById(id); if(!e||e===document.activeElement) return; e.value=v; try{ e.focus(); if(a!=null) e.setSelectionRange(a,b); }catch(x){} }); }
function z2Panel(){ const ms=MS(), z=ms.z2; if(!z) return ''; z2Keep(); const s=z2S(), pcs=z2Pcs(ms).sort((a,b)=>z2Lane(a.id)-z2Lane(b.id)), ord=z2Order(ms), nm=id=>esc(z2Name(ms,id)), cn=id=>'<b style="color:'+z2Col(ms,id)+'">'+nm(id)+'</b>';
  const lq=!!(z.lq&&z.lq.on), lqOpen=lq&&!z.lq.words, inp='background:#0e1014;color:#e9e4d3;border:1px solid #2a3140;border-radius:8px;padding:5px 8px;font:13px/1.3 inherit';
  let go='', dis=false; const nxw=z.words.find(w=>!w.r), v=z2Verdict(z);
  if(lqOpen) go='▶ Покажи думите за Броренторм ('+z.lq.sub.length+')';
  else if(z.ph===0){ if(ord.length) go='▶ Погледът пада върху '+nm((ord.find(t=>t.id===z.nx)||ord[0]).id); else { go='Всички са били Погледнати'; dis=true; } }
  else if(z.ph===1) go='▶ Думите (таймер '+z.tl+' s)';
  else if(z.ph===2) go='▶ Разкриване ('+(z.sub.length+(s.bro?1:0))+' думи)';
  else if(z.ph===3) go='▶ Познаването';
  else if(z.ph===4) go='▶ Истината'+(z.gc?'':' (още не е потвърдено)');
  else go=nxw?'▶ Разкрий следващата':'▶ Край на рунда: '+nm(z.tg)+' '+(v>0?'▲'+v:v<0?'▼'+(-v):'остава');
  let h='<div class="card" style="border-color:#1f5a38"><div class="zhead"><div class="ticon">👁</div><div class="tname">Вкусването — рунд '+(z.ph?z.rn+1:z.rn)+' от '+pcs.length+'</div><span class="pill '+(z.ph?'rev':'')+'" id="z2Ph">'+(lq?'последният въпрос':z.ph?z.ph+' · '+Z2_PH[z.ph]:Z2_PH[0])+'</span></div>';
  h+='<div class="row"><button class="btn sm ok" id="z2Go" '+(dis?'disabled':'')+' onclick="z2Go()">'+go+'</button>'+(z.ph>0&&!lq?'<button class="btn sm" id="z2Bk" title="Върни една фаза назад" onclick="z2Back()">◀</button>':'')+'</div>';
  if(!lq){ h+='<div class="kv">';
    if(z.ph===0) h+='<div>Следващ</div><div><select id="z2tgSel" onchange="z2PickTg(this.value)" style="'+inp+'">'+ord.map((t,i)=>'<option value="'+t.id+'"'+((z.nx?z.nx===t.id:i===0)?' selected':'')+'>'+esc(t.name)+'</option>').join('')+'</select>'+(z.done.length?' <span class="muted">били: '+z.done.map(nm).join(', ')+'</span>':'')+'</div>';
    else h+='<div>Погледнат</div><div>'+(z.ph===1?'<select id="z2tgSel" onchange="z2PickTg(this.value)" style="'+inp+'">'+ord.map(t=>'<option value="'+t.id+'"'+(z.tg===t.id?' selected':'')+'>'+esc(t.name)+'</option>').join('')+'</select>':cn(z.tg))+'</div>';
    if(z.ph<=1){ const cur=z.ph===1?z.thC:z.thI; h+='<div>Тема</div><div><select id="z2thSel" onchange="z2Theme(this.value)" style="'+inp+';max-width:100%">'+(z.ph===0?'<option value="-1">— следващата неизползвана —</option>':'')+z.themes.map((t,i)=>'<option value="'+i+'"'+(cur===i?' selected':'')+'>'+esc(t)+(z.thU.includes(i)?' ✓':'')+'</option>').join('')+'</select></div>'; }
    else h+='<div>Тема</div><div><i>'+esc(z.th)+'</i></div>';
    h+='</div>';
    if(z.ph>=1&&z.rid&&s.rid!==z.rid&&z.ph>=2) h+='<p style="margin:6px 0 0;font-size:12px;color:#ff9a7a">Думите за този рунд не са на този екран (пазят се само в браузъра, от който Водещият е започнал рунда).</p>';
    if(z.ph===1||z.ph===2){ const au=z2Authors(ms);
      h+='<p class="muted" style="margin:8px 0 4px">'+(z.ph===2?'Предали: <b>'+z.sub.length+' от '+au.length+'</b> · <span id="z2tm"></span>':'Думата на Броренторм може да се напише отсега.')+'</p>';
      if(z.ph===2) au.forEach(t=>{ const has=z.sub.includes(t.id); h+='<div class="row" style="margin-top:4px;align-items:center"><span style="width:86px;color:'+t.color+';font-weight:700">'+esc(t.name)+'</span><span class="pill '+(has?'rev':'')+'" id="z2st_'+t.id+'">'+(has?'предал':'чака')+'</span><input id="z2w_'+t.id+'" type="text" maxlength="22" value="'+esc(s.w[t.id]||'')+'" placeholder="вместо играча" style="'+inp+';flex:1;min-width:60px" onchange="z2DmWord(\''+t.id+'\',this.value)">'+(has?'<button class="btn sm" id="z2x_'+t.id+'" title="Върни думата — играчът пише наново" onclick="z2DmWord(\''+t.id+'\',\'\')">✕</button>':'')+'</div>'; });
      h+='<div class="row" style="margin-top:6px;align-items:center"><span style="width:86px;color:#39e07a;font-weight:700">Броренторм</span><input id="z2w_bro" type="text" maxlength="22" value="'+esc(s.bro||'')+'" placeholder="думата на бога" style="'+inp+';flex:1;min-width:60px" onchange="z2DmWord(\'bro\',this.value)"></div>'; }
    if(z.ph>=3){ const c=z2Cands(ms); h+='<div style="margin-top:8px">'; z.words.forEach(w=>{ const a=s.map[w.w]; h+='<div class="row" style="margin-top:4px;align-items:center"><b style="min-width:90px;font-size:15px">„'+esc(w.t)+'“</b><span class="muted" style="flex:1">'+(a?'писа: '+cn(a):'—')+'</span>';
        if(z.ph===4||(z.ph===5&&!w.r)) h+='<select id="z2g_'+w.w+'" onchange="z2DmGuess(\''+w.w+'\',this.value)" style="'+inp+'"><option value="">— избор —</option>'+c.map(x=>'<option value="'+x+'"'+(w.g===x?' selected':'')+'>'+nm(x)+'</option>').join('')+'</select>';
        else if(z.ph===5) h+='<span class="muted">взета за '+(w.g?nm(w.g):'никого')+'</span>';
        if(z.ph===5) h+=w.r?'<span class="pill '+(w.ok?'rev':'')+'" style="'+(w.ok?'':'color:#ff9a7a')+'">'+(w.ok?'позната':'сбъркана')+'</span>':'<button class="btn sm ok" id="z2r_'+w.w+'" onclick="z2Show(\''+w.w+'\')">Разкрий</button>';
        h+='</div>'; }); h+='</div>';
      if(z.ph===4) h+='<p class="muted" style="margin:8px 0 0">'+(z.gc?'<b style="color:#8ef0b4">'+nm(z.tg)+' потвърди.</b>':nm(z.tg)+' връзва думите на своя екран.')+' Можеш да избереш вместо него и да <button class="btn sm" id="z2gc" onclick="z2DmConfirm()">потвърдиш</button></p>'; }
    if((ms.pend||[]).length) h+='<p style="margin:6px 0 0;font-size:12px;color:#f3c977">⏳ Чака спасително хвърляне — виж прозореца върху картата.</p>'; }
  else { h+='<p class="muted" style="margin:8px 0 4px">„'+Z2_V.lq+'“ — всеки пише по една дума за Броренторм. Показват се заедно, без имена.</p>';
    if(lqOpen) pcs.forEach(t=>{ const has=z.lq.sub.includes(t.id); h+='<div class="row" style="margin-top:4px;align-items:center"><span style="width:86px;color:'+t.color+';font-weight:700">'+esc(t.name)+'</span><span class="pill '+(has?'rev':'')+'">'+(has?'предал':'чака')+'</span><input id="z2q_'+t.id+'" type="text" maxlength="22" value="'+esc(s.lq[t.id]||'')+'" style="'+inp+';flex:1;min-width:60px" onchange="z2LqWord(\''+t.id+'\',this.value)"></div>'; });
    else h+='<p style="margin:4px 0 0">'+z.lq.words.map(w=>'„'+esc(w)+'“').join(' · ')+'</p>';
    h+='<div class="row"><button class="btn sm" onclick="z2LqOff()">Затвори въпроса</button></div>'; }
  h+='</div>';
  // височините и плитките
  h+='<div class="card"><div class="zhead"><div class="ticon">🧶</div><div class="tname">Брадата</div><span class="pill '+(z.wrong?'rev':'')+'" id="z2Wr">сбъркани: '+z.wrong+'</span></div>';
  pcs.forEach(t=>{ const hh=z2H(z,t.id); h+='<div class="row" style="margin-top:4px;align-items:center"><span style="flex:1;color:'+t.color+';font-weight:700">'+esc(t.name)+(z.tg===t.id?' 👁':'')+(z.done.includes(t.id)?' <span class="muted" style="font-weight:400">· бил</span>':'')+'</span><span id="z2h_'+t.id+'" class="pill '+(hh>=7?'rev':'')+'" style="'+(hh<=0?'color:#ff9a7a':'')+'">'+(hh>=7?'7 · устната':hh<=0?'0 · ръбът':'площадка '+hh)+'</span><button class="btn sm" id="z2dn_'+t.id+'" onclick="z2Adj(\''+t.id+'\',-1)">▼</button><button class="btn sm" id="z2up_'+t.id+'" onclick="z2Adj(\''+t.id+'\',1)">▲</button></div>'; });
  if(z.br.length) h+='<p class="muted" style="margin:8px 0 2px">Плитки:</p><div class="row" style="margin-top:0">'+z.br.map((b,i)=>'<span class="pill" id="z2b'+i+'">'+nm(b[0])+' ⟷ '+nm(b[1])+' <a href="#" style="color:#ff9a7a;text-decoration:none" onclick="z2BrDel('+i+');return false">✕</a></span>').join('')+'</div>';
  h+='<div class="row"><button class="btn sm" onclick="z2WrongAdj(-1)">сбъркани −</button><button class="btn sm" onclick="z2WrongAdj(1)">+</button><button class="btn sm" id="z2Wk" title="Каменен поклонник (CR 3, 52 ТЖ) на най-ниската заета площадка" onclick="z2Wake()">🗿 Събуди поклонник</button></div></div>';
  // редовете от гатанката
  h+='<div class="card"><div class="zhead"><div class="ticon">📜</div><div class="tname">Редовете за Устата</div><span class="pill">'+z.shown.filter(Boolean).length+' / '+Z2_SEC.length+'</span></div>';
  Z2_SEC.forEach((sc,i)=>{ h+='<div style="margin-top:8px"><div class="row" style="margin-top:0;align-items:center"><b>'+(i+1)+'.</b> <span class="muted" style="flex:1">след рунд '+(z.lineAt[i]||'—')+'</span>'+(z.shown[i]?'<button class="btn sm" onclick="z2Line('+i+')">Покажи пак</button><button class="btn sm" onclick="z2LineHide('+i+')">Скрий</button>':'<button class="btn sm ok" id="z2lo'+i+'" onclick="z2Line('+i+')">Открий сега</button>')+'</div>'+
    '<textarea id="z2l'+i+'" rows="2" style="width:100%;margin-top:4px;'+inp+';resize:vertical" onchange="z2SetLine('+i+',this.value)">'+esc(z.lines[i]||'')+'</textarea></div>'; });
  h+='<p class="muted" style="margin:8px 0 0">Отговорът горе е МАЙКАТА — редовете не я казват. Открит ред се чете пак с клик върху плочата на картата.</p></div>';
  // темите
  h+='<div class="card"><div class="zhead"><div class="ticon">❓</div><div class="tname">Темите</div></div><textarea id="z2themes" rows="7" style="width:100%;'+inp+';resize:vertical" onchange="z2SetThemes(this.value)">'+esc(z.themes.join('\n'))+'</textarea><p class="muted" style="margin:6px 0 0">По една на ред. Гласът казва: „Гледаме <i>име</i>. С една дума, парчета: <i>тема</i>?“</p></div>';
  // числата
  const num=(k,lab)=>'<div>'+lab+'</div><div><input id="z2n'+k+'" type="number" step="1" value="'+z[k]+'" style="width:64px" onchange="z2Set(\''+k+'\',this.value)"></div>', txt=(k,lab,val)=>'<div>'+lab+'</div><div><input id="z2n'+k+'" type="text" value="'+esc(val)+'" style="width:64px" onchange="z2Set(\''+k+'\',this.value)"></div>';
  h+='<div class="card"><div class="zhead"><div class="ticon">⚙</div><div class="tname">Числа</div></div><div class="kv">'+num('tl','Таймер за думите (s)')+num('start','Начална площадка')+num('up','Позната дума: авторът ▲')+num('down','Сбъркана дума: авторът ▼')+txt('dmg','… и поема',z.dmg)+num('dc','… Сила DC за половин')+
    num('tgAll','Погледнатият: всичко ▲')+num('tgHalf','… поне половината ▲')+num('tgBad','… иначе ▼')+num('broDown','Думата на бога сбъркана: без плитка ▼')+num('dcH','Над пропастта: Сила DC')+txt('dmgF','… падане',z.dmgF)+txt('wake','Поклонник на сбъркана №',z.wake.join(', '))+txt('lineAt','Ред от гатанката след рунд',z.lineAt.join(', '))+'</div>';
  h+='<p class="muted" style="margin:8px 0 0">Плитката държи: който има плитка с герой, стоящ по-високо, не се смъква — веднъж на рунд. На устната никой не се смъква.</p></div>';
  // всичко изговорено
  h+='<div class="card"><div class="zhead"><div class="ticon">🗒</div><div class="tname">Изговорените думи</div><span class="pill" id="z2Hn">'+s.hist.length+'</span></div>';
  if(s.hist.length){ h+='<div id="z2Hist" style="max-height:220px;overflow:auto;font-size:12.5px;line-height:1.5">'; let last=''; s.hist.forEach(e=>{ const key=e.r+'|'+e.tg+'|'+e.th; if(key!==last){ last=key; h+='<div style="margin-top:6px;color:#c9a24c">'+(typeof e.r==='number'?'Рунд '+e.r:esc(String(e.r)))+' · за '+nm(e.tg)+' · <i>'+esc(e.th)+'</i></div>'; }
      h+='<div>'+cn(e.a)+': „'+esc(e.w)+'“'+(e.ok<0?'':e.ok?' <span style="color:#8ef0b4">✓</span>':' <span style="color:#ff9a7a">✗'+(e.g?' взета за '+nm(e.g):'')+'</span>')+'</div>'; }); h+='</div><div class="row"><button class="btn sm" onclick="z2HistCopy()">Копирай</button><button class="btn sm" onclick="z2HistClr()">Изчисти списъка</button></div>'; }
  else h+='<p class="muted" style="margin:6px 0 0">Тук остава кой за кого какво е казал — и след „Отначало“. Пази се само в този браузър.</p>';
  h+='</div>';
  h+='<div class="card"><div class="row" style="margin-top:0"><button class="btn sm" id="z2LqB" title="„А ние? Кои бяхме ние?“ — всички пишат по една дума за Броренторм" onclick="z2Lq()">👁 Последният въпрос</button><button class="btn sm ok" onclick="z2Exit()">↑ Към Устата</button><button class="btn sm warn" id="z2Rs" onclick="z2Reset()">↺ Отначало</button></div></div>';
  return h; }

/* ---------- Регистриране ---------- */
registerMap({
  id:'z2', kind:'battle', order:20,
  tab:'Стълбите',
  title:'Стълбите с брадата', kicker:'Карта I · Стъпка 2', sub:'Очите горе не просто светят.<br>Те гледат.',
  img:'assets/z2_map.jpg', video:null, vfit:'cover',
  W:1024, H:1536, gridPx:51.2, grid:false,
  plates:{x0:0,x1:1,y0:0,y1:1,cols:Z2_C,none:true},
  lights:[], amb:[178,180,192], covers:[], eyes:null, glow:null,
  /* без мрежа, линийка и форми за магии: площадките не са в мащаб; „Редакция“ се крие сама (няма маркери).
     Редът за ново същество също: поклонника го буди нивото, а „Събери партито в началото“ би разместил героите спрямо площадките им. */
  hide:['grid','ruler','spell','mobs'],
  hint:{touch:'Изберете кой сте от „Аз съм…“ горе. „Сочи“ показва на всички къде гледате; задържане на празно място праща сигнал.',
        mouse:'Изберете кой сте от „Аз съм…“ горе. „Сочи“ или Shift + мишката показва на всички къде гледате.'},
  start:i=>[(Z2_LX0+Z2_LDX*i)/Z2_C,Z2_PY[Z2_SET.start]/Z2_R],
  zones:[
    {id:'s2',n:1,name:'Брадата',poly:[[0,1],[1,1],[1,.13],[0,.13]],
      read:'Мостът свършва в срутище. Оттук нагоре планината е лице. Стъпалата са изсечени направо в брадата: каменни плитки, дебели колкото къща, усукани една през друга. Щом и последният стъпи на рамото, брадата се размърдва. Кичури се увиват около глезени и китки — не стискат, държат. Всеки остава на своето стъпало, сам. Горе двете зелени очи бавно се свеждат.',
      dm:'<b>„Вкусването“ — игра с думи.</b> Всичко се води от раздел „Капани“: бутонът „▶“ минава през петте фази на рунда. 1) Погледът пада върху един герой и Броренторм задава темата. 2) Всеки друг пише една дума на своя екран (избрал е „Аз съм…“), тайно; ти пишеш една от името на бога. 3) Думите изплуват без имена. 4) Погледнатият връзва всяка дума за автор и посочва коя е на бога. 5) Разкриваш ги една по една — авторът казва защо я е написал.<br><b>Залозите:</b> позната дума качва автора и сплита плитка; сбъркана го смъква (2d6, Сила за половин). Думата на бога, взета за дума на приятел, смъква всеки без плитка. Плитка с по-високо стоящ герой удържа веднъж на рунд. Под площадка 0 — пропастта. На 3-тата и 6-ата сбъркана дума се буди Каменен поклонник.<br>Авторите нямат право да си признаят — това го пазиш ти. Героите не могат да си помогнат с действие, само с думи.'},
    {id:'s3',n:2,name:'Долната устна',poly:[[0,.13],[1,.13],[1,0],[0,0]],
      read:'Устната е широка колкото площад и камъкът ѝ е топъл. Зад нея е тъмно, и оттам диша. Който стъпи тук, брадата го пуска.',
      dm:'Площадка 7. Който е тук, е в безопасност и продължава да пише думи. Изход към Устата: „↑ Към Устата“ най-долу в раздел „Капани“.'}],
  traps:[],
  hooks:{
    fresh:z2Fresh,
    enter(){ z2Gd=null; z2Sd=null; z2UiSig=''; z2Bind(); z2Sec=null; },
    leave(){ z2CardHide(); z2UiOff(); },
    grid(){ return true; },
    drawGround:z2DrawGround, drawUnder:z2DrawUnder, drawOver:z2DrawOver, lights:z2Lights,
    panel:z2Panel,
    hover(x,y,dragging){ if(dragging) return false; const i=z2LineAt(x,y); return i>=0&&!!MS().z2.shown[i]; },
    click(x,y,e){ const i=z2LineAt(x,y); if(i<0||!MS().z2.shown[i]) return false; z2CardShow(i); return true; },
    /* пулчетата на героите стоят само по площадките: играч не може да ги мести, а Водещият, като пусне пулче, го слага на най-близката площадка */
    stopAt(t,key,c,r){ return t.type==='pc'; },
    arrived(t,info){ if(IS_PLAYER||!t||t.type!=='pc') return; const ms=MS(), z=ms.z2; if(!z) return;
      if(info.by==='dm'){ let best=z2H(z,t.id), d=1e9; Z2_PY.forEach((y,h)=>{ const dd=Math.abs(y*Z2_CW-t.y); if(dd<d){ d=dd; best=h; } }); z.h[t.id]=best; }
      const p=z2XY(t.id,z2H(z,t.id)), x0=t.x, y0=t.y; t.x=p[0]; t.y=p[1]; if(info.by!=='dm'&&Math.hypot(x0-t.x,y0-t.y)>2) z2Fx('z2_move',t.x,t.y,{id:t.id,x0:Math.round(x0),y0:Math.round(y0),up:1}); save(true); buildTraps(); }
  },
  pend:Z2_PEND
});
