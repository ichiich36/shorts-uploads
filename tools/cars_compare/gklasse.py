"""Mercedes G-Klasse, damals und heute. python gklasse.py alt | neu
alt: 230 G (W460, 1979), kurz, Dreituerer: 4145 (mit Ersatzrad) x 1700 x 1985 mm, Radstand 2400 mm, Spur 1425 mm, 205/80 R16 (Quelle: auto-data.net).
neu: AMG G 63 (W465): 4873 x 1984 x 1971 mm, Radstand 2890 mm, Spur 1650 mm, 275/50 R20 (Quelle: auto-data.net). Eine Bauanleitung fuer beide, weil die Form fast gleich geblieben ist."""
import sys, bpy
from teile import *
FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
ALT = 'alt' in sys.argv; M = Model(); clip = np.clip
def half(name, mat, f, bb, h=.006, tris=None, nfun=None): M.add(name, mat, f, bb, h, 'half', tris=tris, nfun=nfun)
def mix(a, b, t): return a+(b-a)*clip(t, 0, 1)
def P(a, n): return a if ALT else n
WB = P(2.400, 2.890); R = P(.367, .391); TR = P(.7125, .826); BR = P(.205, .275)
# Alle Tabellen sind gemessen: neu an Massblatt und 3D-Scan der Baureihe W463A, alt am Vorgaenger W463 (gleiche Rohkarosserie), auf die Masse des 230 G gebracht.
Z0 = P(.565, .520); ZW = P(1.190, 1.235); ZD = P(1.858, 1.855); ZT = P(1.962, 1.978)                                         # Schweller, Unterkante Fensteraufbau, Regenrinne, Dach
XF = P(.672, .750); XS = P(-.628, -.583); XR = P(-3.075, -3.655); W_ = P(.800, .893)                                         # Front, Scheibe, Heck, halbe Breite
FL = P(.850, .990); sl = .600                                                                                                # Aussenkante der Radlaeufe, Neigung der Scheibe
def T(x, *p): p = np.array(p, float); o = np.argsort(p[:, 0]); return np.interp(x, p[o, 0], p[o, 1]).astype(F)
def sst(a, b, v): t = clip((v-a)/(b-a), 0, 1); return t*t*(3-2*t)
def arch(cx, m): q = P(.93, 1.); return rpoly([(cx+m*a*q, b*P(.965, 1.), c) for a, b, c in ((.520, .30, 0), (.255, .890, .13), (-.290, .890, .13), (-.610, .30, 0))], n=10)
A0, B0 = arch(0, 1), arch(-WB, -1); AR = P(.470, .500)
def wells(x, z): return np.minimum(poly(x, z, A0), poly(x, z, B0))
zl = P(.905, .912); yl = P(.575, .622); rl = P(.090, .098)                                                                  # Scheinwerfer
XL = P(.664, .692); KL = P(.12, .42)                                                                                                          # Vorderkante der Scheinwerfer
def breite(x, z):   # Seitenwand: unten leicht eingezogen, Knick an der Schulter, darueber geneigt; Kotfluegel laufen nach vorn zu
    u = W_+T(z, (.45, P(-.018, -.040)), (.70, P(-.006, -.018)), (.88, 0), (1.02, 0), (1.165, P(-.004, -.009)), (1.19, P(-.010, -.013)), (1.30, P(-.026, -.045)))
    return (u-P(.045, .062)*clip((x-.08)/.52, 0, 1.4)**2.2-.024*clip((XR+.70-x)/.70, 0, 1.2)**2).astype(F)
def front(y, z):   # Bugflaeche: Mitte fast flach, ab den Scheinwerfern schraeg nach hinten, oben und unten leicht zurueck
    a = abs(y); f = T(a, (0, .772), (.30, .762), (.46, .745), (.52, .728), (.62, .682), (.72, .628), (.80, .578), (.86, .520), (.95, .42)) if not ALT else T(a, (0, .692), (.30, .688), (.46, .680), (.52, .672), (.60, .658), (.68, .630), (.74, .588), (.80, .51))
    return (f-.22*clip(abs(z-.90)-.12, 0, 1)**1.4).astype(F)
def zfen(x, y):     # Oberkante der Kotfluegel, neben der Haube
    return T(x, *P(((.70, 1.012), (.55, 1.034), (.30, 1.058), (.10, 1.076), (-.30, 1.112), (-.70, 1.150)), ((.75, 1.070), (.62, 1.092), (.50, 1.112), (.30, 1.134), (.10, 1.153), (-.10, 1.170), (-.30, 1.188), (-.70, 1.218))))-P(.10, .14)*clip(abs(y)-yk(x), 0, 1)
def yk(x): return P(.480, .474)+P(.262, .306)*clip(P(.600, .613)-x, 0, 2)          # halbe Haubenbreite: vorn schmal, hinten fast volle Breite
def fuge2(x, z): return np.minimum.reduce([abs(poly(x, z, rpoly(t))) for t in TUEREN])      # Abstand zu den Tuerfugen (fuer die eingezogenen Blechkanten)
def base(x, y, z):
    a = abs(y)
    vorn = I(x-front(y, z), -.80-x, a-breite(x, z), Z0-z, (z-zfen(x, y))*.98, r=.030)
    tub = I(x-XS+.045, heck(y, z)-x, a-breite(x, z), slab(z, Z0, ZW+.004), r=.026)
    return U(vorn, tub, r=.012)
def heck(y, z): return XR+P(.050, .095)*(abs(y)/.8)**3+.25*clip(z-1.17, 0, 1)
def topf(y, z): return rect(y, z, yl+P(0, .003), zl, P(.105, .132), P(.103, .114), P(.050, .042))      # Mulde um den Scheinwerfer
TUEREN = []
ZL = P(.955, .997); ym = P(.400, .447)
XA = P(-.735, -.714)
if ALT: TUEREN = [[(XA, 1.6), (XA, Z0+.040, .05), (-1.625, Z0+.040, .06), (-1.625, 1.6)]]
else: TUEREN = [[(XA, 1.6), (XA, .545, .05), (-1.692, .545, .05), (-1.692, 1.6)], [(-1.750, 1.6), (-1.750, .545, .05), (-2.290, .545, .08), (-2.430, .640, .10), (-2.560, .930, .16), (-2.588, 1.17, .05), (-2.560, 1.6)]]
def haut(x, y, z):   # Grundform mit Sicken, eingezogenen Tuerfugen und angeformten Radlaeufen
    d = base(x, y, z); a = abs(y); seite = clip((a-W_+.10)/.03, 0, 1)
    d = d+seite*.0050*np.exp(-(fuge2(x, z)/.0060)**2)
    d = d+seite*.0045*np.exp(-((z-1.172)/.0070)**2)*sst(XR+.12, XR+.20, x)*(1-sst(-.60, -.50, x))+seite*.0030*np.exp(-((z-.800)/.0060)**2)*sst(XR+.62, XR+.72, x)*(1-sst(-.60, -.50, x))
    if not ALT:      # breite, flache Radlaeufe mit klarer Kante und schraeger Oberseite
        w = wells(x, z); f = I(slab(w, -.006, .062), a-FL+.10*clip(w-.020, 0, 1)+.030*clip((.60-z)/.25, 0, 1), W_-.16-a, .345-z, r=.012); d = U(d, f, r=.010)
    return d
