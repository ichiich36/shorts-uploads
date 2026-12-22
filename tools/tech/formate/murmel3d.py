"""Murmel-Meisterschaft in 3D: 'WHO WINS THE CUP?' – ein 9 m hoher Murmelturm aus Holz auf dem Marktplatz.
Die 6 Bälle der Saison (tech_season.json) rollen sechs Zickzack-Rampen hinunter, über Messingnoppen und an zwei
drehenden roten Paddeln vorbei. Physik aus murmel.py (pymunk, 2D in der Turmebene), Bild in 3D, Kamera fährt mit dem Führenden.
  python3 murmel3d.py ORDNER scan               Startwerte vergleichen
  python3 murmel3d.py ORDNER sim SEED           rechnen, sim.pkl
  python3 murmel3d.py ORDNER still 0 200 …      Probebilder (RS=35 SPP=4)
  python3 murmel3d.py ORDNER frames 0 9999      alle Bilder
  python3 murmel3d.py ORDNER film aus.mp4       Schrift, Ton, Video
"""
import sys, os, math, random, pickle, json
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..')); sys.path.insert(0, HERE)
FPS = 30; DUR = 17.5; NF = int(DUR * FPS); DIR = sys.argv[1]
PX = 250.; YB = 3080.                                   # Pixel → Meter, Bodenlinie in Pixeln
SEASON = json.load(open(os.path.join(HERE, '..', '..', '..', 'tech_season.json')))
CAST = [(c['name'], tuple(v / 255 for v in c['color'])) for c in SEASON['cast']]
def X(x): return (x - 540) / PX
def Z(y): return (YB - y) / PX
def simulate(seed):
    import murmel as M
    D = M.simulate(seed)
    F = np.array([[(X(x), Z(y), a) for x, y, a in f['b']] for f in D['frames']][:NF])
    P = np.array([[(X(x), Z(y), a) for x, y, a in f['p']] for f in D['frames']][:NF])
    return dict(F=F, P=P, done=D['done'], ev=D['events'], ramps=[((X(a[0]), Z(a[1])), (X(b[0]), Z(b[1]))) for a, b in D['ramps']],
                bumps=[(X(x), Z(y)) for x, y in D['bumps']], finish=Z(D['finish']), R=M.R / PX, seed=seed)
