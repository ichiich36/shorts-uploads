// Surroundings: snowy neighbourhood, country road, trees, garage. Metres, y up.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { V, lerp, clamp, rng, mat, plain, glow, snowOn, grid, group, mesh, box, boxGeo, cyl, floor, noise2, shadowy, canvasTex } from './stage.js';

// ---------------------------------------------------------------- trees
function firGeo(seed, snowy) {     // drooping branches in whorls, one merged mesh; vertex colour: dark inside, snow on top
  const r = rng(seed), pos = [], col = [], idx = [];
  const add = (p, c) => { pos.push(...p); col.push(...c); return pos.length / 3 - 1; };
  const H = 1, layers = 34;
  for (let l = 0; l < layers; l++) {
    const k = l / (layers - 1), y = lerp(0.12, 0.97, Math.pow(k, 0.92)), len = lerp(0.30, 0.025, Math.pow(k, 0.85)), n = Math.round(lerp(22, 7, k));
    for (let i = 0; i < n; i++) {
      const a = (i + r() * 0.7) / n * Math.PI * 2 + l * 1.7, L = len * (0.75 + 0.45 * r()), droop = 0.30 + 0.25 * r(), w = L * 0.25, yb = y + (r() - 0.5) * lerp(0.034, 0.012, k), ca = Math.cos(a), sa = Math.sin(a), S = 9, rows = [];
      for (let s = 0; s <= S; s++) { const q = s / S, d = L * q, yy = yb + 0.02 - droop * L * Math.pow(q, 1.25) + 0.12 * L * q * q, ww = w * Math.sin(Math.min(1, q * 1.15 + 0.12) * Math.PI) * (s % 2 ? 1.25 : 0.55) * (0.8 + 0.4 * r());
        const sn = snowy * clamp(0.35 + q * 0.7 + (r() - 0.5) * 0.7), g = lerp(0.35, 1, q) * (0.8 + 0.4 * r()), top = [lerp(0.045 * g, 0.86, sn), lerp(0.125 * g, 0.91, sn), lerp(0.075 * g, 0.98, sn)], under = [0.030 * g, 0.085 * g, 0.052 * g];
        rows.push([add([ca * d - sa * ww, yy - ww * 0.55, sa * d + ca * ww], under), add([ca * d, yy, sa * d], top), add([ca * d + sa * ww, yy - ww * 0.55, sa * d - ca * ww], under)]); }
      for (let s = 0; s < S; s++) { const [a0, b0, c0] = rows[s], [a1, b1, c1] = rows[s + 1]; idx.push(a0, b0, a1, a1, b0, b1, b0, c0, b1, b1, c0, c1); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  const f = g.toNonIndexed(); f.computeVertexNormals();
  const nn = f.attributes.normal, pp = f.attributes.position;       // blend toward the crown's round normals: soft light instead of paper edges
  for (let i = 0; i < nn.count; i++) { const v = V(pp.getX(i), 0.10, pp.getZ(i)).normalize().multiplyScalar(0.9).add(V(nn.getX(i), Math.abs(nn.getY(i)), nn.getZ(i))).normalize(); nn.setXYZ(i, v.x, v.y, v.z); }
  return f;
}
// list = [[x, z, height], ...]
export function firs(list, { snowy = 1, seed = 3 } = {}) {
  const g = group(), r = rng(seed), m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }), bark = plain(0x3b2a20, 0.95);
  const kinds = [1, 2, 3].map(k => firGeo(seed * 10 + k, snowy)), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  kinds.forEach((geo, k) => { const mine = list.filter((_, i) => i % 3 === k); if (!mine.length) return;
    const a = new THREE.InstancedMesh(geo, m, mine.length), t = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.012, 0.022, 0.3, 7), bark, mine.length);
    mine.forEach(([x, z, h, y = 0], i) => { q.setFromAxisAngle(V(0, 1, 0), r() * 6.28); m4.compose(V(x, y, z), q, V(h, h * (0.95 + 0.15 * r()), h)); a.setMatrixAt(i, m4); m4.compose(V(x, y + 0.13 * h, z), q, V(h, h, h)); t.setMatrixAt(i, m4); });
    a.frustumCulled = t.frustumCulled = false; g.add(a, t); });
  return shadowy(g);
}
const AUTUMN = [0xb3541a, 0xc98a26, 0x8c3216, 0x7d5a22, 0xa8461c, 0x9a7a2c], SPRING = [0x6f9a35, 0x86ad42, 0x5b8a2e, 0x9abb55, 0x4f7a2a, 0x7fa63c];
export function bareTree(h = 6, seed = 1, snowy = 1, season = 'autumn') {
  const r = rng(seed), geos = [], tips = [];
  const branch = (p, d, len, rad, depth) => { const e = p.clone().addScaledVector(d, len), c = new THREE.CylinderGeometry(rad * 0.68, rad, len, depth > 2 ? 9 : 5, 1);
    c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d)); c.translate(...p.clone().add(e).multiplyScalar(0.5).toArray()); geos.push(c);
    if (depth <= 1) tips.push(e.clone(), p.clone().lerp(e, 0.5)); if (depth <= 0) return; const n = depth > 3 ? 3 : 2 + (r() > 0.5);
    for (let i = 0; i < n; i++) { const a = r() * 6.28, s = 0.35 + 0.45 * r(), nd = d.clone().add(V(Math.cos(a) * s, 0.12, Math.sin(a) * s)).normalize(); branch(p.clone().lerp(e, 0.72 + 0.28 * r()), nd, len * (0.62 + 0.2 * r()), rad * 0.62, depth - 1); } };
  branch(V(0, 0, 0), V(0.03, 1, 0.02).normalize(), h * 0.3, h * 0.028, 5);
  const m = snowOn(plain(0x4a3a30, 0.95), 0.9 * snowy, { lo: 0.35, hi: 0.7, scale: 14 }); const g = group(new THREE.Mesh(mergeGeometries(geos), m)); if (!snowy) { const q = leaves(tips.length * 5, i => { const t = tips[Math.floor(i / 5)]; return [t.x + (r() - 0.5) * 0.30, t.y + (r() - 0.5) * 0.26, t.z + (r() - 0.5) * 0.30, (season === 'spring' ? 1.1 : 0.9) + 0.7 * r()]; }, r, true, season === 'spring' ? SPRING : AUTUMN); g.add(q); }
  return shadowy(g);
}
// maple-like leaves: at(i) -> [x, y, z, size]
const LEAF = () => { const s = new THREE.Shape(), P = [[0, -.5], [.07, -.22], [.34, -.30], [.28, -.08], [.50, .06], [.26, .10], [.30, .30], [.10, .22], [0, .52]]; s.moveTo(...P[0]); for (const p of P.slice(1)) s.lineTo(...p); for (const p of P.slice(1, -1).reverse()) s.lineTo(-p[0], p[1]); const g = new THREE.ShapeGeometry(s), a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, 0.22 * a.getX(i) ** 2 * 2 - 0.12 * a.getY(i) ** 2); g.computeVertexNormals(); g.scale(0.075, 0.075, 0.075); return g; };
export function leaves(n, at, r, hang = false, cols = AUTUMN) { const lv = new THREE.InstancedMesh(LEAF(), plain(0xffffff, 0.7, 0, { side: THREE.DoubleSide }), n), m4 = new THREE.Matrix4(), c = cols.map(q => new THREE.Color(q)), k = new THREE.Color();
  for (let i = 0; i < n; i++) { const [x, y, z, q] = at(i); m4.compose(V(x, y, z), new THREE.Quaternion().setFromEuler(hang ? new THREE.Euler(r() * 6, r() * 6, r() * 6) : new THREE.Euler(-Math.PI / 2 + (r() - 0.5) * 0.7, (r() - 0.5) * 0.7, r() * 6)), V(q, q * (0.8 + 0.4 * r()), q)); lv.setMatrixAt(i, m4); lv.setColorAt(i, k.copy(c[Math.floor(r() * 6)]).multiplyScalar(0.7 + 0.6 * r())); } lv.frustumCulled = false; return lv; }
