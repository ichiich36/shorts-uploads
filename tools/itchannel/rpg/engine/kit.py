"""Shared RPG kit for IT-channel episodes: sfx cue log, typewriter, stars, sky, HUD, stone walls, hero, puffs, transitions."""
import math
import numpy as np
from px import *
import sprites as S

FPS = 24
EV = []          # (time, sfx-name, volume) collected while rendering
_seen = set()


def sfx(name, t, vol=1.0):
    k = (name, round(t * 48))
    if k not in _seen:
        _seen.add(k)
        EV.append((t, name, vol))


def q8(t):  # time quantised to the 8 fps sprite clock
    return math.floor(t * 8) / 8


def typed(s, t0, t, cps=18, snd="blip"):
    if t < t0:
        return ""
    n = min(len(s), int((t - t0) * cps) + 1)
    for i in range(n):
        if s[i] != " ":
            sfx(snd, t0 + i / cps, 0.6)
    return s[:n]


def ease(s):
    s = min(1, max(0, s))
    return s * s * (3 - 2 * s)


rng = np.random.default_rng(7)
STARS = [(int(rng.integers(0, W)), int(rng.integers(0, 460)), float(rng.random())) for _ in range(110)]


def stars(fb, t, ymax=300, scroll=0):
    tq = q8(t)
    for x, y, p in STARS:
        if y >= ymax:
            continue
        xx = int(x - scroll) % W
        ph = (tq * 0.9 + p * 5.3) % 1.0
        if ph < 0.1:
            fb[y, xx] = CREAM
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if 0 <= xx + dx < W and 0 <= y + dy < H:
                    fb[y + dy, xx + dx] = CYAN
        else:
            fb[y, xx] = CREAM if p > 0.55 else SLATE_L


def sky(fb, y0, y1, ca, cb, top=None):
    top = y0 if top is None else top
    drect(fb, 0, y0, W, y1, ca, cb, lambda yy, xx: (yy - top) / max(1, (y1 - top)))


def hud(fb, msg, t, col=CYAN):
    window(fb, 6, 6, 348, 34)
    if int(t * 4) % 2 == 0:
        rect(fb, 16, 19, 22, 25, EMER_L)
    text(fb, msg, 30, 14, "ss", col)


def line(fb, x0, y0, x1, y1, c):
    x0, y0, x1, y1 = int(x0), int(y0), int(x1), int(y1)
    n = max(abs(x1 - x0), abs(y1 - y0), 1)
    xs = np.round(np.linspace(x0, x1, n + 1)).astype(int)
    ys = np.round(np.linspace(y0, y1, n + 1)).astype(int)
    m = (xs >= 0) & (xs < W) & (ys >= 0) & (ys < H)
    fb[ys[m], xs[m]] = c


def stone(fb, x0, y0, x1, y1, base=SLATE, bw=16, bh=8, ox=0):
    """Stone block wall with stepped shading."""
    rect(fb, x0, y0, x1, y1, base)
    a, b, c, d = max(0, x0), max(0, y0), min(W, x1), min(H, y1)
    if a >= c or b >= d:
        return
    yy, xx = YY[b:d, a:c] - y0, XX[b:d, a:c] - x0 + ox
    row = yy // bh
    off = (row % 2) * (bw // 2)
    mortar = (yy % bh == bh - 1) | ((xx + off) % bw == bw - 1)
    hi = (yy % bh == 0) & ~mortar
    reg = fb[b:d, a:c]
    reg[hi] = SLATE_L if base == SLATE else SLATE
    reg[mortar] = SLATE_D if base == SLATE else INK
    rect(fb, x0, y0, x1, y0 + 1, INK); rect(fb, x0, y0, x0 + 1, y1, INK); rect(fb, x1 - 1, y0, x1, y1, INK)


def crenels(fb, x0, x1, y, h=12, w=14, gap=10, base=SLATE):
    x = x0
    while x + w <= x1:
        stone(fb, x, y - h, x + w, y + 1, base, bw=w, bh=h // 2 + 1)
        x += w + gap


def hero(fb, x, feet, t, running=False, pose=None, flip=False):
    if pose:
        s, dy = S.HERO[pose], 0
    else:
        s, dy = S.hero_frame(t, running)
    y = feet - s.shape[0] + dy
    # glowing satchel: dithered cyan halo
    sx = x + (s.shape[1] - 22 if not flip else 8)
    glow(fb, sx + 6, feet - 18, 14, CYAN, 0.45, only=[NAVY, SLATE, SLATE_D, INK, EMER, EMER_D, SLATE_L])
    blit(fb, s, x, y, flip)
    if running:
        if int(t * 8) % 2 == 0:
            sfx("step", q8(t), 0.35)


def puff(fb, cx, cy, s):
    """Dithered smoke puff, s in 0..1 (life)."""
    if 0 <= s <= 1:
        r = int(6 + 14 * s)
        glow(fb, cx, cy, r, CREAM, 1.3 * (1 - s))



def mos(a, s):
    """SNES-style mosaic: s=0 sharp .. 1 = 20px blocks."""
    return mosaic(a, 1 + int(round(ease(s) * 19)))


def pan_up(top, bottom, s):
    """Integer camera pan: s=0 shows bottom, s=1 shows top (top scene sits above)."""
    p = int(round(ease(s) * H))
    return np.concatenate([top, bottom], axis=0)[H - p:2 * H - p]
