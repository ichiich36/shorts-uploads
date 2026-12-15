// How It Was Built – car example "Porsche 911: 1964 vs today" in the Autos insert look, full screen:
// (a) tilt-shift miniature (sunlit toy diorama, narrow focus band, navy shadows, green Overpass badges, glowing lens markers, no street-level angles)
// (b) soft two-tone cel-shaded cutaway (cream ground, self-coloured outlines, no specular, hatched cut faces, colour by subsystem, dye flows).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makeCar, spinWheels, steer, setShell, DIMS } from '../car911.js';

const W = 1080, H = 1920;
const timing = await (await fetch('../timing.json')).json();
const script = await (await fetch('../script.json')).json();
const DUR = timing.words[timing.words.length - 1].b + 1.3;
const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const wt = (s, w, n = 0) => { const ws = timing.words.filter(x => x.s === s && norm(x.w).startsWith(norm(w))); return (ws[n] || ws[0] || { a: timing.sents[s].a }).a; };
const S = timing.sents;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const seg = (t, a, b) => ease((t - a) / (b - a));
const lerp = (a, b, u) => a + (b - a) * u;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const Y = V3(0, 1, 0);
let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const hex = c => '#' + c.toString(16).padStart(6, '0');
const C = { grass: 0x2D7D46, asphalt: 0x2B2D32, concrete: 0xDFD5C6, mark: 0xFFFFFF, red: 0xD72638, teal: 0x2EC4B6, lacquer: 0xC1121F, silver: 0xA9B2BE, navy: 0x1B2432, yellow: 0xF4A261,
  ground: 0xF4F1EA, frame: 0xDCD7CE, ink: 0x24272C, drive: 0xE6B94E, hub: 0x74AA9A, pawl: 0x8391CE, accent: 0xE54828 };

for (const [n, u] of [['Overpass', 'overpass-latin-800-normal.woff2'], ['Plex', 'ibm-plex-mono-latin-600-normal.woff2'], ['OverMono', 'overpass-mono-latin-600-normal.woff2']]) { const f = new FontFace(n, `url(./fonts/${u})`); await f.load(); document.fonts.add(f); }
await document.fonts.load('600 40px Inter'); await document.fonts.load('900 40px Inter');

// ---------------------------------------------------------------- renderer + output canvas
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1); renderer.localClippingEnabled = true;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const out = document.createElement('canvas'); out.width = W; out.height = H; const g2 = out.getContext('2d');
const camera = new THREE.PerspectiveCamera(28, W / H, 1, 1500);

function canvasTex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t;
}
const speck = (g, w, h, base, n, cols, sz) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; const s = sz * (0.5 + rnd()); g.fillRect(rnd() * w, rnd() * h, s, s); } };

// =============================================================== (a) TILT-SHIFT BOARD
const ts = new THREE.Scene(); ts.background = new THREE.Color(C.grass);
const pmrem = new THREE.PMREMGenerator(renderer); const ENV = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
ts.add(new THREE.HemisphereLight(0xC4CFE4, C.navy, 1.5));
const sun = new THREE.DirectionalLight(0xFFEBD0, 5.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 260 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; ts.add(sun, sun.target);
const lam = (color, ex = {}) => new THREE.MeshLambertMaterial({ color, ...ex });
const lacquer = color => new THREE.MeshPhysicalMaterial({ color, roughness: 0.32, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.08, envMap: ENV, envMapIntensity: 0.9 });
const GLASS = () => new THREE.MeshPhysicalMaterial({ color: 0x0E1219, roughness: 0.08, metalness: 0.2, envMap: ENV, envMapIntensity: 1.2, clearcoat: 1 });
const shadowy = m => { m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return m; };
const box = (w, h, d, mat, r = 0) => new THREE.Mesh(r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d), mat);
const flat = (w, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; ts.add(m); return m; };
const grassTex = canvasTex(512, 512, (g, w, h) => speck(g, w, h, '#2D7D46', 16000, ['#2A7442', '#338A4E', '#27693D', '#3A9356'], 3), [120, 120]);
const tarmacTex = rep => canvasTex(512, 512, (g, w, h) => speck(g, w, h, '#2B2D32', 26000, ['#24262B', '#34363C', '#3B3D43', '#202227', '#45464B'], 2.2), rep);
const concTex = canvasTex(256, 256, (g, w, h) => speck(g, w, h, '#A3A8AF', 5000, ['#9A9FA6', '#ACB1B8', '#959AA1'], 2), [12, 12]);
flat(1400, 1400, lam(0xffffff, { map: grassTex }), 200, 0, 0);
// straight road along x (z = 0), x -100 .. 700
const RX0 = -100, RX1 = 700;
flat(RX1 - RX0, 8, lam(0xffffff, { map: tarmacTex([120, 1.5]) }), (RX0 + RX1) / 2, 0.02, 0);
const MARK = lam(C.mark, { emissive: 0x333333 });
for (const z of [-3.7, 3.7]) flat(RX1 - RX0, 0.18, MARK, (RX0 + RX1) / 2, 0.03, z);
{ const geo = new THREE.PlaneGeometry(3, 0.16); geo.rotateX(-Math.PI / 2); const n = Math.ceil((RX1 - RX0) / 9); const im = new THREE.InstancedMesh(geo, MARK, n); const m4 = new THREE.Matrix4();
  for (let i = 0; i < n; i++) im.setMatrixAt(i, m4.makeTranslation(RX0 + i * 9, 0.03, 0)); im.receiveShadow = true; ts.add(im); }
// plaza with turntable (showroom diorama) at (0, 0, 60)
const PZ = V3(0, 0, 60);
{ const pl = new THREE.Mesh(new THREE.CircleGeometry(16, 64), lam(0xffffff, { map: concTex })); pl.rotation.x = -Math.PI / 2; pl.position.set(PZ.x, 0.03, PZ.z); pl.receiveShadow = true; ts.add(pl);
  flat(4, 52, lam(0xffffff, { map: concTex }), 0, 0.025, 30); }
const turn = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(5.4, 5.6, 0.35, 64), lam(0xBFC6CF))); turn.position.set(PZ.x, 0.17, PZ.z); ts.add(turn);
const turnRing = new THREE.Mesh(new THREE.TorusGeometry(5.5, 0.06, 6, 80), new THREE.MeshBasicMaterial({ color: C.red })); turnRing.rotation.x = Math.PI / 2; turnRing.position.set(PZ.x, 0.36, PZ.z); ts.add(turnRing);
// flags around the plaza
for (let i = 0; i < 7; i++) { const a = -0.3 + i * 0.55; const x = PZ.x + Math.cos(a) * 13, z = PZ.z - Math.sin(a) * 13;
  const pole = box(0.12, 6, 0.12, lam(0xD9DDE3)); pole.position.set(x, 3, z); ts.add(shadowy(pole));
  const fl = box(0.05, 1.6, 1.1, lam([C.red, C.yellow, 0x2E6FB0][i % 3])); fl.position.set(x, 5.1, z + 0.6); ts.add(shadowy(fl)); }
