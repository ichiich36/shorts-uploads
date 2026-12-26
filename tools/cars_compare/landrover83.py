"""Land Rover 110 Station Wagon V8 (1983): Radstand 2794 mm, Breite 1790 mm, Hoehe 2035 mm, 3528 cm3 V8 mit 114 PS, 7.50 R16 (ultimatespecs.com).
Leiterrahmen, Starrachsen, Schraubenfedern. Masse an einer freien Vorlage gemessen. python landrover83.py"""
import sys, bpy
from teile import *
FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'; M = Model(); clip = np.clip
def half(name, mat, f, bb, h=.006, tris=None, nfun=None): M.add(name, mat, f, bb, h, 'half', tris=tris, nfun=nfun)
def T(x, *p): p = np.array(p, float); o = np.argsort(p[:, 0]); return np.interp(x, p[o, 0], p[o, 1]).astype(F)
def sst(a, b, v): t = clip((v-a)/(b-a), 0, 1); return t*t*(3-2*t)
WB, R, TR, BR, DZ = 2.794, .400, .743, .190, .030
XF, XS, XR, W_ = .455, -.560, -3.713, .880; Z0, ZW, ZD, ZT = .505, 1.236, 1.795, 1.965; sl = .46
def breite(x, z): return (T(z, (.40, .866), (.60, .876), (.80, .880), (1.02, .880), (1.12, .874), (1.20, .860), (1.236, .845))-.022*clip((x-.10)/.36, 0, 1)**2).astype(F)
def front(y, z): return (XF-.030*(abs(y)/.86)**4-.10*clip(z-1.10, 0, 1)-.05*clip(.66-z, 0, 1)).astype(F)
def heck(y, z): return XR+.022*(abs(y)/.86)**4+.03*clip(z-1.25, 0, 1)
def zfl(x): return T(x, (.46, 1.150), (.36, 1.172), (.20, 1.180), (-.60, 1.192))      # Oberseite der Kotfluegel
def yk(x): return T(x, (.46, .470), (.36, .490), (.20, .545), (-.10, .630), (-.60, .770))      # Haube wird nach hinten breiter
def zh(x, y): return (T(x, (.46, 1.170), (.435, 1.205), (.40, 1.226), (.33, 1.240), (.10, 1.250), (-.60, 1.262))-.010*(abs(y)/.7)**2).astype(F)
A0 = rpoly([(.415, .28, 0), (.290, .868, .10), (-.235, .868, .12), (-.410, .28, 0)], n=12); B0 = rpoly([(-WB+.425, .28, 0), (-WB+.270, .842, .12), (-WB-.300, .842, .12), (-WB-.425, .28, 0)], n=12)
def wells(x, z): return np.minimum(poly(x, z, A0), poly(x, z, B0))
TUEREN = [[(-.582, 1.6), (-.582, .535, .03), (-1.606, .535, .03), (-1.606, 1.6)], [(-1.614, 1.6), (-1.614, .535, .03), (-2.268, .535, .05), (-2.318, .720, .10), (-2.425, .905, .10), (-2.425, 1.6)]]
def fuge2(x, z): return np.minimum.reduce([abs(poly(x, z, rpoly(t))) for t in TUEREN])
def huelle(x, y, z):
    a = abs(y); v = I(x-front(y, z), -.70-x, z-zfl(x), a-breite(x, z), T(x, (-.6, Z0), (.30, Z0), (.42, .600))-z, r=.022)
    t = I(x-XS+.02, heck(y, z)-x, a-breite(x, z), z-ZW, T(x, (-3.72, .585), (-3.30, .585), (-3.20, Z0), (0, Z0))-z, r=.020); return U(v, t, r=.006)
def haut(x, y, z):
    d = huelle(x, y, z); s = clip((abs(y)-.80)/.04, 0, 1); d = d+s*.0045*np.exp(-(fuge2(x, z)/.0055)**2)
    return d+s*.0030*np.exp(-((z-1.128)/.006)**2)*(1-sst(-.62, -.56, x))+s*.0045*np.exp(-((x+.500)/.005)**2)
