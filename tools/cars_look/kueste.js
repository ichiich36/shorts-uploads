// Ocean boulevard in the evening sun: road along x, promenade with palms, beach, sea and a skyline across the bay at z < 0, camera side z > 0. Own design, no real place.
//   coastLight(S, s); s.add(coast());      render(): exposure 1.05, bloom 0.3
import * as THREE from 'three';
import { V, lerp, clamp, rng, mat, plain, glow, mesh, group, box, cyl, floor, noise2, canvasTex, shadowy, sunLight } from './stage.js';

export function coastLight(S, s, { dir = V(0.72, 0.24, 0.62), size = 8 } = {}) {
  S.sky(s, { dir, top: 0x46609c, horizon: 0xffb48c, sun: 0xffb072, sunPow: 5, clouds: 0.75, ground: 0x6b5a55, env: 1 }); s.fog = new THREE.Fog(0xeab09c, 120, 1100);
  sunLight(s, dir, 0xffc48c, 5.0, size, V(0, 0, 0), 4096); s.add(new THREE.HemisphereLight(0xc9b6d8, 0x7a5c4c, 0.55));
}

// one palm: ringed trunk with a slight bend, crown of feather leaves, dry skirt below it
export function palm(h = 7, seed = 1) {
  const r = rng(seed), g = group(), bend = (r() - 0.5) * 1.2, turn = r() * 6.28, at = u => V(Math.cos(turn) * bend * u * u, h * u, Math.sin(turn) * bend * u * u);
  g.add(new THREE.Mesh(((n, m) => { const P = [], I = []; for (let i = 0; i <= n; i++) { const u = i / n, c = at(u), rad = lerp(0.17, 0.10, u) * (1 + 0.55 * Math.exp(-u * 22)) + 0.010 * ((i % 3) / 2); for (let j = 0; j < m; j++) { const a = j / m * 6.2832; P.push(c.x + Math.cos(a) * rad, c.y, c.z + Math.sin(a) * rad); if (i < n) { const k = i * m + j, q = i * m + (j + 1) % m; I.push(k, k + m, q, q, k + m, q + m); } } } const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); b.setIndex(I); b.computeVertexNormals(); return b; })(140, 16), plain(0x8b7763, 0.9)));
  const P = [], C = [], top = at(1), leaf = (dry, a, el, L) => { const n = 34, dirH = V(Math.cos(a), 0, Math.sin(a)), side = V(-Math.sin(a), 0, Math.cos(a)); let p = top.clone(), e = el;
    for (let i = 0; i < n; i++) { const u = i / n, step = L / n, q = p.clone().addScaledVector(dirH, Math.cos(e) * step); q.y += Math.sin(e) * step; const up = V(-dirH.x * Math.sin(e), Math.cos(e), -dirH.z * Math.sin(e));
      const len = L * 0.27 * Math.pow(Math.sin(Math.PI * clamp(0.08 + u * 0.90)), 0.6), wd = 0.021 + 0.008 * r();
      for (const s of [-1, 1]) { const t = p.clone().addScaledVector(side, s * len * 0.80).addScaledVector(dirH, len * 0.50).addScaledVector(up, len * 0.12 - len * (0.38 + 0.25 * r())), k = (dry ? [0.30, 0.20, 0.10] : [0.13, 0.22, 0.07]).map(v => v * (0.75 + 0.5 * r())), w = dirH.clone().multiplyScalar(wd), mid = p.clone().lerp(t, 0.5).addScaledVector(up, len * 0.09);
        for (const [x, y, z] of [[p.clone().sub(w), p.clone().add(w), mid.clone().add(w)], [p.clone().sub(w), mid.clone().add(w), mid.clone().sub(w)], [mid.clone().sub(w), mid.clone().add(w), t]]) for (const v of [x, y, z]) { P.push(v.x, v.y, v.z); C.push(...k); } }
      const ww = side.clone().multiplyScalar(0.016 * (1 - u)); for (const v of [p.clone().sub(ww), p.clone().add(ww), q.clone().add(ww), p.clone().sub(ww), q.clone().add(ww), q.clone().sub(ww)]) { P.push(v.x, v.y + 0.004, v.z); C.push(0.34, 0.33, 0.14); }
      p = q; e -= (dry ? 0.085 : 0.052 + 0.02 * u); } };
  for (let i = 0; i < 24; i++) leaf(false, i * 2.39996 + r() * 0.3, lerp(1.25, 0.05, i / 23), h * 0.05 + 2.0 + 0.4 * r()); for (let i = 0; i < 9; i++) leaf(true, i * 2.4 + 1, -0.45 - 0.4 * r(), 1.25 + 0.3 * r());
  const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); b.computeVertexNormals(); g.add(new THREE.Mesh(b, plain(0xffffff, 0.55, 0, { vertexColors: true, side: THREE.DoubleSide })));
  for (let i = 0; i < 5; i++) { const a = i * 1.3; g.add(mesh(new THREE.SphereGeometry(0.10, 14, 10), plain(0x6d6a2c, 0.6), top.x + Math.cos(a) * 0.17, top.y - 0.16, top.z + Math.sin(a) * 0.17)); }
  return shadowy(g);
}

