"""Gemini-TTS fuer ein script.json (ein Request, ganzer Text).
Aufruf: python3 tts_gemini.py <ordner>/script.json <ordner>/voice.wav <ENV_KEY_NAME> <Stimme> "<Kurzprofil>"
Beispiel fly: python3 tts_gemini.py part06/script.json part06/voice.wav Fly_Gemini_API_Key Puck "energetic but clear male narrator for a short aviation explainer"
Danach: python3 trim_tts_tail.py <ordner>/voice.wav ; python3 align.py <ordner> <ENV_KEY_NAME>
"""
import os, sys, json, base64, subprocess, urllib.request
src, out, keyname, voice = sys.argv[1:5]; prof = sys.argv[5] if len(sys.argv) > 5 else "clear documentary narrator"
lines = json.load(open(src))['lines']
prompt = (f"# AUDIO PROFILE: {voice}, {prof}.\n### DIRECTOR'S NOTES\nStyle: confident, curious, friendly documentary narration.\n"
          "Pace: brisk and natural, short pauses between sentences.\n#### TRANSCRIPT\n" + "\n".join(lines))
for model in ["gemini-3.8-flash-tts", "gemini-3.1-flash-tts-preview"]:
    body = {"contents": [{"parts": [{"text": prompt}]}], "generationConfig": {"responseModalities": ["AUDIO"],
            "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
    req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
          data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": os.environ[keyname]})
    try: d = json.load(urllib.request.urlopen(req, timeout=300))
    except urllib.error.HTTPError as e: print("ERR", model, e.code, e.read()[:300].decode(errors="ignore")); continue
    part = d["candidates"][0]["content"]["parts"][0]["inlineData"]; raw = base64.b64decode(part["data"]); print(model, part["mimeType"])
    if "wav" in part["mimeType"]: open("/tmp/vo_raw.wav", "wb").write(raw); args = ["-i", "/tmp/vo_raw.wav"]; inp = None
    else: args = ["-f", "s16le", "-ar", "24000", "-ac", "1", "-i", "-"]; inp = raw
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *args, "-ar", "24000", "-ac", "1", out], input=inp, check=True); break