def build(S):
    import kit3d as K
    from kit3d import mat, MB, ob, bevel, M, bpy
    K.begin(DIR, np.arange(NF) / FPS); K.square(clear=[(-2.6, 2.6, -1.2, 1.2)])
    oak = mat('oak', rough=.4, coat=.35, build=K.wood_paint((.50, .27, .11))); dark = mat('walnut', rough=.35, coat=.5, build=K.wood_paint((.17, .075, .035)))
    brass = mat('brass', (.95, .62, .22), .22, 1.); red = mat('red', rough=.35, coat=.5, build=K.wood_paint((.62, .05, .035)))
    navy = mat('navy', rough=.5, coat=.2, build=K.wood_paint((.035, .11, .17))); glass = mat('glas', (.85, .93, 1.), .03, Alpha=.06)
    R = S['R']; top = max(max(a[1], b[1]) for a, b in S['ramps']) + .9; HW = 2.16
    b = MB(); b.box(-HW - .05, HW + .05, R + .02, R + .1, .15, top); bevel(ob('back', b.mesh('back', [navy])), .01)
    b = MB()                                                            # Rahmen, Füße
    for sx in (-1, 1): x = sx * (HW + .1); b.box(x - .09, x + .09, -R - .12, R + .14, 0, top + .1); b.box(x - .14, x + .14, -.8, .9, 0, .16)
    b.box(-HW - .1, HW + .1, -R - .12, R + .14, top, top + .14); bevel(ob('frame', b.mesh('frame', [oak])), .016)
    b = MB(); g = MB()                                                  # Rampen: Brett + Leisten vorn/hinten
    for (x0, z0), (x1, z1) in S['ramps']:
        L = math.hypot(x1 - x0, z1 - z0); a = math.atan2(z1 - z0, x1 - x0); cx, cz = (x0 + x1) / 2, (z0 + z1) / 2
        for y0, y1, t0, t1, mb in ((-R - .03, R + .03, -.03, .032, b), (-R - .06, -R - .03, -.03, .075, b), (R + .03, R + .06, -.03, R * 1.1, b)):
            q = MB(); q.box(-L / 2, L / 2, y0, y1, t0, t1)
            for v in q.v:
                vx, vy, vz = v; mb.v.append((cx + vx * math.cos(a) - vz * math.sin(a), vy, cz + vx * math.sin(a) + vz * math.cos(a)))
            n0 = len(mb.v) - len(q.v); mb.f += [[i + n0 for i in f] for f in q.f]; mb.m += q.m
    bevel(ob('ramps', b.mesh('ramps', [oak])), .008)
    stud = MB(); stud.cyl(0, 0, -R - .03, R + .03, .036, n=20); sm = stud.mesh('stud', [brass], True)
    for x, z in S['bumps']: o = ob('stud', sm, (x, 0, z)); o.rotation_euler = (math.pi / 2, 0, 0)
    for i in range(S['P'].shape[1]):                                     # Paddel
        p = MB(); p.box(-85 / PX, 85 / PX, -R, R, -10 / PX, 10 / PX); o = ob('pad', p.mesh('pad', [red])); bevel(o, .01)
        h = ob('hub', sm, (S['P'][0, i, 0], 0, S['P'][0, i, 1])); h.rotation_euler = (math.pi / 2, 0, 0); h.scale = (1.6, 1.6, 1.1)
        a = -S['P'][:, i, 2]; K.bake(o, np.stack([S['P'][:, i, 0], np.zeros(NF), S['P'][:, i, 1]], 1), np.stack([np.cos(a / 2), 0 * a, np.sin(a / 2), 0 * a], 1))
    # Ziel: Boden mit Schachbrett-Streifen und goldener Pokal
    fz = S['finish']; flo = Z(3040) + .032; b = MB(); w = MB()
    for k in range(18):
        x0 = -HW + k * 2 * HW / 18; (b if k % 2 == 0 else w).box(x0, x0 + 2 * HW / 18, -R - .2, R + .06, flo - .06, flo)
    ob('chk', b.mesh('chk', [mat('blk', (.02, .02, .02), .4)])); ob('chkw', w.mesh('chkw', [mat('wht', (.9, .9, .88), .4)]))
    gold = mat('gold', (1., .62, .1), .2, 1.)
    cup = MB(); cup.cyl(0, 0, 0, .05, .16, .14, 32); cup.cyl(0, 0, .05, .25, .04, .035, 20); cup.cyl(0, 0, .25, .32, .06, .2, 32); cup.cyl(0, 0, .32, .55, .2, .26, 32)
    o = ob('cup', cup.mesh('cup', [gold], True), (HW + .55, -.2, 0));
    # Bälle in Saisonfarben, mit weißem Band
    base = K.sphere('ball', R, None).data; kinds = []
    for name, c in CAST:
        cc = tuple(v ** 2.2 for v in c)
        def band(gn, q, cc=cc): s = gn.n('SeparateXYZ', {0: gn.pos()}).outputs; gn.set(q.inputs['Base Color'], gn.mix(gn.math('LESS_THAN', gn.math('ABSOLUTE', s[2]), R * .22), K.rgb(*cc), K.rgb(.95, .94, .9)))
        me = base.copy(); me.materials.append(mat(name, cc, .15, coat=.8, build=band)); kinds.append(me)
    bpy.data.objects.remove(bpy.data.objects['ball'])
    F = S['F']
    for k in range(6):
        P = F[:, k]; a = -P[:, 2]; K.bake(ob('b', kinds[k]), np.stack([P[:, 0], np.zeros(NF), P[:, 1]], 1), np.stack([np.cos(a / 2), 0 * a, np.sin(a / 2), 0 * a], 1))
    # Pfeil über dem Sieger
    d = S['done']; win = min(d, key=d.get); tw = d[win]
    b = MB(); p = [(0, 0), (.16, .19), (.07, .19), (.07, .5), (-.07, .5), (-.07, .19), (-.16, .19)]; b.poly([(x, -.04, z) for x, z in p]); b.poly([(x, .04, z) for x, z in p[::-1]])
    for i in range(7): a_, c_ = p[i], p[(i + 1) % 7]; b.poly([(a_[0], .04, a_[1]), (c_[0], .04, c_[1]), (c_[0], -.04, c_[1]), (a_[0], -.04, a_[1])])
    o = ob('arrow', b.mesh('arrow', [mat('goldp', (1., .52, .02), .25, coat=.8)])); bevel(o, .01)
    t = np.arange(NF) / FPS - tw - .3; u = 1 - (1 - np.clip(t / .5, 0, 1)) ** 3; wx = F[:, win, 0]; wz = F[:, win, 1]
    K.bake(o, np.stack([wx, 0 * t - .25, np.where(t < 0, -9, wz + R + .1 + (1 - u) * 2.5 + .04 * np.sin(np.maximum(t - .5, 0) * 7) * (t > .5))], 1))
    K.light(sun_az=238, sun_el=40)
    # Kamera: folgt dem Führenden (tiefster Ball, der noch nicht im Ziel ist), weich
    tt = np.arange(NF) / FPS
    lead = np.array([min([F[f, k, 1] for k in range(6) if not (k in d and d[k] < tt[f] - .8)] or [fz]) for f in range(NF)])
    zt = np.maximum(lead, flo + 1.1); zt = np.where(tt > tw + .2, flo + 1.1, zt); zt = K.smooth(zt, 24); zt = K.smooth(zt, 12)
    L = lambda ts, vs: K.smooth(np.interp(tt, ts, vs), 26)
    az = np.radians(L([0, 6, 12, 17.5], [258, 266, 278, 272])); dd = L([0, 2, tw - .5, tw + 1.2, 17.5], [6.6, 7.6, 7.6, 6.3, 6.1]); xt = L([0, tw - .5, tw + 1.2], [0, 0, F[min(NF - 1, int(tw * FPS)), win, 0] * .5])
    K.camera(np.stack([xt + dd * np.cos(az), dd * np.sin(az), zt + .9], 1), np.stack([xt, 0 * tt, zt], 1), 34, .0042); return K
