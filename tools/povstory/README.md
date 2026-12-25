# POV-Story im Zeichentrick-Look (Northbound 307)
Eigener 3D-Zeichentrick-Motor (three.js). Alis Vorgabe 25.12.2026: feste, glatte Umrisse, saubere Hände, Uniform/Gesichter/Umgebung so lassen.
- `figuren/figuren.py alle` baut die Figuren (10 s, liegen nicht im Git). `figuren/bau.py` = Baukasten, Hände in `hand_sdf`.
- `motor.js`: Farbflächen, Schatten, Umrisse (Figuren = Hülle, Umgebung = Bildkanten), Weitwinkel. `zug.js` Kulissen, `spiel.js` Haltungen und Requisiten, `besetzung.js` Farben und Gesichter, `film.js` alle Szenen nach Zeit, `ueber.js` Untertitel, Karten, Auswahl.
- Ton: `aufnahme.py <rolle>` (Gemini TTS, liest `stimmen.json`, `zeilen.json`), `schnitt.py` (Zeitplan und Mundbewegung), `ton.py` (Mischung).
- Rendern: Webserver auf Port 8781 mit diesem Ordner und `three/`; `node dreh.js <ordner> 0:660 1.5` (drei bis vier Teile parallel, ganzes Video rund 45 min). Einzelbilder: `node dreh.js <ordner> s1.1,9.2 1.5`.
- Kein schnelles Blitzen: höchstens zwei Lichtaussetzer pro Sekunde.
- Ende immer mit Auswahl; der nächste Teil folgt der Mehrheit der Kommentare.
