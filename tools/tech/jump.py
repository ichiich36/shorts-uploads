"""What if #5: how high could you jump on other worlds?
Same push everywhere: a normal 50 cm standing jump on Earth (take-off 3.13 m/s), mean surface gravity, no spacesuit.
The neon stick figure jumps on Earth, Mars, the Moon, Pluto, Ceres, Deimos and comet 67P. The camera zooms out until
the apex fits; next to it stands a neon object at the same scale (cat, sports car, basketball hoop, giraffe, 5-story
building, 3 Burj Khalifas). On 67P the take-off speed beats the escape speed: you never come back (climax, last 15 %).
Ends with a teaser for What if #6 (all the gold ever mined as one cube) + "Follow for What if #6", loops to frame 0.
Look and helpers as sunball.py / stack.py. Every number is computed below (python3 jump.py info).
python3 jump.py info | stills t1 t2 ... | sheet t1 t2 ... | audio out.wav | build out.mp4
"""
import sys, os, math, json, subprocess
import numpy as np, cv2

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sunball import (W, H, FPS, CYAN, GREEN, GOLD, WHITE, GREY, ORANGE, txt, text_w, txt_emoji, pill, hsh, C, seg,
                     npoly, rect_fill, bg, smooth, ease, lerp, pulse, card)
from stack import burj

# ---------------------------------------------------------------- numbers
G0, H0 = 9.80665, 0.5                  # standard gravity; a normal 50 cm standing jump on Earth
V0 = math.sqrt(2 * G0 * H0)            # take-off speed 3.13 m/s = the same push on every world
GC = 6.6743e-11
FT, MI, PERSON = 0.3048, 1609.344, 1.75
WORLDS = [  # name, GM (m^3/s^2, NASA fact sheets), mean radius (m), line colour, fill colour (BGR)
    ("EARTH", G0 * 6_371_000.0 ** 2, 6_371_000.0, (120, 235, 120), (30, 64, 30)),
    ("MARS", 4.282837e13, 3_389_500.0, (70, 125, 255), (24, 38, 96)),
    ("THE MOON", 4.9028e12, 1_737_400.0, (225, 225, 225), (64, 64, 64)),
    ("PLUTO", 8.693e11, 1_188_300.0, (175, 210, 250), (60, 68, 90)),
    ("CERES", 6.26284e10, 469_730.0, (215, 200, 180), (66, 60, 54)),
    ("DEIMOS", GC * 1.4762e15, 6_200.0, (130, 170, 215), (44, 58, 76)),     # moon of Mars, 15 x 12 x 11 km
    ("COMET 67P", GC * 9.982e12, 1_650.0, (215, 215, 205), (50, 50, 48))]    # Rosetta: 1.0e13 kg, 4 km "duck"
LOBE = (2050.0, 1650.0)                                      # 67P big lobe (half axes, m); you stand on top
HEAD = (2450.0, -800.0, 1300.0, 1100.0, 30.0)                # small lobe: centre, half axes, tilt (deg)
BURJ_H = 828.0


def jump(gm, r):
    """apex height and air time for take-off speed V0 (radial Kepler orbit, exact for any gravity)"""
    e = V0 * V0 / 2
    if e >= gm / r: return math.inf, math.inf
    a = gm / (2 * (gm / r - e))
    e0 = math.acos(1 - r / a)
    return 2 * a - r, 2 * math.sqrt(a ** 3 / gm) * (math.pi - e0 + math.sin(e0))


GRAV = [w[1] / w[2] ** 2 for w in WORLDS]
HJ, TJ = zip(*[jump(w[1], w[2]) for w in WORLDS])
GM7, R7 = WORLDS[6][1], WORLDS[6][2]
V_ESC7 = math.sqrt(2 * GM7 / R7)                             # escape speed from 67P (point mass, ~0.9 m/s)
_RR = R7 + np.concatenate([[0.0], np.geomspace(1e-3, 1e12, 6000)])
_VV = np.sqrt(V0 ** 2 - 2 * GM7 * (1 / R7 - 1 / _RR))
_TT = np.concatenate([[0.0], np.cumsum(np.diff(_RR) * 2 / (_VV[1:] + _VV[:-1]))])


def esc_alt(tau): return float(np.interp(tau, _TT, _RR)) - R7


def fmt_m(d):
    if d < 10: return f"{d:.2f} m"
    if d < 100: return f"{d:.1f} m"
    if d < 1000: return f"{d:.0f} m"
    if d < 100000: return f"{d / 1000:.1f} km"
    return f"{d / 1000:,.0f} km"


def fmt_ft(d):
    f = d / FT
    if f < 10: return f"{f:.1f} ft"
    if f < 5280: return f"{f:,.0f} ft"
    return f"{d / MI:.1f} mi"


def fmt_t(t):
    if t < 1: return f"{t:.2f} s"
    if t < 10: return f"{t:.1f} s"
    if t < 60: return f"{t:.0f} s"
    if t < 3600: return f"{t / 60:.0f} min"
    hh, mm = divmod(int(round(t / 60)), 60)
    return f"{hh} h {mm} min"


