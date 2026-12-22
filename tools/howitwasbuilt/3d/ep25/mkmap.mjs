// Zuschnitt der Natural-Earth-Küsten für map.js: node mkmap.mjs <land-10m.json> <out.json> lonMin lonMax latMin latMax
// Ringe werden per Sutherland-Hodgman auf das Rechteck geschnitten (Rechteck größer als der weiteste Kartenausschnitt wählen,
// sonst sieht man die Schnittkanten). Riesige ungeschnittene Ringe erzeugen im Software-Renderer Dreiecks-Artefakte.
import fs from 'fs'; import { feature } from 'topojson-client';
const [,, src, out, x0, x1, y0, y1] = process.argv; const B = [+x0, +x1, +y0, +y1]; const mid = (B[0] + B[1]) / 2;
const topo = JSON.parse(fs.readFileSync(src)); const f = feature(topo, topo.objects.land);
function clip(poly, inside, cut) { const o = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; const ia = inside(a), ib = inside(b);
  if (ia) o.push(a); if (ia !== ib) o.push(cut(a, b)); } return o; }
const lerpAt = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
function clipRect(r) { let p = r;
  p = clip(p, q => q[0] >= B[0], (a, b) => lerpAt(a, b, (B[0] - a[0]) / (b[0] - a[0]))); if (!p.length) return p;
  p = clip(p, q => q[0] <= B[1], (a, b) => lerpAt(a, b, (B[1] - a[0]) / (b[0] - a[0]))); if (!p.length) return p;
  p = clip(p, q => q[1] >= B[2], (a, b) => lerpAt(a, b, (B[2] - a[1]) / (b[1] - a[1]))); if (!p.length) return p;
  p = clip(p, q => q[1] <= B[3], (a, b) => lerpAt(a, b, (B[3] - a[1]) / (b[1] - a[1]))); return p; }
const rings = []; const add = poly => poly.forEach(r0 => { const r = []; let off = 0; r0.forEach(([x, y], i) => { if (i) { const px = r0[i - 1][0]; if (x - px > 180) off -= 360; else if (px - x > 180) off += 360; } r.push([x + off, y]); });
  if (Math.abs(off) > 0) return; // umläuft den Pol (Antarktis): weglassen
  let mx = 0; r.forEach(q => mx += q[0]); mx /= r.length; const sh = mx < mid - 180 ? 360 : mx > mid + 180 ? -360 : 0; if (sh) r.forEach(q => q[0] += sh);
  const c = clipRect(r); const s = []; for (const p of c) { const q = s[s.length - 1]; if (!q || Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) > 0.004) s.push([+p[0].toFixed(3), +p[1].toFixed(3)]); } if (s.length > 3) rings.push(s); });
for (const g of f.features) { const gm = g.geometry; if (gm.type === 'Polygon') add(gm.coordinates); else gm.coordinates.forEach(add); }
fs.writeFileSync(out, JSON.stringify(rings)); console.log(rings.length, rings.reduce((a, r) => a + r.length, 0), fs.statSync(out).size);
