// Cel-shaded technical cutaway for "How Cars Work - Cold battery", segment C (video ~13.7 .. 21 s):
// 12 V lead acid battery with the front wall cut away: plates in acid, the reaction drives electrons through a lamp; cold slows it.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const W = 980, H = 940, FULL_H = 1010;   // rendered at panel size; the panel sits at screen (50, 455), car start = screen (540, 960)
const P = await (await fetch('params.json')).json();
const C = { water: 0x4A9BE0, ground: 0xF4F1EA, frame: 0xDCD7CE, ink: 0x24272C, drive: 0xE6B94E, hub: 0x74AA9A, pawl: 0x8391CE, accent: 0xE54828 };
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
const camera = new THREE.PerspectiveCamera(2 * Math.atan(FULL_H / 48 / 2 / 80) * 180 / Math.PI, W / FULL_H, 0.5, 400);
camera.setViewOffset(W, FULL_H, 0, 0, W, H);   // 48 px/m at 80 m, like the tilt-shift board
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

camera.fov = 30; camera.aspect = W / H; camera.near = 0.05; camera.far = 60; camera.clearViewOffset(); camera.updateProjectionMatrix();


// ---------------------------------------------------------------- geometry (metres): 12 V lead acid battery, front wall cut away (z = 0)
const BL = 0.26, BH = 0.175, BD = 0.17, WALL = 0.006, NC = 6, CW = (BL - 2 * WALL) / NC;
const CASE = 0x3A3F47, LID = 0x4A5059, PB = 0x8E949C, PBO2 = 0x7A4A32, ACID = 0x7FB7E8, POS = 0xD64538, NEG = 0x2E3238;
const bat = new THREE.Group(); scene.add(bat);
{ // back wall, bottom, side walls (front open)
  const back = part(new THREE.BoxGeometry(BL, BH, WALL), CASE); back.position.set(0, BH / 2, -BD / 2 + WALL / 2); bat.add(back);
  const bot = part(new THREE.BoxGeometry(BL, WALL, BD), CASE); bot.position.set(0, WALL / 2, 0); bat.add(bot);
  for (const sx of [-1, 1]) { const sd = part(new THREE.BoxGeometry(WALL, BH, BD), CASE); sd.position.set(sx * (BL / 2 - WALL / 2), BH / 2, 0); bat.add(sd); }
  for (let i = 1; i < NC; i++) { const dv = part(new THREE.BoxGeometry(0.003, BH * 0.86, BD - WALL), 0x555B64); dv.position.set(-BL / 2 + WALL + i * CW, BH * 0.43, -WALL / 2); bat.add(dv); }
  const lid = part(new THREE.BoxGeometry(BL + 0.006, 0.018, BD + 0.006), LID); lid.position.set(0, BH + 0.009, 0); bat.add(lid);
  { const t = hatch(CASE); t.repeat.set(8, 1);   // hatched cut edge of the removed front wall
    for (const [w, h, x, y] of [[BL, 0.006, 0, 0.003], [0.006, BH, -BL / 2 + 0.003, BH / 2], [0.006, BH, BL / 2 - 0.003, BH / 2], [BL + 0.006, 0.018, 0, BH + 0.009]]) {
      const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t })); f.position.set(x, y, BD / 2 + 0.0035); bat.add(f); } }
}
const term = [];
for (const [sx, col] of [[-1, NEG], [1, POS]]) { const tp = part(new THREE.CylinderGeometry(0.009, 0.011, 0.022, 24), col); tp.position.set(sx * (BL / 2 - 0.035), BH + 0.03, -0.03); bat.add(tp); term.push(tp); }
// electrolyte + plates per cell
const acids = [];
for (let c = 0; c < NC; c++) {
  const cx = -BL / 2 + WALL + (c + 0.5) * CW;
  const ac = new THREE.Mesh(new THREE.BoxGeometry(CW - 0.004, BH * 0.78, BD - WALL - 0.002), toon(ACID, { transparent: true, opacity: 0.42, depthWrite: false }));
  ac.position.set(cx, BH * 0.39 + WALL, -WALL / 2); bat.add(ac); acids.push(ac);
  for (let k = 0; k < 4; k++) {
    const px = cx - CW / 2 + 0.0055 + k * (CW - 0.011) / 3;
    const pl = part(new THREE.BoxGeometry(0.0022, BH * 0.72, BD - 0.03), k % 2 ? PBO2 : PB); pl.position.set(px, BH * 0.4, -0.006); bat.add(pl);
  }
  const strap = part(new THREE.BoxGeometry(CW - 0.008, 0.006, 0.012), PB); strap.position.set(cx, BH * 0.8, -BD / 2 + 0.02); bat.add(strap);
}
// ions in the middle cell (index 2): bounce between neighbouring plates
const NI = 90, ions = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0028, 8, 6), toon(0xF4D35E), NI); scene.add(ions);
const ION = []; { let sd = 11; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < NI; i++) ION.push([r(), r(), r(), r()]); }
const C2 = -BL / 2 + WALL + 2.5 * CW;
// ---------------------------------------------------------------- dimension callout helper (2D)
function dim(x0, y0, x1, y1, text, k, col = C.accent) {
  if (k <= 0.01) return; g2.save(); g2.globalAlpha = k; g2.strokeStyle = hex(col); g2.lineWidth = 3;
  g2.beginPath(); g2.moveTo(x0, y0); g2.lineTo(x1, y1); g2.stroke();
  for (const [x, y] of [[x0, y0], [x1, y1]]) { g2.beginPath(); g2.moveTo(x - 12, y); g2.lineTo(x + 12, y); g2.stroke(); }
  g2.restore();
}
// ---------------------------------------------------------------- labels (Inter 600 / IBM Plex Mono caps tracked)
function tag(text, x, y, k, col = C.ink, size = 26, align = 'left') {
  if (k <= 0.01) return; g2.save(); g2.globalAlpha = k; g2.font = `600 ${size}px Plex, monospace`; g2.letterSpacing = `${(size * 0.08).toFixed(1)}px`;
  g2.fillStyle = hex(col); g2.textAlign = align; g2.textBaseline = 'middle'; g2.fillText(text, x, y); g2.restore();
}
function callout(text, x, y, k, col, size = 44, ax = null, ay = null) {
  if (k <= 0.01) return; g2.save(); g2.globalAlpha = k; g2.font = `600 ${size}px Inter, sans-serif`;
  const w = g2.measureText(text).width + 40, h = size + 26;
  if (ax !== null) { g2.strokeStyle = hex(col); g2.lineWidth = 3; g2.beginPath(); g2.moveTo(x, y); g2.lineTo(ax, ay); g2.stroke();
    g2.fillStyle = hex(col); g2.beginPath(); g2.arc(ax, ay, 7, 0, Math.PI * 2); g2.fill(); }
  g2.fillStyle = '#FFFFFF'; g2.strokeStyle = hex(col); g2.lineWidth = 3; g2.beginPath(); g2.roundRect(x - w / 2, y - h / 2, w, h, 10); g2.fill(); g2.stroke();
  g2.fillStyle = hex(col); g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(text, x, y + 2); g2.restore();
}
const scr = (obj, v) => { const p = (v ? v.clone() : new THREE.Vector3()).applyMatrix4(obj.matrixWorld).project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };



