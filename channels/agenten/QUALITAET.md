# Qualitäts-Standard für alle Kanal-Agenten (Ali 18.12.2026: „Mache alles 100x besser. Du hast die Erlaubnis, alles zu machen.“)

Gilt für jedes Video, jeden Titel und jede Idee. Der tägliche Lauf arbeitet diese Liste **vor dem Hochladen** ab. Wenn ein Punkt nicht erfüllt ist, wird nachgebessert, höchstens 2 Runden (für das Bild gilt Punkt 10). Danach wird trotzdem gepostet und der Mangel im Arbeitsblatt unter „Offene Mängel“ notiert.
Der Look, die Stimme und das Format jedes Kanals bleiben wie im Handbuch. Diese Liste macht nur die Ausführung besser.

## 1. Hook (0 bis 1,5 s)
- Das erste Bild zeigt sofort das Spannendste: das Ergebnis, das Rätsel oder den Moment, kurz bevor es schiefgeht. Kein Logo-Intro, kein langsamer Einstieg.
- Der Text auf dem Bild sagt in höchstens 6 Wörtern, warum man bleiben soll.
- Der erste gesprochene Satz ist eine Frage oder eine überraschende Zahl. Er passt zur Titel-Variante A oder B.

## 2. Tempo und Bild
- Spätestens alle 2 bis 3 Sekunden passiert etwas Neues: ein Schnitt, ein Zoom, ein neues Element oder eine Bewegung. Kein Standbild länger als 3 s.
- Text liegt in der sicheren Zone: oben 15 % frei, unten 20 % frei, rechts 15 % frei, weil dort die Knöpfe der Apps liegen.
- Untertitel sind groß (mindestens 6 % der Bildhöhe) und haben Kontur oder Schatten. Pro Einblendung stehen höchstens 2 Zeilen.
- Das Video ist postfertig in 1440×2560 (Punkt 13), gestochen scharf und hat keine leeren oder schwarzen Frames.

## 3. Ton
- Die Stimme ist klar. Die Musik liegt deutlich darunter, etwa 15 bis 18 dB leiser als die Stimme.
- **Pflicht vor dem Rendern und noch einmal am fertigen Video (seit 23.12.2026):** `python3 tools/stimme_pruefen.py <Datei> "<erste 2 bis 3 Sätze>"`. Die Aufnahme muss mit dem ersten Wort des Textes beginnen. KI-Stimmen lesen manchmal die Regieanweisung mit vor („Audio profile: confident …“), das ist in Teil 26 bei Autos bis ins fertige Video durchgerutscht. Bei FEHLER nie posten: Anfang abschneiden, `align.py` neu, neu prüfen. Nie die Pausen kürzen oder das Tempo erhöhen, nur weil eine Aufnahme zu lang ist, ohne vorher zu prüfen, ob zu viel darin gesprochen wird.
- **Pflicht vor dem Mischen und noch einmal am fertigen Video (seit 23.12.2026):** `python3 tools/rauschen_pruefen.py <Stimme>`. KI-Stimmen hängen manchmal ein kurzes lautes Rauschen ans Ende (Autos Teil 27). Bei FEHLER in der Stimme nie posten: Ende mit `strip_tail()` aus `tools/cars_fogin/vo.py` abschneiden, neu mischen, neu prüfen. Meldet nur das fertige Video einen Fehler: nachsehen, ob dort ein gewollter lauter Effekt sitzt.
- **Mehrere Sprecher (seit 24.12.2026):** Wer pro Sprecher eine eigene Aufnahme macht, hat den Rauschstoß am Ende jeder Aufnahme, also im letzten Satz jedes Sprechers. `strip_tail()` auf jede Rohaufnahme anwenden, bevor geschnitten wird, und danach jeden geschnittenen Satz einzeln mit `tools/rauschen_pruefen.py` prüfen (Beispiel: tools/horror/northbound307/cut.py).
- **KI-Stimme in kurzen Stücken aufnehmen (seit 23.12.2026, Alis Hinweis: "würde kein Luft bekommen"):** Höchstens etwa 35 bis 40 Sekunden je Aufruf, Schnitt nur an Satzenden, danach die Pegel der Stücke angleichen und etwa 0,6 s Pause dazwischen. In einem langen Aufruf wird die Gemini-Stimme nach rund 50 Sekunden leiser und gepresster; Google empfiehlt selbst, lange Texte zu teilen. Vorlage: `tools/cars_compare/stimme_gemini.py`. Danach Pflicht: `python3 tools/cars_compare/stimme_verlauf.py <Stimme.wav>` muss "gleichmaessig" melden. Auf genug Satzpausen achten (mindestens alle 5 Sekunden eine ab 0,25 s).
- Übergänge haben Soundeffekte. Am Anfang und am Ende gibt es keine Stille.

