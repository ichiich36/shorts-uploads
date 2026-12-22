"""Toyota Land Cruiser FJ40 (1960): 3840 x 1665 x 1950 mm, Radstand 2285 mm (Quelle: toyota-global.com, 75 Years of Toyota)."""
import sys, bpy
from teile import *
FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
M = Model(); WB = 2.285; R = .378; TR = .715
def half(name, mat, f, bb, h=.006, tris=None, nfun=None): M.add(name, mat, f, bb, h, 'half', tris=tris, nfun=nfun)

# ---------- Karosserie ----------
ARCH_R = rpoly([(-WB-.52, .40), (-WB-.41, .885, .13), (-WB+.41, .885, .13), (-WB+.52, .40)])
ARCH_F = rpoly([(-.50, .40), (-.43, .89, .15), (.37, .89, .16), (.47, .40)])
TUB = [(-.60, .60, .03), (-.60, 1.245, .02), (-3.02, 1.245, .02), (-3.02, .62, .05)]
def tub(x, y, z):
    d = I(poly(x, z, TUB), rect(x, y, -1.81, 0, 1.21, .80, .07), r=.018)
    d = S(d, I(rect(x, y, -1.83, 0, 1.14, .745), slab(z, .74, 1.4)))            # offen, innen Platz
    d = S(d, I(poly(x, z, ARCH_R), .46-y))
    d = np.maximum(d, -I(abs(z-1.185)-.004, y-.796+.0) if False else d)
    return U(d, I(rect(y, z, .80, 1.215, .012, .012, .012), slab(x, -2.96, -1.68)), r=.006)  # Sicke oben
half('tub', 'paint', tub, ((-3.06, -.55), (0, .83), (.58, 1.27)))
def hood_w(x): return .60+.055*np.clip((-x)/.6, -1, 1)
def hood(x, y, z):
    top = z-(1.205-.055*np.clip((x+.62)/1.2, 0, 1)-.05*(y/.6)**2-.012*np.clip((abs(y)-.30)/.03, 0, 1))
    d = I(top, (y-hood_w(x)).astype(F), slab(x, -.61, .545), r=.045)
    d = I(d, .62-z); d = S(d, I(rect(y, z, 0, .925, .54, .12), .50-x))
    return S(d, I(x-.50, y-hood_w(x)+.03, z-1.12))
half('hood', 'paint', hood, ((-.63, .57), (0, .70), (.60, 1.24)))
def cowl(x, y, z):   # Windlauf
    return I(slab(x, -.80, -.55), y-.79, slab(z, .62, 1.245-.05*np.clip((x+.62)/.1, 0, 1)*0), r=.03)
half('cowl', 'paint', cowl, ((-.82, -.53), (0, .82), (.60, 1.27)))
FEN = [(-.70, .60, .02), (-.70, 1.015, .02), (.40, 1.015, .10), (.565, .97, .10), (.565, .70, .05), (.40, .60, .02)]
def fender(x, y, z):
    d = I(poly(x, z, FEN), rect(x, y, -.07, 0, .637, .815, .10), r=.035)
    d = S(d, I(poly(x, z, ARCH_F), .40-y)); d = S(d, I(slab(x, -.42, .50), y-.40, z-1.2)); d = S(d, I(rect(y, z, 0, .925, .54, .12), x-.60, .3-x))
    lip = I(abs(poly(x, z, ARCH_F)-.012)-.012, slab(y, .78, .826), .60-z)
    return U(d, lip, r=.008)
half('fender', 'paint', fender, ((-.72, .60), (.3, .85), (.58, 1.04)))
half('apron', 'paint', lambda x, y, z: I(slab(x, .47, .528), y-.62, slab(z, .70, 1.10), r=.02), ((.45, .57), (0, .65), (.68, 1.12)))
# weisse Maske mit Rundscheinwerfern, Gitter und Schriftzug: das Gesicht des FJ40
zc = .925
def bezel(x, y, z):
    o = rect(y, z, 0, zc, .575, .135, .13); d = I(o, slab(x, .53, .585), r=.016)
    d = S(d, I(rect(y, z, 0, zc, .275, .092, .02), .545-x)); return S(d, I(np.hypot(y-.425, z-zc)-.093, .545-x), r=.006)