def fmt_clock(t):
    if t < 60: return f"{t:.0f} s"
    if t < 3600: m, s = divmod(int(t), 60); return f"{m} min {s:02d} s"
    if t < 86400: hh, mm = divmod(int(t / 60), 60); return f"{hh} h {mm:02d} min"
    d, hh = divmod(int(t / 3600), 24)
    return f"{d} day{'s' if d > 1 else ''} {hh} h"


def pct(g):
    p = g / G0 * 100
    if p >= 10: return f"{p:.0f}%"
    return f"{p:.{max(0, 1 - math.floor(math.log10(p)))}f}%"


GTXT = ["gravity " + ("≈ " if k >= 5 else "") + pct(GRAV[k]) for k in range(7)]

# ---------------------------------------------------------------- timeline (video seconds)
CROUCH = 0.2
S = [0.0, 2.3, 6.0, 9.9, 13.9, 17.9, 22.9]                   # cut to world k
RISE = [None, 0.85, 0.95, 1.0, 1.1, 1.7]
T_OFF = [None] + [S[k] + CROUCH for k in range(1, 7)]         # take-off
TA = [None] + [T_OFF[k] + RISE[k] for k in range(1, 6)]       # apex
ESC = 4.3
T_REV = T_OFF[6] + ESC                                        # "you'd never come back"
T_ASK, T_TZ, T_CTA = T_REV + 1.2, T_REV + 2.0, T_REV + 2.4
DUR, XFADE = T_CTA + 2.4, 0.5
N_FRAMES = int(round(DUR * FPS))
HOP_T, HOP_G, HOP0 = 2 * V0 / G0, 0.16, -0.2                  # Earth: real-time hops, already in the air at frame 0
Z = 1.3
HI_S, HI_E = Z * 2.1, Z * (H0 + 2.1)


def _tl():  # time-lapse on 67P: 1 s of air time after 0.5 s of video, 2 days at the reveal
    lo, hi = 0.05, 5.0
    for _ in range(200):
        c = (lo + hi) / 2
        if math.expm1(ESC / c) / math.expm1(0.5 / c) > 172_800: lo = c
        else: hi = c
    return c, 1.0 / math.expm1(0.5 / c)


TL_C, TL_A = _tl()


def tau(u): return TL_A * math.expm1(max(0.0, u) / TL_C)


def state(t):
    """world k, your altitude y (m), crouch c, arms a, camera top hi / bottom lo (m)"""
    t = max(t, 0.0)
    k = max(i for i in range(7) if t >= S[i])
    if k == 0:
        u = (t - HOP0) % (HOP_T + HOP_G)
        if u < HOP_T:
            p = u / HOP_T
            return 0, 4 * H0 * p * (1 - p), 0.1, smooth(p / 0.25) * smooth((1 - p) / 0.2), HI_E, 0.0
        return 0, 0.0, math.sin(math.pi * (u - HOP_T) / HOP_G), 0.0, HI_E, 0.0
    if t < T_OFF[k]:
        return k, 0.0, math.sin(math.pi * (t - S[k]) / CROUCH), 0.0, HI_S, 0.0
    if k < 6:
        h = HJ[k]
        if t < TA[k]:
            p = (t - T_OFF[k]) / RISE[k]
            y = math.exp(lerp(math.log(2.1), math.log(h + 2.1), 1 - (1 - p) ** 2)) - 2.1
            return k, y, 0.2, smooth(p / 0.3), Z * (y + 2.1), 0.0
        return k, h, 0.25, 1.0, Z * (h + 2.1) * (1 + 0.04 * ease((t - TA[k]) / (S[k + 1] - TA[k]))), 0.0
    y = esc_alt(tau(min(t, T_REV) - T_OFF[6]))
    hi = Z * (y + 2.1)
    lo = -3600.0 * smooth((math.log10(hi) - 2.9) / 0.9)
    if t > T_REV: y += (hi - lo) * 0.6 * smooth((t - T_REV - 0.4) / 1.3)   # flies off the top
    return 6, y, 0.2, 1.0, hi, lo


XJ, YG, YT = 380.0, 1150.0, 690.0


def view(hi, lo):
    s = (YG - YT) / (hi - lo)
    return s, YG + lo * s                                     # px per m, screen y of the ground under you


def zspeed(t, dt=1 / 120):
    a, b = state(t + dt), state(t - dt)
    return abs(math.log(a[4] - a[5]) - math.log(b[4] - b[5])) / (2 * dt)


# ---------------------------------------------------------------- drawing
def nell(img, glow, c, ax, ang, col, al, th=3):
    cc = (int(round(c[0])), int(round(c[1])))
    aa = (max(1, int(round(ax[0]))), max(1, int(round(ax[1]))))
    cv2.ellipse(img, cc, aa, ang, 0, 360, C(col, al), th, cv2.LINE_AA)
    cv2.ellipse(glow, cc, aa, ang, 0, 360, C(col, 0.7 * al), th + 2, cv2.LINE_AA)


def _q(bx, by, s): return lambda x, y: (bx + x * s, by - y * s)


def _th(s, k): return max(2, min(4, int(round(s * k))))


