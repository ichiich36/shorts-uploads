"""Calm 3D ball-funnel music loop (look: glossy gradient ball rings on a dark disc, black background).

Balls hang in rings (zones) of a funnel/bowl. On every beat one zone drops all its balls at once onto the disc
(one soft bell note, pitch = ring), zones follow each other -> melody. Mode "single": single balls drop one after
another instead. Loop-perfect (all motion periodic in T). Pure numpy + PIL + ffmpeg.

  python3 tools/zen/funnel.py OUT.mp4 [--mode zones|single] [--palette sunset|ocean|mint|berry]
                              [--shape funnel|bowl|tower] [--seed N] [--stills f1 f2 ...]
Render ~3-4 min on 4 cores. Stills: --stills prints PNGs next to OUT (OUT_<f>.png).
"""
import argparse, subprocess, wave
import numpy as np
from multiprocessing import Pool
from PIL import Image, ImageDraw, ImageFilter

ap = argparse.ArgumentParser()
ap.add_argument('out'); ap.add_argument('--mode', default='zones'); ap.add_argument('--palette', default='sunset')
ap.add_argument('--shape', default='funnel'); ap.add_argument('--seed', type=int, default=1)
ap.add_argument('--seconds', type=float, default=24.0); ap.add_argument('--stills', type=int, nargs='*')
A = ap.parse_args()

W, H, FPS = 1080, 1920, 30
SINGLE = A.mode == 'single'
STEP = 0.30 if SINGLE else 0.60
NSTEP = int(round(A.seconds / STEP)); T = NSTEP * STEP; NF = int(round(T * FPS))
R = 10                                   # rings (zones)
BR = 0.085                               # ball radius
G = 9.0
PALS = {'sunset': [(255, 214, 60), (255, 150, 50), (245, 70, 150), (170, 70, 235)],
        'ocean': [(120, 255, 230), (60, 190, 255), (80, 110, 255), (160, 90, 245)],
        'mint': [(250, 245, 120), (140, 240, 130), (40, 200, 170), (40, 120, 220)],
        'berry': [(255, 235, 150), (255, 120, 120), (220, 60, 190), (110, 60, 230)]}
PAL = np.array(PALS[A.palette], float)
def pal(s):
    x = np.clip(s, 0, 1) * (len(PAL) - 1); i = min(int(x), len(PAL) - 2); f = x - i
    return PAL[i] * (1 - f) + PAL[i + 1] * f

def ring_geom(i):
    s = i / (R - 1)
    if A.shape == 'bowl':   y, r = 4.3 - 3.6 * s ** 0.8, 0.55 + 1.95 * (1 - s) ** 0.8
    elif A.shape == 'tower': y, r = 4.6 - 4.0 * s, 0.9 + 1.5 * (1 - s) ** 0.5
    else:                   y, r = 4.6 - 4.0 * s ** 0.9, 0.45 + 2.05 * (1 - s) ** 2.2
    return y, r
RING = [ring_geom(i) for i in range(R)]
NB = [max(8, int(2 * np.pi * RING[i][1] / (0.2 if not SINGLE else 0.3))) for i in range(R)]
DIR = [(1 if i % 2 == 0 else -1) * (1 + i % 3) for i in range(R)]            # integer turns per loop
PH = [i * 2.399 for i in range(R)]

