# Motivations-Short 01 "Nobody is coming" – 1080x1920, 30 fps
import cv2
import numpy as np, random, math, sys, subprocess, os
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H, FPS = 1080, 1920, 30
DUR = 10.9
OFF = 0.2              # Stimme startet bei T=0.2
HOR = 1220             # Boden-/Wandlinie
FEET = 1430            # Fuesse der Figur

FONT = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
RED = np.array([1.0, 0.12, 0.10], np.float32)
WHITE = np.array([0.93, 0.94, 0.96], np.float32)
GREY = np.array([0.55, 0.57, 0.6], np.float32)

def ease(x): x = min(max(x, 0.0), 1.0); return x * x * (3 - 2 * x)
def eout(x): x = min(max(x, 0.0), 1.0); return 1 - (1 - x) ** 3
def lerp(a, b, t): return a + (b - a) * t

def blur(a, r, scale=4):
    """schneller Gauss-Blur eines float-Layers ueber Verkleinerung (OpenCV)"""
    if r <= 0: return a
    a = np.ascontiguousarray(a, np.float32)
    h, w = a.shape[:2]
    s = scale if r >= 6 else 1
    b = cv2.resize(a, (w // s, h // s), interpolation=cv2.INTER_AREA) if s > 1 else a
    b = cv2.GaussianBlur(b, (0, 0), r / s)
    return cv2.resize(b, (w, h), interpolation=cv2.INTER_LINEAR) if s > 1 else b

def glow(a, radii=(0, 4, 14, 45, 120), gains=(1.0, 0.7, 0.45, 0.3, 0.2)):
    out = np.zeros_like(a)
    for r, g in zip(radii, gains): out += blur(a, r) * g
    return out

def draw_l(fn, ss=2):
    im = Image.new("L", (W * ss, H * ss), 0)
    fn(ImageDraw.Draw(im), ss)
    return np.asarray(im.resize((W, H), Image.BILINEAR), np.float32) / 255

yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)

# ---------------------------------------------------------------- Hintergruende
def bolt_pts(seed, x, y, y_end, spread):
    rnd = random.Random(seed); pts = [(x, y)]
    while y < y_end:
        y += rnd.uniform(14, 30); x += rnd.uniform(-spread, spread); pts.append((x, y))
    return pts

WX0, WX1, WY0, WY1 = 540, 864, 576, 1114
def room(window=True, beam=1.0):
    bg = np.full((H, W, 3), 0.018, np.float32)
    d = np.sqrt(((xx - W * .5) / W) ** 2 + ((yy - H * .52) / H) ** 2)
    bg += (np.clip(.55 - d, 0, 1) * .10)[..., None]
    bg[HOR:] += .012
    def grid(dr, s):
        vx = W * .5 * s
        for i in range(-14, 15):
            dr.line([(vx + i * W * .02 * s, HOR * s), (vx + i * W * .16 * s, H * s)], fill=255, width=2 * s)
        for k in range(14):
            y = HOR + (H - HOR) * (1 - 1 / (1 + k * .35)) * 1.6
            if y > H: break
            dr.line([(0, y * s), (W * s, y * s)], fill=255, width=2 * s)
        dr.line([(0, HOR * s), (W * s, HOR * s)], fill=255, width=3 * s)
    g = draw_l(grid)
    fade = np.clip((yy - HOR) / (H - HOR), 0, 1)
    bg += (g * (.05 + .20 * fade) * (yy >= HOR - 4))[..., None] * np.array([.8, .85, .95])
    if not window:
        return bg, np.zeros_like(bg)
    inside = (xx >= WX0) & (xx <= WX1) & (yy >= WY0) & (yy <= WY1)
    sky = .07 + .22 * np.exp(-(((xx - W * .66) / (W * .12)) ** 2 + ((yy - H * .36) / (H * .12)) ** 2))
    win = np.where(inside, sky, 0).astype(np.float32)
    cx = (WX0 + WX1) // 2; cy = int(WY0 + (WY1 - WY0) * .45)
    frame = inside & ((np.abs(xx - cx) < 5) | (np.abs(yy - cy) < 5))
    fr = draw_l(lambda dr, s: dr.rectangle([WX0 * s, WY0 * s, WX1 * s, WY1 * s], outline=255, width=3 * s))
    frv = glow(fr, (0, 6, 30), (.5, .25, .15))
    halo = blur(inside.astype(np.float32), 70)
    fl = draw_l(lambda dr, s: dr.polygon([(WX0 * s, HOR * s), (WX1 * s, HOR * s), (W * .62 * s, H * .93 * s), (W * .08 * s, H * .93 * s)], fill=255))
    flv = blur(fl, 28) * np.clip(1.15 - (yy - HOR) / (H - HOR) * .9, 0, 1)
    def shad(dr, s):
        dr.polygon([((cx - 5) * s, HOR * s), ((cx + 5) * s, HOR * s), ((W * .36 + 15) * s, H * .93 * s), ((W * .36 - 15) * s, H * .93 * s)], fill=255)
        yc = HOR + (H * .93 - HOR) * .55
        dr.polygon([(0, (yc - 8) * s), (W * .9 * s, (yc - 18) * s), (W * .9 * s, (yc + 18) * s), (0, (yc + 8) * s)], fill=255)
    flv *= 1 - .8 * blur(draw_l(shad), 10)
    bm = draw_l(lambda dr, s: dr.polygon([(WX0 * s, WY0 * s), (WX1 * s, WY0 * s), (W * .62 * s, H * .93 * s), (W * .08 * s, H * .93 * s)], fill=255))
    bv = blur(bm, 60)
    noise = np.asarray(Image.effect_noise((W // 8, H // 8), 60).resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(10)), np.float32) / 255
    win[frame] = 0.03
    light = (win[..., None] * np.array([.86, .92, 1.0])
             + frv[..., None] * np.array([.8, .9, 1.0])
             + (halo * .22)[..., None] * np.array([.8, .88, 1.0])
             + (flv * .30 * beam)[..., None] * np.array([.85, .9, 1.0])
             + (bv * .06 * beam * (.6 + .8 * noise))[..., None])
    bg = bg * (~inside)[..., None] + light
    # Blitz-Layer (wird zeitabhaengig dazuaddiert)
    flash = (halo * .5)[..., None] * np.array([.8, .88, 1.0]) + (flv * .45)[..., None] + (bv * .12)[..., None] \
        + (inside * .5)[..., None] * np.array([.86, .92, 1.0])
    return bg, flash.astype(np.float32)

def bolt_layer(seed):
    inside = ((xx >= WX0) & (xx <= WX1) & (yy >= WY0) & (yy <= WY1)).astype(np.float32)
    def f(dr, s):
        main = bolt_pts(seed, W * .67 + random.Random(seed).uniform(-60, 40), WY0 - 10, WY1 + 10, 16)
        dr.line([(x * s, y * s) for x, y in main], fill=255, width=4 * s, joint="curve")
        for j in (4, 9, 13):
            if j < len(main):
                bx, by = main[j]
                br = bolt_pts(seed * 7 + j, bx, by, by + random.Random(seed + j).uniform(90, 200), 22)
                dr.line([(x * s, y * s) for x, y in br], fill=200, width=2 * s)
    b = draw_l(f)
    return (glow(b, (0, 3, 12, 40), (1, .8, .5, .35)) * inside)[..., None] * np.array([.9, .95, 1.0], np.float32)

def void():
    bg = np.full((H, W, 3), 0.012, np.float32)
    bg[HOR:] += .008
    def grid(dr, s):
        for i in range(-14, 15):
            dr.line([(W * .5 * s + i * W * .02 * s, HOR * s), (W * .5 * s + i * W * .16 * s, H * s)], fill=255, width=2 * s)
        for k in range(14):
            y = HOR + (H - HOR) * (1 - 1 / (1 + k * .35)) * 1.6
            if y > H: break
            dr.line([(0, y * s), (W * s, y * s)], fill=255, width=2 * s)
    g = draw_l(grid)
    fade = np.clip((yy - HOR) / (H - HOR), 0, 1)
    bg += (g * (.03 + .14 * fade))[..., None] * np.array([.8, .85, .95])
    return bg

def spotlight(cx, top=0, foot_y=FEET, width=210, strength=1.0):
    cone = draw_l(lambda dr, s: dr.polygon([((cx - 40) * s, top * s), ((cx + 40) * s, top * s), ((cx + width) * s, foot_y * s), ((cx - width) * s, foot_y * s)], fill=255))
    cone = blur(cone, 30) * np.clip((yy - top) / (foot_y - top), 0, 1) ** .7 * .10
    pool = np.exp(-(((xx - cx) / (width * 1.3)) ** 2 + ((yy - foot_y) / 55) ** 2)) * .35
    return ((cone + pool) * strength)[..., None] * np.array([.9, .93, 1.0], np.float32)

# ---------------------------------------------------------------- Strichfigur
# Punkte relativ zur Huefte (x rechts, y unten), Skala 1 = Probebild
POSES = {
 "stand": dict(hip=(0, -160), neck=(6, -170), head=(16, -224), sh=(6, -142), eL=(-46, -72), hL=(-52, 10), eR=(60, -68), hR=(70, 10),
               kL=(-50, 80), fL=(-62, 160), kR=(40, 82), fR=(56, 160)),
 "tall":  dict(hip=(0, -162), neck=(2, -172), head=(4, -228), sh=(2, -144), eL=(-40, -76), hL=(-60, 4), eR=(44, -76), hR=(64, 4),
               kL=(-34, 82), fL=(-48, 162), kR=(34, 82), fR=(48, 162)),
 "kneel": dict(hip=(0, -98), neck=(58, -150), head=(102, -176), sh=(52, -126), eL=(46, -56), hL=(30, 6), eR=(86, -54), hR=(94, -10),
               kL=(-12, 92), fL=(-96, 98), kR=(84, -14), fR=(74, 98)),
 "rise":  dict(hip=(0, -138), neck=(34, -168), head=(58, -218), sh=(30, -142), eL=(-10, -70), hL=(-30, 4), eR=(80, -80), hR=(96, -4),
               kL=(-34, 62), fL=(-70, 138), kR=(70, 30), fR=(52, 138)),
 "runA":  dict(hip=(0, -150), neck=(32, -166), head=(50, -220), sh=(30, -140), eL=(-26, -92), hL=(-62, -56), eR=(70, -96), hR=(98, -142),
               kL=(-36, 72), fL=(-96, 136), kR=(70, -12), fR=(54, 70)),
 "runB":  dict(hip=(0, -156), neck=(32, -168), head=(50, -222), sh=(30, -142), eL=(70, -96), hL=(98, -142), eR=(-26, -92), hR=(-62, -56),
               kL=(70, -12), fL=(54, 70), kR=(-36, 72), fR=(-96, 136)),
 "arms":  dict(hip=(0, -164), neck=(0, -174), head=(0, -230), sh=(0, -146), eL=(-56, -224), hL=(-92, -292), eR=(56, -224), hR=(92, -292),
               kL=(-40, 80), fL=(-62, 162), kR=(40, 80), fR=(62, 162)),
}
def pose_mix(a, b, t):
    A, B = POSES[a] if isinstance(a, str) else a, POSES[b] if isinstance(b, str) else b
    return {k: (lerp(A[k][0], B[k][0], t), lerp(A[k][1], B[k][1], t)) for k in A}

def figure_layer(pose, fx, fy, sc=1.0, ss=2):
    """fx,fy = Bodenpunkt unter der Huefte; gibt float-Maske zurueck"""
    P = pose
    hx, hy = fx + P["hip"][0] * sc, fy + P["hip"][1] * sc
    pt = lambda k: ((hx + P[k][0] * sc) * ss, (hy + P[k][1] * sc) * ss)
    lw = int(21 * sc * ss); hr = 46 * sc * ss
    def f(dr, s):
        hip = (hx * ss, hy * ss)
        for chain in (["kL", "fL"], ["kR", "fR"]):
            dr.line([hip] + [pt(k) for k in chain], fill=255, width=lw, joint="curve")
        dr.line([hip, pt("neck")], fill=255, width=lw)
        for chain in (["eL", "hL"], ["eR", "hR"]):
            dr.line([pt("sh")] + [pt(k) for k in chain], fill=255, width=lw, joint="curve")
        for k, r in (("hL", 15), ("hR", 15), ("fL", 12), ("fR", 12), ("kL", lw / ss / 2), ("kR", lw / ss / 2), ("eL", lw / ss / 2), ("eR", lw / ss / 2)):
            x, y = pt(k); r *= sc * ss if k[0] in "hf" else ss
            dr.ellipse([x - r, y - r, x + r, y + r], fill=255)
        x, y = hip; r = lw / 2
        dr.ellipse([x - r, y - r, x + r, y + r], fill=255)
        x, y = pt("head"); dr.ellipse([x - hr, y - hr, x + hr, y + hr], fill=255)
    return draw_l(f, ss)

def add_figure(img, pose, fx, fy, sc=1.0, power=1.0, refl=True, alpha=1.0, col=None):
    m = figure_layer(pose, fx, fy, sc)
    g = glow(m, (0, 4 * sc, 14 * sc, 45 * sc, 120 * sc), (1.0, .7 * power, .45 * power, .3 * power, .2 * power)) * alpha
    c = np.array([1, 1, 1], np.float32) if col is None else col
    if refl and fy < H:
        sh = np.exp(-(((xx - fx) / (80 * sc)) ** 2 + ((yy - fy) / (12 * sc)) ** 2))
        img *= (1 - .7 * sh * alpha)[..., None]
        r = np.zeros_like(m)
        top = int(2 * fy - H)
        flip = m[::-1]
        if top >= 0: r[top:] = flip[:H - top]
        else: r[:H + top] = flip[-top:]
        r = blur(r, 8) * np.clip(1 - (yy - fy) / (220 * sc), 0, 1) * (yy > fy)
        img += (r * .18 * alpha)[..., None] * c
    img += g[..., None] * c
    return img

# ---------------------------------------------------------------- Requisiten (grau, matt)
def prop_friends(img, t, a):
    # drei graue Figuren, die nach rechts weggehen und verblassen
    for i, (x0, sc) in enumerate(((640, .78), (770, .72), (890, .66))):
        x = x0 + 260 * ease(t) + i * 20 * t
        ph = (t * 6 + i * .7) % 2
        p = pose_mix("runA", "runB", abs(ph - 1)) if t > .05 else POSES["stand"]
        p = pose_mix("stand", p, .55)
        al = a * (1 - ease((t - .25) / .7)) * .55
        if al <= 0.01: continue
        m = figure_layer(p, x, FEET - 40, sc)
        img += (glow(m, (0, 6, 20), (.6, .3, .15)) * al)[..., None] * GREY

def prop_dice(img, t, a):
    im = Image.new("L", (360, 360), 0); d = ImageDraw.Draw(im)
    d.rounded_rectangle([60, 60, 300, 300], 40, outline=255, width=14)
    for px, py in ((120, 120), (180, 180), (240, 240), (240, 120), (120, 240)):
        d.ellipse([px - 18, py - 18, px + 18, py + 18], fill=255)
    im = im.rotate(-30 - 400 * eout(t), Image.BICUBIC)
    sc = .55
    im = im.resize((int(360 * sc), int(360 * sc)), Image.BILINEAR)
    cx = 760 - 120 * eout(t); cy = 700 + 560 * (ease(t * 1.3) if t < .77 else 1) - 60 * math.sin(min(t * 1.3, 1) * math.pi)
    lay = np.zeros((H, W), np.float32)
    x0, y0 = int(cx - im.width / 2), int(cy - im.height / 2)
    lay[y0:y0 + im.height, x0:x0 + im.width] = np.asarray(im, np.float32) / 255
    al = a * (1 - ease((t - .55) / .45)) * .6
    img += (glow(lay, (0, 6, 20), (.7, .35, .2)) * al)[..., None] * GREY

def prop_calendar(img, t, a):
    im = Image.new("L", (420, 460), 0); d = ImageDraw.Draw(im)
    d.rounded_rectangle([40, 60, 380, 420], 26, outline=255, width=10)
    d.rectangle([40, 60, 380, 150], fill=150)
    for x in (120, 300): d.rounded_rectangle([x - 12, 30, x + 12, 95], 10, fill=255)
    f = ImageFont.truetype(FONT, 58)
    tw = f.getlength("TOMORROW"); d.text(((420 - tw) / 2, 230), "TOMORROW", font=f, fill=255)
    f2 = ImageFont.truetype(FONT, 26)
    tw = f2.getlength("SOMEDAY..."); d.text(((420 - tw) / 2, 320), "SOMEDAY...", font=f2, fill=160)
    fall = ease((t - .35) / .6)
    im = im.rotate(-8 - 50 * fall, Image.BICUBIC, expand=True)
    sc = .78; im = im.resize((int(im.width * sc), int(im.height * sc)), Image.BILINEAR)
    cx = 760 + 60 * fall; cy = 800 + 700 * fall ** 1.6
    lay = np.zeros((H, W), np.float32)
    x0, y0 = int(cx - im.width / 2), int(cy - im.height / 2)
    xa, ya = max(x0, 0), max(y0, 0); xb, yb = min(x0 + im.width, W), min(y0 + im.height, H)
    if xb > xa and yb > ya:
        lay[ya:yb, xa:xb] = np.asarray(im, np.float32)[ya - y0:yb - y0, xa - x0:xb - x0] / 255
    al = a * (1 - ease((t - .5) / .5)) * .6
    img += (glow(lay, (0, 6, 20), (.7, .35, .2)) * al)[..., None] * GREY

# ---------------------------------------------------------------- Captions
def words_timed(text, t0, t1):
    ws = text.split(); n = sum(len(w) + 2 for w in ws); out = []; c = 0
    for w in ws:
        out.append((w, t0 + (t1 - t0) * c / n)); c += len(w) + 2
    return out

CAPS = []  # (start, end, lines[[(word, red, t)]], size, style)
def cap(text, v0, v1, end, red=(), size=96, style="pop", lines=None):
    tw = words_timed(text, v0 + OFF, v1 + OFF - .15)
    if lines is None: lines = [len(tw)]
    L, i = [], 0
    for n in lines:
        L.append([(w, w.strip(".,!").upper() in {r.strip(".,!") for r in red}, t) for w, t in tw[i:i + n]]); i += n
    CAPS.append((tw[0][1] - .02, end, L, size, style))

cap("NOBODY IS COMING TO SAVE YOU.", 0.00, 1.89, 2.43, red={"NOBODY"}, lines=[3, 3], size=92)
cap("NOBODY!", 2.23, 2.40, 3.52, red={"NOBODY"}, size=150, style="slam")
cap("NOT YOUR FRIENDS.", 3.32, 3.9, 4.65, red={"NOT"}, lines=[2, 1], size=110)
cap("NOT LUCK.", 4.45, 4.75, 5.44, red={"NOT"}, size=120)
cap("NOT TOMORROW.", 5.24, 5.7, 6.68, red={"NOT"}, lines=[1, 1], size=120)
cap("IT'S YOU.", 6.48, 6.95, 7.82, red={"YOU."}, size=104, style="soft")
cap("SO GET UP.", 7.62, 8.2, 8.91, red={"UP."}, size=110)
cap("AND GO!", 8.71, 8.95, 10.55, red={"GO!"}, size=150, style="slam")

_wcache = {}
def word_img(w, size, red):
    k = (w, size, red)
    if k in _wcache: return _wcache[k]
    f = ImageFont.truetype(FONT, size)
    bb = f.getbbox(w); pad = 90
    im = Image.new("L", (int(bb[2] - bb[0] + 2 * pad), int(size * 1.25 + 2 * pad)), 0)
    ImageDraw.Draw(im).text((pad - bb[0], pad), w, font=f, fill=255)
    a = np.asarray(im, np.float32) / 255
    g = sum(blur(a, r, 1) * gn for r, gn in zip((0, 3, 12, 40), ((1.0, .7, .45, .3) if red else (.95, .6, .35, .2))))
    rgb = g[..., None] * (RED if red else WHITE)
    _wcache[k] = (rgb.astype(np.float32), pad, f.getlength(w))
    return _wcache[k]

def draw_caps(img, T, top=250):
    for (s, e, L, size, style) in CAPS:
        if not (s <= T < e): continue
        fade_out = 1.0
        f = ImageFont.truetype(FONT, size); sp = f.getlength(" ") + size * .12
        y = top + (0 if len(L) > 1 else size * .35)
        for line in L:
            tot = sum(f.getlength(w) for w, _, _ in line) + sp * (len(line) - 1)
            x = (W - tot) / 2
            for w, red, tw in line:
                rgb, pad, adv = word_img(w, size, red)
                dt = T - tw
                if dt >= 0:
                    if style == "soft":
                        sc, al = 1.0 + .06 * (1 - eout(dt / .5)), ease(dt / .35)
                    elif style == "slam":
                        sc, al = 1 + 1.2 * (1 - eout(dt / .14)), ease(dt / .06)
                    else:
                        k = dt / .16
                        sc = 1 + .35 * (1 - eout(k)) if k < 1 else 1.0
                        al = ease(dt / .07)
                    al *= fade_out
                    src = rgb
                    if abs(sc - 1) > .01:
                        h0, w0 = rgb.shape[:2]
                        src = np.asarray(Image.fromarray(np.clip(rgb * 80, 0, 255).astype(np.uint8)).resize((int(w0 * sc), int(h0 * sc)), Image.BILINEAR), np.float32) / 80
                    h1, w1 = src.shape[:2]
                    cx = x + adv / 2; cy = y + size * .62
                    x0, y0 = int(cx - w1 / 2), int(cy - h1 / 2)
                    xa, ya = max(x0, 0), max(y0, 0); xb, yb = min(x0 + w1, W), min(y0 + h1, H)
                    if xb > xa and yb > ya:
                        img[ya:yb, xa:xb] += src[ya - y0:yb - y0, xa - x0:xb - x0] * al
                x += adv + sp
            y += size * 1.15
    return img

# ---------------------------------------------------------------- Szenen
print("baue Hintergruende...", flush=True)
ROOM, ROOM_FL = room()
VOID = void()
BOLTS = {s: bolt_layer(s) for s in (7, 11, 23, 31)}
SPOT_B = spotlight(540, foot_y=FEET, width=160)
SPOT_C = spotlight(400, foot_y=FEET, width=200, strength=.8)

def flash_env(T, hits):
    v = 0.0
    for t0, amp in hits:
        d = T - t0
        if d >= 0: v += amp * (math.exp(-d * 9) + .5 * math.exp(-((d - .12) / .03) ** 2))
    return v

def tonemap(x):
    return (1 - np.exp(-np.clip(x, 0, None) * 1.6)) / (1 - math.exp(-1.6))

def camera(img, zoom, cx, cy, dx=0, dy=0):
    if zoom == 1 and dx == 0 and dy == 0: return img
    cw, ch = W / zoom, H / zoom
    x0 = min(max(cx - cw / 2 + dx, 0), W - cw); y0 = min(max(cy - ch / 2 + dy, 0), H - ch)
    im = Image.fromarray(img).resize((W, H), Image.BICUBIC, box=(x0, y0, x0 + cw, y0 + ch))
    return np.asarray(im)

def render(fi):
    T = fi / FPS
    rng = np.random.default_rng(fi)
    zoom, ccx, ccy, dx, dy = 1.0, W / 2, H / 2, 0, 0
    whiteout = 0.0
    if T < 2.43:                                    # A: Zimmer, Fenster, Blitz
        fl = flash_env(T, [(0.0, 1.0), (1.25, .55)])
        img = ROOM + ROOM_FL * fl
        if fl > .08: img += BOLTS[7 if T < 1 else 11] * min(1, fl * 1.5)
        img = add_figure(img, POSES["stand"], 389, FEET)
        zoom = 1 + .07 * ease(T / 2.43); ccx, ccy = 470, 1100
    elif T < 3.52:                                  # B: NOBODY! allein im Spot
        t = T - 2.43
        img = VOID + SPOT_B * (0.6 + .4 * math.exp(-t * 3))
        img = add_figure(img, POSES["stand"], 540, FEET, sc=.62, power=.8)
        whiteout = .55 * math.exp(-t * 12)
        zoom = 1.25 - .12 * eout(t / 1.09); ccx, ccy = 540, 1150
        if t < .35: dx, dy = rng.normal(0, 14 * (1 - t / .35), 2)
    elif T < 6.68:                                  # C: Freunde / Glueck / Morgen
        img = VOID + SPOT_C
        img = add_figure(img, POSES["stand"], 330, FEET, power=.9)
        if T < 4.65 + .35: prop_friends(img, (T - 3.52) / 1.4, 1.0)
        if 4.6 < T < 5.6: prop_dice(img, (T - 4.62) / .95, 1.0)
        if 5.4 < T: prop_calendar(img, (T - 5.42) / 1.26, 1.0)
        zoom = 1.04 + .04 * ((T - 3.52) / 3.16); ccx, ccy = 520, 1050
        for tc in (3.52, 4.65, 5.44):
            d = T - tc
            if 0 <= d < .2: dx, dy = rng.normal(0, 8 * (1 - d / .2), 2)
    elif T < 7.82:                                  # D: It's you – Nahaufnahme, Glut von innen
        t = T - 6.68
        img = VOID * .6
        pw = 1.0 + 1.3 * ease(t / .9) + .15 * math.sin(t * 9)
        img = add_figure(img, POSES["tall"], 540, 1560, sc=1.75, power=pw, refl=False)
        # aufsteigende Funken
        for i in range(26):
            r2 = random.Random(i)
            px = 540 + r2.uniform(-330, 330); sp = r2.uniform(80, 220)
            py = 1750 - ((t * sp + r2.uniform(0, 900)) % 1300)
            rad = r2.uniform(2, 5)
            img += (np.exp(-(((xx - px) ** 2 + (yy - py) ** 2) / (2 * rad ** 2))) * .7 * ease(t / .4))[..., None]
        zoom = 1.0 + .06 * t
        ccx, ccy = 540, 1200
    elif T < 8.91:                                  # E: So get up – aufstehen vor dem Fenster
        t = (T - 7.82) / 1.09
        k = ease((t - .12) / .7)
        p = pose_mix("kneel", "rise", ease(k * 2)) if k < .5 else pose_mix("rise", "tall", ease(k * 2 - 1))
        fl = flash_env(T, [(8.55, .5)])
        img = ROOM * (.7 + .3 * k) + ROOM_FL * (fl + .15 * k)
        if fl > .08: img += BOLTS[23] * min(1, fl * 1.5)
        img = add_figure(img, p, 389, FEET, power=.7 + .6 * k)
        zoom = 1.12 - .06 * ease(t); ccx, ccy = 430, 1150
    else:                                           # F: And GO! – Sprint zum Licht, Blitz, Abgang
        t = T - 8.91
        GO = 9.16
        fl = flash_env(T, [(GO, 1.6), (GO + .5, .5)])
        img = ROOM + ROOM_FL * (fl + .35)
        if fl > .08: img += BOLTS[31] * min(1, fl)
        cyc = t * 2.6
        ph = abs((cyc % 1) * 2 - 1)
        p = pose_mix("runA", "runB", ease(ph))
        bob = -10 * abs(math.sin(cyc * math.pi))
        fx = 300 + 190 * eout(t / 1.25)
        if t < .12: p = pose_mix("tall", p, t / .12)
        if T > 10.15:                               # am Ende: Arme hoch im Licht
            k = ease((T - 10.15) / .3); p = pose_mix(p, "arms", k); bob *= 1 - k
        img = add_figure(img, p, fx, FEET + bob, power=1.1)
        whiteout = .9 * math.exp(-max(T - GO, 0) * 7) if T >= GO else 0
        zoom = 1.06 + .05 * ease(t / 1.9); ccx, ccy = fx + 60, 1100
        if 0 <= T - GO < .3: dx, dy = rng.normal(0, 16 * (1 - (T - GO) / .3), 2)
    world = tonemap(img)
    world = world + whiteout
    # Kamera auf Welt (Untertitel bleiben fest im Bild)
    u8 = (np.clip(world, 0, 1) * 255).astype(np.uint8)
    u8 = camera(u8, zoom, ccx, ccy, dx, dy)
    out = u8.astype(np.float32) / 255
    out = draw_caps(out, T)
    out += rng.normal(0, .012, (H, W, 1)).astype(np.float32)
    # Vignette + Ausblende am Ende
    out *= (1 - .35 * np.clip(np.sqrt(((xx - W / 2) / W) ** 2 * 1.2 + ((yy - H / 2) / H) ** 2) - .25, 0, 1))[..., None]
    out *= 1 - ease((T - 10.45) / .45)
    out *= ease(T / .08) if T > 0 else 0
    return (np.clip(out, 0, 1) * 255).astype(np.uint8).tobytes()

if __name__ == "__main__":
    if sys.argv[1] == "stills":
        for T in map(float, sys.argv[2:]):
            Image.frombytes("RGB", (W, H), render(int(T * FPS))).save(f"/tmp/mv/still_{T:05.2f}.jpg", quality=88)
    else:
        from multiprocessing import Pool
        n = int(DUR * FPS)
        ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                               "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", sys.argv[2]], stdin=subprocess.PIPE)
        with Pool(4) as pool:
            for i, fr in enumerate(pool.imap(render, range(n), chunksize=2)):
                ff.stdin.write(fr)
                if i % 30 == 0: print(i, "/", n, flush=True)
        ff.stdin.close(); ff.wait()
