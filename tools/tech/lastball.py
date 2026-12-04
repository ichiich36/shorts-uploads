"""Satisfying short: 8 colored balls in a spinning ring with one gap. Fall through the gap = OUT.
The last ball inside wins (participation: "Pick a color"). Every wall hit plays the ball's own note
(C major pentatonic, synthesized), so the music thins out as balls drop out.
The gap opens faster and faster until a ball falls out, then snaps shut (even pacing, longest wait in the final duel).

python3 lastball.py scan SEED...        -> elimination times per seed (G / VMIN / VMAX / A / ROT / GA0 via env)
python3 lastball.py info                -> simulate chosen SEED, cache it, print timings
python3 lastball.py stills t...         -> still_XX.png
python3 lastball.py build out.mp4       -> 2 parallel render chunks + audio + 2-pass loudnorm -14 LUFS
"""
import json
import math
import os
import subprocess
import sys

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 30
CX, CY = 540.0, 885.0
R = 390.0
RING_TH = 12
BR = 25.0
NB = 8
NAMES = ["RED", "ORANGE", "YELLOW", "GREEN", "CYAN", "BLUE", "PURPLE", "PINK"]
COLS = [(255, 64, 64), (255, 118, 20), (255, 228, 40), (60, 220, 90),
        (40, 225, 235), (70, 125, 255), (175, 85, 255), (255, 95, 205)]
NOTES = [60, 62, 64, 67, 69, 72, 74, 76]          # C major pentatonic, one voice per ball
G = float(os.environ.get("G", 950))
VMIN = float(os.environ.get("VMIN", 800))
VMAX = float(os.environ.get("VMAX", 1250))
A0 = math.radians(float(os.environ.get("A", 1.2)))         # gap opening acceleration (half gap += A*tau^2)
ROT_W = float(os.environ.get("ROT", 0.75))               # gap rotation rad/s (clockwise on screen)
GA0 = float(os.environ.get("GA0", -1.5708))              # gap angle at t=0 (up)
SEED = int(os.environ.get("SEED", 1))
OUTRO = 3.8
XFADE = 0.5
DT = 1 / 900
RIN = R - RING_TH / 2 - BR
ROUT = R + RING_TH / 2 + BR
SH = 4
SC = 1 << SH
YELLOW = (255, 214, 80)
GREY = (200, 200, 212)
RING_C = (236, 232, 255)
TITLE = "LAST BALL INSIDE WINS"
SUB = "Fall through the gap = OUT"


def smooth(u):
    u = min(1.0, max(0.0, u))
    return u * u * (3 - 2 * u)


GMIN = 0.85 * math.asin(BR / R)   # "closed": the slit is narrower than a ball


def _seg(t, t0, g0):
    tau = t - t0
    return GMIN + (g0 - GMIN) * (1 - smooth(tau / 0.35)) + A0 * tau * tau


def gap_half(t, elims):
    """The gap opens faster and faster until a ball falls out, then snaps shut and starts again."""
    t0, g0 = 0.0, GMIN
    for te in elims:
        if te > t:
            break
        g0, t0 = _seg(te, t0, g0), te
    return _seg(t, t0, g0)


def gap_center(t):
    return GA0 + ROT_W * t


def angdiff(a, b):
    return (a - b + math.pi) % (2 * math.pi) - math.pi


