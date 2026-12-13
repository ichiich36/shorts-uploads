# Stimme fuer How It Was Built: python3 vo_gemini.py script.json [ausgabe_ordner] -> ordner/vo.wav + ordner/timing.json
# Gleiche Ausgabe wie vo.py (sents [a,b,text], words {s,w,a,b}).
# Gemini TTS, Modell gemini-3.8-flash-tts, Stimme Sadachbia (von Ali gewaehlt, 08.12.).
# Key: NUR env BAU_GEMINI_API_KEY (bzw. Bau_Gemini_API_Key). NIE DEFAULT_GEMINI_API_KEY (gehoert Lit From Within). Key nie ausgeben.
# Ein Request pro Video (ganzes Skript), Satz-/Wortzeiten werden aus den Sprechpausen geschaetzt.
# Nur der reine Text wird geschickt: Regie-Anweisungen liest das Modell sonst mit vor.
import os, sys, json, re, base64, urllib.request, urllib.error, time
import numpy as np, soundfile as sf
MODEL, VOICE, SR = "gemini-3.8-flash-tts", "Sadachbia", 24000
KEY = os.environ.get("BAU_GEMINI_API_KEY") or os.environ.get("Bau_Gemini_API_Key")
if not KEY: sys.exit("BAU_GEMINI_API_KEY fehlt - abbrechen, NICHT auf einen anderen Key ausweichen.")
lines = json.load(open(sys.argv[1]))['lines']
OUT = sys.argv[2] if len(sys.argv) > 2 else '.'; os.makedirs(OUT, exist_ok=True)

def tts(text):
    body = {"contents": [{"parts": [{"text": text}]}], "generationConfig": {"responseModalities": ["AUDIO"],
            "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": VOICE}}}}}
    req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent",
          data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": KEY})
    for i in range(3):
        try:
            d = json.load(urllib.request.urlopen(req, timeout=300)); break
        except urllib.error.HTTPError as e:
            msg = e.read()[:2000].decode(errors="ignore")
            if 'per day' in msg.lower() or 'PerDay' in msg: sys.exit('Tageslimit (10 Anfragen) erreicht, Reset ca. 9:00 Berlin. ' + msg[:120])
            if e.code in (429, 500, 503) and i < 2: print("retry", e.code); time.sleep(70); continue
            sys.exit(f"ERR {e.code} {msg}")
    pcm = base64.b64decode(d["candidates"][0]["content"]["parts"][0]["inlineData"]["data"])
    return np.frombuffer(pcm, np.int16).astype(np.float32) / 32768

def cut_noise_tail(a, sr):
    """Gemini-TTS haengt oft ein lautes Rauschen (weisses Rauschen, 0,2-2 s) ans Ende (Ali 10.12.2026: "kich"-Geraeusch).
    Von hinten 10-ms-Frames entfernen, solange sie rauschartig (spektral flach) und laut sind, dann leise Reste weg und kurz ausblenden."""
    fr = int(0.01 * sr); n = len(a) // fr
    if n < 20: return a
    rms = np.array([np.sqrt(np.mean(a[i*fr:(i+1)*fr]**2)) + 1e-9 for i in range(n)])
    def flat(i):
        sp = np.abs(np.fft.rfft(a[i*fr:(i+1)*fr] * np.hanning(fr))) + 1e-9
        return np.exp(np.mean(np.log(sp))) / np.mean(sp)
    speech = rms[rms > 0.01]; med = np.median(speech) if len(speech) else 0.05
    k = n
    while k > 0 and ((flat(k-1) > 0.55 and rms[k-1] > 0.5 * med) or rms[k-1] < 0.01): k -= 1
    # Ep13 (13.12.): leiseres Rauschen nach einer kurzen Stille (unter 0,5 x Median) blieb stehen.
    # Liegt in der letzten Sekunde eine Stille >= 60 ms und ist danach fast alles spektral flach, ab der Stille schneiden.
    q = k; quiet = 0
    while q > max(0, k - 100):
        q -= 1
        if rms[q] < 0.002: quiet += 1
        else:
            if quiet >= 6:
                tail = [flat(i) for i in range(q + quiet + 1, k)]
                if tail and np.mean(np.array(tail) > 0.4) > 0.7: k = q + 1 + 2
                break
            quiet = 0
    a = a[:k*fr + 0].copy(); f = min(len(a), int(0.06 * sr))
    if f: a[-f:] *= np.linspace(1, 0, f)
    return a

