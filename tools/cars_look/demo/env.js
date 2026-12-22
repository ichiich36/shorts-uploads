// test bench: 0 street winter, 1 street autumn, 2 forest road, 3 workshop
import * as THREE from 'three';
import { Stage, V, loadTextures, sunLight, spot } from '../stage.js';
import { car } from '../car.js'; import { street, forestRoad, workshop, snowfall } from '../env.js'; import { wheel } from '../wheel.js';
await loadTextures('/tools/cars_look/tex');
const S = new Stage(980, 940), cam = new THREE.PerspectiveCamera(34, 1, 0.1, 900), cache = {};
const make = [
  () => { const s = new THREE.Scene(), d = V(0.75, 0.30, 0.45); S.sky(s, { dir: d, top: 0x4a7ab8, horizon: 0xf3d9c0 }); s.fog = new THREE.Fog(0xe6d8cf, 25, 120); sunLight(s, d, 0xffcf98, 5, 14, V(0, 0, -4), 4096); s.add(street()); const c = car({ snow: 1, frost: 0.7 }); c.lights(3); c.group.position.set(-0.5, 0, -2.3); s.add(c.group); return [s, [5.2, 2.0, 5.6], [0.2, 0.8, -3], 6.5]; },
  () => { const s = new THREE.Scene(), d = V(-0.7, 0.45, 0.5); S.sky(s, { dir: d }); sunLight(s, d, 0xffe0b0, 5, 14, V(0, 0, -4), 4096); s.add(street({ snow: 0, lit: 0 })); const c = car(); c.group.position.set(-0.5, 0, -2.3); s.add(c.group); return [s, [5.2, 2.0, 5.6], [0.2, 0.8, -3], 6.5]; },
  () => { const s = new THREE.Scene(), d = V(0.3, 0.42, 0.75); S.sky(s, { dir: d, clouds: 0.35 }); s.fog = new THREE.Fog(0xcfdeee, 30, 160); sunLight(s, d, 0xffe2bc, 5, 16, V(4, 0, 0), 4096); s.add(forestRoad()); const c = car(); c.lights(3); c.group.position.set(0, 0, 1.8); s.add(c.group); return [s, [7.5, 3.0, 7.5], [1.5, 0.8, 0], 8]; },
  () => { const s = new THREE.Scene(); S.studio(s, [[4, 2, V(0, 5.5, 2), 0xfff0dc, 5], [2, 2, V(-1, 2, -8), 0xbfd8ff, 4]], 0x3a3430); spot(s, V(1.5, 3.2, 1.5), V(0, 0.9, -1), 0xffe0b8, 60, 0.8); s.add(workshop()); const w = wheel({ cut: [0.25, 2.9] }); w.group.position.set(0.1, 1.235, -1.55); s.add(w.group); return [s, [0.5, 1.7, 1.6], [0.1, 1.45, -1.7], 3.1]; }];
window.renderFrame = t => { const k = t | 0, [s, p, l, f] = cache[k] ??= make[k](); cam.position.set(...p); cam.lookAt(...l); return S.render(s, cam, { aoR: 0.4, focus: f, blur: 7 }).toDataURL('image/jpeg', 0.94); };
window.ready = true;
