"""Satisfying short: 1 ball vs 10 rings with hit points. Every hit = -1 HP, every broken ring = +1 ball.
Every hit plays the next note of "In the Hall of the Mountain King" (Grieg 1875, public domain, synthesized here).

python3 breaker.py scan SEED...        -> break times per seed (HP / VMIN / VMAX via env)
python3 breaker.py info                -> simulate chosen SEED, cache it, print timings
python3 breaker.py stills t...         -> still_XX.png
python3 breaker.py build out.mp4       -> 2 parallel render chunks + audio + 2-pass loudnorm -14 LUFS
"""
import colorsys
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
NR = 10
RADII = [110.0 + 34.5 * k for k in range(NR)]
RING_TH = 10
BALL_R = 14.0
HP_STR = os.environ.get("HP", "10,15,20,25,30,35,40,45,50,55")
HP0 = [int(v) for v in HP_STR.split(",")]
G = 1300.0
VMIN = float(os.environ.get("VMIN", 850))
VMAX = float(os.environ.get("VMAX", 1300))
SPAWN_V = 850.0
SPD = float(os.environ.get("SPD", 0.05))   # speed-up per broken ring
SEED = int(os.environ.get("SEED", 1))
OUTRO = 3.6
XFADE = 0.5
DT = 1 / 1200
MAXB = NR + 1
NSEG = 48
GAP_END = 0.45          # crack gap as fraction of a segment at 0 HP
ROT = [0.22 * (1 + 0.08 * k) * (1 if k % 2 == 0 else -1) for k in range(NR)]
JIT = np.random.default_rng(7).normal(size=(NR, NSEG))
SH = 4
SC = 1 << SH
YELLOW = (255, 214, 80)
GREY = (200, 200, 212)
TITLE = "1 BALL vs 10 RINGS"
SUB = "Every broken ring = +1 ball"


# ---------------------------------------------------------------- simulation
def simulate(seed, record=True, tmax=60.0):
    rng = np.random.default_rng(seed)
    x, y, vx, vy = (np.zeros(MAXB) for _ in range(4))
    n = 0

    def spawn():
        nonlocal n
        a = rng.random() * 2 * math.pi
        x[n] = y[n] = 0.0
        v0 = SPAWN_V * (1 + SPD * min(ring, NR - 1))
        vx[n], vy[n] = v0 * math.cos(a), v0 * math.sin(a)
        n += 1

    ring, hp = 0, HP0[0]
    spawn()
    t, nf, t_end = 0.0, 0.0, None
    FX, FY, HITS, BRK = [], [], [], []
    while True:
        while t >= nf - 1e-9:
            if record:
                fx = np.full(MAXB, np.nan, np.float32)
                fy = fx.copy()
                fx[:n], fy[:n] = x[:n], y[:n]
                FX.append(fx)
                FY.append(fy)
            nf += 1 / FPS
        if (t_end is not None and (t - t_end >= OUTRO or not record)) or t > tmax:
            break
        vy[:n] += G * DT
        x[:n] += vx[:n] * DT
        y[:n] += vy[:n] * DT
        t += DT
        if ring >= NR:
            continue
        rin = RADII[ring] - RING_TH / 2 - BALL_R
        d = np.hypot(x[:n], y[:n])
        for i in np.flatnonzero(d > rin):
            nx, ny = x[i] / d[i], y[i] / d[i]
            vn = vx[i] * nx + vy[i] * ny
            x[i], y[i] = nx * rin, ny * rin
            if vn <= 0:
                continue
            vx[i] -= 2 * vn * nx
            vy[i] -= 2 * vn * ny
            kick = 25 * math.sin(t * 7.3 + 1.7 * i)
            vx[i] -= ny * kick
            vy[i] += nx * kick
            sp = math.hypot(vx[i], vy[i])
            fs = 1 + SPD * ring
            s = min(max(sp, VMIN * fs), VMAX * fs) / sp
            vx[i] *= s
            vy[i] *= s
            hp -= 1
            HITS.append((t, float(x[i]), float(y[i]), ring, hp, i))
            if hp == 0:
                BRK.append((t, ring))
                ring += 1
                if ring < NR:
                    hp = HP0[ring]
                    spawn()
                else:
                    t_end = t
                    for j in range(n):
                        dj = max(math.hypot(x[j], y[j]), 1.0)
                        vx[j] += x[j] / dj * 520 + rng.normal() * 120
                        vy[j] += y[j] / dj * 520 - 300 + rng.normal() * 120
                break
    return dict(fx=FX, fy=FY, hits=HITS, brk=BRK, t_end=t_end)


