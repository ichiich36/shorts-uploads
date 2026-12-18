// Ep 20 "How Hadrian's Wall Was Built" — NEUER LOOK nach ep19 (Toon + Konstruktionszeichnungen + Papierkarte).
// Echte Maße: Mauer 4,6 m hoch, 2,4–3 m dick, Milecastle alle 1480 m, Türme alle 493 m, Vallum ~35 m breit. Süden = -z (Sonnenseite).
// Szenen: Kamm mit Mauer (Luftbilder, Bauabschnitte, Milecastle, Kastell, Graben/Vallum), Steinbruch, Nacht mit Bauernhof aus Mauersteinen.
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
reseed(20);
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
  const a = clamp((t - t0 + 0.03) / 0.1) * (1 - clamp((t - t1 + 0.15) / 0.12)); sp.visible = a > 0.01; sp.material.opacity = a;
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


// ======================================================================= palette (Hadrian's Wall)
const SAND = 0xBFAE8C, CRAG = 0x6E6A62, RED = 0xA8322E, EARTH = 0x8E6E50, IRON = 0x8A92A6, GOLDR = 0xE2A93B, WOODC = 0xA86F3D, SLATE = 0x5E5A66, TILE = 0xB9774A;
DAYP.set(SAND, DP(0xDCCBA4, 0xB4A17C, 0x6A6058)); DAYP.set(RED, DP(0xC04A3E, 0xA8322E, 0x5E2A36)); DAYP.set(EARTH, DP(0xA8865E, 0x86684A, 0x4E4444));
DAYP.set(GOLDR, DP(0xF6C451, 0xD99E34, 0x8A6A3A)); DAYP.set(SLATE, DP(0x7A7684, 0x5E5A66, 0x383846));
NIGHT.set(SAND, NP(0x7A7C90, 0x4C5064)); NIGHT.set(RED, NP(0x6A2A44, 0x40203A)); NIGHT.set(EARTH, NP(0x4E4E5E, 0x30343E)); NIGHT.set(SLATE, NP(0x40445A, 0x2A2E40));
const SKIN = 0xC99A72;

// ======================================================================= geometry helpers
function inst(geo, mat, n) { const im = new THREE.InstancedMesh(geo, mat, n); im.count = n; return im; }
const D = new THREE.Object3D();
function setInst(im, i, x, y, z, ry = 0, sx = 1, sy = sx, sz = sx) { D.position.set(x, y, z); D.rotation.set(0, ry, 0); D.scale.set(sx, sy, sz); D.updateMatrix(); im.setMatrixAt(i, D.matrix); }
function hipRoofGeo(w, d, h) { const W2 = w / 2, D2 = d / 2, r = Math.max(0, w - d) / 2;
  const P0 = [-W2, 0, -D2], P1 = [W2, 0, -D2], P2 = [W2, 0, D2], P3 = [-W2, 0, D2], R0 = [-r, h, 0], R1 = [r, h, 0];
  const tris = [P0, R0, P1, P1, R0, R1, P2, R1, P3, P3, R1, R0, P1, R1, P2, P3, R0, P0, P0, P1, P2, P0, P2, P3];
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(tris.flat(), 3)); g.computeVertexNormals(); return g; }
function colGeo(parts, cols) { const n = parts.reduce((a, g) => a + g.attributes.position.count, 0); const pos = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
  parts.forEach((g, i) => { pos.set(g.attributes.position.array, o * 3); for (let k = 0; k < g.attributes.position.count; k++) col.set([cols[i].r, cols[i].g, cols[i].b], (o + k) * 3); o += g.attributes.position.count; });
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.BufferAttribute(pos, 3)); m.setAttribute('color', new THREE.BufferAttribute(col, 3)); m.computeVertexNormals(); return m; }
function treeGeo() { const parts = [], cols = [];
  { const g = new THREE.CylinderGeometry(0.15, 0.25, 2.6, 5); g.translate(0, 1.3, 0); parts.push(g.toNonIndexed()); cols.push(new THREE.Color(0x6A4A30)); }
  for (const [r, x, y, z, l] of [[1.4, 0, 3.1, 0, 1.0], [1.0, 0.8, 2.7, 0.3, 0.9], [0.95, -0.7, 2.8, -0.4, 0.85], [0.85, 0.1, 3.9, 0.1, 1.1]]) { const g = new THREE.IcosahedronGeometry(r, 0); g.scale(1, 0.75, 1); g.translate(x, y, z); parts.push(g.toNonIndexed()); cols.push(new THREE.Color(1, 1, 1).multiplyScalar(l)); }
  return colGeo(parts, cols); }
const TREE = treeGeo();
function scatter(geo, n, place, sMin, sMax, base, hueJ = 0.05, ex = {}) {
  const bc = new THREE.Color(base); const im = new THREE.InstancedMesh(geo, toon(0xffffff, { vertexColors: true, night: FOREST_N, bl: (bc.r + bc.g + bc.b) / 3, pal: JUNGLE_P, fol: true, ...ex }), n); let k = 0, tries = 0;
  while (k < n && tries < n * 30) { tries++; const p = place(); if (!p) continue; const s = sMin + rnd() * (sMax - sMin);
    D.position.set(p[0], p[1], p[2]); D.rotation.set(0, rnd() * 6.28, 0); D.scale.set(s * (0.85 + rnd() * 0.3), s, s * (0.85 + rnd() * 0.3)); D.updateMatrix(); im.setMatrixAt(k, D.matrix);
    im.setColorAt(k, bc.clone().offsetHSL((rnd() - 0.5) * hueJ, (rnd() - 0.5) * 0.15, (rnd() - 0.5) * 0.1)); k++; }
  im.count = k; return im; }
// Legionär: rote Tunika, Eisenhelm, rechteckiger roter Schild (optional)
function soldier(i, shield = false) {
  const p = person(i % 5 === 4 ? 0x8A3B2E : RED, SKIN);
  p.traverse(o => { if (o.isMesh) { const c = o.material.color.getHex(); o.material = toon(c); } });
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), toon(IRON)); h.position.y = 1.72; p.add(h);
  if (shield) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.0, 0.62), toon(RED)); s.position.set(0.05, -0.35, 0.16); p.userData.arms[1].add(s); const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), toon(GOLDR)); b.position.set(0.1, -0.35, 0.16); p.userData.arms[1].add(b); }
  return p;
}
function tool(p, kind) { // Werkzeug in die rechte Hand (arms[0])
  const g = new THREE.Group(); const hnd = new THREE.Mesh(new THREE.BoxGeometry(0.05, kind === 'spade' ? 1.1 : 0.45, 0.05), toon(WOODC)); hnd.position.y = kind === 'spade' ? -0.4 : -0.15; g.add(hnd);
  const hd = kind === 'spade' ? new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.3, 0.24), toon(IRON)) : new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.22), toon(IRON)); hd.position.set(0, kind === 'spade' ? -1.0 : -0.38, kind === 'spade' ? 0 : 0.06); g.add(hd);
  g.position.y = -0.6; p.userData.arms[0].add(g); return g; }

