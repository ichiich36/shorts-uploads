// Tilt-shift miniature street for "How Cars Work - Part 19: why windows fog up" (from the Part 18 page).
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

// ---------------------------------------------------------------- timing (Part 19: 4 people get in, the windshield fogs; later it clears and the car leaves)
const HOOK_END = 10;
const Z_PARK = 14;                                       // parked at the kerb, well before the crossroads
const fogAt = t => t < HOOK_END ? seg(t, P.get + 1.0, P.white + 0.2) : 1 - seg(t, P.H - 0.2, P.clear + 0.1);
function pose(t) {
  if (t < HOOK_END) return { x: 2.35, z: Z_PARK, yaw: 0, pitch: 0, run: t > P.minute - 0.5 };
  const u = Math.max(0, t - P.go + 0.1);
  const z = Z_PARK - 0.5 * 1.6 * u * u, x = 2.35 - 0.45 * seg(t, P.go, P.go + 1.6);
  return { x, z, yaw: 0, pitch: 0, run: true };
}
const greenAt = t => t > (t < HOOK_END ? 99 : P.go + 0.5);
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

// ---------------------------------------------------------------- town crossroads (x across, z along, hero drives to -z)
const Z0 = 120, Z1 = -200, LEN = Z0 - Z1, ZM = (Z0 + Z1) / 2;
const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, LEN + 200), lam(0xffffff, { map: grassTex }));
ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, ZM); ground.receiveShadow = true; scene.add(ground);
function plane(x0, x1, z0, z1, y, mat) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), mat);
  m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.receiveShadow = true; scene.add(m); return m;
}
const tarmac = () => lam(0xffffff, { map: tarmacTex() });
const MARK = lam(C.mark, { emissive: 0x333333 });
plane(-3.9, 3.9, Z1, Z0, 0.02, tarmac());                 // main road, 2 lanes
plane(-200, 200, -28, -13, 0.021, tarmac());               // cross street
const conc = lam(0xffffff, { map: concreteTex });
for (const [x0, x1] of [[3.9, 6.4], [-6.4, -3.9]]) { plane(x0, x1, -13, Z0, 0.05, conc); plane(x0, x1, Z1, -28, 0.05, conc); }
for (const [z0, z1] of [[-13, -10.5], [-30.5, -28]]) { plane(6.4, 200, z0, z1, 0.05, conc); plane(-200, -6.4, z0, z1, 0.05, conc); }
plane(0.05, 3.75, -12.6, -12.1, 0.04, MARK);              // stop line, our lane
plane(-3.75, -0.05, -28.9, -28.4, 0.04, MARK);            // stop line, oncoming
{ // dashed centre line + cross-street centre line
  const geo = new THREE.PlaneGeometry(0.15, 3); geo.rotateX(-Math.PI / 2);
  const inst = new THREE.InstancedMesh(geo, MARK, 200); let i = 0; const m4 = new THREE.Matrix4();
  for (let z = Z0; z > Z1; z -= 6) if (z > -11 || z < -30) inst.setMatrixAt(i++, m4.makeTranslation(0, 0.035, z));
  for (let x = -200; x < 200; x += 6) if (Math.abs(x) > 8) { inst.setMatrixAt(i++, m4.makeRotationY(Math.PI / 2).setPosition(x, 0.035, -20.5)); }
  inst.count = i; inst.receiveShadow = true; scene.add(inst);
}
// traffic light on the right corner (pole + head facing the hero)
const lampMat = c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.05, roughness: 0.3 });
const tl = new THREE.Group(); scene.add(tl); tl.position.set(4.6, 0, -11.6);
{ const pole = box(0.18, 3.4, 0.18, lam(0x50545C)); pole.position.y = 1.7; tl.add(pole);
  const head = box(0.5, 1.4, 0.4, lam(0x24272C), 0.06); head.position.set(0, 3.6, 0); tl.add(head);
  tl.userData.lamps = [0xFF2A2A, 0xFFB020, 0x2EE06A].map((c, i) => { const m = lampMat(c); const l = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 10), m); l.position.set(0, 4.05 - i * 0.44, 0.21); tl.add(l); return m; });
  shadowy(tl); }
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
  const g = new THREE.Group(); const w = 6 + rnd() * 3, d = 7 + rnd() * 3, h = 3 + rnd() * 2.5;
  const b = box(w, h, d, wallMats[Math.floor(rnd() * 3)]); b.position.y = h / 2; g.add(b);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, w * 0.62, 2.2, 4, 1), roofMats[Math.floor(rnd() * 3)]);
  roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, d / w); roof.position.y = h + 1.1; g.add(roof);
  g.position.set(x, 0, z); g.rotation.y = rot; shadowy(g); scene.add(g);
}
for (let z = Z0; z > Z1; z -= 7 + rnd() * 5) { if (z > -9 || z < -32) { tree(7.6 + rnd() * 1.5, z, 0.8 + rnd() * 0.5); tree(-7.6 - rnd() * 1.5, z + 2, 0.8 + rnd() * 0.5); } }
for (let z = Z0; z > Z1; z -= 11 + rnd() * 4) { if (z > -6 || z < -36) { house(14 + rnd() * 3, z, 0); house(-14 - rnd() * 3, z, 0); } }
for (let x = 12; x < 120; x += 11 + rnd() * 4) { house(x, -40 - rnd() * 3, Math.PI / 2); house(-x, -4 + rnd() * 2, Math.PI / 2); house(x, -3 + rnd() * 2, Math.PI / 2); house(-x, -40 - rnd() * 3, Math.PI / 2); }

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
const heroGlass = GLASS.clone(); hero.traverse(o => { if (o.isMesh && o.material === GLASS) o.material = heroGlass; });
const FOG = new THREE.Color(0xE4E9EE), CLEAR = new THREE.Color(0x0E1219);
const behind = makeCar(0x3E6FA8); scene.add(behind);
const cross = makeCar(0xE9E4DA); scene.add(cross);
const cross2 = makeCar(C.yellow); scene.add(cross2);
// 4 toy passengers (capsules with heads) walking from the pavement to the doors
const people = [0xF4A261, 0x2EC4B6, 0x5D6B7A, 0xB5523B].map((c, i) => {
  const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.6, 4, 10), lam(c)); b.position.y = 0.55; g.add(b);
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8), lam(0xE8C3A0)); h.position.y = 1.15; g.add(h); shadowy(g); scene.add(g); return g; });
const START = [[5.2, Z_PARK - 3.2], [5.6, Z_PARK - 1.2], [5.2, Z_PARK + 1.0], [5.8, Z_PARK + 2.6]];
const DOOR = [[3.35, Z_PARK - 0.5], [3.35, Z_PARK - 0.3], [3.35, Z_PARK + 0.9], [3.35, Z_PARK + 1.1]];
// breath puffs inside (tiny white balls rising from the cabin while it fogs)
const puffMat = new THREE.MeshLambertMaterial({ color: 0xEDEFF2, transparent: true });
const puffs = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 1), puffMat.clone()); scene.add(m); return m; });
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
  return;   // no skid marks in this episode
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
    const u = seg(t, 0.2, P.partA + 0.5);
    return { p: lerp(56, 66, u) * Math.PI / 180, a: lerp(30, 42, u) * Math.PI / 180, d: lerp(46, 30, u) };
  }
  const u = seg(t, P.H - 0.3, P.I + 0.3);
  return { p: lerp(66, 54, u) * Math.PI / 180, a: lerp(40, 16, u) * Math.PI / 180, d: lerp(30, 50, u) };
}

