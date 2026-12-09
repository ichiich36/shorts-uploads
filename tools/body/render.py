"""How Your Body Works - Part 5: The Bones.  python3 render.py stills t... | range a b out.mp4"""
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
OUTRO = 0.9                                   # comment cards stay a moment after the last word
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

# --- word times (every visual event is keyed to the spoken word)
SKEL_A, DEAD_A, STONE_A, ALIVE_A = ws('A', 'skeleton'), ws('A', 'dead'), ws('A', 'stone'), ws('A', 'alive')
N10_A, YEARS_A, NEW_A, PART_S = ws('A', '10'), ws('A', 'years'), ws('A', 'new'), ws('A', 'part')
BORN_B, N300_B, GROW_B, FUSE_B, ADULTS_B, N206_B = (ws('B', 'born'), ws('B', '300'), ws('B', 'grow'), ws('B', 'fuse'),
                                                    ws('B', 'adults'), ws('B', '206'))
SOLID_C, HARD_C, SHELL_C, HONEY_C, STRONG_C, LIGHT_C = (ws('C', 'solid'), ws('C', 'hard'), ws('C', 'shell'), ws('C', 'honeycomb'),
                                                        ws('C', 'strong'), ws('C', 'lighter'))
COLL_D, FIB_D, CALC_D, CRYS_D, COLL2_D, BEND_D, CALC2_D, CRUSH_D = (ws('D', 'collagen'), ws('D', 'fibers'), ws('D', 'calcium'),
                                                                    ws('D', 'crystals'), ws('D', 'collagen', 2), ws('D', 'bend'),
                                                                    ws('D', 'calcium', 2), ws('D', 'crushing'))
LIVING_E, CELLS_E, DISS_E, OLD_E, BUILD_E, FRESH_E, DAY_E = (ws('E', 'living'), ws('E', 'cells'), ws('E', 'dissolve'), ws('E', 'old'),
                                                             ws('E', 'build'), ws('E', 'fresh'), ws('E', 'day'))
DEEP_F, MARROW_F, FACT_F, MILL_F, RED_F, SEC_F = (ws('F', 'deep'), ws('F', 'marrow'), ws('F', 'factory'), ws('F', 'millions'),
                                                  ws('F', 'red'), ws('F', 'second'))
BREAK_G, REPAIR_G, CLOT_G, CART_G, NEW_G, HARD_G = (ws('G', 'break'), ws('G', 'repair'), ws('G', 'clot'), ws('G', 'cartilage'),
                                                    ws('G', 'new'), ws('G', 'hard'))
STORE_H, CALC_H, BLOOD_H, NEEDS_H, REL_H = ws('H', 'store'), ws('H', 'calcium'), ws('H', 'blood'), ws('H', 'needs'), ws('H', 'release')
SMALL_I, STIR_I, EAR_I, RICE_I, THIGH_I, QUART_I, HEIGHT_I = (ws('I', 'smallest'), ws('I', 'stirrup'), ws('I', 'ear'), ws('I', 'rice'),
                                                              ws('I', 'thigh'), ws('I', 'quarter'), ws('I', 'height'))
NEXT_K, STOM_K, DIGEST_K, FOLLOW_S = ws('K', 'next'), ws('K', 'stomach'), ws('K', 'digest'), ws('K', 'follow')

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
SPR_TITLE = fit(text_sprite([('PART 5: ', WHITE), ('THE BONES', YEL)], font(F_BLACK, 76)))


def badge(text, col=WHITE):
    return fit(text_sprite([(text, col)], font(F_XBOLD, 40), tracking=3))


BADGES = [(0.0, PART_S, badge('YOUR SKELETON IS ALIVE', YEL)),
          (PART_S, T['B'], badge('MORE THAN A FRAME')),
          (T['B'], T['C'], badge('300 BONES BECOME 206', ROSE)),
          (T['C'], T['D'], badge('NOT SOLID INSIDE', YEL)),
          (T['D'], T['E'], badge('WHAT BONE IS MADE OF', GREEN)),
          (T['E'], T['F'], badge('ALWAYS REBUILDING', ROSE)),
          (T['F'], T['G'], badge('THE BLOOD FACTORY', RED)),
          (T['G'], T['H'], badge('HOW A BREAK HEALS', YEL)),
          (T['H'], T['I'], badge('THE CALCIUM BANK', O2C)),
          (T['I'], T['K'], badge('SMALLEST VS BIGGEST', GREEN)),
          (T['K'], 1e9, badge('NEXT: YOUR STOMACH', ROSE))]
_tx2 = {}


def tx2(parts, size=52):
    key = (tuple(parts), size)
    if key not in _tx2:
        _tx2[key] = fit(text_sprite(list(parts), font(F_BLACK, size), shadow=0.6), 990)
    return _tx2[key]


