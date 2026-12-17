"""How Cars Work - Part 23: Why brakes squeal (style mix: old design + tilt-shift road scenes + cel-shaded cutaway).

   python3 render.py stills t... | ranges | range a b out.mp4
   3D frames first: see README.md (tiltshift/render.js -> frames_ts/, frames_cel/)."""
import math
import os
import subprocess
import sys
import cv2
import numpy as np
from PIL import Image
from scipy.interpolate import PchipInterpolator
import script as S
from common import *

_tl = S.load_timeline('timeline.json')
TL = S.Timeline(_tl['words'], _tl['duration'])
OUTRO = max(2.0, 63.5 - TL.duration)   # voice ends at 65.5 s -> 2 s visual outro with the comment cards (> 62 s, TikTok pays > 1 min)
DUR = TL.duration + OUTRO
N_FRAMES = int(math.ceil(DUR * FPS))
LOOP = 0.6                      # last 0.6 s blend into frame 0 -> seamless loop


def ws(seg, key, nth=1):
    return TL.word(seg, key, nth)[0]


T = {s: TL.seg_start(s) for s, _ in S.SEGMENTS}
GREEN = (74, 222, 128)
BLUE = (96, 165, 250)
ORANGE = (251, 146, 60)
RED = (248, 72, 72)
GREY = (120, 128, 140)
TIRE = (30, 34, 44)
DARK = (14, 22, 40)
OILC = (222, 160, 64)
COPPER = (214, 128, 60)





# --- word times (every visual event is keyed to the spoken word)
RED_A = ws('A', 'red')
SQUEAL_A = ws('A', 'squeal')
BRAKES_A = ws('A', 'brakes')
FINE_A = ws('A', 'fine')
PART_S = ws('A', 'part')
ROTOR_B = ws('B', 'rotor')
SPINS_B = ws('B', 'spins')
RPM800_B = ws('B', '800')
HIGHWAY_B = ws('B', 'highway')
CALIPER_B = ws('B', 'caliper')
SQUEEZES_B = ws('B', 'squeezes')
PADS_B = ws('B', 'pads')
NEVER_C = ws('C', 'never')
SMOOTHLY_C = ws('C', 'smoothly')
GRABS_C = ws('C', 'grabs')
SLIPS_C = ws('C', 'slips')
THOUSANDS_C = ws('C', 'thousands')
SECOND_C = ws('C', 'second')
VIOLIN_C = ws('C', 'violin')
STRING_C = ws('C', 'string')
NOW_D = ws('D', 'now')
PRESS_D = ws('D', 'press')
LINE_D = ws('D', 'line')
PSI_D = ws('D', 'psi')
RING_E = ws('E', 'ring')
K2_E = ws('E', '2')
K12_E = ws('E', '12')
KHZ_E = ws('E', 'kilohertz')
HEARING_E = ws('E', 'hearing')
SHARPEST_E = ws('E', 'sharpest')
INSIDE_F = ws('F', 'inside')
WARNING_G = ws('G', 'warning')
DAMP_H = ws('H', 'damp')
RUST_H = ws('H', 'rust')
GRINDING_H = ws('H', 'grinding')
METAL_H = ws('H', 'metal')
CHECKED_H = ws('H', 'checked')
CERAMIC_I = ws('I', 'ceramic')
SEMI_I = ws('I', 'semi-metallic')
FOLLOW_S = ws('K', 'follow')
NEXT_S = 1e9
# braking kinematics, identical to tiltshift/scene.js (50 km/h, speed falls linearly to 0)
V0 = 13.9
def phase(t):
    return (RED_A - 0.1, FINE_A) if t < 9 else (PRESS_D + 0.15, SHARPEST_E + 0.4)
def car_v(t):
    tb, ts = phase(t)
    return V0 if t < tb else (V0 * (1 - (t - tb) / (ts - tb)) if t < ts else 0.0)

# 3D segments (frames rendered by tiltshift/render.js into frames_ts/ and frames_cel/)
TS0, TS1 = NOW_D - 0.3, INSIDE_F + 0.15        # tilt-shift stop at the red light
CEL0, CEL1 = INSIDE_F - 0.6, WARNING_G + 1.0    # cel-shaded caliper section
X_H = (PART_S - 0.05, PART_S + 0.45)            # hook: tilt-shift in the panel from frame 0, closes into the old style
X_IN = (NOW_D - 0.25, NOW_D + 0.2)              # old style -> tilt-shift
X_MID = (INSIDE_F - 0.45, INSIDE_F + 0.05)      # tilt-shift -> cel
X_OUT = (WARNING_G + 0.4, WARNING_G + 0.9)      # cel -> old style
HERE = os.path.dirname(os.path.abspath(__file__))
FR_TS, FR_CEL = os.path.join(HERE, 'frames_ts'), os.path.join(HERE, 'frames_cel')

CARC = (220, 40, 52)          # hero car lacquer (same red as the 3D toy car)
INK = (36, 39, 44)
ACC = (229, 72, 40)
TEAL = (46, 196, 182)
WATERC = (74, 155, 224)
FONTS = os.path.join(HERE, 'tiltshift', 'fonts')
F_OVER = os.path.join(FONTS, 'overpass-latin-800-normal.woff2')
F_OMONO = os.path.join(FONTS, 'overpass-mono-latin-600-normal.woff2')
F_ISEMI = '/usr/share/fonts/opentype/inter/Inter-SemiBold.otf'


def ramp(t, t0, d=0.3):
    return min(1.0, max(0.0, (t - t0) / d))


def eramp(t, t0, d=0.3):
    return ease_io(ramp(t, t0, d))


def pop_k(t, t0, d=0.35):
    """1 -> 0 pulse right after t0 (for scale pops)."""
    if t < t0:
        return 0.0
    return max(0.0, 1 - (t - t0) / d)


exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '_parts.py')).read())


SPR_SERIES = text_sprite([('HOW CARS WORK', CYAN)], font(F_XBOLD, 34), tracking=7, shadow=0.4)
SPR_TITLE = fit(text_sprite([('PART 23: ', WHITE), ('BRAKE SQUEAL', YEL)], font(F_BLACK, 70)))
def badge(text, col=WHITE):
    return fit(text_sprite([(text, col)], font(F_XBOLD, 40), tracking=3))


BADGES = [(0.0, PART_S, badge('EVERY RED LIGHT: SQUEAL', RED)),
          (PART_S, T['B'], badge('PART 23 · BRAKE SQUEAL', YEL)),
          (T['B'], T['C'], badge('THE DISC BRAKE', CYAN)),
          (T['C'], X_IN[1], badge('STICK · SLIP · STICK · SLIP', YEL)),
          (X_IN[1], T['E'], badge('THE STOP AT THE LIGHT', CYAN)),
          (T['E'], X_MID[0], badge('THE BRAKE STARTS TO RING', RED)),
          (X_MID[1], T['G'], badge('INSIDE THE CALIPER', GREEN)),
          (T['G'], X_OUT[0], badge('THE SQUEAL ON PURPOSE', RED)),
          (X_OUT[1], T['I'], badge('SQUEAL OR GRIND?', ORANGE)),
          (T['I'], 1e9, badge('YOUR CALL', CYAN))]
SPR_FOLLOW = fit(text_sprite([('FOLLOW FOR PART 24', (10, 14, 24))], font(F_BLACK, 54), shadow=0), 560)


def mono(text, col=WHITE, size=30):
    return text_sprite([(text, col)], font(F_OMONO, size), tracking=2, shadow=0.7)


_tx = {}


def tx(text, col=WHITE, size=46):
    key = (text, col, size)
    if key not in _tx:
        _tx[key] = text_sprite([(text, col)], font(F_BLACK, size), shadow=0.6)
    return _tx[key]


class _Units(dict):
    def __missing__(self, k):
        self[k] = text_sprite([(k, M_LIGHT)], font(F_XBOLD, 24), tracking=3, shadow=0.3)
        return self[k]


UNIT = _Units()
_num = {}


def num_sprite(v, col, size=64):
    key = (v, col, size)
    if key not in _num:
        _num[key] = text_sprite([(str(v), col)], font(F_BLACK, size), shadow=0.5)
    return _num[key]


