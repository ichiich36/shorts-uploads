import { THREE, W, H, PAL, rnd, reseed, clamp, ease, easeOut, seg, lerp, V3, vlerp, glow, textSprite, canvasTex,
  lam, std, basic, mesh, skyDome, stars, moon, nightLights, terrain, mountain, forest, person, walkPose, torch, flicker,
  runtime, nightScene } from '../core.js';

const timing = await (await fetch('timing.json')).json();
const script = await (await fetch('script.json')).json();
const DUR = timing.words[timing.words.length - 1].b + 1.3;
const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const wt = (s, w, n = 0) => { const ws = timing.words.filter(x => x.s === s && norm(x.w).startsWith(norm(w))); return (ws[n] || ws[0] || { a: timing.sents[s].a }).a; };
const STONE = PAL.stone, WOOD = 0x8A5A32;
const Y = V3(0, 1, 0);
reseed(21);

function fixSize(sp, camPos, k) { const w = new THREE.Vector3(); sp.getWorldPosition(w); const d = w.distanceTo(camPos); const r = sp.userData.r || (sp.userData.r = sp.scale.x / sp.scale.y); sp.scale.set(d * k * r, d * k, 1); }
function stoneMat(j = 0.05) { return lam(new THREE.Color(STONE).offsetHSL(0.02, 0.05, (rnd() - 0.5) * j)); }
// arch bay shape (pier-to-pier), spanning x in [-w/2, w/2], opening radius r, spring line ys, bottom y0, top y1
function bayShape(w, r, ys, y0, y1) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, y0); s.lineTo(-r, y0); s.lineTo(-r, ys); s.absarc(0, ys, r, Math.PI, 0, true); s.lineTo(r, y0); s.lineTo(w / 2, y0);
  s.lineTo(w / 2, y1); s.lineTo(-w / 2, y1); s.closePath(); return s;
}
function bay(w, r, ys, y0, y1, depth, mat) {
  const g = new THREE.ExtrudeGeometry(bayShape(w, r, ys, y0, y1), { depth, bevelEnabled: false, curveSegments: 12 }); g.translate(0, 0, -depth / 2);
  return new THREE.Mesh(g, mat);
}

// ================= world: valley with the finished aqueduct =================
const world = nightScene(0.0016);
const moonDir = V3(-0.3, 0.33, -1).normalize();
world.add(skyDome(3000)); world.add(stars(2800)); world.add(moon(moonDir, 2600, 55)); nightLights(world, moonDir, 1.9);
const ground = x => 46 * (1 - Math.exp(-Math.pow(x / 115, 2)));
const hW = (x, z) => ground(x) + 2 * Math.sin(z * 0.03 + x * 0.02) + Math.max(0, Math.abs(z) - 250) * 0.25 - 4 * Math.exp(-Math.pow(x / 14, 2));
world.add(terrain(1600, 160, hW));
const river = mesh(new THREE.PlaneGeometry(14, 1600), lam(0x1E3A5A), 0, -2.2, 0); river.rotation.x = -Math.PI / 2; world.add(river);
for (let i = 0; i < 12; i++) { const m = mountain(180 + rnd() * 150, 280 + rnd() * 200); m.position.set((rnd() - 0.5) * 1600, 100, -650 - rnd() * 400); world.add(m); }
world.add(forest(6000, () => { const x = (rnd() - 0.5) * 1400, z = (rnd() - 0.5) * 1400; if (Math.abs(z) < 14 && Math.abs(x) < 170) return null; if (Math.abs(x) < 9) return null; return [x, hW(x, z), z]; }, 3.5, 6.5));
// aqueduct along x (3 tiers like the big Roman bridges)
const aq = new THREE.Group(); world.add(aq);
const T1 = 22, T2 = 38, T3 = 47, TOP = 50.5;
for (let i = -7; i <= 7; i++) {
  const x = i * 22; const g = ground(x);
  if (g < T1 - 4) { const b = bay(22, 8, 14, -8, T1, 7, stoneMat()); b.position.x = x; aq.add(b); }
  if (g < T2 - 3) { const b = bay(22, 8, T1 + 8, Math.min(T1, g - 4), T2, 6, stoneMat()); b.position.x = x; aq.add(b); }
}
for (let i = -24; i <= 24; i++) { const x = i * 7.333; const g = ground(x); if (g < T3 - 2) { const b = bay(7.333, 2.6, T2 + 4.5, Math.min(T2, g - 4), T3, 4.6, stoneMat()); b.position.x = x; aq.add(b); } }
const chanLen = 2 * 175;
aq.add(mesh(new THREE.BoxGeometry(chanLen, TOP - T3, 4.8), stoneMat(), 0, (T3 + TOP) / 2, 0));
aq.add(mesh(new THREE.BoxGeometry(chanLen, 0.5, 5.2), lam(0x555A66), 0, TOP + 0.25, 0));
// flowing water glints on top (visible as a shimmering line)
const flow = new THREE.Group(); world.add(flow);
for (let i = 0; i < 120; i++) { const s = glow(0x8FD3FF, 1.6, 0.7); s.userData.o = rnd(); flow.add(s); }
function updFlow(t) { flow.children.forEach(s => { const k = (t * 0.04 + s.userData.o) % 1; s.position.set(lerp(-170, 170, k), TOP + 0.9, (s.userData.o - 0.5) * 1.6); }); }
// torches along the valley floor (warm points)
const wTorches = []; for (let i = 0; i < 8; i++) { const tc = torch(); const x = -60 + i * 17 + rnd() * 5, z = 14 + rnd() * 10; tc.position.set(x, hW(x, z), z); world.add(tc); wTorches.push(tc); }

