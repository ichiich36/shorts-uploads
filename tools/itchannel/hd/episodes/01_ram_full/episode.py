"""What happens when your RAM is full? One room, one hero, one headline at a time.
Left: workbench = RAM. Middle: window. Right: cabinet = SSD with the SWAP corner. The camera only moves sideways between them,
so the viewer always knows where things are. Colour code: teal = in use, grey = old page, gold = the new app, magenta = swap.
Voice beats (s): 0 full | 3.45 old pages | 8.68 to swap | 13.57 fits | 16.31 slow trip | 20.7 more RAM | 23.0 boss."""
from props import *

DURATION = 26.0
WW, FLOOR, FEET = 820, 480, 536
RAMX, WINX, SSDX = 180, 410, 640
SLOT = [(RAMX + (i % 3 - 1) * 70, 283 + (i // 3) * 68 - (0 if i < 6 else 204)) for i in range(9)]  # 6..8 = extra row on top
CUB = [(SSDX - 35, 372), (SSDX + 35, 372)]
CAPS = [(0, 3.2, None, "RAM IS FULL"), (3.45, 8.4, "1", "OLD PAGES"), (8.7, 13.2, "2", "TO SWAP"), (13.6, 16.0, "3", "APP FITS"),
        (16.4, 20.4, "4", "SLOW TRIP"), (20.75, 22.7, None, "MORE RAM"), (23.0, 99, None, "NEXT BOSS")]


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
    plate(L, "SSD", SSDX, 186, (222, 210, 255), (60, 48, 92)); plate(L, "SWAP", SSDX, 312, (255, 255, 255), (170, 40, 110))
    L.shade(x0, 502, x1, 512, .6)
    # lamps
    lantern(L, RAMX, 58, (255, 190, 100), 30); lantern(L, SSDX, 58, (170, 150, 255), 30)
    L.m[:] = True
    return L


BASE = build(); RACK, EXTRA = rack_piece(2, True), rack_piece(1, False)
SIGN = Layer(80, 28); plate(SIGN, "RAM", 40, 2, (190, 255, 235), (24, 84, 70))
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
        x, y = WINX - cam, 296 + (1 - seg(t, 23.1, 24.0)) * 110 + math.sin(t * 2.4) * 2
        steel, bod = (190, 176, 204), (232, 62, 128)
        for r, col in ((31, INK), (29, steel), (20, INK)):
            V.ell(x, y - 26, r, r + 6, col, edge=0, em=.0)
        V.ell(x, y - 26, 18, 24, (74, 24, 62), em=1, edge=0)
        V.rect(x - 45, y - 23, x + 45, y + 47, INK); V.rect(x - 43, y - 21, x + 43, y + 45, bod, bevel=7, em=.35, tex=.85 + .3 * noise(66, 86, 5, 91))
        for px in (-36, 36):
            for py in (-14, 38):
                V.ell(x + px, y + py, 3, 3, steel)
        k = 0 if 25.0 < t < 25.12 else 1; lk = 3 * math.sin(t * 1.3)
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


def lag(t):
    """Stuttering clock: holds still, then jumps on."""
    k = math.floor(t / .42) * .42; return k + min(.42, max(0, (t - k) - .16) * .42 / .26)


def world(t):
    """Everything that moves at time t: hero, blocks, camera."""
    apps = {0: "music", 1: "chat", 2: "globe", 3: "photo", 4: "mail", 5: "doc"}; fly = []; swap = {}
    old = seg(t, 5.4, 6.7); hold = None; mood = "calm"; face = 1; walk = None; reach = None; look = 1; x = 118; gx = 236; floorgold = False
    if t < 3.45:                                      # no free slot: the new app bounces off
        u = (t - .9) / .8; look = 1; hand = (x + 44, FEET - 38)
        if u < 0 or t > 1.95:
            hold = [("game", 0, True)]
        elif u < .5:
            fly.append(("game", *arc(hand, (180, 350), u * 2, 20), 0, True)); reach = (30, -78)
        else:
            v = (t - 1.3) / .65; fly.append(("game", *arc((180, 350), hand, v, 46), 0, True)); reach = (28, -56); mood = "scared"
        if t > 1.95:
            mood = "scared" if t < 2.7 else "calm"
        if t > 3.0:                                   # puts the new app down and waits
            hold = None; u = ease((t - 3.0) / .4)
            fly = [("game", *arc(hand, (gx, FEET - 28), u, 14), 0, True)] if u < 1 else []; floorgold = u >= 1; look = 0
    elif t < 8.45:                                    # look for pages nobody uses
        floorgold = True; x = lerp(118, 150, seg(t, 3.8, 4.4)); walk = t * 11 if 3.85 < t < 4.35 else None
        if t < 3.8:
            hold = None
        if t > 5.5:
            reach = (28, -84)
    elif t < 13.35:                                   # carry them to swap
        floorgold = True; old = 1; x = lerp(150, SSDX - 78, seg(t, 9.25, 11.5)); walk = (t - 9.25) * 13 if 9.3 < t < 11.4 else None
        x0 = 150; hand = lambda i: (x0 + 44, FEET - 38 - 56 * i)
        for i, s in ((0, 3), (1, 4)):
            a = 8.5 + i * .3; k = apps[s]
            if t >= a:
                apps.pop(s)
                if t < a + .42:
                    fly.append((k, *arc(SLOT[s], hand(i), (t - a) / .42, 16), 1, False)); reach = (30, -70)
        hold = [(k, 1, False) for i, k in enumerate(("photo", "mail")) if t >= 8.92 + i * .3] or None
        for j, (i, k) in enumerate(((1, "mail"), (0, "photo"))):
            a = 11.65 + j * .5; src = (x + 44, FEET - 38 - 56 * i); c = 1 - i
            if t >= a:
                hold = [h for h in hold if h[0] != k] or None
                if t < a + .4:
                    fly.append((k, *arc(src, CUB[c], ease((t - a) / .4), 14), 1, False)); reach = (34, -80)
                else:
                    swap[c] = k
        if t > 12.65:                                 # dash back
            face = -1; x = lerp(SSDX - 78, 280, seg(t, 12.6, 13.75)); walk = t * 19; look = 0
    elif t < 16.3:                                    # the new app fits
        apps.pop(3); apps.pop(4); swap = {0: "mail", 1: "photo"}; old = 1; swap = {0: "mail", 1: "photo"}
        face = -1; x = lerp(SSDX - 78, 280, seg(t, 12.6, 13.75)); walk = t * 19 if t < 13.7 else None; floorgold = t < 13.75
        if t >= 13.75:
            u = (t - 14.15) / .55
            if u < 0:
                hold = [("game", 0, True)]
            elif u < 1:
                fly.append(("game", *arc((x - 44, FEET - 38), SLOT[3], ease(u), 30), 0, True)); reach = (30, -84)
            else:
                apps[3] = ("game"); mood = "happy"
    elif t < 20.72:                                   # the page is needed again: slow way back
        old = 1; apps[3] = "game"; apps.pop(4); swap = {0: "mail"}
        if t < 17.0:
            face = -1; x = 280; swap[1] = "photo"
        else:
            tt = lag(t); face = -1; x = lerp(SSDX - 60, 226, min(1, max(0, (tt - 17.0) / 2.9))); mood = "tired"; look = 0
            walk = tt * 8 if t < 19.9 else None; hold = [("photo", 1, False)]
            if t > 20.05:
                u = (t - 20.05) / .5; hold = None
                if u < 1:
                    fly.append(("photo", *arc((x - 44, FEET - 38), SLOT[4], ease(u), 20), 1 - u, False)); reach = (30, -80); mood = "calm"
                else:
                    apps[4] = "photo"; mood = "calm"; look = 1
    else:                                             # more RAM, then the boss
        old = 0; apps[3] = "game"; apps[4] = "photo"; face = -1; x = 226; swap = {0: "mail"}
        mood = "happy" if 21.2 < t < 22.5 else "calm"
        for i, k in enumerate(("mail", "video", "heart")):
            if t > 21.45 + i * .22:
                apps[6 + i] = k
        if t > 22.5:
            face = 1; x = lerp(226, WINX - 64, seg(t, 22.5, 23.3)); walk = t * 13 if t < 23.25 else None
            if t > 23.5:
                mood = "scared"; x -= 12 * seg(t, 23.6, 23.8)
    return dict(apps=apps, fly=fly, swap=swap, old=old, hold=hold, mood=mood, face=face, walk=walk, reach=reach, look=look, x=x, gx=gx, fg=floorgold)


def camera(t):
    ks = [(0, 0), (9.3, 0), (11.4, 460), (12.6, 460), (13.8, 0), (16.99, 0), (17.0, 400), (19.9, 0), (22.5, 0), (23.4, WINX - 180), (99, WINX - 180)]
    for (a, u), (b, v) in zip(ks, ks[1:]):
        if t < b:
            return int(round(lerp(u, v, ease((t - a) / (b - a)))))


def frame(t):
    s = world(t); cam = camera(t); L = BASE.crop(cam, W); td = math.floor(t * 12) / 12
    dark = seg(t, 22.9, 23.7); cold = seg(t, 16.6, 17.2) * (1 - seg(t, 20.5, 20.9))
    window(L, cam, t, dark)
    more = seg(t, 20.85, 21.15); shake = int(3 * math.sin(t * 70) * (1 - (t - 1.3) / .3)) if 1.3 < t < 1.6 else 0
    # RAM board
    if cam < 340:
        ox = 65 - cam + shake
        if more > 0:
            L.blit(EXTRA, ox, lerp(-80, 168, more ** 2))
        L.blit(RACK, ox, 246)
        L.blit(SIGN, 140 - cam + shake, 222 if more == 0 else lerp(-106, 145, more ** 2))
        for i, k in s["apps"].items():
            x, y = SLOT[i]; o = s["old"] if i in (3, 4) and k in ("photo", "mail") else 0
            block(L, k, x - cam + shake, y, o, k == "game")
        if 16.4 < t < 20.2 and int(t * 3) % 2 == 0:   # empty slot asks for its page
            x, y = SLOT[4]; L.stamp(x - 15 - cam, y - 15, icon("photo"), (150, 160, 190), em=.7)
        if 1.3 < t < 1.9:                             # full: every slot flashes
            for x, y in SLOT[:6]:
                for r in ((-31, -31, 31, -28), (-31, 28, 31, 31), (-31, -31, -28, 31), (28, -31, 31, 31)):
                    L.rect(x + r[0] - cam + shake, y + r[1], x + r[2] - cam + shake, y + r[3], (255, 84, 84), em=.9)
        if 4.55 < t < 6.2:                            # one tag: page size
            plate(L, "4 KB", SLOT[3][0] - cam, 303 - int(4 * (1 - seg(t, 4.55, 4.7))), INK, (250, 214, 120), em=.6, f="mid")
    for c, k in s["swap"].items():
        block(L, k, CUB[c][0] - cam, CUB[c][1], 1)
    if s["fg"]:
        L.shade(s["gx"] - 32 - cam, FEET - 4, s["gx"] + 32 - cam, FEET + 5, .55); block(L, "game", s["gx"] - cam, FEET - 28, 0, True)
    hx = s["x"] - cam
    put_hero(L, hx, FEET, hero(td, s["walk"], s["hold"], s["reach"], s["look"], s["face"], s["mood"]))
    for k, x, y, o, g in s["fly"]:
        block(L, k, x - cam, y, o, g)
    # --- light
    fl = 1 + .03 * math.sin(t * 9) + .02 * math.sin(t * 23); day = 1 - dark
    warm, cool = (1.0, .80, .56), (.74, .66, 1.0)
    lamp = fl * (1 - .8 * dark) * (1 - .35 * cold) * (1 - .45 * seg(t, 3.5, 4.0) * (1 - seg(t, 8.3, 8.8)))
    lamps = [(RAMX - cam, 90, 105, warm, 1.55 * lamp, 260), (SSDX - cam, 110, 110, cool, 1.7 * fl * (1 - .7 * dark), 240),
             (WINX - cam, 300, 90, mix((1.0, .74, .48), (1.0, .16, .22), dark), 1.0 + .5 * dark, 170),
             (hx - 60, 380, 150, (1, .92, .84), .7 * (1 - .4 * dark), 170), (SSDX - cam, 372, 34, (1, .3, .7), .7, 60)]
    if 3.5 < t < 8.8:                                 # search light wanders over the slots and stops on the old ones
        ks = [(3.5, SLOT[0]), (4.4, SLOT[2]), (5.0, SLOT[5]), (5.7, SLOT[3]), (9, (145, SLOT[3][1]))]
        for (a, p), (b, q) in zip(ks, ks[1:]):
            if a <= t < b:
                u = seg(t, a, min(b, a + .9)); lx, ly = lerp(p[0], q[0], u), lerp(p[1], q[1], u)
        lamps.append((lx - cam, ly - 6, 55, (1, .95, .78), 1.7 * seg(t, 3.5, 3.9) * (1 - seg(t, 8.4, 8.8)), 62))
    gold = [(x, y) for k, x, y, o, g in s["fly"] if g] or ([(s["gx"], FEET - 28)] if s["fg"] else []) or \
           ([(s["x"] + 44 * s["face"], FEET - 38)] if s["hold"] and s["hold"][0][2] else []) or ([SLOT[3]] if s["apps"].get(3) == "game" else [])
    for x, y in gold:
        lamps.append((x - cam, y, 40, (1, .74, .3), .8 * (1 + 1.6 * max(0, 1 - abs(t - 14.8) / .5)), 52))
    if 20.9 < t < 22.6:
        lamps.append((RAMX - cam, 190, 60, (.5, 1, .85), 1.6 * (1 - seg(t, 21.2, 22.5)), 110))
    amb = np.array(mix((.46, .41, .50), (.26, .14, .26), dark)) * np.array(mix((1, 1, 1), (.8, .95, 1.25), cold))
    out = light(L, lamps, amb)
    # --- air: halos, sunbeam, dust
    add_glow(out, RAMX - cam, 60, 90, (255, 180, 90), .55 * lamp); add_glow(out, SSDX - cam, 60, 90, (150, 130, 255), .5 * fl * (1 - .6 * dark))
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
    if 14.7 < t < 15.5 or 21.15 < t < 21.7:           # sparkle: the one accent when something works
        a, c = (14.7, SLOT[3]) if t < 16 else (21.15, SLOT[7]); u = (t - a) / .6
        for k in range(10):
            q = k * math.tau / 10; d = 34 + 26 * ease(u); px, py = int(c[0] - cam + math.cos(q) * d), int(c[1] + math.sin(q) * d)
            if u < 1 and 2 < px < W - 4:
                e = 1 + (u < .75); out[py - e:py + e, px - e:px + e] = (255, 240, 170)
    if s["mood"] == "tired":                          # sweat drop
        px = int(hx + 24); py = int(FEET - 112 + (t * 26) % 18); out[py:py + 6, px:px + 4] = (150, 220, 255); out[py - 2:py, px + 1:px + 3] = (150, 220, 255)
    for a, b, st, tx in CAPS:
        if a <= t < b:
            caption(out, tx, 1 if a == 0 else seg(t, a, a + .2), st, (255, 120, 130) if tx == "NEXT BOSS" else CREAM)
    return np.clip(out, 0, 255).astype(np.uint8)


# (time, sound, volume): only actions you can see
SFX = [(1.3, "thud", 1), (1.95, "soft", .7), (3.35, "put", .6), (5.7, "soft", .6), (8.55, "pick", .8), (8.85, "pick", .8), (12.05, "put", 1), (12.55, "put", 1),
       (13.75, "pick", .7), (14.7, "chime", 1), (20.55, "put", .9), (21.12, "thud", .9), (21.45, "chime", .8), (23.3, "boss", 1)]
STEPS = [(9.35, 11.4, .245), (12.7, 13.7, .165), (17.2, 19.9, .42), (22.55, 23.2, .245)]
