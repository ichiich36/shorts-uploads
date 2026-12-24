// second car on the ocean boulevard: 0 front, 1 rear, 2 front close, 3 rear close, 4 side from the kerb, 5 both cars together
import * as THREE from 'three';
import { Stage, V, loadTextures, tallFov } from '../stage.js';
import { cockpitScreen } from '../sportlimo.js'; import { loadXC, xc, XC } from '../xc.js'; import { loadX5M, x5m } from '../x5m.js'; import { dummy } from '../dummy.js'; import { coast, coastLight } from '../kueste.js';
await loadTextures('/tools/cars_look/tex'); await loadXC(); await loadX5M(); await Promise.all([600, 700, 800].map(k => document.fonts.load(`${k} 40px Inter`)));
const W = 1080, H = 1920, S = new Stage(W, H), cam = new THREE.PerspectiveCamera(32, W / H, 0.05, 900), s = new THREE.Scene(); coastLight(S, s); s.add(coast());
const P = [[V(7.6, 1.45, 5.6), V(0.15, 1.15, -0.2), 33, 2.5], [V(-7.6, 1.65, 5.6), V(-0.15, 1.15, -0.2), 33, 2.5], [V(4.0, 1.00, 2.0), V(1.95, 0.70, 0.42), 32, 4], [V(-4.1, 1.25, 1.75), V(-2.25, 0.80, 0.32), 32, 4], [V(0.3, 1.05, 11.2), V(0.0, 1.30, 0), 34, 2.5], [V(11.5, 2.0, 2.6), V(0.6, 1.05, -1.55), 36, 1.5]];
let zwei = null, now = null, key = -1;
const take = k => { if (k === key) return now; if (now) { s.remove(now.c.group); now.c.wheels.forEach(h => h.traverse(m => m.geometry?.dispose())); } const c = xc({ glass: 0.32 }), d = dummy({ label: '01', scale: 0.82 }), p = dummy({ label: '02', scale: 0.82 }), l = new THREE.PointLight(0xffd9b8, 0.5, 2.8, 1.6); l.position.set(-0.30, 1.36, 0.05); c.body.add(d.group, p.group, l); c.screen(cockpitScreen); s.add(c.group); key = k; return now = { c, d, p }; };
window.renderFrame = t => { const n = Math.round(t), { c, d, p } = take(0), i = n % 6, [q, z, f, blur] = P[i], a = i === 0 ? 0.30 : 0;
  if (i === 5 && !zwei) { zwei = x5m({ glass: 0.32 }); zwei.lights(1); zwei.group.position.set(-0.6, 0, -3.1); s.add(zwei.group); } if (zwei) zwei.group.visible = i === 5;
  c.lights(1); c.brake(i === 1 || i === 3 ? 0.5 : 0); c.steer(a); c.roll(0, a * 0.8); d.drive(1, { ...XC.SEAT.driver, steer: a }); p.sit(1, { ...XC.SEAT.passenger, look: [2, 1.4, -6] });
  cam.fov = tallFov(f * 0.72, W, H); cam.updateProjectionMatrix(); cam.position.copy(q); cam.lookAt(z); return S.render(s, cam, { focus: q.distanceTo(z), blur, aoR: 0.25, exposure: 1.05, bloom: 0.3 }).toDataURL('image/jpeg', 0.95); }; window.ready = true;
