# How It Was Built – Auto-Beispiel (Test 15.12.2026, NICHT freigegeben)

Ali 15.12. 23:10: Er überlegt, den Kanal von Gebäuden auf **Autos / Automarken** umzustellen (wie sie gebaut wurden,
Modellgenerationen, was das neuere Modell besser kann, vor allem Top-Modelle einer Baureihe). Zwei Beispielvideos,
**gleiches Thema und gleiche Stimme**, damit nur der Stil verglichen wird. **Noch nichts am Kanal ändern** (Handbuch,
Queue, geplante Läufe bleiben), bis Ali entschieden hat.

Runde 2 (Ali 16.12.): Autos detailtreuer (glatter Loft-Körper in `car911.js`), Motor-/Achsen-Close-ups im Freilauf-Cel-Look (`closeup.js`: Boxer mit laufenden Kolben, Kühlluft, Wassermantel + Kühler, Twin-Turbo + E-Motor, Allrad + Hinterachslenkung) in beiden Videos (Sätze 3, 7, 8, 9).

Thema: Porsche 911, 1964 gegen heute (Turbo S, 711 PS). 13 Sätze, 82 s, Stimme Gemini **Sadachbia** (Bau-Key, `tts_bau.py`).
Fakten aus Porsche-Pressemappen (Urelfer 1963/64: 901→911 wegen Peugeot, 130 PS, 210 km/h, luftgekühlter Boxer;
911 Turbo S 2025: 3,6 l Twin-Turbo + E-Motor, 711 PS, 0–100 in 2,5 s, 322 km/h).

| Video | Stil | Seite |
|---|---|---|
| `videos/HowItWasBuilt_Cars01_Porsche911_Night3D.mp4` | 3D-Nachtstil wie fly/v3d (Low-Poly, Mond, Studio-Drehteller, Diorama) | `night/` (nutzt `../v3d/core.js`) |
| `videos/HowItWasBuilt_Cars01_Porsche911_Miniature.mp4` | Autos-Einschub-Stil, aber Vollbild: Tilt-Shift-Miniatur (Sonne, Fokusband, grüne Overpass-Schilder, Linsen-Marker) + Cel-Cutaway (Creme, Toon, Konturen, Schraffur, Farbstoff-Fluss) | `mini/` |

- `car911.js`: gemeinsames Low-Poly-911-Modell (classic / modern) mit Motor, Lüfter, Turbos, E-Motor, Kühlern, Flügel.
  Materialien kommen vom Aufrufer (Nacht: std/lam, Miniatur: Lack, Cel: Toon + Kontur + Schraffur innen).
- Ton: Stimme + leiser echter Wind + Whoosh an Schnitten, **keine Musik** (Content-ID-Regel 15.12.), −14 LUFS.

## Bauen
```
cd tools/howitwasbuilt/cars && npm i          # three 0.170.0
python3 ../v3d/tts_bau.py script.json voice.wav && python3 ../v3d/trim_tts_tail.py voice.wav /tmp/v.wav && mv /tmp/v.wav voice.wav
cp script.json voice.wav /tmp/x/ && python3 ../v3d/align_pauses.py <ordner mit script.json + voice.wav>   # -> timing.json
python3 -m http.server 8766 --directory .. &  ;  node render.js cars/night/index.html /tmp/st 3,9,15   # Standbilder
python3 sheet.py /tmp/sheet.jpg /tmp/st/*.jpg
./build.sh cars/night/index.html ../../../videos/<name>.mp4 4     # bzw. cars/mini/index.html (~1 s/Bild)
```
