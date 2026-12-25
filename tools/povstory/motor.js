// Zeichentrick-Motor: Farbflaechen mit weichem Schattenrand, Schattenkarte, Umrisslinien aus Tiefe/Normale/Nummer, Weitwinkel.
import * as THREE from 'three';
export const V = (x, y, z) => new THREE.Vector3(x, y, z), hex = c => new THREE.Color().setHex(c, THREE.SRGBColorSpace);
const leer = (() => { const t = new THREE.DataTexture(new Uint8Array([255, 255, 255, 0]), 1, 1); t.needsUpdate = true; return t; })();
export const welt = { uL: { value: V(.35, .8, .5).normalize() }, uSM: { value: null }, uSMat: { value: new THREE.Matrix4() }, uModus: { value: 0 }, uLicht: { value: hex(0xffffff) }, uDunkel: { value: hex(0x8f8bb4) }, uHimmel: { value: hex(0xffffff) }, uNebel: { value: hex(0x223355) }, uNebelD: { value: V(1e3, 2e3, 0) }, uZeit: { value: 0 }, uSchatten: { value: 1 }, uFok: { value: 1029 }, uLampe: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 0, 0)) }, uLampeF: { value: hex(0xffc070) } };
const VS = `precision highp float;
#include <common>
#include <skinning_pars_vertex>
uniform mat4 uSMat;uniform float huelle,uFok;out vec3 vN,vP,vR,vRN;out vec4 vS;out float vD;out vec2 vUv;
#ifdef USE_INSTANCING_COLOR
out vec3 vIC;
#endif
void main(){vUv=uv;
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
vec4 w=vec4(transformed,1.);vec3 n=objectNormal;
#ifdef USE_INSTANCING
w=instanceMatrix*w;n=mat3(instanceMatrix)*n;
#endif
#ifdef USE_INSTANCING_COLOR
vIC=instanceColor;
#endif
w=modelMatrix*w;if(huelle>0.){float d=-(viewMatrix*w).z;w.xyz+=normalize(mat3(modelMatrix)*n)*huelle*clamp(5.6/(.50+d*.55),1.7,6.4)*uFok/1029.*max(d,.05)/uFok;}vP=w.xyz;vN=normalize(mat3(modelMatrix)*n);vR=position;vRN=normal;vS=uSMat*vec4(w.xyz+normalize(vN)*.014,1.);vec4 m=viewMatrix*w;vD=-m.z;gl_Position=projectionMatrix*m;}`;
const FS = `precision highp float;precision highp sampler2D;
layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;
in vec3 vN,vP,vR,vRN;in vec4 vS;in float vD;in vec2 vUv;
#ifdef USE_INSTANCING_COLOR
in vec3 vIC;
#endif
uniform vec3 farbe,farbe2,uL,uLicht,uDunkel,uNebel,uNebelD,uLampeF;uniform vec4 uLampe[4];uniform float id,muster,mass,leucht,glanz,durch,uSchatten,uZeit;uniform int uModus;uniform sampler2D uSM,uDec,uDecR,map;uniform vec4 decBox;uniform float hatMap,tinte;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float strich(vec2 p){return smoothstep(.62,.70,ns(p*vec2(1.,9.))*.7+ns(p*vec2(3.,30.))*.3);}
void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;if(tinte>.5){if(uModus==2)discard;oC=vec4(.035,.028,.05,1.);oG=vec4(0.,0.,vD,id);return;}if(uModus==2){oC=vec4(gl_FragCoord.z,0.,0.,1.);oG=vec4(0.);return;}
 vec3 c=farbe;
#ifdef USE_INSTANCING_COLOR
 c*=vIC;
#endif
 vec3 an=abs(vRN);vec2 p=an.y>.6?vR.xz:(an.x>.6?vR.zy:vR.xy);p*=mass;
 if(hatMap>.5){vec4 t=texture(map,vUv);if(t.a<.02)discard;c=mix(c,t.rgb,t.a);}
 if(muster>.5&&muster<1.5){float r=abs(fract(p.x*70.+.25*sin(p.y*380.))-.5);c*=.93+.10*smoothstep(.10,.34,r);c*=.965+.05*ns(p*9.);} // Strick
 else if(muster<2.5&&muster>1.5){float a=ns(vec2(p.x*1.4,p.y*16.));float b=strich(p*vec2(1.2,3.));c=mix(c,farbe2,.35*a+.30*b);} // Holz
 else if(muster<3.5&&muster>2.5){c*=.94+.07*ns(p*26.)+.04*ns(p*90.);} // Stoff
 else if(muster<4.5&&muster>3.5){vec2 q=p;q.x+=.5*mod(floor(q.y),2.);vec2 f=abs(fract(q)-.5);float l=smoothstep(.465,.485,max(f.x,f.y));c*=.93+.11*h2(floor(q)+3.);c=mix(c,farbe2,l*.9);} // Platten
 else if(muster<5.5&&muster>4.5){float s=ns(p*2.2)*.6+ns(p*7.)*.4;c=mix(c,farbe2,smoothstep(.46,.54,s)*.55);} // Schnee/Fleck
 else if(muster<6.5&&muster>5.5){float f=abs(fract(p.x)-.5);c=mix(c,farbe2,smoothstep(.44,.475,f)*.85);} // Bretter senkrecht
 else if(muster<7.5&&muster>6.5){float w=atan(vR.x-farbe2.r*0.,vR.z+.03)*14.+ns(vR.xy*vec2(26.,9.))*1.6;float t=abs(fract(w)-.5);c*=.86+.18*smoothstep(.02,.20,t);c*=1.+.22*smoothstep(.75,.95,ns(vec2(w*1.7,vR.y*5.+2.)))*step(.0,vN.y+.3);} // Haar
 vec2 dq=(vR.xy-decBox.xy)/decBox.zw;if(decBox.z>0.&&dq.x>0.&&dq.x<1.&&dq.y>0.&&dq.y<1.){vec4 t=vRN.z>0.?texture(uDec,dq):texture(uDecR,dq);float k=smoothstep(.02,.22,abs(vRN.z));c=mix(c,t.rgb,t.a*k);}
 float nl=dot(N,uL),sh=1.;vec3 s=vS.xyz/vS.w*.5+.5;
 if(uSchatten>.5&&s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.&&s.z<1.){float a=0.;vec2 e=vec2(1./2048.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)a+=step(s.z-.0022,texture(uSM,s.xy+vec2(i,j)*e*1.1).r);sh=a/9.;}
 float lit=smoothstep(-.04,.10,nl)*smoothstep(.25,.75,sh);float weich=clamp(nl*.5+.5,0.,1.);
 vec3 L=mix(uDunkel,uLicht,lit*.86+.14*weich)*(.90+.10*N.y);
 for(int i=0;i<4;i++)if(uLampe[i].w>0.){vec3 d=uLampe[i].xyz-vP;float r=length(d);float f=smoothstep(0.,.25,dot(N,d/r))*uLampe[i].w/(1.+r*r*.9);L+=uLampeF*(smoothstep(.10,.16,f)*.30+f*.55);}
 vec3 E=normalize(cameraPosition-vP),Hh=normalize(E+uL);float sp=glanz>0.?smoothstep(.965,.985,dot(N,Hh))*glanz*lit+glanz*.35*smoothstep(.55,.8,1.-abs(dot(N,E))):0.;
 c=c*mix(L,vec3(1.),leucht)+sp*vec3(1.,.97,.92);c+=farbe*max(leucht-1.,0.);
 float nb=smoothstep(uNebelD.x,uNebelD.y,length(vP-cameraPosition))*uNebelD.z;c=mix(c,uNebel,nb);
 oC=vec4(c,durch);vec3 vn=normalize(mat3(viewMatrix)*N);oG=vec4(vn.xy,vD,id);}`;