SPR_HEAD1 = fit(text_sprite([('YOUR', WHITE)], font(F_BLACK, 110), shadow=0.8))
SPR_HEAD2 = fit(text_sprite([('BONES', YEL)], font(F_BLACK, 150), shadow=0.8))
SPR_PART6 = fit(text_sprite([('PART 6: ', WHITE), ('THE STOMACH', YEL)], font(F_BLACK, 74)))
SPR_FOLLOW = fit(text_sprite([('FOLLOW FOR PART 6', (10, 14, 24))], font(F_BLACK, 54), shadow=0))
BIG_ALIVE = fit(text_sprite([('IT\'S ALIVE!', YEL)], font(F_BLACK, 110), stroke=6, shadow=0.8), 990)
TX_DEAD = fit(text_sprite([('DEAD ', WHITE), ('STONE?', M_LIGHT)], font(F_BLACK, 70), stroke=5, shadow=0.7), 990)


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


_r2 = np.random.default_rng(9)
SYN_PH = _r2.uniform(0, 1, len(SYN))
SYN_PER = _r2.uniform(0.9, 1.6, len(SYN))


def brain_sparks(img, glow, X, tau, k=1.0):
    """neurons firing inside the side-view brain (tau = phase time, speeds up smoothly)"""
    for e, (i, j) in enumerate(SYN):
        f = (tau / SYN_PER[e] + SYN_PH[e]) % 1.0
        if f < 0.22:
            q = f / 0.22
            a, b = np.asarray(X.pt(*NEURONS[i])), np.asarray(X.pt(*NEURONS[j]))
            p = a + (b - a) * q
            tail = a + (b - a) * max(0.0, q - 0.3)
            line(img, tail[0], tail[1], p[0], p[1], C3(YEL, k), max(2, 4 * X.s))
            circle(img, p[0], p[1], 6 * max(0.6, X.s), C3(WHITE, k))
            circle(glow, p[0] / 2, p[1] / 2, 9 * max(0.6, X.s), C3(YEL, 0.9 * k), s=1.0)
    for x, y in X(NEURONS):
        circle(img, x, y, 5 * max(0.6, X.s), C3(mixc(BRAIN_D, WHITE, 0.3), k))


def pulse_dot(img, glow, x, y, s, k=1.0, r=17):
    circle(glow, x / 2, y / 2, r * 1.8 * s, C3(YEL, k), s=1.0)
    circle(img, x, y, r * s, C3(YEL, k))
    circle(img, x, y, r * 0.5 * s, C3(WHITE, k))


# ------------------------------------------------------------------ skeleton (front view, local units: head -360 .. feet 660)
def bone(img, p, q, w, col, k=1.0, glow=None, gk=0.0, gcol=YEL):
    (x0, y0), (x1, y1) = p, q
    L = math.hypot(x1 - x0, y1 - y0) or 1.0
    nx, ny = -(y1 - y0) / L, (x1 - x0) / L
    line(img, x0, y0, x1, y1, C3(col, k), max(2, w))
    for (x, y) in ((x0, y0), (x1, y1)):
        for sgn in (-1, 1):
            circle(img, x + nx * w * 0.45 * sgn, y + ny * w * 0.45 * sgn, w * 0.62, C3(col, k))
    if glow is not None and gk > 0.01:
        line(glow, x0, y0, x1, y1, C3(gcol, gk * k), max(2, w * 1.6), s=0.5)


SK_LIMBS = [((-125, -205), (-150, -40), 26, 'arm'), ((125, -205), (150, -40), 26, 'arm'),
            ((-150, -40), (-172, 100), 20, 'arm'), ((150, -40), (172, 100), 20, 'arm'),
            ((-55, 160), (-62, 405), 34, 'femur'), ((55, 160), (62, 405), 34, 'femur'),
            ((-62, 415), (-66, 630), 26, 'leg'), ((62, 415), (66, 630), 26, 'leg'),
            ((0, -215), (-120, -205), 14, 'arm'), ((0, -215), (120, -205), 14, 'arm')]


