// test bench: node render.mjs tools/cars_look/demo/car.js /tmp/out 0,1,2,3
import * as THREE from 'three';
import { Stage, V, loadTextures, mat, floor, sunLight } from '../stage.js';
import { car } from '../car.js';
await loadTextures('/tools/cars_look/tex');
const S = new Stage(980, 940), cam = new THREE.PerspectiveCamera(28, 1, 0.1, 900);
const s = new THREE.Scene(); S.sky(s); sunLight(s, V(0.5, 0.6, 0.7), 0xffe4c0, 3.2, 4);
s.add(floor(-20, 20, -20, 20, mat('asphalt', { rep: 0.7 }))); const c = car(); c.lights(3); s.add(c.group);
const s2 = new THREE.Scene(); S.sky(s2); sunLight(s2, V(0.5, 0.4, 0.7), 0xffe4c0, 3.2, 4);
s2.add(floor(-20, 20, -20, 20, mat('asphalt_frost', { rep: 0.4 }))); const c2 = car({ snow: 1, frost: 0.8 }); c2.lights(3); s2.add(c2.group);
const P = [[5, 2.2, 6], [-5.5, 2.0, 5.5], [0.2, 1.2, 9], [5.5, 3.4, 5.5]];
window.renderFrame = t => { cam.position.set(...P[t | 0]); cam.lookAt(0, 0.6, 0); return S.render(t >= 3 ? s2 : s, cam, { aoR: 0.4 }).toDataURL('image/jpeg', 0.94); };
window.ready = true;
