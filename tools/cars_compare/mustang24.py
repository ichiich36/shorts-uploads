"""Ford Mustang GT Fastback (S650, 2024): 4811 x 1915 x 1397 mm, Radstand 2718 mm, Spur 1585/1648 mm (Quelle: Ford Technical Specs)."""
import sys, bpy
from teile import *
FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
M = Model(); WB = 2.718; R = .345; TF, TB_ = .795, .805
def half(name, mat, f, bb, h=.006, tris=None, nfun=None): M.add(name, mat, f, bb, h, 'half', tris=tris, nfun=nfun)
clip = np.clip
def mix(a, b, t): return a+(b-a)*clip(t, 0, 1)
bmp = lambda x, c, w: np.exp(-((x-c)/w)**2)

# ---------- Grundkoerper ----------
LOW = [(.55, .155, .06), (.89, .165, .04), (.945, .235, .05), (.930, .45, .1), (.955, .62, .08), (.935, .735, .05), (.86, .805, .10), (.45, .905, .9), (-.62, 1.010, .5), (-1.6, 1.005, 2), (-2.75, 1.035, 1.2), (-3.35, 1.085, .8), (-3.80, 1.095, .02), (-3.845, 1.075, .02), (-3.775, .90, .05), (-3.80, .74, .04), (-3.855, .69, .04), (-3.845, .48, .06), (-3.76, .22, .06), (-3.35, .165, .1)]
PLAN = [(.958, 0, 0), (.925, .42, .9), (.80, .765, .22), (.55, .905, .35), (.05, .938, .9), (-.75, .918, 1.5), (-1.75, .918, 1.2), (-2.60, .955, .8), (-3.15, .938, .8), (-3.66, .850, .28), (-3.82, .60, .5), (-3.857, 0, 0), (-3.857, -.6, 0), (.958, -.6, 0)]
FRT = [(-.6, .15, 0), (.84, .15, .05), (.905, .235, .06), (.93, .50, .3), (.957, .76, .14), (.915, .90, .10), (.80, 1.00, .10), (.62, 1.045, .4), (-.6, 1.14, 0)]
AR = .392
def arch(cx, g=0.): return rpoly([(cx+(AR+g)*np.cos(a), R+(AR+g)*np.sin(a)) for a in np.linspace(-.62, np.pi+.62, 30)])
A0, B0 = arch(0), arch(-WB)
def wells(x, z): return np.minimum(poly(x, z, A0), poly(x, z, B0))
def base(x, y, z):
    # Radhaeuser heben die Schulter an: Muskeln ueber den Raedern
    lift = .030*bmp(x, .02, .42)+.045*bmp(x, -WB, .46)
    d = I(poly(x, z, LOW, .02), poly(x, abs(y), PLAN), poly2(abs(y), (z-lift*clip((abs(y)-.45)/.3, 0, 1)*clip((z-.6)/.3, 0, 1)), FRT, 'frt'), r=.035)
    # Powerdome: breite Mulde links und rechts, erhabene Mitte
    hz = np.interp(x, [-.62, .45, .86], [1.010, .905, .805]); d = S(d, I(slab(x, -.62, .72), slab(abs(y), .36, .60), hz+.004+.10*(abs(y)-.36)*0-z), r=.012)
    # Lichtkante und eingezogene Tuer
    d = S(d, I(poly(x, z, [(-.42, .60, .02), (-2.16, .66, .06), (-2.22, .40, .06), (-.46, .33, .05)]), (.930-.030*bmp(x, -1.3, .8))-abs(y)), r=.02)
    crease = I(poly(x, z, [(.50, .752), (-2.35, .800), (-2.35, .795), (.50, .747)]), .5-abs(y)); d = S(d, I(crease, .945-.030*bmp(x, -1.2, .9)-abs(y)), r=.006)
    return d