def draw_skel(img, glow, X, k=1.0, col=BONE, sweep=None, hl_femur=0.0, pulse=0.0):
    s = X.s

    def lit(y):
        if sweep is None:
            return 0.0
        return max(0.0, 1 - abs(y - sweep) / 120)
    for a, b, w, tag in SK_LIMBS:
        p, q = X.pt(*a), X.pt(*b)
        g = lit((a[1] + b[1]) / 2)
        c = mixc(col, WHITE, 0.6 * g)
        if tag == 'femur' and hl_femur > 0.01:
            c = mixc(c, YEL, 0.7 * hl_femur)
        bone(img, p, q, w * s, c, k, glow, max(g, hl_femur if tag == 'femur' else 0.0) + 0.25 * pulse)
    for side in (-1, 1):
        hx, hy = X.pt(side * 180, 112)
        circle(img, hx, hy, 18 * s, C3(col, k))
        fx, fy = X.pt(side * 80, 645)
        rrect(img, min(fx, fx - side * 0) - 30 * s, fy - 12 * s, fx + 30 * s, fy + 12 * s, 8 * s, C3(col, k))
    for j in range(5):                                       # ribs
        y = -180 + j * 26
        g = lit(y)
        c = mixc(col, WHITE, 0.6 * g)
        for side in (-1, 1):
            pts = [X.pt(side * (12 + 100 * math.sin(math.pi * u * 0.55 + 0.25)), y + 40 * u * u) for u in np.linspace(0, 1, 12)]
            polyline(img, pts, C3(c, k), max(2, 11 * s))
    for j in range(14):                                      # spine
        y = -225 + j * 25
        g = lit(y)
        x0, y0 = X.pt(-12, y - 9)
        x1, y1 = X.pt(12, y + 9)
        rrect(img, x0, y0, x1, y1, 4 * s, C3(mixc(col, WHITE, 0.6 * g), k))
    pel = [X.pt(x, y) for x, y in ((-105, 110), (105, 110), (88, 165), (30, 178), (-30, 178), (-88, 165))]
    poly(img, pel, C3(mixc(col, WHITE, 0.6 * lit(140)), k))
    cx, cy = X.pt(0, 140)
    circle(img, cx, cy, 24 * s, C3(DARK, k))
    hx, hy = X.pt(0, -295)                                    # skull
    g = lit(-300)
    sc_ = mixc(col, WHITE, 0.6 * g)
    circle(img, hx, hy, 62 * s, C3(sc_, k))
    rrect(img, hx - 34 * s, hy + 30 * s, hx + 34 * s, hy + 70 * s, 12 * s, C3(sc_, k))
    for sx in (-1, 1):
        circle(img, hx + sx * 24 * s, hy, 15 * s, C3(DARK, k))
    poly(img, [(hx, hy + 14 * s), (hx - 7 * s, hy + 30 * s), (hx + 7 * s, hy + 30 * s)], C3(DARK, k))
    if pulse > 0.01:
        circle(glow, hx, hy + 300 * s, 420 * s, C3(ROSE, 0.35 * pulse * k), s=0.5)


def counter_box(img, x, y, txt, col, unit, k=1.0, pop=0.0, hw=150):
    if k <= 0.01:
        return
    rrect(img, x - hw, y - 62, x + hw, y + 62, 20, C3(DARK, k))
    rrect_outline(img, x - hw, y - 62, x + hw, y + 62, 20, C3(col, k), 4)
    blit(img, fit(num_sprite(txt, col, 72), 2 * hw - 30), x, y - 12, opacity=k, scale=1 + 0.3 * pop)
    blit(img, sm(unit, M_HI, 24), x, y + 38, opacity=k)


# ------------------------------------------------------------------ A: hook - skeleton renews itself, 10-year counter
def scene_hook(img, glow, t):
    X = Xf(540 + 6 * math.sin(t * 1.7), 905, 0.68)
    sw = 660 - 1020 * (((t + 0.6) / 3.2) % 1.0)
    pulse = pop_k(t, ALIVE_A, 1.2)
    grey = 1 - ramp(t, ALIVE_A - 0.2, 0.4)
    draw_skel(img, glow, X, 1.0, mixc(BONE, (130, 130, 136), 0.6 * grey * ramp(t, DEAD_A - 0.1, 0.3)), sweep=sw, pulse=pulse)
    yrs = 10 * ease_io(min(1.0, (t + 0.5) / (YEARS_A + 0.5)))
    counter_box(img, 860, 640, f'{yrs:.0f}', YEL, 'YEARS', 1.0, pop_k(t, N10_A, 0.45), hw=110)
    kn = ramp(t, NEW_A - 0.1, 0.3)
    if kn > 0.01:
        chip(img, 860, 760, tx('NEW!', GREEN, 40), GREEN, kn, pop_k(t, NEW_A))
    kd = ramp(t, DEAD_A - 0.1, 0.25) * (1 - ramp(t, ALIVE_A - 0.15, 0.2))
    if kd > 0.01:
        blit(img, TX_DEAD, 540, 1300, opacity=kd)
    ka = ramp(t, ALIVE_A - 0.1, 0.25)
    if ka > 0.01:
        blit(img, BIG_ALIVE, 540, 1300, opacity=ka, scale=1.4 - 0.4 * ease_out3(ramp(t, ALIVE_A - 0.1, 0.3)))


def scene_title(img, glow, t):
    k = ease_out3((t - PART_S + 0.1) / 0.3)
    blit(img, SPR_HEAD1, 540, 620, opacity=k, scale=2.0 - k)
    k2 = ease_out3((t - PART_S - 0.15) / 0.3)
    blit(img, SPR_HEAD2, 540, 790, opacity=k2, scale=2.0 - k2)
    a = 0.4 * math.sin((t - PART_S) * 1.5)
    L = 260
    p = (540 - L * math.cos(a), 1080 - L * math.sin(a))
    q = (540 + L * math.cos(a), 1080 + L * math.sin(a))
    bone(img, p, q, 70, BONE, 1.0, glow, 0.5, ROSE)