# ------------------------------------------------------------------ drawing helpers
def red_x(img, cx, cy, r, k):
    L = r * k
    line(img, cx - L, cy - L, cx + L, cy + L, C3(RED), 14)
    line(img, cx - L, cy + L, cx + L, cy - L, C3(RED), 14)


def check(img, cx, cy, r, k, col=GREEN):
    if k <= 0.01:
        return
    line(img, cx - r, cy, cx - r * 0.3, cy + r * 0.7, C3(col, k), 14)
    line(img, cx - r * 0.3, cy + r * 0.7, cx + r, cy - r * 0.6, C3(col, k), 14)


def arrow(img, x0, y0, x1, y1, col, th=10, head=26):
    L = math.hypot(x1 - x0, y1 - y0)
    if L < 2:
        return
    ux, uy = (x1 - x0) / L, (y1 - y0) / L
    head = min(head, L * 0.6)
    bx, by = x1 - ux * head, y1 - uy * head
    line(img, x0, y0, bx, by, col, th)
    poly(img, [(x1, y1), (bx - uy * head * 0.62, by + ux * head * 0.62), (bx + uy * head * 0.62, by - ux * head * 0.62)], col)


def arc_arrow(img, cx, cy, r, a0, a1, col, th=10, head=26):
    n = 28
    pts = [(cx + r * math.cos(a0 + (a1 - a0) * i / n), cy + r * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)]
    polyline(img, pts[:-3], col, th)
    arrow(img, pts[-4][0], pts[-4][1], pts[-1][0], pts[-1][1], col, th, head)


def dashed(img, x0, y0, x1, y1, col, th=4, dash=18, gap=14):
    L = math.hypot(x1 - x0, y1 - y0)
    if L < 1:
        return
    ux, uy = (x1 - x0) / L, (y1 - y0) / L
    d = 0.0
    while d < L:
        e = min(L, d + dash)
        line(img, x0 + ux * d, y0 + uy * d, x0 + ux * e, y0 + uy * e, col, th)
        d += dash + gap


def tire_top(img, x, y, hw, hh, phase, rim_col, k=1.0):
    """Tyre seen from above; tread lines run with the rotation (forward = up)."""
    rrect(img, x - hw, y - hh, x + hw, y + hh, 22, C3(TIRE, k))
    for j in range(16):
        a = phase + 2 * math.pi * j / 16
        c = math.cos(a)
        if c <= 0.08:
            continue
        yy = y - (hh - 12) * math.sin(a)
        line(img, x - hw + 9, yy, x + hw - 9, yy, C3(mixc(TIRE, (120, 128, 144), 0.25 + 0.75 * c), k), 7)
    rrect_outline(img, x - hw, y - hh, x + hw, y + hh, 22, C3(rim_col, k), 5)


def tire_rot(img, x, y, hw, hh, ang, col, phase=0.0):
    """Tyre seen from above, rotated by ang (steering)."""
    ca, sa = math.cos(ang), math.sin(ang)

    def R(px, py):
        return (x + px * ca - py * sa, y + px * sa + py * ca)
    pts = [R(px, py) for px, py in rrect_pts(-hw, -hh, hw, hh, 20)]
    poly(img, pts, C3(TIRE))
    for j in range(7):
        v = -hh + 16 + (2 * hh - 32) * ((j / 6 + phase) % 1.0)
        a, b = R(-hw + 9, v), R(hw - 9, v)
        line(img, a[0], a[1], b[0], b[1], C3((70, 78, 94)), 6)
    polyline(img, pts, C3(col), 5, closed=True)


def wheel_icon(img, x, y, R, ang, col):
    circle(img, x, y, R, C3(TIRE))
    for j in range(12):
        a = ang + j * 2 * math.pi / 12
        line(img, x + R * 0.8 * math.cos(a), y + R * 0.8 * math.sin(a), x + R * 0.97 * math.cos(a),
             y + R * 0.97 * math.sin(a), C3((78, 86, 102)), 6)
    circle(img, x, y, R * 0.62, C3(mixc(col, DARK, 0.6)))
    circle(img, x, y, R * 0.62, C3(col), th=6)
    for j in range(5):
        a = ang + j * 2 * math.pi / 5
        line(img, x + R * 0.14 * math.cos(a), y + R * 0.14 * math.sin(a), x + R * 0.56 * math.cos(a),
             y + R * 0.56 * math.sin(a), C3(col), 9)
    circle(img, x, y, R * 0.16, C3(col))


def heat_col(heat):
    if heat <= 0.6:
        return mixc(M_LIGHT, ORANGE, heat / 0.6 * 0.8)
    return mixc(mixc(M_LIGHT, ORANGE, 0.8), RED, (heat - 0.6) / 0.4 * 0.55)


def brake_disc(img, glow, x, y, R, ang, heat=0.0, caliper=True, clamp=0.0):
    """Disc brake seen face-on (cross-drilled disc, hub, red caliper at 3 o'clock)."""
    circle(img, x, y, R, C3(heat_col(heat)))
    circle(img, x, y, R, C3(M_HI), th=max(2, R * 0.03))
    if heat > 0.05:
        circle(glow, x, y, R + 10, C3(ORANGE, 0.5 * heat), th=R * 0.22, s=0.5)
    for j in range(18):
        aa = ang + j * 2 * math.pi / 18
        for rr, off in ((0.62, 0.0), (0.8, 0.17)):
            circle(img, x + R * rr * math.cos(aa + off), y + R * rr * math.sin(aa + off), R * 0.038, C3(DARK))
    circle(img, x, y, R * 0.42, C3(M_MID))
    circle(img, x, y, R * 0.42, C3(M_HI), th=max(2, R * 0.02))
    for j in range(5):
        aa = ang + j * 2 * math.pi / 5
        circle(img, x + R * 0.25 * math.cos(aa), y + R * 0.25 * math.sin(aa), R * 0.06, C3(M_HI))
    circle(img, x, y, R * 0.11, C3(DARK))
    if caliper:
        x0 = x + R - R * 0.38 - clamp * R * 0.05
        rrect(img, x0, y - R * 0.57, x + R + R * 0.24, y + R * 0.57, R * 0.14, C3(RED))
        rrect(img, x0 + R * 0.09, y - R * 0.38, x0 + R * 0.22, y + R * 0.38, R * 0.04, C3((150, 40, 40)))


def flames(img, glow, x, y, t, k=1.0, n=3, sz=1.0):
    if k <= 0.01:
        return
    for j in range(n):
        fx = x + (j - (n - 1) / 2) * 42 * sz
        h = (70 + 22 * math.sin(t * 13 + j * 2.1)) * sz * k
        sway = 8 * math.sin(t * 9 + j) * sz
        poly(img, [(fx - 20 * sz, y), (fx + 20 * sz, y), (fx + sway, y - h)], C3(ORANGE))
        poly(img, [(fx - 10 * sz, y), (fx + 10 * sz, y), (fx + sway * 0.6, y - h * 0.55)], C3(YEL))
        circle(glow, fx, y - h * 0.4, 30 * sz, C3(ORANGE, 0.6 * k), s=0.5)


def sparks(img, glow, x, y, t, t0, dur=0.8, seed=3, dirx=1.0, n=26):
    if not (t0 <= t < t0 + dur + 0.4):
        return
    rng = np.random.default_rng(seed)
    for j in range(n):
        b = t0 + rng.random() * dur
        age = t - b
        if age < 0 or age > 0.35:
            continue
        a = math.radians(rng.uniform(40, 140))
        v = rng.uniform(500, 1100)
        x0 = x + math.cos(a) * v * age * dirx
        y0 = y + math.sin(a) * v * age + 400 * age * age
        x1 = x0 - math.cos(a) * 30 * dirx
        y1 = y0 - math.sin(a) * 30
        col = YEL if rng.random() < 0.6 else ORANGE
        line(img, x0, y0, x1, y1, C3(col), 4)
        circle(glow, x0, y0, 10, C3(col, 0.7), s=0.5)


def counter(img, x, y, v, col, unit, k=1.0, pop=0.0, hw=112):
    if k <= 0.01:
        return
    if k < 0.999:
        return fade_draw(img, k, lambda f: counter(f, x, y, v, col, unit, 1.0, pop, hw))
    rrect(img, x - hw, y - 54, x + hw, y + 54, 18, C3(DARK, k))
    rrect_outline(img, x - hw, y - 54, x + hw, y + 54, 18, C3(col, k), 4)
    blit(img, num_sprite(int(round(v)), col), x, y - 10, opacity=k, scale=1 + 0.3 * pop)
    blit(img, UNIT[unit], x, y + 33, opacity=k)


