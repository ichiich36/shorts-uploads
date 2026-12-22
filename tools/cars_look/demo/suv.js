// test bench: studio 3/4 front, side, 3/4 rear, x-ray, snow
import * as THREE from 'three';
import { Stage, V, floor, mat, loadTextures, plain, sunLight } from '../stage.js';
import { loadSuv, suv } from '../suv.js'; import { street } from '../env.js';
await loadTextures('/tools/cars_look/tex'); await loadSuv();
const S = new Stage(1080, 1080), cam = new THREE.PerspectiveCamera(28, 1, 0.1, 900);
const s1 = new THREE.Scene(); S.studio(s1, [[7, 3, V(0, 6, 0), 0xffffff, 3.2], [3, 5, V(-8, 2, 5), 0xdcebff, 2.2], [3, 5, V(8, 2, 5), 0xfff0dd, 2.2]], 0x9a9a98, 0.9); sunLight(s1, V(0.5, 0.9, 0.7), 0xfff2e2, 2.6, 4, V(0, 0, 0), 2048); s1.background = new THREE.Color(0.55, 0.57, 0.60); s1.add(floor(-20, 20, -20, 20, plain(0x8d9096, 0.6))); const c1 = suv(); c1.lights(1); s1.add(c1.group);
const s2 = new THREE.Scene(); S.sky(s2, { dir: V(0.6, 0.3, 0.6), top: 0x4577b8, horizon: 0xf2d8bf }); sunLight(s2, V(0.6, 0.35, 0.6), 0xffcd96, 5, 6, V(0, 0, 0), 2048); s2.add(floor(-20, 20, -20, 20, mat('asphalt_frost', { rep: 0.4 }))); const c2 = suv({ snow: 1, frost: 0.8 }); c2.lights(2); s2.add(c2.group);
const P = [[V(6.4, 1.7, 5.4), s1, 0], [V(0, 1.3, 9.4), s1, 0], [V(-6.4, 1.9, 5.2), s1, 0], [V(8.4, 1.2, 0.4), s1, 0], [V(5.4, 2.6, 5.8), s1, 1], [V(6.2, 1.8, 5.2), s2, 0], [V(3.4, 0.9, 2.1), s1, 0, V(1.9, 0.75, 0.55)], [V(-0.2, 1.5, 4.0), s1, 0, V(0.6, 0.9, 0.6)]];
window.renderFrame = t => { const [p, s, x, l = V(0, 0.75, 0)] = P[Math.round(t)]; cam.position.copy(p); cam.lookAt(l); if (s === s1) c1.xray(x); return S.render(s, cam, { focus: p.distanceTo(l), blur: 0, aoR: 0.3, exposure: 1.0, bloom: 0.3 }).toDataURL('image/jpeg', 0.95); }; window.ready = true;
