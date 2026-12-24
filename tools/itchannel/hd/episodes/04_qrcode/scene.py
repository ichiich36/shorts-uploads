"""IT 13 (QR codes) - the mosaic studio on a bright winter morning. Lime plaster, painted wall tiles, terracotta floor, white beams.
Left: shelf with jars of tesserae and tile racks. Middle: wall mosaic = a real QR code. Right: easel with a poster, sash window with
snowy roofs, work bench. Close-ups: tray() = tiles as bits on a marble slab, phone() = the camera view in the hero's hands.
Colour code: navy = 1, cream = 0, gold = the three big squares and finished letters, cyan = spare math blocks, magenta = doubtful code."""
import math
from props import *
import qr

WW, FLOOR, FEET = 850, 480, 536
NAVY, IVORY, TERRA, PLASTER = (40, 54, 116), (246, 234, 208), (196, 108, 72), (214, 182, 142)
LINEN, STEEL, COPPER, BAD = (222, 208, 180), (150, 160, 176), (206, 120, 70), (226, 60, 140)
PX, PY, TS = 296, 184, 8                     # mosaic origin and tile size
r0 = np.random.default_rng(13)
TONE = r0.normal(1, .06, (25, 25)); TILT = r0.normal(0, .16, (25, 25, 2))
TESS = [(214, 70, 60), (240, 170, 60), (70, 150, 190), (90, 170, 110), (240, 226, 200), (60, 80, 150), (190, 110, 170)]


