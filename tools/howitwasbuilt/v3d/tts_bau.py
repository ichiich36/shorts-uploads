"""Bau-Stimme: Gemini Sadachbia, NUR reiner Text (keine Regie, sonst liest das Modell sie mit), Key Bau_Gemini_API_Key.
Aufruf: python3 tts_bau.py epNN/script.json epNN/voice.wav  -> danach trim_tts_tail.py epNN/voice.wav /tmp/v.wav && mv /tmp/v.wav epNN/voice.wav ; python3 align_pauses.py epNN
"""
import os, sys, json, base64, subprocess, urllib.request
src, out = sys.argv[1:3]
text = "\n".join(json.load(open(src))['lines'])
body = {"contents": [{"parts": [{"text": text}]}], "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": "Sadachbia"}}}}}
req = urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent", data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": os.environ["Bau_Gemini_API_Key"]})
d = json.load(urllib.request.urlopen(req, timeout=300)); part = d["candidates"][0]["content"]["parts"][0]["inlineData"]; raw = base64.b64decode(part["data"]); print(part["mimeType"])
if "wav" in part["mimeType"]: open("/tmp/tts_raw.wav", "wb").write(raw); args, inp = ["-i", "/tmp/tts_raw.wav"], None
else: args, inp = ["-f", "s16le", "-ar", "24000", "-ac", "1", "-i", "-"], raw
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *args, "-ar", "24000", "-ac", "1", out], input=inp, check=True)
