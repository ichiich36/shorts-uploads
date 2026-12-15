// Tilt-shift miniature Autobahn for "How Cars Work - ESP" (video time t = 18.2 .. 37.7 s).
// Toy diorama, hard sun, navy shadows, narrow focus band, physical glowing lens markers in the tarmac.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const W = 1080, H = 1920;
const P = await (await fetch('params.json')).json();      // word times from timeline.json (written by render.py)
const C = {
  concrete: 0xDFD5C6, asphalt: 0x2B2D32, grass: 0x2D7D46, mark: 0xFFFFFF, red: 0xD72638, teal: 0x2EC4B6,
  lacquer: 0xC1121F, yellow: 0xF4A261, navy: 0x1B2432
};
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const seg = (t, a, b) => ease((t - a) / (b - a));
const lerp = (a, b, u) => a + (b - a) * u;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---------------------------------------------------------------- timing
const V = 36;                          // 80 mph in m/s
const rate = t => lerp(1, 0.25, seg(t, P.slow0, P.slow1));   // slow motion x0.25 from the slide on
const S_T = [], DT = 0.002, T0 = 17.0;
{ let s = 0; for (let t = T0; t < 40; t += DT) { S_T.push(s); s += rate(t) * DT; } }
const S = t => { const i = (t - T0) / DT; const a = Math.floor(clamp(i, 0, S_T.length - 2)); return lerp(S_T[a], S_T[a + 1], i - a); };
// lateral position (m) of the hero car, keyed on the words
function xcar(t) {
  return lerp(0, -3.05, seg(t, P.left - 0.3, P.right + 0.15)) + lerp(0, -0.75, seg(t, P.right - 0.1, P.slow1 + 0.3))
    + lerp(0, 0.8, seg(t, P.slow1, P.brakes)) + lerp(0, -0.7, seg(t, P.brakes, P.line));
}
function beta(t) {   // oversteer: extra yaw to the right (rad)
  const up = seg(t, P.steps - 0.2, P.oversteer - 0.3) * 0.44 + seg(t, P.oversteer - 0.3, P.brakes + 0.2) * 0.05;
  const back = seg(t, P.brakes + 0.15, P.drags + 0.4);
  return up * (1 - back) - 0.05 * Math.sin(Math.PI * clamp((t - P.drags) / 1.6)) ;
}
// ---- hook (video t < HOOK_END): the same swerve WITHOUT ESP -> the rear comes all the way round
const HOOK_END = 10;
const rateH = t => lerp(1, 0.35, seg(t, P.swerve + 1.0, P.swerve + 1.6));   // slow motion x0.35 for the spin
const SH_T = []; { let s = 0; for (let t = 0; t < HOOK_END + 1; t += DT) { SH_T.push(s); s += rateH(t) * DT; } }
const SH = t => { const i = t / DT; const a = Math.floor(clamp(i, 0, SH_T.length - 2)); return lerp(SH_T[a], SH_T[a + 1], i - a); };
const xh = t => lerp(0, -2.6, seg(t, P.swerve - 0.1, P.swerve + 1.0)) + lerp(0, 1.8, seg(t, P.swerve + 1.3, P.front + 0.4));
const betaH = t => 3.25 * seg(t, P.swerve + 1.05, P.front + 0.2);
function poseH(t) {
  const h = 0.02, dx = (xh(t + h) - xh(t - h)) / (2 * h) / rateH(t);
  const path = Math.atan2(dx, V);
  return { x: xh(t), z: -V * SH(t), path, yaw: path + betaH(t) };
}
const steerH = t => -0.3 * Math.sin(Math.PI * clamp((t - P.swerve + 0.1) / 0.8)) + 0.35 * Math.sin(Math.PI * clamp((t - P.swerve - 0.6) / 0.9))
  - 0.3 * Math.sin(Math.PI * clamp((t - P.swerve - 1.6) / 2.4));
