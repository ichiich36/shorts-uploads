"""What if #6: all the gold ever mined, melted into ONE cube. How big would it be?
World Gold Council: 224,200 t of gold above ground at the end of Q3 2026 (= all gold ever mined). Gold: 19.32 t per m³,
so the cube is only 22.6 m (74 ft) wide. The neon cube grows next to you, a giraffe, a 3-story house and a 7-story
building (same scale, the camera zooms out). Then: it fits under the Eiffel Tower but weighs as much as 22 Eiffel Towers.
Climax (last 15 %): worth ≈ $27 trillion (gold $3,759/oz, close Dec 8 2026), your share ≈ 27 g. Ends with a teaser for
What if #7 (all of Earth's water as one ball) + "Follow for What if #7", loops to frame 0.
Look and helpers as jump.py / stack.py / sunball.py. Every number is computed below (python3 goldcube.py info).
python3 goldcube.py info | stills t1 t2 ... | sheet t1 t2 ... | audio out.wav | build out.mp4
"""
import sys, os, math, json, subprocess
import numpy as np, cv2

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sunball import (W, H, FPS, CYAN, GREEN, GOLD, WHITE, GREY, txt, text_w, txt_emoji, emoji, blit, pill, hsh, C, seg,
                     npoly, rect_fill, bg, smooth, ease, lerp, pulse, card)
from stack import person, house
from jump import o_giraffe, _q, _th, ruler, apply_mask, fmt_ft, Y_M0, Y_M3

# ---------------------------------------------------------------- numbers
STOCK = 224_200.0          # t above ground, end of Q3 2026 = all gold ever mined (World Gold Council, 3 Nov 2026)
RHO = 19.32                # t per m³ (gold: 19.32 g/cm³)
OZ = 31.1034768            # g per troy ounce
PRICE = 3759.08            # US$ per troy ounce, close Dec 8, 2026
PEOPLE = 8.3e9             # world population 2026 (UN, rounded)
EIF_T, EIF_H, EIF_F1 = 10_100.0, 330.0, 57.6   # Eiffel Tower: total weight (t), height, first floor (m)
FLOOR, POOL = 3.2, 2500.0  # m per story; Olympic pool 50 x 25 x 2 m
VOL = STOCK / RHO
SIDE = VOL ** (1 / 3)
VALUE = STOCK * 1e6 / OZ * PRICE
SHARE_G = STOCK * 1e6 / PEOPLE
SHARE_USD = SHARE_G / OZ * PRICE
SHARE_CM = (SHARE_G / RHO) ** (1 / 3)
N_EIF = STOCK / EIF_T

STOPS = [  # cube side (m) = height of the thing next to it, ground label, card line, emoji, footnote
    (1.75, "YOU", "as tall as you", "\U0001F9CD", "1.75 m (5 ft 9 in) · gold weighs 19.3 tonnes per m³"),
    (5.5, "GIRAFFE", "as tall as a giraffe", "\U0001F992", "tall giraffe ≈ 5.5 m (18 ft)"),
    (10.0, "3-STORY HOUSE", "as tall as a house", "\U0001F3E0", "3-story house ≈ 10 m (33 ft)"),
    (SIDE, "7-STORY BUILDING", "as tall as a 7-story building", "\U0001F3E2", f"7 stories × {FLOOR} m ≈ {7 * FLOOR:.1f} m")]
DXM = 1.2                  # the thing stands DXM x cube side right of the cube centre


def fmt_m(d): return f"{d:.3g} m"


def fmt_pct(p):
    if p >= 99.95: return "100%"
    if p < 0.01: return "<0.01%"
    return f"{p:.2f}%" if p < 1 else (f"{p:.1f}%" if p < 10 else f"{p:.0f}%")


def fmt_usd(v): return f"${v / 1e12:.1f} TRILLION" if v >= 1e12 else f"${v / 1e9:,.0f} BILLION"


# ---------------------------------------------------------------- timeline (video seconds)
T_ARR = [2.3, 5.8, 9.3, 13.2]
HOLD = [2.4, 2.4, 2.4, 2.9]
L0 = 0.3                                   # cube side at frame 0 (already growing)
T_E0 = T_ARR[3] + HOLD[3]                  # zoom out to the Eiffel Tower
T_E1 = T_E0 + 1.4
T_W0 = T_E1 + 2.5                          # ... but it weighs as much as 22 Eiffel Towers
T_M0 = T_W0 + 3.5                          # how much is it worth? (zoom back in, counter)
T_REV = T_M0 + 4.2                         # ≈ $27 trillion (climax)
T_ASK, T_TZ, T_CTA = T_REV + 1.2, T_REV + 2.0, T_REV + 2.4
DUR, XFADE = T_CTA + 2.4, 0.5
N_FRAMES = int(round(DUR * FPS))
T_ICON = [T_W0 + 0.35 + j * 0.07 for j in range(int(N_EIF))]