def weight_block(img, x, y, k=1.0):
    """'2 TONS' weight, y = centre."""
    poly(img, [(x - 75, y + 50), (x + 75, y + 50), (x + 52, y - 40), (x - 52, y - 40)], C3(M_MID, k))
    polyline(img, [(x - 75, y + 50), (x + 75, y + 50), (x + 52, y - 40), (x - 52, y - 40)], C3(M_HI, k), 3, closed=True)
    circle(img, x, y - 54, 18, C3(M_MID, k), th=8)
    blit(img, TXT_S['2 TONS'], x, y + 8, opacity=k)


def road_side(img, gy, offset):
    poly(img, [(0, gy), (W, gy), (W, gy + 120), (0, gy + 120)], C3(M_DARK))
    line(img, 0, gy, W, gy, C3(M_MID), 4)
    o = offset % 150
    for x0 in range(-150, W + 300, 150):
        xx = x0 - o
        rrect(img, xx, gy + 56, xx + 80, gy + 66, 4, C3(M_LIGHT))


CAR_BODY = [(-262, 10), (-266, 66), (-250, 86), (-150, 96), (-95, 152), (68, 152), (138, 98), (244, 86), (268, 58), (266, 10)]
CAR_WIN1 = [(-128, 100), (-84, 142), (-12, 142), (-12, 100)]
CAR_WIN2 = [(2, 100), (2, 142), (62, 142), (118, 100)]


def wheel_disc(img, glow, x, y, R, rd, ang, heat=0.0, hl=0.0):
    """Side-view wheel with the brake disc + caliper visible behind thin spokes."""
    circle(img, x, y, R, C3(TIRE))
    circle(img, x, y, R * 0.8, C3((24, 30, 44)))
    circle(img, x, y, rd, C3(heat_col(heat)))
    circle(img, x, y, rd, C3(M_HI), th=3)
    for j in range(10):
        aa = ang + j * 2 * math.pi / 10
        circle(img, x + rd * 0.72 * math.cos(aa), y + rd * 0.72 * math.sin(aa), rd * 0.07, C3(DARK))
    cal = [(x + rd * 1.02 * math.cos(a), y + rd * 1.02 * math.sin(a)) for a in np.linspace(-2.55, -1.75, 10)]
    polyline(img, cal, C3(RED), rd * 0.36)
    for j in range(5):
        aa = ang + j * 2 * math.pi / 5
        line(img, x + R * 0.2 * math.cos(aa), y + R * 0.2 * math.sin(aa), x + R * 0.78 * math.cos(aa),
             y + R * 0.78 * math.sin(aa), C3(M_HI), 5)
    circle(img, x, y, R * 0.2, C3(M_HI))
    circle(img, x, y, R * 0.8, C3(M_MID), th=3)
    if hl > 0.01:
        circle(glow, x, y, R + 12, C3(ORANGE, 0.55 * hl), th=16, s=0.5)


def car_side(img, glow, cx, gy, s=1.0, wang=0.0, pitch=0.0, brake=0.0, body_dy=0.0, discs=None, heat=0.0,
             aura=0.0, hl=(0.0, 0.0), body=CYAN):
    """Side view, facing right. gy = ground line, pitch > 0 = nose down."""
    R = 62 * s
    wy = gy - R
    ca, sa = math.cos(pitch), math.sin(pitch)

    def Q(u, v):
        x, y = u * s, -v * s
        return (cx + x * ca - y * sa, wy + body_dy + x * sa + y * ca)
    if aura > 0.01:
        circle(glow, cx, wy - 50 * s, 290 * s, C3(YEL, 0.35 * aura), s=0.5)
    poly(img, [Q(u, v) for u, v in CAR_BODY], C3(body))
    poly(img, [Q(u, v) for u, v in CAR_WIN1], C3(DARK))
    poly(img, [Q(u, v) for u, v in CAR_WIN2], C3(DARK))
    a, b = Q(-5, 22), Q(-5, 96)
    line(img, a[0], a[1], b[0], b[1], C3(mixc(body, DARK, 0.4)), 3)
    hx, hy = Q(256, 64)
    circle(img, hx, hy, 9 * s, C3(YEL))
    tx_, ty_ = Q(-260, 70)
    rrect(img, tx_ - 7 * s, ty_ - 12 * s, tx_ + 7 * s, ty_ + 12 * s, 3, C3(mixc((110, 30, 34), RED, brake)))
    if brake > 0.05:
        circle(glow, tx_, ty_, 34 * s, C3(RED, 0.9 * brake), s=0.5)
    for i, u in enumerate((165, -165)):
        x = cx + u * s
        if discs:
            wheel_disc(img, glow, x, wy, R, discs[i], wang, heat, hl[i])
        else:
            wheel_icon(img, x, wy, R, wang, M_HI)


def with_alpha(frame, a, fn):
    if a <= 0.01:
        return frame
    if a >= 0.999:
        fn(frame)
        return frame
    tmp = frame.copy()
    fn(tmp)
    return cv2.addWeighted(frame, 1 - a, tmp, a, 0)




def faded(img, k, fn):
    if k <= 0.01:
        return
    img[:] = with_alpha(img, k, fn)


def chip(img, x, y, spr, col, k=1.0, pop=0.0, h=34, pad=24):
    if k <= 0.01:
        return
    if k < 0.999:      # real transparency: no black box while fading in
        return fade_draw(img, k, lambda f: chip(f, x, y, spr, col, 1.0, pop, h, pad))
    sc = 1 + 0.12 * pop
    w = ((spr.shape[1] - 60) / 2 + pad) * sc
    hh = h * sc
    rrect(img, x - w, y - hh, x + w, y + hh, 16, C3(DARK, k))
    rrect_outline(img, x - w, y - hh, x + w, y + hh, 16, C3(col, k), 4)
    blit(img, spr, x, y + 2, opacity=k, scale=sc)


_txf = {}


def txf(text, col=WHITE, size=46, maxw=1030):
    key = (text, col, size, maxw)
    if key not in _txf:
        _txf[key] = fit(text_sprite([(text, col)], font(F_BLACK, size), shadow=0.6), maxw)
    return _txf[key]


def readout(img, x, y, text, col, unit, k=1.0, pop=0.0, hw=110):
    if k <= 0.01:
        return
    if k < 0.999:
        return fade_draw(img, k, lambda f: readout(f, x, y, text, col, unit, 1.0, pop, hw))
    rrect(img, x - hw, y - 56, x + hw, y + 56, 18, C3(DARK, k))
    rrect_outline(img, x - hw, y - 56, x + hw, y + 56, 18, C3(col, k), 4)
    blit(img, txf(text, col, 56, 2 * hw - 30), x, y - 12, opacity=k, scale=1 + 0.3 * pop)
    blit(img, UNIT[unit], x, y + 34, opacity=k)



def plen(path):
    return sum(math.dist(path[i], path[i + 1]) for i in range(len(path) - 1))


def hsh(a, b):
    v = math.sin(a * 12.9898 + b * 78.233) * 43758.5453
    return v - math.floor(v)


def flow(img, glow, path, t, n, v, col, r=7.0, k=1.0, seed=0, spread=9.0, gk=0.0):
    """particles moving along path at v px/s; n (may be fractional) sets the density"""
    if k <= 0.01 or n <= 0.01:
        return
    L = plen(path)
    for j in range(int(math.ceil(n))):
        s = (t * v / L + j * 0.618034 + 0.37 * seed) % 1.0
        x, y = path_point(path, s)
        x += (hsh(j, seed) - 0.5) * 2 * spread
        y += (hsh(seed + 0.5, j) - 0.5) * 2 * spread
        a = k * min(1.0, s / 0.05, (1 - s) / 0.05) * (1.0 if j < int(n) else n - int(n))
        circle(img, x, y, r, C3(col, a))
        if gk > 0.01:
            circle(glow, x, y, r * 2.2, C3(col, gk * a), s=0.5)



# ------------------------------------------------------------------ parts: bolt, motor, bar magnet, battery, inverter, waves, road
def bolt(img, x, y, s, col, k=1.0):
    pts = [(0.15, -1.0), (-0.55, 0.12), (-0.05, 0.12), (-0.2, 1.0), (0.55, -0.15), (0.05, -0.15)]
    poly(img, [(x + px * s, y + py * s) for px, py in pts], C3(col, k))