// ---------------------------------------------------------------- timeline
let phase = 0, lastT = null;
const speed = t => lerp(1, 0.22, seg(t, P.cold, P.slows + 0.9));
window.renderFrame = t => {
  // integrate ion phase (speed falls in the cold); deterministic for any frame order: closed form of the integral
  const s0 = P.cold, s1 = P.slows + 0.9;
  const integ = x => { if (x < s0) return x; const u = clamp((x - s0) / (s1 - s0)); const full = Math.min(x, s1) - s0;
    // approximate: average of speeds over the ramp (ease) ~ linear blend
    return s0 + full * (1 + speed(Math.min(x, s1))) / 2 + Math.max(0, x - s1) * 0.22; };
  phase = integ(t);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);
  const kI = clamp((t - P.reaction + 0.1) / 0.3);
  ION.forEach(([a, b, c, d], i) => {
    const lane = Math.floor(a * 3), x0 = C2 - CW / 2 + 0.0055 + lane * (CW - 0.011) / 3, x1 = x0 + (CW - 0.011) / 3;
    const u = 0.5 + 0.5 * Math.sin(phase * (5 + 4 * d) + b * 6.283);
    m4.compose(new THREE.Vector3(lerp(x0 + 0.002, x1 - 0.002, u), WALL + 0.01 + c * BH * 0.68, -0.07 + d * 0.13), q, one.clone().multiplyScalar(Math.max(0.001, kI)));
    ions.setMatrixAt(i, m4);
  });
  ions.instanceMatrix.needsUpdate = true;
  const frost = seg(t, P.cold - 0.1, P.slows + 0.6);
  acids.forEach(a => a.material.color.set(new THREE.Color(ACID).lerp(new THREE.Color(0xD8E6F2), 0.5 * frost)));
  // camera: 3/4 view of the whole battery -> into the middle cell on "plates"
  const u = seg(t, P.plates - 0.6, P.plates + 0.6);
  const tgt = new THREE.Vector3(lerp(0, C2 * 0.6, u), lerp(0.1, 0.095, u), 0);
  const cam = new THREE.Vector3(lerp(0.26, 0.1, u), lerp(0.34, 0.24, u), lerp(0.66, 0.42, u));
  camera.position.copy(cam); camera.up.set(0, 1, 0); camera.lookAt(tgt); camera.updateMatrixWorld();
  scene.updateMatrixWorld();
  renderer.render(scene, camera);
  g2.clearRect(0, 0, W, H); g2.drawImage(renderer.domElement, 0, 0);
  // frost creeping in from the panel edges
  if (frost > 0.01) { g2.save(); const gr = g2.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 720); gr.addColorStop(0, 'rgba(220,236,250,0)'); gr.addColorStop(1, `rgba(220,236,250,${0.85 * frost})`);
    g2.fillStyle = gr; g2.fillRect(0, 0, W, H);
    g2.strokeStyle = `rgba(255,255,255,${0.9 * frost})`; g2.lineWidth = 3;
    for (let i = 0; i < 26; i++) { const a = i * 2.39, r = 470 + 60 * Math.sin(i * 7.1); const x = W / 2 + Math.cos(a) * r * 1.1, y = H / 2 + Math.sin(a) * r; const s = 18 + 12 * Math.sin(i * 3.3);
      for (let k = 0; k < 3; k++) { const b = k * Math.PI / 3; g2.beginPath(); g2.moveTo(x - Math.cos(b) * s, y - Math.sin(b) * s); g2.lineTo(x + Math.cos(b) * s, y + Math.sin(b) * s); g2.stroke(); } }
    g2.restore(); }
  // external circuit: + terminal -> lamp -> - terminal, electrons as dots (2D)
  const tp = scr(term[1]), tn = scr(term[0]);
  const kc = clamp((t - P.current + 0.1) / 0.3);
  if (kc > 0.01) {
    const lx = W / 2, ly = 110;
    const path = [[tp[0], tp[1] - 10], [tp[0], ly], [lx + 40, ly], [lx - 40, ly], [tn[0], ly], [tn[0], tn[1] - 10]];
    g2.save(); g2.globalAlpha = kc; g2.strokeStyle = '#24272C'; g2.lineWidth = 5; g2.beginPath(); path.forEach(([x, y], i) => i ? g2.lineTo(x, y) : g2.moveTo(x, y)); g2.stroke();
    const lit = 1 - 0.7 * frost;
    const gl = g2.createRadialGradient(lx, ly, 4, lx, ly, 90); gl.addColorStop(0, `rgba(255,214,90,${0.9 * lit})`); gl.addColorStop(1, 'rgba(255,214,90,0)'); g2.fillStyle = gl; g2.fillRect(lx - 90, ly - 90, 180, 180);
    g2.fillStyle = `rgb(${Math.round(150 + 105 * lit)},${Math.round(140 + 74 * lit)},${Math.round(90 * lit + 40)})`; g2.strokeStyle = '#24272C'; g2.lineWidth = 4;
    g2.beginPath(); g2.arc(lx, ly, 30, 0, Math.PI * 2); g2.fill(); g2.stroke();
    // electrons: from - terminal through the lamp to + (reverse along path)
    const seglen = []; let tot = 0; for (let i = 1; i < path.length; i++) { const l = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); seglen.push(l); tot += l; }
    g2.fillStyle = '#2E9BE0';
    for (let e = 0; e < 18; e++) { let d = ((1 - ((phase * 0.35 + e / 18) % 1)) * tot); let i = 0; while (i < seglen.length - 1 && d > seglen[i]) { d -= seglen[i]; i++; }
      const f = d / seglen[i], x = lerp(path[i][0], path[i + 1][0], f), y = lerp(path[i][1], path[i + 1][1], f); g2.beginPath(); g2.arc(x, y, 7, 0, Math.PI * 2); g2.fill(); }
    g2.restore();
  }
  // labels
  const kl = clamp((t - P.current) / 0.3);
  tag('FIG. 24-1  12 V LEAD ACID BATTERY, CUT OPEN', 40, 872, kl);
  tag('6 CELLS × 2.1 V · NOT TO SCALE', 40, 908, kl, 0x6E727A, 22);
  callout('ELECTRONS = CURRENT', 260, 210, kc * (1 - clamp((t - P.plates + 0.2) / 0.3)), 0x2E9BE0, 36);
  callout('CHEMICAL REACTION', 490, 790, clamp((t - P.chemical) / 0.3) * (1 - clamp((t - P.cold + 0.2) / 0.3)), C.accent, 44);
  const pp = scr(scene, new THREE.Vector3(C2 - CW / 2 + 0.0055, BH * 0.55, 0.06)), pa = scr(scene, new THREE.Vector3(C2 + 0.004, BH * 0.25, 0.07));
  callout('LEAD PLATES', 230, 300, clamp((t - P.plates) / 0.3) * (1 - clamp((t - P.cold + 0.2) / 0.3)), 0x6E5440, 40, pp[0], pp[1]);
  callout('SULFURIC ACID', 760, 330, clamp((t - P.acid) / 0.3) * (1 - clamp((t - P.cold + 0.2) / 0.3)), 0x3A86C8, 40, pa[0], pa[1]);
  const kcold = clamp((t - P.cold + 0.1) / 0.3);
  const temp = Math.round(lerp(77, 0, seg(t, P.cold, P.slows + 0.8)));
  callout(`${temp} °F`, 820, 230, kcold, 0x3A86C8, 52);
  callout('COLD: REACTION SLOWS DOWN', 490, 790, clamp((t - P.slows) / 0.3), 0x3A86C8, 40);
  return out.toDataURL('image/jpeg', 0.93);
};
window.ready = true;
