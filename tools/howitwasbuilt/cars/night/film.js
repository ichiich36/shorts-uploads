// How It Was Built – car example "Porsche 911: 1964 vs today" in the 3D night style (same look as fly / v3d).
import { THREE, W, H, PAL, rnd, reseed, clamp, ease, easeOut, seg, lerp, V3, vlerp, glow, textSprite,
  lam, std, basic, mesh, skyDome, stars, moon, nightLights, terrain, mountain, forest, runtime, nightScene } from '../../v3d/core.js';
import { makeCar, spinWheels, steer, setShell, DIMS } from '../car911.js';
import { createCloseups } from '../closeup.js';
import { makeOverlay } from '../../v3d/core.js';
{ const f = new FontFace('Plex', 'url(../mini/fonts/ibm-plex-mono-latin-600-normal.woff2)'); await f.load(); document.fonts.add(f); await document.fonts.load('600 40px Inter'); }

const timing = await (await fetch('../timing.json')).json();
const script = await (await fetch('../script.json')).json();
const DUR = timing.words[timing.words.length - 1].b + 1.3;
const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const wt = (s, w, n = 0) => { const ws = timing.words.filter(x => x.s === s && norm(x.w).startsWith(norm(w))); return (ws[n] || ws[0] || { a: timing.sents[s].a }).a; };
const S = timing.sents;
const Y = V3(0, 1, 0);
reseed(21);

// ---------------------------------------------------------------- materials
const RED = 0xB8324A, SILVER = 0x6F7F96;
const MAT = {
  paint: gen => std(gen === 'classic' ? RED : SILVER, { roughness: 0.38, metalness: gen === 'classic' ? 0.25 : 0.55, flatShading: false }),
  glass: () => std(0x101826, { roughness: 0.12, metalness: 0.7, flatShading: false }),
  tyre: () => lam(0x141518), rim: () => std(0xB9C0CA, { metalness: 0.75, roughness: 0.35 }),
  trim: () => std(0xCDD2D8, { metalness: 0.85, roughness: 0.25 }), lamp: c => basic(c),
  part: k => ({ engine: std(0x9298A2, { metalness: 0.6, roughness: 0.4 }), engineDark: std(0x3A3F48, { metalness: 0.5 }), gearbox: std(0x667080, { metalness: 0.5 }),
    fan: basic(0x7FC4FF), turbo: basic(PAL.orange), emotor: basic(0x3AA0FF), radiator: std(0x4C6E9C, { metalness: 0.5 }), shaft: std(0x8A929C, { metalness: 0.6 }) })[k]
};
const car = gen => makeCar(THREE, gen, MAT);
function fixSize(sp, camPos, k) { const w = new THREE.Vector3(); sp.getWorldPosition(w); const d = w.distanceTo(camPos); const r = sp.userData.r || (sp.userData.r = sp.scale.x / sp.scale.y); sp.scale.set(d * k * r, d * k, 1); }
const fade = (sp, a) => { sp.visible = a > 0.01; sp.material.opacity = a; };
const label = (s, color = '#FFD34D', border = null) => textSprite(s, { size: 1, color, border });
function arrow(color) { const g = new THREE.Group(); const m = basic(color, { transparent: true }); const sh = mesh(new THREE.CylinderGeometry(0.5, 0.5, 1, 8), m, 0, 0.5, 0); g.add(sh); const hd = mesh(new THREE.ConeGeometry(1.2, 2.4, 10), m, 0, 1, 0); g.add(hd); g.userData = { sh, hd, m }; return g; }
function setArrow(a, from, dir, L, w = 1) { a.position.copy(from); a.quaternion.setFromUnitVectors(Y, dir.clone().normalize()); a.scale.setScalar(w); const l = Math.max(0.01, L / w - 2.4); a.userData.sh.scale.y = l; a.userData.sh.position.y = l / 2; a.userData.hd.position.y = l + 1.2; }
// headlights: glow sprites + one spot per car
function lightsOn(c, k = 1, beam = true) {
  if (!c.userData.glows) {
    c.userData.glows = c.userData.lamps.map(l => { const g = glow(0xFFF2D0, 1.1, 0.9); g.position.copy(l.position).add(V3(0.12, 0, 0)); c.add(g); return g; });
    c.userData.tglows = c.userData.tails.map(l => { const g = glow(0xFF3040, c.userData.tails.length === 1 ? 2.2 : 0.7, 0.7); g.position.copy(l.position).add(V3(-0.1, 0, 0)); if (c.userData.tails.length === 1) g.scale.set(2.6, 0.5, 1); c.add(g); return g; });
    if (beam) { const sp = new THREE.SpotLight(0xFFF0D0, 260, 60, 0.42, 0.5, 1.2); sp.position.set(1.9, 0.7, 0); const tg = new THREE.Object3D(); tg.position.set(14, -0.6, 0); c.add(sp, tg); sp.target = tg; c.userData.spot = sp;
      const cone = mesh(new THREE.ConeGeometry(2.6, 12, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xFFE9B8, transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }), 8, 0.5, 0);
      cone.rotation.z = Math.PI / 2; c.add(cone); c.userData.cone = cone; }
  }
  c.userData.glows.forEach(g => g.material.opacity = 0.9 * k); c.userData.tglows.forEach(g => g.material.opacity = 0.75 * k);
  if (c.userData.spot) { c.userData.spot.intensity = 260 * k; c.userData.cone.material.opacity = 0.05 * k; }
}
// turntable studio (dark blue, grid floor, spot)
function studio() {
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0x1C2638); sc.fog = new THREE.Fog(0x1C2638, 30, 90);
  sc.add(new THREE.HemisphereLight(0x5A73A8, 0x10151F, 1.4));
  const key = new THREE.DirectionalLight(0xDCE6FF, 1.6); key.position.set(6, 12, 8); sc.add(key);
  const rim = new THREE.DirectionalLight(0x8FB0FF, 1.6); rim.position.set(-8, 6, -10); sc.add(rim);
  const sp = new THREE.SpotLight(0xFFF0D8, 140, 40, 0.5, 0.6, 1.3); sp.position.set(0, 14, 2); sc.add(sp); sc.add(sp.target);
  const grid = new THREE.GridHelper(120, 120, 0x3A4C78, 0x26344F); grid.position.y = 0.001; sc.add(grid);
  const floor = mesh(new THREE.PlaneGeometry(400, 400), lam(0x18202F), 0, -0.01, 0); floor.rotation.x = -Math.PI / 2; sc.add(floor);
  const disc = mesh(new THREE.CylinderGeometry(3.4, 3.5, 0.12, 48), std(0x1E2740, { metalness: 0.3, roughness: 0.7 }), 0, 0.06, 0); sc.add(disc);
  const ring = mesh(new THREE.TorusGeometry(3.45, 0.025, 6, 64), basic(PAL.orange), 0, 0.12, 0); ring.rotation.x = Math.PI / 2; sc.add(ring);
  const halo = glow(0x6F8FD8, 18, 0.18); halo.position.set(0, 3, -6); sc.add(halo);
  sc.userData = { disc, ring, sp }; return sc;
}
const onDisc = c => { c.position.y = 0.12; return c; };
const orbitCam = (a, r, h, tgt) => V3(tgt.x + r * Math.sin(a), h, tgt.z + r * Math.cos(a));

