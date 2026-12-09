# Motivations-Short 04 (~26 s) "The 5 AM version of you" – Metaphern-Szenen. Baut auf filmbase.py (Video 01) auf.
import json, sys, os, math, random, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import filmbase as B
from filmbase import (W, H, FPS, FONT, GREY, ease, eout, lerp, blur, glow, draw_l, xx, yy, POSES, pose_mix,
                      figure_layer, add_figure, prop_friends, prop_dice, prop_calendar, flash_env, tonemap, camera,
                      ROOM, ROOM_FL, VOID, BOLTS, SPOT_B, SPOT_C, FEET, WX0, WX1, WY0, WY1)

TIM = json.load(open(sys.argv[1] if len(sys.argv) > 1 and sys.argv[1].endswith(".json") else os.path.join(HERE, "timing.json")))
OFF = TIM["offset"]; SEGS = TIM["segments"]           # [{key,text,v0,v1,...}] in Stimmzeit
for s in SEGS: s["T0"] = s["v0"] + OFF; s["T1"] = s["v1"] + OFF
for i, s in enumerate(SEGS):                            # Szene laeuft bis zum naechsten Satz
    s["E"] = SEGS[i + 1]["T0"] if i + 1 < len(SEGS) else s["T1"] + 1.4
DUR = SEGS[-1]["E"] + .1

# ------------------------------------------------ neue Posen
POSES.update({
 "sit":   dict(hip=(0, -100), neck=(14, -168), head=(30, -220), sh=(12, -142), eL=(40, -66), hL=(72, -14), eR=(52, -64), hR=(84, -12),
               kL=(74, -6), fL=(70, 100), kR=(84, -2), fR=(84, 100)),
 "sitUp": dict(hip=(0, -100), neck=(4, -172), head=(8, -228), sh=(4, -146), eL=(30, -80), hL=(64, -30), eR=(40, -78), hR=(76, -28),
               kL=(74, -6), fL=(70, 100), kR=(84, -2), fR=(84, 100)),
 "reach": dict(hip=(0, -162), neck=(2, -172), head=(4, -228), sh=(2, -144), eL=(-40, -76), hL=(-60, 4), eR=(40, -226), hR=(56, -306),
               kL=(-34, 82), fL=(-48, 162), kR=(34, 82), fR=(48, 162)),
 "pushUp":   dict(hip=(0, -85), neck=(-168, -70), head=(-222, -82), sh=(-150, -65), eL=(-152, 10), hL=(-154, 85), eR=(-140, 10), hR=(-140, 85),
                  kL=(95, 40), fL=(190, 85), kR=(99, 42), fR=(196, 86)),
 "pushDown": dict(hip=(0, -40), neck=(-170, -18), head=(-226, -26), sh=(-150, -15), eL=(-96, -30), hL=(-154, 40), eR=(-86, -28), hR=(-140, 40),
                  kL=(95, 20), fL=(190, 40), kR=(99, 21), fR=(196, 41)),
 "walkA": dict(hip=(0, -160), neck=(12, -170), head=(20, -224), sh=(10, -142), eL=(-24, -74), hL=(-40, 4), eR=(40, -74), hR=(64, 0),
               kL=(-30, 82), fL=(-60, 160), kR=(36, 78), fR=(52, 160)),
 "walkB": dict(hip=(0, -164), neck=(12, -172), head=(20, -226), sh=(10, -144), eL=(36, -74), hL=(60, 0), eR=(-20, -74), hR=(-36, 4),
               kL=(36, 78), fL=(52, 162), kR=(-30, 82), fR=(-60, 162)),
})

# ------------------------------------------------ neue Requisiten (grau)
def l_add(img, lay, al, col=GREY, radii=(0, 6, 20), gains=(.7, .35, .2)):
    img += (glow(lay, radii, gains) * al)[..., None] * col

