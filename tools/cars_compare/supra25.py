"""Toyota GR Supra 3.0 (A90, heute): 4379 x 1854 x 1292 mm, Radstand 2470 mm, 255/35 und 275/35 R19.
Kurven an zwei unabhaengigen Modellen gemessen (vorlagen/), auf die Werksmasse gebracht."""
import sys, bpy
from scipy.interpolate import PchipInterpolator
from teile import *
FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'; KURSIV = '/usr/share/fonts/truetype/liberation/LiberationSans-BoldItalic.ttf'
M = Model(); WB = 2.470; R = .335; TR = .795; clip = np.clip
def half(name, mat, f, bb, h=.006, tris=None, nfun=None): M.add(name, mat, f, bb, h, 'half', tris=tris, nfun=nfun)
def T(*p): p = np.array(sorted(p), float); g = np.linspace(p[0, 0], p[-1, 0], 1500); v = PchipInterpolator(p[:, 0], p[:, 1])(g); return lambda x: np.interp(x, g, v).astype(F)
def sst(a, b, v): t = clip((v-a)/(b-a), 0, 1); return t*t*(3-2*t)
def S_(d, k): return np.maximum(d, -k)
# ---------- gemessene Kurven (x: Vorderachse = 0, nach vorn positiv) ----------
C = T((1.0, .47), (.95, .525), (.90, .566), (.80, .631), (.70, .683), (.60, .727), (.50, .763), (.40, .792), (.20, .832), (0, .857), (-.20, .876), (-.40, .893), (-.60, .908), (-1.2, .925), (-2.5, .950), (-2.9, .955), (-3.05, .938), (-3.16, .930), (-3.26, .940), (-3.33, .966), (-3.5, .985))
S = T((1.0, .30), (.80, .44), (.70, .52), (.60, .590), (.50, .650), (.40, .702), (.30, .744), (.20, .776), (.10, .798), (0, .812), (-.20, .824), (-.40, .832), (-.80, .862), (-1.4, .882), (-1.8, .878), (-2.0, .872), (-2.2, .876), (-2.5, .884), (-2.7, .872), (-2.9, .840), (-3.0, .815), (-3.1, .795), (-3.2, .785), (-3.5, .78))
W = T((1.0, .890), (.60, .895), (.40, .900), (.20, .917), (0, .920), (-.40, .910), (-.8, .915), (-1.2, .910), (-1.6, .892), (-1.9, .880), (-2.1, .895), (-2.3, .920), (-2.47, .929), (-2.7, .925), (-2.9, .905), (-3.5, .87))
Q = T((.10, -.03), (.20, -.002), (.36, -.006), (.50, 0), (.60, 0), (.66, -.006), (.71, -.024), (.76, -.055), (.84, -.125), (.92, -.20), (1.05, -.31))
BY = T((0, .948), (.15, .936), (.30, .905), (.45, .860), (.55, .812), (.65, .735), (.75, .620), (.82, .510), (.88, .370), (.92, .15), (.935, 0), (1, -.6))
BU = T((.10, -.02), (.16, -.015), (.20, -.045), (.26, -.090), (.32, -.080), (.38, -.045), (.44, 0), (.50, 0), (.56, -.042), (.62, -.12), (.70, -.24), (.80, -.42), (1.0, -.78))
HY = T((0, -3.400), (.15, -3.394), (.30, -3.375), (.45, -3.345), (.55, -3.315), (.65, -3.262), (.75, -3.165), (.82, -3.055), (.88, -2.88), (.93, -2.55), (1, -2.0))
HK = T((.10, .10), (.18, .050), (.28, .012), (.36, 0), (.43, .002), (.465, .020), (.50, .050), (.62, .062), (.70, .058), (.76, .046), (.80, .044), (.86, .060), (.93, .055), (.97, .048), (1.1, .05))
def hw(x, z): return (W(x)+Q(z)).astype(F)
def top(x, y):
    c, s = C(x), S(x); a = abs(y); d = clip((-2.95-x)/.3, 0, 1)        # Entenbuerzel hinten
    return (c-(c-s)*clip(a/.75, 0, 1.3)**2.6+.010*np.exp(-((a-.52-.10*clip(-x, 0, 1))/.075)**2)*sst(.75, .35, x)*sst(-.75, -.45, x)).astype(F)
