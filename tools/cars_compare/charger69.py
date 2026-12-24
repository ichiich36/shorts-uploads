"""Dodge Charger R/T (1969): 5283 x 1948 x 1346 mm, Radstand 2972 mm (Quelle: ultimatespecs.com).
Seiten-, Front- und Heckmasse an einer Masszeichnung gemessen, Querschnitte zusaetzlich an einem unabhaengigen Modell des Jahrgangs 1968 geprueft (vorlagen/)."""
import sys, bpy
from scipy.interpolate import PchipInterpolator
from teile import *
FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'; KURSIV = '/usr/share/fonts/truetype/liberation/LiberationSans-BoldItalic.ttf'
M = Model(); WB = 2.972; R = .350; TR = .757; clip = np.clip
def half(name, mat, f, bb, h=.006, tris=None, nfun=None): M.add(name, mat, f, bb, h, 'half', tris=tris, nfun=nfun)
def T(*p):   # weiche Kurve durch gemessene Punkte
    p = np.array(sorted(p), float); g = np.linspace(p[0, 0], p[-1, 0], 1500); v = PchipInterpolator(p[:, 0], p[:, 1])(g); return lambda x: np.interp(x, g, v).astype(F)
def sst(a, b, v): t = clip((v-a)/(b-a), 0, 1); return t*t*(3-2*t)
# ---------- gemessene Kurven (x: Vorderachse = 0, nach vorn positiv) ----------
C = T((1.05, .838), (.94, .852), (.80, .884), (.62, .914), (.32, .956), (0, .976), (-.30, .986), (-.63, .990), (-1.5, .995), (-2.6, .990), (-3.17, .978), (-3.45, .950), (-3.65, .930), (-3.90, .898), (-4.10, .872), (-4.18, .868), (-4.235, .884), (-4.30, .888))       # Oberkante Mitte
S = T((1.05, .800), (.94, .815), (.70, .842), (.50, .862), (.30, .879), (.10, .892), (-.10, .901), (-.50, .908), (-.90, .912), (-1.30, .916), (-1.70, .927), (-2.04, .944), (-2.40, .970), (-2.67, .984), (-3.0, .985), (-3.3, .962), (-3.65, .918), (-3.90, .886), (-4.12, .858), (-4.18, .855), (-4.235, .868), (-4.30, .872))  # Oberkante der Kotfluegel
W = T((1.05, .892), (.90, .911), (.70, .928), (.50, .940), (.30, .952), (.10, .960), (-.10, .965), (-.50, .961), (-.90, .953), (-1.30, .957), (-1.70, .966), (-2.10, .974), (-2.50, .980), (-2.90, .982), (-3.10, .976), (-3.30, .965), (-3.50, .952), (-3.70, .938), (-3.90, .922), (-4.10, .905), (-4.32, .886))  # halbe Breite
Q = T((.20, -.115), (.30, -.090), (.40, -.050), (.48, -.028), (.56, -.013), (.64, -.004), (.705, 0), (.76, -.004), (.82, -.014), (.88, -.030), (.95, -.054), (1.05, -.09))   # Wand ueber die Hoehe, Kante bei .705
BU = T((.25, -.19), (.345, -.150), (.42, -.105), (.50, -.070), (.62, -.028), (.66, -.018), (.76, 0), (.81, -.008), (.85, -.030), (.90, -.08))   # Bug im Laengsschnitt
BY = T((0, .975), (.30, .967), (.55, .952), (.75, .938), (.86, .930), (.96, .920))                                        # Bug in der Draufsicht
HK = T((.25, .20), (.34, .150), (.42, .095), (.50, .060), (.62, .040), (.70, .030), (.78, .015), (.84, 0), (.92, 0))
def hw(x, z): return (W(x)+Q(z)).astype(F)
def top(x, y): c, s = C(x), S(x); return (c-(c-s)*clip(abs(y)/.86, 0, 1.15)**1.7).astype(F)
Z0 = T((1.05, .385), (.62, .372), (.42, .360), (.38, .275), (-2.5, .262), (-3.36, .300), (-3.45, .318), (-4.30, .395))
def bugx(y, z): return (BY(abs(y))+BU(z)-clip(.60-z, 0, .3)*.9*clip(abs(y)-.62, 0, .3)*2).astype(F)      # unter der Stossstange zu den Raedern hin zurueck
def heckx(y, z): return (-4.258+HK(z)+.050*(abs(y)/.9)**2.5).astype(F)
A0 = rpoly([(.430, .10), (.420, .376, .02), (.353, .575, .10), (.215, .703, .11), (-.130, .703, .13), (-.285, .600, .12), (-.365, .430, .10), (-.430, .10)], n=12)
B0 = rpoly([(-2.560, .10), (-2.574, .262, .02), (-2.592, .42, .08), (-2.655, .585, .10), (-2.780, .662, .10), (-3.075, .662, .14), (-3.235, .565, .12), (-3.335, .430, .10), (-3.41, .10)], n=12)
def wells(x, z): return np.minimum(poly(x, z, A0), poly(x, z, B0))
def huelle(x, y, z):
    d = I((z-top(x, y))*.98, abs(y)-hw(x, z), r=.050); d = I(d, x-bugx(y, z), heckx(y, z)-x, r=.018); return I(d, Z0(x)-z, r=.02)
