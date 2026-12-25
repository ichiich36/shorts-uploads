// Tunnel (Alis Bild vom 24.12.2026): Geometrie aus cycles/tunnel_bau.py, Licht mit Cycles gebacken (tunnel_backen.py), Betonfotos von Poly Haven (CC0, tex/).
// Spiegelungen in Lack und Fahrbahn: die Lichtbaender werden je Bildpunkt exakt verfolgt und laufen mit der Fahrt ueber die Autos, der Rest kommt aus einem Wuerfelbild. Strecke entlang x, Kachel P = 48 m.
import * as THREE from 'three'; import { VS, FS, TON, fabrik, lackeVon, halb, holen } from './studio2.js';
const D = '/licht/', T = '/autokultur/duell/tex/', TL = new THREE.TextureLoader(); export const P = 48;
const tex = async (n, srgb) => { const t = await TL.loadAsync(T + n + '.jpg'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
export const autos = { value: [new THREE.Vector4(99, 0, 1, 1), new THREE.Vector4(99, 0, 1, 1)] };
export const licht = { raum: { value: null }, uEV: { value: 1 }, uKon: { value: .3 }, uL: { value: 22 }, roh: { value: 0 }, uWeg: { value: 0 }, uWisch: { value: .2 }, uSp: { value: 1 }, uAuto: autos, spiegel: { value: null }, uBild: { value: new THREE.Vector2(1080, 1920) } };
const ZC = -4.3, B = 10.6;
// Strahl in den Tunnel: Lichtbaender mit richtiger Unschaerfe (Rauheit, Entfernung, Fahrt), sonst Wuerfelbild, auf die Waende korrigiert
const WEG = `float cdf(float x){return smoothstep(-1.,1.,x);}float balk(float d,float w,float b){return cdf((d+w)/b)-cdf((d-w)/b);}
vec3 weg(vec3 P,vec3 R,float r){R=normalize(R+vec3(0.,1e-4,1e-4));float ty=R.y>0.?(7.5-P.y)/R.y:-P.y/R.y,tz=R.z>0.?(${(ZC + B).toFixed(2)}-P.z)/R.z:(${(ZC - B).toFixed(2)}-P.z)/R.z;float t=min(max(min(ty,tz),0.),70.);vec3 H=P+R*t;H.x+=mod(uWeg,3.);
  vec3 c=textureLod(raum,H-vec3(0.,1.6,-1.),r*7.).rgb;
  if(R.y>.002){float s=(6.55-P.y)/R.y;if(s>0.&&s<160.){vec3 q=P+R*s;float b=.012+s*r*r*2.2+s*r*.12,bx=b+uWisch+s*.004;float kz=balk(q.z-(${(ZC - 2.9).toFixed(2)}),.17,b)+balk(q.z-(${(ZC + 2.9).toFixed(2)}),.17,b);float f=fract((q.x+uWeg)/2.)*2.-1.;float kx=balk(f,.7,bx)+balk(f-2.,.7,bx)+balk(f+2.,.7,bx);kx=mix(kx,.7,smoothstep(.6,1.2,bx));c+=vec3(1.,.97,.90)*uL*kz*kx*exp(-s*.012);}}
  return c;}`;
const KOPF = 'uniform float uWeg,uWisch,uSp;', a0 = FS.indexOf('vec3 weg('), a1 = FS.indexOf('void main()');
const FA = KOPF + (FS.slice(0, a0) + WEG + '\n' + FS.slice(a1)).replace('vec3 N=normalize(vN),V=normalize(cameraPosition-vP);', 'vec3 sp=vec3(1.,uSp,1.),PW=vP*sp;vec3 N=normalize(vN)*sp,V=normalize(cameraPosition-vP)*sp;').replaceAll('weg(vP,', 'weg(PW,').replace('farbe*leucht', 'farbe*leucht').replace('gl_FragColor=vec4(roh>.5?c:ton(c),a);', 'gl_FragColor=vec4(roh>.5?c:ton(c),a);');
const M = fabrik(FA, licht), LV = lackeVon(M); export const lacke = (l, d) => Object.assign(LV(l, d), { glass: M(0, 0, 0, { durch: .85 }) });
const B_ = (a, n) => new THREE.BufferAttribute(a, n);
// Auto fuer die Fahrt: gebackenes Tunnellicht, Raeder drehen sich (ihr Licht ist ueber den Umfang gemittelt)
export async function tunnelAuto(name, mats, cx, track, R, dir = D) {
  const meta = await (await fetch('/cars_compare/models/' + name + '.json')).json(), buf = await holen('/cars_compare/models/' + name + '.bin'), li = halb(await holen(dir + 't_' + name + '.f16')), g = new THREE.Group(), body = new THREE.Group(), wheels = {}; let k = 0; g.add(body);
  for (const m of meta) { if (m.name[0] === '_') continue; const gl = m.mat === 'glass' || m.mat === 'glas_klar'; let o = m.off; const v = new Float32Array(buf.slice(o, o += m.nv * 12)), q = new Int16Array(buf.slice(o, o += m.nv * 6)); o = (o + 3) & ~3; const a = new Uint8Array(buf.slice(o, o += m.nv)); o = (o + 3) & ~3; const f = new Uint32Array(buf.slice(o, o + m.nf * 12)), L = gl ? new Float32Array(m.nv) : li.slice(k, k + m.nv); if (!gl) k += m.nv;
    const p = new Float32Array(m.nv * 3), n = new Float32Array(m.nv * 3), w = m.name.match(/^wheel_(..)_/); let c = [0, 0]; if (w) { let l = [9, 9], h = [-9, -9]; for (let i = 0; i < m.nv; i++) { l[0] = Math.min(l[0], v[i * 3]); h[0] = Math.max(h[0], v[i * 3]); l[1] = Math.min(l[1], v[i * 3 + 2]); h[1] = Math.max(h[1], v[i * 3 + 2]); } c = wheels[w[1]]?.userData.c ?? [(l[0] + h[0]) / 2, (l[1] + h[1]) / 2]; }
    for (let i = 0; i < m.nv; i++) { p[i * 3] = v[i * 3] - c[0]; p[i * 3 + 1] = v[i * 3 + 2] - c[1]; p[i * 3 + 2] = -v[i * 3 + 1]; n[i * 3] = q[i * 3] / 32767; n[i * 3 + 1] = q[i * 3 + 2] / 32767; n[i * 3 + 2] = -q[i * 3 + 1] / 32767; }
    if (w) { const S = new Map(), key = i => Math.round(Math.hypot(p[i * 3], p[i * 3 + 1]) * 120) * 4096 + Math.round(p[i * 3 + 2] * 100) * 8 + Math.round((n[i * 3 + 2] + 1) * 3); for (let i = 0; i < m.nv; i++) { const e = S.get(key(i)) ?? [0, 0]; e[0] += L[i]; e[1]++; S.set(key(i), e); } for (let i = 0; i < m.nv; i++) { const e = S.get(key(i)); L[i] = e[0] / e[1]; } }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', B_(p, 3)); G.setAttribute('normal', B_(n, 3)); G.setAttribute('ao', new THREE.BufferAttribute(a, 1, true)); G.setAttribute('licht', B_(L, 1)); G.setIndex(B_(f, 1)); if (!mats[m.mat]) { console.error('Material fehlt', m.mat); continue; } const q2 = new THREE.Mesh(G, mats[m.mat]); q2.name = m.name; q2.renderOrder = gl ? 5 : 0;
    if (w) { let W = wheels[w[1]]; if (!W) { W = wheels[w[1]] = new THREE.Group(); W.userData = { spin: new THREE.Group(), c }; W.add(W.userData.spin); W.position.set(c[0] + cx, c[1], 0); g.add(W); } W.userData.spin.add(q2); } else { q2.position.x = cx; body.add(q2); } }
  if (k !== li.length) console.error('Licht passt nicht zum Modell', name, k, li.length); g.userData = { body, wheels, R }; return g; }
// Oberflaechen des Tunnels
const TFS = art => `uniform float uEV,uKon,uL,roh,uWeg,uWisch,uSp;uniform samplerCube raum;uniform sampler2D tA,tN,spiegel;uniform vec4 uAuto[2];uniform vec2 uBild;uniform vec3 farbe;varying vec3 vG,vP,vN,vO;
#include <common>
#include <tonemapping_pars_fragment>
${TON}
${WEG}
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return ns(p)*.5+ns(p*2.1+7.)*.3+ns(p*4.3+3.)*.2;}
float linie(float x,float w){float a=fwidth(x)*.75;return smoothstep(w+a,w-a,abs(x))*min(1.,w/a);}
void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP);if(dot(N,V)<0.)N=-N;vec3 G=vG,al=farbe,sp=vec3(0.);float d=length(cameraPosition-vP);vec3 O=vO;
${{
  asphalt: `vec2 u=O.xz/4.8;vec3 t=texture2D(tA,u).rgb,t2=texture2D(tA,u.yx*.37+.3).rgb;float l=dot(t,vec3(.33)),l2=dot(t2,vec3(.33));al=vec3(.070,.071,.074)*(l/.25)*mix(1.,l2/.25,.5);vec3 k=texture2D(tN,O.xz/1.6).xyz*2.-1.;float nah=1.-smoothstep(6.,26.,d);
   float zl=O.z<${ZC.toFixed(2)}?O.z+${(8.6).toFixed(2)}:O.z;float rad=exp(-pow((abs(abs(zl)-1.85)-.78)/.30,2.));al*=1.-.22*rad+.12*(fb(O.xz*vec2(.25,1.3))-.5);float oel=exp(-pow((abs(zl)-1.85)/.35,2.))*smoothstep(.35,.7,fb(O.xz*vec2(.12,2.)));al*=1.-.25*oel;
   float w=.62+.38*smoothstep(.30,.55,fb(O.xz*vec2(3.,7.))+.25*(l/.25-.8));float ma=linie(zl,.075)*step(fract(O.x/12.),.5)+linie(abs(zl)-3.95,.09);al=mix(al,vec3(.62,.62,.58)*(.75+.35*l/.25),clamp(ma*w,0.,1.)*step(abs(zl),4.3));al*=1.-.5*linie(fract(O.x/24.+.02)*24.-.5,.02);
   vec3 n=normalize(vec3(k.x*.17*nah,1.,-k.y*.17*nah));float kon=1.;for(int i=0;i<2;i++){vec2 e=abs(vP.xz-uAuto[i].xy),g=max(e-uAuto[i].zw,0.);float s=length(g);vec2 in_=uAuto[i].zw-e;kon*=mix(.10,1.,smoothstep(-.25,1.3,s));vec2 f=vP.xz-uAuto[i].xy-vec2(uAuto[i].z,0.);if(f.x>0.)G+=vec3(1.,.98,.93)*.55*exp(-pow((f.x-4.)/3.2,2.))*(exp(-pow((f.y-.6)/.75,2.))+exp(-pow((f.y+.6)/.75,2.)));}
   vec3 R=reflect(-V,n);R.y=abs(R.y);float nv=max(dot(n,V),.0),F=.035+.965*pow(1.-nv,5.);float ra=mix(.23,.16,rad*.7+oel*.3);vec3 e=weg(vP,R,ra);
   vec2 uv=gl_FragCoord.xy/uBild;vec4 s=vec4(0.);float bl=.0016+.010*clamp(4./d,.15,1.);for(int i=0;i<24;i++){float a=float(i)*2.39996+hs(gl_FragCoord.xy)*6.28,q=sqrt((float(i)+.5)/24.);s+=min(texture2D(spiegel,uv+vec2(cos(a),sin(a)*1.9)*q*bl+vec2(n.x,n.z)*.02),vec4(1.6));}s/=24.;
   e=mix(e,s.rgb/max(s.a,.001),clamp(s.a,0.,1.));sp=min(e,vec3(6.))*F*.62*mix(.55,1.,kon)*(1.-.6*ma);G*=kon;`,
  wand: `vec2 u=O.xy/3.;vec3 t=texture2D(tA,u).rgb;float l=dot(t,vec3(.33));vec3 k=texture2D(tN,u).xyz*2.-1.;al=vec3(.42,.42,.405)*mix(1.,l/.27,.75)*mix(1.,.86+.28*hs(floor(vec2(O.x/3.,O.y*1.+.45))),1.);float f=max(max(linie(fract(O.x/3.)*3.-1.5,.012),linie(O.y-1.55,.012)),linie(O.y-2.55,.012));al*=1.-.85*f;
   al*=mix(.52,1.,smoothstep(.15,.9,O.y+.35*(fb(vec2(O.x*.7,O.y*2.))-.5)));al*=1.-.30*smoothstep(.55,.8,fb(vec2(O.x*2.6,O.y*.22)));al=mix(al,vec3(.05,.17,.12)*(.8+.4*l/.27),step(1.55,O.y)*step(O.y,1.75)*.9);G*=1.+dot(k.xy,vec2(.0,.55));vec3 n=normalize(N+vec3(k.xy*.1,0.));sp=weg(vP,reflect(-V,n),.38)*(.03+.5*pow(1.-max(dot(n,V),0.),5.));`,
  bogen: `float w=atan(O.y-4.1,O.z-(${ZC.toFixed(2)}));vec2 u=vec2(O.x,w*9.)/4.;vec3 t=texture2D(tA,u).rgb;float l=dot(t,vec3(.33));vec3 k=texture2D(tN,u).xyz*2.-1.;al=vec3(.30,.30,.29)*mix(1.,l/.27,.9);al*=1.-.7*linie(fract(O.x/6.)*6.-3.,.014);al*=1.-.35*smoothstep(.52,.78,fb(vec2(O.x*1.1,w*1.4)));al*=.85+.3*fb(vec2(O.x*.25,w*3.));G*=1.+k.y*.6+k.x*.35;`,
  beton: `vec2 u=vec2(O.x,O.y*1.2+O.z)/2.;vec3 t=texture2D(tA,u).rgb;float l=dot(t,vec3(.33));vec3 k=texture2D(tN,u).xyz*2.-1.;al=vec3(.36,.35,.33)*mix(1.,l/.16,.85);al*=mix(.45,1.,smoothstep(.0,.55,O.y+.3*(fb(vO.xy*vec2(1.5,4.))-.5)));al*=1.-.35*smoothstep(.5,.75,fb(vec2(O.x*4.,O.y*.6)));float schramme=smoothstep(.66,.72,fb(vec2(O.x*.7,O.y*22.)))*smoothstep(.25,.4,O.y)*smoothstep(.75,.55,O.y);al*=1.-.55*schramme;G*=1.+k.y*.5;`,
  bord: `vec3 t=texture2D(tA,O.xz/2.).rgb;al=vec3(.28,.28,.27)*dot(t,vec3(.33))/.16;al*=1.-.7*linie(fract(O.x)-.5,.008);`,
  metall: `vec3 R=reflect(-V,N);float F=.04+.96*pow(1.-max(dot(N,V),0.),5.);sp=weg(vP,R,.38)*mix(vec3(.30),vec3(1.),F)*step(.2,farbe.r)*smoothstep(0.,.25,dot(G,vec3(.33))+.05)+weg(vP,R,.45)*F*.25;al*=.85+.3*fb(O.xy*3.+O.z);`,
}[art]}
  vec3 c=al*G+sp;float h=1.-exp(-pow(d*.0085,1.5));c=mix(c,vec3(.105,.105,.098),h);
  gl_FragColor=roh>.5?vec4(c,1.):sRGBTransferOETF(vec4(ton(c),1.));}`;
const TVS = 'attribute vec3 gi;varying vec3 vG,vP,vN,vO;void main(){vG=gi;vO=position;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normal;gl_Position=projectionMatrix*viewMatrix*w;}';
const LFS = `uniform float uEV,uKon,roh;uniform vec3 farbe;varying vec3 vP;
#include <common>
#include <tonemapping_pars_fragment>
${TON}
void main(){float d=length(cameraPosition-vP);vec3 c=mix(farbe,vec3(.105,.105,.098),(1.-exp(-pow(d*.0085,1.5)))*.55);gl_FragColor=roh>.5?vec4(c,1.):sRGBTransferOETF(vec4(ton(c),1.));}`;
function schild(art, text) { const c = document.createElement('canvas'), w = c.width = art === 'text' ? 1024 : art === 'exit' ? 420 : 256, h = c.height = art === 'text' ? 292 : art === 'exit' ? 200 : 256, x = c.getContext('2d'); x.fillStyle = art === 'exit' ? '#0b8f3e' : '#07080a'; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineCap = 'round';
  if (art === 'x') { x.strokeStyle = '#ff3a22'; x.lineWidth = 40; x.beginPath(); x.moveTo(62, 62); x.lineTo(194, 194); x.moveTo(194, 62); x.lineTo(62, 194); x.stroke(); }
  if (art === 'pfeil') { x.strokeStyle = '#16e87a'; x.lineWidth = 36; x.beginPath(); x.moveTo(128, 48); x.lineTo(128, 200); x.moveTo(60, 138); x.lineTo(128, 206); x.lineTo(196, 138); x.stroke(); }
  if (art === '50') { x.strokeStyle = '#ff2f1c'; x.lineWidth = 26; x.beginPath(); x.arc(128, 128, 98, 0, 7); x.stroke(); x.fillStyle = '#fff'; x.font = '104px AB'; x.fillText('80', 128, 134); }
  if (art === 'text') { x.fillStyle = '#ffb21a'; x.font = '104px AB'; x.fillText(text[0], 512, 98, 960); x.fillStyle = '#fff'; x.font = '74px AB'; x.fillText(text[1], 512, 214, 960); }
  if (art === 'exit') { x.fillStyle = '#fff'; x.font = '96px AB'; x.fillText('EXIT', 236, 104); x.beginPath(); x.moveTo(26, 100); x.lineTo(84, 52); x.lineTo(84, 148); x.fill(); }
  if (art !== 'exit') { x.fillStyle = 'rgba(0,0,0,.42)'; for (let i = 0; i < w; i += 6) x.fillRect(i, 0, 2, h); for (let i = 0; i < h; i += 6) x.fillRect(0, i, w, 2); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
export async function tunnel2(R, { text = ['SLOW RIDE', 'TAKE IT EASY'] } = {}) {
  const s = new THREE.Scene(), roll = new THREE.Group(), wagen = new THREE.Group(); s.background = new THREE.Color(0x141412); s.add(roll, wagen); await document.fonts.load('80px AB');
  const [meta, buf, gi, as, asN, wa, waN, be, beN] = await Promise.all([(await fetch(D + 'tunnel.json')).json(), holen(D + 'tunnel.bin'), holen(D + 'tunnel_gi.f16').then(halb), tex('asphalt_04_diff', 1), tex('asphalt_04_nor_gl'), tex('concrete_wall_008_diff', 1), tex('concrete_wall_008_nor_gl'), tex('brushed_concrete_diff', 1), tex('brushed_concrete_nor_gl')]);
  const leer = new THREE.WebGLRenderTarget(4, 4); licht.spiegel.value = leer.texture;
  const TM = (art, f, a, n) => new THREE.ShaderMaterial({ vertexShader: TVS, fragmentShader: TFS(art), side: THREE.DoubleSide, toneMapped: false, uniforms: { ...licht, farbe: { value: new THREE.Color().setRGB(...f) }, tA: { value: a }, tN: { value: n } } }), LM = f => new THREE.ShaderMaterial({ vertexShader: TVS, fragmentShader: LFS, side: THREE.DoubleSide, toneMapped: false, uniforms: { ...licht, farbe: { value: new THREE.Color().setRGB(...f) } } });
  const mats = { asphalt: TM('asphalt', [1, 1, 1], as, asN), wand: TM('wand', [1, 1, 1], wa, waN), bogen: TM('bogen', [1, 1, 1], wa, waN), beton: TM('beton', [1, 1, 1], be, beN), bord: TM('bord', [1, 1, 1], be, beN), stahl: TM('metall', [.33, .34, .35]), dunkel: TM('metall', [.03, .031, .034]), rot: TM('metall', [.45, .03, .02]), led: LM([22, 21.3, 19.8]), blau: LM([.35, 2.1, 6.5]), orange: LM([3.4, .95, .04]), gruen: LM([.1, 1.8, .6]) };
  let k = 0; const N = [-4, -3, -2, -1, 0, 1, 2, 3, 4], leds = [];
  for (const t of meta.teile) { let o = t.off; const g = new THREE.BufferGeometry(); g.setAttribute('position', B_(new Float32Array(buf.slice(o, o += t.nv * 12)), 3)); g.setAttribute('normal', B_(new Float32Array(buf.slice(o, o += t.nv * 12)), 3)); g.setIndex(B_(new Uint32Array(buf.slice(o, o + t.nf * 12)), 1)); g.setAttribute('gi', B_(gi.slice(k, k += t.nv * 3), 3)); g.computeBoundingSphere(); for (const n of N) { const m = new THREE.Mesh(g, mats[t.name]); m.position.x = n * P; roll.add(m); if (t.name === 'led') leds.push(m); } }
  for (const x of [-4 * P + 4, 5 * P - 4]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), LM([.105, .105, .098])); m.position.set(x, 4, ZC); m.rotation.y = Math.PI / 2; roll.add(m); }
  const pl = new THREE.PlaneGeometry(1, 1), SM = {}; for (const [x, y, z, w, h, art] of meta.schilder) { const mt = SM[art] ??= new THREE.ShaderMaterial({ toneMapped: false, uniforms: { ...licht, t: { value: schild(art, text) } }, vertexShader: 'varying vec2 u;varying vec3 vP;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: `uniform sampler2D t;uniform float uEV,uKon,roh;varying vec2 u;varying vec3 vP;
#include <common>
#include <tonemapping_pars_fragment>
${TON}
void main(){vec3 c=texture2D(t,u).rgb*${art === 'exit' ? '1.1' : '2.6'};float d=length(cameraPosition-vP);c=mix(c,vec3(.105,.105,.098),(1.-exp(-pow(d*.0085,1.5)))*.7);gl_FragColor=roh>.5?vec4(c,1.):sRGBTransferOETF(vec4(ton(c),1.));}` });
    for (const n of N) for (const sg of art === 'exit' ? [0] : [-1, 1]) { const m = new THREE.Mesh(pl, mt); m.scale.set(w * 2, h * 2, 1); m.position.set(x + n * P + sg * .135, y, z); m.rotation.y = sg ? sg * Math.PI / 2 : (z > ZC ? Math.PI : 0); roll.add(m); } }
  // Wuerfelbild des Tunnels ohne Lichtbaender, linear
  const W = new THREE.WebGLCubeRenderTarget(512, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), lc = new THREE.WebGLCubeRenderTarget(4); licht.raum.value = lc.texture; licht.roh.value = 1; leds.forEach(m => m.visible = false); const cc = new THREE.CubeCamera(.2, 200, W); cc.position.set(0, 1.6, -1); s.add(cc); const uL = licht.uL.value; licht.uL.value = 0; cc.update(R, s); licht.uL.value = uL; leds.forEach(m => m.visible = true); licht.raum.value = W.texture;
  const W2 = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType }), c2 = new THREE.CubeCamera(.2, 200, W2); c2.position.set(0, 1.6, 0); s.add(c2); c2.update(R, s); s.environment = new THREE.PMREMGenerator(R).fromCubemap(W2.texture).texture; licht.roh.value = 0;
  const SP = new THREE.WebGLRenderTarget(540, 960, { type: THREE.HalfFloatType, samples: 4 });
  s.userData = { wagen, update(dist) { const x = ((dist % P) + P) % P; roll.position.x = -x; licht.uWeg.value = x; },
    render(cam, spiegeln = true) { if (!spiegeln) return R.render(s, cam); const cl = R.getClearColor(new THREE.Color()), ca = R.getClearAlpha(), bg = s.background, tm = R.toneMapping; roll.visible = false; s.background = null; wagen.scale.y = -1; licht.uSp.value = -1; licht.roh.value = 1; R.toneMapping = THREE.NoToneMapping; R.setClearColor(0, 0); R.setRenderTarget(SP); R.clear(); R.render(s, cam); R.setRenderTarget(null); R.setClearColor(cl, ca); R.toneMapping = tm; licht.roh.value = 0; licht.uSp.value = 1; wagen.scale.y = 1; roll.visible = true; s.background = bg; licht.spiegel.value = SP.texture; R.render(s, cam); } }; return s;
}
