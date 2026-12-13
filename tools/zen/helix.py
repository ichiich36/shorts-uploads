"""Calm 3D helix-staircase music loop (Ali 13.12.: natural, rhythmic, structured).

A pole with a spiral staircase that turns exactly one step per beat. A ball that bounces straight up and down in place
therefore lands on the NEXT LOWER step every beat (the stairs screw downward under it): every landing is on the beat,
every step is one note of a pentatonic scale (high at the top, low at the bottom). Balls drop in from fixed columns on a
fixed pattern (sparse -> canon -> sweep left/right -> thin out), so the melody is a structured round, never random.
Ballistic arcs with real gravity, squash on impact, contact shadows, steps flash in the ball's colour. Loop-perfect.

  python3 tools/zen/helix.py OUT.mp4 [--palette sunset|ocean|mint|berry] [--stills f ...]
Render ~1 min on 4 cores."""
import argparse, subprocess, wave
import numpy as np
from multiprocessing import Pool
from PIL import Image, ImageDraw, ImageFilter
ap = argparse.ArgumentParser()
ap.add_argument('out'); ap.add_argument('--palette', default='sunset'); ap.add_argument('--stills', type=int, nargs='*')
A = ap.parse_args()
W, H, FPS = 1080, 1920, 30
PALS = {'sunset': [(255, 214, 60), (255, 150, 50), (245, 70, 150), (170, 70, 235)],
        'ocean': [(120, 255, 230), (60, 190, 255), (80, 110, 255), (160, 90, 245)],
        'mint': [(250, 245, 120), (140, 240, 130), (40, 200, 170), (40, 120, 220)],
        'berry': [(255, 235, 150), (255, 120, 120), (220, 60, 190), (110, 60, 230)]}
PAL = np.array(PALS[A.palette], float)
def pal(s):
    x = np.clip(s, 0, 1) * (len(PAL) - 1); i = min(int(x), len(PAL) - 2); f = x - i
    return PAL[i] * (1 - f) + PAL[i + 1] * f


BEAT = 0.5; NB = 50; T = NB * BEAT; NF = int(round(T * FPS))      # 25 s loop
NT, PER = 20, 10                                                 # 20 steps, 10 per turn (2 turns)
DTH = 2 * np.pi / PER; OMEGA = DTH / BEAT                        # one step per beat -> 5 turns per loop
DY, Y0 = 0.24, 0.62
A0 = (3 * np.pi / 2) % DTH                                       # a step centre always points straight at the camera
R0, R1, TH, HW = 0.30, 2.05, 0.12, DTH * 0.46
BR, G, RB = 0.16, 9.0, 1.38                                      # ball radius, gravity, ball distance from pole
FLOOR = 0.0
def step_y(k): return Y0 + k * DY
def step_ang(k, t): return A0 + k * DTH + OMEGA * t
VY0 = (-DY + 0.5 * G * BEAT ** 2) / BEAT                         # launch speed of a one-beat hop one step down
FALL = 1.5 * BEAT                                                # balls fall in for 1.5 beats

# columns (front arc) and the fixed pattern: (landing beat, column)
COLS = [A0 + m * DTH for m in range(PER)]
FRONT = sorted(COLS, key=lambda a: np.sin(a))[:5]                # the 5 angles nearest the camera
FRONT = sorted(FRONT, key=lambda a: np.cos(a))                   # left -> right on screen
L2, L1, C, R1, R2 = range(5)
PATTERN = ([(0, C), (4, C), (8, C)] +                            # 1: a single voice
           [(10, C), (12, L1), (14, C), (16, R1), (18, C)] +      # 2: canon, three voices
           [(20, L2), (22, L1), (24, C), (26, R1), (28, R2)] +    # 3: sweep left -> right
           [(30, R2), (32, R1), (34, C), (36, L1), (38, L2)] +    #    and back
           [(40, C), (44, C)])                                   # 4: thin out to one voice
