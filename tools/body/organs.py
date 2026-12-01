"""Flat organ diagrams for 'How Your Body Works': heart (closed + cut-away), lungs, body, fist, jug, ECG."""
import math

import cv2
import numpy as np

from common import *

MUSCLE = (232, 121, 138)
MUSCLE_D = (150, 58, 82)
MUSCLE_HI = (247, 166, 178)
BLUE_B = (72, 130, 238)
BLUE_V = (58, 106, 214)
RED_B = (226, 50, 68)
RED_V = (204, 38, 58)
VALVE = (248, 250, 252)
LUNG = (246, 170, 186)
LUNG_D = (186, 96, 122)
SKIN = (236, 186, 152)
SKIN_D = (192, 136, 106)
ROSE = (251, 113, 133)
O2C = (125, 211, 252)
CO2C = (168, 176, 190)
BODYC = (52, 68, 96)
BODY_E = (112, 128, 156)


# ------------------------------------------------------------------ geometry helpers
def chaikin(pts, it=3):
    P = np.asarray(pts, np.float64)
    for _ in range(it):
        Q = np.roll(P, -1, axis=0)
        R = np.empty((2 * len(P), 2))
        R[0::2] = 0.75 * P + 0.25 * Q
        R[1::2] = 0.25 * P + 0.75 * Q
        P = R
    return P


def ell(cx, cy, rx, ry, n=72):
    a = np.linspace(0, 2 * math.pi, n, endpoint=False)
    return np.stack([cx + rx * np.cos(a), cy + ry * np.sin(a)], 1)


def fpoly(img, arr, col):
    cv2.fillPoly(img, [np.round(np.asarray(arr) * SC).astype(np.int32)], col, cv2.LINE_AA, SH)


def fline(img, arr, col, th, closed=False):
    cv2.polylines(img, [np.round(np.asarray(arr) * SC).astype(np.int32)], closed, col, max(1, int(round(th))), cv2.LINE_AA, SH)


def squeeze(arr, c, k):
    return np.asarray(c) + (np.asarray(arr, np.float64) - np.asarray(c)) * k


class Xf:
    """local diagram coords -> frame coords"""

    def __init__(self, cx, cy, s):
        self.cx, self.cy, self.s = cx, cy, s

    def __call__(self, arr):
        a = np.asarray(arr, np.float64)
        return np.stack([self.cx + a[..., 0] * self.s, self.cy + a[..., 1] * self.s], -1)

    def pt(self, x, y):
        return self.cx + x * self.s, self.cy + y * self.s


class Path:
    def __init__(self, pts):
        self.p = np.asarray(pts, np.float64)
        d = np.linalg.norm(np.diff(self.p, axis=0), axis=1)
        self.cum = np.concatenate([[0.0], np.cumsum(d)])
        self.L = self.cum[-1]

    def at(self, u):
        u = np.atleast_1d(np.asarray(u, np.float64))
        s = np.clip(u, 0, 1) * self.L
        i = np.clip(np.searchsorted(self.cum, s, side='right') - 1, 0, len(self.p) - 2)
        seg = self.cum[i + 1] - self.cum[i]
        f = np.where(seg > 0, (s - self.cum[i]) / np.maximum(seg, 1e-9), 0)
        return self.p[i] + (self.p[i + 1] - self.p[i]) * f[:, None]


def arc(cx, cy, r, a0, a1, n=24):
    a = np.linspace(a0, a1, n)
    return np.stack([cx + r * np.cos(a), cy + r * np.sin(a)], 1)


def tube(img, pts, w, col, k=1.0):
    """vessel as a thick rounded polyline (frame coords) with a darker rim"""
    pts = np.asarray(pts, np.float64)
    dark = tuple(c * 0.6 for c in col)
    fline(img, pts, C3(dark, k), w + 6)
    for p in (pts[0], pts[-1]):
        circle(img, p[0], p[1], (w + 6) / 2, C3(dark, k))
    fline(img, pts, C3(col, k), w)
    for p in (pts[0], pts[-1]):
        circle(img, p[0], p[1], w / 2, C3(col, k))
    fline(img, pts, C3(mixc(col, (255, 255, 255), 0.28), k), max(2, w * 0.16))