half('bezel', 'white', bezel, ((.52, .60), (0, .60), (.77, 1.08)), .004)
half('mesh', 'black', lambda x, y, z: I(rect(y, z, 0, zc, .28, .096), U(slab(x, .535, .543), I(slab(x, .54, .555), U(abs((y+.5) % .022-.011)-.0028, abs((z+.5) % .022-.011)-.0028)))), ((.53, .56), (0, .29), (.82, 1.03)), .0025, tris=16000)
M.add('letters', 'white', lambda x, y, z: I(text(y, z, 'TOYOTA', .072, FONT, 0, zc, 1.32), slab(x, .553, .575)), ((.55, .58), (-.27, .27), (.88, .97)), .0022, False, tris=5000)
def lamp(x, y, z): r = np.hypot(y-.425, z-zc); return np.hypot(np.maximum(x-.565, 0)*2.6, r)-.082
half('lampglass', 'lens', lambda x, y, z: np.maximum(lamp(x, y, z), .555-x), ((.55, .61), (.32, .53), (zc-.1, zc+.1)), .003)
half('lampring', 'chrome', lambda x, y, z: np.hypot(np.hypot(y-.425, z-zc)-.086, x-.578)-.0085, ((.56, .60), (.32, .53), (zc-.11, zc+.11)), .0028)
half('blinker', 'amber', lambda x, y, z: np.hypot(np.hypot(np.maximum(abs(x-.36)-.035, 0), y-.70), (z-1.045)*1.0)-.026, ((.28, .44), (.66, .74), (1.0, 1.09)), .003)
half('blinkbase', 'chrome', lambda x, y, z: I(rect(x, y, .36, .70, .065, .03, .03), slab(z, 1.0, 1.032), r=.006), ((.28, .44), (.65, .75), (.99, 1.04)), .003)
# Stossstange als U-Profil
half('bumper', 'steel', lambda x, y, z: S(I(rect(x, z, .665, .60, .045, .07, .012), y-.76), I(rect(x, z, .645, .60, .05, .055), y-.8)), ((.6, .73), (0, .78), (.51, .69)), .004)
half('hooks', 'dark', lambda x, y, z: S(I(rect(x, z, .735, .60, .045, .03, .028), slab(y, .37, .39)), I(rect(x, z, .74, .60, .024, .014, .012), y-9)), ((.68, .79), (.36, .40), (.56, .64)), .003)
half('hoodlatch', 'dark', lambda x, y, z: U(capsule(x, y, z, (.30, hood_w(.3)+.012, 1.02), (.30, hood_w(.3)+.012, 1.10), .009), capsule(x, y, z, (-.35, hood_w(-.35)+.012, 1.02), (-.35, hood_w(-.35)+.012, 1.12), .009)), ((-.4, .35), (.58, .68), (1.0, 1.14)), .004)
# ---------- Aufbau ----------
sl = .10/.56                                   # Neigung der Scheibe
WS = lambda x, z: (x+.665+(z-1.24)*sl)         # 0 = Vorderkante Scheibenrahmen
def top_w(z): return .775-.045*np.clip((z-1.24)/.62, 0, 1)
def shell(x, y, z, off=0.):
    plan = rect(x, y, -1.90, 0, 1.12, 0.775, .17)+(.775-top_w(z)); return I(plan, WS(x, z), r=.02)+off
WIN = [(-.99, 1.315, .03), (-1.545, 1.315, .05), (-1.545, 1.735, .05), (-1.02, 1.735, .03)]
VENT = [(-.80, 1.315, .03), (-.955, 1.315, .02), (-.985, 1.735, .02), (-.875, 1.735, .03)]
SIDE = [(-1.72, 1.345, .06), (-2.70, 1.345, .06), (-2.70, 1.735, .06), (-1.72, 1.735, .06)]
def holes(x, y, z, g=0.):
    a = U(poly(x, z, WIN), poly(x, z, VENT), poly(x, z, SIDE))-g
    c = I(slab(z, 1.365-g, 1.72+g), y-x*0-9, x+2.835-g, -(y-.545+g))           # rundes Eckfenster hinten
    front = I(rect(y, z, 0, 1.535, .635+g, .225+g, .05), slab(x, -.95, -.55)); rear = I(rect(y, z, .27, 1.545, .20+g, .175+g, .05), x+2.95)
    return U(I(a, .5-y), c, front, rear)
def cab(x, y, z):
    d = np.maximum(shell(x, y, z), slab(z, 1.235, 1.86)); d = np.maximum(d, -(shell(x, y, z)+.035)); return S(d, holes(x, y, z))
half('cab', 'paint', cab, ((-3.05, -.62), (0, .80), (1.22, 1.87)))
def gasket(x, y, z):
    s = shell(x, y, z); q = holes(x, y, z); return np.maximum(np.maximum(abs(s+.004)-.009, q-.010), np.maximum(-q-.006, slab(z, 1.25, 1.85)))
