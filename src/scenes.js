// Realistic 3D gym equipment built with Three.js:
//  - Hero: a floating chrome + rubber hex dumbbell with chalk-dust particles
//  - Lift: an Olympic barbell that loads bumper plates as you scroll
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const GOLD = 0xe3b553;

export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) { return false; }
}

function makeRenderer(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.05;
  return r;
}

function envFor(renderer) {
  const pm = new THREE.PMREMGenerator(renderer);
  const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  pm.dispose();
  return env;
}

// --- Procedural textures ----------------------------------------------
function knurlTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = '#1a1a1a'; g.lineWidth = 2;
  for (let i = -128; i < 256; i += 8) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 128, 128); g.stroke();
    g.beginPath(); g.moveTo(i + 128, 0); g.lineTo(i, 128); g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function faceTexture({ label, brand, hex = false, size = 512 }) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'); const m = size / 2;
  const grd = g.createRadialGradient(m, m, size * 0.05, m, m, m);
  grd.addColorStop(0, '#1b1b1d'); grd.addColorStop(1, '#0c0c0d');
  g.fillStyle = grd; g.fillRect(0, 0, size, size);
  // subtle concentric moulding rings
  g.strokeStyle = 'rgba(255,255,255,0.05)';
  for (let r = size * 0.2; r < m; r += size * 0.035) { g.lineWidth = 2; g.beginPath(); g.arc(m, m, r, 0, Math.PI * 2); g.stroke(); }
  // gold ring
  g.strokeStyle = '#e3b553'; g.lineWidth = size * 0.012;
  g.beginPath(); g.arc(m, m, size * (hex ? 0.36 : 0.43), 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#e3b553'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `${Math.round(size * (hex ? 0.15 : 0.1))}px Anton, Impact, sans-serif`;
  if (hex) {
    g.fillText(label, m, m - size * 0.04);
    g.font = `700 ${Math.round(size * 0.05)}px Manrope, Arial, sans-serif`;
    g.fillText(brand, m, m + size * 0.11);
  } else {
    g.fillText(label, m, size * 0.21);
    g.font = `800 ${Math.round(size * 0.05)}px Manrope, Arial, sans-serif`;
    g.fillText(brand, m, size * 0.8);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// --- Shared materials -------------------------------------------------
function materials() {
  const knurl = knurlTexture();
  return {
    chrome: new THREE.MeshStandardMaterial({ color: 0xd9d9de, metalness: 1, roughness: 0.18 }),
    knurled: new THREE.MeshStandardMaterial({ color: 0xc9c9ce, metalness: 1, roughness: 0.38, bumpMap: knurl, bumpScale: 2.2 }),
    knurlTex: knurl,
    rubber: new THREE.MeshStandardMaterial({ color: 0x131315, metalness: 0.05, roughness: 0.62 }),
    gold: new THREE.MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: 0.25 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x8e8f94, metalness: 1, roughness: 0.3 })
  };
}

