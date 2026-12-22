"""MINI Cooper C (F66, 2024): 3876 x 1744 x 1432 mm, Radstand 2495 mm, 195/55 R16 (Quellen: auto-data.net, ultimatespecs.com)."""
import sys, bpy
from teile import *
FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
M = Model(); WB = 2.495; R = .310; TF, TB_ = .752, .752
def half(name, mat, f, bb, h=.006, tris=None, nfun=None): M.add(name, mat, f, bb, h, 'half', tris=tris, nfun=nfun)
clip = np.clip
def mix(a, b, t): return a+(b-a)*clip(t, 0, 1)
bmp = lambda x, c, w: np.exp(-((x-c)/w)**2)
LOW = [(.50, .165, .06), (.72, .18, .05), (.785, .28, .05), (.800, .50, .15), (.788, .70, .12), (.705, .835, .14), (.40, .930, .5), (-.05, .990, .8), (-.50, 1.018, .4), (-1.8, 1.005, 2), (-2.75, 1.010, 1), (-2.93, .990, .06), (-3.02, .82, .12), (-3.066, .55, .12), (-3.02, .26, .07), (-2.80, .185, .1)]
PLAN = [(.802, 0, 0), (.780, .40, .8), (.665, .690, .24), (.40, .832, .3), (0, .864, .8), (-1.2, .860, 2), (-2.40, .868, .9), (-2.80, .815, .35), (-3.01, .65, .16), (-3.066, .35, .5), (-3.070, 0, 0), (-3.070, -.6, 0), (.802, -.6, 0)]
FRT = [(-.6, .16, 0), (.76, .16, .05), (.830, .25, .06), (.862, .50, .3), (.872, .72, .10), (.845, .885, .07), (.775, .968, .08), (.55, 1.005, .4), (-.6, 1.045, 0)]
AR = .352
def arch(cx, g=0.): return rpoly([(cx+(AR+g)*np.cos(a), R+(AR+g)*np.sin(a)) for a in np.linspace(-.62, np.pi+.62, 30)])
A0, B0 = arch(0), arch(-WB)
def wells(x, z): return np.minimum(poly(x, z, A0), poly(x, z, B0))
def base(x, y, z):
    lift = .016*bmp(x, .02, .42)+.022*bmp(x, -WB, .46)
    d = I(poly(x, z, LOW, .02), poly(x, abs(y), PLAN), poly2(abs(y), (z-lift*clip((abs(y)-.45)/.3, 0, 1)*clip((z-.6)/.3, 0, 1)), FRT, 'frt'), r=.032)
    hz = np.interp(x, [-.55, -.05, .40, .70], [1.018, .986, .920, .820]); d = S(d, I(slab(x, -.55, .60), slab(abs(y), .30, .56), hz+.004-z), r=.022)      # Haubenkanten
    # Charakterlinie durch die Tuergriffe, darunter eingezogene Tuer
    d = S(d, I(poly(x, z, [(-.42, .58, .05), (-2.00, .62, .06), (-2.06, .36, .06), (-.44, .31, .05)]), (.856-.020*bmp(x, -1.25, .8))-abs(y)), r=.02)
    return U(d, I(np.hypot(abs(y)-.595, z-.752)-.134, slab(x, .30, .712-.18*(z-.752)), r=.012), r=.045)      # Lampentopf steht leicht vor
