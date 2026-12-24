// Northbound 307 look test 2: own cinematic style. CC0 characters (Kayque Rotondo, "Low Poly Characters: Rigged & Animated", CC0)
// with recoloured clothes + own props, soft shadows, warm lamps vs. cold night, bloom, grain. ?shot=1..4
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
const SHOT = +(new URLSearchParams(location.search).get('shot') || 1);
const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1); renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0a1222); scene.fog = new THREE.FogExp2(0x0e1628, 0.035);
const camera = new THREE.PerspectiveCamera(50, W / H, 0.02, 120); scene.add(camera);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u, ease = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const toon = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0, ...o });
const noOutline = m => m;
function add(geo, m, pos = [0, 0, 0], parent = scene, rot = [0, 0, 0], sc) { const x = new THREE.Mesh(geo, m); x.position.set(...pos); x.rotation.set(...rot); if (sc) x.scale.set(...sc); x.castShadow = x.receiveShadow = !m.isMeshBasicMaterial; parent.add(x); return x; }
const G = (parent = scene, pos = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...pos); parent.add(g); return g; };
const box = (w, h, d, r = 0.03) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.2, h / 2.2, d / 2.2));
const cyl = (a, b, h, s = 28) => new THREE.CylinderGeometry(a, b, h, s);
const sph = (r, s = 32) => new THREE.SphereGeometry(r, s, Math.round(s * .75));
const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 8, 20);
function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function textTex(lines, w, h, bg, fg, px, font = 'bold', border) {
  return tex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); if (border) { g.strokeStyle = border; g.lineWidth = h * .06; g.strokeRect(g.lineWidth, g.lineWidth, w - 2 * g.lineWidth, h - 2 * g.lineWidth); }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => { const [s, p, c] = Array.isArray(l) ? l : [l, px, fg]; g.font = `${font} ${p}px Georgia, serif`; g.fillStyle = c; g.fillText(s, w / 2, h * (i + .5) / lines.length); }); });
}
const woodT = tex(512, 512, (g, w, h) => { let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; g.fillStyle = '#5a3420'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 8; i++) { g.fillStyle = `hsl(22,${42 + r() * 10}%,${20 + r() * 7}%)`; g.fillRect(0, i * 64, w, 62); g.fillStyle = '#1c0f08'; g.fillRect(0, i * 64 + 62, w, 2);
    for (let k = 0; k < 30; k++) { g.strokeStyle = `rgba(20,8,2,${0.12 + r() * 0.18})`; g.beginPath(); const y = i * 64 + r() * 60; g.moveTo(0, y); g.bezierCurveTo(w / 3, y + r() * 6 - 3, 2 * w / 3, y + r() * 6 - 3, w, y); g.stroke(); } } });