# ------------------------------------------------------------------ B: 300 bones at birth -> 206 adult
def scene_count(img, glow, t):
    g = ease_io(ramp(t, GROW_B - 0.1, ADULTS_B - GROW_B + 0.3))
    X = Xf(540, 760 + 220 * g, 0.38 + 0.3 * g)
    fz = pop_k(t, FUSE_B, 1.0)
    draw_skel(img, glow, Xf(540, 1150 - 80 * g, 0.36 + 0.34 * g), 1.0, BONE, pulse=0.5 * fz)
    n = 300 - 94 * ease_io(ramp(t, FUSE_B, N206_B - FUSE_B + 0.1))
    col = mixc(ROSE, YEL, ramp(t, N206_B - 0.1, 0.3))
    counter_box(img, 540, 560, f'{int(round(n))}', col, 'BONES', ramp(t, N300_B - 0.15, 0.25),
                pop_k(t, N300_B, 0.45) + pop_k(t, N206_B, 0.5), hw=170)
    chip(img, 170, 700, tx('BABY', ROSE, 38), ROSE, ramp(t, BORN_B - 0.1, 0.25) * (1 - ramp(t, ADULTS_B - 0.2, 0.25)))
    chip(img, 170, 700, tx('ADULT', YEL, 38), YEL, ramp(t, ADULTS_B - 0.1, 0.25), pop_k(t, ADULTS_B))
    kf = ramp(t, FUSE_B - 0.1, 0.25)
    if kf > 0.01:
        chip(img, 910, 700, tx('FUSE', GREEN, 38), GREEN, kf, pop_k(t, FUSE_B))
        for sgn in (-1, 1):
            x = 540 + sgn * (130 - 40 * ease_io(ramp(t, FUSE_B, 0.8)))
            arrow(img, x + sgn * 70, 1250, x, 1250, C3(GREEN, kf), 9, 24)


# ------------------------------------------------------------------ C: hard shell + honeycomb inside
def honeycomb(img, cx, cy, R, k=1.0, t=0.0, col=BONE):
    for i in range(-6, 7):
        for j in range(-6, 7):
            x = cx + (i + 0.5 * (j % 2)) * 46
            y = cy + j * 40
            d = math.hypot(x - cx, y - cy)
            if d > R - 22:
                continue
            pts = [(x + 21 * math.cos(a), y + 21 * math.sin(a)) for a in np.arange(6) * math.pi / 3 + math.pi / 6]
            polyline(img, pts, C3(col, k), 6, closed=True)


def long_bone(img, glow, x0, y0, x1, y1, w, k=1.0, cut=0.0, shell_hl=0.0, marrow=0.0, t=0.0):
    """horizontal long bone; cut > 0 opens a window in the middle that shows the inside"""
    bone(img, (x0, y0), (x1, y1), w, BONE, k)
    if cut > 0.01:
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        hw, hh = 210 * cut, w * 0.36
        rrect(img, cx - hw, cy - hh, cx + hw, cy + hh, 10, C3((60, 44, 40), k))
        for i in range(int(hw * 2 / 34)):
            xx = cx - hw + 17 + i * 34
            for j in (-1, 0, 1):
                circle(img, xx + 8 * (j % 2), cy + j * hh * 0.55, 10, C3(BONE_D, k), th=4)
        if marrow > 0.01:
            rrect(img, cx - hw + 10, cy - hh * 0.5, cx + hw - 10, cy + hh * 0.5, 10, C3(MARROW, k * marrow))
            circle(glow, cx, cy, hw * 0.8, C3(RED, 0.35 * marrow * k), s=0.5)
        rrect_outline(img, cx - hw, cy - hh, cx + hw, cy + hh, 10, C3(mixc(BONE_D, YEL, shell_hl), k), 6)


def scene_inside(img, glow, t):
    cut = ease_out3(ramp(t, SOLID_C - 0.1, 0.5))
    sh = pop_k(t, SHELL_C, 1.0) + pop_k(t, HARD_C, 0.8)
    long_bone(img, glow, 170, 640, 910, 640, 150, 1.0, cut, min(1.0, sh))
    if t >= SOLID_C:
        red_x(img, 540, 640, 46, ramp(t, SOLID_C, 0.2) * (1 - ramp(t, HARD_C - 0.2, 0.2)))
    kz = ease_out3(ramp(t, HONEY_C - 0.25, 0.35))
    if kz > 0.01:
        line(img, 470, 700, 400, 800, C3(M_LIGHT, kz), 3)
        line(img, 610, 700, 680, 800, C3(M_LIGHT, kz), 3)
        circle(img, 540, 1040, 250 * kz, C3((60, 44, 40), kz))
        honeycomb(img, 540, 1040, 250 * kz, kz)
        circle(img, 540, 1040, 250 * kz, C3(mixc(BONE_D, YEL, min(1.0, sh)), kz), th=22)
        chip(img, 540, 1040, tx('HONEYCOMB', YEL, 40), YEL, kz, pop_k(t, HONEY_C))
    kh = ramp(t, SHELL_C - 0.1, 0.25)
    chip(img, 820, 520, tx('HARD SHELL', WHITE, 34), BONE_D, kh, pop_k(t, SHELL_C))
    ks = ramp(t, STRONG_C - 0.1, 0.25)
    chip(img, 210, 1330, tx('STRONG', GREEN, 38), GREEN, ks, pop_k(t, STRONG_C))
    kl = ramp(t, LIGHT_C - 0.1, 0.25)
    chip(img, 870, 1330, tx('LIGHT', O2C, 38), O2C, kl, pop_k(t, LIGHT_C))


