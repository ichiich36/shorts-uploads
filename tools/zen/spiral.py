"""Calm 3D spiral-staircase loop: a pole with a rotating spiral staircase around it. Balls drop one after another from
the top, bounce with real gravity/restitution on whichever step is under them, and work their way down as the steps
rotate away; every impact = soft bell note (pitch by step height, volume by impact speed). Loop-perfect.
  python3 tools/zen/spiral.py OUT.mp4 [--palette sunset|ocean|mint|berry] [--seed N] [--stills f ...]
Render ~1-2 min on 4 cores."""
import argparse, subprocess, wave
import numpy as np
from multiprocessing import Pool
from PIL import Image, ImageDraw, ImageFilter
ap = argparse.ArgumentParser()
ap.add_argument('out'); ap.add_argument('--palette', default='berry'); ap.add_argument('--seed', type=int, default=2)
ap.add_argument('--stills', type=int, nargs='*')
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


T = 25.0; NF = int(T * FPS)
NT, PER_TURN = 30, 10                      # treads, treads per turn
DTH = 2 * np.pi / PER_TURN; DY = 0.17                                 # rise per tread
Y0 = 0.7; OMEGA = 2 * np.pi * 5 / T         # 5 turns per loop (loop-perfect)
R0, R1, TH, HW = 0.30, 2.15, 0.13, DTH * 0.47
BR = 0.17; G = 9.0
FLOOR = 0.0
def tread_y(k): return Y0 + k * DY * 1.0
def tread_angle(k, t): return k * DTH + OMEGA * t

# ---- physics: precompute every ball's trajectory once (240 Hz) ----
SUB = 240; MAXLIFE = 9.0
# fixed beat grid: one beat = one tread passing (0.5 s). 3 drop columns, pattern repeats every turn (10 beats = 5 s),
# so every ball follows the same path and plays the same descending motif -> the balls form a round / canon.
BEAT = 2 * np.pi / PER_TURN / OMEGA
COLS = [3 * np.pi / 2 - 0.85, 3 * np.pi / 2, 3 * np.pi / 2 + 0.85]
EVEN = [0, 1, 2, 1, 0]                                   # columns on beats 0,2,4,6,8 (mirror: A B C B A)
ODD = [[], [5], [1, 5], [1, 5, 9], [5, 9]]               # extra off-beat drops (column B) per turn: builds up, thins out
SPAWNS = []
for u in range(5):
    for bi, col in enumerate(EVEN): SPAWNS.append(((u * 10 + 2 * bi) * BEAT, COLS[col], 1.35, 0.45, col, u * 10 + 2 * bi))
    for ob in ODD[u]: SPAWNS.append(((u * 10 + ob) * BEAT, COLS[1], 1.35, 0.45, 1, u * 10 + ob))
def covering(phi, r, t):
    out = []
    for k in range(NT):
        d = (phi - tread_angle(k, t) + np.pi) % (2 * np.pi) - np.pi
        if abs(d) < HW + 0.06 and R0 - 0.05 < r < R1 + 0.05: out.append(k)
    return out
def simulate(ts, phi, r, rest, col):
    n = int(MAXLIFE * SUB); y = 7.0; vy = 0.0; traj = np.zeros(n); ev = []; settled = None; cnt = 0
    for i in range(n):
        t = ts + i / SUB
        if settled is None:
            vy -= G / SUB; ynew = y + vy / SUB
            sup, ks = FLOOR, -1
            for k in covering(phi, r, t):
                if tread_y(k) <= y - BR + 0.03 and tread_y(k) > sup: sup, ks = tread_y(k), k
            if ynew - BR <= sup and vy < 0:
                ynew = sup + BR
                if -vy > 1.3: ev.append(((t) % T, ks, -vy, phi, r, cnt, col)); cnt += 1
                vy = -vy * rest if -vy * rest > 0.9 else 0.0
                if ks == -1 and vy == 0.0: settled = i
            y = ynew
        traj[i] = y
        if settled is not None and i - settled > SUB * 0.9: traj[i:] = -9; break
    return traj, ev, settled
BALLS = []
EVENTS = []
for (ts, phi, r, rest, col, gi) in SPAWNS:
    traj, ev, settled = simulate(ts, phi, r, rest, col)
    BALLS.append((ts, phi, r, traj, settled, gi))
    EVENTS += ev

def ball_at(b, t):
    ts, phi, r, traj, settled, gi = b
    age = (t - ts) % T; i = int(age * SUB)
    if i >= len(traj) or traj[i] < -5: return None
    y = traj[i]; sc = 1.0
    if settled is not None and i > settled + SUB * 0.4: sc = max(0.0, 1 - (i - settled - SUB * 0.4) / (SUB * 0.5))
    return np.array([r * np.cos(phi), y, r * np.sin(phi)]), sc
