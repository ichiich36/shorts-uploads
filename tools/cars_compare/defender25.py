"""Land Rover Defender 110 OCTA (2025): 5018 x 2064 x 1995 mm, Radstand 3022 mm, 4,4 l V8 mit 635 PS, 33-Zoll-Reifen (carexpert.com.au, carmagazine.co.uk).
Alle Tabellen sind an einer freien Vorlage gemessen und auf die Masse gebracht. python defender25.py"""
import sys, bpy
from scipy.interpolate import RectBivariateSpline
from teile import *
FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'; M = Model(); clip = np.clip
def half(name, mat, f, bb, h=.006, tris=None, nfun=None): M.add(name, mat, f, bb, h, 'half', tris=tris, nfun=nfun)
def mix(a, b, t): return a+(b-a)*clip(t, 0, 1)
def T(x, *p): p = np.array(p, float); o = np.argsort(p[:, 0]); return np.interp(x, p[o, 0], p[o, 1]).astype(F)
def sst(a, b, v): t = clip((v-a)/(b-a), 0, 1); return t*t*(3-2*t)
def karte(xs, ys, Z):      # glatte Flaeche aus einer Messtabelle, ausserhalb festgehalten
    xs, ys, Z = np.array(xs, float), np.array(ys, float), np.array(Z, float); ys = np.r_[-ys[:0:-1], ys]; Z = np.hstack([Z[:, :0:-1], Z]); o = np.argsort(xs); s = RectBivariateSpline(xs[o], ys, Z[o], kx=3, ky=3, s=len(xs)*len(ys)*2e-5)
    def f(x, y):
        x, y = np.broadcast_arrays(x, y); return s.ev(clip(x, xs.min(), xs.max()).ravel(), clip(y, ys.min(), ys.max()).ravel()).reshape(x.shape).astype(F)
    return f
WB, R, TR, BR, DZ = 3.022, .419, .852, .275, .022      # DZ: OCTA steht hoeher
XS, ZW, ZD, XR = -.455, 1.262, 1.800, -3.812; sl = 1.16
YF = [0, .2, .4, .5, .6, .7, .8, .85, .9, .95]
front = karte([.35, .45, .55, .65, .75, .85, .95, 1.05, 1.10, 1.20], YF, [
 [.735, .730, .708, .672, .630, .575, .508, .460, .405, .345], [.800, .795, .772, .718, .668, .622, .566, .530, .482, .418], [.838, .833, .810, .745, .694, .642, .588, .552, .512, .458], [.842, .837, .816, .747, .695, .642, .581, .541, .502, .465],
 [.834, .829, .812, .742, .698, .643, .571, .525, .484, .446], [.825, .820, .805, .735, .692, .638, .561, .506, .452, .400], [.802, .797, .782, .722, .676, .622, .538, .470, .386, .300], [.758, .753, .732, .698, .648, .584, .496, .412, .290, .150], [.729, .724, .704, .673, .628, .566, .470, .360, .200, .040], [.62, .615, .60, .57, .52, .45, .34, .20, .02, -.14]])
oben = karte([.80, .75, .70, .65, .60, .50, .40, .30, .10, -.10, -.30, -.50], [0, .2, .4, .47, .55, .65, .72, .78, .84, .90, .95], [
 [.985, .980, .955, .93, .89, .84, .80, .76, .72, .68, .64], [1.072, 1.066, 1.045, 1.02, .98, .92, .87, .83, .79, .74, .69], [1.124, 1.120, 1.104, 1.08, 1.045, .985, .94, .89, .84, .79, .74], [1.156, 1.154, 1.143, 1.125, 1.10, 1.045, 1.00, .955, .90, .84, .79], [1.177, 1.176, 1.168, 1.152, 1.135, 1.095, 1.055, 1.01, .955, .89, .83],
 [1.207, 1.205, 1.196, 1.184, 1.173, 1.158, 1.135, 1.10, 1.045, .97, .89], [1.232, 1.230, 1.221, 1.206, 1.193, 1.183, 1.170, 1.148, 1.10, 1.02, .935], [1.249, 1.247, 1.238, 1.221, 1.207, 1.199, 1.190, 1.174, 1.133, 1.055, .965], [1.271, 1.269, 1.260, 1.243, 1.228, 1.220, 1.214, 1.204, 1.168, 1.085, .995], [1.286, 1.284, 1.276, 1.259, 1.244, 1.236, 1.230, 1.223, 1.196, 1.115, 1.015], [1.298, 1.296, 1.288, 1.271, 1.255, 1.249, 1.243, 1.237, 1.222, 1.150, 1.03], [1.304, 1.302, 1.295, 1.278, 1.264, 1.258, 1.252, 1.246, 1.235, 1.172, 1.04]])