# ------------------------------------------------------------------ D: collagen fibers + calcium crystals; bend a little, never crush
def scene_material(img, glow, t):
    bend = 34 * math.sin(math.pi * ramp(t, BEND_D - 0.1, 1.2)) * ramp(t, BEND_D - 0.1, 0.1)
    press = ease_io(ramp(t, CRUSH_D - 0.5, 0.4))
    kc = ramp(t, CALC_D - 0.1, 0.4)
    for j in range(7):
        y0 = 760 + j * 52
        pts = [(x, y0 + 10 * math.sin(x * 0.03 + j + t * 1.5) + bend * math.sin(math.pi * (x - 150) / 780))
               for x in range(150, 935, 15)]
        polyline(img, pts, C3(mixc(ROSE, WHITE, 0.25 + 0.4 * pop_k(t, COLL2_D, 1.0))), 12)
    for i in range(46):
        x = 170 + (i * 97) % 740
        yj = (i * 53) % 7
        y = 786 + yj * 52 + bend * math.sin(math.pi * (x - 150) / 780)
        ki = kc * ramp(t, CALC_D - 0.1 + 0.02 * i, 0.2)
        if ki > 0.01:
            poly(img, [(x - 14, y - 7), (x + 14, y - 7), (x + 10, y + 7), (x - 18, y + 7)], C3(WHITE, ki))
            if pop_k(t, CRYS_D, 0.8) > 0.01:
                circle(glow, x, y, 18, C3(WHITE, 0.5 * pop_k(t, CRYS_D, 0.8) * ki), s=0.5)
    chip(img, 280, 640, tx('COLLAGEN', ROSE, 36), ROSE, ramp(t, COLL_D - 0.1, 0.25), pop_k(t, COLL_D) + pop_k(t, BEND_D))
    chip(img, 800, 640, tx('CALCIUM', WHITE, 36), M_LIGHT, kc, pop_k(t, CALC_D) + pop_k(t, CALC2_D))
    if press > 0.01:
        yb = 560 + 120 * press
        rrect(img, 380, yb - 60, 700, yb + 40, 12, C3(M_MID, press))
        blit(img, tx('PRESS', WHITE, 40), 540, yb - 10, opacity=press)
        for x in (440, 540, 640):
            arrow(img, x, yb + 50, x, yb + 110, C3(RED, press), 9, 22)
        kk = ramp(t, CRUSH_D + 0.2, 0.25)
        if kk > 0.01:
            chip(img, 540, 1240, tx('NO CRUSH', GREEN, 40), GREEN, kk, pop_k(t, CRUSH_D + 0.2))
    if t >= BEND_D - 0.1 and t < CALC2_D:
        chip(img, 540, 1240, tx('BENDS A LITTLE', ROSE, 38), ROSE, ramp(t, BEND_D - 0.1, 0.25), pop_k(t, BEND_D))


# ------------------------------------------------------------------ E: living cells dissolve old bone, build fresh bone
NP = 3


def dig_fill(i, t):
    return (ease_io(ramp(t, DISS_E - 0.2 + i * 0.5, 0.9)), ease_io(ramp(t, BUILD_E - 0.1 + i * 0.5, 1.1)))


def pit_depth(i, t):
    d, f = dig_fill(i, t)
    return d * (1 - f)


