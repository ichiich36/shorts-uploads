// test bench: 0 cockpit, 1 instruments, 2 door sticker, 3 wheel lettering
import * as THREE from 'three';
import { Stage, V, loadTextures, sunLight, spot, mat, floor } from '../stage.js';
import { gauge, thermometer, lampBox, cockpit, doorSticker, roller, absRing } from '../props.js'; import { wheel } from '../wheel.js'; import { street } from '../env.js';
await loadTextures('/tools/cars_look/tex');
const S = new Stage(980, 940), cam = new THREE.PerspectiveCamera(34, 1, 0.02, 900), cache = {};
const make = [
  () => { const s = new THREE.Scene(), d = V(0.8, 0.22, 0.35); S.sky(s, { dir: d, top: 0x4a7ab8, horizon: 0xf3d9c0, env: 0.8 }); sunLight(s, d, 0xffcf98, 5, 1.6); const st = street(); st.position.set(3, -1.2, 0); s.add(st); const c = cockpit(); c.set(0, 1); s.add(c.group); return [s, [-0.62, 0.15, 0.02], [0, 0.01, 0], 0.56, 10]; },
  () => { const s = new THREE.Scene(); S.studio(s, [[4, 2, V(0, 5.5, 2), 0xfff0dc, 5], [2, 3, V(-6, 2, 3), 0xbfd8ff, 3]], 0x4a4640); spot(s, V(1.2, 1.8, 1.8), V(0, 0, 0), 0xffe0b8, 30, 0.6); const g = gauge({ red: 26.25, good: 35, show: true }); g.set(31); g.group.position.x = 0.0; const t = thermometer(0.42); t.set(70); t.group.position.x = -0.24; const l = lampBox(0.13); l.set(1); l.group.position.set(0.24, 0, 0); s.add(g.group, t.group, l.group, mat && new THREE.Mesh(new THREE.PlaneGeometry(4, 4).translate(0, 0, -0.06), mat('wood', { rep: 3 }))); return [s, [0.05, 0.05, 0.95], [0, 0, 0], 0.95, 0]; },
  () => { const s = new THREE.Scene(), d = V(-0.6, 0.5, 0.7); S.sky(s, { dir: d }); sunLight(s, d, 0xffe0b0, 4, 0.8); s.add(doorSticker()); return [s, [-0.12, 0.08, 0.42], [0.01, 0.03, 0], 0.44, 4]; },
  () => { const s = new THREE.Scene(), d = V(-0.9, 0.25, 0.35); S.sky(s, { dir: d }); sunLight(s, d, 0xffd9a8, 5, 0.8); const w = wheel(); w.deform(0.4, 0.30); w.group.add(absRing()); w.spin.rotation.z = 0.4; s.add(w.group); const f = floor(-3, 3, -3, 3, mat('asphalt')); f.position.y = -0.30; s.add(f); return [s, [0.35, 0.15, 1.35], [0, 0, 0], 1.35, 4]; }];
window.renderFrame = t => { const k = t | 0, [s, p, l, f, b] = cache[k] ??= make[k](); cam.position.set(...p); cam.lookAt(...l); return S.render(s, cam, { aoR: k === 0 ? 0.06 : 0.1, focus: f, blur: b }).toDataURL('image/jpeg', 0.94); };
window.ready = true;