function pose(t) {
  if (t < HOOK_END) return poseH(t);
  const h = 0.02, dx = (xcar(t + h) - xcar(t - h)) / (2 * h) / rate(t);
  const path = Math.atan2(dx, V);
  return { x: xcar(t), z: -V * S(t), path, yaw: path + beta(t) };
}
const steerAng = t => t < HOOK_END ? steerH(t) : -0.28 * Math.sin(Math.PI * clamp((t - P.left + 0.3) / 0.75)) + 0.3 * Math.sin(Math.PI * clamp((t - P.right + 0.2) / 1.4));
const brakeK = t => t < HOOK_END ? 0 : clamp((t - P.brakes + 0.05) / 0.2) * (1 - seg(t, P.drags + 0.3, P.line + 0.2));

// ---------------------------------------------------------------- renderer
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(C.grass);
const pmrem = new THREE.PMREMGenerator(renderer);
const ENV = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const camera = new THREE.PerspectiveCamera(28, W / H, 5, 900);

const hemi = new THREE.HemisphereLight(0xC4CFE4, C.navy, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xFFEBD0, 5.2);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 260 });
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);

// ---------------------------------------------------------------- textures
function canvasTex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t;
}
const speck = (g, w, h, base, n, cols, sz) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; const s = sz * (0.5 + rnd()); g.fillRect(rnd() * w, rnd() * h, s, s); }
};
const tarmacTex = () => canvasTex(512, 512, (g, w, h) => speck(g, w, h, '#2B2D32', 26000, ['#24262B', '#34363C', '#3B3D43', '#202227', '#45464B'], 2.2), [3, 60]);
const grassTex = canvasTex(512, 512, (g, w, h) => speck(g, w, h, '#2D7D46', 16000, ['#2A7442', '#338A4E', '#27693D', '#3A9356'], 3), [60, 160]);
const concreteTex = canvasTex(256, 256, (g, w, h) => speck(g, w, h, '#DFD5C6', 5000, ['#D6CBBB', '#E6DDCF', '#CFC3B2'], 2), [1, 40]);

// ---------------------------------------------------------------- materials
const lam = (color, ex = {}) => new THREE.MeshLambertMaterial({ color, ...ex });
const lacquer = color => new THREE.MeshPhysicalMaterial({ color, roughness: 0.32, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.08, envMap: ENV, envMapIntensity: 0.9 });
const GLASS = new THREE.MeshPhysicalMaterial({ color: 0x0E1219, roughness: 0.08, metalness: 0.2, envMap: ENV, envMapIntensity: 1.2, clearcoat: 1 });
const TYRE = lam(0x17181C), RIM = lam(0xB9BCC2);
const shadowy = m => { m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return m; };
const box = (w, h, d, mat, r = 0) => new THREE.Mesh(r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d), mat);