PINK = (200, 90, 255)
CAR = [(-2.25, 0.3), (-2.3, 0.62), (-1.6, 0.8), (-0.7, 1.2), (0.5, 1.2), (1.45, 0.9), (2.25, 0.82), (2.3, 0.3)]
CARW = [(-0.62, 1.1), (0.45, 1.1), (1.15, 0.88), (-1.3, 0.86)]


def o_cat(img, glow, bx, by, s, al):
    q, th = _q(bx, by, s), _th(s, 0.02)
    nell(img, glow, q(0.0, 0.15), (0.19 * s, 0.075 * s), 0, ORANGE, al, th)
    nell(img, glow, q(-0.21, 0.22), (0.065 * s, 0.06 * s), 0, ORANGE, al, th)
    npoly(img, glow, [q(-0.255, 0.25), q(-0.25, 0.31), q(-0.215, 0.275)], ORANGE, al, th, False)
    npoly(img, glow, [q(-0.205, 0.275), q(-0.17, 0.31), q(-0.165, 0.25)], ORANGE, al, th, False)
    for x in (-0.13, -0.07, 0.08, 0.14): seg(img, glow, q(x, 0.085), q(x, 0.0), ORANGE, al, th)
    npoly(img, glow, [q(0.18, 0.17), q(0.25, 0.2), q(0.29, 0.27), q(0.27, 0.33)], ORANGE, al, th, False)


def o_car(img, glow, bx, by, s, al):
    q, th = _q(bx, by, s), _th(s, 0.025)
    npoly(img, glow, [q(*p) for p in CAR], PINK, al, th, True)
    npoly(img, glow, [q(*p) for p in CARW], PINK, 0.8 * al, max(2, th - 1), True)
    for x in (-1.45, 1.45):
        nell(img, glow, q(x, 0.33), (0.33 * s, 0.33 * s), 0, WHITE, al, th)
        nell(img, glow, q(x, 0.33), (0.12 * s, 0.12 * s), 0, GREY, 0.8 * al, max(2, th - 1))


def o_hoop(img, glow, bx, by, s, al):
    q, th = _q(bx, by, s), _th(s, 0.04)
    seg(img, glow, q(1.25, 0), q(1.25, 3.45), GREY, al, th + 1)
    seg(img, glow, q(1.25, 3.45), q(0.32, 3.45), GREY, al, th)
    seg(img, glow, q(0.32, 2.9), q(0.32, 3.97), WHITE, al, th + 2)
    seg(img, glow, q(0.32, 3.05), q(0.23, 3.05), ORANGE, al, th)
    nell(img, glow, q(0.0, 3.05), (0.23 * s, 0.05 * s), 0, ORANGE, al, th)
    for x0, x1 in ((-0.23, -0.14), (-0.08, -0.05), (0.08, 0.05), (0.23, 0.14)):
        seg(img, glow, q(x0, 3.04), q(x1, 2.62), WHITE, 0.6 * al, max(1, th - 1), 0.3)
    seg(img, glow, q(-0.14, 2.62), q(0.14, 2.62), WHITE, 0.6 * al, max(1, th - 1), 0.3)


def o_giraffe(img, glow, bx, by, s, al):
    q, th = _q(bx, by, s), _th(s, 0.06)
    for x0, x1 in ((-0.75, -0.8), (-0.5, -0.5), (0.55, 0.6), (0.8, 0.85)):
        seg(img, glow, q(x0, 1.98), q(x1, 0.0), GOLD, al, th)
    npoly(img, glow, [q(-0.95, 2.0), q(-0.95, 2.55), q(-0.6, 2.8), q(0.6, 2.55), q(1.0, 2.45), q(1.0, 2.0)],
          GOLD, al, th, True)
    seg(img, glow, q(-0.95, 2.55), q(-1.42, 4.95), GOLD, al, th)
    seg(img, glow, q(-0.6, 2.8), q(-1.12, 5.02), GOLD, al, th)
    nell(img, glow, q(-1.45, 5.08), (0.34 * s, 0.14 * s), -25, GOLD, al, th)
    for x in (-1.38, -1.24):
        seg(img, glow, q(x, 5.18), q(x + 0.02, 5.42), GOLD, al, th)
        nell(img, glow, q(x + 0.02, 5.45), (0.05 * s, 0.05 * s), 0, GOLD, al, th)
    seg(img, glow, q(1.0, 2.42), q(1.3, 1.75), GOLD, al, th)
    for x, yv in ((-0.5, 2.3), (0.0, 2.35), (0.45, 2.25), (-1.05, 3.4), (-1.22, 4.2)):
        nell(img, glow, q(x, yv), (0.1 * s, 0.08 * s), 0, ORANGE, 0.7 * al, max(1, th - 1))


def o_building(img, glow, bx, by, s, al):
    q, th = _q(bx, by, s), _th(s, 0.12)
    npoly(img, glow, [q(-5, 0), q(-5, 15), q(5, 15), q(5, 0)], CYAN, al, th, False)
    seg(img, glow, q(2.5, 15), q(2.5, 16.5), CYAN, al, max(2, th - 1))
    for f in range(5):
        for cx in (-3.0, 0.0, 3.0):
            if f == 0 and cx == 0:
                rect_fill(img, *q(-0.8, 2.3), *q(0.8, 0), (60, 120, 200), 0.7 * al); continue
            rect_fill(img, *q(cx - 0.8, 3 * f + 2.3), *q(cx + 0.8, 3 * f + 0.9), (90, 200, 255), 0.6 * al)


