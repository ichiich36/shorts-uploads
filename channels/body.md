# TinyTales – „How Your Body Works“ (Kanal-Handbuch)

> **FESTER STIL FÜR JEDES NEUE VIDEO (Ali 24.12.2026, 02:06, zu Teil 21):** „das ist gold. ich küss dein herz man. perfekt … ab jetzt immer in dem still halten, wenn du videos erstellst.“
> Vorbild: https://raw.githubusercontent.com/ichiich36/shorts-videos/main/HowBodyWorks_Part21_IceCreamTeeth.mp4, Bilder: `channels/agenten/massstab/body.jpg`, Code: `tools/body_zahn/` (README dort zuerst lesen). Der alte gezeichnete Stil (v3, Maskottchen, Blueprint und Bilderbuch) ist beendet, sein Handbuch liegt in `channels/archiv/body_bis_teil19.md` und wird nicht mehr gebraucht.

> **Einstellungen (Videos pro Tag, Uhrzeit, an/aus): `PLAN_EINSTELLUNGEN.md` im Repo-Hauptordner, gilt vor jeder Angabe zum Rhythmus unten.**

Diese Datei, `channels/agenten/lauf/body.md` und `channels/agenten/QUALITAET.md` reichen für einen kompletten Lauf. README.md, QUALITY.md, IMPROVEMENTS.md, tools/story*/ und `channels/archiv/` NICHT lesen.

## DER STIL (das bleibt in jeder Folge gleich)
1. **3D im Vollbild, aufgeschnittene Organe.** Das Organ oder Körperteil zum Thema ist groß im Bild und wird vor den Augen des Zuschauers geöffnet. Auf der Schnittfläche sieht man echte Schichten, Gefäße (rot, blau) und Nerven (gelb), alles mit feiner Struktur.
2. **Keine Menschen, keine Gesichter, keine Figuren, kein Maskottchen** (Ali 23.12.: „nur themenbezogene Stellen zeigen. z.b. hand, dann nur hand, oder haut“).
3. **Reise nach innen:** Hook am Ort des Geschehens → Organ aufschneiden → Kamera fährt ins Gewebe → Mikroskop-Ebene mit Zellen → zurück zum Organ → Gehirn oder Wirkung. Ein Größenvergleich gehört dazu (in Teil 21 ein Haar neben den Röhrchen).
4. **Ein echter Ort passend zum Thema** als Bühne für das Organ, mit Licht, Hintergrund, Requisiten und Unschärfe (Teil 21: Eisdiele am Abend). Nie leerer Studio-Hintergrund.
5. **Alles bewegt sich mit dem gesprochenen Wort:** rund 20 Einstellungen in 75 Sekunden, spätestens alle 2 bis 3 s etwas Neues. Das genannte Teil leuchtet auf und bekommt ein Schild mit Linie. Ein kleiner Gag je Folge ohne Figur (Teil 21: Hammer auf dem Zahnschmelz, „ZAP!“).
6. **Schrift:** Kopf „HOW YOUR BODY WORKS“, „PART N: TITEL“, Fortschrittsbalken, Etikett je Abschnitt, große Wort-für-Wort-Untertitel, Schilder mindestens 40 px. Alles aus `render.py` und `overlay.js`, nicht neu gestalten.
7. **Ton:** Stimme Zephyr, echte Geräusche zu jedem Ereignis, keine Musik darunter.
8. **Ende:** Frage zum Mitreden mit zwei Möglichkeiten im Bild, dann Teaser mit dem aufgeschnittenen Organ des nächsten Teils und „Follow for part N+1“.

**Neu ist in jeder Folge:** Organ, Ort, Licht und Tageszeit, Hook, Gag und Kamerawege (QUALITAET.md Punkt 11). Die Eisdiele also nicht in der nächsten Folge wiederholen.

