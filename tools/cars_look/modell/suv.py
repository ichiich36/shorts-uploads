"""Mittelklasse-SUV ohne Marke, Beispielauto von „How Cars Work“ (Ali, 22.12.2026). Eigener Entwurf, keinem Serienmodell nachgebaut.
Bauweise wie im Autovergleich (sdf.py, Kopie aus tools/cars_compare): Seiten-, Drauf- und Frontprofil, dazu Lampen, Fugen, Innenraum, Fahrwerk, Motor.
4,55 x 1,87 x 1,68 m, Radstand 2,70 m. x nach vorne (Vorderachse x=0), y nach links, z nach oben. Raeder kommen aus wheel.js.
    /opt/b/bin/python suv.py [--noao]      # schreibt suv.bin + suv.json, rund 1 min"""
import os, sys, bpy
HERE = os.path.dirname(os.path.abspath(__file__))
from teile import *
M = Model(); WB, R = 2.700, .360
clip = np.clip
def half(name, mat, f, bb, h=.007, tris=None, nfun=None): M.add(name, mat, f, bb, h, 'half', tris=tris, nfun=nfun)
def mix(a, b, t): return a+(b-a)*clip(t, 0, 1)
smin = lambda a, b, k=.03: U(a, b, r=k)

# ---------- Grundkoerper ----------
LOW = [(.74, .30, .05), (.875, .42, .10), (.915, .66, .30), (.885, .87, .14), (.79, .965, .16), (.20, 1.048, 1.2), (-.62, 1.108, .5), (-2.2, 1.135, 4), (-3.44, 1.165, .10), (-3.575, 1.06, .16), (-3.625, .72, .30), (-3.56, .42, .12), (-3.46, .30, .05)]
PLAN = [(.918, 0, 0), (.905, .40, .9), (.80, .76, .34), (.46, .915, .7), (-.75, .926, 3), (-2.75, .926, 1.6), (-3.36, .875, .38), (-3.59, .60, .45), (-3.628, 0, 0), (-3.63, -.6, 0), (.918, -.6, 0)]
FRT = [(-.6, .29, 0), (.84, .29, .06), (.905, .44, .14), (.928, .70, .5), (.918, .90, .20), (.888, 1.03, .12), (.80, 1.135, .10), (-.6, 1.20, 0)]
def base(x, y, z): return I(poly(x, z, LOW, .02), poly(x, abs(y), PLAN), poly(abs(y), z, FRT), r=.05)
ax = lambda x, z: np.minimum(np.hypot(x, z-R), np.hypot(x+WB, z-R))
def flares(x, y, z):       # ausgestellte Radhaeuser
    def f(cx): r = np.hypot(x-cx, z-R); return I(r-.53, abs(y)-(.944-.55*clip(r-.415, 0, .2)**1.3), .60-abs(y), .30-z, r=.03)
    return U(f(0), f(-WB))
def solid(x, y, z):
    d = U(base(x, y, z), I(flares(x, y, z), poly(x, abs(y), PLAN)-.045), r=.05)
    d = np.maximum(d, -I(slab(x, -2.02, -.62), .902+.42*abs(z-.66-.02*x)-y, slab(z, .46, .90), r=.05))      # Tuermulde mit Lichtkante
    return d
A = lambda x, z: ax(x, z)-.408
FACE_D = .74
GR = [(0, .565), (.36, .565, .05), (.50, .70, .05), (.44, .800, .04), (0, .815), (-.2, .815), (-.2, .565)]          # Kuehlergrill
LI = [(0, .375), (.52, .375, .04), (.60, .47, .04), (.55, .515, .03), (0, .515), (-.2, .515), (-.2, .375)]         # unterer Einlass
LAMP = [(.46, .838, .012), (.60, .815, .02), (.90, .850, .02), (.94, .905, .03), (.70, .893, .03), (.47, .866, .01)] # schmales Tagfahrlicht
HL = [(.565, .665, .03), (.755, .665, .04), (.80, .755, .04), (.60, .775, .04)]                                       # Scheinwerfer darunter
yz = lambda P, y, z, g=0.: poly(abs(y), z, P)-g
def body(x, y, z):
    d = S(solid(x, y, z), I(A(x, z), .50-y))
    d = S(d, I(np.minimum(np.minimum(yz(GR, y, z), yz(LI, y, z)), yz(HL, y, z)), .60-x, -(base(x, y, z)+.055)))
    d = S(d, I(yz(LAMP, y, z), .35-x, -(base(x, y, z)+.03)))
    d = S(d, I(rect(x, y, -1.95, 0, 1.42, .74), slab(z, .52, 1.5))); d = S(d, I(slab(x, -.42, .62), y-.56, slab(z, .2, .93)))
    return np.maximum(d, .40-z)