def scene_cells(img, glow, t):
    y0 = 980
    rrect(img, 120, y0, 960, 1300, 18, C3(BONE_O))
    bgc = tuple(int(v) for v in BG[y0 + 40, 540])
    for i in range(NP):
        cx = 260 + i * 280
        d, f = dig_fill(i, t)
        if d < 0.01:
            continue
        xs = np.linspace(-110, 110, 23)
        bot = [y0 + 110 * d * (1 - (x / 110) ** 2) for x in xs]
        poly(img, [(cx + x, y0 - 2) for x in xs] + [(cx + x, b) for x, b in zip(xs[::-1], bot[::-1])], C3(bgc))
        if f > 0.01:
            top = [b - (b - y0) * f for b in bot]
            poly(img, [(cx + x, tp) for x, tp in zip(xs, top)] + [(cx + x, b) for x, b in zip(xs[::-1], bot[::-1])],
                 C3(mixc(BONE, WHITE, 0.3)))
    for i in range(NP):
        cx = 260 + i * 280
        kd = ramp(t, LIVING_E - 0.1 + 0.15 * i, 0.3) * (1 - ramp(t, BUILD_E - 0.3 + i * 0.5, 0.4))
        if kd > 0.01:                                          # bone-dissolving cell (big, violet)
            yy = y0 - 50 + 40 * pit_depth(i, t)
            circle(img, cx + 8 * math.sin(t * 3 + i), yy, 62, C3(VIOLET, kd))
            for q in range(3):
                circle(img, cx - 22 + 22 * q, yy - 8, 10, C3(NEU_D, kd))
            circle(glow, cx, yy, 80, C3(VIOLET, 0.4 * kd), s=0.5)
        kb = ramp(t, BUILD_E - 0.3 + i * 0.5, 0.3)
        if kb > 0.01:                                          # bone-building cells (small, orange)
            for q in range(4):
                xx = cx - 60 + 40 * q
                yy = y0 - 34 + 6 * math.sin(t * 4 + q + i)
                circle(img, xx, yy, 20, C3(ORANGE, kb))
                circle(img, xx, yy, 8, C3(mixc(ORANGE, DARK, 0.5), kb))
            circle(glow, cx, y0 - 30, 90, C3(ORANGE, 0.35 * kb), s=0.5)
    chip(img, 280, 620, tx('DISSOLVE OLD', VIOLET, 36), VIOLET, ramp(t, DISS_E - 0.1, 0.25), pop_k(t, DISS_E) + pop_k(t, OLD_E))
    chip(img, 800, 620, tx('BUILD FRESH', ORANGE, 36), ORANGE, ramp(t, BUILD_E - 0.1, 0.25), pop_k(t, BUILD_E) + pop_k(t, FRESH_E))
    chip(img, 540, 760, tx('LIVING CELLS', ROSE, 40), ROSE, ramp(t, LIVING_E - 0.1, 0.25) * (1 - ramp(t, DAY_E - 0.3, 0.2)), pop_k(t, CELLS_E))
    chip(img, 540, 760, tx('EVERY DAY', YEL, 44), YEL, ramp(t, DAY_E - 0.1, 0.25), pop_k(t, DAY_E))


# ------------------------------------------------------------------ F: marrow = red blood cell factory
def rbc(img, x, y, r, k=1.0):
    circle(img, x, y, r, C3(RED_B, k))
    circle(img, x, y, r * 0.45, C3(RED_V, k))


def scene_marrow(img, glow, t):
    cut = ease_out3(ramp(t, DEEP_F - 0.2, 0.5))
    mk = ramp(t, MARROW_F - 0.1, 0.3)
    long_bone(img, glow, 140, 760, 940, 760, 190, 1.0, cut, 0.0, mk, t)
    rate = 0.3 + 3.0 * ramp(t, MILL_F - 0.2, 1.0)
    if mk > 0.01:
        P_ = Path([(540, 760), (560, 690), (640, 600), (940, 560), (1100, 560)])
        n = int(6 + 10 * rate)
        for j in range(n):
            u = ((t * 0.35 * rate + j / n) % 1.0)
            x, y = P_.at(u)[0]
            rbc(img, x, y + 8 * math.sin(j * 1.7), 15, mk * min(1.0, u * 8, (1 - u) * 6))
        kf = ramp(t, FACT_F - 0.1, 0.25)
        if kf > 0.01:
            chip(img, 300, 560, tx('FACTORY', RED, 40), RED, kf, pop_k(t, FACT_F))
    km = ramp(t, MILL_F - 0.15, 0.25)
    if km > 0.01:
        v = 2_400_000 * ease_io(ramp(t, MILL_F, SEC_F - MILL_F + 0.2))
        counter_box(img, 540, 1060, f'{int(v):,}', RED, 'NEW RED BLOOD CELLS', km, pop_k(t, SEC_F, 0.5), hw=300)
        chip(img, 540, 1200, tx('EVERY SECOND', YEL, 40), YEL, ramp(t, SEC_F - 0.1, 0.25), pop_k(t, SEC_F))


