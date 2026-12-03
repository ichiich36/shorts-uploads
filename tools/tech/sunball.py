"""What-if short: what if the Sun was a basketball? True scale model, 1 : 5.84 billion.
A rocket leaves the ball, the camera zooms out (log zoom) past every planet and Voyager 1 to the nearest star,
which lands in Rome if the ball sits in New York. Same look as rice.py / tunnel.py (navy, neon, Poppins).
Every number is computed below (python3 sunball.py info), nothing is typed in by hand.
python3 sunball.py info | stills t1 t2 ... | sheet t1 t2 ... | audio out.wav | build out.mp4
"""
import sys, os, math, json, subprocess
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
from scipy.interpolate import PchipInterpolator

W, H, FPS = 1080, 1920, 30
FB = '/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf'
FE = '/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf'
CYAN = (255, 230, 60)      # BGR
GREEN = (170, 255, 90)
GOLD = (80, 210, 255)
WHITE = (255, 255, 255)
GREY = (200, 200, 200)
ORANGE = (40, 150, 255)
FLOOR = (34, 52, 80)       # court wood (dark)
PAINT = (100, 46, 30)      # the key / paint (blue)

# ---------------------------------------------------------------- scale model
SUN_D = 1_392_700e3                  # m
BALL_D = 0.749 / math.pi             # NBA size-7 ball: 29.5 in circumference -> 23.8 cm
K = BALL_D / SUN_D                   # model scale (1 : 5.84 billion)
AU = 149_597_870_700.0 * K           # 1 AU in the model (25.6 m)
LY = 9.4607304725808e15 * K
PLANETS = [("MERCURY", 4879, 0.3871, (175, 175, 185)), ("VENUS", 12104, 0.7233, (150, 225, 245)),
           ("EARTH", 12742, 1.0, (255, 175, 70)), ("MARS", 6779, 1.5237, (70, 110, 245)),
           ("JUPITER", 139820, 5.2034, (130, 185, 235)), ("SATURN", 116460, 9.5371, (120, 215, 245)),
           ("URANUS", 50724, 19.191, (235, 235, 150)), ("NEPTUNE", 49244, 30.069, (255, 150, 80))]
PD = {n: a * AU for n, _, a, _ in PLANETS}           # model distance from the ball (m)
PS = {n: dk * 1e3 * K for n, dk, _, _ in PLANETS}     # model diameter (m)
D_EARTH, D_JUP, D_NEP = PD["EARTH"], PD["JUPITER"], PD["NEPTUNE"]
VOY_AU = 172.7                       # Voyager 1, Dec 2026 (about one light-day out)
D_VOY = VOY_AU * AU
D_PROX = 4.2465 * LY                 # Proxima Centauri
PROX_D = 0.1542 * SUN_D * K          # its diameter in the model (3.7 cm, ping-pong ball 4.0 cm)
FT = 0.3048
CL, CLEN, CHW = -5.25 * FT, 94 * FT, 25 * FT    # NBA court: baseline behind the ball, length, half width
CR = CL + CLEN
HOOP = CLEN - 2 * 5.25 * FT          # basket to basket (25.45 m)


def fmt_m(d):
    if d < 1: return f"{d * 100:.0f} cm"
    if d < 10: return f"{d:.2f} m"
    if d < 100: return f"{d:.1f} m"
    if d < 1000: return f"{d:.0f} m"
    if d < 10000: return f"{d / 1000:.2f} km"
    if d < 100000: return f"{d / 1000:.1f} km"
    return f"{d / 1000:,.0f} km"


def fmt_imp(d):
    ft = d / FT
    if ft < 3: return f"{d / 0.0254:.0f} in"
    if ft < 5280: return f"{ft:,.0f} ft"
    mi = d / 1609.344
    if mi < 10: return f"{mi:.2f} mi"
    if mi < 100: return f"{mi:.1f} mi"
    return f"{mi:,.0f} mi"


def haversine(a, b, c, d):
    a, b, c, d = map(math.radians, (a, b, c, d))
    h = math.sin((c - a) / 2) ** 2 + math.cos(a) * math.cos(c) * math.sin((d - b) / 2) ** 2
    return 2 * 6371.0088 * math.asin(math.sqrt(h))


# ---------------------------------------------------------------- timeline (video seconds)
DUR, XFADE, PAUSE = 33.0, 0.4, 2.4
N_FRAMES = int(round(DUR * FPS))
T_EARTH, T_JUP, T_NEP, T_VOY = 2.6, 8.2, 13.6, 19.0
T_10K, T_100K, T_1M, T_PROX = 22.4, 23.4, 24.4, 25.6
T_REV = T_PROX + 0.35
T_CTA = 29.6
KP = [(0.0, 0.35), (T_EARTH, D_EARTH), (T_EARTH + PAUSE, D_EARTH * 1.22), (T_JUP, D_JUP),
      (T_JUP + PAUSE, D_JUP * 1.18), (T_NEP, D_NEP), (T_NEP + PAUSE, D_NEP * 1.15), (T_VOY, D_VOY),
      (T_VOY + PAUSE, D_VOY * 1.12), (T_10K, 1e4), (T_100K, 1e5), (T_1M, 1e6), (T_PROX, D_PROX)]
_LD = PchipInterpolator([k[0] for k in KP], [math.log(k[1]) for k in KP])
_LDD = _LD.derivative()


def dist(tv): return math.exp(float(_LD(min(max(tv, 0.0), T_PROX))))


def lspeed(tv): return float(_LDD(tv)) if 0.0 <= tv <= T_PROX else 0.0


_TG = np.linspace(0.0, T_PROX, 8000)
_LG = _LD(_TG)


def t_at(d): return float(np.interp(math.log(d), _LG, _TG))


T_PASS = {n: t_at(PD[n]) for n in PD}
POPS = list(T_PASS.values()) + [T_VOY, T_10K, T_100K, T_1M, T_PROX]


def smooth(x):
    x = min(1.0, max(0.0, x)); return x * x * (3 - 2 * x)


def ease(x):
    x = min(1.0, max(0.0, x)); return 1 - (1 - x) ** 3


def lerp(a, b, u): return a + (b - a) * u


# ---------------------------------------------------------------- camera: rocket fixed at X_P, ball at xb
X_P, YL = 760.0, 930.0


def cam(tv):
    xb = lerp(330.0, 150.0, smooth((tv - 0.2) / 2.2))
    d = dist(tv)
    return xb, (X_P - xb) / d, d


# ---------------------------------------------------------------- drawing helpers (as tunnel.py)
_fc = {}


def font(sz):
    if sz not in _fc: _fc[sz] = ImageFont.truetype(FB, sz)
    return _fc[sz]


_mc = {}


def tmask(s, sz):
    k = (s, sz)
    if k not in _mc:
        f = font(sz)
        bb = f.getbbox(s)
        m = Image.new('L', (bb[2] - bb[0] + 20, bb[3] - bb[1] + 20), 0)
        ImageDraw.Draw(m).text((10 - bb[0], 10 - bb[1]), s, font=f, fill=255)
        if len(_mc) > 4000: _mc.clear()
        _mc[k] = np.asarray(m, np.float32)[..., None] / 255.0
    return _mc[k]