def coil_en(fa, k=1.0):
    """energy of the 6 stator coils for a 2-pole field pointing at angle fa"""
    return [k * (max(0.0, math.cos(j * math.pi / 3 - fa)) ** 4 + max(0.0, math.cos(j * math.pi / 3 - fa - math.pi)) ** 4)
            for j in range(6)]


def motor(img, glow, cx, cy, R, ra, en=None, k=1.0, coil_k=None, rotor_k=1.0, mag_hl=0.0, ecol=YEL, blur=0.0,
          ring_hl=0.0, letters=0.0, fpole=None):
    """Cross-section: stator ring with 6 copper coils, rotor with 4 magnet poles (red N / blue S)."""
    if k <= 0.01:
        return
    en = en or [0.0] * 6
    coil_k = coil_k or [1.0] * 6
    circle(img, cx, cy, R + 30, C3(M_DARK, k))
    circle(img, cx, cy, R + 30, C3(mixc(M_MID, YEL, ring_hl), k), th=8)
    if ring_hl > 0.01:
        circle(glow, cx, cy, R + 30, C3(YEL, 0.5 * ring_hl * k), th=24, s=0.5)
    circle(img, cx, cy, R - 4, C3(CAVITY, k))
    cw, r0, r1 = R * 0.21, R * 0.75, R + 4
    for j in range(6):
        ck = coil_k[j] * k
        if ck <= 0.01:
            continue
        a = j * math.pi / 3
        e = min(1.0, en[j])
        ca, sa = math.cos(a), math.sin(a)
        pts = [(cx + ca * r - sa * d, cy + sa * r + ca * d) for r, d in ((r0, -cw), (r1, -cw), (r1, cw), (r0, cw))]
        poly(img, pts, C3(mixc(COPPER, ecol, e), ck))
        for q in range(4):
            r = r0 + 6 + q * (r1 - r0 - 12) / 3
            line(img, cx + ca * r - sa * cw, cy + sa * r + ca * cw, cx + ca * r + sa * cw, cy + sa * r - ca * cw,
                 C3(mixc(COPPER, DARK, 0.45), ck), 3)
        if e > 0.05:
            circle(glow, cx + ca * R * 0.88, cy + sa * R * 0.88, R * 0.3, C3(ecol, 0.65 * e * ck), s=0.5)
    rk = rotor_k * k
    if rk > 0.01:
        rr = R * 0.66
        mid = mixc(RED, BLUE, 0.5)
        for q in range(4):
            a0 = ra + q * math.pi / 2
            arc = [(cx + rr * math.cos(a0 + math.pi / 2 * i / 10), cy + rr * math.sin(a0 + math.pi / 2 * i / 10)) for i in range(11)]
            col = mixc(RED if q % 2 == 0 else BLUE, mid, blur)
            poly(img, [(cx, cy)] + arc, C3(mixc(col, WHITE, 0.3 * mag_hl), rk))
        if blur > 0.05:
            for f in (0.38, 0.58, 0.8):
                circle(img, cx, cy, rr * f, C3(mixc(mid, WHITE, 0.3), rk * 0.6 * blur), th=4)
        circle(img, cx, cy, rr, C3(M_HI, rk), th=4)
        circle(img, cx, cy, R * 0.16, C3(M_LIGHT, rk))
        circle(img, cx, cy, R * 0.07, C3(DARK, rk))
        if mag_hl > 0.01:
            circle(glow, cx, cy, rr, C3(WHITE, 0.35 * mag_hl * rk), th=30, s=0.5)
        lk = rk * letters * max(0.0, 1 - 2 * blur)
        if lk > 0.01:
            for q in range(4):
                am = ra + q * math.pi / 2 + math.pi / 4
                blit(img, LET_S['N' if q % 2 == 0 else 'S'], cx + rr * 0.62 * math.cos(am), cy + rr * 0.62 * math.sin(am), opacity=lk)
    if fpole is not None and fpole[1] > 0.01:
        fa, fk, fp = fpole
        for p, col, off in (('N', RED, 0.0), ('S', BLUE, math.pi)):
            px, py = cx + (R + 14) * math.cos(fa + off), cy + (R + 14) * math.sin(fa + off)
            rp = 30 * (1 + 0.35 * fp)
            circle(img, px, py, rp, C3(col, fk * k))
            circle(img, px, py, rp, C3(WHITE, fk * k), th=3)
            circle(glow, px, py, 54, C3(col, 0.7 * fk * k), s=0.5)
            blit(img, LET_S[p], px, py + 1, opacity=fk * k)


def bar_magnet(img, glow, cx, cy, left, k=1.0, hl_l=0.0, hl_r=0.0, w=130, h=46):
    if k <= 0.01:
        return
    lc, rc = (RED, BLUE) if left == 'N' else (BLUE, RED)
    rrect(img, cx - w, cy - h, cx + w, cy + h, 16, C3(lc, k))
    rrect(img, cx, cy - h, cx + w, cy + h, 16, C3(rc, k))
    poly(img, [(cx, cy - h), (cx + 20, cy - h), (cx + 20, cy + h), (cx, cy + h)], C3(rc, k))
    rrect_outline(img, cx - w, cy - h, cx + w, cy + h, 16, C3(M_HI, k), 3)
    blit(img, LET[left], cx - w / 2, cy + 2, opacity=k)
    blit(img, LET['S' if left == 'N' else 'N'], cx + w / 2, cy + 2, opacity=k)
    if hl_l > 0.01:
        circle(glow, cx - w + 24, cy, 80, C3(lc, 0.7 * hl_l * k), s=0.5)
    if hl_r > 0.01:
        circle(glow, cx + w - 24, cy, 80, C3(rc, 0.7 * hl_r * k), s=0.5)


def battery_icon(img, glow, x0, y0, x1, y1, level, k=1.0, col=GREEN, hl=0.0, pop=0.0):
    if k <= 0.01:
        return
    cxm, cym = (x0 + x1) / 2, (y0 + y1) / 2
    sc = 1 + 0.08 * pop
    x0, x1 = cxm + (x0 - cxm) * sc, cxm + (x1 - cxm) * sc
    y0, y1 = cym + (y0 - cym) * sc, cym + (y1 - cym) * sc
    nw = (x1 - x0) * 0.2
    rrect(img, cxm - nw, y0 - 16 * sc, cxm + nw, y0 + 4, 5, C3(M_LIGHT, k))
    rrect(img, x0, y0, x1, y1, 16, C3(DARK, k))
    fy = y1 - 10 - (y1 - y0 - 20) * level
    rrect(img, x0 + 10, fy, x1 - 10, y1 - 10, 9, C3(mixc(col, DARK, 0.15), k))
    rrect_outline(img, x0, y0, x1, y1, 16, C3(mixc(M_LIGHT, col, 0.4 + 0.6 * min(1.0, hl)), k), 5)
    bolt(img, cxm, cym, min(x1 - x0, y1 - y0) * 0.3, WHITE, k)
    if hl > 0.01:
        circle(glow, cxm, cym, max(x1 - x0, y1 - y0) * 0.6, C3(col, 0.5 * min(1.0, hl) * k), s=0.5)


def inverter_box(img, glow, cx, cy, t, k=1.0, act=0.0, pop=0.0):
    if k <= 0.01:
        return
    s = 1 + 0.12 * pop
    w, h = 105 * s, 85 * s
    rrect(img, cx - w, cy - h, cx + w, cy + h, 18, C3(DARK, k))
    rrect_outline(img, cx - w, cy - h, cx + w, cy + h, 18, C3(CYAN, k), 4)
    for i in range(3):                        # one half-bridge (upper + lower switch) per phase
        for r in range(2):
            x, y = cx + (i - 1) * 60 * s, cy + (r - 0.5) * 72 * s
            on = act > 0.01 and math.sin(t * 97.0 + i * 2.1 + r * math.pi) > 0
            rrect(img, x - 21 * s, y - 21 * s, x + 21 * s, y + 21 * s, 6, C3(YEL if on else M_DARK, k))
            if on:
                circle(glow, x, y, 30, C3(YEL, 0.6 * act * k), s=0.5)


