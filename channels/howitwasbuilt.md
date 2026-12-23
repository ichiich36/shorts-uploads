# How It Was Built – Kanal-Handbuch (Bau-Kanal)

> **23.12.2026 Ali, gilt für jedes neue Video: MEHR RENDERZEIT, MEHR DETAILS.** „Plane für alle Videos mehr Rendering-Zeit ein … also mehr Details und mehr Struktur und Textur reinbringen.“ Rendern darf doppelt so lange dauern wie bisher (auch 2 Stunden), ältere Zeitangaben sind keine Obergrenze. Pflichtliste: `channels/agenten/QUALITAET.md` Punkt 9, Maßstab mit Vergleichsbild: Punkt 10.

> **VERBINDLICH 3D, AB 22.12.2026 ab Folge 25 (Ali: „mache doch bau chanel in 3d, da jetzt opus 5.6 da ist. gib dein bestes. still kannst du frei entscheiden.“).** Neue Folgen entstehen im Stil „Lebendiges Museumsmodell“: aufgeschnittene 3D-Modelle mit echtem Licht, Wasser und kleinen Arbeitern. Ordner, Regeln und Ablauf: **`tools/howitwasbuilt/3d/README.md` (zuerst lesen)**, Vorlage zum Kopieren: die neueste Folge, zurzeit `tools/howitwasbuilt/3d/ep27/` (Golden Gate). **Ab 23.12. (Ali): mehr Details, Struktur und Textur, Renderzeit spielt keine Rolle, kein flackernder Tisch – Regeln im README-Abschnitt „Mehr Details, mehr Renderzeit“.** Skript, Stimme, Tonpegel, Zeitplan und Posten bleiben wie unten. Kein Karim in 3D. Der alte Ordner `v3d/` (Low Poly) bleibt Archiv. Die Blöcke zu 2D Look v3 darunter gelten nur noch für die schon fertigen Folgen 21 bis 24.
> **Von Ali bestätigt am 22.12.2026 („ja, perfekt. so übernehmen“): alle neuen Folgen ab 25 in diesem 3D-Stil.**

> **(Abgelöst durch 3D, siehe oben) 2D Look v3, Folgen 21 bis 24.** Jede neue Folge = 2D-Film mit dem Baukasten `tools/howitwasbuilt/lib/look/` (README dort zuerst lesen, `L.finish`, `L.moveCut`, Lichtstimmung je Szene, ein Schild, gefüllter Vordergrund, Karim packt mit an), Detail-Niveau wie `tools/howitwasbuilt/ep19_2d/` (Forbidden City 2D, von Ali gelobt) und die Karte nach den Karten-Regeln unten. Vorlage zum Kopieren: die neueste umgerüstete Folge (zurzeit `ep23`). Die Blöcke „AB 18.12.“ (Basis ep14) und „AB 15.12. 3D“ weiter unten sind nur noch Vorgeschichte: Was dort zum Aussehen steht, gilt nicht mehr, wenn es dem Look v3 widerspricht.

> **Look v3, gilt ab Folge 21 (Alis Wunsch vom 22.12.2026):** Inhalt, Stimme und Karim bleiben, Bild und Animation werden so reich wie beim neuen IT-Beispiel. Baukasten und Regeln: `tools/howitwasbuilt/lib/look/README.md`. Kurz: jede Szene mit eigener Lichtstimmung, Relieflicht und Leuchten über alles (`L.finish`), weiche Übergänge statt harter Schnitte (`L.moveCut`), immer nur ein Schild oben, unteres Drittel mit Vordergrund gefüllt, Karim packt mit an, Karte mit sichtbarer Küste. Muster für einen Innenraum: ep22 (`shed`), für Außen: ep21. Umgerüstete Folgen liegen als `videos/HowItWasBuilt_<Nr>_<Name>_v2.mp4`.


> **AB 22.12.2026: LOOK-VORLAGE = `tools/howitwasbuilt/ep19_2d/` (Forbidden City 2D).** Ali: „Das Video ist perfekt geworden. Die Videos habe ich jetzt immer so gemacht.“
> **Look-Baukasten ab 22.12.: `tools/howitwasbuilt/lib/look/` (zuerst README.md dort lesen).** Für neue Folgen: lib.js, `L.finish` als letzter Schritt vor Titel und Untertitel, `L.moveCut` für Übergänge, immer nur ein Schild und ein gefüllter Vordergrund. Beispiel für einen beleuchteten Innenraum: `shed` in ep22/look.js.
> Neue Folgen in diesem Look bauen (Licht, Details, Bewegung, `lib.js`). Einzige Ausnahme ist die Karte:
>
> **Version 2 (22.12., nach Alis Wunsch „mehr Details, mehr auf Beleuchtung achten, Umgebung, Hintergrund, mehr Textur“, auch die Animation verbessern):** `lib_c.js` enthält
> Material-Texturen (`tex`, `texFloor`, `wearFloor`, `crack`), Requisiten (`ding`, `banner`, `brazier`, `crate`, `barrel`, `logPile`, `blossom`), Lichtstimmung je Szene (`wash`) und Schlagschatten (`cast`).
> Arbeiter (`fig.txt`) haben jetzt Kragen, Ärmel, Gürtel, geflochtene Hüte, Blinzeln und Armschwung. Karim (`K` in `lib_b.js`) wechselt auf gesprochene Wörter die Geste, neigt den Kopf und läuft in manche Szenen hinein. Karims Aussehen bleibt gleich.
> Untere Bildhälfte nie leer lassen: Boden mit Textur, dazu ein bis zwei Requisiten. `wash` mit Kühlanteil höchstens etwa 0,35, sonst wird der Boden zu dunkel.
>
> **Karte ab 22.12.** Ali: „hat das nicht so viel Sinn ergeben, weil das wurde dann auf Wasser gebaut. Achte darauf, wo du das genau zeigst, plus nimm die Animation aus dem 3D … nur fürs Mappen.“
> - Umgesetzt in Version 2 von ep19_2d (22.12.): `makeMap`-Aufruf in scenes9.js, Meer blaugrau statt beige (map.js), Zoom endet bei k = 104 mit Küste im Bild. Diese Karte übernehmen. In Version 1 stimmten die Koordinaten, aber das Land war eine leere beige Fläche, dazu Wolken und ein gezeichneter Palast darauf. Das sah aus wie Wasser.
> - Stattdessen die Kartenanimation der 3D-Folgen nach Alis Prompt nehmen: `v3d/ep18/map.js` mit den `makeMap`-Aufrufen in `v3d/ep18|ep19|ep20/hiwb.js` (Forbidden City: ep19). Ruhiger Zoom, roter Kreis, Name des Bauwerks am Ort, Meere und Gebirge beschriftet. Nur die Karte, der Rest bleibt 2D.
> - Nichts auf die Karte legen: kein Gebäude, keine Wolken, keine Vögel, keine Wellenringe.
> - Land und Wasser müssen auf jedem Standbild sofort zu unterscheiden sein: im Endbild ist eine Küste oder ein beschriftetes Gebiet zu sehen, Meere sind beschriftet, der Punkt liegt klar auf Land. Koordinaten nachschlagen, dann Anfang, Mitte und Ende der Karte als Standbild prüfen.