// surveyors with the chorobates on a hillside
const sv = new THREE.Group(); world.add(sv);
const SX = -150, SZ = 60; sv.position.set(SX, hW(SX, SZ), SZ);
const choro = new THREE.Group(); sv.add(choro);
choro.add(mesh(new THREE.BoxGeometry(6, 0.25, 0.45), lam(WOOD), 0, 1.05, 0));
for (const x of [-2.7, 2.7]) for (const z of [-0.18, 0.18]) { const l = mesh(new THREE.BoxGeometry(0.12, 1.1, 0.12), lam(0x6E4526), x, 0.5, z); l.rotation.x = z * 0.6; choro.add(l); }
for (const x of [-2.2, 2.2]) { const b = mesh(new THREE.BoxGeometry(0.08, 0.7, 0.08), lam(0x6E4526), x * 0.9, 0.6, 0); b.rotation.z = x > 0 ? 0.6 : -0.6; choro.add(b); }
const groove = mesh(new THREE.BoxGeometry(4.2, 0.05, 0.14), basic(0x6FE3FF), 0, 1.19, 0); choro.add(groove);
for (const x of [-2.5, 2.5]) { const pl = mesh(new THREE.BoxGeometry(0.02, 0.5, 0.02), lam(0x222222), x, 0.85, 0.27); choro.add(pl); const bob = mesh(new THREE.SphereGeometry(0.05, 6, 4), lam(0x888888), x, 0.6, 0.27); choro.add(bob); }
const surveyors = [person(0x8A3B2E), person(0xC9B48A)];
surveyors[0].position.set(-3.6, 0, 0.6); surveyors[0].rotation.y = 0.3; surveyors[1].position.set(3.8, 0, -0.5); surveyors[1].rotation.y = Math.PI + 0.4;
surveyors.forEach(p => sv.add(p));
const svT = torch(); svT.position.set(-4.3, 0, 1.4); sv.add(svT);
const stakes = []; for (let i = 0; i < 10; i++) { const x = SX + 10 + i * 9, z = SZ - i * 1.5; const st = mesh(new THREE.BoxGeometry(0.12, 1.2, 0.12), lam(0xD8C9A0), x, hW(x, z) + 0.5, z); world.add(st); const g = glow(0xFFD34D, 1.0, 0); g.position.set(x, hW(x, z) + 1.3, z); world.add(g); stakes.push(g); }
const choroLbl = textSprite('CHOROBATES', { size: 1, color: '#FFD34D' }); choroLbl.position.set(0, 2.6, 0); sv.add(choroLbl);