def body(x, y, z):
    d = S(haut(x, y, z), I(wells(x, z), .46-y), r=.004)
    d = S(d, I(rect(y, z, 0, zl-P(0, .017), ym, P(.110, .128), P(.02, .070)), XF-.055-x), r=.008)
    d = S(d, I(topf(y, z), XL-.075-x-KL*(y-yl)), r=.008)
    d = S(d, I(slab(x, XR+.17, XS-.120), y-W_+.100, slab(z, Z0+.07, 1.6)))
    return S(d, I(slab(x, XS+.09, XF-.130), y-yk(x)+.052, slab(z, .10, 1.4)))
half('body', 'paint', body, ((XR-.05, XF+.06), (0, FL+.01), (min(Z0-.02, P(9, .33)), P(1.23, 1.26))), .0046, 420000)
def haube_z(x, y):  # Haube: breites Plateau, zwei Kanten von der Scheibe nach vorn innen, Flanken fallen zum Kotfluegel ab
    a = abs(y); zc = T(x, *P(((.70, .985), (.665, 1.020), (.625, 1.085), (.585, 1.112), (.50, 1.132), (.30, 1.158), (.10, 1.170), (-.10, 1.182), (-.30, 1.195), (-.70, 1.214)), ((.76, 1.040), (.735, 1.078), (.68, 1.130), (.635, 1.170), (.58, 1.193), (.50, 1.210), (.30, 1.240), (.10, 1.262), (-.10, 1.278), (-.30, 1.288), (-.70, 1.302))))
    ki = P(.300, .298)+P(.12, .195)*(.60-x); return (zc-P(.022, .014)*sst(-.012, .012, a-ki)*(1-sst(.42, .60, x))-P(.34, .48)*clip(a-yk(x)+P(.085, .105), 0, 1)-.010*(a/.6)**2+P(.010, .006)*(1-sst(.42, .60, x))).astype(F)
XH = XS-.020          # Hinterkante der Haube
def hood(x, y, z): return I((z-haube_z(x, y))*.93, (abs(y)-yk(x))*.96, XH-x, x-front(y, z)+.004, zfen(x, yk(x))+.004-z, r=.011)
half('hood', 'paint', lambda x, y, z: S(hood(x, y, z), I(abs(y)-yk(x)+.036, slab(x, XH+.030, XF-.100), z-haube_z(x, y)+.022)), ((XH-.01, XF+.04), (0, P(.83, .87)), (P(.99, 1.05), P(1.24, 1.33))), .0040, 220000)
half('haubenfuge', 'seam', lambda x, y, z: I(abs(abs(y)-yk(x)-.0015)-.0050, slab(x, XH, XF-.02), abs(z-zfen(x, yk(x)))-.006), ((XH-.01, XF), (.44, P(.83, .87)), (P(.99, 1.04), P(1.17, 1.24))), .0032, 16000)
half('haubenfuge_v', 'seam', lambda x, y, z: I(abs(y)-yk(.6)+.004, abs(x-front(y, z)+.006)-.006, abs(z-zfen(XF, 0)-.001)-.0045), ((XF-.12, XF+.03), (0, .52), (P(.99, 1.05), P(1.03, 1.09))), .0030, 7000)
half('windlauf', 'black', lambda x, y, z: I(slab(x, XH-.040, XH+.004), abs(y)-breite(x, z)+.040, slab(z, ZW-.09, haube_z(XH, y)-.012), r=.006), ((XH-.05, XH+.02), (0, W_), (ZW-.10, P(1.23, 1.31))), .0045, 9000)
if not ALT: half('hood_gitter', 'black', lambda x, y, z: I(rect(x, y, -.480, 0, .078, .300, .018), abs(z-haube_z(x, y)-.001)-.0035, U(abs(rect(x, y, -.480, 0, .072, .294, .014))-.006, abs((abs(y)+5) % .020-.010)-.0045)), ((-.57, -.39), (0, .31), (1.27, 1.31)), .0030, 26000)
if not ALT: M.add('hood_stern', 'chrome', lambda x, y, z: I(np.hypot(x-.625, y)-.021, abs(z-haube_z(x, y)-.002)-.003, r=.002), ((.59, .66), (-.03, .03), (1.14, 1.21)), .0022, False, tris=3000)
half('wells', 'dark', lambda x, y, z: np.minimum(I(abs(wells(x, z)-.008)-.011, slab(y, .44, W_-.030), Z0-.10-z), I(wells(x, z), slab(y, .44, .455), Z0-.10-z)), ((-WB-.70, .62), (.42, W_), (Z0-.12, .92)), .008)
# Radlaufverbreiterungen: Bogen steht aus der Seite heraus
if ALT: half('flare', 'black', lambda x, y, z: I(slab(wells(x, z), -.012, .040), W_-.09-abs(y), abs(y)-FL+.35*clip(wells(x, z)-.012, 0, 1), .40-z, r=.012), ((-WB-.68, .60), (W_-.09, FL+.01), (.38, .92)), .0040, 60000)
# ---------- Gesicht ----------
half('grille', 'black', lambda x, y, z: I(rect(y, z, 0, zl-P(0, .017), ym+.004, P(.114, .132), .02), slab(x, XF-.070, XF-.050)), ((XF-.08, XF-.04), (0, ym+.02), (zl-.16, zl+.14)), .004, 9000)
if ALT:
    half('slats', 'black', lambda x, y, z: I(rect(y, z, 0, zl, ym-.004, .110, .015), slab(x, XF-.052, XF-.006), abs((z-zl+.55) % .0366-.0183)-.0065), ((XF-.06, XF), (0, ym), (zl-.12, zl+.12)), .0035, 30000)
    half('grillrim', 'black', lambda x, y, z: I(abs(rect(y, z, 0, zl, ym, .115, .03))-.010, slab(x, XF-.03, front(y, z)+.004), r=.005), ((XF-.04, XF+.035), (0, ym+.02), (zl-.13, zl+.13)), .0035, 12000)
else:
    ko = lambda y, z: rect(y, z, 0, zl-.017, ym-.012, .117, .064)      # Oeffnung mit grossen Eckradien
    half('gitter', 'gloss', lambda x, y, z: I(ko(y, z), slab(x, XF-.052, XF-.040), U(abs((z+.5) % .030-.015)-.0035, abs((y+5) % .046-.023)-.0030)), ((XF-.06, XF-.03), (0, ym), (zl-.14, zl+.12)), .0030, 24000)
    half('slats', 'chrome', lambda x, y, z: I(ko(y, z)+.004, slab(x, XF-.044, front(y, z)-.008-.9*(z-zl)**2), abs((abs(y)+.023) % .046-.023)-.0060-.0020*clip((x-XF)/.02, -1, 0), .108-np.hypot(y, z-zl+.017), r=.004), ((XF-.05, XF+.015), (0, ym), (zl-.14, zl+.12)), .0028, 60000)
    half('grillrim', 'gloss', lambda x, y, z: I(abs(ko(y, z)-.002)-.008, slab(x, XF-.04, front(y, z)+.006), r=.005), ((XF-.05, XF+.035), (0, ym+.02), (zl-.15, zl+.13)), .0030, 24000)
    half('luftschlitz', 'black', lambda x, y, z: I(rect(y, z, 0, .735, .43, .012, .010), slab(x, XF-.03, front(y, z)-.002), r=.004), ((XF-.04, XF+.03), (0, .45), (.71, .76)), .0032, 5000)
    half('sensor', 'black', lambda x, y, z: I(np.hypot(y-.470, z-zl+.004)-.0080, slab(x, XF-.04, front(y, z)+.003), r=.003), ((XF-.05, XF+.03), (.455, .485), (zl-.02, zl+.02)), .0022, 1500)
