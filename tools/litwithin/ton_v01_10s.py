# Sounddesign: Drone, Donner, Impacts, Riser, Boom + Stimme (Aoede)
import numpy as np, subprocess, sys
SR = 48000; DUR = 10.9; OFF = 0.2; VCUT = 9.30   # Stimme ab 9.30 s abschneiden (Störgeräusch am Dateiende)
n = int(SR * DUR); t = np.arange(n) / SR
rng = np.random.default_rng(3)

def lp(x, fc):  # einfacher 1-pol Tiefpass (mehrfach)
    a = np.exp(-2 * np.pi * fc / SR); y = np.zeros_like(x); s = 0.0
    from itertools import accumulate
    # vektorisiert via lfilter-Ersatz
    import numpy as _np
    y = _np.empty_like(x); prev = 0.0
    for i in range(0, len(x), 4096):
        seg = x[i:i + 4096]
        out = _np.empty_like(seg)
        for j, v in enumerate(seg):
            prev = (1 - a) * v + a * prev; out[j] = prev
        y[i:i + 4096] = out
    return y

def env(t0, att, dec):
    d = t - t0
    return np.where(d < 0, 0, np.where(d < att, d / att, np.exp(-(d - att) / dec)))

mix = np.zeros(n)
# Drone: tiefe Quinte mit langsamer Bewegung, fällt bei "It's you" weg
drone = (np.sin(2 * np.pi * 55 * t) + .6 * np.sin(2 * np.pi * 82.4 * t + .3) + .3 * np.sin(2 * np.pi * 110.2 * t)) \
        * (.75 + .25 * np.sin(2 * np.pi * .4 * t))
dmask = np.clip(t / .3, 0, 1) * np.where((t > 6.68) & (t < 7.82), .15, 1.0)
mix += drone * dmask * .05
# Pad bei "It's you"
pad = (np.sin(2 * np.pi * 440 * t) + .5 * np.sin(2 * np.pi * 659.3 * t) + .35 * np.sin(2 * np.pi * 880 * t))
mix += pad * np.clip((t - 6.68) / .3, 0, 1) * np.clip((7.95 - t) / .2, 0, 1) * .025
noise = rng.normal(0, 1, n)
lown = lp(noise, 180)
# Donner
for t0, g in ((0.0, .9), (1.25, .45), (2.43, .7), (8.55, .35), (9.16, 1.0)):
    mix += lown * env(t0, .02, .9) * g * 1.4
    mix += noise * env(t0, .002, .05) * g * .12   # Krachen
# Sub-Impacts auf den Schnitten
for t0, g in ((2.43, 1.0), (3.52, .7), (4.65, .7), (5.44, .7), (9.16, 1.2)):
    d = np.clip(t - t0, 0, None)
    f = 38 + 70 * np.exp(-d * 18)
    ph = 2 * np.pi * np.cumsum(f) / SR
    mix += np.sin(ph) * env(t0, .004, .35) * g * .55
# Riser vor "GO"
r0, r1 = 7.82, 9.16
k = np.clip((t - r0) / (r1 - r0), 0, 1) * (t < r1)
fr = 200 + 1800 * k ** 2
mix += np.sin(2 * np.pi * np.cumsum(fr) / SR) * k ** 2 * .05
mix += lp(noise, 2500) * k ** 2.5 * .25
# Herzschlag-Puls in Szene C
for t0 in (3.52, 3.95, 4.65, 5.05, 5.44, 5.85, 6.25):
    d = np.clip(t - t0, 0, None)
    mix += np.sin(2 * np.pi * 50 * d) * env(t0, .003, .09) * .35

# Stimme laden
v = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", sys.argv[1], "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                   capture_output=True).stdout
v = np.frombuffer(v, np.float32).astype(np.float64)
v = v[:int(VCUT * SR)]
v[-int(.04 * SR):] *= np.linspace(1, 0, int(.04 * SR))
voice = np.zeros(n); i0 = int(OFF * SR); voice[i0:i0 + len(v)] = v[:n - i0]
# Ducking: Musik leiser unter Sprache
venv = np.convolve(np.abs(voice), np.ones(2400) / 2400, "same")
duck = 1 - .45 * np.clip(venv / (venv.max() * .25), 0, 1)
mix = mix * duck
mix *= np.clip((DUR - t) / .5, 0, 1)
out = voice * .9 + mix * .55
out /= max(1e-9, np.abs(out).max()) / .89
st = np.stack([out, out], 1).astype(np.float32)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-",
                "-af", "loudnorm=I=-14:TP=-1.0:LRA=11", "-ar", "48000", "-c:a", "pcm_s16le", sys.argv[2]], input=st.tobytes(), check=True)
print("ok")
