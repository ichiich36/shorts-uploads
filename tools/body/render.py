"""How Your Body Works - Part 9: Blood.  python3 render.py stills t... | range a b out.mp4"""
import math
import os
import subprocess
import sys

import cv2
import numpy as np
from PIL import Image

import script as S
from common import *
from organs import *

_tl = S.load_timeline('timeline.json')
TL = S.Timeline(_tl['words'], _tl['duration'])
OUTRO = 1.8                                   # comment cards stay a moment after the last word
DUR = TL.duration + OUTRO
N_FRAMES = int(math.ceil(DUR * FPS))
LOOP = 0.6                                    # last 0.6 s blend into frame 0 -> seamless loop


def ws(seg, key, nth=1):
    return TL.word(seg, key, nth)[0]


T = {s: TL.seg_start(s) for s, _ in S.SEGMENTS}
GREEN = (74, 222, 128)
RED = (248, 72, 72)
DARK = (14, 22, 40)
BLUE_T = (130, 176, 255)
ORANGE = (251, 146, 60)
VIOLET = (167, 139, 250)
NEU = (167, 139, 250)
NEU_D = (96, 74, 178)
NEU_HI = (214, 202, 255)
MYEL = (236, 232, 248)
MYEL_D = (150, 140, 186)
PIE_BG = (36, 48, 74)

ACTIN = (252, 200, 140)
MYO = (196, 84, 120)
MYO_HI = (247, 166, 178)
TENDON = (236, 232, 248)
WOOD = (176, 116, 74)
WOOD_D = (112, 70, 42)
BRASS = (234, 190, 92)
FOOD = (198, 142, 80)

BONE = (236, 228, 208)
BONE_D = (178, 166, 142)
BONE_O = (150, 140, 120)
MARROW = (204, 58, 78)
CART = (130, 196, 230)



PART_S = ws('A', 'part')
NEXT_K, ARMY_K, FOLLOW_S = ws('K', 'next'), ws('K', 'army'), ws('K', 'follow')

def ramp(t, t0, d=0.3):
    return min(1.0, max(0.0, (t - t0) / d))


def eramp(t, t0, d=0.3):
    return ease_io(ramp(t, t0, d))


def ramp_int(t, t0, d):
    """integral of ramp(): continuous phase when something speeds up"""
    if t <= t0:
        return 0.0
    if t <= t0 + d:
        return (t - t0) ** 2 / (2 * d)
    return d / 2 + (t - t0 - d)


def pop_k(t, t0, d=0.35):
    if t < t0:
        return 0.0
    return max(0.0, 1 - (t - t0) / d)


def bump(x, c, w):
    return math.exp(-((x - c) / w) ** 2)


def win(t, t0, t1, d=0.25):
    return ramp(t, t0 - 0.1, d) * (1 - ramp(t, t1 - 0.1, d))


exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '_parts.py')).read())

SPR_SERIES = text_sprite([('HOW YOUR BODY WORKS', ROSE)], font(F_XBOLD, 34), tracking=7, shadow=0.4)
SPR_TITLE = fit(text_sprite([('PART 9: ', WHITE), ('BLOOD', YEL)], font(F_BLACK, 76)))


def badge(text, col=WHITE):
    return fit(text_sprite([(text, col)], font(F_XBOLD, 40), tracking=3))


BADGES = [(0.0, PART_S, badge('WHY DOESN\'T A CUT DRAIN YOU?', YEL)),
          (PART_S, T['B'], badge('THE RIVER INSIDE YOU', CYAN)),
          (T['B'], T['C'], badge('5 LITERS OF BLOOD', YEL)),
          (T['C'], T['D'], badge('RED BLOOD CELLS', RED_B)),
          (T['D'], T['E'], badge('A CELL FACTORY IN YOUR BONES', YEL)),
          (T['E'], T['F'], badge('WHITE BLOOD CELLS', CYAN)),
          (T['F'], T['G'], badge('PLATELETS', YEL)),
          (T['G'], T['H'], badge('HOW A CLOT FORMS', RED_B)),
          (T['H'], T['K'], badge('PLASMA', YEL)),
          (T['K'], 1e9, badge('NEXT: IMMUNE SYSTEM', ROSE))]

SPR_HEAD1 = fit(text_sprite([('YOUR', WHITE)], font(F_BLACK, 110), shadow=0.8))
SPR_HEAD2 = fit(text_sprite([('BLOOD', RED_B)], font(F_BLACK, 150), shadow=0.8))
SPR_FOLLOW = fit(text_sprite([('FOLLOW FOR PART 10', (10, 14, 24))], font(F_BLACK, 54), shadow=0))
TX_7000 = fit(text_sprite([('7,000 LITERS ', RED_B), ('A DAY', WHITE)], font(F_BLACK, 76), stroke=5, shadow=0.7), 990)
BIG_WHY = fit(text_sprite([('SO WHY DOESN\'T A CUT ', WHITE), ('DRAIN YOU?', YEL)], font(F_BLACK, 80), stroke=6, shadow=0.8), 990)

