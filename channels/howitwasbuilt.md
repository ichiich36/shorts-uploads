# How It Was Built – Kanal-Handbuch (Bau-Kanal)

> **Rendern ist das A und O (Ali 23.12.2026 23:03):** „lass dir einfach fürs rendern mehr zeit … schreib da mehr rein und code mehr und rendere länger … rendern, rendern, rendern, und schreiben und coden damit es gut aussieht.“ Mehr Code in Modelle, Material, Licht und Szenen stecken und länger rendern. Ablauf: `channels/agenten/QUALITAET.md` Punkt 9.

> **Maßstab (Ali 23.12.2026):** mehr Renderzeit, mehr Details, Struktur und Textur; Rendern darf 3 bis 5 Stunden dauern (QUALITAET.md Punkt 12). Vor jedem Video `channels/agenten/QUALITAET.md` abarbeiten (Details Punkt 9, Maßstab Punkt 10, **Abwechslung Punkt 11**).

- **Design-Vorlage (Go von Ali, 23.12.2026: „sieht gut aus. kannst so übernehmen.“): `channels/agenten/massstab/bau.jpg`.** 4 Standbilder aus Golden Gate v2 (Totale, Hauptmotiv, Nahaufnahme mit Malern, Umgebung mit Küste am Horizont). Jede neue Folge muss mindestens so viel Struktur, Textur und Leben zeigen: Fels mit Rissen, Beton mit Fugen, Stahl mit Platten und Nieten, Häuser, Bäume, Boote, Leute, Verkehr. Kein leerer Horizont, keine Meereskante, kein leerer Boden unter Schnitten. Standbild vor dem Vollrender neben `bau.jpg` legen.

> **VERBINDLICH 3D ab Folge 25 (Ali 22.12.2026: „mache doch bau chanel in 3d … gib dein bestes. still kannst du frei entscheiden“, danach „ja, perfekt. so übernehmen“).** Stil „Lebendiges Museumsmodell“: aufgeschnittene 3D-Modelle mit echtem Licht, Wasser und kleinen Arbeitern. Regeln und Ablauf: **`tools/howitwasbuilt/3d/README.md` (zuerst lesen)**, Vorlage: die neueste Folge dort. Kein Karim, kein 2D, kein altes Low-Poly (`v3d/`).

Dieses Handbuch, das README oben und `channels/howitwasbuilt_kritik.md` reichen für einen Lauf. Alte 2D-Regeln und Stolperfallen: `channels/archiv/` (nicht lesen). Englische Videos, Deutsch mit Ali, kurz.

## Kanäle
- **Ab 10.12. alle 3 Netzwerke über das eigene Bau-Buffer-Konto (Ali, 09.12.)**, ein Befehl:
  `python3 tools/upload/buffer_post.py --niche bau --video-url <raw-URL> --title "<Emoji> How X Was Built #shorts" --text "<Emoji> How X Was Built. <Beschreibung> #tags" --thumb-offset 4000`
  (Key-Env BUFFER_KEY_HOWITWASBUILT, nie ausgeben). `--text` ist die Caption für TikTok/Instagram: Titelzeile vorne mit reinschreiben. Ein Versuch pro Netzwerk, nach ~1–2 min `--status <ids>` → alle „sent“ + Links.
  Kanäle: TikTok howitwasbuilt.tv, YouTube howitwasbuilt, Instagram howit_wasbuilt. Metricool, Windsor-Posting und Make für Bau nicht mehr nutzen (altes MCP-Buffer-Konto auch nicht).
- Video-URL: `https://raw.githubusercontent.com/ichiich36/shorts-uploads/main/videos/HowItWasBuilt_NN_<Thema>.mp4`.

- **Zeitplan (Ali 11.12.):** Wie oft und wann gepostet wird, steht in `PLAN_EINSTELLUNGEN.md` auf main (Abschnitt Bau, fehlt er: 1 Post um 16:57). Zuerst `python3 tools/zeitplan.py bau`: „FREI … SOFORT“ = jetzt posten, „FREI … --due-at <Zeit>“ = mit `--due-at` einplanen, danach `--status` muss „scheduled“ zeigen.

## Format
- **Vor dem Einplanen immer `tools/upload/hochskalieren.py` (1440×2560, QUALITAET.md Punkt 13).** Gestaltet auf 1080x1920, 30 fps, 65–80 s, immer länger als 62 s (TikTok zahlt erst ab 1 Minute), Englisch, 190–225 Wörter, 12 bis 14 Sätze. Lautheit −14 LUFS.
- Stimme: **Gemini-TTS Sadachbia** (Alis Wahl 08.12.), Key-Env `Bau_Gemini_API_Key` (nie ausgeben, nie den Key eines anderen Kanals). Nur reiner Text, keine Regie, ganzes Skript in einem Request (10 pro Tag, Reset etwa 9 Uhr). Pipeline: 3d/README.md.
- Satzgrenzen immer mit `silencedetect` gegen die Pausen prüfen, Gemini und die Hilfsskripte liegen oft daneben (normal sind 2,7–3,3 Wörter/s je Satz). Zu langsam gesprochen: höchstens `atempo=1.1`.
- Text und Bild exakt synchron: Ereignisse auf die Wortzeiten legen. Titel und Untertitel ohne schwarzen Kasten.
- Hook ab Bild 0, keine Schwarzblenden, am Ende Pointe oder Frage an die Zuschauer.
- Erst Standbilder prüfen, dann rendern.

