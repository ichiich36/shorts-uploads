# How Cars Work – Teil 30 „Why does your brake pedal shake?“ (3D-Vollbild, 26.12.2026)

Hauptauto `x5m.js` in Sand. Orte: **nasse Herbststraße mit Kürbisstand und Ampel** (`tools/cars_look/herbst.js`) und **Werkstatt im Abendrot** (`garage()` in `tools/cars_look/bremse.js`).
Bauteile aus `bremse.js`: ABS-Block mit Ventilen und Pumpe, Bremsscheibe mit aufgeschnittenem Sattel, Messuhr, Fußraum, Haar unter dem Mikroskop.
Farben: hellblau = Druck, dunkelblau = wenig Druck, orange-rot = dicke Stelle. Gag: Kürbis mit Dummy-Zeichen rollt auf die Straße, später trägt Dummy 02 ihn über den Zebrastreifen.

| Zeit | Shot | Ort |
|---|---|---|
| 0–1,6 s | `pedal` Fuß auf dem zitternden Pedal | Fußraum |
| 1,6–3,7 s | `normal` Auto bremst auf nasser Straße | Herbststraße |
| 3,7–8,8 s | `worn`, `hero` Scheibe mit unsichtbarer dicker Stelle, Auto fährt vorbei | Werkstatt, Straße |
| 8,8–16,2 s | `brake`, `wheelShot`, `steps` Kürbis, Rad blockiert fast, Röntgenblick zum ABS-Block | Straße |
| 16,2–22,7 s | `valves`, `fast` ABS-Block aufgeschnitten, Druckkurve | Werkstatt |
| 22,7–29 s | `feel`, `dont`, `swerve` Pulse am Fuß, nicht lupfen, ausweichen | Fußraum, Straße |
| 29–36,4 s | `approach`, `light`, `notabs` sanft an die rote Ampel, Pedal pulsiert | Ampel, Fußraum |
| 36,4–43,7 s | `measure` Messuhr an der Scheibe | Werkstatt |
| 43,7–53,6 s | `hair`, `pushBack`, `kick` Haar und dicke Stelle, Kolben wird zurückgedrückt | Mikroskop, Werkstatt, Fußraum |
| 53,6–60,1 s | `nutShot`, `crooked` lockere Radmutter, Scheibe sitzt schief | Werkstatt |
| 60,1–64,4 s | `ask` zwei Dummies mit Scheiben: abdrehen oder ersetzen? | Werkstatt |
| 64,4–70 s | `teaser` Neutral an der roten Ampel?, Follow | Ampel |

Stimme: Puck, 2 Blöcke (`gemini-3.1-flash-tts-preview`, weil 3.8 mit 429 abbrach).
Quellen: HowStuffWorks (bis zu 15 Regelungen pro Sekunde), NHTSA (Pulsieren normal, nicht pumpen, nicht lupfen), AARP („Stomp, Stay, Steer“), brakeandfrontend.com (Scheiben verziehen sich selten, 0,0004 bis 0,0008 Zoll Dickenunterschied spürbar, falsch angezogene Radmutter), tirereview.com.
Bauen: Bilder direkt in 1440 × 2560: `node tools/cars_look/render.mjs "tools/cars_pedal/shots.js&q=1.3334" tools/cars_pedal/frames 0:2100 3`, dann `python3 tools/build.py tools/cars_pedal /tmp/master.mp4` und `python3 tools/upload/hochskalieren.py`. `common.py` zeichnet alles in 1080er Koordinaten und rechnet mit `U = 4/3` um.