// ======================================================================= WORLD: Northumberland (Süden = -z, Kamera meist im Süden = Sonnenseite)
// Westen (x < 250) sanft gewellt mit Graben, Osten (x > 250) Whin-Sill-Kamm mit Steilkante nach Norden (+z). Mauer 4,6 m hoch, 2,6 m dick.
const zw = x => 14 * Math.sin(x * 0.0021) + 6 * Math.sin(x * 0.0067 + 1.3);
const crag = x => smooth((x - 250) / 300);
const hBase = (x, z) => 2.2 * Math.sin(x * 0.011 + 0.5) * Math.cos(z * 0.009) + 1.4 * Math.sin(x * 0.023 + z * 0.017) + 6 * smooth((-z - 300) / 600) * Math.sin(x * 0.004);
function hm(x, z) {
  const d = z - zw(x), c = crag(x), R = 22 + 9 * Math.sin(x * 0.0085 + 0.6);
  const ridge = d < 0 ? Math.exp(-Math.pow(d / 150, 2)) : 1 - smooth((d - 2) / 16);
  let h = hBase(x, z) + c * (R + 7 * Math.sin(x * 0.019 + 0.8)) * ridge - c * (d > 0 ? 4 * smooth((d - 18) / 60) : 0);
  const g = d - 10; h -= (1 - c) * 3 * Math.max(0, 1 - g * g / 16);       // Graben im Norden
  const v = d + 50; h -= 2.6 * Math.max(0, 1 - v * v / 9);                // Vallum-Graben im Süden
  return h;
}
const world = new THREE.Scene(); world.background = new THREE.Color(0x1B2638); world.fog = new THREE.FogExp2(0x33446E, 0.0016);
const envWorld = makeEnv(world, 4000, 260);
const ter = terrain(3600, 360, hm, 0x7FA65A, 0x8DB060); ter.material = toon(0xffffff, { vertexColors: true, night: GROUND_N, bl: 0.2, ao: false }); world.add(ter);
// Felskante (Dolerit) an der Nordseite des Kamms
const crags = inst(new THREE.BoxGeometry(1, 1, 1), toon(CRAG), 220); { let n = 0; for (let x = 300; x < 1780 && n < 220; x += 7) { const c = crag(x); if (c < 0.3) continue; const z = zw(x) + 9; setInst(crags, n++, x, hm(x, zw(x)) - 8 * c, z, (rnd() - 0.5) * 0.3, 7.5, 16 * c, 3 + rnd() * 2); } crags.count = n; world.add(crags); }
// Mauer: Band aus Abschnitten (20 m), jeder Abschnitt wächst aus seinem Fuß (scale.y)
const WX0 = -1760, WX1 = 1760, CH = 20, WH = 4.6, WT = 2.6;
const gAt = (x, off = 0) => hm(x, zw(x) + off);
function ribbon(x0, x1, hTop, thick, off = 0, sink = 3, step = 4) {
  const st = []; for (let x = x0; x < x1 + 1e-6; x += step) st.push(Math.min(x, x1)); if (st[st.length - 1] < x1) st.push(x1);
  let base = Infinity; const S4 = st.map(x => { const z = zw(x) + off, y = hm(x, z); base = Math.min(base, y - sink); const dz = zw(x + 0.5) - zw(x - 0.5); const n = V3(-dz, 0, 1).normalize();
    return { sB: V3(x, y - sink, z).addScaledVector(n, -thick / 2), sT: V3(x, y + hTop, z).addScaledVector(n, -thick / 2), nT: V3(x, y + hTop, z).addScaledVector(n, thick / 2), nB: V3(x, y - sink, z).addScaledVector(n, thick / 2) }; });
  const tri = []; const q = (a, b, c, d) => tri.push(a, b, c, a, c, d);
  for (let i = 0; i + 1 < S4.length; i++) { const A = S4[i], B = S4[i + 1]; q(B.sB, A.sB, A.sT, B.sT); q(A.nB, B.nB, B.nT, A.nT); q(A.sT, A.nT, B.nT, B.sT); }
  const F = S4[0], L = S4[S4.length - 1]; q(F.sB, F.nB, F.nT, F.sT); q(L.nB, L.sB, L.sT, L.nT);
  const arr = []; tri.forEach(v => arr.push(v.x, v.y - base, v.z)); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); g.computeVertexNormals();
  return { g, base }; }
const chunks = []; for (let x = WX0; x < WX1; x += CH) { const { g, base } = ribbon(x, x + CH, WH, WT); const p = part(g, SAND, {}, 1.8); p.position.y = base; p.userData.x = x + CH / 2; world.add(p); chunks.push(p); }
// Milecastles (alle 1480 m) mit zwei Türmen dazwischen (alle 493 m)
const MCX = [-480, 1000], TUX = [-973, -1466, 13, 507, 1493];
function boxAt(g, w, h, d, c, x, z, gy, px = 1.6) { g.add(pbox(w, h + 2, d, c, x, gy + (h - 2) / 2, z, px)); }
function milecastle(x) { const g = new THREE.Group(); const z0 = zw(x), gy = gAt(x); g.position.set(x, gy, z0); const L = (dx, dz) => gAt(x + dx, dz) - gy;
  const w = 23, d = 18; // außen
  boxAt(g, WT, WH, d, SAND, -w / 2 + WT / 2, -d / 2 - WT / 2, L(-w / 2, -d / 2)); boxAt(g, WT, WH, d, SAND, w / 2 - WT / 2, -d / 2 - WT / 2, L(w / 2, -d / 2));
  for (const sx of [-1, 1]) boxAt(g, (w - 3.4) / 2, WH, WT, SAND, sx * (w + 3.4) / 4, -d - WT / 2, L(sx * w / 4, -d));
  const gate = new THREE.Group(); g.add(gate); boxAt(gate, 3.6, 1.2, WT + 0.4, SAND, 0, -d - WT / 2, L(0, -d) + 3.4, 1.4); boxAt(gate, 7, 3.4, 4.6, SAND, 0, 0, L(0, 0) + WH, 1.6);
  for (const sx of [-1, 1]) { const b = pbox(4, 3, 8, WOODC, sx * 5, L(sx * 5, -9) + 1.5, -9, 1.4); g.add(b); const r = part(hipRoofGeo(5, 9, 1.6), TILE, {}, 1.2); r.position.set(sx * 5, L(sx * 5, -9) + 3, -9); g.add(r); }
  g.userData.gate = gate; return g; }
const castles = MCX.map(x => { const m = milecastle(x); world.add(m); return m; });
function turret(x) { const g = new THREE.Group(); const gy = gAt(x); g.position.set(x, gy, zw(x) - 0.6); g.add(pbox(4.4, 11, 4.4, SAND, 0, 3.5, 0, 1.6)); const r = part(hipRoofGeo(5.2, 5.2, 1.8), TILE, {}, 1.2); r.position.y = 9; g.add(r); return g; }
const turrets = TUX.map(x => { const t = turret(x); world.add(t); return t; });
// Kastell (Szene 9): Spielkarten-Form 180 x 120 m südlich an der Mauer, Kasernenreihen mit Ziegeldächern
const FX0 = -1260; const fort = new THREE.Group(); world.add(fort); { const z0 = zw(FX0) - 62, gy = gAt(FX0, -62); fort.position.set(FX0, gy, z0); const L = (dx, dz) => hm(FX0 + dx, z0 + dz) - gy;
  for (const [w, d, x, z] of [[180, 2.4, 0, -58], [2.4, 116, -89, 0], [2.4, 116, 89, 0]]) boxAt(fort, w, WH, d, SAND, x, z, L(x, z));
  for (const [x, z] of [[-89, -58], [89, -58], [0, -58], [-89, 0], [89, 0]]) boxAt(fort, 7, 7, 7, SAND, x, z, L(x, z));
  for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) for (const sx of [-1, 1]) { const x = sx * (22 + c * 11), z = -36 + r * 52; const gl = L(x, z); fort.add(pbox(7, 3, 34, 0xC9BCA0, x, gl + 1.5, z, 1.2)); const rf = part(hipRoofGeo(36, 9, 2.2), TILE, {}, 1.0); rf.rotation.y = Math.PI / 2; rf.position.set(x, gl + 3, z); fort.add(rf); }
  fort.add(pbox(26, 4, 30, 0xC9BCA0, 0, L(0, 0) + 2, 0, 1.4)); { const rf = part(hipRoofGeo(30, 28, 4), TILE, {}, 1.2); rf.position.set(0, L(0, 0) + 4, 0); fort.add(rf); } }