// ================= diorama: gradient, tunnel and valley =================
const dio = new THREE.Scene(); dio.background = new THREE.Color(0x0B111C);
dio.add(new THREE.HemisphereLight(0x6A7FAC, 0x10141C, 2.6)); const dk = new THREE.DirectionalLight(0xB8CCF0, 3.0); dk.position.set(-2, 4, 3); dio.add(dk);
dio.add(mesh(new THREE.BoxGeometry(13, 0.3, 3.4), lam(0x1A2232), 0, -1.6, 0));
const Lc = x => 1.0 - 0.04 * (x + 5.5); // channel line, gently falling
const bump = (x, c, w) => Math.abs(x - c) > w ? 0 : 0.5 + 0.5 * Math.cos(Math.PI * (x - c) / w);
const dH = x => Lc(x) + 0.75 * bump(x, -2.6, 2.3) - 1.6 * bump(x, 1.4, 1.5) - 0.12 + (x < -5 ? 0.1 : 0);
const dioT = terrain(12, 120, (x, z) => dH(x) + 0.05 * Math.sin(z * 4 + x * 3) - 1.5 * 0, 0x15302A, 0x1C3A33);
dioT.scale.z = 0.25; dioT.material.transparent = true; dio.add(dioT);
const dioBase = mesh(new THREE.BoxGeometry(12, 0.05, 3), lam(0x15302A), 0, -1.45, 0); dio.add(dioBase);
// skirt: vertical front face of the cut-away so the section reads as solid ground
const skS = new THREE.Shape(); skS.moveTo(-6, -1.45); for (let i = 0; i <= 120; i++) { const x = -6 + i * 0.1; skS.lineTo(x, dH(x)); } skS.lineTo(6, -1.45); skS.closePath();
const skirt = new THREE.Mesh(new THREE.ShapeGeometry(skS), lam(0x2A2420, { transparent: true, side: THREE.DoubleSide })); skirt.position.z = 1.5; dio.add(skirt);
const chanPts = []; for (let i = 0; i <= 100; i++) { const x = -5.5 + i * 0.105; chanPts.push(V3(x, Lc(x), 1.52)); }
const chanCurve = new THREE.CatmullRomCurve3(chanPts);
const chanTube = mesh(new THREE.TubeGeometry(chanCurve, 160, 0.04, 6), basic(0x6FE3FF)); dio.add(chanTube);
const drops = []; for (let i = 0; i < 40; i++) { const s = glow(0x8FD3FF, 0.18, 0.9); s.userData.o = rnd(); dio.add(s); drops.push(s); }
const spring = glow(0x6FE3FF, 0.8, 0.9); spring.position.set(-5.5, Lc(-5.5) + 0.05, 1.5); dio.add(spring);
const city = new THREE.Group(); dio.add(city);
for (let i = 0; i < 14; i++) { const x = 4.1 + rnd() * 1.7, z = -1 + rnd() * 2.4, h = 0.15 + rnd() * 0.25; const y0 = dH(x); city.add(mesh(new THREE.BoxGeometry(0.28, h, 0.28), lam(0xD8C9A0), x, y0 + h / 2, z)); const r = mesh(new THREE.ConeGeometry(0.22, 0.14, 4), lam(PAL.red), x, y0 + h + 0.07, z); r.rotation.y = Math.PI / 4; city.add(r); const wl = glow(PAL.win, 0.15, 0.8); wl.position.set(x, y0 + h * 0.6, z + 0.15); city.add(wl); }
const miniArches = new THREE.Group(); dio.add(miniArches);
for (let i = 0; i < 9; i++) { const x = 0.15 + i * 0.3; const top = Lc(x); const b = bay(0.3, 0.1, top - 0.35, dH(x) - 0.3, top - 0.02, 0.12, lam(STONE)); b.position.set(x, 0, 1.52); miniArches.add(b); }
const dLbl = { slope: textSprite('DROP: ~2–3 cm PER 100 m', { size: 0.4, color: '#FFD34D' }), src: textSprite('SPRING', { size: 0.32, color: '#6FE3FF' }), city: textSprite('CITY', { size: 0.32, color: '#F5D9A0' }), tun: textSprite('TUNNEL', { size: 0.32, color: '#FFFFFF' }), br: textSprite('BRIDGE', { size: 0.32, color: '#FFFFFF' }) };
dLbl.slope.position.set(-0.4, 2.7, 1.5); dLbl.src.position.set(-5.4, 2.0, 1.5); dLbl.city.position.set(5.0, 1.2, 1.5); dLbl.tun.position.set(-2.6, 0.25, 1.6); dLbl.br.position.set(1.4, 1.1, 1.6);
Object.values(dLbl).forEach(l => dio.add(l));
function dioUpdate(t, phase, lt) {
  drops.forEach(d => { const k = (t * 0.07 + d.userData.o) % 1; d.position.copy(chanCurve.getPointAt(k)); });
  const xray = phase === 1 ? seg(lt, 0.3, 1.5) : 0;
  dioT.material.opacity = 1 - 0.6 * xray; skirt.material.opacity = 1 - 0.75 * xray;
  dioT.material.depthWrite = xray < 0.5;
  const arT = wt(4, 'arches');
  const ar = phase === 1 ? seg(t, arT - 1.2, arT + 0.2) : 0;
  miniArches.children.forEach((b, i) => { const k = clamp(ar * 1.6 - i * 0.07); b.scale.set(1, Math.max(0.001, k), 1); b.position.y = (1 - k) * (dH(0.15 + i * 0.3) - 0.3); });
  dLbl.slope.visible = phase === 0 && t > wt(3, 'centimetres') - 0.2;
  dLbl.src.visible = dLbl.city.visible = true;
  dLbl.tun.visible = phase === 1 && t > wt(4, 'underground') - 0.2; dLbl.br.visible = phase === 1 && t > arT;
  // channel tube visible everywhere in phase 1 (through the transparent hill)
  chanTube.material.depthTest = phase === 0;
}

