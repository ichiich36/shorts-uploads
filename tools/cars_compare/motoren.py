"""Gussteile der zwei Land-Cruiser-Motoren, fuer die Kamera (Seite -y) aufgeschnitten; Schnittflaechen rot wie beim Museums-Schnittmodell.
Masse: F-Motor 90 x 101,6 mm (engine-specs.net), T24A-FTS 87,5 x 99,5 mm (toyota-club.net). Kurbelwelle = x-Achse bei z=0, vorne = +x.
Alles, was sich bewegt, baut motor/teile.js."""
import sys, bpy
from teile import *
OFF = 3.0      # beim Verschatten hoch ueber dem Boden
def finish(M, path):
    for p in M.parts: p['v'][:, 2] += OFF
    M.ao(rays=40, dist=.16); M.ground = None
    for p in M.parts: p['v'][:, 2] -= OFF
    M.save(path)
def cutpart(M, name, mat, solid, bb, yc=0., h=.0028, tris=None):
    """solid ab y>=yc, dazu die rote Schnittflaeche."""
    (x0, x1), (y0, y1), z = bb
    M.add(name, mat, lambda x, y, z: np.maximum(solid(x, y, z), yc+.0012-y), ((x0, x1), (max(y0, yc-.004), y1), z), h, False, tris=tris)
    M.add(name+'_cut', 'cut', lambda x, y, z: I(solid(x, np.full_like(y, yc+.0012), z), slab(y, yc-.0006, yc+.0022)), ((x0, x1), (yc-.003, yc+.0045), z), .0016 if x1-x0 < .3 else .0022, False, tris=26000)
def tun(x, y, z, pts, r): return tube(x, y, z, pts, r)

