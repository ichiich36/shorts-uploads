// Bewegliche Motorteile (Meter; x = Kurbelwelle nach vorne, y hoch, z zur Kamera). Alles ist eine reine Funktion des Kurbelwinkels.
import * as THREE from 'three';
const PI = Math.PI, V2 = (x, y) => new THREE.Vector2(x, y), V3 = (x, y, z) => new THREE.Vector3(x, y, z), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mod = (a, n) => ((a % n) + n) % n, D = PI / 180;
const mesh = (g, m, p) => { const M = new THREE.Mesh(g, m); M.castShadow = M.receiveShadow = true; p?.add(M); return M; };
const lathe = (pts, n = 48) => new THREE.LatheGeometry(pts.map(p => V2(...p)), n);
const cylX = (r, l, n = 48) => new THREE.CylinderGeometry(r, r, l, n).rotateZ(PI / 2);
/** 2D-Umriss in (y,z), entlang x ausgezogen, mittig */
function plate(pts, t, bevel = .0012, holes = []) { const s = new THREE.Shape(pts.map(p => V2(p[0], p[1]))); for (const [y, z, r] of holes) { const h = new THREE.Path(); h.absarc(y, z, r, 0, 2 * PI, true); s.holes.push(h); } const g = new THREE.ExtrudeGeometry(s, { depth: t - 2 * bevel, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 24 }); g.translate(0, 0, -(t - 2 * bevel) / 2); g.applyMatrix4(new THREE.Matrix4().set(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1)); return g; }   // (y,z,tiefe) -> (x=tiefe,y,z)
function gear(r, teeth, t, hole = .012, h = .0055) { const p = []; for (let i = 0; i < teeth; i++) for (const [f, R] of [[-.30, r - h * .55], [-.16, r + h * .5], [.16, r + h * .5], [.30, r - h * .55]]) { const a = (i + f) / teeth * 2 * PI; p.push([R * Math.cos(a), R * Math.sin(a)]); } return plate(p, t, .0008, [[0, 0, hole]]); }
export const bump = b => Math.abs(b) < 1 ? Math.cos(PI * b / 2) ** 2 : 0;
function lobe(base, lift, hw, t) { const p = []; for (let i = 0; i < 96; i++) { const a = i / 96 * 2 * PI, d = a > PI ? a - 2 * PI : a, r = base + lift * bump(d / hw); p.push([r * Math.cos(a), r * Math.sin(a)]); } return plate(p, t, .0008); }
function spring(R, h, turns, r) { class C extends THREE.Curve { getPoint(t, o = V3()) { const a = t * turns * 2 * PI; return o.set(R * Math.cos(a), h * t, R * Math.sin(a)); } } return new THREE.TubeGeometry(new C(), turns * 20, r, 8); }
const cI = new THREE.Color(0x4fb4e8), cC = new THREE.Color(0x2f7fd0), cF = new THREE.Color(0xffb02e), cE = new THREE.Color(0xd9582a), c = new THREE.Color();
export function gasFarbe(q, cy, gasOn) { let op = 0; // 0..1 Arbeit, 1..2 Ausstoss, 2..3 Ansaugen, 3..4 Verdichten
  if (cy < 1) { c.copy(cF).lerp(cE, cy); op = .85 - .35 * cy; } else if (cy < 2) { c.copy(cE); op = .5 * (1 - (cy - 1) * .6); } else if (cy < 3) { c.copy(cI); op = .15 + .25 * (cy - 2); } else { c.copy(cI).lerp(cC, cy - 3); op = .4 + .25 * (cy - 3); } q.gm.color.copy(c); q.gm.opacity = op * gasOn; q.gas.visible = gasOn > .01; }
