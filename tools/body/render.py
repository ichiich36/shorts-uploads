"""How Your Body Works - Part 7: The Eyes.  python3 render.py stills t... | range a b out.mp4"""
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



UPS_A, UPR_A, WHO_A, FLIP_A, PART_S = ws('A', 'upside'), ws('A', 'upright'), ws('A', 'who'), ws('A', 'flips'), ws('A', 'part')
CORNEA_B, PUPIL_B, SHRINK_B, BRIGHT_B, WIDEN_B, DARK_B = (ws('B', 'cornea'), ws('B', 'pupil'), ws('B', 'shrinks'), ws('B', 'bright'),
                                                          ws('B', 'widens'), ws('B', 'dark'))
LENS_C, BENDS_C, SQZ_C, CLOSE_C, FLAT_C, FAR_C = (ws('C', 'lens'), ws('C', 'bends'), ws('C', 'squeeze'), ws('C', 'close'),
                                                  ws('C', 'flatten'), ws('C', 'far'))
FOC_D, RET_D, UPS_D, DOWN_D = ws('D', 'focuses'), ws('D', 'retina'), ws('D', 'upside'), ws('D', 'down')
N120_E, ROD_E, DIM_E, N6_E, CONES_E, COLOR_E = ws('E', '120'), ws('E', 'rod'), ws('E', 'dim'), ws('E', '6'), ws('E', 'cones'), ws('E', 'color')
CELL_F, TURNS_F, SIG_F, N1_F, FIB_F, OPTIC_F = ws('F', 'cell'), ws('F', 'turns'), ws('F', 'signal'), ws('F', '1'), ws('F', 'fibers'), ws('F', 'optic')
WHERE_G, LEAVES_G, NOCELL_G, BLIND_G, SPOT_G, BRAIN_G, FILLS_G = (ws('G', 'where'), ws('G', 'leaves'), ws('G', 'cells'), ws('G', 'blind'),
                                                                  ws('G', 'spot'), ws('G', 'brain'), ws('G', 'fills'))
FLIP_H, LEARN_H, NORMAL_H, READS_H, UPR_H = ws('H', 'flip'), ws('H', 'learned'), ws('H', 'normal'), ws('H', 'reads'), ws('H', 'upright')
NEXT_K, SLEEP_K, BRAIN_K, OUT_K, FOLLOW_S = ws('K', 'next'), ws('K', 'sleep'), ws('K', 'brain'), ws('K', 'out'), ws('K', 'follow')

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
SPR_TITLE = fit(text_sprite([('PART 6: ', WHITE), ('THE STOMACH', YEL)], font(F_BLACK, 76)))


SPR_SERIES = text_sprite([('HOW YOUR BODY WORKS', ROSE)], font(F_XBOLD, 34), tracking=7, shadow=0.4)
SPR_TITLE = fit(text_sprite([('PART 7: ', WHITE), ('THE EYES', YEL)], font(F_BLACK, 76)))


def badge(text, col=WHITE):
    return fit(text_sprite([(text, col)], font(F_XBOLD, 40), tracking=3))


BADGES = [(0.0, PART_S, badge('WHO FLIPS THE PICTURE?', YEL)),
          (PART_S, T['B'], badge('YOUR LIVING CAMERA', CYAN)),
          (T['B'], T['C'], badge('THE PUPIL ADJUSTS', YEL)),
          (T['C'], T['D'], badge('THE LENS FOCUSES', CYAN)),
          (T['D'], T['E'], badge('THE IMAGE LANDS UPSIDE DOWN', ROSE)),
          (T['E'], T['F'], badge('RODS AND CONES', YEL)),
          (T['F'], T['G'], badge('LIGHT BECOMES SIGNALS', CYAN)),
          (T['G'], T['H'], badge('YOUR BLIND SPOT', ROSE)),
          (T['H'], T['K'], badge('THE BRAIN FLIPS IT BACK', YEL)),
          (T['K'], 1e9, badge('NEXT: SLEEP', ROSE))]

