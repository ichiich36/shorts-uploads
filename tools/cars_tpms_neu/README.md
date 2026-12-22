# How Cars Work – Teil 25 im 3D-Look (22.12.2026), Vorlage für alle neuen Folgen

Stimme, Text und Wortzeiten sind die von `tools/cars_tpms` (alter Look), nur Bild und Effekte sind neu. Alles im Vollbild (Ali, 22.12.2026).

| Zeit | Shot | Ort |
|---|---|---|
| 0–3 s | Cockpit, Reifenlampe | Auto im Frost |
| 3–7 s | Rad, dann ganze Straße | verschneite Siedlung |
| 7–14 s | Luft schrumpft, Thermometer, Manometer | Werkstatt, wird kalt |
| 14–20 s | aufgeschnittenes Rad mit TPMS-Sensor | Werkbank |
| 20–27 s | Nachmittag / nächster Morgen | gleiche Straße, zwei Jahreszeiten |
| 27–34 s | ABS-Sensor, weicher Reifen | Rollenprüfstand |
| 34–45 s | 25-%-Regel, kalte Nächte | Werkstatt mit Fenster |
| 45–51 s | Fahrt, Reifen warm, Lampe aus | Waldstraße |
| 51–54 s | Türaufkleber, Reifenflanke | Nahaufnahme |
| 54–57 s | Frage | Siedlung |
| 57–63,5 s | Winter- gegen Sommerreifen, Follow | Schneestraße |

Bauen: `node tools/cars_look/render.mjs tools/cars_tpms_neu/shots.js tools/cars_tpms_neu/frames 0:1912 4`, dann `python3 tools/build.py tools/cars_tpms_neu videos/HowCarsWork_Part25_TireLight.mp4`.