# Tueren und zwei Luftschlitze je Tuer (typisch fuer 1968 bis 1970)
TUER = [(-.712, .93), (-.690, .667), (-.696, .457), (-.722, .358), (-2.024, .355), (-2.048, .675), (-2.036, .93)]
def kiemen(x, y, z):   # vorn tief mit scharfer Kante, nach hinten auslaufend
    t = clip((-.760-x)/.200, 0, 1); o = I(rect(x, z, -.760-.10, .808-.028*t, .105, .062-.012*t, .022), r=0); u = I(rect(x, z, -.760-.09, .570+.018*t, .095, .068-.030*t, .022), r=0)
    return I(np.minimum(o, u), W_innen(x, z)+.024*t-abs(y), r=.006)
def W_innen(x, z): return hw(x, z)-.026
def base(x, y, z):
    d = huelle(x, y, z); a = abs(y); s = clip((a-W(x)+.12)/.04, 0, 1)
    d = d+s*.0040*np.exp(-((z-.705)/.010)**2)*0+s*.0040*np.exp(-((z-.418)/.007)**2)*sst(-3.35, -3.2, x)
    return S_(d, kiemen(x, y, z))
def S_(d, k): return np.maximum(d, -k)
MY = .870; MZ = (.640, .822)
def maul(y, z): a = abs(y); return I(slab(z, MZ[0], (.838-.030*(a/.87)**1.6)-.004), a-MY, r=.035)          # Oeffnung der Front
def spiegel(y, z): a = abs(y); return I(slab(z, .640, .822-.018*(a/.88)**2), a-.862, r=.045)                    # Heckfeld
GP = [(-.66, 0, 0), (-.72, .50, .5), (-.92, .76, .22), (-1.5, .800, 1), (-2.5, .80, 1.5), (-3.05, .70, .4), (-3.15, .45, .2), (-3.15, -.5, 0), (-.66, -.5, 0)]
HX = (-.600, .895); HY = T((.90, .640), (.4, .652), (-.2, .664), (-.62, .672)); HR = .030
def haubenplan(x, y): return I(slab(x, HX[0]+.020*(abs(y)/.67)**2, HX[1]), abs(y)-HY(x), r=HR)
def body(x, y, z):
    d = S_(base(x, y, z), I(wells(x, z), .48-y))
    d = S_(d, I(maul(y, z), .80-x, r=.004)); d = S_(d, I(spiegel(y, z), x+4.205, r=.006))
    d = S_(d, I(poly(x, abs(y), GP)+.070, x+.80, slab(z, .34, 1.6)))
    d = S_(d, I(slab(x, -.52, .74), y-.585, slab(z, .10, 1.3)))                                     # Motorraum
    return S_(d, I(haubenplan(x, y), z-top(x, y)+.030, -.030-z+top(x, y)+.0) if False else I(haubenplan(x, y), top(x, y)-.026-z))     # Falz fuer die Haube