## Karte „Wo steht das?“ (Ali 17.12. und 22.12.2026, in jeder Folge)
Ali: „hat das nicht so viel Sinn ergeben, weil das wurde dann auf Wasser gebaut. Achte darauf, wo du das genau zeigst.“
- Koordinaten nachschlagen. Der Punkt liegt klar auf Land, Land und Wasser sind auf jedem Standbild sofort zu unterscheiden, im Endbild ist eine Küste oder ein beschriftetes Gebiet zu sehen, Meere sind beschriftet.
- Ruhiger Zoom auf den Ort, Name des Bauwerks am Punkt. Nichts auf die Karte legen: kein Gebäude, keine Wolken, keine Vögel.
- Kartendaten großzügig schneiden (etwa 40° größer als das weite Bild), sonst sieht man die Schnittkante. Schilder nicht überlappend oder abgeschnitten. Anfang, Mitte und Ende als Standbild prüfen.

## Ton
- Nur echte Aufnahmen aus `tools/audio/` (README dort). Kein Synth, **keine Bibliotheksmusik** (Content-ID): Stimme, echte Ambience als Bett, Effekte.
- Viele Dateien sind lange Mitschnitte oder haben Vorlauf-Stille: Einzelschlag ausschneiden und so legen, dass er genau auf der Bewegung sitzt.
- **Rauschen am Ende der Stimme (Ali 10.12.2026):** Gemini hängt einen lauten Rauschstoß an (etwa 0,2 s). Immer mit `trim_tts_tail.py` abschneiden, danach die letzten 0,5 s des fertigen Videos messen: kein Block lauter als die Stimme.
- **Geräusche leise (Ali 10.12.2026: „du musst unbedingt die Sounds leiser machen … Stimme passt“):** Stimme etwa −18,5 dB rms, Effekte etwa −32 dB (mindestens 13 dB unter der Stimme, Spitzen mindestens 10 dB darunter), Ambience etwa −54 dB. Nie lauter mischen. Ob ein Schlag genau sitzt, auf der Effekt-Spur messen, nicht im fertigen Mix.

## Aus früheren 3D-Folgen, gilt weiter
- Hochformat ist schmal: sichtbare Breite vorher ausrechnen, das Blickziel zwischen die zwei wichtigsten Dinge legen. Lange Bauwerke schräg entlang der Linie filmen, nie quer davor.
- Riesige Anlagen: Nebel stark verringern, sonst wird alles grau. Helle Steine im Schnee dunkler wählen.
- Schilder weit entfernter Dinge überlappen in der Fluchtlinie: dann ein festes Schild im Bild nehmen. Schilder blenden aus, bevor das nächste kommt.
- Kleines über weite Strecken sieht man nicht: lieber zeigen, wie etwas wächst oder schrumpft.
- Wachsende Teile im Reset immer zurücksetzen, weil vier Prozesse mitten im Film starten. Teile mit Höhe 0 unsichtbar schalten.
- Innenräume: Fackellicht dämpfen, sonst glüht alles orange.
- „Wegnehmen statt Bauen“ (Fels, Aushub) als eigenes Modell erklären.

## Ablauf
Themenwahl, Zeitplan, Bau und Abschluss: geplante Aufgabe plus 3d/README.md. Stand und nächste Folge: `channels/agenten/lauf/bau.md`. Neue Kritik von Ali sofort in `channels/howitwasbuilt_kritik.md`, Stolperfallen in 3d/README.md, nicht hier.

## Serie
01 Pyramids · 02 Colosseum (gebaut, nicht freigegeben) · 03 Great Wall (gebaut, nicht freigegeben) · 04 Stonehenge · 05 Parthenon · 06 Machu Picchu · 07 Hagia Sophia · 08 Petra · 09 Notre-Dame (2D gepostet 10.12., 3D 15.12.) · 10 Eiffel Tower · 11 Roman Aqueducts · 12 Angkor Wat · 13 Taj Mahal · 14 Chichen Itza (3D, gepostet 16.12.) · 15 Easter Island Moai (17.12.) · 16 Leaning Tower of Pisa (18.12.) · 17 Pantheon (19.12.) · 18 Borobudur (20.12., neuer Look mit Karte) · 19 Forbidden City (21.12.) · 20 Hadrian's Wall (22.12.) · 21 Mont-Saint-Michel (23.12., erste 2D-v3-Folge) · 22 Terracotta Army (24.12.) · 23 Ellora Caves (25.12., Zuschauerwunsch) · 24 Neuschwanstein · 25 Panama Canal · 26 Hoover Dam · 27 Golden Gate · 28 Burj Khalifa · 29 Sagrada Família · 30 Sydney Opera House · 31 Channel Tunnel (ab 25 in 3D) · weiter laut `channels/agenten/lauf/bau.md`

Nie doppelt posten. Branch claude/project-thread-ggqfu4 stehen lassen (eingeplante Posts nutzen seine Adressen). `ep19_2d` (Forbidden City 2D) nicht posten.
