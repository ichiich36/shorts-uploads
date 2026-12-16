// Cel-shaded half-section of a single-plate clutch for "How Cars Work - Part 18" (segments C-E):
// flywheel, friction disc, pressure plate, diaphragm spring, release bearing. Pedal down = gap, slow lift = slip, dump = stall.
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

// ---------------------------------------------------------------- half-section parts (axis = x, engine left, gearbox right, cut plane z = 0)
const HATCH = new Map();
const hatchMat = color => { if (!HATCH.has(color)) { const t = hatch(color); t.repeat.set(3, 3); HATCH.set(color, new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide })); } return HATCH.get(color); };
function halfRing(r0, r1, x0, x1, color, seg = 48) {
  const pts = [new THREE.Vector2(r0, x0), new THREE.Vector2(r1, x0), new THREE.Vector2(r1, x1), new THREE.Vector2(r0, x1), new THREE.Vector2(r0, x0)];
  const geo = new THREE.LatheGeometry(pts, seg, Math.PI / 2, Math.PI); geo.rotateZ(-Math.PI / 2); geo.computeVertexNormals();
  const g = part(geo, color, { side: THREE.DoubleSide });
  for (const sgn of [-1, 1]) {   // hatched cut faces in the z = 0 plane
    const q = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, r1 - r0), hatchMat(color));
    q.position.set((x0 + x1) / 2, sgn * (r0 + r1) / 2, 0.001); g.add(q);
  }
  return g;
}
const asm = new THREE.Group(); scene.add(asm);
const crank = halfRing(0.0, 0.55, -2.6, -1.8, C.ink); asm.add(crank);
const fly = halfRing(0.55, 2.6, -1.8, -1.35, C.frame); asm.add(fly);
const ringGear = halfRing(2.6, 2.75, -1.75, -1.45, C.ink); asm.add(ringGear);
const discG = new THREE.Group(); asm.add(discG);
discG.add(halfRing(1.35, 2.2, -1.33, -1.2, C.drive));            // friction lining (flywheel side)
discG.add(halfRing(0.45, 2.2, -1.2, -1.15, C.hub));              // carrier plate
discG.add(halfRing(1.35, 2.2, -1.15, -1.02, C.drive));           // lining (pressure plate side)
discG.add(halfRing(0.22, 0.5, -1.45, -0.85, C.hub));             // splined hub
const plateG = new THREE.Group(); asm.add(plateG);
plateG.add(halfRing(1.3, 2.25, -1.0, -0.68, C.pawl));             // pressure plate
const cover = new THREE.Group(); asm.add(cover);
cover.add(halfRing(2.38, 2.48, -1.35, -0.32, C.frame));
cover.add(halfRing(1.2, 2.48, -0.36, -0.26, C.frame));
const shaft = halfRing(0.0, 0.22, -1.6, 3.2, C.hub); asm.add(shaft);
const bearing = new THREE.Group(); asm.add(bearing);
bearing.add(halfRing(0.3, 0.72, -0.08, 0.18, C.ink)); bearing.add(halfRing(0.3, 0.46, 0.18, 0.9, C.frame));
const bearingMat = bearing.children[0].userData.mat;
// diaphragm spring fingers (rebuilt every frame between pivot ring and bearing)
const fingers = [];
for (let i = 0; i < 9; i++) { const f = part(new THREE.BoxGeometry(1, 0.07, 0.16), C.pawl); asm.add(f); fingers.push({ f, a: (i + 0.5) / 9 * Math.PI }); }
const pivotR = 2.05, xPiv = -0.42;
function setFingers(push) {     // push: bearing travel (0 = engaged). Lever: inner ends forward -> outer rim lifts back
  for (const { f, a } of fingers) {
    const yv = Math.cos(a), zv = -Math.sin(a);   // a in (0, pi): z <= 0 half
    const p0 = new THREE.Vector3(-0.6 - 0.1 * push, pivotR * 1.08 * yv, pivotR * 1.08 * zv);
    const p1 = new THREE.Vector3(-0.08 - push, 0.62 * yv, 0.62 * zv);
    const mid = p0.clone().add(p1).multiplyScalar(0.5); f.position.copy(mid);
    const d = p1.clone().sub(p0); f.scale.set(d.length(), 1, 1);
    f.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), d.normalize());
  }
}
// rotation markers (bolt heads riding round the visible half)
function markers(n, r, x, color, size = 0.14) {
  const arr = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), toon(color)); asm.add(m); arr.push(m); } return { arr, r, x };
}
const mFly = markers(7, 2.3, -1.34, C.ink), mDisc = markers(6, 1.75, -1.0, 0x8A6A1E, 0.12), mHub = markers(4, 0.4, -0.86, 0x2F5E52, 0.1);
const mPlate = markers(6, 1.9, -0.66, 0x4B57A0, 0.12);
function spinMarkers(M, ang, dx = 0) {
  const n = M.arr.length; M.arr.forEach((m, i) => {
    let u = ((ang / Math.PI + i / n) % 1 + 1) % 1; const a = u * Math.PI;
    m.position.set(M.x + dx, M.r * Math.cos(a), -M.r * Math.sin(a)); m.visible = u > 0.04 && u < 0.96;
  });
}
// clamp-force arrows (accent): spring pushes the plate toward the flywheel
function arrowMesh(path, r = 0.06) {
  const g = new THREE.Group();
  const tube = new THREE.Mesh(new THREE.TubeGeometry(path, 30, r, 10), toon(C.accent)); g.add(tube, new THREE.Mesh(tube.geometry, outline(C.accent)));
  const end = path.getPoint(1), tan = path.getTangent(1);
  const head = new THREE.Mesh(new THREE.ConeGeometry(r * 3, r * 6, 16), toon(C.accent)); head.position.copy(end);
  head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan); g.add(head);
  return g;
}
const clampArrows = [1.75, -1.75].map(y => { const a = arrowMesh(new THREE.LineCurve3(new THREE.Vector3(0.35, y, 0.3), new THREE.Vector3(-0.45, y, 0.3)), 0.07); asm.add(a); return a; });
const pushArrow = arrowMesh(new THREE.LineCurve3(new THREE.Vector3(1.9, 0.95, 0.3), new THREE.Vector3(0.95, 0.95, 0.3)), 0.07); asm.add(pushArrow);
// heat glow on the linings while slipping
const glowMat = new THREE.MeshBasicMaterial({ color: 0xFF5A2A, transparent: true, depthWrite: false });
const heat = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1.0), glowMat); heat.position.set(-1.18, 1.78, 0.02); asm.add(heat);
const heat2 = heat.clone(); heat2.position.y = -1.78; asm.add(heat2);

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
const scr = v => { const p = v.clone().applyMatrix4(asm.matrixWorld).project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- state over time
const pop = (t, t0, d = 0.25) => clamp((t - t0) / d);
function state(t) {
  // gap: 0 = clamped, 1 = pedal fully down
  let gap = seg(t, P.pedal, P.back + 0.2);
  gap = lerp(gap, 0, seg(t, P.slowly, P.bit2 + 0.2));
  gap = Math.max(gap, seg(t, P.E - 0.45, P.E - 0.1) * (1 - clamp((t - P.dump - 0.25) / 0.08)));
  // speeds in rpm
  let eng = 800, disc = 800;
  if (t > P.pedal) disc = lerp(800, 0, seg(t, P.back, P.free + 0.3));
  if (t > P.slowly) { const u = seg(t, P.slowly + 0.2, P.bit2 + 0.3); disc = lerp(0, 800, u); eng = 800 - 110 * Math.sin(Math.PI * u); }
  if (t > P.E - 0.45) { disc = 0; eng = 800; }
  if (t > P.dump + 0.25) { const u = seg(t, P.dump + 0.3, P.instant + 0.3); eng = lerp(800, 0, u); disc = 0; }
  const slip = t > P.slowly && t < P.bit2 + 0.4 ? Math.abs(eng - disc) / 800 * seg(t, P.slowly, P.slips) : 0;
  return { gap, eng, disc, slip };
}
// integrate angles so the markers move at the shown speed (slow-motion factor 0.02)
const angAt = (t, key) => { let a = 0; const dt = 1 / 30; for (let x = P.C - 0.6; x < t; x += dt) a += state(x)[key] / 60 * 2 * Math.PI * dt * 0.04; return a; };

// ---------------------------------------------------------------- frame
window.renderFrame = t => {
  const S = state(t);
  plateG.position.x = 0.14 * S.gap; discG.position.x = 0.06 * S.gap; bearing.position.x = -0.32 * S.gap; setFingers(0.32 * S.gap);
  bearingMat.color.setHex(S.gap > 0.05 ? C.accent : C.ink);
  const aE = angAt(t, 'eng'), aD = angAt(t, 'disc');
  spinMarkers(mFly, aE); spinMarkers(mPlate, aE, 0.14 * S.gap); spinMarkers(mDisc, aD, 0.06 * S.gap); spinMarkers(mHub, aD, 0.06 * S.gap);
  const kc = pop(t, P.clamps - 0.1, 0.3) * (1 - pop(t, P.pedal - 0.2, 0.3)) + pop(t, P.dump + 0.2, 0.2) * (1 - pop(t, P.F - 0.4, 0.3));
  clampArrows.forEach(a => { a.visible = kc > 0.02; a.scale.setScalar(Math.max(0.001, kc)); });
  const kp = pop(t, P.pedal - 0.1, 0.3) * (1 - pop(t, P.slowly, 0.4)) + pop(t, P.E - 0.45, 0.2) * (1 - pop(t, P.dump, 0.15));
  pushArrow.visible = kp > 0.02; pushArrow.scale.setScalar(Math.max(0.001, kp));
  glowMat.opacity = clamp(S.slip * 1.6); heat.visible = heat2.visible = S.slip > 0.02;
  // camera: 3/4 view onto the cut face, slow drift; push in a little for the dump
  const u = seg(t, P.C - 0.3, P.C + 1.2), ue = seg(t, P.E - 0.3, P.E + 0.6);
  const az = lerp(-10, 32, u) + 6 * Math.sin(t * 0.25), el = lerp(30, 18, u), d = lerp(19, 15.5, u) - 1.2 * ue;
  const tgt = V(-0.6, -0.1, 0); const ar = az * Math.PI / 180, er = el * Math.PI / 180;
  camera.position.set(tgt.x + d * Math.cos(er) * Math.sin(ar), tgt.y + d * Math.sin(er), tgt.z + d * Math.cos(er) * Math.cos(ar));
  camera.lookAt(tgt); camera.updateMatrixWorld(); scene.updateMatrixWorld();
  renderer.render(scene, camera);
  g2.clearRect(0, 0, W, H); g2.drawImage(renderer.domElement, 0, 0);
  // labels
  const kl = pop(t, P.C + 0.6, 0.3);
  tag('FIG. 18-2  CLUTCH · HALF SECTION', 40, 46, kl);
  tag('SLOW MOTION · NOT TO SCALE', 940, 905, kl, 0x6E727A, 22, 'right');
  tag('ENGINE', 0 + 40, 100, kl, 0x6E727A, 22); tag('GEARBOX', 940, 100, kl, 0x6E727A, 22, 'right');
  const lab = (txt, t0, x, y, v, col = C.ink) => { const k = pop(t, t0 - 0.1) * (1 - pop(t, P.D - 0.2, 0.3)); const [ax, ay] = scr(v); callout(txt, x, y, k, col, 34, ax, ay); };
  lab('DIAPHRAGM SPRING', P.spring, 700, 170, V(-0.35, 1.3, -0.4), C.pawl);
  lab('FRICTION DISC', P.disc, 230, 790, V(-1.1, -1.8, 0), 0xB08A2E);
  lab('FLYWHEEL', P.fly, 200, 170, V(-1.6, 2.2, 0), C.ink);
  lab('PRESSURE PLATE', P.plate, 720, 790, V(-0.84, -1.8, 0), C.pawl);
  callout('CLAMPED', 490, 120, pop(t, P.clamps, 0.25) * (1 - pop(t, P.spring + 0.0, 0.01) * 0) * (1 - pop(t, P.disc - 0.3, 0.3)), C.accent, 40);
  // live speeds (D, E)
  const kr = pop(t, P.D - 0.3, 0.3);
  if (kr > 0.01) {
    g2.save(); g2.globalAlpha = kr; g2.fillStyle = 'rgba(255,255,255,0.9)'; g2.strokeStyle = hex(C.ink); g2.lineWidth = 2; g2.beginPath(); g2.roundRect(30, 660, 430, 120, 10); g2.fill(); g2.stroke(); g2.restore();
    const f4 = v => String(Math.round(v)).padStart(4, '0');
    tag('ENGINE ' + f4(S.eng) + ' RPM', 50, 695, kr, S.eng < 500 ? C.accent : C.ink, 30);
    tag('DISC   ' + f4(S.disc) + ' RPM', 50, 745, kr, 0xB08A2E, 30);
  }
  callout('PEDAL DOWN · GAP', 680, 860, pop(t, P.back - 0.1) * (1 - pop(t, P.slowly, 0.3)), C.accent, 34);
  callout('SLIP = HEAT', 700, 860, pop(t, P.slips - 0.1) * (1 - pop(t, P.matching + 0.4, 0.3)), C.accent, 36);
  callout('SPEEDS MATCH', 700, 860, pop(t, P.bit2 - 0.2) * (1 - pop(t, P.E - 0.3, 0.2)), 0x2E8A6A, 36);
  callout('DUMPED: INSTANT CLAMP', 600, 860, pop(t, P.dump + 0.2) * (1 - pop(t, P.kg - 0.2, 0.2)), C.accent, 34);
  callout('1,300 KG FROM 0', 640, 860, pop(t, P.kg - 0.1) * (1 - pop(t, P.instant, 0.2)), C.accent, 36);
  callout('0 RPM · STALLED', 640, 860, pop(t, P.instant), C.accent, 40);
  return out.toDataURL('image/jpeg', 0.93);
};
window.ready = true;