export function kurbelTeile(S, comp) {
  const { r, l, B, rp, rm, cw } = S;
  const pist = lathe([[0, comp - .0005], [B * .62, comp - .0005], [B * .66, comp], [B - .0022, comp], [B - .0008, comp - .0015], ...[.006, .0125, .019].flatMap(d => [[B - .0008, comp - d], [B - .0045, comp - d - .0002], [B - .0045, comp - d - .0024], [B - .0008, comp - d - .0026]]), [B - .0008, -.012], [B - .003, -S.skirt], [B - .008, -S.skirt], [B - .008, comp - .030], [0, comp - .030]], 64);
  const ring = new THREE.TorusGeometry(B - .0012, .0011, 8, 64).rotateX(PI / 2), wr = l, e1 = S.re, e2 = S.rs;
  const beam = []; for (const s of [1, -1]) beam.push([s > 0 ? e1 * .7 : wr - e2 * .7, s * (s > 0 ? .0135 : .0095)], [s > 0 ? wr - e2 * .7 : e1 * .7, s * (s > 0 ? .0095 : .0135)]);
  const gB = plate(beam, .008, .001), gF = [1, -1].map(s => plate([[e1 * .7, s * .0135], [wr - e2 * .7, s * .0095], [wr - e2 * .7, s * .0062], [e1 * .7, s * .0098]].sort((a, b) => 0), .017, .001));
  const circ = (R, k = 40) => Array.from({ length: k }, (_, i) => [R * Math.cos(i / k * 2 * PI), R * Math.sin(i / k * 2 * PI)]), gE = plate(circ(e1), .021, .0012, [[0, 0, rp + .0004]]), gS = plate(circ(e2), .021, .0012, [[0, 0, .0105]]), bolt = new THREE.CylinderGeometry(.0042, .0042, .040, 16);
  const wp = []; for (let i = 0; i <= 18; i++) { const a = -PI * .5 + i / 18 * PI; wp.push([r + (rp + .007) * Math.cos(a), (rp + .007) * Math.sin(a)]); } wp.push([.004, rm + .012]); for (let i = 0; i <= 22; i++) { const a = PI * .60 + i / 22 * PI * .80; wp.push([cw * Math.cos(a), cw * Math.sin(a)]); } wp.push([.004, -rm - .012]);
  const gW = plate(wp, .011, .0015);
  return { pist, ring, gB, gF, gE, gS, bolt, gW };
}
/** Kurbeltrieb: Kolben, Pleuel, Welle mit Gegengewichten, Gasfuellung */
export function crankDrive(G, S, M) {
  const { X, r, l, dk, B, order, rp, rm, cw, web } = S, n = X.length, comp = dk - r - l - .0008, off = X.map((_, i) => order.indexOf(i + 1) * 4 * PI / n), cr = new THREE.Group(); G.add(cr);
  const { pist, ring, gB, gF, gE, gS, bolt, gW } = kurbelTeile(S, comp), e1 = S.re, cyl = [];
  mesh(cylX(rm, S.len), M.crank, cr);
  X.forEach((x, i) => { const t = new THREE.Group(); t.rotation.x = -off[i]; t.position.x = x; cr.add(t); const pin = mesh(cylX(rp, .034), M.crank, t); pin.position.y = r; for (const s of [-1, 1]) mesh(gW, M.crank, t).position.x = s * web;
    const P = new THREE.Group(), R = new THREE.Group(); P.position.x = R.position.x = x; G.add(P, R); mesh(pist, M.piston, P); for (const d of [.0073, .0138, .0203]) mesh(ring, M.ring, P).position.y = comp - d; mesh(cylX(.0104, B * 1.72), M.steel, P); mesh(gB, M.rod, R); gF.forEach(g => mesh(g, M.rod, R)); mesh(gE, M.rod, R); mesh(gS, M.rod, R).position.y = l; for (const s of [-1, 1]) { const b = mesh(bolt, M.steel, R); b.position.z = s * (e1 - .001); }
    const gm = new THREE.MeshBasicMaterial({ color: 0x4aa8d8, transparent: true, opacity: .4, depthWrite: false, toneMapped: false }), gas = new THREE.Mesh(new THREE.CylinderGeometry(B * .985, B * .985, 1, 48), gm); gas.renderOrder = 3; gas.position.x = x; G.add(gas); cyl.push({ P, R, gas, gm }); });
  return { off, comp, crank: cr, cyl, update(th, gasOn = 1) { cr.rotation.x = th; const out = []; X.forEach((x, i) => { const p = th - off[i], z = r * Math.sin(p), y = r * Math.cos(p), h = y + Math.sqrt(l * l - z * z), q = cyl[i], cy = mod(p, 4 * PI) / PI; q.P.position.y = h; q.R.position.set(x, y, z); q.R.rotation.x = Math.atan2(-z, h - y);
      const top = dk + S.gasTop, bot = h + comp + .0006, H = Math.max(.001, top - bot); q.gas.scale.y = H; q.gas.position.y = bot + H / 2; gasFarbe(q, cy, gasOn); out.push({ cy, crown: h + comp }); }); return out; } };
}
const EX = 250 * D, IN = 470 * D, HW = 66 * D;
export const liftAt = (th, pk) => bump((mod(th - pk + 2 * PI, 4 * PI) - 2 * PI) / 2 / HW);
const valveG = (R, L, rs) => lathe([[0, 0], [R, 0], [R, .0014], [R * .55, .0062], [rs * 1.4, .014], [rs, .022], [rs, L], [0, L]], 40);
/** Alter Kopf: Nockenwelle unten, Stoessel, lange Stoessstangen, Kipphebel, 2 stehende Ventile je Zylinder */
export function pushrodTrain(G, S, off, M) {
  const { X, dk } = S, C = { y: .115, z: .085 }, base = .0165, lift = .0095, ratio = 1.2, cam = new THREE.Group(), it = []; cam.position.set(0, C.y, C.z); G.add(cam); mesh(cylX(.0115, .64), M.cam, cam); for (const x of [.324, .216, .108, 0, -.108, -.216]) mesh(cylX(.0205, .013), M.cam, cam).position.x = x;
  const tip = .409, pz = .030, qz = .066, pushL = .240, gv = [valveG(.0195, tip - .283, .0040), valveG(.0215, tip - .283, .0040)], gs = spring(.0125, .031, 6, .0017), seat = .3695, ret = .4005, gl = lathe([[0, 0], [.0125, 0], [.0125, .034], [.008, .036], [0, .036]], 32), gp = new THREE.CylinderGeometry(.0041, .0041, pushL, 20), gr = lathe([[0, 0], [.0145, 0], [.0145, .003], [.007, .0065], [0, .0065]], 32);
  const arm = plate([[.004, -.034], [.012, -.030], [.014, -.008], [.017, 0], [.012, .012], [.006, .034], [-.002, .040], [-.006, .034], [-.010, .010], [-.012, 0], [-.010, -.010], [-.001, -.026], [-.006, -.034]], .013, .0015, [[0, 0, .0085]]), adj = new THREE.CylinderGeometry(.004, .004, .022, 16), gN = lobe(base, lift, HW, .017);
  mesh(cylX(.0083, .62), M.steel, G).position.set(0, tip + .005, pz); for (const x of [.324, .216, .108, 0, -.108, -.216, -.324].map(x => x * .93)) { const b = mesh(new THREE.BoxGeometry(.012, .042, .020), M.alu, G); b.position.set(x, tip - .018, pz); }
  X.forEach((x, i) => [[-.0235, EX, 0], [.0235, IN, 1]].forEach(([dx, pk, kind]) => { const vx = x + dx, P = off[i] + pk, n = mesh(gN, M.cam, cam); n.position.x = vx; n.rotation.x = P / 2; const g = new THREE.Group(); g.position.x = vx; G.add(g);
    const v = new THREE.Group(); g.add(v); const vm = (kind ? M.vin : M.vex); mesh(gv[kind], vm, v).position.y = .283; mesh(gr, M.ret, v).position.y = ret; const s = mesh(gs, M.spring, g); s.position.y = seat; const lf = mesh(gl, M.steel, g); lf.position.z = C.z; const pr = mesh(gp, M.push, g); const ra = new THREE.Group(); ra.position.set(0, tip + .005, pz); g.add(ra); mesh(arm, M.rocker, ra); const ad = mesh(adj, M.steel, ra); ad.position.set(-.004, .004, .036); it.push({ P, v, s, lf, pr, ra, i, kind }); }));
  // Zahnraeder vorne
  const gx = .352, g1 = mesh(gear(.0477, 20, .016), M.gear, G), g2 = mesh(gear(.0953, 40, .016), M.gear, G); g1.position.x = gx; g2.position.set(gx, C.y, C.z); mesh(cylX(.014, .05), M.steel, G).position.set(gx - .01, C.y, C.z); const mesh0 = Math.atan2(C.z, C.y);
  return { it, cam, C, update(th) { cam.rotation.x = -th / 2; g1.rotation.x = th; g2.rotation.x = -th / 2 + mesh0 * 1.5 + PI + PI / 40 * 0; for (const q of it) { const L = liftAt(th, q.P), vl = L * lift * .95, pl = L * lift * ratio; q.v.position.y = -vl; q.s.scale.y = (ret - vl - seat) / .031; const ly = C.y + base + L * lift; q.lf.position.y = ly; const a = V3(0, ly + .030, C.z), an = L * lift * .95 / .032; q.ra.rotation.x = -an; const b = V3(0, tip - .004 + .036 * Math.sin(an) , qz); const m = a.clone().add(b).multiplyScalar(.5), d = b.clone().sub(a); q.pr.position.copy(m); q.pr.scale.y = d.length() / pushL; q.pr.rotation.x = Math.atan2(d.z, d.y); } } };
}
/** Aussenlinie um Raeder [y, z, r]: Laenge tot, Umfang als Punkte, at(Weg) -> [y, z, Winkel] */
export function huelle(ord) {
  const hull = [], tang = (A, B) => { const d = V2(B[0] - A[0], B[1] - A[1]), L = d.length(), a = Math.atan2(d.y, d.x), b = Math.acos((A[2] - B[2]) / L), n = a - b; return [n, [A[0] + A[2] * Math.cos(n), A[1] + A[2] * Math.sin(n)], [B[0] + B[2] * Math.cos(n), B[1] + B[2] * Math.sin(n)]]; };
  const N3 = ord.length, T = ord.map((a, i) => tang(a, ord[(i + 1) % N3])); // Reihenfolge so, dass die Tangenten aussen liegen
  for (let i = 0; i < N3; i++) { const inn = T[(i + N3 - 1) % N3][0]; let a0 = inn, a1 = T[i][0]; while (a1 < a0) a1 += 2 * PI; if (a1 - a0 > 2 * PI) a1 -= 2 * PI; for (let k = 0; k <= 24; k++) { const a = a0 + (a1 - a0) * k / 24; hull.push(V2(ord[i][0] + ord[i][2] * Math.cos(a), ord[i][1] + ord[i][2] * Math.sin(a))); } } hull.push(hull[0].clone());
  const len = [0]; for (let i = 1; i < hull.length; i++) len.push(len[i - 1] + hull[i].distanceTo(hull[i - 1])); const tot = len.at(-1);
  const at = s => { s = mod(s, tot); let i = 1; while (len[i] < s) i++; const u = (s - len[i - 1]) / (len[i] - len[i - 1] + 1e-9), a = hull[i - 1], b = hull[i]; return [a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u, Math.atan2(b.y - a.y, b.x - a.x)]; }; return { tot, at };
}
/** Kette um Raeder [y, z, r]; gibt eine Funktion(Laufweg) zurueck */
export function chain(G, ord, cx, mat) {
  const { tot, at } = huelle(ord), N = 2 * Math.round(tot / .0085 / 2), link = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.0030, .0062, 4, 10), mat, N * 2); link.castShadow = true; link.frustumCulled = false; G.add(link);
  const m4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  return dist => { for (let i = 0; i < N; i++) { const [y, z, a] = at(i / N * tot + dist); E.set(a - PI / 2 * 0, 0, 0); Q.setFromEuler(E); for (const k of [0, 1]) { m4.compose(V3(cx + (k ? 1 : -1) * (i % 2 ? .0032 : .0058), y, z), Q, V3(.55, 1, 1)); link.setMatrixAt(i * 2 + k, m4); } } link.instanceMatrix.needsUpdate = true; };
}
/** Neuer Kopf: 2 Nockenwellen oben, Kette, 4 Ventile je Zylinder */
export function dohcTrain(G, S, off, M) {
  const { X } = S, t = 13.5 * D, Cy = .367, Cz = .052, base = .0145, lift = .0095, it = [], cams = [], L = .1156, y0 = Cy - (L + base) * Math.cos(t), z0 = Cz - (L + base) * Math.sin(t);
  const gv = [valveG(.0158, L - .004, .0030), valveG(.0178, L - .004, .0030)], gs = spring(.0088, .050, 6, .0014), gt = lathe([[0, 0], [.0135, 0], [.0135, -.012], [.0125, -.012], [.0125, -.002], [0, -.002]].map(p => [p[0], p[1]]), 32), gN = lobe(base, lift, HW, .013), gC = gear(.048, 36, .009, .014, .005);
  for (const s of [1, -1]) { const c = new THREE.Group(); c.position.set(0, Cy, s * Cz); G.add(c); cams.push(c); mesh(cylX(.0105, .40), s > 0 ? M.camA : M.camB, c); for (const x of [.192, .096, 0, -.096, -.192]) mesh(cylX(.0130, .013), M.steel, c).position.x = x; mesh(gC, M.gear, c).position.x = .216; const vvt = mesh(cylX(.030, .022), M.vvt, c); vvt.position.x = .234; for (let k = 0; k < 5; k++) { const b = mesh(cylX(.0035, .004, 12), M.steel, c); b.position.set(.246, .020 * Math.cos(k * 72 * D), .020 * Math.sin(k * 72 * D)); }
    const pk = s > 0 ? EX : IN, psi = PI + s * t;
    X.forEach((x, i) => [-(S.vs ?? .0195), S.vs ?? .0195].forEach(dx => { const P = off[i] + pk, n = mesh(gN, s > 0 ? M.camA : M.camB, c); n.position.x = x + dx; n.rotation.x = psi - P / 2; const g = new THREE.Group(); g.position.set(x + dx, y0, s * z0); g.rotation.x = s * t; G.add(g); const v = new THREE.Group(); g.add(v); mesh(gv[s > 0 ? 0 : 1], s > 0 ? M.vex : M.vin, v); mesh(gt, M.ret, v).position.y = L; const sp = mesh(gs, M.spring, g); sp.position.y = .062; it.push({ P, v, s: sp, i, side: s }); })); }
  // Steuerkette
  const cx = .216, r1 = .026, r2 = .050; const P = [[0, 0, r1], [Cy, Cz, r2], [Cy, -Cz, r2]]; mesh(gear(.024, 18, .009, .012, .005), M.gear, G).position.x = cx; const crs = G.children.at(-1);
  const kette = chain(G, [P[0], P[2], P[1]], cx, M.chain);
  for (const s of [1, -1]) { const sh = [[.070, s * .034], [.18, s * .066], [.30, s * .094]].map(p => V3(cx, ...p)); const g = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sh), 30, .004, 8), M.guide, G); }
  // Zuendkerze und Spule
  const plug = lathe([[0, -.006], [.0022, -.006], [.0022, 0], [.0055, 0], [.0055, .016], [.0095, .018], [.0095, .028], [.0062, .030], [.0055, .062], [0, .062]], 24), coil = new THREE.CylinderGeometry(.0085, .0085, .085, 20); const sparks = X.map(x => { mesh(plug, M.ceramic, G).position.set(x, .247, 0); const c = mesh(coil, M.black, G); c.position.set(x, .350, 0); const k = mesh(new THREE.BoxGeometry(.034, .014, .026), M.black, G); k.position.set(x, .398, 0); const f = new THREE.Mesh(new THREE.SphereGeometry(.006, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff2b0, toneMapped: false, transparent: true })); f.position.set(x, .239, 0); G.add(f); return f; });
  // Direkteinspritzer auf der Ansaugseite
  const inj = X.map(x => { const g = new THREE.Group(); g.position.set(x, .2365, -.034); g.rotation.x = -62 * D; G.add(g); mesh(lathe([[0, 0], [.0032, 0], [.0032, .018], [.006, .020], [.006, .040], [.009, .044], [.009, .07], [0, .07]], 20), M.inj, g); return g; });
  return { it, cams, Cy, Cz, sparks, inj, update(th) { crs.rotation.x = th; for (const c of cams) c.rotation.x = th / 2; const dist = th * r1; kette(dist); for (const q of it) { const l = liftAt(th, q.P) * lift; q.v.position.y = -l; q.s.scale.y = (L - .004 - l - .062) / .050; } } };
}
/** Laufrad (Achse x): n gekruemmte Schaufeln; dir=+1: Lufteintritt bei +x */
export function wheel(mat, n, dir, rIn, rOut, len, twist) { const g = new THREE.Group(), pos = [], idx = [], A = 12, B = 5; for (let k = 0; k < n; k++) { const o = pos.length / 3; for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) { const u = i / A, hub = .0062 + (rOut * .9 - .0062) * Math.pow(u, 2.6), tip = rIn + (rOut - rIn) * Math.pow(u, 3), R = hub + (tip - hub) * j / B, a = k / n * 2 * PI + twist * (Math.pow(1 - u, 1.6) - .5 * u * u); pos.push(dir * len * (1 - u) , R * Math.cos(a), R * Math.sin(a)); } for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const a = o + i * (B + 1) + j; idx.push(a, a + 1, a + B + 1, a + 1, a + B + 2, a + B + 1); } } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setIndex(idx); G.computeVertexNormals(); const m = mesh(G, mat, g); m.material.side = THREE.DoubleSide;
  const prof = [[0, len + .003]]; for (let i = 0; i <= 14; i++) { const u = i / 14; prof.push([.0062 + (rOut * .92 - .0062) * Math.pow(u, 2.6), len * (1 - u)]); } prof.push([rOut * .96, -.002], [0, -.002]); const H = lathe(prof, 40); H.rotateZ(-PI / 2 * dir); mesh(H, mat, g); return g; }