// grass tufts and low bushes, instanced; at(i) -> [x, y, z, size]
export function grass(n, at, r) { const P = []; for (let b = 0; b < 7; b++) { const a = b * 2.4, d = 0.018 * (b % 3), h = 0.07 + 0.05 * ((b * 37) % 10) / 10, lx = Math.cos(a) * 0.035, lz = Math.sin(a) * 0.035, x = Math.cos(a) * d, z = Math.sin(a) * d, w = 0.0045, nx = -Math.sin(a) * w, nz = Math.cos(a) * w; P.push(x - nx, 0, z - nz, x + nx, 0, z + nz, x + lx * 0.4 - nx * 0.8, h * 0.6, z + lz * 0.4 - nz * 0.8, x + nx, 0, z + nz, x + lx * 0.4 + nx * 0.8, h * 0.6, z + lz * 0.4 + nz * 0.8, x + lx * 0.4 - nx * 0.8, h * 0.6, z + lz * 0.4 - nz * 0.8, x + lx * 0.4 - nx * 0.8, h * 0.6, z + lz * 0.4 - nz * 0.8, x + lx * 0.4 + nx * 0.8, h * 0.6, z + lz * 0.4 + nz * 0.8, x + lx, h, z + lz); }
  const g = new THREE.BufferGeometry(), N = P.length / 3; g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([...Array(N)].flatMap(() => [0, 1, 0]), 3)); const I = new THREE.InstancedMesh(g, plain(0xffffff, 0.85, 0, { side: THREE.DoubleSide }), n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), k = new THREE.Color(), c = [0x5c6b2a, 0x74792f, 0x4c5f26, 0x8a8440].map(v => new THREE.Color(v));
  for (let i = 0; i < n; i++) { const [x, y, z, s] = at(i); q.setFromAxisAngle(V(0, 1, 0), r() * 6.28); m4.compose(V(x, y, z), q, V(s * 1.5, s, s * 1.5)); I.setMatrixAt(i, m4); I.setColorAt(i, k.copy(c[Math.floor(r() * 4)]).multiplyScalar(0.75 + 0.5 * r())); } I.frustumCulled = false; I.userData.noShadow = true; I.receiveShadow = true; return I; }
export function bush(rad = 0.5, seed = 1, col = 0x3f5526) { const r = rng(seed), n = Math.round(1500 * rad), s = new THREE.Shape(); s.moveTo(0, -.5); s.quadraticCurveTo(.32, 0, 0, .5); s.quadraticCurveTo(-.32, 0, 0, -.5); const g = new THREE.ShapeGeometry(s, 4); g.scale(0.055, 0.075, 0.055); const I = new THREE.InstancedMesh(g, plain(0xffffff, 0.7, 0, { side: THREE.DoubleSide }), n), m4 = new THREE.Matrix4(), k = new THREE.Color(), c = new THREE.Color(col);
  for (let i = 0; i < n; i++) { const a = r() * 6.28, u = r() * 1.0, q = Math.sqrt(1 - u * u), R = rad * (0.78 + 0.26 * r()) * (1 + 0.14 * Math.sin(a * 3 + seed)), p = V(Math.cos(a) * q * R, u * R * 0.95 + 0.04, Math.sin(a) * q * R); m4.lookAt(p.clone().multiplyScalar(1.4).add(V(r() - 0.5, r() - 0.2, r() - 0.5).multiplyScalar(rad * 1.2)), p, V(0, 1, 0)); m4.setPosition(p); I.setMatrixAt(i, m4); I.setColorAt(i, k.copy(c).multiplyScalar((0.55 + 0.7 * r()) * (0.6 + 0.5 * u))); } I.frustumCulled = false; return shadowy(group(I, mesh(new THREE.SphereGeometry(rad * 0.80, 18, 10, 0, 6.3, 0, 1.6), plain(0x1a2411, 1)))); }
