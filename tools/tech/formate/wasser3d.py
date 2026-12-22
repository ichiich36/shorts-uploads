"""Wasser-Rätsel in 3D: 'WHICH GLASS FILLS FIRST?' – sechs große Gläser in einem Holzgestell auf dem Marktplatz,
verbunden durch Kupferrohre. Oben läuft ein Messinghahn. Jedes Rohr beginnt seitlich in einer bestimmten Höhe;
erst wenn das Wasser dort ankommt, läuft es durch (Laufzeit = Rohrlänge / Tempo) und fällt aus dem Auslauf ins nächste Glas.
Ein Rohr hat ein rotes, geschlossenes Ventil. Hydraulik als Zeitschritt-Rechnung (Füllstand, Rohrkapazität, Laufzeit).
  python3 wasser3d.py ORDNER sim                Rechnung, sim.pkl
  python3 wasser3d.py ORDNER still 0 200 …      Probebilder (RS=35 SPP=4 für klein)
  python3 wasser3d.py ORDNER frames 0 9999      alle Bilder (darf abbrechen und neu starten)
  python3 wasser3d.py ORDNER film aus.mp4       Schrift, Ton, fertiges Video
"""
import sys, os, math, random, pickle
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..'))
FPS = 30; DUR = 17.5; NF = int(DUR * FPS); DIR = sys.argv[1]
GR, GH = .30, .78                                      # Glas: Radius, Höhe (m)
T1, T2, T3 = 3.15, 1.85, .55                           # Unterkante der Gläser je Etage
G = {1: (0., T1), 2: (-1.15, T2), 3: (1.15, T2), 4: (-1.95, T3), 5: (0., T3), 6: (1.95, T3)}
START = .6; RATE = .17; CAP = .6; SPEED = 1.6        # Hahn ab s, Füllrate (Glashöhen/s), Rohrkapazität, Wassertempo im Rohr (m/s)
# Rohre: von, Höhe 0..1, Seite (-1 links, +1 rechts), nach, Auslauf-x, verstopft
PIPES = [(1, .55, -1, 2, -1.05, True), (1, .72, 1, 3, 1.05, False), (3, .30, -1, 5, .10, False), (3, .80, 1, 6, 1.85, False), (2, .40, -1, 4, -1.85, False)]
def pipe_pts(p):
    a, h, s, b, sx, _ = p; xa, za = G[a]; z = za + h * GH; zb = G[b][1] + GH + .22
    return [(xa + s * GR, z), (sx, z), (sx, zb)]
def plen(pts): return sum(math.dist(pts[i], pts[i + 1]) for i in range(len(pts) - 1))
def simulate():
    sub = 8; dt = 1 / (FPS * sub); lv = {g: 0. for g in G}; L = [plen(pipe_pts(p)) for p in PIPES]; dl = [int(l / SPEED / dt) for l in L]
    hist = [[] for _ in PIPES]; full = None; win = None; F = []; ev = []; was = [False] * len(PIPES)
    for k in range(int(DUR * FPS * sub)):
        t = k * dt; inflow = {g: 0. for g in G}
        if t >= START: inflow[1] += RATE
        out = [0.] * len(PIPES)
        for g in G:
            idx = [i for i, p in enumerate(PIPES) if p[0] == g and not p[5] and lv[g] >= p[1] - 1e-6]
            if not idx: continue
            low = min(PIPES[i][1] for i in idx); idx = [i for i in idx if PIPES[i][1] <= low + 1e-9]
            tot = min(CAP * len(idx), inflow[g] + max(0, lv[g] - low) / dt)
            for i in idx: out[i] = tot / len(idx)
        arr = []
        for i, p in enumerate(PIPES):
            hist[i].append(out[i]); a = hist[i][-dl[i] - 1] if len(hist[i]) > dl[i] else 0.; arr.append(a); inflow[p[3]] += a
            if (a > 0) != was[i]: ev.append((t, 'start' if a > 0 else 'stop', i)); was[i] = a > 0
        for g in G:
            o = sum(out[i] for i, p in enumerate(PIPES) if p[0] == g); lv[g] = min(1., max(0., lv[g] + (inflow[g] - o) * dt))
            if lv[g] >= 1. and full is None: full, win = t, g
        if k % sub == 0: F.append(dict(lv=[lv[g] for g in sorted(G)], arr=list(arr), tap=t >= START))
    return dict(F=F, full=full, win=win, ev=ev)
