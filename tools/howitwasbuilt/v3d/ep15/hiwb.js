// How It Was Built 15: The Moai of Easter Island (3D, Tag-Nacht-Verlauf). Vorlage ep16. Built 16.12. for the handover.
import { THREE, rnd, reseed, clamp, ease, seg, lerp, V3, glow, textSprite,
  lam, basic, mesh, skyDome, stars, moon, nightLights, terrain, person, walkPose, torch, flicker,
  runtime, nightScene } from '../core.js';
import { dayNight } from '../daynight.js';

const timing = await (await fetch('timing.json')).json();
const script = await (await fetch('script.json')).json();
const DUR = timing.words[timing.words.length - 1].b + 1.3;
const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const wt = (s, w, n = 0) => { const ws = timing.words.filter(x => x.s === s && norm(x.w).startsWith(norm(w))); return (ws[n] || ws[0] || { a: timing.sents[s].a }).a; };
const S = timing.sents;
reseed(15);
function fixSize(sp, camPos, k) { const w = new THREE.Vector3(); sp.getWorldPosition(w); const d = w.distanceTo(camPos); const r = sp.userData.r || (sp.userData.r = sp.scale.x / sp.scale.y); sp.scale.set(d * k * r, d * k, 1); }
const fade = (sp, a) => { sp.visible = a > 0.01; sp.material.opacity = a; };
const label = (s, color = '#FFD34D') => textSprite(s, { size: 1, color });
const box = (w, h, d, mat, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z);
const TUFF = lam(0x7A7262), TUFF_D = lam(0x5E584C), RED = lam(0xA0442E), GRASS = 0x3F6A3A;

// ================= moai (metres; h = full height, origin at the base, faces +z) =================
function moai(h = 4, hat = false) {
  const g = new THREE.Group();
  g.add(box(0.46 * h, 0.5 * h, 0.3 * h, TUFF, 0, 0.25 * h, 0));                              // torso
  g.add(box(0.4 * h, 0.48 * h, 0.34 * h, TUFF, 0, 0.74 * h, 0.01 * h));                       // head
  g.add(box(0.42 * h, 0.07 * h, 0.1 * h, TUFF_D, 0, 0.82 * h, 0.17 * h));                     // heavy brow
  const nose = mesh(new THREE.ConeGeometry(0.06 * h, 0.22 * h, 4), TUFF_D, 0, 0.7 * h, 0.2 * h); nose.rotation.x = 0.25; g.add(nose);
  g.add(box(0.26 * h, 0.03 * h, 0.04 * h, TUFF_D, 0, 0.56 * h, 0.18 * h));                    // pursed lips
  for (const s of [-1, 1]) g.add(box(0.04 * h, 0.3 * h, 0.08 * h, TUFF_D, s * 0.215 * h, 0.72 * h, 0.02 * h)); // long ears
  for (const s of [-1, 1]) g.add(box(0.05 * h, 0.32 * h, 0.06 * h, TUFF_D, s * 0.2 * h, 0.27 * h, 0.15 * h)); // arms
  if (hat) { const p = mesh(new THREE.CylinderGeometry(0.2 * h, 0.22 * h, 0.16 * h, 12), RED, 0, 1.06 * h, 0); g.add(p); g.userData.hat = p; }
  return g;
}
function rope(color = 0xC9A86A) { const geo = new THREE.BufferGeometry().setFromPoints([V3(), V3()]); return new THREE.Line(geo, new THREE.LineBasicMaterial({ color })); }
function setRope(r, a, b) { const p = r.geometry.attributes.position; p.setXYZ(0, a.x, a.y, a.z); p.setXYZ(1, b.x, b.y, b.z); p.needsUpdate = true; }

