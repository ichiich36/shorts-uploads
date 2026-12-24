// Brain from the side (style L): folded cortex, cerebellum, brain stem. Built from own distance functions. About 2.9 units long, front = +x.
import * as THREE from 'three';
import { clamp, group, shadowy } from '/tools/cars_look/stage.js';
import { netz, smax, smin, sstep, noise3, fbm } from '/tools/body_look/netz.js';
import { noiseBump, mixc } from '/tools/body_look/zahn.js';
const el = (x, y, z, a, b, c) => (Math.hypot(x / a, y / b, z / c) - 1) * Math.min(a, b, c);
const warp = (x, y, z) => [x + 0.35 * noise3(x * 1.7, y * 1.7, z * 1.7), y + 0.35 * noise3(x * 1.7 + 9, y * 1.7, z * 1.7), z];
const gyri = (x, y, z) => { const [a, b, c] = warp(x, y, z), n = noise3(a * 3.1, b * 3.1, c * 3.1) - 0.5, m = noise3(a * 4.6 + 20, b * 4.6, c * 4.6) - 0.5; return Math.min(sstep(0, 0.13, Math.abs(n)), 0.35 + 0.65 * sstep(0, 0.10, Math.abs(m))); };   // 0 = furrow, 1 = crest
const cortex = (x, y, z) => { let f = el(x, y - 0.12, z, 1.42, 1.0, 1.08); f = smin(f, el(x - 0.35, y + 0.42, Math.abs(z) - 0.55, 0.85, 0.42, 0.42), 0.18); f = smax(f, -(y + 0.55 + 0.25 * sstep(0.2, -0.9, x) * -1), 0.2); f = Math.max(f, 0.03 - Math.abs(z));
  const s = Math.abs(y + 0.18 - 0.34 * (x - 0.1)) + (x < -0.55 || x > 1.0 ? 1 : 0); return f + 0.12 * (1 - gyri(x, y, z)) + 0.10 * (1 - sstep(0, 0.07, s)); };
const cereb = (x, y, z) => el(x + 0.82, y + 0.72, z, 0.56, 0.36, 0.78) + 0.022 * Math.pow(Math.abs(Math.sin((y + 0.25 * (x + 0.8) ** 2) * 34)), 0.6) * -1 + 0.02;
const stem = (x, y, z) => { const u = clamp((-y - 0.35) / 1.5), cx = -0.30 - 0.28 * u; return Math.max(Math.hypot(x - cx, z) - (0.24 - 0.09 * u + 0.07 * Math.exp(-((y + 0.75) ** 2) / 0.02)), y + 0.3, -1.85 - y); };
// brain({ hotAt }): hotAt = where userData.hot(k) glows (object space; hypothalamus on the cut face: [0.28, -0.32, 0.03])
export function brain({ hotAt = [0.05, 0.62, 0.95] } = {}) { const g = group(), M = o => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.36, clearcoat: 0.85, clearcoatRoughness: 0.2, bumpMap: noiseBump(), bumpScale: 1.4, sheen: 0.4, sheenColor: new THREE.Color(0xffc0b8), emissive: 0x000000, ...o });
  const cm = M(), hot = { p: { value: new THREE.Vector3(...hotAt) }, k: { value: 0 } }; cm.onBeforeCompile = s => { Object.assign(s.uniforms, { hotP: hot.p, hotK: hot.k }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO; uniform vec3 hotP; uniform float hotK;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat hd = length(vO - hotP); totalEmissiveRadiance += hotK * (vec3(3.2, .35, .08) * exp(-hd * hd * 9.) + vec3(.5, .03, .02) * exp(-hd * hd * 1.5));'); };
  g.add(new THREE.Mesh(netz(cortex, [-1.6, 1.6, -1.0, 1.3, -0.1, 1.25], 0.030, { uvScale: 1.5, color: (x, y, z) => mixc([0.42, 0.10, 0.13], [0.88, 0.52, 0.48], gyri(x, y, z) * (0.85 + 0.3 * noise3(x * 6, y * 6, z * 6))) }), cm));
  g.add(new THREE.Mesh(netz(cereb, [-1.5, -0.1, -1.2, -0.25, -0.1, 0.9], 0.020, { uvScale: 2, color: (x, y, z) => { const k = Math.pow(Math.abs(Math.sin((y + 0.25 * (x + 0.8) ** 2) * 34)), 0.6); return mixc([0.40, 0.11, 0.12], [0.84, 0.46, 0.40], k); } }), M()));
  g.add(new THREE.Mesh(netz(stem, [-1.0, 0.15, -1.95, -0.25, -0.35, 0.35], 0.03, { uvScale: 2, color: (x, y, z) => mixc([0.92, 0.72, 0.58], [0.82, 0.54, 0.44], fbm(x * 5, y * 2, z * 5, 3)) }), M())); shadowy(g);
  g.userData.hot = k => { hot.k.value = k; }; return g; }
