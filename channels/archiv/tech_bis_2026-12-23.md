# TECH-KANAL = AUTOVERGLEICHE (ab 22.12.2026, gilt vor allem anderen in dieser Datei)

> **23.12.2026 Ali, gilt für jedes neue Video: MEHR RENDERZEIT, MEHR DETAILS.** „Plane für alle Videos mehr Rendering-Zeit ein … also mehr Details und mehr Struktur und Textur reinbringen.“ Rendern darf doppelt so lange dauern wie bisher (auch 2 Stunden), ältere Zeitangaben sind keine Obergrenze. Pflichtliste: `channels/agenten/QUALITAET.md` Punkt 9, Maßstab mit Vergleichsbild: Punkt 10.

Ali 22.12.: „lade ab jetzt auf tech nicht mehr die jetztigen videos sondern die auto vergleich videos hoch. es ist perfekt geworden. nur motor ist sehr simple aufgebaut, kannst es so lassen, aber mache dann closeup vergleiche wo du es dann detalierter darstellst. kannst es wenn es gar nicht geht 2 d darstellen.“

- Inhalt: ein Automodell früher gegen heute (Beispiel und Maßstab: `videos/Vergleich_01_Land_Cruiser_1960_vs_Today.mp4`), echte, erkennbare Autos, Stimme, etwa 60–75 s.
- Motor/Technik: Nahaufnahmen im Vergleich, detaillierter als im Land-Cruiser-Video; notfalls 2D.
- Gebaut werden die Folgen im Thread „Autovergleich-Video mit echten Autos bauen“; Dateien `videos/Vergleich_NN_<Modell>.mp4` auf main, Stand in `/mnt/project-files/tech-kanal/rotation/LOG.md` („Bereit für <Datum>“).
- 1 Post pro Tag, täglich 17:00 Berlin auf TikTok, Instagram und YouTube (Ali 22.12. „ja passt.“). YouTube nach QUALITAET.md Punkt 7: frühestens 24 h + 10 min nach dem letzten YouTube-Upload; liegt das mehr als 60 min nach 17:00, fällt YouTube an dem Tag aus und startet am nächsten Tag wieder um 17:00.
- Titel: „<Modell>: <Jahr> vs today 🚙 #shorts“, Caption mit Frage + #cars #carcomparison + Marke/Modell + #fyp #reels.
- Stil: Englisch, Hochformat, etwa 70 s, Stimme Gemini Schedar mit gemini-3.1-flash-tts-preview (von Ali am 23.12.2026 gewählt, „Stimme 8“), keine Musik; Blau = damals, Orange = heute. Bauanleitung und Code: `tools/cars_compare/README.md`.
- Vor dem Posten immer hochskalieren (Ali 22.12., TikTok-Qualität): `python3 tools/upload/hochskalieren.py <datei> videos/Vergleich_NN_<Modell>.mp4` → 1440x2560, schärfer, höhere Bitrate, unter 90 MB. Diese Datei einplanen.
- Rate-Spiele (Format-Rotation, 2D und 3D) sind eingestellt und werden nicht mehr gepostet. Alles darunter ist Archiv.

---

# Tech – FORMAT-ROTATION (10 Physik-Formate, leise Geräusche) – Kanal-Handbuch

> **Einstellungen (Videos pro Tag, Uhrzeit, an/aus): `PLAN_EINSTELLUNGEN.md` im Repo-Hauptordner, gilt vor jeder Angabe zum Rhythmus unten.**

Diese Datei reicht für einen kompletten Lauf. README.md, QUALITY.md, IMPROVEMENTS.md, tech_growth_rules.md und
tech_growth_log.csv NICHT lesen (Archiv). Sparsam arbeiten (Claude-Limit).

## AB 22.12.: NEUER LOOK IN 3D (gilt vor allem anderen in dieser Datei)
**Zuerst `channels/tech_3d.md` lesen.** Jede neue Folge spielt auf dem 3D-Marktplatz (`tools/tech/kit3d.py`). Formate, Rotation, Ton-Regeln und Posten bleiben wie unten.
Die alten 2D-Generatoren in `tools/tech/formate/` (plinko.py, wasser.py, domino.py …) sind nur noch Physik-Vorlage und werden nicht mehr gepostet.

