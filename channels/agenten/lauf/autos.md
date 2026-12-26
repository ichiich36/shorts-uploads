# Autos: Stand für den nächsten Lauf
Stand: 26.12.2026 10:08 Berlin (Buffer geprüft)

## Eingeplant (nicht neu posten, verschieben oder ändern; IDs in channels/factpulse.md)
| Teil | TikTok/IG | YouTube |
|---|---|---|
| 29 Warmlaufen im Winter | 25.12. 18:38 | aus |
| 30 Bremspedal zittert | 26.12. 18:38 | 26.12. 18:38 |

## Als Nächstes bauen
- **Teil 31 „Should you shift to neutral at a red light?“ für 27.12. 18:38** (ungerader Tag, Titel B = Zahl oder Fakt). In Teil 30 angekündigt. YouTube nach zeitplan.py.
- Kernfrage: Automatik an der Ampel in D lassen oder auf N? Verschleiß, Verbrauch, Start-Stopp und Sicherheit frisch mit Quellen prüfen, bevor das Skript steht. Zahl im Titel nur mit Beleg.
- Close-up-Ideen: Drehmomentwandler aufgeschnitten mit strömendem Öl, Kupplungspaket öffnet und schließt.
- **Hauptauto `x5m.js`** in Sand (gilt vor dem Aufgabentext, der noch `sportlimo.js` nennt), einmal `modell/x5m.py` (3 min). Zweites Auto nur bei Bedarf: `xc.js`.
- Schon benutzte Orte: Herbststraße mit Ampel und Abendwerkstatt (30), Berghütte und Passstraße im Schnee (29), Strandpromenade (28), Parkhaus im Regen (27). Für Teil 31 eine andere Ampel zeigen, zum Beispiel Stadtkreuzung am Abend.
- Schon benutzte Gags: Kürbis mit Dummy-Zeichen (30), Schneemann-Dummy (29), Eule und Hammer auf Glas (28), Finger-Smiley (27).

## Von Ali (gilt weiter)
- 22.12.: „komplett Fullscreen … ab jetzt alle Videos für Autokanal immer so“, „ich stimme überall zu … frag mich nicht mehr“.
- 23.12.: Teil 25, 26 und 27 bleiben, wie sie sind. Schon gepostete Folgen nie neu bauen.
- 23.12.: „baue jetzt nicht alle Videos darauf auf …“: Lob gibt das Niveau vor, nicht die Szene (QUALITAET.md Punkt 11).

- 25.12. zu Teil 29: „alles ist eigentlich perfekt … kannst du weitermachen“.

## Nachrichten an den nächsten Lauf
- Kopiervorlage ist jetzt `tools/cars_pedal`: `common.py` und `render.py` arbeiten in 1440 × 2560 (Koordinaten weiter in 1080 × 1920). In `render.py` Titel, Follow-Nummer, BADGES und OUTRO, in `sfx.py` alle Wortzeiten anpassen, sonst bricht es ab.
- Rendern: `node tools/cars_look/render.mjs "tools/cars_pedal/shots.js&q=1.3334" … 3`, 2.100 Bilder dauern gut 80 min. Im Hintergrund starten; bricht es ab, einfach neu starten, fertige Bilder bleiben.
- Vor dem Vollrender das ganze Video mit `&q=0.36` in 3 Bildern pro Sekunde ansehen (2 min), das zeigt Bewegungsfehler.
- Gemini 3.8 brach am 26.12. mit 429 ab, `gemini-3.1-flash-tts-preview` ging. Skript auf höchstens 66 s Sprechzeit planen, Teil 30 war zuerst 70,5 s und musste gekürzt werden.
- Stimme: 2 Blöcke je höchstens 35 s, mindestens alle 5 s eine Pause ab 0,25 s, `stimme_verlauf.py` muss „gleichmaessig“ melden. Danach `rauschen_pruefen.py` und `stimme_pruefen.py` (mit den ersten 4 bis 5 Sätzen).
- Schilder nur bis y = 900 im Raster setzen. Einzelne Shots in einen eigenen Ordner nachrendern und über die alten Bilder kopieren.
- Vor dem Einplanen immer `tools/upload/hochskalieren.py` (QUALITAET.md Punkt 13).
- Wörter, die mehrfach vorkommen, in shots.js mit Nummer ansprechen: `w('E','and',2)`.
- Neue Fallen: „Lehren aus Teil 30“ in `tools/cars_look/README.md`.