_tx = {}


def tx(text, col=WHITE, size=46):
    key = (text, col, size)
    if key not in _tx:
        _tx[key] = text_sprite([(text, col)], font(F_BLACK, size), shadow=0.6)
    return _tx[key]


_sm = {}


def sm(text, col=M_HI, size=30):
    key = (text, col, size)
    if key not in _sm:
        _sm[key] = text_sprite([(text, col)], font(F_XBOLD, size), tracking=2, shadow=0.5)
    return _sm[key]


_num = {}


def num_sprite(v, col, size=110):
    key = (v, col, size)
    if key not in _num:
        _num[key] = text_sprite([(v if isinstance(v, str) else f'{v:,}', col)], font(F_BLACK, size), stroke=5, shadow=0.7)
    return _num[key]

# ------------------------------------------------------------------ helpers
def arrow(img, x0, y0, x1, y1, col, th=10, head=26):
    L = math.hypot(x1 - x0, y1 - y0)
    if L < 2:
        return
    ux, uy = (x1 - x0) / L, (y1 - y0) / L
    head = min(head, L * 0.6)
    bx, by = x1 - ux * head, y1 - uy * head
    line(img, x0, y0, bx, by, col, th)
    poly(img, [(x1, y1), (bx - uy * head * 0.62, by + ux * head * 0.62), (bx + uy * head * 0.62, by - ux * head * 0.62)], col)


def red_x(img, cx, cy, r, k=1.0):
    line(img, cx - r, cy - r, cx + r, cy + r, C3(RED, k), 12)
    line(img, cx - r, cy + r, cx + r, cy - r, C3(RED, k), 12)


def seq_text(img, t, items, x=540, y=520):
    for t0, t1, spr in items:
        if t0 - 0.1 <= t < t1 + 0.1:
            k = ramp(t, t0 - 0.1, 0.2) * (1 - ramp(t, t1 - 0.1, 0.2))
            blit(img, spr, x, y, opacity=k, scale=1.15 - 0.15 * ramp(t, t0 - 0.1, 0.25))


def with_alpha(frame, a, fn):
    if a <= 0.01:
        return frame
    if a >= 0.999:
        fn(frame)
        return frame
    tmp = frame.copy()
    fn(tmp)
    return cv2.addWeighted(frame, 1 - a, tmp, a, 0)


def chip(img, x, y, spr, col, k=1.0, pop=0.0, h=34, pad=24):
    if k <= 0.01:
        return
    sc = 1 + 0.12 * pop
    w = ((spr.shape[1] - 60) / 2 + pad) * sc
    hh = h * sc
    rrect(img, x - w, y - hh, x + w, y + hh, 16, C3(DARK, k))
    rrect_outline(img, x - w, y - hh, x + w, y + hh, 16, C3(col, k), 4)
    blit(img, spr, x, y + 2, opacity=k, scale=sc)


def spark(img, glow, x, y, r=9, col=YEL, k=1.0):
    circle(glow, x / 2, y / 2, r * 1.6, C3(col, 0.9 * k), s=1.0)
    circle(img, x, y, r, C3(col, k))
    circle(img, x, y, r * 0.5, C3(WHITE, k))


def dots_along(img, glow, P_, t, speed, n, col, k=1.0, r=9, phase=0.0, glow_k=0.6):
    if k <= 0.01:
        return
    u = ((np.arange(n) / n) + t * speed / max(P_.L, 1) + phase) % 1.0
    for (x, y), uu in zip(P_.at(u), u):
        q = k * min(1.0, 6 * uu, 6 * (1 - uu))
        if q > 0.08:
            circle(img, x, y, r * q + 1, C3(col))
            circle(glow, x / 2, y / 2, r * 0.8 * q, C3(col, glow_k * q), s=1.0)


def counter_box(img, x, y, txt, col, unit, k=1.0, pop=0.0, hw=150):
    if k <= 0.01:
        return
    rrect(img, x - hw, y - 62, x + hw, y + 62, 20, C3(DARK, k))
    rrect_outline(img, x - hw, y - 62, x + hw, y + 62, 20, C3(col, k), 4)
    blit(img, fit(num_sprite(txt, col, 72), 2 * hw - 30), x, y - 12, opacity=k, scale=1 + 0.3 * pop)
    blit(img, sm(unit, M_HI, 24), x, y + 38, opacity=k)




def blend_draw(img, a, fn):
    if a <= 0.01:
        return
    if a >= 0.999:
        fn(img)
        return
    tmp = img.copy()
    fn(tmp)
    img[:] = cv2.addWeighted(img, 1 - a, tmp, a, 0)


def liq_y(Cv, level):
    y0, y1 = Cv[:, 1].min(), Cv[:, 1].max()
    return y1 - (y1 - y0) * level


_rb = np.random.default_rng(21)
BUB = _rb.uniform(0, 1, (18, 3))


