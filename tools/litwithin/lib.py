import numpy as np, cv2, math
from PIL import Image, ImageDraw, ImageFont
W, H, FPS = 1080, 1920, 30
FONT = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
RED = np.array([1.0, .12, .10], np.float32); WHITE = np.array([.93, .94, .96], np.float32)
COLD = np.array([.45, .62, 1.0], np.float32); GOLD = np.array([1.0, .78, .42], np.float32)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
def ease(x): x = min(max(x, 0.0), 1.0); return x * x * (3 - 2 * x)
def eout(x): x = min(max(x, 0.0), 1.0); return 1 - (1 - x) ** 3
def ein(x): x = min(max(x, 0.0), 1.0); return x ** 3
def lerp(a, b, t): return a + (b - a) * t
def blur(a, r):
    if r <= 0: return a
    s = 4 if r >= 8 else 1
    h, w = a.shape[:2]
    b = cv2.resize(a, (w // s, h // s), interpolation=cv2.INTER_AREA) if s > 1 else a
    b = cv2.GaussianBlur(b, (0, 0), r / s)
    return cv2.resize(b, (w, h), interpolation=cv2.INTER_LINEAR) if s > 1 else b
def glow(a, radii=(0, 4, 14, 45, 120), gains=(1, .7, .45, .3, .2)):
    return sum(blur(a, r) * g for r, g in zip(radii, gains))
def mask(fn, ss=2):
    im = Image.new("L", (W * ss, H * ss), 0); fn(ImageDraw.Draw(im), ss)
    return np.asarray(im.resize((W, H), Image.BILINEAR), np.float32) / 255
def cap(d, s, a, b, r):
    d.line([(a[0]*s, a[1]*s), (b[0]*s, b[1]*s)], fill=255, width=int(2*r*s))
    for p in (a, b): d.ellipse([(p[0]-r)*s, (p[1]-r)*s, (p[0]+r)*s, (p[1]+r)*s], fill=255)
def line(img, fn, col, k=1.0, radii=(0, 3, 12, 40), gains=(1, .6, .35, .2)):
    img += glow(mask(fn), radii, gains)[..., None] * col * k
def solid(img, m, col, lit, light=(1, -0.4), base=0.08):
    """leuchtende Silhouette mit Volumen: dunkle Fuellung, Randlicht von der Lichtseite, Glow."""
    lx, ly = light
    img *= (1 - m)[..., None]          # deckend: verdeckt alles dahinter
    sh = np.roll(np.roll(m, int(-lx * 16), 1), int(-ly * 16), 0)
    rim_key = np.clip(m - sh, 0, 1)
    edge = m * np.clip(1 - blur(m, 5) * 1.1, 0, 1) * 2
    inner = (blur(m, 40) ** 2) * m   # runde Mitte
    v = m * (base + .03 * lit) + inner * (.02 + .12 * lit) + edge * (.25 + .5 * lit) + blur(rim_key, 2) * (.6 + 1.4 * lit)
    img += v[..., None] * col
    img += glow(m, (8, 30, 90), (.25, .15, .1))[..., None] * col * (.1 + .6 * lit) * .4
def tonemap(x): return (1 - np.exp(-np.clip(x, 0, None) * 1.6)) / (1 - math.exp(-1.6))
def camera(img, zoom, cx, cy, rot=0.0, clamp=True):
    if clamp and zoom >= 1:   # nie ueber den Bildrand hinaus schauen (sonst Spiegelungen am Rand)
        cx = min(max(cx, W / 2 / zoom), W - W / 2 / zoom); cy = min(max(cy, H / 2 / zoom), H - H / 2 / zoom)
    M = cv2.getRotationMatrix2D((cx, cy), rot, zoom)
    M[0, 2] += W / 2 - cx; M[1, 2] += H / 2 - cy
    return cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
def grain(img, rng, k=.012):
    return img + rng.normal(0, k, (H, W, 1)).astype(np.float32)
def vignette(img, k=.55):
    d = np.sqrt(((xx - W/2)/W) ** 2 + ((yy - H/2)/H) ** 2)
    return img * np.clip(1 - k * d ** 1.6 * 2.2, 0, 1)[..., None]
# ---------------- Untertitel (gleicher Stil wie bisher)
_wc = {}
def word_img(w, size, red):
    k = (w, size, red)
    if k not in _wc:
        f = ImageFont.truetype(FONT, size); bb = f.getbbox(w); pad = 90
        im = Image.new("L", (int(bb[2]-bb[0]+2*pad), int(size*1.25+2*pad)), 0)
        ImageDraw.Draw(im).text((pad-bb[0], pad), w, font=f, fill=255)
        a = np.asarray(im, np.float32) / 255
        g = sum(cv2.GaussianBlur(a, (0, 0), r) * gn if r else a * gn for r, gn in zip((0, 3, 12, 40), ((1, .7, .45, .3) if red else (.95, .6, .35, .2))))
        _wc[k] = (g[..., None] * (RED if red else WHITE), f.getlength(w))
    return _wc[k]
def caption(img, T, text, t0, t1, red, size=96, lines=None, top=260, wt=None):
    """wt = optionale Startzeit pro Wort (z. B. aus align.py), sonst gleichmaessig nach Buchstaben verteilt"""
    ws = text.split(); n = sum(len(w)+2 for w in ws); c = 0; tw = []
    for i, w in enumerate(ws): tw.append((w, wt[i] if wt else t0 + (t1-t0)*c/n)); c += len(w)+2
    lines = lines or [len(tw)]; L = []; i = 0
    for k in lines: L.append(tw[i:i+k]); i += k
    f = ImageFont.truetype(FONT, size); sp = f.getlength(" ") + size*.12; y = top
    for ln in L:
        tot = sum(f.getlength(w) for w, _ in ln) + sp*(len(ln)-1); x = (W-tot)/2
        for w, t in ln:
            rgb, adv = word_img(w, size, w in red); dt = T - t
            if dt >= 0:
                k = dt/.16; sc = 1 + .35*(1-eout(k)) if k < 1 else 1; al = ease(dt/.07)
                src = rgb if abs(sc-1) < .01 else cv2.resize(rgb, None, fx=sc, fy=sc)
                h1, w1 = src.shape[:2]; cx = x+adv/2; cy = y+size*.62
                x0, y0 = int(cx-w1/2), int(cy-h1/2)
                xa, ya, xb, yb = max(x0, 0), max(y0, 0), min(x0+w1, W), min(y0+h1, H)
                if xb > xa and yb > ya:
                    # dunkle Unterlage fuer Lesbarkeit
                    img[ya:yb, xa:xb] *= (1 - .5*np.clip(src[ya-y0:yb-y0, xa-x0:xb-x0].max(2, keepdims=True)*2, 0, 1)*al)
                    img[ya:yb, xa:xb] += src[ya-y0:yb-y0, xa-x0:xb-x0]*al
            x += adv + sp
        y += size*1.15
    return img
def out_frame(img, rng):
    img = vignette(grain(img, rng))
    return (tonemap(img) * 255).clip(0, 255).astype(np.uint8)
