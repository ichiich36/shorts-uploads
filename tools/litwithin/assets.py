# Profilbild + YouTube-Banner fuer "Lit From Within"
import numpy as np, cv2, random
from PIL import Image, ImageDraw, ImageFont
FONT = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
FONT_S = "/usr/share/fonts/opentype/inter/Inter-SemiBold.otf"
RED = np.array([1.0, .12, .10]); WHITE = np.array([.93, .94, .96])

def blur(a, r):
    if r <= 0: return a
    h, w = a.shape; s = 4 if r >= 6 else 1
    b = cv2.resize(a, (w // s, h // s), interpolation=cv2.INTER_AREA) if s > 1 else a
    b = cv2.GaussianBlur(b, (0, 0), r / s)
    return cv2.resize(b, (w, h)) if s > 1 else b

def glow(a, sc=1.0, radii=(0, 4, 14, 45, 120), gains=(1, .7, .45, .3, .2)):
    return sum(blur(a, r * sc) * g for r, g in zip(radii, gains))

def mask(W, H, fn, ss=2):
    im = Image.new("L", (W * ss, H * ss), 0); fn(ImageDraw.Draw(im), ss)
    return np.asarray(im.resize((W, H), Image.LANCZOS), np.float32) / 255

ARMS = dict(hip=(0, -164), neck=(0, -192), head=(0, -230), sh=(0, -146), eL=(-56, -224), hL=(-92, -292), eR=(56, -224), hR=(92, -292),
            kL=(-40, 80), fL=(-62, 162), kR=(40, 80), fR=(62, 162))
STAND = dict(hip=(0, -160), neck=(6, -170), head=(16, -224), sh=(6, -142), eL=(-46, -72), hL=(-52, 10), eR=(60, -68), hR=(70, 10),
             kL=(-50, 80), fL=(-62, 160), kR=(40, 82), fR=(56, 160))

def fig(dr, s, P, fx, fy, sc):
    hx, hy = fx + P["hip"][0] * sc, fy + P["hip"][1] * sc
    pt = lambda k: ((hx + P[k][0] * sc) * s, (hy + P[k][1] * sc) * s)
    lw = int(21 * sc * s); hip = (hx * s, hy * s)
    for ch in (["kL", "fL"], ["kR", "fR"]): dr.line([hip] + [pt(k) for k in ch], fill=255, width=lw, joint="curve")
    dr.line([hip, pt("neck")], fill=255, width=lw)
    for ch in (["eL", "hL"], ["eR", "hR"]): dr.line([pt("sh")] + [pt(k) for k in ch], fill=255, width=lw, joint="curve")
    for k in ("hL", "hR", "fL", "fR", "kL", "kR", "eL", "eR"):
        x, y = pt(k); r = (15 if k[0] == "h" else 12 if k[0] == "f" else 10.5) * sc * s
        dr.ellipse([x - r, y - r, x + r, y + r], fill=255)
    x, y = hip; r = lw / 2; dr.ellipse([x - r, y - r, x + r, y + r], fill=255)
    x, y = pt("head"); r = 46 * sc * s; dr.ellipse([x - r, y - r, x + r, y + r], fill=255)

def bolt(dr, s, x, y, y_end, seed, width, spread=16, step=(14, 30)):
    rnd = random.Random(seed); pts = [(x, y)]
    while y < y_end:
        y += rnd.uniform(*step); x += rnd.uniform(-spread, spread); pts.append((x, y))
    dr.line([(a * s, b * s) for a, b in pts], fill=255, width=int(width * s), joint="curve")
    for j in (4, 9):
        if j < len(pts):
            bx, by = pts[j]; q = [(bx, by)]
            for _ in range(6): by += rnd.uniform(*step) * .8; bx += rnd.uniform(-spread, spread) * 1.4; q.append((bx, by))
            dr.line([(a * s, b * s) for a, b in q], fill=200, width=max(1, int(width * .5 * s)))

def tone(x): return (1 - np.exp(-np.clip(x, 0, None) * 1.6)) / (1 - np.exp(-1.6))
def save(img, path, grain=.01):
    img = tone(img) + np.random.default_rng(1).normal(0, grain, img.shape[:2])[..., None]
    Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8)).save(path)

def text_layer(W, H, parts, size, y, font=FONT, track=0):
    f = ImageFont.truetype(font, size)
    tot = sum(f.getlength(t) for t, _ in parts) + track * sum(len(t) for t, _ in parts)
    lw, lr = Image.new("L", (W, H), 0), Image.new("L", (W, H), 0)
    x = (W - tot) / 2
    for t, red in parts:
        d = ImageDraw.Draw(lr if red else lw)
        for ch in t:
            d.text((x, y), ch, font=f, fill=255); x += f.getlength(ch) + track
    return np.asarray(lw, np.float32) / 255, np.asarray(lr, np.float32) / 255