def breite(x, z):      # Seitenwand: weich gewoelbt, Schulter bei 1,2 m, hinten eingezogen
    u = T(z, (.30, .880), (.40, .908), (.50, .930), (.60, .938), (.70, .946), (.80, .953), (.90, .956), (1.0, .954), (1.10, .944), (1.16, .934), (1.20, .921), (1.235, .900), (1.26, .874), (1.30, .85))
    return (u-.090*clip((-3.05-x)/.72, 0, 1.2)**2-.018*clip((x+.35)/.5, 0, 1.6)**2).astype(F)
def heck(y, z): return XR+.085*(abs(y)/.85)**3+.10*clip(z-1.0, 0, 1)
def arch(cx, q=1.): return rpoly([(cx+a, b, c) for a, b, c in ((.505, .28, 0), (.300, .868, .15), (-.285, .868, .15), (-.505, .28, 0))], n=12)
A0, B0 = arch(0), arch(-WB)
def wells(x, z): return np.minimum(poly(x, z, A0), poly(x, z, B0))
def yk(x): return T(x, (.80, .480), (.62, .515), (.40, .545), (.10, .570), (-.30, .590), (-.60, .600))
TUEREN = [[(-.672, 1.6), (-.672, .625, .04), (-1.808, .625, .04), (-1.808, 1.6)], [(-1.816, 1.6), (-1.816, .625, .04), (-2.420, .625, .10), (-2.565, .800, .12), (-2.700, .985, .16), (-2.905, 1.06, .10), (-2.915, 1.6)]]
def fuge2(x, z): return np.minimum.reduce([abs(poly(x, z, rpoly(t))) for t in TUEREN])
LAMPE = rpoly([(.495, 1.040, .025), (.500, .885, .03), (.760, .872, .035), (.792, .925, .03), (.795, 1.060, .03)])
def lz(y, z): return poly(abs(y), z, LAMPE)
def nase(x, y, z): return I(x-front(z, abs(y)), (z-oben(x, abs(y)))*.93, abs(y)-breite(x, z), r=.022)
def huelle(x, y, z):
    a = abs(y); v = I(nase(x, y, z), -.62-x, .345-z); t = I(x-XS+.03, heck(y, z)-x, a-breite(x, z), slab(z, .345, ZW), r=.030); return U(v, t, r=.010)
def haut(x, y, z):
    d = huelle(x, y, z); a = abs(y); s = clip((a-.80)/.05, 0, 1); d = d+s*.0050*np.exp(-(fuge2(x, z)/.0060)**2)*(z > .60)
    return d+s*.0045*np.exp(-(np.minimum(abs(x+.450+.40*(z-1.0)), 9)/.006)**2)*(z > .9)*0
vent = lambda x, z: poly(x, z, rpoly([(-.645, .845, .012), (-.560, .865, .02), (-.512, 1.120, .02), (-.512, 1.165, .02), (-.645, 1.165, .012)]))
def body(x, y, z):
    a = abs(y); d = S(haut(x, y, z), I(wells(x, z), .46-y), r=.004); d = S(d, I(lz(y, z), front(z, a)-.090-x, .30-x), r=.006)
    d = S(d, I(slab(x, XR+.14, -.62), y-.850, slab(z, .47, 1.6))); d = S(d, I(slab(x, -.50, .56), a-yk(x)+.045, slab(z, .1, 1.5)))      # Innenraum, Motorraum
    d = S(d, I(a-yk(x)+.004, slab(x, -.52, .9), z-1.6, 1.030-z+.0*x)); d = S(d, I(vent(x, z), breite(x, z)-.022-a), r=.003)
    d = S(d, I(rect(y, z, 0, .985, .400, .052, .02), front(z, a)-.066-x), r=.006); d = S(d, I(rect(y, z, 0, .850, .400, .020, .012), front(z, a)-.066-x), r=.004)
    d = S(d, I(rect(y, z, 0, .665, .405, .070, .02), front(z, a)-.078-x), r=.006); d = S(d, I(poly(a, z, rpoly([(.450, .735, .02), (.455, .560, .03), (.70, .545, .03), (.765, .610, .03), (.770, .735, .02)])), front(z, a)-.078-x), r=.006)
    d = S(d, I(rect(y, z, 0, .478, .55, .055, .03), front(z, a)-.078-x), r=.008); return S(d, I(rect(y, z, .720, 1.000, .066, .225, .02), x-heck(y, z)-.020), r=.004)
