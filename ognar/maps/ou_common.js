/* ============================================================
   Залата на Огнар · Общото за осемте външни места (gate, yard, ring, field, cliff, water, pens, mound).
   Зарежда се след maps/ognar_common.js и преди самите места (виж maps/levels.js). Имената тук започват с ou / OU_.
   Какво дава:
   · хората на външните места (ou01–ou09) — само видимото; имената и бележките са в maps/ou_dm.js (само при Водещия);
   · терена на място като мрежа от клетки (ouGrid) — кое е проходимо и кое не;
   · куките, с които ход на играч спира пред непроходимо поле (ouHooks);
   · при Водещия: слой „Терен“ върху картата и карта с размера на мястото в раздел „Хора“.
   На екран на играч оттук не излиза нищо: нито слоят, нито надписи, нито числа.

   Знаци в терена (един знак = една клетка по 5 фута):
     .  проходимо          #  непроходимо (стена, ограда, скала, камък)      ^  пропаст / ръб (непроходимо)
     ~  вода (влиза се — плува се)      c  отвесна скала (катери се; една клетка нагоре по картината = 5 фута височина)
     v  дъно на вкопана площадка (проходимо, по-ниско)      s  място за гледащи (проходимо)
   ============================================================ */

/* ---------- Хората на външните места: само видимото (образ и едрина). p:null = временен образ от look, докато дойде листът с портрети. ---------- */
const OU_FACES='assets/out_faces.webp';   // лист с портрети 3 × 3 (клетка 256), изрязан с assets/src/out_faces.py; хората са p:0…8. С null се рисува временен образ.
if(OU_FACES) ogSheet('out',{src:OU_FACES,cols:3,cell:256});
ogPeople([
  {id:'ou01',sheet:'out',p:OU_FACES?0:null,sz:1.15,look:{skin:'#a39d94',hair:'#3a332c',gol:1,cl:'#5d4a34',braid:1}},
  {id:'ou02',sheet:'out',p:OU_FACES?1:null,sz:1.05,look:{skin:'#b4aca2',hair:'#2c2622',cl:'#4e4a44'}},
  {id:'ou03',sheet:'out',p:OU_FACES?2:null,sz:1.15,look:{skin:'#a8a29a',hair:'#2a2420',gol:1,cl:'#8a6a3a',braid:1}},
  {id:'ou04',sheet:'out',p:OU_FACES?3:null,sz:.85, look:{skin:'#c9a184',hair:'#e4e0d6',cl:'#6a5a3c',braid:1}},
  {id:'ou05',sheet:'out',p:OU_FACES?4:null,sz:1,   look:{skin:'#cfa98c',hair:'#a9a59c',cl:'#5c6470'}},
  {id:'ou06',sheet:'out',p:OU_FACES?5:null,sz:1,   look:{skin:'#b98a66',hair:null,cl:'#3f4a52'}},
  {id:'ou07',sheet:'out',p:OU_FACES?6:null,sz:1.15,look:{skin:'#97a0a6',hair:'#1e2226',gol:1,cl:'#3c4c54',braid:1}},
  {id:'ou08',sheet:'out',p:OU_FACES?7:null,sz:1,   look:{skin:'#d0a582',hair:'#6a4628',cl:'#8a7a5c'}},
  {id:'ou09',sheet:'out',p:OU_FACES?8:null,sz:1,   look:{skin:'#c4a68c',hair:'#dcd8cc',cl:'#55604a'}}
],'ou_dm');

/* ---------- Теренът ---------- */
const OU_T={};                                                    // id → {cols,rows,g:[низове]}
const OU_BLOCK='#^';
/* ouGrid(cols,rows,основа,операции) → масив от низове. Операциите се прилагат по ред (следващата пише върху предишната); мерките са в клетки (може дробни),
   клетка се брои вътре, ако центърът ѝ е вътре:
     ['#','R',c0,r0,c1,r1]          правоъгълник
     ['#','P',[[c,r],…]]            многоъгълник
     ['#','O',cx,cy,r0,r1,(sy)]     пръстен между радиуси r0 и r1 (r0=0 — кръг); sy сплесква по вертикала (елипса)
     ['#','L',[[c,r],…],дебелина]   начупена линия (ограда, зид): клетките, чийто център е на по-малко от дебелина/2 от нея
     ['#','C',[[c,r],…]]            отделни клетки */
