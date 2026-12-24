// Tooth and jaw cut open (style L), built from own distance functions; dimensions of a lower first molar (crown about 7.5 mm high, 11 mm wide,
// roots about 14 mm; enamel up to 2 mm on the cusps, thinning to zero at the neck). 1 unit = 1 cm, y = 0 at the neck of the tooth, cut plane z = 0.
//   const J = jawCut(); scene.add(J.group);  J.set({ recede: 0..1, open: 0..1, glow: { enamel, dentin, pulp, nerve }, tubes, cold, signal, t })
//   toothWhole(type) -> mesh of a complete tooth; gumRow() -> row of whole teeth in gum for scenes inside the mouth
import * as THREE from 'three';
import { V, clamp, lerp, rng, plain, group, mesh, canvasTex, shadowy } from '/tools/cars_look/stage.js';
import { netz, schnitt, smin, smax, sstep, noise3, fbm } from '/tools/body_look/netz.js';

const tube = (pts, r, m, seg = 60, rs = 10) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, rs), m);
const wet = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.22, ...o });

// ---------------------------------------------------------------- shapes
const M = { kind: 'molar', w: [0.44, 0.555, 0.50], d: [0.38, 0.46, 0.40], cusps: [[-0.27, 0], [0.25, 0.01], [-0.25, -0.42], [0.27, -0.42]], roots: [[-0.23, -0.15], [0.23, 0.13]], top: 0.66 };
const P = { kind: 'premolar', w: [0.27, 0.36, 0.30], d: [0.32, 0.42, 0.34], cusps: [[0, 0.0], [0.01, -0.38]], roots: [[0, 0.07]], top: 0.62 };
export const TYPES = { M, P };
const rootX = (r, s) => r[0] + r[1] * (s * 1.5 - s * s);
function outer(T, x, y, z) {
  const zc = z + 0.19, u = clamp(y / 0.42), v = clamp((y - 0.42) / 0.3), q = y < 0 ? -y : 0;
  const w = (y < 0.42 ? lerp(T.w[0], T.w[1], Math.sin(u * 1.5708)) : lerp(T.w[1], T.w[2], v * v)) - 0.10 * Math.min(q, 0.5), d = (y < 0.42 ? lerp(T.d[0], T.d[1], Math.sin(u * 1.5708)) : lerp(T.d[1], T.d[2], v * v)) - 0.12 * Math.min(q, 0.5);
  const n = 2.7, side = (Math.pow(Math.pow(Math.abs(x) / w, n) + Math.pow(Math.abs(zc) / d, n), 1 / n) - 1) * Math.min(w, d);
  let top = T.top - 0.10; for (const c of T.cusps) top += 0.19 * Math.exp(-((x - c[0]) ** 2 + (z - c[1]) ** 2) / 0.034);
  if (T.kind === 'molar') top -= 0.05 * Math.exp(-((x + 0.01 + 0.05 * Math.sin(z * 9)) ** 2) / 0.0016) + 0.035 * Math.exp(-((zc - 0.02) ** 2) / 0.0016); else top -= 0.045 * Math.exp(-((zc) ** 2) / 0.002);
  let f = smax(smax(side, y - top, 0.09), -y - (T.kind === 'molar' ? 0.36 : 0.2), 0.10);
  if (y < 0.15) { let r = 9; const s = clamp(-y / 1.42); for (const k of T.roots) { const rx = 0.215 * Math.pow(1.02 - s, 0.62) + 0.01, rz = 0.27 * Math.pow(1.02 - s, 0.55) + 0.01, dx = (x - rootX(k, s)) / rx, dz = (z + 0.04) / rz; r = Math.min(r, (Math.hypot(dx, dz) - 1) * rx); }
    f = smin(f, smax(smax(r, -y - 1.40, 0.08), y - 0.1, 0.1), 0.10); }
  return f;
}
const enamelT = (T, x, y) => 0.135 * sstep(-0.01, 0.40, y) + 0.05 * sstep(0.45, 0.8, y);
const dentin = (T, x, y, z) => outer(T, x, y, z) + enamelT(T, x, y);
function pulp(T, x, y, z) {
  const m = T.kind === 'molar', w = m ? lerp(0.292, 0.185, sstep(-0.22, 0.24, y)) : lerp(0.072, 0.10, sstep(-0.25, 0.10, y)), n = 3, side = (Math.pow(Math.pow(Math.abs(x) / w, n) + Math.pow(Math.abs(z + 0.03) / 0.17, n), 1 / n) - 1) * w;
  let top = m ? 0.12 : 0.14; for (const c of T.cusps) if (c[1] > -0.2) top += (m ? 0.17 : 0.13) * Math.exp(-((x - c[0] * 0.66) ** 2) / 0.0060);
  let f = smax(smax(side, y - top, 0.07), -y - (m ? 0.20 : 0.1), 0.08), r = 9; const s = clamp(-y / 1.42);
  if (y < 0.05) { for (const k of T.roots) { const R = lerp(0.068, 0.018, Math.pow(s, 0.8)) + 0.004 * Math.sin(y * 21); r = Math.min(r, Math.hypot(x - rootX(k, s), z + 0.012) - R); } f = smin(f, smax(smax(r, -y - 1.44, 0.02), y + 0.02, 0.04), 0.09); }
  return f;
}
// lower jaw: premolar, first molar (cut in the middle), second molar
export const TEETH = [{ T: P, x: -0.955, dy: 0.02 }, { T: M, x: 0, dy: 0 }, { T: M, x: 1.13, dy: -0.03 }];
const GAPS = [-0.575, 0.565], X0 = -1.36, X1 = 1.66, YB = -2.05;
const near = x => { let b = null, d = 9; for (const t of TEETH) { const q = Math.abs(x - t.x); if (q < d) { d = q; b = t; } } return b; };
const gumTop = (x, z) => { let h = 0.075; for (const g of GAPS) h += 0.24 * Math.exp(-((x - g) ** 2) / (0.010 + 0.05 * sstep(0.2, 0.7, Math.abs(z + 0.19)))) * (1 - 0.85 * sstep(0.34, 0.80, Math.abs(z + 0.19))); const q = Math.max(0, Math.abs(z + 0.19) - 0.44); return h - 1.1 * q * q - 0.25 * q + 0.012 * noise3(x * 9, 3, z * 9); };
const boneTop = x => { let h = -0.17; for (const g of GAPS) h += 0.12 * Math.exp(-((x - g) ** 2) / 0.012); return h + 0.012 * Math.sin(x * 23); };
const drop = (x, y) => (0.25 * Math.exp(-(Math.max(0, Math.abs(x) - 0.66) ** 2) / 0.008) + 0.03) * sstep(-0.55, 0.05, y);     // how far the gum moves down when it recedes

