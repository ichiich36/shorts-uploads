"""What-if short: what if you stacked $1 bills all the way to 1 trillion dollars?
One US bill is 0.0043 in (0.10922 mm) thick. The camera follows the top of the stack (log zoom) past you, a house,
the Statue of Liberty, the Burj Khalifa, Mount Everest and the jets, the edge of space, the space station, the whole
Earth and the TV satellites, then zooms out to the Moon. Same look as sunball.py (navy, neon, Poppins); its drawing
helpers are imported from there. Every number is computed below (python3 stack.py info), nothing is typed in by hand.
python3 stack.py info | stills t1 t2 ... | sheet t1 t2 ... | audio out.wav | build out.mp4
"""
import sys, os, math, json, subprocess
import numpy as np, cv2

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sunball import (W, H, FPS, CYAN, GREEN, GOLD, WHITE, GREY, LIB, BURJ, JET, txt, text_w, emoji, blit,
                     txt_emoji, pill, hsh, C, mix, seg, npoly, rect_fill, bg, smooth, ease, lerp, pulse, card)

# ---------------------------------------------------------------- numbers
IN, FT, MI = 0.0254, 0.3048, 1609.344
BILL = 0.0043 * IN                     # one US bill: 0.0043 in = 0.10922 mm (Bureau of Engraving and Printing)
R_E, EARTH_D = 6_371_000.0, 12_742_000.0
PERSON, HOUSE, LIBERTY, BURJ_H, EVEREST = 1.75, 10.0, 93.0, 828.0, 8849.0
JET_ALT = 35_000 * FT                  # typical cruising altitude of airliners
KARMAN, ISS_ALT, GEO_ALT = 100e3, 415e3, 35_786e3
MOON_CC, MOON_R = 384_400e3, 1_737.4e3
MOON_ALT = MOON_CC - R_E               # Moon centre above the foot of the stack
MOON_GAP = MOON_CC - R_E - MOON_R      # average distance surface to surface
MOON_FRAC = 1e12 * BILL / MOON_GAP
MOON_USD = MOON_GAP / BILL


def fmt_m(d):
    if d < 0.01: return f"{d * 1000:.1f} mm"
    if d < 1: return f"{d * 100:.1f} cm"
    if d < 10: return f"{d:.2f} m"
    if d < 100: return f"{d:.1f} m"
    if d < 1000: return f"{d:.0f} m"
    if d < 10000: return f"{d / 1000:.2f} km"
    if d < 100000: return f"{d / 1000:.1f} km"
    return f"{d / 1000:,.0f} km"


def fmt_i(d):
    i = d / IN
    if i < 0.1: return f"{i:.3f} in"
    if i < 1: return f"{i:.2f} in"
    if i < 12: return f"{i:.1f} in"
    f = d / FT
    if f < 10: return f"{f:.1f} ft"
    if f < 100000: return f"{f:,.0f} ft"
    return f"{d / MI:,.0f} mi"


STOPS = [(1e4, "$10,000", "YOU", PERSON, "about waist-high on an adult"),
         (1e6, "$1 MILLION", "STATUE OF LIBERTY", LIBERTY, "taller than the Statue of Liberty!"),
         (1e7, "$10 MILLION", "BURJ KHALIFA", BURJ_H, "taller than the world's tallest building!"),
         (1e8, "$100 MILLION", "MOUNT EVEREST", EVEREST, "higher than Everest, up where jets fly!"),
         (1e9, "$1 BILLION", "EDGE OF SPACE", KARMAN, "it reaches SPACE!"),
         (1e10, "$10 BILLION", "SPACE STATION", ISS_ALT, f"{1e10 * BILL / ISS_ALT:.1f}× higher than the space station"),
         (1e11, "$100 BILLION", "EARTH'S WIDTH", EARTH_D, "almost as tall as Earth is wide!"),
         (1e12, "$1 TRILLION", "TV SATELLITES", GEO_ALT, f"{1e12 * BILL / GEO_ALT:.0f}× higher than TV satellites!")]
LN = [math.log(st[0]) for st in STOPS]

# ---------------------------------------------------------------- timeline (video seconds)
T_ARR = [1.7, 5.2, 8.6, 12.0, 15.4, 18.8, 22.2, 25.6]
HOLD = [1.9, 2.3, 2.3, 2.3, 2.3, 2.3, 2.3, 2.1]
T_Z0 = T_ARR[-1] + HOLD[-1]            # zoom out to the Moon
T_Z1 = T_Z0 + 1.3
T_REV = T_Z1 - 0.3
T_ASK, T_CTA = T_REV + 1.6, T_REV + 2.3
DUR, XFADE = T_CTA + 2.4, 0.4
N_FRAMES = int(round(DUR * FPS))

HI0, BREATH = 0.005, 1.07
HI = [1.2 * PERSON] + [1.33 * st[0] * BILL for st in STOPS[1:]]
HI_RV = (MOON_ALT + MOON_R) * 1.10


