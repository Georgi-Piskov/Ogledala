/* ============================================================
   Общи инструменти за всички нива: показалци и сигнали, форми за магии, „Аз съм…“.
   Пренесени от „Залата на огледалата“; показалците са втора версия (плавни).
   Нивата не правят нищо за тях.
   ============================================================ */
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function hsh(s){ s=String(s); let h=2166136261; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return (h>>>0)/4294967296; }
function uid(p){ return p+Date.now().toString(36).slice(-5)+Math.floor(Math.random()*1296).toString(36); }
const curMap=()=>M?M.id:null;
function cellPx(){ if(!M) return 46; return M.plates?plateGeom(M).cw:((S&&MS().gridPx)||46); }
function ftpx(ft){ return ft/((S&&S.scaleFt)||5)*cellPx(); }
function uiLabel(txt,x,y,color){ if(!txt) return; const fs=clamp(cellPx()*.2,9/cam.s,15/cam.s); ctx.save(); ctx.font=`600 ${fs}px Manrope,system-ui,sans-serif`; ctx.textAlign='center'; ctx.textBaseline='top'; ctx.lineWidth=fs*.28; ctx.strokeStyle='rgba(0,0,0,.85)'; ctx.lineJoin='round'; ctx.strokeText(txt,x,y); ctx.fillStyle=color||'#f1ead8'; ctx.fillText(txt,x,y); ctx.restore(); }

/* ---------- „Аз съм…“: показалецът и магиите носят името и цвета на героя ---------- */
let MEID=''; try{ MEID=localStorage.getItem('brorentorm_me')||''; }catch(e){}
const GUESTC=['#f08a5d','#6fd3ff','#b8e986','#f5d76e','#c39bd3','#7fdbca'][Math.floor(hsh(CID)*6)];
function ME(){ if(!IS_PLAYER) return {name:'Водещ',color:UIC.bone}; const h=PCS.find(h=>h.id===MEID); return h?{name:h.name,color:h.color}:{name:'Гост',color:GUESTC}; }
function syncMe(){ const el=document.getElementById('meSel'); if(!el||el.dataset.done===MEID+'|1') return; el.dataset.done=MEID+'|1';
  el.classList.toggle('need',IS_PLAYER&&!MEID); { const bx=document.getElementById('meBox'), fc=document.getElementById('meFace'); if(bx) bx.classList.toggle('need',IS_PLAYER&&!MEID); if(fc) fc.dataset.id=MEID||''; } el.innerHTML='<option value="">Аз съм…</option>'+PCS.map(h=>`<option value="${h.id}"${h.id===MEID?' selected':''}>${esc(h.name)}</option>`).join(''); if(typeof fitTopbar==='function') fitTopbar(); }

const ptrCell=cellPx, ptrLabel=uiLabel;   /* блокът надолу е един и същ в Броренторм и в Залата; разликата е само в тези две имена и curMap */
/* ---------- Показалци и сигнали (не се пазят — виждат се, докато траят) ----------
   Версия 2. Всяко съобщение носи пореден номер q: повторенията и закъснелите съобщения през трите релета се хвърлят.
   Получателят не скача към новата позиция, а я догонва плавно (PTR_TAU); следата се чертае от показаните позиции,
   затова е гладка крива. Пращането при движение е на PTR_MS.
   Два вида: закачен показалец (инструмент „Сочи“, клавиш P, задържане или двоен клик) — стои, докато не го махнат;
   лазерна показалка — следва мишката на живо, докато се държи Shift или десният бутон, и изчезва при пускане. */
const PTRS={}, PTRQ={}, PTRKILL={}, PINGS=[], SEENP=new Set();
const PTR_MS=40, PTR_TAU=55, PTR_TRAIL=520, LASER_TRAIL=420;
let ptrSeq=0, ptrLast=0, ptrT=null, ptrMsg=null, pinMsg=null, laser=null, ptrFrame=0;
function ptrR(){ return Math.max(6/cam.s,ptrCell()*.13); }
const ptrCol=c=>/^#[0-9a-f]{6}$/i.test(c)?c:'#ffffff';
function ptrIn(m){ const t=performance.now();
  if(m.x===null||!isFinite(m.x)||!isFinite(m.y)){
    if(m.by){ PTRKILL[m.cid]=t; if(m.cid===CID){ clearTimeout(ptrT); ptrMsg=null; pinMsg=null; laser=null; } }
    else if(typeof m.q==='number'){ if(m.q<=(PTRQ[m.cid]||0)) return; PTRQ[m.cid]=m.q; }
    const p=PTRS[m.cid]; if(p&&!p.gone) p.gone=t; return; }
  if(m.cid!==CID){ if(PTRKILL[m.cid]&&t-PTRKILL[m.cid]<1500) return;
    if(typeof m.q==='number'){ const last=PTRQ[m.cid]||0, p=PTRS[m.cid]; if(m.q<last) return; if(m.q===last&&p){ if(!p.gone) p.seen=t; return; } PTRQ[m.cid]=m.q; } }
  let p=PTRS[m.cid]; const mp=m.map||null; if(!p||p.gone||p.map!==mp) p=PTRS[m.cid]={tr:[],dx:+m.x,dy:+m.y};
  p.x=+m.x; p.y=+m.y; p.map=mp; p.c=ptrCol(m.c); p.n=String(m.n||'').slice(0,24); p.l=m.l?1:0; p.seen=t; p.gone=0; }
