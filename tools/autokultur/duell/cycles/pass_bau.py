"""Baut den verschneiten Bergpass (Duell 3): Strasse mit Schneewaellen, Felswand, Hang, Talseite als Hoehenfeld (Kachel P = 160 m, in x periodisch), Standorte der Fichten und den Fernring aus Bergen.
pass_bau.py  ->  /tmp/cyc/licht/pass.json/.bin, pass_h.f32 (Hoehen), pass_fern.f32 (Ort, Normale, Sonne). Achsen wie three.js: x Strecke, y oben, z quer (z < 0 Berg, z > 0 Tal). Licht backt danach pass_backen.py."""
import numpy as np, json, os, time; from scipy import ndimage as N
P, H, Z0, Z1 = 160, .25, -56, 44; AUS = '/tmp/cyc/licht/'; os.makedirs(AUS, exist_ok=True); rng = np.random.default_rng(77); t0 = time.time()
nx = int(P/H); xs = np.arange(nx)*H; zb = np.arange(Z0, Z1+H/2, H); X, Z = np.meshgrid(xs, zb, indexing='ij')
def rausch(form, s, wrap=(1, 0)): a = N.gaussian_filter(rng.standard_normal(form), np.array(s)/H, mode=['wrap' if w else 'reflect' for w in wrap][:len(form)]); return a/a.std()
f2 = lambda s, sz=None: rausch(X.shape, (s, sz or s)); f1 = lambda s: rausch((nx,), (s,), (1,))[:, None]
S = lambda a, b, x: (lambda q: q*q*(3-2*q))(np.clip((x-a)/(b-a), 0, 1))
# Fahrbahn und geraeumte Schneewaelle
h = -.012*np.abs(np.clip(Z, -3.9, 3.9)); kante = 3.95+.22*f1(3)+.10*f1(.8); klump = .5+.5*np.tanh(f2(.45)); berg, tal = Z < 0, Z >= 0; a = np.abs(Z)
wall_b = S(0, .55, a-kante)*(.62+.16*f1(4)+.10*f2(.5)+.10*klump)*(1-.45*S(1.2, 2.4, a-kante)); wall_t = S(0, .45, a-kante+.10)*(.30+.08*f1(5)+.05*f2(.4))
h += np.where(berg, wall_b, wall_t)
# Bergseite: Boeschung, Felswand in Stufen, Hang
fuss = 6.9+.9*f1(9)+.35*f1(2.5); hoch = np.clip(5.2+2.6*f1(11)+.8*f1(3.5), .9, 11); d = a-fuss; w = np.clip(d/(1.3+.34*hoch), 0, 1); warp = .10*f2(1.4)+.05*f2(.5); q = np.clip(w+warp*(w > 0)*(w < 1), 0, 1)
stufen = 3+hoch*.35; g = q*stufen; tr = (np.floor(g)+S(.18, .72, g % 1))/stufen; fels = hoch*np.where(q > 0, tr*.72+q*.28, 0); hang = np.maximum(0, d-1.3-.34*hoch); hang = .50*hang+.0015*hang**2
rippen = np.abs(f2(.9, 1.6)); h += np.where(berg, fels+hang+.35*S(-2, 1, d)*(1+.4*f2(1.2))*(d < 3)+S(.05, .4, w)*S(1.0, .75, w)*(.28*rippen-.3)+S(2, 9, hang*2)*(.55*f2(4)+.10*f2(1)), 0)
# Talseite: Rand mit Leitplanke, dann steil hinab
u = np.maximum(0, a-5.7-.4*f1(6)); h += np.where(tal, -.68*u+.55*S(0, .8, u)*0+S(1, 6, u)*(.7*f2(4)+.15*f2(1.1)), 0); h += np.where(tal & (a > 4.6), .04*f2(.6), 0)
h = np.where(Z < -6, N.gaussian_filter(h, 1.0, mode=['wrap', 'nearest']), h).astype(np.float32); h.tofile(AUS+'pass_h.f32')
hh = np.concatenate([h, h[:1]]); X2 = np.r_[xs, P]; gx, gz = np.gradient(np.concatenate([h[-1:], h, h[:2]]), H); gx, gz = gx[1:-1], gz[1:-1]; no = np.stack([-gx, np.ones_like(gx), -gz], 2); no /= np.linalg.norm(no, axis=2, keepdims=True)
teile = []
for c in range(4):
    i0, i1 = c*nx//4, (c+1)*nx//4+1; A, B = np.meshgrid(X2[i0:i1], zb, indexing='ij'); v = np.stack([A, hh[i0:i1], B], 2).reshape(-1, 3); i = np.arange(A.size).reshape(A.shape); p, q_, r_, s_ = i[:-1, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, 1:].ravel(), i[1:, :-1].ravel()
    teile.append((f'boden_{c}', v.astype(np.float32), no[i0:i1].reshape(-1, 3).astype(np.float32), np.concatenate([np.stack([p, q_, r_], 1), np.stack([p, r_, s_], 1)]).astype(np.uint32)))