function hut() {      // lifeguard hut on stilts
  const g = group(), c = [0xf2c14e, 0xe8615a, 0x4fb3bf].map(q => plain(q, 0.6)), wood = plain(0xd9cbb2, 0.8); g.add(box(3.0, 0.12, 2.6, wood, 0, 1.3, 0), box(2.0, 1.5, 1.6, c[2], 0, 2.1, -0.1), box(2.7, 0.10, 2.3, c[1], 0, 2.95, 0), box(1.3, 0.55, 0.05, plain(0x1a2a34, 0.1), 0, 2.25, 0.72));
  for (let i = 0; i < 8; i++) g.add(box(0.12, 1.5, 0.02, c[0], -0.91 + i * 0.26, 2.1, 0.71 - (Math.abs(i - 3.5) < 2.6 ? 0.03 : 0))); for (const x of [-1.35, 1.35]) for (const z of [-1.1, 1.1]) g.add(cyl(0.07, 0.07, 1.4, wood, x, 0.6, z), box(0.05, 0.75, 0.05, wood, x, 1.7, z)); g.add(box(2.7, 0.05, 0.05, wood, 0, 2.05, 1.1)); const ramp = box(0.9, 0.06, 2.6, wood, 0.7, 0.66, 2.4); ramp.rotation.x = 0.50; g.add(ramp); return g;
}
const windows = seed => canvasTex(256, 512, (q, w, h) => { const r = rng(seed); q.fillStyle = ['#8a7f92', '#9b858a', '#79809a'][seed % 3]; q.fillRect(0, 0, w, h); for (let y = 8; y < h; y += 14) for (let x = 6; x < w; x += 12) { q.fillStyle = r() < 0.10 ? `rgb(255,${196 + 40 * r() | 0},${120 + 60 * r() | 0})` : `rgba(74,74,106,${0.35 + 0.35 * r()})`; q.fillRect(x, y, 8, 9); } });

