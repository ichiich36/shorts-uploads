import { THREE, W, H, PAL, rnd, reseed, clamp, ease, easeOut, seg, lerp, V3, vlerp, glow, textSprite, canvasTex,
  lam, std, basic, mesh, skyDome, stars, moon, nightLights, terrain, mountain, forest, person, walkPose, torch, flicker,
  runtime, nightScene } from '../core.js';
import { dayNight } from '../daynight.js';

const timing = await (await fetch('timing.json')).json();
const script = await (await fetch('script.json')).json();
const DUR = timing.words[timing.words.length - 1].b + 1.3;
const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const wt = (s, w, n = 0) => { const ws = timing.words.filter(x => x.s === s && norm(x.w).startsWith(norm(w))); return (ws[n] || ws[0] || { a: timing.sents[s].a }).a; };
const S = timing.sents;
const Y = V3(0, 1, 0);
const WOOD = 0x8A5A32, OAK = 0xA0703E, LEAD = 0x343C4A, STONE = 0x5C5952;
reseed(9);
function fixSize(sp, camPos, k) { const w = new THREE.Vector3(); sp.getWorldPosition(w); const d = w.distanceTo(camPos); const r = sp.userData.r || (sp.userData.r = sp.scale.x / sp.scale.y); sp.scale.set(d * k * r, d * k, 1); }
const fade = (sp, a) => { sp.visible = a > 0.01; sp.material.opacity = a; };
const label = (s, color = '#FFD34D') => textSprite(s, { size: 1, color });
function stoneMat(j = 0.06) { return lam(new THREE.Color(STONE).offsetHSL(0.01, 0.03, (rnd() - 0.5) * j)); }
const box = (w, h, d, mat, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z);
function arrow(color) { const g = new THREE.Group(); const m = basic(color); const sh = mesh(new THREE.CylinderGeometry(0.5, 0.5, 1, 8), m, 0, 0.5, 0); g.add(sh); const hd = mesh(new THREE.ConeGeometry(1.2, 2.4, 10), m, 0, 1, 0); g.add(hd); g.userData = { sh, hd }; return g; }
function setArrow(a, from, dir, L, w = 1) { a.position.copy(from); a.quaternion.setFromUnitVectors(Y, dir.clone().normalize()); a.scale.setScalar(w); const l = Math.max(0.01, L / w - 2.4); a.userData.sh.scale.y = l; a.userData.sh.position.y = l / 2; a.userData.hd.position.y = l + 1.2; }
// stained glass texture
const glassTex = canvasTex(64, 160, (x, w, h) => {
  x.fillStyle = '#10141E'; x.fillRect(0, 0, w, h);
  const cols = ['#2F5BD8', '#C8324A', '#2F5BD8', '#E0A030', '#1E8F6A', '#7A3FC8'];
  for (let i = 0; i < 40; i++) { x.fillStyle = cols[i % cols.length]; x.fillRect(6 + (i % 4) * 13, 30 + Math.floor(i / 4) * 12.5, 12, 11.5); }
  x.beginPath(); x.moveTo(6, 30); x.quadraticCurveTo(6, 4, 32, 2); x.quadraticCurveTo(58, 4, 58, 30); x.fillStyle = '#C8324A'; x.fill();
});
const roseTex = canvasTex(256, 256, (x, w, h) => {
  x.fillStyle = '#10141E'; x.beginPath(); x.arc(128, 128, 126, 0, 7); x.fill();
  const cols = ['#2F5BD8', '#C8324A', '#E0A030', '#1E8F6A', '#7A3FC8', '#2F5BD8'];
  for (let r = 0; r < 4; r++) for (let i = 0; i < 16; i++) { const a0 = i / 16 * 6.283, a1 = (i + 0.85) / 16 * 6.283, r0 = 18 + r * 27, r1 = r0 + 24;
    x.beginPath(); x.arc(128, 128, r1, a0, a1); x.arc(128, 128, r0, a1, a0, true); x.fillStyle = cols[(i + r) % cols.length]; x.fill(); }
  x.fillStyle = '#E0A030'; x.beginPath(); x.arc(128, 128, 14, 0, 7); x.fill();
});
const glassM = () => new THREE.MeshBasicMaterial({ map: glassTex, toneMapped: false, side: THREE.DoubleSide, color: 0x9A9A9A });

