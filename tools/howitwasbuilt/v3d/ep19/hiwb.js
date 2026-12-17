// Ep 19 "How the Forbidden City Was Built" — NEUER LOOK nach ep18 (Toon + Konstruktionszeichnungen + Papierkarte).
// Echte Maße: 753 x 961 m, Mauer 7,9 m, Graben 52 m, Taihedian 64 x 37 m auf 8 m Marmorterrasse. Süden = -z (Sonnenseite).
// Szenen: Palast (Luftbild, Karte, Wachsen, Erdbeben, Mauer, Blitz), Dschungel mit Fluss (Nanmu), Winter (Steinbruch, Eisstraße, Schlitten).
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
reseed(19);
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

// ======================================================================= palette (Forbidden City)
const RED = 0xA8322E, GOLDR = 0xE2A93B, MARBLE = 0xE8E2D4, PAVE = 0x9C968A, TEAL = 0x2F7F7A, SNOW = 0xE8EEF4, NANMU = 0xC08A3E;
const CLOTH = [0x3A5BA0, 0x2F7F7A, 0x7A5CC8, 0x5A6A80, 0xC9A04A, 0x8A3B2E];
const SKIN = 0xC99A72;
// eigene Paletten (fest, sRGB) in Alis Stil: Licht / Mitte / Schatten
const RED_P = DP(0xC04A3E, 0xA8322E, 0x5E2A36), GOLD_P = DP(0xF6C451, 0xD99E34, 0x8A6A3A), MARBLE_P = DP(0xF2EEE4, 0xD3CCBE, 0x8E8C98), SNOW_P = DP(0xF6F8FC, 0xD6DEEA, 0x9AA8C6), TEAL_P = DP(0x3E9690, 0x2F7F7A, 0x1E4A52);
DAYP.set(RED, RED_P); DAYP.set(GOLDR, GOLD_P); DAYP.set(MARBLE, MARBLE_P); DAYP.set(SNOW, SNOW_P); DAYP.set(TEAL, TEAL_P); DAYP.set(NANMU, DP(0xD7A452, 0xB07C38, 0x5E4632));
NIGHT.set(RED, NP(0x6A2A44, 0x40203A)); NIGHT.set(GOLDR, NP(0x8A7A6A, 0x4A4A5A)); NIGHT.set(MARBLE, NP(0x7A8094, 0x4E5466)); NIGHT.set(TEAL, NP(0x2A4A5A, 0x1C3040)); NIGHT.set(SNOW, NP(0x8A9AC0, 0x5A6A90));

// ======================================================================= geometry helpers
function inst(geo, mat, n) { const im = new THREE.InstancedMesh(geo, mat, n); im.count = n; return im; }
const D = new THREE.Object3D();
function setInst(im, i, x, y, z, ry = 0, sx = 1, sy = sx, sz = sx) { D.position.set(x, y, z); D.rotation.set(0, ry, 0); D.scale.set(sx, sy, sz); D.updateMatrix(); im.setMatrixAt(i, D.matrix); }
// Walmdach (Hip roof): Traufe w x d auf y = 0, First auf y = h (Länge w - d)
function hipRoofGeo(w, d, h) { const W2 = w / 2, D2 = d / 2, r = Math.max(0, w - d) / 2;
  const P0 = [-W2, 0, -D2], P1 = [W2, 0, -D2], P2 = [W2, 0, D2], P3 = [-W2, 0, D2], R0 = [-r, h, 0], R1 = [r, h, 0];
  const tris = [P0, R0, P1, P1, R0, R1, P2, R1, P3, P3, R1, R0, P1, R1, P2, P3, R0, P0, P0, P1, P2, P0, P2, P3];
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(tris.flat(), 3)); g.computeVertexNormals(); return g; }
// Traufkranz (untere Dachstufe): Pyramidenstumpf w x d -> wt x dt
function skirtGeo(w, d, wt, dt, h) { const a = [[-w / 2, 0, -d / 2], [w / 2, 0, -d / 2], [w / 2, 0, d / 2], [-w / 2, 0, d / 2]], b = [[-wt / 2, h, -dt / 2], [wt / 2, h, -dt / 2], [wt / 2, h, dt / 2], [-wt / 2, h, dt / 2]];
  const tris = []; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; tris.push(a[i], b[i], a[j], a[j], b[i], b[j]); } tris.push(a[0], a[1], a[2], a[0], a[2], a[3]); tris.push(b[0], b[2], b[1], b[0], b[3], b[2]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(tris.flat(), 3)); g.computeVertexNormals(); return g; }
// Halle: rote Wände, grün-blaues Konsolenband, gelbes Walmdach (optional doppelte Traufe), Marmor-Sockel
function hall(w, d, h, o = {}) { const g = new THREE.Group(); const base = o.base ?? 1.2;
  if (base > 0) g.add(pbox(w + 3, base, d + 3, MARBLE, 0, base / 2, 0, 1.6));
  const walls = pbox(w, h, d, RED, 0, base + h / 2, 0, 1.6); g.add(walls);
  const band = pbox(w + 0.6, h * 0.12, d + 0.6, TEAL, 0, base + h * 0.94, 0, 1.2); g.add(band);
  let y = base + h; const ov = o.ov ?? Math.max(2, d * 0.14);
  if (o.double) { const sk = part(skirtGeo(w + 2 * ov, d + 2 * ov, w + 0.6, d + 0.6, h * 0.32), GOLDR, {}, 1.6); sk.position.y = y - h * 0.08; g.add(sk);
    g.add(pbox(w * 0.96, h * 0.36, d * 0.92, RED, 0, y + h * 0.18, 0, 1.4)); g.add(pbox(w * 0.96 + 0.5, h * 0.06, d * 0.92 + 0.5, TEAL, 0, y + h * 0.33, 0, 1.0)); y += h * 0.36; }
  const rw = (o.double ? w * 0.96 : w) + 2 * ov, rd = (o.double ? d * 0.92 : d) + 2 * ov; const rh = o.rh ?? rd * 0.42;
  const roof = part(hipRoofGeo(rw, rd, rh), GOLDR, {}, 1.6); roof.position.y = y - 0.2; g.add(roof);
  const ridge = pbox(Math.max(1, rw - rd) + 1.2, 0.7, 0.7, 0xC28A2E, 0, y + rh - 0.1, 0, 1.0); g.add(ridge);
  g.userData = { walls, roof, top: y + rh }; return g; }
// Marmor-Terrasse mit drei Stufen und Rampe
function terrace(w, d, hs, n) { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const k = 1 - i * 0.07; g.add(pbox(w * k, hs, d * (1 - i * 0.05), MARBLE, 0, hs * (i + 0.5), 0, 1.6)); g.add(pbox(w * k + 0.6, 0.9, 0.5, MARBLE, 0, hs * (i + 1) + 0.45, -d * (1 - i * 0.05) / 2, 1.0)); }
  const ramp = pbox(9, 0.6, hs * n * 2.6, MARBLE, 0, hs * n / 2, -d / 2 - hs * n * 1.1, 1.2); ramp.rotation.x = 0.36; g.add(ramp); return g; }

// villager in Ming-Arbeitskleidung (Kittel + Hut)
function worker(i, hat = true) {
  const p = person(CLOTH[i % CLOTH.length], SKIN);
  p.traverse(o => { if (o.isMesh) { const c = o.material.color.getHex(); o.material = toon(c); } });
  if (hat) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.2, 10), toon(0xD9C49A)); h.position.y = 1.88; p.add(h); }
  return p;
}
function treeGeo() { const parts = [], cols = [];
  { const g = new THREE.CylinderGeometry(0.15, 0.25, 2.6, 5); g.translate(0, 1.3, 0); parts.push(g.toNonIndexed()); cols.push(new THREE.Color(0x6A4A30)); }
  for (const [r, x, y, z, l] of [[1.4, 0, 3.1, 0, 1.0], [1.0, 0.8, 2.7, 0.3, 0.9], [0.95, -0.7, 2.8, -0.4, 0.85], [0.85, 0.1, 3.9, 0.1, 1.1]]) { const g = new THREE.IcosahedronGeometry(r, 0); g.scale(1, 0.75, 1); g.translate(x, y, z); parts.push(g.toNonIndexed()); cols.push(new THREE.Color(1, 1, 1).multiplyScalar(l)); }
  return colGeo(parts, cols); }
function colGeo(parts, cols) { const n = parts.reduce((a, g) => a + g.attributes.position.count, 0); const pos = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
  parts.forEach((g, i) => { pos.set(g.attributes.position.array, o * 3); for (let k = 0; k < g.attributes.position.count; k++) col.set([cols[i].r, cols[i].g, cols[i].b], (o + k) * 3); o += g.attributes.position.count; });
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.BufferAttribute(pos, 3)); m.setAttribute('color', new THREE.BufferAttribute(col, 3)); m.computeVertexNormals(); return m; }
function pineGeo() { const parts = [], cols = []; { const g = new THREE.CylinderGeometry(0.15, 0.22, 2, 5); g.translate(0, 1, 0); parts.push(g.toNonIndexed()); cols.push(new THREE.Color(0x6A4A30)); }
  for (const [r, y, h] of [[1.6, 2.2, 2.4], [1.2, 3.6, 2.0], [0.8, 4.8, 1.6]]) { const g = new THREE.ConeGeometry(r, h, 7); g.translate(0, y, 0); parts.push(g.toNonIndexed()); cols.push(new THREE.Color(1, 1, 1)); } return colGeo(parts, cols); }
function bareGeo() { const parts = [], cols = []; const g = new THREE.CylinderGeometry(0.1, 0.2, 4, 5); g.translate(0, 2, 0); parts.push(g.toNonIndexed()); cols.push(new THREE.Color(1, 1, 1));
  for (let i = 0; i < 4; i++) { const b = new THREE.CylinderGeometry(0.04, 0.08, 1.8, 4); b.translate(0, 0.9, 0); b.rotateZ(0.7); b.rotateY(i * 1.6); b.translate(0, 2.4 + i * 0.4, 0); parts.push(b.toNonIndexed()); cols.push(new THREE.Color(1, 1, 1)); } return colGeo(parts, cols); }