CACHE = f"_brk_{SEED}_{HP_STR.replace(',', '-')}_{VMIN:g}_{VMAX:g}_{SPD:g}.npz"
FX = FY = HITS = BRK = HIT_T = BRK_T = T_END = None
N_FRAMES = 0
DUR = 0.0
SHARDS = []


# ---------------------------------------------------------------- drawing helpers
def hue_col(h, s=0.72, v=1.0):
    r, g, b = colorsys.hsv_to_rgb(h % 1.0, s, v)
    return (int(r * 255), int(g * 255), int(b * 255))


RING_COL = [hue_col(0.78 * k / (NR - 1), 0.75) for k in range(NR)]
PAL = [(255, 255, 255)] + [hue_col(k * 0.618034 + 0.1) for k in range(1, MAXB)]
PAL_D1 = [tuple(int(c * 0.42) for c in p) for p in PAL]
PAL_D2 = [tuple(int(c * 0.2) for c in p) for p in PAL]
PAL_HI = [tuple(min(255, int(c * 0.45 + 150)) for c in p) for p in PAL]


def seg_col(k, u, dim):
    shine = 0.72 + 0.28 * math.cos(4 * math.pi * u)
    return tuple(int(c * shine * dim) for c in RING_COL[k])


def load():
    global FX, FY, HITS, BRK, HIT_T, BRK_T, T_END, N_FRAMES, DUR, SHARDS
    if not os.path.exists(CACHE):
        s = simulate(SEED)
        np.savez(CACHE, fx=np.array(s["fx"]), fy=np.array(s["fy"]), hits=np.array(s["hits"], np.float64),
                 brk=np.array(s["brk"], np.float64), meta=np.array([s["t_end"] if s["t_end"] is not None else -1.0]))
    z = np.load(CACHE)
    FX, FY, HITS, BRK = z["fx"], z["fy"], z["hits"], z["brk"]
    T_END = float(z["meta"][0]) if z["meta"][0] >= 0 else None
    HIT_T, BRK_T = HITS[:, 0], BRK[:, 0]
    N_FRAMES = len(FX)
    DUR = N_FRAMES / FPS
    r2 = np.random.default_rng(100)
    span = 2 * math.pi / NSEG
    SHARDS = []
    for k in range(NR):
        tb = BRK_T[k] if k < len(BRK_T) else 0.0
        lst = []
        for s in range(NSEG):
            u = (s + 0.5) / NSEG
            a = ROT[k] * tb + span * (s + 0.5)
            sp = 260 + 420 * r2.random()
            lst.append(dict(a=a, hl=RADII[k] * math.sin(span / 2 * (1 - GAP_END)), col=seg_col(k, u, 1.0),
                            rot=r2.normal() * 9, vx=math.cos(a) * sp + r2.normal() * 110,
                            vy=math.sin(a) * sp - 240 + r2.normal() * 110))
        SHARDS.append(lst)


def state_at(t):
    a = int(np.searchsorted(BRK_T, t, side="right"))
    nh = int(np.searchsorted(HIT_T, t, side="right"))
    if a >= NR:
        return a, 0, nh
    if nh > 0 and int(HITS[nh - 1, 3]) == a:
        return a, int(HITS[nh - 1, 4]), nh
    return a, HP0[a], nh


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


def counter_col(a):
    return hue_col(0.14 - 0.14 * a / (NR - 1), 0.7)