half('body', 'paint', body, ((XR-.02, .87), (0, .985), (.33, 1.285)), .0046, 480000)
def hood(x, y, z): return I(nase(x, y, z), abs(y)-yk(x), -.500-x, 1.036-z, r=.007)
half('hood', 'paint', lambda x, y, z: S(hood(x, y, z), I(abs(y)-yk(x)+.040, slab(x, -.47, .60), z-oben(x, abs(y))+.024)), ((-.51, .82), (0, .62), (1.02, 1.32)), .0040, 200000)
half('haubenfuge', 'seam', lambda x, y, z: I(U(I(abs(abs(y)-yk(x)-.0012)-.0045, z-oben(x, abs(y))+.005), I(abs(z-1.033)-.0035, abs(y)-yk(x))), abs(nase(x, y, z)+.010)-.007, -.50-x), ((-.51, .82), (0, .62), (1.02, 1.32)), .0032, 30000)
for s, n in ((1, 'l'), (-1, 'r')): pass
trit = lambda x, y, g=0.: poly(x, abs(y), rpoly([(.300, .625, .03), (.230, .745, .04), (-.300, .800, .03), (-.330, .655, .03)]))-g
half('trittblech', 'black', lambda x, y, z: I(trit(x, y), abs(z-oben(x, abs(y))-.001)-.0045-.0016*(np.sin((x+y)*190)*np.sin((x-y)*190) > .35)), ((-.34, .31), (.60, .82), (1.10, 1.28)), .0030, 60000)
half('windlauf', 'black', lambda x, y, z: I(slab(x, -.62, -.497), abs(y)-breite(x, z)+.05, slab(z, 1.17, oben(-.5, abs(y))-.012), r=.006), ((-.63, -.49), (0, .9), (1.16, 1.31)), .0045, 9000)
half('wells', 'dark', lambda x, y, z: np.minimum(I(abs(wells(x, z)-.008)-.011, slab(y, .44, breite(x, z)-.03), .32-z), I(wells(x, z), slab(y, .44, .455), .32-z)), ((-WB-.55, .55), (.42, .95), (.30, .90)), .008)
FL = 1.030      # breite Radlaeufe der OCTA, unten schwarz
fl = lambda x, y, z, a0, a1: I(slab(wells(x, z), a0, a1), breite(x, z)-.09-abs(y), abs(y)-FL+.30*clip(wells(x, z)-.028, 0, 1)+.8*clip(.45-z, 0, 1)**1.5, .355-z, r=.012)
half('flare', 'gloss', lambda x, y, z: fl(x, y, z, -.010, .050), ((-WB-.62, .60), (.80, FL+.01), (.34, .95)), .0042, 60000)
half('kotfl', 'paint', lambda x, y, z: I(slab(wells(x, z), .053, .140), breite(x, z)-.06-abs(y), abs(y)-FL+.022+.72*clip(wells(x, z)-.05, 0, 1), .62-z, r=.016), ((-WB-.62, .60), (.84, FL), (.60, 1.06)), .0046, 60000)
sw = lambda x, z: slab(x, -WB+.47, -.47)
half('schweller', 'gloss', lambda x, y, z: I(sw(x, z), abs(y)-breite(x, .62)-.030-.10*clip(z-.45, 0, .16)*0+.25*clip(.44-z, 0, 1), .80-abs(y), slab(z, .352, .612), r=.014), ((-2.60, -.42), (.78, .99), (.34, .63)), .0046, 26000)
half('schwelle_l', 'black', lambda x, y, z: I(sw(x, z)+.03, abs(abs(y)-breite(x, .62)-.030)-.004, abs(z-.505)-.005), ((-2.58, -.44), (.9, .99), (.49, .52)), .0036, 6000)
# ---------- Gesicht ----------
fr = lambda x, y, z: x-front(z, abs(y))
half('grill_t', 'dark', lambda x, y, z: I(U(rect(y, z, 0, .985, .405, .056, .02), rect(y, z, 0, .850, .405, .024, .012)), slab(fr(x, y, z), -.056, -.046)), ((.62, .80), (0, .41), (.82, 1.05)), .0040, 7000)
half('grill_g', 'gloss', lambda x, y, z: I(rect(y, z, 0, .985, .398, .050, .02), abs(fr(x, y, z)+.034)-.006, U(abs((abs(y)+5) % .078-.039)-.0045, abs(z-.955)-.004)), ((.64, .80), (0, .41), (.92, 1.05)), .0030, 20000)
half('grill_l', 'gun', lambda x, y, z: I(rect(y, z, 0, 1.000, .372, .019, .006), slab(fr(x, y, z), -.030, .006), r=.004), ((.66, .82), (0, .38), (.97, 1.03)), .0032, 12000)
half('mitte_g', 'gloss', lambda x, y, z: I(U(rect(y, z, 0, .665, .408, .073, .02), rect(y, z, 0, .478, .55, .058, .03), poly(abs(y), z, rpoly([(.450, .735, .02), (.455, .560, .03), (.70, .545, .03), (.765, .610, .03), (.770, .735, .02)]))), abs(fr(x, y, z)+.032)-.0045, np.minimum(abs((abs(y)+.5*np.floor(z/.024)*.030+5) % .030-.015)-.0042, abs(z % .024-.012)-.0036)), ((.40, .84), (0, .79), (.41, .75)), .0027, 150000)
half('mitte_t', 'dark', lambda x, y, z: I(U(rect(y, z, 0, .665, .412, .076, .02), rect(y, z, 0, .478, .555, .062, .03), poly(abs(y), z, rpoly([(.446, .74, .02), (.45, .555, .03), (.70, .54, .03), (.77, .605, .03), (.775, .74, .02)]))), slab(fr(x, y, z), -.066, -.052)), ((.38, .80), (0, .79), (.40, .76)), .0046, 12000)
half('nebel', 'led', lambda x, y, z: I(rect(abs(y), z, .60, .672, .075, .012, .008), slab(fr(x, y, z), -.030, -.012), r=.003), ((.50, .74), (.51, .69), (.65, .69)), .0028, 5000)
half('skid', 'silver', lambda x, y, z: I(slab(fr(x, y, z), -.05, .010+.10*clip(.44-z, 0, 1)), abs(y)-.50-.7*(z-.36), slab(z, .345, .425), r=.010), ((.55, .85), (0, .57), (.33, .44)), .0040, 14000)
half('haken', 'orange' if 0 else 'red', lambda x, y, z: I(np.hypot(np.hypot((x-front(z, .60)+.02)*.9, z-.468)-.030, abs(y)-.585)-.0105), ((.58, .76), (.56, .61), (.42, .52)), .0030, 5000)
yl, zl, rl = .628, .966, .076; q0 = lambda y, z: np.hypot(abs(y)-yl, z-zl)
half('lampbox', 'black', lambda x, y, z: I(lz(y, z)-.004, slab(fr(x, y, z), -.084, -.070)), ((.30, .70), (.48, .81), (.86, 1.07)), .0040, 7000)
half('lampring', 'gun', lambda x, y, z: I(lz(y, z)+.004, slab(fr(x, y, z), -.075, -.030), U(abs(q0(y, z)-rl-.004)-.010, I(lz(y, z)+.004, -(lz(y, z)+.012))), r=.003), ((.30, .70), (.48, .81), (.86, 1.07)), .0030, 26000)
half('led', 'led', lambda x, y, z: I(abs(q0(y, z)-rl+.013)-.0060, slab(fr(x, y, z), -.050, -.030), U(-(abs(y)-yl+.02), .03-z+zl-.06), r=.003), ((.44, .70), (.52, .72), (.87, 1.06)), .0024, 9000)
half('linse', 'lens', lambda x, y, z: I(rect(abs(y), z, yl, zl, .030, .034, .010), slab(fr(x, y, z), -.066, -.034), r=.006), ((.46, .70), (.59, .67), (.92, 1.01)), .0028, 5000)
half('blinker', 'led', lambda x, y, z: I(U(rect(abs(y), z, .752, 1.012, .022, .020, .006), rect(abs(y), z, .750, .960, .022, .020, .006)), slab(fr(x, y, z), -.050, -.026), r=.003), ((.38, .64), (.72, .78), (.93, 1.04)), .0026, 6000)
half('lampglass', 'glas_klar', lambda x, y, z: I(lz(y, z)+.002, abs(fr(x, y, z)+.004)-.0025), ((.36, .75), (.48, .81), (.86, 1.07)), .0030, 14000)
M.add('schrift_v', 'silver', lambda x, y, z: I(text(y, z, 'DEFENDER', .030, FONT, 0, 1.080, 2.3), slab(fr(x, y, z), -.006, .003)), ((.60, .78), (-.36, .36), (1.055, 1.105)), .0024, False, tris=16000)
half('kennz', 'white', lambda x, y, z: I(rect(y, z, 0, .575, .260, .055, .008), slab(x, .842, .862), r=.002), ((.835, .87), (0, .27), (.51, .64)), .0036, 3000)
half('vent', 'gloss', lambda x, y, z: I(vent(x, z)-.002, slab(abs(y)-breite(x, z), -.024, -.004-.005*(np.sin(z*2*np.pi/.030) > 0))), ((-.66, -.49), (.86, .97), (.83, 1.18)), .0030, 16000)
# ---------- Aufbau ----------
WS = lambda x, z: (x-XS+(z-1.300)*sl)*.653
def tw(z): return T(z, (1.24, .880), (1.262, .862), (1.30, .850), (1.40, .825), (1.50, .803), (1.60, .777), (1.70, .746), (1.80, .714), (1.9, .68))
rk = lambda x: .085*clip((-2.75-x)/.9, 0, 1.2)**2
def shell(x, y, z): a = abs(y); return I(WS(x, z)+.090*(a/.70)**2.2, heck(y, z)-x, (a-tw(z)+rk(x))*.97, r=.035).astype(F)
zu, zo = 1.322, 1.722; xo = lambda z: XS-(z-1.300)*sl
FEN = [[(xo(zu)-.335, zu, .02), (-1.742, zu, .03), (-1.742, zo, .03), (xo(zo)-.180, zo, .05)], [(-1.930, zu, .03), (-2.480, zu, .03), (-2.480, zo, .03), (-1.930, zo, .03)], [(-2.535, zu, .03), (-2.760, zu, .03), (-2.760, zo, .03), (-2.535, zo, .03)], [(-3.175, zu, .03), (-3.560, zu, .05), (-3.520, zo, .05), (-3.175, zo, .03)]]
def dlo(x, z, g=0.): return np.minimum.reduce([poly(x, z, f) for f in FEN])-g
hf = lambda y, z, g: poly(abs(y), z, rpoly([(-1, 1.315), (.765, 1.315, .05), (.655, 1.755, .07), (-1, 1.775)]))-g
hh = lambda y, z, g: poly(abs(y), z, rpoly([(-1, 1.300), (.400, 1.300, .06), (.560, 1.400, .08), (.560, 1.640, .10), (.480, 1.735, .08), (-1, 1.735)]))-g
def wins(x, y, z, g=0.): return U(I(dlo(x, z, g), .50-y), I(hf(y, z, g), x-XS-.05, -1.25-x), I(hh(y, z, g), x-XR-.25))
def cab(x, y, z): d = shell(x, y, z); return S(I(S(d, d+.036), slab(z, ZW-.012, ZD)), wins(x, y, z))
sig = lambda x, z: rect(x, z, -2.968, 1.522, .190, .212, .02); dp = lambda x, y, z: U(I(-3.590-x, x+9), sig(x, z))      # Farbfeld in der Seite und Heckpfosten in Wagenfarbe
half('cab', 'gloss', cab, ((XR, XS+.02), (0, .90), (ZW-.02, ZD+.01)), .0050, 170000)
half('cab_f', 'paint', lambda x, y, z: I(shell(x, y, z)-.0055, -.012-shell(x, y, z), U(sig(x, z), I(slab(x, -9, -3.60), abs(y)-9, -(abs(y)-.60))), slab(z, ZW, ZD-.004), -wins(x, y, z, .006), .45-abs(y)), ((XR, -2.75), (.45, .90), (ZW, ZD)), .0040, 60000)
half('gasket', 'black', lambda x, y, z: I(abs(shell(x, y, z)-.002)-.0065, abs(wins(x, y, z)-.005)-.009, slab(z, ZW, ZD)), ((XR-.01, XS+.03), (0, .90), (ZW, ZD)), .0036, 110000)
half('glass', 'glass', lambda x, y, z: I(shell(x, y, z)+.009, -(shell(x, y, z)+.032), wins(x, y, z)-.004), ((XR, XS+.02), (0, .90), (ZW, ZD)), .006, 24000, nfun=shell)
xd = xo(ZD); plan = lambda x, y, g=0.: I(slab(x, heck(y, ZD)-.010, xd+.012-.138*(abs(y)/.70)**2.2), abs(y)-tw(ZD)-.004+rk(x), r=.060)-g
def dach(x, y, z):
    a = abs(y); rip = .008*(1-sst(.030, .042, abs((a+.10) % .20-.10)))*(1-sst(.38, .40, a))*sst(XR+.35, XR+.50, x)*(1-sst(-1.75, -1.55, x))
    zt = T(x, (-1.02, 1.800), (-1.08, 1.822), (-1.20, 1.853), (-1.35, 1.884), (-1.5, 1.903), (-1.75, 1.917), (-2., 1.924), (-3.1, 1.922), (-3.4, 1.914), (-3.6, 1.905), (-3.69, 1.892), (-3.74, 1.860))-T(a, (0, 0), (.40, .008), (.50, .020), (.55, .031), (.60, .043), (.65, .060), (.69, .088), (.72, .13), (.76, .2))
    return I(I(plan(x, y), (z-zt-rip)*.95, r=.020), ZD-.012-z)