def _phase(t):
    pt = 0.0
    for k in range(len(STOPS)):
        if t < T_ARR[k]: return 'travel', k, (t - pt) / (T_ARR[k] - pt)
        if t < T_ARR[k] + HOLD[k]: return 'hold', k, (t - T_ARR[k]) / HOLD[k]
        pt = T_ARR[k] + HOLD[k]
    return 'end', len(STOPS) - 1, t - pt


def lcount(t):
    ph, k, u = _phase(max(t, 0.0))
    if ph == 'travel': return lerp(0.0 if k == 0 else LN[k - 1], LN[k], smooth(u))
    return LN[k]


def count(t):
    ph, k, u = _phase(max(t, 0.0))
    return math.exp(lcount(t)) if ph == 'travel' else STOPS[k][0]


def lhi(t):
    ph, k, u = _phase(max(t, 0.0))
    if ph == 'travel':
        return lerp(math.log(HI0) if k == 0 else math.log(HI[k - 1] * BREATH), math.log(HI[k]), smooth(u))
    if ph == 'hold': return math.log(HI[k]) + math.log(BREATH) * ease(u)
    return (lerp(math.log(HI[-1] * BREATH), math.log(HI_RV), smooth(u / (T_Z1 - T_Z0)))
            + 0.05 * ease((u - (T_Z1 - T_Z0)) / 3.0))


def lspeed(t, dt=1 / 120):  # decades of dollars per second
    return (lcount(t + dt) - lcount(t - dt)) / (2 * dt) / math.log(10)


def zspeed(t, dt=1 / 120):
    return abs(lhi(t + dt) - lhi(t - dt)) / (2 * dt)


# ---------------------------------------------------------------- camera: view from lo to hi (altitude, m)
YT, YB, XS = 640.0, 1200.0, 300.0


def view(t):
    hi = math.exp(lhi(t))
    w = smooth((math.log10(hi) - 6.35) / 0.75)          # make room for the whole Earth
    lo = -0.04 * hi - w * (2 * R_E + 0.03 * hi)
    s = (YB - YT) / (hi - lo)
    return s, YB + lo * s, hi                           # px per m, screen y of the foot of the stack, top of view


def stack_w(hi):
    return float(np.interp(math.log10(hi), [-2.3, 0.32, 2.16, 5.0, 7.2, 8.7], [190, 120, 62, 40, 22, 11]))


# ---------------------------------------------------------------- falling bills (one paper flick each)
FALL = 0.42


def _spawns():
    ts, acc, t, dt = [], 0.0, -0.7, 1 / 240
    while t < T_ARR[-1]:
        if t < 0: r = 8.0
        else:
            v = lspeed(t + FALL)
            r = 0.0 if v < 0.02 else 8.0 + 22.0 * min(1.0, v / 1.3)
        acc += r * dt
        if acc >= 1.0: acc -= 1.0; ts.append(t)
        t += dt
    return np.array(ts)


SPAWN = _spawns()
_BS = {}


