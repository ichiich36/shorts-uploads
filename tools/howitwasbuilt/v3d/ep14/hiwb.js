// Ep 14 "How Chichen Itza Was Built" im 3D-Stil mit Tag-Nacht-Verlauf.
// Ton: fertiger Mix der 2D-Fassung (gleiche Stimme, gleiche Zeiten) -> alle Ereignisse kommen aus events.json (= score.js der 2D-Fassung).
import { THREE, W, H, PAL, rnd, reseed, clamp, ease, easeOut, seg, lerp, V3, vlerp, glow, textSprite, canvasTex,
  lam, std, basic, mesh, skyDome, stars, moon, nightLights, terrain, mountain, forest, person, walkPose, torch, flicker,
  runtime, nightScene } from '../core.js';
import { dayNight } from '../daynight.js';

const timing = await (await fetch('timing.json')).json();
const script = await (await fetch('script.json')).json();
const E = await (await fetch('events.json')).json();
const DUR = E.DURATION;
const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const wt = (s, w, n = 0) => { const ws = timing.words.filter(x => x.s === s && norm(x.w).startsWith(norm(w))); return (ws[n] || ws[0] || { a: timing.sents[s].a }).a; };
const SH = Object.fromEntries(E.shots.map(s => [s.name, s]));
const Y = V3(0, 1, 0);
const LIME = 0xBDB39C, STEP = 0xCFC6B0, WOOD = 0x7A5232, SKIN = 0x8A5A3C, CLOTH = 0xE6DCC4, JADE = 0x2FB57A, RED = 0xB8323A;
reseed(14);
function fixSize(sp, camPos, k) { const w = new THREE.Vector3(); sp.getWorldPosition(w); const d = w.distanceTo(camPos); const r = sp.userData.r || (sp.userData.r = sp.scale.x / sp.scale.y); sp.scale.set(d * k * r, d * k, 1); }
const label = (s, color = '#FFD34D') => textSprite(s, { size: 1, color });
const box = (w, h, d, mat, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z);
// label that pops in on a stamp time (the 2D mix has a thwack there) and fades out at t1
function show(sp, t, t0, t1, cp, k = 0.032) {
  const a = clamp((t - t0 + 0.03) / 0.08) * (1 - clamp((t - t1) / 0.25)); sp.visible = a > 0.01; sp.material.opacity = a;
  if (!sp.visible) return; fixSize(sp, cp, k); const p = 1 + 0.35 * (1 - clamp((t - t0) / 0.18)); sp.scale.multiplyScalar(p);
}
// place a sprite at screen position (x, y in -1..1) in front of the camera
function hud(sp, cp, tgt, fov, x, y, D = 30) {
  const f = tgt.clone().sub(cp).normalize(), r = f.clone().cross(Y).normalize(), u = r.clone().cross(f);
  const th = Math.tan(fov * Math.PI / 360) * D;
  sp.position.copy(cp).addScaledVector(f, D).addScaledVector(r, x * th * W / H).addScaledVector(u, y * th);
}
function ropeBetween(r, a, b) { const d = b.clone().sub(a); r.position.copy(a.clone().add(b).multiplyScalar(0.5)); r.scale.set(1, d.length(), 1); r.quaternion.setFromUnitVectors(Y, d.normalize()); }

// ---------- jungle trees (instanced, broadleaf) ----------
function jungleGeo() {
  const parts = [], cols = [];
  const add = (g, c) => { g = g.toNonIndexed(); parts.push(g); cols.push(c); };
  { const g = new THREE.CylinderGeometry(0.12, 0.2, 2.4, 5); g.translate(0, 1.2, 0); add(g, new THREE.Color(0x3A2A1E)); }
  for (const [r, x, y, z, l] of [[1.3, 0, 2.9, 0, 1.0], [0.95, 0.7, 2.5, 0.3, 0.9], [0.9, -0.6, 2.6, -0.4, 0.85], [0.8, 0.1, 3.6, 0.1, 1.1]]) { const g = new THREE.IcosahedronGeometry(r, 0); g.scale(1, 0.72, 1); g.translate(x, y, z); add(g, new THREE.Color(1, 1, 1).multiplyScalar(l)); }
  let n = 0; parts.forEach(g => n += g.attributes.position.count);
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
  parts.forEach((g, i) => { pos.set(g.attributes.position.array, o * 3); for (let k = 0; k < g.attributes.position.count; k++) col.set([cols[i].r, cols[i].g, cols[i].b], (o + k) * 3); o += g.attributes.position.count; });
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.BufferAttribute(pos, 3)); m.setAttribute('color', new THREE.BufferAttribute(col, 3)); m.computeVertexNormals(); return m;
}
const JG = jungleGeo();
function jungle(n, place, sMin = 3, sMax = 6) {
  const im = new THREE.InstancedMesh(JG, lam(0xffffff, { vertexColors: true }), n); const d = new THREE.Object3D(); const base = new THREE.Color(0x2E6A3A); let k = 0, tries = 0;
  while (k < n && tries < n * 20) { tries++; const p = place(); if (!p) continue; const s = sMin + rnd() * (sMax - sMin);
    d.position.set(p[0], p[1] - 0.2, p[2]); d.rotation.y = rnd() * 6.28; d.scale.set(s * (0.8 + rnd() * 0.4), s, s * (0.8 + rnd() * 0.4)); d.updateMatrix(); im.setMatrixAt(k, d.matrix);
    im.setColorAt(k, base.clone().offsetHSL((rnd() - 0.5) * 0.06, (rnd() - 0.5) * 0.15, (rnd() - 0.5) * 0.08)); k++; }
  im.count = k; return im;
}
const maya = (c = CLOTH) => { const p = person(c, SKIN); const hair = mesh(new THREE.IcosahedronGeometry(0.18, 0), lam(0x15110E), 0, 1.74, 0); hair.scale.set(1, 0.6, 1); p.add(hair); return p; };

