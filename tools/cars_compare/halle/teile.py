"""Bausatz fuer die Hallen: Grundformen mit Fasen, Werkstattausstattung, geparkte Autos. Meter; x vorne, y oben, z rechts."""
import numpy as np, math, os
from contextlib import contextmanager
PI = math.pi
def _basis(d):
    d = np.asarray(d, float); d = d / np.linalg.norm(d); a = np.array([0, 1, 0]) if abs(d[1]) < .9 else np.array([1., 0, 0]); u = np.cross(a, d); u /= np.linalg.norm(u); return u, np.cross(d, u), d
class Bau:
    def __init__(s): s.teile, s.waende, s.lichter, s.gruppen, s.M, s.extra = [], [], [], {}, {}, {}; s.A = np.eye(4); s.g = 'huelle'; s.himmel = (0xdfe9f5, .3); s.rng = np.random.default_rng(5); s._auto = {}
    def r(s, a=0, b=1): return a + (b - a) * s.rng.random()
    # ---------- Rahmen ----------
    @contextmanager
    def an(s, x=0, y=0, z=0, ry=0, rz=0, rx=0, k=1, g=None):
        alt, ag = s.A, s.g; c, q = math.cos(ry), math.sin(ry); R = np.array([[c, 0, q], [0, 1, 0], [-q, 0, c]])
        if rz: c, q = math.cos(rz), math.sin(rz); R = R @ np.array([[c, -q, 0], [q, c, 0], [0, 0, 1]])
        if rx: c, q = math.cos(rx), math.sin(rx); R = R @ np.array([[1, 0, 0], [0, c, -q], [0, q, c]])
        T = np.eye(4); T[:3, :3] = R * k; T[:3, 3] = x, y, z; s.A = alt @ T
        if g: s.g = g; s.gruppen.setdefault(g, [float(v) for v in s.A[:3, 3]])
        try: yield s
        finally: s.A, s.g = alt, ag
    def netz(s, P, N, U, F, m, ton=1.):
        A = s.A; P = P @ A[:3, :3].T + A[:3, 3]; N = N @ A[:3, :3].T; N = N / np.maximum(1e-9, np.linalg.norm(N, axis=1))[:, None]
        if m not in s.M: raise KeyError(m)
        s.teile.append(dict(P=P, N=N, U=U, F=F.astype(np.int64), mat=m, g=s.g, ton=ton))
    # ---------- Grundformen ----------
    def box(s, x, y, z, w, h, d, m, f=None, ton=None, fein=.45):
        """Quader mit gerundet wirkender Fase f; grosse Flaechen werden fuer das Licht je Eckpunkt unterteilt"""
        S = np.array([w, h, d]) / 2; f = min(f if f is not None else .008, .45 * S.min() * 2 * .5 + 1e-9); P, N, U, F = [], [], [], []; o = 0; tl = s.M[m].get('kachel', 1); la = int(np.argmax([w, h, d])); off = s.rng.random(2) * 7
        rand = {}
        for ax in range(3):
            i, j = [(2, 1), (0, 2), (0, 1)][ax]
            for e in (-1, 1):
                a = np.linspace(-1, 1, max(2, int(math.ceil(2 * S[i] / fein)) + 1)) * (S[i] - f); b = np.linspace(-1, 1, max(2, int(math.ceil(2 * S[j] / fein)) + 1)) * (S[j] - f); na, nb = len(a), len(b); g = np.zeros((nb, na, 3)); g[:, :, i] = a[None]; g[:, :, j] = b[:, None]; g[:, :, ax] = e * S[ax]; n = np.zeros((nb * na, 3)); n[:, ax] = e
                uv = np.stack([g[:, :, i], g[:, :, j]], -1).reshape(-1, 2); uv = (uv[:, ::-1] if j == la else uv) / tl + off; k = np.arange(nb * na).reshape(nb, na) + o; q = np.stack([k[:-1, :-1], k[:-1, 1:], k[1:, 1:], k[1:, :-1]], -1).reshape(-1, 4); t = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]])
                v = np.zeros(3); v[i] = 1; w_ = np.zeros(3); w_[j] = 1; 
                if np.cross(v, w_)[ax] * e < 0: t = t[:, ::-1]
                P.append(g.reshape(-1, 3)); N.append(n); U.append(uv); F.append(t); o += nb * na
                for si, sj, c in ((-1, -1, k[0, 0]), (1, -1, k[0, -1]), (-1, 1, k[-1, 0]), (1, 1, k[-1, -1])): v = [0, 0, 0]; v[ax] = e; v[i] = si; v[j] = sj; rand[(ax, *v)] = c
        Q = np.concatenate(P); t = []
        def tri(a, b, c):
            n = np.cross(Q[b] - Q[a], Q[c] - Q[a]); t.append((a, b, c) if n @ (Q[a] + Q[b] + Q[c]) > 0 else (a, c, b))
        for ax in range(3):                                   # Kanten laengs ax
            i, j = [q for q in range(3) if q != ax]
            for ei in (-1, 1):
                for ej in (-1, 1):
                    v = [0, 0, 0]; v[i] = ei; v[j] = ej; a, b = list(v), list(v); a[ax] = -1; b[ax] = 1; p = [rand[(i, *a)], rand[(i, *b)], rand[(j, *b)], rand[(j, *a)]]; tri(p[0], p[1], p[2]); tri(p[0], p[2], p[3])
        for a in (-1, 1):
            for b in (-1, 1):
                for c in (-1, 1): tri(rand[(0, a, b, c)], rand[(1, a, b, c)], rand[(2, a, b, c)])
        F.append(np.array(t)); s.netz(Q + [x, y, z], np.concatenate(N), np.concatenate(U), np.concatenate(F), m, s.r(.88, 1.08) if ton is None else ton)
    def dreh(s, prof, m, x=0, y=0, z=0, achse=(0, 1, 0), n=28, ton=1., glatt=True):
        """Rotationskoerper: prof = [(radius, laengs), ...]; Knicke ueber 40 Grad bleiben scharf"""
        pr = np.asarray(prof, float); d = np.diff(pr, axis=0); no = np.stack([d[:, 1], -d[:, 0]], 1); no /= np.maximum(1e-9, np.linalg.norm(no, axis=1))[:, None]; R, Nn, idx = [], [], []; o = 0
        for i in range(len(d)):
            a = no[i] + (no[i - 1] if i and no[i] @ no[i - 1] > .76 and glatt else 0); b = no[i] + (no[i + 1] if i + 1 < len(d) and no[i] @ no[i + 1] > .76 and glatt else 0); R += [pr[i], pr[i + 1]]; Nn += [a, b]
        R, Nn = np.array(R), np.array(Nn); u, v, w = _basis(achse); th = np.linspace(0, 2 * PI, n + 1); c, q = np.cos(th), np.sin(th); ring = c[:, None] * u + q[:, None] * v
        P = R[:, None, 0, None] * ring[None] + R[:, None, 1, None] * w; N = Nn[:, None, 0, None] * ring[None] + Nn[:, None, 1, None] * w; tl = s.M[m].get('kachel', 1); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(R, axis=0), axis=1))]); rm = max(.02, R[:, 0].max()); U = np.stack(np.broadcast_arrays(th[None] * rm / tl, (L / tl)[:, None]), -1)
        k = np.arange(len(R) * (n + 1)).reshape(len(R), n + 1)[:, :]; q0 = k[::2]; q1 = k[1::2]; a, b, c_, d_ = q0[:, :-1], q0[:, 1:], q1[:, 1:], q1[:, :-1]; F = np.concatenate([np.stack([a, b, c_], -1).reshape(-1, 3), np.stack([a, c_, d_], -1).reshape(-1, 3)])
        P = P.reshape(-1, 3) + [x, y, z]; N = N.reshape(-1, 3); fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); ok = np.linalg.norm(fn, axis=1) > 1e-12; F = F[ok]; fn = fn[ok]; um = (fn * N[F[:, 0]]).sum(1) < 0; F[um] = F[um][:, ::-1]; s.netz(P, N, U.reshape(-1, 2), F, m, ton)
    def zyl(s, x, y, z, r, h, m, achse=(0, 1, 0), n=24, f=None, r2=None, ton=1.):
        f = min(f if f is not None else .006, r * .4, h * .4); r2 = r if r2 is None else r2; s.dreh([(0, -h / 2), (r - f, -h / 2), (r, -h / 2 + f), (r2, h / 2 - f), (max(r2 - f, 0), h / 2), (0, h / 2)], m, x, y, z, achse, n, ton)
    def rohr(s, pts, r, m, n=10, ton=1., rund=0):
        """Rohr oder Kabel durch Punkte; rund > 0 glaettet als Kurve"""
        p = np.asarray(pts, float)
        if rund:
            q = np.concatenate([[2 * p[0] - p[1]], p, [2 * p[-1] - p[-2]]]); L = []
            for i in range(1, len(q) - 2):
                for u in np.linspace(0, 1, rund, endpoint=False): a, b, c, d = q[i - 1:i + 3]; L.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
            p = np.array(L + [p[-1]])
        T = np.gradient(p, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; u, v, _ = _basis(T[0]); P, N = [], []; th = np.linspace(0, 2 * PI, n + 1)
        for i in range(len(p)): u = u - T[i] * (u @ T[i]); u /= np.linalg.norm(u); v = np.cross(T[i], u); c = np.cos(th)[:, None] * u + np.sin(th)[:, None] * v; P.append(p[i] + r * c); N.append(c)
        L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); k = np.arange(len(p) * (n + 1)).reshape(len(p), n + 1); a, b, c, d = k[:-1, :-1], k[:-1, 1:], k[1:, 1:], k[1:, :-1]; F = np.concatenate([np.stack([a, b, c], -1).reshape(-1, 3), np.stack([a, c, d], -1).reshape(-1, 3)]); o = len(p) * (n + 1); F = [F]
        for e, i in ((-1, 0), (1, len(p) - 1)): P.append(np.concatenate([[p[i]], P[i]])); N.append(np.broadcast_to(T[i] * e, (n + 2, 3))); q = np.arange(n); f = np.stack([np.full(n, o), o + 1 + q, o + 2 + q], -1); F.append(f if e > 0 else f[:, ::-1]); o += n + 2
        P, N = np.concatenate(P), np.concatenate(N); tl = s.M[m].get('kachel', 1); U = np.zeros((len(P), 2)); U[:len(p) * (n + 1), 0] = np.repeat(L, n + 1) / tl; U[:len(p) * (n + 1), 1] = np.tile(th * r, len(p)) / tl; s.netz(P, N, U, np.concatenate(F), m, ton)
    def stab(s, a, b, r, m, n=10, ton=1.):
        a, b = np.asarray(a, float), np.asarray(b, float); k = int(np.clip(np.linalg.norm(b - a) / .35, 1, 60)) + 1; u = np.linspace(0, 1, k + 1) if k > 2 else np.linspace(0, 1, 2); s.rohr(a + (b - a) * u[:, None], r, m, n, ton)     # Zwischenringe fuer das Licht je Eckpunkt
    def platte(s, pts, d, m, ton=None):
        """Flaches Teil: Vieleck (x, y) in der xy-Ebene, Dicke d in z (sternfoermig um den Schwerpunkt)"""
        p = np.asarray(pts, float); n = len(p); c = p.mean(0); tl = s.M[m].get('kachel', 1); fl = np.sum(p[:, 0] * np.roll(p[:, 1], -1) - np.roll(p[:, 0], -1) * p[:, 1]); p = p if fl > 0 else p[::-1]; P, N, U, F = [], [], [], []; o = 0
        for e in (1, -1): q = np.concatenate([[c], p]); P.append(np.column_stack([q, np.full(n + 1, e * d / 2)])); N.append(np.tile([0, 0, e], (n + 1, 1))); U.append(q / tl); i = np.arange(n); f = np.stack([np.full(n, o), o + 1 + i, o + 1 + (i + 1) % n], -1); F.append(f if e > 0 else f[:, ::-1]); o += n + 1
        for i in range(n):
            a, b = p[i], p[(i + 1) % n]; t = b - a; no = np.array([t[1], -t[0], 0]) / max(1e-9, np.hypot(*t)); P.append([[*a, -d / 2], [*b, -d / 2], [*b, d / 2], [*a, d / 2]]); N.append(np.tile(no, (4, 1))); U.append(np.array([[0, 0], [np.hypot(*t), 0], [np.hypot(*t), d], [0, d]]) / tl); F.append(np.array([[0, 1, 2], [0, 2, 3]]) + o); o += 4
        s.netz(np.concatenate(P), np.concatenate(N).astype(float), np.concatenate(U), np.concatenate(F), m, s.r(.9, 1.06) if ton is None else ton)
    def bild(s, n, x, y, z, w, h, ry=0, rahmen=None):
        """Flaeche mit Bild (Schild, Plakat): schaut nach +z, gezeichnet in halle.js als 'bild:<n>'"""
        k = 'bild:' + n; s.M.setdefault(k, dict(farbe=0xb0a898, bild=n, rau=.6)); 
        with s.an(x, y, z, ry):
            if rahmen: s.box(0, 0, -.012, w + .05, h + .05, .02, rahmen)
            u = np.linspace(0, 1, 4); U = np.array([[a, b] for b in u for a in u]); P = np.column_stack([(U - .5) * [w, h], np.full(16, .004)]); q = np.arange(16).reshape(4, 4); F = np.concatenate([np.stack([q[:-1, :-1], q[:-1, 1:], q[1:, 1:]], -1).reshape(-1, 3), np.stack([q[:-1, :-1], q[1:, 1:], q[1:, :-1]], -1).reshape(-1, 3)]); s.netz(P, np.tile([0., 0, 1], (16, 1)), U, F, k)
    # ---------- Huelle ----------
    def wand(s, p, u, v, w, h, m, loecher=(), fein=1., kachel=None):
        """Wandflaeche ab Ecke p, Richtungen u und v (Vorderseite u x v); loecher = [(a, b, breite, hoehe)] in Metern"""
        u, v = np.asarray(u, float), np.asarray(v, float); ca = sorted({0, w, *[q for l in loecher for q in (l[0], l[0] + l[2])]}); cb = sorted({0, h, *[q for l in loecher for q in (l[1], l[1] + l[3])]}); P, F = [], []
        for i in range(len(ca) - 1):
            for j in range(len(cb) - 1):
                mx, my = (ca[i] + ca[i + 1]) / 2, (cb[j] + cb[j + 1]) / 2
                if any(l[0] < mx < l[0] + l[2] and l[1] < my < l[1] + l[3] for l in loecher): continue
                o = len(P); P += [(ca[i], cb[j]), (ca[i + 1], cb[j]), (ca[i + 1], cb[j + 1]), (ca[i], cb[j + 1])]; F += [(o, o + 1, o + 2), (o, o + 2, o + 3)]
        q = np.array(P, float); s.waende.append(dict(P=np.asarray(p, float) + q[:, :1] * u + q[:, 1:] * v, U=q / [w, h], T=q / (kachel or s.M[m].get('kachel', 1)), F=np.array(F), n=np.cross(u, v), w=w, h=h, mat=m, g=s.g, fein=fein))
    def licht(s, art, kraft, farbe=0xffffff, p=(0, 0, 0), dir=(0, -1, 0), groesse=(1, 1), winkel=.01, **k): s.lichter.append(dict(art=art, kraft=kraft, farbe=farbe, p=p, dir=dir, groesse=groesse, winkel=winkel, **k))
    # ---------- Ausstattung ----------
    def reifen(s, x, y, z, r=.32, b=.21, achse=(0, 1, 0), felge=None, ton=1.):
        i = r * .60; p = [(i, -b * .38), (i + .02, -b * .47), (r * .82, -b * .5), (r * .95, -b * .44), (r, -b * .34)]
        for k in range(5): a = -b * .34 + (k + .5) * b * .68 / 5; p += [(r, a - b * .05), (r - .009, a - b * .045), (r - .009, a - b * .02), (r, a - b * .015)]
        p += [(r, b * .34), (r * .95, b * .44), (r * .82, b * .5), (i + .02, b * .47), (i, b * .38), (i - .012, b * .2), (i - .012, -b * .2), (i, -b * .38)]; s.dreh(p, 'gummi', x, y, z, achse, 40, ton)
        if felge:
            u, v, w = _basis(achse); s.dreh([(i, -b * .4), (i, b * .4), (i - .02, b * .4), (i - .03, b * .1), (i - .03, -b * .36), (i, -b * .4)], felge, x, y, z, achse, 40); c = np.array([x, y, z]) + w * b * .16; s.zyl(*c, .07, .03, felge, achse)
            for k in range(5): a = k * 2 * PI / 5; d = math.cos(a) * u + math.sin(a) * v; e = np.cross(w, d) * .035; [s.stab(c + d * .05 + e * q, c + d * (i - .02) + e * q * 1.5, .016, felge) for q in (-1, 1)]
    def reifenstapel(s, x, z, n=4, r=.32, b=.21, felge=None):
        for i in range(n): s.reifen(x + s.r(-.03, .03), b * (i + .5), z + s.r(-.03, .03), r, b, (0, 1, 0), felge if i == n - 1 else None, s.r(.8, 1.15))
    def palette(s, x=0, y=0, z=0, ry=0, m='holz'):
        with s.an(x, y, z, ry):
            for c in (-.555, 0, .555): s.box(c, .011, 0, .09, .022, .8, m, .002); [s.box(c, .061, d, .10, .078, .14, m, .003) for d in (-.33, 0, .33)]
            for d in (-.33, 0, .33): s.box(0, .111, d, 1.2, .022, .12, m, .002)
            for i in range(7): s.box(-.55 + i * 1.1 / 6, .133, 0, .11, .022, .8, m, .002)
    def kiste(s, x, y, z, w=1.0, h=.7, d=.8, ry=0, m='latte'):
        """Holzkiste aus Brettern mit Rahmen und Querstrebe"""
        with s.an(x, y, z, ry):
            n = max(3, round(h / .13)); b = h / n; f = .022
            for i in range(n):
                q = b * (i + .5)
                for e in (-1, 1): s.box(0, q, e * (d / 2 - f / 2), w, b - .004, f, m, .002); s.box(e * (w / 2 - f / 2), q, 0, f, b - .004, d - 2 * f, m, .002)
            k = max(3, round(d / .14)); [s.box(0, h - f / 2 + .001, -d / 2 + (i + .5) * d / k, w, f, d / k - .004, m, .002) for i in range(k)]
            for e in (-1, 1):
                Z = e * (d / 2 + .010); [s.box(c * (w / 2 - .045), h / 2, Z, .09, h, .022, m, .003) for c in (-1, 1)]; [s.box(0, c, Z, w - .18, .085, .022, m, .003) for c in (.045, h - .045)]; L = math.hypot(w - .18, h - .17)
                with s.an(0, h / 2, Z, 0, e * math.atan2(h - .17, w - .18)): s.box(0, 0, 0, L * .96, .075, .018, m, .003)
                X = e * (w / 2 + .010); [s.box(X, h / 2, c * (d / 2 - .045), .022, h, .09, m, .003) for c in (-1, 1)]; [s.box(X, c, 0, .022, .085, d - .18, m, .003) for c in (.045, h - .045)]
    def karton(s, x, y, z, w=.5, h=.4, d=.4, ry=0):
        with s.an(x, y, z, ry): s.box(0, h / 2, 0, w, h, d, 'pappe', .006); s.box(0, h + .001, 0, w * .99, .002, .055, 'klebeband', .0005); [s.box(e * (w / 2 + .001), h - .05, 0, .002, .10, .055, 'klebeband', .0005) for e in (-1, 1)]
    def fass(s, x, z, m='lackblau', y=0, ry=0):
        p = [(0, .02), (.27, .02), (.285, 0), (.292, .02), (.288, .05)]
        for q in (.29, .58): p += [(.288, q - .025), (.300, q), (.288, q + .025)]
        s.dreh(p + [(.288, .83), (.292, .87), (.285, .885), (.27, .87), (0, .865)], m, x, y, z, n=36, ton=s.r(.85, 1.1)); s.zyl(x + .17 * math.cos(ry), y + .875, z + .17 * math.sin(ry), .035, .02, 'stahl')
    def werkzeugwagen(s, x, z, ry=0, m='lackrot', hoch=True):
        with s.an(x, 0, z, ry):
            def block(y, h, w, d, L):
                s.box(0, y + h / 2, 0, d, h, w, m, .012, 1); q = y + .025; k = (h - .05) / sum(L)
                for l in L: s.box(d / 2 + .006, q + l * k / 2, 0, .016, l * k - .012, w - .05, m, .005, 1.06); s.box(d / 2 + .024, q + l * k - .030, 0, .022, .014, w - .10, 'chrom', .004); q += l * k
            block(.13, .80, .98 if hoch else .70, .48, [2.2, 1.6, 1.6, 1.1, 1.1, 1]); s.box(0, .945, 0, .50, .03, 1.0 if hoch else .72, 'gummimatte', .006)
            if hoch: block(.96, .42, .94, .42, [1.2, 1, 1]); s.box(0, 1.395, 0, .43, .02, .95, m, .006, 1)
            for a in (-.18, .18):
                for b in (-.40, .40) if hoch else (-.27, .27): s.zyl(a, .062, b, .062, .035, 'gummi', (0, 0, 1)); s.box(a, .115, b, .07, .03, .06, 'stahl')
            s.rohr([(-.15, .86, .53 if hoch else .39), (-.15, .90, .56 if hoch else .42), (.15, .90, .56 if hoch else .42), (.15, .86, .53 if hoch else .39)], .012, 'chrom')
    def werkbank(s, x, z, ry=0, w=2.4, voll=True):
        """Bank schaut nach +x"""
        with s.an(x, 0, z, ry):
            [s.box(-.33 + i * .22, .90, 0, .215, .06, w, 'bank', .006) for i in range(4)]; s.box(0, .27, 0, .62, .03, w - .14, 'bank', .004)
            for a in (-.32, .32):
                for b in (-w / 2 + .10, w / 2 - .10): s.box(a, .435, b, .07, .87, .07, 'lackgrau', .006)
                s.box(a, .83, 0, .05, .09, w - .2, 'lackgrau', .006)
            for i in range(2): q = -w / 2 + .42 + i * .56; s.box(.30, .74, q, .10, .20, .50, 'lackgrau', .008); s.box(.355, .78, q, .02, .015, .22, 'chrom', .004)
            if not voll: return
            with s.an(.22, .93, w / 2 - .35, .2): # Schraubstock
                s.zyl(0, .02, 0, .09, .04, 'lackblau'); s.box(0, .09, 0, .16, .12, .10, 'lackblau', .015, 1); s.box(-.03, .175, 0, .04, .07, .16, 'stahl', .006); s.box(.075, .165, 0, .05, .09, .16, 'lackblau', .010, 1); s.stab((.10, .11, 0), (.24, .11, 0), .014, 'stahl'); s.stab((.225, .11, -.09), (.225, .11, .09), .007, 'stahl')
            q = -w / 2 + .15
            while q < w / 2 - .75:
                a = s.rng.integers(6); X = s.r(-.22, .16)
                if a == 0: s.zyl(X, .93 + .09, q, .05, .18, ['lackrot', 'lackblau', 'lackgelb', 'weiss'][s.rng.integers(4)]); s.zyl(X, 1.125, q, .018, .03, 'schwarz')
                elif a == 1: s.box(X, .93 + .08, q + .1, .20, .16, .30, ['lackrot', 'lackblau', 'schwarz'][s.rng.integers(3)], .012); s.stab((X, 1.12, q), (X, 1.12, q + .2), .010, 'chrom'); q += .22
                elif a == 2: s.karton(X, .93, q + .08, .22, .15, .28, s.r(-.3, .3)); q += .18
                elif a == 3: s.zyl(X, .965, q + .02, .09, .07, 'stahl'); q += .08
                elif a == 4: s.kolben(X, .93 + .05, q)
                else: [s.box(X + .06 * k, .936, q + s.r(-.03, .03), .022, .010, .20, 'chrom', .003) for k in range(3)]
                q += s.r(.12, .26)
    def kolben(s, x, y, z, k=1.):
        s.dreh([(0, .045), (.040, .045), (.043, .042), (.043, .034), (.040, .033), (.040, .030), (.043, .029), (.043, .021), (.040, .020), (.040, .017), (.043, .016), (.043, -.045), (.036, -.045), (.036, .02), (0, .02)], 'alu', x, y, z, n=28)
    def lochwand(s, x, y, z, ry=0, w=2.4, h=1.1, m='lochblech'):
        """Werkzeugwand, schaut nach +x: Maulschluessel, Haemmer, Schraubendreher, Zangen, Saegen"""
        with s.an(x, y, z, ry):
            s.box(0, h / 2, 0, .025, h, w, m, .004, 1); X = .032; c = lambda *a: a[s.rng.integers(len(a))]
            for r_, (y0, y1) in enumerate(((h * .52, h * .95), (h * .06, h * .46))):
                q = -w / 2 + .10
                while q < w / 2 - .10:
                    a = s.rng.integers(7); H = y1 - y0
                    if a <= 1: # Satz Schluessel, der Groesse nach
                        for k in range(6):
                            if q > w / 2 - .08: break
                            l = H * (.95 - k * .10); r = .020 - k * .0016; s.box(X, y1 - l / 2, q, .008, l - 2 * r, .013, 'chrom', .003); s.dreh([(r * .6, -.005), (r * 1.15, -.005), (r * 1.15, .005), (r * .6, .005), (r * .6, -.005)], 'chrom', X, y1 - r, q, (1, 0, 0), 14)
                            for e in (-1, 1): s.box(X, y1 - l + r * .2, q + e * r * .8, .010, r * 2.0, r * .7, 'chrom', .002)
                            s.box(X, y1 - l + r * 1.2, q, .010, r * .9, r * 2.2, 'chrom', .002); q += .062
                        q += .03
                    elif a == 2: s.box(X, y1 - H * .42, q + .06, .022, H * .72, .028, c('griff', 'lackrot'), .008); s.box(X, y1 - .04, q + .06, .03, .040, .13, 'stahl', .008); q += .19
                    elif a == 3:
                        f = c('lackrot', 'lackgelb', 'lackblau', 'griff')
                        for k in range(5):
                            if q > w / 2 - .06: break
                            s.zyl(X + .004, y1 - .06, q, .015, .10, f, n=10); s.stab((X + .004, y1 - .10, q), (X + .004, y1 - .22 - .03 * (k % 3), q), .004, 'chrom', 6); q += .055
                        q += .03
                    elif a == 4:
                        for e in (-1, 1): s.rohr([(X, y1 - .05, q + .05 + e * .006), (X, y1 - .11, q + .05 + e * .004), (X, y1 - .20, q + .05 + e * .030), (X, y1 - .30, q + .05 + e * .024)], .009, c('lackrot', 'lackblau'), 8, rund=4)
                        s.box(X, y1 - .055, q + .05, .012, .08, .030, 'stahl', .006); q += .15
                    elif a == 5: s.dreh([(.055, -.012), (.078, -.012), (.078, .012), (.055, .012), (.055, -.012)], c('stahl', 'schwarz'), X + .01, y1 - .10, q + .08, (1, 0, 0), 28); q += .19
                    else: s.box(X, y1 - H * .45, q + .04, .012, H * .8, .05, 'stahl', .006); s.box(X, y1 - .04, q + .04, .025, .07, .07, 'schwarz', .01); q += .13
                    q += s.r(.01, .05)
    def regal(s, x, z, ry=0, w=2.0, h=2.2, n=4):
        """Stahlregal, schaut nach +x, voll mit Kisten, Kanistern, Dosen"""
        with s.an(x, 0, z, ry):
            for a in (-.24, .24):
                for b in (-w / 2, w / 2): s.box(a, h / 2, b, .04, h, .04, 'lackgrau', .003)
            for i in range(n):
                y = .12 + i * (h - .16) / (n - 1); s.box(0, y, 0, .52, .03, w, 'lackgrau', .004); q = -w / 2 + .12
                if i == n - 1 and s.r() < .3: continue
                while q < w / 2 - .2:
                    a = s.rng.integers(5); hh = (h - .16) / (n - 1) - .08
                    if a <= 1: b = s.r(.24, .40); s.karton(s.r(-.05, .05), y + .016, q + b / 2, .34, min(hh, s.r(.18, .34)), b, s.r(-.06, .06)); q += b + .03
                    elif a == 2: f = ['lackrot', 'lackblau', 'lackgelb', 'weiss', 'schwarz'][s.rng.integers(5)]; [s.box(0, y + .016 + .14, q + .10 + k * .17, .26, .28, .14, f, .02) for k in range(1)]; s.zyl(.08, y + .32, q + .10, .022, .03, 'schwarz'); q += .22
                    elif a == 3: s.box(.04, y + .10, q + .13, .34, .17, .24, ['lackblau', 'lackrot', 'lackgelb'][s.rng.integers(3)], .012); q += .28
                    else: [s.zyl(-.08 + .17 * (k % 2), y + .016 + .075, q + .07, .06, .15, ['stahl', 'lackrot', 'weiss', 'lackblau'][s.rng.integers(4)]) for k in range(2)]; q += .16
    def buehne2(s, x, z, hub=1.75, ry=0, m='lackblau', spur=.62, weit=1.45):
        """Zwei-Saeulen-Hebebuehne; Auto darauf steht laengs x"""
        with s.an(x, 0, z, ry):
            for e in (-1, 1):
                Z = e * weit; s.box(0, .012, Z, .55, .024, .60, m, .004, 1); s.box(-.11, 1.85, Z, .022, 3.7, .30, m, .004, 1); s.box(.11, 1.85, Z, .022, 3.7, .30, m, .004, 1); s.box(0, 1.85, Z + e * .14, .22, 3.7, .022, m, .004, 1); s.box(0, 1.9, Z + e * .05, .05, 3.5, .05, 'stahl', .003)
                s.box(0, hub - .05, Z - e * .05, .19, .75, .20, 'schwarz', .008); s.box(0, 1.95, Z + e * .19, .20, .30, .08, 'lackgrau', .01)
                for k, X in ((-1, -1.05), (1, .95)): s.box(0, hub - .06, Z - e * .17, .26, .09, .10, m, .006, 1); a = np.array([.08 * k, hub - .05, Z - e * .2]); b = np.array([X, hub - .05, e * spur]); 
                for k, X in ((-1, -1.05), (1, .95)):
                    a = np.array([.08 * k, 0, Z - e * .2]); b = np.array([X, 0, e * spur]); d = b - a; L = np.hypot(d[0], d[2])
                    with s.an(*(a + d / 2 + [0, hub - .05, 0]), -math.atan2(d[2], d[0])): s.box(0, 0, 0, L, .075, .085, m, .008, 1); s.box(L * .28, 0, 0, L * .55, .055, .062, 'stahl', .006)
                    s.zyl(X, hub + .03, e * spur, .065, .10, 'gummi')
            s.box(0, 3.72, 0, .24, .12, 2 * weit + .3, m, .008, 1); s.box(.0, .02, 0, .34, .03, 2 * weit - .6, 'riffel', .006); s.box(.16, 1.35, weit + .02, .10, .34, .22, 'schwarz', .01); s.bild('buehne', .125, 2.6, weit, .26, .20, PI / 2)
    def motor(s, n, x, y, z, ry=0, k=1.):
        """Motor aus den Folgen (verkleinert, halle/klein.py)"""
        with s.an(x, y, z, ry, k=k): s._klein(n, {}, 'motor_')
    def motorstaender(s, x, z, ry=0, n='v8_alt'):
        with s.an(x, 0, z, ry):
            for e in (-1, 1): s.stab((-.62, .10, e * .30), (.42, .10, e * .30), .032, 'lackrot'); [s.zyl(a, .05, e * .30, .05, .035, 'gummi', (0, 0, 1)) for a in (-.6, .4)]
            s.stab((-.60, .10, -.30), (-.60, .10, .30), .032, 'lackrot'); s.box(-.60, .50, 0, .08, .80, .08, 'lackrot', .006); s.stab((-.35, .10, 0), (-.60, .60, 0), .025, 'lackrot'); s.zyl(-.52, .86, 0, .10, .12, 'stahl', (1, 0, 0)); s.box(-.45, .86, 0, .03, .30, .30, 'stahl')
            s.motor(n, .02, .74, 0, 0, 1.0)
    def motorheber(s, x, z, ry=0, m='lackrot'):
        """Werkstattkran"""
        with s.an(x, 0, z, ry):
            for e in (-1, 1): s.stab((-.7, .12, e * .18), (.95, .12, e * .44), .040, m); s.zyl(.95, .06, e * .44, .06, .05, 'gummi', (0, 0, 1)); s.zyl(-.7, .06, e * .22, .06, .05, 'gummi', (0, 0, 1))
            s.box(-.55, .12, 0, .10, .09, .55, m); s.box(-.55, .90, 0, .09, 1.55, .09, m, .006, 1); s.stab((-.55, 1.62, 0), (.75, 1.95, 0), .045, m); s.stab((-.45, .75, 0), (.05, 1.74, 0), .035, 'schwarz'); s.stab((-.22, 1.22, 0), (.05, 1.74, 0), .020, 'chrom'); s.stab((.72, 1.92, 0), (.72, 1.55, 0), .010, 'stahl'); s.dreh([(.025, -.01), (.045, -.01), (.045, .01), (.025, .01), (.025, -.01)], 'stahl', .72, 1.51, 0, (0, 0, 1))
    def wagenheber(s, x, z, ry=0):
        with s.an(x, 0, z, ry):
            for e in (-1, 1): s.box(0, .10, e * .13, .66, .09, .02, 'lackrot', .006, 1); s.zyl(.30, .05, e * .15, .05, .04, 'stahl', (0, 0, 1)); s.zyl(-.28, .035, e * .12, .035, .03, 'stahl', (0, 0, 1))
            s.box(-.18, .13, 0, .22, .11, .20, 'lackrot', .02, 1); s.stab((-.12, .15, 0), (.28, .24, 0), .035, 'lackrot'); s.zyl(.29, .27, 0, .055, .03, 'gummi'); s.stab((-.26, .18, 0), (-.95, .92, 0), .017, 'schwarz'); s.stab((-.95, .92, -.10), (-.95, .92, .10), .017, 'gummi')
    def bock(s, x, z):
        for a in (-1, 1):
            for b in (-1, 1): s.stab((x + a * .13, 0, z + b * .13), (x + a * .03, .26, z + b * .03), .014, 'lackgelb')
        s.zyl(x, .33, z, .025, .22, 'stahl'); s.box(x, .45, z, .12, .03, .06, 'stahl', .008)
    def klo(s, x, z, ry=0):
        """Mobiltoilette"""
        with s.an(x, 0, z, ry):
            s.box(0, .08, 0, 1.1, .16, 1.1, 'schwarz', .02); s.box(-.02, 1.15, 0, 1.04, 2.0, 1.06, 'kunstblau', .03, 1); s.box(-.02, 2.20, 0, 1.12, .12, 1.14, 'weiss', .04); s.dreh([(0, .14), (.30, .10), (.42, 0)], 'weiss', -.02, 2.25, 0)
            s.box(.505, 1.12, 0, .03, 1.82, .80, 'kunstblau', .02, 1.12); [s.box(.522, .32 + i * .11, 0, .016, .05, .66, 'kunstblau', .008, 1.15) for i in range(14)]; s.box(.53, 1.15, .30, .02, .13, .07, 'weiss', .01); s.bild('wc', .54, 1.62, -.02, .22, .22, PI / 2)
            for e in (-1, 1): [s.box(-.38 + i * .19, 1.15, e * .535, .06, 1.7, .02, 'kunstblau', .01, 1.1) for i in range(5)]
    def feuerloescher(s, x, z): s.dreh([(0, 0), (.075, 0), (.08, .01), (.08, .42), (.06, .48), (.02, .50), (.02, .54), (0, .54)], 'lackrot', x, 0, z); s.box(x, .56, z, .10, .03, .03, 'schwarz'); s.rohr([(x, .55, z), (x + .10, .50, z), (x + .10, .22, z)], .010, 'schwarz', rund=5)
    def gasflaschen(s, x, z, ry=0):
        with s.an(x, 0, z, ry):
            for e, m in ((-1, 'lackrot'), (1, 'lackblau')): s.dreh([(0, .06), (.10, .06), (.11, .08), (.11, 1.15), (.08, 1.28), (.035, 1.33), (.035, 1.42), (0, 1.42)], m, 0, 0, e * .125); s.zyl(0, 1.45, e * .125, .022, .08, 'messing'); s.zyl(.06, 1.45, e * .125, .035, .03, 'messing', (1, 0, 0)); s.zyl(-.08, .10, e * .27, .10, .04, 'gummi', (0, 0, 1))
            s.box(0, .04, 0, .30, .03, .50, 'schwarz'); [s.stab((-.14, .05, e * .23), (-.16, 1.25, e * .23), .014, 'schwarz') for e in (-1, 1)]; s.box(-.14, .75, 0, .02, .05, .46, 'schwarz')
            s.rohr([(.09, 1.42, .1), (.22, 1.2, .12), (.18, .5, .05), (.25, .9, -.05), (.10, 1.3, -.1)], .009, 'lackrot', rund=6)
    def kompressor(s, x, z, ry=0):
        with s.an(x, 0, z, ry):
            s.dreh([(0, -.62), (.10, -.61), (.20, -.55), (.235, -.45), (.235, .45), (.20, .55), (.10, .61), (0, .62)], 'lackblau', 0, .38, 0, (1, 0, 0), 32); s.box(0, .64, 0, .8, .03, .30, 'schwarz'); s.box(-.18, .78, 0, .26, .26, .24, 'alu', .02); [s.box(-.18, .72 + i * .035, 0, .30, .008, .28, 'alu', .002) for i in range(6)]; s.zyl(.20, .76, 0, .10, .28, 'schwarz', (1, 0, 0)); s.dreh([(.02, -.02), (.17, -.02), (.17, .02), (.02, .02)], 'schwarz', -.18, .80, .17, (0, 0, 1), 32)
            for e in (-1, 1): s.zyl(-.42, .11, e * .22, .11, .05, 'gummi', (0, 0, 1)); s.box(.42, .08, e * .12, .05, .16, .04, 'schwarz')
    def leiter(s, x, z, ry=0, h=2.6, neig=.28):
        with s.an(x, 0, z, ry, rz=neig):
            for e in (-1, 1): s.box(0, h / 2, e * .21, .055, h, .022, 'alu', .004)
            [s.stab((0, .28 * (i + 1), -.21), (0, .28 * (i + 1), .21), .014, 'alu') for i in range(int(h / .28) - 1)]
    def hocker(s, x, z): s.zyl(x, .46, z, .17, .06, 'gummimatte', f=.02); s.stab((x, .12, z), (x, .44, z), .022, 'chrom'); [s.stab((x, .13, z), (x + .22 * math.cos(a), .06, z + .22 * math.sin(a)), .014, 'chrom') or s.zyl(x + .22 * math.cos(a), .03, z + .22 * math.sin(a), .03, .025, 'gummi', (math.cos(a + 1), 0, math.sin(a + 1))) for a in np.arange(5) * 2 * PI / 5]
    def wanne(s, x, z, r=.22): s.dreh([(0, .012), (r * .9, .012), (r, .09), (r + .012, .09), (r * .92, 0), (0, 0)], 'schwarz', x, 0, z, n=36)
    def eimer(s, x, z, m='schwarz'): s.dreh([(0, .01), (.11, .01), (.145, .28), (.155, .285), (.150, .27), (.115, 0), (0, 0)], m, x, 0, z, n=30)
    def huetchen(s, x, z): s.box(x, .012, z, .30, .024, .30, 'schwarz'); s.dreh([(.12, .02), (.075, .24)], 'signal', x, 0, z); s.dreh([(.075, .24), (.055, .35)], 'weiss', x, 0, z); s.dreh([(.055, .35), (.022, .52), (0, .52)], 'signal', x, 0, z)
    def roehre(s, x, y, z, l=1.5, laengs=True, decke=None, n=2):
        """Leuchtstofflampe, haengt an zwei Seilen"""
        with s.an(x, y, z, 0 if laengs else PI / 2):
            s.box(0, .05, 0, l + .08, .05, .10, 'weiss', .006); 
            for e in ((-.045, .045) if n == 2 else (0,)): s.zyl(0, -.005, e, .016, l, 'roehre', (1, 0, 0), 10)
            s.platte([(-.15, .02), (0, .085), (.15, .02), (.145, .012), (0, .075), (-.145, .012)], 0.001, 'weiss') if False else None
            for e in (-1, 1): s.box(e * (l / 2 + .02), .01, 0, .03, .05, .13, 'weiss', .004)
            if decke: [s.stab((e * l * .4, .07, 0), (e * l * .4, decke - y, 0), .004, 'schwarz', 5) for e in (-1, 1)]
    def traeger(s, a, b, h=.30, m='stahlgruen', br=.16):
        """I-Traeger von a nach b"""
        a, b = np.asarray(a, float), np.asarray(b, float); d = b - a; L = np.linalg.norm(d); hor = math.hypot(d[0], d[2])
        with s.an(*((a + b) / 2), -math.atan2(d[2], d[0]) if hor > 1e-6 else 0, math.atan2(d[1], hor)): s.box(0, 0, 0, L, h, .012, m, .002, 1, 1.2); [s.box(0, e * h / 2, 0, L, .016, br, m, .003, 1, 1.2) for e in (-1, 1)]
    def binder(s, x, z0, z1, y0, y1, m, felder=10, r=.045):
        """Fachwerkbinder quer zur Halle (Satteldach): Untergurt y0, First y1"""
        zm = (z0 + z1) / 2; ob = lambda z: y0 + .55 + (y1 - y0 - .55) * (1 - abs(z - zm) / (z1 - zm)); Z = np.linspace(z0, z1, felder + 1); s.stab((x, y0, z0), (x, y0, z1), r, m, 8); s.stab((x, ob(z0), z0), (x, y1, zm), r * 1.15, m, 8); s.stab((x, y1, zm), (x, ob(z1), z1), r * 1.15, m, 8)
        for i, q in enumerate(Z):
            s.stab((x, y0, q), (x, ob(q), q), r * .6, m, 6)
            if i < felder: a, b = (q, Z[i + 1]) if q < zm - 1e-6 else (Z[i + 1], q); s.stab((x, y0, a), (x, ob(b), b), r * .6, m, 6) if False else s.stab((x, ob(a), a), (x, y0, b), r * .55, m, 6)
    # ---------- Fahrzeuge ----------
    def _klein(s, n, farben, vor=''):
        d = s._auto.get(n) or s._auto.setdefault(n, dict(np.load(f'models/klein_{n}.npz')))
        for k in sorted({q[:-2] for q in d}): m = farben.get(k, vor + 'auto_' + k if not vor else vor + k); s.netz(d[k + '|P'].astype(float), d[k + '|N'].astype(float), d[k + '|P'][:, [0, 1]].astype(float), d[k + '|F'], m)
    def auto(s, n, x, y, z, ry=0, lack='lack_silber', dach=None):
        """Geparktes Auto; Ursprung = Vorderachse Mitte am Boden, Front nach +x"""
        with s.an(x, y, z, ry): s._klein(n, {'paint': lack, 'roof': dach or lack, 'glass': 'autoglas', 'glas_klar': 'autoglas'})
    def haut(s, xs, oben, unten, breit, sorte, n=64, hoch=5., x0n=None):
        """Karosserie-Haut aus Querschnitten laengs x: oben(x), unten(x), breit(x) = halbe Breite; sorte(x, y, z, N) -> Materialname je Feld (None = weglassen)"""
        th = np.linspace(-.5 * PI, 1.5 * PI, n + 1); c, q = np.cos(th), np.sin(th); f = lambda v: np.sign(v) * np.abs(v) ** (2 / hoch); X = np.repeat(np.asarray(xs, float)[:, None], n + 1, 1); T, B, W_ = (np.array([g(x) for x in xs])[:, None] for g in (oben, unten, breit)); Y = (T + B) / 2 + (T - B) / 2 * f(q); y01 = np.clip((Y - 1.05) / 1.2, 0, 1); Z = W_ * f(c) * (1 - .13 * y01)
        P = np.stack([X, Y, Z], -1); du = np.gradient(P, axis=0); dv = np.gradient(P, axis=1); dv[:, 0] = dv[:, -1] = P[:, 1] - P[:, -2]; N = np.cross(dv, du); N /= np.maximum(1e-9, np.linalg.norm(N, axis=2))[..., None]; mitte = np.stack([X * 0, Y - (T + B) / 2, Z], -1); N *= np.where((N * mitte).sum(-1) < 0, -1, 1)[..., None]
        m, k = X.shape; i = np.arange(m * k).reshape(m, k); K = {}; C = (P[:-1, :-1] + P[1:, 1:]) / 2; Nc = N[:-1, :-1]
        for a in range(m - 1):
            for b in range(k - 1):
                g = sorte(*C[a, b], Nc[a, b])
                if g: K.setdefault(g, []).append((i[a, b], i[a, b + 1], i[a + 1, b + 1], i[a + 1, b]))
        PP, NN = P.reshape(-1, 3), N.reshape(-1, 3)
        for g, L in K.items():
            q = np.array(L); F = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]); fn = np.cross(PP[F[:, 1]] - PP[F[:, 0]], PP[F[:, 2]] - PP[F[:, 0]]); um = (fn * NN[F].sum(1)).sum(1) < 0; F[um] = F[um][:, ::-1]; u, inv = np.unique(F, return_inverse=True); s.netz(PP[u], NN[u], PP[u][:, :2], inv.reshape(-1, 3), g)
        for a, e in ((0, 1), (m - 1, -1)): s.netz(np.concatenate([[P[a].mean(0)], P[a]]), np.tile([e * (1. if xs[0] > xs[-1] else -1.), 0, 0], (k + 1, 1)), np.zeros((k + 1, 2)), np.array([(0, j + 1, j + 2) if e > 0 else (0, j + 2, j + 1) for j in range(k - 1)]), 'auto_dark')
    def raeder(s, wb, spur, r, b=.21, felge='auto_silver'): [s.reifen(x, r, e * spur, r, b, (0, 0, e), felge) for x in (0, -wb) for e in (-1, 1)]
    def transporter(s, x, z, ry=0, lack='lack_weiss'):
        """Kastenwagen, 5,4 m"""
        ip = lambda *p: (lambda x: float(np.interp(-x, [-a for a, _ in p], [b for _, b in p]))); L = 1.5
        with s.an(x, 0, z, ry):
            t = ip((.98, .72), (.95, .90), (.80, 1.06), (.25, 1.26), (.12, 1.32), (-.72, 2.16), (-.98, 2.32), (-1.3, 2.38), (-4.20, 2.38), (-4.32, 2.32)); u = ip((.98, .42), (.9, .32), (-4.2, .36), (-4.32, .45)); w = ip((.98, .72), (.88, .86), (.6, .95), (0, .99), (-4.1, .99), (-4.32, .95))
            def f(x, y, z, N):
                for c in (0, -3.3):
                    if (x - c) ** 2 + (y - .36) ** 2 < .43 ** 2 and abs(N[2]) > .3: return 'auto_dark'
                if y < .52: return 'auto_clad'
                if -.70 < x < .10 and N[1] > .35 and abs(z) < .80: return 'autoglas'
                if abs(N[2]) > .6 and 1.36 < y < 1.98 and -1.42 < x < min(-.18, .10 - (y - 1.36) * 1.0 + -.10): return 'autoglas'
                if x > .90 and .62 < y < .80 and abs(z) < .5: return 'auto_black'
                return lack
            s.haut(np.concatenate([np.linspace(.98, .1, 34), np.linspace(.08, -1.5, 60), np.linspace(-1.53, -4.32, 70)]), t, u, w, f, 160, 7); s.raeder(3.3, .86, .35)
            for e in (-1, 1): s.box(.80, .92, e * .74, .20, .20, .22, 'auto_lens', .05); s.box(-.12, 1.42, e * 1.10, .12, .26, .16, 'auto_black', .03); s.box(-4.31, 1.25, e * .88, .04, .42, .10, 'auto_red', .01); s.box(-1.50, 1.45, e * .985, .01, 1.7, .012, 'auto_seam'); s.box(-2.9, 1.45, e * .988, .01, 1.7, .012, 'auto_seam'); s.box(-1.25, 1.20, e * 1.0, .16, .035, .03, 'auto_black', .01); s.box(-2.3, 1.05, e * .995, 2.2, .03, .02, 'auto_clad', .008)
            s.box(-4.325, 1.35, 0, .02, 1.75, .012, 'auto_seam'); s.box(-4.34, .48, 0, .10, .16, 1.7, 'auto_clad', .03)
    def pritsche(s, x, z, ry=0, lack='lack_blaugrau', ladung=True):
        """Alter Pick-up, 4,7 m"""
        ip = lambda *p: (lambda x: float(np.interp(-x, [-a for a, _ in p], [b for _, b in p])))
        with s.an(x, 0, z, ry):
            t = ip((.78, .90), (.74, .97), (.40, 1.02), (-.52, 1.09), (-.60, 1.12), (-1.06, 1.60), (-1.22, 1.67), (-1.95, 1.67), (-2.08, 1.60), (-2.18, 1.12), (-2.24, 1.06)); u = ip((.78, .50), (.7, .42), (-2.24, .42)); w = ip((.78, .78), (.68, .82), (0, .84), (-2.24, .84))
            def f(x, y, z, N):
                if x ** 2 + (y - .34) ** 2 < .41 ** 2 and abs(N[2]) > .3: return 'auto_dark'
                if -1.03 < x < -.63 and N[1] > .3 and abs(z) < .64: return 'autoglas'
                if abs(N[2]) > .6 and 1.17 < y < 1.55 and -1.95 < x < -.78 - (y - 1.17) * .85: return 'autoglas'
                if x < -2.09 and y > 1.17 and abs(z) < .56: return 'autoglas'
                return lack
            s.haut(np.concatenate([np.linspace(.78, -.5, 44), np.linspace(-.52, -2.24, 70)]), t, u, w, f, 150, 6); s.raeder(2.65, .72, .335, .20)
            s.box(-3.18, .60, 0, 1.86, .05, 1.52, 'auto_dark'); s.box(-2.28, .82, 0, .05, .46, 1.60, lack, .01, 1); s.box(-4.09, .82, 0, .05, .46, 1.60, lack, .01, 1)
            for e in (-1, 1):
                Z = e * .80; s.box(-3.18, .94, Z, 1.86, .24, .05, lack, .012, 1); [s.box(q, .66, Z, l, .34, .05, lack, .012, 1) for q, l in ((-2.26 + .005, .02), (-3.80, .60))]; s.box(-3.18, 1.065, Z, 1.88, .035, .08, lack, .012, 1); s.dreh([(.40, -.05), (.44, -.05), (.44, .05), (.40, .05)], lack, -2.65, .36, Z, (0, 0, 1), 40); s.box(.70, .82, e * .60, .10, .17, .20, 'auto_chrome', .03); s.zyl(.755, .82, e * .60, .075, .02, 'auto_lens', (1, 0, 0)); s.box(-4.12, .80, e * .70, .02, .20, .10, 'auto_red'); s.box(-1.02, .74, e * .845, .01, .56, .008, 'auto_seam'); s.box(-2.02, .74, e * .845, .01, .56, .008, 'auto_seam'); s.box(-.72, 1.20, e * .95, .06, .14, .13, 'auto_chrome', .02)
            s.box(.765, .82, 0, .03, .15, .92, 'auto_black', .006); [s.box(.785, .77 + i * .035, 0, .012, .010, .90, 'auto_chrome', .002) for i in range(4)]; s.box(.86, .50, 0, .09, .12, 1.66, 'auto_chrome', .03); s.box(-4.20, .50, 0, .09, .12, 1.60, 'auto_chrome', .03); s.box(-3.1, .45, 0, 2.1, .10, .8, 'auto_dark')
            if ladung: s.palette(-3.1, .63, 0, 0); s.kiste(-2.85, .775, 0, .62, .50, .78); s.kiste(-3.45, .775, .02, .50, .36, .74); s.reifen(-3.92, .95, 0, .32, .2, (1, 0, .1), 'auto_silver')
    def stapler(s, x, z, ry=0, hub=.25, m='lackgelb'):
        """Gabelstapler, Gabel nach +x"""
        with s.an(x, 0, z, ry):
            s.box(-.75, .62, 0, 1.55, .55, 1.02, m, .05, 1); s.box(-1.42, .82, 0, .42, .85, 1.06, 'schwarz', .10, 1); s.box(-.62, 1.02, 0, .85, .28, .80, 'schwarz', .05); s.box(-.75, 1.22, 0, .50, .12, .50, 'gummimatte', .04); s.box(-1.02, 1.48, 0, .12, .48, .48, 'gummimatte', .04)
            for e in (-1, 1): s.stab((-.05, .85, e * .46), (-.22, 2.12, e * .46), .030, 'schwarz'); s.stab((-1.30, 1.10, e * .46), (-1.15, 2.12, e * .46), .030, 'schwarz'); s.reifen(.02, .33, e * .50, .33, .22, (0, 0, e), 'weiss'); s.reifen(-1.35, .25, e * .46, .25, .18, (0, 0, e), 'weiss'); s.box(.30, 1.18, e * .30, .10, 2.20, .08, 'stahl', .006); s.box(.52, hub + .035, e * .26 , .05, .60, .12, 'schwarz', .006); s.box(1.05, hub - .23 + .02, e * .26, 1.10, .045, .12, 'schwarz', .006)
            [s.stab((-.22 - i * .155, 2.12, -.46), (-.22 - i * .155, 2.12, .46), .018, 'schwarz') for i in range(7)]; [s.box(.30, y, 0, .08, .08, .60, 'stahl') for y in (.3, 1.2, 2.25)]; s.box(.44, hub + .20, 0, .05, .10, .86, 'schwarz'); s.zyl(.28, 1.05, 0, .045, 1.9, 'stahl'); s.stab((-.30, 1.0, 0), (-.18, 1.38, 0), .02, 'schwarz'); s.dreh([(.13, -.012), (.155, -.012), (.155, .012), (.13, .012), (.13, -.012)], 'schwarz', -.19, 1.40, 0, (.45, 1, 0), 26); s.zyl(-1.15, 2.20, .3, .05, .10, 'signal')