Z0 = T((1.0, .130), (.45, .130), (.36, .160), (-2.1, .160), (-2.85, .190), (-3.1, .19), (-3.5, .20))
def bugx(y, z): return (BY(abs(y))+BU(z)).astype(F)
def heckx(y, z): return (HY(abs(y))+HK(z)).astype(F)
def rund(x, z, c): return np.hypot(x-c, np.where(z > R, z-R, (z-R)*.5))-.378
wells = lambda x, z: np.minimum(rund(x, z, 0), rund(x, z, -WB))
def huelle(x, y, z):
    d = I((z-top(x, y))*.93, (abs(y)-hw(x, z))*.95, r=.105); d = I(d, (x-bugx(y, z))*.68, (heckx(y, z)-x)*.85, r=.024); return I(d, Z0(x)-z, r=.02)
TUER = [(-.735, .870), (-.715, .70), (-.735, .285), (-1.52, .270), (-1.66, .315), (-1.90, .50), (-2.015, .70), (-1.995, .868)]
MU_ = rpoly([(-.62, .74, .08), (-.86, .37, .05), (-1.10, .345, .1), (-1.42, .425, .3), (-1.85, .580, .2), (-1.99, .740, .08), (-1.98, .86, .04), (-1.3, .80, .3)])
def base(x, y, z):
    d = huelle(x, y, z); a = abs(y); m = poly(x, z, MU_)
    d = d+.026*sst(.006, -.085, m)*sst(.7, .8, a)*(.35+.65*sst(-.75, -1.7, x))          # Tuer eingezogen, Kante schwingt zum hinteren Kotfluegel hoch
    w = wells(x, z); return U(d, I(slab(w, -.01, .022), a-hw(x, z)-.007, .75-a, Z0(x)+.03-z, r=.010), r=.022)
maul = lambda y, z: poly(abs(y), z, rpoly([(-1, .372), (.205, .372, .02), (.262, .172, .02), (-1, .165)]))
seit = lambda y, z: poly(abs(y), z, rpoly([(.300, .405, .02), (.500, .412, .1), (.715, .392, .03), (.770, .300, .03), (.800, .190, .02), (.350, .178, .02)]))
kieme = lambda y, z: poly(abs(y), z, rpoly([(.842, .492, .008), (.876, .505, .008), (.888, .330, .01), (.858, .300, .01)]))
LAMPE = rpoly([(.292, .478, .012), (.385, .588, .06), (.500, .652, .1), (.640, .688, .08), (.775, .672, .06), (.852, .598, .05), (.868, .528, .015), (.790, .546, .08), (.600, .516, .2), (.420, .482, .2)])
lampe = lambda y, z: poly(abs(y), z, LAMPE)
heckl = lambda y, z: poly(abs(y), z, rpoly([(.320, .790, .006), (.62, .822, .1), (.790, .798, .05), (.842, .700, .06), (.862, .560, .008), (.838, .558, .008), (.806, .655, .06), (.735, .718, .08), (.600, .748, .15)]))
nummer = lambda y, z: poly(abs(y), z, rpoly([(-1, .668), (.300, .668, .04), (.350, .480, .03), (-1, .480)]))
diff = lambda y, z: poly(abs(y), z, rpoly([(-1, .432), (.55, .425, .1), (.735, .392, .03), (.800, .260, .03), (.740, .160, .02), (-1, .160)]))
GP = [(-.66, 0, 0), (-.72, .45, .5), (-.95, .70, .22), (-1.4, .720, 1), (-2.1, .70, 1.5), (-2.60, .58, .4), (-2.90, .42, .2), (-2.90, -.5, 0), (-.66, -.5, 0)]
HYb = T((.90, .37), (.70, .385), (.63, .44), (.55, .535), (.47, .625), (.40, .685), (.28, .730), (0, .765), (-.6, .785))
HX = (-.545, .757)
def haubenplan(x, y): a = abs(y); return I(slab(x, HX[0]+.060*(a/.75)**2-.02, HX[1]-.35*a**2), (a-HYb(x))*.75, r=.02)
def body(x, y, z):
    h = huelle(x, y, z); d = S_(base(x, y, z), I(wells(x, z), .47-y))
    d = S_(d, I(lampe(y, z), -.080-h, .02-x, r=.004)); d = S_(d, I(maul(y, z), bugx(y, z)-.085-x, .30-x, r=.014)); d = S_(d, I(seit(y, z), bugx(y, z)-.070-x, .20-x, r=.012)); d = S_(d, I(kieme(y, z), -.045-h, .0-x, r=.006))
    d = S_(d, I(heckl(y, z), -.045-h, x+2.4, r=.005)); d = S_(d, I(nummer(y, z), x-heckx(y, z)-.024, x+2.9, r=.014)); d = S_(d, I(diff(y, z), x-heckx(y, z)-.040, x+2.95, r=.010))
    d = S_(d, I(poly(x, abs(y), GP)+.050, x+.82, slab(z, .30, 1.6)))
    d = S_(d, I(slab(x, -.48, .54), y-.55, slab(z, .10, 1.3)))
    return S_(d, I(haubenplan(x, y), top(x, y)-.024-z))