def wave(img, x0, x1, yc, amp, cyc, ph, col, k=1.0, frac=1.0, th=6):
    if k <= 0.01 or frac <= 0.01:
        return
    n = 90
    m = max(2, int(n * frac))
    pts = [(x0 + (x1 - x0) * i / n, yc - amp * math.sin(ph + 2 * math.pi * cyc * i / n)) for i in range(m + 1)]
    polyline(img, pts, C3(col, k), th)


def lane(img, gy, k=1.0, off=0.0):
    poly(img, [(0, gy), (W, gy), (W, gy + 64), (0, gy + 64)], C3(M_DARK, k))
    line(img, 0, gy, W, gy, C3(M_MID, k), 4)
    o = off % 150
    for x0 in range(-150, W + 300, 150):
        rrect(img, x0 - o, gy + 28, x0 - o + 80, gy + 36, 4, C3(M_LIGHT, k))


# ------------------------------------------------------------------ battery parts
def floor_pack(img, glow, cx, gy, s, t, k=1.0, lit0=None, lit1=None, hl=0.0, cols=12):
    """battery pack under the car floor (side view), cells light up one by one between lit0 and lit1"""
    if k <= 0.01:
        return
    wy = gy - 62 * s
    hw, y0, y1 = 94 * s, wy - 46 * s, wy - 12 * s
    rrect(img, cx - hw - 8, y0 - 8, cx + hw + 8, y1 + 8, 10, C3(DARK, k))
    rrect_outline(img, cx - hw - 8, y0 - 8, cx + hw + 8, y1 + 8, 10, C3(mixc(GREEN, WHITE, 0.5 * hl), k), 4)
    rows = 2
    cw, ch = 2 * hw / cols, (y1 - y0) / rows
    for r in range(rows):
        for i in range(cols):
            lit = 1.0 if lit0 is None else ramp(t, lit0 + (i + r * cols) * (lit1 - lit0) / (cols * rows), 0.12)
            x, y = cx - hw + i * cw, y0 + r * ch
            rrect(img, x + 3, y + 3, x + cw - 3, y + ch - 3, 4, C3(mixc(M_DARK, GREEN, lit), k))
    circle(glow, cx, (y0 + y1) / 2, 125 * s / 1.5, C3(GREEN, k * (0.22 + 0.45 * hl)), s=0.5)


def cyl_cell(img, glow, x, y, w, h, k=1.0, col=GREEN, hl=0.0, lv=1.0):
    """upright cylindrical cell (side view), + cap on top"""
    if k <= 0.01:
        return
    rrect(img, x - w * 0.18, y - h / 2 - 12, x + w * 0.18, y - h / 2 + 4, 4, C3(M_LIGHT, k))
    rrect(img, x - w / 2, y - h / 2, x + w / 2, y + h / 2, w * 0.18, C3(DARK, k))
    fy = y + h / 2 - 6 - (h - 12) * lv
    rrect(img, x - w / 2 + 6, fy, x + w / 2 - 6, y + h / 2 - 6, w * 0.12, C3(mixc(col, DARK, 0.2), k))
    rrect_outline(img, x - w / 2, y - h / 2, x + w / 2, y + h / 2, w * 0.18, C3(mixc(M_LIGHT, col, 0.5 + 0.5 * hl), k), 4)
    if hl > 0.01:
        circle(glow, x, y, max(w, h) * 0.6, C3(col, 0.5 * hl * k), s=0.5)


def cg_mark(img, x, y, r, k=1.0):
    """centre-of-gravity symbol"""
    circle(img, x, y, r, C3(WHITE, k))
    for q in (0, 2):
        a0 = q * math.pi / 2
        poly(img, [(x, y)] + [(x + r * math.cos(a0 + math.pi / 2 * i / 8), y + r * math.sin(a0 + math.pi / 2 * i / 8)) for i in range(9)],
             C3(DARK, k))
    circle(img, x, y, r, C3(DARK, k), th=3)


# ------------------------------------------------------------------ ABS helpers
def car_top(img, glow, x, y, ang=0.0, steer=0.0, phase=0.0, brake=0.0, body=CYAN, s=1.0, wcol=None):
    """Car seen from above, nose up when ang = 0 (ang in radians, + = clockwise)."""
    ca, sa = math.cos(ang), math.sin(ang)

    def R(px, py):
        px, py = px * s, py * s
        return (x + px * ca - py * sa, y + px * sa + py * ca)
    for i, (px, py) in enumerate(((-78, -100), (78, -100), (-78, 105), (78, 105))):
        wx, wy = R(px, py)
        tire_rot(img, wx, wy, 20 * s, 38 * s, ang + (steer if py < 0 else 0.0), wcol[i] if wcol else M_HI, phase)
    poly(img, [R(px, py) for px, py in rrect_pts(-70, -160, 70, 160, 40)], C3(body))
    poly(img, [R(-56, -70), R(56, -70), R(46, -28), R(-46, -28)], C3(DARK))
    poly(img, [R(-48, 92), R(48, 92), R(42, 124), R(-42, 124)], C3(DARK))
    for sx in (-46, 46):
        hx, hy = R(sx, -150)
        circle(img, hx, hy, 9 * s, C3(YEL))
        bx, by = R(sx, 154)
        circle(img, bx, by, 9 * s, C3(mixc((110, 30, 34), RED, brake)))
        if brake > 0.05:
            circle(glow, bx, by, 30 * s, C3(RED, 0.9 * brake), s=0.5)


def road_top(img, off, x0=200, x1=880, y0=455, y1=1345, wet=0.0, ice=0.0):
    poly(img, [(x0, y0), (x1, y0), (x1, y1), (x0, y1)], C3(M_DARK))
    line(img, x0, y0, x0, y1, C3(M_LIGHT), 5)
    line(img, x1, y0, x1, y1, C3(M_LIGHT), 5)
    xm = (x0 + x1) / 2
    o = off % 140
    for yy in range(int(y0) - 140, int(y1) + 140, 140):
        a, b = max(y0, yy + o), min(y1, yy + o + 70)
        if b > a:
            line(img, xm, a, xm, b, C3(M_LIGHT), 6)
    for j in range(7):
        if wet + ice <= 0.01:
            break
        yy = y0 + ((j * 211 + off) % (y1 - y0))
        xx = x0 + 70 + (j * 157) % (x1 - x0 - 140)
        col = mixc(M_DARK, BLUE if j % 2 == 0 else (200, 230, 255), 0.55 * (wet if j % 2 == 0 else ice))
        rrect(img, xx - 60, yy - 14, xx + 60, yy + 14, 14, C3(col))


def cone(img, x, y, k=1.0):
    poly(img, [(x - 34, y + 30), (x + 34, y + 30), (x, y - 50)], C3(ORANGE, k))
    line(img, x - 20, y, x + 20, y, C3(WHITE, k), 8)
    rrect(img, x - 46, y + 26, x + 46, y + 38, 4, C3(ORANGE, k))


def pedal(img, x, y, press=0.0, shake=0.0, k=1.0, col=M_HI):
    dy = 36 * press
    line(img, x, y - 150, x + shake, y + dy - 10, C3(M_MID, k), 14)
    rrect(img, x - 80 + shake, y + dy - 26, x + 80 + shake, y + dy + 26, 12, C3(col, k))
    for j in range(4):
        line(img, x - 60 + shake, y + dy - 12 + j * 8, x + 60 + shake, y + dy - 12 + j * 8, C3(M_DARK, k), 3)


def skid(img, x, y0, y1, k=1.0):
    if k > 0.01 and y1 > y0:
        line(img, x, y0, x, y1, C3((8, 10, 14), k), 22)


def chip_at(img, x, y, text, col, t, t0, size=36):
    k = ramp(t, t0 - 0.1, 0.25)
    if k > 0.01:
        chip(img, x, y, txf(text, col, size), col, k, pop_k(t, t0))


def clip_top(img):
    """keep zoomed parts out of the title area"""
    img[:430] = BG[:430]
    k = np.linspace(0, 1, 40, dtype=np.float32)[:, None, None]
    img[430:470] = (BG[430:470] * (1 - k) + img[430:470] * k).astype(np.uint8)


def fade_draw(img, k, fn):
    """real transparency (no black boxes while fading in)"""
    if k <= 0.01:
        return
    if k >= 0.999:
        fn(img)
        return
    tmp = img.copy()
    fn(tmp)
    img[:] = cv2.addWeighted(img, 1 - k, tmp, k, 0)