// ================================================================ WORLD: mountain road at night
const world = nightScene(0.0016);
const MOON = V3(-0.45, 0.55, -0.7).normalize();
world.add(skyDome(), stars(2800, 1600), moon(MOON)); nightLights(world, MOON, 1.25);
const hfn = (x, z) => { const a = Math.abs(z); return a < 12 ? -0.05 : (a - 12) * 0.35 + 3 * Math.sin(x * 0.02) * Math.sin(z * 0.05) * Math.min(1, (a - 12) / 20); };
world.add(terrain(900, 90, hfn));
const road = mesh(new THREE.PlaneGeometry(1200, 8), lam(0x24262C), 0, 0.01, 0); road.rotation.x = -Math.PI / 2; world.add(road);
const lay = mesh(new THREE.PlaneGeometry(40, 6), lam(0x2A2C33), 20, 0.012, -6.8); lay.rotation.x = -Math.PI / 2; world.add(lay);   // parking turnout
{ const dg = new THREE.PlaneGeometry(3, 0.14); dg.rotateX(-Math.PI / 2); const im = new THREE.InstancedMesh(dg, basic(0xD8D2C0), 200); const m4 = new THREE.Matrix4();
  for (let i = 0; i < 200; i++) im.setMatrixAt(i, m4.makeTranslation(-600 + i * 6, 0.02, 0)); world.add(im);
  for (const z of [-3.85, 3.85]) { const e = mesh(new THREE.PlaneGeometry(1200, 0.12), basic(0xB8B2A2), 0, 0.02, z); e.rotation.x = -Math.PI / 2; world.add(e); }
  const rail = mesh(new THREE.BoxGeometry(1200, 0.3, 0.06), std(0x9AA2AE, { metalness: 0.7 }), 0, 0.65, 4.6); world.add(rail);
  const pg = new THREE.BoxGeometry(0.1, 0.7, 0.1); const pi = new THREE.InstancedMesh(pg, lam(0x6A707A), 300);
  for (let i = 0; i < 300; i++) pi.setMatrixAt(i, m4.makeTranslation(-600 + i * 4, 0.35, 4.65)); world.add(pi);
  // reflector posts glow
  for (let i = 0; i < 60; i++) { const g = glow(0xFF8A40, 0.5, 0.6); g.position.set(-300 + i * 10, 0.9, 4.65); world.add(g); }
}
world.add(forest(2600, () => { const x = (rnd() - 0.5) * 900, z = (rnd() < 0.5 ? -1 : 1) * (14 + rnd() * 160); return [x, hfn(x, z), z]; }, 4, 9));
for (let i = 0; i < 14; i++) { const m = mountain(140 + rnd() * 120, 160 + rnd() * 160); const a = -1.2 + i / 13 * 2.4; m.position.set(Math.sin(a) * 700 * (0.9 + rnd() * 0.3), 40, -Math.cos(a) * 520 - 120); world.add(m); }
for (let i = 0; i < 10; i++) { const m = mountain(120 + rnd() * 100, 140 + rnd() * 120); m.position.set(-600 + i * 130, 30, 520 + rnd() * 80); world.add(m); }
// street lamps at the turnout
for (const x of [6, 34]) { const p = mesh(new THREE.CylinderGeometry(0.07, 0.09, 5.5, 6), lam(0x3A3F48), x, 2.75, -9.6); world.add(p); const g = glow(0xFFD9A0, 3.2, 0.9); g.position.set(x, 5.6, -9.2); world.add(g);
  const l = new THREE.PointLight(0xFFD9A0, 90, 22, 1.5); l.position.set(x, 5.4, -9.0); world.add(l); }