## Bauteile (`tools/body_look/`, fertig zum Wiederverwenden)
| Datei | Inhalt |
|---|---|
| `netz.js` | `netz()` macht aus einer Distanzfunktion ein glattes Organ, `schnitt()` malt die Schnittfläche, dazu `smin`, `smax`, `noise3`, `fbm` |
| `zahn.js` | `jawCut()` Kieferblock (öffnen, Zahnfleisch zieht zurück, Leuchten, Kälte, Signal), `gumRow()` Zahnreihe, `toothWhole()`, Materialien `wet`, `noiseBump`, Leitungen `tube` |
| `dentin.js` | `dentinBlock()` Zellen, Röhrchen, Nervenenden, Blutgefäße unter dem Mikroskop, Haar als Maßstab |
| `mund.js` | `mouth()` Mundraum mit Zunge, Gaumen, zwei Zahnreihen |
| `hirn.js` | `brain({hotAt})` Gehirn mit Kleinhirn und Hirnstamm, `userData.hot(0..1)` lässt die Stelle `hotAt` glühen (Hypothalamus: `[0.28, -0.32, 0.03]` auf der Schnittfläche) |
| `magen.js` | `stomach()` einfacher aufgeschnittener Magen mit Säure und Blasen (nur Teaser in Teil 21, besser `bauch.js`) |
| `bauch.js` | `belly()` Magen mit Deckel, 3 Muskelschichten, Essen, Dünn- und Dickdarm auf Ständer, `update(t,{waves, open, fill, drop, shake, gut, gutShake, glow})`, `schlauch()` für beliebige Schläuche |
| `darmrohr.js` | `gutTube()` Dünndarm längs offen mit Zotten, Saft, Luftblasen, Essensresten, Besen, Hormonperlen, `update(t,{waves:[[x, amp, breite]], gas, crumbs, broom, motilin, dry})` |
| `glattmuskel.js` | `smoothMuscle()` glatte Muskelzellen, Schrittmacherzellen, Haar als Maßstab, `update(t,{beat, wave, pace, glow})` |
| `bibliothek.js` | `library()` alte Bibliothek bei Nacht, dazu `sign()`, `pillow()`, `drum()`, `classroom()`, `bed()`, `stand()` |
| `haut.js` | `skinBlock()` Hautblock mit Haar, Muskel, Kältesensor |
| `muskel.js` | `muscle()` aufgeschnittenes Muskelbündel, `update(t,{shake, heat, glow})` zittert, Wärme steigt auf |
| `gefaess.js` | `vessel()` Blutgefäß längs offen mit roten Blutkörperchen, `update(t,{narrow, flow, glow})` |
| `eis.js` | `parlour()` Eisdiele als Ort, `scoop()`, `cone()`, `sprinkles()`, `marble()`, Nebel `puffs()` |
| `finger.js` | `finger({cut, base, seed, drops})` ganze oder aufgeschnittene Fingerkuppe mit Nagel, Rillen, Fett, Knochen, Gefäßen, Nerv, `update(t,{wrinkle, deflate, open, narrow, fire, flow, wet, glow})`, `pipes()` für Leitungen |
| `fingerhaut.js` | `printBlock()` Hautblock mit Rillen und spiraligen Schweißgängen, `ductCut()` Gang von innen mit Salz und Nerv, `arteriole()` kleine Ader mit Muskelringen, `tissue()` Hintergrund |
| `auge.js` | `eyeCut()` aufgeschnittenes Auge mit schwebenden Fäden (Teaser in Teil 23, Grundlage für Teil 24) |
| `pool.js` | `pool()` sonniger Pool mit Villa und Palmen, dazu `jetty()`, `duck()`, `sponge()`, `grape()`, `marble()`, `bowl()`, `scissors()`, `swimRing()`, `tub()` |
| `pruef.js`, `pruef2.js`, `pruef3.js` | Prüfstand für alle Modelle (`pruef2.js`: Teil 22, `pruef3.js`: Teil 23) |
| `tools/body_zahn/shots.js` | dazu Blitz `lightning()`, Schilder `chip()` und `call()`, Funkeln `star()`, Nervenkabel mit Impulsen bis ins Gehirn |

Neue Organe immer als eigene Datei in `tools/body_look/` bauen und hier eintragen. Freie 3D-Modelle nur ansehen und ausmessen, aus mehreren Vorlagen und echten Maßen selbst bauen. Nie eine fremde Datei oder Textur ins Video oder Repo, nie ein einzelnes Modell 1:1 nachbauen (Ali 23.12.: „nicht 1:1 kopieren“).

