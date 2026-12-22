"""Ein Gemini-Aufruf fuer das ganze Skript. python3 vo.py <ENV-Name des Keys> <Stimme> -> voice_raw.wav (nur reiner Text, sonst liest das Modell Regie mit)."""
import sys, os, json, base64, urllib.request, urllib.error, numpy as np, wave
t = "\n".join(json.load(open('script.json'))['lines'])
b = {"contents": [{"parts": [{"text": t}]}], "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": sys.argv[2]}}}}}
r = urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent", data=json.dumps(b).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": os.environ[sys.argv[1]]})
try: d = json.load(urllib.request.urlopen(r, timeout=300))
except urllib.error.HTTPError as e: sys.exit(f"{e.code} {e.read()[:300]}")
pcm = base64.b64decode(d["candidates"][0]["content"]["parts"][0]["inlineData"]["data"])
w = wave.open('voice_raw.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(pcm); print(len(pcm)/48000, 's')