// ================= the cathedral (metres, real proportions) =================
function cathedral() {
  const c = new THREE.Group(); const sm = stoneMat(0), lm = lam(LEAD);
  const G = n => { const g = new THREE.Group(); g.name = n; c.add(g); return g; };
  const apse = G('apse'), trans = G('trans'), nave = G('nave'), fac = G('fac'), tow = G('tow'), roof = G('roof'), spire = G('spire'), butt = G('butt'), win = G('win'), forestG = G('forest');
  // choir walls + apse (east end, built first)
  for (const s of [-1, 1]) { apse.add(box(26, 33, 1.2, sm, 31, 16.5, s * 6.5)); apse.add(box(26, 20, 1.2, sm, 31, 10, s * 19)); apse.add(box(26, 0.6, 12, lm, 31, 20.3, s * 13)); }
  const ap = mesh(new THREE.CylinderGeometry(6.5, 6.5, 33, 12, 1, true, 0, Math.PI), lam(STONE, { side: THREE.DoubleSide }), 44, 16.5, 0); apse.add(ap);
  const amb = mesh(new THREE.CylinderGeometry(19, 19, 20, 16, 1, true, 0, Math.PI), lam(STONE, { side: THREE.DoubleSide }), 44, 10, 0); apse.add(amb);
  const ambR = mesh(new THREE.RingGeometry(6.5, 19, 16, 1, 0, Math.PI), lam(LEAD, { side: THREE.DoubleSide }), 44, 20.3, 0); ambR.rotation.x = -Math.PI / 2; ambR.rotation.z = Math.PI / 2; ambR.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); apse.add(ambR);
  // transept
  trans.add(box(14, 33, 48, sm, 11, 16.5, 0));
  // nave (west part)
  for (const s of [-1, 1]) { nave.add(box(40, 33, 1.2, sm, -24, 16.5, s * 6.5)); nave.add(box(40, 20, 1.2, sm, -24, 10, s * 19)); nave.add(box(40, 0.6, 12, lm, -24, 20.3, s * 13)); }
  // west facade and towers
  fac.add(box(16, 45, 40, sm, -56, 22.5, 0));
  for (const s of [-1, 1]) { tow.add(box(14, 24, 14, sm, -56, 57, s * 12.5)); tow.add(box(14.6, 1, 14.6, lam(0x6E6A62), -56, 69.3, s * 12.5));
    for (const dz of [-3, 3]) { const o = box(0.3, 14, 2.6, basic(0x0A0C12), -63.1, 57, s * 12.5 + dz); tow.add(o); } }
  const rose = mesh(new THREE.CircleGeometry(5, 32), new THREE.MeshBasicMaterial({ map: roseTex, toneMapped: false, color: 0x9A9A9A }), -64.15, 30, 0); rose.rotation.y = -Math.PI / 2; fac.add(rose);
  const roseG = glow(0xE0B070, 16, 0.25); roseG.position.set(-65, 30, 0); fac.add(roseG);
  for (const z of [-12, 0, 12]) { const sh = new THREE.Shape(); sh.moveTo(-3, 0); sh.lineTo(-3, 7); sh.quadraticCurveTo(-3, 11, 0, 12.5); sh.quadraticCurveTo(3, 11, 3, 7); sh.lineTo(3, 0); sh.closePath();
    const p = mesh(new THREE.ShapeGeometry(sh), basic(0x0A0C12), -64.12, 0, z); p.rotation.y = -Math.PI / 2; fac.add(p); }
  const gal = box(0.4, 1.2, 38, lam(0x5A564E), -64.2, 19, 0); fac.add(gal);
  // roofs (lead)
  const tri = (wd, h) => { const s = new THREE.Shape(); s.moveTo(-wd / 2, 0); s.lineTo(wd / 2, 0); s.lineTo(0, h); s.closePath(); return s; };
  const nr = new THREE.ExtrudeGeometry(tri(14.4, 11), { depth: 92, bevelEnabled: false }); nr.rotateY(Math.PI / 2); nr.translate(-48, 33, 0); roof.add(new THREE.Mesh(nr, lm));
  const tr = new THREE.ExtrudeGeometry(tri(14.4, 11), { depth: 48, bevelEnabled: false }); tr.translate(11, 33, -24); roof.add(new THREE.Mesh(tr, lm));
  const ac = mesh(new THREE.ConeGeometry(7.2, 11, 12, 1, false, 0, Math.PI), lm, 44, 38.5, 0); roof.add(ac);
  // spire
  spire.add(mesh(new THREE.CylinderGeometry(2.2, 3.2, 8, 8), lm, 11, 48, 0)); spire.add(mesh(new THREE.ConeGeometry(2.6, 42, 8), lm, 11, 73, 0));
  // roof forest (oak trusses)
  const om = lam(OAK);
  for (let x = -46; x <= 42; x += 2.5) { const g = new THREE.Group(); g.position.set(x, 33, 0);
    for (const s of [-1, 1]) { const r = box(0.35, 13, 0.35, om, 0, 5.5, s * 3.5); r.rotation.x = s * 0.58; g.add(r); }
    g.add(box(0.35, 0.35, 14, om, 0, 0.3, 0)); g.add(box(0.3, 10.5, 0.3, om, 0, 5.4, 0)); g.add(box(0.3, 0.3, 7, om, 0, 5.5, 0)); forestG.add(g); }
  forestG.add(box(92, 0.4, 0.4, om, -2, 10.8 + 33, 0));
  // flying buttresses
  const xs = [-40, -31, -22, -13, 22, 31, 40];
  for (const x of xs) for (const s of [-1, 1]) {
    butt.add(box(2.4, 26, 2.4, sm, x, 13, s * 21.5)); butt.add(mesh(new THREE.ConeGeometry(1.6, 6, 4), sm, x, 29, s * 21.5));
    const a = V3(x, 29.5, s * 7.2), b = V3(x, 23.5, s * 20.3); const d = b.clone().sub(a); const arm = box(1.0, 1.2, d.length(), sm, 0, 0, 0);
    arm.position.copy(a.clone().add(b).multiplyScalar(0.5)); arm.lookAt(b); butt.add(arm);
    const a2 = V3(x, 22, s * 7.2), b2 = V3(x, 18.5, s * 20.3); const d2 = b2.clone().sub(a2); const arm2 = box(0.8, 1.0, d2.length(), sm, 0, 0, 0); arm2.position.copy(a2.clone().add(b2).multiplyScalar(0.5)); arm2.lookAt(b2); butt.add(arm2);
  }
  // stained glass windows (clerestory + aisles)
  const gm = glassM(); c.userData.glassM = gm; const rm = rose.material; c.userData.roseM = rm; c.userData.roseG = roseG;
  for (let x = -42; x <= 42; x += 4.5) { if (x > 3 && x < 19) continue; for (const s of [-1, 1]) {
    const w1 = mesh(new THREE.PlaneGeometry(2.4, 8), gm, x, 26.5, s * 7.15); win.add(w1);
    const w2 = mesh(new THREE.PlaneGeometry(2.2, 9), gm, x, 9.5, s * 19.65); win.add(w2); } }
  for (const s of [-1, 1]) { const rw = mesh(new THREE.CircleGeometry(4.5, 24), rm, 11, 24, s * 24.1); win.add(rw); }
  const winGlow = []; for (let x = -40; x <= 40; x += 9) for (const s of [-1, 1]) { const g = glow(0xF0B870, 9, 0.18); g.position.set(x, 18, s * 21); win.add(g); winGlow.push(g); }
  c.userData.winGlow = winGlow;
  c.userData.g = { apse, trans, nave, fac, tow, roof, spire, butt, win, forestG };
  return c;
}
function setBuilt(c, p) { // p 0..1 construction progress (east to west)
  const g = c.userData.g; const k = (a, b) => clamp((p - a) / (b - a));
  const grow = (o, v) => { o.visible = v > 0.001; o.scale.y = Math.max(0.001, v); };
  grow(g.apse, k(0, 0.35)); grow(g.trans, k(0.3, 0.55)); grow(g.nave, k(0.5, 0.75)); grow(g.fac, k(0.7, 0.88)); grow(g.tow, k(0.88, 1));
  g.roof.visible = g.spire.visible = g.butt.visible = g.win.visible = p >= 1; g.forestG.visible = false;
}
// medieval houses around (warm windows)
function town(scene, place, n) {
  const hm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), lam(0xB8A888), n), rm = new THREE.InstancedMesh(new THREE.ConeGeometry(0.75, 1, 4), lam(0x5A3A30), n);
  const d = new THREE.Object3D();
  for (let i = 0; i < n; i++) { const [x, y, z] = place(); const w = 7 + rnd() * 5, h = 8 + rnd() * 8, dp = 7 + rnd() * 4, ry = rnd() < 0.5 ? 0 : Math.PI / 2;
    d.position.set(x, y + h / 2, z); d.rotation.set(0, ry, 0); d.scale.set(w, h, dp); d.updateMatrix(); hm.setMatrixAt(i, d.matrix);
    d.position.set(x, y + h + 2.5, z); d.rotation.set(0, Math.PI / 4 + ry, 0); d.scale.set(w * 0.95, 5, dp * 0.95); d.updateMatrix(); rm.setMatrixAt(i, d.matrix);
    if (rnd() < 0.55) { const g = glow(0xFFC070, 3 + rnd() * 2, 0.75); g.userData.win = true; g.position.set(x + (rnd() - 0.5) * w * 0.6, y + 2 + rnd() * (h - 3), z + (rnd() < 0.5 ? -1 : 1) * dp * 0.52); scene.add(g); } }
  hm.instanceColor = null; scene.add(hm); scene.add(rm);
}

