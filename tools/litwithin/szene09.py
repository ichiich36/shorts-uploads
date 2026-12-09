# Test Szene 9 neu: "IT LACES YOUR SHOES ANYWAY." – Nahaufnahme Haende binden Schuh
import sys, math, numpy as np
from lib import *
DUR = 2.3
MID = lerp(COLD, GOLD, .45).astype(np.float32)
def sc_pts(p, s): return [(x*s, y*s) for x, y in p]
def ell(cx, cy, rx, ry, a, n=40):
    ca, sa = math.cos(a), math.sin(a)
    return [(cx + rx*math.cos(t)*ca - ry*math.sin(t)*sa, cy + rx*math.cos(t)*sa + ry*math.sin(t)*ca) for t in np.linspace(0, 2*math.pi, n)]
def qbez(a, c, b, n=24):
    return [((1-t)**2*a[0]+2*(1-t)*t*c[0]+t*t*b[0], (1-t)**2*a[1]+2*(1-t)*t*c[1]+t*t*b[1]) for t in np.linspace(0, 1, n)]

PX = 21.0                                   # Pixel pro Zentimeter (Massstab fuer ALLES im Bild)
FLOOR = 1500
EYE = [(lerp(455, 660, i/4), lerp(1318, 1392, i/4)) for i in range(5)]
def background(img, T):
    img += .012
    # warmes Licht unter der Haustuer hinten
    img += (np.exp(-(((yy-1010)/22)**2)) * np.exp(-((xx-560)/520)**2) * .25)[..., None] * GOLD
    img += (np.exp(-(((yy-1050)/160)**2)) * np.exp(-((xx-560)/600)**2) * .05)[..., None] * GOLD
    # Dielenboden in Perspektive
    def planks(d, s):
        vx, vy = 540, 700
        for i in range(-9, 10):
            d.line([((vx + i*60)*s, 1040*s), ((vx + i*260)*s, H*s)], fill=255, width=int(3*s))
        d.line([(0, 1040*s), (W*s, 1040*s)], fill=255, width=int(3*s))
    # Lichtpfuetze der Tuer auf dem Boden
    img += (np.exp(-(((xx-560)/520)**2 + ((yy-1150)/260)**2)) * .07 * (yy > 1040))[..., None] * GOLD
    img += (np.exp(-(((xx-530)/330)**2 + ((yy-1510)/45)**2)) * .10)[..., None] * MID   # Schuhschatten-Halo
    img[1040:] += .012
def shoe(img, lit):
    # Laufschuh 28 cm lang (230..830), Ferse 9 cm hoch, Sohle 3 cm
    def up(d, s):
        pts = [(240, 1440), (226, 1360), (245, 1300), (300, 1288), (430, 1298)] + EYE + [(720, 1405), (800, 1428), (838, 1462), (835, 1445)]
        d.polygon(sc_pts(pts, s), fill=255)
    um = mask(up)
    solid(img, um, MID, lit*.8, light=(.5, -1), base=.03)
    tm = mask(lambda d, s: d.polygon(sc_pts([(432, 1300), (445, 1252), (505, 1248), (520, 1316)], s), fill=255))
    solid(img, tm, MID, lit*.7, light=(.5, -1), base=.03)
    sm = mask(lambda d, s: d.rounded_rectangle([220*s, 1436*s, 848*s, 1500*s], int(30*s), fill=255))
    solid(img, sm, WHITE, lit, light=(.3, -1), base=.08)
    line(img, lambda d, s: (d.arc([640*s, 1370*s, 880*s, 1540*s], 200, 290, fill=255, width=int(4*s)),
                            d.line(sc_pts([(250, 1405), (420, 1390), (600, 1420)], s), fill=255, width=int(4*s)),
                            d.line(sc_pts([(250, 1315), (340, 1400), (350, 1436)], s), fill=255, width=int(3*s))), MID, .4*lit+.1)
    line(img, lambda d, s: [d.ellipse([(x-7)*s, (y-7)*s, (x+7)*s, (y+7)*s], outline=255, width=int(3*s)) for x, y in EYE], WHITE, .6)