def pulse(t, k):
    v = 0.0
    for (te, ks, sp, phi, r, nb, col) in EVENTS:
        if ks != k: continue
        d = (t - te) % T
        if d < 1.0: v = max(v, np.exp(-d / 0.22) * min(1, sp / 5))
    return v

CAM = np.array([0.0, 5.6, -12.5]); TGT = np.array([0.0, 3.1, 0.0])
fw = TGT - CAM; fw /= np.linalg.norm(fw)
rt = np.cross(np.array([0, 1.0, 0]), fw); rt /= np.linalg.norm(rt)
up = np.cross(fw, rt)
FOC = 3.1 * W / 2
def proj(p):
    d = p - CAM; z = d @ fw
    return (W / 2 + FOC * (d @ rt) / z, H * 0.50 - FOC * (d @ up) / z, z)
LIGHT = np.array([-0.5, 0.9, -0.6]); LIGHT /= np.linalg.norm(LIGHT)
DISC_R, DISC_Y = 3.3, FLOOR - 0.04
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

def ripple_layer(t, img):
    ov = Image.new('RGBA', img.size, (0, 0, 0, 0)); dr = ImageDraw.Draw(ov)
    for (te, ks, sp, phi, r, nb, col) in EVENTS:
        if ks != -1: continue
        d = (t - te) % T
        if d > 1.6: continue
        for k in range(2):
            dd = d - k * 0.2
            if dd <= 0: continue
            rad = 0.1 + dd * 1.2; a = np.exp(-dd / 0.5) * (1 - k * 0.35)
            pts = [tuple(proj(np.array([r * np.cos(phi) + rad * np.cos(an), DISC_Y + 0.01, r * np.sin(phi) + rad * np.sin(an)]))[:2]) for an in np.linspace(0, 2 * np.pi, 56)]
            dr.line(pts, fill=(255, 225, 255, int(150 * a)), width=3)
    img.alpha_composite(ov)

def wedge(k, t):
    a = tread_angle(k, t); y = tread_y(k); pu = pulse(t, k)
    c = pal(k / (NT - 1)) * (0.55 + 0.7 * pu) + 20 * pu
    n = 6; angs = np.linspace(a - HW, a + HW, n)
    def P(r, an, yy): return np.array([r * np.cos(an), yy, r * np.sin(an)])
    top_o = [P(R1, an, y) for an in angs]; top_i = [P(R0, an, y) for an in angs]
    bot_o = [P(R1, an, y - TH) for an in angs]
    faces = [([*top_o, *top_i[::-1]], np.array([0, 1.0, 0]), True)]
    for i in range(n - 1):                                           # outer wall
        am = (angs[i] + angs[i + 1]) / 2
        faces.append(([top_o[i], top_o[i + 1], bot_o[i + 1], bot_o[i]], np.array([np.cos(am), 0, np.sin(am)]), False))
    for idx, sgn in ((0, -1), (n - 1, 1)):                           # radial end walls
        an = angs[idx]; nrm = np.array([-np.sin(an) * sgn, 0, np.cos(an) * sgn])
        faces.append(([top_i[idx], top_o[idx], bot_o[idx], P(R0, an, y - TH)], nrm, False))
    polys = []
    for pts, nrm, istop in faces:
        fc = np.mean(pts, 0)
        if nrm @ (CAM - fc) <= 0: continue
        lam = 1.0 + 0.5 * pu if istop else 0.45 + 0.6 * max(0, nrm @ LIGHT)
        col = tuple(int(v) for v in np.clip(c * lam + 14, 0, 255))
        polys.append(([proj(p)[:2] for p in pts], col, istop))
    return (proj(P(1.2, a, y))[2], 'tread', polys)

def pole_item():
    polys = []
    for i in range(24):
        a0, a1 = 2 * np.pi * i / 24, 2 * np.pi * (i + 1) / 24; am = (a0 + a1) / 2
        nrm = np.array([np.cos(am), 0, np.sin(am)])
        fc = np.array([0.22 * np.cos(am), 2.6, 0.22 * np.sin(am)])
        if nrm @ (CAM - fc) <= 0: continue
        sh = 0.25 + 0.75 * max(0, nrm @ LIGHT) ** 0.8
        col = (int(70 * sh + 24), int(76 * sh + 24), int(92 * sh + 28))
        pts = [np.array([0.22 * np.cos(a), yy, 0.22 * np.sin(a)]) for a, yy in ((a0, -0.05), (a1, -0.05), (a1, 6.2), (a0, 6.2))]
        polys.append(([proj(p)[:2] for p in pts], col, False))
    cap = [proj(np.array([0.22 * np.cos(a), 6.2, 0.22 * np.sin(a)]))[:2] for a in np.linspace(0, 2 * np.pi, 24)]
    polys.append((cap, (150, 154, 170), False))
    return (proj(np.array([0, 2.6, 0]))[2] + 0.1, 'tread', polys)

