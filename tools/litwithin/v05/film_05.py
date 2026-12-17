# Motivations-Short 05 "Your comfort zone is a cage" (~23 s). Neuer Standard (lib.py: solid(), gefuellte Objekte, Metaphern).
# Bilder: Kaefig, dessen Tuer nie verschlossen war; Sonne/Mond-Zyklus; Gitter werden dicker; ein Schritt hinaus ins Licht.
import json, sys, os, math, subprocess
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from lib import *

TIM = json.load(open(sys.argv[1] if len(sys.argv) > 1 and sys.argv[1].endswith(".json") else os.path.join(HERE, "timing_05.json")))
OFF = TIM["offset"]; SEGS = TIM["segments"]
for s in SEGS: s["T0"] = s["v0"] + OFF; s["T1"] = s["v1"] + OFF
for i, s in enumerate(SEGS):
    s["E"] = SEGS[i + 1]["T0"] - .12 if i + 1 < len(SEGS) else s["T1"] + 1.6
DUR = SEGS[-1]["E"] + .1
def S(key): return next(s for s in SEGS if s["key"] == key)

FIG = np.array([.58, .64, .78], np.float32)
SKIN = np.array([1.0, .80, .62], np.float32)
BAR = lerp(COLD, WHITE, .3).astype(np.float32)
LANT = np.array([1.0, .72, .38], np.float32)
FLOOR, CT, CX0, CX1 = 1560, 700, 140, 940       # Boden, Kaefigdach, Kaefig links/rechts
def sc_pts(p, s): return [(x*s, y*s) for x, y in p]
def ell(cx, cy, rx, ry, a=0, n=40):
    ca, sa = math.cos(a), math.sin(a)
    return [(cx + rx*math.cos(t)*ca - ry*math.sin(t)*sa, cy + rx*math.cos(t)*sa + ry*math.sin(t)*ca) for t in np.linspace(0, 2*math.pi, n)]
def rect_m(x0, y0, x1, y1, r=0):
    return mask(lambda d, s: d.rounded_rectangle([x0*s, y0*s, x1*s, y1*s], int(r*s), fill=255) if r else d.rectangle([x0*s, y0*s, x1*s, y1*s], fill=255))
def lt(a, b, k): return lerp(a, b, k)

# ------------------------------------------------ Posen (Gelenke relativ zur Huefte, Boden = Huefte + 160)
POSES = {
 "stand": dict(hip=(0, -160), neck=(6, -170), head=(16, -224), sh=(6, -142), eL=(-46, -72), hL=(-52, 10), eR=(60, -68), hR=(70, 10), kL=(-50, 80), fL=(-62, 160), kR=(40, 82), fR=(56, 160)),
 "sit":   dict(hip=(0, -100), neck=(14, -168), head=(30, -220), sh=(12, -142), eL=(40, -66), hL=(72, -14), eR=(52, -64), hR=(84, -12), kL=(74, -6), fL=(70, 100), kR=(84, -2), fR=(84, 100)),
 "slump": dict(hip=(0, -100), neck=(40, -140), head=(70, -176), sh=(30, -122), eL=(54, -60), hL=(70, 0), eR=(64, -56), hR=(80, 4), kL=(74, -6), fL=(70, 100), kR=(84, -2), fR=(84, 100)),
 "lie":   dict(hip=(0, -26), neck=(-170, -30), head=(-226, -36), sh=(-150, -30), eL=(-100, -14), hL=(-46, -10), eR=(-96, -20), hR=(-40, -18), kL=(92, -24), fL=(182, -14), kR=(96, -30), fR=(186, -20)),
 "walkA": dict(hip=(0, -160), neck=(12, -170), head=(20, -224), sh=(10, -142), eL=(-24, -74), hL=(-40, 4), eR=(40, -74), hR=(64, 0), kL=(-30, 82), fL=(-60, 160), kR=(36, 78), fR=(52, 160)),
 "walkB": dict(hip=(0, -164), neck=(12, -172), head=(20, -226), sh=(10, -144), eL=(36, -74), hL=(60, 0), eR=(-20, -74), hR=(-36, 4), kL=(36, 78), fL=(52, 162), kR=(-30, 82), fR=(-60, 162)),
 "stepA": dict(hip=(0, -160), neck=(16, -170), head=(26, -224), sh=(14, -142), eL=(-20, -76), hL=(-34, 0), eR=(46, -80), hR=(74, -20), kL=(-20, 82), fL=(-40, 160), kR=(50, 40), fR=(80, 110)),
 "arms":  dict(hip=(0, -160), neck=(0, -172), head=(0, -228), sh=(0, -144), eL=(-60, -226), hL=(-92, -312), eR=(60, -226), hR=(92, -312), kL=(-44, 80), fL=(-56, 160), kR=(44, 80), fR=(56, 160)),
}
def pmix(a, b, k):
    A, B = POSES[a] if isinstance(a, str) else a, POSES[b] if isinstance(b, str) else b
    return {j: (lerp(A[j][0], B[j][0], k), lerp(A[j][1], B[j][1], k)) for j in A}