// Vallum: Graben (im Gelände) mit zwei Wällen je 15 m daneben, gesamt ~35 m
const vallum = []; for (let x = WX0; x < WX1; x += 60) for (const off of [-65, -35]) { const { g, base } = ribbon(x, x + 60, 1.8, 6, off, 1.2, 6); const p = part(g, 0x7FA65A, { pal: DP(0x98BC68, 0x7FA65A, 0x4A6E48), night: GROUND_N }, 1.2); p.position.y = base; p.userData.x = x + 30; world.add(p); vallum.push(p); }
// Grabensohle (dunkler Streifen, das Gelände-Raster ist für den 8 m breiten Graben zu grob) + Vallum-Grabensohle + See unter der Felskante
const dFloor = [], vFloor = []; for (let x = WX0; x < WX1; x += 80) { if (crag(x + 40) > 0.6) continue; { const { g, base } = ribbon(x, x + 80, 0.25, 6, 10, 0.5, 8); const m = new THREE.Mesh(g, toon(0x4E7A3E, { ao: false, pal: DP(0x6A9450, 0x4E7A3E, 0x2E4E3A), night: GROUND_N })); m.position.y = base; world.add(m); dFloor.push(m); }
  { const { g, base } = ribbon(x, x + 80, 0.25, 5, -50, 0.5, 8); const m = new THREE.Mesh(g, toon(0x4E7A3E, { ao: false, pal: DP(0x6A9450, 0x4E7A3E, 0x2E4E3A), night: GROUND_N })); m.position.y = base; world.add(m); vFloor.push(m); } }
const lake = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), toon(0x3F8FB8, { ao: false, night: NP(0x3A4C78, 0x2A3858), pal: DP(0x6FB4D8, 0x3F8FB8, 0x2A5A84) })); lake.scale.set(170, 1, 55); lake.position.set(820, Math.max(hm(820, zw(820) + 95), hm(700, zw(700) + 95), hm(940, zw(940) + 95)) + 0.3, zw(820) + 95); world.add(lake);
// Wälder/Bäume südlich (Schutz vor dem Blick: Mauerlinie und Steinbruch frei lassen)
world.add(scatter(TREE, 1400, () => { const x = (rnd() - 0.5) * 3400, z = -120 - rnd() * 1500; const d = z - zw(x); if (d > -80) return null; if (Math.hypot(x + 300, z + 260) < 70 || (x > -1360 && x < -1160 && d > -150)) return null; return [x, hm(x, z) - 0.2, z]; }, 2.5, 4.5, 0x3E8A48));
world.add(scatter(TREE, 500, () => { const x = (rnd() - 0.5) * 3400, z = 80 + rnd() * 1400; return [x, hm(x, z) - 0.2, z]; }, 2.5, 4.5, 0x3E8A48));
// Schafe auf der Weide (kleine weiße Kästen)
const sheep = inst(new THREE.BoxGeometry(1.1, 0.7, 0.6), toon(0xEDE8DC), 60); { for (let i = 0; i < 60; i++) { const x = -800 + rnd() * 1100, z = zw(x) - 90 - rnd() * 140; setInst(sheep, i, x, hm(x, z) + 0.6, z, rnd() * 6.28); } world.add(sheep); }
// Steinbruch (Szene 5): Sandstein-Felsen mit Abbaustufen, gestapelte Quader, Steinmetze, Ochsenkarren
const Q = V3(-300, 0, -260); Q.y = hm(Q.x, Q.z); const quarry = new THREE.Group(); world.add(quarry); quarry.position.copy(Q);
const QS = 0xC49A6A; DAYP.set(QS, DP(0xD8AE7C, 0xB0865A, 0x6E5A4E)); NIGHT.set(QS, NP(0x6A6478, 0x46465A));
const QS2 = 0xA8825C; DAYP.set(QS2, DP(0xC09468, 0x96704C, 0x5E4C46)); NIGHT.set(QS2, NP(0x5E5A6E, 0x3E3E52));
for (let i = 0; i < 4; i++) quarry.add(pbox(30 - i * 3, 2.4 + 2, 6, i % 2 ? QS2 : QS, 0, (2.4 + 2) / 2 - 2 + i * 2.4, 10 + i * 5, 1.6));
const blocks = inst(new THREE.BoxGeometry(0.46, 0.28, 0.32), toon(SAND), 80); { let n = 0; for (let s = 0; s < 3; s++) for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) setInst(blocks, n++, -9 + s * 3 + c * 0.48, 0.14 + r * 0.29, 2 + (s % 2) * 0.8, 0); blocks.count = n; quarry.add(blocks); }
const masons = []; for (let i = 0; i < 4; i++) { const p = soldier(i); quarry.add(p); masons.push(p); tool(p, 'hammer'); p.position.set(-4 + i * 2.6, 0, 5.4 + (i % 2) * 0.6); p.rotation.y = -Math.PI / 2; }
const qStones = []; for (let i = 0; i < 4; i++) { const s = pbox(0.46, 0.28, 0.32, SAND, 0, 0, 0, 1.2); quarry.add(s); qStones.push(s); }
const cart = new THREE.Group(); world.add(cart); { cart.add(pbox(3, 0.5, 1.8, WOODC, 0, 1.1, 0, 1.4)); for (const sz of [-1, 1]) { const w = part(new THREE.CylinderGeometry(0.6, 0.6, 0.16, 14).rotateX(Math.PI / 2), 0x6A4A30, {}, 1.2); w.position.set(0, 0.6, sz * 1.0); cart.add(w); cart.userData[sz > 0 ? 'w1' : 'w0'] = w; }
  for (let i = 0; i < 10; i++) cart.add(pbox(0.46, 0.28, 0.32, SAND, -1 + (i % 4) * 0.5, 1.5 + Math.floor(i / 4) * 0.29, (i % 2) * 0.4 - 0.2, 1.0));
  const ox = new THREE.Group(); cart.add(ox); ox.position.x = 3.6; ox.add(pbox(2.2, 1.0, 0.9, 0x8A6A4A, 0, 1.2, 0, 1.4)); ox.add(pbox(0.7, 0.6, 0.6, 0x7A5A3E, 1.4, 1.5, 0, 1.2));
  const legs = []; for (const lx of [-0.8, 0.8]) for (const lz of [-0.3, 0.3]) { const l = pbox(0.2, 0.8, 0.2, 0x6A4A30, lx, 0.4, lz, 1.0); ox.add(l); legs.push(l); } cart.userData.legs = legs; cart.add(pbox(1.6, 0.1, 0.1, WOODC, 2.2, 1.2, 0, 1.0)); }
// Legion auf dem Marsch (Szene 3) + Feldzeichen
const legion = []; for (let i = 0; i < 32; i++) { const p = soldier(i, true); world.add(p); legion.push(p); }
const standards = []; for (let k = 0; k < 3; k++) { const s = new THREE.Group(); s.add(pbox(0.08, 3.2, 0.08, WOODC, 0, 1.6, 0, 1.0)); const e = part(new THREE.SphereGeometry(0.22, 10, 8), GOLDR, {}, 1.0); e.position.y = 3.3; s.add(e); const f = pbox(0.04, 0.6, 0.8, RED, 0, 2.6, 0.4, 1.0); s.add(f); world.add(s); standards.push(s); }
// Bautrupps (Szene 4), Gräber (Szene 10), Soldat für den Maßstab (Szene 7)
const crew = []; for (let i = 0; i < 18; i++) { const p = soldier(i); world.add(p); crew.push(p); tool(p, 'hammer'); }
const diggers = []; for (let i = 0; i < 10; i++) { const p = soldier(i); world.add(p); diggers.push(p); tool(p, 'spade'); }
const guard = soldier(2, true); world.add(guard); const guard2 = soldier(3, true); world.add(guard2);
const flagC = [0xE54828, 0xE6B94E, 0x3A5BA0, 0x74AA9A, 0xE54828]; const flags = flagC.map(c => { const g = new THREE.Group(); g.add(pbox(0.1, 3, 0.1, WOODC, 0, 1.5, 0, 1.0)); g.add(pbox(0.05, 0.6, 0.9, c, 0, 2.6, 0.45, 1.0)); world.add(g); return g; });
const piles = []; for (let i = 0; i < 6; i++) { const m = part(new THREE.ConeGeometry(1.6, 1.2, 9), EARTH, {}, 1.2); world.add(m); piles.push(m); }
// Maßlinien (Szene 7)
const dimM = new THREE.MeshBasicMaterial({ color: 0xFFD34D, fog: false, toneMapped: false, depthTest: false }); const dimV = new THREE.Group(), dimT = new THREE.Group(); world.add(dimV, dimT);
dimV.add(new THREE.Mesh(new THREE.BoxGeometry(0.08, 1, 0.08), dimM)); for (const y of [0, 1]) { const tk = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.08, 0.08), dimM); tk.position.y = y - 0.5; dimV.add(tk); }
dimT.add(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1), dimM)); for (const z of [0, 1]) { const tk = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.6, 0.08), dimM); tk.position.z = z - 0.5; dimT.add(tk); }
[dimV, dimT].forEach(g => g.traverse(o => { if (o.isMesh) { o.renderOrder = 9; o.userData.noCast = true; } }));
// Nacht-Szene (12): Ruine, Bauernhaus aus Mauersteinen, Kirche, Straße; fliegende Steine
const RX0 = 100, RX1 = 220; const ruin = []; for (let x = RX0; x < RX1; x += 20) { const { g, base } = ribbon(x, x + 20, 0.9 + 0.5 * Math.sin(x * 0.07), WT); const p = part(g, SAND, {}, 1.8); p.position.y = base; world.add(p); ruin.push(p); }
const FH = V3(122, 0, zw(122) - 42); FH.y = hm(FH.x, FH.z); const farm = new THREE.Group(); world.add(farm); farm.position.copy(FH);
{ farm.add(pbox(14, 5 + 2, 7, SAND, 0, 2.5, 0, 1.6)); const r = part(hipRoofGeo(15.2, 8.4, 3.2), SLATE, {}, 1.4); r.position.y = 5.5; farm.add(r); farm.add(pbox(1.2, 3, 1.2, SAND, 5, 8, 0, 1.2));
  farm.add(pbox(7, 3.6 + 2, 6, SAND, -10, 1.8, 1, 1.6)); const r2 = part(hipRoofGeo(7.8, 6.8, 2.2), SLATE, {}, 1.2); r2.position.set(-10, 3.6, 1); farm.add(r2); }
