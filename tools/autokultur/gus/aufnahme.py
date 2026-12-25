"""python3 aufnahme.py <rolle> [modell] -- nimmt alle Zeilen einer Rolle in einem Aufruf auf (Gemini TTS) -> ton/roh/<rolle>.wav"""
import sys, os, json, base64, wave, urllib.request, urllib.error
r = sys.argv[1]; modell = sys.argv[2] if len(sys.argv) > 2 else 'gemini-3.8-flash-tts'; voice, stil = json.load(open('stimmen.json'))[r]; L = [t for w, t in json.load(open('zeilen.json')) if w == r]
b = {"contents": [{"parts": [{"text": "\n\n".join(L)}]}], "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
for key in ("GEMINI_KEY_BODY_ICHI", "GEMINI_KEY_ATUO_DMAX"):
    q = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{modell}:generateContent", data=json.dumps(b).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": os.environ[key]})
    try: d = json.load(urllib.request.urlopen(q, timeout=110)); break
    except urllib.error.HTTPError as x: print(x.code, x.read()[:160].decode(errors='ignore').replace(os.environ[key], '***'))
else: sys.exit(1)
k = d["candidates"][0]
if 'content' not in k: sys.exit('kein Ton ' + str(k.get("finishReason")))
w = wave.open(f'ton/roh/{r}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(base64.b64decode(k["content"]["parts"][0]["inlineData"]["data"])); w.close(); print(r, 'ok')
