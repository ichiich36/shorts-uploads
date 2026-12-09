# How It Was Built – Alis Kritik-Handbuch

Alles, was Ali bisher kritisiert oder gelobt hat, als feste Regel. **Vor jedem Video komplett lesen und vor dem Rendern Punkt für Punkt
an den Standbildern prüfen** (jede Szene, jede Aktion, Ausschnitte in voller Größe). Ziel: Ali muss nichts zweimal sagen.
Neue Kritik sofort hier ergänzen (Datum + Video).

## STIL v2 = MINDESTSTANDARD (Ali 09.12.2026, gilt für ALLE Videos ab Folge 09)
Ali: „genau so habe ich mir das vorgestellt“. Nie wieder zurück in den alten, flachen Stil. Referenz: `tools/howitwasbuilt/stil-v2/`
(`style.js` = Stil-Kit, Beispiel `SH.outro` in film.js), Bilder: Projektordner `bau-kanal/animation-feedback/vorher_nachher_*.jpg`.
- **Eine Lichtquelle pro Szene** (z. B. Sonne links oben, `ST.setLight`). Jede Fläche hat eine helle Seite zum Licht und eine dunkle
  abgewandte Seite (`ST.litGrad`). Schatten kühl (lila/blau), nie reines Schwarz.
- **Verläufe überall:** Himmel, Boden, Dächer, Gras, Kleidung, Steine. Keine einfarbige Fläche.
- **Zeichnen statt Grundformen:** organische, leicht unregelmäßige Linien (`ST.wobble`, `ST.smooth`), keine nackten Rechtecke,
  Kreise, Ellipsen oder geraden Strichketten. Berge und Boden geschwungen.
- **Abgerundete, abgenutzte Kanten:** Steine mit unregelmäßigen Ecken, Abplatzern, Rissen (`ST.stone`, `ST.roundPoly`).
- **Texturen:** Risse und Kanten im Stein, Maserung im Holz, Halme im Stroh, Grasbüschel statt glatter grüner Fläche (`ST.grassBand`), Kiesel.
- **Wolken bauschig** aus mehreren Wölbungen, oben hell, unten dunkler, jede anders (`ST.cloud`).
- **Keine 1:1-Kopien:** Ziegel/Steine in verschiedenen Breiten und versetzt, Häuser in verschiedenen Größen, Fenster/Säulen leicht variiert.
- **Tiefe:** Je weiter hinten, desto heller, blasser, leicht bläulich/lila, dünnere Konturen (`ST.range` mit depth, `ST.haze`).
- **Schlagschatten:** Alles, was auf dem Boden steht, wirft einen Schatten weg vom Licht (`ST.cast`). Nichts „schwebt“ ohne Schatten.
- **Figuren (offen, Punkt 7):** mehr Ausdruck, natürlichere Posen, Hände, die wirklich greifen. Karims Grundgesicht bleibt neutral.

## LOGIK- UND PHYSIK-CHECK vor jedem Rendern (Ali 09.12.2026, Pflicht für JEDE Szene)
1. **Worauf steht oder liegt jedes Objekt?** Nichts schwebt, außer es fliegt. Auch Dinge ganz hinten (ferne Mauer, Häuser) stehen sichtbar auf Gelände.
2. **Berühren Figuren, worauf sie stehen, sitzen, sich lehnen?** Sitzen = Hintern auf der Sitzfläche, Beine hängen davon herunter
   oder stehen auf dem Boden (Arbeiter-Pose `perch` in stil-v2/film.js: Knie an der Vorderkante, Füße am Boden, Hände auf den Knien).
   Sitzflächen als Block mit sichtbarer Oberseite zeichnen.
3. **Was ist vorne, was hinten?** Werkzeug in der Hand, Löffel IM Topf (Stiel vor dem hinteren Rand, unteres Ende im Inhalt verschwunden),
   Seile um Gegenstände herum: richtige Ebene.
4. **Passt die Größe zur Entfernung?** Weiter weg = kleiner, steht aber trotzdem auf dem Boden.
5. **Hat jedes Objekt am Boden einen Schatten direkt darunter?**
Beispiele, die falsch waren: schwebende ferne Mauer (Ep03), Figuren sitzen in der Luft über dem Steinblock (Ep06 Szene 12), Löffel hinter dem Kessel.

## Arbeitsweise
- **Erst Standbilder, dann Video** („mach erstmal fotos“). Video erst rendern, wenn die Bilder passen.
- Nie posten oder hochladen ohne Alis OK.
- Für Ali immer zusätzlich eine kleine Vorschau exportieren (~12 MB, crf 26). Die 44-MB-Datei spielt die App nicht ab. (Ep 03)

