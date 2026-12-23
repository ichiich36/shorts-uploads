// Night on a snowy road (from the handbook test, 23.12.2026). Values that work together: exposure 1.25, bloom 0.45, threshold 1.3, vignette 0.32.
//   night(S, s);  const road = roadSnow({ z: 1.9 }); s.add(road.group);  road.h(x, z) = height of the snow there
//   const l = headlights(c); l.on(1); l.blink(1);          real light on the road, c.lights() alone only makes the lamps glow
//   snowfall(1500, [18, 7, 14], 0.026, 0.55, 0xa9bddc);    exhaust(c) for a running engine
import * as THREE from 'three';
import { V, clamp, lerp, rng, mat, floor, group, mesh, sunLight, spot, noise2, canvasTex } from './stage.js';

export const MOON = V(-0.80, 0.375, -0.50);
// dir points at the moon; the moon is drawn larger than in reality
export function night(S, s, { dir = MOON, moon = true, half = 13, target = V(0, 0, 2) } = {}) {
  S.sky(s, { dir, top: 0x050c1b, horizon: 0x22334f, ground: 0x141b28, sun: 0x5d7296, sunPow: 0.5, clouds: 0.35, env: 1.0 });
  const f = new THREE.DirectionalLight(0x86a4dc, 0.32); f.position.set(6, 5, 9); s.add(f); s.fog = new THREE.FogExp2(0x1b2a44, 0.016);
  sunLight(s, dir, 0x9dbcf0, 1.5, half, target, 4096);
  { const r = rng(12), P = []; for (let i = 0; i < 900; i++) { const a = r() * 6.28, y = 0.12 + 0.88 * r(), q = Math.sqrt(1 - y * y); P.push(Math.cos(a) * q * 380, y * 380, Math.sin(a) * q * 380); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); s.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, color: 0xb9cdf0, transparent: true, opacity: 0.7, fog: false }))); }
  if (moon) { const mt = canvasTex(512, 512, (g, w) => { const r = rng(6); g.fillStyle = '#e6ebf2'; g.fillRect(0, 0, w, w); for (let i = 0; i < 15; i++) { const x = r() * w, y = r() * w, q = 30 + 75 * r(), k = g.createRadialGradient(x, y, 0, x, y, q); k.addColorStop(0, 'rgba(108,122,146,.55)'); k.addColorStop(0.7, 'rgba(118,130,152,.35)'); k.addColorStop(1, 'rgba(120,130,150,0)'); g.fillStyle = k; g.fillRect(0, 0, w, w); } for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * w, q = 2 + 7 * r(); g.fillStyle = 'rgba(250,252,255,.45)'; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); } }); const m = mesh(new THREE.CircleGeometry(9.5, 64), new THREE.MeshBasicMaterial({ map: mt, color: new THREE.Color(1.5, 1.6, 1.8), fog: false })); m.position.copy(dir).normalize().multiplyScalar(360); m.lookAt(0, 1, 0); m.userData.noShadow = true; s.add(m); }
}

// packed snow with ruts, tread marks and footprints between z = -3.95 and 4.05 (fits forestRoad and street without a kerb).
// z = lane of the parked car: its own ruts end below it at x = stop; steps = [[x0, z0, x1, z1], ...] walks; bare = [x, z, rx, rz] trampled spot
export function roadSnow({ z: CZ = 1.9, stop = 1.5, walks = [], bare = null, x0 = -70, x1 = 110, near = [-10, 9] } = {}) {
  const steps = []; for (const [x0, z0, x1, z1] of walks) { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.floor(L / 0.34), a = Math.atan2(z1 - z0, x1 - x0); for (let i = 0; i <= n; i++) { const u = i / n, sd = i % 2 ? 0.09 : -0.09; steps.push([lerp(x0, x1, u) - Math.sin(a) * sd, lerp(z0, z1, u) + Math.cos(a) * sd, Math.cos(a), Math.sin(a)]); } }
  const h_ = (x, z) => { let h = 0.040 + 0.030 * noise2(x * 1.1, z * 1.6) + 0.012 * noise2(x * 6, z * 6) + 0.006 * noise2(x * 19, z * 19);
  for (const [zc, w, on] of [[CZ - 0.795, 0.15, x < stop], [CZ + 0.795, 0.15, x < stop], [0.95, 0.17, 1], [2.45, 0.17, x > 3], [-1.15, 0.19, 1], [-2.70, 0.19, 1]]) if (on) { const d = Math.abs(z - zc - 0.05 * Math.sin(x * 0.23 + zc * 3)), k = 1 - clamp((d - w * 0.75) / (w * 0.35)); h = lerp(h, 0.004 + 0.016 * noise2(x * 2.2, z * 5) + 0.007 * (Math.sin((x + d * 0.5) * 95) > 0.1 ? 1 : 0) - 0.010 * noise2(x * 0.7 + 9, z), k); h += 0.020 * Math.exp(-(((d - w * 1.25) / 0.05) ** 2)); }
  for (const [a, b, c, q] of steps) { const dx = x - a, dz = z - b; if (dx * dx + dz * dz > 0.06) continue; const u = (dx * c + dz * q) / 0.15, v = (-dx * q + dz * c) / 0.058, r = Math.hypot(u, v); h += r < 1 ? -0.036 * (1 - Math.pow(r, 6)) : 0.012 * Math.exp(-(((r - 1.15) / 0.2) ** 2)); }
  if (bare) { const nw = Math.hypot((x - bare[0]) / bare[2], (z - bare[1]) / bare[3]); h = lerp(h, 0.005 + 0.010 * noise2(x * 14, z * 14), 1 - clamp((nw - 0.75) / 0.35)); } return h; };
  const sm = mat('snow', { rep: 0.55, bump: 1.2, detile: true, color: 0xe9f0fb }), [a, b] = near, g = group(floor(a, b, -3.95, 4.05, sm, h_, 0.028), floor(x0, a, -3.95, 4.05, sm, h_, 0.14), floor(b, x1, -3.95, 4.05, sm, h_, 0.14));
  { const r = rng(44), geo = new THREE.SphereGeometry(1, 28, 20), n = 900; { const a = geo.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), k = 0.55 + 0.55 * noise2(x * 1.7 + y * 2.3 + 9, z * 1.9 - y + 5) + 0.22 * noise2(x * 5 + y * 3 + 30, z * 5 + y * 4 + 30); a.setXYZ(i, x * k, y * k, z * k); } geo.computeVertexNormals(); } const I = new THREE.InstancedMesh(geo, mat('snow', { rep: 0.6, bump: 1.3, color: 0xe9f0fb }), n), m = new THREE.Matrix4(); for (let i = 0; i < n; i++) { const e = r() < 0.6, x = -9 + 19 * r(), z = e ? (r() < 0.6 ? 3.55 + 0.7 * r() : -3.3 - 0.8 * r()) : -3 + 6.6 * r(), q = 0.007 + 0.034 * Math.pow(r(), 4); m.compose(V(x, Math.abs(z) < 3.95 ? h_(x, z) + q * 0.12 : 0.14 + 0.12 * r(), z), new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 6, r() * 6, 0)), V(q, q * 0.75, q * 1.1)); I.setMatrixAt(i, m); } I.castShadow = I.receiveShadow = true; I.frustumCulled = false; g.add(I); }
  g.traverse(m => { if (m.isMesh) m.receiveShadow = true; }); return { group: g, h: h_ };
}

