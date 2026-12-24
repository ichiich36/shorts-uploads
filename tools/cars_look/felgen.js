// Tuning rims (Ali 24.12.2026: "räder sind sehr wichtig, schlag da mal was vor"). Own designs, forged look, deep concave, one inch bigger than the standard ones.
// wheel({ style: 'y', finish: 'cut' }); every design is a list of spokes per sector, a spoke is a line of points [s, angle, half width], s = 0 hub .. 1 rim, angle in radians.
import * as THREE from 'three';
import { V, grid, group } from './stage.js';
const TAU = Math.PI * 2, T = Math.PI;
export const FELGEN = {
  y:       { name: 'Y-Speiche', n: 10, z: [0.050, 0.100, 2.1], arms: [[[0, 0, .0150], [.30, 0, .0100], [.46, .030, .0078], [.72, .100, .0064], [1, .157, .0082]], [[0, 0, .0150], [.30, 0, .0100], [.46, -.030, .0078], [.72, -.100, .0064], [1, -.157, .0082]]] },
  kreuz:   { name: 'Kreuzspeiche', n: 10, z: [0.056, 0.099, 1.9], arms: [[[0, -.080, .0110], [.30, .045, .0074], [.62, .215, .0060], [1, .3925, .0078]], [[0, .080, .0110], [.30, -.045, .0074], [.62, -.215, .0060], [1, -.3925, .0078]]] },
  klinge:  { name: 'Klinge', n: 10, z: [0.040, 0.101, 2.0], arms: [[[0, 0, .0180], [.25, 0, .0128], [.60, 0, .0086], [.88, 0, .0088], [1, 0, .0170]]] },
  mono:    { name: 'Monoblock', n: 14, z: [0.074, 0.100, 2.4], disc: .60, arms: [[[.50, 0, .0200], [.70, 0, .0205], [.88, 0, .0190], [1, 0, .0240]]] },
  doppel:  { name: 'Doppelspeiche', n: 5, z: [0.050, 0.100, 2.0], arms: [1, -1].flatMap(q => [[[0, .30 * q, .0165], [.30, .205 * q, .0110], [.65, .165 * q, .0080], [1, .150 * q, .0088]], [[.18, .245 * q, .0115], [.42, .270 * q, .0088], [.70, .390 * q, .0072], [1, .475 * q, .0086]]]) },
  turbine: { name: 'Turbine', n: 14, z: [0.050, 0.100, 1.8], arms: [[[0, -.10, .0120], [.30, .05, .0085], [.65, .19, .0074], [1, .27, .0100]]] },
  // five pairs of kinked spokes, each pair mirrored so that it opens to the rim like a Y (Ali 24.12.2026)
  ypaar:   { name: 'Y-Doppelspeiche', n: 5, z: [0.060, 0.099, 1.7], schulter: 0.0050, arms: [1, -1].map(q => [[0, .30 * q, .0150], [.20, .170 * q, .0112], [.42, .118 * q, .0114], [.57, .135 * q, .0165], [.67, .190 * q, .0100], [1, .345 * q, .0072]]) },
  // seven pairs of nearly parallel spokes, each pair closed like a U at the hub (second car, Ali 24.12.2026)
  doppel7: { name: 'Sieben Doppelspeichen', n: 7, z: [0.062, 0.100, 1.6], disc: 0.20, bogen: 2.2, arms: [1, -1].map(q => [[.150, 0, .0085], [.156, .20 * q, .0088], [.170, .38 * q, .0092], [.200, .47 * q, .0095], [.25, .445 * q, .0095], [.40, .325 * q, .0094], [.70, .212 * q, .0096], [1, .158 * q, .0105]]) },      // bogen: each pair closes like a U at the dark hub, points packed there
};
// flanks, faces of the spokes, outer ring
export const FINISH = { glanz: [0x0d0e10, 0xdcdee0, 0x141518], cut: [0x15161a, 0xd8dbde, 0xd8dbde], schwarz: [0x101114, 0x15161a, 0x17181c], bronze: [0x7a5226, 0x8c602f, 0x8c602f], silber: [0x9a9fa5, 0xb9bdc2, 0xd8dbde], grau: [0x34373c, 0x3f4348, 0x8d9197] };
const spline = (P, s) => { let i = 0; while (i < P.length - 2 && s > P[i + 1][0]) i++; const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], t = (s - b[0]) / (c[0] - b[0]), h = c[0] - b[0];
  return [1, 2].map(k => { const m0 = i === 0 ? (c[k] - b[k]) / h : (c[k] - a[k]) / (c[0] - a[0]), m1 = i === P.length - 2 ? (c[k] - b[k]) / h : (d[k] - b[k]) / (d[0] - b[0]), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * b[k] + (t3 - 2 * t2 + t) * h * m0 + (3 * t2 - 2 * t3) * c[k] + (t3 - t2) * h * m1; }); };
