"""Plinko in 3D: hölzerner Plinko-Turm auf dem Marktplatz, 'WHERE DO MOST LAND?'. Echte Physik (pymunk), zwei Schaufelräder lenken ab.
  python3 plinko3d.py ORDNER scan               Startwerte vergleichen (Gewinner klar, nicht die Mitte)
  python3 plinko3d.py ORDNER sim SEED           rechnen, sim.pkl speichern
  python3 plinko3d.py ORDNER still 0 200 …      Probebilder (RS=35 für klein)
  python3 plinko3d.py ORDNER frames 0 9999      alle Bilder, darf abbrechen und neu starten
  python3 plinko3d.py ORDNER film aus.mp4       Schrift, Ton, fertiges Video
"""
import sys, os, math, random, pickle, colorsys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..'))
FPS = 30; DUR = 17.5; NF = int(DUR * FPS); DIR = sys.argv[1]
XW, Z0, ZB, ZT, NB, R, N = 1.72, .75, 2.12, 4.95, 9, .072, 112       # halbe Breite, Boden, Fachoberkante, Oberkante, Fächer, Ballradius, Bälle
REVEAL = 14.2; DROP = 10.2
WHEELS = [(-.78, 3.62, 1.9), (.62, 4.02, 2.3)]                        # Mitte x, z, Drehtempo (rad/s): werfen nach rechts
def pegs():
    out = []
    for r in range(9):
        z = 4.72 - r * .285
        for k in range(-6, 7):
            x = (k + (r % 2) * .5) * .30
            if abs(x) < XW - .1 and all(math.hypot(x - a, z - b) > .43 for a, b, _ in WHEELS): out.append((x, z))
    return out
def simulate(seed):
    import pymunk
    rnd = random.Random(seed); S = 100.; sp = pymunk.Space(); sp.gravity = (0, -981); sp.iterations = 25; ev = []; now = [0.]
    def seg(a, b, r=1.5): s = pymunk.Segment(sp.static_body, (a[0] * S, a[1] * S), (b[0] * S, b[1] * S), r); s.elasticity = .25; s.friction = .4; s.collision_type = 3; sp.add(s)
    for x, z in pegs(): s = pymunk.Circle(sp.static_body, 2.4, (x * S, z * S)); s.elasticity = .45; s.friction = .2; s.collision_type = 2; sp.add(s)
    for sx in (-1, 1): seg((sx * XW, Z0 - .1), (sx * XW, 7.5)); seg((sx * XW, 5.45), (sx * .23, 5.02)); seg((sx * .23, 5.02), (sx * .23, 4.93))
    seg((-XW, Z0), (XW, Z0), 2)
    for k in range(1, NB): x = -XW + 2 * XW * k / NB; seg((x, Z0), (x, ZB), 1.3)
    wh = []
    for x, z, w in WHEELS:
        b = pymunk.Body(body_type=pymunk.Body.KINEMATIC); b.position = (x * S, z * S); b.angular_velocity = -w; sp.add(b)
        for q in range(4): c, d = math.cos(q * math.pi/2), math.sin(q * math.pi/2); s = pymunk.Segment(b, (0, 0), (c * 30, d * 30), 1.6); s.elasticity = .2; s.friction = .5; s.collision_type = 4; sp.add(s)
        wh.append(b)
    def hit(arb, space, data):
        if arb.is_first_contact and arb.total_impulse.length > 25: ev.append((now[0], arb.shapes[1].collision_type, arb.total_impulse.length))
    for c in (2, 3, 4): sp.on_collision(1, c, post_solve=hit)
    sub = 12; pre = 45; B = []; F = []; A = []
    for f in range(-pre, NF):
        for k in range(sub):
            now[0] = (f + k / sub) / FPS; t = now[0] + pre / FPS
            while len(B) < N and len(B) < t / (DROP + pre / FPS) * N:
                b = pymunk.Body(1, pymunk.moment_for_circle(1, 0, R * S)); b.position = (rnd.uniform(-60, 60), 590 + rnd.uniform(0, 12)); s = pymunk.Circle(b, R * S); s.elasticity = .35; s.friction = .3; s.collision_type = 1; sp.add(b, s); B.append(b)
            sp.step(1 / FPS / sub)
        if f >= 0: F.append([(b.position.x / S, b.position.y / S, b.angle) for b in B] + [(0, -9, 0)] * (N - len(B))); A.append([b.angle for b in wh])
    cnt = [0] * NB
    for x, z, _ in F[-1]:
        if Z0 - .1 < z < ZB + .1: cnt[min(NB - 1, max(0, int((x + XW) / (2 * XW) * NB)))] += 1
    return dict(F=np.array(F), A=np.array(A), cnt=cnt, ev=[e for e in ev if e[0] >= 0], seed=seed)
