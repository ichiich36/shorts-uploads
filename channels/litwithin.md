# litwithin.daily: Gus – Handbuch
**Seit 25.12.2026 (Ali: „Nur noch Gus“) ist das der Kanal.** Junge, internationale Zuschauer, Englisch, reine Unterhaltung: kurze, kantige 3D-Zeichentrickfolgen mit Gus, einem kleinen, dicken, beleidigten V8. Duell 3 (26.12.) ist das letzte Auto-Duell, altes Handbuch: `archiv/litwithin_handbuch_duelle_2026-12-25.md`.

**Maßstab:** Folge 1, `videos/Gus_01_Gas_Diet_v5.mp4`. Jede neue Folge mindestens auf diesem Niveau, `channels/agenten/QUALITAET.md` gilt.

| Was | Fest |
|---|---|
| Gus | roter kleiner Wagen mit großen glänzenden Augen, Wangen in Wagenfarbe (Ali 26.12.: keine hellen oder rosa Bäckchen), zwei kleinen Milchzähnen nur bei offenem Mund (Alis Wahl 25.12., große Zähne wirkten gruselig), Kennzeichen GUS (`figuren.js`). Trocken, stolz, gierig, immer unschuldig |
| Dave | Besitzer, Halbglatze, Schnauzbart, türkises Hemd, nachts Schlafmütze. Keine Ähnlichkeit mit bekannten Figuren |
| **Stimme Gus** | **Stimme 4, von Ali am 25.12. gewählt:** Gemini TTS Puck (Modell 3.8), jamaikanischer Akzent, schnell und empört, die ganze Folge an einem Stück gesprochen (`probe.py`, kurze Regie wie `[Jamaican accent, excited, fast]`), danach wie ein Tonband 1,17-mal schneller (`schnitt.py`). Kein Hochpitchen, das klang künstlich. Der Witz kommt aus Gus' Charakter, nie über Jamaika, Jamaikaner oder Hautfarben. **Am Ende jeder Aufnahme ist ein lautes Rauschen, immer wegschneiden** |
| Namir (ab Folge 4) | Daves grauer Kater mit gelben Augen und rotem Halsband (`f04/namir.js`), hält sich für den Chef. Hauptfigur oder Gegenspieler von Gus |
| **Stimme Namir** | **Stimme 3, von Ali am 26.12. gewählt:** Gemini TTS Sadachbia, sehr starker Patois-Akzent (`[very heavy Jamaican Patois, hyped]`, Text in Patois geschrieben: yaad, owna, staat, bredda), Tonband 1,17. Ali will den Akzent ab jetzt extremer, auch bei Gus (`[very heavy Jamaican Patois, sly]`) |
| Stimme Dave und alle anderen | normales amerikanisches Englisch, Dave = Umbriel |
| Ablauf | 35 bis 40 s: Problem in Satz 1 · Übertreibung · heimlicher Plan · fast erwischt · trockene Ausrede · Knall · letzter Satz als Pointe |
| Sätze | sehr kurz, ein Gedanke pro Satz, stumme Blicke stehen lassen |
| Untertitel | weiß, Pointenwörter groß und gelb, nie über Mund oder Kennzeichen |
| Ton | keine Atemgeräusche, Geräusche unter der Stimme, −14 LUFS |
| Bild | direkt in 1440×2560 rendern (QUALITAET.md Punkt 13), 24 Bilder je Sekunde |
| Technik | `tools/autokultur/gus/README.md` |

## Aufwand
Neue Folge etwa 2 bis 3 Stunden, davon rechnet der Computer etwa 75 Minuten. Neue Orte brauchen mehr. Vorrat von 2 bis 3 Folgen anlegen.

## Posten
Täglich höchstens eins, 17:07 Berlin, TikTok und Instagram zusammen, YouTube mindestens 24 h + 10 min nach dem letzten YouTube-Post. Buffer-Konto „lit“ (Key `BUFFER_KEY_LITWITHIN`, nie ausgeben). Pro Netzwerk ein Versuch, IDs in `litwithin_queue.md`, danach Status prüfen.
- Titel an geraden Tagen als Frage (A), an ungeraden mit Zahl (B). Hashtags 5: #cars #funny #animation #carhumor und ein passendes.
- Gibt es keine fertige Folge, fällt der Tag aus. Nichts Halbfertiges posten.
- Video eines eingeplanten Posts tauschen: `tools/upload/buffer_swap_video.py`, die neue Fassung immer unter neuem Dateinamen.