def frame(f):
    global BG, MASK
    if BG is None: BG, MASK = make_bg()
    t = f / FPS
    base = BG.convert('RGBA')
    ripple_layer(t, base)
    items = [wedge(k, t) for k in range(NT)] + [pole_item()]
    sh = Image.new('RGBA', base.size, (0, 0, 0, 0)); sd = ImageDraw.Draw(sh)
    for bi, b in enumerate(BALLS):
        st = ball_at(b, t)
        if st is None: continue
        p, sc = st
        if sc <= 0.02: continue
        ci = int(((b[5] % 10) / 9) * 63 + 0.5)
        x, y, z = proj(p + np.array([0, BR, 0]))
        items.append((z - 0.15, 'ball', (x, y, 2 * BR * FOC / z * sc, ci, float(np.clip(1.12 - (z - 8.5) * 0.04, 0.7, 1.12)))))
        if p[1] < 0.9:
            xs, ys, zs = proj(np.array([p[0], DISC_Y, p[2]])); w = BR * 2.2 * FOC / zs * sc
            sd.ellipse([xs - w, ys - w * 0.3, xs + w, ys + w * 0.3], fill=(0, 0, 0, 110))
    base.alpha_composite(sh.filter(ImageFilter.GaussianBlur(4)))
    dr = ImageDraw.Draw(base)
    for _, kind, d in sorted(items, key=lambda it: -it[0]):
        if kind == 'tread':
            for pts, col, topf in d:
                dr.polygon([tuple(q) for q in pts], fill=col)
                if topf: dr.line([tuple(q) for q in pts] + [tuple(pts[0])], fill=tuple(min(255, int(v * 1.4 + 26)) for v in col), width=2)
        else:
            x, y, dd, ci, dk = d
            dd = max(3, int(dd)); sp = sprite(ci, dd, 0.0, round(dk * 8) / 8)
            base.paste(sp, (int(x - dd / 2), int(y - dd / 2)), sp)
    img = base.convert('RGB')
    a = np.asarray(img, np.uint8)
    small = img.resize((W // 8, H // 8), Image.BILINEAR)
    sm = np.clip(np.asarray(small, np.int16) - 80, 0, 255).astype(np.uint8)
    gl_ = np.asarray(Image.fromarray(sm).filter(ImageFilter.GaussianBlur(5)).resize((W, H), Image.BILINEAR), np.uint8)
    out = 255 - ((255 - a.astype(np.uint16)) * (255 - (gl_.astype(np.uint16) * 7 // 10)) // 255)
    return out.astype(np.uint8)

def audio(path, sr=48000):
    n = int(round(T * sr)); L = np.zeros(n); Rr = np.zeros(n)
    semis = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33]
    base = 261.63 / 2
    dur = int(2.4 * sr); tt = np.arange(dur) / sr
    for (te, ks, sp, phi, r, nb, col) in EVENTS:
        if ks == -1: fr, vol, tau = base / 2, 0.20, 1.5
        else: fr, vol, tau = base * 2 ** (semis[(14 - nb - 2 * col) % 12 + 2] / 12), 0.15, 0.9
        vol *= min(1.0, 0.25 + sp / 7)
        env = (1 - np.exp(-tt / 0.005)) * np.exp(-tt / tau)
        sig = env * (np.sin(2 * np.pi * fr * tt) + 0.3 * np.sin(2 * np.pi * 2 * fr * tt) * np.exp(-tt / 0.3)
                     + 0.08 * np.sin(2 * np.pi * 3.01 * fr * tt) * np.exp(-tt / 0.15)) * vol
        pan = np.clip(0.5 + 0.3 * np.cos(phi + np.pi / 2) * 0 + 0.25 * np.cos(phi), 0.15, 0.85)
        idx = (int(round(te * sr)) + np.arange(dur)) % n
        np.add.at(L, idx, sig * np.sqrt(1 - pan)); np.add.at(Rr, idx, sig * np.sqrt(pan))
    t = np.arange(n) / sr
    pad = 0.03 * (np.sin(2 * np.pi * 65.41 * t) + 0.6 * np.sin(2 * np.pi * 98.0 * t)) * (0.8 + 0.2 * np.sin(2 * np.pi * 2 * t / T))
    L += pad; Rr += pad
    r2 = np.random.default_rng(1)
    irn = int(2.2 * sr); ir = r2.standard_normal(irn) * np.exp(-np.arange(irn) / sr / 0.55)
    irp = np.zeros(n); irp[:irn] = ir / np.sqrt((ir ** 2).sum()); IR = np.fft.rfft(irp)
    out = [ch * 0.8 + np.fft.irfft(np.fft.rfft(ch) * IR, n) * 0.35 for ch in (L, Rr)]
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
