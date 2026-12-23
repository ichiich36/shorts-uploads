"""Stimme aller Folgen (Ali, 23.12.2026: Stimme 8 der Hoerprobe) = Gemini "Schedar", ruhiger Mann, Modell gemini-3.1-flash-tts-preview.
python3 stimme_gemini.py <folge>[,<folge2>] <roh.wav>      eine Aufnahme = 1 von 10 Aufrufen am Tag; danach wortzeiten.py <folge> <roh.wav> und neu rendern (nie strecken)."""
import sys, os, json, base64, wave, urllib.request, urllib.error
MODELL, NAME = 'gemini-3.1-flash-tts-preview', 'Schedar'
STIL = 'Read aloud. Both speakers are calm, relaxed men with a natural, friendly tone, not whispering. End every sentence with a clear, strong last word.'   # genau wie in der Hoerprobe (Zwei-Sprecher-Form)
def aufnehmen(text, ziel):
    b = {"contents": [{"parts": [{"text": STIL+"\nSpeaker1: "+text.replace("\n", " ")}]}], "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"multiSpeakerVoiceConfig": {"speakerVoiceConfigs": [{"speaker": s, "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": v}}} for s, v in (("Speaker1", NAME), ("Speaker2", "Zubenelgenubi"))]}}}}
    r = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{MODELL}:generateContent", data=json.dumps(b).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": os.environ[os.environ.get('TTS_KEY', 'GEMINI_KEY_BODY_ICHI')]})
    try: d = json.load(urllib.request.urlopen(r, timeout=300))
    except urllib.error.HTTPError as x: sys.exit(f'{ziel} {x.code} {x.read()[:500]}')
    k = d["candidates"][0]
    if 'content' not in k: sys.exit(f'{ziel}: keine Aufnahme, {k.get("finishReason")} {k.get("finishMessage", "")}')      # kommt vor, einfach noch einmal
    w = wave.open(ziel, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(base64.b64decode(k["content"]["parts"][0]["inlineData"]["data"])); w.close()
if __name__ == '__main__': aufnehmen("\n\n\n".join("\n".join(json.load(open(f+'/script.json'))['lines']) for f in sys.argv[1].split(',')), sys.argv[2])
