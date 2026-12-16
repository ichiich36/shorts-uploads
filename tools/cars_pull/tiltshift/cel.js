// Cel-shaded technical cutaway for "How Cars Work - ESP", segment G (video time ~36.9 .. 44.2 s):
// one braked wheel (front left) twists the car around its centre of gravity, like a paddle on one side of a canoe.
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

// ---------------------------------------------------------------- the car (nose to -z), all in one group that yaws about the CG
const car = new THREE.Group(); scene.add(car);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshBasicMaterial({ color: C.ground }));
ground.rotation.x = -Math.PI / 2; scene.add(ground);
const LEN = 4.5, WID = 1.82;
// floor pan + lower body tub with hatched cut rim (frame / neutral)
const floor = part(new RoundedBoxGeometry(WID - 0.1, 0.08, LEN - 0.2, 2, 0.04), C.frame); floor.position.y = 0.3; car.add(floor);
const rim = (() => {
  const sh = new THREE.Shape(); const r = 0.35, w = WID / 2, l = LEN / 2;
  sh.moveTo(-w + r, -l); sh.lineTo(w - r, -l); sh.quadraticCurveTo(w, -l, w, -l + r); sh.lineTo(w, l - r); sh.quadraticCurveTo(w, l, w - r, l);
  sh.lineTo(-w + r, l); sh.quadraticCurveTo(-w, l, -w, l - r); sh.lineTo(-w, -l + r); sh.quadraticCurveTo(-w, -l, -w + r, -l);
  const hole = new THREE.Path(); const i = 0.09, ww = w - i, ll = l - i, rr = r - i;
  hole.moveTo(-ww + rr, -ll); hole.lineTo(ww - rr, -ll); hole.quadraticCurveTo(ww, -ll, ww, -ll + rr); hole.lineTo(ww, ll - rr); hole.quadraticCurveTo(ww, ll, ww - rr, ll);
  hole.lineTo(-ww + rr, ll); hole.quadraticCurveTo(-ww, ll, -ww, ll - rr); hole.lineTo(-ww, -ll + rr); hole.quadraticCurveTo(-ww, -ll, -ww + rr, -ll);
  sh.holes.push(hole); return sh;
})();
const tubGeo = new THREE.ExtrudeGeometry(rim, { depth: 0.5, bevelEnabled: false, curveSegments: 6 }); tubGeo.rotateX(-Math.PI / 2);
const tub = part(tubGeo, C.frame); tub.position.y = 0.3; car.add(tub);
const capTex = hatch(C.frame); capTex.repeat.set(6, 6);
const cap = new THREE.Mesh(new THREE.ShapeGeometry(rim, 6), new THREE.MeshBasicMaterial({ map: capTex })); cap.rotation.x = -Math.PI / 2; cap.position.y = 0.805; car.add(cap);
// upper body (closed car at the start), cut away by a clipping plane that sinks to the rim
const clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), 3);
const upper = new THREE.Group(); car.add(upper);
{
  const body = part(new RoundedBoxGeometry(WID, 0.62, LEN, 3, 0.22), C.frame, { clippingPlanes: [clip] }); body.position.y = 0.62; upper.add(body);
  const cab = part(new RoundedBoxGeometry(WID * 0.84, 0.55, LEN * 0.5, 3, 0.2), 0x9DA3AD, { clippingPlanes: [clip] }); cab.position.set(0, 1.12, 0.18); upper.add(cab);
  upper.traverse(o => { if (o.material && o.material.type === 'ShaderMaterial') { o.material = o.material.clone(); o.material.clippingPlanes = [clip]; } });
}
// engine block, gearbox (frame)
const eng = part(new RoundedBoxGeometry(0.9, 0.55, 0.75, 2, 0.06), C.frame); eng.position.set(0, 0.62, -1.45); car.add(eng);
// ESP hydraulic unit (drive colour: brake hydraulics) with pump motor
const hcu = part(new RoundedBoxGeometry(0.42, 0.28, 0.3, 2, 0.04), C.drive); hcu.position.set(0.55, 0.7, -1.7); car.add(hcu);
const pumpM = part(new THREE.CylinderGeometry(0.1, 0.1, 0.22, 16), C.drive); pumpM.rotation.z = Math.PI / 2; pumpM.position.set(0.82, 0.7, -1.7); car.add(pumpM);
// wheels: tyre (ink) + hub/disc (hub) + caliper (pawl)
const WP = [[-1, -1], [1, -1], [-1, 1], [1, 1]];   // FL, FR, RL, RR
const wheels = WP.map(([sx, sz]) => {
  const g = new THREE.Group(); g.position.set(sx * (WID / 2 - 0.02), 0.34, sz * LEN * 0.3); car.add(g);
  const spin = new THREE.Group(); g.add(spin);
  const tyre = part(new THREE.CylinderGeometry(0.34, 0.34, 0.26, 28), C.ink); tyre.rotation.z = Math.PI / 2; spin.add(tyre);
  for (let i = 0; i < 8; i++) {        // tread blocks so the spin reads
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.05, 0.08), toon(0x4A4E56)); const a = i / 8 * Math.PI * 2;
    b.position.set(0, Math.cos(a) * 0.345, Math.sin(a) * 0.345); b.rotation.x = a; spin.add(b);
  }
  const discG = new THREE.CylinderGeometry(0.24, 0.24, 0.04, 28);
  const disc = part(discG, C.hub); disc.rotation.z = Math.PI / 2; disc.position.x = -sx * 0.2; spin.add(disc);
  for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.12), toon(0x4E8576)); const a = i / 5 * Math.PI * 2;
    s.position.set(-sx * 0.2 + (sx < 0 ? 0.021 : -0.021), Math.cos(a) * 0.15, Math.sin(a) * 0.15); s.rotation.x = a; spin.add(s); }
  const cal = part(new RoundedBoxGeometry(0.12, 0.16, 0.24, 2, 0.03), C.pawl); cal.position.set(-sx * 0.2, 0.2, 0); g.add(cal);
  const piston = part(new THREE.CylinderGeometry(0.045, 0.045, 0.06, 12), C.pawl); piston.rotation.z = Math.PI / 2; piston.position.set(-sx * 0.27, 0.2, 0); g.add(piston);
  return { g, spin, cal, piston, sx, sz };
});
// brake lines (ink tubes) from the hydraulic unit to each caliper, plus the dye tube for front-left
const HCU = new THREE.Vector3(0.45, 0.62, -1.62);
function lineCurve(w) {
  const end = new THREE.Vector3(w.sx * (WID / 2 - 0.25), 0.55, w.sz * LEN * 0.3);
  const mid = new THREE.Vector3(w.sx * 0.55, 0.36, w.sz < 0 ? -1.2 : 0.2);
  const pts = w.sz < 0 ? [HCU, new THREE.Vector3(lerp(HCU.x, end.x, 0.5), 0.6, -1.5), end] : [HCU, new THREE.Vector3(0.62 * w.sx, 0.4, -1.2), mid, new THREE.Vector3(w.sx * 0.62, 0.38, 0.9), end];
  return new THREE.CatmullRomCurve3(pts);
}
const lines = wheels.map(w => { const c = lineCurve(w); const m = part(new THREE.TubeGeometry(c, 48, 0.022, 8), 0x7C818A); car.add(m); return c; });
const dyeMat = toon(C.drive); let dyeMesh = null;
function dye(u) {
  if (dyeMesh) { car.remove(dyeMesh); dyeMesh.traverse(o => o.geometry && o.geometry.dispose()); dyeMesh = null; }
  if (u <= 0.01) return;
  const c = lines[0], pts = []; for (let i = 0; i <= 40; i++) pts.push(c.getPoint(u * i / 40));
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.04, 10);
  dyeMesh = new THREE.Group(); dyeMesh.add(new THREE.Mesh(geo, dyeMat), new THREE.Mesh(geo, outline(C.drive))); car.add(dyeMesh);
}
// CG marker (ink/frame quartered disc)
const cg = new THREE.Group(); car.add(cg); cg.position.set(0, 0.36, 0.1);
for (let i = 0; i < 4; i++) {
  const q = new THREE.Mesh(new THREE.CircleGeometry(0.2, 16, i * Math.PI / 2, Math.PI / 2), new THREE.MeshBasicMaterial({ color: i % 2 ? C.ink : 0xFFFFFF, side: THREE.DoubleSide }));
  q.rotation.x = -Math.PI / 2; q.position.y = 0.06; cg.add(q);
}
// accent arrows: braking force at the FL contact patch, yaw moment arc round the CG
function arrowMesh(path, r = 0.06) {
  const g = new THREE.Group();
  const tube = new THREE.Mesh(new THREE.TubeGeometry(path, 60, r, 10), toon(C.accent)); g.add(tube, new THREE.Mesh(tube.geometry, outline(C.accent)));
  const end = path.getPoint(1), tan = path.getTangent(1);
  const head = new THREE.Mesh(new THREE.ConeGeometry(r * 3, r * 6, 16), toon(C.accent)); head.position.copy(end);
  head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan); const ho = new THREE.Mesh(head.geometry, outline(C.accent)); ho.position.copy(head.position); ho.quaternion.copy(head.quaternion); g.add(head, ho);
  return g;
}
const forceArrow = arrowMesh(new THREE.LineCurve3(new THREE.Vector3(-1.25, 0.1, -1.35), new THREE.Vector3(-1.25, 0.1, 0.15)), 0.07); car.add(forceArrow);
const arcPts = []; for (let i = 0; i <= 40; i++) { const a = lerp(-0.25, -2.3, i / 40) ; arcPts.push(new THREE.Vector3(Math.cos(a) * 1.55, 0.95, 0.1 + Math.sin(a) * 1.55)); }
const yawArrow = arrowMesh(new THREE.CatmullRomCurve3(arcPts), 0.07); car.add(yawArrow);
// canoe with a paddle dragging on its left side
const canoe = new THREE.Group(); scene.add(canoe);
{
  const hull = new THREE.Shape(); hull.moveTo(0, -1.6); hull.quadraticCurveTo(0.55, -0.6, 0.5, 0.4); hull.quadraticCurveTo(0.4, 1.3, 0, 1.6);
  hull.quadraticCurveTo(-0.4, 1.3, -0.5, 0.4); hull.quadraticCurveTo(-0.55, -0.6, 0, -1.6);
  const geo = new THREE.ExtrudeGeometry(hull, { depth: 0.3, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2 }); geo.rotateX(-Math.PI / 2);
  const h = part(geo, C.hub); canoe.add(h);
  const inner = new THREE.Mesh(new THREE.ShapeGeometry(hull), toon(C.frame)); inner.rotation.x = -Math.PI / 2; inner.position.y = 0.37; inner.scale.set(0.82, 0.88, 1); canoe.add(inner);
  const paddle = new THREE.Group(); canoe.add(paddle); paddle.position.set(-0.55, 0.5, 0.1);
  const shaft = part(new THREE.CylinderGeometry(0.035, 0.035, 1.6, 8), C.drive); shaft.rotation.z = 0.9; shaft.position.set(-0.2, 0.1, 0); paddle.add(shaft);
  const blade = part(new RoundedBoxGeometry(0.08, 0.55, 0.24, 2, 0.03), C.drive); blade.rotation.z = 0.9; blade.position.set(-0.75, -0.3, 0); paddle.add(blade);
  canoe.userData.paddle = paddle;
}
const ripples = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.34, 40), new THREE.MeshBasicMaterial({ color: C.ink, transparent: true })); r.rotation.x = -Math.PI / 2; scene.add(r); return r; });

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
window.renderFrame = t => {
  const tc = P.why;
  // section plane sinks: closed toy car -> open cutaway
  clip.constant = lerp(3, 0.8, seg(t, tc + 0.05, tc + 0.9)); upper.visible = clip.constant > 0.82; upper.traverse(o => { if (o.material && o.material.type === 'ShaderMaterial') o.visible = clip.constant > 2.95; });
  cap.visible = t > tc + 0.6;
  // yaw of the whole car about the CG: starts at the tilt-shift end pose (straight), turns left under the FL brake
  const yaw = -0.32 * seg(t, P.twists - 0.1, P.center + 0.2);
  car.rotation.y = -yaw; car.position.set(-0.1 * Math.sin(yaw), 0, 0);
  // wheels spin; FL slows when clamped
  const clampK = clamp((t - (P.braking + 0.55)) / 0.25);
  const rot = t * 9;
  wheels.forEach((w, i) => { w.spin.rotation.x = i === 0 ? -(rot - clampK * 0.8 * (t - P.braking - 0.55) * 9 * 0.9) : -rot; });
  wheels[0].piston.position.x = 0.27 - 0.03 * clampK;
  wheels[0].cal.userData.mat.color.setHex(clampK > 0.02 ? C.accent : C.pawl);
  // dye: brake fluid pushed from the hydraulic unit to the FL caliper only
  dye(seg(t, P.braking - 0.05, P.braking + 0.6));
  forceArrow.visible = t > P.braking + 0.6; forceArrow.scale.setScalar(clamp((t - P.braking - 0.6) / 0.25) || 0.001);
  cg.visible = t > P.twists; cg.scale.setScalar(clamp((t - P.twists) / 0.2) || 0.001);
  yawArrow.visible = t > P.twists + 0.15; yawArrow.scale.setScalar(clamp((t - P.twists - 0.15) / 0.3) || 0.001);
  // canoe slides in at "paddle", turns left the same way
  const kc = seg(t, P.paddle - 0.5, P.paddle + 0.2);
  canoe.visible = kc > 0.01; canoe.position.set(lerp(6, 0.9, kc), 0.0, 4.6); canoe.scale.setScalar(0.9);
  canoe.rotation.y = 0.5 * seg(t, P.paddle, P.canoe + 0.4);
  canoe.userData.paddle.rotation.x = 0.3 * Math.sin((t - P.paddle) * 3);
  ripples.forEach((r, i) => {
    const age = ((t - P.paddle - i * 0.45) % 1.35 + 1.35) % 1.35; const on = t > P.paddle + i * 0.45;
    r.visible = on && kc > 0.5; const p = new THREE.Vector3(-1.2, 0.02, 0.1).applyAxisAngle(new THREE.Vector3(0, 1, 0), canoe.rotation.y);
    r.position.set(canoe.position.x + p.x, 0.02, canoe.position.z + p.z); r.scale.setScalar(0.5 + age * 1.6); r.material.opacity = 1 - age / 1.35;
  });
  // camera: flat top-down (matches the tilt-shift end frame), then cranes to a 3/4 cutaway view, then pulls back for the canoe
  const u1 = seg(t, tc - 0.2, tc + 1.2), u2 = seg(t, P.paddle - 0.6, P.paddle + 0.4);
  const pch = lerp(90, 56, u1) + lerp(0, 12, u2), az = lerp(0, 24, u1) - lerp(0, 24, u2), d = lerp(80, 23, u1) + lerp(0, 16, u2);
  const tgt = new THREE.Vector3(lerp(0, 0.4, u2), 0.4, lerp(0, 2.9, u2));
  const pr = pch * Math.PI / 180, ar = az * Math.PI / 180;
  camera.position.set(tgt.x + d * Math.cos(pr) * Math.sin(ar), d * Math.sin(pr), tgt.z + d * Math.cos(pr) * Math.cos(ar));
  camera.up.set(-Math.sin(ar), 0, -Math.cos(ar)); camera.lookAt(tgt); camera.updateMatrixWorld();
  scene.updateMatrixWorld();
  renderer.render(scene, camera);
  g2.clearRect(0, 0, W, H); g2.drawImage(renderer.domElement, 0, 0);
  // labels
  const kl = clamp((t - tc - 1.0) / 0.3) * (1 - clamp((t - P.H + 0.5) / 0.3));
  const [hx, hy] = scr(hcu); tag('FIG. 20-3  BRAKE LINES + CALIPERS', 40, 50, kl * (1 - u2));
  if (kl * (1 - u2) > 0.01) { g2.save(); g2.globalAlpha = kl * (1 - u2); g2.strokeStyle = hex(C.ink); g2.lineWidth = 2; g2.beginPath(); g2.moveTo(80, 68); g2.lineTo(hx, hy); g2.stroke(); g2.restore(); }
  const [fx, fy] = scr(wheels[0].g);
  callout('STUCK CALIPER · FRONT LEFT', 490, 150, clamp((t - P.braking - 0.6) / 0.25) * (1 - u2), C.accent, 40, fx, fy);
  callout('YAW MOMENT', 490, 850, clamp((t - P.twists - 0.3) / 0.25) * kl * (1 - u2), C.accent, 64);
  callout('SAME TURN', 790, 560, clamp((t - P.paddle - 0.2) / 0.3) * kl, C.accent, 48);
  tag('CG', ...scr(cg, new THREE.Vector3(0.45, 0.1, 0)), clamp((t - P.twists) / 0.2) * kl, C.ink, 28);
  tag('DRAG ON ONE SIDE', 790, 625, clamp((t - P.paddle) / 0.3) * kl, C.ink, 26, 'center');
  tag('TOP CUTAWAY · NOT TO SCALE', 950, 910, kl * (1 - u2), 0x6E727A, 22, 'right');
  return out.toDataURL('image/jpeg', 0.93);
};
window.ready = true;