/** Teilchenstrom entlang eines Pfads: reine Funktion der Zeit */
export function flow(G, pts, color, n, speed, size, jit) { const c = new THREE.CatmullRomCurve3(pts.map(p => V3(...p)), false, 'centripetal'), L = c.getLength(), I = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: true, opacity: .92 }), n), m = new THREE.Matrix4(), h = i => { const s = Math.sin(i * 91.7) * 4375.85; return s - Math.floor(s); }; I.frustumCulled = false; I.renderOrder = 5; G.add(I); return { mesh: I, update(t, on) { I.visible = on > .01; if (!I.visible) return; for (let i = 0; i < n; i++) { const u = mod(i / n + h(i) * .03 + t * speed / L, 1), p = c.getPointAt(u), k = Math.min(1, u * 9, (1 - u) * 9), s = size * (.6 + .8 * h(i + 5)) * k * on; m.makeScale(s, s, s); m.setPosition(p.x + (h(i + 1) - .5) * jit, p.y + (h(i + 2) - .5) * jit, p.z + (h(i + 3) - .5) * jit); I.setMatrixAt(i, m); } I.instanceMatrix.needsUpdate = true; } }; }
export { mesh, lathe, cylX, gear, plate, lobe, spring, valveG, EX, IN, HW, V3, mod, D, cl };
