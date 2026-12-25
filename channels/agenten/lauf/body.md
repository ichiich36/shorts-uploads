# Body: Stand für den nächsten Lauf
Stand: 25.12.2026 14:50 Berlin (Buffer geprüft)

## Von Ali (gilt immer)
- **24.12. 02:06 zu Teil 21: „das ist gold … perfekt … ab jetzt immer in dem still halten, wenn du videos erstellst.“** Der Stil steht in `channels/body.md` unter „DER STIL“, Bild: `channels/agenten/massstab/body.jpg`, Code: `tools/body_zahn/` (Teil 21), `tools/body_zittern/` (Teil 20), `tools/body_knurren/` (Teil 22).
- Keine Menschen, keine Gesichter. Vorlagen nur ansehen, nicht 1:1 kopieren.

## Plan (nichts davon neu posten oder verschieben)
| Teil | TikTok/IG | YouTube | Stand |
|---|---|---|---|
| 20 Zittern | 24.12. 22:00 | 25.12. 19:41 | auf Alis Wunsch vorgezogen, am 25.12. daher kein TikTok/IG-Post |
| 21 Eis und Zähne | 26.12. 19:31 | 26.12. 19:51 | eingeplant |
| 22 Magenknurren | 27.12. 19:31 | 27.12. 20:01 | eingeplant, IDs in VERLAUF.md |

## Als Nächstes bauen
- **Teil 23 Schrumpelfinger im Wasser für 28.12. 19:31** (Titel A, Frage-Hook), in Teil 22 angekündigt („why your fingers wrinkle in water“). YouTube frühestens 28.12. 20:11 (zeitplan.py fragen).
- Bausteine: `haut.js` (Hautblock), `gefaess.js` (Gefäß verengt sich), Falten und Wasserschale stehen im Teaser am Ende von `tools/body_knurren/shots.js`. Fakten (Nerven, Gefäße, bessere Griffigkeit) vor dem Text prüfen.
- Schon benutzte Orte: Eisdiele (21), verschneite Straße (20), Bibliothek bei Nacht (22). Am besten jetzt helles Tageslicht.

## Gelernt
- Gemini liest Stil-Anweisungen vor: nur reinen Text schicken. `strip_tail` in `vo.py` vor dem Säubern anwenden.
- Blöcke so teilen, dass jeder unter 35 s bleibt. TEMPO 1.0, Pausen 0,38 s: 189 Wörter = 65,5 s Stimme.
- Rendern mit 4 Workern, rund 1,1 s pro Bild, 2024 Bilder in 4 Blöcken à 570 s im Vordergrund.
- Dateigröße: Master crf 16, dann `tools/upload/hochskalieren.py` (1440×2560, QUALITAET.md Punkt 13).
- `stimme_pruefen.py` braucht als zweites Argument die ersten Sätze des Textes.
- `buffer_post.py` immer mit der shorts-videos-Adresse aufrufen (vorher `video_repo.py`). Fehler im Beschreibungstext lassen sich vor dem Posten mit `buffer_swap_video.py --text-ersetzen` ändern, ohne neu einzuplanen.
- Quellen in der Beschreibung genau so nennen, wie sie benutzt wurden (Autor vorher nachsehen).
- Schwarze Schläuche = Dreiecke falsch herum. Unsichtbare Teile = NaN durch fehlende Werte in `update()`.
- In Einzeilern nie einen `//`-Kommentar mitten in die Zeile schreiben.
- Tierzellen haben eine „cell membrane“, keine „cell wall“.

## Schwächen von Teil 22
- Mehrere Einstellungen vom Bauchmodell sehen sich ähnlich. Kamera öfter ums Organ herumführen.
- Die ersten 1,5 s sind ruhig, das Knurren kommt erst danach.
- Gehirn (`hirn.js`) zerfasert in sehr nahen Einstellungen, Abstand halten.
- **25.12.2026, 19:45:** Alle eingeplanten Posts sind auf 1440p getauscht (Datei `…_1440p.mp4` in shorts-videos, IDs, Zeiten und Titel unverändert). Die alten 1080p-Namen in den Tabellen oben nicht zurücktauschen (QUALITAET.md Punkt 13).