let SH = null; function shingles(col) { SH ??= ['c', 'b'].map(kind => { const t = canvasTex(1024, 1024, (c, W, H) => { const r = rng(77), rows = 14, cols = 7, rh = H / rows, cw = W / cols; c.fillStyle = kind === 'c' ? '#777' : '#000'; c.fillRect(0, 0, W, H); for (let j = 0; j < rows; j++) for (let i = -1; i <= cols; i++) { const q = rng(j * 31 + ((i + cols) % cols) * 7 + 5), v = 0.62 + 0.38 * q(), x = (i + (j % 2) * 0.5) * cw, y = j * rh; if (kind === 'c') { const g = Math.round(v * 235); c.fillStyle = `rgb(${g},${g - 3},${g - 8})`; c.fillRect(x + 2, y, cw - 4, rh); c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(x, y + rh - 9, cw, 9); } else { const gr = c.createLinearGradient(0, y, 0, y + rh); gr.addColorStop(0, '#333'); gr.addColorStop(0.86, '#fff'); gr.addColorStop(0.88, '#000'); c.fillStyle = gr; c.fillRect(x + 3, y, cw - 6, rh); } } if (kind === 'c') for (let i = 0; i < 60000; i++) { c.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.16)'; c.fillRect(r() * W, r() * H, 2, 2); } }, kind === 'c'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.5, 0.5); return t; });
  return new THREE.MeshStandardMaterial({ color: new THREE.Color(col).multiplyScalar(1.5), map: SH[0], bumpMap: SH[1], bumpScale: 3, roughness: 0.92 }); }

// ---------------------------------------------------------------- house
export function house(o = {}) {
  const { w = 9, d = 7, h = 3.1, wall = 0x9fb4c2, roofCol = 0x4a4e57, snow = 1, lit = 1, garage = true, brick = false, seed = 1 } = o, g = group(), rh = d * 0.30;
  const wm = brick ? mat('brick', { rep: 0.75, bump: 1 }) : mat('siding', { rep: 0.9, bump: 1.2, color: wall }), trim = plain(0xf1f1ee, 0.6), sn = mat('snow', { rep: 0.35, bump: 0.8 });
  g.add(box(w, h, d, wm, 0, h / 2, 0), box(w + 0.1, 0.4, d + 0.1, mat('concrete', { rep: 0.8 }), 0, 0.2, 0));
  const gable = new THREE.Shape(); gable.moveTo(-d / 2, 0); gable.lineTo(d / 2, 0); gable.lineTo(0, rh);
  const gg = new THREE.ExtrudeGeometry(gable, { depth: w - 0.02, bevelEnabled: false }); gg.rotateY(Math.PI / 2); gg.translate(-w / 2 + 0.01, h, 0); g.add(new THREE.Mesh(gg, wm));
  const L = Math.hypot(d / 2, rh) + 0.45, a = Math.atan2(rh, d / 2);
  for (const s of [-1, 1]) {
    const roof = group(box(w + 0.7, 0.12, L, shingles(roofCol), 0, 0.06, 0), box(w + 0.74, 0.17, 0.05, trim, 0, 0.03, L / 2));
    if (snow > 0) { const sg = new RoundedBoxGeometry(w + 0.78, 0.26 * snow, L + 0.06, 5, 0.11 * snow), p = sg.attributes.position;
      const slab = new THREE.Mesh(sg, sn); slab.position.set(0, 0.12 + 0.12 * snow, 0.04); roof.add(slab);
      const r = rng(seed + s + 5); for (let i = 0; i < 46; i++) { const l = 0.08 + 0.32 * r() * r(), ic = mesh(new THREE.ConeGeometry(0.016, l, 7), plain(0xdcebf7, 0.12, 0, { transparent: true, opacity: 0.75 }), -w / 2 + r() * w, -0.02 - l / 2 * Math.cos(a), L / 2 + 0.02); ic.rotation.x = Math.PI - s * 0; ic.userData.noShadow = true; roof.add(ic); } }
    roof.rotation.x = s * a; if (s < 0) { roof.rotation.set(0, Math.PI, 0); const hold = group(roof); roof.rotation.order = 'YXZ'; roof.rotation.x = a; g.add(hold); hold.position.set(0, h + rh / 2 - 0.04, -d / 4 - 0.1); }
    else { roof.position.set(0, h + rh / 2 - 0.04, d / 4 + 0.1); g.add(roof); }
  }
  const front = d / 2, winTex = canvasTex(256, 256, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#ffcf86'); gr.addColorStop(1, '#d98a3d'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,240,214,.85)'; c.fillRect(0, 0, 58, H); c.fillRect(W - 58, 0, 58, H); c.fillStyle = 'rgba(120,70,30,.5)'; for (let i = 0; i < 5; i++) { c.fillRect(i * 13, 0, 3, H); c.fillRect(W - i * 13, 0, 3, H); } c.fillStyle = '#6b3f1d'; c.fillRect(100, 150, 56, 106); c.beginPath(); c.arc(128, 140, 30, 0, 7); c.fill(); });
  const dayTex = lit ? null : canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#12161b'; c.fillRect(0, 0, W, H); const gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, 'rgba(150,175,200,.55)'); gr.addColorStop(0.45, 'rgba(120,140,160,.12)'); gr.addColorStop(1, 'rgba(20,24,30,.0)'); for (const [x0, x1] of [[0, 74], [W - 74, W]]) for (let x = x0; x < x1; x += 2) { const v = 150 + 55 * Math.sin(x * 0.42) + 20 * Math.sin(x * 1.1); c.fillStyle = `rgb(${v},${v - 6},${v - 20})`; c.fillRect(x, 0, 2, H); } c.fillStyle = '#8f8a7c'; c.fillRect(0, 0, W, 16); c.fillStyle = '#3c3127'; c.fillRect(104, 176, 60, 80); c.fillStyle = '#6f8f4a'; for (let i = 0; i < 14; i++) { c.beginPath(); c.ellipse(134 + 26 * Math.sin(i * 2.1), 152 + 18 * Math.cos(i * 1.7), 13, 5, i, 0, 7); c.fill(); } c.fillStyle = gr; c.fillRect(0, 0, W, H); });
  const shut = plain([0x2f3d4a, 0x5b2f28, 0x33463a, 0x3a3f47][seed % 4], 0.6), pipe = plain(0xdfe2e3, 0.45, 0.2); { const gt = cyl(0.055, 0.055, w + 0.7, pipe, 0, h + 0.02, d / 2 + 0.47, 14); gt.rotation.z = Math.PI / 2; g.add(gt, cyl(0.035, 0.035, h - 0.3, pipe, w / 2 - 0.12, h / 2 - 0.05, d / 2 + 0.07, 12)); }
  const window_ = (x, y, ww, hh) => { for (const q of [-1, 1]) if (ww > 1.2) { const b = group(box(0.34, hh + 0.12, 0.04, shut)); for (let i = 0; i < 14; i++) { const l = box(0.27, 0.055, 0.015, shut, 0, -hh / 2 + 0.08 + i * (hh - 0.10) / 13, 0.026); l.rotation.x = -0.5; b.add(l); } b.position.set(x + q * (ww / 2 + 0.27), y, front + 0.035); g.add(b); } const k = group(); k.position.set(x, y, front);
    const pane = mesh(new THREE.PlaneGeometry(ww, hh), new THREE.MeshPhysicalMaterial({ color: lit ? 0x332211 : 0xffffff, map: dayTex, roughness: 0.06, clearcoat: 1, emissive: 0xffffff, emissiveMap: winTex, emissiveIntensity: 1.5 * lit }), 0, 0, 0.012); k.add(pane);
    for (const [bw, bh, bx, by] of [[ww + 0.18, 0.09, 0, hh / 2 + 0.03], [ww + 0.26, 0.10, 0, -hh / 2 - 0.04], [0.09, hh + 0.1, -ww / 2 - 0.03, 0], [0.09, hh + 0.1, ww / 2 + 0.03, 0], [0.035, hh, 0, 0], [ww, 0.035, 0, 0]]) k.add(box(bw, bh, 0.07, trim, bx, by, 0.03));
    if (snow > 0) k.add(mesh(new RoundedBoxGeometry(ww + 0.24, 0.07, 0.12, 3, 0.03), sn, 0, -hh / 2 + 0.035, 0.07)); g.add(k); };
  if (garage) {
    window_(-w * 0.30, 1.65, 1.5, 1.25); window_(-w * 0.02, 1.65, 0.9, 1.25);
    const gx = w * 0.28, door = group(); door.position.set(gx, 1.18, front + 0.02); door.add(box(2.7, 2.2, 0.06, plain(0xe6e7e6, 0.55), 0, -0.05, 0));
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) door.add(box(0.54, 0.40, 0.03, plain(0xdadcdc, 0.6), -0.99 + c * 0.66, -0.88 + r * 0.55, 0.03)); door.add(box(2.95, 0.12, 0.12, trim, 0, 1.12, 0.03)); g.add(door);
  } else { window_(-w * 0.30, 1.65, 1.5, 1.25); window_(w * 0.30, 1.65, 1.5, 1.25);
    g.add(box(0.98, 2.12, 0.07, plain(0x7c2020, 0.45), 0, 1.36, front + 0.02), box(1.2, 0.12, 0.12, trim, 0, 2.48, front + 0.04), box(1.8, 0.3, 1.1, mat('concrete'), 0, 0.15, front + 0.55)); }
  g.add(box(0.75, 1.5, 0.75, mat('brick', { rep: 0.75 }), -w * 0.28, h + rh + 0.1, -0.6)); if (snow > 0) g.add(mesh(new RoundedBoxGeometry(0.85, 0.16, 0.85, 3, 0.07), sn, -w * 0.28, h + rh + 0.92, -0.6));
  return shadowy(g);
}
export function fence(x0, x1, z, snow = 1) {
  const g = group(), n = Math.round((x1 - x0) / 0.13), s = new THREE.Shape(); s.moveTo(-0.045, 0); s.lineTo(0.045, 0); s.lineTo(0.045, 0.82); s.lineTo(0, 0.9); s.lineTo(-0.045, 0.82);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.022, bevelEnabled: false }), m = snowOn(plain(0xe9ebec, 0.7), snow), inst = new THREE.InstancedMesh(geo, m, n), caps = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 10, 8), plain(0xf5f8fd, 0.8), n), m4 = new THREE.Matrix4(), r = rng(4);
  for (let i = 0; i < n; i++) { const x = x0 + i * 0.13; inst.setMatrixAt(i, m4.makeTranslation(x, 0.05 + (r() - 0.5) * 0.02, z)); m4.compose(V(x, 0.93, z + 0.01), new THREE.Quaternion(), V(1, 0.6 + 0.6 * r(), 0.7)); caps.setMatrixAt(i, m4); }
  inst.frustumCulled = caps.frustumCulled = false; g.add(inst); if (snow > 0) g.add(caps); for (const y of [0.28, 0.68]) g.add(box(x1 - x0, 0.07, 0.03, m, (x0 + x1) / 2, y, z - 0.02)); return shadowy(g);
}
export function streetLamp(on = 1, snow = 1) {
  const g = group(), m = plain(0x22262b, 0.5, 0.6); g.add(cyl(0.05, 0.08, 4.4, m, 0, 2.2, 0), cyl(0.13, 0.16, 0.3, m, 0, 0.15, 0));
  const arm = box(1.1, 0.06, 0.06, m, 0.5, 4.4, 0); g.add(arm, box(0.42, 0.09, 0.18, m, 1.05, 4.36, 0), mesh(new THREE.PlaneGeometry(0.36, 0.13).rotateX(Math.PI / 2), glow(0xffdca8, 5 * on + 0.1), 1.05, 4.31, 0), ...(snow ? [mesh(new RoundedBoxGeometry(0.44, 0.07, 0.2, 3, 0.03), plain(0xf5f8fd, 0.8), 1.05, 4.43, 0)] : [])); return shadowy(g);
}
export function mailbox(snow = 1) {
  const g = group(box(0.09, 1.05, 0.09, snowOn(mat('wood', { rep: 2 }), snow), 0, 0.52, 0)), m = plain(0x2c4a78, 0.4, 0.3, { clearcoat: 0.6 }), b = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.46, 24, 1, false, -Math.PI / 2, Math.PI), m); b.rotation.z = Math.PI / 2; b.rotation.y = 0; b.position.set(0, 1.2, 0); b.rotation.order = 'YZX';
  g.add(box(0.46, 0.14, 0.22, m, 0, 1.12, 0), b, box(0.02, 0.16, 0.05, plain(0xc02020, 0.5), 0.12, 1.24, 0.125)); if (snow) g.add(mesh(new RoundedBoxGeometry(0.44, 0.06, 0.17, 3, 0.028), plain(0xf5f8fd, 0.8), 0, 1.325, 0)); return shadowy(g);
}
// falling snow; call update(t, centre)
export function snowfall(n = 700, size = [14, 7, 14], px = 0.03, speed = 0.8, color = 0xffffff) {   // at night: color 0xa9bddc, the flakes take no light
  const p = new Float32Array(n * 3), r = rng(9), base = [...Array(n)].map(() => [r(), r(), r(), r()]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.PointsMaterial({ size: px, transparent: true, depthWrite: false, opacity: 0.85, color, map: canvasTex(64, 64, (c) => { const q = c.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.45, 'rgba(255,255,255,.8)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); }) });
  const o = new THREE.Points(g, m); o.frustumCulled = false;
  o.userData.update = (t, c = V(0, 0, 0), wind = 0.25) => { base.forEach(([a, b, d, e], i) => { const w = q => ((q % 1) + 1) % 1; p[i * 3] = c.x + (w(a + (wind * t + 0.25 * Math.sin(t * 1.3 + e * 20)) / size[0] - c.x / size[0]) - 0.5) * size[0]; p[i * 3 + 1] = w(b - speed * (0.7 + 0.6 * e) * t / size[1]) * size[1]; p[i * 3 + 2] = c.z + (w(d + 0.2 * Math.sin(t + e * 30) / size[2] - c.z / size[2]) - 0.5) * size[2]; }); g.attributes.position.needsUpdate = true; };
  return o;
}

// ---------------------------------------------------------------- neighbourhood: road along x, houses at z < 0, camera side z > 0. season 1 = snow, 0 = autumn
// season: 'autumn' (default without snow: coloured leaves) or 'spring' (green trees and lawn, no leaves on the ground)
export function street(o = {}) {
  const { snow = 1, lit = 1 } = o, g = group(), r = rng(21), sm = mat('snow', { rep: 0.4, bump: 1, detile: true });
  const lawn = snow ? sm : mat('snow', { rep: 0.8, bump: 1.2, color: o.season === 'spring' ? 0x5c8a34 : 0x6f7a36, detile: true });
  g.add(floor(-45, 45, -3.6, 4.2, mat(snow ? 'asphalt_frost' : 'asphalt', { rep: 0.45, detile: true, bump: 1 })));
  const bank = (x, z) => 0.13 + snow * (0.20 * Math.exp(-Math.pow((Math.abs(z) - 0.5) / 0.35, 2)) + 0.12 * noise2(x * 0.8, z * 0.8) + 0.05 * noise2(x * 3, z * 3)) + (snow ? 0 : 0.05 * noise2(x * 2, z * 2));
  const drive = x => clamp((Math.abs(x - 2.5) - 1.5) / 0.5);          // cleared driveway at x = 2.5
  g.add(floor(-45, 45, -30, -5.35, lawn, (x, z) => bank(x, z + 5.6) * lerp(0.4, 1, drive(x)) - 0.12 * (1 - drive(x)), 0.3));
  g.add(floor(-45, 45, 4.35, 26, lawn, (x, z) => bank(x, z - 4.6), 0.35));
  const kerb = mat('concrete', { rep: 0.8 }); for (const z of [-3.68, 4.28]) { g.add(box(90, 0.17, 0.16, kerb, 0, 0.06, z)); if (snow) { const b = floor(-45, 45, z - 0.35, z + 0.35, sm, (x, q) => { const e = 1 - Math.pow((q - z) / 0.35, 2); return e * (0.10 + 0.13 * noise2(x * 1.7, z)) + 0.03 * noise2(x * 7, q * 7) * e - 0.01; }, 0.08); g.add(b); } }
  g.add(floor(-45, 45, -5.4, -3.7, snow ? snowOn(mat('concrete', { rep: 0.6 }), 0.85, { lo: 0.7, hi: 1.1, scale: 3 }) : mat('concrete', { rep: 0.6 }))); g.children.at(-1).position.y = 0.13;
  g.add(floor(1, 4, -10, -3.6, snowOn(mat('concrete', { rep: 0.6 }), snow * 0.8, { lo: 0.75, hi: 1.15, scale: 2.5 }))); g.children.at(-1).position.y = 0.145;
  const walls = [0x9fb4c2, 0xd8c8a6, 0xb7c3ae, 0xc9b3a6, 0xdfe3e6];
  [[0, 0], [-13, 1], [13, 2], [-26, 3], [26, 4]].forEach(([x, i]) => { const hs = house({ wall: walls[i], brick: i === 2, garage: i !== 1, snow, lit, w: 9.5, seed: i + 1 }); hs.position.set(x, 0.1, -13.6); g.add(hs); });
  g.add(fence(-11, 0.6, -5.75, snow)); g.add(fence(4.4, 18, -5.75, snow));
  const f = []; for (let i = 0; i < 26; i++) f.push([-40 + i * 3.2 + r() * 2, -21 - r() * 8, 7 + r() * 6]); f.push([-6.8, -8.3, 4.6], [7.9, -8.6, 5.4], [-19.5, -9, 6.5], [19.6, -8.6, 5.2]);
  g.add(firs(f, { snowy: snow }));
  for (const [x, z, h, s] of [[-3.6, -7.4, 6.2, 3], [10.8, -7.2, 6.8, 8]]) { const t = bareTree(h, s, snow, o.season); t.position.set(x, 0.1, z); g.add(t); }
  const l = streetLamp(lit, snow); l.position.set(-8.2, 0.1, -4.1); l.rotation.y = -Math.PI / 2; g.add(l); const mb = mailbox(snow); mb.position.set(0.55, 0.12, -4.35); g.add(mb);
  if (!snow) { const wh = plain(0xcfcdc4, 0.85), tar = plain(0x101113, 0.55), g2 = rng(8); for (let i = -9; i <= 9; i++) g.add(box(2.0, 0.004, 0.10, wh, i * 4.6 + 1.1, 0.002, 0.3)); for (const [x0, z0, m] of [[-6.4, 2.2, 1], [3.1, -2.4, -1], [8.6, 1.6, 1]]) { let x = x0, z = z0; for (let i = 0; i < 22; i++) { const nx = x + 0.16 + 0.10 * g2(), nz = z + m * (g2() - 0.42) * 0.16, l = Math.hypot(nx - x, nz - z), b = box(l + 0.02, 0.003, 0.022 + 0.018 * g2(), tar, (x + nx) / 2, 0.0016, (z + nz) / 2); b.rotation.y = -Math.atan2(nz - z, nx - x); g.add(b); x = nx; z = nz; } }
    const ir = plain(0x3b3c3e, 0.55, 0.75), mh = group(cyl(0.33, 0.33, 0.012, ir, 0, 0.002, 0, 48), mesh(new THREE.TorusGeometry(0.345, 0.016, 8, 60).rotateX(Math.PI / 2), ir, 0, 0.004, 0)); for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) if (Math.hypot(i, j) < 4.3) mh.add(box(0.036, 0.008, 0.036, ir, i * 0.066, 0.010, j * 0.066)); mh.position.set(-3.1, 0, 2.9); g.add(mh); const dr = group(box(0.62, 0.01, 0.34, plain(0x08090a, 0.9))); for (let i = 0; i < 9; i++) dr.add(box(0.035, 0.018, 0.34, ir, -0.27 + i * 0.068, 0.004, 0)); dr.position.set(5.2, 0.003, -3.40); g.add(dr);
    const gr = (a, b) => i => { const x = -16 + 32 * r(), z = a + (b - a) * Math.pow(r(), 1.4); return [x, bank(x, z < 0 ? z + 5.6 : z - 4.6) * (z < 0 ? lerp(0.4, 1, drive(x)) : 1) - (z < 0 ? 0.12 * (1 - drive(x)) : 0) - 0.01, z, 0.7 + 0.9 * r()]; }; const no = f => i => { const q = f(i); if (q[2] < 0 && q[0] > 0.9 && q[0] < 4.1) q[0] += q[0] < 2.5 ? -2.2 : 2.2; return q; }; g.add(grass(11000, no(gr(-5.45, -10)), r), grass(6500, gr(4.45, 9), r));
    [[-4.4, -9.55, 0.55, 3], [-3.3, -9.6, 0.42, 5], [-1.9, -9.55, 0.60, 7], [-0.7, -9.5, 0.40, 9], [-11, -9.6, 0.6, 11], [-15.4, -9.6, 0.5, 13], [10.2, -9.6, 0.6, 15], [12, -9.6, 0.45, 17]].forEach(([x, z, q, sd]) => { const b = bush(q, sd, sd % 4 === 1 ? 0x7a3a1c : 0x3f5526); b.position.set(x, 0.12, z); g.add(b); });
    if (o.season !== 'spring') g.add(leaves(1500, i => { const e = r() < 0.45, z = e ? (r() < 0.5 ? -3.45 + 0.35 * r() * r() * 3 : 4.05 - 0.35 * r() * r() * 3) : -9 + 17 * r(); return [-13 + 26 * r(), z < -3.7 || z > 4.2 ? 0.20 : 0.010 + 0.02 * r(), z, 0.75 + 0.55 * r()]; }, r)); }
  g.traverse(m => { if (m.isMesh) m.receiveShadow = true; }); return g;
}

// ---------------------------------------------------------------- country road through a fir forest, road along x; open = no trees on the camera side (z > 0)
export function forestRoad(o = {}) {
  const { x0 = -60, x1 = 140, open = false } = o, g = group(), r = rng(31), sm = mat('snow', { rep: 0.35, bump: 1.1, detile: true });
  g.add(floor(x0, x1, -4, 4, mat('asphalt_frost', { rep: 0.4, detile: true })));
  const land = (x, z) => { const a = Math.abs(z) - 4; return -0.02 + 0.32 * Math.exp(-Math.pow((a - 0.55) / 0.45, 2)) * (0.6 + 0.8 * noise2(x * 1.3, z * 1.3)) + clamp(a / 14) * 2.2 * noise2(x * 0.09, z * 0.09 + 4) + 0.12 * noise2(x * 0.9, z * 0.9) * clamp(a * 2); };
  g.add(floor(x0, x1, -40, -3.95, sm, land, 0.45), floor(x0, x1, 3.95, 34, sm, land, 0.45));
  const line = plain(0xd9dde2, 0.7), yl = plain(0xc79a2c, 0.7); for (const z of [-3.6, 3.6]) g.add(box(x1 - x0, 0.004, 0.11, line, (x0 + x1) / 2, 0.003, z)); for (const z of [-0.09, 0.09]) g.add(box(x1 - x0, 0.004, 0.09, yl, (x0 + x1) / 2, 0.003, z));
  const f = []; for (let i = 0; i < 420; i++) { const x = lerp(x0, x1, r()), s = r() < 0.62 ? -1 : 1, z = s * (8 + 26 * Math.pow(r(), 1.3)); if (open && z > 0) continue; f.push([x, z, 5 + r() * 7, land(x, z) - 0.1]); } const near = p => Math.abs(p[1]) < 15; g.add(firs(f.filter(near), { snowy: 0.9, seed: 5 })); const far = firs(f.filter(p => !near(p)), { snowy: 0.9, seed: 6 }); far.traverse(m => { m.userData.noShadow = true; m.castShadow = false; }); g.add(far);   // shadows deep in the forest are never seen
  const n = Math.floor((x1 - x0) / 12), pm = plain(0xe9ebee, 0.6), p = new THREE.InstancedMesh(new THREE.BoxGeometry(0.10, 1.1, 0.05), pm, n * 2), refl = new THREE.InstancedMesh(new THREE.BoxGeometry(0.105, 0.14, 0.055), plain(0xd46a1c, 0.3), n * 2), m4 = new THREE.Matrix4();
  for (let i = 0; i < n; i++) for (const s of [0, 1]) { const x = x0 + i * 12, z = s ? 4.9 : -4.9; p.setMatrixAt(i * 2 + s, m4.makeTranslation(x, 0.55, z)); refl.setMatrixAt(i * 2 + s, m4.makeTranslation(x, 0.9, z)); } p.frustumCulled = refl.frustumCulled = false; g.add(p, refl);
  return shadowy(g);
}

// ---------------------------------------------------------------- workshop: back wall at z = -2.2, bench top at y = 0.9
export function workshop(o = {}) {
  const g = group(), steel = plain(0x9aa1a9, 0.48, 0.85), r = rng(5);
  g.add(floor(-5, 5, -2.2, 5, mat('concrete', { rep: 0.45, detile: true, color: 0x8b8f95 })));
  const wm = mat('brick', { rep: 0.62, bump: 1.1, color: 0xcfc6bc }), WX = o.windowX ?? -0.95, WY = 1.85, ww = 1.35, wh = 1.05;       // wall with a window opening
  const wall = (x0, x1, y0, y1) => { const b = box(x1 - x0, y1 - y0, 0.24, wm, (x0 + x1) / 2, (y0 + y1) / 2, -2.32), u = b.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) + x0, u.getY(i) + y0); return b; };
  g.add(wall(-5, WX - ww / 2, 0, 3.4), wall(WX + ww / 2, 5, 0, 3.4), wall(WX - ww / 2, WX + ww / 2, 0, WY - wh / 2), wall(WX - ww / 2, WX + ww / 2, WY + wh / 2, 3.4));
  const fr = plain(0xe8e6e0, 0.55), W = group(); W.position.set(WX, WY, -2.2);
  for (const [a, b, x, y] of [[ww + 0.14, 0.08, 0, wh / 2], [ww + 0.24, 0.07, 0, -wh / 2], [0.08, wh, -ww / 2, 0], [0.08, wh, ww / 2, 0], [0.04, wh, 0, 0], [ww, 0.04, 0, 0.05]]) W.add(box(a, b, 0.1, fr, x, y, 0)); W.add(box(ww + 0.26, 0.05, 0.26, fr, 0, -wh / 2 - 0.05, 0.1));
  const ft = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0, alphaMap: mat('frost').map, roughness: 0.6, emissive: 0x8fb4d8, emissiveIntensity: 0.25 }); ft.alphaMap.colorSpace = THREE.NoColorSpace;
  const pane = mesh(new THREE.PlaneGeometry(ww, wh), ft, 0, 0, -0.03); pane.userData.noShadow = true; W.add(pane); g.add(W);
  // workbench, pegboard with tools, shelf
  const wood = mat('wood', { rep: 1.1, bump: 1 }); g.add(box(3.6, 0.07, 0.85, wood, 0.4, 0.865, -1.72), box(3.6, 0.10, 0.05, wood, 0.4, 0.79, -1.32)); for (const x of [-1.3, 0.4, 2.1]) g.add(box(0.09, 0.83, 0.7, plain(0x3a4048, 0.5, 0.5), x, 0.41, -1.72));
  // drawer cabinets below the bench, rubber mat with a yellow edge: the full-screen picture shows the floor too
  const red = plain(0xa31d1a, 0.35, 0.2, { clearcoat: 0.7 }), dark = plain(0x1b1e23, 0.6, 0.3); for (const [x0, x1] of [[-1.22, 0.32], [0.48, 2.02]]) { g.add(box(x1 - x0, 0.72, 0.5, dark, (x0 + x1) / 2, 0.40, -1.70)); const n = 2, cw = (x1 - x0) / n;
    for (let i = 0; i < n; i++) { let y = 0.74; for (const h of [0.12, 0.12, 0.18, 0.22]) { const x = x0 + (i + 0.5) * cw; g.add(box(cw - 0.02, h - 0.014, 0.03, red, x, y - h / 2, -1.44), box(cw - 0.16, 0.014, 0.02, steel, x, y - 0.035, -1.415)); y -= h; } } }
  const ylw = plain(0xd9a21a, 0.6); g.add(box(3.4, 0.012, 1.5, plain(0x23262b, 0.85), 0.3, 0.006, 0.35), box(3.4, 0.014, 0.07, ylw, 0.3, 0.007, -0.38), box(3.4, 0.014, 0.07, ylw, 0.3, 0.007, 1.08));
  const peg = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#2f5f74'; c.fillRect(0, 0, w, h); c.fillStyle = '#16323f'; for (let x = 10; x < w; x += 20) for (let y = 10; y < h; y += 20) { c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill(); } }); g.add(mesh(new THREE.BoxGeometry(2.1, 1.05, 0.03), new THREE.MeshStandardMaterial({ map: peg, roughness: 0.7 }), 1.15, 1.85, -2.18));
  const wrench = (x, y, l, a = 0) => { const k = group(box(0.022, l, 0.012, steel)); for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.010, 8, 20, 5.0), steel); t.position.y = s * l / 2 + s * 0.018; t.rotation.z = s > 0 ? Math.PI / 2 + 0.6 : -Math.PI / 2 + 0.6; k.add(t); } k.position.set(x, y, -2.14); k.rotation.z = a; return k; };
  for (let i = 0; i < 7; i++) g.add(wrench(0.28 + i * 0.11, 1.98 - i * 0.012, 0.34 - i * 0.027, (r() - 0.5) * 0.06));
  const hd = [0xc22a24, 0xd9a520, 0x2f8f4e, 0xc22a24]; for (let i = 0; i < 4; i++) g.add(cyl(0.017, 0.020, 0.11, plain(hd[i], 0.35, 0, { clearcoat: 0.6 }), 1.25 + i * 0.11, 2.12, -2.13, 14), cyl(0.0045, 0.0045, 0.17, steel, 1.25 + i * 0.11, 1.98, -2.13, 10));
  const ham = group(box(0.13, 0.036, 0.036, steel, 0, 0.17, 0), cyl(0.013, 0.016, 0.33, wood, 0, 0, 0, 14)); ham.position.set(1.85, 1.93, -2.12); ham.rotation.z = 0.05; g.add(ham);
  g.add(box(2.2, 0.035, 0.26, wood, 1.15, 2.55, -2.08)); const cans = [0xb8241f, 0x275f9b, 0xd9a520, 0x4b5058, 0x2f8f4e, 0xe6e4dd, 0xb8241f];
  cans.forEach((c, i) => g.add(i % 3 === 2 ? box(0.2, 0.17, 0.16, plain(c, 0.6), 0.3 + i * 0.28, 2.655, -2.07) : cyl(0.065, 0.065, 0.2, plain(c, 0.35, 0.4), 0.3 + i * 0.28, 2.67, -2.07)));
  // vice, tool box, spare tyres
  const vice = group(box(0.13, 0.09, 0.2, plain(0x23456b, 0.45, 0.3), 0, 0.045, 0), box(0.17, 0.10, 0.06, plain(0x23456b, 0.45, 0.3), 0, 0.13, 0.06), box(0.17, 0.10, 0.05, steel, 0, 0.13, 0.15)); vice.position.set(-0.95, 0.9, -1.62); g.add(vice);
  const tb = group(mesh(new RoundedBoxGeometry(0.5, 0.22, 0.24, 3, 0.015), plain(0xb01f1c, 0.35, 0.2, { clearcoat: 0.7 }), 0, 0.11, 0), box(0.5, 0.008, 0.245, steel, 0, 0.145, 0), box(0.18, 0.02, 0.02, steel, 0, 0.25, 0)); tb.position.set(1.75, 0.9, -1.75); g.add(tb);
  g.userData = { frost: ft, window: V(WX, WY, -2.2) }; return shadowy(g);
}