const TREE = treeGeo(), PINE = pineGeo(), BARE = bareGeo();
function scatter(geo, n, place, sMin, sMax, base, hueJ = 0.05, ex = {}) {
  const bc = new THREE.Color(base); const im = new THREE.InstancedMesh(geo, toon(0xffffff, { vertexColors: true, night: FOREST_N, bl: (bc.r + bc.g + bc.b) / 3, pal: JUNGLE_P, fol: true, ...ex }), n); let k = 0, tries = 0;
  while (k < n && tries < n * 30) { tries++; const p = place(); if (!p) continue; const s = sMin + rnd() * (sMax - sMin);
    D.position.set(p[0], p[1], p[2]); D.rotation.set(0, rnd() * 6.28, 0); D.scale.set(s * (0.85 + rnd() * 0.3), s, s * (0.85 + rnd() * 0.3)); D.updateMatrix(); im.setMatrixAt(k, D.matrix);
    im.setColorAt(k, bc.clone().offsetHSL((rnd() - 0.5) * hueJ, (rnd() - 0.5) * 0.15, (rnd() - 0.5) * 0.1)); k++; }
  im.count = k; return im; }
function grow(o, k) { o.visible = k > 0.001; o.scale.y = Math.max(0.02, back(k)); }

// ======================================================================= WORLD: Forbidden City (Süden = -z, Kamera meist im Süden = Sonnenseite)
// echte Maße: 753 m x 961 m, Mauer 7,9 m hoch, Graben 52 m breit; Taihedian 64 x 37 m auf 8 m hoher dreistufiger Marmorterrasse
const FW = 753, FD = 961, WH = 7.9, MOAT = 52;
const world = new THREE.Scene(); world.background = new THREE.Color(0x1B2638); world.fog = new THREE.FogExp2(0x33446E, 0.0016);
const envWorld = makeEnv(world, 4000, 330);
const ter = terrain(4000, 120, () => 0, 0x67A34F, 0x74AE57); ter.material = toon(0xffffff, { vertexColors: true, night: GROUND_N, bl: 0.17, ao: false }); world.add(ter);
const yard = new THREE.Mesh(new THREE.PlaneGeometry(FW, FD).rotateX(-Math.PI / 2), toon(PAVE, { ao: false })); yard.position.y = 0.05; world.add(yard);
const moatW = new THREE.Mesh(new THREE.RingGeometry(1, 2, 4, 1), toon(0x3F8FB8, { ao: false, night: NP(0x3A4C78, 0x2A3858) })); world.add(moatW);
{ // Graben als 4 Streifen
  moatW.visible = false; const wm = toon(0x3F8FB8, { ao: false, night: NP(0x3A4C78, 0x2A3858), pal: DP(0x6FB4D8, 0x3F8FB8, 0x2A5A84) });
  for (const [w, d, x, z] of [[FW + 2 * MOAT, MOAT, 0, -FD / 2 - MOAT / 2], [FW + 2 * MOAT, MOAT, 0, FD / 2 + MOAT / 2], [MOAT, FD, -FW / 2 - MOAT / 2, 0], [MOAT, FD, FW / 2 + MOAT / 2, 0]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), wm); m.position.set(x, 0.12, z); world.add(m); } }
const city = new THREE.Group(); world.add(city);
// Mauer mit gelber Abdeckung, Ecktürme, Tore
const wallG = new THREE.Group(); city.add(wallG);
for (const [w, d, x, z] of [[FW, 9, 0, -FD / 2], [FW, 9, 0, FD / 2], [9, FD, -FW / 2, 0], [9, FD, FW / 2, 0]]) { wallG.add(pbox(w, WH, d, RED, x, WH / 2, z, 1.6)); wallG.add(pbox(w + (d > 9 ? 1.6 : 0), 0.8, d + (w > 9 ? 1.6 : 0), GOLDR, x, WH + 0.4, z, 1.0)); }
const corners = []; for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const c = hall(14, 14, 6, { base: 0, double: true, ov: 3 }); c.position.set(sx * (FW / 2 - 6), WH, sz * (FD / 2 - 6)); wallG.add(c); corners.push(c); }
// Mittagstor (Wumen) im Süden: U-förmiger Sockel + Halle + zwei Flügel mit Pavillons
const wumen = new THREE.Group(); city.add(wumen); wumen.position.z = -FD / 2;
wumen.add(pbox(126, 13, 34, RED, 0, 6.5, -4, 1.6)); for (const sx of [-1, 1]) { wumen.add(pbox(26, 13, 92, RED, sx * 50, 6.5, -60, 1.6)); const pv = hall(18, 18, 6, { base: 0, double: true, ov: 3 }); pv.position.set(sx * 50, 13, -98); wumen.add(pv); const pv2 = hall(16, 14, 6, { base: 0, ov: 3 }); pv2.position.set(sx * 50, 13, -40); wumen.add(pv2); }
{ const h = hall(60, 25, 10, { base: 0.5, double: true, ov: 4 }); h.position.set(0, 13, -2); wumen.add(h); }
// Nordtor und Seitentore
for (const [x, z, ry] of [[0, FD / 2, 0], [-FW / 2, 120, Math.PI / 2], [FW / 2, 120, Math.PI / 2]]) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.add(pbox(50, 11, 22, RED, 0, 5.5, 0, 1.6)); const h = hall(34, 15, 7, { base: 0, double: true, ov: 3 }); h.position.y = 11; g.add(h); city.add(g); }
// Goldwasser-Fluss mit 5 Brücken
{ const wm = toon(0x3F8FB8, { ao: false, pal: DP(0x6FB4D8, 0x3F8FB8, 0x2A5A84) }); const r = new THREE.Mesh(new THREE.PlaneGeometry(200, 9).rotateX(-Math.PI / 2), wm); r.position.set(0, 0.15, -350); city.add(r);
  for (let i = -2; i <= 2; i++) city.add(pbox(6, 1.4, 14, MARBLE, i * 14, 0.7, -350, 1.2)); }
// Haupthallen auf der Mittelachse
const gateTaihe = hall(60, 26, 10, { base: 4, double: true, ov: 4 }); gateTaihe.position.set(0, 0, -270); city.add(gateTaihe);
const TER = terrace(130, 232, 2.7, 3); TER.position.set(0, 0, -20); city.add(TER);
const taihe = hall(64, 37, 13, { base: 0.6, double: true, ov: 5 }); taihe.position.set(0, 8.1, -95); city.add(taihe);
const zhonghe = hall(24, 24, 9, { base: 0.6, ov: 3, rh: 9 }); zhonghe.position.set(0, 8.1, -20); city.add(zhonghe);
const baohe = hall(46, 24, 11, { base: 0.6, double: true, ov: 4 }); baohe.position.set(0, 8.1, 50); city.add(baohe);
const HALLS3 = [taihe, zhonghe, baohe];
// Hof-Säulengänge (rote Galerien) um den großen Hof
for (const sx of [-1, 1]) { const g = hall(8, 180, 5, { base: 0.4, ov: 2, rh: 3.5 }); g.rotation.y = 0; g.position.set(sx * 118, 0, -150); city.add(g); }
// innerer Hof (Qianqing) + viele Höfe links/rechts/hinten: instanziert
const smallW = inst(new THREE.BoxGeometry(1, 1, 1), toon(RED), 220), smallR = inst(hipRoofGeo(1, 1, 0.42), toon(GOLDR), 220), smallB = inst(new THREE.BoxGeometry(1, 1, 1), toon(TEAL), 220);
const SMALL = [];
{ const add = (x, z, w, d, h, ry = 0) => SMALL.push({ x, z, w, d, h, ry });
  // Qianqing-Achse
  add(0, 150, 50, 22, 10); add(0, 205, 22, 22, 8); add(0, 250, 44, 20, 9); add(0, 300, 40, 18, 7);
  // östliche und westliche Hofblöcke (6 Palast-Höfe je Seite) + Nebenhöfe
  for (const sx of [-1, 1]) {
    for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) { const cx = sx * (62 + c * 52), cz = 130 + r * 70; add(cx, cz, 30, 14, 6); add(cx, cz + 26, 26, 12, 5); add(cx - 16, cz + 13, 8, 18, 4, 0); add(cx + 16, cz + 13, 8, 18, 4, 0); }
    for (let r = 0; r < 9; r++) for (let c = 0; c < 2; c++) { const cx = sx * (200 + c * 80), cz = -400 + r * 95; if (r >= 6 || c === 1 || r < 2) { add(cx, cz, 44, 18, 7); add(cx, cz + 34, 36, 14, 6); } }
    for (let r = 0; r < 3; r++) { const cz = -230 + r * 110; add(sx * 260, cz, 60, 22, 9); }
  }
  // Kaiserlicher Garten im Norden
  for (let i = 0; i < 6; i++) add(-60 + i * 24, 420, 12, 12, 5);
  SMALL.forEach((b, i) => { setInst(smallW, i, b.x, b.h / 2, b.z, b.ry, b.w, b.h, b.d); setInst(smallB, i, b.x, b.h * 0.93, b.z, b.ry, b.w + 0.5, b.h * 0.14, b.d + 0.5); const ov = Math.max(1.5, b.d * 0.14);
    setInst(smallR, i, b.x, b.h - 0.2, b.z, b.ry, b.w + 2 * ov, (b.d + 2 * ov) * 1.0, b.d + 2 * ov); });
  smallW.count = smallR.count = smallB.count = SMALL.length; city.add(smallW, smallR, smallB); }
