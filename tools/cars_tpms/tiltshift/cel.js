// Cel-shaded technical cutaway for "How Cars Work - Tire light in winter", segment C (video ~13.8 .. 19.9 s):
// wheel with the front half of the tire cut away: air inside, the TPMS sensor on the valve stem with its own battery, radio to the car.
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


// ---------------------------------------------------------------- geometry (metres): wheel, axis toward the camera, tire front half cut away
const TIRE = 0x2E3138, RIM = 0xB9C0C8, HUB = 0x8A929C, SENS = 0x2EC4B6, BATT = 0xE6B94E, AIR = 0x7FB7E8;
const cut = [new THREE.Plane(new THREE.Vector3(0, 0, -1), 0)];
const wheel = new THREE.Group(); wheel.rotation.x = Math.PI / 2; scene.add(wheel);   // local +y = toward camera, local -z = up
{
  const prof = [[0.205, -0.10], [0.24, -0.112], [0.30, -0.112], [0.325, -0.10], [0.332, -0.07], [0.332, 0.07], [0.325, 0.10], [0.30, 0.112], [0.24, 0.112], [0.205, 0.10]].map(([r, y]) => new THREE.Vector2(r, y));
  const geo = new THREE.LatheGeometry(prof, 96);
  const tm = toon(TIRE, { side: THREE.DoubleSide, clippingPlanes: cut });
  const tire = new THREE.Mesh(geo, tm); wheel.add(tire);
  const to = new THREE.Mesh(geo, outline(TIRE)); to.material = to.material.clone(); to.material.clippingPlanes = cut; wheel.add(to);
  // tread blocks on the outside (back half only, clipped)
  for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2; const b = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.15, 0.012), toon(0x24272C, { clippingPlanes: cut }));
    b.position.set(Math.cos(a) * 0.336, 0, Math.sin(a) * 0.336); b.rotation.y = -a; wheel.add(b); }
  // hatched cut edges of the tread and sidewall at z = 0 (world): rings in the wheel plane
  const ht = hatch(0x4A4F58); ht.repeat.set(20, 1);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.318, 0.334, 96), new THREE.MeshBasicMaterial({ map: ht, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.0005; wheel.add(ring);
  // rim barrel + front face with five spokes + hub
  const barrel = part(new THREE.CylinderGeometry(0.2, 0.2, 0.2, 64, 1, true), RIM, { side: THREE.DoubleSide }); wheel.add(barrel);
  const face = part(new THREE.CylinderGeometry(0.075, 0.075, 0.03, 40), HUB); face.position.y = 0.085; wheel.add(face);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3; const sp = part(new THREE.BoxGeometry(0.13, 0.022, 0.04), RIM);
    sp.position.set(Math.cos(a) * 0.135, 0.09, Math.sin(a) * 0.135); sp.rotation.y = -a; wheel.add(sp); }
  const lip = part(new THREE.TorusGeometry(0.2, 0.008, 10, 80), RIM); lip.rotation.x = Math.PI / 2; lip.position.y = 0.1; wheel.add(lip);
}
// TPMS sensor on the inside of the rim at the top (local -z), valve stem through the rim to the front
const sensor = new THREE.Group(); wheel.add(sensor);
const housing = part(new RoundedBoxGeometry(0.05, 0.03, 0.022, 3, 0.006), SENS, { transparent: true, opacity: 0.55 }); housing.position.set(0, 0.0, -0.215); sensor.add(housing);
const coin = part(new THREE.CylinderGeometry(0.011, 0.011, 0.004, 28), BATT); coin.rotation.x = Math.PI / 2; coin.position.set(-0.008, 0.0, -0.215); sensor.add(coin);
const chipM = part(new THREE.BoxGeometry(0.012, 0.012, 0.004), 0x24272C); chipM.rotation.x = Math.PI / 2; chipM.position.set(0.013, 0.0, -0.215); sensor.add(chipM);
const stem = part(new THREE.CylinderGeometry(0.0045, 0.0045, 0.14, 16), 0x9AA3AD); stem.position.set(0, 0.075, -0.2); sensor.add(stem);
const cap = part(new THREE.CylinderGeometry(0.0065, 0.0065, 0.014, 16), 0x24272C); cap.position.set(0, 0.148, -0.2); sensor.add(cap);
// air molecules in the cavity
const NA = 140, air = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0045, 8, 6), toon(AIR), NA); wheel.add(air);
const AM = []; { let sd = 5; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < NA; i++) AM.push([r(), r(), r(), r()]); }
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
  const tw_ = g2.measureText(text).width; g2.fillStyle = 'rgba(244,241,234,0.92)'; g2.fillRect(x - 10, y - size * 0.75, tw_ + 20, size * 1.5);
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
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);
  AM.forEach(([a, b, c, d], i) => {
    const ang = a * Math.PI * 2 + 0.05 * Math.sin(t * 3 + d * 9), r = 0.215 + b * 0.095 + 0.004 * Math.sin(t * 7 + c * 20), y = -0.09 + c * 0.085;
    m4.compose(new THREE.Vector3(Math.cos(ang) * r, y, Math.sin(ang) * r), q, one); air.setMatrixAt(i, m4);
  });
  air.instanceMatrix.needsUpdate = true;
  // camera: 3/4 view of the whole wheel -> close to the sensor on "sensor" -> back out a little on "radios"
  const u = seg(t, P.sensor - 0.6, P.sensor + 0.5), v = seg(t, P.radios - 0.5, P.radios + 0.5);
  const tgt = new THREE.Vector3(lerp(0, 0, u), lerp(0.02, 0.2, u), 0);
  const cam = new THREE.Vector3(lerp(0.6, 0.2, u), lerp(0.32, 0.34, u), lerp(1.25, 0.42, u));
  tgt.lerp(new THREE.Vector3(0.05, 0.12, 0), v); cam.lerp(new THREE.Vector3(0.32, 0.3, 0.78), v);
  camera.position.copy(cam); camera.up.set(0, 1, 0); camera.lookAt(tgt); camera.updateMatrixWorld();
  scene.updateMatrixWorld();
  renderer.render(scene, camera);
  g2.clearRect(0, 0, W, H); g2.drawImage(renderer.domElement, 0, 0);
  const sp = scr(housing), bp = scr(coin), vp = scr(cap);
  // radio waves from the sensor toward the car (top right)
  const kr = clamp((t - P.radios + 0.1) / 0.3);
  if (kr > 0.01) {
    g2.save(); g2.globalAlpha = kr; g2.strokeStyle = '#2EC4B6'; g2.lineWidth = 5;
    for (let i = 0; i < 4; i++) { const ph = ((t - P.radios) * 1.4 + i / 4) % 1; g2.globalAlpha = kr * (1 - ph);
      g2.beginPath(); g2.arc(sp[0], sp[1], 30 + ph * 260, -Math.PI * 0.45, -Math.PI * 0.05); g2.stroke(); }
    g2.restore();
  }
  // labels
  const kl = clamp((t - P.each) / 0.3);
  tag('FIG. 25-1  WHEEL, FRONT HALF OF THE TIRE CUT AWAY', 40, 872, kl);
  tag('DIRECT TPMS · NOT TO SCALE', 40, 908, kl, 0x6E727A, 22);
  callout('AIR INSIDE', 170, 640, kl * (1 - clamp((t - P.sensor + 0.3) / 0.3)), 0x3A86C8, 40);
  callout('TPMS SENSOR', 300, 170, clamp((t - P.sensor) / 0.3), 0x1E9E92, 42, sp[0], sp[1]);
  callout('VALVE STEM', 760, 760, clamp((t - P.valve) / 0.3) * (1 - clamp((t - P.radios + 0.3) / 0.3)), C.ink, 40, vp[0], vp[1]);
  callout('OWN BATTERY', 300, 700, clamp((t - P.battery) / 0.3) * (1 - clamp((t - P.radios + 0.3) / 0.3)), 0xB8860B, 40, bp[0], bp[1]);
  callout('RADIO → CAR', 760, 170, kr, 0x1E9E92, 44);
  const kp = clamp((t - P.pressure) / 0.3);
  callout('35 PSI', 760, 290, kp, C.accent, 56);
  return out.toDataURL('image/jpeg', 0.93);
};
window.ready = true;