def bubbles(img, Cv, t, col, k=1.0, rate=1.0, top=None):
    """little bubbles rising through the liquid inside the cavity Cv (frame coords)"""
    if k <= 0.01:
        return
    x0, x1, y0, y1 = Cv[:, 0].min(), Cv[:, 0].max(), Cv[:, 1].min(), Cv[:, 1].max()
    cvf = Cv.astype(np.float32)
    for fx, ph, sz in BUB:
        age = (t * 0.55 * rate + ph) % 1.0
        x = x0 + (x1 - x0) * (0.1 + 0.8 * fx) + 6 * math.sin(t * 3 + ph * 9)
        y = y1 - (y1 - y0) * age * 0.95
        if (top is not None and y < top + 6) or cv2.pointPolygonTest(cvf, (float(x), float(y)), True) < 10:
            continue
        circle(img, x, y, 4 + 6 * sz, C3(mixc(col, WHITE, 0.6), k), th=2)


def ion(img, x, y, col, sign, k=1.0, r=17):
    if k < 0.12:
        return
    r = r * min(1.0, k)
    k = 1.0
    circle(img, x, y, r, C3(col, k))
    line(img, x - r * 0.5, y, x + r * 0.5, y, C3(DARK, k), 4)
    if sign > 0:
        line(img, x, y - r * 0.5, x, y + r * 0.5, C3(DARK, k), 4)


def num_badge(img, glow, x, y, n, col, k=1.0, pop=0.0):
    if k <= 0.01:
        return
    r = 46 * (1 + 0.15 * pop)
    circle(img, x, y, r, C3(DARK, k))
    circle(img, x, y, r, C3(col, k), th=6)
    circle(glow, x / 2, y / 2, r * 0.6, C3(col, 0.5 * k * (0.4 + pop)), s=1.0)
    blit(img, num_sprite(str(n), col, 64), x, y - 4, opacity=k)


def beaker(img, glow, cx, cy, vol, k=1.0, col=ACID, vmax=1.5, h=300, w=180):
    if k <= 0.01:
        return
    x0, x1, y0, y1 = cx - w / 2, cx + w / 2, cy - h / 2, cy + h / 2
    rrect(img, x0 - 8, y0 - 8, x1 + 8, y1 + 8, 26, C3((22, 32, 54), k))
    if vol > 0.004:
        ly = y1 - (h - 24) * min(vol, vmax) / vmax
        rrect(img, x0 + 6, ly, x1 - 6, y1 - 6, 18, C3(col, k))
        poly(img, [(x0 + 8, ly), (x1 - 8, ly), (x1 - 8, ly + 12), (x0 + 8, ly + 12)], C3(mixc(col, WHITE, 0.3), k))
        circle(glow, cx / 2, (ly + y1) / 4, 50, C3(col, 0.2 * k), s=1.0)
    rrect_outline(img, x0, y0, x1, y1, 24, C3(M_HI, k), 6)
    for v in (0.5, 1.0, 1.5):
        yy = y1 - (h - 24) * v / vmax
        line(img, x0 + 12, yy, x0 + 44, yy, C3(WHITE, k), 4)
        blit(img, sm(f'{v:g} L', M_HI, 24), x0 + 92, yy, opacity=k)



SCL = (236, 240, 246)
IRIS = (70, 150, 226)
# ================================================================== SLEEP SCENES
BRAIN_X = lambda cx, cy, s: Xf(cx, cy, s)
WAVE_C = (130, 200, 255)
MOONC = YEL
FLUID = (96, 190, 255)
WASTE = (176, 120, 70)


def eeg(img, glow, x0, x1, y, amp, freq, t, col, th=7, k=1.0, noise=0.0):
    xs = np.linspace(x0, x1, 150)
    ph = (xs - x0) / (x1 - x0)
    ys = y + amp * np.sin(ph * freq * 2 * math.pi - t * 5) * (0.5 + 0.5 * np.sin(ph * math.pi)) \
        + noise * amp * np.sin(ph * freq * 7.3 * 2 * math.pi + t * 9) * 0.35
    pts = np.stack([xs, ys], 1)
    polyline(img, pts, C3(col, k), th)
    polyline(glow, pts / 2, C3(col, 0.5 * k), 5, s=1.0) if False else None
    return pts


def stars(img, t, k=1.0):
    rng = np.random.default_rng(3)
    for i in range(26):
        x, y = rng.uniform(70, 1010), rng.uniform(430, 1240)
        tw = 0.5 + 0.5 * math.sin(t * 2 + i)
        circle(img, x, y, 2 + 2 * rng.random(), C3(WHITE, 0.35 * k * (0.5 + 0.5 * tw)))


def sparks_on_brain(img, glow, X, t, k=1.0, n=7, speed=1.0):
    pass


# ------------------------------------------------------------------ blood parts
RBC_D = (150, 24, 40)
WBC = (232, 234, 246)
WBC_N = (150, 120, 220)
PLT = (250, 204, 90)
GERM = (110, 210, 90)
PLASMA = (246, 206, 92)
VES_IN = (52, 16, 28)
VES_W = (226, 110, 128)
_rr = np.random.default_rng(9)
FLOW = _rr.uniform(0, 1, (26, 3))


