"""Dodge Charger SRT Hellcat Widebody (letzter V8-Charger, 2020 bis 2023): 5105 x 1989 x 1463 mm, Radstand 3052 mm, 305/35 R20 (Quelle: jdpower.com, Datenblatt 2023).
Seiten- und Fensterlinien an einer Masszeichnung der Baureihe gemessen, Querschnitte, Bug und Heck an einem unabhaengigen 3D-Scan (vorlagen/)."""
import sys, bpy
from scipy.interpolate import PchipInterpolator
from teile import *
FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'; KURSIV = '/usr/share/fonts/truetype/liberation/LiberationSans-BoldItalic.ttf'
M = Model(); WB = 3.052; R = .357; TR = .846; BR = .285; clip = np.clip
def half(name, mat, f, bb, h=.006, tris=None, nfun=None): M.add(name, mat, f, bb, h, 'half', tris=tris, nfun=nfun)
def T(*p): p = np.array(sorted(p), float); g = np.linspace(p[0, 0], p[-1, 0], 1500); v = PchipInterpolator(p[:, 0], p[:, 1])(g); return lambda x: np.interp(x, g, v).astype(F)
def sst(a, b, v): t = clip((v-a)/(b-a), 0, 1); return t*t*(3-2*t)
def S_(d, k): return np.maximum(d, -k)
# ---------- gemessene Kurven ----------
C = T((1.0, .745), (.93, .785), (.86, .832), (.80, .860), (.70, .902), (.60, .935), (.50, .962), (.40, .985), (.20, 1.018), (0, 1.036), (-.20, 1.044), (-.45, 1.047), (-.80, 1.055), (-2.8, 1.085), (-3.3, 1.112), (-3.60, 1.128), (-3.85, 1.120), (-3.95, 1.124), (-4.03, 1.143), (-4.2, 1.145))
S = T((1.0, .69), (.80, .775), (.65, .835), (.50, .880), (.40, .905), (.30, .926), (.10, .955), (0, .966), (-.20, .981), (-.50, .996), (-1.0, 1.006), (-1.5, 1.022), (-2.0, 1.038), (-2.5, 1.052), (-2.9, 1.060), (-3.3, 1.058), (-3.6, 1.052), (-3.85, 1.047), (-3.97, 1.055), (-4.03, 1.070), (-4.2, 1.070))
BL = T((0, 0), (.20, .03), (.30, .09), (.40, .33), (.50, .62), (.60, .76), (.80, .92), (.87, 1), (1.1, 1.5))
W = T((.95, .80), (.70, .885), (.50, .930), (.30, .955), (.10, .966), (-.30, .972), (-.50, .970), (-.70, .958), (-1.1, .949), (-1.5, .955), (-1.9, .960), (-2.7, .965), (-3.1, .963), (-3.3, .952), (-3.5, .935), (-3.7, .912), (-3.95, .87), (-4.2, .84))
Q = T((.15, -.10), (.27, -.062), (.35, -.045), (.43, -.031), (.50, -.019), (.58, -.008), (.66, 0), (.76, 0), (.83, -.004), (.90, -.014), (.97, -.036), (1.02, -.062), (1.08, -.10), (1.2, -.2))
BY = T((0, .970), (.15, .964), (.30, .945), (.45, .912), (.55, .880), (.65, .834), (.75, .765), (.82, .690), (.88, .585), (.93, .43), (1.05, 0))
BU = T((.15, -.03), (.25, -.012), (.32, -.026), (.42, -.030), (.50, -.014), (.555, 0), (.61, -.003), (.665, -.030), (.70, -.050), (.78, -.062), (.83, -.10), (.90, -.21), (1.0, -.45))
HY = T((0, -4.122), (.15, -4.117), (.30, -4.105), (.45, -4.082), (.55, -4.062), (.65, -4.030), (.75, -3.972), (.82, -3.905), (.88, -3.79), (.93, -3.60), (1.05, -3.2))
HK = T((.15, .22), (.25, .120), (.31, .075), (.37, .040), (.43, .006), (.485, 0), (.54, .012), (.62, .024), (.70, .034), (.745, .050), (.790, .098), (.85, .104), (.95, .106), (1.03, .100), (1.09, .085), (1.13, .070), (1.2, .07))
def hw(x, z): return (W(x)+Q(z)).astype(F)
def top(x, y): c, s = C(x), S(x); a = abs(y); hi = sst(-1.0, -2.6, -x)*0+sst(1.0, 2.6, -x); b = BL(a)*(1-hi)+hi*clip(a/.87, 0, 1.2)**3; return (c-(c-s)*b).astype(F)
Z0 = T((1.0, .205), (.45, .200), (-.4, .175), (-2.6, .170), (-3.45, .215), (-4.2, .25))
def bugx(y, z): return (BY(abs(y))+BU(z)).astype(F)
def heckx(y, z): return (HY(abs(y))+HK(z)).astype(F)
RA = .408; wells = lambda x, z: np.minimum(np.hypot(x, np.where(z > R, z-R, (z-R)*.55)), np.hypot(x+WB, np.where(z > R, z-R, (z-R)*.55)))-RA
MU_ = rpoly([(-1.98, .945, .03), (-1.40, .905, .4), (-1.06, .835, .10), (-.935, .760, .05), (-1.02, .600, .3), (-1.135, .425, .05), (-2.62, .405, .02), (-2.62, .945)], n=8)
def huelle(x, y, z):
    d = I((z-top(x, y))*.96, abs(y)-hw(x, z), r=.060); d = I(d, (x-bugx(y, z))*.80, (heckx(y, z)-x)*.80, r=.022); return I(d, Z0(x)-z, r=.02)
