// How It Was Built 16: Leaning Tower of Pisa (3D, Tag-Nacht-Verlauf). Vorlage ep09.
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
const Y = V3(0, 1, 0);
const D2R = Math.PI / 180;
reseed(16);
function fixSize(sp, camPos, k) { const w = new THREE.Vector3(); sp.getWorldPosition(w); const d = w.distanceTo(camPos); const r = sp.userData.r || (sp.userData.r = sp.scale.x / sp.scale.y); sp.scale.set(d * k * r, d * k, 1); }
const fade = (sp, a) => { sp.visible = a > 0.01; sp.material.opacity = a; };
const label = (s, color = '#FFD34D') => textSprite(s, { size: 1, color });
const box = (w, h, d, mat, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z);
const MARBLE = 0xEDE6D4, MARBLE_SH = 0xC9C0AA;

// ================= the tower (metres, real proportions: ~56 m high, base ~15.5 m wide) =================
const HS = [11.0, 6.7, 6.7, 6.7, 6.7, 6.7, 6.7, 5.5];
function tower() {
  const root = new THREE.Group(); const st = []; const mats = [];
  let parent = root;
  HS.forEach((h, i) => {
    const g = new THREE.Group(); g.position.y = i ? HS[i - 1] : 0; parent.add(g); parent = g; st.push(g);
    const cm = lam(i === 0 ? MARBLE : MARBLE_SH), pm = lam(MARBLE); mats.push([cm, pm]);
    if (i === 0) {
      g.add(mesh(new THREE.CylinderGeometry(7.7, 7.75, h - 0.5, 30), cm, 0, (h - 0.5) / 2, 0));
      for (let k = 0; k < 15; k++) { const a = k / 15 * 6.283; { const b = box(0.5, h - 1.6, 0.4, pm, Math.cos(a) * 7.85, (h - 1.6) / 2, Math.sin(a) * 7.85); b.rotation.y = -a; g.add(b); } }
      g.add(mesh(new THREE.CylinderGeometry(8.0, 8.0, 0.5, 30), pm, 0, h - 0.25, 0));
    } else if (i < 7) {
      g.add(mesh(new THREE.CylinderGeometry(6.4, 6.4, h - 0.5, 26), cm, 0, (h - 0.5) / 2, 0));
      const cols = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.22, 0.22, h - 1.4, 6), pm, 30); const d = new THREE.Object3D();
      for (let k = 0; k < 30; k++) { const a = k / 30 * 6.283; d.position.set(Math.cos(a) * 7.55, 0.45 + (h - 1.4) / 2, Math.sin(a) * 7.55); d.updateMatrix(); cols.setMatrixAt(k, d.matrix); }
      g.add(cols);
      g.add(mesh(new THREE.CylinderGeometry(7.95, 7.95, 0.45, 30), pm, 0, 0.22, 0));
      { const r = mesh(new THREE.TorusGeometry(7.55, 0.35, 4, 30), pm, 0, h - 0.95, 0); r.rotation.x = Math.PI / 2; g.add(r); }
      g.add(mesh(new THREE.CylinderGeometry(8.0, 8.0, 0.5, 30), pm, 0, h - 0.25, 0));
    } else {
      g.add(mesh(new THREE.CylinderGeometry(5.0, 5.0, h - 0.6, 20), cm, 0, (h - 0.6) / 2, 0));
      for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; const o = box(0.2, 2.6, 1.6, basic(0x1A1E26), Math.cos(a) * 5.0, 2.6, Math.sin(a) * 5.0); o.rotation.y = -a; g.add(o); }
      g.add(mesh(new THREE.CylinderGeometry(5.3, 5.3, 0.6, 20), pm, 0, h - 0.3, 0));
      const bell = mesh(new THREE.CylinderGeometry(0.5, 0.9, 1.3, 10), lam(0x8A6A3A), 0, 2.7, 0); g.add(bell);
    }
  });
  root.userData = { st, mats };
  return root;
}
// n: storeys built (float), lean (deg, toward +x), bf: banana factor (1 = real-ish correction)
function setTower(tw, { n = 8, lean = 3.97, bf = 1, sink = 0 } = {}) {
  const { st } = tw.userData;
  st.forEach((g, i) => { const v = clamp(n - i); g.visible = v > 0.001; g.scale.y = Math.max(0.001, v); g.rotation.z = i >= 3 ? 0.0045 * bf : 0; });
  tw.rotation.z = -(lean * D2R + (n > 3 ? 0 : 0)); tw.position.y = -sink;
}
function tint(tw, from, k) { tw.userData.mats.forEach(([c, p], i) => { const on = i >= from ? k : 0; c.color.set(i === 0 ? MARBLE : MARBLE_SH).lerp(new THREE.Color(0xF2A64A), on * 0.6); p.color.set(MARBLE).lerp(new THREE.Color(0xFFC070), on * 0.5); }); }
function topOf(tw) { const p = new THREE.Vector3(); tw.userData.st[7].localToWorld(p.set(0, HS[7], 0)); return p; }
function town(scene, place, n) {
  const hm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), lam(0xD8C8A8), n), rm = new THREE.InstancedMesh(new THREE.ConeGeometry(0.75, 1, 4), lam(0xA0503A), n);
  const d = new THREE.Object3D();
  for (let i = 0; i < n; i++) { const [x, y, z] = place(); const w = 8 + rnd() * 6, h = 9 + rnd() * 9, dp = 8 + rnd() * 4, ry = rnd() < 0.5 ? 0 : Math.PI / 2;
    d.position.set(x, y + h / 2, z); d.rotation.set(0, ry, 0); d.scale.set(w, h, dp); d.updateMatrix(); hm.setMatrixAt(i, d.matrix);
    d.position.set(x, y + h + 2, z); d.rotation.set(0, Math.PI / 4 + ry, 0); d.scale.set(w * 0.95, 4, dp * 0.95); d.updateMatrix(); rm.setMatrixAt(i, d.matrix);
    if (rnd() < 0.55) { const g = glow(0xFFC070, 3 + rnd() * 2, 0.75); g.userData.win = true; g.position.set(x + (rnd() - 0.5) * w * 0.6, y + 2 + rnd() * (h - 3), z + (rnd() < 0.5 ? -1 : 1) * dp * 0.52); scene.add(g); } }
  scene.add(hm); scene.add(rm);
}

