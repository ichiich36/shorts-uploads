# Bau: Stand für den nächsten Lauf
Stand: 24.12.2026 18:20 Berlin (Buffer geprüft)

**24.12. 14:44 auf Alis Wunsch vorgezogen** („postest auf alle Kanäle jetzt schon das Video und einmal um 22 Uhr“). Heute laufen deshalb zwei Videos auf TikTok/IG. Meldet zeitplan.py für den 24.12. „ZUVIEL“, ist das gewollt: nicht fragen, nichts löschen, normal weiterbauen. Am 25.12. steht dadurch kein TikTok/IG-Post, die übrigen Termine bleiben.

## Eingeplant (nichts davon neu posten, verschieben oder ändern; IDs in channels/howitwasbuilt_queue.md)
| Folge | TikTok/IG | YouTube |
|---|---|---|
| 24 Neuschwanstein | gepostet | 25.12. 18:07 |
| 25 Panamakanal (3D) | gepostet | 26.12. 18:17 |
| 26 Hoover Dam (3D, v2) | 24.12. 22:00 | 27.12. 18:27 |
| 27 Golden Gate (3D, v2) | 26.12. 16:57 | 28.12. 18:37 |
| 28 Burj Khalifa (3D) | 27.12. 16:57 | 29.12. 18:47 |
| 29 Sagrada Família (3D) | 28.12. 16:57 | 30.12. 18:57 |
| 30 Sydney Opera House (3D) | 29.12. 16:57 | 31.12. 19:07 |

21 bis 25 sind auf TikTok und Instagram raus, 21 und 22 auch auf YouTube. Fehlende Links nachtragen: 26 (24.12. 22:00). Alle Links stehen in der Warteschlange. 23 geht nicht auf YouTube.
Die YouTube-Zeiten liegen absichtlich später. Meldet zeitplan.py deshalb „ABWEICHUNG“, NICHT mit --anpassen zurückschieben.

## Als Nächstes bauen
- Folge 30 (Sydney Opera House) ist fertig und eingeplant. Noch keine Rückmeldung von Ali. Nicht neu bauen.
- **Der Tageslauf baut Folge 31 für 30.12. 16:57 (Titel A, Frage), YouTube frühestens 01.01. 19:17.** Vorschlag: Eurotunnel, „How Did Two Tunnels Meet Under the Sea?“ (Fakten prüfen, Alternativen im Ideen-Vorrat). Zuerst „Teile-Bibliothek“ in tools/howitwasbuilt/3d/README.md ansehen. Kein Hafen und keine weißen Segel als Hauptbild, das hatte Folge 30.
- Vorlagen (Ali 23.12. 23:48: „kannst nehmen was du willst … nicht 1:1 kopieren“): freie 3D-Modelle nur ansehen und ausmessen, dann selbst mit Code bauen, aus mehreren Vorlagen, echten Maßen und eigenen Details. Nie eine fremde Datei oder Textur ins Video oder Repo. Suche: `tools/cars_compare/vorlagen/suche.py`, Übersicht: /mnt/project-files/bau-kanal/3d-vorlagen/.

## Aus Folge 30 gelernt
- Vorlage kopieren: `ep30/` (nicht ep29). Allgemeine Helfer in `ep30/teile.js`, Standbilder mit `ep30/st5.sh` (14 Bilder in 25 s), einzelne Welten mit `ep30/lk.sh`.
- Vollrender: 2300 Bilder in 25 min mit 4 Prozessen. Nur `fr/` der betroffenen Szenen löschen, `render.js` überspringt fertige Bilder.
- Vor dem Vollrender je Szene 4 aufeinanderfolgende Bilder UND zwei Bilder im Abstand von 3 ansehen: springende Teile fallen nur so auf. Füße aller Bauteile einmal aus der Nähe prüfen.
- Reihenfolge, die gut lief: Skript und Stimme, `ep28/timing.py`, alle Welten, 4 Runden Standbilder mit `st4.sh`, Ruckeltest mit aufeinanderfolgenden Bildern, dann erst der Vollrender.
- Vor dem Start des Vollrenders jede Szene auch am Anfang und am Ende ansehen, sonst muss man neu starten.
- **Stimme in 3 bis 4 kurzen Stücken aufnehmen** (nicht 75 s am Stück), Pegel je Satz messen und mit `ep28/pegel.py` angleichen. In langen Aufnahmen wird Gemini leiser und kann atemlos klingen, das hat Ali beim Autovergleich gestört.
- Vor dem Mischen `python3 tools/cars_compare/stimme_verlauf.py <aufnahme.wav>` laufen lassen (braucht praat-parselmouth, prüft Pegel, Tonhöhe, Tempo). Bei „DRIFT“ das Ende in kurzen Stücken neu aufnehmen. Folge 28 und 27: gleichmäßig. Folge 26 und 25 fallen durch, dort sinkt die Tonhöhe zum Ende (15 und 13 %), an ihren Posts nichts ohne Ali ändern.
- Stolperfallen und neue Bausteine: tools/howitwasbuilt/3d/README.md, Abschnitt Folge 28.

## Dauerhaft zu beachten
- `channels/AGENTEN.md`, Abschnitt „Sparsam arbeiten“, vor dem Start lesen (gleiche Qualität, weniger Schritte und Textausgaben).
- NIE posten: 09b. Nur mit Alis Freigabe: 02 Colosseum, 03 Great Wall (auch die Idee „Kolosseum“ nicht bauen). Testvideo Forbidden City 2D (ep19_2d): nicht posten.
- 3D-Notre-Dame: YouTube scheiterte am 15.12. am Tageslimit, Ali ist gefragt. Ohne Antwort nichts tun.
- Design-Vorlage ist `channels/agenten/massstab/bau.jpg` (Ali 23.12. freigegeben). Jede Folge vor dem Vollrender daneben prüfen (QUALITAET.md Punkt 10).
- `howitwasbuilt_stil.md` ist Archiv und muss nicht gelesen werden, auch wenn die Aufgabe sie noch nennt.

## Von Ali (gilt weiter)
- 23.12. Ali: „baue jetzt nicht alle Videos darauf auf, weil ich dir Props gebe“. Die Vergleichsbilder geben nur das Niveau vor. Jede Folge bekommt eigene Orte, Lichtstimmungen und Ideen (QUALITAET.md Punkt 11).
- 23.12. Ali: „sehr leer und glatt … der Tisch fürs Erklären hat geruckelt“. Immer Struktur, Kleinteile und einen ruhigen Tisch (3d/README.md „Mehr Details, mehr Renderzeit“).
- 23.12. Ali: „alles detailliert … ich will jetzt, dass alle Videos auf dem Niveau sind.“ Freigabe-Liste in QUALITAET.md Punkt 10 vor dem Vollrender abarbeiten.
- 23.12. 18:57 Ali zu Folge 28 (Burj Khalifa): „alles ist perfekt. habe alles mir angeschaut.“ Das bestätigt das Niveau (Details, Licht, eine eigene Welt je Satz, Stimme, Ton), nicht die Szene. Folge 29 bekommt wieder einen eigenen Ort.