const beamM = (col, k, L) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(col).multiplyScalar(k) } }, vertexShader: 'varying vec2 q; varying vec3 n, v; void main(){ q = uv; vec4 p = modelViewMatrix * vec4(position, 1.); n = normalMatrix * normal; v = -p.xyz; gl_Position = projectionMatrix * p; }', fragmentShader: 'varying vec2 q; varying vec3 n, v; uniform vec3 c; void main(){ float e = pow(abs(dot(normalize(n), normalize(v))), 2.2), d = q.y; gl_FragColor = vec4(c * e * d * d * smoothstep(1., .96, d), 1.); }' });
// visible light cone from p to t, radius r at the end, length L
export function beam(p, t, r, L, col, k) { const g = new THREE.CylinderGeometry(0.05, r, L, 48, 24, true); g.translate(0, -L / 2, 0); const m = new THREE.Mesh(g, beamM(col, k, L)); m.position.copy(p); m.quaternion.setFromUnitVectors(V(0, -1, 0), t.clone().sub(p).normalize()); m.userData.noShadow = true; m.renderOrder = 5; return m; }

// real light of the car lamps, moves with the car. on(k) headlights and tail lights, blink(k) indicators
export function headlights(c, { cones = true } = {}) {
  const g = group(), X = 1.4255 + 1.0, hl = [], cone = group(), am = [], rd = []; c.body.add(g); g.add(cone);
  for (const z of [-1, 1]) { const p = V(X, 0.64, z * 0.62), t = V(X + 13.7, 0.05, z * 0.9 + 0.4); hl.push(spot(g, p, t, 0xfff0d8, 190, 0.46, z > 0, 0.9)); cone.add(beam(p, t.clone().setY(0.35), 1.9, 9, 0xffedd2, 0.13));
    const f = new THREE.PointLight(0xff8a14, 0.9, 5, 2), b = new THREE.PointLight(0xff3a18, 2.2, 6, 2); f.position.set(X - 0.04, 0.60, z * 0.86); b.position.set(-2.55, 0.8, z * 0.72); g.add(f, b); am.push(f); rd.push(b); }
  cone.visible = cones; const out = { group: g, cones: cone, on: k => { c.lights(1.6 * k); hl.forEach(l => { l.intensity = 190 * k; }); rd.forEach(l => { l.intensity = 2.2 * k; }); cone.visible = cones && k > 0.05; }, blink: k => { c.blink(1.5 * k); am.forEach(l => { l.intensity = 0.9 * k; }); } }; out.on(1); out.blink(0); return out;
}

// steam at the tail pipe, tinted by the tail lights
export function exhaust(c) { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,.5)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(cv), G = group(), r = rng(3); for (let i = 0; i < 26; i++) { const u = r(), m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, color: new THREE.Color(0xa06a66).lerp(new THREE.Color(0x4a5a78), u), opacity: 0.42 * Math.sin(Math.PI * Math.min(1, u + 0.12)) })); m.position.set(-2.45 - 1.3 * u + 0.2 * r(), 0.28 + 0.75 * u + 0.15 * r(), 0.55 + (r() - 0.5) * 0.5 * u); m.scale.setScalar(0.18 + 0.75 * u); G.add(m); } c.body.add(G); return G; }