GP = [(-.44, 0, 0), (-.53, .52, .7), (-.84, .800, .26), (-1.5, .855, 1.2), (-2.4, .845, 1.6), (-3.20, .700, .5), (-3.44, .40, .3), (-3.47, 0, 0), (-3.47, -.5, 0), (-.44, -.5, 0)]
# Gesicht: flaches Gitterband oben, Lufteinlass unten
UP = [(-.02, .600, 0), (.47, .600, .02), (.565, .655, .02), (.555, .742, .02), (-.02, .748, 0)]
LOWG = [(-.02, .245, 0), (.50, .245, .03), (.60, .315, .03), (.555, .475, .03), (-.02, .490, 0)]
HL = [(.575, .668, .01), (.60, .752, .012), (.80, .796, .012), (.905, .800, .02), (.90, .742, .02), (.72, .668, .02)]
def ay(y): return abs(y)
def body(x, y, z):
    d = S(base(x, y, z), I(wells(x, z), .52-y))
    d = S(d, I(np.minimum(poly(ay(y), z, UP), poly(ay(y), z, LOWG)), .66-x, base(x, y, z)*0-1), r=.008)
    d = S(d, I(poly(ay(y), z, HL), .40-x, -(base(x, y, z)+.035)), r=.004)
    d = S(d, I(poly(ay(y), z, [(.70, .27, .02), (.80, .27, .02), (.835, .50, .03), (.735, .50, .03)]), .55-x, -(base(x, y, z)+.05)), r=.006)       # seitliche Luftschlitze
    d = S(d, I(poly(x, abs(y), GP)+.075, abs(y)-.76, x+.60, slab(z, .34, 1.6)))
    d = S(d, I(slab(x, -.50, .66), y-.60, slab(z, .10, 1.2)))
    d = S(d, I(rect(y, z, 0, .945, .86, .092, .03), x+3.60, -(base(x, y, z)+.030)), r=.006)                                                      # Heckband
    return d
half('body', 'paint', body, ((-3.90, .97), (0, .98), (.14, 1.16)), .0065, 100000)
half('hood', 'paint', lambda x, y, z: S(I(base(x, y, z), -(base(x, y, z)+.02), slab(x, -.54, .70), abs(y)-.63, .74-z), I(slab(x, -.02, .26), slab(abs(y), .13, .27))), ((-.56, .72), (0, .65), (.73, 1.05)), .006)
half('hoodvent', 'black', lambda x, y, z: U(I(slab(x, -.02, .26), slab(abs(y), .13, .27), slab(base(x, y, z), -.026, -.016)), I(slab(x, -.02, .26), slab(abs(y), .13, .27), abs((x+.02+.6*(z-.93)) % .056-.028)-.008, slab(base(x, y, z), -.018, -.001))), ((-.04, .28), (.12, .28), (.84, 1.0)), .004)
S_b = surface_y(lambda x, y, z: base(x, y, z))
half('wells', 'dark', lambda x, y, z: np.minimum(I(abs(poly(x, z, A0)-.007)-.010, slab(y, .50, .90), .18-z), np.minimum(I(abs(poly(x, z, B0)-.007)-.010, slab(y, .50, .92), .18-z), I(wells(x, z), slab(y, .50, .525), .16-z))), ((-WB-.46, .46), (.48, .94), (.16, .76)), .008)
half('skirt', 'clad', lambda x, y, z: I(slab(x, -2.30, -.41), slab(z, .150, .225), abs(base(x, y, z)-.006)-.014, .6-y), ((-2.32, -.40), (.7, .98), (.14, .24)), .005, 12000)
# ---------- Gesicht ----------
grilf = lambda P, off, x, y, z: I(poly(ay(y), z, P)-.004, slab(base(x, y, z), -off-.012, -off), .5-x)
half('grille', 'black', lambda x, y, z: np.minimum(grilf(UP, .040, x, y, z), grilf(LOWG, .045, x, y, z)), ((.70, .96), (0, .64), (.22, .77)), .005, 16000)
half('mesh', 'gloss', lambda x, y, z: I(np.minimum(poly(ay(y), z, UP), poly(ay(y), z, LOWG))+.003, slab(base(x, y, z), -.036, -.018), np.minimum(abs((z+.5) % .034-.017)-.0045, abs((y+(z*8 % 2 > 1)*.0+5) % .062-.031)-.0035)), ((.76, .96), (0, .62), (.23, .76)), .0035, 60000)
half('rim', 'gloss', lambda x, y, z: I(abs(np.minimum(poly(ay(y), z, UP), poly(ay(y), z, LOWG)))-.007, abs(base(x, y, z)-.001)-.007, .5-x), ((.72, .97), (0, .63), (.22, .77)), .0035, 24000)
M.add('horse', 'chrome', lambda x, y, z: I(pony(y, z, .080, 0, .675), slab(base(x, y, z), -.016, .001), .8-x, r=.003), ((.88, .97), (-.12, .12), (.62, .73)), .002, False, tris=9000)
half('splitter', 'clad', lambda x, y, z: I(slab(z, .135, .175), poly(x, abs(y), PLAN)-.012, .52-x, r=.006), ((.5, .99), (0, .95), (.13, .19)), .005, 9000)
half('lampbox', 'black', lambda x, y, z: I(poly(ay(y), z, HL)-.004, slab(base(x, y, z), -.036, -.026), .35-x), ((.35, .93), (.55, .95), (.64, .83)), .004, 12000)
def drl(x, y, z):    # drei schraege Leuchtstege wie am Heck: das Zeichen des Mustang
    a = np.minimum.reduce([poly(ay(y), z, [(c, .690), (c+.030, .690), (c+.052, .770), (c+.022, .770)]) for c in (.640, .715, .790)])
    return I(a, poly(ay(y), z, HL)+.006, slab(base(x, y, z), -.016, -.002), .35-x, r=.002)