def fig(img, P, fx, fy, sc=1.7, lit=.3, col=None, light=(1, -.3), flip=False, hand=None):
    """gefuellte Figur mit Volumen (Torso, Gliedmassen, Kopf), fx,fy = Bodenpunkt unter der Huefte"""
    col = FIG if col is None else col; sg = -1 if flip else 1
    hx, hy = fx + sg*P["hip"][0]*sc, fy + P["hip"][1]*sc
    J = lambda k: (hx + sg*P[k][0]*sc, hy + P[k][1]*sc)
    hip, sh, neck, head = (hx, hy), J("sh"), J("neck"), J("head")
    def legs(d, s):
        for k, f in (("kR", "fR"), ("kL", "fL")):
            cap(d, s, hip, J(k), 23*sc); cap(d, s, J(k), J(f), 17*sc)
            fx_, fy_ = J(f); cap(d, s, (fx_, fy_), (fx_ + sg*30*sc, fy_ + 2*sc), 11*sc)
    def torso(d, s):
        cap(d, s, hip, sh, 35*sc); cap(d, s, sh, neck, 15*sc)
        d.polygon(sc_pts(ell(head[0], head[1], 44*sc, 50*sc, 0), s), fill=255)
    def arms(d, s):
        for k, h in (("eR", "hR"), ("eL", "hL")):
            cap(d, s, sh, J(k), 16*sc); cap(d, s, J(k), J(h), 13*sc)
    solid(img, mask(legs), col * .8, lit * .8, light=light, base=.05)
    solid(img, mask(torso), col, lit, light=light, base=.05)
    solid(img, mask(arms), col, lit * .9, light=light, base=.05)
    hc = SKIN if hand is None else hand
    def hands(d, s):
        for h in ("hR", "hL"):
            x, y = J(h); d.ellipse([(x - 17*sc)*s, (y - 17*sc)*s, (x + 17*sc)*s, (y + 17*sc)*s], fill=255)
    solid(img, mask(hands), hc, .55 + lit * .5, light=light, base=.18)

# ------------------------------------------------ Raum + Kaefig
def room(img, tone=COLD, warm=0.0, sun=None):
    img += .012
    img += (np.exp(-(((xx - 540)/600)**2 + ((yy - 1150)/700)**2)) * .045)[..., None] * tone
    if warm: img += (np.exp(-(((xx - 540)/700)**2 + ((yy - 1300)/520)**2)) * .12 * warm)[..., None] * LANT
    solid(img, rect_m(-60, FLOOR, W + 60, H + 60), lerp(tone, GOLD, .12 + .25*warm).astype(np.float32), .2 + .3*warm, light=(0, -1), base=.03)