half('body', 'paint', body, ((-3.44, .98), (0, .95), (.11, 1.0)), .0042, 420000)
half('hood', 'paint', lambda x, y, z: I(haubenplan(x, y)+.0025, I((z-top(x, y))*.93, (abs(y)-hw(x, z))*.95, r=.105), (top(x, y)-.018-z)*.93, r=.003), ((-.58, .78), (0, .80), (.56, .94)), .0038, 200000)
S_b = surface_y(lambda x, y, z: base(x, y, z)); wl = .0028
half('wells', 'dark', lambda x, y, z: np.minimum(I(abs(wells(x, z)-.006)-.009, slab(y, .46, .900), huelle(x, y, z)+.012, .20-z), I(wells(x, z), slab(y, .45, .465), .20-z)), ((-WB-.41, .41), (.44, .91), (.18, .74)), .007)
seam(M, 't', S_b, TUER, wl); seam(M, 'kot', S_b, [(-.44, .795), (-.66, .755), (-.722, .745)], wl); seam(M, 'stf', S_b, [(.395, .52), (.375, .485)], wl)
half('lippe', 'gloss', lambda x, y, z: I(x-bugx(y, z)-.022, bugx(y, z)-.10-x, slab(z, .118, .150+.10*clip(abs(y)-.78, 0, 1)), .36-x, r=.006), ((.35, .99), (0, .94), (.11, .18)), .004, 18000)
half('schweller', 'gloss', lambda x, y, z: I(slab(x, -2.09, -.40), slab(z, .135, .185), abs(y)-W(x)-.012, .74-abs(y), r=.008), ((-2.11, -.38), (.73, .95), (.12, .195)), .0045, 7000)
# ---------- Front ----------
H0 = lambda x, y, z, a, b: slab(huelle(x, y, z), a, b)
half('lampgrund', 'gloss', lambda x, y, z: I(lampe(y, z)-.003, H0(x, y, z, -.083, -.050), 0-x), ((.02, .90), (.27, .90), (.45, .71)), .0038, 16000)
half('lampblende', 'gloss', lambda x, y, z: I(abs(lampe(y, z)+.002)-.0045, H0(x, y, z, -.080, -.004), 0-x), ((.02, .90), (.27, .90), (.45, .71)), .0030, 34000)
for c, q in ((.735, .628), (.610, .612), (.500, .580)):
    X = float(np.interp(0, *(lambda g: (huelle(g, np.full_like(g, c), np.full_like(g, q)), g))(np.linspace(.1, 1.0, 400).astype(F)))); n_ = int(c*1000)
    half(f'linse{n_}', 'lens', lambda x, y, z: I(np.hypot(np.hypot(abs(y)-c, z-q), (x-X+.050)*1.2)-.028), ((X-.09, X), (c-.04, c+.04), (q-.04, q+.04)), .0026, 6000)
    half(f'lring{n_}', 'chrome', lambda x, y, z: np.hypot(np.hypot(abs(y)-c, z-q)-.033, x-X+.040)-.0035, ((X-.05, X-.02), (c-.045, c+.045), (q-.045, q+.045)), .0024, 6000)