half('dach', 'roof', dach, ((XR, xd+.06), (0, .80), (ZD-.02, 1.95)), .0044, 170000)
half('dachfenster', 'glass', lambda x, y, z: I(rect(x, z, -2.98, 1.835, .20, .018, .012), abs(dach(x, y, z))-.0035, .5-abs(y)), ((-3.20, -2.76), (.5, .8), (1.81, 1.86)), .0034, 6000)
M.add('antenne', 'gloss', lambda x, y, z: I(np.hypot((x+3.50+.35*(z-1.91)*-1)/2.2, y*(1+6*clip(z-1.92, 0, 1)))-.028+.35*clip(z-1.905, 0, 1), slab(z, 1.89, 1.965), r=.006), ((-3.62, -3.38), (-.04, .04), (1.885, 1.975)), .0030, False, tris=5000)
S_h0 = surface_y(huelle, 1.1, .3); S_h = lambda x, z: S_h0(x, z)-.0016; S_c = surface_y(shell, 1.0, .4)
for k, t in enumerate(TUEREN):
    q = rpoly(t); q = q[q[:, 1] < 1.5]; q = q[::1]; e0, e1 = q[0], q[-1]; seam(M, f'tuer{k}', S_h, [(e0[0], ZW-.02)]+[tuple(p) for p in q]+[(e1[0], ZW-.02)], .0034)
