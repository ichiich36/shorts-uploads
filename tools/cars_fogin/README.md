# How Cars Work – Teil 27 „Why your windshield fogs up from the inside“ (3D-Vollbild, 23.12.2026)

Erste Folge mit der Limousine ohne Marke (`limo.js`) und Crashtest-Dummies, neuer Ort: **Parkhaus im Morgenregen** (`tools/cars_look/parkhaus.js`), bewusst anders als Winterstraße und Werkstatt der letzten Folgen.
Neu in `tools/cars_look/klima.js`: `fogGlass(c)` (Beschlag auf allen Scheiben, Freiblasen von unten, Wischspur, Smiley mit dem Finger), `hvac()` (Klimakasten aufgeschnitten: Gebläse, Verdampfer, Wärmetauscher, Klappe, Ablauf), `breath()`, `softTex()`.

| Zeit | Shot | Ort |
|---|---|---|
| 0–6,4 s | Von der Rückbank: Scheibe beschlägt vor dem Dummy am Steuer | Parkhaus, Regen draußen |
| 6,4–15,7 s | Vier Dummies im Auto, Atemwolken ziehen zur Scheibe | Parkhaus |
| 15,7–24,6 s | Close-up 1: Frontscheibe aufgeschnitten, Moleküle bremsen an der kalten Scheibe, Tropfen wachsen, Thermometer | Studio kalt/warm |
| 24,6–30 s | Tropfen ganz nah, Lichtstrahlen werden gestreut | Studio |
| 30–36,8 s | Close-up 2: Klimakasten aufgeschnitten, Verdampfer leuchtet, Wasser tropft unters Auto | Studio mit Raster |
| 36,8–45,4 s | Wärmetauscher heizt, dann Innenraum: Defrost bläst die Scheibe von unten frei | Studio, Parkhaus |
| 45,4–48,9 s | Außenluft strömt am Scheibenfuß ein | Parkhaus |
| 48,9–53,7 s | Dummy zeigt auf die Scheibe (innen putzen) | Parkhaus |
| 53,7–56,4 s | Frage: Wischspur mit der Hand, Smiley auf der Beifahrerseite | Innenraum |
| 56,4–63,5 s | Teaser Teil 28: vergilbte Scheinwerfer, Follow | Parkhaus |

Stimme: Puck, 2 Aufrufe (erster Text zu kurz mit 50 s, dann um 3 Sätze verlängert: 65 s roh), Pausen auf 0,28 s gekürzt, atempo 1.04 → 60 s.
Bauen: `node tools/cars_look/render.mjs tools/cars_fogin/shots.js tools/cars_fogin/frames 0:1905 4`, `python3 sfx.py voice.mp3`, dann `python3 tools/build.py tools/cars_fogin videos/HowCarsWork_Part27_WindshieldFog.mp4`.
