import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
/* 3D миниатюри върху 2D картата.
   Косо (oblique) проектиране: земята съвпада 1:1 с картата, височината се издига нагоре по екрана (K).
   Световни единици = пиксели на картата; x → x, z → y на картата, y → височина. */
(function(){
let R3=null;
try{ R3=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'}); }
catch(e){ console.warn('3D: няма WebGL',e); window.MINI3D={ready:false,hasModel:false}; return; }
R3.useLegacyLights=true; R3.setClearColor(0x000000,0); R3.outputColorSpace=THREE.SRGBColorSpace;
R3.localClippingEnabled=true; R3.clippingPlanes=[new THREE.Plane(new THREE.Vector3(0,1,0),0)]; // всичко под земята се отрязва (шахти)
const K=.85;
const scene=new THREE.Scene();
const camera=new THREE.Camera(); camera.matrixAutoUpdate=false; camera.matrixWorldAutoUpdate=false;
const hemi=new THREE.HemisphereLight(0xd6dbe8,0x403830,1.0); scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff0e2,1.1); sun.position.set(-1,1.25,.18); scene.add(sun); scene.add(sun.target);
const FIRE=[]; for(let i=0;i<12;i++){ const l=new THREE.PointLight(0xff9a52,0,340,1); scene.add(l); FIRE.push(l); }
const FXL=[]; for(let i=0;i<6;i++){ const l=new THREE.PointLight(0xffffff,0,200,1); l.userData={t0:0,dur:1,I:0}; scene.add(l); FXL.push(l); }

function stoneTexture(){ const c=document.createElement('canvas'); c.width=c.height=512; const g=c.getContext('2d'); g.fillStyle='#7b786f'; g.fillRect(0,0,512,512);
  for(let i=0;i<3000;i++){ const x=Math.random()*512,y=Math.random()*512,r=Math.random()*12+1.5,v=Math.random()*70-35; g.fillStyle=v>0?`rgba(235,230,220,${v/255})`:`rgba(20,18,16,${-v/255})`; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); }
  for(let i=0;i<260;i++){ const x=Math.random()*512,y=Math.random()*512,r=Math.random()*16+3; g.fillStyle=`rgba(${(66+Math.random()*30)|0},${(86+Math.random()*34)|0},${(38+Math.random()*20)|0},${.22+Math.random()*.36})`; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); }
  g.strokeStyle='rgba(18,16,14,.55)'; g.lineWidth=1.1; for(let i=0;i<46;i++){ let x=Math.random()*512,y=Math.random()*512; g.beginPath(); g.moveTo(x,y); for(let j=0;j<7;j++){ x+=Math.random()*30-15; y+=Math.random()*30-15; g.lineTo(x,y); } g.stroke(); }
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.colorSpace=THREE.SRGBColorSpace; return t; }
/* резервен модел, ако .glb липсва: поклонник с качулка, тояга и сключени ръце */
function proceduralPilgrim(){ const tex=stoneTexture(); const mat=new THREE.MeshStandardMaterial({map:tex,roughness:.95,metalness:0,color:0xe0dcd2,side:THREE.DoubleSide}); const dark=new THREE.MeshStandardMaterial({color:0x141312,roughness:1}); const body=new THREE.Group();
  const prof=[[0.001,0],[0.33,0],[0.36,0.05],[0.32,0.36],[0.27,0.76],[0.24,1.05],[0.26,1.27],[0.22,1.39],[0.12,1.47],[0.001,1.5]].map(([r,h])=>new THREE.Vector2(r,h));
  const rg=new THREE.LatheGeometry(prof,44); const p=rg.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i),y=p.getY(i),z=p.getZ(i); const a=Math.atan2(z,x); const f=1+.075*Math.sin(a*9+y*2.6)*Math.max(0,Math.min(1,1.3-y))+.02*Math.sin(a*23); p.setX(i,x*f); p.setZ(i,z*f); } rg.computeVertexNormals(); body.add(new THREE.Mesh(rg,mat));
  const man=new THREE.Mesh(new THREE.SphereGeometry(.3,28,16),mat); man.scale.set(1,.42,.86); man.position.y=1.36; body.add(man);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.125,20,16),dark); head.position.set(0,1.6,.04); body.add(head);
  const hood=new THREE.Mesh(new THREE.SphereGeometry(.19,30,18,THREE.MathUtils.degToRad(140),THREE.MathUtils.degToRad(260),0,Math.PI*.7),mat); hood.scale.set(1,1.18,1.12); hood.position.set(0,1.6,0); hood.rotation.x=-.28; body.add(hood);
  const eyeM=new THREE.MeshBasicMaterial({color:0x6dffa4}); [-1,1].forEach(s=>{ const e=new THREE.Mesh(new THREE.SphereGeometry(.018,8,6),eyeM); e.position.set(.042*s,1.615,.155); body.add(e); });
  const beard=new THREE.Mesh(new THREE.ConeGeometry(.08,.27,14),mat); beard.rotation.x=Math.PI*.92; beard.position.set(0,1.45,.13); body.add(beard);
  const hand=new THREE.Vector3(0,1.16,.28);
  [-1,1].forEach(s=>{ const sh=new THREE.Vector3(.21*s,1.38,.02); const dir=hand.clone().sub(sh); const len=dir.length(); const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.068,len,6,14),mat); arm.position.copy(sh.clone().add(hand).multiplyScalar(.5)); arm.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize()); body.add(arm); });
  const hands=new THREE.Mesh(new THREE.SphereGeometry(.085,16,12),mat); hands.scale.set(1.25,1,1); hands.position.copy(hand); body.add(hands);
  const staff=new THREE.Mesh(new THREE.CylinderGeometry(.022,.03,1.95,10),mat); staff.position.set(.05,.98,.31); staff.rotation.z=-.05; body.add(staff);
  body.name='pbody'; const root=new THREE.Group(); root.add(body); return root; }