// ================= world: Ile de la Cite at night =================
const world = nightScene(0.0014);
const moonDir = V3(-0.55, 0.38, -0.75).normalize();
world.add(skyDome(3000)); const wStars = stars(2800), wMoon = moon(moonDir, 2600, 55); world.add(wStars); world.add(wMoon); nightLights(world, moonDir, 1.9);
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hW = (x, z) => { const e = (x / 200) ** 2 + (z / 62) ** 2; const isl = 2 - 9 * sstep(0.85, 1.2, e); const bank = -7 + 10 * sstep(115, 140, Math.abs(z)); return Math.max(isl, bank) + 0.3 * Math.sin(x * 0.05 + z * 0.07); };
world.add(terrain(1600, 200, hW, 0x23302A, 0x2A3A31));
const water = mesh(new THREE.PlaneGeometry(1600, 1600), std(0x18304E, { roughness: 0.25, metalness: 0.5 }), 0, -1.6, 0); water.rotation.x = -Math.PI / 2; world.add(water);
const cat = cathedral(); cat.position.y = 2; world.add(cat);
town(world, () => { let x, z; do { x = (rnd() - 0.5) * 1100; z = (rnd() < 0.5 ? -1 : 1) * (150 + rnd() * 350); } while (false); return [x, hW(x, z), z]; }, 420);
town(world, () => { let x, z; do { x = (rnd() < 0.5 ? -1 : 1) * (85 + rnd() * 90); z = (rnd() - 0.5) * 70; } while ((x / 200) ** 2 + (z / 62) ** 2 > 0.8 || x < 60); return [x, hW(x, z), z]; }, 28);
world.add(forest(1500, () => { const x = (rnd() - 0.5) * 1500, z = (rnd() < 0.5 ? -1 : 1) * (520 + rnd() * 250); return [x, hW(x, z), z]; }, 8, 14));
for (let i = 0; i < 10; i++) { const m = mountain(260 + rnd() * 120, 200 + rnd() * 120); m.position.set((rnd() - 0.5) * 2400, 60, -1100 - rnd() * 300); world.add(m); }
// construction props on the island
const crew = new THREE.Group(); world.add(crew); const wTorch = [];
for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; const p = person([0x8A3B2E, 0x3E5A7A, 0xC9B48A, 0x5A6B3A][i % 4]); p.position.set(30 + Math.cos(a) * 26, 2, Math.sin(a) * 24); p.rotation.y = -a; crew.add(p); if (i % 3 === 0) { const t = torch(); t.position.set(p.position.x + 0.8, 2, p.position.z + 0.6); crew.add(t); wTorch.push(t); } }
const scaf = new THREE.Group(); cat.add(scaf); const wm = lam(WOOD);
for (let x = 20; x <= 44; x += 4) for (const s of [-1, 1]) { scaf.add(box(0.3, 30, 0.3, wm, x, 15, s * 8.2)); for (let y = 6; y <= 28; y += 6) scaf.add(box(4, 0.25, 1.4, wm, x + 2, y, s * 8.6)); }
const fireL = new THREE.PointLight(0xFF7A2A, 0, 160, 1.2); fireL.position.set(0, 52, 0); world.add(fireL);
const flames = new THREE.Group(); world.add(flames);
for (let i = 0; i < 60; i++) { const f = mesh(new THREE.ConeGeometry(1.2 + rnd(), 5 + rnd() * 6, 6), basic(i % 2 ? 0xFF7A1A : 0xFFC247, { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); f.userData = { x: -40 + rnd() * 80, z: (rnd() - 0.5) * 8, o: rnd() }; flames.add(f); }
const lab = { y1163: label('1163'), y200: label('~200 YEARS'), m33: label('VAULT 33 m'), forest: label('"THE FOREST" · OAK'), lead: label('LEAD ROOF', '#C8D4EC'), open: label('REOPENED 2024'), glass: label('STAINED GLASS', '#9FD8FF'), fire: label('FIRE 2019', '#FF8A4A') };
Object.values(lab).forEach(l => world.add(l));
const dim = new THREE.Group(); world.add(dim);
dim.add(box(0.35, 33, 0.35, basic(0xFFD34D), -24, 2 + 16.5, -30)); for (const y of [0, 33]) dim.add(box(4, 0.35, 0.35, basic(0xFFD34D), -24, 2 + y, -30));
lab.m33.position.set(-24, 2 + 37, -30);
function worldReset() { setBuilt(cat, 1); scaf.visible = crew.visible = false; Object.values(lab).forEach(l => l.visible = false); dim.visible = false; fireL.intensity = 0; flames.visible = false; setGlass(1); cat.userData.g.roof.children.forEach(m => m.material.emissive && m.material.emissive.setRGB(0, 0, 0)); }
function setGlass(k) { cat.userData.glassM.color.setScalar(0.35 + 0.65 * k); cat.userData.roseM.color.setScalar(0.35 + 0.65 * k); cat.userData.winGlow.forEach(g => g.material.opacity = 0.05 + 0.25 * k); cat.userData.roseG.material.opacity = 0.1 + 0.25 * k; }
const sizeLabs = (cp, k = 0.03) => Object.values(lab).forEach(l => fixSize(l, cp, k));
const orbit = (a, r, h, c = V3(0, 20, 0)) => V3(c.x + Math.sin(a) * r, h, c.z - Math.cos(a) * r);

const dnW = dayNight(world, { r: 3000, stars: wStars, moon: wMoon });
function envAt(t) {
  const sg = (i) => (t - S[i].a) / ((i + 1 < S.length ? S[i + 1].a : DUR) - S[i].a);
  if (t < S[2].a - 0.12) return [lerp(0.55, 0.42, clamp(t / S[2].a)), 1];
  if (t < S[3].a - 0.12) { const x = lerp(0.22, 3.5, clamp(sg(2))); const k = 0.5 - 0.5 * Math.cos(2 * Math.PI * x); return [k, clamp(1 - Math.abs(k - 0.45) * 3)]; }
  if (t < S[5].a - 0.12) return [1, 0];
  if (t < S[6].a - 0.12) return [lerp(1, 0.85, clamp(sg(5))), lerp(0, 0.35, clamp(sg(5)))];
  if (t < S[11].a - 0.12) { const u = clamp(sg(10)); return [lerp(0.5, 0.02, ease(u)), lerp(0.9, 0.3, u)]; }
  if (t < S[12].a - 0.12) return [0, 0];
  const r = seg(t, wt(12, 'reopened') - 0.6, wt(12, 'reopened') + 1.4); return [0.55 * r, r];
}
const envW = (t, ex) => { const [k, w] = envAt(t); return dnW.set(k, w, ex); };
const envS = (t, ex) => { const [k, w] = envAt(t); return dnS.set(k, w, ex); };
const scenes = [];
// 0 hook: the finished cathedral, vault height
scenes.push({ from: 0, scene: world, update: (t, lt, u) => {
  worldReset(); setGlass(0.8);
  const t33 = wt(0, 'thirty'); dim.visible = t > t33 - 0.3; dim.scale.y = 1; dim.children.forEach(m => m.visible = true);
  fade(lab.m33, seg(t, t33 - 0.2, t33 + 0.4));
  const cp = orbit(lerp(-0.85, -0.55, ease(u)), lerp(230, 190, ease(u)), lerp(30, 42, u));
  sizeLabs(cp, 0.032);
  return { pos: cp, tgt: V3(-5, 30, 0), fov: 50, exposure: envW(t, 1.2) };
} });
// 1 title: facade, rose window, low angle push in
scenes.push({ from: 1, scene: world, update: (t, lt, u) => {
  worldReset();
  const cp = V3(lerp(-175, -140, ease(u)), 6, lerp(-40, -28, ease(u)));
  return { pos: cp, tgt: V3(-56, lerp(38, 44, u), 0), fov: 50, exposure: envW(t, 1.2) };
} });
// 2 1163: island, east end rises over the years
scenes.push({ from: 2, scene: world, update: (t, lt, u) => {
  worldReset(); crew.visible = true; scaf.visible = true;
  const t1 = wt(2, '1163'), t2 = wt(2, 'hundred');
  const p = lerp(0.05, 0.96, seg(t, t2 - 2.2, S[2].b + 0.2)); setBuilt(cat, p); scaf.visible = p < 0.6;
  crew.children.forEach((c, i) => { if (c.userData.legs) walkPose(c, t * 6 + i, 0.25); });
  wTorch.forEach((tc, i) => flicker(t, tc, i));
  lab.y1163.position.set(30, 48, 0); fade(lab.y1163, seg(t, t1 - 0.2, t1 + 0.3) * (1 - seg(t, t2 - 0.8, t2 - 0.4)));
  lab.y200.position.set(0, 82, 0); fade(lab.y200, seg(t, t2 - 0.3, t2 + 0.3));
  const cp = orbit(lerp(-0.35, -0.75, ease(u)), lerp(105, 135, ease(u)), lerp(42, 55, u), V3(5, 20, 0));
  sizeLabs(cp, 0.034);
  return { pos: cp, tgt: V3(lerp(25, 0, ease(u)), 18, 0), fov: 50, exposure: envW(t, 1.5) };
} });

// ================= building site (scenes 3, 4, 5) =================
const site = nightScene(0.005);
site.add(skyDome(1500)); const sStars = stars(1400), sMoon = moon(moonDir, 1300, 30); site.add(sStars); site.add(sMoon); nightLights(site, moonDir, 1.9);
const earth = lam(0x4A3A2A), grass = lam(0x23302A); const gmats = [earth, earth, grass, earth, earth, earth];
const gb = (x0, x1, z0, z1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 6, z1 - z0), gmats); m.position.set((x0 + x1) / 2, -3, (z0 + z1) / 2); site.add(m); };
gb(-400, -12, -400, 400); gb(12, 400, -400, 400); gb(-12, 12, 6, 400); gb(-12, 12, -400, -6);
site.add(box(24, 0.2, 12, lam(0x2E2620), 0, -6, 0));
town(site, () => { const a = rnd() * 6.283, r = 150 + rnd() * 200; return [Math.cos(a) * r, 0, Math.sin(a) * r]; }, 160);
const sc2 = cathedral(); sc2.position.set(10, 0, -75); setBuilt(sc2, 0.3); site.add(sc2);
const siteFire = new THREE.PointLight(0xFFB060, 70, 60, 1.4); const pitL = new THREE.PointLight(0xFFC080, 22, 30, 1.3); pitL.position.set(0, 3, 5); site.add(pitL); siteFire.position.set(0, 8, 18); site.add(siteFire);
const sTorch = []; const addT = (x, z) => { const t = torch(); t.position.set(x, 0, z); site.add(t); sTorch.push(t); };
// trench blocks
const tBlocks = []; const lim = lam(0x948E7E);
for (let L = 0; L < 5; L++) for (let i = 0; i < 12; i++) for (let j = 0; j < 5; j++) { const b = box(1.8, 0.9, 2.2, lam(new THREE.Color(0x948E7E).offsetHSL(0, 0, (rnd() - 0.5) * 0.12)), -10.45 + i * 1.9, -5.4 + L * 1.0, -4.6 + j * 2.3); b.userData.k = (L * 60 + i * 5 + j) / 300; site.add(b); tBlocks.push(b); }
const hanging = box(1.9, 0.95, 2.3, lim, 0, 0, 0); site.add(hanging);
const rope3 = mesh(new THREE.CylinderGeometry(0.04, 0.04, 1, 4), basic(0xC8A070), 0, 0, 0); site.add(rope3);
const shear = new THREE.Group(); site.add(shear); for (const s of [-1, 1]) { const p = box(0.35, 13, 0.35, lam(WOOD), 0, 6, s * 2.5); p.rotation.x = -s * 0.2; shear.add(p); } shear.position.set(2, 0, 0);
const trCrew = [person(0x8A3B2E), person(0x3E5A7A), person(0xC9B48A), person(0x5A6B3A)];
trCrew[0].position.set(-13.5, 0, -2); trCrew[1].position.set(13.5, 0, 2); trCrew[1].rotation.y = Math.PI; trCrew[2].position.set(-4, 0, 7.5); trCrew[2].rotation.y = Math.PI / 2; trCrew[3].position.set(6, 0, 7.5); trCrew[3].rotation.y = Math.PI / 2;
trCrew.forEach(p => site.add(p)); addT(-13, 7); addT(13, -7);
const sl = { lime: label('LIMESTONE'), deep: label('DEEP FOUNDATIONS', '#DDE6FF'), mark: label("MASON'S MARK"), tw: label('TREADWHEEL CRANE') };
Object.values(sl).forEach(l => site.add(l)); sl.lime.position.set(0, 3.5, 0); sl.deep.position.set(0, 6, 0);
// mason's bench (at x 40, z 30)
const MX = 40, MZ = 30;
site.add(box(2.4, 0.9, 1.1, lam(WOOD), MX, 0.45, MZ));
const markTex = canvasTex(128, 128, (x, w, h) => { x.strokeStyle = '#2A1E16'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(30, 100); x.lineTo(64, 24); x.lineTo(98, 100); x.moveTo(42, 72); x.lineTo(86, 72); x.moveTo(64, 24); x.lineTo(64, 8); x.stroke(); });
const mblock = box(1.2, 0.6, 0.6, lam(0xC8BFA8), MX, 1.2, MZ);
site.add(mblock);
const markM = new THREE.MeshBasicMaterial({ map: markTex, transparent: true, opacity: 0, depthWrite: false });
const mark = mesh(new THREE.PlaneGeometry(0.45, 0.45), markM, MX + 0.1, 1.2, MZ + 0.305); site.add(mark);
const mason = person(0x6A4A8A); mason.position.set(MX - 0.4, 0, MZ + 1.0); site.add(mason);
const mallet = new THREE.Group(); mallet.add(box(0.06, 0.4, 0.06, lam(WOOD), 0, -0.25, 0)); mallet.add(box(0.2, 0.14, 0.14, lam(0x6E4526), 0, -0.48, 0)); mason.userData.arms[1].add(mallet); mallet.position.y = -0.55;
const chisel = box(0.04, 0.3, 0.04, lam(0x777C88), 0, -0.7, 0); mason.userData.arms[0].add(chisel);
const chip = []; for (let i = 0; i < 14; i++) { const c = box(0.04, 0.04, 0.04, lam(0xDDD4C0), 0, 0, 0); c.userData = { v: V3((rnd() - 0.5) * 1.5, 1 + rnd() * 1.5, 0.5 + rnd()) }; site.add(c); chip.push(c); }
const done = []; for (let i = 0; i < 6; i++) { const b = box(1.2, 0.6, 0.6, lam(0xC8BFA8), MX + 2.2 + (i % 3) * 1.3, 0.3 + Math.floor(i / 3) * 0.6, MZ - 0.6); site.add(b); const m = mesh(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshBasicMaterial({ map: markTex, transparent: true }), b.position.x, b.position.y, MZ - 0.29); m.rotation.z = i * 1.1; site.add(m); done.push(m); }
addT(MX - 1.6, MZ + 0.4); sl.mark.position.set(MX + 0.2, 1.95, MZ);
const HIT = 0.6; window.HIT = HIT;
// treadwheel crane (at x -40, z 30)
const TX = -40, TZ = 30;
site.add(box(18, 14, 2.2, stoneMat(), TX + 3, 7, TZ - 6));
const wheel = new THREE.Group(); wheel.position.set(TX, 2.6, TZ); site.add(wheel);
for (const z of [-0.7, 0.7]) { const r = mesh(new THREE.TorusGeometry(2.3, 0.1, 6, 28), lam(WOOD), 0, 0, z); wheel.add(r); }
for (let i = 0; i < 8; i++) { const s = box(0.12, 4.6, 0.12, lam(WOOD), 0, 0, 0); s.rotation.z = i / 8 * Math.PI; for (const z of [-0.7, 0.7]) { const c = s.clone(); c.position.z = z; wheel.add(c); } }
for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; const tr = box(0.18, 0.06, 1.5, lam(0x9C6A3E), Math.cos(a) * 2.3, Math.sin(a) * 2.3, 0); tr.rotation.z = a; wheel.add(tr); }
site.add(box(0.3, 2.8, 0.3, lam(WOOD), TX, 1.3, TZ - 1)); site.add(box(0.3, 2.8, 0.3, lam(WOOD), TX, 1.3, TZ + 1));
const walker = person(0x3E5A7A); walker.position.set(TX, 0.35, TZ); walker.rotation.y = 0; site.add(walker);
const mast = new THREE.Group(); site.add(mast); mast.position.set(TX + 3, 0, TZ - 3.5);
mast.add(box(0.5, 17, 0.5, lam(WOOD), 0, 8.5, 0)); const jib = box(9, 0.45, 0.45, lam(WOOD), 2.5, 16.5, 0); mast.add(jib);
const brace = box(0.3, 6, 0.3, lam(WOOD), 1.5, 14, 0); brace.rotation.z = -0.6; mast.add(brace);
const lift = box(1.6, 0.8, 0.8, lam(0xC8BFA8), 0, 0, 0); site.add(lift);
const ropeA = mesh(new THREE.CylinderGeometry(0.04, 0.04, 1, 4), basic(0xC8A070)), ropeB = ropeA.clone(); site.add(ropeA); site.add(ropeB);
function ropeBetween(r, a, b) { const d = b.clone().sub(a); r.position.copy(a.clone().add(b).multiplyScalar(0.5)); r.scale.set(1, d.length(), 1); r.quaternion.setFromUnitVectors(Y, d.normalize()); }
addT(TX - 3, TZ + 2); sl.tw.position.set(TX + 3, 13.5, TZ + 1);
const dnS = dayNight(site, { r: 1500, stars: sStars, moon: sMoon });
function siteReset() { Object.values(sl).forEach(l => l.visible = false); sTorch.forEach((tc, i) => flicker(0, tc, i)); }

