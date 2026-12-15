"""MELODY DROP (copy for Ode to Joy, 15.12. channel-status test)
 – one ball plays a real song. Every landing = the next note, and the physics is real.

Idea (Ali 14.12., viewer view: "balls make melodies AND the physics makes sense"):
- A well-known public-domain tune (default: Beethoven, Für Elise, bars 1-8 played twice, both hands as one line of
  16ths). Hook "GUESS THE SONG", answer only at the end -> watch to the end + guesses in the comments.
- x = pitch (left low, right high, like a piano lying flat): the E-D# trill wiggles, bass notes jump left.
  A glowing trace of the ball's path draws the melody's shape.
- Timing = the real rhythm; the rest in bar 8 = a longer flight = a higher arc.
- Physics: one constant gravity, every bounce loses energy (never gains), every tile is tilted exactly so that
  "angle in = angle out" (normal = bisector of in/out velocity). Tile positions are SOLVED so the ball lands on the
  beat. Each tile shatters right after its note (the ball never passes through a tile; `info` checks it).
Look: Zen palette (dark violet gradient, pastel tiles, glossy ball).
Sound: real piano samples (Salamander Grand via tonejs-instruments, CC BY 3.0 -> credit in the description),
tools/audio/piano_samples/.

  python3 tools/tech/melody_drop.py info            # notes, energy check, collisions (must be 0 / 0)
  python3 tools/tech/melody_drop.py stills 0.5 6 15 21
  python3 tools/tech/melody_drop.py build videos/Short_NN_Melody_Drop.mp4
New song: change BARS/END1/END2/TITLE/COMPOSER/STEP (public domain only), then run info.
"""
import numpy as np, sys, os, subprocess, math, wave
from multiprocessing import Pool
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
SAMPLES = os.path.join(HERE, "..", "audio", "piano_samples")
W, H, FPS = 1080, 1920, 30
FONT = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
FONT_B = "/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf"

# ---------------------------------------------------------------- song
NN = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}
def midi(s):
    return 12 * (int(s[-1]) + 1) + NN[s[:-1]]

# Songs (all public domain). One token per 8th, "X+Y" = melody + bass, "-" = hold. Pick with env SONG=ode|jingle|twinkle.
B1 = "E4+C3 - E4 - F4 - G4 -"
B2 = "G4+G2 - F4 - E4 - D4 -"
B3 = "C4+C3 - C4 - D4 - E4 -"
SONGS = {
    "ode": ([B1, B2, B3, "E4+G2 - - D4 D4 - - -", B1, B2, B3, "D4+G2 - - C4 C4+C3"], "ODE TO JOY", "BEETHOVEN", 0.27),
    # Jingle Bells (J. Pierpont, 1857), chorus in C major
    "jingle": (["E4+C3 - E4 - E4 - - -", "E4+C3 - E4 - E4 - - -", "E4+C3 - G4 - C4 - D4 -", "E4+C3 - - C4 E4 - - -",
                "F4+F2 - F4 - F4 - F4 -", "F4+C3 - E4 - E4 - E4 E4", "E4+G2 - D4 - D4 - E4 -", "D4+G2 - - B3 G4 - - -"],
               "JINGLE BELLS", "JAMES LORD PIERPONT, 1857", 0.24),
    # Twinkle Twinkle Little Star (French melody, 1761), C major
    "twinkle": (["C4+C3 - C4 - G4 - G4 -", "A4+F2 - A4 - G4 - - -", "F4+F2 - F4 - E4 - E4 -", "D4+G2 - D4 - C4 - - -",
                 "G4+C3 - G4 - F4 - F4 -", "E4+C3 - E4 - D4 - - -", "G4+C3 - G4 - F4 - F4 -", "E4+C3 - E4 - D4+G2 - - -"],
                "TWINKLE TWINKLE", "FRENCH FOLK TUNE, 1761", 0.28),
}
BARS, TITLE, COMPOSER, STEP = SONGS[os.environ.get("SONG", "ode")]
T0 = 0.45                        # first landing (ball already falling in frame 0)
SPLIT = 60                       # notes below C4 -> bass (damped, softer)

def song():
    toks = " ".join(BARS).split()
    ev = []
    for k, tok in enumerate(toks):
        if tok != "-":
            bar = k // 8
            x = W / 2 + (midi(tok.split("+")[0]) - PMID) * PX   # x = pitch: left low, right high
            ev.append((T0 + k * STEP, [midi(x) for x in tok.split("+")], x, bar))
    return ev