const wC = car('classic'), wM = car('modern'); world.add(wC, wM); lightsOn(wC); lightsOn(wM);
const wLab = { y64: label('1964', '#FFD34D'), now: label('TODAY', '#FFD34D'), kg: label('≈ 1,080 KG'), kmh: label('210 KM/H'), tyre: label('165 MM TYRES', '#FFFFFF'),
  s100: label('0–100 KM/H: 2.5 S'), vmax: label('322 KM/H'), hp1: label('130 HP', '#FFFFFF'), hp2: label('711 PS', '#FFD34D'), x5: label('× 5.5 THE POWER'), q: label('WHICH ONE?', '#FFFFFF', '#F26A1B') };
Object.values(wLab).forEach(l => world.add(l));
const trail = []; for (let i = 0; i < 2; i++) { const m = mesh(new THREE.PlaneGeometry(1, 0.08), new THREE.MeshBasicMaterial({ color: 0xFF2A3A, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }), 0, 0, 0); world.add(m); trail.push(m); }
function worldReset() { Object.values(wLab).forEach(l => fade(l, 0)); trail.forEach(m => m.visible = false);
  for (const c of [wC, wM]) { c.visible = true; c.rotation.set(0, 0, 0); steer(c, 0); lightsOn(c, 1); c.userData.wing.visible = false; } }

// ================================================================ STUDIO
const st = studio();
const sC = onDisc(car('classic')), sM = onDisc(car('modern')); st.add(sC, sM);
const sLab = { iaa: label('IAA FRANKFURT 1963', '#FFFFFF'), peu: label('PEUGEOT OWNED  X0X', '#FF8A8A'), axle: label('BEHIND THE REAR AXLE'), air: label('AIR-COOLED FLAT SIX', '#9FD4FF'),
  hp: label('2.0 L · 130 HP'), t75: label('1975 · FIRST 911 TURBO'), hp260: label('260 HP'), wing: label('REAR WING', '#FFFFFF'), water: label('WATER COOLING', '#9FD4FF'),
  y98: label('LATE 1990s', '#FFFFFF'), more: label('MORE POWER', '#FFFFFF'), exh: label('CLEANER EXHAUST', '#FFFFFF'), tS: label('TODAY · 911 TURBO S', '#FFFFFF'),
  l36: label('3.6 L TWIN-TURBO'), em: label('+ ELECTRIC MOTOR', '#9FD4FF'), ps: label('711 PS', '#FFD34D', '#F26A1B'),
  w64: label('≈ 1,080 KG', '#FFFFFF'), wNow: label('+ OVER HALF A TONNE'), bag: label('AIRBAGS', '#FFFFFF'), crash: label('CRASH STRUCTURES', '#FFFFFF'), hyb: label('HYBRID SYSTEM', '#9FD4FF'),
  y1: label('1964'), y2: label('TODAY') };
Object.values(sLab).forEach(l => st.add(l));
// big 3D digits for the 901 -> 911 rename
const dig = ['9', '0', '1'].map(s => { const sp = textSprite(s, { size: 1, color: '#FFFFFF', bg: null, font: '900 96px "DejaVu Sans", sans-serif' }); st.add(sp); return sp; });
const dig1 = textSprite('1', { size: 1, color: '#FFD34D', bg: null, font: '900 96px "DejaVu Sans", sans-serif' }); st.add(dig1);
// air particles into the fan, coolant beads along the pipes
const air = []; for (let i = 0; i < 26; i++) { const g = glow(0x8FCBFF, 0.22, 0.8); st.add(g); air.push(g); }
const cool = []; for (let i = 0; i < 40; i++) { const g = glow(0x3AA0FF, 0.2, 0.9); st.add(g); cool.push(g); }
const pipes = []; for (const z of [-0.45, 0.45]) { const p = mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 6), basic(0x2E6FB8), 0, 0, 0); p.rotation.z = Math.PI / 2; st.add(p); pipes.push(p); }
const engGlow = glow(PAL.orange, 1.6, 0.0); st.add(engGlow);
const motorGlow = glow(0x3AA0FF, 1.2, 0.0); st.add(motorGlow);
const downA = [arrow(0xFFD34D), arrow(0xFFD34D)]; downA.forEach(a => st.add(a));
// balance (weight scene)
const bal = new THREE.Group(); st.add(bal);
const piv = mesh(new THREE.ConeGeometry(0.9, 1.8, 4), std(0x4A5670, { metalness: 0.4 }), 0, 0.9, 0); bal.add(piv);
const beam = new THREE.Group(); beam.position.y = 1.85; bal.add(beam);
beam.add(mesh(new THREE.BoxGeometry(7.4, 0.16, 0.5), std(0x8A96AE, { metalness: 0.6 })));
const plates = [-1, 1].map(s => { const p = new THREE.Group(); p.position.x = s * 2.9; beam.add(p); p.add(mesh(new THREE.BoxGeometry(2.4, 0.1, 4.9), std(0x2A3550, { metalness: 0.4 }), 0, 0.12, 0)); return p; });
const bC = car('classic'), bM = car('modern'); bC.rotation.y = -Math.PI / 2; bM.rotation.y = -Math.PI / 2; bC.position.y = bM.position.y = 0.17; plates[0].add(bC); plates[1].add(bM);
function studioReset() {
  Object.values(sLab).forEach(l => fade(l, 0)); [...dig, dig1].forEach(d => fade(d, 0)); [...air, ...cool].forEach(g => g.visible = false); pipes.forEach(p => p.visible = false);
  engGlow.material.opacity = 0; motorGlow.material.opacity = 0; downA.forEach(a => a.visible = false); bal.visible = false; st.userData.disc.visible = st.userData.ring.visible = true;
  for (const c of [sC, sM]) { c.visible = false; c.position.set(0, 0.12, 0); c.rotation.set(0, 0, 0); c.scale.set(1, 1, 1); setShell(c, 1); c.userData.wing.visible = false; c.userData.wing.scale.set(1, 1, 1); steer(c, 0);
    c.userData.engine.visible = true; c.userData.radiators.forEach(r => r.visible = c === sM); if (c.userData.fan) c.userData.fan.visible = true; c.userData.body.scale.set(1, 1, 1); }
  for (const c of [sC, sM]) c.children.forEach(o => { if (o.isMesh && o.userData.inner) o.visible = true; });
  for (const c of [sC, sM]) { c.userData.shell.forEach(m => m.position.y = m.userData.y0); c.userData.wheels.forEach(w => w.pivot.position.z = w.z0); }
}
for (const c of [sC, sM]) { c.userData.shell.forEach(m => m.userData.y0 = m.position.y); c.userData.wheels.forEach(w => w.z0 = w.pivot.position.z); }

