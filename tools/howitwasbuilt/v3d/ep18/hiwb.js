// Ep 18 "How Borobudur Was Built" — NEUER LOOK (Ali 17.12.): bunte Toon-Welt mit Konturen + Nahaufnahmen im
// Cel-Schnitt-Look des Autos-Kanals (Kupplung, Teil 18) im abgerundeten Rahmen. Tag-Nacht-Verlauf ohne schwarze Strecken.
// Echte Maße: Fuß 118 m, 5 quadratische + 3 runde Terrassen, 72 Stupas (32/24/16), 432 Buddhas in Nischen, ~35 m hoch.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { W, H, rnd, reseed, clamp, ease, seg, lerp, V3, glow, textSprite, canvasTex, skyDome, stars, moon, terrain,
  person, walkPose, torch, flicker, makeOverlay } from '../core.js';

import { makeMap } from './map.js';
const timing = await (await fetch('timing.json')).json();
const script = await (await fetch('script.json')).json();
const DUR = timing.words[timing.words.length - 1].b + 1.4;
const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const wt = (s, w, n = 0) => { const ws = timing.words.filter(x => x.s === s && norm(x.w).startsWith(norm(w))); return (ws[n] || ws[0] || { a: timing.sents[s].a }).a; };
const S = timing.sents;
const Y = V3(0, 1, 0);
reseed(18);
{ const f = new FontFace('Plex', 'url(./fonts/ibm-plex-mono-latin-600-normal.woff2)'); await f.load(); document.fonts.add(f); }
const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const back = x => { x = clamp(x); const c = 1.4; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }; // ease-out with small overshoot

// ======================================================================= toon look for the 3D world
const ramp3 = new THREE.DataTexture(new Uint8Array([105, 105, 105, 255, 185, 185, 185, 255, 255, 255, 255, 255]), 3, 1);
ramp3.minFilter = ramp3.magFilter = THREE.NearestFilter; ramp3.needsUpdate = true;
// ---- Alis Design-Spezifikation (17.12.): Toon in 3 Stufen mit festen sRGB-Paletten (Licht/Mitte/Schatten), Schatten kühl,
// echte Schatten (Shadow-Map der Sonne), weiches AO am Fuß, Wolkenschatten, Höhen-/Talnebel in Horizontfarbe,
// nachts feste Nachtpalette + kühles Mond-Randlicht (Prompt vom 17.12.).
const NAVY = new THREE.Color(0x2E3E66);
const GU = { uKeyV: { value: new THREE.Vector3(0, 1, 0) }, uMoonV: { value: new THREE.Vector3(0, 1, 0) }, uLitTint: { value: new THREE.Vector3(1.04, 1.0, 0.94) },
  uCoolSh: { value: new THREE.Vector3(0.86, 0.92, 1.14) }, uNight: { value: 0 }, uMoonCol: { value: new THREE.Color(0x9DB4E8) }, uHF: { value: 0.55 }, uFogFall: { value: 0.03 },
  uValley: { value: 0 }, uValleyCol: { value: new THREE.Color(0x3A4C78) }, uSunTint: { value: new THREE.Vector3(1, 1, 1) }, uSkyTint: { value: new THREE.Vector3(1, 1, 1) },
  uCloud: { value: 0 }, uTime: { value: 0 } };
const NP = (lit, sh) => [new THREE.Color(lit), new THREE.Color(sh)];
const DP = (lit, mid, sh) => [new THREE.Color(lit), new THREE.Color(mid), new THREE.Color(sh)];
const STONE_N = NP(0x6E7380, 0x4A4E58), FOREST_N = NP(0x3A6B55, 0x1F4A3F), ROOF_N = NP(0x7A2A4A, 0x4C2444), GROUND_N = NP(0x2F5A48, 0x1C3D38), PAVE_N = NP(0x5E5A5E, 0x3E3E4A), VOLC_N = NP(0x34466E, 0x2A3858), HUT_N = NP(0x7C7880, 0x474B60);
// Tagespaletten aus Alis Spezifikation
const STONE_P = DP(0x9A9182, 0x6F6A62, 0x3F4048), JUNGLE_P = DP(0x5C9A4E, 0x3F7746, 0x24523E), PALM_P = DP(0x8DBF5A, 0x6C9C4C, 0x3A6A44), CLAY_P = DP(0xB9774A, 0x93603F, 0x5A4A48), WOOD_P = DP(0xA86F3D, 0x845632, 0x4E3C36);
const NIGHT = new Map([[0x9C968A, STONE_N], [0x8A857B, STONE_N], [0x6E6A62, STONE_N], [0x837E74, STONE_N], [0x86807A, STONE_N], [0xB0A898, STONE_N], [0xB8324A, ROOF_N], [0xB9774A, PAVE_N], [0xE8D2A8, HUT_N]]);
const DAYP = new Map([[0x9C968A, STONE_P], [0x8A857B, STONE_P], [0x6E6A62, STONE_P], [0x837E74, STONE_P], [0x86807A, STONE_P], [0xB0A898, STONE_P], [0xB9774A, CLAY_P], [0xA86F3D, WOOD_P]]);
const GLSL_NOISE = `float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
  vec3 invNeutral(vec3 c){ float xt = min(c.r, min(c.g, c.b)); float xx = xt < 0.04 ? sqrt(max(xt, 0.0) / 6.25) : xt + 0.04; return (c + (xx - xt)) / toneMappingExposure; }`;
function grade(mat, o) {
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, GU); sh.uniforms.uNL = { value: o.nl }; sh.uniforms.uNS = { value: o.ns }; sh.uniforms.uBL = { value: o.bl }; sh.uniforms.uAO = { value: o.ao ? 1 : 0 };
    sh.uniforms.uPL = { value: o.pal ? o.pal[0] : new THREE.Color() }; sh.uniforms.uPM = { value: o.pal ? o.pal[1] : new THREE.Color() }; sh.uniforms.uPS = { value: o.pal ? o.pal[2] : new THREE.Color() };
    sh.uniforms.uUsePal = { value: o.pal ? 1 : 0 }; sh.uniforms.uFol = { value: o.fol ? 1 : 0 };
    sh.vertexShader = 'varying vec3 vWP; varying vec3 vRaw;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 w4 = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        w4 = instanceMatrix * w4;
      #endif
        vWP = (modelMatrix * w4).xyz;
      #ifdef USE_COLOR
        vRaw = color.rgb;
      #else
        vRaw = vec3(1.0);
      #endif
      }`);
    sh.fragmentShader = `varying vec3 vWP; varying vec3 vRaw; uniform vec3 uKeyV, uMoonV, uLitTint, uCoolSh, uMoonCol, uNL, uNS, uValleyCol, uSunTint, uSkyTint, uPL, uPM, uPS;
      uniform float uNight, uHF, uFogFall, uValley, uBL, uAO, uUsePal, uFol, uCloud, uTime;\n` + sh.fragmentShader
      .replace('void main() {', GLSL_NOISE + '\nvoid main() {')
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>
      { vec3 n = normalize(normal); vec3 c = gl_FragColor.rgb;
        float shd = 1.0;
        #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
          if (receiveShadow) shd = getShadow(directionalShadowMap[0], directionalLightShadows[0].shadowMapSize, directionalLightShadows[0].shadowIntensity, directionalLightShadows[0].shadowBias, directionalLightShadows[0].shadowRadius, vDirectionalShadowCoord[0]);
        #endif
        float lam = dot(n, uKeyV);
        float key = smoothstep(-0.02, 0.14, lam) * shd;
        vec3 dayC = mix(c * uCoolSh, c * uLitTint, key);
        float det = clamp(dot(diffuseColor.rgb, vec3(0.3333)) / uBL, 0.6, 1.4);
        float usePal = uUsePal * (uFol > 0.5 ? step(vRaw.r - 0.02, vRaw.g) : 1.0);
        float m1 = smoothstep(-0.02, 0.06, lam) * shd, m2 = smoothstep(0.42, 0.5, lam) * shd;
        vec3 palC = mix(mix(uPS, uPM, m1), uPL, m2) * det * mix(uSkyTint, uSunTint, m1);
        dayC = mix(dayC, invNeutral(palC), usePal);
        float cl = smoothstep(0.52, 0.72, vn(vWP.xz * 0.012 + uTime * vec2(0.05, 0.02)) * 0.65 + vn(vWP.xz * 0.03 - uTime * vec2(0.02, 0.06)) * 0.35);
        dayC *= 1.0 - uCloud * 0.26 * cl;
        float mk = smoothstep(-0.02, 0.14, dot(n, uMoonV));
        vec3 nc = mix(uNS, uNL, mk) * det;
        float rim = pow(1.0 - clamp(dot(n, normalize(vViewPosition)), 0.0, 1.0), 3.0) * smoothstep(-0.35, 0.4, dot(n, uMoonV));
        nc = invNeutral(nc + uMoonCol * rim * 0.28);
        c = mix(dayC, nc, uNight);
        c *= mix(1.0, mix(0.7, 1.0, smoothstep(0.0, 2.4, vWP.y)), uAO);
        gl_FragColor.rgb = c; }`)
      .replace('#include <fog_fragment>', `#ifdef USE_FOG
        float fogFactor = 1.0 - exp(- fogDensity * fogDensity * vFogDepth * vFogDepth);
        fogFactor *= mix(1.0, exp(- max(vWP.y, 0.0) * uFogFall), uHF);
        float valley = uValley * exp(- max(vWP.y, 0.0) * 0.12) * smoothstep(30.0, 260.0, vFogDepth);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, fogFactor);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uValleyCol, clamp(valley, 0.0, 0.8));
      #endif`);
  };
}
function toon(color, ex = {}) {
  const { night, ao = true, bl, pal, fol, ...rest } = ex;
  const m = new THREE.MeshToonMaterial({ color, gradientMap: ramp3, ...rest }); const c = new THREE.Color(color);
  const np = night || NIGHT.get(color); let nl, ns;
  if (np) [nl, ns] = np; else { nl = c.clone().multiplyScalar(0.5).multiply(new THREE.Color(0.85, 0.9, 1.1)); ns = c.clone().multiplyScalar(0.26).lerp(NAVY, 0.45); }
  grade(m, { nl, ns, bl: Math.max(bl ?? (c.r + c.g + c.b) / 3 * (rest.map ? 0.32 : 1), 0.005), ao, pal: pal || DAYP.get(color), fol }); return m;
}
function outlineMatFor(color, px, w, h) {
  const panel = w !== W; // Nahaufnahme: Teilfarbe ×0,55 (Kupplungs-Look); Welt: warmes Dunkel #2A2622, 1,8 px vorne -> 1,0 px hinten, fern ausgeblendet
  const c = panel ? new THREE.Color(color).multiplyScalar(0.55) : new THREE.Color(0x2A2622 / 1).setRGB(0x2A / 255, 0x26 / 255, 0x22 / 255, THREE.LinearSRGBColorSpace);
  return new THREE.ShaderMaterial({
    uniforms: { col: { value: c }, px: { value: panel ? px : 1.8 }, uNight: GU.uNight, fall: { value: panel ? 0 : 1 } }, side: THREE.BackSide, fog: false,
    vertexShader: `uniform float px, fall; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); vec4 p = projectionMatrix * mv; float d = -mv.z;
      float k = mix(1.0, mix(1.0, 0.56, smoothstep(25., 220., d)) * (1.0 - smoothstep(320., 600., d)), fall);
      vec3 n = normalize((projectionMatrix * vec4(normalMatrix * normal, 0.)).xyz);
      p.xy += normalize(n.xy + 1e-5) * px * k * 2. / vec2(${w}., ${h}.) * p.w; gl_Position = p; }`,
    fragmentShader: 'uniform vec3 col; uniform float uNight; void main(){ gl_FragColor = vec4(mix(col, vec3(0.06, 0.07, 0.12), uNight * 0.6), 1.); }'
  });
}
const OLM = new Map();
const outlineMat = (color, px = 2.2, w = W, h = H) => { const k = `${color}:${px}:${w}`; if (!OLM.has(k)) OLM.set(k, outlineMatFor(color, px, w, h)); return OLM.get(k); };
const smoothGeo = new Map();
function hullGeo(geo) { if (smoothGeo.has(geo)) return smoothGeo.get(geo); let g = geo.clone(); g.deleteAttribute('uv'); g.deleteAttribute('normal'); if (g.getAttribute('color')) g.deleteAttribute('color'); g = mergeVertices(g, 1e-3); g.computeVertexNormals(); smoothGeo.set(geo, g); return g; }
// part: toon mesh + outline hull
function part(geo, color, ex = {}, px = 2.2) { const g = new THREE.Group(); const m = new THREE.Mesh(geo, toon(color, ex)); g.add(m); if (px > 0) { const o = new THREE.Mesh(hullGeo(geo), outlineMat(color, px)); g.add(o); } g.userData.mesh = m; return g; }
const pbox = (w, h, d, color, x, y, z, px = 2.2, ex = {}) => { const p = part(new THREE.BoxGeometry(w, h, d), color, ex, px); p.position.set(x, y, z); return p; };
function label(s, color = '#FFD34D') { return textSprite(s, { size: 1, color, bg: 'rgba(20,24,36,0.78)', font: 'bold 64px "DejaVu Sans", sans-serif' }); }
function fixSize(sp, camPos, k) { const w = new THREE.Vector3(); sp.getWorldPosition(w); const d = w.distanceTo(camPos); const r = sp.userData.r || (sp.userData.r = sp.scale.x / sp.scale.y); sp.scale.set(d * k * r, d * k, 1); }
function show(sp, t, t0, t1, cp, k = 0.032) {
  const a = clamp((t - t0 + 0.03) / 0.1) * (1 - clamp((t - t1) / 0.25)); sp.visible = a > 0.01; sp.material.opacity = a;
  if (!sp.visible) return; fixSize(sp, cp, k); sp.scale.multiplyScalar(lerp(0.6, 1, back((t - t0 + 0.03) / 0.3)));
}
function hud(sp, cp, tgt, fov, x, y, D = 30) {
  const f = tgt.clone().sub(cp).normalize(), r = f.clone().cross(Y).normalize(), u = r.clone().cross(f);
  const th = Math.tan(fov * Math.PI / 360) * D; sp.position.copy(cp).addScaledVector(f, D).addScaledVector(r, x * th * W / H).addScaledVector(u, y * th);
}
const vl = (a, b, u) => a.clone().lerp(b, u);
const orbit = (a, r, h, c = V3(0, 0, 0)) => V3(c.x + Math.sin(a) * r, h, c.z - Math.cos(a) * r);
function counter(n, color = '#FFD34D') { const c = document.createElement('canvas'); c.width = 640; c.height = 110; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, depthWrite: false, transparent: true, toneMapped: false, fog: false })); s.renderOrder = 11; s.scale.set(640 / 110, 1, 1);
  s.userData.set = (txt) => { if (s.userData.last === txt) return; s.userData.last = txt; const x = c.getContext('2d'); x.clearRect(0, 0, 640, 110); x.font = 'bold 66px "DejaVu Sans", sans-serif'; const w = x.measureText(txt).width + 56;
    x.fillStyle = 'rgba(20,24,36,0.78)'; x.beginPath(); x.roundRect((640 - w) / 2, 6, w, 98, 24); x.fill(); x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 320, 58); t.needsUpdate = true; };
  return s; }