// side wall of a stair projection, in (z, y): under the slope down to the ground
function wallShape(half, Ht) { const sh = new THREE.Shape(); sh.moveTo(half - 2, 0); sh.lineTo(half + Ht, 0); sh.lineTo(half - 2, Ht + 2); sh.closePath(); return sh; }
// ================= El Castillo (metres, real proportions: base 55.3, 9 terraces, 24 m + temple, 4 x 91 steps) =================
function pyramid({ B = 55.3, Ht = 24, n = 9, top = 19.3, sw = 8.6, color = LIME, stepColor = STEP, temple = true, steps = true } = {}) {
  const g = new THREE.Group(); const mats = [];
  const M = c => { const m = lam(c); mats.push(m); return m; };
  const tm = M(color), tm2 = M(new THREE.Color(color).offsetHSL(0, 0, -0.06).getHex()), sm = M(stepColor), dark = M(0x15161A);
  const h = Ht / n, inset = (B / 2 - top / 2) / n; const terr = [];
  for (let i = 0; i < n; i++) {
    const hb = B / 2 - i * inset, ht = hb - inset * 0.32;
    const geo = new THREE.CylinderGeometry(ht * Math.SQRT2, hb * Math.SQRT2, h * 0.82, 4, 1); geo.rotateY(Math.PI / 4); geo.translate(0, h * 0.41, 0);
    const tr = new THREE.Group(); tr.position.y = i * h; g.add(tr);
    tr.add(new THREE.Mesh(geo, tm));
    const band = new THREE.CylinderGeometry(ht * Math.SQRT2 * 1.005, ht * Math.SQRT2 * 1.005, h * 0.18, 4, 1); band.rotateY(Math.PI / 4); band.translate(0, h * 0.91, 0); tr.add(new THREE.Mesh(band, tm2));
    terr.push(tr);
  }
  const half = top / 2, run = Ht / 91, L = Ht * Math.SQRT2, stairs = [], balu = [];
  if (steps) for (let k = 0; k < 4; k++) {
    const sg = new THREE.Group(); sg.rotation.y = k * Math.PI / 2; g.add(sg);
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), sm, 91); const d = new THREE.Object3D();
    for (let s = 0; s < 91; s++) { const hh = (s + 1) * run; d.position.set(0, hh / 2, half + Ht - (s + 0.5) * run); d.scale.set(sw, hh, run * 1.02); d.updateMatrix(); im.setMatrixAt(s, d.matrix); im.setColorAt(s, new THREE.Color(0xffffff)); }
    sg.add(im); stairs.push(im);
    for (const s of [-1, 1]) { const b = box(0.9, 1.7, L + 1.2, tm2, s * (sw / 2 + 0.45), Ht / 2 + 0.2, half + Ht / 2); b.rotation.x = Math.PI / 4; sg.add(b); balu.push(b);
      const wg = new THREE.ExtrudeGeometry(wallShape(half, Ht), { depth: 0.9, bevelEnabled: false }); wg.rotateY(-Math.PI / 2);
      const wm = new THREE.Mesh(wg, tm); wm.position.x = s * (sw / 2) + (s > 0 ? 0.9 : 0); sg.add(wm); balu.push(wm); }
  }
  let tmp = null;
  if (temple) { tmp = new THREE.Group(); tmp.position.y = Ht; g.add(tmp);
    tmp.add(box(13, 6, 13, tm, 0, 3, 0)); tmp.add(box(14, 0.9, 14, tm2, 0, 6.2, 0)); tmp.add(box(13.4, 0.5, 13.4, tm2, 0, 4.6, 0));
    for (let k = 0; k < 4; k++) { const dg = new THREE.Group(); dg.rotation.y = k * Math.PI / 2; tmp.add(dg);
      for (const x of k === 2 ? [-3.2, 0, 3.2] : [0]) dg.add(box(1.8, 3.4, 0.1, dark, x, 1.7, 6.52)); } }
  g.userData = { terr, stairs, balu, temple: tmp, mats, h, n, run, half, Ht, sw };
  return g;
}
function setBuilt(p, x) { // x = number of terraces built (fraction allowed), stairs follow the height
  const { terr, stairs, balu, temple, h, n, run, Ht } = p.userData; const y = x * h;
  terr.forEach((tr, i) => { const k = clamp(x - i); tr.visible = k > 0.001; tr.scale.y = Math.max(0.001, k); });
  stairs.forEach(im => { im.count = Math.max(0, Math.min(91, Math.floor(y / run))); });
  balu.forEach(b => b.visible = x >= n - 0.001); if (temple) temple.visible = x >= n;
}
function setOpacity(p, o) { p.userData.mats.forEach(m => { const tr = o < 0.999; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = o; m.depthWrite = o > 0.9; }); }
function stairColor(p, fn) { p.userData.stairs.forEach((im, k) => { for (let s = 0; s < 91; s++) im.setColorAt(s, fn(k, s)); im.instanceColor.needsUpdate = true; }); }
const WHITE = new THREE.Color(0xffffff), HI = new THREE.Color(0xFFD34D).multiplyScalar(1.15);

// serpent head (Kukulcan) at the foot of a balustrade, facing +z of its parent
function serpentHead(mat) {
  const g = new THREE.Group(); const m = mat, dk = lam(0x1A1416), tooth = lam(0xE8E0CC);
  g.add(box(1.9, 1.0, 2.4, m, 0, 1.55, 0)); // upper jaw / head
  g.add(box(1.7, 0.45, 2.0, m, 0, 0.45, 0.15)); // lower jaw
  g.add(box(1.5, 0.6, 0.2, dk, 0, 0.98, 1.05)); // open mouth
  for (let i = 0; i < 5; i++) { const t = mesh(new THREE.ConeGeometry(0.1, 0.35, 4), tooth, -0.6 + i * 0.3, 0.88, 1.1); t.rotation.x = Math.PI; g.add(t); }
  for (const s of [-1, 1]) { g.add(box(0.36, 0.36, 0.12, dk, s * 0.55, 1.75, 1.22)); const b = box(0.6, 0.5, 1.2, m, s * 0.75, 2.15, -0.1); b.rotation.z = s * 0.3; g.add(b); }
  g.add(box(0.7, 0.45, 0.35, m, 0, 1.9, 1.3)); // snout
  for (let i = 0; i < 5; i++) { const f = box(0.25, 0.9, 0.12, m, -0.8 + i * 0.4, 2.5, -0.9); f.rotation.x = -0.4; g.add(f); } // feathers
  return g;
}
// equinox light triangles on the outer face of a balustrade (built in the stair group frame)
function lightSerpent(p) {
  const { half, Ht, sw } = p.userData; const g = new THREE.Group(); g.rotation.y = Math.PI; // north stair, local +x = west
  const X = sw / 2 + 0.9;
  const shade = new THREE.Mesh(new THREE.ShapeGeometry(wallShape(half, Ht)), new THREE.MeshBasicMaterial({ color: 0x2A241E, transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide }));
  shade.geometry.rotateY(-Math.PI / 2); shade.position.x = X + 0.02; g.add(shade);
  const tris = [];
  for (let i = 0; i < 7; i++) {
    const s = 0.07 + i * 0.13, z = half + Ht * s, y = Ht * (1 - s) - 1.5; // along the slope, top -> bottom
    const sh = new THREE.Shape(); sh.moveTo(-2.4, 1.1); sh.lineTo(2.4, 1.1); sh.lineTo(0, -1.4); sh.closePath();
    const geo = new THREE.ShapeGeometry(sh); geo.rotateZ(Math.PI / 4); geo.rotateY(-Math.PI / 2);
    const tr = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xFFE2A0, toneMapped: false, side: THREE.DoubleSide, transparent: true, depthWrite: false }));
    tr.position.set(X + 0.04, y, z); g.add(tr); tris.push(tr);
  }
  g.userData = { tris, shade }; return g;
}