SPR_HEAD1 = fit(text_sprite([('YOUR', WHITE)], font(F_BLACK, 110), shadow=0.8))
SPR_HEAD2 = fit(text_sprite([('EYES', YEL)], font(F_BLACK, 150), shadow=0.8))
SPR_PART8 = fit(text_sprite([('PART 8: ', WHITE), ('SLEEP', YEL)], font(F_BLACK, 74)))
SPR_FOLLOW = fit(text_sprite([('FOLLOW FOR PART 8', (10, 14, 24))], font(F_BLACK, 54), shadow=0))
TX_UPS = fit(text_sprite([('THEY SEE IT ', WHITE), ('UPSIDE DOWN', ROSE)], font(F_BLACK, 76), stroke=5, shadow=0.7), 990)
TX_UPR = fit(text_sprite([('YOU SEE IT ', WHITE), ('UPRIGHT', GREEN)], font(F_BLACK, 76), stroke=5, shadow=0.7), 990)
BIG_WHO = fit(text_sprite([('WHO FLIPS IT?', YEL)], font(F_BLACK, 120), stroke=6, shadow=0.8), 990)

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



# ================================================================== EYE SCENES
EYE_BG = (22, 36, 66)
SCL = (236, 240, 246)
IRIS = (70, 150, 226)
LENSC = (176, 214, 244)
NERVE = (240, 200, 120)
RET = ROSE
TREE_H = 80


def EP(cx, cy, s):
    return lambda x, y: (cx + x * s, cy + y * s)


def eye_geom(cx, cy, s, pupil=0.5, fat=0.5, squeeze=0.0, k=1.0, glow=None, ret_glow=0.0):
    """side view eye, cornea to the left. local coords centred on the eyeball (R=215). returns point helper"""
    p = EP(cx, cy, s)
    R = 215
    circle(img_g[0], cx, cy, (R + 7) * s, C3((150, 160, 178), k)) if False else None
    return p


def draw_eye_full(img, glow, cx, cy, s, pupil=0.5, fat=0.5, squeeze=0.0, k=1.0, ret_glow=0.0, spot=False):
    p = EP(cx, cy, s)
    R = 215
    # optic nerve behind
    tube(img, [p(R - 20, 50), p(R + 50, 66), p(R + 130, 62)], 36 * s, NERVE, k)
    circle(img, cx, cy, (R + 7) * s, C3((150, 160, 178), k))
    circle(img, cx, cy, R * s, C3(SCL, k))
    circle(img, cx + 8 * s, cy, (R - 16) * s, C3(EYE_BG, k))
    # retina (back wall)
    fline(img, np.array([p(R - 16 + 8 - 0 + (-(R - 16)) + (R - 16) * math.cos(a), (R - 16) * math.sin(a))
                         for a in np.linspace(-1.05, 1.05, 30)]), C3(RET, k), 12 * s)
    if ret_glow > 0:
        fline(glow, np.array([p(R - 8 + (R - 16) * (math.cos(a) - 1), (R - 16) * math.sin(a)) for a in np.linspace(-1.05, 1.05, 30)]) / 2,
              C3(RET, 0.7 * ret_glow * k), 8)
    # cornea bulge
    cv2.ellipse(img, P(*p(-R + 6, 0)), (int(44 * s * SC), int(100 * s * SC)), 0, 90, 270, C3((190, 226, 250), k), max(2, int(8 * s)),
                cv2.LINE_AA, SH)
    # iris with pupil gap
    half = 14 + 62 * pupil
    xi = -R + 78
    for sg in (-1, 1):
        line(img, *p(xi, sg * half), *p(xi, sg * 118), C3(IRIS, k), 26 * s)
        circle(img, *p(xi, sg * half), 13 * s, C3(IRIS, k))
    # lens
    fx = 14 + 26 * fat
    cv2.ellipse(img, P(*p(-R + 128, 0)), (int(fx * s * SC), int((64 - 6 * fat) * s * SC)), 0, 0, 360, C3(LENSC, k), -1, cv2.LINE_AA, SH)
    cv2.ellipse(img, P(*p(-R + 128, 0)), (int(fx * s * SC), int((64 - 6 * fat) * s * SC)), 0, 0, 360, C3(WHITE, k), max(2, int(4 * s)),
                cv2.LINE_AA, SH)
    # ciliary muscles
    for sg in (-1, 1):
        w = 20 + 16 * squeeze
        circle(img, *p(-R + 128, sg * (92 - 10 * squeeze)), w * s, C3(MUSCLE, k))
        circle(img, *p(-R + 128, sg * (92 - 10 * squeeze)), w * s, C3(MUSCLE_D, k), th=3)
    if spot:
        circle(img, *p(R - 20, 52), 22 * s, C3(EYE_BG, k))
    return p