def txt(img, s, cy, sz, col, alpha=1.0, x=None, anchor='c'):
    if alpha <= 0.01: return 0
    a = tmask(s, sz)
    h, w = a.shape[:2]
    x = W / 2 if x is None else x
    x0 = int(round(x - w / 2 if anchor == 'c' else (x - w if anchor == 'r' else x)))
    y0 = int(round(cy - h / 2))
    xa, ya, xb, yb = max(0, x0), max(0, y0), min(W, x0 + w), min(H, y0 + h)
    if xa >= xb or ya >= yb: return w
    am = a[ya - y0:yb - y0, xa - x0:xb - x0] * alpha
    y4 = min(H, yb + 4)
    sh = img[ya + 4:y4, xa:xb]
    sh *= (1 - am[:y4 - ya - 4] * 0.6)
    reg = img[ya:yb, xa:xb]
    reg[:] = reg * (1 - am) + np.array(col, np.float32) * am
    return w


def text_w(s, sz): return tmask(s, sz).shape[1]


_ec = {}


def emoji(ch, height):
    k = (ch, height)
    if k not in _ec:
        try:
            f = ImageFont.truetype(FE, 109)
            im = Image.new('RGBA', (180, 180), (0, 0, 0, 0))
            ImageDraw.Draw(im).text((20, 20), ch, font=f, embedded_color=True)
            im = im.crop(im.getbbox())
            im = im.resize((max(1, int(im.width * height / im.height)), height), Image.LANCZOS)
            a = np.asarray(im).astype(np.float32)
            _ec[k] = np.concatenate([a[..., 2::-1], a[..., 3:4]], 2)
        except Exception:
            _ec[k] = None
    return _ec[k]


def blit(img, spr, cx, cy, alpha=1.0):
    if spr is None or alpha <= 0.01: return
    h, w = spr.shape[:2]
    x0, y0 = int(round(cx - w / 2)), int(round(cy - h / 2))
    xa, ya, xb, yb = max(0, x0), max(0, y0), min(W, x0 + w), min(H, y0 + h)
    if xa >= xb or ya >= yb: return
    s = spr[ya - y0:yb - y0, xa - x0:xb - x0]
    al = s[..., 3:4] / 255.0 * alpha
    reg = img[ya:yb, xa:xb]
    reg[:] = reg * (1 - al) + s[..., :3] * al


def txt_emoji(img, s, ch, cy, sz, col, alpha=1.0, gap=12):
    e = emoji(ch, int(sz * 1.1))
    tw = text_w(s, sz)
    ew = 0 if e is None else e.shape[1] + gap
    x0 = W / 2 - (tw + ew) / 2
    txt(img, s, cy, sz, col, alpha, x=x0, anchor='l')
    if e is not None: blit(img, e, x0 + tw + gap + e.shape[1] / 2 - 6, cy + 2, alpha)
    return tw + ew


