/* ============================================================
   Островът на Котбар · Сметката (стая 4, хазната)
   Игра срещу къщата: три ръце, три рогови чаши, под всяка — кост. Героите слагат под чашите „болки“ (жетони),
   един от тях вдига чашата с проверка, а Котбар — ехо на котка върху масата — държи скритата ръка.
   Правилата, числата, източниците и временните решения са в smetkata.md.

   Какво е ТУК (стига и до екран на играч): геометрията, рисуването, видовете жетони и правилата, които Котбар
   казва на глас (до три жетона под чаша, все различни; до два на герой на ръка).
   Какво НЕ е тук: трудността под чашите, истинските цени на жетоните, коя ръка е заредена, репликите и бележките.
   Те са в maps/bill_dm.js (зарежда се само на екран на Водещия), а текущите им стойности пътуват в общото
   състояние шифровани (AES-GCM с ключ от dmSeal) в ms.bill.sec — екран на играч не може да ги прочете.

   Общо състояние (S.maps.bill.bill):
     ph:'idle'|'play'|'end'   hand:0..4   dt: кога е раздадена ръката
     cups:[{r:id на героя, който вдига | null, res:null|1|0}] × 3
     tok:[{id,by,k,c,h,z}]    k вид · c чаша 0..2 или -1 (в пота) · h ръка · z:'back' върнат | 'house' взет от къщата
     sc:[групата,къщата]      out:null|'win'|'loss'|'caught'   led:0|1 (тефтерът е при къщата / при групата)
     tail:1|0 (опашката мърда / замръзнала)   ear:{t,c}   blood:0|1   vo:'a'|'b'|'c'|'d'   cr:1 (ръка на вересия)
     sec:'…'                  шифрованото
   Договорът с ядрото: brorentorm-pages/LEVEL-API.md (1.5). Всички имена тук започват с bill / BILL_.
   ============================================================ */
const BILL_W=1632, BILL_H=2448;
/* Местата върху картинката assets/bill_map.jpg, в пиксели на света. Същите са в assets/src/bill_make.py (GEO). */
/* table = тъмното поле на масата вътре в костения кант (измерено по assets/src/bill_gpt_src.jpg, 1024 × 1536 → × 1.59375) */
const BILL_GEO={table:[564,706,1057,1653],cut:117,
  seats:[[448,889],[448,1159],[448,1430],[810,1753],[1168,1430],[1168,1159],[1168,889]],
  house:[819,578]};
const BILL_KIND={hd:{n:'Живот',i:'🦴'},sp:{n:'Заклинание',i:'🕯'},ex:{n:'Нощ',i:'🪶'},it:{n:'Вещ',i:'🪢'},lk:{n:'Късмет',i:'🍀'},bl:{n:'Капка',i:'💧'}};
const BILL_KEYS=['hd','sp','ex','it','lk','bl'];
/* правилата, които се казват на масата: под чаша до 3, все различни; герой — до 2 на ръка; „Нощ“ — до 2 на герой за цялата игра */
const BILL_RULE={cup:3,hero:2,ex:2,min:[1,2,3]};
const BILL_CUPU=[.2,.5,.8], BILL_CUPV=.36, BILL_CUPR=52, BILL_TOKR=27;
/* листът с предмети (assets/bill_items.webp, 4 × 3 клетки по 256: 0 кост, 1 изгоряла кост, 2 свещ, 3 перо, 4 амулет на връв, 5 котешко око, 6 стъкленица,
   7 чаша, 8 тефтер, 9 отворен тефтер, 10 рабош, 11 котка). Ако е null или не се зареди, всичко се рисува с код. Рабошите и опашката са винаги с код. */
const BILL_ATLAS='assets/bill_items.webp';

/* бележките, числата и репликите са в отделен файл и не се зареждат на екран на играч */
if(!IS_PLAYER){ const billDmS=document.createElement('script'); billDmS.src='maps/bill_dm.js?v='+(window.BUILD||'0'); billDmS.onload=()=>{ try{ if(M&&M.id==='bill') buildTraps(); }catch(e){} }; document.head.appendChild(billDmS); }
function billDm(){ return (!IS_PLAYER&&window.BILL_DM)||null; }

/* ---------- Геометрия ---------- */
function billT(u,v){ const t=BILL_GEO.table; return [t[0]+u*(t[2]-t[0]),t[1]+v*(t[3]-t[1])]; }
function billCupXY(c){ return billT(BILL_CUPU[c],BILL_CUPV); }
/* жетоните под чаша лежат на куп пред нея: един — в средата, два — един до друг, три — третият отдолу */
function billSlotXY(c,i,n){ const [x,y]=billCupXY(c), p=(n===1?[[0,14]]:[[-30,0],[30,0],[0,48]])[i]||[0,14]; return [x+p[0],y+104+p[1]]; }
function billPotXY(i){ const col=i%6,row=Math.floor(i/6)%4,lay=Math.floor(i/24); const [x,y]=billT(.5,.65); return [x+(col-2.5)*60,y+row*52-lay*12]; }
/* купчината на къщата: до хълбока на котката, расте нагоре */
function billPileXY(i){ const col=i%3,row=Math.floor(i/3)%2,lay=Math.floor(i/6); const [x,y]=billT(.12,.14); return [x+col*46+row*16+lay*6,y+row*46-lay*9]; }
function billSeatOf(id){ const t=(MS().tokens||[]).find(o=>o.id===id); if(t&&tokShown(t)) return [t.x,t.y]; const i=PCS.findIndex(p=>p.id===id); return (BILL_GEO.seats[i<0?3:i]||BILL_GEO.seats[3]).slice(); }
function billHero(id){ return PCS.find(p=>p.id===id)||null; }
function billStart(i){ const s=BILL_GEO.seats[i%7]; return [s[0]/BILL_W,s[1]/BILL_H]; }

/* ---------- Състояние ---------- */
function billFresh(ms){ if(!ms.bill||typeof ms.bill!=='object') ms.bill={}; const b=ms.bill;
  if(!b.ph) b.ph='idle'; if(b.hand==null) b.hand=0; if(!Array.isArray(b.cups)||b.cups.length!==3) b.cups=[0,1,2].map(()=>({r:null,res:null}));
  if(!Array.isArray(b.tok)) b.tok=[]; if(!Array.isArray(b.sc)||b.sc.length!==2) b.sc=[0,0]; if(b.out===undefined) b.out=null; if(b.n==null) b.n=0;
  if(b.tail==null) b.tail=1; if(b.blood==null) b.blood=0; if(!b.vo) b.vo='c'; if(b.led==null) b.led=0; }
function billSt(){ const ms=S&&S.maps&&S.maps.bill; if(!ms) return null; if(!ms.bill||!ms.bill.cups) billFresh(ms); return ms.bill; }
function billLive(b){ return b.tok.filter(t=>!t.z); }                                   /* жетоните, които още са на масата */
function billUnder(b,c){ return b.tok.filter(t=>!t.z&&t.c===c&&t.h===b.hand); }
function billMin(b){ return b.cr?0:BILL_RULE.min[Math.min(2,Math.max(0,b.hand-1))]; }
/* защо този жетон не може да легне (празен низ = може). Текстът стига и до играч — без числа от механиката. */
function billCheck(b,by,k,c){ if(!b||b.ph!=='play') return 'Сега не се залага.'; if(!(c>=0&&c<3)) return 'Няма такава чаша.'; if(b.cups[c].res!=null) return 'Чашата вече е вдигната.';
  if(!BILL_KIND[k]||(k==='bl'&&!b.blood)) return 'Къщата не приема това.'; if(!billHero(by)) return 'Избери героя си от „Аз съм…“.';
  const u=billUnder(b,c); if(u.length>=BILL_RULE.cup) return 'Под чашата няма място.'; if(u.some(t=>t.k===k)) return 'Под тази чаша вече има такова.';
  if(b.tok.filter(t=>!t.z&&t.by===by&&t.h===b.hand&&t.c>=0).length>=BILL_RULE.hero) return 'Вече имаш две на масата в тази ръка.';
  if(k==='ex'&&b.tok.filter(t=>t.z!=='back'&&t.by===by&&t.k==='ex').length>=BILL_RULE.ex) return 'Повече нощи от теб не се приемат.';
  return ''; }

/* ---------- Шифрованото: трудност, цени, заредена ръка (само екран с ключа на Водещия) ---------- */
let billKeyP=null, billSec=null, billSecSrc=null, billQ=Promise.resolve();
function billKey(){ if(IS_PLAYER) return Promise.resolve(null); if(!billKeyP) billKeyP=(async()=>{ const hex=await dmSeal('kotbar|smetkata'); if(!hex) return null; return crypto.subtle.importKey('raw',new Uint8Array(hex.match(/../g).map(h=>parseInt(h,16))),'AES-GCM',false,['encrypt','decrypt']); })().catch(()=>null); return billKeyP; }
function billB64(u){ let s=''; for(let i=0;i<u.length;i++) s+=String.fromCharCode(u[i]); return btoa(s); }
function billU8(t){ const s=atob(t), u=new Uint8Array(s.length); for(let i=0;i<s.length;i++) u[i]=s.charCodeAt(i); return u; }
async function billSeal(txt){ const k=await billKey(); if(!k) return null; const iv=crypto.getRandomValues(new Uint8Array(12)); const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(txt))); const o=new Uint8Array(12+ct.length); o.set(iv); o.set(ct,12); return billB64(o); }
async function billOpen(t){ const k=await billKey(); if(!k) return null; try{ const u=billU8(t); return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},k,u.slice(12))); }catch(e){ return null; } }
function billSecDef(){ const D=billDm(); const c=D?D.cfg:{price:{},blood:{},loadedHand:0,tier:1}; return {dc:null,tot:[null,null,null],ld:c.loadedHand,pr:Object.assign({},c.price),bl:Object.assign({},c.blood),tier:c.tier,auto:0,al:1,acc:0,hist:[]}; }
function billSecFix(o){ const d=billSecDef(); for(const k in d) if(o[k]===undefined) o[k]=d[k]; if(!Array.isArray(o.tot)) o.tot=[null,null,null]; if(!Array.isArray(o.hist)) o.hist=[]; return o; }
async function billSecGet(){ const b=billSt(); if(!b||!b.sec) return billSecDef(); if(b.sec===billSecSrc&&billSec) return JSON.parse(JSON.stringify(billSec));
  const src=b.sec, t=await billOpen(src); if(t==null) return billSecDef(); try{ const o=billSecFix(JSON.parse(t)); billSec=o; billSecSrc=src; return JSON.parse(JSON.stringify(o)); }catch(e){ return billSecDef(); } }
