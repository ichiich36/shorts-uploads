"""Ferrari Testarossa (1984): 4485 x 1976 x 1130 mm, Radstand 2550 mm, 225/50 und 255/50 R16, Spur 1518/1660 mm.
Umriss an der Masszeichnung gemessen (Seite, Front, Heck, Draufsicht), Querschnitte an einem unabhaengigen Modell geprueft (vorlagen/)."""
import sys, bpy
from scipy.interpolate import PchipInterpolator
from teile import *
FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'; KURSIV = '/usr/share/fonts/truetype/liberation/LiberationSans-BoldItalic.ttf'
M = Model(); WB = 2.550; R = .324; TV, TH = .760, .832; clip = np.clip
def half(name, mat, f, bb, h=.006, tris=None, nfun=None): M.add(name, mat, f, bb, h, 'half', tris=tris, nfun=nfun)
def T(*p): p = np.array(sorted(p), float); g = np.linspace(p[0, 0], p[-1, 0], 1500); v = PchipInterpolator(p[:, 0], p[:, 1])(g); return lambda x: np.interp(x, g, v).astype(F)
def sst(a, b, v): t = clip((v-a)/(b-a), 0, 1); return t*t*(3-2*t)
def S_(d, k): return np.maximum(d, -k)
# ---------- gemessene Kurven (x: Vorderachse = 0, nach vorn positiv) ----------
C = T((1.10, .510), (1.04, .536), (.98, .560), (.88, .598), (.78, .630), (.68, .659), (.58, .684), (.48, .705), (.38, .724), (.28, .741), (.18, .756), (.08, .769), (0, .782), (-.10, .798), (-.30, .803), (-.6, .795), (-2.0, .790), (-2.6, .785), (-3.1, .774), (-3.4, .770))
S = T((1.10, .47), (1.0, .500), (.90, .540), (.80, .578), (.70, .611), (.60, .640), (.50, .667), (.40, .690), (.30, .710), (.20, .726), (.10, .738), (0, .747), (-.20, .755), (-.50, .754), (-.96, .744), (-1.30, .752), (-1.54, .764), (-1.80, .784), (-2.10, .802), (-2.32, .808), (-2.60, .802), (-2.90, .783), (-3.10, .773), (-3.4, .769))
KN = T((1.10, .47), (1.0, .490), (.80, .505), (.60, .525), (.40, .565), (.20, .610), (0, .625), (-.20, .600), (-.36, .568), (-.64, .565), (-1.0, .592), (-1.54, .656), (-2.0, .722), (-2.25, .752), (-2.60, .770), (-3.0, .762), (-3.4, .757))
PW = T((1.1, 2.0), (0, 2.0), (-.30, 1.6), (-.60, 1.0), (-1.0, .75), (-1.6, .72), (-2.0, 1.0), (-2.4, 2.2), (-3.4, 2.4))
W = T((1.1, .858), (.65, .866), (.33, .880), (0, .893), (-.40, .903), (-.86, .907), (-1.18, .922), (-1.50, .943), (-1.83, .970), (-2.04, .985), (-2.26, .988), (-2.5, .985), (-2.8, .975), (-3.0, .965), (-3.4, .950))
Q = T((.14, -.030), (.22, -.012), (.32, -.003), (.42, 0), (.52, 0), (.60, -.004), (.68, -.014), (.76, -.027), (.86, -.050), (1.05, -.10))
BY = T((0, 1.085), (.30, 1.073), (.50, 1.046), (.62, 1.012), (.70, .973), (.76, .905), (.81, .770), (.845, .600), (.87, .40), (.90, .0), (1, -.9))
BU = T((.16, -.060), (.20, -.045), (.255, -.040), (.285, -.012), (.30, 0), (.50, 0), (.53, -.006), (.60, -.07), (.80, -.35), (1.0, -.7))
HY = T((0, -3.393), (.50, -3.384), (.75, -3.362), (.85, -3.335), (.91, -3.285), (.95, -3.215), (.975, -3.10), (.99, -2.9), (1.05, -2.2))
HK = T((.16, .46), (.20, .37), (.26, .215), (.32, .115), (.38, .050), (.44, .014), (.49, 0), (.505, .002), (.518, .050), (.70, .052), (.78, .056), (1.1, .07))
def hw(x, z): return (W(x)+Q(z)).astype(F)
def top(x, y):
    a = abs(y); c, s, k, w, p = C(x), S(x), KN(x), W(x)-.012, PW(x); t = clip((a-.74)/(w-.74), 0, 1.25)
    return np.where(a < .74, c-(c-s)*clip(a/.74, 0, 1)**3.0, s-(s-k)*(t+1e-6)**p).astype(F)
