// Example car of the series since 22.12.2026: mid-size SUV without a brand (Ali). Model: modell/suv.py. Same interface as car(): group, body, wheels, lights(), roll().
// Forward = +x, up = y, wheels at x = 1.35 / -1.35. Load once per page: await loadSuv()
import * as THREE from 'three';
import { clamp, plain, mat, mesh, group, noise2, tex, canvasTex, shadowy } from './stage.js';
import { wheel, R as WR } from './wheel.js';
export const SUV = { R: 0.360, AX: [1.35, -1.35], TRACK: 0.795, K: 0.360 / WR,
  // seats for dummy.js (scale 0.90): d.drive(t, SUV.SEAT.driver), d.sit(t, SUV.SEAT.passenger / rearL / rearR); add d.group to car.group
  SEAT: { driver: { hip: [-0.24, 0.85, -0.37], wheel: [0.13, 1.06, -0.37], r: 0.175, tilt: 0.358, lean: -0.40, feet: { R: { p: [0.38, 0.62, -0.27], pitch: 0.55 }, L: { p: [0.30, 0.60, -0.47], pitch: 0.3 } } }, passenger: { hip: [-0.24, 0.85, 0.37], lean: -0.40, feet: { R: { p: [0.32, 0.60, 0.46], pitch: 0.25 }, L: { p: [0.29, 0.60, 0.28], pitch: 0.25 } } } } };