GP = [(-.40, 0, 0), (-.49, .48, .6), (-.66, .765, .18), (-1.3, .815, 1.2), (-2.2, .812, 1.4), (-2.66, .765, .5), (-2.88, .64, .14), (-2.945, .35, .5), (-2.95, 0, 0), (-2.95, -.5, 0), (-.40, -.5, 0)]
LOWG = [(-.02, .300, 0), (.33, .300, .03), (.435, .390, .04), (.440, .585, .04), (.350, .690, .04), (-.02, .690, 0)]      # achteckiger Grill
HL = [(.595+.122*np.cos(a), .752+.122*np.sin(a)) for a in np.linspace(0, 2*np.pi, 36, endpoint=False)]
UNT = [(-.02, .205, 0), (.52, .205, .02), (.50, .262, .02), (-.02, .262, 0)]
def body(x, y, z):
    d = S(base(x, y, z), I(wells(x, z), .50-y)); fb = base(x, y, z)
    d = S(d, I(poly(abs(y), z, LOWG), .55-x), r=.008); d = S(d, I(np.minimum(poly(abs(y), z, HL), poly(abs(y), z, UNT)), .30-x, -(fb+.034)), r=.004)
    d = S(d, I(poly(x, abs(y), GP)+.07, abs(y)-.73, slab(z, .34, 1.6))); d = S(d, I(slab(x, -.42, .50), y-.54, slab(z, .10, 1.2)))
    return S(d, I(poly(abs(y), z, TL), x+2.60, -(fb+.030)), r=.004)
TL = [(.575, .690, .03), (.575, .905, .03), (.80, .905, .03), (.80, .690, .03)]
half('body', 'paint', body, ((-3.10, .82), (0, .90), (.15, 1.06)), .0058, 150000)
half('hood', 'paint', lambda x, y, z: I(base(x, y, z)-.0018, -(base(x, y, z)+.020), slab(x, -.45, .62), abs(y)-.60, .80-z, -(poly(abs(y), z, HL)-.012)), ((-.47, .64), (0, .62), (.79, 1.04)), .0045, 60000)
S_b = surface_y(lambda x, y, z: base(x, y, z))
half('wells', 'dark', lambda x, y, z: np.minimum(I(abs(poly(x, z, A0)-.007)-.010, slab(y, .48, .85), .19-z), np.minimum(I(abs(poly(x, z, B0)-.007)-.010, slab(y, .48, .855), .19-z), I(wells(x, z), slab(y, .48, .505), .17-z))), ((-WB-.44, .44), (.46, .88), (.17, .72)), .008)
half('skirt', 'clad', lambda x, y, z: I(slab(x, -2.11, -.38), slab(z, .165, .235), abs(base(x, y, z)-.004)-.012, .6-y), ((-2.25, -.37), (.7, .92), (.155, .245)), .005, 10000)
half('archlip', 'clad', lambda x, y, z: I(abs(wells(x, z)-.006)-.006, abs(base(x, y, z)-.001)-.004, .22-z, .5-y), ((-WB-.42, .42), (.68, .91), (.2, .70)), .0038, 16000) if False else None
# ---------- Gesicht: schmale Leuchten, Lichtband, grosser Lufteinlass ----------
half('grille', 'black', lambda x, y, z: I(poly(abs(y), z, LOWG)-.004, slab(base(x, y, z), -.058, -.046), .5-x), ((.55, .82), (0, .46), (.28, .71)), .005, 12000)
half('mesh', 'gloss', lambda x, y, z: I(poly(abs(y), z, LOWG)+.003, slab(base(x, y, z), -.044, -.020), np.minimum(abs((z+.5) % .036-.018)-.0050, abs((abs(y)+5) % .060-.030)-.0032), .5-x), ((.58, .82), (0, .45), (.29, .70)), .0035, 50000)
half('rim', 'silver', lambda x, y, z: I(abs(poly(abs(y), z, LOWG))-.011, abs(base(x, y, z)-.002)-.008, .5-x, r=.004), ((.56, .83), (0, .46), (.28, .71)), .0035, 18000)
half('blade', 'paint', lambda x, y, z: I(abs(z-.478)-.028, poly(abs(y), z, LOWG)-.002, slab(base(x, y, z), -.030, .003), .5-x, r=.004), ((.55, .82), (0, .45), (.44, .515)), .0035, 9000)
half('unten', 'black', lambda x, y, z: I(poly(abs(y), z, UNT)-.003, slab(base(x, y, z), -.034, -.022), .4-x), ((.40, .82), (0, .54), (.19, .28)), .004, 6000)
RL = lambda y, z: np.hypot(abs(y)-.595, z-.752)
half('lampbox', 'black', lambda x, y, z: I(RL(y, z)-.120, slab(base(x, y, z), -.034, -.024), .30-x), ((.30, .80), (.46, .73), (.62, .885)), .004, 14000)
half('lamprim', 'silver', lambda x, y, z: I(abs(RL(y, z)-.122)-.0075, abs(base(x, y, z)-.002)-.008, .30-x, r=.003), ((.30, .82), (.45, .74), (.61, .895)), .0032, 16000)
half('led', 'led', lambda x, y, z: I(U(abs(RL(y, z)-.098)-.0085, I(abs(z-.752)-.006, RL(y, z)-.098, abs(abs(y)-.595)-.095)), slab(base(x, y, z), -.020, -.004), .30-x), ((.30, .81), (.47, .72), (.63, .875)), .0028, 18000)
half('lens2', 'lens', lambda x, y, z: I(U(*[np.hypot(abs(y)-.595, z-c)-.034 for c in (.798, .706)]), slab(base(x, y, z), -.028, -.008), .30-x), ((.3, .81), (.54, .65), (.66, .84)), .003, 9000)
def flug(u, v, s):      # rundes Zeichen mit Fluegeln
    a = abs(u); return U(abs(np.hypot(u, v)-s)-s*.14, *[I(abs(v-k*s*.42)-s*.09, slab(a, s*1.15, s*(2.5-.35*abs(k)))) for k in (-1, 0, 1)])
