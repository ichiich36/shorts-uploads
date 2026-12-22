"""Quiet mix: voice in front, soft music bed ~24 dB below it, few soft effects ~18 dB below it (Ali 22.12.: Hintergrund leiser, Stimme passt).
python3 audio.py episodes/NN  -> <episode>/mix.wav, prints the measured distances."""
import importlib.util, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
ep = sys.argv[1]
s = importlib.util.spec_from_file_location("episode", ep + "/episode.py"); m = importlib.util.module_from_spec(s); s.loader.exec_module(m)
MUSIC_DB, FX_DB = -24, -18
SR = 48000; N = int(SR * m.DURATION)
tt = lambda d: np.arange(int(SR * d)) / SR
mf = lambda k: 440 * 2 ** ((k - 69) / 12)
rng = np.random.default_rng(2)


def lp(x, fc):
    f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(np.fft.rfft(x) / (1 + (f / fc) ** 4), len(x))


def note(f, d, a=.004, k=6.0):
    t = tt(d); e = np.minimum(1, t / a) * np.exp(-k * t) * np.minimum(1, (d - t) / .02)
    return e * (np.sin(6.2832 * f * t) + .25 * np.sin(12.566 * f * t))


def nz(d, fc, k):
    t = tt(d); return lp(rng.normal(0, 1, len(t)), fc) * np.exp(-k * t) * np.minimum(1, t / .003)


def norm(x):
    return x / np.abs(x).max()


def drop(f0, f1, d, k):
    t = tt(d); return np.sin(6.2832 * np.cumsum(f1 + (f0 - f1) * np.exp(-t * 30)) / SR) * np.exp(-k * t)


def boss():
    t = tt(2.2); return lp((np.sin(6.2832 * 55 * t) + .7 * np.sin(6.2832 * 58.3 * t) + .3 * np.sin(6.2832 * 110 * t)), 400) * np.sin(np.pi * np.clip(t / 2.2, 0, 1)) ** .7


FX = {"thud": norm(drop(150, 62, .3, 14) + .4 * nz(.3, 700, 30)), "put": norm(drop(260, 130, .16, 24) + .35 * nz(.16, 1500, 50)),
      "pick": norm(note(mf(74), .16, k=22)) * .6, "soft": norm(note(mf(67), .3, k=12)) * .55, "step": norm(nz(.07, 900, 60)) * .28,
      "chime": norm(np.pad(note(mf(76), .9), (0, 9600)) + np.pad(note(mf(83), 1.0), (4800, 0))) * .7, "boss": norm(boss()) * .9}


def add(b, x, t, v=1.0):
    i = int(t * SR); j = min(N, i + len(x)); b[i:j] += x[:j - i] * v


fx = np.zeros(N)
for t, n, v in m.SFX:
    add(fx, FX[n], t, v)
for a, b, d in m.STEPS:
    for i, t in enumerate(np.arange(a, b, d)):
        add(fx, FX["step"], t, .9 + .1 * (i % 2))
# music: slow warm pad + a few soft plucks, no drums
mus = np.zeros(N + SR * 4)
for b, ch in enumerate(([57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 60, 64], [55, 59, 62, 67]) * 3):
    t0 = b * 3.0
    if t0 >= m.DURATION:
        break
    t = tt(3.6); e = np.minimum(1, t / .7) * np.minimum(1, (3.6 - t) / .7)
    for k in ch:
        i = int(t0 * SR); f = mf(k); mus[i:i + len(t)] += .16 * e * (np.sin(6.2832 * f * t) + .5 * np.sin(6.2832 * f * 1.003 * t))[:len(mus) - i]
    for j, q in enumerate((0, 2, 1, 3)):
        x = note(mf(ch[q] + 12), 1.2, a=.01, k=4) * .22; i = int((t0 + j * .75) * SR); mus[i:i + len(x)] += x
mus = lp(mus[:N], 1800); mus[:SR // 4] *= np.linspace(0, 1, SR // 4); mus[-SR:] *= np.linspace(1, 0, SR)

raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", ep + "/vo.wav", "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout
v = np.frombuffer(raw, np.float32).astype(float)[:N]; v = np.pad(v, (0, N - len(v)))


def loud(x):
    """RMS of the active parts in dB."""
    r = np.sqrt(np.convolve(x * x, np.ones(4800) / 4800, "same")); return 20 * np.log10(r[r > r.max() * .1].mean() + 1e-9)


V = loud(v)
mus *= 10 ** ((V + MUSIC_DB - loud(mus)) / 20)
fx *= 10 ** ((V + FX_DB - loud(fx)) / 20)
print("voice %.1f dB | music %.1f dB below | effects %.1f dB below" % (V, V - loud(mus), V - loud(fx)))
mix = v + mus + fx
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
                "-ar", "48000", ep + "/mix.wav"], input=mix.astype(np.float32).tobytes(), check=True)