let TEMPLATE=null, CLIPS=[], GLB=false, HM=1.8;
const INST=new Map();
function clearInst(){ for(const [,i] of INST) scene.remove(i.holder); INST.clear(); }
const BASE_MAT=new THREE.MeshStandardMaterial({color:0x1c1b1a,roughness:.5,metalness:.15});
const EYE_TEX=(()=>{ const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'); const gr=g.createRadialGradient(32,32,0,32,32,32); gr.addColorStop(0,'rgba(235,255,240,1)'); gr.addColorStop(.22,'rgba(130,255,175,.95)'); gr.addColorStop(.55,'rgba(60,255,130,.35)'); gr.addColorStop(1,'rgba(40,255,120,0)'); g.fillStyle=gr; g.fillRect(0,0,64,64); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; })();
const EYE_MAT=new THREE.SpriteMaterial({map:EYE_TEX,color:0xffffff,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:true,transparent:true});
function onModel(){ window.MINI3D.hasModel=true; window.MINI3D.glb=GLB; window.MINI3D.clips=CLIPS.map(c=>c.name); }
function fallback(){ if(TEMPLATE) return; TEMPLATE=proceduralPilgrim(); HM=1.85; GLB=false; onModel(); }
function onGLB(g){ try{ const wrap=new THREE.Group(); const sc=g.scene; wrap.add(sc); CLIPS=g.animations||[]; HM=1.8; try{ const idle=findClip('Idle'); if(idle){ const mx=new THREE.AnimationMixer(sc); mx.clipAction(idle).play(); mx.update(0); sc.updateMatrixWorld(true); const bx=new THREE.Box3().setFromObject(sc,true); const h=bx.max.y-bx.min.y; if(h>.3&&h<8){ HM=h; sc.position.y-=bx.min.y; } mx.stopAllAction(); mx.uncacheRoot(sc); } }catch(e){ console.warn('3D box',e); } sc.traverse(o=>{ if(o.isMesh){ o.frustumCulled=false; (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{ if(m) m.side=THREE.DoubleSide; }); } }); TEMPLATE=wrap; GLB=true; clearInst(); onModel(); }catch(e){ console.warn('3D glb',e); fallback(); } }
/* моделът е на Каменния поклонник от Броренторм; в друг храм (window.TEMPLE) го няма и не се търси */
(async()=>{ if(window.TEMPLE) return; try{ const m=await import('../assets/pilgrim_glb.js'); const bin=atob(m.default); const u=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i);
  const cib=window.createImageBitmap; try{ window.createImageBitmap=undefined; new GLTFLoader().parse(u.buffer,'',onGLB,e=>{ console.warn('3D parse',e); fallback(); }); } finally { window.createImageBitmap=cib; } }
  catch(e){ console.warn('3D: моделът не се зареди',e); fallback(); } })();

function findClip(name){ const n=name.toLowerCase(); return CLIPS.find(c=>c.name.toLowerCase()===n)||CLIPS.find(c=>c.name.toLowerCase().includes(n)); }
function makeInst(t,cw,ppm,scale,hB){ const root=GLB?SkeletonUtils.clone(TEMPLATE):TEMPLATE.clone(true); const mats=[];
  root.traverse(o=>{ if(o.isMesh){ o.frustumCulled=false; if(Array.isArray(o.material)) o.material=o.material.map(m=>{ const c=m.clone(); mats.push(c); return c; }); else if(o.material){ o.material=o.material.clone(); mats.push(o.material); } } });
  const holder=new THREE.Group(), tilt=new THREE.Group(), fig=new THREE.Group(), facer=new THREE.Group(); holder.add(tilt); tilt.add(fig); fig.add(facer); facer.add(root);
  // подставка като на истинска миниатюра + цветен ръб
  const rB=cw*.4; const base=new THREE.Mesh(new THREE.CylinderGeometry(rB,rB*1.05,hB,40),BASE_MAT); base.position.y=hB/2; base.frustumCulled=false; tilt.add(base);
  const rimM=new THREE.MeshBasicMaterial({color:t.type==='pc'?0xf2efe6:0xff5a46}); const rim=new THREE.Mesh(new THREE.TorusGeometry(rB*1.02,Math.max(.6,rB*.045),8,48),rimM); rim.rotation.x=Math.PI/2; rim.position.y=hB*.62; rim.frustumCulled=false; tilt.add(rim); mats.push(rimM);
  fig.position.y=hB; fig.scale.setScalar(scale);
  const eyes=[]; if(GLB){ const head=root.getObjectByName('Head'); if(head&&head.isBone){ [-1,1].forEach(k=>{ const sp=new THREE.Sprite(EYE_MAT); sp.position.set(.043*k,.146,.17); sp.scale.set(.13,.13,1); sp.frustumCulled=false; head.add(sp); eyes.push(sp); }); } }
  scene.add(holder);
  const fresh=!!(t.born&&Date.now()-t.born<5000);
  const inst={id:t.id,map:M.id,holder,tilt,fig,facer,root,mats,eyes,mixer:null,acts:{},cur:null,bornLocal:fresh?performance.now()-(Date.now()-t.born):-1e9,tf:fresh?0:null,lastX:null,lastY:null,moveT:-1e9,prone:0,sink:0,hidden:null,ppm};
  if(GLB&&CLIPS.length){ inst.mixer=new THREE.AnimationMixer(root); ['Kneel','Rise','Idle','Walk','Slam'].forEach(n=>{ const c=findClip(n); if(c) inst.acts[n]=inst.mixer.clipAction(c); }); if(!Object.keys(inst.acts).length) inst.acts.Idle=inst.mixer.clipAction(CLIPS[0]); play(inst,(fresh&&inst.acts.Rise)?'Rise':(inst.acts.Idle?'Idle':Object.keys(inst.acts)[0])); if(fresh&&inst.acts.Rise) inst.acts.Rise.time=Math.min(inst.acts.Rise.getClip().duration*.9,(Date.now()-t.born)/1000); }
  INST.set(t.id,inst); return inst; }
function play(inst,name){ const a=inst.acts[name]; if(!a||inst.cur===name) return; const once=(name==='Rise'||name==='Slam'||name==='Kneel'); const prev=inst.cur?inst.acts[inst.cur]:null; a.reset(); a.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat); a.clampWhenFinished=once; a.enabled=true; a.setEffectiveWeight(1); a.setEffectiveTimeScale(1); a.play(); if(prev) prev.crossFadeTo(a,name==='Slam'?.15:.35,false); inst.cur=name; }
function nearestPC(x,y,ms,cw){ let b=null,bd=1e9; ms.tokens.forEach(o=>{ if(o.type!=='pc'||!tokShown(o)) return; const d=Math.hypot(o.x-x,o.y-y); if(d<bd){ bd=d; b=o; } }); return bd<cw*10?b:null; }
let lastT=performance.now(), enabled=true, lastDPR=0;
function render(now,shx,shy){ const dt=Math.min(.1,Math.max(0,(now-lastT)/1000)); lastT=now; if(!enabled||!TEMPLATE) return false; const ms=MS();
  const toks=ms.tokens.filter(t=>t.model&&tokShown(t));
  for(const [id,inst] of INST){ if(inst.map!==M.id||!toks.some(t=>t.id===id)){ scene.remove(inst.holder); INST.delete(id); } }
  if(!toks.length) return false;
  const cw=cellW(), ppm=cw/1.524, scale=ppm*1.8/HM, hB=ppm*.07;
  toks.forEach(t=>{ let inst=INST.get(t.id); if(inst&&Math.abs(inst.ppm-ppm)>.01){ scene.remove(inst.holder); INST.delete(t.id); inst=null; } if(!inst) inst=makeInst(t,cw,ppm,scale,hB);
    const P=dispPos(t); const cd=t.cond||{}; const lx=P.x+(P.lean?P.lean[0]:0), lz=P.y+(P.lean?P.lean[1]:0);
    let spd=0; if(inst.lastX!=null){ const dx=P.x-inst.lastX, dz=P.y-inst.lastY, d=Math.hypot(dx,dz); spd=dt>0?d/dt/ppm:0; if(d>.12){ inst.tf=Math.atan2(dx,dz); inst.moveT=now; } } inst.lastX=P.x; inst.lastY=P.y;
    const moving=now-inst.moveT<170; const dead=t.hp!=null&&t.hp<=0;
    const rising=inst.mixer?inst.cur==='Rise':(now-inst.bornLocal<1900);
    if(inst.tf==null||(!moving&&!rising&&!dead&&now-inst.moveT>1100)){ const pc=nearestPC(P.x,P.y,ms,cw); if(pc) inst.tf=Math.atan2(pc.x-P.x,pc.y-P.y); else if(inst.tf==null) inst.tf=0; }
    let d=inst.tf-inst.facer.rotation.y; d=Math.atan2(Math.sin(d),Math.cos(d)); if(!rising) inst.facer.rotation.y+=d*Math.min(1,dt*(moving?10:2.4));
    inst.prone+=((cd.prone?1:0)-inst.prone)*Math.min(1,dt*5); inst.sink+=((cd.pit?(cd.pit===2?1.15:.72):0)-inst.sink)*Math.min(1,dt*3);
    const totalH=HM*scale+hB; const lift=(P.lift||0)*.55*ppm+(P.hop||0);
    inst.holder.position.set(lx,lift-inst.sink*totalH,lz); inst.root.rotation.x=inst.prone*Math.PI/2*.9;
    if(P.lean){ const L=Math.hypot(P.lean[0],P.lean[1]); const a=Math.min(.45,L/cw*1.6); inst.tilt.rotation.set(a*P.lean[1]/(L||1),0,-a*P.lean[0]/(L||1)); } else if(P.lift>.02){ inst.tilt.rotation.set(Math.sin(now/170)*.05*P.lift,0,Math.cos(now/210)*.06*P.lift); } else inst.tilt.rotation.set(0,0,0);
    const hid=!!t.hidden; if(inst.hidden!==hid){ inst.hidden=hid; inst.mats.forEach(m=>{ m.transparent=hid; m.opacity=hid?.45:1; m.needsUpdate=true; }); }
    if(inst.eyes.length){ const fl=inst.slamUntil&&now<inst.slamUntil?1.9:(rising?1.5:1); const es=.13*fl*(dead?.0001:1); inst.eyes.forEach(e=>e.scale.set(es,es,1)); }
    if(inst.mixer){ let want=dead?'Kneel':((moving&&spd>.25)||P.lift>.3?'Walk':'Idle'); if(inst.cur==='Rise'){ const a=inst.acts.Rise; if(a&&a.time<a.getClip().duration-.05) want='Rise'; } if(inst.slamUntil&&now<inst.slamUntil&&inst.acts.Slam) want='Slam'; if(!inst.acts[want]) want=inst.acts.Idle?'Idle':Object.keys(inst.acts)[0]; play(inst,want); if(inst.acts.Walk&&want==='Walk') inst.acts.Walk.setEffectiveTimeScale(P.lift>.3?1.6:Math.max(.7,Math.min(2.4,spd/1.3))); inst.mixer.update(dt); }
    else { const body=inst.body||(inst.body=inst.root.getObjectByName('pbody')); const age=(now-inst.bornLocal)/1000; const e=1-Math.pow(1-Math.min(1,age/1.8),3); const jerk=age<1.8?Math.sin(age*28)*.02*(1-e):0; let by=-.42*(1-e)+jerk; const mv=moving||P.lift>.3; by+=mv?Math.abs(Math.sin(now/150))*.05:0; body.position.y=by; body.rotation.z=mv?Math.sin(now/150)*.09:Math.sin(now/900)*.025; const sl=inst.slamUntil&&now<inst.slamUntil?Math.sin((1-(inst.slamUntil-now)/900)*Math.PI)*.7:0; body.rotation.x=dead?.55:(age<1.8?.5*(1-e):sl); body.scale.y=dead?.66:(age<1.8?.62+.38*e:1); }
  });
  EYE_MAT.opacity=.72+.28*Math.sin(now/520);
  const s=cam.s, cx=cam.x+shx, cy=cam.y+shy, zr=8000, zc=H/2;
  camera.projectionMatrix.set(2*s/vw,0,0,2*cx/vw-1, 0,2*K*s/vh,-2*s/vh,1-2*cy/vh, 0,-K/zr,-1/zr,zc/zr, 0,0,0,1); camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  const lit=(typeof useLight!=='undefined'&&useLight&&M.kind==='battle'); hemi.intensity=lit?.78:1.05; sun.intensity=lit?.9:1.2;
  const dark=new Set(((ms.hz)||[]).filter(h=>h.k==='dark').map(h=>h.bi)); FIRE.forEach((l,i)=>{ const b=(M.lights||[])[i]; if(!b||dark.has(i)){ l.intensity=0; return; } l.position.set(b[0]*W,ppm*.9,b[1]*H); l.distance=cw*6; l.intensity=(.7+.16*Math.sin(now/120+i*1.7)+.07*Math.sin(now/37+i))*(typeof bowlF==='function'?bowlF(i):1); });
  const tn=Date.now(); FXL.forEach(l=>{ const u=l.userData; const k=(tn-u.t0)/u.dur; l.intensity=k<0||k>1?0:u.I*(k<.08?k/.08:Math.pow(1-(k-.08)/.92,1.4)); });
  if(lastDPR!==DPR){ lastDPR=DPR; R3.setPixelRatio(DPR); } const cwpx=Math.floor(vw*DPR), chpx=Math.floor(vh*DPR); if(R3.domElement.width!==cwpx||R3.domElement.height!==chpx) R3.setSize(vw,vh,false);
  R3.render(scene,camera); return true; }
function flash(x,y,hex,I,ms,dist){ const l=FXL.reduce((a,b)=>(a.userData.t0+a.userData.dur<b.userData.t0+b.userData.dur?a:b)); l.color.setHex(hex); l.distance=dist||220; l.position.set(x,cellW()/1.524*1.2,y); l.userData={t0:Date.now(),dur:ms||800,I:I||2}; }
function slam(id){ const i=INST.get(id); if(i) i.slamUntil=performance.now()+(i.acts&&i.acts.Slam?i.acts.Slam.getClip().duration*1000:900); }
window.MINI3D={ready:true,hasModel:false,glb:false,clips:[],canvas:R3.domElement,K,render,flash,slam,
  figH:()=>(cellW()/1.524)*1.8*K,
  count:()=>INST.size,
  setEnabled:v=>{ enabled=v; if(!v) clearInst(); }};
})();