half('led', 'led', drl, ((.35, .93), (.60, .90), (.66, .80)), .003, 12000)
half('lens2', 'lens', lambda x, y, z: I(np.minimum.reduce([rect(ay(y), z, c, .708, .018, .013, .005) for c in (.695, .770)]), slab(base(x, y, z), -.026, -.008), .35-x), ((.4, .93), (.66, .80), (.68, .74)), .003, 6000)

half('sidevent', 'black', lambda x, y, z: I(poly(ay(y), z, [(.69, .26), (.81, .26), (.845, .51), (.725, .51)]), slab(base(x, y, z), -.052, -.040), .5-x), ((.5, .92), (.67, .87), (.25, .52)), .005, 6000)
# ---------- Dach ----------
GH = [(-.46, .98), (-.58, 1.022, .03), (-1.315, 1.352, .22), (-1.72, 1.400, 1.4), (-2.20, 1.376, 1.2), (-2.90, 1.215, 1.8), (-3.40, 1.075, .2), (-3.46, .99)]
def tumble(z): return .235*clip((z-1.0)/.39, 0, 1.2)**1.12
def gh(x, y, z): return I(poly(x, z, GH, .02), poly(x, (abs(y)+tumble(z)).astype(F), GP), r=.06)
DW = [(-.86, 1.040, .01), (-2.10, 1.055, .04), (-2.17, 1.285, .06), (-1.62, 1.318, .3), (-1.33, 1.283, .06)]
QW = [(-2.20, 1.085, .02), (-2.55, 1.115, .02), (-2.30, 1.262, .03), (-2.235, 1.275, .02)]
def dlo(x, z, g=0.): return np.minimum(poly(x, z, DW), poly(x, z, QW))-g
def wins(x, y, z, g=0.):
    side = I(dlo(x, z, g), .45-y); ws = I(rect(y, z, 0, 1.175, .735-.19*clip((z-1.03)/.33, 0, 1)+g, .150+g, .06), slab(x, -1.36, -.4)); rear = I(rect(x, y, -2.86, 0, .410+g, .58+g, .10), 1.05-z)
    return U(side, ws, rear)