def build(S):
    import kit3d as K
    from kit3d import mat, MB, ob, bevel, M, bpy, fcurves, fill
    K.begin(DIR, np.arange(NF) / FPS); K.square(clear=[(-3, 3, -1.2, 1.2)])
    oak = mat('oak', rough=.4, coat=.35, build=K.wood_paint((.50, .27, .11))); dark = mat('walnut', rough=.35, coat=.5, build=K.wood_paint((.17, .075, .035)))
    copper = mat('copper', (.93, .48, .30), .26, 1.); brass = mat('brass', (.95, .62, .22), .22, 1.); red = mat('red', rough=.35, coat=.5, build=K.wood_paint((.62, .05, .035)))
    glass = mat('glas', (.85, .93, 1.), .03, Alpha=.07)
    water = mat('water', (.01, .22, .75), .1, coat=.5, Alpha=.95)
    blue = mat('stream', (.10, .45, .95), .08, coat=.6, Alpha=.8)
    # Holzgestell: drei Böden, Pfosten, Rückwand
    b = MB()
    for z0, x0, x1 in ((T1, -.55, .55), (T2, -1.62, 1.62), (T3, -2.45, 2.45)): b.box(x0, x1, -.42, .42, z0 - .09, z0)
    for x in (-2.38, 2.38): b.box(x - .07, x + .07, .28, .42, 0, T3 + 4.0)
    for x in (-1.55, 1.55): b.box(x - .06, x + .06, .28, .42, T3, T2)
    for x in (-.48, .48): b.box(x - .06, x + .06, .28, .42, T2, T1)
    for x in (-2.38, 2.38): b.box(x - .13, x + .13, -.6, .6, 0, .14)
    for x in (-2.0, 0, 2.0): b.box(x - .06, x + .06, -.3, -.18, 0, T3 - .09)
    bevel(ob('rack', b.mesh('rack', [oak])), .012)
    b = MB(); b.box(-2.46, 2.46, .42, .5, .12, T3 + 4.0); bevel(ob('back', b.mesh('back', [mat('navy', rough=.5, coat=.2, build=K.wood_paint((.035, .11, .17)))])), .01)
    # Gläser (offene Zylinder mit Wandstärke) und Wasser (Einheitshöhe, wird skaliert)
    gm = MB(); n = 40
    for k in range(n):
        a0, a1 = 2 * math.pi * k / n, 2 * math.pi * (k + 1) / n
        for r, o in ((GR, 1), (GR - .012, -1)):
            p = [(r * math.cos(a0), r * math.sin(a0), .02), (r * math.cos(a1), r * math.sin(a1), .02), (r * math.cos(a1), r * math.sin(a1), GH), (r * math.cos(a0), r * math.sin(a0), GH)]
            gm.poly(p if o > 0 else p[::-1])
        gm.poly([(GR * math.cos(a0), GR * math.sin(a0), GH), (GR * math.cos(a1), GR * math.sin(a1), GH), ((GR - .012) * math.cos(a1), (GR - .012) * math.sin(a1), GH), ((GR - .012) * math.cos(a0), (GR - .012) * math.sin(a0), GH)])
    gm.cyl(0, 0, 0, .02, GR, n=n); glass_me = gm.mesh('glass', [glass], True)
    wm = MB(); wm.cyl(0, 0, 0, 1, GR - .014, n=n); water_me = wm.mesh('water', [water], True)
    lev = np.array([f['lv'] for f in S['F']])
    for gi, g in enumerate(sorted(G)):
        x, z = G[g]; ob('glass', glass_me, (x, 0, z))
        o = ob('water', water_me, (x, 0, z + .022)); o.keyframe_insert('scale', frame=0); o.keyframe_insert('location', frame=0)
        fill(o, {'scale': np.stack([np.ones(NF), np.ones(NF), np.maximum(lev[:, gi] * (GH - .03), 1e-4)], 1),
                 'location': np.stack([np.full(NF, x), np.zeros(NF), np.where(lev[:, gi] > .004, z + .022, -9.)], 1)}, np.arange(NF, dtype=np.float32))
    # Rohre (Kupfer, Bögen als Kugeln), Ausläufe, Ventil
    b = MB(); joints = []
    for p in PIPES:
        pts = pipe_pts(p)
        for (x0, z0), (x1, z1) in zip(pts, pts[1:]):
            if abs(z0 - z1) < 1e-6: b.box(min(x0, x1), max(x0, x1), -.035, .035, z0 - .035, z0 + .035)
            else: b.box(x1 - .035, x1 + .035, -.035, .035, min(z0, z1), max(z0, z1))
        joints += [pts[1]]; b.cyl(pts[2][0], 0, pts[2][1] - .06, pts[2][1], .05, .045, 16); b.cyl(pts[0][0] - p[2] * .02, 0, pts[0][1] - .05, pts[0][1] + .05, .05, n=16) if False else None
    bevel(ob('pipes', b.mesh('pipes', [copper])), .012)
    for x, z in joints: K.sphere('j', .05, copper, (x, 0, z))
    for p in PIPES:                                                    # Muffe am Glas
        x0, z0 = pipe_pts(p)[0]; c = MB(); c.cyl(0, 0, -.045, .045, .055, n=20); o = ob('muff', c.mesh('m', [brass], True), (x0 + p[2] * .02, 0, z0)); o.rotation_euler = (0, math.pi/2, 0)
    bp = [p for p in PIPES if p[5]][0]; (x0, z0), (x1, _) = pipe_pts(bp)[:2]; vx = (x0 + x1) / 2
    c = MB(); c.cyl(0, 0, -.07, .07, .07, n=20); o = ob('vbody', c.mesh('vb', [brass], True), (vx, 0, z0)); o.rotation_euler = (0, math.pi/2, 0)
    c = MB(); c.cyl(0, 0, 0, .14, .018, n=12); ob('vstem', c.mesh('vs', [brass], True), (vx, -.0, z0))
    w = MB()
    for k in range(4): a = k * math.pi / 2; w.box(-.012, .012, -.12, .12, -.012, .012) if k % 2 == 0 else w.box(-.12, .12, -.012, .012, -.012, .012)
    w.cyl(0, 0, -.015, .015, .13, n=28); w.cyl(0, 0, -.016, .016, .10, n=28)
    o = ob('vwheel', w.mesh('vw', [red]), (vx, 0, z0 + .15)); bevel(o, .006)
    # Hahn über Glas 1
    tz = T1 + GH + .55; b = MB(); b.box(-.05, .05, .28, .42, tz - .05, tz + .05); b.box(-.05, .05, -.05, .42, tz - .05, tz + .05); b.cyl(0, 0, tz - .16, tz - .05, .045, .04, 16)
    bevel(ob('tap', b.mesh('tap', [brass])), .01); c = MB(); c.cyl(0, 0, 0, .05, .07, n=6); ob('tapk', c.mesh('tk', [red], True), (0, .2, tz + .05))
    # Wasserstrahlen: Einheitslänge nach unten, z-Skalierung = Länge
    sm = MB(); sm.cyl(0, 0, -1, 0, .024, n=16); st_me = sm.mesh('stream', [blue], True)
    def stream(x, ztop, zsurf_fn, on):
        o = ob('s', st_me, (x, 0, ztop)); o.keyframe_insert('scale', frame=0); o.keyframe_insert('location', frame=0)
        Ls = np.zeros(NF); started = None
        for f in range(NF):
            if on[f]:
                started = f if started is None else started; Ls[f] = min(ztop - zsurf_fn(f), (f - started + 1) / FPS * 4.)
            else: started = None
        loc = np.stack([np.full(NF, x), np.zeros(NF), np.where(Ls > 0, ztop, -9.)], 1)
        fill(o, {'scale': np.stack([np.ones(NF), np.ones(NF), np.maximum(Ls, 1e-3)], 1), 'location': loc}, np.arange(NF, dtype=np.float32))
    tap_on = np.array([f['tap'] for f in S['F']]); stream(0., tz - .16, lambda f: T1 + .022 + lev[f, 0] * (GH - .03), tap_on)
    gidx = {g: i for i, g in enumerate(sorted(G))}
    for i, p in enumerate(PIPES):
        if p[5]: continue
        on = np.array([f['arr'][i] > 0 for f in S['F']]); sx, sz = pipe_pts(p)[2]; b_ = p[3]
        stream(sx, sz - .06, lambda f, b_=b_: G[b_][1] + .022 + lev[f, gidx[b_]] * (GH - .03), on)
    # Nummernschilder an den Böden
    fnt = bpy.data.fonts.load('/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'); white = mat('num', (.95, .94, .9), .4)
    import colorsys
    for g, (x, z) in G.items():
        hue = colorsys.hsv_to_rgb((g - 1) * .14, .8, .85); hue = tuple(c ** 2.2 for c in hue)
        b = MB(); b.box(-.17, .17, -.47, -.43, -.13, .09); o = ob('plate', b.mesh('pl', [mat(f'pl{g}', hue, .35, coat=.5)]), (x, 0, z - .06)); bevel(o, .015)
        cu = bpy.data.curves.new('n', 'FONT'); cu.body = str(g); cu.font = fnt; cu.size = .19; cu.extrude = .005; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.materials.append(white)
        t = ob('n', cu, (x, -.476, z - .08)); t.rotation_euler = (math.pi/2, 0, 0)
    # goldener Pfeil über dem Siegerglas
    win = S['win']; xw, zw = G[win]; REV = S['full'] + .3
    b = MB(); p = [(0, 0), (.2, .24), (.085, .24), (.085, .62), (-.085, .62), (-.085, .24), (-.2, .24)]; b.poly([(x, -.05, z) for x, z in p]); b.poly([(x, .05, z) for x, z in p[::-1]])
    for i in range(7): a, c2 = p[i], p[(i + 1) % 7]; b.poly([(a[0], .05, a[1]), (c2[0], .05, c2[1]), (c2[0], -.05, c2[1]), (a[0], -.05, a[1])])
    o = ob('arrow', b.mesh('arrow', [mat('gold', (1., .52, .02), .25, coat=.8)])); bevel(o, .012); t = np.arange(NF) / FPS - REV; u = np.clip(t / .55, 0, 1); u = 1 - (1 - u) ** 3
    top = zw + GH + .12; ax = xw - .2
    K.bake(o, np.stack([0 * t + ax, 0 * t - .2, np.where(t < 0, -9, top + (1 - u) * 3 + .05 * np.sin(np.maximum(t - .55, 0) * 7) * (t > .55))], 1))
    K.light(sun_az=238, sun_el=40)
    t = np.arange(NF) / FPS; L = lambda ts, vs: K.smooth(np.interp(t, ts, vs), 26); fw = S['full']
    az = np.radians(L([0, 4, 10, fw, 17.5], [250, 262, 276, 272, 268])); d = L([0, 1.0, 4.5, fw - .5, fw + 1.3, 17.5], [5.2, 5.4, 7.3, 7.1, 5.8, 5.6])
    zt = L([0, 1.0, 4.5, fw - .5, fw + 1.3], [3.75, 3.7, 2.45, 2.35, zw + .75]); zc = L([0, 4.5, fw - .5, fw + 1.3], [3.6, 2.5, 2.3, zw + 1.1]); xt = L([0, fw - .5, fw + 1.3], [0, 0, xw * .7])
    K.camera(np.stack([xt + d * np.cos(az), d * np.sin(az), zc], 1), np.stack([xt, 0 * t, zt], 1), 34, .0042); return K
