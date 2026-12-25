# How Your Body Works – Teil 22 „Stomach growls" (Stil wie Teil 21, 3D-Vollbild, 25.12.2026)

Keine Menschen, keine Gesichter. Ort: alte Bibliothek bei Nacht mit Regen am Fenster (`bibliothek.js`). Auf dem Lesetisch steht das
Bauchmodell (`bauch.js`), Mikroskop-Ebenen: glatte Muskelzellen (`glattmuskel.js`) und offener Dünndarm (`darmrohr.js`).
Gags: Schild „QUIET", Trommel mit Kissen, Besen im Darm.

| Zeit | Shot |
|---|---|
| 0–10,0 s | Stille, dann Knurren; voller Magen knurrt auch |
| 10,0–17,3 s | Magen öffnet sich, 3 Muskelschichten, langsame Wellen |
| 17,3–25,2 s | Muskelzellen mit Haar als Maßstab, Schrittmacherzellen, 3 Wellen pro Minute |
| 25,2–37,4 s | Essen, Saft und Luft durch die Engstelle = Knurren, oft im Dünndarm |
| 37,4–45,2 s | Warum hungrig lauter: Trommel mit und ohne Kissen |
| 45,2–57,1 s | Putzschicht alle rund 90 Minuten, Motilin, Essen stoppt sie |
| 57,1–67,4 s | Frage Schule oder Bett, Teaser Haut im Wasser, Follow |

Stimme: Zephyr, 2 Aufrufe, TEMPO 1.0, Pausen 0,38 s, 189 Wörter = 65,5 s.
Bauen: `node tools/cars_look/render.mjs tools/body_knurren/shots.js tools/body_knurren/frames 0:2024 4` (4 Blöcke à 570 s), dann
`python3 tools/build.py tools/body_knurren <ziel.mp4>` (Master crf 16, danach `tools/upload/hochskalieren.py`).
Quellen: Scientific American „Why does your stomach growl", Takahashi 2012 (PMC3400812), Harvard Health.