def lead_chip(img, x, y, tx_, ty_, text, col, k, size=34):
    def d(f):
        line(f, x, y, tx_, ty_, C3(col), 3)
        circle(f, tx_, ty_, 7, C3(col))
        chip(f, x, y, txf(text, col, size, 520), col)
    fade_draw(img, k, d)



# ------------------------------------------------------------------ old-style scenes (part 23: brake squeal)
PADC = (110, 96, 84)
PLATE = (131, 145, 206)


def scene_rotor(img, glow, t):
    """B: cast iron rotor spins ~800 RPM at highway speed, the caliper squeezes two pads against it"""
    x, y, R = 470, 930, 330
    rpm = 800 * eramp(t, SPINS_B - 0.2, RPM800_B - SPINS_B + 0.4) if t > SPINS_B - 0.2 else 0
    ang = 0.2 + (t - T['B']) * (0.6 + 5 * rpm / 800)
    k0 = eramp(t, T['B'] - 0.1, 0.4)
    fade_draw(img, k0, lambda f: brake_disc(f, glow, x, y, R, ang, 0.0, True, eramp(t, SQUEEZES_B, 0.3)))
    if t > ROTOR_B - 0.15:
        lead_chip(img, 300, 520, x - R * 0.55, y - R * 0.55, 'CAST IRON ROTOR', M_HI, ramp(t, ROTOR_B - 0.15, 0.25) * (1 - ramp(t, CALIPER_B - 0.3, 0.25)))
    if t > CALIPER_B - 0.15:
        lead_chip(img, 800, 520, x + R + 20, y - R * 0.45, 'CALIPER', RED, ramp(t, CALIPER_B - 0.15, 0.25))
    if t > PADS_B - 0.2:
        chip(img, 330, 520, txf('SQUEEZES 2 PADS', YEL, 40, 520), YEL, ramp(t, PADS_B - 0.2, 0.25), pop_k(t, PADS_B))
    kc = ramp(t, SPINS_B - 0.2, 0.3)
    counter(img, 300, 1330, rpm, ORANGE, 'RPM', kc, pop_k(t, RPM800_B))
    if t > HIGHWAY_B - 0.1:
        readout(img, 780, 1330, '60 MPH', CYAN, 'HIGHWAY · 97 KM/H', ramp(t, HIGHWAY_B - 0.1, 0.25), pop_k(t, HIGHWAY_B), 150)


def saw_per(tau):
    """stick-slip period: slow motion first, then 'thousands of times a second' -> blur"""
    return 0.55 if tau < THOUSANDS_C - 0.1 else 0.045


def saw(tau):
    p = saw_per(tau)
    ph = (tau % p) / p
    return ph / 0.85 if ph < 0.85 else (1 - ph) / 0.15      # stick: pad dragged along (0 -> 1), slip: snaps back


def scene_stick(img, glow, t):
    """C: pad on the moving rotor surface: grab (dragged along) - slip (snaps back), shown as force trace; then violin bow"""
    k = ramp(t, T['C'] - 0.1, 0.3)
    smooth = t < NEVER_C + 0.1
    by0, by1 = 720, 780

    def belt(f):
        rrect(f, 100, by0, 980, by1, 10, C3((150, 152, 158)))
        stripes(f, 100, by0, 980, by1, -(t * 380) % 60, C3((120, 122, 130)), 60, False)
        rrect_outline(f, 100, by0, 980, by1, 10, C3(M_HI), 3)
        blit(f, UNIT['ROTOR SURFACE ←'], 540, by1 + 34)
    fade_draw(img, k, belt)
    d = 0.0 if smooth else saw(t)
    px = 600 - 140 * d

    def padf(f):
        line(f, 180, 640, px - 110, 640, C3(M_LIGHT), 4)
        pts = [(180 + i * (px - 110 - 180) / 12, 640 + (18 if i % 2 else -18) * (0 < i < 12)) for i in range(13)]
        polyline(f, pts, C3(M_HI), 5)
        rrect(f, 160, 590, 180, 690, 4, C3(M_MID))
        rrect(f, px - 110, by0 - 70, px + 110, by0 - 2, 8, C3(PADC))
        rrect(f, px - 120, by0 - 96, px + 120, by0 - 70, 6, C3(PLATE))
    fade_draw(img, k, padf)
    blit(img, UNIT['PAD (HELD BY THE CALIPER)'], px, by0 - 128, opacity=k)
    # force trace
    gx0, gx1, gy = 120, 960, 1060

    def graph(f):
        rrect(f, 90, 880, 990, 1200, 18, C3(DARK))
        rrect_outline(f, 90, 880, 990, 1200, 18, C3(M_MID), 3)
        pts = []
        for xx in range(gx0, gx1, 3):
            tau = t - (gx1 - xx) / 320
            v = 0.0 if (tau < NEVER_C + 0.1) else saw(tau)
            pts.append((xx, gy + 70 - 140 * v))
        polyline(f, pts, C3(YEL), 5)
        blit(f, UNIT['FRICTION FORCE'], 230, 905)
    fade_draw(img, k * (1 - ramp(t, VIOLIN_C - 0.2, 0.3)), graph)
    if smooth:
        chip(img, 540, 1260, txf('SMOOTH SLIDE?', WHITE, 40), M_HI, k)
    if t > NEVER_C - 0.1 and t < GRABS_C:
        red_x(img, 540, 1040, 110, ease_out3(ramp(t, NEVER_C, 0.25)))
    if GRABS_C - 0.1 < t < THOUSANDS_C:
        grab = d < 1 and (t % saw_per(t)) / saw_per(t) < 0.85
        chip(img, 300, 1260, txf('GRAB', GREEN, 44), GREEN, ramp(t, GRABS_C - 0.1, 0.2) * (1.0 if grab else 0.35))
        chip(img, 780, 1260, txf('SLIP', RED, 44), RED, ramp(t, SLIPS_C - 0.1, 0.2) * (0.35 if grab else 1.0))
        mono_at(img, '×1/1000 SLOW MOTION', 680, 500, YEL, 26, ramp(t, GRABS_C - 0.1, 0.2))
    if THOUSANDS_C - 0.1 <= t < VIOLIN_C - 0.25:
        chip(img, 540, 1260, txf('THOUSANDS PER SECOND', YEL, 42, 800), YEL, ramp(t, THOUSANDS_C - 0.1, 0.2), pop_k(t, SECOND_C))
    kv = ramp(t, VIOLIN_C - 0.2, 0.3)
    if kv > 0.01:
        def violin(f):
            rrect(f, 90, 880, 990, 1200, 18, C3(DARK))
            rrect_outline(f, 90, 880, 990, 1200, 18, C3(M_MID), 3)
            amp = 16 * math.sin(t * 47)
            polyline(f, [(130 + i * 820 / 40, 1080 + amp * math.sin(math.pi * i / 40)) for i in range(41)], C3(M_LIGHT), 5)
            for xx in (130, 950):
                circle(f, xx, 1080, 9, C3(M_HI))
            bx = 540 + 70 * math.sin((t - VIOLIN_C) * 3)
            line(f, bx - 300, 1010, bx + 300, 985, C3((150, 96, 52)), 16)
            line(f, bx - 288, 1074, bx + 288, 1066, C3((235, 228, 210)), 5)
            line(f, bx - 288, 1074, bx - 296, 1012, C3((150, 96, 52)), 8)
            line(f, bx + 288, 1066, bx + 296, 987, C3((150, 96, 52)), 8)
            blit(f, UNIT['BOW HAIR GRABS + SLIPS = TONE'], 540, 1160)
        fade_draw(img, kv, violin)
        chip(img, 540, 1260, txf('LIKE A VIOLIN BOW', YEL, 42, 800), YEL, kv, pop_k(t, VIOLIN_C))


def rust_disc(img, glow, x, y, R, ang, rust):
    brake_disc(img, glow, x, y, R, ang, 0.0, False)
    if rust > 0.01:
        rng = np.random.default_rng(5)
        for _ in range(70):
            a = rng.uniform(0, 2 * math.pi) + ang
            r = rng.uniform(0.47, 0.95) * R
            circle(img, x + r * math.cos(a), y + r * math.sin(a), rng.uniform(5, 16) * R / 150, C3(mixc((176, 92, 40), (120, 60, 30), rng.random()), rust))


