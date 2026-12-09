# Test Szene 13 neu: "THERE'S A VERSION OF YOU THAT WAKES UP AT 5." – Einstieg mit Wecker-Nahaufnahme
import sys, math, numpy as np
from PIL import ImageFont
from lib import *
DUR = 2.7; FIG = np.array([.55, .60, .72], np.float32)
DIG = ImageFont.truetype(FONT, 250)
def ell(cx, cy, rx, ry, a, n=40):
    ca, sa = math.cos(a), math.sin(a)
    return [(cx + rx*math.cos(t)*ca - ry*math.sin(t)*sa, cy + rx*math.cos(t)*sa + ry*math.sin(t)*ca) for t in np.linspace(0, 2*math.pi, n)]
def sc_pts(p, s): return [(x*s, y*s) for x, y in p]

def clock(img, cx, cy, k, txt, on, shake, lit_d):
    w, h = 400*k, 210*k
    cx += shake
    body = mask(lambda d, s: d.rounded_rectangle([(cx-w)*s, (cy-h)*s, (cx+w)*s, (cy+h)*s], int(60*k*s), fill=255))
    solid(img, body, COLD, .45, light=(-.6, -1), base=.05)
    disp = mask(lambda d, s: d.rounded_rectangle([(cx-w+45*k)*s, (cy-h+45*k)*s, (cx+w-45*k)*s, (cy+h-45*k)*s], int(30*k*s), fill=255))
    img *= (1 - disp*.85)[..., None]
    img += (disp - blur(disp, 3)).clip(0, 1)[..., None] * COLD * .4
    f = ImageFont.truetype(FONT, int(250*k))
    def dg(d, s):
        ff = ImageFont.truetype(FONT, int(250*k*s)); d.text((cx*s, (cy+8*k)*s), txt, font=ff, fill=255, anchor="mm")
    m = mask(dg)
    img += glow(m, (0, 4, 16, 60, 160), (1, .8, .5, .35, .25))[..., None] * np.array([1, .35, .28], np.float32) * (.25 + 1.1*on) * lit_d
    # Fuesse
    fm = mask(lambda d, s: [d.rounded_rectangle([(cx+dx*w-30*k)*s, (cy+h-4)*s, (cx+dx*w+30*k)*s, (cy+h+28*k)*s], int(10*k*s), fill=255) for dx in (-.7, .7)])
    solid(img, fm, COLD, .4, light=(-.6, -1), base=.05)
    return m

def ring_arcs(img, cx, cy, k, t):
    def f(d, s):
        for side in (-1, 1):
            for i in range(3):
                r = (150 + i*70 + (t*500 % 70)) * k * 1.6
                a0 = -40 if side > 0 else 140
                d.arc([(cx-r)*s, (cy-r*.9)*s, (cx+r)*s, (cy+r*.9)*s], a0, a0+80, fill=255, width=int(7*s))
    img += glow(mask(f), (0, 4, 18, 50), (1, .6, .35, .2))[..., None] * np.array([1, .4, .3], np.float32) * .55

def bedroom_bg(img):
    img += .012
    img += (np.exp(-(((xx-840)/420)**2 + ((yy-900)/500)**2)) * .05)[..., None] * COLD

def shot_clock(T):
    img = np.zeros((H, W, 3), np.float32); bedroom_bg(img)
    ring = T >= .1
    txt = "5:00" if ring else "4:59"
    blink = 1.0 if not ring else (.55 + .45*math.cos(T*2*math.pi*4))
    flash = math.exp(-max(T-.1, 0)*7) if ring else 0
    sh = 9*math.sin(T*95) if ring else 0
    # Nachttisch
    solid(img, mask(lambda d, s: d.rectangle([-50*s, 1388*s, (W+50)*s, (H+50)*s], fill=255)), lerp(COLD, GOLD, .15), .25, light=(0, -1), base=.03)
    m = clock(img, 540, 1130, 1.15, txt, blink + flash*1.5, sh, 1.0)
    # Spiegelung auf dem Tisch
    refl = blur(np.flipud(img[870:1390]), 40) * .12
    img[1392:1392+refl.shape[0]] += refl[:H-1392] * np.linspace(1, 0, min(refl.shape[0], H-1392))[:, None, None]
    if ring: ring_arcs(img, 540, 1130, 1.0, T)
    img += flash * .25 * np.array([1, .5, .4], np.float32)
    z = lerp(1.05, 1.22, eout(T/.95))
    return camera(img, z, 540, 1180, rot=.6*sh/9)