def cabin(x, y, z): d = gh(x, y, z); return np.maximum(S(np.maximum(d, -(d+.04)), wins(x, y, z)), .985-z)
half('cabin', 'paint', cabin, ((-3.49, -.4), (0, .88), (.97, 1.42)), .006, 60000)
half('gasket', 'gloss', lambda x, y, z: np.maximum(np.maximum(abs(gh(x, y, z)-.001)-.006, abs(wins(x, y, z)-.006)-.011), 1.00-z), ((-3.3, -.4), (0, .88), (1.0, 1.41)), .0045, 60000)
half('bpillar', 'gloss', lambda x, y, z: I(poly(x, z, [(-2.08, 1.045), (-2.22, 1.07), (-2.25, 1.29), (-2.14, 1.30)]), abs(gh(x, y, z)-.0)-.005, .5-y), ((-2.27, -2.06), (.5, .88), (1.03, 1.31)), .004, 5000)
half('glass', 'glass', lambda x, y, z: np.maximum(np.maximum(gh(x, y, z)+.008, -(gh(x, y, z)+.030)), wins(x, y, z)-.004), ((-3.3, -.4), (0, .88), (1.0, 1.41)), .006, 24000, nfun=gh)
W_ = .0030; seam(M, 'd1', S_b, [(-.60, .985), (-.62, .55), (-.68, .24)], W_); seam(M, 'd2', S_b, [(-2.13, .995), (-2.10, .62), (-1.98, .26)], W_); seam(M, 'd3', S_b, [(-.68, .24), (-1.98, .26)], W_)
seam(M, 'frontcap', S_b, [(.52, .84), (.46, .66)], .0024)
topz = lambda x, y: float(np.arange(1.16, .7, -.001)[np.argmax(base(np.full((1, 1, 1), x, F), np.full((1, 1, 1), y, F), np.arange(1.16, .7, -.001, dtype=F)[None, None])[0, 0] < 0)])
# Gummidichtung am Rand des Motorraums: deckt die Schnittkante sauber ab, bei geschlossener Haube unsichtbar
for nm, pts in (('bd1', [(x, 0.6) for x in np.linspace(-0.5, 0.66, 40)]), ('bd2', [(-0.5, y) for y in np.linspace(0, 0.6, 20)]), ('bd3', [(0.66, y) for y in np.linspace(0, 0.6, 20)])): ribbon(M, nm, [(x, y, topz(x, y)-.012) for x, y in pts], .0115, 'black')
for nm, pts in (('hs1', [(x, .66-.05*clip((x-.3)/.4, 0, 1)) for x in np.linspace(-.50, .70, 40)]), ('hs2', [(.80-.10*(y/.61)**2, y) for y in np.linspace(0, .61, 24)]), ('t1', [(x, .66) for x in np.linspace(-3.45, -3.70, 14)]), ('t2', [(-3.475+.05*(y/.66)**2, y) for y in np.linspace(0, .66, 20)])): ribbon(M, nm, [(x, y, topz(x, y)+.001) for x, y in pts], .0030, 'seam')
half('handle', 'paint', lambda x, y, z: I(rect(x, z, -1.93, .875, .10, .018, .015), abs(base(x, y, z)-.004)-.010, .7-y, r=.004), ((-2.05, -1.82), (.85, .96), (.84, .91)), .0035)
half('mirror', 'paint', lambda x, y, z: U(I(rect(y, z, .985, 1.085, .105, .060, .040), slab(x, -.86, -.70), r=.045), box(x, y, z, (-.80, .87, 1.035), (.03, .06, .012), .01)), ((-.90, -.66), (.80, 1.11), (1.0, 1.17)), .005)
half('mirrorglass', 'steel', lambda x, y, z: I(rect(y, z, .985, 1.085, .088, .044, .03), slab(x, -.868, -.858)), ((-.88, -.85), (.88, 1.09), (1.03, 1.14)), .0035)
for sg in (1, -1): M.add(f'badge{sg}', 'black', lambda x, y, z: I(text(-sg*x, z, '5.0', .042, FONT, sg*.50, .655, 1.2), abs(base(x, y, z)-.001)-.004, .7-sg*y), ((-.60, -.40), tuple(sorted((sg*.85, sg*.97))), (.62, .69)), .0022, False, tris=3000)
half('spoiler', 'gloss', lambda x, y, z: I(poly(x, (z+.045*(y/.6)**2).astype(F), [(-3.62, 1.075, .01), (-3.80, 1.112, .008), (-3.855, 1.118, .006), (-3.85, 1.100, .006), (-3.80, 1.06, .008)]), poly(x, abs(y), PLAN)-.004, y-.70, r=.004), ((-3.88, -3.60), (0, .72), (1.0, 1.13)), .004)
# ---------- Heck ----------
half('tailband', 'gloss', lambda x, y, z: I(rect(y, z, 0, .945, .865, .097, .03), slab(base(x, y, z), -.034, -.022), x+3.50), ((-3.88, -3.48), (0, .90), (.84, 1.05)), .005, 14000)
for k in range(3):
    c = .500+.112*k
    q = [(c, .872), (c+.058, .872), (c+.084, .945), (c+.070, 1.018), (c+.012, 1.018), (c+.026, .945)]
    half(f'tl{k}', 'red', lambda x, y, z: I(poly(ay(y), z, q), slab(base(x, y, z), -.026, .002), x+3.45, z-1.012+.05*(y/.75)**2, r=.004), ((-3.88, -3.42), (c-.02, c+.10), (.86, 1.03)), .0032, 9000)