function ouGrid(cols,rows,base,ops){ const g=[]; for(let r=0;r<rows;r++) g.push(new Array(cols).fill(base||'.'));
  const inP=(x,y,p)=>{ let c=false; for(let i=0,j=p.length-1;i<p.length;j=i++){ const xi=p[i][0],yi=p[i][1],xj=p[j][0],yj=p[j][1]; if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi)) c=!c; } return c; };
  const dSeg=(x,y,a,b)=>{ const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy; let t=l?((x-a[0])*dx+(y-a[1])*dy)/l:0; t=Math.max(0,Math.min(1,t)); return Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t); };
  (ops||[]).forEach(o=>{ const ch=o[0], k=o[1];
    if(k==='C'){ o[2].forEach(p=>{ if(g[p[1]]&&p[0]>=0&&p[0]<cols) g[p[1]][p[0]]=ch; }); return; }
    for(let r=0;r<rows;r++) for(let c=0;c<cols;c++){ const x=c+.5, y=r+.5; let hit=false;
      if(k==='R') hit=x>=o[2]&&x<o[4]&&y>=o[3]&&y<o[5];
      else if(k==='P') hit=inP(x,y,o[2]);
      else if(k==='O'){ const d=Math.hypot(x-o[2],(y-o[3])/(o[6]||1)); hit=d>=o[4]&&d<o[5]; }
      else if(k==='L'){ const w=(o[3]||1)/2; for(let i=1;i<o[2].length&&!hit;i++) hit=dSeg(x,y,o[2][i-1],o[2][i])<w; }
      if(hit) g[r][c]=ch; } });
  return g.map(a=>a.join('')); }
function ouTerrain(id,g){ OU_T[id]={cols:g[0].length,rows:g.length,g}; return g; }
function ouCh(id,c,r){ const T=OU_T[id]; if(!T||r<0||c<0||r>=T.rows||c>=T.cols) return '^'; return T.g[r][c]; }
function ouBlockedCR(id,c,r){ return OU_BLOCK.includes(ouCh(id,c,r)); }
/* непроходимото като правоъгълници в пиксели — за полето block на ogPlace (данни за мястото и за бъдещите игри) */
function ouRects(g,cw){ const out=[]; g.forEach((row,r)=>{ let c=0; while(c<row.length){ if(!OU_BLOCK.includes(row[c])){ c++; continue; } let e=c; while(e<row.length&&OU_BLOCK.includes(row[e])) e++; out.push([c*cw,r*cw,e*cw,(r+1)*cw]); c=e; } }); return out; }
/* началните места на героите: списък от клетки [колона, ред] */
function ouStart(cells,cols,rows){ return i=>{ const p=cells[i%cells.length]; return [(p[0]+.5)/cols,(p[1]+.5)/rows]; }; }

/* ---------- Ход на играч и непроходимото.
   Ядрото има куката block(t,key,c,r): пулчето спира на полето преди непроходимото. За по-старо ядро без нея остава резервният път — спира върху полето (stopAt) и веднага се връща на предишното (arrived).
   Водещият влачи свободно — за него преграда няма. ---------- */