Z0 = T((1.1, .195), (.36, .200), (.30, .215), (-2.1, .215), (-2.9, .215), (-3.4, .23))
def bugx(y, z): return (BY(abs(y))+BU(z)).astype(F)
def heckx(y, z): return (HY(abs(y))+HK(z)).astype(F)
def rund(x, z, c, a, b, zm): return (np.hypot((x-c)/a, np.where(z > zm, (z-zm)/b, (z-zm)*.35/b))-1)*min(a, b)
wells = lambda x, z: np.minimum(rund(x, z, 0, .366, .362, .322), rund(x, z, -WB, .386, .350, .322))
def huelle(x, y, z):
    d = I((z-top(x, y))*.86, (abs(y)-hw(x, z))*.97, r=.032); d = I(d, (x-bugx(y, z))*.66, (heckx(y, z)-x)*.82, r=.024); return I(d, Z0(x)-z, r=.02)
TUER = [(-.660, .750), (-.560, .70), (-.470, .62), (-.432, .50), (-.430, .235), (-1.540, .235), (-1.543, .60), (-1.545, .70), (-1.560, .775)]
EIN = rpoly([(-.30, .522, .02), (-1.10, .560, .5), (-1.885, .604, .035), (-1.868, .500, .1), (-1.775, .330, .10), (-1.62, .272, .06), (-.50, .270, .03)])
ein = lambda x, z: poly(x, z, EIN)
TIEF = T((-.30, 0), (-.50, .004), (-.90, .030), (-1.30, .066), (-1.60, .092), (-1.9, .100))
def base(x, y, z):
    d = huelle(x, y, z); a = abs(y); d = d+TIEF(x)*sst(.004, -.018, ein(x, z))*sst(.7, .8, a)
    w = wells(x, z); return U(d, I(slab(w, -.008, .014), a-hw(x, z)-.004, .75-a, Z0(x)+.03-z, r=.008), r=.018)
GR = lambda y, z: rect(y, z, 0, .392, .715, .061, .020)
HG = lambda y, z: rect(y, z, 0, .604, .925, .084, .014)
nummer = lambda y, z: poly(abs(y), z, rpoly([(-1, .470), (.292, .470, .01), (.262, .392, .02), (-1, .392)]))
ausp = lambda y, z: U(rect(abs(y), z, .420, .318, .088, .050, .014), rect(y, z, 0, .312, .35, .040, .01))
YI = T((-1.9, .525), (-2.116, .552), (-3.05, .628), (-3.3, .64))
def deckel(x, y, g=0.): return I(slab(x, -3.055, -2.118), abs(y)-YI(x)+.004, r=.03)-g
GP = [(-.50, 0, 0), (-.56, .45, .5), (-.85, .68, .22), (-1.4, .700, 1), (-2.02, .64, .1), (-2.02, -.5, 0), (-.50, -.5, 0)]
def body(x, y, z):
    h = huelle(x, y, z); a = abs(y); d = S_(base(x, y, z), I(wells(x, z), np.where(x > -1.2, .58, .64)-a))
    d = S_(d, I(GR(y, z), bugx(y, z)-.075-x, .5-x, r=.010)); d = S_(d, I(HG(y, z), x-heckx(y, z)-.050, x+2.95, r=.006)); d = S_(d, I(nummer(y, z), x-heckx(y, z)-.024, x+2.95, r=.012)); d = S_(d, I(ausp(y, z), x-heckx(y, z)-.10, x+2.6, r=.010))
    d = S_(d, I(ein(x, z)+.012, slab(x, -1.90, -1.585), .80-a, r=.006))                      # Oeffnung hinter der Tuer
    d = S_(d, I(poly(x, a, GP)+.050, slab(z, .28, 1.6)))
    d = S_(d, I(deckel(x, y, .006), .24-z)); d = S_(d, I(slab(x, -3.03, -2.10), a-.60, slab(z, .24, .74)))
    return S_(d, I(rect(x, y, .042, 0, .036, .352, .01), top(x, y)-.03-z))                      # Luftauslass in der Haube