// ================= world: the plaza in the jungle =================
const world = nightScene(0.0016);
const moonDir = V3(0.45, 0.42, 0.78).normalize();
world.add(skyDome(3000)); const wStars = stars(2800), wMoon = moon(moonDir, 2600, 55); world.add(wStars); world.add(wMoon); nightLights(world, moonDir, 1.9);
const hW = (x, z) => { const r = Math.hypot(x, z); return r < 110 ? 0 : 0.6 * Math.sin(x * 0.03) * Math.cos(z * 0.025) * clamp((r - 110) / 80) + 0.3 * Math.sin(x * 0.11 + z * 0.07); };
world.add(terrain(1800, 180, hW, 0x4E5A34, 0x58653A));
world.add(mesh(new THREE.CircleGeometry(95, 40).rotateX(-Math.PI / 2), lam(0x7E7A5E), 0, 0.05, 0));
world.add(jungle(2600, () => { const a = rnd() * 6.283, r = 115 + Math.pow(rnd(), 0.7) * 650; return [Math.cos(a) * r, hW(Math.cos(a) * r, Math.sin(a) * r), Math.sin(a) * r]; }, 3.6, 6));
const castle = pyramid(); world.add(castle);
const inner = pyramid({ B: 33, Ht: 17, top: 10, sw: 5, color: 0xC79A70, stepColor: 0xD8B28A, temple: false }); world.add(inner);
inner.add(box(8, 4.5, 7, lam(0xC79A70), 0, 17 + 2.25, 0)); inner.add(box(2, 2.6, 0.1, lam(0x15161A), 0, 17 + 1.3, -3.52));
const heads = []; { const sg = new THREE.Group(); sg.rotation.y = Math.PI; castle.add(sg); const { half, Ht, sw } = castle.userData;
  for (const s of [-1, 1]) { const hd = serpentHead(castle.userData.mats[1]); hd.position.set(s * (sw / 2 + 0.45), 0, half + Ht + 1.0); sg.add(hd); heads.push(hd); } }
const ls = lightSerpent(castle); castle.add(ls);
const platGlow = mesh(new THREE.PlaneGeometry(19.3, 19.3).rotateX(-Math.PI / 2), basic(0xFFD34D, { transparent: true, opacity: 0, depthWrite: false }), 0, 24.05, 0); castle.add(platGlow);
// visitors / clapper and torches at the foot of the north stair
const clapper = maya(0x3E5A7A); clapper.position.set(-1.0, 0, -40.5); clapper.rotation.y = -Math.PI / 2; world.add(clapper);
const wT = []; for (const [x, z] of [[-7, -38], [7, -38], [-20, -30], [20, -30]]) { const t = torch(); t.position.set(x, 0, z); world.add(t); wT.push(t); }
const clapFlash = glow(0xFFFFFF, 1.4, 0); world.add(clapFlash);
const rings = []; for (let i = 0; i < 4; i++) { const r = mesh(new THREE.TorusGeometry(1, 0.06, 6, 40), basic(0xBFE6FF, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); world.add(r); rings.push(r); }
// quetzal: real size (body ~0.35 m, tail ~0.65 m) -> small, with glow + label
const quetzal = new THREE.Group(); world.add(quetzal);
{ const b = mesh(new THREE.IcosahedronGeometry(0.16, 1), lam(0x1E9A5A), 0, 0, 0); b.scale.set(1.5, 1, 1); quetzal.add(b);
  const belly = mesh(new THREE.IcosahedronGeometry(0.12, 0), lam(0xC8323A), 0.02, -0.07, 0); belly.scale.set(1.3, 0.8, 0.9); quetzal.add(belly);
  quetzal.add(mesh(new THREE.IcosahedronGeometry(0.1, 0), lam(0x1E9A5A), 0.24, 0.09, 0));
  quetzal.add(mesh(new THREE.ConeGeometry(0.03, 0.08, 4).rotateZ(-Math.PI / 2), lam(0xE0B030), 0.36, 0.08, 0));
  for (const s of [-1, 1]) { const tl = box(0.7, 0.02, 0.06, lam(0x2BC070), -0.55, -0.02 + s * 0.02, s * 0.03); quetzal.add(tl); }
  const wings = []; for (const s of [-1, 1]) { const w = box(0.22, 0.02, 0.3, lam(0x178048), 0, 0.05, s * 0.18); quetzal.add(w); wings.push(w); } quetzal.userData.wings = wings;
  const qg = glow(0x7CFFB0, 1.2, 0.5); quetzal.add(qg); }
const L = {
  metal: label('NO METAL TOOLS', '#FFFFFF'), wheels: label('NO WHEELS', '#FFFFFF'), animals: label('NO PACK ANIMALS', '#FFFFFF'), cal: label('A CALENDAR IN STONE'),
  older: label('OLDER PYRAMID', '#FFC9A0'), smaller: label('INSIDE', '#FFFFFF'), terr: label('9 TERRACES'), m24: label('24 m'), temple: label('TEMPLE'),
  four: label('4 STAIRCASES'), s91: label('91 STEPS'), times: label('4 × 91 = 364', '#FFFFFF'), plat: label('+ 1 PLATFORM', '#FFFFFF'), d365: label('= 365 DAYS'),
  eq: label('EQUINOX', '#FFE2A0'), serp: label('SHADOW SERPENT', '#FFE2A0'), kuk: label('KUKULCAN'), feather: label('FEATHERED SERPENT', '#FFFFFF'),
  clap: label('CLAP!', '#FFFFFF'), echo: label('ECHO', '#BFE6FF'), quetzal: label('QUETZAL', '#7CFFB0') };
Object.values(L).forEach(l => world.add(l));
const cnt = [0, 10, 20, 30, 40, 51, 61, 71, 81, 91].map(v => { const s = label(String(v), '#FFD34D'); world.add(s); return s; });
const dim = new THREE.Group(); world.add(dim); const dimM = basic(0xFFD34D);
dim.add(box(0.35, 24, 0.35, dimM, -31, 12, 31)); for (const y of [0, 24]) dim.add(box(3, 0.35, 0.35, dimM, -31, y, 31));
function worldReset() {
  Object.values(L).forEach(l => l.visible = false); cnt.forEach(c => c.visible = false); dim.visible = false;
  setBuilt(castle, 9); setOpacity(castle, 1); castle.visible = true; inner.visible = false; stairColor(castle, () => WHITE);
  ls.visible = false; platGlow.material.opacity = 0; clapper.visible = false; rings.forEach(r => r.visible = false); quetzal.visible = false;
  wT.forEach(t => t.visible = false); heads.forEach(h => h.visible = true);
}
const dnW = dayNight(world, { r: 3000, stars: wStars, moon: wMoon, sunDir: V3(-0.75, 0.4, -0.35).normalize() });

// ---------- day/night over the whole film: night -> dawn -> day -> afternoon -> sunset -> night ----------
const pr = (n, t) => clamp((t - SH[n].t0) / (SH[n].t1 - SH[n].t0));
function envAt(t) {
  if (t < SH.quarry.t0) { const u = pr('hook', t); return [lerp(0, 0.38, ease(clamp((u - 0.25) / 0.75))), clamp(u * 1.6)]; }
  if (t < SH.chisel.t0) { const u = pr('quarry', t); return [lerp(0.45, 0.8, u), lerp(0.85, 0.3, u)]; }
  if (t < SH.terraces.t0) return [lerp(0.85, 1, clamp((t - SH.chisel.t0) / 10)), lerp(0.2, 0, clamp((t - SH.chisel.t0) / 10))];
  if (t < SH.math.t0) return [1, 0];
  if (t < SH.equinox.t0) return [0.95, lerp(0, 0.25, pr('math', t))];
  if (t < SH.serpent.t0) { const u = pr('equinox', t); return [lerp(0.8, 0.62, u), lerp(0.45, 0.8, u)]; }
  if (t < SH.clap.t0) { const u = pr('serpent', t); return [lerp(0.55, 0.4, u), lerp(0.85, 1, u)]; }
  const u = clamp((t - SH.clap.t0) / (E.endCard - SH.clap.t0)); return [lerp(0.3, 0.0, ease(u)), lerp(0.9, 0.2, u)];
}
const envW = (t, ex) => { const [k, w] = envAt(t); return dnW.set(k, w, ex); };
const orbit = (a, r, h, c = V3(0, 0, 0)) => V3(c.x + Math.sin(a) * r, h, c.z - Math.cos(a) * r);
const scenes = [];
const at = n => SH[n].t0;

// 0 hook: night over the jungle, the pyramid; "no metal, no wheels, no animals" -> a calendar
scenes.push({ at: at('hook'), scene: world, update: (t, lt, u) => {
  worldReset(); wT.forEach((tc, i) => { tc.visible = true; flicker(t, tc, i); });
  const cp = orbit(lerp(-0.55, -0.32, ease(u)), lerp(130, 95, ease(u)), lerp(10, 16, ease(u))), tgt = V3(0, 17, 0);
  const tc = E.calendarT;
  hud(L.metal, cp, tgt, 50, 0, 0.52); show(L.metal, t, E.metalT, tc - 0.2, cp, 0.028);
  hud(L.wheels, cp, tgt, 50, 0, 0.42); show(L.wheels, t, E.wheelsT, tc - 0.2, cp, 0.028);
  hud(L.animals, cp, tgt, 50, 0, 0.32); show(L.animals, t, E.animalsT, tc - 0.2, cp, 0.028);
  L.cal.position.set(0, 38, 0); show(L.cal, t, tc, 99, cp, 0.033);
  return { pos: cp, tgt, fov: 50, exposure: envW(t, 1.45) };
} });

// ================= building site (scenes 1-4): quarry, bench, porters, lime kiln =================
const site = nightScene(0.004);
site.add(skyDome(1500)); const sStars = stars(1400), sMoon = moon(moonDir, 1300, 30); site.add(sStars); site.add(sMoon); nightLights(site, moonDir, 1.9);
const soil = lam(0x5A6234), rock = lam(0xB4AA92), rockD = lam(0x9A917C);
const gmats = [rock, rock, soil, rock, rock, rock];
const gb = (x0, x1, z0, z1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 5, z1 - z0), gmats); m.position.set((x0 + x1) / 2, -2.5, (z0 + z1) / 2); site.add(m); };
gb(-500, -12, -500, 500); gb(12, 500, -500, 500); gb(-12, 12, 7, 500); gb(-12, 12, -500, -7);
site.add(box(24, 0.2, 14, rockD, 0, -4.5, 0));
// quarry: blocks being cut out of the floor
const qBlocks = []; for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const b = box(2.1, 0.9, 2.6, lam(new THREE.Color(0xC2B89E).offsetHSL(0, 0, (rnd() - 0.5) * 0.08)), -9.6 + i * 2.4, -3.95, -4.6 + j * 3.0); site.add(b); qBlocks.push(b); }
const qCrew = []; for (const [x, z, ry] of [[-6.4, -1.5, 0], [-1.6, 2.6, Math.PI / 2], [3.4, -1.5, Math.PI], [7.6, 2.6, -Math.PI / 2]]) { const p = maya(); p.position.set(x, -3.5, z); p.rotation.y = ry; site.add(p); qCrew.push(p);
  const hs = mesh(new THREE.IcosahedronGeometry(0.13, 0), lam(0x6A6660), 0, -0.68, 0); p.userData.arms[1].add(hs); p.userData.arms[0].rotation.z = 0.7; }