KNEE = (315, 560)
def leg(img, lit):
    # Knoechel 8 cm breit (r 85), Wade 11 cm (r 118), Knie ~10 cm; Unterschenkel ~ 37 cm bis Kniemitte
    def f(d, s):
        taper(d, s, (365, 1290), (340, 950), 88, 120)
        taper(d, s, (340, 950), KNEE, 120, 110)
        taper(d, s, KNEE, (-330, 470), 112, 140)                 # Oberschenkel nach hinten
        d.rounded_rectangle([272*s, 1262*s, 458*s, 1318*s], int(26*s), fill=255)   # Bund am Knoechel
    m = mask(f)
    solid(img, m, lerp(COLD, MID, .5).astype(np.float32), .35 + lit*.4, light=(.9, -.8), base=.04)
    line(img, lambda d, s: (d.arc([280*s, 1240*s, 450*s, 1290*s], 10, 170, fill=255, width=int(3*s)),
                            d.arc([250*s, 760*s, 420*s, 820*s], 20, 160, fill=255, width=int(3*s))), MID, .25)
    return m
def laces(img, tight, hl, hr, loop):
    def f(d, s):
        # Kreuzschnuerung
        for i in range(4):
            a, b = EYE[i+1], EYE[i]
            d.line([((a[0]-14)*s, (a[1]+18)*s), ((b[0]+16)*s, (b[1]-16)*s)], fill=255, width=int(9*s))
            d.line([((a[0]+8)*s, (a[1]-7)*s), ((b[0]-8)*s, (b[1]+11)*s)], fill=255, width=int(8*s))
        top = EYE[0]
        for hnd, side in ((hl, -1), (hr, 1)):
            sag = (1-tight) * 30
            c = ((top[0]+hnd[0])/2 + side*20, (top[1]+hnd[1])/2 + sag)
            d.line(sc_pts(qbez(top, c, hnd), s), fill=255, width=int(9*s), joint="curve")
        if loop > 0:
            for side in (-1, 1):
                rx, ry = 42*loop, 26*loop
                d.ellipse([(top[0]+side*(rx+5)-rx)*s, (top[1]-30-ry)*s, (top[0]+side*(rx+5)+rx)*s, (top[1]-30+ry)*s], outline=255, width=int(8*s))
    return mask(f)
def taper(d, s, a, b, ra, rb):
    ang = math.atan2(b[1]-a[1], b[0]-a[0]); px, py = -math.sin(ang), math.cos(ang)
    d.polygon(sc_pts([(a[0]+px*ra, a[1]+py*ra), (b[0]+px*rb, b[1]+py*rb), (b[0]-px*rb, b[1]-py*rb), (a[0]-px*ra, a[1]-py*ra)], s), fill=255)
    for p, r in ((a, ra), (b, rb)): d.ellipse([(p[0]-r)*s, (p[1]-r)*s, (p[0]+r)*s, (p[1]+r)*s], fill=255)
def arm(p, elbow, shoulder, side):
    """p = Greifpunkt (Schnuersenkel zwischen Daumen und Zeigefinger)"""
    ang = math.atan2(p[1]-elbow[1], p[0]-elbow[0]); ca, sa = math.cos(ang), math.sin(ang)
    px, py = -sa*side, ca*side
    c = (p[0]-ca*75, p[1]-sa*75)                      # Faustmitte
    wr = (c[0]-ca*95, c[1]-sa*95)                     # Handgelenk
    def f(d, s):
        taper(d, s, shoulder, elbow, 100, 88)                     # Oberarm
        taper(d, s, elbow, wr, 84, 64)                            # Unterarm 26 cm
        d.polygon(sc_pts(ell(c[0], c[1], 108, 92, ang), s), fill=255)     # Faust ~10x9 cm
        for i in range(4):
            o = (i-1.5)*40
            q = (c[0]+ca*85 + px*o*.15 - sa*o*.0, c[1]+sa*85 + py*o*.15)
            q = (c[0]+ca*80 + (-sa)*o, c[1]+sa*80 + ca*o)
            d.ellipse([(q[0]-26)*s, (q[1]-26)*s, (q[0]+26)*s, (q[1]+26)*s], fill=255)   # Fingerknoechel
        cap(d, s, (c[0]-px*70, c[1]-py*70), (p[0]-px*25, p[1]-py*25), 24)               # Daumen drueckt auf den Senkel
    return mask(f)