// ---------------------------------------------------------------- frame
function place(t) {
  const hp = pose(t);
  hero.position.set(hp.x, 0, hp.z); hero.rotation.set(0, 0, 0);
  const roll = t < HOOK_END ? 0 : Math.max(0, t - P.go + 0.1) ** 2 * 0.8 / 0.34;
  hero.userData.wheels.forEach(w => { w.rotation.x = -roll; });
  const f = fogAt(t); heroGlass.color.copy(CLEAR).lerp(FOG, f); heroGlass.roughness = lerp(0.08, 0.9, f); heroGlass.clearcoat = 1 - f;
  behind.position.set(2.35, 0, Z_PARK + 7.5);
  cross.position.set(9.5, 0, -16.6); cross.rotation.y = Math.PI / 2; cross.visible = true;
  cross2.position.set(-1.875, 0, lerp(-60, 40, clamp(((t < HOOK_END ? t : t - 40) + 0.5) / 7))); cross2.rotation.y = Math.PI;
  tl.userData.lamps[0].emissiveIntensity = greenAt(t) ? 0.05 : 3.2; tl.userData.lamps[2].emissiveIntensity = greenAt(t) ? 3.2 : 0.05;
  // passengers walk to the doors and get in (hook only)
  people.forEach((p, i) => {
    const t0 = P.people - 0.2 + i * 0.25, u = seg(t, t0, t0 + 1.9);
    p.visible = t < HOOK_END && u < 0.97;
    p.position.set(lerp(START[i][0], DOOR[i][0], u), 0.06 * Math.abs(Math.sin(t * 12)) * (u > 0 && u < 1 ? 1 : 0), lerp(START[i][1], DOOR[i][1], u));
  });
  // breath puffs above the roof while fogging up
  puffs.forEach((p, i) => {
    const per = 0.3, age = ((t - i * per) % (per * puffs.length) + per * puffs.length) % (per * puffs.length);
    const on = t < HOOK_END && t - age > P.get + 1.0 && age < 1.2; p.visible = on; if (!on) return;
    const sx = [-0.4, 0.4][i % 2], sz = [-0.4, 0.6][(i >> 1) % 2];
    p.position.set(hp.x + sx, 1.55 + 0.7 * age, hp.z + sz); p.scale.setScalar(0.35 + 0.8 * age); p.material.opacity = 0.55 * (1 - age / 1.2);
  });
  const kT = t < HOOK_END ? 0 : clamp((t - P.go + 0.3) / 0.4);
  tealL.forEach((l, i) => { l.position.set(1.875, 0, Z_PARK - 5 - 3.6 * i); setLens(l, clamp(kT * 1.6 - i * 0.12)); });
  redL.forEach(l => setLens(l, 0));
  disc.visible = false; discGlow.visible = false;
  return hp;
}