def clock_layer(cx, cy, r, ang_m, ang_h):
    def f(d, s):
        d.ellipse([(cx - r) * s, (cy - r) * s, (cx + r) * s, (cy + r) * s], outline=255, width=int(8 * s))
        for k in range(12):
            a = k * math.pi / 6; r0 = r * (.78 if k % 3 else .7)
            d.line([((cx + r0 * math.sin(a)) * s, (cy - r0 * math.cos(a)) * s), ((cx + r * .9 * math.sin(a)) * s, (cy - r * .9 * math.cos(a)) * s)], fill=255, width=int(5 * s))
        for a, L, wdt in ((ang_m, .78, 7), (ang_h, .5, 10)):
            d.line([(cx * s, cy * s), ((cx + r * L * math.sin(a)) * s, (cy - r * L * math.cos(a)) * s)], fill=255, width=int(wdt * s))
        d.ellipse([(cx - 10) * s, (cy - 10) * s, (cx + 10) * s, (cy + 10) * s], fill=255)
    return draw_l(f)

def box_layer(x0, y0, x1, y1, rad=14):
    return draw_l(lambda d, s: d.rounded_rectangle([x0 * s, y0 * s, x1 * s, y1 * s], rad * s, outline=255, width=int(7 * s)))

def couch_layer(x, y):  # y = Boden
    def f(d, s):
        L = lambda pts: [(a * s, b * s) for a, b in pts]
        d.rounded_rectangle([(x - 220) * s, (y - 210) * s, (x + 220) * s, (y - 90) * s], 30 * s, outline=255, width=int(7 * s))
        d.rounded_rectangle([(x - 250) * s, (y - 110) * s, (x + 250) * s, (y - 40) * s], 22 * s, outline=255, width=int(7 * s))
        for sx in (-1, 1):
            d.rounded_rectangle([(x + sx * 250 - 30) * s, (y - 160) * s, (x + sx * 250 + 30) * s, (y - 40) * s], 22 * s, outline=255, width=int(7 * s))
            d.line([((x + sx * 210) * s, (y - 40) * s), ((x + sx * 210) * s, y * s)], fill=255, width=int(7 * s))
    return draw_l(f)

def alarm_layer(cx, cy, shake):
    dx = shake * 8 * math.sin(shake * 90)
    cx += dx
    def f(d, s):
        r = 60
        d.ellipse([(cx - r) * s, (cy - r) * s, (cx + r) * s, (cy + r) * s], outline=255, width=int(8 * s))
        for sx in (-1, 1):
            bx = cx + sx * 50; by = cy - 58
            d.pieslice([(bx - 30) * s, (by - 30) * s, (bx + 30) * s, (by + 30) * s], 180, 360, fill=255)
            d.line([((cx + sx * 40) * s, (cy + 52) * s), ((cx + sx * 56) * s, (cy + 78) * s)], fill=255, width=int(7 * s))
        d.line([(cx * s, cy * s), (cx * s, (cy - 40) * s)], fill=255, width=int(7 * s))
        d.line([(cx * s, cy * s), ((cx + 28) * s, (cy + 10) * s)], fill=255, width=int(7 * s))
        if shake > 0:
            for sx in (-1, 1):
                for k in range(3):
                    a = -math.pi / 2 + sx * (.6 + k * .35)
                    d.line([((cx + 95 * math.cos(a)) * s, (cy - 20 + 95 * math.sin(a)) * s), ((cx + 125 * math.cos(a)) * s, (cy - 20 + 125 * math.sin(a)) * s)], fill=255, width=int(6 * s))
    return draw_l(f)

def door_layer(x0, y0, x1, y1):
    return draw_l(lambda d, s: d.rectangle([x0 * s, y0 * s, x1 * s, y1 * s], outline=255, width=int(6 * s)))

