"""Stimme aller Folgen (Ali, 23.12.2026: Stimme 8 der Hoerprobe) = Gemini "Schedar", ruhiger Mann, Modell gemini-3.1-flash-tts-preview.
python3 stimme_gemini.py <folge> <roh.wav> [bloecke=3]     danach stimme_verlauf.py, wortzeiten.py <folge> <roh.wav> und neu rendern (nie strecken).
Kurze Bloecke (je hoechstens etwa 35 s), weil die Stimme in einem langen Aufruf ab etwa 50 s leiser und gepresster wird ("bekommt keine Luft", Golf 23.12.2026).
Jeder Block = 1 von 10 Aufrufen am Tag. Fertige Bloecke bleiben als <roh.wav>.0.wav usw. liegen; ein neuer Start holt nur, was fehlt."""
import sys, os, json, base64, wave, urllib.request, urllib.error, numpy as np
MODELL, NAME = 'gemini-3.1-flash-tts-preview', 'Schedar'
STIL = 'Read aloud. Both speakers are calm, relaxed men with a natural, friendly tone, not whispering. End every sentence with a clear, strong last word.'   # genau wie in der Hoerprobe (Zwei-Sprecher-Form)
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
if __name__ == '__main__':
    e, ziel = sys.argv[1:3]; B = teile(json.load(open(e+'/script.json'))['lines'], int(sys.argv[3]) if len(sys.argv) > 3 else 3); Y = []
    for i, b in enumerate(B):
        p = f'{ziel}.{i}.wav'
        if not os.path.exists(p): aufnehmen("\n".join(b), p)
        Y += [putzen(lies(p)), np.zeros(int(.62*24000))]; print(p, len(b), 'Zeilen, %.1f s' % (len(Y[-2])/24000))
    y = np.concatenate(Y[:-1]); w = wave.open(ziel, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes((np.clip(y, -1, 1)*32767).astype(np.int16).tobytes()); w.close()