gm = lambda y, z: rect(y, z, 0, .885, .395, .245, .02); lp = lambda y, z: rect(abs(y), z, .625, .950, .190, .150, .03)
def body(x, y, z):
    a = abs(y); d = S(haut(x, y, z), I(wells(x, z), .46-y), r=.004); d = S(d, I(slab(x, XR+.10, XS-.06), y-.820, slab(z, .60, 1.6))); d = S(d, I(slab(x, -.52, .36), a-yk(x)+.045, slab(z, .1, 1.5)))
    d = S(d, I(gm(y, z), XF-.060-x), r=.004); return S(d, I(lp(y, z), XF-.055-x), r=.004)
half('body', 'paint', body, ((XR-.02, XF+.02), (0, .895), (.49, 1.25)), .0046, 380000)
def hood(x, y, z): return I(z-zh(x, y), (abs(y)-yk(x)+.35*clip(z-1.20, 0, 1))*.93, -.545-x, x-XF+.004+.02*(abs(y)/.5)**3, 1.140-z+.12*clip(.40-x, 0, .3)*0, r=.020)
half('hood', 'paint', lambda x, y, z: S(I(hood(x, y, z), zfl(x)-.004-z), I(abs(y)-yk(x)+.050, slab(x, -.51, .40), z-zh(x, y)+.020)), ((-.56, .47), (0, .80), (1.13, 1.28)), .0038, 160000)
half('haubenfuge', 'seam', lambda x, y, z: I(abs(abs(y)-yk(x)-.002)-.0045, slab(x, -.545, .44), abs(z-zfl(x))-.004), ((-.56, .46), (.44, .80), (1.13, 1.21)), .0032, 16000)
half('trittblech', 'black', lambda x, y, z: I(poly(x, abs(y), rpoly([(.300, .560, .02), (.300, .835, .02), (-.520, .835, .02), (-.520, .790, .02), (-.10, .660, .02)])), abs(z-zfl(x)-.0015)-.0045-.0016*(np.sin((x+y)*190)*np.sin((x-y)*190) > .35)), ((-.53, .31), (.55, .85), (1.16, 1.21)), .0030, 60000)
half('wells', 'dark', lambda x, y, z: np.minimum(I(abs(wells(x, z)-.008)-.011, slab(y, .44, .85), .45-z), I(wells(x, z), slab(y, .44, .455), .45-z)), ((-WB-.48, .46), (.42, .87), (.44, .90)), .008)
half('flare', 'black', lambda x, y, z: I(slab(wells(x, z), -.010, .052), .80-abs(y), abs(y)-.930+.55*clip(wells(x, z)-.010, 0, 1), .50-z, r=.012), ((-WB-.50, .49), (.80, .94), (.49, .93)), .0040, 60000)
# ---------- Gesicht ----------
half('grill_t', 'dark', lambda x, y, z: I(gm(y, z)-.006, slab(x, XF-.070, XF-.052)), ((XF-.08, XF-.04), (0, .41), (.63, 1.14)), .0046, 6000)
half('grill', 'black', lambda x, y, z: U(I(gm(y, z), slab(x, XF-.052, XF-.006), abs((z-.655) % .0460-.023)-.0070+.10*(x-XF+.03), r=.003), I(abs(gm(y, z)+.008)-.012, slab(x, XF-.05, XF+.010), r=.004), I(gm(y, z), slab(x, XF-.05, XF-.012), abs((abs(y)+.0+5) % .13-.065)-.0040)), ((XF-.06, XF+.02), (0, .41), (.63, 1.14)), .0032, 60000)
half('lampfeld', 'black', lambda x, y, z: S(I(lp(y, z)-.003, slab(x, XF-.066, XF-.016+.0*y), r=.004), I(np.hypot(abs(y)-.590, z-.945)-.098, XF-.052-x)), ((XF-.08, XF), (.42, .83), (.79, 1.11)), .0036, 16000)
yl, zl, rl = .590, .945, .089; rr = lambda y, z: np.hypot(abs(y)-yl, z-zl); XL = XF-.030
half('lampring', 'chrome', lambda x, y, z: np.hypot(rr(y, z)-rl-.003, x-XL-.010)-.0085, ((XL-.01, XL+.03), (yl-.12, yl+.12), (zl-.12, zl+.12)), .0028, 14000)
half('reflektor', 'chrome', lambda x, y, z: I(rr(y, z)-rl+.003, abs(x-XL+.040-4.6*rr(y, z)**2)-.004), ((XL-.05, XL+.02), (yl-.11, yl+.11), (zl-.11, zl+.11)), .0028, 16000)
half('birne', 'lens', lambda x, y, z: np.hypot(rr(y, z), x-XL+.022)-.016, ((XL-.05, XL), (yl-.03, yl+.03), (zl-.03, zl+.03)), .0025, 2500)
half('riffel', 'lens', lambda x, y, z: I(rr(y, z)-rl+.004, abs(np.hypot(rr(y, z), x-XL+.270)-.294)-.0022, abs((abs(y)-yl+1.0095) % .019-.0095)-.0016-.0028*(abs(z-zl) < .0016)), ((XL-.01, XL+.04), (yl-.11, yl+.11), (zl-.11, zl+.11)), .0017, 40000)
half('lampglass', 'glas_klar', lambda x, y, z: I(rr(y, z)-rl+.003, abs(np.hypot(rr(y, z), x-XL+.270)-.297)-.002), ((XL-.01, XL+.04), (yl-.11, yl+.11), (zl-.11, zl+.11)), .0025, 9000)
for n, m, zz in (('stand', 'lens', 1.012), ('blinker', 'amber', .915)):
    half(n, m, lambda x, y, z: I(np.hypot(np.hypot(abs(y)-.752, z-zz), (x-XF+.030)*.9)-.040, XF-.018-x, r=.004), ((XF-.03, XF+.03), (.70, .81), (zz-.05, zz+.05)), .0028, 6000)
    half(n+'_r', 'black', lambda x, y, z: I(abs(np.hypot(abs(y)-.752, z-zz)-.041)-.0045, slab(x, XF-.02, XF-.006)), ((XF-.03, XF+.01), (.70, .81), (zz-.05, zz+.05)), .0028, 5000)