woodT.wrapS = woodT.wrapT = THREE.RepeatWrapping;
const velT = tex(256, 256, (g, w, h) => { let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; g.fillStyle = '#2c6a4c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '140,210,170'},${r() * 0.07})`; g.fillRect(r() * w, r() * h, 2, 2); } for (let x = 0; x < w; x += 32) { g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(x, 0, 3, h); } });
velT.wrapS = velT.wrapT = THREE.RepeatWrapping;
// ---------------- carriage: x across (-1.45..1.45), y up, z along (+3 .. -9.6); POV seat at x=-0.75, z=0 facing -z
const CW = 2.9, CH = 2.6, ZB = 3.2, ZF = -9.6;
const C = {
  wall: toon(0xffffff, { map: woodT, roughness: .55 }), wallLo: toon(0xc8a890, { map: woodT, roughness: .6 }), cream: toon(0xd8ccb0), seat: toon(0xffffff, { map: velT, roughness: .95 }), seatDk: toon(0x245e42), floor: toon(0x4a3020, { roughness: .9 }), rug: toon(0x7a2420, { roughness: 1 }),
  brass: toon(0xc89a3e, { metalness: .85, roughness: .3 }), metal: toon(0xb8bcc4, { metalness: .9, roughness: .25 }), dark: toon(0x2a2a30), red: toon(0xd8302e), glass: new THREE.MeshPhysicalMaterial({ color: 0x0b1424, roughness: 0.05, metalness: 0.2, clearcoat: 1, transparent: true, opacity: 0.75 }),
};
add(new THREE.PlaneGeometry(CW, ZB - ZF), C.floor, [0, 0, (ZB + ZF) / 2], scene, [-Math.PI / 2, 0, 0]);
add(new THREE.PlaneGeometry(0.9, ZB - ZF), C.rug, [0, 0.005, (ZB + ZF) / 2], scene, [-Math.PI / 2, 0, 0]);
add(new THREE.PlaneGeometry(CW, ZB - ZF), C.cream, [0, CH, (ZB + ZF) / 2], scene, [Math.PI / 2, 0, 0]);
// ceiling lamps
const lampMeshes = [];
for (const z of [1.2, -2.0, -5.2, -8.2]) { add(cyl(0.16, 0.16, 0.04), C.brass, [0, CH - 0.02, z]); lampMeshes.push(add(sph(0.12), new THREE.MeshBasicMaterial({ color: 0xffe0a8 }), [0, CH - 0.1, z], scene, [0, 0, 0], [1, .6, 1])); }
// side walls with windows every 1.6 m; right wall has the door at z in [-0.75, 0.75]
const DOOR = { z0: -0.75, z1: 0.75 };
const winStrips = [];
for (const s of [-1, 1]) {
  const x = s * CW / 2;
  for (let k = 2; k >= -5; k--) {
    const zc = k * 1.6, z = zc + 0.8, isDoor = s === 1 && k === 0;
    if (isDoor) continue;
    add(box(0.1, 0.95, 1.6, .01), C.wallLo, [x, 0.475, zc]);
    add(box(0.1, 0.75, 1.6, .01), C.wall, [x, CH - 0.375, zc]);
    add(box(0.12, 0.9, 0.24, .02), C.wall, [x, 1.4, z]); if (k === -5) add(box(0.12, 0.9, 0.24, .02), C.wall, [x, 1.4, zc - 0.8]);
    add(box(0.16, 0.06, 1.6, .02), C.brass, [x - s * 0.04, 0.97, zc]);
    const g = add(new THREE.PlaneGeometry(1.36, 0.9), C.glass, [x + s * 0.03, 1.4, zc], scene, [0, -s * Math.PI / 2, 0]); winStrips.push(g);
    for (const k of [0, 1]) add(cyl(0.014, 0.014, 1.5, 10), C.brass, [x - s * (0.14 + k * 0.12), 2.08, zc], scene, [Math.PI / 2, 0, 0]);
  }
}
// door frame + sliding panels
add(box(0.14, 2.25, 0.12), C.wall, [CW / 2, 1.12, DOOR.z1 + 0.06]); add(box(0.14, 2.25, 0.12), C.wall, [CW / 2, 1.12, DOOR.z0 - 0.06]);
add(box(0.14, 0.4, 1.7), C.wall, [CW / 2, 2.45, 0]);
const doorL = add(box(0.06, 2.1, 0.75, .02), toon(0x8a5a36), [CW / 2 + 0.01, 1.08, 0.375]), doorR = add(box(0.06, 2.1, 0.75, .02), toon(0x8a5a36), [CW / 2 + 0.01, 1.08, -0.375]);
for (const d of [doorL, doorR]) add(new THREE.PlaneGeometry(0.4, 0.6), C.glass, [-0.035, 0.45, 0], d, [0, -Math.PI / 2, 0]);
const doorLamp = add(sph(0.05), new THREE.MeshBasicMaterial({ color: 0x551010 }), [CW / 2 - 0.08, 2.32, 0]);
// end walls
for (const [z, s] of [[ZF, 1], [ZB, -1]]) {
  add(box(CW, CH, 0.1, .01), C.wall, [0, CH / 2, z]);
  add(box(0.8, 2.1, 0.06, .02), toon(0x8a5a36), [0, 1.05, z + s * 0.06]);
  add(new THREE.PlaneGeometry(0.4, 0.5), C.glass, [0, 1.45, z + s * 0.1], scene, [0, s > 0 ? 0 : Math.PI, 0]);
}
// carriage sign + loudspeaker on the front end wall
add(new THREE.PlaneGeometry(0.5, 0.28), new THREE.MeshBasicMaterial({ map: textTex([['CARRIAGE', 40, '#2a1a10'], ['3', 120, '#9a1f1a']], 256, 160, '#e8d8a8', '#000', 40) }), [0.75, 2.3, ZF + 0.06]);
const pa = G(scene, [-0.7, 2.3, ZF + 0.08]);
add(box(0.55, 0.36, 0.12, .05), toon(0xece6da), [0, 0, 0], pa);
for (let i = 0; i < 5; i++) add(box(0.3, 0.025, 0.02, .01), C.red, [-0.06, 0.12 - i * 0.06, 0.065], pa);
const paLight = add(sph(0.035), new THREE.MeshBasicMaterial({ color: 0x661111 }), [0.19, 0.0, 0.065], pa);
const paGlow = new THREE.PointLight(0xff3030, 0, 2.5, 2); paGlow.position.set(-0.7, 2.2, ZF + 0.4); scene.add(paGlow);
// benches facing each other; pair centres every 3.2 m
const SEATS = [];
function bench(x, z, f) { // f=-1 faces -z (back toward +z)
  add(box(1.0, 0.14, 0.52, .06), C.seat, [x, 0.5, z]); add(box(1.0, 0.8, 0.14, .07), C.seat, [x, 0.95, z - f * 0.3]);
  add(box(1.04, 0.42, 0.56, .03), C.wallLo, [x, 0.21, z]); SEATS.push({ x, z, f });
}
for (let zc = 0; zc > ZF + 1; zc -= 3.2) for (const x of [-0.78, 0.78]) {
  if (x > 0 && zc === 0) continue;                // door side opposite you stays free
  bench(x, zc, -1); bench(x, zc - 1.45, 1);
}
bench(-0.78, 1.6, 1); // behind you (back to back)
// ---------------- outside: tunnel/night strips while moving, Hollow Vale platform when stopped
const outside = G(scene);
const platform = G(scene);
add(box(4, 0.4, 30, .02), toon(0x6c7380), [3.7, -0.35, -3], platform);
add(box(0.2, 0.06, 30, .01), toon(0xd8c040), [1.8, -0.13, -3], platform);
const post = toon(0x22252c);
add(cyl(0.05, 0.07, 3.2), post, [3.4, 1.4, -1.6], platform); add(box(0.3, 0.4, 0.3, .05), post, [3.4, 3.05, -1.6], platform);
add(sph(0.12), new THREE.MeshBasicMaterial({ color: 0xffd890 }), [3.4, 3.0, -1.6], platform);
const gas = new THREE.PointLight(0xffb060, 10, 10, 1.4); gas.position.set(3.2, 2.8, -1.6); platform.add(gas);
add(new THREE.PlaneGeometry(1.8, 0.42), new THREE.MeshBasicMaterial({ map: textTex([['HOLLOW VALE', 72, '#f2ead2']], 512, 120, '#1e3a2c', '#fff', 72, 'bold', '#d8c040') }), [4.6, 2.4, 0.4], platform, [0, -Math.PI / 2, 0]);
for (const z of [-0.5, 1.3]) add(cyl(0.035, 0.035, 2.4), post, [4.62, 1.1, z], platform);
const clockT = tex(256, 256, (g) => { g.fillStyle = '#f4efe2'; g.beginPath(); g.arc(128, 128, 122, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = '#111'; g.stroke(); g.fillStyle = '#111';
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.fillRect(128 + Math.sin(a) * 98 - 4, 128 - Math.cos(a) * 98 - 10, 8, 20); }
  const hd = (a, L, w) => { g.save(); g.translate(128, 128); g.rotate(a); g.fillRect(-w / 2, -L, w, L); g.restore(); }; hd((3 + 7 / 60) / 12 * 6.283, 58, 12); hd(7 / 60 * 6.283, 92, 8); });
add(new THREE.CircleGeometry(0.32, 40), new THREE.MeshBasicMaterial({ map: clockT }), [3.36, 2.35, -1.38], platform, [0, -Math.PI / 2, 0]);
const fogM = (new THREE.MeshBasicMaterial({ color: 0x8fa2bc, transparent: true, opacity: 0.12, depthWrite: false, map: tex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, '#fff'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }) }));
const fogCards = [];
for (let i = 0; i < 18; i++) { const m = add(new THREE.PlaneGeometry(4, 1.6), fogM, [2.6 + (i % 6) * 0.9, 0.2 + (i % 3) * 0.7, -6 + i * 0.8], platform, [0, -Math.PI / 2, 0]); fogCards.push(m); }
// moving posts outside (both sides) for the "train is moving" feeling
const posts = [];
for (let i = 0; i < 8; i++) for (const s of [-1, 1]) posts.push(add(box(0.25, 4, 0.25, .02), toon(0x1a2238), [s * 2.6, 1.4, 0], outside));

