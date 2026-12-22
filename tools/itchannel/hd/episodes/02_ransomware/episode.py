"""Ransomware boss fight. Same room as IT 10: left the FILES board, middle the window (the padlock boss lives there),
right the cabinet, now the offline BACKUP (unplugged cable). The camera only moves sideways.
Colour code: teal = your files, magenta = the fake attachment, red = locked by ransomware, gold = the backup.
Voice beats (s): 0 one click | 4.11 sneaks in | 7.88 encrypts | 12.22 pay up | 15.57 backup offline | 19.71 restore + teaser."""
from props import *

DURATION = 25.0
WW, FLOOR, FEET = 820, 480, 536
RAMX, WINX, SSDX = 180, 410, 640
SLOT = [(RAMX + (i % 3 - 1) * 70, 283 + (i // 3) * 68) for i in range(6)]
CUB = [(SSDX - 35, 372), (SSDX + 35, 372)]
FILES = ["photo", "music", "doc", "video", "cal", "game"]
RED, ATT = (200, 48, 66), MAG
LOCK_T = [8.3 + i * .32 for i in range(6)]          # each file gets locked
FIX_T = [20.9 + i * .14 for i in range(6)]          # each file comes back
CAPS = [(0, 3.9, None, "ONE CLICK"), (4.11, 7.7, "1", "SNEAKS IN"), (7.88, 12.0, "2", "ENCRYPTED"), (12.22, 15.4, "3", "PAY UP?"),
        (15.57, 19.5, "4", "BACKUP"), (19.71, 22.3, None, "RESTORED"), (22.4, 99, None, "FAKE EMAIL?")]


def rise(t):
    """Boss in the window: rises when the attachment gets in, sinks when the files are restored."""
    return seg(t, 4.4, 5.3) * (1 - seg(t, 21.3, 22.1))


def rack_piece(rows, pins):
    """Green memory board with dark slots."""
    h = rows * 68 + 12; L = Layer(230, h + 12)
    L.rect(1, 1, 229, h, (38, 112, 78), bevel=4, tex=.9 + .2 * noise(h, 230, 3, 3))
    for r in range(rows):
        for c in range(3):
            x, y = 15 + c * 70, 11 + r * 68
            L.rect(x - 3, y - 3, x + 63, y + 59, (24, 78, 60), bevel=2); L.rect(x, y, x + 60, y + 56, (30, 32, 48), bevel=-4)
    if pins:
        for x in range(8, 222, 9):
            L.rect(x, h - 2, x + 6, h + 9, (232, 182, 78), bevel=1)
    return L.outline()


def build():
    L = room(WW, FLOOR)
    # --- workbench
    cast(L, 40, 330, 320, 490, 20, .55)
    for x0, x1 in ((44, 176), (184, 316)):
        L.rect(x0, 408, x1, 500, WOOD_D, bevel=4, tex=wood(92, 200, 31)); L.rect(x0 + 10, 418, x1 - 10, 490, WOOD, bevel=3, tex=wood(72, 200, 33))
        L.rect(x0 + 12, 453, x1 - 12, 455, mix(WOOD_D, INK, .5))
        for y in (434, 471):
            L.ell((x0 + x1) / 2, y, 5, 4, GOLD)
    L.rect(176, 408, 184, 500, mix(WOOD_D, INK, .4)); L.rect(32, 396, 328, 409, (190, 122, 74), bevel=3, tex=wood(13, 300, 35))
    L.shade(44, 409, 316, 418, .6)
    # --- window opening (the view behind it is drawn per frame)
    wx0, wx1 = WINX - 62, WINX + 62
    cast(L, wx0, 200, wx1, 384, 14, .35)
    yy, xx = np.mgrid[0:H, 0:WW]
    arch = lambda r, y1: ((np.abs(xx + .5 - WINX) < r) & (yy >= 246) & (yy < y1)) | (np.hypot(xx + .5 - WINX, yy - 246) < r)
    fr = arch(64, 380); L.rgb[fr] = np.array((196, 170, 150)) * (.85 + .3 * noise(H, WW, 5, 50))[fr][:, None]
    n = np.stack([(xx - WINX) / 64, (yy - 246) / 64 * (yy < 246), np.full(xx.shape, .8)], -1); L.n[fr] = n[fr]
    for a in range(-80, 81, 20):  # arch stones
        s, c = math.sin(math.radians(a + 10)), math.cos(math.radians(a + 10)); L.cap(WINX + s * 53, 246 - c * 53, WINX + s * 63, 246 - c * 63, .9, .9, (120, 100, 96), edge=0)
    L.glass = arch(52, 372)
    bar = L.glass & ((np.abs(xx + .5 - WINX) < 2.5) | (np.abs(yy - 262) < 2.5) | (np.abs(yy - 318) < 2.5))
    L.bar = bar
    L.rect(WINX - 76, 378, WINX + 76, 390, (206, 178, 156), bevel=3); L.shade(WINX - 70, 390, WINX + 70, 402, .7)
    # plant on the sill
    L.poly([(WINX + 40, 360), (WINX + 60, 360), (WINX + 57, 378), (WINX + 43, 378)], (196, 98, 66), n=(.2, 0, 1), edge=.35)
    for a, l in ((-60, 20), (-32, 27), (-5, 30), (22, 25), (50, 19)):
        x, y = WINX + 50 + math.sin(math.radians(a)) * l, 360 - math.cos(math.radians(a)) * l
        L.cap(WINX + 50, 360, x, y, 2.5, 4.5, (72, 150, 80))
    # rug below the window
    L.poly([(WINX - 84, 506), (WINX + 84, 506), (WINX + 104, 566), (WINX - 104, 566)], (150, 56, 70), n=(0, -.45, 1), edge=.4)
    L.poly([(WINX - 74, 513), (WINX + 74, 513), (WINX + 89, 558), (WINX - 89, 558)], (226, 176, 104), n=(0, -.45, 1))
    L.poly([(WINX - 70, 516), (WINX + 70, 516), (WINX + 84, 555), (WINX - 84, 555)], (128, 44, 64), n=(0, -.45, 1))
    # --- SSD cabinet
    x0, x1 = SSDX - 102, SSDX + 102
    cast(L, x0, 190, x1, 490, 22, .6); body = (92, 78, 128)
    L.rect(x0 - 1, 175, x1 + 1, 503, INK); L.rect(x0, 176, x1, 502, body, bevel=5, tex=wood(326, 210, 61, True))
    L.rect(x0 - 6, 170, x1 + 6, 182, mix(body, CREAM, .2), bevel=3)
    def drawers(ys):
        for j, y in enumerate(ys):
            for i in range(4):
                x = x0 + 11 + i * 46
                L.rect(x - 1, y - 1, x + 44, y + 27, mix(body, INK, .65)); L.rect(x, y, x + 43, y + 26, mix(body, (150, 130, 190), .35 + .15 * ((i * 3 + j) % 3)), bevel=3, tex=wood(26, 43, 70 + i + j))
                L.rect(x + 14, y + 15, x + 29, y + 19, (206, 190, 220), bevel=1); L.rect(x + 34, y + 5, x + 37, y + 8, (150, 130, 255), em=.9)
    drawers((216, 246, 276)); drawers((414, 444, 472))
    L.rect(x0 + 24, 336, x1 - 24, 409, MAG, bevel=4)
    for cx, cy in CUB:
        L.rect(cx - 31, cy - 31, cx + 31, cy + 31, (74, 26, 62), bevel=-6)
    plate(L, "BACKUP", SSDX, 186, (255, 236, 170), (60, 48, 92)); plate(L, "OFFLINE", SSDX, 312, (255, 255, 255), (170, 40, 110))
    # unplugged cable: wall socket on the left, plug lies on the floor, a gap between them = offline
    L.rect(SSDX - 160, 430, SSDX - 136, 458, (214, 206, 196), bevel=3); L.rect(SSDX - 152, 440, SSDX - 150, 448, INK); L.rect(SSDX - 146, 440, SSDX - 144, 448, INK)
    pts = [(x0 + 2, 470), (x0 - 10, 486), (x0 - 18, 508), (x0 - 26, 524)]
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        L.cap(ax, ay, bx, by, 3, 3, (52, 48, 60))
    L.rect(x0 - 40, 518, x0 - 24, 530, (70, 66, 78), bevel=2); L.rect(x0 - 47, 520, x0 - 40, 522, GOLD); L.rect(x0 - 47, 526, x0 - 40, 528, GOLD)
    L.shade(x0, 502, x1, 512, .6)
    # lamps
    lantern(L, RAMX, 58, (255, 190, 100), 30); lantern(L, SSDX, 58, (170, 150, 255), 30)
    L.m[:] = True
    return L


BASE = build(); RACK = rack_piece(2, True)
SIGN = Layer(90, 28); plate(SIGN, "FILES", 45, 2, (190, 255, 235), (24, 84, 70))
_n1 = noise(H, WW + 200, 22, 80, (1, 3))


def window(L, cam, t, dark):
    """Evening sky behind the glass; with the boss it turns blood red and the padlock rises."""
    g = BASE.glass[:, cam:cam + W]; b = BASE.bar[:, cam:cam + W]
    if not g.any():
        return
    v = np.clip((YY - 190) / 185, 0, 1); v = np.floor(v * 9 + BT) / 9
    a = np.array(mix((90, 130, 210), (38, 14, 52), dark)); c = np.array(mix((255, 206, 140), (150, 34, 78), dark))
    sky = a + (c - a) * v[..., None]
    cl = _n1[:, cam + int(t * 5):][:, :W] > .62 + .1 * BT
    sky[cl] = sky[cl] * .6 + np.array(mix((255, 236, 214), (120, 24, 50), dark)) * .4
    hill = 340 + 9 * np.sin((XX + cam) / 17) + 6 * np.sin((XX + cam) / 7.3 + 2)
    sky[YY > hill] = mix((106, 104, 140), (50, 14, 36), dark); sky[YY > hill + 15] = mix((70, 84, 104), (32, 10, 28), dark)
    V = Layer(W, H); V.rgb = sky.astype(np.float32); V.em[:] = 1
    if dark > .3:
        x, y = WINX - cam, 296 + (1 - rise(t)) * 110 + math.sin(t * 2.4) * 2
        steel, bod = (190, 176, 204), (232, 62, 128)
        for r, col in ((31, INK), (29, steel), (20, INK)):
            V.ell(x, y - 26, r, r + 6, col, edge=0, em=.0)
        V.ell(x, y - 26, 18, 24, (74, 24, 62), em=1, edge=0)
        V.rect(x - 45, y - 23, x + 45, y + 47, INK); V.rect(x - 43, y - 21, x + 43, y + 45, bod, bevel=7, em=.35, tex=.85 + .3 * noise(66, 86, 5, 91))
        for px in (-36, 36):
            for py in (-14, 38):
                V.ell(x + px, y + py, 3, 3, steel)
        k = 0 if 6.9 < t < 7.02 or 13.0 < t < 13.12 else 1; lk = 3 * math.sin(t * 1.3)
        for s in (-1, 1):  # angry eyes
            V.poly([(x + s * 8, y + 3), (x + s * 31, y - 11), (x + s * 30, y + 9), (x + s * 11, y + 11)], INK)
            if k:
                V.poly([(x + s * 11, y + 4), (x + s * 28, y - 6), (x + s * 27, y + 6), (x + s * 13, y + 8)], (255, 226, 90), em=1)
                V.rect(x + s * 19 + lk - 2, y - 1, x + s * 19 + lk + 2, y + 7, INK)
        V.ell(x, y + 22, 7, 7, INK, edge=0); V.poly([(x - 4, y + 24), (x + 4, y + 24), (x + 8, y + 40), (x - 8, y + 40)], INK)
    q = g & ~b
    for k in ("rgb", "n", "em"):
        getattr(L, k)[q] = getattr(V, k)[q]
    L.rgb[b] = (120, 78, 54); L.em[b] = 0; L.n[b] = (0, 0, 1)
    # plant stays in front of the glass
    s = np.s_[325:378, max(0, WINX + 20 - cam):max(0, min(W, WINX + 80 - cam))]
    B = PLANT[325:378][:, max(0, WINX + 20 - cam) + cam:min(W, WINX + 80 - cam) + cam] if s[1].stop > s[1].start else None
    if B is not None:
        for k in ("rgb", "n", "em"):
            getattr(L, k)[s][B] = getattr(BASE, k)[325:378, s[1].start + cam:s[1].stop + cam][B]


PLANT = BASE.glass & ~BASE.bar & (np.abs(BASE.rgb - np.array((196, 170, 150))).sum(-1) > 130) & (np.mgrid[0:H, 0:WW][1] > WINX + 20)



def arc(a, b, u, h):
    return lerp(a[0], b[0], u), lerp(a[1], b[1], u) - math.sin(math.pi * u) * h


NOTE = Layer(150, 100)
NOTE.rect(1, 1, 149, 99, (236, 220, 184), bevel=3, tex=.9 + .2 * noise(98, 148, 6, 12))
NOTE.text("PAY", 75, 14, "mid", (150, 20, 40)); NOTE.text("1 BTC", 75, 40, "mid", INK); NOTE.text("OR LOSE ALL", 75, 70, "small", (110, 60, 60))
NOTE.ell(75, 5, 5, 5, RED); NOTE.outline()


def world(t):
    """Everything that moves at time t."""
    fly = []; hold = None; mood = "calm"; face = 1; walk = None; reach = None; look = 1; x = 118; disks = [True, True]; burst = None
    if t < 4.3:                                       # holds the fake attachment and clicks it
        hold = [("mail", 0, False, ATT)]
        if 1.0 < t < 1.5:
            reach = (30, -64); hold = None; fly.append(("mail", x + 52, FEET - 70, ATT))
        if t >= 1.5:
            mood = "scared" if t < 3.2 else "calm"
    elif t < 7.88:                                    # walks to the window with it, opens it at 7.2
        x = lerp(118, 300, seg(t, 4.4, 5.6)); walk = (t - 4.4) * 13 if 4.45 < t < 5.55 else None
        hold = [("mail", 0, False, ATT)] if t < 7.2 else None; look = 1.5
        if 7.0 < t < 7.2:
            reach = (30, -70)
        if t >= 7.2:
            burst = (x + 44, FEET - 40, t - 7.2); mood = "scared"
            face = -1; x = lerp(300, 118, seg(t, 7.45, 8.2)); walk = t * 15 if 7.5 < t < 8.15 else None
    elif t < 12.22:                                   # files get locked one by one
        face = 1; mood = "scared" if t > 8.4 else "calm"; look = 1.2
    elif t < 15.57:                                   # the ransom note
        mood = "scared"; look = 1.4
    elif t < 19.71:                                   # to the backup cabinet, takes the disk
        x = lerp(118, SSDX - 78, seg(t, 15.75, 17.1)); walk = (t - 15.75) * 13 if 15.8 < t < 17.05 else None; mood = "calm"
        if t > 18.6:
            u = (t - 18.6) / .45
            if u < 1:
                disks[0] = False; fly.append(("disk", *arc(CUB[0], (x + 44, FEET - 38), ease(u), 14), None)); reach = (34, -84)
            else:
                disks[0] = False; hold = [("disk", 0, True)]; mood = "happy" if t > 19.2 else "calm"
    else:                                             # back to the board, the backup restores every file
        disks[0] = False; face = -1; x = lerp(SSDX - 78, 230, seg(t, 19.75, 20.6)); walk = t * 17 if t < 20.55 else None
        if t < 20.6:
            hold = [("disk", 0, True)]
        elif t < 20.95:
            fly.append(("disk", *arc((x - 44, FEET - 38), (RAMX, 317), ease((t - 20.6) / .35), 30), None)); reach = (30, -90)
        else:
            mood = "happy" if t < 22.4 else "calm"
            if t > 22.6:                              # loop: the next fake email is already in his hands
                look = 1.4; hold = [("mail", 0, False, ATT)]
    return dict(fly=fly, hold=hold, mood=mood, face=face, walk=walk, reach=reach, look=look, x=x, disks=disks, burst=burst)


def camera(t):
    ks = [(0, 0), (4.4, 0), (5.4, WINX - 180), (7.4, WINX - 180), (8.2, 0), (15.8, 0), (17.1, 460), (19.75, 460), (20.6, 0), (99, 0)]
    for (a, u), (b, v) in zip(ks, ks[1:]):
        if t < b:
            return int(round(lerp(u, v, ease((t - a) / (b - a)))))


def file_state(i, t):
    """0 = fine, 1 = locked. Locking scrambles the icon for a moment first."""
    if t >= FIX_T[i]:
        return 0, 0
    if t >= LOCK_T[i]:
        return 1, 0
    if t >= LOCK_T[i] - .25:
        return 0, 1
    return 0, 0


def frame(t):
    s = world(t); cam = camera(t); L = BASE.crop(cam, W); td = math.floor(t * 12) / 12
    dark = rise(t) * .9 + .1 * seg(t, 1.4, 2.2) * (1 - seg(t, 4.3, 4.6))
    window(L, cam, t, dark)
    shake = int(3 * math.sin(t * 70) * (1 - (t - 1.4) / .3)) if 1.4 < t < 1.7 else 0
    locked = 0
    if cam < 340:
        ox = 65 - cam + shake
        L.blit(RACK, ox, 246); L.blit(SIGN, 135 - cam + shake, 222)
        for i, k in enumerate(FILES):
            x, y = SLOT[i]; lk, scr = file_state(i, t); locked += lk
            if lk:
                block(L, "lock", x - cam + shake, y, col=RED)
            else:
                j = int(t * 30) % 3 if scr else 0
                block(L, k, x - cam + shake + (j - 1) * 2, y, 0, False, (120, 70, 130) if scr else None)
        if 1.4 < t < 2.2:                             # one click: every slot flashes red
            for x, y in SLOT:
                for r in ((-31, -31, 31, -28), (-31, 28, 31, 31), (-31, -31, -28, 31), (28, -31, 31, 31)):
                    L.rect(x + r[0] - cam + shake, y + r[1], x + r[2] - cam + shake, y + r[3], (255, 84, 84), em=.9)
        if 12.3 <= t < 20.9:                          # ransom note pinned over the board
            u = seg(t, 12.3, 12.7); L.blit(NOTE, RAMX - 75 - cam, lerp(150, 262, u) if t < 20.4 else lerp(262, 700, seg(t, 20.4, 20.9)))
    for c, has in enumerate(s["disks"]):
        if has:
            block(L, "disk", CUB[c][0] - cam, CUB[c][1], 0, True)
    hx = s["x"] - cam
    put_hero(L, hx, FEET, hero(td, s["walk"], s["hold"], s["reach"], s["look"], s["face"], s["mood"]))
    for f in s["fly"]:
        k, x, y, col = f
        block(L, k, x - cam, y, 0, k == "disk", col)
    # --- light
    fl = 1 + .03 * math.sin(t * 9) + .02 * math.sin(t * 23)
    warm, cool = (1.0, .80, .56), (.74, .66, 1.0)
    alarm = min(1, locked / 6) * (1 - seg(t, 20.9, 21.6))
    lamp = fl * (1 - .75 * dark)
    lamps = [(RAMX - cam, 90, 105, mix(warm, (1, .3, .3), alarm), 1.55 * lamp + .5 * alarm, 260),
             (SSDX - cam, 110, 110, cool, 1.7 * fl, 240),               # the backup corner keeps its own calm light
             (WINX - cam, 300, 90, mix((1.0, .74, .48), (1.0, .16, .22), dark), 1.0 + .5 * dark, 170),
             (hx - 60, 380, 150, (1, .92, .84), .7 * (1 - .4 * dark), 170), (SSDX - cam, 372, 34, (1, .78, .4), .8, 60)]
    if 17.3 < t < 18.6:                               # OFFLINE plate lights up
        lamps.append((SSDX - cam, 320, 50, (1, .5, .8), 1.4 * seg(t, 17.3, 17.6), 70))
    for f in s["fly"]:
        if f[0] == "disk":
            lamps.append((f[1] - cam, f[2], 40, (1, .74, .3), 1.2, 52))
    if s["hold"] and s["hold"][0][0] == "disk":
        lamps.append((hx + 44 * s["face"], FEET - 38, 40, (1, .74, .3), 1.0, 52))
    if s["hold"] and s["hold"][0][0] == "mail" or 1.0 < t < 1.5:
        lamps.append((hx + 44 * s["face"], FEET - 50, 40, (1, .3, .7), .9, 50))
    if 20.9 < t < 21.8:
        lamps.append((RAMX - cam, 317, 90, (1, .8, .4), 1.8 * (1 - seg(t, 21.2, 21.8)), 130))
    amb = np.array(mix((.46, .41, .50), (.30, .14, .22), dark))
    out = light(L, lamps, amb)
    # --- air
    add_glow(out, RAMX - cam, 60, 90, mix((255, 180, 90), (255, 60, 60), alarm), .55 * lamp + .2 * alarm)
    add_glow(out, SSDX - cam, 60, 90, (150, 130, 255), .5 * fl)
    add_glow(out, WINX - cam, 290, 120, mix((255, 190, 110), (255, 30, 60), dark), .34 - .2 * dark)
    v = (YY - 260) / 280; bx = XX + cam - WINX + 95 * v
    beam = np.clip(1 - np.abs(bx) / (46 + 34 * v), 0, 1) * np.clip(1.1 - v, 0, 1) * (v > 0) * (YY < 566)
    beam = np.floor(np.clip(beam * 1.4, 0, 1) * 5 + BT) / 5
    out += beam[..., None] * np.array(mix((52, 36, 16), (46, 4, 10), dark), np.float32)
    r = np.random.default_rng(3)
    for i in range(34):
        px = (r.uniform(0, WW) + 6 * math.sin(t * .7 + i)) - cam; py = 200 + (r.uniform(0, 290) - t * r.uniform(3, 8)) % 290
        if 0 <= px < W and (int(t * 2 + i) % 5):
            out[int(py), int(px)] += np.array((70, 58, 40)) * (1 - .5 * dark)
    if s["burst"] and s["burst"][2] < .6:             # attachment bursts open: magenta sparks
        bx_, by_, u = s["burst"]; u /= .6
        for k in range(12):
            q = k * math.tau / 12; d = 10 + 40 * ease(u); px, py = int(bx_ - cam + math.cos(q) * d), int(by_ + math.sin(q) * d)
            if 2 < px < W - 4:
                out[py - 2:py + 2, px - 2:px + 2] = (255, 110, 200)
    if 20.95 < t < 21.9:                              # sparkle: the files are back
        u = (t - 20.95) / .9
        for c in SLOT:
            for k in range(6):
                q = k * math.tau / 6 + t; d = 20 + 18 * ease(u); px, py = int(c[0] - cam + math.cos(q) * d), int(c[1] + math.sin(q) * d)
                if u < 1 and 2 < px < W - 4:
                    out[py - 1:py + 1, px - 1:px + 1] = (255, 240, 170)
    for a, b, st, tx in CAPS:
        if a <= t < b:
            caption(out, tx, 1 if a == 0 else seg(t, a, a + .2), st, (255, 120, 130) if tx in ("ENCRYPTED", "PAY UP?", "FAKE EMAIL?") else CREAM)
    return np.clip(out, 0, 255).astype(np.uint8)


# (time, sound, volume): only actions you can see
SFX = [(1.1, "pick", .8), (1.4, "thud", 1), (4.6, "boss", .8), (7.2, "soft", .8)] + [(a, "put", .55) for a in LOCK_T] + \
      [(12.5, "put", .8), (17.3, "soft", .6), (18.6, "pick", .8), (20.95, "chime", 1), (21.4, "chime", .7)]
STEPS = [(4.45, 5.55, .245), (7.5, 8.15, .165), (15.8, 17.05, .245), (19.75, 20.55, .165)]