let lauf = 1; export const nr = () => (lauf = lauf % 240 + 1);
export function toon(farbe, o = {}) {
  const u = { farbe: { value: hex(farbe) }, farbe2: { value: hex(o.farbe2 ?? 0x000000) }, id: { value: o.id ?? nr() }, muster: { value: o.muster ?? 0 }, mass: { value: o.mass ?? 1 }, leucht: { value: o.leucht ?? 0 }, glanz: { value: o.glanz ?? 0 }, durch: { value: o.durch ?? 1 }, map: { value: o.map ?? leer }, hatMap: { value: o.map ? 1 : 0 }, huelle: { value: o.huelle ?? 0 }, tinte: { value: o.huelle ? 1 : 0 }, uDec: { value: o.dec ?? leer }, uDecR: { value: o.decR ?? leer }, decBox: { value: new THREE.Vector4(...(o.box ?? [0, 0, 0, 0])) }, ...welt };
  const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS, fragmentShader: FS, uniforms: u, side: o.side ?? THREE.DoubleSide, transparent: (o.durch ?? 1) < 1 }); m.toneMapped = false; if (m.transparent) m.depthWrite = false; return m;
}
export const bildTex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); f(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; return t; };
// ---------- Bildaufbau ----------
const QV = `out vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export class Bild {
  constructor(R, W = 1080, H = 1920, halb = 50, ss = 1.) {
    Object.assign(this, { R, W, H }); this.S = new THREE.WebGLRenderTarget(2048, 2048, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, count: 2 }); welt.uSM.value = this.S.textures[0]; this.sk = new THREE.OrthographicCamera(-3, 3, 3, -3, .1, 30); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.qs = new THREE.Scene().add(this.q); this.qk = new THREE.Camera(); this.ss = ss; this.weite(halb);
    this.linie = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: QV, uniforms: { tC: { value: null }, tG: { value: null }, px: { value: new THREE.Vector2() }, dick: { value: 1 }, fokal: { value: 1 }, uAO: { value: 1 } }, fragmentShader: `precision highp float;in vec2 vUv;out vec4 o;uniform sampler2D tC,tG;uniform vec2 px;uniform float dick,fokal,uAO;