function ptrSend(wx,wy,now,l){ const me=ME(), m={cid:CID,q:++ptrSeq,x:Math.round(wx*10)/10,y:Math.round(wy*10)/10,c:me.color,n:me.name}; if(l) m.l=1; const mp=curMap(); if(mp) m.map=mp;
  ptrMsg=m; if(!l) pinMsg=m; ptrIn(m); clearTimeout(ptrT); const go=()=>{ ptrT=null; ptrLast=performance.now(); if(ptrMsg) liveOut('ptr',ptrMsg); }, dt=performance.now()-ptrLast; if(now||dt>=PTR_MS) go(); else ptrT=setTimeout(go,PTR_MS-dt); }
/* показалецът стои, докато не го махнат: собственикът (клик върху него) или Водещият */
function ptrRemove(cid){ const p=PTRS[cid]; if(!p||p.gone) return; const t=performance.now(); p.gone=t; let rm;
  if(cid===CID){ clearTimeout(ptrT); ptrMsg=null; pinMsg=null; rm={cid:CID,q:++ptrSeq,x:null}; } else { PTRKILL[cid]=t; rm={cid,x:null,by:CID}; }
  liveOut('ptr',rm); setTimeout(()=>liveOut('ptr',rm),300); }
function laserMove(by,wx,wy){ if(!laser) laser={by}; ptrSend(wx,wy,false,1); }
function laserEnd(){ if(!laser) return; laser=null; const pin=pinMsg; if(pin&&(pin.map||null)===curMap()) ptrSend(pin.x,pin.y,true); else { pinMsg=null; const p=PTRS[CID]; if(p&&!p.gone){ p.gone=performance.now(); clearTimeout(ptrT); ptrMsg=null; const rm={cid:CID,q:++ptrSeq,x:null}; liveOut('ptr',rm); setTimeout(()=>liveOut('ptr',rm),300); } } }
setInterval(()=>{ if(laser&&ptrMsg) liveOut('ptr',ptrMsg); },500);                                   /* лазерът е жив, докато се държи */
setInterval(()=>{ if(!laser&&ptrMsg&&PTRS[CID]&&!PTRS[CID].gone) liveOut('ptr',ptrMsg); },8000);     /* закаченият — за новодошлите екрани */
addEventListener('pagehide',()=>{ if(PTRS[CID]) liveOut('ptr',{cid:CID,q:++ptrSeq,x:null}); });
addEventListener('blur',()=>{ if(laser) laserEnd(); });
addEventListener('keyup',e=>{ if(e.key==='Shift'&&laser&&laser.by==='key') laserEnd(); });
function pingIn(m){ if(!isFinite(m.x)||!isFinite(m.y)||SEENP.has(m.id)) return; SEENP.add(m.id); if(SEENP.size>500) SEENP.clear(); PINGS.push({x:+m.x,y:+m.y,map:m.map||null,c:ptrCol(m.c),n:String(m.n||'').slice(0,24),t:performance.now()}); if(PINGS.length>12) PINGS.shift(); }
function ping(wx,wy){ const me=ME(), m={cid:CID,id:uid('g'),x:Math.round(wx),y:Math.round(wy),c:me.color,n:me.name}; const mp=curMap(); if(mp) m.map=mp; pingIn(m); liveOut('ping',m); ptrSend(wx,wy,true); }
function ptrTrail(T,now,life,from,width,alpha){ let i0=0; while(i0<T.length-1&&now-T[i0][2]>life*from) i0++; const n=T.length-i0; if(n<2) return; ctx.globalAlpha=alpha; ctx.lineWidth=width; ctx.beginPath(); ctx.moveTo(T[i0][0],T[i0][1]);
  for(let i=i0+1;i<T.length;i++){ const a=T[i-1], b=T[i]; if(i<T.length-1) ctx.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2); else ctx.quadraticCurveTo(a[0],a[1],b[0],b[1]); } ctx.stroke(); }
