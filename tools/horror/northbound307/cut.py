import json, subprocess, numpy as np
L = json.load(open('lines.json'))
src = [("you",14.80,17.23),("con",16.38,17.11),("you",17.90,21.75),("con",19.05,19.89),("you",22.45,27.79),("con",21.84,22.91),
       ("you",28.90,33.63),("pa",14.35,20.47),("you",34.39,37.15),("you",37.82,40.88),("girl",16.57,19.73),("you",41.48,43.80),
       ("girl",22.55,24.76),("con",24.89,28.19),("girl",27.36,29.81),("pa",22.23,23.24),("c",7.69,13.51)]
# pause BEFORE each line (s): action beats get room
pre = [0.3, 1.6, .3, .35, .5, .4, 1.0, .9, .4, 1.6, 1.9, .35, .35, .45, .35, .4, 1.0]
SR = 48000; tl = []; t = 0; mix = []
for i, ((f, a, b), p) in enumerate(zip(src, pre)):
    af = ("silenceremove=stop_periods=-1:stop_duration=0.3:stop_threshold=-40dB:stop_silence=0.22," if f not in ("c",) else "") + "loudnorm=I=-18:TP=-2:LRA=7"
    if f == "pa": af = "highpass=f=350,lowpass=f=3400,aecho=0.8:0.6:60:0.25," + af
    o = f"v{i:02d}.wav"
    subprocess.run(["ffmpeg","-y","-loglevel","error","-ss",str(max(0,a-.08)),"-to",str(b+.18),"-i",f+".wav","-af",af+",afade=t=in:d=0.03,areverse,afade=t=in:d=0.08,areverse","-ar",str(SR),"-ac","1",o],check=True)
    d = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",o],capture_output=True,text=True).stdout)
    t += p; tl.append({"i": i, "who": L[i][0], "text": L[i][1], "t0": round(t, 3), "t1": round(t + d, 3), "file": o}); t += d
json.dump(tl, open('timeline.json','w'), indent=1)
for e in tl: print(f'{e["t0"]:6.2f} {e["t1"]:6.2f} {e["who"]:9s} {e["text"]}')
print("end", round(t,2))

# drop short leftover noise bits after the last pause (Gemini tail burst remains), then fade out
import wave
for e in tl:
    w = wave.open(e["file"]); sr = w.getframerate(); y = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32); w.close()
    n = sr // 100; k = len(y) // n; db = 20 * np.log10(np.sqrt((y[:k * n].reshape(k, n) / 32768) ** 2).mean(1) ** .5 + 1e-9) if False else 20 * np.log10(np.sqrt(((y[:k * n].reshape(k, n) / 32768) ** 2).mean(1)) + 1e-9)
    loud = db > -40; cut = None
    last_of_take = e["i"] in (11, 13, 14, 15, 16)   # only these clips end where Gemini's take ends (noise burst)
    for i in range(k - 1, 4, -1):                  # last run of loud frames
        if loud[i]:
            j = i
            while j > 0 and loud[j]: j -= 1
            if i - j <= 12 and (~loud[max(0, j - 1):j + 1]).all() and db[j + 1:i + 1].max() > -24 and j > k * 0.5 and last_of_take: cut = j + 1   # <=140 ms blob after a >=50 ms gap
            break
    if cut:
        y = y[:cut * n]; print("tail blob removed", e["file"], round((k - cut) / 100, 2), "s")
    f = min(len(y), int(.06 * sr)); y[-f:] *= np.linspace(1, 0, f)
    o = wave.open(e["file"], "wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes(y.astype(np.int16).tobytes()); o.close()