def hand(img, wrist, ang, lit, spread=1.0, k=1.0):
    ca, sa = math.cos(ang), math.sin(ang); px, py = -sa, ca
    def f(d, s):
        back = (wrist[0]-ca*900, wrist[1]-sa*900)
        cap(d, s, back, wrist, 46*k)                                   # Unterarm
        pc = (wrist[0]+ca*80*k, wrist[1]+sa*80*k)
        d.polygon(sc_pts(ell(pc[0], pc[1], 88*k, 70*k, ang), s), fill=255)  # Handflaeche
        for i, o in enumerate((-1.5, -.5, .5, 1.5)):
            L = (78, 92, 88, 70)[i]*k
            a = (pc[0]+ca*70*k+px*o*30*spread*k, pc[1]+sa*70*k+py*o*30*spread*k)
            b = (a[0]+ca*L+px*o*8*k, a[1]+sa*L+py*o*8*k)
            cap(d, s, a, b, 18*k)
        a = (pc[0]-ca*10*k-px*70*k, pc[1]-sa*10*k-py*70*k); cap(d, s, a, (a[0]+ca*60*k-px*40*k, a[1]+sa*60*k-py*40*k), 20*k)
    solid(img, mask(f), FIG, lit, light=(.7, -1), base=.06)

def shot_slam(T):
    t = T - .95
    img = np.zeros((H, W, 3), np.float32); bedroom_bg(img)
    hit = .22
    solid(img, mask(lambda d, s: d.rectangle([-50*s, 1518*s, (W+50)*s, (H+50)*s], fill=255)), lerp(COLD, GOLD, .15), .25, light=(0, -1), base=.03)
    ringing = t < hit
    txt = "5:00"
    blink = (.55 + .45*math.cos(T*2*math.pi*4)) if ringing else .7
    sh = 6*math.sin(T*95) if ringing else 0
    squash = 0 if ringing else 14*math.exp(-(t-hit)*18)
    clock(img, 640, 1400 + squash, .62, txt, blink, sh, 1.0)
    if ringing: ring_arcs(img, 640, 1400, .58, T)
    p = ein(t/hit)
    wrist = (lerp(-60, 300, p), lerp(560, 1060, p) + (squash*.8 if not ringing else 0))
    hand(img, wrist, math.radians(lerp(55, 32, p)), .65, k=1.75)
    if not ringing:
        e = math.exp(-(t-hit)*10)
        img += e * .18 * COLD
    z = 1.0 + (0 if ringing else .04*math.exp(-(t-hit)*8))
    return camera(img, z, 540, 1250, rot=(0 if ringing else 1.2*math.exp(-(t-hit)*10)*math.sin((t-hit)*60)))