half('tagfahr', 'led', lambda x, y, z: I(abs(lampe(y, z)+.014)-.0042, H0(x, y, z, -.034, -.016), z-.58-.35*sst(.70, .82, abs(y)), 0-x, r=.002), ((.02, .90), (.27, .90), (.45, .71)), .0024, 26000)
half('lampglas', 'glas_klar', lambda x, y, z: I(lampe(y, z)+.0015, H0(x, y, z, -.0045, -.0005), 0-x), ((.02, .90), (.27, .90), (.45, .71)), .0030, 14000)
gitt = lambda y, z, s=.024: U(abs((abs(y)*.5+z+5) % s-s/2)-.0026, abs((abs(y)*.5-z+5) % s-s/2)-.0026)
half('maulgrund', 'black', lambda x, y, z: I(maul(y, z)-.004, abs(x-bugx(y, z)+.086)-.006), ((.70, .95), (0, .29), (.15, .39)), .004, 8000)
half('maulgitter', 'gloss', lambda x, y, z: I(maul(y, z)+.002, abs(x-bugx(y, z)+.045)-.005, gitt(y, z)), ((.74, .95), (0, .29), (.15, .39)), .0028, 40000)
half('seitgrund', 'black', lambda x, y, z: I(seit(y, z)-.004, abs(x-bugx(y, z)+.071)-.006), ((.30, .92), (.28, .82), (.16, .43)), .004, 10000)
half('seitgitter', 'gloss', lambda x, y, z: I(seit(y, z)+.002, abs(x-bugx(y, z)+.045)-.005, U(gitt(y, z), rect(abs(y), z, .60, .335, .11, .034, .03))), ((.34, .92), (.28, .82), (.16, .43)), .0028, 50000)
half('kiemgrund', 'gloss', lambda x, y, z: I(kieme(y, z)-.003, H0(x, y, z, -.045, -.032), 0-x), ((-.02, .60), (.82, .92), (.28, .52)), .0032, 6000)
half('kennz_f', 'white', lambda x, y, z: I(rect(y, z, 0, .430, .160, .052, .008), slab(x-bugx(0*y, .43+0*z), .002, .010)), ((.93, .98), (0, .17), (.37, .49)), .0032, 2500)
def ovale(y, z, cz, k=1.): e = lambda u, v, a, b: (np.hypot(u/a, v/b)-1)*min(a, b); v = z-cz; return np.minimum.reduce([abs(e(y, v, .046*k, .031*k))-.0030*k, abs(e(y, v, .0165*k, .030*k))-.0026*k, abs(e(y, v-.011*k, .030*k, .0125*k))-.0026*k])
M.add('emblem_f', 'chrome', lambda x, y, z: I(ovale(y, z, .592, .92), H0(x, y, z, -.004, .005), .5-x), ((.72, .92), (-.05, .05), (.56, .64)), .0019, False, tris=9000)

