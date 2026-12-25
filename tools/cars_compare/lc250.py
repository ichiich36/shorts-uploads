"""Toyota Land Cruiser 250 (2024, Version mit Rundscheinwerfern): 4923 x 1980 x 1935 mm, Radstand 2850 mm (Quelle: Toyota / cars.com)."""
import sys, bpy
from teile import *
FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
M = Model(); WB = 2.850; R = .419; TR = .835
def half(name, mat, f, bb, h=.007, tris=None, nfun=None): M.add(name, mat, f, bb, h, 'half', tris=tris, nfun=nfun)
clip = np.clip
def mix(a, b, t): return a+(b-a)*clip(t, 0, 1)

# ---------- Grundkoerper: Seiten-, Drauf- und Frontprofil ----------
LOW = [(.80, .52, .04), (.865, .66, .06), (.885, .84, .05), (.874, 1.085, .03), (.845, 1.178, .06), (.30, 1.215, .8), (-.70, 1.245, .3), (-3.985, 1.245, .05), (-4.015, 1.05, .1), (-4.02, .56, .05)]
PLAN = [(.89, 0, 0), (.88, .50, .5), (.80, .80, .22), (.52, .925, .5), (-.8, .925, 2), (-3.55, .925, 1.2), (-3.93, .86, .22), (-4.02, .60, .25), (-4.03, 0, 0), (-4.03, -.6, 0), (.89, -.6, 0)]
FRT = [(-.6, .42, 0), (.86, .42, .03), (.905, .56, .1), (.93, .82, .3), (.925, 1.02, .05), (.905, 1.13, .06), (.86, 1.25, .05), (-.6, 1.29, 0)]
ARCH = lambda cx, e=0.: rpoly([(cx-.60-e, .30), (cx-.575-e, .62, .06), (cx-.42-e, .915+e, .13), (cx+.42+e, .915+e, .13), (cx+.575+e, .62, .06), (cx+.60+e, .30)])
A0, A1, B0, B1 = ARCH(0), ARCH(0, .075), ARCH(-WB), ARCH(-WB, .075)
def base(x, y, z): return I(poly(x, z, LOW, .02), poly(x, abs(y), PLAN), poly(abs(y), z, FRT), r=.022)
def flares(x, y, z):
    def fl(cx, top):   # kantige, oben flache Kotfluegel
        return I(poly(x, z, [(cx-.80, .50), (cx-.70, .80, .1), (cx-.53, top, .10), (cx+.53, top, .10), (cx+.68, .84, .1), (cx+.72, .50)]), abs(y)-(.968-.03*clip((x-cx-.35)/.4, 0, 1)-.10*clip((z-top+.05)/.05, 0, 1)*0), .5-abs(y), r=.03)
    return U(fl(0, 1.035), fl(-WB, 1.045))
def solid(x, y, z):
    d = U(base(x, y, z), np.maximum(flares(x, y, z), poly(x, abs(y), PLAN)-.05), r=.035)
    # flache Mulde in der Motorhaube zwischen den Kotfluegelkanten
    dish = z-(1.0+.0*x); d = S(d, I(rect(x, y, .10, 0, .74, .56, .10), mix(1.150, 1.215, (.70-x)/1.3)-z), r=.02)
    # leicht eingezogene Tuerflaeche
    d = np.maximum(d, -I(slab(x, -2.16, -.70), .905+.35*abs(z-.80)-y, slab(z, .58, 1.02), r=.03))
    return d
def cutarch(d, x, y, z): return S(d, I(np.minimum(poly(x, z, A0), poly(x, z, B0)), .52-y))
FACE = lambda y, z, g=0.: rect(y, z, 0, .985, .845+g, .098+g, .035)       # schwarzes Gesichtsband
def body(x, y, z):
    d = cutarch(solid(x, y, z), x, y, z)
    d = S(d, I(FACE(y, z), .74-x)); d = S(d, I(rect(x, y, -1.9, 0, 1.75, .80), slab(z, .62, 1.6), -I(-.82-x, 1.165-z)))   # vorn bleibt der Windlauf unter der Frontscheibe stehen
    d = S(d, I(slab(x, -.55, .66), y-.60, slab(z, .3, 1.10)))             # Motorraum
    return np.maximum(d, .50-z+.0)