def alt():
    M = Model(); X = [.27-.108*i for i in range(6)]; B = .045; DK = .281; BH = [.324]+[(X[i]+X[i+1])/2 for i in range(5)]+[-.324]
    def bores(x, z, y, r): return np.minimum.reduce([np.hypot(x-c, y)-r for c in X])
    def block(x, y, z):
        d = I(slab(x, -.335, .335), slab(z, -.055, DK), abs(y)-mix(.112, .088, (z-.07)/.05), r=.008)
        for zz in (.14, .20, .245): d = S(d, I(abs(z-zz)-.0035, .086-abs(y)))       # Gussrippen
        d = S(d, I(bores(x, z, y, B), .08-z))
        jk = I(-(bores(x, z, y, B+.007)), slab(x, -.322, .322), abs(y)-.078, slab(z, .135, .262), r=.006); d = S(d, jk)
        cav = I(slab(x, -.322, .322), abs(y)-.100, z-.095); cav = np.maximum(cav, -np.minimum.reduce([abs(x-b)-.009 for b in BH])); d = S(d, cav, r=.005)
        return S(d, np.hypot(y, z)-.030)
    def mix(a, b, t): return a+(b-a)*np.clip(t, 0, 1)
    bb = ((-.345, .345), (0, .125), (-.065, .29))
    cutpart(M, 'block', 'castold', block, bb, 0, .003, 60000)
    # Lagerstege fuer die tief liegende Nockenwelle
    def web(x, y, z): return S(I(np.minimum.reduce([abs(x-b)-.007 for b in BH[1:-1]]), poly(y, z, [(.0, -.048, .01), (-.045, -.048, .02), (-.118, .085, .02), (-.118, .145, .02), (-.05, .145, .02), (.0, .09, .01)])), np.hypot(y, z)-.030, np.hypot(y+.085, z-.115)-.022)
    M.add('webs', 'castold', web, ((-.24, .24), (-.125, .002), (-.055, .155)), .003, False, tris=16000)
    def pan(x, y, z): o = I(slab(x, -.33, .33), abs(y)-.105, slab(z, -.17+.05*np.clip((x-.02)/.1, 0, 1), -.056), r=.02); return S(o, I(slab(x, -.325, .325), abs(y)-.100, slab(z, -.165+.05*np.clip((x-.02)/.1, 0, 1), -.03), r=.016))
    cutpart(M, 'pan', 'dark', pan, ((-.34, .34), (0, .11), (-.175, -.05)), 0, .003, 16000)
    M.add('oil', 'oil', lambda x, y, z: I(slab(x, -.324, .324), slab(y, .002, .099), slab(z, -.164+.05*np.clip((x-.02)/.1, 0, 1), -.125)), ((-.33, .33), (0, .102), (-.17, -.12)), .004, False)
    V = [(c+s) for c in X for s in (-.0235, .0235)]
    def head(x, y, z):
        d = I(slab(x, -.330, .330), slab(z, DK+.003, .368), abs(y)-.085, r=.006)
        for c in X: d = S(d, I(np.sqrt(((x-c)/.046)**2+(y/.043)**2+((z-DK)/.017)**2)-1.)*.015)
        for v in V: d = S(d, tun(x, y, z, [(v, 0, .296), (v, .012, .322), (v, .05, .334), (v, .10, .334)], .0155), np.hypot(x-v, y)-.0046, r=.003)
        for b in BH[1:-1]: d = S(d, I(abs(x-b)-.006, abs(y)-.06, slab(z, .30, .352), r=.004))
        return d
    cutpart(M, 'head', 'castold', head, ((-.34, .34), (0, .095), (.278, .375)), 0, .0026, 60000)
    M.add('gasket', 'copper', lambda x, y, z: S(I(slab(x, -.332, .332), slab(y, .0, .089), slab(z, DK-.001, DK+.004)), bores(x, z, y, B+.001)), ((-.34, .34), (-.002, .092), (.277, .288)), .002, False, tris=9000)
    def cover(x, y, z): o = I(slab(x, -.325, .325), abs(y)-.074+.25*np.clip(z-.43, 0, 1), slab(z, .368, .468), r=.022); return S(o, I(slab(x, -.320, .320), abs(y)-.069+.25*np.clip(z-.43, 0, 1), slab(z, .30, .463), r=.018))
    cutpart(M, 'cover', 'bluepaint', lambda x, y, z: U(cover(x, y, z), I(slab(x, -.332, .332), slab(abs(y), .066, .086), slab(z, .368, .374))), ((-.34, .34), (0, .09), (.364, .475)), 0, .003, 22000)
    # Ansaug- und Auspuffrohr auf der Rueckseite
    def ports(zp, ys, zl, r, L, ex):
        return lambda x, y, z: U(capsule(x, y, z, (-L, ys, zl), (L, ys, zl), r), *[capsule(x, y, z, (c, .08, zp), (c, ys, zl), r*.8) for c in ex], r=.012)
    M.add('intake', 'alu2', lambda x, y, z: U(ports(.336, .165, .352, .022, .20, [X[0]-.054, X[2]-.054, X[4]-.054])(x, y, z), capsule(x, y, z, (0, .165, .35), (0, .165, .425), .026), I(rect(x, y, 0, .165, .05, .035, .01), slab(z, .414, .424)), r=.01), ((-.30, .30), (.07, .21), (.31, .43)), .0035, False, tris=26000)
    M.add('exhaust', 'rust', lambda x, y, z: U(ports(.325, .155, .262, .026, .27, X)(x, y, z), tube(x, y, z, [(-.05, .155, .262), (-.07, .16, .10), (-.12, .16, -.08)], .026), r=.012), ((-.32, .32), (.07, .20), (-.12, .36)), .004, False, tris=26000)
    # Vergaser, in seiner Mitte (y=.165) aufgeschnitten
    yc = .165; vr = lambda z: .0215-.0095*np.exp(-((z-.497)/.017)**2)
    def carb(x, y, z):
        d = U(I(np.hypot(x, y-yc)-.034, slab(z, .424, .560)), I(rect(x, y, .070, yc, .040, .032, .008), slab(z, .462, .535), r=.004), I(np.hypot(x, y-yc)-.041, slab(z, .548, .560)), I(rect(x, y, 0, yc, .048, .034, .01), slab(z, .424, .434)), r=.006)
        d = S(d, np.hypot(x, y-yc)-vr(z)); d = S(d, I(rect(x, y, .073, yc, .032, .026, .006), slab(z, .470, .528)))
        return S(d, tube(x, y-yc, z, [(.045, 0, .478), (.012, 0, .497)], .0026))
    cutpart(M, 'carb', 'alu2', carb, ((-.055, .118), (yc, yc+.04), (.420, .565)), yc, .0016, 26000)
    M.add('nozzle', 'brass', lambda x, y, z: S(tube(x, y-yc, z, [(.040, 0, .478), (.012, 0, .497), (.002, 0, .500)], .0040), tube(x, y-yc, z, [(.040, 0, .478), (.012, 0, .497), (-.01, 0, .504)], .0022)), ((-.004, .046), (yc-.006, yc+.006), (.470, .508)), .0009, False, tris=5000)
    M.add('fuel', 'fuel', lambda x, y, z: I(rect(x, y, .073, yc+.012, .0315, .0125, .003), slab(z, .4705, .507)), ((.04, .106), (yc-.002, yc+.027), (.469, .51)), .0016, False)
    M.add('float', 'brass', lambda x, y, z: I(np.hypot(x-.080, y-yc-.004)-.014, slab(z, .498, .518), r=.003), ((.06, .1), (yc-.012, yc+.02), (.495, .521)), .0014, False)
    def filt(x, y, z):
        r = np.hypot(x, y-yc); o = I(r-.112, slab(z, .560, .640), r=.012); d = S(o, I(r-.108, slab(z, .564, .636), r=.009)); d = S(d, I(r-.030, slab(z, .55, .58)), I(slab(r, .104, .13), slab(z, .584, .600), abs(np.sin(np.arctan2(y-yc, x)*9))-.8)); return d
    cutpart(M, 'filter', 'bluepaint', filt, ((-.118, .118), (yc, yc+.118), (.555, .645)), yc, .0024, 16000)
    M.add('element', 'paper', lambda x, y, z: I(slab(np.hypot(x, y-yc)+.003*np.sin(np.arctan2(y-yc, x)*60), .062, .084), slab(z, .566, .634), yc-y), ((-.09, .09), (yc-.002, yc+.09), (.563, .637)), .0018, False, tris=16000)
    finish(M, 'models/motor_alt')