scenes.push({ from: 3, scene: site, update: (t, lt, u) => {
  siteReset(); sTorch.forEach((tc, i) => flicker(t, tc, i));
  const tf = wt(3, 'foundations'), tl = wt(3, 'limestone');
  const fill = seg(t, S[3].a + 0.4, S[3].b + 0.4) * 0.92;
  tBlocks.forEach(b => b.visible = b.userData.k < fill);
  const nk = tBlocks.find(b => b.userData.k >= fill) || tBlocks[tBlocks.length - 1];
  const dropK = (fill * 300) % 1; hanging.visible = true; hanging.position.set(nk.position.x, lerp(4, nk.position.y, ease(dropK)), nk.position.z);
  shear.visible = false; ropeBetween(rope3, V3(nk.position.x, 40, nk.position.z), hanging.position.clone().add(V3(0, 0.5, 0)));
  rope3.visible = hanging.visible;
  trCrew.forEach((p, i) => walkPose(p, i < 2 ? 0 : t * 5 + i, i < 2 ? 0 : 0.3));
  trCrew[0].userData.arms.forEach(a => a.rotation.x = -1.2 + 0.2 * Math.sin(t * 2)); trCrew[1].userData.arms.forEach(a => a.rotation.x = 1.2);
  fade(sl.deep, seg(t, tf - 0.2, tf + 0.3) * (1 - seg(t, tl - 0.6, tl - 0.2))); fade(sl.lime, seg(t, tl - 0.2, tl + 0.3));
  const cp = V3(lerp(-5, 4, ease(u)), lerp(23, 19, ease(u)), lerp(19, 16, ease(u)));
  fixSize(sl.lime, cp, 0.035); fixSize(sl.deep, cp, 0.035);
  return { pos: cp, tgt: V3(0, -4, -1), fov: 50, exposure: envS(t, 1.3) };
} });
scenes.push({ from: 4, scene: site, update: (t, lt, u) => {
  siteReset(); sTorch.forEach((tc, i) => flicker(t, tc, i));
  const tm = wt(4, 'mark');
  const ph = (lt % HIT) / HIT; const sw = ph < 0.75 ? lerp(0, -1.5, ease(ph / 0.75)) : lerp(-1.5, 0.2, (ph - 0.75) / 0.25);
  const { arms } = mason.userData; arms[1].rotation.set(0, 0, 0); arms[1].rotation.x = 0; arms[1].rotation.z = 0;
  arms[1].rotation.set(0, 0, 0.8 - sw * 0.9); arms[0].rotation.set(0, 0, 0.9);
  mason.rotation.y = Math.PI / 2; mason.position.set(MX - 0.1, 0, MZ + 1.05);
  const since = (lt % HIT) - 0.75 * HIT; chip.forEach(c => { const k = ((lt % HIT) / HIT); const tt = k * HIT; c.position.set(MX + 0.1 + c.userData.v.x * tt * 0.6, 1.3 + c.userData.v.y * tt - 4.9 * tt * tt, MZ + 0.35 + c.userData.v.z * tt * 0.6); c.visible = tt < 0.5; });
  markM.opacity = seg(t, tm - 0.8, tm + 0.3);
  fade(sl.mark, seg(t, tm - 0.1, tm + 0.4));
  const cp = V3(MX + lerp(4.2, 3.4, ease(u)), lerp(2.0, 1.9, u), MZ + lerp(2.8, 2.3, ease(u)));
  fixSize(sl.mark, cp, 0.035);
  return { pos: cp, tgt: V3(MX + 0.2, 1.2, MZ + 0.5), fov: 46, near: 0.05, exposure: envS(t, 1.4) };
} });
scenes.push({ from: 5, scene: site, update: (t, lt, u) => {
  siteReset(); sTorch.forEach((tc, i) => flicker(t, tc, i));
  wheel.rotation.z = -lt * 0.55; walkPose(walker, lt * 4.5, 0.45); walker.rotation.y = 0;
  const k = clamp(lt / (S[5].b - S[5].a + 0.5));
  const top = V3(TX + 3 + 6.5, 16.3, TZ - 3.5); const by = lerp(0.4, 14.6, ease(k)); const bx = top.x;
  lift.position.set(bx, by, TZ - 3.5 + (by > 14 ? -2.5 * seg(k, 0.92, 1) : 0)); lift.rotation.y = 0.2 * Math.sin(lt);
  ropeBetween(ropeA, V3(TX, 2.6, TZ - 0.8), V3(TX + 3, 16.5, TZ - 3.5)); ropeBetween(ropeB, top, lift.position.clone().add(V3(0, 0.4, 0)));
  const tt = wt(5, 'treadwheel'); fade(sl.tw, seg(t, tt - 0.2, tt + 0.3));
  const cp = V3(TX + lerp(3, 6, ease(u)), lerp(7, 10, ease(u)), TZ + lerp(28, 25, ease(u)));
  fixSize(sl.tw, cp, 0.033);
  return { pos: cp, tgt: V3(TX + 4.5, lerp(7.5, 9.5, ease(u)), TZ - 3), fov: 50, exposure: envS(t, 1.45) };
} });