M.add('emblem', 'chrome', lambda x, y, z: I(abs(np.hypot((y-.255)/2.0, z-.715)-.024)-.0025, slab(x, XF-.012, XF+.006)), ((XF-.02, XF+.012), (.19, .32), (.68, .75)), .0020, False, tris=6000)
M.add('emblem_g', 'gun', lambda x, y, z: I(np.hypot((y-.255)/2.0, z-.715)-.024, slab(x, XF-.012, XF+.002)), ((XF-.02, XF+.012), (.19, .32), (.68, .75)), .0026, False, tris=2000)
M.add('schrift_v', 'silver', lambda x, y, z: I(text(y, z, 'LAND ROVER', .034, FONT, 0, 1.1785, 1.7), slab(x-XF+.035*0+.004, -.030, .006)), ((XF-.04, XF+.01), (-.30, .30), (1.15, 1.21)), .0024, False, tris=14000)
half('bumper', 'silver', lambda x, y, z: S(I(slab(x, XF+.012, XF+.088), abs(y)-.895, abs(z-.565)-.054, r=.007), I(x-XF-.078, slab(z, .518, .612), 9*0-1+0*y)), ((XF, XF+.10), (0, .91), (.50, .63)), .0040, 12000)
half('traeger', 'dark', lambda x, y, z: I(slab(x, .20, XF+.02), slab(abs(y), .36, .44), abs(z-.565)-.05), ((.18, XF+.03), (.34, .46), (.5, .63)), .006, 2000)
half('schuerze', 'black', lambda x, y, z: I(slab(x, XF-.045, XF-.028), abs(y)-.80, slab(z, .585, .72)), ((XF-.05, XF-.01), (0, .82), (.57, .74)), .005, 4000)
half('kennz', 'white', lambda x, y, z: I(rect(y, z, 0, .565, .26, .050, .006), slab(x, XF+.086, XF+.096), r=.002), ((XF+.08, XF+.10), (0, .27), (.50, .63)), .0036, 3000)
half('seitenbl', 'amber', lambda x, y, z: I(np.hypot(np.hypot((x-.235)/1.35, z-1.055)-.0, (abs(y)-.868)*1.6)-.036, .86-abs(y), r=.004), ((.17, .30), (.855, .90), (1.01, 1.10)), .0028, 4000)
# ---------- Aufbau ----------
WS = lambda x, z: (x-XS+(z-1.250)*sl)*.908
def tw(z): return T(z, (1.236, .826), (1.40, .816), (1.60, .800), (1.80, .783), (1.9, .775))
def shell(x, y, z): a = abs(y); return I(WS(x, z), heck(y, z)+.006-x, a-tw(z), r=.022).astype(F)
zu, zo = 1.318, 1.710; xo = lambda z: XS-(z-1.250)*sl
FEN = [[(xo(zu)-.125, zu, .03), (-1.560, zu, .03), (-1.560, zo, .04), (xo(zo)-.120, zo, .05)], [(-1.692, zu, .03), (-2.325, zu, .03), (-2.325, zo, .04), (-1.692, zo, .04)], [(-2.650, zu, .04), (-3.500, zu, .04), (-3.500, zo, .04), (-2.650, zo, .04)]]
def dlo(x, z, g=0.): return np.minimum.reduce([poly(x, z, f) for f in FEN])-g
hf = lambda y, z, g: rect(y, z, 0, 1.592, .722, .200, .03)-g
hh = lambda y, z, g: np.minimum(poly(abs(y), z, rpoly([(-1, 1.390), (.365, 1.390, .03), (.365, 1.660, .04), (.325, 1.755, .03), (-1, 1.755)])), rect(abs(y), z, .625, 1.560, .115, .185, .03))-g
def wins(x, y, z, g=0.): return U(I(dlo(x, z, g), .50-y), I(hf(y, z, g), x-XS-.05, -.95-x), I(hh(y, z, g), x-XR-.15))
def cab(x, y, z): d = shell(x, y, z); return S(I(S(d, d+.036), slab(z, ZW-.030, ZD)), wins(x, y, z))
half('cab', 'paint', cab, ((XR, XS+.02), (0, .84), (ZW-.035, ZD+.01)), .0050, 170000)
half('gasket', 'black', lambda x, y, z: I(abs(shell(x, y, z)-.002)-.0080, abs(wins(x, y, z)-.006)-.011, slab(z, ZW, ZD)), ((XR-.01, XS+.03), (0, .84), (ZW, ZD)), .0036, 110000)
half('glass', 'glass', lambda x, y, z: I(shell(x, y, z)+.009, -(shell(x, y, z)+.032), wins(x, y, z)-.004), ((XR, XS+.02), (0, .84), (ZW, ZD)), .006, 24000, nfun=shell)
half('stege', 'steel', lambda x, y, z: I(U(abs(x+2.010)-.009, abs(x+3.075)-.009), abs(shell(x, y, z)+.006)-.008, slab(z, zu, zo), .4-y), ((-3.10, -1.98), (.4, .84), (zu-.01, zo+.01)), .004, 5000)
half('scheibenrahmen', 'paint', lambda x, y, z: I(abs(WS(x, z)-.002)-.010, slab(abs(y), 0, .826), abs(z-1.300)-.055, r=.004), ((XS-.09, XS+.05), (0, .84), (1.23, 1.37)), .0045, 9000)
half('luftklappen', 'black', lambda x, y, z: I(rect(abs(y), z, .39, 1.312, .275, .026, .008), slab(WS(x, z), .008, .020), r=.003), ((XS-.08, XS+.05), (.10, .68), (1.27, 1.35)), .0036, 6000)
xd = xo(ZD)+.030; plan = lambda x, y, g=0.: I(slab(x, XR-.012, xd), abs(y)-.812, r=.035)-g
def dach(x, y, z):
    a = abs(y); rip = .007*(1-sst(.018, .030, abs((a+.085) % .17-.085)))*(1-sst(.52, .54, a))*sst(XR+.25, XR+.32, x)*(1-sst(-1.75, -1.65, x))
    zt = T(x, (xd, 1.830), (xd-.05, 1.852), (xd-.12, 1.868), (-1.30, 1.915), (-1.62, 1.952), (-1.75, 1.962), (-3.35, 1.962), (-3.55, 1.950), (-3.65, 1.925), (XR, 1.880))-T(a, (0, 0), (.45, .005), (.55, .013), (.62, .028), (.68, .052), (.74, .088), (.79, .128), (.83, .17))*T(x, (-1.7, 1), (xd, .50))
    return I(plan(x, y), (z-zt-rip)*.93, ZD-.012-z, r=.010)
