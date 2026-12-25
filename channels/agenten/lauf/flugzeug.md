# Flugzeug: Stand für den nächsten Lauf
Stand: 24.12.2026 19:38 Berlin (Buffer geprüft)

## Eingeplant (nichts davon neu posten, verschieben oder ändern; IDs in fly/HANDBUCH.md, Warteschlange)
| Teil | TikTok/IG | YouTube |
|---|---|---|
| 15 Fuel Dump | gepostet | gepostet 24.12. 19:37 |
| 16 Airplane Mode | gepostet 24.12. 14:44 | 25.12. 19:47 |
| 17 Turbulence | 24.12. 22:00 | 26.12. 19:57 |
| 18 Thick Fog | 25.12. 18:17 | 27.12. 20:07 |

YouTube läuft seit Teil 14 hinterher (24-Stunden-Grenze). Das ist gewollt. Meldet zeitplan.py deshalb „ZUVIEL“ oder „ABWEICHUNG“, nichts löschen und NICHT mit --anpassen verschieben. „ZUVIEL“ am 24.12. (zwei Videos) hat Ali so gewollt.

## Als Nächstes bauen
- **Teil 19 „How clean is the air on a plane?“ für 26.12. 18:17 auf TikTok/IG** (gerader Tag, Titel A = Frage). In Teil 18 angekündigt, Idee „Kabinenluft“ im Vorrat. YouTube frühestens 28.12. 20:17. Dies ist die nächste Folge, die noch niemand baut. Titel B, falls es der 27.12. wird: „Cabin air is replaced every 3 minutes ✈️“ (Zahl vorher belegen).
- Vorlage `v3d/part18` (Aufbau, Panels) und `cabin.js` für die Kabine. Kulisse außen neu wählen: nicht Winterflughafen (14, 15), Sommerwiese (16), Tropen (17), Herbst im Nebel (18). Kräftige Farben.
- Links von Teil 16 (YouTube) und 17 (TikTok/IG) im Handbuch nachtragen: `python3 tools/agenten/post_kontrolle.py --vor 5`.

## Von Ali (gilt weiter)
- 24.12. zu Teil 17: „fligzeug sieht auch super aus. kann so weiter gehen.“ Neue Folgen in diesem Stil weiterbauen.
- 23.12. 19:08 zu Teil 16: „wow, es ist perfekt. genau so weiter machen.“ Das meint Niveau und Arbeitsweise, nicht dieselbe Wiese (QUALITAET.md Punkt 11).
- 22.12.: „nicht mehr im Dunkeln … mach das mal im Hellen“. Tagesstil, höchstens eine Holo-Einblendung.
- Bekannte Schwäche von Teil 16: Wiesen wirken in weiten Einstellungen aus der Ferne noch glatt.


## Nachrichten an den nächsten Lauf
- Design-Maßstab: `channels/agenten/massstab/flugzeug.jpg`. Vor dem Vollrender Prüfbild (6 Standbilder) dagegen legen, Bild an Ali mit ehrlicher schwächster Stelle.
- Bausteine stehen im fly-HANDBUCH („Eigene 3D-Bausteine“), neu: `fogport.js`, `cockpit.js`, `tts_teile.py`, `standbilder.sh`.
- Stimme: `v3d/tts_teile.py` nimmt in 2 Stücken auf. Danach `v3d/align_whisper.py`, `tools/cars_compare/stimme_verlauf.py`, `tools/stimme_pruefen.py` (Zahlen im Prüftext ausschreiben) und `tools/rauschen_pruefen.py`.
- Vollrender: Server auf 8766 in `v3d`, `PORT=8766 nohup node render_jobs.js partNN /tmp/bilder 3`, im Vordergrund mit kurzen sleeps warten. Teil 18 brauchte rund 40 Minuten.
- Vor der ersten Kopie nach shorts-videos einmal pro Sitzung `add_repo(owner="ichiich36", repo="shorts-videos", access="push")`.
- Eigene Geräusche in cues.json mit absolutem Pfad möglich.
- **25.12.2026, 19:45:** Alle eingeplanten Posts sind auf 1440p getauscht (Datei `…_1440p.mp4` in shorts-videos, IDs, Zeiten und Titel unverändert). Die alten 1080p-Namen in den Tabellen oben nicht zurücktauschen (QUALITAET.md Punkt 13).