// ================================================================ DIORAMA: table-top curve seen from above
const dio = studio(); dio.userData.disc.visible = false; dio.userData.ring.visible = false;
const table = mesh(new THREE.CylinderGeometry(15, 15, 0.6, 64), std(0x2A3550, { metalness: 0.3 }), 0, -0.3, 0); dio.add(table);
const R0 = 9;   // curve radius (m)
{ const rg = mesh(new THREE.RingGeometry(R0 - 3.2, R0 + 3.2, 64, 1, 0, Math.PI * 1.2), lam(0x24262C), 0, 0.02, 0); rg.rotation.x = -Math.PI / 2; dio.add(rg);
  for (const r of [R0 - 3.1, R0 + 3.1]) { const e = mesh(new THREE.RingGeometry(r - 0.06, r + 0.06, 64, 1, 0, Math.PI * 1.2), basic(0xB8B2A2), 0, 0.03, 0); e.rotation.x = -Math.PI / 2; dio.add(e); }
  const grassR = mesh(new THREE.CircleGeometry(15, 64), lam(0x1C3A33), 0, 0.005, 0); grassR.rotation.x = -Math.PI / 2; dio.add(grassR);
  dio.add(forest(70, () => { const a = rnd() * 6.28, r = rnd() * 15; if (Math.abs(r - R0) < 4.2 && (a < Math.PI * 1.25 || a > 6.2)) return null; return [Math.cos(a) * r, 0, -Math.sin(a) * r]; }, 0.8, 1.6)); }
const dC = car('classic'), dM = car('modern'); dio.add(dC, dM);
const weight = glow(PAL.orange, 1.6, 0.9); const wBall = mesh(new THREE.SphereGeometry(0.32, 12, 8), basic(PAL.orange)); dio.add(weight, wBall);
const rod = mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 6), basic(0xFFD34D), 0, 0, 0); dio.add(rod);
const swingA = arrow(0xFF4A5A); dio.add(swingA);
const dLab = { pend: label('PENDULUM', '#FFD34D'), lift: label('LIFT OFF', '#FFFFFF'), over: label('TAIL SWINGS OUT', '#FF8A8A'),
  awd: label('ALL-WHEEL DRIVE'), rws: label('REAR-WHEEL STEERING', '#9FD4FF'), wide: label('WIDER REAR TYRES', '#FFFFFF') };
Object.values(dLab).forEach(l => dio.add(l));
const wheelGlows = new Map(); for (const c of [dC, dM]) wheelGlows.set(c, c.userData.wheels.map(w => { const g = glow(0xFFD34D, 1.3, 0); dio.add(g); return g; }));
// car on the curve: angle phi (rad) along the arc, yaw offset beta (tail out = positive)
function onArc(c, phi, beta, r = R0) { c.position.set(r * Math.cos(phi), 0, -r * Math.sin(phi)); c.rotation.set(0, phi + Math.PI / 2 + beta, 0); spinWheels(c, phi * r); }