half('gasket', 'rubber', gasket, ((-3.05, -.62), (0, .80), (1.27, 1.80)), .005, 30000)
half('glass', 'glass', lambda x, y, z: np.maximum(np.maximum(shell(x, y, z)+.010, -(shell(x, y, z)+.032)), holes(x, y, z)-.004), ((-3.05, -.62), (0, .80), (1.28, 1.79)), .005, 9000, nfun=shell)
half('divider', 'rubber', lambda x, y, z: I(slab(x, -2.225, -2.20), abs(shell(x, y, z)+.012)-.01, slab(z, 1.33, 1.74)), ((-2.24, -2.18), (.6, .80), (1.3, 1.76)), .004)
def roof(x, y, z):
    plan = rect(x, y, -1.90, 0, 1.165, .775, .20); crown = z-(1.952-.045*(y/.75)**2-.02*((x+1.9)/1.15)**2)
    a = I(plan+.018, crown, 1.848-z, r=.035); lip = I(plan, slab(z, 1.838, 1.868), r=.008); return U(a, lip, r=.008)
half('roof', 'white', roof, ((-3.10, -.70), (0, .80), (1.82, 1.97)))
S_tub = surface_y(tub); S_f = surface_y(lambda x, y, z: shell(x, y, z))
DOOR = rpoly([(-.775, .70, .03), (-1.575, .70, .09), (-1.60, 1.245, .0), (-.775, 1.245, 0)])
P = [q for q in DOOR]; seam(M, 'door1', S_tub, [(-.775, 1.24), (-.775, .73), (-.80, .70), (-1.50, .70), (-1.575, .76), (-1.60, .86), (-1.60, 1.24)], .004)
seam(M, 'door2', S_f, [(-1.60, 1.25), (-1.60, 1.80), (-.83, 1.80)], .004); seam(M, 'belt', S_f, [(-.82, 1.243), (-2.92, 1.243)], .005)
half('hinges', 'paint', lambda x, y, z: U(*[I(np.hypot(x+.772, y-.812)-.013, abs(z-c)-.045) for c in (.86, 1.13)], *[I(slab(x, -.86, -.77), slab(y, .79, .812), abs(z-c)-.025) for c in (.86, 1.13)]), ((-.88, -.74), (.78, .84), (.79, 1.2)), .004)
half('handle', 'chrome', lambda x, y, z: U(capsule(x, y, z, (-1.42, .838, 1.13), (-1.54, .835, 1.13), .010), capsule(x, y, z, (-1.52, .80, 1.13), (-1.52, .835, 1.13), .012)), ((-1.57, -1.39), (.79, .86), (1.1, 1.16)), .003)
half('mirror', 'chrome', lambda x, y, z: U(I(np.hypot(y-.97, z-1.36)-.075, slab(x, -.72, -.695), r=.01), tube(x, y, z, [(-.70, .97, 1.36), (-.70, .95, 1.27), (-.74, .80, 1.20)], .007)), ((-.76, -.67), (.78, 1.06), (1.17, 1.45)), .004)
half('wsstrut', 'paint', lambda x, y, z: I(slab(x, -.665, -.63), slab(y, .60, .66), slab(z, 1.20, 1.30), r=.01), ((-.7, -.6), (.58, .68), (1.18, 1.32)), .004)
half('wiper', 'black', lambda x, y, z: tube(x, y, z, [(-.645, .30, 1.27), (-.675, .12, 1.42), (-.69, .02, 1.50)], .006), ((-.72, -.6), (0, .34), (1.24, 1.53)), .004)
half('badge', 'chrome', lambda x, y, z: I(text(-x, z, 'LAND CRUISER', .026, FONT, .675, 1.125, .9), slab(y, .785, .795)), ((-.80, -.55), (.78, .80), (1.10, 1.15)), .0018, 9000) if False else None
# ---------- Heck ----------
half('rearseam', 'seam', lambda x, y, z: U(I(np.hypot(x+3.021, y)-.004, slab(z, .72, 1.80)), I(np.hypot(x+3.021, y-.56)-.004, slab(z, .72, 1.80))), ((-3.03, -3.01), (0, .58), (.7, 1.82)), .003)
half('tail', 'red', lambda x, y, z: I(rect(y, z, .69, .86, .045, .075, .02), slab(x, -3.055, -3.01), r=.01), ((-3.07, -3), (.62, .76), (.76, .96)), .004)
half('bumperettes', 'steel', lambda x, y, z: I(rect(x, z, -3.075, .60, .045, .06, .012), slab(y, .42, .76)), ((-3.14, -3.01), (.4, .78), (.52, .68)), .004)
M.add('sparecarrier', 'dark', lambda x, y, z: U(box(x, y, z, (-3.05, -.10, 1.10), (.03, .06, .25), .01), capsule(x, y, z, (-3.05, -.70, 1.0), (-3.05, .1, 1.0), .02)), ((-3.1, -3), (-.75, .15), (.8, 1.4)), .005, False)
# ---------- Innenraum ----------
def seat(x, y, z): return U(box(x, y, z, (-1.42, .36, .98), (.24, .22, .07), .04), box(x, y, z, (-1.67-.18*(z-1.2), .36, 1.22), (.055, .22, .23), .04))
half('seats', 'interior', seat, ((-1.85, -1.1), (.1, .6), (.88, 1.48)), .008)
M.add('wheelsteer', 'black', lambda x, y, z: U(np.hypot(np.hypot((x+1.13)*.94+(z-1.30)*.34, y-.36)*0+np.sqrt(((x+1.13)*.5+(z-1.30)*.866)**2+(y-.36)**2)-.19, (x+1.13)*.866-(z-1.30)*.5)-.011, capsule(x, y, z, (-1.13, .36, 1.30), (-.70, .36, 1.05), .014), capsule(x, y, z, (-1.13-.09, .36, 1.30-.16), (-1.13+.09, .36, 1.30+.16), .009)), ((-1.4, -.65), (.12, .6), (1.0, 1.55)), .005, False)
half('dash', 'paint', lambda x, y, z: box(x, y, z, (-.80, 0, 1.15), (.06, .74, .10), .03), ((-.9, -.7), (0, .76), (1.0, 1.28)), .008)
half('floor', 'dark', lambda x, y, z: box(x, y, z, (-1.9, 0, .74), (1.1, .76, .03)), ((-3.05, -.7), (0, .8), (.68, .8)), .015)
half('wells', 'dark', lambda x, y, z: U(I(poly(x, z, ARCH_R)-.012, -(poly(x, z, ARCH_R)-.002), slab(y, .44, .77), .55-z), I(poly(x, z, ARCH_R), slab(y, .43, .452), .55-z)), ((-WB-.56, -WB+.56), (.4, .8), (.54, .92)), .006)
# ---------- Fahrwerk: Leiterrahmen, Starrachsen, Blattfedern ----------
half('frame', 'dark', lambda x, y, z: U(I(slab(x, -3.0, .64), rect(y, z, .37, .53, .035, .055, .008)), *[I(rect(x, z, c, .53, .04, .035), y-.37) for c in (.45, -.9, -1.7, -2.9)]), ((-3.02, .66), (0, .42), (.46, .6)), .008)
def axle(cx):
    return lambda x, y, z: U(I(np.hypot(x-cx, z-R)-.042, y-.62), np.hypot(np.hypot((x-cx)*1.0, (y)*.9), z-R)-.135, r=.03)