XC0, XC1, YG, YT = 360.0, 540.0, 1150.0, 690.0
Z, BREATH = 1.3, 1.05
HI = [Z * st[0] for st in STOPS]
HI_E, HI_M = EIF_H * 1.1, SIDE * 1.5


def _phase(t):
    pt = 0.0
    for k in range(4):
        if t < T_ARR[k]: return 'travel', k, (t - pt) / (T_ARR[k] - pt)
        if t < T_ARR[k] + HOLD[k]: return 'hold', k, (t - T_ARR[k]) / HOLD[k]
        pt = T_ARR[k] + HOLD[k]
    return 'end', 3, t - pt


def side(t):
    ph, k, u = _phase(max(t, 0.0))
    if ph != 'travel': return STOPS[k][0]
    a = L0 if k == 0 else STOPS[k - 1][0]
    return math.exp(lerp(math.log(a), math.log(STOPS[k][0]), smooth(u)))


def mass(t): return RHO * side(t) ** 3


def cam(t):
    """top of the view (m above the ground), screen x of the cube centre"""
    t = max(t, 0.0)
    ph, k, u = _phase(t)
    if ph == 'travel':
        a = HI[0] if k == 0 else HI[k - 1] * BREATH
        return math.exp(lerp(math.log(a), math.log(HI[k]), smooth(u))), XC0
    if ph == 'hold': return HI[k] * BREATH ** ease(u), XC0
    if t < T_M0:
        u = smooth((t - T_E0) / (T_E1 - T_E0))
        hi = math.exp(lerp(math.log(HI[3] * BREATH), math.log(HI_E), u)) * 1.04 ** ease((t - T_E1) / (T_M0 - T_E1))
        return hi, lerp(XC0, XC1, u)
    u = smooth((t - T_M0) / 1.3)
    hi = math.exp(lerp(math.log(HI_E * 1.04), math.log(HI_M), u)) / 1.12 ** smooth((t - T_M0 - 1.3) / (T_REV - T_M0 - 1.3))
    return hi, XC1


def zspeed(t, dt=1 / 120): return abs(math.log(cam(t + dt)[0]) - math.log(cam(t - dt)[0])) / (2 * dt)


def money(t):
    u = min(1.0, max(0.0, (t - T_M0 - 0.4) / (T_REV - T_M0 - 0.4)))
    return math.exp(lerp(math.log(1e9), math.log(VALUE), u ** 1.4))


# ---------------------------------------------------------------- drawing
CF, CT, CR, CB = (40, 175, 235), (120, 230, 255), (20, 120, 185), (22, 112, 172)   # gold: front, top, right, bar lines
GROUND_L, GROUND_F = (120, 235, 120), (30, 64, 30)


def ground(img, glow):
    y = int(YG)
    img[y:Y_M3] = img[y:Y_M3] * 0.1 + np.array(GROUND_F, np.float32) * 0.9
    seg(img, glow, (0, YG), (W, YG), GROUND_L, 1.0, 3, 0.55)