def bolt_to(img, x, y_end, seed, amp):
    rnd = random.Random(seed); pts = [(x + rnd.uniform(-40, 40), 0)]; y = 0
    while y < y_end:
        y += rnd.uniform(30, 60); pts.append((x + rnd.uniform(-35, 35) * (1 - y / y_end), y))
    pts[-1] = (x, y_end)
    m = draw_l(lambda d, s: d.line([(a * s, b * s) for a, b in pts], fill=255, width=int(6 * s), joint="curve"))
    img += (glow(m, (0, 3, 14, 50), (1, .8, .5, .35)) * amp)[..., None] * np.array([.9, .95, 1.0], np.float32)

# ------------------------------------------------ Motivation als flackerndes Licht (Orb)
def orb(img, x, y, a):
    if a <= 0: return
    r2 = (xx - x) ** 2 + (yy - y) ** 2
    img += ((np.exp(-r2 / (2 * 14 ** 2)) * 1.2 + np.exp(-r2 / (2 * 60 ** 2)) * .45) * a)[..., None] * np.array([1.0, .82, .55], np.float32)

STATIC = {}
def static(key, fn):
    if key not in STATIC: STATIC[key] = fn()
    return STATIC[key]

# ------------------------------------------------ Szenen
def seg_at(T):
    for i, s in enumerate(SEGS):
        if T < s["E"]: return i, s
    return len(SEGS) - 1, SEGS[-1]

def S(key): return next(s for s in SEGS if s["key"] == key)

# ------------------------------------------------ neue Bausteine Video 04 (Metaphern)
POSES.update({
 "lie":  dict(hip=(0, -26), neck=(-170, -30), head=(-226, -36), sh=(-150, -30), eL=(-100, -14), hL=(-46, -10), eR=(-96, -20), hR=(-40, -18),
              kL=(92, -24), fL=(182, -14), kR=(96, -30), fR=(186, -20)),
 "stepA": dict(hip=(0, -160), neck=(16, -170), head=(26, -224), sh=(14, -142), eL=(-20, -76), hL=(-34, 0), eR=(46, -80), hR=(74, -20),
               kL=(-20, 82), fL=(-40, 160), kR=(50, 40), fR=(70, 100)),
})
WARM = np.array([1.0, .86, .66], np.float32)

def poly_layer(pts, width=7, closed=True):
    def f(d, s):
        P = [(a * s, b * s) for a, b in pts]
        d.line(P + ([P[0]] if closed else []), fill=255, width=int(width * s), joint="curve")
    return draw_l(f)

def text_layer(txt, cx, cy, size, font=FONT, rot=0):
    f = ImageFont.truetype(font, size)
    w = int(f.getlength(txt)) + 40; h = int(size * 1.4)
    im = Image.new("L", (w, h), 0); ImageDraw.Draw(im).text((20, 0), txt, font=f, fill=255)
    if rot: im = im.rotate(rot, Image.BICUBIC, expand=True)
    lay = np.zeros((H, W), np.float32)
    x0, y0 = int(cx - im.width / 2), int(cy - im.height / 2)
    xa, ya = max(x0, 0), max(y0, 0); xb, yb = min(x0 + im.width, W), min(y0 + im.height, H)
    if xb > xa and yb > ya: lay[ya:yb, xa:xb] = np.asarray(im, np.float32)[ya - y0:yb - y0, xa - x0:xb - x0] / 255
    return lay

def skyline():
    rnd = random.Random(4); x = -20; pts = [(-20, FEET)]
    while x < W + 40:
        w = rnd.uniform(70, 150); h = rnd.uniform(220, 620)
        pts += [(x, FEET - h), (x + w, FEET - h)]; x += w + rnd.uniform(0, 14)
    pts += [(x, FEET), (W + 40, FEET)]
    return poly_layer(pts, 5, False)

def stairs_pts(n=7, x0=120, y0=FEET, sw=130, sh=95):
    pts = [(x0 - 120, y0)]
    for i in range(n):
        x, y = x0 + i * sw, y0 - i * sh
        pts += [(x, y), (x, y - sh)]
    pts += [(x0 + n * sw + 200, y0 - n * sh)]
    return pts

