// G-Klasse: Vierzylinder mit Vergaser (1979), V8 mit zwei Turbos im V (heute), Turbo im Schnitt, Achse mit Differenzialsperre
import * as THREE from 'three'; import { loadCar } from '../auto.js'; import { st, mats } from '../motor/stoff.js'; import { mesh, cylX, gear, crankDrive, lathe, wheel } from '../motor/teile.js'; import { m10Train } from '../motor/bmw.js'; import { banks, v8Drive, v8Dohc } from '../motor/v8.js';
export const K = 4, Y0 = 1.0;
const PI = Math.PI, V = (...a) => new THREE.Vector3(...a), heiss = (c, r, m) => { const q = st(c, r, m); q.userData.c = q.color.clone(); return q; };
const rohr = (g, m, pts, r, n = 60) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'centripetal'), n, r, 20), m, g);
const zyl = (g, m, r, h, x, y, z, r2 = r) => { const q = mesh(new THREE.CylinderGeometry(r2, r, h, 40), m, g); q.position.set(x, y, z); return q; };
/** Schnecke um die x-Achse: Rohr, dessen Querschnitt ueber den Umfang waechst. a0..a1 = gebauter Winkelbereich (der Rest ist aufgeschnitten) */
function schnecke(g, m, mc, x, R, r0, r1, a0, a1) {
  const N = 72, Q = 22, pos = [], idx = [], at = i => { const a = a0 + (a1 - a0) * i / N, u = (a - a0) / (a1 - a0), r = r0 + (r1 - r0) * u, c = R + r * .92; return [a, r, c]; };
  for (let i = 0; i <= N; i++) { const [a, r, c] = at(i); for (let j = 0; j <= Q; j++) { const b = j / Q * 2 * PI, q = c + r * Math.cos(b); pos.push(x + r * Math.sin(b), q * Math.cos(a), q * Math.sin(a)); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < Q; j++) { const k = i * (Q + 1) + j; idx.push(k, k + 1, k + Q + 1, k + 1, k + Q + 2, k + Q + 1); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setIndex(idx); G.computeVertexNormals(); const q = mesh(G, m, g); q.material.side = THREE.DoubleSide;
  if (mc) for (const i of [0, N]) { const [a, r, c] = at(i), k = mesh(new THREE.RingGeometry(r * .80, r * 1.005, 40), mc, g); k.position.set(x, c * Math.cos(a), c * Math.sin(a)); k.quaternion.setFromUnitVectors(V(0, 0, 1), V(0, -Math.sin(a), Math.cos(a))); }
  return at(N);
}
/** Ein Turbolader, Achse x: Abgasrad (orange) bei -x, Luftrad (blau) bei +x. schnitt = vordere Haelfte des Gehaeuses fehlt */
export function turbo(mv, schnitt) {
  const g = new THREE.Group(), l = new THREE.Group(), T = { g, l }, hm = st(0x7d5a44, .7, .35), am = st(0xc4c9cc, .4, .75), cm = st(0xc23a26, .55, 0); hm.side = am.side = cm.side = THREE.DoubleSide; T.heiss = heiss(0xe07a22, .34, .55); T.luft = heiss(0x2f7fd0, .30, .55);
  const w = wheel(T.heiss, 11, -1, .0235, .0350, .036, .9); w.position.x = -.034; l.add(w); const c = wheel(T.luft, 12, 1, .0225, .0350, .034, -1); c.position.x = .034; l.add(c); mesh(cylX(.0052, .10), mv.steel, l); mesh(cylX(.0085, .010, 6), mv.steel, l).position.x = .072; g.add(l);
  const a0 = schnitt ? PI : 0, a1 = 2 * PI - (schnitt ? 0 : .02), hue = (pts, m) => { const q = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 64, schnitt ? PI / 2 : 0, schnitt ? PI : 2 * PI); q.rotateZ(-PI / 2); return mesh(q, m, g); };
  // offene Haelfte nach +z
  schnecke(g, hm, schnitt && cm, -.036, .0365, .0085, .0205, a0, a1); schnecke(g, am, schnitt && cm, .036, .0385, .0080, .0215, a0, a1);
  hue([[.0375, -.040], [.0268, -.052], [.0262, -.072], [.0310, -.076], [.0310, -.072], [.0290, -.070], [.0300, -.053], [.0400, -.043]], hm); hue([[.0385, .040], [.0250, .054], [.0250, .078], [.0300, .082], [.0300, .076], [.0285, .074], [.0290, .056], [.0410, .044]], am); hue([[.0400, -.029], [.0200, -.024], [.0165, -.014], [.0165, .014], [.0230, .022], [.0410, .029], [.0410, .025], [.0270, .018], [.0215, .010], [.0215, -.010], [.0250, -.020], [.0400, -.025]], mv.steel);
  T.update = th => { l.rotation.x = th; }; return T;
}
/** Kegelrad: Zahnprofil am hinteren Kegel (Achsabstand d, Radius r), nach vorne auf den Schnittpunkt der Achsen zu verkleinert (Faktor k). Achse x, Ruecken bei +x */
function kegel(r, d, n, k, h, bohr = 0, ruecken = .006) {
  const P = [], pos = [], idx = []; for (let i = 0; i < n; i++) for (const [f, e] of [[-.29, -.6], [-.13, .5], [.13, .5], [.29, -.6]]) P.push([(i + f) / n * 2 * PI, e]); const N = P.length, L = Math.hypot(r, d), nr = d / L, nx = -r / L;
  const ring = (s, x, f = 1) => P.forEach(([a, e]) => { const q = (r + nr * h * e * f) * s; pos.push((d + nx * h * e * f) * s + x, q * Math.cos(a), q * Math.sin(a)); });
  ring(1, 0); ring(k, 0); for (const [x, q] of [[d + ruecken, r * .86], [d + ruecken, bohr], [d * k - .001, bohr]]) for (let i = 0; i < N; i++) { const a = P[i][0]; pos.push(x, q * Math.cos(a), q * Math.sin(a)); }
  const band = (A, B) => { for (let i = 0; i < N; i++) { const j = (i + 1) % N; idx.push(A * N + i, B * N + i, A * N + j, A * N + j, B * N + i, B * N + j); } }; band(0, 1); band(2, 0); band(3, 2); band(1, 4);
  let G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setIndex(idx); G = G.toNonIndexed(); G.computeVertexNormals(); return G;
}
/** Hinterachse mit Sperre. Achse z' = x der Gruppe: linkes Rad bei -x, rechtes bei +x. update(wC, wL, wR, zu): Drehwinkel von Korb, linkem und rechtem Rad, Sperre 0..1 */
export function achse(mv) {
  const g = new THREE.Group(), T = { g }, m = q => { q.side = THREE.DoubleSide; return q; }, stahl = m(st(0xb4babf, .32, .85)), korb = m(st(0x4a525a, .45, .7)), gold = m(st(0xd6a53c, .34, .75)), blau = m(st(0x2f7fd0, .36, .5)), rot = heiss(0xe0362a, .38, .25), gruen = m(st(0x7a8790, .35, .8)); m(rot); T.rot = rot; T.blau = blau;
  const C = new THREE.Group(), L = new THREE.Group(), R = new THREE.Group(), P = new THREE.Group(); g.add(C, L, R, P);
  const rs = .050, rp = .032, ts = 20, tp = 13, k = .60, gs = kegel(rs, rp, ts, k, .0085, .012), gp = kegel(rp, rs, tp, k, .0085, .009);
  { const a = mesh(gs, blau, R), b = mesh(gs, blau, L); b.scale.x = -1; b.rotation.x = PI / ts * 0; }
  T.sp = [0, 1].map(i => { const q = new THREE.Group(), s = new THREE.Group(); q.rotation.z = PI / 2 * (i ? -1 : 1); C.add(q); q.add(s); const e = mesh(gp, gold, s); e.rotation.x = PI / tp; return s; }); { const q = zyl(C, stahl, .0082, .150, 0, 0, 0); }
  // Korb: zwei Scheiben, zwei Stege, offen dazwischen, damit man die Raeder sieht
  const sch = (x, r, t, b) => { const q = gear(r, 72, t, b, .0002); const o = mesh(q, korb, C); o.position.x = x; return o; }; sch(-.052, .078, .010, .018); sch(.052, .078, .010, .018); for (const e of [-1, 1]) { const q = mesh(new THREE.BoxGeometry(.104, .012, .036), korb, C); q.position.y = e * .070; } for (const e of [-1, 1]) mesh(cylX(.020, .030, 40), korb, C).position.x = e * .066;
  // Tellerrad links am Korb, Kegelritzel von vorn (+z)
  const zt = 44, zr = 14, rr = .112, pr = rr * zr / zt, D = .058; { const q = mesh(kegel(rr, pr, zt, .80, .0070, .074, .010), stahl, C); q.position.x = -D - pr + .0; const o = mesh(gear(.098, 60, .008, .020, .0002), korb, C); o.position.x = -.0625; }
  const ri = new THREE.Group(); ri.position.x = -D - pr; ri.rotation.y = -PI / 2; g.add(ri); T.ri = new THREE.Group(); ri.add(T.ri); mesh(kegel(pr, rr, zr, .80, .0070, .0, .006), gold, T.ri); mesh(cylX(.013, .16), stahl, T.ri).position.x = rr + .08; { const f = mesh(cylX(.030, .012), stahl, T.ri); f.position.x = rr + .165; }
  // Halbwellen
  for (const [q, e] of [[L, -1], [R, 1]]) { const s = mesh(cylX(.0115, .215), stahl, q); s.position.x = e * .1395; const f = mesh(cylX(.052, .010), stahl, q); f.position.x = e * .246; for (let i = 0; i < 5; i++) { const b = mesh(cylX(.0052, .020, 6), mv.steel, q); b.position.set(e * .254, .034 * Math.cos(i * 72 * PI / 180), .034 * Math.sin(i * 72 * PI / 180)); } }
  // Sperre rechts: roter Klauenring gleitet auf der Halbwelle in die Klauen des Korbs
  const n = 8, klaue = (p, mt, x, r0, r1, t, ph) => { for (let i = 0; i < n; i++) { const a = (i + ph) / n * 2 * PI, s = new THREE.Shape(), w = PI / n * .42; s.absarc(0, 0, r1, -w, w, false); s.absarc(0, 0, r0, w, -w, true); const q = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 6 }); q.rotateY(PI / 2); const o = mesh(q, mt, p); o.position.x = x; o.rotation.x = a; } };
  mesh(cylX(.040, .012, 48), korb, C).position.x = .086; klaue(C, korb, .092, .020, .040, .014, 0); T.ring = new THREE.Group(); R.add(T.ring); klaue(T.ring, rot, -.014, .020, .040, .014, .5); { const q = mesh(gear(.044, 64, .016, .0112, .0002), rot, T.ring); q.position.x = .008; const r = mesh(new THREE.TorusGeometry(.044, .0052, 14, 64), rot, T.ring); r.rotation.y = PI / 2; r.position.x = .008; } mesh(gear(.0140, 20, .075, .004, .003), stahl, R).position.x = .145;
  // Schaltgabel: bewegt den Ring
  T.gabel = new THREE.Group(); g.add(T.gabel); { const r = mesh(new THREE.TorusGeometry(.0515, .0040, 12, 48, PI), gruen, T.gabel); r.rotation.set(0, PI / 2, 0); const q = zyl(T.gabel, gruen, .0060, .060, 0, .082, 0); const s = mesh(cylX(.0070, .10), gruen, T.gabel); s.position.set(.03, .112, 0); }
  T.raeder = [L, R]; T.zu = z => .112 + .034 * (1 - z);
  T.update = (c, l, r, z) => { C.rotation.x = c; L.rotation.x = l; R.rotation.x = r; T.ri.rotation.x = c * zt / zr; T.sp[0].rotation.x = (l - c) * ts / tp; T.sp[1].rotation.x = (l - c) * ts / tp * 1; T.ring.position.x = T.gabel.position.x = T.zu(z); T.gabel.position.x += .008; }; return T;
}
export async function motorG(old) {
  const [m, mv] = mats(old), box = new THREE.Group(), g = new THREE.Group(); box.add(g); g.scale.setScalar(K); g.position.y = Y0; mv.inj2 = mv.inj.clone(); mv.inj2.userData.c = mv.inj2.color.clone(); m.brass2 = m.brass;
  const c = await loadCar(old ? 'models/m10' : 'models/v8_neu', m, { track: 0, R: 0 }), n = {}; g.add(c); c.traverse(o => { if (o.name) n[o.name] = o; if (o.isMesh) { o.receiveShadow = true; o.castShadow = !/oil|fuel|_cut/.test(o.name); } }); const E = { box, g, c: n, m, mv, old };
  if (old) {
    const S = E.S = { X: [.150, .050, -.050, -.150], r: .040, l: .135, dk: .212, B: .0445, order: [1, 3, 4, 2], rp: .024, rm: .0275, cw: .054, web: .0235, re: .035, rs: .016, skirt: .024, len: .46, gasTop: .012 };
    E.cd = crankDrive(g, S, mv); E.tr = m10Train(g, S, E.cd.off, mv);
    // Fallstromvergaser an der Seite: Luftfilterdose oben, Schwimmerkammer, Rohr mit Drosselklappe
    const V0 = E.verg = new THREE.Group(); g.add(V0); V0.position.set(0, .29, -.215); const al = st(0xc9cdd0, .42, .7), ms = heiss(0xd9a441, .3, .85), sw = st(0x1c2024, .5, .2); E.vergM = ms; zyl(V0, al, .030, .012, 0, -.030, 0); zyl(V0, ms, .024, .060, 0, .004, 0); zyl(V0, al, .031, .010, 0, .038, 0); { const q = mesh(new THREE.BoxGeometry(.046, .040, .034), ms, V0); q.position.set(.040, .010, 0); const d = mesh(new THREE.BoxGeometry(.052, .008, .040), al, V0); d.position.set(.040, .034, 0); } for (const e of [-.018, .018]) for (const z of [-.013, .013]) zyl(V0, mv.steel, .0030, .008, .040 + e, .041, z); zyl(V0, sw, .088, .046, 0, .072, 0); zyl(V0, sw, .080, .008, 0, .099, 0, .076); zyl(V0, mv.steel, .006, .014, 0, .108, 0); rohr(V0, sw, [[.060, .072, -.05], [.10, .072, -.085], [.15, .070, -.095]], .019, 30); rohr(V0, ms, [[.066, .012, 0], [.095, .010, .006], [.125, -.03, .01]], .0045, 30);
    // Saugrohr vom Vergaser zu den vier Zylindern
    for (const x of [-.148, -.042, .063, .168]) rohr(V0, al, [[0, -.036, 0], [x * .35, -.052, .012], [x * .90, -.052, .055], [x, -.049, .100], [x, -.047, .160]], .0165, 40); }
  else {
    const S = E.S = { heissesV: true, X: [0, 1, 2, 3].map(i => .150 - .100 * i), off: .0095, r: .046, l: .1507, dk: .232, B: .0415, order: [1, 5, 4, 8, 6, 3, 7, 2], rp: .0260, rm: .0277, cw: .066, web: .0255, re: .035, rs: .015, skirt: .022, len: .43, gasTop: .010 };
    E.bk = banks(g); E.cd = v8Drive(g, E.bk, S, mv); E.tr = v8Dohc(g, E.bk, S, mv); E.weg = /^(plenum|throttle|flaps|bridge|exh)/; E.tr.port.forEach(q => q.visible = false);
    // Zwei Turbos im V, Kruemmer von innen, Ladeluftrohre nach vorn
    const TV = E.TV = new THREE.Group(); g.add(TV); const hm = st(0x8a6248, .7, .3), am = st(0xc4c9cc, .4, .75); E.tb = [.098, -.112].map((x, i) => { const t = turbo(mv, false); t.g.position.set(x, .385, i ? .012 : -.012); t.g.scale.setScalar(.98); if (i) t.g.scale.x *= -1; TV.add(t.g); return t; });
    for (const s of [-1, 1]) S.X.forEach((x, i) => { const t = i < 2 ? .064 : -.078, z = -s * .118; rohr(TV, hm, [[x - S.off * s, .266, z], [x - S.off * s, .300, z * .74], [(x + t) / 2, .318, z * .52], [t, .330, z * .26]], .0140, 34); }); rohr(TV, hm, [[.070, .318, 0], [0, .312, 0], [-.084, .318, 0]], .017, 30); { const q = mesh(cylX(.0305, .052), hm, TV); q.position.set(-.007, .385, 0); rohr(TV, hm, [[-.007, .385, 0], [-.007, .425, 0], [-.030, .452, 0], [-.10, .458, 0], [-.22, .452, 0], [-.27, .42, 0]], .027, 50); }
    for (const [x, e] of [[.185, 1], [-.200, -1]]) rohr(TV, am, [[x - e * .015, .385, e * -.012], [x + e * .030, .388, e * -.01], [x + e * .062, .372, e * .05], [x + e * .066, .33, e * .13]], .021, 40);
    // Turbo im Schnitt, allein gezeigt
    E.TS = turbo(mv, true); g.add(E.TS.g); E.AX = achse(mv); g.add(E.AX.g); }
  const fw = mesh(gear(old ? .118 : .155, 110, .020, .02, .004), mv.crank, g); fw.position.x = old ? -.226 : -.245; const pu = mesh(cylX(old ? .055 : .062, .018), mv.dunkel, g); pu.position.x = old ? .246 : .252;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, .07, 96), st(old ? 0xcfe3ea : 0xf0dcb8, .55, 0)); base.name = 'sockel'; base.position.y = .035; base.receiveShadow = true; box.add(base); E.fuss = []; for (const x of [-.12, .12]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .42, 24), st(0x33383c, .5, .5)); p.position.set(x * K, .25, 0); p.castThis = 0; p.castShadow = true; box.add(p); E.fuss.push(p); }
  /** nur eine Gruppe zeigen (Turbo im Schnitt oder Achse) */
  E.nur = q => { for (const o of g.children) o.visible = o === q; };
  E.reset = () => { if (old) n.intake.visible = n.schlauch.visible = false; for (const o of g.children) o.visible = !(E.TS && (o === E.TS.g || o === E.AX.g)); if (!old) for (const k in n) if (E.weg.test(k)) n[k].visible = false; };
  E.update = (th, gas = 1) => { E.st = E.cd.update(th, gas); E.tr.update(th); fw.rotation.x = pu.rotation.x = old ? th : -th; if (E.tb) E.tb.forEach((t, i) => t.update((i ? -1 : 1) * th * 1.7)); }; return E;
}