// billboard with the type number (three flip boards)
const digitTex = (d, col = '#24272C', bg = '#F4F1EA') => canvasTex(256, 320, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = col; g.font = '800 270px Overpass'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(d, w / 2, h / 2 + 22); });
const bill = new THREE.Group(); bill.position.set(PZ.x, 0, PZ.z - 9); ts.add(bill);
{ const back = box(11, 5.4, 0.4, lam(C.navy), 0.1); back.position.y = 5.5; bill.add(shadowy(back)); for (const x of [-4, 4]) { const l = box(0.3, 3, 0.3, lam(0x9AA0A8)); l.position.set(x, 1.5, 0); bill.add(shadowy(l)); } }
const boards = ['9', '0', '1'].map((d, i) => { const g = new THREE.Group(); g.position.set((i - 1) * 3.2, 5.5, 0.3); bill.add(g);
  const front = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 3.5), new THREE.MeshLambertMaterial({ map: digitTex(d) })); front.position.z = 0.06; g.add(front);
  const backM = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 3.5), new THREE.MeshLambertMaterial({ map: digitTex('1', '#24272C', '#F4A261') })); backM.rotation.x = Math.PI; backM.position.z = -0.06; g.add(backM);
  const slab = box(2.9, 3.6, 0.06, lam(0xCFC8BC)); g.add(slab); shadowy(g); g.userData = { front }; return g; });
const zeroRed = digitTex('0', '#D72638');
// curve test track at (0, 0, -120)
const CC = V3(0, 0, -120), CR = 14;
{ const rg = new THREE.Mesh(new THREE.RingGeometry(CR - 4, CR + 4, 96, 1, -0.4, Math.PI + 0.8), lam(0xffffff, { map: tarmacTex([6, 6]) })); rg.rotation.x = -Math.PI / 2; rg.position.set(CC.x, 0.02, CC.z); rg.receiveShadow = true; ts.add(rg);
  for (const r of [CR - 3.7, CR + 3.7]) { const e = new THREE.Mesh(new THREE.RingGeometry(r - 0.09, r + 0.09, 96, 1, -0.4, Math.PI + 0.8), MARK); e.rotation.x = -Math.PI / 2; e.position.set(CC.x, 0.03, CC.z); ts.add(e); }
  // red/white kerbs on the inside
  for (let i = 0; i < 40; i++) { const a = -0.3 + i / 40 * (Math.PI + 0.6); const k = box(1.1, 0.12, 0.5, lam(i % 2 ? C.red : 0xF4F1EA)); k.position.set(CC.x + Math.cos(a) * (CR - 4.2), 0.06, CC.z - Math.sin(a) * (CR - 4.2)); k.rotation.y = a + Math.PI / 2; ts.add(shadowy(k)); } }
// trees + toy houses
const treeGeo = new THREE.IcosahedronGeometry(1, 1), trunkGeo = new THREE.CylinderGeometry(0.15, 0.2, 1.4, 6);
const crownMats = [lam(0x1F6B3A, { flatShading: true }), lam(0x2E8A45, { flatShading: true }), lam(0x3F9C4F, { flatShading: true })];
function tree(x, z, s) { const g = new THREE.Group(); const tr = new THREE.Mesh(trunkGeo, lam(0x6B4A33)); tr.position.y = 0.7 * s; tr.scale.setScalar(s); g.add(tr);
  const cr = new THREE.Mesh(treeGeo, crownMats[Math.floor(rnd() * 3)]); cr.position.y = 2.1 * s; cr.scale.set(1.3 * s, 1.6 * s, 1.3 * s); g.add(cr); g.position.set(x, 0, z); shadowy(g); ts.add(g); }
const free = (x, z) => Math.abs(z) > 7 && V3(x, 0, z).distanceTo(PZ) > 19 && !(Math.abs(x) < 4 && z > 0 && z < 60) && Math.abs(V3(x, 0, z).distanceTo(CC) - CR) > 7 && V3(x, 0, z).distanceTo(V3(0, 0, -9 + 60)) > 0;
for (let i = 0; i < 900; i++) { const x = -120 + rnd() * 820, z = -190 + rnd() * 300; if (free(x, z)) tree(x, z, 0.9 + rnd() * 0.9); }
const roofCols = [0xB5483A, 0x8E3B33, 0x4F5D75, 0x6B4E3D];
for (let i = 0; i < 60; i++) { const x = -60 + rnd() * 700, z = (rnd() < 0.5 ? -1 : 1) * (12 + rnd() * 40); if (!free(x, z)) continue;
  const g = new THREE.Group(); const w = 6 + rnd() * 3, d = 8 + rnd() * 3; const b = box(w, 3.2, d, lam(0xF1EBDD), 0.1); b.position.y = 1.6; g.add(b);
  const r = new THREE.Mesh(new THREE.CylinderGeometry(0.01, w * 0.72, 2.4, 4, 1), lam(roofCols[i % 4], { flatShading: true })); r.rotation.y = Math.PI / 4; r.scale.z = d / w; r.position.y = 4.4; g.add(r);
  g.position.set(x, 0, z); g.rotation.y = rnd() * 0.4; ts.add(shadowy(g)); }
// glowing lens markers
const GLOWTEX = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
function lens(color) {
  const g = new THREE.Group();
  const bez = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.05, 24), lam(0x50545C)); bez.position.y = 0.03; g.add(bez);
  const glass = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 2.2, roughness: 0.2 });
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), glass); cap.scale.y = 0.35; cap.position.y = 0.05; g.add(cap);
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: GLOWTEX, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  gl.rotation.x = -Math.PI / 2; gl.position.y = 0.06; g.add(gl); g.userData = { glass, gl }; ts.add(g); return g;
}
const setLens = (l, k, col) => { l.visible = k > 0.01; l.userData.glass.emissiveIntensity = 2.4 * k; l.userData.gl.material.opacity = 0.75 * k; l.scale.setScalar(0.6 + 0.4 * k);
  if (col !== undefined) { l.userData.glass.color.setHex(col); l.userData.glass.emissive.setHex(col); l.userData.gl.material.color.setHex(col); } };
const lineL = Array.from({ length: 14 }, () => lens(C.teal));
const wheelL = Array.from({ length: 4 }, () => lens(C.yellow));
const weightL = lens(0xFF7A1A);
// cars on the board
const MT = { paint: gen => lacquer(gen === 'classic' ? C.lacquer : C.silver), glass: GLASS, tyre: () => lam(0x17181C), rim: () => lam(0xB9BCC2), trim: () => lam(0xD8DCE2),
  lamp: c => new THREE.MeshBasicMaterial({ color: c }), part: k => lam({ engine: 0x9298A2, engineDark: 0x3A3F48, gearbox: 0x667080, fan: 0x7FC4FF, turbo: 0xE54828, emotor: 0x3AA0FF, radiator: 0x4C6E9C, shaft: 0x8A929C }[k]) };
const tC = shadowy(makeCar(THREE, 'classic', MT)), tM = shadowy(makeCar(THREE, 'modern', MT)); ts.add(tC, tM);
for (const c of [tC, tM]) c.userData.engine.visible = false;
const tC2 = shadowy(makeCar(THREE, 'classic', MT)); ts.add(tC2); tC2.userData.engine.visible = false;   // stays on the plaza for the hook
// light-trail lenses behind the launching car
const trailL = Array.from({ length: 10 }, () => lens(C.red));

