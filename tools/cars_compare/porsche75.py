"""Porsche 911 Turbo 3.0 (930, 1975): 4291 x 1775 x 1310 mm, Radstand 2272 mm, Spur 1438/1511 mm, 15-Zoll-Fuchsfelgen.
Umriss an der Werkszeichnung gemessen, Querschnitte an einem unabhaengigen Modell geprueft (Vorlagen in /tmp, nur zum Messen)."""
import sys, bpy
from scipy.interpolate import PchipInterpolator
from teile import *
FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'; KURSIV = '/usr/share/fonts/truetype/liberation/LiberationSans-BoldItalic.ttf'
M = Model(); WB = 2.272; R = .318; TV, TH = .706, .742; clip = np.clip; KZ, KY = 1.033, .978
def half(name, mat, f, bb, h=.006, tris=None, nfun=None): M.add(name, mat, f, bb, h, 'half', tris=tris, nfun=nfun)
def T(*p): p = np.array(sorted(p), float); g = np.linspace(p[0, 0], p[-1, 0], 1500); v = PchipInterpolator(p[:, 0], p[:, 1])(g); return lambda x: np.interp(x, g, v).astype(F)
def sst(a, b, v): t = clip((v-a)/(b-a), 0, 1); return t*t*(3-2*t)
def S_(d, k): return np.maximum(d, -k)
# ---------- gemessene Kurven (x: Vorderachse = 0, nach vorn positiv) ----------
C = T((.95, .425), (.91, .450), (.83, .472), (.75, .507), (.67, .548), (.59, .585), (.51, .619), (.43, .649), (.35, .677), (.27, .702), (.19, .723), (.11, .742), (.03, .760), (-.05, .775), (-.21, .799), (-.37, .815), (-.55, .824), (-1.0, .826), (-2.1, .815), (-2.42, .800), (-2.66, .765), (-2.78, .735), (-2.90, .695), (-3.02, .64), (-3.14, .58), (-3.4, .45))
FH = T((.95, .56), (.80, .640), (.72, .688), (.64, .716), (.59, .726), (.51, .745), (.43, .757), (.35, .768), (.27, .777), (.11, .792), (-.05, .803), (-.29, .814), (-.6, .826), (-1.3, .827), (-1.94, .813), (-2.18, .798), (-2.42, .772), (-2.54, .748), (-2.66, .712), (-2.78, .672), (-2.90, .627), (-3.02, .56), (-3.14, .48), (-3.4, .3))
FY = T((.95, .655), (.4, .665), (0, .690), (-.4, .715), (-2.3, .72), (-2.6, .68), (-2.9, .62), (-3.2, .52))
W = T((1.0, .60), (.95, .655), (.87, .705), (.75, .752), (.60, .800), (.45, .838), (.30, .868), (.15, .882), (0, .886), (-.12, .882), (-.24, .862), (-.36, .834), (-.50, .818), (-.7, .816), (-1.50, .812), (-1.62, .815), (-1.72, .826), (-1.80, .852), (-1.88, .884), (-1.96, .902), (-2.10, .909), (-2.42, .908), (-2.58, .896), (-2.72, .866), (-2.84, .828), (-2.96, .790), (-3.06, .745), (-3.14, .690), (-3.2, .62), (-3.4, .3))
Q = T((.14, -.050), (.22, -.030), (.32, -.010), (.42, -.002), (.52, 0), (.60, -.002), (.68, -.013), (.76, -.036), (.86, -.080), (1.05, -.20))
BY = T((0, .800), (.20, .794), (.40, .772), (.52, .750), (.60, .722), (.67, .680), (.73, .61), (.79, .47), (.84, .30), (.88, .0), (1.0, -.7))
HY = T((0, -3.193), (.20, -3.187), (.40, -3.172), (.50, -3.156), (.60, -3.118), (.68, -3.045), (.74, -2.955), (.80, -2.80), (.85, -2.62), (.90, -2.3), (1.0, -1.8))
HK = T((.16, .20), (.22, .10), (.30, .03), (.40, .004), (.52, 0), (.58, .006), (.62, .025), (.66, .062), (.70, .130), (.75, .215), (.82, .36), (1.0, .8))
def r_(y, z): return y/KY, z/KZ
def hw(x, z): return ((W(x)+Q(z/KZ))*KY).astype(F)
def top(x, y):
    a = abs(y)/KY; h = C(x)-.018*clip(a/.45, 0, 1.6)**2; t = (a-FY(x))/.17; f = FH(x)-.030*clip(-t, 0, 9)**2*1.6-.036*clip(t, 0, 9)**2.2; k = .035; m = clip(.5+.5*(h-f)/k, 0, 1)
    return ((f+(h-f)*m+k*m*(1-m))*KZ).astype(F)
