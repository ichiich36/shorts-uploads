import * as THREE from 'three'; import { materials, loadCar } from '/cars_compare/auto.js'; import { canyon } from './canyon.js';
const W = 1080, H = 1920, R = new THREE.WebGLRenderer({ canvas: out, antialias: true, preserveDrawingBuffer: true }); R.setSize(W, H, false); R.toneMapping = THREE.AgXToneMapping; R.toneMappingExposure = .85; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const s = canyon(R), cam = new THREE.PerspectiveCamera(32, W / H, .05, 900);
async function car(m, track, r, cx, lack, dach) { const c = await loadCar('/cars_compare/models/' + m, materials(lack, dach, { glass: .55 }), { track, R: r }); c.userData.inner.visible = false; c.position.x = cx; const g = new THREE.Group(); g.add(c); g.userData = c.userData; return g; }
const A = await car('g25', .826, .391, 1.42, 0x0c0d10, 0x0c0d10), B = await car('lc250', .835, .419, 1.575, 0xe9e9e6, 0x1a1b1d); s.add(A, B);
window.shot = (k, pa, pb, dist = 0) => { A.position.set(...pa); B.position.set(...pb); s.userData.update(0, dist); const [x, y, z, az, el, d, f] = k, a = az * Math.PI / 180, e = el * Math.PI / 180; cam.fov = f; cam.position.set(x + d * Math.cos(e) * Math.cos(a), y + d * Math.sin(e), z + d * Math.cos(e) * Math.sin(a)); cam.lookAt(x, y, z); cam.updateProjectionMatrix(); R.render(s, cam); return out.toDataURL('image/jpeg', .92); };
window.ready = true;
