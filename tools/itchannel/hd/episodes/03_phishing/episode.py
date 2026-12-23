"""IT 12: spot the fake email. Post room at night (scene.py): the hero holds a magenta fake letter, the close-up on the desk
shows the three checks with a magnifier and a mouse pointer, then the letter goes into the waste basket.
Colour code: cream = real letter, magenta = fake letter, red marks = the trick found.
Voice beats (s): 0.1 hook | 2.49 sender | 7.82 pressure | 12.87 link | 16.87 real website | 20.9 recap + question."""
import math, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from props import *
import scene as S

DURATION = 25.0
B = [0.1, 2.49, 7.82, 12.87, 16.87, 20.9]
PINK = (255, 60, 110)
BOX = {"from": (38, 264, 292, 292), "urgent": (30, 200, 300, 238), "24h": (40, 404, 292, 430), "button": (90, 444, 240, 478)}


def hero_x(t):
    return 430 + 150 * seg(t, 17.3, 19.0)


def cam(t):
    if t < 3:
        return int(230 + 50 * seg(t, 0.2, 2.3))
    return int(min(460, max(0, round(hero_x(t) - 150))))


def room(t):
    hx = hero_x(t)
    walking = 17.3 < t < 19.0
    hold = t < 19.4
    face = 1 if 16.9 < t < 20.4 else -1
    mood = "scared" if t < 2.4 else ("happy" if t > 20.4 else "calm")
    if t < 2.49:
        cap, step = "FAKE EMAIL?", None
    elif t < 20.9:
        cap, step = "REAL SITE", "4"
    else:
        k = int((t - 20.9) / 0.8)
        cap, step = (("SENDER", "1"), ("PRESSURE", "2"), ("THE LINK", "3"))[k] if k < 3 else ("FOOLED?", None)
    out = S.frame(t, cam(t), int(hx), mood, hold, 1.2, cap, step, face, (t - 17.3) * 9 if walking else None)
    if 19.4 <= t < 19.9:                                  # the fake letter drops into the basket
        u = seg(t, 19.4, 19.85); x = int(596 - cam(t)); y = int(470 + 22 * u)
        if 0 <= x - 8 and x + 8 < W:
            out[y - 5:y + 5, x - 8:x + 8] = S.FAKE
    return out


def close(t):
    if t < 7.82:                                          # 1 sender: lens glides to the address, it turns red
        u = seg(t, 2.6, 3.6); mag = (int(150 + 55 * u), int(560 - 279 * u))
        return S.close(t, "SENDER", "1", mag=mag, marks=[(BOX["from"], PINK, seg(t, 4.0, 4.6))])
    if t < 12.87:                                         # 2 pressure: URGENT, then 24H
        u = seg(t, 8.0, 8.8); v = seg(t, 10.2, 11.0)
        mag = (int(205 - 40 * u + 57 * v), int(281 - 62 * u + 202 * v))
        return S.close(t, "PRESSURE", "2", mag=mag, marks=[(BOX["from"], PINK, 1), (BOX["urgent"], PINK, seg(t, 8.9, 9.4)),
                                                              (BOX["24h"], PINK, seg(t, 11.1, 11.6))])
    u = seg(t, 13.0, 14.0)                                # 3 link: pointer hovers, tooltip shows the real address
    cur = (int(300 - 120 * u), int(600 - 130 * u))
    return S.close(t, "THE LINK", "3", marks=[(BOX["from"], PINK, 1), (BOX["urgent"], PINK, 1), (BOX["24h"], PINK, 1),
                                               (BOX["button"], PINK, seg(t, 15.0, 15.5))], cursor=cur, tip=seg(t, 14.3, 14.9))


def frame(t):
    if B[1] - .2 <= t < B[1] + .2 or B[4] - .2 <= t < B[4] + .2:   # Bayer dissolve between room and desk
        a, b = (room(t), close(t)) if t < 10 else (close(t), room(t))
        u = (t - (B[1] - .2 if t < 10 else B[4] - .2)) / .4
        m = u * 1.001 > BT
        out = a.copy(); out[m] = b[m]; return out
    return close(t) if B[1] <= t < B[4] else room(t)


SFX = [(0.3, "soft", .6), (2.6, "pick", .6), (4.0, "put", .5), (8.9, "put", .5), (11.1, "put", .5), (14.3, "pick", .7), (15.0, "put", .6),
       (19.6, "thud", .7), (20.4, "chime", .9)]
STEPS = [(17.3, 19.0, .245)]