# Fichten: Bergseite oberhalb der Wand, Talseite unterhalb der Strasse
hoehe = lambda x, z: float(h[int(x/H) % nx, int(np.clip((z-Z0)/H, 0, len(zb)-1))]); B = []
for _ in range(9000):
    x, z = rng.uniform(0, P), rng.uniform(-54, 42); g_ = float(fuss[int(x/H) % nx, 0]+1.3+.34*hoch[int(x/H) % nx, 0]); dicht = np.sin(x*2*np.pi/P*3+1)*.5+np.sin(z*.35+x*2*np.pi/P*5)*.5
    if z < 0 and -z < g_+1.2 or 0 <= z < 9.5: continue
    gr = rng.uniform(4.5, 8.5) if -z < g_+6 and z < 0 else rng.uniform(6, 13.5)
    if z > 0 and hoehe(x, z)+gr > 5.5+rng.random()*3: continue   # Talblick und Sonne frei halten
    if rng.random() > .42+.5*dicht or any(min(abs(x-b[0]), P-abs(x-b[0]))**2+(z-b[1])**2 < (.20*(gr+b[2]))**2 for b in B): continue
    B.append((round(x, 2), round(z, 2), round(gr, 2), round(rng.uniform(0, 6.28), 2), int(rng.integers(0, 4))))
off = 0; meta = []; out = open(AUS+'pass.bin', 'wb')
for n, v, n_, f in teile: b = v.tobytes()+n_.tobytes()+f.tobytes(); meta.append(dict(name=n, nv=len(v), nf=len(f), off=off)); out.write(b); off += len(b)
# ---------- Fernring: Taeler und Gipfel in Polarkoordinaten, Sonne mit Eigenschatten ----------
KR = 1/520.; bieg = lambda x: KR*np.maximum(0, np.minimum(np.abs(x), 330)-14)**2   # gleiche Kruemmung wie BIEG in pass.js
G, D = 1100, 7.; r3 = np.random.default_rng(12)
def feld(s): a = N.gaussian_filter(r3.standard_normal((G, G)).astype(np.float32), s/D, mode='wrap'); return a/a.std()
gx_ = (np.arange(G)-G/2)*D; XX, ZZ = np.meshgrid(gx_, gx_, indexing='ij'); W1, W2 = feld(260), feld(260)
def grat(s): return 1-np.abs(np.tanh(.9*feld(s)))
R0 = .52*grat(330)**1.6+.27*grat(150)**1.4*1.0+.13*grat(70)+.07*grat(34)+.035*grat(17); R0 = (R0-R0.min())/(R0.max()-R0.min())
Zs = ZZ+bieg(XX); dist = np.hypot(XX, ZZ); Sm = lambda a, b, x: (lambda q: q*q*(3-2*q))(np.clip((x-a)/(b-a), 0, 1))
prof = np.interp(Zs, [-3800, -1100, -420, -56, 0, 44, 120, 260, 620, 1000, 1700, 3800], [500, 430, 215, 22, -8, -31, -82, -135, -140, -20, 380, 520]); berg_ = np.interp(Zs, [-3800, -420, -56, 44, 260, 620, 1100, 1800, 3800], [620, 330, 14, 4, 26, 34, 330, 620, 620])
Hf = prof+(R0-.42)*berg_*1.25+Sm(700, 1700, np.abs(XX))*(R0*560-60)*Sm(-900, 100, Zs)
innen = (np.abs(XX) < 345) & (Zs > -58) & (Zs < 46); Hf = np.where(innen, np.minimum(Hf, np.interp(Zs, [-58, -50, 0, 38, 46], [18, 2, -30, -44, -34])), Hf); Hf = np.where(Hf > 330, 330+430*(1-np.exp(-(Hf-330)/430)), Hf); Hf = N.gaussian_filter(Hf, 1.6)
az, el = np.radians(33), np.radians(13); hx, hz, st = np.cos(az), np.sin(az), np.tan(el); so = np.full((G, G), 9., np.float32); I, J = np.meshgrid(np.arange(G), np.arange(G), indexing='ij')
for k in np.arange(3, 260, 2.5): so = np.minimum(so, 9 if 0 else (Hf+k*D*st-N.map_coordinates(Hf, [I+k*hx, J+k*hz], order=1, mode='nearest'))/(k*D)*14+.5)
sonne = np.clip(so, 0, 1); na, nr = 900, 190; w = np.linspace(0, 2*np.pi, na+1); r = np.geomspace(38, 3700, nr); W, RR = np.meshgrid(w, r, indexing='ij'); fx, fz = RR*np.cos(W), RR*np.sin(W); k = [fx/D+G/2, fz/D+G/2]
hol = lambda F_: N.map_coordinates(F_, k, order=1, mode='nearest'); dx, dz = np.gradient(Hf, D); n3 = np.stack([-hol(dx), np.ones_like(fx), -hol(dz)], 2); n3 /= np.linalg.norm(n3, axis=2, keepdims=True)
np.concatenate([np.stack([fx, hol(Hf), fz], 2), n3, hol(sonne)[:, :, None]], 2).astype(np.float32).tofile(AUS+'pass_fern.f32')
json.dump(dict(P=P, H=H, zb=[Z0, len(zb)], nx=nx, teile=meta, baeume=B, fern=[na+1, nr]), open(AUS+'pass.json', 'w')); print('FERTIG', off//10**6, 'MB', len(B), 'Fichten', 'Fern', Hf.min(), Hf.max(), '%.0f s' % (time.time()-t0))