/* adds spokes and outer ring to spin; big(r) maps the standard rim radius to the bigger one. Returns the depth of the hub, so hub, cap and nuts can sit in the bowl */
export function felge(spin, style, finish, big) {
  const D = FELGEN[style], [cf, cs, cr] = FINISH[finish] ?? FINISH.cut, met = (c, r, m = 0.88) => new THREE.MeshPhysicalMaterial({ color: c, metalness: m, roughness: r, clearcoat: 0.8, clearcoatRoughness: 0.12, side: THREE.DoubleSide });
  const flank = met(cf, 0.32), face = finish === 'glanz' ? met(cs, 0.34, 0.60) : met(cs, finish === 'cut' ? 0.20 : 0.30), rand = met(cr, 0.20), E = big(0.2150), R0 = 0.040, [z0, z1, p] = D.z, zAt = s => z0 + (z1 - z0) * Math.pow(s, p), rAt = s => R0 + (E - R0) * s;
  for (let i = 0; i < D.n; i++) for (const A of D.arms) { const s0 = A[0][0], a0 = T / 2 + (i + 0.5) * TAU / D.n, at = (u, x, w = 0) => { const s = s0 + (1 - s0) * Math.pow(u, D.bogen ?? 1), e = D.bogen ? 0.003 : 0.012, [an] = spline(A, s), hw = spline(A, s)[1], q = v => { const r = rAt(v), a = a0 + spline(A, v)[0]; return [Math.cos(a) * r, Math.sin(a) * r]; }, [x0, y0] = q(Math.max(s0, s - e)), [x1, y1] = q(Math.min(1, s + e)), L = Math.hypot(x1 - x0, y1 - y0), r = rAt(s), a = a0 + an; return [Math.cos(a) * r - (y1 - y0) / L * (x * hw + w), Math.sin(a) * r + (x1 - x0) / L * (x * hw + w), s]; };
    // body: flat top with a chamfer, 30 mm deep, wider towards the back
    const W = D.schulter, Q = W ? [[-.92, 0], [-1, -.0012], [-1, -.0045], [-1, -.0065, -W], [-1.16, -.030, -W], [1.16, -.030, W], [1, -.0065, W], [1, -.0045], [1, -.0012], [.92, 0], [-.92, 0]] : [[-.80, 0], [-1, -.0035], [-1.16, -.030], [1.16, -.030], [1, -.0035], [.80, 0], [-.80, 0]];
    for (let k = 0; k < Q.length - 1; k++) { const [xa, za, wa = 0] = Q[k], [xb, zb, wb = 0] = Q[k + 1]; spin.add(new THREE.Mesh(grid(40, 2, (u, v) => { const [x, y, s] = at(u, xa + (xb - xa) * v, wa + (wb - wa) * v); return [x, y, zAt(s) + (za + (zb - za) * v) * (1 - 0.35 * s), u, v]; }), k === Q.length - 2 ? face : flank)); } }
  if (D.disc) { const S = D.disc; spin.add(new THREE.Mesh(grid(128, 24, (u, v) => { const a = u * TAU, s = 0.10 + (S - 0.10) * v, r = rAt(s); return [Math.cos(a) * r, Math.sin(a) * r, zAt(s) + 0.0025 * Math.sin(v * T) - (D.bogen ? 0.004 : 0), u, v]; }, true), D.bogen ? flank : face), new THREE.Mesh(grid(128, 4, (u, v) => { const a = u * TAU, r = rAt(S) + 0.004 * v; return [Math.cos(a) * r, Math.sin(a) * r, zAt(S) - 0.030 * v, u, v]; }, true), flank)); }
  if (D.disc && !D.bogen) { const ring = (s, w, m, dz) => new THREE.Mesh(grid(128, 2, (u, v) => { const a = u * TAU, q = s + w * v, r = rAt(q); return [Math.cos(a) * r, Math.sin(a) * r, zAt(q) + 0.0025 * Math.sin((q - 0.10) / (D.disc - 0.10) * T) + dz, u, v]; }, true), m);
    spin.add(ring(0.30, 0.17, flank, 0.0006)); const g = new THREE.CylinderGeometry(0.0030, 0.0030, 0.005, 6); for (let i = 0; i < 28; i++) { const a = (i + 0.5) * TAU / 28, r = rAt(0.385), b = new THREE.Mesh(g, rand); b.rotation.x = T / 2; b.position.set(Math.cos(a) * r, Math.sin(a) * r, zAt(0.385) + 0.004); spin.add(b); } }
  spin.add(new THREE.Mesh(grid(160, 10, (u, v) => { const a = u * TAU, r = big(0.2085 + 0.0205 * v); return [Math.cos(a) * r, Math.sin(a) * r, 0.1035 + 0.0055 * Math.sin((0.12 + 0.88 * v) * T), u, v]; }, true), rand));
  return { hub: z0 - 0.064, flank, face };
}