// Hofmauern (rote Linien) zwischen den Höfen
{ const wm = inst(new THREE.BoxGeometry(1, 1, 1), toon(RED), 80); let n = 0; const add = (x, z, w, d) => { setInst(wm, n++, x, 2.5, z, 0, w, 5, d); };
  for (const sx of [-1, 1]) { add(sx * 140, 0, 2, FD - 40); add(sx * 36, 230, 2, 220); for (let r = 0; r < 5; r++) add(sx * 88, 105 + r * 70, 104, 2); }
  add(0, 120, 72, 2); add(0, -200, 236, 2); add(0, 340, 280, 2); wm.count = n; city.add(wm); }
// Bäume im Garten und auf dem Kohlehügel (Jingshan) im Norden jenseits des Grabens, Stadt drumherum
world.add(scatter(PINE, 90, () => [-80 + rnd() * 160, 0, 390 + rnd() * 60], 1.2, 2.0, 0x2F7A4A));
const jingshan = part(new THREE.ConeGeometry(160, 46, 24, 1), GRASS_C(), {}, 1.6); jingshan.position.set(0, 23, FD / 2 + MOAT + 250); world.add(jingshan);
{ const p = hall(14, 14, 6, { base: 0, double: true, ov: 3 }); p.position.set(0, 44, FD / 2 + MOAT + 250); world.add(p); }
world.add(scatter(PINE, 380, () => { const a = rnd() * 6.283, r = rnd() * 150; return [Math.cos(a) * r, 0, FD / 2 + MOAT + 250 + Math.sin(a) * r]; }, 2.5, 4, 0x2F7A4A));
function GRASS_C() { return 0x5DAA4A; }
// Hutong-Stadt mit grauen Dächern rund um den Palast
const hutW = inst(new THREE.BoxGeometry(1, 1, 1), toon(0xB8AE9C), 1400), hutR = inst(hipRoofGeo(1, 1, 0.45), toon(0x6E6A72, { pal: DP(0x8A8692, 0x6E6A72, 0x3F4048) }), 1400);
{ let n = 0; for (let i = 0; i < 3000 && n < 1400; i++) { const x = (rnd() - 0.5) * 2600, z = (rnd() - 0.5) * 2600; if (Math.abs(x) < FW / 2 + MOAT + 30 && Math.abs(z) < FD / 2 + MOAT + 30) continue; if (Math.hypot(x, z - (FD / 2 + MOAT + 250)) < 180) continue;
    const w = 10 + rnd() * 10, d = 8 + rnd() * 6, h = 3.5 + rnd(); const ry = rnd() < 0.5 ? 0 : Math.PI / 2; setInst(hutW, n, x, h / 2, z, ry, w, h, d); setInst(hutR, n, x, h - 0.1, z, ry, w + 2, (d + 2), d + 2); n++; }
  hutW.count = hutR.count = n; world.add(hutW, hutR); }
world.add(scatter(TREE, 900, () => { const x = (rnd() - 0.5) * 2400, z = (rnd() - 0.5) * 2400; if (Math.abs(x) < FW / 2 + MOAT + 10 && Math.abs(z) < FD / 2 + MOAT + 10) return null; return [x, 0, z]; }, 2.5, 4.5, 0x3E9A48));
world.add(scatter(TREE, 40, () => { const sx = rnd() < 0.5 ? -1 : 1; return [sx * (FW / 2 - 30 - rnd() * 40), 0, 380 + rnd() * 80]; }, 2.0, 3.0, 0x3E9A48));
// Gebäudeliste zum Wachsen lassen (Szene 2): alles in city, von Süd nach Nord
const GROWN = []; city.children.forEach(o => GROWN.push(o));
// Arbeiter, Vermesser
const crew = []; for (let i = 0; i < 16; i++) { const p = worker(i); world.add(p); crew.push(p); }
// Rahmen-Halle (Szene 10): Säulen, Konsolen, Dach – schwankt beim Erdbeben
const frameH = new THREE.Group(); world.add(frameH); frameH.position.set(0, 8.1, -95);
const fCols = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const c = part(new THREE.CylinderGeometry(0.75, 0.8, 13, 10), RED, {}, 1.4); c.geometry?.translate; const g = new THREE.Group(); g.position.set((i - 2.5) * 11, 0.6, (j - 1) * 13); c.position.y = 6.5; g.add(c); frameH.add(g); fCols.push(g); }
const fTop = new THREE.Group(); frameH.add(fTop); fTop.position.y = 13.6;
fTop.add(pbox(60, 1.2, 30, 0xA86F3D, 0, 0.6, 0, 1.4)); for (let i = 0; i < 6; i++) for (const sz of [-1, 1]) { fTop.add(pbox(3.2, 1.4, 3.2, TEAL, (i - 2.5) * 11, 1.9, sz * 13, 1.2)); fTop.add(pbox(6, 0.8, 1.2, TEAL, (i - 2.5) * 11, 2.9, sz * 13, 1.0)); }
{ const r = part(hipRoofGeo(76, 46, 18), GOLDR, {}, 1.6); r.position.y = 3.4; fTop.add(r); }
// Vögel
const birdMat = new THREE.MeshBasicMaterial({ color: 0x2A2622, side: THREE.DoubleSide });
const wingGeo = new THREE.BufferGeometry(); wingGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.25, 0, 0, 0.3, 1.25, 0, -0.05], 3));
function makeBirds(sc) { const g = new THREE.Group(); sc.add(g); for (let i = 0; i < 11; i++) { const b = new THREE.Group(); const l = new THREE.Mesh(wingGeo, birdMat), r = new THREE.Mesh(wingGeo, birdMat); r.scale.x = -1; b.add(l, r); b.userData = { l, r, o: V3((rnd() - 0.5) * 16, (rnd() - 0.5) * 6, (rnd() - 0.5) * 10), ph: rnd() * 6 }; g.add(b); } return g; }
function flyBirds(birds, t, cam, u) { birds.visible = true; const f = cam.tgt.clone().sub(cam.pos); const dist = f.length(); f.normalize(); const rt = f.clone().cross(Y).normalize();
  const c = cam.pos.clone().addScaledVector(f, dist * 0.75).addScaledVector(rt, lerp(-0.45, 0.45, u) * dist * 0.45).addScaledVector(Y, dist * 0.07 + 4);
  birds.position.copy(c); birds.scale.setScalar(Math.max(0.8, dist / 110)); const dir = rt.clone().add(f.clone().multiplyScalar(0.8)).normalize();
  birds.children.forEach(b => { const d = b.userData; b.position.copy(d.o).add(V3(0, Math.sin(t * 1.3 + d.ph) * 0.8, 0)); b.lookAt(b.position.clone().add(dir)); const fl = Math.sin(t * 9 + d.ph) * 0.6; d.l.rotation.z = fl; d.r.rotation.z = -fl; }); }
const birdsW = makeBirds(world);
const smokeTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
// Feuer (Szene 12): Glut-Sprites auf Ebene 1 + Rauch
const fires = []; HALLS3.forEach((h, k) => { for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: i === 0 && k === 0 ? 0xF26A1B : 0xFFB75A, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false })); s.layers.enable(1);
  s.userData = { h: k, o: rnd(), x: (rnd() - 0.5) * (k === 1 ? 18 : 50), z: (rnd() - 0.5) * 24 }; world.add(s); fires.push(s); } });
const fsmoke = []; for (let i = 0; i < 24; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: 0x3A3A44, transparent: true, depthWrite: false })); s.userData = { h: i % 3, o: i / 24, x: (rnd() - 0.5) * 30 }; world.add(s); fsmoke.push(s); }
const bolt = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0xE8F0FF, fog: false, toneMapped: false, side: THREE.DoubleSide })); bolt.layers.enable(1); world.add(bolt);
{ const pts = []; let x = 0, z = -95; for (let i = 0; i <= 12; i++) { const y = 420 - i * 30.5; pts.push([x, y, z]); x += (rnd() - 0.5) * 26; } pts[12] = [0, taihe.userData.top + 8.1, -95];
  const tri = []; for (let i = 0; i < 12; i++) { const a = pts[i], b = pts[i + 1], w = 2.2 - i * 0.12; tri.push([a[0] - w, a[1], a[2]], [a[0] + w, a[1], a[2]], [b[0] + w, b[1], b[2]], [a[0] - w, a[1], a[2]], [b[0] + w, b[1], b[2]], [b[0] - w, b[1], b[2]]); }
  bolt.geometry.setAttribute('position', new THREE.Float32BufferAttribute(tri.flat(), 3)); }
const rain = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xCFE2F5, transparent: true, opacity: 0.5, fog: false })); world.add(rain);
{ const n = 2600, a = new Float32Array(n * 6); for (let i = 0; i < n; i++) { const x = (rnd() - 0.5) * 260, z = (rnd() - 0.5) * 260, y = rnd() * 110; a.set([x, y, z, x - 0.4, y - 3, z], i * 6); } rain.geometry.setAttribute('position', new THREE.BufferAttribute(a, 3)); rain.userData.base = a.slice(); }
// Plan-Linien (Szene 2): Grundriss wird auf den Boden gezeichnet
const planM = new THREE.MeshBasicMaterial({ color: 0xE54828, transparent: true, opacity: 0.9 });
const planLines = []; for (const [w, d, x, z] of [[FW, 3, 0, -FD / 2], [3, FD, FW / 2, 0], [FW, 3, 0, FD / 2], [3, FD, -FW / 2, 0], [3, FD, 0, 0], [240, 3, 0, -200], [240, 3, 0, 120], [3, 400, -118, -150], [3, 400, 118, -150]]) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), planM); m.position.set(x, 0.3, z); m.userData = { w, d }; world.add(m); planLines.push(m); }
const WL = { b980: counter(), mil: label('UP TO 1,000,000 WORKERS', '#FFFFFF'), y14: label('14 YEARS'), y1406: label('AD 1406 · BEIJING', '#FFFFFF'), palace: label('NEW PALACE', '#FFFFFF'),
  joints: label('JOINTS SLIDE & FLEX', '#FFFFFF'), sway: label('ROOF SWAYS', '#9FD8FF'), wall: label('WALL ~8 m', '#FFFFFF'), moat: label('MOAT 52 m', '#9FD8FF'), forb: label('FORBIDDEN', '#FFD34D'), y1421: label('1421', '#FFFFFF'), halls: label('3 GREAT HALLS BURN', '#FFB75A') };
