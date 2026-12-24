"""Voice clips at their timeline starts + soft synthesized train sounds -> mix.wav (voice in front, -14 LUFS)."""
import json, subprocess, wave
import numpy as np
SR = 48000; END = 64.5; N = int(SR * END)
TL = json.load(open('timeline.json')); T0 = lambda i: TL[i]["t0"]; T1 = lambda i: TL[i]["t1"]
rng = np.random.default_rng(3)
def rd(p): w = wave.open(p); return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
def lp(x, fc): a = np.exp(-2 * np.pi * fc / SR); y = np.zeros_like(x); s = 0.0
def onepole(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); from scipy.signal import lfilter; return lfilter([1 - a], [1, -a], x).astype(np.float32)
def put(buf, x, t, g=1.0):
    i = int(t * SR); x = x[:max(0, N - i)]; buf[i:i + len(x)] += x * g
tt = lambda d: np.arange(int(SR * d)) / SR
env = lambda d, a=.01, r=.2: np.minimum(1, np.minimum(tt(d) / a, (d - tt(d)) / r)).clip(0, 1)
voice = np.zeros(N, np.float32); fx = np.zeros(N, np.float32); mus = np.zeros(N, np.float32)
for e in TL: put(voice, rd(e["file"]), e["t0"])
# train rumble + wheel clacks while moving, slowing down with the brakes
stop0, stop1 = T1(9) + 0.6, T0(10) - 0.2
t = np.arange(N) / SR
speed = np.clip(1 - (t - stop0) / (stop1 - stop0), 0, 1)
rum = onepole(onepole(rng.standard_normal(N).astype(np.float32), 140), 140) * 6
fx += rum * speed * 0.8
k = 0.0
while k < stop1:
    sp = np.clip(1 - (k - stop0) / (stop1 - stop0), 0.05, 1)
    for d in (0, 0.11):
        c = onepole(rng.standard_normal(int(.06 * SR)).astype(np.float32), 900) * np.exp(-tt(.06) * 70)
        put(fx, c, k + d, 0.9 * sp)
    k += 0.95 / sp
# brake screech
d = stop1 - stop0 + 0.4; s = np.sin(2 * np.pi * np.cumsum(np.linspace(2300, 1700, int(d * SR))) / SR) * (0.6 + 0.4 * np.sin(tt(d) * 40)) * env(d, .3, .5)
put(fx, s.astype(np.float32), stop0, 0.18)
# PA chime (ding-dong)
for f0, dt in ((660, 0), (523, .45)): put(fx, (np.sin(2 * np.pi * f0 * tt(.9)) * np.exp(-tt(.9) * 4)).astype(np.float32), T0(7) - 0.85 + dt, 0.35)
put(fx, (np.sin(2 * np.pi * 523 * tt(.6)) * np.exp(-tt(.6) * 5)).astype(np.float32), T0(15) - 0.45, 0.3)
# ticket punch
put(fx, (rng.standard_normal(int(.05 * SR)) * np.exp(-tt(.05) * 90)).astype(np.float32), T0(5) + 0.02, 0.9)
# light flicker buzz
fl0, fl1 = T1(8), T0(9); d = fl1 - fl0
buzz = (np.sign(np.sin(2 * np.pi * 100 * tt(d))) * 0.3 + rng.standard_normal(int(d * SR)) * .1) * ((np.floor(tt(d) / d * 10) % 2) == 0)
put(fx, onepole(buzz.astype(np.float32), 2500), fl0, 0.22)
# doors: hiss open, hiss close, warning beeps
def hiss(d): x = rng.standard_normal(int(d * SR)).astype(np.float32); return (x - onepole(x, 1500)) * env(d, .05, .3)
put(fx, hiss(0.8), T0(10) - 0.7, 0.35); put(fx, hiss(1.2), T0(15) + 0.4, 0.35)
b = T1(14)
while b < END - 4.5: put(fx, (np.sin(2 * np.pi * 880 * tt(.14)) * env(.14, .005, .03)).astype(np.float32), b, 0.12); b += 0.5
# heartbeat
h = T0(12)
while h < T0(16):
    for dt, g in ((0, 1), (0.22, .7)): put(fx, (np.sin(2 * np.pi * 52 * tt(.18)) * np.exp(-tt(.18) * 18)).astype(np.float32), h + dt, 0.9 * g)
    h += 0.78
# music: low dark pad all through, drone swells at the end
for f0 in (110, 130.8, 164.8): mus += (np.sin(2 * np.pi * f0 * t) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * t + f0))).astype(np.float32)
sw = np.clip((t - T0(16)) / 4, 0, 1)
mus += (np.sin(2 * np.pi * 55 * t) + 0.5 * np.sin(2 * np.pi * 82.4 * t)).astype(np.float32) * sw * 2
mus *= np.clip(t / 2, 0, 1) * np.clip((END - t) / 1.5, 0, 1)
def rms(x): return np.sqrt(np.mean(x[np.abs(x) > 1e-4] ** 2)) if np.any(np.abs(x) > 1e-4) else 1
db = lambda v: 10 ** (v / 20)
mix = voice / rms(voice) * 0.1 + fx / rms(fx) * 0.1 * db(-17) + mus / rms(mus) * 0.1 * db(-24)
mix = np.clip(mix, -1, 1)
w = wave.open('/tmp/nb/mix_raw.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes()); w.close()
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "/tmp/nb/mix_raw.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=9", "-ar", "48000", "-ac", "2", "/tmp/nb/mix.wav"], check=True)
print("ok")