function drawPointers(now){ const cs=ptrCell(), map=curMap(), dt=Math.min(120,Math.max(0,now-(ptrFrame||now))); ptrFrame=now;
  for(let i=PINGS.length-1;i>=0;i--){ const p=PINGS[i], t=(now-p.t)/2800; if(t>1){ PINGS.splice(i,1); continue; } if(p.map!==map) continue; ctx.save(); ctx.globalCompositeOperation='lighter';
    for(let k=0;k<3;k++){ const tt=(t*2.2-k*.28)%1; if(t*2.2-k*.28<0) continue; const r=cs*(.25+1.5*tt); ctx.globalAlpha=(1-tt)*(1-t*.6); ctx.lineWidth=Math.max(2.5/cam.s,cs*.07)*(1-tt*.5); ctx.strokeStyle=p.c; ctx.beginPath(); ctx.arc(p.x,p.y,r,0,7); ctx.stroke(); }
    ctx.globalAlpha=1-t*.5; ctx.fillStyle=p.c; ctx.beginPath(); ctx.arc(p.x,p.y,Math.max(4/cam.s,cs*.1),0,7); ctx.fill(); ctx.restore(); ptrLabel(p.n,p.x,p.y+cs*.3,p.c); }
  for(const k in PTRS){ const p=PTRS[k], mine=k===CID;
    if(p.gone){ if(now-p.gone>280){ delete PTRS[k]; continue; } } else if(!mine&&now-p.seen>(p.l?1600:600000)) p.gone=now;
    if(p.map!==map) continue;
    /* догонване вместо скок: експоненциално приближаване с времеконстанта PTR_TAU; много голям скок се взима наведнъж */
    if(mine){ p.dx=p.x; p.dy=p.y; } else { const d=Math.hypot(p.x-p.dx,p.y-p.dy); if(d>cs*14||d<.04){ p.dx=p.x; p.dy=p.y; } else { const a=1-Math.exp(-dt/PTR_TAU); p.dx+=(p.x-p.dx)*a; p.dy+=(p.y-p.dy)*a; } }
    const r=ptrR(), life=p.l?LASER_TRAIL:PTR_TRAIL, L=p.tr[p.tr.length-1];
    if(!L||Math.hypot(p.dx-L[0],p.dy-L[1])>r*.3) p.tr.push([p.dx,p.dy,now]); while(p.tr.length&&(now-p.tr[0][2]>life||p.tr.length>72)) p.tr.shift();
    const fade=p.gone?Math.max(0,1-(now-p.gone)/280):1; ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round'; ctx.strokeStyle=p.c; ctx.fillStyle=p.c;
    /* следа: една гладка крива, начертана на четири слоя с различна дължина — изтънява и избледнява към опашката */
    if(p.tr.length>1){ const T=p.tr.concat([[p.dx,p.dy,now]]), a0=fade*(p.l?.24:.17); ptrTrail(T,now,life,1,r*.45,a0); ptrTrail(T,now,life,.7,r*.8,a0); ptrTrail(T,now,life,.42,r*1.2,a0); ptrTrail(T,now,life,.2,r*1.6,a0); }
    if(p.l){ ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=fade*.3; ctx.beginPath(); ctx.arc(p.dx,p.dy,r*2.5,0,7); ctx.fill(); ctx.globalAlpha=fade*.55; ctx.beginPath(); ctx.arc(p.dx,p.dy,r*1.35,0,7); ctx.fill();
      ctx.globalCompositeOperation='source-over'; ctx.globalAlpha=fade; ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(p.dx,p.dy,r*.62,0,7); ctx.fill(); ctx.lineWidth=Math.max(1.2/cam.s,r*.2); ctx.stroke(); }
    else { const br=.5+.5*Math.sin(now/480+hsh(k)*6); ctx.globalAlpha=fade*(.16+.2*br); ctx.beginPath(); ctx.arc(p.dx,p.dy,r*(2+.9*br),0,7); ctx.fill();
      ctx.globalAlpha=fade*.9; ctx.lineWidth=Math.max(1.5/cam.s,r*.2); ctx.beginPath(); ctx.arc(p.dx,p.dy,r*1.75,0,7); ctx.stroke();
      ctx.globalAlpha=fade; ctx.beginPath(); ctx.arc(p.dx,p.dy,r,0,7); ctx.fill(); ctx.lineWidth=Math.max(1.5/cam.s,r*.22); ctx.strokeStyle='#fff'; ctx.stroke(); }
    ctx.restore(); if(fade>.5) ptrLabel(p.n,p.dx,p.dy+r*2.1,p.c); } }

/* ---------- Форми за магии (общи за всички, пазят се в състоянието на картата: MS().shapes) ---------- */
const SPC=[['Огън','#ff6a3d'],['Студ','#6fd3ff'],['Мълния','#ffe14d'],['Киселина','#8be04e'],['Некро','#a66bff'],['Сияние','#fff1b8'],['Сила','#ff5fb0'],['Гръм','#7fa8ff']];
const SPT={c:'кръг',k:'конус',q:'куб',l:'линия'}, SPZ=[5,10,15,20,30,40,60,90,120], CONE_H=Math.atan(.5);
const SPUI={z:20,c:0}, OV={}, SHPEND=[], CELLC={};
let UT=null, selShape=null, udrag=null, lpT=null, shSend=0;
function SH(){ const ms=S&&M?MS():null; if(!ms) return []; return Array.isArray(ms.shapes)?ms.shapes:(ms.shapes=[]); }
function shFind(id){ return SH().find(o=>o.id===id)||null; }
function validShape(n){ return !!n&&typeof n.id==='string'&&n.id.length<=24&&!!SPT[n.t]&&isFinite(n.x)&&isFinite(n.y)&&isFinite(n.a)&&isFinite(n.z)&&n.z>=5&&n.z<=300&&Number.isInteger(n.c)&&!!SPC[n.c]; }
function canShape(){ return !IS_PLAYER||(S.pmode||'auto')!=='off'; }
function shTok(id){ return id?MS().tokens.find(t=>t.id===id&&!t.hidden)||null:null; }
/* позицията на формата: местната (докато се влачи) печели; закачена за пулче, върви с него */
function PS(o){ const v=OV[o.id], live=v&&performance.now()<v.until; let x=o.x,y=o.y,a=o.a||0,z=o.z,at=o.at||null; if(live){ x=v.x; y=v.y; if(v.a!==undefined) a=v.a; if(v.z!==undefined) z=v.z; if(v.at!==undefined) at=v.at; }
  if(at){ const h=shTok(at); if(h){ const p=dispPos(h); x=p.x; y=p.y; } else at=null; } return {x,y,a,z,at}; }
function shGeom(o){ const p=PS(o); return {t:o.t,x:p.x,y:p.y,a:p.a,z:p.z,at:p.at,L:ftpx(p.z),dx:Math.cos(p.a),dy:Math.sin(p.a)}; }
function shContains(g,px,py){ const ex=px-g.x, ey=py-g.y; if(g.t==='c') return Math.hypot(ex,ey)<=g.L+.5; const s=ex*g.dx+ey*g.dy, l=-ex*g.dy+ey*g.dx;
  if(g.t==='k'){ const d=Math.hypot(ex,ey); return d>1&&d<=g.L+.5&&Math.abs(Math.atan2(l,s))<=CONE_H+1e-6; }
  return s>=-.5&&s<=g.L+.5&&Math.abs(l)<=(g.t==='q'?g.L:ftpx(5))/2+.5; }
