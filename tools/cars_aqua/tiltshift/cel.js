// Cel-shaded technical cutaway for "How Cars Work - Hydroplaning", segments F-G (video time ~34.3 .. 46 s):
// a front tyre cut open at the contact patch: the tread grooves pump the water out (8 mm), worn grooves (1.6 mm) fill up and the tyre floats.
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

// ---------------------------------------------------------------- road slab (frame, hatched cut face toward the camera)
const road = part(new THREE.BoxGeometry(3, 0.12, 6), C.frame); road.position.set(0, -0.06, 0.6); scene.add(road);
{ const t = hatch(C.frame); t.repeat.set(12, 0.5);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.12), new THREE.MeshBasicMaterial({ map: t })); f.position.set(0, -0.06, -2.401); f.rotation.y = Math.PI; scene.add(f); }
// water film on the road in front of the tyre (thickness drawn x3, like the tread)
const film = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1, 2.2), toon(0x8EC3EE, { transparent: true, opacity: 0.85 })); scene.add(film);
const bowGeo = (() => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(-1, 0); sh.quadraticCurveTo(-0.3, 0.2, 0, 1); sh.lineTo(0, 0);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false, curveSegments: 10 }); g.rotateY(Math.PI / 2); g.translate(-0.5, 0, 0); return g; })();
const bow = part(bowGeo, C.water); scene.add(bow);