// ================= world: Piazza dei Miracoli =================
const world = nightScene(0.0011);
const moonDir = V3(-0.5, 0.4, -0.75).normalize();
world.add(skyDome(3000)); const wStars = stars(2800), wMoon = moon(moonDir, 2600, 55); world.add(wStars); world.add(wMoon); nightLights(world, moonDir, 1.9);
world.add(terrain(2000, 60, (x, z) => 0, 0x3C6A34, 0x467A3C));
const pave = box(30, 0.1, 260, lam(0xB8AC94), -60, 0.05, 30); world.add(pave);
// cathedral (Duomo) west of the tower, baptistery further west
const dm = lam(MARBLE), dmr = lam(0x9A8F7A);
const duomo = new THREE.Group(); world.add(duomo); duomo.position.set(-95, 0, -10);
duomo.add(box(95, 30, 24, dm, 0, 15, 0)); duomo.add(box(95, 18, 40, dm, 0, 9, 0)); duomo.add(box(26, 30, 72, dm, 18, 15, 0));
duomo.add(mesh(new THREE.CylinderGeometry(9, 10, 8, 16), dm, 18, 34, 0)); duomo.add(mesh(new THREE.SphereGeometry(9, 16, 8, 0, 6.283, 0, Math.PI / 2), dmr, 18, 38, 0));
for (let y = 3; y < 28; y += 3) duomo.add(box(95.2, 0.5, 24.2, lam(0x8A8274), 0, y, 0));
const bapt = new THREE.Group(); world.add(bapt); bapt.position.set(-230, 0, -10);
bapt.add(mesh(new THREE.CylinderGeometry(17, 17, 26, 24), dm, 0, 13, 0)); bapt.add(mesh(new THREE.ConeGeometry(12, 16, 24), dmr, 0, 34, 0)); bapt.add(mesh(new THREE.SphereGeometry(13, 18, 8, 0, 6.283, 0, Math.PI / 2), dm, 0, 26, 0));
// city wall + town
for (let x = -320; x <= 120; x += 40) world.add(box(40, 11, 3, lam(0x9C7C5C), x, 5.5, -95));
town(world, () => { const a = rnd() * 6.283, r = 320 + rnd() * 500; return [Math.cos(a) * r - 80, 0, Math.sin(a) * r + 60]; }, 420);
const tw = tower(); world.add(tw);
// building crew + scaffold ring (scene 2, 9)
const crew = new THREE.Group(); world.add(crew); const wTorch = [];
for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; const p = person([0x8A3B2E, 0x3E5A7A, 0xC9B48A, 0x5A6B3A][i % 4]); p.position.set(Math.cos(a) * 12, 0, Math.sin(a) * 12); p.rotation.y = -a; crew.add(p); if (i % 3 === 0) { const t = torch(); t.position.set(Math.cos(a + 0.2) * 13, 0, Math.sin(a + 0.2) * 13); crew.add(t); wTorch.push(t); } }
const blocks = []; for (let i = 0; i < 14; i++) { const b = box(1.4, 0.7, 0.8, lam(0xEFE8D8), -14 + (i % 7) * 1.6, 0.35 + Math.floor(i / 7) * 0.7, 14); crew.add(b); blocks.push(b); }
const scaf = new THREE.Group(); tw.add(scaf); const woodM = lam(0x8A5A32);
for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283; scaf.add(box(0.3, 14, 0.3, woodM, Math.cos(a) * 9.2, 7, Math.sin(a) * 9.2)); }
for (let y = 3; y <= 13; y += 3.3) { const r = mesh(new THREE.TorusGeometry(9.2, 0.15, 4, 24), woodM, 0, y, 0); r.rotation.x = Math.PI / 2; scaf.add(r); }
// plumb line + labels
const plumb = mesh(new THREE.CylinderGeometry(0.18, 0.18, 1, 6), basic(0xFFD34D)); world.add(plumb);
const lab = { deg4: label('≈ 4° LEAN'), t14: label('14,500 TONNES', '#FFFFFF'), y1173: label('1173'), pause: label('~100 YEARS: NO WORK'), y1372: label('1372 · ~200 YEARS'),
  d55: label('5.5° IN 1990', '#FF6B7A'), safe: label('SAFE FOR 200+ YEARS'), tw: label('BELL CHAMBER', '#FFFFFF') };