Z0 = T((1.1, .200), (.36, .205), (.30, .225), (-1.95, .225), (-2.7, .235), (-2.9, .260), (-3.4, .33))
BU = T((.20, -.02), (.34, .0), (.52, 0), (.60, -.004), (.80, -.03), (1.0, -.09))
def bugx(y, z): return (BY(abs(y)/KY)+BU(z/KZ)).astype(F)
def heckx(y, z): return (HY(abs(y)/KY)+HK(z/KZ)).astype(F)
def rund(x, z, c, a, b, zm): return (np.hypot((x-c)/a, np.where(z > zm, (z-zm)/b, (z-zm)*.30/b))-1)*min(a, b)
wells = lambda x, z: np.minimum(rund(x, z, 0, .352, .350, .318), rund(x, z, -WB, .362, .355, .318))
def huelle(x, y, z):
    d = I((z-top(x, y))*.80, (abs(y)-hw(x, z))*.92, r=.045); d = I(d, (x-bugx(y, z))*.72, (heckx(y, z)-x)*.72, r=.030); return I(d, Z0(x)-z, r=.03)
# ---------- Stossfaenger mit schwarzen Faltenbaelgen ----------
VB = T((0, .932), (.20, .927), (.40, .906), (.55, .872), (.66, .815), (.735, .735), (.785, .62), (.812, .50), (.822, .40), (1, -.9))
HB = T((0, -3.300), (.20, -3.295), (.40, -3.277), (.55, -3.245), (.66, -3.190), (.73, -3.12), (.78, -3.02), (.812, -2.90), (.826, -2.78), (1, -1.4))
vst = lambda y, z: VB(abs(y)/KY)-.016*(abs(z-.462)/.06)**2.4; hst = lambda y, z: HB(abs(y)/KY)+.016*(abs(z-.455)/.07)**2.4
def bv(x, y, z): return I((x-vst(y, z))*.8, slab(z, .400, .528), .40-x, r=.018)
def bh(x, y, z): return I((hst(y, z)-x)*.8, slab(z, .372, .520), x+2.84, r=.018)
def schuerze(x, y, z): return I((x-VB(abs(y)/KY)+.030+.22*clip(.32-z, 0, 1)+.35*clip(.30-z, 0, 1)-.0*x)*.8, abs(y)-.80, slab(z, .200, .415), .37-x, r=.020)
def hschurz(x, y, z): return I((HB(abs(y)/KY)+.045+1.0*clip(.36-z, 0, 1)**1.2-x)*.75, abs(y)-hw(x, z)+.004, slab(z, .255, .385), x+2.70, r=.014)
def base(x, y, z):
    d = huelle(x, y, z); a = abs(y); w = wells(x, z); return U(d, I(slab(w, -.008, .012), a-hw(x, z)-.007, .70-a, Z0(x)+.03-z, r=.008), r=.018)
LX, LY, LZ = .640, .634, .700; LT = .40                                                            # Hauptscheinwerfer: Mitte und Neigung nach hinten
def lampe(x, y, z): u = (x-LX)*np.cos(LT)+(z-LZ)*np.sin(LT); v = -(x-LX)*np.sin(LT)+(z-LZ)*np.cos(LT); return u, np.hypot(abs(y)-LY, v)
def topf(x, y, z): u, r = lampe(x, y, z); return I(r-.121-.10*clip(-u, 0, .3)*.25, u-.010, -u-.24, r=.012)
def deckel(x, y, g=0.): return I(slab(x, -3.045, -2.665), abs(y)-.505-.05*(x+3.0)*-0+.0*x, r=.035)-g
GP = [(-.46, 0, 0), (-.56, .45, .5), (-.80, .62, .22), (-1.3, .640, 1), (-2.30, .56, .1), (-2.50, .40, .1), (-2.50, -.5, 0), (-.46, -.5, 0)]
# ---------- Dach ----------
GH = [(-.10, .770), (-.375, .840, .05), (-.60, .955, 3.0), (-.80, 1.085, 3.0), (-.955, 1.190, .8), (-1.06, 1.248, .25), (-1.20, 1.290, .7), (-1.36, 1.303, 2.0), (-1.60, 1.290, 3.0), (-1.90, 1.243, 3.0), (-2.18, 1.150, 3.0), (-2.42, 1.050, 3.0), (-2.66, .945, 2.0), (-2.80, .872, 1.0), (-2.94, .785, .7), (-3.06, .690), (-3.06, .55), (-.10, .55)]
TU = T((.60, .775), (.80, .735), (.84, .712), (.88, .682), (.93, .656), (.98, .636), (1.03, .616), (1.085, .594), (1.14, .570), (1.19, .543), (1.24, .505), (1.30, .43))
def einzug(x): return T((-3.1, .30), (-2.9, .205), (-2.66, .135), (-2.54, .108), (-2.42, .084), (-2.30, .062), (-2.18, .046), (-2.06, .032), (-1.82, .016), (-1.4, 0), (0, 0))(x)
def gh(x, y, z):
    a = abs(y); sh = .25*clip(a/.62, 0, 1.15)**2*clip((1.27-z)/.40, 0, 1)*clip((x+1.6)/.45, 0, 1)
    return I(poly2(x+sh, z+.060*clip(a/.55, 0, 1.4)**2.6, GH, 'gh', -3.5, 1.45, .005)*.90, (a-TU(z)*KY+einzug(x))*.86, r=.050)
