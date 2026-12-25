"""Die Figuren aus Northbound 307. python figuren.py <name|alle>"""
import sys; from bau import *
H = .94
RUMPF = lambda b=1., t=1., bauch=0.: [(H-.07, .150*b, .095*t, .100*t), (H+.03, .162*b, (.106+bauch)*t, .100*t), (H+.15, .137*b, (.102+bauch)*t, .092*t), (H+.30, .156*b, .112*t, .100*t), (H+.41, .164*b, .100*t, .102*t), (H+.47, .128*b, .078*t, .088*t), (H+.505, .070, .056, .066)]
RB = ['becken', 'ruecken', 'brust']
def grund(F, s, K, mantel=None, lang=0., aermel=(.066, .050, .043), rumpf=(1., 1., 0.), hose='hose', oben='jacke', schuh='schuh', kopf=True, haut='haut', beinr=(.086, .062, .052), kragen=True, faltig=1., stiefel=0.):
    B = {n: (p/s, q/s) for n, (e, p, q) in F.B.items()}; T = lambda f: (lambda P: f(P/s)*s); bb = lambda a, b: (np.array(a)*s, np.array(b)*s); add = lambda n, m, f, b, h, bn, sig=.02: F.add(n, m, T(f), bb(*b), h, bn, sig)
    R = RUMPF(*rumpf); L = [B['arm_l'][0], B['arm_r'][0]]
    def ob(P):
        d = loft(P, R, 2.5, .02)
        for S in L: q_ = np.sign(S[0]); d = smin(d, np.linalg.norm(P-S-v3(-q_*.028, -.034, 0), axis=-1)-.060*aermel[0]/.066, .04); d = smin(d, caps(P, (q_*.03, H+.485, -.012), S+v3(-q_*.03, -.004, 0), .036, .030), .03)
        if mantel:
            d2 = loft(P, [(H-lang, .188, .128, .135), (H-.10, .166, .112, .118), (H+.10, .143, .108, .100), (H+.20, .13, .10, .09)], 2.5, .006); d = smin(d, d2, .03)
        else:
            y = P[..., 1]; d = smin(d, loft(P, [(H-.06, .184*rumpf[0], .112*rumpf[1]+rumpf[2], .116), (H+.03, .184*rumpf[0], .112*rumpf[1]+rumpf[2], .112), (H+.11, .150*rumpf[0], .100*rumpf[1]+rumpf[2], .095)], 2.5, .01), .03); d = smin(d, loft(P, [(H-.105, .186*rumpf[0], .118*rumpf[1]+rumpf[2], .122), (H-.05, .188*rumpf[0], .120*rumpf[1]+rumpf[2], .124)], 2.5, .01), .012)   # Bund
        return d-faltig*.0016*np.sin(P[..., 1]*95+np.sin(P[..., 0]*22)*2.2)*np.clip((H+.26-P[..., 1])/.12, 0, 1)*np.clip((P[..., 1]-H+.02)/.08, 0, 1)
    add('rumpf', oben, ob, ((-.27, H-max(lang, .115), -.17), (.27, H+.52, .19)), .0065, RB+(['ober_l', 'ober_r'] if mantel else []), .035)
    for q, l in ((1, 'l'), (-1, 'r')):
        S, E, W = B['arm_'+l][0], B['arm_'+l][1], B['unter_'+l][1]
        def ar(P):
            d = kette(P, [(*(S+v3(-q*.016, -.034, 0)), aermel[0]*.93), (*(S*.45+E*.55), aermel[0]*.90), (*E, aermel[1]*1.04), (*(E*.4+W*.6), aermel[1]*1.02), (*(W+(E-W)*.11), aermel[2]*1.10)], .02); y = P[..., 1]
            f = np.exp(-((y-E[1])/.055)**2)*np.clip(.4+(P[..., 2]-E[2])*14, 0, 1); f2 = np.exp(-((y-W[1]-.075)/.035)**2)
            return d-faltig*(.0034*np.sin((y+P[..., 0]*q*.35)*165)*f+.0030*np.sin(y*190+P[..., 2]*30)*f2)
        add('aermel_'+l, oben, ar, ((min(S[0], W[0])-.085, W[1]+.0, -.09), (max(S[0], W[0])+.085, S[1]+.08, .10)), .0052, ['brust', 'arm_'+l, 'unter_'+l], .022)
        add('bund_'+l, oben+'_bund', lambda P: smax(smax(caps(P, W+(E-W)*.16, W+(E-W)*-.01, aermel[2]*1.04, aermel[2]*.90)-.0012*np.sin(np.arctan2(P[..., 2]-W[2], P[..., 0]-W[0])*26), P[..., 1]-(W[1]+.040), .004), (W[1]+.004)-P[..., 1], .004), ((W[0]-.06, W[1]-.01, W[2]-.06), (W[0]+.06, W[1]+.05, W[2]+.06)), .0036, ['unter_'+l])
        A, Kn, O = B['schien_'+l][1], B['schien_'+l][0], B['ober_'+l][0]
        def be(P):
            y = P[..., 1]; d = kette(P, [(*O, beinr[0]), (*(O*.5+Kn*.5), beinr[0]*.90), (*Kn, beinr[1]), (*(Kn*.5+A*.5), beinr[1]*.95), (*(A+v3(0, .015, 0)), beinr[2])], .02)
            return smin(d, ell(P, (0, H-.03, -.005), (.140, .10, .098)), .03)-faltig*.0028*np.sin(y*140+P[..., 0]*40)*np.exp(-((y-Kn[1])/.06)**2)
        add('bein_'+l, hose, lambda P: smax(be(P), -q*P[..., 0]-.004, .003), ((-.012 if q > 0 else -.21, .05, -.13), (.21 if q > 0 else .012, H+.05, .13)), .0062, ['becken', 'ober_'+l, 'schien_'+l], .035)
        def sh(P):
            c = v3(A[0]+q*.006, 0, 0); d = smin(ell(P, c+v3(0, .048, .075), (.046, .050, .098), 2.5), caps(P, c+v3(0, .055, -.02), c+v3(0, .10+stiefel, -.018), .045, .047), .03); return smax(d, .022-P[..., 1], .004)
        add('schuh_'+l, schuh, sh, ((A[0]-.075, .015, -.085), (A[0]+.075, .16+stiefel, .20)), .0048, ['schien_'+l, 'fuss_'+l], .02)
        add('sohle_'+l, 'sohle', lambda P: smax(smax(ell(P, (A[0]+q*.006, .02, .055), (.051, .10, .128), 2.8), P[..., 1]-.027, .003), -P[..., 1], .003), ((A[0]-.075, -.005, -.09), (A[0]+.075, .035, .20)), .0045, ['fuss_'+l], .02)
    o = B['kopf'][0]
    if kragen: add('kragen', 'kragen', lambda P: smax(np.abs(loft(P, [(o[1]-.115, .076, .070, .072), (o[1]-.03, .056, .052, .062)], 2.1, .002)-.002)-.0045, smax(P[..., 1]-(o[1]-.045-.35*np.clip(P[..., 2], 0, .1)), (o[1]-.115)-P[..., 1], .003), .003), ((-.095, o[1]-.125, -.09), (.095, o[1]-.02, .09)), .0036, ['brust', 'hals'])
    if kopf: add('kopf', 'haut', lambda P: kopf_sdf(P, o, K), (o+v3(-.13, -.12, -.15)*K.get('g', 1), o+v3(.13, .30, .16)*K.get('g', 1)), .0032, ['brust', 'hals', 'kopf'], .02)
    F.haende(haut); return add, o, B