def neu(B=.04375, vs=.0195, turbo=True, ziel='models/motor_neu'):
    M = Model(); X = [.144-.096*i for i in range(4)]; DK = .232; BH = [.192, .096, 0., -.096, -.192]; YC = .056
    bores = lambda x, y, r: np.minimum.reduce([np.hypot(x-c, y)-r for c in X])
    def mix(a, b, t): return a+(b-a)*np.clip(t, 0, 1)
    def block(x, y, z):
        d = I(slab(x, -.202, .202), slab(z, -.055, DK), abs(y)-mix(.100, .076, (z-.055)/.05), r=.006)
        d = U(d, I(np.minimum.reduce([abs(x-b)-.005 for b in BH]), abs(y)-mix(.108, .083, (z-.055)/.05), slab(z, -.05, DK-.01), r=.002), I(slab(x, -.202, .202), abs(y)-.084, abs(z-.150)-.004))
        d = S(d, I(bores(x, y, B), .07-z)); d = S(d, I(-bores(x, y, B+.005), slab(x, -.194, .194), abs(y)-.066, slab(z, .120, DK+.01), r=.004))
        cav = np.maximum(I(slab(x, -.194, .194), abs(y)-.090, z-.078), -np.minimum.reduce([abs(x-b)-.0085 for b in BH])); return S(S(d, cav, r=.004), np.hypot(y, z)-.028)
    cutpart(M, 'block', 'castneu', block, ((-.212, .212), (0, .115), (-.062, .24)), 0, .0024, 60000)
    M.add('liner', 'steel', lambda x, y, z: I(slab(bores(x, y, B), 0, .0022), slab(z, .070, DK), .001-y), ((-.2, .2), (0, .05), (.066, .236)), .0014, False, tris=14000)
    def pan(x, y, z): b = -.150+.045*np.clip((x-.0)/.06, 0, 1); return S(I(slab(x, -.20, .20), abs(y)-.095, slab(z, b, -.056), r=.016), I(slab(x, -.196, .196), abs(y)-.091, slab(z, b+.004, -.03), r=.012))
    cutpart(M, 'pan', 'dark', pan, ((-.21, .21), (0, .10), (-.156, -.05)), 0, .0026, 12000)
    M.add('oil', 'oil', lambda x, y, z: I(slab(x, -.195, .195), slab(y, .002, .09), slab(z, -.145+.045*np.clip(x/.06, 0, 1), -.108)), ((-.2, .2), (0, .093), (-.15, -.104)), .004, False)
    VX = [(c+s) for c in X for s in (-vs, vs)]; t = np.radians(17)
    # Brennraumdach: duenne Schale, darueber freigeschnitten, damit man alle Ventile sieht
    def roof(x, y, z):
        zr = DK+.004+.0105*np.clip(1-abs(y)/.036, 0, 1); d = I(slab(x, -.202, .202), slab(y, -.0, .06), slab(z, DK+.002, DK+.010+.0105*np.clip(1-abs(y)/.036, 0, 1)))
        d = S(d, I(bores(x, y, B-.001), z-zr)); 
        for v in VX: d = S(d, np.hypot(x-v, y-.0215)-.0145)
        return S(d, *[np.hypot(x-c, y)-.006 for c in X])
    M.add('roof', 'castneu', roof, ((-.208, .208), (-.002, .064), (DK, DK+.028)), .0017, False, tris=20000)
    def head(x, y, z):
        d = I(slab(x, -.202, .202), slab(z, DK+.003, .338), abs(y)-.092, r=.005)
        for c in X:
            for v in (c-vs, c+vs): d = S(d, tun(x, y, z, [(v, .022, .243), (v, .045, .268), (v+(c-v)*.4, .10, .292)], .0135))
        d = S(d, I(slab(x, -.19, .19), abs(y)-.074, slab(z, .302, .345))); return d
    cutpart(M, 'head', 'castneu', head, ((-.21, .21), (YC, .10), (DK, .345)), YC, .0022, 40000)
    # Nockenwellenbruecken
    def bridge(x, y, z): return S(I(np.minimum.reduce([abs(x-b)-.0055 for b in BH]), I(poly(abs(y), z, [(-.05, .345, 0), (.030, .345, .01), (.030, .332, .003), (.078, .332, .006), (.078, .380, .012), (.034, .391, .012), (.022, .362, .01), (-.05, .362, 0)]))), np.hypot(abs(y)-.052, z-.367)-.0135)
    M.add('bridge', 'alu2', bridge, ((-.2, .2), (-.082, .082), (.328, .395)), .0017, False, tris=22000)
    def cover(x, y, z): o = I(slab(x, -.202, .202), abs(y)-.092, slab(z, .338, .425), r=.016); return S(o, I(slab(x, -.198, .198), abs(y)-.088, slab(z, .30, .421), r=.012))
    cutpart(M, 'cover', 'orangepaint', cover, ((-.21, .21), (.072, .10), (.332, .43)), .074, .0024, 12000)
    M.add('intake', 'black', lambda x, y, z: U(I(np.hypot(y-.215, z-.275)-.048, slab(x, -.19, .19), r=.02), *[tube(x, y, z, [(c, .09, .292), (c, .15, .315), (c, .20, .30)], .021) for c in X], I(np.hypot(y-.215, z-.275)-.034, slab(x, .15, .235), r=.004), r=.010), ((-.2, .24), (.088, .27), (.22, .345)), .003, False, tris=26000)
    if not turbo: return finish(M, ziel)
    # Turbolader (Achse x, Mitte y=-.205 z=.185), Vorderseite offen
    TY, TZ = -.205, .185
    def volute(cx, R0, r0, r1, a0, sg):
        def f(x, y, z, g):
            a = (sg*(np.arctan2(z-TZ, y-TY)-a0)) % (2*np.pi); rr = r0+(r1-r0)*a/(2*np.pi); return np.hypot(np.hypot(y-TY, z-TZ)-R0-rr*.6, x-cx)-rr+g
        return f
    vt, vc = volute(-.062, .030, .009, .021, np.pi/2, -1), volute(.062, .033, .008, .019, np.pi/2, 1)
    def tur(x, y, z):
        ry = np.hypot(y-TY, z-TZ); o = U(vt(x, y, z, 0), I(ry-.030, slab(x, -.125, -.05)), I(ry-.034, slab(x, -.076, -.040)), r=.006)
        o = U(o, capsule(x, y, z, (-.062, TY+.035, TZ+.045), (-.05, -.10, .275), .022), r=.008)
        return S(o, vt(x, y, z, .0045), I(ry-.0262, slab(x, -.14, -.045)), capsule(x, y, z, (-.062, TY+.035, TZ+.045), (-.05, -.08, .29), .0175))
    def com(x, y, z):
        ry = np.hypot(y-TY, z-TZ); o = U(vc(x, y, z, 0), I(ry-.032, slab(x, .05, .125)), I(ry-.036, slab(x, .040, .076)), r=.006)
        o = U(o, capsule(x, y, z, (.062, TY-.02, TZ+.05), (.062, TY+.03, TZ+.105), .019), r=.006)
        return S(o, vc(x, y, z, .004), I(ry-.0282, slab(x, .045, .14)), capsule(x, y, z, (.062, TY-.02, TZ+.05), (.062, TY+.06, TZ+.135), .015))
    M.add('T_turbine', 'rust', lambda x, y, z: np.maximum(tur(x, y, z), TY+.0-y), ((-.13, -.02), (TY-.004, -.08), (.10, .31)), .0018, False, tris=26000)
    M.add('T_turbine_cut', 'cut', lambda x, y, z: I(tur(x, np.full_like(y, TY), z), slab(y, TY-.0015, TY+.001)), ((-.13, -.02), (TY-.003, TY+.003), (.10, .31)), .0014, False)
    M.add('T_comp', 'alu2', lambda x, y, z: np.maximum(com(x, y, z), TY+.0-y), ((.03, .13), (TY-.004, -.12), (.10, .32)), .0018, False, tris=26000)
    M.add('T_comp_cut', 'cut', lambda x, y, z: I(com(x, np.full_like(y, TY), z), slab(y, TY-.0015, TY+.001)), ((.03, .13), (TY-.003, TY+.003), (.10, .32)), .0014, False)
    M.add('T_center', 'castneu', lambda x, y, z: S(I(np.hypot(y-TY, z-TZ)-.022, slab(x, -.040, .040), r=.003), np.hypot(y-TY, z-TZ)-.007, TY-y), ((-.045, .045), (TY-.003, TY+.026), (TZ-.026, TZ+.026)), .0014, False)
    M.add('T_mani', 'rust', lambda x, y, z: U(*[tube(x, y, z, [(c, -.094, .285), (c, -.115, .285), (-.05, -.108, .278)], .0165) for c in X], r=.010), ((-.17, .17), (-.14, -.092), (.255, .31)), .0024, False, tris=16000)
    finish(M, ziel)
if __name__ == '__main__': {'alt': alt, 'neu': neu}[sys.argv[1]]()