half('body', 'paint', body, ((-3.44, 1.12), (0, 1.02), (.18, .90)), .0042, 460000)
S_b = surface_y(lambda x, y, z: base(x, y, z)); wl = .0028
half('wells', 'dark', lambda x, y, z: np.minimum(I(abs(wells(x, z)-.005)-.008, a_ := slab(abs(y), np.where(x > -1.2, .57, .63), hw(x, z)-.05), .24-z), I(wells(x, z), slab(abs(y)-np.where(x > -1.2, .58, .64), -.004, .006), .24-z)), ((-WB-.41, .40), (.54, .95), (.22, .70)), .007)
seam(M, 't', S_b, glatt(TUER[:5])+TUER[5:], wl)
for i, (z, xa, xb) in enumerate(((.503, .37, 1.06), (.300, .37, 1.07))):
    half(f'zier{i}', 'seam', lambda x, y, z_: I(abs(z_-z)-.0030, abs(huelle(x, y, z_))-.0045, .78-x), ((.77, 1.10), (0, .90), (z-.01, z+.01)), .0028, 16000)
for i, z in enumerate((.503, .300)): seam(M, f'zs{i}', S_b, [(.372, z), (.80, z)], .0026)
half('schweller', 'black', lambda x, y, z: I(slab(x, -2.155, -.375), slab(z, .160, .222), abs(y)-W(x)+.004, .70-abs(y), r=.010), ((-2.17, -.36), (.69, .99), (.15, .23)), .0045, 9000)
half('lippe', 'black', lambda x, y, z: I(x-BY(abs(y))+.020+.35*clip(z-.19, 0, 1), BY(abs(y))-.10-x, slab(z, .176, .204), .37-x, r=.006), ((.36, 1.09), (0, .90), (.165, .215)), .004, 14000)
# ---------- Seite: Lamellen vor dem Lufteinlass ----------
for i, z0 in enumerate((.531, .486, .438, .388, .336)):
    half(f'lamelle{i}', 'paint', lambda x, y, z: S_(I(abs(z-z0-.012*sst(-1.5, -1.9, x))-.0085, slab(x, -1.90, -.52-.02*i), abs(y)-hw(x, z)-.002, hw(x, z)-TIEF(x)-.012-abs(y), ein(x, z)-.004, r=.004), abs(x+1.541)-.0028), ((-1.91, -.50), (.78, .99), (z0-.014, z0+.026)), .0036, 16000)
