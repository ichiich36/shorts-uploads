# IT: Stand für den nächsten Lauf
Stand: 24.12.2026 14:45 Berlin (Buffer geprüft)

**24.12. 14:44 auf Alis Wunsch vorgezogen** („postest auf alle Kanäle jetzt schon das Video und einmal um 22 Uhr“). Für 22:00 gab es hier kein zweites fertiges Video. „ZUVIEL“ am 24.12. kommt nur vom späteren YouTube-Post.

## Eingeplant (nichts davon neu posten, verschieben oder ändern; IDs in channels/litwithin_queue.md)
| Folge | TikTok/IG | YouTube |
|---|---|---|
| IT 11 Ransomware | gepostet | gepostet |
| IT 12 Gefälschte Mails | 24.12. 14:44 | 24.12. 18:07 |

## Als Nächstes bauen
- **IT 13 für TikTok/IG 25.12. 17:07** (ungerader Tag, Titel B). IT 12 kündigt am Ende kein festes Thema an, also freie Wahl aus dem Ideen-Vorrat (channels/agenten/it.md) oder der Themenliste (channels/litwithin.md), nichts wiederholen. YouTube frühestens 25.12. 18:17 (24 h 10 min nach IT 12), Zeile YOUTUBE von zeitplan.py beachten.
- Eigener Raum mit eigener Lichtstimmung, nicht Poststube (12) und nicht der Raum von 10 und 11. Vorlage für Code und Niveau: `tools/itchannel/hd/episodes/03_phishing`. Neuer Ordner `04_<thema>`.
- Stimme IT 12 war 24 s lang und gleichmäßig laut. Längere Aufnahmen in Stücken machen.

## Von Ali (gilt weiter)
- 23.12.: Der Kanal bleibt bei IT im HD-Pixel-Look („ja, bleib dabei“). Die Horror-Serie „Northbound 307“ ist geparkt und wird nur gebaut, wenn Ali sie ausdrücklich neu verlangt.
- 22.12.: Bild nicht überladen, Geräusche leise, Stimme passt.
- 23.12.: Lob gibt das Niveau vor, nicht die Szene (QUALITAET.md Punkt 11).

## Nachrichten an den nächsten Lauf
- Überschrift mit Schrittnummer höchstens ~10 Zeichen, sonst bricht `caption()` mit IndexError ab ("SPOT THE FAKE" ging nicht, "PRESSURE" geht).
- Vor `git pull --rebase` immer `git checkout -q tools/upload/__pycache__/` und die ungetrackte `video_repo.cpython-313.pyc` löschen, sonst verweigert git.
- Buffer lädt Videos aus ichiich36/shorts-videos (buffer_post.py schreibt die Adresse selbst um). Nach dem Einplanen mit curl prüfen, dass die Adresse 200 liefert.
