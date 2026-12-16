# Satzgrenzen aus Sprechpausen (statt Gemini-Zeitstempeln, die bei Folge 09 bis zu 3 s daneben lagen). Aufruf: python3 align_pauses.py <ordner>  -> <ordner>/timing.json
import json, re, subprocess, sys, numpy as np
d = sys.argv[1]; lines = json.load(open(f"{d}/script.json"))["lines"]
SR = 16000; x = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f"{d}/voice.wav","-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout, np.float32)
hop = 160; n = len(x)//hop
db = np.array([20*np.log10(np.sqrt(np.mean(x[i*hop:(i+1)*hop]**2))+1e-9) for i in range(n)]); db = np.convolve(db, np.ones(5)/5, 'same')
thr = np.percentile(db,10)+0.3*(np.percentile(db,95)-np.percentile(db,10)); sp = db > thr
gaps = []; i = 0
while i < n:
    if not sp[i]:
        j = i
        while j < n and not sp[j]: j += 1
        if i > 0 and j < n and (j-i) >= 15: gaps.append((i/100, j/100))
        i = j
    else: i += 1
first = np.argmax(sp)/100; last = (n - np.argmax(sp[::-1]))/100
def syl(w):
    w = re.sub(r'[^a-z0-9]', '', w.lower())
    if w.isdigit(): return len(w)+1
    c = len(re.findall(r'[aeiouy]+', w)); c -= 1 if w.endswith('e') and c > 1 else 0
    return max(1, c)
L = [sum(syl(w)+0.6 for w in l.split()) for l in lines]; cum = np.cumsum(L)/sum(L)
speech = last - first
exp = [first + cum[k]*speech for k in range(len(lines)-1)]
G = len(gaps); K = len(lines)-1
INF = 1e18; best = np.full((K+1, G+1), INF); arg = {}
best[0][:] = 0
# best[k][g] = cost choosing k boundaries among first g gaps
for k in range(1, K+1):
    for g in range(1, G+1):
        a, b = gaps[g-1]; mid = (a+b)/2
        c = best[k-1][g-1] + (mid-exp[k-1])**2 - 6*(b-a)
        if c < best[k][g-1]: best[k][g] = c; arg[(k,g)] = True
        else: best[k][g] = best[k][g-1]; arg[(k,g)] = False
sel = []; k, g = K, G
while k > 0:
    if arg[(k,g)]: sel.append(gaps[g-1]); k -= 1
    g -= 1
sel = sel[::-1]
starts = [first] + [b for a, b in sel]; ends = [a for a, b in sel] + [last]
words, sents = [], []
for k, l in enumerate(lines):
    ws = l.split(); wt = np.array([syl(w)+0.6 for w in ws]); c = np.concatenate([[0], np.cumsum(wt)])/wt.sum()*(ends[k]-starts[k])+starts[k]
    words += [{"s": k, "w": w, "a": round(float(c[i]),2), "b": round(float(c[i+1]),2)} for i, w in enumerate(ws)]
    sents.append({"a": starts[k], "b": ends[k], "text": l})
json.dump({"words": words, "sents": sents}, open(f"{d}/timing.json", "w"))
for s in sents: print(f'{s["a"]:6.2f} {s["b"]:6.2f} {s["text"][:50]}')
