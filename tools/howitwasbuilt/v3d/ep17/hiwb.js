// Ep 17 "How the Pantheon Was Built" im 3D-Stil mit Tag-Nacht-Verlauf. Vorlage ep14 (Helfer show/hud/fixSize).
// Echte Maße: Rotunde innen 43,3 m (Höhe = Breite), Wand 6 m, Kuppel 6,4 m -> 1,2 m, Oculus 9,1 m, 16 Granitsäulen 11,9 m / 60 t.
import { THREE, W, H, rnd, reseed, clamp, ease, seg, lerp, V3, glow, textSprite, canvasTex,
  lam, std, basic, mesh, skyDome, stars, moon, nightLights, terrain, person, walkPose, torch, flicker,
  runtime, nightScene } from '../core.js';
import { dayNight } from '../daynight.js';

const timing = await (await fetch('timing.json')).json();
const script = await (await fetch('script.json')).json();
const DUR = timing.words[timing.words.length - 1].b + 1.3;
const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const wt = (s, w, n = 0) => { const ws = timing.words.filter(x => x.s === s && norm(x.w).startsWith(norm(w))); return (ws[n] || ws[0] || { a: timing.sents[s].a }).a; };
const S = timing.sents;
const Y = V3(0, 1, 0);
reseed(17);
function fixSize(sp, camPos, k) { const w = new THREE.Vector3(); sp.getWorldPosition(w); const d = w.distanceTo(camPos); const r = sp.userData.r || (sp.userData.r = sp.scale.x / sp.scale.y); sp.scale.set(d * k * r, d * k, 1); }
const label = (s, color = '#FFD34D') => textSprite(s, { size: 1, color });
const box = (w, h, d, mat, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z);
function show(sp, t, t0, t1, cp, k = 0.032) {
  const a = clamp((t - t0 + 0.03) / 0.08) * (1 - clamp((t - t1) / 0.25)); sp.visible = a > 0.01; sp.material.opacity = a;
  if (!sp.visible) return; fixSize(sp, cp, k); const p = 1 + 0.35 * (1 - clamp((t - t0) / 0.18)); sp.scale.multiplyScalar(p);
}
function hud(sp, cp, tgt, fov, x, y, D = 30) {
  const f = tgt.clone().sub(cp).normalize(), r = f.clone().cross(Y).normalize(), u = r.clone().cross(f);
  const th = Math.tan(fov * Math.PI / 360) * D;
  sp.position.copy(cp).addScaledVector(f, D).addScaledVector(r, x * th * W / H).addScaledVector(u, y * th);
}
function ropeBetween(r, a, b) { const d = b.clone().sub(a); r.position.copy(a.clone().add(b).multiplyScalar(0.5)); r.scale.set(1, d.length(), 1); r.quaternion.setFromUnitVectors(Y, d.normalize()); }
const dimBar = (L, mat, vertical = true) => { const g = new THREE.Group(); g.add(vertical ? box(0.3, L, 0.3, mat, 0, L / 2, 0) : box(L, 0.3, 0.3, mat, L / 2, 0, 0));
  for (const e of [0, L]) g.add(vertical ? box(2.2, 0.3, 0.3, mat, 0, e, 0) : box(0.3, 2.2, 0.3, mat, e, 0, 0)); return g; };
const YEL = basic(0xFFD34D);
const RI = 21.65, RO = 27.65, DRUM = 30, OC = 4.55, ROUT = 22.85;
const STUC = 0xB89A78, MARBLE = 0xD8D2C4, GRAN = 0x8E8C88, GRANP = 0xB08A80, LEAD = 0x8A8E96, BRICK = 0xA0583A;