const mixc = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
// spongy bone: marrow spaces between struts
function bonePx(x, y, edge) { const wx = x + 0.10 * noise3(x * 5, y * 5, 1) + 0.03 * noise3(x * 16, y * 16, 2), wy = y + 0.10 * noise3(x * 5, y * 5, 9) + 0.03 * noise3(x * 16, y * 16, 6); let best = 9, sec = 9; const s = 14, gx = wx * s, gy = wy * s * 0.85, ix = Math.floor(gx), iy = Math.floor(gy);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const cx = ix + i, cy = iy + j, px = cx + noise3(cx * 5.3 + 0.5, cy * 7.1 + 0.5, 4.5), py = cy + noise3(cx * 3.7 + 0.5, cy * 9.3 + 0.5, 8.5), d = Math.hypot(gx - px, gy - py); if (d < best) { sec = best; best = d; } else if (d < sec) sec = d; }
  const wall = sec - best, solid = sstep(0.055, 0.02, edge), th = 0.10 + 0.22 * noise3(x * 6, y * 6, 12), k = Math.max(solid, 1 - sstep(th, th + 0.14, wall)), g = fbm(x * 30, y * 30, 2, 3) - 0.45, rim = sstep(th, th + 0.14, wall) * (1 - sstep(th + 0.14, th + 0.32, wall));
  const marrow = mixc([176, 62, 52], [214, 128, 74], fbm(x * 9, y * 9, 6, 3)), bone = mixc([238, 220, 184], [214, 188, 146], clamp(0.4 + g * 1.4));
  const c = mixc(marrow, bone, k), sh = 1 - 0.30 * rim * (1 - solid); return [c[0] * sh, c[1] * sh, c[2] * sh]; }

