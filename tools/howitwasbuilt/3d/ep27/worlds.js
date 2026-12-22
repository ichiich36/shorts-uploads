// Welten der Folge Golden Gate Bridge. Jede liefert eine Szene mit userData.set(t, {...}).
// Massstab: Bruecke 1 Einheit = 4 m, Fender 1 Einheit = 2 m, Kabel 1 Einheit = 10 cm, Karte 1000 Einheiten = 1 Grad.
import { THREE, V, cl, mix, ss, s5, seeded, hash, noise, fbm, M, Build, box, cyl, sph, mesh, inst, setInst, terrain, water, waterCut, stage, U } from './kit.js';
import { puffs, paint, worker, SHIRTS, SKINS, rock, flow, rain, ship } from './props.js';
const C3 = c => new THREE.Color(c), RK = [0x5b5048, 0x6f6157, 0x4a423c, 0x7d6c5e, 0x5e5550];
const rockSide = (o = {}) => M(0xffffff, { strata: RK, sh: 5, sc: 30, a: [.22, .18, .25, 0], bump: .5, ...o }), ground = () => M(0xffffff, { vc: true, a: [.24, .22, .2, 0], sc: 22, bump: .5 });
const CUT = (o = {}) => M(0xb9573f, { a: [.12, .1, 0, 0], sc: 12, bump: .1, rough: .7, ...o }), CONC = (o = {}) => M(0xd2cab8, { a: [.16, .12, .06, .25], sc: 16, bump: .18, ...o });
export const ORANGE = 0xc0362c;
const steelM = (o = {}) => M(0xffffff, { vc: true, rough: .5, a: [.1, .08, 0, 0], sc: 5, bump: .05, ...o });
// Wasser-Schnittflaeche in der Ebene x = const (Seiten des Modells)
const sidePane = (x, z0, z1, top = 0, dep = 30, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(z1 - z0, dep * 1.6), waterCut({ dep, op: .55, line: .4, ...o })); m.material.uniforms.top.value = top; m.rotation.y = x > 0 ? Math.PI / 2 : -Math.PI / 2; m.position.set(x, top - dep * .8, (z0 + z1) / 2); m.renderOrder = 3; return m; };
const frontPane = (x0, x1, z, top = 0, dep = 30, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, dep * 1.6), waterCut({ dep, op: .55, line: .4, ...o })); m.material.uniforms.top.value = top; m.rotation.y = Math.PI; m.position.set((x0 + x1) / 2, top - dep * .8, z); m.renderOrder = 3; return m; };
const ell = (rx, rz, n = 72, a0 = 0, a1 = Math.PI * 2) => Array.from({ length: n + 1 }, (_, i) => { const a = mix(a0, a1, i / n); return [rx * Math.cos(a), rz * Math.sin(a)]; });

// ================= Die ganze Meerenge mit Bruecke (1 Einheit = 4 m) =================
export const TZ = [0, 320], TX = 3.4, TH = 56.75, DY = 16.75, AS = -86, AN = 406, YM = 21, YA = 15;
// Kabelhoehe ueber der Brueckenachse z
export const cabY = z => { if (z < TZ[0]) { const u = cl((z - AS) / (TZ[0] - AS)); return mix(YA, TH, u) - 3.2 * Math.sin(Math.PI * u); } if (z > TZ[1]) { const u = cl((AN - z) / (AN - TZ[1])); return mix(YA, TH, u) - 3.2 * Math.sin(Math.PI * u); } const u = (z - 160) / 160; return YM + (TH - YM) * u * u; };
const shoreS = x => -84 + 7 * (noise(x / 26, 1.3) - .5), shoreN = x => 334 + 16 * (noise(x / 30, 4.1) - .5) + 10 * ss(40, 160, Math.abs(x));
const natB = (x, z) => { const sS = shoreS(x), sN = shoreN(x), n = fbm(x / 14, z / 14); if (z < sS) return Math.min(2.5 + (sS - z) * .35, 9 + 3 * fbm(x / 40, z / 40)) + 1.2 * n; if (z > sN) { const d = z - sN, top = 14 + 30 * fbm(x / 45 + 3, z / 40) + 12 * Math.max(0, Math.sin(x / 38 + 2 * noise(z / 50, 2))) ; return mix(1.5 + d * .55, top, ss(0, 1, d / (top / .9 + 10))) * (.85 + .3 * fbm(x / 9, z / 9)) + 2 * n; } const a = cl((z - sS) / 5), b = cl((sN - z) / 6), deep = -6 - 18 * Math.sin(Math.PI * cl((z - sS) / (sN - sS))) + 2 * n; return mix(mix(1.5, -3, a), deep, Math.min(a, b) * ss(0, 1, Math.min((z - sS) / 18, (sN - z) / 14))) ; };
const cacheB = new Map(); export const hB = (x, z) => { const k = Math.round(x * 4) * 1e6 + Math.round(z * 4); let v = cacheB.get(k); if (v === undefined) cacheB.set(k, v = natB(x, z)); return v; };
export const legD = y => { const i = cl(Math.floor((y - 2) / (TH - 2) * 10), 0, 9); return mix(4.6, 2.6, (i + .5) / 10); }, legW = y => { const i = cl(Math.floor((y - 2) / (TH - 2) * 10), 0, 9); return mix(3.2, 2.0, (i + .5) / 10); }, legFront = y => -(legD(y) + .25) / 2;
const towerGeo = () => { // ein Turm, 10 Abschnitte (je Bein), Fuss y = 2
  const segs = [], N = 10, y0 = 2;
  for (let i = 0; i < N; i++) { const b = new Build(), ya = mix(y0, TH, i / N), yb = mix(y0, TH, (i + 1) / N), u = (i + .5) / N, w = mix(3.2, 2.0, u), d = mix(4.6, 2.6, u), c = C3(ORANGE);
    for (const s of [-1, 1]) { b.add(box(w, yb - ya + .02, d, .08), c, s * TX, (ya + yb) / 2, 0); b.add(box(w * .5, yb - ya, d + .25, .05), C3(0xa82e25), s * TX, (ya + yb) / 2, 0); }
    for (const yp of [10, 26.5, 36.5, 45.5, 53.5]) if (yp >= ya && yp < yb) { b.add(box(2 * TX, 2.6, 2.1, .1), c, 0, yp, 0); b.add(box(2 * TX - 2.4, 1.2, 2.3, .06), C3(0xa82e25), 0, yp - .3, 0); }
    if (i === N - 1) for (const s of [-1, 1]) { b.add(box(2.3, 1.2, 3.3, .1), C3(0x9b2a22), s * TX, TH + .4, 0); }
    segs.push({ geo: b.geo(), ya, yb }); }
  return segs; };