def base(x, y, z):
    d = huelle(x, y, z); a = abs(y); s = clip((a-.70)/.06, 0, 1)
    m = poly(x, z, MU_); d = d+s*.024*sst(.004, -.030, m)*(1-sst(1.2, 2.5, -x))        # Tuermulde, vorn scharf, hinten auslaufend
    w = wells(x, z); wulst = I(slab(w, -.010, .070), a-1.000+.55*clip(w-.030, 0, 1)+.05*clip(.45-z, 0, 1), .80-a, Z0(x)+.02-z, r=.016)      # Kotfluegelverbreiterung (Widebody)
    d = U(d, wulst, r=.022); return d
band = lambda y, z: poly(abs(y), z, rpoly([(-1, .690), (.40, .684, .10), (.52, .690, .06), (.80, .718, .06), (.874, .758, .03), (.862, .822, .03), (.70, .803, .10), (.45, .768, .1), (-1, .770)]))         # Grill und Scheinwerfer
maul = lambda y, z: poly(abs(y), z, rpoly([(-1, .488), (.400, .488, .04), (.500, .450, .05), (.632, .285, .03), (-1, .272)]))
kanal = lambda y, z: poly(abs(y), z, rpoly([(.690, .300, .02), (.665, .400, .03), (.760, .452, .03), (.862, .452, .03), (.862, .300, .02)]))
heckb = lambda y, z: poly(abs(y), z, rpoly([(-1, .800), (.440, .800, .05), (.520, .838, .05), (.790, .842, .03), (.815, .905, .03), (.790, .972, .04), (.560, 1.000, .1), (-1, 1.000)]))
nummer = lambda y, z: poly(abs(y), z, rpoly([(-1, .500), (.395, .500, .03), (.300, .668, .05), (-1, .668)]))
GP = [(-.60, 0, 0), (-.66, .50, .5), (-.92, .80, .22), (-1.5, .850, 1), (-2.6, .85, 1.5), (-3.10, .78, .4), (-3.30, .55, .2), (-3.30, -.5, 0), (-.60, -.5, 0)]
HX = (-.560, .845); HYb = T((.90, .52), (.70, .62), (.45, .700), (.1, .752), (-.6, .790))
def haubenplan(x, y): a = abs(y); return I(slab(x, HX[0]+.050*(a/.78)**2, 9), x-BY(a)+.108+.030*clip(a-.45, 0, 1), a-HYb(x), r=.03)
def body(x, y, z):
    d = S_(base(x, y, z), I(wells(x, z), .50-y))
    d = S_(d, I(band(y, z), bugx(y, z)-.055-x, .30-x, r=.004)); d = S_(d, I(maul(y, z), bugx(y, z)-.075-x, .30-x, r=.012)); d = S_(d, I(kanal(y, z), bugx(y, z)-.060-x, .30-x, r=.012))
    d = S_(d, I(heckb(y, z), x-heckx(y, z)-.030, x+3.2, r=.006)); d = S_(d, I(nummer(y, z), x-heckx(y, z)-.028, x+3.2, r=.012))
    d = S_(d, I(poly(x, abs(y), GP)+.070, x+.80, slab(z, .30, 1.6)))
    d = S_(d, I(slab(x, -.46, .66), y-.60, slab(z, .10, 1.3)))
    return S_(d, I(haubenplan(x, y), top(x, y)-.026-z))