def cage(img, bw=16, lit=.45, door=0.0, n=11, tone=None, x0=CX0, x1=CX1, front=True, lock=True, lockopen=1.0):
    """Gitterkaefig von vorn. door = Tuerwinkel 0..1 (Tuer links der Mitte, scharniert am linken Rand der Tuer)."""
    tone = BAR if tone is None else tone
    xs = [lerp(x0, x1, i/(n-1)) for i in range(n)]
    hx = xs[4]; dx1 = xs[6]
    def bars(d, s, idx):
        for i in idx:
            x = xs[i]
            if i in (5,) or 4 < i < 6: pass
            cap(d, s, (x, CT + 10), (x, FLOOR - 4), bw/2)
    door_idx = [5, 6]
    solid(img, mask(lambda d, s: bars(d, s, [i for i in range(n) if i not in door_idx])), tone, lit, light=(.8, -.6), base=.05)
    # Tuer: scharniert an xs[4]; bei Winkel a werden Stab-x enger (cos) und nach vorn versetzt
    a = door * 1.25; ca = math.cos(a)
    def doorf(d, s):
        for i in door_idx:
            x = hx + (xs[i] - hx) * ca; cap(d, s, (x, CT + 10), (x + 10*math.sin(a)*(i - 4), FLOOR - 4), bw/2)
        xe = hx + (dx1 - hx) * ca
        for y in (CT + 60, FLOOR - 70): cap(d, s, (hx, y), (xe, y), bw/2.4)
    solid(img, mask(doorf), tone, lit + .1, light=(.8, -.6), base=.05)
    solid(img, rect_m(x0 - 30, CT - 12, x1 + 30, CT + 22, 10), tone, lit + .1, light=(.5, -1), base=.05)        # Dach
    solid(img, rect_m(x0 - 40, FLOOR - 8, x1 + 40, FLOOR + 34, 8), tone, lit * .8, light=(.5, -1), base=.04)  # Boden
    # Schloss: haengt offen am Riegel
    if lock:
        lx, ly = xs[6] + 6 + 26*math.sin(a), 1180
        solid(img, rect_m(lx - 30, ly, lx + 30, ly + 62, 12), lerp(GOLD, WHITE, .2).astype(np.float32), .6, light=(.6, -1), base=.06)
        def shackle(d, s):
            o = 22 * lockopen
            d.arc([(lx - 22)*s, (ly - 40 - o)*s, (lx + 22)*s, (ly + 6 - o)*s], 180, 360, fill=255, width=int(9*s))
            d.line([((lx - 22)*s, (ly - 17 - o)*s), ((lx - 22)*s, (ly - o*.1)*s)], fill=255, width=int(9*s))
            d.line([((lx + 22)*s, (ly - 17 - o)*s), ((lx + 22)*s, (ly - 8 - o)*s)], fill=255, width=int(9*s))
        img += glow(mask(shackle), (0, 3, 12), (1, .5, .3))[..., None] * lerp(GOLD, WHITE, .3) * .9
def orb2(img, x, y, r, col, k=1.0):
    r2 = (xx - x)**2 + (yy - y)**2
    img += ((np.exp(-r2/(2*(r*.35)**2)) * 1.4 + np.exp(-r2/(2*(r*1.3)**2)) * .5 + np.exp(-r2/(2*(r*4)**2)) * .12) * k)[..., None] * col
def sunmoon(img, T, t, d):
    pass

# ------------------------------------------------ Szenen
def shot_cage(T, t, d):
    img = np.zeros((H, W, 3), np.float32); room(img)
    fig(img, POSES["sit"], 540, FLOOR - 100*1.7 + 4, 1.7, .16)
    n = 11
    # Gitter schlagen nacheinander von oben ein
    for i in range(n):
        ti = .05 + i * .085; k = ein(max(0, min(1, (t - ti)/.14)))
    img_b = img
    prog = min(n, max(0, (t - .05)/.085))
    bw = 16
    # nur schon gelandete Staebe zeichnen: Kaefig mit n_sichtbar
    xs = [lerp(CX0, CX1, i/(n-1)) for i in range(n)]
    vis = [i for i in range(n) if t > .05 + i*.085]
    def bars(dd, s):
        for i in vis:
            drop = max(0, 1 - (t - (.05 + i*.085))/.12) * 520
            cap(dd, s, (xs[i], CT + 10 - drop), (xs[i], FLOOR - 4 - drop), bw/2)
    solid(img_b, mask(bars), BAR, .5, light=(.8, -.6), base=.05)
    if t > .05 + (n - 1)*.085 + .1:
        solid(img_b, rect_m(CX0 - 30, CT - 12, CX1 + 30, CT + 22, 10), BAR, .55, light=(.5, -1), base=.05)
        solid(img_b, rect_m(CX0 - 40, FLOOR - 8, CX1 + 40, FLOOR + 34, 8), BAR, .45, light=(.5, -1), base=.04)
    for i in vis:
        tt = t - (.05 + i*.085)
        if 0 < tt < .12: img_b += (math.exp(-tt*30) * .22) * COLD
    z = lerp(1.04, 1.2, eout(t/d))
    return camera(img_b, z, 540, 1180)