# ---------------------------------------------------------------- simulation
def simulate(seed, record=True, tmax=60.0, maxgap=None):
    rng = np.random.default_rng(seed)
    x, y, vx, vy = [0.0] * NB, [0.0] * NB, [0.0] * NB, [0.0] * NB
    st = [0] * NB          # 0 inside, 1 passing the gap, 2 out, 3 off screen
    for k in range(NB):
        a = -math.pi / 2 + 2 * math.pi * k / NB
        x[k], y[k] = 78 * math.cos(a), 78 * math.sin(a)
        sp = 650 + 150 * rng.random()
        b = a + rng.normal() * 0.35
        vx[k], vy[k] = sp * math.cos(b), sp * math.sin(b)
    t, nf, t_end, winner = 0.0, 0.0, None, -1
    FX, FY, HITS, BBS, ELIM, elim_t = [], [], [], [], [], []
    hb = math.asin(BR / R)
    while True:
        while t >= nf - 1e-9:
            if record:
                FX.append([x[k] if st[k] < 3 else np.nan for k in range(NB)])
                FY.append([y[k] if st[k] < 3 else np.nan for k in range(NB)])
            nf += 1 / FPS
        if (t_end is not None and (t - t_end >= OUTRO or not record)) or t > tmax:
            break
        if maxgap and t_end is None and t - (elim_t[-1] if elim_t else 0.0) > maxgap:
            break
        for k in range(NB):
            if st[k] < 3:
                vy[k] += G * DT
                x[k] += vx[k] * DT
                y[k] += vy[k] * DT
        t += DT
        if t_end is not None:
            for k in range(NB):
                if st[k] == 2 and (CY + y[k] > H + 80 or abs(x[k]) > W / 2 + 80):
                    st[k] = 3
            continue
        gc, gh = gap_center(t), gap_half(t, elim_t)
        fs = 1 + 0.03 * len(elim_t)
        alive = [k for k in range(NB) if st[k] < 2]
        for ii in range(len(alive)):
            i = alive[ii]
            for jj in range(ii + 1, len(alive)):
                j = alive[jj]
                dx, dy = x[j] - x[i], y[j] - y[i]
                d2 = dx * dx + dy * dy
                if 1e-9 < d2 < 4 * BR * BR:
                    d = math.sqrt(d2)
                    nx, ny = dx / d, dy / d
                    ov = (2 * BR - d) / 2
                    x[i] -= nx * ov
                    y[i] -= ny * ov
                    x[j] += nx * ov
                    y[j] += ny * ov
                    vrel = (vx[j] - vx[i]) * nx + (vy[j] - vy[i]) * ny
                    if vrel < 0:
                        vx[i] += vrel * nx
                        vy[i] += vrel * ny
                        vx[j] -= vrel * nx
                        vy[j] -= vrel * ny
                        BBS.append((t, i, j, (x[i] + x[j]) / 2, (y[i] + y[j]) / 2, -vrel))
        for k in range(NB):
            s = st[k]
            if s >= 3:
                continue
            d = math.hypot(x[k], y[k])
            if s == 0:
                if d <= RIN:
                    continue
                if abs(angdiff(math.atan2(y[k], x[k]), gc)) < gh - hb:
                    st[k] = 1
                    continue
                nx, ny = x[k] / d, y[k] / d
                vn = vx[k] * nx + vy[k] * ny
                x[k], y[k] = nx * RIN, ny * RIN
                if vn <= 0:
                    continue
                vx[k] -= 2 * vn * nx
                vy[k] -= 2 * vn * ny
                kick = 30 * math.sin(t * 7.3 + 1.7 * k)
                vx[k] -= ny * kick
                vy[k] += nx * kick
                sp = math.hypot(vx[k], vy[k])
                vin = -(vx[k] * nx + vy[k] * ny)
                if vin < 0.42 * sp:          # no wall riding: leave the wall at >= 25 degrees
                    vt = -vx[k] * ny + vy[k] * nx
                    vn2 = 0.42 * sp
                    vt2 = math.copysign(math.sqrt(sp * sp - vn2 * vn2), vt)
                    vx[k], vy[k] = -nx * vn2 - ny * vt2, -ny * vn2 + nx * vt2
                sc = min(max(sp, VMIN * fs), VMAX * fs) / sp
                vx[k] *= sc
                vy[k] *= sc
                HITS.append((t, k, x[k], y[k], vn))
            elif s == 1:
                if d < RIN - 2:
                    st[k] = 0
                elif d > ROUT:
                    st[k] = 2
                    elim_t.append(t)
                    ELIM.append((t, k, x[k], y[k]))
                    left = [q for q in range(NB) if st[q] < 2]
                    if len(left) == 1:
                        t_end, winner = t, left[0]
            else:
                if d < ROUT:
                    nx, ny = x[k] / d, y[k] / d
                    vn = vx[k] * nx + vy[k] * ny
                    x[k], y[k] = nx * ROUT, ny * ROUT
                    if vn < 0:
                        vx[k] -= 1.85 * vn * nx
                        vy[k] -= 1.85 * vn * ny
                if CY + y[k] > H + 80 or abs(x[k]) > W / 2 + 80:
                    st[k] = 3
    return dict(fx=FX, fy=FY, hits=HITS, bbs=BBS, elim=ELIM, t_end=t_end, winner=winner)


CACHE = f"_lb_{SEED}_{G:g}_{VMIN:g}_{VMAX:g}_{math.degrees(A0):g}_{ROT_W:g}_{GA0:g}.npz"
FX = FY = HITS = BBS = ELIM = HIT_T = BB_T = ELIM_T = None
T_END, WIN, N_FRAMES, DUR = 0.0, -1, 0, 0.0
SHARDS, CONF = [], []
WIN_P0 = (0.0, 0.0)


def lighter(c, f=0.35):
    return tuple(int(v * (1 - f) + 255 * f) for v in c)


PAL_D1 = [tuple(int(v * 0.42) for v in c) for c in COLS]
PAL_D2 = [tuple(int(v * 0.2) for v in c) for c in COLS]
PAL_HI = [tuple(min(255, int(v * 0.45 + 150)) for v in c) for c in COLS]
TXT_C = [lighter(c, 0.3) for c in COLS]