half('gtbadge', 'chrome', lambda x, y, z: I(U(abs(np.hypot(y, z-.945)-.056)-.005, np.maximum(text(-y, z, 'GT', .044, FONT, 0, .945, 1.2), -9)), slab(base(x, y, z), -.026, -.010), x+3.6), ((-3.86, -3.7), (-.002, .07), (.88, 1.01)), .0025) if False else M.add('gtbadge', 'chrome', lambda x, y, z: I(U(abs(np.hypot(y, z-.945)-.058)-.005, text(-y, z, 'GT', .046, FONT, 0, .945, 1.2)), slab(base(x, y, z), -.026, -.010), x+3.6), ((-3.86, -3.7), (-.07, .07), (.87, 1.02)), .0022, False, tris=9000)
half('diffusor', 'clad', lambda x, y, z: S(I(slab(z, .17, .43-.10*clip((abs(y)-.55)/.2, 0, 1)), abs(base(x, y, z)-.004)-.012, x+3.45, y-.80), I(abs((y+.09) % .18-.09)-.006, z-.33, .3-9)), ((-3.89, -3.44), (0, .83), (.16, .45)), .005, 16000)
half('fins', 'clad', lambda x, y, z: I(np.minimum.reduce([abs(y-c)-.006 for c in (.09, .27)]), slab(z, .17, .32), slab(x, -3.86, -3.62)), ((-3.87, -3.6), (.07, .29), (.16, .33)), .004)
half('plate', 'white', lambda x, y, z: I(rect(y, z, 0, .585, .152, .076, .008), slab(base(x, y, z), .002, .012), x+3.6), ((-3.88, -3.8), (0, .165), (.50, .67)), .004)
half('exh_tips', 'chrome', lambda x, y, z: np.minimum.reduce([I(slab(np.hypot(y-c, z-.265), .040, .050), slab(x, -3.875, -3.66), r=.003) for c in (.52, .64)]), ((-3.89, -3.64), (.46, .70), (.20, .33)), .0035)
# ---------- Innenraum ----------
def seat(cx, w, cy, h): return lambda x, y, z: U(box(x, y, z, (cx, cy, .52), (.26, w, .09), .06), box(x, y, z, (cx-.30-.32*(z-.75), cy, .83), (.065, w-.01, h), .06), box(x, y, z, (cx-.47, cy, 1.15), (.045, .11, .07), .04))
half('seat1', 'interior', seat(-1.62, .25, .39, .29), ((-2.25, -1.32), (.1, .68), (.41, 1.24)), .008); half('seat2', 'interior', seat(-2.42, .25, .32, .22), ((-2.98, -2.1), (.03, .60), (.41, 1.24)), .009)
half('dash', 'black', lambda x, y, z: U(box(x, y, z, (-.95, 0, .93), (.20, .74, .08), .05), I(rect(y, z, .27, 1.035, .37, .055, .01), slab(x, -1.09, -1.075))), ((-1.18, -.72), (0, .76), (.83, 1.10)), .008)
half('floor', 'dark', lambda x, y, z: U(box(x, y, z, (-2.0, 0, .30), (1.45, .78, .03)), box(x, y, z, (-1.80, 0, .44), (1.05, .13, .14), .06)), ((-3.5, -.5), (0, .80), (.25, .60)), .014)
half('backwall', 'interior', lambda x, y, z: I(slab(x, -3.4, -2.86), y-.64, slab(z, .93, 1.0)), ((-3.42, -2.84), (0, .66), (.92, 1.01)), .012)
M.add('steer', 'black', lambda x, y, z: U(np.hypot(np.sqrt(((x+1.33)*.40+(z-.98)*.917)**2+(y-.39)**2)-.178, (x+1.33)*.917-(z-.98)*.40)-.015, capsule(x, y, z, (-1.33, .39, .98), (-1.05, .39, .88), .045)), ((-1.45, -1.0), (.19, .59), (.78, 1.18)), .006, False)
# ---------- Unterseite ----------
half('frame', 'dark', lambda x, y, z: U(I(slab(x, -3.6, .70), rect(y, z, .50, .25, .06, .05, .01)), I(slab(x, .50, .72), slab(z, .20, .30), y-.60)), ((-3.62, .74), (0, .62), (.18, .32)), .009)
half('axle_r', 'cast', lambda x, y, z: U(capsule(x, y, z, (-WB, .10, R), (-WB, .74, R), .026), box(x, y, z, (-WB, 0, R), (.14, .13, .11), .06), capsule(x, y, z, (-WB+.05, .35, .24), (-WB, .74, .24), .024)), ((-WB-.17, -WB+.17), (0, .76), (.19, .48)), .008)
half('axle_f', 'cast', lambda x, y, z: capsule(x, y, z, (0, .35, .23), (0, .72, .23), .026), ((-.04, .04), (.30, .76), (.19, .27)), .007)
half('exh', 'steel', lambda x, y, z: U(tube(x, y, z, [(-.3, .24, .24), (-1.2, .18, .22), (-2.2, .22, .22), (-2.75, .45, .42), (-3.45, .58, .27), (-3.68, .58, .265)], .034), I(np.hypot((x+3.52)*.6, z-.29)-.085, slab(y, .30, .72), r=.02)), ((-3.70, -.28), (.12, .74), (.17, .48)), .010)
# ---------- Raeder 19 Zoll: zehn schlanke Speichen, breite Reifen ----------
def rad(W_, tag):
    W = Model(); tyre(W, R, W_, .247, 40)
    def rim(x, y, z):
        r = np.hypot(x, z); a = np.arctan2(z, x); p = 2*np.pi/5; u = ((a+p/2) % p-p/2); f = W_/2-.022-.030*clip((.23-r)/.18, 0, 1)
        sp = I(abs(abs(u)*r-(.020+.085*clip((r-.05)/.19, 0, 1)*.55))-(.0135-.003*clip((r-.06)/.18, 0, 1)), abs(y-f+.012)-.014, r-.240, r=.005)
        return U(sp, I(r-.066, abs(y-f+.016)-.020, r=.008), I(abs(r-.240)-.008, abs(y)-W_/2+.010), np.hypot(r-.247, abs(y)-W_/2+.012)-.008, r=.006)
    W.add('rim', 'gun', rim, ((-.265, .265), (-W_/2-.01, W_/2+.01), (-.265, .265)), .004, False, tris=20000)
    W.add('cap', 'silver', lambda x, y, z: I(np.hypot(x, z)-.032, slab(y, W_/2-.08, W_/2-.036), r=.004), ((-.04, .04), (W_/2-.09, W_/2-.03), (-.04, .04)), .003, False)
    W.add('nuts', 'chrome', lambda x, y, z: I(np.hypot(((np.arctan2(z, x)) % (2*np.pi/5)-np.pi/5)*.054, np.hypot(x, z)-.054)-.008, slab(y, W_/2-.08, W_/2-.040)), ((-.07, .07), (W_/2-.09, W_/2-.03), (-.07, .07)), .003, False)
    W.add('disc', 'steel', lambda x, y, z: I(slab(np.hypot(x, z), .08, .195), slab(y, .0, .028)), ((-.2, .2), (-.01, .04), (-.2, .2)), .005, False)
    W.add('caliper', 'red', lambda x, y, z: I(slab(np.hypot(x, z), .120, .215), slab(y, -.03, .058), abs(np.arctan2(z, x)-.5)-.42, r=.012), ((0, .23), (-.04, .07), (-.02, .23)), .005, False); return W
wheels(M, rad(.255, 'f'), ((0, 'f', TF, R),)); wheels(M, rad(.275, 'r'), ((-WB, 'r', TB_, R),))
if '--noao' not in sys.argv: M.ao()
M.save('models/mustang24')