def shot_safe(T, t, d):
    img = np.zeros((H, W, 3), np.float32); room(img, warm=ease(t/.8))
    # Decke + Kissen, Laterne
    fig(img, POSES["lie"], 700, FLOOR - 26*1.5, 1.5, .3 + .25*ease(t/1.0), light=(-1, -.4), col=lerp(FIG, LANT, .25).astype(np.float32))
    solid(img, mask(lambda dd, s: dd.polygon(sc_pts(ell(760, FLOOR - 40, 330, 70, -.02), s), fill=255)), lerp(COLD, LANT, .5).astype(np.float32), .5, light=(-.6, -1), base=.06)
    solid(img, mask(lambda dd, s: dd.polygon(sc_pts(ell(430, FLOOR - 36, 88, 38, 0), s), fill=255)), WHITE, .5, light=(-.6, -1), base=.06)
    # Laterne links im Kaefig
    flick = .85 + .15*math.sin(T*9) + .05*math.sin(T*23)
    solid(img, rect_m(250, FLOOR - 190, 330, FLOOR - 4, 14), lerp(LANT, WHITE, .2).astype(np.float32), .7, light=(.6, -1), base=.06)
    orb2(img, 290, FLOOR - 110, 120, LANT, .85*flick)
    cage(img, 14, .22, tone=lerp(BAR, LANT, .35).astype(np.float32), lock=False)
    img += (np.exp(-(((xx - 290)/520)**2 + ((yy - (FLOOR - 110))/420)**2)) * .09 * flick)[..., None] * LANT
    z = lerp(1.08, 1.28, ease(t/d)); return camera(img, z, lerp(560, 470, ease(t/d)), 1300)
def shot_stay(T, t, d):
    img = np.zeros((H, W, 3), np.float32); room(img)
    cyc = 3; u = (t/d) * cyc; day = int(u); ph = u - day
    # Sonne zieht ueber den Himmel hinter dem Kaefig (Tag), Mond in der Nacht
    sx = lerp(130, 950, ph); sy = 1180 - 520*math.sin(math.pi*ph) + 60
    night = (ph < .12 or ph > .88)
    orb2(img, sx, sy, 90, GOLD, .9*(math.sin(math.pi*ph)**.4))
    img += (np.exp(-(((yy - 1400)/700)**2)) * .05 * math.sin(math.pi*ph))[..., None] * GOLD
    fig(img, POSES["slump"], 540, FLOOR - 100*1.7 + 4, 1.7, .16 + .0*ph)
    cage(img, 16, .42, lock=False)
    # Strichliste an der Wand: pro Tag ein Strich
    def tally(dd, s):
        for k in range(day + 1):
            x = 230 + k*34; dd.line([(x*s, 880*s), (x*s, 1010*s)], fill=255, width=int(9*s))
            if k == 3: pass
    img += glow(mask(tally), (0, 3, 10), (1, .5, .3))[..., None] * WHITE * (.7)
    z = lerp(1.0, 1.12, ease(t/d)); return camera(img, z, 540, 1180)
def shot_door(T, t, d):
    img = np.zeros((H, W, 3), np.float32); room(img)
    k = ease((t - .5)/1.6); op = k * .75
    # Licht strahlt aus dem Spalt, sobald die Tuer aufgeht
    img += (np.exp(-(((xx - 600)/(30 + 160*k))**2)) * (yy > CT) * (yy < FLOOR) * .22 * k)[..., None] * GOLD
    fig(img, POSES["slump"], 400, FLOOR - 100*1.7 + 4, 1.7, .12)
    cage(img, 16, .42, door=op, lockopen=1.0)
    img += k * .05 * GOLD
    z = lerp(1.25, 1.75, ease(t/d)); return camera(img, z, lerp(560, 640, ease(t/d)), 1230)
def shot_bars(T, t, d):
    img = np.zeros((H, W, 3), np.float32); room(img)
    k = ease(t/d); bw = lerp(16, 46, k)
    orb2(img, 540, 1200, 260, GOLD, .55)                       # das Licht draussen, durch die Gitter
    fig(img, POSES["slump"], 540, FLOOR - 100*1.7 + 4, lerp(1.7, 1.5, k), lerp(.2, .06, k))
    cage(img, bw, .45, n=11, lock=False)
    z = lerp(1.08, 1.0, ease(t/d)); return camera(img, z, 540, 1180)