def am_kopf(add, o, g, name, mat, f, lo, hi, h=.0038, bones=('kopf',)): add(name, mat, lambda P: f((P-o)/g)*g, (o+v3(*lo)*g, o+v3(*hi)*g), h, list(bones))
def sam():
    F = Figur('sam', s=.97); grund(F, .97, {}, kopf=False, aermel=(.074, .060, .050), kragen=False, beinr=(.088, .068, .058)); return F
def schaffner():
    s = 1.06; F = Figur('schaffner', s=s, schulter=.192, hals=.95); K = {'b': .97, 'kiefer': .97, 'kinn': .022, 'nase': 1.25, 'hals': .92, 'g': 1.0}
    add, o, B = grund(F, s, K, mantel=True, lang=.34, haut='handschuh', aermel=(.064, .050, .047), rumpf=(1.02, .98, 0.)); A = lambda *a, **k: am_kopf(add, o, 1., *a, **k)
    A('haar', 'haar', lambda Q: smax(smax(smax(kugelkopf(Q, .97, .010), Q[..., 2]-.045+.5*np.clip(.14-Q[..., 1], -.1, .1), .006), .075-Q[..., 1]+.25*Q[..., 2], .006), Q[..., 1]-.225, .005)-.0014*np.sin(Q[..., 1]*230+Q[..., 2]*120), (-.12, .03, -.14), (.12, .24, .08))
    kipp = lambda Q: dreh(Q, (0, .21, 0), 'x', -.10)
    A('muetze', 'muetze', lambda Q: (lambda R: U(loft(R, [(.196, .100, .110, .122), (.232, .101, .112, .123)], 2.1, .004), loft(R, [(.228, .101, .112, .123), (.262, .132, .142, .140), (.276, .124, .134, .132), (.284, .08, .09, .09)], 2.1, .008), k=.008))(kipp(Q)), (-.15, .16, -.17), (.15, .31, .18))
    A('band', 'muetzenband', lambda Q: (lambda R: smax(loft(R, [(.19, .1035, .1135, .1255), (.24, .1045, .1155, .1265)], 2.1, .002), np.abs(R[..., 1]-.213)-.014, .003))(kipp(Q)), (-.13, .17, -.15), (.13, .25, .15))
    A('schirm', 'lack', lambda Q: (lambda R: smax(smax(np.abs(ell(R, (0, .165, .045), (.108, .055, .148), 2.2))-.0035, .055-R[..., 2], .004), .198-R[..., 1], .002)*1.)(dreh(Q, (0, .20, .09), 'x', .16)), (-.13, .14, .04), (.13, .25, .22), h=.003)
    A('abzeichen', 'gold', lambda Q: U(ell(Q, (0, .232, .130), (.017, .019, .008)), caps(Q, (-.036, .238, .122), (.036, .238, .122), .0045), k=.006), (-.05, .19, .10), (.05, .27, .15), h=.0025)
    A('bart', 'haar', lambda Q: U(*[kette(Q, [(q*.003, .096, .121, .0085), (q*.024, .091, .113, .0095), (q*.044, .080, .098, .0065), (q*.055, .083, .088, .003)], .006) for q in (1, -1)], k=.003)-.0010*np.sin(np.abs(Q[..., 0])*420+Q[..., 1]*160), (-.07, .06, .07), (.07, .12, .14), h=.0028)
    for i, y in enumerate((1.30, 1.21, 1.12, 1.03)):
        for q in (1, -1): add(f'knopf{i}{q}', 'gold', lambda P: ell(P, (q*.052, y, .1105 if y > 1.15 else .1085), (.0105, .0105, .007)), ((q*.052-.02, y-.02, .09), (q*.052+.02, y+.02, .13)), .0028, ['ruecken', 'brust'])
    for q in (1, -1): add(f'epaulette{q}', 'gold', lambda P: smax(np.abs(np.linalg.norm(P-B['arm_l' if q > 0 else 'arm_r'][0]-v3(-q*.024, -.032, 0), axis=-1)-.063)-.004, smax(np.abs(P[..., 2])-.026, (H+.468)-P[..., 1], .003), .003), ((q*.18-.09, H+.44, -.04), (q*.18+.09, H+.58, .04)), .0035, ['brust', 'arm_l' if q > 0 else 'arm_r'])
    return F