// ================= the Pantheon (rotunda centre at origin, portico faces -z) =================
const inscr = canvasTex(1024, 64, (x, w, h) => { x.fillStyle = '#D8D2C4'; x.fillRect(0, 0, w, h); x.fillStyle = '#3A3630'; x.font = 'bold 44px "DejaVu Serif", serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('M·AGRIPPA·L·F·COS·TERTIVM·FECIT', w / 2, h / 2 + 2); });
function pantheon() {
  const g = new THREE.Group(); const sm = lam(STUC), mm = lam(MARBLE), lm = lam(LEAD), dk = lam(0x2A2622);
  const drum = new THREE.Group(); g.add(drum);
  drum.add(mesh(new THREE.CylinderGeometry(RO, RO, DRUM, 64, 1, true), lam(STUC, { side: THREE.DoubleSide }), 0, DRUM / 2, 0));
  drum.add(mesh(new THREE.CylinderGeometry(RI, RI, DRUM, 64, 1, true), lam(0xC8B89A, { side: THREE.BackSide }), 0, DRUM / 2, 0));
  const top = mesh(new THREE.RingGeometry(RI, RO, 64), lam(STUC, { side: THREE.DoubleSide }), 0, DRUM, 0); top.rotation.x = -Math.PI / 2; drum.add(top);
  for (const y of [12, 24]) drum.add(mesh(new THREE.CylinderGeometry(RO + 0.35, RO + 0.35, 0.7, 64, 1, true), lam(0xCDB896), 0, y, 0));
  const dome = new THREE.Group(); g.add(dome);
  for (let i = 0; i < 4; i++) dome.add(mesh(new THREE.CylinderGeometry(RO - 1.4 - i * 1.6, RO - 0.6 - i * 1.6, 1.4, 64), lm, 0, DRUM + 0.7 + i * 1.4, 0));
  const cap = mesh(new THREE.SphereGeometry(ROUT, 64, 24, 0, Math.PI * 2, Math.asin(OC / ROUT), Math.acos(12.2 / ROUT) - Math.asin(OC / ROUT)), lm, 0, RI, 0); dome.add(cap);
  const capIn = mesh(new THREE.SphereGeometry(RI, 64, 24, 0, Math.PI * 2, Math.asin(OC / RI), Math.PI / 2 - Math.asin(OC / RI)), lam(0xC8B89A, { side: THREE.BackSide }), 0, RI, 0); dome.add(capIn);
  dome.add(mesh(new THREE.CylinderGeometry(OC, OC, 1.3, 32, 1, true), lam(0x9A8E7A, { side: THREE.DoubleSide }), 0, 43.4, 0));
  // intermediate block + portico
  const por = new THREE.Group(); g.add(por);
  por.add(box(34, 31, 8, sm, 0, 15.5, -RO + 1));
  const cols = [];
  const col = (x, z, c) => { const k = new THREE.Group(); k.position.set(x, 0, z);
    k.add(mesh(new THREE.CylinderGeometry(0.95, 1.0, 0.6, 16), mm, 0, 0.3, 0)); const sh = mesh(new THREE.CylinderGeometry(0.66, 0.75, 11.9, 16), lam(c), 0, 6.55, 0); k.add(sh);
    k.add(mesh(new THREE.CylinderGeometry(1.05, 0.7, 1.6, 16), mm, 0, 13.3, 0)); k.add(box(2.2, 0.3, 2.2, mm, 0, 14.25, 0)); k.userData.sh = sh; por.add(k); cols.push(k); };
  for (let i = 0; i < 8; i++) col(-14.7 + i * 4.2, -48.2, GRAN);
  for (const z of [-43.2, -38.2]) for (const x of [-14.7, -10.5, 10.5, 14.7]) col(x, z, GRANP);
  por.add(box(34, 2.6, 15.5, mm, 0, 15.7, -41.2));
  const fr = mesh(new THREE.PlaneGeometry(26, 1.6), new THREE.MeshBasicMaterial({ map: inscr, toneMapped: true }), 0, 15.6, -48.96); fr.rotation.y = Math.PI; por.add(fr);
  const tri = new THREE.Shape(); tri.moveTo(-17.2, 0); tri.lineTo(17.2, 0); tri.lineTo(0, 7.2); tri.closePath();
  const ped = new THREE.ExtrudeGeometry(tri, { depth: 15.5, bevelEnabled: false }); ped.translate(0, 17, -48.95); por.add(new THREE.Mesh(ped, mm));
  const roof = new THREE.ExtrudeGeometry(tri, { depth: 15.6, bevelEnabled: false }); roof.scale(1.02, 1.06, 1); roof.translate(0, 17.05, -48.9); const rf = new THREE.Mesh(roof, lm); rf.position.y = 0.15; por.add(rf);
  por.add(box(2.2, 7, 0.3, dk, 0, 3.5, -34.2)); // bronze door
  g.userData = { drum, dome, por, cols };
  return g;
}
// Roman town around (warm windows go off by day)
function town(scene, n, rMin, rMax) {
  const hm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), lam(0xC8A880), n), rm = new THREE.InstancedMesh(new THREE.ConeGeometry(0.75, 1, 4), lam(0xA0503A), n);
  const d = new THREE.Object3D(); let k = 0;
  while (k < n) { const a = rnd() * 6.283, r = rMin + rnd() * (rMax - rMin); const x = Math.cos(a) * r, z = Math.sin(a) * r; if (z < -40 && Math.abs(x) < 30 && z > -110) continue;
    const w = 8 + rnd() * 8, h = 9 + rnd() * 10, dp = 8 + rnd() * 6, ry = rnd() < 0.5 ? 0 : Math.PI / 2;
    d.position.set(x, h / 2, z); d.rotation.set(0, ry, 0); d.scale.set(w, h, dp); d.updateMatrix(); hm.setMatrixAt(k, d.matrix);
    d.position.set(x, h + 1.5, z); d.rotation.set(0, Math.PI / 4 + ry, 0); d.scale.set(w * 0.95, 3, dp * 0.95); d.updateMatrix(); rm.setMatrixAt(k, d.matrix);
    hm.setColorAt(k, new THREE.Color(0xffffff).multiplyScalar(0.8 + rnd() * 0.3));
    if (rnd() < 0.5) { const g = glow(0xFFC070, 3 + rnd() * 2, 0.75); g.userData.win = true; g.position.set(x + (rnd() - 0.5) * w * 0.5, 2 + rnd() * (h - 3), z + (rnd() < 0.5 ? -1 : 1) * dp * 0.52); scene.add(g); }
    k++; }
  scene.add(hm); scene.add(rm);
}
function cypress(scene, n, place) { const im = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 6), lam(0x2E5A36), n); const d = new THREE.Object3D();
  for (let i = 0; i < n; i++) { const [x, z] = place(); const h = 9 + rnd() * 6; d.position.set(x, h / 2, z); d.scale.set(1.3 + rnd() * 0.5, h, 1.3 + rnd() * 0.5); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }
  scene.add(im); }

// ================= world: Rome =================
const world = nightScene(0.0012);
const moonDir = V3(0.45, 0.42, -0.78).normalize();
world.add(skyDome(3000)); const wStars = stars(2800), wMoon = moon(moonDir, 2600, 55); world.add(wStars); world.add(wMoon); nightLights(world, moonDir, 1.9);
world.add(terrain(2000, 120, (x, z) => Math.hypot(x, z) < 500 ? 0 : 6 * Math.sin(x * 0.006) * Math.cos(z * 0.005) * clamp((Math.hypot(x, z) - 500) / 300), 0x5A5A44, 0x66644C));
world.add(mesh(new THREE.CircleGeometry(80, 40).rotateX(-Math.PI / 2), lam(0x9C9484), 0, 0.05, -20));
const P = pantheon(); world.add(P);
town(world, 520, 62, 520); cypress(world, 60, () => { const a = rnd() * 6.283, r = 125 + rnd() * 300; return [Math.cos(a) * r, Math.sin(a) * r]; });
const oldT = new THREE.Group(); world.add(oldT); { const m = lam(0xC9BFA8); oldT.add(box(20, 13, 40, m, 0, 6.5, -20)); const tri = new THREE.Shape(); tri.moveTo(-10.5, 0); tri.lineTo(10.5, 0); tri.lineTo(0, 5); tri.closePath(); const r = new THREE.ExtrudeGeometry(tri, { depth: 41, bevelEnabled: false }); r.translate(0, 13, -40.5); oldT.add(new THREE.Mesh(r, lam(0xA0503A))); }
const visitor = person(0x3E5A7A, 0xC99A72); visitor.position.set(12.4, 0, -50.5); visitor.rotation.y = -Math.PI / 2; world.add(visitor);
const wT = []; for (const [x, z] of [[-18, -54], [18, -54], [-30, -40], [30, -40]]) { const t = torch(); t.position.set(x, 0, z); world.add(t); wT.push(t); }
const dimC = dimBar(11.9, YEL); dimC.position.set(16.3, 0.9, -50); world.add(dimC);
const WL = { m43: label('43 m DOME'), steel: label('NO STEEL', '#FFFFFF'), ad: label('AD ~120', '#FFFFFF'), had: label('EMPEROR HADRIAN'), old: label('OLDER TEMPLE', '#FFC9A0'),
  c16: label('16 COLUMNS'), gran: label('SOLID GRANITE', '#E0D0C8'), m12: label('12 m'), t60: label('60 TONNES') };