## 4. Inhalt
- Jede Zahl und jeder Fakt ist geprüft. Die Quelle steht in VERLAUF.md, mit einer Zeile pro Video.
- Jedes Video hat genau eine Kernaussage. Was nicht dazu passt, fliegt raus.
- Länge wie im Handbuch des Kanals (das Kanalformat geht vor). Das Ende führt in den Anfang zurück (Loop) oder endet mit einer Frage an die Zuschauer.

## 5. Titel, Text, Teil-Nummer
- Der Titel hat höchstens 60 Zeichen und folgt dem Titel-Test im Arbeitsblatt (A an geraden Tagen, B an ungeraden).
- Der Post-Text besteht aus 1 Satz Neugier, 1 Frage an die Zuschauer, „Part N of <Serie>“ bei Serien und 3 bis 5 Hashtags.
- Die Teil-Nummern laufen der Reihe nach. Vor dem Einplanen wird geprüft, dass in Buffer keine Nummer übersprungen oder vertauscht ist.

## 6. Selbst-Check vor dem Hochladen
- Mit ffmpeg werden Standbilder bei 0 s, 1 s, in der Mitte und am Ende gezogen und angesehen. Sie werden gegen die Punkte 1, 2 und 5 geprüft.
- Mit `ffprobe` werden Länge und Tonspur geprüft, mit `python3 tools/upload/hochskalieren.py --pruefen <Datei>` Auflösung, Größe und Bitrate (Punkt 13).
- Im Arbeitsblatt kommt in die Zeile „Letzte Videos“ ein Satz: was diesmal besser war als beim letzten Video.

## 7. YouTube-Limit (Ali 22.12.2026: „Beides“)
- YouTube lässt derzeit nur 1 Upload in 24 Stunden pro Kanal zu. Der neue YouTube-Post muss mindestens 24 h + 10 min nach dem letzten YouTube-Post (gesendet oder eingeplant) liegen. YouTube wird dafür getrennt eingeplant (`--networks youtube`), TikTok und Instagram bleiben auf der festen Zeit.
- Die YouTube-Zeit wandert dadurch jeden Tag 10 Minuten nach hinten. **Läge sie mehr als 60 Minuten nach TikTok/Instagram, fällt YouTube an diesem Tag aus** (nur `--networks tiktok,instagram`). Am Tag danach geht YouTube wieder zusammen mit den anderen raus, und das Wandern beginnt von vorn.
- Rechnen lässt sich das mit `tools/zeitplan.py` (`yt_hint`: „wie die anderen“, „getrennt posten … --due-at …“ oder „heute aussetzen“). Vorher prüfen mit `python3 tools/agenten/post_kontrolle.py --tage 2`.
- Sobald Ali die YouTube-Kanäle verifiziert hat (youtube.com/verify), gilt wieder die feste Zeit. Das trägt der Agent dann hier ein.

## 8. Ideen
- Jede Idee im Vorrat hat einen Hook-Satz, einen Titelvorschlag und ein „Warum jetzt“, also Kommentar, Trend oder eigene Zahlen.
- Was in der Wochenrunde unter den Top 3 war, wird als Serie fortgesetzt, mit mindestens 2 Folge-Ideen im Vorrat.
- Was unter den Flop 3 war, bekommt eine Zeile „Warum geflopt“ in den Wochen-Erkenntnissen.

## 9. Mehr Renderzeit, mehr Details (Ali 23.12.2026: „mehr Details und mehr Struktur und Textur reinbringen“)
Gilt für alle Kanäle. Der Look jedes Kanals bleibt, er wird nur reicher.
- **Rendern ist das A und O (Ali 23.12.2026 23:03):** „lass dir einfach fürs rendern mehr zeit. wie gesagt, rendern ist das a und o. schreib da mehr rein und code mehr und rendere länger … rendern, rendern, rendern, und schreiben und coden damit es gut aussieht.“ Das heißt für jede Folge:
  - **Mehr Code ins Modell:** Das Hauptmotiv nach Fotos und echten Maßen aus vielen einzelnen Teilen bauen. Neben Fotos aus gleicher Blickrichtung halten (vorne, Seite, schräg): Umriss, Proportionen und typische Merkmale müssen passen, bis man es sofort erkennt.
  - **Mehr Code in Material, Licht und Umgebung:** eigene Texturen, Rauheit, Kanten, Spiegelungen, Schatten, Kleinteile. Auch der Hintergrund wird gebaut und nicht angedeutet.
  - **Länger rendern:** Renderqualität (Kantenglättung, Schattenauflösung, Licht-Samples, soweit der Renderer das kann) lieber eine Stufe höher als schneller fertig.
