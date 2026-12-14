# Stimme fuer Lit From Within: python3 tts.py prompt.txt out.mp3
# prompt.txt = AUDIO PROFILE + DIRECTOR'S NOTES + TRANSCRIPT (Vorlage: prompt_vorlage.txt)
# Modell gemini-3.8-flash-tts, Stimme Aoede. Key: env DEFAULT_GEMINI_API_KEY (nie ausgeben).
# Free Tier: ca. 10 Anfragen/Tag/Modell, Reset ca. 9:00 Berlin. Max. 2 Versuche pro Video.
import os, sys, json, base64, subprocess, urllib.request
MODEL = "gemini-3.8-flash-tts"
prompt, out = open(sys.argv[1]).read(), sys.argv[2]
body = {"contents": [{"parts": [{"text": prompt}]}], "generationConfig": {"responseModalities": ["AUDIO"],
        "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": os.environ.get("VOICE","Charon")}}}}}
req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent",
                             data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": os.environ["DEFAULT_GEMINI_API_KEY"]})
try:
    d = json.load(urllib.request.urlopen(req, timeout=240))
except urllib.error.HTTPError as e:
    print("ERR", e.code, e.read()[:300].decode(errors="ignore")); sys.exit(1)
pcm = base64.b64decode(d["candidates"][0]["content"]["parts"][0]["inlineData"]["data"])
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", "24000", "-ac", "1", "-i", "-", "-b:a", "192k", out], input=pcm, check=True)
print("ok", round(len(pcm) / 48000, 1), "s")
