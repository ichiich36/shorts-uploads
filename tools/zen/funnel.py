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
    gap = 3 if SINGLE else 5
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

def ball_state(ring, j, t):
    """-> (y, scale, glow). Balls hover, drop on their zone's beat, bounce, vanish, fade back in."""
    y0 = RING[ring][0]
    evs = list(G_EV.get((ring, None), [])) + list(G_EV.get((ring, j), []))
    ft = fall_time(ring)
    for tb in evs:
        d = (t - (tb - ft)) % T
        if d >= ft + 2.0: continue
        if d < ft:
            return y0 - 0.5 * G * d * d, 1.0, 0.0
        e = d - ft
        if e < 0.35:
            u = e / 0.35; return 0.55 * np.sin(np.pi * u) * min(1, y0 * 0.35) * (1 - u * 0.4), 1.0, np.exp(-e / 0.12)
        if e < 1.0: return 0.0, max(0.0, 1 - (e - 0.35) / 0.65), 0.0
        if e < 1.4: return y0, 0.0, 0.0
        u = (e - 1.4) / 0.6; u = u * u * (3 - 2 * u)
        return y0, u, 0.0
    return y0, 1.0, 0.0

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
S = 96
yy, xx = np.mgrid[-1:1:S * 1j, -1:1:S * 1j]
rr = xx ** 2 + yy ** 2; nz = np.sqrt(np.clip(1 - rr, 0, 1))
nrm = np.stack([xx, -yy, -nz], -1)
L2 = np.array([-0.45, 0.7, -0.55]); L2 /= np.linalg.norm(L2)
dif = np.clip(nrm @ L2, 0, 1) * 0.8 + 0.3
hv = L2 + np.array([0, 0, -1.0]); hv /= np.linalg.norm(hv)
spec = np.clip(nrm @ hv, 0, 1) ** 36
ALPHA = np.clip((1 - np.sqrt(rr)) * S / 2, 0, 1)
_cache = {}
def sprite(ci, d, glow):
    key = (ci, d, glow)
    if key not in _cache:
        col = pal(ci / 31)
        rgb = col[None, None] * dif[..., None] + 255 * spec[..., None] * 0.85 + glow * 70
        img = np.dstack([np.clip(rgb, 0, 255), ALPHA * 255]).astype(np.uint8)
        _cache[key] = Image.fromarray(img, 'RGBA').resize((d, d), Image.LANCZOS)
    return _cache[key]

# ---- static background: black + glossy dark disc with grooves ----
DISC_R, DISC_Y = 3.35, -0.12
def disc_poly(r, y, n=96):
    return [tuple(proj(np.array([r * np.cos(a), y, r * np.sin(a)]))[:2]) for a in np.linspace(0, 2 * np.pi, n)]
def make_bg():
    im = Image.new('RGB', (W, H), (0, 0, 0)); dr = ImageDraw.Draw(im)
    pts_side = disc_poly(DISC_R, DISC_Y - 0.28); dr.polygon(pts_side, fill=(26, 26, 30))
    for k in range(40):                                              # thickness
        dr.polygon(disc_poly(DISC_R, DISC_Y - 0.28 * k / 40), fill=(22 + k // 3, 22 + k // 3, 26 + k // 3))
    dr.polygon(disc_poly(DISC_R, DISC_Y), fill=(44, 44, 48))
    for k in range(1, 15):
        r = DISC_R * k / 15
        dr.line(disc_poly(r, DISC_Y + 0.005), fill=(66, 66, 72), width=2)
    dr.line(disc_poly(DISC_R, DISC_Y), fill=(88, 88, 94), width=3)
    return im
BG = None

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
    global BG
    if BG is None: BG = make_bg()
    t = f / FPS
    base = BG.convert('RGBA')
    ripple_layer(t, base)
    items = []
    for i in range(R):
        _, r = RING[i]
        for j in range(NB[i]):
            y, sc, gl = ball_state(i, j, t)
            if sc <= 0.02: continue
            a = PH[i] + 2 * np.pi * j / NB[i] + 2 * np.pi * DIR[i] * t / T
            p = np.array([r * np.cos(a), y + BR, r * np.sin(a)])
            x, yp, z = proj(p)
            items.append((z, x, yp, 2 * BR * FOC / z * sc, int(i / (R - 1) * 31 + 0.5 * 0 + (j % 2) * 0), gl))
    items.sort(key=lambda it: -it[0])
    # soft contact shadows under falling balls could go here; kept calm and cheap
    for z, x, yp, dd, ci, gl in items:
        d = max(3, int(dd)); sp = sprite(ci, d, round(gl, 1))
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