def load():
    global FX, FY, HITS, BBS, ELIM, HIT_T, BB_T, ELIM_T, T_END, WIN, N_FRAMES, DUR, SHARDS, CONF, WIN_P0
    if not os.path.exists(CACHE):
        s = simulate(SEED)
        np.savez(CACHE, fx=np.array(s["fx"], np.float32), fy=np.array(s["fy"], np.float32),
                 hits=np.array(s["hits"], np.float64).reshape(-1, 5), bbs=np.array(s["bbs"], np.float64).reshape(-1, 6),
                 elim=np.array(s["elim"], np.float64).reshape(-1, 4),
                 meta=np.array([s["t_end"] if s["t_end"] is not None else -1.0, s["winner"]]))
    z = np.load(CACHE)
    FX, FY, HITS, BBS, ELIM = z["fx"], z["fy"], z["hits"], z["bbs"], z["elim"]
    T_END, WIN = float(z["meta"][0]), int(z["meta"][1])
    HIT_T, BB_T, ELIM_T = HITS[:, 0], BBS[:, 0], ELIM[:, 0]
    N_FRAMES = len(FX)
    DUR = N_FRAMES / FPS
    ie = min(N_FRAMES - 1, int(T_END * FPS))
    WIN_P0 = (float(FX[ie, WIN]), float(FY[ie, WIN]))
    r2 = np.random.default_rng(100)
    gc, gh = gap_center(T_END), gap_half(T_END, list(ELIM_T))
    span, ns = 2 * math.pi - 2 * gh, 40
    SHARDS = []
    for s in range(ns):
        a = gc + gh + span * (s + 0.5) / ns
        sp = 260 + 420 * r2.random()
        SHARDS.append(dict(a=a, hl=R * math.sin(span / ns / 2) * 0.85, rot=r2.normal() * 9,
                           vx=math.cos(a) * sp + r2.normal() * 110, vy=math.sin(a) * sp - 240 + r2.normal() * 110))
    pal = COLS + [(255, 205, 60), (255, 255, 255), COLS[WIN], COLS[WIN]]
    CONF = []
    for _ in range(170):
        a = -math.pi / 2 + r2.normal() * 0.9
        sp = 500 + 900 * r2.random()
        CONF.append(dict(vx=math.cos(a) * sp, vy=math.sin(a) * sp, col=pal[int(r2.integers(len(pal)))],
                         sz=6 + 7 * r2.random(), rot=r2.random() * 6.3, spin=r2.normal() * 10, d=r2.random() * 0.12))


def P(x, y):
    return (int(round(x * SC)), int(round(y * SC)))


def circ(img, x, y, r, c, th=-1):
    cv2.circle(img, P(x, y), max(1, int(round(r * SC))), c, th, cv2.LINE_AA, SH)


def arc(img, cx, cy, r, a_from, a_to, col, th):
    cv2.ellipse(img, P(cx, cy), (int(r * SC), int(r * SC)), 0, math.degrees(a_from), math.degrees(a_to),
                col, th, cv2.LINE_AA, SH)