## AB 17.12.: FORMAT-ROTATION (Ali 16.12., gilt vor ALLEM weiter unten)
Ali 16.12.: COLOR BATTLE war zu eintönig (immer Bälle gegeneinander, Physik sah nicht gut aus, immer gleich klingende Töne).
**Neu: jeden Tag ein anderes der 10 Formate**, nie zweimal hintereinander dasselbe. Bilder + Beschreibung aller Formate:
Projektordner `tech-kanal/neue-ideen-2026-12-16/` (`IDEEN.md`), Skizzen-Skripte in `tools/tech/formate/i01…i10_*.py`.

| # | Format | Hook (Frage, groß oben) |
|---|---|---|
| 1 | Domino-Kettenreaktion (3D, `formate/r3d.py`) | WILL IT REACH THE GOLD? |
| 2 | Plinko / Nagelbrett (fertiger Generator `formate/plinko.py`) | WHERE DO MOST LAND? |
| 3 | Formen-Rennen (Kreis, Quadrat, Dreieck, Ei …) | WHICH SHAPE WINS? |
| 4 | Turm-Abriss (Holz/Glas/Stein, Abrissbirne) | HOW MANY HITS TO FALL? |
| 5 | Wasser-Rätsel (Rohre, verstopfte Leitungen) | WHICH GLASS FILLS FIRST? |
| 6 | Weich-o-Meter (5 Härtegrade, Presse) | 0% TO 100% SOFT |
| 7 | Ecken-Schleifer (Quadrat wird rund) | EVERY HIT CUTS A CORNER |
| 8 | Laser-Labyrinth (drehende Spiegel) | WHICH GEM LIGHTS UP? |
| 9 | Murmel-Meisterschaft (die 6 Bälle aus `tech_season.json` auf einer Murmelbahn) | WHO WINS THE CUP? |
| 10 | Bis es bricht (Boden füllt sich, Zähler) | HOW MANY BALLS UNTIL IT BREAKS? |

**Reihenfolge:** 2 → 5 → 9 → 3 → 6 → 1 → 8 → 4 → 7 → 10, danach von vorn mit neuer Variante (andere Arena, Farben, Twist).
Welches dran ist, steht im Log unten (letzte Zeile). Gibt es für ein Format noch keinen Generator: aus der Skizze in
`tools/tech/formate/` einen bauen (Vorbild `plinko.py`: `sim SEED`, `still t…`, `frames a b`, `audio`), dann in `tools/tech/formate/` committen.

**Physik:** echte Simulation (pymunk oder sauber gerechnete Geometrie), nichts „von Hand“ animiert. Bild 0 schon in Bewegung.
Ausgang per Seed-Suche so wählen, dass der Sieger klar zu sehen ist (kein Gleichstand), aber nicht vorhersehbar.

**Ton (Ali 16.12., wichtig): leise, weich, unauffällig.** Keine Melodie, kein Klimpern, keine Musik. Nur echte Geräusche
aus `tools/audio/sfx/` passend zum Format (Klicken, Holz, Glas, Wasser …), tiefpassgefiltert und sehr leise gemischt,
höchstens 2 Geräusche pro 1/60 s. Ein sanfter Ton bei der Auflösung. **Lautheit -20 LUFS** (nicht -14).