seam(M, 'tuero0', S_c, [(-1.836, ZW+.006), (-1.836, 1.785)], .0034); seam(M, 'tuero1', S_c, [(-2.508, 1.325), (-2.508, 1.72)], .0034); seam(M, 'tuero2', S_c, [(-2.768, ZW+.006), (-2.768, 1.785)], .0034)
seam(M, 'tank', S_h, [tuple(p) for p in rpoly([(-3.33, .985, .03), (-3.13, .985, .03), (-3.13, 1.165, .03), (-3.33, 1.165, .03)])], .0028, closed=True)
sb = lambda x, y, z: abs(y)-breite(x, z); gx = [-1.640, -2.640]; zg = 1.118
half('griffmulde', 'black', lambda x, y, z: U(*[I(np.hypot((x-c+.01)*.62, z-zg)-.044, abs(sb(x, y, z))-.0030) for c in gx]), ((-2.80, -1.50), (.88, .97), (1.05, 1.18)), .0032, 9000)
half('griff', 'gloss', lambda x, y, z: U(*[U(I(rect(x, z, c, zg+.006, .118, .017, .012), slab(sb(x, y, z), .020, .042), r=.007), I(slab(abs(x-c), .082, .112), abs(z-zg-.006)-.015, slab(sb(x, y, z), -.004, .034), r=.004), r=.005) for c in gx]), ((-2.80, -1.50), (.88, 1.01), (1.08, 1.16)), .0030, 16000)
sp = lambda x, y, z: I(rect(y, z, .972, 1.398, .088, .097-.25*clip(y-.98, 0, 1), .035), -1.150-x, x+.985+1.4*(y-.90)**2+4.0*(z-1.39)**2, r=.022)
half('mirror', 'gloss', sp, ((-1.17, -.95), (.86, 1.08), (1.28, 1.52)), .0038, 22000)
half('mirror_a', 'gloss', lambda x, y, z: I(slab(x, -1.10, -1.00), poly(y, z, rpoly([(.83, 1.275, .01), (.83, 1.350, .01), (.92, 1.362, .01), (.92, 1.306, .01)])), r=.010), ((-1.12, -.98), (.82, .94), (1.26, 1.38)), .0036, 6000)
half('mirrorglass', 'steel', lambda x, y, z: I(rect(y, z, .972, 1.398, .074, .080, .03), slab(x, -1.156, -1.147)), ((-1.17, -1.13), (.88, 1.06), (1.30, 1.50)), .0035)
M.add('wiper', 'black', lambda x, y, z: U(*[tube(x, y, z, [(xo(1.31)+.020, a, 1.330), (xo(1.335)+.006, a+.12, 1.352), (xo(1.36)-.035, a+.62, 1.375)], .0085) for a in (-.55, .02)]), ((-.68, -.38), (-.60, .68), (1.29, 1.41)), .0040, False, tris=9000)
# ---------- Heck ----------
hk = heck; M.add('heckfuge', 'seam', lambda x, y, z: I(U(I(abs(abs(y)-.645)-.0032, slab(z, .755, ZD)), I(abs(z-.755)-.0032, abs(y)-.645)), abs(x-hk(y, z))-.005), ((XR-.01, XR+.20), (-.66, .66), (.74, ZD)), .0035, False, tris=14000)
half('tl_t', 'gun', lambda x, y, z: I(rect(y, z, .720, 1.000, .064, .223, .02), slab(x-hk(y, z), .006, .024)), ((XR, XR+.12), (.64, .80), (.76, 1.24)), .0036, 9000)
half('tl', 'red', lambda x, y, z: I(U(*[rect(y, z, .720, c, .056, .062, .022) for c in (1.085, .925)]), slab(x-hk(y, z), -.014, .012), r=.010), ((XR-.03, XR+.10), (.65, .79), (.85, 1.16)), .0030, 14000)
half('tl2', 'red', lambda x, y, z: I(U(*[rect(y, z, .845, c, .024, .024, .008) for c in (.965, .885)]), slab(x-hk(y, z), -.006, .012), r=.004), ((XR, XR+.12), (.81, .88), (.85, 1.0)), .0030, 6000)
vh = lambda y, z: T(abs(y), (0, XR-.070), (.40, XR-.066), (.60, XR-.045), (.75, XR-.005), (.86, XR+.080), (.94, XR+.20), (1.0, XR+.33))+.40*clip(.50-z, 0, 1)
def stoss(x, y, z):
    a = abs(y); d = I(vh(y, z)-x, x-XR-.45, a-FL+.055+.8*clip(.50-z, 0, 1)**1.2, slab(z, .385, .738), r=.022); d = S(d, I(wells(x, z)-.004, .5-a), r=.004); d = S(d, I(slab(x, XR+.03, XR+.6), a-.84)); return S(d, I(rect(y, z, 0, .600, .30, .075, .012), x-vh(y, z)-.022), r=.006)
