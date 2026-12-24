// Blood vessel under the microscope, cut open lengthwise (Body Part 20): wall with muscle ring layer, red blood cells flowing.
//   const v = vessel(); scene.add(v.group); v.update(t, { narrow: 0..1, flow: 0..1, glow: 0..1 })   axis = x, about 3 long, radius 0.5
import * as THREE from 'three';
import { V, lerp, rng, plain, group, mesh, canvasTex, shadowy } from '/tools/cars_look/stage.js';

export function vessel({ L = 3.2, R = 0.5, n = 150 } = {}) { const g = group(), r = rng(3);
  // half pipe wall (back half), inside glossy red-pink, cut edge shows layers: endothelium, muscle ring, outer coat
  const wallTex = canvasTex(1024, 256, (c, w, h) => { c.fillStyle = '#c8505a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { c.strokeStyle = `rgba(255,${140 + r() * 60},${150 + r() * 40},.25)`; c.lineWidth = 2 + r() * 3; const x = r() * w; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + 20, h / 3, x - 20, h * 2 / 3, x + 5, h); c.stroke(); } });
  wallTex.wrapS = wallTex.wrapT = THREE.RepeatWrapping; wallTex.repeat.set(3, 1);
  const wm = new THREE.MeshPhysicalMaterial({ map: wallTex, roughness: 0.32, clearcoat: 0.9, side: THREE.DoubleSide, sheen: 0.4, sheenColor: new THREE.Color(0xffc0c0), emissive: 0xff7030, emissiveIntensity: 0 });
  const ring = new THREE.MeshPhysicalMaterial({ color: 0xd06a5a, roughness: 0.45, clearcoat: 0.4, emissive: 0xff7030, emissiveIntensity: 0 }), outer = plain(0xf0d8c8, 0.6);
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(R, R, L, 72, 1, true, Math.PI / 2, Math.PI), wm); wall.rotation.z = Math.PI / 2; g.add(wall);
  const coat = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.32, R * 1.32, L, 72, 1, true, Math.PI / 2, Math.PI), outer); coat.rotation.z = Math.PI / 2; g.add(coat);
  // muscle rings in the wall (visible on the cut edge and as bands)
  const rg = new THREE.TorusGeometry(R * 1.16, R * 0.11, 10, 48, Math.PI); rg.rotateX(-Math.PI / 2); rg.rotateZ(Math.PI / 2);   // half rings behind the opening (z < 0), axis = x
  const rings = []; for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(rg, ring); m.position.x = lerp(-L / 2 + 0.06, L / 2 - 0.06, i / 25); g.add(m); rings.push(m); }
  // red blood cells: biconcave discs
  const pts = []; for (let i = 0; i <= 16; i++) { const a = i / 16, x = 0.09 * a, y = 0.032 * (0.25 + 1.6 * a * a - 1.2 * a ** 4) * Math.sqrt(Math.max(0, 1 - a * a)) + 0.004; pts.push(new THREE.Vector2(x, y)); }
  const half = new THREE.LatheGeometry(pts, 28), cm = new THREE.MeshPhysicalMaterial({ color: 0xc0101e, roughness: 0.35, clearcoat: 0.6, sheen: 0.5, sheenColor: new THREE.Color(0xff8080) });
  const cells = [...Array(n)].map(() => { const c = group(mesh(half, cm), mesh(half, cm)); c.children[1].rotation.x = Math.PI; c.userData = { u: r(), a: r() * 6.28, d: Math.sqrt(r()) * 0.82, sp: 0.8 + 0.4 * r(), rx: r() * 6, rz: r() * 6 }; g.add(c); return c; });
  shadowy(g);
  return { group: g, R, L,
    update(t, { narrow = 0, flow = 1, glow = 0 } = {}) {
      const k = 1 - 0.45 * narrow; wall.scale.set(k, 1, k); coat.scale.set(lerp(1, 0.8, narrow), 1, lerp(1, 0.8, narrow)); rings.forEach(m => m.scale.set(lerp(1, 1.3, narrow), k, k)); ring.emissiveIntensity = 0.35 * glow; wm.emissiveIntensity = 0.1 * glow;
      const sp = lerp(1, 0.45, narrow) * flow;
      cells.forEach((c, i) => { const q = c.userData, u = ((q.u + t * 0.12 * q.sp * sp) % 1 + 1) % 1, rad = R * k * 0.92 * q.d; c.position.set(lerp(-L / 2, L / 2, u), rad * Math.cos(q.a + t * 0.3), rad * Math.sin(q.a + t * 0.3) * 0.9 - 0.02);
        c.visible = c.position.z < R * 0.15 || true; c.rotation.set(q.rx + t * 0.7, 0, q.rz + t * 0.4); c.scale.setScalar(1); }); } };
}