// ================================================================ scenes
const scenes = [];
const upd = () => { st.updateMatrixWorld(true); dio.updateMatrixWorld(true); world.updateMatrixWorld(true); };
const cp0 = V3();
// 0 hook: both cars parked side by side at night
scenes.push({ from: 0, scene: world, update: (t, lt, u) => {
  worldReset();
  wC.position.set(18, 0, -6.8); wM.position.set(18, 0, -4.2); wC.rotation.y = wM.rotation.y = 0.0;
  wC.position.x = 17.9; wM.position.x = 17.7;
  const cp = V3(lerp(27, 23.5, ease(u)), lerp(2.6, 1.5, u), lerp(-15, -12.5, ease(u)));
  wLab.y64.position.set(18, 2.2, -7.4); wLab.now.position.set(18, 2.2, -3.6);
  fade(wLab.y64, seg(t, 0.2, 0.6)); fade(wLab.now, seg(t, 0.5, 0.9));
  fixSize(wLab.y64, cp, 0.045); fixSize(wLab.now, cp, 0.045);
  return { pos: cp, tgt: V3(lerp(17, 18, u), 0.8, -5.5), fov: 42, exposure: 1.35 };
} });
// 1 how it was built: assembly on the turntable, then the classic grows into today's car
scenes.push({ from: 1, scene: st, update: (t, lt, u) => {
  studioReset(); const tb = wt(1, 'built'), tg = wt(1, 'grew');
  const a = lt * 0.25; sC.visible = true; sC.rotation.y = a; sM.rotation.y = a;
  const k = seg(t, S[1].a - 0.1, tb + 0.3);
  // body drops onto the chassis, wheels slide in
  sC.userData.shell.forEach(m => m.position.y = m.userData.y0 + lerp(1.6, 0, k)); setShell(sC, lerp(0.15, 1, k));
  sC.userData.wheels.forEach(w => w.pivot.position.z = w.z0 + w.side * lerp(1.0, 0, seg(t, S[1].a, tb)));
  const g = seg(t, tg - 0.3, tg + 0.6); const sx = lerp(1, DIMS.modern.L / DIMS.classic.L, g), sz = lerp(1, DIMS.modern.W / DIMS.classic.W, g);
  sC.scale.set(sx, 1, sz); if (g > 0.98) { sC.visible = false; sM.visible = true; }
  fade(sLab.y1, seg(t, S[1].a + 0.3, S[1].a + 0.7) * (1 - g)); fade(sLab.y2, g);
  sLab.y1.position.set(0, 2.5, 0); sLab.y2.position.set(0, 2.5, 0);
  const cp = orbitCam(0.9, lerp(11.5, 10.5, u), lerp(4.0, 3.4, u), V3(0, 0, 0));
  fixSize(sLab.y1, cp, 0.045); fixSize(sLab.y2, cp, 0.045);
  return { pos: cp, tgt: V3(0, 0.7, 0), fov: 45, exposure: 1.3 };
} });
// 2 Frankfurt 1963: "901" becomes "911"
scenes.push({ from: 2, scene: st, update: (t, lt, u) => {
  studioReset(); sC.visible = true; sC.rotation.y = 0.5 + lt * 0.12;
  const tf = wt(2, 'frankfurt'), t9 = wt(2, '901'), tp = wt(2, 'peugeot'), tz = wt(2, 'zero'), tb = wt(2, '911');
  fade(sLab.iaa, seg(t, tf - 0.2, tf + 0.3)); sLab.iaa.position.set(0, 1.9, 0);
  const da = seg(t, t9 - 0.2, t9 + 0.3);
  dig.forEach((d, i) => { d.position.set((i - 1) * 1.0, 3.3, 0); fade(d, da); });
  // the zero turns red, then flips into a one
  const red = seg(t, tz - 0.3, tz); dig[1].material.color.setRGB(1, lerp(1, 0.35, red), lerp(1, 0.4, red));
  const flip = seg(t, tb - 0.5, tb + 0.1);
  dig[1].material.opacity = da * (1 - clamp(flip * 2)); dig1.position.set(0, 3.3, 0); fade(dig1, clamp(flip * 2 - 1) * da);
  fade(sLab.peu, seg(t, tp - 0.1, tp + 0.3) * (1 - seg(t, tb - 0.4, tb))); sLab.peu.position.set(0, 4.4, 0);
  const cp = orbitCam(lerp(-0.35, 0.15, ease(u)), 10.5, 3.2, V3(0, 0, 0));
  [...dig, dig1].forEach(d => fixSize(d, cp, 0.11)); dig1.scale.y *= Math.abs(Math.cos((1 - flip) * Math.PI / 2)) || 1;
  fixSize(sLab.iaa, cp, 0.04); fixSize(sLab.peu, cp, 0.04);
  return { pos: cp, tgt: V3(0, 2.0, 0), fov: 48, exposure: 1.3 };
} });
// 3 cel close-up: air-cooled flat six behind the rear axle (Ali 16.12.: close-ups in the freewheel cel look)
scenes.push({ from: 3, close: 'engineAir' });
// 4 one tonne, 210 km/h, skinny tyres: classic on the night road
scenes.push({ from: 4, scene: world, update: (t, lt, u) => {
  worldReset(); wM.visible = false;
  const tk = wt(4, 'tonne'), t2 = wt(4, '210'), ts = wt(4, 'skinny');
  const x = -40 + lt * 26; wC.position.set(x, 0, -1.9); spinWheels(wC, x);
  wLab.kg.position.set(x, 2.3, -1.9); fade(wLab.kg, seg(t, tk - 0.4, tk) * (1 - seg(t, t2 - 0.4, t2)));
  wLab.kmh.position.set(x + 0.5, 2.3, -1.9); fade(wLab.kmh, seg(t, t2 - 0.2, t2 + 0.2) * (1 - seg(t, ts - 0.4, ts)));
  const rw = V3(x + DIMS.classic.ra, 0.3, -1.9 + 0.75); wLab.tyre.position.set(rw.x, 1.25, rw.z + 0.4); fade(wLab.tyre, seg(t, ts - 0.1, ts + 0.3));
  const close = seg(t, ts - 0.6, ts + 0.4);
  const cp = vlerp(V3(x + 3, 1.6, 6.5), V3(x - 1.3, 0.55, 2.0), close);
  fixSize(wLab.kg, cp, 0.045); fixSize(wLab.kmh, cp, 0.05); fixSize(wLab.tyre, cp, 0.04);
  return { pos: cp, tgt: vlerp(V3(x + 0.2, 0.7, -1.9), V3(x + DIMS.classic.ra + 0.3, 0.4, -1.2), close), fov: 46, exposure: 1.4 };
} });
// 5 pendulum: weight at the back, lift off mid-corner, the tail swings round
scenes.push({ from: 5, scene: dio, update: (t, lt, u) => {
  dM.visible = false; dC.visible = true; Object.values(dLab).forEach(l => fade(l, 0)); wheelGlows.forEach(a => a.forEach(g => g.material.opacity = 0));
  const tw = wt(5, 'weight'), tp = wt(5, 'pendulum'), tl = wt(5, 'lift'), tt = wt(5, 'tail'), tsw = wt(5, 'swing');
  const phi = 0.12 + lt * 0.17 * (1 - 0.35 * seg(t, tl, tsw + 0.6));
  const beta = 0.42 * seg(t, tl + 0.1, tsw + 0.5) - 0.0;
  onArc(dC, phi, beta, R0 + 0.8 * seg(t, tl, tsw + 0.6)); steer(dC, -0.25 * seg(t, tl, tsw));
  upd(); const ep = dC.userData.engine.getWorldPosition(V3()); ep.y = 1.0; const cg = dC.localToWorld(V3(0.1, 1.0, 0));
  weight.position.copy(ep); wBall.position.copy(ep); const wk = seg(t, tw - 0.2, tw + 0.3); weight.material.opacity = 0.9 * wk; wBall.visible = wk > 0.05; wBall.scale.setScalar(0.4 + 0.6 * wk);
  rod.visible = t > tp - 0.3; rod.position.copy(cg).add(ep).multiplyScalar(0.5); rod.scale.y = cg.distanceTo(ep); rod.quaternion.setFromUnitVectors(Y, ep.clone().sub(cg).normalize());
  fade(dLab.pend, seg(t, tp - 0.2, tp + 0.2) * (1 - seg(t, tl - 0.2, tl))); dLab.pend.position.copy(ep).add(V3(0, 1.6, 0));
  fade(dLab.lift, seg(t, tl - 0.1, tl + 0.2) * (1 - seg(t, tt - 0.3, tt))); dLab.lift.position.copy(cg).add(V3(0, 2.2, 0));
  fade(dLab.over, seg(t, tt - 0.1, tt + 0.3)); dLab.over.position.copy(ep).add(V3(0, 2.2, 0));
  swingA.visible = t > tt - 0.2; const side = V3(0, 0, 1).applyAxisAngle(Y, dC.rotation.y); setArrow(swingA, ep.clone().add(V3(0, 0.3, 0)).add(side.clone().multiplyScalar(-0.9)), side.clone().multiplyScalar(-1), 2.2 * seg(t, tt - 0.2, tt + 0.3) + 0.01, 0.16);
  const c = dC.position; const cp = V3(c.x + 3, 15, c.z + 8);
  Object.values(dLab).forEach(l => fixSize(l, cp, 0.04));
  return { pos: cp, tgt: V3(c.x, 0, c.z), fov: 46, exposure: 1.3 };
} });
// 6 1975: the first 911 Turbo, wider hips and the rear wing
scenes.push({ from: 6, scene: st, update: (t, lt, u) => {
  studioReset(); sC.visible = true; sC.rotation.y = -0.6 - lt * 0.12;
  const t1 = wt(6, '1975'), t2 = wt(6, '260'), tw = wt(6, 'wing'), tp = wt(6, 'press');
  sC.userData.body.scale.z = lerp(1, 1.08, seg(t, t1, t1 + 0.6));
  const wing = sC.userData.wing; wing.visible = t > tw - 0.6; wing.scale.set(1, seg(t, tw - 0.6, tw), 1);
  fade(sLab.t75, seg(t, t1 - 0.2, t1 + 0.3) * (1 - seg(t, t2 - 0.4, t2 - 0.1))); sLab.t75.position.set(0, 2.4, 0);
  fade(sLab.hp260, seg(t, t2 - 0.2, t2 + 0.3) * (1 - seg(t, tw - 0.5, tw - 0.2))); sLab.hp260.position.set(0, 2.4, 0);
  upd(); const ep = sC.userData.engine.getWorldPosition(V3()); engGlow.position.copy(ep).add(V3(0, 0.4, 0)); engGlow.material.opacity = 0.6 * seg(t, t2 - 0.2, t2 + 0.3) * (0.8 + 0.2 * Math.sin(t * 20));
  setShell(sC, lerp(1, 0.55, seg(t, t2 - 0.3, t2)) * 1 + 0.45 * seg(t, tw - 0.8, tw - 0.2));
  const wp = wing.getWorldPosition(V3());
  fade(sLab.wing, seg(t, tw - 0.2, tw + 0.2)); sLab.wing.position.copy(wp).add(V3(0, 1.6, 0));
  downA.forEach((a, i) => { a.visible = t > tp - 0.2; const off = V3(0, 0, (i - 0.5) * 1.1).applyAxisAngle(Y, sC.rotation.y); setArrow(a, wp.clone().add(off).add(V3(0, 1.25 - 0.12 * Math.sin(t * 6), 0)), V3(0, -1, 0), 0.9 * seg(t, tp - 0.2, tp + 0.3) + 0.01, 0.08); });
  const cp = orbitCam(lerp(-2.0, -2.3, ease(u)), 9.5, lerp(3.6, 3.0, u), V3(0, 0, 0));
  [sLab.t75, sLab.hp260, sLab.wing].forEach(l => fixSize(l, cp, 0.042));
  return { pos: cp, tgt: V3(0, 0.9, 0), fov: 46, exposure: 1.3 };
} });
// 7-9 cel close-ups: water cooling, twin-turbo hybrid, AWD + rear-wheel steering
scenes.push({ from: 7, close: 'cooling' });
scenes.push({ from: 8, close: 'turboHybrid' });
scenes.push({ from: 9, close: 'axles' });
// 10 0-100 in 2.5 s, 322 km/h: launch on the night road
scenes.push({ from: 10, scene: world, update: (t, lt, u) => {
  worldReset(); wC.visible = false;
  const tz = wt(10, 'zero'), t25 = wt(10, '2.5'), t3 = wt(10, '322');
  const tt = Math.max(0, t - tz + 0.2); const x = 60 + 0.5 * 11 * tt * tt;   // ~11 m/s² launch
  wM.position.set(x, 0, -1.9); spinWheels(wM, x); wM.userData.wing.visible = true;
  const back = Math.min(x - 60, 40);
  const cp = V3(x - 7 - Math.min(tt * 2.5, 6), 1.9 + 0.2 * Math.sin(t * 30) * clamp(tt / 3) * 0.1, -1.9 + 3.6 - Math.min(tt, 1.5));
  trail.forEach((m, i) => { m.visible = tt > 0.4; const L = Math.min(back, 24); const z = -1.9 + (i ? 0.8 : -0.8);
    m.scale.x = L; m.position.set(x - DIMS.modern.L / 2 - L / 2, 0.74 * 0.985, z); m.material.opacity = 0.55 * clamp(tt - 0.4); m.rotation.y = 0; m.rotation.x = 0; });
  fade(wLab.s100, seg(t, t25 - 0.2, t25 + 0.2) * (1 - seg(t, t3 - 0.4, t3 - 0.1))); wLab.s100.position.set(x, 2.5, -1.9);
  fade(wLab.vmax, seg(t, t3 - 0.1, t3 + 0.2)); wLab.vmax.position.set(x, 2.5, -1.9);
  fixSize(wLab.s100, cp, 0.045); fixSize(wLab.vmax, cp, 0.06);
  return { pos: cp, tgt: V3(x + 2, 0.8, -1.9), fov: lerp(42, 58, seg(t, tz, t3)), exposure: 1.4 };
} });
// 11 the price is weight: balance
scenes.push({ from: 11, scene: st, update: (t, lt, u) => {
  studioReset(); bal.visible = true; st.userData.disc.visible = st.userData.ring.visible = false;
  const tw = wt(11, 'weight'), ta = wt(11, 'airbags'), tc = wt(11, 'crash'), th = wt(11, 'hybrid'), thf = wt(11, 'half');
  beam.rotation.z = -0.13 * seg(t, tw - 0.3, tw + 0.6) - 0.05 * seg(t, th, thf + 0.3);
  plates.forEach(p => p.rotation.z = -beam.rotation.z);
  upd(); const pC = bC.getWorldPosition(V3()), pM = bM.getWorldPosition(V3());
  fade(sLab.w64, seg(t, tw - 0.2, tw + 0.2)); sLab.w64.position.copy(pC).add(V3(0, 2.2, 0));
  fade(sLab.bag, seg(t, ta - 0.1, ta + 0.2) * (1 - seg(t, thf - 0.3, thf))); sLab.bag.position.copy(pM).add(V3(-1.0, 2.0, 0));
  fade(sLab.crash, seg(t, tc - 0.1, tc + 0.2) * (1 - seg(t, thf - 0.3, thf))); sLab.crash.position.copy(pM).add(V3(-1.3, 2.8, 0));
  fade(sLab.hyb, seg(t, th - 0.1, th + 0.2) * (1 - seg(t, thf - 0.3, thf))); sLab.hyb.position.copy(pM).add(V3(-1.0, 3.6, 0));
  fade(sLab.wNow, seg(t, thf - 0.1, thf + 0.3)); sLab.wNow.position.copy(pM).add(V3(-1.5, 2.4, 0));
  const cp = V3(lerp(-0.6, 0.6, ease(u)), lerp(4.6, 4.0, u), lerp(22, 20.5, u));
  [sLab.w64, sLab.bag, sLab.crash, sLab.hyb, sLab.wNow].forEach(l => fixSize(l, cp, 0.034));
  return { pos: cp, tgt: V3(0, 2.0, 0), fov: 46, exposure: 1.3 };
} });
// 12 same silhouette, 5x the power: both cars side by side, camera rises
scenes.push({ from: 12, scene: world, update: (t, lt, u) => {
  worldReset(); const tf = wt(12, 'five'), tw = wt(12, 'which');
  const x = 140 + lt * 14; wC.position.set(x - 0.2, 0, -1.9); wM.position.set(x, 0, 1.9); spinWheels(wC, x); spinWheels(wM, x);
  wM.userData.wing.visible = true;
  wLab.hp1.position.set(x, 2.2, -1.9); wLab.hp2.position.set(x, 2.2, 1.9); wLab.x5.position.set(x, 3.4, 0); wLab.q.position.set(x, 3.4, 0);
  fade(wLab.y64, seg(t, S[12].a, S[12].a + 0.3) * (1 - seg(t, tf - 0.4, tf - 0.1))); wLab.y64.position.set(x, 2.2, -1.9);
  fade(wLab.now, seg(t, S[12].a, S[12].a + 0.3) * (1 - seg(t, tf - 0.4, tf - 0.1))); wLab.now.position.set(x, 2.2, 1.9);
  fade(wLab.hp1, seg(t, tf - 0.2, tf + 0.2)); fade(wLab.hp2, seg(t, tf - 0.2, tf + 0.2));
  fade(wLab.x5, seg(t, tf, tf + 0.3) * (1 - seg(t, tw - 0.3, tw))); fade(wLab.q, seg(t, tw - 0.1, tw + 0.3));
  const cp = V3(x + lerp(9, 5, ease(u)), lerp(2.0, 7.5, ease(u)), lerp(6.5, 9, ease(u)));
  [wLab.hp1, wLab.hp2, wLab.y64, wLab.now].forEach(l => fixSize(l, cp, 0.042)); fixSize(wLab.x5, cp, 0.05); fixSize(wLab.q, cp, 0.06);
  return { pos: cp, tgt: V3(x - 0.5, 0.6, 0), fov: 46, exposure: 1.4 };
} });