def bill_sprite(hq, aq):
    k = (hq, aq)
    if k not in _BS:
        e = emoji("\U0001F4B5", hq)
        if e is None: _BS[k] = None; return None
        h, w = e.shape[:2]
        n = int(math.hypot(h, w)) + 4
        cv_ = np.zeros((n, n, 4), np.float32)
        cv_[(n - h) // 2:(n - h) // 2 + h, (n - w) // 2:(n - w) // 2 + w] = e
        M = cv2.getRotationMatrix2D((n / 2, n / 2), aq, 1.0)
        _BS[k] = cv2.warpAffine(cv_, M, (n, n), flags=cv2.INTER_LINEAR, borderValue=(0, 0, 0, 0))
    return _BS[k]


def draw_bills(img, tv, hi, ytop):
    bw = min(150.0, max(60.0, 0.8 * stack_w(hi) + 20))
    hq = int(round(bw * 0.62 / 4) * 4)
    i0, i1 = np.searchsorted(SPAWN, tv - FALL), np.searchsorted(SPAWN, tv)
    for i in range(i0, i1):
        u = (tv - SPAWN[i]) / FALL
        x0, y0 = XS + (hsh(i, 1) - 0.5) * 150, 540 - hsh(i, 2) * 50
        y = y0 + (ytop - hq * 0.35 - y0) * u * u
        x = x0 + (XS - x0) * u
        ang = (hsh(i, 3) - 0.5) * 80 * (1 - u)
        blit(img, bill_sprite(hq, int(round(ang / 4)) * 4), x, y, 1.0)


# ---------------------------------------------------------------- the stack
BODY, BODY2, LINE, STRAP = (78, 140, 92), (130, 200, 150), (44, 88, 56), (200, 130, 50)


def draw_stack(img, glow, n, s, yb, hi):
    w = stack_w(hi)
    x0, x1 = XS - w / 2, XS + w / 2
    top = n * BILL
    yt = yb - top * s
    ya, yz = max(yt, YT - 140), min(yb, H)
    if yz - ya < 0.5: return x1, yt
    rect_fill(img, x0, ya, x1, yz, BODY, 1.0)
    rect_fill(img, x0 + 2, ya, x0 + max(3.0, w * 0.2), yz, BODY2, 0.35)
    full = math.floor(n / 100 + 1e-9) * 100                # a paper strap around every bundle of 100 bills
    if full >= 100:
        sw = max(2.0, w * 0.24)
        rect_fill(img, XS - sw / 2, max(yb - full * BILL * s, ya), XS + sw / 2, yz, STRAP, 0.9)
    px = BILL * s                                            # bill edges (finest level that is >= 3.5 px apart)
    k = 0
    while 10 ** k * px < 3.5 and k < 15: k += 1
    g = 10 ** k
    sp = g * px
    a1 = min(1.0, (sp - 3.5) / 5.0)
    gb = g * BILL
    j0 = max(1, math.ceil(max(0.0, (yb - yz) / s) / gb - 1e-9))
    j1 = math.floor(min(top, (yb - ya) / s) / gb + 1e-9)
    if j1 - j0 < 500:
        for j in range(j0, j1 + 1):
            a = 0.85 if j % 10 == 0 else 0.6 * a1
            if a < 0.03: continue
            y = int(round(yb - j * gb * s))
            cv2.line(img, (int(x0 + 2), y), (int(x1 - 2), y), mix(BODY, LINE, a), 1 if sp < 8 else 2, cv2.LINE_AA)
    npoly(img, glow, [(x0, yz), (x0, yt), (x1, yt), (x1, yz)], GREEN, 1.0, 3, closed=False)
    seg(img, glow, (x0, yt), (x1, yt), WHITE, 0.9, 3, 0.9)
    return x1, yt


# ---------------------------------------------------------------- Earth, sky, space
GROUND, OCEAN, LAND, TINT, ATM, MOUNT = (58, 38, 22), (120, 62, 22), (70, 120, 60), (70, 38, 10), (255, 170, 80), (34, 24, 22)


def arc_pts(ytop, rad, step=10):
    xs = np.arange(-40.0, W + 41.0, step)
    dx = xs - XS
    ok = np.abs(dx) < rad * 0.999
    xs, dx = xs[ok], dx[ok]
    return np.stack([xs, ytop + dx * dx / (rad + np.sqrt(rad * rad - dx * dx))], 1)


def arc_y(ytop, rad, x):
    dx = x - XS
    if abs(dx) >= rad: return None
    return ytop + dx * dx / (rad + math.sqrt(rad * rad - dx * dx))


def sky(img, tv, s, yb, hi):
    Rpx = R_E * s
    wt = smooth((Rpx - 2000) / 3000)
    r0, r1 = int(YT - 120), int(min(yb, H))
    if wt > 0 and r1 > r0:
        hh = (yb - np.arange(r0, r1)) / s
        a = (0.35 * wt * np.exp(-hh / 9000.0)).astype(np.float32)
        img[r0:r1] += np.array(TINT, np.float32)[None, None, :] * a[:, None, None]
    sa = smooth((math.log10(hi) - 4.6) / 0.8)
    if sa > 0:
        for i in range(120):
            x, y = int(hsh(i, 11) * W), int(YT - 80 + hsh(i, 12) * 820)
            tw = 0.55 + 0.45 * math.sin(tv * (1.5 + 3 * hsh(i, 13)) + i)
            cv2.circle(img, (x, y), 2 if hsh(i, 14) > 0.8 else 1, C((240, 230, 215), 0.85 * sa * tw), -1, cv2.LINE_AA)


def earth(img, glow, s, yb):
    Rpx = R_E * s
    pw = smooth((3000 - Rpx) / 2500)
    col = mix(GROUND, OCEAN, pw)
    atm = max(3, min(40, int(60e3 * s)))
    if Rpx > 1500:
        P = arc_pts(yb, Rpx, 8)
        if len(P) < 2: return
        poly = np.vstack([P, [[P[-1][0], H + 40], [P[0][0], H + 40]]])
        cv2.fillPoly(img, [np.round(poly).astype(np.int32)], col, cv2.LINE_AA)
        Pi = np.round(P).astype(np.int32)
        if pw > 0: cv2.polylines(glow, [Pi], False, C(ATM, 0.55 * pw), atm, cv2.LINE_AA)
        cv2.polylines(img, [Pi], False, C(CYAN, 0.9), 3, cv2.LINE_AA)
        cv2.polylines(glow, [Pi], False, C(CYAN, 0.6), 6, cv2.LINE_AA)
        return
    r = max(Rpx, 11.0)
    c = (int(round(XS)), int(round(yb + r)))
    cv2.circle(glow, c, int(r + atm / 2), C(ATM, 0.55), atm, cv2.LINE_AA)
    cv2.circle(img, c, int(round(r)), col, -1, cv2.LINE_AA)
    if r > 30:
        for dx, dy, rx, ry, an in ((-0.35, -0.12, 0.30, 0.18, 20), (0.32, 0.25, 0.20, 0.33, -30), (0.05, -0.62, 0.22, 0.09, 0),
                                   (-0.2, 0.55, 0.18, 0.12, 10)):
            cv2.ellipse(img, (int(c[0] + dx * r), int(c[1] + dy * r)), (int(rx * r), int(ry * r)), an, 0, 360, LAND, -1, cv2.LINE_AA)
    cv2.circle(img, c, int(round(r)), C(CYAN, 0.9), 2, cv2.LINE_AA)
    cv2.circle(glow, c, int(round(r)), C(CYAN, 0.5), 4, cv2.LINE_AA)
    if r > 60: txt(img, "EARTH", c[1], 26, WHITE, smooth((r - 60) / 30), x=c[0])


def karman(img, glow, s, yb):
    hp = KARMAN * s
    a = smooth((hp - 20) / 30)
    if a <= 0.01 or yb - hp < YT - 200: return
    rad = (R_E + KARMAN) * s
    P = arc_pts(yb - hp, rad, 6)
    for i in range(len(P) - 1):
        if (i // 3) % 2 == 0: seg(img, glow, P[i], P[i + 1], (255, 205, 130), 0.9 * a, 3, 0.7)
    y = arc_y(yb - hp, rad, 780)
    if y is not None: txt(img, "EDGE OF SPACE · 100 km", y + 30, 24, WHITE, a * smooth((hp - 150) / 60), x=780)


def iss_icon(img, glow, cx, cy, al, sc=1.0):
    seg(img, glow, (cx - 46 * sc, cy), (cx + 46 * sc, cy), WHITE, al, 2)
    for sx in (-38, -22, 22, 38):
        for sy in (-1, 1):
            x = cx + sx * sc
            npoly(img, glow, [(x - 6 * sc, cy + sy * 4 * sc), (x + 6 * sc, cy + sy * 4 * sc), (x + 6 * sc, cy + sy * 30 * sc),
                              (x - 6 * sc, cy + sy * 30 * sc)], GOLD, al, 2)
    npoly(img, glow, [(cx - 11 * sc, cy - 6 * sc), (cx + 11 * sc, cy - 6 * sc), (cx + 11 * sc, cy + 6 * sc), (cx - 11 * sc, cy + 6 * sc)], WHITE, al, 2)


def iss(img, glow, s, yb, tv):
    hp = ISS_ALT * s
    a = smooth((hp - 25) / 30)
    if a <= 0.01 or yb - hp < YT - 150: return
    rad = (R_E + ISS_ALT) * s
    P = arc_pts(yb - hp, rad, 10)
    for i in range(0, len(P) - 1, 2): seg(img, None, P[i], P[i + 1], WHITE, 0.3 * a, 1, 0)
    x = 850 - 75 * (tv - T_ARR[5] + 0.8)
    y = arc_y(yb - hp, rad, x)
    if y is None: return
    iss_icon(img, glow, x, y, a)
    txt(img, "SPACE STATION", y - 52, 24, WHITE, a * smooth((hp - 60) / 40), x=x)


def sat_icon(img, glow, cx, cy, al):
    npoly(img, glow, [(cx - 7, cy - 7), (cx + 7, cy - 7), (cx + 7, cy + 7), (cx - 7, cy + 7)], WHITE, al, 2)
    for sg in (-1, 1):
        npoly(img, glow, [(cx + sg * 10, cy - 5), (cx + sg * 30, cy - 5), (cx + sg * 30, cy + 5), (cx + sg * 10, cy + 5)], GOLD, al, 2)


def geo(img, glow, s, yb, tv):
    rg = (R_E + GEO_ALT) * s
    a = smooth((rg - 40) / 40) * smooth((700 - rg) / 300)
    if a <= 0.01: return
    c = (XS, yb + max(R_E * s, 11.0))
    for k in range(0, 360, 10):
        cv2.ellipse(img, (int(c[0]), int(c[1])), (int(rg), int(rg)), 0, k, k + 5, C(GOLD, 0.6 * a), 2, cv2.LINE_AA)
    ang = math.radians(48 + 3 * (tv - T_ARR[7]))
    sx, sy = c[0] + rg * math.sin(ang), c[1] - rg * math.cos(ang)
    sat_icon(img, glow, sx, sy, a)
    txt(img, "TV SATELLITES", sy - 30, 24, GOLD, a * smooth((rg - 90) / 40), x=sx + 30, anchor='l')


def moon(img, glow, s, yb, tv):
    my = yb - MOON_ALT * s
    if my < YT - 300: return None
    r = max(MOON_R * s, 18.0)
    c = (int(XS), int(round(my)))
    cv2.circle(glow, c, int(r * 1.6 + 8), C((235, 230, 225), 0.5), -1, cv2.LINE_AA)
    cv2.circle(img, c, int(r), (205, 210, 215), -1, cv2.LINE_AA)
    for dx, dy, rr in ((-0.3, -0.2, 0.24), (0.28, 0.12, 0.17), (-0.05, 0.45, 0.14), (0.38, -0.38, 0.11)):
        cv2.circle(img, (int(c[0] + dx * r), int(c[1] + dy * r)), max(1, int(rr * r)), (158, 164, 172), -1, cv2.LINE_AA)
    txt(img, "MOON", my, 30, WHITE, 1.0, x=XS + r + 26, anchor='l')
    return my, r


# ---------------------------------------------------------------- landmarks (true height, neon outline)
X_PER, X_LIB, X_BURJ, X_HOUSE, X_EVE = 500.0, 600.0, 690.0, 760.0, 720.0
BW = [(f, w / 600.0 * 1.35) for f, w in BURJ]
EVR = [(-7.0, 0.0), (-5.8, 2.4), (-4.9, 3.5), (-4.2, 3.0), (-3.2, 5.0), (-2.4, 6.1), (-1.5, 7.3), (-0.7, 8.25), (0.0, 8.849),
       (0.6, 8.35), (1.2, 8.05), (1.8, 8.516), (2.5, 7.5), (3.2, 6.1), (3.9, 6.5), (4.8, 4.6), (5.8, 2.9), (7.0, 0.0)]


def person(img, glow, x, yb, h, al, tv):
    th = max(2, int(h / 75))
    hr = 0.07 * h
    hc = (int(x), int(yb - h + hr))
    cv2.circle(img, hc, max(2, int(hr)), C(CYAN, al), th, cv2.LINE_AA)
    cv2.circle(glow, hc, max(2, int(hr)), C(CYAN, 0.7 * al), th + 2, cv2.LINE_AA)
    neck, hip, sh = yb - h + 2 * hr + 0.01 * h, yb - 0.5 * h, yb - 0.8 * h
    seg(img, glow, (x, neck), (x, hip), CYAN, al, th)
    for sg in (-1, 1): seg(img, glow, (x, hip), (x + sg * 0.1 * h, yb), CYAN, al, th)
    seg(img, glow, (x, sh), (x - 0.17 * h, yb - 0.52 * h), CYAN, al, th)
    wv = math.sin(tv * 9) * 0.06 * h
    seg(img, glow, (x, sh), (x + 0.13 * h, sh - 0.05 * h), CYAN, al, th)
    seg(img, glow, (x + 0.13 * h, sh - 0.05 * h), (x + 0.15 * h + wv, sh - 0.2 * h), CYAN, al, th)


def house(img, glow, x, yb, h, al):
    w, hb = 0.9 * h, 0.78 * h
    th = max(2, min(3, int(h / 100)))
    npoly(img, glow, [(x - w / 2, yb), (x - w / 2, yb - hb), (x + w / 2, yb - hb), (x + w / 2, yb)], CYAN, al, th, False)
    npoly(img, glow, [(x - w / 2 - 0.05 * h, yb - hb), (x, yb - h), (x + w / 2 + 0.05 * h, yb - hb)], GOLD, al, th, False)
    if h > 50:
        for fl in range(3):
            for cc in (-1, 0, 1):
                if fl == 0 and cc == 0:
                    rect_fill(img, x - w * 0.08, yb - hb * 0.24, x + w * 0.08, yb, (60, 120, 200), 0.7 * al); continue
                cx_, cy_ = x + cc * w * 0.28, yb - hb * (fl + 0.55) / 3
                rect_fill(img, cx_ - w * 0.09, cy_ - hb * 0.08, cx_ + w * 0.09, cy_ + hb * 0.08, (90, 200, 255), 0.6 * al)


def liberty(img, glow, bx, by, h, al):
    sc = h / 352.0
    th = max(2, min(3, int(round(3 * sc))))
    for pts, closed, col in LIB:
        npoly(img, glow, [(bx + x * sc, by + y * sc) for x, y in pts], col, al, th, closed)
    hx, hy = bx, by - 228 * sc
    cv2.circle(img, (int(hx), int(hy)), max(1, int(14 * sc)), C(GREEN, al), th, cv2.LINE_AA)
    cv2.circle(glow, (int(hx), int(hy)), max(1, int(14 * sc)), C(GREEN, 0.8 * al), th + 2, cv2.LINE_AA)
    for a in np.linspace(-150, -30, 7):
        r = math.radians(a)
        seg(img, glow, (hx + 15 * sc * math.cos(r), hy + 15 * sc * math.sin(r)),
            (hx + 33 * sc * math.cos(r), hy + 33 * sc * math.sin(r)), GREEN, al, max(1, th - 1))


def burj(img, glow, x, yb, h, al):
    th = max(2, min(3, int(h / 100)))
    left = [(x - w * h, yb - f * h) for f, w in BW]
    right = [(x + w * h, yb - f * h) for f, w in reversed(BW)]
    npoly(img, glow, left + right, CYAN, al, th, True)


def everest(img, glow, x, yb, s, al):
    P = [(x + dx * 1000 * s, yb - hh * 1000 * s) for dx, hh in EVR]
    m = np.zeros((H, W), np.uint8)
    cv2.fillPoly(m, [np.round(np.array(P)).astype(np.int32)], 255, cv2.LINE_AA)
    k = (m.astype(np.float32) * (al * 0.92 / 255.0))[..., None]
    img[:] = img * (1 - k) + np.array(MOUNT, np.float32) * k
    npoly(img, glow, P, (235, 225, 210), al, 3, False)
    for i in range(len(EVR) - 1):
        if EVR[i][1] > 6.8 and EVR[i + 1][1] > 6.8: seg(img, glow, P[i], P[i + 1], WHITE, al, 6, 1.0)


def jet(img, glow, cx, cy, al, sc=0.28):
    for pts, closed in JET:
        npoly(img, glow, [(cx - x * sc, cy + y * sc) for x, y in pts], WHITE, al, 2, closed)


def landmarks(img, glow, s, yb, tv):
    V = YB - YT

    def al(hpx): return smooth((0.98 * V - hpx) / (0.18 * V)) * smooth((hpx - 18) / 30)

    def lab(name, x, ytop, hpx, a):
        la = a * smooth((hpx - 70) / 40)
        if la > 0.01: txt(img, name, ytop - 28, 24, WHITE, la, x=x)
    h = BURJ_H * s; a = al(h)
    if a > 0.01: burj(img, glow, X_BURJ, yb, h, a); lab("BURJ KHALIFA", X_BURJ, yb - h, h, a)
    h = LIBERTY * s; a = al(h)
    if a > 0.01: liberty(img, glow, X_LIB, yb, h, a); lab("STATUE OF LIBERTY", X_LIB, yb - h, h, a)
    h = HOUSE * s; a = al(h)
    if a > 0.01: house(img, glow, X_HOUSE, yb, h, a); lab("HOUSE", X_HOUSE, yb - h, h, a)
    h = PERSON * s; a = al(h)
    if a > 0.01: person(img, glow, X_PER, yb, h, a, tv); lab("YOU", X_PER, yb - h, h, a)
    h = EVEREST * s; a = al(h)
    if a > 0.01: everest(img, glow, X_EVE, yb, s, a); lab("MT. EVEREST", X_EVE, yb - h, h, a)
    hp = JET_ALT * s
    a = smooth((hp - 40) / 40) * smooth((V - 40 - hp) / 60)
    x = 1130 - 230 * (tv - T_ARR[3] + 0.4)
    if a > 0.01 and -200 < x < W + 200:
        y = yb - hp
        for i in range(10):
            seg(img, None, (x + 60 + i * 22, y + 2), (x + 72 + i * 22, y + 2), WHITE, 0.35 * a * (1 - i / 10), 2, 0)
        jet(img, glow, x, y, a)
        txt(img, "JETS FLY HERE", y - 44, 24, WHITE, a, x=x)


# ---------------------------------------------------------------- comparison cards
def bars(img, glow, al, p, a_val, b_val, b_name):
    mx = max(a_val, b_val)
    g = ease(p / 0.6)
    for i, (val, name, col) in enumerate(((a_val, "STACK", GREEN), (b_val, b_name, CYAN))):
        y = 1330 + i * 62
        txt(img, f"{name} · {fmt_m(val)}", y - 27, 24, WHITE, al, x=110, anchor='l')
        L = max(6.0, 820 * val / mx * g)
        rect_fill(img, 110, y - 6, 110 + L, y + 14, col, 0.85 * al)
        cv2.rectangle(glow, (110, int(y - 6)), (int(110 + L), int(y + 14)), C(col, 0.5 * al), 2)


# ---------------------------------------------------------------- frame
Y_M0, Y_M1, Y_M2, Y_M3 = 575, 665, 1345, 1440
_yy = np.arange(H, dtype=np.float32)
MASK = (np.clip((_yy - Y_M0) / (Y_M1 - Y_M0), 0, 1) * np.clip((Y_M3 - _yy) / (Y_M3 - Y_M2), 0, 1))[:, None, None]


def apply_mask(img, glow):
    B = bg()
    img[:Y_M0] = B[:Y_M0]; img[Y_M3:] = B[Y_M3:]
    glow[:Y_M0] = 0; glow[Y_M3:] = 0
    m = MASK[Y_M0:Y_M3]
    img[Y_M0:Y_M3] = B[Y_M0:Y_M3] + (img[Y_M0:Y_M3] - B[Y_M0:Y_M3]) * m
    glow[Y_M0:Y_M3] *= m


def core(tv):
    img = bg().copy()
    glow = np.zeros_like(img)
    s, yb, hi = view(tv)
    n = count(tv)
    top = n * BILL
    rv = smooth((tv - T_REV) / 0.4)
    sky(img, tv, s, yb, hi)
    mo = moon(img, glow, s, yb, tv)
    geo(img, glow, s, yb, tv)
    earth(img, glow, s, yb)
    karman(img, glow, s, yb)
    iss(img, glow, s, yb, tv)
    landmarks(img, glow, s, yb, tv)
    x1, yt = draw_stack(img, glow, n, s, yb, hi)
    draw_bills(img, tv, hi, yt)
    za = min(1.0, max(0.0, (zspeed(tv) - 2.0) / 2.5))           # speed lines while the camera rushes up
    if za > 0.01:
        for i in range(16):
            x = 40 + hsh(i, 1) * (W - 80)
            if abs(x - XS) < 130: continue
            y = YT - 80 + ((hsh(i, 2) * 900 + tv * 2300) % 900)
            cv2.line(img, (int(x), int(y)), (int(x), int(y + 50 + 170 * za)), C(WHITE, 0.4 * za), 2, cv2.LINE_AA)
    for k, ta in enumerate(T_ARR):                                # stop: gold line at the top of the stack + pulse
        if ta <= tv < ta + HOLD[k]:
            a = min(1.0, (tv - ta) / 0.2) * min(1.0, (ta + HOLD[k] - tv) / 0.25)
            for xx in np.arange(x1 + 14, W - 50, 26): seg(img, glow, (xx, yt), (xx + 14, yt), GOLD, 0.85 * a, 2, 0.6)
            pulse(img, glow, (int(XS), int(yt)), GOLD, (tv - ta) / 0.6, 20, 170)
    if rv > 0 and mo is not None:                                # dashed line from the top of the stack to the Moon
        my, mr = mo
        for yy in np.arange(yt - 10, my + mr + 6, -22):
            seg(img, glow, (XS, yy), (XS, max(my + mr + 6, yy - 12)), GOLD, 0.9 * rv, 3, 0.7)
        pulse(img, glow, (int(XS), int(my)), GOLD, (tv - T_REV) / 0.8, 20, 200)
    apply_mask(img, glow)
    if rv > 0:
        txt(img, f"{MOON_FRAC * 100:.0f}%", yt, 36, GOLD, rv, x=XS + 26, anchor='l')
    # title + participation
    txt(img, "What if you stacked", 262, 62, WHITE)
    txt_emoji(img, "$1 bills to 1 TRILLION?", "\U0001F4B5", 336, 56, (215, 215, 215))
    ga = min(1.0, max(0.0, (5.4 - tv) / 0.4))
    if ga > 0: txt_emoji(img, "Guess how high it goes", "\U0001F447", 398, 40, GREEN, ga)
    qa = smooth((tv - T_ASK) / 0.4)
    if qa > 0: txt_emoji(img, "Did you guess that high?", "\U0001F447", 398, 40, GREEN, qa)
    # HUD: dollars and height
    ha = 1 - smooth((tv - (T_CTA - 0.3)) / 0.3)
    if ha > 0.01:
        pop = 1.0
        for tp in T_ARR:
            if 0 <= tv - tp < 0.3: pop = max(pop, 1 + 0.18 * (1 - (tv - tp) / 0.3))
        sc_ = f"${int(math.floor(n + 1e-7)):,}"
        sz = 72
        while text_w(sc_, sz) > 980: sz -= 2
        txt(img, sc_, 470, int(round(sz * pop)), mix(GREEN, GOLD, smooth((math.log10(n) - 6) / 6)), ha)
        txt(img, f"{fmt_m(top)} ({fmt_i(top)}) tall", 540, 32, GREY, ha)
    # comparison cards
    for k, (nk, lab, lname, lh, sub) in enumerate(STOPS):
        st, en = T_ARR[k] + 0.05, T_ARR[k] + HOLD[k]
        if st <= tv < en:
            p = tv - st
            al = min(1.0, p / 0.2) * min(1.0, (en - tv) / 0.25)
            card(img, glow, al)
            title = f"{lab} = {fmt_m(nk * BILL)} ({fmt_i(nk * BILL)})"
            tsz = 44
            while text_w(title, tsz) > 880: tsz -= 2
            txt(img, title, 1257, tsz, WHITE, al)
            bars(img, glow, al, p, nk * BILL, lh, lname)
            txt(img, sub, 1456, 30, GOLD, al)
    if rv > 0:                                                  # reveal
        p = tv - T_REV
        card(img, glow, rv)
        txt(img, "$1 TRILLION only gets you", 1255, 40, WHITE, rv)
        txt(img, f"{MOON_FRAC * 100:.0f}% OF THE WAY TO THE MOON", 1328,
            int(round(52 * (1 + 0.25 * max(0.0, 1 - p / 0.35)))), GOLD, rv)
        txt(img, f"To reach it: about ${MOON_USD / 1e12:.1f} TRILLION", 1400, 38, CYAN, rv * ease((p - 0.8) / 0.3))
        txt(img, "*average Earth–Moon distance · 1 bill = 0.0043 in", 1458, 22, GREY, rv * ease((p - 1.2) / 0.3))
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
    rng = np.random.default_rng(11)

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
    for b in np.arange(1.0, T_Z0, 0.5): add(kick, b, 0.2)
    for b in np.arange(T_REV + 1.0, DUR - 0.6, 0.5): add(kick, b, 0.13)
    fl = []                                                   # a paper flick for every bill that lands
    for v in range(6):
        x = tt(0.06)
        fl.append(bp(rng.standard_normal(len(x)), 1800, 7500) * np.exp(-x * 120) * 0.8
                  + 0.5 * np.sin(2 * np.pi * (140 + 40 * v) * x) * np.exp(-x * 70))
    for i, t0 in enumerate(SPAWN):
        tl = t0 + FALL
        if 0.0 <= tl < DUR: add(fl[i % 6], tl, 0.10 + 0.05 * hsh(i, 7), (hsh(i, 8) - 0.5) * 0.5)
    fr = np.arange(N_FRAMES + 3) / FPS                        # cash counter whirr while the stack grows
    I = np.interp(np.arange(n) / SR, fr, np.array([min(1.0, lspeed(t) / 1.4) for t in fr]))
    tS = np.arange(n) / SR
    flap = 0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 34 * tS))
    add(bp(rng.standard_normal(n), 700, 4200) * flap * I ** 1.3 * 0.09 + lp(rng.standard_normal(n), 300) * I * 0.12, 0.0)

    def kaching(f0):
        x = tt(1.8)
        clank = bp(rng.standard_normal(len(x)), 1200, 6000) * np.exp(-x * 70)
        ring = sum(a * np.sin(2 * np.pi * f0 * m * x) * np.exp(-x * d)
                   for m, a, d in ((1, 1.0, 3.0), (2.01, 0.45, 4.5), (2.76, 0.3, 6.0), (5.4, 0.12, 9.0)))
        k = int(0.07 * SR)
        o = 0.6 * clank
        o[k:] += ring[:len(x) - k]
        return o
    add(kaching(hz(84)), 0.0, 0.10)                           # hook at frame 0
    for k, m in enumerate((88, 90, 92, 93, 95, 97, 99, 100)): add(kaching(hz(m)), T_ARR[k], 0.11)
    x = tt(1.6)                                               # whoosh into space
    add(bp(rng.standard_normal(len(x)), 300, 2500) * np.sin(np.pi * x / 1.6) ** 2, T_ARR[4] - 1.0, 0.25)
    x = tt(1.4)                                               # riser into the Moon reveal, then ding + boom
    add(hp(rng.standard_normal(len(x)), 2000) * (x / 1.4) ** 2, T_REV - 1.4, 0.16)
    add(np.sin(2 * np.pi * (200 * x + 150 * x * x)) * (x / 1.4) ** 2, T_REV - 1.4, 0.05)
    add(bell((880, 1320, 1760), 1.6, 3), T_REV, 0.12); add(boom(2.5), T_REV, 0.7)
    add(bell((660, 990), 1.0, 4), T_ASK, 0.06)
    add(bell((1320, 1760), 1.0, 5), T_CTA, 0.05)
    st = np.stack([L, Rt], 1)[:int(DUR * SR)]
    fade = int(XFADE * SR)
    st[-fade:] *= np.linspace(1, 0, fade)[:, None]
    st[:int(0.005 * SR)] *= np.linspace(0, 1, int(0.005 * SR))[:, None]
    st /= np.abs(st).max() / 0.9
    wavfile.write(out, SR, (st * 32767).astype(np.int16))


# ---------------------------------------------------------------- render / build (as sunball.py)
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
        print(f"bill {BILL * 1000:.5f} mm")
        for (nk, lab, lname, lh, sub), ta in zip(STOPS, T_ARR):
            h = nk * BILL
            print(f"  {lab:13s} {fmt_m(h):>11s} = {fmt_i(h):>10s} | {lname} {fmt_m(lh)} ({fmt_i(lh)}) ratio {h / lh:.3f} | at {ta} s | {sub}")
        print(f"  jets {fmt_m(JET_ALT)}, Moon surface-to-surface {MOON_GAP / 1000:,.0f} km: $1T = {MOON_FRAC * 100:.1f} %, "
              f"Moon needs ${MOON_USD / 1e12:.3f} T (centre distance: ${MOON_CC / BILL / 1e12:.3f} T)")
        print(f"  bills drawn {len(SPAWN)}, duration {DUR:.2f} s, frames {N_FRAMES}, reveal {T_REV:.2f} s, CTA {T_CTA:.2f} s")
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
