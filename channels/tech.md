# TECH-KANAL = AUTOVERGLEICHE (ab 22.12.2026, gilt vor allem anderen in dieser Datei)

> **Maßstab (Ali 23.12.2026):** mehr Renderzeit, mehr Details, Struktur und Textur; Rendern darf auch 2 Stunden dauern. Vor jedem Video `channels/agenten/QUALITAET.md` abarbeiten (Details Punkt 9, Maßstab Punkt 10, **Abwechslung Punkt 11**).

Ali 22.12.: „lade ab jetzt auf tech nicht mehr die jetztigen videos sondern die auto vergleich videos hoch. es ist perfekt geworden. nur motor ist sehr simple aufgebaut, kannst es so lassen, aber mache dann closeup vergleiche wo du es dann detalierter darstellst. kannst es wenn es gar nicht geht 2 d darstellen.“

- Inhalt: ein Automodell früher gegen heute (Beispiel und Maßstab: `videos/Vergleich_01_Land_Cruiser_1960_vs_Today.mp4`), echte, erkennbare Autos, Stimme, etwa 60–75 s.
- Motor/Technik: Nahaufnahmen im Vergleich, detaillierter als im Land-Cruiser-Video; notfalls 2D.
- Gebaut werden die Folgen im Thread „Autovergleich-Video mit echten Autos bauen“; Dateien `videos/Vergleich_NN_<Modell>.mp4` auf main, Stand in `/mnt/project-files/tech-kanal/rotation/LOG.md` („Bereit für <Datum>“).
- 1 Post pro Tag, täglich 17:00 Berlin auf TikTok, Instagram und YouTube (Ali 22.12. „ja passt.“). YouTube nach QUALITAET.md Punkt 7: frühestens 24 h + 10 min nach dem letzten YouTube-Upload; liegt das mehr als 60 min nach 17:00, fällt YouTube an dem Tag aus und startet am nächsten Tag wieder um 17:00.
- Titel: „<Modell>: <Jahr> vs today 🚙 #shorts“, Caption mit Frage + #cars #carcomparison + Marke/Modell + #fyp #reels.
- **Design-Vorlage (Go von Ali, 23.12.2026: „perfekt. sieht super aus.“): `channels/agenten/massstab/tech.jpg`.** Ab der Folge für den 26.12. spielt alles in einem Filmstudio (Ali: „ich würde alles in so filmset darstellen … dass die dummies da sachen erkedigen“): Straße als Laufband, Werkstatt mit Motorkran, Motorbühne, Blick auf Kameras und Nachbarkulissen. Fest sind Filmstudio, Dummies und dieses Niveau. Kulissen, Aufgaben und Gags sind in jeder Folge neu (QUALITAET.md Punkt 11) und passen zum Herkunftsland der Autos.
- Stil: Englisch, Hochformat, etwa 70 s, Stimme Gemini Schedar mit gemini-3.1-flash-tts-preview (von Ali am 23.12.2026 gewählt, „Stimme 8“), keine Musik; Blau = damals, Orange = heute. Bauanleitung und Code: `tools/cars_compare/README.md`.
- Vor dem Posten immer hochskalieren (Ali 22.12., TikTok-Qualität): `python3 tools/upload/hochskalieren.py <datei> videos/Vergleich_NN_<Modell>.mp4` → 1440x2560, schärfer, höhere Bitrate, unter 90 MB. Diese Datei einplanen.
- Rate-Spiele (Format-Rotation, 2D und 3D) sind eingestellt und werden nicht mehr gepostet. Alte Regeln dazu liegen in `channels/archiv/` (nicht lesen, ebenso wenig tech_3d.md, tech_zen.md, tech_zuschauer_analyse.md).
