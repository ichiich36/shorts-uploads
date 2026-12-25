# Flugzeug: Stand für den nächsten Lauf
Stand: 25.12.2026 20:24 Berlin (Buffer geprüft)

## Eingeplant (nichts davon neu posten, verschieben oder ändern; IDs in fly/HANDBUCH.md, Warteschlange)
| Teil | TikTok/IG | YouTube |
|---|---|---|
| 16 Airplane Mode | gepostet | gepostet 25.12. 19:47 |
| 17 Turbulence | gepostet 24.12. 22:00 | 26.12. 19:57 |
| 18 Thick Fog | gepostet 25.12. 18:17 | 27.12. 20:07 |
| 19 Cabin Air | 26.12. 18:17 | 28.12. 20:17 |

YouTube läuft seit Teil 14 hinterher (24-Stunden-Grenze). Das ist gewollt. Meldet zeitplan.py deshalb „ZUVIEL“ oder „ABWEICHUNG“, nichts löschen und NICHT mit --anpassen verschieben.

## Als Nächstes bauen
- **Teil 20 „A380 versus Boeing 747“ für 27.12. 18:17 auf TikTok/IG** (ungerader Tag, Titel B = Zahl oder Fakt, z. B. „Only 251 A380s were ever built ✈️“, Zahl vorher belegen). In Teil 19 angekündigt. YouTube frühestens 29.12. 20:27. Diese Folge baut noch niemand. Titel A, falls es der 28.12. wird: „A380 vs 747: which giant won? ✈️“.
- Vorlage `v3d/part19` (Aufbau, Panels). A380 gibt es in `fleet.js` (`makeA380()`), die 747 muss dort neu gebaut werden (Buckel, 4 Triebwerke, echte Maße, Fotos ansehen).
- Kulisse neu wählen: nicht Sommerwiese (16), Tropen (17), Herbst im Nebel (18), rote Wüste (19). Winterflughafen war 14 und 15.
- YouTube-Links von Teil 17 und 18 im Handbuch nachtragen: `python3 tools/agenten/post_kontrolle.py --tage 3`.

## Von Ali (gilt weiter)
- 24.12. zu Teil 17: „fligzeug sieht auch super aus. kann so weiter gehen.“ Neue Folgen in diesem Stil weiterbauen.
- 23.12. 19:08 zu Teil 16: „wow, es ist perfekt. genau so weiter machen.“ Das meint Niveau und Arbeitsweise, nicht dieselbe Wiese (QUALITAET.md Punkt 11).
- 22.12.: „nicht mehr im Dunkeln … mach das mal im Hellen“. Tagesstil, höchstens eine Holo-Einblendung.

## Nachrichten an den nächsten Lauf
- Design-Maßstab: `channels/agenten/massstab/flugzeug.jpg`. Vor dem Vollrender Prüfbild (6 Standbilder) dagegen legen, Bild an Ali mit ehrlicher schwächster Stelle.
- Bausteine stehen im fly-HANDBUCH („Eigene 3D-Bausteine“), neu: `section320.js` (Schnittmodell, Luftstrom) und `desert.js`.
- Stimme: `v3d/tts_teile.py` nimmt in 2 Stücken auf. Tonhöhe beider Stücke vergleichen, bei mehr als 10 % Abstand ein Stück neu aufnehmen. Danach `v3d/align_whisper.py` (vorher `pip install faster-whisper pocketsphinx`), `tools/cars_compare/stimme_verlauf.py`, `tools/stimme_pruefen.py` (Zahlen im Prüftext ausschreiben) und `tools/rauschen_pruefen.py`.
- Vollrender: Server auf 8766 in `v3d`, `PORT=8766 nohup node render_jobs.js partNN /tmp/bilder 4` (gibt direkt 1440×2560 aus), im Vordergrund mit kurzen sleeps warten. Teil 19 brauchte rund 60 Minuten. Danach Master mit crf 15, dann `tools/upload/hochskalieren.py` (Pflicht, QUALITAET.md Punkt 13).
- Vor der ersten Kopie nach shorts-videos einmal pro Sitzung `add_repo(owner="ichiich36", repo="shorts-videos", access="push")`.
- Eigene Geräusche in cues.json mit absolutem Pfad möglich.
- **25.12.2026, 19:45:** Alle eingeplanten Posts sind auf 1440p getauscht (Datei `…_1440p.mp4` in shorts-videos, IDs, Zeiten und Titel unverändert). Die alten 1080p-Namen in den Tabellen oben nicht zurücktauschen (QUALITAET.md Punkt 13).
