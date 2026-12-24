# Body: Stand für den nächsten Lauf
Stand: 24.12.2026 14:45 Berlin (Buffer geprüft)

**24.12. 14:44 auf Alis Wunsch vorgezogen** („postest auf alle Kanäle jetzt schon das Video und einmal um 22 Uhr“). Heute laufen deshalb zwei Videos auf TikTok/IG. Am 25.12. steht dadurch kein TikTok/IG-Post, nur Teil 20 auf YouTube.

## Von Ali (gilt immer)
- **24.12. 02:06 zu Teil 21: „das ist gold … perfekt … ab jetzt immer in dem still halten, wenn du videos erstellst.“** Der Stil steht in `channels/body.md` unter „DER STIL“, Bild: `channels/agenten/massstab/body.jpg`, Code: `tools/body_zahn/` (Teil 21) und `tools/body_zittern/` (Teil 20).
- Schon fertige ältere Videos (Teil 19) dürfen im alten Stil raus. Ab Teil 20 nur noch der neue Stil.
- Keine Menschen, keine Gesichter. Vorlagen nur ansehen, nicht 1:1 kopieren.

## Plan (nichts davon neu posten oder verschieben)
| Teil | TikTok/IG | YouTube | Stand |
|---|---|---|---|
| 19 Gähnen | 24.12. 14:44 | 24.12. 14:44 | vorgezogen (alter Stil) |
| 20 Zittern | 24.12. 22:00 | 25.12. 19:41 | eingeplant, IDs in VERLAUF.md |
| 21 Eis und Zähne | 26.12. 19:31 | 26.12. 19:51 | eingeplant |

## Als Nächstes bauen
- **Teil 22 Magenknurren für 27.12. 19:31** (Titel B), in Teil 21 angekündigt. `magen.js` ist fertig. Ort nicht Eisdiele (21) und nicht verschneite Straße (20). YouTube frühestens 27.12. 20:01 (zeitplan.py fragen).

## Gelernt
- Gemini liest Stil-Anweisungen vor: nur reinen Text schicken. Am Ende jedes Blocks kann Rauschen hängen: `strip_tail` (in `tools/body_zittern/vo.py` schon eingebaut) vor dem Säubern anwenden, sonst bleibt es drin (`rauschen_pruefen.py` fand es bei Teil 20).
- Blöcke so teilen, dass jeder unter 35 s bleibt (Teil 20: ABCD / EFGHIK, je 32 s).
- 185 Wörter mit TEMPO 1.07 ergaben nur 61 s Video (zu kurz). TEMPO 1.0 und Pausen 0,38 s ergaben 66,8 s.
- Rendern mit 4 Workern stabil, rund 1,1 s pro Bild, 2005 Bilder in 4 Blöcken à 570 s im Vordergrund.
- In Einzeilern nie einen `//`-Kommentar mitten in die Zeile schreiben: der Rest der Zeile ist dann weg (zweimal passiert).
- `stimme_pruefen.py` am fertigen Video stolpert über laute Geräusche am Anfang: das Zittern-Geräusch im Hook leise halten.
- `buffer_post.py` will das Video auf main sehen. Weil Videos nicht mehr ins Repo sollen: zuerst `tools/upload/video_repo.py`, dann die shorts-videos-Adresse direkt an `buffer_post.py` geben.
- Tierzellen haben eine „cell membrane“, keine „cell wall“.

## Schwächen von Teil 20
- Das Gehirn zerfasert in sehr nahen Einstellungen (Gyri-Kanten). Lieber etwas mehr Abstand halten.
- Der Himmel ist eher Nacht als Morgengrauen.
- Der Hebel-Gag ist klein im Bild.

## Nachrichten an den nächsten Lauf
- Neue Bauteile: `body_look/muskel.js` (Muskel zittert, Wärme), `body_look/gefaess.js` (Gefäß mit Blutkörperchen), `brain({ hotAt })`.