def stern(u, v, r0):
    a = np.arctan2(u, v); r = np.hypot(u, v); q = (a+np.pi/3) % (2*np.pi/3)-np.pi/3; d = np.maximum(abs(r*np.sin(q))-(r0-r)*.16-.0012, -r*np.cos(q)); return U(I(d, r-r0), abs(r-r0)-r0*.075)
M.add('stern', 'chrome', lambda x, y, z: I(stern(y, z-zl+P(0, .017), P(.068, .100)), slab(x, XF-.012, XF+P(.024, .026)), r=.004), ((XF-.02, XF+.035), (-.112, .112), (zl-.125, zl+.10)), .0024, False, tris=24000)
def hl(name, mat, f, bb, h=.006, tris=None): (a, b), by, bz = bb; half(name, mat, lambda x, y, z: f(x+KL*(y-yl), y, z), ((a-KL*.15, b+KL*.15), by, bz), h, tris)      # Lampen folgen der schraegen Bugflaeche
hl('lampbox', P('paint', 'black'), lambda x, y, z: U(I(topf(y, z)-.004, slab(x, XL-.100, XL-.070)), I(np.hypot(y-yl, z-zl)-rl-.010, slab(x, XL-.09, XL+.006), .0-I(np.hypot(y-yl, z-zl)-rl+.002, XL-.060-x), r=.005)), ((XL-.11, XL+.02), (yl-.15, yl+.15), (zl-.13, zl+.13)), .0036, 22000)
hl('lampring', P('black', 'chrome'), lambda x, y, z: np.hypot(np.hypot(y-yl, z-zl)-rl-.004, x-XL-.018)-.0085, ((XL, XL+.03), (yl-.13, yl+.13), (zl-.13, zl+.13)), .0028, 14000)
if ALT:
    rr = lambda y, z: np.hypot(y-yl, z-zl)
    hl('reflektor', 'chrome', lambda x, y, z: I(rr(y, z)-rl+.003, abs(x-XL+.050-4.6*rr(y, z)**2)-.004), ((XL-.06, XL+.02), (yl-.11, yl+.11), (zl-.11, zl+.11)), .0028, 16000)
    hl('birne', 'lens', lambda x, y, z: np.hypot(rr(y, z), x-XL+.030)-.017, ((XL-.05, XL-.01), (yl-.03, yl+.03), (zl-.03, zl+.03)), .0025, 2500)
    hl('riffel', 'lens', lambda x, y, z: I(rr(y, z)-rl+.004, abs(np.hypot(rr(y, z), x-XL+.27)-.300)-.0022, abs((y-yl+1.0095) % .019-.0095)-.0016-.0028*(abs(z-zl) < .0016)), ((XL-.01, XL+.04), (yl-.11, yl+.11), (zl-.11, zl+.11)), .0017, 40000)
    hl('lampglass', 'glas_klar', lambda x, y, z: I(rr(y, z)-rl+.003, abs(np.hypot(rr(y, z), x-XL+.27)-.303)-.002), ((XL-.01, XL+.04), (yl-.11, yl+.11), (zl-.11, zl+.11)), .0025, 9000)
else:
    hl('lampglass', 'glas_klar', lambda x, y, z: I(np.hypot(y-yl, z-zl)-rl+.003, abs(np.hypot(np.hypot(y-yl, z-zl), x-XL+.29)-.303)-.002), ((XL-.03, XL+.03), (yl-.11, yl+.11), (zl-.11, zl+.11)), .0025, 9000)
    M.add('emblemteller', 'gloss', lambda x, y, z: I(np.hypot(y, z-zl+.017)-.105, slab(x, XL-.030, XL-.010), r=.004), ((XL-.04, XL), (-.11, .11), (zl-.13, zl+.11)), .003, False, tris=6000)
    rq = lambda y, z: np.hypot(y-yl, z-zl)
    hl('led', 'led', lambda x, y, z: I(abs(rq(y, z)-.086)-.0055, slab(x, XL-.030, XL-.012), .020-abs(z-zl), r=.003), ((XL-.05, XL), (yl-.11, yl+.11), (zl-.11, zl+.11)), .0022, 16000)
    hl('ledtraeger', 'gun', lambda x, y, z: U(I(abs(rq(y, z)-.086)-.0105, slab(x, XL-.036, XL-.020), r=.004), I(rq(y, z)-.076, abs(abs(z-zl)-.040)-.0045, slab(x, XL-.036, XL-.018), r=.003)), ((XL-.05, XL), (yl-.11, yl+.11), (zl-.11, zl+.11)), .0024, 16000)
    hl('lens2', 'lens', lambda x, y, z: I(rect(y, z, yl, zl, .058, .026, .024), np.hypot(x-XL+.075, z-zl)-.060, XL-.040-x, r=.004), ((XL-.05, XL), (yl-.07, yl+.07), (zl-.04, zl+.04)), .0022, 12000)
yi = P(.665, .716)
XK = P(.420, .441); ZF = P(1.034, 1.108)
if ALT:
    half('blinker', 'amber', lambda x, y, z: I(rect(x, y, XK, yi, .085, .042, .036), z-ZF-.046+2.2*(x-XK-.015)**2+5*(y-yi)**2, ZF-.05-z, r=.016), ((XK-.11, XK+.10), (yi-.06, yi+.06), (ZF-.055, ZF+.065)), .0028, 14000)
    half('blinkrand', 'black', lambda x, y, z: I(rect(x, y, XK, yi, .092, .049, .042), slab(z, ZF-.05, ZF+.004), r=.005), ((XK-.11, XK+.11), (yi-.065, yi+.065), (ZF-.055, ZF+.02)), .003, 5000)
else:      # flacher Keil aus klarem Glas mit gelber Lampe auf schwarzem Fuss
    keil = lambda x, y, z, g=0.: I(rect(x, y, XK, yi, .092-.35*clip(z-ZF, 0, 1)+g, .054-.30*clip(z-ZF, 0, 1)+g, .016), z-ZF-.034+.16*(x-XK-.075)+.30*clip(abs(y-yi)-.012, 0, 1)-g, r=.006)
    half('blinker', 'glas_klar', lambda x, y, z: I(keil(x, y, z), ZF-.02-z), ((XK-.11, XK+.10), (yi-.07, yi+.07), (ZF-.03, ZF+.06)), .0026, 14000)
    half('blinkkern', 'silver', lambda x, y, z: I(keil(x, y, z)+.010, ZF-.02-z, U(slab(abs(y-yi), .018, .030), slab(x, XK-.02, XK+.012))), ((XK-.11, XK+.10), (yi-.07, yi+.07), (ZF-.03, ZF+.06)), .0026, 6000)
    half('blinklampe', 'amber', lambda x, y, z: np.hypot(np.hypot(x-XK-.035, y-yi), z-ZF-.012)-.013, ((XK+.01, XK+.06), (yi-.02, yi+.02), (ZF-.01, ZF+.03)), .0022, 2000)
    half('blinkrand', 'black', lambda x, y, z: I(rect(x, y, XK, yi, .099, .061, .022), slab(z, ZF-.06, ZF-.004), r=.005), ((XK-.11, XK+.11), (yi-.07, yi+.07), (ZF-.065, ZF+.01)), .003, 6000)
