import * as THREE from 'three'; import { materials, loadCar } from '/cars_compare/auto.js'; import { studio } from './studio.js';
const W = 1080, H = 1920, R = new THREE.WebGLRenderer({ canvas: out, antialias: true, preserveDrawingBuffer: true }); R.setSize(W, H, false); R.toneMapping = THREE.AgXToneMapping; R.toneMappingExposure = 1.1; R.shadowMap.enabled = true; R.shadowMap.type = THREE.VSMShadowMap;
const s = studio(R), cam = new THREE.PerspectiveCamera(30, W / H, .05, 200);
async function car(m, track, r, cx, lack, dach) { const c = await loadCar('/cars_compare/models/' + m, materials(lack, dach, { glass: .55 }), { track, R: r }); c.userData.inner.visible = false; c.position.x = cx; const g = new THREE.Group(); g.add(c); g.traverse(q => { if (q.isMesh && q.material.clearcoat) { q.material.envMapIntensity = 2.2; q.material.roughness = Math.min(q.material.roughness, .26); } }); return g; }
const A = await car('g25', .826, .391, 1.42, 0x0c0d10, 0x0c0d10), B = await car('lc250', .835, .419, 1.575, 0xe9e9e6, 0x1a1b1d);
s.add(A, B);
window.shot = (k, pa, pb) => { A.position.set(...pa[0]); A.rotation.y = pa[1]; B.position.set(...pb[0]); B.rotation.y = pb[1]; const [x, y, z, az, el, d, f] = k, a = az * Math.PI / 180, e = el * Math.PI / 180; cam.fov = f; cam.position.set(x + d * Math.cos(e) * Math.cos(a), y + d * Math.sin(e), z + d * Math.cos(e) * Math.sin(a)); cam.lookAt(x, y, z); cam.updateProjectionMatrix(); R.render(s, cam); return out.toDataURL('image/jpeg', .92); };
window.ready = true;
