> **AB 17.12. (Ali 16.12.): Melody Drop / „Guess the song“ ist eingestellt (Ali will keine Musik/Melodien mehr).**
> Der Zen-Lauf baut stattdessen das **nächste Format der Format-Rotation** aus `channels/tech.md` (Abschnitt „FORMAT-ROTATION“),
> mit denselben Regeln (leise Geräusche, -20 LUFS, Log in `channels/tech.md`). Alles unten ist Archiv.

# Tech – ZEN (Video 2: ruhiges Musik-/Sound-Video) – Handbuch

Gilt für die geplante Aufgabe „Tech Zen“ (10:00 Berlin, Ali 14.12.). Ein Lauf = genau 1 Zen-Video, englisch, keine Stimme (0 Credits).
README/QUALITY/IMPROVEMENTS nicht lesen. `PLAN_EINSTELLUNGEN.md` gilt für an/aus.

## FORMAT AB 15.12.: MELODY DROP „GUESS THE SONG“ (Ali 15.12.: „Nimm das, was du empfiehlst“, gilt vor allem unten)
Ein Ball fällt eine schwebende Treppe aus Plättchen hinunter. **Jede Landung = die nächste Note eines bekannten, gemeinfreien Lieds**
im echten Rhythmus (Pause = längerer Flug = höherer Bogen). x-Position = Tonhöhe (links tief, rechts hoch), Plättchen zerspringt nach
seiner Note, Leuchtspur zeichnet die Melodie. Echte Physik (eine Schwerkraft, jeder Aufprall verliert Energie, Einfall = Ausfall),
echte Klavier-Samples. Oben „GUESS THE SONG“, Auflösung (Titel + Komponist + „Did you get it?“) erst am Ende. Zen-Farben (dunkles Violett, Pastell).
Vorlage: `videos/Short_Zen_11_Fur_Elise.mp4`, Generator `tools/tech/melody_drop.py` (auf `main`). Analyse: `channels/tech_zuschauer_analyse.md`.

**Ablauf für ein neues Video (ersetzt Schritt 1–2 unten):**
1. Lied wählen, das im Log unten noch nicht vorkam. Nur gemeinfrei (Komponist > 70 Jahre tot, keine moderne Bearbeitung):
   Ode an die Freude, In der Halle des Bergkönigs, Türkischer Marsch (Mozart), Can-Can (Offenbach), Kleine Nachtmusik, Morgenstimmung,
   Canon in D, Brahms' Wiegenlied, Frühling (Vivaldi), Toreador, Ungarischer Tanz Nr. 5, Badinerie (Bach), Twinkle Twinkle, Jingle Bells (im Dezember).
   Nur die bekannteste Stelle (8–16 Takte), gern zweimal. Kein Lied zweimal.
2. In einer Kopie von `melody_drop.py` (`tools/tech/melody_drop_<lied>.py`) nur `BARS`, `END1`, `END2`, `TITLE`, `COMPOSER`, `STEP` ändern
   (eine Note pro Sechzehntel bzw. Achtel, „X+Y“ = zwei Noten gleichzeitig, „-“ = Pause). Länge der Musik 16–21 s.
   Noten aus dem Gedächtnis sorgfältig prüfen (bekannte Stelle muss sofort erkennbar sein).
3. `python3 tools/tech/melody_drop_<lied>.py info` → Pflicht: `energy-gain 0` und `collisions 0`. Sonst `RATE`, `PX` oder `STEP` anpassen.
4. `stills 0.3 5 12 <ende>` ansehen (Ball sichtbar, nichts abgeschnitten, Text nicht über dem Ball), dann `build videos/Short_Zen_NN_<Lied>.mp4` (~20 s Rendern).
5. Posten wie unten (Schritt 3–5). Titel: „Guess the song from the bounces 🎶 #shorts“ (Varianten erlaubt, ohne Liedname!).
   Caption: „Every landing plays the next note. Can you name the song? 🎶👇“ + #guessthesong #satisfying #piano #fyp (+ #reels auf IG).
   YouTube-Beschreibung zusätzlich: „Piano samples: Salamander Grand Piano (CC BY 3.0)“. Lied nie in Titel/Caption verraten.