window.renderFrame = t => {
  const hp = place(t);
  const { p, a, d } = camParams(t);
  const tgt = new THREE.Vector3(hp.x - 0.6, 0.6, hp.z - 1.5);
  camera.position.set(tgt.x + d * Math.cos(p) * Math.sin(a), d * Math.sin(p), tgt.z + d * Math.cos(p) * Math.cos(a));
  camera.up.set(-Math.sin(a), 0, -Math.cos(a)); camera.lookAt(tgt);
  sun.position.set(tgt.x - 70, 60, tgt.z + 30); sun.target.position.copy(tgt);
  renderer.setRenderTarget(rtA); renderer.render(scene, camera);
  // tilt-shift grows in after the flat board view (k), band follows the car
  const k = 1;
  Object.assign(blurMat.uniforms.k, { value: k });
  blurMat.uniforms.tex.value = rtA.texture; blurMat.uniforms.dir.value.set(1, 0); blurMat.uniforms.final.value = 0;
  renderer.setRenderTarget(rtB); renderer.render(quadScene, quadCam);
  blurMat.uniforms.tex.value = rtB.texture; blurMat.uniforms.dir.value.set(0, 1); blurMat.uniforms.final.value = 1;
  renderer.setRenderTarget(null); renderer.render(quadScene, quadCam);
  return renderer.domElement.toDataURL('image/jpeg', 0.93);
};
window.ready = true;