Object.values(lab).forEach(l => world.add(l));
function worldReset() { crew.visible = scaf.visible = false; plumb.visible = false; Object.values(lab).forEach(l => l.visible = false); tint(tw, 99, 0); }
function showPlumb(a) { const tp = topOf(tw); plumb.visible = a > 0.01; plumb.material.transparent = true; plumb.material.opacity = a; plumb.scale.y = tp.y; plumb.position.set(tp.x, tp.y / 2, tp.z + 8.2); }
const sizeLabs = (cp, k = 0.03) => Object.values(lab).forEach(l => fixSize(l, cp, k));
const orbit = (a, r, h, c = V3(0, 0, 0)) => V3(c.x + Math.sin(a) * r, h, c.z + Math.cos(a) * r);
const dnW = dayNight(world, { r: 3000, stars: wStars, moon: wMoon, sunDir: V3(0.6, 0.4, 0.5).normalize() });

// day/night over the video: [k 0 night .. 1 day, warm]
function envAt(t) {
  const sg = i => clamp((t - S[i].a) / ((i + 1 < S.length ? S[i + 1].a : DUR) - S[i].a));
  if (t < S[1].a - 0.1) return [0.5, 1];
  if (t < S[2].a - 0.1) return [lerp(0.5, 0.85, sg(1)), lerp(1, 0.4, sg(1))];
  if (t < S[5].a - 0.1) return [1, 0];
  if (t < S[6].a - 0.1) { const x = lerp(0, 5, sg(5)); const k = 0.5 + 0.5 * Math.cos(2 * Math.PI * x); return [k, clamp(1 - Math.abs(k - 0.45) * 3)]; }
  if (t < S[10].a - 0.1) return [1, 0];
  if (t < S[11].a - 0.1) { const u = sg(10); return [lerp(0.6, 0.02, ease(u)), lerp(0.9, 0.2, u)]; }
  if (t < S[12].a - 0.1) return [0, 0];
  const r = clamp((t - S[12].a) / 3); return [lerp(0.1, 0.6, r), lerp(0.4, 1, r)];
}
const envW = (t, ex) => { const [k, w] = envAt(t); return dnW.set(k, w, ex); };
const scenes = [];

