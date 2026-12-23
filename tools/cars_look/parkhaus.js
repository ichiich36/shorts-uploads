// Multi-storey car park, open side towards a rainy city at dawn (first used in Part 27, windshield fog).
//   const p = parkhaus(); scene.add(p); p.userData.update(t)        the car stands at the origin facing +x, its nose 1 m from the low wall (x = 3.4)
//   Level: floor y 0, ceiling 2.65; pillars at z = ±4.05, ±9.45; bays 2.7 m wide; the open side looks along +x.
import * as THREE from 'three';
import { V, rng, mat, plain, glow, box, cyl, group, mesh, canvasTex, shadowy, floor } from './stage.js';

function label(text, w = 512, h = 256, bg = '#1d5d3a', fg = '#f3f6f4', size = 150) {
  return canvasTex(w, h, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.font = `900 ${size}px Inter, Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, W / 2, H / 2 + 6); });
}

// distant city: blocks with lit windows (dawn, many windows still on)
function city(seed = 4) {
  const g = group(), r = rng(seed);
  const win = canvasTex(256, 512, (c, W, H) => { c.fillStyle = '#1b2230'; c.fillRect(0, 0, W, H); for (let y = 8; y < H; y += 22) for (let x = 8; x < W; x += 20) { const on = r() < 0.35; c.fillStyle = on ? (r() < 0.5 ? '#ffd79a' : '#fff0d0') : '#2a3446'; c.fillRect(x, y, 11, 13); } });
  win.wrapS = win.wrapT = THREE.RepeatWrapping;
  for (let i = 0; i < 46; i++) { const w = 8 + r() * 16, h = 14 + r() * 60, d = 8 + r() * 14, x = 60 + r() * 140, z = -150 + r() * 300;
    const m = new THREE.MeshBasicMaterial({ map: win.clone(), color: 0xb8c0d0 }); m.map.repeat.set(w / 12, h / 24); m.map.needsUpdate = true; g.add(box(w, h, d, m, x, h / 2 - 4, z)); }
  return g;
}

// rain: thin falling streaks in a box in front of the open side; update(t)
export function rain(n = 1400, at = V(7, 0, 0), size = [9, 8, 30], color = 0xbcd0e6) {
  const p = new Float32Array(n * 6), r = rng(12), base = [...Array(n)].map(() => [r(), r(), r(), r()]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const o = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.55, depthWrite: false })); o.frustumCulled = false;
  o.userData.update = t => { base.forEach(([a, b, c, e], i) => { const y = ((b - t * (0.9 + 0.3 * e) * 9 / size[1]) % 1 + 1) % 1 * size[1], x = at.x + (a - 0.5) * size[0], z = at.z + (c - 0.5) * size[2], L = 0.22 + 0.12 * e;
    p.set([x, y, z, x - 0.03, y + L, z], i * 6); }); geo.attributes.position.needsUpdate = true; };
  return o;
}

export function parkhaus() {
  const g = group(), con = mat('concrete', { rep: 0.35, detile: true, color: 0xb9b6b0 }), conW = mat('concrete', { rep: 0.5, color: 0xd3cfc7 }), paint = plain(0xf2efe6, 0.6), yel = plain(0xf2c230, 0.5);
  // floor and ceiling
  g.add(floor(-16, 3.4, -14, 14, con));
  const ceil = box(19.4, 0.25, 28, conW, -6.3, 2.775, 0); g.add(ceil);
  for (let z = -13.5; z <= 13.5; z += 2.7) g.add(box(19.4, 0.35, 0.22, conW, -6.3, 2.48, z));     // beams over the bay lines
  // low wall (parapet) on the open side, with a yellow kerb
  g.add(box(0.22, 1.0, 28, conW, 3.51, 0.5, 0), box(0.25, 0.12, 28, yel, 3.3, 0.06, 0));
  // pillars
  for (const z of [-9.45, -4.05, 4.05, 9.45]) for (const x of [3.1, -5.5, -14]) { const p = box(0.45, 2.65, 0.45, conW, x, 1.325, z); g.add(p); if (x === 3.1) g.add(box(0.47, 0.3, 0.47, yel, x, 0.15, z), box(0.47, 0.1, 0.47, plain(0x15171a, 0.6), x, 0.35, z)); }
  // level sign on the pillar next to the car, exit sign
  const lv = mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshStandardMaterial({ map: label('2', 256, 256, '#2a5aa8', '#ffffff', 190), roughness: 0.6 }), 3.1, 1.75, -4.05 + 0.227); g.add(lv);
  const ex = mesh(new THREE.PlaneGeometry(0.9, 0.3), new THREE.MeshBasicMaterial({ map: label('EXIT  →', 512, 170, '#13804a', '#eafff2', 110), color: 0xffffff }), -5.5 + 0.227, 2.2, 4.05); ex.rotation.y = 0; g.add(ex);
  // bay lines (white) along x, and bay numbers on the floor
  for (let z = -12.15; z <= 12.15; z += 2.7) g.add(box(5.0, 0.004, 0.11, paint, 0.6, 0.004, z));
  [-1, 0, 1].forEach((k, i) => { const n = mesh(new THREE.PlaneGeometry(0.7, 0.35), new THREE.MeshStandardMaterial({ map: label(String(214 + i), 256, 128, 'rgba(0,0,0,0)', '#efece4', 100), transparent: true, roughness: 0.8 }), 2.6, 0.006, k * 2.7); n.rotation.x = -Math.PI / 2; n.rotation.z = Math.PI / 2; g.add(n); });
  // wet patches where the rain blows in
  const wet = plain(0x2b2f35, 0.06, 0.0, { transparent: true, opacity: 0.55 }); [[2.9, -1.6, 0.9], [2.6, 1.9, 0.7], [3.0, 6.0, 1.1], [2.8, -7.2, 0.8]].forEach(([x, z, r]) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 40), wet); m.rotation.x = -Math.PI / 2; m.scale.set(0.55, 1, 1); m.position.set(x, 0.006, z); g.add(m); });
  // fluorescent tubes
  const tube = glow(0xeef6ff, 2.6); for (let z = -10.8; z <= 10.8; z += 5.4) for (const x of [-1.2, -7.5]) g.add(box(1.4, 0.05, 0.09, tube, x, 2.62, z), box(1.5, 0.04, 0.16, plain(0x8a9098, 0.4, 0.6), x, 2.645, z));
  // drain channel and a back wall with a ramp sign
  g.add(box(0.2, 0.01, 28, plain(0x3a3c40, 0.4, 0.8), 3.05, 0.006, 0));
  g.add(box(0.25, 2.65, 28, conW, -16.1, 1.325, 0));
  g.add(city(), rain());
  const rn = g.children[g.children.length - 1];
  shadowy(g); g.userData.update = t => rn.userData.update(t);
  return g;
}

// light the level: dawn sky through the open side + cold tubes overhead
export function parkLight(S, s) {
  const d = V(0.85, 0.18, 0.25); S.sky(s, { top: 0x40506c, horizon: 0xd9a585, sun: 0xffb27a, sunPow: 2, dir: d, clouds: 0.95, env: 0.7 });
  s.fog = new THREE.Fog(0x8a8f9c, 30, 160);
  const sun = new THREE.DirectionalLight(0xb9c8e0, 1.6); sun.position.copy(d.clone().multiplyScalar(20)); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 50 }); sun.shadow.bias = -0.0004; s.add(sun, sun.target);
  for (const [x, z] of [[-1.2, 0], [-1.2, -5.4], [-1.2, 5.4], [-7.5, 0]]) { const p = new THREE.PointLight(0xe8f2ff, 6, 9, 1.6); p.position.set(x, 2.5, z); s.add(p); }
  const hemi = new THREE.HemisphereLight(0x9fb0cc, 0x4a4a48, 0.6); s.add(hemi);
}
