"""How Your Body Works - Part 8: Sleep.  python3 render.py stills t... | range a b out.mp4"""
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
NEXT_K, RIVER_K, FOLLOW_S = ws('K', 'next'), ws('K', 'river'), ws('K', 'follow')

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
SPR_TITLE = fit(text_sprite([('PART 8: ', WHITE), ('SLEEP', YEL)], font(F_BLACK, 76)))


SPR_SERIES = text_sprite([('HOW YOUR BODY WORKS', ROSE)], font(F_XBOLD, 34), tracking=7, shadow=0.4)
SPR_TITLE = fit(text_sprite([('PART 8: ', WHITE), ('SLEEP', YEL)], font(F_BLACK, 76)))


def badge(text, col=WHITE):
    return fit(text_sprite([(text, col)], font(F_XBOLD, 40), tracking=3))


BADGES = [(0.0, PART_S, badge('WHAT IS YOUR BRAIN DOING?', YEL)),
          (PART_S, T['B'], badge('YOUR NIGHTLY SHUTDOWN', CYAN)),
          (T['B'], T['C'], badge('90-MINUTE CYCLES', YEL)),
          (T['C'], T['D'], badge('STAGE 1: LIGHT SLEEP', CYAN)),
          (T['D'], T['E'], badge('STAGE 2: DEEP SLEEP', VIOLET)),
          (T['E'], T['F'], badge('THE BRAIN CLEANS ITSELF', CYAN)),
          (T['F'], T['G'], badge('STAGE 3: REM SLEEP', ROSE)),
          (T['G'], T['H'], badge('BODY SWITCHED OFF', RED)),
          (T['H'], T['K'], badge('MEMORIES GET STORED', YEL)),
          (T['K'], 1e9, badge('NEXT: BLOOD', ROSE))]

SPR_HEAD1 = fit(text_sprite([('YOUR', WHITE)], font(F_BLACK, 110), shadow=0.8))
SPR_HEAD2 = fit(text_sprite([('SLEEP', YEL)], font(F_BLACK, 150), shadow=0.8))
SPR_FOLLOW = fit(text_sprite([('FOLLOW FOR PART 9', (10, 14, 24))], font(F_BLACK, 54), shadow=0))
TX_ASLEEP = fit(text_sprite([('1/3 OF LIFE ', WHITE), ('ASLEEP', VIOLET)], font(F_BLACK, 76), stroke=5, shadow=0.7), 990)
TX_NEVER = fit(text_sprite([('BRAIN NEVER ', WHITE), ('SWITCHES OFF', GREEN)], font(F_BLACK, 76), stroke=5, shadow=0.7), 990)
BIG_WHAT = fit(text_sprite([('SO WHAT IS IT DOING?', YEL)], font(F_BLACK, 90), stroke=6, shadow=0.8), 990)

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
    for i in range(n):
        j = int(((t * speed * 2.3) + i * 5) % len(NEURONS))
        x, y = X.pt(*NEURONS[j])
        kk = 0.5 + 0.5 * math.sin(t * 6 * speed + i * 2.1)
        spark(img, glow, x, y, 8, YEL, k * kk)


def scene_hook(img, glow, t):
    stars(img, t)
    X = Xf(540, 830, 1.0)
    draw_brain(img, glow, X, 1.0, 0.3 + 0.2 * math.sin(t * 3))
    sparks_on_brain(img, glow, X, t, 1.0, 9)
    draw_moon(img, glow, 870, 560, 70, ramp(t, 0.2, 0.4))
    for j, (zx, zy, zs) in enumerate(((760, 520, 40), (800, 460, 54))):
        blit(img, tx('Z', WHITE, zs), zx, zy - 8 * math.sin(t * 2 + j), opacity=ramp(t, 0.4 + 0.3 * j, 0.3))
    counter_box(img, 220, 560, '1/3', VIOLET, 'OF YOUR LIFE', ramp(t, 0.2, 0.3), pop_k(t, ws('A', 'third'), 0.4), hw=150)
    seq_text(img, t, [(-1.0, ws('A', 'but'), TX_ASLEEP), (ws('A', 'but'), ws('A', 'so'), TX_NEVER), (ws('A', 'so'), 99.0, BIG_WHAT)], 540, 1300)


def scene_title(img, glow, t):
    stars(img, t)
    k = ease_out3((t - PART_S + 0.1) / 0.3)
    blit(img, SPR_HEAD1, 540, 600, opacity=k, scale=2.0 - k)
    k2 = ease_out3((t - PART_S - 0.15) / 0.3)
    blit(img, SPR_HEAD2, 540, 780, opacity=k2, scale=2.0 - k2)
    draw_moon(img, glow, 540, 1060, 130 + 5 * math.sin(t * 2), 1.0)
    for j, (zx, zy, zs) in enumerate(((680, 960, 60), (760, 880, 80), (860, 790, 100))):
        blit(img, tx('Z', WHITE, zs), zx, zy - 8 * math.sin(t * 2 + j), opacity=ramp(t, PART_S + 0.3 * j, 0.3))