// 0 hook: the finished tower at sunset, plumb line shows the lean
scenes.push({ from: 0, scene: world, update: (t, lt, u) => {
  worldReset(); setTower(tw, { lean: 3.97 });
  const t4 = wt(0, '4'), tt = wt(0, '14500');
  showPlumb(seg(t, t4 - 0.5, t4)); const tp = topOf(tw);
  lab.deg4.position.set(tp.x + 12, tp.y - 10, 8); fade(lab.deg4, seg(t, t4 - 0.2, t4 + 0.3));
  lab.t14.position.set(0, 26, 12); fade(lab.t14, seg(t, tt - 0.2, tt + 0.3) * (1 - seg(t, t4 - 0.6, t4 - 0.2)));
  const cp = orbit(lerp(0.15, 0.05, ease(u)), lerp(120, 95, ease(u)), lerp(14, 24, u), V3(0, 0, 0));
  sizeLabs(cp, 0.032);
  return { pos: cp, tgt: V3(2, 28, 0), fov: 50, exposure: envW(t, 1.25) };
} });
// 1 title: low wide shot with the cathedral
scenes.push({ from: 1, scene: world, update: (t, lt, u) => {
  worldReset(); setTower(tw, { lean: 3.97 });
  const cp = V3(lerp(60, 40, ease(u)), 4, lerp(160, 140, ease(u)));
  return { pos: cp, tgt: V3(-40, lerp(22, 28, u), 0), fov: 50, exposure: envW(t, 1.25) };
} });
// 2 1173: building the ground floor
scenes.push({ from: 2, scene: world, update: (t, lt, u) => {
  worldReset(); crew.visible = true; scaf.visible = true;
  const n = lerp(0.1, 1.0, seg(t, S[2].a + 0.3, S[2].b)); setTower(tw, { n, lean: 0 });
  crew.children.forEach((c, i) => { if (c.userData.legs) walkPose(c, t * 6 + i, 0.25); });
  wTorch.forEach((tc, i) => flicker(t, tc, i)); blocks.forEach((b, i) => b.visible = i / blocks.length > n * 0.8);
  const ty = wt(2, '1173'); lab.y1173.position.set(0, 17, 0); fade(lab.y1173, seg(t, ty - 0.2, ty + 0.3));
  const cp = orbit(lerp(0.6, 0.35, ease(u)), lerp(42, 36, ease(u)), lerp(14, 11, u));
  sizeLabs(cp, 0.034);
  return { pos: cp, tgt: V3(-3, 5, 0), fov: 50, exposure: envW(t, 1.3) };
} });

// ================= section: soil under the tower =================
const sec = new THREE.Scene(); sec.background = new THREE.Color(0x1C2638);
sec.add(new THREE.HemisphereLight(0x8A9FCC, 0x10141C, 1.6)); { const k = new THREE.DirectionalLight(0xFFF1DD, 2.4); k.position.set(30, 60, 50); sec.add(k); const r = new THREE.DirectionalLight(0x9DB4E8, 1.2); r.position.set(-40, 20, -30); sec.add(r); }
const soil = new THREE.Group(); sec.add(soil);
soil.add(box(110, 8, 40, lam(0xB89A6A), 0, -4, -20)); soil.add(box(110, 24, 40, lam(0x6E5A4A), 0, -20, -20));
soil.add(box(110, 0.6, 40, lam(0x4A7A3C), 0, 0.3, -20));
const clayDots = new THREE.Group(); soil.add(clayDots);
for (let i = 0; i < 260; i++) { const m = mesh(new THREE.CircleGeometry(0.35, 6), basic(0x9A8270), (rnd() - 0.5) * 106, -9 - rnd() * 22, 0.08); m.userData.y = m.position.y; clayDots.add(m); }
const plate = box(60, 0.6, 40, lam(0x2A3142), 0, -0.3, -20); sec.add(plate);
const pivot = new THREE.Group(); sec.add(pivot); pivot.position.set(0, 0, -10);
const tw2 = tower(); pivot.add(tw2);
const found = mesh(new THREE.PlaneGeometry(19.6, 3), basic(0x2A2622)); found.position.set(0, -1.5, 10.1); pivot.add(found);
const foundEdge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(19.6, 3)), new THREE.LineBasicMaterial({ color: 0xFFD34D })); foundEdge.position.copy(found.position); pivot.add(foundEdge);
function arrow(color) { const g = new THREE.Group(); const m = basic(color); const sh = mesh(new THREE.CylinderGeometry(0.5, 0.5, 1, 8), m, 0, 0.5, 0); g.add(sh); const hd = mesh(new THREE.ConeGeometry(1.2, 2.4, 10), m, 0, 1, 0); g.add(hd); g.userData = { sh, hd }; return g; }
function setArrow(a, from, dir, L, w = 1) { a.position.copy(from); a.quaternion.setFromUnitVectors(Y, dir.clone().normalize()); a.scale.setScalar(w); const l = Math.max(0.01, L / w - 2.4); a.userData.sh.scale.y = l; a.userData.sh.position.y = l / 2; a.userData.hd.position.y = l + 1.2; }
const downA = [arrow(0xFFD34D), arrow(0xFFD34D), arrow(0xFFD34D)]; downA.forEach(a => sec.add(a));
// soil extraction pipes (north/high side = -x)
const pipes = new THREE.Group(); sec.add(pipes); const chunks = [];
for (const [y, ang] of [[-3.5, 0.32], [-5.5, 0.26]]) { const L = 30; const p = mesh(new THREE.CylinderGeometry(0.35, 0.35, L, 8), lam(0x8A96A8), 0, 0, 0.3); p.rotation.z = Math.PI / 2 - ang; p.position.set(-6 - Math.cos(ang) * L / 2, y + Math.sin(ang) * L / 2, 0.3); pipes.add(p);
  for (let i = 0; i < 6; i++) { const c = mesh(new THREE.IcosahedronGeometry(0.45, 0), lam(0x6E5A4A), 0, 0, 0.6); c.userData = { y, ang, o: i / 6 }; pipes.add(c); chunks.push(c); } }