# ---------------------------------------------------------------- physics (world px, y down)
G = 13500.0
RATE = 240.0 / STEP  # average descent px/s (both balls go down together, camera follows)
EMAX = 0.97         # a bounce keeps at most 97 % of the speed -> every bounce loses energy
BR = 36             # ball radius
TH, PW = 24, 144    # platform thickness / width
VUP = 150.0         # minimum upward speed after a touch (px/s)
ROWGAP = 0.0      # extra drop when a new bar (row) starts, so the ball never flies back through the row above
PMID = 64           # pitch shown in the middle of the screen (E4)
XL, DX = 280, 130    # one bar (6 sixteenths) = one row of the staircase, rows alternate direction
PX = 62.0           # px per semitone inside a lane
FALL = 0.5          # seconds of free fall into the first note
PRE, LIFE = 0.8, 0.03  # tile fades in PRE s before its note and SHATTERS LIFE s after the touch

class Voice:
    def __init__(self, ev, xc, name):
        self.name = name
        self.t = np.array([e[0] for e in ev]); self.m = np.array([e[1][0] for e in ev]); self.notes = [e[1] for e in ev]
        self.x = np.array([e[2] for e in ev]); self.row = np.array([e[3] for e in ev])
        self.ty = RATE * self.t + ROWGAP * self.row   # descent line: steady + one extra step down per new row
        n = len(ev)
        extra = np.zeros(n)   # extra depth for landing i+1 (only where the next jump needs more speed)
        for it in range(3000):
            self._fwd(extra)
            r = np.hypot(*self.vout.T) / np.hypot(*self.vin.T)
            bad = [i for i in range(1, n - 1) if r[i] > EMAX + 1e-6]
            if not bad: break
            for i in bad: extra[i - 1] += 6.0
        self.gain = len(bad)
        self.nrm = self.vout - self.vin
        self.nrm /= np.linalg.norm(self.nrm, axis=1, keepdims=True)
        self.pc = self.p - self.nrm * (BR + TH / 2)

    def _fwd(self, extra):
        n = len(self.t)
        self.clamped = np.zeros(n, bool)
        self.p = np.zeros((n, 2)); self.vin = np.zeros((n, 2)); self.vout = np.zeros((n, 2))
        self.p[0] = (self.x[0], self.ty[0])
        self.vin[0] = (0.0, G * FALL)
        for i in range(n - 1):
            dt = self.t[i + 1] - self.t[i]
            vx = (self.x[i + 1] - self.p[i][0]) / dt
            drop = self.ty[i + 1] + extra[i] - self.p[i][1]   # aim back at the common descent line
            vy = (drop - 0.5 * G * dt * dt) / dt
            self.vout[i] = (vx, vy)
            self.p[i + 1] = self.p[i] + self.vout[i] * dt + np.array([0, 0.5 * G * dt * dt])
            self.vin[i + 1] = (vx, vy + G * dt)
        self.vout[-1] = (0.0, -0.4 * abs(self.vin[-1][1]))

    def at(self, t):
        """ball centre, index of last touch (-1 before), visible?"""
        t0 = self.t[0]
        if t < t0:
            dt = t - (t0 - FALL)
            if dt < 0: return np.array([self.p[0][0], self.p[0][1] - 0.5 * G * FALL ** 2]), -1, False
            return np.array([self.p[0][0], self.p[0][1] - 0.5 * G * FALL ** 2 + 0.5 * G * dt * dt]), -1, True
        i = int(np.searchsorted(self.t, t, side="right") - 1)
        if i < len(self.t) - 1:
            dt = t - self.t[i]
            return self.p[i] + self.vout[i] * dt + np.array([0, 0.5 * G * dt * dt]), i, True
        vy, tt = self.vout[-1][1], t - self.t[-1]
        while vy < -60:
            d = 2 * -vy / G
            if tt < d: return self.p[-1] + np.array([0, vy * tt + 0.5 * G * tt * tt]), i, True
            tt -= d; vy *= 0.45
        return self.p[-1].copy(), i, True

    def collisions(self):
        bad = []
        for t in np.arange(self.t[0], self.t[-1], 1 / 240):
            b, i, _ = self.at(t)
            for j in range(max(0, i - 8), min(len(self.t), i + 8)):
                if (j == i and t - self.t[i] < 0.03) or (j == i + 1 and self.t[j] - t < 0.03) or not (self.t[j] - PRE <= t <= self.t[j] + LIFE): continue
                tng = np.array([-self.nrm[j][1], self.nrm[j][0]])
                d = b - self.pc[j]; u = np.clip(d @ tng, -PW / 2, PW / 2)
                dist = np.linalg.norm(d - u * tng)
                if dist < BR + TH / 2 - 1: bad.append((round(t, 2), j, round(dist, 1)))
        return bad