def shot_bed(T):
    t = T - 1.6
    img = np.zeros((H, W, 3), np.float32); img += .01
    DY = 120                                   # ganze Szene tiefer: Kopf bleibt unter dem Text
    FL = 1600 + DY
    WALL = lerp(COLD, WHITE, .3)
    # Wand leicht beleuchtet
    img += (np.exp(-(((xx-800)/450)**2 + ((yy-(900+DY))/420)**2)) * .035)[..., None] * COLD
    # Fenster: leuchtende Scheiben, gefuellter Rahmen
    wx0, wy0, wx1, wy1 = 640, 700+DY, 960, 1120+DY
    pane = ((xx > wx0) & (xx < wx1) & (yy > wy0) & (yy < wy1)).astype(np.float32)
    img += blur(pane, 90)[..., None] * COLD * .30
    img += (pane*(.12 + .16*np.exp(-(((xx-880)/110)**2 + ((yy-(800+DY))/90)**2))))[..., None] * COLD
    cxw, cyw = (wx0+wx1)/2, (wy0+wy1)/2
    fr = mask(lambda d, s: (d.rectangle([(wx0-22)*s, (wy0-22)*s, (wx1+22)*s, (wy1+22)*s], fill=255), d.rectangle([wx0*s, wy0*s, wx1*s, wy1*s], fill=0),
                            d.rectangle([(cxw-11)*s, wy0*s, (cxw+11)*s, wy1*s], fill=255), d.rectangle([wx0*s, (cyw-11)*s, wx1*s, (cyw+11)*s], fill=255),
                            d.rectangle([(wx0-40)*s, (wy1+14)*s, (wx1+40)*s, (wy1+40)*s], fill=255)))
    solid(img, fr, WALL, .35, light=(-.5, -1), base=.04)
    # Lichtkegel
    beam = mask(lambda d, s: d.polygon(sc_pts([(wx0, wy1), (wx1, wy1), (760, FL+300), (120, FL+300)], s), fill=255))
    img += blur(beam, 40)[..., None] * COLD * .08
    # Boden (gefuellt)
    solid(img, mask(lambda d, s: d.rectangle([-50*s, FL*s, (W+50)*s, (H+50)*s], fill=255)), WALL, .15, light=(0, -1), base=.02)
    img += (beam * (yy > FL))[..., None] * COLD * .06
    # Bett: Kopfteil, Beine, Rahmen, Matratze, Kissen – alles gefuellt, von hinten nach vorne
    BED = lerp(COLD, WHITE, .2)
    solid(img, mask(lambda d, s: d.rounded_rectangle([20*s, (930+DY)*s, 110*s, FL*s], int(22*s), fill=255)), BED, .35, light=(.8, -1), base=.04)
    solid(img, mask(lambda d, s: [d.rectangle([x*s, (1460+DY)*s, (x+34)*s, FL*s], fill=255) for x in (120,)]), BED, .3, light=(.8, -1), base=.04)
    solid(img, mask(lambda d, s: d.rounded_rectangle([100*s, (1420+DY)*s, 1400*s, (1470+DY)*s], int(12*s), fill=255)), BED, .35, light=(.8, -1), base=.04)
    solid(img, mask(lambda d, s: d.rounded_rectangle([105*s, (1330+DY)*s, 1400*s, (1430+DY)*s], int(30*s), fill=255)), WHITE, .3, light=(.8, -1), base=.04)
    solid(img, mask(lambda d, s: d.polygon(sc_pts(ell(230, 1300+DY, 105, 46, -.08), s), fill=255)), WHITE, .35, light=(.8, -1), base=.05)
    # Figur richtet sich auf
    p = ease(t/.65); br = .012*math.sin(t*7) * (t > .65)
    th = math.radians(lerp(170, 78, p) + br*60)
    hip = (450, 1300+DY); L = 330
    sh = (hip[0] + L*math.cos(th), hip[1] - L*math.sin(th))
    ha = th - math.radians(lerp(0, 50, p))
    head = (sh[0] + 115*math.cos(ha), sh[1] - 115*math.sin(ha))
    hand_t = (lerp(490, 630, p), lerp(1300, 1250, p)+DY)
    def body(d, s):
        cap(d, s, hip, sh, 66)
        cap(d, s, sh, ((sh[0]+head[0])/2, (sh[1]+head[1])/2), 30)
        d.polygon(sc_pts(ell(head[0], head[1], 66, 76, -th+math.pi/2), s), fill=255)
        el = ((sh[0]+hand_t[0])/2 - 20*p, (sh[1]+hand_t[1])/2 + 60*p)
        cap(d, s, sh, el, 30); cap(d, s, el, hand_t, 26)
    solid(img, mask(body), FIG, .22, light=(1, -.3), base=.04)
    def blanket(d, s):
        pts = [(350, 1340+DY)] + [(350 + i*14, 1340+DY - 115*math.sin(min(i/24, 1)*math.pi/2) + 70*max(0, (i-30)/20)**1.2 - (35*math.exp(-((i-38)/7)**2))) for i in range(0, 51)] + [(1400, 1300+DY), (1400, 1440+DY), (350, 1440+DY)]
        d.polygon(sc_pts(pts, s), fill=255)
    solid(img, mask(blanket), COLD, .35, light=(.8, -1), base=.05)
    z = lerp(1.0, 1.06, ease(t/1.1))
    return camera(img, z, 560, 1150)

def render(fi):
    T = fi / FPS
    if T < .95: img = shot_clock(T)
    elif T < 1.6: img = shot_slam(T)
    else: img = shot_bed(T)
    img = caption(img, T, "THERE'S A VERSION OF YOU THAT WAKES UP AT 5.", .2, 2.36, {"5."}, size=90, lines=[3, 4, 3])
    return out_frame(img, np.random.default_rng(fi))

if __name__ == "__main__":
    import subprocess
    out = sys.argv[1]
    frames = [int(a) for a in sys.argv[2:]]
    if frames:
        from PIL import Image
        for f in frames: Image.fromarray(render(f)).save(f"{out}_{f:03d}.png")
        sys.exit()
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
    for f in range(int(DUR*FPS)): p.stdin.write(render(f).tobytes())
    p.stdin.close(); p.wait()