half('body', 'paint', body, ((-4.30, 1.0), (0, 1.0), (.24, 1.02)), .0046, 400000)
def haube_z(x, y):   # Mittelgrat und zwei flache Mulden mit steiler Vorderkante
    a = abs(y); t = clip((.36-x)/.44, 0, 1); m = I(slab(x, -.08, .36), abs(a-.345-.035*t)-.150+.012*t, r=.05)
    return top(x, y)+.010*np.exp(-(a/(.010+.012*clip((.85-x)/.9, 0, 1)))**2)*sst(-.35, .1, x)-.020*(1-t)**1.3*sst(.004, -.010, m)
def hood(x, y, z): h = haube_z(x, y); return I(haubenplan(x, y)+.0025, (z-h)*.98, (h-.016-z)*.98, r=.004)
half('hood', 'paint', hood, ((-.63, .92), (0, .69), (.78, 1.02)), .0042, 200000)
S_b = surface_y(lambda x, y, z: base(x, y, z)); wl = .0032
half('wells', 'dark', lambda x, y, z: np.minimum(I(abs(wells(x, z)-.008)-.011, slab(y, .46, .87), .345-z), I(wells(x, z), slab(y, .46, .475), .345-z)), ((-3.45, .46), (.44, .88), (.33, .74)), .008)
half('archlip', 'chrome', lambda x, y, z: I(abs(wells(x, z)-.004)-.0045, abs(base(x, y, z)-.0015)-.004, Z0(x)+.02-z, .6-y), ((-3.45, .46), (.8, 1.0), (.24, .74)), .0034, 26000)
half('schweller', 'chrome', lambda x, y, z: I(slab(x, -2.52, -.44), slab(z, .270, .300), abs(base(x, y, z)-.003)-.006, .6-y), ((-2.54, -.42), (.8, .95), (.26, .31)), .004, 9000)
seam(M, 't', S_b, TUER, wl); seam(M, 'kot', S_b, [(-.690, .457), (-.735, .275)], wl)
# ---------- Front: durchgehender schwarzer Grill, Scheinwerfer hinter Klappen ----------
rf = lambda y, z: rect(abs(y), z, .448, .733-.006, .404, .078, .040)                                                # je Haelfte
half('grillwand', 'black', lambda x, y, z: I(maul(y, z)-.004, slab(x, .795, .812)), ((.785, .82), (0, .89), (.62, .85)), .0045, 6000)
half('grillrahmen', 'chrome', lambda x, y, z: I(abs(rf(y, z))-.0055, x-bugx(y, z)+.006, bugx(y, z)-.034-x, r=.003), ((.86, 1.0), (0, .87), (.63, .84)), .0032, 34000)
half('grilltrichter', 'black', lambda x, y, z: I(abs(rf(y, z)+.010+.9*clip(bugx(y, z)-.030-x, 0, .05))-.003, x-bugx(y, z)+.028, bugx(y, z)-.085-x), ((.80, .98), (0, .87), (.63, .84)), .0034, 30000)
half('grillgitter', 'gun', lambda x, y, z: I(rf(y, z)+.050, abs(x-bugx(y, z)+.078)-.006, U(abs((z+5) % .0125-.00625)-.0019, abs((abs(y)+5) % .058-.029)-.0016)), ((.82, .93), (.05, .84), (.66, .80)), .0026, 80000)
half('grillrand', 'steel', lambda x, y, z: I(abs(rf(y, z)+.048)-.0030, abs(x-bugx(y, z)+.076)-.007), ((.82, .93), (.05, .84), (.66, .80)), .0028, 16000)
half('klappe', 'black', lambda x, y, z: I(abs(abs(y)-.440)-.0022, rf(y, z)+.050, abs(x-bugx(y, z)+.074)-.006), ((.84, .93), (.42, .46), (.66, .80)), .0022, 3000)
half('mittelsteg', 'paint', lambda x, y, z: I(abs(y)-.046, slab(z, .642, .826), x-bugx(y, z)+.004, .82-x, r=.010), ((.81, .98), (0, .05), (.63, .83)), .0034, 6000)
half('maulrand', 'chrome', lambda x, y, z: I(abs(maul(y, z)-.001)-.0045, abs(x-bugx(y, z)-.001)-.006, r=.002), ((.86, 1.0), (0, .89), (.63, .85)), .0030, 26000)
def bump_f(x, y, z):
    a = abs(y); v = BY(a)+.012-.050*clip(a-.80, 0, 1)*4; d = I(x-v+.55*(z-.562)**2*12*.5, v-.055-x, slab(z, .492, .625), a-W(x)-.012, r=.018); seite = I(slab(x, .775, .93), abs(a-W(x)-.002)-.012, slab(z, .492+.045*sst(.90, .775, x)*0, .625), .785+.42*(.625-z)*0-x+(.625-z)*-.25*0, r=.010)
    return S_(U(d, seite, r=.012), I(rect(y, z, 0, .492, .30, .022, .020), .5-x))
