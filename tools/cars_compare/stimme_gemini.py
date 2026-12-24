"""Stimme aller Folgen (Ali, 23.12.2026: Stimme 8 der Hoerprobe) = Gemini "Schedar", ruhiger Mann, Modell gemini-3.1-flash-tts-preview.
python3 stimme_gemini.py <folge> <roh.wav> [bloecke=5]     danach stimme_klang.py <roh.wav>.*.wav (schwache Bloecke neu), wortzeiten.py, atempausen.py, wortzeiten.py, stimme_verlauf.py und neu rendern (nie strecken).
Kurze Bloecke (je 10 bis 25 s, Ali 24.12.2026: lieber mehr Teile und auf Uebergaenge achten), weil die Stimme in einem langen Aufruf ab etwa 50 s leiser und gepresster wird ("bekommt keine Luft", Golf 23.12.2026).
Jeder Block = 1 von 10 Aufrufen am Tag. Fertige Bloecke bleiben als <roh.wav>.0.wav usw. liegen; ein neuer Start holt nur, was fehlt."""
import sys, os, json, base64, wave, urllib.request, urllib.error, numpy as np
MODELL, NAME = 'gemini-3.1-flash-tts-preview', 'Schedar'
STIL = 'Read aloud. Both speakers are relaxed, friendly men who tell a story to a friend. They speak with a full, open, energetic chest voice in a comfortable middle pitch, take a relaxed breath between sentences, and never sound tired, pressed or creaky. End every sentence with a clear, strong last word.'   # neue Regie seit 24.12.2026 (Ali zum Civic: "stimme kriegt kein luft"), Form mit zwei Sprechern wie in der Hoerprobe
def aufnehmen(text, ziel):
    b = {"contents": [{"parts": [{"text": STIL+"\nSpeaker1: "+text.replace("\n", " ")}]}], "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"multiSpeakerVoiceConfig": {"speakerVoiceConfigs": [{"speaker": s, "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": v}}} for s, v in (("Speaker1", NAME), ("Speaker2", "Zubenelgenubi"))]}}}}
    r = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{MODELL}:generateContent", data=json.dumps(b).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": os.environ[os.environ.get('TTS_KEY', 'GEMINI_KEY_BODY_ICHI')]})
    try: d = json.load(urllib.request.urlopen(r, timeout=300))
    except urllib.error.HTTPError as x: sys.exit(f'{ziel} {x.code} {x.read()[:500]}')
    k = d["candidates"][0]
    if 'content' not in k: sys.exit(f'{ziel}: keine Aufnahme, {k.get("finishReason")} {k.get("finishMessage", "")}')      # kommt vor, einfach noch einmal
    w = wave.open(ziel, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(base64.b64decode(k["content"]["parts"][0]["inlineData"]["data"])); w.close()
def teile(zeilen, n):
    """Skriptzeilen in n Bloecke mit moeglichst gleich vielen Zeichen, nur an Zeilenenden getrennt"""
    c = np.cumsum([len(z) for z in zeilen]); k = [int(np.argmin(abs(c-c[-1]*i/n)))+1 for i in range(1, n)]; g = [0]+k+[len(zeilen)]
    return [zeilen[a:b] for a, b in zip(g, g[1:]) if b > a]
def lies(p): w = wave.open(p); return np.frombuffer(w.readframes(w.getnframes()), np.int16)/32768
def putzen(y, sr=24000):
    """Stille vorn und hinten sowie den Rauschstoss am Ende weg, Pegel der Sprache auf -20 dB"""
    n = 240; r = np.array([np.sqrt((y[k:k+n]**2).mean()) for k in range(0, len(y)-n, n)]); laut = np.sqrt(np.mean(y[abs(y) > .02]**2)); an = np.flatnonzero(r > .05*laut)
    y = y[max(0, an[0]*n-480):an[-1]*n+1200].copy(); y[-480:] *= np.linspace(1, 0, 480); y[:240] *= np.linspace(0, 1, 240); return y*.1/laut
def angleichen(Y, sr=24000):
    """Bloecke klingen wie eine Aufnahme: Klangfarbe je Block an den Durchschnitt (hoechstens 3 dB), danach langsamer Pegelausgleich, damit Satzenden nicht wegsacken (Ali, 24.12.2026)"""
    n = 2048; w = np.hanning(n); fr = np.fft.rfftfreq(n, 1/sr); ecken = np.geomspace(110, 9000, 15); mitte = np.sqrt(ecken[1:]*ecken[:-1]); L = []
    for y in Y:
        S = np.array([abs(np.fft.rfft(y[k:k+n]*w))**2 for k in range(0, len(y)-n, n//2)]); e = S.sum(1); S = S[e > e.max()*.003].mean(0); L.append([10*np.log10(S[(fr >= a) & (fr < b)].mean()+1e-12) for a, b in zip(ecken, ecken[1:])])
    L = np.array(L); L -= L.mean(1, keepdims=True); ziel = L.mean(0); aus = []
    for y, l in zip(Y, L):
        d = np.clip(ziel-l, -3, 3); g = 10**(np.interp(np.log(np.maximum(fr, 50)), np.log(mitte), d)/20); z = np.zeros(len(y)+2*n); q = np.pad(y, (n, n)); h = n//2; f = np.sin(np.pi*(np.arange(n)+.5)/n)
        for k in range(0, len(q)-n, h): z[k:k+n] += np.fft.irfft(np.fft.rfft(q[k:k+n]*f)*g, n)*f
        y = z[n:n+len(y)]; m = 240; r = np.array([(y[k:k+m]**2).mean() for k in range(0, len(y)-m+1, m)]); an = r > r.max()*.0015; K = np.hanning(251); lang = 10*np.log10(np.convolve(r*an, K, 'same')/np.maximum(np.convolve(an*1., K, 'same'), 1e-6)+1e-12); soll = 10*np.log10(r[an].mean())
        v = np.clip(.8*(soll-lang), -3, 4); v = np.convolve(np.pad(v, 40, 'edge'), np.hanning(81)/np.hanning(81).sum(), 'valid'); y = y*10**(np.interp(np.arange(len(y)), np.arange(len(v))*m+m/2, v)/20); aus.append(y*.1/np.sqrt(np.mean(y[abs(y) > .02]**2)))
    return aus
if __name__ == '__main__':
    e, ziel = sys.argv[1:3]; B = teile(json.load(open(e+'/script.json'))['lines'], int(sys.argv[3]) if len(sys.argv) > 3 else 5); Y = []
    for i, b in enumerate(B):
        p = f'{ziel}.{i}.wav'
        if not os.path.exists(p): aufnehmen("\n".join(b), p)
        Y.append(putzen(lies(p))); print(p, len(b), 'Zeilen, %.1f s' % (len(Y[-1])/24000))
    y = np.concatenate([q for z in angleichen(Y) for q in (z, np.zeros(int(.62*24000)))][:-1]); w = wave.open(ziel, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes((np.clip(y, -1, 1)*32767).astype(np.int16).tobytes()); w.close()