half('body', 'paint', body, ((-4.06, .91), (0, 1.0), (.48, 1.30)))
S_b = surface_y(lambda x, y, z: solid(x, y, z))
def clad(x, y, z):
    s = solid(x, y, z); a, b = poly(x, z, A0), poly(x, z, B0)
    ring = np.maximum(np.minimum(np.maximum(a-.062, -a), np.maximum(b-.062, -b)), np.maximum(abs(s-.004)-.012, .55-y)); ring = np.maximum(ring, .47-z)
    sill = I(slab(x, -WB+.60, -.60), slab(z, .43, .575), slab(y, .72, .945), r=.02)
    return U(ring, sill, r=.004)
half('clad', 'clad', clad, ((-WB-.72, .74), (.5, 1.02), (.42, 1.02)), .006, 34000)
half('wells', 'dark', lambda x, y, z: np.minimum(I(abs(poly(x, z, A0)-.007)-.012, slab(y, .50, .93), .5-z), np.minimum(I(abs(poly(x, z, B0)-.007)-.012, slab(y, .50, .93), .5-z), I(np.minimum(poly(x, z, A0), poly(x, z, B0)), slab(y, .5, .525), .5-z))), ((-WB-.64, .64), (.48, .95), (.48, .94)), .008)
# ---------- Gesicht ----------
def facef(x, y, z): return base(x, y, z)
half('face', 'gloss', lambda x, y, z: I(FACE(y, z, -.002), abs(base(x, y, z)+.030)-.012, .5-x), ((.60, .90), (0, .87), (.87, 1.1)), .005, 24000)
half('grillbars', 'black', lambda x, y, z: I(rect(y, z, 0, .985, .53, .083), abs(base(x, y, z)+.016)-.007, U(abs((z-.985+.5) % .030-.015)-.0048, abs((y+.5) % .052-.026)-.0048), .5-x), ((.7, .9), (0, .55), (.89, 1.08)), .003, 26000)
half('grillframe', 'silver', lambda x, y, z: I(np.maximum(rect(y, z, 0, .985, .565, .098, .03), -rect(y, z, 0, .985, .535, .076, .02)), abs(base(x, y, z)+.010)-.012, .5-x, r=.003), ((.7, .9), (0, .58), (.88, 1.09)), .004, 14000)
M.add('letters', 'white', lambda x, y, z: I(text(y, z, 'TOYOTA', .078, FONT, 0, .985, 1.55), abs(base(x, y, z)+.001)-.010, .5-x), ((.80, .90), (-.40, .40), (.93, 1.04)), .0025, False, tris=9000)
LY = .690
def facex(y): return np.interp(y, [0, .5, .6, .66, .72, .78, .84], [.882, .872, .857, .843, .823, .797, .75])
def disc(x, y, z, r0, r1, a, b, n=.30):   # Ring/Scheibe leicht nach aussen gedreht
    u = (y-LY)*np.cos(n)+(x-facex(LY))*np.sin(n)*-1; w = (x-facex(LY))*np.cos(n)+(y-LY)*np.sin(n); r = np.hypot(u, z-.985)
    return I(slab(r, r0, r1), slab(w, a, b), r=.004)