XB = P(.775, .882)
if ALT:
    half('bumper', 'black', lambda x, y, z: S(I(slab(x, XB-.115, XB-.050*(abs(y)/.8)**3), abs(y)-.810, abs(z-.640)-.066, r=.026), I(x-XB+.022+.050*(abs(y)/.8)**3, abs(y)-.785, abs(z-.640)-.046)), ((XB-.13, XB+.01), (0, .82), (.57, .74)), .0045, 14000)
    half('traeger', 'dark', lambda x, y, z: I(slab(x, XF-.10, XB-.03), slab(abs(y), .34, .42), abs(z-.65)-.04), ((XF-.12, XB), (.32, .44), (.6, .7)), .006, 2000)
    half('schuerze', 'paint', lambda x, y, z: I(slab(x, XF-.05, XF-.022), abs(y)-.58, slab(z, Z0+.02, zl-.12), r=.010), ((XF-.04, XF+.01), (0, W_), (Z0, zl-.1)), .006, 5000)
    half('haken', 'dark', lambda x, y, z: np.hypot(np.hypot(x-XB-.018, z-.585)-.026, abs(y)-.38)-.010, ((XB-.03, XB+.06), (.35, .41), (.54, .63)), .003, 4000)
else:
    vy = lambda y: T(abs(y), (0, .882), (.35, .874), (.47, .856), (.60, .785), (.72, .708), (.80, .655), (.88, .590), (.95, .500), (1.0, .40))      # Draufsicht: Mitte flach, Ecken schraeg
    vb = lambda y, z: (vy(y)-.012-.55*clip(.475-z, 0, 1)-.30*clip(z-.640, 0, 1)**1.2).astype(F)
    mit = lambda y, z: rect(y, z, 0, .551, .372, .074, .022); sei = lambda y, z: poly(abs(y), z, [(.507, .489, .02), (.569, .420, .02), (.795, .420, .04), (.850, .495, .04), (.850, .627, .03), (.507, .627, .02)])
    def stoss(x, y, z):
        a = abs(y); d = I(np.minimum(XF-.09, front(y, .72)-.05)-x, x-vb(y, z), a-.968+1.1*clip(.50-z, 0, 1)**1.3+.40*clip(z-.68, 0, 1), slab(z, .372, .722), r=.018); d = S(d, I(wells(x, z)-.004, .5-a), r=.004)
        d = S(d, I(mit(y, z), vb(y, z)-.085-x), r=.010); d = S(d, I(sei(y, z), vb(y, z)-.085-x), r=.010); return d+.0050*np.exp(-((z-.655)/.006)**2)*clip((abs(y)-.47)/.03, 0, 1)
    half('bumper', 'paint', stoss, ((.40, XB+.01), (0, .985), (.35, .74)), .0043, 190000)
    half('stoss_i', 'black', lambda x, y, z: I(x-vb(y, z)+.068, vb(y, z)-.092-x, U(mit(y, z), sei(y, z))-.008), ((XB-.36, XB-.04), (0, .92), (.40, .65)), .0050, 12000)
    wabe = lambda u, v, q: np.maximum.reduce([abs((u*np.cos(b)+v*np.sin(b)+7*q) % q-q/2) for b in (0.,)])*0+U(abs((u*.866+v*.5+7*q) % q-q/2)-.0026, abs((u*.866-v*.5+7*q) % q-q/2)-.0026)      # Rautengitter
    half('stoss_g', 'gloss', lambda x, y, z: I(U(mit(y, z), sei(y, z))-.003, abs(x-vb(y, z)+.052)-.0045, wabe(abs(y), z, .024)), ((XB-.36, XB-.03), (0, .92), (.40, .65)), .0028, 90000)
    half('stoss_l', 'gloss', lambda x, y, z: I(sei(y, z)-.004, abs(x-vb(y, z)+.030)-.018, abs(z-.538)-.027, r=.004), ((XB-.33, XB-.01), (.48, .88), (.49, .59)), .0034, 14000)
    half('stoss_z', 'silver', lambda x, y, z: I(sei(y, z)-.002, abs(x-vb(y, z)+.010)-.004, abs(z-.512)-.0045), ((XB-.33, XB+.01), (.48, .88), (.50, .53)), .0030, 5000)
    half('strebe', 'silver', lambda x, y, z: I(rect(abs(y), z, .436, .584, .040, .092, .010), abs(x-vb(y, z))-.0070, r=.003), ((XB-.10, XB+.01), (.38, .49), (.48, .69)), .0034, 9000)
    half('kennz', 'white', lambda x, y, z: I(rect(y, z, 0, .628, .260, .055, .008), slab(x, XB-.030, XB+.004), r=.002), ((XB-.04, XB+.01), (0, .27), (.56, .69)), .0036, 3000)
    half('schutz', 'silver', lambda x, y, z: I(slab(x-vb(y, z), -.090, .012), abs(y)-.500-.9*(z-.372), slab(z, .366, .436), r=.008), ((XB-.24, XB+.02), (0, .58), (.35, .45)), .0038, 14000)
    half('schutzfins', 'black', lambda x, y, z: I(slab(x-vb(y, z), -.03, .015), abs((y+5+.0725) % .145-.0725)-.026, abs(y)-.47, slab(z, .362, .398), r=.004), ((XB-.24, XB+.02), (0, .5), (.35, .41)), .0036, 6000)
    half('schuerze', 'paint', lambda x, y, z: I(slab(x, XF-.05, XF-.022), abs(y)-.58, slab(z, Z0+.02, zl-.12), r=.010), ((XF-.04, XF+.01), (0, W_), (Z0, zl-.1)), .006, 5000)
