"""Fahrwerke fuer den Land-Rover-Vergleich, in den Massen der Autos (x = 0 ist die Vorderachse, z hoch). python fahrwerke_land.py alt | neu
alt: Leiterrahmen, zwei Starrachsen mit Schraubenfedern, Laengslenker, Verteilergetriebe. neu: Hilfsrahmen, Doppelquerlenker (vorn) und Mehrlenker (hinten vereinfacht als Querlenker), Luftfederbein.
Beweglich: ACHSE_* um die Achsmitte, LO_/UP_/NA_* je linke Seite (rechts spiegelt motor)."""
import sys, bpy
from teile import *
M = Model(); clip = np.clip
def T(x, *p): p = np.array(p, float); o = np.argsort(p[:, 0]); return np.interp(x, p[o, 0], p[o, 1]).astype(F)
def weich(x, *p):      # Linienzug mit runden Ecken
    d = .05; return (T(x-d, *p)+T(x-d/2, *p)+T(x, *p)+T(x+d/2, *p)+T(x+d, *p))/5
def ganz(n, m, f, bb, h=.006, tris=None): M.add(n, m, f, bb, h, False, tris=tris)
def half(n, m, f, bb, h=.006, tris=None): M.add(n, m, f, bb, h, 'half', tris=tris)
def rad(R, B, f, felge):      # ein Rad um den Ursprung (Name RAD_*)
    W = Model(); tyre(W, R, B, f, 40); W.add('rim', 'felge', felge, ((-f-.01, f+.01), (-B/2, B/2), (-f-.01, f+.01)), .0036, False, tris=40000)
    W.add('cap', 'dark', lambda x, y, z: I(np.hypot(x, z)-.050, slab(y, .02, .108), r=.012), ((-.06, .06), (.01, .115), (-.06, .06)), .003, False)
    W.add('nuts', 'steel', lambda x, y, z: I(np.hypot(((np.arctan2(z, x)) % (2*np.pi/5)-np.pi/5)*.080, np.hypot(x, z)-.080)-.011, slab(y, .03, .086)), ((-.10, .10), (.02, .09), (-.10, .10)), .003, False)
    for p in W.parts: M.parts.append(dict(p, name='RAD_'+p['name']))