// ======================================================================= palette (bright, saturated)
const STONE = 0x9C968A, STONE2 = 0x8A857B, STONE_D = 0x6E6A62, MOSS = 0x6F8F4E, GRASS = 0x5DAA4A, RICE = 0x9BD35A, EARTH = 0xB07A4A;
const CLOTH = [0xE2483A, 0xF2A33A, 0x2FA3A0, 0xF4D35E, 0x7A5CC8, 0xE86A9A];
const SKIN = 0xB57A50;

// carved relief wall texture (bands of panels with little figures)
const reliefTex = canvasTex(256, 64, (x, w, h) => {
  x.fillStyle = '#9C968A'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) { const px = 6 + i * 63; x.fillStyle = '#B4AEA2'; x.fillRect(px, 10, 56, 44); x.fillStyle = '#7E796F';
    for (let k = 0; k < 3; k++) { const fx = px + 10 + k * 16; x.beginPath(); x.arc(fx, 22, 4, 0, 7); x.fill(); x.fillRect(fx - 3, 26, 6, 16); } x.strokeStyle = '#6E6A62'; x.lineWidth = 2; x.strokeRect(px, 10, 56, 44); }
  x.fillStyle = '#7E796F'; x.fillRect(0, 0, w, 5); x.fillRect(0, h - 5, w, 5);
});
reliefTex.wrapS = THREE.RepeatWrapping;
// perforated stupa texture (diamond holes)
const stupaTex = canvasTex(256, 256, (x, w, h) => {
  x.fillStyle = '#A29C90'; x.fillRect(0, 0, w, h);
  x.fillStyle = '#2A2622';
  for (let r = 0; r < 5; r++) for (let c = 0; c < 12; c++) { const cx = (c + (r % 2) * 0.5) * (w / 12), cy = 70 + r * 30; x.beginPath(); x.moveTo(cx, cy - 11); x.lineTo(cx + 8, cy); x.lineTo(cx, cy + 11); x.lineTo(cx - 8, cy); x.closePath(); x.fill(); }
});
stupaTex.wrapS = THREE.RepeatWrapping;

// ======================================================================= geometry helpers
function stupaGeo(h = 3.7, perforated = true) {
  const s = h / 3.7; const pts = [[0, 0], [1.75, 0], [1.75, 0.3], [1.6, 0.36], [1.7, 0.5], [1.72, 0.9], [1.6, 1.6], [1.35, 2.2], [0.95, 2.65], [0.45, 2.92], [0, 2.98]].map(([r, y]) => new THREE.Vector2(r * s, y * s));
  const bell = new THREE.LatheGeometry(pts, 16);
  const harm = new THREE.BoxGeometry(0.7 * s, 0.5 * s, 0.7 * s); harm.translate(0, 3.2 * s, 0);
  const spire = new THREE.ConeGeometry(0.22 * s, 0.7 * s, 8); spire.translate(0, 3.75 * s, 0);
  const g = mergeGeometries([bell, harm, spire].map(x => x.toNonIndexed())); g.computeVertexNormals(); return g;
}
function buddhaGeo(s = 1) { // seated figure, ~0.9 m high, faces +z
  const legs = new THREE.SphereGeometry(0.42 * s, 12, 8); legs.scale(1, 0.35, 0.7); legs.translate(0, 0.13 * s, 0);
  const body = new THREE.CylinderGeometry(0.17 * s, 0.26 * s, 0.45 * s, 10); body.translate(0, 0.45 * s, 0);
  const head = new THREE.SphereGeometry(0.13 * s, 12, 10); head.translate(0, 0.8 * s, 0);
  const top = new THREE.SphereGeometry(0.06 * s, 8, 6); top.translate(0, 0.94 * s, 0);
  const hands = new THREE.SphereGeometry(0.1 * s, 8, 6); hands.scale(1.2, 0.5, 0.8); hands.translate(0, 0.26 * s, 0.18 * s);
  const g = mergeGeometries([legs, body, head, top, hands].map(x => x.toNonIndexed())); g.computeVertexNormals(); return g;
}
function nicheGeo() { const a = new THREE.BoxGeometry(1.5, 1.5, 1.0); a.translate(0, 0.75, 0); const b = new THREE.ConeGeometry(0.55, 1.0, 8); b.translate(0, 2.0, 0); const c = new THREE.CylinderGeometry(0.6, 0.6, 0.25, 8); c.translate(0, 1.6, 0);
  const g = mergeGeometries([a, b, c].map(x => x.toNonIndexed())); g.computeVertexNormals(); return g; }
function makaraGeo() { const a = new THREE.BoxGeometry(0.7, 0.6, 1.4); a.translate(0, 0, 0.7); const b = new THREE.BoxGeometry(0.5, 0.25, 0.5); b.translate(0, 0.35, 1.25); const c = new THREE.ConeGeometry(0.18, 0.5, 6); c.rotateX(Math.PI / 2); c.translate(0, 0.1, 1.6);
  const g = mergeGeometries([a, b, c].map(x => x.toNonIndexed())); g.computeVertexNormals(); return g; }
function inst(geo, mat, n) { const im = new THREE.InstancedMesh(geo, mat, n); im.count = n; return im; }
const D = new THREE.Object3D();
function setInst(im, i, x, y, z, ry = 0, s = 1) { D.position.set(x, y, z); D.rotation.set(0, ry, 0); D.scale.setScalar(s); D.updateMatrix(); im.setMatrixAt(i, D.matrix); }

// villager: core person + sarong + headcloth, bright clothes
function villager(i, load = false) {
  const p = person(CLOTH[i % CLOTH.length], SKIN);
  p.traverse(o => { if (o.isMesh) { const c = o.material.color.getHex(); o.material = toon(c); } });
  const sar = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.38, 0.55, 8), toon(CLOTH[(i + 2) % CLOTH.length])); sar.position.y = 0.72; p.add(sar);
  const hc = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.1, 8), toon(CLOTH[(i + 4) % CLOTH.length])); hc.position.y = 1.78; p.add(hc);
  if (load) { const pole = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.06, 0.06), toon(0xA86F3D)); pole.position.set(0, 1.55, 0.22); p.add(pole);
    for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 0), toon(0x7F8A9C)); st.position.set(s * 0.95, 1.12, 0.22); p.add(st);
      const r = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.36, 0.02), toon(0xA86F3D)); r.position.set(s * 0.95, 1.36, 0.22); p.add(r); }
    p.userData.arms[1].rotation.z = 2.6; p.userData.arms[1].rotation.x = 0.3; }
  return p;
}
function palmGeo() { const tr = new THREE.CylinderGeometry(0.15, 0.22, 6, 6); tr.translate(0, 3, 0); const parts = [tr.toNonIndexed()]; const cols = [new THREE.Color(0x8A6A44)];
  for (let i = 0; i < 7; i++) { const f = new THREE.BoxGeometry(3.2, 0.06, 0.7); f.translate(1.6, 0, 0); f.rotateZ(-0.45); f.rotateY(i / 7 * 6.283); f.translate(0, 6, 0); parts.push(f.toNonIndexed()); cols.push(new THREE.Color(0x3FA34D)); }
  const n = parts.reduce((a, g) => a + g.attributes.position.count, 0); const pos = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
  parts.forEach((g, i) => { pos.set(g.attributes.position.array, o * 3); for (let k = 0; k < g.attributes.position.count; k++) col.set([cols[i].r, cols[i].g, cols[i].b], (o + k) * 3); o += g.attributes.position.count; });
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.BufferAttribute(pos, 3)); m.setAttribute('color', new THREE.BufferAttribute(col, 3)); m.computeVertexNormals(); return m; }
function treeGeo() { const parts = [], cols = [];
  { const g = new THREE.CylinderGeometry(0.15, 0.25, 2.6, 5); g.translate(0, 1.3, 0); parts.push(g.toNonIndexed()); cols.push(new THREE.Color(0x6A4A30)); }
  for (const [r, x, y, z, l] of [[1.4, 0, 3.1, 0, 1.0], [1.0, 0.8, 2.7, 0.3, 0.9], [0.95, -0.7, 2.8, -0.4, 0.85], [0.85, 0.1, 3.9, 0.1, 1.1]]) { const g = new THREE.IcosahedronGeometry(r, 0); g.scale(1, 0.75, 1); g.translate(x, y, z); parts.push(g.toNonIndexed()); cols.push(new THREE.Color(1, 1, 1).multiplyScalar(l)); }
  const n = parts.reduce((a, g) => a + g.attributes.position.count, 0); const pos = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
  parts.forEach((g, i) => { pos.set(g.attributes.position.array, o * 3); for (let k = 0; k < g.attributes.position.count; k++) col.set([cols[i].r, cols[i].g, cols[i].b], (o + k) * 3); o += g.attributes.position.count; });
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.BufferAttribute(pos, 3)); m.setAttribute('color', new THREE.BufferAttribute(col, 3)); m.computeVertexNormals(); return m; }
const PALM = palmGeo(), TREE = treeGeo();
function scatter(geo, n, place, sMin, sMax, base, hueJ = 0.05) {
  const bc = new THREE.Color(base); const im = new THREE.InstancedMesh(geo, toon(0xffffff, { vertexColors: true, night: FOREST_N, bl: (bc.r + bc.g + bc.b) / 3, pal: geo === PALM ? PALM_P : JUNGLE_P, fol: true }), n); let k = 0, tries = 0;
  while (k < n && tries < n * 30) { tries++; const p = place(); if (!p) continue; const s = sMin + rnd() * (sMax - sMin);
    D.position.set(p[0], p[1], p[2]); D.rotation.set(0, rnd() * 6.28, 0); D.scale.set(s * (0.85 + rnd() * 0.3), s, s * (0.85 + rnd() * 0.3)); D.updateMatrix(); im.setMatrixAt(k, D.matrix);
    im.setColorAt(k, bc.clone().offsetHSL((rnd() - 0.5) * hueJ, (rnd() - 0.5) * 0.15, (rnd() - 0.5) * 0.1)); k++; }
  im.count = k; return im; }