bb = ((.72, .90), (.56, .82), (.87, 1.1))
half('lampring', 'led', lambda x, y, z: disc(x, y, z, .074, .087, -.03, .004), bb, .003, 9000)
half('lampbowl', 'chrome', lambda x, y, z: U(disc(x, y, z, .0, .074, -.035, -.022), disc(x, y, z, .030, .036, -.03, -.004)), bb, .003, 9000)
half('lampbar', 'led', lambda x, y, z: np.maximum(disc(x, y, z, 0, .028, -.03, -.008), -9), bb, .003, 4000)
half('lampglass', 'glass', lambda x, y, z: disc(x, y, z, 0, .088, -.004, .008), bb, .003, 5000)
# Stossfaenger: breite silberne Klammer, schwarzer Lufteinlass, Nebelleuchten, Unterfahrschutz
half('intake', 'black', lambda x, y, z: I(rect(y, z, 0, .675, .60, .085, .03), abs(base(x, y, z)+.0)-.012, .5-x), ((.6, .92), (0, .64), (.57, .78)), .005)
half('intakebars', 'gun', lambda x, y, z: I(rect(y, z, 0, .675, .57, .07, .02), abs(base(x, y, z)-.012)-.006, abs((z-.675+.5) % .036-.018)-.004, .5-x), ((.7, .92), (0, .6), (.59, .76)), .003, 14000)
half('lowerface', 'clad', lambda x, y, z: I(rect(y, z, 0, .56, 1.0, .20), abs(base(x, y, z)-.004)-.010, .52-x, -rect(y, z, 0, .675, .60, .085, .03)), ((.5, .92), (0, .96), (.44, .78)), .006)
half('fogpod', 'black', lambda x, y, z: I(rect(y, z, .735, .675, .075, .055, .02), abs(base(x, y, z)-.010)-.010, .4-x), ((.55, .92), (.64, .83), (.60, .75)), .004)
half('fog', 'amber', lambda x, y, z: I(np.hypot(y-.735, z-.675)-.036, abs(base(x, y, z)-.018)-.010, .4-x), ((.55, .92), (.68, .79), (.62, .73)), .003)
half('skid', 'silver', lambda x, y, z: S(I(rect(y, z, 0, .47, .40-.0, .085, .03), slab(x-(z-.5)*.35, .74, .85), r=.012), I(rect((y+.05) % .10-.05, z, 0, .47, .014, .045, .012), abs(y)-.30, .8-x)), ((.62, .90), (0, .42), (.37, .57)), .005)
half('towhook', 'red', lambda x, y, z: np.hypot(np.hypot((x-.86)*.9, z-.515)-.036, y-.50)-.011, ((.8, .92), (.48, .52), (.46, .57)), .003)
# ---------- Dachaufbau ----------
GH = [(-.60, 1.15), (-.66, 1.235, .02), (-1.265, 1.795, .10), (-1.50, 1.862, .5), (-2.4, 1.888, 3), (-3.50, 1.872, .8), (-3.80, 1.835, .08), (-3.975, 1.26, .05), (-3.99, 1.15)]
GP = [(-.55, 0, 0), (-.62, .55, .4), (-.86, .845, .22), (-1.5, .885, 1.5), (-3.3, .885, 1), (-3.86, .83, .16), (-4.00, .52, .3), (-4.02, 0, 0), (-4.02, -.5, 0), (-.55, -.5, 0)]
def tumble(z): return .145*clip((z-1.20)/.66, 0, 1.2)**1.15
def gh(x, y, z): return I(poly(x, z, GH, .02), poly(x, (abs(y)+tumble(z)).astype(F), GP), r=.05)
def dlo(x, z, g=0.):
    return [poly(x, z, p)-g for p in ([(-.985, 1.285, .02), (-1.86, 1.285, .03), (-1.86, 1.765, .04), (-1.415, 1.765, .08)], [(-1.94, 1.285, .03), (-2.80, 1.285, .06), (-2.80, 1.765, .04), (-1.94, 1.765, .04)], [(-2.90, 1.285, .04), (-3.60, 1.33, .06), (-3.55, 1.765, .06), (-2.90, 1.765, .04)])]
def wins(x, y, z, g=0.):
    a, b, c = dlo(x, z, g); side = I(np.minimum(np.minimum(a, b), c), .5-y)
    ws = I(rect(y, z, 0, 1.50, .74-.17*clip((z-1.26)/.55, 0, 1)+g, .262+g, .06), slab(x, -1.36, -.55), -(x+.60+(z-1.2)*1.06+.12))
    rear = I(rect(y, z, 0, 1.54, .62+g, .20+g, .05), x+3.72)
    return U(side, ws, rear)
