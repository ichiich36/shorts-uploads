// Surface nets: turns a signed distance function f(x, y, z) (negative = inside) into a smooth mesh. Basis for organs in style L.
//   netz(f, [x0, x1, y0, y1, z0, z1], step, { color: (x, y, z, n) => [r, g, b], clampZ: 0 }) -> BufferGeometry (position, normal, uv = xy, color)
//   cut an organ open: give a box that ends one step in front of the cut plane and clampZ = the plane; paint the cut face with schnitt().
import * as THREE from 'three';
export const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
export const smax = (a, b, k) => -smin(-a, -b, k);
export const sstep = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const hh = (i, j, k) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1274126177); n = Math.imul(n ^ (n >>> 13), 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export function noise3(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let f = x - i, g = y - j, h = z - k; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); h = h * h * (3 - 2 * h);
  const l = (a, b, u) => a + (b - a) * u;
  return l(l(l(hh(i, j, k), hh(i + 1, j, k), f), l(hh(i, j + 1, k), hh(i + 1, j + 1, k), f), g), l(l(hh(i, j, k + 1), hh(i + 1, j, k + 1), f), l(hh(i, j + 1, k + 1), hh(i + 1, j + 1, k + 1), f), g), h);
}
export const fbm = (x, y, z, o = 4) => { let s = 0, a = 0.5; for (let i = 0; i < o; i++) { s += a * noise3(x, y, z); x = x * 2.03 + 11.3; y = y * 2.03 + 5.7; z = z * 2.03 + 3.1; a *= 0.5; } return s; };

export function netz(f, [x0, x1, y0, y1, z0, z1], h, { color = null, clampZ = null, uvScale = 1 } = {}) {
  const nx = Math.ceil((x1 - x0) / h) + 1, ny = Math.ceil((y1 - y0) / h) + 1, nz = Math.ceil((z1 - z0) / h) + 1, sx = ny * nz, sy = nz;
  const val = new Float32Array(nx * ny * nz); for (let i = 0, q = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) val[q++] = f(x0 + i * h, y0 + j * h, z0 + k * h);
  const id = new Int32Array(nx * ny * nz).fill(-1), pos = [], idx = [], C = [0, 1, 2, 3, 4, 5, 6, 7].map(c => (c & 1) * sx + ((c >> 1) & 1) * sy + (c >> 2));
  for (let i = 0; i < nx - 1; i++) for (let j = 0; j < ny - 1; j++) for (let k = 0; k < nz - 1; k++) { const q = i * sx + j * sy + k; let m = 0; for (let c = 0; c < 8; c++) if (val[q + C[c]] < 0) m |= 1 << c;
    if (m === 0 || m === 255) continue; let X = 0, Y = 0, Z = 0, n = 0;
    for (let a = 0; a < 8; a++) for (let b = 1; b < 8; b <<= 1) { if (a & b) continue; const e = a | b; if (((m >> a) & 1) === ((m >> e) & 1)) continue; const va = val[q + C[a]], u = va / (va - val[q + C[e]]);
      X += (a & 1) + (b === 1 ? u : 0); Y += ((a >> 1) & 1) + (b === 2 ? u : 0); Z += (a >> 2) + (b === 4 ? u : 0); n++; }
    id[q] = pos.length / 3; pos.push(x0 + (i + X / n) * h, y0 + (j + Y / n) * h, z0 + (k + Z / n) * h); }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); };
  for (let i = 1; i < nx - 1; i++) for (let j = 1; j < ny - 1; j++) for (let k = 1; k < nz - 1; k++) { const q = i * sx + j * sy + k, s = val[q] < 0;
    if (s !== val[q + sx] < 0) quad(id[q - sy - 1], id[q - 1], id[q - sy], id[q], !s);
    if (s !== val[q + sy] < 0) quad(id[q - sx - 1], id[q - sx], id[q - 1], id[q], !s);
    if (s !== val[q + 1] < 0) quad(id[q - sx - sy], id[q - sy], id[q - sx], id[q], !s); }
  const N = pos.length / 3, nor = new Float32Array(N * 3), uv = new Float32Array(N * 2), col = color ? new Float32Array(N * 3) : null, e = h * 0.6;
  for (let v = 0; v < N; v++) { const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2]; let a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e); const l = Math.hypot(a, b, c) || 1; a /= l; b /= l; c /= l;
    nor[v * 3] = a; nor[v * 3 + 1] = b; nor[v * 3 + 2] = c; uv[v * 2] = (x + (Math.abs(a) > 0.7 ? z : 0)) * uvScale; uv[v * 2 + 1] = (y + (Math.abs(b) > 0.7 ? z : 0)) * uvScale;
    if (col) col.set(color(x, y, z, [a, b, c]), v * 3); if (clampZ !== null && z > clampZ) pos[v * 3 + 2] = clampZ; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); if (col) g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx); return g;
}
// paints a cut face: px(x, y) -> [r, g, b, a] (0..255) for every pixel of the box [x0, x1, y0, y1], then draw(ctx, X, Y, scale) for strokes on top
export function schnitt([x0, x1, y0, y1], res, px, draw = null) {
  const W = Math.round((x1 - x0) * res), H = Math.round((y1 - y0) * res), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data;
  for (let j = 0, q = 0; j < H; j++) for (let i = 0; i < W; i++, q += 4) { const p = px(x0 + (i + 0.5) / res, y1 - (j + 0.5) / res); if (p) { d[q] = p[0]; d[q + 1] = p[1]; d[q + 2] = p[2]; d[q + 3] = p[3] ?? 255; } }
  g.putImageData(im, 0, 0); if (draw) draw(g, x => (x - x0) * res, y => (y1 - y) * res, res);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.generateMipmaps = true; return t;
}