const winM = new THREE.MeshBasicMaterial({ color: 0xFFC66A, fog: false, toneMapped: false }); const wins = []; for (const [x, y] of [[-4, 1.6], [0, 1.6], [4, 1.6], [-2, 3.8], [2, 3.8]]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.2), winM); w.position.set(x, y, -3.52); w.rotation.y = Math.PI; w.layers.enable(1); farm.add(w); wins.push(w); }
const CHU = V3(30, 0, zw(30) + 60); CHU.y = hm(CHU.x, CHU.z); const church = new THREE.Group(); world.add(church); church.position.copy(CHU);
{ church.add(pbox(18, 7 + 2, 9, SAND, 0, 2.5, 0, 1.6)); const r = part(hipRoofGeo(19, 10, 4.5), SLATE, {}, 1.4); r.position.y = 6.5; church.add(r); church.add(pbox(6, 16 + 2, 6, SAND, -11, 7, 0, 1.6)); const tr = part(new THREE.ConeGeometry(4.4, 5, 4).rotateY(Math.PI / 4), SLATE, {}, 1.2); tr.position.set(-11, 18.5, 0); church.add(tr);
  for (const x of [-4, 0, 4]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.2), winM); w.position.set(x, 3, -4.52); w.rotation.y = Math.PI; w.layers.enable(1); church.add(w); } }
const roadG = new THREE.Group(); world.add(roadG); for (let x = -400; x < 700; x += 40) { const z = zw(x) - 26; const { g, base } = ribbon(x, x + 40, 0.12, 5, -26, 0.4, 8); const p = new THREE.Mesh(g, toon(0xB8AA8A, { ao: false, pal: DP(0xD2C6A6, 0xB0A284, 0x6E6660) })); p.position.y = base; roadG.add(p); }
const flyS = []; for (let i = 0; i < 26; i++) { const s = pbox(0.5, 0.3, 0.34, SAND, 0, 0, 0, 1.2); world.add(s); const x = RX0 + 6 + rnd() * 50; s.userData = { a: V3(x, gAt(x) + 1.3, zw(x)), b: (i % 3 === 0 ? V3(lerp(-30, 600, rnd()), 0, 0) : FH.clone().add(V3((rnd() - 0.5) * 12, 1 + rnd() * 3, 0))), road: i % 3 === 0, o: rnd(), ry: rnd() * 6 }; if (s.userData.road) { const bx = s.userData.b.x; s.userData.b.set(bx, gAt(bx, -26) + 0.3, zw(bx) - 26); } flyS.push(s); }
const smokeTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const chimney = []; for (let i = 0; i < 10; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: 0x9AA0B4, transparent: true, depthWrite: false })); s.userData.o = i / 10; world.add(s); chimney.push(s); }
const dust = []; for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: 0xD8C8A6, transparent: true, depthWrite: false })); s.userData.o = rnd(); world.add(s); dust.push(s); }
// Vögel
const birdMat = new THREE.MeshBasicMaterial({ color: 0x2A2622, side: THREE.DoubleSide });
const wingGeo = new THREE.BufferGeometry(); wingGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.25, 0, 0, 0.3, 1.25, 0, -0.05], 3));
function makeBirds(sc) { const g = new THREE.Group(); sc.add(g); for (let i = 0; i < 11; i++) { const b = new THREE.Group(); const l = new THREE.Mesh(wingGeo, birdMat), r = new THREE.Mesh(wingGeo, birdMat); r.scale.x = -1; b.add(l, r); b.userData = { l, r, o: V3((rnd() - 0.5) * 16, (rnd() - 0.5) * 6, (rnd() - 0.5) * 10), ph: rnd() * 6 }; g.add(b); } return g; }
function flyBirds(birds, t, cam, u) { birds.visible = true; const f = cam.tgt.clone().sub(cam.pos); const dist = f.length(); f.normalize(); const rt = f.clone().cross(Y).normalize();
  const c = cam.pos.clone().addScaledVector(f, dist * 0.75).addScaledVector(rt, lerp(-0.45, 0.45, u) * dist * 0.45).addScaledVector(Y, dist * 0.07 + 4);
  birds.position.copy(c); birds.scale.setScalar(Math.max(0.8, dist / 110)); const dir = rt.clone().add(f.clone().multiplyScalar(0.8)).normalize();
  birds.children.forEach(b => { const d = b.userData; b.position.copy(d.o).add(V3(0, Math.sin(t * 1.3 + d.ph) * 0.8, 0)); b.lookAt(b.position.clone().add(dir)); const fl = Math.sin(t * 9 + d.ph) * 0.6; d.l.rotation.z = fl; d.r.rotation.z = -fl; }); }
const birdsW = makeBirds(world);
// Plan-Linie (Szene 4 Abschnitte)
const WL = { mi73: counter(), muscle: label('ONLY MUSCLE', '#FFFFFF'), soldiers: label('SOLDIERS, NOT SLAVES', '#FFFFFF'), leg3: label('3 LEGIONS', '#FFD34D'), men: label('~15,000 MEN', '#FFFFFF'), y6: label('6+ YEARS', '#FFD34D'),
  sections: label('SHORT SECTIONS', '#FFFFFF'), century: label('1 CENTURY ≈ 80 MEN', '#FFD34D'), quarry: label('LOCAL QUARRY', '#FFFFFF'), facing: label('SQUARED FACING STONES', '#FFD34D'), haul: label('UP TO THE LINE', '#FFFFFF'),
  h45: label('4.5 m', '#FFD34D'), t3: label('UP TO 3 m', '#FFD34D'), mc: label('MILECASTLE', '#FFFFFF'), mile: label('EVERY ROMAN MILE', '#FFFFFF'), gate: label('GATE', '#FFD34D'), tw1: label('+ 2 TURRETS IN BETWEEN', '#9FD8FF'),
  cnt: counter(), forts: label('16 FORTS', '#FFD34D'), ditch: label('DITCH', '#FFD34D'), vallum: label('VALLUM · 35 m', '#FFFFFF'), use1: label('ROADS', '#FFFFFF'), use2: label('ROADS · FARMS', '#FFFFFF'), use3: label('ROADS · FARMS · CHURCHES', '#FFFFFF'), house: label('IS YOUR HOUSE PART OF IT?', '#FFD34D') };
