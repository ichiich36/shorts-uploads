"""Calm 3D staircase loop: glossy gradient balls bounce down floating steps, every landing = one soft bell note
(pitch falls with the stairs), the step lights up in the ball's colour. Same look as funnel.py (black bg, white haze,
glossy disc). Loop-perfect. Pure numpy + PIL + ffmpeg.

  python3 tools/zen/stairs.py OUT.mp4 [--palette sunset|ocean|mint|berry] [--steps 14] [--stills f ...]
Render ~1 min on 4 cores."""
import argparse, subprocess, wave
import numpy as np
from multiprocessing import Pool
from PIL import Image, ImageDraw, ImageFilter

ap = argparse.ArgumentParser()
ap.add_argument('out'); ap.add_argument('--palette', default='sunset'); ap.add_argument('--steps', type=int, default=14)
ap.add_argument('--stills', type=int, nargs='*')
A = ap.parse_args()
W, H, FPS = 1080, 1920, 30
SINGLE = False
PALS = {'sunset': [(255, 214, 60), (255, 150, 50), (245, 70, 150), (170, 70, 235)],
        'ocean': [(120, 255, 230), (60, 190, 255), (80, 110, 255), (160, 90, 245)],
        'mint': [(250, 245, 120), (140, 240, 130), (40, 200, 170), (40, 120, 220)],
        'berry': [(255, 235, 150), (255, 120, 120), (220, 60, 190), (110, 60, 230)]}
PAL = np.array(PALS[A.palette], float)
def pal(s):
    x = np.clip(s, 0, 1) * (len(PAL) - 1); i = min(int(x), len(PAL) - 2); f = x - i
    return PAL[i] * (1 - f) + PAL[i + 1] * f


N = A.steps
HOP = 0.34; P = 1.5 * HOP; NS = 48; T = NS * P; NF = int(round(T * FPS))
BR = 0.17; G = 9.0
SPAWN = {0, 4, 7, 9, 11} | set(range(12, 28)) | {29, 31, 34}
def active(k): return (k % NS) in SPAWN
TW, TD, TH = 1.9, 0.62, 0.16                    # tread size
def step_pos(i):                                # top-centre of tread i: descends toward the camera
    s = i / (N - 1)
    return np.array([-1.5 + 3.0 * s, 4.2 * (1 - s) + 0.2, 2.4 - 3.9 * s])
LIFE = (N + 3) * HOP
BASE_FLOOR = -0.6

def ball_state(age):
    """-> (pos, colour-phase done) or None"""
    if age < 0 or age > LIFE: return None
    k, f = divmod(age / HOP, 1.0); k = int(k)
    if k == 0:                                           # drops onto tread 0
        p = step_pos(0).copy(); p[1] += BR + 2.4 * (1 - f * f); return p
    if k <= N - 1:                                       # hop tread k-1 -> k (gravity arc)
        p0, p1 = step_pos(k - 1), step_pos(k)
        apex = 0.40 + 0.10 * (k % 2)
        p = p0 + (p1 - p0) * f
        p[1] = p0[1] + (p1[1] - p0[1]) * f + 4 * apex * f * (1 - f) + BR
        return p
    g = (age - N * HOP) / (1.8 * HOP)                    # leaves the last tread, falls to the floor
    if g > 1: return None
    p0 = step_pos(N - 1); p = p0 + np.array([0.35 * g, 0, -0.3 * g])
    p[1] = p0[1] + (BASE_FLOOR - p0[1]) * g * g + 4 * 0.3 * g * (1 - g) + BR
    return p

def hits():
    ev = []
    for k in range(-int(LIFE / P) - 2, int(T / P) + 1):
        if not active(k): continue
        s = k * P
        for i in range(N): ev.append(((s + (i + 1) * HOP) % T, i))
        ev.append(((s + N * HOP + 1.8 * HOP) % T, -1))
    seen, out = set(), []
    for e in ev:
        key = (round(e[0], 4), e[1])
        if key not in seen: seen.add(key); out.append(e)
    return out
HITS = hits()
def pulse(t, i):
    v = 0.0
    for (th, ti) in HITS:
        if ti != i: continue
        d = (t - th) % T
        if d < 1.2: v = max(v, np.exp(-d / 0.25))
    return v

CAM = np.array([0.0, 5.6, -10.0]); TGT = np.array([0.0, 1.7, 0.2])
fw = TGT - CAM; fw /= np.linalg.norm(fw)
rt = np.cross(np.array([0, 1.0, 0]), fw); rt /= np.linalg.norm(rt)
up = np.cross(fw, rt)
FOC = 2.6 * W / 2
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


