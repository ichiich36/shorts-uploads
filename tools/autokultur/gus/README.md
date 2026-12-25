# Gus, das kleine Auto (kantiger 3D-Zeichentrick)
Eigenes Unterhaltungsformat fuer Lit Within, angelehnt an die Erzaehlweise eines Beispielvideos von Ali (25.12.), aber mit eigener Figur, Geschichte und Stimme.
1. `zeilen.json` und `stimmen.json` anpassen, `python3 aufnahme.py gus gemini-3.1-flash-tts-preview` (Schluessel nur aus der Umgebung), ergibt `ton/roh/*.wav`. Gus immer mit `[thick Jamaican accent, ...]` vor der Zeile. `gus2` in `schnitt.py` ist eine zweite Aufnahme einzelner Zeilen (`Mi OWNER seh`, `It was WORTH IT!`). Rohaufnahmen: `/mnt/project-files/auto-kultur/gus/ton/`.
2. `schnitt.py` schneidet die Zeilen (Zeiten in `Z`), kuerzt Stille und schreibt `ton/plan.json` mit Mundbewegung. Seufzer und Atmer am Zeilenanfang wegschneiden.
3. `ton.py` mischt Stimmen, Geraeusche und Musik nach `ton/mix.wav` (-14 LUFS).
4. Ordner ueber einen Webserver auf Port 8782 anbieten, mit `three/` (three.js 0.170) und `schrift/` (aus `../../povstory/schrift`) daneben.
5. Entwurf: `node dreh.js <ordner> 0:921 360 8`, fertig: `node dreh.js <ordner> 0:921 1440 36` (24 Bilder je Sekunde, etwa 9 s je Bild). Einzelbilder: `s1.2,5.0`.
Dateien: `licht.js` Bildaufbau und Bauteile, `figuren.js` Gus und Dave, `welt.js` Haus, Tankstelle, Strasse, `film.js` alle Einstellungen ueber die Zeit.

**Ab Folge 2** hat jede Folge einen eigenen Ordner (`f02/`: `zeilen.json`, `stimmen.json`, `folge.py` mit Schnitt und Untertiteln, `ton.py`, `film.js`, Requisiten in `kevin.js`). Gemeinsames steht in `buehne.js`. Ablauf im Ordner der Folge: `python3 ../aufnahme.py <rolle> <modell>`, `python3 ../schnitt.py`, `python3 ton.py`, danach eine Ebene hoeher `FOLGE=f02 node dreh.js <ordner> 0:1027 1440 36`. Entwurf: `270 6` (ganze Folge in 2 Minuten).

Stimme: `probe.py <Gemini-Stimme> <name> "[kurze Regie]" "<text>"` nimmt Proben auf (lange Regieanweisungen werden mitgesprochen, also hoechstens 3 bis 4 Woerter je Klammer, das Modell 3.8 klingt am lebendigsten, wenn der ganze Text am Stueck gesprochen wird). `straff.py <ein> <aus> <tempo>` kuerzt Pausen und spielt wie ein Tonband schneller ab, das klingt natuerlicher als Hochpitchen.