const lifted = box(2.1, 0.9, 2.6, lam(0xC8BFA6), 0, 0, 0); site.add(lifted);
const lRope = mesh(new THREE.CylinderGeometry(0.04, 0.04, 1, 4), basic(0xC8A070)); site.add(lRope);
const tripod = new THREE.Group(); site.add(tripod); for (let k = 0; k < 3; k++) { const a = k / 3 * 6.283; const p = box(0.25, 12, 0.25, lam(WOOD), Math.cos(a) * 2.2, 5.6, Math.sin(a) * 2.2); p.lookAt(0, 11.5, 0); p.rotateX(Math.PI / 2); tripod.add(p); }
tripod.position.set(3.4, -4, 4.1);
// a half built pyramid behind the trees
const sPyr = pyramid(); sPyr.position.set(-60, 0, -230); site.add(sPyr); setBuilt(sPyr, 3.4);
site.add(jungle(1600, () => { const x = (rnd() - 0.5) * 1000, z = (rnd() - 0.5) * 1000; if (Math.abs(x) < 70 && Math.abs(z) < 60) return null; if (Math.hypot(x + 60, z + 230) < 45) return null; return [x, 0, z]; }, 3.2, 5.5));
const sT = []; const addT = (x, y, z) => { const t = torch(); t.position.set(x, y, z); site.add(t); sT.push(t); };
addT(-11, 0, 9); addT(11, 0, -9);
// mason bench at (40, 0, 30)
const MX = 40, MZ = 30;
site.add(box(2.6, 0.5, 1.6, rockD, MX, 0.25, MZ));
const mblock = box(1.4, 0.7, 0.8, lam(0xC8BFA6), MX, 0.85, MZ); site.add(mblock);
const groove = box(1.0, 0.04, 0.05, lam(0x6A6250), MX, 1.21, MZ + 0.1); site.add(groove);
const mason = maya(); mason.position.set(MX, 0, MZ + 1.0); mason.rotation.y = Math.PI / 2; site.add(mason); // faces -z (the block)
const obs = box(0.05, 0.28, 0.05, lam(0x101014), 0, -0.72, 0); mason.userData.arms[0].add(obs);
const hstone = mesh(new THREE.IcosahedronGeometry(0.16, 0), lam(0x77736C), 0, -0.72, 0); mason.userData.arms[1].add(hstone);
const jadeC = box(0.32, 0.06, 0.1, lam(JADE), MX + 0.9, 0.53, MZ + 0.45); site.add(jadeC); const jadeG = glow(0x7CFFB0, 0.7, 0); jadeG.position.copy(jadeC.position); site.add(jadeG);
const chips = []; for (let i = 0; i < 14; i++) { const c = box(0.04, 0.04, 0.04, lam(0xE0D8C4), 0, 0, 0); c.userData.v = V3((rnd() - 0.5) * 1.6, 0.8 + rnd() * 1.4, (rnd() - 0.2) * 1.2); site.add(c); chips.push(c); }
addT(MX - 1.8, 0, MZ - 0.6);
// porters with tumplines, walking along +x at z = -30
const porters = []; for (let i = 0; i < 4; i++) { const g = new THREE.Group(); const p = maya(); g.add(p); p.rotation.z = -0.22; p.position.y = 0.0;
  const blk = box(0.55, 0.42, 0.5, lam(0xC8BFA6), -0.42, 1.25, 0); p.add(blk);
  const strap = box(0.05, 0.5, 0.36, lam(0xA0703E), -0.1, 1.62, 0); strap.rotation.z = -1.0; p.add(strap);
  const band = box(0.36, 0.06, 0.38, lam(0xA0703E), 0.0, 1.76, 0); p.add(band);
  p.userData.arms.forEach(a => a.rotation.z = 1.9); g.userData.p = p; site.add(g); porters.push(g); }