Object.values(WL).forEach(l => world.add(l));
function worldReset(t) {
  Object.values(WL).forEach(l => l.visible = false); GROWN.forEach(o => { o.visible = true; o.scale.y = 1; }); frameH.visible = false; taihe.visible = true; HALLS3.forEach(h => { h.visible = true; h.scale.y = 1; });
  crew.forEach(c => c.visible = false); fires.forEach(f => f.visible = false); fsmoke.forEach(f => f.visible = false); bolt.visible = false; rain.visible = false; planLines.forEach(m => m.visible = false); birdsW.visible = false; city.position.set(0, 0, 0);
}
const SA = i => S[i].a - 0.15;
function envAt(t) {
  if (t < SA(1) + 1.2) return PRE.sunrise;                                                                    // 0 Sonnenaufgang
  if (t < SA(10)) return mixPre(PRE.sunrise, PRE.day, smooth((t - SA(1)) / 2.5));                               // 1-9 Tag
  if (t < SA(12)) return PRE.golden;                                                                          // 10-11 goldene Stunde
  return mixPre(PRE.dusk, PRE.night, 0.6 + 0.4 * smooth((t - SA(12)) / 2));                                    // 12 Gewitternacht
}
const envW = t => { const r = envWorld.set(envAt(t)); world.fog.density *= 0.22; return r; };

// ======================================================================= JUNGLE + RIVER (Südwesten: Sichuan/Yunnan)
const jungle = new THREE.Scene(); jungle.background = new THREE.Color(0x9CC2E6); jungle.fog = new THREE.FogExp2(0xB9CDE0, 0.004);
const envJ = makeEnv(jungle, 1500, 60);
const rz = x => 10 * Math.sin(x * 0.025);
const jh = (x, z) => { const d = Math.abs(z - rz(x)); return d < 13 ? -2.4 + 0.12 * d : -0.8 + 0.06 * (d - 13) + 9 * Math.max(0, Math.sin(x * 0.012 + 1) * Math.cos(z * 0.01)) * clamp((d - 40) / 80); };
const jter = terrain(900, 180, jh, 0x67A34F, 0x74AE57); jter.material = toon(0xffffff, { vertexColors: true, bl: 0.17, ao: false }); jungle.add(jter);
const jwater = new THREE.Mesh(new THREE.PlaneGeometry(900, 26, 90, 4).rotateX(-Math.PI / 2), new THREE.MeshToonMaterial({ color: 0x3FA7D6, gradientMap: ramp3, transparent: true, opacity: 0.93 }));
{ const p = jwater.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + rz(p.getX(i))); } jwater.position.y = -1.6; jungle.add(jwater);
const jrip = []; for (let i = 0; i < 40; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xE6F6FF, transparent: true, opacity: 0.8 })); r.userData = { x: (rnd() - 0.5) * 140, dz: (rnd() - 0.5) * 16, o: rnd() }; jungle.add(r); jrip.push(r); }
// Nanmu: hohe gerade goldbraune Stämme
function nanmuGeo(H = 30) { const parts = [], cols = []; { const g = new THREE.CylinderGeometry(0.45, 0.7, H, 8); g.translate(0, H / 2, 0); parts.push(g.toNonIndexed()); cols.push(new THREE.Color(0x9A7448)); }
  for (const [r, x, y, z] of [[3.2, 0, H + 1.5, 0], [2.4, 2.2, H - 0.5, 0.6], [2.3, -2, H - 0.2, -0.8], [2, 0.4, H + 3.6, 0.2]]) { const g = new THREE.IcosahedronGeometry(r, 0); g.scale(1, 0.7, 1); g.translate(x, y, z); parts.push(g.toNonIndexed()); cols.push(new THREE.Color(0x3E8A44)); }
  return colGeo(parts, cols); }
const NANMU_G = nanmuGeo();
const nanmuM = toon(0xffffff, { vertexColors: true, bl: 0.4, pal: undefined });
const nanmus = []; for (const [x, z] of [[-18, 26], [-6, 34], [6, 28], [16, 36], [-26, 40], [24, 30], [0, 46], [-12, 52], [12, 50]]) { const m = new THREE.Mesh(NANMU_G, nanmuM); const g = new THREE.Group(); g.position.set(x, jh(x, z), z); g.add(m); jungle.add(g); nanmus.push(g); }
const fell = nanmus[1]; // dieser fällt
jungle.add(scatter(TREE, 900, () => { const x = (rnd() - 0.5) * 800, z = (rnd() - 0.5) * 700; const d = Math.abs(z - rz(x)); if (d < 22 || (Math.abs(x) < 34 && z > 18 && z < 60) || (x > -75 && x < 10 && z > -80 && z < -25)) return null; return [x, jh(x, z) - 0.2, z]; }, 3, 6.5, 0x3E9A48, 0.08));
jungle.add(scatter(TREE, 120, () => { const x = (rnd() - 0.5) * 90, z = 20 + rnd() * 50; if (nanmus.some(n => Math.hypot(n.position.x - x, n.position.z - z) < 5)) return null; return [x, jh(x, z) - 0.2, z]; }, 1.4, 2.4, 0x4FAE52, 0.08));
// Berge im Hintergrund (Sichuan)
const JM = []; for (const [x, z, r, h] of [[-300, 600, 380, 260], [200, 700, 460, 320], [600, 560, 300, 200]]) { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 24, 1), new THREE.MeshBasicMaterial({ color: 0x6C7A92, fog: false, toneMapped: false })); m.position.set(x, h / 2 - 20, z); jungle.add(m); JM.push(m); }
const cutters = []; for (let i = 0; i < 4; i++) { const p = worker(i + 1); jungle.add(p); cutters.push(p); const ax = new THREE.Group(); const h = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.0, 0.06), toon(0xA86F3D)); h.position.y = -0.5; ax.add(h); const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.32), toon(0x8A92A6)); b.position.set(0, -0.95, 0.12); ax.add(b); p.userData.arms[1].add(ax); ax.position.y = -0.6; }
const logs = []; for (let i = 0; i < 16; i++) { const l = part(new THREE.CylinderGeometry(0.6, 0.65, 16, 10).rotateZ(Math.PI / 2), NANMU, {}, 1.4); l.userData = { o: i / 16, dz: (rnd() - 0.5) * 12, ry: (rnd() - 0.5) * 0.5 }; jungle.add(l); logs.push(l); }
const birdsJ = makeBirds(jungle);
const JL = { nanmu: label('NANMU', '#FFD34D'), sw: label('SOUTHWEST CHINA', '#FFFFFF'), floods: label('FLOODS', '#9FD8FF'), years: label('UP TO YEARS ON THE RIVER', '#FFFFFF') }; Object.values(JL).forEach(l => jungle.add(l));

// ======================================================================= WINTER: Steinbruch + Eisstraße
const winter = new THREE.Scene(); winter.background = new THREE.Color(0xD9E4F0); winter.fog = new THREE.FogExp2(0xDCE6F0, 0.0026);
const envV = makeEnv(winter, 2000, 70);
const wh = (x, z) => Math.abs(z) < 7 ? 0 : 0.6 * Math.sin(x * 0.02) * Math.cos(z * 0.03) * clamp((Math.abs(z) - 7) / 20) + (z > 60 ? (z - 60) * 0.12 : 0);
const wter = terrain(2000, 160, wh, 0xE8EEF4, 0xDDE6F0); wter.material = toon(SNOW, { ao: false, night: NIGHT.get(SNOW) }); winter.add(wter);
const roadM = toon(0x9A7A5A, { ao: false, pal: DP(0xB08E6A, 0x8E6E50, 0x5A4A48) }); const iceM = new THREE.MeshToonMaterial({ color: 0xBFE6FA, gradientMap: ramp3, transparent: true, opacity: 0, emissive: 0x2A5A7A, emissiveIntensity: 0.25 });
const road = new THREE.Mesh(new THREE.PlaneGeometry(1600, 10).rotateX(-Math.PI / 2), roadM); road.position.set(600, 0.08, 0); winter.add(road);
const ice = new THREE.Mesh(new THREE.PlaneGeometry(1600, 10).rotateX(-Math.PI / 2), iceM); ice.position.set(600, 0.14, 0); winter.add(ice);
const iceShine = []; for (let i = 0; i < 30; i++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(3 + rnd() * 6, 0.25).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0 })); s.position.set(-40 + i * 12 + rnd() * 6, 0.18, (rnd() - 0.5) * 7); s.rotation.y = 0.3; winter.add(s); iceShine.push(s); }
// Steinbruch: Felswand + Stufen + großer Block
const quarry = new THREE.Group(); winter.add(quarry); quarry.position.set(-70, 0, 34);
for (let i = 0; i < 5; i++) quarry.add(pbox(40 - i * 4, 4, 8, 0x8A8E98, 0, 2 + i * 4, i * 6 + 4, 1.6, { pal: DP(0xA4A8B2, 0x7E828E, 0x4A4E5C) }));
quarry.add(pbox(60, 24, 10, 0x8A8E98, 0, 12, 34, 1.6, { pal: DP(0xA4A8B2, 0x7E828E, 0x4A4E5C) }));
const bigStone = pbox(9.5, 3.0, 1.7, 0x8E8A84, 0, 1.5, 0, 1.8, { pal: DP(0xB4B0A8, 0x8E8A84, 0x55545C) });
const qStone = pbox(9.5, 3.0, 1.7, 0x8E8A84, -6, 1.5, 0, 1.8, { pal: DP(0xB4B0A8, 0x8E8A84, 0x55545C) }); quarry.add(qStone);
const masons = []; for (let i = 0; i < 6; i++) { const p = worker(i + 2); quarry.add(p); masons.push(p); p.position.set(-10 + (i % 3) * 4, 0, i < 3 ? -2.4 : 2.4); p.rotation.y = i < 3 ? Math.PI / 2 : -Math.PI / 2; }
winter.add(scatter(PINE, 500, () => { const x = (rnd() - 0.5) * 1400, z = (rnd() - 0.5) * 900; if (Math.abs(z) < 26 || Math.hypot(x + 70, z - 50) < 50) return null; return [x, wh(x, z) - 0.2, z]; }, 2, 3.6, 0x2F6A4A, 0.05, { pal: DP(0x4F8A62, 0x2F6A4A, 0x1E3E40) }));
winter.add(scatter(BARE, 200, () => { const x = (rnd() - 0.5) * 900, z = (rnd() - 0.5) * 600; if (Math.abs(z) < 20) return null; return [x, wh(x, z) - 0.2, z]; }, 1.4, 2.2, 0x5A4A40, 0.02, { fol: false, pal: DP(0x7A6450, 0x5A4A40, 0x3A3236) }));
// Brunnen alle 500 m entlang der Straße (echter Abstand)
const wells = []; for (let i = 0; i < 4; i++) { const g = new THREE.Group(); g.position.set(i * 500 + 10, 0, -9); winter.add(g);
  g.add(part(new THREE.CylinderGeometry(1.3, 1.4, 1.0, 14, 1, true), 0x8A8E98, { side: THREE.DoubleSide }, 1.4)); g.children[0].position.y = 0.5;
  for (const sx of [-1, 1]) g.add(pbox(0.2, 2.4, 0.2, 0xA86F3D, sx * 1.2, 1.2, 0, 1.0)); g.add(pbox(2.8, 0.18, 0.18, 0xA86F3D, 0, 2.4, 0, 1.0));
  const w = new THREE.Mesh(new THREE.CircleGeometry(1.2, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x24394E })); w.position.y = 0.6; g.add(w); wells.push(g); }