def body(x, y, z):
    h = huelle(x, y, z); a = abs(y); d = U(base(x, y, z), topf(x, y, z), r=.030); d = U(d, I(gh(x, y, z), x+2.36, r=.02), r=.040); d = U(d, hschurz(x, y, z), r=.006)
    d = S_(d, I(wells(x, z), np.where(x > -1.2, .53, .57)-a))
    u, r = lampe(x, y, z); d = S_(d, I(r-.104, -u-.10))
    d = S_(d, I(poly(x, a, GP)+.050, slab(z, .29, 1.6), x+2.36*0+2.50))
    d = S_(d, I(deckel(x, y, .005), .30-z)); d = S_(d, I(slab(x, -3.06, -2.56), a-.53, slab(z, .30, .80)))
    d = S_(d, I(HR(y, z), x-heckx(y, z)-.032, x+2.80, r=.008))
    return S_(d, I(rect(x, a, -.415, .0, .012, .38, .008), top(x, y)-.03-z))
HR = lambda y, z: rect(y, z, 0, .571, .745, .040, .016)                                              # Leuchtenband hinten
half('body', 'paint', body, ((-3.36, .98), (0, .93), (.18, 1.10)), .0044, 440000)
S_b = surface_y(lambda x, y, z: base(x, y, z)); wl = .0028
half('wells', 'dark', lambda x, y, z: np.minimum(I(abs(wells(x, z)-.005)-.008, slab(abs(y), np.where(x > -1.2, .52, .56), hw(x, z)-.05), .24-z), I(wells(x, z), slab(abs(y)-np.where(x > -1.2, .53, .57), -.004, .006), .24-z)), ((-WB-.40, .40), (.50, .90), (.22, .70)), .007)
TUER = [(-.500, .800), (-.485, .72), (-.478, .60), (-.480, .46), (-.500, .345), (-1.400, .345), (-1.530, .43), (-1.610, .56), (-1.655, .70), (-1.672, .800)]
seam(M, 't', S_b, glatt(TUER[:5])+glatt(TUER[5:]), wl)
half('haubfuge', 'seam', lambda x, y, z: I(abs(I(slab(x, -.395, .765), abs(y)-(.395+.135*clip((.765-x)/1.16, 0, 1)), r=.05))-.0027, abs(z-top(x, y))-.0032), ((-.41, .78), (0, .55), (.49, .87)), .0032, 26000)
half('schweller', 'black', lambda x, y, z: I(slab(x, -1.905, -.36), slab(z, .190, .262), abs(y)-hw(x*0-1., .33+0*z)-.004, .66-abs(y), r=.014), ((-1.92, -.34), (.65, .84), (.18, .27)), .0045, 9000)
half('schwellfuge', 'seam', lambda x, y, z: I(abs(z-.296)-.0026, abs(huelle(x, y, z))-.0032, slab(x, -1.86, -.40)), ((-1.87, -.39), (.72, .86), (.29, .302)), .0030, 7000)
half('steinschutz', 'black', lambda x, y, z: I(poly(x, z, rpoly([(-1.752, .30, .02), (-1.945, .30, .02), (-1.905, .47, .03), (-1.832, .565, .02), (-1.775, .50, .04)])), abs(huelle(x, y, z))-.0040, .70-abs(y)), ((-1.96, -1.74), (.74, .92), (.29, .58)), .0030, 9000)
half('tankdeckel', 'seam', lambda x, y, z: I(abs(np.hypot(x+.18, y+.0*y-.64)-.062)-.0026, abs(z-top(x, y))-.0030), ((-.25, -.11), (.57, .71), (.78, .87)), .0026, 8000)
# ---------- vorn ----------
bvk = lambda x, y, z: S_(S_(bv(x, y, z), I(wells(x, z), .5-abs(y))), I(rect(abs(y), z, .632, .478, .125, .026, .010), vst(y, z)-.020-x))
half('stossv', 'paint', lambda x, y, z: U(bvk(x, y, z), S_(schuerze(x, y, z), U(I(rect(y, z, 0, .335, .165, .045, .012), .5-x), I(rect(abs(y), z, .440, .345, .078, .036, .014), VB(abs(y)/KY)-.12-x))), r=.006), ((.35, .945), (0, .83), (.155, .54)), .0036, 80000)
half('gummiv', 'black', lambda x, y, z: I(slab(z, .515, .545), slab(x-vst(y, z), -.040, -.004), .40-x, r=.006), ((.39, .94), (0, .82), (.51, .55)), .0036, 16000)
half('leistev', 'black', lambda x, y, z: I(slab(z, .424, .444), slab(x-vst(y, z), -.010, .008), .42-x, r=.004), ((.40, .95), (0, .82), (.415, .452)), .0032, 16000)
VBY = lambda x: np.interp(x, [.40, .50, .62, .735], [.822*KY, .812*KY, .785*KY, .735*KY])
half('balgv', 'black', lambda x, y, z: I(slab(z, .402, .526), slab(x, .425, .560), abs(y)-VBY(x)-.004-.004*np.sin(x*2*np.pi/.0225), .70-abs(y), r=.003), ((.42, .57), (.69, .84), (.395, .535)), .0030, 12000)
half('blinker', 'amber', lambda x, y, z: I(rect(abs(y), z, .632, .478, .122, .024, .009), abs(x-vst(y, z)+.010)-.007, r=.003), ((.62, .92), (.50, .77), (.44, .51)), .0030, 9000)
half('nebellampe', 'lens', lambda x, y, z: I(rect(abs(y), z, .440, .345, .070, .029, .012), abs(x-VB(abs(y)/KY)+.052)-.008+.0016*np.cos(abs(y)*600), r=.003), ((.80, .92), (.36, .52), (.31, .38)), .0026, 9000)
half('nebelgrund', 'black', lambda x, y, z: I(rect(abs(y), z, .440, .345, .082, .040, .012), abs(x-VB(abs(y)/KY)+.075)-.010), ((.78, .90), (.34, .53), (.30, .39)), .0036, 5000)
half('kuehlgrund', 'black', lambda x, y, z: I(rect(y, z, 0, .335, .17, .050, .01), slab(x, .52, .56)), ((.51, .57), (0, .18), (.28, .39)), .005, 3000)
half('kennz_f', 'white', lambda x, y, z: I(rect(y, z, 0, .345, .150, .040, .008), slab(x-VB(0*y), .002, .010)), ((.925, .95), (0, .16), (.29, .40)), .0032, 2500)
half('pads_v', 'black', lambda x, y, z: I(rect(abs(y), z, .300, .462, .028, .062, .012), slab(x-vst(y, .462+0*z), -.02, .024), r=.012), ((.88, .96), (.26, .34), (.39, .54)), .0032, 8000)
def lamp_teile(x, y, z): return lampe(x, y, z)
half('ring', 'paint', lambda x, y, z: (lambda u, r: I(abs(r-.110)-.0105, abs(u-.006)-.016, r=.008))(*lampe(x, y, z)), ((.54, .72), (.50, .77), (.57, .83)), .0030, 14000)
half('glasl', 'lens', lambda x, y, z: (lambda u, r: I(r-.101, slab(u-.030*(1-(r/.101)**2), -.012+.0014*np.cos(abs(y)*420), .0), r=.002))(*lampe(x, y, z)), ((.55, .74), (.52, .75), (.58, .82)), .0026, 26000)
half('reflektor', 'chrome', lambda x, y, z: (lambda u, r: I(r-.103, slab(u+.045-.045*(r/.103)**2, -.006, .0)))(*lampe(x, y, z)), ((.50, .70), (.52, .75), (.55, .82)), .0036, 9000)
M.add('wappen', 'amber', lambda x, y, z: I(np.maximum(abs(y)-.024+.35*clip(.688-x, 0, 1), abs(x-.695)-.030), slab(z-top(x, y), -.002, .0035)), ((.655, .735), (-.03, .03), (.52, .60)), .0018, False, tris=4000)
half('hupengitter', 'black', lambda x, y, z: I(rect(abs(y), z, .560, .566, .085, .017, .008), abs(x-bugx(y, z)-.001)-.004, U(abs((abs(y)+5) % .012-.006)-.002, abs(rect(abs(y), z, .560, .566, .083, .015, .008))-.002)), ((.62, .80), (.46, .66), (.54, .59)), .0026, 9000)
half('luftschlitz', 'black', lambda x, y, z: I(rect(x, abs(y), -.415, 0, .011, .378, .008), slab(z-top(x, y), -.030, -.004), U(abs((abs(y)+5) % .016-.008)-.0024, slab(z-top(x, y), -.030, -.022))), ((-.43, -.40), (0, .39), (.79, .86)), .0030, 12000)
half('markerf', 'amber', lambda x, y, z: I(rect(x, z, -.425, .690, .024, .012, .006), slab(huelle(x, y, z), -.004, .006), .6-abs(y)), ((-.46, -.39), (.70, .90), (.67, .71)), .0024, 4000)
# ---------- Dachaufbau ----------
DW = [(-.555, .862, .02), (-.700, .950, 2.0), (-.985, 1.140, .5), (-1.075, 1.192, .10), (-1.25, 1.212, .8), (-1.55, 1.206, 1.4), (-1.86, 1.160, 1.2), (-2.12, 1.070, .7), (-2.285, .965, .10), (-2.290, .915, .05), (-2.10, .876, .3), (-1.6, .860, 1.0)]
dlo = lambda x, z: poly(x, z, DW)
SAEULE = lambda x, z: abs(x+1.655+.22*(z-.86))-.0165
FS = lambda y, z: poly(abs(y), z, rpoly([(-1, .800), (.700, .800, .03), (.640, .900, .1), (.512, 1.200, .07), (-1, 1.236)]))
HS = lambda x, y: I(slab(x, -2.635, -2.010), abs(y)-.440-.040*clip((x+2.59)/.58, 0, 1), r=.075)
def wins(x, y, z): return U(U(I(dlo(x, z), -SAEULE(x, z), .40+.115*clip((-x-1.65)/.4, 0, 1)-abs(y)), I(FS(y, z), slab(x, -1.03, -.05), abs(y)-.735+.40*clip(-x-.40, 0, .7)*.62)), I(HS(x, y), .90-z))
half('cab', 'paint', lambda x, y, z: I(S_(np.maximum(gh(x, y, z), -(gh(x, y, z)+.030)), wins(x, y, z)), .800-z, -2.40-x), ((-2.41, -.10), (0, .76), (.795, 1.32)), .0048, 200000)
half('gasket', 'chrome', lambda x, y, z: I(abs(gh(x, y, z)-.0006)-.0040, abs(wins(x, y, z)-.0015)-.0052, .800-z), ((-2.62, -.10), (0, .75), (.80, 1.29)), .0034, 90000)
half('gummi', 'black', lambda x, y, z: I(abs(gh(x, y, z)+.0010)-.0050, abs(wins(x, y, z)+.008)-.0070, .800-z), ((-2.62, -.10), (0, .75), (.80, 1.29)), .0036, 90000)
half('saeule', 'black', lambda x, y, z: I(dlo(x, z)-.002, SAEULE(x, z)-.002, abs(gh(x, y, z)-.001)-.0045, .42-abs(y)), ((-1.78, -1.60), (.45, .74), (.85, 1.22)), .0034, 6000)
half('heckscheibe', 'gloss', lambda x, y, z: I(HS(x, y)+.004, slab(gh(x, y, z), -.010, .0012), x-(-2.34), .86-z), ((-2.7, -2.34+.01), (0, .56), (0.86, 1.20)), .0040, 14000)
M.add('glass', 'glass', lambda x, y, z: I(gh(x, y, z)+.008, -(gh(x, y, z)+.024), wins(x, y, z)-.004, .800-z), ((-2.61, -.09), (-.76, .76), (.79, 1.30)), .006, False, tris=60000, nfun=gh)
half('wiper', 'black', lambda x, y, z: tube(x, y, z, [(-.425, .06, .876), (-.500, .12, .912), (-.590, .56, .905)], .0060), ((-.61, -.41), (.04, .58), (.85, .93)), .0032)
half('mirror', 'paint', lambda x, y, z: U(I(rect(y, z, .868, .955, .064, .044, .020), -.685-x, x+.600+1.4*(y-.868)**2+6*(z-.955)**2, r=.014), capsule(x, y, z, (-.625, .80, .925), (-.620, .725, .865), .016), r=.018), ((-.70, -.57), (.70, .95), (.83, 1.01)), .0032, 22000)
half('mirrorglass', 'steel', lambda x, y, z: I(rect(y, z, .868, .955, .054, .035, .014), slab(x, -.691, -.682)), ((-.70, -.675), (.80, .94), (.91, 1.0)), .0030, 4000)
half('griff', 'black', lambda x, y, z: S_(I(rect(x, z, -1.535, .772, .066, .013, .010), slab(abs(y)-hw(x, z), -.012, .026), r=.006), I(rect(x, z, -1.535, .772, .045, .02), slab(abs(y)-hw(x, z), -.02, .012))), ((-1.61, -1.46), (.74, .86), (.75, .795)), .0028, 8000)
# ---------- Motorhaube mit grossem Heckfluegel ----------
zdk = lambda x, y: top(x, y)*0+np.interp(x, [-3.06, -2.94, -2.80, -2.66, -2.42], [.690, .785, .872, .945, 1.050])-.060*clip(abs(y)/.55, 0, 1.4)**2.6
FLU = lambda x, y: I(x+2.735, -3.262+.10*clip(abs(y)/.62, 0, 1)**4-x, abs(y)-.600+.12*clip((x+2.95)/.2, 0, 1), r=.050)
ZF = T((-3.30, .985), (-3.262, .972), (-3.20, .930), (-3.12, .908), (-3.0, .905), (-2.86, .915), (-2.70, .935))
def fluegel(x, y, z): t = .020+.030*clip((x+3.25)/.3, 0, 1); return I(FLU(x, y), z-ZF(x), ZF(x)-t-z, r=.010)
def fuss(x, y, z): return I(abs(y)-.470+.10*clip(z-.78, 0, .2), slab(x, -3.085+.55*clip(z-.70, 0, .3)*0, -2.70), z-ZF(x)+.014, zdk(x, y)-.02-z, -3.035-.25*(z-.80)-x, r=.03)
GI = lambda x, y: I(slab(x, -3.085, -2.790), abs(y)-.405, r=.022)
half('deck', 'paint', lambda x, y, z: S_(U(I(deckel(x, y), slab(z-zdk(x, y), -.026, .0), r=.004), fuss(x, y, z), r=.022), I(GI(x, y), .80-z)), ((-3.09, -2.65), (0, .52), (.66, .97)), .0036, 60000)
half('deckfluegel', 'paint', lambda x, y, z: S_(fluegel(x, y, z), GI(x, y)), ((-3.27, -2.73), (0, .62), (.85, .99)), .0036, 50000)
half('deckgummi', 'black', lambda x, y, z: I(np.maximum(FLU(x, y)-.012, -FLU(x, y)-.030), slab(z-ZF(x), -.024, .008), x+2.86, r=.006), ((-3.29, -2.79), (0, .63), (.86, 1.0)), .0034, 40000)
half('deckgitter', 'black', lambda x, y, z: I(GI(x, y)-.002, slab(z-ZF(x), -.024, -.006), U(abs((x+5) % .021-.0105)-.0038, abs(abs(y)-.20)-.004, abs(GI(x, y))-.006)), ((-3.10, -2.78), (0, .42), (.87, .93)), .0032, 60000)
half('deckgrund', 'dark', lambda x, y, z: I(GI(x, y)-.001, slab(z-ZF(x), -.060, -.050)), ((-3.10, -2.78), (0, .42), (.82, .89)), .005, 6000)
# ---------- hinten ----------
half('band', 'red', lambda x, y, z: I(HR(y, z)-.0015, abs(x-heckx(y, z)-.012)-.010+.0014*np.cos(z*900), r=.003), ((-3.20, -2.80), (0, .75), (.525, .615)), .0030, 40000)
half('blinkh', 'amber', lambda x, y, z: I(rect(abs(y), z, .615, .571, .055, .034, .006), abs(x-heckx(y, z)-.006)-.008, r=.003), ((-3.15, -2.9), (.55, .68), (.53, .61)), .0030, 6000)
half('rueckf', 'white', lambda x, y, z: I(rect(abs(y), z, .470, .571, .040, .030, .006), abs(x-heckx(y, z)-.006)-.008, r=.003), ((-3.18, -3.08), (.42, .52), (.53, .61)), .0030, 5000)
half('bandrahmen', 'black', lambda x, y, z: I(abs(HR(y, z))-.0050, abs(x-heckx(y, z)-.010)-.014, x+2.80), ((-3.20, -2.78), (0, .76), (.52, .62)), .0030, 14000)
M.add('schrift', 'black', lambda x, y, z: I(text(-y, z, 'PORSCHE', .050, FONT, 0, .553, 1.6), abs(x-heckx(y, z)-.001)-.004), ((-3.21, -3.15), (-.33, .33), (.515, .62)), .0022, False, tris=12000)
M.add('turbo', 'gun', lambda x, y, z: I(text(-y, z, 'turbo', .062, KURSIV, .28, .648, 1.15), abs(x-heckx(y, z)+.001)-.004), ((-3.20, -2.95), (-.46, -.12), (.62, .73)), .0020, False, tris=12000)
half('stossh', 'paint', lambda x, y, z: S_(S_(bh(x, y, z), I(wells(x, z), .5-abs(y))), I(rect(y, z, 0, .447, .30, .048, .010), x-hst(y, z)-.03)), ((-3.31, -2.82), (0, .83), (.365, .53)), .0036, 60000)
half('gummih', 'black', lambda x, y, z: I(slab(z, .508, .536), slab(x-hst(y, z), .002, .040), x+2.84, r=.006), ((-3.31, -2.83), (0, .83), (.50, .54)), .0036, 16000)
half('leisteh', 'black', lambda x, y, z: I(slab(z, .398, .418), slab(x-hst(y, z), -.008, .010), x+2.86, abs(y)*-1+.30, r=.004), ((-3.31, -2.85), (.29, .83), (.39, .425)), .0032, 12000)
HBY = lambda x: np.interp(x, [-3.12, -3.02, -2.90, -2.78], [.73*KY, .78*KY, .812*KY, .826*KY])
half('balgh', 'black', lambda x, y, z: I(slab(z, .374, .518), slab(x, -3.050, -2.905), abs(y)-HBY(x)-.004-.004*np.sin(x*2*np.pi/.0225), .68-abs(y), r=.003), ((-3.06, -2.90), (.67, .83), (.37, .525)), .0030, 12000)
half('hoerner', 'black', lambda x, y, z: I(rect(abs(y), z, .425, .438, .050, .100, .018), hst(y, .45+0*z)-.075-x, x-hst(y, .45+0*z)-.02, r=.020), ((-3.375, -3.24), (.36, .49), (.33, .545)), .0036, 12000)
half('kennz_h', 'white', lambda x, y, z: I(rect(y, z, 0, .447, .255, .044, .008), abs(x-hst(y, .45+0*z)-.016)-.004), ((-3.30, -3.26), (0, .27), (.39, .50)), .0032, 3000)
M.add('auspuff', 'steel', lambda x, y, z: S_(I(np.hypot(y-.40, z-.285)-.044, slab(x, -3.345, -2.95), r=.005), I(np.hypot(y-.40, z-.285)-.037, x+3.10)), ((-3.36, -2.94), (.34, .46), (.235, .335)), .0030, False, tris=14000)
half('auspuffwanne', 'cast', lambda x, y, z: I(np.hypot((x+3.03)*.9, z-.300)-.088, abs(y)-.36, r=.04), ((-3.14, -2.92), (0, .38), (.20, .40)), .007, 9000)
# ---------- Innenraum ----------
def sitz(cx, w, cy): return lambda x, y, z: U(box(x, y, z, (cx, cy, .40), (.24, w, .08), .06), box(x, y, z, (cx-.27-.30*(z-.65), cy, .70), (.06, w-.01, .30), .06), box(x, y, z, (cx-.375, cy, 1.03), (.040, .13, .09), .035))
half('seat1', 'interior', sitz(-1.30, .235, .355), ((-1.90, -1.02), (.10, .62), (.30, 1.14)), .008)
half('ruecksitz', 'interior', lambda x, y, z: U(box(x, y, z, (-1.98, .32, .56), (.16, .20, .06), .05), box(x, y, z, (-2.17-.3*(z-.7), .32, .74), (.05, .20, .16), .04)), ((-2.32, -1.80), (.08, .56), (.48, .93)), .009)
half('wand', 'interior', lambda x, y, z: box(x, y, z, (-2.30, 0, .58), (.04, .56, .26), .03), ((-2.36, -2.25), (0, .60), (.30, .86)), .010)
half('dash', 'black', lambda x, y, z: box(x, y, z, (-.78, 0, .770), (.12, .56, .065), .05), ((-.92, -.64), (0, .60), (.69, .85)), .008)
half('uhren', 'lens', lambda x, y, z: I(np.minimum.reduce([np.hypot(y-.355-d, z-.785)-(.038 if d else .048) for d in (-.20, -.105, 0, .105, .20)]), slab(x, -.914, -.904)), ((-.92, -.90), (.09, .62), (.72, .85)), .0036, 8000)
half('floor', 'dark', lambda x, y, z: U(box(x, y, z, (-1.35, 0, .27), (.90, .66, .02)), box(x, y, z, (-1.35, 0, .33), (.85, .10, .08), .05)), ((-2.28, -.42), (0, .68), (.24, .43)), .014)
M.add('steer', 'black', lambda x, y, z: U(np.hypot(np.sqrt(((x+.935)*.42+(z-.795)*.907)**2+(y-.355)**2)-.182, (x+.935)*.907-(z-.795)*.42)-.015, capsule(x, y, z, (-.935, .355, .795), (-.66, .355, .70), .030), *[capsule(x, y, z, (-.935, .355, .795), (-.935-.165*.42*np.cos(a), .355+.175*np.sin(a), .795-.165*.907*np.cos(a)), .016) for a in (0, 1.6, -1.6)]), ((-1.06, -.63), (.15, .56), (.58, .99)), .005, False)
half('unterboden', 'dark', lambda x, y, z: I(slab(x, -2.70, .60), slab(z, .205, .240), abs(y)-.52), ((-2.72, .62), (0, .54), (.19, .25)), .012, 6000)
half('achsen', 'cast', lambda x, y, z: U(*[I(np.hypot(x-c, z-R)-.036, y-t) for c, t in ((0, .62), (-WB, .66))], r=.02), ((-WB-.05, .05), (0, .68), (.27, .38)), .010)
# ---------- Fuchsfelge: fuenf breite Blaetter, dunkle Taschen, blankes Horn ----------
def rad(W_):
    Wh = Model(); tyre(Wh, R, W_, .204, 44); p = 2*np.pi/5; b = W_/2+.012
    def u_(x, z): r = np.hypot(x, z); return r, ((np.arctan2(z, x)+p/2-np.pi/2) % p-p/2)
    def stern(x, y, z):
        r, u = u_(x, z); f = W_/2-.020-.020*clip((r-.05)/.14, 0, 1); br = .024+.036*np.sin(clip((r-.055)/.150, 0, 1)*np.pi*.62)**1.2
        return U(I(abs(u)*r-br, abs(y-f+.018)-.018+.010*clip(1-abs(u)*r/br, 0, 1)*0, r-.190, .03-r, r=.008), I(r-.072, abs(y-f+.020)-.022, r=.010), r=.012)
    Wh.add('rim', 'steel', stern, ((-.21, .21), (-b, b), (-.21, .21)), .0036, False, tris=30000)
    Wh.add('horn', 'chrome', lambda x, y, z: U(I(abs(np.hypot(x, z)-.193)-.006, abs(y)-W_/2+.004), np.hypot(np.hypot(x, z)-.199, abs(y)-W_/2+.004)-.008, r=.008), ((-.215, .215), (-b, b), (-.215, .215)), .0036, False, tris=26000)
    Wh.add('tasche', 'black', lambda x, y, z: I(np.hypot(x, z)-.189, abs(y-W_/2+.074)-.006), ((-.20, .20), (W_/2-.09, W_/2-.06), (-.20, .20)), .0050, False, tris=5000)
    Wh.add('nuts', 'gun', lambda x, y, z: I(np.hypot(((np.arctan2(z, x)+np.pi/10*3) % p-p/2)*.050, np.hypot(x, z)-.050)-.009, slab(y, b-.050, b-.024)), ((-.07, .07), (b-.055, b), (-.07, .07)), .0026, False)
    Wh.add('cap', 'black', lambda x, y, z: I(np.hypot(x, z)-.029, slab(y, b-.050, b-.018), r=.006), ((-.04, .04), (b-.055, b), (-.04, .04)), .0026, False); return Wh
wheels(M, rad(.185), ((0, 'f', TV, R),)); wheels(M, rad(.215), ((-WB, 'r', TH, R),))
if '--noao' not in sys.argv: M.ao()
M.save('models/porsche75')