# ---------- Aufbau: steile Scheibe, senkrechte Seiten, Regenrinne ----------
WS = lambda x, z: (x-XS+(z-ZW)*sl)*.857
def tw(z): return T(z, *P(((1.10, .803), (1.19, .790), (1.30, .776), (1.40, .766), (1.60, .748), (1.80, .737), (1.90, .735)), ((1.15, .884), (1.20, .877), (1.30, .848), (1.40, .826), (1.60, .797), (1.80, .776), (1.90, .772))))
def shell(x, y, z): a = abs(y); return I(WS(x, z)-.006+.050*(a/.72)**2.6, heck(y, z)-x, (a-tw(z)+.020*clip((XR+.7-x)/.7, 0, 1)**2)*.985, r=.030).astype(F)
zu, zo = P(1.262, 1.288), P(1.738, 1.742); xo = lambda z: XS-(z-ZW)*sl
if ALT: FEN = [[(xo(zu)-.115, zu, .02), (-1.545, zu, .045), (-1.545, zo, .045), (xo(zo)-.115, zo, .04)], [(-1.700, zu, .05), (-2.880, zu, .05), (-2.850, zo, .05), (-1.700, zo, .05)]]; TH = [-1.625]
else: FEN = [[(xo(zu)-.115, zu, .02), (-1.605, zu, .045), (-1.605, zo, .045), (xo(zo)-.115, zo, .04)], [(-1.842, zu, .045), (-2.452, zu, .045), (-2.452, zo, .045), (-1.842, zo, .045)], [(-2.735, zu, .05), (-3.395, zu, .05), (-3.320, zo, .05), (-2.735, zo, .05)]]; TH = [-1.692, -2.560]
def dlo(x, z, g=0.): return np.minimum.reduce([poly(x, z, f) for f in FEN])-g
hf = lambda y, z, g: poly(abs(y), z, rpoly([(-1, P(1.300, 1.340)), (P(.690, .755), P(1.300, 1.340), .06), (P(.635, .672), P(1.775, 1.795), .06), (-1, P(1.775, 1.795))]))-g      # Frontscheibe
hh = lambda y, z, g: rect(y, z, 0, P(1.535, 1.527), P(.545, .500), P(.225, .250), .055)-g                                                                         # Heckscheibe
def wins(x, y, z, g=0.): return U(I(dlo(x, z, g), .45-y), I(hf(y, z, g), slab(x, XS-.52, XS+.05)), I(hh(y, z, g), x-XR-.30))
def cab(x, y, z): d = shell(x, y, z); return S(I(S(d, d+.036), slab(z, ZW-.012, ZD)), wins(x, y, z))
half('cab', 'paint', cab, ((XR, XS+.02), (0, W_), (ZW-.02, ZD+.01)), .0050, 170000)
half('gasket', 'black', lambda x, y, z: I(abs(shell(x, y, z)-.002)-.0085, abs(wins(x, y, z)-.006)-.012, slab(z, ZW, ZD)), ((XR-.01, XS+.03), (0, W_+.01), (ZW, ZD)), .0036, 110000)
half('glass', 'glass', lambda x, y, z: I(shell(x, y, z)+.009, -(shell(x, y, z)+.032), wins(x, y, z)-.004), ((XR, XS+.02), (0, W_), (ZW, ZD)), .006, 24000, nfun=shell)
xd = XS-(ZD-ZW)*sl; XD = heck(0, ZD); plan = lambda x, y, g=0.: I(slab(x, XD-.012+P(.03, .05)*(abs(y)/.8)**3, xd+.028-.050*(abs(y)/.72)**2.6), abs(y)-tw(ZD)-.014+.018*clip((XR+.7-x)/.7, 0, 1)**2, r=.070)-g
def dach(x, y, z):
    a = abs(y); rip = .0075*(1-sst(.010, .018, abs((a+.0725) % .145-.0725)))*(1-sst(.46, .47, a))*sst(XD+.16, XD+.18, x)*(1-sst(-2.05, -2.00, x)) if not ALT else .0055*(1-sst(.012, .026, abs((a+.07) % .14-.07)))*(1-sst(.50, .52, a))*sst(XD+.12, XD+.18, x)*(1-sst(xd-.35, xd-.25, x))
    zt = ZT-T(x-xd, (.02, .085), (-.05, .072), (-.15, .048), (-.25, .030), (-.40, .014), (-.65, .005), (-1.2, 0), (XD+.55-xd, .004), (XD+.10-xd, .022), (XD-xd, .034))-T(a, (0, 0), (.40, .005), (.50, .012), (.60, .026), (.65, .038), (.70, .054), (.74, .070), (.80, .10))*clip((x-xd)/-.25, .25, 1)
    return I(I(plan(x, y), (z-zt-rip)*.95, r=.016), ZD-.012-z)
half('dach', 'roof', dach, ((XR, xd+.06), (0, W_), (ZD-.02, ZT+.02)), .0044, 170000)
half('rinne', P('paint', 'black'), lambda x, y, z: np.hypot(plan(x, y, .003), z-ZD)-.0095, ((XR, xd+.06), (0, W_+.02), (ZD-.015, ZD+.015)), .0036, 40000)
if ALT: half('stege', 'black', lambda x, y, z: I(slab(x, -1.110, -1.090), abs(shell(x, y, z)+.004)-.008, slab(z, zu, zo), .4-y), ((-1.13, -1.07), (.4, W_), (zu-.01, zo+.01)), .004, 3000)
else: half('schlitz', 'black', lambda x, y, z: I(poly(x, z, rpoly([(-3.475, 1.30, .012), (-3.452, 1.30, .012), (-3.385, 1.735, .012), (-3.408, 1.735, .012)])), abs(shell(x, y, z))-.004, .4-y), ((-3.49, -3.37), (.4, W_), (1.28, 1.75)), .0034, 5000)
# ---------- Tueren, Scharniere aussen, Schutzleiste, Griffe ----------
seams = [XA]+TH; S_c = surface_y(lambda x, y, z: shell(x, y, z), 1.0, .4)
S_h0 = surface_y(base, 1.1, .3); S_h = lambda x, z: S_h0(x, z)-.0016
def tuer(k, xa, xe, bogen):
    q = rpoly(TUEREN[k]); q = q[np.argsort(-np.arange(len(q)))]; q = q[(q[:, 1] < 1.5)]; e0, e1 = q[0], q[-1]; pts = [(e0[0], ZW-.004)]+[tuple(p) for p in q]+[(e1[0], ZW-.004)]
    seam(M, f'tuer{k}', S_h, pts, .0036); seam(M, f'tuero{k}', S_c, [(xe, ZW+.004), (xe, zo+.035), (xa-(zo+.035-ZW)*sl*(k == 0), zo+.035)]+([(xa, ZW+.004)] if k else [])+[], .0036)