def sun(img, cx, cy, r, a, col=WARM):
    d2 = (xx - cx) ** 2 + (yy - cy) ** 2
    disc = np.clip((r - np.sqrt(d2)) / 3, 0, 1) * .9
    img += ((disc + np.exp(-d2 / (2 * (r * 1.8) ** 2)) * .35 + np.exp(-d2 / (2 * (r * 5) ** 2)) * .12) * a)[..., None] * col

def chain_layer(p0, p1, n=9, broken_at=None, spread=0.0):
    def f(d, s):
        for i in range(n):
            t = (i + .5) / n
            x, y = lerp(p0[0], p1[0], t), lerp(p0[1], p1[1], t) + 18 * math.sin(t * math.pi)
            if broken_at is not None and spread > 0:
                side = -1 if t < broken_at else 1
                x += side * spread * 120 * (1 - abs(t - broken_at)); y += spread * 260 * spread * (1 - abs(t - broken_at))
            rw, rh = (22, 12) if i % 2 else (12, 22)
            d.ellipse([(x - rw) * s, (y - rh) * s, (x + rw) * s, (y + rh) * s], outline=255, width=int(5 * s))
    return draw_l(f)

def mountain_pts():
    return [(-40, FEET + 240), (160, 1460), (300, 1530), (540, 1020), (700, 1260), (820, 1160), (1120, 1580), (1120, FEET + 240)]

