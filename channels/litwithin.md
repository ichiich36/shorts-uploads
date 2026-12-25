# litwithin.daily: Auto-Duelle – Handbuch
**Seit 25.12.2026 (Ali: „Jetzt ist es perfekt. 100% was ich haben wollte.“) ist das der Kanal.** Junge, internationale Zuschauer, Englisch, Unterhaltung. Erklären macht Autos/FactPulse, Alt gegen Neu macht Tech, hier treten **zwei Neuwagen verschiedener Marken** gegeneinander an. Früher IT-Kanal, altes Handbuch: `archiv/litwithin_handbuch_it_bis_2026-12-24.md`.

**Maßstab:** `videos/Duel_01_G-Class_vs_Land_Cruiser.mp4`. Jede neue Folge mindestens auf diesem Niveau, `channels/agenten/QUALITAET.md` gilt (lieber länger rendern).

| Was | Fest |
|---|---|
| Paarung | im Wechsel: gleiche Klasse und Voraussetzungen (G-Klasse gegen Land Cruiser) oder fast gleicher Neupreis (Mustang GT gegen RS 3). Nur aktuell bestellbare Neuwagen |
| Zahlen | ADAC-Autokatalog (Herstellerangaben, Deutschland), Preise in Euro, alles in `fakten.md` der Folge mit Quelle. Aktuelles Modelljahr prüfen |
| Ablauf | 8 Sätze, 50–55 s: Vorstellung · Preis · Leistung (Studio) · 3 Werte und Pointe (Fahrt) · Frage an die Zuschauer (Studio) |
| Studio | dunkler, matter Raum, große Lichtdecke sichtbar im Bild, glänzender Lack, Autos stehen sich gegenüber (`studio2.js`) |
| Fahrt | Geländewagen: Canyon mit Furt (`canyon2.js`), Sportwagen: Tunnel (`tunnel2.js`). Winter: Bergpass im Schnee (`pass.js`, Duell 3). Ideen: Landstraße im Abendlicht (Alis Bild), Wald |
| Fahrer | Dummies im Wechsel: Iron Man, Batman, Superman, normale (`cars_compare/dummy*.js`) |
| Stimme | **Probe 16** = Supertonic 3, Stimme M5, Tempo 1.1 (`duell/stimme.py`), lokal, ohne Limit, ohne Atemgeräusche |
| Ton | Musik leise unter der Stimme, Whoosh am Schnitt, −14 LUFS (`duell/ton.py`) |
| Technik | `tools/autokultur/duell/README.md`, Autos aus `tools/cars_compare` (eigener Code, vorher Maßblatt, Scan und echte Fotos ansehen) |

## Aufwand
Neue Paarung etwa 3–5 Stunden, das meiste davon rechnet der Computer (Autos bauen, Licht backen etwa 1 h, Bilder etwa 1–2 h). Mit schon gebauten Autos etwa die Hälfte.

## Posten
Täglich höchstens eins, 17:07 Berlin, TikTok und Instagram zusammen, YouTube mindestens 24 h + 10 min nach dem letzten YouTube-Post. Buffer-Konto „lit“ (Key `BUFFER_KEY_LITWITHIN`, nie ausgeben). Pro Netzwerk ein Versuch, IDs in `litwithin_queue.md`, danach Status prüfen.
- Titel an geraden Tagen als Frage (A), an ungeraden mit Zahl (B). Hashtags 5: #cars #carcomparison #supercars … passend zu den Marken.
- Gibt es kein fertiges Duell, fällt der Tag aus. Nichts Halbfertiges posten.

**Vor dem Einplanen immer `tools/upload/hochskalieren.py` (1440×2560, QUALITAET.md Punkt 13).** Die Upload-Werkzeuge lehnen 1080p ab.