def top_step_under(phi, t):
    best = -1
    for k in range(NT):
        if abs((phi - step_ang(k, t) + np.pi) % (2 * np.pi) - np.pi) < 1e-6: best = max(best, k)
    return best

BALLS = []          # (t_land, phi, col, k_top, floor bounce list)
EVENTS = []         # (time, step (-1 floor), speed, col)
for (b, col) in PATTERN:
    tl = b * BEAT; phi = FRONT[col]; kt = top_step_under(phi, tl)
    for n in range(kt + 1):
        EVENTS.append(((tl + n * BEAT) % T, kt - n, G * FALL if n == 0 else abs(VY0 - G * BEAT), col))
    # last hop off step 0 to the floor, then damped bounces
    y0 = step_y(0) + 0.0; tt = (VY0 + np.sqrt(VY0 ** 2 + 2 * G * y0)) / G
    t_f = tl + (kt + 1) * BEAT - BEAT + tt; v = abs(VY0 - G * tt)
    fl = [(t_f, v)]
    while v * 0.5 > 0.8:
        t_f += 2 * v / G; v *= 0.5; fl.append((t_f, v))
    for (tf, vf) in fl: EVENTS.append((tf % T, -1, vf, col))
    BALLS.append((tl, phi, col, kt, fl))

def ball_state(ball, t):
    """-> (y, squash, alpha-scale, step under) or None."""
    tl, phi, col, kt, fl = ball
    d = (t - (tl - FALL) + T) % T - FALL                          # time relative to the first landing
    end = fl[-1][0] - tl + 2 * fl[-1][1] / G + 0.9
    if d < -FALL or d > end: return None
    if d < 0:                                                     # falling in
        return step_y(kt) + 0.5 * G * d * d, 1.0, min(1.0, (d + FALL) / 0.25), kt
    n, tau = divmod(d, BEAT); n = int(n)
    sq = 1.0 - 0.16 * np.exp(-tau / 0.028) * (1 if n <= kt else 0)
    if n < kt:                                                    # hop step kt-n -> kt-n-1
        return step_y(kt - n) + VY0 * tau - 0.5 * G * tau * tau, sq, 1.0, kt - n - (tau > BEAT * 0.5)
    t_hop = tl + kt * BEAT
    tf0 = fl[0][0]
    tabs = tl + d
    if tabs < tf0:                                                # last hop off the bottom step
        tau = tabs - t_hop
        return step_y(0) + VY0 * tau - 0.5 * G * tau * tau, sq, 1.0, (0 if tau < BEAT * 0.5 else -1)
    for i, (tf, vf) in enumerate(fl):                             # floor bounces
        nxt = fl[i + 1][0] if i + 1 < len(fl) else tf + 2 * vf * 0.5 / G
        if tabs < nxt or i == len(fl) - 1:
            tau = tabs - tf; vv = vf * 0.5
            y = max(0.0, vv * tau - 0.5 * G * tau * tau) if i + 1 < len(fl) else 0.0
            sqf = 1.0 - 0.14 * np.exp(-tau / 0.028) * min(1, vf / 4)
            fade = 1.0 if i + 1 < len(fl) else max(0.0, 1 - max(0.0, tau - 0.35) / 0.5)
            return FLOOR + y, sqf, fade, -1
    return None

def pulse(t, k):
    v, c = 0.0, 0
    for (te, ks, sp_, col) in EVENTS:
        if ks != k: continue
        dd = (t - te) % T
        if dd < 1.0:
            w = np.exp(-dd / 0.22)
            if w > v: v, c = w, col
    return v, c

# ---- camera ----
CAM = np.array([0.0, 5.4, -12.5]); TGT = np.array([0.0, 3.0, 0.0])
fw = TGT - CAM; fw /= np.linalg.norm(fw)
rt = np.cross(np.array([0, 1.0, 0]), fw); rt /= np.linalg.norm(rt)
up = np.cross(fw, rt)
FOC = 3.05 * W / 2
def proj(p):
    d = p - CAM; z = d @ fw
    return (W / 2 + FOC * (d @ rt) / z, H * 0.50 - FOC * (d @ up) / z, z)