const pourers = []; for (let i = 0; i < 4; i++) { const p = worker(i + 4); winter.add(p); pourers.push(p); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.36, 8), toon(0xA86F3D)); b.position.set(0, -0.6, 0.15); p.userData.arms[0].add(b); p.userData.bucket = b; }
const water2 = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: 0xBFE6FF, size: 8, sizeAttenuation: false, transparent: true, opacity: 0.85, fog: false, toneMapped: false })); { water2.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(4 * 12 * 3), 3)); } winter.add(water2);
// Schlitten mit Steinblock (123 t: ca. 9,5 x 3 x 1,7 m Granit) und Zugmannschaften
const sledge = new THREE.Group(); winter.add(sledge);
for (const sz of [-1, 1]) sledge.add(pbox(13, 0.5, 0.6, 0xA86F3D, 0, 0.25, sz * 1.4, 1.4)); for (let i = 0; i < 6; i++) sledge.add(pbox(0.5, 0.35, 3.6, 0xA86F3D, -5.5 + i * 2.2, 0.65, 0, 1.0));
bigStone.position.set(0, 2.3, 0); sledge.add(bigStone);
const ropes = []; for (const sz of [-1.2, 1.2]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 5).rotateZ(Math.PI / 2), toon(0xD9C49A)); sledge.add(r); r.position.set(26, 0.9, sz); r.scale.x = 40; ropes.push(r); }
const haulers = []; for (let i = 0; i < 40; i++) { const p = worker(i); sledge.add(p); haulers.push(p); const row = i % 2, k = Math.floor(i / 2); p.position.set(9 + k * 2.0, 0, (row ? 1 : -1) * (1.2 + 0.7)); p.rotation.y = 0; p.userData.arms.forEach(a => a.rotation.z = -1.3); }
const snow = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: 0xFFFFFF, size: 5, sizeAttenuation: false, transparent: true, opacity: 0.9, fog: false }));
{ const n = 1600, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([(rnd() - 0.5) * 160, rnd() * 60, (rnd() - 0.5) * 160], i * 3); snow.geometry.setAttribute('position', new THREE.BufferAttribute(a, 3)); snow.userData.base = a.slice(); } winter.add(snow);
function snowFall(t, c) { const a = snow.geometry.attributes.position.array, b = snow.userData.base; for (let i = 0; i < a.length; i += 3) { a[i] = c.x + b[i] + Math.sin(t * 0.8 + i) * 1.5; a[i + 1] = ((b[i + 1] - t * 3.5) % 60 + 60) % 60; a[i + 2] = c.z + b[i + 2]; } snow.geometry.attributes.position.needsUpdate = true; }
const birdsV = makeBirds(winter);
const VL = { winter: label('MIDDLE OF WINTER', '#FFFFFF'), well: label('A WELL EVERY 500 m', '#9FD8FF'), ice: label('ICE ROAD', '#BFE6FA'), t123: label('123 TONS', '#FFD34D'), km: label('70 km', '#FFFFFF'), d28: label('28 DAYS', '#FFD34D'), sled: label('WOODEN SLEDGE', '#FFFFFF') };
Object.values(VL).forEach(l => winter.add(l));
const PRE_WINTER = { ...PRE.day, hor: new THREE.Color(0xDCE8F4), zen: new THREE.Color(0x5F86C0), fog: new THREE.Color(0xDCE6F0), dens: 0.0024, valley: 0.3, vcol: new THREE.Color(0xE4ECF4), sun: new THREE.Color(0xFFEBD0), sunI: 2.4, sky: new THREE.Color(0xB8CCE6), skyI: 1.35, dir: [-0.55, 0.42, -0.62], cloud: 0.3 };


// ---- FIG 19-1: golden brick (jinzhuan) – Ofen im Halbschnitt, Ziegel, Klang
const P1 = celScene();
const kiln = new THREE.Group(); P1.add(kiln); kiln.position.set(-2.6, 0, -1.2);
const kOut = cpart(new THREE.SphereGeometry(2.4, 32, 16, Math.PI / 2, Math.PI, 0, Math.PI / 2), C.earth, { side: THREE.DoubleSide }); kiln.add(kOut);
const kIn = new THREE.Mesh(new THREE.SphereGeometry(2.0, 32, 16, Math.PI / 2, Math.PI, 0, Math.PI / 2), ctoon(0x3A2E2A, { side: THREE.BackSide })); kiln.add(kIn);
{ const pts = []; for (let i = 0; i <= 16; i++) { const a = Math.PI / 2 - i / 16 * Math.PI / 2; pts.push([Math.cos(a) * 2.4, Math.sin(a) * 2.4]); } const inn = pts.map(([x, y]) => [x * 2.0 / 2.4, y * 2.0 / 2.4]).reverse();
  const r = shapeMesh([...pts, ...inn], hatchM(C.earth), 2.2), l = shapeMesh([...pts, ...inn].map(([x, y]) => [-x, y]), hatchM(C.earth), 2.2); r.position.z = l.position.z = 0.01; kiln.add(r, l); }
const kFire = []; for (let i = 0; i < 7; i++) { const f = cpart(new THREE.ConeGeometry(0.22 + (i % 3) * 0.06, 0.9 + (i % 2) * 0.4, 8), 0xF2A33A, { emissive: 0xE54828, emissiveIntensity: 0.4 }); f.position.set(-1.3 + i * 0.43, 0.45, -0.6 - (i % 2) * 0.4); kiln.add(f); kFire.push(f); }
const kStack = []; for (let i = 0; i < 4; i++) { const b = cpart(new THREE.BoxGeometry(0.9, 0.16, 0.9), 0x8E5A3A); b.position.set(0.1, 1.2 + i * 0.2, -0.8); kiln.add(b); kStack.push(b); }
const brick = cpart(new THREE.BoxGeometry(3.2, 0.48, 3.2), 0x8A5A3A); brick.position.set(2.4, 0.24, 0.6); P1.add(brick);
const plat1 = cpart(new THREE.BoxGeometry(9, 0.3, 5).translate(0, -0.15, -0.6), C.frame); P1.add(plat1);
const mallet = new THREE.Group(); P1.add(mallet); { mallet.add(cpart(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 8).translate(0, 0.8, 0), 0xA86F3D)); const h = cpart(new THREE.CylinderGeometry(0.2, 0.2, 0.6, 12).rotateZ(Math.PI / 2).translate(0, 1.6, 0), C.blu); mallet.add(h); }
mallet.position.set(3.8, 0.5, 0.6);
const rings = []; for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 6, 48), new THREE.MeshBasicMaterial({ color: C.yel, transparent: true, opacity: 0 })); r.rotation.x = -Math.PI / 2; r.position.set(2.4, 0.5, 0.6); P1.add(r); rings.push(r); }
// ---- FIG 19-2: dougong – Säule, Kapitellblock (dou), Kragarme (gong), kreuzend, ohne Nägel
const P2 = celScene();
const dgG = new THREE.Group(); P2.add(dgG);
const colD = cpart(new THREE.CylinderGeometry(0.55, 0.6, 3.4, 24).translate(0, -1.7, 0), 0xC0584A); dgG.add(colD);
const DG = []; const addD = (geo, c, x, y, z, k) => { const p = cpart(geo, c); p.position.set(x, y, z); p.userData.home = V3(x, y, z); p.userData.k = k; dgG.add(p); DG.push(p); return p; };
addD(new THREE.BoxGeometry(1.3, 0.5, 1.3), C.yel, 0, 0.25, 0, 0);
addD(new THREE.BoxGeometry(3.6, 0.42, 0.42), C.grn, 0, 0.71, 0, 1); addD(new THREE.BoxGeometry(0.42, 0.42, 3.6), C.blu, 0, 0.71, 0, 1);
for (const [x, z] of [[-1.6, 0], [1.6, 0], [0, -1.6], [0, 1.6]]) addD(new THREE.BoxGeometry(0.6, 0.36, 0.6), C.yel, x, 1.1, z, 2);
addD(new THREE.BoxGeometry(5.6, 0.42, 0.42), C.grn, 0, 1.49, 0, 3); addD(new THREE.BoxGeometry(0.42, 0.42, 5.6), C.blu, 0, 1.49, 0, 3);
for (const [x, z] of [[-2.6, 0], [2.6, 0], [0, -2.6], [0, 2.6], [0, 0]]) addD(new THREE.BoxGeometry(0.6, 0.36, 0.6), C.yel, x, 1.88, z, 4);
addD(new THREE.BoxGeometry(7.4, 0.6, 0.7), 0xC48A5A, 0, 2.36, 0, 5);
// Zapfen-Detail: Kerben, in die die Arme greifen (kleine dunkle Schlitze)
const nail = new THREE.Group(); P2.add(nail); { nail.add(cpart(new THREE.CylinderGeometry(0.06, 0.06, 1.2, 8), 0x8A92A6)); const hd = cpart(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 12).translate(0, 0.6, 0), 0x8A92A6); nail.add(hd);
  const x1 = cpart(new THREE.BoxGeometry(1.6, 0.12, 0.12), C.acc), x2 = cpart(new THREE.BoxGeometry(1.6, 0.12, 0.12), C.acc); x1.rotation.z = 0.8; x2.rotation.z = -0.8; x1.position.z = x2.position.z = 0.15; nail.add(x1, x2); }