// ---------------- lights: amber lamps inside, cold moon outside
scene.add(new THREE.HemisphereLight(0x8090b8, 0x2a1c14, 0.45));
const moon = new THREE.DirectionalLight(0x6f8cc8, 0.8); moon.position.set(6, 6, -2); moon.target.position.set(0, 0, -2); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048);
Object.assign(moon.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 0.5, far: 30 }); scene.add(moon, moon.target);
const lampL = [];
for (const z of [1.2, -2.0, -5.2, -8.2]) { const L = new THREE.PointLight(0xffb870, 5, 6.5, 1.6); L.position.set(0, 2.3, z); L.castShadow = z > -3; L.shadow.mapSize.set(1024, 1024); L.shadow.bias = -0.003; scene.add(L); lampL.push(L); }
// ---------------- characters
const loader = new GLTFLoader(), tl = new THREE.TextureLoader();
async function person(file, texFile, opts = {}) {
  const g = await loader.loadAsync('models/' + file + '.glb'); const o = g.scene; scene.add(o);
  let mesh; o.traverse(n => { if (n.isMesh || n.isSkinnedMesh) { mesh = n; n.castShadow = n.receiveShadow = true; n.frustumCulled = false; } });
  if (texFile) { const t = await tl.loadAsync(texFile); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; mesh.material.map = t; }
  else { mesh.material.map.magFilter = THREE.LinearFilter; mesh.material.map.minFilter = THREE.LinearMipmapLinearFilter; mesh.material.map.generateMipmaps = true; mesh.material.map.needsUpdate = true; }
  mesh.material.roughness = 0.8; mesh.material.metalness = 0;
  const mx = new THREE.AnimationMixer(o); const clips = Object.fromEntries(g.animations.map(a => [a.name, a]));
  const bones = {}; o.traverse(n => { if (n.isBone) bones[n.name] = n; });
  const p = { o, mesh, bones, mx, clips, play(name, t) { mx.stopAllAction(); const a = mx.clipAction(clips[name]); a.play(); mx.setTime(t % clips[name].duration); },
    morph(name, v) { const d = mesh.morphTargetDictionary; if (d && d[name] !== undefined) mesh.morphTargetInfluences[d[name]] = v; } };
  if (opts.scale) o.scale.setScalar(opts.scale);
  return p;
}
const con = await person('rival_team_owner_augusto', 'tex/conductor.png');
const marta = await person('crowd_spectator_old_woman_navy_blazer', 'tex/marta.png');
const ivy = await person('co_driver_fiona', 'tex/ivy.png', { scale: 0.7 });
const pas = [await person('crowd_spectator_man_gray_jacket'), await person('crowd_spectator_woman_purple_jacket'), await person('crowd_spectator_man_red_shirt_cap'), await person('crowd_spectator_old_man_straw_hat')];
// conductor props: peaked cap, brass lantern in the right hand, coat buttons
const head = con.bones['Cabeca'], handR = con.bones['Mao_D'];
console.log(Object.keys(con.bones).join(','));
const capG = G(head, [0, 0.262, -0.005]); capG.scale.setScalar(1.08); add(cyl(0.125, 0.118, 0.085), toon(0x232838), [0, 0, 0], capG); add(cyl(0.12, 0.12, 0.02), toon(0x111111), [0, -0.035, 0], capG);
add(cyl(0.1, 0.1, 0.012), toon(0x0c0c0c, { roughness: .3 }), [0, -0.045, 0.085], capG, [0.3, 0, 0], [1, 1, .65]); add(box(0.05, 0.03, 0.01, .004), C.brass, [0, 0.0, 0.122], capG);
const lantern = G(handR, [0, -0.2, 0.0]);
add(cyl(0.065, 0.075, 0.03), C.brass, [0, -0.11, 0], lantern); add(cyl(0.05, 0.065, 0.045), C.brass, [0, 0.11, 0], lantern); add(new THREE.TorusGeometry(0.045, 0.007, 8, 20), C.brass, [0, 0.17, 0], lantern);
add(cyl(0.055, 0.055, 0.19, 20), new THREE.MeshBasicMaterial({ color: 0xffc870, transparent: true, opacity: .55 }), [0, 0, 0], lantern);
add(sph(0.025), new THREE.MeshBasicMaterial({ color: 0xfff2c0 }), [0, 0, 0], lantern, [0, 0, 0], [1, 1.7, 1]);
const lanternL = new THREE.PointLight(0xffa040, 2.2, 4, 1.6); lantern.add(lanternL);
// girl: hood + paper star
const ih = G(ivy.bones['Cabeca'], [0, 0.1, -0.02]); add(new THREE.SphereGeometry(0.15, 32, 20, Math.PI * 0.78, Math.PI * 1.44), toon(0xf4c21e, { side: THREE.DoubleSide, roughness: .35 }), [0, 0, 0], ih, [0, 0, 0], [1, 1.15, 1.05]);
// ---------------- scenes
function place(p, x, z, yaw) { p.o.position.set(x, p.o.position.y, z); p.o.rotation.y = yaw; }
outside.visible = false; platform.visible = false;