def scene_rust(img, glow, t):
    """H: damp morning = surface rust (harmless, wipes off) vs grinding = metal on metal (get it checked)"""
    kl = ramp(t, X_OUT[0], 0.35)

    def left(f):
        rrect(f, 60, 560, 520, 1250, 22, C3(DARK))
        rrect_outline(f, 60, 560, 520, 1250, 22, C3(GREEN), 4)
        rust = 1 - eramp(t, RUST_H + 0.4, 1.6) if t > RUST_H + 0.4 else 1.0
        rust_disc(f, glow, 290, 900, 170, t * 2.5, rust)
        blit(f, txf('SQUEAL', GREEN, 50, 400), 290, 620)
    fade_draw(img, kl, left)
    if t > DAMP_H - 0.1:
        blit(img, UNIT['DAMP MORNING'], 290, 680, opacity=ramp(t, DAMP_H - 0.1, 0.25))
    if t > RUST_H - 0.1:
        blit(img, txf('SURFACE RUST', ORANGE, 40, 420), 290, 1120, opacity=ramp(t, RUST_H - 0.1, 0.25))
        blit(img, UNIT['WIPES OFF IN A FEW STOPS'], 290, 1175, opacity=ramp(t, RUST_H + 0.3, 0.25))
        if t > RUST_H + 0.5:
            check(img, 450, 610, 34, ease_out3(ramp(t, RUST_H + 0.5, 0.25)))
    kr = ramp(t, GRINDING_H - 0.15, 0.3)
    if kr > 0.01:
        def right(f):
            rrect(f, 560, 560, 1020, 1250, 22, C3(DARK))
            rrect_outline(f, 560, 560, 1020, 1250, 22, C3(RED), 4)
            blit(f, txf('GRIND', RED, 50, 400), 790, 620)
            # side section: rotor face (moving down) + bare backing plate, no friction material left
            rrect(f, 640, 720, 720, 1080, 6, C3((150, 152, 158)))
            stripes(f, 640, 720, 720, 1080, (t * 500) % 50, C3((118, 120, 128)), 50, True)
            sh = 3 * math.sin(t * 90)
            rrect(f, 724 + sh, 800, 760 + sh, 1000, 4, C3(PLATE))
            rrect(f, 760 + sh, 860, 830 + sh, 940, 6, C3(M_MID))
            blit(f, UNIT['ROTOR'], 680, 1110)
            blit(f, UNIT['BARE PLATE'], 860, 1040)
        fade_draw(img, kr, right)
        sparks(img, glow, 722, 980, t, GRINDING_H, 3.5, seed=7, dirx=-1.0, n=40)
    if t > METAL_H - 0.1:
        blit(img, txf('METAL ON METAL', RED, 38, 420), 790, 1180, opacity=ramp(t, METAL_H - 0.1, 0.25), scale=1 + 0.2 * pop_k(t, METAL_H))
    if t > CHECKED_H - 0.15:
        chip(img, 540, 1330, txf('GET IT CHECKED', WHITE, 46), RED, ramp(t, CHECKED_H - 0.15, 0.25), pop_k(t, CHECKED_H))


def pad_icon(img, x, y, w, h, col, fleck, k=1.0):
    rrect(img, x - w / 2 - 10, y - h / 2 - 22, x + w / 2 + 10, y - h / 2, 6, C3(PLATE, k))
    rrect(img, x - w / 2, y - h / 2, x + w / 2, y + h / 2, 10, C3(col, k))
    if fleck:
        rng = np.random.default_rng(3)
        for _ in range(60):
            circle(img, x + rng.uniform(-w / 2 + 8, w / 2 - 8), y + rng.uniform(-h / 2 + 8, h / 2 - 8), rng.uniform(2, 4), C3((200, 204, 212), k))


def scene_question(img, glow, t):
    kc = ease_out3(ramp(t, T['I'] - 0.1, 0.35))

    def cards(f):
        blit(f, txf('DAILY DRIVER:', WHITE, 56, 980), 540, 560)
        for x, key, col, wt, pc, fl in ((298, 'CERAMIC', CYAN, CERAMIC_I, (196, 188, 172), False), (782, 'SEMI-METALLIC', ORANGE, SEMI_I, (80, 76, 74), True)):
            hl = pop_k(t, wt, 0.6) if t >= wt else 0.0
            rrect(f, x - 228, 640, x + 228, 1120, 22, C3(DARK))
            rrect_outline(f, x - 228, 640, x + 228, 1120, 22, C3(mixc(col, WHITE, hl)), 4 + 4 * hl)
            pad_icon(f, x, 920, 300 * (1 + 0.06 * hl), 150, pc, fl)
            blit(f, txf(key, col, 44, 420), x, 720, scale=1 + 0.12 * hl)
            blit(f, UNIT['QUIET · LOW DUST' if key == 'CERAMIC' else 'MORE BITE · MORE NOISE'], x, 1060)
        blit(f, txf('COMMENT BELOW', M_LIGHT, 36), 540, 1165)
    fade_draw(img, kc, cards)


SCENES = [(0.0, scene_rotor), (T['C'] - 0.15, scene_stick), (X_OUT[0], scene_rust), (T['I'] - 0.15, scene_question)]
FADE = 0.25
BIG = {k: fit(text_sprite([(k, c)], font(F_BLACK, 120), stroke=6, shadow=0.8), 980) for k, c in [('SQUEEEAL!', YEL)]}


