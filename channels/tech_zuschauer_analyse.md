# Tech-Kanal aus Zuschauersicht (14.12.)

Blickwinkel: jemand, der gespannt zusehen will, wie Bälle Melodien erzeugen, und bei dem die Physik Sinn ergeben muss.
Angesehen: COLOR BATTLE #15 (Short_24) und #16 (Short_25), Zen_10 (Kegel-Spirale), dazu die Buffer-Zahlen aller Tech-Posts.

## Was die Zahlen sagen
- TikTok: die zwei Hits waren „10 spinning rings, one tiny ball“ (3.807) und „Fall through the Earth“ (3.779). Ein Ball, ein klares Ziel.
- Seit COLOR BATTLE liegen TikTok-Posts bei 54–94 Aufrufen, also nur der Startschub. YouTube fällt leicht: #13 1.129, #14 985, #15 843.
- Zen_01 hatte 997 auf YouTube, aber nur 94 auf TikTok. Die Zen-Posts vom 13./14. liegen auf TikTok bei 0–54.

## COLOR BATTLE (#16 King of the Zone)
**Warum ich schauen würde:** knallige Farben, Gesichter, „Pick your color“ gibt mir eine Rolle.
**Warum ich wegwische:**
1. Die Bälle sind winzig (etwa 4 % der Bildbreite). Gesichter und Reaktionen sieht man auf dem Handy nicht. Der Ring ist fast leer.
2. Es gibt keine Melodie. Jeder Ball hat einen festen Ton (`NOTES[k]`), also klingt es wie zufälliges Klimpern statt nach Musik.
3. Die Physik hat keinen Grund. Ohne Schwerkraft treiben die Bälle wie ein Bildschirmschoner. Es gibt kein Gewicht, keinen Aufprall und keine Spannung.
4. Der Sieg kommt aus Prozentzahlen in der Leiste (11 %, 27 % …). Das ist eine Tabelle und kein Moment. In #16 sieht man nicht, warum Pinky gewinnt.
5. „PICK YOUR COLOR“ ist eine Anweisung, keine Frage, die mich neugierig macht.

## Zen (Zen_10 Kegel-Spirale)
**Warum ich schauen würde:** ruhig, schöne Farben, weiche Glocken.
**Warum ich wegwische:**
1. In den ersten 2 s ist fast nichts los: ein einzelner kleiner Ball auf einer kleinen Treppe. Das untere Drittel ist nur dunkle Spiegelung.
2. Die Bälle sind etwa 1 % der Bildbreite groß, also Punkte.
3. Es gibt keine Melodie, die man erkennt. Jeder Ball spielt dieselbe absteigende Tonleiter, und weil sie sich überlagern, verschwimmt alles zu einem Klangteppich.
4. Mit 39,6 s ist das Video zu lang, und es gibt keinen Grund, bis zum Ende zu bleiben.
5. Die Physik wirkt gestellt: Jeder Hüpfer dauert gleich lang, egal wie weit die Plättchen auseinander liegen.

## Was ich besser mache (Regeln für beide Formate)
1. **Ein echtes, bekanntes Lied statt Zufallstönen.** Gemeinfreie Stücke wie Für Elise, Ode an die Freude, In der Halle des Bergkönigs, Canon in D, Türkischer Marsch. Jede Landung ist die nächste Note im echten Rhythmus.
2. **Die Physik muss stimmen und sichtbar sein.** Eine feste Schwerkraft, jeder Aufprall verliert etwas Energie, und jede Plattform ist so gekippt, dass Einfallswinkel gleich Ausfallswinkel ist. Eine Pause im Lied ist ein längerer Flug, also ein höherer Bogen. Ton und Aufprall kommen im selben Frame.
3. **Die Melodie sehen:** Tonhöhe ist die x-Position (links tief, rechts hoch). Man sieht den Triller zittern und den Bass nach links springen.
4. **Hook mit Frage:** „GUESS THE SONG“, und die Auflösung kommt erst am Ende. Das bringt Kommentare („Für Elise!“) und mehr Zuschauer, die bis zum Schluss bleiben.
5. **Groß:** Ball etwa 7 % der Bildbreite, die Kamera folgt dem Ball, nichts Wichtiges unten in den 18 %.
6. **Echtes Klavier statt Synth** (Alis Wunsch vom 08.12.): Salamander-Flügel-Samples, CC BY 3.0, mit Credit in der Beschreibung.
7. **Für COLOR BATTLE:** Schwerkraft einbauen und die Wandtreffer ein bekanntes Lied spielen lassen (der Ball, der trifft, spielt die nächste Note). Bälle doppelt so groß, Sieg als sichtbarer Moment statt Prozentzahl. 20 s statt 27 s.

## Beispielvideo
`Tech_Beispiel_Guess_The_Song.mp4` (23 s, 1080x1920, -14 LUFS, nicht gepostet). Ein Ball spielt die ersten 8 Takte von Für Elise zweimal, beide Hände als eine Linie. 94 Landungen, jede ist eine Note. Jede Plattform zerspringt nach ihrem Ton, und eine Leuchtspur zeichnet die Melodie nach. Am Ende kommt „FÜR ELISE · BEETHOVEN · Did you get it?“.
Physik geprüft (`python3 tools/tech/melody_drop.py info`): 0 Aufpralle mit Energiegewinn, 0 Durchflüge durch Plattformen.
Generator: `tools/tech/melody_drop.py`. Ein neues Lied heißt nur, die Noten-Zeilen zu tauschen.
Titelvorschlag: „Guess the song from the bounces 🎶 #shorts“. Beschreibung mit „Piano samples: Salamander Grand Piano (CC BY 3.0)“.