// ================= world: island =================
const world = nightScene(0.0009);
const moonDir = V3(-0.5, 0.45, -0.7).normalize();
world.add(skyDome(3000)); const wStars = stars(2800), wMoon = moon(moonDir, 2600, 55); world.add(wStars); world.add(wMoon); nightLights(world, moonDir, 1.9);
// volcano Rano Raraku at (-300, 0, -200); terrain rises toward it, coast (sea) for x > 420
const VX = -300, VZ = -200;
const hfn = (x, z) => { const d = Math.hypot(x - VX, z - VZ); const cone = 150 * Math.max(0, 1 - d / 260) ** 1.4; const rim = d < 70 ? -60 * (1 - d / 70) ** 2 : 0; return cone + rim + 2 * Math.sin(x * 0.02) * Math.cos(z * 0.03) - (x > 430 ? 12 : 0); };
world.add(terrain(2400, 160, hfn, 0x355A32, GRASS));
const sea = mesh(new THREE.PlaneGeometry(3000, 3000), lam(0x1E3550), 1950, -4, 0); sea.rotation.x = -Math.PI / 2; world.add(sea);
// quarry on the outer slope: moai lie in the rock, head uphill, face to the sky (world coords on the terrain)
const QP = V3(-170, 0, -110); QP.y = hfn(QP.x, QP.z);
const DOWN = V3(QP.x - VX, 0, QP.z - VZ).normalize(), ACROSS = V3(-DOWN.z, 0, DOWN.x);
function slopeBasis(x, z) { const e = 2, dy = (hfn(x + DOWN.x * e, z + DOWN.z * e) - hfn(x - DOWN.x * e, z - DOWN.z * e)) / (2 * e);
  const up = V3(-DOWN.x, -dy, -DOWN.z).normalize(); const nrm = new THREE.Vector3().crossVectors(ACROSS, up).normalize(); if (nrm.y < 0) nrm.negate();
  const xx = new THREE.Vector3().crossVectors(up, nrm); return new THREE.Matrix4().makeBasis(xx, up, nrm); }
