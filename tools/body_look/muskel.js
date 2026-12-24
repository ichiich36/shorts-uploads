// Muscle bundle cut open (Body Part 20 "Why you shiver"): sheath with fibre lines, painted cut face with fascicles, tendon, heat sprites.
//   const m = muscle(); scene.add(m.group); m.update(t, { shake: 0..1, heat: 0..1, glow: 0..1 })   axis = x, about 0.7 long, radius 0.16
import * as THREE from 'three';
import { V, lerp, rng, plain, box, cyl, group, mesh, canvasTex, shadowy } from '/tools/cars_look/stage.js';
import { softTex } from '/tools/cars_look/klima.js';

export function muscle({ R = 0.16, L = 0.7 } = {}) { const g = group(), inner = group(); g.add(inner);
  const face = canvasTex(1024, 1024, (c, w, h) => { const r = rng(4); c.fillStyle = '#f3e3dc'; c.beginPath(); c.arc(w / 2, h / 2, w / 2, 0, 7); c.fill(); c.fillStyle = '#b8303a'; c.beginPath(); c.arc(w / 2, h / 2, w / 2 - 14, 0, 7); c.fill();
    for (let i = 0; i < 46; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * (w / 2 - 90), x = w / 2 + Math.cos(a) * d, y = h / 2 + Math.sin(a) * d, q = 50 + r() * 40; c.fillStyle = '#f0d2c8'; c.beginPath(); c.arc(x, y, q + 5, 0, 7); c.fill(); c.fillStyle = `hsl(${352 + r() * 8},${58 + r() * 12}%,${38 + r() * 8}%)`; c.beginPath(); c.arc(x, y, q, 0, 7); c.fill();
      for (let k = 0; k < 40; k++) { const b = r() * 6.28, e = Math.sqrt(r()) * (q - 6); c.fillStyle = 'rgba(255,190,190,.35)'; c.beginPath(); c.arc(x + Math.cos(b) * e, y + Math.sin(b) * e, 3 + r() * 3, 0, 7); c.fill(); } }
    for (let i = 0; i < 18; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * (w / 2 - 60); c.fillStyle = i % 2 ? '#c81e2e' : '#3550c0'; c.beginPath(); c.arc(w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d, 6 + r() * 6, 0, 7); c.fill(); } });   // small vessels between the bundles
  const bm = new THREE.MeshPhysicalMaterial({ color: 0xc0404a, roughness: 0.4, clearcoat: 0.6, sheen: 0.5, sheenColor: new THREE.Color(0xffc0c0), emissive: 0xff5020, emissiveIntensity: 0 });
  const body = cyl(R, R, L, bm, 0, 0, 0, 64); body.rotation.z = Math.PI / 2; inner.add(body);
  const lm = plain(0xd8888a, 0.4, 0, { emissive: 0xffa060, emissiveIntensity: 0 }), lines = group(); for (let i = 0; i < 90; i++) { const a = i / 90 * 6.28, m = box(L * 0.98, 0.0012, 0.002, lm); m.position.set(0, Math.cos(a) * (R + 0.0005), Math.sin(a) * (R + 0.0005)); m.rotation.x = a; lines.add(m); } inner.add(lines);
  const fm = new THREE.MeshStandardMaterial({ map: face, roughness: 0.55, emissive: 0x401010, emissiveIntensity: 0.25 }), cap = mesh(new THREE.CircleGeometry(R, 64), fm, L / 2 + 0.001, 0, 0); cap.rotation.y = Math.PI / 2; inner.add(cap);
  const tendon = cyl(0.05, R * 0.9, 0.18, new THREE.MeshPhysicalMaterial({ color: 0xeee6da, roughness: 0.3, clearcoat: 0.7 }), -L / 2 - 0.09, 0, 0, 48); tendon.rotation.z = Math.PI / 2; inner.add(tendon);
  const heat = group(), r = rng(8), H = []; for (let i = 0; i < 70; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex(), color: 0xff9a40, transparent: true, opacity: 0, depthWrite: false })); heat.add(m); H.push([m, lerp(-0.32, 0.32, r()), lerp(-0.12, 0.12, r()), r(), 0.012 + r() * 0.022]); } g.add(heat);
  shadowy(inner);
  return { group: g, cap, body,
    update(t, { shake = 0, heat: hk = 0, glow = 0 } = {}) {
      const f = Math.sin(t * 2 * Math.PI * 9) * 0.6 + Math.sin(t * 2 * Math.PI * 13.7) * 0.4;           // twitching, about 10 times a second
      inner.position.set(0, 0.006 * shake * f, 0.004 * shake * Math.sin(t * 71)); inner.scale.set(1 - 0.03 * shake * (0.5 + 0.5 * f), 1 + 0.035 * shake * (0.5 + 0.5 * f), 1 + 0.035 * shake * (0.5 + 0.5 * f));
      bm.emissiveIntensity = 0.35 * hk + 0.5 * glow; lm.emissiveIntensity = (0.4 + 0.6 * Math.abs(f)) * shake * 0.8 + 0.6 * glow;
      for (const [m, x, z, p, s] of H) { const u = (t * 0.45 + p) % 1; m.position.set(x + 0.02 * Math.sin(t * 3 + p * 9), R + 0.01 + 0.32 * u, z); m.scale.setScalar(s * (0.6 + u)); m.material.opacity = 0.55 * hk * Math.sin(Math.PI * u); } } };
}
