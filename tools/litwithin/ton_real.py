# Ton Lit From Within ab Video 04: ECHTE Musik + Soundeffekte aus tools/audio (Ali, 08.12.2026: keine Synth-Sounds mehr).
# python3 ton_real.py stimme.mp3 timing.json VCUT out.wav [musik-stimmung]
# Automatisch: Musikbett (motivation, geduckt), Whoosh auf jedem Schnitt, Donner auf Satz 1, Riser -> Boom auf den letzten Satz,
# leise Sätze (style "soft") ohne Whoosh. Pro Satz zusätzlich in timing.json: "sfx": [{"cat": "clock", "dt": 0.0, "gain": 0.4}, ...]
# Kategorien: python3 ../audio/sfxlib.py  (z.B. thunder heartbeat clock alarm boom subdrop riser whoosh footsteps ambience/rain impact punch)
import sys, os, json, subprocess
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "audio"))
import sfxlib as A
voice_f, tim_f, VCUT, out_f = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4]
MOOD = sys.argv[5] if len(sys.argv) > 5 else "motivation"
SR = A.SR
TIM = json.load(open(tim_f)); OFF = TIM["offset"]; SEGS = TIM["segments"]
for i, s in enumerate(SEGS):
    s["T0"] = s["v0"] + OFF
    s["E"] = SEGS[i + 1]["v0"] + OFF if i + 1 < len(SEGS) else s["v1"] + OFF + 1.4
DUR = SEGS[-1]["E"] + .1; n = int(DUR * SR)

v = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", voice_f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
v = np.frombuffer(v, np.float32).astype(np.float64)[:int(VCUT * SR)].copy()
v[-int(.04 * SR):] *= np.linspace(1, 0, int(.04 * SR))
voice = np.zeros(n); i0 = int(OFF * SR); L = min(len(v), n - i0); voice[i0:i0 + L] = v[:L]

bed = A.music(MOOD, DUR, fade_out=1.0)
bed = bed if bed.ndim == 1 else bed.mean(1)
bed = A.duck(bed, voice) * .35
fx = np.zeros(n)
A.place(fx, A.sfx("thunder"), max(SEGS[0]["T0"] - .1, 0), .6)
for i, s in enumerate(SEGS[1:-1], 1):
    if s.get("style") != "soft": A.place(fx, A.sfx("whoosh"), s["T0"] - .12, .35)
last = SEGS[-1]
r = A.sfx("riser"); rl = len(r) / SR
A.place(fx, r[-int(min(rl, 2.0) * SR):], last["T0"] + .25 - min(rl, 2.0), .45)
A.place(fx, A.sfx("boom"), last["T0"] + .25, .8)
A.place(fx, A.sfx("thunder"), last["T0"] + .3, .5)
for s in SEGS:
    for e in s.get("sfx", []):
        A.place(fx, A.sfx(e["cat"]), s["T0"] + e.get("dt", 0), e.get("gain", .5))
fx *= 1 - .4 * np.clip(np.convolve(np.abs(voice), np.ones(2400) / 2400, "same") / .05, 0, 1)
out = voice * .9 + bed + fx * .6
out *= np.clip((DUR - np.arange(n) / SR) / .5, 0, 1)
out /= np.abs(out).max() / .89
st = np.stack([out, out], 1).astype(np.float32)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-",
                "-af", "loudnorm=I=-14:TP=-1.0:LRA=11", "-ar", "48000", "-c:a", "pcm_s16le", out_f], input=st.tobytes(), check=True)
print("ok", round(DUR, 2))