const deckSeg = () => { const b = new Build(), o = C3(ORANGE), dk = C3(0x9a2c23), L = 2; for (const s of [-1, 1]) { b.add(box(.32, .32, L + .02, .04), o, s * TX, DY - .55, 0); b.add(box(.32, .32, L + .02, .04), o, s * TX, DY - 2.3, 0); b.add(box(.22, 1.8, .22, .03), o, s * TX, DY - 1.43, -L / 2 + .11); b.bar([s * TX, DY - 2.3, -L / 2], [s * TX, DY - .55, L / 2], .09, dk, 5); b.add(box(.08, .55, L, .02), o, s * (TX + .35), DY + .28, 0); }
  b.add(box(2 * TX + .4, .35, L + .02, .03), C3(0x5d6164), 0, DY - .17, 0); b.add(box(2 * TX - .6, .03, L, .01), C3(0x3d4245), 0, DY + .02, 0); b.add(box(.12, .04, .9, .01), C3(0xf0e6c8), 0, DY + .04, 0); for (const k of [-1, 1]) b.bar([-TX, DY - 2.3, k * L / 2], [TX, DY - 2.3, k * L / 2], .1, dk, 5); return b.geo(); };
const pathPts = (x, n = 1) => { const P = [], add = z => P.push(V(x, cabY(z), z)); for (let z = AS; z < TZ[0]; z += 2 / n) add(z); for (let z = TZ[0]; z < TZ[1]; z += 2 / n) add(z); for (let z = TZ[1]; z <= AN; z += 2 / n) add(z); return P; };
export function bridgeWorld(R, mood = 'day') {
  const s = stage(R, mood, 260, { f0: 3.2, f1: 11, sh: 1.25, sm: 4096 }), X = 175, Z0 = -190, Z1 = 560, base = -40, data = {};
  const sea = C3(0x7a7062), sand = C3(0xc8b48a), grass = C3(0x7c8a4e), grass2 = C3(0x9a9a5c), dry = C3(0xb59a62), rockC = C3(0x6d6258);
  const col = (c, x, z, h, sl) => { const q = noise(x / 9, z / 9); if (h < .4) { c.copy(sea).lerp(sand, ss(-3, .3, h)); return; } if (h < 2.2) { c.copy(sand).lerp(dry, q * .5); return; } c.copy(grass).lerp(grass2, q).lerp(dry, ss(.5, .9, fbm(x / 30, z / 30)) * .6); if (sl > .45) c.lerp(rockC, ss(.45, .7, sl)); };
  s.add(terrain({ x0: -X, x1: X, z0: Z0, z1: Z1, nx: 170, nz: 300, base, h: hB, col, mat: ground(), side: rockSide() }));
  const wm = water({ color: 0x1f6f80, sc: 14, wave: .7, op: .9, foam: .12 }), ws = new THREE.Mesh(new THREE.PlaneGeometry(2 * X, Z1 - Z0).rotateX(-Math.PI / 2), wm); ws.position.set(0, 0, (Z0 + Z1) / 2); ws.receiveShadow = true; ws.renderOrder = 2; s.add(ws);
  s.add(sidePane(X - .4, -84, 340, 0, 26), sidePane(-X + .4, -84, 340, 0, 26));
  // Fels-Inselchen und Brandung am Ufer
  // Tuerme
  const tm = steelM(), towers = TZ.map(z => { const g = new THREE.Group(); g.position.z = z; const segs = towerGeo().map(q => { const m = mesh(q.geo, tm); g.add(m); return { m, ...q }; }); const crane = new Build(); crane.add(box(.5, 6, .5, .05), C3(0x3b3f42), 0, 3, 0); crane.bar([0, 5.6, 0], [0, 3.2, -7], .14, C3(0x3b3f42)); crane.add(box(.9, .9, .9, .1), C3(0xe2b04f), 0, .45, 0); for (const sx of [-1, 1]) { const c = crane.mesh(paint({ metal: .3 })); c.position.x = sx * TX; c.userData.sx = sx; g.add(c); segs.push({ crane: c }); } s.add(g); return { g, segs }; });
  // Pfeiler: Sued im Fender (Oval), Nord am Ufer
  s.add(mesh(box(13, 6, 9, .3), CONC(), 0, -1, 0), mesh(box(13, 8, 9, .3), CONC(), 0, -2, TZ[1]));
  { const sh = new THREE.Shape(ell(12, 17).map(p => new THREE.Vector2(...p))); sh.holes.push(new THREE.Path(ell(10.8, 15.8).reverse().map(p => new THREE.Vector2(...p)))); const g = new THREE.ExtrudeGeometry(sh, { depth: 8, bevelEnabled: false, curveSegments: 48 }); g.rotateX(Math.PI / 2); g.translate(0, 2.4, 0); s.add(mesh(g, CONC())); }
  // Verankerungen
  for (const z of [AS, AN]) { const y = hB(0, z); s.add(mesh(box(16, 12, 14, .3), CONC(), 0, y + 3, z + (z < 0 ? -4 : 4))); }
  // Fahrbahn: Abschnitte je 2 Einheiten, werden von den Tuermen aus nach aussen gebaut
  const DZ = []; for (let z = AS + 1; z < AN; z += 2) DZ.push(z); const deck = inst(deckSeg(), steelM(), DZ.map(z => ({ x: 0, y: 0, z }))); s.add(deck);
  const dist = z => Math.min(Math.abs(z - TZ[0]), Math.abs(z - TZ[1]));
  // Haenger
  const HZ = []; for (let z = AS + 4; z < AN - 3; z += 4) if (dist(z) > 2.5) for (const sx of [-1, 1]) HZ.push({ x: sx * TX, z, L: cabY(z) - DY }); const hang = inst(cyl(.06, .06, 1, 5), M(0x9a2c23, { rough: .5 }), HZ.map(h => ({ x: h.x, y: DY + h.L / 2, z: h.z, s: [1, h.L, 1] }))); s.add(hang);
  // Hauptkabel, Draht, Laufsteg
  const cabs = [-1, 1].map(sx => { const cv = new THREE.CatmullRomCurve3(pathPts(sx * TX).map(p => p.add(V(0, .45, 0))), false, 'catmullrom', .2), N = 700, g = new THREE.TubeGeometry(cv, N, .42, 10), m = mesh(g, M(ORANGE, { rough: .5, a: [.08, .06, 0, 0], sc: 3, bump: .05 })); const wg = new THREE.TubeGeometry(cv, N, .1, 6), w = mesh(wg, new THREE.MeshStandardMaterial({ color: 0xe8eef2, emissive: 0x9fc6e0, emissiveIntensity: .6, metalness: .6, roughness: .3 })); s.add(m, w); return { cv, g, m, wg, w, N }; });
  const cw = new Build(); for (const sx of [-1, 1]) { const P = pathPts(sx * TX, .5); for (let i = 0; i < P.length - 1; i++) { const a = P[i].clone().add(V(0, -.75, 0)), b = P[i + 1].clone().add(V(0, -.75, 0)); cw.beam(a.toArray(), b.toArray(), 1.5, .12, C3(0x8a6a48)); if (i % 3 === 0) for (const k of [-1, 1]) cw.bar([a.x + k * .75, a.y, a.z], [a.x + k * .75, a.y + 1.1, a.z], .05, C3(0x6a5a48), 4); } }
  const catw = cw.mesh(M(0xffffff, { vc: true, rough: .9 })); s.add(catw);
  // Spinnrad (je Kabel eins) mit Seil
  const wheels = [-1, 1].map(sx => { const g = new THREE.Group(), w = new THREE.Group(), b = new Build(); b.add(new THREE.TorusGeometry(1.1, .14, 8, 28), C3(0x3c4044)); for (let k = 0; k < 6; k++) b.add(box(.1, 2.1, .1, .02), C3(0x3c4044), 0, 0, 0, 0, 0, k * Math.PI / 6 * 2 / 2 * 1); w.add(b.mesh(paint({ metal: .5, rough: .4 }))); w.rotation.y = Math.PI / 2; g.add(w); const hk = new Build(); hk.add(box(.12, 2.2, .12, .02), C3(0x2d3134), 0, 1.6, 0); g.add(hk.mesh(paint({ metal: .5 }))); g.userData.w = w; s.add(g); return g; });
  // Arbeiter (Maler) und Rostflecken
  const men = Array.from({ length: 10 }, (_, i) => { const w = worker({ shirt: [0xf0e8d6, 0xe2b04f, 0x5d8a94][i % 3], skin: SKINS[i % 5], s: 1 }), br = new Build(); br.add(box(.06, .05, .45, .01), 0x7a4a2c, 0, -.28, .2); br.add(box(.14, .1, .06, .01), ORANGE, 0, -.28, .45); w.userData.aR.userData.e.add(br.mesh(paint())); s.add(w); return w; });
  const ropes = inst(cyl(.025, .025, 1, 4), M(0xd9d2c0), Array.from({ length: 10 }, () => ({ x: 0, y: -99, z: 0 })), false); s.add(ropes);
  const RS = [], RR = seeded(31); for (let i = 0; i < 90; i++) { const sx = RR() < .5 ? -1 : 1, y = 29 + RR() * 25, w = legW(y); if ([10, 26.5, 36.5, 45.5, 53.5].some(p => Math.abs(y - p) < 1.7)) continue; RS.push({ x: sx * TX + (RR() - .5) * w * .3, y, z: legFront(y) - .02, s: [.2 + RR() * .35, .25 + RR() * .5, .04], c: 0x6b3a22, k: RR() }); } RS.sort((a, b) => b.y - a.y); const rust = inst(box(1, 1, 1, .01), M(0xffffff, { rough: .9, a: [.4, .3, 0, 0], sc: 2, bump: .3 }), RS, false); s.add(rust);
  // Sicherheitsnetz unter der Fahrbahn (Hauptfeld)
  const netTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.strokeStyle = '#e9e2cf'; x.lineWidth = 5; for (let i = 0; i <= 128; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 128); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(128, i); x.stroke(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 200); return t; })();
  const net = new THREE.Mesh(new THREE.PlaneGeometry(2 * TX + 5, 316, 8, 200).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: netTex, transparent: true, alphaTest: .3, side: THREE.DoubleSide, roughness: .9 })); { const p = net.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setY(i, -.9 * (1 - Math.pow(x / (TX + 2.5), 2))); } net.geometry.computeVertexNormals(); } net.position.set(0, DY - 3.2, 160); s.add(net);
  const netArms = new Build(); for (let z = 4; z < 318; z += 8) for (const sx of [-1, 1]) netArms.bar([sx * TX, DY - 2.3, z], [sx * (TX + 2.5), DY - 3.2, z], .06, C3(0x8a8f90), 4); const nA = netArms.mesh(paint({ metal: .4 })); s.add(nA);
  // Nebel, Regen
  const fog = puffs(140, 0xf4f1ec, .45); s.add(fog);
  const toMat = new THREE.Matrix4(), tmpC = new THREE.Color();
  /** o: tw Tuerme 0..1, deck 0..1, cab Kabel 0..1, wire 0..1 + wheel u, cw Laufsteg, net, fog, men [...], paint 0..1 (Rost weg), fender */
  s.userData.set = (t, o) => {
    const tw = o.tw ?? 1; towers.forEach(T => T.segs.forEach((q, i) => { if (q.crane) { q.crane.visible = tw < .999; q.crane.position.y = mix(2, TH, tw); q.crane.rotation.y = .6 * Math.sin(t * .4 + q.crane.userData.sx); return; } const k = tw * 10 - i; q.m.visible = k > 0; if (k > 0) { const f = Math.min(1, k); q.m.scale.y = f; q.m.position.y = q.ya * (1 - f); } }));
    const dk = o.deck ?? 1; DZ.forEach((z, i) => { const v = dist(z) <= dk * 162 && (z > TZ[0] - 1 && z < TZ[1] + 1 || dk >= 1); setInst(deck, i, 0, 0, z, v ? 1 : 0); });
    const hs = o.hang ?? dk; HZ.forEach((h, i) => { const v = hs >= 1 || dist(h.z) <= hs * 162; setInst(hang, i, h.x, DY + h.L / 2, h.z, v ? [1, h.L, 1] : 0); });
    const c = o.cab ?? 1; cabs.forEach(q => { q.m.visible = c > 0; q.g.setDrawRange(0, Math.floor(c * q.N) * 60); q.w.visible = (o.wire ?? 0) > 0; q.wg.setDrawRange(0, Math.floor((o.wire ?? 0) * q.N) * 36); });
    catw.visible = !!o.cw; wheels.forEach((g, k) => { const u = o.wheel?.[k]; g.visible = u !== undefined; if (u === undefined) return; const p = cabs[k].cv.getPointAt(cl(u)); g.position.copy(p).add(V(0, .9, 0)); g.userData.w.rotation.x = t * 5; });
    net.visible = nA.visible = !!o.net;
    const M2 = o.men ?? []; let ri = 0; men.forEach((w, i) => { const m = M2[i]; w.visible = !!m; if (!m) return; w.position.set(m.x, m.y, m.z); w.rotation.set(m.rx ?? 0, m.r ?? 0, 0); w.scale.setScalar(m.s ?? 1); w.userData.pose(m.pose ?? 'stand', t * (m.sp ?? 3) + i * 1.7); if (m.rope) { setInst(ropes, ri++, m.x, (m.y + 1.6 + m.rope) / 2, m.z, [1, m.rope - m.y - 1.6, 1]); } });
    for (; ri < 10; ri++) setInst(ropes, ri, 0, -99, 0, 0);
    const pp = o.paint ?? 0; RS.forEach((r, i) => { const u = cl(pp * RS.length - i); tmpC.set(0x6b3a22).lerp(C3(ORANGE), u); rust.setColorAt(i, tmpC); setInst(rust, i, r.x, r.y, r.z, (o.rust ?? 1) ? r.s : 0); }); rust.instanceColor.needsUpdate = true;
    const fa = o.fog ?? 0; fog.visible = fa > 0; if (fa > 0) { for (let i = 0; i < 140; i++) { const h = hash(i, 2), h2 = hash(i, 5), x = (h - .5) * 300 + ((t * 3 + h2 * 300) % 300) - 150, z = -60 + hash(i, 7) * 420; fog.userData.set(i, ((x + 450) % 300) - 150, 4 + 14 * hash(i, 9), z, 40 + 40 * h2, fa * (.6 + .4 * hash(i, 11)), h); } fog.userData.done(); }
  };
  s.userData.cabs = cabs; return s;
}