def marta():
    s = .91; F = Figur('marta', s=s, schulter=.172, hals=.70); K = {'b': 1.03, 'kiefer': 1.05, 'kinn': -.004, 'nase': 1.15, 'g': 1.07}
    add, o, B = grund(F, s, K, aermel=(.070, .056, .046), rumpf=(1.08, 1.06, .022), beinr=(.095, .075, .056)); A = lambda *a, **k: am_kopf(add, o, 1.07, *a, **k)
    vorn = lambda Q: ell(Q, (0, .100, .125), (.084, .112, .105), 2.2)
    A('haar', 'haar', lambda Q: smax(U(kugelkopf(Q, 1.03, .015), ell(Q, (0, .288, -.030), (.060, .050, .056)), k=.004), -vorn(Q), .008)-.0010*np.sin(np.arctan2(Q[..., 0], Q[..., 1]-.10)*22), (-.13, .02, -.15), (.13, .36, .12))
    def brille(Q):
        d = None
        for q in (1, -1):
            R = dreh(Q, (q*.040, .146, .108), 'y', q*.22); r = np.hypot(R[..., 0]-q*.040, (R[..., 1]-.146)*1.05); m = np.hypot(r-.0345, R[..., 2]-.117)-.0046; m = np.minimum(m, caps(Q, (q*.070, .152, .102), (q*.098, .140, -.01), .0024)); d = m if d is None else np.minimum(d, m)
        return np.minimum(d, caps(Q, (-.011, .150, .122), (.011, .150, .122), .0026))
    A('brille', 'brille', brille, (-.115, .10, -.03), (.115, .19, .14), h=.0024)
    add('tuch', 'tuch', lambda P: smax(smax(loft(P, [(1.16, .225, .140, .130), (1.30, .222, .142, .132), (1.42, .165, .112, .115), (1.475, .078, .074, .080)], 2.4, .01), 1.17+.55*np.abs(P[..., 0])-.0*P[..., 1]-P[..., 1]-.0*P[..., 2], .006), -loft(P, [(1.10, .10, .2, .02), (1.33, .035, .2, .0), (1.45, .004, .2, -.1)], 2.2, .005)*1.-0, .005)-.0022*np.sin((P[..., 1]+np.abs(P[..., 0])*.6)*110), ((-.25, 1.14, -.16), (.25, 1.50, .18)), .006, ['brust', 'arm_l', 'arm_r'], .03)
    return F