def draw_ring(f, glow, k, t, hp, active, flash):
    r = RADII[k]
    rot = ROT[k] * t
    if active:
        dmg = 1 - hp / HP0[k]
        gfrac = 0.05 + (GAP_END - 0.05) * dmg ** 1.3
        ns, dim, gth, gdim = NSEG, 1.0, RING_TH + 18, 0.9
    else:
        dmg, gfrac, ns, dim, gth, gdim = 0.0, 0.0, 24, 0.45, RING_TH + 8, 0.4
    sp = 2 * math.pi / ns
    for s in range(ns):
        c = seg_col(k, (s + 0.5) / ns, dim)
        if flash > 0:
            c = tuple(int(v + (255 - v) * flash) for v in c)
        a1 = rot + sp * s + sp * gfrac / 2
        a2 = rot + sp * (s + 1) - sp * gfrac / 2 + (0.004 if gfrac == 0 else 0.0)
        rr = r + (JIT[k][s] * 3.2 * dmg if active else 0.0)
        arc(glow, CX, CY, rr, a1, a2, tuple(int(v * gdim) for v in c), gth)
        arc(f, CX, CY, rr, a1, a2, c, RING_TH)


def draw_shards(f, glow, k, dt):
    al = max(0.0, 1 - dt / 1.4)
    r = RADII[k]
    for sd in SHARDS[k]:
        mx = CX + math.cos(sd["a"]) * r + sd["vx"] * dt
        my = CY + math.sin(sd["a"]) * r + sd["vy"] * dt + 0.5 * G * dt * dt
        ang = sd["a"] + math.pi / 2 + sd["rot"] * dt
        dx, dy = math.cos(ang) * sd["hl"], math.sin(ang) * sd["hl"]
        col = tuple(int(c * al) for c in sd["col"])
        cv2.line(glow, P(mx - dx, my - dy), P(mx + dx, my + dy), col, RING_TH + 12, cv2.LINE_AA, SH)
        cv2.line(f, P(mx - dx, my - dy), P(mx + dx, my + dy), col, RING_TH, cv2.LINE_AA, SH)


