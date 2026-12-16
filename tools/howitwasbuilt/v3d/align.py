"""Satz- und Wortzeiten fuer <ordner>/voice.wav -> <ordner>/timing.json  {words:[{s,w,a,b}], sents:[{a,b,text}]}
1) Gemini (Text-Modell) transkribiert mit Zeitstempel je Satz (prueft nebenbei, dass keine Regieanweisung mitgelesen wurde).
2) Satzanfaenge werden auf echte Sprech-Einsaetze (Pausen) geschnappt, Woerter nach Silben verteilt.
Aufruf: python3 align.py <ordner> <ENV_KEY_NAME>
"""
import os, sys, json, re, base64, subprocess, urllib.request, numpy as np
d, keyname = sys.argv[1], sys.argv[2]
lines = json.load(open(f"{d}/script.json"))["lines"]
wav = f"{d}/voice.wav"
a64 = base64.b64encode(open(wav, "rb").read()).decode()
body = {"contents": [{"parts": [{"inlineData": {"mimeType": "audio/wav", "data": a64}}, {"text": "Transcribe this audio verbatim. Put a timestamp [mm:ss.s] at the start of every sentence."}]}]}
txt = None
for m in ["gemini-3-flash-preview", "gemini-3.5-flash-lite"]:
    req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent", data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": os.environ[keyname]})
    try: txt = json.load(urllib.request.urlopen(req, timeout=300))["candidates"][0]["content"]["parts"][0]["text"]; break
    except urllib.error.HTTPError as e: print("ERR", m, e.code)
print(txt)
norm = lambda s: re.sub(r'[^a-z0-9 ]', '', s.lower().replace('-', ' '))
stamps = [(int(mm) * 60 + float(ss), norm(t)) for mm, ss, t in re.findall(r'\[(\d+):(\d+(?:\.\d+)?)\]\s*([^\[]*)', txt)]
approx, j = [], 0
for l in lines:
    head = " ".join(norm(l).split()[:2])
    k = next((i for i in range(j, len(stamps)) if stamps[i][1].startswith(head)), None)
    if k is None: approx.append(None); continue
    approx.append(stamps[k][0]); j = k + 1
for i, v in enumerate(approx):  # fill gaps
    if v is None: approx[i] = approx[i - 1] + 3 if i else 0.0
SR = 16000
x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", wav, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
hop = 160; n = len(x) // hop
db = np.array([20 * np.log10(np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2)) + 1e-9) for i in range(n)])
db = np.convolve(db, np.ones(5) / 5, 'same'); thr = np.percentile(db, 10) + 0.3 * (np.percentile(db, 95) - np.percentile(db, 10)); sp = db > thr
def onset(t):
    i0 = int(t * 100); best = None
    for i in range(max(12, i0 - 60), min(n - 1, i0 + 60)):
        if sp[i] and not sp[i - 1] and not sp[i - 12:i].any() and (best is None or abs(i - i0) < abs(best - i0)): best = i
    return (best if best is not None else i0) / 100
starts = [onset(t) for t in approx]; ends = []
for k in range(len(lines)):
    j = int((starts[k + 1] if k + 1 < len(lines) else n / 100) * 100) - 1
    while j > 0 and not sp[j]: j -= 1
    ends.append((j + 1) / 100)
def syl(w):
    w = re.sub(r'[^a-z0-9]', '', w.lower())
    if w.isdigit(): return len(w) + 1
    c = len(re.findall(r'[aeiouy]+', w)); c -= 1 if w.endswith('e') and c > 1 else 0
    return max(1, c)
words, sents = [], []
for k, l in enumerate(lines):
    ws = l.split(); wt = np.array([syl(w) + 0.6 for w in ws]); c = np.concatenate([[0], np.cumsum(wt)]) / wt.sum() * (ends[k] - starts[k]) + starts[k]
    words += [{"s": k, "w": w, "a": round(c[i], 2), "b": round(c[i + 1], 2)} for i, w in enumerate(ws)]
    sents.append({"a": starts[k], "b": ends[k], "text": l})
json.dump({"words": words, "sents": sents}, open(f"{d}/timing.json", "w"))
for s in sents: print(f'{s["a"]:6.2f} {s["b"]:6.2f} {s["text"][:50]}')
