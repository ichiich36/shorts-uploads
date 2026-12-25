"""Baut den Canyon als echte Geometrie: Felssaeulen mit Fugen, Schichten und runden Kanten (Dichtefeld -> Marching Cubes), dazu der Sandboden als Hoehenfeld. Kachel P = 160 m, in x periodisch.
canyon_bau.py  ->  /tmp/cyc/licht/canyon.json/.bin (je Block v, n, f) und boden_h.f32 (Hoehen). Achsen wie three.js: x Strecke, y oben, z quer. Licht backt danach canyon_backen.py."""
import numpy as np, json, os, time; from scipy import ndimage as N; from scipy.spatial import cKDTree; from skimage import measure
P, H = 160, .25; AUS = '/tmp/cyc/licht/'; os.makedirs(AUS, exist_ok=True); rng = np.random.default_rng(41); FURT = 40
def rausch(form, sig, wrap, r):   # weiches Rauschen, Standardabweichung 1, in den wrap-Achsen periodisch
    a = N.gaussian_filter(r.standard_normal(form), sig, mode=['wrap' if w else 'reflect' for w in wrap]); return a/a.std()
nx = int(P/H); xs = np.arange(nx)*H
teile = []; fuesse = {}
def seite(sg, seed):
    r = np.random.default_rng(seed); z0, z1, hoch = 8, 50, 42; nz, ny = int((z1-z0)/H), int((hoch+2)/H); zs = z0+np.arange(nz)*H; ys = -2+np.arange(ny)*H
    linie = 16.5+2.4*rausch((nx,), 10/H, [1], r)+1.0*rausch((nx,), 3/H, [1], r); linie = 15.4+np.logaddexp(0, (linie-15.4)*1.5)/1.5   # nie naeher, sonst wird der Fuss angeschnitten; Wandfuss: Abstand zur Strecke
    # Saeulen: Voronoi-Zellen, unterschiedlich gross
    p = []; 
    for _ in range(9000):
        q = np.array([r.uniform(0, P), r.uniform(z0, z1)]); m = 1.7+2.6*(np.sin(q[0]*2*np.pi/P*3+seed)*.5+.5)*r.uniform(.6, 1)
        if all((min(abs(q[0]-a[0]), P-abs(q[0]-a[0]))**2+(q[1]-a[1])**2) > max(m, a[2])**2 for a in p): p.append((q[0], q[1], m))
    p = np.array(p); lin = np.interp(p[:, 0], xs, linie, period=P); tief = p[:, 1]-lin
    makro = np.interp(p[:, 0], xs, rausch((nx,), 9/H, [1], r), period=P); hh = np.where(tief < 0, -9, np.clip(11+tief*1.25+makro*6.5+r.uniform(-5, 5, len(p)), 3, 38)); hh = np.where(sg > 0, np.minimum(hh, 3+hh*.52), hh)   # Sonnenseite (hinter der Kamera) niedriger, damit die Piste in der Sonne liegt
    hh[(tief < 3) & (tief >= 0) & (r.random(len(p)) < .35)] *= .45
    alle = np.concatenate([p[:, :2]+[d, 0] for d in (-P, 0, P)]); T = cKDTree(alle); hh3 = np.tile(hh, 3); n = len(p)
    warpx, warpz = rausch((nx, nz), 2.2/H, [1, 0], r)*.35+rausch((nx, nz), .8/H, [1, 0], r)*.08, rausch((nx, nz), 2.2/H, [1, 0], r)*.35
    D = np.empty((nx, ny, nz), np.float32); XX, ZZ = np.meshgrid(xs, zs, indexing='ij'); fug = r.uniform(3.5, 9, (n, 1))*np.arange(1, 9)+r.uniform(-1.5, 1.5, (n, 8))
    schicht = rausch((ny,), 1.6, [0], r)*.10+rausch((ny,), 5, [0], r)*.16; kipp = r.uniform(-.12, .12, (n, 2))
    for j, y in enumerate(ys):
        yy = max(y, 0); fuss = 3.4*np.exp(-yy/2.6)+.9*np.exp(-yy/9); zz = ZZ+fuss+schicht[j]+warpz; xx = XX+warpx
        d, i = T.query(np.stack([xx.ravel(), zz.ravel()], 1), k=4, workers=2); a = i[:, 0] % n; hoehe_ = hh3[i]
        # Abstand zur Zellkante, getrennt fuer Nachbarn, die hier Luft sind (Kante der Wand), und Fugen zwischen zwei Saeulen
        e = (d[:, 1:]**2-d[:, :1]**2)/(2*np.linalg.norm(alle[i[:, 1:]]-alle[i[:, :1]], axis=2)); luft = hoehe_[:, 1:] < y; f = np.where(luft, e, 9).min(1); g = np.where(luft, 9, e).min(1)
        top = hh3[i[:, 0]]+((xx.ravel()-alle[i[:, 0], 0])*kipp[a, 0]+(zz.ravel()-alle[i[:, 0], 1])*kipp[a, 1])-y; q = np.abs(fug[a]-y).min(1)
        aussen = np.minimum(f, top); w = np.minimum(aussen, 2.); w = np.where(aussen < 1.4, np.minimum(w, np.minimum(g*1.5-.10, 9)+np.clip(aussen-.55, 0, 9)*1.6), w); w -= .26*np.exp(-(q/.16)**2)*(aussen < 1.2); D[:, j, :] = np.clip(w, -1.2, 1.2).reshape(nx, nz)
    D = N.gaussian_filter(D, [.95, .8, .95], mode=['wrap', 'nearest', 'nearest']); fein = N.zoom(r.standard_normal((nx//4, ny//4+1, nz//4)).astype(np.float32), 4, order=1, mode='grid-wrap', grid_mode=True)[:, :ny, :]; fein = N.gaussian_filter(fein, [2.2, 1.4, 2.2], mode='wrap'); D += fein/fein.std()*.045
    D = np.concatenate([D[-1:], D, D[:2]]); v, f, no, _ = measure.marching_cubes(D, .0, spacing=(H, H, H), allow_degenerate=False, gradient_direction='ascent'); v[:, 0] -= H; v[:, 1] += ys[0]; v[:, 2] += z0
    m = v[f].mean(1); f = f[(m[:, 0] >= 0) & (m[:, 0] < P) & (m[:, 1] > -1.2) & (m[:, 2] < z1-.5)]; q = v[f]; fn = np.cross(q[:, 1]-q[:, 0], q[:, 2]-q[:, 0]); no = no/np.maximum(np.linalg.norm(no, axis=1, keepdims=True), 1e-9)
    if (fn*no[f[:, 0]]).sum(1).mean() < 0: f = f[:, ::-1]
    if sg < 0: v[:, 2] *= -1; no[:, 2] *= -1; f = f[:, ::-1]
    # in Bloecke von 40 m teilen (Sichtbarkeit)
    cx = (v[f].mean(1)[:, 0]//40).astype(int)
    for c in range(4):
        g = f[cx == c]; u, inv = np.unique(g, return_inverse=True); teile.append((f'fels_{"r" if sg > 0 else "l"}{c}', v[u].astype(np.float32), no[u].astype(np.float32), inv.reshape(-1, 3).astype(np.uint32)))
    vor = np.abs(v[(v[:, 1] > .5) & (v[:, 1] < 2.2)][:, [0, 2]]); fl = np.full(P*2, 26.); np.minimum.at(fl, (vor[:, 0]*2).astype(int) % (P*2), vor[:, 1]); fuesse['r' if sg > 0 else 'l'] = [round(float(q), 2) for q in N.minimum_filter1d(fl, 3, mode='wrap')]
    print('Seite', sg, 'Saeulen', n, 'Dreiecke', len(f), flush=True); return linie
t = time.time(); LR, LL = seite(1, 5), seite(-1, 23)
# Boden: Gitter 0.25 m, |z| < 26
zb = np.arange(-26, 26+H/2, H); XX, ZZ = np.meshgrid(xs, zb, indexing='ij'); d = np.abs(ZZ); S = lambda a, b, x: (lambda q: q*q*(3-2*q))(np.clip((x-a)/(b-a), 0, 1)); f2 = lambda s, r=rng: rausch(XX.shape, s/H, [1, 0], r)
fuss = np.where(ZZ > 0, LR[:, None], LL[:, None]); spur = np.exp(-((np.abs(d-1.7+0*XX)-.83)/.26)**2)
h = f2(5)*.22*S(3.6, 9, d)+f2(1.6)*.05*S(2.6, 5, d)+f2(.55)*.014+S(fuss-7, fuss+1, d)*1.5-spur*.035+np.exp(-((d-3.55)/.5)**2)*.07
xf = np.abs(XX-FURT)+f2(2.2)*.5; h += -.62*(1-S(4.2, 9.5, xf+np.maximum(0, d-8)*.7))
np.concatenate([h.astype(np.float32).ravel()]).tofile(AUS+'boden_h.f32'); hh = np.concatenate([h, h[:1]]); X2 = np.concatenate([xs, [P]]); gx, gz = np.gradient(np.concatenate([h[-1:], h, h[:2]]), H); gx, gz = gx[1:-1], gz[1:-1]; no = np.stack([-gx, np.ones_like(gx), -gz], 2); no /= np.linalg.norm(no, axis=2, keepdims=True)
for c in range(4):
    a, b = int(c*40/H), int((c+1)*40/H)+1; A, B = np.meshgrid(X2[a:b], zb, indexing='ij'); v = np.stack([A, hh[a:b], B], 2).reshape(-1, 3); i = np.arange(A.size).reshape(A.shape); p, q, r_, s_ = i[:-1, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, 1:].ravel(), i[1:, :-1].ravel()
    teile.append((f'boden_{c}', v.astype(np.float32), no[a:b].reshape(-1, 3).astype(np.float32), np.concatenate([np.stack([p, q, r_], 1), np.stack([p, r_, s_], 1)]).astype(np.uint32)))
off = 0; meta = []; out = open(AUS+'canyon.bin', 'wb')
for n, v, no, f in teile: b = v.tobytes()+no.tobytes()+f.tobytes(); meta.append(dict(name=n, nv=len(v), nf=len(f), off=off)); out.write(b); off += len(b)
json.dump(dict(P=P, H=H, zb=[-26, len(zb)], nx=nx, fuss=fuesse, teile=meta), open(AUS+'canyon.json', 'w')); print('FERTIG', off//10**6, 'MB', '%.0f s' % (time.time()-t))
