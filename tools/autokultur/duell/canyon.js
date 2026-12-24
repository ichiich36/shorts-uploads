// Stilisierter roter Canyon (Ali 24.12.2026, Inspirationsbild "Stylized Environment"): Sandpiste entlang x, geschichtete Felswaende, Bueschel, Akazien, Felsbrocken, Wolken.
// Schnittstelle wie orte.js: s.userData.update(t, weg). Strecke wiederholt sich alle P m.
import * as THREE from 'three'; import { noise } from '/cars_compare/welt.js';
const P = 160, rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(9173), S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const FURT = 40;   // Wasserdurchfahrt bei x = FURT (Mitte), 0.5 m tief
export function hoehe(x, z) { const d = Math.abs(z), xf = Math.abs(x - FURT), furt = -.55 * (1 - S(5, 9, xf + Math.max(0, Math.abs(z) - 9) * .6)), w = S(17, 30, d + noise(x / 9, z / 9, P / 9) * 4);
  let h = w * (16 + noise(x / 18, z / 18, P / 18) * 14 + noise(x / 5, z / 5, P / 5) * 3); h = h > 2 ? Math.floor(h / 3.2) * 3.2 + S(.55, 1, (h / 3.2) % 1) * 3.2 : h;   // Terrassen
  return h + furt * (1 - w) + (1 - w) * (noise(x / 6, z / 6, P / 6) * .5 * S(3.5, 9, d) + noise(x / 1.3, z / 1.3, P / 1.3) * .04 * S(3, 4.5, d)); }