// ---------------------------------------------------------------- tyre (lathe of the cross-section, front-bottom quarter cut away)
const R = 0.33, TW = 0.225, RIMR = 0.215, GX = [-0.072, -0.024, 0.024, 0.072], GW = 0.016, EXAG = 3;
function profile(d) {     // hollow tyre section (r, y), y along the axle; grooves d metres deep (already exaggerated)
  const IN = R - 0.032, SW = 0.012;
  const p = [[RIMR, -TW / 2], [R - 0.025, -TW / 2], [R, -TW / 2 + 0.02]];
  for (const g of GX) p.push([R, g - GW / 2], [R - d, g - GW / 2], [R - d, g + GW / 2], [R, g + GW / 2]);
  p.push([R, TW / 2 - 0.02], [R - 0.025, TW / 2], [RIMR, TW / 2], [RIMR, TW / 2 - SW], [IN, TW / 2 - SW], [IN, -TW / 2 + SW], [RIMR, -TW / 2 + SW], [RIMR, -TW / 2]);
  return p;
}
const tyre = new THREE.Group(); scene.add(tyre); tyre.rotation.z = Math.PI / 2;   // local Y = axle -> world -X
const capTex = hatch(0x4A4E56); capTex.repeat.set(14, 14);
const rubber = toon(C.ink), rubberOut = outline(0x6A707A, 2.2);
let tyreMeshes = [], lastD = -1;
function buildTyre(d) {
  if (Math.abs(d - lastD) < 1e-5) return; lastD = d;
  tyreMeshes.forEach(m => { tyre.remove(m); m.geometry.dispose(); }); tyreMeshes = [];
  const pts = profile(d).map(([r, y]) => new THREE.Vector2(r, y));
  const lg = new THREE.LatheGeometry(pts, 96, 1.5 * Math.PI, 1.5 * Math.PI);   // missing quarter: phi = pi .. 1.5 pi (front-bottom)
  tyreMeshes.push(new THREE.Mesh(lg, rubber), new THREE.Mesh(lg, rubberOut));
  const sh = new THREE.Shape(pts.map(v => new THREE.Vector2(v.x, v.y)));
  for (const phi of [1.5 * Math.PI, Math.PI]) {
    const cg = new THREE.ShapeGeometry(sh); const m = new THREE.Mesh(cg, new THREE.MeshBasicMaterial({ map: capTex, side: THREE.DoubleSide }));
    m.rotation.y = phi - Math.PI / 2; tyreMeshes.push(m);
  }
  tyreMeshes.forEach(m => tyre.add(m));
}
// wheel rim + hub (hub colour)
const rimG = part(new THREE.CylinderGeometry(RIMR, RIMR, TW * 0.92, 48, 1, true, 1.5 * Math.PI, 1.5 * Math.PI), C.hub); tyre.add(rimG);
const hubD = part(new THREE.CylinderGeometry(0.09, 0.09, TW * 0.6, 24), C.hub); tyre.add(hubD);
// water inside the four grooves at the contact section (z ~ 0), filled by fraction f
const grooveW = GX.map(() => { const m = part(new THREE.BoxGeometry(GW * 0.9, 1, 0.34), C.water); scene.add(m); return m; });
// water slab under the tread once the tyre floats
const under = part(new THREE.BoxGeometry(TW + 0.02, 1, 0.34), C.water); scene.add(under);
// droplets: pumped back through the grooves and shot out to the sides
const NDR = 160, drops = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.006, 1), toon(C.water), NDR); scene.add(drops);
const DR = Array.from({ length: NDR }, (_, i) => [i / NDR, (i * 0.618) % 1, i % 4, i % 2 ? 1 : -1]);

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
window.renderFrame = t => {
  const tc = P.inside;
  const depth = lerp(0.008, 0.0016, seg(t, P.mm16 - 0.2, P.mm16 + 0.6)) * EXAG;   // 8 mm new -> 1.6 mm legal minimum
  const gap = 0.018 * seg(t, P.floats - 0.3, P.floats + 0.4);                      // tyre lifted by the water (drawn large)
  buildTyre(depth);
  tyre.position.set(0, R + gap, 0);
  const wl = 0.009 + 0.004 * seg(t, P.fill - 0.3, P.floats);                          // water film 3 mm x3
  film.scale.set(1, wl, 1); film.position.set(0, wl / 2, -1.25);
  const bh = 0.01 + 0.014 * seg(t, P.legal, P.floats), bu = seg(t, P.fill, P.floats + 0.3);   // bow wave in front of the tread, slides under as it floats
  bow.scale.set(TW, bh, lerp(0.22, 0.3, bu)); bow.position.set(0, 0, lerp(-0.02, 0.06, bu) - Math.sqrt(Math.max(0, R * R - (R - bh) ** 2)) * 0.6);
  // groove fill: new tread clears it (half full, pumping), worn tread is full at once
  const fill = t < P.legal ? lerp(0, 0.5, seg(t, P.pumps - 0.3, P.pumps + 0.3)) : lerp(0.5, 1, seg(t, P.fill - 0.3, P.fill + 0.2));
  grooveW.forEach((m, i) => { const h = Math.max(0.0005, depth * fill); m.scale.y = h; m.position.set(-GX[i], gap + h / 2, 0.15); m.visible = fill > 0.01; });
  under.visible = gap > 0.0005; under.scale.y = Math.max(0.0005, gap + 0.001); under.position.set(0, (gap + 0.001) / 2, 0.15);
  // droplets
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);
  const kp = clamp((t - P.pumps + 0.2) / 0.4), ks = clamp((t - P.shoots + 0.3) / 0.4) * (1 - 0.8 * seg(t, P.fill, P.floats));
  DR.forEach(([ph, r2, gi, side], i) => {
    const a = (t * 1.4 + ph) % 1; let x = -GX[gi], y = gap + depth * fill * 0.6, z = -0.15 + 0.5 * a, s = kp;
    if (r2 < 0.5) {            // side jets: leave the shoulders sideways and up
      const b = (t * 1.1 + ph) % 1; x = side * (TW / 2 + 0.01 + 0.35 * b); y = gap + 0.004 + 0.12 * b - 0.25 * b * b; z = 0.02 + 0.08 * b * r2; s = ks * (1 - b * 0.5);
    }
    m4.compose(new THREE.Vector3(x, y, z), q, one.clone().multiplyScalar(Math.max(0.001, s))); drops.setMatrixAt(i, m4);
  });
  drops.instanceMatrix.needsUpdate = true;
  // camera: 3/4 view of the whole wheel -> low front view into the cut contact patch
  const u = seg(t, tc - 0.5, tc + 1.1), u2 = seg(t, P.fill - 0.4, P.floats);
  const tgt = new THREE.Vector3(0, lerp(0.25, 0.03, u), lerp(0, 0.05, u));
  const cam = new THREE.Vector3(lerp(-1.9, -0.32, u), lerp(1.7, 0.16, u) + 0.03 * u2, lerp(-1.6, -0.62, u) + 0.06 * u2);
  camera.position.copy(cam); camera.up.set(0, 1, 0); camera.lookAt(tgt); camera.updateMatrixWorld();
  scene.updateMatrixWorld();
  renderer.render(scene, camera);
  g2.clearRect(0, 0, W, H); g2.drawImage(renderer.domElement, 0, 0);
  // labels
  const kl = clamp((t - tc - 0.9) / 0.3);
  tag('FIG. 22-2  TREAD SECTION', 40, 872, kl);
  tag('WATER ×3 · TREAD DEPTH ×3 · NOT TO SCALE', 40, 908, kl, 0x6E727A, 22);
  const [gx0, gy0] = scr(tyre, new THREE.Vector3(R, GX[1], 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), 0));
  const p0 = scr(scene, new THREE.Vector3(-GX[1], gap + depth, 0)), p1 = scr(scene, new THREE.Vector3(-GX[1], gap, 0));
  const kg = clamp((t - P.grooves) / 0.3) * (1 - clamp((t - P.legal + 0.3) / 0.3));
  callout('4 GROOVES = PUMPS', 490, 150, kg, C.accent, 40, p0[0], p0[1]);
  const kd = clamp((t - P.mm8 + 0.1) / 0.25);
  const q0 = scr(scene, new THREE.Vector3(-GX[3] + 0.0, gap + depth, -0.001)), q1 = scr(scene, new THREE.Vector3(-GX[3], gap, -0.001));
  dim(q0[0] + 70, q0[1], q1[0] + 70, q1[1], '', kd);
  const mmTxt = t < P.mm16 + 0.2 ? '8 MM · NEW' : (t < P.mm16 + 0.6 ? '…' : '1.6 MM · LEGAL MIN');
  callout(mmTxt, 760, 330, kd, t < P.mm16 + 0.2 ? C.hub : C.accent, 40, q1[0] + 70, (q0[1] + q1[1]) / 2);
  const kj = clamp((t - P.shoots + 0.1) / 0.3) * (1 - clamp((t - P.fill) / 0.3));
  callout('WATER OUT →', 800, 620, kj, C.water, 38); callout('← WATER OUT', 190, 620, kj, C.water, 38);
  callout('GROOVES FULL', 490, 150, clamp((t - P.fill) / 0.25), C.accent, 44);
  callout('TIRE FLOATS', 490, 780, clamp((t - P.floats) / 0.25), C.accent, 64);
  return out.toDataURL('image/jpeg', 0.93);
};
window.ready = true;
