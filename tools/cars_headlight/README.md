# How Cars Work – Teil 28 „Why old headlights turn yellow“ (3D-Vollbild, 25.12.2026)

Einzige Folge mit der sportlichen Limousine (`sportlimo.js`, Blau). Neuer Ort: **Strandpromenade (`kueste.js`) am hellen Mittag und in der Nacht**.
Neu in `tools/cars_look/scheinwerfer.js`: vergilbte Lampen am Auto, Streuscheibe und Scheinwerfer aufgeschnitten, Werkzeug (Liste in `tools/cars_look/README.md`).

| Zeit | Shot | Ort |
|---|---|---|
| 0–3,7 s | Nachtstraße: vier Dummies stehen im Dunkeln, bei „new“ gehen neue Lampen an | Promenade, Nacht |
| 3,7–8,7 s | Trübe Lampe nah, Birne ist in Ordnung; dann bei Tag | Promenade |
| 8,7–12,2 s | Glaslampe zerspringt auf der Kiste | Promenade, Mittag |
| 12,2–15,6 s | Hammer prallt an der Kunststofflampe ab, Sonne zieht über den Himmel | Promenade, Mittag |
| 15,6–21,6 s | Close-up 1: Scheibe aufgeschnitten, Schutzlack hält UV-Strahlen auf | Studio |
| 21,6–31,8 s | Lack reißt und blättert, Molekülketten brechen, Fläche wird gelb | Studio |
| 31,8–37 s | Close-up 2: Scheinwerfer aufgeschnitten, Licht wird gestreut | Studio |
| 37–44 s | Dummy schleift und poliert | Promenade, Mittag |
| 44–49,7 s | Halb klar, halb gelb: ohne neuen UV-Schutz kommt das Gelb zurück | Promenade |
| 49,7–54,7 s | Test bei Nacht: 70 Prozent, dann 100 Prozent | Promenade, Nacht |
| 54,7–58 s | Frage: schleifen oder neu kaufen | Promenade |
| 58–63,5 s | Teaser Teil 29: Warmlaufen im Winter, Follow | Winterstraße, Nacht |

Stimme: Puck, 2 Aufrufe in 2 Blöcken (31,2 s und 29,5 s), 0,6 s Pause dazwischen, Endrauschen abgeschnitten.
Zahlen: AAA 2018, 22 Prozent Licht bei alten Lampen, rund 70 nach dem Aufbereiten, 100 mit neuen Originalteilen (Abblendlicht).
Bauen: `node tools/cars_look/render.mjs tools/cars_headlight/shots.js tools/cars_headlight/frames 0:1905 3`, `python3 sfx.py voice.mp3`, dann `python3 tools/build.py tools/cars_headlight videos/HowCarsWork_Part28_YellowHeadlights.mp4`.