half('einlgrund', 'black', lambda x, y, z: I(ein(x, z)+.008, slab(x, -1.90, -1.58), slab(abs(y), .79, .81)), ((-1.91, -1.57), (.78, .82), (.27, .60)), .005, 6000)
half('einlstreben', 'black', lambda x, y, z: I(ein(x, z)+.010, np.minimum(abs(x+1.605), abs(x+1.665))-.005, slab(abs(y), .81, .955)), ((-1.68, -1.59), (.80, .96), (.27, .60)), .0036, 5000)
# ---------- Front ----------
H0 = lambda x, y, z, a, b: slab(huelle(x, y, z), a, b)
half('grillgrund', 'black', lambda x, y, z: I(GR(y, z)-.003, abs(x-bugx(y, z)+.076)-.006), ((.80, 1.05), (0, .73), (.32, .46)), .0042, 9000)
half('grill', 'black', lambda x, y, z: I(rect(y, z, 0, .392, .374, .058, .006), abs(x-bugx(y, z)+.028)-.016, U(abs((z-.392+5) % .029-.0145)-.0022, abs((abs(y)+5.062) % .124-.062)-.0030)), ((.98, 1.08), (0, .38), (.33, .455)), .0026, 26000)
half('grillrahmen', 'gun', lambda x, y, z: I(abs(GR(y, z)+.002)-.0032, abs(x-bugx(y, z)+.016)-.014), ((.80, 1.09), (0, .73), (.32, .46)), .0030, 16000)
half('blinker', 'amber', lambda x, y, z: I(rect(abs(y), z, .543, .421, .158, .026, .006), abs(x-bugx(y, z)+.022)-.007, r=.003), ((.88, 1.06), (.37, .71), (.39, .45)), .0030, 9000)
half('nebellampe', 'lens', lambda x, y, z: I(rect(abs(y), z, .538, .361, .150, .025, .010), abs(x-bugx(y, z)+.024)-.008+.0016*np.cos(abs(y)*600), r=.003), ((.88, 1.06), (.37, .70), (.33, .39)), .0026, 14000)
half('lampsteg', 'black', lambda x, y, z: I(U(abs(abs(y)-.381)-.005, I(abs(z-.391)-.0035, abs(y)-.705, .38-abs(y))), GR(y, z), abs(x-bugx(y, z)+.030)-.022), ((.86, 1.08), (.36, .72), (.33, .46)), .0030, 9000)
half('kennz_f', 'white', lambda x, y, z: I(rect(y, z, 0, .250, .160, .042, .008), slab(x-bugx(0*y, .25+0*z), .002, .010)), ((1.03, 1.07), (0, .17), (.20, .30)), .0032, 2500)
pferd = lambda y, z, h, cz: ross(y, z, h, 0, cz)
M.add('emblem_f', 'chrome', lambda x, y, z: I(pferd(-y+0*x, z+0*x, .062, .396), abs(x-bugx(y, z)+.010)-.005), ((1.05, 1.09), (-.05, .05), (.35, .44)), .0018, False, tris=9000)
M.add('wappen', 'amber', lambda x, y, z: I(rect(x, y, .985, 0, .024, .017, .004), slab(z-top(x, y), -.002, .0035)), ((.955, 1.015), (-.022, .022), (.53, .58)), .0018, False, tris=4000)
half('markerf', 'amber', lambda x, y, z: I(rect(x, z, .72, .410, .045, .017, .006), H0(x, y, z, -.004, .004), .6-abs(y)), ((.66, .78), (.70, .92), (.385, .435)), .0024, 5000)
# Klappscheinwerfer, Haube und Luftauslass als feine Fugen auf der Flaeche
def oben(x, y, z, f, b=.0026): return I(abs(f)-b, abs(z-top(x, y))-.0030)
half('haubfuge', 'seam', lambda x, y, z: oben(x, y, z, I(slab(x, .012, .990), abs(y)-.384)), ((-.0, 1.0), (0, .40), (.53, .80)), .0030, 14000)
half('klappfuge', 'seam', lambda x, y, z: oben(x, y, z, I(slab(x, .655, .965-.10*clip((abs(y)-.40)/.33, 0, 1)**2), slab(abs(y), .392, .735+.05*(x-.8)))), ((.64, .98), (.38, .76), (.48, .68)), .0030, 14000)
half('klappstufe', 'seam', lambda x, y, z: I(abs(x-.872+.06*clip((abs(y)-.40)/.33, 0, 1)**2)-.0026, slab(abs(y), .392, .735), abs(z-top(x, y))-.0030), ((.79, .89), (.38, .74), (.50, .62)), .0030, 5000)
half('auslass', 'black', lambda x, y, z: I(rect(x, y, .042, 0, .036, .352, .01), slab(z-top(x, y), -.034, -.003), U(abs((abs(y)+5) % .016-.008)-.0024, slab(z-top(x, y), -.034, -.026))), ((.0, .085), (0, .36), (.72, .80)), .0030, 26000)
# ---------- Dach mit den beiden Stegen (Flying Buttresses) ----------
GH = [(-.085, .775), (-.115, .800, .01), (-.42, .888, 3.0), (-.72, .990, 3.0), (-.92, 1.052, 1.6), (-1.06, 1.090, .5), (-1.22, 1.117, .9), (-1.42, 1.130, 2.0), (-1.72, 1.110, 3.0), (-2.02, 1.078, 2.0), (-2.095, 1.066, .02), (-2.150, 1.014, .06), (-2.42, .943, 3.0), (-2.72, .867, 3.0), (-3.02, .791, 1.0), (-3.14, .760), (-3.14, .60), (-.085, .60)]
TU = T((.70, .770), (.77, .748), (.82, .724), (.87, .697), (.92, .666), (.97, .633), (1.02, .598), (1.06, .562), (1.10, .515), (1.15, .44))
def einzug(x): return .092*clip((-1.95-x)/1.15, 0, 1)**1.1+.012*clip((x+1.1)/.4, 0, 1)
def gh(x, y, z):
    a = abs(y); sh = .30*clip(a/.72, 0, 1.1)**2*clip((1.085-z)/.29, 0, 1)*clip((x+1.5)/.35, 0, 1)
    return I(poly2(x+sh, z+.045*clip(a/.55, 0, 1.4)**2.6, GH, 'gh', -3.5, 1.45, .005)*.92, (a-TU(z)+einzug(x))*.86, r=.034)