# ------------------------------------------------------------------ heart (front view; viewer's left = YOUR right side)
RA_C, RA_R, RA_IN = np.array([-150.0, -85.0]), (98, 92), (74, 68)
LA_C, LA_R, LA_IN = np.array([160.0, -92.0]), (90, 82), (66, 58)
ATRIA_C = np.array([5.0, -90.0])
VENT_C = np.array([10.0, 130.0])
VENT_OUT = chaikin([(-240, -10), (-120, -16), (0, -16), (120, -18), (250, -22), (264, 62), (230, 168), (152, 252),
                    (78, 306), (16, 290), (-84, 238), (-180, 162), (-242, 72)], 3)
RV_IN = chaikin([(-218, 22), (-120, 18), (-50, 16), (-46, -10), (2, -10), (4, 40), (8, 110), (20, 190), (30, 252),
                 (-40, 240), (-140, 178), (-214, 96)], 3)
LV_IN = chaikin([(26, -10), (84, -10), (90, 20), (206, 24), (220, 86), (194, 162), (134, 226), (80, 264), (58, 184),
                 (46, 104), (40, 42), (28, 26)], 3)
CH_R = np.array([(-190, -24), (-110, -24), (-108, 30), (-192, 30)], np.float64)
CH_L = np.array([(120, -42), (200, -42), (202, 32), (118, 32)], np.float64)
SVC = [(-182, -440), (-178, -300), (-170, -150)]
IVC = [(-205, -30), (-258, 80), (-272, 330)]
AO_FRONT = np.concatenate([np.array([(55, -8), (55, -290)], np.float64), arc(155, -290, 100, math.pi, 2 * math.pi, 28)])
AO_DESC = [(255, -292), (255, -40)]
AO_BR = [((155 + 100 * math.cos(a), -290 + 100 * math.sin(a)), (155 + 112 * math.cos(a), -290 + 100 * math.sin(a) - 78))
         for a in (math.radians(232), math.radians(266), math.radians(300))]
PT = [(-21, -8), (-21, -205)]
PA_L = [(-21, -205), (-110, -230), (-345, -240)]
PA_R = [(-21, -205), (110, -234), (345, -232)]
PV_R = [[(345, -160), (250, -128)], [(345, -72), (246, -84)]]
CORON = [[(30, -10), (36, 80), (52, 180), (70, 290)], [(36, 80), (120, 120), (190, 200)], [(-200, 0), (-200, 90), (-150, 170)],
         [(150, -14), (232, 40)]]
VALVES = {'tri': ((-190, -2), (-110, -2), 1), 'mit': ((120, -4), (200, -4), 1),
          'pul': ((-45, -8), (3, -8), -1), 'aor': ((26, -8), (84, -8), -1)}
SA_NODE = (-168, -146)
AV_NODE = (-40, -6)
BUNDLE = [[(-40, -6), (14, 20), (24, 120), (40, 240), (70, 286)], [(40, 240), (140, 230), (214, 120)],
          [(40, 240), (-60, 236), (-170, 150), (-214, 60)]]

# blood paths (local coords)
P_SVC = Path([(-182, -440), (-178, -300), (-170, -170), (-158, -100), (-150, -30), (-150, 30), (-140, 110), (-100, 170),
              (-40, 176), (-14, 100), (-21, 0), (-21, -205)])
P_IVC = Path([(-272, 330), (-258, 80), (-205, -30), (-165, -40), (-150, 30), (-140, 110), (-100, 170), (-40, 176), (-14, 100),
              (-21, 0), (-21, -205)])
P_TO_LL = Path([(-21, -205), (-110, -230), (-380, -240)])
P_TO_RL = Path([(-21, -205), (110, -234), (380, -232)])
P_PV = Path([(380, -160), (250, -128), (190, -110), (160, -50), (160, 30), (168, 110), (130, 186), (86, 170), (64, 80),
             (55, 0), (55, -290)] + [tuple(p) for p in arc(155, -290, 100, math.pi, 2 * math.pi, 16)[1:]] + [(255, -250)])
P_BR = [Path([(55, -290)] + [tuple(p) for p in arc(155, -290, 100, math.pi, a, 8)[1:]] + [b]) for a, (_, b) in
        zip((math.radians(232), math.radians(266), math.radians(300)), AO_BR)]


