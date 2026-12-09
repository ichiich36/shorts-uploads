# Audio-Bibliothek (alle Kanäle)

Ab 08.12.2026 gilt für **alle Kanäle**: keine selbst synthetisierten Soundeffekte und keine selbst gebaute Musik mehr
(Sinus/Rauschen klingt künstlich, Kritik von Ali). Stattdessen echte Aufnahmen aus diesem Ordner.

- `sfx/<kategorie>/*.mp3` – 105 Effekte in 44 Kategorien (`python3 sfxlib.py` oder `node sfxlib.js` listet sie)
- `music/<stimmung>/*.mp3` – 40 Musikstücke: epic, documentary, egypt, rome, china, middle_east, ancient, motivation,
  piano, dark, comedy, quirky, upbeat, tension, space, lofi
- `LICENSES.md` – Quelle/Urheber jeder Datei. Alles Pixabay Content License: kommerziell, ohne Namensnennung.

## Python-Pipelines (Body, Cars, Tech, Motivation, Comedy, Schattentheater, alte Bau-Folgen)
```python
sys.path.insert(0, '<repo>/tools/audio'); import sfxlib as A
A.place(buf, A.sfx('impact/stone'), t, 0.5)     # gezielt: echter Sound auf ein Event
bed = A.music('motivation', DUR)                 # Musikbett, geloopt + Fades
bed = A.duck(bed, voice)                         # unter der Stimme absenken
globals().update(A.compat(SR))                   # Schnellumstieg: alte thump/swell/pluck/click/... liefern Aufnahmen
```
Beispiel: `tools/body/sfx_real.py` (= Body Teil 4 sfx.py, nur Musik + compat ersetzt).

## Node-Pipelines (animation-studio, Bau-Kanal ab Ep 03)
```js
const A = require('../../audio/sfxlib');
const IR = A.realInstruments(I);   // IR.thwack/thud/subBoom/woodTick/bell/noiseSweep/paperFwip = Aufnahmen
fx.addMono(A.sfx('chisel'), t, 0.4);
const bed = A.music('egypt', DURATION); pad.addStereo(bed.L, bed.R, 0, 0.5);  // statt Synth-Musikbett
```
Beispiel: `beispiel_song_real_petra.js` (Ep 08 song.js umgestellt).

Pegel: Bibliotheks-Sounds sind auf Spitze 1.0 normiert; Musik ~0.15–0.5 unter Stimme, Effekte wie bisher. Danach wie immer -14 LUFS.

## Neue Sounds holen
Cloud darf kenney.nl, pixabay.com, cdn.pixabay.com. Pixabay-Suchseiten blocken Skripte; Sound-URLs (cdn.pixabay.com/audio/...)
über den Claude-Browser aus dem JSON-LD der Suchseite lesen, dann mit curl laden, in die passende Kategorie legen und in LICENSES.md eintragen.
Nur Pixabay-Lizenz oder CC0, nie CC-BY/NC.
