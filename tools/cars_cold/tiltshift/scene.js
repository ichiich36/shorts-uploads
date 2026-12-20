// Tilt-shift miniature snowy town road for "How Cars Work - Cold battery" (hook 0..5 s: parked car, key turned, click click click;
// H ~46..52 s: short winter trip, the car drives one block and parks again).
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
// hook: parked at z = 0, key turned (dim headlights), every "click" the starter pulls the voltage down -> lights dip.
// H: the car comes down the road at 40 km/h, brakes and parks at z = 0 again (speed falls linearly -> parabola).
const HOOK_END = 9, V0 = 11.1, ZSTOP = 0;
const PH = () => ({ tb: P.time, ts: P.took + 0.2 });
function carZ(t) { if (t < HOOK_END) return ZSTOP; const { tb, ts } = PH(), D = V0 * (ts - tb) / 2;
  if (t < tb) return ZSTOP + D + V0 * (tb - t); if (t < ts) { const u = (t - tb) / (ts - tb); return ZSTOP + D * (1 - u) * (1 - u); } return ZSTOP; }
function carV(t) { if (t < HOOK_END) return 0; const { tb, ts } = PH(); return t < tb ? V0 : t < ts ? V0 * (1 - (t - tb) / (ts - tb)) : 0; }
const braking = t => { if (t < HOOK_END) return 0; const { tb, ts } = PH(); return t >= tb - 0.05 && t < ts + 0.6 ? 1 : 0; };
// headlight level: off -> key on (dim) -> dips on every click
function lights(t) {
  if (t >= HOOK_END) return 1;
  let l = 0.75 * clamp((t - P.key) / 0.2);
  for (const c of [P.click1, P.click2, P.click3]) { const d = t - c; if (d > -0.02 && d < 0.35) l *= 0.18 + 0.82 * clamp(d / 0.35) ** 2; }
  return l;
}
function pose(t) { return { x: 0, z: carZ(t), yaw: 0 }; }

// ---------------------------------------------------------------- renderer
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xE9EEF4);
const pmrem = new THREE.PMREMGenerator(renderer);
const ENV = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const camera = new THREE.PerspectiveCamera(28, W / H, 5, 900);

const hemi = new THREE.HemisphereLight(0xC8D4E6, C.navy, 1.7); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xDDE6F4, 2.4);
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
const tarmacTex = () => canvasTex(512, 512, (g, w, h) => { speck(g, w, h, '#34373D', 26000, ['#2C2F35', '#3B3E44', '#45484F', '#2A2C31'], 2.2);
  g.fillStyle = 'rgba(220,228,238,0.7)'; for (let i = 0; i < 700; i++) g.fillRect(rnd() * w, rnd() * h, 1.5, 1.5); }, [3, 60]);   // wet winter road
const grassTex = canvasTex(512, 512, (g, w, h) => speck(g, w, h, '#EEF2F7', 16000, ['#E2E8F0', '#F7F9FC', '#D9E1EB', '#FFFFFF'], 3), [60, 160]);   // snow
const concreteTex = canvasTex(256, 256, (g, w, h) => speck(g, w, h, '#DFD5C6', 5000, ['#D6CBBB', '#E6DDCF', '#CFC3B2'], 2), [1, 40]);

// ---------------------------------------------------------------- materials
const lam = (color, ex = {}) => new THREE.MeshLambertMaterial({ color, ...ex });
const lacquer = color => new THREE.MeshPhysicalMaterial({ color, roughness: 0.32, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.08, envMap: ENV, envMapIntensity: 0.9 });
const GLASS = new THREE.MeshPhysicalMaterial({ color: 0x0E1219, roughness: 0.08, metalness: 0.2, envMap: ENV, envMapIntensity: 1.2, clearcoat: 1 });
const TYRE = lam(0x17181C), RIM = lam(0xB9BCC2);
const shadowy = m => { m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return m; };
const box = (w, h, d, mat, r = 0) => new THREE.Mesh(r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d), mat);