def heart_state(**kw):
    st = dict(cut=1.0, sa=0.0, sv=0.0, kr=1.0, kl=1.0, valves=dict(tri=1, mit=1, pul=0, aor=0), vglow={}, wall=0.0,
              outline_glow=0.0, k=1.0)
    st.update(kw)
    return st


def draw_heart(img, glow, X, st):
    """X: Xf transform. st: heart_state(). Returns dict with squeezed local geometry for particles/labels."""
    s = X.s
    ka = 1 - 0.09 * st['sa']
    kv = 1 - 0.07 * st['sv']
    kr, kl = st['kr'], st['kl']
    ra = X(squeeze(ell(*RA_C, *RA_R), ATRIA_C, ka))
    la = X(squeeze(ell(*LA_C, *LA_R), ATRIA_C, ka))
    vent = X(squeeze(VENT_OUT, VENT_C, kv))
    # vessels behind
    tube(img, X(IVC), 56 * s, BLUE_V, max(0.5, kr))
    tube(img, X(AO_DESC), 60 * s, RED_V, max(0.5, kl))
    for pv in PV_R:
        tube(img, X(pv), 30 * s, RED_V, max(0.5, kl))
    tube(img, X(squeeze(SVC, ATRIA_C, ka)), 56 * s, BLUE_V, max(0.5, kr))
    # muscle
    for shp in (vent, ra, la):
        fpoly(img, shp, C3(MUSCLE))
    for shp in (vent, ra, la):
        fline(img, shp, C3(MUSCLE_D), 4 * s + 1, closed=True)
    if st['outline_glow'] > 0:
        for shp in (vent, ra, la):
            fline(glow, shp / 2, C3(ROSE, st['outline_glow']), 8, closed=True)
    cut = st['cut']
    x0, y0 = np.floor(np.min(np.concatenate([vent, ra, la]), 0)) - 6
    x1, y1 = np.ceil(np.max(np.concatenate([vent, ra, la]), 0)) + 6
    x0, y0, x1, y1 = int(max(0, x0)), int(max(0, y0)), int(min(W, x1)), int(min(H, y1))
    before = img[y0:y1, x0:x1].copy() if cut < 0.999 else None
    if cut > 0.001:
        cb = mixc(DARK_, BLUE_B, kr)
        cr = mixc(DARK_, RED_B, kl)
        fpoly(img, X(squeeze(CH_R, ATRIA_C, (ka + kv) / 2)), C3(cb))
        fpoly(img, X(squeeze(CH_L, ATRIA_C, (ka + kv) / 2)), C3(cr))
        fpoly(img, X(squeeze(ell(*RA_C, *RA_IN), ATRIA_C, ka)), C3(cb))
        fpoly(img, X(squeeze(ell(*LA_C, *LA_IN), ATRIA_C, ka)), C3(cr))
        fpoly(img, X(squeeze(RV_IN, VENT_C, kv)), C3(cb))
        fpoly(img, X(squeeze(LV_IN, VENT_C, kv)), C3(cr))
        if st['wall'] > 0:
            lv = X(squeeze(LV_IN, VENT_C, kv))
            fline(glow, lv / 2, C3(YEL, 0.55 * st['wall']), 6, closed=True)
            fline(glow, vent / 2, C3(YEL, 0.35 * st['wall']), 6, closed=True)
    # closed surface (fades out = cut-away)
    if cut < 0.999:
        fpoly(img, vent, C3(MUSCLE))
        fpoly(img, ra, C3(MUSCLE))
        fpoly(img, la, C3(MUSCLE))
        fpoly(img, X(squeeze(ell(-150, -60, 60, 44), ATRIA_C, ka)), C3(MUSCLE_HI))
        fpoly(img, X(squeeze(ell(-60, 120, 70, 110), VENT_C, kv)), C3(mixc(MUSCLE, MUSCLE_HI, 0.45)))
        for c in CORON:
            fline(img, X(squeeze(c, VENT_C, kv)), C3(RED_V), 9 * s)
        for shp in (vent, ra, la):
            fline(img, shp, C3(MUSCLE_D), 4 * s + 1, closed=True)
        if cut > 0.001:
            after = img[y0:y1, x0:x1].astype(np.float32)
            img[y0:y1, x0:x1] = (before.astype(np.float32) * cut + after * (1 - cut)).astype(np.uint8)
    # vessels in front
    tube(img, X(PT), 52 * s, BLUE_V, max(0.5, kr))
    tube(img, X(PA_L), 42 * s, BLUE_V, max(0.5, kr))
    tube(img, X(PA_R), 42 * s, BLUE_V, max(0.5, kr))
    for a, b in AO_BR:
        tube(img, X([a, b]), 22 * s, RED_V, max(0.5, kl))
    tube(img, X(AO_FRONT), 60 * s, RED_V, max(0.5, kl))
    # valves
    if cut > 0.3:
        kk = min(1.0, (cut - 0.3) / 0.4)
        for name, (h0, h1, dirn) in VALVES.items():
            op = st['valves'].get(name, 0.0)
            c = (ka + kv) / 2
            ctr = ATRIA_C if dirn > 0 else VENT_C
            A, B = squeeze([h0, h1], ctr, c)
            L = (B[0] - A[0]) * 0.52
            ang = op * math.radians(80)
            ta = (A[0] + L * math.cos(ang), A[1] + dirn * L * math.sin(ang) + 6 * (1 - op))
            tb = (B[0] - L * math.cos(ang), B[1] + dirn * L * math.sin(ang) + 6 * (1 - op))
            g = st['vglow'].get(name, 0.0)
            colv = mixc(VALVE, YEL, min(1, g))
            for hp_, tp_ in ((A, ta), (B, tb)):
                p0, p1 = X.pt(*hp_), X.pt(*tp_)
                line(img, p0[0], p0[1], p1[0], p1[1], C3(colv, kk), 9 * s + 1)
                circle(img, p0[0], p0[1], 6 * s + 1, C3(colv, kk))
                if g > 0:
                    circle(glow, (p0[0] + p1[0]) / 4, (p0[1] + p1[1]) / 4, 20 * s, C3(YEL, 0.8 * g * kk), s=1.0)
    return dict(ka=ka, kv=kv)