function lay(m, x, z, sink = 0.15) { m.position.set(x, hfn(x, z) - sink, z); m.quaternion.setFromRotationMatrix(slopeBasis(x, z)); }
const qAt = (a, d = 0) => V3(QP.x + ACROSS.x * a + DOWN.x * d, 0, QP.z + ACROSS.z * a + DOWN.z * d);
const halfCarved = []; for (let i = 0; i < 6; i++) { const m = moai(4.5); const q = qAt(-30 + i * 10, (i % 2) * 6); lay(m, q.x, q.z); world.add(m); halfCarved.push(m); }
const giant = moai(21); { const q = qAt(34, -8); lay(giant, q.x, q.z, 2.2); world.add(giant); }
const slider = moai(4); world.add(slider);
const carvers = []; for (let i = 0; i < 6; i++) { const p = person([0x8A3B2E, 0x3E5A7A, 0xC9B48A][i % 3]); const q = qAt(-30 + i * 10 + 3, (i % 2) * 6 + 1); p.position.set(q.x, hfn(q.x, q.z), q.z); p.lookAt(q.x - ACROSS.x, p.position.y, q.z - ACROSS.z); world.add(p); carvers.push(p); }
for (let i = 0; i < 8; i++) { const q = qAt(-34 + i * 10, 3); const sc = box(9, 14, 0.3, lam(0x6E6656), 0, 0, 0); lay(sc, q.x, q.z, 0.05); world.add(sc); }
const quarryCam = (a, d, h) => { const q = qAt(a, d); return V3(q.x, hfn(q.x, q.z) + h, q.z); };
// road from the quarry to the coast + fallen moai beside it
const ROAD = new THREE.CatmullRomCurve3([V3(-150, 0, -90), V3(-40, 0, -20), V3(120, 0, 30), V3(300, 0, 20), V3(400, 0, 0)].map(p => { p.y = hfn(p.x, p.z) + 0.1; return p; }));
{ const pts = ROAD.getSpacedPoints(120); for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; const m = box(a.distanceTo(b) + 0.3, 0.12, 6, lam(0x8A7A5C), (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); m.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); world.add(m); } }
const fallen = []; [0.2, 0.33, 0.47, 0.6, 0.72].forEach((k, i) => { const p = ROAD.getPointAt(k); const m = moai(4 + (i % 2)); m.rotation.set(i % 2 ? Math.PI / 2 : -Math.PI / 2, rnd() * 3, 0); m.position.set(p.x + 6 * (i % 2 ? 1 : -1), p.y + 0.8, p.z + 5); world.add(m); fallen.push(m); });
// ahu at the coast (x ~ 400), moai face inland (-x)
const AX = 405, AZ = 0, AY = hfn(AX, AZ);
const ahu = box(12, 2, 60, lam(0x5A5548), AX, AY + 1, AZ); world.add(ahu);
const row = []; for (let i = 0; i < 7; i++) { const m = moai(4.2 + (i % 3) * 0.4, true); m.position.set(AX, AY + 2, AZ - 24 + i * 8); m.rotation.y = -Math.PI / 2; world.add(m); row.push(m); }
const ramp = box(30, 0.6, 4, lam(0x6A604E), AX - 16, AY + 3.2, AZ - 24); ramp.rotation.z = 0.32; world.add(ramp);
const lonePukao = mesh(new THREE.CylinderGeometry(0.9, 0.95, 0.7, 12), RED); lonePukao.rotation.x = Math.PI / 2; world.add(lonePukao);
// walking moai + crew with three ropes (2012 test: 18 people, 4.35 t copy)
const walker = moai(3.0); world.add(walker);
const crews = [[], [], []]; const ropes = [rope(), rope(), rope()]; ropes.forEach(r => world.add(r));
for (let i = 0; i < 18; i++) { const p = person([0x8A3B2E, 0x3E5A7A, 0xC9B48A, 0x5A6B3A][i % 4]); world.add(p); crews[i % 3].push(p); }
const wTorch = []; for (let i = 0; i < 6; i++) { const t = torch(); world.add(t); wTorch.push(t); }
// size check: one moai + one person
const sizeM = moai(4); world.add(sizeM); const sizeP = person(0x3E5A7A); world.add(sizeP);
const lab = { t12: label('12 TONNES', '#FFFFFF'), no: label('NO WHEELS · NO CRANES', '#FF6B7A'), y800: label('~800 YEARS AGO'), k1000: label('~1,000 MOAI', '#FFFFFF'),
  rr: label('RANO RARAKU VOLCANO'), tuff: label('SOFT VOLCANIC TUFF', '#FFFFFF'), toki: label('BASALT TOOLS: TOKI'), slid: label('CUT LOOSE · SLID DOWN'),
  avg: label('≈ 4 M · ≈ 12 T'), walk: label('"THE STATUES WALKED"', '#FFFFFF'), test: label('2012 TEST: 18 PEOPLE'), ropes3: label('3 ROPES', '#FFFFFF'),
  fell: label('FELL ON THE WAY', '#FF6B7A'), ahu: label('AHU PLATFORM'), inland: label('FACING INLAND', '#FFFFFF'), pukao: label('PUKAO: RED STONE HAT'),
  g21: label('≈ 21 M · NEVER FINISHED') };
Object.values(lab).forEach(l => world.add(l));
// many small moai across the island for "almost a thousand"
const many = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), TUFF, 600); world.add(many);
const manyPos = []; for (let i = 0; i < 600; i++) { const a = rnd() * 6.283, r = 80 + rnd() * 420; const x = Math.cos(a) * r * 1.1 + 60, z = Math.sin(a) * r * 0.7; manyPos.push([x, hfn(x, z), z]); }
function showMany(k) { const d = new THREE.Object3D(); const n = Math.floor(600 * k); for (let i = 0; i < 600; i++) { const [x, y, z] = manyPos[i]; const s = i < n ? 1 : 0.0001; d.position.set(x, y + 4 * s, z); d.scale.set(3 * s, 8 * s, 2.4 * s); d.updateMatrix(); many.setMatrixAt(i, d.matrix); } many.instanceMatrix.needsUpdate = true; many.visible = k > 0; }