// ---------------------------------------------------------------- road layout (x across, z along, car drives to -z)
const Z0 = 80, Z1 = -560, LEN = Z0 - Z1, ZM = (Z0 + Z1) / 2;
const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, LEN + 200), lam(0xffffff, { map: grassTex }));
ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, ZM); ground.receiveShadow = true; scene.add(ground);
function strip(x0, x1, y, mat) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, LEN), mat);
  m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, y, ZM); m.receiveShadow = true; scene.add(m); return m;
}
const tarmac = () => lam(0xffffff, { map: tarmacTex() });
strip(-6.4, 8.6, 0.02, tarmac());            // our carriageway (3 lanes + hard shoulder)
strip(-25.6, -9.6, 0.02, tarmac());          // opposite carriageway
strip(8.6, 9.6, 0.03, lam(0xffffff, { map: concreteTex }));   // concrete verge kerbs
strip(-26.6, -25.6, 0.03, lam(0xffffff, { map: concreteTex }));
const MARK = lam(C.mark, { emissive: 0x333333 });
const solid = (x, w) => strip(x - w / 2, x + w / 2, 0.035, MARK);
solid(-5.75, 0.3); solid(5.75, 0.3); solid(-10.35, 0.3); solid(-21.6, 0.3);
{   // dashed lane lines: 6 m dash, 12 m gap
  const geo = new THREE.PlaneGeometry(0.16, 6); geo.rotateX(-Math.PI / 2);
  const xs = [-1.875, 1.875, -14.1, -17.85];
  const inst = new THREE.InstancedMesh(geo, MARK, xs.length * Math.ceil(LEN / 18));
  let i = 0; const m4 = new THREE.Matrix4();
  for (const x of xs) for (let z = Z0; z > Z1; z -= 18) inst.setMatrixAt(i++, m4.makeTranslation(x, 0.035, z));
  inst.count = i; inst.receiveShadow = true; scene.add(inst);
}
{   // double steel guardrail in the grass median + posts
  const rail = lam(0xC9CDD3);
  for (const x of [-7.3, -8.7]) {
    const r = box(0.08, 0.32, LEN, rail); r.position.set(x, 0.62, ZM); shadowy(r); scene.add(r);
    const pg = new THREE.BoxGeometry(0.12, 0.7, 0.12);
    const inst = new THREE.InstancedMesh(pg, lam(0x9AA0A8), Math.ceil(LEN / 4)); const m4 = new THREE.Matrix4(); let i = 0;
    for (let z = Z0; z > Z1; z -= 4) inst.setMatrixAt(i++, m4.makeTranslation(x + (x < -8 ? -0.1 : 0.1), 0.35, z));
    inst.count = i; inst.castShadow = true; scene.add(inst);
  }
}
// trees + toy houses with roof vents
const treeGeo = new THREE.IcosahedronGeometry(1, 1), trunkGeo = new THREE.CylinderGeometry(0.15, 0.2, 1.4, 6);
const crownMats = [lam(0x1F6B3A, { flatShading: true }), lam(0x2E8A45, { flatShading: true }), lam(0x3F9C4F, { flatShading: true })];
function tree(x, z, s) {
  const g = new THREE.Group();
  const tr = new THREE.Mesh(trunkGeo, lam(0x6B4A33)); tr.position.y = 0.7 * s; tr.scale.setScalar(s); g.add(tr);
  const cr = new THREE.Mesh(treeGeo, crownMats[Math.floor(rnd() * 3)]); cr.position.y = 2.1 * s; cr.scale.set(1.3 * s, 1.6 * s, 1.3 * s); g.add(cr);
  g.position.set(x, 0, z); shadowy(g); scene.add(g);
}
const roofMats = [lam(0xB5523B), lam(0x5D6B7A), lam(0x8C4A3A)], wallMats = [lam(C.concrete), lam(0xEDE6DA), lam(0xD9C9B0)];
function house(x, z, rot) {
  const g = new THREE.Group(); const w = 6 + rnd() * 3, d = 8 + rnd() * 4, h = 3 + rnd() * 2.5;
  const b = box(w, h, d, wallMats[Math.floor(rnd() * 3)]); b.position.y = h / 2; g.add(b);
  if (rnd() < 0.55) {
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, w * 0.62, 2.2, 4, 1), roofMats[Math.floor(rnd() * 3)]);
    roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, d / w); roof.position.y = h + 1.1; g.add(roof);
  } else {
    const top = box(w, 0.25, d, lam(0x8E949C)); top.position.y = h + 0.12; g.add(top);
    for (let k = 0; k < 3; k++) {     // roof vents
      const v = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.7, 10), lam(0xC8CDD3)); v.position.set((rnd() - 0.5) * w * 0.6, h + 0.6, (rnd() - 0.5) * d * 0.6); g.add(v);
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.12, 10), lam(0x9AA0A8)); c.position.copy(v.position); c.position.y += 0.4; g.add(c);
    }
    const ac = box(1.6, 0.9, 1.2, lam(0xD8DCE0)); ac.position.set(w * 0.2, h + 0.7, -d * 0.25); g.add(ac);
  }
  g.position.set(x, 0, z); g.rotation.y = rot; shadowy(g); scene.add(g);
}
for (let z = Z0; z > Z1; z -= 7 + rnd() * 6) {
  tree(10.5 + rnd() * 3, z, 0.9 + rnd() * 0.6);
  if (rnd() < 0.6) tree(-29 - rnd() * 5, z + 3, 0.9 + rnd() * 0.6);
  if (rnd() < 0.35) tree(-8 + (rnd() - 0.5) * 0.4, z + 5, 0.55 + rnd() * 0.2);
}
for (let z = Z0; z > Z1; z -= 16 + rnd() * 8) { house(17 + rnd() * 4, z, (rnd() - 0.5) * 0.2); if (rnd() < 0.7) house(-34 - rnd() * 4, z, (rnd() - 0.5) * 0.2); }