DARK_ = (14, 22, 40)


def heart_local(x, y, part, ka, kv):
    c = ATRIA_C if part == 'a' else VENT_C
    k = ka if part == 'a' else kv
    return c[0] + (x - c[0]) * k, c[1] + (y - c[1]) * k


def blood(img, glow, X, path, t, speed, n, col, k=1.0, u_lo=0.0, u_hi=1.0, r=9, phase=0.0, fade_end=False):
    """particles flowing along a local path; speed in local px/s"""
    if k <= 0.01:
        return
    u = ((np.arange(n) / n) + (t * speed / path.L) + phase) % 1.0
    u = u[(u >= u_lo) & (u <= u_hi)]
    if len(u) == 0:
        return
    pts = X(path.at(u))
    for (x, y), uu in zip(pts, u):
        kk = k                                   # fade = shrink (never darken towards black)
        if fade_end:
            kk *= min(1.0, (u_hi - uu) / 0.12)
        kk = min(1.0, kk)
        if kk <= 0.05:
            continue
        rr = r * X.s * kk
        circle(img, x, y, rr + 1.5, C3(mixc(col, (10, 14, 24), 0.35)))
        circle(img, x, y, rr, C3(col))
        circle(img, x - 2 * X.s, y - 2 * X.s, rr * 0.4, C3(mixc(col, (255, 255, 255), 0.55)))


# ------------------------------------------------------------------ lungs
LUNG_R = chaikin([(8, -175), (42, -190), (84, -150), (114, -60), (124, 40), (116, 140), (94, 194), (40, 178), (-4, 188),
                  (-12, 120), (4, 40), (-10, 0), (4, -40), (-6, -110)], 3)
BRONCHI = [[(-10, 0), (45, -35), (80, -105)], [(45, -35), (98, -40)], [(-10, 0), (55, 45), (86, 125)], [(55, 45), (102, 62)],
           [(28, -16), (38, -135)], [(30, 20), (30, 150)]]


def lung_pts(cx, cy, s, side, f=1.0):
    p = LUNG_R.copy()
    p[:, 0] *= side
    return np.stack([cx + p[:, 0] * s * f, cy + p[:, 1] * s * f], 1)


def draw_lung(img, glow, cx, cy, s, side, breath=0.0, k=1.0, tint=0.0):
    f = 1 + 0.08 * breath
    arr = lung_pts(cx, cy, s, side, f)
    col = mixc(LUNG, RED_B, 0.25 * tint)
    fpoly(img, arr, C3(col, k))
    fline(img, arr, C3(LUNG_D, k), 4, closed=True)
    for br in BRONCHI:
        b = np.asarray(br, np.float64)
        b[:, 0] *= side
        fline(img, np.stack([cx + b[:, 0] * s * f, cy + b[:, 1] * s * f], 1), C3(LUNG_D, k), max(2, 7 * s))


