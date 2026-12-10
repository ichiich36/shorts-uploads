# Sounddesign Video 03: python3 ton_03.py stimme.mp3 timing.json vcut out.wav
import numpy as np, subprocess, sys, json
voice_f, tim_f, VCUT, out_f = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4]
TIM = json.load(open(tim_f)); OFF = TIM["offset"]; SEGS = TIM["segments"]
for i, s in enumerate(SEGS):
    s["T0"] = s["v0"] + OFF
    s["E"] = SEGS[i + 1]["v0"] + OFF if i + 1 < len(SEGS) else s["v1"] + OFF + 1.4
S = {s["key"]: s for s in SEGS}
SR = 48000; DUR = SEGS[-1]["E"] + .1
n = int(SR * DUR); t = np.arange(n) / SR
rng = np.random.default_rng(3)

def lp(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (f / fc) ** 4), len(x))

def env(t0, att, dec):
    d = t - t0
    return np.where(d < 0, 0, np.where(d < att, d / np.maximum(att, 1e-6), np.exp(-(d - att) / dec)))

def win(a, b, fade=.25):
    return np.clip((t - a) / fade, 0, 1) * np.clip((b - t) / fade, 0, 1)

mix = np.zeros(n)
noise = rng.normal(0, 1, n); lown = lp(noise, 180); lown /= lown.std() * 9
drone = (np.sin(2 * np.pi * 55 * t) + .6 * np.sin(2 * np.pi * 82.4 * t + .3) + .3 * np.sin(2 * np.pi * 110.2 * t)) * (.75 + .25 * np.sin(2 * np.pi * .4 * t))
dm = np.clip(t / .3, 0, 1)
dm = dm * (1 - .85 * win(S["watching"]["T0"], S["still"]["T0"] + .2, .15)) * (1 - .5 * win(S["ready"]["T0"], S["anyway"]["T0"], .2))
mix += drone * dm * .05
# Pad (warm) bei "When nobody is watching ... discipline is still there"
pad = np.sin(2 * np.pi * 440 * t) + .5 * np.sin(2 * np.pi * 659.3 * t) + .35 * np.sin(2 * np.pi * 880 * t) + .3 * np.sin(2 * np.pi * 554.4 * t)
mix += pad * win(S["watching"]["T0"], S["started"]["T0"] + .1, .4) * .022
# treibender Puls: von "care" bis "watching" und von "started" bis "ready"
for a, b in ((S["care"]["T0"] + .25, S["watching"]["T0"]), (S["started"]["T0"], S["ready"]["T0"])):
    for tb in np.arange(a, b, .5):
        d = np.clip(t - tb, 0, None)
        mix += np.sin(2 * np.pi * (45 + 60 * np.exp(-d * 25)) * d) * env(tb, .003, .12) * .45
        mix += lp(noise, 6000) * env(tb + .25, .001, .03) * .05
# Donner
for key, dt, g in (("liar", 0, .9), ("liar", .9, .45), ("care", .25, 1.0), ("still", 0, .5), ("anyway", None, .35), ("go", .1, 1.0)):
    t0 = S[key]["T0"] + dt if dt is not None else S[key]["E"] - .3
    mix += lown * env(t0, .02, .9) * g * 1.4
    mix += noise * env(t0, .002, .05) * g * .12
# Sub-Impacts auf Schnitten
for key, g in (("shows", .6), ("leaves", .5), ("wakes", .6), ("shoes", .6), ("cold", .7), ("tired", .7), ("started", .6), ("going", .7), ("ready", .5), ("go", 1.2)):
    t0 = S[key]["T0"] + (.1 if key == "go" else 0)
    d = np.clip(t - t0, 0, None); f = 38 + 70 * np.exp(-d * 18)
    mix += np.sin(2 * np.pi * np.cumsum(f) / SR) * env(t0, .004, .35) * g * .55
# Uhr-Ticken beim Warten
for tk in np.arange(S["ready"]["T0"], S["anyway"]["T0"] - .1, .5):
    mix += lp(noise, 4000) * env(tk, .001, .012) * .25 * (1 if int(tk * 2) % 2 else .7)
# Wecker
m0 = S["wakes"]["T0"]
ring = np.sign(np.sin(2 * np.pi * 2200 * t)) * (np.sin(2 * np.pi * 18 * t) > 0) * win(m0, m0 + 1.0, .03)
mix += lp(ring, 5000) * .05
# Herzschlag beim leisen Moment
for tb in np.arange(S["watching"]["T0"], S["still"]["T0"], .84):
    for dt in (0, .42):
        t0 = tb + dt; d = np.clip(t - t0, 0, None)
        mix += np.sin(2 * np.pi * 50 * d) * env(t0, .003, .09) * .35
# Riser vor GO
r0, r1 = S["anyway"]["T0"], S["go"]["T0"] + .1
k = np.clip((t - r0) / (r1 - r0), 0, 1) * (t < r1)
mix += np.sin(2 * np.pi * np.cumsum(200 + 1800 * k ** 2) / SR) * k ** 2 * .05
mix += lp(noise, 2500) * k ** 2.5 * .25

v = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", voice_f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
v = np.frombuffer(v, np.float32).astype(np.float64)[:int(VCUT * SR)].copy()
v[-int(.04 * SR):] *= np.linspace(1, 0, int(.04 * SR))
voice = np.zeros(n); i0 = int(OFF * SR); L = min(len(v), n - i0); voice[i0:i0 + L] = v[:L]
venv = np.convolve(np.abs(voice), np.ones(2400) / 2400, "same")
mix *= 1 - .45 * np.clip(venv / (venv.max() * .25), 0, 1)
mix *= np.clip((DUR - t) / .5, 0, 1)
out = voice * .9 + mix * .55
out /= np.abs(out).max() / .89
st = np.stack([out, out], 1).astype(np.float32)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-",
                "-af", "loudnorm=I=-14:TP=-1.0:LRA=11", "-ar", "48000", "-c:a", "pcm_s16le", out_f], input=st.tobytes(), check=True)
print("ok", round(DUR, 2))