M.add('logo', 'chrome', lambda x, y, z: I(U(flug(y, z-.800, .030), text(y, z, 'MINI', .017, FONT, 0, .800, 1.0)), slab(base(x, y, z), -.002, .006), .4-x), ((.58, .80), (-.08, .08), (.765, .835)), .0019, False, tris=20000)
# ---------- Dach ----------
GH = [(-.42, .96), (-.55, 1.018, .03), (-1.13, 1.375, .16), (-1.5, 1.432, 1.5), (-2.2, 1.420, 1.8), (-2.74, 1.362, .07), (-2.915, .97), (-2.915, .92)]
def tumble(z): return .185*clip((z-1.0)/.43, 0, 1.2)**1.12
def gh(x, y, z): return I(poly(x, z, GH, .02), poly(x, (abs(y)+tumble(z)).astype(F), GP), r=.055)
DW = [(-.80, 1.030, .01), (-1.690, 1.036, .02), (-1.690, 1.340, .02), (-1.27, 1.330, .08)]
QW = [(-1.755, 1.036, .02), (-2.615, 1.045, .04), (-2.545, 1.322, .06), (-1.755, 1.340, .02)]
def dlo(x, z, g=0.): return np.minimum(poly(x, z, DW), poly(x, z, QW))-g
def wins(x, y, z, g=0.):
    side = I(dlo(x, z, g), .45-y); ws = I(rect(y, z, 0, 1.190, .665-.13*clip((z-1.03)/.33, 0, 1)+g, .150+g, .06), slab(x, -1.16, -.36)); rear = I(rect(y, z, 0, 1.185, .560-.08*clip((z-1.05)/.26, 0, 1)+g, .118+g, .05), x+2.70)
    return U(side, ws, rear)