# ------------------------------------------------------------------ G: break -> clot -> soft cartilage bridge -> new hard bone
def scene_heal(img, glow, t):
    gap = 40 * ease_out3(ramp(t, BREAK_G - 0.05, 0.25)) * (1 - ease_io(ramp(t, HARD_G, 1.2)))
    y = 820
    bone(img, (150, y), (520 - gap / 2, y + 6), 120, BONE)
    bone(img, (560 + gap / 2, y - 6), (930, y), 120, BONE)
    poly(img, [(520 - gap / 2, y - 55), (500 - gap / 2, y), (525 - gap / 2, y + 55), (560, y + 70), (560, y - 70)], C3(BONE))
    zig = [(540 + gap / 2 * (1 if i % 2 else -1) + (14 if i % 2 else -14), y - 70 + i * 20) for i in range(8)]
    if gap > 1:
        polyline(img, zig, C3(DARK), max(3, gap * 0.6))
    if t >= BREAK_G - 0.05:
        for q in range(5):
            age = t - BREAK_G
            if 0 <= age < 0.5:
                a = q * 1.25
                circle(img, 540 + math.cos(a) * 300 * age, y + math.sin(a) * 300 * age, 8 * (1 - age * 2), C3(WHITE))
    kc = ramp(t, CLOT_G - 0.1, 0.4) * (1 - ramp(t, CART_G + 0.3, 0.5))
    if kc > 0.01:
        circle(img, 540, y, 85, C3(RED_V, kc))
        circle(glow, 540, y, 110, C3(RED, 0.5 * kc), s=0.5)
    ka = ramp(t, CART_G - 0.1, 0.4) * (1 - ramp(t, HARD_G + 0.2, 0.8))
    if ka > 0.01:
        rrect(img, 440, y - 90, 640, y + 90, 60, C3(CART, ka))
        circle(glow, 540, y, 120, C3(CART, 0.4 * ka), s=0.5)
    kh = ramp(t, NEW_G - 0.1, 0.6)
    if kh > 0.01:
        rrect(img, 450, y - 75, 630, y + 75, 50, C3(mixc(BONE, WHITE, 0.3), kh))
        circle(glow, 540, y, 130, C3(WHITE, 0.4 * pop_k(t, HARD_G, 1.0)), s=0.5)
    steps = [(CLOT_G, '1  CLOT', RED), (CART_G, '2  SOFT BRIDGE', CART), (NEW_G, '3  NEW BONE', WHITE)]
    for i, (t0, txt, col) in enumerate(steps):
        chip(img, 540, 1010 + i * 100, tx(txt, col, 38), col, ramp(t, t0 - 0.1, 0.25), pop_k(t, t0))
    chip(img, 540, 620, tx('BREAK!', RED, 44), RED, ramp(t, BREAK_G - 0.1, 0.2) * (1 - ramp(t, CLOT_G - 0.2, 0.2)), pop_k(t, BREAK_G))


# ------------------------------------------------------------------ H: bones are a calcium bank
def ca_dot(img, glow, x, y, k=1.0):
    circle(img, x, y, 16, C3(WHITE, k))
    circle(img, x, y, 16, C3(O2C, k), th=3)


def scene_bank(img, glow, t):
    long_bone(img, glow, 140, 740, 940, 740, 170, 1.0)
    rrect(img, 100, 1050, 980, 1150, 50, C3(mixc(RED_V, DARK, 0.3)))
    rrect_outline(img, 100, 1050, 980, 1150, 50, C3(mixc(RED, WHITE, 0.4 * pop_k(t, NEEDS_H, 1.0))), 4)
    for j in range(14):                                       # blood flowing in the vessel
        x = 100 + ((t * 160 + j * 66) % 880)
        rbc(img, x, 1100 + 14 * math.sin(j * 2.1), 13)
    kc = ramp(t, CALC_H - 0.1, 0.3)
    rel = ramp(t, REL_H - 0.2, 1.4)
    for i in range(10):
        x0, y0 = 220 + i * 70, 740 + 30 * math.sin(i * 1.3)
        u = ease_io(min(1.0, max(0.0, rel * 1.6 - i * 0.06)))
        if i % 2 == 0:
            u = 0.0
        x, y = x0, y0 + (1100 - y0) * u
        if u >= 0.999:
            x = x0 + ((t - REL_H - 1.0) * 160) % 400
        ca_dot(img, glow, x, y, kc)
        if u > 0.01:
            circle(glow, x, y, 26, C3(O2C, 0.5 * kc), s=0.5)
    chip(img, 540, 560, tx('CALCIUM BANK', O2C, 40), O2C, ramp(t, STORE_H - 0.1, 0.25), pop_k(t, STORE_H) + pop_k(t, CALC_H))
    chip(img, 540, 1240, tx('BLOOD NEEDS CALCIUM', RED, 36), RED, ramp(t, NEEDS_H - 0.1, 0.25), pop_k(t, NEEDS_H))
    if rel > 0.01:
        arrow(img, 940, 860, 940, 1030, C3(O2C, ramp(t, REL_H - 0.2, 0.3)), 10, 26)


# ------------------------------------------------------------------ I: stirrup (rice grain) vs thigh bone (1/4 of your height)
def draw_stapes(img, cx, cy, s, k=1.0):
    poly(img, [(cx - 50 * s, cy + 40 * s), (cx + 50 * s, cy + 40 * s), (cx + 44 * s, cy + 56 * s), (cx - 44 * s, cy + 56 * s)], C3(BONE, k))
    polyline(img, [(cx - 40 * s, cy + 42 * s), (cx - 18 * s, cy - 30 * s), (cx, cy - 50 * s)], C3(BONE, k), max(2, 11 * s))
    polyline(img, [(cx + 40 * s, cy + 42 * s), (cx + 18 * s, cy - 30 * s), (cx, cy - 50 * s)], C3(BONE, k), max(2, 11 * s))
    circle(img, cx, cy - 56 * s, 14 * s, C3(BONE, k))