function toothPx(x, y) {
  let t = near(x), X = x - t.x, Y = y - t.dy, fo = outer(t.T, X, Y, 0); for (const q of TEETH) if (q !== t) { const f = outer(q.T, x - q.x, y - q.dy, 0); if (f < fo) { t = q; X = x - q.x; Y = y - q.dy; fo = f; } }
  if (fo < 0) { const fp = pulp(t.T, X, Y, 0); if (fp < 0) return null; const e = enamelT(t.T, X, Y), fd = fo + e;
    if (fd > 0 && Y > -0.02) { const r = clamp(-fo / e), n = fbm(x * 26, y * 26, 3, 3) - 0.45, bands = 0.5 + 0.5 * Math.sin((r * 0.9 + Y * 1.6) * 44), rod = 0.5 + 0.5 * Math.sin((X * 0.8 + Y) * 420 + 9 * n), c = mixc([224, 236, 244], [250, 246, 232], r);
      const k = 1 - 0.055 * bands - 0.05 * rod + 0.10 * n - 0.10 * sstep(0.93, 1, r); return [c[0] * k, c[1] * k, c[2] * k]; }
    const cem = Y < 0 ? sstep(0.034, 0.020, -fo) * sstep(0, -0.12, Y) : 0, dep = clamp(fp / Math.max(1e-3, fp - fd)), n = fbm(x * 18, y * 18, 5, 4) - 0.45;
    let c = mixc([222, 158, 96], [240, 208, 146], sstep(0, 0.55, dep)); c = mixc(c, [196, 160, 104], cem); const pre = sstep(0.022, 0.010, fp); c = mixc(c, [246, 196, 176], pre); const k = 1 + 0.16 * n; return [c[0] * k, c[1] * k, c[2] * k]; }
  const bt = boneTop(x); if (y > bt + 0.02 || y < YB) return null;
  if (fo < 0.030) { const s = 0.5 + 0.5 * Math.sin((y * 1.0 + fo * 8) * 260); return [206 - 34 * s, 92 - 24 * s, 96 - 20 * s]; }                          // periodontal ligament
  return bonePx(x, y, Math.min(bt - y, fo - 0.030, y - YB)); }
function gumPx(x, y) { const top = gumTop(x, 0), d = top - y; if (d < 0 || y < boneTop(x) - 0.03 || TEETH.some(t => Math.abs(x - t.x) < (t.T.kind === 'molar' ? 0.40 : 0.16))) return null; const ju = 0.040 + 0.014 * Math.sin(x * 150) + 0.006 * Math.sin(x * 330), n = fbm(x * 24, y * 24, 7, 4) - 0.45;
  let c = d < ju ? mixc([238, 160, 150], [206, 96, 98], sstep(0.2, 1, d / ju)) : mixc([226, 120, 120], [206, 92, 96], clamp(0.5 + 1.6 * n)); if (d > ju - 0.006 && d < ju + 0.002) c = [150, 50, 62]; const k = 1 + 0.2 * n; return [c[0] * k, c[1] * k, c[2] * k]; }

// dentinal tubules: strokes from the pulp to the enamel, following the gradient between both surfaces (gives the natural S-curve)
function tubuleLines(T, step = 0.0075) {
  const out = [], e = 0.004, dep = (x, y) => { const p = pulp(T, x, y, 0), d = dentin(T, x, y, 0); return p / Math.max(1e-4, p - d); };
  const grad = (f, x, y) => { const a = f(x + e, y) - f(x - e, y), b = f(x, y + e) - f(x, y - e), q = Math.hypot(a, b) || 1; return [a / q, b / q]; };
  const scan = (f, y0, y1, seeds) => { for (let y = y0; y < y1; y += step) { let last = 1; for (let x = -0.75; x < 0.75; x += 0.004) { const p = f(x, y); if ((p < 0) !== (last < 0)) seeds.push([x, y]); last = p; } } for (let x = -0.6; x < 0.6; x += step) { let last = f(x, y1); for (let y = y1; y > y0; y -= 0.004) { const p = f(x, y); if ((p < 0) !== (last < 0)) seeds.push([x, y]); last = p; } } };
  const pu = (x, y) => pulp(T, x, y, 0), de = (x, y) => dentin(T, x, y, 0), roots = [], crown = []; scan(pu, -1.32, -0.12, roots); scan(de, -0.12, 0.8, crown);
  const run = (seeds, from, sgn, stop) => { for (let [x, y] of seeds) { const [a, b] = grad(from, x, y); x += sgn * a * 0.012; y += sgn * b * 0.012; const p = [[x, y]]; for (let i = 0; i < 90; i++) { if (stop(x, y)) break; const [a, b] = grad(dep, x, y); x += sgn * a * 0.014; y += sgn * b * 0.014; p.push([x, y]); } if (p.length > 3) out.push(sgn < 0 ? p.reverse() : p); } };
  run(roots, pu, 1, (x, y) => de(x, y) > -0.008); run(crown, de, -1, (x, y) => pu(x, y) < 0.012);
  return out; }