def ivy():
    s = .735; F = Figur('ivy', s=s, schulter=.165, hals=.45); g = 1.30; K = {'b': 1.0, 'kiefer': .97, 'kinn': -.010, 'nase': .72, 'g': g, 'hals': .72}
    add, o, B = grund(F, s, K, aermel=(.070, .058, .050), rumpf=(.96, 1.0, .006), beinr=(.080, .062, .054), stiefel=.10, kragen=False); A = lambda *a, **k: am_kopf(add, o, g, *a, **k)
    vorn = lambda Q: ell(Q, (0, .098, .130), (.082, .106, .108), 2.3)
    def haar(Q):
        d = smax(kugelkopf(Q, 1.0, .0125), -ell(Q, (0, .100, .130), (.086, .118, .108), 2.3), .006)
        P_ = [[(x*.25+.004, .264-abs(x)*.20, .020, .019), (x*.75, .246-abs(x)*.50, .080, .0165), (x*1.02, y+.022, .106-abs(x)*.36, .012), (x*1.10+.004, y, .110-abs(x)*.42, .0022)] for x, y in ((-.074, .160), (-.052, .183), (-.028, .192), (-.004, .197))]+[[(x*.25+.010, .264-abs(x)*.20, .020, .019), (x*.8+.006, .246-abs(x)*.50, .078, .0165), (x*1.02, y+.022, .106-abs(x)*.36, .012), (x*1.12, y, .108-abs(x)*.42, .0022)] for x, y in ((.032, .198), (.056, .186), (.076, .162))]
        d = smin(d, straehnen(Q, P_, .0015), .0035)
        for q in (1, -1): d = smin(d, kette(Q, [(q*.080, .20, .048, .017), (q*.094, .13, .046, .012), (q*.090, .085, .054, .0085), (q*.080, .050, .058, .0022)], .01), .004)
        return d
    A('haar', 'haar', haar, (-.13, .02, -.15), (.13, .31, .16))
    def zopf(Q):
        d = None
        for q in (1, -1):
            for i in range(7):
                t = i/6; c = (q*(.094+.016*np.sin(t*2.6)), .058-.120*t, -.020+.095*t); r = .0215-.006*t; k = ell(dreh(Q, c, 'z', q*(.5 if i % 2 else -.5)), c, (r*1.15, r*.86, r)); d = k if d is None else smin(d, k, .003)
            d = smin(d, kette(Q, [(q*.104, -.075, .078, .010), (q*.106, -.098, .086, .014), (q*.107, -.122, .090, .003)], .005), .003)
        return d
    A('zoepfe', 'haar', zopf, (-.15, -.14, -.07), (.15, .09, .12), h=.0034, bones=('kopf', 'hals', 'brust'))
    A('schleifen', 'schleife', lambda Q: np.minimum(*[U(ell(Q, (q*.103, -.072, .076), (.013, .008, .013)), ell(dreh(Q, (q*.103, -.072, .078), 'z', .5), (q*.103+.017, -.072, .084), (.017, .011, .006)), ell(dreh(Q, (q*.103, -.072, .078), 'z', -.5), (q*.103-.017, -.072, .084), (.017, .011, .006)), k=.004) for q in (1, -1)]), (-.16, -.11, .04), (.16, -.04, .11), h=.0028, bones=('kopf', 'hals', 'brust'))
    y0 = o[1]
    add('schal', 'schal', lambda P: U(smax(np.abs(loft(P, [(y0-.115, .092, .088, .088), (y0-.02, .082, .080, .084)], 2.1, .02))-.017, np.abs(P[..., 1]-(y0-.066)-.10*P[..., 2]*-1)-.036, .012), kette(P, [(.045, y0-.06, .095, .026), (.055, y0-.17, .128, .030), (.058, y0-.30, .124, .034)], .01), k=.012)-.0022*np.sin(P[..., 1]*150), ((-.13, y0-.36, -.13), (.13, y0+.01, .18)), .0056, ['brust', 'hals'], .03)
    return F
