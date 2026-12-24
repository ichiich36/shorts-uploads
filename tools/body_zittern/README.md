# How Your Body Works – Teil 20 „Why you shiver" (Stil wie Teil 21, 3D-Vollbild, 24.12.2026)

Keine Menschen, keine Gesichter. Ort: verschneite Straße zur blauen Stunde (env.js `street({snow:1})`), auf der Straße drei Holzkisten mit
riesigem Hautblock (`haut.js`), Muskelbündel (`muskel.js`) und halbem Gehirn auf Ständer (`hirn.js`, Hypothalamus leuchtet auf der Schnittfläche),
verbunden durch ein gelbes Nervenkabel. Mikroskop: Blutgefäß mit roten Blutkörperchen, das sich verengt (`gefaess.js`). Gag: der große Hebel und klappernde Zähne (`mund.js`).

| Zeit | Shot |
|---|---|
| 0–8,9 s | Hautblock zittert im Schnee (23 °F / 98.6 °F), Muskel zittert allein, „Who did?" |
| 8,9–16,1 s | Schnittfläche mit Epidermis/Dermis/Fett, Kältesensoren feuern |
| 16,1–24,5 s | Signal am Kabel zum Gehirn, Hypothalamus = Thermostat, Mandel als Größenvergleich |
| 24,5–32,5 s | Schritt 1: Gefäße verengen sich (Mikroskop), Haut wird blass |
| 32,5–40,9 s | Schritt 2: Haarmuskeln, Gänsehaut, „für uns kaum Nutzen" |
| 40,9–52,1 s | Schritt 3: Hebel, Muskel zittert, Energie wird Wärme |
| 52,1–57,7 s | Zähne klappern, warm → abgeschaltet |
| 57,7–66,8 s | Frage Gänsehaut oder Zittern, Teaser Zahn mit Eis, Follow |

Stimme: Zephyr, 2 Aufrufe (ABCD / EFGHIK, je 32 s), strip_tail, Pausen 0,38 s, TEMPO 1.0 (mit 1.07 wurde das Video zu kurz). `stimme_verlauf.py voice.wav`: gleichmäßig.
Bauen: `node tools/cars_look/render.mjs tools/body_zittern/shots.js tools/body_zittern/frames 0:2005 4` (4 Worker, rund 1,1 s pro Bild, 4 Blöcke à 570 s), dann `python3 tools/build.py tools/body_zittern <ziel.mp4>`.
Quellen: StatPearls „Physiology, Temperature Regulation", Cleveland Clinic „Shivering".