def old_frame(t):
    frame = BG.copy()
    glow = np.zeros((H // 2, W // 2, 3), np.uint8)
    for i, (t0, fn) in enumerate(SCENES):
        t1 = SCENES[i + 1][0] if i + 1 < len(SCENES) else 1e9
        if t < t0 or t >= t1 + FADE:
            continue
        a = min(1.0, (t - t0) / FADE) if i > 0 else 1.0
        if t >= t1:
            a *= max(0.0, 1 - (t - t1) / FADE)
        if a <= 0.01:
            continue
        if a < 0.999:
            tmp = BG.copy()
            fn(tmp, glow, t)
            frame = cv2.addWeighted(frame, 1 - a, tmp, a, 0)
        else:
            fn(frame, glow, t)
    if t >= FOLLOW_S - 0.1:
        fa = min(1, (t - FOLLOW_S + 0.1) / 0.25)
        pulse = 1 + 0.05 * math.sin((t - FOLLOW_S) * 8)
        bw, bh = 300 * pulse, 52 * pulse
        rrect(frame, W / 2 - bw, 1300 - bh, W / 2 + bw, 1300 + bh, 52, C3(YEL, fa))
        circle(glow, W / 2, 1300, 200, C3(YEL, 0.35 * fa), th=40, s=0.5)
        blit(frame, SPR_FOLLOW, W / 2, 1302, opacity=fa, scale=pulse)
    g = cv2.GaussianBlur(glow, (0, 0), 8)
    return cv2.add(frame, cv2.resize(g, (W, H), interpolation=cv2.INTER_LINEAR))


def load3d(d, t):
    i = int(round(t * FPS))
    p = os.path.join(d, f'{i:05d}.jpg')
    if not os.path.exists(p):
        sys.exit(f'missing 3D frame {p}: run tiltshift/render.js first (see README)')
    return cv2.cvtColor(cv2.imread(p), cv2.COLOR_BGR2RGB)


def xf(t, a, b):
    return ease_io(min(1.0, max(0.0, (t - a) / (b - a))))


PANEL = (50, 455, 1030, 1395)     # 3D examples play inside this frame; the old background stays around it
_pm = np.zeros((H, W, 3), np.uint8)
rrect(_pm, *PANEL, 30, (255, 255, 255))
PMASK = (_pm[..., :1].astype(np.float32) / 255)
PX0, PY0, PX1, PY1 = PANEL


def panel_content(t):
    ts = lambda: load3d(FR_TS, t)[PY0:PY1, PX0:PX1]
    if t < X_MID[0]:
        return ts()
    cel = load3d(FR_CEL, t)
    if t < X_MID[1]:
        return cv2.addWeighted(ts(), 1 - xf(t, *X_MID), cel, xf(t, *X_MID), 0)
    return cel


def mixf(a, b, k):
    return (a.astype(np.float32) * (1 - k) + b.astype(np.float32) * k).astype(np.uint8)


def base_frame(t):
    """old style full screen; road and cutaway examples inside a rounded panel on the old background"""
    if X_H[1] <= t < X_IN[0] or t >= X_OUT[1]:
        return old_frame(t)
    if t < X_H[0]:
        k, old, under = 1.0, None, BG.copy()
    elif t < X_H[1]:
        k = 1 - xf(t, *X_H)
        old = old_frame(t)
        under = mixf(old, BG, k)
    elif t < X_IN[1]:
        k = xf(t, *X_IN)            # panel opens: old road fades out around it, 3D fades in inside it
        old = old_frame(t)
        under = mixf(old, BG, k)
    elif t >= X_OUT[0]:
        k = 1 - xf(t, *X_OUT)       # panel closes into the next old-style scene
        old = old_frame(t)
        under = mixf(old, BG, k)
    else:
        k, old, under = 1.0, None, BG.copy()
    inner = panel_content(t)
    if old is not None:
        inner = mixf(old[PY0:PY1, PX0:PX1], inner, k)
    frame = under
    if k > 0.01:
        fade_draw(frame, 0.6 * k, lambda f: rrect(f, PX0 + 6, PY0 + 14, PX1 + 6, PY1 + 14, 30, (2, 4, 10)))
    m = PMASK[PY0:PY1, PX0:PX1]
    reg = frame[PY0:PY1, PX0:PX1].astype(np.float32)
    frame[PY0:PY1, PX0:PX1] = (reg * (1 - m) + inner.astype(np.float32) * m).astype(np.uint8)
    if k > 0.01:
        fade_draw(frame, k, lambda f: rrect_outline(f, *PANEL, 30, M_LIGHT, 4))
    return frame


_mono = {}


def mono_at(frame, text, x, y, col=WHITE, size=30, opacity=1.0):
    key = (text, col, size)
    if key not in _mono:
        _mono[key] = mono(text, col, size)
    spr = _mono[key]
    blit(frame, spr, x + (spr.shape[1] - 60) / 2, y, opacity=opacity)


def hud_hook(frame, t):
    k = 1 - xf(t, *X_H)
    if k <= 0.01:
        return
    v = car_v(t)
    fade_draw(frame, 0.55 * k, lambda f: rrect(f, 76, 480, 476, 576, 12, (10, 14, 24)))
    mono_at(frame, '×1 REAL TIME', 98, 508, WHITE, 30, k)
    mono_at(frame, f'{int(round(v * 2.237)):2d} MPH · {int(round(v * 3.6)):2d} KM/H', 98, 548, M_HI, 26, k)
    if t > RED_A - 0.1:
        chip(frame, 840, 528, mono('RED LIGHT · BRAKING', WHITE, 26), RED, k * ramp(t, RED_A - 0.1, 0.25), pop_k(t, RED_A))
    if t > SQUEAL_A - 0.15:
        kb = ease_out3(ramp(t, SQUEAL_A - 0.15, 0.3)) * k * (1 - ramp(t, FINE_A - 0.3, 0.3))
        blit(frame, BIG['SQUEEEAL!'], W / 2, 1180, opacity=kb, scale=0.9 + 0.1 * kb + 0.03 * math.sin(t * 40))
    if t > FINE_A - 0.15:
        chip(frame, 540, 1310, mono('BRAKES MAY BE PERFECTLY FINE', WHITE, 28), GREEN, k * ramp(t, FINE_A - 0.15, 0.25), pop_k(t, FINE_A))


def hud_ts(frame, t):
    """tilt-shift HUD: time base, live speed, brake line pressure, squeal frequency"""
    if t < X_H[1]:
        return hud_hook(frame, t)
    k = ramp(t, NOW_D + 0.2, 0.3) * (1 - ramp(t, INSIDE_F - 0.5, 0.3))
    if k <= 0.01:
        return
    v = car_v(t)
    big = t >= PRESS_D - 0.1
    fade_draw(frame, 0.55 * k, lambda f: rrect(f, 76, 480, 506, 668 if big else 576, 12, (10, 14, 24)))
    mono_at(frame, '×1 REAL TIME', 98, 508, WHITE, 30, k)
    mono_at(frame, f'{int(round(v * 2.237)):2d} MPH · {int(round(v * 3.6)):2d} KM/H', 98, 548, M_HI, 26, k)
    if big:
        psi = 400 * eramp(t, PRESS_D, PSI_D - PRESS_D) * (1 - 0.3 * ramp(t, SHARPEST_E, 0.4))
        kk = k * ramp(t, PRESS_D - 0.1, 0.25)
        mono_at(frame, f'BRAKE LINE {int(round(psi)):3d} PSI', 98, 600, ORANGE, 26, kk)
        fade_draw(frame, kk, lambda f: (rrect(f, 98, 628, 484, 646, 9, C3(M_DARK)), rrect(f, 98, 628, 98 + max(18, 386 * psi / 400), 646, 9, C3(ORANGE))))
    if t > PSI_D - 0.1:
        chip(frame, 840, 528, mono('≈ 28 BAR', WHITE, 26), ORANGE, k * ramp(t, PSI_D - 0.1, 0.25), pop_k(t, PSI_D))
    if t > RING_E - 0.15:
        chip(frame, 300, 1310, mono('THE BRAKE RINGS', WHITE, 28), YEL, k * ramp(t, RING_E - 0.15, 0.25), pop_k(t, RING_E))
    if t > K2_E - 0.1:
        chip(frame, 780, 1310, mono('2 – 12 kHz', WHITE, 30), RED, k * ramp(t, K2_E - 0.1, 0.25), pop_k(t, K12_E))
    if t > HEARING_E - 0.15:
        chip(frame, 540, 1220, mono("EAR'S SWEET SPOT: 2 – 5 kHz", WHITE, 28), CYAN, k * ramp(t, HEARING_E - 0.15, 0.25), pop_k(t, SHARPEST_E))


def render_core(t):
    frame = base_frame(t)
    blit(frame, SPR_SERIES, W / 2, 168)
    blit(frame, SPR_TITLE, W / 2, 238)
    prog = min(1.0, t / max(DUR - LOOP, 1))
    rrect(frame, 140, 300, 940, 310, 5, C3(M_DARK))
    rrect(frame, 140, 300, 140 + max(12, 800 * prog), 310, 5, C3(CYAN))
    for b0, b1, spr in BADGES:
        if b0 <= t < b1:
            first = b0 <= 0.0
            blit(frame, spr, W / 2, 395, opacity=1.0 if first else min(1.0, (t - b0 + 0.05) / 0.25),
                 scale=1.0 if first else 0.9 + 0.1 * ease_out3((t - b0) / 0.25))
    hud_ts(frame, t)
    draw_caption(frame, t)
    return frame


_F0 = None


def render_frame(t):
    global _F0
    f = render_core(t)
    if t > DUR - LOOP:
        if _F0 is None:
            _F0 = render_core(0.0)
        a = ease_io((t - (DUR - LOOP)) / LOOP)
        f = cv2.addWeighted(f, 1 - a, _F0, a, 0)
    return f


def main():
    if len(sys.argv) > 1 and sys.argv[1] == 'stills':
        for ts in sys.argv[2:]:
            Image.fromarray(render_frame(float(ts))).save(f'still_{float(ts):05.2f}.png')
        print('stills done; DUR', round(DUR, 2), 'frames', N_FRAMES)
        return
    if len(sys.argv) > 1 and sys.argv[1] == 'ranges':     # frame ranges the 3D pages must render
        print(f'hook 0:{int(math.ceil(X_H[1] * FPS)) + 1}  ts {int(TS0 * FPS)}:{int(math.ceil(TS1 * FPS)) + 1}  cel {int(CEL0 * FPS)}:{int(math.ceil(CEL1 * FPS)) + 1}')
        return
    a, b, out = int(sys.argv[2]), min(int(sys.argv[3]), N_FRAMES), sys.argv[4]
    cmd = ['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}',
           '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p',
           '-threads', '2', out + '.tmp.mp4']
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for i in range(a, b):
        proc.stdin.write(render_frame(i / FPS).tobytes())
    proc.stdin.close()
    if proc.wait() == 0:
        os.replace(out + '.tmp.mp4', out)
        print('done', a, b, out)
    else:
        sys.exit('ffmpeg failed')


if __name__ == '__main__':
    main()