// ================= Fender und Steg vor dem Ufer (1 Einheit = 2 m) =================
export const FZ = 168, FRX = 13, FRZ = 22, FW = 2.4, FLOOR = -17;
const natF = (x, z) => { const n = fbm(x / 10, z / 10); if (z < -2) return Math.min(3 + (-2 - z) * .4, 10) + 1.5 * n; const d = cl(z / 50); return mix(1, FLOOR, ss(0, 1, d)) + 2.2 * (n - .5) + 1.4 * (noise(x / 3, z / 3) - .5) * d; };
export const natFx = (x, z) => natF(x, z);
export function fenderWorld(R, mood = 'day', z0 = -70) {
  const cut = z0 > 0, s = stage(R, mood, 150, { f0: 3, f1: 11, sh: 1.2, sm: 4096, floor: -27 }), X = 80, Z1 = 300, base = -26;
  const sand = C3(0xc8b48a), grass = C3(0x7c8a4e), dry = C3(0xb59a62), bed = C3(0x5f6a62), bed2 = C3(0x4c5650);
  const col = (c, x, z, h, sl) => { const q = noise(x / 6, z / 6); if (h < -1) { c.copy(bed).lerp(bed2, q); return; } if (h < 2) { c.copy(sand).lerp(dry, q * .5); return; } c.copy(grass).lerp(dry, q * .6); };
  s.add(terrain({ x0: -X, x1: X, z0, z1: Z1, nx: 120, nz: 220, base, h: natF, col, mat: ground(), side: rockSide() }));
  // Meer mit ovalem Loch fuer das Innere des Fenders
  const sh = new THREE.Shape([[-X, z0], [X, z0], [X, Z1], [-X, Z1]].map(p => new THREE.Vector2(p[0], -p[1]))); if (true) sh.holes.push(new THREE.Path(ell(FRX - FW * .5, FRZ - FW * .5).map(([x, z]) => new THREE.Vector2(x, -(z + FZ))))); const sg = new THREE.ShapeGeometry(sh, 48); sg.rotateX(-Math.PI / 2);
  const wm = water({ color: 0x1f6f80, sc: 9, wave: mood === 'rain' ? 1.6 : .6, op: .9, foam: mood === 'rain' ? .5 : .1 }), sea = mesh(sg, wm, 0, 0, 0, false); sea.receiveShadow = true; sea.renderOrder = 2; s.add(sea);
  s.add(sidePane(X - .4, 0, Z1, 0, 20), sidePane(-X + .4, 0, Z1, 0, 20));
  const inW = mesh(new THREE.ShapeGeometry(new THREE.Shape(ell(FRX - FW * .5, FRZ - FW * .5, 72, cut ? 0 : 0, cut ? Math.PI : Math.PI * 2).map(([x, z]) => new THREE.Vector2(x, -z)))).rotateX(-Math.PI / 2), water({ color: 0x23798a, sc: 6, wave: .3, op: .9 }), 0, 0, FZ, false); inW.renderOrder = 2; s.add(inW);
  let fpO = null, fpI = null; if (cut) { fpO = [frontPane(-X, -FRX, z0 + .3, 0, 20), frontPane(FRX, X, z0 + .3, 0, 20)]; fpI = frontPane(-(FRX - FW), FRX - FW, z0 + .3, 0, 20, { c1: 0x5fc8d2 }); s.add(...fpO, fpI); }
  // Fender-Ring (Beton), waechst vom Grund nach oben
  const rs = new THREE.Shape(ell(FRX, FRZ, 72, 0, cut ? Math.PI : Math.PI * 2).map(p => new THREE.Vector2(...p)).concat(cut ? ell(FRX - FW, FRZ - FW, 72, Math.PI, 0).map(p => new THREE.Vector2(...p)) : [])); if (!cut) rs.holes.push(new THREE.Path(ell(FRX - FW, FRZ - FW).reverse().map(p => new THREE.Vector2(...p))));
  const rg = new THREE.ExtrudeGeometry(rs, { depth: 1, bevelEnabled: false, curveSegments: 48 }); rg.rotateX(Math.PI / 2); rg.translate(0, 1, 0); const ring = mesh(rg, CONC()); ring.position.set(0, FLOOR - 2, FZ); s.add(ring);
  const rc = cut ? [-1, 1].map(sx => { const m = mesh(new THREE.PlaneGeometry(FW, 1), CUT(), sx * (FRX - FW / 2), 0, FZ - .02); m.rotation.y = Math.PI; s.add(m); return m; }) : [];
  // Turmpfeiler im Fender
  const pier = mesh(box(9, 1, 16, .2), CONC(), 0, 0, FZ + (cut ? 8 : 0)); s.add(pier); const pierCut = cut ? mesh(new THREE.PlaneGeometry(9, 1), CUT(), 0, 0, FZ - .01) : null; if (pierCut) { pierCut.rotation.y = Math.PI; s.add(pierCut); }
  // Steg (Bock-Bruecke) vom Ufer zum Fender: Abschnitte je 5 Einheiten
  const SEG = [], SL = 5; for (let z = -4; z < FZ - FRZ - 1; z += SL) SEG.push(z + SL / 2);
  const segGeo = (() => { const b = new Build(), wd = C3(0x8a6a48), dk = C3(0x6b5038); b.add(box(3.4, .35, SL + .02, .05), wd, 0, 0, 0); for (let i = 0; i < 9; i++) b.add(box(3.5, .08, .4, .02), dk, 0, .2, -SL / 2 + .3 + i * .55); for (const sx of [-1, 1]) { b.add(cyl(.22, .22, 26, 8), dk, sx * 1.4, -13, 0); b.add(box(.1, .9, SL, .02), wd, sx * 1.7, .6, 0); b.bar([sx * 1.4, -.3, -SL / 2], [sx * 1.4, -6, SL / 2], .08, dk, 4); } return b.geo(); })();
  const tres = inst(segGeo, M(0xffffff, { vc: true, rough: .9, a: [.3, .2, .1, 0], sc: 3, bump: .3 }), SEG.map(z => ({ x: 0, y: 3.6, z }))); tres.visible = !cut; s.add(tres);
  const barge = new Build(); barge.add(box(8, 1.4, 12, .3), 0x6b5038, 0, .3, 0); barge.add(box(1, 9, 1, .1), 0x3b3f42, -2, 5, 3); barge.bar([-2, 8.6, 3], [3, 4, -3], .18, 0x3b3f42); barge.add(box(3, 2, 3, .2), 0xe9dfc8, 2, 2, 3); const bg2 = barge.mesh(M(0xffffff, { vc: true, rough: .8 })); bg2.position.set(0, 0, FZ); s.add(bg2);
  // Frachter, Taucher, Boot, Strom
  const sp = ship(64, 10), shipG = new THREE.Group(); shipG.add(sp); s.add(shipG);
  const divers = Array.from({ length: 3 }, (_, i) => { const w = worker({ shirt: 0x8a8f90, pants: 0x6d7275, skin: SKINS[i % 5], hat: 0xb8862e, s: 1 }), hb = new Build(); hb.add(sph(.26, 16, 12), 0xb8862e, 0, .14, 0); hb.add(cyl(.11, .11, .05, 12), 0x2a3a40, 0, .14, .24, Math.PI / 2); w.userData.hd.add(hb.mesh(paint({ metal: .7, rough: .3 }))); s.add(w); return w; });
  const hoses = divers.map(() => { const m = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0, 0), V(0, 1, 0)]), 20, .06, 5), M(0x2d2a26), 0, 0, 0, false); s.add(m); return m; });
  const boat = new Build(); boat.add(box(4, 1.2, 9, .4), 0xe9dfc8, 0, .2, 0); boat.add(box(2.2, 1.4, 2.6, .2), 0x5d8a94, 0, 1.4, -1); const bt = boat.mesh(M(0xffffff, { vc: true, rough: .6 })); s.add(bt);
  const tide = flow([[[-60, -10, FZ + 3], [0, -9, FZ + 4], [60, -10, FZ + 3]], [[-60, -5, FZ + 5], [0, -4.5, FZ + 6], [60, -5, FZ + 5]], [[-60, -13.5, FZ + 4], [0, -13, FZ + 5], [60, -13.5, FZ + 4]]], 14, .14); s.add(tide);
  const dust = puffs(80, 0x8a8478, .7), splash = puffs(60, 0xf4f8f8, .6); s.add(dust, splash);
  const rn = rain(1400, 160, 60, 160, 4); rn.position.set(0, -2, FZ * .55); s.add(rn);
  /** o: ring 0..1, inLv Wasser innen, pier 0..1, hit 0..1 (Frachter), storm 0..1, ship {x,z}, divers [...], blast, tide, boat, rain */
  s.userData.set = (t, o) => {
    const rt = mix(FLOOR - 1, 3, o.ring ?? 0), rh = rt - FLOOR + 2; ring.visible = (o.ring ?? 0) > 0; ring.scale.y = rh; ring.position.y = FLOOR - 2; rc.forEach(m => { m.visible = ring.visible; m.scale.y = rh; m.position.y = FLOOR - 2 + rh / 2; });
    const il = o.inLv ?? 0; inW.position.y = il; inW.visible = il > FLOOR + .3; if (fpI) { fpI.material.uniforms.top.value = il; fpI.visible = inW.visible; }
    const ph = mix(FLOOR - 2, 2.5, o.pier ?? 0); pier.visible = (o.pier ?? 0) > 0; pier.scale.y = ph - FLOOR + 2; pier.position.y = (ph + FLOOR - 2) / 2; if (pierCut) { pierCut.visible = pier.visible; pierCut.scale.y = pier.scale.y; pierCut.position.y = pier.position.y; }
    const hit = o.hit ?? 0, st = o.storm ?? 0; SEG.forEach((z, i) => { let x = 0, y = 3.6, rz = 0, rx = 0; const hk = cl((hit - .55) / .45); if (i >= 19 && i <= 21) { const k = hk * (1 - Math.abs(i - 20) * .35); x = -2.2 * k; rz = -.35 * k; y -= 1.2 * k; } if (i >= 13) { const k = s5(0, 1, cl(st * 1.6 - (SEG.length - 1 - i) / (SEG.length - 13) * .6)); y -= 9 * k; rz += (hash(i, 3) - .5) * 1.6 * k; rx = (hash(i, 4) - .5) * .9 * k; x += (hash(i, 5) - .5) * 6 * k; } setInst(tres, i, x, y, z, 1, rx, 0, rz); });
    const sp2 = o.ship; shipG.visible = !!sp2; if (sp2) { shipG.position.set(sp2.x, sp2.y ?? 0, sp2.z); shipG.rotation.set(0, sp2.r ?? -Math.PI / 2, sp2.roll ?? 0); }
    const D = o.divers ?? []; divers.forEach((w, i) => { const d = D[i]; w.visible = hoses[i].visible = !!d; if (!d) return; w.position.set(d.x, d.y, d.z); w.rotation.y = d.r ?? 0; w.userData.pose(d.pose ?? 'dig', t * 2.2 + i * 2); const a = V(d.x, d.y + 1.9, d.z), b = V(d.hx ?? d.x * .4, .3, d.hz ?? d.z + 4); const cv = new THREE.CatmullRomCurve3([a, V(mix(a.x, b.x, .3) + 1.5, mix(a.y, b.y, .4), mix(a.z, b.z, .5) + 1), V(mix(a.x, b.x, .7) - 1, mix(a.y, b.y, .8), mix(a.z, b.z, .8)), b]); hoses[i].geometry.dispose(); hoses[i].geometry = new THREE.TubeGeometry(cv, 24, .07, 5); });
    bg2.visible = !!o.barge && !cut; bg2.position.y = .15 * Math.sin(t * 1.1); bt.visible = !!o.boat; if (o.boat) bt.position.set(o.boat[0], .2 + .15 * Math.sin(t * 1.4), o.boat[1]);
    tide.set ? 0 : 0; tide.userData.set(t, o.tide ?? 0, .22);
    const bl = o.blast ?? -1; dust.visible = bl >= 0 && bl < 1; if (dust.visible) { const B = o.blastAt; for (let i = 0; i < 80; i++) { const h = hash(i, 1), h2 = hash(i, 2), a = h * 6.28, r = (2 + 7 * h2) * s5(0, .5, bl); dust.userData.set(i, B[0] + Math.cos(a) * r, B[1] + 6 * h2 * s5(0, .7, bl) + 1, B[2] + Math.sin(a) * r * .6, 2 + 5 * bl, (1 - bl) * cl(bl * 12), h); } dust.userData.done(); }
    const sk = o.splash ?? -1; splash.visible = sk >= 0 && sk < 1; if (splash.visible) { const B = o.splashAt; for (let i = 0; i < 60; i++) { const h = hash(i, 3), h2 = hash(i, 4), a = h * 6.28; splash.userData.set(i, B[0] + Math.cos(a) * 3 * h2, B[1] + 5 * h2 * s5(0, .6, sk), B[2] + Math.sin(a) * 4 * h2, 1.5 + 3 * sk, (1 - sk) * cl(sk * 10), h); } splash.userData.done(); }
    rn.userData.set(t, o.rain ?? 0, 1.4);
  }; return s;
}