function reset() {
  Object.values(lab).forEach(l => l.visible = false); walker.visible = false; ropes.forEach(r => r.visible = false); crews.flat().forEach(p => p.visible = false);
  wTorch.forEach(t => t.visible = false); sizeM.visible = sizeP.visible = false; slider.visible = false; lonePukao.visible = false; showMany(0);
  row.forEach(m => { m.rotation.z = 0; m.userData.hat.visible = true; m.userData.hat.position.y = 1.06 * 4.2; });
}
const sizeLabs = (cp, k = 0.03) => Object.values(lab).forEach(l => fixSize(l, cp, k));
const dnW = dayNight(world, { r: 3000, stars: wStars, moon: wMoon, sunDir: V3(0.6, 0.35, 0.5).normalize() });
function envAt(t) {
  if (t < S[1].a - 0.1) return [0.35, 1];          // dusk hook
  if (t < S[7].a - 0.1) return [1, 0.15];          // day: island, quarry
  if (t < S[10].a - 0.1) return [0.05, 0.1];       // night: walking with torches
  if (t < S[12].a - 0.1) return [0.75, 0.9];       // sunrise at the coast
  return [1, 0.2];
}
const envW = (t, ex) => { const [k, w] = envAt(t); return dnW.set(k, w, ex); };
const scenes = [];
const P = (x, z, dy = 0) => V3(x, hfn(x, z) + dy, z);

// walking: rock side to side, every rock = a small step forward
function walkAt(t, t0, base, dir, crewOn = true) {
  const ph = Math.max(0, t - t0) * 2.4; const rock = Math.sin(ph * Math.PI) * 0.12; const step = Math.floor(ph) * 0.45 + (ph % 1) * 0.45;
  const pos = base.clone().addScaledVector(dir, step); pos.y = hfn(pos.x, pos.z);
  walker.visible = true; walker.position.copy(pos); walker.rotation.set(0, Math.atan2(dir.x, dir.z), rock);
  const head = walker.localToWorld(V3(0, 2.6, 0));
  const offs = [V3(-dir.z, 0, dir.x).multiplyScalar(9), V3(dir.z, 0, -dir.x).multiplyScalar(9), dir.clone().multiplyScalar(-9)];
  crews.forEach((c, k) => { const anchor = pos.clone().add(offs[k]); ropes[k].visible = crewOn; setRope(ropes[k], head, V3(anchor.x, anchor.y + 1.1, anchor.z));
    c.forEach((p, i) => { p.visible = crewOn; const q = anchor.clone().addScaledVector(offs[k].clone().normalize(), i * 0.9); p.position.set(q.x, hfn(q.x, q.z), q.z); p.lookAt(head.x, p.position.y, head.z); walkPose(p, t * 6 + i, 0.25); }); });
  return pos;
}