Object.values(WL).forEach(l => world.add(l));
const MOVERS = [...legion, ...standards, ...crew, ...diggers, guard, guard2, ...flags, ...piles, cart, dimV, dimT, ...flyS, ...chimney, ...dust];
function worldReset(t) {
  Object.values(WL).forEach(l => l.visible = false); MOVERS.forEach(o => o.visible = false);
  chunks.forEach(c => { c.visible = true; c.scale.y = 1; }); vallum.forEach(v => { v.visible = t > SA(10); v.scale.y = 1; }); castles.forEach(c => { c.visible = true; c.scale.y = 1; c.userData.gate.scale.setScalar(1); }); turrets.forEach(c => { c.visible = true; c.scale.setScalar(1); });
  fort.visible = t > SA(9); fort.scale.y = 1; vFloor.forEach(v => v.visible = t > SA(10)); ruin.forEach(r => r.visible = false); farm.visible = church.visible = roadG.visible = false; birdsW.visible = false;
}
const SA = i => S[i].a - 0.15;
function envAt(t) {
  if (t < SA(1) + 1.2) return PRE.sunrise;                                                                    // 0 Sonnenaufgang
  if (t < SA(10)) return mixPre(PRE.sunrise, PRE.day, smooth((t - SA(1)) / 2.5));                               // 1-9 Tag
  if (t < SA(12)) return PRE.golden;                                                                          // 10-11 goldene Stunde
  return mixPre(PRE.dusk, PRE.night, 0.55 + 0.45 * smooth((t - SA(12)) / 2.5));                               // 12 Abend -> Nacht
}
const envW = t => { const r = envWorld.set(envAt(t)); world.fog.density *= 0.3; return r; };
const wp = (x, off = 0, h = 0) => V3(x, gAt(x, off) + h, zw(x) + off);

// ---- FIG 20-1: Mauerquerschnitt – zwei Schalen aus Quadern, Kern aus Bruchstein, Lehm/Mörtel
const P1 = celScene();
const sec = new THREE.Group(); P1.add(sec); sec.rotation.y = -0.55;
const plat1 = cpart(new THREE.BoxGeometry(7.6, 0.3, 4.6).translate(0, -0.15, 0), C.earth); sec.add(plat1);
const faceB = []; for (let r = 0; r < 7; r++) for (let c = 0; c < 6; c++) for (const sz of [-1, 1]) { const b = cpart(new THREE.BoxGeometry(0.58, 0.34, 0.46), C.stone); b.position.set(-1.55 + c * 0.62 + (r % 2) * 0.31 - 0.15, 0.17 + r * 0.36, sz * 1.07); b.userData = { r }; sec.add(b); faceB.push(b); }
const core = []; for (let i = 0; i < 70; i++) { const s = cpart(new THREE.IcosahedronGeometry(0.13 + rnd() * 0.08, 0), C.earth); s.userData = { home: V3(-1.6 + rnd() * 3.3, 0.15 + (i / 70) * 2.3, (rnd() - 0.5) * 1.4), o: i / 70 }; sec.add(s); core.push(s); }
const mortar = cpart(new THREE.BoxGeometry(3.6, 1, 1.66), C.yel); mortar.userData.mat.transparent = true; mortar.userData.mat.opacity = 0.55; sec.add(mortar);
// ---- FIG 20-2: Zenturienstein – Stein in der Mauer, Inschrift wird eingemeißelt
const P2 = celScene();
const stWall = new THREE.Group(); P2.add(stWall);
for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) { if (r === 2 && (c === 2 || c === 3)) continue; const b = cpart(new THREE.BoxGeometry(1.1, 0.62, 0.7), C.stone); b.position.set(-2.9 + c * 1.16 + (r % 2) * 0.58, 0.31 + r * 0.66, 0); stWall.add(b); }
const cStone = cpart(new THREE.BoxGeometry(2.26, 0.62, 0.74), 0xE2D4B0); cStone.position.set(0.12, 0.31 + 2 * 0.66, 0.02); stWall.add(cStone);
const insCv = document.createElement('canvas'); insCv.width = 512; insCv.height = 140; const insTex = new THREE.CanvasTexture(insCv); insTex.colorSpace = THREE.SRGBColorSpace;
const insMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.575), new THREE.MeshBasicMaterial({ map: insTex, transparent: true })); insMesh.position.set(0.12, 0.31 + 2 * 0.66, 0.4); stWall.add(insMesh);
function drawIns(k) { const x = insCv.getContext('2d'); x.clearRect(0, 0, 512, 140); const txt = 'LEG VI · > IVLI'; const n = Math.floor(txt.length * clamp(k)); x.font = 'bold 44px "DejaVu Serif", serif'; x.textAlign = 'left'; x.textBaseline = 'middle';
  const w = x.measureText(txt).width; const sx = 256 - w / 2; x.fillStyle = 'rgba(90,70,40,0.95)'; x.fillText(txt.slice(0, n), sx, 74); x.fillStyle = 'rgba(255,255,255,0.35)'; x.fillText(txt.slice(0, n), sx + 2, 77); insTex.needsUpdate = true; }
const chisel = new THREE.Group(); P2.add(chisel); { chisel.add(cpart(new THREE.CylinderGeometry(0.05, 0.05, 1.0, 8).rotateZ(Math.PI / 2).translate(0.5, 0, 0), C.blu)); const m = cpart(new THREE.BoxGeometry(0.34, 0.34, 0.34).translate(1.3, 0.25, 0), C.yel); chisel.add(m); chisel.userData.m = m; }
const chips = []; for (let i = 0; i < 10; i++) { const c = cpart(new THREE.IcosahedronGeometry(0.05, 0), 0xE2D4B0); P2.add(c); chips.push(c); }

const panelR = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); panelR.setSize(PW, PH); panelR.setPixelRatio(1);
const pcam = new THREE.PerspectiveCamera(30, PW / PH, 0.1, 500);

// ======================================================================= scenes
const scenes = [];
const soldierPose = (p, t, i, k = 1) => { const s = Math.sin(t * 7 + i * 1.3) * k; p.userData.arms[0].rotation.z = 1.5 + 0.6 * s; p.userData.arms[1].rotation.z = 0.3; };
// 0 hook: Luftbild bei Sonnenaufgang über den Kamm, Zähler bis 73 MILES
scenes.push({ from: 0, update: (t, lt, u) => {
  worldReset(t); const x0 = lerp(520, 580, ease(u)); const cp = wp(x0, -45, 48), tgt = wp(x0 + 260, 10, 0);
  const tm = wt(0, 'seventy'), tmu = wt(0, 'muscle'); const n = Math.max(1, Math.round(73 * ease(clamp(t / (tm + 0.5)))));
  WL.mi73.userData.set(`${n} MILE${n > 1 ? 'S' : ''}`); WL.mi73.visible = t < tmu - 0.05; hud(WL.mi73, cp, tgt, 50, 0, 0.48); fixSize(WL.mi73, cp, 0.034);
  hud(WL.muscle, cp, tgt, 50, 0, 0.48); show(WL.muscle, t, tmu, 99, cp, 0.03);
  return { world, cam: { pos: cp, tgt, fov: 50 }, exposure: envW(t) };
} });
// 1 Titel: tief über der Mauerkrone den Kamm entlang auf einen Turm zu
scenes.push({ from: 1, update: (t, lt, u) => {
  worldReset(t); const x = lerp(400, 440, ease(u)); const cp = wp(x, -14, 9), tgt = wp(507, -2, 6);
  return { world, cam: { pos: cp, tgt, fov: 50 }, exposure: envW(t) };
} });
// 2 Karte: Britannien, roter Kreis, Mauerlinie von Küste zu Küste
const M0 = S[2].a - 0.15, M1 = S[3].a - 0.15;
const MAP = await makeMap({ land: 'map_land.json', from: [-3.2, 54.6, 90], to: [-2.45, 55.0, 520],
  light: [{ text: 'NORTH SEA', lon: 1.4, lat: 56.2, at: M0 + 0.2, size: 46, zmax: 260 }, { text: 'IRISH SEA', lon: -4.9, lat: 54.0, at: M0 + 0.3, size: 42, zmax: 300 },
    { text: 'Pennines', lon: -2.25, lat: 54.45, at: M0 + 1.4, peak: true, size: 38, spacing: 1, zmin: 200 }],
  big: [{ text: 'BRITAIN', lon: -1.9, lat: 52.6, at: M0 + 0.15, size: 74, spacing: 16, zmax: 200 }, { text: 'NORTHERN BRITAIN', lon: -2.4, lat: 55.42, at: wt(2, 'northern') - 0.1, size: 56, spacing: 6 }],
  site: { lon: -2.33, lat: 55.01, name: "HADRIAN'S WALL", at: wt(2, 'hadrian') - 0.1, dx: 0, dy: 230, size: 70 },
  route: { at: wt(2, 'coast') - 0.2, dur: 0.9, pts: [[-3.28, 54.95], [-3.1, 54.92], [-2.93, 54.9], [-2.75, 54.96], [-2.6, 54.99], [-2.45, 55.0], [-2.33, 55.01], [-2.12, 55.03], [-1.95, 55.0], [-1.79, 54.99], [-1.62, 54.98], [-1.53, 54.99]] } });