def gast(name, frau):
    s = .95 if frau else 1.0; F = Figur(name, s=s, schulter=.170 if frau else .19); K = {'b': 1., 'kiefer': .94 if frau else 1.04, 'kinn': 0. if frau else .008, 'nase': .8 if frau else 1.1, 'hals': .8 if frau else 1.}
    add, o, B = grund(F, s, K, aermel=(.062, .049, .043) if frau else (.069, .054, .045)); A = lambda *a, **k: am_kopf(add, o, 1., *a, **k)
    vorn = lambda Q: ell(Q, (0, .100, .125), (.084, .108, .105), 2.2)
    if frau: f = lambda Q: smin(smax(U(kugelkopf(Q, 1., .016), loft(Q, [(-.06, .085, .02, .10), (.05, .104, .03, .115), (.15, .104, .05, .118)], 2.3, .02), k=.02), -vorn(Q), .01), kette(Q, [(.02, .27, .03, .024), (-.045, .235, .092, .018), (-.080, .17, .070, .006)], .01), .008)-.0016*np.sin(np.arctan2(Q[..., 0], Q[..., 2]+.02)*26); lo = (-.14, -.09, -.16)
    else: f = lambda Q: smin(smax(smax(kugelkopf(Q, 1., .013), -vorn(Q), .008), .085-Q[..., 1], .006), straehnen(Q, [[(-.05, .245, .05, .026), (x, .272, .085, .022), (x+.03, .262, .112, .006)] for x in (-.03, .0, .03)], .004), .01)-.0014*np.sin(Q[..., 0]*150+Q[..., 2]*60); lo = (-.13, .06, -.15)
    A('haar', 'haar', f, lo, (.13, .31, .15)); return F
ALLE = {'sam': sam, 'schaffner': schaffner, 'marta': marta, 'ivy': ivy, 'mann': lambda: gast('mann', 0), 'frau': lambda: gast('frau', 1)}
for n in (ALLE if sys.argv[1] == 'alle' else sys.argv[1].split(',')): ALLE[n]().schreiben()
