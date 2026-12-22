// test bench: node render.mjs tools/cars_look/demo/wheel.js /tmp/out 0,1,2
import * as THREE from 'three';
import { Stage, V, loadTextures, mat, floor, sunLight, spot, box } from '../stage.js';
import { wheel } from '../wheel.js';
await loadTextures('/tools/cars_look/tex');
const S = new Stage(980, 940), cam = new THREE.PerspectiveCamera(30, 1, 0.05, 900);
const scenes = [{}, { cut: [0.25, Math.PI - 0.25] }, { cut: [0, Math.PI * 2], sensor: true, brake: false }].map(o => {
  const s = new THREE.Scene(); S.sky(s, { env: 0.9 }); sunLight(s, V(-0.5, 0.6, 0.7), 0xffe4c0, 3.4, 1.6);
  s.add(floor(-6, 6, -6, 6, mat('asphalt', { rep: 0.9 }))); const w = wheel(o); w.group.position.y = 0.333; s.add(w.group); return s; });
window.renderFrame = t => { cam.position.set(0.55, 0.62, 1.35); cam.lookAt(0, 0.33, 0); if (t >= 3) { cam.position.set(0.25, 0.75, 0.55); cam.lookAt(0, 0.54, 0); }
  return S.render(scenes[Math.min(2, Math.floor(t))], cam, { focus: 1.5, blur: 6, aoR: 0.12 }).toDataURL('image/jpeg', 0.94); };
window.ready = true;