def o_burj(img, glow, bx, by, s, al):
    h = BURJ_H * s
    for i in range(3): burj(img, glow, bx, by - i * h, h, al)


# draw, dx (m right of you), left extent (m), label x (m), ground label, card line, emoji, footnote, object height (m)
OBJ = [(o_cat, 1.0, -0.27, 0.0, "CAT", "you clear a cat", "\U0001F408",
        "same push on every world: a 50 cm jump on Earth", 0.33),
       (o_car, 3.0, -2.3, 0.0, "SPORTS CAR", "you clear a sports car!", "\U0001F3CE", "sports car ≈ 1.2 m tall", 1.2),
       (o_hoop, 0.85, -0.25, 0.6, "HOOP", "feet at rim height: dunk!", "\U0001F3C0", "basketball rim: 3.05 m (10 ft)", 3.05),
       (o_giraffe, 3.6, -1.6, -0.2, "GIRAFFE", "higher than a giraffe!", "\U0001F992", "tall giraffe ≈ 5.5 m", 5.5),
       (o_building, 11.0, -5.0, 0.0, "5-STORY BUILDING", "over a 5-story building!", "\U0001F3E2", "5 stories ≈ 15 m", 15.0),
       (o_burj, 1400.0, -60.0, 0.0, "3× BURJ KHALIFA", "over 3 Burj Khalifas stacked!", "\U0001F3D9",
        "*estimate: Deimos is potato-shaped · Burj Khalifa 828 m", 3 * BURJ_H)]


def objects(img, glow, k, s, yb):
    if k >= 6: return
    fn, dx, left, lx, lname = OBJ[k][:5]
    if XJ + (dx + left) * s > W + 20: return
    r = WORLDS[k][2]
    by = yb + (r - math.sqrt(max(0.0, r * r - dx * dx))) * s     # curved ground (Deimos)
    fn(img, glow, XJ + dx * s, by, s, 1.0)
    if OBJ[k][8] * s > 30:
        if k == 5: txt(img, lname, by - 0.5 * OBJ[k][8] * s, 24, WHITE, 0.9, x=XJ + dx * s + 22, anchor='l')
        else: txt(img, lname, by + 32, 24, WHITE, 0.9, x=XJ + (dx + lx) * s)


def jumper(img, glow, x, yf, hp, c, a, tv):
    if hp < 8:
        cc = (int(round(x)), int(round(yf - 4)))
        cv2.circle(glow, cc, 12, C(CYAN, 0.9), -1, cv2.LINE_AA)
        cv2.circle(img, cc, 5, WHITE, -1, cv2.LINE_AA)
        return yf - 10
    th = max(2, int(hp / 50))
    hip = yf - (0.47 - 0.15 * c) * hp
    neck = hip - 0.32 * hp
    hr = 0.075 * hp
    hc = (int(round(x)), int(round(neck - hr - 0.015 * hp)))
    cv2.circle(img, hc, max(2, int(hr)), CYAN, th, cv2.LINE_AA)
    cv2.circle(glow, hc, max(2, int(hr)), C(CYAN, 0.7), th + 2, cv2.LINE_AA)
    seg(img, glow, (x, neck), (x, hip), CYAN, 1.0, th)
    sh = (x, neck + 0.04 * hp)
    for sg in (-1, 1):
        knee = (x + sg * (0.07 + 0.09 * c) * hp, (hip + yf) / 2 - 0.02 * hp)
        seg(img, glow, (x, hip), knee, CYAN, 1.0, th)
        seg(img, glow, knee, (x + sg * 0.1 * hp, yf), CYAN, 1.0, th)
        wv = math.sin(tv * 7 + sg) * 0.03 * hp * a
        hand = (x + sg * lerp(0.15, 0.24, a) * hp, lerp(hip + 0.03 * hp, neck - 0.3 * hp, a) + wv)
        elb = ((sh[0] + hand[0]) / 2 + sg * 0.05 * hp, (sh[1] + hand[1]) / 2)
        seg(img, glow, sh, elb, CYAN, 1.0, th)
        seg(img, glow, elb, hand, CYAN, 1.0, th)
    return hc[1] - hr


Y_M0, Y_M1, Y_M2, Y_M3 = 575, 665, 1345, 1440
_yy = np.arange(H, dtype=np.float32)
MASK = (np.clip((_yy - Y_M0) / (Y_M1 - Y_M0), 0, 1) * np.clip((Y_M3 - _yy) / (Y_M3 - Y_M2), 0, 1))[:, None, None]
_XS = np.arange(W, dtype=np.float64)
_YS = np.arange(Y_M0, Y_M3, dtype=np.float64)
K3 = np.ones((3, 3), np.uint8)