if 'alt' in sys.argv:
    WB, R, TR = 2.794, .400, .743; ZR = ((.50, .625), (.30, .650), (.17, .775), (-.20, .775), (-.42, .640), (-2.25, .640), (-2.50, .800), (-3.05, .800), (-3.25, .680), (-3.75, .665)); HR = ((.5, .050), (.2, .052), (-.4, .068), (-2.2, .068), (-2.6, .052), (-3.7, .050))
    zr = lambda x: weich(x, *ZR); hr = lambda x: weich(x, *HR)
    def rahmen(x, y, z):
        a = abs(y); u = abs(z-zr(x))-hr(x); d = S(I(slab(x, -3.72, .47), abs(a-.405)-.040, u, r=.007), I(np.hypot((x+5) % .42-.21, (z-zr(x)))-.017, a-.40, abs(a-.36)-.02), r=.002)
        d = U(d, I(abs(abs(a-.405)-.040)-.0025, abs(u+.012)-.004, slab(x, -3.70, .45)), r=.002)      # Schweissnaht
        for c, r in ((.40, .040), (-1.62, .034), (-2.34, .040), (-3.10, .034)): d = U(d, I(np.hypot(x-c, z-zr(c))-r, a-.40), r=.012)
        d = U(d, I(slab(x, -.86, -.72), slab(z, .545, .600), a-.40, r=.008), I(slab(x, -3.735, -3.625), slab(z, .580, .735), a-.74+.35*clip(.66-z, 0, 1), r=.008), r=.012)
        for c in (-.52, -1.70): d = U(d, I(abs(x-c)-.045, slab(a, .42, .80), z-.700, .565+.12*clip((a-.42)/.4, 0, 1)-z, r=.006), r=.012)
        d = U(d, S(I(np.hypot(x-.0, a-.535)-.088+.10*clip(z-.80, 0, 1), slab(z, .780, .940), r=.010), np.hypot(x-.0, a-.535)-.050), I(slab(x, -.07, .07), slab(a, .42, .52), abs(z-.80)-.030, r=.008), r=.012)
        return U(d, I(np.hypot(x+2.794, a-.470)-.088, abs(z-.790)-.022, r=.008), r=.012)
    half('RAHMEN', 'rahmen', rahmen, ((-3.76, .50), (0, .82), (.50, .96)), .0052, 170000)
    half('RAHMEN_schr', 'steel', lambda x, y, z: I(np.hypot((x+5+.1) % .42-.21, z-zr(x)-.034)-.010, slab(abs(y), .444, .454), slab(x, -3.6, .3)), ((-3.62, .32), (.43, .46), (.56, .86)), .0036, 9000)
    def achse(q, vorn):
        def f(x, y, z):
            a = abs(y); r = np.hypot(x, z); d = I(r-.040-.004*sstep(a), a-TR+.075); d = U(d, I(np.hypot(r, (y-q)*.86)-.142, r-.142), r=.045); d = U(d, I(abs(x)-.016, np.hypot(y-q, z)-.150, r=.006), r=.006)
            d = U(d, I(r-.070, slab(a, TR-.115, TR-.080), r=.006), r=.010); d = U(d, I(np.hypot(x, a-(.535 if vorn else .470))-.080, slab(z, .030, .062), r=.006), r=.02)
            for s in (1, -1): d = U(d, I(abs(x-s*.0)-.075, abs(a-.47)-.030, abs(z)-.052, r=.010), r=.012)
            if vorn: d = U(d, np.hypot(r, a-TR+.045)-.092, r=.010)
            return d
        return f
    sstep = lambda a: 0*a
    for n, q, v in (('V', .17, True), ('H', 0., False)):
        ganz(f'ACHSE_{n}', 'achse', achse(q, v), ((-.16, .16), (-TR, TR), (-.16, .16)), .0050, 60000)
        s = 1 if v else 1; ganz(f'ACHSE_{n}_deckel', 'dark', lambda x, y, z: I(np.hypot(np.hypot((x-.035), z)*1.0, (y-q)*.9)-.128, x-.135 if 0 else -x+.045, r=.01), ((.03, .17), (q-.15, q+.15), (-.14, .14)), .004, 9000)
        ganz(f'ACHSE_{n}_schr', 'steel', lambda x, y, z: I(np.hypot(((np.arctan2(z, y-q)) % (2*np.pi/10)-np.pi/10)*.132, np.hypot(y-q, z)-.132)-.0085, slab(x, .014, .030)), ((.01, .035), (q-.15, q+.15), (-.15, .15)), .0028, 9000)
    half('ACHSE_V_lenker', 'arm', lambda x, y, z: U(capsule(x, y, z, (.10, .47, -.045), (-.13, .47, -.045), .032), capsule(x, y, z, (-.13, .47, -.045), (-.85, .405, .130), .025), I(np.hypot(x+.87, z-.135)-.042, abs(abs(y)-.405)-.030, r=.006), r=.02), ((-.93, .15), (.36, .52), (-.09, .19)), .0046, 14000)
    half('ACHSE_H_lenker', 'arm', lambda x, y, z: U(capsule(x, y, z, (.02, .50, -.030), (.95, .405, .130), .024), I(np.hypot(x-.97, z-.135)-.042, abs(abs(y)-.405)-.030, r=.006), r=.02), ((-.03, 1.03), (.36, .54), (-.07, .19)), .0046, 14000)
    half('ACHSE_H_dreieck', 'arm', lambda x, y, z: U(capsule(x, y, z, (.02, 0, .165), (.52, .36, .260), .022), np.hypot(np.hypot(x, y), z-.165)-.036, r=.02), ((-.05, .56), (0, .40), (.12, .30)), .0046, 9000)
    half('ACHSE_V_spur', 'steel', lambda x, y, z: capsule(x, y, z, (-.155, 0, -.02), (-.155, .66, -.02), .013), ((-.18, -.13), (0, .69), (-.05, .01)), .004, 4000)
    ganz('GETR', 'castold', lambda x, y, z: U(I(np.hypot(y, z-.690)-T(x, (-.45, .19), (-.62, .150), (-.75, .120), (-1.25, .105)), slab(x, -1.22, -.46), r=.02), box(x, y, z, (-1.33, .06, .64), (.15, .20, .125), .035), I(np.hypot(y-.17, z-.60)-.075, slab(x, -1.52, -1.12), r=.01), I(np.hypot(y, z-.60)-.07, slab(x, -1.56, -1.40), r=.01), *[I(abs(x-c)-.010, np.hypot(y, z-.690)-.145, r=.004) for c in (-.75, -1.15)], r=.02), ((-1.58, -.44), (-.20, .30), (.46, .90)), .0052, 40000)
    ganz('GETR_welle', 'welle', lambda x, y, z: U(capsule(x, y, z, (-1.12, .17, .60), (-.17, .17, .405), .026), capsule(x, y, z, (-1.55, 0, .60), (-2.62, 0, .420), .030), *[np.hypot(np.hypot(x-c[0], y-c[1]), z-c[2])-.050 for c in ((-1.10, .17, .596), (-.20, .17, .412), (-1.60, 0, .592), (-2.60, 0, .424))], r=.012), ((-2.68, -.13), (-.06, .23), (.36, .66)), .0050, 24000)
    ganz('GETR_hebel', 'dark', lambda x, y, z: U(tube(x, y, z, [(-1.05, 0, .78), (-1.04, 0, .95), (-1.12, .02, 1.12)], .009), np.hypot(np.hypot(x+1.12, y-.02), z-1.14)-.026), ((-1.18, -1.0), (-.04, .06), (.76, 1.18)), .004, 5000)
    ganz('BREMSE', 'dark', lambda x, y, z: I(np.hypot(x, z)-.165, slab(y, -.075, .000), r=.008), ((-.18, .18), (-.09, .01), (-.18, .18)), .005, 6000)
    def felge(x, y, z):
        r = np.hypot(x, z); a = np.arctan2(z, x); p = 2*np.pi/8; u = (a+p/2) % p-p/2; f = .050-.030*clip((r-.10)/.05, 0, 1)+.020*clip((r-.165)/.03, 0, 1)
        d = I(r-.206, abs(y-f+.006)-.008, r=.004); d = S(d, I(rect(u*r, r, 0, .160, .026, .013, .010), .0-y)); return U(d, I(abs(r-.205)-.007, abs(y)-.078), np.hypot(r-.213, abs(y)-.078)-.008, r=.006)
    rad(R, .190, .216, felge); M.ao(); M.save('models/fw83')
