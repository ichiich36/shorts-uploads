// Body channel: 5 style samples WITHOUT people (Ali 23.12.: "ohne Menschen, nur themenbezogene Stellen, z. B. Hand, Haut").
// Topic: Part 20 "Why you shiver" (cold skin, goosebumps, muscles twitch). t = 0..4 picks the style.
import * as THREE from 'three';
import { Stage, tallFov, V, clamp, lerp, rng, plain, glow, box, cyl, group, mesh, canvasTex, noise2 } from '/tools/cars_look/stage.js';
import { Overlay, COL } from '/tools/cars_look/overlay.js';

const W = 1080, H = 1920, S = new Stage(W, H), O = new Overlay(W, H), cam = new THREE.PerspectiveCamera(34, W / H, 0.01, 200);
await Promise.all([800, 900].map(k => document.fonts.load(`${k} 40px Inter`)));
const look = (p, l, fov = 34) => { cam.fov = tallFov(fov, W, H); cam.position.copy(p); cam.lookAt(l); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };
const r = rng(5);
const bg = (s, stops) => { s.background = canvasTex(64, 512, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); stops.forEach(([o, k]) => q.addColorStop(o, k)); c.fillStyle = q; c.fillRect(0, 0, w, h); }); };
const title = (a, b, col) => { O.text('HOW YOUR BODY WORKS', 490, 70, 30, col, 1, 'center', 800); O.text(a, 490, 125, 62, COL.white); if (b) O.text(b, 490, 185, 40, col); };

// goosebump skin surface: displaced plane, bumps around follicles, fine wrinkles
const FOL = [...Array(140)].map(() => [lerp(-0.5, 0.5, r()), lerp(-0.5, 0.5, r())]);
function skin(size = 1, res = 360, bump = 1, color = 0xe0a68a) {
  const g = new THREE.PlaneGeometry(size, size, res, res); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / size, z = p.getZ(i) / size; let h = 0.0012 * noise2(x * 25, z * 25) + 0.0006 * noise2(x * 140, z * 140) - 0.0012 * Math.max(0, noise2(x * 420, z * 420) - 0.72) * 4;
    h -= 0.0010 * Math.pow(Math.abs(Math.sin((x * 0.8 + z) * 55)), 14) + 0.0007 * Math.pow(Math.abs(Math.sin((x - z * 0.6) * 38)), 14);    // skin lines
    for (const [fx, fz] of FOL) { const d = Math.hypot(x - fx, z - fz); h += bump * 0.012 * Math.exp(-(d * d) / (0.022 * 0.022)); } p.setY(i, h * size); }
  g.computeVertexNormals();
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.5, emissive: 0x5a1c10, emissiveIntensity: 0.25, sheen: 0.6, sheenColor: new THREE.Color(0xffd9c8), sheenRoughness: 0.5, clearcoat: 0.15, clearcoatRoughness: 0.6 });
  return new THREE.Mesh(g, m);
}
function hairs(size, up = 1, col = 0x3a2a20) { const g = group(), m = plain(col, 0.5); for (const [fx, fz] of FOL) { const h = cyl(0.0006 * size, 0.0002 * size, 0.06 * size, m, 0, 0, 0, 6); h.geometry.translate(0, 0.045 * size, 0); h.position.set(fx * size, 0.02 * size, fz * size); h.rotation.set(lerp(1.3, 0.15, up) + (r() - 0.5) * 0.3, r() * 6, 0); g.add(h); } return g; }

// simple hand: palm + capsule fingers (only the hand, no person)
function hand(m) { const g = group(); const palm = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.045, 12, 32), m); palm.scale.set(1.2, 1, 0.42); palm.position.y = 0.0; g.add(palm);
  [[-0.031, 0.083, 0.062, 0.10], [-0.0105, 0.092, 0.072, 0.03], [0.0105, 0.090, 0.068, -0.03], [0.030, 0.078, 0.052, -0.11]].forEach(([x, y, l, a]) => { const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.0082, l, 10, 20), m); f.geometry.translate(0, l / 2, 0); f.position.set(x, y - 0.03, 0); f.rotation.z = a; f.scale.set(1, 1, 0.9); g.add(f); });
  const th = new THREE.Mesh(new THREE.CapsuleGeometry(0.0095, 0.045, 10, 20), m); th.geometry.translate(0, 0.0225, 0); th.position.set(-0.04, -0.02, 0.006); th.rotation.z = 0.95; g.add(th);
  const wr = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.1, 8, 24), m); wr.scale.set(1.05, 1, 0.55); wr.position.y = -0.09; g.add(wr); return g; }

