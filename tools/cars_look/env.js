// Surroundings: snowy neighbourhood, country road, trees, garage. Metres, y up.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { V, lerp, clamp, rng, mat, plain, glow, snowOn, grid, group, mesh, box, boxGeo, cyl, floor, noise2, shadowy, canvasTex } from './stage.js';

// ---------------------------------------------------------------- trees
function firGeo(seed, snowy) {     // drooping branches in whorls, one merged mesh; vertex colour: dark inside, snow on top
  const r = rng(seed), pos = [], col = [], idx = [];
  const add = (p, c) => { pos.push(...p); col.push(...c); return pos.length / 3 - 1; };
  const H = 1, layers = 22;
  for (let l = 0; l < layers; l++) {
    const k = l / (layers - 1), y = lerp(0.12, 0.97, Math.pow(k, 0.92)), len = lerp(0.30, 0.025, Math.pow(k, 0.85)), n = Math.round(lerp(15, 6, k));
    for (let i = 0; i < n; i++) {
      const a = (i + r() * 0.7) / n * Math.PI * 2 + l * 1.7, L = len * (0.75 + 0.45 * r()), droop = 0.30 + 0.25 * r(), w = L * 0.34, ca = Math.cos(a), sa = Math.sin(a), S = 5, rows = [];
      for (let s = 0; s <= S; s++) { const q = s / S, d = L * q, yy = y + 0.02 - droop * L * Math.pow(q, 1.25) + 0.12 * L * q * q, ww = w * Math.sin(Math.min(1, q * 1.15 + 0.12) * Math.PI) * (0.8 + 0.4 * r());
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
export function bareTree(h = 6, seed = 1, snowy = 1) {
  const r = rng(seed), geos = [];
  const branch = (p, d, len, rad, depth) => { const e = p.clone().addScaledVector(d, len), c = new THREE.CylinderGeometry(rad * 0.68, rad, len, depth > 2 ? 9 : 5, 1);
    c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d)); c.translate(...p.clone().add(e).multiplyScalar(0.5).toArray()); geos.push(c);
    if (depth <= 0) return; const n = depth > 3 ? 3 : 2 + (r() > 0.5);
    for (let i = 0; i < n; i++) { const a = r() * 6.28, s = 0.35 + 0.45 * r(), nd = d.clone().add(V(Math.cos(a) * s, 0.12, Math.sin(a) * s)).normalize(); branch(p.clone().lerp(e, 0.72 + 0.28 * r()), nd, len * (0.62 + 0.2 * r()), rad * 0.62, depth - 1); } };
  branch(V(0, 0, 0), V(0.03, 1, 0.02).normalize(), h * 0.3, h * 0.028, 5);
  const m = snowOn(plain(0x4a3a30, 0.95), 0.9 * snowy, { lo: 0.35, hi: 0.7, scale: 14 }); return shadowy(group(new THREE.Mesh(mergeGeometries(geos), m)));
}

// ---------------------------------------------------------------- house
export function house(o = {}) {
  const { w = 9, d = 7, h = 3.1, wall = 0x9fb4c2, roofCol = 0x4a4e57, snow = 1, lit = 1, garage = true, brick = false, seed = 1 } = o, g = group(), rh = d * 0.30;
  const wm = brick ? mat('brick', { rep: 0.75, bump: 1 }) : mat('siding', { rep: 0.9, bump: 1.2, color: wall }), trim = plain(0xf1f1ee, 0.6), sn = mat('snow', { rep: 0.35, bump: 0.8 });
  g.add(box(w, h, d, wm, 0, h / 2, 0), box(w + 0.1, 0.4, d + 0.1, mat('concrete', { rep: 0.8 }), 0, 0.2, 0));
  const gable = new THREE.Shape(); gable.moveTo(-d / 2, 0); gable.lineTo(d / 2, 0); gable.lineTo(0, rh);
  const gg = new THREE.ExtrudeGeometry(gable, { depth: w - 0.02, bevelEnabled: false }); gg.rotateY(Math.PI / 2); gg.translate(-w / 2 + 0.01, h, 0); g.add(new THREE.Mesh(gg, wm));
  const L = Math.hypot(d / 2, rh) + 0.45, a = Math.atan2(rh, d / 2);
  for (const s of [-1, 1]) {
    const roof = group(box(w + 0.7, 0.12, L, plain(roofCol, 0.9), 0, 0.06, 0), box(w + 0.74, 0.17, 0.05, trim, 0, 0.03, L / 2));
    if (snow > 0) { const sg = new RoundedBoxGeometry(w + 0.78, 0.26 * snow, L + 0.06, 5, 0.11 * snow), p = sg.attributes.position;
      const slab = new THREE.Mesh(sg, sn); slab.position.set(0, 0.12 + 0.12 * snow, 0.04); roof.add(slab);
      const r = rng(seed + s + 5); for (let i = 0; i < 46; i++) { const l = 0.08 + 0.32 * r() * r(), ic = mesh(new THREE.ConeGeometry(0.016, l, 7), plain(0xdcebf7, 0.12, 0, { transparent: true, opacity: 0.75 }), -w / 2 + r() * w, -0.02 - l / 2 * Math.cos(a), L / 2 + 0.02); ic.rotation.x = Math.PI - s * 0; ic.userData.noShadow = true; roof.add(ic); } }
    roof.rotation.x = s * a; if (s < 0) { roof.rotation.set(0, Math.PI, 0); const hold = group(roof); roof.rotation.order = 'YXZ'; roof.rotation.x = a; g.add(hold); hold.position.set(0, h + rh / 2 - 0.04, -d / 4 - 0.1); }
    else { roof.position.set(0, h + rh / 2 - 0.04, d / 4 + 0.1); g.add(roof); }
  }
  const front = d / 2, winTex = canvasTex(256, 256, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#ffcf86'); gr.addColorStop(1, '#d98a3d'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,240,214,.85)'; c.fillRect(0, 0, 58, H); c.fillRect(W - 58, 0, 58, H); c.fillStyle = 'rgba(120,70,30,.5)'; for (let i = 0; i < 5; i++) { c.fillRect(i * 13, 0, 3, H); c.fillRect(W - i * 13, 0, 3, H); } c.fillStyle = '#6b3f1d'; c.fillRect(100, 150, 56, 106); c.beginPath(); c.arc(128, 140, 30, 0, 7); c.fill(); });
  const window_ = (x, y, ww, hh) => { const k = group(); k.position.set(x, y, front);
    const pane = mesh(new THREE.PlaneGeometry(ww, hh), new THREE.MeshPhysicalMaterial({ color: lit ? 0x332211 : 0x1a222b, roughness: 0.06, clearcoat: 1, emissive: 0xffffff, emissiveMap: winTex, emissiveIntensity: 1.5 * lit }), 0, 0, 0.012); k.add(pane);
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
export function snowfall(n = 700, size = [14, 7, 14], px = 0.03, speed = 0.8) {
  const p = new Float32Array(n * 3), r = rng(9), base = [...Array(n)].map(() => [r(), r(), r(), r()]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.PointsMaterial({ size: px, transparent: true, depthWrite: false, opacity: 0.85, color: 0xffffff, map: canvasTex(64, 64, (c) => { const q = c.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.45, 'rgba(255,255,255,.8)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); }) });
  const o = new THREE.Points(g, m); o.frustumCulled = false;
  o.userData.update = (t, c = V(0, 0, 0), wind = 0.25) => { base.forEach(([a, b, d, e], i) => { const w = q => ((q % 1) + 1) % 1; p[i * 3] = c.x + (w(a + (wind * t + 0.25 * Math.sin(t * 1.3 + e * 20)) / size[0] - c.x / size[0]) - 0.5) * size[0]; p[i * 3 + 1] = w(b - speed * (0.7 + 0.6 * e) * t / size[1]) * size[1]; p[i * 3 + 2] = c.z + (w(d + 0.2 * Math.sin(t + e * 30) / size[2] - c.z / size[2]) - 0.5) * size[2]; }); g.attributes.position.needsUpdate = true; };
  return o;
}

// ---------------------------------------------------------------- neighbourhood: road along x, houses at z < 0, camera side z > 0. season 1 = snow, 0 = autumn
export function street(o = {}) {
  const { snow = 1, lit = 1 } = o, g = group(), r = rng(21), sm = mat('snow', { rep: 0.4, bump: 1, detile: true });
  const lawn = snow ? sm : mat('snow', { rep: 0.8, bump: 1.2, color: 0x6f7a36, detile: true });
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
  for (const [x, z, h, s] of [[-3.6, -7.4, 6.2, 3], [10.8, -7.2, 6.8, 8]]) { const t = bareTree(h, s, snow); t.position.set(x, 0.1, z); g.add(t); }
  const l = streetLamp(lit, snow); l.position.set(-8.2, 0.1, -4.1); l.rotation.y = -Math.PI / 2; g.add(l); const mb = mailbox(snow); mb.position.set(0.55, 0.12, -4.35); g.add(mb);
  if (!snow) { const n = 900, lv = new THREE.InstancedMesh(new THREE.CircleGeometry(0.045, 5), plain(0xffffff, 0.8, 0, { side: THREE.DoubleSide }), n), m4 = new THREE.Matrix4(), c = [0xc8641e, 0xd99a2b, 0x9c3a18, 0x8a6a24].map(q => new THREE.Color(q));
    for (let i = 0; i < n; i++) { m4.compose(V(-9 + 18 * r(), 0.012 + 0.02 * r() , -3.5 + 7.4 * r()), new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2 + (r() - 0.5) * 0.5, (r() - 0.5) * 0.5, r() * 6)), V(1, 0.7 + 0.5 * r(), 1)); lv.setMatrixAt(i, m4); lv.setColorAt(i, c[i % 4]); } lv.receiveShadow = lv.castShadow = true; lv.frustumCulled = false; g.add(lv); }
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