const noiseBump = (() => { let t; return () => { if (!t) { t = canvasTex(512, 512, (g, w, h) => { const im = g.createImageData(w, h); for (let i = 0, q = 0; i < h; i++) for (let j = 0; j < w; j++, q += 4) { const a = j / w * 6.2832, b = i / h * 6.2832, v = 255 * fbm(4 + 3 * Math.cos(a) + 2 * Math.cos(b), 4 + 3 * Math.sin(a), 4 + 3 * Math.sin(b), 5); im.data[q] = im.data[q + 1] = im.data[q + 2] = v; im.data[q + 3] = 255; } g.putImageData(im, 0, 0); }, false); t.wrapS = t.wrapT = THREE.RepeatWrapping; } return t; }; })();
const enamelMat = o => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.09, bumpMap: noiseBump(), bumpScale: 0.35, sheen: 0.3, sheenColor: new THREE.Color(0xfff4e0), ...o });
const enamelCol = (T, y, z, x) => { const n = 0.94 + 0.10 * noise3(x * 6, y * 14, z * 6), c = y < 0.0 ? [0.70, 0.52, 0.30] : mixc([0.86, 0.72, 0.50], [0.93, 0.90, 0.83], sstep(0, 0.35, y)), k = mixc(c, [0.80, 0.86, 0.92], 0.55 * sstep(0.62, 0.84, y)); return [k[0] * n, k[1] * n, k[2] * n]; };
const GEO = new Map(); const memo = (k, f) => { if (!GEO.has(k)) GEO.set(k, f()); return GEO.get(k); };
export function toothWhole(type = 'M', h = 0.016) { const T = TYPES[type]; return new THREE.Mesh(memo('w' + type + h, () => netz((x, y, z) => outer(T, x, y, z), [-0.66, 0.66, -0.5, 0.92, -0.75, 0.42], h, { color: (x, y, z) => enamelCol(T, y, z, x), uvScale: 3 })), enamelMat()); }

const gumMat = o => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, clearcoat: 0.85, clearcoatRoughness: 0.2, bumpMap: noiseBump(), bumpScale: 1.6, sheen: 0.5, sheenColor: new THREE.Color(0xffc8c0), ...o });
function jawGeo(s) { // s = -1: back half (stays), +1: front half (lifts off)
  const f = (x, y, z) => { const zz = z, q = smax(y - gumTop(x, zz), Math.abs(zz + 0.19) - 0.98 - 0.05 * noise3(x * 2, y * 2, 5) - 0.10 * sstep(0, -0.8, y), 0.16); return Math.max(q, x - X1, X0 - x, YB - y); };
  return netz(f, s < 0 ? [X0 - 0.06, X1 + 0.06, YB - 0.06, 0.5, -1.34, 0.024] : [X0 - 0.06, X1 + 0.06, YB - 0.06, 0.5, -0.024, 1.0], 0.025, { clampZ: s < 0 ? 0 : null, uvScale: 2.4, color: (x, y, z, n) => { const side = Math.abs(n[0]) > 0.9 && (x < X0 + 0.03 || x > X1 - 0.03);
    if (side) { const c = y > boneTop(x) ? [214, 104, 106] : bonePx(z * 1.0 + 7, y, Math.min(boneTop(x) - y, 0.7 - Math.abs(z + 0.19))); return [(c[0] / 255) ** 2.2, (c[1] / 255) ** 2.2, (c[2] / 255) ** 2.2]; }
    const v = noise3(x * 5, y * 5, z * 5), r = sstep(0.03, 0.22, gumTop(x, z) - y); const c = mixc([0.86, 0.42, 0.38], [0.66, 0.19, 0.20], 0.65 * r + 0.35 * v); return c; } });
}