let ouNat=null;
function ouNative(){ if(ouNat==null){ try{ ouNat=/hook\('block'/.test(applyPlayerMove.toString()); }catch(e){ ouNat=false; } } return ouNat; }
function ouStops(c,r){ return !!(M&&OU_T[M.id]&&ouBlockedCR(M.id,c,r)); }
let ouTerrOn=false;
function ouTerrToggle(){ if(IS_PLAYER) return; ouTerrOn=!ouTerrOn; buildTraps(); }
const OU_COL={'#':'rgba(235,70,60,.34)','^':'rgba(150,80,235,.34)','~':'rgba(70,160,255,.2)','c':'rgba(255,196,70,.24)','v':'rgba(110,235,150,.22)','s':'rgba(255,255,255,.2)'};
const OU_LEG=[['#','непроходимо'],['^','пропаст'],['~','вода'],['c','отвесна скала'],['v','вкопано дъно'],['s','за гледащи']];
function ouDrawTerr(){ if(IS_PLAYER||!ouTerrOn) return; const P=ogP(), T=P&&OU_T[P.id]; if(!T) return; const cw=P.cw; ctx.save();
  for(let r=0;r<T.rows;r++){ const row=T.g[r]; for(let c=0;c<T.cols;c++){ const col=OU_COL[row[c]]; if(!col) continue; ctx.fillStyle=col; ctx.fillRect(c*cw+1,r*cw+1,cw-2,cw-2); } }
  ctx.restore(); }
function ouPanel(){ const P=ogP(), T=P&&OU_T[P.id]; if(!P||!T) return ''; const A=AREAS[P.id]||{}; const has={}; T.g.forEach(row=>{ for(const ch of row) has[ch]=1; });
  return `<h4>Мястото</h4><div class="card" id="ouCard"><div class="kv"><div>Размер</div><div>${T.cols} × ${T.rows} клетки (${T.cols*5} × ${T.rows*5} фута)</div>`+
    (A.form?`<div>Терен</div><div>${esc(A.form)}</div><div>Игра</div><div>${typeof hubGame==='function'&&hubGame(P.id)?esc(hubGame(P.id).name||'има'):'гнездото е празно'}</div>`:'')+`</div>`+
    `<div class="row"><button class="btn sm ${ouTerrOn?'on':''}" id="ouTerrB" onclick="ouTerrToggle()">Терен върху картата (само при теб)</button></div>`+
    (ouTerrOn?`<p class="muted" style="margin:8px 0 0">${OU_LEG.filter(l=>has[l[0]]).map(l=>`<span style="display:inline-block;width:11px;height:11px;border-radius:2px;vertical-align:-1px;background:${OU_COL[l[0]].replace(/[\d.]+\)$/,'.85)')}"></span> ${l[1]}`).join(' · ')}</p>`:'')+
    `<p class="muted" style="margin:8px 0 0">Ход на играч спира пред непроходимо поле. Ти местиш свободно.</p></div>`; }
/* куките на едно външно място; X = своите куки на мястото (drawGround, drawUnder, …) */
function ouHooks(X){ X=X||{}; return Object.assign({},X,{
  block(t,key,c,r){ if(!ouStops(c,r)) return false; return ouCh(M.id,c,r)==='^'?'нататък е ръбът.':true; },   // решава се по колона и ред (ключът може да е празен); низът става причината в съобщението
  stopAt(t,key,c,r){ if(X.stopAt&&X.stopAt(t,key,c,r)) return true; return !ouNative()&&ouStops(c,r); },
  arrived(t,info){ if(X.arrived) X.arrived(t,info); if(IS_PLAYER||!info||info.by!=='player'||ouNative()) return; const cr=cellOfXY(t.x,t.y); if(!cr||!ouStops(cr[0],cr[1])||!info.from||info.from===info.key) return;
    const b=keyCR(info.from); if(ouStops(b[0],b[1])) return; moveTokTo(t,info.from); delete t.walk; if(MS().trails) delete MS().trails[t.id]; pushFx('pmsg',t.x,t.y,{txt:`${t.name} спира — оттук не се минава.`}); save(true); },
  drawUnder(now){ ouDrawTerr(); if(X.drawUnder) X.drawUnder(now); },
  panel(){ return ouPanel()+(X.panel?(X.panel()||''):''); }
}); }

/* ---------- Помощници за тълпата (мерките са в клетки). h е помощникът на общата част (h.spot, h.R, h.cw).
   pd / pn — вероятността мястото да е заето денем / вечер. Фигура върху непроходимо поле не се слага. ---------- */
function ouFace(x,y,tx,ty){ return Math.atan2(tx-x,-(ty-y)); }
function ouPut(h,id,cx,cy,a,pd,pn,sc){ const d=h.R()<pd?1:0, n=h.R()<(pn||0)?1:0, j1=(h.R()-.5)*.3, j2=(h.R()-.5)*.3, ja=(h.R()-.5)*.5, kid=h.R()<.12;
  const x=cx+j1, y=cy+j2; if((!d&&!n)||ouBlockedCR(id,Math.floor(x),Math.floor(y))) return; h.spot(x*h.cw,y*h.cw,a+ja,d,n,sc||(kid?.64:0)); }
/* редица между две точки; look = [колона, ред], към които гледат, или ъгъл */
function ouLine(h,id,c0,r0,c1,r1,cnt,look,pd,pn){ for(let i=0;i<cnt;i++){ const t=cnt>1?i/(cnt-1):.5, x=c0+(c1-c0)*t, y=r0+(r1-r0)*t; ouPut(h,id,x,y,Array.isArray(look)?ouFace(x,y,look[0],look[1]):look,pd,pn); } }
/* дъга около точка, с лице към нея; ъглите са в градуси по часовника от север */
function ouArc(h,id,cx,cy,rad,a0,a1,cnt,pd,pn){ for(let i=0;i<cnt;i++){ const a=(a0+(a1-a0)*(cnt>1?i/(cnt-1):.5))*Math.PI/180, x=cx+Math.sin(a)*rad, y=cy-Math.cos(a)*rad; ouPut(h,id,x,y,ouFace(x,y,cx,cy),pd,pn); } }
/* групичка в кръг, с лице един към друг */
function ouBunch(h,id,cx,cy,cnt,rad,pd,pn){ const a0=h.R()*6.283; for(let i=0;i<cnt;i++){ const a=a0+i*6.283/cnt, x=cx+Math.sin(a)*rad, y=cy-Math.cos(a)*rad; ouPut(h,id,x,y,ouFace(x,y,cx,cy),pd,pn); } }