// ======================================================================
// HERO — floating dumbbell
// ======================================================================
export function initHero(canvas, { brand = 'TITAN', reduced = false } = {}) {
  const renderer = makeRenderer(canvas);
  const scene = new THREE.Scene();
  scene.environment = envFor(renderer);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 11);

  const M = materials();
  const db = new THREE.Group();

  // handle (knurled) along Y, later rotated horizontal
  const handleLen = 2.3;
  M.knurlTex.repeat.set(10, 3);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, handleLen, 48, 1, true), M.knurled);
  db.add(handle);
  // smooth chrome rings at grip ends
  [-1, 1].forEach(s => {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 48), M.chrome);
    ring.position.y = s * (handleLen / 2 - 0.06); db.add(ring);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.14, 48), M.gold);
    collar.position.y = s * (handleLen / 2 + 0.07); db.add(collar);
  });
  // hex heads with branded faces
  const headH = 1.05, headR = 0.95;
  const faceTex = faceTexture({ label: '25 KG', brand, hex: true });
  const faceMat = new THREE.MeshStandardMaterial({ map: faceTex, metalness: 0.1, roughness: 0.55 });
  [-1, 1].forEach(s => {
    const head = new THREE.Mesh(new THREE.CylinderGeometry(headR, headR, headH, 6, 1), [M.rubber, faceMat, faceMat]);
    head.position.y = s * (handleLen / 2 + 0.14 + headH / 2);
    head.rotation.y = Math.PI / 6;
    db.add(head);
    // gold bevel strip around inner face
    const bevel = new THREE.Mesh(new THREE.CylinderGeometry(headR * 1.005, headR * 1.005, 0.06, 6, 1, true), M.gold);
    bevel.position.y = s * (handleLen / 2 + 0.14 + 0.05);
    bevel.rotation.y = Math.PI / 6; db.add(bevel);
    // chrome end cap
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 32), M.chrome);
    cap.position.y = s * (handleLen / 2 + 0.14 + headH + 0.03); db.add(cap);
  });
  db.rotation.z = Math.PI / 2;
  const pivot = new THREE.Group(); pivot.add(db); scene.add(pivot);

  // lights: warm key, gold rim, cool fill
  const key = new THREE.DirectionalLight(0xfff1d6, 2.4); key.position.set(-4, 5, 6); scene.add(key);
  const rim = new THREE.PointLight(GOLD, 60, 20); rim.position.set(3, 2, -3); scene.add(rim);
  const rim2 = new THREE.PointLight(GOLD, 30, 20); rim2.position.set(-3, -3, -2); scene.add(rim2);
  scene.add(new THREE.AmbientLight(0xffffff, 0.15));

  // chalk-dust particles
  const N = 420;
  const pos = new Float32Array(N * 3), spd = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 16; pos[i * 3 + 1] = (Math.random() - 0.5) * 10; pos[i * 3 + 2] = (Math.random() - 0.5) * 6;
    spd[i] = 0.002 + Math.random() * 0.006;
  }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dot = document.createElement('canvas'); dot.width = dot.height = 32;
  const dg = dot.getContext('2d'); const rg = dg.createRadialGradient(16, 16, 0, 16, 16, 16);
  rg.addColorStop(0, 'rgba(255,240,200,1)'); rg.addColorStop(1, 'rgba(255,240,200,0)'); dg.fillStyle = rg; dg.fillRect(0, 0, 32, 32);
  const points = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.07, map: new THREE.CanvasTexture(dot), transparent: true, opacity: 0.55, depthWrite: false, color: 0xf3d48a, blending: THREE.AdditiveBlending }));
  scene.add(points);

  let w = 0, h = 0, baseX = 0, baseY = 0, scale = 1;
  function resize() {
    w = canvas.clientWidth; h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const mobile = w < 960;
    // place dumbbell on the right on desktop; lower & smaller on mobile
    const vh = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    const vw = vh * camera.aspect;
    baseX = mobile ? 0 : vw * 0.22;
    baseY = mobile ? -vh * 0.34 : -0.1;
    scale = mobile ? Math.min(0.62, vw / 9) : Math.min(1, vw / 13);
  }
  resize();
  window.addEventListener('resize', resize);

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener('pointermove', e => { mouse.tx = (e.clientX / innerWidth - 0.5) * 2; mouse.ty = (e.clientY / innerHeight - 0.5) * 2; }, { passive: true });

  let visible = true, intro = 0;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
  const t0 = performance.now();
  function tick() {
    requestAnimationFrame(tick);
    if (!visible) return;
    const t = (performance.now() - t0) / 1000;
    intro = Math.min(1, intro + 0.012);
    const ease = 1 - Math.pow(1 - intro, 3);
    mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05;
    const sp = Math.min(1.2, scrollY / innerHeight);
    const motion = reduced ? 0 : 1;
    pivot.position.set(baseX + mouse.x * 0.25 * motion, baseY + Math.sin(t * 1.1) * 0.18 * motion + sp * 2.5 - (1 - ease) * 3, 0);
    pivot.scale.setScalar(scale * (0.7 + 0.3 * ease));
    pivot.rotation.set(
      -0.35 + mouse.y * 0.25 + sp * 1.2,
      t * 0.35 * motion + mouse.x * 0.5 + (1 - ease) * 2.5,
      0.25 + Math.sin(t * 0.6) * 0.06 * motion
    );
    db.rotation.y = t * 0.25 * motion; // spin around the handle axis
    const p = pg.attributes.position.array;
    for (let i = 0; i < N; i++) {
      p[i * 3 + 1] += spd[i] * motion; p[i * 3] += Math.sin(t + i) * 0.0015 * motion;
      if (p[i * 3 + 1] > 5) p[i * 3 + 1] = -5;
    }
    pg.attributes.position.needsUpdate = true;
    points.rotation.y = mouse.x * 0.08;
    renderer.render(scene, camera);
  }
  tick();
}

