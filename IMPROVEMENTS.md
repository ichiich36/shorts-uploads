# Verbesserungen pro Video (neueste unten)
- 2026-11-26 story: Emu War — Schüsse nicht sichtbar gewesen -> ab jetzt Mündungsfeuer + Tracer bei Schüssen.

## 2026-11-27 – Neues Format "What if" (Short_07)
- Tech-Kanal wechselt ab zwischen Simulation und What-if-Frage (Nutzerwunsch: weniger eintönig).
- Regel des Nutzers: Vergleiche nicht nur als Zahl, sondern BILDLICH zeigen (LKW füllt sich mit Reis, Schiff, Waage mit Mensch, Strand).
- Vergleichs-Pause 2,4 s, damit man die Illustration lesen kann. Zahlen immer per Python nachrechnen, Schätzungen kennzeichnen.

## 2026-11-27 – Autos: How Cars Work Teil 4 (Differential, 69 s, Post Sa 28.11. 18:30)
- Verbesserung ggü. Teil 3: Frame 0 zeigt sofort Bewegung + Hook (Auto fährt schon durch die Kurve, Rad-Icons drehen verschieden schnell, Hook-Badge ab Frame 0 voll sichtbar) statt fast leerem Start; neu Live-Drehzahl-Zähler (RPM) an den Rädern + Gleichung (90 + 110) ÷ 2 = 100 als Aha-Moment; keine „60 seconds“-Angaben mehr (Videos jetzt > 60 s); script.py: Silben-Override für Abkürzungen (RPM) -> genaueres Timing.
- Erkenntnis aus Zahlen (Buffer, Stand 26.11.): Teil 2 Getriebe 550 Views / Ø 11,9 s > Teil 1 Motor 464 Views / Ø 9,5 s; Ø-Wiedergabe nur ~20 % und 0 Kommentare -> die ersten 3 s sind der größte Hebel; Caption-Frage leicht beantwortbar machen (Erlebnis-Frage statt Wissensfrage) und testen.

## 2026-11-27 – Storys: Story_02 Eiffelturm aus der Warteschlange gepostet (74 s, 0 Credits)
- Erkenntnis aus Zahlen (Buffer TikTok, Stand 27.11. 16 Uhr): Story_01 Emu War 307 Views, 20 Likes, 1 Kommentar, Ø 13,1 s von 57 s (~23 %) -> wie bei den Autos sind die ersten 3 s der größte Hebel; Story_02 testet Ja/Nein-Erlebnisfrage in Caption („Would YOU have fallen for it?“) + IG-Erstkommentar mit Themenwunsch-Frage („Which crazy true story should Mia & Leo tell next?“). Beim nächsten Story-Lauf Emu War (alter Stil, 57 s) vs. Eiffelturm (Mia & Leo, 74 s) vergleichen: Views, Ø-Wiedergabe, Kommentare.

## 2026-12-01 – Tech: Short_07 Rice Chessboard (What if) gepostet (aus der Warteschlange)
- Cover jetzt auf allen Kanälen gesetzt: TikTok (Buffer thumbnailOffset 23500) und Instagram (thumb_offset 23500) = Frachtschiff-Szene (bunt, großer Zähler, verrät die Auflösung nicht).
- Erkenntnis aus Zahlen (Windsor TikTok, 01.12.): Escape the Rings (Simulation) 3688 Aufrufe = mit Abstand bestes Tech-Video (andere Simulationen 80–215); später Schub zwischen ~3 h und ~24 h, danach flach. Aber 0 Follower, 0 Shares, Ø 9,4 s → Reichweite ja, Bindung nein. Rice Chessboard ist das erste What-if: nach 24 h mit Escape the Rings vergleichen (Aufrufe, Ø-Wiedergabe, Follower) und danach entscheiden, welches Format öfter kommt.