else:
    WB, R, TR = 3.022, .419, .852
    def rahmen(x, y, z):      # vorderer und hinterer Hilfsrahmen, Federdome
        a = abs(y); d = 9.+0*(x+y+z)
        for c in (0, -WB):
            u = x-c; d = np.minimum(d, U(I(abs(a-.385)-.036, abs(u)-.34, abs(z-.380)-.034, r=.014), I(abs(abs(u)-.255)-.036, a-.40, abs(z-.380)-.030, r=.014), *[I(abs(u-s*.20)-.024, abs(a-.400)-.036, slab(z, .36, .665), r=.010) for s in (1, -1)], I(abs(u)-.225, abs(a-.400)-.024, abs(z-.650)-.026, r=.010), r=.018))
            d = np.minimum(d, U(S(I(np.hypot(u+.03, a-.600)-.098, slab(z, .985, 1.030), r=.010), np.hypot(u+.03, a-.600)-.022), *[I(np.hypot(u+.03-.075*np.cos(t), a-.600-.075*np.sin(t))-.009, slab(z, 1.02, 1.05)) for t in (.5, 2.6, 4.7)], r=.004))
        return d
    half('RAHMEN', 'alu2', rahmen, ((-WB-.38, .38), (0, .72), (.33, 1.06)), .0052, 120000)
    ganz('GETR', 'castneu', lambda x, y, z: U(*[U(box(x, y, z, (c, 0, .425), (.125, .135, .095), .045), I(np.hypot(x-c, z-.425)-.062, abs(y)-.235, r=.012), *[I(abs(x-c-k)-.005, abs(y)-.12, abs(z-.425)-.108) for k in (-.07, -.035, 0, .035, .07)], r=.014) for c in (0, -WB)], I(np.hypot(y, z-.560)-T(x, (-.48, .20), (-.62, .175), (-1.30, .125)), slab(x, -1.32, -.50), r=.03), box(x, y, z, (-1.42, .03, .52), (.13, .20, .12), .045), *[I(abs(x-c)-.007, np.hypot(y, z-.560)-.185+.11*clip(-c-.6, 0, 1)) for c in (-.62, -.78, -.94, -1.10, -1.26)], r=.014), ((-WB-.15, .14), (-.26, .26), (.30, .78)), .0054, 60000)
    ganz('GETR_welle', 'welle', lambda x, y, z: U(capsule(x, y, z, (-1.40, .13, .48), (-.10, .10, .43), .024), capsule(x, y, z, (-1.52, 0, .50), (-WB+.12, 0, .435), .028), *[np.hypot(np.hypot(x-c[0], y-c[1]), z-c[2])-.046 for c in ((-1.32, .13, .476), (-.17, .10, .433), (-1.60, 0, .497), (-WB+.17, 0, .438))], r=.012), ((-WB+.08, -.06), (-.06, .19), (.37, .56)), .0050, 24000)
    # Druckblock der Hydraulik mit Anschluessen
    ganz('PUMPE', 'pumpe', lambda x, y, z: U(box(x, y, z, (-1.95, -.24, .52), (.115, .075, .055), .012), I(np.hypot(x+1.95, y+.24)-.055, slab(z, .56, .70), r=.03), *[I(np.hypot(x+1.95-c, z-.52)-.016, abs(y+.24)-.092, r=.003) for c in (-.08, -.027, .027, .08)], r=.005), ((-2.08, -1.82), (-.35, -.13), (.45, .72)), .0038, 16000)
    # Querlenker links, Drehpunkt in (0, .400, zp), Kugelgelenk bei (0, .745, zk): als Lage im Fahrzeug gebaut
    ganz('LO', 'arm', lambda x, y, z: U(tube(x, y, z, [(.200, .405, .330), (.110, .560, .300), (.0, .745, .262)], .024), tube(x, y, z, [(-.200, .405, .330), (-.110, .560, .300), (.0, .745, .262)], .024), I(np.hypot(x, y-.60)-.075+.6*abs(z-.292), abs(z-.296)-.030, r=.008), np.hypot(np.hypot(x, y-.750), z-.262)-.036, *[I(np.hypot(y-.405, z-.330)-.034, abs(x-s*.200)-.034, r=.006) for s in (1, -1)], r=.022), ((-.25, .25), (.35, .80), (.21, .38)), .0040, 30000)
    ganz('UP', 'arm', lambda x, y, z: U(*[tube(x, y, z, [(s*.150, .425, .650), (s*.120, .60, .640), (0, .735, .618)], .017) for s in (1, -1)], np.hypot(np.hypot(x, y-.735), z-.618)-.029, *[I(np.hypot(y-.425, z-.650)-.027, abs(x-s*.150)-.028, r=.005) for s in (1, -1)], r=.018), ((-.20, .20), (.39, .78), (.58, .69)), .0038, 20000)
    ganz('NA', 'castneu', lambda x, y, z: U(tube(x, y, z, [(0, .752, .275), (.0, .775, .419), (0, .742, .605)], .030), I(np.hypot(x, z-.419)-.072, slab(y, .735, .825), r=.010), capsule(x, y, z, (0, .77, .42), (-.13, .745, .400), .018), I(np.hypot(x, z-.419)-.060, slab(y, .82, .875), r=.006), r=.022), ((-.16, .09), (.69, .89), (.23, .65)), .0038, 20000)
    ganz('NA_scheibe', 'steel', lambda x, y, z: S(I(np.hypot(x, z-.419)-.200, abs(y-.848)-.017, r=.003), I(np.hypot(x, z-.419)-.09, .5-y), I(abs(y-.848)-.005, abs((np.arctan2(z-.419, x)+9) % .16-.08)*np.hypot(x, z-.419)-.010)), ((-.21, .21), (.82, .88), (.21, .63)), .0036, 24000)
    ganz('NA_sattel', 'rot2', lambda x, y, z: I(slab(np.hypot(x, z-.419), .125, .232), abs(y-.848)-.050, abs(np.arctan2(z-.419, x)-2.75)-.46, r=.012), ((-.24, -.08), (.78, .91), (.38, .62)), .0040, 8000)
    # Federbein links: unten (0,.600,.300), oben (-.03,.600,.985)
    ganz('DAEMPF', 'daempfer', lambda x, y, z: U(I(np.hypot(x, y)-.034, slab(z, .0, .335), r=.006), I(np.hypot(x, z+.010)-.030, abs(y)-.026, r=.005), I(np.hypot(x-.030, y)-.016, slab(z, .06, .24), r=.006), r=.012), ((-.05, .06), (-.05, .05), (-.05, .35)), .0030, 16000)
    def felge(x, y, z):
        r = np.hypot(x, z); a = np.arctan2(z, x); p = 2*np.pi/7; u = (a+p/2) % p-p/2; f = .112-.030*clip((.25-r)/.18, 0, 1)**1.3; b = .021+.020*clip((r-.08)/.16, 0, 1)
        sp = S(I(abs(u)*r-b, abs(y-f+.016)-.017, r-.255, r=.006), I(abs(u)*r-b+.014, f-.010-y, slab(r, .105, .232), r=.004), r=.003); return U(sp, I(r-.072, abs(y-f+.020)-.022, r=.010), I(abs(r-.257)-.009, abs(y)-.128), np.hypot(r-.264, abs(y)-.126)-.0085, r=.006)
    rad(R, .275, .262, felge); M.ao(); M.save('models/fw25')