def draw_trachea(img, cx, cy, s, k=1.0):
    pts = [(0, -260), (0, -120)]
    tube(img, [(cx, cy - 260 * s), (cx, cy - 110 * s)], 34 * s, (226, 232, 240), k)
    tube(img, [(cx, cy - 115 * s), (cx - 100 * s, cy - 30 * s)], 24 * s, (226, 232, 240), k)
    tube(img, [(cx, cy - 115 * s), (cx + 100 * s, cy - 30 * s)], 24 * s, (226, 232, 240), k)
    for j in range(5):
        yy = cy - 240 * s + j * 26 * s
        line(img, cx - 15 * s, yy, cx + 15 * s, yy, C3((170, 178, 192), k), 4)


# ------------------------------------------------------------------ fist (size comparison)
def draw_fist(img, cx, cy, s, k=1.0):
    rrect(img, cx - 50 * s, cy + 70 * s, cx + 46 * s, cy + 175 * s, 18 * s, C3(SKIN_D, k))           # wrist
    rrect(img, cx - 92 * s, cy - 50 * s, cx + 86 * s, cy + 104 * s, 44 * s, C3(SKIN, k))             # hand
    rrect_outline(img, cx - 92 * s, cy - 50 * s, cx + 86 * s, cy + 104 * s, 44 * s, C3(SKIN_D, k), 4)
    for i in range(4):                                                                                 # curled fingers
        x0 = cx - 90 * s + i * 43 * s
        rrect(img, x0, cy - 104 * s, x0 + 44 * s, cy + 10 * s, 21 * s, C3(SKIN, k))
        rrect_outline(img, x0, cy - 104 * s, x0 + 44 * s, cy + 10 * s, 21 * s, C3(SKIN_D, k), 4)
        line(img, x0 + 10 * s, cy - 58 * s, x0 + 34 * s, cy - 58 * s, C3(SKIN_D, k), 3)
    rrect(img, cx - 84 * s, cy + 4 * s, cx + 38 * s, cy + 50 * s, 23 * s, C3(mixc(SKIN, (255, 255, 255), 0.08), k))   # thumb
    rrect_outline(img, cx - 84 * s, cy + 4 * s, cx + 38 * s, cy + 50 * s, 23 * s, C3(SKIN_D, k), 4)


# ------------------------------------------------------------------ body silhouette + vessels
BODY_ART = [[(22, -130), (12, -300)], [(22, -130), (118, -196), (168, 60)], [(22, -130), (-104, -196), (-168, 60)],
            [(22, -130), (8, 100), (52, 150), (62, 430)], [(8, 100), (-46, 150), (-56, 430)]]


def body_pts():
    torso = chaikin([(-128, -218), (128, -218), (112, -40), (92, 80), (104, 150), (-104, 150), (-92, 80), (-112, -40)], 3)
    return torso


TORSO = body_pts()


def draw_body(img, glow, X, k=1.0, fill=0.0):
    s = X.s
    for a, b in (((-126, -200), (-176, 70)), ((126, -200), (176, 70)), ((-56, 130), (-64, 440)), ((56, 130), (64, 440))):
        p = X([a, b])
        fline(img, p, C3(BODY_E, k), 72 * s + 8)
        fline(img, p, C3(BODYC, k), 72 * s)
        for q in p:
            circle(img, q[0], q[1], 36 * s, C3(BODYC, k))
    fpoly(img, X(TORSO), C3(BODYC, k))
    fline(img, X(TORSO), C3(BODY_E, k), 4, closed=True)
    hx, hy = X.pt(0, -300)
    rrect(img, hx - 26 * s, hy + 40 * s, hx + 26 * s, hy + 100 * s, 10 * s, C3(BODYC, k))
    circle(img, hx, hy, 66 * s, C3(BODYC, k))
    circle(img, hx, hy, 66 * s, C3(BODY_E, k), th=4)
    if fill > 0.001:
        tmp = img.copy()
        for a, b in (((-126, -200), (-176, 70)), ((126, -200), (176, 70)), ((-56, 130), (-64, 440)), ((56, 130), (64, 440))):
            p = X([a, b])
            fline(tmp, p, C3(RED_B), 60 * s)
            for q in p:
                circle(tmp, q[0], q[1], 30 * s, C3(RED_B))
        fpoly(tmp, X(squeeze(TORSO, (0, -30), 0.92)), C3(RED_B))
        circle(tmp, hx, hy, 56 * s, C3(RED_B))
        cv2.addWeighted(img, 1 - 0.55 * fill, tmp, 0.55 * fill, 0, dst=img)