half('dach', 'roof', dach, ((XR-.02, xd+.01), (0, .83), (ZD-.02, 1.985)), .0044, 170000)
half('rinne', 'roof', lambda x, y, z: np.hypot(plan(x, y, .004), z-ZD-.002)-.0095, ((XR-.03, xd+.02), (0, .84), (ZD-.015, ZD+.018)), .0036, 40000)
half('dachfenster', 'glass', lambda x, y, z: I(rect(x, z, -2.95, 1.872, .34, .030, .02), abs(dach(x, y, z))-.0045, .5-abs(y)), ((-3.32, -2.58), (.5, .84), (1.83, 1.92)), .0034, 9000)
half('dachfenster_r', 'black', lambda x, y, z: I(abs(rect(x, z, -2.95, 1.872, .348, .038, .025))-.006, abs(dach(x, y, z)-.001)-.0055, .5-abs(y)), ((-3.34, -2.56), (.5, .84), (1.82, 1.93)), .0034, 12000)
S_h0 = surface_y(huelle, 1.1, .3); S_h = lambda x, z: S_h0(x, z)-.0016; S_c = surface_y(shell, 1.0, .4)
for k, t in enumerate(TUEREN): q = rpoly(t); q = q[q[:, 1] < 1.5]; seam(M, f'tuer{k}', S_h, [(q[0][0], ZW-.02)]+[tuple(p) for p in q]+[(q[-1][0], ZW-.02)], .0034)
seam(M, 'tuero0', S_c, [(-1.610, ZW+.004), (-1.610, ZD-.02)], .0036); seam(M, 'tuero1', S_c, [(-2.425, ZW+.004), (-2.425, ZD-.02)], .0036); seam(M, 'fuge_a', S_h, [(-.500, 1.175), (-.500, .53)], .0032)
seam(M, 'fuge_b', S_h, [(-2.425, .93), (-2.425, ZW-.02)], .0030); sb = lambda x, y, z: abs(y)-breite(x, z)
half('leiste', 'silver', lambda x, y, z: I(slab(x, XR+.01, -2.445), U(I(abs(z-1.205)-.030, abs(sb(x, y, z)-.001)-.0045), I(abs(z-ZW-.001)-.0045, slab(abs(y), .80, .858))), r=.002), ((XR, -2.43), (.79, .90), (1.17, 1.245)), .0032, 16000)
half('leiste_n', 'steel', lambda x, y, z: I(np.hypot((x+5) % .105-.0525, z-1.205)-.0070, slab(sb(x, y, z), 0, .0085), slab(x, XR+.03, -2.46), r=.002), ((XR, -2.43), (.84, .90), (1.19, 1.22)), .0026, 9000)
sc = [(-.582, 1.150), (-.582, .745), (-1.610, 1.150), (-1.610, .745)]
half('scharnier', 'steel', lambda x, y, z: U(*[U(I(np.hypot(x-c, sb(x, y, z)-.006)-.0105, abs(z-q)-.036, r=.003), I(abs(x-c)-.036, abs(sb(x, y, z)-.001)-.0055, abs(z-q)-.030, r=.003), r=.003) for c, q in sc]), ((-1.67, -.53), (.84, .91), (.70, 1.20)), .0032, 24000)
half('griff', 'black', lambda x, y, z: U(*[U(I(rect(x, z, c, 1.062, .085, .015, .006), slab(sb(x, y, z), .022, .038), r=.005), I(slab(abs(x-c), .055, .080), abs(z-1.062)-.013, slab(sb(x, y, z), -.004, .032), r=.003), I(rect(x, z, c, 1.062, .098, .026, .010), abs(sb(x, y, z)-.001)-.004), r=.003) for c in (-1.490, -2.300)]), ((-2.42, -1.37), (.85, .93), (1.02, 1.10)), .0030, 14000)
half('mirror', 'black', lambda x, y, z: U(I(rect(y, z, 1.045, 1.480, .072, .110, .02), slab(x, -.800, -.755), r=.016), tube(x, y, z, [(-.68, .82, 1.33), (-.76, 1.00, 1.335), (-.775, 1.045, 1.38)], .0085)), ((-.82, -.65), (.80, 1.13), (1.30, 1.60)), .004)
half('mirrorglass', 'steel', lambda x, y, z: I(rect(y, z, 1.045, 1.480, .062, .100, .015), slab(x, -.804, -.795)), ((-.81, -.79), (.97, 1.12), (1.36, 1.60)), .0035)
half('wiper', 'black', lambda x, y, z: tube(x, y, z, [(xo(1.37)+.020, .16, 1.372), (xo(1.42)+.012, .20, 1.420), (xo(1.43)+.010, .60, 1.432)], .0070), ((-.68, -.56), (.12, .64), (1.36, 1.45)), .0036)
half('schweller', 'dark', lambda x, y, z: I(slab(x, -2.33, -.42), slab(abs(y), .70, .845), slab(z, .455, .520), r=.006), ((-2.36, -.40), (.68, .86), (.44, .53)), .005, 5000)
# ---------- Heck ----------
hk = heck; M.add('heckfuge', 'seam', lambda x, y, z: I(U(I(abs(abs(y)-.482)-.0035, slab(z, .625, ZD)), I(abs(z-.625)-.0035, abs(y)-.482)), abs(x-hk(y, z)-.006*(z > ZW))-.006), ((XR-.01, XR+.05), (-.50, .50), (.61, ZD)), .0035, False, tris=14000)
def rund(n, m, yy, zz, r, d): half(n, m, lambda x, y, z: I(np.hypot(abs(y)-yy, z-zz)-r, hk(y, z)-d-.0025*np.cos(np.hypot(abs(y)-yy, z-zz)*300)-x, x-hk(y, z)-.01, r=.008), ((XR-.06, XR+.04), (yy-r-.02, yy+r+.02), (zz-r-.02, zz+r+.02)), .0028, 9000)
rund('tl', 'red', .690, .800, .050, .034); rund('tlb', 'amber', .802, .800, .040, .030); rund('rfl', 'white', .790, 1.060, .040, .028); half('refl', 'red', lambda x, y, z: I(np.hypot((abs(y)-.800)/1.4, z-.690)-.024, slab(x-hk(y, z), -.012, .01), r=.003), ((XR-.03, XR+.04), (.75, .85), (.65, .73)), .0028, 4000)
half('leiste_h', 'silver', lambda x, y, z: I(abs(z-.600)-.018, abs(y)-.84, abs(x-hk(y, z)+.002)-.006, r=.002), ((XR-.02, XR+.04), (0, .86), (.57, .63)), .0036, 8000)
half('eckblech', 'silver', lambda x, y, z: I(slab(abs(y), .815, .885), slab(z, .62, 1.17), abs(x-hk(y, z)+.001)-.0045), ((XR-.01, XR+.05), (.80, .89), (.60, 1.19)), .0036, 6000)
M.add('heckscharnier', 'steel', lambda x, y, z: U(*[I(abs(y+.485)-.042, abs(z-q)-.036, slab(x-hk(y, z)-.006*(q > 1.25), -.010, .006), r=.003) for q in (.78, 1.12, 1.50)]), ((XR-.03, XR+.05), (-.54, -.43), (.72, 1.56)), .0034, False, tris=9000)
M.add('heckgriff', 'black', lambda x, y, z: I(rect(y, z, .435, 1.045, .012, .075, .008), slab(x-hk(y, z), -.045, .006), r=.005), ((XR-.06, XR+.02), (.40, .47), (.95, 1.14)), .003, False, tris=5000)
half('quertraeger', 'dark', lambda x, y, z: I(slab(x, XR-.010, XR+.10), abs(y)-.70-.4*(z-.56), slab(z, .455, .575), r=.006), ((XR-.02, XR+.12), (0, .73), (.44, .59)), .005, 6000)
M.add('haken', 'black', lambda x, y, z: U(I(slab(x, XR-.10, XR), abs(y)-.05, abs(z-.47)-.022, r=.004), np.hypot(np.hypot(x-XR+.085, y), z-.535)-.026, capsule(x, y, z, (XR-.085, 0, .47), (XR-.085, 0, .53), .013)), ((XR-.13, XR+.01), (-.06, .06), (.44, .57)), .0036, False, tris=5000)
half('plate', 'white', lambda x, y, z: I(rect(y, z, .665, .945, .125, .060, .006)-0*x, slab(x-hk(y, z), -.010, 0), 9*(abs(y)*0)-1), ((XR-.02, XR+.03), (.53, .80), (.88, 1.01)), .0036, 3000) if 0 else None
M.add('auspuff', 'steel', lambda x, y, z: S(np.hypot(np.hypot(y+.56, z-.43), np.maximum(slab(x, XR-.03, -2.9), 0))-.030, I(np.hypot(y+.56, z-.43)-.024, x-XR-.10)), ((XR-.07, -2.86), (-.60, -.52), (.39, .47)), .004, False, tris=5000)
half('spritz', 'black', lambda x, y, z: U(*[I(abs(x-c+.10*(z-.5))-.006, slab(abs(y), .655, .850), slab(z, .235, .60)) for c in (-.455, -WB-.470)]), ((-WB-.52, -.40), (.63, .87), (.22, .62)), .005, 5000)
# ---------- Innenraum ----------
yd = .40
def seat(cx, w, cy): return lambda x, y, z: U(box(x, y, z, (cx, cy, .985), (.23, w, .075), .04), box(x, y, z, (cx-.25-.16*(z-1.25), cy, 1.25), (.050, w-.01, .23), .04), box(x, y, z, (cx-.31, cy, 1.55), (.035, .12, .06), .03))
half('seat1', 'interior', seat(-1.250, .23, yd), ((-1.70, -.98), (.12, .68), (.88, 1.63)), .008); half('seat2', 'interior', seat(-2.05, .30, .34), ((-2.50, -1.80), (0, .66), (.88, 1.63)), .009)
half('dash', 'black', lambda x, y, z: U(box(x, y, z, (-.740, 0, 1.20), (.09, .76, .055), .02), box(x, y, z, (-.800, yd, 1.285), (.06, .15, .045), .015)), ((-.88, -.62), (0, .80), (1.12, 1.34)), .008)
half('floor', 'dark', lambda x, y, z: box(x, y, z, ((XR+XS)/2, 0, .66), ((XS-XR)/2-.06, .81, .04), .01), ((XR, XS), (0, .85), (.60, .72)), .014)
M.add('steer', 'black', lambda x, y, z: U(np.hypot(np.sqrt(((x+.990)*.50+(z-1.31)*.866)**2+(y-yd)**2)-.205, (x+.990)*.866-(z-1.31)*.50)-.011, capsule(x, y, z, (-.990, yd, 1.31), (-.76, yd, 1.17), .024), *[capsule(x, y, z, (-.990, yd, 1.31), (-.990-.20*.50*np.cos(a), yd+.20*np.sin(a), 1.31-.20*.866*np.cos(a)), .010) for a in (0, 1.57, -1.57)]), ((-1.22, -.72), (yd-.23, yd+.23), (1.06, 1.56)), .006, False)
for p in M.parts: p['v'][:, 2] += DZ
# ---------- Leiterrahmen, Starrachsen, Federn ----------
half('frame', 'dark', lambda x, y, z: U(I(slab(x, XR+.02, XF), rect(y, z, .40, .565, .040, .060, .008)), *[I(np.hypot(x-c, z-.565)-.040, abs(y)-.42) for c in (.38, -.95, -1.75, -WB+.30)]), ((XR, XF), (0, .46), (.49, .64)), .008)
def achse(cx, q): return lambda x, y, z: U(I(np.hypot(x-cx, z-R)-.042, abs(y)-TR+.09), np.hypot(np.hypot(x-cx, (y-q)*.95), z-R)-.140, I(np.hypot(x-cx, z-R)-.080, slab(abs(y), TR-.12, TR-.08)), r=.03)
M.add('axle_f', 'cast', achse(0, .16), ((-.17, .17), (-TR, TR), (.20, .56)), .008, False); M.add('axle_r', 'cast', achse(-WB, 0), ((-WB-.17, -WB+.17), (-TR, TR), (.20, .56)), .008, False)
coil(M, 'coil_f', (0, .50, 0), .066, R+.05, .86, 7, .0085); coil(M, 'coil_r', (-WB, .47, 0), .070, R+.05, .80, 6, .0095)
half('lenker', 'steel', lambda x, y, z: U(capsule(x, y, z, (-.02, .47, R), (-.82, .40, .51), .026), capsule(x, y, z, (-WB+.02, .50, R-.02), (-WB+.95, .40, .51), .024)), ((-WB-.02, .02), (.35, .54), (.32, .56)), .008)
# ---------- Raeder: Stahlfelgen ----------
W = Model(); tyre(W, R, BR, .216, 40)
def rim(x, y, z):
    r = np.hypot(x, z); a = np.arctan2(z, x); p = 2*np.pi/8; u = (a+p/2) % p-p/2; f = .050-.030*clip((r-.10)/.05, 0, 1)+.020*clip((r-.165)/.03, 0, 1)
    d = I(r-.206, abs(y-f+.006)-.008, r=.004); d = S(d, I(rect(u*r, r, 0, .160, .026, .013, .010), .0-y)); return U(d, I(abs(r-.205)-.007, abs(y)-.078), np.hypot(r-.213, abs(y)-.078)-.008, r=.006)