def _font(size):
    for f in ["/usr/share/fonts/truetype/noto/NotoSans-Black.ttf",
              "/usr/share/fonts/truetype/noto/NotoSans-ExtraBold.ttf",
              "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf",
              "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]:
        if os.path.exists(f):
            return ImageFont.truetype(f, size)
    raise FileNotFoundError("font")


_spr = {}


def sprite(text, size, col=(245, 245, 245), cache=True):
    key = (text, size, col)
    if key in _spr:
        return _spr[key]
    f = _font(size)
    x0, y0, x1, y1 = f.getbbox(text)
    im = Image.new("RGBA", (x1 - x0 + 20, y1 - y0 + 20), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((10 - x0, 10 - y0), text, font=f, fill=col + (255,))
    a = np.asarray(im).astype(np.float32)
    if cache:
        _spr[key] = a
    return a


def fit(text, size, col, maxw):
    while size > 24:
        s = sprite(text, size, col)
        if s.shape[1] - 20 <= maxw:
            return s
        size -= 4
    return sprite(text, size, col)


def emoji(ch, height):
    key = ("emoji", ch, height)
    if key not in _spr:
        try:
            f = ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf", 109)
            im = Image.new("RGBA", (180, 180), (0, 0, 0, 0))
            ImageDraw.Draw(im).text((20, 20), ch, font=f, embedded_color=True)
            im = im.crop(im.getbbox())
            im = im.resize((max(1, int(im.width * height / im.height)), height), Image.LANCZOS)
            _spr[key] = np.asarray(im).astype(np.float32)
        except Exception:
            _spr[key] = None
    return _spr[key]


def blit(frame, spr, cx, cy, a=1.0, scale=1.0):
    if spr is None or a <= 0:
        return
    if scale != 1.0:
        h, w = spr.shape[:2]
        im = Image.fromarray(spr.astype(np.uint8), "RGBA").resize((max(1, int(w * scale)), max(1, int(h * scale))),
                                                                  Image.BILINEAR)
        spr = np.asarray(im).astype(np.float32)
    h, w = spr.shape[:2]
    x0, y0 = int(round(cx - w / 2)), int(round(cy - h / 2))
    xa, ya, xb, yb = max(0, x0), max(0, y0), min(W, x0 + w), min(H, y0 + h)
    if xa >= xb or ya >= yb:
        return
    s = spr[ya - y0:yb - y0, xa - x0:xb - x0]
    al = s[..., 3:4] / 255.0 * min(1.0, a)
    reg = frame[ya:yb, xa:xb].astype(np.float32)
    frame[ya:yb, xa:xb] = (reg * (1 - al) + s[..., :3] * al).astype(np.uint8)


def blit_row(frame, sprs, cx, cy, a=1.0, gap=10):
    sprs = [s for s in sprs if s is not None]
    total = sum(s.shape[1] for s in sprs) + gap * (len(sprs) - 1)
    x = cx - total / 2
    for s in sprs:
        blit(frame, s, x + s.shape[1] / 2, cy, a)
        x += s.shape[1] + gap


def pill(frame, cx, cy, w, h, a=0.75):
    if a <= 0:
        return
    r = int(h // 2)
    x0, x1 = max(0, int(cx - w / 2)), min(W, int(cx + w / 2))
    y0, y1 = max(0, int(cy - r)), min(H, int(cy + r))
    roi = frame[y0:y1, x0:x1]
    ov = roi.copy()
    cl, cr, cyy = r, (x1 - x0) - r, int(cy) - y0
    cv2.rectangle(ov, (cl, 0), (cr, y1 - y0), (8, 8, 14), -1)
    cv2.circle(ov, (cl, cyy), r, (8, 8, 14), -1, cv2.LINE_AA)
    cv2.circle(ov, (cr, cyy), r, (8, 8, 14), -1, cv2.LINE_AA)
    cv2.addWeighted(ov, a, roi, 1 - a, 0, roi)


def make_bg():
    t = np.linspace(0, 1, H, dtype=np.float32)[:, None]
    top, bot = np.array([14, 14, 24], np.float32), np.array([5, 5, 9], np.float32)
    col = top * (1 - t) + bot * t
    return np.repeat(col[:, None, :], W, axis=1).reshape(H, W, 3).astype(np.uint8)


BG = make_bg()


def counter_col(left):
    return (255, 214, 80) if left > 5 else ((255, 160, 60) if left > 3 else (255, 95, 80))


def draw_ring(f, glow, t, flash):
    gc, gh = gap_center(t), gap_half(t, list(ELIM_T))
    span, ns = 2 * math.pi - 2 * gh, 64
    for s in range(ns):
        a1 = gc + gh + span * s / ns
        a2 = gc + gh + span * (s + 1) / ns + 0.003
        u = (s + 0.5) / ns
        shine = 0.78 + 0.22 * math.cos(2 * math.pi * (3 * u - 0.6 * t))
        c = tuple(int(v * shine) for v in RING_C)
        if flash > 0:
            c = tuple(int(v + (255 - v) * flash) for v in c)
        arc(glow, CX, CY, R, a1, a2, tuple(int(v * 0.5) for v in c), RING_TH + 16)
        arc(f, CX, CY, R, a1, a2, c, RING_TH)
    for e in (gc - gh, gc + gh):       # glowing door posts at the gap
        ex, ey = CX + math.cos(e) * R, CY + math.sin(e) * R
        circ(glow, ex, ey, RING_TH + 9, (255, 255, 255))
        circ(f, ex, ey, RING_TH * 0.75, (255, 255, 255))


def draw_shards(f, glow, dt):
    al = max(0.0, 1 - dt / 1.4)
    for sd in SHARDS:
        mx = CX + math.cos(sd["a"]) * R + sd["vx"] * dt
        my = CY + math.sin(sd["a"]) * R + sd["vy"] * dt + 0.5 * G * dt * dt
        ang = sd["a"] + math.pi / 2 + sd["rot"] * dt
        dx, dy = math.cos(ang) * sd["hl"], math.sin(ang) * sd["hl"]
        col = tuple(int(c * al) for c in RING_C)
        cv2.line(glow, P(mx - dx, my - dy), P(mx + dx, my + dy), col, RING_TH + 12, cv2.LINE_AA, SH)
        cv2.line(f, P(mx - dx, my - dy), P(mx + dx, my + dy), col, RING_TH, cv2.LINE_AA, SH)


def draw_crown(img, cx, cy, s, col):
    pts = [(-0.5, 0.28), (0.5, 0.28), (0.56, -0.32), (0.26, -0.04), (0.0, -0.46), (-0.26, -0.04), (-0.56, -0.32)]
    poly = np.array([P(cx + px * s, cy + py * s) for px, py in pts], np.int32)
    cv2.fillPoly(img, [poly], col, cv2.LINE_AA, SH)
    for px, py in ((0.56, -0.32), (0.0, -0.46), (-0.56, -0.32)):
        circ(img, cx + px * s, cy + py * s - 0.04 * s, 0.07 * s, col)


def draw_ball(f, glow, k, bx, by, r, trail=None):
    if trail is not None:
        (ax, ay), p2 = trail
        if p2 is not None:
            cv2.line(f, P(*p2), P(ax, ay), PAL_D2[k], int(r * 0.9), cv2.LINE_AA, SH)
        cv2.line(f, P(ax, ay), P(bx, by), PAL_D1[k], int(r * 1.4), cv2.LINE_AA, SH)
    circ(glow, bx, by, r + 8, COLS[k])
    circ(f, bx, by, r, COLS[k])
    circ(f, bx - r * 0.28, by - r * 0.28, r * 0.42, PAL_HI[k])


def render_core(i):
    t = i / FPS
    ne = int(np.searchsorted(ELIM_T, t, side="right"))
    left = NB - ne
    done = ne >= NB - 1
    out = set(int(v) for v in ELIM[:ne, 1])
    f = BG.copy()
    glow = np.zeros_like(f)
    # ---- ring or its shards
    if not done:
        fl = 0.0
        if ne > 0 and t - ELIM_T[ne - 1] < 0.18:
            fl = 0.6 * (1 - (t - ELIM_T[ne - 1]) / 0.18)
        draw_ring(f, glow, t, fl)
    else:
        dt = t - T_END
        if dt < 1.4:
            draw_shards(f, glow, dt)
        if dt < 0.4:
            circ(glow, CX, CY, R + 700 * dt, (255, 255, 255), int(26 * (1 - dt / 0.4)) + 2)
    # ---- balls (out balls keep falling; winner flies to the center at the end)
    xs, ys = FX[i], FY[i]
    for k in range(NB):
        if done and k == WIN:
            continue
        if np.isnan(xs[k]):
            continue
        bx, by = CX + xs[k], CY + ys[k]
        if not (-40 < bx < W + 40 and -40 < by < H + 40):
            continue
        tr = None
        if i >= 1 and not np.isnan(FX[i - 1][k]):
            p2 = None
            if i >= 2 and not np.isnan(FX[i - 2][k]):
                p2 = (CX + FX[i - 2][k], CY + FY[i - 2][k])
            tr = ((CX + FX[i - 1][k], CY + FY[i - 1][k]), p2)
        draw_ball(f, glow, k, bx, by, BR, tr)
    if done:
        dt = t - T_END
        u = smooth(dt / 0.8)
        wx = CX + WIN_P0[0] * (1 - u)
        wy = CY + WIN_P0[1] * (1 - u) - 30 * u
        rr = BR * (1 + 1.5 * u)
        circ(glow, wx, wy, rr * (1.9 + 0.25 * math.sin(dt * 6)), COLS[WIN])
        draw_ball(f, glow, WIN, wx, wy, rr)
        ca = smooth((dt - 0.45) / 0.35)
        if ca > 0:
            cyy = wy - rr - 40 * ca + 6 * math.sin(dt * 5)
            draw_crown(glow, wx, cyy, 96 * ca, (255, 190, 40))
            draw_crown(f, wx, cyy, 90 * ca, (255, 205, 60))
    # ---- wall-hit sparks and ball-ball sparks
    nh = int(np.searchsorted(HIT_T, t, side="right"))
    j0 = int(np.searchsorted(HIT_T, t - 0.25, side="left"))
    for j in range(max(j0, nh - 16), nh):
        dt = t - HIT_T[j]
        hx, hy = HITS[j, 2], HITS[j, 3]
        dd = max(1.0, math.hypot(hx, hy))
        circ(glow, CX + hx / dd * R, CY + hy / dd * R, 8 + 100 * dt, COLS[int(HITS[j, 1])], 4)
    nb = int(np.searchsorted(BB_T, t, side="right"))
    j0 = int(np.searchsorted(BB_T, t - 0.2, side="left"))
    for j in range(max(j0, nb - 10), nb):
        dt = t - BB_T[j]
        circ(glow, CX + BBS[j, 3], CY + BBS[j, 4], 6 + 90 * dt, (255, 255, 255), 3)
    # ---- burst where a ball leaves the ring
    for e in range(ne):
        dt = t - ELIM_T[e]
        if dt < 0.6:
            k = int(ELIM[e, 1])
            ex, ey = ELIM[e, 2], ELIM[e, 3]
            dd = max(1.0, math.hypot(ex, ey))
            px, py = CX + ex / dd * R, CY + ey / dd * R
            for q in range(12):
                a = math.atan2(ey, ex) + (q - 5.5) * 0.22
                sp = 380 + 60 * (q % 4)
                circ(glow, px + math.cos(a) * sp * dt, py + math.sin(a) * sp * dt, 7 * (1 - dt / 0.6) + 1, COLS[k])
            circ(glow, px, py, 10 + 160 * dt, COLS[k], int(10 * (1 - dt / 0.6)) + 1)
    g = cv2.resize(glow, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
    g = cv2.GaussianBlur(g, (0, 0), 3.5)
    g = cv2.resize(g, (W, H), interpolation=cv2.INTER_LINEAR)
    f = cv2.addWeighted(f, 1.0, g, 0.75, 0)
    # ---- confetti (drawn sharp, after glow)
    if done:
        dt = t - T_END
        for c in CONF:
            d2 = dt - c["d"]
            if d2 <= 0:
                continue
            e = (1 - math.exp(-2.2 * d2)) / 2.2          # drag: burst, then float down slowly
            px = CX + c["vx"] * e + 18 * math.sin(3 * d2 + c["rot"])
            py = CY - 40 + c["vy"] * e + 260 * (d2 - e)
            if py > H + 20:
                continue
            al = max(0.0, min(1.0, (3.4 - d2) / 0.6))
            ang = c["rot"] + c["spin"] * d2
            cw, sw = math.cos(ang), math.sin(ang)
            hw, hh = c["sz"], c["sz"] * 0.45 * (0.3 + 0.7 * abs(math.sin(ang * 1.7)))
            poly = np.array([P(px + cw * ax - sw * ay, py + sw * ax + cw * ay)
                             for ax, ay in ((-hw, -hh), (hw, -hh), (hw, hh), (-hw, hh))], np.int32)
            cv2.fillPoly(f, [poly], tuple(int(v * al) for v in c["col"]), cv2.LINE_AA, SH)
    # ---- "<COLOR> OUT!" in the middle of the ring
    for e in range(ne):
        dt = t - ELIM_T[e]
        if 0 <= dt < 1.15 and not (done and e == ne - 1):
            k = int(ELIM[e, 1])
            al = min(1.0, (1.15 - dt) / 0.3) * 0.92
            blit(f, sprite(f"{NAMES[k]} OUT!", 92, TXT_C[k]), CX, CY - 20 - 40 * dt, al,
                 1 + 0.3 * max(0.0, 1 - dt / 0.15))
    # ---- camera shake on every elimination, white flash at the end
    ox = oy = 0.0
    for e in range(ne):
        dt = t - ELIM_T[e]
        if 0 <= dt < 0.3:
            amp = (6 + 1.2 * e) * (1 - dt / 0.3) * (2.0 if e == NB - 2 else 1.0)
            dx, dy = np.random.default_rng(i * 31 + e).normal(size=2) * amp
            ox, oy = ox + dx, oy + dy
    if ox or oy:
        f = cv2.warpAffine(f, np.float32([[1, 0, ox], [0, 1, oy]]), (W, H), borderMode=cv2.BORDER_REPLICATE)
    if done and t - T_END < 0.3:
        fl = 0.35 * (1 - (t - T_END) / 0.3)
        f = cv2.addWeighted(f, 1 - fl, np.full_like(f, 255), fl, 0)
    # ---- HUD
    blit(f, fit(TITLE, 88, (245, 245, 245), 960), W / 2, 262)
    blit(f, sprite(SUB, 50, GREY), W / 2, 356)
    pa = min(1.0, max(0.0, (6.5 - t) / 0.5))
    if pa > 0:
        blit_row(f, [sprite("Pick a color", 48, YELLOW), emoji("\U0001F447", 52)], W / 2, 430, pa)
    if not done:
        pop = 1.0
        if ne > 0 and t - ELIM_T[ne - 1] < 0.35:
            pop = 1 + 0.35 * (1 - (t - ELIM_T[ne - 1]) / 0.35)
        if left == 2:
            txt, col = "FINAL 2!", (255, 95, 80)
            pop = max(pop, 1 + 0.05 * math.sin(t * 9))
        else:
            txt, col = f"BALLS LEFT  {left}", counter_col(left)
        s = sprite(txt, 80, col)
        pill(f, W / 2, 1420, 760, 180, 0.62)
        blit(f, s, W / 2, 1382, 1.0, pop)
        for k in range(NB):
            dx_ = W / 2 + (k - (NB - 1) / 2) * 62
            if k in out:
                circ(f, dx_, 1463, 17, tuple(int(v * 0.25) for v in COLS[k]))
                cv2.line(f, P(dx_ - 11, 1452), P(dx_ + 11, 1474), (235, 235, 235), 4, cv2.LINE_AA, SH)
                cv2.line(f, P(dx_ + 11, 1452), P(dx_ - 11, 1474), (235, 235, 235), 4, cv2.LINE_AA, SH)
            else:
                circ(f, dx_, 1463, 17, COLS[k])
                circ(f, dx_ - 5, 1458, 6, PAL_HI[k])
    else:
        dt = t - T_END
        pill(f, W / 2, 1420, 1020, 200, 0.62)
        blit(f, fit(f"{NAMES[WIN]} WINS!", 116, TXT_C[WIN], 940), W / 2, 1385, min(1.0, dt / 0.2),
             1 + 0.2 * max(0.0, 1 - dt / 0.35))
        blit(f, sprite(f"last one inside after {T_END:.1f} s", 48), W / 2, 1462, min(1.0, max(0.0, (dt - 0.3) / 0.25)))
        fa = min(1.0, max(0.0, (dt - 1.4) / 0.3))
        if fa > 0:
            s = sprite("Follow for a new one every day", 50)
            pill(f, W / 2, 1195, s.shape[1] + 90, 110, 0.88 * fa)
            blit(f, s, W / 2, 1195, fa)
    return f


_F0 = None


def render_frame(i):
    global _F0
    f = render_core(i)
    nx = int(XFADE * FPS)
    if i >= N_FRAMES - nx:
        if _F0 is None:
            _F0 = render_core(0)
        a = (i - (N_FRAMES - nx) + 1) / (nx + 1)
        f = cv2.addWeighted(f, 1 - a, _F0, a, 0)
    return f


# ---------------------------------------------------------------- audio
SR = 48000


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12.0)


def audio(out):
    from scipy.io import wavfile
    from scipy.signal import butter, lfilter
    n = int((DUR + 0.2) * SR)
    L, Rr = np.zeros(n), np.zeros(n)
    r2 = np.random.default_rng(5)

    def add(sig, t0, pan, gain):
        i0 = int(t0 * SR)
        if i0 >= n or i0 < 0:
            return
        sig = sig[: n - i0] * gain
        a = (max(-1.0, min(1.0, pan)) + 1) * math.pi / 4
        L[i0:i0 + len(sig)] += sig * math.cos(a)
        Rr[i0:i0 + len(sig)] += sig * math.sin(a)

    def bell(f, dur=0.8, decay=6.0):
        tt = np.arange(int(SR * dur)) / SR
        env = np.exp(-tt * decay) * np.minimum(1, tt / 0.003)
        return (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * 2 * f * tt) * np.exp(-tt * 10)
                + 0.1 * np.sin(2 * np.pi * 3.01 * f * tt) * np.exp(-tt * 16)) * env

    notes = {}

    def note(m, dec):
        if (m, dec) not in notes:
            notes[(m, dec)] = bell(hz(m), 0.6, dec)
        return notes[(m, dec)]

    bp = butter(2, [1800 / (SR / 2), 7000 / (SR / 2)], "band")
    clicks = []
    for _ in range(6):
        tt = np.arange(int(SR * 0.035)) / SR
        clicks.append(lfilter(*bp, r2.normal(size=len(tt))) * np.exp(-tt * 160))

    def pop(f0):
        tt = np.arange(int(SR * 0.13)) / SR
        fr = f0 * (1 + 0.8 * (1 - np.exp(-tt * 40)))
        return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-tt * 28) * np.minimum(1, tt / 0.002)

    def fall(m):
        tt = np.arange(int(SR * 0.75)) / SR
        fr = hz(m + 12) * 2 ** (-1.6 * tt / 0.75)
        ph = 2 * np.pi * np.cumsum(fr) / SR
        return (np.sin(ph) + 0.3 * np.sin(2 * ph)) * np.exp(-tt * 3.2) * np.minimum(1, tt / 0.004)

    def whoosh(ln=0.45, up=True):
        tt = np.arange(int(SR * ln)) / SR
        nz = r2.normal(size=len(tt))
        out_ = np.zeros_like(nz)
        for q in range(6):
            p = (q + 0.5) / 6
            fc = (500 + 3500 * p) if up else (4000 - 3500 * p)
            b, a = butter(2, [fc * 0.7 / (SR / 2), fc * 1.3 / (SR / 2)], "band")
            seg = lfilter(b, a, nz)
            w = np.exp(-((tt / ln - p) ** 2) / 0.02)
            out_ += seg * w
        return out_ * np.sin(np.pi * tt / ln)

    def glass(ln=1.1):
        tt = np.arange(int(SR * ln)) / SR
        b, a = butter(2, [3000 / (SR / 2), 12000 / (SR / 2)], "band")
        s = lfilter(b, a, r2.normal(size=len(tt))) * np.exp(-tt * 9) * 1.6
        for _ in range(26):
            t0 = r2.random() ** 2 * 0.6
            i0, k = int(t0 * SR), int(0.012 * SR)
            fr = 2500 + 7000 * r2.random()
            s[i0:i0 + k] += np.sin(2 * np.pi * fr * np.arange(k) / SR) * np.exp(-np.arange(k) / SR * 300) * 0.5 * (1 - t0)
        for fr in (2637, 3520, 4186, 5274):
            s += 0.18 * np.sin(2 * np.pi * fr * (1 + 0.003 * r2.normal()) * tt) * np.exp(-tt * (5 + 6 * r2.random()))
        return s

    def thump():
        tt = np.arange(int(SR * 0.5)) / SR
        return np.sin(2 * np.pi * (70 + 60 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 9)

    # start: whoosh + every ball's note strummed once (frame-0 hook)
    add(whoosh(0.5), 0.0, 0.0, 0.35)
    for k in range(NB):
        add(bell(hz(NOTES[k]), 0.9, 5.0), 0.02 + 0.03 * k, (k - 3.5) / 5, 0.12)
    dens = np.searchsorted(HIT_T, HIT_T, side="right") - np.searchsorted(HIT_T, HIT_T - 0.5, side="left")
    for j in range(len(HITS)):
        th, k, hx = HIT_T[j], int(HITS[j, 1]), HITS[j, 2]
        if th > T_END:
            break
        rate = dens[j] / 0.5
        dec = int(6 + 0.4 * rate)
        g = 0.3 / math.sqrt(1 + 0.08 * rate)
        add(note(NOTES[k], dec), th, hx / R * 0.7, g)
    for j in range(len(BBS)):
        if BB_T[j] > T_END:
            break
        add(clicks[j % len(clicks)], BB_T[j], BBS[j, 3] / R * 0.7, 0.08 * min(1.0, BBS[j, 5] / 600))
    for e in range(len(ELIM_T)):
        te, k, ex = ELIM_T[e], int(ELIM[e, 1]), ELIM[e, 2]
        last = e == len(ELIM_T) - 1
        add(fall(NOTES[k]), te, ex / R * 0.6, 0.3)
        add(pop(420), te, ex / R * 0.6, 0.28)
        add(thump(), te, 0.0, 0.45 if not last else 0.6)
        add(whoosh(0.4, up=False), te, ex / R * 0.6, 0.18)
    if len(ELIM_T) >= 2:      # riser through the final duel
        t0 = ELIM_T[-2]
        rl = max(1.0, min(3.0, T_END - t0))
        tt = np.arange(int(SR * rl)) / SR
        p = tt / rl
        tone = np.sin(2 * np.pi * np.cumsum(220 * 2 ** (2 * p)) / SR) * 0.6
        b, a = butter(2, [800 / (SR / 2), 7000 / (SR / 2)], "band")
        nz = lfilter(b, a, r2.normal(size=len(tt))) * 0.5
        add((tone + nz) * p ** 2.2, T_END - rl, 0.0, 0.28)
    # winner: ring shatters, fanfare on the winner's own note, confetti crackle
    add(glass(), T_END, -0.3, 0.5)
    add(glass(), T_END + 0.02, 0.3, 0.5)
    m0 = NOTES[WIN]
    for q, m in enumerate((m0, m0 + 4, m0 + 7, m0 + 12)):
        add(bell(hz(m), 1.0, 4.0), T_END + 0.05 + 0.08 * q, (q - 1.5) / 4, 0.18)
    for m in (m0 - 12, m0, m0 + 4, m0 + 7, m0 + 12, m0 + 16):
        add(bell(hz(m), 3.2, 1.5), T_END + 0.4, 0.0, 0.13)
    tt = np.arange(int(SR * 1.5)) / SR
    add(np.sin(2 * np.pi * 50 * tt) * np.exp(-tt * 3), T_END, 0.0, 0.55)
    for q in range(24):
        tq = T_END + 0.05 + r2.random() ** 1.5 * 1.2
        add(clicks[q % len(clicks)], tq, r2.uniform(-0.8, 0.8), 0.06 + 0.05 * r2.random())
    mix = np.stack([L, Rr], 1)
    fade = int(XFADE * SR)
    mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
    mix /= max(1e-9, np.abs(mix).max()) / 0.9
    wavfile.write(out, SR, (mix * 32767).astype(np.int16))
    print("audio", round(DUR, 2))


# ---------------------------------------------------------------- render / build
def render_range(a, b, out):
    b = min(b, N_FRAMES)
    p = subprocess.Popen(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                          "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast",
                          "-crf", "18", "-pix_fmt", "yuv420p", "-threads", "1", out + ".tmp.mp4"], stdin=subprocess.PIPE)
    for i in range(a, b):
        p.stdin.write(render_frame(i).tobytes())
    p.stdin.close()
    if p.wait() != 0:
        sys.exit("ffmpeg failed")
    os.replace(out + ".tmp.mp4", out)
    print("done", a, b, out)


def build(out):
    me = os.path.abspath(__file__)
    mid = N_FRAMES // 2
    procs = [subprocess.Popen([sys.executable, me, "range", str(a), str(b), f"_part{j}.mp4"])
             for j, (a, b) in enumerate(((0, mid), (mid, N_FRAMES)))]
    audio("_audio.wav")
    if any(p.wait() for p in procs):
        sys.exit("render failed")
    with open("_parts.txt", "w") as fh:
        fh.write("file '_part0.mp4'\nfile '_part1.mp4'\n")
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", "_parts.txt",
                    "-c", "copy", "_video.mp4"], check=True)
    ln = "loudnorm=I=-14:TP=-1.0:LRA=11"
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", "_audio.wav", "-af", ln + ":print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True)
    js = json.loads(r.stderr[r.stderr.rindex("{"):r.stderr.rindex("}") + 1])
    ln2 = (f"{ln}:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}"
           f":measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true")
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", "_video.mp4", "-i", "_audio.wav",
                    "-map", "0:v", "-map", "1:a", "-af", ln2, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                    "-shortest", "-movflags", "+faststart", out], check=True)
    print("built", out, "measured", js["input_i"], "LUFS ->", js["output_i"], js["normalization_type"])


