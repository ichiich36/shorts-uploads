# Flugzeug: Stand für den nächsten Lauf
Stand: 26.12.2026 13:15 Berlin (Buffer geprüft)

## Eingeplant (nichts davon neu posten, verschieben oder ändern; IDs in fly/HANDBUCH.md, Warteschlange)
| Teil | TikTok/IG | YouTube |
|---|---|---|
| 17 Turbulence | gepostet 24.12. 22:00 | 26.12. 19:57 |
| 18 Thick Fog | gepostet 25.12. 18:17 | 27.12. 20:07 |
| 19 Cabin Air | 26.12. 18:17 | 28.12. 20:17 |
| 20 A380 vs 747 | 27.12. 18:17 | 29.12. 20:27 |

YouTube läuft seit Teil 14 hinterher (24-Stunden-Grenze). Das ist gewollt. Meldet zeitplan.py deshalb „ZUVIEL“ oder „ABWEICHUNG“, nichts löschen und NICHT mit --anpassen verschieben.

## Als Nächstes bauen
- **Teil 21 „The hidden engine in the tail“ (APU) für 28.12. 18:17 auf TikTok/IG** (gerader Tag, Titel A = Frage, z. B. „Why is there an engine in the tail? ✈️“). In Teil 20 angekündigt („Follow for part 21: the hidden engine in the tail!“). YouTube frühestens 30.12. 20:37. Diese Folge baut noch niemand. Titel B, falls es der 29.12. wird: Zahl oder Fakt, vorher belegen.
- Vorlage `v3d/part20` (Aufbau, Panels). Gut geeignet: Heck groß und aufgeschnitten zeigen (Schnitt-Technik aus `deck380.js`), das kleine Triebwerk darin selbst bauen. Der A380 hat am Heck schon ein Auspuffrohr (in `part20/fly.js` angesetzt).
- Kulisse neu wählen: nicht Tropen (17), Herbst im Nebel (18), rote Wüste (19), Frühlingsbucht mit Kirschblüten (20). Auch schon da: Winterflughafen (14, 15), Sommerwiese (16).
- Offener Mangel aus Teil 20: Einleitung am Boden wirkt leer, dort näher heran und mehr Betrieb zeigen.
- YouTube-Links von Teil 17 und 18 im Handbuch nachtragen, dazu die Links von Teil 19: `python3 tools/agenten/post_kontrolle.py --tage 3`.

## Von Ali (gilt weiter)
- 24.12. zu Teil 17: „fligzeug sieht auch super aus. kann so weiter gehen.“ Neue Folgen in diesem Stil weiterbauen.
- 23.12. 19:08 zu Teil 16: „wow, es ist perfekt. genau so weiter machen.“ Das meint Niveau und Arbeitsweise, nicht dieselbe Wiese (QUALITAET.md Punkt 11).
- 22.12.: „nicht mehr im Dunkeln … mach das mal im Hellen“. Tagesstil, höchstens eine Holo-Einblendung.

## Nachrichten an den nächsten Lauf
- Design-Maßstab: `channels/agenten/massstab/flugzeug.jpg`. Vor dem Vollrender Prüfbild (6 Standbilder) dagegen legen, Bild an Ali mit ehrlicher schwächster Stelle.
- Bausteine stehen im fly-HANDBUCH („Eigene 3D-Bausteine“), neu: `bay.js`, `deck380.js`, `make747()`, `makeSST()`, `bake()`.
- Stimme: `v3d/tts_teile.py` nimmt in 2 Stücken auf. Tonhöhe beider Stücke vergleichen; bis rund 15 % Abstand hilft rubberband (je 4 bis 6 %, Formanten erhalten), sonst neu aufnehmen. Danach `v3d/align_whisper.py` (vorher `pip install faster-whisper pocketsphinx`), `tools/cars_compare/stimme_verlauf.py`, `tools/stimme_pruefen.py` (Zahlen im Prüftext ausschreiben) und `tools/rauschen_pruefen.py`.
- Vollrender: Server auf 8766 in `v3d`, `PORT=8766 nohup node render_jobs.js partNN /tmp/bilder 3` (gibt direkt 1440×2560 aus). 4 Prozesse sind bei der Menschenmenge am Speicher gestorben, Neustart setzt fort. Teil 20 brauchte rund 45 Minuten. Danach Master mit crf 15, dann `tools/upload/hochskalieren.py` (Pflicht, QUALITAET.md Punkt 13).
- Vor der ersten Kopie nach shorts-videos einmal pro Sitzung `add_repo(owner="ichiich36", repo="shorts-videos", access="push")`.
- Alle Posts gehen in 1440p raus. Alte 1080p-Dateien nicht zurücktauschen (QUALITAET.md Punkt 13).