function shPath(g){ ctx.beginPath(); if(g.t==='c') ctx.arc(g.x,g.y,g.L,0,Math.PI*2); else if(g.t==='k'){ ctx.moveTo(g.x,g.y); ctx.arc(g.x,g.y,g.L,g.a-CONE_H,g.a+CONE_H); ctx.closePath(); }
  else { const hw=(g.t==='q'?g.L:ftpx(5))/2, nx=-g.dy, ny=g.dx; ctx.moveTo(g.x+nx*hw,g.y+ny*hw); ctx.lineTo(g.x+g.dx*g.L+nx*hw,g.y+g.dy*g.L+ny*hw); ctx.lineTo(g.x+g.dx*g.L-nx*hw,g.y+g.dy*g.L-ny*hw); ctx.lineTo(g.x-nx*hw,g.y-ny*hw); ctx.closePath(); } }
/* мрежата на картата: при plates — нейната, иначе обикновената */
function gridInfo(){ if(M.plates){ const g=plateGeom(M); return {x0:g.x0,y0:g.y0,cw:g.cw,ch:g.ch,cols:g.cols,rows:g.rows}; } const g=MS().gridPx||46; return {x0:0,y0:0,cw:g,ch:g,cols:Math.ceil(W/g),rows:Math.ceil(H/g)}; }
function shCells(o,g){ const G=gridInfo(), key=[M.id,g.t,Math.round(g.x),Math.round(g.y),g.a.toFixed(3),Math.round(g.L),G.cw].join('|'), c=CELLC[o.id]; if(c&&c.k===key) return c.v; const R=g.L+G.cw, v=[];
  const c0=Math.max(0,Math.floor((g.x-R-G.x0)/G.cw)), c1=Math.min(G.cols,Math.ceil((g.x+R-G.x0)/G.cw)), r0=Math.max(0,Math.floor((g.y-R-G.y0)/G.ch)), r1=Math.min(G.rows,Math.ceil((g.y+R-G.y0)/G.ch));
  for(let i=c0;i<c1;i++) for(let j=r0;j<r1;j++) if(shContains(g,G.x0+(i+.5)*G.cw,G.y0+(j+.5)*G.ch)) v.push(i,j); CELLC[o.id]={k:key,v}; return v; }
/* кого засяга: видимите пулчета; скритите — само на екрана на Водещия */
function shHits(o,g){ const out=[]; MS().tokens.forEach(t=>{ if(t.id===g.at||(t.hidden&&IS_PLAYER)) return; if(shContains(g,t.x,t.y)) out.push(t.name); }); return out; }
function handleR(){ return Math.max(cellPx()*.2,11/cam.s); }
function gripR(){ return Math.max(cellPx()*.17,9/cam.s); }
function gripPos(o,g){ return g.at?[g.x+cellPx()*.55,g.y+cellPx()*.55]:[g.x,g.y]; }
function tipPos(g){ return g.t==='c'?[g.x+g.L,g.y]:[g.x+g.dx*g.L,g.y+g.dy*g.L]; }
function delPos(g){ const d=handleR()*3.2, dx=g.t==='c'?1:g.dx, dy=g.t==='c'?0:g.dy; return [g.x-dx*d,g.y-dy*d]; }
function heroAt(x,y){ let best=null,bd=1e9; MS().tokens.forEach(t=>{ if(t.hidden) return; const d=Math.hypot(x-t.x,y-t.y); if(d<=tokR0()*1.15&&d<bd){ bd=d; best=t; } }); return best; }
function snapHalf(x,y){ const G=gridInfo(), hx=G.cw/2, hy=G.ch/2; return [G.x0+Math.round((x-G.x0)/hx)*hx,G.y0+Math.round((y-G.y0)/hy)*hy]; }   /* ъгъл или център на клетка */
function pill(txt,x,y,color){ const fs=clamp(cellPx()*.2,9/cam.s,15/cam.s); ctx.save(); ctx.font=`600 ${fs}px Manrope,system-ui,sans-serif`; const w=ctx.measureText(txt).width+fs*1.1, h=fs*1.55, x0=clamp(x-w/2,0,Math.max(0,W-w)), y0=y-h;
  ctx.globalAlpha=.82; ctx.fillStyle='#0c0d11'; ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(x0,y0,w,h,h/2); else ctx.rect(x0,y0,w,h); ctx.fill(); ctx.globalAlpha=.9; ctx.lineWidth=Math.max(1/cam.s,fs*.08); ctx.strokeStyle=color; ctx.stroke();
  ctx.globalAlpha=1; ctx.fillStyle=color; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(txt,x0+w/2,y0+h/2+fs*.04); ctx.restore(); }
