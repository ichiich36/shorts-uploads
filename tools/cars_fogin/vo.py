"""Ein Gemini-Aufruf fuer das ganze Skript. python3 vo.py <ENV-Name des Keys> <Stimme> -> voice_raw.wav (nur reiner Text, sonst liest das Modell Regie mit).
Schneidet das laute Störgeräusch ab, das Gemini-TTS manchmal ans Ende hängt (Teil 27: 0,2 s Rauschen bei -4 dB nach einer Pause, Ali 23.12. „bei Sekunde 59 komisches lautes Rauschen“)."""
import sys, os, json, base64, urllib.request, urllib.error, numpy as np, wave


def strip_tail(pcm, sr=24000):
    x = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768; w = sr // 100; n = len(x) // w
    if n < 80: return pcm
    db = 20 * np.log10(np.sqrt((x[:n * w].reshape(n, w) ** 2).mean(1)) + 1e-9)
    # in the last 0.8 s: a gap (< -45 dB for >= 30 ms) followed by something louder than -16 dB up to the end = noise burst
    for i in range(n - 80, n - 2):
        if (db[i - 3:i] < -45).all() and db[i:].max() > -16 and n - i < 40:
            print(f'Störgeräusch am Ende abgeschnitten: {(n - i) * w / sr:.2f} s'); return pcm[:(i - 1) * w * 2]
    return pcm


if __name__ == '__main__':
    t = "\n".join(json.load(open('script.json'))['lines'])
    b = {"contents": [{"parts": [{"text": t}]}], "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": sys.argv[2]}}}}}
    r = urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent", data=json.dumps(b).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": os.environ[sys.argv[1]]})
    try: d = json.load(urllib.request.urlopen(r, timeout=300))
    except urllib.error.HTTPError as e: sys.exit(f"{e.code} {e.read()[:300]}")
    pcm = strip_tail(base64.b64decode(d["candidates"][0]["content"]["parts"][0]["inlineData"]["data"]))
    w = wave.open('voice_raw.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(pcm); print(len(pcm)/48000, 's')
