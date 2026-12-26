// autumn road: 0 car with stand, 1 from behind towards the traffic light, 2 stand and pumpkins, 3 waiting at the light, 4 low wide, 5 maples
import * as THREE from 'three';
import { Stage, V, loadTextures, tallFov } from '../stage.js'; import { cockpitScreen } from '../sportlimo.js'; import { loadX5M, x5m, XM } from '../x5m.js'; import { dummy } from '../dummy.js';
import { herbst, autumnLight, leafFall, spray, pumpkin, contact } from '../herbst.js';
await loadTextures('/tools/cars_look/tex'); await loadX5M();
const W = 1080, H = 1920, S = new Stage(W, H), cam = new THREE.PerspectiveCamera(32, W / H, 0.05, 900), s = new THREE.Scene(), sun = autumnLight(S, s), g = herbst(); s.add(g);
const c = x5m({ glass: 0.30 }), d = dummy({ label: '01', scale: 0.82 }), lf = leafFall(), sp = spray(), p = pumpkin(0.21, 1, true); c.body.add(d.group); c.screen(cockpitScreen); c.group.add(contact()); s.add(c.group, lf, p); sp.position.set(1.4, 0, 0.87); c.group.add(sp);
const P = [[4, V(6.4, 1.5, 5.4), V(0.4, 1.0, -0.6), 34], [22, V(-7.6, 1.9, 2.4), V(3, 1.4, -0.8), 36], [2, V(5.2, 1.5, 2.6), V(5.6, 1.0, -8), 38], [30.8, V(-5.4, 1.7, 3.8), V(3.5, 1.9, -1.8), 40], [4, V(3.4, 0.5, 2.6), V(1.0, 0.55, 0.2), 34], [-10, V(1, 1.6, 6), V(-2, 3.2, -9), 44]];
window.renderFrame = t => { const n = Math.round(t), [x, q, l, f] = P[n], o = V(x, 0, 1.8); c.group.position.copy(o); sun.userData.aim(o); c.lights(1); c.brake(1); d.drive(1, { ...XM.SEAT.driver }); lf.userData.update(2 + n, o); sp.userData.update(1.3, n < 5 ? 1 : 0, 1); p.position.set(x + 3.6, 0.155, 1.5); p.rotation.set(1.2, 0.4, 0);
  cam.fov = tallFov(f, W, H); cam.position.copy(q).add(o); cam.lookAt(l.clone().add(o)); return S.render(s, cam, { focus: q.distanceTo(l), blur: 3, aoR: 0.25, exposure: 1.0, bloom: 0.3, threshold: 1.5, sat: 1.1 }).toDataURL('image/jpeg', 0.95); }; window.ready = true;