def rbc(img, glow, x, y, r, k=1.0, tilt=1.0, col=RED_B):
    """red blood cell: disc with a pale dimple; tilt<1 squashes it to show the flat disc"""
    if k <= 0.01:
        return
    ax, ay = max(2, int(r * SC)), max(2, int(r * max(0.18, tilt) * SC))
    cv2.ellipse(img, P(x, y), (ax, ay), 0, 0, 360, C3(col, k), -1, cv2.LINE_AA, SH)
    cv2.ellipse(img, P(x, y), (int(ax * 0.5), int(ay * 0.5)), 0, 0, 360, C3(mixc(col, RBC_D, 0.6), k), -1, cv2.LINE_AA, SH)
    cv2.ellipse(img, P(x - r * 0.3, y - r * 0.3 * tilt), (int(ax * 0.22), int(ay * 0.16)), -30, 0, 360, C3(mixc(col, WHITE, 0.5), k), -1, cv2.LINE_AA, SH)


def wbc(img, glow, x, y, r, k=1.0, t=0.0):
    if k <= 0.01:
        return
    pts = [(x + r * (1 + 0.07 * math.sin(5 * a + t * 4)) * math.cos(a), y + r * (1 + 0.07 * math.sin(5 * a + t * 4)) * math.sin(a))
           for a in np.linspace(0, 2 * math.pi, 40, endpoint=False)]
    poly(img, pts, C3(WBC, k))
    for dx, dy in ((-0.3, -0.15), (0.12, -0.3), (0.25, 0.15), (-0.1, 0.25)):
        circle(img, x + dx * r, y + dy * r, r * 0.26, C3(WBC_N, k))
    circle(glow, x / 2, y / 2, r * 0.6, C3(WBC, 0.25 * k), s=1.0)


def platelet(img, x, y, r, k=1.0, ang=0.0):
    if k <= 0.01:
        return
    cv2.ellipse(img, P(x, y), (int(r * SC), int(r * 0.6 * SC)), math.degrees(ang), 0, 360, C3(PLT, k), -1, cv2.LINE_AA, SH)


def germ(img, glow, x, y, r, k=1.0, t=0.0):
    if k <= 0.01 or r < 1:
        return
    for i in range(10):
        a = i * math.pi / 5 + t
        line(img, x + r * math.cos(a), y + r * math.sin(a), x + 1.45 * r * math.cos(a), y + 1.45 * r * math.sin(a), C3(GERM, k), 5)
    circle(img, x, y, r, C3(GERM, k))
    circle(img, x - r * 0.3, y - r * 0.2, r * 0.22, C3(mixc(GERM, DARK, 0.5), k))
    circle(glow, x / 2, y / 2, r * 0.7, C3(GERM, 0.35 * k), s=1.0)


VY0, VY1 = 600, 880          # vessel walls


def vessel(img, glow, t, k=1.0, hole=0.0, n=22, speed=260, gap=None):
    rrect(img, -40, VY0, W + 40, VY1, 10, C3(VES_IN, k))
    for y in (VY0, VY1):
        if gap is not None and y == VY1 and hole > 0:
            line(img, -20, y, gap[0], y, C3(VES_W, k), 22)
            line(img, gap[1], y, W + 20, y, C3(VES_W, k), 22)
        else:
            line(img, -20, y, W + 20, y, C3(VES_W, k), 22)
    for i, (fx, fy, ph) in enumerate(FLOW[:n]):
        x = ((fx * (W + 200)) + t * speed) % (W + 200) - 100
        y = VY0 + 50 + (VY1 - VY0 - 100) * fy + 10 * math.sin(t * 2 + ph * 6)
        rbc(img, glow, x, y, 34, k, 0.55 + 0.4 * abs(math.sin(t * 1.5 + ph * 7)))


def finger(img, glow, cx, cy, k=1.0, cut=0.0, bleed=0.0, t=0.0):
    rrect(img, cx - 120, cy - 300, cx + 120, cy + 420, 120, C3(SKIN, k))
    rrect(img, cx - 70, cy - 270, cx + 70, cy - 120, 50, C3(mixc(SKIN, WHITE, 0.35), k))
    if cut > 0:
        line(img, cx - 80 * cut, cy + 40, cx + 80 * cut, cy + 70, C3(RED_V, k), 9)
    if bleed > 0:
        r = 26 * bleed
        yy = cy + 60 + 80 * bleed
        poly(img, [(cx - r, yy), (cx + r, yy), (cx, yy - 2.2 * r)], C3(RED_B, k))
        circle(img, cx, yy, r, C3(RED_B, k))