def src_tree(img, x, y, s=1.0, k=1.0):
    draw_tree_icon(img, x, y, s, 0.0, k)


def rays_to_retina(img, glow, p, sx, sy, k=1.0, fx=1.0, inv=True, col=YEL, R=215, lensx=None, kk=1.0):
    """two bundles from a source top/bottom, through the lens, to the (inverted) point on the retina"""
    lx = p(-R + 128, 0)[0]
    for sg in (-1, 1):
        srcy = sy + sg * 70
        ty = p(0, -sg * 66)[1] if inv else p(0, sg * 66)[1]
        tx_ = p(R - 22, 0)[0]
        for off in (-34, 34):
            ly = p(0, off)[1]
            ex = lx + (tx_ - lx) * fx
            ey = ly + (ty - ly) * fx
            line(img, sx, srcy, lx, ly, C3(col, 0.75 * k), 4)
            line(img, lx, ly, ex, ey, C3(col, 0.75 * k), 4)
    return


def picture_on_retina(img, p, s, k=1.0, ang=math.pi, size=0.4):
    x, y = p(215 - 56, 0)
    draw_tree_icon(img, x, y, size * s * 1.15, ang, k)


# ------------------------------------------------------------------ A hook
def scene_hook(img, glow, t):
    cx, cy, s = 650, 870, 1.0
    p = draw_eye_full(img, glow, cx, cy, s, 0.5 + 0.1 * math.sin(t * 2), 0.5, 0.0, 1.0, 0.5)
    src_tree(img, 130, cy, 1.0)
    rays_to_retina(img, glow, p, 200, cy, 1.0, 1.0)
    picture_on_retina(img, p, s, ramp(t, 0.3, 0.4), math.pi)
    ang = 180 * ease_io(ramp(t, 0.3, 1.5))
    counter_box(img, 200, 600, f'{int(ang)}', ROSE, 'DEGREES FLIPPED', 1.0, pop_k(t, UPS_A, 0.4), hw=150)
    seq_text(img, t, [(-1.0, UPR_A, TX_UPS), (UPR_A, WHO_A, TX_UPR), (WHO_A, 99.0, BIG_WHO)], 540, 1300)


def scene_title(img, glow, t):
    k = ease_out3((t - PART_S + 0.1) / 0.3)
    blit(img, SPR_HEAD1, 540, 600, opacity=k, scale=2.0 - k)
    k2 = ease_out3((t - PART_S - 0.15) / 0.3)
    blit(img, SPR_HEAD2, 540, 760, opacity=k2, scale=2.0 - k2)
    sc = 0.78 + 0.02 * math.sin(t * 3)
    blink = max(0.0, 1 - abs(((t * 0.4) % 1.0) - 0.5) * 30)
    draw_eye_full(img, glow, 520, 1090, sc, 0.45 + 0.2 * math.sin(t * 2), 0.5, 0.0, 1.0, 0.0)