// ================= studio: round vs pointed arch =================
const studio = new THREE.Scene(); studio.background = new THREE.Color(0x1C2638);
studio.add(new THREE.HemisphereLight(0x6A7FAC, 0x10141C, 1.5)); { const k = new THREE.DirectionalLight(0xFFF1DD, 2.2); k.position.set(2, 4, 5); studio.add(k); const r = new THREE.DirectionalLight(0x9DB4E8, 1.4); r.position.set(-3, 2, -3); studio.add(r); }
{ const g = new THREE.GridHelper(30, 60, 0x2E3E66, 0x1F2A44); studio.add(g); }
function archShape(span, th, pointed, ph) {
  const s = new THREE.Shape(), h = span / 2, N = 20;
  s.moveTo(-h - th, 0); s.lineTo(-h - th, ph);
  const outer = [], inner = [];
  if (!pointed) { for (let i = 0; i <= N; i++) { const a = Math.PI - Math.PI * i / N; outer.push([Math.cos(a) * (h + th), ph + Math.sin(a) * (h + th)]); inner.push([Math.cos(a) * h, ph + Math.sin(a) * h]); } }
  else { const side = (R) => { const L = []; const aE = Math.acos(-h / R); for (let i = 0; i <= N; i++) { const a = Math.PI - (Math.PI - aE) * i / N; L.push([h + Math.cos(a) * R, ph + Math.sin(a) * R]); } return L; };
    const lo = side(span + th), li = side(span); outer.push(...lo, ...lo.slice(0, -1).reverse().map(([x, y]) => [-x, y])); inner.push(...li, ...li.slice(0, -1).reverse().map(([x, y]) => [-x, y])); }
  outer.forEach(([x, y]) => s.lineTo(x, y)); s.lineTo(h + th, 0); s.lineTo(h, 0); s.lineTo(h, ph);
  inner.slice().reverse().forEach(([x, y]) => s.lineTo(x, y)); s.lineTo(-h, 0); s.closePath(); return s;
}
const arches = [[-4.2, false, 'ROUND'], [4.2, true, 'POINTED']].map(([x, p, n]) => {
  const g = new THREE.ExtrudeGeometry(archShape(5, 0.9, p, 3), { depth: 1.4, bevelEnabled: false, curveSegments: 4 }); g.translate(0, 0, -0.7);
  const m = new THREE.Mesh(g, lam(STONE)); m.position.x = x; studio.add(m);
  const l = label(n, '#FFFFFF'); l.position.set(x, -1.2, 1.2); studio.add(l);
  const load = arrow(0xFFD34D); studio.add(load); const ths = [arrow(0xFF6B4A), arrow(0xFF6B4A)]; ths.forEach(a => studio.add(a));
  return { x, p, l, load, ths };
});
const aLab = label('WEIGHT', '#FFD34D'); studio.add(aLab);
scenes.push({ from: 6, scene: studio, update: (t, lt, u) => {
  const tp = wt(6, 'pointed'), tw = wt(6, 'weight'), ts = wt(6, 'steeply');
  const cp = V3(lerp(-1.5, 0, ease(u)), 5, lerp(37, 34, ease(u)));
  arches.forEach(({ x, p, l, load, ths }, i) => {
    const apex = p ? 3 + Math.sqrt(5.9 * 5.9 - 2.5 * 2.5) : 3 + 3.4;
    const lk = seg(t, tw - 0.3, tw + 0.4); load.visible = lk > 0.01; setArrow(load, V3(x, apex + 4.2, 0), V3(0, -1, 0), 3.2 * lk, 0.25);
    const ang = p ? 0.32 : 0.75; const tk = seg(t, (p ? ts : tw) - 0.2, (p ? ts : tw) + 0.5);
    ths.forEach((a, s) => { const sg = s ? 1 : -1; a.visible = tk > 0.01; setArrow(a, V3(x + sg * 3.0, 3, 0.9), V3(sg * Math.sin(ang), -Math.cos(ang), 0), 3.4 * tk, 0.25); });
    fixSize(l, cp, 0.03); fade(l, i === 0 ? 1 : seg(t, tp - 0.3, tp + 0.2));
  });
  aLab.position.set(0, 11.5, 0); fade(aLab, seg(t, tw - 0.2, tw + 0.3)); fixSize(aLab, cp, 0.03);
  return { pos: cp, tgt: V3(0, 4.6, 0), fov: 50, exposure: 1.3, bloom: 0.4 };
} });