- **Zeit:** siehe Punkt 12. Nie Details, Texturen, Schatten oder Auflösung streichen, um schneller fertig zu sein.
- **Keine glatten, leeren Flächen:** Jede große Fläche hat sichtbare Struktur (Maserung, Körnung, Fugen, Kratzer, Schmutz, Gebrauchsspuren), leichte Farbunterschiede und passende Glanz- oder Rauheitsunterschiede.
- **Keine leeren Räume:** Vordergrund, Mitte und Hintergrund sind gefüllt. Mindestens drei passende Kleinteile pro Szene (Werkzeug, Material, Pflanzen, Leitungen, Schrauben), die zum gesprochenen Satz oder Ort gehören und nicht vom Hauptmotiv ablenken.
- **Bauteile echt aufbauen:** Kanten gefast, Teile mit Fugen, Schrauben, Nähten und Dicke statt glatter Grundkörper. In Nahaufnahmen eine Stufe feiner als in der Totale.
- **Licht:** weiche Schatten, Kontaktschatten unter allem, was steht, dazu Lichtstimmung und etwas Luft (Staub, Dunst), wo es passt.
- **Ruhig bleiben:** Nichts ruckelt, flimmert oder springt, auch nicht Tisch, Boden und Hintergrund. Vor dem Vollrender 1 bis 2 Sekunden aus einer bewegten Szene mit voller Bildrate rendern und Bild für Bild ansehen.
- **Prüfen:** Standbilder in voller Größe neben die letzte Folge legen. Wirkt eine Fläche glatt oder eine Ecke leer, vor dem Vollrender nachbessern.
- **Gespart wird nur beim Lesen, Suchen und Nachschauen** (AGENTEN.md „Sparsam arbeiten“), nie an Code für Modelle und Szenen, an Details oder an Renderzeit. Fertige Bausteine sind der Startpunkt und werden in jeder Folge verfeinert, die bessere Fassung kommt zurück in den Werkzeug-Ordner.

## 10. Maßstab für jedes neue Video (Ali 23.12.2026: „alles detailliert und wie ich es haben wollte … ich will jetzt, dass alle Videos auf dem Niveau sind“)
Gilt für alle Kanäle, ohne dass Ali es noch einmal sagen muss. Vergleichsbild: `channels/agenten/massstab/autos.jpg`. Gemeint ist nur der Grad an Details, Licht und Sorgfalt. Der Look kommt vom Kanal, **die Szene denkt sich jede Folge neu aus (Punkt 11)**.
- **Eigenes Vergleichsbild je Kanal (Ali 23.12.2026):** Jeder Kanal erstellt im eigenen Look ein Bild aus 4 Standbildern (Totale, Hauptmotiv, Nahaufnahme, Umgebung) und zeigt es Ali. Erst nach Alis Go kommt es als `channels/agenten/massstab/<kanal>.jpg` ins Repo und wird im Handbuch des Kanals als Design-Vorlage eingetragen. Danach hat jedes neue Video dieses Kanals mindestens dieses Niveau, aber eine eigene Szene. Bis dahin gilt `autos.jpg` für den Grad an Details.
- **Freigegeben:** Autos (`autos.jpg`, Ali 23.12.2026), IT (`it.jpg`, Phishing-Poststube, Ali 23.12.2026), Flugzeug (`flugzeug.jpg`, Vorfeld, Ali 23.12.2026), Tech (`tech.jpg`, Filmstudio, Ali 23.12.2026 „perfekt. sieht super aus.“), Bau (`bau.jpg`, Golden Gate v2, Ali 23.12.2026 „sieht gut aus. kannst so übernehmen.“), Body (`body.jpg`, Teil 21, Ali 24.12.2026 „das ist gold … perfekt“).
- **Vor dem Bauen** das Vergleichsbild ansehen, dazu Fotos oder Maße des echten Gegenstands suchen. Hauptmotiv mit echten Maßen und Proportionen bauen.
- **So arbeiten:** Standbild rendern, in voller Größe ansehen, die drei schwächsten Stellen aufschreiben, beheben, neu rendern. Für das Bild gelten dabei mindestens 3 Runden, bei Bedarf bis 6 (nicht die 2 Runden von oben), solange der Posting-Termin sicher bleibt. Jede Einstellung mindestens einmal groß ansehen, Nahaufnahmen zweimal.
- **Hauptmotiv:** Teile passen sauber ineinander (Lampen, Fugen, Griffe), nichts schwebt, steckt ineinander oder sieht aufgeklebt aus. Glas, Metall, Lack, Gummi und Stoff sind klar zu unterscheiden.
- **Umgebung:** genauso sorgfältig wie das Hauptmotiv, mit Struktur am Boden, an Wänden und Dächern.
- **Fertig ist es erst,** wenn das Standbild neben dem Vergleichsbild nicht leerer oder glatter wirkt. Fehlt am Ende etwas, kommt es unter „Offene Mängel“ und wird in der nächsten Folge zuerst behoben.
- **Verbesserte Bausteine** kommen in den Werkzeug-Ordner des Kanals, damit die nächste Folge auf diesem Stand anfängt und nicht wieder von vorn.

