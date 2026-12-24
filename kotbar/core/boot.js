/* ---------- Стартиране: ключ → нива → игра → връзка ---------- */
/* горната лента: икона + надпис; при тесен екран надписите се свиват, за да не се скрият бутоните под страничния панел */
function splitLab(el,text){ if(!el) return; const t=String(text==null?el.textContent:text).trim(); const i=t.indexOf(' '); const ic=i>0?t.slice(0,i):t, tx=i>0?t.slice(i+1):''; const h=tx?`<i class="ic">${ic}</i><span class="tl">${tx}</span>`:`<i class="ic">${ic}</i>`; if(el.innerHTML!==h) el.innerHTML=h; if(!el.dataset.tt){ el.dataset.tt=el.title?'1':'0'; } if(el.dataset.tt!=='1') el.title=t; el.setAttribute('aria-label',t); fitTopbar(); }
/* накъде още има карти: краят на лентата избледнява */
function fitMaps(){ const ms=document.getElementById('mapSwitch'); if(!ms) return; ms.classList.toggle('ml',ms.scrollLeft>3); ms.classList.toggle('mr',ms.scrollLeft+ms.clientWidth<ms.scrollWidth-3); }
function fitTopbar(){ const tb=document.getElementById('topbar'); if(!tb||!tb.clientWidth) return; const ms=document.getElementById('mapSwitch'), L=['c1','c2','c3','c4']; tb.classList.remove(...L);
  /* картите се свиват и се превъртат настрани; надписите на бутоните се прибират, докато картите се видят целите, а втори ред има само ако иначе нещо остава извън екрана */
  for(const c of L){ const over=tb.scrollWidth>tb.clientWidth+1, cut=c!=='c4'&&!!ms&&ms.scrollWidth>ms.clientWidth+1; if(!over&&!cut) break; tb.classList.add(c); }
  if(ms){ const on=ms.querySelector('.on'); if(on){ const a=on.getBoundingClientRect(), b=ms.getBoundingClientRect(); if(a.left<b.left||a.right>b.right) ms.scrollLeft+=a.left+a.width/2-b.left-b.width/2; } fitMaps(); }
  /* височината на лентата (на телефон е на няколко реда): по нея се нареждат съобщенията и „Събери“ */
  const h=tb.offsetHeight; if(h&&h!==fitTopbar.h){ fitTopbar.h=h; document.documentElement.style.setProperty('--tbh',h+'px'); if(typeof M!=='undefined'&&M&&typeof userMoved!=='undefined'&&!userMoved&&vw) fit(); } }
/* нивата: списъкът е в maps/levels.js; ?add=име1,име2 добавя още файлове от maps/ (за разработка на ново ниво) */
/* файл, който не се изтегли (слаба връзка), се опитва още два пъти */
function loadScript(src,tries){ tries=tries||1; return new Promise(res=>{ const go=n=>{ const s=document.createElement('script'); s.src=src+(n>1?(src.includes('?')?'&':'?')+'r='+n:''); s.onload=()=>res(true); s.onerror=()=>{ s.remove(); console.warn('не се зареди',src); if(n<tries) setTimeout(()=>go(n+1),700*n); else res(false); }; document.head.appendChild(s); }; go(1); }); }
async function loadLevels(){ const add=(new URLSearchParams(location.search).get('add')||'').split(',').map(s=>s.trim()).filter(Boolean); const list=(window.LEVELS||(TPL?[]:['hub'])).concat(add).filter((v,i,a)=>/^[A-Za-z0-9_-]+$/.test(v)&&a.indexOf(v)===i);
  const miss=[]; for(const id of list){ if(!(await loadScript('maps/'+id+'.js?v='+(window.BUILD||'0'),3))) miss.push(id); } if(!TPL&&!MAPS.hub) throw new Error('липсва maps/hub.js');
  /* храм, който още няма нито една карта: празна сцена с името му, за да тръгне страницата */
  if(TPL&&!MAP_ORDER.length) registerMap({id:'_wait',kind:'scene',order:0,tab:TPL.title,title:TPL.title,kicker:TPL.sub,sub:'Тук още няма карти.',W:1600,H:900,gridPx:64,grid:false,hide:['grid','ruler','spell','edit','3d','light','pown','mobs','tokens'],start:i=>[-.5-(i%4)*.1,-.5],
    img:'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><defs><radialGradient id="g" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#1c2028"/><stop offset="1" stop-color="#07080b"/></radialGradient></defs><rect width="1600" height="900" fill="url(#g)"/></svg>')});
  return miss; }