scenes.push({ from: 2, update: (t, lt, u) => ({ map: (t - M0) / (M1 - M0) }) });
// 3 Soldaten statt Sklaven: Legion marschiert mit Feldzeichen
scenes.push({ from: 3, update: (t, lt, u) => {
  worldReset(t); const ts = wt(3, 'soldiers'), tl = wt(3, 'three'), tm = wt(3, 'fifteen'), ty = wt(3, 'six');
  chunks.forEach(c => { if (c.userData.x > -760 && c.userData.x < -440) c.visible = false; });
  const head = -700 + lt * 1.4;
  legion.forEach((p, i) => { p.visible = true; const r = Math.floor(i / 4), c = i % 4; const x = head - r * 1.6, off = -14 - c * 1.3; p.position.copy(wp(x, off)); p.rotation.y = 0; walkPose(p, t * 5.2 + (r % 2) * 0.3, 0.4); p.userData.arms[1].rotation.z = 0.15; });
  standards.forEach((s, k) => { s.visible = true; const x = head - k * 4.5 + 1.2; s.position.copy(wp(x, -11.6)); });
  const cp = V3(head - lerp(5, 7, u), gAt(head, -58) + 6, zw(head) - 58), tgt = V3(head - 6.5, gAt(head - 6, -16) + 1.2, zw(head) - 16);
  hud(WL.soldiers, cp, tgt, 50, 0, 0.48); show(WL.soldiers, t, ts - 0.1, tl - 0.05, cp, 0.03);
  hud(WL.leg3, cp, tgt, 50, 0, 0.48); show(WL.leg3, t, tl, tm - 0.05, cp, 0.03);
  hud(WL.men, cp, tgt, 50, 0, 0.48); show(WL.men, t, tm, ty - 0.05, cp, 0.03);
  hud(WL.y6, cp, tgt, 50, 0, 0.48); show(WL.y6, t, ty, 99, cp, 0.03);
  return { world, cam: { pos: cp, tgt, fov: 50 }, exposure: envW(t) };
} });
// 4 Abschnitte: jede Zenturie baut ihr Stück, die Mauer wächst Abschnitt für Abschnitt
const SX0 = -300, SX1 = -140;
scenes.push({ from: 4, update: (t, lt, u) => {
  worldReset(t); const tse = wt(4, 'sections'), tc = wt(4, 'century');
  chunks.forEach(c => { const x = c.userData.x; if (x > SX1) c.visible = false; else if (x > SX0) { const k = Math.floor((x - SX0) / 40); const g = clamp(0.25 + lt * (0.06 + 0.035 * ((k * 3) % 4)) - 0.08 * k); c.scale.y = Math.max(0.02, g); } });
  flags.forEach((f, i) => { f.visible = t > tse - 0.4; const x = SX0 + i * 40; f.position.copy(wp(x, -3.2)); f.scale.setScalar(Math.max(0.01, back(seg(t, tse - 0.4 + i * 0.1, tse + i * 0.1)))); });
  crew.forEach((p, i) => { p.visible = true; const k = i % 3, j = Math.floor(i / 3); const x = SX0 + 8 + k * 40 + j * 5; p.position.copy(wp(x, -3.4)); p.rotation.y = Math.PI / 2; soldierPose(p, t, i); });
  const cp = V3(lerp(-118, -124, ease(u)), gAt(-120, -24) + lerp(13, 11, ease(u)), zw(-120) - 24), tgt = wp(-225, 0, 1);
  hud(WL.sections, cp, tgt, 50, 0, 0.48); show(WL.sections, t, tse - 0.1, tc - 0.05, cp, 0.03);
  hud(WL.century, cp, tgt, 50, 0, 0.48); show(WL.century, t, tc, 99, cp, 0.03);
  return { world, cam: { pos: cp, tgt, fov: 50 }, exposure: envW(t) };
} });
// 5 Steinbruch: Steinmetze schlagen Quader, Ochsenkarren fährt zur Mauerlinie
scenes.push({ from: 5, update: (t, lt, u) => {
  worldReset(t); const tq = wt(5, 'quarries'), tf = wt(5, 'squared'), th = wt(5, 'hauled');
  masons.forEach((p, i) => soldierPose(p, t * 1.2, i));
  qStones.forEach((s, i) => { const k = clamp((t - tf + 0.2 - i * 0.25) / 0.35); s.visible = k > 0.01; s.scale.setScalar(Math.max(0.01, back(k))); s.position.set(-4 + i * 2.6 + 0.8, 0.14, 4.6); });
  cart.visible = true; const ck = Math.max(0, t - th + 0.6); const cx = Q.x + 6, cz = Q.z + 1 + ck * 1.6; cart.position.set(cx, hm(cx, cz), cz); cart.rotation.y = -Math.PI / 2;
  cart.userData.legs.forEach((l, i) => l.rotation.z = Math.sin(t * 5 + i * 1.6) * 0.35 * (ck > 0 ? 1 : 0)); cart.userData.w0.rotation.z = cart.userData.w1.rotation.z = -ck * 2.7;
  const cp = V3(Q.x + lerp(12, 14, ease(u)), Q.y + lerp(7, 8, ease(u)), Q.z - lerp(17, 14, ease(u))), tgt = V3(Q.x + lerp(3.5, 5.5, ease(seg(t, th - 0.3, DUR))), Q.y + 1.4, Q.z + lerp(5, 8, ease(seg(t, th - 0.3, DUR))));
  hud(WL.quarry, cp, tgt, 50, 0, 0.48); show(WL.quarry, t, tq - 0.1, tf - 0.05, cp, 0.03);
  hud(WL.facing, cp, tgt, 50, 0, 0.48); show(WL.facing, t, tf, th - 0.05, cp, 0.03);
  hud(WL.haul, cp, tgt, 50, 0, 0.48); show(WL.haul, t, th, 99, cp, 0.03);
  dust.forEach((d, i) => { d.visible = true; const c = (t * 0.7 + d.userData.o) % 1; const m = masons[i % 4]; d.position.set(Q.x + m.position.x + 0.8, Q.y + 0.4 + c * 1.6, Q.z + m.position.z - 0.6); d.scale.setScalar(0.5 + c * 1.6); d.material.opacity = 0.45 * Math.sin(c * Math.PI); });
  return { world, cam: { pos: cp, tgt, fov: 50 }, exposure: envW(t) };
} });
// 6 PANEL FIG 20-1: zwei Schalen + Kern
scenes.push({ from: 6, noFade: true, update: (t, lt, u) => {
  worldReset(t); const tf = wt(6, 'faces'), tc = wt(6, 'core'), tcl = wt(6, 'clay');
  faceB.forEach(b => { const k = seg(t, S[6].a - 0.1 + b.userData.r * 0.17, S[6].a + 0.15 + b.userData.r * 0.17); b.visible = k > 0.01; b.scale.setScalar(Math.max(0.01, back(k))); });
  core.forEach(s => { const k = clamp((t - tc + 0.3 - s.userData.o * 1.2) / 0.35); s.visible = k > 0.01; s.position.copy(s.userData.home).add(V3(0, (1 - k) * 3.2, 0)); });
  const mk = seg(t, tcl - 0.3, tcl + 0.6); mortar.visible = mk > 0.01; mortar.scale.y = Math.max(0.01, mk * 2.5); mortar.position.y = mk * 2.5 / 2;
  sec.rotation.y = lerp(-0.62, -0.42, ease(u));
  const pc = { pos: V3(lerp(3.6, 3.0, ease(u)), lerp(5.4, 4.8, ease(u)), lerp(10.5, 9.6, ease(u))), tgt: V3(0, 1.1, 0), fov: 30 };
  const labels = [];
  if (t > tf - 0.05) labels.push({ text: 'FACING STONES', color: '#5A6A90', at: V3(-1.2, 1.6, 1.1).applyAxisAngle(Y, sec.rotation.y), dx: -90, dy: -230, t0: tf });
  if (t > tc - 0.05) labels.push({ text: 'RUBBLE CORE', color: '#A0582A', at: V3(0.6, 1.2, 0).applyAxisAngle(Y, sec.rotation.y), dx: 120, dy: -300, t0: tc });
  if (t > tcl - 0.05) labels.push({ text: 'CLAY OR MORTAR', color: '#9A7A1E', at: V3(1.4, 0.6, 0.4).applyAxisAngle(Y, sec.rotation.y), dx: 60, dy: 230, t0: tcl });
  return { world, cam: { pos: wp(-260, -40, 9), tgt: wp(-220, 0, 2), fov: 50 }, exposure: envW(t), panel: { scene: P1, cam: pc, fig: "FIG. 20-1   HADRIAN'S WALL · SECTION", l: 'TWO FACES + CORE', r: '2.4–3 m', foot: 'NOT TO SCALE', labels, t0: S[6].a - 0.15, t1: S[7].a - 0.15 } };
} });
// 7 Maße: Soldat neben der Mauer, Maßlinien 4,5 m hoch, bis 3 m dick
scenes.push({ from: 7, update: (t, lt, u) => {
  worldReset(t); const th = wt(7, 'four'), tt = wt(7, 'three');
  const X = -205, base = wp(X, -WT / 2); guard.visible = true; guard.position.copy(wp(X + 1.4, -2.2)); guard.rotation.y = -Math.PI / 2 + 0.3;
  guard2.visible = true; guard2.position.copy(wp(X - 6, 0, WH)); guard2.position.y = gAt(X - 6) + WH; guard2.rotation.y = Math.PI; walkPose(guard2, t * 3, 0.3); guard2.position.x = X - 4.2 + lt * 0.35;
  const top = gAt(X) + WH, foot = gAt(X, -WT / 2 - 0.4);
  const vk = seg(t, th - 0.3, th + 0.3); dimV.visible = vk > 0.01; dimV.scale.set(1, Math.max(0.01, (top - foot) * vk), 1); dimV.position.set(X - 1.2, foot + (top - foot) * vk / 2, zw(X) - WT / 2 - 0.5);
  const tk = seg(t, tt - 0.3, tt + 0.3); dimT.visible = tk > 0.01; dimT.scale.set(1, 1, Math.max(0.01, WT * tk)); dimT.position.set(X - 1.2, top + 0.25, zw(X) - WT / 2 + WT * tk / 2);
  WL.h45.position.set(X - 3.0, foot + (top - foot) * 0.5, zw(X) - WT / 2 - 1.2);
  const cp = V3(X + lerp(8, 6, ease(u)), gAt(X, -19) + lerp(3.4, 4.4, ease(u)), zw(X) - lerp(19, 17, ease(u))), tgt = V3(X - 1.6, gAt(X) + 2.8, zw(X));
  show(WL.h45, t, th + 0.2, 99, cp, 0.026); WL.t3.position.set(X - 1.2, top + 1.3, zw(X)); show(WL.t3, t, tt + 0.2, 99, cp, 0.026);
  return { world, cam: { pos: cp, tgt, fov: 50 }, exposure: envW(t) };
} });
// 8 Milecastle mit Tor, zwei Türme dazwischen (Blick die Mauer entlang nach Westen)
scenes.push({ from: 8, update: (t, lt, u) => {
  worldReset(t); const tm = wt(8, 'milecastle'), tg = wt(8, 'gate'), tw = wt(8, 'two'), trm = wt(8, 'roman');
  const mc = castles[0]; const mk = seg(t, tm - 0.4, tm + 0.3); mc.scale.y = Math.max(0.02, back(mk)); mc.userData.gate.scale.setScalar(1 + 0.25 * Math.max(0, Math.sin(clamp((t - tg) / 0.5) * Math.PI)));
  turrets.forEach((tu, i) => { if (i < 2) { const k = seg(t, tw - 0.2 + i * 0.25, tw + 0.25 + i * 0.25); tu.scale.setScalar(Math.max(0.01, back(k))); } });
  fort.visible = false; const cp = V3(lerp(-372, -376, ease(u)), gAt(-380, -80) + lerp(44, 49, ease(u)), zw(-380) - lerp(80, 84, ease(u))), tgt = wp(-500, -16, 0);
  hud(WL.mile, cp, tgt, 50, 0, 0.48); show(WL.mile, t, trm - 0.1, tm - 0.05, cp, 0.03);
  hud(WL.mc, cp, tgt, 50, 0, 0.48); show(WL.mc, t, tm, tg - 0.05, cp, 0.03);
  WL.gate.position.copy(wp(-480, -27, 7)); show(WL.gate, t, tg, tw - 0.05, cp, 0.03);
  hud(WL.tw1, cp, tgt, 50, 0, 0.48); show(WL.tw1, t, tw, 99, cp, 0.03);
  return { world, cam: { pos: cp, tgt, fov: 50 }, exposure: envW(t) };
} });
// 9 Zähler: 80 Milecastles, 156 Türme, 16 Kastelle (Kastell wächst)
scenes.push({ from: 9, update: (t, lt, u) => {
  worldReset(t); const t80 = wt(9, 'eighty'), t156 = wt(9, 'hundred'), t16 = wt(9, 'sixteen');
  const fk = seg(t, t16 - 0.4, t16 + 0.5); fort.scale.y = Math.max(0.02, back(fk));
  const cp = V3(lerp(-1120, -1140, ease(u)), lerp(210, 190, ease(u)), lerp(-360, -330, ease(u))), tgt = V3(lerp(-1262, -1268, u), 0, lerp(-70, -64, u));
  let txt = ''; if (t > t156) txt = `${Math.round(lerp(81, 156, ease(clamp((t - t156) / 0.9))))} TURRETS`; else if (t > t80 - 0.1) txt = `${Math.round(80 * ease(clamp((t - t80 + 0.1) / 0.6)))} MILECASTLES`;
  WL.cnt.userData.set(txt); WL.cnt.visible = !!txt && t < t16 - 0.1; hud(WL.cnt, cp, tgt, 50, 0, 0.48); fixSize(WL.cnt, cp, 0.034);
  hud(WL.forts, cp, tgt, 50, 0, 0.48); show(WL.forts, t, t16, 99, cp, 0.03);
  return { world, cam: { pos: cp, tgt, fov: 50 }, exposure: envW(t) };
} });
// 10 Graben im Norden, Vallum im Süden (goldene Stunde)
scenes.push({ from: 10, update: (t, lt, u) => {
  worldReset(t); const td = wt(10, 'dug'), tv = wt(10, 'vallum'), te = wt(10, 'earthwork');
  const X = -60; vallum.forEach(v => { const k = seg(t, te - 0.4 + (v.userData.x - X + 200) / 900, te + 0.4 + (v.userData.x - X + 200) / 900); v.scale.y = Math.max(0.02, k); v.visible = k > 0.04; }); vFloor.forEach(v => v.visible = t > te - 0.4);
  diggers.forEach((p, i) => { p.visible = true; const x = X - 60 + i * 7; p.position.copy(wp(x, 10)); p.position.y = gAt(x, 10) + 0.2; p.rotation.y = Math.PI / 2 + (i % 2) * 0.5; const s = Math.sin(t * 6 + i); p.userData.arms[0].rotation.z = 0.9 + 0.7 * s; p.userData.body.rotation.z = -0.25 - 0.15 * s; });
  piles.forEach((m, i) => { m.visible = true; const x = X - 55 + i * 11; m.position.copy(wp(x, 17, 0.4)); m.scale.setScalar(Math.max(0.05, 0.4 + 0.6 * seg(t, td - 0.3, td + 2.5))); });
  const cp = V3(X - lerp(34, 26, ease(u)), gAt(X, -40) + lerp(98, 90, ease(u)), zw(X) - lerp(58, 52, ease(u))), tgt = V3(X + 4, gAt(X), zw(X) - 16);
  hud(WL.ditch, cp, tgt, 50, 0, 0.48); show(WL.ditch, t, td, tv - 0.6, cp, 0.03);
  hud(WL.vallum, cp, tgt, 50, 0, 0.48); show(WL.vallum, t, tv - 0.45, 99, cp, 0.03);
  return { world, cam: { pos: cp, tgt, fov: 50 }, exposure: envW(t) };
} });
// 11 PANEL FIG 20-2: Zenturienstein, Inschrift wird gemeißelt
scenes.push({ from: 11, noFade: true, update: (t, lt, u) => {
  worldReset(t); const tc = wt(11, 'carved'), tn = wt(11, 'name'), tw = wt(11, 'who');
  const k = clamp((t - tc + 0.1) / (tn + 0.9 - tc)); drawIns(k);
  const hit = Math.abs(Math.sin(t * 7)); const cx = lerp(-0.9, 1.1, k); chisel.position.set(cx + 0.1, 1.6 + 0.1, 0.42 + 0.15); chisel.rotation.set(0, -0.5, 0.75); chisel.userData.m.position.x = 0.15 * hit; chisel.visible = k < 1;
  chips.forEach((c, i) => { const p = ((t * 2.2 + i / 10) % 1); c.visible = k > 0 && k < 1; c.position.set(cx + 0.1 + p * (i % 2 ? 0.6 : -0.4), 1.6 + p * 0.5 - p * p * 1.2, 0.5 + p * 0.4); });
  stWall.rotation.y = lerp(-0.35, -0.2, ease(u));
  const pc = { pos: V3(lerp(2.2, 1.6, ease(u)), lerp(2.9, 2.6, ease(u)), lerp(9.0, 7.6, ease(u))), tgt: V3(0.1, 1.75, 0), fov: 30 };
  const labels = [];
  if (t > tn - 0.05) labels.push({ text: 'CENTURY STONE', color: '#9A7A1E', at: V3(-0.8, 1.6, 0.4).applyAxisAngle(Y, stWall.rotation.y), dx: -60, dy: -250, t0: tn });
  if (t > tw - 0.05) labels.push({ text: '"BUILT BY US"', color: '#E54828', at: V3(1.0, 1.6, 0.4).applyAxisAngle(Y, stWall.rotation.y), dx: 40, dy: 260, t0: tw });
  return { world, cam: { pos: wp(-200, -30, 6), tgt: wp(-205, 0, 2), fov: 50 }, exposure: envW(t), panel: { scene: P2, cam: pc, fig: 'FIG. 20-2   CENTURY STONE', l: 'CARVED BY THE BUILDERS', r: '', foot: 'INSCRIPTION SIMPLIFIED', labels, t0: S[11].a - 0.15, t1: S[12].a - 0.15 } };
} });
// 12 Abend -> Nacht: Steine wandern in Straße, Hof und Kirche; Mauer bleibt als Ruine
scenes.push({ from: 12, update: (t, lt, u) => {
  worldReset(t); const tc = wt(12, 'carried'), tr = wt(12, 'roads'), tf = wt(12, 'farms'), tch = wt(12, 'churches'), th = wt(12, 'house');
  const sk = seg(t, tc - 0.3, tc + 1.4); chunks.forEach(c => { if (c.userData.x > RX0 - 40 && c.userData.x < RX1) c.scale.y = lerp(1, 0.47 + 0.04 * Math.sin(c.userData.x * 0.13), sk); });
  roadG.visible = t > tr - 0.15; roadG.scale.y = 1; farm.visible = t > tf - 0.4; farm.scale.y = Math.max(0.02, back(seg(t, tf - 0.4, tf + 0.3))); church.visible = t > tch - 0.4; church.scale.y = Math.max(0.02, back(seg(t, tch - 0.4, tch + 0.3)));
  const nk = smooth((t - SA(12) - 1) / 2.5); winM.color.set(0x6A5A40).lerp(new THREE.Color(0xFFC66A), nk);
  chimney.forEach(s => { s.visible = farm.visible && t > tf + 0.3; const c = (t * 0.22 + s.userData.o) % 1; s.position.set(FH.x + 5 + c * 3, FH.y + 9.5 + c * 9, FH.z + c * 2); s.scale.setScalar(1.2 + c * 4); s.material.opacity = 0.45 * Math.sin(c * Math.PI); });
  const cp = V3(lerp(204, 198, ease(u)), FH.y + lerp(15, 13, ease(u)), zw(200) - lerp(98, 92, ease(u))), tgt = V3(lerp(126, 128, u), FH.y + 2, zw(126) - 30);
  hud(WL.use1, cp, tgt, 50, 0, 0.48); show(WL.use1, t, tr - 0.05, tf - 0.05, cp, 0.03); hud(WL.use2, cp, tgt, 50, 0, 0.48); show(WL.use2, t, tf - 0.05, tch - 0.05, cp, 0.03); hud(WL.use3, cp, tgt, 50, 0, 0.48); show(WL.use3, t, tch - 0.05, th - 0.05, cp, 0.03);
  hud(WL.house, cp, tgt, 50, 0, 0.48); show(WL.house, t, th, 99, cp, 0.03);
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
const NOCAST = new Set([ter]);
for (const sc of [world]) sc.traverse(o => { if (o.isMesh && o.material && o.material.isMeshToonMaterial) { o.receiveShadow = true; o.castShadow = !(o.isInstancedMesh && o.count > 300) && !NOCAST.has(o) && !o.userData.noCast; } });
const FX = { 0: { b: 1 }, 1: { b: 1 }, 4: { b: 1 }, 9: { b: 1 }, 10: { b: 1 } }, CHAP = new Set([]);
const ENVS = new Map([[world, envWorld]]);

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
  const env = ENVS.get(r.world); env.uniforms(camera); GU.uTime.value = t; const nt = GU.uNight.value;
  if (r.world === world && !r.panel) { const fx = FX[i] || {}; if (fx.b) flyBirds(birdsW, t, r.cam, u); }
  camera.layers.set(0); renderer.render(r.world, camera);
  ctx.save(); ctx.filter = r.panel ? 'saturate(1.2) blur(7px) brightness(0.62)' : 'saturate(1.12) contrast(1.05)'; ctx.drawImage(renderer.domElement, 0, 0); ctx.restore();
  { const bg = r.world.background, fg = r.world.fog; r.world.background = BLACK; r.world.fog = null; camera.layers.set(1); renderer.render(r.world, camera); camera.layers.set(0); r.world.background = bg; r.world.fog = fg;
    bc.clearRect(0, 0, W / 4, H / 4); bc.filter = 'blur(4px)'; bc.drawImage(renderer.domElement, 0, 0, W / 4, H / 4); bc.filter = 'none';
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = r.panel ? 0.3 : 0.85; ctx.drawImage(bloomC, 0, 0, W, H); ctx.restore(); }
  if (r.flash) { ctx.fillStyle = `rgba(235,240,255,${r.flash})`; ctx.fillRect(0, 0, W, H); }
  if (r.panel) drawPanel(r.panel, t);
  const fin = CHAP.has(i) ? clamp(lt / 0.22) : 1; const f = fin; // Ep20: keine Schwarzblenden (QUALITAET.md: keine schwarzen Frames, Loop)
  if (f < 1) { ctx.fillStyle = `rgba(0,0,0,${1 - f})`; ctx.fillRect(0, 0, W, H); }
  overlay(ctx, t, !!r.panel);
  return out.toDataURL('image/jpeg', 0.92);
};
window.ready = true; window.DUR = DUR;
