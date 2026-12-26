# Autovergleich mit erkennbaren Autos (Folge 1: Land Cruiser, von Ali am 22.12.2026 freigegeben, läuft auf dem Tech-Kanal)

> Qualität, Maßstab und Abwechslung: `channels/agenten/QUALITAET.md` Punkt 9 bis 11 (Pflicht).

Ali, 22.12.2026: Idee „Autovergleich“ (Toyota) wieder aufnehmen. Der erste Versuch scheiterte, weil man die Autos nicht erkannte.
Beispiel: **Toyota Land Cruiser, 1960 (FJ40) gegen heute (Land Cruiser 250)**, 72 s, 12 Szenen, Stimme Gemini Charon (1 Anfrage).

## Warum man die Autos jetzt erkennt
Früher waren es grobe Low-Poly-Formen. Jetzt entsteht jedes Auto aus Seiten-, Drauf- und Frontprofil mit Herstellermaßen
(`sdf.py`), dazu die Merkmale, an denen man das Modell erkennt (Gesicht, Schriftzug, Fensterform, Radkästen, Felgen).
**Vor jedem neuen Auto zuerst echte Vorlagen holen (Ali, 23.12.2026: selbst suchen, keine Bilder von Ali verlangen), siehe Abschnitt "Vorlagen".** Fremde Modelle werden nur ausgemessen, nie im Film gezeigt und nie ins Repo gelegt.
Kantige Autos gelingen am besten (Geländewagen, 80er/90er). Sehr runde Sportwagen brauchen mehr Profilpunkte.

| Datei | Inhalt |
|---|---|
| `sdf.py`, `teile.py` | Baukasten: Formen, Netz, Schattierung in Fugen; Reifen, Fugenlinien, Federn |
| `fj40.py`, `lc250.py` | die zwei Autos samt Rahmen, Federung und Motor |
| `auto.js`, `welt.js` | Lack und Glas, Laden der Modelle; Wüste (endlos, 120 m Kachel) und Studio |
| `film.js` | 12 Szenen, eine pro Satz; Überschrift, Vergleichsbalken, Schilder, Untertitel |
| `timing.py`, `ton.py`, `vo.py` | Wortzeiten, Mischung (Stimme, Wind, echte Effekte, keine Musik), Stimme |

## Bauen
```
uv venv -p 3.13 /opt/b && uv pip install -p /opt/b/bin/python bpy==5.3.1 pillow scikit-image scipy fast-simplification
npm i ; /opt/b/bin/python fj40.py ; /opt/b/bin/python lc250.py      # je ~40 s, schreibt models/
python3 -m http.server 8770 &                                       # in diesem Ordner
export NODE_PATH=$(npm root -g)
node look.js neu /tmp/neu.jpg "35,8,8;90,4,9.5;4,4,6"               # nur das Auto ansehen (Winkel, Hoehe, Abstand)
node render.js /tmp/st 1,7,13,20 && ./sheet.sh /tmp/st /tmp/bogen.jpg   # Standbilder
for i in 0 1 2 3; do node render.js /tmp/fr $((i*543)):$(((i+1)*543)) & done; wait   # alle Bilder, ~20 min
python3 ton.py && ffmpeg -framerate 30 -i /tmp/fr/%05d.jpg -i mix.wav -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart out.mp4
```

## Motor-Close-ups (Ali, 22.12.2026: „closeup Vergleiche, wo du es dann detaillierter darstellst“)
Jede Folge zeigt den Motor zusätzlich groß und aufgeschnitten, in 3D: alter Motor, Kraftstoff damals, neuer Motor, Kraftstoff heute, beide im Vergleich.

| Datei | Inhalt |
|---|---|
| `motoren.py alt/neu` | Gussteile mit roten Schnittflächen (~5 s je Motor) |
| `motor/teile.js` | alles Bewegliche: Kurbeltrieb, Nockenwellen, Stoßstangen, Ventile, Kette, Laderäder, Teilchenströme. Zündfolge und Ventilzeiten stimmen, alles ist eine reine Funktion des Kurbelwinkels |
| `motor/film.js`, `motor.html` | die Szenen; Block A (0–16,2 s) und Block B (16,6–39,7 s) in der Zeit von `motor/voice.wav` |
| `motor/zeiten.py`, `motor/ton.py` | Wortzeiten; Ton mischen und in `mix.wav` einsetzen |
| `buehne.js` | Schrift, Schilder, Untertitel für alle Folgen |

```
/opt/b/bin/python motoren.py alt ; /opt/b/bin/python motoren.py neu
SEITE=motor.html node render.js /tmp/mf 0:1191                      # in 4 Teilen parallel, ~12 min
python3 ton.py ; python3 motor/ton.py
# Bildfolge: Hauptfilm 0–632, Motor 0–485, Hauptfilm 633–1444, Motor 498–1190, Hauptfilm 1445–2168 (111,6 s)
```
- Quellen: F-Motor OHV, 12 Ventile, Vergaser, 90 x 101,6 mm: engine-specs.net, en.wikipedia.org (Toyota F engine). T24A-FTS DOHC, 16 Ventile, Kette, Direkt- und Saugrohreinspritzung, 87,5 x 99,5 mm: toyota-club.net. Die 326 PS gelten mit Elektromotor.
- Die Motoren sind Schnittmodelle nach diesen Maßen, die Gussformen selbst sind vereinfacht.

