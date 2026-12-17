// Cel-shaded technical cutaway for "How Cars Work - Why brakes squeal", segments F-G (video time ~38.7 .. 53.5 s):
// disc brake with the caliper cut open: fluid pushes the piston, the pad vibrates against the rotor, shim + grease damp it;
// then the pad wears down until the steel wear tab touches the rotor (3 mm left) and squeals on purpose.
// Two-tone toon shading, self-coloured outlines, no specular, hatched cut faces, colour by subsystem.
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


// ---------------------------------------------------------------- geometry (metres, rotor axis = X, caliper at 12 o'clock, cut plane z = 0)
const RR = 0.15, RT = 0.026, HUBR = 0.07;                  // rotor radius, thickness
const PAD_NEW = 0.011, PAD_MIN = 0.003, BACK = 0.005, SHIM = 0.0015, PY0 = 0.094, PY1 = 0.146, PL = 0.11;
// rotor: two cheeks + vanes (ventilated), a quarter cut away (front-top) to show the section
const rotor = new THREE.Group(); scene.add(rotor);
const CUT0 = 0.25 * Math.PI, CUTL = 1.75 * Math.PI;         // drawn arc (leaves the front-top quarter open)
for (const sx of [-1, 1]) {
  const ch = part(new THREE.CylinderGeometry(RR, RR, 0.008, 96, 1, false, CUT0, CUTL), C.frame); ch.rotation.z = Math.PI / 2; ch.position.x = sx * 0.009; rotor.add(ch);
}
const vanes = part(new THREE.CylinderGeometry(RR - 0.004, RR - 0.004, 0.01, 96, 1, false, CUT0, CUTL), 0xBDB6AA); vanes.rotation.z = Math.PI / 2; rotor.add(vanes);
const hat = part(new THREE.CylinderGeometry(HUBR, HUBR, 0.05, 48), C.hub); hat.rotation.z = Math.PI / 2; hat.position.x = -0.02; rotor.add(hat);
{ const t = hatch(C.frame); t.repeat.set(6, 1);     // hatched section faces where the quarter is cut
  for (const a of [CUT0, CUT0 + CUTL]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(RT, RR - HUBR), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }));
    f.position.set(0, 0, 0); const holder = new THREE.Group(); f.position.set(0, (RR + HUBR) / 2, 0); holder.add(f); holder.rotation.x = -a + Math.PI / 2; rotor.add(holder); } }
// pads (piston side = +x, outer = -x): friction block + backing plate + shim; wear tab on the +x backing plate
function padSet(sx) {
  const g = new THREE.Group();
  const fr = part(new THREE.BoxGeometry(1, PY1 - PY0, PL), 0x5B5148); g.add(fr);
  const bp = part(new THREE.BoxGeometry(BACK, PY1 - PY0 + 0.012, PL + 0.02), C.pawl); g.add(bp);
  const sh = part(new THREE.BoxGeometry(SHIM, PY1 - PY0 + 0.006, PL + 0.01), 0xB9BEC6); g.add(sh);
  g.userData = { fr, bp, sh, sx }; scene.add(g); return g;
}
const padIn = padSet(1), padOut = padSet(-1);
const tab = part(new THREE.BoxGeometry(1, 0.012, 0.003), C.accent); scene.add(tab);   // steel wear tab (length set per frame)
// caliper housing (rear half only, hatched cut face toward the camera) + bore + piston + fluid
const cal = new THREE.Group(); scene.add(cal);
const CAL = C.drive;
const bridge = part(new THREE.BoxGeometry(0.11, 0.03, 0.07), 0xC7413A); bridge.position.set(0, 0.168, -0.035); cal.add(bridge);
const inner = part(new THREE.BoxGeometry(0.035, 0.09, 0.07), 0xC7413A); inner.position.set(0.055, 0.135, -0.035); cal.add(inner);
const outer = part(new THREE.BoxGeometry(0.018, 0.07, 0.07), 0xC7413A); outer.position.set(-0.046, 0.14, -0.035); cal.add(outer);
{ const t = hatch(0xC7413A); t.repeat.set(4, 4);
  for (const [w, h, x, y] of [[0.11, 0.03, 0, 0.168], [0.035, 0.09, 0.055, 0.135], [0.018, 0.07, -0.046, 0.14]]) {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t })); f.position.set(x, y, 0.0006); cal.add(f); } }