// ================= Kabel-Nahaufnahme und Erdkugel (1 Einheit = 10 cm) =================
export const CR = 4.6, CY = 6.2, CL = 70;
const hexCenters = () => { const P = [[0, 0]], p = 1.04; for (let r = 1; r <= 4; r++) for (let k = 0; k < 6; k++) for (let j = 0; j < r; j++) { const a = k * Math.PI / 3, b = (k + 2) * Math.PI / 3; P.push([p * (r * Math.cos(a) + j * Math.cos(b)), p * (r * Math.sin(a) + j * Math.sin(b))]); } return P; };
const dotsTex = (n, R0, hex) => { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.fillStyle = '#4a4f54'; x.fillRect(0, 0, n, n); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); const r = n / 2; let k = 0; if (hex) { for (const [cx, cy] of hexCenters()) { const sx = r + cx / 4.7 * r, sy = r + cy / 4.7 * r, rr = .52 / 4.7 * r; for (let i = -12; i <= 12; i++) for (let j = -12; j <= 12; j++) { const px = sx + (i + (j & 1) * .5) * rr / 11.5, py = sy + j * rr / 11.5 * .87; if (Math.hypot(px - sx, py - sy) < rr * .96) { x.fillStyle = (i * 7 + j * 3) % 5 ? '#d9dee2' : '#b9c0c6'; x.beginPath(); x.arc(px, py, rr / 26, 0, 7); x.fill(); k++; } } } } else { const st = r * 2 / 190; for (let j = 0; j < 220; j++) for (let i = 0; i < 220; i++) { const px = (i + (j & 1) * .5) * st, py = j * st * .87; if (Math.hypot(px - r, py - r) < r * .985) { x.fillStyle = (i * 7 + j * 3) % 5 ? '#dfe4e8' : '#bcc3c9'; x.beginPath(); x.arc(px, py, st * .47, 0, 7); x.fill(); k++; } } } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
export async function cableWorld(R) {
  const s = stage(R, 'studio', 60, { f0: 4, f1: 14, floor: 0, sh: 1.1 });
  // Tisch-Sockel mit Schnittkante (Holz) und Auflager
  s.add(mesh(box(60, 2, 110, .3), M(0x8a6a48, { a: [.25, .2, .1, .3], sc: 6, bump: .2 }), -8, -1, 30));
  for (const z of [14, 52]) { const b = new Build(); b.add(box(11, 2.4, 3, .2), 0x5b4636, 0, 1.2, 0); s.add(mesh(b.geo(), M(0xffffff, { vc: true, rough: .9 }), 0, 0, z)); }
  const steelC = M(0xb9c0c6, { metal: .75, rough: .35, a: [.1, .1, 0, 0], sc: 1.2, bump: .2 });
  const HC = hexCenters(); const strands = inst(cyl(.52, .52, 1, 14).rotateX(Math.PI / 2), steelC, HC.map(([x, y]) => ({ x, y: CY + y, z: 0 }))); s.add(strands);
  const endTex = dotsTex(512, 0, true), endM = new THREE.MeshStandardMaterial({ map: endTex, roughness: .4, metalness: .4 }), hexFace = mesh(new THREE.CircleGeometry(4.75, 64), endM, 0, CY, -.03, false); hexFace.rotation.y = Math.PI; s.add(hexFace);
  const wrapTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 512; const x = c.getContext('2d'); for (let i = 0; i < 512; i += 8) { x.fillStyle = (i / 8) % 2 ? '#aab1b7' : '#c7cdd2'; x.fillRect(0, i, 64, 8); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 30); return t; })();
  const comp = mesh(cyl(CR, CR, 1, 64).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xffffff, map: wrapTex, metalness: .7, roughness: .38 }), 0, CY, 0); s.add(comp);
  const compFace = mesh(new THREE.CircleGeometry(CR, 64), new THREE.MeshStandardMaterial({ map: dotsTex(2048, 0, false), roughness: .4, metalness: .4 }), 0, CY, -.03, false); compFace.rotation.y = Math.PI; s.add(compFace);
  // Presse: Ring mit 6 Hydraulik-Kolben, auf Wagen
  const pr = new THREE.Group(), pb = new Build(); pb.add(new THREE.TorusGeometry(8.2, .9, 12, 48), 0xe2b04f); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6; pb.add(cyl(.85, .85, 2.4, 14), 0xd08a2e, Math.cos(a) * 6.9, Math.sin(a) * 6.9, 0, 0, 0, a + Math.PI / 2); } pb.add(box(1.6, 6.2, 1.6, .2), 0x5d6164, -6.6, -4.4 + 0, 0); pb.add(box(1.6, 6.2, 1.6, .2), 0x5d6164, 6.6, -4.4, 0); pb.add(box(16, 1, 4, .2), 0x5d6164, 0, -7.1, 0);
  pr.add(pb.mesh(paint({ metal: .4, rough: .45 }))); const pist = inst(cyl(.45, .45, 1, 12), M(0xd9dee2, { metal: .8, rough: .25 }), Array.from({ length: 6 }, () => ({ x: 0, y: 0, z: 0 }))); pr.add(pist); pr.position.y = CY; s.add(pr);
  // Erdkugel mit drei Drahtschlingen
  const land = await (await fetch('globe_land.json')).json(), gc = document.createElement('canvas'); gc.width = 2048; gc.height = 1024; { const x = gc.getContext('2d'); x.fillStyle = '#2a8ea3'; x.fillRect(0, 0, 2048, 1024); x.fillStyle = '#c9a46e'; x.strokeStyle = '#8a6a48'; x.lineWidth = 2; for (const r of land) { x.beginPath(); r.forEach(([lo, la], i) => { const px = (lo + 180) / 360 * 2048, py = (90 - la) / 180 * 1024; i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.closePath(); x.fill(); x.stroke(); } }
  const gt = new THREE.CanvasTexture(gc); gt.colorSpace = THREE.SRGBColorSpace; const GX = -26, GY = 9.5, GZ = 34, GR = 6.5; const globe = mesh(sph(GR, 64, 48), new THREE.MeshStandardMaterial({ map: gt, roughness: .6 }), GX, GY, GZ); s.add(globe);
  const stand = new Build(); stand.add(cyl(.5, .7, 3, 12), 0x5b4636, 0, 1.5, 0); stand.add(cyl(2.6, 3, .6, 24), 0x5b4636, 0, .3, 0); s.add(mesh(stand.geo(), M(0xffffff, { vc: true, rough: .8 }), GX, 0, GZ));
  const loops = [[.35, 0], [-.5, .9], [.15, 2.0]].map(([tx, ty]) => { const P = []; for (let i = 0; i <= 160; i++) { const a = i / 160 * Math.PI * 2; P.push(V(Math.cos(a) * (GR + .35), 0, Math.sin(a) * (GR + .35))); } const cv = new THREE.CatmullRomCurve3(P, true), g = new THREE.TubeGeometry(cv, 240, .14, 8, true), m = mesh(g, new THREE.MeshStandardMaterial({ color: 0xe8eef2, emissive: 0xcfe6ff, emissiveIntensity: .7, metalness: .6, roughness: .3 }), GX, GY, GZ, false); m.rotation.set(tx, ty, .3); s.add(m); return { g, m }; });
  /** o: press Position z (Strang vorne bis press, dahinter rund), squeeze 0..1, globe 0..1 Schlingen 0..3, spin */
  s.userData.set = (t, o) => {
    const P = o.press ?? -5; HC.forEach(([x, y], i) => setInst(strands, i, x, CY + y, Math.max(P, 0) / 2 + (P > 0 ? 0 : 0) , [1, 1, Math.max(.001, Math.min(CL, P))])); strands.visible = P > 0; hexFace.visible = P > 0;
    const Lc = CL - Math.max(P, 0); comp.visible = Lc > .01; comp.scale.z = Math.max(.001, Lc); comp.position.z = Math.max(P, 0) + Lc / 2; compFace.visible = P <= 0;
    pr.visible = o.press !== undefined && P > -4 && P < CL; pr.position.z = P; const sq = o.squeeze ?? 1; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6, r0 = 5.7, r1 = mix(6.4, CR + .35, sq), L = r0 - r1 + .6; setInst(pist, k, Math.cos(a) * (r1 + L / 2), Math.sin(a) * (r1 + L / 2), 0, [1, L, 1], 0, 0, a + Math.PI / 2); }
    const gl = o.loops ?? 0; loops.forEach((q, i) => { const u = cl(gl - i); q.m.visible = u > 0; q.g.setDrawRange(0, Math.floor(u * 240) * 48); }); globe.rotation.y = t * .25;
  }; return s;
}