half('body', 'paint', body, ((-3.66, .94), (0, .98), (.38, 1.20)), tris=90000)
S_b = surface_y(lambda x, y, z: solid(x, y, z))
def clad(x, y, z):          # dunkle Kunststoffkante: Radlauf, Schweller, Schuerzen
    s = solid(x, y, z); a = A(x, z)
    ring = I(slab(a, .0, .056), abs(s-.004)-.011, .55-y, .30-z, r=.004)
    low = I(z-(.425+.02*clip((abs(x+1.35)-1.9)/.3, 0, 1)), abs(s-.002)-.012, -A(x, z), .29-z, r=.004)
    return np.minimum(ring, low)
half('clad', 'clad', clad, ((-3.68, .95), (0, 1.0), (.27, .84)), .006, 60000)
half('wells', 'dark', lambda x, y, z: np.minimum(I(abs(A(x, z)-.006)-.011, slab(y, .46, .92), .33-z), I(A(x, z), slab(y, .46, .485), .33-z)), ((-WB-.44, .44), (.44, .94), (.32, .80)), .008)
half('belly', 'dark', lambda x, y, z: I(box(x, y, z, (-1.36, 0, .34), (2.02, .80, .035), .02), -A(x, z)), ((-3.42, .7), (0, .82), (.29, .39)), .012)
# ---------- Gesicht ----------
shell = lambda x, y, z, a, t: abs(base(x, y, z)-a)-t
half('grille', 'black', lambda x, y, z: I(yz(GR, y, z, .004), shell(x, y, z, -.050, .006), .5-x), ((.6, .93), (0, .52), (.54, .83)), .006, 9000)
def mesh_(y, z, p, w): a, b = (y+z*1.0+5) % p-p/2, (y-z*1.0+5) % p-p/2; return np.minimum(abs(a), abs(b))*.707-w
half('grillmesh', 'gloss', lambda x, y, z: I(yz(GR, y, z, -.004), shell(x, y, z, -.026, .010), mesh_(y, z, .062, .0036), .5-x), ((.6, .93), (0, .51), (.55, .82)), .0032, 46000)
half('grillrim', 'gun', lambda x, y, z: I(yz(GR, y, z, .010), -yz(GR, y, z, -.006), shell(x, y, z, -.006, .014), .5-x, r=.004), ((.6, .94), (0, .53), (.54, .84)), .004, 14000, nfun=base)
half('intake', 'black', lambda x, y, z: U(I(yz(LI, y, z, .004), shell(x, y, z, -.045, .006), .5-x), I(abs(yz(LI, y, z))-.007, shell(x, y, z, -.004, .010), .5-x)), ((.5, .93), (0, .63), (.35, .54)), .006, 9000)
half('intakebars', 'gun', lambda x, y, z: I(yz(LI, y, z, -.006), shell(x, y, z, -.022, .008), abs((z+5) % .045-.0225)-.005, .5-x), ((.5, .93), (0, .62), (.36, .53)), .004, 16000)
half('skid', 'silver', lambda x, y, z: I(rect(y, z, 0, .345, .42, .030, .015), shell(x, y, z, .008, .012), .5-x, r=.006), ((.5, .95), (0, .46), (.30, .39)), .005, 9000)
half('drlbed', 'gloss', lambda x, y, z: I(yz(LAMP, y, z, .006), shell(x, y, z, -.024, .007), .30-x), ((.3, .94), (.42, .96), (.79, .93)), .004, 12000, nfun=base)
half('drlrim', 'gloss', lambda x, y, z: I(abs(yz(LAMP, y, z))-.006, shell(x, y, z, -.004, .010), .30-x, r=.002), ((.28, .95), (.42, .97), (.78, .94)), .0035, 24000, nfun=base)
half('drl', 'led', lambda x, y, z: I(yz(LAMP, y, z, -.010), shell(x, y, z, -.010, .008), .32-x), ((.3, .94), (.42, .96), (.79, .93)), .003, 12000, nfun=base)
half('lamprim', 'gloss', lambda x, y, z: I(abs(yz(HL, y, z))-.007, shell(x, y, z, -.004, .010), .5-x, r=.002), ((.48, .95), (.53, .83), (.63, .81)), .0035, 16000, nfun=base)
half('lampbed', 'gloss', lambda x, y, z: I(yz(HL, y, z, .004), shell(x, y, z, -.050, .006), .5-x), ((.5, .94), (.54, .82), (.64, .80)), .004, 9000, nfun=base)
def lens(x, y, z, r0, r1, a, t): c = [(.635, .722), (.722, .714)]; r = np.minimum(*[np.hypot(y-p, z-q) for p, q in c]); return I(slab(r, r0, r1), shell(x, y, z, a, t), .5-x)
half('lampring', 'chrome', lambda x, y, z: lens(x, y, z, .031, .037, -.026, .016), ((.5, .94), (.58, .79), (.66, .78)), .003, 9000)
half('lampled', 'led', lambda x, y, z: lens(x, y, z, .0, .030, -.030, .008), ((.5, .94), (.58, .79), (.66, .78)), .003, 7000)
half('lampglass', 'glass', lambda x, y, z: I(yz(HL, y, z, .002), shell(x, y, z, -.004, .004), .5-x), ((.5, .94), (.54, .82), (.64, .80)), .004, 8000, nfun=base)
half('hoodfront', 'seam', lambda x, y, z: I(abs(z-(.935-.05*clip((y-.4)/.4, 0, 1)))-.0035, abs(base(x, y, z))-.003, .5-x, y-.80), ((.5, .94), (0, .84), (.86, .96)), .003, 7000)
half('plate', 'plate', lambda x, y, z: box(x, y, z, (.905, 0, .54), (.008, .155, .040), .006), ((.88, .93), (0, .17), (.49, .59)), .004)
# ---------- Dachaufbau ----------
GH = [(-.42, 1.02), (-.50, 1.085, .02), (-1.27, 1.580, .22), (-1.62, 1.655, .9), (-2.15, 1.680, 4), (-3.02, 1.640, 1.5), (-3.36, 1.585, .05), (-3.53, 1.16, .10), (-3.55, 1.02)]
GP = [(-.36, 0, 0), (-.44, .50, .5), (-.70, .80, .26), (-1.35, .865, 1.5), (-2.75, .865, 1.6), (-3.36, .785, .28), (-3.54, .45, .4), (-3.56, 0, 0), (-3.56, -.5, 0), (-.36, -.5, 0)]
def tumble(z): return .205*clip((z-1.10)/.56, 0, 1.2)**1.25
def gh(x, y, z): return I(poly(x, z, GH, .02), poly(x, (abs(y)+tumble(z)).astype(F), GP), r=.07)
W1 = [(-.93, 1.158, .02), (-1.735, 1.172, .025), (-1.735, 1.562, .03), (-1.50, 1.548, .16)]; W2 = [(-1.815, 1.173, .025), (-2.60, 1.190, .05), (-2.52, 1.560, .04), (-1.815, 1.565, .03)]; W3 = [(-2.69, 1.195, .03), (-3.17, 1.285, .06), (-3.05, 1.505, .07), (-2.61, 1.552, .03)]
dlo = lambda x, z, g=0.: np.minimum(np.minimum(poly(x, z, W1), poly(x, z, W2)), poly(x, z, W3))-g
ws = lambda x, y, z, g=0.: I(rect(y, z, 0, 1.335, .705-.14*clip((z-1.12)/.44, 0, 1)+g, .222+g, .07), -(x+.50+(z-1.085)*1.555+.20), slab(x, -1.55, -.4))
rw = lambda x, y, z, g=0.: I(rect(y, z, 0, 1.385, .60-.10*clip((z-1.2)/.35, 0, 1)+g, .150+g, .06), x+3.25)
def wins(x, y, z, g=0.): return U(I(dlo(x, z, g), .5-y), ws(x, y, z, g), rw(x, y, z, g))
def cabin(x, y, z): d = gh(x, y, z); return np.maximum(S(np.maximum(d, -(d+.05)), wins(x, y, z)), 1.06-z)
pano = lambda x, y, z: I(rect(x, y, -2.02, 0, .50, .44, .06), 1.60-z)
half('cabin', 'paint', lambda x, y, z: S(cabin(x, y, z), I(pano(x, y, z), -(gh(x, y, z)+.012))), ((-3.60, -.36), (0, .88), (1.05, 1.70)), tris=60000)
half('pano', 'gloss', lambda x, y, z: I(pano(x, y, z)+.004, abs(gh(x, y, z)+.010)-.007), ((-2.6, -1.4), (0, .47), (1.58, 1.70)), .006, 9000)
BAND = [(-.775, 1.140, .02), (-3.22, 1.180, .03), (-3.26, 1.29, .05), (-3.10, 1.530, .08), (-2.6, 1.584, .4), (-1.43, 1.580, .16)]
half('band', 'gloss', lambda x, y, z: I(poly(x, z, BAND), -dlo(x, z)-.007, abs(gh(x, y, z)-.002)-.010, .5-y), ((-3.30, -.72), (.48, .90), (1.12, 1.61)), .004, 90000, nfun=gh)
half('chromeline', 'silver', lambda x, y, z: I(abs(poly(x, z, BAND)-.004)-.005, abs(gh(x, y, z)-.002)-.006, .5-y, z-1.30), ((-3.30, -.80), (.48, .90), (1.12, 1.31)), .0035, 16000, nfun=gh)
half('gasket', 'black', lambda x, y, z: I(np.minimum(slab(ws(x, y, z), -.010, .014), slab(rw(x, y, z), -.010, .014)), abs(gh(x, y, z)+.001)-.008), ((-3.60, -.4), (0, .76), (1.08, 1.60)), .006, 26000, nfun=gh)
half('glass', 'glass', lambda x, y, z: I(gh(x, y, z)+.010, -(gh(x, y, z)+.036), wins(x, y, z)-.004), ((-3.58, -.4), (0, .88), (1.10, 1.60)), .006, 26000, nfun=gh)
half('spoiler', 'paint', lambda x, y, z: I(poly(x, z, [(-3.05, 1.630, .02), (-3.47, 1.600, .015), (-3.46, 1.572, .01), (-3.10, 1.560, .02)]), abs(y)-.60, r=.012), ((-3.5, -3.0), (0, .62), (1.54, 1.66)), .005, 9000)
half('thirdlight', 'red', lambda x, y, z: box(x, y, z, (-3.468, 0, 1.586), (.006, .16, .008), .003), ((-3.48, -3.45), (0, .18), (1.57, 1.60)), .003, 2000)
half('rails', 'gun', lambda x, y, z: U(tube(x, y, z, [(-1.50, .585, 1.625), (-1.68, .595, 1.690), (-2.85, .580, 1.690), (-3.05, .565, 1.640)], .014), *[box(x, y, z, (c, .588, 1.660), (.045, .012, .030), .01) for c in (-1.70, -2.83)]), ((-3.08, -1.46), (.54, .62), (1.60, 1.72)), .006)
M.add('fin', 'gloss', lambda x, y, z: I(poly(x, z, [(-2.88, 1.63), (-2.86, 1.665, .02), (-3.03, 1.725, .015), (-3.06, 1.62)]), abs(y)-(.022-.12*clip(z-1.66, 0, .1)), r=.006), ((-3.08, -2.84), (-.03, .03), (1.61, 1.74)), .003, False)
# Fugen, Griffe, Spiegel
W_ = .0034
seam(M, 'd1', S_b, [(-.60, 1.085), (-.565, .74), (-.60, .44)], W_); seam(M, 'd2', S_b, [(-1.775, 1.12), (-1.775, .44)], W_)
seam(M, 'd3', S_b, [(-2.66, 1.13), (-2.60, .96), (-2.38, .80), (-2.24, .62), (-2.20, .44)], W_); seam(M, 'd4', S_b, [(-.60, .44), (-2.20, .44)], W_)
hz = lambda x: np.interp(x, [-.5, .2, .55, .75], [1.098, 1.045, .990, .950]); ribbon(M, 'hoodseam', [(x, np.interp(x, [-.5, .3, .6, .74], [.795, .775, .72, .66]), hz(x)-.012) for x in np.linspace(-.5, .74, 40)], .0034, 'seam') if False else None
for i, c in enumerate((-1.60, -2.40)):
    yy = .908+.0*c
    half(f'handle{i}', 'paint', lambda x, y, z, c=c: U(box(x, y, z, (c, yy+.030, .985), (.100, .009, .014), .009), box(x, y, z, (c-.085, yy+.012, .985), (.018, .022, .011), .008), box(x, y, z, (c+.085, yy+.012, .985), (.018, .022, .011), .008)), ((c-.12, c+.12), (.88, .96), (.96, 1.01)), .004)