// ======================================================================= Borobudur
const SQ = [118, 108, 98, 89, 80, 72], FOOT = 4.5, TH = 3.6, CR = [26.5, 20.5, 14.5], CH = 1.8, RING = [24, 18, 12], RN = [32, 24, 16], NICHE = [104, 104, 88, 72, 64];
const TOPSQ = FOOT + 5 * TH, TOPC = TOPSQ + 3 * CH;
function borobudur() {
  const g = new THREE.Group(); const u = {};
  const plainM = toon(STONE);
  const tier = (s, h, y, relief) => { const geo = new THREE.BoxGeometry(s, h, s); const tex = relief ? toon(0xffffff, { map: reliefTex.clone(), night: STONE_N, pal: STONE_P }) : plainM; if (relief) { tex.map.repeat.set(s / 10, 1); tex.map.needsUpdate = true; }
    const m = new THREE.Mesh(geo, [tex, tex, plainM, plainM, tex, tex]); const grp = new THREE.Group(); grp.position.y = y; m.position.y = h / 2; grp.add(m);
    { const hm = new THREE.Mesh(hullGeo(geo), outlineMat(STONE_D, 2)); hm.position.set(0, h / 2, 0); grp.add(hm); }
    // corner redents
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const c = pbox(3, h, 3, STONE2, sx * (s / 2 - 1.5), h / 2, sz * (s / 2 - 1.5), 0); c.scale.set(1.04, 1.001, 1.04); grp.add(c); }
    return grp; };
  u.foot = tier(SQ[0], FOOT, 0, false); g.add(u.foot);
  u.terr = []; for (let i = 0; i < 5; i++) { const t = tier(SQ[i + 1], TH, FOOT + i * TH, true); g.add(t); u.terr.push(t);
    // balustrade on the outer edge of the level below (gallery wall)
    const s = SQ[i] - 1.2; const wallM = toon(STONE2); for (let k = 0; k < 4; k++) { const w = new THREE.Mesh(new THREE.BoxGeometry(s, 1.4, 0.8), wallM); w.position.set(0, 0.7, s / 2); const rg = new THREE.Group(); rg.rotation.y = k * Math.PI / 2; rg.add(w); t.add(rg); rg.position.y = -0.0001 + (i === 0 ? 0 : 0); rg.userData.bal = true; } }
  // stairways on 4 sides
  u.stairs = new THREE.Group(); g.add(u.stairs);
  for (let k = 0; k < 4; k++) { const sg = new THREE.Group(); sg.rotation.y = k * Math.PI / 2; u.stairs.add(sg);
    for (let i = 0; i < 6; i++) { const s = SQ[i], y0 = i === 0 ? 0 : FOOT + (i - 1) * TH, h = i === 0 ? FOOT : TH; const st = new THREE.Mesh(new THREE.BoxGeometry(5, h, 4), toon(0x837E74)); st.position.set(0, y0 + h / 2 - 0.4, s / 2 + 1.0); st.rotation.x = 0.55; st.scale.y = 1.0; sg.add(st);
      const gate = pbox(6.2, 2.6, 1.2, STONE2, 0, y0 + h + 1.1, s / 2 + 0.4, 1.6); if (i > 0) sg.add(gate); } }
  // niches with buddhas (432) on the balustrades
  const nm = toon(STONE2), bm = toon(0xB0A898);
  u.niche = inst(nicheGeo(), nm, 432); u.buddha = inst(buddhaGeo(1.0), bm, 432); g.add(u.niche); g.add(u.buddha);
  { const L = []; for (let i = 0; i < 5; i++) { const s = SQ[i] - 1.2, y = (i === 0 ? FOOT : FOOT + i * TH) + 1.4, per = NICHE[i] / 4;
      for (let k = 0; k < 4; k++) for (let j = 0; j < per; j++) L.push({ i, s, y, k, f: (j + 0.5) / per }); }
    L.sort((p, q) => p.f - q.f || p.i - q.i); L.forEach((e, n) => { const a = e.k * Math.PI / 2; const x = e.f * (e.s - 6) - (e.s - 6) / 2; const z = e.s / 2 + 0.2;
      const px = Math.cos(a) * x + Math.sin(a) * z, pz = -Math.sin(a) * x + Math.cos(a) * z; setInst(u.niche, n, px, e.y, pz, a); setInst(u.buddha, n, px + Math.sin(a) * 0.35, e.y + 0.05, pz + Math.cos(a) * 0.35, a, 0.95); }); }
  // round terraces and 72 stupas
  u.circ = []; for (let j = 0; j < 3; j++) { const c = part(new THREE.CylinderGeometry(CR[j], CR[j] + 0.3, CH, 48), STONE, {}, 2); c.position.y = TOPSQ + j * CH + CH / 2; g.add(c); u.circ.push(c); }
  const stM = toon(0xffffff, { map: stupaTex, night: STONE_N, pal: STONE_P });
  u.stupa = inst(stupaGeo(3.7), stM, 72); g.add(u.stupa); u.stupaRing = [];
  { let n = 0; for (let j = 0; j < 3; j++) { u.stupaRing.push(n); for (let i = 0; i < RN[j]; i++) { const a = (i + 0.5) / RN[j] * 6.283; setInst(u.stupa, n, Math.cos(a) * RING[j], TOPSQ + (j + 1) * CH, Math.sin(a) * RING[j], -a); n++; } } u.stupaRing.push(n); }
  // main stupa
  u.main = new THREE.Group(); u.main.position.y = TOPC; g.add(u.main);
  u.main.add(part(new THREE.CylinderGeometry(8, 8.4, 1.5, 40), STONE2, {}, 2)); u.main.children[0].position.y = 0.75;
  { const d = part(new THREE.SphereGeometry(6.6, 40, 20, 0, 6.283, 0, Math.PI / 2), STONE, {}, 2); d.position.y = 1.5; d.scale.y = 0.95; u.main.add(d);
    const h = pbox(2.6, 1.6, 2.6, STONE2, 0, 8.4, 0, 2); u.main.add(h); const sp = part(new THREE.ConeGeometry(0.8, 4.5, 10), STONE2, {}, 2); sp.position.y = 11.4; u.main.add(sp); }
  // makara spouts (100) at the corners of the levels
  u.spout = inst(makaraGeo(), toon(0x86807A), 100); g.add(u.spout); u.spoutTip = [];
  { let n = 0; for (let i = 0; i < 5 && n < 100; i++) { const s = SQ[i + 1], y = FOOT + i * TH + TH - 0.4; for (let k = 0; k < 4; k++) for (let j = 0; j < 5; j++) { const a = k * Math.PI / 2; const x = (j - 2) * s / 5.2 + (j === 2 ? 0 : 0); const z = s / 2;
        const px = Math.cos(a) * x + Math.sin(a) * z, pz = -Math.sin(a) * x + Math.cos(a) * z; setInst(u.spout, n, px, y, pz, a); u.spoutTip.push(V3(px + Math.sin(a) * 1.7, y + 0.1, pz + Math.cos(a) * 1.7)); n++; } } }
  g.userData = u; return g;
}
function grow(o, k) { o.visible = k > 0.001; o.scale.y = Math.max(0.001, back(k)); }