def drop(img, glow, cx, cy, r, k=1.0):
    c = np.array([(cx + r * math.cos(a), cy + r * 0.25 + r * math.sin(a)) for a in np.linspace(math.radians(-35), math.radians(215), 50)])
    fpoly(img, np.concatenate([c, [(cx, cy - r * 1.7)]]), C3(RED_B, k))
    circle(glow, cx / 2, (cy + r * 0.25) / 2, r * 0.7, C3(RED_B, 0.45 * k), s=1.0)
    circle(img, cx - r * 0.4, cy - r * 0.1, r * 0.16, C3(mixc(RED_B, WHITE, 0.5), k))


LOOP_P = Path(chaikin([(540, 520), (860, 600), (900, 900), (700, 1080), (380, 1080), (180, 900), (220, 600)] + [(540, 520)], 3))


# ------------------------------------------------------------------ scenes
def scene_hook(img, glow, t):
    t_so = ws('A', 'so')
    a = 1 - eramp(t, t_so - 0.1, 0.35)

    def heart_part(im):
        beat = max(0.0, math.sin(t * 2 * math.pi * 1.3)) ** 8
        dots_along(im, glow, LOOP_P, t, 520, 16, RED_B, a, r=14)
        mini_heart(im, glow, 540, 780, 150, RED_B, a, beat)
        litres = int(min(7000, 140 + 7000 * ramp(t, 0.0, max(0.5, ws('A', 'liters')))))
        counter_box(im, 540, 1180, f'{litres:,} L', RED_B, 'BLOOD PUMPED PER DAY', 1.0, pop_k(t, ws('A', 'liters'), 0.4), hw=260)

    def finger_part(im):
        finger(im, glow, 540, 820, 1.0, ramp(t, ws('A', 'cut') - 0.1, 0.3), ramp(t, ws('A', 'cut') + 0.2, 0.8) * (0.7 + 0.1 * math.sin(t * 3)), t)
        blit(im, tx('?', YEL, 170), 800, 640, opacity=ramp(t, ws('A', 'drain'), 0.25), scale=1 + 0.3 * pop_k(t, ws('A', 'drain')))
    blend_draw(img, a, heart_part)
    blend_draw(img, 1 - a, finger_part)
    seq_text(img, t, [(-1.0, t_so, TX_7000), (t_so, 99.0, BIG_WHY)], 540, 1330)


def scene_title(img, glow, t):
    k = ease_out3((t - PART_S + 0.1) / 0.3)
    blit(img, SPR_HEAD1, 540, 600, opacity=k, scale=2.0 - k)
    k2 = ease_out3((t - PART_S - 0.15) / 0.3)
    blit(img, SPR_HEAD2, 540, 780, opacity=k2, scale=2.0 - k2)
    drop(img, glow, 540, 1040, 120 + 6 * math.sin(t * 3), k2)


JUG_L = [None] + [text_sprite([(f'{i} L', M_HI)], font(F_XBOLD, 30)) for i in range(1, 6)]


def scene_amount(img, glow, t):
    t0 = T['B']
    draw_jug(img, glow, 300, 820, eramp(t, t0, max(0.4, ws('B', 'liters') - t0)), 1.0, JUG_L)
    chip(img, 300, 1100, tx('5 LITERS', RED_B, 40), RED_B, ramp(t, ws('B', 'liters'), 0.25), pop_k(t, ws('B', 'liters')))
    km = eramp(t, ws('B', 'closer') - 0.1, 0.4)
    if km > 0.01:
        cx, cy, R = 760, 800, 210 * (0.6 + 0.4 * km)
        line(img, 380, 760, cx - R * 0.8, cy - R * 0.5, C3(M_HI, km), 4)
        circle(img, cx, cy, R, C3((40, 12, 22), km))
        for i, (fx, fy, ph) in enumerate(FLOW[:14]):
            x = cx + R * 0.8 * (2 * fx - 1) + 10 * math.sin(t + ph * 5)
            y = cy + R * 0.8 * (2 * fy - 1) + 10 * math.cos(t * 1.2 + ph * 5)
            if math.hypot(x - cx, y - cy) < R - 30:
                rbc(img, glow, x, y, 26 * km, km, 0.6 + 0.4 * abs(math.sin(t + ph * 4)))
        wbc(img, glow, cx + 40, cy + 70, 34 * km, km * ramp(t, ws('B', 'cells'), 0.3), t)
        platelet(img, cx - 80, cy - 40, 12 * km, km * ramp(t, ws('B', 'cells'), 0.3), t)
        platelet(img, cx + 90, cy - 110, 12 * km, km * ramp(t, ws('B', 'cells'), 0.3), 1 + t)
        circle(img, cx, cy, R, C3(M_HI, km), th=10)
        chip(img, 760, 1100, tx('PACKED WITH CELLS', YEL, 34), YEL, ramp(t, ws('B', 'cells'), 0.25), pop_k(t, ws('B', 'cells')))