half('body', 'paint', body, ((-4.14, 1.0), (0, 1.01), (.16, 1.16)), .0046, 420000)
def haube_z(x, y):   # Lufteinlass in der Mitte, zwei Entlueftungen seitlich
    a = abs(y); e = I(slab(x, .285, .455), a-.175-.10*(.455-x)*0, r=.02); t = clip((.455-x)/.17, 0, 1); k = I(rect(x, a, -.02, .435+.0*x, .085, .070, .02))
    return top(x, y)+.012*sst(.02, -.02, I(slab(x, .10, .33), a-.215, r=.03))-.036*sst(.002, -.006, e)*t
def hood(x, y, z): h = haube_z(x, y); return S_(I(haubenplan(x, y)+.0025, (z-h)*.94, (h-.016-z)*.94, r=.004), lufth(x, y))
def lufth(x, y): a = abs(y); u, v = x+.060-.55*(a-.40), a-.40; return I(rect(u, v, 0, 0, .040, .105, .018))
half('hood', 'paint', hood, ((-.58, .89), (0, .80), (.72, 1.07)), .0036, 260000)
half('hood_luft', 'black', lambda x, y, z: I(lufth(x, y)-.004, slab(z-top(x, y), -.016, -.010)), ((-.20, .10), (.28, .52), (.96, 1.06)), .0036, 5000)
half('hood_lam', 'black', lambda x, y, z: I(lufth(x, y)-.002, slab(z-top(x, y)+.35*((x-.55*(abs(y)-.4)+5) % .022-.011), -.012, -.004)), ((-.20, .10), (.28, .52), (.96, 1.06)), .0028, 12000)
half('hood_ein', 'black', lambda x, y, z: I(slab(x, .284, .291), abs(y)-.165, slab(z-top(x, y), -.040, .006)), ((.275, .30), (0, .18), (.94, 1.03)), .0028, 5000)
S_b = surface_y(lambda x, y, z: base(x, y, z)); wl = .0032
half('wells', 'dark', lambda x, y, z: np.minimum(I(abs(wells(x, z)-.008)-.011, slab(y, .48, .93), .22-z), I(wells(x, z), slab(y, .48, .495), .22-z)), ((-WB-.45, .45), (.46, .94), (.2, .79)), .008)
seam(M, 't1', S_b, [(-.735, .985), (-.708, .79), (-.722, .50), (-.745, .265)], wl); seam(M, 't2', S_b, [(-1.930, 1.025), (-1.895, .71), (-1.920, .265)], wl); seam(M, 't3', S_b, [(-2.840, 1.045), (-2.832, .86), (-2.795, .775)], wl); seam(M, 't4', S_b, [(-2.590, .33), (-2.560, .265)], wl); seam(M, 't5', S_b, [(-.745, .265), (-2.560, .265)], wl)
seam(M, 'stossf', S_b, [(.475, .70), (.445, .62), (.415, .56)], .0028); seam(M, 'stossh', S_b, [(-3.88, .745), (-3.62, .735), (-3.49, .60)], .0028); 
half('schweller', 'black', lambda x, y, z: I(slab(x, -2.62, -.43), slab(z, .150, .205), abs(y)-W(x)-.028+.35*(.205-z), .80-abs(y), r=.010), ((-2.64, -.41), (.79, 1.01), (.14, .215)), .0048, 9000)
half('kante', 'black', lambda x, y, z: I(abs(wells(x, z)-.006)-.0080, abs(y)-1.001, .84-abs(y), Z0(x)+.03-z, r=.004), ((-WB-.45, .45), (.83, 1.01), (.2, .79)), .0044, 14000)
# ---------- Front ----------
half('bandgrund', 'black', lambda x, y, z: I(band(y, z)-.004, abs(x-bugx(y, z)+.056)-.006), ((.40, .95), (0, .89), (.67, .84)), .0042, 14000)
half('gitter', 'gloss', lambda x, y, z: I(band(y, z)+.003, abs(y)-.445, abs(x-bugx(y, z)+.036)-.005, U(abs((abs(y)*.5+z+5) % .0170-.0085)-.0020, abs((abs(y)*.5-z+5) % .0170-.0085)-.0020)), ((.76, .95), (0, .45), (.67, .79)), .0026, 60000)
lampe = lambda y, z: poly(abs(y), z, rpoly([(.462, .696, .012), (.795, .727, .03), (.862, .762, .02), (.850, .812, .02), (.700, .793, .05), (.462, .760, .012)]))
half('lampgeh', 'gloss', lambda x, y, z: I(abs(lampe(y, z))-.0045, abs(x-bugx(y, z)+.016)-.014, r=.002), ((.45, .95), (.44, .88), (.68, .83)), .0028, 20000)
half('led', 'led', lambda x, y, z: I(abs(lampe(y, z)+.0115)-.0034, abs(x-bugx(y, z)+.016)-.006, r=.002), ((.45, .93), (.44, .88), (.68, .83)), .0022, 30000)
for c in (.555, .690): half(f'linse{int(c*1000)}', 'lens', lambda x, y, z: np.hypot(np.hypot(abs(y)-c, z-.730-.13*(c-.5)), (x-bugx(y, z)+.040)*.8)-.024, ((.70, .93), (c-.04, c+.04), (.69, .80)), .0024, 7000)
half('lampglas', 'glas_klar', lambda x, y, z: I(lampe(y, z)-.001, abs(x-bugx(y, z)+.0035)-.0018), ((.45, .95), (.44, .88), (.68, .83)), .0026, 9000)
half('maulgrund', 'black', lambda x, y, z: I(maul(y, z)-.004, abs(x-bugx(y, z)+.076)-.006), ((.72, .95), (0, .62), (.25, .50)), .0044, 9000)
half('maulgitter', 'gloss', lambda x, y, z: I(maul(y, z)+.002, abs(x-bugx(y, z)+.052)-.005, U(abs((abs(y)*.5+z+5) % .0230-.0115)-.0025, abs((abs(y)*.5-z+5) % .0230-.0115)-.0025)), ((.75, .95), (0, .62), (.25, .50)), .0030, 60000)
half('kanalgrund', 'black', lambda x, y, z: I(kanal(y, z)-.004, abs(x-bugx(y, z)+.058)-.006), ((.45, .85), (.64, .89), (.28, .47)), .0044, 7000)
half('kanallam', 'gloss', lambda x, y, z: I(kanal(y, z)+.001, abs(x-bugx(y, z)+.030)-.014, abs((z+5) % .038-.019)-.0040, r=.002), ((.45, .88), (.64, .89), (.28, .47)), .0034, 14000)
half('lippe', 'black', lambda x, y, z: I(x-BY(abs(y))-.018, BY(abs(y))-.16-x, slab(z, .185+.10*clip(abs(y)-.80, 0, 1), .222+.18*clip(abs(y)-.80, 0, 1)), abs(y)-.965, .34-x, r=.008), ((.33, 1.0), (0, .97), (.17, .27)), .0044, 26000)
M.add('srt', 'chrome', lambda x, y, z: I(text(y, z, 'SRT', .026, KURSIV, .300, .728, 1.1), abs(x-bugx(y, z)+.028)-.0045), ((.84, .96), (.22, .39), (.71, .76)), .0017, False, tris=6000)
half('markerf', 'amber', lambda x, y, z: I(rect(x, z, .455, .625, .040, .0085, .007), abs(huelle(x, y, z))-.0035, .6-abs(y)), ((.40, .51), (.78, .98), (.61, .64)), .0024, 5000)
# ---------- Dach ----------
GH = [(-.38, .98), (-.43, 1.030, .02), (-.80, 1.205, 1.5), (-1.14, 1.348, .6), (-1.36, 1.430, .8), (-1.88, 1.466, 1.6), (-2.50, 1.425, 1.8), (-2.92, 1.295, 2.0), (-3.46, 1.095, .2), (-3.52, 1.0)]
TU = T((.95, .885), (1.04, .862), (1.12, .826), (1.20, .782), (1.28, .735), (1.36, .684), (1.44, .628), (1.50, .57))
def einzug(x): return .20*clip((-2.55-x)/1.0, 0, 1)**1.6+.085*clip((x+1.45)/1.05, 0, 1)**1.5
def gh(x, y, z): return I(poly(x, (z+.040*clip(abs(y)/.62, 0, 1.3)**2.2).astype(F), GH, .02), (abs(y)-TU(z)+einzug(x))*.92, r=.052)
DW = [(-.900, 1.050, .015), (-1.866, 1.066, .3), (-2.790, 1.112, .03), (-2.845, 1.180, .04), (-2.790, 1.222, .06), (-2.560, 1.300, .5), (-2.150, 1.357, 1.0), (-1.700, 1.362, 1.0), (-1.330, 1.283, .7), (-1.080, 1.150, .8)]
SAEULE = lambda x, z: np.minimum(abs(x+1.985+.05*(z-1.2))-.040, abs(x+2.585-.10*(z-1.2))-.012)
def dlo(x, z, g=0.): return poly(x, z, DW)-g
hf = lambda y, z, g=0.: poly(abs(y), z, rpoly([(-1, 1.060), (.735, 1.060, .05), (.560, 1.385, .06), (-1, 1.408)]))-g
hh = lambda y, z, g=0.: poly(abs(y), z, rpoly([(-1, 1.130), (.575, 1.130, .06), (.500, 1.372, .07), (-1, 1.392)]))-g
def wins(x, y, z): return U(I(dlo(x, z), -SAEULE(x, z), .45-abs(y)), I(hf(y, z), slab(x, -1.36, -.40)), I(hh(y, z), slab(x, -3.46, -2.55)))
def cab(x, y, z): d = gh(x, y, z); return I(S_(np.maximum(d, -(d+.034)), wins(x, y, z)), np.where(x < -3.0, 1.00, .985)-z)
half('cab', 'paint', cab, ((-3.52, -.38), (0, .88), (.98, 1.475)), .0052, 200000)
half('gasket', 'black', lambda x, y, z: I(abs(gh(x, y, z)-.0010)-.0048, abs(wins(x, y, z)-.004)-.0085, 1.03-z), ((-3.46, -.44), (0, .88), (1.02, 1.42)), .0036, 90000)
half('saeule', 'gloss', lambda x, y, z: I(dlo(x, z)-.004, SAEULE(x, z)-.002, abs(gh(x, y, z)-.001)-.0045, .45-abs(y)), ((-2.65, -1.9), (.45, .88), (1.04, 1.37)), .0036, 14000)
half('glass', 'glass', lambda x, y, z: I(gh(x, y, z)+.009, -(gh(x, y, z)+.031), wins(x, y, z)-.004), ((-3.46, -.40), (0, .88), (1.02, 1.42)), .006, 30000, nfun=gh)
half('dachfuge', 'seam', lambda x, y, z: I(abs(abs(y)-.560)-.0032, abs(gh(x, y, z))-.0030, slab(x, -2.75, -1.36), 1.30-z), ((-2.77, -1.34), (.54, .58), (1.30, 1.47)), .0026, 8000)
M.add('antenne', 'paint', lambda x, y, z: I(poly(x, z, [(-2.42, 1.42), (-2.58, 1.42), (-2.575, 1.478, .01), (-2.545, 1.482, .01)]), abs(y)-.020+.25*clip(z-1.43, 0, 1), r=.008), ((-2.6, -2.4), (-.03, .03), (1.41, 1.49)), .003, False, tris=3000)
half('windlauf', 'black', lambda x, y, z: I(slab(x, -.72, -.505+.050*(abs(y)/.78)**2), abs(y)-.80, slab(z, .985, top(x, y)-.004), r=.004), ((-.73, -.44), (0, .82), (.97, 1.06)), .0048, 9000)
half('wiper', 'black', lambda x, y, z: tube(x, y, z, [(-.52, .12, 1.062), (-.585, .20, 1.107), (-.62, .70, 1.105)], .0065), ((-.65, -.49), (.10, .72), (1.04, 1.125)), .0034)
half('mirror', 'paint', lambda x, y, z: U(I(rect(y, z, 1.060, 1.095, .115, .062-.10*clip(y-1.05, 0, 1), .035), -.985-x, x+.850+1.6*(y-1.0)**2+4*(z-1.095)**2, r=.020), capsule(x, y, z, (-.925, .98, 1.055), (-.94, .845, 1.005), .022), r=.015), ((-1.0, -.83), (.82, 1.19), (.97, 1.17)), .0036, 22000)
half('mirrorglass', 'steel', lambda x, y, z: I(rect(y, z, 1.060, 1.095, .103, .050-.10*clip(y-1.05, 0, 1), .028), slab(x, -.990, -.981)), ((-1.0, -.97), (.94, 1.18), (1.03, 1.16)), .0032, 4000)
gx = (-1.720, -2.675); zg = (.945, .985); sb = lambda x, y, z: abs(y)-hw(x, z)
half('griff', 'paint', lambda x, y, z: U(*[U(I(rect(x, z, c, q, .100, .0165, .015), slab(sb(x, y, z), .014, .034), r=.006), I(slab(abs(x-c), .070, .096), abs(z-q)-.012, slab(sb(x, y, z), -.02, .026), r=.003), r=.004) for c, q in zip(gx, zg)]), ((-2.80, -1.60), (.86, 1.0), (.92, 1.01)), .0032, 16000)
half('fuge_h', 'seam', lambda x, y, z: I(U(I(abs(abs(y)-HYb(x)+.001)-.0025, slab(x, -.55, .74))), abs(z-top(x, y)-.0)-.0035), ((-.56, .75), (.5, .81), (.86, 1.06)), .0030, 12000)
for sg in (1, -1): M.add(f'hellcat{sg}', 'chrome', lambda x, y, z: I(text(-sg*x, z, 'HELLCAT', .026, KURSIV, sg*.580, .895, 1.15), slab(sg*y-hw(x, z), -.012, .0045)), ((-.70, -.46), tuple(sorted((sg*.91, sg*.99))), (.87, .92)), .0019, False, tris=9000)
# ---------- Heck: durchgehendes Leuchtenband ----------
half('heckgrund', 'gloss', lambda x, y, z: I(heckb(y, z)-.004, abs(x-heckx(y, z)-.024)-.006), ((-4.05, -3.72), (0, .84), (.78, 1.02)), .0044, 16000)
half('leuchtring', 'red', lambda x, y, z: I(abs(heckb(y, z)+.026)-.0115, abs(x-heckx(y, z)-.010)-.012, r=.005), ((-4.06, -3.70), (0, .84), (.78, 1.02)), .0032, 60000)
half('heckglas', 'glas_klar', lambda x, y, z: I(heckb(y, z)+.002, abs(x-heckx(y, z)-.0015)-.0018), ((-4.06, -3.70), (0, .84), (.78, 1.02)), .0030, 14000)
M.add('dodge', 'chrome', lambda x, y, z: I(np.minimum.reduce([text(-y, z, c, .036, FONT, u, .900, 1.35) for c, u in zip('DODGE', (-.22, -.11, 0, .11, .22))]), slab(x-heckx(y, z), -.004, .02)), ((-4.05, -3.97), (-.27, .27), (.87, .93)), .0020, False, tris=12000)
half('spoiler', 'black', lambda x, y, z: I(slab(x, HY(abs(y))+.055, HY(abs(y))+.150), slab(z-top(x, y), -.02, .014+.22*clip(HY(abs(y))+.12-x, 0, .1)), abs(y)-.830, r=.007), ((-4.09, -3.78), (0, .84), (1.03, 1.19)), .0040, 26000)
half('kofferfuge', 'seam', lambda x, y, z: I(abs(abs(y)-.700)-.0028, abs(z-top(x, y))-.0035, slab(x, -3.90, -3.42)), ((-3.92, -3.40), (.68, .72), (1.05, 1.12)), .0028, 4000)
half('kennz_h', 'white', lambda x, y, z: I(rect(y, z, 0, .588, .155, .062, .008), abs(x-heckx(y, z)-.022)-.004), ((-4.11, -4.05), (0, .16), (.51, .66)), .0034, 3000)
half('diffusor', 'black', lambda x, y, z: I(poly(abs(y), z, rpoly([(-1, .372), (.40, .372, .03), (.47, .340, .04), (.78, .340, .04), (.80, .235, .01), (-1, .235)])), abs(x-heckx(y, z))-.008, r=.004), ((-4.12, -3.7), (0, .81), (.22, .39)), .0042, 22000)
half('finnen', 'black', lambda x, y, z: I(abs((abs(y)+.055) % .11-.055)-.005, abs(y)-.39, slab(z, .215, .350), slab(x-HY(0*y), .045, .16), r=.003), ((-4.09, -3.94), (0, .40), (.21, .36)), .0040, 9000)
half('auspuff', 'chrome', lambda x, y, z: S_(I(np.hypot(abs(y)-.585, z-.300)-.057, slab(x, -4.015, -3.80), r=.006), I(np.hypot(abs(y)-.585, z-.300)-.048, -3.93-x+0*x if False else x+3.93)), ((-4.02, -3.79), (.52, .65), (.23, .37)), .0032, 14000)
half('reflektor', 'red', lambda x, y, z: I(rect(z, x, .560, -3.790, .052, .012, .008), abs(huelle(x, y, z))-.0035, .6-abs(y)), ((-3.82, -3.76), (.78, .95), (.49, .63)), .0026, 5000)
# ---------- Innenraum ----------
def sitz(cx, w, cy): return lambda x, y, z: U(box(x, y, z, (cx, cy, .52), (.26, w, .09), .06), box(x, y, z, (cx-.28-.25*(z-.78), cy, .82), (.06, w-.01, .29), .06), box(x, y, z, (cx-.37, cy, 1.18), (.045, .13, .075), .035))
half('seat1', 'interior', sitz(-1.72, .27, .40), ((-2.25, -1.4), (.1, .70), (.40, 1.27)), .008); half('seat2', 'interior', sitz(-2.60, .30, .36), ((-3.12, -2.3), (.03, .70), (.40, 1.27)), .009)
half('dash', 'black', lambda x, y, z: box(x, y, z, (-.98, 0, .93), (.22, .78, .085), .05), ((-1.22, -.74), (0, .80), (.82, 1.03)), .008)
half('floor', 'dark', lambda x, y, z: U(box(x, y, z, (-1.95, 0, .28), (1.35, .80, .03)), box(x, y, z, (-1.75, 0, .42), (1.05, .15, .16), .06)), ((-3.4, -.6), (0, .82), (.23, .60)), .014)
half('ablage', 'interior', lambda x, y, z: I(slab(x, -3.30, -2.95), y-.62, slab(z, .98, 1.04)), ((-3.32, -2.93), (0, .64), (.97, 1.05)), .012)
M.add('steer', 'black', lambda x, y, z: U(np.hypot(np.sqrt(((x+1.36)*.42+(z-.975)*.907)**2+(y-.40)**2)-.180, (x+1.36)*.907-(z-.975)*.42)-.015, capsule(x, y, z, (-1.36, .40, .975), (-1.05, .40, .86), .030), *[capsule(x, y, z, (-1.36, .40, .975), (-1.36-.16*.42*np.cos(a), .40+.17*np.sin(a), .975-.16*.907*np.cos(a)), .015) for a in (0, 1.75, -1.75)]), ((-1.5, -1.02), (.19, .61), (.77, 1.17)), .005, False)
# ---------- Unterseite ----------
half('unterboden', 'dark', lambda x, y, z: I(slab(x, -3.95, .62), slab(z, .185, .235), abs(y)-.62), ((-3.97, .64), (0, .64), (.17, .25)), .012, 6000)
half('achsen', 'cast', lambda x, y, z: U(*[I(np.hypot(x-c, z-R)-.040, y-.72) for c in (0, -WB)], np.hypot(np.hypot(x+WB, y*.9), z-R)-.12, r=.02), ((-WB-.15, .06), (0, .74), (.22, .49)), .010)
# ---------- Raeder: dunkle Schmiederaeder mit fuenf Doppelspeichen, rote Bremszangen ----------
Wh = Model(); tyre(Wh, R, BR, .262, 44)
def rim(x, y, z):
    r = np.hypot(x, z); a = np.arctan2(z, x); p = 2*np.pi/5; u = ((a+p/2+np.pi/2) % p-p/2); f = .112-.030*clip((r-.05)/.20, 0, 1)
    sp = I(abs(abs(u)*r-(.014+.115*clip(r-.05, 0, 1)))-.0125, abs(y-f+.015)-.016, r-.250, r=.006)
    return U(sp, I(r-.075, abs(y-f+.015)-.018, r=.008), I(abs(r-.248)-.007, abs(y)-.128), np.hypot(r-.257, abs(y)-.130)-.009, r=.008)