export function canyon(R) {
  const s = new THREE.Scene(), roll = new THREE.Group(); s.add(roll);
  // Himmel
  const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 p;void main(){float h=max(p.y,0.);vec3 c=mix(vec3(.80,.90,.98),vec3(.27,.55,.90),pow(h,.6));gl_FragColor=vec4(c,1.);}' })); s.add(sky);
  // Gelaende als Kacheln (3 x P), Farbe nach Hoehe: Sand, Rotfels mit dunklen Baendern
  const geo = new THREE.PlaneGeometry(P, 120, 320, 240).rotateX(-Math.PI / 2), pos = geo.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), h = hoehe(x, z); pos.setY(i, h); const d = Math.abs(z), n = noise(x / 3, z / 3) * .12;
    if (h < 1.2) { const track = 1 - S(2.6, 4.2, d); c.setRGB(.80 + n, .55 + n * .8, .32 + n * .5).lerp(new THREE.Color(.62, .40, .24), track * .6); }
    else { const band = Math.sin(h * 2.1 + noise(x / 7, h / 3) * 2) * .5 + .5; c.setRGB(.70 + n, .22 + band * .09 + n * .4, .10 + n * .2).multiplyScalar(.78 + band * .28); if ((h % 3.2) > 2.9) c.multiplyScalar(1.12); }
    col.set([c.r, c.g, c.b], i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); const nonIdx = geo.toNonIndexed(); nonIdx.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, flatShading: true });
  for (const k of [-1, 0, 1]) { const m = new THREE.Mesh(nonIdx, mat); m.position.x = k * P; m.receiveShadow = m.castShadow = true; roll.add(m); }
  // Wasser der Furt: leicht spiegelnd, tuerkis, mit hellem Rand
  const wasser = new THREE.MeshPhysicalMaterial({ color: 0x3f9fb5, roughness: .08, metalness: 0, transmission: 0, transparent: true, opacity: .82, clearcoat: 1 });
  for (const k of [-1, 0, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(16, 24).rotateX(-Math.PI / 2), wasser); w.position.set(FURT + k * P, -.18, 0); w.receiveShadow = true; roll.add(w); }
  // Pflanzen und Steine (instanziert, gleiche Verteilung je Kachel)
  const busch = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.5, 1), new THREE.MeshStandardMaterial({ color: 0x8a9a3c, roughness: .9, flatShading: true }), 900);
  const stamm = new THREE.InstancedMesh(new THREE.CylinderGeometry(.08, .14, 1, 6), new THREE.MeshStandardMaterial({ color: 0x5a3e2a, roughness: .9 }), 90), krone = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 6).scale(1, .35, 1), new THREE.MeshStandardMaterial({ color: 0x6f8a2e, roughness: .85, flatShading: true }), 90);
  const stein = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.6, 0), new THREE.MeshStandardMaterial({ color: 0xb0603a, roughness: .9, flatShading: true }), 300);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = (x, y, z) => new THREE.Vector3(x, y, z); let nb = 0, nt = 0, ns = 0;
  for (const k of [-1, 0, 1]) { const r = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(4242);
    for (let i = 0; i < 300; i++) { const x = (r() - .5) * P, z = (r() < .5 ? -1 : 1) * (4.5 + r() * 13), h = hoehe(x, z); if (h > 1.5 || h < -.1) continue; const sc = .5 + r() * .9; M.compose(V(x + k * P, h + .15 * sc, z), Q.setFromEuler(E.set(0, r() * 6, 0)), V(sc * 1.3, sc * .8, sc * 1.3)); busch.setMatrixAt(nb++, M); }
    for (let i = 0; i < 30; i++) { const x = (r() - .5) * P, z = (r() < .5 ? -1 : 1) * (6 + r() * 10), h = hoehe(x, z); if (h > 1.5) continue; const hh = 2 + r() * 1.5; M.compose(V(x + k * P, h + hh / 2, z), Q.identity(), V(1, hh, 1)); stamm.setMatrixAt(nt, M); M.compose(V(x + k * P, h + hh, z), Q.setFromEuler(E.set(0, r() * 6, 0)), V(1.8 + r(), 1, 1.8 + r())); krone.setMatrixAt(nt++, M); }
    for (let i = 0; i < 100; i++) { const x = (r() - .5) * P, z = (r() < .5 ? -1 : 1) * (4 + r() * 14), h = hoehe(x, z); const sc = .3 + r() * 1.2; M.compose(V(x + k * P, h + sc * .2, z), Q.setFromEuler(E.set(r() * 3, r() * 3, r() * 3)), V(sc, sc * .7, sc)); stein.setMatrixAt(ns++, M); } }
  for (const [I, n] of [[busch, nb], [stamm, nt], [krone, nt], [stein, ns]]) { I.count = n; I.castShadow = I.receiveShadow = true; roll.add(I); }
  // Wolken: weiche Kugelhaufen
  const wm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xffffff, emissiveIntensity: .35 });
  for (let i = 0; i < 14; i++) { const g = new THREE.Group(), x = (rnd() - .5) * 500, z = -150 - rnd() * 150, y = 60 + rnd() * 50; for (let j = 0; j < 6; j++) { const b = new THREE.Mesh(new THREE.SphereGeometry(6 + rnd() * 7, 12, 8), wm); b.position.set(j * 7 - 18 + rnd() * 4, rnd() * 4, rnd() * 5); g.add(b); } g.position.set(x, y, z); s.add(g); }
  // Licht: warme Sonne von schraeg vorn, blauer Himmel als Fuelllicht
  const sun = new THREE.DirectionalLight(0xfff0d8, 2.4); sun.position.set(30, 45, 25); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, near: 1, far: 140 }); sun.shadow.bias = -.0005; s.add(sun, sun.target);
  s.add(new THREE.HemisphereLight(0xa9cdf5, 0xa0502c, .55)); s.fog = new THREE.Fog(0xd8e4ee, 90, 320);
  const e = new THREE.Scene(); e.add(sky.clone()); const eg = new THREE.Mesh(new THREE.PlaneGeometry(800, 800).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xb06a42 })); eg.position.y = -1; e.add(eg); const pm = new THREE.PMREMGenerator(R); s.environment = pm.fromScene(e, .03).texture; pm.dispose();
  s.userData = { update(t, dist) { roll.position.x = -(((dist % P) + P) % P); }, light: sun, hoehe }; return s;
}