def scene_red(img, glow, t):
    kb = 1 - eramp(t, ws('C', 'grabs') - 0.3, 0.4)
    if kb > 0.01:
        tilt = 0.25 + 0.75 * abs(math.cos(t * 0.9))
        rbc(img, glow, 540, 800, 190, kb, tilt)
        chip(img, 540, 1110, tx('TINY DISC', RED_B, 38), RED_B, kb * ramp(t, ws('C', 'disc'), 0.25), pop_k(t, ws('C', 'disc')))
        if t > ws('C', 'hemoglobin') - 0.1:
            for i in range(10):
                a = i * 2 * math.pi / 10 + t
                circle(img, 540 + 110 * math.cos(a), 800 + 110 * math.sin(a) * tilt, 16, C3(mixc(RED_B, WHITE, 0.5), kb * ramp(t, ws('C', 'hemoglobin'), 0.3)))
            chip(img, 540, 560, tx('HEMOGLOBIN', YEL, 38), YEL, kb * ramp(t, ws('C', 'hemoglobin'), 0.25), pop_k(t, ws('C', 'hemoglobin')))
    kt = eramp(t, ws('C', 'grabs') - 0.3, 0.4)
    if kt > 0.01:
        lx, bx, y = 190, 890, 820
        chip(img, lx, 620, tx('LUNGS', CYAN, 36), CYAN, kt)
        chip(img, bx, 620, tx('BODY', ROSE, 36), ROSE, kt)
        line(img, lx, y, bx, y, C3(M_DARK, kt), 12)
        u = min(1.0, max(0.0, (t - ws('C', 'grabs')) / max(0.8, ws('C', 'everywhere') - ws('C', 'grabs'))))
        x = lx + (bx - lx) * ease_io(u)
        oxy = ramp(t, ws('C', 'grabs') - 0.1, 0.4) * (1 - ramp(t, ws('C', 'drops'), 0.6))
        col = mixc(BLUE_B, RED_B, ramp(t, ws('C', 'grabs') - 0.1, 0.4) * (1 - 0.5 * ramp(t, ws('C', 'drops'), 0.6)))
        rbc(img, glow, x, y, 90, kt, 0.6, col)
        for i in range(4):
            a = i * math.pi / 2 + t * 2
            ox, oy = x + 120 * math.cos(a), y + 60 * math.sin(a)
            if t > ws('C', 'drops'):
                ox, oy = ox + 60 * ramp(t, ws('C', 'drops'), 0.8), oy + 260 * ramp(t, ws('C', 'drops'), 0.8)
            circle(img, ox, oy, 22, C3(CYAN, kt * max(oxy, ramp(t, ws('C', 'drops'), 0.3) * (1 - ramp(t, ws('C', 'drops') + 1.0, 0.5)))))
        blit(img, sm('O2', CYAN, 34), x, y - 150, opacity=kt * oxy)


def scene_marrow(img, glow, t):
    cx, cy = 540, 760
    rrect(img, 90, cy - 130, 990, cy + 130, 90, C3(BONE))
    rrect(img, 150, cy - 80, 930, cy + 80, 60, C3(MARROW))
    blit(img, sm('BONE MARROW', WHITE, 32), cx, cy - 175, opacity=ramp(t, ws('D', 'marrow') - 0.1, 0.25))
    for i, (fx, fy, ph) in enumerate(FLOW[:18]):
        age = (t * 0.55 + ph) % 1.0
        x = 170 + 740 * fx
        y = cy + 40 * (fy - 0.5) - 250 * ease_io(age) * ramp(t, T['D'], 0.3) + 20
        if y > cy - 60:
            rbc(img, glow, x, y, 22 * min(1, age * 6), 1.0, 0.7)
        else:
            rbc(img, glow, x, y, 30 * min(1.0, (1 - age) * 4), 1.0, 0.4 + 0.5 * abs(math.sin(t + ph * 5)))
    t_m = ws('D', 'million')
    n = int(2_000_000 * max(0.0, t - ws('D', '2') + 1.0))
    counter_box(img, 540, 1110, f'{n:,}', RED_B, 'NEW RED CELLS', ramp(t, ws('D', '2') - 0.1, 0.25), pop_k(t, t_m, 0.4), hw=330)
    chip(img, 540, 1260, tx('EVERY SECOND', YEL, 38), YEL, ramp(t, ws('D', 'second'), 0.25), pop_k(t, ws('D', 'second')))


def scene_white(img, glow, t):
    vessel(img, glow, t)
    t_sq = ws('E', 'squeeze')
    u = eramp(t, t_sq - 0.1, 1.2)
    gx, gy = 700, 1130
    hunt = ramp(t, ws('E', 'germs') - 0.2, 0.9)
    x = 420 + (gx - 60 - 420) * hunt
    y = 740 + (1100 - 740) * u
    squash = 1 - 0.45 * bump(y, VY1, 40)
    if squash < 0.99:
        cv2.ellipse(img, P(x, y), (int(70 * (2 - squash) * SC), int(70 * squash * SC)), 0, 0, 360, C3(WBC), -1, cv2.LINE_AA, SH)
    else:
        wbc(img, glow, x, y, 70, 1.0, t)
    eat = ramp(t, ws('E', 'germs') + 0.6, 0.6)
    for j, (dx, dy) in enumerate(((0, 0), (110, 90), (150, -40))):
        germ(img, glow, gx + dx - eat * dx * 0.6, gy + dy + 6 * math.sin(t * 3 + j), 30 * (1 - eat), ramp(t, ws('E', 'hunt') - 0.4, 0.3), t)
    chip(img, 260, 500, tx('WHITE BLOOD CELL', WBC, 32), WBC, ramp(t, T['E'], 0.25))
    chip(img, 540, 1330, tx('HUNTING GERMS', GERM, 38), GERM, ramp(t, ws('E', 'germs'), 0.25), pop_k(t, ws('E', 'germs')))


