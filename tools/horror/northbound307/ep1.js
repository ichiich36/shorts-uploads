// Northbound 307, part 1. Own toon 3D: bright faceless figures with black outlines (like Ali's sample), POV camera, fast cuts.
// window.renderFrame(t) -> jpeg data URL. Shots follow timeline.json (voice line starts).
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const W = 1080, H = 1920;
const TL = await (await fetch('timeline.json')).json();
const T0 = i => TL[i].t0, T1 = i => TL[i].t1;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1); renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c1426);
const camera = new THREE.PerspectiveCamera(55, W / H, 0.02, 120); scene.add(camera);

// ---------------- helpers
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
const ease = u => { u = clamp(u); return u * u * (3 - 2 * u); }, seg = (t, a, b) => ease((t - a) / (b - a));
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const grad = (() => { const d = new Uint8Array([90, 170, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (color, o = {}) => new THREE.MeshToonMaterial({ color, gradientMap: grad, ...o });
const noOutline = m => { m.userData.outlineParameters = { visible: false }; return m; };
const HULL = {};
function hullMat(k) { if (HULL[k]) return HULL[k]; const m = new THREE.MeshBasicMaterial({ color: 0x15161c, side: THREE.BackSide });
  m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normal * ${k.toFixed(4)};`); }; m.customProgramCacheKey = () => 'hull' + k; return HULL[k] = m; }
let OUT = 0.009;
function add(geo, m, pos = [0, 0, 0], parent = scene, rot = [0, 0, 0], sc) { const x = new THREE.Mesh(geo, m); x.position.set(...pos); x.rotation.set(...rot); if (sc) x.scale.set(...sc); parent.add(x);
  if (m.isMeshToonMaterial && !m.userData.noHull) { const k = OUT / Math.max(1e-3, sc ? Math.min(...sc) : 1); x.add(new THREE.Mesh(geo, hullMat(Math.round(k * 2000) / 2000))); }
  return x; }
const G = (parent = scene, pos = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...pos); parent.add(g); return g; };
const box = (w, h, d, r = 0.03) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.2, h / 2.2, d / 2.2));
const cyl = (a, b, h, s = 28) => new THREE.CylinderGeometry(a, b, h, s);
const sph = (r, s = 32) => new THREE.SphereGeometry(r, s, Math.round(s * .75));
const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 8, 20);
function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function textTex(lines, w, h, bg, fg, px, font = 'bold', border) {
  return tex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); if (border) { g.strokeStyle = border; g.lineWidth = h * .06; g.strokeRect(g.lineWidth, g.lineWidth, w - 2 * g.lineWidth, h - 2 * g.lineWidth); }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => { const [s, p, c] = Array.isArray(l) ? l : [l, px, fg]; g.font = `${font} ${p}px Arial, Helvetica, sans-serif`; g.fillStyle = c; g.fillText(s, w / 2, h * (i + .5) / lines.length); }); });
}

// ---------------- lights
const hemi = new THREE.HemisphereLight(0xf4f0ff, 0x4a3a40, 1.5); scene.add(hemi);
const key = new THREE.DirectionalLight(0xfff0d8, 1.3); key.position.set(-2, 6, 3); scene.add(key, key.target);
const lampLights = [];
for (const z of [1.2, -2.0, -5.2, -8.2]) { const L = new THREE.PointLight(0xffe2b8, 4, 6, 1.4); L.position.set(0, 2.3, z); scene.add(L); lampLights.push(L); }

// ---------------- carriage: x across (-1.45..1.45), y up, z along (+3 .. -9.6); POV seat at x=-0.75, z=0 facing -z
const CW = 2.9, CH = 2.6, ZB = 3.2, ZF = -9.6;
const C = {
  wall: toon(0x7a4a2e), wallLo: toon(0x5c3522), cream: toon(0xe8dcc0), seat: toon(0x2f7a55), seatDk: toon(0x245e42), floor: toon(0x6b4630), rug: toon(0x8a2f2a),
  brass: toon(0xe0b24a), metal: toon(0xb8bcc4), dark: toon(0x2a2a30), red: toon(0xd8302e), glass: noOutline(new THREE.MeshBasicMaterial({ color: 0x0d1830 })),
};
add(new THREE.PlaneGeometry(CW, ZB - ZF), C.floor, [0, 0, (ZB + ZF) / 2], scene, [-Math.PI / 2, 0, 0]);
add(new THREE.PlaneGeometry(0.9, ZB - ZF), C.rug, [0, 0.005, (ZB + ZF) / 2], scene, [-Math.PI / 2, 0, 0]);
add(new THREE.PlaneGeometry(CW, ZB - ZF), C.cream, [0, CH, (ZB + ZF) / 2], scene, [Math.PI / 2, 0, 0]);
// ceiling lamps
const lampMeshes = [];
for (const z of [1.2, -2.0, -5.2, -8.2]) { add(cyl(0.16, 0.16, 0.04), C.brass, [0, CH - 0.02, z]); lampMeshes.push(add(sph(0.12), new THREE.MeshBasicMaterial({ color: 0xfff0c8 }), [0, CH - 0.1, z], scene, [0, 0, 0], [1, .6, 1])); }
// side walls with windows every 1.6 m; right wall has the door at z in [-0.75, 0.75]
const DOOR = { z0: -0.75, z1: 0.75 };
const winStrips = [];
for (const s of [-1, 1]) {
  const x = s * CW / 2;
  for (let k = 2; k >= -5; k--) {
    const zc = k * 1.6, z = zc + 0.8, isDoor = s === 1 && k === 0;
    if (isDoor) continue;
    add(box(0.1, 0.95, 1.6, .01), C.wallLo, [x, 0.475, zc]);
    add(box(0.1, 0.75, 1.6, .01), C.wall, [x, CH - 0.375, zc]);
    add(box(0.12, 0.9, 0.24, .02), C.wall, [x, 1.4, z]); if (k === -5) add(box(0.12, 0.9, 0.24, .02), C.wall, [x, 1.4, zc - 0.8]);
    add(box(0.16, 0.06, 1.6, .02), C.brass, [x - s * 0.04, 0.97, zc]);
    const g = add(new THREE.PlaneGeometry(1.36, 0.9), C.glass, [x + s * 0.03, 1.4, zc], scene, [0, -s * Math.PI / 2, 0]); winStrips.push(g);
    for (const k of [0, 1]) add(cyl(0.014, 0.014, 1.5, 10), C.brass, [x - s * (0.14 + k * 0.12), 2.08, zc], scene, [Math.PI / 2, 0, 0]);
  }
}
// door frame + sliding panels
add(box(0.14, 2.25, 0.12), C.wall, [CW / 2, 1.12, DOOR.z1 + 0.06]); add(box(0.14, 2.25, 0.12), C.wall, [CW / 2, 1.12, DOOR.z0 - 0.06]);
add(box(0.14, 0.4, 1.7), C.wall, [CW / 2, 2.45, 0]);
const doorL = add(box(0.06, 2.1, 0.75, .02), toon(0x8a5a36), [CW / 2 + 0.01, 1.08, 0.375]), doorR = add(box(0.06, 2.1, 0.75, .02), toon(0x8a5a36), [CW / 2 + 0.01, 1.08, -0.375]);
for (const d of [doorL, doorR]) add(new THREE.PlaneGeometry(0.4, 0.6), C.glass, [-0.035, 0.45, 0], d, [0, -Math.PI / 2, 0]);
const doorLamp = add(sph(0.05), new THREE.MeshBasicMaterial({ color: 0x551010 }), [CW / 2 - 0.08, 2.32, 0]);
// end walls
for (const [z, s] of [[ZF, 1], [ZB, -1]]) {
  add(box(CW, CH, 0.1, .01), C.wall, [0, CH / 2, z]);
  add(box(0.8, 2.1, 0.06, .02), toon(0x8a5a36), [0, 1.05, z + s * 0.06]);
  add(new THREE.PlaneGeometry(0.4, 0.5), C.glass, [0, 1.45, z + s * 0.1], scene, [0, s > 0 ? 0 : Math.PI, 0]);
}
// carriage sign + loudspeaker on the front end wall
add(new THREE.PlaneGeometry(0.5, 0.28), new THREE.MeshBasicMaterial({ map: textTex([['CARRIAGE', 40, '#2a1a10'], ['3', 120, '#9a1f1a']], 256, 160, '#e8d8a8', '#000', 40) }), [0.75, 2.3, ZF + 0.06]);
const pa = G(scene, [-0.7, 2.3, ZF + 0.08]);
add(box(0.55, 0.36, 0.12, .05), toon(0xece6da), [0, 0, 0], pa);
for (let i = 0; i < 5; i++) add(box(0.3, 0.025, 0.02, .01), C.red, [-0.06, 0.12 - i * 0.06, 0.065], pa);
const paLight = add(sph(0.035), new THREE.MeshBasicMaterial({ color: 0x661111 }), [0.19, 0.0, 0.065], pa);
const paGlow = new THREE.PointLight(0xff3030, 0, 2.5, 2); paGlow.position.set(-0.7, 2.2, ZF + 0.4); scene.add(paGlow);
// benches facing each other; pair centres every 3.2 m
const SEATS = [];
function bench(x, z, f) { // f=-1 faces -z (back toward +z)
  add(box(1.0, 0.14, 0.52, .06), C.seat, [x, 0.5, z]); add(box(1.0, 0.8, 0.14, .07), C.seat, [x, 0.95, z - f * 0.3]);
  add(box(1.04, 0.42, 0.56, .03), C.wallLo, [x, 0.21, z]); SEATS.push({ x, z, f });
}
for (let zc = 0; zc > ZF + 1; zc -= 3.2) for (const x of [-0.78, 0.78]) {
  if (x > 0 && zc === 0) continue;                // door side opposite you stays free
  bench(x, zc, -1); bench(x, zc - 1.45, 1);
}
bench(-0.78, 1.6, 1); // behind you (back to back)

// ---------------- outside: tunnel/night strips while moving, Hollow Vale platform when stopped
const outside = G(scene);
const platform = G(scene);
add(box(4, 0.4, 30, .02), toon(0x6c7380), [3.7, -0.35, -3], platform);
add(box(0.2, 0.06, 30, .01), toon(0xd8c040), [1.8, -0.13, -3], platform);
const post = toon(0x22252c);
add(cyl(0.05, 0.07, 3.2), post, [3.4, 1.4, -1.6], platform); add(box(0.3, 0.4, 0.3, .05), post, [3.4, 3.05, -1.6], platform);
add(sph(0.12), new THREE.MeshBasicMaterial({ color: 0xffd890 }), [3.4, 3.0, -1.6], platform);
const gas = new THREE.PointLight(0xffb060, 10, 10, 1.4); gas.position.set(3.2, 2.8, -1.6); platform.add(gas);
add(new THREE.PlaneGeometry(1.8, 0.42), new THREE.MeshBasicMaterial({ map: textTex([['HOLLOW VALE', 72, '#f2ead2']], 512, 120, '#1e3a2c', '#fff', 72, 'bold', '#d8c040') }), [4.6, 2.4, 0.4], platform, [0, -Math.PI / 2, 0]);
for (const z of [-0.5, 1.3]) add(cyl(0.035, 0.035, 2.4), post, [4.62, 1.1, z], platform);
const clockT = tex(256, 256, (g) => { g.fillStyle = '#f4efe2'; g.beginPath(); g.arc(128, 128, 122, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = '#111'; g.stroke(); g.fillStyle = '#111';
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.fillRect(128 + Math.sin(a) * 98 - 4, 128 - Math.cos(a) * 98 - 10, 8, 20); }
  const hd = (a, L, w) => { g.save(); g.translate(128, 128); g.rotate(a); g.fillRect(-w / 2, -L, w, L); g.restore(); }; hd((3 + 7 / 60) / 12 * 6.283, 58, 12); hd(7 / 60 * 6.283, 92, 8); });
add(new THREE.CircleGeometry(0.32, 40), new THREE.MeshBasicMaterial({ map: clockT }), [3.36, 2.35, -1.38], platform, [0, -Math.PI / 2, 0]);
const fogM = noOutline(new THREE.MeshBasicMaterial({ color: 0x9fb2cc, transparent: true, opacity: 0.16, depthWrite: false, map: tex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, '#fff'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }) }));
const fogCards = [];
for (let i = 0; i < 18; i++) { const m = add(new THREE.PlaneGeometry(4, 1.6), fogM, [2.6 + (i % 6) * 0.9, 0.2 + (i % 3) * 0.7, -6 + i * 0.8], platform, [0, -Math.PI / 2, 0]); fogCards.push(m); }
// moving posts outside (both sides) for the "train is moving" feeling
const posts = [];
for (let i = 0; i < 8; i++) for (const s of [-1, 1]) posts.push(add(box(0.25, 4, 0.25, .02), toon(0x1a2238), [s * 2.6, 1.4, 0], outside));

// ---------------- figures (faceless, rounded, outlined)
const SKIN = [0xf0c8a0, 0xc58c64, 0x8a5a3c, 0xe8b890];
function person(o) {
  const p = { root: G(scene) }, sc = o.scale || 1; p.root.scale.setScalar(sc);
  const coat = toon(o.coat), pants = toon(o.pants || 0x30343c), skin = toon(o.skin || SKIN[0]), shoes = toon(o.shoes || 0x1c1c22);
  p.hips = G(p.root, [0, 0.92, 0]);
  p.torso = G(p.hips, [0, 0, 0]);
  add(cap(0.2, 0.38), coat, [0, 0.33, 0], p.torso, [0, 0, 0], [1, 1, 0.78]);
  if (o.skirt) add(cyl(0.21, o.skirt, 0.55), coat, [0, -0.12, 0], p.torso);
  p.neck = G(p.torso, [0, 0.64, 0]);
  p.head = G(p.neck, [0, 0.16, 0]);
  add(sph(0.155), skin, [0, 0, 0], p.head, [0, 0, 0], [1, 1.12, 1]);
  if (o.hair) add(new THREE.SphereGeometry(0.163, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.55), toon(o.hair), [0, 0.02, -0.012], p.head, [-0.25, 0, 0], [1, 1.12, 1]);
  const limbs = [];
  for (const s of [-1, 1]) {
    const sh = G(p.torso, [s * 0.24, 0.52, 0]); add(cap(0.075, 0.24), coat, [0, -0.15, 0], sh);
    const el = G(sh, [0, -0.32, 0]); add(cap(0.068, 0.22), coat, [0, -0.13, 0], el);
    const hd = G(el, [0, -0.3, 0]); add(sph(0.075), o.gloves ? toon(o.gloves) : skin, [0, 0, 0], hd, [0, 0, 0], [1, 1.15, .85]);
    const hip = G(p.hips, [s * 0.11, -0.02, 0]); add(cap(0.09, 0.3), pants, [0, -0.2, 0], hip);
    const kn = G(hip, [0, -0.42, 0]); add(cap(0.082, 0.3), pants, [0, -0.2, 0], kn);
    add(box(0.15, 0.09, 0.26, .04), shoes, [0, -0.44, 0.05], kn);
    limbs.push({ sh, el, hd, hip, kn });
  }
  p.L = limbs[0]; p.R = limbs[1];
  p.pose = (q = {}) => {
    const d = { sit: 0, armL: [0.1, 0, 0.12], armR: [0.1, 0, -0.12], elL: 0.15, elR: 0.15, head: [0, 0, 0], lean: 0, walk: 0, yaw: 0 , ...q };
    p.root.rotation.y = d.yaw;
    const w = Math.sin(d.walk) * 0.5 * (d.walk ? 1 : 0);
    p.hips.position.y = 0.92 - d.sit * 0.42 + (d.walk ? Math.abs(Math.cos(d.walk)) * 0.03 : 0);
    p.torso.rotation.x = d.lean;
    for (const [s, l] of [[-1, p.L], [1, p.R]]) {
      l.hip.rotation.x = -d.sit * 1.5 + w * s; l.kn.rotation.x = d.sit * 1.5 + Math.max(0, -w * s) * 0.6;
    }
    p.L.sh.rotation.set(d.armL[0] - w * .6, d.armL[1], d.armL[2]); p.R.sh.rotation.set(d.armR[0] + w * .6, d.armR[1], d.armR[2]);
    p.L.el.rotation.x = -d.elL; p.R.el.rotation.x = -d.elR;
    p.head.rotation.set(...d.head);
  };
  p.pose(); return p;
}
// conductor: long grey coat, cap with brass badge, white moustache, black gloves, lantern in the right hand
const con = person({ coat: 0x5b616c, pants: 0x3a3f48, skin: SKIN[3], gloves: 0x18181c, skirt: 0.3, scale: 1.08 });
const cap1 = G(con.head, [0, 0.12, 0.0]);
add(cyl(0.17, 0.165, 0.11), toon(0x2c3240), [0, 0.03, 0], cap1); add(cyl(0.168, 0.168, 0.03), C.dark, [0, -0.02, 0], cap1);
add(cyl(0.14, 0.14, 0.015), C.dark, [0, -0.03, 0.12], cap1, [0.35, 0, 0], [1, 1, .7]); add(box(0.06, 0.04, 0.012, .01), C.brass, [0, 0.03, 0.168], cap1);
for (let i = 0; i < 4; i++) add(sph(0.022, 12), C.brass, [0, 0.12 + i * 0.12, 0.165], con.torso);
const lantern = G(con.R.hd, [0, -0.2, 0]);
add(cyl(0.08, 0.09, 0.035), C.brass, [0, -0.13, 0], lantern); add(cyl(0.06, 0.08, 0.05), C.brass, [0, 0.13, 0], lantern);
add(new THREE.TorusGeometry(0.05, 0.008, 8, 20), C.brass, [0, 0.19, 0], lantern);
add(cyl(0.065, 0.065, 0.22, 20), noOutline(new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: .85 })), [0, 0, 0], lantern);
add(sph(0.03), new THREE.MeshBasicMaterial({ color: 0xfff6d0 }), [0, 0, 0], lantern, [0, 0, 0], [1, 1.6, 1]);
const lanternLight = new THREE.PointLight(0xffa850, 1.4, 4, 1.6); lantern.add(lanternLight);
const punch = add(box(0.04, 0.12, 0.03, .01), C.metal, [0, -0.1, 0.03], con.L.hd);
// girl: yellow raincoat with hood, red boots, paper star
const girl = person({ coat: 0xffcf1e, pants: 0xffcf1e, skin: SKIN[0], hair: 0x3a2418, shoes: 0xd8302e, skirt: 0.27, scale: 0.66 });
add(new THREE.SphereGeometry(0.19, 32, 20, Math.PI * 0.75, Math.PI * 1.5), toon(0xffcf1e, { side: THREE.DoubleSide }), [0, 0.03, -0.02], girl.head, [0, 0, 0], [1, 1.1, 1]);
const starShape = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .035 : .085, a = i / 10 * Math.PI * 2; starShape[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); }
add(new THREE.ExtrudeGeometry(starShape, { depth: .015, bevelEnabled: false }), toon(0xf6f0dc), [0, -0.1, 0.04], girl.L.hd);
// passengers: faceless, heads down, hats
const PAS = [
  { seat: [0.78, -1.45], coat: 0x3d6db5, hair: 0x2a1a10, skin: SKIN[1], hat: 0x3a2c22 },
  { seat: [0.78, -3.2], coat: 0x4c8a5a, hair: 0x111111, skin: SKIN[2], hat: 0x222222 },
  { seat: [-0.78, -4.65], coat: 0xc86a2a, hair: 0x3a2418, skin: SKIN[3] },
  { seat: [0.78, -6.4], coat: 0x6a5a9a, hair: 0xb8b0a0, skin: SKIN[0], hat: 0x4a3a2a },
  { seat: [-0.78, -7.85], coat: 0x2a6a7a, hair: 0x2a1a10, skin: SKIN[1] },
].map(o => {
  const p = person({ coat: o.coat, hair: o.hair, skin: o.skin });
  if (o.hat) { add(cyl(0.15, 0.17, 0.14), toon(o.hat), [0, 0.15, 0], p.head); add(cyl(0.26, 0.26, 0.02), toon(o.hat), [0, 0.08, 0], p.head); }
  const sb = SEATS.find(s => Math.abs(s.x - o.seat[0]) < .01 && Math.abs(s.z - o.seat[1]) < .01);
  p.root.position.set(o.seat[0], 0.14, o.seat[1] + (sb ? sb.f * -0.05 : 0)); p.root.scale.setScalar(1.1); p.yaw = sb && sb.f > 0 ? 0 : Math.PI; return p;
});

// ---------------- POV hands (camera space): coat sleeves + mitten hands
const SL = toon(0x2c3a5a), SK = toon(SKIN[0]);
const hands = G(camera);
function povArm(side = 1) { const a = G(hands); const s = G(a); const dir = V(side * 0.14, -0.3, 0.16), L = dir.length();
  const sl = add(cap(0.042, L), SL, [0, 0, 0], s); sl.position.copy(dir.clone().multiplyScalar(0.5).add(V(0, 0, 0.02))); sl.quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().normalize()); const h = G(a, [0, 0, 0]);
  add(sph(0.055), SK, [0, 0, 0], h, [0, 0, 0], [1, .75, 1.25]); const th = add(cap(0.018, 0.04), SK, [0.045, 0.005, -0.02], h, [0.4, 0, -0.9]); return { a, s, h, th }; }
const armL = povArm(-1), armR = povArm(1);
armL.th.position.x = -0.045; armL.th.rotation.z = 0.9;
const watch = G(armL.a, [0, 0.0, 0]);
add(cyl(0.045, 0.045, 0.014, 32), C.metal, [0, 0, 0], watch, [0, 0, 0]);
const watchT = tex(256, 256, (g) => { g.fillStyle = '#fbf6e8'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.fillStyle = '#111'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.fillRect(128 + Math.sin(a) * 100 - 5, 128 - Math.cos(a) * 100 - 12, 10, 24); }
  g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.fillText('307', 128, 190);
  const hd = (a, L, w, c) => { g.fillStyle = c; g.save(); g.translate(128, 128); g.rotate(a); g.fillRect(-w / 2, -L, w, L); g.restore(); }; hd((3 + 7 / 60) / 12 * 6.283, 62, 14, '#111'); hd(7 / 60 * 6.283, 98, 9, '#111'); hd(0, 104, 4, '#d8302e'); });
add(new THREE.CircleGeometry(0.04, 32), new THREE.MeshBasicMaterial({ map: watchT }), [0, 0.0075, 0], watch, [-Math.PI / 2, 0, 0]);
const wFaceTex = () => add(new THREE.CircleGeometry(0.04, 32), new THREE.MeshBasicMaterial({ map: watchT }), [0, 0, 0.0075], wFace);
add(box(0.05, 0.01, 0.13, .004), toon(0x5a3a22), [0, -0.003, 0], watch);
const ticketT = tex(512, 256, (g, w, h) => { g.fillStyle = '#f0e4c4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#9a1f1a'; g.lineWidth = 10; g.strokeRect(16, 16, w - 32, h - 32);
  g.fillStyle = '#2a1a10'; g.textAlign = 'center'; g.font = 'bold 56px Arial'; g.fillText('NORTHBOUND 307', w / 2, 92); g.fillStyle = '#9a1f1a'; g.font = 'bold 76px Arial'; g.fillText('ONE WAY', w / 2, 180);
  g.fillStyle = '#2a1a10'; g.font = 'bold 22px Arial'; g.fillText('CARRIAGE 3   ·   03:07', w / 2, 226); });
const ticket = add(new THREE.PlaneGeometry(0.2, 0.1), new THREE.MeshBasicMaterial({ map: ticketT, side: THREE.DoubleSide }), [0, 0, 0], hands);
const hole = add(new THREE.CircleGeometry(0.008, 16), new THREE.MeshBasicMaterial({ color: 0x111111 }), [0.07, 0.03, 0.001], ticket);
const GL = toon(0x18181c), GREY = toon(0x5b616c);
function glove(withPunch) { const g = G(camera); add(cap(0.055, 0.3), GREY, [0.2, 0, 0], g, [0, 0, Math.PI / 2]); add(sph(0.06), GL, [0, 0, 0], g, [0, 0, 0], [1.1, .8, 1]);
  for (let i = 0; i < 4; i++) add(cap(0.016, 0.05), GL, [-0.06, 0.0, -0.03 + i * 0.02], g, [0, 0, Math.PI / 2 + 0.3]);
  if (withPunch) { add(box(0.035, 0.03, 0.11, .01), C.metal, [-0.07, -0.03, 0.0], g); add(box(0.035, 0.03, 0.11, .01), C.metal, [-0.07, -0.075, 0.0], g, [0.25, 0, 0]); }
  g.visible = false; return g; }
const gloveP = glove(true), gloveS = glove(false); gloveP.scale.setScalar(0.65); gloveS.scale.setScalar(0.75);
const wrist = G(camera); add(cap(0.04, 0.26), SK, [0.06, 0, 0], wrist, [0, 0, Math.PI / 2]); add(cap(0.052, 0.3), SL, [-0.28, -0.01, 0], wrist, [0, 0, Math.PI / 2]);
add(sph(0.05), SK, [0.25, 0, 0], wrist, [0, 0, 0], [1.2, .8, 1]);
add(box(0.06, 0.09, 0.012, .004), toon(0x5a3a22), [0.0, 0, 0.035], wrist); const wFace = G(wrist, [0, 0, 0.045]);
add(cyl(0.045, 0.045, 0.014, 32), C.metal, [0, 0, 0], wFace, [Math.PI / 2, 0, 0]);
wrist.visible = false; wFaceTex();
function setArm(arm, p, rot, show = true) { arm.a.visible = show; arm.a.position.set(...p); arm.a.rotation.set(0, 0, 0); arm.h.rotation.set(...rot); }
// hand poses in camera space (x right, y up, -z forward)
const POSE = {
  grip: { L: [[-0.16, -0.17, -0.42], [0.3, 0, 0.3]], R: [[0.16, -0.17, -0.42], [0.3, 0, -0.3]] },
  empty: { L: [[-0.1, -0.1, -0.4], [0.2, 0, 0.5]], R: [[0.1, -0.1, -0.4], [0.2, 0, -0.5]] },
  ticket: { L: [[-0.118, -0.09, -0.52], [0, 0, 0.3]], R: [[0.118, -0.09, -0.52], [0, 0, -0.3]] },
  reach: { L: [[-0.2, -0.22, -0.42], [0.3, 0, 0.3]], R: [[0.05, -0.08, -0.6], [-0.2, 0, -0.2]] },
  pocket: { L: [[-0.2, -0.22, -0.42], [0.3, 0, 0.3]], R: [[0.16, -0.2, -0.36], [0.6, 0, -0.4]] },
};
function handPose(a, b, u) {
  const P = (n, k) => { const A = POSE[a][n][k], B = POSE[b || a][n][k]; return A.map((v, i) => lerp(v, B[i], u)); };
  setArm(armL, P('L', 0), P('L', 1)); setArm(armR, P('R', 0), P('R', 1));
}

// ---------------- shots
// cam(pos, look, fov, roll) ; each shot = [t0, t1, fn(t, u)]
const sh = (a, b, f) => ({ a, b, f });
const lookAt = (p, l, fov = 55, roll = 0) => { camera.position.set(...p); camera.up.set(Math.sin(roll), Math.cos(roll), 0); camera.lookAt(...l); camera.fov = fov; camera.updateProjectionMatrix(); };
const POV = [-0.75, 1.2, 0.02];
const shake = (t, k) => [Math.sin(t * 53) * k, Math.sin(t * 41 + 1) * k, 0];
let state = {};
const SHOTS = [
  sh(0, 1.4, (t, u) => { lookAt(POV, [lerp(-0.3, -0.5, u), lerp(3.2, 1.6, ease(u)), -1.2], 60, lerp(0.5, 0.15, ease(u))); state.hands = ['grip']; state.blur = 1 - u; }),
  sh(1.4, T0(1) - 0.6, (t, u) => { lookAt(POV, [lerp(-0.6, 0.15, ease(u * 1.6)), 1.15, -4], 58, 0); state.hands = ['grip']; }),
  sh(T0(1) - 0.6, T0(1), (t, u) => { lookAt([0.05, 1.5, 1.8], [0, 1.2, -6], 50); state.hands = null; }),               // wide from the back: conductor walks in
  sh(T0(1), T1(1) + 0.1, (t, u) => { lookAt([-0.6, 1.1, 0.05], [0.05, lerp(1.5, 1.6, u), -1.15], lerp(50, 44, u)); state.hands = null; }), // low close-up, lantern up
  sh(T1(1) + 0.1, T0(3), (t, u) => { lookAt(POV, [-0.3, 1.15, -1.2], 58); state.hands = ['empty']; }),
  sh(T0(3), T1(3) + 0.2, (t, u) => { lookAt([-0.7, 1.2, 0.12], [0.05, 1.62, -1.15], 54); state.hands = null; }),           // conductor points
  sh(T1(3) + 0.2, T0(4) + 1.6, (t, u) => { lookAt(POV, [-0.5, lerp(0.7, 0.9, u), -0.9], 56); state.hands = ['pocket', 'ticket', seg(t, T1(3) + 0.5, T0(4) + 0.6)]; }),
  sh(T0(4) + 1.6, T1(4), (t, u) => { lookAt(POV, [-0.5, lerp(0.75, 0.85, u), -0.9], lerp(46, 42, u)); state.hands = ['ticket']; }),        // read the ticket
  sh(T0(5) - 0.4, T1(5) + 0.4, (t, u) => { lookAt(POV, [-0.5, 0.9, -0.9], 40); state.hands = ['ticket']; state.punch = clamp((t - T0(5) + 0.4) / 1.4); }),
  sh(T1(5) + 0.4, T0(6) + 0.2, (t, u) => { lookAt([0.0, 1.5, 1.5], [0, 1.2, -6], 50); state.hands = null; }),               // conductor walks off
  sh(T0(6) + 0.2, T1(6), (t, u) => { lookAt(POV, [-0.6, 0.9, -1.0], lerp(50, 38, ease(u))); state.hands = null; state.watch = 1; }),     // watch 3:07
  sh(T1(6), T0(7) + 1.2, (t, u) => { lookAt(POV, [-0.7, lerp(1.6, 2.25, ease(u)), ZF], lerp(50, 40, u)); state.hands = null; state.pa = 1; }),
  sh(T0(7) + 1.2, T0(7) + 3.6, (t, u) => { lookAt([-0.7, 2.1, ZF + 1.6], [-0.7, 2.28, ZF], lerp(40, 30, u)); state.hands = null; state.pa = 1; }),
  sh(T0(7) + 3.6, T1(7), (t, u) => { lookAt([0.4, 2.0, ZF + 2.2], [0.75, 2.3, ZF], lerp(34, 26, u)); state.hands = null; state.pa = 1; }),   // carriage 3 sign
  sh(T1(7), T1(8), (t, u) => { lookAt(POV, [lerp(-0.4, 0.2, ease(u)), 1.15, -4], 58); state.hands = ['grip']; state.turn = seg(t, T0(8) + 0.6, T0(8) + 1.4); }),  // heads turn to you
  sh(T1(8), T0(9), (t, u) => { lookAt(POV, [0.1, 1.15, -4], 58); state.hands = ['grip']; state.turn = 1; state.flicker = u; }),
  sh(T0(9), T1(9) + 0.6, (t, u) => { const k = Math.sin(clamp((t - T0(9)) / 2.4) * Math.PI * 2.5); lookAt(POV, [k * 1.2 - 0.3, 1.15, -4], 58); state.hands = ['grip']; state.empty = 1; }),
  sh(T1(9) + 0.6, T0(10), (t, u) => { lookAt([-0.4 + shake(t, .02)[0], 1.25 + shake(t, .02)[1], 0.05], [2.6, 1.0, lerp(3, 0, ease(u))], 50); state.hands = null; state.empty = 1; state.brake = u; }),
  sh(T0(10), T1(10), (t, u) => { lookAt([-0.55, 1.2, 0.05], [2.4, 0.95, 0.05], 48); state.hands = null; state.empty = 1; state.stopped = 1; state.doors = seg(t, T0(10) - 0.6, T0(10) + 0.2); }),
  sh(T1(10), T1(11), (t, u) => { lookAt([-0.2, 1.4, 0.05], [2.4, 0.95, 0.05], 46); state.hands = ['reach']; state.empty = 1; state.stopped = 1; state.doors = 1; }),
  sh(T1(11), T1(12), (t, u) => { lookAt([1.2, 1.0, 0.0], [2.4, lerp(0.75, 0.8, u), 0.05], lerp(40, 34, u)); state.hands = null; state.empty = 1; state.stopped = 1; state.doors = 1; state.cry = 1; }),
  sh(T1(12), T0(13) + 0.9, (t, u) => { lookAt(POV, [0.6, 1.0, -1.2], 56); state.hands = ['grip']; state.empty = 1; state.stopped = 1; state.doors = 1; state.shoulder = seg(t, T1(12), T1(12) + 0.4); }), // glove on your shoulder
  sh(T0(13) + 0.9, T1(13), (t, u) => { lookAt([-0.7, 1.15, -0.2], [-0.3, 1.8, 0.8], 50); state.hands = null; state.empty = 1; state.stopped = 1; state.doors = 1; }),
  sh(T1(13), T1(14), (t, u) => { lookAt([-0.1, 1.3, 0.5], [2.4, 0.9, 0.05], 50); state.hands = null; state.empty = 1; state.stopped = 1; state.doors = 1; state.pointAt = 1; state.shoulder = 1; }),
  sh(T1(14), T0(16), (t, u) => { lookAt([0.6, 2.0, 0.0], [1.4, 2.3, 0.0], 44); state.hands = null; state.empty = 1; state.stopped = 1; state.doors = 1 - 0.25 * seg(t, T0(15) + 0.4, T1(15) + 0.6); state.warn = t; state.shoulder = 1; }),
  sh(T0(16), 99, (t, u) => { lookAt([-0.6, 1.2, 0.06], [2.4, 0.95, -0.05], lerp(54, 46, seg(t, T0(16), T0(16) + 6))); state.hands = null; state.empty = 1; state.stopped = 1; state.doors = 0.75; state.freeze = 1; state.warn = t; state.shoulder = 1; }),
];

// ---------------- the world at time t
function world(t) {
  const s = state;
  const moving = !s.stopped, v = moving ? (s.brake ? lerp(14, 0, s.brake) : 14) : 0;
  outside.visible = moving; platform.visible = !!s.stopped || (s.brake || 0) > 0.55;
  platform.position.z = s.stopped ? 0 : lerp(14, 0, ease(((s.brake || 0) - .55) / .45));
  const off = (t * v) % 3;
  posts.forEach((p, i) => { p.position.z = 6 - (Math.floor(i / 2) * 3) + off - 14; });
  // conductor path
  const tw0 = T0(1) - 2.4, tw1 = T0(1) - 0.15;            // walks from the end door to you
  let cz = lerp(ZF + 0.5, -1.15, seg(t, tw0, tw1)), walk = t > tw0 && t < tw1 ? (t - tw0) * 7 : 0, yaw = 0;
  let cR = [-1.25, 0, -0.1], eR = 0.5, cL = [0.15, 0, 0.12], eL = 0.2, head = [0.35, 0, 0];
  if (t > T0(1) - 0.2 && t < T1(1) + 0.4) { cR = [-1.9, 0, -0.1]; eR = 0.3; }
  if (t > T0(3) - 0.1 && t < T1(3) + 0.4) { cL = [-1.2, 0.2, 0.35]; eL = 0.1; }
  if (t > T0(5) - 0.6 && t < T1(5) + 0.3) { cL = [-1.0, 0.5, 0.2]; eL = 0.6; }
  if (t > T1(5) + 0.3 && t < T0(13) - 0.5) { const u = seg(t, T1(5) + 0.4, T0(6) + 0.2); cz = lerp(-1.15, ZB - 0.6, u); walk = u > 0 && u < 1 ? t * 7 : 0; yaw = Math.PI; }
  if (t >= T0(13) - 0.5) { cz = 0.8; yaw = Math.PI * 1.0; cL = [-1.1, 0.6, -0.4]; eL = 0.3; head = [0.3, 0, 0]; }
  if (s.pointAt) { cR = [-1.5, 0, -0.9]; }
  con.root.position.set(t >= T0(13) - 0.5 ? -0.25 : 0.08, 0, cz); con.pose({ walk, yaw: t >= T0(13) - 0.5 ? Math.PI * 0.85 : yaw, armR: cR, elR: eR, armL: cL, elL: eL, head });
  con.root.visible = !(t > T0(6) + 0.3 && t < T0(13) - 0.6);
  punch.visible = t > T0(5) - 0.6 && t < T1(5) + 0.3;
  // passengers
  PAS.forEach((p, i) => {
    const turnTo = Math.atan2(POV[0] - p.root.position.x, POV[2] - p.root.position.z) - p.yaw;
    const tr = (s.turn || 0) * clamp(1.2 - i * 0.08);
    p.pose({ sit: 1, yaw: p.yaw, head: [lerp(0.45, 0.05, tr), lerp(0, Math.atan2(Math.sin(turnTo), Math.cos(turnTo)), tr), 0], armL: [-0.6, 0, 0.1], armR: [-0.6, 0, -0.1], elL: 0.9, elR: 0.9 });
    p.root.visible = !s.empty;
  });
  // girl on the platform at the door
  girl.root.visible = !!s.stopped;
  girl.root.position.set(2.15, -0.15, 0.05);
  const wave = Math.sin(t * 9) * 0.4;
  girl.pose({ yaw: -Math.PI / 2, armL: s.cry ? [-2.2, 0, 0.5] : [-0.8, 0, 0.2], elL: s.cry ? 1.6 : 0.6,
    armR: s.pointAt ? [-1.6, 0, -0.1] : [-2.6 + wave * 0.3, 0, -0.4], elR: s.pointAt ? 0.05 : 0.4, head: s.cry ? [0.35, 0, 0] : [-0.1, 0, 0] });
  // doors
  const d = s.doors || 0; doorL.position.z = 0.375 + d * 0.72; doorR.position.z = -0.375 - d * 0.72;
  doorLamp.material.color.set(s.warn && Math.floor(s.warn * 4) % 2 ? 0xff2a2a : 0x551010);
  // loudspeaker
  const on = s.pa ? 0.6 + 0.4 * Math.abs(Math.sin(t * 7)) : 0; paLight.material.color.setRGB(lerp(0.4, 1, on), 0.07, 0.07); paGlow.intensity = on * 4;
  // flicker
  let lamp = 1;
  if (s.flicker !== undefined && s.flicker > 0) lamp = [1, 0.05, 1, 0, 0.6, 0, 0, 1, 0.1, 0][Math.floor(s.flicker * 10) % 10];
  lampLights.forEach(L => L.intensity = 4 * lamp); hemi.intensity = 0.4 + 1.1 * lamp; key.intensity = 1.3 * lamp;
  lampMeshes.forEach(m => m.material.color.setScalar(lamp > 0.5 ? 1 : 0.25));
  // hands
  hands.visible = !!s.hands;
  if (s.hands) handPose(s.hands[0], s.hands[1], s.hands[2] || 0);
  ticket.visible = !!s.hands && (s.hands[0] === 'ticket' || (s.hands[1] === 'ticket' && s.hands[2] > 0.5));
  if (ticket.visible) { ticket.position.set(0, -0.075, -0.53); ticket.rotation.set(-0.25, 0, 0); }
  hole.visible = t > T0(5);
  if (s.punch !== undefined) { ticket.position.y += 0; }
  watch.visible = !!s.hands && s.hands[0] === 'watch';
  watch.position.set(0, 0.035, 0.05); watch.rotation.set(0, 0, 0);
  if (watch.visible) { setArm(armL, [-0.0, -0.105, -0.26], [0.9, 0.0, 0.0]); setArm(armR, [0, 0, 0], [0, 0, 0], false); }
  gloveP.visible = s.punch !== undefined;
  if (gloveP.visible) { const k = s.punch, c = k > 0.3 && k < 0.45 ? 1 : 0; gloveP.position.set(lerp(0.35, 0.07, ease(k * 3)), -0.04 - c * 0.012, -0.47); gloveP.rotation.set(0, 0, 0.2); }
  gloveS.visible = !!s.shoulder;
  if (gloveS.visible) { gloveS.position.set(lerp(-0.3, -0.06, s.shoulder), -0.13, -0.32); gloveS.rotation.set(0, Math.PI, -0.6); }
  wrist.visible = !!s.watch; if (wrist.visible) { wrist.position.set(-0.02, -0.03, -0.3); wrist.rotation.set(0.35, 0, -0.15); }
  if (s.front) { con.root.position.set(0.5, 0, -1.2); con.pose({ yaw: Math.PI + 0.6, armR: [-0.5, 0, -0.1], elR: 0.6, head: [0.2, 0, 0] }); con.root.visible = true; }
}

function frame(t) {
  state = {};
  const s = SHOTS.find(x => t >= x.a && t < x.b) || SHOTS[SHOTS.length - 1];
  s.f(t, clamp((t - s.a) / (s.b - s.a)));
  world(t);
  renderer.render(scene, camera);
  return state;
}
window.renderFrame = t => { const st = frame(t); return { img: renderer.domElement.toDataURL('image/jpeg', 0.9), blur: st.blur || 0, freeze: st.freeze || 0 }; };
window.ready = true;