HYP = [0.0, 0.25, 0.7, 1.0, 0.7, 0.35, 0.0]   # stage depth over one cycle (0 awake .. 1 deep)


def hyp_pts(x0, x1, y0, y1, ncyc, upto=1.0):
    n = 240
    xs = np.linspace(x0, x1, n)
    ys = []
    for i in range(n):
        u = (i / (n - 1)) * ncyc
        f = u % 1.0
        d = np.interp(f * (len(HYP) - 1), range(len(HYP)), HYP)
        rem = bump(f, 0.88, 0.05) * 0.55 if False else 0
        ys.append(y0 + (y1 - y0) * d)
    m = max(2, int(n * upto))
    return np.stack([xs, ys], 1)[:m]


def scene_cycles(img, glow, t):
    stars(img, t, 0.6)
    t0 = T['B']
    rrect(img, 70, 600, 1010, 1130, 26, C3(DARK))
    rrect_outline(img, 70, 600, 1010, 1130, 26, C3(M_DARK), 4)
    for yy, nm in ((660, 'AWAKE'), (780, 'LIGHT'), (900, 'DEEP')):
        blit(img, sm(nm, M_HI, 24), 150, yy)
        line(img, 200, yy, 990, yy, C3(M_DARK), 2)
    u = ramp(t, t0 + 0.2, TL.duration * 0 + (T['C'] - t0) * 0.9)
    pts = hyp_pts(215, 985, 650, 930, 5, u)
    polyline(img, pts, C3(VIOLET), 9)
    x, y = pts[-1]
    circle(img, x, y, 13, C3(WHITE))
    n_c = min(6, 1 + int(u * 5))
    counter_box(img, 300, 1040, f'{int(90 * min(1, ramp(t, ws("B", "90"), 0.5)))}', VIOLET, 'MINUTES PER CYCLE', ramp(t, t0 + 0.2, 0.3),
                pop_k(t, ws('B', '90'), 0.4), hw=190)
    counter_box(img, 740, 1040, f'{n_c}', ROSE, 'CYCLES SO FAR', ramp(t, t0 + 0.2, 0.3), pop_k(t, ws('B', '4'), 0.4), hw=190)


def scene_light(img, glow, t):
    stars(img, t, 0.5)
    X = Xf(540, 760, 0.7)
    draw_brain(img, glow, X, 1.0, 0.25)
    sparks_on_brain(img, glow, X, t, 1.0, 5, 0.8)
    f = 5.5 - 2.5 * ramp(t, ws('C', 'brain'), 2.5)
    eeg(img, glow, 90, 990, 1080, 70, f, t, WAVE_C)
    blit(img, sm('BRAIN WAVES', M_HI, 28), 540, 980)
    mini_heart(img, glow, 250, 1190, 44, RED_B, 1.0, max(0.0, math.sin(t * (7.5 - 3.5 * ramp(t, ws('C', 'heart'), 2.0)))) )
    chip(img, 560, 1190, tx('HEART SLOWS', WHITE, 36), RED_B, ramp(t, ws('C', 'heart'), 0.25), pop_k(t, ws('C', 'heart')))
    th = ramp(t, ws('C', 'cools'), 1.5)
    chip(img, 800, 560, tx('BODY COOLS', CYAN, 34), CYAN, ramp(t, ws('C', 'cools'), 0.25), pop_k(t, ws('C', 'cools')))


def scene_deep(img, glow, t):
    X = Xf(540, 740, 0.7)
    draw_brain(img, glow, X, 1.0, 0.4)
    for i in range(3):
        rr = 120 + ((t * 70 + i * 90) % 270)
        k = max(0.0, 1 - rr / 390)
        circle(img, 540, 740, rr, C3(VIOLET, 0.7 * k), th=6)
    eeg(img, glow, 90, 990, 1080, 90, 1.6, t, VIOLET, 9)
    blit(img, sm('SLOW WAVES', M_HI, 28), 540, 980)
    kg = ramp(t, ws('D', 'growth'), 0.3)
    chip(img, 540, 1190, tx('GROWTH HORMONE', GREEN, 40), GREEN, kg, pop_k(t, ws('D', 'growth')))
    rr = ramp(t, ws('D', 'repair'), 0.3)
    for i in range(6):
        y = 560 - ((t * 60 + i * 55) % 330) * 0.0
        px = 150 + i * 150
        if rr > 0.05:
            blit(img, tx('+', GREEN, 70), px, 1135 - ((t * 90 + i * 60) % 110), opacity=rr * 0.9)


