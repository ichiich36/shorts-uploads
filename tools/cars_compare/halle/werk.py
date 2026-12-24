"""Grosse Werkstatthalle (Vorbild: Diorama-Bild von Ali, 24.12.2026): Ziegel und Wellblech, Hebebuehnen, Paletten, Werkzeugwaende, Tore, viele Fahrzeuge."""
from teile import *
def stoffe(H):
    T = lambda n, k, c=0xffffff, **x: dict(farbe=c, tex=n, kachel=k, **x); S = lambda c, rau=.5, met=0, **x: dict(farbe=c, rau=rau, metall=met, **x)
    H.M.update({
        'boden': T('concrete_floor_worn_001', 3.2, 0xf2f4f8, rau=.62, boden=1, hell=1.0, mittel=(.27, .27, .27)), 'ziegel': T('red_brick_03', 2.2, 0xf0dccb, rau=.95, mittel=(.17, .085, .06)), 'blech': T('box_profile_metal_sheet', 2.6, 0xffffff, grau=0x767c80, rau=.55, metall=.3, mittel=(.19, .20, .21)), 'dach': T('corrugated_iron', 2.4, 0xb8bcc0, rau=.7, metall=.2, mittel=(.14, .15, .15)), 'tor': T('painted_metal_shutter', 1.6, 0xd8dad8, rau=.5, metall=.2, mittel=(.32, .34, .36)), 'sockel': S(0x4a4d4e, .8),
        'holz': T('raw_plank_wall', 2.6, 0xa9a7a4, rau=.85, brett=1, mittel=(.36, .24, .13)), 'latte': T('raw_plank_wall', 2.2, 0xc9ccd0, rau=.8, brett=1, mittel=(.48, .32, .16)), 'bank': T('wood_planks', 1.6, 0xc9a883, rau=.7, brett=1, mittel=(.22, .13, .07)), 'pappe': S(0x967a58, .95), 'klebeband': S(0xc9ae7c, .4),
        'gummi': S(0x1b1c1e, .85), 'gummimatte': S(0x222426, .8), 'schwarz': S(0x1c1e20, .55), 'stahl': S(0x8d9398, .38, .85), 'chrom': S(0xd6dade, .18, 1), 'alu': S(0xb9bec2, .35, .8), 'messing': S(0xb08a45, .3, .9), 'riffel': S(0x777d82, .5, .7), 'lochblech': S(0x7f868a, .6, .2, loch=1), 'griff': S(0x9c6a3a, .6),
        'lackrot': S(0x7c1c16, .38, 0, lack=1), 'lackblau': S(0x234468, .42, 0, lack=1), 'lackgelb': S(0xbf8c1a, .45, 0, lack=1), 'lackgrau': S(0x5d666c, .5, .1), 'stahlgruen': S(0x47554f, .55, .1), 'weiss': S(0xdedfda, .5), 'kunstblau': S(0x2a6db4, .5), 'signal': S(0xd85a1c, .6), 'papier': S(0xe8e2d2, .9),
        'rahmen': S(0x3c4245, .6, .2), 'fensterglas': dict(farbe=0xe8f1fa, licht=1.7, fenster=1, durch=1), 'roehre': dict(farbe=0xf4f6ff, licht=9., roehre=1), 'draussen': dict(farbe=0xf3f1ea, licht=2.2, fenster=1, durch=1), 'autoglas': S(0x10151a, .06, 0, glas=1) })
    for n, c in dict(silber=0xb4b9bd, schwarz=0x101214, weiss=0xe9eaea, rot=0x6e100d, dunkelblau=0x15264a, gruen=0x24392c, sand=0xb29468, grau=0x4d5358, beige=0xc9bb9b, oliv=0x55583c, gelb=0xc8960f, blaugrau=0x5a6b78).items(): H.M['lack_' + n] = S(c, .30, 0, auto=1)
    for n, c, r, m in (('black', 0x0f1011, .5, 0), ('gloss', 0x0a0b0c, .25, 0), ('clad', 0x1b1c1e, .72, 0), ('rubber', 0x17181a, .85, 0), ('seam', 0x07080a, .9, 0), ('dark', 0x1d1f22, .6, .3), ('interior', 0x2a2420, .8, 0), ('steel', 0xb9bcbd, .38, .75), ('alu', 0xc3c6c9, .3, .9), ('gun', 0x55585c, .35, .85), ('chrome', 0xe8eaec, .1, 1), ('silver', 0xa9adb0, .42, .6), ('cast', 0x7b7f83, .55, .7), ('spring', 0x2f3338, .5, .6), ('amber', 0xd07810, .3, 0), ('red', 0x9a130d, .3, 0), ('lens', 0xdfe4e6, .12, .5), ('led', 0xf0f0f0, .3, 0), ('white', 0xe6e4dc, .4, 0), ('blau', 0x1c69c4, .4, 0)): H.M['auto_' + n] = S(c, r, m)
    for n, c, r, m in (('castold', 0x5b4a42, .6, .4), ('castneu', 0x8a8f92, .5, .6), ('dark', 0x24262a, .5, .4), ('alu2', 0xa9aeb2, .4, .7), ('copper', 0xa8683c, .4, .8), ('bluepaint', 0x2c5a8c, .4, 0), ('black', 0x141517, .6, 0), ('rust', 0x7a4a30, .8, .2), ('brass2', 0xb59a5a, .35, .8), ('brass', 0xb59a5a, .35, .8), ('cut', 0x7a7d80, .6, .5), ('oil', 0x2a1c0c, .3, 0), ('fuel', 0x9a7a30, .3, 0), ('paper', 0xd0c4a0, .9, 0)): H.M['motor_' + n] = S(c, r, m)
