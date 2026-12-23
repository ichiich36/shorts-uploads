"""Beispielauto der Autos-Serie ab Teil 28 (Ali, 23.12.2026: „nimm den Schafter aus GTA 6, achte auf die Details“).
Eigener Entwurf einer sportlichen Mittelklasse-Limousine in dieser Richtung: lange Haube, gewoelbtes Dach, das weich in ein kurzes Heck laeuft, breiter Grill,
mandelfoermige Scheinwerfer, abfallende Seitenlinie. Keine Spieldaten, keine Kopie, keine Marke; Grill, Lichtgrafik, Heck und Felgen sind selbst gezeichnet.
Die Karosserie ist aus vier Flaechen geformt (Seite W, Oberseite T, Bug N, Heck H), jede eine glatte Funktion mit eigenen Lichtkanten.
Innenraum, Motor und Fahrwerk kommen aus limo.py. Bauen: /opt/b/bin/python sportlimo.py [--schnell]  (schreibt sportlimo.bin/.json)"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import bpy
from teile import *
from scipy.ndimage import spline_filter
from scipy.interpolate import PchipInterpolator, CubicSpline
M = Model(); WB = 2.851; R = .328; clip = np.clip; FAST = '--schnell' in sys.argv; Q = 1.6 if FAST else 1.
def half(name, mat, f, bb, h=.006, tris=None, nfun=None, skin=None): M.add(name, mat, f, bb, h*Q, 'half', tris=tris and int(tris/Q**2), nfun=nfun, skin=skin)
def full(name, mat, f, bb, h=.006, tris=None): M.add(name, mat, f, bb, h*Q, False, tris=tris and int(tris/Q**2))
mn = lambda L: U(*L)
bmp = lambda x, c, w: np.exp(-((x-c)/w)**2)
def st(x, a, b): t = clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def kurve(*p, art=PchipInterpolator): p = sorted(p); f = art([a for a, _ in p], [b for _, b in p]); lo, hi = p[0][0], p[-1][0]; return lambda x: f(clip(x, lo, hi))
def flaeche(fn, u, v, h=.004):      # 2D-Funktion als Tabelle mit Steigung, damit der Abstand stimmt; kubisch gelesen, sonst zittern die Lichtkanten
    U_, V_ = np.arange(*u, h), np.arange(*v, h); t = fn(U_[:, None], V_[None, :]); g = np.gradient(t, h); k = 1/np.sqrt(1+np.minimum(g[0]**2+g[1]**2, 25)); t, k = spline_filter(t).astype(F), k.astype(F)
    def at(a, b):
        a, b = np.broadcast_arrays(np.asarray(a, F), np.asarray(b, F)); c = [(a-u[0])/h, (b-v[0])/h]; return map_coordinates(t, c, order=3, mode='nearest', prefilter=False), map_coordinates(k, c, order=1, mode='nearest')
    return at
AR = .366
def arch(cx, g=0.): return rpoly([(cx+(AR+g)*np.cos(a), R+(AR+g)*np.sin(a)) for a in np.linspace(-.62, np.pi+.62, 40)])
A0, B0 = arch(0), arch(-WB)
def wells(x, z): return np.minimum(poly(x, z, A0), poly(x, z, B0))
# ---------- Seite ----------
Wb = kurve((.90, .800), (.55, .868), (.10, .893), (-.70, .888), (-1.5, .890), (-2.3, .898), (-2.85, .902), (-3.35, .880), (-3.95, .815), art=CubicSpline)
Ws = kurve((.10, -.085), (.18, -.048), (.27, -.016), (.40, -.002), (.55, 0), (.70, -.004), (.84, -.015), (.93, -.036), (1.02, -.075), (1.15, -.150))
ZL1 = kurve((.60, .800), (.20, .868), (-.60, .902), (-1.5, .888), (-2.4, .846), (-3.2, .780), art=CubicSpline)      # obere Linie, faellt nach hinten ab
ZL2 = lambda x: .330+.095*((-.55-x)/1.0)                                                                             # untere Linie, steigt nach hinten an
def seite(x, z):
    w = Wb(x)+Ws(z)-.010*bmp(x, -1.42, .60); t = z-ZL1(x); k = st(x, -3.15, -2.2)*(1-st(x, .15, .50))
    w = w-k*.0150*np.where(t < 0, (1-np.exp(t/.016))*np.exp(t/.115), 0)-k*.006*np.where(t > 0, 1-np.exp(-t/.02), 0)
    t = z-ZL2(x); k = st(x, -2.50, -2.15)*(1-st(x, -.80, -.45)); w = w-k*.015*np.where(t > 0, (1-np.exp(-t/.020))*np.exp(-t/.150), 0)
    for c, a in ((0, .034), (-WB, .038)): r = np.hypot(x-c, z-R); w = w+a*np.exp(-(np.maximum(r-AR, 0)/.105)**2)*st(z, .16, .36)*(1-st(z, .80, .95))+.010*bmp(x, c, .40)*bmp(z, .76, .14)      # breite Radlaeufe
    return w
fW = flaeche(seite, (-4.1, 1.0), (.05, 1.25))
# ---------- Oberseite: Haube mit zwei Kanten, Schultern, Heckdeckel mit Abrisskante ----------
T0 = kurve((1.0, .66), (.80, .748), (.70, .782), (.55, .822), (.30, .872), (0, .918), (-.30, .958), (-.55, .985), (-1.5, .985), (-2.6, 1.020), (-3.10, 1.062), (-3.45, 1.066), (-3.70, 1.060), (-3.83, 1.068), (-4.0, 1.075))
YK = kurve((.80, .335), (.40, .425), (0, .500), (-.6, .570))
def oben(x, y):
    y = abs(y); front = st(x, -.75, -.45); t = y-YK(x); h = T0(x)-(.050*front+.034*(1-front))*(y/.75)**2.2
    h = h+front*(.0100*(1-st(t, -.014, .030))+.0035*np.exp(-((t+.012)/.018)**2)+.016*bmp(y, .70, .10)*bmp(x, .10, .55))      # Kante der Haube, Kotfluegelruecken
    return h-front*.006*(1-st(y, .0, .10))*st(x, .1, .5)
fT = flaeche(oben, (-4.1, 1.0), (-.1, 1.05))
# ---------- Bug und Heck ----------
N0 = kurve((.10, .66), (.17, .720), (.24, .772), (.34, .796), (.46, .802), (.58, .800), (.68, .786), (.76, .752), (.84, .690), (.95, .58))
NY = kurve((0, 0), (.20, .008), (.40, .036), (.55, .082), (.67, .150), (.76, .232), (.83, .335), (.89, .480), (1.0, .80))
def bug(y, z): y = abs(y); return N0(z)-NY(y)*(1+.10*st(z, .55, .80))
fN = flaeche(bug, (-.1, 1.05), (.05, 1.15))
H0 = kurve((.10, 3.68), (.18, 3.742), (.30, 3.822), (.44, 3.872), (.58, 3.882), (.665, 3.876), (.690, 3.852), (.78, 3.842), (.90, 3.842), (.99, 3.852), (1.045, 3.868), (1.12, 3.86))
HY = kurve((0, 0), (.30, .012), (.50, .040), (.64, .086), (.74, .150), (.82, .255), (.88, .400), (1.0, .80))
fH = flaeche(lambda y, z: H0(z)-HY(abs(y)), (-.1, 1.05), (.05, 1.25))
def base(x, y, z):
    y = abs(y); w, kw = fW(x, z); t, kt = fT(x, y); n, kn = fN(y, z); h, kh = fH(y, z)
    s = (y-w)*kw; top = (z-t)*kt; d = I(s, top, r=.045); d = I(d, (x-n)*kn, r=.050); d = I(d, (-x-h)*kh, r=.022); return I(d, .165-z, r=.02).astype(F)
# Umrisse fuer Boden und Innenraum (aus limo.py uebernommene Teile brauchen sie als Polygon)
_x = np.linspace(.62, -3.70, 40); PLAN = [(.80, 0, 0), (.77, .40, 0)]+[(float(a), float(Wb(a))-.02, 0) for a in _x]+[(-3.84, .5, 0), (-3.88, 0, 0), (-3.88, -.6, 0), (.80, -.6, 0)]
Gb = kurve((-.35, .800), (-.75, .822), (-1.4, .838), (-2.3, .832), (-2.9, .775), (-3.3, .690), (-3.6, .600), art=CubicSpline)
GP = [(-.42, 0, 0)]+[(float(a), float(Gb(a)), 0) for a in np.linspace(-.46, -3.40, 34)]+[(-3.45, 0, 0), (-3.45, -.5, 0), (-.42, -.5, 0)]
# ---------- Gesicht ----------
GR = [(-.3, .745), (.350, .741, .030), (.488, .722, .028), (.452, .610, .050), (.352, .512, .060), (-.3, .492)]
LOWG = [(-.02, .205, 0), (.395, .205, .025), (.480, .380, .025), (-.02, .388, 0)]
EIN = [(.560, .222, .025), (.700, .228, .035), (.815, .360, .040), (.800, .425, .025), (.612, .398, .030)]
HL = [(.512, .628, .022), (.538, .728, .030), (.660, .776, .10), (.800, .796, .08), (.882, .802, .014), (.878, .735, .035), (.800, .642, .06), (.660, .590, .07), (.545, .588, .035)]
TL = [(.440, .822, .022), (.372, .955, .022), (.420, .982, .020), (.660, .996, .08), (.930, .990, .02), (.930, .840, .02), (.760, .808, .05)]
def P2(q): q = rpoly(q); return lambda y, z, g=0.: poly(abs(y), z, q)-g
fGR, fLOW, fEIN, fHL, _tl = map(P2, (GR, LOWG, EIN, HL, TL)); TIEF = .080
def fTL(x, y, z): t = z-.938; return I(_tl(y, z), (x+3.330-.75*t+3*t*t)/1.25, r=.022)      # endet an der Flanke schraeg
def body(x, y, z):
    fb = base(x, y, z); d = S(fb, I(wells(x, z), .50-y))
    d = S(d, I(mn([fLOW(y, z), fEIN(y, z), fGR(y, z)]), .30-x, -(fb+.060)), r=.007)
    d = S(d, I(fHL(y, z), .18-x, -(fb+TIEF)), r=.003);
    d = S(d, I(rect(y, z, 0, .796, .285, .072, .030), x+3.5, -(fb+.020)), r=.012)                               # Kennzeichenmulde
    d = S(d, I(poly(x, abs(y), GP)+.07, abs(y)-.72, slab(z, .34, 1.6), slab(x, -3.30, -.55))); d = S(d, I(slab(x, -.42, .50), y-.58, slab(z, .10, 1.2)))
    d = S(d, I(slab(x, -3.62, -3.05), abs(y)-.52, slab(z, .42, .97)))
    return S(d, I(fTL(x, y, z), x+3.2, -(fb+.050)), r=.003)
half('body', 'paint', body, ((-3.91, .83), (0, .99), (.14, 1.10)), .0040, 460000, skin=base)
_hk = lambda x: YK(x)+.150-.03*clip((.2-x)/.6, 0, 1)      # Haubenrand
half('hood', 'paint', lambda x, y, z: I(base(x, y, z), -(base(x, y, z)+.020), slab(x, -.52, .60), abs(y)-.62, .70-z, -(fHL(y, z)-.006), -(fGR(y, z)-.010)), ((-.54, .62), (0, .64), (.70, 1.02)), .0046, 40000, skin=base)
def S_b(x, z):      # Flankenlage, zwischen den Stuetzstellen interpoliert, sonst zittern die Fugen
    out = []; g = np.arange(1.0, .5, -.004, dtype=F)
    for a, c in zip(np.atleast_1d(x), np.atleast_1d(z)): d = base(np.full(len(g), a, F), g, np.full(len(g), c, F)); i = max(1, int(np.argmax(d < 0))); out.append(g[i-1]-.004*d[i-1]/(d[i-1]-d[i]))
    return np.array(out)
def xs(y, z, hi=.90, lo=-.1): g = np.arange(hi, lo, -.001, dtype=F)[:, None, None]; return float(g[np.argmax(base(g, np.full((1, 1, 1), y, F), np.full((1, 1, 1), z, F))[:, 0, 0] < 0), 0, 0])
def topz(x, y): g = np.arange(1.12, .6, -.004, dtype=F); d = base(np.full(len(g), x, F), np.full(len(g), y, F), g); i = max(1, int(np.argmax(d < 0))); return float(g[i-1]-.004*d[i-1]/(d[i-1]-d[i]))
half('wells', 'dark', lambda x, y, z: np.minimum(I(abs(poly(x, z, A0)-.007)-.010, slab(y, .48, .83), .19-z), np.minimum(I(abs(poly(x, z, B0)-.007)-.010, slab(y, .48, .84), .19-z), I(wells(x, z), slab(y, .48, .505), .17-z))), ((-WB-.44, .44), (.46, .87), (.17, .72)), .008)
half('skirt', 'gloss', lambda x, y, z: I(slab(x, -2.455, -.395), slab(z, .156+.030*(1-st(x, -2.455, -2.25)*(1-st(x, -.60, -.395))), .236), base(x, y, np.maximum(z, .245))-.004-.026*st(x, -2.455, -2.25)*(1-st(x, -.60, -.395)), .6-y, r=.004), ((-2.48, -.37), (.7, .97), (.14, .245)), .0045, 18000)
half('archlip', 'paint', lambda x, y, z: I(slab(wells(x, z), -.004, .012), slab(base(x, y, z), -.012, .0030), .20-z, .5-y, r=.002), ((-WB-.42, .42), (.62, .99), (.19, .72)), .0036, 40000, nfun=base)
def hexnetz(u, v, a, w):     # Abstand zum Wabennetz, a = Schluesselweite, w = halbe Stegbreite
    s3 = 1.7320508; p, q = a, a*s3; m = None
    for ou, ov in ((0, 0), (p/2, q/2)):
        x = abs((u+ou+50*p+p/2) % p-p/2); y = abs((v+ov+50*q+q/2) % q-q/2); d = np.maximum(x, x*.5+y*s3/2)-a/2; m = d if m is None else np.minimum(m, d)
    return -m-w
half('intakebox', 'black', lambda x, y, z: (lambda q, b: I(U(I(q-.002, slab(b, -.064, -.054)), I(abs(q)-.0035, slab(b, -.064, -.006))), .28-x))(mn([fLOW(y, z), fEIN(y, z), fGR(y, z)]), base(x, y, z)), ((.34, .82), (0, .83), (.21, .76)), .0045, 44000)
# Grill: feine Waben, davor drei kraeftige Spangen, die zur Mitte leicht durchhaengen; Rahmen unten offen
half('grille', 'gloss', lambda x, y, z: I(fGR(y, z)+.003, slab(base(x, y, z), -.044, -.018), hexnetz(y, z*1.25, .030, .0022), .5-x), ((.52, .82), (0, .48), (.475, .76)), .0026, 80000)
half('grillebars', 'silver', lambda x, y, z: I(fGR(y, z)+.006, slab(base(x, y, z), -.020, -.002), mn([abs(z-c-.016*(y/.45)**2)-.0082 for c in (.560, .615, .670)]), .5-x, r=.002), ((.52, .82), (0, .48), (.475, .76)), .0026, 30000)
half('grilleframe', 'chrome', lambda x, y, z: I(slab(fGR(y, z), -.010, .0015), slab(base(x, y, z), -.026, .006), .5-x, r=.0025), ((.52, .84), (0, .49), (.47, .76)), .0022, 80000)
half('radar', 'gloss', lambda x, y, z: I(rect(y, z, 0, .300, .070, .036, .010), slab(base(x, y, z), -.030, -.016), .5-x), ((.7, .82), (0, .08), (.25, .35)), .003, 5000)
half('mesh', 'gloss', lambda x, y, z: I(np.minimum(fLOW(y, z), fEIN(y, z))+.002, slab(base(x, y, z), -.046, -.028), hexnetz(y, z*1.35, .036, .0022), .3-x), ((.36, .82), (0, .82), (.21, .49)), .0028, 90000)
half('blade', 'gloss', lambda x, y, z: I(fEIN(y, z)-.001, slab(base(x, y, z), -.034, .012), mn([abs((z-.262)-.42*(abs(y)-.53)-.02)-.0070, abs((z-.330)-.34*(abs(y)-.53)-.02)-.0055]), .3-x, r=.003), ((.36, .82), (.50, .82), (.21, .49)), .0028, 26000)
half('chinchrom', 'silver', lambda x, y, z: I(abs(z-.205-.028*st(abs(y), .46, .60)-.050*st(abs(y), .68, .84))-.0050, slab(base(x, y, z), -.010, .008), .3-x, r=.002), ((.34, .83), (0, .87), (.185, .30)), .0028, 24000, nfun=base)
half('splitter', 'gloss', lambda x, y, z: I(slab(z-.012*st(abs(y), .55, .85), .158, .174), base(x, y, z*0+.215)-.020, .36-x, r=.004), ((.34, .84), (0, .90), (.150, .20)), .004, 16000)
half('sensors', 'black', lambda x, y, z: I(mn([np.hypot(abs(y)-a, z-c)-.0115 for a, c in ((.47, .440), (.655, .520))]), slab(base(x, y, z), -.004, .0018), .3-x), ((.4, .82), (.42, .69), (.41, .55)), .0026, 6000)
# ---------- Scheinwerfer: Wanne, Lamellen, zwei Linsenmodule, Tagfahrlicht als Braue mit drei Haken, Klarglas ----------
LB = ((.16, .80), (.46, .92), (.565, .82))
half('lampbox', 'black', lambda x, y, z: (lambda q, b: I(U(I(q-.002, slab(b, -TIEF-.004, -TIEF+.008)), I(abs(q)-.0035, slab(b, -TIEF, -.003))), .16-x))(fHL(y, z), base(x, y, z)), LB, .0036, 40000)
half('lampfins', 'gun', lambda x, y, z: I(fHL(y, z)+.004, slab(base(x, y, z), -TIEF+.006, -.046), abs((z-.20*(abs(y)-.4)+5) % .013-.0065)-.0016, .16-x), LB, .0026, 50000)
MOD = [(c, zc, xs(c, zc)-.036, r) for c, zc, r in ((.612, .668, .0345), (.722, .702, .0310))]
MB = ((min(m[2] for m in MOD)-.05, max(m[2] for m in MOD)+.012), (.56, .77), (.62, .75))
half('lampbowl', 'chrome', lambda x, y, z: I(U(*[I(slab(np.hypot(y-c, z-zc), r-.0035-.12*clip(xc-x, 0, .04), r+.0015), slab(x, xc-.040, xc)) for c, zc, xc, r in MOD]), fHL(y, z)+.002), MB, .0020, 40000)
half('lamplens', 'lens', lambda x, y, z: I(U(*[I(np.sqrt((x-xc+.026)**2+(y-c)**2+(z-zc)**2)-r*.96, xc-.022-x) for c, zc, xc, r in MOD]), fHL(y, z)+.003), MB, .0022, 28000)
def led(y, z):      # Braue entlang der Oberkante, innen ein Haken nach unten, aussen zwei kurze Striche
    a = abs(y); q = fHL(y, z); ob = z-(.655+.36*(a-.48)); return mn([I(abs(q+.0125)-.0048, -ob), *[I(abs(a-c-.45*(z-.74))-.0046, slab(z-.32*(a-.78), .702, .742)) for c in (.778, .803)]])
half('led', 'led', lambda x, y, z: I(led(y, z), fHL(y, z)+.0050, slab(base(x, y, z), -.026, -.009), .16-x), LB, .0020, 90000)
half('blinker', 'amber', lambda x, y, z: I(abs(fHL(y, z)+.0245)-.0040, z*-1+.70+.36*(abs(y)-.62), .62-abs(y), slab(base(x, y, z), -.036, -.022), .16-x), LB, .0027, 9000)
half('lamprim', 'gloss', lambda x, y, z: I(abs(fHL(y, z))-.0050, slab(base(x, y, z), -.012, .0016), .16-x, r=.0015), ((.16, .82), (.45, .92), (.56, .83)), .0024, 40000, nfun=base)
half('lampglass', 'lampglass', lambda x, y, z: I(fHL(y, z)+.0015, slab(base(x, y, z), -.0095, -.0005), .16-x), LB, .0035, 20000, nfun=base)
# ---------- Dach: ein Bogen von der Scheibe bis zur Heckklappe ----------
RH = kurve((-.30, .90), (-.48, .998), (-.80, 1.158), (-1.10, 1.296), (-1.32, 1.374), (-1.56, 1.421), (-1.84, 1.438), (-2.16, 1.425), (-2.46, 1.382), (-2.76, 1.300), (-3.06, 1.184), (-3.30, 1.090), (-3.52, 1.010), art=CubicSpline)
def tumble(z): return .245*clip((z-.98)/.45, 0, 1.2)**1.15
fR = flaeche(lambda x, y: RH(x+.085*(1-2*st(x, -2.1, -1.7))*-1*(y/.62)**2)-.022*(y/.55)**2, (-3.8, .1), (-.1, 1.0))
fG = flaeche(lambda x, z: Gb(x)-tumble(z), (-3.8, .1), (.85, 1.55))
def gh(x, y, z): y = abs(y); t, kt = fR(x, y); w, kw = fG(x, z); return I(I((z-t)*kt, (y-w)*kw, r=.062), slab(x, -3.50, -.40)).astype(F)
def dach(a, b, o, n=14): return [(float(x), float(RH(x))-o, .0) for x in np.linspace(a, b, n)]
DW = [(-.795, 1.012, .012), (-1.690, 1.020, .012)]+[(-1.690, float(RH(-1.69))-.064, .010)]+dach(-1.62, -1.16, .064, 9)[0:]+[(-.93, 1.115, .05)]
QW = [(-1.750, 1.021, .012), (-2.660, 1.036, .02), (-2.800, 1.120, .035)]+dach(-2.74, -1.80, .072, 14)+[(-1.750, float(RH(-1.75))-.066, .010)]
PDW, PQW = rpoly(DW), rpoly(QW)
def dlo(x, z, g=0.): return np.minimum(poly(x, z, PDW), poly(x, z, PQW))-g
def wins(x, y, z, g=0.):
    side = I(dlo(x, z, g), .45-y); ws = I(rect(y, z, 0, 1.186, .705-.175*clip((z-1.03)/.35, 0, 1)+g, .166+g, .05), slab(x, -1.45, -.38)); rear = I(rect(y, z, 0, 1.232, .570-.09*clip((z-1.10)/.25, 0, 1)+g, .122+g, .05), x+2.55)
    return U(side, ws, rear)
def cabin(x, y, z): d = gh(x, y, z); return S(np.maximum(S(np.maximum(d, -(d+.04)), wins(x, y, z)), .930-z), I(poly(x, abs(y), GP)+.050, z-1.015, slab(x, -2.90, -.52)))
CB = ((-3.50, -.38), (0, .87), (.93, 1.46))
half('cabin', 'paint', cabin, CB, .0050, 130000, skin=gh)
half('headliner', 'liner', lambda x, y, z: I(slab(gh(x, y, z), -.052, -.041), -wins(x, y, z, .012), 1.05-z), ((-3.40, -.45), (0, .85), (1.03, 1.42)), .009, 30000)
half('gasket', 'gloss', lambda x, y, z: np.maximum(np.maximum(abs(gh(x, y, z)-.0005)-.0045, abs(wins(x, y, z)-.005)-.0085), .99-z), CB, .0040, 90000, nfun=gh)
CHR = rpoly([(-.775, 1.000, .01), (-2.668, 1.024, .02), (-2.818, 1.118, .035)]+dach(-2.75, -1.16, .056, 20)+[(-.925, 1.121, .05)])
half('chromline', 'chrome', lambda x, y, z: I(slab(poly(x, z, CHR), .0, .0075), slab(gh(x, y, z), -.004, .0070), .4-y, r=.001), ((-2.88, -.70), (.4, .87), (.98, 1.42)), .0028, 60000, nfun=gh)
half('bpillar', 'gloss', lambda x, y, z: I(mn([slab(x, -1.747, -1.693), slab(x, -2.462, -2.440)]), dlo(x, z, .06), slab(z, 1.022, 1.385), abs(gh(x, y, z))-.0035, .4-y), ((-2.48, -1.68), (.4, .84), (1.01, 1.40)), .0038, 9000, nfun=gh)
half('glass', 'glass', lambda x, y, z: np.maximum(np.maximum(gh(x, y, z)+.006, -(gh(x, y, z)+.020)), wins(x, y, z)-.004), ((-3.50, -.38), (0, .87), (1.0, 1.46)), .005, 30000, nfun=gh)
if '--pano' in sys.argv: half('pano', 'gloss', lambda x, y, z: I(rect(x, y, -1.93, 0, .46, .455, .06), slab(gh(x, y, z), -.004, .0020), 1.3-z), ((-2.42, -1.44), (0, .48), (1.33, 1.45)), .0045, 24000, nfun=gh)
W_ = .0030
seam(M, 'd1', S_b, [(-.60, .965), (-.60, .60), (-.625, .215)], W_); seam(M, 'd2', S_b, [(-1.72, .98), (-1.72, .215)], W_); seam(M, 'd3', S_b, [(-.625, .215), (-2.20, .215)], W_); seam(M, 'd4', S_b, [(-2.68, .98), (-2.64, .82), (-2.52, .70), (-2.40, .54), (-2.30, .34), (-2.20, .215)], W_)
seam(M, 'stossh', S_b, [(-3.152, .537), (-3.24, .592), (-3.36, .640), (-3.48, .664), (-3.60, .674)], W_); seam(M, 'stossv', S_b, [(.272, .573), (.36, .595), (.44, .630), (.500, .668)], W_)
ribbon(M, 'hs1', [(x, float(_hk(x)), topz(x, float(_hk(x)))+.0008) for x in np.linspace(-.50, .40, 36)]+[(x, y, topz(x, y)+.0008) for x, y in ((.45, .558), (.50, .545), (.545, .520), (.585, .480), (.615, .430), (.640, .360))], .0028, 'seam')
ribbon(M, 'hs2', [(.640+.022*(1-(y/.36)**2), y, topz(.640+.022*(1-(y/.36)**2), y)+.0008) for y in np.linspace(0, .36, 16)], .0028, 'seam')
ribbon(M, 'ks1', [(x, .640, topz(x, .640)+.0008) for x in np.linspace(-3.44, -3.70, 14)], .0028, 'seam')
def roofz(x, y): g = np.arange(1.46, 1.0, -.001, dtype=F)[None, None]; return float(g[0, 0][np.argmax(gh(np.full((1, 1, 1), x, F), np.full((1, 1, 1), y, F), g)[0, 0] < 0)])
ribbon(M, 'dachfuge', [(x, .515-.03*((x+1.95)/.7)**2, roofz(x, .515-.03*((x+1.95)/.7)**2)-.0005) for x in np.linspace(-1.42, -2.62, 40)], .0040, 'black')
for k, cx in enumerate((-1.52, -2.50)):
    cz = float(ZL1(cx))-.030
    half(f'handle{k}', 'paint', lambda x, y, z: U(I(rect(x, z+.03*(x-cx), cx, cz, .102, .0125, .012), slab(base(x, y, z), .020, .033), .7-y, r=.005), *[I(rect(x, z+.03*(x-cx), cx+q, cz, .016, .010, .008), slab(base(x, y, z), -.010, .026), .7-y) for q in (-.084, .084)]), ((cx-.115, cx+.115), (.78, .97), (cz-.04, cz+.04)), .0028, 9000)
    half(f'handlechrom{k}', 'chrome', lambda x, y, z: I(rect(x, z+.03*(x-cx), cx, cz+.0005, .090, .0022, .002), slab(base(x, y, z), .030, .0345), .7-y), ((cx-.115, cx+.115), (.78, .97), (cz-.04, cz+.04)), .0024, 4000)
    half(f'handlecup{k}', 'black', lambda x, y, z: I(rect(x, z+.03*(x-cx), cx, cz-.003, .060, .022, .021), slab(base(x, y, z), -.002, .0010), .7-y), ((cx-.07, cx+.07), (.78, .95), (cz-.04, cz+.04)), .0030, 4000)
# Spiegel: Schale vorn gewoelbt, unten schwarz, Blinkerband
def sp(x, y, z, g=0.): return I(rect(y, z-.10*(y-.95), .955, 1.082, .104, .060, .045)-g, np.hypot(np.hypot((x+.800)/1.0, (y-.945)*.62), (z-1.082)*.9)-.108-g, -.862-x, r=.018)
half('mirror', 'paint', lambda x, y, z: I(sp(x, y, z), 1.056-z), ((-.90, -.66), (.80, 1.09), (1.0, 1.17)), .0036, 20000)
half('mirrorfoot', 'gloss', lambda x, y, z: U(I(sp(x, y, z, -.0015), z-1.056), tube(x, y, z, [(-.780, .775, .990), (-.785, .835, 1.012), (-.795, .90, 1.050)], .016)), ((-.90, -.66), (.74, 1.09), (.96, 1.09)), .0034, 14000)
half('mirrorglass', 'mirror', lambda x, y, z: I(rect(y, z-.10*(y-.95), .955, 1.082, .086, .044, .034), slab(x, -.868, -.862)), ((-.88, -.85), (.85, 1.06), (1.02, 1.15)), .0030, 3000)
half('mirrorled', 'amber', lambda x, y, z: I(abs(z-1.062-.10*(y-.95))-.0042, slab(sp(x, y, z), -.004, .0022), .93-y, -.85-x), ((-.86, -.66), (.92, 1.08), (1.04, 1.09)), .0024, 4000)
wis = [(-.560, .585, 1.012), (-.635, .30, 1.066), (-.645, .04, 1.072)]
half('wiper', 'black', lambda x, y, z: U(tube(x, y, z, wis, .0060), tube(x, y, z, [(-.648, .52, 1.050), (-.668, .02, 1.086)], .0075), I(np.hypot(x+.550, y-.59)-.016, slab(z, .985, 1.022))), ((-.72, -.52), (0, .63), (.97, 1.12)), .0036, 9000)
half('cowl', 'clad', lambda x, y, z: I(slab(x+.10*(y/.6)**2, -.60, -.505), slab(base(x, y, z), -.022, .004-.004*(abs((y+5) % .022-.011) < .004)), .80-z, y-.70), ((-.72, -.48), (0, .72), (.90, 1.01)), .004, 14000)
half('nozzle', 'black', lambda x, y, z: box(x, y, z, (-.38, .28, topz(-.38, .28)+.004), (.014, .011, .006), .004), ((-.41, -.35), (.25, .31), (.93, 1.01)), .0028, 1500)
full('fin', 'gloss', lambda x, y, z: I(poly(x, z, [(-2.46, 1.360, 0), (-2.62, 1.33, 0), (-2.655, 1.428, .012), (-2.62, 1.430, .02)]), abs(y)-.020+.115*clip(z-1.35, 0, .1), r=.006), ((-2.68, -2.44), (-.03, .03), (1.32, 1.45)), .0033, 6000)
full('tankklappe', 'seam', lambda x, y, z: I(abs(rect(x, z, -3.06, .865, .080, .072, .035))-.0020, abs(base(x, y, z))-.0025, y+.5), ((-3.16, -2.96), (-.96, -.76), (.77, .96)), .0024, 7000)
# ---------- Heck: Leuchten als umlaufendes Band mit Lamellen, Abrisskante, Diffusor, vier Endrohre ----------
TB = ((-3.88, -3.22), (.33, .97), (.79, 1.01))
half('tlbox', 'black', lambda x, y, z: (lambda q, b: I(U(I(q-.002, slab(b, -.052, -.043)), I(abs(q)-.0035, slab(b, -.052, -.003)))))(fTL(x, y, z), base(x, y, z)), TB, .0038, 34000)
half('tl', 'red', lambda x, y, z: I(U(I(abs(fTL(x, y, z)+.0135)-.0060, -(abs(y)-.40)), I(mn([abs(z-c-.02*(abs(y)-.6))-.0042 for c in (.872, .930)]), slab(abs(y), .40, .95))), fTL(x, y, z)+.004, slab(base(x, y, z), -.028, -.008)), TB, .0026, 50000)
half('tlfins', 'tailglow', lambda x, y, z: I(fTL(x, y, z)+.024, abs((abs(y)-.6*z+5) % .017-.0085)-.0024, slab(base(x, y, z), -.042, -.024)), TB, .0025, 50000)
half('tlglass', 'tailglass', lambda x, y, z: I(fTL(x, y, z)+.0015, slab(base(x, y, z), -.0095, -.0005)), TB, .0035, 20000, nfun=base)
half('tlrim', 'gloss', lambda x, y, z: I(slab(fTL(x, y, z), -.0050, .0085), slab(base(x, y, z), -.012, .0018), x+3.22, r=.0015), TB, .0024, 40000, nfun=base)
half('zierheck', 'chrome', lambda x, y, z: I(rect(y, z, 0, .902, .275, .0060, .004), slab(base(x, y, z), -.004, .0050), x+3.5, r=.002), ((-3.88, -3.7), (0, .30), (.88, .92)), .0026, 9000)
half('bremse3', 'red', lambda x, y, z: I(rect(y, z, 0, 1.325, .13, .0065, .004), slab(gh(x, y, z), -.030, -.020), x+2.4), ((-2.95, -2.4), (0, .14), (1.30, 1.35)), .0030, 3000)
half('hatch', 'seam', lambda x, y, z: I(abs(rect(y, z, 0, .905, .640, .200, .05))-.0022, abs(base(x, y, z))-.0025, x+3.55, z-1.05), ((-3.90, -3.53), (0, .66), (.66, 1.07)), .0025, 14000)
half('spoiler', 'gloss', lambda x, y, z: I(slab(x-.075*(abs(y)/.6)**2, -3.868, -3.780), slab(base(x, y, z), -.006, .004+.26*clip(-3.800-x+.075*(abs(y)/.6)**2, 0, .065)), 1.046-z, y-.61, r=.003), ((-3.90, -3.66), (0, .63), (1.02, 1.12)), .0032, 16000)
half('diffusor', 'gloss', lambda x, y, z: I(slab(z, .165, .385-.10*st(abs(y), .40, .52)+.05*st(abs(y), .62, .80)), slab(base(x, y, z), -.030, .008), x+3.36, y-.84), ((-3.90, -3.34), (0, .86), (.155, .44)), .0042, 26000)
half('diffrippen', 'clad', lambda x, y, z: I(mn([abs(abs(y)-c)-.0050 for c in (.09, .22, .35)]), slab(z, .160, .300), slab(base(x, y, z), -.02, .036), x+3.55, r=.002), ((-3.93, -3.5), (0, .38), (.15, .31)), .0034, 14000)
def rohr(y, z, g=0.): return mn([rect(y+.35*(z-.262)*s, z, c, .262, .052+g, .036+g, .024) for c, s in ((.505, 1), (.635, -1))])
half('auspuff', 'chrome', lambda x, y, z: I(slab(rohr(y, z), -.0045, .002), slab(x-.45*(y-.5), -3.800, -3.62), r=.001), ((-3.87, -3.60), (.42, .72), (.21, .32)), .0028, 22000)
half('auspuffloch', 'black', lambda x, y, z: I(rohr(y, z, -.003), slab(x, -3.70, -3.68)), ((-3.71, -3.67), (.42, .72), (.21, .32)), .003, 5000)
half('reflektor', 'red', lambda x, y, z: I(rect(abs(y), z-.12*(abs(y)-.7), .690, .455, .085, .0070, .005), slab(base(x, y, z), -.003, .003), x+3.3), ((-3.89, -3.3), (.58, .80), (.43, .49)), .003, 5000)
half('sensorsh', 'black', lambda x, y, z: I(mn([np.hypot(abs(y)-a, z-c)-.0115 for a, c in ((.24, .550), (.60, .555))]), slab(base(x, y, z), -.004, .0018), x+3.3), ((-3.90, -3.4), (.2, .64), (.52, .59)), .0026, 6000)
# ---------- Innenraum, Motor, Fahrwerk: dieselben Teile wie in limo.py (gleicher Radstand, gleiche Sitze) ----------
_h = half
def innen(f): return lambda x, y, z: np.maximum(f(x, y, z), np.minimum(gh(x, y, z), base(x, y, z))+.030)      # nichts darf durch Blech oder Scheibe ragen
def half(name, mat, f, *a, **k): _h(name, mat, innen(f) if name in ('dash', 'dashtrim', 'tuer', 'floor', 'backwall') else (lambda x, y, z: np.maximum(f(x, y, z), -3.66-x)) if name == 'exh' else f, *a, **k)
_q = open(os.path.join(HERE, 'limo.py'), encoding='utf-8').read(); _q = _q[_q.index('# ---------- Innenraum'):_q.index("if '--noao'")]; exec(compile(_q, 'limo.py: Innenraum bis Motor', 'exec'))
if '--noao' not in sys.argv: M.ao()
M.ground = None
M.save(os.path.join(HERE, 'sportlimo'))