LIGHT = np.array([-0.5, 0.9, -0.6]); LIGHT /= np.linalg.norm(LIGHT)
DISC_R, DISC_Y = 3.2, FLOOR - 0.02
def disc_poly(r, y, n=96):
    return [tuple(proj(np.array([r * np.cos(a), y, r * np.sin(a)]))[:2]) for a in np.linspace(0, 2 * np.pi, n)]
# ---- sprites ----
S = 128
yy, xx = np.mgrid[-1:1:S * 1j, -1:1:S * 1j]
rr = xx ** 2 + yy ** 2; nz = np.sqrt(np.clip(1 - rr, 0, 1))
nrm = np.stack([xx, -yy, -nz], -1)
L2 = np.array([-0.5, 0.75, -0.45]); L2 /= np.linalg.norm(L2)
ndl = nrm @ L2
wrap = np.clip((ndl + 0.35) / 1.35, 0, 1)                 # soft wrap lighting
hv = L2 + np.array([0, 0, -1.0]); hv /= np.linalg.norm(hv)
spec = np.clip(nrm @ hv, 0, 1)
sheen = spec ** 10 * 0.18 + spec ** 70 * 0.9              # broad soft sheen + tight highlight
bounce = np.clip(-nrm[..., 1] * 0.6 + 0.1, 0, 1) * (1 - nz) ** 1.5   # warm light bounced from below
rim = (1 - nz) ** 3.2
ALPHA = np.clip((1 - np.sqrt(rr)) * S / 2, 0, 1)
_cache = {}
def sprite(ci, d, glow, dk):
    key = (ci, d, glow, dk)
    if key not in _cache:
        col = pal(ci / 63)
        shade = wrap ** 1.35                                # darker core shadow
        deep = (col / 255) ** 1.6 * 255 * 0.55             # shadows turn saturated + darker, not grey
        rgb = deep[None, None] * (1 - shade[..., None]) + col[None, None] * shade[..., None] * 1.08
        rgb = rgb + bounce[..., None] * col[None, None] * 0.35 + rim[..., None] * (col[None, None] * 0.4 + 70) * 0.55
        rgb = rgb * dk + 255 * sheen[..., None] * 0.9 + glow * 70
        img = np.dstack([np.clip(rgb, 0, 255), ALPHA * 255]).astype(np.uint8)
        _cache[key] = Image.fromarray(img, 'RGBA').resize((d, d), Image.LANCZOS)
    return _cache[key]

