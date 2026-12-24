import * as THREE from 'three';
export const C = { bg: 0xe9e4da, old: 0x3f93b5, neu: 0xb88a4e };
// Studio-Umgebung: Lichtwannen, damit der Lack echte Lichtkanten bekommt
export function studioEnv(renderer, k = 1) {
  const s = new THREE.Scene(); const add = (w, h, d, x, y, z, v, c = 0xffffff) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(v) })); m.position.set(x, y, z); s.add(m); return m; };
  const room = new THREE.Mesh(new THREE.SphereGeometry(30, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 p;void main(){float h=p.y;vec3 g=vec3(.34,.31,.28);vec3 w=vec3(.50,.50,.52);vec3 t=vec3(.30,.31,.34);vec3 c=mix(g,w,smoothstep(-.06,.02,h));c=mix(c,t,smoothstep(.1,.8,h));gl_FragColor=vec4(c*${k.toFixed(2)},1.);}` })); s.add(room);
  add(16, .1, 5, 0, 13, 0, 5.5 * k); add(14, 3.2, .1, 0, 8, 13, 3.2 * k, 0xfff1de); add(14, 2.2, .1, 0, 7, -13, 2.2 * k, 0xdfeaff); add(.1, 5, 5, 14, 6, 3, 3.0 * k); add(.1, 5, 4, -14, 6, -3, 2.0 * k, 0xe4ecff);
  const g = new THREE.PMREMGenerator(renderer); const t = g.fromScene(s, 0.012, .1, 100).texture; g.dispose(); return t;
}
export function materials(paint, roof, o = {}) {
  const P = (c, r, m = 0, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...x });
  const L = (c, x = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: .42, metalness: 0, clearcoat: 1, clearcoatRoughness: .05, ...x });
  return { paint: L(paint, o.paint), roof: L(roof), white: L(0xefece2), black: P(0x0c0d0f, .45), gloss: L(0x08090a, { roughness: .3 }), clad: P(0x1b1c1e, .72), rubber: P(0x17181a, .82), seam: P(0x07080a, .9), dark: P(0x1d1f22, .6, .3), interior: P(0x2a2420, .8),
    steel: P(0xb9bcbd, .38, .75), alu: P(0xc3c6c9, .3, .9), gun: P(0x55585c, .35, .85), chrome: P(0xf2f4f5, .08, 1), silver: P(0xa9adb0, .42, .6), cast: P(0x7b7f83, .55, .7), spring: P(0x2f3338, .5, .6), amber: L(0xf08a12), red: L(0xb3160f), rot: L(0xb3160f), blau: L(0x1c69c4), lens: new THREE.MeshPhysicalMaterial({ color: 0xf4f7f8, roughness: .12, metalness: .55, clearcoat: 1, clearcoatRoughness: .03, emissive: 0xfff2d6, emissiveIntensity: .12 }), led: P(0xffffff, .3, 0, { emissive: 0xffffff, emissiveIntensity: 1.6 }),
    glas_klar: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .02, metalness: 0, transparent: true, opacity: .16, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 1.4, side: THREE.DoubleSide, depthWrite: false }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x0d1412, roughness: .03, metalness: 0, transparent: true, opacity: o.glass ?? .55, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 1.3, side: THREE.DoubleSide, depthWrite: false }),
    engine: P(0x8d9296, .45, .8), engred: P(o.engine ?? 0x9aa0a4, .4, .5), glow: P(0xffb347, .5, 0, { emissive: 0xff7a1a, emissiveIntensity: .9 }), emotor: P(0x1fae8b, .4, .2, { emissive: 0x0b7a5f, emissiveIntensity: .6 }), turbo: P(0xd9743a, .4, .6, { emissive: 0x6a2205, emissiveIntensity: .6 }) };
}
const cache = {}, KLAR = new Set(['glass', 'glas_klar']);
async function raw(url) { return cache[url] ??= (async () => [await (await fetch(url + '.json')).json(), await (await fetch(url + '.bin')).arrayBuffer()])(); }
/** Laedt ein Modell. Koordinaten: Datei x vorne/y links/z oben -> three x vorne/y oben/z rechts. Gruppe: body (Karosserie), chassis, wheels[4] (drehbar), inner (Motor, versteckt). */
export async function loadCar(url, mats, len) {
  const [meta, buf] = await raw(url); const g = new THREE.Group(), body = new THREE.Group(), chassis = new THREE.Group(), inner = new THREE.Group(), wheels = {}; g.add(body, chassis, inner);
  const under = /^(frame|axle|leaf|shaft|coil|arm|hub|exh|tank|damper|sway)/;
  for (const m of meta) {
    let o = m.off; const v = new Float32Array(buf.slice(o, o += m.nv * 12)), q = new Int16Array(buf.slice(o, o += m.nv * 6)); o = (o + 3) & ~3; const a = new Uint8Array(buf.slice(o, o += m.nv)); o = (o + 3) & ~3; const f = new Uint32Array(buf.slice(o, o + m.nf * 12));
    const p = new Float32Array(m.nv * 3), n = new Float32Array(m.nv * 3), c = new Float32Array(m.nv * 3); let ctr = [0, 0, 0];
    const w = m.name.match(/^wheel_(..)_/); if (w) { let lo = [9, 9, 9], hi = [-9, -9, -9]; for (let i = 0; i < m.nv; i++) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], v[i * 3 + k]); hi[k] = Math.max(hi[k], v[i * 3 + k]); } ctr = [(lo[0] + hi[0]) / 2, 0, (lo[2] + hi[2]) / 2]; }
    for (let i = 0; i < m.nv; i++) { p[i * 3] = v[i * 3] - ctr[0]; p[i * 3 + 1] = v[i * 3 + 2] - ctr[2]; p[i * 3 + 2] = -v[i * 3 + 1]; n[i * 3] = q[i * 3] / 32767; n[i * 3 + 1] = q[i * 3 + 2] / 32767; n[i * 3 + 2] = -q[i * 3 + 1] / 32767; const s = Math.pow(a[i] / 255, 1.35); c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = .06 + .94 * s; }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(p, 3)); G.setAttribute('normal', new THREE.BufferAttribute(n, 3)); G.setAttribute('color', new THREE.BufferAttribute(c, 3)); G.setIndex(new THREE.BufferAttribute(f, 1));
    const mat = mats[m.mat]; if (!mat) console.error('Material fehlt', m.mat); mat.vertexColors = !KLAR.has(m.mat); const M = new THREE.Mesh(G, mat); M.name = m.name; M.castShadow = !KLAR.has(m.mat); M.receiveShadow = !KLAR.has(m.mat); if (KLAR.has(m.mat)) M.renderOrder = 2;
    if (w) { if (!wheels[w[1]]) { const W = wheels[w[1]] = new THREE.Group(); W.userData.spin = new THREE.Group(); W.add(W.userData.spin); W.position.set(ctr[0], ctr[2], 0); W.userData.z = 0; g.add(W); } wheels[w[1]].userData.spin.add(M); M.userData.wheel = 1; }
    else (m.name[0] === '_' ? inner : under.test(m.name) ? chassis : body).add(M);
  }
  for (const k in wheels) { const W = wheels[k], z = (k[1] === 'l' ? -1 : 1) * len.track; for (const M of W.userData.spin.children) M.geometry.translate(0, 0, -z); W.position.z = z; }
  g.userData = { body, chassis, inner, wheels, mats, R: len.R }; return g;
}