def build(S):
    import kit3d as K
    from kit3d import mat, MB, ob, bevel, M, bpy
    K.begin(DIR, np.arange(NF) / FPS); K.square(clear=[(-2.4, 2.4, -1, 1)])
    oak = mat('oak', rough=.4, coat=.35, build=K.wood_paint((.50, .27, .11))); dark = mat('walnut', rough=.35, coat=.5, build=K.wood_paint((.17, .075, .035))); brass = mat('brass', (.95, .62, .22), .22, 1.)
    navy = mat('navy', rough=.5, coat=.2, build=K.wood_paint((.035, .11, .17))); red = mat('red', rough=.35, coat=.5, build=K.wood_paint((.62, .05, .035)))
    hue = [colorsys.hsv_to_rgb(k * .82 / (NB - 1), .86, .88) for k in range(NB)]; hue = [tuple(c ** 2.2 for c in h) for h in hue]
    b = MB(); b.box(-XW - .06, XW + .06, .085, .16, .45, 5.75); bevel(ob('back', b.mesh('back', [navy])), .01)
    b = MB(); D0 = -.13                                                    # Rahmen und Standfuß
    for sx in (-1, 1): x = sx * (XW + .1); b.box(x - .085, x + .085, D0, .2, .0, 5.85); b.box(x - .13, x + .13, -.75, .85, 0, .16); b.box(x - .06, x + .06, -.09, .16, .1, .5)
    b.box(-XW - .02, XW + .02, D0 + .004, .196, Z0 - .30, Z0 - .02); bevel(ob('frame', b.mesh('frame', [oak])), .016)
    b = MB()
    for k in range(1, NB): x = -XW + 2 * XW * k / NB; b.box(x - .013, x + .013, -.085, .09, Z0 - .02, ZB)
    bevel(ob('div', b.mesh('div', [oak])), .005)
    b = MB()                                                               # Trichter
    for sx in (-1, 1):
        p, q = [(sx * XW, 5.45), (sx * .23, 5.02), (sx * .23, 4.93), (sx * XW, 5.36)], (-.09, .09)
        if sx > 0: p = p[::-1]
        for y, o in ((q[0], 1), (q[1], -1)): b.poly([(x, y, z) for x, z in p[::o]])
        for i in range(4): a, c = p[i], p[(i + 1) % 4]; b.poly([(a[0], q[1], a[1]), (c[0], q[1], c[1]), (c[0], q[0], c[1]), (a[0], q[0], a[1])])
    bevel(ob('funnel', b.mesh('funnel', [red])), .008)
    b = MB()                                                               # gestreiftes Dach
    for i in range(13):
        x0, x1 = -2.08 + i * .32, -2.08 + (i + 1) * .32; m = i % 2; b.poly([(x0, -.75, 5.92), (x1, -.75, 5.92), (x1, .1, 6.5), (x0, .1, 6.5)], m); b.poly([(x0, .1, 6.5), (x1, .1, 6.5), (x1, .7, 5.92), (x0, .7, 5.92)], m)
        n = 8; c = (x0 + x1) / 2
        b.poly([(x0, -.75, 5.92), (x0, -.75, 5.80)] + [(c - .16 * math.cos(math.pi * j / n), -.75, 5.80 - .10 * math.sin(math.pi * j / n)) for j in range(1, n)] + [(x1, -.75, 5.80), (x1, -.75, 5.92)], m)
    ob('roof', b.mesh('roof', [M['cloth2'], M['cloth']]))
    peg = MB(); peg.cyl(0, 0, -.09, .09, .024, n=20); peg.cyl(0, 0, .09, .102, .024, .012, 20); pm = peg.mesh('peg', [brass], True)
    for x, z in pegs(): o = ob('peg', pm, (x, 0, z)); o.rotation_euler = (math.pi/2, 0, 0)
    for i, (x, z, w) in enumerate(WHEELS):                                 # Schaufelräder
        b = MB(); b.box(-.30, .30, -.075, .075, -.016, .016); b.box(-.016, .016, -.075, .075, -.30, .30)
        o = ob('wheel', b.mesh('wheel', [red])); bevel(o, .006); h = ob('hub', pm, scale=1.); h.scale = (2.4, 2.4, 1.05); h.rotation_euler = (math.pi/2, 0, 0); h.location = (x, 0, z)
        a = -S['A'][:, i]; K.bake(o, np.tile([x, 0, z], (NF, 1)), np.stack([np.cos(a/2), 0*a, np.sin(a/2), 0*a], 1))
    fnt = bpy.data.fonts.load('/usr/share/fonts/opentype/inter/InterDisplay-Black.otf')
    win = int(np.argmax(S['cnt'])); white = mat('num', (.95, .94, .9), .4)
    for k in range(NB):                                                    # Nummernschilder
        x = -XW + 2 * XW * (k + .5) / NB; b = MB(); b.box(-.165, .165, -.165, D0 - .0, -.125, .125); o = ob('plate', b.mesh('plate', [mat(f'pl{k}', hue[k], .35, coat=.5)]), (x, 0, Z0 - .16)); bevel(o, .02)
        c = bpy.data.curves.new('n', 'FONT'); c.body = str(k + 1); c.font = fnt; c.size = .23; c.extrude = .006; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.materials.append(white); t = ob('n', c, (x, -.172, Z0 - .165)); t.rotation_euler = (math.pi/2, 0, 0)
    # goldener Pfeil fährt zur Auflösung auf das Siegerfach herunter
    b = MB(); p = [(0, 0), (.2, .24), (.085, .24), (.085, .62), (-.085, .62), (-.085, .24), (-.2, .24)]; b.poly([(x, -.05, z) for x, z in p]); b.poly([(x, .05, z) for x, z in p[::-1]])
    for i in range(7): a, c = p[i], p[(i + 1) % 7]; b.poly([(a[0], .05, a[1]), (c[0], .05, c[1]), (c[0], -.05, c[1]), (a[0], -.05, a[1])])
    o = ob('arrow', b.mesh('arrow', [mat('gold', (1., .52, .02), .25, coat=.8)])); bevel(o, .012); t = np.arange(NF) / FPS - REVEAL; xw = -XW + 2 * XW * (win + .5) / NB; u = np.clip(t / .55, 0, 1); u = 1 - (1 - u) ** 3
    top = Z0 + max(z for x, z, _ in S['F'][-1] if abs(x - xw) < .19) - Z0 + .14
    K.bake(o, np.stack([0 * t + xw, 0 * t - .34, np.where(t < 0, -9, top + (1 - u) * 3 + .07 * np.sin(np.maximum(t - .55, 0) * 7) * (t > .55))], 1))
    pal = [(.80, .03, .03), (1., .50, .02), (.05, .45, .10), (.03, .22, .80), (.90, .90, .88)]; kinds = []; base = K.sphere('ball', R, None).data
    for c in pal:
        def two(g, q, c=c): s = g.n('SeparateXYZ', {0: g.pos()}).outputs; g.set(q.inputs['Base Color'], g.mix(g.math('LESS_THAN', g.math('ABSOLUTE', s[2]), R * .28), K.rgb(*c), K.rgb(*((.93, .92, .88) if c[2] < .85 else (.05, .10, .3)))))
        me = base.copy(); me.materials.append(mat('b', c, .16, coat=.7, build=two)); kinds.append(me)
    bpy.data.objects.remove(bpy.data.objects['ball'])
    for i in range(N): P = S['F'][:, i]; a = -P[:, 2]; K.bake(ob('b', kinds[i % 5]), np.stack([P[:, 0], 0 * a, P[:, 1]], 1), np.stack([np.cos(a/2), 0*a, np.sin(a/2), 0*a], 1))
    K.light(sun_az=238, sun_el=40)
    t = np.arange(NF) / FPS; L = lambda ts, vs: K.smooth(np.interp(t, ts, vs), 26)
    az = np.radians(L([0, 5, 10, 14, 17.5], [246, 262, 279, 274, 270])); d = L([0, 1.2, 4, 12.5, 14.6, 17.5], [6.0, 6.4, 8.6, 8.4, 7.2, 7.0]); zt = L([0, 1.2, 4, 12.5, 14.6], [4.0, 3.9, 3.35, 3.1, 2.15]); zc = L([0, 4, 12.5, 14.6], [2.7, 2.3, 2.2, 2.0]); xt = L([0, 12.8, 14.6], [0, 0, xw * .22])
    K.camera(np.stack([xt + d * np.cos(az), d * np.sin(az), zc], 1), np.stack([xt, 0 * t, zt], 1), 34, .0042); return K