def surface(img, glow, k, s, yb):
    lc, fc = WORLDS[k][3], WORLDS[k][4]
    X, Y = ((_XS - XJ) / s)[None, :], ((yb - _YS) / s)[:, None]
    if k < 6:
        r = WORLDS[k][2]
        m = X * X + Y * (Y + 2 * r) <= 0
    else:
        a, b = LOBE
        m = (X / a) ** 2 + (Y / b) * (Y / b + 2) <= 0
        cx, cy, ha, hb, ang = HEAD
        ca, sa = math.cos(math.radians(ang)), math.sin(math.radians(ang))
        dx, dy = X - cx, Y - cy
        m |= ((dx * ca + dy * sa) / ha) ** 2 + ((dy * ca - dx * sa) / hb) ** 2 <= 1
    if not m.any(): return
    reg, greg = img[Y_M0:Y_M3], glow[Y_M0:Y_M3]
    reg[m] = reg[m] * 0.1 + np.array(fc, np.float32) * 0.9
    e = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_GRADIENT, K3)
    reg[e > 0] = lc
    greg[cv2.dilate(e, K3) > 0] += np.array(C(lc, 0.55), np.float32)


def planet(img, glow, cx, cy, r, fill, line):
    c = (int(cx), int(cy))
    cv2.circle(img, c, int(r), fill, -1, cv2.LINE_AA)
    cv2.circle(img, c, int(r), line, 3, cv2.LINE_AA)
    cv2.circle(glow, c, int(r + 2), C(line, 0.7), 6, cv2.LINE_AA)


def sky_extra(img, glow, k):
    if k == 2:                                                 # Earth in the lunar sky
        planet(img, glow, 860, 720, 30, (150, 95, 30), (255, 200, 90))
        cv2.ellipse(img, (852, 714), (12, 8), 20, 0, 360, (80, 160, 70), -1, cv2.LINE_AA)
    if k == 5:                                                 # Mars above its little moon
        planet(img, glow, 835, 660, 85, (30, 55, 140), (70, 125, 255))


def nice(x):
    e = 10 ** math.floor(math.log10(x))
    for m in (1, 2, 5, 10):
        if m * e >= x: return m * e


def fmt_r(v):
    if v < 1000: return f"{v:g} m"
    if v < 1e5: return f"{v / 1000:g} km"
    return f"{v / 1000:,.0f} km"


def ruler(img, s, yb, hi):
    st = nice(hi / 5.0)
    seg(img, None, (70, min(yb, Y_M3)), (70, YT - 60), GREY, 0.35, 2, 0)
    v = st
    while v < hi * 1.02:
        yy = yb - v * s
        if yy < YT - 70: break
        if yy < Y_M3:
            seg(img, None, (58, yy), (82, yy), GREY, 0.7, 2, 0)
            txt(img, fmt_r(round(v, 6)), yy, 22, GREY, 0.75, x=92, anchor='l')
        v += st


def hline(img, glow, yy, lab):
    for xx in np.arange(160, 930, 26): seg(img, glow, (xx, yy), (xx + 14, yy), GOLD, 0.85, 2, 0.6)
    txt(img, lab, yy - 28, 32, GOLD, 1.0, x=930, anchor='r')


def apply_mask(img, glow):
    B = bg()
    img[:Y_M0] = B[:Y_M0]; img[Y_M3:] = B[Y_M3:]
    glow[:Y_M0] = 0; glow[Y_M3:] = 0
    m = MASK[Y_M0:Y_M3]
    img[Y_M0:Y_M3] = B[Y_M0:Y_M3] + (img[Y_M0:Y_M3] - B[Y_M0:Y_M3]) * m
    glow[Y_M0:Y_M3] *= m


def gold_cube(img, glow, cx, cy, a, tv):
    if a < 2: return
    dx, dy = a * 0.866, a * 0.5
    c0 = (cx, cy)
    faces = [([c0, (cx - dx, cy - dy), (cx, cy - 2 * dy), (cx + dx, cy - dy)], (120, 230, 255)),
             ([c0, (cx - dx, cy - dy), (cx - dx, cy - dy + a), (cx, cy + a)], (40, 175, 235)),
             ([c0, (cx + dx, cy - dy), (cx + dx, cy - dy + a), (cx, cy + a)], (20, 120, 185))]
    for pts, col in faces:
        p = np.round(np.array(pts)).astype(np.int32)
        cv2.fillPoly(img, [p], col, cv2.LINE_AA)
        npoly(img, glow, pts, GOLD, 1.0, 3, True)
    for i in range(5):                                         # sparkles
        u = (tv * 1.3 + hsh(i, 3)) % 1.0
        sx, sy = cx + (hsh(i, 4) - 0.5) * 2.6 * a, cy - a + (hsh(i, 5) - 0.2) * 2.2 * a
        r = 18 * math.sin(math.pi * u)
        seg(img, glow, (sx - r, sy), (sx + r, sy), WHITE, 0.9, 2, 1.0)
        seg(img, glow, (sx, sy - r), (sx, sy + r), WHITE, 0.9, 2, 1.0)