// lime kiln at (-40, 0, 30): log pyre with limestone on top, then mortar trough
const KX = -40, KZ = 30; const kiln = new THREE.Group(); kiln.position.set(KX, 0, KZ); site.add(kiln);
for (let i = 0; i < 26; i++) { const lg = mesh(new THREE.CylinderGeometry(0.12, 0.14, 3.2, 5), lam(0x4A3222), 0, 0, 0); if (i % 2) lg.rotation.x = Math.PI / 2; else lg.rotation.z = Math.PI / 2; lg.position.set((i % 2 ? 0 : (i % 6 - 2.5) * 0.45), 0.15 + Math.floor(i / 2) * 0.12, (i % 2 ? (i % 6 - 2.5) * 0.45 : 0)); kiln.add(lg); }
const kRocks = []; for (let i = 0; i < 22; i++) { const r = mesh(new THREE.IcosahedronGeometry(0.3 + rnd() * 0.2, 0), lam(0xCFC6B0), (rnd() - 0.5) * 2.4, 1.8 + rnd() * 0.7, (rnd() - 0.5) * 2.4); kiln.add(r); kRocks.push(r); }
const flames = new THREE.Group(); kiln.add(flames);
for (let i = 0; i < 34; i++) { const f = mesh(new THREE.ConeGeometry(0.35 + rnd() * 0.3, 1.4 + rnd() * 1.6, 6), basic(i % 2 ? 0xFF7A1A : 0xFFC247, { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); f.userData = { x: (rnd() - 0.5) * 2.6, z: (rnd() - 0.5) * 2.6, o: rnd() }; flames.add(f); }
const fireL = new THREE.PointLight(0xFF8A3A, 0, 40, 1.3); fireL.position.set(0, 3, 0); kiln.add(fireL); const fireG = glow(0xFF9A40, 9, 0); fireG.position.y = 2.2; kiln.add(fireG);
const trough = new THREE.Group(); trough.position.set(KX + 4.2, 0, KZ + 1.2); site.add(trough);
trough.add(box(2.2, 0.5, 1.0, lam(WOOD), 0, 0.25, 0)); const paste = box(2.0, 0.02, 0.8, lam(0xF0ECE0), 0, 0.3, 0); trough.add(paste);
const jar = new THREE.Group(); trough.add(jar); jar.position.set(1.3, 1.25, 0.1);
jar.add(mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.5, 8), lam(0xA0583A), 0, 0, 0)); jar.add(mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.12, 8), lam(0xA0583A), 0, 0.3, 0));
const stream = mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 6), basic(0x9FD8FF, { transparent: true, opacity: 0.8 })); site.add(stream);
const mixer = maya(); mixer.position.set(KX + 4.2, 0, KZ + 2.1); mixer.rotation.y = Math.PI / 2; site.add(mixer);
const stick = box(0.05, 1.3, 0.05, lam(WOOD), 0, -0.9, 0); mixer.userData.arms[0].add(stick);
const SL = { yuc: label('YUCATAN, ~1000 AD', '#FFFFFF'), lime: label('LIMESTONE'), obs: label('OBSIDIAN', '#C9C9E8'), jade: label('JADE', '#7CFFB0'), ham: label('HAMMERSTONE', '#FFFFFF'),
  tump: label('TUMPLINE'), lime2: label('LIME', '#FFFFFF'), mortar: label('MORTAR') };
Object.values(SL).forEach(l => site.add(l));
const dnS = dayNight(site, { r: 1500, stars: sStars, moon: sMoon, sunDir: V3(0.6, 0.35, -0.7).normalize() });
const envS = (t, ex) => { const [k, w] = envAt(t); return dnS.set(k, w, ex); };
function siteReset(t) { Object.values(SL).forEach(l => l.visible = false); sT.forEach((tc, i) => flicker(t, tc, i)); fireL.intensity = 0; fireG.material.opacity = 0; flames.visible = false; stream.visible = false; jadeG.material.opacity = 0; }
// strike phase: impact exactly on n + 0.6 s (the chisel/cut sounds of the mix)
const strike = t => { const ph = ((t - 0.6) % 1 + 1) % 1; return ph < 0.72 ? lerp(0.1, -1.4, ease(ph / 0.72)) : lerp(-1.4, 0.1, Math.pow((ph - 0.72) / 0.28, 2)); };
const sincehit = t => ((t - 0.6) % 1 + 1) % 1;