## Prüfablauf (Modus: GRÜNDLICH, seit 06.12.2026 – Ali kann jederzeit auf NORMAL zurückstellen)
- **GRÜNDLICH:** Vor dem Rendern jede Szene in voller Größe ausschneiden und Punkt für Punkt gegen dieses Handbuch prüfen
  (worauf steht es, wie ist es verbunden, wie kommt man hinein, hält die Hand wirklich, steckt das Werkzeug, wo es arbeitet).
  Nach dem Rendern ein Raster mit ca. 40 Bildern über das ganze Video ansehen. Erst dann an Ali schicken.
- **NORMAL:** Nur die geänderten Szenen vor dem Rendern prüfen, nach dem Rendern ein Raster mit ca. 12 Bildern.
- Ziel: Weniger Verbrauch mit der Zeit. Dafür jede gelöste Sache als **wiederverwendbaren Baustein** in den Code (z. B. `towerOnWall`
  mit Torbogen, `flatAt` für ebenen Turmgrund, Paddel im Kessel) und jede Kritik als Regel hier. Neue Folgen bauen auf den Bausteinen auf.

## Karim (Hauptfigur)
- Sieht immer gleich aus, nur die Kleidung wechselt je Epoche. (Ep 01)
- **Gesicht neutral.** Kein ständiger Wechsel des Ausdrucks („mach einfach nur sein gesicht einfach neutral“). Nur wechseln, wenn es wirklich nötig ist. (Ep 01)
- **Bewegt sich natürlich mit der Kamera.** Zoomt oder schwenkt die Kamera, bleibt er nicht starr stehen, sondern ist Teil der Welt. (Ep 01)
- Positioniert sich nach Cuts neu und macht etwas: helfen, tragen, werfen, schieben. Spricht aber nie mit anderen. (Ep 01)
- Gelobt: die Szene, in der er den Stein schiebt. So etwas pro Video mindestens einmal. (Ep 01)
- **Arme und Hände:** Karims Arme sitzen hinter dem Körper. Nie beide Hände „vor“ den Bauch legen, sonst stehen sie gespreizt neben dem Körper
  und das Objekt schwebt davor. Kleine Dinge (Ziegel, Schüssel) hält er in EINER Hand seitlich, große über dem Kopf. (Ep 03)
- Ein Wurf ist eine echte Bewegung: halten, ausholen, das Objekt fliegt ab der Hand. (Ep 03)
- Offene, gespreizte Hände nur zum Zeigen oder Schieben, beim Halten eine Faust. (Ep 03)
- Ärmel sitzen mittig um den Arm. (Ep 01)

## Kleidung
- **Kleidung fließt:** Oberteil und Rock sind EIN Umriss mit weichen Kurven, ohne Stufe an der Taille. Gürtel und Kragen liegen darauf und
  folgen dem Körper (gebogen statt gerade aufgeklebt). Gilt auch für die Hintergrundfiguren. (Ep 03)

## Hintergrundfiguren und Requisiten
- **Hände halten wirklich, was sie halten.** Ein Stab mit zwei Händen wird durch beide Handpunkte gezeichnet, nie daneben. (Ep 03)
- **Werkzeug bewegt sich mit der Hand.** Der Stampferkopf hebt sich mit, statt am Boden zu kleben. Alle, die dieselbe Arbeit machen,
  bewegen sich gleich. (Ep 03)
- Rauch und Dampf nie über einem Gesicht. (Ep 03)
- **Werkzeug steckt dort, wo es arbeitet.** Ein Rührpaddel taucht sichtbar in den Kessel ein (Eintrittspunkt auf der Suppe, Blatt
  hinter der Kesselwand), es endet nie neben oder über dem Topf. Gleiches gilt für Kellen, Schaufeln, Stampfer. (Ep 03 v5)

## Szenen und Aufbau
- **Alles steht auf etwas und ergibt Sinn.** Mauern stehen auf Boden. Berge im Hintergrund sind klar Land (grünlich, nie himmelblau),
  sonst läuft die Mauer scheinbar in den Himmel. (Ep 03)
- Türme sind in die Mauer gebaut: gleiche Basis am Boden, die Mauer läuft in die Turmseiten. (Ep 03)
- Wer auf der Mauer steht, steht auf dem sichtbaren Wehrgang, die Zinnen hinter ihm. Leute auf dem Turm stehen auf der Plattform
  hinter den Zinnen, nicht schwebend darüber. Gerüste stehen auf dem Boden. (Ep 03)