// ---------------------------------------------------------------- vehicles
function wheel(r = 0.34, w = 0.26) {
  const g = new THREE.Group();
  const ty = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 18), TYRE); ty.rotation.z = Math.PI / 2; g.add(ty);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.6, r * 0.6, w + 0.02, 14), RIM); rim.rotation.z = Math.PI / 2; g.add(rim);
  return g;
}
function makeCar(color, len = 4.5, wid = 1.82) {
  const g = new THREE.Group(); const body = lacquer(color);
  const b = box(wid, 0.62, len, body, 0.22); b.position.y = 0.62; g.add(b);
  const cab = box(wid * 0.84, 0.52, len * 0.5, GLASS, 0.2); cab.position.set(0, 1.12, len * 0.04); g.add(cab);
  const roof = box(wid * 0.8, 0.1, len * 0.36, body, 0.05); roof.position.set(0, 1.39, len * 0.06); g.add(roof);
  for (const sx of [-1, 1]) {
    const hl = box(0.36, 0.12, 0.06, new THREE.MeshBasicMaterial({ color: 0xFFF4D8 })); hl.position.set(sx * wid * 0.32, 0.7, -len / 2 - 0.01); g.add(hl);
    const tl = box(0.4, 0.12, 0.06, new THREE.MeshBasicMaterial({ color: 0x7A0A10 })); tl.position.set(sx * wid * 0.32, 0.74, len / 2 + 0.01); g.add(tl); g.userData['tail' + sx] = tl;
  }
  g.userData.wheels = [];
  for (const [wx, wz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const wh = wheel(); wh.position.set(wx * (wid / 2 - 0.05), 0.34, wz * len * 0.3); g.add(wh); g.userData.wheels.push(wh);
  }
  return shadowy(g);
}
function makeTruck() {
  const g = new THREE.Group();
  const cab = box(2.5, 2.7, 2.3, lacquer(C.yellow), 0.25); cab.position.set(0, 1.75, -6.6); g.add(cab);
  const ws = box(2.2, 0.9, 0.1, GLASS); ws.position.set(0, 2.4, -7.76); g.add(ws);
  const tr = box(2.55, 3.1, 11.5, lam(C.concrete), 0.08); tr.position.set(0, 2.15, 0.6); g.add(tr);
  const band = box(2.58, 0.35, 11.52, lam(0x2E6FB0)); band.position.set(0, 1.25, 0.6); g.add(band);
  for (const z of [-6.6, -4.6, 3.4, 4.6, 5.8]) for (const sx of [-1, 1]) { const wh = wheel(0.5, 0.4); wh.position.set(sx * 1.08, 0.5, z); g.add(wh); }
  return shadowy(g);
}
const hero = makeCar(C.lacquer); scene.add(hero);
const truck = makeTruck(); scene.add(truck);
// background traffic: [lane x, speed m/s (neg = oncoming), start offset, colour]
const TRAFFIC = [[3.75, 30, 95, 0x3E6FA8], [-3.75, 44, -120, 0xE9E4DA],
  [-12.2, -33, -60, 0xE9E4DA], [-15.95, -38, 10, 0x2E6FB0], [-15.95, -38, 120, C.lacquer], [-19.7, -27, 60, 0x4C7A5A], [-12.2, -33, 170, C.yellow]];
const traffic = TRAFFIC.map(([x, v, off, col]) => { const c = makeCar(col); if (v < 0) c.rotation.y = Math.PI; scene.add(c); return c; });

// ---------------------------------------------------------------- luminous lenses embedded in the tarmac
const GLOWTEX = canvasTex(128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
function lens(color) {
  const g = new THREE.Group();
  const bez = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.05, 24), lam(0x50545C)); bez.position.y = 0.03; g.add(bez);
  const glass = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 2.2, roughness: 0.2 });
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), glass); cap.scale.y = 0.35; cap.position.y = 0.05; g.add(cap);
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: GLOWTEX, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  gl.rotation.x = -Math.PI / 2; gl.position.y = 0.06; g.add(gl);
  g.userData = { glass, gl }; scene.add(g); return g;
}
const tealL = Array.from({ length: 8 }, () => lens(C.teal));
const redL = Array.from({ length: 8 }, () => lens(C.red));
const setLens = (l, k) => { l.visible = k > 0.01; l.userData.glass.emissiveIntensity = 2.4 * k; l.userData.gl.material.opacity = 0.75 * k; l.scale.setScalar(0.6 + 0.4 * k); };
// glowing brake disc on the outer (left) front wheel
const discMat = new THREE.MeshBasicMaterial({ color: 0xFF5A2A, transparent: true });
const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.05, 20), discMat); disc.rotation.z = Math.PI / 2;
hero.userData.wheels[0].add(disc); disc.position.x = -0.16;
const discGlow = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), new THREE.MeshBasicMaterial({ map: GLOWTEX, color: 0xFF3B2A, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
discGlow.rotation.x = -Math.PI / 2; scene.add(discGlow);

// ---------------------------------------------------------------- skid marks (ribbons from sampled rear-wheel positions)
const skidMat = new THREE.MeshBasicMaterial({ color: 0x0B0C0F, transparent: true, opacity: 0.55, depthWrite: false });
let skidMesh = null;
// local (lx right, lz back) -> world; yaw > 0 turns the nose (-z) toward +x
function L2W(p, lx, lz) { const c = Math.cos(p.yaw), s = Math.sin(p.yaw); return [p.x + lx * c - lz * s, p.z + lx * s + lz * c]; }
function buildSkids(t) {
  if (skidMesh) { scene.remove(skidMesh); skidMesh.geometry.dispose(); skidMesh = null; }
  const ta = t < HOOK_END ? P.swerve + 1.05 : P.steps - 0.1; if (t < ta + 0.05) return;
  const tb = t < HOOK_END ? 1e9 : P.brakes;
  const pos = [], idx = [];
  for (const [lx, lz, from] of [[-0.86, 1.35, ta], [0.86, 1.35, ta], [-0.86, -1.35, tb]]) {
    if (t < from + 0.05) continue;
    const n = Math.max(2, Math.ceil((t - from) * 30)); const base = pos.length / 3;
    for (let i = 0; i <= n; i++) {
      const ti = from + (t - from) * i / n, p = pose(ti), [x, z] = L2W(p, lx, lz);
      const nx = Math.cos(p.yaw) * 0.12, nz = Math.sin(p.yaw) * 0.12;
      pos.push(x - nx, 0.04, z - nz, x + nx, 0.04, z + nz);
      if (i) { const a = base + 2 * (i - 1); idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  skidMesh = new THREE.Mesh(g, skidMat); scene.add(skidMesh);
}

// ---------------------------------------------------------------- tilt-shift post (variable gaussian, then tone map + navy shadows)
const rtOpt = { type: THREE.HalfFloatType, samples: 4, colorSpace: THREE.LinearSRGBColorSpace };
const rtA = new THREE.WebGLRenderTarget(W, H, rtOpt), rtB = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const blurMat = new THREE.ShaderMaterial({
  uniforms: { tex: { value: null }, dir: { value: new THREE.Vector2() }, yc: { value: 960 }, band: { value: 110 }, maxR: { value: 22 }, k: { value: 1 }, final: { value: 0 }, expo: { value: 1.25 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: `
    uniform sampler2D tex; uniform vec2 dir; uniform float yc, band, maxR, k, final, expo; varying vec2 vUv;
    vec3 neutral(vec3 c){ float x = min(c.r, min(c.g, c.b)); float off = x < 0.08 ? x - 6.25*x*x : 0.04; c -= off;
      float pk = max(c.r, max(c.g, c.b)); if (pk < 0.8) return c; float d = 0.2; float np = 1. - d*d/(pk + d - 0.8);
      c *= np/pk; float g = 1. - 1./(0.15*(pk - np) + 1.); return mix(c, vec3(np), g); }
    vec3 srgb(vec3 c){ return mix(c*12.92, 1.055*pow(c, vec3(1./2.4)) - 0.055, step(0.0031308, c)); }
    void main(){
      float y = (1. - vUv.y) * ${H}.;
      float r = k * maxR * smoothstep(band, band + 400., abs(y - yc));
      vec3 acc = vec3(0.); float wsum = 0.;
      for (int i = -12; i <= 12; i++) { float fi = float(i) / 12.; float w = exp(-3.*fi*fi);
        acc += texture2D(tex, vUv + dir * fi * r / vec2(${W}., ${H}.)).rgb * w; wsum += w; }
      vec3 c = acc / wsum;
      if (final > 0.5) {
        c = neutral(c * expo);
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        c = mix(vec3(l), c, 1.18);
        float sh = 1. - smoothstep(0.02, 0.09, l);
        c = mix(c, c * vec3(0.7, 0.85, 1.3) + vec3(0.005, 0.01, 0.025), 0.7 * sh);
        c = srgb(clamp(c, 0., 1.));
      }
      gl_FragColor = vec4(c, 1.);
    }`
});
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), blurMat); const quadScene = new THREE.Scene(); quadScene.add(quad);

// ---------------------------------------------------------------- camera path (pitch deg, azimuth deg, distance m)
function camParams(t) {
  if (t < HOOK_END) {
    const u = seg(t, P.swerve + 0.9, P.front);
    return { p: lerp(54, 60, u) * Math.PI / 180, a: (20 + 22 * clamp(t / 5)) * Math.PI / 180, d: lerp(60, 46, u) };
  }
  let p = 90, a = 0, d = 80;
  const u1 = seg(t, P.now + 0.35, P.truck + 0.4);            // tilt from top-down to oblique
  p = lerp(90, 50, u1); a = lerp(0, 32, u1); d = lerp(80, 100, u1);
  a += 10 * seg(t, P.truck + 0.4, P.steps);
  const u2 = seg(t, P.steps - 0.3, P.rotates);               // move in for the slide
  p = lerp(p, 62, u2); a = lerp(a, 14, u2); d = lerp(d, 66, u2);
  a = lerp(a, -12, seg(t, P.rotates, P.drags));
  const u3 = seg(t, P.line - 0.5, P.why - 0.15);              // rise back to the flat board view
  p = lerp(p, 90, u3); a = lerp(a, 0, u3); d = lerp(d, 80, u3);
  return { p: p * Math.PI / 180, a: a * Math.PI / 180, d };
}

// ---------------------------------------------------------------- frame
function place(t) {
  const hp = pose(t);
  hero.position.set(hp.x, 0, hp.z); hero.rotation.y = -hp.yaw;
  const st = steerAng(t);
  hero.userData.wheels[0].rotation.y = -st; hero.userData.wheels[1].rotation.y = -st;
  // truck: ahead in the right lane, drifts into ours
  const tz = pose(P.truck).z - 34 - 28 * (S(t) - S(P.truck));
  truck.visible = t >= HOOK_END;
  truck.position.set(lerp(3.75, 1.35, seg(t, P.drifts - 0.1, P.lane + 0.5)), 0, tz);
  truck.rotation.y = -0.08 * Math.sin(Math.PI * clamp((t - P.drifts + 0.1) / 1.9));
  TRAFFIC.forEach(([x, v, off], i) => {
    let z = off - v * (t < HOOK_END ? SH(t) : S(t)); const rel = ((z - hp.z + 160) % 320 + 320) % 320 - 160; traffic[i].position.set(x, 0, hp.z + rel);
  });
  // brake + lenses
  const bk = brakeK(t);
  discMat.opacity = bk; disc.visible = bk > 0.01;
  const [fx, fz] = L2W(hp, -0.95, -1.35); discGlow.position.set(fx, 0.08, fz); discGlow.material.opacity = 0.9 * bk; discGlow.visible = bk > 0.01;
  for (const sx of [-1, 1]) hero.userData['tail' + sx].material.color.setHex(bk > 0.3 ? 0xFF2030 : 0x7A0A10);
  const kT = clamp((t - P.steering + 0.1) / 0.4) * (1 - seg(t, P.line - 0.2, P.line + 0.5));
  const kR = clamp((t - P.rotates + 0.1) / 0.4) * (1 - seg(t, P.drags + 0.2, P.line));
  tealL.forEach((l, i) => {
    const dz = 5 + 3.6 * i, ki = clamp(kT * 1.6 - i * 0.08);
    l.position.set(hp.x + Math.sin(hp.path) * dz, 0, hp.z - Math.cos(hp.path) * dz); setLens(l, ki);
  });
  redL.forEach((l, i) => {
    const dz = 5 + 3.6 * i, ki = clamp(kR * 1.6 - i * 0.08);
    l.position.set(hp.x + Math.sin(hp.yaw) * dz, 0, hp.z - Math.cos(hp.yaw) * dz); setLens(l, ki);
  });
  buildSkids(t);
  return hp;
}

window.renderFrame = t => {
  const hp = place(t);
  const { p, a, d } = camParams(t);
  const tgt = new THREE.Vector3(hp.x, 0.6, hp.z);
  camera.position.set(tgt.x + d * Math.cos(p) * Math.sin(a), d * Math.sin(p), tgt.z + d * Math.cos(p) * Math.cos(a));
  camera.up.set(-Math.sin(a), 0, -Math.cos(a)); camera.lookAt(tgt);
  sun.position.set(tgt.x - 70, 60, tgt.z + 30); sun.target.position.copy(tgt);
  renderer.setRenderTarget(rtA); renderer.render(scene, camera);
  // tilt-shift grows in after the flat board view (k), band follows the car
  const k = t < HOOK_END ? 1 : lerp(0.15, 1, seg(t, P.now, P.truck)) * lerp(1, 0.3, seg(t, P.line - 0.3, P.why));
  Object.assign(blurMat.uniforms.k, { value: k });
  blurMat.uniforms.tex.value = rtA.texture; blurMat.uniforms.dir.value.set(1, 0); blurMat.uniforms.final.value = 0;
  renderer.setRenderTarget(rtB); renderer.render(quadScene, quadCam);
  blurMat.uniforms.tex.value = rtB.texture; blurMat.uniforms.dir.value.set(0, 1); blurMat.uniforms.final.value = 1;
  renderer.setRenderTarget(null); renderer.render(quadScene, quadCam);
  return renderer.domElement.toDataURL('image/jpeg', 0.93);
};
window.ready = true;