hatN = []; e = [(seams[0], seams[1])]+([] if ALT else [(-1.750, -2.575)])
for k, (xa, xe) in enumerate(e): tuer(k, xa, xe, k == len(e)-1 and abs(xe+WB) < AR+.35 and not ALT)
scx = [xa for xa, _ in e]
half('scharnier', P('paint', 'paint'), lambda x, y, z: U(*[U(I(np.hypot(x-c-.004, (abs(y)-breite(x, z))-.006)-.0125, abs(z-q)-.040, r=.004), I(slab(x, c-.070, c+.050), abs((abs(y)-breite(x, z))-.001)-.0065, abs(z-q)-.023+.10*abs(x-c), r=.004), r=.004) for c in scx for q in P((.74, 1.075), (.690, 1.105))]), ((min(scx)-.09, max(scx)+.07), (W_-.05, W_+.04), (.63, 1.16)), .0034, 26000)
lx = lambda x: U(slab(x, *P((XR+.03, -.76), (-3.530, -2.640))), slab(x, *P((-.70, -.46), (-2.300, -1.785))), slab(x, *P((-.70, -.46), (-1.400, -.755))), slab(x, *P((.42, .60), (-.680, -.560))), slab(x, *P((.42, .60), (-.470, .480))))      # Schutzleiste, unterbrochen an Tueren und Griffen
half('leiste', 'black', lambda x, y, z: I(abs(z-ZL)-P(.024, .021), slab((abs(y)-breite(x, z)), -.006, .016), lx(x), r=.005), ((XR, XF), (W_-.12, W_+.035), (ZL-.045, ZL+.045)), .0036, 34000)
if not ALT: half('leiste_e', 'silver', lambda x, y, z: I(abs(z-ZL)-.0085, slab((abs(y)-breite(x, z)), .006, .0185), lx(x)+.012, r=.002), ((XR, .50), (W_-.12, W_+.035), (ZL-.015, ZL+.015)), .0030, 16000)
gx = [P(-1.500, -1.545), -2.435][:P(1, 2)]; zg = P(1.075, .990); sb = lambda x, y, z: abs(y)-breite(x, z)
half('griff', 'black', lambda x, y, z: U(*[U(I(rect(x, z, c, zg, .108, .0165, .008), slab(sb(x, y, z), .026, .044), r=.005), I(slab(abs(x-c), .072, .104), abs(z-zg)-.014, slab(sb(x, y, z), -.004, .036), r=.003), r=.004) for c in gx]), ((min(gx)-.13, max(gx)+.13), (W_-.03, W_+.06), (zg-.03, zg+.03)), .0030, 14000)
half('griffmulde', P('paint', 'paint'), lambda x, y, z: U(*[I(abs(np.hypot((x-c)*.80, z-zg)-.044)-.004, abs(sb(x, y, z))-.0035) for c in gx]), ((min(gx)-.13, max(gx)+.13), (W_-.03, W_+.02), (zg-.06, zg+.06)), .0030, 8000)
half('knopf', 'chrome', lambda x, y, z: U(*[I(np.hypot(x-c+.080, z-zg)-.0095, slab(sb(x, y, z), .03, .047), r=.002) for c in gx]), ((min(gx)-.12, max(gx)+.1), (W_-.03, W_+.07), (zg-.015, zg+.015)), .0025, 3000)
if not ALT: seam(M, 'fuge_a', S_h, [(-.628, 1.166), (-.560, 1.045), (-.417, .800)], .0032)      # schraege Blechfuge hinter dem Kotfluegel
if ALT: half('mirror', 'black', lambda x, y, z: U(I(rect(y, z, .925, 1.345, .062, .092, .02), slab(x, -.830, -.782), r=.020), capsule(x, y, z, (-.805, .87, 1.26), (-.79, W_-.02, 1.215), .010)), ((-.85, -.75), (.73, 1.0), (1.19, 1.45)), .004)
else:
    sp = lambda x, y, z: I(rect(y, z, .990, 1.340, .108, .082-.16*clip(y-1.00, 0, 1), .046), -.970-x, x+.790+2.2*(y-.93)**2+7.0*(z-1.335)**2, r=.022)
    half('mirror', 'paint', lambda x, y, z: I(sp(x, y, z), 1.318-z), ((-.99, -.76), (.86, 1.12), (1.30, 1.44)), .0036, 24000)
    half('mirror_u', 'gloss', lambda x, y, z: U(I(sp(x, y, z), z-1.314), I(slab(x, -.935, -.800), poly(y, z, [(.80, 1.190, .01), (.80, 1.290, .01), (.93, 1.300, .01), (.93, 1.262, .01), (.895, 1.195, .01)]), r=.012), r=.014), ((-.99, -.76), (.79, 1.12), (1.17, 1.33)), .0036, 18000)
    half('blinkleiste', 'amber', lambda x, y, z: I(abs(sp(x, y, z)-.001)-.0025, abs(z-1.322)-.0045, slab(y, .96, 1.09), -.90-x), ((-.92, -.76), (.94, 1.11), (1.31, 1.335)), .0026, 3000)
half('mirrorglass', 'steel', (lambda x, y, z: I(rect(y, z, .925, 1.345, .052, .082, .015), slab(x, -.832, -.822))) if ALT else (lambda x, y, z: I(rect(y, z, .990, 1.340, .096, .070-.16*clip(y-1.00, 0, 1), .038), slab(x, -.978, -.967))), ((-.99, -.80), (.8, 1.16), (1.24, 1.45)), .0035)
half('wiper', 'black', lambda x, y, z: tube(x, y, z, [(xo(zu)+.030, .12, zu+.012), (xo(zu+.055)+.014, .20, zu+.055), (xo(zu+.075)+.010, .66, zu+.075)], .0075), ((xo(zu+.10)-.01, xo(zu)+.05), (.08, .70), (zu-.01, zu+.10)), .0036)
if not ALT:
    half('auspuff', 'chrome', lambda x, y, z: U(*[S(np.hypot(np.hypot((x-c)*.78, z-.325), np.maximum(slab(abs(y), .60, .925), 0))-.036, I(np.hypot((x-c)*.78, z-.325)-.030, .8-abs(y))) for c in (-1.965, -2.085)]), ((-2.17, -1.88), (.55, .97), (.28, .37)), .0032, 14000)
    half('trittbrett', 'clad', lambda x, y, z: I(slab(x, -2.300-.35*(.51-z), -.655+.35*(.51-z)), abs(y)-.952+.0045*np.cos(z*2*np.pi/.030), .70-abs(y), slab(z, .372, .505), r=.010), ((-2.36, -.59), (.69, .97), (.36, .52)), .0042, 30000)
    half('trittkante', 'silver', lambda x, y, z: I(slab(x, -2.28, -.67), slab(abs(y), .880, .950), slab(z, .503, .510), r=.002), ((-2.32, -.64), (.87, .96), (.495, .515)), .0035, 6000)
    M.add('v8badge', 'chrome', lambda x, y, z: I(text(-x, z, 'V8 BITURBO', .020, FONT, .520, .945, .9), slab(y-breite(x, z), -.003, .004)), ((-.62, -.41), (W_-.09, W_+.02), (.92, .98)), .0018, False, tris=9000)
# ---------- Heck: grosse Tuer rechts angeschlagen, Ersatzrad, Leuchten unten ----------
TB = P(.535, .570); hk = lambda y, z: heck(y, z)      # halbe Breite der Hecktuer; hk: Heckflaeche
half('heckfuge', 'seam', lambda x, y, z: I(abs(rect(y, z, 0, P(1.215, 1.260), TB, P(.600, .560), .035))-.0032, abs(x-hk(y, z))-.005), ((XR-.01, XR+.30), (0, TB+.02), (.60, ZD)), .0035, 14000)
if ALT:
    half('tl', 'red', lambda x, y, z: I(rect(y, z, W_-.095, .735, .050, .085, .012), hk(y, z)-.030-.0018*np.cos(z*2*np.pi/.017)-x, x-hk(y, z)-.02, r=.010), ((XR-.03, XR+.09), (W_-.16, W_-.03), (.64, .83)), .0026, 16000)
    half('tlrand', 'black', lambda x, y, z: I(rect(y, z, W_-.095, .765, .057, .122, .018), abs(x-hk(y, z))-.016, r=.006), ((XR-.03, XR+.09), (W_-.17, W_-.02), (.63, .90)), .0035, 5000)
    half('tlb', 'amber', lambda x, y, z: I(rect(y, z, W_-.095, .845, .050, .024, .010), slab(x-hk(y, z), -.034, .02), r=.010), ((XR-.04, XR+.09), (W_-.16, W_-.03), (.81, .88)), .0032, 6000)
    half('stoss_h', 'black', lambda x, y, z: I(XR-.10+.05*(abs(y)/.9)**3-x, x-XR-.06, slab(abs(y), .42, .80), slab(z, .555, .665), r=.034), ((XR-.11, XR+.07), (.38, .83), (.54, .68)), .005, 14000)