Object.values(WL).forEach(l => world.add(l));
const dnW = dayNight(world, { r: 3000, stars: wStars, moon: wMoon, sunDir: V3(0.55, 0.4, -0.65).normalize() });
function worldReset(t) {
  Object.values(WL).forEach(l => l.visible = false); oldT.visible = false; dimC.visible = false; visitor.visible = false;
  const u = P.userData; u.drum.scale.y = 1; u.por.scale.y = 1; u.dome.scale.y = 1; u.dome.visible = true; u.por.visible = true; P.visible = true; u.drum.visible = true;
  u.cols.forEach(c => c.userData.sh.material.emissive.setRGB(0, 0, 0)); wT.forEach((tc, i) => { tc.visible = true; flicker(t, tc, i); });
}
function envAt(t) { // night -> dawn -> day; the rain at the end goes to evening
  if (t < S[1].a - 0.2) { const u = clamp(t / S[1].a); return [lerp(0, 0.3, ease(clamp((u - 0.3) / 0.7))), clamp(u * 1.5)]; }
  if (t < S[2].a - 0.2) return [lerp(0.4, 0.55, clamp((t - S[1].a) / 2)), 0.85];
  if (t < S[3].a - 0.2) return [lerp(0.7, 0.95, clamp((t - S[2].a) / 5)), lerp(0.5, 0.1, clamp((t - S[2].a) / 5))];
  return [1, 0];
}
const envW = (t, ex) => { const [k, w] = envAt(t); return dnW.set(k, w, ex); };
const orbit = (a, r, h, c = V3(0, 0, 0)) => V3(c.x + Math.sin(a) * r, h, c.z - Math.cos(a) * r);
const scenes = [];

// 0 hook: night over Rome, the dome
scenes.push({ from: 0, scene: world, update: (t, lt, u) => {
  worldReset(t);
  const cp = orbit(lerp(-0.5, -0.25, ease(u)), lerp(150, 115, ease(u)), lerp(22, 30, ease(u))), tgt = V3(0, 24, -6);
  WL.m43.position.set(0, 52, 0); show(WL.m43, t, wt(0, 'forty'), 99, cp, 0.033);
  hud(WL.steel, cp, tgt, 50, 0, 0.45); show(WL.steel, t, wt(0, 'steel'), 99, cp, 0.03);
  return { pos: cp, tgt, fov: 50, exposure: envW(t, 1.45) };
} });
// 1 title: low push in to the portico and the inscription, dawn
scenes.push({ from: 1, scene: world, update: (t, lt, u) => {
  worldReset(t);
  const cp = V3(lerp(-14, -8, ease(u)), lerp(3, 4.5, ease(u)), lerp(-92, -78, ease(u)));
  return { pos: cp, tgt: V3(0, lerp(16, 19, u), -40), fov: 50, exposure: envW(t, 1.35) };
} });
// 2 AD 120, Hadrian rebuilds an older temple
scenes.push({ from: 2, scene: world, update: (t, lt, u) => {
  worldReset(t); const tr = wt(2, 'rebuilt'), to = wt(2, 'older');
  const tt = wt(2, 'temple') + 0.35; const k = seg(t, tt, S[2].b + 0.45); oldT.visible = k < 0.02; const pu = P.userData;
  pu.drum.scale.y = Math.max(0.001, clamp(k * 1.6)); pu.drum.visible = k > 0.02; pu.por.visible = k > 0.35; pu.por.scale.y = Math.max(0.001, clamp((k - 0.35) / 0.35)); pu.dome.visible = k > 0.75; pu.dome.scale.y = Math.max(0.001, clamp((k - 0.75) / 0.25));
  const cp = orbit(lerp(-0.6, -0.4, ease(u)), lerp(125, 105, ease(u)), lerp(55, 42, u)), tgt = V3(0, 10, -18);
  hud(WL.ad, cp, tgt, 50, 0, 0.5); show(WL.ad, t, wt(2, '120'), wt(2, 'emperor') - 0.05, cp, 0.03);
  hud(WL.had, cp, tgt, 50, 0, 0.5); show(WL.had, t, wt(2, 'emperor'), to - 0.05, cp, 0.03);
  WL.old.position.set(0, 25, -20); show(WL.old, t, to, tt, cp, 0.032); if (t < to) WL.old.visible = false;
  return { pos: cp, tgt, fov: 50, exposure: envW(t, 1.3) };
} });
// 3 sixteen granite columns, 12 m, 60 t
scenes.push({ from: 3, scene: world, update: (t, lt, u) => {
  worldReset(t); visitor.visible = true;
  const t16 = wt(3, 'sixteen'); P.userData.cols.forEach((c, i) => { const a = t16 - 0.1 + i * 0.07; const k = clamp((t - a) / 0.1) * (1 - clamp((t - a - 0.9) / 0.4)); c.userData.sh.material.emissive.setRGB(0.45 * k, 0.36 * k, 0.05 * k); });
  dimC.visible = t > wt(3, 'twelve') - 0.2;
  const cp = V3(lerp(22, 16, ease(u)), lerp(3.5, 5, ease(u)), lerp(-90, -82, ease(u))), tgt = V3(9, 8, -46);
  hud(WL.c16, cp, tgt, 50, 0, 0.5); show(WL.c16, t, t16, wt(3, 'granite') - 0.05, cp, 0.03);
  hud(WL.gran, cp, tgt, 50, 0, 0.5); show(WL.gran, t, wt(3, 'granite'), wt(3, 'twelve') - 0.05, cp, 0.03);
  hud(WL.m12, cp, tgt, 50, 0, 0.38); show(WL.m12, t, wt(3, 'twelve'), 99, cp, 0.033);
  hud(WL.t60, cp, tgt, 50, 0, 0.5); show(WL.t60, t, wt(3, 'sixty'), 99, cp, 0.033);
  return { pos: cp, tgt, fov: 50, exposure: envW(t, 1.3) };
} });