def pill(img, cx, cy, w, h, a=0.8):
    if a <= 0.01: return
    r = int(h // 2)
    x0, x1 = max(0, int(cx - w / 2)), min(W, int(cx + w / 2))
    y0, y1 = max(0, int(cy - r)), min(H, int(cy + r))
    if x1 <= x0 or y1 <= y0: return
    roi = img[y0:y1, x0:x1]
    m = np.zeros(roi.shape[:2], np.uint8)
    cl, cr, cyy = r, (x1 - x0) - r, int(cy) - y0
    cv2.rectangle(m, (cl, 0), (cr, y1 - y0), 255, -1)
    cv2.circle(m, (cl, cyy), r, 255, -1, cv2.LINE_AA)
    cv2.circle(m, (cr, cyy), r, 255, -1, cv2.LINE_AA)
    k = (m.astype(np.float32) / 255.0 * a)[..., None]
    roi[:] = roi * (1 - k) + np.array((16, 9, 8), np.float32) * k


def tag(img, s, cx, cy, sz, col, alpha):
    if alpha <= 0.01: return
    pill(img, cx, cy, text_w(s, sz) + 50, sz * 1.65, 0.82 * alpha)
    txt(img, s, cy, sz, col, alpha, x=cx)


def hsh(*v):
    h = 2166136261
    for x in v: h = ((h ^ (int(x * 997) & 0xffffffff)) * 16777619) & 0xffffffff
    return h / 0xffffffff


def C(col, a): return tuple(c * a for c in col)


def mix(c0, c1, a): return tuple(x + (y - x) * a for x, y in zip(c0, c1))


CLIP = (-80, -80, W + 160, H + 160)


def seg(img, glow, p, q, col, al, th=3, gl=0.8):
    ok, a, b = cv2.clipLine(CLIP, (int(round(p[0])), int(round(p[1]))), (int(round(q[0])), int(round(q[1]))))
    if not ok: return
    cv2.line(img, a, b, C(col, al), th, cv2.LINE_AA)
    if glow is not None and gl > 0: cv2.line(glow, a, b, C(col, gl * al), th + 2, cv2.LINE_AA)


def npoly(img, glow, pts, col, al, th=3, closed=True):
    n = len(pts) if closed else len(pts) - 1
    for i in range(n): seg(img, glow, pts[i], pts[(i + 1) % len(pts)], col, al, th)


def wpoly(img, glow, xb, s, pts, col, al, th=3, closed=False, gl=0.8):
    P = [(xb + x * s, YL + y * s) for x, y in pts]
    n = len(P) if closed else len(P) - 1
    for i in range(n): seg(img, glow, P[i], P[(i + 1) % len(P)], col, al, th, gl)


def rect_fill(img, x0, y0, x1, y1, col, a):
    xa, ya = max(0, int(round(min(x0, x1)))), max(0, int(round(min(y0, y1))))
    xb, yb = min(W, int(round(max(x0, x1)))), min(H, int(round(max(y0, y1))))
    if xa >= xb or ya >= yb or a <= 0: return
    roi = img[ya:yb, xa:xb]
    roi[:] = roi * (1 - a) + np.array(col, np.float32) * a


BG = None


def bg():  # identical to rice.py
    global BG
    if BG is None:
        y = np.linspace(0, 1, H)[:, None, None]
        BG = (np.array([22, 8, 6]) + np.array([30, 14, 10]) * y).repeat(W, 1).astype(np.float32)
        rng = np.random.default_rng(3)
        for _ in range(140):
            x, yy = rng.integers(0, W), rng.integers(0, H)
            cv2.circle(BG, (int(x), int(yy)), int(rng.integers(1, 3)), (90, 80, 80), -1)
    return BG


Y_M0, Y_M1, Y_M2, Y_M3 = 560, 680, 1225, 1335   # scene window (feathered)
_yy = np.arange(H, dtype=np.float32)
MASK = (np.clip((_yy - Y_M0) / (Y_M1 - Y_M0), 0, 1) * np.clip((Y_M3 - _yy) / (Y_M3 - Y_M2), 0, 1))[:, None, None]


def apply_mask(img, glow, f):
    B = bg()
    img[:Y_M0] = B[:Y_M0]; img[Y_M3:] = B[Y_M3:]
    glow[:Y_M0] = 0; glow[Y_M3:] = 0
    m = MASK[Y_M0:Y_M3] * f
    img[Y_M0:Y_M3] = B[Y_M0:Y_M3] + (img[Y_M0:Y_M3] - B[Y_M0:Y_M3]) * m
    glow[Y_M0:Y_M3] *= m


# ---------------------------------------------------------------- the Sun-basketball
def make_ball(R=300):
    n = 2 * R + 2
    yy, xx = np.mgrid[0:n, 0:n].astype(np.float32)
    c = R + 1
    dx, dy = (xx - c) / R, (yy - c) / R
    rr = np.sqrt(dx * dx + dy * dy)
    hl = np.clip(1 - np.sqrt((dx + 0.35) ** 2 + (dy + 0.35) ** 2) / 1.3, 0, 1)
    base = np.array([20, 105, 240], np.float32)
    hot = np.array([120, 225, 255], np.float32)
    col = base * (0.55 + 0.45 * (1 - np.clip(rr, 0, 1)[..., None] ** 3)) + (hot - base) * (hl[..., None] ** 1.6) * 0.9
    noise = cv2.GaussianBlur(np.random.default_rng(4).normal(0, 1, (n, n)).astype(np.float32), (0, 0), 1.2)
    col *= (1 + 0.07 * noise[..., None])
    seam = np.zeros((n, n), np.uint8)
    th = max(2, R // 26)
    cv2.line(seam, (c, c - R), (c, c + R), 255, th, cv2.LINE_AA)
    cv2.line(seam, (c - R, c), (c + R, c), 255, th, cv2.LINE_AA)
    for sg in (-1, 1):
        cv2.circle(seam, (int(c + sg * 1.42 * R), c), int(1.02 * R), 255, th, cv2.LINE_AA)
    sm = (seam.astype(np.float32) / 255)[..., None]
    col = col * (1 - 0.85 * sm) + np.array([15, 25, 50], np.float32) * 0.85 * sm
    alpha = np.clip((1.0 - rr) * R / 1.5, 0, 1) * 255
    return np.dstack([np.clip(col, 0, 255), alpha]).astype(np.float32)


_BALL = None


def put_ball(img, glow, cx, cy, r, al=1.0, ang=0.0, tv=0.0):
    global _BALL
    if al <= 0.01: return
    c = (int(round(cx)), int(round(cy)))
    if r < 7:
        cv2.circle(img, c, max(2, int(round(r))), C((90, 190, 255), al), -1, cv2.LINE_AA)
        cv2.circle(glow, c, int(r * 2 + 8), C(ORANGE, 0.9 * al), -1, cv2.LINE_AA)
        return
    if _BALL is None: _BALL = make_ball(300)
    n = int(2 * r + 2)
    spr = cv2.resize(_BALL, (n, n), interpolation=cv2.INTER_AREA)
    if abs(ang) > 0.01:
        M = cv2.getRotationMatrix2D((n / 2, n / 2), ang, 1.0)
        spr = cv2.warpAffine(spr, M, (n, n), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))
    blit(img, spr, cx, cy, al)
    th = max(3, int(r / 7))
    cv2.circle(glow, c, int(r + th / 2), C(ORANGE, 0.9 * al), th, cv2.LINE_AA)
    if r < 40: cv2.circle(glow, c, int(r), C(ORANGE, 0.45 * al), -1, cv2.LINE_AA)
    if r >= 30:
        for i in range(18):
            a = i * math.pi / 9 + tv * 0.25
            ln = r * (1.12 + 0.08 * math.sin(tv * 3 + i * 1.7))
            p0 = (int(cx + math.cos(a) * r * 1.03), int(cy + math.sin(a) * r * 1.03))
            p1 = (int(cx + math.cos(a) * ln), int(cy + math.sin(a) * ln))
            cv2.line(glow, p0, p1, C(GOLD, 0.55 * al), max(2, int(r / 25)), cv2.LINE_AA)


_RK = None


def rocket_sprite():
    global _RK
    if _RK is None:
        e = emoji("\U0001F680", 92)
        if e is None: return None
        h, w = e.shape[:2]
        n = int(math.hypot(h, w)) + 4
        cv = np.zeros((n, n, 4), np.float32)
        cv[(n - h) // 2:(n - h) // 2 + h, (n - w) // 2:(n - w) // 2 + w] = e
        M = cv2.getRotationMatrix2D((n / 2, n / 2), -45, 1.0)
        _RK = cv2.warpAffine(cv, M, (n, n), flags=cv2.INTER_LINEAR, borderValue=(0, 0, 0, 0))
    return _RK


def rocket(img, glow, tv, al):
    y = YL - 92 + 4 * math.sin(tv * 5.0)
    sp = lspeed(tv)
    fl = 14 + 60 * min(1.0, sp / 2.2) * (0.85 + 0.15 * math.sin(tv * 40))
    tx = X_P - 44
    cv2.ellipse(glow, (int(tx - fl / 2), int(y + 1)), (int(fl / 2 + 8), 10), 0, 0, 360, C(ORANGE, al), -1, cv2.LINE_AA)
    cv2.ellipse(img, (int(tx - fl / 3), int(y + 1)), (int(fl / 3 + 4), 5), 0, 0, 360, C(GOLD, al), -1, cv2.LINE_AA)
    blit(img, rocket_sprite(), X_P, y, al)


# ---------------------------------------------------------------- world: city, court, ruler, planets
def _arc(cx, cy, r, a0, a1, n=48):
    return [(cx + r * math.cos(a), cy + r * math.sin(a)) for a in np.linspace(a0, a1, n)]


def _court_lines():
    L = [([(CL, -CHW), (CR, -CHW), (CR, CHW), (CL, CHW)], True, CYAN)]
    mid = (CL + CR) / 2
    L.append(([(mid, -CHW), (mid, CHW)], False, CYAN))
    L.append((_arc(mid, 0, 6 * FT, 0, 2 * math.pi, 64), True, CYAN))
    xa = math.sqrt((23.75 * FT) ** 2 - (22 * FT) ** 2)
    th = math.atan2(22 * FT, xa)
    for sg, hx, base in ((1, 0.0, CL), (-1, HOOP, CR)):
        ftl = base + sg * 19 * FT
        a0 = -math.pi / 2 if sg > 0 else math.pi / 2
        L.append(([(base, -8 * FT), (ftl, -8 * FT), (ftl, 8 * FT), (base, 8 * FT)], False, CYAN))
        L.append((_arc(ftl, 0, 6 * FT, a0, a0 + math.pi, 40), False, CYAN))
        arc = _arc(hx, 0, 23.75 * FT, -th, th, 60) if sg > 0 else _arc(hx, 0, 23.75 * FT, math.pi + th, math.pi - th, 60)
        L.append(([(base, -22 * FT), (hx + sg * xa, -22 * FT)] + arc + [(hx + sg * xa, 22 * FT), (base, 22 * FT)], False, CYAN))
        L.append((_arc(hx, 0, 4 * FT, a0, a0 + math.pi, 30), False, CYAN))
        bx = base + sg * 4 * FT
        L.append(([(bx, -3 * FT), (bx, 3 * FT)], False, WHITE))
        L.append((_arc(hx, 0, 0.75 * FT, 0, 2 * math.pi, 40), True, ORANGE))
    return L


COURT = _court_lines()
PLANK = 2.25 * 0.0254


def court(img, glow, xb, s):
    a = min(1.0, max(0.0, (CLEN * s - 30) / 80))
    if a <= 0.01: return
    X = lambda x: xb + x * s
    Y = lambda y: YL + y * s
    rect_fill(img, X(CL), Y(-CHW), X(CR), Y(CHW), FLOOR, 0.9 * a)
    for sg, base in ((1, CL), (-1, CR)):
        rect_fill(img, X(base), Y(-8 * FT), X(base + sg * 19 * FT), Y(8 * FT), PAINT, 0.9 * a)
    pa = a * min(1.0, max(0.0, (PLANK * s - 8) / 30))
    if pa > 0.01:
        k0 = math.ceil(max(-CHW, (Y_M0 - YL) / s) / PLANK)
        k1 = math.floor(min(CHW, (Y_M3 - YL) / s) / PLANK)
        xa, xe = max(0, int(X(CL))), min(W, int(X(CR)))
        if xe > xa:
            m = np.zeros((H, W), np.uint8)
            for k in range(k0, k1 + 1):
                yy = int(round(Y(k * PLANK)))
                cv2.line(m, (xa, yy), (xe, yy), 255, 2)
                jx = X(CL + (hsh(k, 5) * 2.4) % 2.4)
                while jx < xe:
                    if jx > xa: cv2.line(m, (int(jx), yy), (int(jx), int(round(Y((k + 1) * PLANK)))), 255, 2)
                    jx += 2.4 * s
            img[m > 0] *= (1 - 0.25 * pa)
    th = 3 if s > 12 else 2
    for pts, closed, col in COURT:
        wpoly(img, glow, xb, s, pts, col, 0.9 * a, th, closed, 0.6)


CITY = (-2500.0, 3200.0, -6000.0, 6000.0)


def city(img, xb, s, d):
    ga = smooth((d - 30) / 90)
    if ga <= 0.01: return
    vx0, vx1 = (-40 - xb) / s, (W + 40 - xb) / s
    vy0, vy1 = (Y_M0 - YL) / s, (Y_M3 - YL) / s
    xa, xe = max(vx0, CITY[0]), min(vx1, CITY[1])
    ya, ye = max(vy0, CITY[2]), min(vy1, CITY[3])
    if xa >= xe or ya >= ye: return
    for step, off, horiz, ba in ((80.0, -30.0, False, 0.30), (270.0, -135.0, True, 0.42)):
        a = ga * ba * min(1.0, max(0.0, (step * s - 5) / 25))
        if a <= 0.01: continue
        if horiz:
            for j in range(math.ceil((ya - off) / step), math.floor((ye - off) / step) + 1):
                yy = YL + (off + j * step) * s
                seg(img, None, (xb + xa * s, yy), (xb + xe * s, yy), CYAN, a, 2, 0)
        else:
            for i in range(math.ceil((xa - off) / step), math.floor((xe - off) / step) + 1):
                xx = xb + (off + i * step) * s
                seg(img, None, (xx, YL + ya * s), (xx, YL + ye * s), CYAN, a, 2, 0)


TICKS = [m * 10.0 ** e for e in range(-1, 8) for m in (1, 2, 5)]


def tick_lab(D):
    if D < 1: return f"{D * 100:.0f} cm"
    if D < 1000: return f"{D:.0f} m"
    return f"{D / 1000:,.0f} km"


def ruler(img, glow, xb, s, rb):
    seg(img, glow, (xb + rb + 6, YL), (W + 40, YL), CYAN, 0.55, 2, 0.5)
    last = 1e9
    for D in reversed(TICKS):
        x = xb + D * s
        if x > W + 20 or x < xb + rb + 14: continue
        major = abs(math.log10(D) - round(math.log10(D))) < 1e-6
        cv2.line(img, (int(x), int(YL)), (int(x), int(YL + (22 if major else 13))), C(CYAN, 0.85), 3 if major else 2, cv2.LINE_AA)
        if last - x >= 150 and x <= W - 50 and x - xb >= 70:
            txt(img, tick_lab(D), YL + 52, 26, GREY, 0.85, x=x)
            last = x


def pulse(img, glow, c, col, u, r0=10, r1=90):
    if 0 <= u < 1:
        rr = int(r0 + (r1 - r0) * ease(u))
        cv2.circle(img, c, rr, C(col, 1 - u), 3, cv2.LINE_AA)
        cv2.circle(glow, c, rr, C(col, 1 - u), 7, cv2.LINE_AA)


def planets(img, glow, xb, s, tv):
    last = 1e9
    for name, dk, a, col in reversed(PLANETS):
        x = xb + PD[name] * s
        if x < -20 or x > W + 20: continue
        r = max(PS[name] / 2 * s, 3.2)
        c = (int(round(x)), int(YL))
        if name == "SATURN":
            cv2.ellipse(img, c, (int(r * 2.3), max(1, int(r * 0.7))), -18, 0, 360, C(col, 1.0), 2, cv2.LINE_AA)
        cv2.circle(img, c, int(round(r)), C(col, 1.0), -1, cv2.LINE_AA)
        cv2.circle(glow, c, int(round(r + 3)), C(col, 0.9), -1, cv2.LINE_AA)
        tp = T_PASS[name]
        pulse(img, glow, c, col, (tv - tp) / 0.6)
        if x - xb >= 100 and last - x >= 105 and x <= W - 45:
            pop = 1 + 0.35 * max(0.0, 1 - (tv - tp) / 0.35) if tv >= tp else 1.0
            txt(img, name, YL - 34 - r, int(round(23 * pop)), WHITE if 0 <= tv - tp < 1.2 else GREY, 1.0, x=x)
            last = x


def far_marks(img, glow, xb, s, tv):
    x = xb + D_VOY * s
    if xb + 30 < x < W + 20:
        c = (int(x), int(YL))
        cv2.circle(img, c, 5, C(WHITE, 1.0), -1, cv2.LINE_AA)
        cv2.circle(glow, c, 9, C(CYAN, 1.0), -1, cv2.LINE_AA)
        pulse(img, glow, c, CYAN, (tv - T_VOY) / 0.6)
        if x - xb > 80 and x < W - 70: txt(img, "VOYAGER 1", YL - 40, 23, WHITE if tv >= T_VOY else GREY, 1.0, x=x)
    x = xb + D_PROX * s
    if x < W + 40:
        r = max(PROX_D / 2 * s, 6.0)
        tw = 1 + 0.15 * math.sin(tv * 9)
        c = (int(x), int(YL))
        cv2.circle(img, c, int(r), C((140, 190, 255), 1.0), -1, cv2.LINE_AA)
        cv2.circle(glow, c, int(r * 2.2 * tw + 6), C((70, 120, 255), 1.0), -1, cv2.LINE_AA)
        pulse(img, glow, c, GOLD, (tv - T_PROX) / 0.8, 14, 220)
        if x < W - 110: txt(img, "NEAREST STAR", YL - 162, 26, GOLD, 1.0, x=x)


def world(img, glow, tv, xb, s, d):
    city(img, xb, s, d)
    court(img, glow, xb, s)
    rb = BALL_D / 2 * s
    ruler(img, glow, xb, s, max(rb, 8.0))
    planets(img, glow, xb, s, tv)
    far_marks(img, glow, xb, s, tv)
    cw = (CITY[1] - CITY[0]) * s
    if cw < 160:
        a = smooth((160 - cw) / 120)
        cv2.circle(glow, (int(xb + (CITY[0] + CITY[1]) / 2 * s), int(YL)), int(max(6, cw * 0.6)), C(CYAN, 0.45 * a), -1, cv2.LINE_AA)
    na = smooth((d - 2500) / 2500)
    if na > 0: txt(img, "NEW YORK", YL + 104, 28, GREEN, na, x=max(xb, 100))
    pop = 1.0
    for tb in (0.0, 0.48):
        if tv >= tb: pop += 0.07 * math.exp(-(tv - tb) * 9)
    put_ball(img, glow, xb, YL, max(rb * pop, 6.0), 1.0, -12 * tv, tv)
    if rb < 22: txt(img, "SUN", YL - 44, 24, GOLD, smooth((22 - rb) / 10), x=xb)
    sp = lspeed(tv)
    la = min(1.0, max(0.0, (sp - 1.0) / 1.4))
    if la > 0.01:
        for i in range(16):
            yy = 640 + hsh(i, 1) * 560
            ln = 60 + 180 * la
            x = W + 200 - ((hsh(i, 2) * (W + 400) + tv * 2400) % (W + 400))
            cv2.line(img, (int(x), int(yy)), (int(x + ln), int(yy)), C(WHITE, 0.45 * la), 2, cv2.LINE_AA)


# ---------------------------------------------------------------- comparison cards
BAND0, BAND1 = 1215, 1495


def card(img, glow, al):
    glow[BAND0:BAND1, 70:W - 70] *= (1 - al)
    roi = img[BAND0:BAND1, 70:W - 70]
    roi[:] = roi * (1 - 0.9 * al) + np.array((28, 16, 12), np.float32) * 0.9 * al
    cv2.rectangle(glow, (70, BAND0), (W - 70, BAND1), C(GOLD, al), 4)


def il_earth(img, glow, al, p):
    cy = 1350
    put_ball(img, glow, 290, cy, 44, al, -12 * p, p)
    txt(img, "24 cm", cy, 30, GREY, al, x=356, anchor='l')
    ex = 690
    cv2.circle(img, (ex, cy), int(18 + 3 * math.sin(p * 6)), C(GOLD, 0.8 * al), 2, cv2.LINE_AA)
    cv2.circle(img, (ex, cy), 2, C((255, 190, 90), al), -1, cv2.LINE_AA)
    cv2.circle(glow, (ex, cy), 5, C((255, 175, 70), al), -1, cv2.LINE_AA)
    txt(img, "2 mm", cy, 30, GREY, al, x=ex + 34, anchor='l')


def il_jupiter(img, glow, al, p):
    cy, x0, sk = 1352, 200, 14
    k = 540 / D_JUP
    fl = 91.44 * k
    npoly(img, glow, [(x0 + sk, cy - 28), (x0 + fl + sk, cy - 28), (x0 + fl - sk, cy + 28), (x0 - sk, cy + 28)], GREEN, 0.9 * al)
    for i in range(1, 10):
        xx = x0 + fl * i / 10
        seg(img, None, (xx + sk, cy - 28), (xx - sk, cy + 28), GREEN, 0.45 * al, 2, 0)
    npoly(img, glow, [(x0 + fl + sk, cy - 28), (x0 + 1.5 * fl + sk, cy - 28), (x0 + 1.5 * fl - sk, cy + 28), (x0 + fl - sk, cy + 28)], GREEN, 0.4 * al, 2)
    put_ball(img, glow, x0, cy, 13, al)
    gx = int(x0 + D_JUP * k)
    cv2.circle(img, (gx, cy), 9, C((170, 70, 150), al), -1, cv2.LINE_AA)
    cv2.circle(glow, (gx, cy), 13, C((200, 90, 180), 0.8 * al), -1, cv2.LINE_AA)
    cv2.line(img, (gx, cy - 9), (gx + 4, cy - 17), C(GREEN, al), 2, cv2.LINE_AA)


BURJ = [(0.00, 36), (0.22, 36), (0.22, 30), (0.40, 30), (0.40, 24), (0.55, 24), (0.55, 18), (0.68, 18), (0.68, 12),
        (0.80, 12), (0.80, 6), (0.90, 4), (1.00, 1)]


def il_neptune(img, glow, al, p):
    cy, x0 = 1380, 200
    k = 600 / 828.0
    pts = [(x0, cy)] + [(x0 + f * 828 * k, cy - h) for f, h in BURJ] + [(x0 + 828 * k, cy)]
    npoly(img, glow, pts, CYAN, al, 3, True)
    for f in np.linspace(0.04, 0.76, 14):
        xx = x0 + f * 828 * k
        seg(img, None, (xx, cy - 5), (xx, cy - 11), CYAN, 0.45 * al, 1, 0)
    put_ball(img, glow, x0 - 26, cy - 12, 12, al)
    nx = int(x0 + D_NEP * k)
    cv2.circle(img, (nx, cy - 17), 6, C((255, 150, 80), al), -1, cv2.LINE_AA)
    cv2.circle(glow, (nx, cy - 17), 10, C((255, 150, 80), al), -1, cv2.LINE_AA)
    txt(img, "Burj Khalifa, 828 m tall", cy - 62, 24, GREY, al, x=x0 + 260)


def il_voyager(img, glow, al, p):
    cx, cy = 560 + 40 * p / PAUSE, 1350
    cv2.ellipse(img, (int(cx), cy), (12, 40), 0, 0, 360, C(WHITE, al), 3, cv2.LINE_AA)
    cv2.ellipse(glow, (int(cx), cy), (12, 40), 0, 0, 360, C(CYAN, 0.7 * al), 5, cv2.LINE_AA)
    seg(img, glow, (cx - 40, cy), (cx - 8, cy), WHITE, al, 2)
    npoly(img, glow, [(cx + 8, cy - 14), (cx + 34, cy - 14), (cx + 34, cy + 14), (cx + 8, cy + 14)], GOLD, al, 3)
    seg(img, glow, (cx + 34, cy - 4), (cx + 210, cy - 30), CYAN, al, 2)
    seg(img, glow, (cx + 30, cy + 14), (cx + 100, cy + 56), GOLD, al, 2)
    for i in range(3):
        cv2.circle(img, (int(cx + 62 + i * 14), int(cy + 33 + i * 8.4)), 6, C(GOLD, al), 2, cv2.LINE_AA)
    txt(img, "launched 1977", cy, 26, GREY, al, x=cx - 190)


CARDS = [(T_EARTH, "EARTH = a peppercorn", f"{fmt_m(D_EARTH)} ({fmt_imp(D_EARTH)}) away: right at the other hoop!", il_earth),
         (T_JUP, "JUPITER = a grape", f"{D_JUP:.0f} m ({fmt_imp(D_JUP)}) away: {D_JUP / 91.44:.1f} football fields", il_jupiter),
         (T_NEP, "NEPTUNE = a pea", f"{D_NEP:.0f} m away: almost a whole Burj Khalifa", il_neptune),
         (T_VOY, "VOYAGER 1 = our farthest probe", f"after 49 years: only {D_VOY / 1000:.1f} km away (~1 hour walk)", il_voyager)]
NOTHING = [(T_10K, "10 km: nothing"), (T_100K, "100 km: still nothing"), (T_1M, "1,000 km: STILL nothing")]

# ---------------------------------------------------------------- reveal: New York -> Rome
LIB = [([(-55, 0), (55, 0), (45, -70), (-45, -70)], True, CYAN), ([(-40, -70), (-40, -80), (40, -80), (40, -70)], False, CYAN),
       ([(-32, -80), (-26, -150), (-22, -212), (22, -212), (28, -150), (34, -80)], False, GREEN),
       ([(-10, -86), (-6, -196)], False, GREEN), ([(10, -86), (7, -186)], False, GREEN),
       ([(-22, -210), (-34, -262), (-40, -300)], False, GREEN), ([(-44, -300), (-36, -300), (-38, -318), (-42, -318)], True, GREEN),
       ([(22, -206), (32, -168)], False, GREEN), ([(20, -188), (42, -192), (45, -150), (24, -146)], True, GREEN),
       ([(-49, -318), (-31, -318), (-34, -334), (-40, -352), (-46, -334)], True, GOLD)]


def liberty(img, glow, bx, by, al):
    for pts, closed, col in LIB:
        npoly(img, glow, [(bx + x, by + y) for x, y in pts], col, al, 3, closed)
    hc = (bx, by - 228)
    cv2.circle(img, hc, 14, C(GREEN, al), 3, cv2.LINE_AA); cv2.circle(glow, hc, 14, C(GREEN, 0.8 * al), 5, cv2.LINE_AA)
    for a in np.linspace(-150, -30, 7):
        r = math.radians(a)
        seg(img, glow, (hc[0] + 15 * math.cos(r), hc[1] + 15 * math.sin(r)), (hc[0] + 33 * math.cos(r), hc[1] + 33 * math.sin(r)), GREEN, al, 2)


STONE = (140, 200, 240)


def colosseum(img, glow, bx, by, al):
    out = [(-130, 0), (-130, -120), (30, -120), (48, -108), (66, -108), (84, -92), (104, -92), (130, -70), (130, 0)]
    npoly(img, glow, [(bx + x, by + y) for x, y in out], STONE, al, 3, True)
    for yy, xr in ((-40, 130), (-80, 92), (-104, 40)):
        seg(img, glow, (bx - 130, by + yy), (bx + xr, by + yy), STONE, 0.8 * al, 2)
    for y0, xr in ((0, 118), (-40, 92)):
        for x in range(-117, xr, 26):
            seg(img, None, (bx + x - 8, by + y0 - 3), (bx + x - 8, by + y0 - 22), STONE, 0.7 * al, 2, 0)
            seg(img, None, (bx + x + 8, by + y0 - 3), (bx + x + 8, by + y0 - 22), STONE, 0.7 * al, 2, 0)
            cv2.ellipse(img, (int(bx + x), int(by + y0 - 22)), (8, 8), 0, 180, 360, C(STONE, 0.7 * al), 2, cv2.LINE_AA)
    for x in range(-117, 30, 26):
        cv2.rectangle(img, (int(bx + x - 5), int(by - 98)), (int(bx + x + 5), int(by - 88)), C(STONE, 0.6 * al), 2, cv2.LINE_AA)


JET = [([(-185, -8), (-160, -22), (150, -22), (178, -12), (190, 0), (178, 10), (150, 18), (-160, 18), (-185, 8)], True),
       ([(-160, -22), (-192, -78), (-166, -78), (-118, -22)], False), ([(-30, 8), (45, 8), (-35, 58), (-78, 58)], True)]


def plane(img, glow, cx, cy, ang, al, sc=0.3):
    ca, sa = math.cos(ang), math.sin(ang)
    for pts, closed in JET:
        npoly(img, glow, [(cx + (x * ca - y * sa) * sc, cy + (x * sa + y * ca) * sc) for x, y in pts], WHITE, al, 2, closed)


def reveal(img, glow, tv, rv):
    p = tv - T_REV
    for i in range(3):
        yy = 1072 + i * 24
        xs = np.arange(350, 781, 8)
        pts = np.stack([xs, yy + 6 * np.sin(xs / 38.0 + tv * 2.2 + i * 1.7)], 1).astype(np.int32)
        cv2.polylines(img, [pts], False, C((255, 170, 70), 0.75 * rv), 3, cv2.LINE_AA)
        cv2.polylines(glow, [pts], False, C((255, 170, 70), 0.4 * rv), 5, cv2.LINE_AA)
    liberty(img, glow, 185, 1125, rv)
    colosseum(img, glow, 880, 1125, rv)
    txt(img, "NEW YORK", 1162, 30, GREEN, rv, x=200)
    txt(img, "ROME", 1162, 30, GOLD, rv, x=880)
    put_ball(img, glow, 300, 1100, 24, rv, -12 * tv, tv)
    tw = 1 + 0.12 * math.sin(tv * 8)
    cv2.circle(glow, (872, 970), int(22 * tw), C((70, 120, 255), rv), -1, cv2.LINE_AA)
    cv2.circle(img, (872, 970), 9, C((140, 190, 255), rv), -1, cv2.LINE_AA)
    q = smooth((p - 0.25) / 1.4)
    if q > 0:
        P0, P1, P2 = np.array((300.0, 1072.0)), np.array((585.0, 600.0)), np.array((860.0, 935.0))
        ts = np.linspace(0, q, max(2, int(60 * q)))
        B = ((1 - ts) ** 2)[:, None] * P0 + (2 * (1 - ts) * ts)[:, None] * P1 + (ts ** 2)[:, None] * P2
        for i in range(0, len(B) - 1, 2):
            seg(img, glow, B[i], B[i + 1], WHITE, 0.85 * rv, 3, 0.5)
        dB = 2 * (1 - q) * (P1 - P0) + 2 * q * (P2 - P1)
        plane(img, glow, B[-1][0], B[-1][1], math.atan2(dB[1], dB[0]), rv * (1 - smooth((p - 1.75) / 0.3)))


# ---------------------------------------------------------------- frame
def core(tv):
    img = bg().copy()
    glow = np.zeros_like(img)
    xb, s, d = cam(tv)
    rv = smooth((tv - T_REV) / 0.45)
    world(img, glow, tv, xb, s, d)
    apply_mask(img, glow, 1.0 - rv)
    if rv < 1: rocket(img, glow, tv, 1.0 - rv)
    if rv > 0: reveal(img, glow, tv, rv)
    # title + participation
    txt(img, "What if the Sun was", 262, 62, WHITE)
    txt_emoji(img, "a basketball?", "\U0001F3C0", 336, 56, (215, 215, 215))
    ga = min(1.0, max(0.0, (5.4 - tv) / 0.4))
    if ga > 0: txt_emoji(img, "Guess where the nearest star is", "\U0001F447", 398, 40, GREEN, ga)
    # HUD: distance of the rocket from the Sun
    ha = 1 - smooth((tv - (T_CTA - 0.3)) / 0.3)
    if ha > 0.01:
        pop = 1.0
        for tp in POPS:
            if 0 <= tv - tp < 0.3: pop = max(pop, 1 + 0.18 * (1 - (tv - tp) / 0.3))
        lp = (math.log(d) - math.log(0.35)) / (math.log(D_PROX) - math.log(0.35))
        txt(img, fmt_m(d), 470, int(round(72 * pop)), mix(GREEN, GOLD, smooth((lp - 0.5) / 0.5)), ha)
        txt(img, f"{fmt_imp(d)} from the Sun", 540, 32, GREY, ha)
    # comparison cards
    for t0, title, sub, fn in CARDS:
        st = t0 + 0.05
        if st <= tv < st + PAUSE:
            p = tv - st
            al = min(1.0, p / 0.2) * min(1.0, (st + PAUSE - tv) / 0.25)
            card(img, glow, al)
            txt(img, title, 1252, 44, WHITE, al)
            fn(img, glow, al, p)
            txt(img, sub, 1462, 30, GOLD, al)
    for t0, s_ in NOTHING:
        u = tv - t0
        if 0 <= u < 0.95:
            a = min(1.0, u / 0.08) * min(1.0, (0.95 - u) / 0.15)
            tag(img, s_, W / 2, 735, int(round(40 * (1 + 0.25 * max(0.0, 1 - u / 0.2)))), WHITE, a)
    # reveal text
    if rv > 0:
        p = tv - T_REV
        card(img, glow, rv)
        txt(img, "NEAREST STAR = a ping-pong ball", 1250, 40, WHITE, rv)
        txt(img, f"{fmt_m(D_PROX)} away", 1326, int(round(80 * (1 + 0.25 * max(0.0, 1 - p / 0.35)))), GOLD, rv)
        txt(img, "like New York to Rome!", 1400, 40, CYAN, rv * ease((p - 0.9) / 0.3))
        txt(img, "*Proxima Centauri, 4.25 light-years  ·  model scale 1 : 5.8 billion", 1456, 22, GREY, rv * ease((p - 1.4) / 0.3))
        txt(img, "Space is mostly EMPTY.", 650, 52, WHITE, ease((p - 1.9) / 0.4))
        txt(img, "Did you guess that far?", 718, 42, GREEN, ease((p - 2.6) / 0.4))
    fa = min(1.0, max(0.0, (tv - T_CTA) / 0.3)) * min(1.0, max(0.0, (DUR - 0.45 - tv) / 0.3))
    if fa > 0:
        sF = "Follow for a new one every day"
        pill(img, W / 2, 480, text_w(sF, 46) + 90, 104, 0.88 * fa)
        txt(img, sF, 480, 46, WHITE, fa)
    g = cv2.GaussianBlur(cv2.resize(glow, (W // 4, H // 4)), (0, 0), 5)
    img = img + glow + cv2.resize(g, (W, H)) * 1.6
    return np.clip(img, 0, 255).astype(np.uint8)


_F0 = None


def render_frame(i):
    global _F0
    f = core(i / FPS)
    nx = int(XFADE * FPS)
    if i >= N_FRAMES - nx:
        if _F0 is None: _F0 = core(0.0)
        a = (i - (N_FRAMES - nx) + 1) / (nx + 1)
        f = cv2.addWeighted(f, 1 - a, _F0, a, 0)
    return f


# ---------------------------------------------------------------- audio (synthesized)
SR = 48000


def audio(out):
    from scipy.io import wavfile
    from scipy.signal import butter, sosfilt
    n = int((DUR + 0.1) * SR)
    L, Rt = np.zeros(n), np.zeros(n)
    rng = np.random.default_rng(7)

    def add(sig, t0, g=1.0, pan=0.0):
        s0 = int(round(t0 * SR))
        if s0 < 0: sig, s0 = sig[-s0:], 0
        e = min(n, s0 + len(sig))
        if e <= s0: return
        seg_ = sig[:e - s0] * g
        L[s0:e] += seg_ * (1 - max(0.0, pan)); Rt[s0:e] += seg_ * (1 + min(0.0, pan))

    def hz(m): return 440.0 * 2 ** ((m - 69) / 12)

    def tt(d): return np.arange(int(d * SR)) / SR

    def bell(fs, d=1.0, dec=5.0):
        x = tt(d); return sum(np.sin(2 * np.pi * f * x) for f in fs) * np.exp(-x * dec)

    def boom(d=2.0, f0=40, f1=60, dec=2.2):
        x = tt(d); return np.sin(2 * np.pi * (f0 + f1 * np.exp(-x * 8)) * x) * np.exp(-x * dec)

    def pluck(f, d=0.5):
        x = tt(d); return (np.sin(2 * np.pi * f * x) + 0.3 * np.sin(2 * np.pi * 2 * f * x)) * np.exp(-x * 9)

    def bp(sig, lo, hi): return sosfilt(butter(2, [lo, hi], 'bp', fs=SR, output='sos'), sig)

    def lp(sig, f): return sosfilt(butter(2, f, 'lp', fs=SR, output='sos'), sig)

    def hp(sig, f): return sosfilt(butter(2, f, 'hp', fs=SR, output='sos'), sig)
    # pad Em - C - G - D (as tunnel.py)
    chords = [[52, 55, 59, 64], [48, 52, 55, 60], [43, 50, 55, 59], [50, 54, 57, 62]]
    for i in range(int(DUR / 4) + 1):
        x = tt(4.6)
        env = np.minimum(1, x / 0.8) * np.minimum(1, (4.6 - x) / 0.8)
        for m in chords[i % 4]:
            f = hz(m)
            add((np.sin(2 * np.pi * f * 1.003 * x) * 0.5 + 0.15 * np.sin(2 * np.pi * 2 * f * x)) * env, i * 4.0, 0.03, -0.3)
            add((np.sin(2 * np.pi * f * 0.997 * x) * 0.5 + 0.15 * np.sin(2 * np.pi * 2 * f * x)) * env, i * 4.0, 0.03, 0.3)
    # soft pulse 120 bpm (pause around the arrival)
    x = tt(0.25)
    kick = np.sin(2 * np.pi * (50 + 80 * np.exp(-x * 30)) * x) * np.exp(-x * 14)
    for b in np.arange(1.0, T_1M + 0.4, 0.5): add(kick, b, 0.22)
    for b in np.arange(28.0, DUR - 0.6, 0.5): add(kick, b, 0.14)
    # two dribbles of the ball (hook sound at frame 0)
    x = tt(0.35)
    thud = (np.sin(2 * np.pi * (60 + 90 * np.exp(-x * 45)) * x) * np.exp(-x * 16)
            + 0.35 * np.sin(2 * np.pi * 330 * x) * np.exp(-x * 38) + 0.25 * hp(rng.standard_normal(len(x)), 1500) * np.exp(-x * 120))
    add(thud, 0.0, 0.8); add(thud, 0.48, 0.7)
    # launch whoosh + engine that follows the zoom speed
    x = tt(0.9)
    add(bp(rng.standard_normal(len(x)), 500, 4000) * np.sin(np.pi * x / 0.9) ** 2, 0.15, 0.3)
    fr = np.arange(N_FRAMES + 3) / FPS
    Iv = np.array([min(1.0, max(0.0, lspeed(t) / 2.4)) for t in fr])
    tS = np.arange(n) / SR
    I = np.interp(tS, fr, Iv)
    env = np.interp(tS, [0, T_PROX, T_PROX + 0.6], [1, 1, 0])
    for pan in (-0.5, 0.5):
        nz = rng.standard_normal(n)
        eng = lp(nz, 350) * (0.15 + 0.85 * I) * 1.5 + bp(nz, 900, 4500) * I ** 2 * 0.8
        add(eng * env * 0.10, 0.0, 1.0, pan)
    # a rising pluck for every planet passed, chime for every card
    for (name, *_), m in zip(PLANETS, [76, 79, 81, 83, 86, 88, 91, 93]):
        add(pluck(hz(m)), T_PASS[name], 0.12)
    add(pluck(hz(95)), T_VOY, 0.12)
    for t0, *_ in CARDS:
        add(bell((880, 1320, 1760)), t0 + 0.05, 0.08)
    # "nothing" boops, each a bit lower
    for (t0, _), f in zip(NOTHING, (392, 330, 262)):
        x = tt(0.4)
        ph = 2 * np.pi * np.cumsum(f * (1 - 0.2 * x / 0.4)) / SR
        add(np.sin(ph) * np.exp(-x * 6) * np.minimum(1, x / 0.01), t0, 0.28)
    # riser into the nearest star, then ding + boom
    x = tt(1.4)
    add(hp(rng.standard_normal(len(x)), 2000) * (x / 1.4) ** 2, T_PROX - 1.4, 0.16)
    add(np.sin(2 * np.pi * (200 * x + 150 * x * x)) * (x / 1.4) ** 2, T_PROX - 1.4, 0.05)
    add(bell((880, 1320, 1760), 1.6, 3), T_PROX, 0.12); add(boom(2.5), T_PROX, 0.7)
    # plane New York -> Rome (left to right)
    x = tt(1.4)
    wh = bp(rng.standard_normal(len(x)), 600, 3500) * np.sin(np.pi * x / 1.4) ** 2
    add(wh * np.linspace(1, 0.1, len(x)), T_REV + 0.25, 0.22, -0.7)
    add(wh * np.linspace(0.1, 1, len(x)), T_REV + 0.25, 0.22, 0.7)
    add(bell((660, 990), 1.0, 4), T_REV + 1.9, 0.06)
    add(bell((1320, 1760), 1.0, 5), T_CTA, 0.05)
    st = np.stack([L, Rt], 1)[:int(DUR * SR)]
    fade = int(XFADE * SR)
    st[-fade:] *= np.linspace(1, 0, fade)[:, None]
    st[:int(0.005 * SR)] *= np.linspace(0, 1, int(0.005 * SR))[:, None]
    st /= np.abs(st).max() / 0.9
    wavfile.write(out, SR, (st * 32767).astype(np.int16))


# ---------------------------------------------------------------- render / build
def render_range(a, b, out):
    b = min(b, N_FRAMES)
    p = subprocess.Popen(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24',
                          '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast',
                          '-crf', '18', '-pix_fmt', 'yuv420p', '-threads', '1', out + '.tmp.mp4'], stdin=subprocess.PIPE)
    for i in range(a, b):
        p.stdin.write(render_frame(i).tobytes())
    p.stdin.close()
    if p.wait() != 0: sys.exit('ffmpeg failed')
    os.replace(out + '.tmp.mp4', out)


def build(out):
    me = os.path.abspath(__file__)
    mid = N_FRAMES // 2
    procs = [subprocess.Popen([sys.executable, me, 'range', str(a), str(b), f'_part{j}.mp4'])
             for j, (a, b) in enumerate(((0, mid), (mid, N_FRAMES)))]
    audio('_audio.wav')
    if any(p.wait() for p in procs): sys.exit('render failed')
    with open('_parts.txt', 'w') as fh:
        fh.write("file '_part0.mp4'\nfile '_part1.mp4'\n")
    subprocess.run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', '_parts.txt',
                    '-c', 'copy', '_video.mp4'], check=True)
    ln = 'loudnorm=I=-14:TP=-1.0:LRA=11'
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', '_audio.wav', '-af', ln + ':print_format=json', '-f', 'null', '-'],
                       capture_output=True, text=True)
    js = json.loads(r.stderr[r.stderr.rindex('{'):r.stderr.rindex('}') + 1])
    ln2 = (f"{ln}:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}"
           f":measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true")
    subprocess.run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', '_video.mp4', '-i', '_audio.wav',
                    '-map', '0:v', '-map', '1:a', '-af', ln2, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
                    '-shortest', '-movflags', '+faststart', out], check=True)
    print('built', out, 'measured', js['input_i'], 'LUFS ->', js['output_i'], js['normalization_type'])