def film(S, out):
    import post3d as P, glob
    fs = sorted(glob.glob(f'{DIR}/f/[0-9]*.png')); assert len(fs) == NF, f'{len(fs)} von {NF} Bildern fertig'
    win = S['win']; REV = S['full'] + .3
    def draw(T, i):
        t = i / FPS; a = 1 - P.ease((t - 5.2) / .5); T.text('WHICH GLASS', 540, 300, 104, a=a); T.text('FILLS FIRST?', 540, 412, 104, (120, 200, 255), a=a)
        r = P.ease((t - REV - .45) / .25)
        if r > 0: T.text(f'GLASS {win} WINS!', 540, 330, 120, (255, 209, 64), a=r, pop=.7 + .3 * r); T.text('Did you spot the red valve?', 540, 440, 46, a=r)
    m = P.Mix(DUR); m.bed('ambience/wind', .03, k=1, lp=700)
    m.add('water', START, .05, k=0, lp=1400)
    for te, kind, i in S['ev']:
        if kind == 'start' and te < DUR: m.add('water', te, .045, k=1, lp=1200, dur=4.0, fade=1.)
    m.add('ui/ding', REV + .5, .22, lp=2500); m.save(f'{DIR}/ton.wav'); P.video(fs, draw, f'{DIR}/ton.wav', out)
if __name__ == '__main__':
    os.makedirs(DIR, exist_ok=True); c = sys.argv[2]
    if c == 'sim':
        S = simulate(); pickle.dump(S, open(f'{DIR}/sim.pkl', 'wb')); print('Sieger', S['win'], 'voll bei', S['full'], 'Starts', [(round(t, 1), i) for t, k, i in S['ev'] if k == 'start'])
        for tt in (3, 6, 9, 12, 15): print(tt, [round(v, 2) for v in S['F'][int(tt * FPS)]['lv']])
    else:
        S = pickle.load(open(f'{DIR}/sim.pkl', 'rb'))
        if c == 'film': film(S, sys.argv[3])
        else: build(S).main(sys.argv[2:])
