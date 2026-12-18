"""IT 07: How Git saves your work, told as a 16-bit RPG quest. 30 s, same engine as Browser Quest (IT 04).
Beats (voice placed on the beat starts 0.15 / 5 / 10 / 15 / 20 / 25 s, so design time = video time):
save crystal + 40-char fingerprint (hook) -> stage 3 files into the bag (git add) -> commit seals it, stamps id + parent
-> chain of saves, hero jumps back to v1 (checkout) -> branch IDEA splits off MAIN -> merge back, QUEST CLEAR, question.
python3 render.py episodes/07_git && python3 audio.py episodes/07_git 1.0
"""
import math
import numpy as np
from kit import *
import sprites as S

TITLE = "How Git saves your work"

FULL = "E83C5163316F89BFBDE7D9AB23CA2E25604AF290"  # 40 hex chars (SHA-1)
IDS = ["E83C516", "9B1E04D", "3F2A9C1", "C47D2B8"]


def lerp(a, b, u):
    return a + (b - a) * u


def ctext(fb, s, cx, y, f="ps", c=CREAM, shadow=INK):
    text(fb, s, cx - tw(s, f) // 2, y, f, c, shadow)


def parchment(fb, x0, y0, x1, y1):
    drect(fb, x0, y0, x1, y1, AMBER, AMBER_D, lambda yy, xx: np.clip(np.abs(xx - (x0 + x1) / 2) / ((x1 - x0) / 2) * 1.2 - 0.55, 0, 1))
    rect(fb, x0, y0, x1, y0 + 1, INK); rect(fb, x0, y1 - 1, x1, y1, INK)
    rect(fb, x0, y0, x0 + 1, y1, INK); rect(fb, x1 - 1, y0, x1, y1, INK)


def crystal(fb, cx, cy, t, s=1.0, col=CYAN, hot=0.0, base=True):
    """Floating save-point crystal: stepped diamond, 3-tone shading, dithered halo, stone pedestal."""
    glow(fb, cx, cy, int(34 * s + 26 * hot), col, 0.5 + 0.6 * hot, only=[INK, NAVY, SLATE_D, SLATE, SLATE_L, EMER_D])
    bob = (int(t * 8) % 4 in (1, 2)) * 2
    h = int(22 * s); w = int(13 * s)
    y0 = cy - h - bob
    light, dark = (CREAM, CYAN_D) if col == CYAN else (CREAM, GOLD_D) if col == GOLD else (CREAM, MAG_D)
    for k in range(2 * h + 1):
        y = y0 + k
        half = int(w * (1 - abs(k - h) / h))
        if half <= 0:
            continue
        rect(fb, cx - half - 1, y, cx + half + 1, y + 1, INK)
        rect(fb, cx - half, y, cx + half, y + 1, col)
        rect(fb, cx, y, cx + half, y + 1, dark)
        if k < h:
            rect(fb, cx - half // 2 - 1, y, cx - half // 2 + 1, y + 1, light)
    if base:
        rect(fb, cx - 14, cy + h + 6, cx + 14, cy + h + 14, SLATE)
        rect(fb, cx - 14, cy + h + 6, cx + 14, cy + h + 7, SLATE_L)
        rect(fb, cx - 15, cy + h + 14, cx + 15, cy + h + 15, INK)


def night(fb, t, ground=470):
    sky(fb, 0, ground, INK, NAVY)
    stars(fb, t, ground - 10)
    stone(fb, -2, ground, W + 2, H, SLATE, 20, 10)
    rect(fb, 0, ground, W, ground + 1, INK)


def chain(fb, x0, y0, x1, y1, u, col=SLATE_L):
    """Chain of little links drawn from (x0,y0) towards (x1,y1), u = 0..1 progress."""
    n = max(1, int(math.hypot(x1 - x0, y1 - y0) / 8))
    for k in range(int(n * u)):
        x = int(lerp(x0, x1, (k + 0.5) / n)); y = int(lerp(y0, y1, (k + 0.5) / n))
        if k % 2 == 0:
            rect(fb, x - 3, y - 2, x + 3, y + 2, INK); rect(fb, x - 2, y - 1, x + 2, y + 1, col)
        else:
            rect(fb, x - 2, y - 3, x + 2, y + 3, INK); rect(fb, x - 1, y - 2, x + 1, y + 2, col)


def flag(fb, x, y, label, col):
    rect(fb, x, y, x + 2, y + 34, AMBER_D); rect(fb, x + 2, y, x + 3, y + 34, INK)
    wdt = tw(label, "ssb") + 12
    rect(fb, x + 3, y, x + 3 + wdt, y + 20, INK)
    rect(fb, x + 4, y + 1, x + 2 + wdt, y + 19, col)
    text(fb, label, x + 9, y + 2, "ssb", INK if col in (GOLD, CYAN, CREAM) else CREAM, None)


# ============ BEAT 1: the hook, a save point with a 40-char fingerprint (0 - 5) ============
def hook(t):
    fb = new(INK)
    night(fb, t, 500)
    crystal(fb, 220, 440, t, 1.4, CYAN, hot=max(0, 1 - t * 2) + (0.6 if 3.4 <= t < 3.7 else 0))
    hero(fb, 70, 500, t, pose="up" if 3.4 <= t < 4.2 else None)
    sfx("ding", 0.0, 0.9)
    # fingerprint parchment, visible from frame 1, the 40 chars run in fast
    parchment(fb, 24, 96, 336, 214)
    text(fb, "SAVE ID", 36, 104, "ssb", AMBER_D, None)
    shown = FULL[:16] + typed(FULL[16:], 0.05, t, 30, "type")
    for r in range(4):
        part = shown[r * 10:(r + 1) * 10]
        if part:
            text(fb, " ".join(part[i:i + 2] for i in range(0, len(part), 2)), 40, 128 + r * 20, "ssb", INK, None)
    if t >= 1.7:
        k = min(1, (t - 1.7) / 0.25)
        window(fb, 60, 222, 240, 50, MAG, MAG_D)
        text(fb, "40", 78, 236, "ps", CREAM)
        text(fb, "CHARACTERS", 136, 240, "ssb", GOLD, INK)
        sfx("stamp", 1.7, 0.9)
        if k < 1:
            fb = np.roll(fb, 2, axis=0)
    if t >= 2.6:
        window(fb, 24, 282, 312, 50)
        ctext(fb, "CODE NEVER", 180, 296, "ps", CREAM)
        sfx("open", 2.6, 0.6)
    if t >= 3.2:
        window(fb, 24, 332, 312, 50)
        ctext(fb, "GETS LOST", 180, 346, "ps", CYAN)
        sfx("item", 3.4, 0.8)
    hud(fb, "GIT SAVE ID = 40 HEX CHARS", t)
    return fb


# ============ BEAT 2: stage the files into the bag (5 - 10) ============
FILES = [("INDEX.HTML", 60, 5.5), ("APP.JS", 160, 6.4), ("STYLE.CSS", 262, 7.3)]


def stage(t):
    fb = new(INK)
    stone(fb, -2, 0, W + 2, 470, SLATE_D, 24, 12)
    dover(fb, 0, 0, W, 470, INK, lambda yy, xx: np.clip(np.hypot(yy - 330, xx - 180) / 300 - 0.25, 0, 1), only=[SLATE_D, SLATE, INK])
    stone(fb, -2, 470, W + 2, H, SLATE, 20, 10)
    rect(fb, 0, 470, W, 471, INK)
    hx = 140
    hero(fb, hx, 470, t)
    bagx, bagy = hx + 34, 448
    n_in = 0
    for name, fx, t0 in FILES:
        if t < t0:  # file lies on a little stand, glowing amber = changed
            glow(fb, fx, 400, 22, AMBER, 0.6, only=[INK, SLATE_D, SLATE])
            blit(fb, S.SCROLL, fx - 7, 392)
            ctext(fb, name, fx, 368, "ss", AMBER, INK)
        elif t < t0 + 0.6:
            u = ease((t - t0) / 0.6)
            x = int(lerp(fx - 7, bagx - 7, u)); y = int(lerp(392, bagy - 10, u) - 70 * math.sin(math.pi * u))
            blit(fb, S.SCROLL, x, y)
            sfx("toss", t0, 0.6)
        else:
            n_in += 1
            sfx("item", t0 + 0.6, 0.7)
    if n_in:
        glow(fb, bagx, bagy, 16 + 6 * n_in, CYAN, 0.9, only=[INK, SLATE_D, SLATE, NAVY, EMER, EMER_D, SLATE_L])
    window(fb, 24, 70, 312, 120)
    text(fb, typed("> GIT ADD", 5.1, t, 16), 40, 88, "ps", CYAN)
    text(fb, "STAGED", 40, 132, "ssb", SLATE_L, None)
    ctext(fb, f"{n_in}/3", 250, 130, "ps", GOLD if n_in == 3 else CREAM)
    if t >= 8.4:
        window(fb, 24, 200, 312, 52, EMER, EMER_D)
        ctext(fb, "BAG PACKED", 180, 215, "ps", CREAM)
        sfx("ding", 8.4, 0.8)
    hud(fb, "STAGING AREA" if n_in < 3 else "READY TO SAVE", t)
    return fb


# ============ BEAT 3: commit seals the bag, stamps id + parent (10 - 15) ============
def commit(t):
    fb = new(INK)
    night(fb, t, 500)
    hot = 1.2 if 10.8 <= t < 11.4 else 0.2
    crystal(fb, 180, 400, t, 1.6, CYAN, hot=hot)
    hero(fb, 60, 500, t, pose="up" if t >= 10.2 and t < 11.0 else None)
    if 10.2 <= t < 10.8:
        u = ease((t - 10.2) / 0.6)
        x = int(lerp(110, 172, u)); y = int(lerp(460, 380, u) - 60 * math.sin(math.pi * u))
        glow(fb, x + 7, y + 4, 14, CYAN, 1.0)
        blit(fb, S.SCROLL, x, y)
        sfx("toss", 10.2, 0.7)
    if 10.8 <= t < 11.2:
        puff(fb, 180, 380, (t - 10.8) / 0.4)
        sfx("poof", 10.8, 0.8)
    window(fb, 24, 60, 312, 60)
    text(fb, typed("> GIT COMMIT", 10.1, t, 16), 40, 78, "ps", CYAN)
    if t >= 11.2:
        s = (t - 11.2) * 24
        py = 136 + (0 if s >= 3 else -int((3 - s) * 30))
        parchment(fb, 24, py, 336, py + 120)
        text(fb, "COMMIT", 40, py + 12, "ssb", AMBER_D, None)
        ctext(fb, IDS[2], 180, py + 38, "ps", INK, None)
        sfx("stamp", 11.35, 1.0)
        if 3 <= s < 7:
            fb = np.roll(fb, 2 if int(s) % 2 == 0 else -2, axis=0)
        if t >= 12.3:
            text(fb, "PARENT", 40, py + 72, "ssb", AMBER_D, None)
            text(fb, IDS[1], 150, py + 68, "ps", MAG_D, None)
            sfx("lock", 12.3, 0.8)
    if t >= 13.4:
        window(fb, 230, 300, 106, 46, EMER, EMER_D)
        ctext(fb, "SAVED", 283, 314, "ssb", CREAM, INK)
        sfx("ding", 13.4, 0.8)
    hud(fb, "COMMIT = SNAPSHOT + PARENT", t)
    return fb


# ============ BEAT 4: the chain of saves, jump back to v1 (15 - 20) ============
XS = [44, 120, 196, 272]


def history(t):
    fb = new(INK)
    night(fb, t, 470)
    for i, x in enumerate(XS):
        ti = 15.1 + i * 0.35
        if t < ti:
            continue
        if i > 0:
            chain(fb, XS[i - 1] + 14, 290, x - 14, 290, min(1, (t - ti) / 0.3))
            sfx("lock", ti, 0.5)
        sel = i == 0 and t >= 18.1
        crystal(fb, x, 290, t, 1.0, GOLD if sel else CYAN, hot=0.9 if sel else 0.0, base=False)
        ctext(fb, f"V{i + 1}", x, 328, "ssb", GOLD if sel else CREAM, INK)
    ctext(fb, "OLD", 44, 352, "ss", SLATE_L, None)
    ctext(fb, "NEW", 272, 352, "ss", SLATE_L, None)
    # hero dashes back from the newest save to the first one
    if t < 16.6:
        hx = 250
        hero(fb, hx, 470, t)
    else:
        u = ease((t - 16.6) / 1.3)
        hx = int(lerp(250, 24, u))
        hero(fb, hx, 470, t, running=u < 1, flip=u < 1)
        if u < 1:
            sfx("dash", 16.6, 0.7)
    window(fb, 24, 70, 312, 60)
    text(fb, typed("> GIT LOG", 15.1, t, 16), 40, 88, "ps", CYAN)
    if t >= 18.1:
        window(fb, 24, 140, 312, 52, GOLD_D, AMBER_D)
        ctext(fb, "BACK TO V1", 180, 155, "ps", CREAM)
        sfx("item", 18.1, 0.9)
    hud(fb, "CHECKOUT " + IDS[0] if t >= 18.1 else "EVERY SAVE LINKS TO THE LAST", t)
    return fb


# ============ BEAT 5: a branch is just a label (20 - 25) ============
MAIN_Y, SIDE_Y = 390, 280
MAINX = [40, 120, 200]
SIDEX = [200, 270]


def branch(t):
    fb = new(INK)
    night(fb, t, 470)
    for i, x in enumerate(MAINX):
        if i:
            chain(fb, MAINX[i - 1] + 12, MAIN_Y, x - 12, MAIN_Y, 1)
        crystal(fb, x, MAIN_Y, t, 0.8, CYAN, base=False)
    flag(fb, MAINX[-1] - 2, MAIN_Y + 26, "MAIN", CYAN)
    sfx("unfurl", 20.2, 0.5)
    if t >= 20.9:
        u = min(1, (t - 20.9) / 0.5)
        chain(fb, MAINX[1] + 10, MAIN_Y - 12, SIDEX[0] - 10, SIDE_Y + 12, u, MAG)
        sfx("snap", 20.9, 0.7)
        if u >= 1:
            crystal(fb, SIDEX[0], SIDE_Y, t, 0.8, MAG, hot=0.5 if t < 21.8 else 0.0, base=False)
    if t >= 22.0:
        chain(fb, SIDEX[0] + 12, SIDE_Y, SIDEX[1] - 12, SIDE_Y, min(1, (t - 22.0) / 0.3), MAG)
        crystal(fb, SIDEX[1], SIDE_Y, t, 0.8, MAG, hot=0.5 if t < 22.6 else 0.0, base=False)
        sfx("lock", 22.0, 0.6)
    if t >= 21.4:
        fx = SIDEX[0] - 2 if t < 22.0 else SIDEX[1] - 2
        flag(fb, fx, SIDE_Y - 62, "IDEA", MAG)
        sfx("unfurl", 21.4, 0.7)
    # hero walks onto the side path
    hx = int(lerp(20, 120, ease((t - 20.0) / 1.2)))
    hero(fb, hx, 470, t, running=t < 21.2)
    window(fb, 24, 70, 312, 60)
    text(fb, typed("> GIT BRANCH", 20.1, t, 16), 40, 88, "ps", CYAN)
    if t >= 23.2:
        window(fb, 24, 140, 312, 52, EMER, EMER_D)
        ctext(fb, "MAIN IS SAFE", 180, 155, "ps", CREAM)
        sfx("ding", 23.2, 0.8)
    hud(fb, "BRANCH = LABEL ON A SAVE", t)
    return fb


# ============ BEAT 6: merge back, QUEST CLEAR, question (25 - 30) ============
def merge(t):
    fb = new(INK)
    night(fb, t, 470)
    for i, x in enumerate(MAINX):
        if i:
            chain(fb, MAINX[i - 1] + 12, MAIN_Y, x - 12, MAIN_Y, 1)
        crystal(fb, x, MAIN_Y, t, 0.8, CYAN, base=False)
    chain(fb, MAINX[1] + 10, MAIN_Y - 12, SIDEX[0] - 10, SIDE_Y + 12, 1, MAG)
    crystal(fb, SIDEX[0], SIDE_Y, t, 0.8, MAG, base=False)
    chain(fb, SIDEX[0] + 12, SIDE_Y, SIDEX[1] - 12, SIDE_Y, 1, MAG)
    crystal(fb, SIDEX[1], SIDE_Y, t, 0.8, MAG, base=False)
    mx = 280
    if t >= 25.3:
        u = min(1, (t - 25.3) / 0.4)
        chain(fb, MAINX[-1] + 12, MAIN_Y, mx - 12, MAIN_Y, u)
        chain(fb, SIDEX[1], SIDE_Y + 14, mx, MAIN_Y - 16, u, MAG)
        sfx("snap", 25.3, 0.8)
    if t >= 25.8:
        crystal(fb, mx, MAIN_Y, t, 1.0, GOLD, hot=1.0 if t < 26.4 else 0.4, base=False)
        flag(fb, mx - 2, MAIN_Y + 30, "MAIN", CYAN)
        sfx("ding", 25.8, 0.9)
    else:
        flag(fb, MAINX[-1] - 2, MAIN_Y + 26, "MAIN", CYAN)
    hero(fb, 40, 470, t, pose="up" if t >= 25.8 else None)
    window(fb, 24, 70, 312, 60)
    text(fb, typed("> GIT MERGE", 25.1, t, 16), 40, 88, "ps", CYAN)
    if t >= 26.4:
        qy = 140
        window(fb, 24, qy, 312, 96)
        text(fb, "QUEST:", 40, qy + 14, "ps", CREAM)
        text(fb, "SAVE CODE", 40, qy + 54, "ps", CYAN)
        if t >= 26.9:
            flash = t - 26.9 < 3 / 24
            window(fb, 184, qy + 6, 146, 42, GOLD if flash else AMBER_D, GOLD if flash else AMBER)
            text(fb, "CLEAR", 197, qy + 16, "ps", INK if flash else CREAM)
            sfx("fanfare", 26.9, 1.0)
    if t >= 27.8:
        window(fb, 24, 496, 312, 60, MAG, MAG_D)
        ctext(fb, "NEXT QUEST?", 180, 514, "ps", CREAM)
        blink_arrow(fb, 316, 538, t)
        sfx("open", 27.8, 0.7)
    hud(fb, "MERGED INTO MAIN", t)
    return fb


CUTS = [(0.0, hook), (5.0, stage), (10.0, commit), (15.0, history), (20.0, branch), (25.0, merge)]


def frame(t):
    for i, (t0, fn) in enumerate(CUTS):
        t1 = CUTS[i + 1][0] if i + 1 < len(CUTS) else 99
        if t < t1:
            break
    if i + 1 < len(CUTS) and t > t1 - 0.2:
        sfx("mosaic", t1 - 0.2, 0.5)
        return mosaic(fn(t), 1 + int(round(ease((t - (t1 - 0.2)) / 0.2) * 19)))
    if i > 0 and t < t0 + 0.2:
        return mosaic(fn(t), 1 + int(round(ease(1 - (t - t0) / 0.2) * 19)))
    return fn(t)
