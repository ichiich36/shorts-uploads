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


# ================================================================== Part 2: chest, airway tree, air sacs, brain, icons
BONE = (226, 232, 240)
BONE_D = (150, 160, 178)
AIRW = (226, 232, 240)
DIA = (206, 74, 96)
DIA_D = (138, 40, 62)
DIA_HI = (238, 130, 148)
BRAIN = (240, 166, 190)
BRAIN_D = (168, 92, 124)
BRAIN_L = (214, 128, 160)


def smooth_open(pts, it=3):
    P = np.asarray(pts, np.float64)
    for _ in range(it):
        Q = [P[0]]
        for a, b in zip(P[:-1], P[1:]):
            Q += [0.75 * a + 0.25 * b, 0.25 * a + 0.75 * b]
        Q.append(P[-1])
        P = np.asarray(Q)
    return P


def dia_curve(flat=0.0, n=48):
    """diaphragm dome (local chest coords); flat 0 = relaxed dome, 1 = tightened (flat + lower)"""
    base, h, wd = 212 + 24 * flat, 58 - 42 * flat, 272
    xs = np.linspace(-wd, wd, n)
    return np.stack([xs, base - h * (1 - (xs / wd) ** 2)], 1)


def rib_pts(i, side, lift=0.0):
    yb = -175 + i * 58
    wi = (0.78, 0.88, 0.95, 1.0, 1.0, 0.97)[i]
    out = []
    for x, y in ((28, yb), (120, yb - 34), (222, yb - 14), (268, yb + 38), (262, yb + 92)):
        dx = (x - 28) * wi
        out.append((side * (28 + dx * (1 + 0.06 * lift)), y - lift * 0.11 * dx))
    return smooth_open(out, 3)


def lung_pts2(cx, side, fx=1.0, fy=1.0, pts=None):
    """lung outline (or bronchus line) in local chest coords, stretched downwards from the apex (y=-190)"""
    p = (LUNG_R if pts is None else np.asarray(pts, np.float64)).copy()
    p[:, 0] *= side
    return np.stack([cx + p[:, 0] * fx, -190 + (p[:, 1] + 190) * fy], 1)


def draw_chest(img, glow, X, breath=0.0, flat=0.0, lift=0.0, k=1.0, dia_k=1.0, rib_k=1.0, dia_glow=0.0, rib_glow=0.0,
               lung_glow=0.0):
    """front view: lungs + windpipe, diaphragm dome below, ribs as a translucent layer on top"""
    s = X.s
    fx, fy = 1 + 0.05 * breath, 1 + 0.12 * breath
    for side in (-1, 1):
        arr = X(lung_pts2(side * 120, side, fx, fy))
        fpoly(img, arr, C3(mixc(LUNG, (255, 255, 255), 0.06 * breath), k))
        fline(img, arr, C3(LUNG_D, k), 4 * s + 1, closed=True)
        for br in BRONCHI:
            fline(img, X(lung_pts2(side * 120, side, fx, fy, br)), C3(LUNG_D, k), max(2, 7 * s))
        if lung_glow > 0:
            fline(glow, arr / 2, C3(O2C, lung_glow * k), 6, closed=True)
    tube(img, X([(0, -300), (0, -118)]), 40 * s, AIRW, k)
    for side in (-1, 1):
        tube(img, X([(0, -122), (side * 98, -32)]), 28 * s, AIRW, k)
    for j in range(6):
        (x0, y0), (x1, y1) = X.pt(-14, -285 + 28 * j), X.pt(14, -285 + 28 * j)
        line(img, x0, y0, x1, y1, C3((170, 178, 192), k), max(2, 4 * s))
    if dia_k > 0.01:
        c = dia_curve(flat)
        d = X(c)
        fline(img, d, C3(DIA_D, dia_k), 26 * s + 6)
        fline(img, d, C3(DIA, dia_k), 26 * s)
        tg = np.gradient(c, axis=0)
        tg /= np.linalg.norm(tg, axis=1, keepdims=True)
        for j in range(3, len(c) - 3, 3):
            nx, ny = -tg[j, 1], tg[j, 0]
            (x0, y0), (x1, y1) = X.pt(c[j, 0] - nx * 9, c[j, 1] - ny * 9), X.pt(c[j, 0] + nx * 9, c[j, 1] + ny * 9)
            line(img, x0, y0, x1, y1, C3(DIA_HI, dia_k), max(2, 3 * s))
        if dia_glow > 0:
            fline(glow, d / 2, C3(YEL, dia_glow), 10)
    if rib_k > 0.01:
        ribs = [X(rib_pts(i, sd, lift)) for i in range(6) for sd in (-1, 1)]
        allp = np.concatenate(ribs)
        pad = 12 * s + 6
        x0, y0 = int(max(0, allp[:, 0].min() - pad)), int(max(0, allp[:, 1].min() - pad))
        x1, y1 = int(min(W, allp[:, 0].max() + pad)), int(min(H, allp[:, 1].max() + pad))
        before = img[y0:y1, x0:x1].astype(np.float32)
        for r in ribs:
            fline(img, r, C3(BONE_D), 17 * s + 4)
            fline(img, r, C3(BONE), 17 * s)
        a = 0.5 * rib_k
        img[y0:y1, x0:x1] = (before * (1 - a) + img[y0:y1, x0:x1].astype(np.float32) * a).astype(np.uint8)
        if rib_glow > 0:
            for r in ribs:
                fline(glow, r / 2, C3(YEL, rib_glow), 5)