// 1 quarry at dawn: down from the canopy into the limestone pit
scenes.push({ at: at('quarry'), scene: site, update: (t, lt, u) => {
  siteReset(t);
  qCrew.forEach((p, i) => { const s = strike(t + (i === 0 ? 0 : 0.0)); p.userData.arms[1].rotation.z = 1.0 + s * 0.9; });
  const k = seg(t, E.limestoneT - 0.6, E.groundT + 0.9); lifted.position.set(3.4, lerp(-3.95, 2.2, k), 4.1);
  ropeBetween(lRope, V3(3.4, 7.5, 4.1), lifted.position.clone().add(V3(0, 0.45, 0)));
  const cp = V3(lerp(-4, 8, ease(u)), lerp(30, 14, ease(u)), lerp(40, 24, ease(u))), tgt = V3(lerp(-25, 0, ease(u)), lerp(10, -3, ease(u)), lerp(-120, 0, ease(u)));
  hud(SL.yuc, cp, tgt, 50, 0, 0.5); show(SL.yuc, t, E.yucT, E.limestoneT - 0.25, cp, 0.028);
  SL.lime.position.set(0, 0.6, -1.5); show(SL.lime, t, E.limestoneT, 99, cp, 0.034);
  return { pos: cp, tgt, fov: 50, exposure: envS(t, 1.4) };
} });
// 2 chisel close-up: obsidian chisel, jade, hammerstone; hits on n + 0.6
scenes.push({ at: at('chisel'), scene: site, update: (t, lt, u) => {
  siteReset(t);
  const s = strike(t); const { arms } = mason.userData; arms[1].rotation.set(0, 0, 1.15 + s * 0.85); arms[0].rotation.set(0, 0, 0.95);
  const h = sincehit(t); chips.forEach(c => { const tt = h; c.position.set(MX - 0.05 + c.userData.v.x * tt * 0.5, 1.25 + c.userData.v.y * tt - 4.9 * tt * tt, MZ + 0.3 + c.userData.v.z * tt * 0.5); c.visible = tt < 0.45; });
  groove.scale.x = lerp(0.2, 1, clamp(lt / 5));
  jadeG.material.opacity = 0.7 * seg(t, E.jadeT - 0.1, E.jadeT + 0.2) * (1 - seg(t, E.hammerT, E.hammerT + 0.5));
  const cp = V3(MX + lerp(3.4, 2.7, ease(u)), lerp(1.9, 1.7, ease(u)), MZ + lerp(2.6, 1.9, ease(u))), tgt = V3(MX - 0.1, 1.05, MZ + 0.45);
  SL.obs.position.set(MX - 0.7, 2.05, MZ + 0.6); show(SL.obs, t, E.obsT, E.jadeT - 0.05, cp, 0.034);
  SL.jade.position.set(MX + 0.95, 0.85, MZ + 0.5); show(SL.jade, t, E.jadeT, E.hammerT - 0.1, cp, 0.034);
  SL.ham.position.set(MX - 0.4, 2.25, MZ + 0.8); show(SL.ham, t, E.hammerT, 99, cp, 0.034);
  return { pos: cp, tgt, fov: 46, near: 0.05, exposure: envS(t, 1.4) };
} });
// 3 porters with tumplines; footfalls on t0 + 0.4 + k * 0.67
scenes.push({ at: at('tumpline'), scene: site, update: (t, lt, u) => {
  siteReset(t); const f0 = SH.tumpline.t0 + 0.4;
  porters.forEach((g, i) => { const p = g.userData.p; const ph = Math.PI * (t - f0) / 0.67 + Math.PI / 2 + i * 0.9;
    walkPose(p, ph, 0.42); p.userData.arms.forEach(a => a.rotation.z = 2.1); g.position.set(-14 + i * 3.4 + (t - f0) * 0.95, 0.02 * Math.abs(Math.cos(ph)), -30 + (i % 2) * 0.7); });
  const lead = porters[3].position;
  const cp = V3(lead.x + lerp(4.5, 3.2, ease(u)), lerp(2.2, 1.9, u), -30 + lerp(7.5, 5.6, ease(u))), tgt = V3(lead.x - 2.6, 1.1, -30);
  SL.tump.position.set(lead.x + 0.1, 2.25, -30); show(SL.tump, t, E.tumpT, 99, cp, 0.034);
  return { pos: cp, tgt, fov: 48, near: 0.05, exposure: envS(t, 1.4) };
} });
// 4 lime kiln: burn limestone, water in, mortar
scenes.push({ at: at('lime'), scene: site, update: (t, lt, u) => {
  siteReset(t);
  const fk = seg(t, E.burnedT - 0.3, E.firesT + 0.2); flames.visible = fk > 0.02; fireL.intensity = fk * (18 + 5 * Math.sin(t * 19)); fireG.material.opacity = 0.35 * fk;
  flames.children.forEach(f => { const k = (t * 1.1 + f.userData.o) % 1; f.position.set(f.userData.x, 0.8 + k * 2.6, f.userData.z); f.scale.setScalar(0.75 * fk * (1 - k * 0.8)); f.material.opacity = 0.6 * (1 - k); });
  const wl = seg(t, E.limeT - 0.2, E.limeT + 0.8); kRocks.forEach(r => r.material.color.set(0xCFC6B0).lerp(new THREE.Color(0xF4F0E4), wl));
  const tw = E.waterT; const tilt = seg(t, tw - 0.5, tw) * (1 - seg(t, tw + 1.2, tw + 1.6)); jar.rotation.z = 1.6 * tilt;
  stream.visible = tilt > 0.9; ropeBetween(stream, V3(KX + 4.2 + 1.0, 1.35, KZ + 1.3), V3(KX + 4.2 + 0.7, 0.32, KZ + 1.3));
  paste.material.color.set(0xD8D0BC).lerp(new THREE.Color(0xF6F3EA), seg(t, tw, E.mortarT + 0.3)); paste.position.y = lerp(0.28, 0.46, seg(t, tw, E.mortarT));
  mixer.userData.arms[0].rotation.set(0, 0, 0.8 + 0.25 * Math.sin(t * 5) * seg(t, tw, tw + 0.5));
  const cp = V3(KX + lerp(0.5, 3.0, ease(u)), lerp(5.2, 4.0, ease(u)), KZ + lerp(14, 10.5, ease(u))), tgt = V3(KX + lerp(1.2, 3.0, ease(u)), 1.2, KZ + 0.6);
  SL.lime2.position.set(KX, 4.2, KZ); show(SL.lime2, t, E.limeT, E.mortarT - 0.1, cp, 0.033);
  SL.mortar.position.set(KX + 4.2, 1.6, KZ + 1.2); show(SL.mortar, t, E.mortarT, 99, cp, 0.033);
  return { pos: cp, tgt, fov: 50, exposure: envS(t, 1.4) };
} });

// 5 surprise: the outer pyramid turns see-through, the older one inside
scenes.push({ at: at('inner'), scene: world, update: (t, lt, u) => {
  worldReset(); inner.visible = true;
  const o = lerp(1, 0.22, seg(t, E.builtT - 0.2, E.olderT)); setOpacity(castle, o); heads.forEach(h => h.visible = o > 0.5);
  const cp = orbit(lerp(-0.95, -0.7, ease(u)), lerp(135, 118, ease(u)), lerp(34, 26, u)), tgt = V3(0, 12, 0);
  L.older.position.set(0, 27, 0); show(L.older, t, E.olderT, 99, cp, 0.033);
  return { pos: cp, tgt, fov: 50, exposure: envW(t, 1.3), bloom: 0.45 };
} });