def scene_clean(img, glow, t):
    X = Xf(540, 780, 1.0)
    draw_brain(img, glow, X, 1.0, 0.15)
    k = ramp(t, ws('E', 'fluid'), 0.4)
    kw = 1 - ramp(t, ws('E', 'washing'), 1.5)
    for i in range(40):
        j = i % len(NEURONS)
        x, y = X.pt(*NEURONS[j])
        if k > 0.01:
            ox = ((t * 140 + i * 37) % 700) - 350
            fx = x + ox * ramp(t, ws('E', 'fluid'), 0.5) * (1 if i % 2 else 1)
            circle(img, x + ((t * 120 + i * 53) % 640) - 320 if False else x, y, 9, C3(FLUID, 0.8 * k))
    flow = (t * 300) % 1000
    for i in range(14):
        yy = 560 + i * 48
        xx = ((flow + i * 211) % 1100) - 60
        circle(img, xx, yy, 10, C3(FLUID, 0.7 * k))
        circle(glow, xx / 2, yy / 2, 8, C3(FLUID, 0.5 * k), s=1.0)
    for i in range(10):
        j = (i * 3) % len(NEURONS)
        x, y = X.pt(*NEURONS[j])
        kk = max(0.0, kw) * ramp(t, T['E'], 0.4)
        circle(img, x + 30 * (1 - kk), y - 120 * (1 - kk), 11, C3(WASTE, kk))
    chip(img, 540, 1130, tx('FLUID WASHES OUT WASTE', FLUID, 38), FLUID, ramp(t, ws('E', 'waste'), 0.25), pop_k(t, ws('E', 'waste')))
    blit(img, sm('WASTE FROM THE DAY', WASTE, 28), 540, 1010, opacity=kw * ramp(t, T['E'], 0.4))


def eyelid(img, cx, cy, t, k=1.0, move=0.0):
    ell_pts = ell(cx, cy, 190, 100)
    fpoly(img, ell_pts, C3(SCL, k))
    ix = cx + 80 * math.sin(t * 9) * move
    circle(img, ix, cy, 62, C3(IRIS, k))
    circle(img, ix, cy, 28, C3((10, 14, 28), k))
    cv2.ellipse(img, P(cx, cy - 6), (int(190 * SC), int(95 * SC)), 0, 0, 180, C3(SKIN, k), -1, cv2.LINE_AA, SH)
    cv2.ellipse(img, P(cx, cy - 6), (int(190 * SC), int(95 * SC)), 0, 0, 180, C3(SKIN_D, k), 6, cv2.LINE_AA, SH)
    for i in range(7):
        a = math.radians(20 + i * 23)
        line(img, cx + 170 * math.cos(a) * 1.0, cy - 6 + 92 * math.sin(a), cx + 190 * math.cos(a), cy - 6 + 115 * math.sin(a), C3((60, 40, 40), k), 5)


def scene_rem(img, glow, t):
    stars(img, t, 0.5)
    X = Xf(540, 690, 0.62)
    draw_brain(img, glow, X, 1.0, 0.5)
    sparks_on_brain(img, glow, X, t, 1.0, 12, 2.0)
    eeg(img, glow, 90, 990, 1010, 55, 7.5, t, YEL, 6, noise=1.0)
    blit(img, sm('ACTIVE LIKE WHEN AWAKE', M_HI, 28), 540, 940)
    m = ramp(t, ws('F', 'eyes'), 0.3)
    eyelid(img, 540, 1160, t, 1.0, m)
    chip(img, 800, 1010 + 0, tx('REM', ROSE, 40), ROSE, ramp(t, ws('F', 'rem'), 0.25), pop_k(t, ws('F', 'rem')))
    kd = ramp(t, ws('F', 'dream'), 0.3)
    if kd > 0.02:
        blit(img, tx('DREAMING', VIOLET, 46), 540, 1300 - 0, opacity=kd)


def scene_still(img, glow, t):
    X = Xf(540, 840, 1.0)
    draw_body(img, glow, X, 1.0)
    kb = ramp(t, ws('G', 'switches'), 0.3)
    for (x, y) in ((375, 770), (705, 770), (480, 1130), (600, 1130)):
        red_x(img, x, y, 28, kb)
    hx, hy = X.pt(0, -300)
    circle(img, hx, hy, 70, C3(BRAIN, 1.0))
    sparks_on_brain(img, glow, Xf(hx, hy, 0.26), t, 1.0, 5, 1.0)
    chip(img, 540, 1250, tx('MUSCLES SWITCHED OFF', RED, 36), RED, ramp(t, ws('G', 'muscles'), 0.25), pop_k(t, ws('G', 'muscles')))
    blit(img, tx('DREAMS ONLY IN YOUR HEAD', WHITE, 36), 540, 520, opacity=ramp(t, ws('G', 'act'), 0.3))


