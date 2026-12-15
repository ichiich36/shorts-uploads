# 3D-Nachtstil (v3d) – Anleitung für jede Session

**Ali, 15.12.2026: „Die 2 Channels müssen ab jetzt in dem Stil bauen.“** Das gilt für **How Planes Work (fly)** und
**How It Was Built (Bau-Kanal)**. Der Stil ersetzt dort PC-98 (fly) bzw. 2D-Cartoon mit Karim (Bau).
Vorbilder (von Ali freigegeben):
- fly: `videos/HowPlanesWork_Part6_BlackBox_3D.mp4` (Repo fly), Code `v3d/part06/`
- Bau: `videos/HowItWasBuilt_11_RomanAqueducts_3D.mp4` (Repo shorts-uploads), Code `tools/howitwasbuilt/v3d/ep11/`
- Ursprung: Nachtzug-Viadukt-Video (Projektordner `nachtzug-viadukt/`).

## Der Look (nicht ändern)
- Echte 3D-Szene in Code (three.js, Low-Poly, flache Schattierung), 9:16, 1080×1920, 30 fps, gerendert Bild für Bild in Headless-Chromium (SwiftShader, kein GPU nötig, ~0,3 s/Bild mit 4 Prozessen).
- **Nacht mit Mondlicht.** Palette: Himmel #1B2638, Kiefernwald #1F4A3F, Stein #4A4E58, Navy #2E3E66, Rot #B8324A,
  warmes Fensterlicht #F5D9A0, Scheinwerfer #FFF6E0, Akzent Orange #F26A1B. Sterne, Mond mit Glow, bläuliches Randlicht auf Schneegipfeln.
- Low-Poly-Kiefern (instanziert), Schneeberge, Fackeln/Lichter mit weichem Bloom (Glow-Sprites + Viertel-Bloom im Compositing).
- Kamera: **weiche, gebremste Fahrten** (easeInOutCubic) innerhalb jeder Szene; zwischen Szenen kurzer Schnitt mit Abblende 0,25 s.
- Eine Szene pro Satz (12–13 Sätze). Was gesagt wird, passiert genau dann im Bild (Ereignisse auf Wortzeiten `wt(satz, 'wort')`).
- Für Erklärungen eigene „Studio“-Szenen (dunkelblau, Spot, Raster) oder ein **Diorama** (Tischmodell), z. B. Explosionsansicht, Gefälle, Querschnitt.
- Beschriftungen in 3D: `textSprite(...)` + `fixSize(sprite, kamera, 0.03)` (konstante Größe am Bildschirm), nie über den Titel ragen lassen.
- Overlay: Titel oben ohne Kasten (Serienname klein gelb, Thema groß weiß), Untertitel **max. 3 Wörter, eine Zeile, ganz unten (y 1745)**,
  weiß mit schwarzer Kontur, Schlüsselwörter (`keys` in script.json) gelb.
- Ton: Stimme + leiser Ambient-Teppich (in build.sh), −14 LUFS. Länge > 62 s (TikTok-Geld).
- Maßstab bleibt echt (Handbuch-Regel): Die Black Box ist 0,5 m, im Flugzeug also klein; dafür Glow + Label, nie hochskalieren.

## Stimmen
- fly: Gemini **Puck**, Key `Fly_Gemini_API_Key` (Notfall: `GEMINI_KEY_ATUO_DMAX`). Ein Request.
- Bau: die **aktuelle Bau-Stimme laut `channels/howitwasbuilt.md`** (Gemini Sadachbia mit dem Bau-Key; Folge 11 wurde mit Kokoro `bm_fable` gebaut,
  dann `tools/howitwasbuilt/vo.py` + timing.json-Umwandlung, siehe unten).
- Karim fällt im 3D-Stil weg; Arbeiter sind einfache Low-Poly-Figuren (`person()`, `walkPose()`), mit Fackeln.

