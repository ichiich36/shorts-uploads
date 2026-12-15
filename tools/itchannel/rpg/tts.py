import os, sys, json, base64, subprocess, urllib.request
MODEL, VOICE = sys.argv[3], sys.argv[4]
body = {"contents": [{"parts": [{"text": open(sys.argv[1]).read()}]}], "generationConfig": {"responseModalities": ["AUDIO"],
        "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": VOICE}}}}}
req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent",
      data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": os.environ.get("GEMINI_KEY") or os.environ.get("GEMINI_KEY_BODY_ICHI") or os.environ["GEMINI_KEY_ATUO_DMAX"]})
try: d = json.load(urllib.request.urlopen(req, timeout=240))
except urllib.error.HTTPError as e: print("ERR", e.code, e.read()[:300].decode(errors="ignore")); sys.exit(1)
part = d["candidates"][0]["content"]["parts"][0]["inlineData"]; raw = base64.b64decode(part["data"]); print(part["mimeType"])
if "wav" in part["mimeType"]: open("/tmp/vo_raw.wav","wb").write(raw); args=["-i","/tmp/vo_raw.wav"]
else: args=["-f","s16le","-ar","24000","-ac","1","-i","-"]
subprocess.run(["ffmpeg","-y","-loglevel","error",*args,"-ar","48000",sys.argv[2]], input=None if "wav" in part["mimeType"] else raw, check=True)
