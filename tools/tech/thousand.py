"""Satisfying short: every ball that escapes the spinning ring spawns 2 new ones. 1 ball -> 1,000?

python3 thousand.py scan SEED...       -> first escape + time to 1,000 per seed (GAP / OMEGA via env)
python3 thousand.py info               -> simulate chosen SEED, cache it, print timings
python3 thousand.py stills t...        -> still_XX.png
python3 thousand.py build out.mp4      -> 2 parallel render chunks + audio + 2-pass loudnorm -14 LUFS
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
R = 410.0
RING_TH = 10
BALL_R = 12.0
R_IN = R - RING_TH / 2 - BALL_R      # ball centre limit inside
R_OUT = R + RING_TH / 2 + BALL_R     # ball centre limit outside
GAP_DEG = float(os.environ.get("GAP", 44))
OMEGA = float(os.environ.get("OMEGA", 1.1))
G = 1300.0
VMIN, VMAX = 900.0, 1450.0
SPAWN_V = 900.0
TARGET = 1000
SEED = int(os.environ.get("SEED", 1))
OUTRO = 4.0
XFADE = 0.5
DT = 1 / 1200
MAXID = 2 * TARGET + 16
HALF = math.radians(GAP_DEG) / 2 - math.asin(BALL_R / R)
SH = 4
SC = 1 << SH
YELLOW = (255, 214, 80)
GREY = (200, 200, 212)


# ---------------------------------------------------------------- simulation
def simulate(seed, record=True, tmax=60.0):
    rng = np.random.default_rng(seed)
    phase = rng.random() * 2 * math.pi
    x, y, vx, vy = (np.zeros(MAXID) for _ in range(4))
    st = np.full(MAXID, 2, np.int8)  # 0 inside, 1 free, 2 gone / not born
    n = 0

    def spawn(a):
        nonlocal n
        x[n] = y[n] = 0.0
        vx[n], vy[n] = SPAWN_V * math.cos(a), SPAWN_V * math.sin(a)
        st[n] = 0
        n += 1

    spawn(rng.random() * 2 * math.pi)
    t, nf, inside, t_break = 0.0, 0.0, 1, None
    FX, FY, FS, BF, ESC = [], [], [], [], []
    nb, sx = 0, 0.0
    while True:
        while t >= nf - 1e-9:
            if record:
                fx = np.full(MAXID, np.nan, np.float32)
                fy = fx.copy()
                fx[:n], fy[:n] = x[:n], y[:n]
                FX.append(fx)
                FY.append(fy)
                FS.append(st.copy())
                BF.append((nb, sx))
            nb, sx = 0, 0.0
            nf += 1 / FPS
        if (t_break is not None and t - t_break >= OUTRO) or t > tmax:
            break
        sl = slice(0, n)
        vy[sl] += G * DT
        x[sl] += vx[sl] * DT
        y[sl] += vy[sl] * DT
        t += DT
        if t_break is None:
            ins = np.flatnonzero(st[:n] == 0)
            d = np.hypot(x[ins], y[ins])
            m = d > R_IN
            if m.any():
                idx, dd = ins[m], d[m]
                ang = np.arctan2(y[idx], x[idx])
                diff = (ang - (phase + OMEGA * t) + math.pi) % (2 * math.pi) - math.pi
                ing = np.abs(diff) < HALF
                for i in idx[ing]:
                    st[i] = 1
                    a = rng.random() * 2 * math.pi
                    spawn(a)
                    spawn(a + math.pi)
                    inside += 1
                    ESC.append((t, float(x[i]), float(y[i]), int(i), inside))
                b, db = idx[~ing], dd[~ing]
                if len(b):
                    nx, ny = x[b] / db, y[b] / db
                    vn = vx[b] * nx + vy[b] * ny
                    out = vn > 0
                    k = 2 * np.where(out, vn, 0.0)
                    nvx, nvy = vx[b] - k * nx, vy[b] - k * ny
                    kick = 25 * math.sin(t * 7.3)
                    nvx += np.where(out, -ny * kick, 0.0)
                    nvy += np.where(out, nx * kick, 0.0)
                    sp = np.maximum(np.hypot(nvx, nvy), 1e-9)
                    sc = np.where(out, np.clip(sp, VMIN, VMAX) / sp, 1.0)
                    vx[b], vy[b] = nvx * sc, nvy * sc
                    x[b], y[b] = nx * R_IN, ny * R_IN
                    nb += int(out.sum())
                    sx += float(x[b][out].sum())
                if inside >= TARGET:
                    t_break = t
                    if not record:
                        break
                    ins = np.flatnonzero(st[:n] == 0)
                    d = np.maximum(np.hypot(x[ins], y[ins]), 1.0)
                    vx[ins] += x[ins] / d * 520 + rng.normal(size=len(ins)) * 120
                    vy[ins] += y[ins] / d * 520 - 300 + rng.normal(size=len(ins)) * 120
                    st[ins] = 1
            if t_break is None:
                fr = np.flatnonzero(st[:n] == 1)
                if len(fr):
                    d = np.maximum(np.hypot(x[fr], y[fr]), 1e-9)
                    vn = (vx[fr] * x[fr] + vy[fr] * y[fr]) / d
                    m = (d < R_OUT) & (d > R_IN) & (vn < 0)
                    if m.any():
                        j, dj, vj = fr[m], d[m], vn[m]
                        nx, ny = x[j] / dj, y[j] / dj
                        vx[j] -= 2 * vj * nx
                        vy[j] -= 2 * vj * ny
                        x[j], y[j] = nx * R_OUT, ny * R_OUT
        fr = np.flatnonzero(st[:n] == 1)
        if len(fr):
            gone = (y[fr] > H - CY + 60) | (np.abs(x[fr]) > W / 2 + 60)
            st[fr[gone]] = 2
    return dict(phase=phase, t_break=t_break, esc=ESC, fx=FX, fy=FY, fs=FS, bf=BF)


CACHE = f"_sim_{SEED}_{GAP_DEG:g}_{OMEGA:g}.npz"
PHASE = T_BREAK = None
FX = FY = FS = BF = ESC = ESC_T = None
N_FRAMES = 0
DUR = 0.0


def load():
    global PHASE, T_BREAK, FX, FY, FS, BF, ESC, ESC_T, N_FRAMES, DUR
    if not os.path.exists(CACHE):
        s = simulate(SEED)
        np.savez(CACHE, fx=np.array(s["fx"]), fy=np.array(s["fy"]), fs=np.array(s["fs"]),
                 bf=np.array(s["bf"], np.float64), esc=np.array(s["esc"], np.float64),
                 meta=np.array([s["phase"], s["t_break"] if s["t_break"] is not None else -1.0]))
    z = np.load(CACHE)
    FX, FY, FS, BF, ESC = z["fx"], z["fy"], z["fs"], z["bf"], z["esc"]
    PHASE, tb = float(z["meta"][0]), float(z["meta"][1])
    T_BREAK = tb if tb >= 0 else None
    ESC_T = ESC[:, 0] if len(ESC) else np.zeros(0)
    N_FRAMES = len(FX)
    DUR = N_FRAMES / FPS


def count_at(t):
    return min(TARGET, 1 + int(np.searchsorted(ESC_T, t, side="right")))


# ---------------------------------------------------------------- drawing
def hue_col(h, s=0.72, v=1.0):
    r, g, b = colorsys.hsv_to_rgb(h % 1.0, s, v)
    return (int(r * 255), int(g * 255), int(b * 255))


PAL = [(255, 255, 255)] + [hue_col(k * 0.618034) for k in range(1, MAXID)]
PAL_D1 = [tuple(int(c * 0.42) for c in p) for p in PAL]
PAL_D2 = [tuple(int(c * 0.2) for c in p) for p in PAL]
PAL_HI = [tuple(min(255, int(c * 0.45 + 150)) for c in p) for p in PAL]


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
    """Dark rounded backdrop (blended only inside its bounding box)."""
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
SHARDS = None


def shards():
    global SHARDS
    if SHARDS is None:
        r2 = np.random.default_rng(100)
        gc = PHASE + OMEGA * T_BREAK
        g2 = math.radians(GAP_DEG) / 2
        span = 2 * math.pi - 2 * g2
        n = 44
        SHARDS = []
        for j in range(n):
            a = gc + g2 + span * (j + 0.5) / n
            sp = 300 + 420 * r2.random()
            SHARDS.append(dict(a=a, len=span / n * 0.8, col=ring_col(j / n), rot=r2.normal() * 9,
                               vx=math.cos(a) * sp + r2.normal() * 120, vy=math.sin(a) * sp - 260 + r2.normal() * 120))
    return SHARDS


def ring_col(u, t=0.0):
    return hue_col(0.55 + 0.85 * u + 0.05 * t, 0.75)


MILESTONES = (10, 100, 250, 500, 750)


def counter_col(cnt):
    lg = math.log(max(1, cnt)) / math.log(TARGET)
    return hue_col(0.52 - 0.52 * lg, 0.6)


def render_core(i):
    t = i / FPS
    cnt = count_at(t)
    broken = T_BREAK is not None and t >= T_BREAK
    f = BG.copy()
    glow = np.zeros_like(f)
    # ---- ring (with strain jitter near the goal) or shards
    if not broken:
        strain = (cnt / TARGET) ** 4
        jx = jy = 0.0
        if strain > 0.02:
            jx, jy = np.random.default_rng(i).normal(size=2) * 7 * strain
        gc = PHASE + OMEGA * t
        g2 = math.radians(GAP_DEG) / 2
        span = 2 * math.pi - 2 * g2
        ns = 60
        for j in range(ns):
            a1 = gc + g2 + span * j / ns
            a2 = gc + g2 + span * (j + 1) / ns + 0.004
            col = ring_col(j / ns, t)
            arc(glow, CX + jx, CY + jy, R, a1, a2, col, RING_TH + 18)
            arc(f, CX + jx, CY + jy, R, a1, a2, col, RING_TH)
        for a in (gc + g2, gc - g2):
            circ(f, CX + jx + math.cos(a) * R, CY + jy + math.sin(a) * R, RING_TH * 0.75, (255, 255, 255))
    else:
        dt = t - T_BREAK
        if dt < 1.8:
            al = max(0.0, 1 - dt / 1.8)
            for p in shards():
                col = tuple(int(c * al) for c in p["col"])
                mx = CX + math.cos(p["a"]) * R + p["vx"] * dt
                my = CY + math.sin(p["a"]) * R + p["vy"] * dt + 0.5 * G * dt * dt
                ang = p["a"] + math.pi / 2 + p["rot"] * dt
                hl = p["len"] * R / 2
                dx, dy = math.cos(ang) * hl, math.sin(ang) * hl
                cv2.line(f, P(mx - dx, my - dy), P(mx + dx, my + dy), col, RING_TH, cv2.LINE_AA, SH)
                cv2.line(glow, P(mx - dx, my - dy), P(mx + dx, my + dy), col, RING_TH + 14, cv2.LINE_AA, SH)
        if dt < 0.35:
            circ(glow, CX, CY, R + 500 * dt, (255, 255, 255), int(30 * (1 - dt / 0.35)) + 2)
    # ---- balls
    xs, ys, ss = FX[i], FY[i], FS[i]
    vis = np.flatnonzero((ss < 2) & ~np.isnan(xs))
    sx = sy = np.zeros(0)
    if len(vis):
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
    # ---- escape + spawn flashes, "+2" for the first escapes
    if len(ESC):
        j1 = int(np.searchsorted(ESC_T, t, side="right"))
        j0 = int(np.searchsorted(ESC_T, t - 0.3, side="left"))
        for j in range(max(j0, j1 - 8), j1):
            te, ex, ey = ESC[j][0], ESC[j][1], ESC[j][2]
            dt = t - te
            circ(glow, CX + ex, CY + ey, 16 + 140 * dt, (255, 255, 255), 4)
        if j1 > j0 and not broken:
            dt = t - ESC_T[j1 - 1]
            circ(glow, CX, CY, 12 + 160 * dt, (255, 255, 255), 5)
        for j in range(min(8, j1)):
            dt = t - ESC_T[j]
            if 0 <= dt < 0.9:
                blit(f, sprite("+2", 72, YELLOW), CX, CY - 60 - 110 * dt, 1 - dt / 0.9)
    g = cv2.resize(glow, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
    g = cv2.GaussianBlur(g, (0, 0), 3.5)
    g = cv2.resize(g, (W, H), interpolation=cv2.INTER_LINEAR)
    f = cv2.addWeighted(f, 1.0, g, 0.75, 0)
    # ---- HUD
    blit(f, sprite(TITLE, 88), W / 2, 262)
    blit(f, sprite("Every escape = 2 new balls", 52, GREY), W / 2, 356)
    pa = min(1.0, max(0.0, (6.5 - t) / 0.5))
    if pa > 0:
        blit_row(f, [sprite("Guess the time", 46, YELLOW), emoji("\U0001F447", 50)], W / 2, 428, pa)
    if not broken:
        pop = 1.0
        for ms in MILESTONES:
            j = ms - 2  # index of the escape that makes `ms`
            if 0 <= j < len(ESC_T):
                dt = t - ESC_T[j]
                if 0 <= dt < 0.35:
                    pop = max(pop, 1 + 0.35 * (1 - dt / 0.35))
        if cnt < 30 and cnt > 1:
            dt = t - ESC_T[cnt - 2]
            pop = max(pop, 1 + 0.18 * max(0.0, 1 - dt / 0.25))
        pill(f, W / 2, 1420, 720, 180, 0.62)
        blit(f, sprite(f"BALLS  {cnt:,}", 80, counter_col(cnt), cache=cnt < 60), W / 2, 1385, 1.0, pop)
        blit(f, sprite(f"goal 1,000  ·  {t:4.1f}s", 44, (170, 170, 185), cache=False), W / 2, 1460)
    else:
        dt = t - T_BREAK
        k = min(1.0, dt / 0.2)
        pill(f, W / 2, 1420, 1020, 200, 0.62)
        pop = 1 + 0.2 * max(0.0, 1 - dt / 0.35)
        blit(f, sprite("1,000 BALLS!", 124, YELLOW), W / 2, 1385, k, pop)
        blit(f, sprite(f"in {T_BREAK:.1f} seconds", 54), W / 2, 1462, min(1.0, max(0.0, (dt - 0.3) / 0.25)))
        fa = min(1.0, max(0.0, (dt - 1.2) / 0.3))
        if fa > 0:
            s = sprite("Follow for a new one every day", 50)
            pill(f, W / 2, CY, s.shape[1] + 90, 110, 0.88 * fa)
            blit(f, s, W / 2, CY, fa)
    return f


def _has_arrow():
    try:
        from fontTools.ttLib import TTFont
        return 0x2192 in TTFont("/usr/share/fonts/truetype/noto/NotoSans-Black.ttf").getBestCmap()
    except Exception:
        return False


TITLE = "1 BALL → 1,000?" if _has_arrow() else "1 BALL TO 1,000?"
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
PENTA = [0, 2, 4, 7, 9]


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

    bells = {}

    def ping(m):
        if m not in bells:
            bells[m] = bell(hz(m), 0.7, 7.0)
        return bells[m]

    def pop(f0):
        tt = np.arange(int(SR * 0.13)) / SR
        fr = f0 * (1 + 0.8 * (1 - np.exp(-tt * 40)))
        return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-tt * 28) * np.minimum(1, tt / 0.002)

    def glass():
        tt = np.arange(int(SR * 1.1)) / SR
        b, a = butter(2, [3000 / (SR / 2), 12000 / (SR / 2)], "band")
        s = lfilter(b, a, r2.normal(size=len(tt))) * np.exp(-tt * 9) * 1.6
        for _ in range(26):
            t0 = r2.random() ** 2 * 0.6
            i0, ln = int(t0 * SR), int(0.012 * SR)
            fr = 2500 + 7000 * r2.random()
            s[i0:i0 + ln] += np.sin(2 * np.pi * fr * np.arange(ln) / SR) * np.exp(-np.arange(ln) / SR * 300) * 0.5 * (1 - t0)
        for fr in (2637, 3520, 4186, 5274):
            s += 0.18 * np.sin(2 * np.pi * fr * (1 + 0.003 * r2.normal()) * tt) * np.exp(-tt * (5 + 6 * r2.random()))
        return s

    def thump():
        tt = np.arange(int(SR * 0.5)) / SR
        return np.sin(2 * np.pi * (70 + 60 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 9)

    t_stop = T_BREAK if T_BREAK is not None else DUR
    for fi, (nb, sx) in enumerate(BF):
        t0 = fi / FPS
        if nb <= 0 or t0 > t_stop:
            continue
        nb = int(nb)
        k = min(3, nb)
        g = 0.26 / math.sqrt(k) * (1 + 0.3 * math.log10(nb))
        pan = sx / nb / R * 0.8
        for _ in range(k):
            m = 72 + 12 * int(r2.integers(0, 2)) + PENTA[int(r2.integers(0, 5))]
            add(ping(m), t0 + r2.random() / FPS, pan + r2.normal() * 0.2, g)
    last_f, per_f = -1, 0
    for (te, ex, ey, _, cnt) in ESC:
        fi = int(te * FPS)
        if fi != last_f:
            last_f, per_f = fi, 0
        per_f += 1
        if per_f > 2:
            continue
        lg = math.log(cnt) / math.log(TARGET)
        add(pop(330 * 2 ** (2.2 * lg)), te, ex / R * 0.8, 0.32 if cnt < 20 else 0.2)
    for ms in MILESTONES:
        if ms - 2 < len(ESC_T):
            te = ESC_T[ms - 2]
            for m in (76, 79, 84):
                add(bell(hz(m), 1.6, 3.5), te, 0.0, 0.13)
    if T_BREAK is not None:
        rl = 2.8
        tt = np.arange(int(SR * rl)) / SR
        p = tt / rl
        tone = np.sin(2 * np.pi * np.cumsum(220 * 2 ** (2 * p)) / SR) * 0.6
        b, a = butter(2, [800 / (SR / 2), 7000 / (SR / 2)], "band")
        nz = lfilter(b, a, r2.normal(size=len(tt))) * 0.5
        add((tone + nz) * p ** 2.2, T_BREAK - rl, 0.0, 0.32)
        add(glass(), T_BREAK, -0.3, 0.5)
        add(glass(), T_BREAK + 0.02, 0.3, 0.5)
        add(thump(), T_BREAK, 0.0, 0.6)
        for m in (60, 67, 72, 76, 79, 84):
            add(bell(hz(m), 3.2, 1.6), T_BREAK + 0.05, 0.0, 0.16)
        tt = np.arange(int(SR * 1.5)) / SR
        add(np.sin(2 * np.pi * 50 * tt) * np.exp(-tt * 3), T_BREAK, 0.0, 0.55)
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
            e = r["esc"]
            first = [round(v[0], 2) for v in e[:3]]
            n10 = round(e[8][0], 2) if len(e) > 8 else None
            n100 = round(e[98][0], 2) if len(e) > 98 else None
            tb = r["t_break"] and round(r["t_break"], 2)
            print(f"seed {s} gap {GAP_DEG:g} omega {OMEGA:g}: first {first} n10 {n10} n100 {n100} t1000 {tb}", flush=True)
        return
    load()
    if cmd == "info":
        print("seed", SEED, "t_break", T_BREAK and round(T_BREAK, 2), "dur", round(DUR, 2), "frames", N_FRAMES,
              "escapes", len(ESC), "title", TITLE)
        for ms in (2, 10, 50, 100, 250, 500, 1000):
            if ms - 2 < len(ESC_T):
                print(f"  {ms:5d} balls at {ESC_T[ms - 2]:6.2f}s")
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