// ================= 4 Egypt: dragged to the Nile, shipped to Rome =================
const egy = nightScene(0.0018); egy.add(skyDome(1500)); const eStars = stars(1400), eMoon = moon(moonDir, 1300, 30); egy.add(eStars); egy.add(eMoon); nightLights(egy, moonDir, 1.9);
egy.add(terrain(1200, 100, (x, z) => z < 40 ? 2.5 * Math.sin(x * 0.03) * Math.cos(z * 0.04) + 1 : -2, 0xD2B27A, 0xDCBC84));
const nile = mesh(new THREE.PlaneGeometry(1200, 300), std(0x2E6A8E, { roughness: 0.3, metalness: 0.3 }), 0, -0.6, 200); nile.rotation.x = -Math.PI / 2; egy.add(nile);
const sled = new THREE.Group(); egy.add(sled);
sled.add(box(2.4, 0.3, 13, lam(0x7A5232), 0, 0.15, 0)); sled.add(mesh(new THREE.CylinderGeometry(0.75, 0.75, 11.9, 16).rotateX(Math.PI / 2), lam(GRAN), 0, 1.05, 0));
const pullers = [], ropes = [];
for (let i = 0; i < 12; i++) { const p = person([0xE6DCC4, 0xC9B48A][i % 2], 0x8A5A3C); const side = i % 2 ? 1 : -1; p.userData.off = V3(side * (1.6 + (i % 4 > 1 ? 0.8 : 0)), 0, 9 + Math.floor(i / 2) * 1.6); p.rotation.y = -Math.PI / 2; egy.add(p); pullers.push(p);
  p.userData.arms.forEach(a => a.rotation.z = 1.2); }
for (const s of [-1, 1]) { const r = mesh(new THREE.CylinderGeometry(0.04, 0.04, 1, 4), basic(0xC8A070)); egy.add(r); ropes.push([r, s]); }
const barge = new THREE.Group(); barge.position.set(30, -0.4, 140); egy.add(barge);
barge.add(box(8, 1.4, 26, lam(0x6A4A2A), 0, 0.3, 0)); barge.add(mesh(new THREE.CylinderGeometry(0.75, 0.75, 11.9, 16).rotateX(Math.PI / 2), lam(GRAN), 0, 1.8, -2));
barge.add(box(0.35, 14, 0.35, lam(0x5A3A22), 0, 8, 6)); const sail = mesh(new THREE.PlaneGeometry(9, 8), lam(0xE8DCC0, { side: THREE.DoubleSide }), 0, 10, 6.2); barge.add(sail);
for (let i = 0; i < 40; i++) { const pr = mesh(new THREE.ConeGeometry(0.4, 6 + rnd() * 3, 5), lam(0x4A7A3A), -200 + rnd() * 400, 3, 60 + rnd() * 30); egy.add(pr); const c = glow(0x6AA050, 3, 0); c.material.opacity = 0; }
const EL = { egypt: label('EGYPTIAN DESERT', '#FFFFFF'), nile: label('THE NILE', '#9FD8FF'), rome: label('BY SHIP TO ROME') }; Object.values(EL).forEach(l => egy.add(l));
const dnE = dayNight(egy, { r: 1500, stars: eStars, moon: eMoon, sunDir: V3(0.5, 0.5, 0.7).normalize() });
scenes.push({ from: 4, scene: egy, update: (t, lt, u) => {
  const v = 0.6; const z = -20 + lt * v; sled.position.set(0, 0.6, z);
  pullers.forEach((p, i) => { const o = p.userData.off; p.position.set(o.x, 0.6, z + o.z); p.rotation.y = -Math.PI / 2; walkPose(p, lt * 5 + i, 0.4); p.rotation.z = 0; });
  ropes.forEach(([r, s]) => ropeBetween(r, V3(s * 0.9, 1.2, z + 6.4), V3(s * 2.2, 1.3, z + 19)));
  const tn = wt(4, 'nile'), ts = wt(4, 'shipped');
  barge.position.z = 140 + lt * 1.5; barge.rotation.z = 0.02 * Math.sin(t * 1.3);
  const k = ease(seg(t, tn - 0.9, tn + 0.6));
  const cp = vlerp(V3(-14, 5.5, z - 6), V3(-40, 30, 80), k), tgt = vlerp(V3(0, 1.5, z + 6), V3(25, 2, 145), k);
  hud(EL.egypt, cp, tgt, 50, 0, 0.5); show(EL.egypt, t, wt(4, 'egyptian'), tn - 0.05, cp, 0.03);
  hud(EL.nile, cp, tgt, 50, 0, 0.35); show(EL.nile, t, tn, ts - 0.05, cp, 0.03);
  hud(EL.rome, cp, tgt, 50, 0, 0.5); show(EL.rome, t, ts, 99, cp, 0.03);
  return { pos: cp, tgt, fov: 50, exposure: dnE.set(1, 0, 1.2) };
} });
function vlerp(a, b, u) { return a.clone().lerp(b, u); }