vec4 g(vec2 d){return texture(tG,vUv+d*px);}float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec4 m=g(vec2(0.));vec3 c=texture(tC,vUv).rgb;float dm=m.z;vec4 a0=g(vec2(3.,0.)),a1=g(vec2(-3.,0.)),a2=g(vec2(0.,3.)),a3=g(vec2(0.,-3.));float dn=min(dm,min(min(a0.z,a1.z),min(a2.z,a3.z)));
 float fig=0.,nah=dm,nid=m.w;float w=dick*clamp(2.9/(.42+dn*.55),.75,4.6);float e=0.;vec2 D[4];D[0]=vec2(1.,0.);D[1]=vec2(0.,1.);D[2]=vec2(.707,.707);D[3]=vec2(.707,-.707);
 for(int i=0;i<4;i++){vec4 a=g(D[i]*w),b=g(-D[i]*w);if(a.z<nah){nah=a.z;nid=a.w;}if(b.z<nah){nah=b.z;nid=b.w;}float idk=max(abs(a.w-m.w),abs(b.w-m.w))>.5?1.:0.;float dd=abs(a.z+b.z-2.*dm)/min(dm,min(a.z,b.z));float na=max(distance(a.xy,m.xy),distance(b.xy,m.xy));
  e=max(e,idk*smoothstep(.0,.004,max(abs(a.z-dm),abs(b.z-dm))/dm+.004));e=max(e,smoothstep(.03,.06,dd));e=max(e,smoothstep(.62,.95,na)*step(dm,14.));}
 fig=step(nid,-.5);e*=1.-fig;float fern=mix(1.,.55,smoothstep(5.,22.,dn));
 float ao=0.,r=fokal*.13/dm,an=h1(gl_FragCoord.xy)*6.28;for(int i=0;i<14;i++){float t=(float(i)+.5)/14.,q=an+float(i)*2.4;vec4 s=g(vec2(cos(q),sin(q))*r*sqrt(t));float z=dm-s.z;ao+=smoothstep(.012,.05,z)*(1.-smoothstep(.16,.42,z));}ao/=14.;
 c*=mix(vec3(1.),vec3(.52,.47,.58),clamp(ao*1.25*uAO,0.,1.));c=mix(c,vec3(.035,.028,.05),e*fern);o=vec4(c,1.);}` });
    this.linse = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: QV, uniforms: { t: { value: null }, uM: { value: new THREE.Vector4() }, uAus: { value: new THREE.Vector2(W, H) }, uVig: { value: .22 }, uBlende: { value: 1 }, uTon: { value: V(1, 1, 1) } }, fragmentShader: `precision highp float;in vec2 vUv;out vec4 o;uniform sampler2D t;uniform vec4 uM;uniform vec2 uAus;uniform float uVig,uBlende;uniform vec3 uTon;