nail.position.set(3.4, 2.6, 0.6); nail.rotation.z = 0.5;

const panelR = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); panelR.setSize(PW, PH); panelR.setPixelRatio(1);
const pcam = new THREE.PerspectiveCamera(30, PW / PH, 0.1, 500);

// ======================================================================= scenes
const scenes = [];
// 0 hook: Luftbild bei Sonnenaufgang, Zähler 980 Gebäude
scenes.push({ from: 0, update: (t, lt, u) => {
  worldReset(t); const cp = V3(lerp(-260, -160, ease(u)), lerp(420, 330, ease(u)), lerp(-980, -860, ease(u))), tgt = V3(0, 0, lerp(-60, -20, u));
  const tb = wt(0, 'nine'), tm = wt(0, 'million'), ty = wt(0, 'fourteen');
  const n = Math.round(980 * ease(clamp((t - tb + 0.1) / (wt(0, 'buildings') - tb + 0.5)))); WL.b980.userData.set(`${n} BUILDINGS`); WL.b980.visible = t > tb - 0.1 && t < tm - 0.05; hud(WL.b980, cp, tgt, 50, 0, 0.48); fixSize(WL.b980, cp, 0.034);
  hud(WL.mil, cp, tgt, 50, 0, 0.48); show(WL.mil, t, tm, ty - 0.05, cp, 0.03);
  hud(WL.y14, cp, tgt, 50, 0, 0.48); show(WL.y14, t, ty, 99, cp, 0.03);
  return { world, cam: { pos: cp, tgt, fov: 50 }, exposure: envW(t) };
} });
// 1 Titel: tief über den Goldwasser-Fluss auf das Tor der Höchsten Harmonie zu
scenes.push({ from: 1, update: (t, lt, u) => {
  worldReset(t); const cp = V3(lerp(-40, -14, ease(u)), lerp(24, 30, ease(u)), lerp(-440, -390, ease(u))), tgt = V3(0, lerp(14, 18, u), -150);
  return { world, cam: { pos: cp, tgt, fov: 50 }, exposure: envW(t) };
} });
// 2 1406, Beijing: Karte, dann wächst der Palast aus dem Grundriss
const M0 = S[2].a - 0.15, M1 = wt(2, 'new') - 0.1;
const MAP = await makeMap({ land: 'map_land.json', from: [110, 35, 22], to: [116.39, 39.6, 150],
  light: [{ text: 'GOBI DESERT', lon: 106, lat: 42.5, at: M0 + 0.2, size: 46, zmax: 60 }, { text: 'YELLOW SEA', lon: 123.2, lat: 35.2, at: M0 + 0.3, size: 42, zmax: 90 }, { text: 'BOHAI SEA', lon: 119.6, lat: 38.7, at: M0 + 0.9, size: 40 },
    { text: 'Taihang Mts', lon: 114.0, lat: 38.3, at: M0 + 1.0, peak: true, size: 38, spacing: 1, zmin: 60 }],
  big: [{ text: 'CHINA', lon: 110.5, lat: 33.5, at: M0 + 0.15, size: 74, spacing: 16, zmax: 55 }, { text: 'BEIJING', lon: 115.2, lat: 40.55, at: wt(2, 'beijing') - 0.15, size: 64, spacing: 10 }],
  site: { lon: 116.397, lat: 39.917, name: 'FORBIDDEN CITY', at: wt(2, 'beijing') + 0.2, dx: 0, dy: 190 } });