DW = [(-.700, .770, .02), (-.790, .915, 2.0), (-1.060, 1.030, 1.2), (-1.235, 1.066, .8), (-1.45, 1.074, .9), (-1.720, 1.062, 1.2), (-1.985, 1.032, .02), (-2.005, .815, .02), (-1.56, .778, .8), (-1.0, .764, .8)]
dlo = lambda x, z: poly(x, z, DW)
SAEULE = lambda x, z: abs(x+1.540+.395*(z-.76))-.0135
hf = lambda y, z: poly(abs(y), z, rpoly([(-1, .770), (.722, .780, .03), (.690, .860, .1), (.520, 1.058, .06), (-1, 1.082)]))
def wins(x, y, z): return U(I(dlo(x, z), -SAEULE(x, z), .42-abs(y)), I(hf(y, z), slab(x, -1.02, -.05), abs(y)-.735-.42*clip(-x-.42, 0, .7)*-.55+.0*z))
def cab(x, y, z):
    d = gh(x, y, z); a = abs(y); s = np.where(x < -2.097, d, np.maximum(d, -(d+.030)))
    s = S_(s, I(a-YI(x), x+2.070, r=.004)); s = S_(s, wins(x, y, z)); return I(s, .765-z)
half('stirnwand', 'black', lambda x, y, z: I(gh(x, y, z)+.020, abs(x+2.090)-.006, z-.84, .77-z), ((-2.10, -2.08), (0, .70), (.76, .85)), .004, 5000)
half('cab', 'paint', cab, ((-3.15, -.09), (0, .80), (.76, 1.145)), .0048, 220000)
half('gasket', 'black', lambda x, y, z: I(abs(gh(x, y, z)-.0008)-.0046, abs(wins(x, y, z)-.004)-.0085, .775-z, -2.05-x), ((-2.05, -.09), (0, .78), (.77, 1.12)), .0036, 90000)
half('saeule', 'gloss', lambda x, y, z: I(dlo(x, z)-.004, SAEULE(x, z)-.002, abs(gh(x, y, z)-.001)-.0045, .42-abs(y)), ((-1.71, -1.52), (.45, .78), (.76, 1.09)), .0034, 6000)
M.add('glass', 'glass', lambda x, y, z: I(gh(x, y, z)+.009, -(gh(x, y, z)+.027), wins(x, y, z)-.004, .755-z), ((-2.03, -.09), (-.78, .78), (.75, 1.12)), .006, False, tris=60000, nfun=gh)
half('heckrahmen', 'black', lambda x, y, z: I(gh(x, y, z)+.020, abs(x+2.080)-.012, -I(gh(x, y, z)+.058, .835-z, r=.03), .77-z), ((-2.10, -2.06), (0, .62), (.76, 1.06)), .0040, 14000)
half('heckscheibe', 'glass', lambda x, y, z: I(gh(x, y, z)+.050, abs(x+2.080)-.004, .82-z), ((-2.09, -2.07), (0, .60), (.81, 1.04)), .004, 6000)
half('stegblende', 'black', lambda x, y, z: I(slab(x, -3.02, -2.125), slab(abs(y)-YI(x), -.002, .0045), gh(x, y, z)+.016, .785-z), ((-3.03, -2.11), (.54, .64), (.78, 1.02)), .0036, 9000)
M.add('tank', 'seam', lambda x, y, z: I(abs(np.hypot((x+2.185)/1.2, z-.920)-.056)-.0024, abs(gh(x, y, z))-.0030, y+.4), ((-2.27, -2.10), (-.75, -.50), (.85, .99)), .0026, False, tris=8000)
half('wiper', 'black', lambda x, y, z: tube(x, y, z, [(-.115, .06, .803), (-.200, .10, .834), (-.285, .56, .842)], .0060), ((-.31, -.10), (.04, .58), (.78, .87)), .0032)
half('windlauf', 'black', lambda x, y, z: I(abs(x+.098+.30*(abs(y)/.72)**2)-.016, abs(y)-.70, slab(z-top(x, y), -.02, .0045), r=.003), ((-.42, -.07), (0, .72), (.74, .83)), .0042, 12000)
half('mirror', 'paint', lambda x, y, z: U(I(rect(y, z, .868, .905, .062, .038, .026), -.795-x, x+.690+1.6*(y-.868)**2+7*(z-.905)**2, r=.016), capsule(x, y, z, (-.742, .82, .893), (-.735, .690, .845), .016), r=.018), ((-.81, -.66), (.66, .95), (.81, .96)), .0032, 22000)
half('mirrorglass', 'steel', lambda x, y, z: I(rect(y, z, .868, .905, .052, .029, .020), slab(x, -.801, -.792)), ((-.81, -.785), (.80, .94), (.86, .95)), .0030, 4000)
half('griff', 'black', lambda x, y, z: I(rect(x, z, -1.44, .690, .034, .010, .008), slab(huelle(x, y, z), -.006, .004), .6-abs(y)), ((-1.49, -1.39), (.70, .96), (.67, .71)), .0026, 6000)
# ---------- Motordeckel: Gitter und erhoehte Mitte ----------
zd = lambda x: .782+.006*(x+2.1)+.0*x
BU2 = [(-2.120, .70), (-2.120, .866, .012), (-2.36, .872, 2.0), (-2.56, .862, 1.0), (-2.70, .832, .8), (-2.83, .778, .3), (-2.85, .70)]
def buckel(x, y, z): return I(poly(x, z, BU2)*.95, (abs(y)-.352+.42*clip(z-.77, 0, 1)+.9*clip(z-.835, 0, 1)**1.4)*.88, r=.026)
half('deck', 'paint', lambda x, y, z: U(I(buckel(x, y, z), -I(buckel(x, y, z)+.012, .70-z), .768-z), I(deckel(x, y), -deckel(x, y, -.030), slab(z-zd(x), -.022, 0), r=.004)), ((-3.07, -2.11), (0, .64), (.74, .90)), .0040, 60000)
half('deckgitter', 'black', lambda x, y, z: I(deckel(x, y, -.026), -I(slab(x, -2.83, -2.0), abs(y)-.345), slab(z-zd(x), -.016, -.004), U(abs((x+5) % .030-.015)-.0052, abs(abs(y)-.47)-.004, abs(abs(y)-.235)-.004)), ((-3.05, -2.11), (0, .64), (.75, .79)), .0036, 60000)
# ---------- Heck: schwarze Lamellen ueber die ganze Breite ----------
half('heckgrund', 'black', lambda x, y, z: I(HG(y, z)-.003, abs(x-heckx(y, z)-.050)-.006), ((-3.34, -2.95), (0, .94), (.51, .70)), .0042, 12000)
half('ruecklicht', 'red', lambda x, y, z: I(rect(abs(y), z, .640, .604, .115, .066, .008), abs(x-heckx(y, z)-.034)-.007, r=.003), ((-3.34, -3.20), (.51, .77), (.53, .68)), .0034, 9000)
half('blinkh', 'amber', lambda x, y, z: I(rect(abs(y), z, .832, .604, .066, .066, .008), abs(x-heckx(y, z)-.034)-.007, r=.003), ((-3.33, -3.15), (.75, .91), (.53, .68)), .0034, 7000)
half('lamellen', 'black', lambda x, y, z: I(HG(y, z)-.001, slab(x-heckx(y, z), -.004, .014), abs((z-.604+5) % .0285-.01425)-.0040, r=.001), ((-3.36, -2.98), (0, .94), (.51, .70)), .0028, 90000)
half('lamstege', 'black', lambda x, y, z: I(HG(y, z), slab(x-heckx(y, z), .012, .030), np.minimum(abs(abs(y)-.500), abs(abs(y)-.762))-.006), ((-3.34, -3.18), (.48, .78), (.51, .70)), .0034, 5000)
M.add('emblem_h', 'chrome', lambda x, y, z: I(pferd(y+0*x, z+0*x, .110, .604), abs(x-heckx(y, z)+.008)-.004), ((-3.37, -3.33), (-.075, .075), (.53, .68)), .0019, False, tris=12000)
M.add('schrift', 'chrome', lambda x, y, z: I(text(-y, z, 'testarossa', .026, KURSIV, .62, .732, 1.25), abs(x-heckx(y, z)+.001)-.004), ((-3.36, -3.24), (-.78, -.46), (.71, .76)), .0018, False, tris=12000)
half('kennz_h', 'white', lambda x, y, z: I(rect(y, z, 0, .431, .165, .034, .006), abs(x-heckx(y, z)-.016)-.004), ((-3.40, -3.33), (0, .18), (.39, .47)), .0030, 3000)
half('stossfuge', 'seam', lambda x, y, z: I(abs(z-.352-.04*clip((abs(y)-.5)/.4, 0, 1)**3)-.0028, abs(huelle(x, y, z))-.0030, x+2.99, .51-abs(y)), ((-3.40, -2.95), (.50, .98), (.33, .41)), .0030, 7000)
half('auspgrund', 'black', lambda x, y, z: I(ausp(y, z)-.003, abs(x-heckx(y, z)-.095)-.006), ((-3.24, -2.95), (0, .52), (.26, .38)), .0042, 9000)
half('auspgitter', 'black', lambda x, y, z: I(rect(y, z, 0, .312, .325, .036, .006), abs(x-heckx(y, z)-.022)-.012, U(abs((z-.312+5) % .018-.009)-.0022, abs((abs(y)+5.05) % .10-.05)-.003)), ((-3.36, -3.15), (0, .34), (.27, .36)), .0028, 26000)
half('auspuff', 'chrome', lambda x, y, z: S_(I(np.hypot(abs(abs(y)-.420)-.041, z-.318)-.036, slab(x, -3.312, -3.02), r=.005), I(np.hypot(abs(abs(y)-.420)-.041, z-.318)-.030, x+3.14)), ((-3.36, -3.0), (.33, .51), (.27, .365)), .0028, 22000)
half('diffusor', 'dark', lambda x, y, z: I(slab(z, .200, .225), slab(x, -2.99, -2.90), abs(y)-.80), ((-3.0, -2.89), (0, .82), (.19, .235)), .006, 5000)
# ---------- Innenraum ----------
def sitz(cx, w, cy): return lambda x, y, z: U(box(x, y, z, (cx, cy, .36), (.25, w, .08), .06), box(x, y, z, (cx-.28-.34*(z-.60), cy, .62), (.06, w-.01, .27), .06), box(x, y, z, (cx-.42, cy, .905), (.040, .12, .06), .035))
half('seat1', 'interior', sitz(-1.42, .24, .36), ((-2.02, -1.12), (.10, .64), (.26, .98)), .008)
half('wand', 'interior', lambda x, y, z: box(x, y, z, (-2.03, 0, .56), (.04, .62, .24), .03), ((-2.08, -1.98), (0, .64), (.30, .82)), .010)
half('dash', 'black', lambda x, y, z: box(x, y, z, (-.72, 0, .735), (.17, .66, .065), .05), ((-.91, -.53), (0, .68), (.65, .82)), .008)
half('floor', 'dark', lambda x, y, z: U(box(x, y, z, (-1.25, 0, .24), (.78, .72, .02)), box(x, y, z, (-1.25, 0, .36), (.72, .12, .14), .05)), ((-2.04, -.45), (0, .74), (.21, .51)), .014)
M.add('steer', 'black', lambda x, y, z: U(np.hypot(np.sqrt(((x+1.02)*.42+(z-.765)*.907)**2+(y-.36)**2)-.176, (x+1.02)*.907-(z-.765)*.42)-.015, capsule(x, y, z, (-1.02, .36, .765), (-.72, .36, .66), .030), *[capsule(x, y, z, (-1.02, .36, .765), (-1.02-.16*.42*np.cos(a), .36+.17*np.sin(a), .765-.16*.907*np.cos(a)), .015) for a in (0, 1.75, -1.75)]), ((-1.14, -.69), (.16, .56), (.56, .95)), .005, False)
half('unterboden', 'dark', lambda x, y, z: I(slab(x, -2.90, .85), slab(z, .200, .230), abs(y)-.60), ((-2.92, .87), (0, .62), (.19, .24)), .012, 6000)
half('achsen', 'cast', lambda x, y, z: U(*[I(np.hypot(x-c, z-R)-.036, y-t) for c, t in ((0, .68), (-WB, .74))], r=.02), ((-WB-.05, .05), (0, .76), (.27, .38)), .010)
# ---------- Raeder: fuenf breite Speichen, 16 Zoll ----------
def rad(W_):
    Wh = Model(); tyre(Wh, R, W_, .213, 44)
    def rim(x, y, z):
        r = np.hypot(x, z); a = np.arctan2(z, x); p = 2*np.pi/5; u = ((a+p/2-np.pi/2) % p-p/2); f = W_/2-.012-.012*clip((r-.06)/.14, 0, 1); b = .040-.012*clip((r-.07)/.07, 0, 1)+.030*clip((r-.13)/.07, 0, 1)**1.3
        sp = I(abs(u)*r-b, abs(y-f+.017)-.017, r-.203, r=.009)
        return U(sp, I(r-.084, abs(y-f+.017)-.019, r=.010), I(abs(r-.200)-.006, abs(y)-W_/2+.004), np.hypot(r-.208, abs(y)-W_/2+.004)-.009, r=.012)
    b = W_/2+.012; Wh.add('rim', 'steel', rim, ((-.225, .225), (-b, b), (-.225, .225)), .0036, False, tris=34000)
    Wh.add('disc', 'cast', lambda x, y, z: I(np.hypot(x, z)-.155, abs(y-.030)-.013), ((-.17, .17), (.01, .05), (-.17, .17)), .0040, False, tris=6000)
    Wh.add('caliper', 'black', lambda x, y, z: I(slab(np.hypot(x, z), .095, .172), abs(np.arctan2(z, x)-.35)-.42, slab(y, -.004, .062), r=.012), ((.05, .19), (-.01, .07), (-.05, .17)), .0036, False, tris=6000)
    Wh.add('nuts', 'gun', lambda x, y, z: I(np.hypot(((np.arctan2(z, x)+np.pi/10*3) % (2*np.pi/5)-np.pi/5)*.054, np.hypot(x, z)-.054)-.009, slab(y, b-.045, b-.018)), ((-.07, .07), (b-.05, b), (-.07, .07)), .0026, False)
    Wh.add('cap', 'amber', lambda x, y, z: I(np.hypot(x, z)-.026, slab(y, b-.045, b-.018), r=.005), ((-.04, .04), (b-.05, b), (-.04, .04)), .0026, False); return Wh
wheels(M, rad(.225), ((0, 'f', TV, R),)); wheels(M, rad(.255), ((-WB, 'r', TH, R),))
if '--noao' not in sys.argv: M.ao()
M.save('models/testarossa84')