def cube(img, glow, xc, a, tv, shine=0.0):
    """gold cube: front face a x a px centred on xc, standing on the ground, depth to the upper right"""
    yb = YG
    if a < 3:
        cv2.circle(glow, (int(xc), int(yb - 2)), 8, C(GOLD, 1.0), -1, cv2.LINE_AA)
        cv2.circle(img, (int(xc), int(yb - 2)), 3, CT, -1, cv2.LINE_AA)
        return
    d = 0.32 * a
    x0, x1, y0 = xc - a / 2, xc + a / 2, yb - a
    fr = [(x0, yb), (x0, y0), (x1, y0), (x1, yb)]
    tp = [(x0, y0), (x0 + d, y0 - d), (x1 + d, y0 - d), (x1, y0)]
    rt = [(x1, y0), (x1 + d, y0 - d), (x1 + d, yb - d), (x1, yb)]
    if shine > 0.01:
        cv2.fillPoly(glow, [np.round(np.array(fr[:2] + tp[1:3] + rt[2:])).astype(np.int32)], C(GOLD, 0.3 * shine),
                     cv2.LINE_AA)
    for pts, col in ((rt, CR), (tp, CT), (fr, CF)):
        cv2.fillPoly(img, [np.round(np.array(pts)).astype(np.int32)], col, cv2.LINE_AA)
    if a > 36:                                             # stacked gold bars
        rows, th = (6 if a < 260 else 8), (1 if a < 120 else 2)
        for r in range(rows):
            ya, yc = yb - a * r / rows, yb - a * (r + 1) / rows
            if r: seg(img, None, (x0, ya), (x1, ya), CB, 1.0, th, 0)
            for c in range(1, 4):
                xx = x0 + a * (c - 0.5 * (r % 2)) / 3
                if x0 + 3 < xx < x1 - 3: seg(img, None, (xx, ya), (xx, yc), CB, 1.0, th, 0)
    u = (tv % 3.2) / 0.9                                   # glint sweeping over the front face
    if u < 1 and a > 20:
        X0, Y0 = max(0, int(x0)), max(0, int(y0))
        roi = img[Y0:min(H, int(yb)), X0:min(W, int(math.ceil(x1)))]
        if roi.size:
            m = np.zeros(roi.shape[:2], np.float32)
            c, sw = -0.7 * a + u * 2.2 * a, 0.18 * a
            p = np.array([(c, a), (c + sw, a), (c + sw + 0.6 * a, 0), (c + 0.6 * a, 0)]) + (x0 - X0, y0 - Y0)
            cv2.fillPoly(m, [np.round(p).astype(np.int32)], 1.0, cv2.LINE_AA)
            roi += (m * 0.33 * math.sin(math.pi * u))[..., None] * (255 - roi)
    th = max(2, min(4, int(a / 90)))
    for pts in (fr, tp, rt): npoly(img, glow, pts, GOLD, 1.0, th, True)
    for i in range(5 + int(round(9 * shine))):            # sparkles
        uu = (tv * 1.3 + hsh(i, 3)) % 1.0
        sx, sy = x0 + (hsh(i, 4) * 1.7 - 0.3) * a, y0 - d + (hsh(i, 5) * 1.5 - 0.15) * a
        r = (8 + 0.06 * a) * math.sin(math.pi * uu)
        seg(img, glow, (sx - r, sy), (sx + r, sy), WHITE, 0.9, 2, 1.0)
        seg(img, glow, (sx, sy - r), (sx, sy + r), WHITE, 0.9, 2, 1.0)


def o_building7(img, glow, bx, by, s, al):
    q, th, hb = _q(bx, by, s), _th(s, 0.12), 7 * FLOOR
    npoly(img, glow, [q(-6, 0), q(-6, hb), q(6, hb), q(6, 0)], CYAN, al, th, False)
    seg(img, glow, q(-6.4, hb), q(6.4, hb), CYAN, al, th)
    for f in range(7):
        for cx in (-3.6, -1.2, 1.2, 3.6):
            if f == 0 and abs(cx) < 2:
                if cx < 0: rect_fill(img, *q(-0.9, 2.4), *q(0.9, 0), (60, 120, 200), 0.7 * al)
                continue
            rect_fill(img, *q(cx - 0.75, FLOOR * f + 2.4), *q(cx + 0.75, FLOOR * f + 1.0), (90, 200, 255), 0.6 * al)


def obj(img, glow, k, xc, s, al, tv):
    bx = xc + DXM * STOPS[k][0] * s
    if k == 0: person(img, glow, bx, YG, 1.75 * s, al, tv)
    elif k == 1: o_giraffe(img, glow, bx + 0.2 * s, YG, s, al)
    elif k == 2: house(img, glow, bx, YG, 10.0 * s, al)
    else: o_building7(img, glow, bx, YG, s, al)
    if STOPS[k][0] * s > 40: txt(img, STOPS[k][1], YG + 34, 24, WHITE, 0.9 * al, x=bx)


def obj_alpha(k, t):
    ts = 0.0 if k == 0 else T_ARR[k - 1] + HOLD[k - 1]
    a_in = 1.0 if k == 0 else smooth((t - ts) / 0.6)
    a_out = 1 - smooth((t - T_ARR[k] - HOLD[k]) / 0.45) if k < 3 else 1 - smooth((t - T_E0 - 0.2) / 0.6)
    return a_in * a_out


# Eiffel Tower (x right of the axis, y up, m): outer edge, arch between the legs, legs between 1st and 2nd floor
EIF_OUT = [(62.5, 0), (53, 20), (45, 40), (38.5, 57.6), (30, 85), (22.5, 115.7), (15.5, 160), (10.5, 205),
           (7.2, 245), (5.5, 276), (3.2, 296), (1.8, 312), (1.0, 324)]