> (Vorgeschichte, für das Aussehen gilt Look v3 oben) **AB 18.12.2026 (20:53) WIEDER 2D-CARTOON, STIL v3 – Alis Entscheidung, gilt für alle neuen Folgen ab Ep21.**
> Ali: „Du musst unbedingt den Baukanal wieder im alten Stil bauen … nicht zu alt, sondern wo alles nochmal verbessert wurde,
> Schattierung, mehr Details … 3D ist gut, aber dein 3D für Baukanal passt einfach gar nicht. … den vorletzten Schritt nehmen, bevor du auf 3D gewechselt bist.“
> - **Basis = letzte 2D-Folge vor dem 3D-Wechsel: `tools/howitwasbuilt/ep14/` (Chichen Itza 2D, Stil v2)**, Look-Referenz Ali: Ep11 Aquädukte
>   (`videos/HowItWasBuilt_11_RomanAqueducts.mp4`, Screenshot: Pont-du-Gard-Bögen, Karim + Arbeiter, weiche Wolken).
> - Karim, Arbeiter, Untertitel y 1260, Engine, Ton, Stimme: alles wie Stil v2 (Abschnitt „Stil v2 + Logik-Check“ und „Ablauf“ unten).
> - **Dazu Stil v3 = sichtbar mehr Schattierung und Details**: Pflichtliste in `channels/howitwasbuilt_stil.md`, Abschnitt „Stil v3“.
> - Weiter Pflicht aus der 3D-Zeit: **Karten-Einblendung** (`v3d/ep18/map.js` ist reines Canvas-2D, läuft auch in film.js; siehe „Karten-Einblendung“ unten),
>   `channels/agenten/QUALITAET.md` (Hook ab Bild 0, keine Schwarzblenden, Frage am Ende), Titel-Test, YouTube-Abstand, Ton ohne Bibliotheksmusik.
> - **Kein 3D mehr für neue Folgen.** `v3d/` ist Archiv; Abschnitte „NEUER LOOK ab Ep18“ und „Stolperfallen … in 3D“ gelten nur noch für die Karte und Ton-Pegel.
> - Die schon eingeplanten 3D-Folgen 17–20 (19.–22.12.) bleiben, solange Ali nichts anderes sagt.
> - Erste v3-Folge: Ali in der Nachricht Vorher/Nachher-Standbild (ep14 vs. neu) zeigen.
>
> ~~AB 15.12.2026 NEUES FORMAT: 3D mit TAG-NACHT-VERLAUF~~ (abgelöst am 18.12., Text nur noch zur Info) (Ali: „Die 2 Channels müssen ab jetzt in dem Stil bauen“, dann für Bau:
> „Tag-Nacht-Verlauf, dass es nicht konstant schwarz ist“). Gilt für alle neuen Folgen.
> **Vorbild und Vorlage: Folge 09 Notre-Dame** `tools/howitwasbuilt/v3d/ep09/` → `videos/HowItWasBuilt_09_NotreDame.mp4` (82 s, Ali: gut, direkt in Buffer).
> Anleitung: `tools/howitwasbuilt/v3d/ANLEITUNG.md` (Abschnitt „Bau-Kanal ab Folge 09“). Kurz:
> - Low-Poly-3D in three.js, **kein 2D-Cartoon und kein Karim** (Arbeiter = Low-Poly-Figuren mit Fackeln/Werkzeug).
> - **Tag-Nacht-Verlauf mit `daynight.js`**: Außenszenen wechseln über das Video zwischen Abendrot, Tag, Nacht und Morgen
>   (z. B. Aufhänger im Abendrot, Bauzeit als Zeitraffer mit mehreren Tagen, Baustelle am Tag, Fenster/Fackeln bei Nacht, Schluss im Sonnenaufgang). Nie das ganze Video schwarz.
> - Stimme Sadachbia, nur reiner Text: `tts_bau.py` → `trim_tts_tail.py` → **`align_pauses.py`** (Satzgrenzen aus Sprechpausen; Gemini-Zeitstempel lagen bis 3 s daneben).
> - Ton nur echte Aufnahmen: `mix_real.sh` (Musik aus tools/audio/music, Geräusche aus tools/audio/sfx auf die passenden Sätze, −14 LUFS). Kein Sinus-Bett aus build.sh.
> - Weiter gültig: Englisch, 190–215 Wörter, > 62 s, Untertitel unten (y 1745), Titel ohne Kasten, Text synchron (Ereignisse auf `wt(satz, wort)`),
>   echte Maße, „alles steht auf etwas und ergibt Sinn“, erst Standbilder prüfen. Die 2D-Engine (stil-v2, epNN/film.js) ist nur noch Archiv.

Diese Datei reicht für einen kompletten Lauf. Englische Videos, Deutsch mit dem Nutzer (Ali), kurz.

## Kanäle
- **Ab 10.12. alle 3 Netzwerke über das eigene Bau-Buffer-Konto (Ali, 09.12.)**, ein Befehl:
  `python3 tools/upload/buffer_post.py --niche bau --video-url <raw-URL> --title "<Emoji> How X Was Built #shorts" --text "<Emoji> How X Was Built. <Beschreibung> #tags" --thumb-offset 4000`
  (Key-Env BUFFER_KEY_HOWITWASBUILT, nie ausgeben). `--text` ist die Caption für TikTok/Instagram: Titelzeile vorne mit reinschreiben. Ein Versuch pro Netzwerk, nach ~1–2 min `--status <ids>` → alle „sent“ + Links.
  Kanäle: TikTok howitwasbuilt.tv, YouTube howitwasbuilt, Instagram howit_wasbuilt. Metricool, Windsor-Posting und Make für Bau nicht mehr nutzen (altes MCP-Buffer-Konto auch nicht).
- Video-URL: `https://raw.githubusercontent.com/ichiich36/shorts-uploads/main/videos/HowItWasBuilt_NN_<Thema>.mp4`.

- **Zeitplan (Ali 11.12.):** Wie oft und wann gepostet wird, steht in `PLAN_EINSTELLUNGEN.md` auf main (Abschnitt Bau, fehlt er: 1 Post um 16:57). Zuerst `python3 tools/zeitplan.py bau` (aus main bzw. Branch claude/project-thread-mvfo9t holen): „FREI … SOFORT“ = jetzt posten, „FREI … --due-at <Zeit>“ = mit `--due-at` einplanen, danach `--status` muss „scheduled“ zeigen.

## Format (vom Nutzer festgelegt – NICHT ändern)
- **2D-Cartoon Stil v3 (ab 18.12. wieder, siehe oben; 3D 15.–18.12. ist Archiv)**, 1080x1920, 30 fps, **190–215 Wörter, Video > 62 s** (TikTok zahlt erst ab 1 Minute).
- Stimme: **AB 08.12.2026 Gemini-TTS, Stimme Sadachbia** (jüngere, lockere Variante, Probe `jung_sadachbia.mp3` in /mnt/project-files/bau-kanal/stimmproben/), nur mit dem Bau-Key (nie den Lit-From-Within-Key, Key nie ausgeben). Aufruf: `cd tools/howitwasbuilt/epNN && python3 ../vo_gemini.py vo/script.json vo` → vo/vo.wav + vo/timing.json (gleiches Format wie vo.py). Key-Env: `Bau_Gemini_API_Key`. Vorher `pip install soundfile` (fehlt im frischen Container). Getestet 09.12.: ~73 s Audio bei ~194 Wörtern, ca. 1 s Pause zwischen Sätzen. Nur reinen Text schicken, keine Regie. Free Tier: 10 Requests/Tag, Reset ~9 Uhr Berlin, eine Folge = 1 Request. Wortzeiten sind aus Pausen geschätzt: vor dem Rendern Standbilder/Lip-Sync prüfen. Danach wie gewohnt vo_clean + timing.js. Kokoro `bm_fable` (vo.py) nur noch als Notfall-Rückfall, falls Gemini ausfällt. Fertige Folgen 07/08 bleiben mit Kokoro.
  (GitHub-Release thewh1teagle/kokoro-onnx „model-files-v1.0“) nach `$KOKORO_DIR` (Standard /tmp/kok).
