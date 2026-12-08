# Motivations-Short 03 (~28 s) "Discipline beats motivation". Baut auf filmbase.py (Video 01) auf.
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

def render(fi):
    T = fi / FPS
    rng = np.random.default_rng(fi)
    i, sg = seg_at(T)
    k = sg["key"]; t = T - sg["T0"]; u = t / max(sg["E"] - sg["T0"], .01)
    zoom, ccx, ccy, dx, dy, whiteout = 1.0, W / 2, H / 2, 0, 0, 0.0
    if k == "liar":
        fl = flash_env(T, [(0.0, 1.0), (sg["T0"] + .9, .5)])
        img = ROOM + ROOM_FL * fl
        if fl > .08: img += BOLTS[7 if t < .8 else 11] * min(1, fl * 1.5)
        img = add_figure(img, POSES["stand"], 389, FEET)
        orb(img, 560 + 20 * math.sin(T * 3), 880, .9 + .3 * math.sin(T * 17) * math.sin(T * 5))
        zoom = 1 + .07 * ease(u); ccx, ccy = 470, 1100
    elif k in ("shows", "leaves"):
        a0 = S("shows")["T0"]; ta = T - a0; tl = T - S("leaves")["T0"]
        gone = ease(tl / 1.0) if k == "leaves" else 0
        img = VOID + SPOT_B * (.25 + .75 * ease(ta / .4)) * (1 - .8 * gone)
        p = POSES["stand"] if k == "shows" else pose_mix("stand", "kneel", ease((tl - .5) / .6))
        img = add_figure(img, p, 470, FEET, power=.9 - .4 * gone)
        ox = lerp(900, 600, eout(ta / .8)) + lerp(0, 380, gone); oy = lerp(600, 860, eout(ta / .8)) - 700 * gone ** 1.5
        orb(img, ox, oy, (1.2 + .2 * math.sin(T * 9)) * (1 - gone))
        zoom = 1.04 + .04 * ease(ta / 3); ccx, ccy = 520, 1100
    elif k == "care":
        strike = .25
        fl = flash_env(T, [(sg["T0"] + strike, 1.4)])
        img = ROOM * .9 + ROOM_FL * fl
        if fl > .08: img += BOLTS[23] * min(1, fl * 1.5)
        img = add_figure(img, POSES["tall"], 540, FEET, sc=1.15, power=1.2 + 1.0 * math.exp(-max(t - strike, 0) * 3))
        if t >= strike: whiteout = .6 * math.exp(-(t - strike) * 9)
        if 0 <= t - strike < .3: dx, dy = rng.normal(0, 14 * (1 - (t - strike) / .3), 2)
        zoom = 1.1 - .06 * eout(u); ccx, ccy = 540, 1120
    elif k == "wakes":
        dawn = ease(u * 1.5)
        img = ROOM * (.85 + .25 * dawn) + ROOM_FL * (.25 * dawn) * np.array([1.0, .85, .7], np.float32)
        img += static("m_bed", lambda: (glow(box_layer(160, FEET - 110, 470, FEET, 10), (0, 6, 20), (.5, .25, .12)))[..., None] * GREY)
        l_add(img, alarm_layer(650, FEET - 62, max(0, 1 - t / 1.0) if t > 0 else 0), .7)
        kk = ease((t - .35) / .6)
        img = add_figure(img, pose_mix("sit", "tall", kk), 330 + 40 * kk, FEET, power=.8 + .4 * kk)
        zoom = 1.06; ccx, ccy = 470, 1120
    elif k == "shoes":
        img = VOID + SPOT_C * .9
        p = dict(POSES["kneel"]); w = math.sin(t * 2 * math.pi * 2.2)
        p["hR"] = (94 + 10 * w, -10 + 6 * w); p["hL"] = (60 - 8 * w, 4)
        img = add_figure(img, p, 400, FEET, power=.95)
        l_add(img, static("s_shoe", lambda: draw_l(lambda d, s: d.rounded_rectangle([(400 + 60) * s, (FEET - 22) * s, (400 + 150) * s, (FEET + 4) * s], 12 * s, outline=255, width=int(6 * s)))), .6)
        zoom = 1.16 + .04 * ease(u); ccx, ccy = 470, 1250
    elif k == "cold":
        img = VOID * .9 + SPOT_C * .4
        ph = (t * 2.4) % 2; fx = 260 + 170 * t
        img = add_figure(img, pose_mix("walkA", "walkB", ease(abs(ph - 1))), fx, FEET, power=.9)
        for j in range(60):
            r2 = random.Random(j + 100)
            px = (r2.uniform(0, 1200) + 40 * math.sin(T + j)) % 1100; py = (r2.uniform(0, 1900) + T * r2.uniform(90, 200)) % 1900
            img += (np.exp(-(((xx - px) ** 2 + (yy - py) ** 2) / (2 * r2.uniform(2, 4.5) ** 2))) * .55)[..., None]
        zoom = 1.04; ccx, ccy = 520, 1100
    elif k == "tired":
        img = VOID * .7 + SPOT_C * .6
        l_add(img, static("t_moon", lambda: draw_l(lambda d, s: d.ellipse([(820 - 55) * s, (760 - 55) * s, (820 + 55) * s, (760 + 55) * s], outline=255, width=int(7 * s)))), .55)
        ph = (math.sin(t * 2 * math.pi * 1.4 - math.pi / 2) + 1) / 2
        img = add_figure(img, pose_mix("pushUp", "pushDown", ease(ph)), 560, FEET, power=1.0)
        zoom = 1.12 + .04 * ease(u); ccx, ccy = 540, 1250
    elif k == "watching":
        img = VOID * .5
        ph = (math.sin(t * 2 * math.pi * 1.1 - math.pi / 2) + 1) / 2
        img = add_figure(img, pose_mix("pushUp", "pushDown", ease(ph)), 600, FEET, sc=.5, power=.45)
        zoom = 1.0 + .04 * ease(u); ccx, ccy = 540, 1100
    elif k == "still":
        ta = t
        img = VOID * .6
        pw = 1.0 + 1.4 * ease(ta / 1.0) + .12 * math.sin(ta * 8)
        img = add_figure(img, POSES["tall"], 540, 1560, sc=1.75, power=pw, refl=False)
        for j in range(30):
            r2 = random.Random(j)
            px = 540 + r2.uniform(-330, 330); sp = r2.uniform(80, 220)
            py = 1750 - ((ta * sp + r2.uniform(0, 900)) % 1300)
            img += (np.exp(-(((xx - px) ** 2 + (yy - py) ** 2) / (2 * r2.uniform(2, 5) ** 2))) * .7 * ease(ta / .5))[..., None]
        zoom = 1.0 + .03 * ta; ccx, ccy = 540, 1200
    elif k == "started":
        img = ROOM * .9 + ROOM_FL * .1
        img += static("d_couch", lambda: (glow(couch_layer(330, FEET), (0, 6, 20), (.5, .25, .12)))[..., None] * GREY)
        kk = ease((t - .15) / .5)
        if t < .65: p = pose_mix("sit", "tall", kk); fx = 330 + 40 * kk
        else:
            tw = t - .65; ph = (tw * 2.4) % 2
            p = pose_mix("walkA", "walkB", ease(abs(ph - 1))); fx = 370 + 150 * tw
        img = add_figure(img, p, fx, FEET, power=.9)
        zoom = 1.05; ccx, ccy = 520, 1120
    elif k == "going":
        img = VOID + SPOT_C * .5
        cyc = t * 2.6; ph = abs((cyc % 1) * 2 - 1)
        p = pose_mix("runA", "runB", ease(ph)); bob = -10 * abs(math.sin(cyc * math.pi))
        fx = 260 + 260 * eout(u)
        img = add_figure(img, p, fx, FEET + bob, power=1.15)
        for j in range(14):
            r2 = random.Random(j + 50); y = FEET - r2.uniform(20, 420); x0 = (r2.uniform(0, 1400) - T * 900) % 1400 - 200
            img += (np.exp(-(((yy - y) / 2.5) ** 2)) * np.clip(1 - np.abs(xx - x0) / 120, 0, 1) * .35)[..., None]
        zoom = 1.06; ccx, ccy = fx + 40, 1120
    elif k == "ready":
        img = VOID * 1.2 + SPOT_C * .55
        img += static("w_box", lambda: (glow(box_layer(250, FEET - 100, 410, FEET), (0, 6, 20), (.5, .25, .12)))[..., None] * GREY)
        ang = T * 2 * math.pi * 1.6
        l_add(img, clock_layer(760, 640, 120, ang, ang / 12 + 1.2), .65)
        img = add_figure(img, POSES["sit"], 330, FEET, power=.6)
        zoom = 1.03 + .05 * u; ccx, ccy = 480, 1150
    elif k == "anyway":
        kk = ease((u - .1) / .7)
        p = pose_mix("kneel", "rise", ease(kk * 2)) if kk < .5 else pose_mix("rise", "tall", ease(kk * 2 - 1))
        fl = flash_env(T, [(sg["E"] - .3, .5)])
        img = ROOM * (.7 + .3 * kk) + ROOM_FL * (fl + .15 * kk)
        if fl > .08: img += BOLTS[23] * min(1, fl * 1.5)
        img = add_figure(img, p, 389, FEET, power=.7 + .6 * kk)
        zoom = 1.12 - .06 * ease(u); ccx, ccy = 430, 1150
    else:  # go
        GO = sg["T0"] + .1
        fl = flash_env(T, [(GO, 1.6), (GO + .5, .5)])
        img = ROOM + ROOM_FL * (fl + .35)
        if fl > .08: img += BOLTS[31] * min(1, fl)
        cyc = t * 2.6; ph = abs((cyc % 1) * 2 - 1)
        p = pose_mix("runA", "runB", ease(ph)); bob = -10 * abs(math.sin(cyc * math.pi))
        fx = 300 + 190 * eout(t / 1.25)
        if t < .12: p = pose_mix("tall", p, t / .12)
        if t > 1.24:
            kk = ease((t - 1.24) / .3); p = pose_mix(p, "arms", kk); bob *= 1 - kk
        img = add_figure(img, p, fx, FEET + bob, power=1.1)
        whiteout = .9 * math.exp(-max(T - GO, 0) * 7) if T >= GO else 0
        zoom = 1.06 + .05 * ease(t / 1.9); ccx, ccy = fx + 60, 1100
        if 0 <= T - GO < .3: dx, dy = rng.normal(0, 16 * (1 - (T - GO) / .3), 2)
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
