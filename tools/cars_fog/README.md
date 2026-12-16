# How Cars Work – Teil 19: Why do your windows fog up? (Stil-Mix, 16.12.)

Gebaut wie die Vorlage `tools/cars_esp/` (Regel „Stil-Mix" in `channels/factpulse.md`):
alter Auto-Stil als Hauptteil, 3D nur im Panel x 50–1030, y 455–1395. ~5 s 3D-Hook am Anfang.
- 3D hier: Tilt-Shift: 4 Leute steigen ein, Scheibe beschlägt / wird klar und Auto fährt los; Cel-Schnitt durch die Windschutzscheibe (Dampf, Taupunkt, Tröpfchen streuen Licht).
- Stimme: Gemini Puck (`tools/cars_explainer/vorlage/tts.py`, Key aus Umgebungsvariable), keine Musik.

Bauen:
1. `npm i three@0.187 --prefix /tmp/tsnpm` und `ln -s /tmp/tsnpm/node_modules tiltshift/node_modules`
2. `python3 tiltshift/params.py` (Wortzeiten aus timeline.json)
3. 3D-Frames: im Ordner tiltshift einen HTTP-Server starten, dann `PORT=... node render.js ../frames_ts a:b` und `node render.js ../frames_cel a:b cel.html` (Bereiche: siehe PANELS in render.py, Frame = s * 30)
4. `python3 tools/build.py tools/cars_fog out.mp4` (rendert alten Stil, mischt sfx.py, -14 LUFS)