EIF_ARC = [(38.0, 0), (35.0, 15), (29.0, 27), (19.0, 35.5), (8.0, 38.6), (0.0, 39.0)]
EIF_IN2 = [(24.0, 62.0), (17.0, 115.7)]
EIF_DECK = [(40.5, 57.6, 62.0), (24.5, 115.7, 118.6), (7.0, 276.0, 282.0)]


def eiffel(img, glow, xc, yb, s, al, th=None, col=CYAN):
    if al <= 0.01: return
    q = _q(xc, yb, s)
    th = th or _th(s, 2.4)
    for sg in (-1, 1):
        npoly(img, glow, [q(sg * x, y) for x, y in EIF_OUT], col, al, th, False)
        npoly(img, glow, [q(sg * x, y) for x, y in EIF_ARC], col, al, th, False)
        npoly(img, glow, [q(sg * x, y) for x, y in EIF_IN2], col, 0.8 * al, th, False)
    for hw, y0, y1 in EIF_DECK:
        npoly(img, glow, [q(-hw, y0), q(-hw, y1), q(hw, y1), q(hw, y0)], col, al, th, True)
    seg(img, glow, q(0, 324), q(0, EIF_H), col, al, max(1, th - 1))


def coins(img, glow, tv):
    for i in range(40):
        t0 = T_M0 + 0.3 + (T_REV + 0.9 - T_M0 - 0.3) * math.sqrt(hsh(i, 8))
        u = (tv - t0) / 1.3
        if not 0 <= u < 1: continue
        x, y = 90 + hsh(i, 7) * (W - 180), 560 + u * u * 700
        r = 13 + 6 * hsh(i, 9)
        w = abs(math.cos(tv * (4 + 5 * hsh(i, 6)) + 6 * hsh(i, 5)))
        cc, ax = (int(x), int(y)), (max(1, int(r * w)), int(r))
        cv2.ellipse(img, cc, ax, 0, 0, 360, CF, -1, cv2.LINE_AA)
        cv2.ellipse(img, cc, ax, 0, 0, 360, C(GOLD, 1.0), 2, cv2.LINE_AA)
        cv2.ellipse(glow, cc, ax, 0, 0, 360, C(GOLD, 0.6), 4, cv2.LINE_AA)


def teaser(img, glow, e):
    if e <= 0.05: return
    cx, cy, r = 400, 930, int(165 * e)
    cv2.circle(img, (cx, cy), r, (150, 95, 30), -1, cv2.LINE_AA)
    for ex, ey, ax, ay, ang in ((-50, -40, 70, 45, 20), (60, 40, 50, 70, -30), (-20, 100, 40, 25, 10)):
        cv2.ellipse(img, (int(cx + ex * e), int(cy + ey * e)), (int(ax * e), int(ay * e)), ang, 0, 360, (80, 160, 70),
                    -1, cv2.LINE_AA)
    cv2.circle(img, (cx, cy), r, (255, 200, 90), 3, cv2.LINE_AA)
    cv2.circle(glow, (cx, cy), r + 2, C((255, 200, 90), 0.7), 6, cv2.LINE_AA)
    bx, by, br = 760, 1000, int(72 * e)
    cv2.circle(img, (bx, by), br, (225, 140, 35), -1, cv2.LINE_AA)
    cv2.circle(img, (bx, by), br, (255, 230, 150), 3, cv2.LINE_AA)
    cv2.circle(glow, (bx, by), br + 2, C((255, 220, 120), 0.8), 6, cv2.LINE_AA)
    txt(img, "?", by, max(8, int(84 * e)), WHITE, e, x=bx)
    sp = emoji("\U0001F4A7", 64)
    if sp is not None: blit(img, sp, bx + 70, by - 90, e)


def status(img, a, b, col, al, pop=1.0):
    s1 = int(round(44 * pop))
    w1, w2 = text_w(a, s1), text_w(b, 30)
    x0 = W / 2 - (w1 + 22 + w2) / 2
    txt(img, a, 508, s1, col, al, x=x0, anchor='l')
    txt(img, b, 511, 30, GREY, al, x=x0 + w1 + 22, anchor='l')


def bar(img, f, al):
    x0, x1, y = 190, 890, 556
    rect_fill(img, x0, y - 5, x1, y + 5, (90, 90, 90), 0.5 * al)
    if f > 0: rect_fill(img, x0, y - 5, x0 + max(3.0, (x1 - x0) * min(1.0, f)), y + 5, GOLD, 0.95 * al)