## Gelernt
- Farbe = Bedeutung: Blau immer 1960, Orange immer heute. Vergleichsbalken immer an derselben Stelle.
- Hochformat ist schmal: zwei Autos nebeneinander brauchen 15 bis 20 m Kameraabstand bei 32 bis 36 Grad.
- Profile mit `abs(y)` müssen über y=0 hinaus gehen (Punkt bei y=-0.6), sonst entsteht ein Strich in der Fahrzeugmitte.
- Stimme: erst Kontingent prüfen, 1 Anfrage pro Video, danach mit `trim_tts_tail.py` das Rauschen am Ende abschneiden.

## Quellen der Zahlen
- FJ40: 3840 x 1665 x 1950 mm, Radstand 2285, 1480 kg, 3878 ccm, 125 PS: toyota-global.com „75 Years of Toyota“. 3-Gang, meistverkaufter Toyota in den USA bis 1965: pressroom.toyota.com (57730).
- Land Cruiser 2024: 326 hp, 2.4 l Turbo + E-Motor, abkoppelbarer Stabilisator, runde Scheinwerfer (Versionen 1958 und First Edition): pressroom.toyota.com (91892). 193.8 x 78 x 76.1 in, 5038 lb: cars.com. 0–60 in 7,7 s: Test auf autos.yahoo.com.
- Fahrwerk: FJ40 mit Blattfedern vorn und hinten (Ersatzteilkataloge), Land Cruiser 250 mit Schraubenfedern vorn und hinten (Car and Driver, autos.yahoo.com). Der abkoppelbare Stabilisator fehlt in der Grundversion 1958.
- Gemini-Stimme: der laute Rauschstoß am Ende saß auch hier drin (ab 39,02 s). Immer abschneiden und den Spitzenpegel des fertigen MP4 messen (True Peak unter -1 dB).
- `mustang65.py` ist eine Rohfassung für die nächste Folge (Ford Mustang 1965 gegen heute); es wartet auf Alis Plan.

## Folge 2: Ford Mustang 1965 gegen heute

**Seit 23.12.2026 im Filmset** (`folge()` mit `studio: { land: 'usa' }`), die neue Fassung bekommt die Stimme Schedar (Abschnitt Stimme) und ersetzt die Angaben zu Stimme und Einstellungen unten.

Alles auf einer Zeitachse: `mustang.html` laedt `mustang/film.js` (14 Einstellungen in `SH`). Bauen:

```
python mustang65.py; python mustang24.py            # Autos (Python mit bpy)
python motoren_v8.py alt; python motoren_v8.py neu  # aufgeschnittene Guesse der V8
cd mustang; python3 ../vo.py <ENV-Key> Charon; python3 zeiten.py; cd ..   # Stimme (1 Aufruf), Wortzeiten
python3 mustang/ton.py                               # mustang/mix.wav
SEITE=mustang.html node render.js <ordner> 0:2448    # Bilder, am besten in 4 Teilen parallel
```

* `motor/v8.js`: Kreuzebenen-Kurbelwelle, Stoesselstangen- und DOHC-Trieb fuer V8. Je Bank eine gedrehte Gruppe; Zuendfolge steht in `mustang/motor.js`.
* `motor/stoff.js`: Motormaterialien fuer alle Folgen. `buehne.js` hat jetzt auch den Vergleichsbalken `duel`.
* Steuerkette fuer Nahaufnahmen ausblenden: `tr.front.forEach(g => g.visible = false)`. Guss durchsichtig: `ghost(E, k)`.
* Export: Master mit CRF 15 ohne feste Bitrate (TikTok-Upload skaliert auf 1440x2560 hoch, niedrige Bitrate faellt dort auf).
* Fakten: 1965 Fastback 181,6 in lang, 2756 lb, 289 cu in V8 mit 225 PS (Brutto-Angabe von damals); 2024 GT 189,4 in, 3731 lb, 5,0 l mit 480 PS (netto). Quellen: Ford Technical Specs 2024, over-drive-magazine.com, encycarpedia.com, en.wikipedia.org (Ford small block), hpacademy.com. Der Vergleich brutto/netto ist fuer den Alten geschmeichelt, "more than twice" stimmt also erst recht.
* Marken: nur zur Bezeichnung des Autos nutzen, nie als Kanallogo; in den Posttext "Not affiliated with Ford".

### Hintergruende (Wunsch von Ali, Standard ab Folge 2)

* `welt2.js`: `kueste(R)` ist die Kuestenstrasse (Meer links bei z>0, Huegel mit Haeusern rechts bei z<0), `atelier(R, env)` das farbige Studio. Die alte Wueste und das beige Studio in `welt.js` bleiben nur fuer den Land Cruiser.
* Farbwelt je Einstellung ueber `w: [...]` in `SH`: `alt` = Gelb (blaues Auto sticht heraus), `neu` = Tuerkis (oranges Auto sticht heraus), `beide` = Violett. Mit `['alt', 'beide', t0]` blendet sie ab t0 ueber.
* Autos fuer die naechsten Folgen: bekannt und beliebt, fuer die meisten Menschen realistisch, keine Hypercars.

## Folge 3: VW Golf 1974 gegen heute

Ab hier liegt das Geruest (Buehne, Autos, Kamera, Schrift, Bild fuer Bild) in `folge.js`. Eine neue Folge braucht nur noch zwei Autos, zwei Motoren, `zeiten.json` und die Liste der Einstellungen; Vorlage ist `golf/film.js`.

```
python golf74.py; python golf24.py                   # Autos (Python mit bpy)
python motoren_r4.py alt; python motoren_r4.py neu   # aufgeschnittene Guesse
cd golf; python3 ../vo.py <ENV-Key> Charon; python3 zeiten.py; cd ..   # Stimme (1 Aufruf); Rauschen am Ende abschneiden -> golf/voice.wav
python3 golf/ton.py
SEITE=golf.html node render.js <ordner> 0:2439       # in 4 Teilen parallel
```