// ================= construction site =================
const site = nightScene(0.004);
site.add(skyDome(1500)); site.add(stars(1400)); site.add(moon(V3(0.35, 0.3, -1).normalize(), 1300, 30));
nightLights(site, V3(0.35, 0.3, -1).normalize(), 1.9);
const fire = new THREE.PointLight(0xFFB060, 260, 70, 1.4); fire.position.set(-2, 7, 26);
const qLight = new THREE.PointLight(0xFFB060, 120, 30, 1.4); site.add(qLight); site.add(fire);
const hS = (x, z) => 0.6 * Math.sin(x * 0.07) * Math.cos(z * 0.05) + Math.max(0, -z - 40) * 0.35 + Math.max(0, z - 60) * 0.3;
site.add(terrain(900, 100, hS, 0x2A2A22, 0x33322A));
for (let i = 0; i < 10; i++) { const m = mountain(150 + rnd() * 100, 220 + rnd() * 140); m.position.set((rnd() - 0.5) * 900, 80, -380 - rnd() * 200); site.add(m); }
site.add(forest(2500, () => { const x = (rnd() - 0.5) * 800, z = (rnd() - 0.5) * 800; if (Math.hypot(x - 10, z) < 60) return null; return [x, hS(x, z), z]; }, 4, 8));
const PIER = (x0, x1, h) => { const m = mesh(new THREE.BoxGeometry(x1 - x0, h, 6), stoneMat(), (x0 + x1) / 2, h / 2, 0); return m; };
// bay 1: piers at [-14,-10] and [10,14]; bay 2 opening [14,34], pier [34,38]
const piers = [PIER(-16, -10, 20), PIER(10, 14, 20), PIER(34, 38, 20)];
piers.forEach(p => site.add(p));
const imposts = [-10, 10, 14, 34].map(x => { const m = mesh(new THREE.BoxGeometry(1.2, 0.6, 6.4), lam(0x5A5E68), x + (x === -10 || x === 14 ? 0.4 : -0.4), 20.3, 0); site.add(m); return m; });
// centering (wooden frame)
function makeCentering() {
  const g = new THREE.Group(); const wm = lam(WOOD); const parts = [];
  const R0 = 9.8, N = 12;
  for (let i = 0; i < N; i++) { const a0 = Math.PI * i / N, a1 = Math.PI * (i + 1) / N; const am = (a0 + a1) / 2; const len = 2 * R0 * Math.sin((a1 - a0) / 2) + 0.1;
    for (const z of [-2.2, 2.2]) { const b = mesh(new THREE.BoxGeometry(len, 0.35, 0.35), wm, R0 * Math.cos(am), R0 * Math.sin(am), z); b.rotation.z = am + Math.PI / 2; g.add(b); parts.push(b); } }
  const tie = mesh(new THREE.BoxGeometry(19.6, 0.4, 0.4), wm, 0, 0.2, -2.2); const tie2 = tie.clone(); tie2.position.z = 2.2; g.add(tie); g.add(tie2); parts.unshift(tie, tie2);
  for (let i = 1; i < 6; i++) { const a = Math.PI * i / 6; for (const z of [-2.2, 2.2]) { const s = mesh(new THREE.BoxGeometry(0.25, R0 - 0.4, 0.25), wm, Math.cos(a) * (R0 - 0.4) / 2, Math.sin(a) * (R0 - 0.4) / 2, z); s.rotation.z = a - Math.PI / 2; g.add(s); parts.push(s); } }
  for (let k = 0; k < 7; k++) { const x = -8.5 + k * 2.83; const y = Math.sqrt(Math.max(0, R0 * R0 - x * x)); const lag = mesh(new THREE.BoxGeometry(0.5, 0.18, 4.8), lam(0x9C6A3E), x, y + 0.05, 0); lag.rotation.z = -Math.atan2(x, y); g.add(lag); parts.push(lag); }
  for (const x of [-9.3, 9.3]) { const p = mesh(new THREE.BoxGeometry(0.4, 20, 0.4), wm, x * 0.92, -10, 0); g.add(p); parts.push(p); }
  g.userData.parts = parts; return g;
}
const centering = makeCentering(); centering.position.set(0, 20.4, 0); site.add(centering);
// voussoirs: ring between r=10 and r=12.2, 15 stones, keystone in the middle
const VN = 15; const vous = [];
for (let i = 0; i < VN; i++) {
  const a0 = Math.PI * (1 - i / VN), a1 = Math.PI * (1 - (i + 1) / VN), r0 = 10.2, r1 = 12.4;
  const s = new THREE.Shape(); s.moveTo(r0 * Math.cos(a0), r0 * Math.sin(a0)); s.lineTo(r1 * Math.cos(a0), r1 * Math.sin(a0)); s.lineTo(r1 * Math.cos(a1), r1 * Math.sin(a1)); s.lineTo(r0 * Math.cos(a1), r0 * Math.sin(a1)); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 6, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 1 }); geo.translate(0, 0, -3);
  const m = new THREE.Mesh(geo, i === 7 ? lam(0x6A6E7A) : stoneMat(0.08)); m.position.set(0, 20.4, 0); site.add(m); vous.push(m);
}
const keyGlow = glow(0xFFD34D, 6, 0); keyGlow.position.set(0, 20.4 + 11.3, 3.2); site.add(keyGlow);
const keyLbl = textSprite('KEYSTONE', { size: 1, color: '#FFD34D' }); keyLbl.position.set(0, 28.6, 3.5); site.add(keyLbl);
const centLbl = textSprite('CENTERING', { size: 1, color: '#FFD34D' }); centLbl.position.set(0, 16, 3.5); site.add(centLbl);
const ORDER = [0, 14, 1, 13, 2, 12, 3, 11, 4, 10, 5, 9, 6, 8, 7];
// spandrel fill above the ring (appears in the crane scene)
const spandrel = new THREE.Group(); site.add(spandrel);
const spS = new THREE.Shape(); spS.moveTo(-16, 20.4); spS.lineTo(-12.4, 20.4); spS.absarc(0, 20.4, 12.4, Math.PI, 0, true); spS.lineTo(14, 20.4); spS.lineTo(14, 33.5); spS.lineTo(-16, 33.5); spS.closePath();
const spM = new THREE.Mesh(new THREE.ExtrudeGeometry(spS, { depth: 6, bevelEnabled: false, curveSegments: 16 }), stoneMat()); spM.position.z = -3; spandrel.add(spM);
// tier-2 piers growing on top
const t2piers = [PIER(-16, -11, 1), PIER(10, 14, 1)]; t2piers.forEach(p => { site.add(p); });
// workers and torches
const workers = []; const tunics = [0x8A3B2E, 0xC9B48A, 0x5A6E3A, 0x7A5A8A, 0xB07A3A, 0x4A6A8A, 0x9A4A4A];
for (let i = 0; i < 7; i++) { const p = person(tunics[i]); site.add(p); workers.push(p); }
const sTorches = []; [[-20, 6], [18, 7], [-4, 9], [30, 8], [-30, -4], [40, 5]].forEach(([x, z]) => { const tc = torch(); tc.position.set(x, hS(x, z), z); site.add(tc); sTorches.push(tc); });
// quarry (left, x around -90)
const quarry = new THREE.Group(); site.add(quarry); quarry.position.set(-95, 0, 0);
for (let i = 0; i < 4; i++) quarry.add(mesh(new THREE.BoxGeometry(18 - i * 3, 4, 12), lam(0x5C5A55), -6 - i * 1.5, 2 + i * 4, -8 - i * 2));
for (let i = 0; i < 6; i++) quarry.add(mesh(new THREE.BoxGeometry(1.6, 1.2, 1.2), stoneMat(), -10 + i * 2.2, 0.6, 3));
const sledge = new THREE.Group(); site.add(sledge);
sledge.add(mesh(new THREE.BoxGeometry(3.4, 0.25, 1.8), lam(WOOD), 0, 0.55, 0));
const sBlock = mesh(new THREE.BoxGeometry(2.2, 1.3, 1.4), stoneMat(), 0, 1.32, 0); sledge.add(sBlock);
const rollers = []; for (let i = 0; i < 5; i++) { const r = mesh(new THREE.CylinderGeometry(0.22, 0.22, 2.2, 8), lam(0x9C6A3E)); r.rotation.x = Math.PI / 2; site.add(r); rollers.push(r); }
const ropes = []; for (let i = 0; i < 4; i++) { const r = mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 4), lam(0xC9B48A)); site.add(r); ropes.push(r); }
function ropeBetween(r, a, b) { r.position.copy(a).add(b).multiplyScalar(0.5); r.scale.y = a.distanceTo(b); r.lookAt(b); r.rotateX(Math.PI / 2); }
// treadwheel crane (near bay 1, in front)
const crane = new THREE.Group(); site.add(crane); crane.position.set(-2, 0, 11);
const wheel = new THREE.Group(); crane.add(wheel); wheel.position.set(0, 3.4, 0);
const wR = 3.2; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; for (const z of [-0.9, 0.9]) { const b = mesh(new THREE.BoxGeometry(1.3, 0.18, 0.18), lam(WOOD), Math.cos(a) * wR, Math.sin(a) * wR, z); b.rotation.z = a + Math.PI / 2; wheel.add(b); } const tr = mesh(new THREE.BoxGeometry(0.15, 0.15, 1.9), lam(0x9C6A3E), Math.cos(a) * wR, Math.sin(a) * wR, 0); wheel.add(tr); }
for (let i = 0; i < 4; i++) { const sp = mesh(new THREE.BoxGeometry(0.15, wR * 2, 0.15), lam(WOOD)); sp.rotation.z = i * Math.PI / 4; wheel.add(sp); }
const walker = person(0x8A3B2E); crane.add(walker); walker.position.set(0, 3.4 - wR + 0.1, 0);
const boom1 = mesh(new THREE.BoxGeometry(0.35, 30, 0.35), lam(WOOD), 0, 15, -2.5); boom1.rotation.x = -0.18; crane.add(boom1);
for (const z of [-1.2, 1.2]) { const leg = mesh(new THREE.BoxGeometry(0.3, 7.5, 0.3), lam(WOOD), 0, 3.4, z); leg.rotation.x = z > 0 ? -0.35 : 0.35; crane.add(leg); }
const hook = mesh(new THREE.BoxGeometry(1.6, 1.1, 1.2), stoneMat(), 0, 1, 0); site.add(hook);
const hookRope = mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 4), lam(0xC9B48A)); site.add(hookRope);
const craneTop = () => crane.localToWorld(V3(0, 15 + 15 * Math.cos(0.18), -2.5 - 15 * Math.sin(0.18) * 1));
// channel section (on top of bay 1 for the close-up)
const chan = new THREE.Group(); site.add(chan); chan.position.set(0, 33.5, 0);
chan.add(mesh(new THREE.BoxGeometry(30, 1.0, 6), stoneMat(), 0, 0.5, 0));
for (const z of [-2.4, 2.4]) chan.add(mesh(new THREE.BoxGeometry(30, 2.4, 1.2), stoneMat(), 0, 2.2, z));
const lining = new THREE.Group(); chan.add(lining);
lining.add(mesh(new THREE.BoxGeometry(30.02, 0.18, 3.62), lam(0xC9A08A), 0, 1.09, 0));
for (const z of [-1.8, 1.8]) lining.add(mesh(new THREE.BoxGeometry(30.02, 2.2, 0.16), lam(0xC9A08A), 0, 2.1, z * 0.995));
const waterM = new THREE.MeshStandardMaterial({ color: 0x2A6FA0, roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.8 });
const water = mesh(new THREE.BoxGeometry(29.9, 1, 3.3), waterM, 0, 1.6, 0); chan.add(water);
const wGl = []; for (let i = 0; i < 50; i++) { const s = glow(0xAFE6FF, 0.5, 0.8); s.userData.o = rnd(); s.userData.z = (rnd() - 0.5) * 3; chan.add(s); wGl.push(s); }
const covers = []; for (let i = 0; i < 12; i++) { const c = mesh(new THREE.BoxGeometry(2.4, 0.45, 6.2), stoneMat(), -13.2 + i * 2.4, 3.65, 0); chan.add(c); covers.push(c); }
const liningLbl = textSprite('WATERPROOF CONCRETE', { size: 1, color: '#FFD34D' }); liningLbl.position.set(-8, 4.8, 0); chan.add(liningLbl);