def film(S, out):
    import post3d as P, glob
    fs = sorted(glob.glob(f'{DIR}/f/[0-9]*.png')); assert len(fs) == NF, f'{len(fs)} von {NF} Bildern fertig'
    win = int(np.argmax(S['cnt'])); land = np.array([sum(1 for x, z, _ in f if Z0 - .1 < z < ZB) for f in S['F']])
    def draw(T, i):
        t = i / FPS; a = 1 - P.ease((t - 5.2) / .5); T.text('WHERE DO', 540, 300, 104, a=a); T.text('MOST LAND?', 540, 412, 104, (255, 209, 64), a=a)
        r = P.ease((t - REVEAL - .35) / .25)
        if t < REVEAL: T.pill(f'{land[i]} / {N}', 540, 225, a=P.ease((t - 5.8) / .3))
        elif r > 0: T.text(f'BIN {win + 1} WINS!', 540, 330, 120, (255, 209, 64), a=r, pop=.7 + .3 * r); T.text(f'{S["cnt"][win]} of {N} balls. Did you guess right?', 540, 440, 46, a=r)
    m = P.Mix(DUR); rng = random.Random(1); last = {}
    m.bed('ambience/wind', .035, k=1, lp=700)
    for te, ct, imp in sorted(S['ev']):
        b = round(te * 60)
        if last.get(b, 0) >= 2: continue
        last[b] = last.get(b, 0) + 1; g = min(1, imp / 500) ** .7
        if ct == 2: m.add('impact/wood', te, .10 * g, k=0, speed=round(rng.uniform(1.7, 2.6), 1), lp=2600, dur=.09)
        else: m.add('impact/wood', te, .16 * g, k=0, speed=round(rng.uniform(.9, 1.4), 1), lp=900, dur=.2)
    m.add('ui/ding', REVEAL + .5, .22, lp=2500); m.save(f'{DIR}/ton.wav'); P.video(fs, draw, f'{DIR}/ton.wav', out)
if __name__ == '__main__':
    os.makedirs(DIR, exist_ok=True); c = sys.argv[2]
    if c == 'scan':
        from multiprocessing import Pool
        with Pool(3) as p:
            for S in p.imap(simulate, range(1, 25)): q = sorted(S['cnt'])[::-1]; print(S['seed'], S['cnt'], 'in Fächern', sum(S['cnt']), 'Vorsprung', q[0] - q[1], flush=True)
    elif c == 'sim': S = simulate(int(sys.argv[3])); pickle.dump(S, open(f'{DIR}/sim.pkl', 'wb')); print(S['cnt'], len(S['ev']))
    else:
        S = pickle.load(open(f'{DIR}/sim.pkl', 'rb'))
        if c == 'film': film(S, sys.argv[3])
        else: build(S).main(sys.argv[2:])