### Je Kanal: Bild ansehen und diese Lücken schließen (Bilder in `channels/agenten/massstab/`)
| Kanal | Bild | Was gut ist und bleibt | Was bis zum Niveau von `autos.jpg` fehlt |
|---|---|---|---|
| Autos | `autos.jpg` | Limousine, Dummy, Straße | Gleiche Sorgfalt auch in Nahaufnahmen und in der Werkstatt |
| Tech | `tech.jpg` (Filmstudio, Civic-Folge) | Kulissen, Dummies mit eigenen Aufgaben, Motor am Kran, gefüllter Vordergrund | Immer im Filmstudio; je Folge neue Kulisse im Hintergrund (Wand oder Leinwand) und neue Aufgaben, Boden unter dem Motor nicht leer lassen |
| IT | `it.jpg` (Musterbild Phishing-Poststube, freigegeben 23.12.) | Neuer Raum je Folge, viele Requisiten, Nachtlicht mit Regen + warmer Lampe, Nahaufnahme mit feinen Details | Jede Folge auf diesem Niveau: eigener Raum, eigene Lichtstimmung, Boden vorne gefüllt |
| Body | `body.jpg` (Teil 21 Eis und Zähne, freigegeben 24.12.: „das ist gold … ab jetzt immer in dem still halten“) | Aufgeschnittene Organe in 3D, Reise bis in die Zellen, echter Ort als Bühne | Jede Folge mindestens so; neuer Ort, neues Organ, neues Licht. Fester Stil steht in `channels/body.md` |
| Bau | `bau-zu-leer.jpg` = **so nicht mehr** | Aufbau, Schnitt in Rot, Schrift | Wiese, Wasser, Beton und Tisch sind glatt und leer: Struktur, Pflanzen, Boote, Arbeiter, Werkzeug (3d/README.md „Mehr Details“) |
| Flugzeug | `flugzeug.jpg` (freigegeben 23.12.); `flugzeug-zu-leer.jpg` = **so nicht mehr** | Heller Tag, Lackierung, Fahrwerk, Geräte in echter Größe | Rumpf mit Blechfugen, Nieten, Türen, Klappen, Schmutz; Landschaft und Wolken mit Struktur; keine Einstellung nur mit Himmel; spielt die Szene am Flughafen, dann mit Fahrzeugen, Markierungen und Personal |

### Freigabe vor dem Einplanen (Pflicht, auch für frische Läufe)
1. Vor dem Vollrender ein Prüfbild bauen: 6 Standbilder der neuen Folge oben, das Bild des Kanals und `autos.jpg` darunter. Ansehen.
2. Für jedes der 6 Standbilder ja oder nein: Hat jede große Fläche Struktur? Sind Vordergrund und Hintergrund gefüllt? Ist das Hauptmotiv aus richtigen Teilen gebaut? Stimmen Maße und Schatten?
3. Bei einem Nein nachbessern (Runden wie oben). Erst dann voll rendern.
4. In der Nachricht an Ali das Prüfbild (nur die 6 neuen Standbilder) anhängen und die schwächste Stelle ehrlich nennen.
5. Ist die neue Folge besser als das Bild des Kanals, das Bild durch die 6 neuen Standbilder ersetzen. So steigt der Maßstab, und „zu-leer“-Bilder verschwinden.