def make_bg():
    yy_, xx_ = np.mgrid[0:H, 0:W].astype(np.float32)
    haze = np.exp(-(((xx_ - W / 2) / 360) ** 2 + ((yy_ - H * 0.42) / 540) ** 2)) * 28
    im = Image.fromarray(np.clip(np.repeat(haze[..., None], 3, 2), 0, 255).astype(np.uint8))
    dr = ImageDraw.Draw(im)
    for k in range(40):
        dr.polygon(disc_poly(DISC_R, DISC_Y - 0.30 * (1 - k / 40)), fill=(14 + k // 2, 14 + k // 2, 17 + k // 2))
    mask = Image.new('L', (W, H), 0); ImageDraw.Draw(mask).polygon(disc_poly(DISC_R, DISC_Y), fill=255)
    cx, cy, _ = proj(np.array([0, DISC_Y, 0]))
    ex, _, _ = proj(np.array([DISC_R, DISC_Y, 0])); _, ey, _ = proj(np.array([0, DISC_Y, -DISC_R]))
    u = ((xx_ - cx) / (ex - cx)) ** 2 + ((yy_ - cy) / (cy - ey)) ** 2
    light = 26 + 52 * np.exp(-u / 0.35)
    top = np.repeat(np.clip(light, 0, 255)[..., None], 3, 2) * np.array([1.0, 1.0, 1.04])
    im.paste(Image.fromarray(top.astype(np.uint8)), (0, 0), mask)
    dr = ImageDraw.Draw(im)
    for k in range(1, 17): dr.line(disc_poly(DISC_R * k / 17, DISC_Y + 0.005), fill=(88, 88, 96), width=1)
    dr.line(disc_poly(DISC_R, DISC_Y), fill=(140, 140, 150), width=3)
    return im, mask
BG = None; MASK = None
COLC = [pal(i / 4) for i in range(5)]
COLI = [int(i / 4 * 63 + 0.5) for i in range(5)]

def ellipse_on(x3, y3, z3, rad, n=24):
    return [tuple(proj(np.array([x3 + rad * np.cos(a), y3, z3 + rad * np.sin(a)]))[:2]) for a in np.linspace(0, 2 * np.pi, n)]

def step_item(k, t, shadows):
    a = step_ang(k, t); y = step_y(k); pu, pc = pulse(t, k)
    tint = pal(k / (NT - 1))
    base = np.array([44.0, 44, 54]) + 0.26 * tint
    c = base * (1 - pu) + (COLC[pc] * 0.95 + 30) * pu
    n = 7; angs = np.linspace(a - HW, a + HW, n)
    def P(r, an, yy): return np.array([r * np.cos(an), yy, r * np.sin(an)])
    polys = []
    def add(pts3, col, line=None):
        polys.append(([proj(p)[:2] for p in pts3], tuple(int(v) for v in np.clip(col, 0, 255)), line))
    # outer wall + end walls (only those facing the camera)
    bot_o = [P(R1, an, y - TH) for an in angs]; top_o = [P(R1, an, y) for an in angs]
    for i in range(n - 1):
        am = (angs[i] + angs[i + 1]) / 2; nrm = np.array([np.cos(am), 0, np.sin(am)])
        fc = P(R1, am, y - TH / 2)
        if nrm @ (CAM - fc) > 0: add([top_o[i], top_o[i + 1], bot_o[i + 1], bot_o[i]], c * (0.42 + 0.45 * max(0, nrm @ LIGHT)))
    for idx, sgn in ((0, -1), (n - 1, 1)):
        an = angs[idx]; nrm = np.array([-np.sin(an) * sgn, 0, np.cos(an) * sgn]); fc = P((R0 + R1) / 2, an, y - TH / 2)
        if nrm @ (CAM - fc) > 0: add([P(R0, an, y), P(R1, an, y), P(R1, an, y - TH), P(R0, an, y - TH)], c * (0.38 + 0.45 * max(0, nrm @ LIGHT)))
    # top face in 4 radial bands: soft gradient, outer edge brightest
    for j in range(4):
        ra, rb = R0 + (R1 - R0) * j / 4, R0 + (R1 - R0) * (j + 1) / 4
        add([P(rb, an, y) for an in angs] + [P(ra, an, y) for an in angs[::-1]], c * (0.80 + 0.13 * j) + 10)
    polys.append(([proj(P(R1, an, y))[:2] for an in angs], tuple(int(v) for v in np.clip(c * 1.6 + 50, 0, 255)), 'rim'))
    for (x3, z3, h, col) in shadows.get(k, []):                  # soft contact shadow of a ball above this step
        al = int(85 * np.exp(-h / 0.7))
        for s_, aa in ((1.6, 0.45), (1.15, 1.0)):
            polys.append((ellipse_on(x3, y + 0.003, z3, BR * s_ * 0.85 * (1 + 0.2 * h)), (0, 0, 0, int(al * aa)), "shadow"))
    return (proj(P(1.15, a, y))[2], 'poly', polys)

def pole_item():
    polys = []
    for i in range(28):
        a0, a1 = 2 * np.pi * i / 28, 2 * np.pi * (i + 1) / 28; am = (a0 + a1) / 2
        nrm = np.array([np.cos(am), 0, np.sin(am)]); fc = np.array([0.2 * np.cos(am), 3, 0.2 * np.sin(am)])
        if nrm @ (CAM - fc) <= 0: continue
        hv = LIGHT + (CAM - fc) / np.linalg.norm(CAM - fc); hv /= np.linalg.norm(hv)
        sh = 0.22 + 0.6 * max(0, nrm @ LIGHT) + 0.9 * max(0, nrm @ hv) ** 30
        col = tuple(int(min(255, v * sh + 16)) for v in (120, 124, 140))
        pts = [np.array([0.2 * np.cos(a), yy, 0.2 * np.sin(a)]) for a, yy in ((a0, -0.02), (a1, -0.02), (a1, 5.75), (a0, 5.75))]
        polys.append(([proj(p)[:2] for p in pts], col, None))
    polys.append((ellipse_on(0, 5.75, 0, 0.2, 28), (170, 174, 190), None))
    return (proj(np.array([0, 3, 0]))[2] + 0.05, 'poly', polys)

def ripple_layer(t, img):
    dr = ImageDraw.Draw(img, 'RGBA')
    for (tl, phi, col, kt, fl) in BALLS:
        x3, z3 = RB * np.cos(phi), RB * np.sin(phi)
        for (tf, vf) in fl[:1]:
            d = (t - tf) % T
            if d > 1.6: continue
            c = COLC[col]
            for j in range(3):
                dd = d - j * 0.18
                if dd <= 0: continue
                rad = 0.12 + dd * 1.1; a = np.exp(-dd / 0.5) * (1 - j * 0.3)
                dr.line(ellipse_on(x3, DISC_Y + 0.01, z3, rad, 56), fill=(int(c[0]), int(c[1]), int(c[2]), int(170 * a)), width=3)

def frame(f):
    global BG, MASK
    if BG is None: BG, MASK = make_bg()
    t = f / FPS
    base = BG.copy().convert('RGBA')
    ripple_layer(t, base)
    balls, shadows = [], {}
    floor_sh = ImageDraw.Draw(base, 'RGBA')
    for ball in BALLS:
        st = ball_state(ball, t)
        if st is None: continue
        y, sq, al, ku = st
        phi, col = ball[1], ball[2]
        x3, z3 = RB * np.cos(phi), RB * np.sin(phi)
        if ku >= 0: shadows.setdefault(ku, []).append((x3, z3, max(0.0, y - step_y(ku)), col))
        else:
            h = max(0.0, y - FLOOR)
            for s_, aa in ((1.6, 0.45), (1.15, 1.0)):
                floor_sh.polygon(ellipse_on(x3, DISC_Y + 0.004, z3, BR * s_ * (1 + 0.25 * h) * al), fill=(0, 0, 0, int(140 * aa * np.exp(-h / 1.2) * al)))
        x, yp, z = proj(np.array([x3, y + BR * sq, z3]))
        d = 2 * BR * FOC / z * (0.35 + 0.65 * al if al < 1 else 1)
        balls.append((z - 0.25, 'ball', (x, yp, d, sq, COLI[col], float(np.clip(1.1 - (z - 11) * 0.05, 0.8, 1.1)))))
    items = [step_item(k, t, shadows) for k in range(NT)] + [pole_item()] + balls
    dr = ImageDraw.Draw(base, 'RGBA')
    for _, kind, dd in sorted(items, key=lambda it: -it[0]):
        if kind == 'poly':
            for pts, col, tag in dd:
                if tag == 'rim': dr.line(pts, fill=col, width=2)
                else: dr.polygon(pts, fill=col)
        else:
            x, yp, d, sq, ci, dk = dd
            di = max(3, int(d)); spr = sprite(ci, di, 0.0, round(dk * 8) / 8)
            if sq < 0.995:
                spr = spr.resize((max(3, int(di / np.sqrt(sq))), max(3, int(di * sq))), Image.BILINEAR)
            base.paste(spr, (int(x - spr.width / 2), int(yp + d / 2 - spr.height)), spr)
    img = base.convert('RGB')
    a = np.asarray(img, np.uint8)
    small = img.resize((W // 8, H // 8), Image.BILINEAR)
    sm = np.clip(np.asarray(small, np.int16) - 75, 0, 255).astype(np.uint8)
    gl_ = np.asarray(Image.fromarray(sm).filter(ImageFilter.GaussianBlur(5)).resize((W, H), Image.BILINEAR), np.uint8)
    out = 255 - ((255 - a.astype(np.uint16)) * (255 - (gl_.astype(np.uint16) * 8 // 10)) // 255)
    return out.astype(np.uint8)

def audio(path, sr=48000):
    n = int(round(T * sr)); L = np.zeros(n); Rr = np.zeros(n)
    PENT = [0, 2, 4, 7, 9]
    def semis(deg): return 12 * (deg // 5) + PENT[deg % 5]
    base = 98.0                                                   # G2
    dur = int(2.6 * sr); tt = np.arange(dur) / sr
    for (te, ks, spd, col) in EVENTS:
        if ks >= 0:
            fr = base * 2 ** (semis(ks + 3) / 12); vol = 0.16 * (0.65 + 0.35 * min(1, spd / 9)) * (1 - 0.35 * ks / NT)
            tau = 1.1 - 0.5 * ks / NT
        else:
            fr = base * 2 ** (semis(3) / 12) / 2; vol = 0.22 * min(1, spd / 5); tau = 1.4
        env = (1 - np.exp(-tt / 0.004)) * np.exp(-tt / tau)
        sig = env * (np.sin(2 * np.pi * fr * tt) + 0.35 * np.sin(2 * np.pi * 2 * fr * tt) * np.exp(-tt / 0.25)
                     + 0.12 * np.sin(2 * np.pi * 3.93 * fr * tt) * np.exp(-tt / 0.06)) * vol
        pan = 0.2 + 0.6 * col / 4
        idx = (int(round(te * sr)) + np.arange(dur)) % n
        np.add.at(L, idx, sig * np.sqrt(1 - pan)); np.add.at(Rr, idx, sig * np.sqrt(pan))
    t = np.arange(n) / sr
    pad = 0.028 * (np.sin(2 * np.pi * base / 2 * 2 ** (3 / 12) * t) + 0.6 * np.sin(2 * np.pi * base * 0.75 * 2 ** (3 / 12) * t)) \
          * (0.75 + 0.25 * np.sin(2 * np.pi * t / T))
    L += pad; Rr += pad
    r2 = np.random.default_rng(1)
    irn = int(2.4 * sr); ir = r2.standard_normal(irn) * np.exp(-np.arange(irn) / sr / 0.6)
    irp = np.zeros(n); irp[:irn] = ir / np.sqrt((ir ** 2).sum()); IR = np.fft.rfft(irp)
    out = [ch * 0.8 + np.fft.irfft(np.fft.rfft(ch) * IR, n) * 0.4 for ch in (L, Rr)]
    st = np.stack(out, 1); st /= np.abs(st).max() / 0.85
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes((st * 32767).astype('<i2').tobytes())

if __name__ == '__main__':
    if A.stills is not None:
        for f in A.stills: Image.fromarray(frame(f)).save(f'{A.out}_{f}.png')
        raise SystemExit
    wav = A.out + '.wav'
    audio(wav)
    ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                           '-i', wav, '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-pix_fmt', 'yuv420p',
                           '-af', 'loudnorm=I=-14:TP=-1.5:LRA=7', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-shortest',
                           '-movflags', '+faststart', A.out], stdin=subprocess.PIPE)
    with Pool(4) as pool:
        for i, fr in enumerate(pool.imap(frame, range(NF), chunksize=4)):
            ff.stdin.write(fr.tobytes())
            if i % 150 == 0: print(i, NF, flush=True)
    ff.stdin.close(); ff.wait()