const STY = [
  // K · macro 3D: real-looking skin with goosebumps and hairs standing up, cold blue rim light
  () => { const s = new THREE.Scene(); S.studio(s, [[3, 2, V(-3, 2, 1), 0x9cc4ff, 6], [2, 2, V(3, 3, 2), 0xffe0cc, 3]], 0x101820, 1); bg(s, [[0, '#0c1a2a'], [1, '#05080d']]);
    const k = skin(1, 420, 1); s.add(k, hairs(1, 1)); const L = new THREE.DirectionalLight(0xbfd8ff, 3); L.position.set(-2, 1.2, -1); s.add(L); const F = new THREE.DirectionalLight(0xffe2d0, 1.2); F.position.set(1, 2, 2); s.add(F);
    look(V(0.06, 0.07, 0.26), V(0, 0.004, 0.02), 34); O.begin(S.render(s, cam, { focus: 0.27, blur: 12, aoR: 0.02, exposure: 1.2, bloom: 0.2 }));
    title('WHY YOU SHIVER', 'GOOSEBUMPS UP CLOSE', COL.cyan); O.chip('HAIRS STAND UP', 490, 860, COL.cyan, 1, 0, 42); },
  // L · 3D skin block cut open: layers, hair follicle with tiny muscle, vessels, red cut faces like the car close-ups
  () => { const s = new THREE.Scene(); S.studio(s, [[4, 2, V(0, 4, 2), 0xffffff, 4], [3, 3, V(-4, 2, 3), 0xbfd8ff, 3], [3, 3, V(4, 2, 3), 0xffd2a0, 2]], 0x2a3038, 0.9); bg(s, [[0, '#2b3a4f'], [1, '#0f141b']]);
    const g = group(); s.add(g); const top = skin(0.6, 240, 0.8); top.position.y = 0.0; g.add(top);
    const lay = [[0.012, 0xd8957c, 'epi'], [0.10, 0xd9727a, 'derm'], [0.12, 0xf0d07a, 'fat']]; let y = 0; lay.forEach(([h, c]) => { const b = box(0.6, h, 0.6, plain(c, 0.6, 0, { emissive: c, emissiveIntensity: 0.05 }), 0, y - h / 2, 0); g.add(b); y -= h; });
    for (let i = 0; i < 40; i++) g.add(mesh(new THREE.SphereGeometry(0.018 + r() * 0.012, 16, 12), plain(0xf5dc8a, 0.4), lerp(-0.28, 0.28, r()), -0.17 - r() * 0.05, 0.3 - r() * 0.03));
    const tube = (pts, rad, col) => g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), 60, rad, 12), plain(col, 0.35, 0, { emissive: col, emissiveIntensity: 0.25 })));
    tube([[-0.3, -0.07, 0.29], [-0.1, -0.05, 0.3], [0.1, -0.08, 0.29], [0.3, -0.06, 0.3]], 0.008, 0xd21f2f); tube([[-0.3, -0.09, 0.29], [-0.05, -0.1, 0.3], [0.15, -0.09, 0.29], [0.3, -0.1, 0.3]], 0.007, 0x2f55c8);
    const fol = cyl(0.012, 0.007, 0.1, plain(0xb4604e, 0.5), 0.05, -0.05, 0.27); fol.rotation.z = 0.35; g.add(fol); const hr = cyl(0.002, 0.001, 0.12, plain(0x2a1c14, 0.4), 0.06, 0.04, 0.27); hr.rotation.z = 0.12; g.add(hr);
    const mus = cyl(0.006, 0.006, 0.07, plain(0xff3a2a, 0.4, 0, { emissive: 0xff8a2a, emissiveIntensity: 0.9 }), 0.09, -0.06, 0.28); mus.rotation.z = -0.9; g.add(mus);
    g.add(box(0.6, 0.232, 0.002, plain(0xc8281e, 0.6, 0, { transparent: true, opacity: 0.25 }), 0, -0.116, 0.301)); g.add(hairs(0.6, 1));
    g.rotation.y = 0.45; look(V(0.42, 0.25, 0.75), V(0, -0.07, 0), 34); O.begin(S.render(s, cam, { focus: 0.88, blur: 7, aoR: 0.04, exposure: 1.15, bloom: 0.25 }));
    title('WHY YOU SHIVER', 'SKIN, CUT OPEN', COL.orange); const p = O.at(mus, cam); O.chip('TINY MUSCLE PULLS THE HAIR', 490, 860, COL.orange, 1, 0, 36, p); },
  // M · thermal camera: a hand in heat colours, fingertips cold, numbers on screen
  () => { const s = new THREE.Scene(); s.background = new THREE.Color(0x050510);
    const m = new THREE.ShaderMaterial({ vertexShader: 'varying vec3 vW; varying vec3 vN; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: 'varying vec3 vW; varying vec3 vN; vec3 pal(float t){ t=clamp(t,0.,1.); vec3 a=vec3(0.02,0.0,0.15), b=vec3(0.45,0.0,0.6), c=vec3(0.95,0.25,0.1), d=vec3(1.,0.85,0.2), e=vec3(1.,1.,0.9); return t<.25?mix(a,b,t/.25):t<.5?mix(b,c,(t-.25)/.25):t<.75?mix(c,d,(t-.5)/.25):mix(d,e,(t-.75)/.25);} void main(){ float t = 0.80 - (vW.y+0.05)*2.4 + 0.10*vN.z - 0.15*(1.-abs(vN.z)); gl_FragColor = vec4(pal(t),1.); }' });
    const h = hand(m); h.scale.setScalar(2.2); h.position.y = -0.05; s.add(h); look(V(0, 0.08, 1.15), V(0, 0.08, 0), 30); O.begin(S.render(s, cam, { focus: 0.6, blur: 5, aoR: 0, exposure: 1, bloom: 0.4, threshold: 0.9 }));
    O.raw(g => { const q = g.createLinearGradient(0, 1500, 0, 600); ['#05001f', '#7a0099', '#f2401a', '#ffd633', '#ffffe6'].forEach((c, i) => q.addColorStop(i / 4, c)); g.fillStyle = q; g.fillRect(990, 600, 36, 900); g.font = '700 30px Inter'; g.fillStyle = '#fff'; g.fillText('95 °F', 900, 620); g.fillText('68 °F', 900, 1500); for (let y = 0; y < H; y += 4) { g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, y, W, 1); } });
    title('WHY YOU SHIVER', 'THERMAL CAMERA', COL.yellow); O.chip('FINGERS COOL FIRST', 490, 860, COL.blue, 1, 0, 42); },
  // N · microscope: muscle fibres in false colour, shallow focus, scale bar
  () => { const s = new THREE.Scene(); S.studio(s, [[3, 3, V(0, 4, 2), 0xffffff, 3], [3, 3, V(-4, 1, 2), 0x60c0ff, 3]], 0x050a10, 1); bg(s, [[0, '#04121a'], [1, '#000000']]);
    const g = group(); s.add(g); for (let i = 0; i < 26; i++) { const pts = [...Array(6)].map((_, k) => V(lerp(-0.6, 0.6, k / 5), (i % 6) * 0.045 - 0.12 + 0.01 * Math.sin(k + i), Math.floor(i / 6) * -0.05 + 0.01 * Math.cos(k * 1.3 + i)));
      const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.02, 20), new THREE.MeshPhysicalMaterial({ color: i % 5 === 0 ? 0xff5a8a : 0xd04870, roughness: 0.35, clearcoat: 0.6, emissive: 0x401020, emissiveIntensity: 0.4 })); g.add(tube);
      for (let k = 0; k < 24; k++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.0205, 0.0016, 6, 24), plain(0xffd0e0, 0.4)); const p = new THREE.CatmullRomCurve3(pts).getPoint(k / 24); ring.position.copy(p); ring.rotation.y = Math.PI / 2; g.add(ring); } }
    for (let i = 0; i < 18; i++) g.add(mesh(new THREE.SphereGeometry(0.012, 12, 8), plain(0x63e0ff, 0.2, 0, { emissive: 0x2ab0ff, emissiveIntensity: 1.2 }), lerp(-0.4, 0.4, r()), lerp(-0.1, 0.15, r()), 0.04));
    look(V(0.25, 0.12, 0.45), V(0, 0, -0.1), 34); O.begin(S.render(s, cam, { focus: 0.5, blur: 16, aoR: 0.03, exposure: 1.1, bloom: 0.5, threshold: 1.1 }));
    O.raw(g2 => { const gr = g2.createRadialGradient(540, 960, 300, 540, 960, 900); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.85)'); g2.fillStyle = gr; g2.fillRect(0, 0, W, H); g2.fillStyle = '#fff'; g2.fillRect(120, 1560, 220, 8); g2.font = '700 30px Inter'; g2.fillText('10 µm', 180, 1610); });
    title('WHY YOU SHIVER', 'MUSCLE UNDER THE MICROSCOPE', COL.teal); O.chip('FIBRES TWITCH 10× A SECOND', 490, 860, COL.teal, 1, 0, 38); },
  // O · glass hand: see-through hand on dark blue, glowing muscles inside that twitch
  () => { const s = new THREE.Scene(); S.studio(s, [[4, 3, V(0, 3, 3), 0xbfe0ff, 4], [2, 3, V(-4, 1, -2), 0x60a0ff, 5], [2, 3, V(4, 1, -2), 0xff9a60, 3]], 0x0a1424, 1); bg(s, [[0, '#0d2747'], [1, '#03070d']]);
    const gm = new THREE.MeshPhysicalMaterial({ color: 0xcfe8ff, roughness: 0.08, transmission: 0.95, thickness: 0.05, ior: 1.4, transparent: true, opacity: 0.35, clearcoat: 1, depthWrite: false });
    const h = hand(gm); h.scale.setScalar(2.2); s.add(h);
    const mm = plain(0xff3a3a, 0.35, 0, { emissive: 0xff5030, emissiveIntensity: 1.3 }); for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.0045, 0.05, 6, 12), mm); m.position.set(lerp(-0.026, 0.026, i / 6), 0.0, 0); m.rotation.z = lerp(0.25, -0.25, i / 6); h.add(m); }
    const tm = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.035, 6, 12), mm); tm.position.set(-0.03, -0.012, 0.004); tm.rotation.z = 0.9; h.add(tm);
    const bone = plain(0xf2efe6, 0.5); [[-0.031, 0.083, 0.062, 0.10], [-0.0105, 0.092, 0.072, 0.03], [0.0105, 0.090, 0.068, -0.03], [0.030, 0.078, 0.052, -0.11]].forEach(([x, y, l, a]) => { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.0028, l * 0.9, 6, 10), bone); b.geometry.translate(0, l / 2, 0); b.position.set(x, y - 0.035, 0); b.rotation.z = a; h.add(b); });
    h.position.y = -0.05; look(V(0.10, 0.10, 1.1), V(0, 0.08, 0), 30); O.begin(S.render(s, cam, { focus: 1.1, blur: 6, aoR: 0.02, exposure: 1.15, bloom: 0.5, threshold: 1.0 }));
    title('WHY YOU SHIVER', 'SEE-THROUGH HAND', COL.cyan); O.chip('MUSCLES MAKE HEAT', 490, 860, COL.red, 1, 0, 44); },
];
window.renderFrame = t => { STY[Math.round(t)](); return O.url(); };
window.ready = true;
