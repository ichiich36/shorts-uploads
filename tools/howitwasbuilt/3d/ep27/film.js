// Folge 27: Golden Gate Bridge. 14 Einstellungen, eine je Satz. window.renderFrame(t) -> JPEG
import { engine, THREE, V, U, cl, mix, ss, s5 } from './kit.js';
import * as WD from './worlds.js';
import { schrift, INK, CREAM, AMBER, RED, TEAL, W, H } from './text.js';
const E = engine(), cam = new THREE.PerspectiveCamera(30, 9 / 16, 1, 1000), cv = document.getElementById('out'), X = cv.getContext('2d'), T = await (await fetch('timing.json')).json();
await Promise.all([document.fonts.load('90px AB'), document.fonts.load('700 50px BC')]);
const KEYS = /^(golden|gate|painted|salty|fog|steel|1933|strait|pacific|san|francisco|bay|south|tower|open|water|1100|freighter|trestle|storm|concrete|ring|9|million|gallons|bathtub|ocean|divers|100|75|minutes|towers|746|spinning|wheels|wire|27000|earth|three|hydraulic|3|six|months|safety|net|19|halfway|hell|club|may|1937|longest|span|4200|paint|28|painters|rust|forever|dive|700)$/;
const F = schrift(X, T.words, KEYS), w = (s, k, n = 0) => { const q = T.words.filter(q => q.s === s && q.w.toLowerCase().replace(/[^a-z0-9]/g, '') === k)[n]; if (!q) throw Error('Wort fehlt ' + s + k); return q.a; }, on = (t, a, b = 1e9, d = .3) => Math.min(cl((t - a) / d), cl((b - t) / .15));
const proj = (x, y, z) => { const v = V(x, y, z).project(cam); return v.z > 1 ? null : [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
const { TX, TH, DY, cabY, FZ, FLOOR, CY } = WD;
const MK = { bD: () => WD.bridgeWorld(E.R, 'day'), bK: () => WD.bridgeWorld(E.R, 'dusk'), bG: () => WD.bridgeWorld(E.R, 'gold'), fD: () => WD.fenderWorld(E.R, 'day'), fR: () => WD.fenderWorld(E.R, 'rain'), fC: () => WD.fenderWorld(E.R, 'day', FZ), cab: () => WD.cableWorld(E.R), map: () => WD.mapWorld(E.R) }, WO = {};
const fly = (t, K) => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[i], b = K[Math.min(i + 1, K.length - 1)], u = b === a ? 0 : s5(a[0], b[0], t), m = (p, q) => p.map((v, k) => mix(v, q[k], u)); return [m(a[1], b[1]), m(a[2], b[2]), mix(a[3] ?? 30, b[3] ?? 30, u)]; };
// Masslinie zwischen zwei Weltpunkten mit Schild
const dim = (A, B, s, a, bg = AMBER, fg = INK, px = 70, side = -1) => { if (a <= 0) return; const p = proj(...A), q = proj(...B); if (!p || !q) return; X.save(); X.strokeStyle = bg; X.lineWidth = 9; X.globalAlpha = cl(a * 2); X.lineCap = 'round'; const e = [q[0] - p[0], q[1] - p[1]], L = Math.hypot(...e), nx = -e[1] / L * 30, ny = e[0] / L * 30; X.beginPath(); X.moveTo(p[0], p[1]); X.lineTo(mix(p[0], q[0], a), mix(p[1], q[1], a)); X.moveTo(p[0] - nx, p[1] - ny); X.lineTo(p[0] + nx, p[1] + ny); if (a > .98) { X.moveTo(q[0] - nx, q[1] - ny); X.lineTo(q[0] + nx, q[1] + ny); } X.stroke(); X.restore(); X.font = `700 ${px}px BC`; const hw = (X.measureText(s).width + px * .85) / 2 + 30; F.pill(s, cl((p[0] + q[0]) / 2, hw, W - hw), (p[1] + q[1]) / 2, px, bg, fg, cl(a * 1.5 - .4)); };
const C = [0, 6.44, 12.01, 16.47, 20.50, 27.56, 33.75, 37.87, 43.94, 50.25, 54.76, 60.64, 67.00, 73.49, T.dur];
// Maler: zwei auf dem Kabel, drei im Bootsmannsstuhl vor dem Turmbein (Gesicht zum Turm, also Blick +z)
const legZ = y => WD.legFront(y);
const onCab = (z, i, pose = 'dig') => ({ x: TX + .05, y: cabY(z) + .45 + .4, z, r: Math.PI + (i ? .3 : -.2), pose, s: .45, sp: 3 });
const chair = (x, y, i) => ({ x, y, z: legZ(y) - .32, r: 0, pose: 'dig', s: .45, rope: Math.min(y + 9, 53.5 - 1.3), sp: 2.6 + i * .3 });
const SC = [
  // 0 Haken: die Bruecke im Abendnebel, Rost am Turm, Maler am Kabel
  { w: 'bK', ao: 6, dof: .5, cam: t => fly(t, [[-.4, [46, 28, -150], [0, 36, 40], 30], [3.0, [26, 44, -70], [2, 44, 6], 30], [6.6, [14, 50, -34], [2, 47, 4], 30]]), set: (t, s) => s.userData.set(t, { fog: 1, paint: s5(.5, 6.4, t) * .12, men: [onCab(9, 0), onCab(12.5, 1), chair(TX - .4, 44, 0), chair(-TX + .6, 41, 1)] }),
    ui: t => { F.head('NEVER DONE PAINTING?', t, -.4, 6.44, RED); F.pill('SALT FOG', 540, 540, 70, INK, '#fff', on(t, w(0, 'salty') - .1)); } },
  // 1 Karte: Kalifornien -> Meerenge zwischen San Francisco und Marin
  { w: 'map', ao: 10, dof: .25, far: 80000, near: 30, cam: t => fly(t, [[6.2, [2200, 15000, -9500], [-900, 0, -700], 34], [9.4, [420, 4400, -2800], [-200, 0, -220], 34], [12.2, [110, 1150, -720], [-40, 0, -60], 34]]), set: (t, s) => s.userData.set(t, { pin: cl((t - w(1, 'strait') + .1) / .5) }),
    ui: t => { const g = (lo, la) => proj(...WD.geo(lo, la, 6).toArray()), lab = (s, lo, la, a, b, px, sea) => { const p = g(lo, la), u = on(t, a, b, .35); if (!p || u <= 0) return; X.save(); X.globalAlpha = u; X.lineJoin = 'round'; X.font = `700 ${px}px BC`; const hw = X.measureText(s).width / 2 + 30; p[0] = cl(p[0], hw, W - hw); X.textAlign = 'center'; X.strokeStyle = sea ? 'rgba(8,60,74,.65)' : 'rgba(60,36,18,.6)'; X.lineWidth = 12; X.strokeText(s, p[0], p[1]); X.fillStyle = sea ? '#eafcff' : '#fff6e6'; X.fillText(s, p[0], p[1]); X.restore(); };
      lab('PACIFIC OCEAN', -124.3, 37.0, 6.4, 8.9, 60, 1); lab('CALIFORNIA', -120.0, 37.7, 6.4, 8.8, 56); lab('NEVADA', -117.0, 39.4, 6.4, 8.6, 50);
      lab('PACIFIC OCEAN', -122.63, 37.745, 10.0, 99, 54, 1); lab('SAN FRANCISCO BAY', -122.33, 37.70, 10.3, 99, 46, 1); lab('SAN FRANCISCO', -122.445, 37.757, 10.0, 99, 48); lab('MARIN', -122.54, 37.90, 10.0, 99, 52);
      F.pill('1933', 540, 520, 84, RED, '#fff', on(t, w(1, '1933') - .1, 9.6)); F.head('THE GOLDEN GATE', t, 9.6, 12.01, RED); F.tag('GOLDEN GATE BRIDGE', g(...WD.MO), 160, -300, on(t, 10.5), RED, 54); } },
  // 2 Offenes Wasser: Steg vom Ufer zur Baustelle des Suedturms
  { w: 'fD', ao: 7, dof: .45, cam: t => fly(t, [[11.8, [30, 30, -84], [0, 0, 96], 32], [16.6, [24, 26, -66], [0, 0, 110], 32]]), set: (t, s) => s.userData.set(t, { barge: 1 }),
    ui: t => { F.head('OPEN WATER', t, 12.3, 16.47, TEAL); dim([-6, 6, -2], [-6, 6, FZ - 22], '1,100 FT', on(t, w(2, '1100') - .2, 99, .8)); F.tag('SOUTH TOWER SITE', proj(6, 1.5, FZ), -40, -260, on(t, w(2, 'tower') - .2), RED, 52); } },
  // 3 Frachter rammt den Steg, Sturm reisst die Haelfte weg
  { w: t => t < w(3, 'then') - .12 ? 'fD' : 'fR', ao: 7, dof: .45, cam: t => fly(t, [[16.3, [56, 38, -14], [6, 0, 104], 32], [20.6, [62, 44, -28], [6, 0, 112], 32]]), set: (t, s) => { const a = w(3, 'rammed'), h = s5(16.4, a + .25, t); s.userData.set(t, { hit: h, storm: s5(w(3, 'storm') - .1, 20.4, t), rain: t > w(3, 'then') - .12 ? 1 : 0, ship: t < w(3, 'then') - .12 ? { x: mix(78, 33.5, h), z: 98.5 } : null, splash: (t - a - .1) / 1.2, splashAt: [2, 1, 98.5], boat: null }); },
    ui: t => { const b = w(3, 'then') - .12; F.head(t < b ? 'RAMMED' : 'STORM', t, t < b ? 16.7 : b, t < b ? b : 20.5, t < b ? INK : RED); F.tag('ACCESS TRESTLE', proj(0, 4.5, 60), -150, -230, on(t, w(3, 'trestle') - .2, b - .1), INK, 52); } },
  // 4 Fender im Schnitt: Ring unter Wasser gegossen, dann leer gepumpt
  { w: 'fC', ao: 7, dof: .35, cam: t => fly(t, [[20.3, [18, 20, FZ - 112], [0, -5, FZ + 8], 32], [27.7, [12, 14, FZ - 100], [0, -6, FZ + 8], 32]]), set: (t, s) => { const p = w(4, 'pumped'); s.userData.set(t, { ring: s5(w(4, 'concrete') - .2, w(4, 'underwater') + .4, t), inLv: mix(0, FLOOR + .6, s5(p, 25.9, t)), pier: s5(26.0, 27.4, t) * .5 }); },
    ui: t => { F.head(t < w(4, 'pumped') - .2 ? 'POURED UNDERWATER' : (t < w(4, 'bathtub') - .3 ? 'PUMPED DRY' : 'A BATHTUB IN THE OCEAN'), t, t < w(4, 'pumped') - .2 ? 20.8 : t < w(4, 'bathtub') - .3 ? w(4, 'pumped') - .2 : w(4, 'bathtub') - .3, t < w(4, 'pumped') - .2 ? w(4, 'pumped') - .2 : t < w(4, 'bathtub') - .3 ? w(4, 'bathtub') - .3 : 27.56, t < w(4, 'pumped') - .2 ? INK : TEAL);
      F.pill('9 MILLION GALLONS', 540, 1240, 66, TEAL, '#fff', on(t, w(4, '9') - .1, 26.9)); F.tag('CONCRETE RING', proj(-WD.FRX + 1.2, -2, FZ), -120, -300, on(t, w(4, 'ring') - .2, w(4, 'pumped')), INK, 52); } },
  // 5 Taucher sprengen Fels am Grund, Gezeitenstrom
  { w: 'fC', ao: 6, dof: .5, cam: t => fly(t, [[27.4, [6, 3, FZ - 27], [0, -13, FZ + 5], 32], [33.9, [3, 1, FZ - 21], [0, -14, FZ + 5], 32]]), set: (t, s) => { const bf = (x, z) => WD.natFx(x, z); s.userData.set(t, { ring: 0, inLv: 0, tide: on(t, w(5, 'tide') - .3, 99, .5), boat: [3, FZ + 12], divers: [{ x: -2.2, y: bf(-2.2, FZ + 4), z: FZ + 4, r: .4, hx: 2, hz: FZ + 12 }, { x: 2.4, y: bf(2.4, FZ + 6), z: FZ + 6, r: -.6, pose: 'point', hx: 3.5, hz: FZ + 12 }], blast: (t - w(5, 'blasted') - .1) / 1.6, blastAt: [4.5, FLOOR, FZ + 10] }); },
    ui: t => { F.head('DIVERS', t, 27.8, 33.75); dim([-6.5, 0, FZ + .5], [-6.5, FLOOR + .5, FZ + .5], '100+ FT', on(t, w(5, '100') - .2, 99, .7), AMBER, INK, 60); F.pill('75 MINUTES', 540, 560, 70, RED, '#fff', on(t, w(5, '75') - .1)); } },
  // 6 Die Tuerme wachsen
  { w: 'bD', ao: 7, dof: .35, cam: t => fly(t, [[33.5, [78, 28, -150], [0, 30, 16], 30], [38.0, [86, 34, -166], [0, 32, 24], 30]]), set: (t, s) => s.userData.set(t, { tw: s5(33.9, 37.2, t), deck: 0, cab: 0, rust: 0 }),
    ui: t => { F.head('746 FEET', t, 34.0, 37.87); dim([TX + 5, 0, 0], [TX + 5, TH, 0], '746 FT', on(t, w(6, '746') - .2, 99, .8), AMBER, INK, 66); } },
  // 7 Spinnraeder laufen ueber die Laufstege und legen Draht
  { w: 'bD', ao: 6, dof: .45, cam: t => fly(t, [[37.7, [34, 60, -62], [0, 48, 0], 32], [44.1, [26, 58, -40], [0, 40, 40], 32]]), set: (t, s) => { const u = mix(.08, .26, s5(38.0, 43.8, t)); s.userData.set(t, { deck: 0, cab: 0, cw: 1, wire: u, wheel: [u, Math.max(0, u - .03)], rust: 0 }); },
    ui: (t, s) => { F.head('SPINNING WHEELS', t, 38.1, 43.94); const u = mix(.08, .26, s5(38.0, 43.8, t)), p = cabsP(u); F.tag('ONE WIRE AT A TIME', proj(p.x, p.y + 1, p.z), 60, 230, on(t, w(7, 'wire') - .2), INK, 52); } },
  // 8 Querschnitt: ueber 27.000 Draehte, dann Erdkugel mit drei Schlingen
  { w: 'cab', ao: 3, dof: .45, cam: t => fly(t, [[43.7, [9, 12, -15], [0, CY, 0], 32], [47.4, [6, 10, -11], [0, CY, 0], 32], [48.5, [-14, 16, -16], [-26, 9.5, 34], 32], [50.4, [-18, 15, -10], [-26, 9.5, 34], 32]]), set: (t, s) => s.userData.set(t, { press: WD.CL, loops: s5(w(8, 'enough') - .2, 50.1, t) * 3 }),
    ui: t => { const n = Math.round(27572 * s5(w(8, 'holds') - .2, w(8, 'wires') + .2, t)); F.head(t < 47.6 ? 'EACH CABLE' : '3× AROUND THE EARTH', t, t < 47.6 ? 44.1 : 47.62, t < 47.6 ? 47.6 : 50.25, t < 47.6 ? INK : TEAL); F.pill(n.toLocaleString('en-US') + ' WIRES', 540, 1240, 72, AMBER, INK, on(t, w(8, 'holds') - .3, 47.5)); } },
  // 9 Presse drueckt die Straenge rund
  { w: 'cab', ao: 3, dof: .45, cam: t => { const P = mix(44, 1.2, s5(50.5, 54.2, t)); return [[30, 15, P - 24], [0, CY, P + 2], 32]; }, set: (t, s) => s.userData.set(t, { press: mix(44, 1.2, s5(50.5, 54.2, t)), squeeze: 1 }),
    ui: t => { F.head('SQUEEZED ROUND', t, 50.5, 54.76); F.pill('6 MONTHS', 540, 560, 72, RED, '#fff', on(t, w(9, 'six') - .1)); dim([-6.5, CY - WD.CR, 58], [-6.5, CY + WD.CR, 58], '3 FT', on(t, w(9, '3') - .2, 99, .6), AMBER, INK, 60); } },
  // 10 Sicherheitsnetz: ein Arbeiter faellt hinein
  { w: 'bD', ao: 6, dof: .5, cam: t => fly(t, [[54.6, [14, 16, 47], [3, 14, 61], 32], [60.8, [16, 14.5, 45], [3, 13.6, 62], 32]]), set: (t, s) => { const a = w(10, 'caught') - .6, f = s5(a, a + .55, t), mm = [{ x: TX + .9, y: mix(DY + .1, DY - 3.25, f), z: 60, r: Math.PI / 2 + f * 1.2, rx: f * 1.3, pose: f > 0 && f < 1 ? 'walk' : 'stand', s: .45, sp: 14 }, { x: -1.5, y: DY + .05, z: 57, r: .6, pose: 'dig', s: .45 }, { x: 1.2, y: DY + .05, z: 64, r: 2.6, pose: 'point', s: .45 }]; s.userData.set(t, { deck: .42, hang: .5, net: 1, rust: 0, men: mm }); },
    ui: t => { F.head(t < w(10, 'it') - .1 ? 'SAFETY NET' : 'HALFWAY TO HELL CLUB', t, t < w(10, 'it') - .1 ? 54.9 : w(10, 'it') - .1, t < w(10, 'it') - .1 ? w(10, 'it') - .1 : 60.64, t < w(10, 'it') - .1 ? INK : RED); F.pill('19 SAVED', 540, 560, 72, TEAL, '#fff', on(t, w(10, '19') - .1)); } },
  // 11 Eroeffnung Mai 1937: laengste Spannweite der Welt
  { w: 'bD', ao: 7, dof: .3, cam: t => fly(t, [[60.4, [-110, 80, -240], [0, 30, 120], 32], [67.2, [-140, 100, -280], [0, 30, 140], 32]]), set: (t, s) => s.userData.set(t, { rust: 0 }),
    ui: t => { F.head(t < w(11, '4200') - .2 ? 'LONGEST SPAN ON EARTH' : '4,200 FEET', t, t < w(11, '4200') - .2 ? 61.0 : w(11, '4200') - .2, t < w(11, '4200') - .2 ? w(11, '4200') - .2 : 67.0, t < w(11, '4200') - .2 ? INK : RED); F.pill('MAY 1937', 540, 560, 76, RED, '#fff', on(t, w(11, 'may') - .1)); dim([-TX - 1, DY + 1, 2], [-TX - 1, DY + 1, 318], '4,200 FT', on(t, w(11, '4200') - .3, 99, .8), AMBER, INK, 66); } },
  // 12 Maler bessern Rost Fleck fuer Fleck aus
  { w: 'bD', ao: 5, dof: .55, cam: t => fly(t, [[66.8, [13, 47, -40], [0, 44.5, 0], 32], [73.6, [10, 46, -34], [0, 44.5, 0], 32]]), set: (t, s) => s.userData.set(t, { paint: s5(68.0, 73.2, t), men: [chair(TX - .6, 47.5, 0), chair(TX + .7, 42.5, 1), chair(-TX + .5, 45, 2), onCab(8, 0)] }),
    ui: t => { F.head(t < w(12, 'not') - .1 ? 'SPOT BY SPOT' : 'FOREVER', t, t < w(12, 'not') - .1 ? 67.3 : w(12, 'not') - .1, t < w(12, 'not') - .1 ? w(12, 'not') - .1 : 73.49, t < w(12, 'not') - .1 ? INK : RED); F.pill('28 PAINTERS', 540, 560, 72, AMBER, INK, on(t, w(12, '28') - .1)); } },
  // 13 Schluss: tauchen oder malen?
  { w: 'bG', ao: 7, dof: .35, cam: t => fly(t, [[73.3, [60, 30, -150], [0, 34, 60], 30], [78.5, [40, 40, -112], [0, 38, 50], 30]]), set: (t, s) => s.userData.set(t, { paint: 1, men: [onCab(9, 0), onCab(12.5, 1)] }),
    ui: t => { F.head('DIVE OR PAINT?', t, 73.7, 99, RED); F.pill('DIVE?', 300, 560, 72, TEAL, '#fff', on(t, w(13, 'dive') - .15)); F.pill('PAINT?', 780, 560, 72, RED, '#fff', on(t, w(13, 'paint') - .15)); } } ];
let cabsW = null; const cabsP = u => cabsW.cabs[1].cv.getPointAt(u);
const only = new URLSearchParams(location.search).get('s');
async function world(n) { return WO[n] ??= await MK[n](); }
cabsW = (await world('bD')).userData;
window.renderFrame = async t => {
  let i = C.findIndex((c, i) => t >= c && t < C[i + 1]); if (i < 0) i = SC.length - 1; const S = SC[i], s = await world(typeof S.w === 'function' ? S.w(t) : S.w); U.time.value = t; U.wet.value = s === WO.fR ? .8 : 0; S.set(t, s); const [p, q, f] = window.CAMO ?? S.cam(t), P = V(...p), Q = V(...q), dist = P.distanceTo(Q); cam.fov = f; cam.near = S.near ?? Math.max(.3, dist * .04); cam.far = S.far ?? Math.max(1500, dist * 12); cam.position.copy(P); cam.lookAt(Q); cam.position.x += dist * .0025 * Math.sin(t * .9); cam.position.y += dist * .002 * Math.sin(t * 1.3); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  E.post.fd.value = S.focus ? S.focus(t) : dist; E.post.dof.value = S.dof ?? .6; E.ao.R.value = S.ao; E.post.seed.value = Math.floor(t * 30) % 97; E.post.flash.value = 0; E.render(s, cam); X.drawImage(E.R.domElement, 0, 0); X.textBaseline = 'alphabetic'; if (!location.search.includes('clean')) { S.ui?.(t, s); F.caption(t); } return cv.toDataURL('image/jpeg', .94); };
window.ready = true;