## Ablauf (eine Folge)
```
cd v3d && npm i                       # three 0.170.0 (einmal)
cp -r part06 part07                   # bzw. ep11 -> ep12 (vorherige Folge kopieren)
# part07/script.json: title, sub (Thema in Großbuchstaben), lines (1 Satz = 1 Szene, ~200-230 Wörter), keys
python3 tts_gemini.py part07/script.json part07/voice.wav Fly_Gemini_API_Key Puck "energetic but clear male narrator for a short aviation explainer"
python3 trim_tts_tail.py part07/voice.wav
python3 align.py part07 Fly_Gemini_API_Key      # transkribiert (Prüfung!) und schreibt part07/timing.json
# part07/<name>.js: Szenen ersetzen (scenes.push({from: satzIndex, scene, update(t, lt, u) {...; return {pos, tgt, fov}}}))
python3 -m http.server 8766 &                    # im v3d-Ordner
node render.js part07/index.html /tmp/st 3.2,9.5,15,...   # Standbilder, je Szene 2
python3 sheet.py /tmp/sheet.jpg /tmp/st/*.jpg              # Kontaktbogen ansehen, korrigieren
./build.sh part07 part07.js ../videos/HowPlanesWork_Part7_<Thema>.mp4   # 4 Prozesse, Mix, Vorschau-Datei
```
Kokoro (Bau, falls die Stimme noch Kokoro ist): `python3 ../vo.py script.json` im Folgenordner, danach
`sents` von Listen in Objekte umwandeln: `t['sents']=[{'a':s[0],'b':s[1],'text':s[2]} for s in t['sents']]`, Datei `vo.wav` als 4. Argument an build.sh.

## Prüfliste an den Standbildern (aus den ersten Runden gelernt)
- Zu dunkel? Bau-Szenen brauchen `nightLights(scene, dir, 1.9)` und exposure ~1.45; Fackel-/Feuerlicht nicht über ~300 sonst brennt Stein aus.
- Hochformat ist schmal: Für breite Modelle (Diorama) die Kamera weit genug weg (horizontales Sichtfeld ≈ 0,56 × vertikales).
- Labels nicht abgeschnitten und nicht im Titelbereich (oberste 300 px).
- Kamera nie in Geometrie (Pfeiler, Rumpf); Objekte stehen auf etwas.
- Untertitel synchron, keine Szene leer oder schwarz.


## Bau-Kanal ab Folge 09 (Ali 15.12.2026): Tag-Nacht-Verlauf, echter Ton
Vorlage: `ep09/` (Notre-Dame) kopieren, nicht mehr ep11.
```
cp -r ep09 epNN                                   # script.json neu, hiwb.js Szenen ersetzen
python3 tts_bau.py epNN/script.json epNN/voice.wav          # Sadachbia, reiner Text
python3 trim_tts_tail.py epNN/voice.wav /tmp/v.wav && mv /tmp/v.wav epNN/voice.wav
python3 align_pauses.py epNN                                # timing.json aus Sprechpausen
node render.js epNN/index.html /tmp/st <zeiten>  ;  python3 sheet.py ...   # Standbilder prüfen
./build.sh epNN hiwb.js /tmp/epNN_raw.mp4                   # nur Bild (Ton daraus wird ersetzt)
./mix_real.sh /tmp/epNN_raw.mp4 epNN/voice.wav ../../audio/music/documentary/01_history_documentary.mp3 \
   ../../../videos/HowItWasBuilt_NN_<Thema>.mp4 "../../audio/sfx/chisel/02_stone_strikes.mp3@<start>@<ende>@0.25"
```
- `daynight.js`: `const dn = dayNight(scene, { r, stars, moon })` einmal pro Außenszene (nach town/Lichtern), im Szenen-Update
  `exposure: dn.set(k, warm, basisBelichtung)` (k 0 Nacht … 1 Tag, warm = Abend-/Morgenrot). In ep09 steuert `envAt(t)` den Verlauf über das ganze Video.
  Fenster-Glows mit `userData.win = true` gehen am Tag aus. Studio-/Querschnittszenen: Hintergrund 0x1C2638 (nicht schwarz).
- Pro Satz ein passendes echtes Geräusch, wo es Sinn ergibt (Meißel, Seil, Steine), Musik passend zur Epoche (rome, egypt, documentary …).