VOICES = [Voice(song(), W / 2, "melody")]  # one ball, one note per 16th
ALLM = np.concatenate([v.m for v in VOICES]); LO, HI = ALLM.min(), ALLM.max()
TEND = max(v.t[-1] for v in VOICES)

# ---------------------------------------------------------------- camera
DUR = TEND + 3.6
NF = int(DUR * FPS)
REVEAL = TEND + 0.9
SY = H * 0.47
def _cam():
    ts = np.arange(NF) / FPS
    ys = []
    for t in ts:
        pts = [v.at(t) for v in VOICES]
        vis = [p[0][1] for p in pts if p[2]]
        ys.append(np.mean(vis))
    ys = np.array(ys)
    k = np.exp(-0.5 * (np.arange(-30, 31) / 10.0) ** 2); k /= k.sum()
    pad = np.concatenate([np.full(30, ys[0]), ys, np.full(30, ys[-1])])
    return np.convolve(pad, k, mode="same")[30:-30]
CAMY = _cam()
def to_screen(p, cy):
    return (p[0], SY + (p[1] - cy))

# ---------------------------------------------------------------- look
PAL = np.array([(150, 130, 255), (110, 176, 255), (110, 220, 210), (255, 214, 150), (255, 150, 150), (244, 122, 196)], float)
def col(m):
    x = (m - LO) / (HI - LO) * (len(PAL) - 1); i = min(int(x), len(PAL) - 2); f = x - i
    return tuple(int(v) for v in PAL[i] * (1 - f) + PAL[i + 1] * f)
BALLC = {"bass": (130, 170, 255), "melody": (255, 170, 150)}

def bg():
    y = np.linspace(0, 1, H, dtype=np.float32)[:, None, None]; x = np.linspace(-1, 1, W, dtype=np.float32)[None, :, None]
    top, bot = np.array([40, 24, 66], np.float32), np.array([14, 10, 30], np.float32)
    g = top * (1 - y) + bot * y
    v = 1 - 0.28 * x ** 2 - 0.25 * (y - 0.45) ** 2
    noise = np.random.default_rng(1).normal(0, 1.2, (H, W, 1)).astype(np.float32)   # dither against banding
    return np.clip(g * v + noise, 0, 255).astype(np.uint8)

def rr_sprite(w, h, c, alpha=255, ss=4):
    im = Image.new("RGBA", (w * ss, h * ss), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, w * ss - 1, h * ss - 1], radius=h * ss // 2, fill=c + (alpha,))
    hl = tuple(min(255, int(v * 0.35 + 255 * 0.65)) for v in c)
    d.rounded_rectangle([h * ss // 2, 2 * ss, w * ss - h * ss // 2, int(h * ss * 0.4)], radius=h * ss // 5, fill=hl + (int(alpha * 0.7),))
    return im.resize((w, h), Image.LANCZOS)

def glow_sprite(w, h, c, rad, a):
    pad = rad * 3
    im = Image.new("RGBA", (w + 2 * pad, h + 2 * pad), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([pad, pad, pad + w, pad + h], radius=h // 2, fill=c + (a,))
    return im.filter(ImageFilter.GaussianBlur(rad))

def ball_sprite(c, r=BR, ss=4):
    n = 2 * r * ss
    yy, xx = np.mgrid[0:n, 0:n] / (n - 1) * 2 - 1
    rr = xx ** 2 + yy ** 2
    z = np.sqrt(np.clip(1 - rr, 0, 1))
    L = np.array([-0.45, -0.6, 0.66]); L /= np.linalg.norm(L)
    lam = np.clip(xx * L[0] + yy * L[1] + z * L[2], 0, 1)
    base = np.array(c, float) * 0.7 + 255 * 0.3
    rgb = base[None, None] * (0.3 + 0.8 * lam[..., None]) + 255 * (lam ** 40)[..., None] * 0.9
    rgb += np.clip((rr - 0.7) / 0.3, 0, 1)[..., None] * np.array(c, float) * 0.4
    a = np.clip((1 - np.sqrt(rr)) * n / 2, 0, 1) * 255
    im = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), a]).astype(np.uint8), "RGBA")
    return im.resize((2 * r, 2 * r), Image.LANCZOS)