def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'info'
    if cmd == 'info':
        print(f"ball {BALL_D * 100:.2f} cm, scale 1 : {1 / K / 1e9:.2f} billion, 1 AU = {AU:.2f} m, hoop-hoop {HOOP:.2f} m")
        for n, dk, a, _ in PLANETS:
            print(f"  {n:8s} {PS[n] * 1000:6.2f} mm  {PD[n]:8.2f} m = {PD[n] / FT:6.0f} ft  passes at {T_PASS[n]:5.2f} s")
        print(f"  Jupiter = {D_JUP / 91.44:.2f} football fields (100 yd), Neptune = {D_NEP / 828:.2f} Burj Khalifa")
        print(f"  Voyager 1 {D_VOY:.0f} m = {fmt_imp(D_VOY)} = {D_VOY / 5000 * 60:.0f} min walk at 5 km/h")
        print(f"  Proxima {D_PROX / 1000:,.0f} km = {fmt_imp(D_PROX)}, size {PROX_D * 100:.2f} cm; "
              f"New York -> Rome {haversine(40.7128, -74.0060, 41.9028, 12.4964):,.0f} km")
        print('duration', DUR, 'frames', N_FRAMES)
        return
    if cmd in ('stills', 'sheet'):
        ims = []
        for a in sys.argv[2:]:
            i = min(N_FRAMES - 1, int(round(float(a) * FPS)))
            f = render_frame(i)
            if cmd == 'stills': cv2.imwrite(f'still_{float(a):05.2f}.png', f)
            ims.append(cv2.resize(f, (360, 640), interpolation=cv2.INTER_AREA))
        if cmd == 'sheet':
            while len(ims) % 4: ims.append(np.zeros_like(ims[0]))
            rows = [np.hstack(ims[k:k + 4]) for k in range(0, len(ims), 4)]
            cv2.imwrite('sheet.png', np.vstack(rows))
        return
    if cmd == 'audio': audio(sys.argv[2]); return
    if cmd == 'range': render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]); return
    if cmd == 'build': build(sys.argv[2]); return
    sys.exit('unknown command')


if __name__ == '__main__':
    main()
