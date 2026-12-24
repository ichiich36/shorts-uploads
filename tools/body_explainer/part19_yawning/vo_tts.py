import sys, os, json, base64, urllib.request, urllib.error, wave, io
sys.path.insert(0, '/home/user/shorts-uploads/tools/cars_fogin'); from vo import strip_tail
lines = json.load(open('lines.json')); part = int(sys.argv[1]); model = sys.argv[2] if len(sys.argv) > 2 else 'gemini-3.8-flash-tts'
t = "\n\n".join(lines[(part-1)*5:part*5])
b = {"contents": [{"parts": [{"text": t}]}], "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": "Zephyr"}}}}}
r = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent", data=json.dumps(b).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": os.environ["GEMINI_KEY_BODY_ICHI"]})
try: d = json.load(urllib.request.urlopen(r, timeout=300))
except urllib.error.HTTPError as e: sys.exit(f"{e.code} {e.read()[:300]}")
raw = base64.b64decode(d["candidates"][0]["content"]["parts"][0]["inlineData"]["data"])
sr = 24000
if raw[:4] == b'RIFF':
    wv = wave.open(io.BytesIO(raw)); sr = wv.getframerate(); raw = wv.readframes(wv.getnframes()); print('WAV header, sr', sr)
pcm = strip_tail(raw, sr)
w = wave.open(f'raw{part}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(pcm); print(len(pcm)/2/sr, 's')