* `motor/r4.js`: Zahnriemen (`belt`), eine Nockenwelle mit Tassenstoesseln (1974), zwei Nockenwellen mit verschiebbaren Nockenstuecken (`shift` 0 bis 1 schaltet Zylinder 2 und 3 ab), Turbine mit verstellbaren Leitschaufeln (`vtg`). `look_r4.html` zeigt die Motoren einzeln.
* `vw(u, v, R)` in `teile.py` ist das runde Zeichen als 2D-Abstand.
* Fakten: Golf I 1.5: 3723 x 1610 x 1410 mm, 1471 cm3, 76,5 x 80 mm, 70 PS, 160 km/h (auto-data.net); Gewicht je nach Quelle 750 kg (auto-data.net) oder 805 kg (autoexpress.co.uk), deshalb "about 800" und "more than 450 kilos heavier". Golf VIII 1.5 TSI: 4282 x 1789 x 1483 mm, 1274 kg, 1498 cm3, 74,5 x 85,9 mm, 150 PS (auto-data.net). Zylinder 2 und 3 schalten bei wenig Last ab, Ventile bleiben ueber Nullnocken auf Schiebestuecken zu, Einspritzung und Zuendung aus (volkswagen-newsroom.com 6695 und 8064, MTZ 01/2023). Zahnriemen: VW SSP 821223. Alter Motor mit Ein- und Auslass auf derselben Seite: Wikipedia EA827 (Querstrom erst ab 1995). C-Saeule als Merkmal seit dem ersten Golf: volkswagen-newsroom.com 5618.
* In den Posttext "Not affiliated with Volkswagen".

## Folge 4: BMW 3er 1975 (E21 320i) gegen heute (G20 320i)

```
python bmw75.py; python bmw24.py                       # Autos (Python mit bpy)
python motoren_bmw.py alt; python motoren_bmw.py neu   # aufgeschnittene Guesse
cd bmw; python3 ../vo.py <ENV-Key> Charon; cd ..       # Stimme (1 Aufruf); Rauschen am Ende abschneiden -> bmw/voice.wav
python3 bmw/zeiten.py; python3 bmw/ton.py              # beide aus tools/cars_compare aufrufen
SEITE=bmw.html node render.js <ordner> 0:2496          # in 4 Teilen parallel
```

* `motor/bmw.js`: `m10Train` (Kette, eine Nockenwelle, Kipphebel), `kjet` (mechanische Einspritzung mit Stauscheibe), `b48Train` (Valvetronic: Ventilhub 0,2 bis 9,9 mm wird aus der Hebelgeometrie berechnet, `vl` 0 bis 1), `twin` (Turbolaeufer, zwei Abgaskanaele). `look_bmw.html` zeigt die Motoren einzeln.
* Daten: E21 320i 4355 mm, rund 1060 kg, 1990 cm3, 125 PS; G20 320i 4713 mm, 1515 kg, 1998 cm3, 184 PS (encycarpedia, auto-data.net, BMW ST1512).
* In den Posttext "Not affiliated with BMW".

## Folge 5: Mini 1959 gegen heute (F66 Cooper C)

```
python mini59.py; python mini24.py                      # Autos (Python mit bpy)
python motoren_mini.py alt; python motoren_mini.py neu  # A-Serie mit Getriebe in der Oelwanne, B38 Dreizylinder
cd mini; python3 ../vo.py <ENV-Key> Charon; cd ..       # Stimme
python3 wortzeiten.py mini mini/voice_raw.wav; python3 mini/ton.py
SEITE=mini.html node render.js <ordner> 0:2655
```

* `motor/mini.js`: `aTrain` (Nockenwelle unten, Stoessstangen, Kipphebel), `getriebe` (Raeder unter der Kurbelwelle), `ausgleich` (gegenlaeufige Ausgleichswelle).
* Daten: 1959 848 cm3, 34 PS, 3054 mm, rund 600 kg; F66 Cooper C 3876 mm, 1335 kg, 1499 cm3, 156 PS (Wikipedia Mark I Mini, auto-data.net, ultimatespecs, BMW ST1405).
* In den Posttext "Not affiliated with MINI".

## Folge 6: Honda Civic 1973 gegen heute (Hybrid)

```
python civic73.py; python civic25.py                       # Autos (Python mit bpy)
python motoren_civic.py alt; python motoren_civic.py neu   # EB1 1,2 l, 2-Liter-Benziner
python3 stimme_gemini.py civic /tmp/roh.wav; python3 wortzeiten.py civic /tmp/roh.wav; python3 civic/ton.py
SEITE=civic.html node render.js <ordner> 0:<bilder>
```

* `motor/civic.js`: `vierGang` (vier Radpaare, blaue Schiebemuffen, Hebel mit H-Kulisse, Achsantrieb; Schaltplan als Liste `[Zeit, Gang]`) und `hybrid` (Generator gruen, Antriebsmotor orange, Kupplung rot; echte Uebersetzungen 2,231 / 0,805 / 4,438).
* Erste Folge im Filmstudio (Abschnitt unten): cfg `studio: { land: 'jp' }`, die Seite braucht die Schriften aus `orte.html`. `inCar(..., 'links')` dreht einen Motor mit Riemen auf der linken Wagenseite.
* Daten: 1973 1.170 cm3, 50 PS, 3.551 mm, rund 700 kg (timescolonist.com, global.honda, ultimatespecs); heute Hatchback Hybrid 179,0 in = 4.547 mm, 3.289 lb = 1.492 kg (edmunds.com), 1.993 cm3, zusammen 200 hp, Uebersetzungen (hondanews.com); Fahrmodi (global.honda e:HEV).
* In den Posttext "Not affiliated with Honda".