async function billSecSet(o){ const c=await billSeal(JSON.stringify(o)); if(!c){ toast('Няма ключ на Водещия — нищо не е записано.'); return false; } const b=billSt(); if(!b) return false; b.sec=c; billSec=JSON.parse(JSON.stringify(o)); billSecSrc=c; return true; }
/* разшифрова новодошлото (друг екран на Водещия, презареждане, „Назад“) и прерисува панела */
function billSecSync(){ if(IS_PLAYER) return; const b=billSt(); if(!b) return; if(!b.sec){ if(billSecSrc!==''){ billSecSrc=''; billSec=billDm()?billSecDef():null; if(!billSec) billSecSrc=null; } return; } if(b.sec===billSecSrc) return; const src=b.sec; billSecSrc=src; billSec=null;
  billOpen(src).then(t=>{ if(billSecSrc!==src) return; try{ billSec=t==null?null:billSecFix(JSON.parse(t)); }catch(e){ billSec=null; } if(M&&M.id==='bill') buildTraps(); }); }
/* действията на Водещия се нареждат едно след друго: шифроването не е мигновено */
function billDo(fn){ if(IS_PLAYER) return Promise.resolve(); billQ=billQ.then(async()=>{ if(!billDm()){ toast('Бележките на Водещия още се зареждат.'); return; } await fn(); }).catch(e=>console.warn('bill',e)); return billQ; }
function billUi(){ if(IS_PLAYER) return; if(M&&M.id==='bill') buildTraps(); }
function billPrice(s,t){ if(t.k==='bl') return +(s.bl&&s.bl[t.by])||0; return +(s.pr&&s.pr[t.k])||0; }
function billCap(){ const D=billDm(); return (D&&+D.cfg.cap)||Infinity; }   /* чашата побира толкова; числото е при Водещия */
function billRaw(s,b,c){ return billUnder(b,c).reduce((a,t)=>a+billPrice(s,t),0); }
function billDcEff(s,b,c){ if(!s.dc) return null; return s.dc[c]-Math.min(billCap(),billRaw(s,b,c)); }
function billSay(key,rep){ const D=billDm(), b=billSt(); if(!D||!b) return; const V=D.voices[b.vo]||D.voices.c; let L=V.lines[key]; if(!L) return; if(Array.isArray(L)) L=L[Math.floor(Math.random()*L.length)];
  if(rep) for(const k in rep) L=L.split('{'+k+'}').join(rep[k]); speak(L); }
function billNick(id){ const D=billDm(), b=billSt(), h=billHero(id); if(!h) return ''; return (D&&b&&b.vo==='a'&&D.nick[id])||h.name; }

/* ---------- Действия на Водещия ---------- */
function billDeal(){ if(IS_PLAYER) return; return billDo(async()=>{ let b=billSt(); if(b.ph==='play'||b.out) return; const D=billDm(), s=await billSecGet(); const h=b.hand+1, T=D.cfg.tiers[s.tier]||D.cfg.tiers[1];
    const ld=(s.ld===h); s.dc=[0,1,2].map(()=>T.base+roll('2d10').total+(ld?D.cfg.loaded:0)); s.tot=[null,null,null]; if(!(await billSecSet(s))) return;
    b=billSt(); b.hand=h; b.ph='play'; b.dt=Date.now(); b.cups=[0,1,2].map(()=>({r:null,res:null})); delete b.last; if(s.auto) b.tail=ld?0:1;
    log(`🐾 Ръка ${h}${b.cr?' (на вересия)':''} е раздадена.`); save(true); if(s.al) billSay(ld?'lie':(b.cr?'dealCr':'deal'+Math.min(3,h))); billUi(); }); }
function billSeat(c,id,byPlayer){ if(IS_PLAYER) return; const b=billSt(); if(!b||b.ph!=='play'||!(c>=0&&c<3)||b.cups[c].res!=null) return; id=billHero(id)?id:null; if(byPlayer&&(!id||b.cups[c].r)) return;
  if(id) b.cups.forEach((q,i)=>{ if(i!==c&&q.r===id&&q.res==null) q.r=null; }); b.cups[c].r=id; save(true); billUi(); }
function billStake(by,k,c,byPlayer){ if(IS_PLAYER) return; const b=billSt(); const why=billCheck(b,by,k,c); if(why){ if(!byPlayer) toast(why); return; }
  b.tok.push({id:'t'+(++b.n),by,k,c,h:b.hand}); save(true); billUi();
  billDo(async()=>{ const s=await billSecGet(); if(!s.auto) return; const b2=billSt(), t=b2.tok.find(o=>o.id==='t'+b2.n); if(t&&billPrice(s,t)>=billDm().cfg.dear){ b2.ear={t:Date.now(),c}; save(true); } }); }
function billUnstake(id,byPlayer,who){ if(IS_PLAYER) return; const b=billSt(); const t=b&&b.tok.find(o=>o.id===id); if(!t||t.z) return;
  if(byPlayer&&(t.by!==who||t.c<0||t.h!==b.hand||b.ph!=='play'||b.cups[t.c].res!=null)) return; t.z='back'; t.zt=Date.now(); save(true); billUi(); }
function billPotAdd(by,k){ if(IS_PLAYER) return; const b=billSt(); if(!b||!billHero(by)||!BILL_KIND[k]||b.out) return; b.tok.push({id:'t'+(++b.n),by,k,c:-1,h:b.hand}); save(true); billUi(); }
function billLift(c,mode,val){ if(IS_PLAYER) return; return billDo(async()=>{ let b=billSt(); if(b.ph!=='play'||!(c>=0&&c<3)) return; const s=await billSecGet(); if(!s.dc) return; let res;
    if(mode==='n'){ const v=parseFloat(val); if(!isFinite(v)){ toast('Впиши сбора от хвърлянето или натисни ✓ / ✗.'); return; } res=v>=billDcEff(s,b,c)?1:0; s.tot[c]=v; } else { res=mode==='y'?1:0; if(b.cups[c].res==null) s.tot[c]=null; }
    if(!(await billSecSet(s))) return; b=billSt(); const was=b.cups[c].res; b.cups[c].res=res; if(was==null) log(`🐾 Чаша ${c+1}: ${res?'костта е на групата':'костта е на къщата'}.`); save(true); delete billTotIn[c]; billUi(); }); }
function billSettle(){ if(IS_PLAYER) return; return billDo(async()=>{ let b=billSt(); if(b.ph!=='play'||b.cups.some(q=>q.res==null)) return; const s=await billSecGet(); const n=b.cups.reduce((a,q)=>a+(q.res?1:0),0), w=n>=2?1:0;
    s.hist.push({h:b.hand,dc:s.dc,eff:[0,1,2].map(c=>billDcEff(s,b,c)),tot:s.tot,res:b.cups.map(q=>q.res),ld:s.ld===b.hand?1:0}); if(!(await billSecSet(s))) return;
    b=billSt(); b.sc[w?0:1]++; b.tok.forEach(t=>{ if(!t.z&&t.c>=0) t.c=-1; }); b.ph='idle'; b.last={h:b.hand,n,w}; if(s.auto) b.tail=1;
    log(`🐾 Ръка ${b.hand}: ${n} от 3 кости за групата — ръката е на ${w?'групата':'къщата'}.`,w?'good':'warn'); save(true); if(s.al) billSay(n===3?'clean':n===0?'debt':w?'handParty':'handHouse'); billUi(); }); }
function billEnd(out){ if(IS_PLAYER) return; return billDo(()=>billEndRun(out)); }
/* самият край — вика се само отвътре на опашката (billDo); никога не нарежда ново действие в нея */
async function billEndRun(out){ let b=billSt(); if(b.out) return; const s=await billSecGet(); const live=billLive(b); let keep=null;
    if(out==='win'&&b.sc[0]<3){ live.forEach(t=>{ const p=billPrice(s,t); if(!keep||p>=keep.p) keep={p,id:t.id}; }); }
    const now=Date.now(); live.forEach(t=>{ t.z=(out==='loss'||(keep&&keep.id===t.id))?'house':'back'; t.zt=now; }); b.out=out; b.ph='end'; b.led=out==='loss'?0:1; b.tail=1;
    b.cups.forEach(q=>{ if(q.res==null) q.res=out==='loss'?0:1; });
    log(out==='win'?'🏆 Сметката е платена: групата печели.':out==='caught'?'🎯 Къщата е хваната в лъжа.':'💀 Къщата прибира масата.',out==='loss'?'warn':'good'); save(true); billSay(out); billUi(); }
/* обвинението: ако ръката на масата е заредената — хванат е; иначе е клевета */
function billAccuse(){ if(IS_PLAYER) return; return billDo(async()=>{ const b=billSt(); if(b.out) return; const s=await billSecGet(); if(b.ph==='play'&&s.ld===b.hand){ await billEndRun('caught'); return; } await billFalseRun(s); }); }
async function billFalseRun(s){ s.acc=(s.acc||0)+1; if(!(await billSecSet(s))) return; log('⚖ Клевета срещу къщата — плаща се.','warn'); save(true); billSay('false'); billUi(); }
function billFalse(){ if(IS_PLAYER) return; return billDo(async()=>{ const b=billSt(); if(b.out) return; await billFalseRun(await billSecGet()); }); }
function billCredit(){ if(IS_PLAYER) return; return billDo(async()=>{ const b=billSt(); if(b.out!=='loss'||b.cr) return; b.tok.forEach(t=>{ if(t.z==='house'){ delete t.z; delete t.zt; } }); b.out=null; b.ph='idle'; b.cr=1; log('🐾 Една ръка на вересия.'); save(true); billSay('credit'); billUi(); }); }
function billTail(){ if(IS_PLAYER) return; const b=billSt(); b.tail=b.tail?0:1; save(true); billUi(); }
function billEar(c){ if(IS_PLAYER) return; const b=billSt(); b.ear={t:Date.now(),c:(c>=0&&c<3)?c:1}; save(true); billUi(); }
function billLine(key){ if(IS_PLAYER) return; billSay(key); }
function billVoice(v){ if(IS_PLAYER) return; const D=billDm(), b=billSt(); if(!D||!D.voices[v]) return; b.vo=v; save(true); billUi(); }
function billBlood(){ if(IS_PLAYER) return; const b=billSt(); b.blood=b.blood?0:1; save(true); if(b.blood) billSay('blood'); billUi(); }
function billCfg(k,v,id){ if(IS_PLAYER) return; return billDo(async()=>{ const s=await billSecGet(); const n=Math.max(0,Math.min(9,Math.round(+v)||0));
    if(k==='pr'&&BILL_KIND[id]) s.pr[id]=n; else if(k==='bl'&&billHero(id)) s.bl[id]=n; else if(k==='tier') s.tier=Math.max(0,Math.min(2,n)); else if(k==='ld') s.ld=Math.max(0,Math.min(4,n)); else if(k==='auto') s.auto=s.auto?0:1; else if(k==='al') s.al=s.al?0:1; else return;
    if(!(await billSecSet(s))) return; save(true); billUi(); }); }
function billResetAsk(){ if(IS_PLAYER) return; askConfirm({icon:'↺',title:'Започваш „Сметката“ отначало?',text:'Масата се изчиства. Цените, трудността и гласът се пазят.',yes:'Отначало',onYes:billReset}); }
function billReset(){ if(IS_PLAYER) return; return billDo(async()=>{ const s=await billSecGet(); s.dc=null; s.tot=[null,null,null]; s.hist=[]; s.acc=0; if(!(await billSecSet(s))) return; const b=billSt(), keep={sec:b.sec,vo:b.vo,blood:b.blood};
    for(const k in b) delete b[k]; Object.assign(b,keep); billFresh(S.maps.bill); const ms=S.maps.bill; ms.tokens.filter(t=>t.type==='pc').forEach(t=>{ const i=PCS.findIndex(p=>p.id===t.id); if(i>=0){ t.x=BILL_GEO.seats[i][0]; t.y=BILL_GEO.seats[i][1]; delete t.walk; } });
    S.voice=null; hideVoice(); log('↺ „Сметката“ започва отначало.'); save(true); billUi(); }); }

