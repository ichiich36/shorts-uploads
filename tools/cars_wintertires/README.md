# How Cars Work – Teil 26 „Why winter tires stop shorter“ (3D-Vollbild, 22.12.2026)

Erste Folge mit dem markenlosen SUV und Reifen-Close-ups. Neu in `tools/cars_look/wheel.js`: `wheel({ sipes: 1 })` = Winter-Lamellen (feineres Netz).

| Zeit | Shot | Ort |
|---|---|---|
| 0–9,7 s | Rot (Winter) und Blau (Ganzjahr) bremsen auf Eis, Rot steht ~30 % früher | Waldstraße mit Eis |
| 9,7–17 s | Werkstatt kühlt ab, Gummi wird hart, Puck | Werkbank |
| 17–22 s | Close-up: zwei aufgeschnittene Reifen, weicher Winter-Gummi mit Silica | Prüfstand auf Eisplatte |
| 22–29 s | Close-up: Lamellen rollen über Eis, Eiskrümel | Eisfläche |
| 29–35 s | Close-up: aufgeschnittener Reifen, Rillen füllen sich mit Schnee | Neuschnee |
| 35–42 s | Bremstest von oben, Bremswege | Waldstraße |
| 42–48 s | Spurwechsel: Rot lenkt, Blau schiebt geradeaus | verschneite Straße |
| 48–55 s | Bergsymbol mit Schneeflocke auf der Flanke | Nahaufnahme |
| 55–60 s | Winter | Frühling geteilt | Siedlung |
| 60–64 s | Frage | Siedlung |
| 64–69,9 s | Teaser Teil 27: Scheibe beschlägt, Follow | Cockpit |

Stimme: Puck, ohne mitgelesene Anweisung; Pausen auf 0,22 s gekürzt, atempo 1.1.
Bauen: `node tools/cars_look/render.mjs tools/cars_wintertires/shots.js tools/cars_wintertires/frames 0:2097 4`, `python3 sfx.py voice.mp3`, dann `python3 tools/build.py tools/cars_wintertires videos/HowCarsWork_Part26_WinterTires.mp4`.