// ================= 6 the jaguar throne inside the older temple =================
const room = new THREE.Scene(); room.background = new THREE.Color(0x1C2638);
room.add(new THREE.HemisphereLight(0x6A7FAC, 0x2A1E16, 0.8));
const wallM = lam(0x8A8070), floorM = lam(0x6E665A);
room.add(box(8, 0.2, 8, floorM, 0, -0.1, 0)); room.add(box(8, 0.2, 8, wallM, 0, 3.4, 0));
room.add(box(8, 3.4, 0.2, wallM, 0, 1.7, -2.2)); room.add(box(0.2, 3.4, 8, wallM, -2.6, 1.7, 0)); room.add(box(0.2, 3.4, 8, wallM, 2.6, 1.7, 0));
const throne = new THREE.Group(); room.add(throne); const red = lam(RED), jm = lam(JADE);
throne.add(box(1.05, 0.32, 0.5, red, 0, 0.62, 0));
for (const [x, z] of [[-0.38, -0.17], [0.38, -0.17], [-0.38, 0.17], [0.38, 0.17]]) throne.add(box(0.13, 0.48, 0.13, red, x, 0.24, z));
const jh = new THREE.Group(); jh.position.set(0.62, 0.78, 0); throne.add(jh);
jh.add(box(0.3, 0.28, 0.32, red, 0, 0, 0)); jh.add(box(0.14, 0.14, 0.2, red, 0.19, -0.06, 0));
for (const s of [-1, 1]) { jh.add(mesh(new THREE.ConeGeometry(0.06, 0.1, 4), red, -0.05, 0.18, s * 0.11)); const e = mesh(new THREE.CircleGeometry(0.035, 10), basic(0x7CFFB0), 0.152, 0.05, s * 0.08); e.rotation.y = Math.PI / 2; jh.add(e); }
const tail = box(0.5, 0.07, 0.07, red, -0.72, 0.6, 0); tail.rotation.z = 0.9; throne.add(tail);
const spots = []; for (let i = 0; i < 30; i++) { const a = rnd(); const side = i % 3; const sp = mesh(new THREE.CircleGeometry(0.035, 8), lam(JADE, { emissive: 0x0B3A22 }));
  if (side === 0) { sp.position.set(-0.45 + rnd() * 0.9, 0.781, -0.2 + rnd() * 0.4); sp.rotation.x = -Math.PI / 2; } else { const s = side === 1 ? 1 : -1; sp.position.set(-0.45 + rnd() * 0.9, 0.5 + rnd() * 0.2, s * 0.251); if (s < 0) sp.rotation.y = Math.PI; }
  throne.add(sp); spots.push(sp); }
const sparkle = []; for (let i = 0; i < 6; i++) { const g = glow(0x9CFFC8, 0.35, 0); g.position.copy(spots[i * 5].position); throne.add(g); sparkle.push(g); }
const rTorch = torch(); rTorch.position.set(-1.6, 0, 0.9); room.add(rTorch);
const explorer = person(0xA89A78, 0xD0A080); explorer.visible = false; // cut at the frame edge in portrait, the throne carries the shot room.add(explorer);
explorer.add(mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 12), lam(0x8A7450), 0, 1.84, 0)); explorer.add(mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.16, 10), lam(0x8A7450), 0, 1.92, 0));
const RL = { throne: label('RED JAGUAR THRONE', '#FF8A8A'), jade: label('JADE', '#7CFFB0') }; Object.values(RL).forEach(l => room.add(l));
scenes.push({ at: at('jaguar'), scene: room, update: (t, lt, u) => {
  flicker(t, rTorch, 1); rTorch.userData.light.intensity *= 0.22;
  const cp = V3(lerp(1.9, 1.5, ease(u)), lerp(1.9, 1.45, ease(u)), lerp(3.9, 2.6, ease(u))), tgt = V3(lerp(-0.3, 0.1, ease(u)), 0.8, 0);
  const j = seg(t, E.jade2T - 0.1, E.jade2T + 0.3); sparkle.forEach((g, i) => g.material.opacity = j * (0.5 + 0.5 * Math.sin(t * 9 + i * 1.7)));
  RL.throne.position.set(0, 1.35, 0); show(RL.throne, t, E.jaguarT, E.jade2T - 0.05, cp, 0.034);
  RL.jade.position.set(-0.1, 1.15, 0.25); show(RL.jade, t, E.jade2T, 99, cp, 0.034);
  return { pos: cp, tgt, fov: 48, near: 0.05, exposure: 1.45, bloom: 0.55 };
} });