// ---------------------------------------------------------------- road layout (x across, z along, car drives to -z)
const Z0 = 220, Z1 = -320, LEN = Z0 - Z1, ZM = (Z0 + Z1) / 2;
const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, LEN + 200), lam(0xffffff, { map: grassTex }));
ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, ZM); ground.receiveShadow = true; scene.add(ground);
function strip(x0, x1, y, mat) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, LEN), mat);
  m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, y, ZM); m.receiveShadow = true; scene.add(m); return m;
}
const tarmac = () => new THREE.MeshStandardMaterial({ color: 0xffffff, map: tarmacTex(), roughness: 0.85, metalness: 0.05, envMap: ENV, envMapIntensity: 0.2 });   // dry town road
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
const crownMats = [lam(0x2F5A44, { flatShading: true }), lam(0xE8EEF5, { flatShading: true }), lam(0xD7E0EA, { flatShading: true })];   // snowy crowns
function tree(x, z, s) {
  const g = new THREE.Group();
  const tr = new THREE.Mesh(trunkGeo, lam(0x6B4A33)); tr.position.y = 0.7 * s; tr.scale.setScalar(s); g.add(tr);
  const cr = new THREE.Mesh(treeGeo, crownMats[Math.floor(rnd() * 3)]); cr.position.y = 2.1 * s; cr.scale.set(1.3 * s, 1.6 * s, 1.3 * s); g.add(cr);
  g.position.set(x, 0, z); shadowy(g); scene.add(g);
}
const roofMats = [lam(0xF2F5F9), lam(0xE6ECF3), lam(0xF7F9FB)], wallMats = [lam(C.concrete), lam(0xEDE6DA), lam(0xD9C9B0)];
function house(x, z, rot) {
  const g = new THREE.Group(); const w = 6 + rnd() * 3, d = 8 + rnd() * 4, h = 3 + rnd() * 2.5;
  const b = box(w, h, d, wallMats[Math.floor(rnd() * 3)]); b.position.y = h / 2; g.add(b);
  if (rnd() < 0.55) {
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, w * 0.62, 2.2, 4, 1), roofMats[Math.floor(rnd() * 3)]);
    roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, d / w); roof.position.y = h + 1.1; g.add(roof);
  } else {
    const top = box(w, 0.25, d, lam(0xEEF2F7)); top.position.y = h + 0.12; g.add(top);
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
// background traffic: [lane x, speed m/s (neg = oncoming), start offset, colour]
const TRAFFIC = [[-12.2, -25, -60, 0xE9E4DA], [-15.95, -28, 10, 0x2E6FB0], [-15.95, -28, 120, C.yellow], [-19.7, -22, 60, 0x4C7A5A]];
const traffic = TRAFFIC.map(([x, v, off, col]) => { const c = makeCar(col); if (v < 0) c.rotation.y = Math.PI; scene.add(c); return c; });
const GLOWTEX = canvasTex(128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
// ---------------------------------------------------------------- snow on the hero car, headlight glow, falling snow
{ const sm = lam(0xF4F7FB); const r = box(1.4, 0.08, 1.5, sm, 0.04); r.position.set(0, 1.47, 0.27); hero.add(r);
  const hd = box(1.6, 0.05, 1.2, sm, 0.03); hd.position.set(0, 0.95, -1.6); hero.add(hd); shadowy(hero); }
const HL = [], HLMAT = new THREE.SpriteMaterial({ map: GLOWTEX, color: 0xFFF1C8, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
for (const sx of [-1, 1]) { const sp = new THREE.Sprite(HLMAT); sp.scale.set(1.6, 1.6, 1); sp.position.set(sx * 1.82 * 0.32, 0.7, -2.32); hero.add(sp); HL.push(sp); }
const POOL = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 7), new THREE.MeshBasicMaterial({ map: GLOWTEX, color: 0xFFE9B0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
POOL.rotation.x = -Math.PI / 2; POOL.position.set(0, 0.05, -5.5); hero.add(POOL);
const HLHEAD = []; hero.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.color.getHex() === 0xFFF4D8) HLHEAD.push(o); });
HLHEAD.forEach(o => { o.material = new THREE.MeshBasicMaterial({ color: 0xFFF4D8 }); });
const NS = 1400, snowGeo = new THREE.BufferGeometry(), SNOW0 = new Float32Array(NS * 3);
for (let i = 0; i < NS; i++) { SNOW0[i * 3] = (rnd() - 0.5) * 60; SNOW0[i * 3 + 1] = rnd() * 30; SNOW0[i * 3 + 2] = (rnd() - 0.5) * 80; }
snowGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NS * 3), 3));
const FLAKE = canvasTex(32, 32, (g) => { const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); });
const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ size: 0.22, map: FLAKE, transparent: true, depthWrite: false, color: 0xFFFFFF })); scene.add(snow);
function placeSnow(t, c) {
  const a = snowGeo.attributes.position.array;
  for (let i = 0; i < NS; i++) { const y = ((SNOW0[i * 3 + 1] - t * 1.6) % 30 + 30) % 30;
    a[i * 3] = c.x + SNOW0[i * 3] + Math.sin(t * 0.8 + i) * 0.4; a[i * 3 + 1] = y; a[i * 3 + 2] = c.z + SNOW0[i * 3 + 2]; }
  snowGeo.attributes.position.needsUpdate = true;
}
function placeLights(t) {
  const l = lights(t);
  HLMAT.opacity = l; POOL.material.opacity = 0.55 * l;
  HLHEAD.forEach(o => o.material.color.setRGB(0.25 + 0.75 * l, 0.24 + 0.72 * l, 0.2 + 0.65 * l));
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


// ---------------------------------------------------------------- camera path (pitch deg, azimuth deg, distance m) + target offset
function camParams(t) {
  if (t < HOOK_END) {     // high front 3/4 view of the snowed-in car -> closer on the headlights while it clicks
    const u = seg(t, 0, P.click3 + 0.3);
    return { p: lerp(38, 24, u), a: lerp(150, 160, u), d: lerp(24, 15.5, u), tx: lerp(0, 0.25, u), tz: lerp(-0.5, -1.2, u) };
  }
  const u1 = seg(t, P.short + 0.1, P.trips + 0.5);              // top-down board -> 3/4 view behind the car
  let p = lerp(90, 40, u1), a = lerp(0, 22, u1), d = lerp(70, 30, u1), tx = 0, tz = lerp(0, -1.5, u1);
  const u2 = seg(t, P.time - 0.2, P.took + 0.4);                // swing to the front while it parks
  p = lerp(p, 30, u2); a = lerp(a, 140, u2); d = lerp(d, 22, u2);
  return { p, a, d, tx, tz };
}

// ---------------------------------------------------------------- frame
const TAIL_ON = new THREE.MeshBasicMaterial({ color: 0xFF2A2A }), TAIL_OFF = new THREE.MeshBasicMaterial({ color: 0x7A0A10 });
function place(t) {
  const hp = pose(t);
  const v = carV(t), br = braking(t) === 1;
  hero.position.set(hp.x, 0, hp.z); hero.rotation.x = -0.012 * (br && v > 0.3 ? 1 : 0);   // nose dips a little while braking
  hero.userData.wheels.forEach(wh => { wh.children.forEach(c => c.rotation.x = 0); wh.rotation.x = -(Z0 - hp.z) / 0.34; });
  hero.userData['tail-1'].material = hero.userData.tail1.material = br ? TAIL_ON : TAIL_OFF;
  TRAFFIC.forEach(([x, v2, off], i) => {
    const z = off - v2 * t; const rel = ((z - hp.z + 160) % 320 + 320) % 320 - 160; traffic[i].position.set(x, 0, hp.z + rel);
  });
  placeLights(t);
  return hp;
}

window.renderFrame = t => {
  const hp = place(t);
  const { p: pd, a: ad, d, tx, tz } = camParams(t); const p = pd * Math.PI / 180, a = ad * Math.PI / 180;
  const tgt = new THREE.Vector3(hp.x + tx, 0.5, hp.z + tz);
  camera.position.set(tgt.x + d * Math.cos(p) * Math.sin(a), d * Math.sin(p), tgt.z + d * Math.cos(p) * Math.cos(a));
  camera.up.set(-Math.sin(a), 0, -Math.cos(a)); if (pd < 80) camera.up.set(0, 1, 0); camera.lookAt(tgt);
  sun.position.set(tgt.x - 70, 60, tgt.z + 30); sun.target.position.copy(tgt); placeSnow(t, tgt);
  renderer.setRenderTarget(rtA); renderer.render(scene, camera);
  const k = t < HOOK_END ? 1 : lerp(0.15, 1, seg(t, P.short, P.trips + 0.5));
  blurMat.uniforms.k.value = k; blurMat.uniforms.band.value = d < 20 ? 170 : 110; blurMat.uniforms.maxR.value = d < 20 ? 16 : 22;
  blurMat.uniforms.tex.value = rtA.texture; blurMat.uniforms.dir.value.set(1, 0); blurMat.uniforms.final.value = 0;
  renderer.setRenderTarget(rtB); renderer.render(quadScene, quadCam);
  blurMat.uniforms.tex.value = rtB.texture; blurMat.uniforms.dir.value.set(0, 1); blurMat.uniforms.final.value = 1;
  renderer.setRenderTarget(null); renderer.render(quadScene, quadCam);
  return renderer.domElement.toDataURL('image/jpeg', 0.93);
};
window.ready = true;