function drawShapes(now){ if(!M||M.kind!=='battle') return; const list=SH(); if(!list.length&&!SHPEND.length) return; const G=gridInfo(), cs=G.cw, labs=[];
  if(IS_PLAYER) for(let i=SHPEND.length-1;i>=0;i--){ const q=SHPEND[i]; if(q.map!==M.id) continue; const cur=shFind(q.o.id), t=Date.now();
    if(cur&&!cur._p){ SHPEND.splice(i,1); continue; }
    if(t-q.t0>60000){ SHPEND.splice(i,1); if(cur) list.splice(list.indexOf(cur),1); toast('Формата не се записа — екранът на Водещия трябва да е отворен.'); continue; }
    if(!cur) list.push(Object.assign({_p:1},q.o));
    if(t-q.tr>4000){ q.tr=t; sendAct({type:'shape',data:{k:'sadd',map:q.map,s:q.o}}); if(!q.w){ q.w=1; toast('Формата чака екрана на Водещия…'); } } }
  list.forEach(o=>{ const g=shGeom(o), col=(SPC[o.c]||SPC[0])[1], v=shCells(o,g);
    ctx.save(); ctx.fillStyle=col; ctx.globalAlpha=.12; const pad=1.2/cam.s; for(let i=0;i<v.length;i+=2) ctx.fillRect(G.x0+v[i]*G.cw+pad,G.y0+v[i+1]*G.ch+pad,G.cw-2*pad,G.ch-2*pad);
    shPath(g); ctx.globalAlpha=.19+.04*Math.sin(now/650+hsh(o.id)*6); ctx.fill();
    ctx.lineJoin='round'; ctx.globalAlpha=.55; ctx.lineWidth=Math.max(4/cam.s,cs*.075); ctx.strokeStyle='rgba(0,0,0,.55)'; ctx.stroke();
    ctx.globalAlpha=.95; ctx.lineWidth=Math.max(2/cam.s,cs*.04); ctx.strokeStyle=col; ctx.stroke();
    if(g.t!=='c'){ ctx.globalAlpha=.5; ctx.setLineDash([cs*.12,cs*.1]); ctx.lineWidth=Math.max(1/cam.s,cs*.018); ctx.beginPath(); ctx.moveTo(g.x,g.y); ctx.lineTo(g.x+g.dx*g.L,g.y+g.dy*g.L); ctx.stroke(); ctx.setLineDash([]); }
    const gp=gripPos(o,g), gr=gripR(); if(g.at){ ctx.globalAlpha=.7; ctx.lineWidth=Math.max(1/cam.s,cs*.02); ctx.beginPath(); ctx.moveTo(g.x,g.y); ctx.lineTo(gp[0],gp[1]); ctx.stroke(); }
    ctx.globalAlpha=1; ctx.beginPath(); ctx.arc(gp[0],gp[1],gr,0,7); ctx.fillStyle=col; ctx.fill(); ctx.lineWidth=Math.max(1.5/cam.s,gr*.2); ctx.strokeStyle='#14110c'; ctx.stroke();
    ctx.fillStyle='#14110c'; ctx.font=`700 ${gr*1.15}px system-ui,sans-serif`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(g.at?'⚓':'✦',gp[0],gp[1]+gr*.06); ctx.restore();
    const hits=shHits(o,g); labs.push([(o.by?o.by+', ':'')+g.z+' ф'+(hits.length?': '+hits.join(', '):''),gp[0],gp[1]-gr*1.45,col]); }); labs.forEach(l=>pill(l[0],l[1],l[2],l[3])); }
function drawShapeSel(o,now){ const g=shGeom(o), hr=handleR(), tp=tipPos(g), dp=delPos(g), col=(SPC[o.c]||SPC[0])[1];
  ctx.save(); ctx.setLineDash([7/cam.s,5/cam.s]); ctx.lineDashOffset=-now/60; ctx.lineWidth=1.6/cam.s; ctx.strokeStyle='#fff'; shPath(g); ctx.stroke(); ctx.setLineDash([]);
  if(canShape()){ ctx.beginPath(); ctx.arc(tp[0],tp[1],hr,0,7); ctx.fillStyle='#fff'; ctx.fill(); ctx.lineWidth=Math.max(1.5/cam.s,hr*.16); ctx.strokeStyle=col; ctx.stroke(); ctx.fillStyle='#14110c'; ctx.font=`700 ${hr*1.15}px system-ui,sans-serif`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(g.t==='c'?'↔':'⤢',tp[0],tp[1]+hr*.06);
    ctx.beginPath(); ctx.arc(dp[0],dp[1],hr*.85,0,7); ctx.fillStyle='#3a1414'; ctx.fill(); ctx.strokeStyle='#ff9c8f'; ctx.stroke(); ctx.fillStyle='#ff9c8f'; ctx.fillText('✕',dp[0],dp[1]+hr*.06); }
  ctx.restore(); if(udrag&&(udrag.k==='stip'||udrag.k==='sobj')) uiLabel((SPT[o.t]||'')+' '+g.z+' ф'+(udrag.tgtH?' → върви с '+udrag.tgtH.name:''),tp[0],tp[1]-hr*2.6,'#fff'); }
function drawShapeTop(now){ if(M&&M.kind==='battle'&&selShape){ const o=shFind(selShape); if(o) drawShapeSel(o,now); else selShape=null; } }
function shLive(d){ liveOut('drag',{cid:CID,d:Object.assign({sh:1,map:M.id,seq:++PSEQ},d)}); }
function shapeDragIn(d){ if(!M||d.map!==M.id||!d.id) return; if(udrag&&udrag.id===d.id) return; if(d.end){ const v=OV[d.id]; if(v) v.until=Math.min(v.until,performance.now()+700); return; }
  if(!isFinite(d.x)||!isFinite(d.y)) return; OV[d.id]={x:d.x,y:d.y,a:isFinite(d.a)?d.a:undefined,z:isFinite(d.z)?d.z:undefined,at:(d.at===null||typeof d.at==='string')?d.at:undefined,until:performance.now()+2500}; }