## Look (Vorlage: Alis Screenshots 13.12.)
Schwarzer Hintergrund, glänzende 3D-Kugeln mit Farbverlauf (Standard gelb → orange → pink → lila), Ringe als Trichter/Schale,
darunter dunkle Scheibe mit feinen Rillen. Kein Text im Bild, kein Wasserzeichen. Ruhig: langsame Drehung, sanfte Glocken-Töne, Hall.

## STIL-VORLAGE (Ali 13.12. 23:56, gilt vor allem anderen)
Vorbild ist Short_Zen_01 (`tools/zen/render.py`): frei schwebende Treppe/Plättchen OHNE Stange, ruhig, harmonisch, Pastell-Farben, dunkelvioletter Verlaufs-Hintergrund mit Spiegelung, Bälle hüpfen hintereinander mit sauberer Physik, jede Berührung ein weicher Glockenton. Neue Folgen = neue Anordnung in GENAU diesem Stil (z. B. `render_cone.py`: Spirale verengt sich wie ein Kegel). Nicht: Stange, schwarze Scheibe, Trichter-Ringe, Gewimmel, zwei Bälle am selben Fleck.

## Pflicht (Ali 13.12.): rhythmisch und strukturiert, nie zufällig
Feste Takt-Raster, feste Abwurfpunkte, wiederholte Motive (Kanon, Spiegelung, Aufbau und Ausdünnen über die Schleife). Zufall nur im Kleinen (Seed für Farbe/Details), nie bei Abwurfzeit oder Ton.

## Prinzip
Mehrere **Zonen** (Ringe) aus Kugeln. Auf dem Beat fällt eine ganze Zone gleichzeitig auf die Scheibe = 1 weicher Ton (Tonhöhe je Ring,
innen hoch), Ripple auf der Scheibe, Kugeln tauchen oben wieder auf. Zonen lösen sich nacheinander ab → zusammen eine Melodie.
Loop-perfekt, 24 s, 1080x1920, ca. -14 LUFS.

## Generator: `tools/zen/funnel.py` (Rendern ca. 25 s)
`python3 tools/zen/funnel.py videos/Short_NN_Zen_<Name>.mp4 --mode zones|single --palette sunset|ocean|mint|berry --shape funnel|bowl|tower --seed N`
- `--mode zones`: ganze Zone fällt gleichzeitig. `--mode single`: einzelne Kugeln fallen nacheinander (schnellere Melodie).
- Vorher mit `--stills 60 130 330` Standbilder prüfen (Bild lesen: Ringe sauber, Scheibe sichtbar, nichts abgeschnitten).
- `tools/zen/stairs.py OUT.mp4 --palette … --steps N`: Kugeln hüpfen eine schwebende Treppe hinunter, jede Landung = Ton (24 s, ca. 1 Min Rendern).
- **`tools/zen/helix.py OUT.mp4 --palette …` (bevorzugt, Ali 13.12.)**: Bälle hüpfen wie auf echter Wendeltreppe Stufe für Stufe hinunter, 1 Stufe pro Takt (Stufe = Ton), hintereinander mit >= 2 Stufen Abstand (Ali 13.12.: nie zwei Bälle am selben Fleck, muss logisch/sinnvoll aussehen). Neue Folgen: `RELEASE`-Muster, Palette, Stufenzahl, Tonleiter variieren.
- `tools/zen/spiral.py OUT.mp4 --palette … --seed N`: Stange mit drehender Wendeltreppe, Bälle fallen nacheinander (echte Physik: Schwerkraft, Bounces, Töne nach Stufenhöhe). Ali 13.12.: bevorzugt natürliche, eigene Ideen statt 1:1 Screenshot; gerade Treppe (stairs.py) gefiel nicht.
- Größere neue Varianten (andere Anordnung, z. B. Spirale, Gitter, Helix, Wand, Kreise nebeneinander): `funnel.py` kopieren und `ring_geom`/Kamera/`ball_state` ändern.

## Ablauf
0. `git pull`. Im Log unten: heute schon ein Zen-Video → nichts tun. `tech_ideen_log.md` NICHT nötig, aber Abwechslung hier prüfen.
1. Variante wählen: Kombination aus mode/palette/shape/seed, die in den letzten 3 Log-Einträgen nicht vorkam (Pflicht: andere Palette ODER Form UND anderer Modus oder Seed).
   Etwa jedes 3. Video eine neue Anordnung (siehe oben) oder neue Bewegung (Kugeln steigen auf statt zu fallen, Wellen, Rotation).