/* ---------- Действия от екрана на играч ---------- */
let billPickC=-1;
function billCss(){ if(document.getElementById('billCss')) return; const st=document.createElement('style'); st.id='billCss';
  st.textContent='#billPick{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:60;display:none;background:rgba(16,18,24,.94);border:1px solid rgba(214,204,182,.35);border-radius:14px;padding:10px 12px;max-width:94vw;box-shadow:0 10px 30px rgba(0,0,0,.5)}'+
    '#billPick.show{display:block}#billPick .bp-row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}#billPick button{background:rgba(40,44,54,.9);border:1px solid rgba(214,204,182,.3);color:#efe9da;border-radius:10px;padding:9px 12px;font-size:14px;font-weight:600;display:flex;flex-direction:column;align-items:center;gap:3px;min-width:64px}'+
    '#billPick button i{font-style:normal;font-size:22px;line-height:1}#billPick button[disabled]{opacity:.32}#billPick button.bp-x{min-width:0;align-self:stretch;justify-content:center;color:#b9b2a2}'+
    '#billCard select{width:auto;max-width:11.5em;display:inline-block}#billCard .row select{flex:0 1 auto}';
  document.head.appendChild(st); }
function billPickClose(){ billPickC=-1; const el=document.getElementById('billPick'); if(el) el.classList.remove('show'); }
function billPickOpen(c){ const b=billSt(); if(!b||b.ph!=='play'||b.cups[c].res!=null) return; if(typeof MEID!=='string'||!billHero(MEID)){ toast('Избери героя си от „Аз съм…“.'); return; }
  billCss(); let el=document.getElementById('billPick'); if(!el){ el=document.createElement('div'); el.id='billPick'; document.body.appendChild(el); } billPickC=c;
  let h='<div class="bp-row">'; if(!b.cups[c].r&&!b.cups.some(q=>q.r===MEID&&q.res==null)) h+=`<button id="billPkSeat" onclick="billPickDo('seat')"><i>✋</i>Вдигам аз</button>`;
  BILL_KEYS.forEach(k=>{ if(k==='bl'&&!b.blood) return; h+=`<button id="billPk_${k}" ${billCheck(b,MEID,k,c)?'disabled':''} onclick="billPickDo('${k}')"><i>${BILL_KIND[k].i}</i>${BILL_KIND[k].n}</button>`; });
  h+=`<button class="bp-x" onclick="billPickClose()">✕</button></div>`; el.innerHTML=h; el.classList.add('show'); }
function billPickDo(what){ const c=billPickC; billPickClose(); if(c<0) return; const b=billSt(); if(what==='seat'){ playerAsk('bseat',{c}); return; } const why=billCheck(b,MEID,what,c); if(why){ toast(why); return; } playerAsk('bstake',{c,kk:what}); }
function billCupAt(x,y){ for(let c=0;c<3;c++){ const [cx,cy]=billCupXY(c); if(Math.hypot(x-cx,y-cy)<BILL_CUPR*1.25) return c; if(Math.abs(x-cx)<68&&y>cy&&y-cy<190) return c; } return -1; }
function billTokAt(x,y){ const b=billSt(); if(!b) return null; const L=billLive(b).filter(t=>t.c>=0&&t.h===b.hand); for(let i=L.length-1;i>=0;i--){ const p=billAn.tok[L[i].id]; if(p&&Math.hypot(x-p.x,y-p.y)<BILL_TOKR*1.15) return L[i]; } return null; }

/* ---------- Рисуване ---------- */
let billAn={tok:{},cup:[null,null,null],first:true,dt:0,dealT:-1e9,earT:-1e9,earC:1,earSeen:0};
let billAtlasImg=null;
function billAtlasGet(){ if(!BILL_ATLAS) return null; if(!billAtlasImg){ billAtlasImg=new Image(); billAtlasImg.src=BILL_ATLAS; } return billAtlasImg.complete&&billAtlasImg.naturalWidth?billAtlasImg:null; }
function billCell(i,x,y,s,rot){ const at=billAtlasGet(); if(!at) return false; ctx.save(); ctx.translate(x,y); if(rot) ctx.rotate(rot); ctx.drawImage(at,(i%4)*256,Math.floor(i/4)*256,256,256,-s/2,-s/2,s,s); ctx.restore(); return true; }
function billEase(k){ k=Math.max(0,Math.min(1,k)); return 1-Math.pow(1-k,3); }
function billTokArt0(x,y,r,k,col,a){ ctx.save(); ctx.globalAlpha*=a==null?1:a; ctx.translate(x,y);
  ctx.beginPath(); ctx.ellipse(3,5,r*1.02,r*.98,0,0,7); ctx.fillStyle='rgba(0,0,0,.4)'; ctx.fill();
  ctx.beginPath(); ctx.arc(0,0,r,0,7); ctx.fillStyle='rgba(28,27,30,.9)'; ctx.fill(); ctx.lineWidth=4.5; ctx.strokeStyle=col||'#c9c2b0'; ctx.stroke();
  const cell={hd:0,sp:2,ex:3,it:4,lk:5,bl:6}[k];
  if(!billAtlasGet()){ const s=r/27; ctx.scale(s,s);
    if(k==='hd'){ ctx.fillStyle='#e9e0c8'; ctx.beginPath(); ctx.roundRect(-13,-9,26,18,7); ctx.fill(); ctx.fillStyle='#bfb394'; ctx.beginPath(); ctx.ellipse(-6,0,3.2,5.5,0,0,7); ctx.ellipse(6,0,3.2,5.5,0,0,7); ctx.fill(); ctx.strokeStyle='rgba(90,78,52,.7)'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(0,-9); ctx.lineTo(0,9); ctx.stroke(); }
    else if(k==='sp'){ ctx.fillStyle='#efe4c2'; ctx.beginPath(); ctx.arc(0,0,13,0,7); ctx.fill(); ctx.fillStyle='#d9c89a'; ctx.beginPath(); ctx.arc(0,0,8,0,7); ctx.fill(); const f=1+.12*Math.sin(performance.now()/130+x); ctx.fillStyle='#ffb347'; ctx.beginPath(); ctx.ellipse(0,-1,3.6*f,5.4*f,0,0,7); ctx.fill(); ctx.fillStyle='#fff3c4'; ctx.beginPath(); ctx.ellipse(0,0,1.7,2.6,0,0,7); ctx.fill(); }
    else if(k==='ex'){ ctx.rotate(-.7); ctx.fillStyle='#0d0d12'; ctx.beginPath(); ctx.ellipse(0,0,6.5,16,0,0,7); ctx.fill(); ctx.strokeStyle='#5a5a6c'; ctx.lineWidth=1.3; ctx.beginPath(); ctx.moveTo(0,-15); ctx.lineTo(0,19); ctx.stroke(); ctx.strokeStyle='rgba(120,120,150,.5)'; ctx.lineWidth=.9; for(let i=-10;i<=10;i+=5){ ctx.beginPath(); ctx.moveTo(0,i); ctx.lineTo(5,i-4); ctx.moveTo(0,i); ctx.lineTo(-5,i-4); ctx.stroke(); } }
    else if(k==='it'){ ctx.strokeStyle='#b5352c'; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(0,-1,10.5,0,7); ctx.stroke(); ctx.fillStyle='#8a5a34'; ctx.beginPath(); ctx.roundRect(-5,4,10,11,3); ctx.fill(); ctx.fillStyle='#d9b98a'; ctx.beginPath(); ctx.arc(0,9.5,2,0,7); ctx.fill(); }
    else if(k==='lk'){ ctx.fillStyle='#3f9a55'; ctx.beginPath(); ctx.ellipse(0,0,13,10,0,0,7); ctx.fill(); ctx.fillStyle='#9be3a4'; ctx.beginPath(); ctx.ellipse(0,0,2.2,8.5,0,0,7); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(-5,-4,3,1.6,-.5,0,7); ctx.fill(); }
    else { ctx.rotate(.5); ctx.fillStyle='rgba(200,226,232,.55)'; ctx.beginPath(); ctx.roundRect(-6,-9,12,22,5); ctx.fill(); ctx.strokeStyle='rgba(235,248,250,.8)'; ctx.lineWidth=1.2; ctx.stroke(); ctx.fillStyle='#a8845a'; ctx.beginPath(); ctx.roundRect(-4,-15,8,7,2); ctx.fill(); ctx.fillStyle='rgba(240,250,252,.9)'; ctx.beginPath(); ctx.ellipse(0,7,3.2,4.2,0,0,7); ctx.fill(); }
  } else billCell(cell,0,0,r*1.7,0);
  ctx.restore(); }