half('bumper_f', 'chrome', bump_f, ((.76, 1.01), (0, .945), (.48, .64)), .0040, 60000)
half('luft', 'black', lambda x, y, z: I(slab(x-bugx(y, z), -.012, .0018), rect(y, z, 0, .455, .52, .030, .026)), ((.78, .95), (0, .54), (.41, .50)), .0036, 9000)
PX = float(bugx(np.array([.66]), np.array([.425]))[0]); hp = lambda y, z: PX-.45*(.425-z)-.25*(abs(y)-.66)      # Lampen folgen dem Blech
half('parkring', 'chrome', lambda x, y, z: np.hypot(np.hypot(abs(y)-.66, z-.425)-.048, x-hp(y, z))-.0058, ((PX-.05, PX+.05), (.60, .72), (.36, .49)), .0026, 8000)
half('park', 'amber', lambda x, y, z: I(np.hypot(abs(y)-.66, z-.425)-.046, abs(x-hp(y, z)-.004+4*((abs(y)-.66)**2+(z-.425)**2))-.006, r=.003), ((PX-.05, PX+.05), (.60, .72), (.36, .49)), .0026, 8000)
half('hoerner', 'chrome', lambda x, y, z: I(slab(x, .955, 1.006), abs(abs(y)-.262)-.013, slab(z, .345, .560), r=.012), ((.91, 1.01), (.24, .285), (.34, .57)), .0032, 7000)
half('kennz_f', 'white', lambda x, y, z: I(rect(y, z, 0, .448, .152, .076, .008), slab(x, .952, .966)), ((.94, .975), (0, .16), (.36, .53)), .0036, 2500)
half('marker', 'amber', lambda x, y, z: I(rect(x, z, .600, .572, .066, .021, .014), slab(abs(y)-hw(x, z), -.01, .005), r=.003), ((.52, .68), (.88, .96), (.54, .60)), .0026, 5000)
half('markerrand', 'chrome', lambda x, y, z: I(abs(rect(x, z, .600, .572, .071, .026, .018))-.0045, slab(abs(y)-hw(x, z), -.01, .006), r=.002), ((.51, .69), (.88, .96), (.535, .61)), .0026, 7000)
# ---------- Dach mit seitlich weiterlaufenden Saeulen, Heckscheibe dazwischen versenkt ----------
GH = [(-.62, .93), (-.690, .996, .02), (-1.205, 1.333, .08), (-1.56, 1.350, 1.6), (-2.28, 1.322, 1.6), (-2.72, 1.294, .5), (-3.10, 1.150, 3), (-3.655, .918, .10), (-3.70, .85), (-.62, .85)]
TU = T((.90, .800), (.99, .780), (1.03, .765), (1.10, .735), (1.18, .703), (1.26, .667), (1.32, .628), (1.40, .55))
def einzug(x): return .115*clip((-2.35-x)/1.3, 0, 1)**1.5+.035*clip((x+1.05)/.45, 0, 1)
def schale(x, y, z): return I(poly(x, z, GH, .02), abs(y)-TU(z)+einzug(x), r=.060)
SC = [(-2.60, 1.40), (-2.625, 1.322), (-3.185, .975), (-3.20, .93), (-3.75, .93), (-3.75, 1.40)]
def tunnel(x, y): return abs(y)-.548+.03*clip((x+3.2)/.6, 0, 1)
def gh(x, y, z): return S_(schale(x, y, z), I(poly(x, z, SC), tunnel(x, y), r=.02))
DW = [(-.985, 1.012, .02), (-2.500, 1.004, .03), (-2.605, 1.030, .03), (-2.340, 1.137, .5), (-2.100, 1.232, .25), (-1.880, 1.272, .3), (-1.285, 1.288, .03)]
def dlo(x, z, g=0.): return poly(x, z, DW)-g
hf = lambda y, z, g=0.: poly(abs(y), z, rpoly([(-1, 1.025), (.655, 1.025, .05), (.560, 1.292, .05), (-1, 1.292)]))-g
hh = lambda y, z, g=0.: poly(abs(y), z, rpoly([(-1, 1.020), (.510, 1.020, .06), (.470, 1.290, .06), (-1, 1.290)]))-g
def wins(x, y, z): return U(I(dlo(x, z), .45-abs(y)), I(hf(y, z), slab(x, -1.30, -.60)), I(hh(y, z), slab(x, -3.30, -2.55)))
def cab(x, y, z): d = gh(x, y, z); return I(S_(np.maximum(d, -(d+.034)), wins(x, y, z)), np.where(x < -2.9, .905, .945)-z)
half('cab', 'roof', cab, ((-3.72, -.62), (0, .80), (.900, 1.365)), .0052, 190000)
half('gasket', 'chrome', lambda x, y, z: I(abs(gh(x, y, z)-.0015)-.0055, abs(wins(x, y, z)-.004)-.0072, .955-z), ((-3.3, -.66), (0, .80), (.95, 1.34)), .0036, 110000)
half('glass', 'glass', lambda x, y, z: I(gh(x, y, z)+.009, -(gh(x, y, z)+.031), wins(x, y, z)-.004), ((-3.3, -.62), (0, .80), (.95, 1.34)), .006, 30000, nfun=gh)
half('dachleiste', 'chrome', lambda x, y, z: I(abs(gh(x, y, z)-.001)-.005, abs(z-top(x, y)-.022)-.006, abs(y)-.40+0*x if False else .5-abs(y), -.95-x), ((-3.68, -.9), (.5, .82), (.9, 1.04)), .0036, 30000)
S_g = surface_y(gh, 1.0, .4)
half('dreieck', 'chrome', lambda x, y, z: I(abs(x+1.243+.235*(z-1.01)*.98)-.0065, abs(gh(x, y, z))-.007, dlo(x, z)-.004, .4-y), ((-1.34, -1.22), (.55, .82), (1.0, 1.30)), .0032, 5000)
M.add('schrift_c_l', 'chrome', lambda x, y, z: I(text(-x, z, 'Charger', .042, KURSIV, 2.78, 1.075, 1.0), abs(gh(x, y, z))-.0045, .4-y), ((-2.90, -2.66), (.55, .78), (1.04, 1.11)), .0020, False, tris=9000)
M.add('schrift_c_r', 'chrome', lambda x, y, z: I(text(x, z, 'Charger', .042, KURSIV, -2.78, 1.075, 1.0), abs(gh(x, y, z))-.0045, y+.4), ((-2.90, -2.66), (-.78, -.55), (1.04, 1.11)), .0020, False, tris=9000)
half('windlauf', 'black', lambda x, y, z: I(slab(x, -.665, -.610+.02*(abs(y)/.67)**2), abs(y)-.665, slab(z, top(x, y)-.05, top(x, y)-.006), r=.004), ((-.68, -.57), (0, .68), (.88, 1.0)), .0045, 9000)
half('lueftung', 'gun', lambda x, y, z: I(slab(x, -.652, -.622), abs(y)-.40, abs((abs(y)+5) % .016-.008)-.0035, abs(z-top(x, y)+.005)-.004), ((-.66, -.61), (0, .41), (.95, 1.0)), .0028, 16000)
half('wiper', 'steel', lambda x, y, z: tube(x, y, z, [(-.648, .10, 1.000), (-.700, .16, 1.026), (-.722, .58, 1.042)], .0055), ((-.75, -.63), (.08, .60), (.98, 1.06)), .0032)
half('handle', 'chrome', lambda x, y, z: U(I(rect(x, z, -1.915, .846, .083, .0105, .009), slab(abs(y)-hw(x, z), .018, .034), r=.005), *[I(np.hypot(x-c, z-.846)-.014, slab(abs(y)-hw(x, z), -.02, .025), r=.003) for c in (-1.85, -1.985)], I(np.hypot(x+1.972, z-.777)-.013, slab(abs(y)-hw(x, z), -.02, .006), r=.003)), ((-2.01, -1.82), (.90, 1.0), (.755, .87)), .0030, 11000)
half('mirror', 'chrome', lambda x, y, z: U(I(np.hypot((y-1.035)*.86, z-1.055)-.060, slab(x, -1.040, -.985+0*y)-0, r=.016), capsule(x, y, z, (-1.0, 1.02, 1.00), (-.985, .865, .925), .012), r=.01), ((-1.06, -.95), (.84, 1.12), (.90, 1.13)), .0034, 11000)
half('mirrorglass', 'steel', lambda x, y, z: I(np.hypot((y-1.035)*.86, z-1.055)-.052, slab(x, -1.043, -1.036)), ((-1.06, -1.02), (.95, 1.12), (.98, 1.13)), .003, 3000)
# ---------- Heck: schwarzes Feld, zwei lange Leuchten, Streifen ----------
HX_ = lambda y, z: heckx(y, z)+.030
half('heckfeld', 'black', lambda x, y, z: I(spiegel(y, z)-.003, slab(x, -4.222, -4.200)), ((-4.235, -4.185), (0, .87), (.63, .83)), .0045, 7000)
half('heckrand', 'chrome', lambda x, y, z: I(abs(spiegel(y, z)-.001)-.0040, abs(x-heckx(y, z)+.001)-.005), ((-4.28, -4.17), (0, .89), (.62, .84)), .0030, 26000)
rl = lambda y, z: poly(abs(y), z, rpoly([(.130, .683, .014), (.390, .683, .02), (.425, .660, .02), (.832, .660, .018), (.832, .768, .018), (.130, .774, .016)]))
half('ruecklicht', 'red', lambda x, y, z: I(rl(y, z), slab(x, -4.246+.035*(abs(y)/.9)**2, -4.205), r=.006), ((-4.255, -4.19), (.11, .85), (.65, .79)), .0032, 26000)
half('ruecklichtrand', 'chrome', lambda x, y, z: I(abs(rl(y, z)-.006)-.0055, slab(x, -4.252+.035*(abs(y)/.9)**2, -4.205), r=.003), ((-4.262, -4.19), (.10, .86), (.64, .79)), .0030, 26000)
half('rippen', 'black', lambda x, y, z: I(rl(y, z)+.004, abs((z+5) % .0215-.01075)-.0014, slab(x, -4.249+.035*(abs(y)/.9)**2, -4.22)), ((-4.255, -4.19), (.11, .85), (.65, .79)), .0024, 22000)
def bump_r(x, y, z):
    a = abs(y); ob = .632-.018*sst(.47, .38, a); v = -4.281+.055*(a/.9)**3; d = I(v-x+3.2*(z-.55)**2, x-v-.050, slab(z, .455, ob), a-W(x)-.014, r=.018); s = I(slab(x, -4.22, -4.10+.5*(z-.63)), abs(a-W(x)-.002)-.012, slab(z, .455, .632), r=.010); return S_(U(d, s, r=.012), I(rect(y, z, 0, .47, .245, .115, .02), x+4.0))