def render_core(i):
    t = i / FPS
    a, hp, nh = state_at(t)
    done = a >= NR
    f = BG.copy()
    glow = np.zeros_like(f)
    lh = nh - 1
    lh_active = lh >= 0 and not done and int(HITS[lh, 3]) == a
    # ---- rings (outer first), shards of broken rings, shockwaves
    for k in range(NR - 1, a - 1, -1):
        if k == a:
            fl = 0.55 * max(0.0, 1 - (t - HIT_T[lh]) / 0.1) if lh_active else 0.0
            draw_ring(f, glow, k, t, hp, True, fl)
        else:
            draw_ring(f, glow, k, t, HP0[k], False, 0.0)
    for b in range(min(a, NR)):
        dt = t - BRK_T[b]
        if dt < 1.4:
            draw_shards(f, glow, b, dt)
        if dt < 0.35:
            circ(glow, CX, CY, RADII[b] + 560 * dt, (255, 255, 255), int(24 * (1 - dt / 0.35)) + 2)
    # ---- big HP number of the active ring
    if not done:
        dtb = t - BRK_T[a - 1] if a > 0 else 99.0
        if dtb >= 0.3:
            size = int(min(230, max(88, RADII[a] * 0.85)))
            al = min(1.0, (dtb - 0.3) / 0.12) * 0.75
            pop = 1 + 0.3 * max(0.0, 1 - (dtb - 0.3) / 0.2)
            if lh_active:
                pop = max(pop, 1 + 0.12 * max(0.0, 1 - (t - HIT_T[lh]) / 0.12))
            nc = tuple(int(c * 0.65 + 255 * 0.35) for c in RING_COL[a])   # lighter, readable on dark violet
            blit(f, sprite(str(hp), size, nc, cache=False), CX, CY - size * 0.08, al, pop)
            blit(f, sprite("HP", max(28, int(size * 0.3)), nc), CX, CY + size * 0.6, al * 0.9)
    # ---- balls
    xs, ys = FX[i], FY[i]
    vis = np.flatnonzero(~np.isnan(xs))
    sx, sy = CX + xs[vis], CY + ys[vis]
    on = (sx > -30) & (sx < W + 30) & (sy > -30) & (sy < H + 30)
    vis, sx, sy = vis[on], sx[on], sy[on]
    p1 = (FX[i - 1], FY[i - 1]) if i >= 1 else None
    p2 = (FX[i - 2], FY[i - 2]) if i >= 2 else None
    for k, bx, by in zip(vis, sx, sy):
        if p1 is not None and not np.isnan(p1[0][k]):
            ax, ay = CX + p1[0][k], CY + p1[1][k]
            if p2 is not None and not np.isnan(p2[0][k]):
                cv2.line(f, P(CX + p2[0][k], CY + p2[1][k]), P(ax, ay), PAL_D2[k], int(BALL_R * 0.9), cv2.LINE_AA, SH)
            cv2.line(f, P(ax, ay), P(bx, by), PAL_D1[k], int(BALL_R * 1.4), cv2.LINE_AA, SH)
        circ(glow, bx, by, BALL_R + 7, PAL[k])
    for k, bx, by in zip(vis, sx, sy):
        circ(f, bx, by, BALL_R, PAL[k])
        circ(f, bx - BALL_R * 0.28, by - BALL_R * 0.28, BALL_R * 0.42, PAL_HI[k])
    # ---- hit sparks on the ring
    j0 = int(np.searchsorted(HIT_T, t - 0.25, side="left"))
    for j in range(max(j0, nh - 14), nh):
        dt = t - HIT_T[j]
        k = int(HITS[j, 3])
        hx, hy = HITS[j, 1], HITS[j, 2]
        dd = max(1.0, math.hypot(hx, hy))
        circ(glow, CX + hx / dd * RADII[k], CY + hy / dd * RADII[k], 8 + 110 * dt, (255, 255, 255), 4)
    g = cv2.resize(glow, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
    g = cv2.GaussianBlur(g, (0, 0), 3.5)
    g = cv2.resize(g, (W, H), interpolation=cv2.INTER_LINEAR)
    f = cv2.addWeighted(f, 1.0, g, 0.75, 0)
    # ---- popups: "-1" on the first ring explains HP, "+1 BALL" on every spawn
    for j in range(min(nh, HP0[0])):
        dt = t - HIT_T[j]
        if 0 <= dt < 0.55 and t < BRK_T[0]:
            blit(f, sprite("−1", 50, YELLOW), CX + HITS[j, 1] * 0.72, CY + HITS[j, 2] * 0.72 - 70 * dt,
                 1 - dt / 0.55)
    for b in range(min(a, NR - 1)):
        dt = t - BRK_T[b]
        if 0 <= dt < 0.8:
            blit(f, sprite("+1 BALL", 60, YELLOW), CX, CY - 30 - 230 * dt, min(1.0, (0.8 - dt) / 0.3),
                 1 + 0.25 * max(0.0, 1 - dt / 0.15))
    # ---- camera shake on every break, white flash on the last one
    ox = oy = 0.0
    for b in range(min(a, NR)):
        dt = t - BRK_T[b]
        if 0 <= dt < 0.32:
            amp = (5 + 1.3 * b) * (1 - dt / 0.32) * (1.8 if b == NR - 1 else 1.0)
            dx, dy = np.random.default_rng(i * 31 + b).normal(size=2) * amp
            ox, oy = ox + dx, oy + dy
    if ox or oy:
        f = cv2.warpAffine(f, np.float32([[1, 0, ox], [0, 1, oy]]), (W, H), borderMode=cv2.BORDER_REPLICATE)
    if done and t - T_END < 0.3:
        fl = 0.35 * (1 - (t - T_END) / 0.3)
        f = cv2.addWeighted(f, 1 - fl, np.full_like(f, 255), fl, 0)
    # ---- HUD
    blit(f, fit(TITLE, 88, (245, 245, 245), 940), W / 2, 262)
    blit(f, sprite(SUB, 50, GREY), W / 2, 356)
    pa = min(1.0, max(0.0, (6.5 - t) / 0.5))
    if pa > 0:
        blit_row(f, [sprite("Guess the time", 46, YELLOW), emoji("\U0001F447", 50)], W / 2, 428, pa)
    if not done:
        pop = 1.0
        if a > 0 and t - BRK_T[a - 1] < 0.35:
            pop = 1 + 0.35 * (1 - (t - BRK_T[a - 1]) / 0.35)
        s = sprite(f"RINGS LEFT  {NR - a}", 80, counter_col(a))
        pill(f, W / 2, 1420, max(720, s.shape[1] + 120), 180, 0.62)
        blit(f, s, W / 2, 1385, 1.0, pop)
        blit(f, sprite(f"balls {a + 1}  ·  {t:4.1f}s", 44, (170, 170, 185), cache=False), W / 2, 1460)
    else:
        dt = t - T_END
        pill(f, W / 2, 1420, 1020, 200, 0.62)
        blit(f, fit("ALL 10 BROKEN!", 112, YELLOW, 940), W / 2, 1385, min(1.0, dt / 0.2),
             1 + 0.2 * max(0.0, 1 - dt / 0.35))
        blit(f, sprite(f"in {T_END:.1f} seconds", 54), W / 2, 1462, min(1.0, max(0.0, (dt - 0.3) / 0.25)))
        fa = min(1.0, max(0.0, (dt - 1.2) / 0.3))
        if fa > 0:
            s = sprite("Follow for a new one every day", 50)
            pill(f, W / 2, CY, s.shape[1] + 90, 110, 0.88 * fa)
            blit(f, s, W / 2, CY, fa)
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
# "In the Hall of the Mountain King", main theme transposed to A minor; one note per hit
MEL = [69, 71, 72, 74, 76, 72, 76, 75, 71, 75, 74, 70, 74,
       69, 71, 72, 74, 76, 72, 76, 81, 79, 76, 72, 76, 79]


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

    def pop(f0):
        tt = np.arange(int(SR * 0.13)) / SR
        fr = f0 * (1 + 0.8 * (1 - np.exp(-tt * 40)))
        return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-tt * 28) * np.minimum(1, tt / 0.002)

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

    dens = np.searchsorted(HIT_T, HIT_T, side="right") - np.searchsorted(HIT_T, HIT_T - 0.5, side="left")
    for j in range(len(HITS)):
        th, hx, k = HIT_T[j], HITS[j, 1], int(HITS[j, 3])
        m = MEL[j % len(MEL)]
        rate = dens[j] / 0.5
        dec = int(6 + 0.45 * rate)
        g = 0.3 / math.sqrt(1 + 0.08 * rate)
        pan = hx / RADII[k] * 0.7
        add(note(m, dec), th, pan, g)
        if k >= 3:
            add(note(m + 12, dec + 4), th, pan, g * 0.28)
        if k >= 6:
            add(note(m - 12, dec), th, -pan * 0.5, g * 0.4)
    for b in range(min(len(BRK_T), NR - 1)):
        tb = BRK_T[b]
        add(glass(0.8), tb, -0.2, 0.2 + 0.015 * b)
        add(thump(), tb, 0.0, 0.35 + 0.02 * b)
        add(pop(330 * 2 ** (b / 6)), tb + 0.03, 0.0, 0.3)
        for q, m in enumerate((69, 72, 76, 81)):
            add(bell(hz(m), 1.2, 4.0), tb + 0.025 * q, 0.0, 0.08)
    if T_END is not None:
        t0 = BRK_T[NR - 2] if len(BRK_T) >= NR else T_END - 2.5
        rl = max(1.0, min(3.0, T_END - t0))
        tt = np.arange(int(SR * rl)) / SR
        p = tt / rl
        tone = np.sin(2 * np.pi * np.cumsum(220 * 2 ** (2 * p)) / SR) * 0.6
        b, a = butter(2, [800 / (SR / 2), 7000 / (SR / 2)], "band")
        nz = lfilter(b, a, r2.normal(size=len(tt))) * 0.5
        add((tone + nz) * p ** 2.2, T_END - rl, 0.0, 0.3)
        add(glass(), T_END, -0.3, 0.5)
        add(glass(), T_END + 0.02, 0.3, 0.5)
        add(thump(), T_END, 0.0, 0.6)
        for m in (57, 64, 69, 73, 76, 81):  # A major: the minor theme resolves in triumph
            add(bell(hz(m), 3.2, 1.6), T_END + 0.05, 0.0, 0.16)
        tt = np.arange(int(SR * 1.5)) / SR
        add(np.sin(2 * np.pi * 50 * tt) * np.exp(-tt * 3), T_END, 0.0, 0.55)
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
            bt = [round(v[0], 1) for v in r["brk"]]
            print(f"seed {s}: breaks {bt} hits {len(r['hits'])} end {r['t_end'] and round(r['t_end'], 2)}", flush=True)
        return
    load()
    if cmd == "info":
        print("seed", SEED, "t_end", T_END and round(T_END, 2), "dur", round(DUR, 2), "frames", N_FRAMES,
              "hits", len(HITS), "breaks", [round(v, 2) for v in BRK_T])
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
