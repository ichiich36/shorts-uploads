// Renderer, post-processing, light and materials for the "How Cars Work" 3D look.
// Every shot renders through Stage.render(): MSAA HDR beauty -> ambient occlusion -> depth of field -> bloom -> filmic grade.
import * as THREE from 'three';

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = x => { x = clamp(x); return x * x * x * (x * (6 * x - 15) + 10); };
export const seg = (t, a, b) => ease((t - a) / (b - a));
export const lerp = (a, b, u) => a + (b - a) * u;
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export function rng(seed) { let s = seed * 7919 + 17; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

const VERT = 'varying vec2 uv_; void main(){ uv_ = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const pass = (uniforms, fragmentShader) => new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader, depthTest: false, depthWrite: false });
const u = v => ({ value: v });

// Full screen (1080 x 1920): fov counts for a square in the middle of the picture; this gives the camera's vertical fov for the whole height.
export const tallFov = (fov, W, H) => 2 * Math.atan(Math.tan(fov * Math.PI / 360) * H / W * 980 / 940) * 180 / Math.PI;
export class Stage {
  constructor(W, H) {
    Object.assign(this, { W, H });
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
    r.setPixelRatio(1); r.setSize(W, H);
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.pmrem = new THREE.PMREMGenerator(r);
    const rt = (w, h, ex = {}) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, ...ex });
    this.beauty = rt(W, H, { samples: 4, depthTexture: new THREE.DepthTexture(W, H, THREE.UnsignedIntType) });
    this.lit = rt(W, H);
    this.dof = rt(W, H);
    const w2 = W >> 1, h2 = H >> 1, w4 = W >> 2, h4 = H >> 2;
    this.ao = rt(w2, h2); this.b1 = rt(w4, h4); this.b2 = rt(w4, h4);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false;
    this.qs = new THREE.Scene(); this.qs.add(this.quad); this.qc = new THREE.Camera();
    const depthFn = `uniform sampler2D tDepth; uniform float near, far;
      float vz(vec2 p){ float d = texture2D(tDepth, p).x * 2. - 1.; return 2. * near * far / (far + near - d * (far - near)); }`;
    this.mAO = pass({ tDepth: u(null), near: u(1), far: u(1), f: u(new THREE.Vector2()), radius: u(0.3) }, `
      varying vec2 uv_; ${depthFn} uniform vec2 f; uniform float radius;
      vec3 vp(vec2 p){ vec2 sz = vec2(textureSize(tDepth, 0)); p = (floor(p * sz) + .5) / sz; float z = vz(p);     // texel centre: otherwise flat surfaces get stripes at grazing angles
        return vec3((p * 2. - 1.) / f * z, -z); }
      void main(){
        vec3 p = vp(uv_); if (-p.z > far * .9) { gl_FragColor = vec4(1.); return; }
        vec3 n = normalize(cross(dFdx(p), dFdy(p)));
        float a0 = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2832, occ = 0.;
        for (int i = 0; i < 14; i++) {
          float k = (float(i) + .5) / 14., a = a0 + float(i) * 2.39996;
          vec2 o = vec2(cos(a), sin(a)) * k * min(radius / -p.z, .16) * f * .5;
          vec3 d = vp(uv_ + o) - p; float l = length(d) + 1e-4;
          occ += max(0., dot(n, d / l) - .06) * smoothstep(radius * 1.6, radius * .5, l);
        }
        gl_FragColor = vec4(vec3(1. - occ / 14. * 1.9), 1.);
      }`);
    this.mLit = pass({ tex: u(null), tAO: u(null), tDepth: u(null), near: u(1), far: u(1), px: u(new THREE.Vector2(1 / w2, 1 / h2)), k: u(1) }, `
      varying vec2 uv_; ${depthFn} uniform sampler2D tex, tAO; uniform vec2 px; uniform float k;
      void main(){
        float z = vz(uv_), s = 0., w = 0.;
        for (int x = -2; x <= 2; x++) for (int y = -2; y <= 2; y++) {
          vec2 q = uv_ + vec2(x, y) * px; float ww = exp(-abs(vz(q) - z) / (z * .02)); s += texture2D(tAO, q).r * ww; w += ww; }
        float ao = clamp(s / w, 0., 1.); ao = mix(1., ao, k);
        vec3 c = texture2D(tex, uv_).rgb;
        if (!(c.r >= 0. && c.g >= 0. && c.b >= 0. && c.r + c.g + c.b < 1e4)) { c = vec3(0.); float n = 0.;      // a broken pixel (NaN) would spread in the blur: use its neighbours
          for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) { vec3 e = texture2D(tex, uv_ + vec2(x, y) * px).rgb; if (e.r >= 0. && e.g >= 0. && e.b >= 0. && e.r + e.g + e.b < 1e4) { c += e; n += 1.; } } c /= max(n, 1.); }
        float bright = smoothstep(.8, 2.5, max(c.r, max(c.g, c.b)));     // lamps and hot highlights stay clean
        gl_FragColor = vec4(c * mix(mix(vec3(ao * ao, ao * ao, ao), vec3(ao), .6), vec3(1.), bright), z);
      }`);
    this.mDof = pass({ tex: u(null), px: u(new THREE.Vector2(1 / W, 1 / H)), focus: u(5), amt: u(0), maxR: u(16) }, `
      varying vec2 uv_; uniform sampler2D tex; uniform vec2 px; uniform float focus, amt, maxR;
      float coc(float z){ return clamp(amt * abs(z - focus) / z, 0., maxR); }
      void main(){
        vec4 c = texture2D(tex, uv_); float r0 = coc(c.a); vec3 s = min(c.rgb, 12.); float w = 1.;
        if (amt > 0.) {
          float R = max(r0, .0), a0 = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2832;
          float search = maxR;
          for (int i = 0; i < 36; i++) {
            float k = sqrt((float(i) + .5) / 36.), a = a0 + float(i) * 2.39996, rr = k * search;
            vec4 q = texture2D(tex, uv_ + vec2(cos(a), sin(a)) * rr * px);
            float rq = coc(q.a); if (q.a > c.a) rq = min(rq, r0 * 1.2);   // a sharp foreground does not bleed the blurred background
            float ww = smoothstep(rr - 1.5, rr + .5, rq) / (1. + rq * rq * .04); s += min(q.rgb, 12.) * ww; w += ww;
          }
        }
        gl_FragColor = vec4(s / w, r0);
      }`);
    this.mBright = pass({ tex: u(null), px: u(new THREE.Vector2(1 / W, 1 / H)), thr: u(1.1) }, `
      varying vec2 uv_; uniform sampler2D tex; uniform vec2 px; uniform float thr;
      void main(){ vec3 c = vec3(0.); for (int x = 0; x < 2; x++) for (int y = 0; y < 2; y++) c += min(texture2D(tex, uv_ + (vec2(x, y) * 2. - 1.) * px).rgb, 20.);
        c *= .25; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * max(0., l - thr) / (l + 1e-4), 1.); }`);
    this.mBlur = pass({ tex: u(null), d: u(new THREE.Vector2()) }, `
      varying vec2 uv_; uniform sampler2D tex; uniform vec2 d;
      void main(){ vec3 s = vec3(0.); float w = 0.; for (int i = -9; i <= 9; i++) { float k = exp(-float(i * i) / 32.) + .12 * exp(-abs(float(i)) / 9.); s += texture2D(tex, uv_ + float(i) * d).rgb * k; w += k; } gl_FragColor = vec4(s / w, 1.); }`);
    this.mOut = pass({ px: u(new THREE.Vector2(1 / W, 1 / H)), tex: u(null), tB: u(null), expo: u(1), bloom: u(0.5), vig: u(0.28), sat: u(1.08), tint: u(new THREE.Color(1, 1, 1)), seed: u(0) }, `
      varying vec2 uv_; uniform sampler2D tex, tB; uniform vec2 px; uniform float expo, bloom, vig, sat, seed; uniform vec3 tint;
      vec3 aces(vec3 v){
        v = mat3(.59719, .07600, .02840, .35458, .90834, .13383, .04823, .01566, .83777) * v;
        v = (v * (v + .0245786) - .000090537) / (v * (.983729 * v + .4329510) + .238081);
        return clamp(mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602) * v, 0., 1.); }
      void main(){
        vec4 c0 = texture2D(tex, uv_); vec3 cs = c0.rgb; float cw = 1., sp = clamp(c0.a * .5, 0., 2.);       // smooth the sampling noise of blurred areas
        if (sp > .3) for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) { vec4 e = texture2D(tex, uv_ + vec2(x, y) * sp * px); float w = smoothstep(.0, 1., e.a); cs += e.rgb * w; cw += w; }
        vec3 c = (cs / cw + texture2D(tB, uv_).rgb * bloom) * tint * expo * 1.5;
        vec2 q = uv_ * 2. - 1.; c *= 1. - vig * smoothstep(.35, 1.9, dot(q, q));
        c = aces(c); float l = dot(c, vec3(.2126, .7152, .0722)); c = clamp(mix(vec3(l), c, sat), 0., 1.);
        c = mix(c * 12.92, 1.055 * pow(max(c, vec3(1e-5)), vec3(1. / 2.4)) - .055, step(.0031308, c));
        float g = fract(sin(dot(gl_FragCoord.xy + seed, vec2(12.9898, 78.233))) * 43758.5453) - .5;
        gl_FragColor = vec4(c + g * .012, 1.);
      }`);
  }
  _pass(mat, target) { this.quad.material = mat; this.renderer.setRenderTarget(target); this.renderer.render(this.qs, this.qc); }
  // still: nothing that casts a shadow moves in this scene, so its shadow maps are drawn once
  // o: focus (m) + blur (px of blur for things infinitely far away), ao, aoR (m), exposure, bloom, vignette, sat, tint
  render(scene, camera, o = {}) {
    const r = this.renderer, set = (m, v) => { for (const k in v) m.uniforms[k].value = v[k]; };
    camera.aspect = this.W / this.H; camera.updateProjectionMatrix();
    r.shadowMap.autoUpdate = !o.still; if (o.still && !scene.userData.shadowed) { r.shadowMap.needsUpdate = true; scene.userData.shadowed = true; }
    r.setRenderTarget(this.beauty); r.render(scene, camera);
    const cam = { tDepth: this.beauty.depthTexture, near: camera.near, far: camera.far };
    const f = 1 / Math.tan(camera.fov * Math.PI / 360);
    this.mAO.uniforms.f.value.set(f / camera.aspect, f);
    set(this.mAO, { ...cam, radius: o.aoR ?? 0.3 }); this._pass(this.mAO, this.ao);
    set(this.mLit, { ...cam, tex: this.beauty.texture, tAO: this.ao.texture, k: o.ao ?? 1 }); this._pass(this.mLit, this.lit);
    set(this.mDof, { tex: this.lit.texture, focus: o.focus ?? 5, amt: (o.blur ?? 0) * this.W / 980, maxR: (o.maxBlur ?? 14) * this.W / 980 }); this._pass(this.mDof, this.dof);
    set(this.mBright, { tex: this.dof.texture, thr: o.threshold ?? 1.1 }); this._pass(this.mBright, this.b1);
    for (const s of [1, 2.2]) {
      this.mBlur.uniforms.d.value.set(4 * s / this.W, 0); this.mBlur.uniforms.tex.value = this.b1.texture; this._pass(this.mBlur, this.b2);
      this.mBlur.uniforms.d.value.set(0, 4 * s / this.H); this.mBlur.uniforms.tex.value = this.b2.texture; this._pass(this.mBlur, this.b1);
    }
    set(this.mOut, { tex: this.dof.texture, tB: this.b1.texture, expo: o.exposure ?? 1, bloom: o.bloom ?? 0.5, vig: o.vignette ?? 0.28, sat: o.sat ?? 1.08, seed: (o.seed ?? 0) % 97 });
    this.mOut.uniforms.tint.value.set(o.tint ?? 0xffffff);
    this._pass(this.mOut, null);
    return r.domElement;
  }

  // sky dome: gradient, sun glow, soft clouds; lights the scene (environment map) and is its background
  sky(scene, o = {}) {
    const c = { top: 0x3f74b8, horizon: 0xcfe0f0, ground: 0x8d939b, sun: 0xffe2b8, sunPow: 6, dir: V(-0.6, 0.35, 0.4), clouds: 0.5, env: 1, ...o };
    const mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: u(new THREE.Color(c.top)), hor: u(new THREE.Color(c.horizon)), gr: u(new THREE.Color(c.ground)), sun: u(new THREE.Color(c.sun)), sp: u(c.sunPow), dir: u(c.dir.clone().normalize()), cl: u(c.clouds) },
      vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec3 d; uniform vec3 top, hor, gr, sun, dir; uniform float sp, cl;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
        void main(){ vec3 v = normalize(d); float y = v.y;
          vec3 c = mix(hor, top, pow(clamp(y, 0., 1.), .55)); c = mix(c, gr, smoothstep(.0, -.06, y));
          float s = max(0., dot(v, dir)); c += sun * (pow(s, 6.) * .28 + pow(s, 60.) * .7 + pow(s, 1500.) * sp) * smoothstep(-.08, .02, y);
          vec2 p = v.xz / max(y + .12, .05) * 1.3; float q = n(p) * .5 + n(p * 2.1 + 3.) * .27 + n(p * 4.3 + 7.) * .15 + n(p * 9.) * .08;
          c = mix(c, hor * 1.12 + sun * .18, cl * smoothstep(.42, .75, q) * smoothstep(.0, .18, y));
          gl_FragColor = vec4(c, 1.); }` });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(400, 48, 32), mat); dome.frustumCulled = false; dome.renderOrder = -10;
    const es = new THREE.Scene(); es.add(dome); mat.uniforms.cl.value = c.clouds * 0.35; scene.environment = this.pmrem.fromScene(es, 0.008, 1, 1000).texture; mat.uniforms.cl.value = c.clouds; scene.environmentIntensity = c.env;
    scene.add(dome); return dome;
  }
  // indoor light: dark room with glowing softboxes [w, h, position, colour, intensity]
  studio(scene, boxes, wall = 0x30343a, env = 1) {
    const es = new THREE.Scene();
    es.add(new THREE.Mesh(new THREE.BoxGeometry(20, 12, 20), new THREE.MeshBasicMaterial({ color: wall, side: THREE.BackSide })));
    for (const [w, h, p, col, k] of boxes) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide }));
      m.position.copy(p); m.lookAt(0, 0, 0); es.add(m);
    }
    scene.environment = this.pmrem.fromScene(es, 0.015, 0.1, 60).texture; scene.environmentIntensity = env;
  }
}

export function sunLight(scene, dir, color, intensity, half = 8, target = V(0, 0, 0), size = 2048) {
  const l = new THREE.DirectionalLight(color, intensity); l.castShadow = true; l.shadow.mapSize.set(size, size);
  Object.assign(l.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 0.1, far: half * 12 });
  l.shadow.bias = -0.0004; l.shadow.normalBias = half * 0.004; l.shadow.radius = 3;
  l.userData.dir = dir.clone().normalize();
  l.userData.aim = p => { l.target.position.copy(p); l.position.copy(p).addScaledVector(l.userData.dir, half * 5); l.target.updateMatrixWorld(); };
  l.userData.aim(target); scene.add(l, l.target); return l;
}
export function spot(scene, pos, target, color, intensity, angle = 0.6, shadow = true, pen = 0.7) {
  const l = new THREE.SpotLight(color, intensity, 0, angle, pen, 2); l.position.copy(pos); l.target.position.copy(target);
  if (shadow) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.camera.near = 0.05; l.shadow.bias = -0.0005; l.shadow.normalBias = 0.01; l.shadow.radius = 4; }
  scene.add(l, l.target); return l;
}

// ---------------------------------------------------------------- textures + materials
const TEX = {};
const NAMES = ['asphalt', 'asphalt_frost', 'snow', 'concrete', 'siding', 'brick', 'rubber', 'brushed', 'leather', 'frost', 'sidewall', 'wood', 'fence'];
export async function loadTextures(base) {
  const L = new THREE.TextureLoader();
  await Promise.all(NAMES.flatMap(n => ['c', 'n', 'r'].map(async s => {
    const t = await L.loadAsync(`${base}/${n}_${s}.jpg`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
    if (s === 'c') t.colorSpace = THREE.SRGBColorSpace; TEX[n + s] = t;
  })));
}
export function tex(name, s, rep = 1) {
  const t = TEX[name + s].clone(); Array.isArray(rep) ? t.repeat.set(...rep) : t.repeat.set(rep, rep); t.needsUpdate = true; return t;
}
const NOISE = `float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
    return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }`;
// textured PBR material; rep = repeats per UV unit (box()/floor() use metres as UV)
export function mat(name, o = {}) {
  const { rep = 1, bump = 1, color = 0xffffff, map = true, detile = false, ...ex } = o;
  const m = new (ex.clearcoat ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial)({ color, roughness: 1, metalness: 0, normalMap: tex(name, 'n', rep), roughnessMap: tex(name, 'r', rep), ...ex });
  if (map) m.map = tex(name, 'c', rep); m.normalScale.set(bump, bump);
  if (detile) { m.onBeforeCompile = s => {      // second, rotated sample blended by noise hides the repeat on large ground
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + NOISE).replace('#include <map_fragment>', `
      { vec2 q = vMapUv; float k = smoothstep(.3, .7, n3(vec3(q * .9, 1.))); vec4 a = texture2D(map, q), b = texture2D(map, mat2(.766, .643, -.643, .766) * q * .83 + .37);
        diffuseColor *= mix(a, b, k) * (.82 + .36 * n3(vec3(q * .33, 5.))); }`); }; m.customProgramCacheKey = () => 'detile'; }
  return m;
}
export const plain = (color, roughness = 0.6, metalness = 0, ex = {}) =>
  new (ex.clearcoat || ex.transmission ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial)({ color, roughness, metalness, ...ex });
export const glow = (color, k = 3) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) });

// snow or frost settles on everything that faces up; amount.value animates it
export function snowOn(m, amount = 1, o = {}) {
  const { lo = 0.45, hi = 0.75, scale = 9, color = 0xf2f6fc, all = 0 } = o;
  const un = { sAmt: u(amount), sCol: u(new THREE.Color(color)) }; m.userData.snow = un.sAmt;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, un);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 sN, sP;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        mat4 sM = modelMatrix;
        #ifdef USE_INSTANCING
          sM = modelMatrix * instanceMatrix;
        #endif
        sN = mat3(sM) * normal; sP = (sM * vec4(position, 1.)).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 sN, sP; uniform float sAmt; uniform vec3 sCol; float sK; ${NOISE}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        { float n = n3(sP * ${scale.toFixed(2)}) * .6 + n3(sP * ${(scale * 3.7).toFixed(2)}) * .4;
          sK = max(smoothstep(${lo.toFixed(2)}, ${hi.toFixed(2)}, normalize(sN).y + (n - .5) * .7), ${all.toFixed(2)} * smoothstep(.25, .8, n)) * sAmt; diffuseColor.rgb = mix(diffuseColor.rgb, sCol, sK); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .75, sK);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor *= 1. - sK;');
  };
  m.customProgramCacheKey = () => `snow${lo}${hi}${scale}${all}`;
  return m;
}
export function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// ---------------------------------------------------------------- geometry helpers
export const shadowy = g => { g.traverse(o => { if (o.isMesh && !o.material.isMeshBasicMaterial && !o.userData.noShadow) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
export const mesh = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); return o; };
export const group = (...c) => { const g = new THREE.Group(); if (c.length) g.add(...c); return g; };
// grid surface fn(u, v) -> [x, y, z, texU, texV]; closedU joins the normals of the first and last column
export function grid(nu, nv, fn, closedU = false) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const p = fn(i / nu, j / nv); pos.push(p[0], p[1], p[2]); uv.push(p[3] ?? i / nu, p[4] ?? j / nv); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  if (closedU) { const n = g.attributes.normal, e = nu * (nv + 1);
    for (let j = 0; j <= nv; j++) { const v = V(n.getX(j) + n.getX(e + j), n.getY(j) + n.getY(e + j), n.getZ(j) + n.getZ(e + j)).normalize(); n.setXYZ(j, v.x, v.y, v.z); n.setXYZ(e + j, v.x, v.y, v.z); } }
  return g;
}
// smooth curve through [a, b] pairs, sampled by arc length
export function curve(pts, n) {
  const c = new THREE.CatmullRomCurve3(pts.map(([a, b]) => V(a, b, 0)), false, 'centripetal');
  return c.getSpacedPoints(n).map(p => [p.x, p.y]);
}
// smooth interpolation through a table [[x, y], ...]
export function table(pts) {
  return x => { if (x <= pts[0][0]) return pts[0][1]; const n = pts.length; if (x >= pts[n - 1][0]) return pts[n - 1][1];
    let i = 0; while (x > pts[i + 1][0]) i++;
    const s = k => k <= 0 ? (pts[1][1] - pts[0][1]) / (pts[1][0] - pts[0][0]) : k >= n - 1 ? (pts[n - 1][1] - pts[n - 2][1]) / (pts[n - 1][0] - pts[n - 2][0])
      : (pts[k + 1][1] - pts[k - 1][1]) / (pts[k + 1][0] - pts[k - 1][0]);
    const h = pts[i + 1][0] - pts[i][0], q = (x - pts[i][0]) / h, q2 = q * q, q3 = q2 * q;
    return (2 * q3 - 3 * q2 + 1) * pts[i][1] + (q3 - 2 * q2 + q) * h * s(i) + (3 * q2 - 2 * q3) * pts[i + 1][1] + (q3 - q2) * h * s(i + 1); };
}
// box with UVs in metres
export function boxGeo(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, s = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let i = 0; i < 24; i++) { const [a, b] = s[i >> 2]; uv.setXY(i, uv.getX(i) * a, uv.getY(i) * b); }
  return g;
}
export const box = (w, h, d, m, x = 0, y = 0, z = 0) => mesh(boxGeo(w, h, d), m, x, y, z);
export const cyl = (r0, r1, h, m, x = 0, y = 0, z = 0, n = 32) => mesh(new THREE.CylinderGeometry(r0, r1, h, n), m, x, y, z);
// ground with UVs in metres; height(x, z) shapes it
export function floor(x0, x1, z0, z1, m, height = null, step = 0.25) {
  const nx = height ? Math.ceil((x1 - x0) / step) : 1, nz = height ? Math.ceil((z1 - z0) / step) : 1;
  const g = grid(nz, nx, (a, b) => { const x = lerp(x0, x1, b), z = lerp(z0, z1, a); return [x, height ? height(x, z) : 0, z, x, z]; });
  const o = new THREE.Mesh(g, m); o.receiveShadow = true; return o;
}
export function noise2(x, z) {
  const h = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
  const i = Math.floor(x), j = Math.floor(z); let f = x - i, g = z - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g);
  return lerp(lerp(h(i, j), h(i + 1, j), f), lerp(h(i, j + 1), h(i + 1, j + 1), f), g);
}
