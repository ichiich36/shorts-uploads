// samples for Ali: normal dummy, racing armour, green giant
import * as THREE from 'three';
import { Stage, V, floor, plain, sunLight, loadTextures, mat, spot } from '../stage.js';
import { dummy } from '../dummy.js'; import { workshop } from '../env.js'; import { armour, giant, flyer, nightowl } from '../dummy_kostueme.js';
await loadTextures('/tools/cars_look/tex');
const W = 1080, H = 1440, S = new Stage(W, H), cam = new THREE.PerspectiveCamera(34, W / H, 0.05, 900), s = new THREE.Scene(); S.studio(s, [[5, 2.5, V(0, 5.5, 3), 0xfff0dc, 5], [3, 4, V(-7, 3, 5), 0xbfd8ff, 3], [2, 4, V(7, 2.5, 5), 0xffd2a0, 3]], 0x4a443d, 1.0); s.background = new THREE.Color(0.62, 0.72, 0.85); s.add(workshop({ windowX: -3.2 })); spot(s, V(2.8, 4.2, 5.0), V(0.1, 1.0, 0), 0xffe4c4, 190, 0.62); spot(s, V(-4.2, 3.4, 3.2), V(0, 1.2, 0), 0xa8c8ff, 60, 0.6, false);
const f = flyer(), o = nightowl(); s.add(f.group, o.group); const Y = -Math.PI / 2, HK = (x, z, w, h, e = 0.05) => ({ R: { p: [x - w, h, z + e], curl: 0.9, thumb: 0.9, elbow: [-1, 0, -0.4] }, L: { p: [x + w, h, z + e], curl: 0.9, thumb: 0.9, elbow: [1, 0, -0.4] } });
const P = [[V(1.2, 1.35, 3.9), V(0.1, 0.92, 0), 'f'], [V(1.2, 1.35, 3.9), V(0.1, 0.92, 0), 'o'], [V(0.55, 1.62, 1.45), V(0.05, 1.50, 0), 'f'], [V(0.55, 1.62, 1.45), V(0.05, 1.50, 0), 'o'], [V(1.8, 1.5, 4.6), V(0.0, 1.6, 0), 'F'], [V(-2.6, 1.6, 2.9), V(0, 0.95, -0.1), 'o'], [V(0.1, 1.35, 4.6), V(0, 1.0, 0), 'fo'], [V(-2.6, 1.6, 2.9), V(0, 0.95, -0.1), 'f']];
window.renderFrame = t => { const i = Math.round(t), [p, l, w] = P[i], two = i === 6 ? 0.55 : 0; f.group.visible = /f/i.test(w); o.group.visible = w.includes('o'); f.time = o.time = 1.3; f.wind = w === 'F' ? 0.75 : 0.15; o.wind = 0.08;
  if (w === 'F') f.fly(1.2, { at: [0, 1.75, 0], yaw: -0.45, pitch: 1.3 }); else f.stand(1.4, { at: [-two, 0, 0.2], yaw: Y, hands: HK(-two, 0.2, 0.25, 0.98) }); o.stand(0.6, { at: [two, 0, 0.2], yaw: Y, head: { yaw: 0, pitch: -0.12 } });
  cam.position.copy(p); cam.lookAt(l); return S.render(s, cam, { focus: p.distanceTo(l) - 0.1, blur: 4, aoR: 0.2, exposure: 0.95, bloom: 0.35, vignette: 0.3 }).toDataURL('image/jpeg', 0.95); }; window.ready = true;