// ================= section through nave (scenes 7, 8, 9) =================
const sec = new THREE.Scene(); sec.background = new THREE.Color(0x1C2638);
sec.add(new THREE.HemisphereLight(0x6A7FAC, 0x10141C, 1.5)); { const k = new THREE.DirectionalLight(0xFFF1DD, 2.4); k.position.set(30, 40, 20); sec.add(k); const r = new THREE.DirectionalLight(0x9DB4E8, 1.4); r.position.set(-20, 20, -30); sec.add(r); }
{ const g = new THREE.GridHelper(160, 80, 0x2E3E66, 0x1F2A44); sec.add(g); }
sec.add(box(10, 0.6, 52, lam(0x2A3142), 0, -0.3, 0));
const DEP = 9; const ssm = lam(STONE);
const wallL = new THREE.Group(), wallR = new THREE.Group(); sec.add(wallL); sec.add(wallR);
for (const [g, s] of [[wallL, -1], [wallR, 1]]) { g.position.z = s * 6.5; g.add(box(DEP, 33, 1.4, ssm, 0, 16.5, 0)); }
for (const s of [-1, 1]) { sec.add(box(DEP, 20, 1.2, ssm, 0, 10, s * 19)); const r = box(DEP, 0.5, 13.4, lam(LEAD), 0, 20.6, s * 12.9); r.rotation.x = s * 0.18; sec.add(r); }
// vault shell (pointed), springing at 22.6, apex ~33
const SPR = 22.6, HALF = 6.0;
function pointedPts(r0) { const pts = []; const R = 2 * HALF + r0; const a0 = Math.acos(HALF / R); for (let i = 0; i <= 16; i++) { const a = Math.PI - (Math.PI - a0) * i / 16; pts.push([HALF + Math.cos(a) * R, SPR + Math.sin(a) * R]); } return pts; }
const vs = new THREE.Shape(); { const o = pointedPts(0.7), n = pointedPts(0); vs.moveTo(o[0][0], o[0][1]); o.forEach(p => vs.lineTo(p[0], p[1])); o.slice().reverse().forEach(p => vs.lineTo(-p[0], p[1])); n.forEach(p => vs.lineTo(-p[0], p[1])); n.slice().reverse().forEach(p => vs.lineTo(p[0], p[1])); }
const vg = new THREE.ExtrudeGeometry(vs, { depth: DEP - 0.2, bevelEnabled: false }); vg.translate(0, 0, -(DEP - 0.2) / 2); vg.rotateY(Math.PI / 2);
const vault = new THREE.Mesh(vg, lam(0xA29E94, { transparent: true })); sec.add(vault);
const ribs = new THREE.Group(); sec.add(ribs); const ribM = basic(0xE8DCC0);
const prof = s => SPR + 10.4 * Math.sin(Math.PI * s) ** 0.75;
for (const x of [-DEP / 2 + 0.3, DEP / 2 - 0.3]) { const pts = []; for (let i = 0; i <= 30; i++) { const s = i / 30; pts.push(V3(x, prof(s) - 0.3, lerp(-HALF, HALF, s))); } ribs.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.35, 6), ribM)); }
for (const sg of [-1, 1]) { const pts = []; for (let i = 0; i <= 30; i++) { const s = i / 30; pts.push(V3(sg * lerp(-DEP / 2 + 0.3, DEP / 2 - 0.3, s), prof(s) - 0.5, lerp(-HALF, HALF, s))); } ribs.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.3, 6), ribM)); }
const cent = new THREE.Group(); sec.add(cent); const cw = lam(WOOD);
for (const x of [-DEP / 2 + 0.3, DEP / 2 - 0.3, 0]) { for (let i = 0; i < 12; i++) { const s0 = i / 12, s1 = (i + 1) / 12; const a = V3(x, prof(s0) - 0.9, lerp(-HALF, HALF, s0)), b = V3(x, prof(s1) - 0.9, lerp(-HALF, HALF, s1)); const m = box(0.3, 0.3, a.distanceTo(b) + 0.1, cw, 0, 0, 0); m.position.copy(a.clone().add(b).multiplyScalar(0.5)); m.lookAt(b); cent.add(m); }
  for (const z of [-4, -1.5, 1.5, 4]) cent.add(box(0.25, prof((z + HALF) / 12) - 0.9 - 20, 0.25, cw, x, 20 + (prof((z + HALF) / 12) - 0.9 - 20) / 2, z)); }