def syl(w):
    w = re.sub(r'[^a-z0-9]', '', w.lower())
    if w.isdigit(): return max(2, len(w) + 1)
    n = len(re.findall(r'[aeiouy]+', w))
    if w.endswith('e') and n > 1: n -= 1
    return max(1, n)

a = tts("\n".join(lines))
a = cut_noise_tail(a, SR)
env = np.abs(a) > 0.01; idx = np.where(env)[0]; a = a[max(0, idx[0]-240):idx[-1]+480]
fr = int(0.01*SR); e = np.array([np.sqrt(np.mean(a[i:i+fr]**2)) for i in range(0, len(a)-fr, fr)])
quiet = e < max(0.004, 0.06*np.percentile(e, 90))
# Pausen (>= 0.15 s) als Kandidaten fuer Satz-/Satzteilgrenzen: (Mitte, Laenge) in Sekunden
gaps = []; i = 0
while i < len(quiet):
    if quiet[i]:
        j = i
        while j < len(quiet) and quiet[j]: j += 1
        if j - i >= 15 and i > 0 and j < len(quiet): gaps.append(((i+j)/2*0.01, (j-i)*0.01, i*0.01, j*0.01))
        i = j
    else: i += 1
D = len(a)/SR
words_all = [(si, w) for si, l in enumerate(lines) for w in l.split()]
wt = np.array([syl(w)+0.6 for _, w in words_all]); cum = np.concatenate([[0], np.cumsum(wt)])/wt.sum()*D
# Satzgrenzen: geschaetzte Zeit auf die naechste lange Pause schnappen (in Reihenfolge)
starts = [k for k in range(len(words_all)) if k == 0 or words_all[k][0] != words_all[k-1][0]]
bnd = [0.0]; used = set()
for k in starts[1:]:
    est = cum[k]; best = None
    for gi, (m, L, g0, g1) in enumerate(gaps):
        if gi in used or m <= bnd[-1]: continue
        cost = abs(m-est) - 1.5*L
        if best is None or cost < best[0]: best = (cost, gi)
    if best and abs(gaps[best[1]][0]-est) < 4: used.add(best[1]); bnd.append(gaps[best[1]][0])
    else: bnd.append(est)
bnd.append(D)
LEAD = 0.3; words = []; sents = []
for si, l in enumerate(lines):
    t0, t1 = bnd[si], bnd[si+1]
    gin = [g for g in gaps if t0 < g[0] < t1]
    s_on = t0 if si == 0 else next((g[3] for g in gaps if abs(g[0]-t0) < 1e-6), t0)   # Sprechbeginn nach der Pause
    s_off = t1 if si == len(lines)-1 else next((g[2] for g in gaps if abs(g[0]-t1) < 1e-6), t1)
    ws = l.split(); w = np.array([syl(x)+0.6 for x in ws]); c = np.concatenate([[0], np.cumsum(w)])/w.sum()*(s_off-s_on)+s_on
    b = c.copy()
    for j in range(1, len(ws)):
        c0 = int(c[j]/0.01); lo, hi = max(1, c0-12), min(len(e)-1, c0+12)
        if hi > lo: b[j] = (lo+int(np.argmin(e[lo:hi])))*0.01
    b = np.maximum.accumulate(b)
    for j, x in enumerate(ws): words.append(dict(s=si, w=x, a=round(LEAD+b[j], 3), b=round(LEAD+b[j+1], 3)))
    sents.append((round(LEAD+s_on, 3), round(LEAD+s_off, 3), l))
out = np.concatenate([np.zeros(int(LEAD*SR), np.float32), a])
sf.write(os.path.join(OUT, "vo.wav"), out, SR); json.dump(dict(words=words, sents=sents), open(os.path.join(OUT, "timing.json"), "w"))
exp = len(words_all)/2.7
print(round(len(out)/SR, 2), "s", len(words), "Woerter", "(erwartet ~%.0f s)" % exp)
if len(out)/SR > exp*1.35: print("WARNUNG: Audio viel laenger als erwartet - anhoeren, ob etwas Fremdes mitgelesen wurde.")
[print(round(s0, 2), round(s1, 2), l[:40]) for s0, s1, l in sents]