## Autoauswahl (Ali, 23.12.2026 abends)

**Ab Folge 7 krasse Autos:** Sportwagen, Exoten und extreme Gelaendewagen ("nimm einfach krasse Autos", z. B. G-Klasse, Dodge, Ferrari, Exoten von Toyota). Nur keine Hypercars. Kein Fiat 500. Die fruehere Vorgabe "eher realistische Autos fuer die meisten Menschen" gilt nicht mehr. Claude waehlt selbst, ohne zu fragen.
Reihenfolge: G-Klasse (27.12.), Dodge Charger (28.12.), Toyota Supra (29.12.), Ferrari (30.12.), Porsche 911 (31.12.), Land Rover Defender (1.1.).

## Fundus: alles Gebaute zum Wiederverwenden

Alles liegt als Code in diesem Ordner; die grossen Modelldateien in `models/` entstehen daraus neu (Befehle unter "Bauen") und stehen deshalb nicht im Repo.

| Was | Wo | Bauen |
|---|---|---|
| Autos: Golf 1974/heute, BMW 3er 1975/heute, Mini 1959/heute, Mustang 1965/heute, Civic 1973/heute, G-Klasse 1979/heute, Dodge Charger 1969/Hellcat, FJ40, LC250 | `golf74.py`, `golf24.py`, `bmw75.py`, `bmw24.py`, `mini59.py`, `mini24.py`, `mustang65.py`, `mustang24.py`, `civic*.py`, `gklasse.py alt/neu`, `fj40.py`, `lc250.py` | `/opt/b/bin/python <datei>`, je 30 bis 60 s |
| Motoren (Reihe 4, V8 mit Turbos, Hybrid, Getriebe, Sperre) | `motor/`, `*/motor.js` | siehe Folgen |
| V8 mit Stoesselstangen und Vergaser (440), V8 Hemi mit Schraubenkompressor | `motoren_charger.py`, `motor/charger.js`, `charger/motor.js` | `motoren_charger.py alt` und `neu`, ansehen mit `look_ch.html` |
| Sportwagen: Supra 1993/heute, Ferrari Testarossa/296 GTB, Porsche 911 Turbo 1975/2025 | `supra*.py`, `testarossa84.py`, `f296.py`, `porsche75.py`, `porsche25.py` | wie oben |
| Gelaendewagen: Land Rover 110 (1983), Defender Octa (2025) samt Rohkarosserie und Fahrwerken | `landrover83.py`, `defender25.py [roh]`, `fahrwerke_land.py alt/neu` | wie oben |
| Boxermotor luftgekuehlt mit Geblaese und einem Turbo, Boxer wassergekuehlt mit zwei Turbos und E-Motor auf der Welle, Doppelkupplungsgetriebe | `motoren_porsche.py`, `motor/porsche.js`, `porsche/motor.js` | `motoren_porsche.py alt` und `neu`, ansehen mit `look_po.html` |
| Crashtest-Dummy | `dummy.js` | |
| Werkstatthalle, saubere Riesengarage | `halle/werk.py`, `halle/sammler.py`, Licht in `halle/bau.py`, Anzeige in `halle/halle.js` | `halle/klein.py` je Hintergrundauto, dann `halle/bau.py werk` oder `sammler` |
| Requisiten: Hebebuehne, Palette, Kiste, Karton, Fass, Reifenstapel, Werkzeugwagen, Werkbank, Werkzeugwand, Regal, Motorstaender, Motorheber, Wagenheber, Kompressor, Gasflaschen, Mobiltoilette, Leiter, Lampen, Gabelstapler, Kastenwagen, Pick-up | `halle/teile.py`, je eine Funktion | |
| Foto-Oberflaechen (Beton, Ziegel, Blech, Tor, Holz), Poly Haven CC0 | `halle/tex/` | |
| Vorlagensuche (freie 3D-Modelle, Massblaetter) und Ausmessen | `vorlagen/suche.py`, `vorlagen/glb.py`, `vorlagen/ansicht.js` | siehe naechster Abschnitt |

**Hallen im Film:** in der cfg `halle: { welt: 'werk', fahrt: 'sammler' }`, je Auto `lack: 0x...`. Kamera hoechstens 14 m weit und 5 m hoch bleiben, sonst steht sie ausserhalb der Halle. Heckansicht: am Anfang der Szene `STU.userData.dreh(Math.PI)`, dann stehen die Hebebuehnen dahinter. Gruppen vor der Linse blendet `bild()` selbst aus.

**Look ab Folge 6 (Ali, 24.12.2026):** kein buntes Filmset mehr, keine farbigen Scheiben, kein Spielzeugkran. Grosse, echte Halle mit Hebebuehnen, weichem Licht und leichten Sonnenstrahlen. Autos in typischen Farben (G-Klasse sandfarben). Hallen ansehen: `node halle/probe.js werk "10,14,14,1.2,-2,0,50" /tmp/h`.

## Vorlagen: freie 3D-Modelle, Zeichnungen, Fotos (Pflicht ab Folge 7)

Ohne Vorlage stimmten bei der G-Klasse die Proportionen nicht (Scheibe viel zu steil, Haube zu schmal, Radlaeufe zu rund). Mit Vorlage war sie nach einer Runde richtig. Ablauf je Auto:

