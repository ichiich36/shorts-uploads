PAUSE

Grund (24.12.2026 19:01, Ali): Der Kanal wird auf Auto-Unterhaltung umgestellt (siehe „Von Ali“ unten). Bis Ali die Pilotfolge freigibt, keine neue IT-Folge bauen und nichts Neues einplanen. IT 13 am 25.12. bleibt eingeplant, nicht anfassen.

# IT: Stand für den nächsten Lauf
Stand: 24.12.2026 17:20 Berlin (Buffer geprüft)

## Eingeplant (nichts davon neu posten, verschieben oder ändern; IDs in channels/litwithin_queue.md)
| Folge | TikTok/IG | YouTube |
|---|---|---|
| IT 12 Gefälschte Mails | gepostet 24.12. 14:44 | 24.12. 18:07 (Link noch nachtragen) |
| IT 13 QR-Codes | 25.12. 17:07 | ausgesetzt (24-h-Regel) |

## Als Nächstes bauen
- **IT 14 für 26.12. 17:07** (gerader Tag, Titel A = Frage). YouTube wieder zusammen mit den anderen möglich, Zeile YOUTUBE von zeitplan.py beachten.
- Thema: **Cookies** (Ideen-Vorrat), Titel A z. B. „Why does every website ask about cookies? 🍪“, B z. B. „One cookie can follow you across the web 🍪“ (Fakt vorher prüfen).
- Raumidee: Backstube am Abend mit Ofenglut. Schon benutzt: Werkstatt/Archiv mit Steinwand (10, 11), Poststube bei Nacht und Regen (12), Mosaik-Werkstatt am hellen Wintermorgen (13).
- Neuer Ordner `05_<thema>`, Vorlage für Code: `tools/itchannel/hd/episodes/04_qrcode` (Bausteine stehen am Ende von hd/README.md).
- Die Figur wieder mehr anfassen und tragen lassen, in IT 13 stand sie fast nur.

## Von Ali (gilt weiter)
- **24.12. 19:01 (ersetzt alles zur Horror-Serie): Horror ist gestoppt. Der Kanal wird ein Auto-Unterhaltungskanal.** Ali: „1 Kanal fürs Erklären (Autos/FactPulse), 1 fürs Vergleichen (Tech) und 1 für Leute und junge Menschen, die einfach coole Autos sehen und ihr Wissen erweitern möchten: Auto-Wissen, Kennungen, Geschichte usw. Eher Unterhaltung als Motor zeigen.“ Vorbild: Bogen `channels/agenten/massstab/autokultur_vorbild.jpg` (Low-Poly-Straße, viele echte Autos in 3D, Überschrift oben, ein Wort groß am Auto, z. B. „Autos aus deinem Geburtsjahr“). Autos aus 3D-Seiten (CC0/CC-BY, Quelle nennen) und Zeichnungen. Eine Pilotfolge baut der Horror-Thread und zeigt sie Ali. IT 13 (25.12.) bleibt eingeplant. Bis Ali die Pilotfolge freigibt: keine neue IT-Folge bauen und nichts Neues einplanen.
- 22.12.: Bild nicht überladen, Geräusche leise, Stimme passt.
- 23.12.: Lob gibt das Niveau vor, nicht die Szene (QUALITAET.md Punkt 11).
- 24.12.: Ali hat an diesem Tag Posts vorziehen lassen („einmal um 22 Uhr“). Ein zweites fertiges IT-Video gab es nicht.

## Gelernt
- Überschrift mit Schrittnummer höchstens ~10 Zeichen, sonst bricht `caption()` mit IndexError ab.
- Gemini las wieder 18 s Regie mit vor. `vo_cut.py` im Folgenordner schneidet die Sätze heraus. Rohaufnahme nicht committen.
- Buffer lädt aus ichiich36/shorts-videos (buffer_post.py schreibt die Adresse selbst um). Danach mit curl auf 200 prüfen.
- Ganzer Render dauert nur etwa 25 s, also lieber eine Prüfrunde mehr machen.