vec3 s(vec2 u){vec2 q=(u*2.-1.)*vec2(uAus.x/uAus.y,1.)*uM.x;float r=length(q)+1e-6;float th=2.*atan(r*.5);vec2 z=q/r*tan(th);return texture(t,z/uM.yz*.5+.5).rgb;}
void main(){vec2 p=1./uAus;vec3 c=vec3(0.);for(int i=0;i<3;i++)for(int j=0;j<3;j++)c+=s(vUv+(vec2(i,j)-1.)*.333*p);c/=9.;float d=length((vUv-.5)*vec2(.8,1.));c*=1.-uVig*smoothstep(.28,.72,d);c*=uTon*uBlende;c=clamp(c,0.,1.);o=vec4(mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)),1.);}` });
    this.aus = new THREE.WebGLRenderTarget(W, H, { type: THREE.UnsignedByteType });
  }
  weite(halb) { if (this.halb === halb) return; this.halb = halb; const k = 2 * Math.tan(halb * Math.PI / 360), as = this.W / this.H, rc = Math.hypot(as, 1), t = Math.tan(2 * Math.atan(rc * k / 2)), ty = t / rc * 1.01, tx = t * as / rc * 1.01, dichte = this.H / 2 / k * this.ss; this.M = new THREE.Vector4(k, tx, ty, 0); this.fokal = welt.uFok.value = dichte; const h = Math.round(2 * ty * dichte), w = Math.round(2 * tx * dichte); this.T?.dispose(); this.L?.dispose(); this.T = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, count: 2, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.L = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); }
  schatten(szene, ziel, gr = 4) { const k = this.sk; k.left = k.bottom = -gr; k.right = k.top = gr; k.position.copy(ziel).addScaledVector(welt.uL.value, 12); k.up.set(0, 1, 0); if (Math.abs(welt.uL.value.y) > .97) k.up.set(0, 0, 1); k.lookAt(ziel); k.updateProjectionMatrix(); k.updateMatrixWorld(); welt.uSMat.value.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse); const aus = []; szene.traverse(o => { if (o.visible && o.userData.ohneSchatten) { o.visible = false; aus.push(o); } }); welt.uModus.value = 2; this.R.setClearColor(0xffffff, 1); this.R.setRenderTarget(this.S); this.R.clear(); const bg = szene.background; szene.background = null; this.R.render(szene, k); szene.background = bg; welt.uModus.value = 0; aus.forEach(o => { o.visible = true; }); }
  zeichne(szene, kam, ziel, gr, hg = 0x0a1024) { const R = this.R; this.schatten(szene, ziel, gr); const { y: tx, z: ty } = this.M, n = .03, f = 200; kam.projectionMatrix.makePerspective(-tx * n, tx * n, ty * n, -ty * n, n, f); kam.projectionMatrixInverse.copy(kam.projectionMatrix).invert(); kam.updateMatrixWorld(); R.setRenderTarget(this.T); R.setClearColor(hex(hg), 1); R.clear(); R.render(szene, kam);
    const u = this.linie.uniforms; u.tC.value = this.T.textures[0]; u.tG.value = this.T.textures[1]; u.px.value.set(1 / this.T.width, 1 / this.T.height); u.fokal.value = this.fokal; u.dick.value = this.fokal / 1029 * (this.dick ?? 1); this.q.material = this.linie; R.setRenderTarget(this.L); R.render(this.qs, this.qk); const v = this.linse.uniforms; v.t.value = this.L.texture; v.uM.value.copy(this.M); this.q.material = this.linse; R.setRenderTarget(null); R.render(this.qs, this.qk); }
}
