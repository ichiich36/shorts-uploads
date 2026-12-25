"""Voice for this part: Gemini, voice Zephyr (channel standard), recorded in two blocks (one long call gets quieter after ~50 s).
   python3 vo.py <ENV name of the key> -> voice_raw.0.wav, voice_raw.1.wav (kept, a rerun only fetches what is missing) -> voice.mp3
   Send plain text only: with a style instruction in front, the model read the instruction aloud (cut off here through START)."""
import base64, json, os, subprocess, sys, urllib.error, urllib.request, wave
import numpy as np
import script as S
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'cars_fogin')); from vo import strip_tail   # noise burst after the last word

BLOCKS, START, END = ['ABCD', 'EFGHIK'], [0, 0], [0, 0]      # seconds to drop at the front and (after cleaning) at the end of each recording
SR, GAP, PAUSE, TEMPO = 24000, 0.40, 0.38, 1.0


def record(text, path):
    b = {"contents": [{"parts": [{"text": text}]}], "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": "Zephyr"}}}}}
    r = urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent", data=json.dumps(b).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": os.environ[sys.argv[1]]})
    try: d = json.load(urllib.request.urlopen(r, timeout=300))
    except urllib.error.HTTPError as e: sys.exit(f"{e.code} {e.read()[:300]}")
    w = wave.open(path, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(base64.b64decode(d["candidates"][0]["content"]["parts"][0]["inlineData"]["data"])); w.close()


def clean(y):
    """drop the noise burst after the last word, trim silence, shorten long pauses, speech level to -20 dB"""
    n = SR // 100; db = lambda y: 20 * np.log10(np.array([np.sqrt((y[k:k + n] ** 2).mean()) for k in range(0, len(y) - n, n)]) + 1e-9)
    d = db(y); quiet = d < -42; i = len(d) - 1
    while i > len(d) - 60 and not quiet[i]: i -= 1                     # last quiet spot; what follows is under 0.6 s and is the burst
    if i > len(d) - 45 and i < len(d) - 3: y = y[:i * n]; d = db(y)
    loud = np.flatnonzero(d > -40); y = y[max(0, loud[0] - 3) * n:(loud[-1] + 8) * n]; d = db(y); out, run, keep = [], 0, int(PAUSE * 100)
    for k in range(len(d)):
        run = run + 1 if d[k] < -42 else 0
        if run <= keep: out.append(y[k * n:(k + 1) * n])
    y = np.concatenate(out); return y * 0.1 / np.sqrt(np.mean(y[abs(y) > 0.02] ** 2))


if __name__ == '__main__':
    out = []
    for i, names in enumerate(BLOCKS):
        p = f'voice_raw.{i}.wav'
        if not os.path.exists(p): record(' '.join(t for s, t in S.SEGMENTS if s in names), p)
        w = wave.open(p); y = np.frombuffer(strip_tail(w.readframes(w.getnframes()), SR), np.int16) / 32768
        y = clean(y[int(START[i] * SR):]); y = y[:len(y) - int(END[i] * SR)]; y[-480:] *= np.linspace(1, 0, 480)
        out += [y, np.zeros(int(GAP * SR))]; print(p, round(len(out[-2]) / SR, 1), 's')
    y = np.concatenate(out[:-1]); w = wave.open('voice_cut.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'voice_cut.wav', '-af', f'atempo={TEMPO}', '-b:a', '192k', 'voice.mp3'], check=True)