## 2026-12-01 – Storys: Story_03 Pig War (Mia & Leo, 82,5 s, 998 Credits)
- Verbesserung ggü. Story_02: Hook ab Frame 0 (erste Untertitelzeile + TV mit Schwein und „WAR?“-Stempel stehen schon im ersten Bild, Stimme startet bei 0,2 s statt 0,5 s); Wort-genaues Timing per Pausen-/Silben-Abgleich je Zeile (Schuss, Stempel, Zähler landen auf dem gesprochenen Wort); sichtbarer Fortschritt über Zähler (US-Soldaten 0→64, 461 + 14 Kanonen vs. 5 Schiffe + 2.000+ Mann, Jahre 1→12, „Casualties 1“); Schuss mit Mündungsfeuer, Tracer, Rückstoß und Staub; letztes Bild = erstes Bild (Loop); Kommentarfrage als zwei Karten „TEAM FARMER / TEAM PIG“ kurz vor dem Follow-Button.
- Erkenntnis aus Zahlen (Buffer TikTok, Stand 01.12. 12:10 UTC): Emu War (alter Stil, 57 s) 424 Aufrufe, 32 Likes, 1 Kommentar, Ø 13,7 s; Eiffelturm (Mia & Leo, 74 s) 337 Aufrufe, 20 Likes, 0 Kommentare, Ø 17,5 s → der neue Stil hält absolut länger (+27 % Wiedergabezeit), aber „absurder Krieg + Tier“ (Emu War) zieht mehr Aufrufe und Likes → Pig War gewählt (gleiche Themenfamilie). Nächster Vergleich: Pig War vs. Emu War nach 24–48 h.
- Lernpunkt Länge: ~1.000 Zeichen ergaben mit Jessica/Will 80 s Rohaudio → 82,5 s Video. Für 65–75 s beim nächsten Mal ~850–900 Zeichen schreiben (spart auch Credits).

## 2026-12-01 – Body: How Your Body Works Teil 1 (Heart, 67,5 s, 1.061 Credits) – neue Nische auf dem früheren Story-Kanal
- Neu: Framework tools/body (Kopie der Auto-Serie, Akzent rosa) + organs.py mit flachen Organ-Diagrammen; Herz erst geschlossen, beim Wort „chambers“ aufgeschnitten (4 Kammern mit Beschriftung), Blutteilchen blau/rot laufen durch Venen → rechte Seite → Lunge → linke Seite → Aorta; Klappen schließen exakt auf „lub“/„dub“ (AV-Klappen bzw. Taschenklappen, Herzton-SFX); SA-Knoten-Funke + EKG, das P-Welle/QRS genau beim Zusammenziehen von Vorhöfen/Kammern zeichnet; Hook ab Frame 0: schlagendes Herz + laufender Zähler → 100.000 + Herzschlag-Sound; Hinweis „YOUR RIGHT / YOUR LEFT“ wegen gespiegelter Diagramme.
- Lernpunkt: Jessica spricht als Einzelsprecherin ≈ 16 Zeichen/s (1.061 Zeichen → 66,6 s Audio). Für 65–70 s reichen ~1.050 Zeichen.
- Credits: vor der Generierung 22.325 übrig; bei Autos (Mo/Mi/Fr) + Body (Di/Do/Sa) bis zum Reset 25.12. noch 21 Voice-Videos × 1.100 = 23.100 → knapp zu wenig. Skripte daher bei ~1.000–1.050 Zeichen halten, sonst fällt das letzte Video vor dem Reset aus.


## 2026-12-02 – Tech: Short_08 „1 Ball To 1,000?“ (Simulation, 29,4 s, Generator tools/tech/thousand.py, GAP=56 SEED=5)
- Neues Format auf Basis des besten Videos (Escape the Rings): rotierender Regenbogen-Ring, jede Flucht = 2 neue Bälle, Zähler 1 → 1,000 wächst exponentiell (10 bei 8,6 s, 100 bei 17,8 s, 1,000 bei 25,4 s), dann zerspringt der Ring und alle Bälle regnen heraus.
- Verbesserung ggü. Escape the Rings: Zähler/Timer jetzt im sicheren Bereich (über den unteren 22 %) mit dunkler Hinterlegung, damit fallende Bälle die Schrift nicht verdecken; Mitmach-Zeile „Guess the time 👇“ ab Frame 0 (Emoji gerendert); „+2“-Einblendung bei den ersten Fluchten erklärt die Regel; Riser-Sound vor dem Höhepunkt, Tonhöhe der Pops steigt mit der Ballzahl; Follow-CTA am Ende; letzte 0,5 s blenden ins erste Bild (Loop).
- Gepostet 02.12.2026 ~11:40 Berlin: YouTube techtbe24 (Make 8829688, Status success), TikTok tech.nik4 (Buffer-Post 6b0ff58a0234c2341dff4707, Cover 21,5 s), Instagram technik96 (Reel, Media-ID 18136340968664229, Cover 21,5 s).

