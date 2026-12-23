# Autos: Stand für den nächsten Lauf
Stand: 23.12.2026 21:20 Berlin (Buffer geprüft)

## Eingeplant (nichts davon neu posten, verschieben oder ändern; IDs in channels/factpulse.md)
| Teil | TikTok/IG | YouTube |
|---|---|---|
| 25 | gepostet | 24.12. 19:58 |
| 27 Scheibe beschlägt (v2) | 24.12. 18:38 | aus |

zeitplan.py meldet für den 24.12. „ZUVIEL“, weil es den YouTube-Post mitzählt. Das ist gewollt, nichts löschen oder verschieben.

## Als Nächstes bauen
- **Teil 28 „Why old headlights turn yellow“ für TikTok/IG 25.12. 18:38** (ungerader Tag, Titel B). In Teil 27 angekündigt. Inhalt: UV-Licht zersetzt die Polycarbonat-Streuscheibe, Klarlack, Polieren und Versiegeln, Lichtausbeute. YouTube laut zeitplan.py (frühestens 25.12. 20:08, also voraussichtlich aussetzen).
- Kein anderer Thread baut Teil 28 (so abgesprochen am 23.12.).
- Kulisse nicht Parkhaus/Regen (27) und nicht Winterstraße (26). Möglich: Strandpromenade am Abend (`kueste.js`, Beispiele `demo/sportlimo_kueste.js`), sonnige Landstraße, Gebrauchtwagenhof. Auto in Blau oder Rot, weil es dunkle Szenen gibt. Kostüm passend: Nachteule (Licht).

## Neu ab Teil 28
- Beispielauto `tools/cars_look/sportlimo.js` (Ali 23.12. 18:29: „super. damit kannst du weiterarbeiten“). In der Kopie von `tools/cars_fogin` den Import in shots.js von limo.js auf sportlimo.js umstellen.
- Stimme in genau 2 Blöcken je höchstens 35 s, Satzpausen nicht zu kurz (Teil 27 war gehetzt): mindestens alle 5 s eine ab 0,25 s. `stimme_verlauf.py` muss „gleichmaessig“ melden.

## Von Ali (gilt weiter)
- 22.12.: „komplett Fullscreen … ab jetzt alle Videos für Autokanal immer so“, „ich stimme überall zu … frag mich nicht mehr“.
- 23.12.: Teil 25, 26 und 27 bleiben, wie sie sind. Schon gepostete Folgen nie neu bauen.
- 23.12.: „baue jetzt nicht alle Videos darauf auf …“: Lob gibt das Niveau vor, nicht die Szene (QUALITAET.md Punkt 11).

## Nachrichten an den nächsten Lauf
- Gemini hängt manchmal ~0,2 s lautes Rauschen ans Ende einer Aufnahme (Ali hörte es in Teil 27 bei Sekunde 59). Jeden Block mit `strip_tail` aus tools/cars_fogin/vo.py säubern und das Ende des fertigen Videos prüfen. Danach `tools/stimme_pruefen.py` (Pflicht).
- Rendern im Vordergrund in Blöcken `timeout 570 node tools/cars_look/render.mjs … 3` (3 Worker; 4 stürzte ab, Hintergrund-Prozesse sterben am Turn-Ende).
- Wörter, die mehrfach vorkommen, in shots.js mit Nummer ansprechen: `w('F','that',2)`, sonst springt der Shot zu früh.
- Vor dem Vollrender Kontaktbogen (mind. 2 Standbilder pro Shot): Kamera darf nicht durch Säulen fahren, Dummy darf das Bauteil nicht verdecken.