export function jawCut({ res = 900, front = true } = {}) {
  const g = group(), back = group(), fr = group(); g.add(back, fr);
  const box_ = [X0, X1, YB, 0.95], cw = X1 - X0, ch = 0.95 - YB, plane = (z, nx = 1, ny = 1) => { const p = new THREE.PlaneGeometry(cw, ch, nx, ny); p.translate((X0 + X1) / 2, (0.95 + YB) / 2, z); return p; };
  const lines = { molar: tubuleLines(M), premolar: tubuleLines(P, 0.011) };
  const stroke = (c, X, Y, s, col, lw, every = 1) => { c.strokeStyle = col; c.lineWidth = lw * s; c.lineCap = 'round'; for (const t of TEETH) lines[t.T.kind].forEach((p, i) => { if (i % every) return; c.beginPath(); p.forEach(([x, y], k) => { const a = X(x + t.x), b = Y(y + t.dy); k ? c.lineTo(a, b) : c.moveTo(a, b); }); c.stroke(); }); };
  const tex = schnitt(box_, res, toothPx, (c, X, Y, s) => { stroke(c, X, Y, s, 'rgba(150,84,38,.42)', 0.0032); stroke(c, X, Y, s, 'rgba(255,238,200,.35)', 0.0014); });
  const capM = new THREE.MeshPhysicalMaterial({ map: tex, bumpMap: tex, bumpScale: 1.2, alphaTest: 0.5, roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.35 }), cap = mesh(plane(0.0015), capM); back.add(cap);
  // gum on the cut face: own layer in front, so that it can move
  const gTex = schnitt([X0, X1, -0.45, 0.5], res, gumPx, (c, X, Y, s) => { const r = rng(4); for (let i = 0; i < 700; i++) { const x = lerp(X0, X1, r()), y = lerp(-0.3, 0.3, r()); if (y > gumTop(x, 0) - 0.07 || y < boneTop(x)) continue; c.strokeStyle = `rgba(255,${190 + r() * 40},${185 + r() * 30},.4)`; c.lineWidth = (0.002 + 0.003 * r()) * s; const a = 1.2 + r() * 1.2; c.beginPath(); c.moveTo(X(x), Y(y)); c.quadraticCurveTo(X(x + 0.03 * Math.cos(a) + 0.01), Y(y + 0.03 * Math.sin(a)), X(x + 0.07 * Math.cos(a)), Y(y + 0.07 * Math.sin(a))); c.stroke(); }
    for (let i = 0; i < 60; i++) { const x = lerp(X0, X1, i / 60 + 0.008), y = gumTop(x, 0) - 0.05, b = boneTop(x); if (y < b + 0.03) continue; c.strokeStyle = i % 2 ? 'rgba(200,20,36,.85)' : 'rgba(60,70,190,.8)'; c.lineWidth = 0.006 * s; c.beginPath(); c.moveTo(X(x - 0.004), Y(b)); c.quadraticCurveTo(X(x - 0.012), Y((y + b) / 2), X(x), Y(y)); c.stroke(); } });
  const gGeo = new THREE.PlaneGeometry(cw, 0.95, 240, 60); gGeo.translate((X0 + X1) / 2, 0.025, 0.0008); const gumCap = mesh(gGeo, new THREE.MeshPhysicalMaterial({ map: gTex, bumpMap: gTex, bumpScale: 1.2, alphaTest: 0.5, roughness: 0.4, clearcoat: 0.6 })); back.add(gumCap);
  const jg = jawGeo(-1), jaw = new THREE.Mesh(jg, gumMat()); back.add(jaw);
  const movers = [gGeo, jg].map(q => ({ q, y0: Float32Array.from({ length: q.attributes.position.count }, (_, i) => q.attributes.position.getY(i)) })); let rec = -1;
  const recede = k => { if (Math.abs(k - rec) < 1e-4) return; rec = k; for (const { q, y0 } of movers) { const p = q.attributes.position; for (let i = 0; i < y0.length; i++) p.setY(i, y0[i] - k * drop(p.getX(i), y0[i])); p.needsUpdate = true; } };
  // teeth behind the cut plane, hollow pulp chamber
  const hB = 0.016; TEETH.forEach((t, i) => { const m = new THREE.Mesh(memo('b' + t.T.kind, () => netz((x, y, z) => outer(t.T, x, y, z), [-0.66, 0.66, -1.5, 0.92, -0.75, hB], hB, { clampZ: 0, color: (x, y, z) => enamelCol(t.T, y, z, x), uvScale: 3 })), enamelMat()); m.position.set(t.x, t.dy, 0); back.add(m); });
  const pulpM = new THREE.MeshPhysicalMaterial({ color: 0xc0383c, roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.2, side: THREE.BackSide, bumpMap: noiseBump(), bumpScale: 2, emissive: 0x7a1418, emissiveIntensity: 0.35 });
  const pulps = TEETH.map(t => { const m = new THREE.Mesh(memo('p' + t.T.kind, () => netz((x, y, z) => pulp(t.T, x, y, z), [-0.45, 0.45, -1.5, 0.45, -0.28, 0.008], 0.008, { clampZ: 0, uvScale: 5 })), pulpM); m.position.set(t.x, t.dy, 0); back.add(m); return m; });
  // odontoblasts: cell row lining the pulp on the cut face
  const row = []; TEETH.forEach(t => { const T = t.T, b = []; for (let y = -1.36; y < 0.45; y += 0.0125) { let last = 1; for (let x = -0.45; x < 0.45; x += 0.004) { const p = pulp(T, x, y, 0); if ((p < 0) !== (last < 0)) b.push([x, y]); last = p; } } for (let x = -0.24; x < 0.24; x += 0.0125) { let last = 1; for (let y = 0.45; y > -0.32; y -= 0.004) { const p = pulp(T, x, y, 0); if ((p < 0) !== (last < 0)) b.push([x, y]); last = p; } }
    for (const [x, y] of b) { const e = 0.004, a = pulp(T, x + e, y, 0) - pulp(T, x - e, y, 0), c = pulp(T, x, y + e, 0) - pulp(T, x, y - e, 0), l = Math.hypot(a, c) || 1; row.push([x + t.x - a / l * 0.012, y + t.dy - c / l * 0.012, Math.atan2(c, a)]); } });
  const odM = wet(0xf0a8b8, { emissive: 0x6a2030, emissiveIntensity: 0.25 }), od = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), odM, row.length), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), ZA = V(0, 0, 1); row.forEach(([x, y, a], i) => { Q.setFromAxisAngle(ZA, a); M4.compose(V(x, y, -0.002), Q, V(0.0135, 0.0052, 0.006)); od.setMatrixAt(i, M4); }); back.add(od);
  // vessels and nerve: main bundle in the jaw canal, branches up the root canals, fan in the chamber
  const artM = wet(0xd01828, { emissive: 0xb01020, emissiveIntensity: 0.35 }), veinM = wet(0x3448c0, { emissive: 0x2030a0, emissiveIntensity: 0.35 }), nerM = wet(0xf4cf3c, { emissive: 0xe0a010, emissiveIntensity: 0.4 }), YN = -1.78, r = rng(11), paths = [];
  const canal = tube([V(X0, YN, -0.02), V(0, YN - 0.03, -0.02), V(X1, YN + 0.02, -0.02)], 0.115, wet(0x7c2a26, { roughness: 0.5 }), 60, 20); canal.scale.z = 0.35; back.add(canal);
  const main = (dy, rad, m, z) => { const p = [...Array(9)].map((_, i) => V(lerp(X0, X1, i / 8), YN + dy + 0.012 * Math.sin(i * 1.9 + dy * 40), z)); const q = tube(p, rad, m, 120, 14); back.add(q); return p; };
  main(0.055, 0.028, artM, 0.018); main(-0.06, 0.032, veinM, 0.018); const nMain = main(-0.002, 0.040, nerM, 0.026);
  for (const t of TEETH) for (const k of t.T.roots) for (const [m, off, rad, z] of [[artM, -0.016, 0.0085, 0.002], [veinM, 0.017, 0.0095, 0.000], [nerM, 0.001, 0.0095, 0.010]]) {
    const pts = []; for (let i = 0; i <= 3; i++) pts.push(V(t.x + rootX(k, 1) * lerp(0.7, 1, i / 3) + off * 1.6, lerp(YN, -1.46 + t.dy, i / 3), i === 0 ? 0.01 : 0.008)); for (let i = 1; i <= 12; i++) { const s = 1 - i / 12 * 0.93, y = -1.42 * s; pts.push(V(t.x + rootX(k, s) + off * lerp(1.7, 0.5, s) + 0.004 * Math.sin(i * 1.7 + off * 99), y + t.dy, z)); }
    const cx = t.x + k[0] * 0.55; pts.push(V(cx + off * 2, 0.0 + t.dy, z)); const top = V(cx + off * 2.4 + 0.01, 0.10 + t.dy, z); pts.push(top); const q = tube(pts, rad, m, 130, 10); back.add(q); if (m === nerM && t.x === 0) paths.push(pts);
    const nB = 11; for (let j = 0; j < nB; j++) { const st = pts[pts.length - 1 - (j % 4)], p = [st.clone()]; let x = st.x - t.x, y = st.y - t.dy, a = 1.57 + (r() - 0.5) * 2.4; for (let i = 0; i < 26; i++) { a += (r() - 0.5) * 0.7; const nx = x + Math.cos(a) * 0.013, ny = y + Math.sin(a) * 0.013; if (pulp(t.T, nx, ny, 0) > -0.018) { a += 1.1 * (r() < 0.5 ? -1 : 1); continue; } x = nx; y = ny; p.push(V(x + t.x, y + t.dy, z + 0.004 * r())); } if (p.length > 4) back.add(tube(p, rad * 0.34, m, 40, 6)); } }
  // enamel / dentin highlight and cold front: additive layers on the cut face
  const T0 = TEETH[1], maskTex = kind => schnitt([-0.7, 0.7, -1.5, 0.95], 420, (x, y) => { const fo = outer(M, x, y, 0); if (fo > 0) return null; const fd = fo + enamelT(M, x, y), fp = pulp(M, x, y, 0), en = fd > 0 && y > -0.02; if (kind === 'enamel') return en ? [255, 255, 255, 255] : null; return !en && fp > 0 ? [255, 255, 255, 255] : null; });
  const lay = (map, color, z, add = false) => { const p = new THREE.PlaneGeometry(1.4, 2.45); p.translate(0, -0.275, z); const m = mesh(p, new THREE.MeshBasicMaterial({ map, color, transparent: true, opacity: 0, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); m.renderOrder = 3; m.userData.noShadow = true; back.add(m); return m; };
  const hE = lay(maskTex('enamel'), new THREE.Color(1.5, 0.52, 0.03), 0.003), hD = lay(maskTex('dentin'), 0xff8a2a, 0.003);
  const tubTex = schnitt([-0.7, 0.7, -1.5, 0.95], 900, () => null, (c, X, Y, s) => { c.lineCap = 'round'; for (const p of lines.molar) { c.beginPath(); p.forEach(([x, y], k) => k ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))); c.strokeStyle = 'rgba(120,230,255,.9)'; c.lineWidth = 0.003 * s; c.stroke(); } }), hT = lay(tubTex, 0x58d8ff, 0.004, true);
  const coldU = { k: { value: 0 }, y0: { value: 0.8 } }, coldM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { map: { value: schnitt([-0.7, 0.7, -1.5, 0.95], 300, (x, y) => outer(M, x, y, 0) < 0 ? [255, 255, 255, 255] : null) }, ...coldU }, vertexShader: 'varying vec2 u_; varying vec3 p_; void main(){ u_ = uv; p_ = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 u_; varying vec3 p_; uniform sampler2D map; uniform float k, y0; void main(){ float a = texture2D(map, u_).a * k; float d = y0 - p_.y; a *= smoothstep(k * 1.5, 0., d); gl_FragColor = vec4(vec3(.10, .42, 1.0) * a * .75, a); }' }), cp = new THREE.PlaneGeometry(1.4, 2.45); cp.translate(0, -0.275, 0.005); const cold = mesh(cp, coldM); cold.renderOrder = 4; cold.userData.noShadow = true; back.add(cold);
  // impulses along the nerve: from the chamber down the root, then left through the jaw canal
  const way = paths.map(p => { const up = p.slice().reverse(), xE = up[up.length - 1].x, out = nMain.filter(q => q.x < xE - 0.05).reverse(); return new THREE.CatmullRomCurve3([...up, ...out]); });
  const pulM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff0a0).multiplyScalar(3.2), transparent: true }), pul = [...Array(22)].map(() => { const m = mesh(new THREE.SphereGeometry(0.019, 12, 10), pulM); m.userData.noShadow = true; back.add(m); return m; });
  // front half (whole block at first), lifts off when the tooth is cut open
  if (front) { fr.add(new THREE.Mesh(jawGeo(1), gumMat())); const hF = 0.02; TEETH.forEach(t => { const m = new THREE.Mesh(memo('f' + t.T.kind, () => netz((x, y, z) => outer(t.T, x, y, z), [-0.66, 0.66, -0.4, 0.92, -hF, 0.44], hF, { color: (x, y, z) => enamelCol(t.T, y, z, x), uvScale: 3 })), enamelMat()); m.position.set(t.x, t.dy, 0); fr.add(m); }); }
  shadowy(g); [hE, hD, hT, cold, ...pul].forEach(m => { m.castShadow = m.receiveShadow = false; });
  const base = { nerve: nerM.emissive.clone(), pulp: pulpM.emissive.clone() }, HOT = new THREE.Color(0xff8a2a);
  return { group: g, front: fr, cap, way, at: { enamel: V(-0.47, 0.42, 0), enamelTop: V(0.27, 0.74, 0), dentin: V(0.33, 0.20, 0), pulp: V(0.02, 0.02, 0.01), nerve: V(-0.7, YN, 0.03), neck: V(-0.42, -0.10, 0), gum: V(-0.57, 0.20, 0), bone: V(0.58, -0.9, 0) }, YN,
    set({ recede: k = 0, open = 1, glow = {}, tubes = 0, cold: c = 0, signal = 0, t = 0 } = {}) {
      recede(k); fr.visible = front && open < 0.999; fr.position.set(open * 1.1, open * 0.25, open * 2.6); fr.rotation.y = open * 0.7;
      hE.material.opacity = Math.min(0.9, 1.15 * (glow.enamel ?? 0)); hD.material.opacity = 0.5 * (glow.dentin ?? 0); hT.material.opacity = tubes; coldU.k.value = c;
      pulpM.emissive.copy(base.pulp).lerp(HOT, 0.8 * (glow.pulp ?? 0)); pulpM.emissiveIntensity = lerp(0.35, 0.8, glow.pulp ?? 0); nerM.emissiveIntensity = 0.4 + 0.9 * Math.max(glow.nerve ?? 0, 0.4 * signal);
      pul.forEach((m, i) => { const w = way[i % way.length], u = (t * 0.55 + Math.floor(i / 2) / 11) % 1; m.position.copy(w.getPointAt(u)); m.position.z += 0.02; m.visible = signal > 0.02; m.scale.setScalar(signal * (0.75 + 0.35 * Math.sin(i * 5.1))); });
    } };
}