1. `python3 -I vorlagen/suche.py modelle "<Name>"` durchsucht Objaverse (freie Sketchfab-Modelle auf Hugging Face, ohne Anmeldung). Am besten sind Scans echter Autos ("Scan", "photogrammetry"), dann Modelle ab 50.000 Flaechen. Nur `by`, `by-sa`, `cc0`, nie `nc`. Viele Modelle stammen vermutlich aus Spielen, deshalb nur messen, nicht verwenden.
2. `python3 -I vorlagen/suche.py hole <Ordner> <uid>`, dann ansehen: Datei nach `vorlagen/` verlinken, Server 8770, `node vorlagen/ansicht.js <datei.glb> /tmp/x "35,13,7.6;215,14,7.7"`.
3. `python3 -I vorlagen/suche.py zeichnung "<Name>"`: Massblatt mit Seiten-, Vorder-, Heck- und Draufsicht. Ueber den Radstand in Meter umrechnen (x = 0 an der Vorderachse, z = 0 am Boden).
4. Mit `vorlagen/glb.py` Schnitte messen: Hoehe z(x, y) fuer Haube und Dach, Breite y(x, z) fuer die Seiten, Bug x(y, z). Diese Zahlen als Tabellen (`T(...)` in `gklasse.py`) in die Bauanleitung.
5. Selbst bauen, aus denselben Winkeln neben die Vorlagen legen, bis die Proportionen stimmen.

**Regel zu Vorlagen (Ali, 24.12.2026):** Vorlagen dienen nur zum Ablesen von Massen und Formen. Gebaut wird eigenstaendig mit Code, aus mehreren Vorlagen, echten Massen und eigenen Details; dann werden keine Urheber genannt. Keine fremde Datei und kein Teil davon (Netz, Textur) kommt ins Video oder ins Repo. Ginge ein Auto nur als enge Kopie eines einzelnen Modells, eine andere Vorlage nehmen. Je Auto mindestens zwei unabhaengige Quellen fuer die Karosserie festhalten (z. B. Massblatt und Scan). Oberflaechen fuer Raeume (Beton, Ziegel, Holz) stammen von Poly Haven, CC0, frei ohne Nennung.

Wikimedia Commons ist fuer Suche frei, laedt Originale aber oft nicht (Fehler 429). Dann nicht weiter anfragen.

## Folge 7: Mercedes G-Klasse, 1979 gegen heute (fuer den 27.12.2026, in Arbeit)

Formen (Regel ab 23.12., gilt fuer alle neuen Autos): keine ebenen Platten. Seiten, Haube, Dach und Scheiben gewoelbt, Kanten mit Radius ab 40 mm, Teile mit weichem Uebergang angeformt, Fugen in eingezogenen Blechkanten, Lampen mit Reflektor und Riffelglas. Vor dem Film zuerst Bilder an Ali.

* Autos: `/opt/b/bin/python gklasse.py alt; /opt/b/bin/python gklasse.py neu` -> `models/g79`, `models/g25` (eine Bauanleitung fuer beide), ansehen mit `look.js g79` und `g25`.
* Daten 230 G (auto-data.net): 4.145 mm mit Ersatzrad, 1.700 x 1.985 mm, Radstand 2.400, 1.775 kg, 2.307 cm3, Vierzylinder, Vergaser, eine Nockenwelle, 2 Ventile je Zylinder, 90 hp, 167 Nm, 128 km/h. Allrad 1979: Hinterachse immer, Vorderachse waehrend der Fahrt zuschaltbar, kein Mitteldifferenzial (Mercedes-Benz Public Archive).
* Daten AMG G 63 (auto-data.net): 4.873 x 1.984 x 1.971 mm, Radstand 2.890, 2.565 kg, 3.982 cm3 V8, zwei Turbos im V, 32 Ventile, 585 PS = 577 hp, 850 Nm, 4,4 s auf 100, 48-V-Startergenerator.
* Gleich geblieben (Mercedes-Pressetext 2018): Leiterrahmen, Tuerscharniere aussen, Tuergriffe und Schliessgeraeusch, Ersatzrad an der Hecktuer, Blinker auf den Kotfluegeln, drei 100-Prozent-Sperren. Wirklich uebernommen ist der Druckknopf am Tuergriff (topgear.com).
* Formquellen: G 63 aus dem Massblatt (drawingdatabase.com, G-Class 2018) und dem Scan eines G 500 (arttujulin, CC BY 4.0). Der 230 G ist aus dem Modell des Vorgaengers W463 (Lexyc16, CC BY 4.0) abgeleitet, weil die Rohkarosserie gleich ist, und auf die Masse von 1979 gebracht.
* Motor: `gklasse/motor.js` (Vierzylinder mit Seitenvergaser, V8 mit zwei Turbos im V ueber `S.heissesV` in `motor/v8.js`, geschnittener Turbo, sperrbare Achse), ansehen mit `look_g.html`. Gelaende (Fels, Matsch, Schnee): `gklasse/gelaende.js`. Kulisse: `LAND.alpen` in `filmset.js`.
* Trapezfoermige Haube: `dichtung: [x0, x1, halbe Breite vorn, halbe Breite hinten]` in der cfg.
* Stimme: IT-Schluessel (Ali hat IT und Body dafuer am 23.12. erlaubt). Ton: `gklasse/ton.py`. Posttext: `gklasse-posttext.md`.

## Crashtest-Dummy (Ali, 22.12.2026, Pflicht ab Folge 4)

Die Figur liegt in `../cars_look/dummy.js` (hier als Verknuepfung `dummy.js`). In jeder Folge sitzt einer in jedem Auto am Steuer, dazu steht einer an der offenen Haube und zeigt auf das gemeinsame Detail. Reine Motor-Nahaufnahmen bleiben ohne Figur.