function siteReset() {
  centering.visible = false; vous.forEach(v => v.visible = false); keyGlow.material.opacity = 0; keyLbl.visible = centLbl.visible = false;
  spandrel.visible = false; t2piers.forEach(p => p.visible = false); crane.visible = false; hook.visible = hookRope.visible = false;
  chan.visible = false; quarry.visible = false; sledge.visible = false; rollers.forEach(r => r.visible = false); ropes.forEach(r => r.visible = false);
  workers.forEach(w => { w.visible = false; w.rotation.set(0, 0, 0); });
  centering.position.set(0, 20.4, 0); centering.userData.parts.forEach(p => p.scale.set(1, 1, 1));
}
const flickAll = (t, list) => list.forEach((tc, i) => flicker(t, tc, i));
function poseWorker(w, x, z, ry, ph, amp = 0.5) { w.visible = true; w.position.set(x, hS(x, z), z); w.rotation.y = ry; walkPose(w, ph, amp); }

// ================= scenes =================
const scenes = [];
const W0 = (from, fn) => ({ from, scene: world, update: fn });
// 0 hook: aerial sweep over the finished aqueduct
scenes.push(W0(0, (t, lt, u) => { updFlow(t); flickAll(t, wTorches);
  const a = lerp(-0.6, -0.2, ease(u)); const r = lerp(150, 115, ease(u));
  return { pos: V3(Math.sin(a) * r, lerp(80, 60, ease(u)), Math.cos(a) * r), tgt: V3(0, 26, 0), fov: 52 };
}));
// 1 title: low glide along the arches with the moon
scenes.push(W0(1, (t, lt, u) => { updFlow(t); flickAll(t, wTorches);
  return { pos: V3(lerp(-50, 0, ease(u)), 12, 62), tgt: V3(lerp(-20, 30, ease(u)), 30, 0), fov: 56 };
}));
// 2 surveyors with the chorobates
scenes.push(W0(2, (t, lt, u) => { updFlow(t); flicker(t, svT);
  walkPose(surveyors[0], 0, 0); walkPose(surveyors[1], 0, 0);
  surveyors[0].userData.arms[1].rotation.z = -1.2; // pointing at the table
  const tc = wt(2, 'chorobates'); choroLbl.visible = t > tc - 0.1; groove.material.color.set(t > tc ? 0x6FE3FF : 0x3A6A80);
  stakes.forEach((s, i) => s.material.opacity = seg(t, wt(2, 'measuring') + i * 0.25, wt(2, 'measuring') + 0.3 + i * 0.25) * 0.9);
  const base = sv.position.clone();
  const cp = base.clone().add(V3(lerp(-5, 3, ease(u)), 3.6, 9));
  fixSize(choroLbl, cp, 0.032);
  return { pos: cp, tgt: base.clone().add(V3(1, 1.2, 0)), fov: 52 };
}));
// 3 + 4 diorama
scenes.push({ from: 3, scene: dio, update: (t, lt, u) => { dioUpdate(t, 0, lt);
  return { pos: V3(lerp(-1.5, 0.5, ease(u)), 3.6, 12.5), tgt: V3(lerp(-1.2, 0.5, ease(u)), 0.7, 0), fov: 50, near: 0.05, bloom: 0.55 };
} });
scenes.push({ from: 4, scene: dio, update: (t, lt, u) => { dioUpdate(t, 1, lt);
  return { pos: V3(lerp(-1.5, 1.2, ease(u)), 2.6, 9.5), tgt: V3(lerp(-1.2, 1.0, ease(u)), 0.5, 0.6), fov: 50, near: 0.05, bloom: 0.55 };
} });
// 5 quarry: blocks dragged on sledges and rollers
scenes.push({ from: 5, scene: site, update: (t, lt, u) => { siteReset(); flickAll(t, sTorches); quarry.visible = true; sledge.visible = true;
  const sx = -86 + lt * 1.3; sledge.position.set(sx, 0, 3); qLight.position.set(sx + 3, 5, 9);
  rollers.forEach((r, i) => { r.visible = true; const x = sx - 2 + ((i * 1.2 - lt * 0.65) % 6 + 6) % 6 - 1; r.position.set(x, 0.22, 3); r.rotation.y = 0; r.rotation.z = lt * 3; });
  for (let i = 0; i < 4; i++) { const wx = sx + 5 + Math.floor(i / 2) * 1.6, wz = 2.2 + (i % 2) * 1.6; poseWorker(workers[i], wx, wz, 0, lt * 4 + i, 0.45); workers[i].rotation.z = -0.25; ropes[i].visible = true; ropeBetween(ropes[i], V3(sx + 1.6, 0.9, 3), V3(wx, 1.2, wz)); }
  poseWorker(workers[4], sx - 3, 1.2, 0, lt * 4, 0.3); // pushing a roller forward
  workers[5].visible = true; poseWorker(workers[5], -100, 3.5, 0.8, 0, 0); workers[5].userData.arms[0].rotation.z = -2.2 + Math.abs(Math.sin(lt * 3)) * 1.2;
  const cp = V3(sx + lerp(8, 3, ease(u)), 3.4, 10.5);
  return { pos: cp, tgt: V3(sx - 2, 1.6, 0), fov: 52 };
} });
// 6 centering frame goes up between the piers
scenes.push({ from: 6, scene: site, update: (t, lt, u) => { siteReset(); flickAll(t, sTorches); centering.visible = true;
  const parts = centering.userData.parts; const k = seg(lt, 0.2, 3.6);
  parts.forEach((p, i) => { const s = clamp(k * parts.length - i * 0.7, 0.001, 1); p.scale.set(s, s, s); });
  centLbl.visible = t > wt(6, 'centering') - 0.1;
  poseWorker(workers[0], -6, 4.5, -0.4, 0, 0); workers[0].userData.arms[0].rotation.z = -2.4 + Math.sin(lt * 6) * 0.4;
  poseWorker(workers[1], 6, 4, 0.3, 0, 0); workers[1].userData.arms[1].rotation.z = -2.6;
  poseWorker(workers[2], 2, 7, 0, lt * 3, 0.4);
  const cp = V3(lerp(-14, 6, ease(u)), 12, 42); fixSize(centLbl, cp, 0.03);
  return { pos: cp, tgt: V3(0, 18, 0), fov: 50 };
} });
// 7 voussoirs placed, keystone last
scenes.push({ from: 7, scene: site, update: (t, lt, u) => { siteReset(); flickAll(t, sTorches); centering.visible = true;
  const tk = wt(7, 'keystone'); const t0 = timing.sents[7].a + 0.2;
  ORDER.forEach((idx, n) => { const ts = n < 14 ? lerp(t0, tk - 1.0, n / 13) : tk - 0.5; const v = vous[idx]; const k = easeOut((t - ts) / 0.7); v.visible = t > ts; v.position.set(0, 20.4 + (1 - k) * 6, (1 - k) * 2); });
  keyGlow.material.opacity = 0.9 * seg(t, tk - 0.1, tk + 0.3) * (0.7 + 0.3 * Math.sin(t * 6)); keyLbl.visible = t > tk;
  poseWorker(workers[0], -8, 4.2, -0.4, 0, 0); workers[0].userData.arms[0].rotation.z = -2.6;
  poseWorker(workers[1], 7, 4, 0.3, 0, 0); workers[1].userData.arms[1].rotation.z = -2.2;
  const cp = V3(lerp(5, -3, ease(u)), lerp(16, 22, ease(u)), lerp(44, 38, ease(u))); fixSize(keyLbl, cp, 0.03);
  return { pos: cp, tgt: V3(0, 22, 0), fov: 50 };
} });
// 8 the arch stands, the frame is lowered and moved to the next opening
scenes.push({ from: 8, scene: site, update: (t, lt, u) => { siteReset(); flickAll(t, sTorches); centering.visible = true; vous.forEach(v => { v.visible = true; v.position.set(0, 20.4, 0); });
  const tl = wt(8, 'taken'), tm = wt(8, 'moved');
  const drop = seg(t, tl - 0.3, tl + 0.8), slide = seg(t, tm - 0.2, tm + 2.2);
  centering.position.set(slide * 24, 20.4 - drop * 0.8 + slide * 0.8, 0);
  for (let i = 0; i < 3; i++) poseWorker(workers[i], -4 + i * 4 + slide * 24, 6, 0, slide > 0 && slide < 1 ? lt * 4 + i : 0, 0.4);
  const cp = V3(lerp(0, 16, ease(u)), 14, 52);
  return { pos: cp, tgt: V3(lerp(4, 14, ease(u)), 18, 0), fov: 52 };
} });
// 9 treadwheel crane lifts blocks, tier by tier
scenes.push({ from: 9, scene: site, update: (t, lt, u) => { siteReset(); flickAll(t, sTorches); vous.forEach(v => { v.visible = true; v.position.set(0, 20.4, 0); });
  centering.visible = true; centering.position.set(24, 20.4, 0);
  crane.visible = true; spandrel.visible = true; const grow = seg(lt, 0.5, 5.5);
  spandrel.scale.y = 1; t2piers.forEach((p, i) => { p.visible = true; const h = 0.01 + grow * 7; p.scale.y = h; p.position.y = 33.5 + h / 2; });
  wheel.rotation.z = lt * 0.9; walkPose(walker, lt * 6, 0.5);
  const top = craneTop(); const lift = ((lt * 0.28) % 1); const hy = lerp(1.2, 33.5 + grow * 7 + 2, ease(clamp(lift * 1.25)));
  hook.visible = hookRope.visible = true; hook.position.set(top.x, hy, top.z); ropeBetween(hookRope, V3(top.x, hy + 0.55, top.z), top);
  poseWorker(workers[0], -6, 9, 0.5, 0, 0); workers[0].userData.arms[0].rotation.z = -1.5;
  poseWorker(workers[1], 4, 9, -0.4, lt * 3, 0.4);
  const cp = V3(lerp(-30, -18, ease(u)), lerp(10, 18, ease(u)), 46);
  return { pos: cp, tgt: V3(-3, 20, 4), fov: 56 };
} });
// 10 channel: concrete lining, water, cover slabs
scenes.push({ from: 10, scene: site, update: (t, lt, u) => { siteReset(); flickAll(t, sTorches); vous.forEach(v => { v.visible = true; v.position.set(0, 20.4, 0); }); spandrel.visible = true; chan.visible = true;
  const tlin = wt(10, 'lined'), tw = wt(10, 'waterproof'), tc = wt(10, 'covered');
  lining.visible = t > tlin - 0.2; lining.children.forEach(c => c.scale.y = Math.max(0.01, seg(t, tlin - 0.2, tlin + 0.5)));
  liningLbl.visible = t > tw - 0.1;
  const wk = seg(t, tw + 0.3, tw + 1.3); water.visible = wk > 0.01; water.scale.y = Math.max(0.01, wk); water.position.y = 1.18 + wk * 0.45;
  wGl.forEach(s => { s.visible = wk > 0.5; const k = (t * 0.12 + s.userData.o) % 1; s.position.set(lerp(-14.5, 14.5, k), 1.2 + wk * 0.92, s.userData.z); });
  covers.forEach((c, i) => { const ts = tc + i * 0.22; const k = easeOut((t - ts) / 0.5); c.visible = t > ts; c.position.y = 3.65 + (1 - k) * 3; });
  const cp = chan.localToWorld(V3(lerp(-13, -8, ease(u)), lerp(10, 9, u), lerp(7, 6, u))); fixSize(liningLbl, cp, 0.03);
  return { pos: cp, tgt: chan.localToWorld(V3(-2, 1.6, 0)), fov: 50 };
} });
// 11 outro: wide pull back over the finished aqueduct
scenes.push(W0(11, (t, lt, u) => { updFlow(t); flickAll(t, wTorches);
  return { pos: V3(lerp(40, 90, ease(u)), lerp(30, 95, ease(u)), lerp(70, 260, ease(u))), tgt: V3(lerp(10, 0, u), lerp(32, 28, u), 0), fov: 52 };
}));
// world scenes hide the surveyors' label except scene 2
for (const s of scenes) if (s.scene === world && s.from !== 2) { const f = s.update; s.update = (...a) => { choroLbl.visible = false; stakes.forEach(x => x.material.opacity = 0); return f(...a); }; }

runtime(scenes, timing, script, { duration: DUR, exposure: 1.45 });
window.DUR = DUR;