function shapeSet(id,v,fin){ const o=shFind(id); if(!o) return; const cur=PS(o), t=performance.now();
  if(IS_PLAYER){ const pv=OV[id], lat=(pv&&t<pv.until)?pv.at:undefined; const q={x:v.x!==undefined?v.x:cur.x,y:v.y!==undefined?v.y:cur.y,a:v.a!==undefined?v.a:cur.a,z:v.z!==undefined?v.z:cur.z,at:v.at!==undefined?v.at:lat,until:t+(fin?2500:60000)}; OV[id]=q; if(v.c!==undefined) o.c=v.c;
    { const pq=SHPEND.find(w=>w.o.id===id); if(pq) [pq.o,o].forEach(w=>{ w.x=q.x; w.y=q.y; w.a=q.a; w.z=q.z; if(v.c!==undefined) w.c=v.c; if(q.at!==undefined) w.at=q.at; }); }
    if(fin||t-shSend>70){ shSend=t; sendAct({type:'shape',data:{k:'mv',map:M.id,id,x:q.x,y:q.y,a:q.a,z:q.z,c:v.c,at:q.at}}); } if(fin) shLive({id,end:1}); else shLive({id,x:q.x,y:q.y,a:q.a,z:q.z,at:q.at}); }
  else { ['x','y','a','z','c'].forEach(k=>{ if(v[k]!==undefined) o[k]=v[k]; }); if(v.at!==undefined) o.at=v.at; save(fin); if(fin) shLive({id,end:1}); else shLive({id,x:o.x,y:o.y,a:o.a,z:o.z,at:o.at||null}); } }
function placeShape(t,wx,wy,free){ if(!M||M.kind!=='battle') return; if(SH().length>=40){ toast('Твърде много форми — изтрий някоя.'); return; } const h=heroAt(wx,wy); let x=clamp(wx,0,W), y=clamp(wy,0,H); if(h){ x=h.x; y=h.y; } else if(!free) [x,y]=snapHalf(x,y);
  const o={id:uid('s'),t,x,y,a:t==='c'?0:-Math.PI/2,z:SPUI.z,c:SPUI.c,by:ME().name,at:h?h.id:null};
  if(IS_PLAYER){ sendAct({type:'shape',data:{k:'sadd',map:M.id,s:o}}); SHPEND.push({map:M.id,o:Object.assign({},o),t0:Date.now(),tr:Date.now()}); SH().push(Object.assign({_p:1},o)); } else { SH().push(o); save(true); }
  selShape=o.id; syncSpellUI(); }
function delShape(id){ const L=SH(), i=L.findIndex(o=>o.id===id); if(i<0) return; { const pi=SHPEND.findIndex(w=>w.o.id===id); if(pi>=0) SHPEND.splice(pi,1); } if(IS_PLAYER) sendAct({type:'shape',data:{k:'del',map:M.id,id}}); L.splice(i,1); if(selShape===id) selShape=null; if(!IS_PLAYER) save(true); syncSpellUI(); }
/* заявка за форма от играч — записва я водещият екран */
function shapeAct(d){ if(IS_PLAYER||!d||!MAPS[d.map]||!S.maps[d.map]) return; if((S.pmode||'auto')==='off') return; const ms=S.maps[d.map], Mm=MAPS[d.map]; const L=Array.isArray(ms.shapes)?ms.shapes:(ms.shapes=[]);
  if(d.k==='sadd'){ const n=d.s; if(!validShape(n)||L.length>=40||L.some(o=>o.id===n.id)) return; L.push({id:n.id,t:n.t,x:clamp(n.x,0,Mm.W),y:clamp(n.y,0,Mm.H),a:n.a,z:n.z,c:n.c,by:String(n.by||'').slice(0,24),at:n.at&&ms.tokens.some(t=>t.id===n.at)?n.at:null}); save(true); return; }
  const o=L.find(o=>o.id===d.id); if(!o) return;
  if(d.k==='del'){ L.splice(L.indexOf(o),1); if(selShape===d.id) selShape=null; }
  else if(d.k==='mv'){ if(isFinite(d.x)&&isFinite(d.y)){ o.x=clamp(d.x,0,Mm.W); o.y=clamp(d.y,0,Mm.H); } if(isFinite(d.a)) o.a=d.a; if(isFinite(d.z)) o.z=clamp(Math.round(d.z/5)*5,5,300); if(Number.isInteger(d.c)&&SPC[d.c]) o.c=d.c; if(d.at===null) o.at=null; else if(typeof d.at==='string'&&ms.tokens.some(t=>t.id===d.at)) o.at=d.at; }
  save(true); }
function shapeHit(x,y,selOnly){ const so=selShape?shFind(selShape):null;
  if(so&&canShape()){ const g=shGeom(so), hr=handleR(), tp=tipPos(g), dp=delPos(g); if(Math.hypot(x-tp[0],y-tp[1])<=hr*1.5) return {id:so.id,part:'tip'}; if(Math.hypot(x-dp[0],y-dp[1])<=hr*1.3) return {id:so.id,part:'del'}; }
  if(selOnly) return null; const Ls=SH(); for(let i=Ls.length-1;i>=0;i--){ const o=Ls[i], gp=gripPos(o,shGeom(o)); if(Math.hypot(x-gp[0],y-gp[1])<=gripR()*1.4) return {id:o.id,part:'grip'}; } return null; }

