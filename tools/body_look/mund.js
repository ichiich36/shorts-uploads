// Inside of the mouth as a landscape (no face): lower row of teeth in the gum, tongue with papillae, ridged palate, dark throat, saliva.
import * as THREE from 'three';
import { V, lerp, rng, group, mesh, spot, shadowy } from '/tools/cars_look/stage.js';
import { netz, sstep, noise3, fbm } from '/tools/body_look/netz.js';
import { gumRow, tube, noiseBump, mixc } from '/tools/body_look/zahn.js';
const flesh = o => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.38, clearcoat: 0.9, clearcoatRoughness: 0.18, bumpMap: noiseBump(), bumpScale: 2.4, sheen: 0.5, sheenColor: new THREE.Color(0xffb0a8), side: THREE.DoubleSide, ...o });
export function mouth(S, s) { const g = group(); s.background = new THREE.Color(0x1a0508); s.fog = new THREE.Fog(0x2a080c, 5, 15);
  S.studio(s, [[7, 4, V(0, 5, 8), 0xfff2e2, 3.2], [4, 4, V(-8, 3, 4), 0xffd8d0, 2.0], [4, 4, V(6, 5, 3), 0xc8e4ff, 2.2]], 0x3a1014, 0.8); spot(s, V(-1.5, 4.5, 7), V(0.4, 0.3, -0.5), 0xfff4e6, 150, 0.5); spot(s, V(4, 3.0, 5), V(0.5, 0.3, -0.8), 0xffc8b0, 45, 0.6, false);
  const R = gumRow(4); g.add(R.group);
  const up = R.group.clone(); up.scale.y = -1; up.position.set(-0.35, 3.55, 0.15); g.add(up);                     // upper row
  const inner = new THREE.PointLight(0xffc0a8, 12, 9, 1.6); inner.position.set(0.4, 2.0, -1.6); s.add(inner); const back = new THREE.PointLight(0xff8a70, 9, 9, 1.6); back.position.set(0.8, 1.6, -5.2); s.add(back);
  // tongue: broad back behind the teeth, thread-like and mushroom-shaped papillae
  const r = rng(12), mush = [...Array(110)].map(() => [lerp(-3.4, 4.6, r()), lerp(-5.8, -1.3, r())]), H = (x, z) => { const q = (z + 3.8) / 2.7, e = 1 - Math.min(1, q * q); return -0.55 + 1.25 * Math.sqrt(Math.max(0, e)) - 0.22 * Math.exp(-((z + 3.7) ** 2) / 0.12) + 0.12 * Math.sin(x * 0.7); };
  const tg = netz((x, y, z) => { let h = H(x, z); const p = noise3(x * 15, 1, z * 15); h += 0.055 * p * p + 0.02 * fbm(x * 4, 2, z * 4, 3); for (const [a, b] of mush) { const d = (x - a) ** 2 + (z - b) ** 2; if (d < 0.03) h += 0.075 * Math.exp(-d / 0.0035); } return y - h; }, [-3.8, 5.0, -0.7, 1.1, -6.6, -1.1], 0.045, { uvScale: 1.6, color: (x, y, z) => { let k = 0; for (const [a, b] of mush) { const d = (x - a) ** 2 + (z - b) ** 2; if (d < 0.03) k = Math.max(k, Math.exp(-d / 0.005)); } return mixc(mixc([0.78, 0.30, 0.32], [0.90, 0.50, 0.48], noise3(x * 15, 1, z * 15)), [0.86, 0.14, 0.18], k); } }); g.add(new THREE.Mesh(tg, flesh()));
  // palate with ridges, closing towards the throat, and the inner cheek on the side
  const pal = netz((x, y, z) => { const c = 4.9 - 0.10 * (x - 0.5) ** 2 - 0.05 * (z + 2) ** 2 - (z < -5 ? 0.45 * (z + 5) ** 2 : 0) + 0.16 * Math.pow(Math.abs(Math.sin(z * 1.9 + 0.25 * Math.sin(x * 1.4))), 3) + 0.10 * fbm(x * 1.5, y * 1.5, z * 1.5, 3); return c - y; }, [-6, 7, -1.5, 5, -8.6, 1.5], 0.13, { uvScale: 0.7, color: (x, y, z) => mixc([0.80, 0.34, 0.32], [0.55, 0.13, 0.15], 0.5 * noise3(x, y, z) + 0.5 * sstep(-3, -7, z)) }); g.add(new THREE.Mesh(pal, flesh()));
  // saliva threads and drops
  const sal = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, clearcoat: 1, transparent: true, opacity: 0.35, depthWrite: false }); for (let i = 0; i < 26; i++) { const x = lerp(-2.6, 3.6, r()), d = mesh(new THREE.SphereGeometry(0.03 + 0.05 * r(), 16, 12), sal, x, -0.05 - 0.2 * r(), 0.36 + 0.1 * r()); d.position.z = R.arch(x).z + 0.42 + 0.1 * r(); d.scale.set(1, 0.8, 0.4); g.add(d); }
  for (const x of [-1.6, 1.0, 2.6]) g.add(tube([V(x, 0.42, R.arch(x).z - 0.45), V(x + 0.05, 0.12, -1.2 + R.arch(x).z), V(x + 0.1, 0.30, -1.75)], 0.010, sal, 30, 8));
  shadowy(g); s.add(g); return { group: g, row: R }; }