// ================= 5 the round wall rises (building site in Rome) =================
const site = nightScene(0.0015); site.add(skyDome(1500)); const sStars = stars(1400), sMoon = moon(moonDir, 1300, 30); site.add(sStars); site.add(sMoon); nightLights(site, moonDir, 1.9);
site.add(mesh(new THREE.CircleGeometry(600, 40).rotateX(-Math.PI / 2), lam(0x8A8068), 0, 0, 0));
town(site, 300, 70, 450);
const wall = new THREE.Group(); site.add(wall); const brickM = lam(BRICK);
wall.add(mesh(new THREE.CylinderGeometry(RO, RO, 1, 64, 1, true), lam(BRICK, { side: THREE.DoubleSide }), 0, 0.5, 0));
wall.add(mesh(new THREE.CylinderGeometry(RI, RI, 1, 64, 1, true), lam(0x8E5034, { side: THREE.BackSide }), 0, 0.5, 0));
const wTop = mesh(new THREE.RingGeometry(RI, RO, 64), lam(0x9A9284, { side: THREE.DoubleSide }), 0, 1, 0); wTop.rotation.x = -Math.PI / 2; wall.add(wTop);
const scaf = new THREE.Group(); site.add(scaf); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; for (const r of [RO + 1.5, RO + 3.2]) scaf.add(box(0.3, 1, 0.3, lam(0x7A5232), Math.cos(a) * r, 0.5, Math.sin(a) * r)); }
const masons = []; for (let i = 0; i < 6; i++) { const p = person([0xE6DCC4, 0x8A3B2E, 0x3E5A7A][i % 3], 0xC99A72); site.add(p); masons.push(p); }
const dim6 = dimBar(6, YEL, false); site.add(dim6);
const SL = { m6: label('6 m THICK'), brick: label('BRICK + CONCRETE', '#FFC9A0') }; Object.values(SL).forEach(l => site.add(l));
const dnS = dayNight(site, { r: 1500, stars: sStars, moon: sMoon, sunDir: V3(0.55, 0.45, -0.6).normalize() });
scenes.push({ from: 5, scene: site, update: (t, lt, u) => {
  const h = lerp(3, 26, ease(clamp(lt / (S[5].b - S[5].a + 0.4)))); wall.scale.y = h; wTop.scale.set(1, 1, 1);
  scaf.children.forEach(c => { c.scale.y = h + 1.5; c.position.y = (h + 1.5) / 2; });
  masons.forEach((p, i) => { const a = -0.9 + i * 0.12; p.position.set(Math.sin(a) * (RI + 3), h, -Math.cos(a) * (RI + 3)); p.rotation.y = -a + Math.PI / 2; p.userData.arms[1].rotation.z = 0.6 + 0.6 * Math.sin(t * 4 + i); });
  dim6.position.set(0.0, h + 0.6, 0); dim6.rotation.y = -Math.PI / 2; dim6.position.z = -RO; dim6.visible = t > wt(5, 'six') - 0.2;
  const cp = V3(lerp(-46, -40, ease(u)), h + lerp(22, 16, ease(u)), lerp(-58, -50, ease(u))), tgt = V3(-4, h - 4, -18);
  SL.m6.position.set(-1.5, h + 3.4, -RO + 3); show(SL.m6, t, wt(5, 'six'), 99, cp, 0.033);
  hud(SL.brick, cp, tgt, 50, 0, 0.5); show(SL.brick, t, wt(5, 'brick'), 99, cp, 0.03);
  return { pos: cp, tgt, fov: 50, exposure: dnS.set(1, 0, 1.2) };
} });

// ================= section through the rotunda (scenes 6-9, 11) =================
const sec = new THREE.Scene(); sec.background = new THREE.Color(0x1C2638);
sec.add(new THREE.HemisphereLight(0x6A7FAC, 0x10141C, 1.6)); { const k = new THREE.DirectionalLight(0xFFF1DD, 2.2); k.position.set(-40, 60, -30); sec.add(k); const r = new THREE.DirectionalLight(0x9DB4E8, 1.2); r.position.set(30, 20, 40); sec.add(r); }
{ const g = new THREE.GridHelper(200, 100, 0x2E3E66, 0x1F2A44); sec.add(g); }
const sph = y => Math.sqrt(Math.max(0, ROUT * ROUT - (y - RI) ** 2));
const rIn = y => y < RI ? RI : y < RI + Math.sqrt(RI * RI - OC * OC) ? Math.sqrt(Math.max(0, RI * RI - (y - RI) ** 2)) : OC;
const rOut = y => y <= DRUM ? RO : Math.max(sph(y), RO - (y - DRUM) * 1.8);
const YTOP = RI + Math.sqrt(ROUT * ROUT - OC * OC);
const MATS = [[12, 0xE8DCC0, 'TRAVERTINE'], [24, 0xB8563A, 'TILES'], [35, 0xC9A45C, 'TUFF'], [99, 0xB4B8BC, 'PUMICE']];
const matOf = y => MATS.findIndex(m => y < m[0]);
const slices = [];
function slice(y0, y1) { const pts = []; const N = 6;
  for (let i = 0; i <= N; i++) { const y = lerp(y0, y1, i / N); pts.push([rIn(y), y]); }
  for (let i = N; i >= 0; i--) { const y = lerp(y0, y1, i / N); pts.push([rOut(y), y]); }
  const lp = pts.map(([r, y]) => new THREE.Vector2(r, y)); lp.push(lp[0].clone());
  const mi = matOf((y0 + y1) / 2); const m = lam(0xA8A49A, { side: THREE.DoubleSide }); m.userData = { mi };
  const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.LatheGeometry(lp, 32, 0, Math.PI), m));
  for (const s of [1, -1]) { const sh = new THREE.Shape(pts.map(([r, y]) => new THREE.Vector2(s * r, y))); const sg = new THREE.ShapeGeometry(sh); sg.rotateY(-Math.PI / 2); g.add(new THREE.Mesh(sg, m)); }
  g.userData = { y0, y1, m, mi }; sec.add(g); slices.push(g); }