- Frage pro Figur: „Worauf steht sie, und ergibt es Sinn, dass sie dort steht?“ (Ep 03)
- **Jede Szene erzählt den Satz, der gerade gesprochen wird.** „Rivalisierende Königreiche bauten Erdwälle“ heißt: mehrere getrennte
  Wallstücke auf dem Boden, jedes mit seiner Stadt dahinter und eigener Flagge, sichtbare Lücken dazwischen. Keine zusammenhanglosen
  Blöcke auf Hügelkuppen. (Ep 03 v5)
- **Die Mauer läuft DURCH die Türme.** Jeder Turm hat auf Höhe des Wehrgangs einen Torbogen, durch den der Wehrgang hineinführt
  (kein Tor unten am Boden, wenn der Turm in der Mauer steht). Der Wehrgang trifft links und rechts genau auf die Torschwelle. (Ep 03 v4)
- **Türme stehen auf ebenem Grund.** Am Hang wird die Mauer rund um den Turm eingeebnet; zwischen den Türmen steigt sie in Stufen.
  Der Turmfuß reicht bis zur tieferen Seite des Hangs hinunter, nichts hängt in der Luft. (Ep 03 v4)
- **Auch ferne Mauern brauchen Untergrund.** Eine Mauer in der Ferne steht sichtbar auf einem Bergrücken (gefüllte Landfläche bis
  zum Bildrand), sie endet nie frei im Himmel. Signalfeuer brennen in einer Feuerschale auf der Turmplattform. (Ep 03 v4)
- **Details immer prüfen, lieber mehr Zeit nehmen.** Jede Szene vor dem Rendern in voller Größe ausschneiden und jedes Bauteil fragen:
  Wie ist das verbunden, worauf steht es, wie kommt man hinein? (Ep 03 v4)
- **Details, die erklären, wie es funktioniert, fehlen nie.** Beispiel: Der Kessel steht auf Steinen über einer sichtbaren Feuerstelle mit Holz.
  Frage pro Szene: „Versteht ein Zuschauer, wie es funktioniert?“ (Ep 03)
- Szenen nicht zu klein im Verhältnis zu Karim. Das Bauwerk soll groß und beeindruckend wirken. (Ep 02, offener Punkt)

## Text und Ton
- Untertitel **ganz unten, eine Zeile, ohne schwarzen Kasten.** Der Titel oben ist ebenfalls ohne Kasten und passt in die Breite. (Ep 01)
- Text exakt synchron zum Bild. Schatten an. (Ep 01)
- Stimme: Kokoro **bm_fable**. Ali hat am_puck probiert und gesagt: „lass doch die Stimme am Anfang“. (Ep 01)
- 190–215 Wörter, Video länger als 62 s. (Ep 01)

## Sync-Regeln (aus Ep04)
- Alle Schlag-Zeitpunkte in score.js auf Frame-Grenzen legen (`fq = x => Math.round(x*FPS)/FPS`).
- Karims Hand hängt 0,1 s hinter ihrem Ziel (ropeArm lag): Schlag-Kurven für Karim mit `t + 0.1` rechnen, Arbeiter (direkte Hände) ohne.
- Schlagbewegung = langsam hoch, kurz halten, schnell runter (nicht Sinus), Treffer genau beim tiefsten Punkt.
- Musik-Noten (Marimba) 0,3 s vor bis 0,15 s nach jedem Schlag weglassen, damit der Schlag allein steht.
- `verify` meldet bei schnellen Bewegungen kurz vor dem Treffer oft −2…−9 Frames, obwohl der Kontakt-Frame stimmt: dann Einzelbilder um den Treffer ansehen statt blind schieben.

- Karim ist der Erzähler: sein Mund bewegt sich immer mit der Stimme (mouthAt aus vo/timing.json, neutraler offener Mund, kein Lächeln/Staunen-O).

## Verständlichkeit und Tafel-Szenen (Ali, 08.12.2026, zu Ep07/08)
- Ali: „Man verliert schnell den Überblick, weil die Stimme nicht so gut ist und die Szenen nicht so schön dargestellt werden.“
- **Neu: Holzbrett-Tafel.** Wenn ein Schritt genauer erklärt wird (Technik, Kraft, Gewölbe, Rampe, Hebel, Zahlen), auf eine
  Holzbrett-Tafel schneiden. Dann ist NUR die Tafel im Bild, Karim ist nicht zu sehen. Auf der Tafel wird animiert erklärt
  (Kreide- oder Kohle-Strich, der sich zeichnet, Pfeile, Querschnitt, beschriftete Teile, Zahlen gestempelt). Ein bis drei
  Tafel-Szenen pro Folge, jede passend zum gesprochenen Satz. Danach zurück auf die Baustelle.