def baue(H):
    stoffe(H); X0, X1, Z0, Z1, HB, HW, HF = -17., 18., -13., 15., 2.9, 7.2, 10.0; L, B = X1 - X0, Z1 - Z0
    ex, ey, ez = (1, 0, 0), (0, 1, 0), (0, 0, 1); mx, mz = (-1, 0, 0), (0, 0, -1)
    H.wand((X0, 0, Z1), ex, mz, L, B, 'boden', fein=1.0)
    # Tore und Fensterbaender: (Mitte entlang der Wand, Breite, Hoehe)
    def seite(p, u, l, tore, fen, zu=()):
        """Wand mit Ziegelsockel, Wellblech, Toren und Fensterband"""
        p = np.asarray(p, float); u = np.asarray(u, float); n = np.cross(u, ey); lt = [(a - b / 2, 0, b, 4.4) for a, b in tore]; lf = [(a - b / 2, 4.75, b, 1.65) for a, b in fen]
        H.wand(p, u, ey, l, HB, 'ziegel', [(a, b, c, HB) for a, b, c, d in lt], .8); H.wand(p + [0, HB, 0], u, ey, l, HW - HB, 'blech', [(a, 0, c, 4.4 - HB) for a, b, c, d in lt] + [(a, b - HB, c, d) for a, b, c, d in lf], .55)
        ry = math.atan2(n[0], n[2]); q = lambda a, y, t=0: p + u * a + [0, y, 0] + n * t
        with H.an(0, 0, 0, g='huelle'):
            m = lambda a, y, t, w, h, d, k, f=.006: _an(H, q(a, y, t), ry, w, h, d, k, f)
            m(l / 2, HB, .04, l, .12, .10, 'rahmen'); m(l / 2, .14, .03, l, .28, .06, 'sockel')
            for a, b in tore: [m(a + e * (b / 2 + .06), 2.25, .07, .16, 4.5, .20, 'rahmen') for e in (-1, 1)]; m(a, 4.55, .12, b + .28, .42, .34, 'rahmen', .02)
            for a, b in fen:
                [m(a, y, .02, b + .12, .09, .14, 'rahmen') for y in (4.72, 6.44)]; m(a, 5.58, .01, b, .045, .06, 'rahmen', .003); k = round(b / .8); [m(a - b / 2 + i * b / k, 5.58, .01, .09 if i in (0, k) else .045, 1.70, .08, 'rahmen', .003) for i in range(k + 1)]
        for a, b in fen: H.wand(q(a - b / 2, 4.75, -.12), u, ey, b, 1.65, 'fensterglas', fein=.12); H.licht('AREA', 46 * b * 1.65, 0xdde9fb, q(a, 5.57, .10), n - np.array([0, .25, 0]), (b, 1.6))
        for i, (a, b) in enumerate(tore):
            auf = 2.9 if i in zu else 0.
            H.wand(q(a - b / 2, auf, -.05), u, ey, b, 4.4 - auf, 'tor', fein=.7); 
            if auf: H.wand(q(a - b / 2, 0, -2.2), u, ey, b, auf, 'draussen', fein=.12); H.licht('AREA', 60 * b * auf, 0xf3f1ea, q(a, auf / 2, -.02), n, (b, auf)); 
            with H.an(*q(a, auf + .05, -.03), ry): H.box(0, 0, 0, b, .10, .06, 'schwarz')
        return q
    r = seite((X0, 0, Z1), mz, B, [(B / 2 + 1.0, 4.2)], [(5.2, 6.4), (13.0, 5.6), (21.5, 6.4)])      # hinten (x = X0), schaut nach +x
    l = seite((X0, 0, Z0), ex, L, [(27.5, 4.2)], [(5, 6.4), (13, 6.4), (21, 6.4), (30, 6.4)], (0,))      # links (z = Z0), schaut nach +z
    v = seite((X1, 0, Z0), ez, B, [(9.0, 4.6), (18.6, 4.6)], [(4.6, 5.6), (13.8, 4.8), (23, 5.6)], (0,)); k = seite((X1, 0, Z1), mx, L, [(8, 4.2)], [(5, 6.4), (13, 6.4), (21, 6.4), (30, 6.4)])
    # Giebel und Dach
    zm = (Z0 + Z1) / 2; sch = math.hypot(B / 2, HF - HW); 
    for x, u, a in ((X0, mz, Z1), (X1, ez, Z0)):
        P = np.array([[x, HW, a], [x, HW, 2 * zm - a], [x, HF, zm]]); H.waende.append(dict(P=P, U=np.array([[0, 0], [1, 0], [.5, 1.]]), T=np.array([[0, 0], [B, 0], [B / 2, HF - HW]]) / 2.6, F=np.array([[0, 1, 2]]), n=np.cross(u, ey), w=B, h=HF - HW, mat='blech', g='huelle', fein=.4))
    d = np.array([0, HF - HW, B / 2]) / sch; ol = [(3 + i * 7, sch * .40, 2.6, 2.6) for i in range(5)]
    H.wand((X0, HW, Z0), d * [1, 1, 1], ex, sch, L, 'dach', [(b, a, d_, c) for a, b, c, d_ in ol], .4); d2 = d * [1, 1, -1]; H.wand((X0, HW, Z1), ex, d2, L, sch, 'dach', [(a, b, c, d_) for a, b, c, d_ in ol], .4)
    for e, D, z in ((1, d, Z0), (-1, d2, Z1)):
        for a, b, c, h in ol: p = np.array([X0 + a, HW, z]) + D * b + [0, .1, 0]; (H.wand(p, D, ex, h, c, 'fensterglas', fein=.12) if e > 0 else H.wand(p, ex, D, c, h, 'fensterglas', fein=.12)); H.licht('AREA', 42 * c * h, 0xe6eefb, np.array([X0 + a + c / 2, HW, z]) + D * (b + h / 2) - [0, .1, 0], (0, -1, 0), (c, h))
    with H.an(g='huelle'):
        for i in range(8): x = X0 + .02 + i * (L - .04) / 7; H.binder(x, Z0, Z1, HW - .35, HF - .06, 'stahlgruen', 14); [H.traeger((x, 0, z), (x, HW - .1, z), .24, 'stahlgruen') for z in (Z0 + .16, Z1 - .16)]
        for z in (Z0 + 3.5, Z0 + 7, zm, Z1 - 7, Z1 - 3.5): y = HW + (HF - HW) * (1 - abs(z - zm) / (B / 2)) - .05; H.stab((X0, y, z), (X1, y, z), .05, 'stahlgruen', 6)
        for x in (-13.5, -9.5, -5.5, -1.5, 2.5, 6.5, 11, 15):
            for z in (-9.5, -4.6, 0.8, 6.2, 11):
                with H.an(g=f'lampe{x}_{z}'): H.roehre(x, 5.6, z, 1.5, True, HW - .35)
        [H.rohr([(X0 + .3, 6.75 + i * .12, Z0 + .28), (X1 - .3, 6.75 + i * .12, Z0 + .28)], .04, m) for i, m in enumerate(('stahl', 'lackrot'))]; H.rohr([(X0 + .28, 6.7, Z0 + .3), (X0 + .28, 6.7, Z1 - .3)], .055, 'stahl')
        for z in (-9.2, 5.0, 11.3): H.rohr([(X0 + .28, 6.7, z), (X0 + .28, 3.0, z)], .025, 'stahl')
    for z in (-9.5, -4.6, 0.8, 6.2, 11): H.licht('AREA', 1150, 0xffefd8, (.5, 5.5, z), (0, -1, 0), (.25, 30), laengs=False)
    SD = (.62, -.50, .42); H.licht('SUN', 9.5, 0xffe2b8, dir=SD, winkel=.02)
    H.extra['sonne'] = dict(dir=SD, fenster=[[[X0, 0, Z1 - (a - b / 2)], [0, 0, -1], b, 4.8, 6.35] for a, b in ((5.2, 6.4), (13.0, 5.6), (21.5, 6.4))] + [[[X0 + a - b / 2, 0, Z0], [1, 0, 0], b, 4.8, 6.35] for a, b in ((5, 6.4), (13, 6.4), (21, 6.4), (30, 6.4))])
    P = PI / 2
    # ---------- hinten: Buehnen, Werkbaenke, Werkzeugwaende ----------
    with H.an(g='b1'): H.buehne2(-9.3, -3.1, 1.75, m='lackgrau')
    with H.an(g='b1'): H.auto('bmw75', -7.95, 1.80, -3.1, 0, 'lack_schwarz')
    with H.an(g='b2'): H.buehne2(-9.0, 2.6, 1.55, m='lackgrau'); H.auto('mustang65', -7.55, 1.60, 2.6, 0, 'lack_rot')
    with H.an(g='h1'): H.werkbank(X0 + .55, -7.6, 0, 2.8); H.lochwand(X0 + .05, 1.25, -7.6, 0, 2.9, 1.3); H.werkzeugwagen(X0 + .55, -5.2, 0); H.bild('racing', X0 + .06, 3.6, -7.6, 1.5, 1.0, P, 'rahmen')
    with H.an(g='h2'): H.werkbank(X0 + .55, 5.4, 0, 2.6); H.lochwand(X0 + .05, 1.25, 5.3, 0, 3.0, 1.3); H.werkzeugwagen(X0 + .55, 7.4, 0, 'lackblau'); H.bild('service', X0 + .06, 3.6, 5.3, 1.7, .95, P, 'rahmen'); H.regal(X0 + .40, 9.3); H.regal(X0 + .40, 11.5); H.gasflaschen(X0 + .5, 3.4)
    with H.an(g='h3'): H.reifenstapel(X0 + .8, -10.2, 5); H.reifenstapel(X0 + 1.5, -10.6, 4); H.reifenstapel(X0 + .85, -11.0, 5, .34); H.regal(X0 + 3.6, Z0 + .40, -P, 2.6)
    with H.an(g='m1'): H.motorstaender(-6.3, .15, .5); H.wanne(-6.1, .75); H.werkzeugwagen(-6.0, -1.35, .25, 'lackrot', False)
    with H.an(g='m2'): H.palette(-11.9, 0, .2, .2); H.motor('m10', -11.9, .62, .2, .9, 1.0); H.hocker(-11.0, .9); H.fass(-13.0, -.6); H.fass(-13.1, .1, 'lackrot'); H.fass(-12.5, 1.0, 'lackgrau')
    # ---------- linke Wand ----------
    with H.an(g='l1'): H.werkbank(-10.6, Z0 + .55, -P, 2.8); H.lochwand(-10.6, 1.25, Z0 + .05, -P, 3.0, 1.3); H.werkzeugwagen(-8.4, Z0 + .5, -P); H.werkzeugwagen(-7.2, Z0 + .5, -P, 'lackrot'); H.bild('oel', -8.0, 3.5, Z0 + .06, 1.2, 1.0, 0, 'rahmen')
    with H.an(g='l2'): H.klo(-5.3, -11.6, -P + .12); H.feuerloescher(-6.35, Z0 + .3); H.leiter(-6.1, Z0 + 1.1, P)
    with H.an(g='l3'): H.auto('fj40', -1.2, 0, -8.6, .55, 'lack_oliv', 'auto_white')
    with H.an(g='l4'): H.regal(-3.0, Z0 + .40, -P, 2.4); H.regal(-.4, Z0 + .40, -P, 2.4); H.lochwand(2.6, 1.25, Z0 + .05, -P, 3.0, 1.3); H.werkbank(2.6, Z0 + .55, -P, 2.8)
    with H.an(g='l5'): H.reifenstapel(-3.9, -6.9, 4); H.reifenstapel(-4.5, -7.4, 5, felge='alu'); H.reifenstapel(-3.95, -7.7, 3); H.reifen(-3.3, .32, -7.1, achse=(.3, .15, 1), felge='alu')
    with H.an(g='l6'): H.auto('g79', 8.9, 0, -9.0, -.35, 'lack_sand')
    # ---------- Paletten, Kisten, Kleinkram ----------
    with H.an(g='p1'):
        H.palette(-3.9, 0, 4.9, .15)
        with H.an(-3.9, .145, 4.9, .15): H.kiste(-.27, 0, 0, .58, .55, .74); H.kiste(.31, 0, 0, .52, .72, .74); H.kiste(-.25, .56, .02, .55, .42, .66, .08)
        H.palette(-5.6, 0, 6.6, -.3); [H.palette(-5.6 + H.r(-.02, .02), .145 * (i + 1), 6.6 + H.r(-.02, .02), -.3 + H.r(-.04, .04)) for i in range(6)]
    with H.an(g='p2'): H.palette(-12.6, 0, 7.0, .5); H.kiste(-12.6, .15, 7.0, 1.1, .9, .75, .5); H.palette(-12.2, 0, 9.0, -.2); [H.karton(-12.2 + (i % 2 - .5) * .56, .15 + .4 * (i // 4), 9.0 + ((i // 2) % 2 - .5) * .42, .52, .38, .40, -.2 + H.r(-.05, .05)) for i in range(7)]
    with H.an(g='p3'): H.wagenheber(-4.4, 2.6, 2.6); H.bock(-5.0, 1.6); H.bock(-4.7, 1.95); H.wanne(-4.0, -2.9); H.eimer(-4.5, -3.3, 'lackrot'); H.kompressor(-6.6, 5.0, .3); H.huetchen(-3.9, 4.0)
    with H.an(g='p4'): H.motorheber(-3.9, -4.6, .9); H.palette(-5.8, 0, -5.6, -.4); H.kiste(-5.8, .145, -5.6, 1.0, .62, .72, -.4); H.karton(-5.75, .78, -5.6, .5, .32, .4, -.1)
    # ---------- rechte Seite und vorn (sichtbar von hinten und fuer Rundfahrten) ----------
    with H.an(g='r1'): H.auto('lc250', -9.8, 0, 10.8, 1.9, 'lack_weiss')
    with H.an(g='r2'): H.regal(-6.5, Z1 - .40, P, 2.6); H.regal(-3.6, Z1 - .40, P, 2.6); H.werkbank(-.4, Z1 - .55, P, 2.8); H.lochwand(-.4, 1.25, Z1 - .05, P, 3.0, 1.3); H.werkzeugwagen(1.8, Z1 - .5, P); H.reifenstapel(3.2, Z1 - .7, 5); H.reifenstapel(3.9, Z1 - .75, 4)
    with H.an(g='r3'): H.auto('golf74', 13.2, 0, 11.6, 2.6, 'lack_weiss')
    with H.an(g='v1'): H.buehne2(12.2, -8.2, 1.7, PI, 'lackgrau'); H.auto('civic73', 11.1, 1.75, -8.2, PI, 'lack_beige')
    with H.an(g='v2'): H.palette(14.9, 0, 1.8, .1); H.kiste(14.9, .145, 1.8, 1.1, .8, .75, .1); H.kiste(14.85, .96, 1.8, .9, .5, .62, .2); H.palette(15.6, 0, 3.4, -.2); H.kiste(15.6, .145, 3.4, 1.1, .7, .75, -.2); H.fass(16.4, -.8); H.fass(16.5, -1.5, 'lackrot'); H.fass(15.8, -1.2, 'lackgrau'); H.werkzeugwagen(X1 - .5, .4, PI)
    with H.an(g='z1'): H.palette(-4.7, 0, -.35, .35); H.kiste(-4.7, .145, -.35, 1.05, .62, .76, .35); H.karton(-4.6, .78, -.30, .46, .30, .36, .1); H.reifenstapel(-3.95, .72, 3); H.reifen(-3.75, .335, 1.28, achse=(1, .28, .25), felge='alu')
    with H.an(g='z2'): H.rohr([(-6.6, .02, 4.6), (-5.2, .015, 3.4), (-3.4, .015, 3.9), (-1.6, .015, 3.2), (.2, .015, 3.9), (1.4, .015, 3.4)], .012, 'schwarz', rund=10); H.rohr([(X0 + .5, .02, -4.3), (-12, .015, -5.2), (-8, .015, -5.0), (-6, .015, -4.2), (-3, .015, -4.4), (-1.2, .015, -3.4)], .010, 'schwarz', rund=10); H.huetchen(-1.6, -3.7); H.huetchen(2.9, -3.6)
    with H.an(g='k1'): H.transporter(1.2, 10.6, PI - .25)
    with H.an(g='k2'): H.pritsche(-3.0, 8.9, .5)
    with H.an(g='k3'): H.stapler(8.6, -4.9, 2.7); H.palette(7.2, .10, -4.3, 2.7); H.kiste(7.2, .245, -4.3, 1.1, .8, .75, 2.7)
    with H.an(g='v3'): H.auto('mini59', 8.4, 0, 9.6, PI - .3, 'lack_gruen', 'auto_white')
    H.extra.update(boden=[X0, X1, Z0, Z1], oel=[[-6.0, .9, .5], [-3.6, -3.1, .45], [-8.6, -.4, .6], [-4.6, 3.3, .35], [3.5, -5.6, .5], [5.2, 6.1, .4], [-2.6, -5.2, .3], [9.5, -4.2, .5], [-10.8, 6.0, .5], [8.5, 8.7, .45], [-7.3, -5.9, .3], [-4.0, .2, .22]],
        leute=[['stand', -6.95, -.35, .9], ['bend', -15.4, 5.6, PI], ['stand', -10.9, -1.9, 1.2], ['walk', -5.6, 4.1, 2.4], ['kneel', -3.3, -7.2, 2.5], ['stand', -11.6, 3.9, -.8], ['bend', 2.6, -11.4, P], ['stand', 10.0, -6.2, 2.0]])
def _an(H, p, ry, w, h, d, k, f):
    with H.an(*p, ry): H.box(0, 0, 0, w, h, d, k, f, 1, 1.0)