else:
    lz = lambda y, z: rect(y, z, .705, .757, .122, .044, .020)
    half('tlrand', 'black', lambda x, y, z: I(lz(y, z), abs(x-hk(y, z)+.004)-.018, r=.006), ((XR-.03, XR+.14), (.56, .85), (.70, .82)), .0034, 9000)
    half('tl', 'red', lambda x, y, z: I(lz(y, z)+.010, slab(x-hk(y, z), -.034, .0), U(-(rect(y, z, .690, .757, .078, .010, .008)-.006), x-hk(y, z)+.026), r=.004), ((XR-.04, XR+.12), (.56, .85), (.70, .82)), .0028, 16000)
    half('tll', 'white', lambda x, y, z: I(rect(y, z, .690, .757, .074, .009, .007), slab(x-hk(y, z), -.030, -.01)), ((XR-.04, XR+.10), (.60, .78), (.74, .775)), .0028, 4000)
    vh = lambda y, z: T(abs(y), (0, XR-.085), (.50, XR-.082), (.70, XR-.055), (.82, XR), (.92, XR+.11), (1.0, XR+.24))+.45*clip(.50-z, 0, 1)
    def heckst(x, y, z):
        a = abs(y); d = I(vh(y, z)-x, x-XR-.42, a-.965+.8*clip(.50-z, 0, 1)**1.2, slab(z, .395, .690), r=.022); d = S(d, I(wells(x, z)-.004, .5-a), r=.004); d = S(d, I(slab(x, XR+.02, XR+.5), a-.80, .60-z))
        return S(d, I(rect(y, z, 0, .600, .285, .070, .012), x-vh(y, z)-.022), r=.006)
    half('stoss_h', 'paint', heckst, ((XR-.10, XR+.43), (0, .985), (.38, .70)), .0045, 110000)
    half('strebe_h', 'silver', lambda x, y, z: I(rect(abs(y), z, .428, .582, .040, .088, .010), abs(x-vh(y, z))-.0070, r=.003), ((XR-.10, XR-.05), (.37, .49), (.48, .69)), .0034, 7000)
    half('rueckstr', 'red', lambda x, y, z: I(rect(y, z, .690, .612, .105, .011, .006), abs(x-vh(y, z))-.004), ((XR-.09, XR+.06), (.57, .81), (.59, .63)), .0030, 4000)
    half('plate', 'white', lambda x, y, z: I(rect(y, z, 0, .600, .262, .056, .008), slab(x-vh(y, z), .012, .024)), ((XR-.09, XR-.05), (0, .27), (.53, .67)), .0036, 3000)
    half('bremslicht', 'red', lambda x, y, z: I(rect(y, z, 0, 1.815, .19, .010, .006), abs(x-hk(y, z)+.006)-.010, r=.003), ((XR+.10, XR+.20), (0, .21), (1.79, 1.84)), .0032, 4000)
yh = TB+.004; M.add('heckscharnier', 'paint', lambda x, y, z: U(*[U(I(np.hypot(x-hk(y, z)+.010, y-yh)-.013, abs(z-q)-.042, r=.004), I(slab(x-hk(y, z), -.012, .02), abs(y-yh)-.055, abs(z-q)-.026+.12*abs(y-yh), r=.004), r=.004) for q in (.89, 1.20)]), ((XR-.03, XR+.10), (yh-.07, yh+.07), (.83, 1.26)), .0034, False, tris=12000)
yg = P(-.400, -.440); M.add('heckgriff', 'black', lambda x, y, z: U(I(rect(y, z, yg, 1.0, .092, .018, .008), slab(x-hk(y, z), -.040, -.022), r=.005), I(slab(abs(y-yg), .060, .088), abs(z-1.0)-.015, slab(x-hk(y, z), -.034, .01), r=.003), r=.004), ((XR-.05, XR+.06), (yg-.12, yg+.12), (.96, 1.04)), .003, False, tris=8000)
M.add('griffrahmen', 'paint', lambda x, y, z: I(abs(rect(y, z, yg, 1.0, .112, .062, .014))-.0035, abs(x-hk(y, z))-.004), ((XR-.02, XR+.06), (yg-.13, yg+.13), (.92, 1.08)), .003, False, tris=6000)
M.add('schrift', 'chrome', lambda x, y, z: I(text(-y, z, P('230 G', 'G 63'), P(.055, .052), FONT, P(-.665, -.720), P(1.06, .890), P(1.0, 1.1)), slab(x-hk(y, z), -.008, .004)), ((XR-.02, XR+.12), (.44, .85), (.85, 1.13)), .0025, False, tris=9000)
# ---------- Innenraum ----------
yd = P(.36, .40)
def seat(cx, w, cy): return lambda x, y, z: U(box(x, y, z, (cx, cy, 1.00), (.24, w, .08), .05), box(x, y, z, (cx-.27-.20*(z-1.25), cy, 1.28), (.060, w-.01, .24), .05), box(x, y, z, (cx-.36, cy, 1.57), (.04, .11, .06), .03))
half('seat1', 'interior', seat(-1.33, .23, yd), ((-1.80, -1.05), (.08, .68), (.88, 1.66)), .008); half('seat2', 'interior', seat(P(-2.35, -2.25), .30, .33), ((-2.85, -1.95), (0, .66), (.88, 1.66)), .009)
half('dash', 'black', lambda x, y, z: U(box(x, y, z, (-.860, 0, 1.17), (.10, W_-.135, .070), .03), box(x, y, z, (-.900, yd, 1.265), (.07, .17, .040), .02)), ((-1.0, -.74), (0, W_-.05), (1.06, 1.33)), .008)
half('floor', 'dark', lambda x, y, z: box(x, y, z, ((XR+XS)/2, 0, .70), ((XS-XR)/2-.06, W_-.06, .04), .01), ((XR, XS), (0, W_), (.64, .76)), .014)
M.add('steer', 'black', lambda x, y, z: U(np.hypot(np.sqrt(((x+1.08)*.45+(z-1.33)*.893)**2+(y-yd)**2)-.190, (x+1.08)*.893-(z-1.33)*.45)-.012, capsule(x, y, z, (-1.08, yd, 1.33), (-.80, yd, 1.20), .030), *[capsule(x, y, z, (-1.08, yd, 1.33), (-1.08-.18*.45*np.cos(a), yd+.18*np.sin(a), 1.33-.18*.893*np.cos(a)), .012) for a in (0, 1.9, -1.9)]), ((-1.30, -.76), (yd-.22, yd+.22), (1.08, 1.56)), .006, False)
# ---------- Leiterrahmen, Achsen, Federn: das Gerippe der G-Klasse ----------
half('frame', 'dark', lambda x, y, z: U(I(slab(x, XR+.02, XB-.06), rect(y, z, P(.40, .45), .56, .038, .055, .010)), *[I(np.hypot(x-c, z-.56)-.035, abs(y)-.42) for c in (.45, -.75, -1.45, -WB+.50, XR+.10)]), ((XR, XB-.04), (0, .52), (.49, .63)), .008)
def achse(cx, q): return lambda x, y, z: U(I(np.hypot(x-cx, z-R)-.040, abs(y)-TR+.08), np.hypot(np.hypot(x-cx, (y-q)*.95), z-R)-.135, r=.03)
half('axle_r', 'cast', achse(-WB, 0), ((-WB-.17, -WB+.17), (0, TR), (.20, .54)), .008)
if ALT: half('axle_f', 'cast', achse(0, 0), ((-.17, .17), (0, TR), (.20, .54)), .008)
else: half('axle_f', 'cast', lambda x, y, z: U(box(x, y, z, (0, 0, R), (.12, .12, .10), .04), capsule(x, y, z, (0, .1, R), (0, TR-.05, R), .022), capsule(x, y, z, (.16, .42, .36), (0, TR-.08, .29), .022), capsule(x, y, z, (-.16, .42, .36), (0, TR-.08, .29), .022)), ((-.20, .20), (0, TR), (.25, .52)), .007)
coil(M, 'coil_f', (0, .50, 0), .062, R+.05, .82, 6, .0080); coil(M, 'coil_r', (-WB, .50, 0), .066, R+.05, .82, 6, .0085)
half('lenker', 'steel', lambda x, y, z: U(capsule(x, y, z, (-WB+.03, .46, R), (-WB+.75, .40, .50), .024), *([capsule(x, y, z, (-.03, .46, R), (-.70, .40, .50), .024)] if ALT else [])), ((-WB-.02, .02), (.35, .50), (.32, .55)), .008)
half('shaft', 'steel', lambda x, y, z: U(capsule(x, y, z, (-.14, 0, R+.02), (-1.15, .0, .52), .025), capsule(x, y, z, (-1.40, 0, .52), (-WB+.14, 0, R+.02), .030)), ((-WB, 0), (0, .05), (.33, .58)), .006)
# ---------- Raeder ----------
W = Model(); tyre(W, R, BR, P(.205, .256), P(38, 46))
if ALT:
    def rim(x, y, z):
        r = np.hypot(x, z); a = np.arctan2(z, x); p = 2*np.pi/8; u = (a+p/2) % p-p/2; f = .062-.030*clip((r-.10)/.05, 0, 1)+.020*clip((r-.165)/.03, 0, 1)
        d = I(r-.206, abs(y-f+.006)-.008, r=.004); d = S(d, I(rect(u*r, r, 0, .158, .024, .013, .010), .0-y)); return U(d, I(abs(r-.203)-.007, abs(y)-.086), np.hypot(r-.209, abs(y)-.084)-.008, r=.006)
    W.add('rim', 'silver', rim, ((-.225, .225), (-.10, .10), (-.225, .225)), .0036, False, tris=20000)
    W.add('cap', 'black', lambda x, y, z: I(np.hypot(x, z)-.055, slab(y, .03, .105), r=.012), ((-.06, .06), (.02, .11), (-.06, .06)), .003, False)
    W.add('nuts', 'chrome', lambda x, y, z: I(np.hypot(((np.arctan2(z, x)) % (2*np.pi/5)-np.pi/5)*.082, np.hypot(x, z)-.082)-.011, slab(y, .04, .078)), ((-.10, .10), (.03, .09), (-.10, .10)), .003, False)
    W.add('drum', 'dark', lambda x, y, z: I(np.hypot(x, z)-.17, slab(y, -.09, .02)), ((-.18, .18), (-.1, .03), (-.18, .18)), .006, False)