// row of whole teeth in the gum, on an arch, for scenes inside the mouth. The middle tooth stands at the origin.
export function gumRow(n = 4) {
  const g = group(), S = []; let x = 0; for (let i = 0; i <= n; i++) { const T = i < 2 ? 'M' : 'P'; const w = i < 2 ? 1.12 : 0.76; if (i > 0) x += (i === 1 ? 1.12 : i === 2 ? 0.95 : 0.74); S.push([T, x]); } const L = [[S[1][0], -1.13], ['M', -2.26]];
  const arch = X => V(X, 0, -0.10 * Math.max(0, X) ** 1.75), all = [...S, ...L], cen = all.map(([, X]) => X);
  const teeth = all.map(([T, X]) => { const m = toothWhole(T), p = arch(X), a = Math.atan2(0.10 * 1.75 * Math.max(0, X) ** 0.75, 1); m.position.copy(p); m.rotation.y = a; g.add(m); return m; });
  const gaps = []; const so = cen.slice().sort((a, b) => a - b); for (let i = 0; i < so.length - 1; i++) gaps.push((so[i] + so[i + 1]) / 2 + (so[i + 1] - so[i] > 1 ? 0 : 0.05));
  const top = (X, z) => { let h = 0.075; const az = Math.abs(z + 0.19); for (const q of gaps) h += 0.21 * Math.exp(-((X - q) ** 2) / (0.011 + 0.06 * sstep(0.2, 0.8, az))) * (1 - 0.88 * sstep(0.34, 0.85, az)); const q = Math.max(0, Math.abs(z + 0.19) - 0.43); return h - 1.0 * q * q - 0.28 * q + 0.014 * noise3(X * 8, 3, z * 8); };
  const f = (X, y, z) => { const zz = z + 0.10 * Math.max(0, X) ** 1.75; const g0 = smax(y - top(X, zz), Math.abs(zz + 0.19) - 1.0 - 0.3 * sstep(0, -0.6, y), 0.25); return smin(g0, y - (-1.0 + 1.5 * sstep(1.2, 3.4, zz) + 0.08 * fbm(X * 1.3, 3, z * 1.3, 3)) , 0.5); };
  const G = netz(f, [-3.6, 5.6, -1.3, 0.75, -3.2, 4.2], 0.05, { uvScale: 2.4, color: (X, y, z) => mixc([0.86, 0.42, 0.38], [0.62, 0.17, 0.19], 0.6 * sstep(0.03, 0.3, top(X, z + 0.10 * Math.max(0, X) ** 1.75) - y) + 0.4 * noise3(X * 4, y * 4, z * 4)) });
  const gm = new THREE.Mesh(G, gumMat()); g.add(gm); shadowy(g); return { group: g, teeth, arch };
}
export { tube, wet, noiseBump, mixc };