# ------------------------------------------------------------------ B cornea + pupil
def scene_pupil(img, glow, t):
    cx, cy, s = 600, 900, 1.15
    pu = 0.55 - 0.45 * eramp(t, SHRINK_B - 0.1, 0.5) + 0.8 * eramp(t, WIDEN_B - 0.1, 0.6)
    pu = min(1.0, max(0.05, pu))
    bright = ramp(t, BRIGHT_B - 0.5, 0.3) * (1 - ramp(t, WIDEN_B - 0.4, 0.4))
    p = draw_eye_full(img, glow, cx, cy, s, pu, 0.4, 0.0, 1.0, 0.3 + bright)
    n = int(2 + 6 * (0.3 + bright))
    for j in range(n):
        y = cy + (j - (n - 1) / 2) * 38
        line(img, 150, y, p(-215 - 8, 0)[0] + 6, y, C3(YEL, 0.8), 4)
    circle(img, 100, cy, 40 + 14 * bright, C3(YEL, 1.0))
    circle(glow, 50, cy / 2, 50 + 30 * bright, C3(YEL, 0.6 * (0.4 + bright)), s=1.0)
    if t >= DARK_B - 0.1:
        blend_draw(img, 0.0, lambda i: None)
    chip(img, 330, 600, tx('CORNEA', LENSC, 40), LENSC, ramp(t, CORNEA_B - 0.1, 0.25), pop_k(t, CORNEA_B))
    chip(img, 830, 1250, tx('PUPIL', IRIS, 40), IRIS, ramp(t, PUPIL_B - 0.1, 0.25), pop_k(t, PUPIL_B))
    chip(img, 330, 1250, tx('BRIGHT: SMALL', YEL, 38), YEL, ramp(t, SHRINK_B - 0.1, 0.25) * (1 - ramp(t, WIDEN_B - 0.5, 0.2)),
         pop_k(t, SHRINK_B))
    chip(img, 330, 1250, tx('DARK: WIDE', BLUE_T, 38), BLUE_T, ramp(t, WIDEN_B - 0.1, 0.25), pop_k(t, WIDEN_B))


# ------------------------------------------------------------------ C lens
def scene_lens(img, glow, t):
    cx, cy, s = 620, 900, 1.15
    near = ramp(t, CLOSE_C - 0.4, 0.4) * (1 - ramp(t, FAR_C - 0.9, 0.5))
    far = ramp(t, FAR_C - 0.9, 0.5)
    fat = 0.5
    if t >= LENS_C:
        fat = 0.5 + 0.5 * ease_io(near) - 0.45 * ease_io(far)
    sq = max(0.0, (fat - 0.5) * 2)
    sq = max(sq, 0.4 * ramp(t, SQZ_C - 0.1, 0.3) * (1 if far < 0.5 else 0.0))
    p = draw_eye_full(img, glow, cx, cy, s, 0.5, fat, sq, 1.0, 0.0)
    if far < 0.5:
        src_tree(img, 130, cy, 1.0 + 0.4 * near)
        rays_to_retina(img, glow, p, 230, cy, 1.0, 1.0)
    else:
        src_tree(img, 130, cy, 0.5)
        rays_to_retina(img, glow, p, 200, cy, 1.0, 1.0)
    chip(img, 330, 640, tx('LENS', LENSC, 40), LENSC, ramp(t, LENS_C - 0.1, 0.25), pop_k(t, LENS_C))
    chip(img, 800, 640, tx('MUSCLES', MUSCLE, 40), MUSCLE, ramp(t, SQZ_C - 0.4, 0.25), pop_k(t, SQZ_C - 0.3))
    chip(img, 330, 1250, tx('CLOSE: ROUND', GREEN, 38), GREEN, ramp(t, CLOSE_C - 0.4, 0.25) * (1 - far), pop_k(t, CLOSE_C))
    chip(img, 330, 1250, tx('FAR: FLAT', BLUE_T, 38), BLUE_T, far, pop_k(t, FLAT_C))


