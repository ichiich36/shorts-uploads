# How Cars Work – Teil 22 Hydroplaning (Stil-Mix, 16.12.)

Kopie der ESP-Vorlage (`tools/cars_esp`), Szenen und Wortzeiten getauscht. Stimme Gemini Puck (2 Aufrufe), keine Musik.

| Zeit | Stil | Inhalt |
|---|---|---|
| 0–5,7 | Tilt-Shift im Rahmen | Hook: 55 mph auf nasser Autobahn, Wasserkeil hebt die Vorderreifen, Lenkung links (Türkis-Linsen), Auto fährt geradeaus (Rot), „NO GRIP“ |
| 5,7–22,4 | alt | Reifen schiebt Bugwelle, Profil = Fluchtweg; 30 L / 8 gal pro Sekunde, Eimer, ×4 = 120 L |
| 22,4–35 | Tilt-Shift im Rahmen | Keil wächst vor dem Vorderreifen, rutscht drunter (×0,35 Zeitlupe), Kontaktfläche 100 → 0 %, Lenkung vs. Fahrtrichtung |
| 34,5–46 | Cel im Rahmen | Reifenschnitt an der Aufstandsfläche (hohles Profil, 4 Rillen): 8 mm pumpen Wasser seitlich raus, 1,6 mm laufen voll, Reifen schwimmt |
| 45,7–63,5 | alt | Profilbalken 8 / 3 / 1,6 mm, Verhalten (nicht bremsen, nicht reißen, Gas weg, gerade), Fan-Frage breite vs. schmale Reifen, Follow |

Bauen wie in `tools/cars_esp/README.md` (params.py, `python3 render.py ranges`, render.js für frames_ts/ + frames_cel/, dann build.py).
Wasser: `placeWater()` in scene.js (Keil, Film, Gischt als InstancedMesh), Reifenschnitt: `profile()`/`buildTyre()` in cel.js (Lathe mit fehlendem Viertel + schraffierte Schnittflächen).