* Fahrer: `fahrer: { hip, wheel, r, tilt, scale, lean, feet }` je Auto in der cfg. Damit werden auch die Scheiben heller. Kopf pruefen: Er darf nicht durch das Dach stossen (Oberkante etwa Huefte + 0.8 x scale x cos(lean)).
* Neben dem Auto: `mann('bend' | 'point' | 'stand' | 'kneel', t, { at, yaw, target, k })`. Steht er an der Haube, auf die Seite z < 0 stellen, die Kamera schaut von z > 0.
* Er darf nichts verdecken, was gerade erklaert wird.

## Stimme (Ali, 23.12.2026: "8 finde ich super, die Stimme ist sauber und klar")

* **Fuer alle Folgen: Gemini "Schedar" mit `gemini-3.1-flash-tts-preview`**, ruhiger Mann. Charon ist abgewaehlt, weil die Wortenden knarren.
* **Nie die ganze Folge in einem Aufruf aufnehmen.** Nach etwa 50 s wird die Stimme leiser und gepresster (Ali zum Golf, 23.12.2026: "als wuerde der Moderator keine Luft bekommen"; gemessen -5,3 dB am Ende, BMW -2,5 dB). `stimme_gemini.py` nimmt deshalb 3 kurze Bloecke auf, gleicht den Pegel an und setzt 0,62 s Pause dazwischen.
* Pflicht danach: `python3 stimme_verlauf.py <folge>` muss "gleichmaessig" melden (Pegel hoechstens 2 dB, Tonhoehe hoechstens 8 %, Tempo hoechstens 12 % Unterschied zwischen Anfang und Ende).
* Eine Folge = 3 Aufrufe: `python3 stimme_gemini.py <folge> /tmp/roh.wav`, dann `python3 wortzeiten.py <folge> /tmp/roh.wav` (schreibt `voice.wav` und `zeiten.json`), `python3 <folge>/ton.py`, danach das Bild neu rendern. **Die Stimme nie strecken oder stauchen**, das hat Ali gestoert.
* Nur die Zwei-Sprecher-Form aus `stimme_gemini.py` funktioniert zuverlaessig, die Ein-Sprecher-Form lieferte bei diesem Modell keine Aufnahme.
* Der Key hat je Modell 10 Aufrufe am Tag und wird auch vom Body-Kanal benutzt, auch fehlgeschlagene Aufrufe zaehlen. Neu gegen 9 Uhr Berlin.
* Pruefen: `stimme_messen.py` (Knarren unter 26 %, HNR ueber 0,74), Abschrift gegen `script.json`, letztes Wort vollstaendig.
* Mischung: `ton_ende.py` (`klar`, `fertig` auf -14 LUFS), kein `loudnorm`.
* Ersatz ohne Tageslimit: `stimme_kokoro.py` (Kokoro, laeuft auf dem Rechner). Ali hat sie nicht gewaehlt.
* Ueberholt: `stimme_neu.py`, `stimme_tauschen.py`, `../vo.py <Key> Charon` in den Folgen-Abschnitten oben.

### "Stimme kriegt kein Luft" (Ali zum Civic, 24.12.2026)
Ursache war nicht die Laenge, sondern einzelne Bloecke, in denen Schedar tief absackt und knarrt. Pflicht vor jedem Rendern:
1. `python3 stimme_gemini.py <folge> /tmp/roh.wav 5` (neue Regie: volle Bruststimme, mittlere Tonhoehe, Atem zwischen den Saetzen).
2. `python3 stimme_klang.py /tmp/roh.wav.*.wav`: jeder Block mindestens 140 Hz und hoechstens 20 % tief, sonst nur diesen Block loeschen und neu holen.
3. `wortzeiten.py`, dann `atempausen.py <folge> /tmp/roh.wav /tmp/roh2.wav` (nach jedem Satz mindestens 0,62 s Luft, nur Stille, kein Strecken), dann `wortzeiten.py` mit der neuen Datei und `stimme_verlauf.py`.

## Filmstudio (Ali, 23.12.2026: "nummer 5 ... alles in so filmset darstellen", ab Folge 6)

Alles spielt in einem Filmstudio mit mehreren Ecken, Dummies arbeiten darin. Freigegeben von Ali am 23.12.2026 ("perfekt. sieht super aus."). Vorlage: `channels/agenten/massstab/tech.jpg`, einzeln in `/mnt/project-files/autos-vergleich/filmstudio/`.

* cfg `studio: { land, szene }` in `folge()` waehlt `filmset.js`: `DES` = `strasse` (Laufband, geschobene Haeuser, bemalte Leinwand), `STU` = `werkstatt`, `SM` = `motor` (Buehne mit Portalkran und gruenem Riesen, Farbe ueber `w: ['alt' | 'neu' | 'beide']`). `szene` steht auf der Filmklappe.
* `kran(E, t, t0, t1)` nach `inCar(...)`: Der gruene Riese rollt den Motor am Werkstattkran heran und laesst ihn bis `t1` in den Motorraum. Haube dafuer 72 Grad oeffnen, sonst schneidet die Kette hindurch. Dummy an der Haube bei x etwa 0,3 und z etwa -1,2 stellen, vorn rechts steht der Kran.
* Hintergruende je Land stehen in der Tabelle `LAND` in `filmset.js` (bisher `jp` und `usa`), die gemalten Motive in `MAL`. Neues Land = neuer Eintrag mit eigenen Motiven.
* Die Hallenwand steht bei 22 m. Kamera naeher als 22 m an der Mitte lassen, sonst steht sie ausserhalb und die Kulisse wird dunkel.
* **Feste Regel (Ali, 23.12.2026): Jede Folge wird in diesem Filmset gedreht.** Das Set bleibt gleich, nur der Hintergrund wechselt: bemalte Leinwand, Werkstattwand und Tuch, passend zum Herkunftsland. Dazu kleine neue Aufgaben fuer die Dummies.
* Einzelne Ecken ansehen: `filmset.html`, `window.shot(...)` in `filmset_probe.js`.
* `cfg.atem: 0` schaltet die leise Kamerabewegung ab, die Standbilder in den Vergleichen verhindert.