def render(fi):
    T = fi / FPS
    rng = np.random.default_rng(fi)
    i, sg = seg_at(T)
    k = sg["key"]; t = T - sg["T0"]; u = t / max(sg["E"] - sg["T0"], .01)
    zoom, ccx, ccy, dx, dy, whiteout = 1.0, W / 2, H / 2, 0, 0, 0.0
    if k == "version":       # Zwei Ichs: schlafendes graues Ich, leuchtendes 5-Uhr-Ich, Uhr 5:00
        img = VOID * .9
        img = add_figure(img, POSES["lie"], 330, FEET, power=.35, col=GREY * .9, alpha=.8)
        a = ease((t - .25) / .6)
        img = add_figure(img, POSES["tall"], 760, FEET, power=.9 * a + .05, alpha=max(a, .02))
        l_add(img, static("v_500", lambda: text_layer("5:00", 540, 760, 230)), .9 * ease(t / .3), WARM, (0, 4, 16, 50), (1, .6, .35, .2))
        zoom = 1.06 - .04 * ease(u); ccx, ccy = 540, 1150
    elif k == "world":       # Stadt schlaeft (dunkle Skyline, Mond), Figur rennt schon
        img = VOID * .8
        img += static("w_sky", lambda: (glow(skyline(), (0, 6, 20), (.45, .2, .1)))[..., None] * GREY)
        sun(img, 860, 700, 46, .5, np.array([.8, .85, 1.0], np.float32))
        cyc = t * 2.6; ph = abs((cyc % 1) * 2 - 1)
        p = pose_mix("runA", "runB", ease(ph)); bob = -10 * abs(math.sin(cyc * math.pi))
        fx = 150 + 760 * (t / (sg["E"] - sg["T0"]))
        img = add_figure(img, p, fx, FEET + 140 + bob, sc=.8, power=1.1)
        zoom = 1.05; ccx, ccy = 540, 1150
    elif k == "alarm":       # Wecker bleibt stumm, Figur ist schon wach (Arme hoch)
        img = VOID + SPOT_C * .7
        l_add(img, alarm_layer(720, FEET - 62, 0), .55 * (1 - ease((t - .5) / .4)))
        p = pose_mix("tall", "arms", ease((t - .1) / .4))
        img = add_figure(img, p, 400, FEET, power=1.0)
        zoom = 1.08; ccx, ccy = 540, 1150
        if t < .2: dx, dy = rng.normal(0, 8 * (1 - t / .2), 2)
    elif k == "excuses":     # Ausreden-Mauer (LATER / TIRED / TOMORROW) zerbricht, Figur geht durch
        img = VOID + SPOT_C * .4
        hit = .75
        for j, (w_, y_) in enumerate((("LATER", FEET - 380), ("TIRED", FEET - 240), ("TOMORROW", FEET - 100))):
            dt_ = max(t - hit - j * .05, 0)
            cx = 800 + (180 + 90 * j) * dt_ * (1 if j % 2 else 1.3); cy = y_ + 900 * dt_ ** 2 - 140 * dt_
            rot = (-30 if j % 2 else 25) * dt_ * 2
            l_add(img, text_layer(w_, cx, cy, 80, rot=rot), .6 * (1 - ease(dt_ / .7)))
        cyc = t * 2.2; ph = abs((cyc % 1) * 2 - 1)
        img = add_figure(img, pose_mix("walkA", "walkB", ease(ph)), 200 + 420 * min(t / 1.0, 1) + 120 * max(t - 1.0, 0), FEET, power=1.0)
        zoom = 1.04; ccx, ccy = 540, 1150
        if 0 <= t - hit < .25: dx, dy = rng.normal(0, 12 * (1 - (t - hit) / .25), 2)
    elif k == "step":        # Treppe: jeden Morgen eine Stufe hoeher, Sonne geht auf
        img = VOID * .9
        sun(img, 300, 1050 - 300 * ease(u), 70, .25 + .5 * ease(u))
        st = stairs_pts()
        l_add(img, static("s_stairs", lambda: poly_layer(stairs_pts(), 7, False)), .7, GREY, (0, 6, 22), (.8, .4, .2))
        steps = t * 2.6; s0 = int(steps); fr = steps - s0
        s0 = min(s0, 5); fr = fr if s0 < 5 else 0
        x0, y0 = 120 + s0 * 130 + 65, FEET - s0 * 95
        fx = x0 + 130 * ease(fr); fy = y0 - 95 * ease(fr) - 26 * math.sin(fr * math.pi)
        p = pose_mix("stepA", "tall", ease(abs(fr * 2 - 1)))
        img = add_figure(img, p, fx, fy, power=1.0, refl=False)
        zoom = 1.0; ccx, ccy = 540, 1100
    elif k == "bed":         # Komfort: warmes Bett, Figur liegt, Kette am Knoechel
        img = VOID * .9
        img += static("b_bed", lambda: (glow(box_layer(140, FEET - 120, 620, FEET, 16), (0, 6, 20), (.5, .25, .12)))[..., None] * GREY)
        img += (np.exp(-(((xx - 380) / 300) ** 2 + ((yy - (FEET - 150)) / 90) ** 2)) * .18)[..., None] * WARM
        img = add_figure(img, POSES["lie"], 400, FEET - 120, power=.45, col=GREY, alpha=.9, refl=False)
        l_add(img, static("b_chain", lambda: chain_layer((590, FEET - 140), (860, FEET - 10))), .55 * ease(t / .5))
        l_add(img, static("b_post", lambda: box_layer(850, FEET - 60, 900, FEET, 6)), .5)
        zoom = 1.08 - .03 * ease(u); ccx, ccy = 520, 1200
    elif k == "built":       # Komfort baut nichts: gestrichelter Turm bleibt leer, Ziegel liegen unberuehrt
        img = VOID * .9
        def dashed(d, s):
            x0, x1, y0, y1 = 520, 820, 700, FEET
            for yv in range(y0, y1, 44):
                d.line([(x0 * s, yv * s), (x0 * s, (yv + 22) * s)], fill=255, width=int(5 * s)); d.line([(x1 * s, yv * s), (x1 * s, (yv + 22) * s)], fill=255, width=int(5 * s))
            for xv in range(x0, x1, 44): d.line([(xv * s, y0 * s), ((xv + 22) * s, y0 * s)], fill=255, width=int(5 * s))
        l_add(img, static("t_dash", lambda: draw_l(dashed)), .45)
        def bricks(d, s):
            for r_ in range(3):
                for c_ in range(4 - r_):
                    x = 210 + c_ * 76 + r_ * 38; y = FEET - 40 - r_ * 40
                    d.rectangle([x * s, y * s, (x + 70) * s, (y + 36) * s], outline=255, width=int(5 * s))
        l_add(img, static("t_bricks", lambda: draw_l(bricks)), .5)
        img = add_figure(img, POSES["lie"], 900, FEET, sc=.55, power=.3, col=GREY, alpha=.8)
        zoom = 1.12 - .1 * ease(u); ccx, ccy = 560, 1150
    elif k == "mirror":      # Spiegel: graues Ich davor, leuchtendes Ich im Spiegel
        img = VOID * .8
        l_add(img, static("m_frame", lambda: box_layer(560, 700, 900, FEET, 20)), .6)
        img = add_figure(img, POSES["stand"], 380, FEET, power=.35, col=GREY, alpha=.9)
        m = figure_layer(POSES["stand"], 730, FEET - 20, .85)[:, ::-1]
        m = np.roll(m, int(2 * 730 - W), axis=1) * ((xx > 566) & (xx < 894) & (yy > 706) & (yy < FEET - 6))
        img += (glow(m, (0, 4, 14, 45), (1, .7, .45, .3)) * ease(t / .6))[..., None]
        zoom = 1.04 + .04 * ease(u); ccx, ccy = 600, 1150
    elif k == "become":      # Graues Ich geht in den Spiegel und wird hell
        img = VOID * .8
        l_add(img, static("m_frame", lambda: box_layer(560, 700, 900, FEET, 20)), .6 * (1 - ease(u * 1.4)))
        kk = ease(u * 1.2)
        cyc = t * 2.2; ph = abs((cyc % 1) * 2 - 1)
        fx = 380 + 330 * kk
        c = GREY * (1 - kk) + np.array([1, 1, 1], np.float32) * kk
        img = add_figure(img, pose_mix("walkA", "walkB", ease(ph)), fx, FEET, power=.35 + .9 * kk, col=c)
        zoom = 1.08; ccx, ccy = 600, 1150
    elif k == "getup":       # Kette reisst beim Aufstehen
        snap = .35
        img = VOID + SPOT_C * .8
        kk = ease((t - .05) / .5)
        p = pose_mix("kneel", "rise", ease(kk * 2)) if kk < .5 else pose_mix("rise", "tall", ease(kk * 2 - 1))
        sp = ease(max(t - snap, 0) / .4)
        l_add(img, chain_layer((450, FEET - 20), (860, FEET - 10), broken_at=.45, spread=sp), .6 * (1 - ease((t - snap - .3) / .4)))
        img = add_figure(img, p, 390, FEET, power=.8 + .8 * kk)
        if t >= snap: whiteout = .5 * math.exp(-(t - snap) * 9)
        if 0 <= t - snap < .25: dx, dy = rng.normal(0, 12 * (1 - (t - snap) / .25), 2)
        zoom = 1.06; ccx, ccy = 540, 1150
    elif k == "set":         # Wecker jetzt hell, Zeiger auf 5:00, klingelt
        img = VOID * .9
        ang = 2 * math.pi * (1 - ease(t / .5)) * 1.0
        lay = clock_layer(540, 1020, 230, ang, 5 * math.pi / 6 + ang / 12)
        img += (glow(lay, (0, 4, 16, 50), (1, .6, .35, .2)) * 1.0)[..., None] * WARM
        if t > .5: dx = 6 * math.sin(t * 90)
        zoom = 1.0; ccx, ccy = 540, 1020
    else:                    # meet: Gipfel im Sonnenaufgang, Arme hoch
        GO = sg["T0"] + .35
        img = VOID * .8
        sun(img, 760, 1100 - 120 * ease(t / 1.2), 110, .4 + .6 * ease(t / .6))
        l_add(img, static("g_mtn", lambda: poly_layer(mountain_pts(), 7, False)), .8, GREY, (0, 6, 22), (.8, .4, .2))
        k2 = ease(t / .5)
        p = pose_mix("stepA", "arms", k2)
        img = add_figure(img, p, 540, 1020 + 30 * (1 - k2), sc=.85, power=1.2, refl=False)
        whiteout = .8 * math.exp(-max(T - GO, 0) * 6) if T >= GO else 0
        if 0 <= T - GO < .3: dx, dy = rng.normal(0, 14 * (1 - (T - GO) / .3), 2)
        zoom = 1.18 - .12 * eout(t / 1.6); ccx, ccy = 540, 1000
    world = tonemap(img) + whiteout
    u8 = (np.clip(world, 0, 1) * 255).astype(np.uint8)
    u8 = camera(u8, zoom, ccx, ccy, dx, dy)
    out = u8.astype(np.float32) / 255
    out = B.draw_caps(out, T)
    out += rng.normal(0, .012, (H, W, 1)).astype(np.float32)
    out *= (1 - .35 * np.clip(np.sqrt(((xx - W / 2) / W) ** 2 * 1.2 + ((yy - H / 2) / H) ** 2) - .25, 0, 1))[..., None]
    out *= 1 - ease((T - (DUR - .45)) / .45)
    out *= ease(T / .08) if T > 0 else 0
    return (np.clip(out, 0, 1) * 255).astype(np.uint8).tobytes()