const axis = new THREE.Mesh(new THREE.BufferGeometry(), basic(0xFFD34D)); sec.add(axis);
const sl = { found: label('FOUNDATION ONLY 3 m'), clay: label('SOFT CLAY + SAND', '#E8D2B0'), sink: label('SINKS + TILTS', '#FF6B7A'), squeeze: label('GROUND SQUEEZES TOGETHER', '#FFFFFF'), strong: label('STRONGER'),
  taller: label('NEW FLOORS TALLER ON THE LOW SIDE'), banana: label('IT CURVES'), exag: label('curve exaggerated', '#DDE6FF'), soil: label('SOIL PULLED OUT'), back: label('≈ 40 cm BACK') };
Object.values(sl).forEach(l => sec.add(l));
function secReset() { Object.values(sl).forEach(l => l.visible = false); downA.forEach(a => a.visible = false); pipes.visible = false; axis.visible = false; soil.visible = true; plate.visible = false; tint(tw2, 99, 0); clayDots.scale.y = 1; found.visible = foundEdge.visible = true; }
function setPivot(lean, sink) { pivot.rotation.z = -lean * D2R; pivot.position.y = -sink; }
const secCam = (u, d0 = 118, d1 = 108, y0 = 12, y1 = 16) => V3(lerp(-4, 4, ease(u)), lerp(y0, y1, ease(u)), lerp(d0, d1, ease(u)));
const secLab = cp => Object.values(sl).forEach(l => fixSize(l, cp, 0.03));