def mini_heart(img, glow, x, y, r, col=RED_B, k=1.0, beat=0.0):
    r = r * (1 + 0.18 * beat)
    circle(img, x - r * 0.5, y - r * 0.2, r * 0.58, C3(col, k))
    circle(img, x + r * 0.5, y - r * 0.2, r * 0.58, C3(col, k))
    poly(img, [(x - r * 1.04, y), (x + r * 1.04, y), (x, y + r * 1.1)], C3(col, k))
    poly(img, [(x - r * 1.06, y - r * 0.25), (x + r * 1.06, y - r * 0.25), (x + r * 0.9, y + r * 0.25), (x - r * 0.9, y + r * 0.25)], C3(col, k))
    if beat > 0:
        circle(glow, x / 2, y / 2, r * 0.9, C3(col, 0.6 * beat * k), s=1.0)


# ------------------------------------------------------------------ jug + stopwatch
def draw_jug(img, glow, cx, cy, level, k=1.0, lbl=None):
    """measuring jug, level 0..1 (= 0..5 litres)"""
    x0, x1, y0, y1 = cx - 115, cx + 115, cy - 190, cy + 190
    rrect(img, x0 - 8, y0 - 8, x1 + 8, y1 + 8, 30, C3((22, 32, 54), k))
    if level > 0.003:
        ly = y1 - (y1 - y0 - 30) * level
        rrect(img, x0 + 6, ly, x1 - 6, y1 - 6, 22, C3(RED_B, k))
        poly(img, [(x0 + 8, ly), (x1 - 8, ly), (x1 - 8, ly + 16), (x0 + 8, ly + 16)], C3(mixc(RED_B, (255, 255, 255), 0.25), k))
        circle(glow, cx / 2, (ly + y1) / 4, 70, C3(RED_B, 0.25 * k), s=1.0)
    rrect_outline(img, x0, y0, x1, y1, 26, C3(M_HI, k), 6)
    cv2.ellipse(img, P(x1 + 18, cy - 20), (int(58 * SC), int(90 * SC)), 0, -90, 90, C3(M_HI, k), 12, cv2.LINE_AA, SH)
    for i in range(1, 6):
        yy = y1 - (y1 - y0 - 30) * i / 5
        line(img, x0 + 14, yy, x0 + 54, yy, C3(WHITE, k), 4)
        if lbl is not None:
            blit(img, lbl[i], x0 + 92, yy, opacity=k)


def stopwatch(img, glow, cx, cy, r, frac, k=1.0):
    circle(img, cx, cy, r + 10, C3((22, 32, 54), k))
    circle(img, cx, cy, r + 10, C3(M_HI, k), th=6)
    rrect(img, cx - 16, cy - r - 36, cx + 16, cy - r - 12, 5, C3(M_HI, k))
    if frac > 0:
        n = max(2, int(60 * frac))
        pts = arc(cx, cy, r - 10, -math.pi / 2, -math.pi / 2 + 2 * math.pi * frac, n)
        fline(img, pts, C3(ROSE, k), 14)
    a = -math.pi / 2 + 2 * math.pi * frac
    line(img, cx, cy, cx + (r - 22) * math.cos(a), cy + (r - 22) * math.sin(a), C3(WHITE, k), 7)
    circle(img, cx, cy, 9, C3(WHITE, k))


# ------------------------------------------------------------------ ECG
def ecg_wave(ph):
    ph = np.asarray(ph, np.float64)
    g = lambda c, w: np.exp(-((ph - c) / w) ** 2)
    return 0.13 * g(0.12, 0.035) - 0.10 * g(0.255, 0.008) + 1.0 * g(0.27, 0.011) - 0.24 * g(0.29, 0.01) + 0.27 * g(0.52, 0.05)