**Aufbau:** 18–22 s. Oben die Hook-Frage (max. 5 Wörter), am Ende Auflösung im Bild („MOST LANDED IN BIN 7!“) +
„Did you guess right?“. Unten 15–20 % frei. Datei `videos/Short_NN_<Format>.mp4` (NN = höchste Nummer + 1).
Titel: „<Hook> 🤔 #shorts“ (≤ 60 Zeichen). Caption: Hook · „Guess before it ends! 👇“ · 5 Hashtags inkl. #satisfying #physics #fyp (IG + #reels).
Posten, Queue, Buffer, Log wie unten in „Ablauf“ Schritt 1, 4–6 (statt „COLOR BATTLE #N“ den Formatnamen loggen).
Die Abschnitte unten zu COLOR BATTLE (Stil, Regeln, Ideen finden, Ideenliste) gelten NICHT mehr, außer für Format 9 (Figuren).

---
## (Archiv bis 16.12.) COLOR BATTLE
**Ali 10.12.: Kurswechsel.** Keine Wissens-, Physik- oder What-if-Videos mehr (What if #7 Wasser-Kugel gestrichen).
Nur noch eine Serie: **COLOR BATTLE #N** (durchgehende Nummer, #13 ist die erste). Zuschauer wählen eine Farbe und fiebern mit.

## Kanal
- Konto Technik200x@gmail.com. Englischer Text, **keine Stimme** (ElevenLabs nicht benutzen → 0 Credits).
- Rhythmus (Ali 13.12.): **2 Videos pro Tag**, getrennte geplante Aufgaben: 17:00 Berlin „Tech Spiel“ = Video 1 (dieses Handbuch, COLOR BATTLE),
  10:00 Berlin „Tech Zen“ = Video 2 (ruhiges Musik-Video, Handbuch `channels/tech_zen.md`). Jeder Lauf baut genau 1 Video seines Formats.
  Beide Videos sind klar verschieden: Video 1 laut/bunt/Spannung, Video 2 ruhig/3D/Melodie. Zen-Videos nicht „COLOR BATTLE“ nennen.
- Datei: `videos/Short_NN_<Name>.mp4` (NN = höchste Nummer + 1), 1080x1920, 30 fps, 20–30 s, -14 LUFS.

## Ablauf
0. Log unten: heute schon ein COLOR-BATTLE-Video gepostet (Zen-Videos zählen nicht, die haben ein eigenes Log) → nichts tun, kurz melden.
   `git pull`, Abschnitt „Nachrichten“ in `CLAUDE_AUSTAUSCH.md` lesen (zweite Claude im selben Repo).
1. `tech_queue.txt`: erste Zeile = fertiges Video → posten (Schritt 4), Zeile löschen.
   Steht dort „NOCH NICHT POSTEN“ → überspringen. Freigabe ist nicht mehr nötig (Ali 12.12.): neue Videos sofort posten.
2. Sonst NEUES Video **COLOR BATTLE #N** (N = letzte Nummer im Log + 1), Spiel nach „Ideen finden“ unten (eigene Idee,
   NICHT die Ideenliste abarbeiten). Muster: neuester COLOR-BATTLE-Generator in `tools/tech/` (`cb_red.py` = Stil-Vorlage,
   `cb_paint.py` = Flächen-Spiel). Generator kopieren und umbauen, NICHT von Grund auf neu schreiben, Look-Helfer aus
   `cb_red.py` importieren. Nur Kopf und geänderte Teile lesen.
   Generatoren haben `scan SEED…`, `info`, `stills t…` und `build out.mp4` (paralleles Rendern + Ton + 2-Pass-Loudnorm).
   **Vor dem Rendern** kurzer Plan im Docstring: Hook, Steigerungen (alle 4–6 s), Finale, Gewinner.
   Seeds per `scan`: Ereignisse gleichmäßig, Ausgang nicht vorhersehbar (mal fliegt der Favorit früh raus, mal Comeback),
   Höhepunkt in den letzten 15 %. Möglichst einen Ball gewinnen lassen, der in der Saison-Tabelle hinten liegt.
3. 4 Standbilder prüfen (Selbstprüfung unten), dann `python3 tools/tech/<name>.py build videos/Short_NN_<Name>.mp4`.
   Sieg in `tech_season.json` eintragen. Committen, pushen (Konflikt: `git pull --rebase`).
4. Posten (Ali 09.12.: **alles über Buffer**, Key aus Env `BUFFER_KEY_TECH`; kein Make, kein Windsor):
   `post.json` in /tmp schreiben: {"niche": "tech", "file": "<Datei>", "thumb": <ms stärkstes Bild>, "tiktok": "<Caption>",
   "yt_title": "<Hook + Emoji + #shorts, ≤ 60 Zeichen, ohne < >>", "yt_desc": "<Text + Hashtags, ohne < >>", "ig": "<Caption + #reels>"}
   → `python3 tools/buffer_post.py /tmp/post.json` (postet TikTok + YouTube + Instagram je genau 1× öffentlich, zeigt Status + Links).
   Bei Fehler nicht blind wiederholen, erst Status prüfen. Nie ein schon gepostetes Video erneut posten (auch nicht als Test).
   Titel: „COLOR BATTLE #N: <Spiel> 🔴 Pick your color! #shorts“. Captions: Hook · „Which color did you pick? 👇“ ·
   5 Hashtags inkl. #fyp; IG dieselbe Frage + Hashtags inkl. #reels.
5. Hier 1 Eintrag unter „Log“ (max. 2 Zeilen: #N, Spiel, Generator, Gewinner), nur die letzten 4 behalten. Committen, pushen.
6. Meldung an den Nutzer (Deutsch, kurz): welches Video, Gewinner, Status pro Kanal.

## (Archiv seit 22.12., für das Aussehen gilt `channels/tech_3d.md`) Stil (fest, Vorlage = Short_22 / COLOR BATTLE #13, Ali 10.12.)
Pro Folge darf sich ändern: Spielregel, Form der Arena, Hindernisse, Effekte. Immer gleich: Look, Besetzung, Aufbau.
- Dunkler, fast schwarzer Hintergrund mit leichter Vignette (`cb_red.BG`).
- Alles leuchtet (Neon-Glow): weißer Ring/Arena, knallrote Gefahr, farbige Bälle mit Leuchtschweif, Funken beim Abprallen.
- Flaches 2D: keine Texturen, kein 3D, keine Fotos.
- Feste Besetzung Sunny, Pinky, Minty, Sky, Grape, Tangy: runde Gesichter mit Punktaugen, die reagieren
  (Augen groß bei Gefahr, Jubel beim Sieg, X-Augen wenn raus) – `cb_red.draw_face`.
- Schrift: dicke, fette Großbuchstaben in Weiß (Inter Display Black), oben kleine gelbe Kopfzeile „COLOR BATTLE #N“.
- Unten die Leiste mit allen 6 Gesichtern und Namen in ihrer Farbe.

## Regeln für jedes Video (Ali 10.12.)
**Besetzung:** immer dieselben 6 Bälle mit Namen und kleinen Gesichtern (Augen werden bei Gefahr groß, Jubel beim Sieg),
Namen/Farben/Siege in `tech_season.json`. Kein roter Ball: Rot heißt immer nur Gefahr.
**Hook:** Bild 0 schon in Bewegung, Beinahe-Treffer in den ersten 2 s. Groß oben „PICK YOUR COLOR“ (max. 4 Wörter).
Regel ohne Lesen verständlich: Gefahr knallrot, glüht, pulsiert, passiert in den ersten 3 s einmal sichtbar.
**Layout 9:16:** Ring ≈ 90 % der Bildbreite, etwas über der Mitte. Darunter große Leiste mit allen 6 Bällen + Namen,
Ausgeschiedene grau/zerbrochen. Unten 15–20 % frei (TikTok/Shorts-UI), rechter Rand ohne Wichtiges.
**Text:** max. ~5 Wörter gleichzeitig, groß, nie über den Bällen. Ausscheiden: kurzes Label am Ball („SKY OUT“) 1 s oder
oben in der Statuszeile.
**Look (Archiv, seit 22.12. gilt tech_3d.md):** Ring neutral weiß/silbern leuchtend (oder eine Farbe, die kein Ball hat), nie Regenbogen in Ballfarben.
Viel Glow, Leuchtspuren hinter den Bällen, Partikel beim Abprallen. Satisfying.
**Spannung:** alle 4–6 s Steigerung (schneller, Ring schrumpft, neue Gefahr). Slow-Motion + leichter Zoom bei jedem
Ausscheiden und im Finale, Beinahe-Treffer zeigen.
**Ende:** letzte 2–3 s nur der Gewinner: groß im Ring, Name, „SUNNY WINS!“, Konfetti. Danach ~1 s Saison-Tabelle
(„SEASON 1: Sunny 3 · Pinky 2 …“) + „Which color did you pick? 👇“. KEIN Teaser im Ring, kein Teaser für andere
Formate, kein „Follow for #N“. Letztes Bild geht nahtlos in Bild 0 über (Loop).
**Ton:** Wandtreffer = Ton aus Pentatonik, Pop beim Ausscheiden, Ticken/Herzschlag im Finale, Jubel beim Sieg.

## Zuschauer-Regeln (Ali 15.12.: „Nimm das, was du empfiehlst“, Analyse `channels/tech_zuschauer_analyse.md`)
Gelten vor den älteren Regeln oben, wo sie sich widersprechen.
- **Melodie statt Klimpern:** Wandtreffer spielen nacheinander die Noten eines bekannten, gemeinfreien Lieds (Ode an die Freude,
  In der Halle des Bergkönigs, Für Elise, Türkischer Marsch, Can-Can …): egal welcher Ball trifft, es kommt die nächste Note.
  Echte Klavier-Samples aus `tools/audio/piano_samples/` (Laden/Tonhöhe: `melody_drop.piano(midi, dauer)`), Credit in die YouTube-Beschreibung:
  „Piano samples: Salamander Grand Piano (CC BY 3.0)“.
- **Physik mit Gewicht:** Schwerkraft nach unten im Ring (Bälle hüpfen, statt zu treiben), Aufprall verliert etwas Energie, Abprallwinkel = Einfallswinkel.
- **Groß:** Bälle mindestens 7 % der Bildbreite (Radius ≥ 38 px), höchstens 6 Bälle, Gesichter müssen am Handy lesbar sein.
- **Sieg als Moment, nicht als Tabelle:** keine Prozent- oder Punkte-Leiste. Wer gewinnt, muss man im Bild sehen (letzter im Ring, erster im Ziel, größter …).
- **Hook als Frage** (max. 4 Wörter), z. B. „WHO ESCAPES FIRST?“, statt nur „PICK YOUR COLOR“. Länge 18–22 s.

## Selbstprüfung (Standbilder: Hook, Mitte, Finale, Sieg)
- Gefahr knallrot und sofort verständlich? Kein roter Ball, kein roter Ring?
- Liegt Text über der Action? Mehr als ~5 Wörter gleichzeitig?
- Gewinner klar zu sehen, mit Namen? Ring ≈ 90 % breit? Unten 15–20 % frei? Loop sauber?

## Ideen finden (Ali 10.12., bei JEDER neuen Folge)
1. Mindestens 8 eigene Spielideen ausdenken (Denkanstöße: Kinder-/Pausenhofspiele, Sport, Brett- und Partyspiele auf Bälle
   übertragen; Prinzipien kombinieren: ausscheiden, sammeln, Fläche erobern, Wettrennen, wachsen, verwandeln, Teams,
   Kettenreaktionen; Arena ändern: Formen, mehrere Ringe, Lücken, drehende Teile, schrumpfend/wachsend; Twists: Power-ups,
   Schild, Schwerkraft dreht sich, Farbtausch, Regel ändert sich mitten im Spiel; Figuren: Rivalitäten, Teams, Außenseiter, Revanche).
2. Jede kurz bewerten: Regel in 2 s ohne Text verständlich und in ≤ 6 Wörtern beschreibbar? Farbe wählen + mitfiebern?
   Beinahe-Momente, Steigerung, Wendungen? Schön (Muster, Farben, Leuchten, Partikel) und gut hörbar? Klarer Gewinner?
   Deutlich anders als die letzten 3 Folgen (nicht schon wieder „berührt X = raus“)?
3. Die beste nehmen, die übrigen guten unten in die Ideenliste schreiben.
4. Bei der Meldung an Ali in 1 Satz sagen, welche Idee und warum.

## Abwechslung
- **Ali 13.12.: die letzten 3 Tage waren zu ähnlich. Abwechslung ist Pflicht.** Vor dem Ideenfinden `tech_ideen_log.md` lesen: Dort steht je Tag Spielidee, Grundmechanik, Arena und Twist. Neue Folge muss sich in Grundmechanik UND Arena/Setup von den letzten 3 Einträgen unterscheiden (nicht nur Farbe/Zahlen). Wechsel zwischen Regel, Arena-Form, Hindernissen, Teams, Ziel (ausscheiden, sammeln, erobern, Rennen, Kettenreaktion …).
- Gleich bleiben: die 6 Gesichter/Namen/Farben, Look, Aufbau, Saison-Tabelle. Alles andere darf und soll wechseln.
- Nach dem Bau eine Zeile in `tech_ideen_log.md` (Datum, #N, Idee, Grundmechanik, Arena, Twist), damit sie nicht kopiert wird.
- Nie zweimal hintereinander dieselbe Grundmechanik (Grundmechanik steht im Log).
- Gut gelaufene Spiele dürfen später als „2.0“ zurückkommen, aber mit neuem Twist.
- Wenn Zahlen erreichbar sind (Buffer-Analytics): schauen, welche Folgen am längsten angeschaut wurden, daraus lernen.
- Figuren weiterentwickeln: kleine Eigenheiten, Running Gags, Rivalitäten (in `tech_season.json` unter "lore" notieren).

## Ideenliste (Vorrat, kein Fahrplan)
- Alis Beispiele 10.12.: Multiply, Grow & Eat, Ring Escape, Trail Battle, Fire vs Water vs Plant.
- Bisherige Grundmechaniken: #13 Ausscheiden (rote Zonen), #14 Fläche erobern (Paint War), #15 Wachsen/Sammeln (Grow & Eat), #16 Zone halten, #17 Ausbrechen (Ring Escape).
- Offene Ideen 15.12.: Plinko-Rennen in Zielfächer, Basketball-Korb (erster 3 Körbe), Heißer Kartoffel-Bombe (wird bei Berührung weitergegeben), Turm-Sprung nach oben, Farbtausch-Infektion (Teams), schrumpfende Plattform mit Schwerkraft.

## Was funktioniert
- Ring-Mechaniken („Escape the Rings“, Short_05, 3.688 TikTok-Aufrufe). Jeder Treffer = eigener Ton.
- „Wachsende Lücke mit Reset“ statt fester Lücke; Mindest-Abprallwinkel 25° gegen „Wand-Reiten“.
- Viele Aufrufe, kaum Follower → feste Figuren + Saison-Tabelle + Kommentar-Frage statt Nummern-Teaser.
- **Test ab 14.12. (Geld-Check):** ~20 s statt 26–30 s, erstes Ausscheiden bis Sekunde 3. TikTok-Zuschauer sehen zuletzt
  Ø nur 4,6–5,5 s (frühe Hits 9–10 s).
- Ali (08.12.): Synth-Sounds klingen künstlich → echte Aufnahmen aus `tools/audio/` (`sfxlib.py`), sobald der Ordner auf `main` liegt.

## Log (neueste unten, max. 4)
- 2026-12-12 20:19 #14 Paint War (Short_23, cb_paint.py, Gewinner SKY) nach Alis Freigabe über Buffer gepostet (YouTube rE3dVmEvpGg). Ali 12.12.: nicht mehr auf Freigabe warten, direkt posten.
- 2026-12-13 #15 Grow & Eat (Short_24, cb_grow.py SEED=8, Grundmechanik wachsen/sammeln, Gewinner MINTY) gebaut und gepostet.
- 2026-12-14 18:56 #16 King of the Zone (Short_25, cb_zone.py SEED=47, Grundmechanik Zone halten, Gewinner PINKY) über Buffer: YouTube 1k9jV5seJ_k, IG Reel Dg8CQ4JRs8t, TikTok „sending“. Achtung: "file" in post.json OHNE "videos/" (Script hängt es selbst an).
- 2026-12-15 17:20 #17 Ring Escape (Short_26, cb_escape.py SEED=22, Grundmechanik Ausbrechen/Wettrennen nach außen, 3 verschachtelte Ringe, Gewinner SUNNY) über Buffer: TikTok + IG „sending“, YouTube abgelehnt (Tageslimit, nicht wiederholt).