for (let y = 0; y < RI - 0.01; y += 3.0925) slice(y, Math.min(RI, y + 3.0925));
for (let y = RI; y < YTOP - 0.01; y += 1.9) slice(y, Math.min(YTOP, y + 1.9));
// wooden centering under the dome
const cent = new THREE.Group(); sec.add(cent); const wm = lam(0x8A5A32);
for (let i = 0; i <= 8; i++) { const ph = i / 8 * Math.PI; const pts = []; for (let k = 0; k <= 20; k++) { const a = k / 20 * (Math.PI / 2 - 0.22); pts.push(V3(Math.sin(ph) * (RI - 0.5) * Math.cos(a), RI + (RI - 0.5) * Math.sin(a), Math.cos(ph) * (RI - 0.5) * Math.cos(a))); }
  cent.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.35, 5), wm));
  for (const f of [0.3, 0.6]) { const r = (RI - 0.5) * f; cent.add(box(0.4, RI - 0.5, 0.4, wm, Math.sin(ph) * r, RI / 2, Math.cos(ph) * r)); } }
for (const yy of [6, 12, 17]) { const a = Math.asin(yy / (RI - 0.5)); const r = (RI - 0.5) * Math.cos(a); const pts = []; for (let k = 0; k <= 16; k++) { const ph = k / 16 * Math.PI; pts.push(V3(Math.sin(ph) * r, RI + yy, Math.cos(ph) * r)); } cent.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.3, 5), wm)); }
const ball = mesh(new THREE.SphereGeometry(RI - 0.15, 48, 24), new THREE.MeshLambertMaterial({ color: 0x7FC8FF, transparent: true, opacity: 0.3, depthWrite: false, emissive: 0x1A3A5A }), 0, RI, 0); sec.add(ball);
const dimW = dimBar(2 * RI, YEL, false); dimW.position.set(-0.5, RI, -RI); dimW.rotation.y = -Math.PI / 2; sec.add(dimW);
const dimH = dimBar(2 * RI, YEL, true); dimH.position.set(-0.5, 0, 0); sec.add(dimH);
const dB = dimBar(6.4, basic(0xFF8A4A), false); dB.position.set(-0.6, RI + 1, -RI); dB.rotation.y = -Math.PI / 2; dB.scale.x = 6 / 6.4; sec.add(dB);
const dT = dimBar(1.2, basic(0xFF8A4A), true); dT.position.set(-0.6, YTOP - 1.25, -OC - 0.6); sec.add(dT);
const lightA = new THREE.Group(); sec.add(lightA); { const m = basic(0xFFD34D); lightA.add(box(0.8, 30, 0.8, m, 0, 15, 0)); lightA.add(mesh(new THREE.ConeGeometry(2, 4, 12), m, 0, 32, 0)); lightA.position.set(-0.5, 9, 0); lightA.scale.x = 0.8; }
const XL = { frame: label('WOODEN FRAME', '#FFC98A'), ring: label('RING BY RING', '#FFFFFF'), heavy: label('HEAVY', '#FFFFFF'), light: label('LIGHT'),
  m6: label('6 m', '#FF9A6A'), m12: label('1.2 m', '#FF9A6A'), w43: label('43.3 m WIDE'), h43: label('43.3 m HIGH') };
MATS.forEach(m => XL[m[2]] = label(m[2], '#' + new THREE.Color(m[1]).getHexString()));
Object.values(XL).forEach(l => sec.add(l));
function secReset() { Object.values(XL).forEach(l => l.visible = false); cent.visible = false; ball.visible = false; [dimW, dimH, dB, dT, lightA].forEach(o => o.visible = false); slices.forEach(s => { s.visible = true; s.scale.y = 1; s.userData.m.color.set(0xA8A49A); }); }
const secCam = (u, a0, a1, d0, d1, y0, y1, ty = 22) => { const cp = V3(-Math.cos(lerp(a0, a1, ease(u))) * lerp(d0, d1, ease(u)), lerp(y0, y1, ease(u)), -Math.sin(lerp(a0, a1, ease(u))) * lerp(d0, d1, ease(u))); return [cp, V3(0, ty, 0)]; };
// 6 wooden frame, dome poured ring by ring
scenes.push({ from: 6, scene: sec, update: (t, lt, u) => {
  secReset(); const tw = wt(6, 'wooden'), tp = wt(6, 'poured');
  const ck = seg(t, tw - 0.6, tw + 0.5); cent.visible = ck > 0.01; cent.scale.y = Math.max(0.01, ck);
  const dk = clamp((t - tp + 0.3) / (S[6].b + 0.4 - tp)); const dsl = slices.filter(s => s.userData.y0 >= RI - 0.01);
  dsl.forEach((s, i) => { const k = clamp(dk * dsl.length - i); s.visible = k > 0.01; });
  const [cp, tgt] = secCam(u, 0.35, 0.15, 112, 104, 30, 34, 22);
  XL.frame.position.set(-1, 30, 6); show(XL.frame, t, tw, tp - 0.05, cp, 0.03);
  hud(XL.ring, cp, tgt, 50, 0, 0.5); show(XL.ring, t, wt(6, 'ring'), 99, cp, 0.03);
  return { pos: cp, tgt, fov: 50, exposure: 1.3, bloom: 0.4 };
} });
// 7 the trick: lighter towards the top
scenes.push({ from: 7, scene: sec, update: (t, lt, u) => {
  secReset(); const tl = wt(7, 'lighter'); lightA.visible = t > tl - 0.4; lightA.scale.y = ease(seg(t, tl - 0.4, tl + 0.4)) + 0.001;
  slices.forEach(s => s.userData.m.color.set(0xA8A49A).lerp(new THREE.Color(0x6A6660), clamp(1 - s.userData.y0 / 44) * seg(t, tl - 0.3, tl + 0.5)));
  const [cp, tgt] = secCam(u, 0.15, 0.05, 104, 100, 30, 28, 22);
  XL.heavy.position.set(-0.5, 5, 0); show(XL.heavy, t, wt(7, 'trick'), 99, cp, 0.03);
  XL.light.position.set(-0.5, 38, 0); show(XL.light, t, tl, 99, cp, 0.03);
  return { pos: cp, tgt, fov: 50, exposure: 1.3, bloom: 0.4 };
} });
// 8 travertine, tiles, tuff, pumice
scenes.push({ from: 8, scene: sec, update: (t, lt, u) => {
  secReset(); const tm = [wt(8, 'travertine'), wt(8, 'tiles'), wt(8, 'tuff'), wt(8, 'pumice')];
  slices.forEach(s => { const mi = s.userData.mi; const k = seg(t, tm[mi] - 0.25, tm[mi] + 0.15); s.userData.m.color.set(0xA8A49A).lerp(new THREE.Color(MATS[mi][1]), k); });
  const [cp, tgt] = secCam(u, 0.05, -0.1, 100, 96, 28, 26, 22);
  const ly = [6, 18, 29.5, 38]; MATS.forEach((m, i) => { const l = XL[m[2]]; l.position.set(-0.5, ly[i], 0); show(l, t, tm[i], 99, cp, 0.028); });
  return { pos: cp, tgt, fov: 50, exposure: 1.3, bloom: 0.4 };
} });
// 9 thinner: 6 m at the base, 1.2 m at the top
scenes.push({ from: 9, scene: sec, update: (t, lt, u) => {
  secReset(); slices.forEach(s => s.userData.m.color.set(MATS[s.userData.mi][1]));
  const t6 = wt(9, 'six'), t1 = wt(9, 'one'); dB.visible = t > t6 - 0.2; dT.visible = t > t1 - 0.2;
  const k = ease(seg(t, t1 - 1.2, t1 + 0.2));
  const cp = vlerp(V3(-62, 30, -52), V3(-32, 46, -26), k), tgt = vlerp(V3(0, 25, -24), V3(0, 41, -8), k);
  XL.m6.position.set(-1, RI + 4, -RI - 3); show(XL.m6, t, t6, 99, cp, 0.03);
  XL.m12.position.set(-1, YTOP + 2.5, -OC - 1); show(XL.m12, t, t1, 99, cp, 0.03);
  return { pos: cp, tgt, fov: 50, exposure: 1.3, bloom: 0.4 };
} });