// 0 hook: a 12 t moai on the plain at dusk, crew with ropes stands around
scenes.push({ from: 0, scene: world, update: (t, lt, u) => {
  reset(); const pos = walkAt(t, 99, P(100, 60), V3(0, 0, 1));
  const t12 = wt(0, '12'), tw = wt(0, 'wheels');
  lab.t12.position.set(pos.x, pos.y + 5, pos.z); fade(lab.t12, seg(t, t12 - 0.2, t12 + 0.3) * (1 - seg(t, tw - 0.5, tw - 0.2)));
  lab.no.position.set(pos.x, pos.y + 5, pos.z); fade(lab.no, seg(t, tw - 0.2, tw + 0.3));
  const cp = V3(pos.x + lerp(-6, -2, ease(u)), pos.y + lerp(1.5, 2.6, u), pos.z + lerp(16, 11, ease(u))); sizeLabs(cp, 0.036);
  return { pos: cp, tgt: V3(pos.x, pos.y + 2.4, pos.z), fov: 50, exposure: envW(t, 1.3) };
} });
// 1 title: the row on the ahu, wide
scenes.push({ from: 1, scene: world, update: (t, lt, u) => {
  reset();
  const cp = V3(AX - lerp(48, 38, ease(u)), AY + 3, AZ + lerp(40, 30, ease(u)));
  return { pos: cp, tgt: V3(AX, AY + 5, AZ - 6), fov: 50, exposure: envW(t, 1.25) };
} });
// 2 the island fills with ~1000 moai
scenes.push({ from: 2, scene: world, update: (t, lt, u) => {
  reset(); showMany(seg(t, wt(2, 'carved') - 0.6, wt(2, 'thousand') + 0.4));
  lab.y800.position.set(60, 70, 0); fade(lab.y800, seg(t, wt(2, '800') - 0.2, wt(2, '800') + 0.3) * (1 - seg(t, wt(2, 'thousand') - 0.5, wt(2, 'thousand') - 0.2)));
  lab.k1000.position.set(60, 70, 0); fade(lab.k1000, seg(t, wt(2, 'thousand') - 0.2, wt(2, 'thousand') + 0.3));
  const cp = V3(lerp(300, 260, ease(u)), lerp(110, 140, u), lerp(330, 290, ease(u))); sizeLabs(cp, 0.034);
  return { pos: cp, tgt: V3(60, 10, 0), fov: 50, exposure: envW(t, 1.2) };
} });
// 3 the volcano
scenes.push({ from: 3, scene: world, update: (t, lt, u) => {
  reset();
  lab.rr.position.set(VX, 175, VZ); fade(lab.rr, seg(t, wt(3, 'rano') - 0.2, wt(3, 'rano') + 0.3));
  lab.tuff.position.set(QP.x, QP.y + 30, QP.z); fade(lab.tuff, seg(t, wt(3, 'tuff') - 0.3, wt(3, 'tuff') + 0.2));
  const cp = V3(lerp(60, 20, ease(u)), lerp(80, 95, u), lerp(220, 180, ease(u))); sizeLabs(cp, 0.032);
  return { pos: cp, tgt: V3(-200, 70, -150), fov: 50, exposure: envW(t, 1.2) };
} });
// 4 carving into the crater wall
scenes.push({ from: 4, scene: world, update: (t, lt, u) => {
  reset();
  carvers.forEach((p, i) => { const { arms } = p.userData; arms[0].rotation.z = -1.2 + 0.6 * Math.abs(Math.sin(t * 7 + i)); arms[1].rotation.z = 1.0; });
  const qt = quarryCam(0, 2, 1);
  lab.toki.position.set(qt.x, qt.y + 8, qt.z); fade(lab.toki, seg(t, wt(4, 'basalt') - 0.2, wt(4, 'basalt') + 0.3));
  const cp = quarryCam(lerp(-6, 0, ease(u)), lerp(19, 16, ease(u)), lerp(7, 8, u)); sizeLabs(cp, 0.034);
  return { pos: cp, tgt: qt, fov: 50, exposure: envW(t, 1.3) };
} });
// 5 cut loose and slid down the slope
scenes.push({ from: 5, scene: world, update: (t, lt, u) => {
  reset(); slider.visible = true;
  const k = ease(seg(t, wt(5, 'slid') - 0.6, timing.sents[5].b + 0.3));
  const q = qAt(20, lerp(-4, 34, k)); lay(slider, q.x, q.z, 0.2); const sp = slider.position;
  lab.slid.position.set(sp.x, sp.y + 7, sp.z); fade(lab.slid, seg(t, wt(5, 'loose') - 0.2, wt(5, 'loose') + 0.3));
  const cp = quarryCam(lerp(44, 40, ease(u)), lerp(40, 46, ease(u)), 9); sizeLabs(cp, 0.034);
  return { pos: cp, tgt: quarryCam(18, 14, 0), fov: 50, exposure: envW(t, 1.3) };
} });
// 6 size: 4 m moai next to a 1.7 m person
scenes.push({ from: 6, scene: world, update: (t, lt, u) => {
  reset(); const b = P(150, 70); sizeM.visible = sizeP.visible = true; sizeM.position.copy(b); sizeM.rotation.y = 0.3; sizeP.position.set(b.x + 2.4, b.y, b.z + 1); sizeP.rotation.y = -0.6;
  lab.avg.position.set(b.x, b.y + 5.4, b.z); fade(lab.avg, seg(t, wt(6, '4') - 0.2, wt(6, '4') + 0.3));
  const cp = V3(b.x + lerp(3, 1, ease(u)), b.y + 2.2, b.z + lerp(11, 9, ease(u))); sizeLabs(cp, 0.036);
  return { pos: cp, tgt: V3(b.x + 0.8, b.y + 2.4, b.z), fov: 50, exposure: envW(t, 1.3) };
} });
// 7 legend: the statues walked (night, torches, walker alone)
scenes.push({ from: 7, scene: world, update: (t, lt, u) => {
  reset(); const pos = walkAt(t, S[7].a + 1.5, ROAD.getPointAt(0.4), V3(1, 0, 0.2).normalize(), false);
  wTorch.forEach((tc, i) => { tc.visible = i < 2; const a = i * 3.1 + 0.6; tc.position.set(pos.x + Math.cos(a) * 9, hfn(pos.x, pos.z), pos.z + Math.sin(a) * 9); flicker(t, tc, i); });
  lab.walk.position.set(pos.x, pos.y + 5, pos.z); fade(lab.walk, seg(t, wt(7, 'walked') - 0.2, wt(7, 'walked') + 0.3));
  const cp = V3(pos.x - 4, pos.y + lerp(1.2, 2.0, u), pos.z + lerp(14, 10, ease(u))); sizeLabs(cp, 0.036);
  return { pos: cp, tgt: V3(pos.x, pos.y + 2.2, pos.z), fov: 50, exposure: envW(t, 1.45) };
} });
// 8 the 2012 test: three ropes, 18 people, rocking walk
scenes.push({ from: 8, scene: world, update: (t, lt, u) => {
  reset(); const pos = walkAt(t, wt(8, 'rocked') - 0.3, ROAD.getPointAt(0.42), V3(1, 0, 0.2).normalize(), true);
  wTorch.forEach((tc, i) => { tc.visible = i < 3; const a = i / 3 * 6.283 + 0.5; tc.position.set(pos.x + Math.cos(a) * 15, hfn(pos.x, pos.z), pos.z + Math.sin(a) * 15); flicker(t, tc, i); });
  lab.test.position.set(pos.x, pos.y + 7.5, pos.z); fade(lab.test, seg(t, wt(8, '2012') - 0.2, wt(8, '2012') + 0.3) * (1 - seg(t, wt(8, 'ropes') - 0.5, wt(8, 'ropes') - 0.2)) + seg(t, wt(8, '18') - 0.2, wt(8, '18') + 0.3));
  lab.ropes3.position.set(pos.x, pos.y + 5, pos.z); fade(lab.ropes3, seg(t, wt(8, 'ropes') - 0.2, wt(8, 'ropes') + 0.3) * (1 - seg(t, wt(8, '18') - 0.4, wt(8, '18'))));
  const a = lerp(0.9, 0.3, ease(u));
  const cp = V3(pos.x + Math.sin(a) * 26, pos.y + lerp(14, 9, ease(u)), pos.z + Math.cos(a) * 26); sizeLabs(cp, 0.034);
  return { pos: cp, tgt: V3(pos.x, pos.y + 1.5, pos.z), fov: 50, exposure: envW(t, 1.45) };
} });
// 9 the road lined with fallen moai
scenes.push({ from: 9, scene: world, update: (t, lt, u) => {
  reset(); const p = ROAD.getPointAt(lerp(0.18, 0.5, ease(u))); const q = ROAD.getPointAt(lerp(0.25, 0.58, ease(u)));
  wTorch.forEach((tc, i) => { tc.visible = i < 3; const f = fallen[(i + 1) % 5]; tc.position.set(f.position.x + 4, hfn(f.position.x + 4, f.position.z + 3), f.position.z + 3); flicker(t, tc, i); });
  const f = fallen[2]; lab.fell.position.set(f.position.x, f.position.y + 6, f.position.z); fade(lab.fell, seg(t, wt(9, 'fell') - 0.2, wt(9, 'fell') + 0.3));
  const cp = V3(f.position.x + lerp(-30, -14, ease(u)), f.position.y + 9, f.position.z + 22); sizeLabs(cp, 0.034);
  return { pos: cp, tgt: V3(f.position.x + 4, f.position.y, f.position.z), fov: 50, exposure: envW(t, 1.45) };
} });
// 10 raised onto the ahu, facing inland (sunrise)
scenes.push({ from: 10, scene: world, update: (t, lt, u) => {
  reset(); const k = ease(seg(t, wt(10, 'raised') - 0.4, wt(10, 'raised') + 1.4));
  const m = row[3]; m.rotation.z = -(1 - k) * Math.PI / 2 * 0.9; m.userData.hat.visible = false;
  lab.ahu.position.set(AX, AY + 10, AZ + 2); fade(lab.ahu, seg(t, wt(10, 'ahu') - 0.2, wt(10, 'ahu') + 0.3));
  lab.inland.position.set(AX - 14, AY + 7, AZ - 4); fade(lab.inland, seg(t, wt(10, 'inland') - 0.2, wt(10, 'inland') + 0.3));
  const cp = V3(AX - lerp(46, 56, ease(u)), AY + lerp(6, 9, u), AZ + lerp(18, 8, ease(u))); sizeLabs(cp, 0.034);
  return { pos: cp, tgt: V3(AX, AY + 5, AZ), fov: 50, exposure: envW(t, 1.3) };
} });
// 11 pukao rolled up the ramp and dropped on top
scenes.push({ from: 11, scene: world, update: (t, lt, u) => {
  reset(); const m = row[0]; m.userData.hat.visible = false;
  const k = seg(t, wt(11, 'rolled') - 0.2, wt(11, 'dropped') - 0.1), drop = seg(t, wt(11, 'dropped') - 0.1, wt(11, 'dropped') + 0.5);
  lonePukao.visible = drop < 1; const x = lerp(AX - 30, AX - 2, k), y = AY + lerp(0.8, 9.5, k);
  lonePukao.position.set(lerp(x, AX, drop), lerp(y, AY + 2 + 4.45 + 0.4, ease(drop)) + 0.6 * Math.sin(drop * Math.PI), AZ - 24); lonePukao.rotation.set(Math.PI / 2, 0, -k * 12);
  if (drop >= 1) m.userData.hat.visible = true;
  lab.pukao.position.set(AX - 8, AY + 12, AZ - 24); fade(lab.pukao, seg(t, wt(11, 'pukao') - 0.2, wt(11, 'pukao') + 0.3));
  const cp = V3(AX - lerp(22, 18, ease(u)), AY + 7, AZ - lerp(58, 52, ease(u))); sizeLabs(cp, 0.034);
  return { pos: cp, tgt: V3(AX - 12, AY + 5, AZ - 24), fov: 50, exposure: envW(t, 1.3) };
} });
// 12 the 21 m giant still in the quarry, pull back
scenes.push({ from: 12, scene: world, update: (t, lt, u) => {
  reset(); const gp = giant.position.clone();
  lab.g21.position.set(gp.x, gp.y + 16, gp.z); fade(lab.g21, seg(t, wt(12, '21') - 0.3, wt(12, '21') + 0.3));
  const cp = quarryCam(lerp(30, 20, ease(u)), lerp(40, 80, ease(u)), lerp(14, 40, ease(u))); sizeLabs(cp, 0.034);
  return { pos: cp, tgt: gp, fov: 50, exposure: envW(t, 1.25) };
} });

runtime(scenes, timing, script, { duration: DUR, exposure: 1.2 });
window.DUR = DUR;
