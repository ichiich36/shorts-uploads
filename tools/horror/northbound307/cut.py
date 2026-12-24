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