const PR = 0.024;
const piston = part(new THREE.CylinderGeometry(PR, PR, 0.026, 40, 1, false, 0, Math.PI), C.pawl); piston.rotation.z = Math.PI / 2; scene.add(piston);
const fluid = new THREE.Mesh(new THREE.BoxGeometry(1, 0.052, 0.035), toon(C.drive)); scene.add(fluid);
const lineP = part(new THREE.CylinderGeometry(0.004, 0.004, 0.06, 12), 0x9AA0A8); lineP.position.set(0.064, 0.205, -0.012); scene.add(lineP);
const NDR = 40, drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0028, 8, 6), toon(C.drive), NDR); scene.add(drops);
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
const jit = (t, s) => Math.sin(t * 913.1 + s) * 0.6 + Math.sin(t * 1733.7 + 2 * s) * 0.4;   // high-frequency shake (stick-slip)
function arcs(cx, cy, k, col, t, n = 4, r0 = 30, r1 = 150) {   // sound arcs (2D) radiating from a contact point
  if (k <= 0.01) return; g2.save(); g2.strokeStyle = hex(col); g2.lineCap = 'round';
  for (let i = 0; i < n; i++) { const a = (t * 2.6 + i / n) % 1; g2.globalAlpha = k * (1 - a) * Math.min(1, a * 5); g2.lineWidth = 6 - 3 * a;
    for (const d of [-1, 1]) { g2.beginPath(); g2.arc(cx, cy, r0 + (r1 - r0) * a, d > 0 ? -0.9 : Math.PI - 0.9 + 1.8 - 1.8, d > 0 ? 0.9 : Math.PI + 0.9); g2.stroke(); } }
  g2.restore();
}
window.renderFrame = t => {
  const tc = P.inside;
  rotor.rotation.x = -t * 2.2;                                    // slow motion spin
  // wear: 11 mm new -> 3 mm, from "tab" to "touches"
  const pad = lerp(PAD_NEW, PAD_MIN, seg(t, P.squealG, P.touches));
  // piston stroke: gap closes on "pushes"
  const gap = 0.004 * (1 - seg(t, P.piston, P.pushes + 0.3));
  const vib = (t < P.soak ? clamp((t - P.padF + 0.1) / 0.3) : lerp(1, 0.12, seg(t, P.soak, P.vibration + 0.3))) * (1 - seg(t, P.vibration + 0.6, P.vibration + 1.2));
  const sq2 = clamp((t - P.touches + 0.05) / 0.2) * (1 - seg(t, P.warning + 0.5, P.warning + 1.2));   // wear-tab squeal
  const shake = 0.0009 * (vib + 0.8 * sq2);
  for (const pd of [padIn, padOut]) {
    const { fr, bp, sh, sx } = pd.userData, x0 = RT / 2 + (sx > 0 ? gap : 0.0005);
    const sxk = jit(t, sx * 3) * shake;
    fr.scale.x = pad; fr.position.set(sx * (x0 + pad / 2) + sxk, (PY0 + PY1) / 2, 0);
    bp.position.set(sx * (x0 + pad + BACK / 2) + sxk, (PY0 + PY1) / 2, 0);
    sh.position.set(sx * (x0 + pad + BACK + SHIM / 2) + sxk, (PY0 + PY1) / 2, 0);
    sh.visible = t > P.shim - 0.1; sh.scale.setScalar(sh.visible ? 1 + 0.4 * Math.max(0, 1 - (t - P.shim) / 0.4) : 1);
  }
  const bx = RT / 2 + gap + pad + BACK + SHIM;                    // piston face
  piston.position.set(bx + 0.013 + jit(t, 7) * shake * 0.5, (PY0 + PY1) / 2, 0);
  const fl = 0.072 - (bx + 0.026); fluid.scale.x = Math.max(0.001, fl); fluid.position.set(bx + 0.026 + fl / 2, (PY0 + PY1) / 2, -0.018);
  // wear tab: fixed to the +x backing plate (rear end), reaches toward the rotor; tip touches when 3 mm are left
  const tl = PAD_NEW - PAD_MIN + 0.0004; tab.scale.x = tl;
  tab.position.set(RT / 2 + gap + pad - tl / 2 + jit(t, 11) * shake, PY0 + 0.012, PL / 2 + 0.012); tab.visible = t > P.small - 0.2;
  tab.userData.mat.emissive = new THREE.Color(C.accent).multiplyScalar(0.4 * clamp((t - P.small) / 0.3) * (0.6 + 0.4 * Math.sin(t * 12)));
  // fluid drops entering through the brake line on "pushes"
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), kf = clamp((t - P.piston) / 0.3) * (1 - clamp((t - P.shim) / 0.4));
  for (let i = 0; i < NDR; i++) { const a = (t * 1.6 + i / NDR) % 1; m4.compose(new THREE.Vector3(0.064, 0.235 - 0.07 * a, -0.012), q, one.clone().multiplyScalar(Math.max(0.001, kf))); drops.setMatrixAt(i, m4); }
  drops.instanceMatrix.needsUpdate = true;
  // camera: 3/4 view of the whole brake -> close on the pads -> close on the wear tab
  const u = seg(t, tc - 0.4, tc + 1.4), u2 = seg(t, P.squealG - 0.3, P.small + 0.3);   // 3/4 view -> profile through the cut -> close on pad + tab
  const tgt = new THREE.Vector3(lerp(0, 0.03, u), lerp(0.06, 0.125, u), 0);
  const cam = new THREE.Vector3(lerp(0.36, 0.06, u), lerp(0.3, 0.16, u), lerp(0.5, 0.36, u));
  tgt.lerp(new THREE.Vector3(0.024, 0.11, 0), u2); cam.lerp(new THREE.Vector3(0.04, 0.13, 0.22), u2);
  camera.position.copy(cam); camera.up.set(0, 1, 0); camera.lookAt(tgt); camera.updateMatrixWorld();
  scene.updateMatrixWorld();
  renderer.render(scene, camera);
  g2.clearRect(0, 0, W, H); g2.drawImage(renderer.domElement, 0, 0);
  // labels
  const kl = clamp((t - tc - 0.6) / 0.3);
  tag('FIG. 23-2  DISC BRAKE, CALIPER CUT OPEN', 40, 872, kl);
  tag('SLOW MOTION · VIBRATION EXAGGERATED', 40, 908, kl, 0x6E727A, 22);
  const pp = scr(piston), pf = scr(padIn.userData.fr), pr = scr(scene, new THREE.Vector3(0, -0.11, 0.06)), contact = scr(scene, new THREE.Vector3(RT / 2, (PY0 + PY1) / 2, 0.03));
  const kA = clamp((t - P.caliper) / 0.3) * (1 - clamp((t - P.piston) / 0.3));
  callout('CALIPER', 230, 120, kA, 0xC7413A, 42, pp[0] - 60, pp[1] - 70);
  callout('ROTOR', 760, 800, clamp((t - tc - 0.3) / 0.3) * (1 - seg(t, P.squealG - 0.4, P.squealG)), C.ink, 38, pr[0], pr[1]);
  callout('PISTON', 780, 130, clamp((t - P.piston + 0.1) / 0.3) * (1 - clamp((t - P.shim + 0.2) / 0.3)), C.pawl, 42, pp[0], pp[1]);
  callout('BRAKE FLUID', 780, 230, clamp((t - P.pushes) / 0.3) * (1 - clamp((t - P.shim + 0.2) / 0.3)), 0xB8891E, 34, ...scr(fluid));
  callout('PAD', 200, 280, clamp((t - P.padF + 0.1) / 0.3) * (1 - clamp((t - P.shim + 0.2) / 0.3)), 0x5B5148, 42, pf[0], pf[1]);
  arcs(contact[0], contact[1], vib, C.accent, t);
  callout('SHIM', 780, 130, clamp((t - P.shim + 0.1) / 0.3) * (1 - seg(t, P.squealG - 0.4, P.squealG)), C.accent, 42, ...scr(padIn.userData.sh));
  callout('+ GREASE', 780, 220, clamp((t - P.grease + 0.1) / 0.3) * (1 - seg(t, P.squealG - 0.4, P.squealG)), C.hub, 36);
  callout('VIBRATION DAMPED', 490, 690, clamp((t - P.soak) / 0.3) * (1 - seg(t, P.squealG - 0.4, P.squealG)), C.hub, 44);
  // G: wear tab
  const tp = scr(tab, new THREE.Vector3(-0.5, 0, 0));
  callout('ON PURPOSE', 490, 120, clamp((t - P.purpose + 0.1) / 0.3) * (1 - clamp((t - P.small) / 0.3)), C.accent, 48);
  callout('STEEL WEAR TAB', 300, 140, clamp((t - P.tab + 0.1) / 0.3), C.accent, 40, tp[0], tp[1]);
  const kw = clamp((t - P.squealG + 0.1) / 0.3);
  const mm = Math.round(pad * 1000);
  callout(`PAD ${mm} MM`, 740, 780, kw * (1 - clamp((t - P.wear + 0.2) / 0.3)), mm <= 3 ? C.accent : C.hub, 44, ...scr(padIn.userData.fr));
  arcs(tp[0], tp[1], sq2, C.accent, t, 4, 20, 120);
  callout('3 MM LEFT = WEAR WARNING', 490, 880 - 70, clamp((t - P.wear) / 0.3), C.accent, 40);
  return out.toDataURL('image/jpeg', 0.93);
};
window.ready = true;
