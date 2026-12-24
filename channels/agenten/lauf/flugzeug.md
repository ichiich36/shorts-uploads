# Flugzeug: Stand für den nächsten Lauf
Stand: 23.12.2026 21:20 Berlin (Buffer geprüft)

## Eingeplant (nichts davon neu posten, verschieben oder ändern; IDs in fly/HANDBUCH.md, Warteschlange)
| Teil | TikTok/IG | YouTube |
|---|---|---|
| 15 Fuel Dump | gepostet (Links im Handbuch) | 24.12. 19:37 |
| 16 Airplane Mode | 24.12. 18:17 | 25.12. 19:47 |

YouTube läuft seit Teil 14 einen Tag hinterher (24-Stunden-Grenze). Das ist gewollt. Meldet zeitplan.py deshalb „ZUVIEL“ oder „ABWEICHUNG“, nichts löschen und NICHT mit --anpassen verschieben.

## Als Nächstes bauen
- **ACHTUNG, Teil 17 ist fertig gebaut (Beispielvideo mit neuen Modellen) und wartet auf Alis Go** im Thread „3D-Vorlagen für Flugzeug-Kanal finden“. Nicht neu bauen und nichts einplanen, bis Ali dort zugestimmt hat. Datei: `/mnt/project-files/flugzeug-kanal/video-17-turbulence/teil-17-turbulence-v2.mp4`, Code `fly/v3d/part17`.
- **Teil 17 „Is turbulence actually dangerous?“ für TikTok/IG 25.12. 18:17** (ungerader Tag, Titel B). In Teil 16 angekündigt. YouTube frühestens 26.12. 19:57.
- Turbulenz war schon Teil 8 (Ursachen, Flügeltest 787, Gurt). Teil 17 deshalb NUR Zahlen und Vermeidung: wie selten schwere Verletzungen sind, ein echter Vorfall mit Quelle, wie Piloten ausweichen, warum Clear-Air-Turbulenz zunimmt. Genaueres im Handbuch beim Eintrag Teil 17.
- Vorlage `v3d/part16`, aber andere Kulisse und Lichtstimmung als Winterflughafen (14, 15) und Sommerabend mit Wiese (16).

## Von Ali (gilt weiter)
- 23.12. 19:08 zu Teil 16: „wow, es ist perfekt. genau so weiter machen.“ Das meint Niveau und Arbeitsweise, nicht dieselbe Wiese (QUALITAET.md Punkt 11).
- 22.12.: „nicht mehr im Dunkeln … mach das mal im Hellen“. Tagesstil, höchstens eine Holo-Einblendung.
- Bekannte Schwäche von Teil 16: Wiesen wirken in weiten Einstellungen aus der Ferne noch glatt.

## Nachrichten an den nächsten Lauf
- Design-Maßstab: `channels/agenten/massstab/flugzeug.jpg` (Ali-Go 23.12.), steht oben im fly-HANDBUCH. Vor dem Vollrender Prüfbild (6 Standbilder) dagegen legen, Bild an Ali mit ehrlicher schwächster Stelle.
- Bausteine in fly/v3d: `apron.js` (Gepäckband, Gepäckzug, Tankwagen mit Schlauch, GPU, Schlepper, Bremsklötze, Einweiser-Stäbe, Mobilfunkmast `cellTower()`, Haus `house()`, `grime()`-Textur), `dummy.js` (Crashtest-Dummies = Personen), `setSeason(true, {...})` in day.js für Sommer (sonst Winter), Beispielszene `v3d/muster/fly.js`, Wiese mit Gras-Instanzen in `part16/fly.js`.
- Stimme in 2 Stücken je ≤ 35–40 s aufnehmen (QUALITAET 3), je loudnorm −18, mit 0,45 s Pause verbinden, dann `tools/stimme_pruefen.py` und `tools/rauschen_pruefen.py`. Teil 16 brauchte so keine Tempo-Anpassung (226 Wörter = 70 s).
- `build_day.sh` im Vordergrund mit timeout ≤ 590 s laufen lassen und wiederholen (setzt fort). Hintergrundläufe werden nach 600 s abgebrochen.
- Buffer kopiert Videos selbst ins öffentliche Repo `ichiich36/shorts-videos`; dafür einmal pro Sitzung `add_repo(owner="ichiich36", repo="shorts-videos", access="push")`.
- Eigene Geräusche in cues.json mit absolutem Pfad möglich (z. B. `part16/gsm_buzz.wav`).