def cabin(x, y, z): d = gh(x, y, z); return np.maximum(S(np.maximum(d, -(d+.05)), wins(x, y, z)), 1.20-z)
half('cabin', 'paint', lambda x, y, z: np.maximum(cabin(x, y, z), z-1.80), ((-4.03, -.55), (0, .92), (1.19, 1.82)))
half('roofskin', 'roof', lambda x, y, z: np.maximum(cabin(x, y, z), 1.80-z), ((-4.03, -1.0), (0, .92), (1.79, 1.92)))
def band(x, y, z):     # schwarze Saeulen und Fensterrahmen
    s = gh(x, y, z); b = poly(x, z, [(-.93, 1.262, .02), (-3.63, 1.262, .05), (-3.58, 1.79, .06), (-1.41, 1.79, .10)]); a = np.minimum(np.minimum(*dlo(x, z)[:2]), dlo(x, z)[2])
    return np.maximum(np.maximum(np.maximum(b, -a), abs(s+.004)-.010), .5-y)
half('band', 'gloss', band, ((-3.68, -.88), (.55, .92), (1.24, 1.81)), .005, 40000)
def ggask(x, y, z): s = gh(x, y, z); q = wins(x, y, z); return np.maximum(np.maximum(abs(s+.004)-.008, q-.014), np.maximum(-q-.004, np.minimum(x+3.6, -.9-x)*0+np.minimum(.0+1.0*(x+3.70), -(x+1.0))*0-1))
half('gasket', 'black', lambda x, y, z: np.maximum(ggask(x, y, z), np.minimum(y-.80, 9)), ((-4.03, -.55), (0, .80), (1.22, 1.80)), .006, 30000)
half('glass', 'glass', lambda x, y, z: np.maximum(np.maximum(gh(x, y, z)+.010, -(gh(x, y, z)+.040)), wins(x, y, z)-.004), ((-4.03, -.6), (0, .92), (1.23, 1.80)), .006, 24000, nfun=gh)
S_g = surface_y(lambda x, y, z: gh(x, y, z)); W_ = .0036
half('rails', 'black', lambda x, y, z: U(tube(x, y, z, [(-1.62, .655, 1.880), (-1.78, .66, 1.915), (-3.42, .66, 1.915), (-3.58, .655, 1.89)], .016), *[box(x, y, z, (c, .658, 1.880), (.05, .014, .032), .01) for c in (-1.72, -2.6, -3.48)]), ((-3.62, -1.58), (.62, .70), (1.85, 1.95)), .006)
# Fugen, Griffe, Spiegel
seam(M, 'd1', S_b, [(-.70, 1.225), (-.70, .72), (-.74, .60)], W_); seam(M, 'd2', S_b, [(-1.895, 1.235), (-1.895, .60)], W_)
seam(M, 'd3', S_b, [(-2.855, 1.235), (-2.855, 1.075), (-2.80, 1.02)], W_); seam(M, 'd4', S_b, [(-.74, .60), (-2.20, .60)], W_)
seam(M, 'd5', S_b, [(-3.02, 1.10), (-3.96, 1.10)], .0001) if False else None
hp = np.array([(x, .80-0*x, 0) for x in np.linspace(-.72, .76, 30)]); hz = lambda x: np.interp(x, [-.72, -.3, .3, .7, .8], [1.232, 1.222, 1.203, 1.178, 1.16])
ribbon(M, 'hoodseam', [(x, .80 if x < .55 else .80-.35*(x-.55), hz(x)+.006) for x in np.linspace(-.66, .78, 40)], .0036, 'seam')
half('hoodfront', 'seam', lambda x, y, z: I(abs(z-1.098)-.004, abs(base(x, y, z))-.003, .5-x), ((.6, .92), (0, .86), (1.08, 1.12)), .003, 6000)
for i, c in enumerate((-1.72, -2.68)):
    half(f'handle{i}', 'paint', lambda x, y, z, c=c: U(box(x, y, z, (c, .952, 1.10), (.105, .010, .016), .010), box(x, y, z, (c-.09, .93, 1.10), (.02, .025, .012), .008), box(x, y, z, (c+.09, .93, 1.10), (.02, .025, .012), .008)), ((c-.13, c+.13), (.89, .98), (1.07, 1.13)), .004)