scenes.push({ from: 2, update: (t, lt, u) => {
  if (t < M1) return { map: (t - M0) / (M1 - M0) };
  worldReset(t); const tp = wt(2, 'palace'), tc = wt(2, 'centre');
  const lk = clamp((t - M1) / 1.2); planLines.forEach((m, i) => { m.visible = true; const k = clamp(lk * 2.2 - i * 0.12); m.scale.set(Math.max(0.01, m.userData.w * (m.userData.w > 3 ? k : 1)), 1, Math.max(0.01, m.userData.d * (m.userData.d > 3 ? k : 1))); });
  planM.opacity = 0.9 * (1 - clamp((t - tc - 0.6) / 0.8));
  GROWN.forEach(o => { const zz = (o.position.z + FD / 2) / FD; grow(o, clamp((t - tp + 0.3 - zz * 1.4) / 0.6)); });
  crew.forEach((p, i) => { p.visible = true; const x = -60 + (i % 8) * 16, z = -560 - Math.floor(i / 8) * 10; p.position.set(x + Math.sin(t + i) * 0.5, 0, z); p.rotation.y = Math.PI / 2; walkPose(p, t * 5 + i, 0.15); });
  const cp = V3(lerp(-120, -80, ease(u)), lerp(260, 300, ease(u)), lerp(-900, -820, ease(u))), tgt = V3(0, 0, lerp(-120, -60, u));
  hud(WL.y1406, cp, tgt, 50, 0, 0.48); show(WL.y1406, t, M1, tp - 0.05, cp, 0.03);
  hud(WL.palace, cp, tgt, 50, 0, 0.48); show(WL.palace, t, tp, 99, cp, 0.03);
  return { world, cam: { pos: cp, tgt, fov: 50 }, exposure: envW(t) };
} });
// 3 Nanmu im Dschungel des Südwestens: Kamera fährt am Stamm hoch
scenes.push({ from: 3, scene: 'jungle', update: (t, lt, u) => {
  Object.values(JL).forEach(l => l.visible = false); fell.rotation.set(0, 0, 0); logs.forEach(l => l.visible = false); cutters.forEach(c => c.visible = false);
  const tn = wt(3, 'nanmu'), tsw = wt(3, 'southwest'); const n = fell.position;
  const cp = V3(n.x + lerp(-14, -12, u), n.y + lerp(3, 16, ease(u)), n.z - lerp(20, 24, ease(u))), tgt = V3(n.x, n.y + lerp(10, 26, ease(u)), n.z);
  JL.nanmu.position.set(n.x + 3.5, n.y + lerp(9, 20, ease(u)), n.z - 1); show(JL.nanmu, t, tn, tsw - 0.1, cp, 0.033);
  hud(JL.sw, cp, tgt, 50, 0, 0.48); show(JL.sw, t, tsw - 0.1, 99, cp, 0.03);
  return { world: jungle, cam: { pos: cp, tgt, fov: 50 }, exposure: envJ.set(PRE.day) };
} });
// 4 fällen, auf das Hochwasser warten, Stämme treiben flussab
scenes.push({ from: 4, scene: 'jungle', update: (t, lt, u) => {
  Object.values(JL).forEach(l => l.visible = false); const tf = wt(4, 'felled'), tfl = wt(4, 'floods'), ty = wt(4, 'years');
  const fk = clamp((t - tf - 0.2) / 1.1); fell.rotation.x = -Math.PI / 2 * fk * fk * 0.97; // fällt Richtung Fluss (-z)
  cutters.forEach((p, i) => { p.visible = true; const n = fell.position; p.position.set(n.x + (i < 2 ? -1.6 : 1.6) - (i % 2) * 0.8, jh(n.x, n.z) , n.z + (i % 2 ? 1.6 : -1.6)); p.rotation.y = i < 2 ? 0 : Math.PI; const sw = Math.sin(t * 7 + i * 1.5) * (1 - fk);
    p.userData.arms[1].rotation.z = 1.6 + 1.0 * sw; p.userData.arms[0].rotation.z = 1.4 + 0.9 * sw; });
  const flood = seg(t, tfl - 0.3, tfl + 1.2); jwater.position.y = lerp(-1.6, -0.6, flood); jwater.material.color.set(0x3FA7D6).lerp(new THREE.Color(0x9A8A5E), flood * 0.7);
  jrip.forEach(r => { const k = (t * (0.25 + flood * 0.4) + r.userData.o) % 1; const x = r.userData.x + k * 40; r.position.set(x, jwater.position.y + 0.05, rz(x) + r.userData.dz); r.material.opacity = 0.8 * Math.sin(k * Math.PI); });
  logs.forEach((l, i) => { const k = (lt * 0.045 * (0.6 + flood) + l.userData.o) % 1; l.visible = t > tfl - 0.4; const x = -90 + k * 220; l.position.set(x, jwater.position.y + 0.25 + 0.08 * Math.sin(t * 2 + i), rz(x) + l.userData.dz); l.rotation.y = l.userData.ry + 0.1 * Math.sin(t * 0.7 + i); });
  const s = seg(t, tf + 1.2, tfl + 0.4); const n = fell.position;
  const cp = V3(lerp(n.x - 30, -36, ease(s)), lerp(n.y + 10, 16, ease(s)), lerp(n.z - 34, -52, ease(s))).add(V3(lerp(0, 18, ease(seg(t, tfl + 0.4, DUR)) * 0.4), 0, 0)), tgt = V3(lerp(n.x, 6, ease(s)), lerp(n.y + 6, 0, ease(s)), lerp(n.z, rz(6), ease(s)));
  hud(JL.floods, cp, tgt, 50, 0, 0.48); show(JL.floods, t, tfl, ty - 0.1, cp, 0.03);
  hud(JL.years, cp, tgt, 50, 0, 0.48); show(JL.years, t, ty, 99, cp, 0.03);
  if (fk >= 1) { birdsJ.visible = true; }
  return { world: jungle, cam: { pos: cp, tgt, fov: 50 }, exposure: envJ.set(PRE.day), birds: birdsJ };
} });
// 5 Steinbruch im Winter
scenes.push({ from: 5, scene: 'winter', update: (t, lt, u) => {
  Object.values(VL).forEach(l => l.visible = false); sledge.visible = false; pourers.forEach(p => p.visible = false); water2.visible = false; iceM.opacity = 0; iceShine.forEach(s => s.material.opacity = 0);
  const tq = wt(5, 'quarries'), tw = wt(5, 'winter'); masons.forEach((p, i) => { const s = Math.sin(t * 8 + i * 1.3); p.userData.arms.forEach(a => a.rotation.z = 1.3 + 0.5 * s); });
  const q = quarry.position; const cp = V3(q.x + lerp(-20, -15, ease(u)), lerp(6.5, 5.5, ease(u)), q.z - lerp(22, 17, ease(u))), tgt = V3(q.x - 4, 2, q.z + 3);
  hud(VL.winter, cp, tgt, 50, 0, 0.48); show(VL.winter, t, tw - 0.1, 99, cp, 0.03); snowFall(t, cp);
  return { world: winter, cam: { pos: cp, tgt, fov: 50 }, exposure: envV.set(PRE_WINTER) };
} });
// 6 Brunnen alle 500 m, Wasser auf die Straße, Eis
scenes.push({ from: 6, scene: 'winter', update: (t, lt, u) => {
  Object.values(VL).forEach(l => l.visible = false); sledge.visible = false; const tw = wt(6, 'well'), tp = wt(6, 'poured'), ti = wt(6, 'ice');
  wells.forEach((g, i) => { const k = clamp((t - tw + 0.1 - i * 0.18) / 0.35); g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, back(k))); });
  const pk = seg(t, tp - 0.3, tp + 0.4); pourers.forEach((p, i) => { p.visible = true; p.position.set(4 + i * 4.5, 0, -7.0); p.rotation.y = -Math.PI / 2; p.userData.arms[0].rotation.z = lerp(0.2, 2.2, pk) + 0.15 * Math.sin(t * 3 + i); });
  water2.visible = pk > 0.5; { const a = water2.geometry.attributes.position.array; pourers.forEach((p, i) => { for (let k = 0; k < 12; k++) { const tt = ((t * 1.6 + k / 12) % 1); const j = (i * 12 + k) * 3; a[j] = p.position.x + 0.2; a[j + 1] = 1.6 - 4.9 * tt * tt * 0.4; a[j + 2] = -6.2 + tt * 3; } }); water2.geometry.attributes.position.needsUpdate = true; }
  const ik = seg(t, ti - 0.6, ti + 0.6); iceM.opacity = 0.85 * ik; iceShine.forEach((s, i) => s.material.opacity = ik * (0.4 + 0.4 * Math.sin(t * 2 + i)));
  const cp = V3(lerp(-32, -24, ease(u)), lerp(8, 7, ease(u)), lerp(-28, -25, ease(u))), tgt = V3(lerp(26, 46, ease(u)), 0, -6);
  hud(VL.well, cp, tgt, 50, 0, 0.48); show(VL.well, t, tw, ti - 0.1, cp, 0.03);
  hud(VL.ice, cp, tgt, 50, 0, 0.48); show(VL.ice, t, ti, 99, cp, 0.03); snowFall(t, cp);
  return { world: winter, cam: { pos: cp, tgt, fov: 50 }, exposure: envV.set(PRE_WINTER), birds: birdsV };
} });
// 7 Schlitten mit 123 t, 70 km in 28 Tagen
scenes.push({ from: 7, scene: 'winter', update: (t, lt, u) => {
  Object.values(VL).forEach(l => l.visible = false); wells.forEach(g => { g.visible = true; g.scale.setScalar(1); }); pourers.forEach(p => p.visible = false); water2.visible = false; iceM.opacity = 0.85; iceShine.forEach((s, i) => s.material.opacity = 0.4 + 0.4 * Math.sin(t * 2 + i));
  sledge.visible = true; const x = -10 + lt * 1.1; sledge.position.set(x, 0.15, 0);
  haulers.forEach((p, i) => { walkPose(p, t * 4 + i * 0.7, 0.35); p.userData.body.rotation.z = -0.25; });
  const t1 = wt(7, 'hundred'), t70 = wt(7, 'seventy'), t28 = wt(7, 'twenty-eight') || wt(7, 'twenty', 1);
  const cp = V3(x + lerp(-16, -12, ease(u)), lerp(8, 10, ease(u)), lerp(-13, -16, ease(u))), tgt = V3(x + lerp(5, 9, u), 1.5, 0);
  hud(VL.sled, cp, tgt, 50, 0, 0.48); show(VL.sled, t, wt(7, 'sledges') - 0.1, t1 - 0.1, cp, 0.03);
  hud(VL.t123, cp, tgt, 50, 0, 0.48); show(VL.t123, t, t1, t70 - 0.05, cp, 0.03);
  hud(VL.km, cp, tgt, 50, 0, 0.48); show(VL.km, t, t70, t28 - 0.05, cp, 0.03);
  hud(VL.d28, cp, tgt, 50, 0, 0.48); show(VL.d28, t, t28, 99, cp, 0.03); snowFall(t, cp);
  return { world: winter, cam: { pos: cp, tgt, fov: 50 }, exposure: envV.set(PRE_WINTER) };
} });
// 8 PANEL FIG 19-1: golden brick
scenes.push({ from: 8, noFade: true, update: (t, lt, u) => {
  worldReset(t); const tg = wt(8, 'golden'), tf = wt(8, 'fired'), tm = wt(8, 'metal'), ts = wt(8, 'struck');
  const bk = seg(t, tg - 0.3, tg + 0.4); brick.scale.setScalar(Math.max(0.01, back(bk))); const fk = seg(t, tf - 0.2, tf + 0.6);
  kFire.forEach((f, i) => { f.visible = fk > 0.05; f.scale.set(1, Math.max(0.01, fk * (0.85 + 0.25 * Math.sin(t * 9 + i * 1.7))), 1); });
  kStack.forEach(b => b.userData.mat.color.set(0x8E5A3A).lerp(new THREE.Color(0x4A4E5A), fk));
  brick.userData.mat.color.set(0x8E5A3A).lerp(new THREE.Color(0x4E525E), seg(t, tf + 0.4, tm - 0.4));
  const hitT = [ts - 0.05, ts + 0.55, ts + 1.15]; let sw = 0; hitT.forEach(h => { const d = t - h; if (d > -0.35 && d < 0.2) sw = Math.max(sw, d < 0 ? 1 + d / 0.35 : 1 - d / 0.2); });
  mallet.rotation.z = lerp(0.9, 0.05, sw); mallet.position.set(3.9, 0.5, 0.6);
  rings.forEach((r, i) => { const h = hitT.filter(x => x <= t).pop(); if (h === undefined) { r.material.opacity = 0; return; } const k = (t - h) * 1.6 - i * 0.18; r.material.opacity = k > 0 && k < 1 ? 0.9 * (1 - k) : 0; r.scale.setScalar(0.8 + k * 3.2); });
  const pc = { pos: V3(lerp(4.2, 3.2, ease(u)), lerp(6.0, 5.2, ease(u)), lerp(11.5, 10.4, ease(u))), tgt: V3(0.3, 0.9, -0.2), fov: 30 };
  const labels = [];
  if (t > tg - 0.05) labels.push({ text: 'GOLDEN BRICK', color: '#9A7A1E', at: V3(2.4, 0.48, 0.6), dx: 40, dy: 200, t0: tg });
  if (t > tf - 0.05) labels.push({ text: 'FIRED FOR MONTHS', color: '#A0582A', at: V3(-2.6, 1.6, -1.2), dx: -20, dy: -190, t0: tf });
  if (t > tm - 0.05) labels.push({ text: 'RINGS LIKE METAL', color: '#5A6A90', at: V3(2.4, 0.6, 0.6), dx: -40, dy: -260, t0: tm });
  return { world, cam: { pos: V3(-60, 30, -260), tgt: V3(0, 10, -120), fov: 50 }, exposure: envW(t), panel: { scene: P1, cam: pc, fig: 'FIG. 19-1   GOLDEN BRICK · SUZHOU KILN', l: 'KILN · HALF SECTION', r: '64 cm', foot: 'NOT TO SCALE', labels, t0: S[8].a - 0.15, t1: S[9].a - 0.15 } };
} });
// 9 PANEL FIG 19-2: dougong baut sich auf
scenes.push({ from: 9, noFade: true, update: (t, lt, u) => {
  worldReset(t); const tp = wt(9, 'pillars'), td = wt(9, 'dougong'), ti = wt(9, 'interlocking'), tn = wt(9, 'nail');
  colD.scale.y = Math.max(0.01, back(seg(t, tp - 0.3, tp + 0.3)));
  DG.forEach(p => { const k = seg(t, td - 0.2 + p.userData.k * 0.38, td + 0.25 + p.userData.k * 0.38); p.visible = k > 0.01; p.position.copy(p.userData.home).add(V3(0, (1 - back(k)) * 3, 0)); });
  const nk = seg(t, tn - 0.25, tn + 0.15); nail.visible = nk > 0.01; nail.scale.setScalar(Math.max(0.01, back(nk)));
  dgG.rotation.y = lerp(-0.55, -0.25, ease(u));
  const pc = { pos: V3(lerp(5.2, 4.6, ease(u)), lerp(5.4, 4.9, ease(u)), lerp(14.0, 12.8, ease(u))), tgt: V3(0.4, 0.6, 0), fov: 30 };
  const labels = [];
  if (t > tp - 0.05) labels.push({ text: 'PILLAR', color: '#A0402A', at: V3(0, -1.6, 0.4), dx: -150, dy: 120, t0: tp });
  if (t > td + 0.05) labels.push({ text: 'DOU · BLOCK', color: '#9A7A1E', at: V3(0, 0.25, 0.6), dx: -170, dy: -40, t0: td + 0.1 });
  if (t > ti - 0.05) labels.push({ text: 'GONG · ARM', color: '#3E7A6A', at: V3(-2.2, 1.5, 0.2), dx: -60, dy: -200, t0: ti });
  if (t > tn - 0.05) labels.push({ text: 'NO NAILS', color: '#E54828', at: V3(3.4, 2.6, 0.6), dx: 40, dy: 200, t0: tn });
  return { world, cam: { pos: V3(-80, 26, -190), tgt: V3(0, 14, -95), fov: 50 }, exposure: envW(t), panel: { scene: P2, cam: pc, fig: 'FIG. 19-2   DOUGONG · BRACKET SET', l: 'TIMBER ONLY', r: '', foot: 'SLOW MOTION · NOT TO SCALE', labels, t0: S[9].a - 0.15, t1: S[10].a - 0.15 } };
} });
// 10 Erdbeben: Rahmenhalle schwankt (goldene Stunde)
scenes.push({ from: 10, update: (t, lt, u) => {
  worldReset(t); taihe.visible = false; frameH.visible = true; const ts = wt(10, 'shakes'), tsl = wt(10, 'slide'), tsw = wt(10, 'sways');
  const q = seg(t, ts - 0.3, ts + 0.2) * (1 - 0.4 * seg(t, DUR - 1, DUR)); const g = Math.sin(t * 9) * 0.6 * q; frameH.position.x = g;
  const a = Math.sin(t * 9 - 0.6) * 0.045 * q; fCols.forEach(c => c.rotation.z = a); fTop.position.x = Math.sin(t * 9 - 1.3) * 0.9 * q * (1 + 0.6 * seg(t, tsw - 0.3, tsw + 0.3)); fTop.rotation.z = Math.sin(t * 9 - 1.6) * 0.01 * q;
  const shake = V3(Math.sin(t * 31) * 0.25, Math.sin(t * 27) * 0.18, 0).multiplyScalar(q);
  const cp = V3(lerp(-86, -74, ease(u)), lerp(24, 21, ease(u)), lerp(-196, -180, ease(u))).add(shake), tgt = V3(0, 18, -95);
  hud(WL.joints, cp, tgt, 50, 0, 0.48); show(WL.joints, t, tsl - 0.1, tsw - 0.1, cp, 0.03);
  hud(WL.sway, cp, tgt, 50, 0, 0.48); show(WL.sway, t, tsw - 0.1, 99, cp, 0.03);
  return { world, cam: { pos: cp, tgt, fov: 50 }, exposure: envW(t) };
} });
// 11 Mauer und Graben (Ecke mit Eckturm), goldene Stunde
scenes.push({ from: 11, update: (t, lt, u) => {
  worldReset(t); const tw = wt(11, 'wall'), tm = wt(11, 'moat'), tf = wt(11, 'forbidden');
  const c = V3(-FW / 2 + 6, 0, -FD / 2 + 6); const cp = V3(c.x - lerp(150, 110, ease(u)), lerp(55, 40, ease(u)), c.z - lerp(120, 95, ease(u))), tgt = V3(c.x + 20, 6, c.z + 30);
  hud(WL.wall, cp, tgt, 50, 0, 0.48); show(WL.wall, t, tw - 0.1, tm - 0.1, cp, 0.03);
  hud(WL.moat, cp, tgt, 50, 0, 0.48); show(WL.moat, t, tm - 0.1, tf - 0.1, cp, 0.03);
  hud(WL.forb, cp, tgt, 50, 0, 0.48); show(WL.forb, t, tf, 99, cp, 0.03);
  return { world, cam: { pos: cp, tgt, fov: 50 }, exposure: envW(t) };
} });
// 12 Blitz 1421: die drei großen Hallen brennen nieder (Nacht)
scenes.push({ from: 12, update: (t, lt, u) => {
  worldReset(t); rain.visible = true; const ra = rain.geometry.attributes.position.array, rb = rain.userData.base;
  for (let i = 0; i < ra.length; i += 6) { const y = ((rb[i + 1] - t * 40) % 110 + 110) % 110; ra[i + 1] = y; ra[i + 4] = y - 3; ra[i] = rb[i] - 20; ra[i + 3] = rb[i + 3] - 20; ra[i + 2] = rb[i + 2] - 140; ra[i + 5] = rb[i + 5] - 140; } rain.geometry.attributes.position.needsUpdate = true;
  const tl = wt(12, 'lightning'), tb = wt(12, 'burned'), tg = wt(12, 'ground');
  bolt.visible = t > tl - 0.02 && t < tl + 0.28 && Math.sin((t - tl) * 60) > -0.3;
  const fk = seg(t, tl + 0.15, tb + 0.6);
  fires.forEach((f, i) => { const h = HALLS3[f.userData.h]; const k = clamp(fk * 1.6 - f.userData.h * 0.3); f.visible = k > 0.01; const c = (t * 0.9 + f.userData.o) % 1;
    f.position.set(f.userData.x, h.position.y + lerp(6, 26, c) * (0.4 + 0.6 * h.scale.y), h.position.z + f.userData.z); f.scale.setScalar((6 + 9 * Math.sin(c * Math.PI)) * k); f.material.opacity = 0.42 * Math.sin(c * Math.PI); });
  fsmoke.forEach(s => { const h = HALLS3[s.userData.h]; const k = clamp(fk * 1.6 - s.userData.h * 0.3); s.visible = k > 0.01; const c = (t * 0.25 + s.userData.o) % 1; s.position.set(s.userData.x + c * 20, h.position.y + 20 + c * 70, h.position.z); s.scale.setScalar(16 + c * 40); s.material.opacity = 0.5 * Math.sin(c * Math.PI) * k; });
  HALLS3.forEach((h, k) => { const d = seg(t, tb + 0.2 + k * 0.25, tg + 0.8 + k * 0.2); h.scale.y = Math.max(0.05, 1 - 0.93 * ease(d)); });
  const cp = V3(lerp(-120, -100, ease(u)), lerp(40, 34, ease(u)), lerp(-260, -235, ease(u))), tgt = V3(0, 16, -40);
  hud(WL.y1421, cp, tgt, 50, 0, 0.48); show(WL.y1421, t, tl, tb - 0.05, cp, 0.03);
  hud(WL.halls, cp, tgt, 50, 0, 0.48); show(WL.halls, t, tb, 99, cp, 0.03);
  return { world, cam: { pos: cp, tgt, fov: 50 }, exposure: envW(t), flash: t > tl - 0.02 && t < tl + 0.35 ? 0.55 * (1 - (t - tl) / 0.35) : 0 };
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
const NOCAST = new Set([ter, yard, jter, jwater, wter, road, ice]);
for (const sc of [world, jungle, winter]) sc.traverse(o => { if (o.isMesh && o.material && o.material.isMeshToonMaterial) { o.receiveShadow = true; o.castShadow = !(o.isInstancedMesh && o.count > 300) && !NOCAST.has(o) && !o.userData.noCast; } });
const FX = { 0: { b: 1 }, 1: { b: 1 }, 2: { b: 1 }, 11: { b: 1 } }, CHAP = new Set([2, 3, 5, 12]);
const ENVS = new Map([[world, envWorld], [jungle, envJ], [winter, envV]]);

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
  JM.forEach(m => m.material.color.set(0x6C7A92).lerp(env.cur.hor, 0.45));
  birdsJ.visible = birdsV.visible = false; if (r.birds) flyBirds(r.birds, t, r.cam, u);
  if (r.world === world && !r.panel) { const fx = FX[i] || {}; if (fx.b) flyBirds(birdsW, t, r.cam, u); }
  camera.layers.set(0); renderer.render(r.world, camera);
  ctx.save(); ctx.filter = r.panel ? 'saturate(1.2) blur(7px) brightness(0.62)' : 'saturate(1.12) contrast(1.05)'; ctx.drawImage(renderer.domElement, 0, 0); ctx.restore();
  { const bg = r.world.background, fg = r.world.fog; r.world.background = BLACK; r.world.fog = null; camera.layers.set(1); renderer.render(r.world, camera); camera.layers.set(0); r.world.background = bg; r.world.fog = fg;
    bc.clearRect(0, 0, W / 4, H / 4); bc.filter = 'blur(4px)'; bc.drawImage(renderer.domElement, 0, 0, W / 4, H / 4); bc.filter = 'none';
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = r.panel ? 0.3 : 0.85; ctx.drawImage(bloomC, 0, 0, W, H); ctx.restore(); }
  if (r.flash) { ctx.fillStyle = `rgba(235,240,255,${r.flash})`; ctx.fillRect(0, 0, W, H); }
  if (r.panel) drawPanel(r.panel, t);
  const fin = CHAP.has(i) ? clamp(lt / 0.22) : 1; const f = Math.min(i === 0 ? clamp(t / 0.4) : fin, clamp((DUR - t) / 0.7));
  if (f < 1) { ctx.fillStyle = `rgba(0,0,0,${1 - f})`; ctx.fillRect(0, 0, W, H); }
  overlay(ctx, t, !!r.panel);
  return out.toDataURL('image/jpeg', 0.92);
};
window.ready = true; window.DUR = DUR;
