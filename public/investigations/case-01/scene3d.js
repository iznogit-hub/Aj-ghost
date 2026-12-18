/* Light Three.js rainy-night scene for Case 01.
   Loaded only after the page is interactive, and only when motion, pointer, and connection allow it.
   Post-processing is a lightweight CSS pass (vignette + grain) over the canvas. */
import * as THREE from './vendor/three.module.js';

export function start(stage, api){
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  let renderer;
  try{ renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:false, powerPreference:'low-power'}); }
  catch(e){ return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;
  stage.appendChild(canvas);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#04070a');
  scene.fog = new THREE.FogExp2('#070c11', 0.03);
  const camera = new THREE.PerspectiveCamera(42, 16/9, 0.1, 80);
  camera.position.set(0.2, 1.9, 8.0);
  camera.lookAt(0.7, 1.0, -0.6);

  // lights: cold street light key, brake-light red rim
  scene.add(new THREE.HemisphereLight('#a9bcc6', '#0a1016', 1.1));
  const key = new THREE.SpotLight('#d8e9f2', 220, 34, Math.PI/5, 0.6, 1.4);
  key.position.set(-4.5, 8, 3); key.target.position.set(0,0,0); scene.add(key, key.target);
  const rim = new THREE.PointLight('#d23b3b', 18, 12, 1.6); rim.position.set(4.6, 1.6, -2.2); scene.add(rim);
  const lamp = new THREE.PointLight('#f4f7f8', 10, 14, 1.8); lamp.position.set(2.5, 4.5, -5); scene.add(lamp);

  // wet ground with faint reflections
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({color:'#0a0f14', roughness:0.42, metalness:0.3}));
  ground.rotation.x = -Math.PI/2; scene.add(ground);
  const streak = (x,z,w,l,color,op)=>{ const m=new THREE.Mesh(new THREE.PlaneGeometry(w,l), new THREE.MeshBasicMaterial({color, transparent:true, opacity:op, depthWrite:false})); m.rotation.x=-Math.PI/2; m.position.set(x,0.012,z); scene.add(m); return m; };
  streak(-2.3, 1.2, 0.22, 5.5, '#cfe3ee', 0.10);
  streak(4.9, -1.0, 0.3, 6.0, '#d23b3b', 0.22);
  streak(3.9, -1.5, 0.18, 5.0, '#f4f7f8', 0.08);

  const pickables = [];
  const tag = (obj, id) => { obj.traverse(o=>{ if(o.isMesh){ o.userData.clue=id; pickables.push(o);} }); };

  // ---- car (the Civic) ----
  const car = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({color:'#34495a', roughness:0.28, metalness:0.6});
  const dark = new THREE.MeshStandardMaterial({color:'#0a0f14', roughness:0.4, metalness:0.3});
  const glass = new THREE.MeshPhysicalMaterial({color:'#2c4150', roughness:0.08, metalness:0.1, transparent:true, opacity:0.8});
  const body = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.62, 1.8), paint); body.position.y=0.66; car.add(body);
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.4, 1.74), paint); nose.position.set(-2.2,0.6,0); car.add(nose);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.66, 1.62), glass); cabin.position.set(0.15,1.28,0); car.add(cabin);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.08, 1.66), paint); roof.position.set(0.2,1.64,0); car.add(roof);
  const pillarF = new THREE.Mesh(new THREE.BoxGeometry(0.08,0.7,1.64), dark); pillarF.position.set(-0.95,1.28,0); pillarF.rotation.z=-0.35; car.add(pillarF);
  const wheelG = new THREE.CylinderGeometry(0.36,0.36,0.26,20);
  const tire = new THREE.MeshStandardMaterial({color:'#05070a', roughness:0.9});
  [[-1.35,0.92],[1.35,0.92],[-1.35,-0.92],[1.35,-0.92]].forEach(([x,z])=>{ const w=new THREE.Mesh(wheelG,tire); w.rotation.x=Math.PI/2; w.position.set(x,0.36,z); car.add(w); });
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.06,0.16,0.42), new THREE.MeshStandardMaterial({color:'#f4f7f8', emissive:'#cfe3ee', emissiveIntensity:0.35}));
  head.position.set(-2.56,0.66,0.6); car.add(head);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.06,0.16,0.36), new THREE.MeshStandardMaterial({color:'#d23b3b', emissive:'#d23b3b', emissiveIntensity:1.6}));
  tail.position.set(2.11,0.74,0.66); car.add(tail);
  // ripple rings on the side glass = the knock
  const ripples = new THREE.Group();
  for(let i=0;i<3;i++){ const r=new THREE.Mesh(new THREE.RingGeometry(0.1+i*0.1,0.12+i*0.1,32), new THREE.MeshBasicMaterial({color:'#d9e2e6', transparent:true, opacity:0.0, side:THREE.DoubleSide})); ripples.add(r); }
  ripples.position.set(-0.25,1.3,0.83); car.add(ripples);
  const knockHit = new THREE.Mesh(new THREE.BoxGeometry(1.2,0.7,0.1), new THREE.MeshBasicMaterial({visible:false})); knockHit.position.set(-0.25,1.3,0.86); car.add(knockHit);
  car.position.set(-0.6, 0, 0); car.rotation.y = -0.12;
  scene.add(car);
  tag(car, 'car'); tag(knockHit, 'knock'); tag(cabin,'knock');

  // ---- yellow notice on the "windshield" plane in the foreground ----
  const notice = new THREE.Group();
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.9), new THREE.MeshStandardMaterial({color:'#e9c547', roughness:0.8, emissive:'#6b5712', emissiveIntensity:0.25}));
  notice.add(paper);
  for(let i=0;i<4;i++){ const l=new THREE.Mesh(new THREE.PlaneGeometry(0.85 - (i%2)*0.2, 0.035), new THREE.MeshBasicMaterial({color:'#3a3110'})); l.position.set(-0.08, 0.25 - i*0.16, 0.002); notice.add(l); }
  notice.position.set(3.15, 0.5, 3.5); notice.rotation.set(-0.95, -0.2, -0.08);
  notice.scale.setScalar(0.8);
  scene.add(notice); tag(notice,'notice');
  // glass plane hint: wiper
  const wiper = new THREE.Mesh(new THREE.BoxGeometry(1.9,0.035,0.03), dark); wiper.position.set(2.7,0.3,3.45); wiper.rotation.z=0.35; scene.add(wiper);

  // ---- silhouette by a black sedan across the lot ----
  const sedan = new THREE.Group();
  const black = new THREE.MeshStandardMaterial({color:'#151d25', roughness:0.3, metalness:0.6});
  const sb = new THREE.Mesh(new THREE.BoxGeometry(3.6,0.55,1.6), black); sb.position.y=0.6; sedan.add(sb);
  const sc = new THREE.Mesh(new THREE.BoxGeometry(1.9,0.55,1.45), black); sc.position.set(0.1,1.12,0); sedan.add(sc);
  [[-1.15],[1.15]].forEach(([x])=>{ [-0.82,0.82].forEach(z=>{ const w=new THREE.Mesh(wheelG,tire); w.rotation.x=Math.PI/2; w.scale.set(0.9,0.9,0.9); w.position.set(x,0.32,z); sedan.add(w); }); });
  const st = new THREE.Mesh(new THREE.BoxGeometry(0.05,0.14,0.32), new THREE.MeshStandardMaterial({color:'#d23b3b', emissive:'#d23b3b', emissiveIntensity:2.2}));
  st.position.set(1.81,0.68,0.55); sedan.add(st);
  sedan.position.set(4.6, 0, -5.2); sedan.rotation.y = 0.25; scene.add(sedan);

  const man = new THREE.Group();
  const sil = new THREE.MeshStandardMaterial({color:'#05080b', roughness:0.9});
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.75, 4, 10), sil); torso.position.y=1.25; man.add(torso);
  const headM = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), sil); headM.position.y=2.02; man.add(headM);
  [-0.12,0.12].forEach(x=>{ const leg=new THREE.Mesh(new THREE.CapsuleGeometry(0.09,0.7,3,8), sil); leg.position.set(x,0.45,0); man.add(leg); });
  [-0.33,0.33].forEach(x=>{ const arm=new THREE.Mesh(new THREE.CapsuleGeometry(0.07,0.6,3,8), sil); arm.position.set(x,1.25,0); man.add(arm); });
  man.position.set(6.0, 0, -4.4); scene.add(man);
  tag(man,'watcher'); tag(sedan,'watcher');
  // faint edge light so the silhouette reads
  const edge = new THREE.PointLight('#c9dbe5', 9, 6, 1.6); edge.position.set(6.2, 2.6, -1.8); scene.add(edge);

  // ---- side clue: a small laptop on the ground near the foreground (optional) ----
  const laptop = new THREE.Group();
  const lap = new THREE.MeshStandardMaterial({color:'#1a222a', roughness:0.5, metalness:0.6});
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.8,0.04,0.55), lap); laptop.add(base);
  const screen = new THREE.Mesh(new THREE.BoxGeometry(0.8,0.52,0.03), lap); screen.position.set(0,0.26,-0.27); screen.rotation.x=-0.25; laptop.add(screen);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.72,0.44), new THREE.MeshBasicMaterial({color:'#9fd3e6'})); glow.position.set(0,0.26,-0.25); glow.material.color.set('#6fa8bd'); glow.rotation.x=-0.25; laptop.add(glow);
  laptop.position.set(-3.0, 0.03, 1.9); laptop.rotation.y=0.5; scene.add(laptop); tag(laptop,'laptop');
  const lglow = new THREE.PointLight('#9fd3e6', 0.8, 2.2, 2); lglow.position.set(-3.1,0.5,2.5); scene.add(lglow);

  const back = new THREE.PointLight('#8fa3ad', 14, 9, 1.6); back.position.set(4.6, 2.2, -6.5); scene.add(back);

  // distant blocks
  const blockMat = new THREE.MeshStandardMaterial({color:'#0a1016', roughness:1});
  [[-9,-12,5,6],[-3,-14,4,4],[6,-13,6,7]].forEach(([x,z,w,h])=>{ const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,3), blockMat); b.position.set(x,h/2,z); scene.add(b); });

  // ---- rain ----
  const N = 1400;
  const pos = new Float32Array(N*6);
  for(let i=0;i<N;i++){
    const x=(Math.random()-0.5)*30, y=Math.random()*14, z=(Math.random()-0.5)*24+2;
    pos.set([x,y,z, x-0.05,y-0.42,z], i*6);
  }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(pos,3));
  const rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({color:'#9fb4bf', transparent:true, opacity:0.32}));
  scene.add(rain);

  // anchor points for the HTML hotspot rings (projected each frame)
  const anchors = {
    knock: new THREE.Vector3(-0.9, 1.3, 0.9),
    notice: new THREE.Vector3(3.15, 0.62, 3.5),
    car: new THREE.Vector3(1.1, 0.72, 0.95),
    watcher: new THREE.Vector3(6.0, 1.25, -4.4),
    laptop: new THREE.Vector3(-3.0, 0.75, 1.9)
  };

  function resize(){
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w/h; camera.updateProjectionMatrix();
  }
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(stage);

  // pointer parallax
  let px=0, py=0;
  function onPointerMove(e){ const r=stage.getBoundingClientRect(); px=((e.clientX-r.left)/r.width-0.5); py=((e.clientY-r.top)/r.height-0.5); }
  stage.addEventListener('pointermove', onPointerMove);

  const ray = new THREE.Raycaster();
  const ptr = new THREE.Vector2();
  canvas.style.pointerEvents='none';
  function onStageClick(e){
    if(!(e.target instanceof Element) || e.target.closest('.hot')) return;
    const r=stage.getBoundingClientRect();
    ptr.x=((e.clientX-r.left)/r.width)*2-1; ptr.y=-((e.clientY-r.top)/r.height)*2+1;
    ray.setFromCamera(ptr, camera);
    const hit = ray.intersectObjects(pickables,false)[0];
    if(hit && hit.object.userData.clue) api.onPick(hit.object.userData.clue);
  }
  stage.addEventListener('click', onStageClick);

  const clock = new THREE.Clock();
  const v = new THREE.Vector3();
  let shown=false;
  let alive=true;
  function frame(){
    if(!alive) return;
    const t = clock.getElapsedTime();
    // rain fall
    const a = rg.attributes.position.array;
    for(let i=0;i<N;i++){ const k=i*6; a[k+1]-=0.32; a[k+4]-=0.32; if(a[k+1]<0){ a[k+1]+=14; a[k+4]+=14; } }
    rg.attributes.position.needsUpdate = true;
    // knock ripples
    ripples.children.forEach((r,i)=>{ const p=((t*0.6)+i*0.33)%1; r.scale.setScalar(0.6+p*2.2); r.material.opacity = 0.55*(1-p); });
    camera.position.x += ((px*0.7) - camera.position.x)*0.04;
    camera.position.y += ((1.9 - py*0.3) - camera.position.y)*0.04;
    camera.lookAt(0.7, 1.0, -0.6);
    renderer.render(scene, camera);
    // move hotspot rings onto projected anchors
    const w=stage.clientWidth, h=stage.clientHeight;
    for(const id in anchors){
      v.copy(anchors[id]).project(camera);
      const el = stage.querySelector('.hot[data-clue="'+id+'"]');
      if(el){ el.style.left = ((v.x*0.5+0.5)*w)+'px'; el.style.top = ((-v.y*0.5+0.5)*h)+'px'; }
    }
    if(!shown){ shown=true; stage.classList.add('three-on'); const m=document.getElementById('sceneMode'); if(m) m.textContent='3D scene · light'; }
    requestAnimationFrame(frame);
  }
  frame();
  return function stop(){
    alive = false;
    ro.disconnect();
    stage.removeEventListener('pointermove', onPointerMove);
    stage.removeEventListener('click', onStageClick);
    stage.classList.remove('three-on');
    stage.querySelectorAll('.hot').forEach(function(el){ el.style.left=''; el.style.top=''; });
    canvas.remove();
    renderer.dispose();
  };
}
