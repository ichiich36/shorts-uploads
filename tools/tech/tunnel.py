"""What-if short: you jump into a hole straight through the Earth. No air, no heat, just gravity.
Physics uses Earth's real density profile (PREM, Dziewonski & Anderson 1981), integrated with RK4 below.
Same look as rice.py (navy background, neon outlines, Poppins). Comparisons are drawn as neon illustrations.
python3 tunnel.py info | stills t1 t2 ... | sheet t1 t2 ... | audio out.wav | build out.mp4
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

# ---------------------------------------------------------------- physics
R = 6371.0


def rho(r):  # PREM density in g/cm^3, r in km
    x = r / R
    if r < 1221.5: return 13.0885 - 8.8381 * x * x
    if r < 3480.0: return 12.5815 - 1.2638 * x - 3.6426 * x * x - 5.5281 * x ** 3
    if r < 5701.0: return 7.9565 - 6.4761 * x + 5.5283 * x * x - 3.0807 * x ** 3
    if r < 5771.0: return 5.3197 - 1.4836 * x
    if r < 5971.0: return 11.2494 - 8.0298 * x
    if r < 6151.0: return 7.1089 - 3.8045 * x
    if r < 6346.6: return 2.6910 + 0.6924 * x
    if r < 6356.0: return 2.900
    if r < 6368.0: return 2.600
    return 1.020


def _physics():
    G = 6.674e-11
    n = 63711
    rs = np.linspace(0.0, R, n)
    dr = (rs[1] - rs[0]) * 1e3
    rh = np.array([rho(r) for r in rs]) * 1000.0
    M = np.cumsum(4 * np.pi * (rs * 1e3) ** 2 * rh) * dr
    g = G * M / np.maximum(rs * 1e3, 1.0) ** 2
    g[0] = 0.0
    k = (n - 1) / (R * 1e3)
    gl = g.tolist()

    def acc(r):
        x = max(r, 0.0) * k
        i = int(x)
        if i >= n - 1: return -gl[-1]
        return -(gl[i] + (gl[i + 1] - gl[i]) * (x - i))
    dt = 0.02
    r, v, t = R * 1e3, 0.0, 0.0
    ts, ys, vs = [0.0], [R], [0.0]
    while True:
        k1r, k1v = v, acc(r)
        k2r, k2v = v + k1v * dt / 2, acc(r + k1r * dt / 2)
        k3r, k3v = v + k2v * dt / 2, acc(r + k2r * dt / 2)
        k4r, k4v = v + k3v * dt, acc(r + k3r * dt)
        rn = r + dt * (k1r + 2 * k2r + 2 * k3r + k4r) / 6
        vn = v + dt * (k1v + 2 * k2v + 2 * k3v + k4v) / 6
        if rn <= 0:
            f = r / (r - rn)
            ts.append(t + f * dt); ys.append(0.0); vs.append(-(v + f * (vn - v)))
            break
        r, v, t = rn, vn, t + dt
        ts.append(t); ys.append(r / 1e3); vs.append(-v)
    return np.array(ts), np.array(ys), np.array(vs), M[-1], g[-1]


TS, YS, VS, M_EARTH, G_SURF = _physics()
TC = float(TS[-1])          # surface -> centre (s)
T1 = 2 * TC                 # surface -> other side (s)
VMAX = float(VS[-1])        # m/s at the centre


def state(tr):
    """(km from centre along the tunnel, + = start side; speed m/s; moving away from start?)"""
    tr = tr % (2 * T1)
    if tr <= TC: tau, sg = tr, 1.0
    elif tr <= T1: tau, sg = T1 - tr, -1.0
    elif tr <= T1 + TC: tau, sg = tr - T1, -1.0
    else: tau, sg = 2 * T1 - tr, 1.0
    return sg * float(np.interp(tau, TS, YS)), float(np.interp(tau, TS, VS)), tr < T1


def t_at_speed(kmh): return float(np.interp(kmh / 3.6, VS, TS))
def t_at_radius(rk): return float(np.interp(rk, YS[::-1], TS[::-1]))


T_CAR, T_JET, T_SND, T_BUL, T_ISS = (t_at_speed(k) for k in (130, 900, 1235, 3000, 27600))
T_KOLA = t_at_radius(R - 12.262)
T_CMB, T_ICB = t_at_radius(3480.0), t_at_radius(1221.5)

# ---------------------------------------------------------------- timeline (video seconds)
V_CAR, V_JET, V_SND, V_BUL = 1.84, 6.00, 9.00, 10.00
V_ZOOM0, V_ZOOM1 = 12.40, 14.40
V_ISS, V_CEN, V_EXIT, V_BACK = 16.20, 20.60, 22.60, 25.00
V_ZIN0, V_ZIN1 = 28.40, 29.60
DUR = 31.0
XFADE = 0.4
PAUSE = 2.4
N_FRAMES = int(round(DUR * FPS))
KP = [(0.0, 0.0), (V_CAR / 2, T_CAR / 2), (V_CAR, T_CAR), (V_CAR + PAUSE, T_CAR + 0.75),
      (V_JET, T_JET), (V_JET + PAUSE, T_JET + 1.1), (V_SND, T_SND), (V_BUL, T_BUL),
      (V_BUL + PAUSE, T_BUL + 2.8), (V_ZOOM1, 330.0), (V_ISS, T_ISS), (V_ISS + PAUSE, T_ISS + 22.0),
      (V_CEN, TC), (V_EXIT, T1), (V_BACK, T1), (V_ZIN0, 2 * T1 - 330.0), (V_ZIN1, 2 * T1 - T_JET),
      (DUR - 0.5, 2 * T1 - 1.0), (DUR, 2 * T1)]
_TMAP = PchipInterpolator([k[0] for k in KP], [k[1] for k in KP])


def treal(tv): return float(_TMAP(min(max(tv, 0.0), DUR)))
def tv_of(tr): return float(np.interp(tr, _TMAP(np.linspace(0, V_EXIT, 4000)), np.linspace(0, V_EXIT, 4000)))


V_KOLA, V_CMB, V_ICB = tv_of(T_KOLA), tv_of(T_CMB), tv_of(T_ICB)


def smooth(x):
    x = min(1.0, max(0.0, x)); return x * x * (3 - 2 * x)


def ease(x):
    x = min(1.0, max(0.0, x)); return 1 - (1 - x) ** 3


def lerp(a, b, u): return a + (b - a) * u


def wE(tv):  # 0 = close-up following you, 1 = whole Earth
    if tv < V_ZIN0: return smooth((tv - V_ZOOM0) / (V_ZOOM1 - V_ZOOM0))
    return 1.0 - smooth((tv - V_ZIN0) / (V_ZIN1 - V_ZIN0))


# ---------------------------------------------------------------- camera
YS0 = 660.0          # screen y of the start-side surface (always)
KF = 300.0           # px between surface and you while the camera follows
D0 = 0.004           # km, closest zoom
RPX = 270.0          # Earth radius on screen in Earth view
SB = RPX / R
EC = YS0 + RPX       # Earth centre (screen y) in Earth view


def camera(tv):
    tr = treal(tv)
    y, v, down = state(tr)
    d = R - y
    w = wE(tv)
    sA = KF / max(d, D0)
    s = math.exp((1 - w) * math.log(sA) + w * math.log(SB))
    return dict(tr=tr, y=y, v=v, d=d, w=w, s=s, fy=YS0 + d * s, down=down)


def intensity(v):
    return min(1.0, math.log10(1 + v * 3.6) / math.log10(1 + VMAX * 3.6))


# ---------------------------------------------------------------- drawing helpers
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
    """text centred vertically on cy; x = centre (c), right edge (r) or left edge (l)"""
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


GROUND = (54, 67, 82)


def mix(c0, c1, a): return tuple(x + (y - x) * a for x, y in zip(c0, c1))


def nline(img, glow, p, q, col, al, th=4):
    cv2.line(img, p, q, C(col, al), th, cv2.LINE_AA)
    cv2.line(glow, p, q, C(col, 0.8 * al), th + 2, cv2.LINE_AA)


def npoly(img, glow, pts, col, al, th=4, closed=True):
    pts = np.array(pts, np.int32)
    cv2.polylines(img, [pts], closed, C(col, al), th, cv2.LINE_AA)
    cv2.polylines(glow, [pts], closed, C(col, 0.8 * al), th + 2, cv2.LINE_AA)


def ncircle(img, glow, c, r, col, al, th=4):
    cv2.circle(img, c, r, C(col, al), th, cv2.LINE_AA)
    cv2.circle(glow, c, r, C(col, 0.8 * al), th + 2 if th > 0 else -1, cv2.LINE_AA)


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


# ---------------------------------------------------------------- Earth
LUTN = 8192


def _lut():
    r = np.linspace(0, R, LUTN)
    kr = [0, 1221.4, 1221.6, 3479.9, 3480.1, 5701, 6336.4, 6336.6, 6371]
    kc = [(205, 245, 255), (70, 200, 255), (45, 150, 245), (25, 80, 185), (40, 48, 150), (34, 36, 112),
          (34, 32, 86), (50, 62, 78), (58, 72, 86)]
    lut = np.stack([np.interp(r, kr, [c[i] for c in kc]) for i in range(3)], 1).astype(np.float32)
    return lut, (r < 3480).astype(np.float32)[:, None]


LUT0, LUTCORE = _lut()
XC = np.arange(W, dtype=np.float32) - W / 2
TUNNEL = np.array((14, 9, 8), np.float32)

rng0 = np.random.default_rng(21)
STRATA = [(0.0003 * 1.4 ** k, rng0.uniform(4, 12), rng0.uniform(0, 6.3), rng0.uniform(0.003, 0.008), k % 2) for k in range(48)]
PEBBLES = [(0.0003 * 10 ** rng0.uniform(0, 7), rng0.uniform(-1, 1), rng0.uniform(0.008, 0.026), rng0.uniform(0, 180),
            rng0.integers(0, 2)) for _ in range(650)]
RULER = [(m / 1000.0, (f"{m:,} m" if m < 1000 else f"{m // 1000:,} km")) for m in
         [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 500000, 1000000]]


def world(img, s, tv):
    bot = YS0 + 2 * R * s
    y0, y1 = int(max(0, math.floor(YS0))), int(min(H, math.ceil(bot) + 1))
    if y1 <= y0: return
    rpx = R * s
    x0, x1 = (int(max(0, W / 2 - rpx - 2)), int(min(W, W / 2 + rpx + 2))) if rpx < W else (0, W)
    dz = ((np.arange(y0, y1, dtype=np.float32) - np.float32(YS0)) / np.float32(s))[:, None]
    xw = (XC[x0:x1] / np.float32(s))[None, :]
    rr = np.sqrt(xw * xw + (np.float32(R) - dz) ** 2)
    depth = (np.float32(2 * R) * dz - dz * dz - xw * xw) / (np.float32(R) + rr)
    inside = depth >= 0
    lut = LUT0 * (1 + 0.07 * math.sin(2 * math.pi * tv / 1.6) * LUTCORE)
    idx = np.clip(((np.float32(R) - depth) * np.float32((LUTN - 1) / R)).astype(np.int32), 0, LUTN - 1)
    reg = img[y0:y1, x0:x1]
    reg[inside] = lut[idx[inside]]


def ring(img, glow, s, rk, col, th, al, gl=0.8):
    if al <= 0.01: return
    rpx = rk * s
    top = YS0 + (R - rk) * s
    if top > H + 10 or rpx < 1: return
    if rpx < 4000:
        cen = (int(round(W / 2 * 4)), int(round((YS0 + R * s) * 4)))
        rr = int(round(rpx * 4))
        cv2.circle(img, cen, rr, C(col, al), th, cv2.LINE_AA, 2)
        cv2.circle(glow, cen, rr, C(col, al * gl), th + 3, cv2.LINE_AA, 2)
    else:
        xs = np.arange(-24, W + 25, 12, dtype=np.float64) - W / 2
        ys = top + xs * xs / (rpx + np.sqrt(np.maximum(rpx * rpx - xs * xs, 0)))
        pts = np.round(np.stack([xs + W / 2, ys], 1) * 4).astype(np.int32)
        cv2.polylines(img, [pts], False, C(col, al), th, cv2.LINE_AA, 2)
        cv2.polylines(glow, [pts], False, C(col, al * gl), th + 3, cv2.LINE_AA, 2)


# ---------------------------------------------------------------- figures + illustrations
def faller(img, glow, x, y, h, tv, al=1.0):
    th = max(2, int(round(h / 24)))
    fl = math.sin(tv * 14.0)

    def P(px, py): return (int(round(x + px * h)), int(round(y + py * h)))
    segs = [((0, -0.20), (0, 0.10)),
            ((0, -0.14), (-0.22, -0.47 + 0.05 * fl)), ((0, -0.14), (0.22, -0.47 - 0.05 * fl)),
            ((0, 0.10), (-0.12, 0.46 - 0.03 * fl)), ((0, 0.10), (0.12, 0.46 + 0.03 * fl))]
    head, hr = P(0, -0.30), max(3, int(0.085 * h))
    for a, b in segs: cv2.line(img, P(*a), P(*b), (0, 0, 0), th + 4, cv2.LINE_AA)
    cv2.circle(img, head, hr + 2, (0, 0, 0), -1, cv2.LINE_AA)
    for a, b in segs:
        cv2.line(img, P(*a), P(*b), C(WHITE, al), th, cv2.LINE_AA)
        cv2.line(glow, P(*a), P(*b), C(CYAN, 0.9 * al), th + 3, cv2.LINE_AA)
    cv2.circle(img, head, hr, C(WHITE, al), -1, cv2.LINE_AA)
    cv2.circle(glow, head, hr + 2, C(CYAN, 0.9 * al), -1, cv2.LINE_AA)


def you_flyer(img, glow, x, y, al):
    def P(px, py): return (int(round(x + px)), int(round(y + py)))
    for i, yy in enumerate((-9, 0, 9)):
        cv2.line(img, P(-190 + 25 * (i % 2), yy), P(-95, yy), C(WHITE, 0.45 * al), 2, cv2.LINE_AA)
    for a, b in [((42, 0), (-25, 0)), ((28, 0), (88, -7)), ((28, 0), (88, 7)), ((-25, 0), (-72, -8)), ((-25, 0), (-72, 8))]:
        nline(img, glow, P(*a), P(*b), GREEN, al, 4)
    cv2.circle(img, P(55, 0), 11, C(GREEN, al), -1, cv2.LINE_AA)
    cv2.circle(glow, P(55, 0), 13, C(GREEN, 0.8 * al), -1, cv2.LINE_AA)
    txt(img, "YOU", y - 2, 26, GREEN, al, x=x - 210, anchor='r')


def _pts(cx, cy, sc, pts): return [(cx + px * sc, cy + py * sc) for px, py in pts]


def il_car(img, glow, cx, cy, al):
    sc = 1.0
    body = [(-150, 22), (-150, -12), (-118, -22), (-70, -58), (45, -58), (88, -22), (145, -14), (150, 22)]
    npoly(img, glow, _pts(cx, cy, sc, body), CYAN, al)
    npoly(img, glow, _pts(cx, cy, sc, [(-62, -50), (-12, -50), (-12, -26), (-92, -26)]), CYAN, al, 3)
    npoly(img, glow, _pts(cx, cy, sc, [(-2, -50), (40, -50), (72, -26), (-2, -26)]), CYAN, al, 3)
    for wx in (-88, 92):
        ncircle(img, glow, (int(cx + wx), int(cy + 24)), 25, WHITE, al, 4)
        cv2.circle(img, (int(cx + wx), int(cy + 24)), 8, C(WHITE, al), -1, cv2.LINE_AA)
    cv2.circle(glow, (int(cx + 143), int(cy - 3)), 7, C(GOLD, al), -1, cv2.LINE_AA)


def il_jet(img, glow, cx, cy, al):
    sc = 0.78
    fus = [(-185, -8), (-160, -22), (150, -22), (178, -12), (190, 0), (178, 10), (150, 18), (-160, 18), (-185, 8)]
    npoly(img, glow, _pts(cx, cy, sc, fus), CYAN, al)
    npoly(img, glow, _pts(cx, cy, sc, [(-160, -22), (-192, -78), (-166, -78), (-118, -22)]), CYAN, al, 3, False)
    npoly(img, glow, _pts(cx, cy, sc, [(-30, 8), (45, 8), (-35, 58), (-78, 58)]), WHITE, al, 3)
    cv2.ellipse(img, (int(cx - 4 * sc), int(cy + 34 * sc)), (int(30 * sc), int(10 * sc)), 0, 0, 360, C(WHITE, al), 3, cv2.LINE_AA)
    for wx in range(-130, 140, 22):
        cv2.circle(img, (int(cx + wx * sc), int(cy - 6 * sc)), 3, C(GOLD, al), -1, cv2.LINE_AA)
    npoly(img, glow, _pts(cx, cy, sc, [(156, -16), (178, -9), (156, -6)]), GOLD, al, 2)


def il_bullet(img, glow, cx, cy, al):
    a = np.linspace(0, 1, 14)
    nose_top = [(30 + 90 * u, -24 * math.sqrt(max(0, 1 - u * u))) for u in a]
    shape = [(-110, -24)] + nose_top + [(px, -py) for px, py in reversed(nose_top)] + [(-110, 24)]
    npoly(img, glow, _pts(cx, cy, 1.0, shape), GOLD, al)
    for bx in (-72, -52):
        cv2.line(img, (int(cx + bx), int(cy - 24)), (int(cx + bx), int(cy + 24)), C(GOLD, 0.7 * al), 2, cv2.LINE_AA)
    for i, yy in enumerate((-16, 0, 16)):
        cv2.line(img, (int(cx - 300 + 30 * (i % 2)), int(cy + yy)), (int(cx - 135), int(cy + yy)), C(WHITE, 0.5 * al), 2, cv2.LINE_AA)


def il_iss(img, glow, cx, cy, al):
    sc = 0.6
    npoly(img, glow, _pts(cx, cy, sc, [(-225, -7), (225, -7), (225, 7), (-225, 7)]), WHITE, al, 3)
    for x0 in (-212, -158, 112, 166):
        for y0, y1 in ((-96, -12), (12, 96)):
            npoly(img, glow, _pts(cx, cy, sc, [(x0, y0), (x0 + 46, y0), (x0 + 46, y1), (x0, y1)]), GOLD, al, 2)
            for gy in np.linspace(y0, y1, 5)[1:-1]:
                p, q = _pts(cx, cy, sc, [(x0, gy), (x0 + 46, gy)])
                cv2.line(img, (int(p[0]), int(p[1])), (int(q[0]), int(q[1])), C(GOLD, 0.6 * al), 1, cv2.LINE_AA)
    npoly(img, glow, _pts(cx, cy, sc, [(-60, -26), (60, -26), (60, 26), (-60, 26)]), CYAN, al, 3)
    npoly(img, glow, _pts(cx, cy, sc, [(-18, 26), (18, 26), (18, 74), (-18, 74)]), CYAN, al, 3)
    npoly(img, glow, _pts(cx, cy, sc, [(70, 12), (100, 12), (100, 58), (70, 58)]), WHITE, al, 2)


CARDS = [(V_CAR, "Faster than a car!", "highway car: 130 km/h (81 mph)", il_car),
         (V_JET, "Faster than a jet plane!", "jet plane: 900 km/h (560 mph)", il_jet),
         (V_BUL, "Faster than a rifle bullet!", "rifle bullet: ~3,000 km/h (~1,860 mph)", il_bullet),
         (V_ISS, "Faster than the space station!", "space station: 27,600 km/h (17,150 mph)", il_iss)]
POPS = [c[0] for c in CARDS] + [V_SND, V_CEN]
BAND0, BAND1 = 1215, 1495


def card(img, glow, al):
    glow[BAND0:BAND1, 70:W - 70] *= (1 - al)
    roi = img[BAND0:BAND1, 70:W - 70]
    roi[:] = roi * (1 - 0.9 * al) + np.array((28, 16, 12), np.float32) * 0.9 * al
    cv2.rectangle(glow, (70, BAND0), (W - 70, BAND1), C(GOLD, al), 4)


def depth_str(dk):
    if dk < 1: return f"{dk * 1000:.0f} m"
    if dk < 10: return f"{dk:.1f} km"
    return f"{dk:,.0f} km"


# ---------------------------------------------------------------- frame
def core(tv):
    img = bg().copy()
    glow = np.zeros_like(img)
    c = camera(tv)
    s, w, d, v = c['s'], c['w'], c['d'], c['v']
    I = intensity(v)
    near = max(0.0, 1 - 2.5 * w)                  # close-up details
    tw = max(1.5e-3 * s, lerp(46, 6, w))          # tunnel half width (px)
    bot = YS0 + 2 * R * s

    world(img, s, tv)
    # strata + pebbles (close-up only)
    if near > 0:
        for D, amp, ph, fr, k in STRATA:
            yy = YS0 + D * s
            gap = 0.286 * D * s
            a = near * min(1.0, max(0.0, (gap - 5) / 25)) * 0.45
            if a <= 0.01 or yy > H + 20: continue
            xs = np.arange(-10, W + 11, 40)
            pts = np.stack([xs, yy + amp * np.sin(xs * fr + ph)], 1).astype(np.int32)
            col = (72, 86, 100) if k else (38, 48, 60)
            cv2.polylines(img, [pts], False, mix(GROUND, col, a), 2, cv2.LINE_AA)
        for D, u, sz, ang, k in PEBBLES:
            yy = YS0 + D * s
            if yy < YS0 + 4 or yy > H + 20: continue
            r = sz * D * s
            if r < 1.2: continue
            r = min(r, 11.0)
            xx = W / 2 + u * 1.9 * D * s
            if abs(xx - W / 2) < tw + r or xx < -20 or xx > W + 20: continue
            col = (80, 94, 110) if k else (40, 50, 62)
            cv2.ellipse(img, (int(xx), int(yy)), (int(r * 1.5), max(1, int(r))), ang, 0, 360, mix(GROUND, col, near), -1, cv2.LINE_AA)
    # layer boundaries
    ring(img, glow, s, R - 35.0, (60, 110, 170), 2, 0.6 * near)
    ring(img, glow, s, 3480.0, ORANGE, 3, 1.0)
    ring(img, glow, s, 1221.5, GOLD, 3, 1.0)
    ring(img, glow, s, R, GREEN, 4, 1.0)
    if w > 0.3:
        cv2.circle(glow, (W // 2, int(YS0 + R * s)), int(R * s + 6), C(CYAN, 0.35 * w), 8, cv2.LINE_AA)
    # tunnel
    ya, yb = int(YS0) + 2, int(min(H, bot))
    xa, xb = int(round(W / 2 - tw)), int(round(W / 2 + tw))
    if yb > ya:
        img[ya:yb, xa:xb] = TUNNEL
        glow[ya:yb, xa:xb] *= 0.3
        for xe in (xa, xb):
            nline(img, glow, (xe, ya - 2), (xe, yb), CYAN, 0.9, 3 if w < 0.5 else 2)
    # ruler + deepest hole marker
    if near > 0:
        last = -999
        for D, lab in RULER:
            yy = YS0 + D * s
            if yy < YS0 + 18 or yy > BAND1 - 20: continue
            if yy - last < 46: continue
            last = yy
            nline(img, glow, (int(W / 2 - tw - 28), int(yy)), (int(W / 2 - tw), int(yy)), CYAN, near, 3)
            txt(img, lab, yy, 30, GREY, near, x=W / 2 - tw - 38, anchor='r')
        yk = YS0 + 12.262 * s
        if YS0 + 30 < yk < BAND0 - 10:
            for x in range(int(W / 2 + tw + 6), int(W / 2 + tw + 300), 26):
                cv2.line(img, (x, int(yk)), (x + 14, int(yk)), C(GOLD, near), 3, cv2.LINE_AA)
            cx = W / 2 + tw + 160
            txt(img, "deepest hole ever dug", yk - 64, 28, GOLD, near, x=cx)
            txt(img, "12.3 km (Kola, Russia)", yk - 30, 28, GOLD, near, x=cx)
    # motion
    fy = c['fy'] - 0.25 * lerp(110, 52, w) * (1 - w)
    if w < 0.6 and I > 0.02:
        a = (1 - w / 0.6) * min(1.0, I * 1.6) * 0.6
        vel, L = 500 + 2600 * I, 30 + 230 * I
        span = H - YS0
        for i in range(12):
            xo = (hsh(i, 7) * 2 - 1) * (tw - 10)
            yy = (hsh(i, 3) * span + (-1 if c['down'] else 1) * tv * vel) % span + YS0
            cv2.line(img, (int(W / 2 + xo), int(yy)), (int(W / 2 + xo), int(min(H, yy + L))), C(WHITE, a), 2, cv2.LINE_AA)
    if w > 0.5:
        for k, dt in enumerate((0.07, 0.14, 0.21)):
            dp = R - state(treal(tv - dt))[0]
            yp = YS0 + dp * s
            if abs(yp - c['fy']) > 3:
                cv2.line(glow, (W // 2, int(yp)), (W // 2, int(c['fy'])), C(CYAN, 0.9 - 0.25 * k), 10 - 2 * k, cv2.LINE_AA)
                cv2.line(img, (W // 2, int(yp)), (W // 2, int(c['fy'])), C(WHITE, 0.5 - 0.15 * k), 3, cv2.LINE_AA)
    faller(img, glow, W / 2, fy, lerp(110, 52, w), tv)
    if w > 0.8:
        txt(img, "YOU", fy, 24, GREEN, min(1.0, (w - 0.8) / 0.2), x=W / 2 + 24, anchor='l')
    # events
    u = (tv - V_SND) / 0.5
    if 0 <= u < 1:
        rr = int(30 + 420 * ease(u))
        cv2.ellipse(img, (W // 2, int(fy)), (rr, int(rr * 0.45)), 0, 0, 360, C(WHITE, 1 - u), 4, cv2.LINE_AA)
        cv2.ellipse(glow, (W // 2, int(fy)), (rr, int(rr * 0.45)), 0, 0, 360, C(GOLD, 1 - u), 8, cv2.LINE_AA)
    sa = min(1.0, (tv - V_SND) / 0.12) * min(1.0, (V_SND + 1.0 - tv) / 0.2)
    if sa > 0:
        pill(img, W / 2, 800, 560, 74, 0.82 * sa)
        txt_emoji(img, "SOUND BARRIER!", "\U0001F4A5", 800, 40, GOLD, sa)
    for vt, yc in ((V_CEN, EC), (V_EXIT, YS0 + 2 * RPX)):
        u = (tv - vt) / 0.6
        if 0 <= u < 1 and w > 0.9:
            rr = int(10 + 140 * ease(u))
            cv2.circle(img, (W // 2, int(yc)), rr, C(GOLD, 1 - u), 4, cv2.LINE_AA)
            cv2.circle(glow, (W // 2, int(yc)), rr, C(GOLD, 1 - u), 10, cv2.LINE_AA)
    # layer labels (Earth view)
    la = min(1.0, max(0.0, (w - 0.7) / 0.3))
    if la > 0:
        txt(img, "MANTLE", 827, 28, (160, 175, 255), la, x=362)
        txt(img, "OUTER", EC - 14, 22, (130, 205, 255), la, x=440)
        txt(img, "CORE", EC + 14, 22, (130, 205, 255), la, x=440)
        cv2.line(img, (W // 2 - 34, int(EC + 34)), (448, 1032), C(WHITE, 0.8 * la), 2, cv2.LINE_AA)
        txt(img, "INNER CORE", 1050, 22, (170, 240, 255), la, x=395)
    tag(img, "TOP SPEED!", 772, EC, 34, GOLD, min(1.0, (tv - V_CEN + 0.1) / 0.15) * min(1.0, (V_CEN + 1.6 - tv) / 0.25))
    tag(img, "OTHER SIDE!", 772, 1168, 34, GREEN, min(1.0, (tv - V_EXIT + 0.1) / 0.15) * min(1.0, (V_BACK + 0.2 - tv) / 0.25))
    # title + participation
    txt(img, "What if you jumped into", 262, 62, WHITE)
    txt(img, "a hole through the Earth?", 336, 54, (215, 215, 215))
    ga = min(1.0, max(0.0, (5.4 - tv) / 0.4))
    if ga > 0: txt_emoji(img, "Guess how long it takes", "\U0001F447", 398, 42, GREEN, ga)
    # HUD
    ha = 1 - smooth((tv - 24.8) / 0.4)
    if ha > 0.01:
        kmh, mph = v * 3.6, v * 2.236936
        pop = 1.0
        for tp in POPS:
            if 0 <= tv - tp < 0.3: pop = max(pop, 1 + 0.18 * (1 - (tv - tp) / 0.3))
        col = tuple(lerp(GREEN[i], GOLD[i], min(1.0, max(0.0, (I - 0.6) / 0.4))) for i in range(3))
        txt(img, f"{kmh:,.0f} km/h", 470, int(round(70 * pop)), col, ha)
        dd = d if d <= R else 2 * R - d
        tt = int(min(c['tr'], T1))
        txt(img, f"{mph:,.0f} mph  ·  depth {depth_str(max(0.0, dd))}  ·  time {tt // 60}:{tt % 60:02d}", 540, 32, GREY, ha)
    # comparison cards
    for vt, title, sub, fn in CARDS:
        st = vt + 0.05
        if st <= tv < st + PAUSE:
            p = tv - st
            al = min(1.0, p / 0.2) * min(1.0, (st + PAUSE - tv) / 0.25)
            card(img, glow, al)
            txt(img, title, 1252, 44, WHITE, al)
            fn(img, glow, 610 - 170 * ease(p / PAUSE), 1336, al)
            you_flyer(img, glow, 160 + 740 * smooth((p - 0.25) / 1.5), 1410, al)
            txt(img, sub, 1462, 30, GOLD, al)
    # reveal
    st = V_EXIT + 0.2
    if st <= tv < V_ZIN0 + 0.4:
        p = tv - st
        al = min(1.0, p / 0.3) * min(1.0, (V_ZIN0 + 0.4 - tv) / 0.4)
        card(img, glow, al)
        pop = 1 + 0.25 * max(0.0, 1 - p / 0.35)
        txt(img, f"{int(T1 // 60)} MINUTES", 1270, int(round(94 * pop)), GOLD, al)
        txt(img, "to fall through the entire Earth", 1342, 40, WHITE, al * ease((p - 0.5) / 0.3))
        txt(img, "...then you fall back. Forever.", 1402, 40, CYAN, al * ease((p - 1.5) / 0.3))
        txt(img, "*no air, no heat, just gravity · real Earth density (PREM)", 1460, 24, GREY, al * ease((p - 2.0) / 0.3))
    fa = min(1.0, max(0.0, (tv - 25.6) / 0.3)) * min(1.0, max(0.0, (29.4 - tv) / 0.3))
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


# ---------------------------------------------------------------- audio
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
        seg = sig[:e - s0] * g
        L[s0:e] += seg * (1 - max(0.0, pan)); Rt[s0:e] += seg * (1 + min(0.0, pan))

    def hz(m): return 440.0 * 2 ** ((m - 69) / 12)

    def tt(d): return np.arange(int(d * SR)) / SR

    def bell(fs, d=1.0, dec=5.0):
        x = tt(d); return sum(np.sin(2 * np.pi * f * x) for f in fs) * np.exp(-x * dec)

    def boom(d=2.0, f0=40, f1=60, dec=2.2):
        x = tt(d); return np.sin(2 * np.pi * (f0 + f1 * np.exp(-x * 8)) * x) * np.exp(-x * dec)

    def bp(sig, lo, hi): return sosfilt(butter(2, [lo, hi], 'bp', fs=SR, output='sos'), sig)

    def lp(sig, f): return sosfilt(butter(2, f, 'lp', fs=SR, output='sos'), sig)

    def hp(sig, f): return sosfilt(butter(2, f, 'hp', fs=SR, output='sos'), sig)
    # pad Em - C - G - D
    chords = [[52, 55, 59, 64], [48, 52, 55, 60], [43, 50, 55, 59], [50, 54, 57, 62]]
    for i in range(int(DUR / 4) + 1):
        x = tt(4.6)
        env = np.minimum(1, x / 0.8) * np.minimum(1, (4.6 - x) / 0.8)
        for m in chords[i % 4]:
            f = hz(m)
            add((np.sin(2 * np.pi * f * 1.003 * x) * 0.5 + 0.15 * np.sin(2 * np.pi * 2 * f * x)) * env, i * 4.0, 0.03, -0.3)
            add((np.sin(2 * np.pi * f * 0.997 * x) * 0.5 + 0.15 * np.sin(2 * np.pi * 2 * f * x)) * env, i * 4.0, 0.03, 0.3)
    # soft pulse 120 bpm (pause during the reveal)
    x = tt(0.25)
    kick = np.sin(2 * np.pi * (50 + 80 * np.exp(-x * 30)) * x) * np.exp(-x * 14)
    for b in np.arange(0, DUR - 0.5, 0.5):
        if V_EXIT - 0.1 < b < V_BACK: continue
        add(kick, b, 0.22)
    # wind follows your speed
    fr = np.arange(N_FRAMES + 3) / FPS
    Iv = np.array([intensity(camera(t)['v']) for t in fr])
    I = np.interp(np.arange(n) / SR, fr, Iv)
    wob = 1 + 0.18 * np.sin(2 * np.pi * 0.7 * np.arange(n) / SR)
    for ch, pan in ((0, -0.6), (1, 0.6)):
        nz = rng.standard_normal(n)
        wind = lp(nz, 500) * (0.12 + 0.88 * I) * 1.6 + bp(nz, 1200, 5000) * I ** 2 * 0.9
        add(wind * wob * 0.11, 0.0, 1.0, pan)
    # comparison cards: chime + whoosh as you overtake
    for vt, *_ in CARDS:
        add(bell((880, 1320, 1760)), vt + 0.05, 0.08)
        x = tt(0.6)
        wh = bp(rng.standard_normal(len(x)), 700, 4000) * np.sin(np.pi * x / 0.6) ** 2
        add(wh * np.linspace(1, 0.2, len(x)), vt + 0.75, 0.28, -0.6)
        add(wh * np.linspace(0.2, 1, len(x)), vt + 0.75, 0.28, 0.6)
    # sonic boom
    x = tt(0.05)
    crack = hp(rng.standard_normal(len(x)), 900) * np.exp(-x * 90)
    add(crack, V_SND, 0.55); add(crack, V_SND + 0.12, 0.45)
    add(boom(1.2, 38, 50, 3.0), V_SND, 0.8)
    # zoom out / zoom in whoosh
    for t0, dur in ((V_ZOOM0, V_ZOOM1 - V_ZOOM0), (V_ZIN0, V_ZIN1 - V_ZIN0)):
        x = tt(dur)
        add(bp(rng.standard_normal(len(x)), 800, 6000) * np.sin(np.pi * x / dur) ** 2, t0, 0.22)
    # entering the core: rumble
    x = tt(1.6)
    add((lp(rng.standard_normal(len(x)), 120) * 3 + np.sin(2 * np.pi * 38 * x)) * np.minimum(1, x / 0.2) * np.exp(-x * 1.8), V_CMB, 0.45)
    # centre: deep hit + shimmer
    add(boom(1.8, 34, 40, 2.4), V_CEN, 0.6); add(bell((1320, 1980, 2640), 1.2, 4), V_CEN, 0.05)
    # riser into the arrival, then ding + boom
    x = tt(1.4)
    add(hp(rng.standard_normal(len(x)), 2000) * (x / 1.4) ** 2, V_EXIT - 1.4, 0.16)
    add(np.sin(2 * np.pi * (200 * x + 150 * x * x)) * (x / 1.4) ** 2, V_EXIT - 1.4, 0.05)
    add(bell((880, 1320, 1760), 1.6, 3), V_EXIT, 0.12); add(boom(2.5), V_EXIT, 0.7)
    # falling back
    x = tt(1.0)
    add(bp(rng.standard_normal(len(x)), 400, 3000) * np.sin(np.pi * x) ** 2, V_BACK, 0.25)
    st = np.stack([L, Rt], 1)
    endi = int(DUR * SR)
    st = st[:endi]
    fade = int(XFADE * SR)
    st[-fade:] *= np.linspace(1, 0, fade)[:, None]
    st[:int(0.01 * SR)] *= np.linspace(0, 1, int(0.01 * SR))[:, None]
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
        print(f"mass {M_EARTH:.4e} kg, g_surface {G_SURF:.3f}, one way {T1:.1f} s = {T1 / 60:.2f} min, "
              f"centre {TC:.1f} s, vmax {VMAX:.0f} m/s = {VMAX * 3.6:,.0f} km/h = {VMAX * 2.236936:,.0f} mph")
        for nm, t in (('car', T_CAR), ('jet', T_JET), ('sound', T_SND), ('kola', T_KOLA), ('bullet', T_BUL),
                      ('CMB', T_CMB), ('ISS', T_ISS), ('ICB', T_ICB), ('centre', TC)):
            y, v, _ = state(t)
            print(f"  {nm:7s} real {t:8.2f} s  video {tv_of(t):6.2f} s  depth {R - y:9.3f} km  {v * 3.6:9,.0f} km/h")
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