// ================= Reliefkarte Kalifornien / Bucht von San Francisco =================
const RAD = 1000, merc = la => Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360)) * 180 / Math.PI; export const MO = [-122.4783, 37.8199]; export const geo = (lo, la, y = 0) => V(-(lo - MO[0]) * RAD, y, (merc(la) - merc(MO[1])) * RAD);
export const BR = [[-122.4772, 37.8072], [-122.4790, 37.8330]];
export async function mapWorld(R) {
  const rings = await (await fetch('map_land.json')).json(), s = stage(R, 'day', 9000, { f0: 6, f1: 20, dir: [-.6, .7, -.45], sm: 4096, sh: .5 }); s.userData.L.shadow.normalBias = 4;
  for (const r of rings) { if (r.length < 4) continue; const sh = new THREE.Shape(r.map(([lo, la]) => { const p = geo(lo, la); return new THREE.Vector2(-p.x, p.z); })), g = new THREE.ExtrudeGeometry(sh, { depth: 4, bevelEnabled: true, bevelSize: .8, bevelThickness: .5, bevelSegments: 2, steps: 1 }); g.rotateX(-Math.PI / 2); g.rotateY(Math.PI); s.add(mesh(g, M(0xb7b076, { a: [.3, .2, .08, 0], sc: 400, bump: .25, frag: 'diffuseColor.rgb=mix(vec3(.55,.42,.28),diffuseColor.rgb,smoothstep(.2,.7,dN.y));' }))); }
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(60000, 60000).rotateX(-Math.PI / 2), water({ color: 0x2a8ea3, sc: 500, wave: .3, op: 1, rough: .25 })); sea.receiveShadow = true; s.add(sea);
  const inside = (lo, la) => { let k = false; for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > la) !== (r[j][1] > la) && lo < (r[j][0] - r[i][0]) * (la - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) k = !k; return k; };
  // Huegel: Kuestengebirge und Sierra Nevada, Groesse waechst mit Abstand zur Bruecke
  const hl = [], hl2 = []; for (let i = 0; i < 26000 && hl.length + hl2.length < 1700; i++) { const near = hash(i, 8) < .45, lo = near ? MO[0] - .5 + 1.0 * hash(i, 1) : -126 + 12 * hash(i, 1), la = near ? MO[1] - .4 + .8 * hash(i, 2) : 32 + 12 * hash(i, 2); if (!inside(lo, la)) continue; const dk = Math.hypot(lo - MO[0], (la - MO[1]) * 1.2), sz0 = 6 + dk * 70; let ok = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) ok += inside(lo + dx * sz0 / RAD, la + dy * sz0 / RAD); if (ok < 4) continue; const coast = Math.exp(-Math.pow(((lo + 122.2) + (la - 37.5) * .62) / .55, 2)) , sier = Math.exp(-Math.pow(((lo + 119.3) + (la - 37.5) * .55) / .7, 2)) * ss(35, 36.5, la) * ss(41, 39.5, la); if (hash(i, 9) > coast * 1.4 + sier * 1.6 + .08) continue; const p = geo(lo, la, 3.6), k = sier > .3 ? 1.8 : 1, sz = sz0 * (.6 + .7 * hash(i, 3)) * k; (sier > .3 ? hl2 : hl).push({ x: p.x, y: 3.6, z: p.z, s: [sz, sz * (.25 + .3 * hash(i, 4)), sz * (.8 + .4 * hash(i, 5))], r: i }); }
  s.add(inst(rock(1, 4, 3), M(0x8f9460, { a: [.3, .2, .2, 0], sc: 60, bump: .5 }), hl), inst(rock(1, 5, 3), M(0x8c8a6a, { a: [.3, .2, .2, 0], sc: 60, bump: .5, frag: 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.9,.9,.88),smoothstep(.8,.97,dN.y)*.6);' }), hl2));
  // Stadtflaeche San Francisco (helle Bloecke)
  const city = []; for (let i = 0; i < 900; i++) { const lo = -122.515 + .13 * hash(i, 21), la = 37.708 + .1 * hash(i, 22); if (!inside(lo, la) || !inside(lo + .004, la) || !inside(lo - .004, la) || !inside(lo, la + .004) || !inside(lo, la - .004)) continue; const p = geo(lo, la, 4.4), h = .8 + 2.6 * hash(i, 23) * (1 + 3 * ss(.05, 0, Math.hypot(lo + 122.40, la - 37.79))); city.push({ x: p.x, y: 4.4 + h / 2, z: p.z, s: [1.8 + 1.4 * hash(i, 24), h, 1.8 + 1.4 * hash(i, 25)], r: hash(i, 26) * .3 }); } s.add(inst(box(1, 1, 1, .05), M(0xefe6d6, { rough: .8 }), city));
  // Bruecke als orange Linie mit zwei Tuermen (Enden auf Land)
  const a = geo(...BR[0], 5.4), b = geo(...BR[1], 5.4), d = b.clone().sub(a), bg = new THREE.Group(), bm = new THREE.MeshStandardMaterial({ color: 0xff5a2a, emissive: 0xe0401a, emissiveIntensity: 1.1, roughness: .4 }); const bar = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, d.length() + 6, 10), bm); bar.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); bar.position.copy(a).add(b).multiplyScalar(.5); bg.add(bar); for (const u of [.31, .82]) bg.add(mesh(box(4.5, 14, 4.5, .3), bm, mix(a.x, b.x, u), 11, mix(a.z, b.z, u), false)); s.add(bg);
  const ring = mesh(new THREE.RingGeometry(14, 17, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: .8, depthWrite: false })); ring.position.copy(geo(...MO, 5)); s.add(ring);
  s.userData.set = (t, o) => { const p = o.pin ?? 0; bg.scale.set(1, Math.max(.001, s5(0, 1, p)), 1); bg.visible = p > 0; const u = (t * .8) % 1; ring.scale.setScalar(.6 + 2.4 * u); ring.material.opacity = .8 * (1 - u) * cl(p); }; return s;
}
