// Climate parts for "How Cars Work" (Part 27, windshield fog): fogged glass inside the saloon, HVAC box cut open
// (blower, evaporator, heater core, flap, drain), air and water particles.
//   const f = fogGlass(c); f.set({ fog, clear, wipe, smile })  fog 0..1, clear 0..1 clears from the defrost vent upwards, wipe 0..1 a hand streak (driver side), smile 0..1 a finger-drawn smiley (passenger side)
//   const h = hvac(); h.update(t, { fan, cold, hot, drip, k }); h.glow(name, k); h.at(name) -> world point
import * as THREE from 'three';
import { V, clamp, lerp, rng, mat, plain, glow, box, cyl, group, mesh, shadowy } from './stage.js';

// a second skin on the inside of all windows; fog is drawn in the shader from the car-local position, so it needs no UVs
export function fogGlass(c) {
  const src = c.parts.glass, U = { uFog: { value: 0 }, uClear: { value: 0 }, uWipe: { value: 0 }, uSmile: { value: 0 } };
  const m = new THREE.MeshStandardMaterial({ color: 0xeef2f6, roughness: 0.9, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform float uFog, uClear, uWipe, uSmile; varying vec3 vL;
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }`)
      .replace('#include <alphamap_fragment>', `#include <alphamap_fragment>
{ vec2 q = vec2(vL.z, vL.y + vL.x * 0.5);
  float speck = vn(q * 900.) * 0.55 + vn(q * 260.) * 0.45, cloud = vn(q * 7.) * 0.6 + vn(q * 23.) * 0.4;
  float edge = smoothstep(0.0, 0.25, uFog * 1.25 - (1. - cloud) * 0.35);          // fog grows in patches
  float ws = smoothstep(0.62, 0.50, abs(vL.z)) * smoothstep(-0.05, 0.12, vL.x);   // windshield part (front, glass x 0..0.8, y 1.03..1.35)
  float lift = (vL.y - 1.03) / 0.32 + abs(vL.z) * 0.45;                            // defrost clears from the vent upwards, the middle first
  float cl = ws * smoothstep(lift - 0.10, lift + 0.10, uClear * 1.8 - 0.15);
  float wp = uWipe * ws * (1. - smoothstep(0.07, 0.10, abs(vL.y - 1.16 - 0.025 * sin(vL.z * 9.))) ) * step(-0.60, vL.z) * step(vL.z, -0.60 + uWipe * 0.5);
  vec2 sp = vec2(vL.z - 0.34, vL.y - 1.17); float sr = length(sp), ang = atan(sp.y, sp.x);          // smiley drawn with a finger on the passenger side
  float sm = (1. - smoothstep(0.006, 0.011, abs(sr - 0.075))) * step(ang, -3.1416 + uSmile * 6.2832 * 1.6);
  sm = max(sm, (1. - smoothstep(0.008, 0.013, length(sp - vec2(-0.026, 0.022)))) * step(0.65, uSmile));
  sm = max(sm, (1. - smoothstep(0.008, 0.013, length(sp - vec2(0.026, 0.022)))) * step(0.75, uSmile));
  sm = max(sm, (1. - smoothstep(0.005, 0.009, abs(length(sp - vec2(0., 0.012)) - 0.042))) * step(sp.y, -0.008) * smoothstep(0.80, 1.0, uSmile));
  sm *= ws * step(0.001, uSmile);
  float a = edge * (0.62 + 0.38 * speck) * (1. - cl) * (1. - wp * 0.92) * (1. - sm * 0.9);
  diffuseColor.a *= clamp(a, 0., 1.) * 0.93; }`); };
  const fog = new THREE.Mesh(src.geometry, m); fog.name = 'fog'; fog.renderOrder = 4; fog.scale.setScalar(0.995); fog.position.y = 0.003; c.body.add(fog);
  return { mesh: fog, set({ fog: f = 0, clear = 0, wipe = 0, smile = 0 }) { U.uFog.value = f; U.uClear.value = clear; U.uWipe.value = wipe; U.uSmile.value = smile; fog.visible = f > 0.001; } };
}

// soft round sprite texture
let SOFT = null;
export function softTex() { if (SOFT) return SOFT; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,.75)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return (SOFT = new THREE.CanvasTexture(c)); }

// breath clouds: puff(t) at a mouth, drifting to a target, fading
export function breath(n = 10, color = 0xf2f6fa, seed = 4) { const g = group(), r = rng(seed), P = [...Array(n)].map(() => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex(), transparent: true, depthWrite: false, color })); g.add(m); return [m, r(), r(), r()]; });
  g.userData.update = (t, from, to, size = 0.12, op = 0.35, rate = 0.35) => P.forEach(([m, a, b, c]) => { const u = (t * rate + a) % 1, p = from.clone().lerp(to, u); p.x += (b - 0.5) * 0.12 * u; p.y += (c - 0.5) * 0.08 * u + 0.04 * Math.sin(u * 3); m.position.copy(p); m.scale.setScalar(size * (0.3 + 1.6 * u)); m.material.opacity = op * Math.sin(Math.PI * u); });
  return g; }

// water molecules: small spheres that fly, slow down at the cold glass and stick as droplets
export function molecules(n, box3, seed = 7, color = 0x5ab4ff) { const geo = new THREE.SphereGeometry(1, 14, 10), m = new THREE.InstancedMesh(geo, plain(color, 0.25, 0, { emissive: color, emissiveIntensity: 0.25 }), n), r = rng(seed), P = [...Array(n)].map(() => [r(), r(), r(), r(), r()]), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3();
  m.userData.P = P; m.userData.box = box3; m.userData.set = (i, p, s) => { M4.compose(p, Q, S.setScalar(s)); m.setMatrixAt(i, M4); }; m.frustumCulled = false; return m; }

// fin pack (evaporator or heater core), cut open: thin plates with tubes running through, red cut faces
function finPack(w, h, d, col, tubeCol, nf = 44) { const g = group(), fm = plain(col, 0.35, 0.85), cut = plain(0xc8281e, 0.55, 0.1), tm = plain(tubeCol, 0.3, 0.9);
  for (let i = 0; i < nf; i++) { const y = -h / 2 + (i + 0.5) * h / nf; g.add(box(w, 0.0016, d, fm, 0, y, 0)); }
  const tubes = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const t = cyl(0.009, 0.009, h * 1.02, tm, -w / 2 + (i + 0.5) * w / 4, 0, -d / 4 + j * d / 2, 18); g.add(t); tubes.push(t); }
  g.add(box(w + 0.02, 0.012, d + 0.01, plain(0x6b7079, 0.4, 0.8), 0, h / 2 + 0.006, 0), box(w + 0.02, 0.012, d + 0.01, plain(0x6b7079, 0.4, 0.8), 0, -h / 2 - 0.006, 0));
  const cf = box(w, h, 0.004, cut, 0, 0, d / 2 + 0.002); cf.material = cut.clone(); cf.material.transparent = true; cf.material.opacity = 0.0; g.add(cf);
  g.userData = { tubes, fins: fm }; return g; }

// HVAC box behind the dashboard, cut open along its length. Air enters at x<0, blower, evaporator (cold), flap, heater core (hot), up to the defrost vent.
export function hvac() {
  const g = group(), shell = plain(0x2a2d33, 0.55, 0.1), cutM = plain(0xc8281e, 0.6, 0.05), glows = {};
  const L = 0.86, H = 0.36, D = 0.26;
  // back wall and floor/ceiling, front open (cut): red cut rims show where we sliced
  g.add(box(L, H, 0.012, shell, 0, 0, -D / 2), box(L, 0.012, D, shell, 0, -H / 2, 0), box(L * 0.62, 0.012, D, shell, -L * 0.19, H / 2, 0));
  for (const [x, y, w, h] of [[0, -H / 2, L, 0.016], [-L * 0.19, H / 2, L * 0.62, 0.016], [-L / 2, 0, 0.016, H]]) g.add(box(w, h, 0.012, cutM, x, y, D / 2));
  // defrost duct rising at the end
  const duct = group(); duct.add(box(0.012, 0.32, D, shell, 0.30, 0.34, 0), box(0.012, 0.32, D, shell, 0.43, 0.34, 0), box(0.14, 0.32, 0.012, shell, 0.365, 0.34, -D / 2)); duct.add(box(0.012, 0.32, 0.012, cutM, 0.30, 0.34, D / 2), box(0.012, 0.32, 0.012, cutM, 0.43, 0.34, D / 2)); g.add(duct);
  g.add(box(0.012, H, D, shell, L / 2, 0, 0));
  // blower: squirrel-cage wheel
  const fan = group(), fb = plain(0x15171a, 0.5, 0.2); fan.position.set(-0.30, -0.02, 0); for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2, b = box(0.006, 0.030, D * 0.8, fb, Math.cos(a) * 0.10, Math.sin(a) * 0.10, 0); b.rotation.z = a + 0.5; fan.add(b); }
  fan.add(cyl(0.11, 0.11, 0.008, fb, 0, 0, -D * 0.4, 48).rotateX(Math.PI / 2), cyl(0.03, 0.03, D * 0.85, plain(0x8a9099, 0.3, 0.9), 0, 0, 0, 24).rotateX(Math.PI / 2)); g.add(fan);
  const motor = cyl(0.05, 0.05, 0.08, plain(0x3b3f46, 0.4, 0.7), -0.30, -0.02, -D / 2 - 0.05, 32); motor.rotation.x = Math.PI / 2; g.add(motor);
  // evaporator (aluminium, frosty) and heater core (copper)
  const evap = finPack(0.10, H * 0.86, D * 0.86, 0xb9c4cf, 0x8fb7d9); evap.position.set(-0.06, 0, 0); g.add(evap);
  const core = finPack(0.08, H * 0.62, D * 0.86, 0xc77a45, 0xb4592a, 34); core.position.set(0.20, -0.06, 0); g.add(core);
  const flap = box(0.006, 0.13, D * 0.86, plain(0x50555d, 0.5, 0.3)); flap.geometry.translate(0, 0.065, 0); flap.position.set(0.12, -0.03, 0); g.add(flap);
  // drain: tray under the evaporator and a pipe out
  g.add(box(0.13, 0.01, D * 0.9, plain(0x1d2024, 0.5, 0.2), -0.06, -H / 2 + 0.02, 0)); const pipe = cyl(0.012, 0.012, 0.22, plain(0x15171a, 0.6), -0.06, -H / 2 - 0.11, 0, 16); g.add(pipe);
  glows.coil = evap.userData.fins; glows.core = core.userData.fins; glows.fan = fb;
  // particles: air (white/blue/orange) through the box, water drops on the evaporator, drops falling from the pipe
  const air = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false }), 160); air.frustumCulled = false; g.add(air);
  const water = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), plain(0x4aa8ff, 0.15, 0, { emissive: 0x2a78d0, emissiveIntensity: 0.5, transparent: true, opacity: 0.9 }), 90); water.frustumCulled = false; g.add(water);
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), plain(0x6cc0ff, 0.1, 0, { emissive: 0x2a78d0, emissiveIntensity: 0.4 }), 6); drops.frustumCulled = false; g.add(drops);
  const r = rng(11), A = [...Array(160)].map(() => [r(), r(), r()]), Wt = [...Array(90)].map(() => [r(), r(), r(), r()]), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), Sc = new THREE.Vector3(), col = new THREE.Color();
  const path = (u, b, c) => { // inlet -> fan -> evap -> (core) -> duct up
    if (u < 0.25) return V(-0.42 + u / 0.25 * 0.12, lerp(-0.12, 0.12, b), lerp(-0.1, 0.1, c));
    if (u < 0.7) return V(lerp(-0.30, 0.26, (u - 0.25) / 0.45), lerp(-0.14, 0.14, b), lerp(-0.1, 0.1, c));
    return V(lerp(0.33, 0.40, b), lerp(0.12, 0.52, (u - 0.7) / 0.3), lerp(-0.1, 0.1, c)); };
  shadowy(g); air.castShadow = water.castShadow = false;
  g.userData.update = (t, { fan: fs = 1, cold = 1, hot = 0, drip = 0, moist = 1, airK = 1 } = {}) => {
    fan.rotation.z = -t * 9 * fs; flap.rotation.z = lerp(0.9, 0, hot);
    A.forEach(([a, b, c], i) => { const u = (t * 0.22 * fs + a) % 1, p = path(u, b, c), x = p.x; let s = 0.006 * airK * (u > 0.02 && u < 0.98 ? 1 : 0);
      col.setRGB(1, 1, 1); if (x > -0.11 && u < 0.7) col.lerp(new THREE.Color(0x7cc4ff), cold); if ((x > 0.16 || u >= 0.7) && hot > 0) col.lerp(new THREE.Color(0xffa040), hot); air.setColorAt(i, col);
      M4.compose(p, Q, Sc.setScalar(s)); air.setMatrixAt(i, M4); });
    air.instanceMatrix.needsUpdate = true; if (air.instanceColor) air.instanceColor.needsUpdate = true;
    Wt.forEach(([a, b, c, d], i) => { const u = (t * 0.18 + a) % 1, y = lerp(-0.14, 0.14, b), z = lerp(-0.1, 0.1, c); let p, s;
      if (u < 0.5) { p = V(lerp(-0.36, -0.115, u / 0.5), y, z); s = 0.007 * moist; } else { const k = (u - 0.5) / 0.5; p = V(-0.112 + 0.004 * d, y - k * k * (y + 0.16) * drip, z); s = (0.006 + 0.004 * k) * moist; }
      M4.compose(p, Q, Sc.setScalar(s)); water.setMatrixAt(i, M4); }); water.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 6; i++) { const u = (t * 0.7 + i / 6) % 1; M4.compose(V(-0.06, -H / 2 - 0.22 - u * 0.45, 0), Q, Sc.setScalar(drip * 0.009 * (u < 0.95 ? 1 : 0))); drops.setMatrixAt(i, M4); } drops.instanceMatrix.needsUpdate = true; };
  g.userData.glow = (name, k) => { const m = glows[name]; if (!m) return; m.emissive = new THREE.Color(0xff8a2a); m.emissiveIntensity = 0.9 * k; };
  g.userData.parts = { fan, evap, core, flap, pipe, duct };
  return g;
}
