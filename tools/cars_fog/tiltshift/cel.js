// Cel-shaded section through a windshield for "How Cars Work - Part 19" (segments C-E):
// warm cabin air with water vapour, cold glass, cooling below the dew point, droplets on the inside, light scattering = white haze.
// Two-tone toon shading, self-coloured outlines, no specular, hatched cut faces, colour by subsystem.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const W = 980, H = 940, FULL_H = 1010;   // rendered at panel size; the panel sits at screen (50, 455), car start = screen (540, 960)
const P = await (await fetch('params.json')).json();
const C = { ground: 0xF4F1EA, frame: 0xDCD7CE, ink: 0x24272C, drive: 0xE6B94E, hub: 0x74AA9A, pawl: 0x8391CE, accent: 0xE54828 };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const seg = (t, a, b) => ease((t - a) / (b - a));
const lerp = (a, b, u) => a + (b - a) * u;
const hex = c => '#' + c.toString(16).padStart(6, '0');

{ const f = new FontFace('Plex', 'url(./fonts/ibm-plex-mono-latin-600-normal.woff2)'); await f.load(); document.fonts.add(f); }
await document.fonts.load('600 40px Inter');

// ---------------------------------------------------------------- renderer + 2D label layer
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1); renderer.localClippingEnabled = true;
const scene = new THREE.Scene(); scene.background = new THREE.Color(C.ground);
const camera = new THREE.PerspectiveCamera(30, W / H, 0.5, 400);
const out = document.createElement('canvas'); out.width = W; out.height = H; const g2 = out.getContext('2d');
scene.add(new THREE.AmbientLight(0xffffff, 1.2));
const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-4, 10, 3); scene.add(key);

// two-tone toon ramp
const ramp = new THREE.DataTexture(new Uint8Array([150, 150, 150, 255, 255, 255, 255, 255]), 2, 1);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
const toon = (color, ex = {}) => new THREE.MeshToonMaterial({ color, gradientMap: ramp, ...ex });
// self-coloured outline: inverted hull pushed out by a constant screen width
const outlineMat = new Map();
function outline(color, px = 2.6) {
  const k = color + ':' + px; if (outlineMat.has(k)) return outlineMat.get(k);
  const c = new THREE.Color(color).multiplyScalar(0.55);
  const m = new THREE.ShaderMaterial({
    uniforms: { col: { value: c }, px: { value: px } }, side: THREE.BackSide,
    vertexShader: `uniform float px; void main(){ vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      vec3 n = normalize((projectionMatrix * vec4(normalMatrix * normal, 0.)).xyz);
      p.xy += normalize(n.xy + 1e-5) * px * 2. / vec2(${W}., ${H}.) * p.w; gl_Position = p; }`,
    fragmentShader: 'uniform vec3 col; void main(){ gl_FragColor = vec4(col, 1.); }'
  });
  outlineMat.set(k, m); return m;
}
function part(geo, color, ex = {}) {
  const g = new THREE.Group(); const mat = toon(color, ex); const m = new THREE.Mesh(geo, mat); g.add(m);
  const o = new THREE.Mesh(geo, outline(color)); g.add(o); g.userData = { mat, mesh: m, out: o }; return g;
}
const hatch = (color) => {   // hatched cross-section texture
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  x.fillStyle = hex(color); x.fillRect(0, 0, 64, 64); x.strokeStyle = hex(new THREE.Color(color).multiplyScalar(0.55).getHex()); x.lineWidth = 5;
  for (let i = -64; i < 128; i += 16) { x.beginPath(); x.moveTo(i, 64); x.lineTo(i + 64, 0); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
};

// ---------------------------------------------------------------- section: cabin (left, x < 0) | glass | outside (right)
const hsh = (a, b = 0) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const GL = { x0: -0.14, x1: 0.14, h: 6.4, d: 4.0 };
const glass = part(new THREE.BoxGeometry(GL.x1 - GL.x0, GL.h, GL.d), 0xBFD6E0); scene.add(glass);
const capT = hatch(0xBFD6E0); capT.repeat.set(1, 8);
const cap = new THREE.Mesh(new THREE.PlaneGeometry(GL.x1 - GL.x0, GL.h), new THREE.MeshBasicMaterial({ map: capT })); cap.position.z = GL.d / 2 + 0.002; scene.add(cap);
const glassMat = glass.userData.mat;
const zone = (x, w, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 9), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.55 })); m.position.set(x, 0, -2.6); scene.add(m); return m; };
const warmZ = zone(-3.6, 7, 0xF3C9A4), coldZ = zone(3.6, 7, 0xC6DAEE);
// water vapour molecules (H2O: one oxygen + two hydrogens)
const NV = 46, mols = [];
const oMat = toon(0x4E9FD0), hMat = toon(0xFFFFFF);
for (let i = 0; i < NV; i++) {
  const g = new THREE.Group(); const o = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), oMat); g.add(o);
  for (const s of [-1, 1]) { const hh = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 6), hMat); hh.position.set(0.09 * s, 0.07, 0); g.add(hh); }
  g.add(new THREE.Mesh(o.geometry, outline(0x4E9FD0, 1.6))); scene.add(g); mols.push(g);
}
// droplets on the inside face of the glass
const ND = 60, drops = [];
const dropMat = toon(0xDCEBF6, { transparent: true, opacity: 0.95 });
for (let i = 0; i < ND; i++) {
  const r = 0.07 + 0.1 * hsh(i, 3);
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), dropMat); m.rotation.z = Math.PI / 2;   // dome facing the cabin (-x)
  m.position.set(GL.x0, (hsh(i, 5) - 0.5) * (GL.h - 0.6), (hsh(i, 7) - 0.5) * (GL.d - 0.4)); scene.add(m);
  const o = new THREE.Mesh(m.geometry, outline(0x8FB4CF, 1.4)); o.rotation.copy(m.rotation); o.position.copy(m.position); scene.add(o);
  drops.push({ m, o, t0: hsh(i, 9) });
}