def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else "info"
    if cmd == "scan":
        for s in sys.argv[2:]:
            r = simulate(int(s), record=False)
            et = [round(v[0], 1) for v in r["elim"]]
            gaps = np.diff([0.0] + [v[0] for v in r["elim"]])
            duel = gaps[-1] if len(gaps) == NB - 1 else 0
            print(f"seed {s}: elim {et} min_gap {gaps.min() if len(gaps) else 0:.2f} duel {duel:.1f} "
                  f"win {NAMES[r['winner']] if r['winner'] >= 0 else '-'}", flush=True)
        return
    load()
    if cmd == "info":
        print("seed", SEED, "t_end", round(T_END, 2), "dur", round(DUR, 2), "frames", N_FRAMES, "hits", len(HITS),
              "bb", len(BBS), "winner", NAMES[WIN])
        print("eliminations", [(round(float(e[0]), 2), NAMES[int(e[1])]) for e in ELIM])
        return
    if cmd == "stills":
        for ts in sys.argv[2:]:
            i = min(N_FRAMES - 1, int(round(float(ts) * FPS)))
            Image.fromarray(render_frame(i)).save(f"still_{float(ts):05.2f}.png")
        return
    if cmd == "audio":
        audio(sys.argv[2])
        return
    if cmd == "range":
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
        return
    if cmd == "build":
        build(sys.argv[2])
        return
    sys.exit("unknown command")


if __name__ == "__main__":
    main()