W.add('rim', 'roof', rim, ((-.23, .23), (-.095, .095), (-.23, .23)), .0036, False, tris=20000)
W.add('cap', 'dark', lambda x, y, z: I(np.hypot(x, z)-.052, slab(y, .02, .118), r=.012), ((-.06, .06), (.01, .125), (-.06, .06)), .003, False)
W.add('nuts', 'steel', lambda x, y, z: I(np.hypot(((np.arctan2(z, x)) % (2*np.pi/5)-np.pi/5)*.082, np.hypot(x, z)-.082)-.012, slab(y, .03, .070)), ((-.10, .10), (.02, .08), (-.10, .10)), .003, False)
W.add('drum', 'dark', lambda x, y, z: I(np.hypot(x, z)-.17, slab(y, -.09, .01)), ((-.18, .18), (-.1, .02), (-.18, .18)), .006, False)
wheels(M, W, ((0, 'f', TR, R), (-WB, 'r', TR, R)))
for p in W.parts:
    if p['name'] in ('drum', 'nuts'): continue
    v, n = p['v'], p['n']; k = .98; M.parts.append(dict(name='spare_'+p['name'], mat=p['mat'], v=np.column_stack([-v[:, 1]*k+XR-.150, v[:, 0]*k, v[:, 2]*k+1.150]).astype(F), n=np.column_stack([-n[:, 1], n[:, 0], n[:, 2]]).astype(F), f=p['f']))
M.add('spare_halter', 'dark', lambda x, y, z: I(slab(x, XR-.13, XR+.01), rect(y, z, 0, 1.150, .10, .10, .02)), ((XR-.14, XR+.02), (-.11, .11), (1.03, 1.27)), .006, False, tris=2000)
if '--noao' not in sys.argv: M.ao()
M.save('models/def83')
