// Test bench 2 for the models of Part 22: node tools/cars_look/render.mjs tools/body_look/pruef2.js <folder> 0,1,2,3,4
import * as THREE from 'three';
import { Stage, tallFov, V, spot, loadTextures } from '/tools/cars_look/stage.js';
import { belly } from '/tools/body_look/bauch.js'; import { gutTube } from '/tools/body_look/darmrohr.js'; import { smoothMuscle } from '/tools/body_look/glattmuskel.js'; import { library, sign, drum, drumstick, classroom, bed, stand } from '/tools/body_look/bibliothek.js';
await loadTextures('/tools/cars_look/tex'); const W = 1080, H = 1920, S = new Stage(W, H), cam = new THREE.PerspectiveCamera(34, W / H, 0.05, 200), T = {}, lazy = (k, f) => T[k] ??= f();
const look = (p, l, f = 34) => { cam.fov = tallFov(f, W, H); cam.position.copy(p); cam.lookAt(l); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };
const sc = () => { const s = new THREE.Scene(); s.background = new THREE.Color(0x2a2022); S.studio(s, [[8, 5, V(0, 8, 3), 0xfff0dc, 3.6], [5, 6, V(-8, 3, 5), 0xbfe0ff, 3.0], [5, 5, V(8, 2, 4), 0xffc090, 2.8]], 0x3a2a28, 0.9); spot(s, V(-3, 5.5, 5), V(0, 0.3, 0), 0xfff0dc, 210, 0.55); return s; };
const lib = () => lazy('lib', () => { const s = new THREE.Scene(); library(S, s); const B = belly(); B.group.position.y = 4.95; s.add(B.group); const st = stand(6.6); s.add(st); const q = sign(); q.position.set(-2.5, 0, 2.2); q.rotation.y = 0.3; s.add(q); return { s, B, st, q }; });
window.renderFrame = t => { const i = Math.round(t); let c; const o = { focus: 9, blur: 0, aoR: 0.14, exposure: 1.05, bloom: 0.32, threshold: 1.35 };
  if (i === 0) { const q = lib(); q.B.update(1, { open: 0 }); look(V(2.2, 4.6, 13), V(0, 3.6, 0), 38); c = S.render(q.s, cam, { ...o, focus: 13, blur: 9 }); }
  if (i === 1) { const q = lib(); q.B.update(1, { fill: 1, waves: [[0.62, 0.45]] }); look(V(1.5, 5.6, 7.5), V(0, 5.0, 0)); c = S.render(q.s, cam, { ...o, focus: 7.5, blur: 9 }); }
  if (i === 2) { const G = lazy('g', () => { const s = sc(), G = gutTube(); s.add(G.group); return { s, G }; }); G.G.update(1, { waves: [[-0.3, 0.72]], crumbs: 1, broom: 1 }); look(V(1.2, 0.9, 4.6), V(0.1, 0, 0)); c = S.render(G.s, cam, o); }
  if (i === 3) { const G = lazy('m', () => { const s = sc(), G = smoothMuscle(); s.add(G.group); return { s, G }; }); G.G.update(1, { pace: 1, wave: 1 }); look(V(0.9, 0.5, 5.2), V(0, 0, 0)); c = S.render(G.s, cam, o); }
  if (i === 4) { const G = lazy('d', () => { const s = new THREE.Scene(); library(S, s); const a = drum(), b = drum({ stuffed: true, col: 0x1c4c9a }); a.group.position.set(-1.2, 0.85, 0); b.group.position.set(1.2, 0.85, 0); s.add(a.group, b.group); const x = classroom(), y = bed(); x.position.set(-1.3, 3, -1); y.position.set(1.3, 3, -1); s.add(x, y); return s; }); look(V(0.6, 4.4, 9), V(0, 2.7, 0), 38); c = S.render(G, cam, { ...o, focus: 9, blur: 6 }); }
  return c.toDataURL('image/jpeg', 0.95); };
window.ready = true;