- Szenen klarer und schöner: pro Bild EINE Aussage, weniger Gewusel, das Wichtige groß in der Mitte.
- Stimme: Ali fand Kokoro nicht gut genug. 08.12. abends gewählt: **Gemini Sadachbia, jüngere Variante (jung_sadachbia)**, Bau-Key. Ab Folge 09 nur noch diese Stimme.

## Tempo und Ton (Ali, 07.12.2026)
- Ali: Videos waren zu langsam, Stimme zu langsam, mehr Schnitte und Action. ABER: ein Short mit Schnitt alle ~2 s und stark beschleunigter Stimme war „viel zu schnell“ und hatte Rauschen.
- Standard daher MODERAT: ca. 3,1–3,2 Wörter pro Sekunde über das ganze Video. Video bleibt > 62 s.
- Ali: Stimme zu monoton, jeder Satz fängt gleich an und endet gleich. Ursache: Kokoro Satz für Satz (bzw. Teilsatz) erzeugt. Jetzt erzeugt vo.py 4–5 Sätze am Stück (ein Modell-Durchlauf), findet die Satzpausen selbst und setzt sie auf mind. 0,45 s. Am Stück spricht Kokoro dichter: SPEED 0,88 entspricht etwa dem alten 1,25.
- Atemgeräusche in Pausen (−30 dB unter Spitze) werden auf digitale Stille gesetzt, sonst hört man sie nach dem Master als Rauschen.
- Pro Szene ein zweiter Bildausschnitt (Nahaufnahme auf die Handlung, film.js ANG), also Schnitt etwa alle 2,5–3 s. Schnitt möglichst genau auf einen Schlag legen (onHit).
- In Nahaufnahmen bleiben Labels bildschirmgroß und unter dem Titel (PUNCH in label()).
- Stimme sauber: Stimme nie per Pitch/Time-Stretch beschleunigen, nur über Kokoro-Tempo. Vor dem Mix: highpass 70, lowpass 10,5 kHz, afftdn nr=8 → vo_clean.wav. Stimme laut genug (GAIN voice 1,8), damit der Master nicht stark hochziehen muss (Drive ~1,5 statt 2,2).
- Musik-Trommeln und Marimba 0,3 s vor bis 0,15 s nach jedem Effekt-Schlag weglassen.

## Bildrand und Nahaufnahmen (aus Ep05)
- Figuren nie am linken Rand anschneiden: Karim steht meist links, also Kamera-x der Szene so wählen, dass er ≥ 120 px vom Rand steht.
- Nahaufnahme-Fokus fx so wählen, dass Karim drin bleibt: Bildschirm-x = 540 + (x − fx) · Zoom muss ≥ 100 sein (meist fx ≈ 480 statt 560).
- Zwei Labels in derselben Nahaufnahme werden automatisch untereinander gesetzt (PUNCH.used), nicht übereinander.
- Karims Props: `prop: (k, hands)` bekommt hands[-1] (links) und hands[1] (rechts), nicht hands[0].
- Schlag auf einen Stein: Karim steht NEBEN dem Ziel (Körper verdeckt es sonst), Ziel-Oberkante ≈ G0−240, rechter Arm [300, poundY(tt+0.1, −1040, ≈−530)], Ball-Mitte ≈ kx+130. Arme reichen nur ~250 Einheiten von der Schulter.
- Mauer mit Tür/Fenster: ganze Mauer zeichnen, Öffnungen danach als dunkle Trapeze darüber. Steine wegzulassen hinterlässt Löcher.
- In Nahaufnahmen Objekte, die nur in der Totalen Sinn ergeben (Symbol-Reihe oben), mit `if (PUNCH.on)` ausblenden, sonst rutschen sie unter den Titel.

## Ton: echte Sounds statt Synth (Ali, 08.12.2026, gilt für alle Kanäle)
Soundeffekte und Musik nur noch aus `tools/audio/` (README dort): echte Aufnahmen, Pixabay-Lizenz, ohne Namensnennung.
Keine Sinus/Rauschen-Effekte und kein selbst gebautes Musikbett mehr. Node/animation-studio (song.js im epNN-Ordner):
`const A = require('../../audio/sfxlib'); const IR = A.realInstruments(I);` Effekte über `IR.*` oder `A.sfx('chisel'|'impact/stone'|'rocks'|'rope'|'boom'|'whoosh'…)`,
Musik `A.music('egypt'|'rome'|'china'|'middle_east'|'ancient'|'documentary'|'epic', DURATION)` in einen Bus, dann wie bisher `MIX.duck`.
Beispiel: `tools/audio/beispiel_song_real_petra.js`. Ab Folge 09; fertige Videos (bis 08) bleiben wie sie sind.