- Hauptfigur **Karim**: immer gleich (runder weißer Kopf, Seil-Arme/-Beine, einfache Cartoon-Hände in Kopffarbe (seit 09.12., `hand2` in stil-v2/karim.js; keine schwarzen Gabel-Hände mehr), Kopf schattiert, Hals+Ausschnitt ein Teil,
  T-Shirt-Ärmel mit dem Kleid verbunden), **nur die Kleidung wechselt je Epoche** (`stick2.py`: egypt, romeb, china, modern …).
- **Gesicht neutral** (EXPR "neutral"), Mund bewegt sich beim Sprechen. Ausdruck nur wechseln, wenn die Geschichte es wirklich braucht.
- **Karim bewegt sich natürlich:** Er ist ein Objekt der Welt (engine.hero_world): Zoomt/schwenkt die Kamera, geht er mit
  (nie starr stehen bleiben, während der Hintergrund sich bewegt). Nach Cuts woanders stehen (links/rechts/Mitte), zur Szene zeigen.
  Er darf mitlaufen (`walk`), mithelfen (`inscene`: in die Szene treten, skaliert, z. B. Block schieben, Rad drehen), Stein hochwerfen,
  Block tragen (`lift`). Spricht nie mit anderen Figuren.
- Hintergrund-Arbeiter: alle verschieden (Kleidung, Kopfbedeckung) und **reagieren** auf das Geschehen (staunen, nicken, zeigen, lachen; `face`/`nod`/`point` in stil-v2/film.js).
- Schatten an. Text und Bild exakt synchron (Ereignisse auf Wort-Zeiten `wt()`).
- Untertitel: max. 3 Wörter, **eine Zeile auf ca. 2/3 der Höhe (y 1260, seit 09.12.; vorher 1745)**, weiß mit Kontur, Schlüsselwörter gelb; Titel oben **ohne schwarzen Kasten**. Keine Gesichter auf Untertitelhöhe, nichts Wichtiges im unteren Fünftel.
- Lautheit −14 LUFS. Erst **Standbilder** prüfen (8–24), dann rendern.

## Stil v2 + Logik-Check (seit 09.12.2026, Mindeststandard)
**Pflichtlektüre vor jedem Video: `channels/howitwasbuilt_stil.md`** (Licht, Verläufe, Formen, Texturen, Tiefe, Figuren, Logik-Check, Untertitel).
Zusätzlich vor jedem Rendern: **Größen-Check** aus `channels/howitwasbuilt_kritik.md` (Abschnitt „Größen und Proportionen“): Werkzeuge, Steine, Seile, Tiere und Türen mit Hand und Körpergröße der Figur vergleichen. Nahaufnahme = Kamera-Zoom, nie ein Objekt einzeln hochskalieren. Karims Cartoon-Kopf bleibt wie er ist, der Maßstab gilt für alles, was er anfasst oder neben ihm steht.
Neue Folge so aufsetzen: Ordner `tools/howitwasbuilt/epNN/` anlegen und `style.js`, `karim.js` und `index.html` aus `tools/howitwasbuilt/stil-v2/`
kopieren (index.html lädt style.js vor karim.js). `engine/` aus dem Animation-Studio-Skill dazu. Bausteine (Helfer, `worker` mit
`perch`/`face`/`nod`/`point`, `wHand2`, `llama2`, `hut2`, `peak2`, `ridgeCity2`, `SUB_Y`, `subs`) aus `stil-v2/film.js` übernehmen.
Pro Szene zuerst `ST.setLight(...)`, dann zeichnen. Vor dem Rendern Standbilder (Totale + Nahaufnahmen) gegen Abschnitt 8–10 der Stil-Datei prüfen.

## Stolperfallen aus Ep10 (Eiffelturm, 11.12.2026)
- Proportionen: Bühne/Tisch/Werkbank für Karim auf G0 höchstens 0,9 m = 280 px über dem Boden (312 px/m bei KS 0.42). Die erste Bohrmaschine stand 1,8 m hoch, Karim kam nicht ran.
- Karims Arm reicht ca. 250 Einheiten = 105 px ab Schulter (x+46, G0−330): Werkzeugpunkte dicht an ihn legen, sonst wird der Seil-Arm zur langen Linie.
- Nahaufnahmen: vorher ausrechnen, welcher x-Bereich sichtbar ist (fx ± 540/z). Liegt eine Figur auf der Kante, fx verschieben oder z erhöhen, bis sie ganz drin oder ganz draußen ist. Figuren über dem Ziel: z ≥ 2 und fy klein (Turmspitze, Kräne).
- Pferd/Wagen: mit Karim im Vordergrund Gespann auf y 1420 mit s 0.9–0.95, langsam (≤ 30 px/s) fahren lassen, damit das Pferd nie aus dem Bild läuft.
- Arbeiter mit Kappe: `worker()` zeichnet für Folgen ab 1850 eine Schirmmütze (`globalThis.__CAP`), `cap:false` schaltet sie aus.

## Stolperfallen aus Ep11 (Aquädukte, 12.12.2026)
- Gemini-Satzgrenzen nachprüfen: `ffmpeg -af silencedetect=noise=-38dB:d=0.18` listet die Pausen; Silbenzahl pro Satz grob gegen die Pausen halten. Die Grenzen von vo_gemini.py passten hier, auch wenn ein Satz mit 4,4 Wörtern/s auffällig schnell wirkte.
- Lange Dinge in echter Größe (6-m-Tisch = 1870 px) nicht verkleinern: Kamera daran entlang schwenken (cam x animieren), Figuren an beiden Enden.
- Große Bauwerke (Kran, Bogen 4,8 m) in die Tiefe stellen (Maßstab 0,45–0,5, Bodenlinie höher) und Karim groß in den Vordergrund: so stimmen die Proportionen und Karim bleibt Hauptfigur.
- Nahaufnahme-Rand: auch Werkzeuge rechnen. Eine Figur außerhalb, deren Hacke ins Bild ragt, wirkt wie ein schwebendes Werkzeug: Figur spiegeln (flip), damit das Werkzeug von der Kante weg zeigt.
- Labels kollidieren mit Köpfen, wenn Figuren hoch stehen (auf Mauer/Deckplatte, Kopf bei y≈500): dann Labels unter die Untertitel (y≈1440) oder nur in der passenden Phase zeigen.
- Unter dem Abspann alle Szenen-Labels ausblenden (`if (t < S.endCard)`), sonst stapeln sie sich mit der Endkarte.
- Eine Nahaufnahme unter 1,5 s wirkt wie ein Ruckler: zweiten Schnitt dann weglassen.