/* ---------- Мишка / пръст: ядрото пита тези три функции преди своята обработка ---------- */
function setUT(t){ if(t&&tool!=='pan') setTool(tool); UT=t; syncTools();
  if(t==='ptr') toast(TOUCH?'Сочиш: докосни или влачи по картата. Показалецът остава там, докато не го докоснеш.':'Сочиш: кликни или влачи по картата. Показалецът остава там, докато не кликнеш върху него. Shift + мишката = лазерна показалка.'); else if(t&&t.place) toast('Кликни на картата, където започва магията ('+SPT[t.place]+', '+SPUI.z+' ф).'); }
function uiCursor(){ return UT?'crosshair':''; }
function ptrHit(x,y){ const mp=curMap(); for(const k in PTRS){ if(IS_PLAYER&&k!==CID) continue; const pp=PTRS[k]; if(pp.gone||pp.l||pp.map!==mp) continue; if(Math.hypot(x-pp.x,y-pp.y)<=ptrR()*1.6) return k; } return null; }
function uiDown(e,x,y){ clearTimeout(lpT);
  if(e.button===2&&tool!=='fog'){ laserMove('btn',x,y); return true; }
  if(e.button>0||(tool!=='pan'&&!UT)) return false;
  const battle=M.kind==='battle';
  if(UT&&UT.place){ if(battle&&canShape()) placeShape(UT.place,x,y,e.altKey); else if(!canShape()) toast('Водещият е спрял действията засега.'); setUT(null); return true; }
  if(UT==='ptr'){ if(ptrHit(x,y)===CID){ ptrRemove(CID); return true; } udrag={k:'ptr'}; ptrSend(x,y,true); return true; }
  if(battle){ const h=shapeHit(x,y,true); if(h){ if(h.part==='del'){ delShape(h.id); return true; } udrag={k:'stip',id:h.id}; return true; } }
  const tk=battle?(IS_PLAYER?playerTokAt(x,y):tokenAt(x,y)):null;
  if(!tk){ const pk=ptrHit(x,y); if(pk){ ptrRemove(pk); return true; }
    if(battle){ const h=shapeHit(x,y); if(h&&canShape()){ selShape=h.id; const g=shGeom(shFind(h.id)); udrag={k:'sobj',id:h.id,ox:x-g.x,oy:y-g.y,moved:false,sx:e.clientX,sy:e.clientY,tgtH:null}; syncSpellUI(); return true; } if(selShape&&!h){ selShape=null; syncSpellUI(); } }
    /* задържане на празно място = сигнал, който виждат всички */
    lpT=setTimeout(()=>{ if(drag&&drag.k==='pan'&&!drag.moved&&!pinch){ drag=null; cv.classList.remove('dragging'); ping(x,y); } },550); }
  return false; }
function uiMove(e,x,y){
  if(laser&&laser.by==='btn'){ laserMove('btn',x,y); return true; }
  if(!udrag&&!drag&&e.pointerType==='mouse'&&e.buttons===0){ if(e.shiftKey&&tool!=='fog') laserMove('key',x,y);   /* при мъглата Shift значи „скрий“ */ else if(laser&&laser.by==='key') laserEnd(); }
  if(!udrag) return false;
  if(udrag.k==='ptr'){ ptrSend(x,y); return true; }
  const o=shFind(udrag.id); if(!o) return true;
  if(udrag.k==='stip'){ const g=shGeom(o), v={z:clamp(Math.round(Math.hypot(x-g.x,y-g.y)/ftpx(5))*5,5,300)}; if(o.t!=='c'){ let a=Math.atan2(y-g.y,x-g.x); if(!e.altKey){ const st=Math.PI/12; a=Math.round(a/st)*st; } v.a=a; } shapeSet(o.id,v); }
  else if(udrag.k==='sobj'){ if(!udrag.moved&&Math.hypot(e.clientX-udrag.sx,e.clientY-udrag.sy)<5) return true; udrag.moved=true; shapeSet(o.id,{x:clamp(x-udrag.ox,0,W),y:clamp(y-udrag.oy,0,H),at:null}); udrag.tgtH=heroAt(x-udrag.ox,y-udrag.oy); }
  return true; }
function uiUp(e,x,y){ clearTimeout(lpT);
  if(laser&&laser.by==='btn'){ laserEnd(); return true; }
  if(!udrag) return false; const d=udrag; udrag=null;
  if(d.k==='ptr') return true;
  if(d.k==='stip'){ shapeSet(d.id,{},true); return true; }
  if(d.k==='sobj'){ const o=shFind(d.id); if(!o||!d.moved) return true; const g=shGeom(o); if(d.tgtH) shapeSet(d.id,{x:d.tgtH.x,y:d.tgtH.y,at:d.tgtH.id},true); else { let px=g.x,py=g.y; if(!(e&&e.altKey)) [px,py]=snapHalf(px,py); shapeSet(d.id,{x:px,y:py,at:null},true); } }
  return true; }
cv.addEventListener('pointercancel',()=>{ clearTimeout(lpT); udrag=null; if(laser&&laser.by==='btn') laserEnd(); });
cv.addEventListener('pointerleave',()=>{ if(laser&&laser.by==='key') laserEnd(); });
cv.addEventListener('dblclick',e=>{ if(!M||UT||tool!=='pan') return; const [x,y]=toWorld(e.clientX,e.clientY); if(M.kind==='battle'&&(tokenAt(x,y)||trapAt(x,y)||shapeHit(x,y))) return; if(hook('hover',x,y,false)) return; if(!IS_PLAYER&&M.plates&&!M.plates.none&&plateAt(M,x,y)) return; ping(x,y); });
addEventListener('keydown',e=>{ const tg=e.target&&e.target.tagName; if(tg==='INPUT'||tg==='TEXTAREA'||tg==='SELECT') return; const k=keyOf(e);
  if(!IS_PLAYER&&(e.ctrlKey||e.metaKey)&&k==='z'){ e.preventDefault(); undo(); return; }
  if(e.ctrlKey||e.metaKey||e.altKey) return;
  if(e.key==='Escape'){ if(UT) setUT(null); document.getElementById('spell').classList.remove('show'); closeAsk(); syncTools(); return; }
  if((e.key==='Delete'||e.key==='Backspace')&&selShape){ if(canShape()) delShape(selShape); return; }
  if(k==='p'){ setUT(UT==='ptr'?null:'ptr'); return; }
  if(k==='c'&&M&&M.kind==='battle'){ document.getElementById('bSpell').click(); return; } });

