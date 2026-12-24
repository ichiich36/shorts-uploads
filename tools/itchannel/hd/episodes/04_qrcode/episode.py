"""IT 13: how QR codes work. Mosaic studio on a bright winter morning (scene.py). The wall mosaic is a real code that says LIT WITHIN;
14 of its 44 codewords fall off, exactly what the spare blocks can repair (qr.py), so it still scans in the video.
Voice beats: 0.12 hook | 4.10 three squares | 8.70 bits | 13.92 letters | 18.37 repair | 23.32 read the link."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from props import *
import scene as S
import qr

DURATION = 28.2
B = [0.12, 4.10, 8.70, 13.92, 18.37, 23.32]
CUTS = [4.0, 8.58, 18.25, 25.0]                                        # dissolves: room > phone > tray > room > phone
SPY, SPX = np.nonzero(qr.SPARE & ~qr.HOLE); HO = np.argsort(S.HX + S.HY + np.random.default_rng(2).random(S.NF) * 3)
RANK = np.empty(S.NF); RANK[HO] = np.arange(S.NF) / S.NF


def shot_hook(t):
    there = ~qr.HOLE; there[S.HY, S.HX] |= t < S.T0
    ok = min(1, max(0, (t - 3.05) / .22))
    mood = "scared" if .3 < t < 2.0 else ("happy" if t > 3.05 else "calm")
    return S.room(t, int(206 + 10 * seg(t, 0, 3)), 318, mood, there=there, phone=1.9 < t < 3.05, scan=(t - 2.1) / .9, ok=ok, pile=t)


def shot_squares(t):
    sq = seg(t, 4.75, 4.95) + seg(t, 5.15, 5.35) + seg(t, 5.55, 5.75)
    u = seg(t, 7.0, 8.05); wob = math.sin(t * 1.7) * 2 * (1 - u)
    return S.phone(t, S.view(S.CODE, sq, seg(t, 6.75, 7.0), True), -27 * (1 - u) + wob, 4 * math.sin(t * 1.3) * (1 - u), 8 + 3 * math.sin(t * 1.9) * (1 - u))


def shot_tray(t):
    return S.tray(t, (t - 8.75) / 2.5 * 25, seg(t, 11.72, 11.95), seg(t, 12.74, 12.97),
                  seg(t, 14.55, 14.8) + seg(t, 15.0, 15.25) + seg(t, 15.45, 15.7), (t - 16.1) / .14)


def shot_repair(t):
    glow = np.zeros((25, 25), np.float32); there = ~qr.HOLE
    k = np.clip((t - 18.9 - (SPX + SPY) / 48 * 1.3) / .3, 0, 1); pulse = .85 + .15 * math.sin(t * 6); off = 1 - seg(t, 22.5, 22.9)
    glow[SPY, SPX] = k * pulse * off
    a = t - (21.0 + RANK * 1.35); there[S.HY, S.HX] = a > 0; glow[S.HY, S.HX] = np.where(a > 0, np.clip(1 - (a - .15) / .5, 0, 1), 0)
    w = 22.95 <= t < 24.35; x = 318 + 190 * (min(1, max(0, (t - 22.95) / 1.4)))
    cam = 216 + 176 * seg(t, 22.95, 24.5)
    return S.room(t, int(cam), x, "happy" if 22.35 < t < 22.95 else "calm", (t - 22.95) * 9 if w else None, there=there, glow=glow,
                  phone=t > 24.4 or 18.0 < t < 22.35)


def shot_link(t):
    if t < 26.6:
        th = seg(t, 25.95, 26.35)
    else:
        th = (1 - seg(t, 26.6, 27.0))
    ui = lambda scr, tt: S.pill(scr, min(1, max(0, (tt - 25.3) / .25)), 206, "YOUR-B4NK.XYZ", (214, 24, 70))
    return S.phone(t, S.view(S.FCODE, paper=True), 4 * math.sin(t * .9), 2 * math.sin(t * 1.3), 6, ui, 392, False, th)


SHOTS = [shot_hook, shot_squares, shot_tray, shot_repair, shot_link]
CAPS = [(0, "30% GONE?", None), (4.0, "CORNERS", "1"), (8.58, "BITS", "2"), (13.92, "LETTERS", "3"), (18.25, "REPAIR", "4"), (23.32, "READ LINK", None), (26.62, "DO YOU?", None)]


def frame(t):
    i = sum(t >= c for c in CUTS); out = SHOTS[i](t)
    for j, c in enumerate(CUTS):
        if c - .16 <= t < c + .16:
            a, b = SHOTS[j](t), SHOTS[j + 1](t); m = (t - c + .16) / .32 * 1.001 > BT; out = a; out[m] = b[m]
    s = [c for c in CAPS if t >= c[0]][-1]
    caption(out, s[1], 1, s[2], (255, 120, 170) if s[1] == "READ LINK" else CREAM)
    return np.clip(out, 0, 255).astype(np.uint8)


SFX = [(.45, "put", .6), (.75, "put", .5), (1.05, "thud", .6), (2.1, "soft", .6), (3.08, "chime", .9), (4.85, "pick", .7), (5.25, "pick", .7), (5.65, "pick", .7), (7.9, "put", .6),
       *[(8.95 + i * .4, "put", .4) for i in range(6)], (11.75, "pick", .7), (12.77, "pick", .6), (14.7, "put", .7), (15.15, "put", .7), (15.6, "put", .7), (16.2, "soft", .5),
       (19.0, "soft", .7), (21.1, "pick", .5), (21.5, "pick", .5), (21.9, "pick", .5), (22.45, "chime", .8), (25.35, "pick", .7), (26.65, "thud", .5)]
STEPS = [(23.0, 24.35, .3)]
