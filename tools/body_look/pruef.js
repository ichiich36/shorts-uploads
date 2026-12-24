// Test bench for the organ models: node tools/cars_look/render.mjs tools/body_look/pruef.js <folder> 0,1,2,3,4,5,6,7,8,9
import * as THREE from 'three';
import { Stage, tallFov, V, spot, box, plain } from '/tools/cars_look/stage.js';
import { jawCut, gumRow } from '/tools/body_look/zahn.js';
const W = 1080, H = 1920, S = new Stage(W, H), cam = new THREE.PerspectiveCamera(34, W / H, 0.05, 200);
const look = (p, l, f = 34) => { cam.fov = tallFov(f, W, H); cam.position.copy(p); cam.lookAt(l); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };
const sc = () => { const s = new THREE.Scene(); s.background = new THREE.Color(0x24302f); S.studio(s, [[8, 5, V(0, 8, 3), 0xfff4e4, 3.4], [5, 6, V(-8, 3, 5), 0xbfe0ff, 2.6], [5, 5, V(8, 3, 4), 0xffd0a0, 2.4]], 0x2a2c30, 0.8); spot(s, V(-3, 6, 6), V(0, -0.3, 0), 0xfff0dc, 190, 0.5); return s; };
import { dentinBlock } from '/tools/body_look/dentin.js';
import { parlour, scoop, cone, sprinkles } from '/tools/body_look/eis.js';
import { mouth } from '/tools/body_look/mund.js';
import { stomach } from '/tools/body_look/magen.js';
const T = {}, lazy = (k, f) => T[k] ??= f(); const t0 = performance.now(), a = sc(), J = jawCut(); a.add(J.group); console.log('jaw ms', Math.round(performance.now() - t0)); const b = sc(), R = gumRow(); b.add(R.group);
window.renderFrame = t => { const i = Math.round(t); let c; const o = { focus: 5, blur: 0, aoR: 0.12, exposure: 1, bloom: 0.2, threshold: 1.3 };
  if (i === 0) { J.set({}); look(V(1.2, 0.8, 7.2), V(0.12, -0.5, 0)); c = S.render(a, cam, o); }
  if (i === 1) { J.set({ recede: 1, tubes: 0.6, cold: 0.8 }); look(V(-0.5, 0.35, 2.2), V(0, 0.2, 0)); c = S.render(a, cam, o); }
  if (i === 2) { J.set({ open: 0 }); look(V(1.8, 2.4, 6), V(0.12, -0.3, 0)); c = S.render(a, cam, o); }
  if (i === 3) { look(V(-1.2, 2.2, 4.2), V(0.5, 0.2, -0.3)); c = S.render(b, cam, o); }
  if (i === 4) { J.set({ signal: 1, t: 1, glow: { pulp: 0.5 } }); look(V(0.3, 0.1, 1.3), V(0.02, 0, 0)); c = S.render(a, cam, o); }
  if (i === 5 || i === 6) { const D = lazy('d', () => { const s = sc(), D = dentinBlock(); s.add(D.group); return { s, D }; }); D.D.set({ t: 1, drop: i - 5, fire: 1, sensor: 0.5 }); i === 5 ? look(V(0.3, 0.3, 5), V(0, -0.1, 0)) : look(V(0.5, 3.0, 2.0), V(0, 1.3, -0.4)); c = S.render(D.s, cam, o); }
  if (i === 7) { const D = lazy('p', () => { const s = new THREE.Scene(); parlour(S, s); const x = scoop({ R: 0.8 }); x.position.set(0, 0.6, 0); const y = cone({ bite: 'bite' }); y.position.set(-1.6, 1.6, 0); const z = cone({ bite: 'lick', flavors: ['mango'] }); z.position.set(1.6, 1.6, 0); s.add(x, y, z, sprinkles(200, [-3, 3, 0.2, 2], 0)); return s; }); look(V(0.5, 2.6, 7), V(0, 1.4, 0)); c = S.render(D, cam, { ...o, focus: 7, blur: 14 }); }
  if (i === 8) { const D = lazy('m', () => { const s = new THREE.Scene(); mouth(S, s); return s; }); look(V(-1.6, 1.6, 4.4), V(0.5, 0.6, -0.8), 40); c = S.render(D, cam, { ...o, focus: 4.6, blur: 8 }); }
  if (i === 9) { const D = lazy('g', () => { const s = sc(), x = stomach(); s.add(x); return { s, x }; }); D.x.userData.update(1); look(V(0.5, 0.4, 5), V(-0.1, 0.1, 0)); c = S.render(D.s, cam, o); }
  return c.toDataURL('image/jpeg', 0.95); };
window.ready = true;