def core(tv):
    img = bg().copy()
    glow = np.zeros_like(img)
    k, y, c, a, hi, lo = state(tv)
    s, yb = view(hi, lo)
    sky_extra(img, glow, k)
    surface(img, glow, k, s, yb)
    ruler(img, s, yb, hi)
    objects(img, glow, k, s, yb)
    yf = yb - y * s
    if k == 0 and tv > HOP0 + HOP_T / 2: hline(img, glow, yb - H0 * s, fmt_m(H0))
    elif 0 < k < 6 and tv >= T_OFF[k]: hline(img, glow, yf, ("≈ " if k == 5 else "") + fmt_m(y))
    if k > 0: pulse(img, glow, (int(XJ), int(yb)), GOLD, (tv - T_OFF[k]) / 0.5, 10, 140)
    if 0 < k < 6: pulse(img, glow, (int(XJ), int(yf)), GOLD, (tv - TA[k]) / 0.6, 20, 160)
    if k == 6 and tv > T_OFF[6] + 0.3:                         # dashed trail back to the comet
        for yy in np.arange(yb - 10, yf + 16, -22):
            seg(img, glow, (XJ, yy), (XJ, max(yf + 16, yy - 12)), CYAN, 0.5, 2, 0.4)
    hp = PERSON * s
    top = jumper(img, glow, XJ, yf, hp, c, a, tv)
    if hp < 8: txt(img, "YOU", yf - 30, 24, WHITE, 1.0, x=XJ + 14, anchor='l')
    elif hp < 70: txt(img, "YOU", top - 20, 24, WHITE, 1.0, x=XJ)
    za = min(1.0, max(0.0, (zspeed(tv) - 2.0) / 2.5))          # speed lines while the camera rushes out
    if za > 0.01:
        for i in range(16):
            x = 40 + hsh(i, 1) * (W - 80)
            if abs(x - XJ) < 110: continue
            yy = YT - 80 + ((hsh(i, 2) * 900 + tv * 2300) % 900)
            cv2.line(img, (int(x), int(yy)), (int(x), int(yy + 50 + 170 * za)), C(WHITE, 0.4 * za), 2, cv2.LINE_AA)
    apply_mask(img, glow)
    if k > 0 and 0 <= tv - S[k] < 0.15:                        # flash on every cut
        f = 0.35 * (1 - (tv - S[k]) / 0.15)
        img[Y_M0:Y_M3] += (255 - img[Y_M0:Y_M3]) * f
    da = smooth((tv - T_TZ) / 0.3)
    if da > 0:                                                 # teaser for What if #6
        B = bg()[Y_M0:Y_M3]
        img[Y_M0:Y_M3] = B + (img[Y_M0:Y_M3] - B) * (1 - 0.7 * da)
        glow[Y_M0:Y_M3] *= (1 - 0.7 * da)
        gold_cube(img, glow, 540, 930, 150 * ease((tv - T_TZ) / 0.45), tv)
    # title + participation
    pill(img, W / 2, 240, text_w("WHAT IF #5", 34) + 70, 56, 0.9)
    txt(img, "WHAT IF #5", 240, 34, GOLD)
    txt(img, "You jumped on", 306, 64, WHITE)
    txt_emoji(img, "other worlds?", "\U0001F680", 378, 60, (215, 215, 215))
    ga = min(1.0, max(0.0, (6.0 - tv) / 0.4))
    if ga > 0: txt_emoji(img, "Guess how high you'd go", "\U0001F447", 442, 40, GREEN, ga)
    qa = smooth((tv - T_ASK) / 0.4)
    if qa > 0: txt_emoji(img, "Which world would you pick?", "\U0001F447", 442, 40, GREEN, qa)
    # world + gravity
    ha = 1 - smooth((tv - (T_CTA - 0.3)) / 0.3)
    if ha > 0.01:
        pop = 1 + 0.25 * max(0.0, 1 - (tv - S[k]) / 0.25) if k > 0 else 1.0
        s1 = int(round(48 * pop))
        w1, w2 = text_w(WORLDS[k][0], s1), text_w(GTXT[k], 30)
        x0 = W / 2 - (w1 + 22 + w2) / 2
        txt(img, WORLDS[k][0], 508, s1, WORLDS[k][3], ha, x=x0, anchor='l')
        txt(img, GTXT[k], 511, 30, GREY, ha, x=x0 + w1 + 22, anchor='l')
    # cards
    st, en = (0.55, S[1] - 0.1) if k == 0 else ((TA[k] + 0.05, S[k + 1] - 0.1) if k < 6 else (0, 0))
    if st <= tv < en:
        p = tv - st
        al = min(1.0, p / 0.2) * min(1.0, (en - tv) / 0.2)
        card(img, glow, al)
        pre = "≈ " if k == 5 else ""
        l1 = f"{pre}{fmt_m(HJ[k])} ({fmt_ft(HJ[k])}) high"
        sz = 54
        while text_w(l1, sz) > 900: sz -= 2
        txt(img, l1, 1264, int(round(sz * (1 + 0.18 * max(0.0, 1 - p / 0.3)))), WHITE, al)
        txt_emoji(img, f"{pre}{fmt_t(TJ[k])} in the air", "⏱", 1338, 36, CYAN, al)
        txt_emoji(img, OBJ[k][5], OBJ[k][6], 1406, 42, GOLD, al * ease((p - 0.3) / 0.3))
        txt(img, OBJ[k][7], 1466, 22, GREY, al * ease((p - 0.5) / 0.3))
    if k == 6 and T_OFF[6] + 0.6 <= tv < T_REV:
        al = min(1.0, (tv - T_OFF[6] - 0.6) / 0.2)
        card(img, glow, al)
        txt(img, f"AIR TIME: {fmt_clock(tau(tv - T_OFF[6]))}", 1268, 50, WHITE, al)
        txt(img, f"{fmt_m(y)} up and still rising...", 1342, 36, CYAN, al)
        txt(img, "will you ever come back down?", 1412, 38, GOLD, al)
    rv = smooth((tv - T_REV) / 0.25) * (1 - smooth((tv - T_TZ) / 0.25))
    if rv > 0.01:
        p = tv - T_REV
        card(img, glow, rv)
        txt_emoji(img, "YOU'D NEVER COME BACK", "\U0001F680", 1262,
                  int(round(50 * (1 + 0.25 * max(0.0, 1 - p / 0.35)))), GOLD, rv)
        txt(img, f"escape speed here: under 1 m/s", 1338, 36, WHITE, rv)
        txt(img, f"your jump: {V0:.1f} m/s, so you drift away forever", 1400, 32, CYAN, rv)
        txt(img, "*estimates: mean gravity, no spacesuit", 1462, 22, GREY, rv)
    ta = smooth((tv - T_TZ) / 0.25)
    if ta > 0.01:
        card(img, glow, ta)
        txt(img, "NEXT: WHAT IF #6", 1268, 48, GOLD, ta)
        txt(img, "All the gold ever mined", 1345, 42, WHITE, ta)
        txt(img, "in ONE cube. How big?", 1412, 42, WHITE, ta)
    fa = min(1.0, max(0.0, (tv - T_CTA) / 0.3)) * min(1.0, max(0.0, (DUR - 0.45 - tv) / 0.3))
    if fa > 0:
        sF = "Follow for What if #6"
        pill(img, W / 2, 524, text_w(sF, 46) + 90, 90, 0.9 * fa)
        txt(img, sF, 524, 46, WHITE, fa)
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
    rng = np.random.default_rng(5)

    def add(sig, t0, g=1.0, pan=0.0):
        s0 = int(round(t0 * SR))
        if s0 < 0: sig, s0 = sig[-s0:], 0
        e = min(n, s0 + len(sig))
        if e <= s0: return
        sg = sig[:e - s0] * g
        L[s0:e] += sg * (1 - max(0.0, pan)); Rt[s0:e] += sg * (1 + min(0.0, pan))

    def hz(m): return 440.0 * 2 ** ((m - 69) / 12)

    def tt(d): return np.arange(int(d * SR)) / SR

    def bell(fs, d=1.0, dec=5.0):
        x = tt(d); return sum(np.sin(2 * np.pi * f * x) for f in fs) * np.exp(-x * dec)

    def boom(d=2.0, f0=40, f1=60, dec=2.2):
        x = tt(d); return np.sin(2 * np.pi * (f0 + f1 * np.exp(-x * 8)) * x) * np.exp(-x * dec)

    def bp(sig, lo, hi): return sosfilt(butter(2, [lo, hi], 'bp', fs=SR, output='sos'), sig)

    def lp(sig, f): return sosfilt(butter(2, f, 'lp', fs=SR, output='sos'), sig)

    def hp(sig, f): return sosfilt(butter(2, f, 'hp', fs=SR, output='sos'), sig)

    def boing(d, f0, f1):                                      # springy take-off
        x = tt(d)
        f = (f0 + (f1 - f0) * (1 - np.exp(-x * 5 / d))) * (1 + 0.04 * np.sin(2 * np.pi * 9 * x))
        ph = 2 * np.pi * np.cumsum(f) / SR
        return (np.sin(ph) + 0.35 * np.sin(2 * ph)) * np.minimum(1, x / 0.008) * np.exp(-x * 2.5 / d)

    def thud():
        x = tt(0.3)
        return (np.sin(2 * np.pi * (55 + 60 * np.exp(-x * 25)) * x) * np.exp(-x * 18)
                + 0.3 * lp(rng.standard_normal(len(x)), 400) * np.exp(-x * 30))

    def whoosh(d):
        x = tt(d); return bp(rng.standard_normal(len(x)), 400, 3000) * np.sin(np.pi * x / d) ** 2

    chords = [[52, 55, 59, 64], [48, 52, 55, 60], [43, 50, 55, 59], [50, 54, 57, 62]]   # pad as sunball.py
    for i in range(int(DUR / 4) + 1):
        x = tt(4.6)
        env = np.minimum(1, x / 0.8) * np.minimum(1, (4.6 - x) / 0.8)
        for m in chords[i % 4]:
            f = hz(m)
            add((np.sin(2 * np.pi * f * 1.003 * x) * 0.5 + 0.15 * np.sin(2 * np.pi * 2 * f * x)) * env, i * 4.0, 0.03, -0.3)
            add((np.sin(2 * np.pi * f * 0.997 * x) * 0.5 + 0.15 * np.sin(2 * np.pi * 2 * f * x)) * env, i * 4.0, 0.03, 0.3)
    x = tt(0.25)
    kick = np.sin(2 * np.pi * (50 + 80 * np.exp(-x * 30)) * x) * np.exp(-x * 14)
    for b in np.arange(0.5, T_REV - 0.3, 0.5): add(kick, b, 0.18)
    for b in np.arange(T_REV + 1.0, DUR - 0.6, 0.5): add(kick, b, 0.12)
    add(bell((hz(79), hz(83), hz(86)), 1.2, 4), 0.0, 0.08)    # hook at frame 0
    j = 0
    while HOP0 + j * (HOP_T + HOP_G) < S[1] - 0.2:            # Earth: real hops
        t0 = HOP0 + j * (HOP_T + HOP_G)
        add(boing(0.3, 260, 520), t0, 0.14)
        add(thud(), t0 + HOP_T, 0.3)
        j += 1
    notes = [None, 72, 74, 76, 79, 81]
    for k in range(1, 7):
        add(whoosh(0.35), S[k] - 0.15, 0.2)
        d = RISE[k] if k < 6 else 2.6
        add(boing(d + 0.25, 190, 380 + 55 * k), T_OFF[k], 0.16)
        if k < 6:
            m = notes[k]
            add(bell((hz(m), hz(m) * 2.01, hz(m) * 2.76), 1.5, 3.5), TA[k], 0.10)
            add(bell((hz(m + 12),), 1.0, 6), TA[k] + 0.12, 0.04)
    add(whoosh(RISE[5] + 0.5), T_OFF[5] - 0.1, 0.3)           # Deimos: rush out to 2.8 km
    x = tt(ESC)                                               # 67P: riser into the reveal, clock ticks
    add(hp(rng.standard_normal(len(x)), 2000) * (x / ESC) ** 2, T_OFF[6], 0.14)
    add(np.sin(2 * np.pi * (180 * x + 60 * x * x)) * (x / ESC) ** 2, T_OFF[6], 0.05)
    tick = bp(rng.standard_normal(int(0.03 * SR)), 3000, 9000) * np.exp(-tt(0.03) * 150)
    for tm in (60, 600, 3600, 6 * 3600, 86400):
        u = TL_C * math.log1p(tm / TL_A)
        add(tick, T_OFF[6] + u, 0.25)
    add(bell((880, 1320, 1760), 1.6, 3), T_REV, 0.12); add(boom(2.5), T_REV, 0.7)
    add(bell((660, 990), 1.0, 4), T_ASK, 0.06)
    for i, m in enumerate((96, 98, 100, 103, 105, 108)):        # gold shimmer for the teaser
        add(bell((hz(m),), 0.6, 6), T_TZ + 0.06 * i, 0.05, (i % 2 - 0.5) * 0.6)
    add(bell((1320, 1760), 1.0, 5), T_CTA, 0.05)
    st = np.stack([L, Rt], 1)[:int(DUR * SR)]
    fade = int(XFADE * SR)
    st[-fade:] *= np.linspace(1, 0, fade)[:, None]
    st[:int(0.005 * SR)] *= np.linspace(0, 1, int(0.005 * SR))[:, None]
    st /= np.abs(st).max() / 0.9
    wavfile.write(out, SR, (st * 32767).astype(np.int16))