half('mirror', 'paint', lambda x, y, z: I(rect(y, z, .990, 1.215, .100, .068, .045), slab(x, -.985, -.845), r=.045), ((-1.0, -.82), (.87, 1.11), (1.13, 1.30)), .005)
half('mirrorfoot', 'gloss', lambda x, y, z: U(box(x, y, z, (-.90, .87, 1.150), (.05, .07, .014), .01), I(rect(y, z, .990, 1.215, .088, .056, .035), slab(x, -.992, -.975))), ((-1.0, -.83), (.78, 1.09), (1.12, 1.29)), .004)
half('wiper', 'black', lambda x, y, z: U(tube(x, y, z, [(-.58, .56, 1.142), (-.61, .02, 1.165)], .007)), ((-.66, -.54), (0, .6), (1.12, 1.19)), .005)
# ---------- Heck ----------
TL = [(0, .985), (.52, .985, .02), (.60, .93, .03), (.96, .93, .02), (.96, 1.045, .02), (.55, 1.045, .03), (.50, 1.020, .02), (0, 1.020), (-.2, 1.02), (-.2, .985)]
half('tailbed', 'gloss', lambda x, y, z: I(yz(TL, y, z, .010), shell(x, y, z, .002, .007), x+3.20), ((-3.65, -3.15), (0, .96), (.90, 1.07)), .005, 16000)
half('tail', 'red', lambda x, y, z: I(yz(TL, y, z, -.004), shell(x, y, z, .008, .006), x+3.22), ((-3.66, -3.18), (0, .96), (.91, 1.06)), .004, 16000)
half('taillines', 'tailglow', lambda x, y, z: I(yz(TL, y, z, -.010), shell(x, y, z, .014, .004), x+3.24, abs((z+5) % .034-.017)-.004), ((-3.67, -3.2), (0, .96), (.92, 1.05)), .003, 14000)
half('tailgate', 'seam', lambda x, y, z: I(abs(rect(y, z, 0, .90, .64, .30, .06))-.004, abs(base(x, y, z))-.003, x+3.3, z-1.15), ((-3.65, -3.3), (0, .70), (.58, 1.16)), .003, 9000)
half('rearbumper', 'clad', lambda x, y, z: I(slab(z, .30, .56-.05*clip((y-.6)/.2, 0, 1)), shell(x, y, z, .004, .012), x+3.25, r=.006), ((-3.67, -3.2), (0, .96), (.28, .58)), .006, 14000)
half('exhaust', 'chrome', lambda x, y, z: I(slab(np.hypot((y-.52)*.62, z-.40), .026, .034), slab(x, -3.665, -3.56)), ((-3.68, -3.55), (.44, .60), (.35, .45)), .004, 5000)
half('reflector', 'red', lambda x, y, z: I(rect(y, z, .70, .50, .075, .012, .005), shell(x, y, z, .016, .006), x+3.2), ((-3.68, -3.2), (.6, .8), (.48, .53)), .003, 4000)
half('rearplate', 'plate', lambda x, y, z: box(x, y, z, (-3.640, 0, .78), (.010, .155, .040), .006), ((-3.66, -3.62), (0, .17), (.73, .83)), .004)
# ---------- Innenraum ----------
def seat(cx, n): return lambda x, y, z: U(box(x, y, z, (cx, .37, .72), (.25, .24, .08), .06), box(x, y, z, (cx-.27-.25*(z-1.0), .37, 1.00), (.06, .23, .27), .06), box(x, y, z, (cx-.36, .37, 1.35), (.042, .12, .075), .04))
half('seat1', 'interior', seat(-1.52, 1), ((-2.02, -1.2), (.1, .66), (.60, 1.45)), .010); half('seat2', 'interior', seat(-2.38, 2), ((-2.88, -2.06), (.1, .66), (.60, 1.45)), .010)
half('dash', 'black', lambda x, y, z: box(x, y, z, (-.90, 0, .99), (.22, .74, .09), .05), ((-1.16, -.66), (0, .77), (.88, 1.10)), .010)
half('screen', 'screen', lambda x, y, z: box(x, y, z, (-1.10, 0, 1.105), (.006, .16, .055), .005), ((-1.12, -1.08), (0, .18), (1.04, 1.17)), .004)
M.add('steer', 'black', lambda x, y, z: U(np.hypot(np.hypot((x+1.22)*.35+(z-1.06)*.937, y-.37)-.175, (x+1.22)*.937-(z-1.06)*.35)-.015, capsule(x, y, z, (-1.22, .37, 1.06), (-.95, .37, .98), .035)), ((-1.36, -.9), (.17, .57), (.87, 1.26)), .006, False)
# ---------- Fahrwerk: vorne Federbein, hinten Mehrlenker ----------
half('frame_f', 'dark', lambda x, y, z: U(I(rect(x, y, 0, 0, .24, .44, .05), -rect(x, y, 0, 0, .15, .33, .05), slab(z, .30, .37)), tube(x, y, z, [(.20, .40, .335), (.62, .46, .40)], .035)), ((-.28, .68), (0, .52), (.27, .46)), .008)
half('frame_r', 'dark', lambda x, y, z: I(rect(x, y, -WB, 0, .22, .42, .05), -rect(x, y, -WB, 0, .13, .30, .05), slab(z, .32, .39)), ((-WB-.26, -WB+.26), (0, .46), (.29, .42)), .008)
half('arm_f', 'steel', lambda x, y, z: U(capsule(x, y, z, (.16, .38, .32), (0, .70, .29), .024), capsule(x, y, z, (-.20, .38, .32), (0, .70, .29), .026)), ((-.24, .20), (.34, .74), (.25, .36)), .006)
half('arm_r', 'steel', lambda x, y, z: U(capsule(x, y, z, (-WB-.12, .36, .34), (-WB, .68, .30), .024), capsule(x, y, z, (-WB+.12, .36, .36), (-WB, .68, .34), .020), capsule(x, y, z, (-WB+.62, .60, .38), (-WB+.04, .68, .34), .026), capsule(x, y, z, (-WB+.02, .36, .56), (-WB, .66, .54), .018)), ((-WB-.16, -WB+.66), (.32, .72), (.26, .60)), .006)
half('hub', 'cast', lambda x, y, z: U(*[U(capsule(x, y, z, (c, .69, .27), (c, .67, .54), .030), capsule(x, y, z, (c, .66, R), (c, .75, R), .055), r=.02) for c in (0, -WB)]), ((-WB-.08, .08), (.60, .78), (.22, .59)), .008)
half('damper', 'steel', lambda x, y, z: U(capsule(x, y, z, (0, .64, .46), (-.02, .57, .92), .026), capsule(x, y, z, (-WB-.10, .62, .34), (-WB-.06, .55, .84), .024)), ((-WB-.14, .04), (.5, .68), (.3, .96)), .008)
coil(M, 'coil_f', (-.015, .585, 0), .068, .60, .90, 5, .0085); coil(M, 'coil_r', (-WB+.03, .50, 0), .062, .37, .66, 5, .0090)
M.add('_sway', 'glow', lambda x, y, z: tube(x, y, z, [(-.06, .60, .50), (-.06, .58, .34), (-.27, .44, .36), (-.27, -.44, .36), (-.06, -.58, .34), (-.06, -.60, .50)], .013), ((-.30, -.03), (-.62, .62), (.31, .52)), .005, False)
half('shaft_f', 'steel', lambda x, y, z: U(capsule(x, y, z, (0, .12, .40), (0, .68, R), .016), *[np.hypot((x), np.hypot(y-c, z-e)*.8)-.042 for c, e in ((.22, .393), (.56, .370))]), ((-.05, .05), (.1, .7), (.30, .46)), .005)
half('exh', 'steel', lambda x, y, z: U(tube(x, y, z, [(-.25, .0, .40), (-.9, .05, .33), (-2.2, .05, .33), (-2.9, .20, .38), (-3.2, .40, .40)], .028), box(x, y, z, (-3.18, .32, .40), (.16, .22, .055), .05)), ((-3.38, -.2), (0, .58), (.29, .48)), .009)
half('tank', 'dark', lambda x, y, z: box(x, y, z, (-2.12, 0, .43), (.24, .50, .08), .05), ((-2.4, -1.85), (0, .54), (.33, .53)), .012)
# 2,0-l-Vierzylinder, quer eingebaut, mit Getriebe, Turbo, Kuehler, Batterie (Roentgenblick)
cy = lambda k: .30-k*.095
M.add('_engine', 'engine', lambda x, y, z: U(box(x, y, z, (.14, .155, .66), (.13, .215, .13), .02), box(x, y, z, (.14, .155, .48), (.115, .20, .06), .03), box(x, y, z, (.14, .155, .83), (.14, .22, .05), .02)), ((-.02, .30), (-.08, .40), (.40, .90)), .007, False)
M.add('_enginecover', 'black', lambda x, y, z: box(x, y, z, (.14, .155, .895), (.12, .20, .022), .015), ((0, .28), (-.06, .37), (.86, .93)), .006, False)
for k in range(4): M.add(f'_cyl{k}', 'glow', lambda x, y, z, k=k: I(np.hypot(x-.14, y-cy(k))-.040, slab(z, .62, .80), r=.01), ((.09, .19), (cy(k)-.05, cy(k)+.05), (.60, .82)), .005, False)
M.add('_gearbox', 'cast', lambda x, y, z: U(I(np.hypot(x-.10, z-.52)-.165, slab(y, -.34, -.06), r=.03), I(np.hypot(x+.04, z-.42)-.11, slab(y, -.26, .02), r=.02)), ((-.18, .30), (-.36, .04), (.30, .70)), .007, False)
def turbo(x, y, z): r = np.hypot(x+.06, z-.64); return U(np.hypot(r-.046, y-.18)-.034, np.hypot(r-.042, y-.09)-.030, I(r-.028, slab(y, .06, .20)), capsule(x, y, z, (-.02, .09, .69), (.05, -.02, .84), .022))
M.add('_turbo', 'turbo', turbo, ((-.16, .10), (-.06, .24), (.54, .88)), .005, False)
M.add('_radiator', 'gun', lambda x, y, z: I(box(x, y, z, (.66, 0, .62), (.022, .36, .20), .01), -I(abs((z+5) % .016-.008)-.003, abs(y)-.33, .67-x)), ((.62, .70), (-.37, .37), (.40, .84)), .004, False, tris=22000)
M.add('_battery', 'black', lambda x, y, z: U(box(x, y, z, (.12, -.42, .78), (.09, .085, .09), .01), box(x, y, z, (.16, -.40, .88), (.015, .015, .012), .003)), ((.02, .22), (-.52, -.32), (.68, .90)), .006, False)
if '--noao' not in sys.argv: M.ao()
M.ground = None
M.save(os.path.join(HERE, 'suv'))