let RAW = null;
export async function loadSuv(url = '/tools/cars_look/modell/suv') {
  if (RAW) return; const meta = await (await fetch(url + '.json')).json(), buf = await (await fetch(url + '.bin')).arrayBuffer();
  RAW = meta.map(m => { let o = m.off; const v = new Float32Array(buf, o, m.nv * 3); o += m.nv * 12; const q = new Int16Array(buf, o, m.nv * 3); o = (o + m.nv * 6 + 3) & ~3; const a = new Uint8Array(buf, o, m.nv); o = (o + m.nv + 3) & ~3; const f = new Uint32Array(buf, o, m.nf * 3);
    const p = new Float32Array(m.nv * 3), n = new Float32Array(m.nv * 3), c = new Float32Array(m.nv * 3);
    for (let i = 0; i < m.nv * 3; i += 3) { p[i] = v[i] + SUV.AX[0]; p[i + 1] = v[i + 2]; p[i + 2] = -v[i + 1]; n[i] = q[i] / 32767; n[i + 1] = q[i + 2] / 32767; n[i + 2] = -q[i + 1] / 32767; c[i] = c[i + 1] = c[i + 2] = 0.06 + 0.94 * Math.pow(a[i / 3] / 255, 1.35); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setIndex(new THREE.BufferAttribute(f, 1)); return { name: m.name, mat: m.mat, g }; });
}
const plateTex = () => canvasTex(512, 132, (q, w, h) => { q.fillStyle = '#eef0ec'; q.fillRect(0, 0, w, h); q.strokeStyle = '#27407e'; q.lineWidth = 6; q.strokeRect(8, 8, w - 16, h - 16); q.fillStyle = '#27407e'; q.font = '900 92px Inter, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('HCW 026', w / 2, h / 2 + 6); });
function materials(paint, frost) {
  const P = (c, r, m = 0, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, vertexColors: true, ...x }), L = (c, x = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.42, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, vertexColors: true, ...x });
  const M = { paint: L(new THREE.Color(...paint.map(v => v / 255)).convertSRGBToLinear(), { metalness: 0.15 }), gloss: L(0x08090a, { roughness: 0.3 }), black: P(0x0c0d0f, 0.5), clad: P(0x1d1e21, 0.75), seam: P(0x07080a, 0.9), dark: P(0x1b1d20, 0.7, 0.3), interior: P(0x4a4038, 0.8), steel: P(0xb9bcbd, 0.38, 0.75), gun: P(0x55585c, 0.35, 0.85), chrome: P(0xf2f4f5, 0.10, 1), silver: P(0xb4b8bb, 0.35, 0.7), cast: P(0x8b8f93, 0.5, 0.7), spring: P(0xc23a2e, 0.45, 0.2),
    red: L(0xa50f12, { emissive: 0xff1a10, emissiveIntensity: 0 }), tailglow: P(0xff5a4a, 0.4, 0, { emissive: 0xff2214, emissiveIntensity: 0 }), led: P(0xf4f7fa, 0.25, 0, { emissive: 0xfff4e2, emissiveIntensity: 0.15 }), screen: P(0x0a1420, 0.2, 0, { emissive: 0x1c4a72, emissiveIntensity: 0.35 }),
    engine: P(0x9a9fa3, 0.45, 0.8), glow: P(0xffb347, 0.5, 0, { emissive: 0xff7a1a, emissiveIntensity: 0.9 }), turbo: P(0xd9743a, 0.4, 0.6, { emissive: 0x6a2205, emissiveIntensity: 0.6 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x0c1213, roughness: 0.03, transparent: true, opacity: 0.62, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.3, side: THREE.DoubleSide, depthWrite: false }) };
  if (frost > 0) M.glass.onBeforeCompile = s => { s.uniforms.fT = { value: tex('frost', 'c', 1) }; s.uniforms.fK = { value: frost };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 oP;').replace('#include <begin_vertex>', '#include <begin_vertex>\noP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 oP; uniform sampler2D fT; uniform float fK; float fF;').replace('#include <map_fragment>', '#include <map_fragment>\nfF = fK * (.25 + .75 * texture2D(fT, vec2(oP.x * 1.1 + oP.z * .4, oP.y * 1.3 + oP.z)).r); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.72, .80, .90), fF); diffuseColor.a = mix(diffuseColor.a, 1., fF);').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .7, fF);'); };
  // cabin side of the painted shell: dark trim instead of body colour; the closing sheet at belt height (y 1.06) is left out, so laps and footwell are visible
  M.paint.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 iP, iN;').replace('#include <begin_vertex>', '#include <begin_vertex>\niP = position; iN = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 iP, iN; float iK;').replace('#include <color_fragment>', `iK = step(-2.25, iP.x) * step(iP.x, iP.y < .93 ? .92 : .52) * step(.5, iP.y) * step(abs(iP.z), .86) * step(0., dot(normalize(iN), vec3(-.6, 1.3, 0.) - iP));
      if (iK > .5 && iP.y > 1.04 && iP.y < 1.085 && iN.y > .5) discard; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.030, .029, .030), iK);\n#include <color_fragment>`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .85, iK);').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat *= 1. - iK;\n#endif'); };
  return M;
}
const UNDER = /^(frame|arm|hub|damper|coil|shaft|exh$|tank)/, ROOFY = /^(body|cabin|glass|pano|spoiler|mirror$|band)/;
function blanket(src, xr, snow, sm) {     // snow on everything that faces up, with a soft irregular rim
  const s = src.attributes, N = s.position.count, id = new Int32Array(N), key = new Map(), pos = [], nor = []; for (let i = 0; i < N; i++) { const k = `${Math.round(s.position.getX(i) * 2000)},${Math.round(s.position.getY(i) * 2000)},${Math.round(s.position.getZ(i) * 2000)}`; let j = key.get(k); if (j === undefined) { key.set(k, j = pos.length / 3); pos.push(s.position.getX(i), s.position.getY(i), s.position.getZ(i)); nor.push(0, 0, 0); } nor[j * 3] += s.normal.getX(i); nor[j * 3 + 1] += s.normal.getY(i); nor[j * 3 + 2] += s.normal.getZ(i); id[i] = j; }
  const n = pos.length / 3, P = new Float32Array(n * 3), uv = new Float32Array(n * 2), K = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], L = Math.hypot(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]) + 1e-6, ny = nor[i * 3 + 1] / L, ns = noise2(x * 6 + 20, z * 6 + 9) * 0.5 + noise2(x * 17, z * 17 + 40) * 0.3 + noise2(x * 41, z * 41) * 0.2;
    const k = K[i] = clamp((ny - xr + (ns - 0.5) * 0.22) / 0.10), d = -0.03 + (0.03 + snow * (0.022 + 0.045 * ns)) * Math.pow(k, 0.7); P[i * 3] = x + nor[i * 3] / L * d * 0.4; P[i * 3 + 1] = y + d; P[i * 3 + 2] = z + nor[i * 3 + 2] / L * d * 0.4; uv[i * 2] = x; uv[i * 2 + 1] = z; }
  const ix = src.index.array, keep = []; for (let i = 0; i < ix.length; i += 3) { const a = id[ix[i]], b = id[ix[i + 1]], c = id[ix[i + 2]]; if (a !== b && b !== c && a !== c && K[a] + K[b] + K[c] > 0) keep.push(a, b, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(keep); g.computeVertexNormals(); return new THREE.Mesh(g, sm);
}
/* o.paint [r,g,b]; o.snow 0..1; o.frost 0..1; o.glass opacity of the windows (0.62 tinted, 0.30 when a dummy sits inside); the rest goes to wheel() (cut, rim, sensor, brake).
   xray(k): 0 = normal, 1 = body like tinted glass, engine, drivetrain and suspension visible. part(name) gives a mesh for labels and highlights. */
export function suv(o = {}) {
  if (!RAW) throw new Error('await loadSuv() first'); const { paint = [178, 22, 28], snow = 0, frost = 0, glass = 0.62, ...wo } = o, M = materials(paint, frost), g = group(), body = group(), under = group(), inner = group(); g.add(body); body.add(under, inner);
  const pl = plain(0xffffff, 0.45, 0, { map: plateTex() }), parts = {}; M.glass.opacity = glass;
  for (const r of RAW) { if (r.mat === 'plate') { const s = r.name === 'plate' ? 1 : -1, q = mesh(new THREE.BoxGeometry(0.31, 0.080, 0.012), pl, SUV.AX[0] + (s > 0 ? 0.912 : -3.644), s > 0 ? 0.54 : 0.78, 0); q.rotation.y = s * Math.PI / 2; body.add(q); continue; }
    const m = new THREE.Mesh(r.g, M[r.mat]); if (!M[r.mat]) throw new Error('material ' + r.mat); m.name = r.name; if (r.mat === 'glass') m.renderOrder = 2; parts[r.name] = m; (r.name[0] === '_' ? inner : UNDER.test(r.name) ? under : body).add(m); }
  if (snow > 0) { const sm = new THREE.MeshStandardMaterial({ color: 0xf3f7fd, normalMap: tex('snow', 'n', 1), roughness: 0.8 }); sm.normalScale.set(0.6, 0.6); for (const r of RAW) if (ROOFY.test(r.name)) { const b = blanket(r.g, r.name === 'body' ? 0.80 : r.name === 'glass' ? 0.93 : 0.84, snow, sm); if (b.geometry.index.count) { b.name = 'snow'; body.add(b); } } }
  // steering wheel turns around its column: steer(a), a > 0 = to the left, same angle as in dummy.drive
  const sw = group(), ax = new THREE.Vector3(Math.cos(0.358), -Math.sin(0.358), 0); sw.position.set(0.13, 1.06, -0.37); body.add(sw); parts.steer.position.set(-0.13, -1.06, 0.37); sw.add(parts.steer);
  const wheels = SUV.AX.flatMap((x, i) => [1, -1].map(s => { const w = wheel({ ...wo }), k = group(w.group), h = group(k); k.scale.set(SUV.K, SUV.K, SUV.K * 1.04); if (s < 0) w.group.rotation.y = Math.PI; h.position.set(x, SUV.R - 0.004, s * SUV.TRACK); h.userData = { front: i === 0, side: s, wheel: w }; g.add(h); return h; }));
  shadowy(g); for (const k of ['glass', 'lampglass']) parts[k].castShadow = false; inner.visible = false;
  const skin = ['paint', 'gloss', 'black', 'clad', 'seam', 'interior', 'silver', 'gun', 'dark'], xray = k => { inner.visible = k > 0.01; body.children.forEach(m => { if (!m.isMesh) return; if (m.name === 'snow') { m.visible = k < 0.5; return; } m.castShadow = k < 0.5 && m.material !== M.glass; });
    for (const n of skin) { const m = M[n]; m.transparent = k > 0.01; m.opacity = 1 - k * (n === 'paint' ? 0.93 : 0.95); m.depthWrite = k < 0.5; m.needsUpdate = true; } M.glass.opacity = glass * (1 - 0.8 * k); };
  // inner uses its own copies, so the engine never fades with the skin
  const own = {}; inner.traverse(m => { if (m.isMesh && skin.some(n => M[n] === m.material)) m.material = own[m.material.uuid] ??= m.material.clone(); }); under.traverse(m => { if (m.isMesh && skin.some(n => M[n] === m.material)) m.material = own[m.material.uuid] ??= m.material.clone(); });
  return { group: g, body, under, inner, wheels, parts, mats: M, xray, R: SUV.R,
    lights: k => { M.led.emissiveIntensity = 0.15 + 0.8 * k; M.tailglow.emissiveIntensity = 0.8 * k; M.red.emissiveIntensity = 0.12 * k; }, brake: k => { M.red.emissiveIntensity = 1.4 * k; M.tailglow.emissiveIntensity = 0.5 + 3 * k; },
    steer: a => sw.quaternion.setFromAxisAngle(ax, -a),
    roll: (d, steer = 0) => wheels.forEach(h => { h.userData.wheel.spin.rotation.z = -d / SUV.R * h.userData.side; if (h.userData.front) h.rotation.y = steer; }) };
}
