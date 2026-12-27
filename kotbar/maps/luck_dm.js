/* ============================================================
   Островът на Котбар · Стаята на късмета — файлът на Водещия
   Зарежда се само на екран с ключа (вж. началото на maps/luck.js). Тук са правилата на заровете, кой зар е нареденият,
   решението, числата на спасителното хвърляне и целият панел. Екран на играч не изтегля този файл.
   Бележките, вариантите и източниците са в luck-staya.md.
   ============================================================ */
(function(){
  /* нареденият зар: на шестте му стени има само 1, 2 и 3, всяко по два пъти, на срещуположни стени */
  const CROOK=0;
  const NAME=['Западният','Средният','Източният'], NAME_G=['западния','средния','източния'];
  /* падане на подхвърлен зар върху плочата: DMG 2024, „Building a Trap“, нива 5–10, досадна опасност: DC 12–14; щетата е под таблицата, защото идва със състояние */
  const HIT={dc:13,dmg:'1d10'};
  const DL={N:'С',S:'Ю',E:'И',W:'З'};
  const hid=(i,x)=>i===CROOK?x:7-x;
  /* прекатурване: какво показват горната, южната и източната стена след бутане в посока dir; q са завъртанията на рисунката им */
  function roll(i,f,q,dir){ const t=f[0],s=f[1],e=f[2], qt=q[0],qs=q[1],qe=q[2];
    if(dir==='N') return {f:[s,hid(i,t),e],q:[qs,0,qe^1]};
    if(dir==='S') return {f:[hid(i,s),t,e],q:[0,qt,qe^1]};
    if(dir==='E') return {f:[hid(i,e),s,t],q:[0,qs^1,qt]};
    return {f:[e,s,hid(i,t)],q:[qe,qs^1,0]}; }
  /* зарът ляга в гнездо, когато ДОЛНАТА му стена има толкова точки, колкото шипа стърчат от гнездото */
  function fits(i,f,n){ return hid(i,f[0])===n; }
  const OR={};
  function orients(i){ const k=i===CROOK?1:0; if(OR[k]) return OR[k]; const seen=new Set(), out=[], q=[i===CROOK?[1,2,3]:[2,3,1]]; seen.add(q[0].join(''));
    while(q.length){ const f=q.shift(); out.push(f); for(const d in LUCK_DIR){ const nf=roll(i,f,[0,0,0],d).f; if(!seen.has(nf.join(''))){ seen.add(nf.join('')); q.push(nf); } } } return OR[k]=out; }
  /* хвърляне: вписаното число става горна стена; нареденият зар няма 4, 5 и 6 — падат се като 1, 2 и 3 */
  function landTop(i,v){ return i===CROOK?((v-1)%3)+1:v; }
  /* гнездото изхвърля зара: случайно положение измежду тези, които този зар може да заеме (при наредения — само с 1, 2 и 3) */
  function fling(i){ const O=orients(i), f=O[Math.floor(Math.random()*O.length)]; return {f:f.slice(),q:[Math.random()<.5?1:0,Math.random()<.5?1:0,Math.random()<.5?1:0]}; }
  function land(i,v){ const top=landTop(i,v); const O=orients(i).filter(f=>f[0]===top); const f=O[Math.floor(Math.random()*O.length)]||[top,top,top]; return {f:f.slice(),q:[Math.random()<.5?1:0,Math.random()<.5?1:0,Math.random()<.5?1:0]}; }

  /* най-кратките пътища на зар до свободните гнезда и до плочите: стоящият зад зара трябва да има къде да стъпи */
  function routes(i,L){ const d=L.dice[i]; const blocked=new Set(); L.dice.forEach((o,j)=>{ if(j!==i&&o.st!==3) blocked.add(o.c+','+o.r); });
    const bad=k=>LUCK_STACK.has(k)||blocked.has(k); const key=(c,r,f)=>c+','+r+','+f.join(''); const q=[[d.c,d.r,d.f,'']]; const seen=new Set([key(d.c,d.r,d.f)]); const found={};
    while(q.length){ const [c,r,f,path]=q.shift(); if(path.length>=40) continue;
      for(const dn in LUCK_DIR){ const [dx,dy]=LUCK_DIR[dn]; const nc=c+dx,nr=r+dy,pc=c-dx,pr=r-dy; if(!luckIn(nc,nr)) continue; const south=(pc===LUCK_BRIDGE_C&&(pr===LUCK_ROWS||(LUCK_BRIDGE_N&&pr===-1))); if(!luckIn(pc,pr)&&!south) continue;
        const nk=nc+','+nr; if(bad(nk)||bad(pc+','+pr)) continue; const nf=roll(i,f,[0,0,0],dn).f, p2=path+dn; const sk=luckSockAt(nc,nr);
        if(LUCK_PLATE.has(nk)){ if(!found['P'+nk]) found['P'+nk]={plate:1,c:nc,r:nr,path:p2}; continue; }
        if(sk){ /* гнездо: или ляга, или го изхвърля — път през него няма */ if(fits(i,nf,sk.n)&&!found['S'+sk.n]) found['S'+sk.n]={n:sk.n,c:nc,r:nr,path:p2}; continue; }
        const kk=key(nc,nr,nf); if(seen.has(kk)) continue; seen.add(kk); q.push([nc,nr,nf,p2]); } }
    return found; }
  function pathTxt(p){ return p.split('').map(ch=>DL[ch]).join(' '); }
  function cellTxt(c,r){ return 'колона '+(c+1)+', ред '+(r+1); }

  /* последното падане на зар: щетата стои тук, на екрана на Водещия, а не в общото състояние */
  const rolls={}; let last='', out='';
  /* последното изхвърляне: долната стена стои само тук, на екрана на Водещия */
  function threw(i,n,f){ out=`Последно изхвърляне: <b>${NAME_G[i]} зар</b> от гнездото с ${n} ${n===1?'шип':'шипа'} — отдолу беше <b>${hid(i,f[0])}</b> (отгоре ${f[0]}). Пада на случайно място с случайна стена; стоящите до него хвърлят Ловкост.`; }
  function hitRoll(p){ return rolls[p.id]||(rolls[p.id]=roll2(HIT.dmg)); }
  function roll2(expr){ const R=window.roll?window.roll(expr):null; return R||{total:5,rolls:[5]}; }
  function hitSpec(p){ return {icon:'🎲',name:p.out?'Зарът пада на масата':'Зарът пада на плочата',col:'#d9cdb0',ab:'Ловкост',dc:HIT.dc,dmg:HIT.dmg,dt:'удар',half:false,logDc:false,total:hitRoll(p).total,
    eff:(p.out?'Гнездото изхвърли зара. Хвърлят стоящите до мястото, където пада.':'Хвърлят стоящите до плочата.')+' <b>Провал:</b> щетата и Повален. <b>Успех:</b> отскача навреме, нищо.'}; }
  function hitFire(p){ const ms=MS(); const R=hitRoll(p); delete rolls[p.id]; const fail=[], ok=[]; (p.targets||[]).forEach(tg=>{ const t=ms.tokens.find(o=>o.id===tg.id); if(t) (tg.res?ok:fail).push(t); });
    fail.forEach(t=>{ setCond(t,'prone',1); if(t.type==='npc'&&t.max>0&&t.hp!=null) setHp(t.id,Math.max(0,t.hp-R.total)); });
    pushFx('luck_hit',p.x,p.y,{f:fail.map(t=>t.id),s:ok.map(t=>t.id)});
    last=fail.length?`Последно падане: <b>${R.total}</b> удар и Повален — ${fail.map(t=>esc(t.name)).join(', ')}.${ok.length?' Отскочиха: '+ok.map(t=>esc(t.name)).join(', ')+'.':''}`:`Последно падане: всички отскочиха (${ok.map(t=>esc(t.name)).join(', ')}).`;
    log(`🎲 Зарът пада на ${p.out?'масата':'плочата'}: ${fail.length?fail.map(t=>esc(t.name)).join(', ')+' — на земята':'никой не е засегнат'}${fail.length&&ok.length?'; '+ok.map(t=>esc(t.name)).join(', ')+' отскача'+(ok.length>1?'т':''):''}.`,fail.length?'warn':'good'); }

  /* ---------- панелът ---------- */
  const ST=['на плочата си, непипнат','в игра','в гнездо','прибран от Къщата'];
  function dieLine(i,L){ const d=L.dice[i]; const air=L.toss&&L.toss.i===i; const crook=i===CROOK;
    let h=`<div id="luckDie${i}" style="margin:8px 0;padding:8px;border-radius:8px;background:rgba(255,255,255,${luckSel===i?'.09':'.04'})">`;
    h+=`<div class="row" style="align-items:center;gap:6px"><span style="flex:1;min-width:0"><b>${NAME[i]} зар</b>${crook?' · <b style="color:#ffcf8a">нареденият</b>':' · честен'}<br><span class="muted">${cellTxt(d.c,d.r)} · ${air?'във въздуха':ST[d.st]}</span></span><button class="btn sm${luckSel===i?' on':''}" id="luckSel${i}" onclick="luckSelect(${i})">${luckSel===i?'✓ избран':'избери'}</button></div>`;
    if(d.st===3) return h+'</div>';
    if(!air) h+=`<p style="margin:6px 0 0" id="luckFace${i}">Отгоре <b>${d.f[0]}</b> · юг ${d.f[1]} · изток ${d.f[2]} · <b>отдолу ${hid(i,d.f[0])}</b></p>`;
    if(d.st===0&&!air&&!L.done) h+=`<p class="muted" style="margin:4px 0 0">Първото докосване го подхвърля даром (не се брои за бутане).</p>`;
    if(d.st===1&&!air&&!L.done){ const R=routes(i,L); const socks=LUCK_SOCK.filter(s=>luckDieAt(L,s.c,s.r,-1)<0||luckDieAt(L,s.c,s.r,-1)===i);
      const here=luckSockAt(d.c,d.r); if(here) h+=`<p style="margin:4px 0 0;color:#ff9a7a">Стои върху гнездото с ${here.n} ${here.n===1?'шип':'шипа'} и не ляга: отдолу е ${hid(i,d.f[0])}. (Останало от стара игра — избутай го или нека Къщата го прибере.)</p>`;
      socks.filter(s=>!(here&&here.n===s.n)).forEach(s=>{ const p=R['S'+s.n]; h+=`<p style="margin:4px 0 0" id="luckRoute${i}_${s.n}">→ гнездо с ${s.n} ${s.n===1?'шип':'шипа'}: ${p?`<b>${p.path.length}</b> ${p.path.length===1?'бутане':'бутания'} · <span style="letter-spacing:1px">${pathTxt(p.path)}</span>`:(s.n===2?'само през плочата пред коридора (хвърляне)':'<span class="muted">няма път без плоча</span>')}</p>`; });
      const pl=Object.keys(R).filter(k=>R[k].plate).map(k=>R[k]).sort((a,b)=>a.path.length-b.path.length)[0]; if(pl) h+=`<p class="muted" style="margin:4px 0 0">Най-близка плоча: ${pl.path.length} · ${pathTxt(pl.path)}</p>`; }
    if(luckSel===i&&!L.done&&!air){
      if(d.st===0) h+=`<div class="row" style="margin-top:6px"><button class="btn sm" id="luckTouch" onclick="luckPush(${i},'N',{dm:1})">🎲 Докоснат е — подхвърли го</button></div>`;
      if(d.st===1){ h+=`<div class="row" style="margin-top:6px">`+['N','W','E','S'].map(k=>`<button class="btn sm" id="luckP${k}" onclick="luckPush(${i},'${k}',{dm:1})">${({N:'↑ север',S:'↓ юг',E:'→ изток',W:'← запад'})[k]}</button>`).join('')+`</div>`;
        h+=`<div class="row" style="margin-top:4px"><button class="btn sm" id="luckTake" onclick="luckHouseTake(${i})">🐾 Къщата го прибира (едно око)</button></div>`; } }
    return h+'</div>'; }
  function nextTxt(L){ if(L.done>0) return 'Заровете са наредени. Изходът е свободен; наградата е отбелязана долу.'; if(L.done<0) return 'Къщата прибра заровете. Групата продължава без наградата; дългът е отбелязан долу.';
    if(L.toss) return `Зарът е във въздуха. <b>${L.toss.who?esc(L.toss.who):'Играч'}</b> хвърля истински d6 на масата; впиши резултата горе.`;
    const loose=L.dice.map((d,i)=>i).filter(i=>L.dice[i].st<2), seated=3-loose.length; if(L.dice.every(d=>d.st===0)) return 'Никой зар не е пипнат. Остави ги да разглеждат: шиповете в гнездата, пробитите точки по заровете, лапите по плочите, тъмните очи в северния край.';
    return `Наредени: <b>${seated}</b> от 3. Пътищата за всеки зар са изписани при него (С/Ю/И/З = накъде тръгва зарът; бутащият стои от обратната страна).`; }
  function panel(){ const L=luckL(); if(!L) return ''; const lit=luckLit(L), full=Math.floor(lit+1e-9), per=L.tempo||0, toNext=per?per-(L.n%per):0;
    let h=`<div class="card" id="luckCard"><div class="zhead"><div class="ticon">🎲</div><div class="tname">Стаята на късмета — ${L.done>0?'групата спечели':L.done<0?'Къщата спечели':'играта върви'}</div></div>`;
    h+=`<p id="luckNext"><b>Сега:</b> ${nextTxt(L)}</p>`;
    /* хвърляне */
    if(L.toss){ const ti=L.toss.i; h+=`<div id="luckTossBox" style="margin:8px 0;padding:10px;border-radius:8px;background:rgba(232,197,108,.14);border:1px solid rgba(232,197,108,.5)"><p style="margin:0 0 6px"><b>Хвърляне · ${NAME[ti].toLowerCase()} зар</b>${L.toss.who?' · хвърля '+esc(L.toss.who):''}${L.toss.free?' · първо докосване':''}</p><div class="row">`+[1,2,3,4,5,6].map(v=>`<button class="btn" id="luckT${v}" style="min-width:38px" onclick="luckTossLand(${v})">${v}</button>`).join('')+`<button class="btn sm" id="luckTR" onclick="luckTossRandom()">наслуки</button></div>`+
      `<p class="muted" style="margin:6px 0 0">${ti===CROOK?'Това е нареденият зар: 4, 5 и 6 падат като 1, 2 и 3. Не го казвай — нека видят, че картата показва друго число.':'Честен зар: вписаното число остава отгоре.'} След падането стоящите до плочата хвърлят Ловкост.</p></div>`; }
    /* часовникът */
    h+=`<p id="luckClockLine"><b>Очите на Къщата:</b> ${full} от ${LUCK_EYE_N} · бутания <b>${L.n}</b>${per&&!L.done?` · следващото око след ${toNext}`:''}${per?'':' · часовникът е спрян'}</p>`;
    if(!L.done) h+=`<div class="row"><button class="btn sm" id="luckCm" onclick="luckClock(-${per||1})">− око</button><button class="btn sm" id="luckCp" onclick="luckClock(${per||1})">+ око</button><span class="muted" style="align-self:center">око на всеки</span>`+[10,12,15,0].map(v=>`<button class="btn sm${per===v?' on':''}" id="luckTempo${v}" onclick="luckSetTempo(${v})">${v||'спрян'}</button>`).join('')+`</div>`;
    if(last) h+=`<p id="luckLast">${last}</p>`;
    if(out) h+=`<p id="luckOut">${out}</p>`;
    /* заровете */
    h+=[0,1,2].map(i=>dieLine(i,L)).join('');
    /* наградата */
    if(L.done>0) h+=`<div id="luckBoon" style="margin:8px 0;padding:10px;border-radius:8px;background:rgba(120,220,190,.14);border:1px solid rgba(120,220,190,.5)"><p style="margin:0 0 6px"><b>🎲 „Хвърлям с Барона“ — спечелено.</b> Веднъж в Арената групата избира следващия под (бутоните за избор на под в панела на Арената).</p><div class="row"><button class="btn sm${L.used?' on':''}" id="luckUsed" onclick="luckBoonUse(${L.used?'false':'true'})">${L.used?'✓ използвано — върни':'Отбележи като използвано'}</button></div></div>`;
    if(L.done<0) h+=`<div id="luckBoon" style="margin:8px 0;padding:10px;border-radius:8px;background:rgba(255,140,90,.14);border:1px solid rgba(255,140,90,.5)"><p style="margin:0 0 6px"><b>🎲 Барона хвърля срещу тях.</b> Веднъж в Арената ти избираш следващия под срещу групата (предложение — чака решението на Георги).</p><div class="row"><button class="btn sm${L.used?' on':''}" id="luckUsed" onclick="luckBoonUse(${L.used?'false':'true'})">${L.used?'✓ платено — върни':'Отбележи като платено'}</button></div></div>`;
    h+=`<div class="row"><button class="btn sm" id="luckRs" onclick="luckResetAsk()">↺ Нова игра</button></div>`;
    h+=`<details id="luckHow"><summary>Как се решава</summary>`+
      `<p><b>Целта.</b> Трите зара да легнат в трите гнезда, преди да светнат шестте очи в северния край на масата.</p>`+
      `<p><b>Правилото на гнездата.</b> От дъното на всяко гнездо стърчат шипове: 1, 2 или 3. Точките на заровете са пробити дупки. Зар ляга само ако <b>долната</b> му стена има толкова дупки, колкото са шиповете. Играчите гледат горната стена — а решава тази, която не виждат.</p>`+
      `<p><b>Неуцелен зар.</b> Ако долната стена не пасва, гнездото го изхвърля: шиповете го отблъскват, зарът излита и пада на случайно свободно място по масата (никога във водата, върху кула, плоча, гнездо, друг зар или герой, нито в коридора и по самия ръб) със случайна стена отгоре — при наредения пак само 1, 2 или 3. Мястото и стената ги тегли този екран. Бутането се брои, око не светва. Стоящите в съседните клетки на мястото, където пада, хвърлят Ловкост както при плочата. Какво е било отдолу, пише в реда „Последно изхвърляне“ — само тук.</p>`+
      `<p><b>Двата честни зара.</b> Срещуположните стени дават сбор 7: за гнездото с 1 шип отгоре трябва да е 6, за 2 шипа — 5, за 3 шипа — 4.</p>`+
      `<p><b>Нареденият зар (${NAME_G[CROOK]}).</b> Има само 1, 2 и 3, всяко на две срещуположни стени. Затова ляга, когато отгоре е същото число като шиповете — и така подлъгва: който го е наредил пръв, решава, че правилото е „горното число = шиповете“, и после честните зарове отказват. Издава го това, че никога не показва 4, 5 или 6 и че при две бутания в една посока отгоре се връща същото число. При хвърляне вписаните 4, 5, 6 падат като 1, 2, 3.</p>`+
      `<p><b>Бутане.</b> Герой до зара (в съседната клетка по права) го бута право напред; зарът се прекатурва една клетка. Кулите от жетони, другите зарове и съществата го спират. През ръба — пада във водата; Къщата го връща на плочата му и взима цяло око. Играчите бутат от своя екран (докосват зара); ти — с избор на зара и стрелките.</p>`+
      `<p><b>Плочите с лапа.</b> Зар, който стъпи на плоча, се подхвърля: играч хвърля истински d6, ти вписваш числото и то става горна стена (страничните са случайни). При падането стоящите в съседните клетки хвърлят Ловкост DC ${HIT.dc}; провал — ${HIT.dmg} удар и Повален. Трите зара започват върху плочи: първото докосване ги подхвърля даром.</p>`+
      `<p><b>Трите гнезда.</b> <b>3 шипа</b> (на западния ръб) — само с умение: търкаляне по права и завои. <b>1 шип</b> (в нишата горе вляво) — с умение по ред 4, или с късмет: плочата е две клетки на юг от него, а две бутания на север обръщат горната стена отдолу — значи на плочата трябва да падне 1 (при наредения зар — хвърлено 1 или 4). <b>2 шипа</b> (в коридора горе вдясно) — само с късмет: влиза се единствено през плочата в източния край, а четири бутания на запад връщат зара в същото положение. Честният зар трябва да падне с 5 отгоре (1 от 6), нареденият — с 2 (хвърлено 2 или 5: 1 от 3). Който е разбрал кой зар е нареденият, праща него в коридора. С грешна стена в края на коридора гнездото го изхвърля — затова, ако числото на плочата не е нужното, по-евтино е зарът да се свали от плочата и да се върне на нея (две бутания, ново хвърляне), отколкото да се вкара в коридора.</p>`+
      `<p><b>Заклещен зар.</b> С грешна стена в гнездото зарът вече не остава там — изхвърля го. Заклещване остава възможно само ако зарът е оставен насред коридора (оттам се бута единствено на запад, освен ако герой не е влязъл в коридора преди него), ако е избутан до ръба на масата (от ръба не се връща навътре) или ако е затиснат между кули. Тогава, ако играчите поискат (или ти решиш), Къщата го прибира: връща се на плочата си непипнат и светва едно око.</p>`+
      `<p><b>Часовникът.</b> Всяко бутане се брои; на всеки ${per||LUCK_TEMPO} светва око. Шест очи — Къщата прибира ненаредените зарове. Най-краткото чисто решение е около 40 бутания; ${(per||LUCK_TEMPO)*LUCK_EYE_N} оставят място за грешки и за няколко хвърляния в коридора. Скоростта се сменя с бутоните горе.</p>`+
      `<p><b>Ако поискат проверка.</b> Не давай правилото; давай какво се вижда. Оглед на гнездо отблизо: шиповете са изгладени на върха, като от много лягания. Оглед на зар: дупките са дълбоки колкото шиповете са високи. Вдигане или надзъртане под зар (Атлетика за двама, средна трудност по твоя преценка; или огледало, магия, фамилиар): вижда се долната стена. Тежест на наредения зар: същата — не е зареден с тежест, сбъркани са точките.</p></details>`;
    return h+`</div>`; }

  /* слой върху картата, само при Водещия: долната стена на всеки зар и кой е нареденият */
  function overlay(now,L,g){ ctx.save(); ctx.textAlign='center'; ctx.textBaseline='middle'; const w=g.cw;
    L.dice.forEach((d,i)=>{ if(d.st===3||(L.toss&&L.toss.i===i)) return; const [x,y]=luckXY(d.c,d.r); const bx=x+w*.34, by=y+w*.36; ctx.fillStyle='rgba(12,16,18,.82)'; ctx.beginPath(); ctx.arc(bx,by,w*.17,0,7); ctx.fill(); ctx.strokeStyle=i===CROOK?'rgba(255,207,138,.95)':'rgba(255,255,255,.5)'; ctx.lineWidth=w*.025; ctx.stroke();
      ctx.fillStyle=i===CROOK?'#ffcf8a':'#e9e4d6'; ctx.font=`700 ${Math.round(w*.22)}px system-ui,sans-serif`; ctx.fillText(String(hid(i,d.f[0])),bx,by+w*.01); });
    ctx.restore(); }

  window.LUCK_DM={CROOK,HIT,hid,roll,fits,land,fling,threw,landTop,orients,routes,panel,overlay,hitSpec,hitFire};
})();