# ---- melody: events (step, ring, ball or None) ----
rng = np.random.default_rng(A.seed)
def melody():
    ev, last = [], {}
    gap = 3 if SINGLE else 6
    motif = [int(x) for x in rng.integers(0, R, 6)]
    cur = int(rng.integers(0, R))
    for s in range(NSTEP):
        if s < 2 or rng.random() < (0.12 if SINGLE else 0.22):       # calm start, a few rests
            continue
        cand = motif[s % len(motif)] if (s // 6) % 2 == 0 else int(np.clip(cur + rng.integers(-3, 4), 0, R - 1))
        for k in range(R):
            ring = (cand + k) % R
            if SINGLE:
                b = (s * 7 + ring * 3) % NB[ring]
                if s - last.get((ring, b), -99) >= 40: break
            else:
                b = None
                if (s - last.get(ring, -99)) % NSTEP >= gap and (last.get(ring, -99) < 0 or s - last[ring] >= gap): break
        else:
            continue
        cur = ring
        last[(ring, b) if SINGLE else ring] = s
        ev.append((s, ring, b))
    # wrap-around guard: drop events too close to the same ring at loop start
    out = []
    for (s, ring, b) in ev:
        if not SINGLE and any(((s2 + NSTEP - s) % NSTEP) < gap and r2 == ring and s2 != s for (s2, r2, _) in ev if s2 < s):
            continue
        out.append((s, ring, b))
    return out
EV = melody()
G_EV = {}   # (ring, ball|None) -> [impact times]
for (s, ring, b) in EV: G_EV.setdefault((ring, b), []).append(s * STEP + 0.6)   # impact on beat (+0.6 s lead-in)
def fall_time(ring): return np.sqrt(2 * RING[ring][0] / G)

def hrand(ring, j, k):
    return (np.sin(ring * 12.9898 + j * 78.233 + k * 37.719) * 43758.5453) % 1.0

def ball_state(ring, j, t):
    """-> (y, scale, glow, radial scale). Balls hover, drop on their zone's beat, bounce a few times with
    gravity-correct damped arcs (each ball slightly different), settle, shrink away, fade back in."""
    y0 = RING[ring][0]
    evs = list(G_EV.get((ring, None), [])) + list(G_EV.get((ring, j), []))
    ft = fall_time(ring)
    for tb in evs:
        d = (t - (tb - ft)) % T
        if d >= ft + 2.6: continue
        if d < ft:
            return y0 - 0.5 * G * d * d, 1.0, 0.0, 1.0
        e = d - ft
        v = np.sqrt(2 * G * y0) * (0.34 + 0.12 * hrand(ring, j, 1))     # restitution differs per ball
        rs = 1.0 + 0.07 * (hrand(ring, j, 2) - 0.5)
        tt, k, y, gl = e, 0, 0.0, np.exp(-e / 0.12)
        while v > 0.9 and k < 3:                                        # damped parabolic bounces
            dur = 2 * v / G
            if tt < dur:
                y = v * tt - 0.5 * G * tt * tt; gl = 0.5 * np.exp(-tt / 0.1) if k else gl
                return y, 1.0, gl, 1 + (rs - 1) * min(1, e / 0.8)
            tt -= dur; v *= 0.42 + 0.08 * hrand(ring, j, 3 + k); k += 1
        settle = e - tt                                                 # time of the last touch-down
        r = 1 + (rs - 1) * min(1, e / 0.8)
        if e < settle + 0.3: return 0.0, 1.0, 0.0, r                    # rest
        if e < settle + 0.8: return 0.0, 1 - (e - settle - 0.3) / 0.5, 0.0, r   # shrink away
        hid = settle + 0.85
        if e < hid: return y0, 0.0, 0.0, 1.0
        u = np.clip((e - hid) / 0.25, 0, 1); u = u * u * (3 - 2 * u)
        return y0, u, 0.0, 1.0
    return y0, 1.0, 0.0, 1.0

# ---- camera ----
CAM = np.array([0.0, 4.9, -9.6]); TGT = np.array([0.0, 1.5, 0.0])
fw = TGT - CAM; fw /= np.linalg.norm(fw)
rt = np.cross(np.array([0, 1.0, 0]), fw); rt /= np.linalg.norm(rt)
up = np.cross(fw, rt)
FOC = 2.7 * W / 2
def proj(p):
    d = p - CAM; z = d @ fw
    return (W / 2 + FOC * (d @ rt) / z, H * 0.50 - FOC * (d @ up) / z, z)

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

# ---- static background: black + glossy dark disc with grooves ----
DISC_R, DISC_Y = 3.35, -0.12
def disc_poly(r, y, n=96):
    return [tuple(proj(np.array([r * np.cos(a), y, r * np.sin(a)]))[:2]) for a in np.linspace(0, 2 * np.pi, n)]
def make_bg():
    yy_, xx_ = np.mgrid[0:H, 0:W].astype(np.float32)
    # soft white light haze behind the funnel (black stays black at the edges)
    haze = np.exp(-(((xx_ - W / 2) / 330) ** 2 + ((yy_ - H * 0.40) / 520) ** 2)) * 28
    bg = np.repeat(haze[..., None], 3, 2) * np.array([1.0, 0.98, 1.0])
    im = Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8))
    dr = ImageDraw.Draw(im)
    for k in range(40):                                              # thickness
        dr.polygon(disc_poly(DISC_R, DISC_Y - 0.30 * (1 - k / 40)), fill=(14 + k // 2, 14 + k // 2, 17 + k // 2))
    mask = Image.new('L', (W, H), 0); ImageDraw.Draw(mask).polygon(disc_poly(DISC_R, DISC_Y), fill=255)
    cx, cy, _ = proj(np.array([0, DISC_Y, 0]))
    ex, _, _ = proj(np.array([DISC_R, DISC_Y, 0])); _, ey, _ = proj(np.array([0, DISC_Y, -DISC_R]))
    u = ((xx_ - cx) / (ex - cx)) ** 2 + ((yy_ - cy) / (cy - ey)) ** 2                # 0 centre .. 1 rim
    light = 30 + 58 * np.exp(-u / 0.30) + 26 * np.exp(-(((xx_ - cx - 90) / 300) ** 2 + ((yy_ - cy + 40) / 80) ** 2))
    top = np.repeat(np.clip(light, 0, 255)[..., None], 3, 2) * np.array([1.0, 1.0, 1.04])
    im.paste(Image.fromarray(np.clip(top, 0, 255).astype(np.uint8)), (0, 0), mask)
    dr = ImageDraw.Draw(im)
    for k in range(1, 19):
        dr.line(disc_poly(DISC_R * k / 19, DISC_Y + 0.005), fill=(96, 96, 104), width=1)
    dr.line(disc_poly(DISC_R, DISC_Y), fill=(150, 150, 158), width=3)
    return im, mask
BG = None; MASK = None

def ripple_layer(t, img):
    ov = Image.new('RGBA', img.size, (0, 0, 0, 0)); dr = ImageDraw.Draw(ov)
    for (ring, b), tl in G_EV.items():
        for tb in tl:
            d = (t - tb) % T
            if d > 1.6: continue
            c = pal(ring / (R - 1)); r0 = RING[ring][1]
            for k in range(2):
                dd = d - k * 0.18
                if dd <= 0: continue
                rad = min(r0 * 0.5 + dd * 1.4, DISC_R - 0.05); a = np.exp(-dd / 0.5) * (1 - k * 0.4)
                dr.line(disc_poly(rad, DISC_Y + 0.01, 72), fill=(int(c[0]), int(c[1]), int(c[2]), int(170 * a)), width=4)
    img.alpha_composite(ov)

def frame(f):
    global BG, MASK
    if BG is None: BG, MASK = make_bg()
    t = f / FPS
    base = BG.convert('RGBA')
    items = []
    for i in range(R):
        _, r = RING[i]
        for j in range(NB[i]):
            y, sc, gl, rs = ball_state(i, j, t)
            if sc <= 0.02: continue
            a = PH[i] + 2 * np.pi * j / NB[i] + 2 * np.pi * DIR[i] * t / T
            sg = i / (R - 1) + 0.045 * np.sin(a * 2 + i)               # colour drifts along each ring
            ci = int(np.clip(sg, 0, 1) * 63 + 0.5)
            items.append((r * rs * np.cos(a), y, r * rs * np.sin(a), sc, ci, gl))
    # contact shadows + mirror reflection on the glossy disc
    sh = Image.new('RGBA', base.size, (0, 0, 0, 0)); sd = ImageDraw.Draw(sh)
    rf = Image.new('RGBA', base.size, (0, 0, 0, 0))
    refl = []
    for (x3, y3, z3, sc, ci, gl) in items:
        x, yp, z = proj(np.array([x3, DISC_Y, z3])); w = BR * 2.6 * FOC / z * sc * (1 + 0.15 * y3)
        al = int(120 * max(0.0, 1 - y3 / 6.0) * sc)
        sd.ellipse([x - w, yp - w * 0.28, x + w, yp + w * 0.28], fill=(0, 0, 0, al))
        refl.append((proj(np.array([x3, 2 * DISC_Y - (y3 + BR), z3])), sc, ci, gl))
    refl.sort(key=lambda it: -it[0][2])
    for (x, yp, z), sc, ci, gl in refl:
        d = max(3, int(2 * BR * FOC / z * sc)); rf.paste(sprite(ci, d, 0, 0.7), (int(x - d / 2), int(yp - d / 2)), sprite(ci, d, 0, 0.7))
    rf = rf.filter(ImageFilter.GaussianBlur(3)); ra = np.asarray(rf).copy()
    ra[..., 3] = (ra[..., 3] * (np.asarray(MASK, np.float32) / 255) * 0.30).astype(np.uint8)
    base.alpha_composite(sh.filter(ImageFilter.GaussianBlur(5)))
    base.alpha_composite(Image.fromarray(ra))
    ripple_layer(t, base)
    objs = []
    for (x3, y3, z3, sc, ci, gl) in items:
        x, yp, z = proj(np.array([x3, y3 + BR, z3]))
        objs.append((z, x, yp, 2 * BR * FOC / z * sc, ci, gl, float(np.clip(1.12 - (z - 6.5) * 0.045, 0.7, 1.12))))
    objs.sort(key=lambda it: -it[0])
    for z, x, yp, dd, ci, gl, dk in objs:
        d = max(3, int(dd)); sp = sprite(ci, d, round(gl, 1), round(dk * 8) / 8)
        base.paste(sp, (int(x - d / 2), int(yp - d / 2)), sp)
    img = base.convert('RGB')
    a = np.asarray(img, np.uint8)
    small = img.resize((W // 8, H // 8), Image.BILINEAR)
    sm = np.clip(np.asarray(small, np.int16) - 90, 0, 255).astype(np.uint8)
    gl_ = np.asarray(Image.fromarray(sm).filter(ImageFilter.GaussianBlur(5)).resize((W, H), Image.BILINEAR), np.uint8)
    out = 255 - ((255 - a.astype(np.uint16)) * (255 - (gl_.astype(np.uint16) * 7 // 10)) // 255)
    return out.astype(np.uint8)

def audio(path, sr=48000):
    n = int(round(T * sr)); L = np.zeros(n); Rr = np.zeros(n)
    semis = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21]
    base = 261.63 / 2 if not SINGLE else 261.63
    dur = int(2.6 * sr); tt = np.arange(dur) / sr
    for (ring, b), tl in G_EV.items():
        fr = base * 2 ** (semis[R - 1 - ring] / 12)    # inner/small ring = high
        if SINGLE: vol, tau = 0.16, 0.8
        else: vol, tau = 0.22, 1.1
        env = (1 - np.exp(-tt / 0.005)) * np.exp(-tt / tau)
        sig = env * (np.sin(2 * np.pi * fr * tt) + 0.3 * np.sin(2 * np.pi * 2 * fr * tt) * np.exp(-tt / 0.35)
                     + 0.1 * np.sin(2 * np.pi * 3.01 * fr * tt) * np.exp(-tt / 0.15))
        if not SINGLE: sig = sig + 0.35 * np.sin(2 * np.pi * fr * 1.5 * tt) * np.exp(-tt / 0.7) * env
        sig *= vol
        for tb in tl:
            pan = 0.5 if b is None else 0.3 + 0.4 * (b / NB[ring])
            idx = (int(round(tb * sr)) + np.arange(dur)) % n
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