# ------------------------------------------------ Untertitel (automatischer Umbruch)
B.CAPS.clear(); B.OFF = OFF
def wrap(words, size, maxw=960):
    f = ImageFont.truetype(FONT, size); sp = f.getlength(" ") + size * .12
    lines, cur, w = [], 0, 0
    for wd in words:
        lw = f.getlength(wd)
        if cur and w + sp + lw > maxw: lines.append(cur); cur, w = 0, 0
        w = lw if not cur else w + sp + lw; cur += 1
    lines.append(cur); return lines
for s in SEGS:
    words = s["text"].split()
    size = s.get("size", 120 if len(words) <= 2 else 104 if len(words) <= 4 else 88)
    B.cap(s["text"], s["v0"], s.get("vw", s["v1"]), s["E"], red=set(s.get("red", [])), size=size,
          style=s.get("style", "pop"), lines=wrap(words, size))

if __name__ == "__main__":
    mode = [a for a in sys.argv[1:] if not a.endswith(".json")]
    if mode[0] == "stills":
        for T in map(float, mode[1:]):
            Image.frombytes("RGB", (W, H), render(int(T * FPS))).save(f"/tmp/mv/l_{T:05.2f}.jpg", quality=88)
    elif mode[0] == "sheet":
        n = 18; Ts = [DUR * (j + .5) / n for j in range(n)]
        ims = [Image.frombytes("RGB", (W, H), render(int(T * FPS))).resize((216, 384)) for T in Ts]
        m = Image.new("RGB", (216 * 9, 768)); [m.paste(im, ((j % 9) * 216, (j // 9) * 384)) for j, im in enumerate(ims)]
        m.save(mode[1])
    else:
        from multiprocessing import Pool
        n = int(DUR * FPS)
        ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                               "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p", mode[1]], stdin=subprocess.PIPE)
        with Pool(4) as pool:
            for j, fr in enumerate(pool.imap(render, range(n), chunksize=2)):
                ff.stdin.write(fr)
                if j % 60 == 0: print(j, "/", n, flush=True)
        ff.stdin.close(); ff.wait()
        json.dump({"dur": DUR, "cuts": [s["T0"] for s in SEGS], "keys": [s["key"] for s in SEGS]}, open(mode[1] + ".cues.json", "w"))
