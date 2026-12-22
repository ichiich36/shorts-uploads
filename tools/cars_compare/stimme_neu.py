"""Fertiges Video mit neuer Aufnahme der Stimme versehen (Ali, 22.12.2026: Stimme aus dem Land-Cruiser-Video = Charon mit gemini-3.8-flash-tts).
python3 stimme_neu.py <folge> <fertiges.mp4> <ziel.mp4> [Aufnahmen, Standard 2] [vorhandene.wav statt Aufnahme]
Nimmt mehrmals auf, waehlt die Aufnahme mit dem wenigsten Knarren, legt sie auf die alten Satzzeiten, mischt neu und kopiert das Bild unveraendert."""
import sys, os, json, base64, subprocess, urllib.request, urllib.error, wave
from stimme_messen import an
e, alt, ziel = sys.argv[1:4]; n = int(sys.argv[4]) if len(sys.argv) > 4 else 2; A = sys.argv[5:]
if not A:
    t = "\n".join(json.load(open(f'{e}/script.json'))['lines']); b = {"contents": [{"parts": [{"text": t}]}], "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": "Charon"}}}}}
    for i in range(n):
        r = urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent", data=json.dumps(b).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": os.environ[os.environ.get('TTS_KEY', 'GEMINI_KEY_BODY_ICHI')]})
        try: d = json.load(urllib.request.urlopen(r, timeout=300))
        except urllib.error.HTTPError as x: print('Aufnahme', i, x.code, x.read()[:160]); continue
        f = f'{e}/voice_charon{i}_raw.wav'; w = wave.open(f, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(base64.b64decode(d["candidates"][0]["content"]["parts"][0]["inlineData"]["data"])); w.close(); A.append(f)
if not A: sys.exit('keine Aufnahme')
M = sorted([(an(f)['knarren']-20*an(f)['hnr'], f, an(f)) for f in A], key=lambda z: z[0])
for m in M: print(m)
for _, f, _ in M:
    r = subprocess.run([sys.executable, 'stimme_tauschen.py', e, f, f'{e}/voice.wav'], capture_output=True, text=True); print(f, r.stdout.strip().split('\n')[-1], r.stderr[-300:])
    if r.returncode == 0: break
else: sys.exit('Ausrichtung fehlgeschlagen')
subprocess.run([sys.executable, f'{e}/ton.py'], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', alt, '-i', f'{e}/mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', '-shortest', ziel], check=True)
nb = lambda p: subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=nb_frames', '-of', 'csv=p=0', p], capture_output=True, text=True).stdout.strip()
h = lambda p: subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-map', '0:v', '-c', 'copy', '-f', 'streamhash', '-'], capture_output=True, text=True).stdout.strip()
print(ziel, 'Bild unveraendert:', h(alt) == h(ziel) or '%s gegen %s Bilder' % (nb(alt), nb(ziel))); print(an(f'{e}/voice.wav'))