# ---------- Dach mit zwei Woelbungen (Double Bubble) ----------
GH = [(-.52, .86), (-.60, .895, .02), (-.80, 1.000, 2.0), (-1.05, 1.132, 2.0), (-1.24, 1.216, .5), (-1.48, 1.258, .9), (-1.72, 1.268, 1.6), (-2.02, 1.250, 1.8), (-2.30, 1.190, 2.5), (-2.65, 1.082, 2.8), (-3.05, .950, .4), (-3.12, .84)]
TU = T((.82, .790), (.86, .765), (.92, .732), (1.0, .696), (1.08, .660), (1.16, .622), (1.24, .574), (1.32, .515))
def einzug(x): return .235*clip((-1.90-x)/1.05, 0, 1)**1.35+.02*clip((x+1.0)/.4, 0, 1)
def gh(x, y, z): a = abs(y); return I(poly(x, (z-.017*(np.exp(-((a-.27)/.17)**2)-.35)*sst(-1.10, -1.40, x)*sst(-2.75, -2.2, x)+.045*clip(a/.60, 0, 1.4)**3).astype(F), GH, .02)*.95, (a-TU(z)+einzug(x))*.86, r=.055)
DW = [(-.930, .930, .015), (-1.150, 1.062, .9), (-1.330, 1.140, .8), (-1.560, 1.174, .9), (-1.800, 1.164, .8), (-2.050, 1.108, .8), (-2.255, 1.030, .03), (-2.230, .996, .03), (-1.960, .925, .15)]
def dlo(x, z, g=0.): return poly(x, z, DW)-g
hf = lambda y, z, g=0.: poly(abs(y), z, rpoly([(-1, .915), (.715, .915, .05), (.560, 1.176, .07), (-1, 1.205)]))-g
hhx = lambda x, y, g=0.: I(slab(x, -2.93, -2.16), abs(y)-.500-.16*clip(x+2.75, -.3, .5), r=.10)-g
def wins(x, y, z): return U(I(dlo(x, z), .42-abs(y)), I(hf(y, z), slab(x, -1.30, -.56)), I(hhx(x, y), .93-z))
def cab(x, y, z): d = gh(x, y, z); return I(S_(np.maximum(d, -(d+.032)), wins(x, y, z)), .865-z)
half('cab', 'paint', cab, ((-3.12, -.52), (0, .80), (.86, 1.30)), .0050, 200000)
half('gasket', 'black', lambda x, y, z: I(abs(gh(x, y, z)-.0010)-.0048, abs(wins(x, y, z)-.005)-.0095, .905-z), ((-3.0, -.56), (0, .80), (.90, 1.27)), .0036, 90000)
half('glass', 'glass', lambda x, y, z: I(gh(x, y, z)+.009, -(gh(x, y, z)+.029), wins(x, y, z)-.004), ((-3.0, -.54), (0, .80), (.90, 1.27)), .006, 32000, nfun=gh)
half('windlauf', 'black', lambda x, y, z: I(slab(x, -.74, -.560+.060*(abs(y)/.75)**2), abs(y)-.695, slab(z, .82, top(x, y)-.004), r=.004), ((-.75, -.48), (0, .76), (.81, .93)), .0046, 9000)
half('wiper', 'black', lambda x, y, z: tube(x, y, z, [(-.575, .08, .915), (-.65, .16, .948), (-.69, .64, .930)], .0060), ((-.71, -.55), (.06, .66), (.89, .965)), .0032)
half('mirror', 'paint', lambda x, y, z: U(I(rect(y, z, 1.000, .985, .105, .050+.12*clip(1.0-y, -.1, .06), .030), -1.02-x, x+.885+1.5*(y-.95)**2+5*(z-.985)**2, r=.018), capsule(x, y, z, (-.94, .92, .945), (-.90, .790, .880), .017), r=.014), ((-1.03, -.86), (.75, 1.12), (.85, 1.06)), .0034, 22000)
half('mirrorglass', 'steel', lambda x, y, z: I(rect(y, z, 1.000, .985, .092, .040, .022), slab(x, -1.025, -1.016)), ((-1.03, -1.0), (.89, 1.11), (.93, 1.04)), .0030, 4000)
half('griff', 'paint', lambda x, y, z: I(rect(x, z, -1.825, .755, .105, .0185, .018), slab(base(x, y, z), -.01, .012), .6-abs(y), r=.006), ((-1.95, -1.70), (.74, .94), (.72, .79)), .0030, 12000)
half('griffmulde', 'black', lambda x, y, z: I(rect(x, z, -1.825, .755, .122, .0290, .026), slab(base(x, y, z), -.004, .0004), .6-abs(y)), ((-1.96, -1.69), (.74, .94), (.71, .80)), .0030, 9000)
M.add('tank', 'seam', lambda x, y, z: I(abs(np.hypot((x+2.30)/1.15, z-.775)-.078)-.0024, abs(base(x, y, z))-.0025, y+.5), ((-2.41, -2.19), (-.96, -.70), (.68, .87)), .0026, False, tris=8000)
# ---------- Heck ----------
half('leuchtgrund', 'gloss', lambda x, y, z: I(heckl(y, z)-.003, H0(x, y, z, -.047, -.030), x+2.35), ((-3.42, -2.35), (.30, .89), (.54, .84)), .0034, 16000)
half('leuchtband', 'red', lambda x, y, z: I(abs(heckl(y, z)+.013)-.0065, H0(x, y, z, -.032, -.008), x+2.35, r=.003), ((-3.42, -2.35), (.30, .89), (.54, .84)), .0026, 40000)
half('leuchtglas', 'glas_klar', lambda x, y, z: I(heckl(y, z)+.002, H0(x, y, z, -.0045, -.0005), x+2.35), ((-3.42, -2.35), (.30, .89), (.54, .84)), .0028, 14000)
half('buerzel', 'paint', lambda x, y, z: I(slab(x, HY(abs(y))+.012+.05*(z-.93), HY(abs(y))+.24), slab(z-top(x, y), -.03, .002+.16*clip(HY(abs(y))+.20-x, 0, .2)), abs(y)-.665, r=.010), ((-3.41, -3.02), (0, .68), (.78, 1.03)), .0036, 40000)
half('kofferfuge', 'seam', lambda x, y, z: I(abs(abs(y)-.680)-.0026, abs(huelle(x, y, z))-.0030, slab(x, -3.22, -2.70), .815-z), ((-3.24, -2.68), (.66, .70), (.7, .96)), .0028, 4000)
half('kennz_h', 'white', lambda x, y, z: I(rect(y, z, 0, .575, .155, .066, .008), abs(x-heckx(y, z)-.017)-.004), ((-3.37, -3.30), (0, .17), (.50, .65)), .0032, 3000)
M.add('emblem_h', 'chrome', lambda x, y, z: I(ovale(y, z, .872, 1.0), abs(x-heckx(y, z)+.001)-.006), ((-3.38, -3.31), (-.06, .06), (.83, .915)), .0019, False, tris=9000)
M.add('supra', 'chrome', lambda x, y, z: I(text(-y, z, 'Supra', .036, KURSIV, 0, .730, 1.35), abs(x-heckx(y, z)+.001)-.005), ((-3.38, -3.31), (-.12, .12), (.70, .77)), .0018, False, tris=9000)
half('diffusor', 'gloss', lambda x, y, z: I(diff(y, z)-.003, abs(x-heckx(y, z)-.040)-.007), ((-3.40, -3.0), (0, .82), (.15, .45)), .0040, 20000)
half('diffrand', 'black', lambda x, y, z: I(abs(diff(y, z)+.006)-.007, slab(x-heckx(y, z), .002, .042), r=.003), ((-3.42, -3.0), (0, .82), (.15, .45)), .0036, 20000)
half('finnen', 'black', lambda x, y, z: I(U(abs(abs(y)-.445)-.006, abs(abs(y)-.250-.25*(z-.17))-.007), slab(z, .165, .345), slab(x-HY(abs(y)), -.012, .06), r=.003), ((-3.42, -3.24), (.2, .47), (.15, .36)), .0036, 9000)
half('nebelh', 'red', lambda x, y, z: I(poly(abs(y), z, rpoly([(-1, .335), (.085, .335, .01), (.060, .225, .01), (-1, .225)])), abs(x-heckx(y, z)-.022)-.012, r=.004), ((-3.40, -3.33), (0, .10), (.21, .35)), .0030, 4000)
half('auspuff', 'chrome', lambda x, y, z: S_(I(np.hypot(abs(y)-.600, z-.255)-.056, slab(x, -3.318, -3.08), r=.006), I(np.hypot(abs(y)-.600, z-.255)-.047, x+3.19)), ((-3.37, -3.09), (.53, .67), (.19, .32)), .0032, 14000)
# ---------- Innenraum ----------
def sitz(cx, w, cy): return lambda x, y, z: U(box(x, y, z, (cx, cy, .42), (.25, w, .08), .06), box(x, y, z, (cx-.28-.30*(z-.68), cy, .70), (.06, w-.01, .27), .06), box(x, y, z, (cx-.40, cy, .99), (.040, .13, .07), .035))
half('seat1', 'interior', sitz(-1.68, .25, .37), ((-2.2, -1.36), (.09, .65), (.32, 1.08)), .008)
half('wand', 'interior', lambda x, y, z: box(x, y, z, (-2.30, 0, .66), (.05, .62, .22), .05), ((-2.37, -2.23), (0, .64), (.40, .92)), .010)
half('dash', 'black', lambda x, y, z: box(x, y, z, (-1.05, 0, .82), (.20, .68, .070), .05), ((-1.27, -.83), (0, .70), (.73, .90)), .008)
half('floor', 'dark', lambda x, y, z: U(box(x, y, z, (-1.55, 0, .26), (.85, .74, .03)), box(x, y, z, (-1.55, 0, .40), (.80, .14, .16), .06)), ((-2.42, -.68), (0, .76), (.22, .57)), .014)
half('ablage', 'interior', lambda x, y, z: I(slab(x, -2.92, -2.34), y-.52, slab(z, .80, .84)), ((-2.94, -2.32), (0, .54), (.79, .85)), .012)
M.add('steer', 'black', lambda x, y, z: U(np.hypot(np.sqrt(((x+1.36)*.42+(z-.845)*.907)**2+(y-.37)**2)-.176, (x+1.36)*.907-(z-.845)*.42)-.016, capsule(x, y, z, (-1.36, .37, .845), (-1.06, .37, .74), .030), *[capsule(x, y, z, (-1.36, .37, .845), (-1.36-.16*.42*np.cos(a), .37+.17*np.sin(a), .845-.16*.907*np.cos(a)), .015) for a in (np.pi, 1.6, -1.6)]), ((-1.48, -1.03), (.17, .57), (.64, 1.03)), .005, False)
half('unterboden', 'dark', lambda x, y, z: I(slab(x, -3.15, .60), slab(z, .165, .210), abs(y)-.60), ((-3.17, .62), (0, .62), (.15, .22)), .012, 6000)
half('achsen', 'cast', lambda x, y, z: U(*[I(np.hypot(x-c, z-R)-.038, y-.70) for c in (0, -WB)], np.hypot(np.hypot(x+WB, y*.9), z-R)-.11, r=.02), ((-WB-.14, .06), (0, .72), (.21, .46)), .010)
# ---------- Raeder: 19 Zoll geschmiedet, fuenf Doppelspeichen ----------
Wh = Model(); tyre(Wh, R, .262, .246, 44)
def rim(x, y, z):
    r = np.hypot(x, z); a = np.arctan2(z, x); p = 2*np.pi/5; u = ((a+p/2-np.pi/2) % p-p/2); f = .108-.030*clip((r-.05)/.19, 0, 1)
    sp = I(abs(abs(u)*r-(.012+.30*clip(r-.06, 0, 1)))-.0115, abs(y-f+.014)-.015, r-.236, r=.006)
    return U(sp, I(r-.062, abs(y-f+.015)-.017, r=.010), I(abs(r-.233)-.007, abs(y)-.118), np.hypot(r-.241, abs(y)-.118)-.009, r=.008)