function billBoneArt0(x,y,ok,a){ ctx.save(); ctx.globalAlpha*=a; ctx.translate(x,y); if(ok){ const g=ctx.createRadialGradient(0,0,4,0,0,64); g.addColorStop(0,'rgba(255,238,190,.5)'); g.addColorStop(1,'rgba(255,238,190,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,64,0,7); ctx.fill(); }
  if(!billCell(ok?0:1,0,0,74,.3)){ ctx.rotate(.3); ctx.fillStyle='rgba(0,0,0,.35)'; ctx.beginPath(); ctx.roundRect(-21,-12,46,30,11); ctx.fill(); ctx.fillStyle=ok?'#efe6cc':'#2a2522'; ctx.beginPath(); ctx.roundRect(-24,-16,48,32,12); ctx.fill(); ctx.fillStyle=ok?'#c6b996':'#15110f'; ctx.beginPath(); ctx.ellipse(-11,0,5.5,9.5,0,0,7); ctx.ellipse(11,0,5.5,9.5,0,0,7); ctx.fill(); ctx.strokeStyle=ok?'rgba(96,82,54,.7)':'rgba(120,70,40,.55)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(0,-16); ctx.lineTo(0,16); ctx.stroke(); }
  ctx.restore(); }
function billCupArt0(x,y,lift,drop){ const ox=lift*68, oy=-lift*50, sc=1+drop*.5; ctx.save(); ctx.translate(x+ox,y+oy); ctx.globalAlpha*=1-drop*.35;
  ctx.beginPath(); ctx.ellipse(6+lift*10,9+lift*14,BILL_CUPR*1.02,BILL_CUPR*(1-lift*.2),0,0,7); ctx.fillStyle=`rgba(0,0,0,${.45-lift*.2})`; ctx.fill(); ctx.scale(sc,sc*(1-lift*.18)); ctx.rotate(lift*.35);
  if(!billCell(7,0,0,BILL_CUPR*2.25,0)){ const g=ctx.createRadialGradient(-14,-16,6,0,0,BILL_CUPR); g.addColorStop(0,'#7a6248'); g.addColorStop(.55,'#3d2e22'); g.addColorStop(1,'#1b1410'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,BILL_CUPR,0,7); ctx.fill();
    ctx.lineWidth=3; ctx.strokeStyle='rgba(214,190,150,.45)'; ctx.stroke(); ctx.beginPath(); ctx.arc(0,0,BILL_CUPR*.58,0,7); ctx.strokeStyle='rgba(214,190,150,.28)'; ctx.lineWidth=2.5; ctx.stroke(); ctx.beginPath(); ctx.arc(-17,-19,9,0,7); ctx.fillStyle='rgba(255,240,210,.16)'; ctx.fill(); }
  ctx.restore(); }
/* знакът пред всяка чаша, вдълбан в масата: око, уста, гръбнак */
function billSignArt0(x,y,i){ ctx.save(); ctx.translate(x,y); ctx.strokeStyle='rgba(214,204,182,.34)'; ctx.fillStyle='rgba(214,204,182,.34)'; ctx.lineWidth=3; ctx.lineCap='round';
  if(i===0){ ctx.beginPath(); ctx.moveTo(-20,0); ctx.quadraticCurveTo(0,-15,20,0); ctx.quadraticCurveTo(0,15,-20,0); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0,0,3,7,0,0,7); ctx.fill(); }
  else if(i===1){ ctx.beginPath(); ctx.moveTo(-19,-3); ctx.quadraticCurveTo(0,12,19,-3); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-19,-3); ctx.quadraticCurveTo(-9,-9,0,-4); ctx.quadraticCurveTo(9,-9,19,-3); ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(0,-13); ctx.lineTo(0,13); ctx.stroke(); for(let j=-9;j<=9;j+=6){ ctx.beginPath(); ctx.moveTo(-10,j-2); ctx.lineTo(0,j); ctx.lineTo(10,j-2); ctx.stroke(); } }
  ctx.restore(); }
function billTallyArt0(x,y,len,n){ ctx.save(); ctx.translate(x,y); ctx.fillStyle='rgba(0,0,0,.4)'; ctx.beginPath(); ctx.roundRect(-len/2+4,-8,len,26,7); ctx.fill();
  /* рабошът е винаги нарисуван с код: гладка пръчка, за да се четат резките на резултата (този от листа с предмети вече е целият в резки) */
  { const g=ctx.createLinearGradient(0,-13,0,13); g.addColorStop(0,'#a9814f'); g.addColorStop(1,'#6e4f2c'); ctx.fillStyle=g; ctx.beginPath(); ctx.roundRect(-len/2,-13,len,26,7); ctx.fill(); ctx.strokeStyle='rgba(40,26,12,.5)'; ctx.lineWidth=1.5; for(let i=-len/2+18;i<len/2-10;i+=37){ ctx.beginPath(); ctx.moveTo(i,-3); ctx.lineTo(i+20,-1); ctx.stroke(); } }
  for(let i=0;i<n;i++){ const px=-len/2+34+i*30; ctx.fillStyle='#1d1209'; ctx.beginPath(); ctx.moveTo(px-7,-14); ctx.lineTo(px+7,-14); ctx.lineTo(px,3); ctx.closePath(); ctx.fill(); ctx.strokeStyle='rgba(240,214,170,.5)'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(px+7,-14); ctx.lineTo(px,3); ctx.stroke(); }
  ctx.restore(); }
function billLedgerArt(x,y,rot){ ctx.save(); ctx.translate(x,y); ctx.rotate(rot); if(!billCell(8,0,0,150,0)){ ctx.fillStyle='rgba(0,0,0,.42)'; ctx.beginPath(); ctx.roundRect(-44,-56,98,124,8); ctx.fill(); ctx.fillStyle='#e6dcc2'; ctx.beginPath(); ctx.roundRect(-46,-60,96,120,6); ctx.fill();
    const g=ctx.createLinearGradient(-50,0,50,0); g.addColorStop(0,'#3a241a'); g.addColorStop(.5,'#5a3826'); g.addColorStop(1,'#33201a'); ctx.fillStyle=g; ctx.beginPath(); ctx.roundRect(-50,-62,96,120,7); ctx.fill(); ctx.fillStyle='#24150f'; ctx.fillRect(-50,-62,13,120);
    ctx.fillStyle='rgba(20,12,8,.55)'; ctx.beginPath(); ctx.ellipse(2,8,13,11,0,0,7); ctx.fill(); [[-13,-9],[-4,-16],[8,-16],[17,-9]].forEach(p=>{ ctx.beginPath(); ctx.ellipse(p[0]+2,p[1]+4,5,6,0,0,7); ctx.fill(); });
    ctx.fillStyle='#e3d9bf'; ctx.beginPath(); ctx.roundRect(40,-10,14,22,4); ctx.fill(); }
  ctx.restore(); }
function billCatArt0(x,y,now,b,sc){ const A=billAn; const br=1+.014*Math.sin(now/950); ctx.save(); ctx.translate(x,y); ctx.scale(sc||1,sc||1);
  const gl=ctx.createRadialGradient(0,10,20,0,10,170); gl.addColorStop(0,'rgba(150,228,214,.20)'); gl.addColorStop(1,'rgba(150,228,214,0)'); ctx.fillStyle=gl; ctx.beginPath(); ctx.arc(0,10,170,0,7); ctx.fill();
  ctx.globalAlpha*=.94;
  /* опашката: мърда бавно; когато е „замръзнала“, лежи права и неподвижна */
  const sw=b.tail===0?0:Math.sin(now/620)*.9+Math.sin(now/1730)*.35; ctx.lineCap='round';
  const tp=[[30,-50],[104,-78+sw*22],[150,-18+sw*46],[112+sw*16,52+sw*34]];
  ctx.strokeStyle='rgba(0,0,0,.35)'; ctx.lineWidth=24; ctx.beginPath(); ctx.moveTo(tp[0][0]+4,tp[0][1]+7); ctx.bezierCurveTo(tp[1][0]+4,tp[1][1]+7,tp[2][0]+4,tp[2][1]+7,tp[3][0]+4,tp[3][1]+7); ctx.stroke();
  const at=billAtlasGet();
  ctx.strokeStyle=at?'#4d453d':'#33353c'; ctx.lineWidth=21; ctx.beginPath(); ctx.moveTo(tp[0][0],tp[0][1]); ctx.bezierCurveTo(tp[1][0],tp[1][1],tp[2][0],tp[2][1],tp[3][0],tp[3][1]); ctx.stroke();
  ctx.strokeStyle=at?'#2d2823':'#4b4e58'; ctx.lineWidth=9; ctx.setLineDash([14,16]); ctx.beginPath(); ctx.moveTo(tp[0][0],tp[0][1]); ctx.bezierCurveTo(tp[1][0],tp[1][1],tp[2][0],tp[2][1],tp[3][0],tp[3][1]); ctx.stroke(); ctx.setLineDash([]);
  /* с картинката от листа: тялото е нарисувано; издайникът „уши“ е извръщане на цялата котка с глава към чашата */
  if(at){ const ek=Math.max(0,1-(now-A.earT)/2600), ep=ek>0?Math.sin(Math.min(1,(1-ek)*5)*Math.PI/2)*Math.min(1,ek*4):0; const [cx,cy]=billCupXY(A.earC);
    ctx.save(); ctx.rotate(-Math.atan2(cx-x,cy-y)*ep*.85); ctx.scale(br,br); ctx.fillStyle='rgba(0,0,0,.36)'; ctx.beginPath(); ctx.ellipse(7,12,64,94,0,0,7); ctx.fill(); billCell(11,0,6,206,0); ctx.restore(); ctx.restore(); return; }
  ctx.save(); ctx.scale(br,br);
  ctx.fillStyle='rgba(0,0,0,.38)'; ctx.beginPath(); ctx.ellipse(6,2,68,82,0,0,7); ctx.fill();
  const g=ctx.createRadialGradient(-14,-24,10,0,-6,86); g.addColorStop(0,'#5a5d68'); g.addColorStop(.6,'#3d4048'); g.addColorStop(1,'#26282e'); ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(0,-8,64,78,0,0,7); ctx.fill();
  ctx.strokeStyle='rgba(20,21,26,.55)'; ctx.lineWidth=7; for(let i=0;i<5;i++){ const yy=-58+i*23, w=44+12*Math.sin((i+.6)*.75); ctx.beginPath(); ctx.moveTo(-w,yy+6); ctx.quadraticCurveTo(0,yy-9,w,yy+6); ctx.stroke(); }
  ctx.fillStyle='#34363d'; ctx.beginPath(); ctx.ellipse(-22,62,13,10,0,0,7); ctx.ellipse(22,62,13,10,0,0,7); ctx.fill();
  ctx.restore();
  /* главата и ушите; при „уши“ се обръщат към чашата */
  const ek=Math.max(0,1-(now-A.earT)/2600), ep=ek>0?Math.sin(Math.min(1,(1-ek)*5)*Math.PI/2)*Math.min(1,ek*4):0; const [cx,cy]=billCupXY(A.earC); const dir=Math.atan2(cy-(y+52),cx-x), ex=Math.cos(dir)*12*ep, ey=Math.sin(dir)*10*ep;
  ctx.fillStyle='rgba(0,0,0,.34)'; ctx.beginPath(); ctx.arc(5,58,41,0,7); ctx.fill();
  [[-1],[1]].forEach(([sd])=>{ ctx.fillStyle='#2d2f36'; ctx.beginPath(); ctx.moveTo(sd*14,30); ctx.lineTo(sd*45+ex,22+ey-ep*6); ctx.lineTo(sd*38,56); ctx.closePath(); ctx.fill(); ctx.fillStyle='#7a5f5a'; ctx.beginPath(); ctx.moveTo(sd*21,35); ctx.lineTo(sd*40+ex*.8,28+ey*.8-ep*5); ctx.lineTo(sd*35,49); ctx.closePath(); ctx.fill(); });
  const hg=ctx.createRadialGradient(-8,44,6,0,52,42); hg.addColorStop(0,'#60636e'); hg.addColorStop(1,'#35373e'); ctx.fillStyle=hg; ctx.beginPath(); ctx.arc(0,52,39,0,7); ctx.fill();
  ctx.strokeStyle='rgba(20,21,26,.6)'; ctx.lineWidth=4.5; [[-11,0],[0,0],[11,0]].forEach(p=>{ ctx.beginPath(); ctx.moveTo(p[0],26); ctx.lineTo(p[0]*1.25,44); ctx.stroke(); });
  ctx.fillStyle='#8f929c'; ctx.beginPath(); ctx.ellipse(0,82,13,9,0,0,7); ctx.fill(); ctx.fillStyle='#2a1f20'; ctx.beginPath(); ctx.ellipse(0,88,4,3,0,0,7); ctx.fill();
  ctx.strokeStyle='rgba(235,235,240,.5)'; ctx.lineWidth=1.3; [-1,1].forEach(sd=>{ for(let i=0;i<3;i++){ ctx.beginPath(); ctx.moveTo(sd*10,84); ctx.lineTo(sd*(46+i*3),74+i*9); ctx.stroke(); } });
  ctx.restore(); }
function billChipArt0(x,y,h){ ctx.save(); ctx.translate(x,y); ctx.beginPath(); ctx.arc(2,3,25,0,7); ctx.fillStyle='rgba(0,0,0,.4)'; ctx.fill(); ctx.beginPath(); ctx.arc(0,0,24,0,7); ctx.fillStyle=h.color; ctx.fill(); ctx.lineWidth=3; ctx.strokeStyle='rgba(16,14,12,.85)'; ctx.stroke();
  ctx.fillStyle='#14110c'; ctx.font='700 21px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(h.ini,0,1); ctx.restore(); }

/* ---------- листовете: новият вид на „Сметката“ ----------
   Всичко живо по масата се рисува от листове: свои (assets/bill_fx_*.webp), копия на общите fx_* на Броренторм и листа с предмети
   (assets/bill_items.webp). Ядрото не дава общите листове на храмовете (fxS връща null), затова тук има свое зареждане; рисува се
   с fxR/fxC на ядрото. Докато някой лист го няма, неговият ефект се рисува по стария начин (функциите с 0 накрая) и минава на
   новия вид в кадъра, в който листът дойде. Тук няма правила, само вид: нищо не се пази в общото състояние и нищо не се праща.
   Листовете ги прави assets/src/fx_bill/bill_fx_make.py; този файл се вгражда в maps/bill.js от bill_fx_build.py. */
const BILL_FXN={set:[3,2],tail:[1,1],tally:[1,7]}, BILL_FXC={flame:[9,4],puff:[3,3],ring:[2,2]}, BILL_FXS={};
/* четирите каменни мангала в ъглите на стаята (в пиксели на света, измерени по жарта в картинката) */
const BILL_FIRE=[[266,420],[1365,416],[237,2060],[1394,2065]];
let billFxQ=0, billFxAllIn=0, billBakeC={}, billDarkS=null; const billFxL=[];
function billSh(n){ const e=BILL_FXS[n]; return e&&e.ok?e:null; }
function billFxAll(){ return Object.keys(BILL_FXN).concat(Object.keys(BILL_FXC)); }
function billFxReady(){ return billFxAll().every(billSh); }
function billFxOk(){ for(let i=0;i<arguments.length;i++) if(!billSh(arguments[i])) return false; return true; }
/* първо идва подложката, после листовете, по два наведнъж. Прекъснато теглене се пробва пак до пет пъти, без да бави следващия лист. */
function billFxLoad(){ if(billFxAllIn) return; const b=getImg('bill'); if(!b.complete||!b.naturalWidth) return; const all=billFxAll(); for(let n;billFxQ<2&&(n=all.find(n=>!BILL_FXS[n]));) billFxGet(n); if(all.every(n=>BILL_FXS[n])) billFxAllIn=1; }
function billFxGet(n){ const d=BILL_FXN[n]||BILL_FXC[n], e=BILL_FXS[n]={ok:0,n:0,c:d[0],r:d[1],m:[],t:{}}, i=new Image(), src='assets/'+(BILL_FXN[n]?'bill_fx_':'fx_')+n+'.webp'; let run=1; billFxQ++; const next=()=>{ if(run){ run=0; billFxQ--; billFxLoad(); } };
  /* пази се като платно: от <img> всяко рисуване е няколко пъти по-скъпо. Щом дойде лист, изпеченото се прави наново. */
  const done=()=>{ if(i.naturalWidth){ const c=document.createElement('canvas'); c.width=i.naturalWidth; c.height=i.naturalHeight; c.getContext('2d').drawImage(i,0,0); e.im=c; e.w=c.width/d[0]; e.h=c.height/d[1]; e.ok=1; billBakeC={}; } next(); };
  i.onload=()=>{ if(i.decode) i.decode().then(done,done); else done(); }; i.onerror=()=>{ next(); if(++e.n<5) setTimeout(()=>{ i.src=src+'?'+e.n; },1500*e.n); }; i.src=src; }
function billFxReset(){ billBakeC={}; billFxL.length=0; }
function billCv(w,h){ const c=document.createElement('canvas'); c.width=Math.max(1,Math.ceil(w)); c.height=Math.max(1,Math.ceil(h)); return c; }
/* оцветено копие на сив лист (дим, прах, пръстен): умножен по цвета */
function billTint(n,col){ const e=billSh(n); if(!e) return null; let q=e.t[col]; if(!q){ const c=billCv(e.im.width,e.im.height), g=c.getContext('2d'); g.drawImage(e.im,0,0); g.globalCompositeOperation='multiply'; g.fillStyle=`rgb(${col})`; g.fillRect(0,0,c.width,c.height); g.globalCompositeOperation='destination-in'; g.drawImage(e.im,0,0); q=e.t[col]={ok:1,im:c,w:e.w,h:e.h,c:e.c,m:[]}; } return q; }
/* мека сянка под предмет */
function billDark(){ return billDarkS||(billDarkS=mkSprite(96,radial([[0,'rgba(6,6,8,.9)'],[.55,'rgba(6,6,8,.5)'],[1,'rgba(6,6,8,0)']]))); }
/* клетка от лист, боядисана в цвета на героя (връвта на жетона, камъчето на вдигащия); light я избелва преди боята */
function billDye(e,i,col,light){ const c=billCv(e.w,e.h), g=c.getContext('2d'), sx=(i%e.c)*e.w, sy=Math.floor(i/e.c)*e.h; g.drawImage(e.im,sx,sy,e.w,e.h,0,0,e.w,e.h);
  if(light){ g.globalCompositeOperation='screen'; g.fillStyle=`rgba(255,255,255,${light})`; g.fillRect(0,0,e.w,e.h); }
  g.globalCompositeOperation='multiply'; g.fillStyle=col; g.fillRect(0,0,e.w,e.h); g.globalCompositeOperation='destination-in'; g.drawImage(e.im,sx,sy,e.w,e.h,0,0,e.w,e.h); return c; }
/* жив пламък: два съседни кадъра се преливат; трепти като огньовете в другите нива. Вика се в „lighter“.
   st — без полюшване: без видеокарта наклонената рисунка е скъпа, затова огньовете, които горят през цялото време, стоят прави. */
function billFlame(e,x,y,h,i,al,now,st){ const t=now/82+i*7.3, f=Math.floor(t), u=t-f, fl=flickF(i,now*1.2), hh=h*(1.08*fl-.08), w=h*.76*(1.35-.35*fl), ax=st?0:.09*Math.sin(now/900+i*2)+.05*Math.sin(now/370+i*3); ctx.transform(i%2?-1:1,0,ax,1,x,y); ctx.globalAlpha=al*(1-u); fxC(e,f%36,-w/2,-hh*.917,w,hh); ctx.globalAlpha=al*u; fxC(e,(f+1)%36,-w/2,-hh*.917,w,hh); ctx.globalAlpha=1; const s=i%2?-1:1; ctx.transform(s,0,-ax*s,1,-x*s+ax*s*y,-y); }

/* --- мангалите в ъглите: жив огън върху нарисуваната жар --- */
function billFires(now){ const F=billSh('flame'); if(!F) return; ctx.save(); ctx.globalCompositeOperation='lighter'; BILL_FIRE.forEach(([x,y],i)=>{ if(fxOff(x,y,170)) return; billFlame(F,x,y+18,86,i+3,.9,now,1); }); ctx.restore(); }

/* --- жетонът: плочка от тъмен камък, вързана с връв в цвета на героя, с болката върху нея. Изпича се веднъж за вид и цвят. --- */
function billTokSpr(k,col){ const at=billAtlasGet(), E=billSh('set'); if(!at||!E) return null; const key='t'+k+col; let c=billBakeC[key]; if(c) return c;
  const n=160, q=n/80; c=billBakeC[key]=billCv(n,n); const g=c.getContext('2d'); g.setTransform(q,0,0,q,n/2,n/2); g.imageSmoothingQuality='high';
  g.globalAlpha=.8; g.drawImage(billDark(),-33,-29,72,72); g.globalAlpha=1;
  g.drawImage(E.im,0,E.h,E.w,E.h,-30,-30,60,60);
  g.drawImage(billDye(E,4,col),-34,-34,68,68);
  const cell={hd:0,sp:2,ex:3,it:4,lk:5,bl:6}[k]; g.drawImage(at,(cell%4)*256,Math.floor(cell/4)*256,256,256,-21,-21,42,42); return c; }
function billTokArt(x,y,r,k,col,a,now,i){ const sp=billTokSpr(k,col||'#c9c2b0'); if(!sp) return billTokArt0(x,y,r,k,col,a); const s=r/27*80, g0=ctx.globalAlpha, al=a==null?1:a; ctx.globalAlpha=g0*al; ctx.drawImage(sp,x-s/2,y-s/2,s,s);
  /* свещта гори */
  if(k==='sp'&&al>.5&&now!=null){ const F=billSh('flame'); if(F){ ctx.save(); ctx.globalCompositeOperation='lighter'; billFlame(F,x+r*.02,y-r*.02,r*.62,(i||0)+1,g0*al*.85,now,1); ctx.restore(); } }
  ctx.globalAlpha=g0; }

/* --- пулът на този, който вдига: речно камъче в цвета му, с инициалите --- */
function billChipSpr(h){ const E=billSh('set'); if(!E) return null; const key='c'+h.id+h.color+h.ini; let c=billBakeC[key]; if(c) return c; const n=128, q=n/64; c=billBakeC[key]=billCv(n,n); const g=c.getContext('2d'); g.setTransform(q,0,0,q,n/2,n/2); g.imageSmoothingQuality='high';
  g.globalAlpha=.8; g.drawImage(billDark(),-27,-22,60,60); g.globalAlpha=1; g.drawImage(billDye(E,5,h.color,.55),-29,-29,58,58);
  g.font='700 20px system-ui,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.lineWidth=3; g.strokeStyle='rgba(255,248,232,.5)'; g.strokeText(h.ini,0,1); g.fillStyle='#14110c'; g.fillText(h.ini,0,1); return c; }
function billChipArt(x,y,h){ const sp=billChipSpr(h); if(!sp) return billChipArt0(x,y,h); ctx.drawImage(sp,x-32,y-32,64,64); }

/* --- знаците пред чашите: костени вложки в масата (око, уста, гръбнак) --- */
function billSignArt(x,y,i){ const E=billSh('set'); if(!E) return billSignArt0(x,y,i); const s=i===2?58:66; fxR(E,i,x,y,s,s,0,.95*ctx.globalAlpha); }

/* --- рабошът: нарисувана пръчка с толкова резки, колкото са ръцете --- */
function billTallyArt(x,y,len,n){ const E=billSh('tally'); if(!E) return billTallyArt0(x,y,len,n); const h=len*E.h/E.w*1.3, g0=ctx.globalAlpha; ctx.globalAlpha=g0*.5; ctx.drawImage(billDark(),x-len/2-2,y-h*.5+4,len+12,h*1.25); ctx.globalAlpha=g0; fxC(E,Math.max(0,Math.min(6,n|0)),x-len/2,y-h/2,len,h); }

/* --- чашата: същата нарисувана чаша, с мека сянка, която се отлепя, когато чашата се вдигне --- */
function billCupArt(x,y,lift,drop){ if(!billAtlasGet()) return billCupArt0(x,y,lift,drop); const ox=lift*68, oy=-lift*50, sc=1+drop*.5, g0=ctx.globalAlpha, R=BILL_CUPR;
  ctx.globalAlpha=g0*(.8-lift*.3); ctx.drawImage(billDark(),x+ox+6+lift*10-R*1.22,y+oy+9+lift*14-R*1.18*(1-lift*.2),R*2.44,R*2.36*(1-lift*.2));
  ctx.save(); ctx.translate(x+ox,y+oy); ctx.globalAlpha=g0*(1-drop*.35); ctx.scale(sc,sc*(1-lift*.18)); if(lift>.004) ctx.rotate(lift*.35); billCell(7,0,0,R*2.25,0); ctx.restore(); ctx.globalAlpha=g0; }
/* раздаване: чашите тупват и вдигат прах от масата */
function billDealDust(x,y,c,now,t0){ const el=now-t0-240; if(el<0||el>900) return; const du=billTint('puff','172,164,152'), rg=billTint('ring','228,220,202'); if(!du||!rg) return; const k=el/900, w=104+120*k;
  fxR(rg,(c+2)%4,x,y,w,w*.94,0,.5*(1-k));
  for(let j=0;j<3;j++){ const an=j*2.0944+.6+c, d=BILL_CUPR*(.85+.9*k), s=50+56*k; fxR(du,3+(c+j)%3,x+Math.cos(an)*d,y+Math.sin(an)*d*.85,s,s,0,.5*(1-k)*Math.min(1,k*8)); } }

/* --- костта под вдигнатата чаша: здравата свети, изгорялата дими --- */
function billBoneArt(x,y,ok,a,now,c,t0){ const rg=billTint('ring','255,168,60'); if(!billAtlasGet()||!rg||now==null) return billBoneArt0(x,y,ok,a); const g0=ctx.globalAlpha, el=t0?now-t0:1e9; c=c||0;
  if(ok){ ctx.save(); ctx.globalCompositeOperation='lighter'; blit(SPR.fglow,x,y,84,g0*a*(.5+.07*Math.sin(now/520+c))); fxR(rg,c%4,x,y,128,120,0,g0*a*(.3+.06*Math.sin(now/700+c*2)));
    if(el<800){ const k=el/800, w=90+250*k; blit(SPR.fglow,x,y,90+110*k,g0*.7*(1-k)); fxR(rg,(c+1)%4,x,y,w,w*.94,0,g0*.9*(1-k)); } ctx.restore(); }
  ctx.globalAlpha=g0*a; billCell(ok?0:1,x,y,74,.3); ctx.globalAlpha=g0; }
/* димът и последният пламък се рисуват над чашата */
function billBoneOver(x,y,ok,a,now,c,t0){ if(ok||!billAtlasGet()) return; const sm=billTint('puff','178,168,160'); if(!sm) return; const g0=ctx.globalAlpha, el=t0?now-t0:1e9, amp=el<4000?1:.55, a3=a*a*a; c=c||0;
  for(let j=0;j<3;j++){ const ph=((now/2600+j/3+c*.17)%1), s=50+62*ph; fxR(sm,6+(c+j)%3,x+11*Math.sin(now/900+j*2+c),y-10-ph*80,s,s,0,g0*a3*.72*amp*Math.sin(ph*Math.PI)); }
  const F=billSh('flame'); if(F&&el<1400){ ctx.save(); ctx.globalCompositeOperation='lighter'; billFlame(F,x,y+8,36,c,g0*a3*(1-el/1400),now); ctx.restore(); } }

/* --- жетон ляга на масата: малко прах --- */
function billPuffAdd(x,y,now){ if(billFxL.length>40) billFxL.shift(); billFxL.push({x,y,t0:now}); }
function billPuffs(now){ if(!billFxL.length) return; const du=billTint('puff','180,172,160'); for(let i=billFxL.length-1;i>=0;i--){ const p=billFxL[i], k=(now-p.t0)/420; if(k>=1||k<0||!du){ billFxL.splice(i,1); continue; } const s=44+40*k; fxR(du,3+i%3,p.x-13,p.y+7,s,s,0,.4*(1-k)); fxR(du,4+i%2,p.x+14,p.y+5,s*.9,s*.9,0,.34*(1-k)); } }

/* --- котката: нарисуваното тяло, нарисувана опашка, която се огъва на парчета по същата крива, и кълба мъгла, които обикалят около нея.
   Мъглата се рисува без завъртане (без видеокарта завъртяната рисунка е няколко пъти по-скъпа). --- */
function billCatArt(x,y,now,b,sc){ const at=billAtlasGet(), T=billSh('tail'), mi=billTint('puff','150,228,214'); if(!at||!T||!mi) return billCatArt0(x,y,now,b,sc);
  const A=billAn, br=1+.014*Math.sin(now/950), g0=ctx.globalAlpha, D=billDark(); ctx.save(); ctx.translate(x,y); ctx.scale(sc||1,sc||1);
  /* сиянието на ехото */
  ctx.globalCompositeOperation='lighter'; const pu=.6+.4*Math.sin(now/1100); for(let j=0;j<3;j++){ const a=now/5200+j*2.094, w=132+16*Math.sin(now/900+j*2); fxR(mi,6+j,Math.cos(a)*88,8+Math.sin(a)*102,w,w,0,g0*(.2*pu+.13)); } ctx.globalCompositeOperation='source-over';
  /* опашката: мърда бавно; когато е „замръзнала“, лежи неподвижна. Кривата е същата като на старата. */
  const sw=b.tail===0?0:Math.sin(now/620)*.9+Math.sin(now/1730)*.35, P=[[30,-50],[104,-78+sw*22],[150,-18+sw*46],[112+sw*16,52+sw*34]];
  const bz=t=>{ const u=1-t, a=u*u*u, e=3*u*u*t, f=3*u*t*t, h=t*t*t; return [a*P[0][0]+e*P[1][0]+f*P[2][0]+h*P[3][0],a*P[0][1]+e*P[1][1]+f*P[2][1]+h*P[3][1]]; };
  ctx.globalAlpha=g0*.42; for(let j=0;j<3;j++){ const p=bz(.34+j*.3); ctx.drawImage(D,p[0]-22,p[1]-13,52,44); } ctx.globalAlpha=g0*.94;
  const N=6, tw=T.w/N, th=33; let p0=bz(0); for(let i=0;i<N;i++){ const p1=bz((i+1)/N), dx=p1[0]-p0[0], dy=p1[1]-p0[1], L=Math.hypot(dx,dy)||1, c=dx/L, s=dy/L; ctx.transform(c,s,-s,c,p0[0],p0[1]); ctx.drawImage(T.im,i*tw,0,tw,T.h,-1.5,-th/2,L+3,th); ctx.transform(c,-s,s,c,-c*p0[0]-s*p0[1],s*p0[0]-c*p0[1]); p0=p1; }
  /* тялото; издайникът „уши“ е извръщане на цялата котка с глава към чашата */
  const ek=Math.max(0,1-(now-A.earT)/2600), ep=ek>0?Math.sin(Math.min(1,(1-ek)*5)*Math.PI/2)*Math.min(1,ek*4):0; const [cx,cy]=billCupXY(A.earC);
  if(ep>0) ctx.rotate(-Math.atan2(cx-x,cy-y)*ep*.85); ctx.scale(br,br); ctx.globalAlpha=g0*.62; ctx.drawImage(D,7-76,12-104,152,208); ctx.globalAlpha=g0*.94; billCell(11,0,6,206,0); ctx.restore(); }

function billDrawUnder(now){ const b=billSt(); if(!b) return; const A=billAn, first=A.first; A.first=false; billFxLoad(); billFires(now);
  /* раздаване: чашите тупват */
  if(b.dt!==A.dt){ A.dt=b.dt; if(!first&&b.ph==='play'&&b.dt&&Date.now()-b.dt<6000){ A.dealT=now; sfx('stone'); shake=Math.max(shake,5); } }
  if(b.ear&&b.ear.t!==A.earSeen){ A.earSeen=b.ear.t; if(!first&&Date.now()-b.ear.t<5000){ A.earT=now; A.earC=b.ear.c; } }
  ctx.save();
  /* рабошите: горе — ръцете на къщата, долу — на групата */
  { const [hx,hy]=billT(.47,.224), [px,py]=billT(.42,.945); billTallyArt(hx,hy,200,Math.min(6,b.sc[1])); billTallyArt(px,py,220,Math.min(6,b.sc[0])); }
  /* тефтерът */
  { const tx=b.led?billT(.74,.89):billT(.84,.142); if(A.led==null||first){ A.led={x:tx[0],y:tx[1]}; } A.led.x+=(tx[0]-A.led.x)*.07; A.led.y+=(tx[1]-A.led.y)*.07; billLedgerArt(A.led.x,A.led.y,b.led?-.12:.2); }
  /* котката */
  { const [x,y]=billT(.42,.105); billCatArt(x,y,now,b,.88); }
  /* знаците и чашите */
  const dropK=Math.max(0,1-(now-A.dealT)/420);
  for(let c=0;c<3;c++){ const [x,y]=billCupXY(c), q=b.cups[c]; billSignArt(x,y-86,c);
    const lifted=(b.hand===0)||q.res!=null; if(A.cup[c]==null||first) A.cup[c]={l:lifted?1:0,res:q.res}; const C=A.cup[c];
    if(q.res!=null&&C.res==null&&!first){ sfx('close'); } if(q.res!==C.res) C.t=(q.res!=null&&!first)?now:0; C.res=q.res; C.l+=((lifted?1:0)-C.l)*.14;
    if(b.hand>0&&q.res!=null) billBoneArt(x,y,!!q.res,Math.min(1,C.l*1.6),now,c,C.t);
    if(b.ph==='play'&&q.res==null) billDealDust(x,y,c,now,A.dealT); billCupArt(x,y,C.l,(b.ph==='play'&&q.res==null)?billEase(dropK)*dropK:0); if(b.hand>0&&q.res!=null) billBoneOver(x,y,!!q.res,Math.min(1,C.l*1.6),now,c,C.t);
    if(q.r&&b.hand>0){ const h=billHero(q.r); if(h) billChipArt(x,y+208,h); } }
  /* жетоните: под чашите, в пота, при къщата, на път обратно към героя */
  let pi=0, hi=0; const seen={};
  b.tok.forEach(t=>{ let tx,ty,gone=false; if(t.z==='back'){ [tx,ty]=billSeatOf(t.by); gone=true; } else if(t.z==='house'){ [tx,ty]=billPileXY(hi++); } else if(t.c>=0&&t.h===b.hand){ const L=billUnder(b,t.c), i=L.indexOf(t); [tx,ty]=billSlotXY(t.c,L.length===1?0:i,L.length); } else { [tx,ty]=billPotXY(pi++); }
    let P=A.tok[t.id]; seen[t.id]=1;
    if(!P){ const old=first||(t.z==='back'); const [sx,sy]=old?[tx,ty]:billSeatOf(t.by); P=A.tok[t.id]={x:sx,y:sy,tx,ty,fx:sx,fy:sy,t0:old?-1e9:now,done:old&&gone}; if(!old) sfx('close'); }
    if(P.tx!==tx||P.ty!==ty){ P.fx=P.x; P.fy=P.y; P.tx=tx; P.ty=ty; P.t0=now; P.done=false; P.ld=0; }
    const k=billEase((now-P.t0)/(gone?1100:650)); P.x=P.fx+(tx-P.fx)*k; P.y=P.fy+(ty-P.fy)*k; if(gone&&k>=1) P.done=true; if(k>=1&&!P.ld){ P.ld=1; if(!gone&&P.t0>0) billPuffAdd(tx,ty,now); } if(P.done) return;
    const hop=Math.sin(Math.min(1,(now-P.t0)/650)*Math.PI)*18; const h=billHero(t.by);
    billTokArt(P.x,P.y-hop,BILL_TOKR,t.k,h?h.color:'#c9c2b0',gone?1-k*.75:1,now,+t.id.slice(1)||0); });
  for(const id in A.tok) if(!seen[id]) delete A.tok[id];
  billPuffs(now);
  ctx.restore(); }
function billHover(x,y){ const b=billSt(); if(!b||b.ph!=='play') return false; if(!IS_PLAYER) return false; const t=billTokAt(x,y); if(t&&t.by===MEID&&b.cups[t.c].res==null) return true; const c=billCupAt(x,y); return c>=0&&b.cups[c].res==null; }
function billClick(x,y,e){ const b=billSt(); if(!b) return false;
  if(!IS_PLAYER){ if(billCupAt(x,y)>=0||(x>BILL_GEO.table[0]&&x<BILL_GEO.table[2]&&y>BILL_GEO.table[1]&&y<BILL_GEO.table[3]&&!tokenAt(x,y)&&e&&e.altKey)){ showPane('traps'); return true; } return false; }
  if(b.ph!=='play'){ billPickClose(); return false; }
  const t=billTokAt(x,y); if(t&&t.by===MEID&&b.cups[t.c].res==null){ billPickClose(); askConfirm({icon:BILL_KIND[t.k].i,title:'Взимаш си го обратно?',text:'',yes:'Взимам',onYes:()=>playerAsk('bback',{tid:t.id})}); return true; }
  const c=billCupAt(x,y); if(c>=0&&b.cups[c].res==null){ billPickOpen(c); return true; } billPickClose(); return false; }

/* ---------- Панел на Водещия ---------- */
const billTotIn={}, billAddSel={}, billDet={};
function billHeroOpts(sel,none){ return (none?`<option value="">${none}</option>`:'')+PCS.map(p=>`<option value="${p.id}"${p.id===sel?' selected':''}>${esc(p.name)}</option>`).join(''); }
function billKindOpts(b,sel){ return BILL_KEYS.filter(k=>k!=='bl'||b.blood).map(k=>`<option value="${k}"${k===sel?' selected':''}>${BILL_KIND[k].i} ${BILL_KIND[k].n}</option>`).join(''); }
function billAddGo(c){ const h=document.getElementById('billAH'+c), k=document.getElementById('billAK'+c); if(!h||!k) return; billAddSel[c]={h:h.value,k:k.value}; if(c==='p') billPotAdd(h.value,k.value); else billStake(h.value,k.value,+c); }
function billTokChip(t,s,b){ const h=billHero(t.by), p=s?billPrice(s,t):null; return `<span class="billTk" style="display:inline-flex;align-items:center;gap:3px;border:1px solid ${h?h.color:'#888'};border-radius:8px;padding:1px 5px;margin:2px 3px 2px 0;font-size:12px">${BILL_KIND[t.k].i} ${h?esc(h.ini):'?'}${p!=null?` <b>−${p}</b>`:''}${t.z?'':` <a href="#" style="color:#f0a39b;text-decoration:none" onclick="billUnstake('${t.id}');return false" title="върни го на героя">✕</a>`}</span>`; }
function billStepTxt(b,s){ const D=billDm(); const mn=billMin(b);
  if(b.out==='win') return 'Край: <b>победа</b>. Групата си прибира болките и тефтера; къщата задържа едно — най-скъпото за нея (в таблицата долу).';
  if(b.out==='caught') return 'Край: <b>хванат в лъжа</b>. Къщата връща всичко и плаща двойно (виж „Какво се печели“ долу).';
  if(b.out==='loss') return b.cr?'Край: <b>загуба</b>, и вересията се дължи. Таблицата долу казва кой какво губи.':'Край: <b>загуба</b>. Таблицата долу казва кой какво губи. Изходът за групата: <b>една ръка на вересия</b> (бутонът долу) — всичко или нищо, услугата към Барона се дължи при всяко падане.';
  if(b.ph==='play'){ const left=b.cups.filter(q=>q.res==null).length; if(!left) return 'Трите чаши са вдигнати. Последни поправки (подменена кост, Късмет, второ хвърляне) — с ✓ / ✗ до чашата. После <b>„Приключи ръката“</b>.';
    return `Ръка ${b.hand}${b.cr?' на вересия':''}: <b>1)</b> трима различни герои сядат на трите чаши; <b>2)</b> под всяка чаша ${mn?`поне <b>${mn}</b>, най-много`:'до'} 3 жетона, все различни; герой — до 2 на ръка; <b>3)</b> който вдига, хвърля d20 + умението на чашата и казва сбора — впиши го и <b>„Вдигни“</b>.`; }
  if(b.hand===0) return 'Встъпление: пусни репликите по ред (Поздрав → Залогът → Условията), остави ги да питат и да се пазарят, после <b>„Раздай ръка 1“</b>.';
  if(b.cr) return 'Ръката на вересия решава: групата я е взела → <b>Победа</b>; къщата → <b>Загуба</b>.';
  const [p,h]=b.sc; if(h>=2) return `Къщата има две ръце (${p}:${h}) — по правилото масата е нейна. Натисни <b>Загуба</b>; оттам е вересията.`;
  if(p>=2&&b.hand<3) return `Групата води ${p}:${h} и вече печели. Котбар предлага <b>„двойно или нищо“</b>: още една ръка${s&&s.ld===b.hand+1?' (заредената)':''}. Приемат ли — раздай; вземат ли я, печелят без къщата да задържи нищо. Откажат ли — <b>Победа</b>.`;
  if(p>=2) return `Групата има две ръце (${p}:${h}). Натисни <b>Победа</b>.`;
  return `Ръка ${b.hand} приключи: ${b.last?b.last.n:'?'} от 3 кости, ${p}:${h}. Следва ръка ${b.hand+1} — под всяка чаша поне ${BILL_RULE.min[Math.min(2,b.hand)]}.`; }
function billPanel(){ const b=billSt(); if(!b) return ''; billCss(); billSecSync(); const D=billDm(), s=billSec;
  let h=`<div class="card" id="billCard"><div class="zhead"><div class="ticon">🐾</div><div class="tname">Сметката — ${b.hand?`ръка ${b.hand}`:'преди първата ръка'} · групата ${b.sc[0]} : ${b.sc[1]} къщата</div></div>`;
  if(!D||!s){ return h+`<p class="muted" id="billWait">Бележките на Водещия се зареждат…</p></div>`; }
  const V=D.voices[b.vo]||D.voices.c;
  h+=`<p id="billStep"><b>Сега:</b> ${billStepTxt(b,s)}</p>`;
  /* главният бутон */
  h+=`<div class="row">`;
  if(!b.out&&b.ph!=='play') h+=`<button class="btn ok" id="billDeal" onclick="billDeal()">▶ Раздай ръка ${b.hand+1}${b.cr?' (на вересия)':''}</button>`;
  if(b.ph==='play') h+=`<button class="btn ok" id="billSettle" ${b.cups.some(q=>q.res==null)?'disabled style="opacity:.4"':''} onclick="billSettle()">✔ Приключи ръката</button>`;
  h+=`</div>`;
  /* лъжата */
  if(b.ph==='play'){ const ld=s.ld===b.hand; h+=`<p id="billLie" style="border-left:3px solid ${ld?'#e8a03c':'#4c7a5c'};padding-left:8px">${ld?`🎭 <b>Тази ръка е заредена</b> (+${D.cfg.loaded} под всяка чаша). Котбар току-що каза „${esc(D.lieWord)}“. Обвинят ли го сега — <b>хванат е</b>. Опашката му би замряла.`:'Тази ръка е чиста. Обвинение сега е <b>клевета</b>.'}</p>`; }
  else if(!b.out){ h+=`<p id="billLie" class="muted">Заредената ръка е ${s.ld?`<b>${s.ld}</b>`:'<b>няма</b>'}. Думата „${esc(D.lieWord)}“ Котбар казва само в нея.</p>`; }
  /* чашите */
  if(b.ph==='play'&&s.dc){ for(let c=0;c<3;c++){ const q=b.cups[c], U=billUnder(b,c), eff=billDcEff(s,b,c), red=s.dc[c]-eff, K=D.cups[c]; const warn=[]; if(!q.r) warn.push('никой не е седнал'); else if(!U.some(t=>t.by===q.r)) warn.push('който вдига, няма свой жетон тук'); if(U.length<billMin(b)) warn.push(`трябват поне ${billMin(b)} жетона`);
      h+=`<div id="billCup${c}" style="border-top:1px solid rgba(255,255,255,.12);margin-top:8px;padding-top:8px"><div><b>Чаша ${c+1} · ${K.n}</b> <span class="muted">${K.sk}</span></div>`;
      h+=`<div style="margin:4px 0">вдига: <select id="billR${c}" ${q.res!=null?'disabled':''} onchange="billSeat(${c},this.value)">${billHeroOpts(q.r,'—')}</select> · трудност <b id="billDc${c}">${s.dc[c]}</b>${red?` − залози ${red} = <b id="billEff${c}">${eff}</b>${billRaw(s,b,c)>red?` <span class="muted">(лежат ${billRaw(s,b,c)}; чашата побира ${red})</span>`:''}`:` <span id="billEff${c}" style="display:none">${eff}</span>`}</div>`;
      h+=`<div>${U.map(t=>billTokChip(t,s,b)).join('')||'<span class="muted">празно</span>'}</div>`;
      if(q.res==null){ const sel=billAddSel[c]||{}; h+=`<div class="row" style="align-items:center"><select id="billAH${c}">${billHeroOpts(sel.h||q.r)}</select><select id="billAK${c}">${billKindOpts(b,sel.k)}</select><button class="btn sm" id="billAdd${c}" onclick="billAddGo(${c})">＋ жетон</button></div>`;
        h+=`<div class="row" style="align-items:center"><input type="number" id="billTot${c}" placeholder="сбор" style="width:72px" value="${billTotIn[c]!=null?esc(String(billTotIn[c])):''}" oninput="billTotIn[${c}]=this.value" onkeydown="if(event.key==='Enter')billLift(${c},'n',this.value)"><button class="btn sm ok" id="billLift${c}" onclick="billLift(${c},'n',document.getElementById('billTot${c}').value)">Вдигни</button><button class="btn sm" id="billY${c}" onclick="billLift(${c},'y')" title="успех, без число">✓</button><button class="btn sm" id="billN${c}" onclick="billLift(${c},'n0')" title="провал, без число">✗</button></div>`;
        if(warn.length) h+=`<div class="muted" id="billWarn${c}" style="color:#e8b07a">⚠ ${warn.join(' · ')}</div>`; }
      else h+=`<div class="row" style="align-items:center"><span id="billRes${c}">${q.res?'<b style="color:#8ef0b4">✓ костта е на групата</b>':'<b style="color:#f0a39b">✗ костта е на къщата</b>'}${s.tot[c]!=null?` <span class="muted">(${s.tot[c]} срещу ${eff})</span>`:''}</span><button class="btn sm" id="billFlip${c}" onclick="billLift(${c},'${q.res?'n0':'y'}')" title="подменена кост, второ хвърляне">↺ обърни</button></div>`;
      h+=`</div>`; } }
  /* потът и кой какво е заложил */
  const live=billLive(b), any=b.tok.length>0;
  h+=`<div style="border-top:1px solid rgba(255,255,255,.12);margin-top:8px;padding-top:8px"><b>На масата</b> <span class="muted">(${live.length} жетона${b.out?'':'; ако къщата я прибере — това губи всеки'})</span></div>`;
  if(any){ h+=`<table id="billTab" style="width:100%;font-size:12px;border-collapse:collapse">`; PCS.forEach(p=>{ const mine=b.tok.filter(t=>t.by===p.id&&(b.out?true:!t.z)); if(!mine.length) return; const lost=mine.filter(t=>b.out?t.z==='house':true), back=mine.filter(t=>b.out&&t.z==='back');
      const cnt={}; lost.forEach(t=>cnt[t.k]=(cnt[t.k]||0)+1); const cost=Object.keys(cnt).map(k=>D.kinds[k].lose.replace('{n}',cnt[k])).join('; ');
      h+=`<tr id="billRow_${p.id}" style="border-top:1px solid rgba(255,255,255,.07)"><td style="white-space:nowrap;vertical-align:top;color:${p.color}"><b>${esc(p.name)}</b></td><td style="vertical-align:top">${mine.map(t=>billTokChip(t,b.out?null:s,b)).join('')}</td><td class="muted" style="vertical-align:top">${b.out?(lost.length?`<b style="color:#f0a39b">губи:</b> ${cost}`:'')+(back.length?`${lost.length?'<br>':''}<span style="color:#8ef0b4">връща си ${back.length}</span>`:''):cost}</td></tr>`; }); h+=`</table>`; }
  else h+=`<p class="muted">Още нищо.</p>`;
  if(!b.out){ const sel=billAddSel.p||{}; h+=`<div class="row" style="align-items:center"><select id="billAHp">${billHeroOpts(sel.h)}</select><select id="billAKp">${billKindOpts(b,sel.k)}</select><button class="btn sm" id="billAddp" onclick="billAddGo('p')">＋ право в пота</button></div><p class="muted">„Право в пота“ е за дълг (0 кости от 3), клевета и хванат в измама.${s.acc?` Клевети досега: <b>${s.acc}</b>.`:''}</p>`; }
  /* изходите */
  h+=`<div style="border-top:1px solid rgba(255,255,255,.12);margin-top:8px;padding-top:8px"><b>Изход</b></div><div class="row">`;
  if(!b.out){ h+=`<button class="btn sm ok" id="billWin" onclick="billEnd('win')">🏆 Победа</button><button class="btn sm danger" id="billLoss" onclick="billEnd('loss')">💀 Загуба</button><button class="btn sm" id="billCaught" onclick="billEnd('caught')">🎯 Хванат в лъжа</button><button class="btn sm" id="billAccuse" onclick="billAccuse()" title="сама проверява дали ръката на масата е заредената">⚖ Обвиняват го</button><button class="btn sm" id="billFalse" onclick="billFalse()">Клевета</button>`; }
  else { if(b.out==='loss'&&!b.cr) h+=`<button class="btn sm" id="billCredit" onclick="billCredit()">🐾 Ръка на вересия</button>`; }
  h+=`<button class="btn sm" id="billRs" onclick="billResetAsk()">↺ Отначало</button></div>`;
  if(b.out) h+=`<p id="billOut">${D.outcome[b.out]||''}${b.cr?' '+D.outcome.credit:''}</p>`;
  /* котката */
  h+=`<div style="border-top:1px solid rgba(255,255,255,.12);margin-top:8px;padding-top:8px"><b>Котката</b> <span class="muted">— издайници без думи, виждат ги и играчите</span></div><div class="row"><button class="btn sm${b.tail?'':' on'}" id="billTail" onclick="billTail()">〰 Опашката: ${b.tail?'мърда':'замръзнала'}</button>${[0,1,2].map(c=>`<button class="btn sm" id="billEar${c}" onclick="billEar(${c})">👂 към чаша ${c+1}</button>`).join('')}<button class="btn sm${s.auto?' on':''}" id="billAuto" onclick="billCfg('auto')">${s.auto?'сами':'на ръка'}</button></div>`;
  h+=`<p class="muted">${D.tellNote}</p>`;
  /* репликите */
  h+=`<div style="border-top:1px solid rgba(255,255,255,.12);margin-top:8px;padding-top:8px"><b>Реплики</b> <span class="muted">— ${esc(V.name)}</span></div><div class="row" id="billLines">`+D.lineBtns.filter(L=>L[0]!=='blood'||b.blood).map(L=>`<button class="btn sm" id="billL_${L[0]}" onclick="billLine('${L[0]}')" title="${esc(String(Array.isArray(V.lines[L[0]])?V.lines[L[0]][0]:V.lines[L[0]]||''))}">${L[1]}</button>`).join('')+`</div>`;
  h+=`<p class="muted" id="billRule"><b>Правилото му:</b> ${V.rule}</p>`;
  /* настройките */
  h+=`<details id="billSet" ${billDet.Set?'open':''} ontoggle="billDet.Set=this.open"><summary>Настройки: глас, цени, трудност, кръв</summary>`;
  h+=`<p><b>Как говори</b></p><div class="row">`+Object.keys(D.voices).map(v=>`<button class="btn sm${b.vo===v?' on':''}" id="billVo_${v}" onclick="billVoice('${v}')">${esc(D.voices[v].name)}</button>`).join('')+`</div>`;
  h+=`<p><b>Истинските цени</b> — с толкова всеки жетон сваля трудността под чашата си</p><div class="row" style="align-items:center">`+BILL_KEYS.filter(k=>k!=='bl').map(k=>`<label style="font-size:12px">${BILL_KIND[k].i} ${BILL_KIND[k].n} <input type="number" min="0" max="9" id="billPr_${k}" value="${+s.pr[k]||0}" style="width:46px" onchange="billCfg('pr',this.value,'${k}')"></label>`).join('')+`</div>`;
  h+=`<p><b>Трудност под чашите</b></p><div class="row">`+D.cfg.tiers.map((T,i)=>`<button class="btn sm${s.tier===i?' on':''}" id="billTier${i}" onclick="billCfg('tier',${i})">${T.n} (${T.base} + 2d10)</button>`).join('')+`</div>`;
  h+=`<p><b>Заредената ръка</b> (+${D.cfg.loaded})</p><div class="row">`+[0,1,2,3].map(i=>`<button class="btn sm${s.ld===i?' on':''}" id="billLd${i}" onclick="billCfg('ld',${i})">${i?'ръка '+i:'няма'}</button>`).join('')+`</div>`;
  h+=`<div class="row"><button class="btn sm${s.al?' on':''}" id="billAl" onclick="billCfg('al')">Репликите при раздаване и край: ${s.al?'сами':'на ръка'}</button></div>`;
  h+=`<p><b>Кръв на капки</b> <span class="muted">— изключено, докато Георги не реши</span></p><div class="row"><button class="btn sm${b.blood?' on':''}" id="billBloodB" onclick="billBlood()">💧 ${b.blood?'приема се':'не се приема'}</button></div>`;
  if(b.blood) h+=`<div class="row" style="align-items:center" id="billBlRow">`+PCS.map(p=>`<label style="font-size:12px;color:${p.color}">${esc(p.ini)} <input type="number" min="0" max="9" id="billBl_${p.id}" value="${+s.bl[p.id]||0}" style="width:42px" onchange="billCfg('bl',this.value,'${p.id}')"></label>`).join('')+`</div><p class="muted">${D.bloodNote}</p>`;
  h+=`</details>`;
  h+=`<details id="billNotes" ${billDet.Notes?'open':''} ontoggle="billDet.Notes=this.open"><summary>Правилата, лъжата и как се хваща</summary>${D.notes}</details>`;
  if(s.hist.length) h+=`<details id="billHist" ${billDet.Hist?'open':''} ontoggle="billDet.Hist=this.open"><summary>Изиграните ръце</summary>`+s.hist.map(H=>`<p class="muted">Ръка ${H.h}${H.ld?' (заредена)':''}: трудност ${H.dc.join(' / ')} → след залозите ${H.eff.join(' / ')}; сборове ${H.tot.map(v=>v==null?'—':v).join(' / ')}; кости ${H.res.map(v=>v?'✓':'✗').join(' ')}</p>`).join('')+`</details>`;
  h+=`</div>`; return h; }

/* ---------- Регистриране ---------- */
registerMap({
  id:'bill', kind:'battle', order:40,
  tab:'Сметката',
  title:'Сметката', kicker:'Островът на Котбар', sub:'Една маса. Осем места.',
  img:'assets/bill_map.jpg', video:null, vfit:'cover',
  W:BILL_W, H:BILL_H, gridPx:96, grid:true,
  lights:[], amb:[214,208,198], covers:[], eyes:null, glow:null,
  start:billStart,
  zones:[{id:'bl1',n:1,name:'Сметката',poly:[[0,0],[1,0],[1,1],[0,1]]}],
  traps:[],
  hooks:{
    fresh:billFresh,
    enter(){ billAn={tok:{},cup:[null,null,null],first:true,dt:0,dealT:-1e9,earT:-1e9,earC:1,earSeen:0}; billPickClose(); },
    leave(){ billPickClose(); },
    drawUnder:billDrawUnder, hover:billHover, click:billClick, panel:billPanel,
    playerAct(d){ if(IS_PLAYER||!billHero(d.by)) return; if(d.k==='bseat') billSeat(+d.c,d.by,true); else if(d.k==='bstake') billStake(d.by,String(d.kk),+d.c,true); else if(d.k==='bback') billUnstake(String(d.tid),true,d.by); },
    reqLabel(q){ const w=`<b>${esc(reqWho(q))}</b>`; if(q.k==='bseat') return `${w} иска да вдига чаша ${(+q.c)+1}`; if(q.k==='bstake') return `${w} слага „${(BILL_KIND[q.kk]||{n:'?'}).n}“ под чаша ${(+q.c)+1}`; if(q.k==='bback') return `${w} си взима жетон обратно`; return `${w} иска нещо на масата`; },
    reqDenied(){ return 'Не става.'; }
  }
});