def film(S, out):
    import post3d as P, glob
    fs = sorted(glob.glob(f'{DIR}/f/[0-9]*.png')); assert len(fs) == NF, f'{len(fs)} von {NF} Bildern fertig'
    d = S['done']; win = min(d, key=d.get); tw = d[win]; nm, col = CAST[win]; c255 = tuple(int(v * 255) for v in col)
    def draw(T, i):
        t = i / FPS; a = 1 - P.ease((t - 5.2) / .5); T.text('WHO WINS', 540, 300, 104, a=a); T.text('THE CUP?', 540, 412, 104, (255, 209, 64), a=a)
        r = P.ease((t - tw - .45) / .25)
        if r > 0: T.text(f'{nm} WINS!', 540, 330, 120, c255, a=r, pop=.7 + .3 * r); T.text('Who was your pick?', 540, 440, 46, a=r)
    m = P.Mix(DUR); rng = random.Random(1); last = {}
    m.bed('ambience/wind', .035, k=1, lp=700)
    for te, ct, imp in sorted(S['ev']):
        if te >= DUR: continue
        b = round(te * 40)
        if last.get(b, 0) >= 2: continue
        last[b] = last.get(b, 0) + 1; g = min(1, imp / 900) ** .7
        m.add('impact/wood', te, .14 * g, k=0, speed=round(rng.uniform(1.1, 1.8), 1), lp=1400, dur=.15)
    m.add('ui/ding', tw + .5, .22, lp=2500); m.add('crowd/cheer', tw + .6, .05, k=0, lp=1800, dur=2.5, fade=1.)
    m.save(f'{DIR}/ton.wav'); P.video(fs, draw, f'{DIR}/ton.wav', out)
if __name__ == '__main__':
    os.makedirs(DIR, exist_ok=True); c = sys.argv[2]
    if c == 'sim': S = simulate(int(sys.argv[3])); pickle.dump(S, open(f'{DIR}/sim.pkl', 'wb')); d = S['done']; print([(CAST[k][0], round(d[k], 2)) for k in sorted(d, key=d.get)])
    else:
        S = pickle.load(open(f'{DIR}/sim.pkl', 'rb'))
        if c == 'film': film(S, sys.argv[3])
        else: build(S).main(sys.argv[2:])
