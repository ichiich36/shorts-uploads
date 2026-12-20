# How Cars Work – Teil 24 Why cars won't start in the cold (20.12.)

Kopie der Bremsen-Vorlage (`tools/cars_squeal`), Szenen und Wortzeiten getauscht. Stimme Gemini Puck (2. Aufruf, zügiges Tempo; die ersten 5,7 s abgeschnitten, weil die Regieanweisung mitgesprochen wurde), keine Musik.

| Zeit | Stil | Inhalt |
|---|---|---|
| 0–5,3 s | Tilt-Shift 3D | verschneites Auto, Schlüssel, CLICK CLICK CLICK, Licht dimmt |
| 5–14 s | Zeichnung | 12-V-Batterie, 6 Zellen à 2,1 V |
| 14–21 s | Cel-Schnitt 3D | Platten, Säure, Ionen werden in der Kälte langsam |
| 21–32 s | Zeichnung | nur ~50 % Leistung bei 0 °F, Öl dick wie Honig, Motor braucht bis 2× |
| 32–46 s | Zeichnung | Anlasser ~200 A, Spannung sackt, 9,6-V-Grenze, CCA-Etikett |
| 46–52 s | Tilt-Shift 3D | Kurzstrecke, Lichtmaschine lädt nicht genug nach |
| 52–63,5 s | Zeichnung | Frage AGM oder Nassbatterie, Follow für Teil 25 |

Bauen: `python3 tools/build.py tools/cars_cold videos/HowCarsWork_Part24_ColdBattery.mp4` (Tilt-Shift-Server `python3 -m http.server 8767` in `tiltshift/`).