def shot_step(T, t, d):
    img = np.zeros((H, W, 3), np.float32); k = ease(t/.9)
    img += .012
    # draussen: Horizont, Sonnenaufgang, goldener Weg
    img += (np.exp(-(((yy - 1280)/180)**2)) * np.exp(-((xx - 800)/520)**2) * .5 * k)[..., None] * GOLD
    orb2(img, 840, 1280 - 40*k, 130, GOLD, .9*k)
    solid(img, rect_m(-60, FLOOR, W + 60, H + 60), lerp(COLD, GOLD, .35).astype(np.float32), .3, light=(1, -.6), base=.03)
    img += (np.exp(-(((yy - 1620)/70)**2)) * np.exp(-((xx - 760)/420)**2) * .22 * k)[..., None] * GOLD
    # Kaefig links als Seitenansicht, Tuer offen
    def side(dd, s):
        for x in (90, 190, 290, 390):
            cap(dd, s, (x, CT + 10), (x, FLOOR - 4), 9)
        cap(dd, s, (470, CT + 10), (470, FLOOR - 4), 13)
    solid(img, mask(side), BAR, .4, light=(1, -.5), base=.05)
    solid(img, rect_m(40, CT - 12, 500, CT + 22, 10), BAR, .5, light=(.5, -1), base=.05)
    solid(img, rect_m(40, FLOOR - 8, 520, FLOOR + 30, 8), BAR, .4, light=(.5, -1), base=.04)
    fig(img, pmix("stand", "stepA", ease((t - 1.0)/.9)*.4), 380, FLOOR - 160*1.7, 1.7, .25 + .3*k, light=(1, -.3))
    # die Schwelle: leuchtende Linie auf dem Boden, ein Schritt vor der Figur
    img += glow(mask(lambda dd, s: dd.line([(600*s, (FLOOR - 4)*s), (600*s, (FLOOR + 36)*s)], fill=255, width=int(8*s))), (0, 4, 16), (1, .6, .35))[..., None] * GOLD * (.5 + .5*math.sin(T*5))*k
    z = lerp(1.0, 1.14, ease(t/d)); return camera(img, z, 560, 1230)
def shot_scary(T, t, d):
    img = np.zeros((H, W, 3), np.float32); img += .012
    k = ease(t/.6); st = ease((t - 1.7)/.8)
    img += (np.exp(-(((yy - 1300)/260)**2)) * np.exp(-((xx - 860)/480)**2) * .35)[..., None] * GOLD
    solid(img, rect_m(-60, 1500, W + 60, H + 60), lerp(COLD, GOLD, .3).astype(np.float32), .3, light=(1, -.6), base=.03)
    # Schwelle: leuchtende Linie, davor die Fuesse (Nahaufnahme), Zittern, dann der Schritt
    img += glow(mask(lambda dd, s: dd.line([(620*s, 1494*s), (620*s, 1900*s)], fill=255, width=int(8*s))), (0, 4, 16), (1, .6, .35))[..., None] * GOLD
    tr = (1 - st) * 7 * math.sin(T*60) * ease(t/1.0)
    def shoe(dd, s, x, lift):
        dd.rounded_rectangle([(x - 150)*s, (1500 - 90 - lift)*s, (x + 150)*s, (1500 - lift)*s], int(40*s), fill=255)
    LEG = lerp(COLD, WHITE, .1).astype(np.float32)
    bx = 270 + tr; fx = lerp(420, 700, st) + tr; fl = 150*math.sin(math.pi*st)
    def legs(dd, s):
        taper_ = lambda a, b, ra, rb: (cap(dd, s, a, b, ra))
        cap(dd, s, (bx - 20, 1410), (bx - 40, 700), 80)
        cap(dd, s, (fx - 20, 1410 - fl), (fx - 10 + 60*st, 700), 80)
    solid(img, mask(legs), LEG, .35, light=(1, -.5), base=.05)
    solid(img, mask(lambda dd, s: shoe(dd, s, bx, 0)), WHITE, .55, light=(.6, -1), base=.08)
    solid(img, mask(lambda dd, s: shoe(dd, s, fx, fl)), WHITE, .6, light=(.6, -1), base=.08)
    # Herzschlag: pulsierender Rand
    beat = max(0, math.sin(T*2*math.pi*2.2))**8 * (1 - st*.7)
    img *= 1 - .18*beat*np.clip(np.sqrt(((xx - 540)/540)**2 + ((yy - 960)/960)**2), 0, 1)[..., None]
    img += st * .1 * GOLD
    z = lerp(1.0, 1.1, ease(t/d)); return camera(img, z, 540, 1250, rot=.5*math.sin(T*40)*(1 - st))