// ---------------------------------------------------------------- labels (Inter 600 / IBM Plex Mono caps tracked)
function tag(text, x, y, k, col = C.ink, size = 26, align = 'left') {
  if (k <= 0.01) return; g2.save(); g2.globalAlpha = k; g2.font = `600 ${size}px Plex, monospace`; g2.letterSpacing = `${(size * 0.08).toFixed(1)}px`;
  g2.fillStyle = hex(col); g2.textAlign = align; g2.textBaseline = 'middle'; g2.fillText(text, x, y); g2.restore();
}
function callout(text, x, y, k, col, size = 38, ax = null, ay = null) {
  if (k <= 0.01) return; g2.save(); g2.globalAlpha = k; g2.font = `600 ${size}px Inter, sans-serif`;
  const w = g2.measureText(text).width + 36, h = size + 24;
  if (ax !== null) { g2.strokeStyle = hex(col); g2.lineWidth = 3; g2.beginPath(); g2.moveTo(x, y); g2.lineTo(ax, ay); g2.stroke();
    g2.fillStyle = hex(col); g2.beginPath(); g2.arc(ax, ay, 7, 0, Math.PI * 2); g2.fill(); }
  g2.fillStyle = '#FFFFFF'; g2.strokeStyle = hex(col); g2.lineWidth = 3; g2.beginPath(); g2.roundRect(x - w / 2, y - h / 2, w, h, 10); g2.fill(); g2.stroke();
  g2.fillStyle = hex(col); g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(text, x, y + 2); g2.restore();
}
const scr = v => { const p = v.clone().project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const pop = (t, t0, d = 0.25) => clamp((t - t0) / d);
function ray(x0, y0, x1, y1, k, col = C.accent, w = 4) { if (k <= 0.01) return; g2.save(); g2.globalAlpha = k; g2.strokeStyle = hex(col); g2.lineWidth = w; g2.lineCap = 'round'; g2.beginPath(); g2.moveTo(x0, y0); g2.lineTo(x1, y1); g2.stroke(); g2.restore(); }

// ---------------------------------------------------------------- frame
window.renderFrame = t => {
  const kCold = seg(t, P.cold - 0.2, P.five + 0.3);
  glassMat.color.setHex(0xBFD6E0).lerp(new THREE.Color(0x8FB8DE), kCold);
  // molecules: fast random wander in the cabin; from "touching" those near the glass slow down and stick (become droplets)
  const stickT = (i) => P.touching + 0.3 + hsh(i, 11) * (P.droplets + 0.6 - P.touching);
  mols.forEach((g, i) => {
    const sp = 1.0, ph = hsh(i, 1) * 50;
    let x = -0.6 - 3.6 * hsh(i, 2) + 0.35 * Math.sin(t * 2.3 * sp + ph), y = (hsh(i, 4) - 0.5) * 5.6 + 0.4 * Math.sin(t * 1.7 * sp + ph * 1.3), z = (hsh(i, 6) - 0.5) * 3.4 + 0.3 * Math.cos(t * 2.1 + ph);
    const ts = stickT(i), stick = i % 3 !== 2 ? seg(t, ts - 0.6, ts) : 0;   // two thirds condense, one third stays vapour
    const tgt = drops[i % ND].m.position;
    x = lerp(x, tgt.x - 0.12, stick); y = lerp(y, tgt.y, stick); z = lerp(z, tgt.z, stick);
    g.position.set(x, y, z); g.rotation.set(t * 3 + ph, t * 2 + ph, 0);
    g.visible = t > P.C - 0.6 && stick < 0.98; g.scale.setScalar(pop(t, P.vapor - 0.2, 0.4) * (1 - 0.6 * stick) || 0.001);
  });
  drops.forEach((d, i) => {
    const k = seg(t, P.touching + 0.4 + d.t0 * (P.droplets - P.touching), P.touching + 0.9 + d.t0 * (P.droplets - P.touching));
    d.m.visible = d.o.visible = k > 0.01; d.m.scale.setScalar(Math.max(0.001, k)); d.o.scale.setScalar(Math.max(0.001, k));
  });
  // camera: 3/4 onto the cut glass edge; drift; close-up on the droplets for E
  const u = seg(t, P.C - 0.3, P.C + 1.2), ue = seg(t, P.E - 0.3, P.E + 0.8);
  const az = lerp(6, -26, u) + 4 * Math.sin(t * 0.3) + 8 * ue, el = lerp(18, 10, u), d = lerp(17, 13.5, u) - 3.5 * ue;
  const tgt = V(lerp(-1.2, -0.3, ue), 0.2, lerp(0, 0.6, ue)); const ar = az * Math.PI / 180, er = el * Math.PI / 180;
  camera.position.set(tgt.x + d * Math.cos(er) * Math.sin(ar), tgt.y + d * Math.sin(er), tgt.z + d * Math.cos(er) * Math.cos(ar));
  camera.lookAt(tgt); camera.updateMatrixWorld(); scene.updateMatrixWorld();
  renderer.render(scene, camera);
  g2.clearRect(0, 0, W, H); g2.drawImage(renderer.domElement, 0, 0);
  // light rays from outside: straight through clean glass, scattered by the droplets (E)
  const kr = pop(t, P.scatter - 0.3, 0.4);
  if (kr > 0.01) {
    for (let j = 0; j < 6; j++) {
      const di = drops[(j * 7) % ND].m.position; const [gx, gy] = scr(V(GL.x0, di.y, di.z)); const [sx, sy] = scr(V(4.5, di.y + 0.6, di.z));
      const p = clamp((t - P.scatter + 0.3 - j * 0.08) / 0.5); ray(sx, sy, lerp(sx, gx, p), lerp(sy, gy, p), kr * 0.9, 0xF4A261, 5);
      if (p >= 1) for (let q = 0; q < 4; q++) { const a = Math.PI * (0.55 + hsh(j, q) * 0.9), L = 60 + 70 * hsh(q, j); const pq = clamp((t - P.scatter - 0.2 - j * 0.08) / 0.4);
        ray(gx, gy, gx + Math.cos(a) * L * pq, gy - Math.sin(a) * L * pq, kr, C.accent, 4); }
    }
  }
  const kl = pop(t, P.C + 0.4, 0.3);
  tag('FIG. 19-1  WINDSHIELD · SECTION', 40, 46, kl);
  tag('NOT TO SCALE', 940, 905, kl, 0x6E727A, 22, 'right');
  tag('CABIN · 20°C', 60, 110, kl, 0xB4632A, 30); tag('OUTSIDE · 0°C', 920, 110, kl, 0x3F6EA0, 30, 'right');
  const m0 = mols[0].position;
  callout('WATER VAPOR', 260, 800, pop(t, P.vapor - 0.1) * (1 - pop(t, P.D, 0.3)), 0x3F7FB0, 36, ...scr(m0));
  callout('COLD GLASS · 5°C', 700, 200, pop(t, P.five - 0.1) * (1 - pop(t, P.E - 0.2, 0.3)), 0x3F6EA0, 36, ...scr(V(GL.x1, 1.6, GL.d / 2)));
  callout('DEW POINT · 12°C', 300, 200, pop(t, P.twelve - 0.1) * (1 - pop(t, P.E - 0.2, 0.3)), C.accent, 36);
  callout('MILLIONS OF DROPLETS', 330, 820, pop(t, P.droplets - 0.1) * (1 - pop(t, P.E + 0.4, 0.3)), 0x3F7FB0, 34, ...scr(V(GL.x0 - 0.05, -1.4, 0.6)));
  callout('LIGHT SCATTERS', 700, 820, pop(t, P.scatter + 0.3) * (1 - pop(t, P.haze - 0.3, 0.3)), C.accent, 36);
  callout('WHITE HAZE = WATER', 650, 820, pop(t, P.haze - 0.1) * (1 - pop(t, P.inside - 0.3, 0.3)), C.accent, 36);
  callout('ON THE INSIDE', 300, 820, pop(t, P.inside - 0.1), C.accent, 40, ...scr(V(GL.x0 - 0.05, -1.4, 0.6)));
  return out.toDataURL('image/jpeg', 0.93);
};
window.ready = true;