GAP = (470, 610)


def scene_platelets(img, glow, t):
    hole = ramp(t, ws('F', 'cut') - 0.1, 0.25)
    vessel(img, glow, t, 1.0, hole, gap=GAP if hole > 0 else None)
    t_r = ws('F', 'rush')
    plug = ramp(t, ws('F', 'plug') - 0.4, 0.6)
    if hole > 0:
        for i in range(7):
            age = (t * 0.9 + i / 7) % 1.0
            rbc(img, glow, 540 + 40 * math.sin(i * 2.3), VY1 + 20 + 380 * age, 28 * min(1.0, (1 - age) * 3) * (1 - plug), 1.0, 0.6)
    for i in range(12):
        sx, sy = -60 - 90 * i, VY0 + 60 + (i * 37) % 160
        tx_, ty_ = GAP[0] + 15 + (i % 6) * 22, VY1 - 6 + 18 * (i // 6)
        u = eramp(t, t_r - 0.2 + 0.08 * i, 0.9)
        fx_ = ((i / 12) * (W + 200) + t * 260) % (W + 200) - 100
        x = fx_ + (tx_ - fx_) * u
        y = sy + (ty_ - sy) * u
        platelet(img, x, y, 22, ramp(t, T['F'], 0.3), i + t * (1 - u) * 3)
    if hole > 0:
        blit(img, tx('CUT!', RED, 60), 540, 1150, opacity=hole * (1 - ramp(t, t_r, 0.3)), scale=1 + 0.3 * pop_k(t, ws('F', 'cut')))
    chip(img, 540, 500, tx('PLATELETS = REPAIR CREW', PLT, 34), PLT, ramp(t, ws('F', 'platelets'), 0.25), pop_k(t, ws('F', 'platelets')))
    chip(img, 540, 1250, tx('PLUG', PLT, 42), PLT, plug, pop_k(t, ws('F', 'plug')))


_rn = np.random.default_rng(4)
NET = [(_rn.uniform(-1, 1, 2), _rn.uniform(-1, 1, 2)) for _ in range(16)]
TRAP = _rn.uniform(-1, 1, (9, 2))


def scene_clot(img, glow, t):
    cx, cy, R = 540, 820, 300
    circle(img, cx, cy, R + 30, C3(VES_IN))
    circle(img, cx, cy, R + 30, C3(VES_W), th=14)
    for i in range(22):
        a = i * 2.4
        platelet(img, cx + R * 0.7 * math.cos(a) * ((i % 5) / 5 + 0.2), cy + R * 0.7 * math.sin(a) * ((i % 4) / 4 + 0.2), 30, 1.0, a)
    tw = ws('G', 'weave')
    for i, (p, q) in enumerate(NET):
        f = eramp(t, tw - 0.3 + 0.12 * i, 0.5)
        if f > 0.01:
            x0, y0 = cx + p[0] * R, cy + p[1] * R
            x1, y1 = x0 + (q[0] * R - p[0] * R) * f, y0 + (q[1] * R - p[1] * R) * f
            line(img, x0, y0, x1, y1, C3(WHITE), 6)
            line(glow, x0 / 2, y0 / 2, x1 / 2, y1 / 2, C3(WHITE, 0.4), 3)
    tt = ws('G', 'trapped')
    for i, (fx, fy) in enumerate(TRAP):
        u = eramp(t, tt - 0.8 + 0.1 * i, 0.7)
        x = cx + fx * R * 0.7 - (1 - u) * 600
        rbc(img, glow, x, cy + fy * R * 0.7, 40, ramp(t, tt - 0.8 + 0.1 * i, 0.2), 0.6 + 0.3 * math.sin(i + t))
    chip(img, 540, 470, tx('FIBRIN NET', WHITE, 38), WHITE, ramp(t, ws('G', 'fibrin'), 0.25), pop_k(t, ws('G', 'fibrin')))
    chip(img, 540, 1210, tx('CLOT', RED_B, 46), RED_B, ramp(t, ws('G', 'clot'), 0.25), pop_k(t, ws('G', 'clot')))
    chip(img, 540, 1330, tx('BLEEDING STOPS', GREEN, 40), GREEN, ramp(t, ws('G', 'stops'), 0.25), pop_k(t, ws('G', 'stops')))


def scene_plasma(img, glow, t):
    x0, x1, y0, y1 = 220, 440, 520, 1240
    rrect(img, x0 - 10, y0 - 10, x1 + 10, y1 + 10, 40, C3((22, 32, 54)))
    sep = eramp(t, T['H'], 1.0)
    split = y1 - (y1 - y0 - 20) * 0.45
    mixcol = mixc(RED_B, PLASMA, 0.0)
    rrect(img, x0 + 6, y0 + 20, x1 - 6, y1 - 6, 34, C3(mixc(mixcol, PLASMA, sep)))
    rrect(img, x0 + 6, split, x1 - 6, y1 - 6, 34, C3(RED_B))
    poly(img, [(x0 + 8, split), (x1 - 8, split), (x1 - 8, split + 10 * sep), (x0 + 8, split + 10 * sep)], C3(WBC, sep))
    rrect_outline(img, x0, y0, x1, y1, 36, C3(M_HI), 6)
    blit(img, sm('PLASMA', DARK, 30), 330, (y0 + split) / 2, opacity=sep * ramp(t, ws('H', 'plasma'), 0.3))
    blit(img, sm('CELLS', WHITE, 30), 330, (split + y1) / 2, opacity=sep)
    chip(img, 760, 520, tx('PLASMA', PLASMA, 42), PLASMA, ramp(t, ws('H', 'plasma'), 0.25), pop_k(t, ws('H', 'plasma')))
    for j, (key, lab, col) in enumerate((('water', 'MOSTLY WATER', CYAN), ('salt', 'SALT', WHITE), ('sugar', 'SUGAR', YEL), ('heat', 'HEAT', ORANGE))):
        t0 = ws('H', key)
        k = ramp(t, t0 - 0.1, 0.25)
        x = 760 + 20 * math.sin(t * 2 + j)
        chip(img, x, 680 + 140 * j, tx(lab, col, 36), col, k, pop_k(t, t0))
        dots_along(img, glow, Path([(470, 600 + 140 * j), (600, 680 + 140 * j)]), t, 120, 3, col, k * 0.8, r=7)


def scene_teaser(img, glow, t):
    ke = ease_out3(ramp(t, NEXT_K - 0.1, 0.35))
    if ke > 0.01:
        for i in range(5):
            x = 180 + 180 * i
            wbc(img, glow, x, 980 + 12 * math.sin(t * 6 + i), 60 * ke, ke, t + i)
        germ(img, glow, 540, 800, 40, ke * (1 - ramp(t, ARMY_K + 0.6, 0.6)), t)
        chip(img, 540, 1130, tx('THE ARMY INSIDE YOU', CYAN, 36), CYAN, ramp(t, ARMY_K - 0.1, 0.25) * ke, pop_k(t, ARMY_K))
    kc = ease_out3(ramp(t, FOLLOW_S - 0.45, 0.35))
    if kc > 0.01:
        blit(img, tx('WHAT IS YOUR BLOOD TYPE?', WHITE, 42), 540, 512, opacity=kc)
        for j, key in enumerate(('A', 'B', 'AB', 'O')):
            x = 195 + 230 * j
            rrect(img, x - 100, 560, x + 100, 650, 22, C3(DARK, kc))
            rrect_outline(img, x - 100, 560, x + 100, 650, 22, C3(RED_B, kc), 4)
            blit(img, tx(key, WHITE, 52), x, 607, opacity=kc)
        blit(img, sm('COMMENT BELOW', M_LIGHT, 32), 540, 690, opacity=kc)


LABELS = []

SCENES = [(0.0, scene_hook), (PART_S - 0.15, scene_title), (T['B'] - 0.15, scene_amount), (T['C'] - 0.15, scene_red),
          (T['D'] - 0.15, scene_marrow), (T['E'] - 0.15, scene_white), (T['F'] - 0.15, scene_platelets), (T['G'] - 0.15, scene_clot),
          (T['H'] - 0.15, scene_plasma), (T['K'] - 0.15, scene_teaser)]



FADE = 0.25


def render_core(t):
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
    frame = cv2.add(frame, cv2.resize(g, (W, H), interpolation=cv2.INTER_LINEAR))
    draw_labels(frame, t)
    blit(frame, SPR_SERIES, W / 2, 168)
    blit(frame, SPR_TITLE, W / 2, 238)
    prog = min(1.0, t / max(DUR - LOOP, 1))
    rrect(frame, 140, 300, 940, 310, 5, C3(M_DARK))
    rrect(frame, 140, 300, 140 + max(12, 800 * prog), 310, 5, C3(ROSE))
    for b0, b1, spr in BADGES:
        if b0 <= t < b1:
            first = b0 <= 0.0
            blit(frame, spr, W / 2, 395, opacity=1.0 if first else min(1.0, (t - b0 + 0.05) / 0.25),
                 scale=1.0 if first else 0.9 + 0.1 * ease_out3((t - b0) / 0.25))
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