def shot_out(T, t, d):
    img = np.zeros((H, W, 3), np.float32); k = ease(t/1.2)
    img += .012
    img += (np.exp(-(((yy - 1260)/320)**2)) * .6)[..., None] * GOLD * (.3 + .7*k)
    orb2(img, 760, 1250 - 80*k, 160, GOLD, 1.0*k)
    solid(img, rect_m(-60, FLOOR, W + 60, H + 60), lerp(COLD, GOLD, .5).astype(np.float32), .4, light=(1, -.6), base=.04)
    # Kaefig bleibt links zurueck
    def side(dd, s):
        for x in (60, 150, 240):
            cap(dd, s, (x, CT + 10), (x, FLOOR - 4), 9)
        cap(dd, s, (320, CT + 10), (320, FLOOR - 4), 13)
    solid(img, mask(side), lerp(BAR, GOLD, .25).astype(np.float32), .45, light=(1, -.5), base=.05)
    solid(img, rect_m(0, CT - 12, 350, CT + 22, 10), lerp(BAR, GOLD, .25).astype(np.float32), .5, light=(.5, -1), base=.05)
    # Figur geht hinaus, aufrecht, hell
    p = eout(t/2.0); x = lerp(420, 740, p); ph = math.sin(t*2*math.pi*1.2)
    P = pmix("walkA", "walkB", .5 + .5*ph)
    fig(img, P, x, FLOOR - 160*1.8, 1.8, .45 + .5*k, col=lerp(FIG, GOLD, .35*k).astype(np.float32), light=(1, -.3))
    flash = math.exp(-max(t - .1, 0)*5) * .35
    img += flash * GOLD
    z = lerp(1.0, 1.18, ease(t/d)); return camera(img, z, lerp(540, 600, ease(t/d)), 1220)

SHOTS = {"cage": shot_cage, "safe": shot_safe, "stay": shot_stay, "door": shot_door, "bars": shot_bars, "step": shot_step, "scary": shot_scary, "out": shot_out}
def seg_at(T):
    for i, s in enumerate(SEGS):
        if T < s["E"]: return i, s
    return len(SEGS) - 1, SEGS[-1]
def render(fi):
    T = fi / FPS
    i, s = seg_at(T)
    img = SHOTS[s["key"]](T, T - s["T0"] + .12, s["E"] - s["T0"] + .12)
    # Untertitel (alle Saetze: Wort fuer Wort, rotes Schluesselwort), Text oben in freiem Bereich
    words = s["text"].split(); size = s.get("size", 110 if len(words) <= 3 else 92)
    lines = s.get("lines") or [len(words)]
    img = caption(img, T, s["text"], s["T0"], s["T1"], set(s.get("red", [])), size=size, lines=lines, top=s.get("top", 1500 if len(s.get("lines") or [1]) < 3 else 1440))
    fade = ease((T - (DUR - .5))/.5)
    img = img * (1 - fade)
    return out_frame(img, np.random.default_rng(fi))

if __name__ == "__main__":
    mode = [a for a in sys.argv[1:] if not a.endswith(".json")]
    if mode[0] == "stills":
        os.makedirs("/tmp/l05", exist_ok=True)
        for T in map(float, mode[1:]): Image.fromarray(render(int(T * FPS))).save(f"/tmp/l05/l_{T:05.2f}.jpg", quality=90)
    elif mode[0] == "sheet":
        n = 18; Ts = [DUR * (j + .5) / n for j in range(n)]
        ims = [Image.fromarray(render(int(T * FPS))).resize((216, 384)) for T in Ts]
        m = Image.new("RGB", (216 * 9, 768)); [m.paste(im, ((j % 9) * 216, (j // 9) * 384)) for j, im in enumerate(ims)]
        m.save(mode[1])
    else:
        from multiprocessing import Pool
        n = int(DUR * FPS)
        ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                               "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p", mode[1]], stdin=subprocess.PIPE)
        with Pool(4) as pool:
            for j, fr in enumerate(pool.imap(render, range(n), chunksize=2)):
                ff.stdin.write(fr.tobytes())
                if j % 60 == 0: print(j, "/", n, flush=True)
        ff.stdin.close(); ff.wait()
