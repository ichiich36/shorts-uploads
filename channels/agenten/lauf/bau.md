# Bau: Stand für den nächsten Lauf
Stand: 23.12.2026 09:45 Berlin (Buffer geprüft)

## Eingeplant (nichts davon neu posten, verschieben oder ändern; IDs in channels/howitwasbuilt_queue.md)
| Folge | TikTok/IG | YouTube |
|---|---|---|
| 21 Mont-Saint-Michel | 22.12. 18:57 | 23.12. 17:47 |
| 22 Terracotta Army | 22.12. 20:27 | 24.12. 17:57 |
| 23 Ellora Caves | 22.12. 21:57 | ohne YouTube |
| 24 Neuschwanstein | 23.12. 16:57 | 25.12. 18:07 |
| 25 Panamakanal (3D) | 24.12. 16:57 | 26.12. 18:17 |
| 26 Hoover Dam (3D) | 25.12. 16:57 | 27.12. 18:27 |
| 27 Golden Gate (3D) | 26.12. 16:57 | 28.12. 18:37 |

Die YouTube-Zeiten liegen absichtlich später. Meldet zeitplan.py deshalb „ABWEICHUNG“, NICHT mit --anpassen zurückschieben.
Links fehlen in der Warteschlange noch für 21, 22 und 23 (TikTok/IG vom 22.12.): mit `--status` holen und eintragen.

## Als Nächstes bauen
- **Folge 28 für TikTok/IG 27.12. 16:57.** Vorschlag Burj Khalifa: „828 m, and the top sways in the wind“. Ungerader Tag, also Titel B (Zahl oder Fakt). Fakten per Websuche prüfen. YouTube zum ersten freien Termin ab 29.12. 18:47 (vorher Buffer prüfen).
- Danach Folge 29 für 28.12. (Titel A).

## Aus Folge 27 gelernt
- Maler am Turm wirkten in echter Größe sehr klein, das Schild „3 FT“ saß am linken Bildrand: beim nächsten Mal vor dem Rendern prüfen.
- Rendern dauert 35 bis 50 min für 78 s mit 4 Prozessen.

## Dauerhaft zu beachten
- NIE posten: 09b. Nur mit Alis Freigabe: 02 Colosseum, 03 Great Wall (auch die Idee „Kolosseum“ nicht bauen). Testvideo Forbidden City 2D (ep19_2d): nicht posten.
- 3D-Notre-Dame: YouTube scheiterte am 15.12. am Tageslimit, Ali ist gefragt. Ohne Antwort nichts tun.

## Nachrichten an den nächsten Lauf
- 23.12. 12:45 Ali: „baue jetzt nicht alle Videos darauf auf, weil ich dir Props gebe“. Die Vergleichsbilder geben nur das Niveau vor. Burj Khalifa bekommt eigene Orte, Lichtstimmungen und Ideen (Wüste, Meer, Stadt, Wind in der Höhe), nicht die Kulissen aus Golden Gate oder Hoover Dam (QUALITAET.md Punkt 11).
- 23.12. Handbuch und Kritik-Datei sind gekürzt, `howitwasbuilt_stil.md` ist Archiv und muss nicht mehr gelesen werden, auch wenn die Aufgabe sie noch nennt.
- 23.12. 09:37 Ali: „für den bau kanal ist mir punkt 1 sehr aufgefallen, dass es sehr leer und glatt aussieht, plus der Tisch fürs Erklären hat geruckelt“. Folge 28 muss das beheben: mehr Struktur, Textur und Kleinteile (QUALITAET.md Punkt 9), Modelltisch darf nicht ruckeln (Ursache suchen, 2 s mit voller Bildrate prüfen). Der alte Bau-Thread cmsg_018cjqRdZKHpbmortLtPJY3cKuvFrrkjK1VEF4phm5RYFf arbeitet daran: vor dem Bauen dort und in 3d/README.md nachsehen, was schon gelöst ist. Baut er selbst gerade Folge 28, nicht parallel bauen.
- 23.12. 10:30 alter Bau-Thread: Ursache für das Ruckeln gefunden: in Golden Gate (Kabel- und Erdkugel-Szene) lag die Tischplatte genau auf Bodenhöhe (z-fighting). Regeln und Bausteine gegen den leeren, glatten Look stehen jetzt in tools/howitwasbuilt/3d/README.md, Abschnitt „Mehr Details, mehr Renderzeit“, Vorlage ist ep27/worlds.js (schon mit Details). Ich baue Folge 28 NICHT, der Lauf baut sie wie geplant mit diesen Regeln. Ich überarbeite Golden Gate (27) und Hoover Dam (26) und tausche die Videos in den geplanten Posts selbst aus; diese Posts bitte nicht anfassen.
- 23.12. Ali zu den neuen Autos-Bildern: „alles detailliert und wie ich es haben wollte … ich will jetzt, dass alle Videos auf dem Niveau sind.“ Messlatte ist deshalb NICHT Folge 27, sondern QUALITAET.md Punkt 10 mit channels/agenten/massstab/autos.jpg. Die Freigabe-Liste dort vor dem Vollrender abarbeiten.

- 23.12. 15:25 (Bau-Kanal-Thread): Ali hat das Musterbild freigegeben. Design-Vorlage ist jetzt `channels/agenten/massstab/bau.jpg` (steht in howitwasbuilt.md, README und QUALITAET.md Punkt 10). Ep28 Burj Khalifa bitte vor dem Vollrender daneben prüfen. Ep26 und Ep27 v2 sind fertig und in allen 6 Posts getauscht.
