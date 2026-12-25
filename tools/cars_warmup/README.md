# How Cars Work – Teil 29 „Should you warm up your engine in winter?“ (3D-Vollbild, 25.12.2026)

Hauptauto `x5m.js` in Sand. Neuer Ort: **Berghütte am Frostmorgen und Passstraße** (`tools/cars_look/berghuette.js`), erste Sonne, blauer Himmel.
Neu in `tools/cars_look/zylinder.js`: aufgeschnittener Zylinder mit Ölfilm und Benzintropfen, Ölwege im Motor (Liste in `tools/cars_look/README.md`).
Farben im Film: Gold = Öl, Türkis = Benzin. Gag: Dummy 02 baut einen Schneemann-Dummy, der später mitfährt.

| Zeit | Shot | Ort |
|---|---|---|
| 0–4,7 s | Auto läuft im Stand, Uhr zählt 10 Minuten, Schneemann wächst | Hütte |
| 4,7–9,7 s | Benzin wäscht den Ölfilm von der Zylinderwand | Hof |
| 9,7–16,4 s | Close-up 1: offener Motor, Einspritzdüsen geben mehr Benzin | Holztisch vor der Hütte |
| 16,4–25 s | Close-up 2: Tropfen an der kalten Wand, Film wird dünn, Kolbenringe rot | im Zylinder |
| 25–28,4 s | Auto von hinten, Balken „Engine heat at idle“ bleibt klein | Hütte |
| 28,4–32,6 s | Cockpit: starten, 30 Sekunden | innen |
| 32,6–36,4 s | Öl läuft zu Lagern und Nockenwellen | Holztisch |
| 36,4–46 s | Sanft losfahren, Vergleich Balken, Röntgenblick mit Drehzahlmesser | Passstraße |
| 45,9–49,5 s | Ausnahme 1: Vergaser aufgeschnitten | Hof |
| 49,5–53 s | Ausnahme 2: Scheibe freikratzen | Hütte |
| 53–57,9 s | Frage: Fernstart oder gleich los | Hütte |
| 57,9–63,5 s | Teaser Teil 30: Bremspedal zittert, Follow | Fußraum |

Stimme: Puck, 2 Aufrufe in 2 Blöcken, danach `pausen.py` (0,3 s mehr Luft an den Abschnittsgrenzen); `vo.py` schneidet jetzt auch kurze Knackser ohne Lücke am Blockende ab.
Quellen: Argonne National Laboratory (Idle Reduction Fact Sheet; Fahren wärmt schneller als Stehen), Business Insider mit Argonne-Ingenieur Ciatti (Benzin als Lösungsmittel, 5–15 Minuten), AAA Northeast und cars.com (rund 30 Sekunden, Ausnahme Vergaser).
Bauen: `node tools/cars_look/render.mjs tools/cars_warmup/shots.js tools/cars_warmup/frames 0:1905 3`, `python3 sfx.py voice.mp3`, dann `python3 tools/build.py tools/cars_warmup videos/HowCarsWork_Part29_WarmUp.mp4`.