## Ablauf
0. `lauf/body.md` und Log lesen. Heute schon ein Video eingeplant → nichts tun, kurz melden. Termin: `python3 tools/naechster_termin.py body`, YouTube-Zeit: `python3 tools/zeitplan.py body`.
1. Thema und Fakten: Arzt-Regeln unten. Text mit 10 Abschnitten A bis K (ohne J), 170 bis 185 Wörter, 70 bis 76 s.
2. `cp -r tools/body_zahn tools/body_<thema>`, `frames/` und Tondateien leeren. `script.py` (Text, Zahlen in `NUM_SYL`), `render.py` (Titel, Etiketten, „FOLLOW FOR PART“), `sfx.py` (Geräusche) und `shots.js` (Szenen, eigener Pfad zu `timeline.json`) neu schreiben.
3. Stimme: zuerst in `vo.py` `START, END = [0, 0], [0, 0]` setzen (die Werte dort schneiden nur die Aufnahme von Teil 21 zu), dann `python3 vo.py GEMINI_KEY_BODY_ICHI` (Name des Schlüssels, den Wert nie ausgeben; 2 kurze Blöcke, höchstens 2 Aufrufe). **Nur den reinen Text schicken, eine Stil-Anweisung wird sonst vorgelesen.** Danach `tools/stimme_pruefen.py`, `tools/rauschen_pruefen.py`, `tools/cars_compare/stimme_verlauf.py`, dann `align.py`.
4. Einmal pro Container: `cd tools/cars_look && npm i`. Standbilder: `node tools/cars_look/render.mjs tools/body_<thema>/shots.js /tmp/s 1.0,2.4,… 4`. Jede Einstellung ansehen, mindestens 3 Runden ausbessern, dann neben `massstab/body.jpg` legen.
5. Alle Bilder: `node tools/cars_look/render.mjs … tools/body_<thema>/frames 0:<N> 4` (Teil 21: rund 45 Minuten; bricht es ab, einfach neu starten, fertige Bilder bleiben). Rund 2 Stunden für Standbilder und Rendern einplanen.
6. `python3 tools/build.py tools/body_<thema> videos/HowBodyWorks_PartN_<Thema>.mp4`, dann Stimme, Rauschen, Standbilder am fertigen Video prüfen. Master mit crf 16, danach `hochskalieren.py` (QUALITAET.md Punkt 13), das hält die Datei unter 100 MB.
7. Hochladen: `python3 tools/upload/video_repo.py videos/<Datei>.mp4` (landet in shorts-videos; das Video nicht in dieses Repo committen).
8. Einplanen über Buffer: `BUFFER_KEY_BODY="$BUFFER_KEY_TINY" python3 tools/upload/buffer_post.py --niche body --video-url <Adresse> --thumb-offset <ms> --networks tiktok,instagram --due-at … --title … --text …`, YouTube getrennt mit eigener Zeit, `#shorts` im Titel und Quellen in der Beschreibung. Bei Fehler nicht blind wiederholen, erst Buffer prüfen.
9. ✓ im Serienplan, Log (höchstens 3 Einträge), `VERLAUF.md`, `lauf/body.md`, committen, pushen. Kurze Nachricht an Ali mit Bildern und der schwächsten Stelle.

## ARZT-REGELN (ab Teil 11, Pflicht)
1. **Faktencheck:** jede Zahl und jede Aussage „Zelle X macht Y“ vor dem Rendern prüfen (Lehrbuch-Wissen, StatPearls/NCBI, Kenhub). Im Zweifel weglassen oder „about“. Zahlen mit Bezug sagen („per cell“, „per day“).
   Bekannte Fallen: neue rote Blutkörperchen ≈ 2–3 Mio./s (nicht 11 Mio.); Antigen zum Lymphknoten bringen v. a. **dendritische Zellen**; Antikörper ≈ 2.000/s **pro Plasmazelle**; erste Antikörper erst nach 5–7 Tagen.
2. **Echte Anatomie:** mindestens 1 Szene zeigt den echten Aufbau mit Fachnamen (z. B. epidermis / dermis / subcutis).
3. **Fachwort + Alltagswort** zusammen beschriften (`scab = dried clot`, `granulation tissue` + „why a healing wound looks pink“).
4. **„Das siehst/spürst du selbst“:** mindestens 1 Szene erklärt etwas, das der Zuschauer an sich kennt (rot, warm, Schorf, rosa Narbe, Muskelkater).
5. **Beschriftungen mind. 32 px** (Handy).
6. **Quellen** in die YouTube-Beschreibung: 1–2 Zeilen „Sources: …“ (nur Namen, keine Links mit < >).