## 2026-12-02 – Tech: Short_09 „What if you jumped into a hole through the Earth?“ (What if, 31,0 s, -14 LUFS, Generator tools/tech/tunnel.py)
- Verbesserung ggü. Short_07 (Reis): Kamera-Zoom von 1 m (Mensch am Lochrand) bis zur ganzen Erde (log. Zoom, Lineal + Gestein ziehen vorbei, Erdkern taucht auf) statt statischem Brett; Vergleiche als Wettrennen („YOU“ überholt Auto/Jet/Kugel/ISS als Neon-Illustration); HUD mit km/h + mph (US-Publikum), Tiefe und Echtzeit-Uhr; Schallmauer-Ring + Bohrloch-Marke als Zwischen-Events (alle 2–4 s etwas Neues); physikalisch exakter Loop (Zurückfallen bis zum Startpunkt = Bild 0); Physik per Python (PREM, RK4) statt Schätzung.
- Gepostet 02.12.2026 ~19:00 Berlin: YouTube techtbe24 (Make 8829688, Execution d1fc7c0c5fb546099375d9bec3c12735, Status 1 = success), TikTok tech.nik4 (Buffer-Post 6b104e8a3097a9365729fec1, Cover 15,5 s = ganze Erde mit „YOU“), Instagram technik96 (Reel, Media-ID 18134780974761993, Cover 15,5 s; Erstkommentar wurde vom Berechtigungssystem blockiert, nicht gesetzt).

## 2026-12-02 – Autos: How Cars Work Teil 5 (Bremsen, 65,0 s, -14 LUFS, 1.041 Credits)
- Verbesserung ggü. Teil 4: durchgehende „Kraft-Kette“ als Fortschrittszeile über 4 Szenen (YOUR FOOT 50 LB → PEDAL ×4 200 LB → BOOSTER 800 LB → CALIPER 4,000 LB, jede Box poppt auf dem gesprochenen Wort, Aha „50 LB → 2 TONS“, Hinweis „typical car“); Hydraulik als Draufsicht mit Druckpulsen zu allen 4 Rädern + 2 getrennte Kreise mit Leck (rote X / grüne Haken); Bremsen mit Bremslicht, Funken, glühender Scheibe und MPH-Zähler 60 → 0; Schuh-Grafik statt Ellipse; Loop-Ende (letzte 0,6 s blenden in Bild 0); Cover 13,3 s (beleuchtetes Hochhaus + brennende Bremsscheibe) auf TikTok und Instagram.
- Erkenntnis aus Zahlen (Buffer TikTok, Stand 02.12. 05:10 UTC): Teil 4 Differential 1.659 Aufrufe, 49 Likes, 4 Shares, Ø 21,6 s > Teil 3 1.278 / Ø 18,2 s > Teil 2 581 / Ø 12,7 s > Teil 1 487 / Ø 10,1 s → jede Folge wächst, Ø-Wiedergabe steigt mit stärkerem Frame-0-Hook + Zählern. Kommentare weiterhin überall 0 → Erlebnisfrage in der Caption beibehalten; nächster Test: Kommentar-Frage als Karte im Video (wie Story_03).
- Lernpunkt Länge: Todd sprach diesmal 1.041 Zeichen in 61,5 s (≈ 16,9 Zeichen/s, Teil 4: 16,0) → mit 2,5 s Bild-Outro auf 65,0 s verlängert. Für ~64 s Stimme ~1.060 Zeichen schreiben.
- Credits: vor der Generierung 21.264 übrig, danach 20.223; bis zum Reset 25.12. noch 19 Voice-Videos → max. ~1.060 Zeichen pro Skript.
- Gepostet 02.12.2026 ~19:03 Berlin: TikTok factpulse084 (Buffer-Post 6b105d5f9413c837ecff8af0), YouTube FactPulse90 (Make 8829633, Execution 65c621e5a58c477198f179ab2b8a0c08, Status 1 = success), Instagram fact.pulse90 (Reel, Media-ID 18035318318680932). Kein IG-Erstkommentar (war zuletzt vom Berechtigungssystem blockiert).