# ------------------------------------------------ Profilbild 1080x1080
W = H = 1080
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
img = np.full((H, W, 3), .015, np.float32)
d = np.sqrt(((xx - 540) / W) ** 2 + ((yy - 470) / H) ** 2)
img += (np.clip(.5 - d, 0, 1) * .16)[..., None] * np.array([.85, .9, 1.0])
# Lichtpool am Boden
pass
# Blitz hinter der Figur (dezent)
b = mask(W, H, lambda dr, s: bolt(dr, s, 790, 170, 520, 5, 4))
pass
m = mask(W, H, lambda dr, s: fig(dr, s, ARMS, 540, 1140, 2.2))
img += glow(m, 2.0)[..., None] * 1.0
save(img, "/tmp/mv/profilbild.png")

# Kreis-Vorschau (wie TikTok/Insta es anzeigt)
p = Image.open("/tmp/mv/profilbild.png").resize((400, 400), Image.LANCZOS)
c = Image.new("L", (400, 400), 0); ImageDraw.Draw(c).ellipse([0, 0, 399, 399], fill=255)
bgp = Image.new("RGB", (440, 440), (255, 255, 255)); bgp.paste(p, (20, 20), c); bgp.save("/tmp/mv/profilbild_kreis_vorschau.png")

# ------------------------------------------------ YouTube-Banner 2560x1440 (Safe Area 1546x423 Mitte)
W, H = 2560, 1440
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
HOR = 860
img = np.full((H, W, 3), .015, np.float32)
d = np.sqrt(((xx - W / 2) / W) ** 2 + ((yy - H / 2) / H) ** 2 * 1.5)
img += (np.clip(.5 - d, 0, 1) * .12)[..., None]
# Bodenraster
def grid(dr, s):
    vx = W / 2
    for i in range(-30, 31): dr.line([((vx + i * 40) * s, HOR * s), ((vx + i * 260) * s, H * s)], fill=255, width=2 * s)
    for k in range(14):
        y = HOR + (H - HOR) * (1 - 1 / (1 + k * .35)) * 1.6
        if y > H: break
        dr.line([(0, y * s), (W * s, y * s)], fill=255, width=2 * s)
    dr.line([(0, HOR * s), (W * s, HOR * s)], fill=255, width=3 * s)
g = mask(W, H, grid, 1)
img += (g * (.04 + .16 * np.clip((yy - HOR) / (H - HOR), 0, 1)) * (yy >= HOR - 3))[..., None] * np.array([.8, .85, .95])
# Fenster rechts in der Safe Area mit Blitz
X0, X1, Y0, Y1 = 1820, 2010, 560, 860
inside = ((xx >= X0) & (xx <= X1) & (yy >= Y0) & (yy <= Y1))
sky = .08 + .25 * np.exp(-(((xx - 1915) / 120) ** 2 + ((yy - 600) / 200) ** 2))
bl = mask(W, H, lambda dr, s: bolt(dr, s, 1885, Y0 - 10, Y1 + 10, 9, 4))
win = (sky + glow(bl, 1, (0, 3, 12, 40), (1, .8, .5, .35))) * inside
cx, cy = (X0 + X1) / 2, Y0 + (Y1 - Y0) * .45
win[inside & ((np.abs(xx - cx) < 5) | (np.abs(yy - cy) < 5))] = .03
fr = mask(W, H, lambda dr, s: dr.rectangle([X0 * s, Y0 * s, X1 * s, Y1 * s], outline=255, width=3 * s))
img = img * (~inside)[..., None] + win[..., None] * np.array([.86, .92, 1.0])
img += glow(fr, 1, (0, 6, 30), (.5, .25, .15))[..., None] * np.array([.8, .9, 1.0])
img += (blur(inside.astype(np.float32), 70) * .22)[..., None] * np.array([.8, .88, 1.0])
# Lichtteppich auf dem Boden Richtung links
fl = mask(W, H, lambda dr, s: dr.polygon([(X0 * s, HOR * s), (X1 * s, HOR * s), (1700 * s, H * s), (1000 * s, H * s)], fill=255), 1)
img += (blur(fl, 28) * .25 * np.clip(1.1 - (yy - HOR) / (H - HOR), 0, 1))[..., None] * np.array([.85, .9, 1.0])
# Figur links in der Safe Area, zum Fenster schauend
m = mask(W, H, lambda dr, s: fig(dr, s, STAND, 640, 850, .72))
img += (np.exp(-(((xx - 640) / 120) ** 2 + ((yy - 850) / 22) ** 2)) * .3)[..., None]
img += glow(m)[..., None]
# Titel mittig
tw, tr = text_layer(W, H, [("LIT FROM ", False), ("WITHIN", True)], 104, 598)
img += glow(tw, 1, (0, 3, 12, 40), (.95, .6, .35, .2))[..., None] * WHITE
img += glow(tr, 1, (0, 3, 12, 40), (1, .7, .45, .3))[..., None] * RED
sw, _ = text_layer(W, H, [("MINDSET  ·  DISCIPLINE  ·  GROWTH", False)], 32, 750, FONT_S, track=9)
img += glow(sw, 1, (0, 6), (.75, .25))[..., None] * .9
save(img, "/tmp/mv/youtube_banner.png")

# Safe-Area-Pruefbild (Handy-Ansicht 1546x423)
b = Image.open("/tmp/mv/youtube_banner.png")
b.crop(((W - 1546) // 2, (H - 423) // 2, (W + 1546) // 2, (H + 423) // 2)).save("/tmp/mv/banner_handy_ansicht.png")
print("ok")