# ---------------------------------------------------------------- render / build (as stack.py)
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


def build(out, parts=4):
    me = os.path.abspath(__file__)
    cut = [round(N_FRAMES * j / parts) for j in range(parts + 1)]
    procs = [subprocess.Popen([sys.executable, me, 'range', str(cut[j]), str(cut[j + 1]), f'_part{j}.mp4'])
             for j in range(parts)]
    audio('_audio.wav')
    if any(p.wait() for p in procs): sys.exit('render failed')
    with open('_parts.txt', 'w') as fh:
        fh.write(''.join(f"file '_part{j}.mp4'\n" for j in range(parts)))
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
        print(f"take-off {V0:.4f} m/s (50 cm jump on Earth, {2 * V0 / G0:.3f} s in the air)")
        for k, w in enumerate(WORLDS):
            h, t = HJ[k], TJ[k]
            line = f"  {w[0]:10s} g {GRAV[k]:.6f} m/s² ({GTXT[k]})"
            if math.isinf(h):
                line += f" | ESCAPE: v_esc {V_ESC7:.3f} m/s < {V0:.2f} m/s"
            else:
                line += f" | {fmt_m(h)} ({fmt_ft(h)}) h={h:.4f} m | air {fmt_t(t)} ({t:.2f} s, flat-g {2 * V0 / GRAV[k]:.2f} s)"
                if k < 6: line += f" | {OBJ[k][4]} {OBJ[k][8]} m ratio {h / OBJ[k][8]:.3f}"
            print(line)
        print(f"  67P time-lapse: c {TL_C:.4f} A {TL_A:.4f}; " +
              ", ".join(f"u={u}: {fmt_clock(tau(u))} / {fmt_m(esc_alt(tau(u)))}" for u in (0.5, 1, 2, 3, 4, ESC)))
        print(f"  duration {DUR:.2f} s, frames {N_FRAMES}, reveal {T_REV:.2f} s = {T_REV / DUR * 100:.1f} %, "
              f"ask {T_ASK:.2f}, teaser {T_TZ:.2f}, CTA {T_CTA:.2f}")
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
    if cmd == 'build': build(sys.argv[2], os.cpu_count() or 2); return
    sys.exit('unknown command')


if __name__ == '__main__':
    main()