// 7 nine terraces land one by one, 24 m, the temple
scenes.push({ at: at('terraces'), scene: world, update: (t, lt, u) => {
  worldReset(); const th = E.terrHits;
  let x = 0; th.forEach((h, i) => { x += clamp((t - (h - 0.22)) / 0.22); }); setBuilt(castle, x); castle.userData.temple.visible = t >= E.templeT - 0.15; castle.userData.temple.scale.y = ease(clamp((t - E.templeT + 0.15) / 0.15));
  heads.forEach(h => h.visible = x >= 1);
  dim.visible = t > E.stamp24 - 0.25; dim.scale.y = 1;
  const cp = orbit(lerp(-2.45, -2.25, ease(u)), lerp(120, 104, ease(u)), lerp(22, 30, u)), tgt = V3(0, 13, 0);
  hud(L.terr, cp, tgt, 50, 0, -0.42); show(L.terr, t, E.terrT, 99, cp, 0.03);
  L.m24.position.set(-33, 12, 33); show(L.m24, t, E.stamp24, 99, cp, 0.032);
  L.temple.position.set(0, 35, 0); show(L.temple, t, E.templeT, 99, cp, 0.032);
  return { pos: cp, tgt, fov: 50, exposure: envW(t, 1.3) };
} });
// 8 four staircases, count 91 steps
scenes.push({ at: at('stairs'), scene: world, update: (t, lt, u) => {
  worldReset();
  const ck = E.stairsT, c9 = E.stamp91; const clicks = cnt.map((c, k) => ck + (c9 - ck) * k / 9);
  const kk = clicks.filter(x => t >= x - 0.02).length - 1; const step = t < ck ? -1 : Math.min(90, Math.round(91 * clamp((t - ck) / (c9 - ck)) - 1));
  stairColor(castle, (k, s) => { const fl = t >= E.fourT + k * 0.18 - 0.05 && t < E.stairsT - 0.05; if (fl) return HI; if (k === 0 && s <= step) return HI; return WHITE; });
  const cp = orbit(lerp(2.75, 2.95, ease(u)), lerp(96, 84, ease(u)), lerp(62, 56, u)), tgt = V3(0, 9, 0);
  hud(L.four, cp, tgt, 50, 0, 0.5); show(L.four, t, E.fourT, ck - 0.05, cp, 0.03);
  cnt.forEach((c, k) => { c.visible = false; }); if (kk >= 0 && kk < 9) { const c = cnt[kk]; hud(c, cp, tgt, 50, 0, 0.5); show(c, t, clicks[kk], clicks[kk + 1] - 0.01, cp, 0.045); }
  hud(L.s91, cp, tgt, 50, 0, 0.5); show(L.s91, t, c9, 99, cp, 0.036);
  return { pos: cp, tgt, fov: 50, exposure: envW(t, 1.3) };
} });
// 9 the calendar: 4 x 91 + 1 = 365
scenes.push({ at: at('math'), scene: world, update: (t, lt, u) => {
  worldReset();
  stairColor(castle, () => t >= E.timesT - 0.05 ? HI : WHITE);
  platGlow.material.opacity = 0.75 * seg(t, E.platT - 0.1, E.platT + 0.2);
  const cp = orbit(lerp(-0.55, -0.75, ease(u)), lerp(105, 95, ease(u)), lerp(44, 36, u)), tgt = V3(0, 14, 0);
  hud(L.times, cp, tgt, 50, 0, 0.52); show(L.times, t, E.timesT, 99, cp, 0.03);
  hud(L.plat, cp, tgt, 50, 0, 0.42); show(L.plat, t, E.platT, 99, cp, 0.03);
  hud(L.d365, cp, tgt, 50, 0, 0.3); show(L.d365, t, E.stamp365, 99, cp, 0.04);
  return { pos: cp, tgt, fov: 50, exposure: envW(t, 1.3) };
} });
// 10 equinox: light triangles crawl down the north balustrade
scenes.push({ at: at('equinox'), scene: world, update: (t, lt, u) => {
  worldReset(); ls.visible = true;
  const a = E.shadowT - 0.3, b = E.crawlT + 1.2; ls.userData.tris.forEach((tr, i) => { const k = seg(t, a + (b - a) * i / 7, a + (b - a) * (i + 1) / 7); tr.material.opacity = k; tr.visible = k > 0.01; });
  const cp = V3(lerp(-52, -42, ease(u)), lerp(12, 9, ease(u)), lerp(-44, -36, ease(u))), tgt = V3(-5, lerp(10, 8, ease(u)), -23);
  hud(L.eq, cp, tgt, 50, 0, 0.5); show(L.eq, t, E.equinoxT, E.serpT - 0.1, cp, 0.03);
  hud(L.serp, cp, tgt, 50, 0, 0.5); show(L.serp, t, E.serpT, 99, cp, 0.032);
  return { pos: cp, tgt, fov: 50, exposure: envW(t, 1.3) };
} });
// 11 at the bottom: the stone head of Kukulcan
scenes.push({ at: at('serpent'), scene: world, update: (t, lt, u) => {
  worldReset(); ls.visible = true; ls.userData.tris.forEach(tr => { tr.visible = true; tr.material.opacity = 1; });
  const hp = V3(-(castle.userData.sw / 2 + 0.45), 0, -(castle.userData.half + castle.userData.Ht + 1.0));
  const cp = V3(hp.x + lerp(-9, -5.5, ease(u)), lerp(2.6, 2.1, ease(u)), hp.z + lerp(-9.5, -6.5, ease(u))), tgt = V3(hp.x + 1.5, lerp(2.2, 1.6, ease(u)), hp.z + 2);
  L.kuk.position.set(hp.x - 0.2, 3.6, hp.z); show(L.kuk, t, E.kukT, E.featherT - 0.05, cp, 0.033);
  L.feather.position.set(hp.x - 0.2, 3.6, hp.z); show(L.feather, t, E.featherT, 99, cp, 0.033);
  return { pos: cp, tgt, fov: 48, exposure: envW(t, 1.3) };
} });
// 12 clap at the foot of the stairs, the echo chirps back, the quetzal
scenes.push({ at: at('clap'), scene: world, update: (t, lt, u) => {
  worldReset(); clapper.visible = true; wT.forEach((tc, i) => { tc.visible = true; flicker(t, tc, i); });
  const tc = E.clapT; const ck = Math.exp(-Math.pow((t - tc) / 0.12, 2)); const pre = seg(t, tc - 0.5, tc - 0.08);
  clapper.userData.arms.forEach((a, s) => { const sg = s ? 1 : -1; a.rotation.set(sg * lerp(0.15, 0.95, pre * (1 - seg(t, tc + 0.25, tc + 0.8)) * (0.7 + 0.3 * ck)), 0, lerp(0, 0.95, pre * (1 - seg(t, tc + 0.4, tc + 1.0)))); });
  // sound goes up the stairs, the echo comes back down
  rings.forEach((r, i) => { const go = t - tc - i * 0.12, back = t - E.chirpT - i * 0.12; r.visible = false;
    if (go > 0 && go < 0.9) { const k = go / 0.9; r.visible = true; r.position.set(0, 1.8 + k * 6, -40 + k * 6); r.scale.setScalar(0.6 + k * 2.2); r.rotation.x = Math.PI / 4; r.material.opacity = 0.7 * (1 - k); }
    if (back > 0 && back < 0.8) { const k = back / 0.8; r.visible = true; r.position.set(0, 7.5 - k * 5.5, -33.5 - k * 6.5); r.scale.setScalar(2.4 - k * 1.6); r.rotation.x = Math.PI / 4; r.material.color.set(0x7CFFB0); r.material.opacity = 0.75 * (1 - k * 0.6); } else r.material.color.set(0xBFE6FF); });
  const qk = clamp((t - E.quetzalT + 1.2) / (DUR - E.quetzalT + 1.2)); quetzal.visible = t > E.quetzalT - 1.2;
  quetzal.position.set(lerp(2.5, -4.5, qk), 2.6 + 0.4 * Math.sin(qk * 6), lerp(-36, -38.5, qk)); quetzal.rotation.y = Math.PI + 0.1; quetzal.userData.wings.forEach((w, s) => w.rotation.x = (s ? 1 : -1) * 0.7 * Math.sin(t * 22));
  const cp = V3(lerp(-7.5, -5.0, ease(u)), lerp(2.6, 2.3, u), lerp(-53, -50, ease(u))), tgt = V3(lerp(-1.5, -0.5, u), 3.0, -38);
  clapFlash.position.set(-0.5, 1.45, -40.5); clapFlash.material.opacity = 0.9 * ck;
  L.clap.position.set(-1.0, 2.6, -40.4); show(L.clap, t, tc, E.echoT - 0.05, cp, 0.033);
  L.echo.position.set(0, 5, -36); show(L.echo, t, E.echoT, E.quetzalT - 0.05, cp, 0.033);
  L.quetzal.position.copy(quetzal.position).add(V3(0, 0.6, 0)); show(L.quetzal, t, E.quetzalT, 99, cp, 0.033);
  return { pos: cp, tgt, fov: 50, exposure: envW(t, 1.45) };
} });

runtime(scenes, timing, script, { duration: DUR, exposure: 1.45 });
window.DUR = DUR;