// ---- Licht-Presets aus Alis Spezifikation (Himmel Horizont -> Zenit, Sonnen-/Himmelslicht, Nebel = Horizont)
const PRE = {
  sunrise: { hor: 0xF6B98F, zen: 0x5A78B0, fog: 0xE9D6C4, dens: 0.0022, valley: 0.62, vcol: 0xE9D6C4, sun: 0xFFD9A0, sunI: 2.4, sky: 0xE6C9B8, gnd: 0x6E6250, skyI: 1.05, dir: [-0.55, 0.17, -0.6], night: 0, cloud: 0.45, sunVis: 1 },
  day: { hor: 0xBFD9EC, zen: 0x4A86C8, fog: 0xBFD9EC, dens: 0.0011, valley: 0.18, vcol: 0xD6E6F2, sun: 0xFFF1D6, sunI: 2.8, sky: 0x9EC2E6, gnd: 0x6E6A52, skyI: 1.25, dir: [-0.5, 0.9, -0.62], night: 0, cloud: 1, sunVis: 1 },
  golden: { hor: 0xFFC778, zen: 0x6E92C9, fog: 0xF7CB8E, dens: 0.0013, valley: 0.32, vcol: 0xF7D3A0, sun: 0xFFD9A0, sunI: 2.8, sky: 0xA7B3D4, gnd: 0x6E5A48, skyI: 0.95, dir: [-0.78, 0.2, -0.45], night: 0, cloud: 0.55, sunVis: 1 },
  dusk: { hor: 0x7C7A98, zen: 0x3A4A74, fog: 0x7C7A98, dens: 0.0022, valley: 0.45, vcol: 0x76789A, sun: 0xD8CCD8, sunI: 2.0, sky: 0x9AA6C4, gnd: 0x4A4E5A, skyI: 1.3, dir: [-0.78, 0.25, -0.45], night: 0.3, cloud: 0, sunVis: 0 },
  night: { hor: 0x2E3E66, zen: 0x1B2638, fog: 0x33446E, dens: 0.0016, valley: 0.45, vcol: 0x3A4C78, sun: 0x9DB4E8, sunI: 0, sky: 0x5A70A0, gnd: 0x1A2018, skyI: 0.6, dir: [-0.5, 0.5, -0.6], night: 1, cloud: 0, sunVis: 0 },
};
for (const p of Object.values(PRE)) for (const k of ['hor', 'zen', 'fog', 'vcol', 'sun', 'sky', 'gnd']) p[k] = new THREE.Color(p[k]);
function mixPre(a, b, u) { const o = {}; for (const k in a) { const x = a[k], y = b[k]; o[k] = x.isColor ? x.clone().lerp(y, u) : Array.isArray(x) ? x.map((v, i) => lerp(v, y[i], u)) : lerp(x, y, u); } return o; }
const DAY_SUN = PRE.day.sun, DAY_SKY = PRE.day.sky;
function makeEnv(scene, R, shadowBox) {
  const dome = new THREE.Mesh(new THREE.SphereGeometry(R, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { hor: { value: new THREE.Color() }, zen: { value: new THREE.Color() } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 hor, zen; varying vec3 vP; void main(){ float y = clamp(vP.y, 0., 1.); vec3 c = mix(hor, zen, smoothstep(0.0, 0.55, y));
      gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
      float d = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453); gl_FragColor.rgb += (d - 0.5) / 255.; }` }));
  dome.renderOrder = -10; scene.add(dome);
  const st = stars(R * 0.93), mo = moon(V3(0.6, 0.33, 0.72).normalize(), R * 0.87, R / 60); scene.add(st); scene.add(mo); mo.traverse(o => { o.layers.enable(1); if (o.material) o.material.transparent = true; });
  const sun = new THREE.Group(); scene.add(sun);
  const disk = new THREE.Mesh(new THREE.CircleGeometry(R * 0.022, 32), new THREE.MeshBasicMaterial({ color: 0xFFF6E0, fog: false, toneMapped: false, transparent: true })); disk.layers.enable(1); sun.add(disk);
  const halo = glow(0xFFE2B0, R * 0.22, 0.35); sun.add(halo);
  const sunL = new THREE.DirectionalLight(0xFFF1D6, 2.8); scene.add(sunL); scene.add(sunL.target);
  if (shadowBox) { sunL.castShadow = true; const c = sunL.shadow.camera; c.left = c.bottom = -shadowBox; c.right = c.top = shadowBox; c.near = 1; c.far = 1400; sunL.shadow.mapSize.set(2048, 2048); sunL.shadow.bias = -0.0006; sunL.shadow.normalBias = 0.35; }
  const hemi = new THREE.HemisphereLight(0x9EC2E6, 0x6E6A52, 1.25); scene.add(hemi);
  const moonL = new THREE.DirectionalLight(0x9DB4E8, 0); moonL.position.set(600, 330, 720); scene.add(moonL);
  let cur = PRE.day;
  function set(p) { cur = p;
    dome.material.uniforms.hor.value.copy(p.hor); dome.material.uniforms.zen.value.copy(p.zen);
    scene.fog.color.copy(p.fog); scene.fog.density = p.dens; if (scene.background) scene.background.copy(p.hor);
    const d = V3(...p.dir).normalize(); sun.position.copy(d).multiplyScalar(R * 0.9); disk.lookAt(0, 0, 0); sun.visible = p.sunVis > 0.05;
    disk.material.color.set(0xFFF6E0).lerp(p.sun, 0.5); halo.material.color.copy(p.hor).lerp(p.sun, 0.5);
    sunL.position.copy(d).multiplyScalar(500); sunL.color.copy(p.sun); sunL.intensity = p.sunI;
    hemi.color.copy(p.sky); hemi.groundColor.copy(p.gnd); hemi.intensity = p.skyI; moonL.intensity = 1.6 * p.night;
    st.material.opacity = 0.85 * clamp(p.night * 1.4 - 0.2); mo.traverse(o => { if (o.material) o.material.opacity = clamp(p.night * 2.2 - 1.2); });
    return 1.0; }
  function uniforms(camera) { const p = cur;
    GU.uNight.value = smooth((p.night - 0.25) / 0.6); GU.uValley.value = p.valley; GU.uValleyCol.value.copy(p.vcol); GU.uCloud.value = p.cloud;
    GU.uSunTint.value.set(p.sun.r / DAY_SUN.r, p.sun.g / DAY_SUN.g, p.sun.b / DAY_SUN.b).multiplyScalar(p.sunI / 2.8);
    GU.uSkyTint.value.set(p.sky.r / DAY_SKY.r, p.sky.g / DAY_SKY.g, p.sky.b / DAY_SKY.b).multiplyScalar(p.skyI / 1.25);
    GU.uKeyV.value.copy(sunL.position).normalize().transformDirection(camera.matrixWorldInverse);
    GU.uMoonV.value.copy(moonL.position).normalize().transformDirection(camera.matrixWorldInverse); }
  return { set, uniforms, sunL, get cur() { return cur; } };
}

// ======================================================================= WORLD: Kedu plain, Java
const world = new THREE.Scene(); world.background = new THREE.Color(0x1B2638); world.fog = new THREE.FogExp2(0x33446E, 0.0016);
const sunDir = V3(-0.55, 0.38, -0.6).normalize();
const envWorld = makeEnv(world, 3000, 120);
const hT = (x, z) => { const r = Math.hypot(x, z); return r < 95 ? 0 : 2.5 * Math.sin(x * 0.012) * Math.cos(z * 0.01) * clamp((r - 95) / 120); };
const ter = terrain(2400, 160, hT, 0x67A34F, 0x74AE57); ter.material = toon(0xffffff, { vertexColors: true, night: GROUND_N, bl: 0.17, ao: false }); world.add(ter);
const plaza = new THREE.Mesh(new THREE.CircleGeometry(74, 48).rotateX(-Math.PI / 2), toon(0xB9774A, { ao: false })); plaza.position.y = 0.06; world.add(plaza);
// rice paddies (bright terraced fields)
{ const pm = [toon(RICE, { night: GROUND_N, ao: false }), toon(0x7CC24A, { night: GROUND_N, ao: false }), toon(0xB8DC6A, { night: GROUND_N, ao: false }), toon(0x6FB0C8, { transparent: true, opacity: 0.9, night: NP(0x3A4C78, 0x2A3858), ao: false })];
  for (let i = 0; i < 140; i++) { const a = rnd() * 6.283, r = 140 + rnd() * 420; const x = Math.cos(a) * r, z = Math.sin(a) * r; const w = 18 + rnd() * 26, d = 14 + rnd() * 20;
    const f = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), pm[i % 4]); f.position.set(x, hT(x, z) + 0.12, z); f.rotation.y = rnd() * 0.4; world.add(f); } }
// volcanoes Merapi and Merbabu behind
const VOLCM = []; // Merapi & Co.: #6C7A92, per Luftperspektive zum Horizont aufgehellt (pro Bild gesetzt)
const volc = (sc, x, z, r, h, far = 0.35) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 28, 1), new THREE.MeshBasicMaterial({ color: 0x6C7A92, fog: false, toneMapped: false })); m.position.set(x, h / 2 - 30, z); m.userData.far = far; sc.add(m); VOLCM.push(m); };
volc(world, -1100, -1900, 900, 300, 0.42); volc(world, -200, -2150, 1000, 360, 0.35); volc(world, 1100, -1800, 700, 230, 0.48);
world.add(scatter(PALM, 420, () => { const a = rnd() * 6.283, r = 105 + rnd() * 600; const x = Math.cos(a) * r, z = Math.sin(a) * r; return [x, hT(x, z), z]; }, 0.9, 1.5, 0x3FA34D));
world.add(scatter(TREE, 1500, () => { const a = rnd() * 6.283, r = 160 + Math.pow(rnd(), 0.8) * 750; const x = Math.cos(a) * r, z = Math.sin(a) * r; return [x, hT(x, z), z]; }, 3.5, 6.5, 0x3E9A48));
// village huts with red roofs
const WARM = 0xF5D9A0;
const winGeo = mergeGeometries([-0.24, 0.24].map(x => new THREE.PlaneGeometry(0.26, 0.4).translate(x, 0.0, 0.505)));
const winMat = new THREE.MeshBasicMaterial({ color: WARM, transparent: true, opacity: 0, fog: false, toneMapped: false });
const poolTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.4, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); return t; })();
const poolMat = new THREE.MeshBasicMaterial({ color: WARM, map: poolTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false });
const winM = inst(winGeo, winMat, 90), poolM = inst(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), poolMat, 90); winM.layers.set(1); winM.layers.enable(0);
{ const hm = inst(new THREE.BoxGeometry(1, 1, 1), toon(0xE8D2A8), 90), rm = inst(new THREE.ConeGeometry(0.8, 1, 4), toon(0xB8324A), 90);
  for (let i = 0; i < 90; i++) { const a = rnd() * 6.283, r = 120 + rnd() * 260; const x = Math.cos(a) * r, z = Math.sin(a) * r, y = hT(x, z); D.position.set(x, y + 2, z); D.rotation.set(0, rnd() * 3, 0); D.scale.set(6, 4, 5); D.updateMatrix(); hm.setMatrixAt(i, D.matrix);
    winM.setMatrixAt(i, D.matrix); const ry = D.rotation.y; D.position.set(x + Math.sin(ry) * 5, y + 0.2, z + Math.cos(ry) * 5); D.rotation.set(0, 0, 0); D.scale.set(16, 1, 16); D.updateMatrix(); poolM.setMatrixAt(i, D.matrix);
    D.position.set(x, y + 5.5, z); D.rotation.set(0, ry + Math.PI / 4, 0); D.scale.set(6.5, 3, 6.5); D.updateMatrix(); rm.setMatrixAt(i, D.matrix); } world.add(hm); world.add(rm); world.add(winM); world.add(poolM); }
const B = borobudur(); world.add(B); const BU = B.userData;
const hill = part(new THREE.LatheGeometry([[0, 0], [53, 0], [47.5, 4], [37.5, 12], [25.5, 19], [12, 24], [0, 25.5]].map(([r, y]) => new THREE.Vector2(r, y)), 40), GRASS, {}, 2); world.add(hill);
{ const HP = [[53, 0], [47.5, 4], [37.5, 12], [25.5, 19], [12, 24], [0, 25.5]]; const hy = r => { for (let i = 0; i < HP.length - 1; i++) { const [r0, y0] = HP[i], [r1, y1] = HP[i + 1]; if (r <= r0 && r >= r1) return lerp(y0, y1, (r0 - r) / (r0 - r1)); } return 0; };
  hill.add(scatter(TREE, 70, () => { const a = rnd() * 6.283, r = 6 + rnd() * 44; return [Math.cos(a) * r, hy(r) - 0.3, Math.sin(a) * r]; }, 1.0, 1.7, 0x3E9A48));
  hill.add(scatter(PALM, 40, () => { const a = rnd() * 6.283, r = 10 + rnd() * 40; return [Math.cos(a) * r, hy(r) - 0.3, Math.sin(a) * r]; }, 0.45, 0.7, 0x3FA34D)); }
// crews
const crew = []; for (let i = 0; i < 14; i++) { const p = villager(i, i % 2 === 0); world.add(p); crew.push(p); }
const torches = []; for (const [x, z] of [[-4, -63], [4, -63], [-5, -67], [5, -67], [-66, -10], [66, 10]]) { const t = torch(); t.position.set(x, 0, z); world.add(t); torches.push(t);
  const tc = torches.length === 1 ? 0xF26A1B : 0xFFB75A; t.userData.flame.material.color.set(tc); t.children.forEach(o => { if (o.isSprite) { o.material.color.set(tc); o.material.opacity = 0.7; } o.layers.enable(1); });
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), poolMat.clone()); pl.material.color.set(0xF5B070); pl.position.y = 0.25; t.add(pl); t.userData.pool = pl; }
const ivy = scatter(TREE, 260, () => { const lv = Math.floor(rnd() * 6); const s = lv < 5 ? SQ[lv] : 52; const a = rnd() * 6.283; const r = (lv < 5 ? s / 2 - 2 - rnd() * 3 : rnd() * 26); const x = lv < 5 ? clamp(Math.cos(a) * s, -s / 2 + 1, s / 2 - 1) : Math.cos(a) * r, z = lv < 5 ? clamp(Math.sin(a) * s, -s / 2 + 1, s / 2 - 1) : Math.sin(a) * r; const y = lv < 5 ? (lv === 0 ? FOOT : FOOT + lv * TH) : TOPSQ; return [x, y, z]; }, 1.8, 3.2, 0x3E9A48);
world.add(ivy); const ivyM = []; { const m = new THREE.Matrix4(); for (let i = 0; i < ivy.count; i++) { ivy.getMatrixAt(i, m); ivyM.push(m.clone()); } }
const diggers = []; for (let i = 0; i < 40; i++) { const p = villager(i + 3); p.scale.setScalar(1); world.add(p); diggers.push(p); const a = rnd() * 6.283, r = 61 + rnd() * 6; p.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); p.rotation.y = -a + Math.PI; p.userData.ph = rnd() * 6; }
// ---- Bewegung in jeder Szene (Spezifikation): Vögel, Rauch aus dem Dorf, Seilzug mit Steinblock, Arbeiter auf der Treppe
const birdMat = new THREE.MeshBasicMaterial({ color: 0x2A2622, side: THREE.DoubleSide });
const wingGeo = new THREE.BufferGeometry(); wingGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.25, 0, 0, 0.3, 1.25, 0, -0.05], 3));
const birds = new THREE.Group(); world.add(birds);
for (let i = 0; i < 11; i++) { const b = new THREE.Group(); const l = new THREE.Mesh(wingGeo, birdMat), r = new THREE.Mesh(wingGeo, birdMat); r.scale.x = -1; b.add(l, r); b.userData = { l, r, o: V3((rnd() - 0.5) * 16, (rnd() - 0.5) * 6, (rnd() - 0.5) * 10), ph: rnd() * 6 }; birds.add(b); }
function flyBirds(t, cam, u) { const f = cam.tgt.clone().sub(cam.pos); const dist = f.length(); f.normalize(); const rt = f.clone().cross(Y).normalize();
  const c = cam.pos.clone().addScaledVector(f, dist * 0.75).addScaledVector(rt, lerp(-0.45, 0.45, u) * dist * 0.45).addScaledVector(Y, dist * 0.07 + 4);
  birds.position.copy(c); birds.scale.setScalar(Math.max(0.8, dist / 110)); const dir = rt.clone().add(f.clone().multiplyScalar(0.8)).normalize();
  birds.children.forEach((b, i) => { const d = b.userData; b.position.copy(d.o).add(V3(0, Math.sin(t * 1.3 + d.ph) * 0.8, 0)); b.lookAt(b.position.clone().add(dir));
    const fl = Math.sin(t * 9 + d.ph) * 0.6; d.l.rotation.z = fl; d.r.rotation.z = -fl; }); }
const smokeTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const smoke = []; for (const [x, z] of [[-128, -96], [96, -140], [-60, -150], [150, -40]]) { for (let k = 0; k < 9; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: 0xE2DED6, transparent: true, depthWrite: false })); s.userData = { x, z, o: k / 9 }; world.add(s); smoke.push(s); } }
function puffSmoke(t, on) { smoke.forEach(s => { s.visible = on; if (!on) return; const k = (t * 0.07 + s.userData.o) % 1; s.position.set(s.userData.x + k * 10, hT(s.userData.x, s.userData.z) + 6 + k * 34, s.userData.z + k * 4); s.scale.setScalar(4 + k * 14); s.material.opacity = 0.55 * Math.sin(k * Math.PI); }); }
// Holzgerüst (Dreibein) mit Seil und Steinblock an der Nordseite
const rig = new THREE.Group(); world.add(rig); rig.position.set(-22, 0, -63);
{ const apex = V3(0, 12, 0); for (const a of [0, 2.1, 4.2]) { const foot = V3(Math.cos(a) * 4, 0, Math.sin(a) * 4); const d = apex.clone().sub(foot); const p = part(new THREE.CylinderGeometry(0.16, 0.2, d.length(), 6), 0xA86F3D, {}, 1.5); p.position.copy(foot.clone().add(apex).multiplyScalar(0.5)); p.quaternion.setFromUnitVectors(Y, d.normalize()); rig.add(p); } }
const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1, 5), toon(0xD9C49A)); rig.add(rope);
const rblock = part(new THREE.BoxGeometry(1.4, 0.9, 1.0), 0x9C968A, {}, 1.8); rig.add(rblock);
const pullers = [villager(7), villager(9)]; pullers.forEach((p, i) => { p.position.set(5 + i * 1.3, 0, 2 + i * 0.6); p.rotation.y = -1.9; rig.add(p); });
function liftRig(t, on) { rig.visible = on; if (!on) return; const y = 1.2 + 8.5 * (0.5 - 0.5 * Math.cos(t * 0.7)); rblock.position.set(0, y, 0); rblock.rotation.y = 0.2 * Math.sin(t * 0.9);
  const top = 11.8, bot = y + 0.45; rope.position.set(0, (top + bot) / 2, 0); rope.scale.y = top - bot;
  pullers.forEach((p, i) => { const s = Math.sin(t * 1.4 + i); p.userData.arms.forEach(a => a.rotation.z = 2.0 + 0.5 * s); }); }
// Arbeiter auf der Nordtreppe (Szene 1)
const climbers = []; for (let i = 0; i < 5; i++) { const p = villager(i + 5, i % 2 === 0); world.add(p); climbers.push(p); }
function stairY(d) { if (d >= SQ[0] / 2) return 0; for (let i = 0; i < 5; i++) if (d >= SQ[i + 1] / 2) return FOOT + i * TH; return TOPSQ; }
function climb(t, on) { climbers.forEach((p, i) => { p.visible = on; if (!on) return; const d = 74 - ((t * 1.6 + i * 3.2) % 16); const y0 = stairY(d + 1.5), y1 = stairY(d - 1.5); p.position.set((i % 2 ? 1.2 : -1.2), lerp(y0, y1, 0.5), -d); p.rotation.y = 0; walkPose(p, t * 6 + i, 0.4); }); }
// rain + water jets
const rain = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xCFE2F5, transparent: true, opacity: 0.55, fog: false })); world.add(rain);
{ const n = 2600, a = new Float32Array(n * 6); for (let i = 0; i < n; i++) { const x = (rnd() - 0.5) * 240, z = (rnd() - 0.5) * 240, y = rnd() * 90; a.set([x, y, z, x - 0.4, y - 2.4, z], i * 6); } rain.geometry.setAttribute('position', new THREE.BufferAttribute(a, 3)); rain.userData.base = a.slice(); }
const jets = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: 0xBFE6FF, size: 9, sizeAttenuation: false, transparent: true, opacity: 0.9, fog: false, toneMapped: false }));
{ const n = 100 * 14; jets.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); } world.add(jets);
const WL = { m3: label('55,000 m³ OF STONE'), mortar: label('NO MORTAR', '#FFFFFF'), y1200: label('1,200 YEARS'), ad: label('AD ~800 · JAVA', '#FFFFFF'), hill: label('NATURAL HILL', '#B8F08A'),
  t5: label('5 SQUARE TERRACES'), pan: label('2,672 RELIEF PANELS', '#FFFFFF'), circ: label('3 ROUND TERRACES', '#FFFFFF'), spout: label('100 SPOUTS', '#9FD8FF'), y1814: label('REDISCOVERED 1814', '#FFFFFF'), men: label('200 MEN · 2 MONTHS') };
Object.values(WL).forEach(l => world.add(l));
const cntB = counter(), cntS = counter(); world.add(cntB); world.add(cntS);
function worldReset(t) {
  Object.values(WL).forEach(l => l.visible = false); cntB.visible = cntS.visible = false;
  B.visible = true; plaza.visible = true; grow(BU.foot, 1); BU.terr.forEach(x => grow(x, 1)); BU.circ.forEach(x => grow(x, 1)); BU.main.visible = true; BU.main.scale.setScalar(1); BU.stairs.visible = true;
  BU.niche.count = BU.buddha.count = 432; BU.stupa.count = 72; BU.spout.visible = true; hill.visible = false; crew.forEach(c => c.visible = false); diggers.forEach(c => c.visible = false);
  torches.forEach((x, i) => { x.visible = false; flicker(t, x, i); }); ivy.visible = false; rain.visible = false; jets.visible = false; birds.visible = false; rig.visible = false; climbers.forEach(c => c.visible = false); puffSmoke(t, false);
}
// Tagesverlauf laut Spezifikation: ~60 % Tag, ~30 % Sonnenaufgang + goldene Stunde, <= 10 % Nacht
const SA = i => S[i].a - 0.15;
function envAt(t) {
  if (t < SA(2)) return mixPre(PRE.sunrise, PRE.sunrise, 0);                                   // 0-1 Sonnenaufgang mit Nebel
  if (t < SA(9)) return PRE.day;                                                               // 2-8 Tag
  if (t < SA(11)) return PRE.golden;                                                           // 9-10 goldene Stunde
  if (t < SA(12)) return mixPre(PRE.dusk, PRE.night, 0.35 * smooth((t - SA(11)) / (SA(12) - SA(11)))); // 11 Gewitter in der Dämmerung
  return PRE.night;                                                                            // 12 Nacht (Alis Nacht-Prompt)
}
const envW = (t) => envWorld.set(envAt(t));

// ======================================================================= RIVER (Progo)
const river = new THREE.Scene(); river.background = new THREE.Color(0x9CC2E6); river.fog = new THREE.FogExp2(0xB9CDE0, 0.004);
const envRiver = makeEnv(river, 1500, 45);
const rbank = (x, z) => { const d = Math.abs(z - 8 * Math.sin(x * 0.03)); return d < 14 ? -1.6 + 0.08 * d : 0.2 + 0.6 * Math.sin(x * 0.07) * Math.cos(z * 0.05); };
const rter = terrain(800, 160, rbank, 0x67A34F, 0x74AE57); rter.material = toon(0xffffff, { vertexColors: true, bl: 0.17, ao: false }); river.add(rter);
const water = new THREE.Mesh(new THREE.PlaneGeometry(800, 28, 80, 6).rotateX(-Math.PI / 2), new THREE.MeshToonMaterial({ color: 0x3FA7D6, gradientMap: ramp3, transparent: true, opacity: 0.92 }));
water.position.y = -0.9; river.add(water); { const p = water.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + 8 * Math.sin(p.getX(i) * 0.03)); }
const ripples = []; for (let i = 0; i < 40; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.12).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xE6F6FF, transparent: true, opacity: 0.8 })); r.userData = { x: (rnd() - 0.5) * 120, dz: (rnd() - 0.5) * 18, o: rnd() }; river.add(r); ripples.push(r); }
const boulders = []; for (let i = 0; i < 26; i++) { const b = part(new THREE.IcosahedronGeometry(0.6 + rnd() * 0.9, 0), [0x6F7C92, 0x7F8A9C, 0x5E6A80][i % 3], {}, 2); const x = -30 + rnd() * 60; b.position.set(x, -1.0 + rnd() * 0.4, 8 * Math.sin(x * 0.03) + (rnd() - 0.5) * 18); b.rotation.set(rnd(), rnd(), rnd()); river.add(b); boulders.push(b); }
const prier = villager(1); prier.position.set(2.5, -0.95, 8 * Math.sin(2.5 * 0.03) + 3.5); prier.rotation.y = Math.PI / 2; river.add(prier);
const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 6), toon(0x4A4A52)); prier.add(bar); bar.position.set(0.6, 0.9, 0.3);
const pried = part(new THREE.IcosahedronGeometry(0.75, 0), 0x6F7C92, {}, 2); river.add(pried);
const raft = new THREE.Group(); river.add(raft); for (let i = 0; i < 8; i++) { const b = part(new THREE.CylinderGeometry(0.16, 0.16, 6, 8).rotateX(Math.PI / 2), 0xA86F3D, {}, 1.5); b.position.x = (i - 3.5) * 0.34; raft.add(b); }
for (let i = 0; i < 3; i++) { const s = part(new THREE.BoxGeometry(0.9, 0.6, 0.9), 0x7F8A9C, {}, 1.5); s.position.set((i - 1) * 0.95, 0.45, (i - 1) * 1.2); raft.add(s); }
const rafter = villager(4); rafter.position.set(0, 0.2, 2.4); raft.add(rafter); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 4.5, 6), toon(0xA86F3D)); rafter.add(pole); pole.position.set(0.5, 1.2, 0.3); pole.rotation.z = 0.5;
const porters = []; for (let i = 0; i < 5; i++) { const p = villager(i + 2, true); river.add(p); porters.push(p); }
river.add(scatter(PALM, 160, () => { const x = (rnd() - 0.5) * 500, z = (rnd() - 0.5) * 300; const d = Math.abs(z - 8 * Math.sin(x * 0.03)); return d < 20 ? null : [x, rbank(x, z), z]; }, 0.8, 1.4, 0x3FA34D));
river.add(scatter(TREE, 500, () => { const x = (rnd() - 0.5) * 600, z = (rnd() - 0.5) * 500; const d = Math.abs(z - 8 * Math.sin(x * 0.03)); return (d < 28 || Math.hypot(x, z - 30) < 30) ? null : [x, rbank(x, z), z]; }, 3, 6, 0x3E9A48));
volc(river, -120, -900, 380, 300, 0.4);
const RL = { and: label('ANDESITE', '#C9D4F0'), volc: label('VOLCANIC ROCK', '#FFFFFF'), prog: label('PROGO RIVER', '#9FD8FF') }; Object.values(RL).forEach(l => river.add(l));

// ======================================================================= CEL PANELS (look of How Cars Work, Part 18 clutch)
const PW = 980, PH = 940, PX = 50, PY = 455;
const C = { ground: 0xF4F1EA, frame: 0xDCD7CE, ink: 0x24272C, yel: 0xE6B94E, grn: 0x74AA9A, blu: 0x8391CE, acc: 0xE54828, earth: 0xC48A5A, stone: 0xA9B2C4 };
const ramp2 = new THREE.DataTexture(new Uint8Array([150, 150, 150, 255, 255, 255, 255, 255]), 2, 1); ramp2.minFilter = ramp2.magFilter = THREE.NearestFilter; ramp2.needsUpdate = true;
const ctoon = (c, ex = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: ramp2, ...ex });
function cpart(geo, color, ex = {}) { const g = new THREE.Group(); const m = new THREE.Mesh(geo, ctoon(color, ex)); g.add(m); g.add(new THREE.Mesh(hullGeo(geo), outlineMat(color, 2.6, PW, PH))); g.userData.mat = m.material; return g; }
const hatchTex = c => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'); x.fillStyle = '#' + new THREE.Color(c).getHexString(); x.fillRect(0, 0, 64, 64);
  x.strokeStyle = '#' + new THREE.Color(c).multiplyScalar(0.6).getHexString(); x.lineWidth = 5; for (let i = -64; i < 128; i += 16) { x.beginPath(); x.moveTo(i, 64); x.lineTo(i + 64, 0); x.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; };
const hatchM = (c, rep = 0.25) => { const t = hatchTex(c); return new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, onBeforeCompile: undefined, userData: { rep } }); };
function celScene() { const s = new THREE.Scene(); s.background = new THREE.Color(C.ground); s.add(new THREE.AmbientLight(0xffffff, 1.2)); const k = new THREE.DirectionalLight(0xffffff, 2.2); k.position.set(-4, 10, 6); s.add(k); return s; }
// shape with world-scaled UVs so hatching has constant density
function shapeMesh(pts, mat, scale = 0.35) { const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); const g = new THREE.ShapeGeometry(sh); const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) * scale, p.getY(i) * scale); return new THREE.Mesh(g, mat); }

// ---- FIG 18-1: half section, earth hill wrapped in a stone shell
const P1 = celScene();
const secG = new THREE.Group(); P1.add(secG); secG.scale.set(1, 1.6, 1);
const hillProf = [[0, 0], [53, 0], [47.5, 4], [37.5, 12], [25.5, 19], [12, 24], [0, 25.5]];
const hillCore = cpart(new THREE.LatheGeometry(hillProf.map(([r, y]) => new THREE.Vector2(r, y)), 40, Math.PI / 2, Math.PI), C.earth, { side: THREE.DoubleSide }); secG.add(hillCore);
const coreCut = shapeMesh([...hillProf.map(([r, y]) => [r, y]), ...hillProf.slice().reverse().map(([r, y]) => [-r, y])], hatchM(C.earth), 0.22); secG.add(coreCut); coreCut.position.z = 0.05;
const shellParts = []; // stepped shell: square tiers cut in half (z <= 0), with hatched cut face
const tiersDef = [[SQ[0], 0, FOOT], ...[0, 1, 2, 3, 4].map(i => [SQ[i + 1], FOOT + i * TH, TH])];
tiersDef.forEach(([s, y0, h], i) => { const g = new THREE.Group(); g.position.y = y0; secG.add(g);
  const geo = new THREE.BoxGeometry(s, h, s / 2); geo.translate(0, h / 2, -s / 4); g.add(cpart(geo, C.stone));
  // hatched cut face: ring between outer edge and hill profile at this height
  const yc = y0 + h / 2; const ri = Math.max(0, hillR(yc) - 1.2); const pts = [[-s / 2, 0], [s / 2, 0], [s / 2, h], [-s / 2, h]];
  const face = shapeMesh(pts, hatchM(C.stone), 0.22); face.position.z = 0.02; g.add(face); g.userData.ri = ri; shellParts.push(g); });
function hillR(y) { for (let i = 0; i < hillProf.length - 1; i++) { const [r0, y0] = hillProf[i], [r1, y1] = hillProf[i + 1]; if (y >= y0 && y <= y1) return lerp(r0, r1, (y - y0) / (y1 - y0)); } return 0; }
const shellCirc = []; for (let j = 0; j < 3; j++) { const geo = new THREE.CylinderGeometry(CR[j], CR[j], CH, 40, 1, false, Math.PI / 2, Math.PI); const g = cpart(geo, C.stone); g.position.y = TOPSQ + j * CH + CH / 2; secG.add(g);
  const f = shapeMesh([[-CR[j], -CH / 2], [CR[j], -CH / 2], [CR[j], CH / 2], [-CR[j], CH / 2]], hatchM(C.stone), 0.22); f.position.z = 0.02; g.add(f); shellCirc.push(g); }
const mainCut = cpart(new THREE.SphereGeometry(6.6, 32, 16, Math.PI / 2, Math.PI, 0, Math.PI / 2), C.yel, { side: THREE.DoubleSide }); mainCut.position.y = TOPC + 1.5; secG.add(mainCut);
const P1L = { stone: 'STONE SHELL', earth: 'EARTH CORE', hill: 'NATURAL HILL' };

// ---- FIG 18-2: joints (knob + hole, dovetail key), then a locked wall
const P2 = celScene();
const jG = new THREE.Group(); P2.add(jG);
// lower block with a round hole (built from a shape with a hole, extruded)
function blockWithHole(w, h, d, hr) { const s = new THREE.Shape([V2(-w / 2, -d / 2), V2(w / 2, -d / 2), V2(w / 2, d / 2), V2(-w / 2, d / 2)]); const hole = new THREE.Path(); hole.absarc(0, 0, hr, 0, Math.PI * 2, true); s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 24 }); g.rotateX(-Math.PI / 2); return g; }
function V2(x, y) { return new THREE.Vector2(x, y); }
const lowB = cpart(blockWithHole(2.4, 1.1, 1.6, 0.32), C.stone); jG.add(lowB);
const holeBot = new THREE.Mesh(new THREE.CircleGeometry(0.32, 24).rotateX(-Math.PI / 2), ctoon(0x4A5060)); holeBot.position.y = 0.6; jG.add(holeBot);
const holeFill = cpart(new THREE.CylinderGeometry(0.32, 0.32, 0.5, 24), 0x5A6274); holeFill.position.y = 0.35; jG.add(holeFill);
const upB = new THREE.Group(); jG.add(upB); upB.add(cpart(new THREE.BoxGeometry(2.4, 1.1, 1.6).translate(0, 0.55, 0), C.blu)); const knob = cpart(new THREE.CylinderGeometry(0.3, 0.3, 0.45, 24).translate(0, -0.22, 0), C.yel); upB.add(knob);
// dovetail: two blocks side by side with half-dovetail notches, butterfly key drops in
function notched(w, h, d, side) { const n = side; // side = +1 notch on +x edge, -1 on -x edge
  const ex = n * w / 2, a = 0.22, b = 0.42, L = 0.42;
  const pts = n > 0 ? [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, -b], [w / 2 - L, -a], [w / 2 - L, a], [w / 2, b], [w / 2, d / 2], [-w / 2, d / 2]] : [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2], [-w / 2, b], [-w / 2 + L, a], [-w / 2 + L, -a], [-w / 2, -b]];
  const s = new THREE.Shape(pts.map(([x, y]) => V2(x, y))); const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g; }
const dvG = new THREE.Group(); P2.add(dvG);
const dvA = cpart(notched(2.0, 1.1, 1.6, 1), C.stone), dvB = cpart(notched(2.0, 1.1, 1.6, -1), C.grn); dvA.position.x = -1.0; dvB.position.x = 1.0; dvG.add(dvA, dvB);
const keyShape = new THREE.Shape([[-0.42, -0.42], [0, -0.22], [0.42, -0.42], [0.42, 0.42], [0, 0.22], [-0.42, 0.42]].map(([x, y]) => V2(x, y)));
// butterfly: narrow waist at x = 0 along the joint
const bfly = new THREE.Shape([[-0.42, -0.42], [0, -0.22], [0.42, -0.42], [0.42, 0.42], [0, 0.22], [-0.42, 0.42]].map(([x, y]) => V2(y, x)));
const keyG = cpart(new THREE.ExtrudeGeometry(new THREE.Shape([[-0.42, -0.42], [-0.42, 0.42], [0, 0.22], [0.42, 0.42], [0.42, -0.42], [0, -0.22]].map(([x, y]) => V2(x, y))), { depth: 0.9, bevelEnabled: false }).rotateX(-Math.PI / 2), C.yel); dvG.add(keyG);
// locked wall (3 rows, staggered) for scene 6
const wallG = new THREE.Group(); P2.add(wallG); const wallBlocks = [];
for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { const b = cpart(new THREE.BoxGeometry(1.95, 1.05, 1.4), [C.stone, C.grn, C.blu][(r + i) % 3]); b.position.set((i - 1.5) * 2.0 + (r % 2) * 1.0 - 0.5, 0.53 + r * 1.08, 0); wallG.add(b); wallBlocks.push(b); }
for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) { const k = cpart(new THREE.BoxGeometry(0.34, 0.12, 0.5), C.yel); k.position.set((i - 1) * 2.0 + (r % 2) * 1.0 - 0.5 + 0.5, 1.08 + r * 1.08 - 0.02, 0); wallG.add(k); }
function arrowMesh(len = 1.6, r = 0.07) { const g = new THREE.Group(); const sh = cpart(new THREE.CylinderGeometry(r, r, len, 10).translate(0, len / 2, 0), C.acc); g.add(sh); const hd = cpart(new THREE.ConeGeometry(r * 3, r * 6, 14).translate(0, len + r * 3, 0), C.acc); g.add(hd); return g; }
const push = arrowMesh(1.6); push.rotation.z = -Math.PI / 2; P2.add(push);

// ---- FIG 18-3: stupa half section with the hidden Buddha
const P3 = celScene();
const stG = new THREE.Group(); P3.add(stG);
const prof = [[1.75, 0], [1.75, 0.3], [1.6, 0.36], [1.7, 0.5], [1.72, 0.9], [1.6, 1.6], [1.35, 2.2], [0.95, 2.65], [0.45, 2.92], [0.0, 2.98]];
const inner = prof.map(([r, y]) => [Math.max(0, r - 0.16), Math.min(y, 2.82)]);
const stOuter = cpart(new THREE.LatheGeometry(prof.map(([r, y]) => V2(r, y)), 40, Math.PI / 2, Math.PI), C.stone, { side: THREE.DoubleSide, map: stupaTex }); stG.add(stOuter);
const stInner = new THREE.Mesh(new THREE.LatheGeometry(inner.map(([r, y]) => V2(r, y)), 40, Math.PI / 2, Math.PI), ctoon(0x3A3E4A, { side: THREE.BackSide })); stG.add(stInner);
const cutPts = [...prof.map(([r, y]) => [r, y]), ...inner.slice().reverse().map(([r, y]) => [r, y])];
const stCutR = shapeMesh(cutPts, hatchM(C.stone), 2.5), stCutL = shapeMesh(cutPts.map(([x, y]) => [-x, y]), hatchM(C.stone), 2.5); stCutR.position.z = stCutL.position.z = 0.003; stG.add(stCutR, stCutL);
const stFull = cpart(new THREE.LatheGeometry(prof.map(([r, y]) => V2(r, y)), 40), C.stone, { map: stupaTex }); stG.add(stFull);
const harmika = cpart(new THREE.BoxGeometry(0.7, 0.5, 0.7).translate(0, 3.2, 0), C.frame); stG.add(harmika); const spire = cpart(new THREE.ConeGeometry(0.22, 0.7, 10).translate(0, 3.75, 0), C.frame); stG.add(spire);
const platF = cpart(new THREE.BoxGeometry(6, 0.3, 4).translate(0, -0.15, -1), C.frame); stG.add(platF);
const budd = cpart(buddhaGeo(1.45), C.yel); budd.position.set(0, 0.02, -0.55); stG.add(budd);
const beams = []; for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.09, 1.5, 6), new THREE.MeshBasicMaterial({ color: 0xF6D77A, transparent: true, opacity: 0, depthWrite: false })); stG.add(b); beams.push(b);
  const a = Math.PI * (0.62 + i * 0.075), y = 1.1 + (i % 3) * 0.45; const from = V3(Math.cos(a) * 1.65, y, -Math.sin(a) * 1.65 * 0.9), to = V3(0, 0.75, -0.55); const d = to.clone().sub(from); b.position.copy(from.clone().add(to).multiplyScalar(0.5)); b.scale.y = d.length() / 1.5; b.quaternion.setFromUnitVectors(Y, d.normalize()); }

const panelR = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); panelR.setSize(PW, PH); panelR.setPixelRatio(1);
const pcam = new THREE.PerspectiveCamera(30, PW / PH, 0.1, 500);

// ======================================================================= scenes
const scenes = [];
// 0 hook: sunrise over the Kedu plain
scenes.push({ from: 0, update: (t, lt, u) => {
  worldReset(t); const cp = orbit(lerp(-0.95, -0.55, ease(u)), lerp(210, 150, ease(u)), lerp(70, 46, ease(u))), tgt = V3(0, lerp(16, 20, u), 0);
  WL.m3.position.set(0, 50, 0); show(WL.m3, t, wt(0, 'fifty'), wt(0, 'twelve') - 0.3, cp, 0.032);
  hud(WL.mortar, cp, tgt, 50, 0, 0.48); show(WL.mortar, t, wt(0, 'mortar'), wt(0, 'twelve') - 0.05, cp, 0.03);
  hud(WL.y1200, cp, tgt, 50, 0, 0.48); show(WL.y1200, t, wt(0, 'twelve'), 99, cp, 0.03);
  return { world, cam: { pos: cp, tgt, fov: 50 }, exposure: envW(t) };
} });
// 1 title: up the east stairs, golden morning
scenes.push({ from: 1, update: (t, lt, u) => {
  worldReset(t); const cp = orbit(lerp(-0.3, -0.05, ease(u)), lerp(150, 128, ease(u)), lerp(16, 30, ease(u)));
  return { world, cam: { pos: cp, tgt: V3(0, lerp(14, 16, ease(u)), 0), fov: 50 }, exposure: envW(t) };
} });
// 2 AD 800, Java: the natural hill, crews arrive
const M0 = S[2].a - 0.15, M1 = wt(2, 'builders') - 0.25;   // Karte: „Around the year 800, on the island of Java,“
const MAP = await makeMap({ land: 'map_land.json', from: [111.5, -2.5, 20], to: [110.25, -7.45, 150],
  light: [{ text: 'INDIAN OCEAN', lon: 104.5, lat: -10.5, at: M0 + 0.2, size: 46, zmax: 70 }, { text: 'JAVA SEA', lon: 111.5, lat: -5.0, at: M0 + 0.3, size: 42 },
    { text: 'Mt Merapi', lon: 110.446, lat: -7.541, at: M0 + 1.4, peak: true, size: 38, spacing: 1, zmin: 70, tx: 110, ty: 8 }],
  big: [{ text: 'JAVA', lon: 108.3, lat: -6.85, at: wt(2, 'java') - 0.15, size: 70, spacing: 16 }],
  site: { lon: 110.2038, lat: -7.6079, name: 'BOROBUDUR', at: wt(2, 'java') + 0.25, dx: -20, dy: 190 } });
scenes.push({ from: 2, update: (t, lt, u) => {
  if (t < M1) return { map: (t - M0) / (M1 - M0) };
  worldReset(t); B.visible = false; plaza.visible = false; hill.visible = true; const th = wt(2, 'hill'); hill.scale.y = 1;
  crew.forEach((p, i) => { p.visible = true; const a = i / crew.length * 6.283 + 0.3; const r = lerp(80, 57, ease(clamp((t - M1 - i * 0.12) / 3))); p.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); p.rotation.y = -a + Math.PI; walkPose(p, t * 6 + i, r > 58 ? 0.45 : 0.05); });
  const cp = orbit(lerp(-0.4, -0.15, ease(u)), lerp(125, 105, ease(u)), lerp(30, 24, u)), tgt = V3(0, 9, 0);
    WL.hill.position.set(0, 34, 0); show(WL.hill, t, th, 99, cp, 0.033);
  return { world, cam: { pos: cp, tgt, fov: 50 }, exposure: envW(t) };
} });
// 3 PANEL FIG 18-1: stone shell over an earth core
scenes.push({ from: 3, noFade: true, update: (t, lt, u) => {
  worldReset(t); B.visible = false; plaza.visible = false; hill.visible = true;
  const tw = wt(3, 'wrapped'), tsh = wt(3, 'shell'), tc = wt(3, 'core');
  const sk = clamp((t - tw + 0.2) / (tsh - tw + 0.3)); shellParts.forEach((g, i) => { const k = clamp(sk * 6 - i); g.visible = k > 0.01; g.scale.y = Math.max(0.01, back(k)); });
  shellCirc.forEach((g, j) => { const k = clamp(sk * 6 - 4 - j * 0.5); g.visible = k > 0.01; g.scale.y = Math.max(0.01, back(k)); }); mainCut.visible = sk > 0.97; mainCut.scale.setScalar(Math.max(0.01, back((sk - 0.97) / 0.03)));
  hillCore.userData.mat.color.set(C.earth); coreCut.material.opacity = 1;
  const pc = { pos: V3(lerp(36, 24, ease(u)), lerp(60, 52, ease(u)), lerp(232, 218, ease(u))), tgt: V3(0, 21, -10), fov: 30 };
  const labels = [];
  if (t > tsh - 0.05) labels.push({ text: P1L.stone, color: '#5A6A90', at: V3(-50, 12 * 1.6, 0), dx: -10, dy: -170, t0: tsh });
  if (t > tc - 0.05) labels.push({ text: P1L.earth, color: '#A0582A', at: V3(10, 8 * 1.6, 0), dx: 150, dy: 170, t0: tc });
  return { world, cam: { pos: orbit(-0.4, 150, 40), tgt: V3(0, 10, 0), fov: 50 }, exposure: envW(t), panel: { scene: P1, cam: pc, fig: 'FIG. 18-1   BOROBUDUR · HALF SECTION', l: 'WEST', r: 'EAST', foot: 'NOT TO SCALE · HEIGHT x1.6', labels, t0: S[3].a - 0.15, t1: S[4].a - 0.15 } };
} });
// 4 river Progo: andesite out of the riverbed, rafts and shoulder poles
scenes.push({ from: 4, scene: 'river', update: (t, lt, u) => {
  Object.values(RL).forEach(l => l.visible = false);
  const ta = wt(4, 'andesite'), tv = wt(4, 'volcanic'), tp = wt(4, 'progo');
  ripples.forEach(r => { const k = (t * 0.25 + r.userData.o) % 1; const x = r.userData.x + k * 30; r.position.set(x, -0.85, 8 * Math.sin(x * 0.03) + r.userData.dz); r.material.opacity = 0.8 * Math.sin(k * Math.PI); });
  const pry = Math.sin(clamp((lt - 0.4) / 1.2) * Math.PI / 2); bar.rotation.z = lerp(0.9, 0.3, pry); prier.userData.arms.forEach(a => a.rotation.z = lerp(1.6, 0.9, pry));
  const lift = seg(t, ta - 0.6, ta + 0.6); pried.position.set(3.6, lerp(-1.25, -0.6, lift), 8 * Math.sin(3.6 * 0.03) + 3.6); pried.rotation.z = lerp(0, -0.7, lift);
  raft.position.set(-26 + lt * 1.6, -0.75 + 0.05 * Math.sin(t * 2), 8 * Math.sin((-26 + lt * 1.6) * 0.03) - 2); raft.rotation.y = 0.05 * Math.sin(t);
  rafter.rotation.y = 0; pole.rotation.z = 0.5 + 0.25 * Math.sin(t * 1.6);
  porters.forEach((p, i) => { const x = -6 + (lt * 1.25) - i * 2.6; p.position.set(x, rbank(x, 15), 8 * Math.sin(x * 0.03) + 12.5 + (i % 2) * 0.6); p.rotation.y = 0; walkPose(p, lt * 6.5 + i, 0.4); });
  const cp = V3(lerp(-6, 8, ease(u)), lerp(4.5, 9, ease(u)), lerp(24, 30, ease(u))), tgt = V3(lerp(1, 0, u), -0.2, lerp(4, 6, u));
  RL.and.position.set(3.6, 1.5, 8 * Math.sin(3.6 * 0.03) + 3.6); show(RL.and, t, ta, tv - 0.05, cp, 0.033);
  hud(RL.volc, cp, tgt, 50, 0, 0.48); show(RL.volc, t, tv, tp - 0.05, cp, 0.03);
  hud(RL.prog, cp, tgt, 50, 0, 0.48); show(RL.prog, t, tp, 99, cp, 0.03);
  return { world: river, cam: { pos: cp, tgt, fov: 50 }, exposure: envRiver.set(PRE.day) };
} });
// 5 PANEL FIG 18-2: knob into hole, dovetail key
scenes.push({ from: 5, noFade: true, update: (t, lt, u) => {
  worldReset(t); const tk = wt(5, 'knobs'), th = wt(5, 'holes'), td = wt(5, 'dovetail');
  jG.visible = true; dvG.visible = true; wallG.visible = false; push.visible = false;
  jG.position.set(-2.0, 0, 0); dvG.position.set(1.6, 0, 0);
  const dk = seg(t, S[5].a + 0.6, tk + 0.5); upB.position.set(0, lerp(3.4, 1.12, dk) + (dk >= 1 ? 0 : 0), 0); upB.position.y -= 0.03 * Math.sin(clamp((t - tk - 0.5) / 0.25) * Math.PI);
  knob.userData.mat.emissive.setRGB(0.25 * seg(t, tk - 0.2, tk + 0.1), 0.18 * seg(t, tk - 0.2, tk + 0.1), 0); holeFill.visible = false;
  const kk = seg(t, td - 0.2, td + 1.1); keyG.position.set(0, lerp(2.4, 0.2, kk), 0); keyG.rotation.y = Math.PI / 2;
  const pc = { pos: V3(lerp(-1.2, -0.5, ease(u)), lerp(7.0, 6.4, ease(u)), lerp(14.4, 13.2, ease(u))), tgt: V3(0.3, 1.0, 0), fov: 30 };
  const labels = [];
  if (t > tk - 0.05) labels.push({ text: 'KNOB', color: '#9A7A1E', at: V3(-2.0, 1.0, 0.3), dx: -60, dy: 170, t0: tk });
  if (t > th - 0.05) labels.push({ text: 'HOLE', color: '#4A5A80', at: V3(-2.0, 0.6, 0.8), dx: 60, dy: 230, t0: th });
  if (t > td - 0.05) labels.push({ text: 'DOVETAIL KEY', color: '#9A7A1E', at: V3(1.6, keyG.position.y + 0.9, 0), dx: 60, dy: -170, t0: td });
  return { world, cam: { pos: orbit(0.3, 150, 34), tgt: V3(0, 14, 0), fov: 50 }, exposure: envW(t), panel: { scene: P2, cam: pc, fig: 'FIG. 18-2   ANDESITE JOINTS · NO MORTAR', l: 'KNOB + HOLE', r: 'DOVETAIL', foot: 'SLOW MOTION · NOT TO SCALE', labels, t0: S[5].a - 0.15, t1: 1e9 } };
} });
// 6 PANEL (same figure): the puzzle wall cannot slide apart
scenes.push({ from: 6, noFade: true, update: (t, lt, u) => {
  worldReset(t); const tg = wt(6, 'grips'), ts = wt(6, 'slide');
  const sw = seg(t, S[6].a - 0.15, S[6].a + 0.5); jG.visible = sw < 0.98; dvG.visible = sw < 0.98; jG.position.set(-2.0 - 8 * sw, 0, 0); dvG.position.set(1.6 + 8 * sw, 0, 0);
  wallG.visible = true; wallG.position.y = lerp(-5, 0, back(seg(t, S[6].a, S[6].a + 0.9)));
  const pk = seg(t, ts - 0.9, ts - 0.2); push.visible = pk > 0.01; push.position.set(lerp(-7.6, -6.5, pk), 1.6, 0.9);
  const shake = Math.sin(t * 38) * 0.03 * clamp((t - ts + 0.2) / 0.2) * (1 - clamp((t - ts - 0.6) / 0.5)); wallG.position.x = shake;
  wallBlocks.forEach((b, i) => b.userData.mat.emissive.setRGB(0, 0, 0));
  const pc = { pos: V3(lerp(-2.0, -1.0, ease(u)), lerp(6.5, 6.0, ease(u)), lerp(24.5, 23.0, ease(u))), tgt: V3(-1.2, 1.6, 0), fov: 30 };
  const labels = [];
  if (t > tg - 0.05) labels.push({ text: 'EACH STONE GRIPS THE NEXT', color: '#24272C', at: V3(0, 3.3, 0), dx: 0, dy: -170, t0: tg });
  if (t > ts - 0.05) labels.push({ text: 'NO SLIDING', color: '#E54828', at: V3(-5.4, 1.6, 0.9), dx: 30, dy: 200, t0: ts });
  return { world, cam: { pos: orbit(0.35, 148, 33), tgt: V3(0, 14, 0), fov: 50 }, exposure: envW(t), panel: { scene: P2, cam: pc, fig: 'FIG. 18-2   ANDESITE JOINTS · NO MORTAR', l: '', r: '', foot: 'SLOW MOTION · NOT TO SCALE', labels, t0: -1e9, t1: S[7].a - 0.15 } };
} });
// 7 five square terraces rise, relief panels
scenes.push({ from: 7, update: (t, lt, u) => {
  worldReset(t); BU.circ.forEach(x => grow(x, 0)); BU.main.visible = false; BU.stupa.count = 0; BU.niche.count = BU.buddha.count = 0;
  const t5 = wt(7, 'five'), tp = wt(7, 'panels');
  BU.terr.forEach((x, i) => grow(x, clamp((t - (t5 - 0.6 + i * 0.42)) / 0.5))); BU.stairs.visible = t > t5 + 1.5;
  crew.forEach((p, i) => { p.visible = true; const a = i / crew.length * 6.283; const r = 64; p.position.set(Math.cos(a) * r + Math.sin(t * 0.5 + i) * 2, 0, Math.sin(a) * r); p.rotation.y = -a + Math.PI / 2; walkPose(p, t * 6 + i, 0.4); });
  const pk = seg(t, tp - 0.3, tp + 0.4); BU.terr.forEach(x => x.children[0].material.forEach && x.children[0].material.forEach(m => m.emissive && m.map && m.emissive.setRGB(0.18 * pk * (0.6 + 0.4 * Math.sin(t * 4)), 0.14 * pk * (0.6 + 0.4 * Math.sin(t * 4)), 0.02 * pk)));
  const cp = orbit(lerp(0.55, 0.85, ease(u)), lerp(150, 125, ease(u)), lerp(40, 30, u)), tgt = V3(0, 11, 0);
  WL.t5.position.set(0, 32, 0); show(WL.t5, t, t5, 99, cp, 0.032);
  hud(WL.pan, cp, tgt, 50, 0, 0.48); show(WL.pan, t, tp, 99, cp, 0.03);
  return { world, cam: { pos: cp, tgt, fov: 50 }, exposure: envW(t) };
} });
// 8 432 Buddhas in niches (tracking along a gallery wall)
scenes.push({ from: 8, update: (t, lt, u) => {
  worldReset(t); BU.circ.forEach(x => grow(x, 0)); BU.main.visible = false; BU.stupa.count = 0; BU.terr.forEach(x => x.children[0].material.forEach && x.children[0].material.forEach(m => m.emissive && m.emissive.setRGB(0, 0, 0)));
  const tb = wt(8, 'four'), tn = wt(8, 'niches'); const k = clamp((t - tb + 0.2) / (tn - tb + 0.6)); const n = Math.round(432 * ease(k)); BU.niche.count = 432; BU.buddha.count = n;
  const cp = V3(lerp(70, 64, ease(u)), lerp(12, 15, u), lerp(-84, -78, ease(u))), tgt = V3(lerp(26, 6, ease(u)), FOOT + TH, -54);
  cntB.visible = t > tb - 0.1; cntB.userData.set(`${n} BUDDHAS`); hud(cntB, cp, tgt, 50, 0, 0.48); fixSize(cntB, cp, 0.034);
  return { world, cam: { pos: cp, tgt, fov: 50 }, exposure: envW(t) };
} });
// 9 three round terraces, 72 stupas ring by ring (golden hour)
scenes.push({ from: 9, update: (t, lt, u) => {
  worldReset(t); const tt = wt(9, 'three'), t72 = wt(9, 'seventy'), tst = wt(9, 'stupas');
  BU.circ.forEach((x, j) => grow(x, clamp((t - tt + 0.3 - j * 0.3) / 0.45))); const sk = clamp((t - t72 + 0.4) / (tst - t72 + 0.8)); BU.stupa.count = Math.round(72 * sk); BU.main.visible = t > tst + 0.2; BU.main.scale.set(1, Math.max(0.01, back((t - tst - 0.2) / 0.5)), 1);
  const cp = orbit(lerp(-2.2, -2.6, ease(u)), lerp(95, 82, ease(u)), lerp(58, 50, u)), tgt = V3(0, 24, 0);
  WL.circ.position.set(0, 44, 0); show(WL.circ, t, tt, t72 - 0.05, cp, 0.03);
  cntS.visible = t > t72 - 0.1; cntS.userData.set(`${BU.stupa.count} STUPAS`); hud(cntS, cp, tgt, 50, 0, 0.48); fixSize(cntS, cp, 0.034);
  return { world, cam: { pos: cp, tgt, fov: 50 }, exposure: envW(t) };
} });
// 10 PANEL FIG 18-3: inside a stupa (sunset outside)
scenes.push({ from: 10, noFade: true, update: (t, lt, u) => {
  worldReset(t); const th = wt(10, 'holes'), ti = wt(10, 'inside'), thd = wt(10, 'hidden');
  const op = seg(t, ti - 0.5, ti + 0.4); stFull.visible = op < 0.5; stOuter.visible = stInner.visible = stCutL.visible = stCutR.visible = op >= 0.5; budd.visible = op >= 0.5;
  stFull.children[0].material.emissive.setRGB(0.12 * seg(t, th - 0.2, th + 0.2) * (0.5 + 0.5 * Math.sin(t * 6)), 0.08 * seg(t, th - 0.2, th + 0.2) * (0.5 + 0.5 * Math.sin(t * 6)), 0);
  const bk = seg(t, thd - 0.3, thd + 0.6); beams.forEach((b, i) => b.material.opacity = 0.55 * bk * (0.8 + 0.2 * Math.sin(t * 3 + i))); budd.userData.mat.color.set(0x8E8676).lerp(new THREE.Color(C.yel), bk);
  const pc = { pos: V3(lerp(7.5, 6.0, ease(u)), lerp(4.2, 3.4, ease(u)), lerp(10.5, 9.0, ease(u))), tgt: V3(0, 1.55, -0.3), fov: 30 };
  const labels = [];
  if (t > th - 0.05) labels.push({ text: 'DIAMOND HOLES', color: '#5A6A90', at: V3(-1.2, 1.9, -1.0), dx: -40, dy: -190, t0: th });
  if (t > thd - 0.05) labels.push({ text: 'HIDDEN BUDDHA', color: '#9A7A1E', at: V3(0, 0.9, -0.55), dx: 150, dy: 190, t0: thd });
  return { world, cam: { pos: orbit(-2.5, 90, 44), tgt: V3(0, 26, 0), fov: 50 }, exposure: envW(t), panel: { scene: P3, cam: pc, fig: 'FIG. 18-3   STUPA · HALF SECTION', l: '', r: '', foot: '1 OF 72 · NOT TO SCALE', labels, t0: S[10].a - 0.15, t1: S[11].a - 0.15 } };
} });
// 11 rain: 100 spouts spit the water off the corners
scenes.push({ from: 11, update: (t, lt, u) => {
  worldReset(t); rain.visible = true; const ra = rain.geometry.attributes.position.array, rb = rain.userData.base;
  for (let i = 0; i < ra.length; i += 6) { const y = ((rb[i + 1] - t * 34) % 90 + 90) % 90; ra[i + 1] = y; ra[i + 4] = y - 2.4; ra[i] = rb[i] + 40; ra[i + 3] = rb[i + 3] + 40; ra[i + 2] = rb[i + 2] + 40; ra[i + 5] = rb[i + 5] + 40; } rain.geometry.attributes.position.needsUpdate = true;
  const tsp = wt(11, 'spouts'), tsi = wt(11, 'spit'); const jk = seg(t, tsp - 0.6, tsp + 0.3) * (0.7 + 0.3 * seg(t, tsi - 0.2, tsi + 0.3)); jets.visible = jk > 0.01;
  const ja = jets.geometry.attributes.position.array; BU.spoutTip.forEach((p, s) => { const a = Math.floor(s / 5) % 4 * Math.PI / 2; const dx = Math.sin(a), dz = Math.cos(a);
    for (let k = 0; k < 14; k++) { const tt = ((t * 1.3 + k / 14 + s * 0.13) % 1) * 1.1; const v = 4 * jk; const i = (s * 14 + k) * 3; ja[i] = p.x + dx * v * tt; ja[i + 1] = p.y - 4.9 * tt * tt; ja[i + 2] = p.z + dz * v * tt; } });
  jets.geometry.attributes.position.needsUpdate = true;
  const cp = V3(lerp(-40, -30, ease(u)), lerp(10, 13, ease(u)), lerp(-92, -84, ease(u))), tgt = V3(lerp(-18, -8, u), lerp(9, 11, u), -50);
  hud(WL.spout, cp, tgt, 50, 0, 0.48); show(WL.spout, t, tsp, 99, cp, 0.03);
  return { world, cam: { pos: cp, tgt, fov: 50 }, exposure: envW(t) };
} });
// 12 1814: 200 men clear the jungle off the temple in two months
scenes.push({ from: 12, update: (t, lt, u) => {
  worldReset(t); ivy.visible = true; torches.forEach((x, i) => { x.visible = true; flicker(t, x, i); });
  const t18 = wt(12, '1814'), tm = wt(12, 'two'), tdig = wt(12, 'dig'); const ck = clamp((t - tm) / (DUR - 1.0 - tm));
  const m = new THREE.Matrix4(), sc = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s3 = new THREE.Vector3();
  ivyM.forEach((M, i) => { const k = clamp(ck * 1.4 - (i / ivyM.length) * 0.6); M.decompose(p, q, s3); s3.multiplyScalar(Math.max(0.001, 1 - ease(k))); m.compose(p, q, s3); ivy.setMatrixAt(i, m); }); ivy.instanceMatrix.needsUpdate = true;
  diggers.forEach((d, i) => { d.visible = true; const sw = Math.sin(t * 6 + d.userData.ph); d.userData.arms.forEach(a => a.rotation.z = 1.2 + 0.7 * sw * seg(t, tm - 0.5, tm)); });
  const cp = orbit(lerp(-0.7, -0.45, ease(u)), lerp(130, 160, ease(u)), lerp(28, 48, ease(u))), tgt = V3(0, 15, 0);
  hud(WL.y1814, cp, tgt, 50, 0, 0.48); show(WL.y1814, t, t18, tm - 0.05, cp, 0.03);
  hud(WL.men, cp, tgt, 50, 0, 0.48); show(WL.men, t, tm, 99, cp, 0.03);
  return { world, cam: { pos: cp, tgt, fov: 50 }, exposure: envW(t) };
} });

// ======================================================================= runtime (main render + framed cel panel)
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05; renderer.localClippingEnabled = true;
// ---- Untertitel laut Spezifikation: 78 px, max. 3 Wörter, weiß mit 6-px-Kontur #1A1A1A, Schlüsselwörter #FFD34D,
// Mitte bei 65 % Höhe, unten 380 px und rechts 140 px frei; in Nahaufnahmen in dunklem abgerundeten Kasten.
function makeSubs(timing, script) {
  const keys = (script.keys || []).map(k => k.toLowerCase().replace(/[^a-z0-9]/g, '')); const groups = []; const bySent = {};
  timing.words.forEach(w => (bySent[w.s] = bySent[w.s] || []).push(w));
  for (const s in bySent) { const ws = bySent[s]; let i = 0; while (i < ws.length) { let n = Math.min(3, ws.length - i); for (let k = 0; k < n - 1; k++) if (/[,.:;!?]$/.test(ws[i + k].w)) { n = k + 1; break; } groups.push({ a: ws[i].a, b: ws[i + n - 1].b, words: ws.slice(i, i + n) }); i += n; } }
  for (let i = 0; i < groups.length; i++) groups[i].end = i + 1 < groups.length ? Math.min(groups[i + 1].a, groups[i].b + 0.6) : groups[i].b + 0.8;
  const FONT = '"DejaVu Sans", "Liberation Sans", Arial, sans-serif', CX = (W - 140) / 2, CY = Math.round(H * 0.65), MAXW = W - 140 - 80;
  return function draw(ctx, t, boxed) {
    ctx.save(); ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.font = `800 44px ${FONT}`; ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.fillStyle = '#F5D9A0';
    ctx.strokeText(script.title.toUpperCase(), W / 2, 150); ctx.fillText(script.title.toUpperCase(), W / 2, 150);
    let fs = 92; ctx.font = `900 ${fs}px ${FONT}`; while (ctx.measureText(script.sub).width > W - 90) { fs -= 4; ctx.font = `900 ${fs}px ${FONT}`; }
    ctx.lineWidth = 14; ctx.strokeText(script.sub, W / 2, 250); ctx.fillStyle = '#FFFFFF'; ctx.fillText(script.sub, W / 2, 250); ctx.restore();
    const g = groups.find(g => t >= g.a - 0.05 && t < g.end); if (!g) return;
    ctx.save(); ctx.font = `900 78px ${FONT}`; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.textAlign = 'left';
    const parts = g.words.map(w => w.w.replace(/[,.:;!?]+$/, '').toUpperCase()); const sp = 22; const widths = parts.map(p => ctx.measureText(p).width);
    const total = widths.reduce((a, b) => a + b, 0) + sp * (parts.length - 1); const scale = Math.min(1, MAXW / total);
    ctx.translate(CX, CY); ctx.scale(scale, scale); const pop = 1 + 0.06 * Math.max(0, 1 - (t - g.a) / 0.12); ctx.scale(pop, pop);
    if (boxed) { ctx.fillStyle = 'rgba(26,26,26,0.88)'; ctx.beginPath(); ctx.roundRect(-total / 2 - 30, -62, total + 60, 124, 26); ctx.fill(); }
    let x = -total / 2;
    parts.forEach((p, i) => { const key = keys.includes(g.words[i].w.toLowerCase().replace(/[^a-z0-9]/g, ''));
      ctx.lineWidth = 12; ctx.strokeStyle = '#1A1A1A'; ctx.strokeText(p, x, 4); ctx.fillStyle = key ? '#FFD34D' : '#FFFFFF'; ctx.fillText(p, x, 4); x += widths[i] + sp; });
    ctx.restore(); };
}
const out = document.getElementById('out'); const ctx = out.getContext('2d'); const overlay = makeSubs(timing, script);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const NOCAST = new Set([ter, plaza]); world.traverse(o => { if (o.isMesh && o.material && o.material.isMeshToonMaterial) { o.receiveShadow = true; o.castShadow = !(o.isInstancedMesh && o.count > 200) && !NOCAST.has(o) && !o.userData.noCast; } });
river.traverse(o => { if (o.isMesh && o.material && o.material.isMeshToonMaterial) { o.receiveShadow = true; o.castShadow = !(o.isInstancedMesh && o.count > 120) && o !== rter && o !== water; } });
const FX = { 0: { b: 1, s: 1 }, 1: { b: 1, s: 1, c: 1 }, 2: { b: 1, s: 1 }, 7: { b: 1, s: 1, r: 1 }, 8: { b: 1 }, 9: { b: 1, s: 1 } }, CHAP = new Set([2, 7, 11]);

const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 8000);
const starts = scenes.map(s => s.at !== undefined ? s.at : Math.max(0, S[s.from].a - 0.15));
const BLACK = new THREE.Color(0); const bloomC = document.createElement('canvas'); bloomC.width = W / 4; bloomC.height = H / 4; const bc = bloomC.getContext('2d');
function placeCam(c, cam, w, h) { c.position.copy(cam.pos); c.fov = cam.fov || 50; c.aspect = w / h; c.near = cam.near || 0.1; c.updateProjectionMatrix(); c.up.set(0, 1, 0); c.lookAt(cam.tgt); }
function drawPanel(st, t) {
  const open = clamp((t - st.t0) / 0.067) * (1 - clamp((t - st.t1 + 0.067) / 0.067)); if (open <= 0.001) return;
  placeCam(pcam, st.cam, PW, PH); panelR.render(st.scene, pcam);
  const k = 1; const cx = PX + PW / 2, cy = PY + PH / 2;
  ctx.save(); ctx.globalAlpha = clamp(open * 1.6); ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-cx, -cy);
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 12; ctx.fillStyle = '#F4F1EA'; ctx.beginPath(); ctx.roundRect(PX, PY, PW, PH, 34); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.save(); ctx.beginPath(); ctx.roundRect(PX, PY, PW, PH, 34); ctx.clip(); ctx.drawImage(panelR.domElement, PX, PY);
  ctx.font = '600 30px Plex'; ctx.fillStyle = '#24272C'; ctx.textBaseline = 'alphabetic'; ctx.fillText(st.fig, PX + 40, PY + 56);
  ctx.font = '600 23px Plex'; ctx.fillStyle = '#6E6A62'; if (st.l) ctx.fillText(st.l, PX + 40, PY + 104); if (st.r) { ctx.textAlign = 'right'; ctx.fillText(st.r, W - 150, PY + 104); }
  ctx.textAlign = 'right'; ctx.fillText(st.foot, W - 150, PY + PH - 34); ctx.textAlign = 'left';
  // labels with leader lines
  for (const L of st.labels) { const p = L.at.clone().project(pcam); const ax = PX + (p.x + 1) / 2 * PW, ay = PY + (1 - p.y) / 2 * PH; const a = clamp((t - L.t0 + 0.03) / 0.18);
    ctx.font = '600 28px Plex'; const tw = ctx.measureText(L.text).width + 36; let bx = clamp(ax + L.dx - tw / 2, PX + 24, W - 150 - tw), by = clamp(ay + L.dy - 28, PY + 130, 1130);
    ctx.globalAlpha = a * clamp(open * 1.6); ctx.strokeStyle = L.color; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx + tw / 2, by + (by > ay ? 0 : 56)); ctx.stroke();
    ctx.fillStyle = L.color; ctx.beginPath(); ctx.arc(ax, ay, 7, 0, 7); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.roundRect(bx, by, tw, 56, 10); ctx.fill(); ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = L.color; ctx.fillText(L.text, bx + 18, by + 38); }
  ctx.restore();
  ctx.globalAlpha = clamp(open * 1.6); ctx.strokeStyle = '#DCD7CE'; ctx.lineWidth = 7; ctx.beginPath(); ctx.roundRect(PX, PY, PW, PH, 34); ctx.stroke();
  ctx.restore();
}
window.renderFrame = t => {
  let i = 0; while (i + 1 < scenes.length && t >= starts[i + 1]) i++;
  const sc = scenes[i]; const t0 = starts[i], t1 = i + 1 < scenes.length ? starts[i + 1] : DUR; const lt = t - t0, u = (t - t0) / (t1 - t0);
  const r = sc.update(t, lt, u);
  if (r.map !== undefined) { MAP.draw(ctx, r.map, t); const f = Math.min(CHAP.has(i) ? clamp(lt / 0.22) : 1, 1); if (f < 1) { ctx.fillStyle = `rgba(0,0,0,${1 - f})`; ctx.fillRect(0, 0, W, H); } overlay(ctx, t, false); return out.toDataURL('image/jpeg', 0.92); }
  placeCam(camera, r.cam, W, H); renderer.toneMappingExposure = 1.0; camera.updateMatrixWorld();
  const env = r.world === world ? envWorld : envRiver; env.uniforms(camera); GU.uTime.value = t; const nt = GU.uNight.value;
  VOLCM.forEach(m => m.material.color.set(0x6C7A92).lerp(env.cur.hor, m.userData.far).lerp(new THREE.Color(0x2A3858), nt * 0.7));
  if (r.world === world && !r.panel) { const fx = FX[i] || {}; if (fx.b) { birds.visible = true; flyBirds(t, r.cam, u); } puffSmoke(t, !!fx.s); liftRig(t, !!fx.r); climb(t, !!fx.c); }
  winMat.opacity = nt; poolMat.opacity = 0.32 * nt; torches.forEach(x => x.userData.pool.material.opacity = 0.45 * (0.3 + 0.7 * nt));
  camera.layers.set(0); renderer.render(r.world, camera);
  ctx.save(); ctx.filter = r.panel ? 'saturate(1.2) blur(7px) brightness(0.62)' : 'saturate(1.12) contrast(1.05)'; ctx.drawImage(renderer.domElement, 0, 0); ctx.restore();
  { const bg = r.world.background, fg = r.world.fog; r.world.background = BLACK; r.world.fog = null; camera.layers.set(1); renderer.render(r.world, camera); camera.layers.set(0); r.world.background = bg; r.world.fog = fg;
    bc.clearRect(0, 0, W / 4, H / 4); bc.filter = 'blur(4px)'; bc.drawImage(renderer.domElement, 0, 0, W / 4, H / 4); bc.filter = 'none';
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = r.panel ? 0.3 : 0.85; ctx.drawImage(bloomC, 0, 0, W, H); ctx.restore(); }
  if (r.panel) drawPanel(r.panel, t);
  const fin = CHAP.has(i) ? clamp(lt / 0.22) : 1; const f = Math.min(i === 0 ? clamp(t / 0.4) : fin, clamp((DUR - t) / 0.7));
  if (f < 1) { ctx.fillStyle = `rgba(0,0,0,${1 - f})`; ctx.fillRect(0, 0, W, H); }
  overlay(ctx, t, !!r.panel);
  return out.toDataURL('image/jpeg', 0.92);
};
window.ready = true; window.DUR = DUR;