Sparen darf ein Lauf beim Verlauf und beim Suchen, nie bei diesen Prüfrunden am Bild.

## 11. Abwechslung: Lob gibt das Niveau vor, nicht die Szene (Ali 23.12.2026)
Ali: „baue jetzt nicht alle Videos darauf auf, weil ich dir Props gebe … wenn ich etwas als gut beschreibe, du es dann mit dem Gedanken nimmst: ‚ah, er findet es gut, ich baue die Videos nur noch in der Richtung oder behalte den Hintergrund für immer‘ … kannst weiterhin so kreativ sein, die Freiheit hast du.“
- **Lob und Vergleichsbilder legen nur fest, wie gut es sein muss:** Details, Licht, Textur, Sorgfalt. Sie legen nie Ort, Hintergrund, Tageszeit, Wetter, Kamera, Requisiten oder Gag fest. Die Schneenacht mit Mond in `autos.jpg` ist ein Beispiel, kein Standard-Hintergrund. Dasselbe gilt für Poststube, Vorfeld und Hautschnitt.
- **Ausnahme Autovergleiche (Tech, Ali 23.12.2026: „alle Videos sollte so gedreht werden. in dem Filmset“):** Das Filmstudio ist dort der feste Drehort für jedes Video. „Ort neu“ gilt hier nicht, es wechseln nur die Kulissen im Hintergrund (Wand oder Leinwand), dazu Licht, Kamera und Aufgaben der Dummies. BMW 3er und Mini bleiben, wie sie sind.
- **Fest bleibt nur, was Ali ausdrücklich als Regel gesagt hat:** Stimme, Format und Länge, der Stil des Kanals (z. B. Bau als Museumsmodell, IT als HD-Pixel, Flugzeug im Hellen), das Auto ohne Marke, die Crashtest-Dummies, die Karte beim Bau.
- **Vor dem Bauen** die letzten 3 Folgen des Kanals ansehen und bewusst anders wählen: Ort und Hintergrund neu, dazu mindestens zwei von Tageszeit, Wetter oder Jahreszeit, Lichtstimmung, Kameraidee, Einstieg, Gag. Es muss zum Thema passen, nicht zufällig sein.
- **Bausteine wiederverwenden ist richtig, ganze Kulissen nicht.** Auto, Figur, Material und Werkzeug ja. Dieselbe Straße, derselbe Raum oder dasselbe Vorfeld wie in der letzten Folge nein, außer der Inhalt verlangt es.
- **Gags nicht wiederholen.** Ein gelobter Gag (Nachteule als Lampenhalter) zeigt die Art von Humor, die Ali mag. Die nächste Folge braucht eine neue Idee dieser Art.
- **Kommt neues Lob:** im Handbuch notieren, *was daran* gut war (z. B. „Mondlicht und Schnee wirken echt“), nie „ab jetzt immer so“, wenn Ali das nicht gesagt hat.
- **Im Arbeitsblatt** unter „Letzte Videos“ Ort und Lichtstimmung der Folge dazuschreiben, damit der nächste Lauf sie nicht wiederholt.