## Orte und Garagen passend zum Auto (Ali, 22.12.2026)

Tiefgarage und Palmenstrasse gefallen Ali nicht mehr. Golf, Mustang, BMW und Mini bleiben so, **ab der Folge fuer den 26.12.** gilt: Fahrt und Garage passen zum Herkunftsland, den Ort waehlt Claude. **Ueberholt durch das Filmstudio (oben):** Das Land zeigt sich jetzt nur auf Leinwand und Wand.

* `orte.js`: `ort(R, 'de' | 'usa' | 'jp' | 'cn' | 'uk' | 'wueste')`, gleiche Schnittstelle wie `kueste()`. Gelaendewagen fahren in der Wueste (`wueste`).
* `garage.js` mit `garage_land.js`: `garage(R, land, schrift, ortSzene)`. Durch das offene Tor sieht man den Ort, deshalb die Ort-Szene vor den Autos bauen und uebergeben.
* Vorher `await schriften()` und die Schriften aus `orte.html` einbinden, sonst fehlen japanische und chinesische Zeichen.
* Pruefbilder: `orte.html?ort=jp&garage=jp&autos=lc`, dann `window.shot(...)` (siehe `orte_probe.js`).

## Spaltmasse und Luecken (Pflicht vor jedem Rendern)
Beim Land Cruiser stand in der Szene "LONGER" eine grosse Luecke in der Motorhaube. Deshalb fuer jede neue Folge:
- Beide Autos geschlossen von schraeg vorn, hinten, seitlich und von oben ansehen (`look.js`). Haube, Tueren und Klappe muessen buendig sitzen, Fugen duerfen nicht offen enden.
- Nach dem Rendern jede Szene mit einem Auto als Standbild pruefen. Ausser in den Szenen "unter der Haube" muss die Haube zu sein.
- Offene Haube: `dichtung: [x0, x1, halbe Breite]` in `cfg.autos` legt eine Gummidichtung auf die Schnittkante.
- Dunkle Flecken neben Ausschnitten kommen von zu stark verkleinerten Netzen: Dreieckszahl der Karosserie erhoehen.

## Hintergründe
- Küste (`welt2.js` mit `kueste_teile.js`): Häuser mit Fenstern, Läden, Balkonen und Ziegeln, Berge mit echtem Relief, Laub und Palmen aus einzelnen Blättern.
- Werkstätten (`garage.js`), dunkel im Untergrund-Stil: `garage(R, '1'|'2'|'3')` (Tiefgarage, Hinterhof, Nachtstadt) ersetzt das einfarbige `atelier()`. Auswahl über `cfg.garage` oder zum Testen `golf.html?garage=1`. Wände werden weichgezeichnet, der nasse Boden spiegelt Raum, Autos und Motor.

## Folge 8: Dodge Charger, 1969 gegen Hellcat (fuer den 28.12.2026, in Arbeit)

* Bauen: `/opt/b/bin/python charger69.py`, `charger24.py`, `motoren_charger.py alt`, `motoren_charger.py neu`. Film: `charger/film.js`, Ton: `charger/ton.py`.
* 1969 R/T 440: 5.283 mm, Radstand 2.972, 1.346 hoch, rund 1.700 kg, 7,2 l, 375 hp (brutto). Hellcat 2023: 5.105 mm, Radstand 3.052, rund 2.080 kg, 6,2 l, 717 hp, Schraubenkompressor bis 14.600 U/min mit zwei Ladeluftkuehlern.
* Nicht behaupten, es sei der letzte V8. `charger/zeiten.json` enthaelt bis zur Sprachaufnahme nur geschaetzte Zeiten.

## Folge 9: Toyota Supra, 1993 gegen GR Supra 2025 (fuer den 29.12.2026, in Arbeit)

* Autos `supra93.py`, `supra25.py`; Motoren `motoren_supra.py alt|neu` (2JZ-GTE, B58), Bewegliches `motor/supra.js`, Film `supra/film.js`, Ton `supra/ton.py`. `supra/zeiten.json` ist vorlaeufig, bis die Stimme da ist.
* Fundus daraus: Turbo im Schnitt (`T_heiss`, `verdichter`, `laeufer`), Klappe, Twin-Scroll-Schnecke, Reihensechszylinder mit Tassenstoesseln, Zahnriemen, Gasweg-Funktionen `abgas` und `frisch` im Film.
* Zahlen: 1993 Turbo 3,0 l, 320 PS (US), 4,52 m, etwa 1570 kg; GR Supra 3.0 2025 382 PS, 368 lb-ft ab 1800/min, 1537 kg, 4,38 m, Motor von BMW (auto-data.net, cars.com, pressroom.toyota.com). Zweiter Turbo ab etwa 4000/min (supramania.com). Produktion endete im Maerz 2026, darum steht "2025" und nie "TODAY" (`duel(..., J, H)`).

## Folge 10: Ferrari Testarossa 1984 gegen 296 GTB 2022 (fuer den 30.12.2026)