half('axle_f', 'cast', axle(0), ((-.2, .2), (0, .66), (.2, .56)), .008); half('axle_r', 'cast', axle(-WB), ((-WB-.2, -WB+.2), (0, .66), (.2, .56)), .008)
for tag, cx in (('f', 0.), ('r', -WB)):
    def leaf(x, y, z, cx=cx):
        u = x-cx; bend = .455-.035+.30*u*u*.9; L = [I(abs(z-(bend-.013*k))-.0052, abs(y-.50)-.035, abs(u)-(.52-.10*k)) for k in range(5)]
        return U(*L, I(rect(x, z, cx, .405, .05, .055, .01), abs(y-.50)-.045))
    half('leaf_'+tag, 'spring', leaf, ((cx-.56, cx+.56), (.44, .56), (.33, .56)), .004)
half('shaft', 'steel', lambda x, y, z: U(capsule(x, y, z, (-.15, .0, .40), (-1.0, .0, .55), .028), capsule(x, y, z, (-1.35, 0, .55), (-WB+.14, 0, .42), .03)), ((-WB, 0), (0, .06), (.35, .62)), .006)
# Reihensechszylinder 3,9 l + 3-Gang-Getriebe
ex = lambda k: .33-k*.125
def engine(x, y, z): return U(box(x, y, z, (.02, 0, .80), (.39, .125, .14), .02), box(x, y, z, (.02, 0, .60), (.36, .10, .08), .03), np.where(abs(y) < 9, box(x, y, z, (.02, 0, .965), (.40, .095, .03), .02), 9))
half('_engine', 'engine', engine, ((-.42, .46), (0, .16), (.5, 1.02)))
half('_enginecover', 'engred', lambda x, y, z: U(box(x, y, z, (.02, 0, 1.015), (.37, .075, .04), .035)), ((-.4, .45), (0, .12), (.96, 1.07)))
M.add('_airfilter', 'black', lambda x, y, z: I(np.hypot(x-.02, y+.20)-.13, slab(z, 1.03, 1.12), r=.02), ((-.15, .2), (-.36, -.05), (1.02, 1.13)), .006, False)
M.add('_manifold', 'cast', lambda x, y, z: U(capsule(x, y, z, (.35, -.20, .90), (-.31, -.20, .90), .035), *[capsule(x, y, z, (ex(k), -.11, .90), (ex(k), -.2, .90), .024) for k in range(6)], capsule(x, y, z, (-.1, -.2, .9), (-.35, -.25, .55), .028)), ((-.42, .42), (-.31, -.08), (.5, .95)), .006, False)
for k in range(6): M.add(f'_cyl{k}', 'glow', lambda x, y, z, k=k: I(np.hypot(x-ex(k), y)-.046, slab(z, .70, .93), r=.01), ((ex(k)-.06, ex(k)+.06), (-.06, .06), (.68, .95)), .005, False)
half('_gearbox', 'cast', lambda x, y, z: U(I(np.hypot(y, z-.64)-(.19+.25*np.clip(x+.40, -.3, 0)), slab(x, -.62, -.37)), box(x, y, z, (-.80, 0, .62), (.20, .11, .13), .03), box(x, y, z, (-1.13, 0, .56), (.14, .14, .12), .04)), ((-1.3, -.35), (0, .22), (.4, .86)))
M.add('_fan', 'steel', lambda x, y, z: U(I(np.maximum(abs(y*np.cos(0)+0*(z-.82))-.035, abs(z-.82)-.19), slab(x, .435, .445)), I(np.maximum(abs(z-.82)-.035, abs(y)-.19), slab(x, .435, .445)), I(np.hypot(y, z-.82)-.05, slab(x, .41, .455))), ((.40, .47), (-.21, .21), (.61, 1.03)), .004, False)
# ---------- Raeder ----------
W = Model(); tyre(W, R, .19, .205, 40)
def rim(x, y, z):
    r = np.hypot(x, z); a = np.arctan2(z, x); y0 = .055-.05*np.clip((r-.10)/.06, 0, 1)+.03*np.clip((r-.17)/.03, 0, 1)
    d = I(abs(y-y0)-.007, r-.205); d = S(d, I(np.maximum(abs((a % (np.pi/2))-np.pi/4)*.155-.045, abs(r-.158)-.011))); return U(d, I(abs(r-.203)-.007, abs(y)-.085), np.hypot(r-.209, abs(y)-.083)-.008, r=.006)
