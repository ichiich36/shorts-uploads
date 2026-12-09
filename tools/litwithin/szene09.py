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

FLOOR = 1600
EYE = [(lerp(520, 800, i/4), lerp(1205, 1345, i/4)) for i in range(5)]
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
    img += (np.exp(-(((xx-560)/300)**2 + ((yy-1620)/60)**2)) * .10)[..., None] * MID   # Schuhschatten-Halo
    img[1040:] += .012
def shoe(img, lit):
    def up(d, s):
        pts = [(150, 1520), (140, 1330), (175, 1180), (250, 1130), (420, 1150), (470, 1170)] + [EYE[i] for i in range(5)] + [(900, 1380), (985, 1440), (1010, 1520)]
        d.polygon(sc_pts(pts, s), fill=255)
    um = mask(up)
    solid(img, um, MID, lit*.8, light=(.5, -1), base=.03)
    # Sohle (hell, dick)
    sm = mask(lambda d, s: d.rounded_rectangle([130*s, 1505*s, 1030*s, 1585*s], int(36*s), fill=255))
    solid(img, sm, WHITE, lit, light=(.3, -1), base=.08)
    # Nahtlinien + Zehenkappe + Swoosh-freie Streifen
    line(img, lambda d, s: (d.arc([700*s, 1330*s, 1060*s, 1640*s], 200, 290, fill=255, width=int(5*s)),
                            d.line(sc_pts([(170, 1450), (430, 1420), (700, 1470)], s), fill=255, width=int(5*s)),
                            d.line(sc_pts([(175, 1200), (330, 1390), (360, 1500)], s), fill=255, width=int(4*s))), MID, .4*lit+.1)
    # Zunge
    tm = mask(lambda d, s: d.polygon(sc_pts([(440, 1170), (470, 1060), (560, 1050), (600, 1180)], s), fill=255))
    solid(img, tm*(1-um), MID, lit*.7, light=(.5, -1), base=.03)
    # Oesen
    line(img, lambda d, s: [d.ellipse([(x-11)*s, (y-11)*s, (x+11)*s, (y+11)*s], outline=255, width=int(4*s)) for x, y in EYE], WHITE, .6)
KNEE = (340, 780)
def leg(img, lit):
    def f(d, s):
        cap(d, s, (330, 1130), KNEE, 120)                    # Schienbein (Hose)
        cap(d, s, KNEE, (-260, 700), 140)                    # Oberschenkel nach hinten
        d.rounded_rectangle([190*s, 1070*s, 480*s, 1190*s], int(55*s), fill=255)   # Bund am Knoechel
    m = mask(f)
    solid(img, m, lerp(COLD, MID, .5).astype(np.float32), .35 + lit*.4, light=(.9, -.8), base=.04)
    # Hosenfalten + Saum als Details auf der Flaeche
    line(img, lambda d, s: (d.arc([200*s, 1040*s, 480*s, 1110*s], 10, 170, fill=255, width=int(4*s)),
                            d.arc([250*s, 840*s, 430*s, 900*s], 20, 160, fill=255, width=int(3*s))), MID, .25)
    return m
def laces(img, tight, hl, hr, loop):
    def f(d, s):
        # Kreuzschnuerung
        for i in range(4):
            a, b = EYE[i+1], EYE[i]
            d.line([((a[0]-14)*s, (a[1]+18)*s), ((b[0]+16)*s, (b[1]-16)*s)], fill=255, width=int(7*s))
            d.line([((a[0]+14)*s, (a[1]-12)*s), ((b[0]-14)*s, (b[1]+20)*s)], fill=255, width=int(7*s))
        top = EYE[0]
        for hnd, side in ((hl, -1), (hr, 1)):
            sag = (1-tight) * 50
            c = ((top[0]+hnd[0])/2 + side*20, (top[1]+hnd[1])/2 + sag)
            d.line(sc_pts(qbez(top, c, hnd), s), fill=255, width=int(8*s), joint="curve")
        if loop > 0:
            for side in (-1, 1):
                rx, ry = 70*loop, 46*loop
                d.ellipse([(top[0]+side*(rx+5)-rx)*s, (top[1]-30-ry)*s, (top[0]+side*(rx+5)+rx)*s, (top[1]-30+ry)*s], outline=255, width=int(8*s))
    return mask(f)