def cabin(x, y, z): d = gh(x, y, z); return np.maximum(S(np.maximum(d, -(d+.04)), wins(x, y, z)), .940-z)
ZD = 1.352
half('cabin', 'gloss', lambda x, y, z: I(cabin(x, y, z), z-ZD), ((-2.98, -.40), (0, .85), (.93, 1.38)), .006, 60000)
half('dach', 'roof', lambda x, y, z: I(cabin(x, y, z), ZD-z), ((-2.80, -1.0), (0, .72), (1.33, 1.45)), .0055, 40000)
half('gasket', 'gloss', lambda x, y, z: np.maximum(np.maximum(abs(gh(x, y, z)-.001)-.006, abs(wins(x, y, z)-.006)-.010), 1.0-z), ((-2.98, -.40), (0, .85), (.99, 1.38)), .0045, 60000)
half('guertel', 'chrome', lambda x, y, z: I(abs(z-1.012)-.0065, abs(gh(x, y, z)-.004)-.007, slab(x, -2.9, -.70), .4-y), ((-2.92, -.68), (.4, .85), (1.0, 1.025)), .0035, 14000)
half('glass', 'glass', lambda x, y, z: np.maximum(np.maximum(gh(x, y, z)+.008, -(gh(x, y, z)+.030)), wins(x, y, z)-.004), ((-2.98, -.40), (0, .85), (.99, 1.45)), .006, 24000, nfun=gh)
half('dachspoiler', 'gloss', lambda x, y, z: I(poly(x, (z+.030*(y/.5)**2).astype(F), [(-2.62, 1.392, .01), (-2.865, 1.362, .008), (-2.875, 1.342, .006), (-2.78, 1.334, .01), (-2.66, 1.345, .01)]), y-.525, r=.006), ((-2.90, -2.60), (0, .54), (1.28, 1.41)), .0045)
W_ = .0030; seam(M, 'd1', S_b, [(-.58, .965), (-.58, .60), (-.60, .25)], W_); seam(M, 'd2', S_b, [(-1.72, .965), (-1.72, .40), (-1.70, .25)], W_); seam(M, 'd3', S_b, [(-.60, .25), (-1.70, .25)], W_)
topz = lambda x, y: float(np.arange(1.12, .6, -.001)[np.argmax(base(np.full((1, 1, 1), x, F), np.full((1, 1, 1), y, F), np.arange(1.12, .6, -.001, dtype=F)[None, None])[0, 0] < 0)])
for nm, pts in (('hs1', [(x, .615) for x in np.linspace(-.44, .43, 38)]+[(.465, .607), (.495, .592), (.515, .570)]), ('hs2', [(.625-.110*(y/.57)**2, y) for y in np.linspace(0, .57, 24)])): ribbon(M, nm, [(x, y, topz(x, y)+.001) for x, y in pts], .0030, 'seam')
half('handle', 'paint', lambda x, y, z: I(rect(x, z, -1.57, .880, .090, .016, .014), abs(base(x, y, z)-.010)-.010, .7-y, r=.004), ((-1.68, -1.46), (.78, .93), (.85, .91)), .0035)
half('mirror', 'roof', lambda x, y, z: U(I(rect(y, z, .910, 1.095, .095, .062, .035), slab(x, -.83, -.67), r=.045), box(x, y, z, (-.76, .81, 1.035), (.03, .06, .012), .01)), ((-.87, -.63), (.74, 1.02), (1.01, 1.18)), .005)
half('mirrorglass', 'steel', lambda x, y, z: I(rect(y, z, .910, 1.095, .080, .046, .03), slab(x, -.838, -.828)), ((-.85, -.82), (.81, 1.01), (1.04, 1.15)), .0035)
# ---------- Heck ----------
half('tlbox', 'gloss', lambda x, y, z: I(poly(abs(y), z, TL)-.003, slab(base(x, y, z), -.030, -.012), x+2.60), ((-3.08, -2.58), (.56, .87), (.67, .92)), .004, 12000)
def tll(y, z): a = abs(y)-.6875; b = z-.7975; return U(abs(rect(a, b, 0, 0, .092, .088, .02))-.009, *[I(abs(abs(a)*.9+k*b)-.009, abs(a)-.09, k*b) for k in (1, -1)], I(abs(b)-.008, abs(a)-.09))
half('tl', 'red', lambda x, y, z: I(poly(abs(y), z, TL)+.004, tll(y, z), slab(base(x, y, z), -.014, -.001), x+2.60), ((-3.08, -2.58), (.57, .86), (.68, .92)), .003, 24000)
half('tlrim', 'silver', lambda x, y, z: I(abs(poly(abs(y), z, TL))-.0065, abs(base(x, y, z)-.001)-.007, x+2.60), ((-3.09, -2.58), (.55, .88), (.67, .925)), .0032, 14000)
M.add('logo_h', 'chrome', lambda x, y, z: I(U(flug(-y, z-.895, .030), text(-y, z, 'MINI', .017, FONT, 0, .895, 1.0)), abs(base(x, y, z)-.002)-.005, x+2.8), ((-3.06, -2.9), (-.08, .08), (.86, .93)), .0019, False, tris=20000)
half('leiste_h', 'gloss', lambda x, y, z: I(abs(z-.800)-.030, slab(base(x, y, z), -.004, .006), abs(y)-.565, x+2.8, r=.004), ((-3.07, -2.8), (0, .58), (.76, .84)), .0035, 8000)
M.add('schrift', 'chrome', lambda x, y, z: I(text(-y, z, 'COOPER', .034, FONT, 0, .800, 1.7), slab(base(x, y, z), .004, .010), x+2.8), ((-3.08, -2.9), (-.24, .24), (.77, .83)), .0022, False, tris=12000)
half('plate', 'white', lambda x, y, z: I(rect(y, z, 0, .620, .26, .055, .006), slab(base(x, y, z), .002, .009), x+2.9), ((-3.09, -2.98), (0, .27), (.55, .69)), .004)
half('hatch', 'seam', lambda x, y, z: I(abs(rect(y, z, 0, .80, .555, .285, .05))-.0025, abs(base(x, y, z))-.003, x+2.85), ((-3.09, -2.84), (0, .57), (.50, .99)), .003, 9000)
half('diffusor', 'clad', lambda x, y, z: I(slab(z, .19, .42-.07*clip((abs(y)-.45)/.2, 0, 1)), abs(base(x, y, z)-.003)-.010, x+2.76, y-.78), ((-3.10, -2.74), (0, .80), (.18, .44)), .005, 14000)
half('reflektor', 'red', lambda x, y, z: I(rect(abs(y), z, .56, .455, .060, .010, .006), abs(base(x, y, z)-.001)-.004, x+2.8), ((-3.08, -2.8), (.48, .64), (.43, .48)), .003, 4000)
# ---------- Innenraum ----------
def seat(cx, w, cy, h): return lambda x, y, z: U(box(x, y, z, (cx, cy, .55), (.25, w, .09), .06), box(x, y, z, (cx-.29-.30*(z-.80), cy, .88), (.065, w-.01, h), .06), box(x, y, z, (cx-.45, cy, 1.21), (.045, .11, .07), .04))
half('seat1', 'interior', seat(-1.38, .245, .37, .30), ((-1.98, -1.08), (.1, .65), (.44, 1.30)), .008); half('seat2', 'interior', seat(-2.06, .27, .32, .24), ((-2.64, -1.76), (.02, .62), (.44, 1.30)), .009)
half('dash', 'black', lambda x, y, z: U(box(x, y, z, (-.84, 0, .95), (.18, .70, .08), .05), I(rect(y, z, .24, 1.055, .33, .055, .01), slab(x, -.985, -.970))), ((-1.05, -.64), (0, .72), (.85, 1.12)), .008)
half('floor', 'dark', lambda x, y, z: U(box(x, y, z, (-1.7, 0, .31), (1.12, .72, .03)), box(x, y, z, (-1.55, 0, .44), (.85, .12, .14), .06)), ((-2.85, -.5), (0, .76), (.26, .60)), .014)
half('backwall', 'interior', lambda x, y, z: I(slab(x, -2.88, -2.50), y-.60, slab(z, .95, 1.0)), ((-2.90, -2.48), (0, .62), (.94, 1.01)), .012)
M.add('steer', 'black', lambda x, y, z: U(np.hypot(np.sqrt(((x+1.16)*.40+(z-1.0)*.917)**2+(y-.37)**2)-.175, (x+1.16)*.917-(z-1.0)*.40)-.015, capsule(x, y, z, (-1.16, .37, 1.0), (-.90, .37, .90), .045)), ((-1.28, -.86), (.17, .57), (.80, 1.20)), .006, False)
# ---------- Unterseite ----------
half('frame', 'dark', lambda x, y, z: U(I(slab(x, -2.88, .56), rect(y, z, .48, .26, .06, .05, .01)), I(slab(x, .44, .60), slab(z, .21, .31), y-.58)), ((-2.90, .62), (0, .60), (.19, .33)), .009)
half('axle_r', 'cast', lambda x, y, z: U(I(np.hypot(x+WB-.14, z-R)-.034, y-.66), capsule(x, y, z, (-WB+.42, .56, .32), (-WB, .68, R), .030)), ((-WB-.05, -WB+.47), (0, .72), (.25, .37)), .008)
half('axle_f', 'cast', lambda x, y, z: U(capsule(x, y, z, (0, .32, .23), (0, .69, .23), .026), capsule(x, y, z, (0, .14, R), (0, .70, R), .018)), ((-.05, .05), (.10, .74), (.19, .35)), .007)
half('exh', 'steel', lambda x, y, z: U(tube(x, y, z, [(-.2, .10, .24), (-1.2, .12, .23), (-2.0, .18, .23), (-2.40, .36, .34), (-2.88, .45, .28)], .030), I(np.hypot((x+2.80)*.6, z-.30)-.07, slab(y, .20, .62), r=.02)), ((-2.97, -.16), (.06, .66), (.18, .42)), .010)
# ---------- Raeder 17 Zoll: fuenf Doppelspeichen ----------
W_ = .200; W = Model(); tyre(W, R, W_, .205, 40)
def rim(x, y, z):
    r = np.hypot(x, z); a = np.arctan2(z, x); p = 2*np.pi/5; u = ((a+p/2) % p-p/2); f = W_/2-.020-.024*clip((.19-r)/.14, 0, 1)
    sp = I(abs(u)*r-(.030-.010*clip((r-.05)/.14, 0, 1)), abs(y-f+.012)-.013, r-.198, r=.005); sp = S(sp, I(abs(u)*r-.007, slab(r, .075, .17), f-.010-y), r=.003)
    return U(sp, I(r-.058, abs(y-f+.016)-.018, r=.008), I(abs(r-.199)-.008, abs(y)-W_/2+.010), np.hypot(r-.206, abs(y)-W_/2+.012)-.008, r=.006)
