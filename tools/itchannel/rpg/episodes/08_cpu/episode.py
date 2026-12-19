"""IT 08: How a CPU runs your code (fetch, decode, execute, write back), told as a 16-bit RPG quest. 30 s.
Voice sentences are placed with numpy on the beat starts (see CUTS), so design time = video time (atempo 1.1 already in vo.wav).
Beats: chip + billions counter (hook) -> fetch a scroll from the memory library (PC arrow) -> mage decodes it
-> forge executes 5 + 7 -> result into register chest, PC moves on -> the loop spins faster, QUEST CLEAR, question.
python3 render.py episodes/08_cpu && python3 audio.py episodes/08_cpu 1.0
"""
import math
import numpy as np
from kit import *
import sprites as S

TITLE = "How a CPU runs your code"
INSTR = "ADD R1, R2"


def lerp(a, b, u):
    return a + (b - a) * u


def ctext(fb, s, cx, y, f="ps", c=CREAM, shadow=INK):
    text(fb, s, cx - tw(s, f) // 2, y, f, c, shadow)


def big(n):
    """Counter text that fits the 312 px window: raw digits while racing, '3 BILLION' when done."""
    return "3 BILLION" if n >= 3_000_000_000 else str(n)


def box(fb, x0, y0, x1, y1, c, edge=INK):
    rect(fb, x0, y0, x1, y1, edge); rect(fb, x0 + 1, y0 + 1, x1 - 1, y1 - 1, c)


def chip(fb, cx, cy, s, t, hot=0.0):
    """CPU die: slate package, gold pins, dithered cyan core that pulses on the 8 fps clock."""
    r = int(46 * s)
    glow(fb, cx, cy, int(r * 1.6 + 20 * hot), CYAN, 0.5 + 0.5 * hot, only=[INK, NAVY, SLATE_D])
    for k in range(-3, 4):  # pins
        p = cx + k * int(12 * s)
        for x0, y0, x1, y1 in ((p - 2, cy - r - 10, p + 2, cy - r), (p - 2, cy + r, p + 2, cy + r + 10)):
            box(fb, x0, y0, x1, y1, GOLD)
        q = cy + k * int(12 * s)
        for x0, y0, x1, y1 in ((cx - r - 10, q - 2, cx - r, q + 2), (cx + r, q - 2, cx + r + 10, q + 2)):
            box(fb, x0, y0, x1, y1, GOLD)
    box(fb, cx - r, cy - r, cx + r, cy + r, SLATE)
    rect(fb, cx - r + 1, cy - r + 1, cx + r - 1, cy - r + 3, SLATE_L)
    c = int(r * 0.55)
    pulse = int(t * 8) % 2
    box(fb, cx - c, cy - c, cx + c, cy + c, CYAN_D)
    drect(fb, cx - c + 1, cy - c + 1, cx + c - 1, cy + c - 1, CYAN, CYAN_D,
          lambda yy, xx: np.clip(np.hypot(yy - cy, xx - cx) / c - 0.2 * pulse, 0, 1))
    ctext(fb, "CPU", cx, cy - 8, "ssb", INK, None)


def night(fb, t, ground=470):
    sky(fb, 0, ground, INK, NAVY)
    stars(fb, t, ground - 10)
    stone(fb, -2, ground, W + 2, H, SLATE, 20, 10)
    rect(fb, 0, ground, W, ground + 1, INK)


def hall(fb, ground=470):
    stone(fb, -2, 0, W + 2, ground, SLATE_D, 24, 12)
    dover(fb, 0, 0, W, ground, INK, lambda yy, xx: np.clip(np.hypot(yy - 330, xx - 180) / 300 - 0.25, 0, 1), only=[SLATE_D, SLATE, INK])
    stone(fb, -2, ground, W + 2, H, SLATE, 20, 10)
    rect(fb, 0, ground, W, ground + 1, INK)


def step_box(fb, n, label, t, t0):
    window(fb, 24, 60, 312, 56)
    text(fb, typed(f"{n} {label}", t0, t, 16), 40, 76, "ps", CYAN)


def chest(fb, x, y, name, val, hot=False):
    box(fb, x, y, x + 64, y + 40, AMBER_D)
    rect(fb, x + 1, y + 1, x + 63, y + 12, AMBER)
    rect(fb, x, y + 13, x + 64, y + 14, INK)
    box(fb, x + 28, y + 10, x + 36, y + 20, GOLD if hot else GOLD_D)
    text(fb, name, x + 4, y + 22, "ssb", CREAM, INK)
    if val:
        text(fb, val, x + 44, y + 22, "ssb", GOLD if hot else CREAM, INK)


# ============ BEAT 1: hook, the chip and the billions counter (0 - 5.63) ============
def hook(t):
    fb = new(INK)
    night(fb, t, 500)
    chip(fb, 180, 330, 1.3, t, hot=max(0, 1 - t * 2))
    sfx("ding", 0.0, 0.9)
    # the step counter races from the first frame
    n = int(min(1.0, t / 2.4) ** 3 * 3_000_000_000)
    window(fb, 24, 60, 312, 74)
    text(fb, "STEPS / SECOND", 40, 72, "ssb", SLATE_L, None)
    ctext(fb, big(n), 180, 98, "ps", GOLD if t >= 2.4 else CREAM)
    if t < 2.4:
        sfx("tick", q8(t), 0.25)
    else:
        sfx("stamp", 2.4, 0.9)
    # lines of code rain into the chip
    for k, s in enumerate(("ADD", "CMP", "JMP", "MOV")):
        u = ((t * 0.9) + k * 0.25) % 1
        y = int(lerp(150, 270, u))
        x = 70 + k * 72
        if u < 0.85:
            text(fb, s, x, y, "ssb", CYAN, INK)
    if t >= 3.0:
        window(fb, 24, 424, 312, 52, MAG, MAG_D)
        ctext(fb, "HOW DOES IT", 180, 438, "ps", CREAM)
        sfx("open", 3.0, 0.6)
    if t >= 3.4:
        window(fb, 24, 476, 312, 52, MAG, MAG_D)
        ctext(fb, "RUN CODE?", 180, 490, "ps", GOLD)
    hud(fb, "CPU: BILLIONS OF STEPS", t)
    return fb


# ============ BEAT 2: fetch from the memory library (5.63 - 10.0) ============
ADDR = ["0X10", "0X14", "0X18", "0X1C"]


def fetch(t):
    fb = new(INK)
    hall(fb)
    # memory shelves on the right
    for i, a in enumerate(ADDR):
        y = 170 + i * 66
        rect(fb, 196, y + 30, 340, y + 34, AMBER_D); rect(fb, 196, y + 34, 340, y + 35, INK)
        text(fb, a, 200, y + 8, "ssb", AMBER if i == 1 else SLATE_L, INK)
        if not (i == 1 and t >= 7.0):
            blit(fb, S.SCROLL, 300, y + 16)
    text(fb, "MEMORY", 214, 138, "ssb", GOLD, INK)
    # program counter arrow points at 0x14
    if t >= 6.0:
        ax = 168 + (int(t * 8) % 2) * 3
        for k in range(6):
            rect(fb, ax + k, 240 - k, ax + k + 1, 248 + k, AMBER)
        text(fb, "PC", ax - 36, 236, "ssb", AMBER, INK)
        sfx("select", 6.0, 0.8)
    # hero runs to the shelf, grabs the scroll, runs back to the chip
    if t < 6.6:
        hx = int(lerp(20, 210, ease((t - 5.63) / 0.9))); run = True
    elif t < 7.2:
        hx = 210; run = False
    else:
        hx = int(lerp(210, 30, ease((t - 7.2) / 1.0))); run = t < 8.2
    hero(fb, hx, 470, t, running=run, flip=t >= 7.2 and run)
    if t >= 7.0:
        sfx("item", 7.0, 0.8)
        blit(fb, S.SCROLL, hx + 6, 470 - 48)
    if t >= 8.4:
        window(fb, 24, 130, 160, 46, NAVY, SLATE_D)
        ctext(fb, INSTR, 104, 144, "ssb", CYAN, INK)
        sfx("unfurl", 8.4, 0.7)
    step_box(fb, 1, "FETCH", t, 5.7)
    hud(fb, "READ INSTRUCTION AT PC", t)
    return fb


# ============ BEAT 3: decode, the mage reads the scroll (10.0 - 13.53) ============
def decode(t):
    fb = new(INK)
    hall(fb)
    blit(fb, S.MAGE, 40, 470 - S.MAGE.shape[0])
    glow(fb, 60, 400, 40, VIO, 0.6, only=[INK, SLATE_D, SLATE])
    # the instruction on a big parchment
    rect(fb, 24, 150, 336, 200, AMBER); rect(fb, 24, 150, 336, 151, INK); rect(fb, 24, 199, 336, 200, INK)
    parts = [("ADD", 84, 10.6, "ALU", 90, MAG), ("R1", 168, 11.3, "R1", 200, CYAN), ("R2", 264, 11.9, "R2", 290, CYAN)]
    text(fb, INSTR, 60, 164, "ps", INK, None)
    for s, x, t0, dst, dx, col in parts:
        if t >= t0:
            u = ease((t - t0) / 0.5)
            y = int(lerp(206, 300, u))
            for yy in range(206, y, 6):
                rect(fb, x + 6, yy, x + 8, yy + 3, col)
            if u >= 1:
                box(fb, dx - 40, 300, dx + 26, 336, col)
                ctext(fb, dst, dx - 7, 310, "ssb", INK if col == CYAN else CREAM, None)
            sfx("snap", t0, 0.7)
    if t >= 12.6:
        window(fb, 120, 370, 216, 52, EMER, EMER_D)
        ctext(fb, "UNDERSTOOD", 228, 386, "ssb", CREAM, INK)
        sfx("ding", 12.6, 0.8)
    step_box(fb, 2, "DECODE", t, 10.05)
    hud(fb, "WHICH UNIT DOES THE JOB?", t)
    return fb


# ============ BEAT 4: execute at the forge (13.53 - 17.85) ============
def execute(t):
    fb = new(INK)
    hall(fb)
    # forge glow and anvil
    glow(fb, 180, 420, 90, AMBER, 0.8, only=[INK, SLATE_D, SLATE])
    box(fb, 130, 410, 230, 430, SLATE)
    box(fb, 150, 430, 210, 470, SLATE_D)
    rect(fb, 131, 411, 229, 413, SLATE_L)
    text(fb, "ALU", 166, 444, "ssb", AMBER, INK)
    chest(fb, 20, 200, "R1", "5")
    chest(fb, 276, 200, "R2", "7")
    for val, x0, t0 in (("5", 52, 14.0), ("7", 308, 14.4)):
        if t0 <= t < 15.2:
            u = ease((t - t0) / 0.6)
            ctext(fb, val, int(lerp(x0, 165 if val == "5" else 195, u)), int(lerp(200, 380, u) - 60 * math.sin(math.pi * u)), "ps", GOLD)
            sfx("toss", t0, 0.6)
    # hammer strike
    hit = 15.2 <= t < 15.5
    hx, hy = 236, 330 if not hit else 370
    rect(fb, hx, hy, hx + 4, hy + 50, AMBER_D)
    box(fb, hx - 14, hy - 12, hx + 18, hy + 4, SLATE_L)
    if hit:
        sfx("thud", 15.2, 1.0)
        for k in range(8):
            a = k * math.pi / 4
            rect(fb, int(180 + math.cos(a) * 30), int(400 + math.sin(a) * 18), int(184 + math.cos(a) * 30), int(404 + math.sin(a) * 18), GOLD)
        fb = np.roll(fb, 2, axis=0)
    if t >= 15.5:
        window(fb, 120, 300, 120, 60, GOLD_D, AMBER_D)
        ctext(fb, "12", 180, 318, "ps", CREAM)
        sfx("item", 15.5, 0.9)
    if t >= 16.4:
        ctext(fb, "5 + 7 IN ONE TICK", 180, 140, "ssb", CREAM, INK)
        sfx("blip", 16.4, 0.6)
    step_box(fb, 3, "EXECUTE", t, 13.6)
    hud(fb, "ALU: ADD 5 + 7", t)
    return fb


# ============ BEAT 5: write back, PC moves on (17.85 - 21.11) ============
def writeback(t):
    fb = new(INK)
    hall(fb)
    got = t >= 18.9
    chest(fb, 40, 300, "R1", "12" if got else "5", hot=got)
    chest(fb, 256, 300, "R2", "7")
    if 18.1 <= t < 18.9:
        u = ease((t - 18.1) / 0.8)
        ctext(fb, "12", int(lerp(180, 72, u)), int(lerp(200, 300, u) - 50 * math.sin(math.pi * u)), "ps", GOLD)
        sfx("toss", 18.1, 0.6)
    if got:
        sfx("lock", 18.9, 0.9)
    # PC counter ticks to the next address
    window(fb, 90, 160, 180, 60)
    text(fb, "PC", 104, 180, "ssb", AMBER, INK)
    ctext(fb, ADDR[2] if t >= 19.9 else ADDR[1], 200, 176, "ps", GOLD if t >= 19.9 else CREAM)
    if t >= 19.9:
        sfx("tick", 19.9, 0.9)
        text(fb, "NEXT LINE", 120, 236, "ssb", CYAN, INK)
    hero(fb, 160, 470, t, pose="up" if got else None)
    step_box(fb, 4, "WRITE BACK", t, 17.9)
    hud(fb, "RESULT > REGISTER R1", t)
    return fb


# ============ BEAT 6: the loop spins faster, QUEST CLEAR, question (21.11 - 30) ============
ST = [("FETCH", 180, 250), ("DECODE", 290, 330), ("EXECUTE", 180, 410), ("WRITE", 70, 330)]


def loop(t):
    fb = new(INK)
    night(fb, t, 500)
    chip(fb, 180, 330, 0.6, t, hot=0.4)
    speed = 1.2 + max(0, t - 21.1) ** 1.6 * 0.9
    phase = (t - 21.1) * speed
    k = int(phase) % 4
    for i, (s, x, y) in enumerate(ST):
        on = i == k
        box(fb, x - 50, y - 14, x + 50, y + 14, GOLD if on else SLATE)
        ctext(fb, s, x, y - 7, "ssb", INK if on else CREAM, None)
    if int(phase) != int(phase - 1 / 24 * speed):
        sfx("blip", round(t * 24) / 24, 0.35)
    cnt = int(min(1, max(0, (t - 21.1) / 3.5)) ** 2 * 3_000_000_000)
    window(fb, 24, 130, 312, 50)
    ctext(fb, big(cnt), 180, 144, "ps", GOLD if cnt >= 3_000_000_000 else CREAM)
    window(fb, 24, 60, 312, 56)
    text(fb, typed("LOOP FOREVER", 21.15, t, 16), 40, 76, "ps", CYAN)
    hero(fb, 30, 500, t, pose="up" if t >= 25.2 else None)
    if t >= 25.2:
        window(fb, 24, 440, 312, 56)
        text(fb, "QUEST: CPU", 40, 460, "ssb", CREAM, INK)
        if t >= 25.6:
            flash = t - 25.6 < 3 / 24
            window(fb, 190, 446, 128, 44, GOLD if flash else AMBER_D, GOLD if flash else AMBER)
            ctext(fb, "CLEAR", 254, 460, "ssb", INK if flash else CREAM, None)
            sfx("fanfare", 25.6, 1.0)
    if t >= 27.2:
        window(fb, 24, 496, 312, 52, MAG, MAG_D)
        ctext(fb, "NEXT QUEST?", 180, 510, "ps", CREAM)
        blink_arrow(fb, 316, 532, t)
        sfx("open", 27.2, 0.7)
    hud(fb, "FETCH > DECODE > EXECUTE", t)
    return fb


CUTS = [(0.0, hook), (5.63, fetch), (10.0, decode), (13.53, execute), (17.85, writeback), (21.11, loop)]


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