## NEUER LOOK ab Ep18 (Borobudur, 17.12.2026) – ARCHIV seit 18.12. (zurück zu 2D). Weiter gültig: Karten-Einblendung und Ton-Pegel
Vorlage: `tools/howitwasbuilt/v3d/ep18/hiwb.js` kopieren und nur Bauwerk/Szenen tauschen.
- Welt im Toon-Look: `MeshToonMaterial` mit 3-Stufen-Rampe (105/185/255) + Konturen (Inverted Hull, 2,2 px, Teilfarbe ×0,45, Normalen per `mergeVertices` glätten). Bunte Palette (Gras #5DAA4A, Reis #9BD35A, Kleidung bunt), `NeutralToneMapping`, 2D-Filter `saturate(1.12) contrast(1.05)`.
- Nahaufnahmen im Kupplungs-Look des Autos-Kanals (Teil 18): eigener Renderer 980×940 im abgerundeten Rahmen (x 50, y 455, Radius 34), Hintergrund #F4F1EA, 2-Stufen-Toon [150,255], Kontur 2,6 px, Schnittflächen schraffiert, Farben Stein #A9B2C4 / Grün #74AA9A / Blau #8391CE / Gelb #E6B94E / Akzent #E54828, IBM Plex Mono 600 („FIG. 18-1 … HALF SECTION“, „SLOW MOTION · NOT TO SCALE“), Labels mit Führungslinien. Die Welt dahinter wird unscharf und dunkler (`blur(7px) brightness(0.62)`). Kamera FOV 30: vorher Breite rechnen (2·d·tan15° muss das Teil + Rand fassen), sonst wird abgeschnitten.
- Alis Farb-Prompt (17.12.) steckt in `toon()`/`grade()`: Schatten kühl Richtung Navy (#2E3E66), Lichtseiten wärmer, weiches AO am Fuß (0,68 → 1 bis 2,4 m Höhe), Höhennebel + Talnebel nachts. Nachts feste Palette pro Material: Stein #6E7380/#4A4E58, Wald #3A6B55/#1F4A3F, Dächer #B8324A → #7A2A4A, Himmel #2E3E66 (Horizont) → #1B2638 (Zenit) mit Dithering, Mond #9DB4E8 als kühles Randlicht von HINTER dem Bauwerk (sonst keine Licht-/Schattenseite). Warme Fenster #F5D9A0 mit Lichtfleck am Boden, Orange #F26A1B nur auf dem Fokus (Fackeln). Bloom NUR aus Ebene 1 (Fenster, Mond, Fackeln): `obj.layers.enable(1)`.
- Tag-Nacht laut Alis Wahl: Bau vom Morgen bis Abend, Schluss in der Nacht (Regen/Abend → Nacht).
- **Alis Design-Spezifikation (17.12., gilt verbindlich)**, umgesetzt in ep18 Version 2: Exposure 1.0; Tagespaletten als feste sRGB-Stufen (Stein #9A9182/#6F6A62/#3F4048, Dschungel #5C9A4E/#24523E, Palmen #8DBF5A, Lehm #B9774A, Holz #A86F3D, Vulkane #6C7A92 zum Horizont aufgehellt), Himmel-Presets `PRE.sunrise/day/golden/dusk/night` (Tag #BFD9EC→#4A86C8, Gold #FFC778→#6E92C9, Sonnenaufgang #F6B98F→#5A78B0 mit Nebel #E9D6C4), Verteilung ~60 % Tag / ~30 % Gold+Aufgang / ≤10 % Nacht. Konturen #2A2622, 1,8 px vorne → 1,0 px hinten, fern weg. Echte Sonnen-Schatten (Shadow-Map 2048, nur nahe Objekte werfen). Wolkenschatten im Shader. Bloom nur Sonne, Fackeln (#FFB75A), Akzent #F26A1B (nur Leitfackel), nachts Fenster und Mond. Jede Szene bewegt sich (Vögel, Rauch, Seilzug-Dreibein, Treppen-Arbeiter). Harte Schnitte, Abblende 6–7 Frames nur bei Kapitelwechsel (Szenen 2, 7, 11), Nahaufnahme als Schnitt ohne Aufzoomen. Untertitel 78 px, max. 3 Wörter, 6-px-Kontur #1A1A1A, Mitte bei 65 % Höhe, x-Mitte 470 (rechts 140 px, unten 380 px frei), in Nahaufnahmen im dunklen Kasten (`makeSubs` in ep18/hiwb.js statt core makeOverlay). Panel-Texte nie rechts von x 930.
- **KARTE, KORREKTUR (Ali 22.12.2026, geht vor):** siehe „Karte ab 22.12.“ gleich unter dem Kopf dieser Datei.
- **Karten-Einblendung „Wo steht das?“ (Alis Wunsch 17.12., in JEDER Folge)**: Stil nach Alis Prompt (gealterte Papierkarte, warme gedämpfte Töne, rote Markierung, fette Serifen-Labels, Gebirge/Meere nur leicht kursiv, langsame ruhige Kamerafahrt, keine Deko, keine anderen Texte). Code `ep18/map.js` (`makeMap`), Küsten aus Natural Earth: `node mkmap.mjs node_modules/world-atlas/land-10m.json epXX/map_land.json lonMin lonMax latMin latMax` (Ausschnitt ~40° größer als die Weitansicht, sonst sieht man die Schnittkante). Platz: die Szene mit dem Satz, der den Ort nennt („on the island of Java“), Karte von Weit (Region, k≈20 px/Grad) auf Nah (k≈150) zoomen, roter Kreis zeichnet sich bei der Ortsnennung, Bauwerksname als Label, danach harter Schnitt in die 3D-Welt. Einbindung in hiwb.js: Szene liefert `{ map: u }`, renderFrame zeichnet dann `MAP.draw(ctx, u, t)` + Untertitel. npm: `world-atlas topojson-client @fontsource/playfair-display @fontsource/eb-garamond`. Fonts liegen in ep18/fonts. Fallen: Ringe pro Ring entwickeln (nicht pro Punkt), Pol-Ringe weglassen; Radialverläufe immer mit gleichem Mittelpunkt (sonst Dreiecke im Papier).
  **In 2D (ab Ep21):** `map.js`, `map_land.json` (neu per mkmap.mjs) und `fonts/` aus `v3d/ep18` (bzw. ep20 für Routen) nach `epNN/` kopieren, in index.html vor film.js laden, die Orts-Szene in film.js zeichnet statt der Welt `MAP.draw(ctx, u, t)` (u = 0..1 Zoom-Fortschritt der Szene), danach wie immer Untertitel. Harter Schnitt zurück in die Cartoon-Welt.
- Vögel-/Dschungel-Geräusche gibt es noch nicht in tools/audio/sfx; Pixabay-Seiten blocken curl, der Cloud-Browser zeigt die CDN-Adresse nicht. Bei Gelegenheit Ali/Desktop-Sitzung bitten, 1–2 Pixabay-Dschungel-Atmos zu laden.
- Material-`clone()` verliert `onBeforeCompile` (Farbregeln): immer neu mit `toon()` bauen. Weiße Texturmaterialien (Relief, Stupa) brauchen `night: STONE_N`, sonst leuchten sie nachts.
- Sonne/Kamera: die Seite, die die Kamera zeigt, muss zur Sonne zeigen (orbit a≈0 = Kamera auf −z). Gegenlicht macht Stein braungrau und matschig.
- Zähl-Animationen über Instanzen (432 Buddhas): Instanzen nach Position entlang der Wand sortieren, dann läuft das Aufploppen sichtbar die Wand entlang.
- Ton Ep18: Bett `ambience/wind/02_soft_wind.mp3` auf 0,55 vorgedämpft (Böen sonst −30 dB), SFX-Fenster in `/tmp/sfx18.sh`-Stil; lautestes Effekt-Sekundenfenster −32 dB bei Stimme −18,6 dB.

## Stolperfallen aus Ep24 (Neuschwanstein, 22.12.2026, erste neue Folge im Look v3)
- Ablauf im neuen Look: Szenen wie bisher in film_head.js + film_scenes.js schreiben, `cat … > film_v1.js`, dazu `look.js` (LOOK je Szene: mood, fg, cam) und `python3 ../lib/look/apply.py .` → film.js. Nach jeder Änderung beides neu ausführen.
- Namen in film_scenes.js kollidieren schnell mit film_head.js oder upgrade.js (LIME, BRK, block, scene …) → „Identifier has already been declared“. Eigene Konstanten mit Präfix (N…) benennen; Prüfung ohne Browser: `node -e "new Function(require('fs').readFileSync('film.js','utf8'))"`.
- Beim Umbenennen per sed auch Texte in Schildern prüfen („A FRAME OF NSTEEL“).
- `L.banner` hat eine andere Signatur als gedacht und malte ein riesiges Band über das Bild. Requisiten aus lib/look nur nach README/Beispiel aufrufen.
- Karte im Binnenland: Kartendaten großzügig schneiden (hier lon −25…50, lat 22…72), sonst sieht man beim Start-Zoom die Kante des Datenausschnitts. Endbild k≈150 zeigt noch die Adria-Küste, Länder als `big`-Labels, ALPS als `light`. Meer-Label mit `zmin`, damit es nicht unter dem Ortsnamen liegt.
- Gemini macht manchmal eine Kunstpause vor dem letzten Wort („a frame of … steel“). silencedetect zeigt sie, fix_timing.py ordnet sie aber dem Komma zu → Satz von Hand verteilen (Patch am Ende von ep24/vo/fix_timing.py).

## Stolperfallen aus Ep23 (Ellora Caves, 21.12.2026, 2D Stil v3)
- **Ausgehöhlte Bauwerke** (Höhlen, Felsentempel): `cliff()` (Basalt mit Lavaschichten) + `facade()` (dunkle Nische, Pfeiler mit Kissenkapitell, Stockwerke werden von oben nach unten frei) aus `ep23/film_scenes.js`. Pfeiler mindestens 0,45 × Abstand breit, sonst sieht die Front aus wie ein Gitter/Käfig.
- **„Wegnehmen statt Bauen“** erklärt die Tafel (`board` + `chalk`) am besten: links Ziegel stapeln (+), rechts Block mit Halle (−), dann ein Splitter, der zurückfliegt, mit rotem X.
- **YouTube-Versatz**: Der 24-h-Abstand schiebt YouTube jeden Tag 10 min später; am 25.12. lag er über 60 min → yt_hint „aussetzen“, nur TikTok/Instagram. Danach ist YouTube wieder frei.
- **Ton**: Regen + Donner in der Monsun-Szene sind laut; fx-GAIN 0,11 → lautestes Effektfenster −32,8 dB bei Stimme −18,8 dB.

## Stolperfallen aus Ep22 (Terracotta Army, 20.12.2026, 2D Stil v3)
- **Aufbau film.js**: `film_head.js` (= ep21 bis vor „the scenes“) + `film_scenes.js` (neue Teile) → `cat film_head.js film_scenes.js > film.js`. Spart das Herumschneiden in einer 1100-Zeilen-Datei; nach jeder Änderung neu zusammenfügen.
- **Satzgrenzen**: diesmal lagen die geschätzten Grenzen von vo_gemini.py fast richtig; trotzdem Satzenden auf `silence_start` setzen und `vo/fix_timing.py` laufen lassen (B-Liste).
- **Figur als Statue**: `warrior()` mit `parts` (Beine wachsen nach oben), `coils`/`hollow` für den Querschnitt, `pk(part)` zum teilweisen Bemalen, `seed` = eigenes Gesicht. Statue 1,1 neben Arbeiter 0,95 (1,85 m + Sockel vs. 1,7 m).
- **Kleine Hauptsache**: Wenn das Thema der Szene klein ist (Beine, Rumpf), per ANG-Nahaufnahme 1,6 heranholen und Karim in der Szene weglassen (er würde am Rand abgeschnitten); Arbeiter so stellen, dass er im Ausschnitt 228–972 bleibt.
- **Grube in Fluchtperspektive** (`pitView`): Erdwände mit Seitenfläche + Deckfläche je Tiefenschritt, von hinten nach vorn zeichnen; Figuren, die den Bildrand berühren würden, gar nicht zeichnen. Wände dunkler als der Boden, sonst wirken sie wie Bretter.
- **Querschnitt** (`section`): Erde bis unten füllt die Untertitel-Zone ruhig; Bauphasen (Ziegelboden, Balken, Matten, Erde) als 0..1-Werte, Jahreszahl groß an die Label-Position oben (sonst überdeckt sie die Figuren an der Oberfläche).
- **Ton**: `ambience/fire` im Brennofen, `ui/pop` für Stationen, `chisel` für Details; fx-GAIN 0,14 → lautestes Effektfenster −31,8 dB bei Stimme −17,3 dB.

## Stolperfallen aus Ep21 (Mont-Saint-Michel, 19.12.2026, erste Folge in 2D Stil v3)
- **Neue Vorlage `tools/howitwasbuilt/ep21/`**: film.js = ep14-Kopf (Zeilen 1–486: Helfer, worker, label/PUNCH, masonry, tier, treadwheel) + Mont-Teil (Liste in lib/INDEX.md). `engine/` aus dem Skill dazukopieren (nicht committen).
- **Karte in 2D**: `sed 's/^export async function makeMap/globalThis.makeMap = async function makeMap/' v3d/ep20/map.js > epNN/map.js`, in index.html vor film.js laden, in `Studio.film({ async init() { globalThis.MAP = await makeMap({...}) } })` erzeugen, Szene `SH.map = (ctx,t) => MAP.draw(ctx, u, t)`. `mkmap.mjs` braucht `world-atlas`/`topojson-client`: die liegen nur in `/home/user/v3dwork/tools/howitwasbuilt/v3d/node_modules` (Skript dorthin kopieren und dort starten). Zoom nah beginnen (k ≈ 110 statt 75), sonst rutschen Ortsname und Länder-Label beim Zoomen aus dem Bild; große Labels mit `zmax` ausblenden. Land/Wasser-Kontrast in map.js erhöht (Wasser 0,20, Land 0,50).
- **Satzgrenzen**: vo_gemini.py UND retime.py lagen daneben (Sätze mit 1,1 bzw. 20 W/s). Lösung: `silencedetect=noise=-38dB:d=0.25`, die 12 Satzgrenzen von Hand aus den Pausen ≥ 0,5 s wählen (Plausibilität 2,8–3,5 W/s), Wörter per Silben verteilen, Kommas auf die Pausen im Satz: `ep21/vo/fix_timing.py` (Liste B anpassen).
- **Ton ohne Bibliotheksmusik**: Bett = `ambience/wind` k 1 × 0,55, GAIN bed 0,5; Wellen = `water` alle 2,1 s leise in Meer-Szenen; fx-GAIN 0,17 → lautestes Effekt-Sekundenfenster −32 dB bei Stimme −18 dB.
- **Felsen + Abtei**: Sobald Krypten/Kirche stehen, die Felsspitze kappen (`capped`), sonst ragt sie grau zwischen den Gebäuden heraus. Ein Bauwerk aus vielen kleinen Teilen nicht per Nahaufnahme aufblasen (wirkt leer und klobig), lieber Totale + langsames Heranfahren; Dorf in dichten Reihen am Hang.
- **Seilziehen am Hang**: Zieher schauen hangabwärts zum Schlitten (nicht spiegeln), das Seil läuft durch die echten Handpunkte (Welt = x + s · lokale Hand). Karim schiebt mit `pose: 'push'` (Hände 111 px vor ihm, 323 px über den Füßen).
- **Tafel-Querschnitt**: Bauteile, die auf dem Fels stehen, mit Unterkante entlang der Felslinie zeichnen (rkY interpoliert), nie mit gerader Unterkante in der Luft.
- Stil v3 sichtbar gemacht durch: Sonnenstrahlen im Himmel, Spiegelung des Bergs im Wasser, Dreiton-Fels mit Felskanten (dunkle Unterkante + helle Lippe), Schatten unter Gesimsen und Traufen, Strebepfeiler mit Schlagschatten, Seilbindungen am Gerüst, Requisiten (Korb, Seilrolle, Granitblöcke) und Möwen; jede Totale fährt langsam heran (z 1 + 0,012/s).

## Stolperfallen aus Ep20 in 3D (Hadrian's Wall, 18.12.2026)
- Lange Bauwerke (Mauer, Aquädukt): `ribbon()` aus ep20 nehmen (Band entlang einer Linie, 20-m-Abschnitte mit Ursprung am Fuß → Wachsen per `scale.y`). Nie einzelne Boxen pro Meter.
- Hochformat + lange Mauer: nie quer davor filmen, sondern schräg die Linie entlang (Fluchtlinie), sonst ist die Mauer ein dünner Strich. Hook: Kamera 45 m hoch auf dem Kamm, Blick 260 m die Mauer entlang.
- Truppen/Marschkolonnen: höchstens 8 Reihen, Kamera ~58 m seitlich, sonst Figuren am Bildrand angeschnitten. Bautrupps nicht in die Nähe der Kamera stellen.
- Flache Bänder (Vallum-Wälle) im Vordergrund wirken wie Platten: in Szenen, wo sie nicht Thema sind, ausblenden. Teile mit `scale.y ≈ 0` unsichtbar schalten (Kontur bleibt sonst als Strich).
- Kleine Dinge über weite Strecken (fliegende Steine) sieht man nicht: lieber zeigen, wie etwas schrumpft/wächst (Mauer wird Ruine, Hof und Kirche wachsen).
- Labels zu weit auseinanderliegenden Dingen in Fluchtlinie (2 Türme hintereinander) überlappen: dann ein hud-Label („+ 2 TURRETS IN BETWEEN“).
- QUALITAET.md: Hook-Text ab Bild 0 (Zähler „1 MILE → 73 MILES“), keine Schwarzblenden, Ende mit Frage an die Zuschauer.
- YouTube nimmt nur 1 Upload in 24 h: Buffer-Posts im festen 24-h-Takt scheitern jeden 2. Tag (15.12., 17.12.). `tools/zeitplan.py` (main) gibt pro Termin „YOUTUBE: getrennt posten … --due-at <Zeit>“ aus: dann zweimal buffer_post.py aufrufen (`--networks tiktok,instagram` und `--networks youtube`).

## Stolperfallen aus Ep19 in 3D (Forbidden City, 17.12.2026, erste Folge direkt auf main)
- Riesige Anlagen (Palast ~1 km): Nebel der Presets ist für ~100-m-Bauten gemacht, bei Luftbildern alles orange/grau. Pro Welt `scene.fog.density *= 0.22` nach `env.set` (envW in ep19).
- Hochformat ist schmal (horizontal nur ~28°): Objekte, die neben dem Blickziel stehen, fallen raus (Brunnen, Steinblock). Ziel immer zwischen die zwei wichtigsten Dinge legen und den Winkel nachrechnen.
- Weiße/helle Steine im Schnee werden zu weißen Kästen: Granit-Palette `DP(0xB4B0A8, 0x8E8A84, 0x55545C)`.
- Labels im selben hud-Platz dürfen sich nicht überblenden: `show()` blendet jetzt 0,15 s VOR t1 aus (ep19). Nachträgliche Korrektur nur über die Übergangsfenster neu rendern (Liste der Wortzeiten ±0,5 s).
- Effekte: Sub-Drop/Erdbeben-Rumpeln braucht Pegel ~0,01 (sonst −16 dB!), Bett × 0,8, dann −32,6 dB bei Stimme −19,4 dB.
- Unterschied zu ep18: Szenen können `birds: birdsJ` zurückgeben (Vögel pro Welt), `flash: 0..1` blitzt das Bild weiß (Blitz).

## Stolperfallen aus Ep17 in 3D (Pantheon, 16.12.2026)
- Vor dem Bauen Buffer für die nächsten Tage abfragen (zeitplan.py zeigt nur heute/morgen): andere Projekte planen Bau-Folgen selbst ein (15 Moai und 16 Pisa kamen von social02, VORPRODUZIERT.md auf main).
- Content-ID: keine Bibliotheksmusik mehr (Hinweis von social02). Ton = Stimme + echte Ambience als Bett (`mix_real.sh ... sfx/ambience/crowd/01_crowd_ambience.mp3 ...`) + SFX-Fenster. Pegel prüfen: mix_real mit stummer Stimme laufen lassen und `/tmp/mr_pre.wav` messen (Ep17: Effekte −33 bis −38 dB, Stimme −18,6 dB).
- Querschnitt eines Rundbaus: `slice(y0, y1)` in ep17/hiwb.js (LatheGeometry über π + 2 ShapeGeometry-Deckel an der Schnittebene), Profil aus rIn(y)/rOut(y). Scheiben einzeln einfärben (Material-Schichten) oder nacheinander einblenden („ring by ring“).
- Szenen mit Wachsen (`scale.y`) im Reset IMMER auf 1 zurücksetzen: die 4 Render-Prozesse starten mitten im Film, sonst fehlen Bauteile.
- Kamera Richtung +z: Bildschirm-rechts = Welt −x (zum zweiten Mal reingefallen). Maßbalken/Labels deshalb auf der Kameraseite planen oder als `hud()`.
- Innenraum mit Kassetten: 5 Ringe × 28 Boxen per `lookAt(Mitte)` auf die Kugel, Lichtkegel durch den Oculus als additiver Zylinder; Regen = 220 dünne Boxen im Oculus-Zylinder.

## Stolperfallen aus Ep14 in 3D (Chichen Itza, 15.12.2026)
- Gibt es schon eine fertige 2D-Fassung mit gleicher Stimme: deren fertigen Ton (`out/music.wav`) nehmen und alle Ereigniszeiten aus `score.js` als `events.json` exportieren. Szenen mit `at: <2D-Schnittzeit>` anlegen, Schläge auf dieselben Zeiten legen (Meißel n+0,6 s, Schritte, Klatschen). Spart Gemini-Kontingent und die Pegel sind schon geprüft.
- `setOpacity` (Gebäude durchsichtig, z. B. Pyramide in der Pyramide): bei Wechsel von `material.transparent` immer `material.needsUpdate = true`, sonst bleibt es undurchsichtig.
- Dschungelbäume (`jungle()` in ep14/hiwb.js) sind ~4 Einheiten hoch: Maßstab 3,5–6 (= 14–24 m), nicht 6–13.
- Kamera schaut Richtung +z: Bildschirm-rechts ist Welt −x. Vogel-/Figurenwege daran ausrichten, sonst laufen sie aus dem Bild und das Label wird abgeschnitten.
- Labels, die zu einem Ereignis aufpoppen (2D-Ton hat dort einen Schlag): `show(sprite, t, t0, t1, cam)` mit kurzem Pop; Listen/Rechnungen als `hud()` (fester Platz im Bild, y 0,3–0,52), nie über y 0,6 (Titel).
- Kleine Innenräume: Fackel-Licht auf ~0,2 dämpfen, sonst glüht der ganze Raum orange. Figuren, die im Hochformat am Rand angeschnitten wären, weglassen.
- Lichtdreiecke/Effekte auf Seitenwänden brauchen eine echte Wandfläche (Treppenwange als Extrude), sonst schweben sie.

## Stolperfallen aus Ep14 (Chichen Itza, 14.12.2026)
- Gemini setzt Satzgrenzen immer wieder auf die falsche Pause (Ep12, Ep13, Ep14). Neu: `python3 tools/howitwasbuilt/retime.py vo/script.json vo/vo.wav vo/timing.json [--tempo 1.1]` direkt nach vo_gemini.py laufen lassen. Es nimmt die N−1 längsten Pausen als Satzgrenzen (Gemini: ca. 0,8–1,1 s zwischen Sätzen, 0,2–0,45 s an Kommas), legt Komma-Teilsätze auf die kurzen Pausen und rechnet die Wortzeiten neu. Die Ausgabe zeigt Wörter/s pro Satz zum Gegenprüfen. Ersetzt das Korrigieren von Hand.
- Gemini sprach wieder langsam (80 s für 211 Wörter): wie bei Ep13 `atempo=1.1` im vo_clean-Filter und `--tempo 1.1` bei retime.py.
- Labels stapeln sich in der Nahaufnahme, wenn vorher schon zwei oder drei stehen: frühere Labels mit `if (t < cu('szene'))` nur bis zum Schnitt zeigen.
- Kleine Dinge in Karims Hand (Meißel) wirken bei KS 0,42 wie Striche: im prop mit `k2.scale(2.4)` zeichnen (Länge ca. 60 px ≈ 20 cm).
- Pose `pointlow` legt die Hand auf y ≈ 1240, genau hinter die Untertitel. Dann `point` nehmen.
- Eine Nebenfigur außerhalb der Nahaufnahme, die zeigt, schiebt ihren Arm ins Bild (schwebende Hand). Nebenfiguren am Rand der Nahaufnahme nicht zeigen lassen, nur staunen/nicken.
- Nahaufnahme kurz vor der Endkarte (unter 1,5 s) weglassen, stattdessen das Motiv in der Totalen größer zeichnen (Quetzal s 1,7).
- Sync-Marker auf einen Schlag in der Nahaufnahme legen: in der Totalen lag der Schlagstein hinter den Untertiteln, verify maß −8 Frames (Fehlalarm). In der Nahaufnahme −2 Frames = Abwärtsschwung, Kontakt-Frame stimmt, Ton-Transient auf der fx-Spur ±0 ms.
- `ANG`-Fokus fx darf eine Funktion von t sein (`(t) => tumpX(1, t)`): so bleibt eine laufende Figur in der Nahaufnahme mittig.

## Stolperfallen aus Ep13 (Taj Mahal, 13.12.2026)
- Gemini sprach diesmal langsam (2,6 Wörter/s, 82 s): mit `atempo=1.1` beim Säubern beschleunigen und alle Zeiten in timing.json durch 1,1 teilen (ergibt ca. 2,9 Wörter/s).
- Rauschen nach einer kurzen Stille am Ende blieb leiser als die alte Schwelle: vo_gemini.py schneidet jetzt auch ab einer Stille ≥ 60 ms in der letzten Sekunde, wenn danach fast nur spektral flaches Rauschen kommt. Trotzdem das Ende mit `python3`-Fensteranalyse (RMS + Nulldurchgänge) prüfen.
- Lasten auf dem Kopf: `carry` legt die Hände auf Gesichtshöhe, Ziegel verdecken dann das Gesicht. Für Kopflasten `hands: headHands` + `brickLoad` nehmen.
- Nahaufnahme von Figuren, die auf einer hohen Bodenlinie stehen (Brunnen-Schnitt, Bodenlinie 1150): die Köpfe landen unter dem Titel oder werden oben abgeschnitten. Dann keine Nahaufnahme.
- Figuren nicht vor Minarette/Türme stellen (Kopf überlappt): Gebäude-Maßstab kleiner (0,8) und Karim/Arbeiter weiter an den Rand (120 / 970–990).
- Hofstaat neben dem Kaiser stand in der Nahaufnahme halb im Bild: Nebenfiguren weglassen, wenn sie den Ausschnitt nicht ganz schaffen.

## Stolperfallen aus Ep12 (Angkor Wat, 12.12.2026)
- vo_gemini.py hat eine Satzgrenze (Satz 6/7) falsch gesetzt: Schnitte und Labels lagen 1 s daneben. Immer `silencedetect` gegen die Satzgrenzen halten und timing.json von Hand korrigieren, bevor score.js geschrieben wird.
- Labels in Nahaufnahmen: PUNCH rechnet die Label-Position mit der Kamera um (Bildschirm-x = (x − fx)·z + 540). Labels, die während der Nahaufnahme erscheinen, an Welt-x ≈ fx setzen, sonst landen sie abgeschnitten am Rand.
- Nahaufnahme-Rand schließt oft beide Arbeiter halb ein, wenn beide am gleichen Objekt arbeiten (Block, Relief): dann den Ausschnitt auf eine Figur ganz legen (carve: fx 760 mit Arbeiter auf der Planke) oder die Szene weit lassen.
- Breiter Wassergraben hinter den Figuren verschwindet unter den Untertiteln (y 1210–1310): Wasser höher legen (y 1000–1200).
- Die „ancient“-Musik ist ca. 8 dB heißer als „rome“: bed-Gain auf 0,45 senken, bis die Musik ca. 14 dB unter der Stimme liegt.

## Alis Kritik – Pflichtlektüre
**Vor jedem Video `channels/howitwasbuilt_kritik.md` komplett lesen** und vor dem Rendern jeden Punkt an den Standbildern prüfen.
Neue Kritik von Ali sofort dort ergänzen.

## Ablauf
1. Repo pullen, `channels/howitwasbuilt_kritik.md` lesen. Thema wählen (nicht wiederholen, siehe „Serie“ unten). Skript in `tools/howitwasbuilt/epNN/script.json`
   (`title`, `lines` = 12 Sätze ≈ 12 Szenen, `keys` = gelbe Wörter). Fakten kurz prüfen.
2. Ab Ep03 Animation-Studio-Skill. **Ab 22.12.: neueste umgerüstete Folge kopieren (zurzeit `tools/howitwasbuilt/ep23`) und mit `tools/howitwasbuilt/lib/look/` (Look v3) bauen.** Früher: Vorlage `tools/howitwasbuilt/ep14` kopieren (ab Ep24: `tools/howitwasbuilt/ep23` (Ellora, film_head.js + film_scenes.js), davor ep22/ep21; immer die jeweils neueste 2D-Folge; Stil v2 + Stil v3-Pflichtliste, echter Ton, leise Effekte; Bauteile Maya/Stufenpyramide/Steinbruch/Tafel-Rechnung in ep14, Mogul/Marmor/Elefant in ep13, Khmer/Tempel/Reliefs/Dschungel in ep12, Römer/Bögen/Wasser in ep11, Eisen/Paris in ep10, Stein/Mittelalter in ep09b; engine/ aus einem alten Projekt dazukopieren). **Zuerst `tools/howitwasbuilt/lib/INDEX.md` lesen**
   (Helfer mit Zeilennummern + Ablauf in Kurzform), nicht die ganze film.js. Stimme: `vo/script.json` → vo_gemini.py (Sadachbia) → retime.py (Satzgrenzen aus den Pausen) → vo_clean → timing.js.
3. score.js (Ereignisse aus Wort-Zeiten), song.js, film.js (eine Funktion pro Szene + ANG-Nahaufnahme).
4. Standbilder jeder Szene (Weit + Nah) ansehen. ANG-Nahaufnahme: fy wird auf ≥ 1000/z begrenzt, wer weit oben fokussiert (Fenster, Turm) und keine abgeschnittenen Figuren unten will, braucht z ≥ 2 und fy ≈ 500. Karim steht auf G0 = 1560 (Kopf über den Untertiteln), Arbeiter s 1.0 auf derselben Linie. Dann gegen das Kritik-Handbuch prüfen, korrigieren.
5. video → mux → verify → 40er-Raster; Video nach `videos/HowItWasBuilt_NN_<Thema>.mp4`, Quellen nach `tools/howitwasbuilt/epNN`, Warteschlange „bereit“.
6. Committen, pushen, dann auf allen 3 Kanälen posten (siehe oben), `buffer_post.py --status <ids>` → alle „sent“ prüfen.
7. Eine Zeile in IMPROVEMENTS.md: was diesmal besser wurde.

## Serie
01 Pyramids · 02 Colosseum (gebaut, nicht freigegeben) · 03 Great Wall (gebaut, nicht freigegeben) · 04 Stonehenge · 05 Parthenon · 06 Machu Picchu · 07 Hagia Sophia · 08 Petra · 09 Notre-Dame (2D gepostet 10.12., 3D 15.12.) · 10 Eiffel Tower · 11 Roman Aqueducts · 12 Angkor Wat · 13 Taj Mahal · 14 Chichen Itza (3D, gepostet 16.12.) · 15 Easter Island Moai (17.12.) · 16 Leaning Tower of Pisa (18.12.) · 17 Pantheon (19.12.) · 18 Borobudur (20.12., neuer Look mit Karte) · 19 Forbidden City (21.12.) · 20 Hadrian's Wall (22.12.) · 21 Mont-Saint-Michel (23.12., erste 2D-v3-Folge) · 22 Terracotta Army (24.12.) · 23 Ellora Caves (25.12., Zuschauerwunsch) · als Nächstes 24 Neuschwanstein
Hinweis: videos/HowItWasBuilt_09/_11 auf main sind andere Fassungen als die auf claude/project-thread-ggqfu4 (dort liegt die gepostete Ep11). Der Branch ggqfu4 bleibt stehen, weil eingeplante Buffer-Posts seine Raw-Adressen nutzen (17 Pantheon 19.12., 18 Borobudur 20.12.). Ab 17.12. wird direkt auf main gearbeitet (Ali).
Posten-Hinweis: Instagram-Posts lassen sich zusätzlich mit Windsor get_data (instagram, media_caption/media_permalink, last_3dT, ohne force_refresh) prüfen. Nie doppelt posten.

## Ton: echte Sounds statt Synth (Ali, 08.12.2026, gilt für alle Kanäle)
Soundeffekte und Musik nur noch aus `tools/audio/` (README dort): echte Aufnahmen, Pixabay-Lizenz, ohne Namensnennung.
Keine Sinus/Rauschen-Effekte und kein selbst gebautes Musikbett mehr. Node/animation-studio (song.js im epNN-Ordner):
`const A = require('../../audio/sfxlib'); const IR = A.realInstruments(I);` Effekte über `IR.*` oder `A.sfx('chisel'|'impact/stone'|'rocks'|'rope'|'boom'|'whoosh'…)`,
Musik `A.music('egypt'|'rome'|'china'|'middle_east'|'ancient'|'documentary'|'epic', DURATION)` in einen Bus, dann wie bisher `MIX.duck`.
Beispiel: `tools/audio/beispiel_song_real_petra.js`. Ab Folge 09; fertige Videos (bis 08) bleiben wie sie sind.
Fertiges Beispiel ganz ohne Synth: `tools/howitwasbuilt/ep09b/song.js` (Busse bed/amb/fx/verb, Ambience-Fenster mit Fade je Szene, z. B. Feuer + Menge, Wasser).
Sync mit echten Aufnahmen: viele Dateien sind lange Mitschnitte mit vielen Schlägen (chisel 0 = 30 s!) oder haben Vorlauf-Stille. Nie `A.sfx()` ungekürzt auf einen Schlag legen, sondern einen Einzelschlag ausschneiden (`one(cat, k, len)` in ep09b/song.js: erster starker Transient, kurz, ausgeblendet) und so platzieren, dass der Transient auf t liegt (`at()` mit onset). verify misst im Mix die steilste Pegelkante: liegt ein Schlag mitten in einem gesprochenen Wort, gewinnt die Stimme. Für `sync: 'av'` Schläge in einer Sprechpause wählen, Bild-Marker nicht direkt neben einen Schnitt oder Kamerawechsel legen.
Pfad zur Bibliothek beim Bauen außerhalb des Repos: `SFXLIB=<repo>/tools/audio/sfxlib LUFS=-14 node song.js`.
**RAUSCHEN AM ENDE DER STIMME (Ali 10.12.2026, „lautes Rauschen“ am Schluss):** Gemini-TTS hängt ans Ende einen lauten Rauschstoß (Breitband, ca. 0,2 s, lauter als die Stimme). `vo_gemini.py` schneidet ihn seit 10.12. automatisch ab (`cut_noise_tail`: von hinten flache, laute 10-ms-Frames weg, 60 ms Ausblendung), die Wortzeiten werden danach berechnet. Alte vo.wav nachträglich: Funktion aus vo_gemini.py anwenden oder `tools/upload/trim_tts_tail.py` (Flugzeug-Thread), dann vo_clean + song.js neu. Kontrolle: letzte 0,5 s des fertigen Videos messen, kein Block lauter als die Stimme.
**GERÄUSCHE LEISE (Ali 10.12.2026: „du musst unbedingt die Sounds leiser machen … Stimme passt“):** Pegel mit `STEMS=1` + `engine/tools/levels.js` messen. Ziel: Stimme rms ca. −18,5 (bleibt), Effekte (fx) ca. −32 rms, also mind. 13 dB unter der Stimme, Spitzen mind. 10 dB unter der Stimmspitze; Ambience ca. −54; Musik ca. 11 dB unter der Stimme. Vorlage ep09b/song.js: `GAIN = { bed: 1.1, amb: 1.0, fx: 0.35, voice: 1.8, verb: 0.4 }`. Nie lauter mischen, nur leiser. Folge davon: verify hört die leisen Schläge im Mix nicht mehr heraus, also Ton-Sync auf der Effekt-Spur messen (stem-fx, Transient auf ±10 ms) und im Mix nur Bild-Marker (`sync: 'v'`) prüfen.

## Testfolge „Forbidden City" in 2D (Opus 5.6, 22.12.2026, NICHT gepostet, von Ali am 22.12. gelobt: „perfekt geworden“)
Neubau von Folge 19 als 2D-v3-Film (87,5 s, 17 Einstellungen). Quellen: `tools/howitwasbuilt/ep19_2d/` (engine/ aus dem Skill animation-studio daneben legen, `vo/vo_clean.flac` zu `vo/vo_clean.wav` wandeln, `sh build.sh` baut film.js aus scenes*.js). Ali hat den Look gelobt, aber keinen Post freigegeben: nicht einplanen ohne sein OK.
- `lib.js` (globalThis.L) ist wiederverwendbar: Halle mit Dach, Terrasse, Himmel, Wolken, Nebel, Lichtstrahlen, Schnee, Feuer, Kamera mit Parallaxe, `sprite`/`layer` als Zwischenspeicher für ruhige Ebenen.
- Wortzeiten: `vo/align.py` richtet den Text mit pocketsphinx an der Stimme aus. Das ist genauer als die Schätzung über Pausen.
- Einzelne Szene ändern ohne alles neu zu rendern: `node engine/render.js clip <von> <bis>`, dann mit ffmpeg trim/concat an den Bildnummern einsetzen.
- Fakten-Korrektur: Der 123-Tonnen-Stein wurde 1557 gezogen (28 Tage, 70 km), nicht beim ersten Bau ab 1406. Quelle: PMC3864338.