cent.add(box(DEP, 0.4, 12, cw, 0, 20, 0));
// flying buttresses in section
const fb = new THREE.Group(); sec.add(fb);
for (const s of [-1, 1]) {
  fb.add(box(DEP * 0.4, 26, 2.6, ssm, 0, 13, s * 21.6)); fb.add(mesh(new THREE.ConeGeometry(1.8, 6, 4), ssm, 0, 29, s * 21.6));
  for (const [ya, yb, th] of [[29.5, 23.5, 1.3], [22.5, 18.5, 1.0]]) { const a = V3(0, ya, s * 7.2), b = V3(0, yb, s * 20.3); const m = box(DEP * 0.3, th, a.distanceTo(b), ssm, 0, 0, 0); m.position.copy(a.clone().add(b).multiplyScalar(0.5)); m.lookAt(b); fb.add(m); }
}
const pushA = [arrow(0xFF4D5E), arrow(0xFF4D5E)], flowA = [arrow(0xFFD34D), arrow(0xFFD34D), arrow(0xFFD34D), arrow(0xFFD34D)];
[...pushA, ...flowA].forEach(a => sec.add(a));
const secL = { frames: label('WOODEN FRAME'), ribs: label('STONE RIBS', '#E8DCC0'), vault: label('VAULT 33 m'), push: label('SIDEWAYS PUSH', '#FF6B7A'), fb: label('FLYING BUTTRESS') };
Object.values(secL).forEach(l => sec.add(l));
function secState(s) { Object.values(secL).forEach(l => l.visible = false); [...pushA, ...flowA].forEach(a => a.visible = false); fb.visible = s === 9; wallL.rotation.x = 0; wallR.rotation.x = 0; }
scenes.push({ from: 7, scene: sec, update: (t, lt, u) => {
  secState(7);
  const tf = wt(7, 'frames'), tr = wt(7, 'ribs'), tv = wt(7, 'vaults');
  const ck = seg(t, tf - 0.8, tf + 0.4); cent.visible = ck > 0.01; cent.scale.y = Math.max(0.01, ck); cent.position.y = 0;
  const rk = seg(t, tr - 0.5, tr + 0.9); ribs.visible = rk > 0.01; ribs.children.forEach(r => r.geometry.setDrawRange(0, Math.floor(rk * r.geometry.index.count / 3) * 3));
  const vk = seg(t, tv - 0.6, tv + 0.4); vault.visible = vk > 0.01; vault.material.opacity = vk; vault.material.depthWrite = vk > 0.9;
  secL.frames.position.set(6, 17.5, 0); fade(secL.frames, seg(t, tf - 0.2, tf + 0.3) * (1 - seg(t, tr - 0.5, tr - 0.2)));
  secL.ribs.position.set(6, 36, 0); fade(secL.ribs, seg(t, tr - 0.2, tr + 0.3) * (1 - seg(t, tv - 0.4, tv - 0.1)));
  secL.vault.position.set(6, 36, 0); fade(secL.vault, seg(t, tv - 0.1, tv + 0.3));
  const cp = V3(lerp(34, 30, ease(u)), lerp(12, 20, ease(u)), lerp(22, 18, ease(u)));
  Object.values(secL).forEach(l => fixSize(l, cp, 0.033));
  return { pos: cp, tgt: V3(0, lerp(24, 27, u), 0), fov: 50, exposure: 1.3, bloom: 0.45 };
} });
scenes.push({ from: 8, scene: sec, update: (t, lt, u) => {
  secState(8); cent.visible = false; ribs.visible = true; ribs.children.forEach(r => r.geometry.setDrawRange(0, Infinity)); vault.visible = true; vault.material.opacity = 1; vault.material.depthWrite = true;
  const tsw = wt(8, 'sideways'), to = wt(8, 'outward');
  const pk = seg(t, tsw - 0.4, tsw + 0.4); const tilt = 0.05 * seg(t, to - 0.5, to + 0.6) + 0.006 * Math.sin(t * 9) * seg(t, to - 0.5, to);
  wallL.rotation.x = -tilt; wallR.rotation.x = tilt;
  pushA.forEach((a, i) => { const s = i ? 1 : -1; a.visible = pk > 0.01; setArrow(a, V3(DEP / 2 + 0.6, SPR + 1.5, s * 7.5), V3(0, -0.15, s), 9 * pk, 0.6); });
  vault.position.y = -tilt * 30; ribs.position.y = vault.position.y;
  secL.push.position.set(DEP / 2 + 1, SPR + 8, 0); fade(secL.push, seg(t, tsw - 0.2, tsw + 0.3));
  const cp = V3(lerp(86, 92, u), 26, lerp(24, 20, u));
  Object.values(secL).forEach(l => fixSize(l, cp, 0.03));
  return { pos: cp, tgt: V3(0, 19, 0), fov: 50, exposure: 1.3, bloom: 0.45 };
} });
scenes.push({ from: 9, scene: sec, update: (t, lt, u) => {
  secState(9); cent.visible = false; ribs.visible = true; vault.visible = true; vault.position.y = 0; ribs.position.y = 0;
  const tb = wt(9, 'buttresses'), tc = wt(9, 'catch'), tg = wt(9, 'ground');
  const bk = seg(t, tb - 1.0, tb + 0.3); fb.scale.set(1, 1, 1); fb.children.forEach((m, i) => m.visible = bk > (i % 4) * 0.2);
  const tilt = 0.05 * (1 - seg(t, tb - 0.2, tc + 0.4)); wallL.rotation.x = -tilt; wallR.rotation.x = tilt;
  const pk = seg(t, tc - 0.4, tc + 0.4), gk = seg(t, tg - 1.4, tg + 0.2);
  [-1, 1].forEach((s, i) => {
    const a = flowA[i * 2], b = flowA[i * 2 + 1];
    a.visible = pk > 0.01; setArrow(a, V3(DEP / 2 + 0.8, 30, s * 7.4), V3(0, -6, s * 13), 13 * pk, 0.5);
    b.visible = gk > 0.01; setArrow(b, V3(DEP / 2 + 0.8, 25, s * 21.6), V3(0, -1, 0), 22 * gk, 0.5);
  });
  secL.fb.position.set(DEP / 2 + 1, 36, 14); fade(secL.fb, seg(t, tb - 0.2, tb + 0.3));
  const cp = V3(lerp(92, 80, ease(u)), lerp(26, 22, u), lerp(20, 30, ease(u)));
  Object.values(secL).forEach(l => fixSize(l, cp, 0.03));
  return { pos: cp, tgt: V3(0, 18, 0), fov: 50, exposure: 1.3, bloom: 0.45 };
} });
// 10 stained glass: flank of the cathedral
scenes.push({ from: 10, scene: world, update: (t, lt, u) => {
  worldReset(); const tg = wt(10, 'glass'); setGlass(0.35 + 0.65 * seg(t, tg - 0.8, tg + 0.5));
  lab.glass.position.set(-10, 40, -24); fade(lab.glass, seg(t, tg - 0.2, tg + 0.3));
  const cp = V3(lerp(-75, -35, ease(u)), lerp(14, 20, u), -62);
  sizeLabs(cp, 0.032);
  return { pos: cp, tgt: V3(lerp(-10, 15, ease(u)), 22, 0), fov: 50, exposure: envW(t, 1.2) };
} });
// 11 the forest and the lead roof
scenes.push({ from: 11, scene: world, update: (t, lt, u) => {
  worldReset(); const g = cat.userData.g; const tf = wt(11, 'forest'), tl = wt(11, 'lead');
  g.forestG.visible = true; const lk = seg(t, tl - 0.4, tl + 0.6);
  g.roof.visible = lk > 0.01; g.roof.scale.set(1, 1, 1); g.roof.children.forEach(m => { m.material.transparent = lk < 1; m.material.opacity = lk; });
  g.forestG.children.forEach((c, i) => c.visible = i / g.forestG.children.length < seg(t, S[11].a + 0.1, tf));
  lab.forest.position.set(-10, 62, 0); fade(lab.forest, seg(t, tf - 0.2, tf + 0.3) * (1 - seg(t, tl - 0.3, tl)));
  lab.lead.position.set(-10, 62, 0); fade(lab.lead, seg(t, tl - 0.1, tl + 0.4));
  const cp = V3(lerp(-95, -70, ease(u)), lerp(70, 62, u), lerp(-55, -45, ease(u)));
  sizeLabs(cp, 0.033);
  return { pos: cp, tgt: V3(-8, 38, 0), fov: 50, exposure: envW(t, 1.2) };
} });
// 12 fire 2019, rebuilt, reopened 2024
scenes.push({ from: 12, scene: world, update: (t, lt, u) => {
  worldReset(); const g = cat.userData.g; const tf = wt(12, 'fire'), tr = wt(12, 'rebuilt'), to = wt(12, 'reopened');
  const fk = seg(t, tf - 0.4, tf + 0.2) * (1 - seg(t, tr - 0.5, tr + 0.1));
  fireL.intensity = fk * (200 + 60 * Math.sin(t * 17)); flames.visible = fk > 0.02;
  flames.children.forEach(f => { const k = (t * 0.9 + f.userData.o) % 1; f.position.set(f.userData.x, 45 + k * 14, f.userData.z); f.scale.setScalar(fk * (1 - k)); f.material.opacity = 0.85 * (1 - k); });
  const rb = seg(t, tr - 0.2, to - 0.2);
  g.roof.visible = fk < 0.5 && rb > 0.97; g.spire.visible = rb > 0.97 || fk < 0.02 && t < tf;
  g.forestG.visible = rb > 0.02 && !g.roof.visible; g.forestG.children.forEach((c, i) => c.visible = i / g.forestG.children.length < rb);
  lab.fire.position.set(0, 75, 0); fade(lab.fire, fk);
  lab.open.position.set(0, 100, 0); fade(lab.open, seg(t, to - 0.1, to + 0.4));
  setGlass(1);
  const cp = orbit(lerp(-0.2, -0.75, ease(u)), lerp(170, 240, ease(u)), lerp(55, 45, u));
  sizeLabs(cp, 0.032);
  return { pos: cp, tgt: V3(0, 35, 0), fov: 50, exposure: envW(t, 1.2) };
} });

runtime(scenes, timing, script, { duration: DUR, exposure: 1.45 });
window.DUR = DUR;