# ------------------------------------------------------------------ airway tree (windpipe -> bronchi -> bronchioles)
TREE_LUNGS = [lung_pts2(sd * 170, sd, 1.75, 1.35) for sd in (-1, 1)]


def build_airtree(gens=8, seed=11):
    rng = np.random.default_rng(seed)
    polys = [p.astype(np.float32) for p in TREE_LUNGS]
    segs = [dict(g=0, p0=(0.0, -380.0), p1=(0.0, -60.0), w=46.0, par=-1, kids=[])]

    def rec(par, p, d, L, w, g, sd):
        q = (p[0] + d[0] * L, p[1] + d[1] * L)
        if g > 1 and cv2.pointPolygonTest(polys[(sd + 1) // 2], (float(q[0]), float(q[1])), True) < 10:
            return
        segs.append(dict(g=g, p0=p, p1=q, w=w, par=par, kids=[]))
        me = len(segs) - 1
        segs[par]['kids'].append(me)
        if g >= gens:
            return
        for sg in (-1, 1):
            a = sg * math.radians(rng.uniform(22, 34))
            ca, sa = math.cos(a), math.sin(a)
            rec(me, q, (d[0] * ca - d[1] * sa, d[0] * sa + d[1] * ca), L * rng.uniform(0.66, 0.74), w * 0.74, g + 1, sd)
    n = math.hypot(150, 70)
    for sd in (-1, 1):
        rec(0, (0.0, -60.0), (sd * 150 / n, 70 / n), n, 32.0, 1, sd)
        bi = [i for i, sg in enumerate(segs) if sg['g'] == 1 and sg['p1'][0] * sd > 0][0]
        rec(bi, segs[bi]['p1'], (sd * 0.42, -0.91), 112, 24.0, 2, sd)          # upper-lobe branch
    return segs


AIRTREE = build_airtree()


def tree_path(i):
    """local polyline from the top of the windpipe to the end of segment i"""
    pts = [AIRTREE[i]['p1']]
    while i >= 0:
        pts.append(AIRTREE[i]['p0'])
        i = AIRTREE[i]['par']
    return pts[::-1]


def draw_airtree(img, glow, X, gen_f, k=1.0, hl=None):
    """gen_f(g) -> 0..1 growth of generation g; hl: {g: glow strength}"""
    s = X.s
    for sg in AIRTREE:
        f = gen_f(sg['g'])
        if f <= 0.01:
            continue
        p0 = np.asarray(sg['p0'])
        p1 = p0 + (np.asarray(sg['p1']) - p0) * f
        col = mixc(AIRW, LUNG, min(1.0, sg['g'] / 6))
        if sg['g'] <= 1:
            tube(img, X([p0, p1]), sg['w'] * s, col, k)
        else:
            (x0, y0), (x1, y1) = X.pt(*p0), X.pt(*p1)
            line(img, x0, y0, x1, y1, C3(col, k), max(2, sg['w'] * s))
            circle(img, x1, y1, max(1, sg['w'] * s / 2), C3(col, k))
        if hl and hl.get(sg['g'], 0) > 0:
            fline(glow, X([p0, p1]) / 2, C3(YEL, hl[sg['g']] * k), max(3, sg['w'] * s / 3))


# ------------------------------------------------------------------ air sacs (alveoli) + capillaries
SACS = [(-185, -95, 78), (-60, -150, 72), (70, -150, 74), (190, -90, 78), (-230, 45, 74), (-105, 20, 82), (30, 0, 84),
        (165, 40, 80), (-150, 165, 78), (-20, 150, 82), (115, 170, 78)]
ARTERIOLE = [(-470, 300), (-380, 255), (-300, 190), (-255, 120)]
VENULE = [(250, 150), (320, 215), (390, 265), (470, 300)]
P_CAP = Path(smooth_open([(-470, 300), (-330, 230), (-250, 120), (-160, 60), (-60, 80), (40, 40), (140, 80), (250, 150),
                          (330, 240), (470, 300)], 3))


def cap_curves():
    out = []
    for i, (cx, cy, r) in enumerate(SACS):
        for yo in (-0.5, 0.0, 0.5):
            hc = math.sqrt(1 - yo * yo) * r * 0.92
            xs = np.linspace(cx - hc, cx + hc, 14)
            ys = cy + yo * r + 5 * np.sin(xs * 0.08 + i * 1.7)
            out.append(np.stack([xs, ys], 1))
    return out


CAPS = cap_curves()


def oxy_at(x, f):
    return min(1.0, max(0.0, (x + 260) / 520)) * f


def draw_sacs(img, glow, X, t, ox=0.0, cap_k=1.0, k=1.0, breath=0.0):
    s = X.s
    tube(img, X([(0, -430), (0, -200)]), 40 * s, mixc(AIRW, LUNG, 0.45), k)
    if cap_k > 0.01:
        tube(img, X(smooth_open(ARTERIOLE, 2)), 26 * s, BLUE_V, k * cap_k)
        tube(img, X(smooth_open(VENULE, 2)), 26 * s, mixc(BLUE_V, RED_V, ox), k * cap_k)
    for i, (cx, cy, r) in sorted(enumerate(SACS), key=lambda e: e[1][1]):
        rr = r * (1 + 0.035 * breath + 0.012 * math.sin(t * 3 + i))
        x, y = X.pt(cx, cy)
        circle(img, x, y, rr * s + 3, C3(LUNG_D, k))
        circle(img, x, y, rr * s, C3(LUNG, k))
        circle(img, x - rr * s * 0.3, y - rr * s * 0.35, rr * s * 0.28, C3(mixc(LUNG, (255, 255, 255), 0.35), k))
    if cap_k > 0.01:
        for c in CAPS:
            n = max(2, int(len(c) * min(1.0, cap_k * 1.6)))
            pts = X(c[:n])
            for a, b, q in zip(pts[:-1], pts[1:], c[:n - 1]):
                col = mixc(BLUE_B, RED_B, oxy_at(q[0], ox))
                line(img, a[0], a[1], b[0], b[1], C3(col, k), max(2, 6 * s))


# ------------------------------------------------------------------ brain (side view, facing left)
BRAIN_OUT = chaikin([(-290, 30), (-300, -60), (-255, -150), (-170, -215), (-60, -245), (60, -240), (170, -205), (255, -140),
                     (300, -50), (295, 40), (240, 85), (150, 72), (60, 95), (-20, 120), (-120, 112), (-220, 92)], 3)
CEREB_C, CEREB_R = (185, 128), (100, 60)
STEM = [(92, 60), (100, 170), (108, 275)]
GYRI = [smooth_open(g, 3) for g in (
    [(30, -238), (5, -170), (22, -100), (-8, -30), (6, 40)], [(-215, 55), (-150, 30), (-80, 18), (-10, 8), (80, -22)],
    [(-250, -120), (-200, -95), (-160, -140), (-110, -120), (-60, -180)], [(-275, -30), (-220, -50), (-170, -10), (-110, -60), (-50, -40)],
    [(80, -205), (120, -150), (180, -165), (230, -110)], [(60, -100), (120, -70), (180, -95), (250, -30)],
    [(-180, 95), (-120, 80), (-60, 92), (10, 70)], [(-120, -200), (-90, -150), (-40, -120), (-60, -80)],
    [(110, 0), (160, -30), (220, 20), (270, 0)])]
CEREB_LINES = [smooth_open([(CEREB_C[0] - 80, CEREB_C[1] + o), (CEREB_C[0], CEREB_C[1] + o - 12), (CEREB_C[0] + 80, CEREB_C[1] + o)], 2)
               for o in (-22, 2, 26)]


def draw_brain(img, glow, X, k=1.0, glow_k=0.0, stem_glow=0.0):
    s = X.s
    tube(img, X(STEM), 54 * s, BRAIN_L, k)
    if stem_glow > 0:
        fline(glow, X(STEM) / 2, C3(YEL, stem_glow), 18 * s)
    ce = X(ell(*CEREB_C, *CEREB_R))
    fpoly(img, ce, C3(BRAIN_L, k))
    fline(img, ce, C3(BRAIN_D, k), 4 * s + 1, closed=True)
    for c in CEREB_LINES:
        fline(img, X(c), C3(BRAIN_D, k), max(2, 4 * s))
    out = X(BRAIN_OUT)
    fpoly(img, out, C3(BRAIN, k))
    fpoly(img, X(squeeze(ell(-120, -120, 90, 60), (-120, -120), 1.0)), C3(mixc(BRAIN, (255, 255, 255), 0.18), k))
    for g in GYRI:
        fline(img, X(g), C3(BRAIN_D, k), max(2, 6 * s))
    fline(img, out, C3(BRAIN_D, k), 5 * s + 1, closed=True)
    if glow_k > 0:
        fline(glow, out / 2, C3(ROSE, glow_k * k), 8, closed=True)


def brain_points(n=34, seed=5):
    rng = np.random.default_rng(seed)
    poly_ = BRAIN_OUT.astype(np.float32)
    pts = []
    while len(pts) < n:
        q = (float(rng.uniform(-290, 290)), float(rng.uniform(-240, 110)))
        if cv2.pointPolygonTest(poly_, q, True) > 25 and all(math.dist(q, p) > 55 for p in pts):
            pts.append(q)
    edges = [(i, j) for i in range(n) for j in range(i + 1, n) if math.dist(pts[i], pts[j]) < 125]
    return np.asarray(pts), edges


NEURONS, SYN = brain_points()


# ------------------------------------------------------------------ small icons
def draw_tree_icon(img, cx, cy, s, ang, k=1.0):
    ca, sa = math.cos(ang), math.sin(ang)

    def R(x, y):
        return cx + (x * ca - y * sa) * s, cy + (x * sa + y * ca) * s
    poly(img, [R(-11, 10), R(11, 10), R(9, 80), R(-9, 80)], C3((150, 98, 60), k))
    for (x, y, r) in ((0, -34, 50), (-42, -2, 38), (42, -2, 38), (0, 12, 40)):
        px, py = R(x, y)
        circle(img, px, py, r * s + 3, C3((30, 110, 60), k))
    for (x, y, r) in ((0, -34, 50), (-42, -2, 38), (42, -2, 38), (0, 12, 40)):
        px, py = R(x, y)
        circle(img, px, py, r * s, C3((74, 190, 110), k))


def draw_moon(img, glow, cx, cy, r, k=1.0):
    a = np.linspace(math.radians(60), math.radians(300), 40)
    outer = np.stack([cx + r * np.cos(a), cy + r * np.sin(a)], 1)
    b = np.linspace(math.radians(300), math.radians(60), 40)
    inner = np.stack([cx + 0.42 * r + 0.78 * r * np.cos(b), cy + 0.78 * r * np.sin(b)], 1)
    fpoly(img, np.concatenate([outer, inner]), C3(YEL, k))
    circle(glow, cx / 2, cy / 2, r * 0.7, C3(YEL, 0.5 * k), s=1.0)


def draw_gauge(img, glow, cx, cy, r, v, k=1.0):
    circle(img, cx, cy, r + 12, C3((22, 32, 54), k))
    circle(img, cx, cy, r + 12, C3(M_HI, k), th=5)
    a0, a1 = math.radians(150), math.radians(390)
    for j in range(24):
        f0, f1 = j / 24, (j + 1) / 24
        col = mixc(BLUE_B, ROSE, f0)
        p0 = (cx + (r - 10) * math.cos(a0 + (a1 - a0) * f0), cy + (r - 10) * math.sin(a0 + (a1 - a0) * f0))
        p1 = (cx + (r - 10) * math.cos(a0 + (a1 - a0) * f1), cy + (r - 10) * math.sin(a0 + (a1 - a0) * f1))
        line(img, p0[0], p0[1], p1[0], p1[1], C3(col, k), 10)
    a = a0 + (a1 - a0) * min(1.0, max(0.0, v))
    line(img, cx, cy, cx + (r - 20) * math.cos(a), cy + (r - 20) * math.sin(a), C3(WHITE, k), 7)
    circle(img, cx, cy, 10, C3(WHITE, k))


def draw_meter(img, glow, x, y0, y1, w, v, col, k=1.0, thr=None):
    rrect(img, x - w / 2 - 8, y0 - 8, x + w / 2 + 8, y1 + 8, 20, C3((22, 32, 54), k))
    rrect_outline(img, x - w / 2 - 8, y0 - 8, x + w / 2 + 8, y1 + 8, 20, C3(M_HI, k), 4)
    v = min(1.0, max(0.0, v))
    if v > 0.02:
        yt = y1 - (y1 - y0) * v
        rrect(img, x - w / 2, yt, x + w / 2, y1, 14, C3(col, k))
        poly(img, [(x - w / 2 + 4, yt), (x + w / 2 - 4, yt), (x + w / 2 - 4, yt + 10), (x - w / 2 + 4, yt + 10)],
             C3(mixc(col, (255, 255, 255), 0.35), k))
    if thr is not None:
        yy = y1 - (y1 - y0) * thr
        for j in range(5):
            xa = x - w / 2 - 14 + j * (w + 28) / 5
            line(img, xa, yy, xa + (w + 28) / 10, yy, C3(YEL, k), 4)


# ================================================================== Part 6: stomach (front cut-away; viewer's left = YOUR right)
ACID = (190, 232, 92)
ACID_D = (112, 152, 52)
CHYME = (214, 172, 112)
MUCUS = (176, 218, 246)
MUCOSA = (250, 184, 194)
ST_CAV = (86, 30, 46)
SI_COL = (240, 158, 150)
ST_IN = [(70, -228), (66, -150), (52, -70), (18, -8), (-38, 22), (-110, 26), (-178, 4), (-232, -16), (-268, -16), (-298, -8)]
ST_OUT = [(-298, 56), (-268, 66), (-232, 96), (-170, 150), (-90, 190), (0, 210), (90, 196), (165, 150), (212, 80), (232, -10),
          (230, -100), (214, -180), (180, -240), (140, -270), (104, -268), (86, -250)]
ST_OUTLINE = chaikin(ST_IN + ST_OUT, 3)
ST_CL = smooth_open([(150, -200), (145, -100), (128, -10), (85, 70), (10, 112), (-80, 115), (-160, 72), (-225, 40), (-280, 24),
                     (-300, 24)], 3)
_dd = np.linalg.norm(ST_OUTLINE[:, None, :] - ST_CL[None, :, :], axis=2)
ST_U = _dd.argmin(1) / (len(ST_CL) - 1)          # 0 = top (fundus) .. 1 = exit (pylorus)
ST_C = ST_CL[_dd.argmin(1)]
ST_V = ST_OUTLINE - ST_C
ST_R = np.linalg.norm(ST_V, axis=1) + 1e-6
ESO_I = int(np.argmin(np.linalg.norm(ST_OUTLINE - np.array([80.0, -242.0]), axis=1)))
PYL = np.array([-300.0, 24.0])
SI_PATH = Path(smooth_open([(-300, 24), (-345, 34), (-370, 110), (-352, 200), (-290, 250), (-200, 262), (-140, 300), (-190, 346),
                            (-280, 362), (-250, 412), (-150, 405), (-60, 365), (20, 385), (-20, 430), (60, 452)], 3))


def st_wave(u, t, amp=1.0, per=1.35, speed=0.45, u0=0.3):
    """peristaltic squeeze (0..0.5) along the stomach: rings start mid-body and get stronger towards the exit"""
    a = np.zeros_like(np.asarray(u, np.float64))
    if amp <= 0.001:
        return a
    life = (1.05 - u0) / speed
    for n in range(int(math.floor((t - life) / per)), int(math.floor(t / per)) + 1):
        age = t - n * per
        if 0 <= age <= life:
            uw = u0 + speed * age
            a = a + np.exp(-((u - uw) / 0.07) ** 2) * (0.10 + 0.32 * min(1.0, (uw - u0) / 0.55)) * min(1.0, age / 0.35)
    return np.clip(a * amp, 0, 0.5)


def st_shape(t, fill=1.0, waves=0.0, folds=0.0):
    A = st_wave(ST_U, t, waves)
    w = (0.66 + 0.34 * fill) * (1 - A)
    outer = ST_C + ST_V * w[:, None]
    wall = 24 + 12 * (1 - fill)
    s_in = np.clip((ST_R * w - wall) / ST_R, 0.04, 1.0)
    cav = ST_C + ST_V * s_in[:, None]
    if folds > 0.01:
        cav = cav + (ST_V / ST_R[:, None]) * (folds * 9 * np.sin(np.arange(len(cav)) * 0.85))[:, None]
    return outer, cav, s_in


def fill_below(img, poly_xy, col, surf, alpha=1.0):
    """fill the part of polygon poly_xy (frame coords) that lies below the line y = surf(x)"""
    lo, hi = np.floor(poly_xy.min(0)).astype(int), np.ceil(poly_xy.max(0)).astype(int)
    x0, y0, x1, y1 = max(0, lo[0]), max(0, lo[1]), min(W - 1, hi[0]), min(H - 1, hi[1])
    if x1 <= x0 or y1 <= y0 or alpha <= 0.01:
        return
    m = np.zeros((y1 - y0 + 1, x1 - x0 + 1), np.uint8)
    cv2.fillPoly(m, [np.round((poly_xy - [x0, y0]) * SC).astype(np.int32)], 255, cv2.LINE_AA, SH)
    sy = surf(np.arange(x0, x1 + 1, dtype=np.float64))
    lm = np.clip(np.arange(y0, y1 + 1, dtype=np.float64)[:, None] - sy[None, :] + 0.5, 0, 1)
    a = (m.astype(np.float32) / 255.0 * lm.astype(np.float32) * alpha)[..., None]
    reg = img[y0:y1 + 1, x0:x1 + 1].astype(np.float32)
    img[y0:y1 + 1, x0:x1 + 1] = (reg * (1 - a) + np.array(col, np.float32) * a).astype(np.uint8)


def draw_stomach(img, glow, X, t, fill=1.0, waves=0.0, folds=0.0, k=1.0, wall_glow=0.0, liquid=None, level=0.5, slosh=0.3,
                 liq_a=0.85, pyl_open=0.0, pyl_glow=0.0, eso_top=-360, intestine=False, inside=None):
    """returns (outer wall, cavity) in frame coords; inside(img, glow, cavity) draws the contents behind the liquid"""
    s = X.s
    outer, cav, s_in = st_shape(t, fill, waves, folds)
    O, Cv = X(outer), X(cav)
    if intestine:
        tube(img, X(SI_PATH.p), 46 * s, SI_COL, k)
    j = outer[ESO_I]
    tube(img, X([(j[0] + 6, eso_top), (j[0] + 4, (eso_top + j[1]) / 2), (j[0], j[1] + 16)]), 42 * s, MUSCLE, k)
    fpoly(img, O, C3(MUSCLE, k))
    fline(img, X(ST_C + ST_V * (0.5 * (s_in + (0.66 + 0.34 * fill)))[:, None]), C3(MUSCLE_HI, 0.55 * k), max(1.5, 3 * s), closed=True)
    fline(img, O, C3(MUSCLE_D, k), max(2, 6 * s), closed=True)
    fpoly(img, Cv, C3(ST_CAV, k))
    if inside is not None:
        inside(img, glow, Cv)
    if liquid is not None and level > 0.01:
        ytop, ybot = Cv[:, 1].min(), Cv[:, 1].max()
        ys = ybot - (ybot - ytop) * level
        xc = Cv[:, 0].mean()
        tilt = 0.10 * slosh * math.sin(t * 1.7)
        surf = lambda x: ys + tilt * (x - xc) + slosh * 9 * s * np.sin(x * 0.03 / max(s, 0.3) + t * 3.1)
        fill_below(img, Cv, C3(liquid, k), surf, liq_a)
    fline(img, Cv, C3(MUCOSA, k), max(2, 6 * s), closed=True)
    if folds > 0.01:
        for f in (0.38, 0.7):
            q = X(ST_C + ST_V * (s_in * f)[:, None] + (ST_V / ST_R[:, None]) * (6 * np.sin(np.arange(len(ST_V)) * 1.3))[:, None])
            fline(img, q, C3(mixc(MUCOSA, ST_CAV, 0.35), folds * k), max(2, 5 * s), closed=True)
    gap = 13 * pyl_open
    lipc = mixc(MUSCLE_D, YEL, pyl_glow)
    for sg in (-1, 1):
        px, py = X.pt(PYL[0] + 4, PYL[1] + sg * (14 + gap))
        cv2.ellipse(img, P(px, py), (int(17 * s * SC), int(15 * s * SC)), 0, 0, 360, C3(lipc, k), -1, cv2.LINE_AA, SH)
    if pyl_glow > 0.01:
        px, py = X.pt(*PYL)
        circle(glow, px / 2, py / 2, 26 * s, C3(YEL, 0.8 * pyl_glow * k), s=1.0)
    if wall_glow > 0.01:
        fline(glow, O / 2, C3(ROSE, wall_glow * k), 9, closed=True)
    return O, Cv