// runtime (as v3d core.runtime, plus cel close-up scenes with 2D labels and a cream dip at their cuts)
{
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(W, H); renderer.setPixelRatio(1); renderer.localClippingEnabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const out = document.getElementById('out'); const ctx = out.getContext('2d');
  const overlay = makeOverlay(timing, script); const CU = createCloseups(THREE, makeCar, W, H); const labels = [];
  const camera = new THREE.PerspectiveCamera(55, W / H, 0.05, 8000);
  const starts = scenes.map(s => Math.max(0, S[s.from].a - 0.12));
  const tmp = document.createElement('canvas'); tmp.width = W / 4; tmp.height = H / 4; const tc = tmp.getContext('2d');
  window.renderFrame = t => {
    let i = 0; while (i + 1 < scenes.length && t >= starts[i + 1]) i++;
    const sc = scenes[i]; const t0 = starts[i], t1 = i + 1 < scenes.length ? starts[i + 1] : DUR; const lt = t - t0, u = lt / (t1 - t0);
    labels.length = 0; let bloom = 0.7;
    if (sc.close) {
      CU.shots[sc.close](t, lt, u, camera, wt, S, labels); renderer.toneMapping = THREE.NoToneMapping; renderer.render(CU.scene, camera); bloom = 0;
    } else {
      const cam = sc.update(t, lt, u, camera, t1 - t0) || {};
      camera.position.copy(cam.pos); camera.fov = cam.fov || 55; camera.near = cam.near || 0.1; camera.far = 8000; camera.updateProjectionMatrix(); camera.up.set(0, 1, 0); camera.lookAt(cam.tgt);
      renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = cam.exposure || 1.35; renderer.render(sc.scene, camera); bloom = cam.bloom ?? 0.7;
    }
    ctx.drawImage(renderer.domElement, 0, 0);
    if (bloom > 0) { tc.clearRect(0, 0, W / 4, H / 4); tc.filter = 'brightness(0.9) contrast(3.2) brightness(0.55) blur(3px)'; tc.drawImage(renderer.domElement, 0, 0, W / 4, H / 4); tc.filter = 'none';
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = bloom; ctx.drawImage(tmp, 0, 0, W, H); ctx.restore(); }
    CU.drawLabels(ctx, camera, labels);
    const fin = i === 0 ? 1 : clamp(lt / 0.25), fend = i === scenes.length - 1 ? clamp((DUR - t) / 0.6) : 1; const f = Math.min(fin, fend);
    const cel = sc.close || (scenes[i - 1] && scenes[i - 1].close && lt < 0.3);
    if (f < 1) { ctx.fillStyle = cel ? `rgba(244,241,234,${1 - f})` : `rgba(0,0,0,${1 - f})`; ctx.fillRect(0, 0, W, H); }
    overlay(ctx, t);
    return out.toDataURL('image/jpeg', 0.92);
  };
  window.ready = true;
}
window.DUR = DUR;