W.add('rim', 'alu', rim, ((-.235, .235), (-W_/2-.01, W_/2+.01), (-.235, .235)), .0038, False, tris=20000)
W.add('cap', 'gun', lambda x, y, z: I(np.hypot(x, z)-.030, slab(y, W_/2-.07, W_/2-.030), r=.004), ((-.04, .04), (W_/2-.08, W_/2-.02), (-.04, .04)), .003, False)
W.add('nuts', 'gun', lambda x, y, z: I(np.hypot(((np.arctan2(z, x)) % (2*np.pi/5)-np.pi/5)*.050, np.hypot(x, z)-.050)-.007, slab(y, W_/2-.07, W_/2-.034)), ((-.07, .07), (W_/2-.08, W_/2-.02), (-.07, .07)), .003, False)
W.add('disc', 'steel', lambda x, y, z: I(slab(np.hypot(x, z), .06, .150), slab(y, .0, .024)), ((-.16, .16), (-.01, .03), (-.16, .16)), .005, False)
W.add('dish', 'black', lambda x, y, z: I(np.hypot(x, z)-.205, slab(y, -.03, -.015)), ((-.21, .21), (-.04, -.005), (-.21, .21)), .006, False)
W.add('caliper', 'dark', lambda x, y, z: I(slab(np.hypot(x, z), .095, .175), slab(y, -.025, .050), abs(np.arctan2(z, x)-.5)-.42, r=.012), ((0, .19), (-.035, .06), (-.02, .19)), .005, False)
wheels(M, W, ((0, 'f', TF, R), (-WB, 'r', TB_, R)))
if '--noao' not in sys.argv: M.ao()
M.save('models/mini24')
