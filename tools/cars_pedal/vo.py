"""Stimme: Gemini Puck in 2 Blöcken (je höchstens 35 s), nur reiner Text, sonst liest das Modell die Regie mit.
python3 vo.py <ENV-Name des Keys> [Modell] -> voice.wav + voice.mp3. Fertige Blöcke (voice_raw.N.wav) bleiben liegen; einen schwachen löschen und neu starten."""
import sys, os, json, base64, urllib.request, urllib.error, wave, subprocess, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'cars_compare'))
from stimme_gemini import putzen, angleichen, lies


def strip_tail(pcm, sr=24000):
    x = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768; w = sr // 100; n = len(x) // w
    if n < 80: return pcm
    db = 20 * np.log10(np.sqrt((x[:n * w].reshape(n, w) ** 2).mean(1)) + 1e-9)
    # in the last 0.8 s: a gap (< -45 dB for >= 30 ms) followed by something louder than -16 dB up to the end = noise burst
    for i in range(n - 80, n - 2):
        if (db[i - 3:i] < -45).all() and db[i:].max() > -16 and n - i < 40:
            print(f'Störgeräusch am Ende abgeschnitten: {(n - i) * w / sr:.2f} s'); return pcm[:(i - 1) * w * 2]
    # short burst without a real gap before it (part 29): in the last 0.15 s the level jumps by more than 30 dB to above -14 dB
    for i in range(n - 15, n - 1):
        if db[i] > -14 and db[i] - db[i - 1] > 30: print(f'Kurzer Rauschstoß am Ende abgeschnitten: {(n - i) * w / sr:.2f} s'); return pcm[:(i - 1) * w * 2]
    return pcm


def save(p, pcm): w = wave.open(p, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(pcm); w.close()


if __name__ == '__main__':
    J = json.load(open('script.json')); L, c = J['lines'], J['cut']; model = sys.argv[2] if len(sys.argv) > 2 else 'gemini-3.8-flash-tts'; Y = []
    for i, part in enumerate([L[:c], L[c:]]):
        p = f'voice_raw.{i}.wav'
        if not os.path.exists(p):
            b = {"contents": [{"parts": [{"text": "\n\n".join(part)}]}], "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": "Puck"}}}}}
            r = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent", data=json.dumps(b).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": os.environ[sys.argv[1]]})
            try: d = json.load(urllib.request.urlopen(r, timeout=300))
            except urllib.error.HTTPError as e: sys.exit(f"{e.code} {e.read()[:300]}")
            save(p, strip_tail(base64.b64decode(d["candidates"][0]["content"]["parts"][0]["inlineData"]["data"])))
        r = wave.open(p); q = strip_tail(r.readframes(r.getnframes())); r.close(); save(p, q); y = lies(p); print(p, f'{len(y) / 24000:.1f} s'); Y.append(putzen(y))
    y = np.concatenate([Y2 for z in angleichen(Y) for Y2 in (z, np.zeros(int(.6 * 24000)))][:-1])
    save('voice.wav', (np.clip(np.concatenate([np.zeros(2400), y]), -1, 1) * 32767).astype(np.int16).tobytes()); print(f'{len(y) / 24000:.1f} s')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'voice.wav', '-c:a', 'libmp3lame', '-q:a', '2', 'voice.mp3'], check=True)