/* ---------- Панелът с форми и бутоните в горната лента ---------- */
function syncSpellUI(){ const box=document.getElementById('spell'); if(!box) return; const so=selShape?shFind(selShape):null, z=so?PS(so).z:SPUI.z, c=so?so.c:SPUI.c, t=UT&&UT.place?UT.place:(so?so.t:null);
  box.querySelectorAll('[data-st]').forEach(b=>b.classList.toggle('on',b.dataset.st===t)); box.querySelectorAll('[data-sz]').forEach(b=>b.classList.toggle('on',+b.dataset.sz===z)); box.querySelectorAll('[data-sc]').forEach(b=>b.classList.toggle('on',+b.dataset.sc===c)); }
function syncUiTools(){ const bp=document.getElementById('bPtr'), bs=document.getElementById('bSpell'), box=document.getElementById('spell'); if(!bp||!bs||!box) return; bp.classList.toggle('on',UT==='ptr'); bs.classList.toggle('on',box.classList.contains('show')); cv.classList.toggle('tool-ui',!!UT); syncMe(); syncSpellUI(); syncUndo(); }
/* „Аз съм…“ с портрети: плочките само избират стойност в #meSel — той си остава истинският избор */
function initMePick(){ const bx=document.getElementById('meBox'), pk=document.getElementById('mePick'), sel=document.getElementById('meSel'); if(!bx||!pk||!sel) return;
  const shut=()=>pk.classList.remove('show'), tile=(id,name,col)=>`<button class="mp ${id===(MEID||'')?'on':''}" data-me="${id}" style="--c:${col}"><i class="face" data-id="${id}">👤</i>${esc(name)}</button>`;
  bx.addEventListener('click',()=>{ if(pk.classList.contains('show')){ shut(); return; } pk.innerHTML='<h3>Аз съм…</h3><div class="mp-grid">'+PCS.map(h=>tile(h.id,h.name,h.color)).join('')+tile('','Гост',GUESTC)+'</div>'; pk.classList.add('show'); });
  pk.addEventListener('click',e=>{ const b=e.target.closest('[data-me]'); if(!b) return; shut(); sel.value=b.dataset.me; sel.dispatchEvent(new Event('change')); });
  addEventListener('pointerdown',e=>{ if(pk.classList.contains('show')&&!pk.contains(e.target)&&!bx.contains(e.target)) shut(); },true);
  addEventListener('keydown',e=>{ if(e.key==='Escape'&&pk.classList.contains('show')){ shut(); e.stopPropagation(); } },true); }
function initTools(){ const box=document.getElementById('spell'); initMePick();
  document.getElementById('spZ').innerHTML=SPZ.map(z=>`<button class="btn sm" data-sz="${z}">${z} ф</button>`).join('');
  document.getElementById('spC').innerHTML=SPC.map((c,i)=>`<button class="sw" data-sc="${i}" title="${c[0]}" style="background:${c[1]}"></button>`).join('');
  box.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; const so=selShape?shFind(selShape):null;
    if(b.dataset.st){ if(!canShape()){ toast('Водещият е спрял действията засега.'); return; } setUT(UT&&UT.place===b.dataset.st?null:{place:b.dataset.st}); }
    else if(b.dataset.sz){ SPUI.z=+b.dataset.sz; if(so&&canShape()) shapeSet(so.id,{z:SPUI.z},true); }
    else if(b.dataset.sc){ SPUI.c=+b.dataset.sc; if(so&&canShape()) shapeSet(so.id,{c:SPUI.c},true); }
    else if(b.id==='spClr'&&!IS_PLAYER){ const n=SH().length; if(n) askConfirm({icon:'✦',title:'Изчистваш всички форми?',text:(n===1?'Една форма':n+' форми')+' на тази карта. „↶ Назад“ ги връща.',yes:'Изчисти',onYes:()=>{ MS().shapes=[]; selShape=null; save(true); syncSpellUI(); toast('Формите са изчистени.'); }}); }
    else if(b.id==='ptClr'&&!IS_PLAYER){ Object.keys(PTRS).forEach(ptrRemove); }
    syncSpellUI(); });
  document.getElementById('bSpell').onclick=()=>{ box.classList.toggle('show'); if(!box.classList.contains('show')&&UT&&UT.place) setUT(null); syncTools(); };
  document.getElementById('bPtr').onclick=()=>setUT(UT==='ptr'?null:'ptr');
  document.getElementById('bUndo').onclick=undo;
  document.getElementById('meSel').addEventListener('change',e=>{ MEID=e.target.value; try{ localStorage.setItem('brorentorm_me',MEID); }catch(x){} e.target.dataset.done=''; syncMe(); e.target.blur(); const p=PTRS[CID]; if(p&&!p.gone&&!p.l) ptrSend(p.x,p.y,true); });
  syncMe(); syncUndo(); }