const POV = [-0.75, 1.2, 0.02];
const look = (p, l, fov) => { camera.position.set(...p); camera.lookAt(...l); camera.fov = fov; camera.updateProjectionMatrix(); };
pas.forEach(p => p.o.visible = false); marta.o.visible = false; ivy.o.visible = false;
function seat(p, x, z, yaw) { place(p, x, z, yaw); p.play('sentar', 1.6); p.o.position.y = 0.0; p.o.visible = true; }
if (SHOT === 1) {            // the conductor walks up the aisle with his lantern
  place(con, 0.05, -2.2, 0); con.play('andar', 0.3);
  seat(pas[0], 0.78, -4.65, Math.PI); seat(pas[1], -0.78, -6.1, 0); seat(pas[2], 0.78, -7.85, Math.PI); seat(pas[3], -0.78, -3.2, Math.PI);
  look([-0.6, 1.22, 0.05], [0.0, 1.35, -3.0], 50); outside.visible = true;
} else if (SHOT === 2) {     // close-up: "Ticket, please."
  place(con, 0.05, -1.0, -0.35); con.play('parado', 1.0); con.morph('boca', 0.5); handR.rotation.x -= 0; 
  look([-0.5, 1.56, 0.0], [0.02, 1.66, -1.0], 26);
} else if (SHOT === 3) {     // Marta across from you (part 2)
  seat(marta, -0.78, -1.45, 0); marta.morph('sobrancelha', 0.6);
  place(con, 0.1, -6.0, 0); con.play('parado', 0.4);
  look([-0.66, 1.15, -0.15], [-0.74, 1.12, -1.4], 30); outside.visible = true;
} else {                     // Hollow Vale: the girl at the door
  con.o.visible = false; platform.visible = true; place(ivy, 2.2, 0.05, -Math.PI / 2); ivy.play('acenar', 0.5); ivy.o.position.y = -0.15; ivy.o.visible = true; ivy.morph('franze', 0.8); ivy.morph('boca', 0.6);
  doorL.position.z = 0.375 + 0.72; doorR.position.z = -0.375 - 0.72;
  look([-0.6, 1.2, 0.06], [2.3, 1.08, 0.0], 24);
}
{ const fill = new THREE.PointLight(0xffe2c4, 0.9, 3, 1.5); fill.position.set(0.25, 0.1, 0.1); camera.add(fill); }
scene.updateMatrixWorld(true);
const comp = new EffectComposer(renderer); comp.setPixelRatio(1); comp.setSize(W, H); comp.addPass(new RenderPass(scene, camera));
comp.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.55, 0.5, 0.85)); comp.addPass(new OutputPass());
comp.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform sampler2D tDiffuse;varying vec2 v;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec4 c=texture2D(tDiffuse,v);vec2 d=v-.5;d.x*=.7;c.rgb*=mix(.45,1.,smoothstep(.8,.2,length(d)));c.rgb+=(h(v*1300.)-.5)*.035;gl_FragColor=c;}' }));
comp.render();
window.shot = () => renderer.domElement.toDataURL('image/jpeg', 0.92); window.ready = true;
