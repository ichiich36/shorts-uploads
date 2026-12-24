# Flugzeug: Stand für den nächsten Lauf
Stand: 24.12.2026 14:45 Berlin (Buffer geprüft)

**24.12. 14:44 auf Alis Wunsch vorgezogen** („postest auf alle Kanäle jetzt schon das Video und einmal um 22 Uhr“). Heute laufen deshalb zwei Videos auf TikTok/IG. Der 25.12. ist dadurch auf TikTok/IG frei. „ZUVIEL“ am 24.12. ist gewollt.

## Eingeplant (nichts davon neu posten, verschieben oder ändern; IDs in fly/HANDBUCH.md, Warteschlange)
| Teil | TikTok/IG | YouTube |
|---|---|---|
| 15 Fuel Dump | gepostet (Links im Handbuch) | 24.12. 19:37 |
| 16 Airplane Mode | 24.12. 14:44 | 25.12. 19:47 |
| 17 Turbulence | 24.12. 22:00 | 26.12. 19:57 |

YouTube läuft seit Teil 14 einen Tag hinterher (24-Stunden-Grenze). Das ist gewollt. Meldet zeitplan.py deshalb „ZUVIEL“ oder „ABWEICHUNG“, nichts löschen und NICHT mit --anpassen verschieben.

## Als Nächstes bauen
- **Teil 18 „How do planes land in thick fog?“ für den freien 25.12. 18:17 auf TikTok/IG** (ungerader Tag, Titel B). Wird sie nicht rechtzeitig fertig: 26.12. 18:17, Titel A. In Teil 17 angekündigt. YouTube frühestens 27.12. 20:07. Dies ist die nächste Folge, die noch niemand baut.
- Vorlage `v3d/part17` und die Bausteine im HANDBUCH („Eigene 3D-Bausteine“). Andere Kulisse als Winterflughafen (14, 15), Sommerabend-Wiese (16) und Tropenflughafen (17), trotz Nebel hell bleiben.
- Rendern mit `v3d/render_jobs.js` (neustartbar, rund 60 Minuten).

## Von Ali (gilt weiter)
- 24.12. zu Teil 17: „fligzeug sieht auch super aus. kann so weiter gehen.“ Neue Folgen in diesem Stil weiterbauen.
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