half('mirror', 'gloss', lambda x, y, z: U(I(rect(y, z, 1.035, 1.335, .105, .085, .035), slab(x, -1.10, -.98), r=.03), box(x, y, z, (-1.04, .90, 1.275), (.035, .06, .02), .012)), ((-1.12, -.95), (.83, 1.16), (1.23, 1.44)), .005)
half('mirrorcap', 'roof', lambda x, y, z: I(rect(y, z, 1.035, 1.342, .106, .080, .035), slab(x, -1.05, -.972), 1.30-z, r=.028), ((-1.07, -.95), (.9, 1.16), (1.28, 1.44)), .005)
half('wiper', 'black', lambda x, y, z: U(tube(x, y, z, [(-.70, .55, 1.262), (-.735, .05, 1.285)], .008)), ((-.78, -.66), (0, .6), (1.24, 1.31)), .005)
# ---------- Heck ----------
half('tail', 'red', lambda x, y, z: I(slab(z, .96, 1.20), np.maximum(-(x+3.80), .70-y), abs(solid(x, y, z)-.004)-.008, r=.003), ((-4.05, -3.75), (.68, .96), (.93, 1.23)), .004, 12000)
half('rearbumper', 'clad', lambda x, y, z: I(slab(z, .46, .70), x+3.55, abs(base(x, y, z)-.018)-.02, r=.01), ((-4.07, -3.5), (0, .98), (.44, .72)), .007)
half('rearpanel', 'gloss', lambda x, y, z: I(rect(y, z, 0, 1.075, .52, .042, .01), abs(base(x, y, z)-.004)-.008, x+3.8), ((-4.05, -3.9), (0, .55), (1.0, 1.14)), .004)
M.add('rearletters', 'white', lambda x, y, z: I(text(-y, z, 'LAND CRUISER', .042, FONT, 0, 1.075, 1.35), abs(base(x, y, z)-.013)-.004, x+3.8), ((-4.06, -3.98), (-.48, .48), (1.03, 1.12)), .0025, False, tris=9000)
half('tailgate', 'seam', lambda x, y, z: I(abs(rect(y, z, 0, 1.10, .70, .38, .05))-.004, abs(base(x, y, z))-.003, x+3.8, z-1.22), ((-4.05, -3.8), (0, .75), (.70, 1.24)), .003, 9000)
half('plate', 'white', lambda x, y, z: I(rect(y, z, 0, .87, .155, .078, .01), slab(x, -4.032, -4.01)), ((-4.05, -4), (0, .17), (.78, .96)), .004)
# ---------- Innenraum ----------
def seat(cx): return lambda x, y, z: U(box(x, y, z, (cx, .40, .90), (.26, .25, .09), .06), box(x, y, z, (cx-.30-.22*(z-1.2), .40, 1.18), (.07, .24, .29), .06), box(x, y, z, (cx-.37, .40, 1.53), (.045, .13, .08), .04))
half('seat1', 'interior', seat(-1.75), ((-2.25, -1.45), (.12, .7), (.78, 1.64)), .009); half('seat2', 'interior', seat(-2.65), ((-3.15, -2.35), (.12, .7), (.78, 1.64)), .009)
half('dash', 'black', lambda x, y, z: box(x, y, z, (-1.05, 0, 1.17), (.20, .82, .10), .05), ((-1.3, -.82), (0, .85), (1.05, 1.29)), .01)
half('floor', 'dark', lambda x, y, z: box(x, y, z, (-2.2, 0, .60), (1.75, .78, .05)), ((-4, -.4), (0, .8), (.54, .67)), .016)
M.add('steer', 'black', lambda x, y, z: U(np.hypot(np.sqrt(((x+1.36)*.35+(z-1.24)*.937)**2+(y-.40)**2)-.175, (x+1.36)*.937-(z-1.24)*.35)-.015, capsule(x, y, z, (-1.36, .40, 1.24), (-1.1, .4, 1.17), .04)), ((-1.5, -1.05), (.2, .6), (1.05, 1.44)), .006, False)
# ---------- Fahrwerk ----------
half('frame', 'dark', lambda x, y, z: U(I(slab(x, -3.9, .70), rect(y, z, .43, .455, .045, .075, .01)), *[I(rect(x, z, c, .455, .05, .045), y-.43) for c in (.55, -.75, -1.7, -3.7)]), ((-3.95, .76), (0, .5), (.36, .55)), .009)
half('axle_r', 'cast', lambda x, y, z: U(I(np.hypot(x+WB, z-R)-.05, y-.70), np.hypot(np.hypot(x+WB, y*.9), z-R)-.15, r=.03), ((-WB-.2, -WB+.2), (0, .72), (.24, .6)), .008)
half('axle_f', 'cast', lambda x, y, z: U(box(x, y, z, (0, 0, R), (.13, .13, .11), .05), capsule(x, y, z, (0, .1, R), (0, .70, R), .022)), ((-.18, .18), (0, .72), (.28, .56)), .007)
half('arm', 'steel', lambda x, y, z: U(*[capsule(x, y, z, a, b, .024) for a, b in (((.17, .42, .36), (0, .72, .30)), ((-.19, .42, .36), (0, .72, .30)), ((.12, .50, .66), (0, .70, .62)), ((-.14, .50, .66), (0, .70, .62)))]), ((-.23, .21), (.38, .76), (.26, .7)), .006)
half('hub', 'cast', lambda x, y, z: capsule(x, y, z, (0, .72, .28), (0, .71, .64), .035), ((-.05, .05), (.66, .77), (.23, .69)), .006)
half('arm_r', 'steel', lambda x, y, z: U(capsule(x, y, z, (-WB+.0, .55, .34), (-WB+.75, .42, .42), .025), capsule(x, y, z, (-WB, .35, .52), (-WB+.55, .35, .52), .02)), ((-WB-.05, -WB+.8), (.3, .6), (.3, .56)), .006)
coil(M, 'coil_f', (0, .56, 0), .062, .40, .80, 6, .0085); coil(M, 'coil_r', (-WB+.02, .50, 0), .070, .46, .80, 5, .0090)
half('damper', 'steel', lambda x, y, z: U(capsule(x, y, z, (0, .56, .34), (0, .56, .86), .026), capsule(x, y, z, (-WB-.12, .52, .36), (-WB-.18, .46, .82), .026)), ((-WB-.25, .05), (.4, .6), (.3, .9)), .009)
M.add('_sway', 'glow', lambda x, y, z: tube(x, y, z, [(.05, .60, .36), (.70, .56, .44), (.79, .46, .46), (.79, -.46, .46), (.70, -.56, .44), (.05, -.60, .36)], .024), ((0, .84), (-.64, .64), (.32, .50)), .006, False)
half('shaft', 'steel', lambda x, y, z: capsule(x, y, z, (-1.45, 0, .48), (-WB+.15, 0, .44), .035), ((-WB+.1, -1.4), (0, .05), (.38, .54)), .006)
# 2,4-l-Vierzylinder-Turbo + E-Motor zwischen Motor und 8-Gang-Automatik
ex = lambda k: .30-k*.115
half('_engine', 'engine', lambda x, y, z: U(box(x, y, z, (.13, 0, .74), (.25, .15, .17), .025), box(x, y, z, (.13, 0, .52), (.22, .13, .07), .03)), ((-.14, .4), (0, .18), (.43, .93)))
half('_enginecover', 'black', lambda x, y, z: box(x, y, z, (.13, 0, .97), (.24, .14, .055), .03), ((-.13, .39), (0, .16), (.9, 1.04)))
for k in range(4): M.add(f'_cyl{k}', 'glow', lambda x, y, z, k=k: I(np.hypot(x-ex(k), y)-.0425, slab(z, .70, .90), r=.01), ((ex(k)-.055, ex(k)+.055), (-.055, .055), (.68, .92)), .005, False)
M.add('_emotor', 'emotor', lambda x, y, z: U(S(I(np.hypot(y, z-.66)-.185, slab(x, -.27, -.135), r=.01), I(np.hypot(y, z-.66)-.06, slab(x, -.4, 0))), I(np.maximum(np.hypot(y, z-.66)-.200, -(np.hypot(y, z-.66)-.17)), slab(x, -.26, -.145), np.sin(np.arctan2(y, z-.66)*28)*.02)), ((-.29, -.12), (-.21, .21), (.45, .87)), .005, False)
half('_gearbox', 'cast', lambda x, y, z: U(I(np.hypot(y, z-.64)-(.185+.16*clip(x+.30, -.6, 0)), slab(x, -.95, -.29), r=.01), box(x, y, z, (-1.18, 0, .56), (.24, .15, .13), .05)), ((-1.45, -.27), (0, .22), (.4, .86)))
def turbo(x, y, z): r = np.hypot(x-.18, z-.76); return U(np.hypot(r-.055, y+.27)-.040, np.hypot(r-.050, y+.36)-.034, I(r-.035, slab(y, -.38, -.25)), capsule(x, y, z, (.23, -.36, .76), (.45, -.36, .60), .025))
M.add('_turbo', 'turbo', turbo, ((.05, .5), (-.42, -.2), (.55, .88)), .005, False)
M.add('_manifold', 'cast', lambda x, y, z: U(*[capsule(x, y, z, (ex(k), -.14, .84), (.18, -.25, .78), .022) for k in range(4)]), ((-.1, .36), (-.29, -.12), (.72, .88)), .006, False)
# ---------- Raeder: 18 Zoll, sechs Doppelspeichen, 33-Zoll-Reifen ----------
W = Model(); tyre(W, R, .265, .235, 44)
def rim(x, y, z):
    r = np.hypot(x, z); a = np.arctan2(z, x); p = np.pi/3; u = ((a+p/2) % p-p/2)
    face = .098-.030*clip((.22-r)/.16, 0, 1)
    sp = I(abs(u)*r-(.036+.012*clip((r-.12)/.1, 0, 1)), abs(y-face+.012)-.014, r-.232, r=.005)
    sp = S(sp, I(abs(u)*r-.010, slab(r, .11, .205), face-.012-y))
    return U(sp, I(r-.075, abs(y-face+.02)-.028, r=.01), I(abs(r-.231)-.008, abs(y)-.122), np.hypot(r-.237, abs(y)-.120)-.008, r=.006)