def taper(d, s, a, b, ra, rb):
    ang = math.atan2(b[1]-a[1], b[0]-a[0]); px, py = -math.sin(ang), math.cos(ang)
    d.polygon(sc_pts([(a[0]+px*ra, a[1]+py*ra), (b[0]+px*rb, b[1]+py*rb), (b[0]-px*rb, b[1]-py*rb), (a[0]-px*ra, a[1]-py*ra)], s), fill=255)
    for p, r in ((a, ra), (b, rb)): d.ellipse([(p[0]-r)*s, (p[1]-r)*s, (p[0]+r)*s, (p[1]+r)*s], fill=255)
def arm(p, elbow, shoulder, side):
    def f(d, s):
        taper(d, s, shoulder, elbow, 78, 58)                 # Oberarm
        taper(d, s, elbow, p, 56, 44)                        # Unterarm
        ang = math.atan2(p[1]-elbow[1], p[0]-elbow[0]); ca, sa = math.cos(ang), math.sin(ang)
        d.polygon(sc_pts(ell(p[0]+ca*45, p[1]+sa*45, 72, 58, ang), s), fill=255)        # Faust
        px, py = -sa*side, ca*side
        for i in range(4):
            o = (i-1.5)*26
            q = (p[0]+ca*95 - sa*o, p[1]+sa*95 + ca*o)
            cap(d, s, q, (q[0]+px*14, q[1]+py*14), 17)      # Fingerknoechel
        cap(d, s, (p[0]+ca*30-px*50, p[1]+sa*30-py*50), (p[0]+ca*90-px*30, p[1]+sa*90-py*30), 17)   # Daumen
    return mask(f)
def sleeve(elbow, shoulder):
    return mask(lambda d, s: taper(d, s, shoulder, ((shoulder[0]*2+elbow[0])/3, (shoulder[1]*2+elbow[1])/3), 86, 80))

def render(fi):
    T = fi / FPS
    rng = np.random.default_rng(fi)
    lit = lerp(.35, .7, ease((T-.9)/1.0))
    img = np.zeros((H, W, 3), np.float32); background(img, T)
    # Bewegung: Phase 1 festziehen (0-1.15), Phase 2 Schleife (1.2-2.3)
    p1 = eout(T/1.05); top = EYE[0]
    if T < 1.2:
        hl = (lerp(470, 360, p1), lerp(1110, 1010, p1)); hr = (lerp(560, 690, p1), lerp(1100, 1020, p1))
        tight = ease((T-.55)/.45); loop = 0
    else:
        p2 = ease((T-1.25)/.45); p3 = eout((T-1.75)/.3)
        hl = (lerp(lerp(360, 450, p2), 340, p3), lerp(lerp(1010, 1080, p2), 1030, p3))
        hr = (lerp(lerp(690, 600, p2), 720, p3), lerp(lerp(1020, 1080, p2), 1040, p3))
        tight = lerp(.4, 1.0, p3); loop = lerp(.3, 1.0, ease((T-1.3)/.4)) * lerp(1, .8, p3)
    snap = max(math.exp(-max(T-1.0, 0)*12) * (T > 1.0), math.exp(-max(T-2.05, 0)*12) * (T > 2.05))
    leg(img, lit)
    shoe(img, lit)
    lm = laces(img, tight, hl, hr, loop)
    img += glow(lm, (0, 3, 12, 40), (1, .6, .35, .2))[..., None] * WHITE * (.55 + 1.2*snap)
    # hinterer Arm (rechte Hand), dann vorderer Arm (linke Hand)
    SKIN = lerp(MID, GOLD, .35).astype(np.float32)
    for hand_p, el, shd, side, k in ((hr, (300+.3*(hr[0]-690), 930+.3*(hr[1]-1020)), (-60, 560), 1, .85), (hl, (110+.3*(hl[0]-360), 1000+.3*(hl[1]-1010)), (-220, 640), -1, 1.0)):
        am = arm(hand_p, el, shd, side)
        solid(img, am, SKIN, (.55 + .4*lit)*k, light=(.6, -1), base=.07)
        sl = sleeve(el, shd)
        solid(img, sl, lerp(COLD, MID, .5).astype(np.float32), (.3 + lit*.4)*k, light=(.6, -1), base=.04)
    img += snap * .12 * GOLD
    z = lerp(1.0, 1.08, ease(T/DUR)) + .015*snap
    dx = 6*math.sin(T*1.7) + 8*snap*math.sin(T*70)
    img = camera(img, z, 560 + dx, 1080, rot=.8*math.sin(T*1.1))
    img = caption(img, T, "IT LACES YOUR SHOES ANYWAY.", .38, 1.74, {"ANYWAY."}, size=100, lines=[3, 2])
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