def core(tv):
    img = bg().copy()
    glow = np.zeros_like(img)
    hi, xc = cam(tv)
    s = (YG - YT) / hi
    L = side(tv)
    a = L * s
    ea = smooth((tv - T_E0 - 0.25) / 0.7) * (1 - smooth((tv - T_M0) / 0.8))
    eiffel(img, glow, xc, YG, s, ea)
    ground(img, glow)
    ruler(img, s, YG, hi)
    for k in range(4):
        al = obj_alpha(k, tv)
        if al > 0.01: obj(img, glow, k, xc, s, al, tv)
    shine = smooth((tv - T_M0) / (T_REV - T_M0)) ** 2 * (1 - 0.5 * smooth((tv - T_REV - 0.3) / 1.2))
    cube(img, glow, xc, a, tv, shine)
    la = 1 - smooth((tv - T_E0) / 0.4)
    if la > 0.01:                                          # height line from the cube to the thing next to it
        yy = YG - a
        for xx in np.arange(xc + 0.82 * a + 14, 1000, 26): seg(img, glow, (xx, yy), (xx + 14, yy), GOLD, 0.85 * la, 2, 0.6)
        txt(img, f"{fmt_m(L)} ({fmt_ft(L)})", yy - 28, 32, GOLD, la, x=xc + 0.82 * a + 24, anchor='l')
    for k in range(4): pulse(img, glow, (int(xc), int(YG - STOPS[k][0] * s)), GOLD, (tv - T_ARR[k]) / 0.6, 20, 170)
    pa = smooth((tv - T_E1 + 0.4) / 0.4) * (1 - smooth((tv - T_M0) / 0.4))
    if pa > 0.01:                                          # the tiny cube under the tower
        tx, ty = xc + 160, YG - 190
        seg(img, glow, (tx - 8, ty + 18), (xc + 0.82 * a + 4, YG - a - 0.32 * a - 4), GOLD, pa, 2)
        txt(img, "ALL THE GOLD", ty, 30, GOLD, pa, x=tx, anchor='l')
        pulse(img, glow, (int(xc), int(YG - a / 2)), GOLD, ((tv - T_E1) % 1.2) / 0.8, 10, 60)
    if T_M0 < tv < T_TZ + 0.4: coins(img, glow, tv)
    for j in range(3): pulse(img, glow, (int(xc), int(YG - a / 2)), GOLD, (tv - T_REV - 0.12 * j) / 0.9, 40, 520)
    za = min(1.0, max(0.0, (zspeed(tv) - 1.6) / 2.0))     # speed lines while the camera rushes
    if za > 0.01:
        for i in range(16):
            x = 40 + hsh(i, 1) * (W - 80)
            yy = YT - 80 + ((hsh(i, 2) * 900 + tv * 2300) % 900)
            cv2.line(img, (int(x), int(yy)), (int(x), int(yy + 50 + 170 * za)), C(WHITE, 0.4 * za), 2, cv2.LINE_AA)
    apply_mask(img, glow)
    for t0, f0 in ((T_ARR[3], 0.3), (T_REV, 0.45)):        # flashes: all of it / the value
        if 0 <= tv - t0 < 0.18:
            f = f0 * (1 - (tv - t0) / 0.18)
            img[Y_M0:Y_M3] += (255 - img[Y_M0:Y_M3]) * f
    da = smooth((tv - T_TZ) / 0.3)
    if da > 0:                                             # teaser for What if #7
        B = bg()[Y_M0:Y_M3]
        img[Y_M0:Y_M3] = B + (img[Y_M0:Y_M3] - B) * (1 - 0.75 * da)
        glow[Y_M0:Y_M3] *= (1 - 0.75 * da)
        teaser(img, glow, ease((tv - T_TZ) / 0.45))
    # title + participation
    pill(img, W / 2, 240, text_w("WHAT IF #6", 34) + 70, 56, 0.9)
    txt(img, "WHAT IF #6", 240, 34, GOLD)
    txt(img, "All the gold ever mined", 306, 64, WHITE)
    txt_emoji(img, "in ONE cube?", "\U0001FA99", 378, 60, (215, 215, 215))
    ga = 1 - smooth((tv - T_ARR[3] - 0.3) / 0.4)
    if ga > 0.01: txt_emoji(img, "Guess how big it is", "\U0001F447", 442, 40, GREEN, ga)
    qa = smooth((tv - T_ASK) / 0.4)
    if qa > 0.01: txt_emoji(img, "Did you guess right?", "\U0001F447", 442, 40, GREEN, qa)
    # status line: gold counter + progress bar, then the tower, then the ounces
    ha = 1 - smooth((tv - (T_CTA - 0.3)) / 0.3)
    if ha > 0.01:
        s1 = ha * (1 - smooth((tv - T_E0) / 0.3))
        if s1 > 0.01:
            m = mass(tv)
            k = max([j for j in range(4) if tv >= T_ARR[j]], default=-1)
            pop = 1 + 0.25 * max(0.0, 1 - (tv - T_ARR[k]) / 0.25) if k >= 0 else 1.0
            status(img, f"GOLD: {m:,.0f} t", f"{fmt_pct(100 * m / STOCK)} of all gold", GOLD, s1, pop)
            bar(img, m / STOCK, s1)
        s2 = ha * smooth((tv - T_E0 - 0.3) / 0.3) * (1 - smooth((tv - T_M0) / 0.3))
        if s2 > 0.01: status(img, "EIFFEL TOWER", f"{fmt_m(EIF_H)} ({fmt_ft(EIF_H)}) tall", CYAN, s2)
        s3 = ha * smooth((tv - T_M0) / 0.3)
        if s3 > 0.01: status(img, f"GOLD: {STOCK:,.0f} t", f"= {STOCK * 1e6 / OZ / 1e9:.1f} billion ounces", GOLD, s3)
    # cards
    if 0.35 <= tv < T_ARR[0] - 0.05:
        al = min(1.0, (tv - 0.35) / 0.2) * min(1.0, (T_ARR[0] - 0.05 - tv) / 0.15)
        card(img, glow, al)
        txt(img, "Every ring, coin and gold bar", 1268, 46, WHITE, al)
        txt(img, "in history, melted into", 1336, 46, WHITE, al)
        txt(img, "ONE CUBE", 1406, 54, GOLD, al)
        txt(img, "*World Gold Council: 224,200 tonnes ever mined (Q3 2026)", 1466, 22, GREY, al)
    for k in range(4):
        st, en = T_ARR[k] + 0.05, T_ARR[k] + HOLD[k] - 0.1
        if not st <= tv < en: continue
        p, al = tv - st, min(1.0, (tv - st) / 0.2) * min(1.0, (en - tv) / 0.2)
        card(img, glow, al)
        pop = 1 + 0.18 * max(0.0, 1 - p / 0.3)
        mk = RHO * STOPS[k][0] ** 3
        if k < 3:
            txt(img, f"{mk:,.0f} tonnes of gold", 1264, int(round(54 * pop)), WHITE, al)
            txt_emoji(img, STOPS[k][2], STOPS[k][3], 1338, 42, GOLD, al * ease((p - 0.25) / 0.3))
            txt(img, f"= only {fmt_pct(100 * mk / STOCK)} of all the gold", 1404, 34, CYAN, al * ease((p - 0.45) / 0.3))
            txt(img, STOPS[k][4], 1466, 22, GREY, al * ease((p - 0.6) / 0.3))
        else:
            txt(img, f"{STOCK:,.0f} tonnes = ALL OF IT!", 1264, int(round(52 * pop)), GOLD, al)
            txt_emoji(img, f"only {fmt_m(SIDE)} ({fmt_ft(SIDE)}) wide", "\U0001F62E", 1338, 44, WHITE,
                      al * ease((p - 0.25) / 0.3))
            txt_emoji(img, STOPS[3][2], STOPS[3][3], 1404, 36, CYAN, al * ease((p - 0.5) / 0.3))
            txt(img, STOPS[3][4] + " · World Gold Council, Q3 2026", 1466, 22, GREY, al * ease((p - 0.7) / 0.3))
    st, en = T_E1 - 0.3, T_W0 - 0.1
    if st <= tv < en:
        p, al = tv - st, min(1.0, (tv - st) / 0.2) * min(1.0, (en - tv) / 0.2)
        card(img, glow, al)
        txt_emoji(img, "It fits under the Eiffel Tower!", "\U0001F5FC", 1268, int(round(46 * (1 + 0.18 * max(0.0, 1 - p / 0.3)))),
                  WHITE, al)
        txt(img, f"with room to spare: 1st floor at {EIF_F1:g} m ({fmt_ft(EIF_F1)})", 1344, 32, CYAN,
            al * ease((p - 0.3) / 0.3))
        txt(img, f"gold cube {fmt_m(SIDE)} vs tower {fmt_m(EIF_H)}", 1408, 32, GOLD, al * ease((p - 0.5) / 0.3))
        txt(img, "Eiffel Tower: 330 m (1,083 ft) since 2022", 1466, 22, GREY, al * ease((p - 0.7) / 0.3))
    st, en = T_W0, T_M0 - 0.1
    if st <= tv < en:
        p, al = tv - st, min(1.0, (tv - st) / 0.2) * min(1.0, (en - tv) / 0.2)
        card(img, glow, al)
        txt(img, "...but it weighs as much as", 1258, 42, WHITE, al)
        for j, tj in enumerate(T_ICON):
            pu = (tv - tj) / 0.18
            if pu > 0: eiffel(img, glow, W / 2 + (j - (len(T_ICON) - 1) / 2) * 38, 1392,
                              0.267 * (1 + 0.35 * max(0.0, 1 - pu / 2)), al * min(1.0, pu), 2)
        txt(img, f"{N_EIF:.0f} EIFFEL TOWERS!", 1432, int(round(48 * (1 + 0.2 * max(0.0, 1 - (tv - T_ICON[-1]) / 0.3))))
            if tv >= T_ICON[-1] else 48, GOLD, al * ease((tv - T_ICON[-1] + 0.2) / 0.3))
        txt(img, f"Eiffel Tower {EIF_T:,.0f} t · gold cube {STOCK:,.0f} t", 1474, 22, GREY, al * ease((p - 0.6) / 0.3))
    st, en = T_M0 + 0.1, T_REV
    if st <= tv < en:
        p, al = tv - st, min(1.0, (tv - st) / 0.2)
        card(img, glow, al)
        txt(img, "HOW MUCH IS IT WORTH?", 1262, 44, WHITE, al)
        txt(img, fmt_usd(money(tv)), 1352, 70, GOLD, al * ease((p - 0.2) / 0.2))
        txt(img, f"gold ≈ ${PRICE:,.0f} per ounce (Dec 8, 2026)", 1462, 22, GREY, al)
    rv = smooth((tv - T_REV) / 0.2) * (1 - smooth((tv - T_TZ) / 0.25))
    if rv > 0.01:
        p = tv - T_REV
        card(img, glow, rv)
        txt_emoji(img, f"≈ ${VALUE / 1e12:.0f} TRILLION", "\U0001F4B0", 1268,
                  int(round(60 * (1 + 0.25 * max(0.0, 1 - p / 0.35)))), GOLD, rv)
        txt_emoji(img, f"your share: {SHARE_G:.0f} g ≈ ${round(SHARE_USD, -2):,.0f}", "\U0001F3B2", 1344, 40, WHITE,
                  rv * ease((p - 0.25) / 0.3))
        txt(img, f"a gold cube just {SHARE_CM:.1f} cm wide", 1406, 34, CYAN, rv * ease((p - 0.45) / 0.3))
        txt(img, f"*split among {PEOPLE / 1e9:.1f} billion people · gold ${PRICE:,.0f}/oz", 1464, 22, GREY,
            rv * ease((p - 0.6) / 0.3))
    ta = smooth((tv - T_TZ) / 0.25)
    if ta > 0.01:
        card(img, glow, ta)
        txt(img, "NEXT: WHAT IF #7", 1268, 48, GOLD, ta)
        txt(img, "All of Earth's water", 1345, 42, WHITE, ta)
        txt(img, "in ONE ball. How big?", 1412, 42, WHITE, ta)
    fa = min(1.0, max(0.0, (tv - T_CTA) / 0.3)) * min(1.0, max(0.0, (DUR - 0.45 - tv) / 0.3))
    if fa > 0:
        sF = "Follow for What if #7"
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