## 12. Zeit ist kein Problem (Ali 25.12.2026, geht vor älteren Zeitangaben in Handbüchern und Aufgabentexten)
Ali: „Lass dir allgemein für alle Kanäle richtig viel Zeit fürs Rendern … ich habe auch keine Eile. Du musst auch nicht die Pläne fest einhalten … Fang von mir aus schon um 8 Uhr morgens an … hast es dann einfach auf Lager.“
- **Renderzeit:** 3 bis 5 Stunden für den Vollrender sind in Ordnung, bei Bedarf mehr. Alte Grenzen („bis 2 Stunden“, „30–60 min“) gelten nicht mehr.
- **Die Zeit muss man im Bild sehen.** Vor dem Vollrender an 2 bis 3 Standbildern vergleichen, was am meisten bringt, und das einschalten: direkt in höherer Auflösung rendern (Zielgröße 1440×2560 statt nur hochskalieren), mehr Kantenglättung, Schattenkarten 4096 und größer, vorberechnetes weiches Licht (Beispiel: `tools/autokultur/duell/cycles/`), Bewegungsunschärfe aus mehreren Zwischenbildern, dichtere Modelle und schärfere Texturen in Nahaufnahmen. Bringt eine Stufe sichtbar nichts, weglassen.
- **Zeit je Bild vorher messen** (10 Bilder aus der schwersten Szene) und hochrechnen. Der Renderer muss nach einem Abbruch weitermachen und fertige Bilder überspringen.
- **Fehler nachrendern:** Nach dem Vollrender das Raster ansehen und jede schwache Einstellung verbessern und neu rendern, statt sie nur unter „Offene Mängel“ zu notieren.
- **Qualität vor Termin:** Ist eine Folge zur Postzeit nicht gut genug, fertig machen und später am Tag oder am nächsten Tag zur üblichen Uhrzeit posten. Nichts Halbfertiges posten. Reicht ein Lauf nicht, Zwischenstand committen und in `lauf/<kanal>.md` eintragen, der nächste Lauf macht weiter. Bereits eingeplante Posts bleiben, wo sie sind.
- **Vorrat:** Ziel sind 2 bis 3 fertige, eingeplante Folgen je Kanal. Ist morgen schon belegt, baut der Lauf trotzdem 1 Folge für den nächsten freien Tag. Erst wenn der nächste freie TikTok/IG-Termin mehr als 3 Tage entfernt ist (Bau: 5), pausiert er.
- **Pro Lauf 1 Folge.** Mehrere Folgen in einem Thread kosten mehr Tokens, weil jeder Schritt den längeren Verlauf neu liest.
- **Warten kostet wenig, aber nicht nichts:** Beim Rendern Blöcke von etwa 9 min, eine Zeile Ausgabe, nichts dazwischen erzählen.

## 13. Schärfe auf den Plattformen (Ali 22.12. und 25.12.2026, geht vor allen Angaben zu Auflösung, MB und crf in Handbüchern, READMEs und Aufgabentexten)
Ali: „Die Videos sind gut, aber wenn du es hochlädst, nimmt die Qualität einfach ab … sieht aus wie 720p.“ Diese Regel stand bis 25.12. nur bei Tech, deshalb gingen alle anderen Kanäle in 1080p raus. **Sie gilt für jeden Kanal und jedes Video und darf beim Aufräumen nicht gelöscht werden.**
- **Pflicht als letzter Schritt vor dem Einplanen:** `python3 tools/upload/hochskalieren.py <fertig.mp4> videos/<Name>.mp4`. Ergebnis: 1440×2560, H.264, bis 13,5 Mbit/s, unter 100 MB, Farben bt709. Nur diese Datei committen und einplanen. `buffer_post.py` und `buffer_swap_video.py` lehnen alles andere ab; die Prüfung nie umgehen.
- **Noch besser: direkt in 1440×2560 rendern** (Punkt 12). Das bringt echte Details, Hochskalieren nur mehr Bitrate. Das Skript übernimmt eine passende Datei unverändert.
- **Master nicht kleinrechnen:** Vor dem Skript mit crf 14 bis 16 exportieren, ohne Bitraten- oder MB-Grenze („unter 50 MB“, `-crf 19/20`, `-b:v 9000k` gelten nicht mehr). Der Master bleibt lokal und kommt nicht ins Repo, die Größe regelt das Skript. Nie zweimal hintereinander klein komprimieren.
- **Warum (gemessen 25.12.2026):** Buffer reicht die Datei unverändert weiter, solange sie unter 15 Mbit/s liegt. Verkleinert wird erst auf den Plattformen. Instagram nennt bei allen 40 geprüften Reels vom 20. bis 25.12. 720p als Standardfassung, auch bei 1440p-Uploads; das lässt sich über Buffer nicht abschalten. YouTube bietet für 1440p-Videos eine zusätzliche, schärfere Stufe an. Bei TikTok ist nicht gemessen, was ankommt.
- **Deshalb für 720p gestalten:** Vor dem Einplanen eine Handy-Probe ansehen: `ffmpeg -i <Datei> -vf scale=720:-2 -c:v libx264 -b:v 1500k -maxrate 2000k -bufsize 3000k -an /tmp/probe.mp4`, daraus 4 Standbilder in voller Größe, auch aus schnellen Szenen. Schrift und Hauptmotiv müssen dort noch klar sein. Sonst größer ins Bild holen, mehr Kontrast geben, Filmkorn und flimmernde Feinstruktur in großen Flächen verringern.