* Text `ferrari/script.json`, Autos `testarossa84.py` und `f296.py`, Motoren `motoren_ferrari.py` (`alt` F113, `neu` F163), Bewegung `ferrari/motor.js`, Film `ferrari/film.js`, Ton `ferrari/ton.py`, Ansicht der Motoren `look_fe.html`.
* Heckmotor: Haube heisst hier `/^deck/`, Scharnier vorn, Oeffnungswinkel negativ. Fuer die Motorraum-Szene das Auto um 180 Grad drehen (`heck`) und die Werkstatt mit `dreh(PI)` spiegeln, sonst greift der Kran von der falschen Seite. `Rh` in der Konfiguration ist der groessere Hinterradradius.
* Deckel zum Zeigen der Ventile nach unten vorn wegschieben, nicht zur Kamera, sonst verdeckt er alles.
* Fundus daraus: liegender Zwoelfzylinder, V6 mit 120 Grad und zwei Turbos im V, flacher E-Motor (`pfannkuchen`), Riemen und Ketten fuer jeden Bankwinkel (`motor/ferrari.js`), `trenn(k)` zieht Motor, E-Motor und Getriebe auseinander; `ross` (springendes Pferd) und `glatt` (glatte Fugen) in `teile.py`.
* Zahlen: Testarossa 4943 cm3, Boxer-Form mit 180 Grad, 82 x 78 mm, 48 Ventile, 2 Zahnriemen, 380 PS (US) bzw. 390 PS, 4485 x 1975 x 1130 mm, Radstand 2550, Spur 1520/1660 (ferrari.com, auto-data.net, supercarnostalgia.com). 296 GTB: 2992 cm3, V6 120 Grad, 88 x 82 mm, 830 PS (819 hp), E-Motor 123 kW zwischen Motor und Getriebe, 25 km elektrisch, 4565 x 1958 x 1187 mm, Radstand 2600 (Wikipedia, corporate.ferrari.com).
* Zeichnung Testarossa und Modelle `82b38bec`, `eb4aaa86` (siehe Vorlagen) nur zum Messen.
* TTS: hoechstens 3 Aufrufe je Minute und Schluessel, 10 am Tag. Beim Rendern nur 1 bis 2 Probebilder-Laeufe daneben, sonst wird der Speicher knapp.

## Kompaktwagen-Bausatz (25.12.2026)
`kompakt.py` baut aus Profilen (LOW Seitenlinie, PLAN Draufsicht, FRT Querschnitt, GP/GH Kabine) die ganze Hülle eines modernen Fünftürers samt Fugen, Spiegeln, Innenraum, Reifen und Felgen. Jede Datei (`a35.py` Mercedes-AMG A 35, `golf_r.py` VW Golf R) liefert nur Maße, Gesicht und Heck. Bau etwa 1 min mit `--noao`, 2,5 min mit Verdeckung. Für den nächsten Kompakten (BMW M135, Civic Type R, GTI) eine der beiden kopieren.
Gelernt: Scheinwerferkante nicht bis auf die flache Haube ziehen (sonst Treppen), `tyre` aus `teile.py` wirkt nah wie ein Geländereifen (dafür `reifen`), Motorhaube nicht als zweites Blech auf dieselbe Fläche legen (flimmert).

## Folge 11: Porsche 911 Turbo 1975 gegen 911 Turbo S 2025 (fuer den 31.12.2026)

* Text `porsche/script.json`, Autos `porsche75.py` und `porsche25.py`, Motoren `motoren_porsche.py` (`alt` 930, `neu` 992.2), Bewegung `porsche/motor.js`, Film `porsche/film.js`, Ton `porsche/ton.py`.
* Achtung: beim Porsche-Motor zeigt +x (Riemen, Geblaese) im Auto nach HINTEN. Nach `inCar` deshalb `g.rotation.y = PI` setzen. Der Turbo sitzt unten bei z = +-0,30.
* Turbodrehzahl als Kurve: `dreh(t, [[Zeit, Tempo], ...])` im Film. So laeuft der alte Turbo traege an und der neue sofort.
* Zahlen: 1975 2994 cm3, 260 PS (256 hp), 4291 mm, Radstand 2272, luftgekuehlt. 2025 Turbo S 3591 cm3, 711 PS (701 hp), zwei eTurbos (E-Motor zwischen den Raedern, erzeugt auch Strom), E-Motor im Getriebe, 4551 mm, Radstand 2450 (newsroom.porsche.com, auto-data.net, stuttcars.com).

## Folge 12: Land Rover 110 (1983) gegen Defender Octa (2025) (fuer den 01.01.2027)

* Text `land/script.json`, Autos `landrover83.py` und `defender25.py` (`roh` baut die nackte Alu-Karosserie), Fahrwerke `fahrwerke_land.py alt|neu`, Bewegung `land/fahrwerk.js`, Motoren `land/motor.js` (nutzt die V8 aus `mustang/` und `gklasse/`), Film `land/film.js`. Ansehen: `look_la.html` (Fahrwerke), `look_lm.html` (Motoren), `look.html?car=d83|d25`.
* Fundus daraus: Leiterrahmen, Starrachse mit Schraubenfedern (`feder`), Luftfeder (`balg`), Querlenker, Daempfer mit Oelleitungen, Hubstempel, Gurte und Haken zum Anheben der Karosserie, Glasbecken mit steigendem Wasser, `neig` (Auto in der Kurve neigen). `nackt(E, auto, Stellung, Hoehe)` stellt ein Auto auf das blanke Fahrwerk um.
* Falle: `material.clone()` macht aus `userData.c` eine Zahl, danach wird alles weiss. Nach dem Klonen neu setzen.
* Zahlen: 110 V8: 3528 cm3, 85 kW (114 hp), zwei Stromberg-Vergaser, dauernder Allradantrieb, Watttiefe 50 cm (archive.commercialmotor.com, oocities.org/guide2landrover). Octa: 4395 cm3, 626 hp, hydraulisch verbundene Daempfer ohne Stabilisatoren, Luftfedern, Watttiefe 1 m (carmagazine.co.uk, popsci.com, landrover.co.uk).