// ================= 10 + 12 inside: coffers, sunbeam, rain =================
const inside = new THREE.Scene(); inside.background = new THREE.Color(0x9CC2E6);
const iHemi = new THREE.HemisphereLight(0xCFE3F2, 0x7A7060, 1.6); inside.add(iHemi);
const sunIn = new THREE.DirectionalLight(0xFFF0D8, 1.6); sunIn.position.set(10, 60, 20); inside.add(sunIn);
const floorTex = canvasTex(512, 512, (x, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#B8A890' : '#8E3A30'; x.fillRect(i * 64, j * 64, 64, 64); x.fillStyle = '#6A6A70'; x.beginPath(); x.arc(i * 64 + 32, j * 64 + 32, 18, 0, 7); x.fill(); } });
floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(5, 5);
inside.add(mesh(new THREE.CircleGeometry(RI, 64).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: floorTex }), 0, 0, 0));
inside.add(mesh(new THREE.CylinderGeometry(RI, RI, RI, 64, 1, true), lam(0xC8B89A, { side: THREE.BackSide }), 0, RI / 2, 0));
for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + 0.2; const n = mesh(new THREE.BoxGeometry(5, 9, 1.6), lam(0x6A5A48), Math.sin(a) * (RI - 0.6), 4.5, Math.cos(a) * (RI - 0.6)); n.rotation.y = a; inside.add(n); }
inside.add(mesh(new THREE.CylinderGeometry(RI + 0.1, RI + 0.1, 1.0, 64, 1, true), lam(0xE0D4BC, { side: THREE.BackSide }), 0, 12.5, 0));
const vaultM = lam(0xCFC2A6, { side: THREE.BackSide });
inside.add(mesh(new THREE.SphereGeometry(RI, 64, 32, 0, Math.PI * 2, Math.asin(OC / RI), Math.PI / 2 - Math.asin(OC / RI)), vaultM, 0, RI, 0));
const coffers = []; const cofM = lam(0x8E826C);
for (let ring = 0; ring < 5; ring++) { const el = 0.12 + ring * 0.205, sz = 2.9 * Math.cos(el + 0.1); for (let i = 0; i < 28; i++) { const az = i / 28 * 6.283;
  const c = mesh(new THREE.BoxGeometry(sz, sz * 0.95, 0.5), cofM); const r = RI - 0.2; c.position.set(Math.sin(az) * Math.cos(el) * r, RI + Math.sin(el) * r, Math.cos(az) * Math.cos(el) * r);
  c.lookAt(0, RI, 0); inside.add(c); coffers.push(c); } }