W.add('rim', 'gun', rim, ((-.255, .255), (-.14, .14), (-.255, .255)), .004, False, tris=16000)
W.add('cap', 'silver', lambda x, y, z: I(np.hypot(x, z)-.038, slab(y, .06, .10), r=.006), ((-.05, .05), (.05, .11), (-.05, .05)), .003, False)
W.add('nuts', 'chrome', lambda x, y, z: I(np.hypot(((np.arctan2(z, x)) % (np.pi/3)-np.pi/6)*.055, np.hypot(x, z)-.055)-.009, slab(y, .05, .085)), ((-.08, .08), (.04, .1), (-.08, .08)), .003, False)
W.add('disc', 'steel', lambda x, y, z: I(np.hypot(x, z)-.170, slab(y, -.01, .015)), ((-.18, .18), (-.02, .03), (-.18, .18)), .005, False)
W.add('caliper', 'dark', lambda x, y, z: I(slab(np.hypot(x, z), .10, .19), slab(y, -.05, .05), abs(np.arctan2(z, x)-.6)-.45, r=.01), ((0, .2), (-.06, .06), (0, .2)), .005, False)
for cx, tag in ((0, 'f'), (-WB, 'r')):
    for p in W.parts:
        for sgn, t in ((1, 'l'), (-1, 'r')):
            v, n, f = p['v'].copy(), p['n'].copy(), p['f']
            if sgn < 0: v[:, 1] *= -1; n[:, 1] *= -1; f = f[:, ::-1]
            pre = 'hub_' if p['name'] == 'caliper' else 'wheel_'
            M.parts.append(dict(name=f'{pre}{tag}{t}_{p["name"]}', mat=p['mat'], v=(v+np.array([cx, sgn*TR, R])).astype(F), n=n, f=f))
if '--noao' not in sys.argv: M.ao()
M.save('models/lc250')
