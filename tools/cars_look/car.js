// Red hero car of the series: lofted body and greenhouse. Every texel of the skin is painted from its real 3D position
// (panel gaps, lamps, grille, windows), so lines stay sharp and sit where they belong. Forward = +x, up = y, wheels at x = 1.32 / -1.30.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { V, lerp, clamp, plain, grid, curve, table, mesh, group, box, cyl, shadowy, noise2, tex, canvasTex } from './stage.js';
import { wheel, R } from './wheel.js';

export const AX = [1.32, -1.30], TRACK = 0.785;
const NX = 220, NV = 72, X0 = -2.13, X1 = 2.20;
// ---------------------------------------------------------------- shape
const top = table([[-2.13, 0.90], [-1.95, 0.985], [-1.6, 1.0], [-1.0, 0.985], [0, 0.955], [0.8, 0.945], [1.15, 0.915], [1.6, 0.845], [1.95, 0.755], [2.2, 0.655]]);
const bot = table([[-2.13, 0.33], [-1.9, 0.24], [-1.5, 0.19], [1.5, 0.17], [1.95, 0.18], [2.2, 0.24]]);
const roof = table([[-1.82, 0.985], [-1.5, 1.13], [-1.15, 1.285], [-0.75, 1.385], [-0.3, 1.425], [0.1, 1.415], [0.42, 1.345], [0.8, 1.15], [1.18, 0.925]]);
const SECT = curve([[0, 0], [0.55, 0], [0.86, 0.004], [0.935, 0.035], [0.965, 0.12], [0.975, 0.24], [0.995, 0.42], [1.0, 0.55], [0.992, 0.66], [0.978, 0.715], [0.972, 0.80], [0.945, 0.89], [0.885, 0.95], [0.76, 0.982], [0.45, 1.0], [0, 1.012]], NV);
const GSECT = curve([[1, 0], [0.955, 0.22], [0.895, 0.50], [0.83, 0.76], [0.775, 0.90], [0.69, 0.965], [0.5, 0.99], [0.25, 1.002], [0, 1.006]], 48);
const NOSE = 0.72, TAIL = 0.50;
function halfWidth(x) {
  const f = clamp((x - (X1 - NOSE)) / NOSE), b = clamp(((X0 + TAIL) - x) / TAIL);
  const w = 0.90 * Math.pow(Math.max(0, 1 - Math.pow(f, 2.9)), 1 / 2.3) * Math.pow(Math.max(0, 1 - Math.pow(b, 3.4)), 1 / 2.8);
  return w;
}
// u -> x: dense near the ends, where the surface turns toward the front and the back
const uToX = u => { const c = (1 - Math.cos(u * Math.PI)) / 2; return lerp(X0, X1, lerp(u, c, 0.82)); };
function bodyPoint(u, v) {
  const x = uToX(u), [zf, hf] = SECT[Math.round(v * NV)] ?? SECT.at(-1), yb = bot(x), yt = top(x);
  let hw = halfWidth(x);
  const y = lerp(yb, yt, hf), side = Math.sin(Math.min(1, hf / 0.9) * Math.PI);
  for (const a of AX) hw += 0.028 * side * Math.exp(-Math.pow((x - a) / 0.36, 2));       // flared arches
  hw -= 0.018 * side * Math.exp(-Math.pow((x + 0.1) / 0.6, 2)) * (hf < 0.5 ? 1 : 0.3);    // waist between the wheels
  const lean = clamp((x - 1.5) / 0.7) * (0.10 * Math.pow((y - 0.42) / 0.3, 2)) + clamp((-1.7 - x) / 0.43) * -(0.08 * Math.pow((y - 0.62) / 0.3, 2));
  return [x - lean, y, zf * hw];
}
const GX0 = -1.82, GX1 = 1.18;
function cabinPoint(u, v) {
  const x = lerp(GX0, GX1, u), [zf, hf] = GSECT[Math.round(v * 48)] ?? GSECT.at(-1), yb = top(x) - 0.045, h = Math.max(0.004, roof(x) - yb);
  const gw = 0.835 - 0.10 * Math.pow(clamp((-0.6 - x) / 1.3), 1.6) - 0.05 * Math.pow(clamp((x - 0.2) / 1.0), 2);
  const taper = lerp(1, zf, clamp(h / 0.30));                       // the glass base keeps its full width where the roof line meets the body
  return [x, yb + h * hf, gw * (zf * 0.35 + taper * 0.65) * (zf === 0 ? 0 : 1) * (hf > 0.97 ? zf / Math.max(zf, 0.0001) : 1) * (zf < 0.7 ? zf / 0.7 * lerp(0.7, 1, zf / 0.7) / lerp(0.7, 1, zf / 0.7) : 1)];
}
// ---------------------------------------------------------------- paint: position -> colour, roughness, emission
const band = (d, w) => 1 - clamp((Math.abs(d) - w) / 0.0025);
const rr = (a, b, w, h, r) => { const x = Math.max(Math.abs(a) - w + r, 0), y = Math.max(Math.abs(b) - h + r, 0); return Math.hypot(x, y) - r; };   // signed distance, rounded box
function skin(point, nu, nv, shade) {
  const col = new Uint8ClampedArray(nu * nv * 4), aux = new Uint8ClampedArray(nu * nv * 4), emi = new Uint8ClampedArray(nu * nv * 4);
  const GU = 440, GV = nv > 300 ? 72 : 48, P = [];
  for (let i = 0; i <= GU; i++) { P.push([]); for (let j = 0; j <= GV; j++) P[i].push(point(i / GU, j / GV)); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = (i + 0.5) / nu * GU, b = (j + 0.5) / nv * GV, i0 = Math.min(GU - 1, a | 0), j0 = Math.min(GV - 1, b | 0), f = a - i0, g = b - j0;
    const q = k => (P[i0][j0][k] * (1 - f) + P[i0 + 1][j0][k] * f) * (1 - g) + (P[i0][j0 + 1][k] * (1 - f) + P[i0 + 1][j0 + 1][k] * f) * g;
    const s = shade(q(0), q(1), q(2)), o = (j * nu + i) * 4;
    col.set([s.c[0], s.c[1], s.c[2], 255], o); aux.set([255, s.r * 255, s.m * 255, 255], o); const e = s.e ?? [0, 0, 0]; emi.set([e[0], e[1], e[2], 255], o);
  }
  const T = (d, srgb) => { const t = new THREE.DataTexture(new Uint8Array(d.buffer), nu, nv); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; };
  return { map: T(col, true), aux: T(aux, false), emi: T(emi, true) };
}
const mix3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const BLACK = [16, 17, 19];
function bodyShade(paint) { return (x, y, z) => {
  const az = Math.abs(z); let c = paint, r = 0.34, m = 0.25, e = null, k = 0;
  const line = (d, w = 0.0032) => { k = Math.max(k, band(d, w)); };
  const cowl = 0.95 - 0.16 * z * z, nose = 1.90 - 0.30 * z * z;
  if (y > 0.36 && az > 0.55) { const s = (y - 0.5) * 0.10; for (const dx of [0.86 - s, -0.28]) line(x - dx);                       // doors
    line(x - (-1.10 + 0.34 * Math.pow(clamp((0.78 - y) / 0.42), 1.5))); }
  if (y < 0.40 && x > -1.0 && x < 0.86 && az > 0.5) line(y - 0.335);
  if (y > 0.6 && x > cowl && x < nose && az < 0.90) line(az - lerp(0.755, 0.60, clamp((x - 0.95) / 1.0)));                          // bonnet
  if (az < 0.62 && y > 0.6) line(x - nose);
  if (y > 0.88 && x < -1.62) line(az - 0.60); if (y > 0.93 && az < 0.60) line(x + 1.80);                                               // boot
  if (az > 0.6 && y > 0.3 && y < 0.72) { line(x - (1.86 - 0.1 * (y - 0.3))); line(x + 1.80); }                                          // bumper joints
  if (az > 0.7) line(rr(x + 1.52, y - 0.80, 0.075, 0.065, 0.03), 0.002);                                                               // fuel flap
  if (k > 0) { c = mix3(c, [10, 6, 7], k); r = lerp(r, 0.9, k); }
  for (const a of AX) { const d = Math.hypot(x - a, y - R); if (az > 0.5 && d < 0.413) { c = BLACK; r = 0.75; m = 0; } }           // arch trim
  if (y < 0.275) { c = BLACK; r = 0.7; m = 0; }                                                       // sill
  if (x > 1.72) {
    const bars = Math.abs(((y - 0.44) / 0.026) % 1) < 0.35;
    if (rr(z, y - 0.515, 0.40, 0.062, 0.05) < 0) { c = bars ? [38, 40, 44] : [7, 7, 8]; r = bars ? 0.3 : 0.9; m = bars ? 0.6 : 0; }
    else if (rr(z, y - 0.515, 0.415, 0.077, 0.06) < 0) { c = [205, 208, 212]; r = 0.15; m = 1; }
    if (rr(z, y - 0.305, 0.52, 0.060, 0.04) < 0) { c = Math.abs(((z + y) / 0.028) % 1) < 0.3 ? [34, 36, 39] : [8, 8, 9]; r = 0.7; m = 0; }
    if (rr(az - 0.70, y - 0.335, 0.075, 0.05, 0.03) < 0) { c = BLACK; r = 0.5; m = 0; if (Math.hypot(az - 0.70, y - 0.335) < 0.030) { c = [225, 230, 235]; r = 0.1; m = 0.4; } }
    const hy = 0.628 + 0.10 * (az - 0.62), hl = rr(az - 0.665, y - hy, 0.165, 0.050, 0.035);                                          // headlamps
    if (hl < 0) { const p1 = Math.hypot(az - 0.60, y - hy), p2 = Math.hypot(az - 0.725, y - hy);
      c = [30, 33, 38]; r = 0.06; m = 0.5;
      if (Math.min(p1, p2) < 0.036) { c = [235, 240, 245]; e = [255, 236, 205]; } else if (Math.min(p1, p2) < 0.043) c = [200, 204, 210];
      if (y - hy > 0.034 && hl < -0.005) { c = [240, 244, 250]; e = [235, 242, 255]; } }
    else if (hl < 0.006) { c = [10, 10, 11]; r = 0.5; }
    if (rr(z, y - 0.415, 0.155, 0.040, 0.008) < 0) { c = [238, 238, 234]; r = 0.45; m = 0; if (Math.abs(y - 0.412) < 0.020 && Math.abs(z) < 0.125 && (((z + 0.125) / 0.0357) % 1) > 0.28) c = [28, 42, 88]; }
  }
  if (x < -1.62) {
    const tl = rr(az - 0.665, y - 0.800, 0.195, 0.052, 0.03);
    if (tl < 0 && x < -1.70) { const rib = Math.abs(((az) / 0.022) % 1) < 0.5; c = [96, 6, 10]; r = 0.08; m = 0; e = rib ? [190, 10, 12] : [120, 4, 6]; if (rr(az - 0.55, y - 0.80, 0.05, 0.03, 0.01) < 0) { c = [220, 220, 224]; e = [50, 48, 46]; } }
    else if (tl < 0.006) { c = [10, 10, 11]; r = 0.5; }
    if (rr(z, y - 0.60, 0.16, 0.042, 0.008) < 0) { c = [238, 238, 234]; r = 0.45; m = 0; if (Math.abs(y - 0.597) < 0.021 && Math.abs(z) < 0.125 && (((z + 0.125) / 0.0357) % 1) > 0.28) c = [28, 42, 88]; }
    else if (rr(z, y - 0.60, 0.24, 0.068, 0.03) < 0) { c = mix3(paint, [0, 0, 0], 0.35); }
    if (y < 0.40 && az < 0.72) { c = BLACK; r = 0.7; m = 0; }
  }
  return { c, r, m, e };
}; }
function cabinShade(paint) { return (x, y, z) => {
  const az = Math.abs(z), h = (y - top(x) + 0.045), H = roof(x) - top(x) + 0.045, hf = h / Math.max(H, 0.01);
  const glass = { c: [9, 12, 15], r: 0.04, m: 0 }, body = { c: paint, r: 0.34, m: 0.25 }, blk = { c: [13, 14, 16], r: 0.35, m: 0 };
  const side = hf < 0.79, xs = 0.62 + (0.955 - y) * -0;                                     // side windows up to the roof rail
  if (side) {
    const aP = x - (1.13 - (y - 0.93) * 1.62), cP = x - (-1.52 + (y - 0.95) * 0.95);        // window ends follow the pillars
    if (aP > 0 || cP < 0) return cP < 0 && aP < 0 ? body : body;
    if (h < 0.058 || aP > -0.022 || cP < 0.022 || hf > 0.745) return blk;
    if (Math.abs(x + 0.30) < 0.045 || Math.abs(x + 1.06 + (y - 1) * -0.1) < 0.016) return blk;
    return glass;
  }
  const ws = 0.335 - 0.10 * z * z, rs = -0.98 + 0.10 * z * z;
  if (x > ws) { if (az > lerp(0.60, 0.73, clamp((x - 0.35) / 0.8))) return body; return x < ws + 0.03 || az > lerp(0.565, 0.695, clamp((x - 0.35) / 0.8)) || x > 1.09 ? blk : glass; }
  if (x < rs) { if (az > lerp(0.58, 0.66, clamp((-1 - x) / 0.8))) return body; return x > rs - 0.035 || az > lerp(0.54, 0.62, clamp((-1 - x) / 0.8)) || x < -1.72 ? blk : glass; }
  if (x > -0.28 && x < 0.16 && az < 0.40) return { c: [8, 9, 11], r: 0.05, m: 0 };               // glass sunroof
  return body;
}; }