def sleeve(elbow, shoulder):
    return mask(lambda d, s: taper(d, s, shoulder, ((shoulder[0]*2+elbow[0])/3, (shoulder[1]*2+elbow[1])/3), 112, 106))

def render(fi):
    T = fi / FPS
    rng = np.random.default_rng(fi)
    lit = lerp(.35, .7, ease((T-.9)/1.0))
    img = np.zeros((H, W, 3), np.float32); background(img, T)
    # Bewegung: Phase 1 festziehen (0-1.15), Phase 2 Schleife (1.2-2.3)
    p1 = eout(T/1.05); top = EYE[0]
    if T < 1.2:
        hl = (lerp(420, 330, p1), lerp(1255, 1150, p1)); hr = (lerp(500, 610, p1), lerp(1250, 1150, p1))
        tight = ease((T-.55)/.45); loop = 0
    else:
        p2 = ease((T-1.25)/.45); p3 = eout((T-1.75)/.3)
        hl = (lerp(lerp(330, 400, p2), 310, p3), lerp(lerp(1150, 1220, p2), 1170, p3))
        hr = (lerp(lerp(610, 520, p2), 630, p3), lerp(lerp(1150, 1220, p2), 1170, p3))
        tight = lerp(.4, 1.0, p3); loop = lerp(.3, 1.0, ease((T-1.3)/.4)) * lerp(1, .8, p3)
    snap = max(math.exp(-max(T-1.0, 0)*12) * (T > 1.0), math.exp(-max(T-2.05, 0)*12) * (T > 2.05))
    leg(img, lit)
    shoe(img, lit)
    lm = laces(img, tight, hl, hr, loop)
    img += glow(lm, (0, 3, 12, 40), (1, .6, .35, .2))[..., None] * WHITE * (.55 + 1.2*snap)
    # hinterer Arm (rechte Hand), dann vorderer Arm (linke Hand)
    SKIN = lerp(MID, GOLD, .35).astype(np.float32)
    for hand_p, el, shd, side, k in ((hr, (180+.3*(hr[0]-610), 800+.3*(hr[1]-1150)), (-250, 520), 1, .85), (hl, (-20+.3*(hl[0]-330), 860+.3*(hl[1]-1150)), (-420, 560), -1, 1.0)):
        am = arm(hand_p, el, shd, side)
        solid(img, am, SKIN, (.55 + .4*lit)*k, light=(.6, -1), base=.07)
        sl = sleeve(el, shd)
        solid(img, sl, lerp(COLD, MID, .5).astype(np.float32), (.3 + lit*.4)*k, light=(.6, -1), base=.04)
    img += snap * .12 * GOLD
    z = lerp(1.25, 1.35, ease(T/DUR)) + .015*snap
    dx = 6*math.sin(T*1.7) + 8*snap*math.sin(T*70)
    img = camera(img, z, 530 + dx, 1170, rot=.8*math.sin(T*1.1))
    img = caption(img, T, "IT LACES YOUR SHOES ANYWAY.", .38, 1.74, {"ANYWAY."}, size=100, lines=[3, 2], top=1580)
    return out_frame(img, rng)
if __name__ == "__main__":
    import subprocess
    out = sys.argv[1]; frames = [int(a) for a in sys.argv[2:]]
    if frames:
        from PIL import Image
        for f in frames: Image.fromarray(render(f)).save(f"{out}_{f:03d}.png")
        sys.exit()
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
    for f in range(int(DUR*FPS)): p.stdin.write(render(f).tobytes())
    p.stdin.close(); p.wait()