// tilt-shift post: separable variable gaussian, then tone map + navy shadows (same as the Autos ESP insert)
const rtOpt = { type: THREE.HalfFloatType, samples: 4, colorSpace: THREE.LinearSRGBColorSpace };
const rtA = new THREE.WebGLRenderTarget(W, H, rtOpt), rtB = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const blurMat = new THREE.ShaderMaterial({
  uniforms: { tex: { value: null }, dir: { value: new THREE.Vector2() }, yc: { value: 960 }, band: { value: 140 }, maxR: { value: 22 }, k: { value: 1 }, final: { value: 0 }, expo: { value: 1.25 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: `
    uniform sampler2D tex; uniform vec2 dir; uniform float yc, band, maxR, k, final, expo; varying vec2 vUv;
    vec3 neutral(vec3 c){ float x = min(c.r, min(c.g, c.b)); float off = x < 0.08 ? x - 6.25*x*x : 0.04; c -= off;
      float pk = max(c.r, max(c.g, c.b)); if (pk < 0.8) return c; float d = 0.2; float np = 1. - d*d/(pk + d - 0.8);
      c *= np/pk; float g = 1. - 1./(0.15*(pk - np) + 1.); return mix(c, vec3(np), g); }
    vec3 srgb(vec3 c){ return mix(c*12.92, 1.055*pow(c, vec3(1./2.4)) - 0.055, step(0.0031308, c)); }
    void main(){
      float y = (1. - vUv.y) * ${H}.;
      float r = k * maxR * smoothstep(band, band + 420., abs(y - yc));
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
const quadScene = new THREE.Scene(); quadScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), blurMat));
function renderTS(tgt, yc) {
  sun.position.set(tgt.x - 60, 70, tgt.z + 35); sun.target.position.copy(tgt);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.shadowMap.enabled = true;
  renderer.setRenderTarget(rtA); renderer.render(ts, camera);
  blurMat.uniforms.yc.value = yc; blurMat.uniforms.tex.value = rtA.texture; blurMat.uniforms.dir.value.set(1, 0); blurMat.uniforms.final.value = 0;
  renderer.setRenderTarget(rtB); renderer.render(quadScene, quadCam);
  blurMat.uniforms.tex.value = rtB.texture; blurMat.uniforms.dir.value.set(0, 1); blurMat.uniforms.final.value = 1;
  renderer.setRenderTarget(null); renderer.render(quadScene, quadCam);
}
// camera by pitch / azimuth / distance around a target (never street level)
function camPAD(tgt, pitchDeg, azDeg, d, fov = 28) {
  const p = pitchDeg * Math.PI / 180, a = azDeg * Math.PI / 180;
  camera.fov = fov; camera.near = 1; camera.far = 1500; camera.updateProjectionMatrix();
  camera.position.set(tgt.x + d * Math.cos(p) * Math.sin(a), tgt.y + d * Math.sin(p), tgt.z + d * Math.cos(p) * Math.cos(a));
  if (pitchDeg > 88) camera.up.set(-Math.sin(a), 0, -Math.cos(a)); else camera.up.set(0, 1, 0);
  camera.lookAt(tgt);
}

// =============================================================== (b) CEL CUTAWAY
const cel = new THREE.Scene(); cel.background = new THREE.Color(C.ground);
cel.add(new THREE.AmbientLight(0xffffff, 1.2)); const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-4, 10, 6); cel.add(key);
{ const gp = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshBasicMaterial({ color: C.ground })); gp.rotation.x = -Math.PI / 2; cel.add(gp); }
const ramp = new THREE.DataTexture(new Uint8Array([150, 150, 150, 255, 255, 255, 255, 255]), 2, 1); ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
const toon = (color, ex = {}) => new THREE.MeshToonMaterial({ color, gradientMap: ramp, ...ex });
const outlineMats = new Map();
function outlineMat(color, clip, px = 2.4) {
  const k = color + ':' + px + ':' + !!clip; if (outlineMats.has(k)) return outlineMats.get(k);
  const c = new THREE.Color(color).multiplyScalar(0.55);
  const m = new THREE.ShaderMaterial({ uniforms: { col: { value: c }, px: { value: px } }, side: THREE.BackSide, clipping: true, clippingPlanes: clip ? [clip] : [],
    vertexShader: `#include <clipping_planes_pars_vertex>
      uniform float px; void main(){ vec4 mvPosition = modelViewMatrix * vec4(position, 1.); vec4 p = projectionMatrix * mvPosition;
      vec3 n = normalize((projectionMatrix * vec4(normalMatrix * normal, 0.)).xyz);
      p.xy += normalize(n.xy + 1e-5) * px * 2. / vec2(${W}., ${H}.) * p.w; gl_Position = p;
      #include <clipping_planes_vertex>
      }`,
    fragmentShader: `#include <clipping_planes_pars_fragment>
      uniform vec3 col; void main(){
      #include <clipping_planes_fragment>
      gl_FragColor = vec4(col, 1.); }` });
  outlineMats.set(k, m); return m;
}
const hatchTex = color => { const t = canvasTex(64, 64, (x) => { x.fillStyle = hex(color); x.fillRect(0, 0, 64, 64); x.strokeStyle = hex(new THREE.Color(color).multiplyScalar(0.55).getHex()); x.lineWidth = 5;
  for (let i = -64; i < 128; i += 16) { x.beginPath(); x.moveTo(i, 64); x.lineTo(i + 64, 0); x.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 8); return t; };
const HATCH = hatchTex(C.frame);
const clip = new THREE.Plane(V3(0, -1, 0), 5);   // keeps y < constant
const MC = { paint: () => toon(C.frame), glass: () => toon(0xBFCBD2), tyre: () => toon(C.ink), rim: () => toon(C.hub), trim: () => toon(0xC9C3B8), lamp: c => toon(c === 0xFF2A3A ? C.accent : 0xFFF6E0),
  part: k => toon({ engine: C.drive, engineDark: 0xC99A3A, gearbox: C.drive, fan: C.pawl, turbo: C.accent, emotor: C.pawl, radiator: C.hub, shaft: 0xC99A3A }[k]) };
function celCar(gen) {
  const c = makeCar(THREE, gen, MC); const shell = new Set(c.userData.shell);
  c.traverse(o => { if (!o.isMesh || o.userData.ol) return; const isShell = shell.has(o);
    if (isShell) { o.material.clippingPlanes = [clip]; o.material.side = THREE.FrontSide;
      const back = new THREE.Mesh(o.geometry, new THREE.MeshBasicMaterial({ map: HATCH, side: THREE.BackSide, clippingPlanes: [clip] })); back.userData.ol = true; o.add(back); }
    const ol = new THREE.Mesh(o.geometry, outlineMat(o.material.color.getHex(), isShell ? clip : null)); ol.userData.ol = true; o.add(ol); });
  c.userData.engine.visible = true; return c;
}
const cC = celCar('classic'), cM = celCar('modern'); cel.add(cC, cM);
const celPart = (geo, color) => { const m = new THREE.Mesh(geo, toon(color)); const o = new THREE.Mesh(geo, outlineMat(color, null)); m.add(o); return m; };
// dye-flow tubes (stripes scroll along the tube)
function dyeTube(points, color, r = 0.045) {
  const tex = canvasTex(256, 16, (x, w, h) => { x.fillStyle = hex(new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.55).getHex()); x.fillRect(0, 0, w, h); x.fillStyle = hex(color); for (let i = 0; i < 4; i++) x.fillRect(i * 64, 0, 36, h); });
  tex.wrapS = THREE.RepeatWrapping; const curve = new THREE.CatmullRomCurve3(points); const L = curve.getLength(); tex.repeat.set(L / 0.5, 1);
  const geo = new THREE.TubeGeometry(curve, 64, r, 8, false); const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex })); const o = new THREE.Mesh(geo, outlineMat(color, null, 1.6)); m.add(o);
  m.userData.tex = tex; return m;
}
// cooling loop on the modern car (in car space): radiators in the nose -> engine at the back
const coolTubes = [-1, 1].map(s => { const z = s * 0.52; const t = dyeTube([V3(1.78, 0.42, s * 0.58), V3(1.2, 0.3, z), V3(0, 0.26, z), V3(-1.2, 0.3, z * 0.8), V3(DIMS.modern.eng + 0.2, 0.42, z * 0.5)], C.hub); cM.add(t); return t; });
// air path into the classic's fan (world space; the cel car stays at the origin facing +x)
const airTube = dyeTube([V3(-1.2, 2.2, 0.0), V3(-1.4, 1.6, 0.2), V3(-1.5, 1.05, 0.05), V3(DIMS.classic.eng, 0.72, 0)], C.pawl, 0.05); cel.add(airTube);
// exhaust puffs
const puffs = Array.from({ length: 8 }, () => { const p = celPart(new THREE.IcosahedronGeometry(0.12, 1), 0x9A958C); cel.add(p); return p; });
// rear axle marker (dashed accent line)
const axleBar = celPart(new THREE.BoxGeometry(0.06, 0.06, 2.2), C.accent); cel.add(axleBar);
// balance beam
const bal = new THREE.Group(); cel.add(bal);
{ const pv = celPart(new THREE.ConeGeometry(0.9, 1.8, 4), C.ink); pv.position.set(0, 0.9, 0); bal.add(pv); }
const beam = new THREE.Group(); beam.position.y = 1.85; bal.add(beam); beam.add(celPart(new THREE.BoxGeometry(7.4, 0.16, 0.5), C.frame));
const plates = [-1, 1].map(s => { const p = new THREE.Group(); p.position.x = s * 2.9; beam.add(p); { const pp = celPart(new THREE.BoxGeometry(2.4, 0.1, 4.9), 0xC9C3B8); pp.position.set(0, 0.12, 0); p.add(pp); } return p; });
const bC = celCar('classic'), bM = celCar('modern'); bC.rotation.y = bM.rotation.y = -Math.PI / 2; bC.position.y = bM.position.y = 0.17; plates[0].add(bC); plates[1].add(bM);
// big parts that fly in for the assembly scene
for (const c of [cC, cM]) { c.userData.shell.forEach(m => m.userData.y0 = m.position.y); c.userData.wheels.forEach(w => w.z0 = w.pivot.position.z); c.userData.engine.userData.y0 = c.userData.engine.position.y; }
function celReset() {
  for (const c of [cC, cM]) { c.visible = false; c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.scale.set(1, 1, 1); steer(c, 0); c.userData.wing.visible = false;
    c.userData.shell.forEach(m => m.position.y = m.userData.y0); c.userData.wheels.forEach(w => w.pivot.position.z = w.z0); c.userData.engine.position.y = c.userData.engine.userData.y0; }
  coolTubes.forEach(t => t.visible = false); airTube.visible = false; puffs.forEach(p => p.visible = false); axleBar.visible = false; bal.visible = false; clip.constant = 5;
}

// =============================================================== 2D labels + overlay
const labels = [];   // filled per frame: {text, p (Vector3 world), style, a}
const L = (text, p, style, a, opt = {}) => { if (a > 0.01) labels.push({ text, p, style, a, ...opt }); };
function rr(x, y, w, h, r) { g2.beginPath(); g2.roundRect(x, y, w, h, r); }
function drawLabels() {
  for (const l of labels) {
    const v = l.p.clone().project(camera); let x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H;
    g2.save(); g2.globalAlpha = l.a;
    if (l.style === 'sign') {   // green road-sign badge on a little post
      const fs = l.big ? 68 : 44; g2.font = `800 ${fs}px Overpass`; const tw = g2.measureText(l.text).width; const bw = tw + 48, bh = fs + 34;
      const bx = clamp(x - bw / 2, 40, W - 40 - bw), by = y - bh - (l.post ?? 60);
      g2.strokeStyle = '#1B2432'; g2.lineWidth = 6; g2.beginPath(); g2.moveTo(x, y); g2.lineTo(x, by + bh); g2.stroke();
      g2.fillStyle = 'rgba(27,36,50,0.35)'; rr(bx + 8, by + 10, bw, bh, 14); g2.fill();
      g2.fillStyle = l.col || '#1E6B3C'; rr(bx, by, bw, bh, 14); g2.fill(); g2.strokeStyle = '#FFFFFF'; g2.lineWidth = 4; rr(bx + 7, by + 7, bw - 14, bh - 14, 9); g2.stroke();
      g2.fillStyle = '#FFFFFF'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(l.text, bx + bw / 2, by + bh / 2 + 3);
    } else {   // cel: ink leader line + Plex Mono caps tag
      const fs = l.big ? 78 : 46; g2.font = `600 ${fs}px Plex`; const tw = g2.measureText(l.text).width;
      const dx = l.dx ?? 0, dy = l.dy ?? -150; const tx = clamp(x + dx, 50 + tw / 2, W - 50 - tw / 2), ty = y + dy;
      g2.strokeStyle = '#24272C'; g2.lineWidth = 3; g2.beginPath(); g2.moveTo(x, y); g2.lineTo(tx, ty + fs * 0.6); g2.stroke();
      g2.fillStyle = l.col || '#E54828'; g2.beginPath(); g2.arc(x, y, 9, 0, 7); g2.fill(); g2.strokeStyle = '#24272C'; g2.lineWidth = 3; g2.stroke();
      g2.fillStyle = '#F4F1EA'; rr(tx - tw / 2 - 16, ty - fs * 0.62, tw + 32, fs * 1.24, 8); g2.fill(); g2.strokeStyle = '#24272C'; g2.lineWidth = 3; g2.stroke();
      g2.fillStyle = '#24272C'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(l.text, tx, ty + 2);
    }
    g2.restore();
  }
}
// subtitles: max 3 words, keys highlighted
const keys = (script.keys || []).map(norm);
const groups = []; { const by = {}; timing.words.forEach(w => (by[w.s] = by[w.s] || []).push(w));
  for (const s in by) { const ws = by[s]; let i = 0; while (i < ws.length) { let n = Math.min(3, ws.length - i); for (let k = 0; k < n - 1; k++) if (/[,.:;!?]$/.test(ws[i + k].w)) { n = k + 1; break; } groups.push({ a: ws[i].a, b: ws[i + n - 1].b, words: ws.slice(i, i + n) }); i += n; } }
  for (let i = 0; i < groups.length; i++) groups[i].end = i + 1 < groups.length ? Math.min(groups[i + 1].a, groups[i].b + 0.6) : groups[i].b + 0.8; }
function overlay(t) {
  g2.save(); g2.textAlign = 'center'; g2.lineJoin = 'round';
  g2.font = '600 34px Plex'; const tt = 'HOW IT WAS BUILT'; const tw = g2.measureText(tt).width;
  g2.fillStyle = '#1B2432'; rr(W / 2 - tw / 2 - 22, 108, tw + 44, 58, 10); g2.fill(); g2.fillStyle = '#F4A261'; g2.fillText(tt, W / 2, 148);
  let fs = 84; g2.font = `900 ${fs}px Inter`; while (g2.measureText(script.sub).width > W - 90) { fs -= 4; g2.font = `900 ${fs}px Inter`; }
  g2.lineWidth = 14; g2.strokeStyle = '#1B2432'; g2.strokeText(script.sub, W / 2, 250); g2.fillStyle = '#FFFFFF'; g2.fillText(script.sub, W / 2, 250);
  g2.restore();
  const g = groups.find(g => t >= g.a - 0.05 && t < g.end); if (!g) return;
  g2.save(); g2.font = '900 80px Inter'; g2.lineJoin = 'round';
  const parts = g.words.map(w => w.w.replace(/[,.:;!?]+$/, '').toUpperCase()); const sp = 22; const ws = parts.map(p => g2.measureText(p).width);
  const total = ws.reduce((a, b) => a + b, 0) + sp * (parts.length - 1); const sc = Math.min(1, (W - 80) / total);
  g2.translate(W / 2, 1745); g2.scale(sc, sc); const pop = 1 + 0.08 * Math.max(0, 1 - (t - g.a) / 0.12); g2.scale(pop, pop);
  let x = -total / 2; g2.textAlign = 'left';
  parts.forEach((p, i) => { const k = keys.includes(norm(g.words[i].w)); g2.lineWidth = 16; g2.strokeStyle = '#1B2432'; g2.strokeText(p, x, 0); g2.fillStyle = k ? '#F4A261' : '#FFFFFF'; g2.fillText(p, x, 0); x += ws[i] + sp; });
  g2.restore();
}

// =============================================================== scenes
// each: { from, mode: 'ts' | 'cel', update(t, lt, u) -> { tgt, yc } for ts }
const scenes = [];
function tsReset() {
  for (const c of [tC, tM, tC2]) { c.visible = false; c.rotation.set(0, 0, 0); c.scale.set(1, 1, 1); steer(c, 0); c.userData.wing.visible = false; c.userData.body.scale.set(1, 1, 1); }
  [...lineL, ...wheelL, weightL, ...trailL].forEach(l => setLens(l, 0)); turn.rotation.y = 0;
  boards.forEach(b => { b.rotation.x = 0; b.userData.front.material.map = b === boards[1] ? b.userData.zeroMap || (b.userData.zeroMap = b.userData.front.material.map) : b.userData.front.material.map; });
}
const onTurn = (c, a, dz = 0) => { c.visible = true; c.position.set(PZ.x + Math.sin(a) * dz, 0.35, PZ.z + Math.cos(a) * dz); c.rotation.y = a; };
// 0 hook: both cars on the plaza turntable
scenes.push({ from: 0, mode: 'ts', update: (t, lt, u) => {
  tsReset(); const a = 0.4 + lt * 0.12; turn.rotation.y = a;
  tC.visible = tM.visible = true;
  tC.position.set(PZ.x - Math.sin(a) * 1.35 * 0 + Math.cos(a) * 0, 0.35, PZ.z); tC.rotation.y = a;
  const off = V3(0, 0, 1.25).applyAxisAngle(Y, a); tC.position.set(PZ.x - off.x, 0.35, PZ.z - off.z); tM.position.set(PZ.x + off.x, 0.35, PZ.z + off.z); tM.rotation.y = a;
  tM.userData.wing.visible = true;
  L('1964', tC.position.clone().add(V3(0, 1.4, 0)), 'sign', seg(t, 0.2, 0.6), { post: 70 });
  L('TODAY', tM.position.clone().add(V3(0, 1.4, 0)), 'sign', seg(t, 0.5, 0.9), { post: 70 });
  const tgt = V3(PZ.x, 0.8, PZ.z); camPAD(tgt, lerp(55, 47, ease(u)), lerp(30, 70, ease(u)), lerp(25, 20, ease(u)));
  return { tgt, yc: 1000 };
} });
// 1 how it was built: cel exploded assembly, then the classic grows into today's car
scenes.push({ from: 1, mode: 'cel', update: (t, lt, u) => {
  celReset(); const tb = wt(1, 'built'), tg = wt(1, 'grew');
  const k = seg(t, S[1].a + 0.2, tb + 0.5); cC.visible = true; cC.rotation.y = 0.5 + lt * 0.12; cM.rotation.y = cC.rotation.y;
  cC.userData.shell.forEach(m => m.position.y = m.userData.y0 + lerp(1.8, 0, k));
  cC.userData.wheels.forEach(w => w.pivot.position.z = w.z0 + w.side * lerp(1.2, 0, k)); cC.userData.engine.position.y = cC.userData.engine.userData.y0 + lerp(-0.0, 0, k);
  const g = seg(t, tg - 0.3, tg + 0.6); cC.scale.set(lerp(1, DIMS.modern.L / DIMS.classic.L, g), 1, lerp(1, DIMS.modern.W / DIMS.classic.W, g)); if (g > 0.98) { cC.visible = false; cM.visible = true; }
  L('1964', V3(0, 1.5, 0), 'cel', seg(t, S[1].a + 0.3, S[1].a + 0.7) * (1 - g), { dy: -260, big: true });
  L('TODAY', V3(0, 1.5, 0), 'cel', g, { dy: -260, big: true });
  camera.fov = 30; camera.near = 0.5; camera.updateProjectionMatrix(); camera.up.set(0, 1, 0);
  camera.position.set(9.5, 7.5, 12.5); camera.lookAt(0, 0.9, 0);
} });
// 2 Frankfurt 1963: 901 -> 911 on the flip boards
scenes.push({ from: 2, mode: 'ts', update: (t, lt, u) => {
  tsReset(); const tf = wt(2, 'frankfurt'), t9 = wt(2, '901'), tp = wt(2, 'peugeot'), tz = wt(2, 'zero'), tb = wt(2, '911');
  const a = 0.9 + lt * 0.1; turn.rotation.y = a; onTurn(tC, a);
  boards[1].userData.front.material.map = t > tz - 0.2 ? zeroRed : boards[1].userData.zeroMap; boards[1].userData.front.material.needsUpdate = true;
  boards[1].rotation.x = Math.PI * seg(t, tb - 0.5, tb + 0.1);
  L('IAA FRANKFURT 1963', tC.position.clone().add(V3(0, 1.4, 0)), 'sign', seg(t, tf - 0.2, tf + 0.3), { post: 70 });
  L('PEUGEOT OWNED X0X', V3(PZ.x + 2.5, 2.5, PZ.z - 8.6), 'sign', seg(t, tp - 0.1, tp + 0.3) * (1 - seg(t, tb - 0.4, tb)), { col: '#B3261E', post: 20 });
  const tgt = V3(PZ.x, lerp(3.2, 2.6, u), PZ.z - 4.5); camPAD(tgt, lerp(36, 42, u), lerp(-14, 10, ease(u)), 34);
  return { tgt, focus: tC.position, band: 260 };
} });
// 3 cel cutaway: engine behind the rear axle, air-cooled flat six
scenes.push({ from: 3, mode: 'cel', update: (t, lt, u) => {
  celReset(); cC.visible = true; const te = wt(3, 'engine'), tr = wt(3, 'rear'), ta = wt(3, 'air'), th = wt(3, '130');
  clip.constant = lerp(2, 0.68, seg(t, te - 0.4, te + 0.4));
  axleBar.visible = t > tr - 0.2; axleBar.position.set(DIMS.classic.ra, DIMS.classic.rR, 0); axleBar.scale.z = seg(t, tr - 0.2, tr + 0.3) + 0.01;
  airTube.visible = t > ta - 0.2; airTube.userData.tex.offset.x = -t * 1.2;
  cC.userData.fan.userData.blades.rotation.x = t * 12 * seg(t, ta - 0.3, ta + 0.2);
  const ep = V3(DIMS.classic.eng, 0.5, 0.3);
  L('REAR AXLE', V3(DIMS.classic.ra, 0.35, 1.0), 'cel', seg(t, tr - 0.2, tr + 0.2), { dy: 220, dx: 60, col: '#E54828' });
  L('AIR-COOLED FLAT SIX', ep, 'cel', seg(t, ta - 0.1, ta + 0.3) * (1 - seg(t, th - 0.3, th)), { dy: -330, col: '#8391CE' });
  L('2.0 L · 130 HP', ep, 'cel', seg(t, th - 0.1, th + 0.3), { dy: -330, col: '#E6B94E', big: true });
  camera.fov = 30; camera.near = 0.5; camera.updateProjectionMatrix(); camera.up.set(0, 1, 0);
  camera.position.set(lerp(-6.5, -5.5, u), lerp(8.5, 7.8, u), lerp(7.5, 8.5, u)); camera.lookAt(-0.6, 0.3, 0);
} });
// 4 one tonne, 210 km/h, skinny tyres on the country road
scenes.push({ from: 4, mode: 'ts', update: (t, lt, u) => {
  tsReset(); const tk = wt(4, 'tonne'), t2 = wt(4, '210'), tsk = wt(4, 'skinny');
  const x = 40 + lt * 22; tC.visible = true; tC.position.set(x, 0, -1.9); spinWheels(tC, x);
  L('≈ 1,080 KG', tC.position.clone().add(V3(0, 1.4, 0)), 'sign', seg(t, tk - 0.4, tk) * (1 - seg(t, t2 - 0.4, t2)));
  L('210 KM/H', tC.position.clone().add(V3(0, 1.4, 0)), 'sign', seg(t, t2 - 0.2, t2 + 0.2) * (1 - seg(t, tsk - 0.4, tsk)), { big: true });
  const close = seg(t, tsk - 0.6, tsk + 0.3); const rw = tC.position.clone().add(V3(DIMS.classic.ra, 0.3, 0.8));
  L('165 MM TYRES', rw, 'sign', seg(t, tsk - 0.1, tsk + 0.3), { post: 120 });
  const tgt = V3(x + lerp(0.6, DIMS.classic.ra, close), lerp(0.7, 0.4, close), lerp(-1.9, -1.1, close));
  camPAD(tgt, lerp(52, 40, close), lerp(25, 30, close), lerp(48, 22, close));
  return { tgt, yc: 960 };
} });
// curve helpers on the test track
const arcPos = (phi, r = CR) => V3(CC.x + r * Math.cos(phi), 0, CC.z - r * Math.sin(phi));
function onArc(c, phi, beta, r = CR) { c.visible = true; c.position.copy(arcPos(phi, r)); c.rotation.set(0, phi + beta, 0); spinWheels(c, phi * r); }
// 5 pendulum: weight lens at the back, lift off, tail swings out, line markers turn red
scenes.push({ from: 5, mode: 'ts', update: (t, lt, u) => {
  tsReset(); const tw = wt(5, 'weight'), tp = wt(5, 'pendulum'), tl = wt(5, 'lift'), tt = wt(5, 'tail'), tsw = wt(5, 'swing');
  const phi = -0.25 + lt * 0.2 * (1 - 0.3 * seg(t, tl, tsw + 0.6)); const beta = 0.8 * seg(t, tl + 0.1, tsw + 0.5);
  onArc(tC, phi, beta, CR + 1.2 * seg(t, tl, tsw + 0.6)); steer(tC, -0.25 * seg(t, tl, tsw));
  tC.updateMatrixWorld(true); const ep = tC.localToWorld(V3(DIMS.classic.eng, 0.86, 0));
  weightL.position.copy(ep); setLens(weightL, seg(t, tw - 0.2, tw + 0.3));
  const red = seg(t, tt - 0.3, tt + 0.2);
  lineL.forEach((l, i) => { const a = -0.2 + i * 0.26; l.position.copy(arcPos(a)).setY(0); setLens(l, seg(t, S[5].a + i * 0.05, S[5].a + 0.4 + i * 0.05), red > 0.5 && a > phi - 0.3 ? C.red : C.teal); });
  L('PENDULUM', ep, 'sign', seg(t, tp - 0.2, tp + 0.2) * (1 - seg(t, tl - 0.2, tl)), { post: 110 });
  L('LIFT OFF', tC.position.clone().add(V3(0, 1.4, 0)), 'sign', seg(t, tl - 0.1, tl + 0.2) * (1 - seg(t, tt - 0.3, tt)), { post: 110 });
  L('TAIL SWINGS OUT', ep, 'sign', seg(t, tt - 0.1, tt + 0.3), { col: '#B3261E', post: 110 });
  const tgt = tC.position.clone(); camPAD(tgt, 89.5, -40, 46);
  return { tgt, yc: 960 };
} });
// 6 1975 Turbo: wider hips, whale tail rises, two downforce lenses on the deck
scenes.push({ from: 6, mode: 'ts', update: (t, lt, u) => {
  tsReset(); const t1 = wt(6, '1975'), t2 = wt(6, '260'), tw = wt(6, 'wing'), tp = wt(6, 'press');
  const a = -2.4 - lt * 0.12; turn.rotation.y = a; onTurn(tC, a);
  tC.userData.body.scale.z = lerp(1, 1.08, seg(t, t1, t1 + 0.6));
  const wing = tC.userData.wing; wing.visible = t > tw - 0.6; wing.scale.set(1, Math.max(0.01, seg(t, tw - 0.6, tw)), 1);
  tC.updateMatrixWorld(true); const wp = wing.getWorldPosition(V3());
  L('1975 · FIRST 911 TURBO', tC.position.clone().add(V3(0, 1.4, 0)), 'sign', seg(t, t1 - 0.2, t1 + 0.3) * (1 - seg(t, t2 - 0.4, t2 - 0.1)), { post: 80 });
  L('260 HP', tC.position.clone().add(V3(0, 1.4, 0)), 'sign', seg(t, t2 - 0.2, t2 + 0.3) * (1 - seg(t, tw - 0.5, tw - 0.2)), { big: true, post: 80 });
  L('REAR WING', wp.clone().add(V3(0, 0.2, 0)), 'sign', seg(t, tw - 0.2, tw + 0.2), { post: 90 });
  [-1, 1].forEach((s, i) => { const l = wheelL[i]; l.position.copy(tC.localToWorld(V3(-1.86 * DIMS.classic.L / 4.16, 1.0, s * 0.45))); setLens(l, seg(t, tp - 0.2, tp + 0.2) * (0.7 + 0.3 * Math.sin(t * 8)), C.yellow); });
  const tgt = V3(PZ.x, 0.8, PZ.z); camPAD(tgt, lerp(52, 46, u), lerp(-160, -140, ease(u)), 30);
  return { tgt, yc: 1000 };
} });
// 7 cel: water cooling, coolant dye runs from the nose radiators to the engine
scenes.push({ from: 7, mode: 'cel', update: (t, lt, u) => {
  celReset(); cM.visible = true; const tl = wt(7, 'late'), twc = wt(7, 'water'), tpw = wt(7, 'power'), tex = wt(7, 'exhaust');
  clip.constant = lerp(2, 0.68, seg(t, S[7].a, tl + 0.6));
  cM.userData.radiators.forEach(r => r.visible = t > twc - 0.4); coolTubes.forEach(tb => { tb.visible = t > twc - 0.2; tb.userData.tex.offset.x = -t * 1.5; });
  const ep = V3(DIMS.modern.eng, 0.6, 0);
  puffs.forEach((p, i) => { const k = ((t - tex) * 0.6 + i / puffs.length) % 1; p.visible = t > tex - 0.3; p.position.set(-2.4 - k * 1.6, 0.35 + k * 0.5, (i % 2 - 0.5) * 0.6); p.scale.setScalar(0.6 + k * 1.4);
    p.children[0].material.color && 0; p.material.color.setHex(t > tex + 0.8 ? 0xDCD7CE : 0x8A857C); });
  L('LATE 1990s', V3(0, 1.4, 0), 'cel', seg(t, tl - 0.2, tl + 0.3) * (1 - seg(t, twc - 0.3, twc)), { dy: -300, big: true });
  L('WATER COOLING', V3(1.78, 0.5, 0.6), 'cel', seg(t, twc - 0.2, twc + 0.3), { dy: -360, col: '#74AA9A' });
  L('MORE POWER', ep, 'cel', seg(t, tpw - 0.2, tpw + 0.2), { dy: -330, dx: -40, col: '#E6B94E' });
  L('CLEANER EXHAUST', V3(-2.6, 0.5, 0), 'cel', seg(t, tex - 0.2, tex + 0.2), { dy: 260, dx: 60, col: '#9A958C' });
  camera.fov = 30; camera.near = 0.5; camera.updateProjectionMatrix(); camera.up.set(0, 1, 0);
  camera.position.set(lerp(6.5, 4.5, u), lerp(9.5, 9, u), lerp(9, 10, u)); camera.lookAt(0, 0.3, 0);
} });
// 8 cel: Turbo S, twin turbos + electric motor, 711 PS
scenes.push({ from: 8, mode: 'cel', update: (t, lt, u) => {
  celReset(); cM.visible = true; cM.userData.wing.visible = true; const tt = wt(8, 'turbo'), t36 = wt(8, '3.6'), tw = wt(8, 'twin'), te = wt(8, 'electric'), t7 = wt(8, '711');
  clip.constant = lerp(2, 0.68, seg(t, t36 - 0.4, t36 + 0.3)); cM.rotation.y = -0.2 + lt * 0.05;
  cM.userData.turbo.forEach(tb => tb.rotation.x = t * 18 * seg(t, tw - 0.2, tw + 0.3));
  cM.userData.emotor.scale.setScalar(1 + 0.12 * seg(t, te - 0.2, te + 0.2) * Math.abs(Math.sin(t * 6)));
  cM.updateMatrixWorld(true); const tp = cM.userData.turbo[1].getWorldPosition(V3()), mp = cM.userData.emotor.getWorldPosition(V3());
  L('TODAY · 911 TURBO S', V3(0, 1.4, 0), 'cel', seg(t, tt - 0.3, tt + 0.2) * (1 - seg(t, t36 - 0.3, t36)), { dy: -300 });
  L('3.6 L TWIN-TURBO', tp, 'cel', seg(t, t36 - 0.1, t36 + 0.3) * (1 - seg(t, t7 - 0.4, t7 - 0.1)), { dy: 300, dx: -80, col: '#E54828' });
  L('+ ELECTRIC MOTOR', mp, 'cel', seg(t, te - 0.1, te + 0.3) * (1 - seg(t, t7 - 0.4, t7 - 0.1)), { dy: -330, col: '#8391CE' });
  L('711 PS', V3(-1.2, 0.8, 0), 'cel', seg(t, t7 - 0.1, t7 + 0.25), { dy: -380, big: true, col: '#E54828' });
  camera.fov = 30; camera.near = 0.5; camera.updateProjectionMatrix(); camera.up.set(0, 1, 0);
  camera.position.set(lerp(-7, -8, u), lerp(8.5, 7.5, u), lerp(8.5, 6.5, u)); camera.lookAt(-0.4, 0.3, 0);
} });
// 9 modern on the curve: AWD lenses on all wheels, rear steer, wide rear tyres; markers stay teal
scenes.push({ from: 9, mode: 'ts', update: (t, lt, u) => {
  tsReset(); const ta = wt(9, 'all'), tr = wt(9, 'rear'), twd = wt(9, 'wider');
  const phi = -0.25 + lt * 0.22; onArc(tM, phi, 0.02); steer(tM, 0.12, -0.06 * seg(t, tr - 0.2, tr + 0.2)); tM.userData.wing.visible = true;
  tM.updateMatrixWorld(true);
  tM.userData.wheels.forEach((w, i) => { const p = w.pivot.getWorldPosition(V3()); p.y = 0.02; p.add(V3(0, 0, 0)); wheelL[i].position.copy(p).add(V3(0, 0.75, 0));
    setLens(wheelL[i], seg(t, ta - 0.2, ta + 0.2) * (w.front ? 1 - 0.7 * seg(t, twd - 0.3, twd) : 1), C.yellow); });
  lineL.forEach((l, i) => { const a = -0.2 + i * 0.26; l.position.copy(arcPos(a)); setLens(l, seg(t, S[9].a + i * 0.04, S[9].a + 0.4 + i * 0.04), C.teal); });
  L('ALL-WHEEL DRIVE', tM.position.clone().add(V3(0, 1.4, 0)), 'sign', seg(t, ta - 0.2, ta + 0.2) * (1 - seg(t, tr - 0.3, tr)), { post: 120 });
  L('REAR-WHEEL STEERING', tM.localToWorld(V3(DIMS.modern.ra, 0.5, 0)), 'sign', seg(t, tr - 0.1, tr + 0.2) * (1 - seg(t, twd - 0.3, twd)), { post: 120 });
  L('WIDER REAR TYRES', tM.localToWorld(V3(DIMS.modern.ra, 0.5, 0)), 'sign', seg(t, twd - 0.1, twd + 0.2), { post: 120 });
  const tgt = tM.position.clone(); camPAD(tgt, 89.5, -40, 46);
  return { tgt, yc: 960 };
} });
// 10 launch: 0-100 in 2.5 s, 322 km/h, red lenses mark the tail-light trail
scenes.push({ from: 10, mode: 'ts', update: (t, lt, u) => {
  tsReset(); const tz = wt(10, 'zero'), t25 = wt(10, '2.5'), t3 = wt(10, '322');
  const tt = Math.max(0, t - tz + 0.2); const x = 200 + 0.5 * 11 * tt * tt; tM.visible = true; tM.userData.wing.visible = true; tM.position.set(x, 0, -1.9); spinWheels(tM, x);
  trailL.forEach((l, i) => { l.position.set(x - 3 - i * (2 + tt * 1.2), 0, -1.9 + (i % 2 ? 0.7 : -0.7)); setLens(l, clamp(tt - 0.3) * (1 - i / trailL.length), C.red); });
  L('0–100 KM/H: 2.5 S', tM.position.clone().add(V3(0, 1.4, 0)), 'sign', seg(t, t25 - 0.2, t25 + 0.2) * (1 - seg(t, t3 - 0.4, t3 - 0.1)), { post: 90 });
  L('322 KM/H', tM.position.clone().add(V3(0, 1.4, 0)), 'sign', seg(t, t3 - 0.1, t3 + 0.2), { big: true, post: 90 });
  const tgt = V3(x + 1.5, 0.6, -1.9); camPAD(tgt, lerp(55, 48, u), lerp(-70, -80, u), lerp(34, 42, seg(t, tz, t3)));
  return { tgt, yc: 960 };
} });
// 11 cel: balance, the price is weight
scenes.push({ from: 11, mode: 'cel', update: (t, lt, u) => {
  celReset(); bal.visible = true; const tw = wt(11, 'weight'), ta = wt(11, 'airbags'), tc = wt(11, 'crash'), th = wt(11, 'hybrid'), thf = wt(11, 'half');
  beam.rotation.z = -0.13 * seg(t, tw - 0.3, tw + 0.6) - 0.05 * seg(t, th, thf + 0.3); plates.forEach(p => p.rotation.z = -beam.rotation.z);
  cel.updateMatrixWorld(true); const pC = bC.getWorldPosition(V3()), pM = bM.getWorldPosition(V3());
  L('≈ 1,080 KG', pC.clone().add(V3(0, 1.3, 0)), 'cel', seg(t, tw - 0.2, tw + 0.2), { dy: -220 });
  L('AIRBAGS', pM.clone().add(V3(0, 1.0, 0.8)), 'cel', seg(t, ta - 0.1, ta + 0.2) * (1 - seg(t, thf - 0.3, thf)), { dy: -200, dx: -60, col: '#E54828' });
  L('CRASH STRUCTURES', pM.clone().add(V3(0, 0.6, 2.0)), 'cel', seg(t, tc - 0.1, tc + 0.2) * (1 - seg(t, thf - 0.3, thf)), { dy: 260, dx: -120, col: '#DCD7CE' });
  L('HYBRID SYSTEM', pM.clone().add(V3(0, 0.5, -1.2)), 'cel', seg(t, th - 0.1, th + 0.2) * (1 - seg(t, thf - 0.3, thf)), { dy: -380, dx: -80, col: '#8391CE' });
  L('+ OVER HALF A TONNE', pM.clone().add(V3(0, 1.3, 0)), 'cel', seg(t, thf - 0.1, thf + 0.3), { dy: -300, dx: -160 });
  camera.fov = 30; camera.near = 0.5; camera.updateProjectionMatrix(); camera.up.set(0, 1, 0);
  camera.position.set(lerp(-1, 1, u), lerp(9.5, 9, u), lerp(31, 30, u)); camera.lookAt(0, 1.4, 0);
} });
// 12 both cars side by side on the road, camera rises
scenes.push({ from: 12, mode: 'ts', update: (t, lt, u) => {
  tsReset(); const tf = wt(12, 'five'), tw = wt(12, 'which');
  const x = 400 + lt * 14; tC.visible = tM.visible = true; tC.position.set(x - 0.2, 0, -1.9); tM.position.set(x, 0, 1.9); spinWheels(tC, x); spinWheels(tM, x); tM.userData.wing.visible = true;
  L('1964', tC.position.clone().add(V3(0, 1.4, 0)), 'sign', seg(t, S[12].a, S[12].a + 0.3) * (1 - seg(t, tf - 0.4, tf - 0.1)));
  L('TODAY', tM.position.clone().add(V3(0, 1.4, 0)), 'sign', seg(t, S[12].a, S[12].a + 0.3) * (1 - seg(t, tf - 0.4, tf - 0.1)));
  L('130 HP', tC.position.clone().add(V3(0, 1.4, 0)), 'sign', seg(t, tf - 0.2, tf + 0.2) * (1 - seg(t, tw - 0.3, tw)));
  L('711 PS', tM.position.clone().add(V3(0, 1.4, 0)), 'sign', seg(t, tf - 0.2, tf + 0.2) * (1 - seg(t, tw - 0.3, tw)), { col: '#B3261E' });
  L('WHICH ONE?', V3(x, 1.4, 0), 'sign', seg(t, tw - 0.1, tw + 0.3), { big: true, col: '#1B2432', post: 140 });
  const tgt = V3(x, 0.6, 0); camPAD(tgt, lerp(48, 72, ease(u)), lerp(-40, -10, ease(u)), lerp(30, 40, ease(u)));
  return { tgt, yc: 960 };
} });

// =============================================================== runtime
const starts = scenes.map(s => Math.max(0, S[s.from].a - 0.12));
window.renderFrame = t => {
  let i = 0; while (i + 1 < scenes.length && t >= starts[i + 1]) i++;
  const sc = scenes[i]; const t0 = starts[i], t1 = i + 1 < scenes.length ? starts[i + 1] : DUR;
  labels.length = 0;
  const r = sc.update(t, t - t0, (t - t0) / (t1 - t0));
  if (sc.mode === 'ts') { camera.updateMatrixWorld(); const f = (r.focus || r.tgt).clone().project(camera); blurMat.uniforms.band.value = r.band || 140; renderTS(r.tgt, clamp((1 - f.y) / 2 * H, 500, 1500)); }
  else { renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.shadowMap.enabled = false; renderer.setRenderTarget(null); renderer.render(cel, camera); }
  g2.drawImage(renderer.domElement, 0, 0);
  drawLabels();
  // dip through cream at cuts (0.2 s in)
  const fin = i === 0 ? 1 : clamp((t - t0) / 0.22), fend = i === scenes.length - 1 ? clamp((DUR - t) / 0.6) : 1;
  if (fin < 1) { g2.fillStyle = `rgba(244,241,234,${1 - fin})`; g2.fillRect(0, 0, W, H); }
  if (fend < 1) { g2.fillStyle = `rgba(27,36,50,${1 - fend})`; g2.fillRect(0, 0, W, H); }
  overlay(t);
  return out.toDataURL('image/jpeg', 0.92);
};
window.DUR = DUR; window.ready = true;