def scene_size(img, glow, t):
    X = Xf(760, 900, 0.62)
    hf = ramp(t, THIGH_I - 0.1, 0.3)
    draw_skel(img, glow, X, 1.0, BONE, hl_femur=hf)
    kq = ramp(t, QUART_I - 0.1, 0.3)
    if kq > 0.01:
        xb = 760 + 140
        y_top, y_bot = X.pt(0, -360)[1], X.pt(0, 660)[1]
        f0, f1 = X.pt(0, 160)[1], X.pt(0, 405)[1]
        line(img, xb, y_top, xb, y_bot, C3(M_LIGHT, kq), 4)
        line(img, xb + 30, f0, xb + 30, f1, C3(YEL, kq), 8)
        for yy in (f0, f1):
            line(img, xb + 16, yy, xb + 44, yy, C3(YEL, kq), 6)
        chip(img, xb + 0, f0 - 70, tx('1/4', YEL, 46), YEL, kq, pop_k(t, QUART_I))
    ks = ramp(t, SMALL_I - 0.2, 0.3)
    if ks > 0.01:
        circle(img, 270, 860, 190, C3(DARK, ks))
        circle(img, 270, 860, 190, C3(mixc(M_LIGHT, YEL, pop_k(t, STIR_I, 1.0)), ks), th=6)
        draw_stapes(img, 270, 820, 1.7, ks * ramp(t, STIR_I - 0.15, 0.25))
        kr = ramp(t, RICE_I - 0.15, 0.25)
        if kr > 0.01:
            pts = [(330 + 70 * math.cos(a), 960 + 28 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 30)]
            poly(img, [(x - 60, y) for x, y in pts], C3((245, 240, 225), kr))
            blit(img, sm('RICE', M_HI, 24), 270, 1010, opacity=kr)
        chip(img, 270, 630, tx('STIRRUP', YEL, 36), YEL, ramp(t, STIR_I - 0.1, 0.25), pop_k(t, STIR_I))
        line(img, X.pt(0, -300)[0] - 40, X.pt(0, -300)[1], 455, 860, C3(M_LIGHT, ks * ramp(t, EAR_I - 0.1, 0.3)), 3)
    chip(img, 760, 1360, tx('THIGH BONE', YEL, 36), YEL, hf, pop_k(t, THIGH_I))


# ------------------------------------------------------------------ K: teaser stomach + comment cards
def scene_teaser(img, glow, t):
    ks = ease_out3(ramp(t, STOM_K - 0.2, 0.35))
    if ks > 0.01:
        cx, cy = 540, 990
        arcp = [(cx + 160 * math.cos(math.radians(a)), cy - 130 + 170 * math.sin(math.radians(a))) for a in np.linspace(190, -5, 40)]
        w = [70 + 70 * math.sin(math.pi * i / 39) for i in range(40)]
        line(img, arcp[0][0], arcp[0][1], arcp[0][0] - 20, arcp[0][1] - 100, C3(MUSCLE_D, ks), 46)
        line(img, arcp[0][0], arcp[0][1], arcp[0][0] - 20, arcp[0][1] - 100, C3(MUSCLE, ks), 36)
        for col, extra in ((MUSCLE_D, 10), (MUSCLE, 0)):
            for i in range(39):
                line(img, arcp[i][0], arcp[i][1], arcp[i + 1][0], arcp[i + 1][1], C3(col, ks), w[i] + extra)
        for j in range(10):
            age = (t * 0.7 + j * 0.1) % 1.0
            circle(img, cx - 80 + 18 * j, cy + 60 - 90 * age, 6 + 6 * age, C3(GREEN, ks * (1 - age)))
        circle(glow, cx, cy, 200, C3(GREEN, 0.25 * ks * (0.5 + pop_k(t, DIGEST_K, 1.0))), s=0.5)
    if t >= NEXT_K - 0.1:
        blit(img, SPR_PART6, W / 2, 1180, opacity=ease_out3((t - NEXT_K + 0.1) / 0.3))
    kc = ease_out3(ramp(t, FOLLOW_S - 0.45, 0.35))
    if kc > 0.01:
        blit(img, tx('EVER BROKEN A BONE?', WHITE, 46), 540, 512, opacity=kc)
        for x, key, col in ((298, 'YES', ROSE), (782, 'NEVER', GREEN)):
            rrect(img, x - 228, 560, x + 228, 650, 22, C3(DARK, kc))
            rrect_outline(img, x - 228, 560, x + 228, 650, 22, C3(col, kc), 4)
            blit(img, tx(key, WHITE, 46), x, 607, opacity=kc)
        blit(img, sm('COMMENT BELOW', M_LIGHT, 32), 540, 690, opacity=kc)


LABELS = []
SCENES = [(0.0, scene_hook), (PART_S - 0.15, scene_title), (T['B'] - 0.15, scene_count), (T['C'] - 0.15, scene_inside),
          (T['D'] - 0.15, scene_material), (T['E'] - 0.15, scene_cells), (T['F'] - 0.15, scene_marrow),
          (T['G'] - 0.15, scene_heal), (T['H'] - 0.15, scene_bank), (T['I'] - 0.15, scene_size), (T['K'] - 0.15, scene_teaser)]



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