W.add('rim', 'white', rim, ((-.225, .225), (-.1, .1), (-.225, .225)), .0035, False, tris=12000)
W.add('cap', 'chrome', lambda x, y, z: np.sqrt(x*x+z*z+((y-.05)*1.5)**2)-.088, ((-.1, .1), (.055, .12), (-.1, .1)), .003, False)
W.add('drum', 'dark', lambda x, y, z: I(np.hypot(x, z)-.16, slab(y, -.09, .02)), ((-.17, .17), (-.1, .03), (-.17, .17)), .006, False)
def place(cx, tag):
    for p in W.parts:
        for sgn, t in ((1, 'l'), (-1, 'r')):
            v, n, f = p['v'].copy(), p['n'].copy(), p['f']
            if sgn < 0: v[:, 1] *= -1; n[:, 1] *= -1; f = f[:, ::-1]
            M.parts.append(dict(name=f'wheel_{tag}{t}_{p["name"]}', mat=p['mat'], v=(v+np.array([cx, sgn*TR, R])).astype(F), n=n, f=f))
place(0, 'f'); place(-WB, 'r')
for p in W.parts:    # Ersatzrad am Heck
    v, n = p['v'], p['n']; v2 = np.column_stack([-v[:, 1]-3.13, v[:, 0]-.10, v[:, 2]+1.13]); n2 = np.column_stack([-n[:, 1], n[:, 0], n[:, 2]])
    M.parts.append(dict(name='spare_'+p['name'], mat=p['mat'], v=v2.astype(F), n=n2.astype(F), f=p['f']))
if '--noao' not in sys.argv: M.ao()
M.save('models/fj40')
if __name__ == '__main__' and '-v' in sys.argv: print(M.report)