# ---------------------------------------------------------------- audio (synthesized, as jump.py)
SR = 48000


def audio(out):
    from scipy.io import wavfile
    from scipy.signal import butter, sosfilt
    n = int((DUR + 0.1) * SR)
    L, Rt = np.zeros(n), np.zeros(n)
    rng = np.random.default_rng(6)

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

    def thud():
        x = tt(0.35)
        return (np.sin(2 * np.pi * (50 + 60 * np.exp(-x * 25)) * x) * np.exp(-x * 14)
                + 0.3 * lp(rng.standard_normal(len(x)), 400) * np.exp(-x * 30))

    def whoosh(d):
        x = tt(d); return bp(rng.standard_normal(len(x)), 400, 3000) * np.sin(np.pi * x / d) ** 2

    def coin(f):
        x = tt(0.45)
        return ((np.sin(2 * np.pi * f * x) + 0.6 * np.sin(2 * np.pi * 2.76 * f * x) + 0.3 * np.sin(2 * np.pi * 5.4 * f * x))
                * np.exp(-x * 9) * np.minimum(1, x / 0.002))

    def bloop():
        x = tt(0.3)
        return np.sin(2 * np.pi * np.cumsum(380 + 1100 * np.minimum(1, x / 0.07)) / SR) * np.exp(-x * 16)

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
    starts = [0.0] + [T_ARR[k] + HOLD[k] for k in range(3)]
    for k, m in enumerate((72, 76, 79, 84)):                   # the cube grows: rising shimmer, bell + thud on arrival
        d = T_ARR[k] - starts[k]
        x = tt(d)
        add(np.sin(2 * np.pi * np.cumsum(240 * 2 ** (1.6 * x / d)) / SR) * (x / d) ** 1.5, starts[k], 0.035)
        add(hp(rng.standard_normal(len(x)), 3500) * (x / d) ** 2, starts[k], 0.06)
        add(bell((hz(m), hz(m) * 2.01, hz(m) * 2.76), 1.6, 3.2), T_ARR[k], 0.11)
        add(bell((hz(m + 12),), 1.0, 6), T_ARR[k] + 0.12, 0.05)
        add(thud(), T_ARR[k], 0.32 if k < 3 else 0.5)
    add(boom(2.2), T_ARR[3], 0.4)
    add(whoosh(1.4), T_E0, 0.3)
    add(bell((hz(67), hz(71), hz(74)), 1.4, 3), T_E1, 0.08)
    penta = [0, 2, 4, 7, 9]
    for j, tj in enumerate(T_ICON):                            # 22 Eiffel Towers pop in
        m = 79 + 12 * (j // 5) + penta[j % 5]
        add(bell((hz(min(m, 103)),), 0.3, 14), tj, 0.05, (j % 2 - 0.5) * 0.5)
    add(bell((hz(84), hz(88), hz(91)), 1.2, 4), T_ICON[-1] + 0.15, 0.07)
    D = T_REV - T_M0 - 0.4                                     # the value climbs: riser + faster and faster coins
    x = tt(D)
    add(hp(rng.standard_normal(len(x)), 2000) * (x / D) ** 2, T_M0 + 0.4, 0.12)
    add(np.sin(2 * np.pi * (150 * x + 50 * x * x)) * (x / D) ** 2, T_M0 + 0.4, 0.05)
    for j in range(30):
        add(coin(hz(84 + 12 * j / 30)), T_M0 + 0.4 + D * (1 - (1 - j / 30) ** 1.8), 0.05, (j % 2 - 0.5) * 0.5)
    add(bell((880, 1320, 1760), 1.6, 3), T_REV, 0.12); add(boom(2.5), T_REV, 0.7)
    for j in range(16):                                        # coin cascade
        add(coin(hz(96 + (j * 5) % 12)), T_REV + 0.05 + j * 0.06, 0.04, (j % 3 - 1) * 0.4)
    add(bell((660, 990), 1.0, 4), T_ASK, 0.06)
    add(bloop(), T_TZ, 0.14); add(bloop(), T_TZ + 0.16, 0.08)
    add(bell((1320, 1760), 1.0, 5), T_CTA, 0.05)
    st = np.stack([L, Rt], 1)[:int(DUR * SR)]
    fade = int(XFADE * SR)
    st[-fade:] *= np.linspace(1, 0, fade)[:, None]
    st[:int(0.005 * SR)] *= np.linspace(0, 1, int(0.005 * SR))[:, None]
    st /= np.abs(st).max() / 0.9
    wavfile.write(out, SR, (st * 32767).astype(np.int16))


# ---------------------------------------------------------------- render / build (as jump.py)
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
        print(f"gold {STOCK:,.0f} t / {RHO} t/m³ = {VOL:,.1f} m³ -> cube side {SIDE:.3f} m ({fmt_ft(SIDE)}), "
              f"{VOL / POOL:.2f} Olympic pools, {STOCK * 1e6 / OZ / 1e9:.3f} bn oz")
        for k, st in enumerate(STOPS):
            mk = RHO * st[0] ** 3
            print(f"  stop {k}: side {st[0]:.3f} m ({fmt_ft(st[0])}) = {mk:,.1f} t = {100 * mk / STOCK:.4f} % | {st[1]}")
        print(f"  Eiffel: {N_EIF:.2f} towers of {EIF_T:,.0f} t; cube {SIDE:.1f} m vs 1st floor {EIF_F1} m, height {EIF_H} m")
        print(f"  value at ${PRICE}/oz: ${VALUE / 1e12:.3f} trillion; share of {PEOPLE / 1e9} bn people: {SHARE_G:.2f} g = "
              f"${SHARE_USD:,.0f} = cube {SHARE_CM:.3f} cm")
        print(f"  duration {DUR:.2f} s, frames {N_FRAMES}, arrivals {T_ARR}, Eiffel {T_E1:.1f}, weight {T_W0:.1f}, "
              f"money {T_M0:.1f}, reveal {T_REV:.2f} s = {T_REV / DUR * 100:.1f} %, teaser {T_TZ:.2f}, CTA {T_CTA:.2f}")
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
