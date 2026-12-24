"""Saubere Riesengarage (Vorbild: Sammlerhalle, Bild von Ali, 24.12.2026): heller Glanzboden, gelbe Linien, gruene Saeulen mit gelbem Fuss, weisse Fachwerkdecke, Roehrenreihen, lange Autoreihen."""
from teile import *; from werk import stoffe
def baue(H):
    stoffe(H); S = lambda c, rau=.5, met=0, **x: dict(farbe=c, rau=rau, metall=met, **x)
    H.M.update({'glanzboden': S(0xb9bbba, .22, boden=1), 'wandweiss': S(0xd9dad6, .8), 'decke': S(0xc4c6c4, .85), 'fachwerk': S(0xd6d8d5, .6), 'saeule': S(0x1f4a38, .4, lack=1), 'fuss': S(0xe0b01e, .45, lack=1), 'linie': S(0xd9ae22, .45), 'sockel': S(0x6c7072, .7)}); H.M['roehre'] = dict(farbe=0xf8faff, licht=11., roehre=1)
    X0, X1, Z0, Z1, HH = -30., 20., -17., 17., 5.6; L, B = X1 - X0, Z1 - Z0; ex, ey, ez = (1, 0, 0), (0, 1, 0), (0, 0, 1); mx, mz = (-1, 0, 0), (0, 0, -1); P = PI / 2
    H.wand((X0, 0, Z1), ex, mz, L, B, 'glanzboden'); H.wand((X0, HH, Z0), ex, ez, L, B, 'decke', fein=.4)
    tor = lambda a: [(a - 2.2, 0, 4.4, 3.8)]
    for p, u, l, t in (((X0, 0, Z1), mz, B, 17.), ((X0, 0, Z0), ex, L, 41.), ((X1, 0, Z0), ez, B, 9.), ((X1, 0, Z1), mx, L, 12.)):
        n = np.cross(u, ey); p = np.array(p, float); u = np.array(u, float); ry = math.atan2(n[0], n[2]); H.wand(p, u, ey, l, HH, 'wandweiss', tor(t), .55); H.wand(p + u * (t - 2.2) - n * .06, u, ey, 4.4, 3.8, 'tor', fein=.6)
        with H.an(*(p + u * l / 2 + n * .02 + [0, .09, 0]), ry): H.box(0, 0, 0, l, .18, .03, 'sockel')
        for e in (-1, 1):
            with H.an(*(p + u * (t + e * 2.27) + n * .04 + [0, 1.95, 0]), ry): H.box(0, 0, 0, .14, 3.9, .14, 'fachwerk')
        with H.an(*(p + u * t + n * .04 + [0, 3.92, 0]), ry): H.box(0, 0, 0, 4.7, .24, .22, 'fachwerk')
    # Decke: Fachwerktraeger quer und laengs, Lampenreihen
    with H.an(g='huelle'):
        for x in np.arange(X0 + 5, X1, 5.0):
            for y in (HH - .12, HH - .72): H.box(x, y, zm(Z0, Z1), .10, .08, B, 'fachwerk', .004, 1, 2.)
            Z = np.arange(Z0, Z1 + .01, 1.7)
            for i in range(len(Z) - 1): a, b = (HH - .72, HH - .12) if i % 2 else (HH - .12, HH - .72); H.stab((x, a, Z[i]), (x, b, Z[i + 1]), .022, 'fachwerk', 6)
        for z in np.arange(Z0 + 2.1, Z1, 2.1): H.box((X0 + X1) / 2, HH - .06, z, L, .10, .06, 'fachwerk', .004, 1, 2.5)
        for z in (-14, -10.5, -5.2, 0, 5.2, 10.5, 14):
            for x in np.arange(X0 + 2.5, X1, 5.0): H.roehre(x, HH - 1.15, z, 2.4, True, HH - .3)
        H.rohr([(X0, HH - .5, -7.9), (X1, HH - .5, -7.9)], .06, 'lackrot'); H.rohr([(X0, HH - .42, 8.6), (X1, HH - .42, 8.6)], .16, 'alu', 16)
    for z in (-14, -10.5, -5.2, 0, 5.2, 10.5, 14): H.licht('AREA', 520, 0xf6f8ff, ((X0 + X1) / 2, HH - 1.2, z), (0, -1, 0), (.3, L - 2)); H.licht('AREA', 230, 0xf6f8ff, ((X0 + X1) / 2, HH - 1.05, z), (0, 1, 0), (.3, L - 2))
    for i, x in enumerate(np.arange(-25, 20, 10.)):
        for j, z in enumerate((-6.3, 6.3)):
            with H.an(x, 0, z, g=f's{i}{j}'): H.box(0, HH / 2, 0, .26, HH, .26, 'saeule', .012, 1, .8); H.box(0, .55, 0, .36, 1.1, .36, 'fuss', .02, 1); H.box(0, .015, 0, .5, .03, .5, 'stahl')
    H.M['linie']['flach'] = 1
    with H.an(g='huelle'):
        for z in (-4.6, 4.6): H.box((X0 + X1) / 2, .001, z, L - 2, .004, .12, 'linie', .0005, 1, .8)
        for z in (-1, 1): [H.box(x, .001, z * 7.6, .12, .004, 5.8, 'linie', .0005, 1, .8) for x in np.arange(X0 + 1.5, X1, 3.1)] if False else None
    A = ['mustang65', 'golf74', 'bmw75', 'g79', 'mini59', 'fj40', 'civic73', 'bmw24', 'golf24', 'civic25', 'lc250', 'g25', 'mustang24']; F = ['rot', 'weiss', 'dunkelblau', 'schwarz', 'gruen', 'silber', 'gelb', 'schwarz', 'silber', 'weiss', 'sand', 'grau', 'rot', 'beige', 'silber', 'dunkelblau']; n = 0
    for z, ry, x0 in ((-8.2, -P - .35, -26.), (8.2, P + .35, -26.), (-13.9, -P, -27.), (13.9, P, -27.)):
        for i in range(14):
            x = x0 + i * 3.35; m = A[(n * 5 + (z > 0) * 2) % 13]; f = F[(n * 7 + 3) % 16]; n += 1
            if x > X1 - 2.5: continue
            v = 2.35 * (1 if z < 0 else -1) * (-1 if abs(z) > 10 else 1) * 0 
            with H.an(g=f'a{n}'): c, q = math.cos(ry), -math.sin(ry); k = 1.25; H.auto(m, x + c * k, 0, z + q * k, ry, 'lack_' + f, 'auto_white' if m in ('mini59', 'fj40') else None)
    H.extra.update(boden=[X0, X1, Z0, Z1], oel=[], leute=[['stand', -5.6, -3.6, .4], ['bend', -9.6, 5.0, -P], ['walk', -13.0, 1.6, .2], ['stand', 4.0, -5.2, 1.9]])
def zm(a, b): return (a + b) / 2