half('bumper_r', 'chrome', bump_r, ((-4.30, -4.07), (0, .925), (.44, .65)), .0040, 60000)
RX = float(heckx(np.array([.395]), np.array([.392]))[0]); hr = lambda y, z: RX+.72*(.392-z)
half('rueckfahr', 'lens', lambda x, y, z: I(np.hypot(abs(y)-.395, z-.392)-.040, abs(x-hr(y, z)+.003)-.010, r=.005), ((RX-.06, RX+.06), (.35, .44), (.34, .44)), .0028, 6000)
half('rueckfahrrand', 'chrome', lambda x, y, z: np.hypot(np.hypot(abs(y)-.395, z-.392)-.043, x-hr(y, z))-.0060, ((RX-.06, RX+.06), (.34, .45), (.33, .45)), .0026, 7000)
half('hoerner_h', 'chrome', lambda x, y, z: I(slab(x, -4.312, -4.255), abs(abs(y)-.290)-.013, slab(z, .325, .610), r=.012), ((-4.32, -4.19), (.27, .31), (.32, .62)), .0032, 7000)
half('kennz_h', 'white', lambda x, y, z: I(rect(y, z, 0, .452, .152, .076, .008), slab(x, -4.245, -4.230)), ((-4.255, -4.22), (0, .16), (.37, .54)), .0036, 2500)
M.add('schrift_h', 'chrome', lambda x, y, z: I(text(-y, z, 'R/T', .062, KURSIV, 0, .724, 1.0), slab(x, -4.232, -4.215)), ((-4.24, -4.21), (-.10, .10), (.68, .77)), .0022, False, tris=7000)
SX = (-4.105, -3.905)
half('streifen', 'black', lambda x, y, z: I(slab(x, *SX), slab(base(x, y, z), -.006, .0016), .45-z-.0), ((SX[0]-.01, SX[1]+.01), (0, .94), (.44, .93)), .0034, 60000)
half('streifen2', 'black', lambda x, y, z: I(U(slab(x, SX[0]-.042, SX[0]-.020), slab(x, SX[1]+.020, SX[1]+.042)), slab(base(x, y, z), -.006, .0016), .45-z), ((SX[0]-.05, SX[1]+.05), (0, .94), (.44, .94)), .0034, 40000)
for sg in (1, -1): M.add(f'rt{sg}', 'chrome', lambda x, y, z: I(text(-sg*x, z, 'R/T', .070, KURSIV, sg*4.005, .690, 1.0), slab(sg*y-hw(x, z), -.004, .0045)), ((-4.10, -3.91), tuple(sorted((sg*.88, sg*.94))), (.64, .74)), .0022, False, tris=7000)
M.add('tankdeckel', 'chrome', lambda x, y, z: U(I(np.hypot(x+3.63, y-.790)-.062, slab(z-top(x, y), -.02, .010), r=.004), I(abs(np.hypot(x+3.63, y-.790)-.044)-.004, slab(z-top(x, y), 0, .014)), I(np.hypot(x+3.63, y-.790)-.022, slab(z-top(x, y), 0, .016), r=.003)), ((-3.70, -3.56), (.72, .86), (.87, .97)), .0026, False, tris=12000)
# Fugen oben
def fl(name, pts, r=.0026): ribbon(M, name, [(x, y, float(top(np.array([x]), np.array([y]))[0])+.0006) for x, y in pts], r, 'seam')
fl('klappe1', [(-3.52, y) for y in np.linspace(0, .625, 24)]); fl('klappe2', [(x, .625+.02*(x+3.52)*-.4) for x in np.linspace(-3.52, -4.16, 24)])
fl('hs1', [(x, float(HY(x))) for x in np.linspace(-.575, .885, 60)]); fl('hs2', [(HX[0]+.020*(y/.67)**2-.001, y) for y in np.linspace(0, .665, 30)]); fl('hs3', [(HX[1]+.001, y) for y in np.linspace(0, .625, 24)])
# ---------- Innenraum ----------
def sitz(cx, w, cy): return lambda x, y, z: U(box(x, y, z, (cx, cy, .53), (.25, w, .08), .05), box(x, y, z, (cx-.27-.25*(z-.75), cy, .78), (.055, w-.01, .25), .05))
half('seat1', 'interior', sitz(-1.78, .25, .39), ((-2.3, -1.45), (.1, .68), (.43, 1.06)), .008); half('seat2', 'interior', sitz(-2.52, .30, .34), ((-3.0, -2.2), (.02, .68), (.43, 1.06)), .009)
half('dash', 'black', lambda x, y, z: box(x, y, z, (-1.08, 0, .90), (.14, .72, .075), .04), ((-1.25, -.92), (0, .74), (.81, .99)), .008)
half('floor', 'dark', lambda x, y, z: U(box(x, y, z, (-1.95, 0, .33), (1.20, .76, .03)), box(x, y, z, (-1.75, 0, .40), (.95, .13, .10), .06)), ((-3.2, -.7), (0, .78), (.28, .52)), .014)
half('ablage', 'interior', lambda x, y, z: I(slab(x, -3.12, -2.78), y-.62, slab(z, .90, .955)), ((-3.14, -2.76), (0, .64), (.89, .965)), .012)
M.add('steer', 'black', lambda x, y, z: U(np.hypot(np.sqrt(((x+1.42)*.42+(z-.955)*.907)**2+(y-.39)**2)-.195, (x+1.42)*.907-(z-.955)*.42)-.011, capsule(x, y, z, (-1.42, .39, .955), (-1.12, .39, .84), .022), *[capsule(x, y, z, (-1.42, .39, .955), (-1.42-.17*.42*np.cos(a), .39+.19*np.sin(a), .955-.17*.907*np.cos(a)), .010) for a in (0, 2.1, -2.1)]), ((-1.55, -1.08), (.17, .61), (.75, 1.16)), .005, False)
# ---------- Unterseite ----------
half('frame', 'dark', lambda x, y, z: U(I(slab(x, -4.0, .70), rect(y, z, .50, .33, .05, .05, .01)), I(slab(x, .56, .70), slab(z, .38, .46), y-.45)), ((-4.02, .72), (0, .56), (.25, .40)), .009)
half('axle_r', 'cast', lambda x, y, z: U(I(np.hypot(x+WB, z-R)-.042, y-.68), np.hypot(np.hypot(x+WB, y*.9), z-R)-.135, r=.03), ((-WB-.16, -WB+.16), (0, .7), (.19, .50)), .008)
half('axle_f', 'cast', lambda x, y, z: U(capsule(x, y, z, (0, .30, .27), (0, .68, .26), .022), capsule(x, y, z, (0, .42, .46), (0, .66, .47), .018)), ((-.06, .06), (.25, .72), (.2, .5)), .007)
half('tank', 'dark', lambda x, y, z: box(x, y, z, (-3.72, 0, .36), (.22, .45, .07), .04), ((-3.96, -3.48), (0, .47), (.28, .44)), .010)
half('exh', 'steel', lambda x, y, z: U(tube(x, y, z, [(-.3, .22, .29), (-1.2, .22, .26), (-2.4, .32, .26), (-2.95, .46, .50), (-3.45, .55, .36), (-4.10, .55, .325)], .027), I(np.hypot((y-.32)*.7, z-.26)-.055, slab(x, -2.35, -1.8))), ((-4.2, -.28), (.12, .60), (.18, .54)), .010)
# ---------- Raeder: fuenf Chromspeichen (Magnum 500), Reifen mit rotem Streifen ----------
Wh = Model(); tyre(Wh, R, .215, .190, 40)
Wh.add('stripe', 'rot', lambda x, y, z: I(abs(np.hypot(x, z)-.262)-.0045, slab(y, .095, .1105)), ((-.28, .28), (.09, .116), (-.28, .28)), .0028, False, tris=7000)
def rim(x, y, z):
    r = np.hypot(x, z); a = np.arctan2(z, x); p = 2*np.pi/5; u = ((a+p/4*1. + p/2) % p-p/2); f = .070+.016*clip((.15-r)/.09, 0, 1); b = .017+.011*clip((r-.06)/.10, 0, 1)
    sp = I(abs(u)*r-b, abs(y-f+.012)-.013-.004*clip(1-abs(u)*r/b, 0, 1), r-.166, r=.007)
    return U(sp, I(r-.052, abs(y-f+.012)-.018, r=.008), I(slab(r, .158, .184), slab(y, .050, .072), r=.006), I(abs(r-.183)-.008, abs(y)-.098), np.hypot(r-.190, abs(y)-.097)-.008, r=.006)
Wh.add('rim', 'chrome', rim, ((-.21, .21), (-.11, .11), (-.21, .21)), .0034, False, tris=26000)
Wh.add('dish', 'black', lambda x, y, z: I(np.hypot(x, z)-.176, slab(y, .024, .040)), ((-.18, .18), (.015, .045), (-.18, .18)), .005, False)
Wh.add('cap', 'black', lambda x, y, z: I(np.hypot(x, z)-.030, slab(y, .06, .094), r=.006), ((-.04, .04), (.055, .10), (-.04, .04)), .0028, False)
Wh.add('nuts', 'chrome', lambda x, y, z: I(np.hypot(((np.arctan2(z, x)+np.pi/10*3) % (2*np.pi/5)-np.pi/5)*.062, np.hypot(x, z)-.062)-.0075, slab(y, .05, .080)), ((-.08, .08), (.045, .09), (-.08, .08)), .0025, False)
wheels(M, Wh, ((0, 'f', TR, R), (-WB, 'r', TR, R)))
if '--noao' not in sys.argv: M.ao()
M.save('models/charger69')