async function boot(){
  await checkKey(); if(IS_PLAYER) document.body.classList.add('player');
  const miss=await loadLevels();
  document.getElementById('bGrid').onclick=toggleGrid; document.getElementById('bFog').onclick=()=>setTool('fog'); document.getElementById('bRuler').onclick=()=>setTool('ruler'); document.getElementById('bEdit').onclick=()=>setTool('edit'); document.getElementById('bFit').onclick=()=>{ resize(); fit(); }; document.getElementById('b3D').onclick=toggle3D; document.getElementById('bPM').onclick=cyclePM; document.getElementById('bLight').onclick=toggleLight; document.getElementById('bSound').onclick=toggleSound;
  document.getElementById('sideToggle').onclick=()=>{ document.getElementById('side').classList.toggle('hidden'); document.body.classList.toggle('sidehidden',document.getElementById('side').classList.contains('hidden')); if(!userMoved) setTimeout(fit,260); };
  document.getElementById('bPlayerWin').href=PLAYER_URL; document.getElementById('bCopyLink').onclick=()=>{ navigator.clipboard&&navigator.clipboard.writeText(PLAYER_URL).then(()=>toast('Линкът за играчите е копиран.')).catch(()=>toast(PLAYER_URL)); };
  document.getElementById('bEnter').onclick=()=>{ hideIntro(); if(!soundOn) toggleSound(); if(IS_PLAYER){ try{ document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen().catch(()=>{}); }catch(e){} } };
  if(IS_PLAYER){ document.getElementById('modeTag').textContent='Екран за играчите'; document.getElementById('modeTag').classList.add('player'); document.getElementById('bPlayerWin').style.display='none'; document.getElementById('bCopyLink').style.display='none'; document.getElementById('bFog').style.display='none'; document.getElementById('bEdit').style.display='none'; document.getElementById('bPM').style.display='none'; document.getElementById('introHint').textContent=TOUCH?'Влачете пулчетата си с пръст — Водещият вижда пътя ви. „Сочи“ показва на всички къде гледате; задържане на празно място праща сигнал.':'Влачете пулчетата си — Водещият вижда пътя ви. „Сочи“ или Shift + мишката показва на всички къде гледате.'; } else { document.getElementById('introHint').innerHTML='Водещ: „Екран за играчите“ отваря адреса за играчите — същият адрес без ключа. Не давай своя адрес на никого.'; }
  document.querySelectorAll('#tools button,#bSound,#bPlayerWin').forEach(b=>splitLab(b));
  try{ let rw=0; new ResizeObserver(()=>{ const w=document.getElementById('topbar').clientWidth; if(w!==rw){ rw=w; fitTopbar(); } }).observe(document.getElementById('topbar')); }catch(e){} addEventListener('resize',fitTopbar);
  { const ms=document.getElementById('mapSwitch'); if(ms){ ms.addEventListener('scroll',fitMaps,{passive:true}); ms.addEventListener('wheel',e=>{ if(ms.scrollWidth>ms.clientWidth+1){ e.preventDefault(); ms.scrollLeft+=e.deltaY||e.deltaX; } },{passive:false}); } }
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(fitTopbar);
  /* панелите не се прерисуват, ако съдържанието им е същото — иначе клик, попаднал точно при синхронизация, се губи */
  (function(){ const D=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML'); if(!D||!D.set||!D.get) return; ['p-scene','p-traps','p-tokens','p-dice','p-log','saveDock','saveBanner','preqDock','stepBar','mapSwitch'].forEach(id=>{ const el=document.getElementById(id); if(!el) return; let last=null; try{ Object.defineProperty(el,'innerHTML',{configurable:true,get(){ return D.get.call(el); },set(v){ v=v==null?'':String(v); if(v===last&&(v===''||el.firstChild)) return; last=v; D.set.call(el,v); }}); }catch(e){} }); })();
  /* знаците се рисуват и върху платното: шрифтът им се тегли веднага */
  try{ document.fonts.load('16px Rezba','🎬'); }catch(e){}
  initTools();
  load(); resize(); requestAnimationFrame(draw); try{ switchMap(S.view||homeMap(),false); }catch(e){ console.error(e); S=freshState(); switchMap(homeMap(),false); } markSeen(S); updateAlarm(); showIntro();
  window.__ready=true; if(window.__slow){ window.__slow=false; warn(''); } pgStart();
  /* лентата горе се мери пак, щом шрифтовете дойдат и списъкът „Аз съм…“ се напълни — по височината ѝ се нареждат съобщенията */
  try{ if(document.fonts&&document.fonts.ready) document.fonts.ready.then(()=>fitTopbar()); }catch(e){} [400,1500,4000].forEach(ms=>setTimeout(fitTopbar,ms));
  if(miss.length) fatal('Не се заредиха всички карти ('+miss.join(', ')+').'); }
boot().catch(e=>{ console.error('boot',e); if(window.__fatal) window.__fatal('Играта не се зареди.'); });