# ------------------------------------------------------------------ D picture lands upside down
def scene_retina(img, glow, t):
    cx, cy, s = 600, 880, 1.15
    p = draw_eye_full(img, glow, cx, cy, s, 0.5, 0.5, 0.0, 1.0, ramp(t, FOC_D, 0.4))
    src_tree(img, 130, cy, 1.0)
    rays_to_retina(img, glow, p, 200, cy, 1.0, ease_io(ramp(t, FOC_D - 0.2, 0.7)))
    kr = ramp(t, RET_D, 0.4)
    ang = math.pi * ease_io(ramp(t, UPS_D - 0.8, 0.9)) if False else math.pi
    picture_on_retina(img, p, s, kr, ang, 0.55)
    chip(img, 830, 590, tx('RETINA', ROSE, 40), ROSE, ramp(t, RET_D - 0.1, 0.25), pop_k(t, RET_D))
    chip(img, 540, 1290, tx('UPSIDE DOWN!', YEL, 46), YEL, ramp(t, UPS_D - 0.1, 0.25), pop_k(t, UPS_D))


# ------------------------------------------------------------------ E rods and cones
RODS = [(x, 0.3 + 0.7 * ((x * 7) % 5) / 5) for x in range(90, 1000, 36)]


def scene_cells(img, glow, t):
    # retina close-up: light from the left? cells row, rods = thin bars, cones = coloured triangles
    y0 = 960
    rrect(img, 60, y0 - 190, 1020, y0 + 190, 28, C3((30, 44, 74)))
    fline(img, np.array([(60, y0 + 160), (1020, y0 + 160)]), C3(ROSE), 20)
    kr = ramp(t, ROD_E - 0.1, 0.3) if False else 1.0
    cols = [(248, 100, 100), (110, 220, 130), (110, 150, 255)]
    n = 0
    for i, x in enumerate(range(100, 1000, 52)):
        cone = i % 3 == 1
        pulse = 0.5 + 0.5 * math.sin(t * 3 + i * 0.8)
        if cone:
            col = cols[(i // 3) % 3]
            ka = ramp(t, N6_E - 0.2, 0.3)
            c = mixc((110, 120, 140), col, ka)
            poly(img, [(x, y0 - 70), (x - 20, y0 + 150), (x + 20, y0 + 150)], C3(c))
            circle(glow, x / 2, (y0 + 20) / 2, 30, C3(col, 0.45 * ka * pulse), s=1.0)
        else:
            ka = ramp(t, N120_E - 0.1, 0.3)
            c = mixc((110, 120, 140), (220, 230, 250), ka)
            rrect(img, x - 10, y0 - 120, x + 10, y0 + 150, 8, C3(c))
            circle(glow, x / 2, (y0 + 20) / 2, 20, C3((190, 210, 255), 0.3 * ka * pulse), s=1.0)
    kd = ramp(t, DIM_E - 0.2, 0.3)
    n1 = int(120 * ease_io(ramp(t, N120_E - 0.1, 0.9)))
    n2 = int(6 * ease_io(ramp(t, N6_E - 0.1, 0.5)))
    counter_box(img, 300, 620, f'{n1} M', (190, 210, 255), 'RODS: DIM LIGHT', ramp(t, N120_E - 0.3, 0.25), pop_k(t, N120_E), hw=190)
    counter_box(img, 780, 620, f'{n2} M', (248, 120, 120), 'CONES: COLOR', ramp(t, N6_E - 0.3, 0.25), pop_k(t, N6_E), hw=190)
    chip(img, 540, 1290, tx('RETINA = 126 MILLION SENSORS', YEL, 38), YEL, ramp(t, COLOR_E - 0.3, 0.3), pop_k(t, COLOR_E))


# ------------------------------------------------------------------ F signal to the brain
BR_X = Xf(800, 1010, 0.62)
EYE_F = (260, 1010, 0.5)
NERVE_PATH = Path([(EYE_F[0] + 215 * EYE_F[2] - 20 * EYE_F[2], EYE_F[1] + 50 * EYE_F[2]),
                   (EYE_F[0] + 345 * EYE_F[2], EYE_F[1] + 62 * EYE_F[2]), (560, 1020), (700, 1030), (790, 1000)])


def scene_signal(img, glow, t):
    ks = ramp(t, SIG_F - 0.1, 0.3)
    p = draw_eye_full(img, glow, EYE_F[0], EYE_F[1], EYE_F[2], 0.5, 0.5, 0.0, 1.0, ramp(t, CELL_F, 0.3))
    tube(img, NERVE_PATH.p, 30, NERVE)
    draw_brain(img, glow, BR_X, 1.0, 0.6 * ks, 0.5 * ks)
    dots_along(img, glow, NERVE_PATH, t, 260, 12, YEL, ks)
    for j in range(6):
        a = (t * 3 + j) % 2
        if t > CELL_F:
            spark(img, glow, p(165, -40 + 25 * j)[0], p(165, -40 + 25 * j)[1], 5, YEL, 0.8)
    n = int(1000000 * ease_io(ramp(t, N1_F - 0.1, 1.2)))
    counter_box(img, 540, 640, f'{n:,}', YEL, 'NERVE FIBERS', ramp(t, N1_F - 0.3, 0.3), pop_k(t, N1_F) + pop_k(t, FIB_F), hw=230)
    chip(img, 560, 1250, tx('OPTIC NERVE', NERVE, 40), NERVE, ramp(t, OPTIC_F - 0.1, 0.25), pop_k(t, OPTIC_F))
    chip(img, 260, 780, tx('LIGHT → SIGNAL', YEL, 34), YEL, ramp(t, TURNS_F - 0.1, 0.25), pop_k(t, TURNS_F))


# ------------------------------------------------------------------ G blind spot
def scene_blind(img, glow, t):
    y0 = 960
    rrect(img, 60, y0 - 150, 1020, y0 + 150, 28, C3((30, 44, 74)))
    gx = 540
    for i, x in enumerate(range(100, 1000, 52)):
        if abs(x - gx) < 70:
            continue
        pulse = 0.5 + 0.5 * math.sin(t * 3 + i * 0.8)
        rrect(img, x - 10, y0 - 100, x + 10, y0 + 100, 8, C3((200, 212, 236)))
        circle(glow, x / 2, y0 / 2, 18, C3((190, 210, 255), 0.25 * pulse), s=1.0)
    ke = ramp(t, LEAVES_G - 0.3, 0.4)
    if ke > 0.02:
        tube(img, [(gx, y0 + 40), (gx, y0 + 230), (gx + 80, y0 + 300)], 50, NERVE, ke)
    kf = ramp(t, FILLS_G - 0.1, 0.5)
    circle(img, gx, y0 - 20, 66, C3((20, 30, 52)))
    circle(img, gx, y0 - 20, 66, C3(RED, ramp(t, BLIND_G - 0.2, 0.3) * (1 - kf)), th=6)
    if kf > 0:
        for x in (gx - 36, gx, gx + 36):
            rrect(img, x - 8, y0 - 80, x + 8, y0 + 60, 8, C3(GREEN, 0.8 * kf))
        circle(glow, gx / 2, y0 / 2, 50, C3(GREEN, 0.5 * kf), s=1.0)
    chip(img, 300, 640, tx('NO CELLS HERE', RED, 40), RED, ramp(t, NOCELL_G - 0.6, 0.3), pop_k(t, NOCELL_G - 0.5))
    chip(img, 760, 640, tx('BLIND SPOT', YEL, 44), YEL, ramp(t, BLIND_G - 0.1, 0.25) * (1 - kf), pop_k(t, SPOT_G))
    chip(img, 540, 1290, tx('BRAIN FILLS THE GAP', GREEN, 40), GREEN, kf, pop_k(t, FILLS_G))
    if kf > 0.02:
        draw_brain(img, glow, Xf(900, 1180, 0.28), kf)


# ------------------------------------------------------------------ H brain flips it back
def scene_flip(img, glow, t):
    kb = 1.0
    BX = Xf(780, 940, 0.72)
    draw_brain(img, glow, BX, 1.0, 0.5 + 0.3 * math.sin(t * 4), 0.0)
    fl = ease_io(ramp(t, FLIP_H - 0.1, 0.9))
    ang = math.pi * (1 - fl)
    kin = 1.0
    draw_tree_icon(img, 220, 940, 1.2, math.pi, 1.0 - ramp(t, READS_H + 0.2, 0.3) * 0.0)
    arrow(img, 340, 940, 480, 940, C3(YEL), 10, 30)
    ou = ramp(t, UPR_H - 0.6, 0.4)
    if ou > 0.02:
        draw_tree_icon(img, 780, 940, 0.7, 0.0, ou)
    chip(img, 220, 720, tx('FROM EYE', ROSE, 36), ROSE, 1.0)
    chip(img, 540, 1290, tx('LEARNED: DOWN = NORMAL', YEL, 38), YEL, ramp(t, LEARN_H - 0.1, 0.25) * (1 - ou), pop_k(t, NORMAL_H))
    chip(img, 540, 1290, tx('YOU SEE IT UPRIGHT', GREEN, 42), GREEN, ou, pop_k(t, UPR_H))


# ------------------------------------------------------------------ K teaser: sleep + comment cards
def scene_teaser(img, glow, t):
    ke = ease_out3(ramp(t, NEXT_K - 0.1, 0.35))
    if ke > 0.01:
        draw_moon(img, glow, 540, 800, 150 * (0.9 + 0.1 * ke), ke)
        for j, (zx, zy, zs) in enumerate(((680, 700, 60), (760, 620, 80), (860, 530, 100))):
            kz = ramp(t, SLEEP_K + 0.2 * j - 0.1, 0.3) * ke
            blit(img, tx('Z', WHITE, zs), zx, zy - 8 * math.sin(t * 2 + j), opacity=kz)
        chip(img, 540, 1010, tx('YOUR BRAIN AT NIGHT', VIOLET, 40), VIOLET, ramp(t, BRAIN_K - 0.1, 0.25) * ke, pop_k(t, BRAIN_K))
    if t >= NEXT_K - 0.1:
        blit(img, SPR_PART8, W / 2, 1180, opacity=ease_out3((t - NEXT_K + 0.1) / 0.3))
    kc = ease_out3(ramp(t, FOLLOW_S - 0.45, 0.35))
    if kc > 0.01:
        blit(img, tx('WHICH EYE IS YOUR STRONGER ONE?', WHITE, 40), 540, 512, opacity=kc)
        for x, key, col in ((298, 'LEFT', ROSE), (782, 'RIGHT', GREEN)):
            rrect(img, x - 228, 560, x + 228, 650, 22, C3(DARK, kc))
            rrect_outline(img, x - 228, 560, x + 228, 650, 22, C3(col, kc), 4)
            blit(img, tx(key, WHITE, 46), x, 607, opacity=kc)
        blit(img, sm('COMMENT BELOW', M_LIGHT, 32), 540, 690, opacity=kc)


LABELS = [('CORNEA', LENSC, 250, 640, lambda t: (400, 830), 0, 0),
          ]
LABELS = []

SCENES = [(0.0, scene_hook), (PART_S - 0.15, scene_title), (T['B'] - 0.15, scene_pupil), (T['C'] - 0.15, scene_lens),
          (T['D'] - 0.15, scene_retina), (T['E'] - 0.15, scene_cells), (T['F'] - 0.15, scene_signal), (T['G'] - 0.15, scene_blind),
          (T['H'] - 0.15, scene_flip), (T['K'] - 0.15, scene_teaser)]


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