const beam = mesh(new THREE.CylinderGeometry(OC, OC * 1.3, 48, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xFFF2D0, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), 0, 0, 0);
const beamG = new THREE.Group(); beamG.add(beam); beam.position.y = -24; beamG.position.set(0, 44, 0); beamG.rotation.z = 0.32; inside.add(beamG);
const spot = mesh(new THREE.CircleGeometry(5.5, 32), new THREE.MeshBasicMaterial({ color: 0xFFF2D0, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }), -RI + 0.25, 16, 0); spot.rotation.y = Math.PI / 2; spot.scale.set(1, 1.5, 1); inside.add(spot);
const drops = []; const dropM = new THREE.MeshBasicMaterial({ color: 0xBFD8F0, transparent: true, opacity: 0.6, depthWrite: false });
for (let i = 0; i < 220; i++) { const d = mesh(new THREE.BoxGeometry(0.03, 0.9, 0.03), dropM, 0, 0, 0); const a = rnd() * 6.283, r = Math.sqrt(rnd()) * OC * 0.95; d.userData = { x: Math.cos(a) * r, z: Math.sin(a) * r, o: rnd() }; inside.add(d); drops.push(d); }
const splash = []; for (let i = 0; i < 18; i++) { const s = mesh(new THREE.RingGeometry(0.1, 0.18, 16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xDDEEFF, transparent: true, depthWrite: false }), 0, 0.03, 0); const a = rnd() * 6.283, r = Math.sqrt(rnd()) * OC; s.userData = { x: Math.cos(a) * r, z: Math.sin(a) * r, o: rnd() }; inside.add(s); splash.push(s); }
const puddle = mesh(new THREE.CircleGeometry(OC + 0.8, 32).rotateX(-Math.PI / 2), std(0x3A4A5A, { roughness: 0.1, metalness: 0.6, transparent: true, opacity: 0 }), 0, 0.02, 0); inside.add(puddle);
const tourists = []; for (const [x, z, c] of [[-6, -9, 0x8A3B2E], [5, -11, 0x3E5A7A], [-10, 4, 0x5A6B3A], [9, 6, 0xC9B48A]]) { const p = person(c, 0xC99A72); p.position.set(x, 0, z); p.rotation.y = Math.atan2(-x, -z) + Math.PI / 2; inside.add(p); tourists.push(p); }
const IL = { cof: label('140 COFFERS'), wt: label('LESS WEIGHT', '#FFFFFF'), hole: label('9 m OCULUS'), rain: label('RAIN INSIDE', '#9FD8FF') }; Object.values(IL).forEach(l => inside.add(l));
scenes.push({ from: 10, scene: inside, update: (t, lt, u) => {
  Object.values(IL).forEach(l => l.visible = false); drops.forEach(d => d.visible = false); splash.forEach(s => s.visible = false); puddle.material.opacity = 0;
  beam.visible = spot.visible = true; inside.background.set(0x9CC2E6); iHemi.intensity = 1.6; sunIn.intensity = 1.6;
  const tc = wt(10, 'hundred'), tk = wt(10, 'coffers'); coffers.forEach((c, i) => { const k = seg(t, tc - 0.4 + (i % 28) * 0.03 + Math.floor(i / 28) * 0.12, tc + 0.1 + (i % 28) * 0.03 + Math.floor(i / 28) * 0.12); c.scale.z = 0.05 + 0.95 * k; c.position.setLength(c.position.length()); c.material = k > 0.5 ? cofM : cofM; c.visible = true; });
  const cp = V3(lerp(-4, 2, ease(u)), 1.7, lerp(-15, -12, ease(u))), tgt = V3(lerp(-2, 1, u), lerp(24, 33, ease(u)), lerp(4, 6, u));
  hud(IL.cof, cp, tgt, 55, 0, 0.45); show(IL.cof, t, tc, wt(10, 'weight') - 0.05, cp, 0.03);
  hud(IL.wt, cp, tgt, 55, 0, 0.45); show(IL.wt, t, wt(10, 'weight'), 99, cp, 0.03);
  return { pos: cp, tgt, fov: 55, exposure: 1.1, bloom: 0.5 };
} });
// 11 a perfect ball fits inside (section)
scenes.push({ from: 11, scene: sec, update: (t, lt, u) => {
  secReset(); slices.forEach(s => s.userData.m.color.set(0xB8B2A6));
  const tw = wt(11, 'wide'), tb = wt(11, 'ball'); dimH.visible = t > wt(11, 'high') - 0.2; dimW.visible = t > tw - 0.2;
  const bk = seg(t, tb - 0.4, tb + 0.5); ball.visible = bk > 0.01; ball.scale.setScalar(Math.max(0.01, bk)); ball.position.y = RI;
  const [cp, tgt] = secCam(u, 0.1, 0.0, 104, 100, 26, 24, 23);
  XL.h43.position.set(-1, 2 * RI - 4, 4); show(XL.h43, t, wt(11, 'high'), tb - 0.05, cp, 0.03);
  XL.w43.position.set(-1, RI - 3, -11); show(XL.w43, t, tw, tb - 0.05, cp, 0.03);
  return { pos: cp, tgt, fov: 50, exposure: 1.3, bloom: 0.4 };
} });
// 12 the oculus: when it rains in Rome, it rains in the Pantheon
scenes.push({ from: 12, scene: inside, update: (t, lt, u) => {
  Object.values(IL).forEach(l => l.visible = false); coffers.forEach(c => { c.scale.z = 1; });
  const tr = wt(12, 'rains'); const rk = seg(t, tr - 1.2, tr - 0.2);
  inside.background.set(0x9CC2E6).lerp(new THREE.Color(0x3A4656), rk); iHemi.intensity = lerp(1.6, 0.6, rk); sunIn.intensity = lerp(1.6, 0.15, rk);
  beam.visible = spot.visible = rk < 0.5; beam.material.opacity = 0.18 * (1 - rk * 2);
  drops.forEach(d => { d.visible = rk > 0.05; const k = (t * 1.4 + d.userData.o) % 1; d.position.set(d.userData.x, 44 - k * 44, d.userData.z); d.material.opacity = 0.6 * rk; });
  splash.forEach(s => { s.visible = rk > 0.3; const k = (t * 2 + s.userData.o) % 1; s.position.set(s.userData.x, 0.03, s.userData.z); s.scale.setScalar(1 + k * 5); s.material.opacity = 0.7 * (1 - k) * rk; });
  puddle.material.opacity = 0.7 * seg(t, tr - 0.5, tr + 2);
  const cp = V3(lerp(0, -3, ease(u)), lerp(1.7, 2.2, u), lerp(-16, -14, ease(u))), tgt = V3(0, lerp(30, 14, ease(seg(t, tr - 1.5, tr + 0.5))), lerp(0, -1, u));
  IL.hole.position.set(0, 39, 2); show(IL.hole, t, wt(12, 'hole'), tr - 1.0, cp, 0.03);
  hud(IL.rain, cp, tgt, 55, 0, 0.45); show(IL.rain, t, wt(12, 'pantheon'), 99, cp, 0.03);
  return { pos: cp, tgt, fov: 55, exposure: lerp(1.1, 1.35, rk), bloom: 0.5 };
} });

runtime(scenes, timing, script, { duration: DUR, exposure: 1.4 });
window.DUR = DUR;