def text_img(txt, size, fill, font=FONT):
    f = ImageFont.truetype(font, size)
    l, t, r, b = f.getbbox(txt)
    im = Image.new("RGBA", (r - l + 8, b - t + 8), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((4 - l, 4 - t), txt, font=f, fill=fill)
    return im

def rot(im, nrm):
    return im.rotate(-math.degrees(math.atan2(nrm[0], -nrm[1])), Image.BICUBIC, expand=True)

class Assets:
    def __init__(self):
        self.bg = Image.fromarray(bg(), "RGB").convert("RGBA")
        self.plat, self.lit, self.glow = [], [], []
        for v in VOICES:
            P_, L_, G_ = [], [], []
            for i in range(len(v.t)):
                c = col(v.m[i])
                P_.append(rot(rr_sprite(PW, TH, tuple(int(x * 0.7) for x in c), 210), v.nrm[i]))
                L_.append(rot(rr_sprite(PW, TH, c, 255), v.nrm[i]))
                G_.append(rot(glow_sprite(PW, TH, c, 16, 230), v.nrm[i]))
            self.plat.append(P_); self.lit.append(L_); self.glow.append(G_)
        self.ball = {v.name: ball_sprite(BALLC[v.name]) for v in VOICES}
        self.bglow = {v.name: glow_sprite(2 * BR, 2 * BR, BALLC[v.name], 24, 160) for v in VOICES}
        sh = np.zeros((H, W, 4), np.uint8); sh[..., :3] = (16, 10, 30)
        sh[:, :, 3] = (np.clip(1 - np.arange(H) / 380, 0, 1) ** 1.5 * 235).astype(np.uint8)[:, None]
        self.shade = Image.fromarray(sh, "RGBA")
        self.t_top = text_img("GUESS THE SONG", 100, (255, 255, 255))
        self.t_sub = text_img("every landing = 1 note", 48, (255, 226, 150), FONT_B)
        self.t_ans = text_img(TITLE, 140, (255, 255, 255))
        self.t_comp = text_img(COMPOSER, 62, (255, 214, 150), FONT_B)
        self.t_q = text_img("Did you get it?", 74, (255, 255, 255), FONT_B)

def paste_c(dst, im, x, y, alpha=1.0):
    if alpha <= 0.01: return
    if alpha < 0.999:
        im = im.copy(); a = np.asarray(im.getchannel("A"), np.float32) * alpha
        im.putalpha(Image.fromarray(a.astype(np.uint8)))
    dst.alpha_composite(im, (int(round(x - im.width / 2)), int(round(y - im.height / 2))))

A = None
def frame(f):
    global A
    if A is None: A = Assets()
    t = f / FPS
    cy = CAMY[min(f, NF - 1)]
    im = A.bg.copy()
    shards = []
    for vi, v in enumerate(VOICES):
        for i in range(len(v.t)):
            x, y = to_screen(v.pc[i], cy)
            if y < -90 or y > H + 90: continue
            dtn = t - v.t[i]
            if dtn < -PRE: continue
            if dtn < 0:
                paste_c(im, A.plat[vi][i], x, y, 1 + dtn / PRE); continue
            last_one = i == len(v.t) - 1
            if dtn > LIFE and not last_one:
                shards.append((vi, i, dtn)); continue
            paste_c(im, A.glow[vi][i], x, y, 1.0 if not last_one else 0.4 + 0.6 * math.exp(-dtn / 0.3))
            paste_c(im, A.lit[vi][i], x, y)
    d = ImageDraw.Draw(im)
    for vi, v in enumerate(VOICES):           # glowing path trace of the last 1.4 s (shows the melody's shape)
        pts = []
        for k in range(48):
            tb = t - k * 0.03
            pb, _, ok = v.at(tb)
            if ok and tb >= 0: pts.append((to_screen(pb, cy), k))
        for (p1, k), (p2, _) in zip(pts, pts[1:]):
            a = int(120 * (1 - k / 48) ** 1.5)
            d.line([p1, p2], fill=BALLC[v.name] + (a,), width=6)
    for vi, i, dtn in shards:                # shattered tiles: pieces fly off with the same gravity
        v = VOICES[vi]
        if dtn > 0.7: continue
        c = col(v.m[i]); q = (dtn - LIFE) / (0.7 - LIFE)
        rng = np.random.default_rng(1000 + i)
        tng = np.array([-v.nrm[i][1], v.nrm[i][0]])
        tt = dtn - LIFE
        for k in range(7):
            u = (k - 3) / 3 * PW / 2
            p0 = v.pc[i] + tng * u
            vel = np.array([u * 3 + rng.uniform(-80, 80), rng.uniform(-500, -150)])
            pp = p0 + vel * tt + np.array([0, 0.5 * G * 0.4 * tt * tt])
            x, y = to_screen(pp, cy); ang = rng.uniform(0, math.pi) + tt * rng.uniform(-9, 9)
            L_ = PW / 7 * 0.5; ca, sa = math.cos(ang) * L_, math.sin(ang) * L_
            d.line([(x - ca, y - sa), (x + ca, y + sa)], fill=c + (int(230 * (1 - q)),), width=max(2, int(TH * 0.6 * (1 - q * 0.5))))
    for vi, v in enumerate(VOICES):
        b, last, vis = v.at(t)
        for i in range(max(0, last - 3), last + 1):
            dtn = t - v.t[i]
            if last < 0 or dtn > 0.4: continue
            x, y = to_screen(v.p[i] - v.nrm[i] * BR, cy)
            q = dtn / 0.4; c = col(v.m[i]); a = int(220 * (1 - q))
            r = 20 + 200 * dtn
            d.ellipse([x - r, y - r * 0.36, x + r, y + r * 0.36], outline=c + (a,), width=3)
            rng = np.random.default_rng(i * 7 + vi)
            for k in range(8):
                ang = rng.uniform(-math.pi * 0.95, -math.pi * 0.05); sp = rng.uniform(250, 600)
                px = x + math.cos(ang) * sp * dtn; py = y + math.sin(ang) * sp * dtn + 0.5 * G * 0.35 * dtn * dtn
                rr = max(1.0, 4.5 * (1 - q))
                d.ellipse([px - rr, py - rr, px + rr, py + rr], fill=c + (a,))
        if not vis: continue
        c = BALLC[v.name]
        x, y = to_screen(b, cy)
        paste_c(im, A.bglow[v.name], x, y, 0.75)
        bs = A.ball[v.name]
        if last >= 0 and t - v.t[last] < 0.07:          # squash along the platform normal on impact
            q = 1 - (t - v.t[last]) / 0.07
            ang = math.degrees(math.atan2(v.nrm[last][0], -v.nrm[last][1]))
            bs = bs.rotate(ang, Image.BICUBIC, expand=True)
            bs = bs.resize((int(bs.width * (1 + 0.2 * q)), int(bs.height * (1 - 0.2 * q))), Image.BICUBIC)
            bs = bs.rotate(-ang, Image.BICUBIC, expand=True)
            x -= v.nrm[last][0] * BR * 0.2 * q; y -= v.nrm[last][1] * BR * 0.2 * q
        paste_c(im, bs, x, y)
    im.alpha_composite(A.shade)                      # dark band behind the title, platforms slide under it
    if t < REVEAL:
        a = 1.0 if t < TEND else max(0.0, 1 - (t - TEND) / 0.5)
        paste_c(im, A.t_top, W / 2, 160, a)
        paste_c(im, A.t_sub, W / 2, 255, a * (1.0 if t < 5 else max(0.0, 1 - (t - 5) / 0.6)))
    else:
        q = min(1.0, (t - REVEAL) / 0.4); q = q * q * (3 - 2 * q)
        paste_c(im, A.t_ans, W / 2, 175 - 30 * (1 - q), q)
        paste_c(im, A.t_comp, W / 2, 290, q)
        paste_c(im, A.t_q, W / 2, H * 0.79, min(1.0, max(0.0, (t - REVEAL - 0.5) / 0.4)))
    return np.asarray(im.convert("RGB"))

# ---------------------------------------------------------------- audio
SR = 44100
SAMP = ["A1", "C2", "A2", "C3", "E3", "A3", "C4", "E4", "A4", "C5", "E5", "A5"]
def load_wav(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768

def piano(m, dur=2.4):
    best = min(SAMP, key=lambda s: abs(midi(s) - m))
    x = load_wav(os.path.join(SAMPLES, best + ".mp3"))
    r = 2 ** ((m - midi(best)) / 12)
    idx = np.arange(0, min(len(x) - 1, int(dur * SR * r)), r)
    y = np.interp(idx, np.arange(len(x)), x)
    n = int(min(0.3, dur / 2) * SR); y[-n:] *= np.linspace(1, 0, n) ** 2
    return y

def audio(path):
    n = int(DUR * SR) + 4 * SR
    L = np.zeros(n, np.float32); R = np.zeros(n, np.float32)
    cache = {}
    def add(y, t, pan, g):
        k = int(t * SR); e = min(n, k + len(y))
        L[k:e] += y[:e - k] * g * (1 - pan); R[k:e] += y[:e - k] * g * (1 + pan)
    for v in VOICES:
        for i, (t, ms) in enumerate(zip(v.t, v.notes)):
            pan = (v.x[i] - W / 2) / W * 0.7
            for j, m in enumerate(ms):
                if m not in cache: cache[m] = piano(m, 0.6 if m >= SPLIT else 1.0)   # damped like a pianist's finger
                add(cache[m], t, pan, (0.95 if m >= SPLIT else 0.6) * (1 if j == 0 else 0.8))
            tick = np.random.default_rng(i).normal(0, 1, 500) * np.exp(-np.arange(500) / 70)
            add(tick, t, pan, 0.035)
    for m in (48, 60, 64, 67, 72):     # soft C major chord under the answer
        add(piano(m, 3.0), REVEAL - 0.05, 0, 0.32)
    ir_n = int(1.8 * SR); rng = np.random.default_rng(7)
    out = []
    for ch in (L, R):
        ir = rng.normal(0, 1, ir_n) * np.exp(-np.arange(ir_n) / (0.4 * SR)) * 0.01
        wet = np.fft.irfft(np.fft.rfft(ch, 2 * n) * np.fft.rfft(ir, 2 * n))[:n]
        out.append(ch + wet.astype(np.float32))
    st = np.stack(out, 1)[: int(DUR * SR)]
    k = int(0.4 * SR); st[-k:] *= np.linspace(1, 0, k)[:, None]
    st /= max(1e-6, np.abs(st).max()) / 0.9
    with wave.open(path, "w") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())

# ---------------------------------------------------------------- cli
def render_range(args):
    a, b, path = args
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                          "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", path], stdin=subprocess.PIPE)
    for f in range(a, b):
        p.stdin.write(frame(f).tobytes())
    p.stdin.close(); p.wait()
    return path