Wh.add('rim', 'gun', rim, ((-.27, .27), (-.142, .142), (-.27, .27)), .0040, False, tris=34000)
Wh.add('disc', 'steel', lambda x, y, z: S_(I(np.hypot(x, z)-.198, abs(y-.045)-.015), I(np.hypot(((np.arctan2(z, x)+np.hypot(x, z)*6) % (np.pi/12)-np.pi/24)*np.hypot(x, z), ((np.hypot(x, z)+.004) % .030)-.015)-.0035, .11-np.hypot(x, z))), ((-.2, .2), (.025, .065), (-.2, .2)), .0040, False, tris=20000)
Wh.add('caliper', 'rot', lambda x, y, z: I(slab(np.hypot(x, z), .128, .216), abs(np.arctan2(z, x)-.35)-.42, slab(y, .010, .084), r=.012), ((.08, .23), (0, .09), (-.05, .20)), .0036, False, tris=8000)
Wh.add('nuts', 'black', lambda x, y, z: I(np.hypot(((np.arctan2(z, x)) % (2*np.pi/5)-np.pi/5)*.055, np.hypot(x, z)-.055)-.009, slab(y, .09, .112)), ((-.07, .07), (.085, .12), (-.07, .07)), .0028, False)
Wh.add('cap', 'black', lambda x, y, z: I(np.hypot(x, z)-.032, slab(y, .09, .117), r=.005), ((-.04, .04), (.085, .12), (-.04, .04)), .0028, False)
wheels(M, Wh, ((0, 'f', TR, R), (-WB, 'r', TR, R)))
if '--noao' not in sys.argv: M.ao()
M.save('models/charger24')