else:
    def rim(x, y, z):
        r = np.hypot(x, z); a = np.arctan2(z, x); p = 2*np.pi/10; u = abs((a+p/2) % p-p/2)*r; f = .122-.034*clip((.27-r)/.20, 0, 1)**1.3; b = .0125+.0105*clip((r-.08)/.20, 0, 1)
        sp = S(I(u-b, abs(y-f+.016)-.016, r-.280, r=.005), I(u-b+.0075, f-.007-y, .105-r), r=.002)
        return U(sp, I(r-.070, abs(y-f+.020)-.020, r=.010), I(abs(r-.279)-.008, abs(y)-.128), np.hypot(r-.287, abs(y)-.126)-.0075, r=.005)
    W.add('rim', 'gun', rim, ((-.305, .305), (-.145, .145), (-.305, .305)), .0036, False, tris=60000)
    W.add('rimrand', 'chrome', lambda x, y, z: np.hypot(np.hypot(x, z)-.284, y-.1335)-.0032, ((-.30, .30), (.12, .15), (-.30, .30)), .0030, False, tris=16000)
    W.add('muttern', 'steel', lambda x, y, z: I(np.hypot(((np.arctan2(z, x)) % (2*np.pi/5)-np.pi/5)*.054, np.hypot(x, z)-.054)-.0090, slab(y, .06, .088), r=.002), ((-.07, .07), (.05, .10), (-.07, .07)), .0026, False, tris=4000)
    W.add('cap', 'chrome', lambda x, y, z: I(np.hypot(x, z)-.034, slab(y, .06, .098), r=.005), ((-.04, .04), (.05, .11), (-.04, .04)), .003, False)
    W.add('disc', 'steel', lambda x, y, z: I(slab(np.hypot(x, z), .08, .228), slab(y, .0, .030)), ((-.24, .24), (-.01, .04), (-.24, .24)), .005, False)
    W.add('caliper', 'red', lambda x, y, z: I(slab(np.hypot(x, z), .150, .262), slab(y, -.030, .062), abs(np.arctan2(z, x)-.5)-.45, r=.012), ((0, .28), (-.04, .07), (-.03, .28)), .005, False)
    W.add('dish', 'black', lambda x, y, z: I(np.hypot(x, z)-.285, slab(y, -.04, -.025)), ((-.29, .29), (-.05, -.015), (-.29, .29)), .006, False)
wheels(M, W, ((0, 'f', TR, R), (-WB, 'r', TR, R)))
# Ersatzrad an der Hecktuer
ZE, YE, k = P(1.13, 1.168), P(.10, .140), P(.95, .92)
if ALT:
    for p in W.parts:
        if p['name'] in ('drum', 'nuts'): continue
        v, n = p['v']*k, p['n']; M.parts.append(dict(name='spare_'+p['name'], mat=p['mat'], v=np.column_stack([-v[:, 1]+XR-.110, v[:, 0]+YE, v[:, 2]+ZE]).astype(F), n=np.column_stack([-n[:, 1], n[:, 0], n[:, 2]]).astype(F), f=p['f']))
else:
    M.add('spare_reifen', 'rubber', lambda x, y, z: I(slab(np.hypot(y-YE, z-ZE), .22, .392), slab(x, XR-.235, XR-.004), r=.03), ((XR-.25, XR+.01), (YE-.41, YE+.41), (ZE-.41, ZE+.41)), .006, False, tris=20000)
    M.add('spare_deckel', 'paint', lambda x, y, z: I(np.hypot(y-YE, z-ZE)-.375, XR-.262+.13*np.hypot(y-YE, z-ZE)**2-x, x-XR+.10, r=.026), ((XR-.29, XR-.09), (YE-.39, YE+.39), (ZE-.39, ZE+.39)), .005, False, tris=16000)
    M.add('spare_ring', 'chrome', lambda x, y, z: np.hypot(np.hypot(y-YE, z-ZE)-.382, x-XR+.235)-.008, ((XR-.25, XR-.22), (YE-.40, YE+.40), (ZE-.40, ZE+.40)), .004, False, tris=14000)
    M.add('spare_stern', 'chrome', lambda x, y, z: I(stern(-(y-YE), z-ZE, .075), slab(x, XR-.269, XR-.252)), ((XR-.275, XR-.245), (YE-.09, YE+.09), (ZE-.09, ZE+.09)), .0026, False, tris=16000)
if '--noao' not in sys.argv: M.ao()
M.save('models/g79' if ALT else 'models/g25')