def scene_memory(img, glow, t):
    stars(img, t, 0.5)
    X = Xf(540, 940, 0.85)
    draw_brain(img, glow, X, 1.0, 0.3 + 0.2 * math.sin(t * 3))
    cards = [('MATHS', CYAN), ('FACES', YEL), ('WORDS', GREEN), ('MUSIC', ROSE), ('PATHS', VIOLET)]
    for i, (nm, col) in enumerate(cards):
        t_on = ws('H', 'replays') + 0.55 * i
        u = ramp(t, t_on, 1.3)
        if u <= 0 or u >= 1.0 and False:
            continue
        sx = 130 + i * 205
        x = sx + (540 - sx) * ease_io(u)
        y = 520 + (880 - 520) * ease_io(u)
        k = 1 - ramp(t, t_on + 1.2, 0.2)
        if k > 0.02:
            rrect(img, x - 90, y - 34, x + 90, y + 34, 14, C3(DARK, k))
            rrect_outline(img, x - 90, y - 34, x + 90, y + 34, 14, C3(col, k), 4)
            blit(img, sm(nm, col, 28), x, y, opacity=k)
        if u >= 0.97:
            kk = max(0.0, 1 - (t - t_on - 1.3) / 0.6)
            circle(glow, 270, 470, 60 * kk, C3(col, 0.5 * kk), s=1.0)
    sparks_on_brain(img, glow, X, t, 1.0, 9, 1.5)
    chip(img, 540, 1190, tx('SLEEP HELPS YOU LEARN', GREEN, 38), GREEN, ramp(t, ws('H', 'learn'), 0.25), pop_k(t, ws('H', 'learn')))


def drop(img, glow, cx, cy, r, k=1.0):
    pts = []
    for a in np.linspace(0, 2 * math.pi, 60):
        pts.append((cx + r * math.sin(a) * (1 - 0.0), cy - r * math.cos(a) * 0 + r * 0))
    top = [(cx, cy - r * 1.7)]
    c = np.array([(cx + r * math.cos(a), cy + r * 0.25 + r * math.sin(a)) for a in np.linspace(math.radians(-35), math.radians(215), 50)])
    poly_ = np.concatenate([[top[0]], c[::-1]]) if False else np.concatenate([c, [top[0]]])
    fpoly(img, poly_, C3(RED_B, k))
    circle(glow, cx / 2, (cy + r * 0.25) / 2, r * 0.7, C3(RED_B, 0.45 * k), s=1.0)


def scene_teaser(img, glow, t):
    ke = ease_out3(ramp(t, NEXT_K - 0.1, 0.35))
    if ke > 0.01:
        drop(img, glow, 540, 820, 120 * (0.9 + 0.1 * ke) + 5 * math.sin(t * 3), ke)
        for j in range(3):
            kz = ramp(t, RIVER_K + 0.2 * j - 0.1, 0.3) * ke
            yy = 1030 + 22 * j
            pts = np.array([[150 + 780 * i / 40, yy + 14 * math.sin(i * 0.5 - t * 4 + j)] for i in range(41)])
            polyline(img, pts, C3(BLUE_B if j % 2 else RED_B, kz), 7)
        chip(img, 540, 1120, tx('THE RIVER INSIDE YOU', RED_B, 36), RED_B, ramp(t, RIVER_K - 0.1, 0.25) * ke, pop_k(t, RIVER_K))
    if t >= NEXT_K - 0.1:
        blit(img, SPR_PART9, W / 2, 1180 + 0, opacity=ease_out3((t - NEXT_K + 0.1) / 0.3)) if False else None
    kc = ease_out3(ramp(t, FOLLOW_S - 0.45, 0.35))
    if kc > 0.01:
        blit(img, tx('HOW MANY HOURS DO YOU SLEEP?', WHITE, 40), 512 + 0, 512, opacity=kc)
        for x, key, col in ((298, 'UNDER 7', ROSE), (782, '7 OR MORE', GREEN)):
            rrect(img, x - 228, 560, x + 228, 650, 22, C3(DARK, kc))
            rrect_outline(img, x - 228, 560, x + 228, 650, 22, C3(col, kc), 4)
            blit(img, tx(key, WHITE, 46), x, 607, opacity=kc)
        blit(img, sm('COMMENT BELOW', M_LIGHT, 32), 540, 690, opacity=kc)


LABELS = []

SCENES = [(0.0, scene_hook), (PART_S - 0.15, scene_title), (T['B'] - 0.15, scene_cycles), (T['C'] - 0.15, scene_light),
          (T['D'] - 0.15, scene_deep), (T['E'] - 0.15, scene_clean), (T['F'] - 0.15, scene_rem), (T['G'] - 0.15, scene_still),
          (T['H'] - 0.15, scene_memory), (T['K'] - 0.15, scene_teaser)]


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