2. Bauen (Datei `videos/Short_NN_Zen_<Name>.mp4`, NN = höchste Nummer in videos/ + 1), 3 Standbilder + 1 Blick auf Lautheit (`ffmpeg -af ebur128`).
3. Committen, auf `main` pushen (Buffer holt per raw.githubusercontent.com/…/main/videos/).
4. Posten wie in `channels/tech.md` Schritt 4 (`python3 tools/buffer_post.py /tmp/post.json`, niche "tech", Key BUFFER_KEY_TECH, nie Wert ausgeben).
   Titel: „<Adjektiv> ball melody 🎶 #shorts“ (≤ 60 Zeichen), z. B. „Satisfying ball funnel melody 🎶 #shorts“. Caption: ein Satz („Watch the rings fall note by note.“) + 5 Hashtags:
   #satisfying #oddlysatisfying #asmr #relaxing #fyp; IG zusätzlich #reels. Kein Aufruf zum Folgen.
5. Log-Eintrag unten (1 Zeile: Datum, Short_NN, mode/palette/shape/seed, Link) und `VERLAUF.md`-Zeile, committen, pushen.
6. Kurze Meldung (Deutsch): Video, Variante, Status je Kanal.

## Log (neueste unten, max. 6)
- 2026-12-16 11:25 Short_Zen_12_Guess_The_Song_Ode_To_Joy (vorproduziert, melody_drop_ode.py, Lied: Ode an die Freude) = heutiges Zen-Video. GEPOSTET: IG DhAYNhbSKZd, TikTok sending (Buffer 6b22664878083b44cb2a1a59), YouTube FEHLER Buffer-Tageslimit (nicht wiederholt). Nächste: Zen 13 Jingle Bells, Zen 14 Twinkle.
- 2026-12-15 06:05 Short_Zen_11_Fur_Elise (melody_drop.py, Lied: Für Elise) = heutiges Zen-Video. TikTok 7719392192321637665, IG Dg9PIRAxooZ, YouTube efCjqQBv8ck (nachgeholt 15.12. 20:31, morgens Buffer-Tageslimit; auch COLOR BATTLE 17:00 bekam auf YouTube das Limit). Nächstes Lied: nicht Für Elise.
- 2026-12-14 Short_Zen_10_Cone_Spiral (render_cone.py): Zen_01-Stil, Kegel-Spirale. GEPOSTET 14.12. 18:50: YouTube -RqGL-pX8cg, IG Dg8BpZziYWE, TikTok sending.
- 2026-12-13 Short_Zen_09_Helix_Stairs (helix.py v2, sunset): Bälle laufen hintereinander die Treppe hinunter. Vorschau, nicht gepostet.
- 2026-12-13 Short_Zen_08_Helix_Canon (helix.py, sunset): komplett neu, alles im Takt. Vorschau, nicht gepostet.
- 2026-12-13 Short_Zen_07_Spiral_Rhythm (spiral.py, feste Abwürfe im Takt, Kanon): Ali 13.12.: Zufall war zu wild, Struktur und Rhythmus sind Pflicht (feste Abwurfpunkte, feste Takte, wiederholtes Motiv). Vorschau, nicht gepostet.
- 2026-12-13 Short_Zen_06_Spiral_Stairs (spiral.py, berry, seed 2): Vorschau für Ali, nicht gepostet.
- 2026-12-13 Short_Zen_04 gepostet (TikTok+IG ok, YouTube Buffer-Tageslimit). Short_Zen_05_Stairs (tools/zen/stairs.py, berry): Treppen-Variante, Vorschau für Ali.
- 2026-12-13 Short_Zen_03_Funnel_Glow (zones, sunset, funnel, seed 5), Short_Zen_04_Bowl_Bounce (zones, ocean, bowl, seed 7, natürliche Bounces): Vorschau für Ali, nicht gepostet.
- 2026-12-13 (Test, Datum zählt nicht als „heute gepostet“ für 14.12.) Short_Zen_02_Funnel_Drops (zones, sunset, funnel, seed 3): TikTok + Instagram ok (IG https://www.instagram.com/reel/Dg5eECIBcg8/), YouTube abgelehnt: Buffer „daily posting limit for this channel“ (am selben Tag lief schon #15). Look wie Alis Screenshots (Trichter aus Kugelringen auf dunkler Scheibe).