/* o.paint [r, g, b]; o.snow 0..1 snow lying on bonnet, roof and boot; o.frost 0..1 frosted glass */
export function car(o = {}) {
  const { paint = [186, 14, 24], snow = 0, frost = 0, ...wo } = o, g = group(), body = group(); g.add(body);
  const surf = (point, nu, nv, sk, ex = {}) => {
    const m = new THREE.MeshPhysicalMaterial({ map: sk.map, roughnessMap: sk.aux, metalnessMap: sk.aux, roughness: 1, metalness: 1, emissiveMap: sk.emi, emissive: 0xffffff, emissiveIntensity: 0, clearcoat: 1, clearcoatRoughness: 0.04, ...ex });
    const half = s => { const geo = grid(nu, nv, (a, b) => { const p = point(a, b); return [p[0], p[1], p[2] * s, a, b]; });
      if (s < 0) { const ix = geo.index.array; for (let i = 0; i < ix.length; i += 3) { const q = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = q; } geo.computeVertexNormals(); }
      const n = geo.attributes.normal; for (let i = 0; i <= nu; i++) { const k = i * (nv + 1) + nv; n.setXYZ(k, n.getX(k), n.getY(k), 0); }   // smooth centre line
      return geo; };
    const L = new THREE.Mesh(half(1), m), Rr = new THREE.Mesh(half(-1), m); return { m, L, Rr };
  };
  const b = surf(bodyPoint, NX, NV, skin(bodyPoint, 2048, 512, bodyShade(paint)));
  const c = surf(cabinPoint, 150, 48, skin(cabinPoint, 1536, 256, cabinShade(paint)));
  // open the wheel arches in the shader: exact circles without a boolean
  b.m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 oP;').replace('#include <begin_vertex>', '#include <begin_vertex>\noP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 oP;').replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      if (abs(oP.z) > .52 && min(length(oP.xy - vec2(${AX[0].toFixed(3)}, ${R})), length(oP.xy - vec2(${AX[1].toFixed(3)}, ${R}))) < .385) discard;`);
  };
  if (frost > 0) { c.m.onBeforeCompile = s => {
    s.uniforms.fT = { value: tex('frost', 'c', 1) }; s.uniforms.fK = { value: frost }; c.m.userData.frost = s.uniforms.fK;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 oP;').replace('#include <begin_vertex>', '#include <begin_vertex>\noP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 oP; uniform sampler2D fT; uniform float fK; float fF;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        float dk = 1. - smoothstep(.02, .06, diffuseColor.r); fF = fK * dk * (.25 + .75 * texture2D(fT, vec2(oP.x * 1.1 + oP.z * .4, oP.y * 1.3 + oP.z)).r); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.72, .80, .90), fF);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .7, fF);')
      .replace('#include <clearcoat_pars_fragment>', '#include <clearcoat_pars_fragment>');
  }; }
  body.add(b.L, b.Rr, c.L, c.Rr);
  // underbody, arch liners
  const dark = plain(0x0a0b0d, 0.95); body.add(box(3.6, 0.10, 1.25, dark, 0, 0.27, 0), box(1.5, 0.45, 1.5, dark, 0, 0.5, 0));
  for (const x of AX) {
    for (const z of [0.50, -0.50]) body.add(box(0.90, 0.60, 0.02, dark, x, 0.51, z));      // inner wing: no daylight behind the wheel
    const arch = group(); for (let i = 0; i < 20; i++) { const a = i / 19 * Math.PI; const s = box(0.075, 0.012, 1.70, dark, x + Math.cos(a) * 0.40, R + Math.sin(a) * 0.40, 0); s.rotation.z = a + Math.PI / 2; arch.add(s); } body.add(arch); }
  // mirrors, handles, wipers, antenna
  const red = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(...paint.map(v => v / 255)).convertSRGBToLinear(), roughness: 0.34, metalness: 0.25, clearcoat: 1, clearcoatRoughness: 0.05 }), blk = plain(0x111215, 0.5);
  for (const s of [-1, 1]) {
    const m = group(); m.position.set(0.80, 1.005, s * 0.955); m.rotation.y = s * 0.22; const sh = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), red); sh.scale.set(0.055, 0.062, 0.105);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(1, 32), plain(0x9fb4c8, 0.05, 1)); gl.scale.set(0.088, 0.048, 1); gl.rotation.y = -Math.PI / 2; gl.position.x = -0.040;
    m.add(sh, gl, box(0.05, 0.025, 0.14, blk, 0.0, -0.045, -s * 0.09)); body.add(m);
    for (const x of [-0.13, -0.98]) { const h = mesh(new RoundedBoxGeometry(0.19, 0.026, 0.028, 3, 0.011), red, x, 0.812, s * 0.893); body.add(h); }
  }
  for (const z of [0.05, -0.52]) { const w = box(0.012, 0.012, 0.56, blk, 1.075, 0.982, z + 0.18); w.rotation.y = 0.10; w.rotation.x = 0.02; body.add(w); }
  const fin = mesh(new THREE.SphereGeometry(1, 20, 14), red, -0.98, 1.345, 0); fin.scale.set(0.085, 0.045, 0.018); body.add(fin);
  const plate = canvasTex(512, 132, (q, w, h) => { q.fillStyle = '#eef0ec'; q.fillRect(0, 0, w, h); q.strokeStyle = '#27407e'; q.lineWidth = 6; q.strokeRect(8, 8, w - 16, h - 16); q.fillStyle = '#27407e'; q.font = '900 92px Inter, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('HCW 025', w / 2, h / 2 + 6); });
  for (const [x, y, ry] of [[2.222, 0.415, 1], [-2.150, 0.60, -1]]) { const p = box(0.32, 0.083, 0.006, plain(0xffffff, 0.45, 0, { map: plate }), x, y, 0); p.geometry = new THREE.BoxGeometry(0.32, 0.083, 0.006); p.rotation.y = ry * Math.PI / 2; body.add(p); }
  // snow blanket: the same surfaces, lifted where they face up
  if (snow > 0) {
    const sm = new THREE.MeshStandardMaterial({ color: 0xf3f7fd, normalMap: tex('snow', 'n', 1), roughness: 0.8 }); sm.normalScale.set(0.6, 0.6);
    const lift = (src, xr) => { const K = [], geo = src.geometry.clone(), p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), ny = n.getY(i), ns = noise2(x * 6 + 20, z * 6 + 9) * 0.5 + noise2(x * 17, z * 17 + 40) * 0.3 + noise2(x * 41, z * 41) * 0.2;
        const k = clamp((ny - xr + (ns - 0.5) * 0.22) / 0.10), d = (K[i] = k, -0.03) + (0.03 + snow * (0.022 + 0.045 * ns)) * Math.pow(k, 0.7);
        p.setXYZ(i, x + n.getX(i) * d * 0.4, y + d, z + n.getZ(i) * d * 0.4); uv.setXY(i, x, z); }
      const ix = geo.index.array, keep = []; for (let i = 0; i < ix.length; i += 3) if (K[ix[i]] + K[ix[i + 1]] + K[ix[i + 2]] > 0) keep.push(ix[i], ix[i + 1], ix[i + 2]);
      geo.setIndex(keep); geo.computeVertexNormals(); return new THREE.Mesh(geo, sm); };
    body.add(lift(b.L, 0.80), lift(b.Rr, 0.80), lift(c.L, 0.86), lift(c.Rr, 0.86));
  }
  const wheels = AX.flatMap((x, i) => [1, -1].map(s => { const w = wheel({ ...wo }); const h = group(w.group); if (s < 0) w.group.rotation.y = Math.PI; h.position.set(x, R - 0.004, s * TRACK); h.userData = { front: i === 0, side: s, wheel: w }; g.add(h); return h; }));
  shadowy(g);
  const out = { group: g, body, wheels, skin: b.m, glass: c.m, lights: k => { b.m.emissiveIntensity = k; },
    // roll by distance (m), steering angle (rad)
    roll: (d, steer = 0) => wheels.forEach(h => { h.userData.wheel.spin.rotation.z = -d / R * h.userData.side; if (h.userData.front) h.rotation.y = steer; }) };
  return out;
}
// headlight beams (two spots, dipped)
export function beams(c, k = 30, color = 0xfff0d6) {
  const L = [0.62, -0.62].map(z => { const l = new THREE.SpotLight(color, k, 30, 0.42, 0.8, 1.6); l.position.set(2.2, 0.62, z); l.target.position.set(8, -0.3, z * 1.2); c.body.add(l, l.target); return l; });
  return v => L.forEach(l => { l.intensity = v; });
}
