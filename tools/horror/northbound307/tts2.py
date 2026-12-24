"""python3 tts2.py <out.wav> <style> <Name1>=<voice1> [<Name2>=<voice2>] -- lines from stdin as 'Name: text'"""
import sys, os, json, base64, wave, urllib.request, urllib.error
out, style = sys.argv[1], sys.argv[2]; sp = [a.split('=') for a in sys.argv[3:]]
lines = [l.split(':', 1) for l in sys.stdin.read().strip().split('\n')]
text = style + "\n" + "\n".join(n + ':' + t for n, t in lines)
cfg = ({"multiSpeakerVoiceConfig": {"speakerVoiceConfigs": [{"speaker": n, "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": v}}} for n, v in sp]}}
       if len(sp) > 1 else {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": sp[0][1]}}})
parts = [{"text": t.strip(), "speechMetadata": {"speaker": n.strip()}} for n, t in lines] if len(sp) > 1 else [{"text": text}]
b = {"contents": [{"parts": parts}], **({"systemInstruction": {"parts": [{"text": style}]}} if len(sp) > 1 else {}), "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": cfg}}
for key in ("GEMINI_KEY_BODY_ICHI", "GEMINI_KEY_ATUO_DMAX", "GEMINI_KEY"):
    if not os.environ.get(key): continue
    r = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{os.environ.get('M','gemini-3.8-flash-tts')}:generateContent", data=json.dumps(b).encode(),
                               headers={"Content-Type": "application/json", "x-goog-api-key": os.environ[key]})
    try: d = json.load(urllib.request.urlopen(r, timeout=300)); break
    except urllib.error.HTTPError as x: print(key[:12], x.code, x.read()[:200].decode(errors='ignore').replace(os.environ[key], '***'))
else: sys.exit(1)
k = d["candidates"][0]
if 'content' not in k: sys.exit('no audio ' + str(k.get("finishReason")))
w = wave.open(out, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(base64.b64decode(k["content"]["parts"][0]["inlineData"]["data"])); w.close(); print(out, 'ok')
