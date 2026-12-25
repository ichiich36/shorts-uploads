# Bau: Stand für den nächsten Lauf
Stand: 25.12.2026 18:15 Berlin (Buffer geprüft)

Am 25.12. lief gewollt nichts auf TikTok/IG (Folge 26 kam am 24.12. um 22 Uhr auf Alis Wunsch früher), ab 26.12. geht es täglich weiter.

## Eingeplant (nichts davon neu posten, verschieben oder ändern; IDs in channels/howitwasbuilt_queue.md)
| Folge | TikTok/IG | YouTube |
|---|---|---|
| 24 Neuschwanstein | gepostet | gepostet |
| 25 Panamakanal (3D) | gepostet | 26.12. 18:17 |
| 26 Hoover Dam (3D, v2) | gepostet | 27.12. 18:27 |
| 27 Golden Gate (3D, v2) | 26.12. 16:57 | 28.12. 18:37 |
| 28 Burj Khalifa (3D) | 27.12. 16:57 | 29.12. 18:47 |
| 29 Sagrada Família (3D) | 28.12. 16:57 | 30.12. 18:57 |
| 30 Sydney Opera House (3D) | 29.12. 16:57 | 31.12. 19:07 |
| 31 Channel Tunnel (3D) | 30.12. 16:57 | 01.01. 19:17 |

21 bis 26 sind auf TikTok und Instagram raus, 21, 22 und 24 auch auf YouTube. Fehlende Links nachtragen: 25 YouTube (26.12. 18:17), 27 TikTok/IG (26.12. 16:57). 23 geht nicht auf YouTube.
Die YouTube-Zeiten liegen absichtlich später. Meldet zeitplan.py deshalb „ABWEICHUNG“, NICHT mit --anpassen zurückschieben.

## Als Nächstes bauen
- Folge 31 (Channel Tunnel) ist fertig und eingeplant. Zu Folge 30 und 31 noch keine Rückmeldung von Ali. Nicht neu bauen.
- **Der Tageslauf baut Folge 32 für 31.12. 16:57 (Titel B, Zahl oder Fakt), YouTube frühestens 02.01. 19:27.** Vorschlag: Viadukt von Millau, Titel B z. B. „A Whole Road, Pushed Across a Valley“ mit Zahl (Fakten prüfen, Alternativen im Ideen-Vorrat). Zuerst „Teile-Bibliothek“ in tools/howitwasbuilt/3d/README.md ansehen. Kein Tunnel und kein Kreideboden als Hauptbild, das hatte Folge 31.
- Vorlagen (Ali 23.12. 23:48: „kannst nehmen was du willst … nicht 1:1 kopieren“): freie 3D-Modelle nur ansehen und ausmessen, dann selbst mit Code bauen, aus mehreren Vorlagen, echten Maßen und eigenen Details. Nie eine fremde Datei oder Textur ins Video oder Repo. Suche: `tools/cars_compare/vorlagen/suche.py`, Übersicht: /mnt/project-files/bau-kanal/3d-vorlagen/.

## Aus Folge 30 und 31 gelernt
- Vorlage kopieren: `ep31/` (nicht ep30). Allgemeine Helfer in `ep31/teile.js`, Tunnel-Teile in `ep31/tunnel.js`, Standbilder mit `ep31/st5.sh` (12 Bilder in 20 s). `ton.py` aus ep31 nehmen, dort sitzen die Schläge genau.
- Vollrender: 2241 Bilder in 26 min mit 4 Prozessen. Nur `fr/` der betroffenen Bilder löschen, `render.js` überspringt fertige.
- Master mit crf 16 kodieren, dann `tools/upload/hochskalieren.py` (1440×2560, QUALITAET.md Punkt 13). Nie zwei ffmpeg auf dieselbe Datei.
- Vor dem Vollrender jede Szene am Anfang, in der Mitte und am ENDE ansehen, auch die Schilder: bei Kamerafahrten wandern sie in die Überschrift. Dazu 4 aufeinanderfolgende Bilder je Szene (springende Teile).
- Reihenfolge, die gut lief: Skript und Stimme, `timing.py`, alle Welten, 4 Runden Standbilder, Vollrender starten und währenddessen Ton und Notizen machen.
- **Stimme in 3 bis 4 kurzen Stücken aufnehmen** (nicht 75 s am Stück), Pegel je Satz messen und mit `ep28/pegel.py` angleichen. In langen Aufnahmen wird Gemini leiser und kann atemlos klingen, das hat Ali beim Autovergleich gestört.
- Vor dem Mischen `python3 tools/cars_compare/stimme_verlauf.py <aufnahme.wav>` laufen lassen (braucht praat-parselmouth, prüft Pegel, Tonhöhe, Tempo). Bei „DRIFT“ das Ende in kurzen Stücken neu aufnehmen. Folge 28 und 27: gleichmäßig. Folge 26 und 25 fallen durch, dort sinkt die Tonhöhe zum Ende (15 und 13 %), an ihren Posts nichts ohne Ali ändern.
- Stolperfallen und neue Bausteine: tools/howitwasbuilt/3d/README.md, Abschnitte ab Folge 28.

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
- **25.12.2026, 19:45:** Alle eingeplanten Posts sind auf 1440p getauscht (Datei `…_1440p.mp4` in shorts-videos, IDs, Zeiten und Titel unverändert). Die alten 1080p-Namen in den Tabellen oben nicht zurücktauschen (QUALITAET.md Punkt 13).