def build(out):
    tmp = "/tmp/melody_drop"; os.makedirs(tmp, exist_ok=True)
    k = os.cpu_count() or 4; cuts = np.linspace(0, NF, k + 1).astype(int)
    parts = [(cuts[i], cuts[i + 1], f"{tmp}/p{i}.mp4") for i in range(k)]
    with Pool(k) as pool: files = pool.map(render_range, parts)
    with open(f"{tmp}/list.txt", "w") as fh:
        fh.writelines(f"file '{x}'\n" for x in files)
    audio(f"{tmp}/a.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{tmp}/list.txt", "-i", f"{tmp}/a.wav",
                    "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "44100", "-c:a", "aac", "-b:a", "192k",
                    "-shortest", "-movflags", "+faststart", out], check=True)
    print("built", out)

if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "info"
    if cmd == "info":
        print(f"song end {TEND:.2f}s, video {DUR:.2f}s")
        for v in VOICES:
            dy = v.p[:, 1] - v.ty
            tilt = np.degrees(np.abs(np.arctan2(v.nrm[:, 0], -v.nrm[:, 1])))
            print(f"{v.name}: {len(v.t)} notes, energy-gain {v.gain}, drift {dy.min():.0f}..{dy.max():.0f}px, "
                  f"tilt max {tilt.max():.0f} mean {tilt.mean():.0f}, x {v.p[:,0].min():.0f}..{v.p[:,0].max():.0f}, "
                  f"collisions {len(v.collisions())}")
    elif cmd == "stills":
        for ts in sys.argv[2:]:
            Image.fromarray(frame(int(float(ts) * FPS))).save(f"/tmp/md_{ts}.png")
            print(f"/tmp/md_{ts}.png")
    elif cmd == "build":
        build(sys.argv[2])