DISC_R, DISC_Y = 3.9, BASE_FLOOR - 0.05
def disc_poly(r, y, n=96):
    return [tuple(proj(np.array([r * np.cos(a), y, r * np.sin(a)]))[:2]) for a in np.linspace(0, 2 * np.pi, n)]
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
    p0 = step_pos(N - 1) + np.array([0.35, 0, -0.3])
    for (tt, ti) in HITS:
        if ti != -1: continue
        d = (t - tt) % T
        if d > 1.8: continue
        c = np.array([255.0, 215, 255])
        for k in range(3):
            dd = d - k * 0.2
            if dd <= 0: continue
            rad = 0.1 + dd * 1.1; a = np.exp(-dd / 0.55) * (1 - k * 0.3)
            pts = [tuple(proj(np.array([p0[0] + rad * np.cos(an), DISC_Y + 0.01, p0[2] + rad * np.sin(an)]))[:2]) for an in np.linspace(0, 2 * np.pi, 64)]
            dr.line(pts, fill=(int(c[0]), int(c[1]), int(c[2]), int(170 * a)), width=4)
    img.alpha_composite(ov)

BOX = [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]
FACES = [((3,2,6,7),(0,1,0)),((0,1,5,4),(0,-1,0)),((0,3,7,4),(-1,0,0)),((1,2,6,5),(1,0,0)),((0,1,2,3),(0,0,-1)),((4,5,6,7),(0,0,1))]
LIGHT = np.array([-0.4, 1.0, -0.5]); LIGHT /= np.linalg.norm(LIGHT)

def tread_items(t):
    items = []
    for i in range(N):
        top = step_pos(i); pu = pulse(t, i)
        base = pal(i / (N - 1))
        c = base * (0.16 + 0.85 * pu) + 22 * pu
        ctr = top - np.array([0, TH / 2, 0])
        corners = [ctr + np.array([bx * TW / 2, by * TH / 2, bz * TD / 2]) for bx, by, bz in BOX]
        polys = []
        for idx, n in FACES:
            n = np.array(n, float); fc = np.mean([corners[j] for j in idx], 0)
            if n @ (CAM - fc) <= 0: continue
            lam = 0.5 + 0.7 * max(0, n @ LIGHT)
            if n[1] == 1: lam = 1.0 + 0.4 * pu
            col = tuple(int(v) for v in np.clip(c * lam + 14, 0, 255))
            polys.append(([proj(corners[j])[:2] for j in idx], col, n[1] == 1))
        items.append((proj(ctr)[2] + 0.2, 'tread', polys))
    return items

def frame(f):
    global BG, MASK
    if BG is None: BG, MASK = make_bg()
    t = f / FPS
    base = BG.convert('RGBA')
    ripple_layer(t, base)
    items = tread_items(t)
    k0 = int(np.floor((t - LIFE) / P)) - 1
    for k in range(k0, int(np.floor(t / P)) + 2):
        if not active(k): continue
        p = ball_state(t - k * P)
        if p is None: continue
        ci = int(((k % NS) % 8) / 7 * 63 + 0.5)
        x, y, z = proj(p)
        items.append((z, 'ball', (x, y, 2 * BR * FOC / z, ci, float(np.clip(1.12 - (z - 6.5) * 0.045, 0.7, 1.12)))))
    dr = ImageDraw.Draw(base)
    for _, kind, d in sorted(items, key=lambda it: -it[0]):
        if kind == 'tread':
            for pts, col, topf in d:
                dr.polygon([tuple(q) for q in pts], fill=col)
                if topf: dr.line([tuple(q) for q in pts] + [tuple(pts[0])], fill=tuple(min(255, int(v * 1.5 + 30)) for v in col), width=2)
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
    semis = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33, 36][:N]
    base = 261.63 / 2
    dur = int(2.5 * sr); tt = np.arange(dur) / sr
    for (th, ti) in HITS:
        if ti == -1: fr, vol, tau = base / 2, 0.24, 1.6
        else: fr, vol, tau = base * 2 ** (semis[N - 1 - ti] / 12), 0.15, 0.9
        env = (1 - np.exp(-tt / 0.006)) * np.exp(-tt / tau)
        sig = env * (np.sin(2 * np.pi * fr * tt) + 0.3 * np.sin(2 * np.pi * 2 * fr * tt) * np.exp(-tt / 0.3)
                     + 0.08 * np.sin(2 * np.pi * 3.01 * fr * tt) * np.exp(-tt / 0.15)) * vol
        pan = 0.5 + (0.3 * (ti / N - 0.5) if ti >= 0 else 0.2)
        idx = (int(round(th * sr)) + np.arange(dur)) % n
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