Wh.add('rim', 'gun', rim, ((-.26, .26), (-.132, .132), (-.26, .26)), .0038, False, tris=34000)
Wh.add('disc', 'steel', lambda x, y, z: I(np.hypot(x, z)-.178, abs(y-.035)-.014), ((-.18, .18), (.015, .055), (-.18, .18)), .0040, False, tris=8000)
Wh.add('caliper', 'rot', lambda x, y, z: I(slab(np.hypot(x, z), .112, .196), abs(np.arctan2(z, x)-.35)-.45, slab(y, .000, .072), r=.012), ((.06, .21), (-.01, .08), (-.05, .19)), .0036, False, tris=8000)
Wh.add('nuts', 'black', lambda x, y, z: I(np.hypot(((np.arctan2(z, x)) % (2*np.pi/5)-np.pi/5)*.048, np.hypot(x, z)-.048)-.008, slab(y, .085, .110)), ((-.06, .06), (.08, .12), (-.06, .06)), .0026, False)
Wh.add('cap', 'black', lambda x, y, z: I(np.hypot(x, z)-.030, slab(y, .085, .113), r=.005), ((-.04, .04), (.08, .12), (-.04, .04)), .0026, False)
wheels(M, Wh, ((0, 'f', TR, R), (-WB, 'r', TR, R)))
if '--noao' not in sys.argv: M.ao()
M.save('models/supra25')