## Feste Vorgaben
**Vor dem Einplanen immer `tools/upload/hochskalieren.py` (1440×2560, QUALITAET.md Punkt 13).** Gestaltet auf 1080×1920, 30 fps, −14 LUFS, über 62 s (TikTok zahlt erst ab 1 Minute). Englisch. Sachlich erklären, **keine medizinischen Ratschläge, keine Gesundheitstipps.**

## Kanal
- Konto ichiichii631@gmail.com. Englisch. Rhythmus täglich 19:31 Berlin, genau 1 Teil pro Tag.
  Liegt in `body_queue.txt` ein fertiges Video, zuerst das posten.
- Datei: `videos/HowBodyWorks_PartN_<Topic>.mp4`.

## Serienplan
1 Heart ✓ · 2 Lungs ✓ · 3 Brain ✓ · 4 Muscles ✓ · 5 Bones ✓ · 6 Stomach ✓ · 7 Eyes ✓ · 8 Sleep ✓ · 9 Blood ✓ · 10 Immune System ✓ (YouTube offen) ·
11 Skin ✓ (16.12.) · 12 Ears ✓ (17.12.) · 13 Liver ✓ (18.12.) · 14 Kidneys ✓ (19.12.) · 15 Nerves & Reflexes ✓ (20.12.) · 16 Taste (eingeplant 21.12.) · 17 Goosebumps (gebaut 21.12., am 22.12. im v3-Look neu gerendert, eingeplant 22.12., Ende sagt „Next: why you get hiccups“) · 18 Hiccups ✓ (gebaut 22.12. im v3-Look, eingeplant 23.12.) · 19 Yawning ✓ (gebaut 24.12., eingeplant 24.12., letzter Teil im alten Stil) · 20 Why you shiver ✓ (gebaut 24.12. im neuen Stil, eingeplant 25.12.) · 21 Ice cream and teeth ✓ (eingeplant 26.12.) · 22 Stomach growling ✓ (gebaut 25.12., eingeplant 27.12.) · 23 Wrinkly fingers ✓ (gebaut 26.12., eingeplant 28.12.) · 24 Eye floaters, the tiny threads that float through your eye (in Teil 23 angekündigt)
Teil N = höchste Nummer in `videos/HowBodyWorks_Part*` + 1. Nach dem Posten hier das ✓ setzen.

## Was funktioniert (aus den alten Teilen, gilt weiter)
- Hook als Widerspruch und Auflösung später im Video; Ursache → Wirkung sichtbar als Kette; Zähler mit großer Zahl.
- Geld-Check 07.12.: Kreisdiagramme in den ersten 3 s halten schlecht → Bild 0 konkret (Organ/Handlung + Zahl).
- Geld-Check 14.12.: Widerspruch + Alltagshandlung (Teil 4 Muskeln) lief am besten (IG 1.660 Aufrufe, TikTok Ø 20,8 s).
- Teaser verbindet das nächste Thema mit dem aktuellen. IG-Erstkommentar nicht versuchen.

## Log (neueste unten, max. 3)
- 2026-12-24 15:40 Teil 20 Why you shiver (66,8 s, Zephyr in 2 Aufnahmen, neuer Stil, Titel B), eingeplant 25.12.: TikTok 6b2d1fa0f3f624c49fe425c7 / IG 6b2d1fa03c91e9ee39a6e755 um 19:31, YouTube 6b2d1fc73c91e9ee39a6fa24 um 19:41. Quellcode tools/body_zittern. Nächster neuer Teil = 22 Magenknurren (21 steht schon).
- 2026-12-25 14:45 Teil 22 Stomach growling (67,5 s, Zephyr in 2 Aufnahmen, neuer Stil, Titel B), eingeplant 27.12.: TikTok 6b2e734b1190b2fe849a842f / IG 6b2e734c1190b2fe849a8430 um 19:31, YouTube 6b2e736473b72b98a4b07d96 um 20:01. Quellcode tools/body_knurren. Nächster neuer Teil = 23 Schrumpelfinger im Wasser.
- 2026-12-26 11:25 Teil 23 Wrinkly fingers (73,8 s, Zephyr in 2 Aufnahmen, neuer Stil, Titel A), eingeplant 28.12.: TikTok 6b2f956173b72b98a4103d21 / IG 6b2f956273b72b98a4103d23 um 19:31, YouTube 6b2f958273b72b98a41041c7 um 20:11. Quellcode tools/body_falten. Nächster neuer Teil = 24 Fäden im Auge.