# ---------------- the mosaic ----------------
def mosaic(ts, glass=.0):
    """25x25 glazed tiles, each with its own tone, tilt, bevel and grout gap; big tiles also get crackle and chips."""
    n = 25 * ts; L = Layer(n, n); tex = .9 + .2 * noise(n, n, max(2, ts // 4), 31)
    for r in range(25):
        for c in range(25):
            col = NAVY if qr.M[r, c] else IVORY
            col = tuple(min(255, v * TONE[r, c]) for v in col); x, y = c * ts, r * ts; g = max(1, ts // 10)
            L.rect(x, y, x + ts - g, y + ts - g, col, bevel=max(1, ts // 9), tex=tex[y:, x:])
            q = L.n[y:y + ts - g, x:x + ts - g]; q[..., 0] += TILT[r, c, 0]; q[..., 1] += TILT[r, c, 1]
            L.rect(x + 1, y + 1, x + 1 + max(1, ts // 5), y + 2, mix(col, (255, 255, 255), .55))
    return L


TILES = mosaic(TS)
up = lambda a, k=TS: np.kron(a, np.ones((k, k), a.dtype))


def put_mosaic(L, x, y, there, glow=None, gcol=CYAN):
    """there: bool 25x25 = tile is on the wall. glow: 0..1 per tile, shifts it to gcol and lets it shine."""
    T = TILES.copy()
    if glow is not None and glow.max() > 0:
        g = up(glow.astype(np.float32)); base = np.asarray(gcol, np.float32)
        tone = np.where(up(qr.M)[..., None], base * .62, base * 1.0 + 20)
        T.rgb = T.rgb * (1 - .85 * g[..., None]) + tone * .85 * g[..., None]; T.em = .62 * g
    T.m &= up(there)
    L.blit(T, x, y)


# ---------------- furniture ----------------
def jar(L, x, y, c, w=24, h=34, lid=COPPER):
    """Glass jar full of small coloured tiles; y = bottom."""
    L.rect(x, y - h, x + w, y, mix(c, (170, 200, 210), .55), bevel=3, edge=.35)
    r = np.random.default_rng(int(x * 7 + y))
    for j in range(int((h - 9) / 4)):
        for i in range(int((w - 5) / 4)):
            L.rect(x + 3 + i * 4, y - 6 - j * 4, x + 6 + i * 4, y - 3 - j * 4, mix(c, (255, 255, 255) if r.random() > .5 else INK, r.uniform(0, .35)))
    L.rect(x + 3, y - h + 3, x + 5, y - 5, (250, 252, 255), em=.25)
    L.rect(x + 1, y - h - 5, x + w - 1, y - h + 1, lid, bevel=2, edge=.3)
    L.rect(x + w * .3, y - h * .52, x + w * .85, y - h * .28, LINEN)
    L.rect(x + w * .4, y - h * .42, x + w * .75, y - h * .38, (120, 100, 90))


def crate(L, x, y, w, h, seed):
    """Wooden tile rack, stacked tiles on edge inside."""
    L.rect(x, y - h, x + w, y, (150, 104, 66), bevel=2, tex=wood(int(h) + 2, int(w) + 2, seed), edge=.35)
    L.rect(x + 4, y - h + 4, x + w - 4, y - 9, (58, 38, 32), bevel=-2); r = np.random.default_rng(seed); q = x + 6
    while q < x + w - 9:
        c = TESS[int(r.integers(0, 7))]; k = int(r.integers(3, 6)); t = int(r.integers(0, 6)); L.rect(q, y - h - 3 + t, q + k, y - 9, c, bevel=1, edge=.3); q += k + 1
    L.rect(x, y - 9, x + w, y, (176, 124, 80), bevel=2, tex=wood(9, int(w) + 2, seed + 1))
    for sx in (x + 4, x + w - 6):
        L.rect(sx, y - 6, sx + 2, y - 4, STEEL)


def bucket(L, x, y, w=36, h=32, c=STEEL, fill=(206, 200, 190)):
    L.poly([(x, y - h), (x + w, y - h), (x + w - 5, y), (x + 5, y)], c, n=(0, .1, 1), edge=.35)
    L.poly([(x + 3, y - h), (x + 8, y - h), (x + 11, y), (x + 7, y)], mix(c, (255, 255, 255), .45), n=(-.5, 0, 1))
    L.poly([(x + w - 8, y - h), (x + w - 1, y - h), (x + w - 6, y), (x + w - 11, y)], mix(c, INK, .35), n=(.6, 0, 1))
    L.ell(x + w / 2, y - h, w / 2, 5, mix(c, INK, .2), flat=.5); L.ell(x + w / 2, y - h, w / 2 - 3, 3.4, fill, flat=.5, edge=0)
    L.rect(x + 3, y - h * .4, x + w - 3, y - h * .4 + 2, mix(c, INK, .3))


def fern(L, x, y, s=1.0, n=9):
    for k in range(n):
        a = -1.35 + 2.7 * k / (n - 1); l = (30 + 7 * math.sin(k * 2.3)) * s; px, py = x, y
        for j in range(7):
            u = (j + 1) / 7; qx = x + math.sin(a) * l * u; qy = y - math.cos(a) * l * u * .7 + 24 * s * u * u
            L.cap(px, py, qx, qy, 1.3, 1, (58, 122, 74), edge=0)
            for d in (-1, 1):
                L.cap(qx, qy, qx + d * 4 * s * (1.2 - u), qy + 4 * s, 1.7, .7, mix((84, 164, 92), (150, 200, 100), (k % 3) * .22), edge=.2)
            px, py = qx, qy


def wall():
    L = Layer(WW, H, PLASTER)
    h = noise(FLOOR, WW, 26, 1) * 5 + noise(FLOOR, WW, 7, 2) * 1.4 + noise(FLOOR, WW, 3, 3, (1, 5)) * .9      # trowel strokes
    L.rgb[:FLOOR] *= (.78 + .24 * noise(FLOOR, WW, 40, 4) + .16 * noise(FLOOR, WW, 5, 5, (1, 3)))[..., None]
    old = np.clip(noise(FLOOR, WW, 55, 6) * 1.7 - .75, 0, 1)[..., None]; L.rgb[:FLOOR] = L.rgb[:FLOOR] * (1 - .5 * old) + np.array((196, 142, 96)) * .5 * old     # older ochre coat shows through
    L.bump(0, 0, WW, FLOOR, h, .55)
    # plaster has fallen off: old bricks look through
    for bx, by, bw, bh, sd in ((236, 60, 74, 74, 1), (520, 336, 46, 62, 2), (0, 36, 60, 50, 3), (650, 40, 80, 56, 4)):
        yy, xx = np.mgrid[0:bh, 0:bw]; d = np.hypot((xx - bw / 2) / (bw / 2), (yy - bh / 2) / (bh / 2)) + (noise(bh, bw, 7, 60 + sd) - .5) * .9
        m = d < .78; rim = (d < .9) & ~m
        row = yy // 9; joint = (yy % 9 < 2) | ((xx + row * 9) % 20 < 2)
        br = np.array((186, 100, 74)) * (.78 + .36 * noise(bh, bw, 8, 70 + sd))[..., None]; br[joint] = (170, 150, 132)
        n = np.zeros((bh, bw, 3), np.float32); n[..., 2] = 1; n[yy % 9 == 2, 1] = -.8; n[yy % 9 == 8, 1] = .8
        L._put(by, bx, rim, (206, 184, 156), None); L._put(by, bx, m, br, n); L.ao[by:by + 4, bx:bx + bw][m[:4]] *= .7
    r = np.random.default_rng(3)                                       # hairline cracks
    for x, y in ((250, 150), (540, 170), (820, 210), (262, 330)):
        for _ in range(22):
            nx, ny = x + r.uniform(-4, 4), y + r.uniform(1, 5); L.cap(x, y, nx, ny, .55, .5, (176, 152, 128), edge=0); x, y = nx, ny
    # painted wall tiles at the bottom
    y0 = 420
    L.rect(0, y0 - 7, WW, y0, (92, 128, 170), bevel=2, tex=.88 + .2 * noise(7, WW, 4, 8))
    for i, x in enumerate(range(0, WW, 20)):
        for j, y in enumerate((y0, y0 + 20)):
            t = r.normal(1, .04); L.rect(x, y, x + 19, y + 19, tuple(v * t for v in (232, 234, 230)), bevel=2)
            b = (70, 112, 176); cx, cy = x + 9.5, y + 9.5
            if (i + j) % 2:
                for a in range(4):
                    L.ell(cx + 4.6 * math.cos(a * 1.5708), cy + 4.6 * math.sin(a * 1.5708), 2.8, 2.8, b, edge=0, flat=1)
                L.ell(cx, cy, 2, 2, (236, 176, 70), edge=0, flat=1)
            else:
                L.poly([(cx, y + 3), (x + 16, cy), (cx, y + 16), (x + 3, cy)], b); L.poly([(cx, y + 6), (x + 13, cy), (cx, y + 13), (x + 6, cy)], (232, 234, 230))
    L.rect(0, y0 + 40, WW, FLOOR, (108, 80, 66), bevel=3, tex=wood(20, WW, 12)); L.shade(0, y0, WW, y0 + 6, .8)
    # white ceiling beam with rafters
    for x in range(20, WW, 118):
        L.rect(x, 0, x + 26, 58, (206, 192, 172), bevel=3, tex=wood(58, 26, 200 + x, True)); L.shade(x + 26, 28, x + 36, 60, .72); L.shade(x, 58, x + 26, 64, .7)
    L.rect(0, 0, WW, 30, (220, 206, 186), bevel=4, tex=wood(30, WW, 9)); L.shade(0, 30, WW, 44, np.repeat(np.linspace(.6, 1, 14, dtype=np.float32)[:, None], WW, 1))
    # terracotta floor, tiles get bigger towards the viewer
    y = FLOOR; k = 0
    while y < H:
        h_ = 11 + k * 6; e = min(H, y + h_); w_ = 34 + k * 10; L.rect(0, y, WW, e, (150, 118, 98)); x = -(k % 2) * (w_ // 2) - 6
        while x < WW:
            t = r.normal(1, .08); c = mix(TERRA, (222, 150, 104), r.uniform(0, .5)); c = tuple(v * t for v in c)
            L.rect(x, y + 1, x + w_ - 2, min(H, y + h_ - 1), c, bevel=1 + (k > 2), tex=.82 + .3 * noise(h_, w_, 5, 300 + k * 31 + x % 97))
            if r.random() < .16:                                       # a chipped corner
                L.poly([(x, y + 1), (x + 7, y + 1), (x, y + 6)], (150, 118, 98))
            x += w_
        y += h_; k += 1
    L.n[FLOOR:, :, 1] -= .5
    L.shade(0, FLOOR, WW, FLOOR + 14, np.repeat(np.linspace(.55, 1, 14, dtype=np.float32)[:, None], WW, 1))
    return L


def build():
    L = wall()
    # ---------- shelf with jars (left)
    x0, x1 = 14, 238
    cast(L, x0, 176, x1, 470, 18, .4)
    L.rect(x0, 170, x1, 476, (128, 88, 60), bevel=4, tex=wood(306, x1 - x0, 102, True))
    L.rect(x0 + 8, 178, x1 - 8, 470, (92, 64, 50), tex=wood(292, x1 - x0 - 16, 103, True)); L.shade(x0 + 8, 178, x1 - 8, 192, .6)
    for i, y in enumerate((236, 294, 352, 412)):
        x = x0 + 14
        L.shade(x0 + 8, y + 7, x1 - 8, y + 20, .62)
        for j in range(6 if i < 3 else 0):
            c = TESS[(i * 3 + j * 2) % 7]; w = 24 + (j + i) % 3 * 3; h = 30 + ((j * 5 + i * 3) % 4) * 4
            if (i, j) in ((1, 2), (2, 4)):                              # a stack of sample tiles instead of a jar
                for q in range(6):
                    L.rect(x + (q % 2) * 2, y - 5 - q * 5, x + 26 + (q % 2) * 2, y - q * 5, TESS[(q + i) % 7], bevel=1, edge=.3)
            else:
                jar(L, x, y, c, w, h, COPPER if j % 2 else (110, 120, 140))
            x += w + 8
        L.rect(x0 + 4, y, x1 - 4, y + 7, (178, 126, 82), bevel=2, tex=wood(7, x1 - x0, 110 + i))
    crate(L, x0 + 12, 412, 62, 44, 501); crate(L, x0 + 80, 412, 56, 40, 502); crate(L, x0 + 142, 412, 64, 46, 503)
    crate(L, x0 + 14, 470, 92, 44, 504); crate(L, x0 + 116, 470, 92, 42, 505)
    for k, (dx, c) in enumerate(((30, (238, 226, 200)), (44, (200, 214, 226)), (57, (238, 226, 200)))):  # plans rolled up on top
        L.cap(x0 + dx, 168 - 5, x0 + dx + 62, 164 - k * 4, 5, 5, c, edge=.3); L.ell(x0 + dx + 62, 164 - k * 4, 3, 3, mix(c, INK, .5), edge=0)
    L.ell(204, 152, 17, 17, (70, 130, 170), edge=.35); L.rect(198, 128, 210, 138, (70, 130, 170), bevel=2); L.rect(195, 125, 213, 130, (236, 226, 204), bevel=1)
    for a in range(-9, 13, 7):
        L.rect(204 + a - 2, 150, 204 + a + 2, 154, (236, 226, 204))
    # ---------- the wall mosaic
    fx0, fy0, fx1, fy1 = PX - 24, PY - 22, PX + 224, PY + 222
    cast(L, fx0, fy0, fx1, fy1 + 4, 14, .45)
    L.rect(fx0, fy0, fx1, fy1, (150, 100, 62), bevel=5, tex=wood(fy1 - fy0, fx1 - fx0, 120), edge=.4)
    for cx in (fx0 + 6, fx1 - 7):
        for cy in (fy0 + 6, fy1 - 7):
            L.ell(cx, cy, 3, 3, COPPER)
    L.rect(fx0 + 10, fy0 + 10, fx1 - 10, fy1 - 10, IVORY, bevel=-2, tex=.93 + .1 * noise(fy1 - fy0, fx1 - fx0, 3, 121))
    m = noise(202, 202, 3, 122); L.rect(PX - 1, PY - 1, PX + 201, PY + 201, (196, 184, 166), tex=.8 + .3 * m)          # mortar bed
    L.bump(PX, PY, PX + 200, PY + 200, noise(200, 200, 3, 123, (1, 4)) * 4, .7)
    for k in range(1, 25):
        L.rgb[PY + k * TS - 1, PX:PX + 200] *= .84; L.rgb[PY:PY + 200, PX + k * TS - 1] *= .84
    # ---------- easel with the poster
    ex = 612
    for a, b in ((ex - 14, ex - 44), (ex + 14, ex + 44)):
        L.cap(a, 214, b, 528, 3.5, 3.5, (170, 118, 74)); L.shade(b - 12, 524, b + 14, 532, .7)
    L.cap(ex, 204, ex, 236, 4, 4, (170, 118, 74)); L.shade(ex - 44, 244, ex + 56, 408, .7)
    L.rect(ex - 50, 236, ex + 50, 398, (250, 242, 226), bevel=2, tex=.94 + .08 * noise(162, 100, 4, 140), edge=.25)
    L.rect(ex - 50, 236, ex + 50, 268, BAD, bevel=2); L.text("FREE", ex, 243, "mid", (255, 246, 250))
    L.text("WIFI", ex, 274, "mid", (60, 40, 70))
    q = 3                                                              # a different printed code, stuck on slightly crooked
    L.shade(ex - 38, 300, ex + 44, 386, .85); L.rect(ex - 40, 297, ex + 41, 380, (255, 252, 250), bevel=1, edge=.2)
    F = fake_code()
    L.rect(ex - 37, 300, ex + 38, 375, (255, 252, 250)); L._put(300, ex - 37, np.kron(F, np.ones((q, q), bool)), (150, 26, 92))
    L.rect(ex - 58, 398, ex + 58, 406, (190, 136, 86), bevel=2, tex=wood(8, 116, 141))
    # ---------- sash window with snowy roofs, bench below
    wx0, wx1, wy0, wy1 = 684, 826, 168, 380
    cast(L, wx0, wy0, wx1, wy1, 12, .3)
    L.rect(wx0 - 4, wy0 - 4, wx1 + 4, wy1 + 4, (236, 232, 222), bevel=4, tex=wood(wy1 - wy0 + 8, wx1 - wx0 + 8, 150, True))
    L.glass = np.zeros((H, WW), bool)
    for i in range(3):
        for j in range(4):
            a, b = wx0 + 7 + i * 44, wy0 + 8 + j * 50
            L.rect(a - 1, b - 1, a + 41, b + 47, (200, 196, 190), bevel=-2); L.glass[b:b + 46, a:a + 40] = True
    L.rect(wx0 - 12, wy1, wx1 + 12, wy1 + 9, (240, 234, 222), bevel=3); L.shade(wx0 - 8, wy1 + 9, wx1 + 8, wy1 + 20, .72)
    L.poly([(800, 356), (822, 356), (819, 380), (803, 380)], (196, 100, 66), n=(-.2, 0, 1), edge=.35)
    for a, l in ((-40, 20), (-15, 28), (12, 26), (38, 18)):
        L.cap(811, 356, 811 + math.sin(math.radians(a)) * l, 356 - math.cos(math.radians(a)) * l, 2, 4, (90, 160, 90))
    jar(L, 690, 380, TESS[1], 20, 24); jar(L, 713, 380, TESS[2], 18, 20, (110, 120, 140))
    L.rect(672, 424, 850, 436, (196, 146, 96), bevel=3, tex=wood(12, 178, 160)); L.shade(680, 436, 850, 448, .6)
    for lx in (682, 832):
        L.rect(lx, 436, lx + 12, 524, (150, 104, 66), bevel=2, tex=wood(88, 12, 161, True)); L.shade(lx - 4, 520, lx + 18, 530, .7)
    L.rect(690, 486, 836, 494, (160, 112, 72), bevel=2, tex=wood(8, 146, 162)); crate(L, 700, 486, 60, 34, 506); bucket(L, 776, 486, 38, 34, (190, 90, 70), (230, 224, 214))
    # on the bench: a round mosaic plate in progress, tile cutter, hammer
    L.ell(712, 412, 26, 12, (150, 100, 62), flat=.6); L.ell(712, 410, 23, 10, (210, 200, 180), flat=.8, edge=0)
    for k in range(26):
        a = k * .55; R = .35 + .6 * ((k * 7) % 10) / 10; L.rect(710 + 21 * R * math.cos(a), 408 + 9 * R * math.sin(a), 714 + 21 * R * math.cos(a), 411 + 9 * R * math.sin(a), TESS[k % 7], bevel=1)
    L.rect(748, 416, 812, 424, STEEL, bevel=2); L.rect(750, 408, 810, 411, (200, 206, 216), bevel=1); L.rect(772, 402, 786, 416, (200, 60, 54), bevel=2)
    L.cap(780, 404, 806, 382, 2.5, 3, (60, 60, 72)); L.ell(807, 381, 4, 4, (200, 60, 54))
    # ---------- hanging ferns and a drying line with cloths
    for hx, hy, s in ((262, 74, .95), (566, 82, 1.05), (840, 80, .9)):
        for d in (-11, 0, 11):
            L.cap(hx, 30, hx + d, hy + 4, .6, .6, (150, 116, 80), edge=0)
        L.poly([(hx - 14, hy + 2), (hx + 14, hy + 2), (hx + 9, hy + 20), (hx - 9, hy + 20)], (208, 172, 120), n=(0, .1, 1), edge=.35)
        for k in range(3):
            L.rect(hx - 12 + k, hy + 6 + k * 5, hx + 12 - k, hy + 7 + k * 5, (160, 122, 78))
        fern(L, hx, hy + 2, s)
    # ---------- front floor: dust sheet, buckets, rack, loose tiles
    L.shade(236, 566, 470, 634, .82)
    L.poly([(250, 562), (452, 558), (478, 622), (226, 628)], LINEN, n=(0, -.45, 1), edge=.3)
    fold = noise(H, WW, 13, 170, (1, 3)); m = np.zeros((H, WW), bool); im = Image.new("1", (WW, H)); ImageDraw.Draw(im).polygon([(251, 563), (451, 559), (476, 621), (228, 627)], fill=1); m = np.asarray(im)
    gy, gx = np.gradient(fold * 9); L.n[m, 0] -= gx[m]; L.n[m, 1] -= gy[m]
    for k in range(60):                                                # paint and mortar spots on the sheet
        x, y = r0.uniform(250, 455), r0.uniform(566, 618); L.ell(x, y, r0.uniform(1, 3), r0.uniform(.8, 1.8), TESS[int(r0.integers(0, 7))] if k % 3 else (190, 180, 166), edge=0, flat=1)
    bucket(L, 262, 604, 40, 36); L.cap(290, 574, 306, 546, 2.4, 2.4, (176, 122, 76)); L.cap(276, 570, 268, 540, 2, 3.4, (200, 70, 56))
    crate(L, 60, 600, 116, 40, 507); L.shade(56, 598, 180, 608, .7); bucket(L, 188, 588, 32, 28, (90, 130, 170), (240, 236, 226))
    crate(L, 566, 612, 96, 38, 508); L.shade(562, 610, 666, 620, .7)
    bucket(L, 682, 600, 40, 36, COPPER, (90, 150, 180)); L.shade(684, 598, 724, 608, .75); crate(L, 748, 616, 92, 44, 509); L.shade(744, 614, 846, 624, .7)
    for k in range(64):
        x, y = r0.uniform(0, WW), r0.uniform(556, 636); s = 3 + (y - 540) / 26
        if 250 < x < 480 or 556 < x < 670:
            continue
        L.shade(x, y + s * .6, x + s + 2, y + s * .6 + 2, .7); L.rect(x, y, x + s, y + s * .65, TESS[int(r0.integers(0, 7))], bevel=1, edge=.3)
    L.m[:] = True
    return L


def fake_code():
    """25x25 of random dots with finder squares: looks like a code, says nothing."""
    F = np.random.default_rng(66).random((25, 25)) < .48; F[qr.FIX] = qr.M[qr.FIX]; return F


BASE = build()
CLOUD = noise(H, WW + 200, 22, 9, (1, 2.4)) * .7 + noise(H, WW + 200, 7, 10, (1, 2)) * .3


def window(L, cam, t):
    """Blue winter sky, snowy roofs, smoke from a chimney."""
    g = BASE.glass[:, cam:cam + W]
    if not g.any():
        return
    X = XX + cam; v = np.clip((YY - 170) / 170, 0, 1); v = np.floor(v * 10 + BT) / 10
    sky = np.array((96, 170, 236)) + (np.array((226, 240, 250)) - np.array((96, 170, 236))) * v[..., None]
    o = cam + int(t * 2); cl = CLOUD[:, o:o + W]; q = YY < 292; sky[(cl > .56) & q] = (222, 234, 248); sky[(cl > .62) & q] = (250, 252, 255)
    far = 306 + 10 * np.sin(X / 17) + 5 * np.sin(X / 6); sky[YY > far] = (196, 214, 236); sky[(YY > far) & (np.sin(X * 1.3) > .5) & (YY < far + 16)] = (120, 150, 160)
    for hx, hy, hw, c in ((704, 330, 34, (214, 150, 110)), (764, 318, 42, (190, 110, 90)), (812, 336, 30, (222, 186, 130))):
        body = (np.abs(X - hx) < hw * .8) & (YY > hy); sky[body] = c
        for wx in (-14, 8):
            for wy in (12, 32):
                sky[(np.abs(X - hx - wx - 3) < 4) & (np.abs(YY - hy - wy) < 5)] = (80, 96, 130)
        roof = np.abs(X - hx) < (YY - hy + 26) * 1.25; sky[roof & (YY > hy - 26) & (YY < hy + 2)] = (250, 252, 255); sky[roof & (YY >= hy - 1) & (YY < hy + 3)] = (176, 196, 226)
    sky[(np.abs(X - 776) < 5) & (YY > 288) & (YY < 306)] = (150, 90, 76); sky[(np.abs(X - 776) < 7) & (YY > 285) & (YY < 290)] = (250, 252, 255)
    for k in range(6):
        u = (t * .16 + k / 6) % 1; sky[np.hypot(X - 776 - 16 * u - 3 * math.sin(k + u * 5), YY - 284 + 66 * u) < 2 + 6 * u] = (236, 240, 246)
    L.rgb[g] = sky[g]; L.em[g] = 1; L.n[g] = (0, 0, 1)


# ---------------- the tiles that fall ----------------
HY, HX = np.nonzero(qr.HOLE); NF = len(HY); _r = np.random.default_rng(4)
T0 = .25 + .95 * np.clip((HX + HY - 24) / 24 * .5 + _r.random(NF) * .6, 0, 1); VX = _r.uniform(-26, 34, NF)
GX = PX + HX * TS + VX * .7; GY = 538 + _r.random(NF) ** .8 * 26; GX = 462 + (GX - 462) * .75 + _r.normal(0, 7, NF); ORD = np.argsort(GY)


def falling(L, cam, t):
    for i in ORD:
        a = t - T0[i]
        if a <= 0:
            continue
        x0, y0 = PX + HX[i] * TS, PY + HY[i] * TS; fall = math.sqrt(2 * (GY[i] - y0) / 900); u = min(1, a / fall)
        c = NAVY if qr.M[HY[i], HX[i]] else IVORY; c = tuple(v * TONE[HY[i], HX[i]] for v in c)
        x = x0 + (GX[i] - x0) * u - cam; y = y0 + 450 * min(a, fall) ** 2
        b = a - fall
        if 0 < b < .22:
            y -= 9 * math.sin(b / .22 * math.pi)
        if u < 1 or b < .22:
            s = 5 + 2 * abs(math.sin(a * 17 + i)); L.rect(x, y, x + s, y + 12 - s, c, bevel=1, edge=.3)
        else:
            L.shade(x - 1, y + 4, x + 9, y + 7, .8); L.rect(x, y, x + 7, y + 5, c, bevel=1, edge=.35)


SUN = (1.0, .93, .78)
_y = np.clip((YY - 170) / 380, 0, 1.2)


def beams(out, cam, t):
    """Sun shafts from the window down to the floor on the left, plus the lit panes on the tiles."""
    X = XX + cam; s = X + (YY - 170) * .95
    k = np.zeros((H, W), np.float32)
    for i in range(3):
        c = 720 + i * 44 + 190; k = np.maximum(k, np.clip(1 - np.abs(s - c - 30 * _y) / 26, 0, 1))
    k *= np.clip(1.15 - _y, 0, 1) * (YY > 180) * (X < 830 - (YY - 170) * .3) * (.92 + .08 * math.sin(t * .7))
    out += (np.floor(k * 5 + BT) / 5)[..., None] * np.array((44, 36, 18), np.float32)
    p = np.zeros((H, W), bool)                                         # light patches on the floor
    for i in range(3):
        for j in range(2):
            u = (X - (470 + i * 62) + (YY - 520) * 1.1); q = YY - (506 + j * 34); p |= (u > 0) & (u < 50) & (q > 0) & (q < 28)
    out[p] = out[p] * 1.22 + (12, 10, 2)
    r = np.random.default_rng(5)
    for i in range(46):                                                # dust in the sun
        px = 380 + r.uniform(0, 420) + 7 * math.sin(t * .8 + i) - cam; py = 230 + (r.uniform(0, 280) + t * 5) % 280
        if 0 <= px < W:
            out[int(py), int(px)] += (70, 62, 40)


def handy(L, x, y, on=CYAN):
    """Small phone in the raised hand."""
    L.rect(x - 7, y - 24, x + 7, y + 3, INK); L.rect(x - 6, y - 23, x + 6, y + 2, (54, 58, 78), bevel=1); L.rect(x - 4, y - 20, x + 4, y - 2, on, em=.9)


def room(t, cam, hx, mood="calm", walk=None, face=1, there=None, glow=None, gcol=CYAN, phone=False, scan=None, ok=0.0, pile=99.0, happy=False, look=1.0):
    L = BASE.crop(cam, W); td = math.floor(t * 12) / 12
    window(L, cam, t); put_mosaic(L, PX - cam, PY, np.ones((25, 25), bool) if there is None else there, glow, gcol)
    hand = (26, -76)
    put_hero(L, hx - cam, FEET, hero(td, walk, None, hand if phone else None, look, face, mood))
    if phone:
        handy(L, hx - cam + face * hand[0], FEET + hand[1] - 2)
    falling(L, cam, pile)
    lamps = [(760 - cam, 210, 190, SUN, 1.12, 620), (420 - cam, -60, 260, (1, .96, .88), .8, 460), (60 - cam, 120, 240, (.75, .86, 1), .5, 380)]
    if phone:
        lamps.append((hx - cam + face * hand[0], FEET + hand[1] - 12, 26, (.4, .95, 1), .5, 40))
    out = light(L, lamps, np.array((.40, .42, .50)), 11)
    beams(out, cam, t)
    if scan is not None and 0 < scan < 1:                              # cyan scan line over the mosaic
        y = int(PY - 8 + 216 * scan); a, b = max(0, PX - 12 - cam), PX + 212 - cam
        z = out[y - 22:y, a:b]; z += (np.floor(np.linspace(0, 1, 22)[:, None] ** 2 * 5 + BT[:22, a:b]) / 5)[..., None] * np.array((10, 90, 100)); out[y:y + 3, a:b] = (150, 250, 255)
    if ok > 0:                                                         # green tick
        cx, cy, R = PX + 100 - cam, PY + 100, int(34 * min(1, ok * 1.0) + 5 * math.sin(math.pi * min(1, ok)))
        d = np.hypot(XX - cx, YY - cy); out[d < R + 4] = INK; out[d < R] = (62, 190, 104); out[(d < R - 3) & (YY < cy - 6)] = (84, 212, 124)
        if ok > .5:
            im = Image.new("1", (W, H)); ImageDraw.Draw(im).line([(cx - 16, cy + 1), (cx - 5, cy + 13), (cx + 17, cy - 12)], fill=1, width=8); out[np.asarray(im)] = (255, 255, 246)
    return out


# ---------------- close-up 1: tiles as bits on the marble slab ----------------
WORD = "LIT"; BITS = [[int(b) for b in format(ord(c), "08b")] for c in WORD]
CS, BX, BY = 46, (24, 134, 244), 172                                   # tile size, block x, block y (each block 2 x 4 tiles = one letter)


def big_tile(c, seed, s=CS):
    L = Layer(s + 2, s + 2); q = s - 3; im = Image.new("1", (q, q)); ImageDraw.Draw(im).rounded_rectangle((0, 0, q - 1, q - 1), 5, fill=1)
    n = np.zeros((q, q, 3), np.float32); n[..., 2] = 1
    for k in range(6):
        v = 1.15 - k * .17; n[k:q - k, k, 0] = -v; n[k:q - k, q - 1 - k, 0] = v; n[k, k:q - k, 1] = -v; n[q - 1 - k, k:q - k, 1] = v
    f = noise(q, q, 4, seed); cr = np.abs(noise(q, q, 9, seed + 50) - .5) < .012; tex = .84 + .22 * f + .1 * noise(q, q, 14, seed + 9); tex[cr] *= .8     # glaze and crackle
    L._put(1, 1, np.asarray(im), np.asarray(c, np.float32) * tex[..., None], n)
    L.rect(7, 6, 7 + q // 3, 8, mix(c, (255, 255, 255), .7)); L.rect(6, 7, 8, 14, mix(c, (255, 255, 255), .5))
    r = np.random.default_rng(seed * 7 + 3)
    if r.random() < .35:                                               # chip in the glaze
        x, y = int(r.integers(8, q - 14)), q if r.random() < .5 else 1; w = r.integers(5, 10); L.ell(x, y, w * .6, 2.6, mix(c, (210, 160, 120), .75), edge=.2)
    return L.outline(mix(c, INK, .75))


BT_ = [[big_tile(NAVY if b else IVORY, 900 + i * 8 + j) for j, b in enumerate(bs)] for i, bs in enumerate(BITS)]
LET = []
for i, ch in enumerate(WORD):
    q = big_tile(GOLD, 960 + i, 60); m = np.kron(tmask(ch, "big"), np.ones((2, 2), bool)); x, y = 30 - m.shape[1] // 2, 30 - m.shape[0] // 2
    q.stamp(x + 2, y + 2, m, (150, 90, 20)); q.stamp(x, y, m, INK); LET.append(q)


def slab():
    L = Layer(W, H, (112, 130, 132))                                    # grey-green slate with split layers, scratches and mortar dust
    a = noise(H, W, 50, 600, (1, 2)) + .4 * noise(H, W, 16, 601, (1, 3)); lay = np.floor(a * 9) / 9
    L.rgb *= (.74 + .3 * lay + .12 * noise(H, W, 5, 602) + .1 * noise(H, W, 2, 604))[..., None]
    L.bump(0, 0, W, H, lay * 9 + noise(H, W, 4, 605) * 1.6, .5)
    d = np.clip(noise(H, W, 34, 606) * 1.9 - 1.0, 0, 1)[..., None] * .4; L.rgb = L.rgb * (1 - d) + np.array((206, 198, 184)) * d
    r = np.random.default_rng(17)
    for _ in range(26):
        x, y, g, l = r.uniform(0, W), r.choice((r.uniform(0, 96), r.uniform(496, 640))), r.uniform(-.5, .5), r.uniform(14, 60)
        L.cap(x, y, x + l * math.cos(g), y + l * math.sin(g), .5, .4, (160, 174, 172), edge=0)
    tx0, ty0, tx1, ty1 = 10, 156, 350, 490
    L.shade(tx0 - 4, ty0 + 10, tx1 + 8, ty1 + 14, .6)
    L.rect(tx0, ty0, tx1, ty1, (158, 106, 66), bevel=5, tex=wood(ty1 - ty0, tx1 - tx0, 610), edge=.4)
    L.rect(tx0 + 9, ty0 + 9, tx1 - 9, ty1 - 9, (190, 176, 156), bevel=-3, tex=.8 + .3 * noise(ty1 - ty0, tx1 - tx0, 3, 611))
    L.bump(tx0 + 12, ty0 + 12, tx1 - 12, ty1 - 12, noise(ty1 - ty0 - 24, tx1 - tx0 - 24, 4, 612, (4, 1)) * 5, .8)  # combed mortar
    for bx in BX:                                                      # empty letter places
        L.rect(bx + 15, 366, bx + 77, 428, (120, 104, 92), bevel=-3)
    L.rect(28, 438, 332, 474, (120, 104, 92), bevel=-3)
    for k in range(30):
        x, y = r0.uniform(4, W - 10), r0.choice((r0.uniform(28, 88), r0.uniform(498, 634))); s = r0.uniform(7, 12); c = TESS[k % 7]
        L.shade(x + 1, y + s - 2, x + s + 3, y + s + 2, .7); L.rect(x, y, x + s, y + s, c, bevel=2, edge=.3)
    # tools in front: nippers, sponge, brush, loose tesserae
    sh = Layer(W, H)
    for q in (-1, 1):
        sh.cap(72, 570, 134, 584 + 24 * q, 4, 6, INK); sh.cap(72, 570, 46, 570 - 8 * q, 6, 3, INK)
    sh.cap(322, 648, 314, 540, 7, 11, INK); L.ao[sh.m] *= .55
    for s in (-1, 1):
        L.cap(66, 560, 66 + 62, 560 + 24 * s + 14, 4, 6, (200, 60, 54)); L.cap(66, 560, 40, 560 - 8 * s, 6, 3, STEEL)
    L.ell(66, 560, 5, 5, (96, 104, 120))
    L.shade(206, 560, 292, 606, .75); L.rect(200, 540, 284, 596, (240, 196, 84), bevel=6, tex=.82 + .3 * noise(56, 84, 3, 620), edge=.3)
    for k in range(34):
        x, y = r0.uniform(206, 278), r0.uniform(546, 590); L.ell(x, y, r0.uniform(1, 3), r0.uniform(1, 2.4), (190, 140, 50), edge=0)
    L.cap(316, 640, 308, 566, 5, 6, (176, 122, 76)); L.rect(299, 548, 318, 566, STEEL, bevel=2); L.poly([(299, 548), (318, 548), (321, 512), (298, 514)], (120, 90, 70), edge=.3)
    for k in range(6):
        L.cap(301 + k * 3.4, 546, 300 + k * 3.9, 516, .7, .6, (170, 134, 104), edge=0)
    L.m[:] = True
    return L


SLAB = slab()
MSG = "LIT WITHIN"


def tray(t, placed, ones, zeros, letters, typed):
    """placed 0..24 tiles set, ones/zeros 0..1 = digits shown, letters 0..3, typed = characters of the message."""
    L = SLAB.copy()
    for i in range(3):
        for j in range(8):
            u = min(1, max(0, placed - (i * 8 + j)))
            if u <= 0:
                continue
            x, y = BX[i] + (j % 2) * CS, BY + (j // 2) * CS; h = (1 - ease(u)) * 26
            L.shade(x + 2 + h * .5, y + 4 + h * .5, x + CS + h * .5 + 2, y + CS + 2 + h * .5, .72); L.blit(BT_[i][j], x - 1, y - 1 - h)
            d = (ones if BITS[i][j] else zeros)
            if d > 0:
                m = tmask(str(BITS[i][j]), "big"); k = int((1 - d) * 8); cx, cy = x + (CS - 3 - m.shape[1]) // 2, y + (CS - 3 - m.shape[0]) // 2 - k
                L.stamp(cx + 2, cy + 2, m, (16, 20, 50) if BITS[i][j] else (196, 176, 140)); L.stamp(cx, cy, m, (150, 240, 255) if BITS[i][j] else (120, 70, 40), em=.55)
        u = min(1, max(0, letters - i))
        if u > 0:
            h = (1 - ease(u)) * 22; L.shade(BX[i] + 18 + h * .4, 370 + h * .4, BX[i] + 78 + h * .4, 430 + h * .4, .7); L.blit(LET[i], BX[i] + 15, 366 - h)
    n = int(typed)
    if n > 0:
        full = tmask(MSG, "big"); x0 = 180 - full.shape[1] // 2; m = tmask(MSG[:n].rstrip(), "big")
        L.rect(34, 442, 326, 470, (44, 36, 60), bevel=2); L.stamp(x0, 456 - full.shape[0] // 2, m, (255, 214, 110), em=.8)
    lamps = [(300, -40, 200, SUN, 1.5, 560), (20, 520, 260, (.8, .9, 1), .5, 420)]
    if letters > 0:
        lamps.append((BX[min(2, int(max(0, letters - .01)))] + 46, 400, 40, (1, .8, .4), .5, 60))
    out = light(L, lamps, np.array((.42, .43, .5)), 11)
    for x in (70, 210):                                                 # window light lying across the slab
        s = XX + YY * .5 - x - 150; b = (s > 0) & (s < 96); out[b] *= 1.09
    return out


# ---------------- close-up 2: the phone in both hands ----------------
SX0, SY0, SX1, SY1 = 70, 178, 290, 500


def big_code(ts, codeM, dark, light_, paper):
    n = 25 * ts; q = 3 * ts; im = np.empty((n + 2 * q, n + 2 * q, 3), np.float32); im[:] = paper
    r = np.random.default_rng(8); g = np.where(codeM[..., None], np.asarray(dark, np.float32), np.asarray(light_, np.float32)) * r.normal(1, .06, (25, 25, 1))
    a = np.kron(g, np.ones((ts, ts, 1), np.float32)); e = np.tile(np.arange(ts), 25); a[e == ts - 1] *= .8; a[:, e == ts - 1] *= .8; a[e == 0] *= 1.12; a[:, e == 0] *= 1.08
    im[q:q + n, q:q + n] = a; return im


QT = 6
CODE = big_code(QT, qr.M, NAVY, IVORY, IVORY); FCODE = big_code(QT, fake_code(), (150, 26, 92), (255, 250, 248), (255, 250, 248))
VIEW = (np.array((206, 190, 166)) * (.84 + .2 * noise(520, 520, 30, 700) + .1 * noise(520, 520, 4, 701))[..., None]).astype(np.float32)


def view(code, squares=0.0, arrow=0.0, hole=False, paper=False):
    """520x520 picture that the camera sees, code in the middle. squares 0..3 = finder squares found (gold)."""
    v = VIEW.copy(); c = code.copy(); q = 3 * QT; n = c.shape[0]; a = 260 - n // 2
    if hole:
        for r, k in zip(HY, HX):
            c[q + r * QT:q + r * QT + QT, q + k * QT:q + k * QT + QT] = VIEW[r * QT:r * QT + QT, k * QT:k * QT + QT] * .92
    for i, (fy, fx) in enumerate(((0, 0), (0, 18), (18, 0))):
        u = min(1, max(0, squares - i))
        if u > 0:
            y, x = q + fy * QT, q + fx * QT; box = c[y:y + 42, x:x + 42]; dk = qr.M[fy:fy + 7, fx:fx + 7].repeat(QT, 0).repeat(QT, 1)
            box[dk] = box[dk] * (1 - u) + np.array((240, 150, 20)) * u; box[~dk] = box[~dk] * (1 - u) + np.array((255, 238, 170)) * u
            p = 5 + int((1 - u) * 10)
            for w_ in range(3):
                b = p - w_; c[y - b, x - b:x + 42 + b] = c[y + 41 + b, x - b:x + 42 + b] = c[y - b:y + 42 + b, x - b] = c[y - b:y + 42 + b, x + 41 + b] = (250, 170, 30)
    f = 12; v[a - f + 6:a + n + f + 8, a - f + 6:a + n + f + 8] *= .72; v[a - f:a + n + f, a - f:a + n + f] = np.array((250, 242, 230) if paper else (150, 100, 62)) * (.96 + .05 * noise(n + 2 * f, n + 2 * f, 3, 702) if paper else .85 + .3 * noise(n + 2 * f, n + 2 * f, 3, 702))[..., None]
    v[a - f:a - f + 2, a - f:a + n + f] *= 1.25; v[a + n + f - 2:a + n + f, a - f:a + n + f] *= .7; v[a:a + n, a:a + n] = c
    if paper:                                                           # the poster around it
        v[a - 82:a - f, a - f:a + n + f] = BAD; v[a - f - 3:a - f, a - f:a + n + f] = (170, 36, 100); m = tmask("FREE WIFI", "mid"); v[a - 58:a - 58 + m.shape[0], 260 - m.shape[1] // 2:260 - m.shape[1] // 2 + m.shape[1]][m] = (255, 246, 250)
    if arrow > 0:
        im = Image.new("1", (520, 520)); d = ImageDraw.Draw(im); y = a - 20 - int(6 * arrow)
        d.polygon([(260, y - 32), (240, y - 12), (280, y - 12)], fill=1); d.rectangle((253, y - 12, 267, y + 4), fill=1); m = np.asarray(im)
        p = np.pad(m, 2); o = np.zeros_like(m)
        for dy in range(5):
            for dx in range(5):
                o |= p[dy:dy + 520, dx:dx + 520]
        v[o] = INK; v[m] = GOLD
    return v


def phone_base(cam):
    """Phone, both hands and a calm, out-of-focus piece of the studio behind them."""
    B = BASE.crop(cam, W); put_mosaic(B, PX - cam, PY, ~qr.HOLE); window(B, cam, 0)
    bg = light(B, [(760 - cam, 210, 190, SUN, 1.1, 620), (420 - cam, -60, 260, (1, .96, .88), .8, 460)], np.array((.4, .42, .5)), 11)
    im = Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8)).resize((72, 128), Image.BOX).resize((108, 192), Image.BICUBIC).resize((W, H), Image.BICUBIC)
    L = Layer(W, H); L.rgb[:] = np.asarray(im, np.float32) * .74; L.em[:] = 1; L.m[:] = True
    x0, y0, x1, y1 = 58, 158, 302, 536; L.shade(0, 0, W, H, 1)
    for s in (0, 1):                                                    # sleeves, cuffs, palms and finger tips behind the phone
        f = (lambda x: W - x) if s else (lambda x: x); q = Layer(W, H)
        q.cap(f(-10), 690, f(30), 584, 46, 38, TUNIC, edge=0)
        for k in range(4):                                              # folds in the sleeve
            q.cap(f(-14 + k * 6), 640 - k * 4, f(26 + k * 9), 634 - k * 9, 1.2, .8, mix(TUNIC, INK, .4), edge=0)
        q.cap(f(-6), 560, f(66), 588, 9, 9, (98, 58, 40), edge=.3); q.cap(f(-4), 557, f(64), 585, 1, 1, GOLD, edge=0)
        q.outline(mix(TUNIC, INK, .7)); L.blit(q, 0, 0); q = Layer(W, H)
        q.cap(f(30), 562, f(48), 470, 31, 24, SKIN, edge=0); q.outline(mix(SKIN, INK, .65)); L.blit(q, 0, 0)
        for k in range(4):
            q = Layer(W, H); q.cap(f(72), 352 + k * 31, f(51), 358 + k * 31, 13, 12, SKIN, edge=0); q.outline(mix(SKIN, INK, .65)); L.blit(q, 0, 0)
    L.rgb[y0 + 14:y1 + 14, x0 + 10:x1 + 8] *= .62
    im = Image.new("1", (x1 - x0, y1 - y0)); ImageDraw.Draw(im).rounded_rectangle((0, 0, x1 - x0 - 1, y1 - y0 - 1), 22, fill=1); m = np.asarray(im); h, w = m.shape
    n = np.zeros((h, w, 3), np.float32); n[..., 2] = 1
    for k in range(5):
        n[:, k, 0] = -1.1 + k * .2; n[:, w - 1 - k, 0] = 1.1 - k * .2; n[k, 30:-30, 1] = -1.1 + k * .2; n[h - 1 - k, 30:-30, 1] = 1.1 - k * .2
    L._put(y0, x0, m, np.array((62, 66, 88)) * (.9 + .2 * noise(h, w, 3, 710))[..., None], n, 0, .6)
    L.rect(x0 + 6, y0 + 14, x1 - 6, y1 - 14, (20, 20, 32)); L.rect(150, y0 + 8, 210, y0 + 12, (24, 24, 36)); L.ell(222, y0 + 10, 3, 3, (60, 90, 140))
    L.ell(180, y1 - 18, 9, 9, (90, 96, 120), flat=.4); L.rect(x1 - 1, 240, x1 + 3, 280, (90, 94, 116), bevel=1)
    return L


def thumb(s, tx, ty):
    """Thumb from the ball of the hand to its tip at tx, ty (left-hand coordinates, s = 1 mirrors it)."""
    f = (lambda x: W - x) if s else (lambda x: x); q = Layer(W, H); jx, jy = 40 + (tx - 40) * .42 - 5, 534 + (ty - 534) * .48
    q.cap(f(30), 556, f(jx), jy, 24, 14, SKIN, edge=0); q.cap(f(jx), jy, f(tx), ty, 14.5, 11.5, SKIN, edge=0)
    cut = YY > 540 + (XX - f(30)) * (.5 if s else -.5); q.outline(mix(SKIN, INK, .65)); q.m &= ~cut
    q.cap(f(jx - 4), jy + 2, f(jx + 7), jy - 4, .8, .8, mix(SKIN, (170, 90, 70), .5), edge=0)
    q.ell(f(tx + 1), ty - 3, 7, 7.5, (252, 214, 190), edge=.22, flat=.6); q.ell(f(tx + 1), ty - 7, 4.5, 2, (255, 240, 226), edge=0, flat=1)
    return q


_pb = {}


PL = [(300, 40, 220, SUN, 1.5, 560), (180, 330, 70, (.8, .9, 1), .35, 160)]


def phone(t, v, ang, dx=0.0, dy=0.0, ui=None, cam=216, corners=True, tap=0.0, scale=1.0):
    """v: picture from view(). ang: tilt of the camera in degrees. ui(out): draws on top of the screen."""
    if cam not in _pb:
        _pb[cam] = light(phone_base(cam), PL, np.array((.45, .44, .48)), 11)
    out = _pb[cam].copy()
    h, w = SY1 - SY0, SX1 - SX0; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); a = math.radians(ang); X, Y = (xx - w / 2 + .5) / scale - dx, (yy - 172 + .5) / scale - dy
    sx = np.clip(260 + X * math.cos(a) + Y * math.sin(a), 0, 519).astype(int); sy = np.clip(260 - X * math.sin(a) + Y * math.cos(a), 0, 519).astype(int)
    scr = v[sy, sx] * 1.02
    for x, y, i, j in ((14, 40, 1, 1), (w - 15, 40, -1, 1), (14, h - 62, 1, -1), (w - 15, h - 62, -1, -1)) * corners:     # view finder corners
        for k in range(3):
            c = (255, 255, 255); q = np.s_[min(y + k * j, y + k * j), min(x, x + 20 * i):max(x, x + 20 * i) + 1]; scr[q] = c; scr[min(y, y + 20 * j):max(y, y + 20 * j) + 1, x + k * i] = c
    scr[:20] = scr[:20] * .35; scr[7:13, 10:34] = (230, 236, 246); scr[7:13, w - 30:w - 12] = (120, 230, 150); scr[8:12, w - 11:w - 9] = (230, 236, 246)
    if ui is not None:
        ui(scr, t)
    q = out[SY0:SY1, SX0:SX1]; q[:] = scr
    g = np.abs((xx + yy * .55) - 250) < 16; q[g] = q[g] * .93 + 16                               # soft reflection on the glass
    for s, tx, ty in ((0, 66, 470), (1, 66 + 40 * tap, 470 - 12 * tap)):  # thumbs in front, the right one wants to tap the link
        L = thumb(s, tx, ty); L.rgb[~L.m] = 0; o = light(L, PL, np.array((.45, .44, .48)), 11)
        sh = np.zeros((H, W), bool); sh[5:, 4:] = L.m[:-5, :-4]; sh &= ~L.m & (YY < 530); out[sh] *= .72; out[L.m] = o[L.m]
    return out


def pill(scr, u, y, s, c, head="OPEN LINK?"):
    """Link preview sliding in at the lower part of the screen."""
    if u <= 0:
        return
    w = 204; h = 58; x0 = (scr.shape[1] - w) // 2; y0 = int(y + (1 - ease(u)) * 60); b = np.empty((h, w, 3), np.float32); b[:] = (252, 250, 246); b[:3] = b[-3:] = b[:, :3] = b[:, -3:] = (60, 50, 80)
    for m, yy, col in ((tmask(head, "small"), 9, (110, 104, 124)), (tmask(s, "small"), 32, c)):
        x = (w - m.shape[1]) // 2; b[yy:yy + m.shape[0], x:x + m.shape[1]][m] = col
    e = min(scr.shape[0], y0 + h); scr[y0:e, x0:x0 + w] = b[:e - y0]