// ======================================================================
// LIFT — Olympic barbell that loads plates with scroll progress
// ======================================================================
export function initLift(canvas, { brand = 'TITAN', onWeight } = {}) {
  const renderer = makeRenderer(canvas);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  scene.environment = envFor(renderer);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

  const M = materials();
  M.knurlTex.repeat.set(30, 2);
  const bar = new THREE.Group();

  // shaft (along X)
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 4.6, 40, 1, true), M.knurled);
  shaft.rotation.z = Math.PI / 2; shaft.castShadow = true; bar.add(shaft);
  const plates = []; // { mesh, target, side, index }
  const set = [25, 20, 15, 10];
  const thick = { 25: 0.34, 20: 0.28, 15: 0.22, 10: 0.16 };
  const radius = { 25: 1.12, 20: 1.12, 15: 1.12, 10: 1.12 };
  const texCache = {};
  [-1, 1].forEach(s => {
    // inner collar & sleeve
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 40), M.gold);
    collar.rotation.z = Math.PI / 2; collar.position.x = s * 2.37; collar.castShadow = true; bar.add(collar);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 1.9, 40), M.chrome);
    sleeve.rotation.z = Math.PI / 2; sleeve.position.x = s * (2.44 + 0.95); sleeve.castShadow = true; bar.add(sleeve);
    let x = 2.5;
    set.forEach((kg, i) => {
      const t = thick[kg], r = radius[kg];
      if (!texCache[kg]) texCache[kg] = new THREE.MeshStandardMaterial({ map: faceTexture({ label: `${kg} KG`, brand }), roughness: 0.55, metalness: 0.05 });
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, t, 72), [M.rubber, texCache[kg], texCache[kg]]);
      body.castShadow = true; g.add(body);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, t + 0.02, 40), M.steel); g.add(hub);
      const lip = new THREE.Mesh(new THREE.TorusGeometry(r - 0.02, 0.025, 12, 72), M.gold);
      lip.rotation.x = Math.PI / 2; g.add(lip);
      g.rotation.z = Math.PI / 2;
      const target = s * (x + t / 2);
      x += t + 0.01;
      g.position.x = target + s * 6; g.visible = false;
      bar.add(g);
      plates.push({ g, target, side: s, index: i, kg });
    });
  });
  bar.position.y = 1.12;
  scene.add(bar);

  // floor with soft shadow + gold glow
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.55 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const glowC = document.createElement('canvas'); glowC.width = glowC.height = 128;
  const gg = glowC.getContext('2d'); const gr = gg.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(227,181,83,0.35)'); gr.addColorStop(1, 'rgba(227,181,83,0)'); gg.fillStyle = gr; gg.fillRect(0, 0, 128, 128);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(glowC), transparent: true, depthWrite: false }));
  glow.rotation.x = -Math.PI / 2; glow.position.y = 0.01; scene.add(glow);

  const key = new THREE.SpotLight(0xfff0d0, 120, 30, Math.PI / 5, 0.6, 1.4);
  key.position.set(2, 9, 5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); scene.add(key);
  const rim = new THREE.PointLight(GOLD, 50, 25); rim.position.set(-5, 3, -4); scene.add(rim);
  scene.add(new THREE.AmbientLight(0xffffff, 0.12));

  let progress = 0, shown = 0, w = 0, h = 0, camR = 11;
  function resize() {
    w = canvas.clientWidth; h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    // fit the full bar width (≈9 units) in view
    // desktop: frame the bar in the right ~60% of the screen (text sits on the left)
    const desk = w >= 960;
    const needW = desk ? 10.5 / 0.62 : 9.2;
    const vfov = THREE.MathUtils.degToRad(camera.fov);
    camR = Math.max(10, (needW / 2) / (Math.tan(vfov / 2) * camera.aspect));
    if (desk) camera.setViewOffset(w, h, -w * 0.2, h * 0.04, w, h); else camera.clearViewOffset();
  }
  resize(); window.addEventListener('resize', resize);

  let visible = false;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
  const t0 = performance.now();
  const ease = x => 1 - Math.pow(1 - x, 4);
  function tick() {
    requestAnimationFrame(tick);
    if (!visible) return;
    const t = (performance.now() - t0) / 1000;
    shown += (progress - shown) * 0.12;
    let kg = 20;
    plates.forEach(p => {
      const start = 0.08 + p.index * 0.2;
      const lp = Math.min(1, Math.max(0, (shown - start) / 0.16));
      p.g.visible = lp > 0.001;
      const e = ease(lp);
      p.g.position.x = p.target + p.side * (1 - e) * 6;
      p.g.position.y = (1 - e) * 1.2;
      p.g.rotation.x = (1 - e) * p.side * 2.2;
      if (lp > 0.85) kg += p.kg;
    });
    if (onWeight) onWeight(kg, shown);
    const ang = -0.75 + shown * 0.6 + Math.sin(t * 0.3) * 0.03;
    camera.position.set(Math.sin(ang) * camR, 2.6 + shown * 0.6, Math.cos(ang) * camR);
    camera.lookAt(0, 0.8, 0);
    bar.position.y = 1.12 + Math.sin(t * 1.3) * 0.02;
    renderer.render(scene, camera);
  }
  tick();
  return { setProgress: v => { progress = v; } };
}