export function coast() {
  const g = group(), r = rng(5), con = mat('concrete', { rep: 0.55, detile: true, color: 0xe6d3c4 }), white = plain(0xe9e4d8, 0.7), yel = plain(0xe0a92e, 0.65);
  g.add(floor(-70, 70, -3.4, 9, mat('asphalt', { rep: 0.45, detile: true, bump: 0.55 })));
  for (const z of [3.05, 3.25]) g.add(box(140, 0.004, 0.10, yel, 0, 0.002, z)); g.add(box(140, 0.004, 0.10, white, 0, 0.002, -2.35)); for (let x = -66; x < 70; x += 6.2) g.add(box(0.10, 0.004, 1.05, white, x + 0.4, 0.002, -2.88));      // parking marks along the kerb
  const tar = plain(0x141416, 0.45); for (const [x0, z0] of [[-7, 1.9], [4.4, 1.4], [9, 2.4]]) { let x = x0, z = z0; for (let i = 0; i < 18; i++) { const nx = x + 0.2, nz = z + (r() - 0.45) * 0.2, b = box(0.24, 0.003, 0.03, tar, (x + nx) / 2, 0.0015, (z + nz) / 2); b.rotation.y = -Math.atan2(nz - z, nx - x); g.add(b); x = nx; z = nz; } }
  g.add(box(140, 0.16, 0.18, mat('concrete', { rep: 0.8 }), 0, 0.07, -3.48)); const pr = floor(-70, 70, -7.2, -3.57, con); pr.position.y = 0.14; g.add(pr);
  for (let x = -69; x < 70; x += 1.5) g.add(box(0.016, 0.002, 3.6, plain(0x9b8a80, 0.9), x, 0.141, -5.38)); for (let x = -68; x < 70; x += 3) for (const [z, c] of [[-5.9, 0xd9857a], [-6.55, 0x7fb7b0]]) g.add(box(1.46, 0.003, 0.60, plain(c, 0.8), x, 0.1415, z));      // coloured paving
  // low promenade wall with rounded cap
  g.add(box(140, 0.55, 0.30, plain(0xf0e2d2, 0.8), 0, 0.40, -7.35)); const cap = cyl(0.19, 0.19, 140, plain(0xe98f80, 0.6), 0, 0.68, -7.35, 24); cap.rotation.z = Math.PI / 2; cap.scale.set(0.55, 1, 1); g.add(cap);
  const sand = mat('snow', { rep: 0.5, bump: 1.3, color: 0xd9b48c, detile: true }); g.add(floor(-90, 90, -34, -7.4, sand, (x, z) => 0.10 * noise2(x * 0.5, z * 0.5) + 0.05 * noise2(x * 1.7, z * 1.7) - 0.028 * clamp((-14 - z) / 1) * clamp(-z - 14, 0, 20), 0.35));
  // sea: rolling waves in the normals, foam at the edge
  const sea = floor(-420, 420, -420, -27, new THREE.MeshPhysicalMaterial({ color: 0x1b5a66, roughness: 0.16, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.2 }), (x, z) => -0.34 + 0.16 * noise2(x * 0.35, z * 0.9) + 0.06 * noise2(x * 1.1, z * 2.1), 1.6); g.add(sea);
  for (let k = 0; k < 3; k++) { const z0 = -27.5 - k * 4.4, f = floor(-90, 90, z0 - 0.5, z0 + 0.5, plain(0xfff1e6, 0.7), (x, z) => -0.02 + (1 - Math.pow((z - z0) / 0.5, 2)) * (0.10 + 0.20 * noise2(x * 0.4 + k * 9, k)) - 0.13, 0.25); f.position.z = 0; g.add(f); }
  for (let i = 0; i < 34; i++) { const w = 8 + 12 * r(), h = 14 + 62 * Math.pow(r(), 1.8), t = windows(i + 1); t.repeat.set(1, h / 60); t.wrapS = t.wrapT = THREE.RepeatWrapping; const b = mesh(new THREE.BoxGeometry(w, h, 10), new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.10, roughness: 0.6 }), -230 + i * 13.6 + 6 * r(), h / 2 - 1, -262 - 30 * r()); b.userData.noShadow = true; g.add(b); }
  for (const [x, z, h, s] of [[-3.4, -4.35, 7.4, 3], [4.6, -4.35, 6.7, 7], [12.6, -4.35, 7.8, 4], [-11.4, -4.35, 6.9, 9], [-19.4, -4.35, 7.6, 12], [20.6, -4.35, 7.0, 15], [28, -4.35, 7.6, 18], [-28, -4.35, 7.2, 21], [1.4, -11.5, 6.0, 25], [-8.6, -13, 6.6, 27], [9.5, -12, 6.2, 31]]) { const p = palm(h, s); p.position.set(x, z < -7 ? 0 : 0.14, z); g.add(p); if (z > -7) g.add(cyl(0.46, 0.50, 0.10, plain(0x5a4632, 0.95), x, 0.16, z, 28), mesh(new THREE.TorusGeometry(0.50, 0.05, 10, 40).rotateX(Math.PI / 2), plain(0xe9ddcf, 0.7), x, 0.19, z)); }
  const h = hut(); h.position.set(-3.8, 0.05, -18); h.rotation.y = 0.35; g.add(h);
  for (const x of [-7.4, 0.8, 9.0, 17]) { const m = plain(0x2f4a4c, 0.45, 0.5); g.add(cyl(0.045, 0.07, 3.5, m, x, 1.85, -7.0), cyl(0.12, 0.14, 0.25, m, x, 0.26, -7.0), mesh(new THREE.SphereGeometry(0.17, 28, 20), glow(0xffd9a6, 1.5), x, 3.72, -7.0)); }      // globe lamps
  for (const x of [-5.6, 6.8]) { const wd = mat('wood', { rep: 1 }); for (let i = 0; i < 4; i++) g.add(box(1.7, 0.035, 0.09, wd, x, 0.58, -6.75 + i * 0.11)); for (let i = 0; i < 3; i++) g.add(box(1.7, 0.09, 0.03, wd, x, 0.76 + i * 0.12, -6.84)); for (const q of [-0.7, 0.7]) g.add(box(0.05, 0.45, 0.42, plain(0x2f4a4c, 0.45, 0.5), x + q, 0.36, -6.6)); }      // benches
  return shadowy(g);
}