half('stoss_h', 'paint', stoss, ((XR-.09, XR+.46), (0, 1.0), (.37, .75)), .0046, 110000)
half('diff_h', 'black', lambda x, y, z: I(vh(y, z)-.012-x, x-XR-.25, abs(y)-.90, slab(z, .345, .470), r=.012), ((XR-.09, XR+.27), (0, .92), (.33, .48)), .0046, 14000)
half('rueckstr', 'red', lambda x, y, z: I(rect(y, z, .72, .640, .115, .012, .006), abs(x-vh(y, z))-.005), ((XR-.08, XR+.09), (.60, .85), (.62, .66)), .0030, 5000)
half('plate', 'white', lambda x, y, z: I(rect(y, z, 0, .600, .262, .056, .008), slab(x-vh(y, z), .012, .024)), ((XR-.08, XR-.03), (0, .27), (.53, .67)), .0036, 3000)
half('auspuff', 'chrome', lambda x, y, z: U(*[S(np.hypot(np.hypot(abs(y)-c, z-.412), np.maximum(slab(x, XR-.090, XR+.12), 0))-.048, I(np.hypot(abs(y)-c, z-.412)-.041, x-XR-.06)) for c in (.590, .705)]), ((XR-.15, XR+.18), (.53, .77), (.35, .47)), .0032, 14000)
half('auspuff_i', 'dark', lambda x, y, z: U(*[I(np.hypot(abs(y)-c, z-.412)-.044, slab(x, XR+.03, XR+.05)) for c in (.590, .705)]), ((XR+.02, XR+.06), (.53, .77), (.36, .47)), .004, 1500)
half('bremslicht', 'red', lambda x, y, z: I(rect(y, z, 0, 1.845, .26, .010, .006), abs(x-hk(y, 1.84)+.004)-.010, r=.003), ((XR+.04, XR+.12), (0, .28), (1.83, 1.86)), .0032, 4000)
M.add('heckgriff', 'gloss', lambda x, y, z: I(rect(y, z, .555, 1.05, .018, .115, .014), slab(x-hk(y, z), -.040, .006), r=.008), ((XR-.05, XR+.05), (.52, .59), (.92, 1.18)), .0032, False, tris=6000)
M.add('schrift_h', 'silver', lambda x, y, z: I(text(-y, z, 'DEFENDER', .024, FONT, -.500, .800, 1.5), slab(x-hk(y, z), -.004, .004)), ((XR-.01, XR+.08), (.36, .64), (.78, .82)), .0022, False, tris=9000)
# ---------- Innenraum ----------
yd = .42
def seat(cx, w, cy): return lambda x, y, z: U(box(x, y, z, (cx, cy, .98), (.25, w, .09), .05), box(x, y, z, (cx-.27-.20*(z-1.25), cy, 1.27), (.065, w-.01, .27), .06), box(x, y, z, (cx-.37, cy, 1.60), (.045, .12, .07), .035))
half('seat1', 'interior', seat(-1.52, .25, yd), ((-2.02, -1.22), (.10, .72), (.86, 1.69)), .008); half('seat2', 'interior', seat(-2.42, .32, .35), ((-2.95, -2.12), (0, .70), (.86, 1.69)), .009)
half('dash', 'black', lambda x, y, z: U(box(x, y, z, (-.98, 0, 1.17), (.14, .80, .085), .03), box(x, y, z, (-1.05, 0, 1.285), (.025, .20, .07), .012), box(x, y, z, (-1.02, yd, 1.29), (.05, .17, .05), .02)), ((-1.15, -.82), (0, .83), (1.06, 1.37)), .008)
half('floor', 'dark', lambda x, y, z: box(x, y, z, ((XR+XS)/2, 0, .60), ((XS-XR)/2-.10, .84, .06), .01), ((XR, XS), (0, .9), (.52, .68)), .014)
half('unterboden', 'dark', lambda x, y, z: I(slab(x, -3.45, .55), abs(y)-.44, slab(z, .40, .46), r=.02), ((-3.5, .6), (0, .46), (.38, .48)), .012)
M.add('steer', 'black', lambda x, y, z: U(np.hypot(np.sqrt(((x+1.24)*.45+(z-1.32)*.893)**2+(y-yd)**2)-.185, (x+1.24)*.893-(z-1.32)*.45)-.014, capsule(x, y, z, (-1.24, yd, 1.32), (-1.0, yd, 1.20), .035), *[capsule(x, y, z, (-1.24, yd, 1.32), (-1.24-.17*.45*np.cos(a), yd+.17*np.sin(a), 1.32-.17*.893*np.cos(a)), .014) for a in (0, 1.75, -1.75)]), ((-1.46, -.94), (yd-.22, yd+.22), (1.08, 1.56)), .006, False)
for p in M.parts: p['v'][:, 2] += DZ
half('achsteile', 'cast', lambda x, y, z: U(*[U(capsule(x, y, z, (c+.16, .44, .40), (c, TR-.10, .35), .026), capsule(x, y, z, (c-.16, .44, .40), (c, TR-.10, .35), .026), capsule(x, y, z, (c, .10, R), (c, TR-.06, R), .024), box(x, y, z, (c, 0, R+.02), (.13, .13, .10), .04)) for c in (0, -WB)]), ((-WB-.20, .20), (0, TR), (.28, .56)), .007, 16000)
# ---------- Raeder: geschmiedete 20-Zoll-Felge, grobe 33-Zoll-Reifen ----------
W = Model(); tyre(W, R, BR, .262, 40)
def rim(x, y, z):
    r = np.hypot(x, z); a = np.arctan2(z, x); p = 2*np.pi/7; u = (a+p/2) % p-p/2; f = .112-.030*clip((.25-r)/.18, 0, 1)**1.3; b = .021+.020*clip((r-.08)/.16, 0, 1)
    sp = S(I(abs(u)*r-b, abs(y-f+.016)-.017, r-.255, r=.006), I(abs(u)*r-b+.014, f-.010-y, slab(r, .105, .232), r=.004), r=.003)
    return U(sp, I(r-.072, abs(y-f+.020)-.022, r=.010), I(abs(r-.257)-.009, abs(y)-.128), np.hypot(r-.264, abs(y)-.126)-.0085, r=.006)