scenes.push({ from: 3, scene: sec, update: (t, lt, u) => {
  secReset(); setTower(tw2, { n: 1, lean: 0 }); setPivot(0, 0);
  const tf = wt(3, 'foundation'), tc = wt(3, 'clay');
  sl.found.position.set(0, -5.5, 12); fade(sl.found, seg(t, tf - 0.2, tf + 0.3)); foundEdge.material.opacity = 1;
  sl.clay.position.set(-30, -16, 2); fade(sl.clay, seg(t, tc - 0.2, tc + 0.3));
  const cp = secCam(u, 70, 62, 2, 1); secLab(cp);
  return { pos: cp, tgt: V3(0, -6, 0), fov: 50, exposure: 1.3, bloom: 0.4 };
} });
scenes.push({ from: 4, scene: sec, update: (t, lt, u) => {
  secReset(); const tth = wt(4, 'third'), ts = wt(4, 'sink');
  const n = lerp(1, 3, seg(t, S[4].a, tth + 0.3)); setTower(tw2, { n, lean: 0 });
  const k = seg(t, ts - 0.3, S[4].b + 0.3); setPivot(1.2 * k, 0.8 * k);
  sl.sink.position.set(20, 14, 2); fade(sl.sink, seg(t, ts - 0.2, ts + 0.3));
  const cp = secCam(u, 95, 88, 6, 9); secLab(cp);
  return { pos: cp, tgt: V3(0, 6, 0), fov: 50, exposure: 1.3, bloom: 0.4 };
} });
// 5 world: a hundred years pass (fast day-night), tower stands at 3 floors
scenes.push({ from: 5, scene: world, update: (t, lt, u) => {
  worldReset(); setTower(tw, { n: 3, lean: 1.2 });
  const th = wt(5, 'hundred'); lab.pause.position.set(0, 30, 0); fade(lab.pause, seg(t, th - 0.4, th + 0.2));
  const cp = orbit(lerp(-0.3, 0.3, u), 75, 16); sizeLabs(cp, 0.034);
  return { pos: cp, tgt: V3(-6, 12, 0), fov: 50, exposure: envW(t, 1.3) };
} });
scenes.push({ from: 6, scene: sec, update: (t, lt, u) => {
  secReset(); setTower(tw2, { n: 3, lean: 0 }); setPivot(1.2, 0.8);
  const tq = wt(6, 'squeezed'), tsr = wt(6, 'stronger');
  const k = seg(t, tq - 0.6, tsr); clayDots.children.forEach(d => d.position.y = lerp(d.userData.y, -9 - (-9 - d.userData.y) * 0.8, k));
  downA.forEach((a, i) => { a.visible = k > 0.01; setArrow(a, V3(-8 + i * 8, -2 - 12 * ((lt * 0.4 + i / 3) % 1), 1), V3(0, -1, 0), 4, 0.8); });
  sl.squeeze.position.set(0, -24, 3); fade(sl.squeeze, seg(t, tq - 0.2, tq + 0.3) * (1 - seg(t, tsr - 0.5, tsr - 0.2)));
  sl.strong.position.set(0, -24, 3); fade(sl.strong, seg(t, tsr - 0.2, tsr + 0.3));
  const cp = secCam(u, 75, 70, -4, -2); secLab(cp);
  return { pos: cp, tgt: V3(0, -10, 0), fov: 50, exposure: 1.3, bloom: 0.4 };
} });
scenes.push({ from: 7, scene: sec, update: (t, lt, u) => {
  secReset(); const tr = wt(7, 'resumed'), tt = wt(7, 'taller');
  const n = lerp(3, 7, seg(t, tr, S[7].b)); setTower(tw2, { n, lean: 0, bf: 4 }); setPivot(lerp(1.2, 2.5, seg(t, tr, S[7].b)), 0.8);
  tint(tw2, 3, seg(t, tt - 0.4, tt + 0.3));
  sl.taller.position.set(0, 57, 6); fade(sl.taller, seg(t, tt - 0.2, tt + 0.3));
  const cp = secCam(u, 120, 112, 22, 26); secLab(cp);
  return { pos: cp, tgt: V3(0, 26, 0), fov: 50, exposure: 1.3, bloom: 0.4 };
} });
scenes.push({ from: 8, scene: sec, update: (t, lt, u) => {
  secReset(); setTower(tw2, { n: 7, lean: 0, bf: lerp(4, 9, seg(t, wt(8, 'curves') - 0.6, wt(8, 'curves') + 0.6)) }); setPivot(2.5, 0.8); tint(tw2, 3, 0.35); sec.updateMatrixWorld(true);
  const tb = wt(8, 'banana'), tc = wt(8, 'curves');
  const pts = []; for (let i = 0; i < 7; i++) { tw2.userData.st[i].updateMatrixWorld(true); pts.push(tw2.userData.st[i].localToWorld(V3(0, 0, 0))); pts.push(tw2.userData.st[i].localToWorld(V3(0, HS[i] * 0.5, 0))); }
  pts.push(tw2.userData.st[6].localToWorld(V3(0, HS[6], 0))); pts.forEach(p => p.z = 1.5);
  const ak = seg(t, tc - 0.6, tc + 0.4); axis.visible = ak > 0.01; axis.geometry.dispose(); axis.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.35, 6); axis.geometry.setDrawRange(0, Math.floor(ak * axis.geometry.index.count / 3) * 3);
  sl.banana.position.set(0, 52, 6); fade(sl.banana, seg(t, tc - 0.2, tc + 0.3)); sl.exag.position.set(0, 47.5, 6); fade(sl.exag, seg(t, tb - 0.3, tb + 0.2));
  const cp = secCam(u, 105, 98, 24, 24); secLab(cp);
  return { pos: cp, tgt: V3(0, 26, 0), fov: 50, exposure: 1.3, bloom: 0.4 };
} });
// 9 world: bell chamber on top, 1372
scenes.push({ from: 9, scene: world, update: (t, lt, u) => {
  worldReset(); scaf.visible = false; const tb = wt(9, 'bell'), ty = wt(9, '1372');
  setTower(tw, { n: lerp(7, 8, seg(t, tb - 0.2, ty)), lean: 2.0 });
  const tp = topOf(tw); lab.tw.position.set(tp.x + 2, tp.y - 9, 10); fade(lab.tw, seg(t, tb - 0.2, tb + 0.3) * (1 - seg(t, ty - 0.5, ty - 0.2)));
  lab.y1372.position.set(tp.x + 2, tp.y - 9, 10); fade(lab.y1372, seg(t, ty - 0.2, ty + 0.3));
  const cp = orbit(lerp(0.9, 0.7, ease(u)), lerp(105, 95, ease(u)), lerp(30, 36, u)); sizeLabs(cp, 0.032);
  return { pos: cp, tgt: V3(1, 40, 0), fov: 50, exposure: envW(t, 1.25) };
} });
// 10 world: lean grows to 5.5° by 1990 (dusk -> night)
scenes.push({ from: 10, scene: world, update: (t, lt, u) => {
  worldReset(); const tg = wt(10, 'growing'), t90 = wt(10, '1990');
  setTower(tw, { lean: lerp(2.0, 5.5, seg(t, tg - 0.4, t90 + 0.2)) }); showPlumb(1);
  const tp = topOf(tw); lab.d55.position.set(tp.x + 13, tp.y - 10, 8); fade(lab.d55, seg(t, t90 - 0.2, t90 + 0.3));
  const cp = orbit(lerp(0.05, -0.05, u), lerp(110, 100, ease(u)), 18); sizeLabs(cp, 0.032);
  return { pos: cp, tgt: V3(3, 28, 0), fov: 50, exposure: envW(t, 1.3) };
} });
// 11 section: soil pulled out under the high side, tower settles back
scenes.push({ from: 11, scene: sec, update: (t, lt, u) => {
  secReset(); setTower(tw2, { lean: 0 }); pipes.visible = true;
  const ts = wt(11, 'soil'), tb = wt(11, 'back'), t40 = wt(11, '40');
  chunks.forEach(c => { const k = (lt * 0.35 + c.userData.o) % 1; const d = 2 + k * 30; c.position.set(-6 - Math.cos(c.userData.ang) * d, c.userData.y + Math.sin(c.userData.ang) * d, 0.6); c.visible = t > ts - 0.3; });
  setPivot(lerp(5.5, 3.97, seg(t, ts, t40 + 0.3)), 1.2);
  sl.soil.position.set(-18, 9, 3); fade(sl.soil, seg(t, ts - 0.2, ts + 0.3));
  const tp = topOf(tw2); sl.back.position.set(tp.x + 9, tp.y - 10, 3); fade(sl.back, seg(t, t40 - 0.2, t40 + 0.3));
  const cp = secCam(u, 125, 118, 14, 18); secLab(cp);
  return { pos: cp, tgt: V3(-4, 22, 0), fov: 50, exposure: 1.3, bloom: 0.4 };
} });
// 12 world: sunrise, still leaning, camera pulls back
scenes.push({ from: 12, scene: world, update: (t, lt, u) => {
  worldReset(); setTower(tw, { lean: 3.97 });
  const ts = wt(12, 'safe'); lab.safe.position.set(-4, 64, 0); fade(lab.safe, seg(t, ts - 0.2, ts + 0.3));
  const cp = orbit(lerp(0.35, 0.55, ease(u)), lerp(115, 170, ease(u)), lerp(20, 40, ease(u))); sizeLabs(cp, 0.032);
  return { pos: cp, tgt: V3(-10, 26, 0), fov: 50, exposure: envW(t, 1.25) };
} });

runtime(scenes, timing, script, { duration: DUR, exposure: 1.2 });
window.DUR = DUR;