W.add('rim', 'gun', rim, ((-.28, .28), (-.145, .145), (-.28, .28)), .0036, False, tris=60000)
W.add('muttern', 'steel', lambda x, y, z: I(np.hypot(((np.arctan2(z, x)) % (2*np.pi/5)-np.pi/5)*.054, np.hypot(x, z)-.054)-.0095, slab(y, .06, .096), r=.002), ((-.07, .07), (.05, .11), (-.07, .07)), .0026, False, tris=4000)
W.add('cap', 'chrome', lambda x, y, z: I(np.hypot(x, z)-.032, slab(y, .06, .100), r=.005), ((-.04, .04), (.05, .11), (-.04, .04)), .003, False)
W.add('disc', 'steel', lambda x, y, z: I(slab(np.hypot(x, z), .08, .205), slab(y, .0, .030)), ((-.21, .21), (-.01, .04), (-.21, .21)), .005, False)
W.add('caliper', 'red', lambda x, y, z: I(slab(np.hypot(x, z), .130, .236), slab(y, -.030, .056), abs(np.arctan2(z, x)-.5)-.45, r=.012), ((0, .25), (-.04, .07), (-.03, .25)), .005, False)
W.add('dish', 'black', lambda x, y, z: I(np.hypot(x, z)-.262, slab(y, -.04, -.025)), ((-.27, .27), (-.05, -.015), (-.27, .27)), .006, False)
wheels(M, W, ((0, 'f', TR, R), (-WB, 'r', TR, R)))
for p in W.parts:      # Ersatzrad offen an der Hecktuer
    if p['name'] in ('disc', 'caliper', 'muttern'): continue
    v, n = p['v'], p['n']; k = .975; M.parts.append(dict(name='spare_'+p['name'], mat=p['mat'], v=np.column_stack([-v[:, 1]*k+XR-.205, v[:, 0]*k, v[:, 2]*k+1.185]).astype(F), n=np.column_stack([-n[:, 1], n[:, 0], n[:, 2]]).astype(F), f=p['f']))
M.add('spare_halter', 'dark', lambda x, y, z: I(slab(x, XR-.16, XR+.02), rect(y, z, 0, 1.185, .13, .13, .03)), ((XR-.17, XR+.03), (-.14, .14), (1.04, 1.33)), .006, False, tris=2000)
if 'roh' in sys.argv:      # nackte Karosserie aus Aluminium, ohne Haube, Scheiben, Raeder
    M.parts = [dict(p, mat='alu2') for p in M.parts if p['name'] in ('body', 'kotfl', 'cab', 'dach', 'floor', 'wells', 'windlauf')]
if '--noao' not in sys.argv: M.ao()
M.save('models/def25roh' if 'roh' in sys.argv else 'models/def25')
