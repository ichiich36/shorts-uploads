# How It Was Built – Alis Kritik-Handbuch

Was Ali kritisiert oder gelobt hat, als feste Regel, zusammengefasst für den 3D-Stil. **Vor jedem Video lesen und vor dem Rendern Punkt für Punkt an den Standbildern prüfen.** Ziel: Ali muss nichts zweimal sagen. Neue Kritik sofort hier ergänzen (Datum + Video).
Regeln nur für 2D und die Figur Karim: `channels/archiv/` (nicht lesen).

## Neu, zuerst beachten
- 23.12.2026: „sehr leer und glatt … plus der Tisch fürs Erklären hat geruckelt“ → 3d/README.md, Abschnitt „Mehr Details, mehr Renderzeit“.
- 23.12.2026: Lob gilt dem Niveau, nicht der Szene. Jede Folge neu denken (QUALITAET.md Punkt 11).
- 22.12.2026: Karte so zeigen, dass das Bauwerk klar auf Land steht (Handbuch, Abschnitt Karte).

## Prüfablauf (Modus GRÜNDLICH, Ali kann auf NORMAL stellen)
- Erst Standbilder, dann Video. Jede Szene in voller Größe ansehen und jedes Bauteil fragen: Worauf steht es, wie ist es verbunden, wie kommt man hinein, hält die Hand wirklich?
- Nach dem Rendern ein Raster mit etwa 40 Bildern über das ganze Video ansehen.
- Gelöstes als wiederverwendbaren Baustein ablegen, damit die nächste Folge darauf aufbaut.
- Für Ali immer eine kleine Vorschau (etwa 12 MB), große Dateien spielt die App nicht ab.

## Logik und Physik (pro Szene)
1. **Alles steht auf etwas und ergibt Sinn.** Nichts schwebt, auch nicht ganz hinten. Ferne Mauern und Häuser stehen auf sichtbarem Gelände, Gerüste auf dem Boden, Berge sind klar Land.
2. **Figuren berühren,** worauf sie stehen, sitzen oder lehnen. Wer auf der Mauer steht, steht auf dem Wehrgang, die Zinnen hinter ihm.
3. **Vorne und hinten stimmen.** Seile laufen um Dinge herum, das Paddel steckt im Kessel und nicht daneben. Rauch nie über einem Gesicht.
4. **Größe passt zur Entfernung.** Jedes Objekt am Boden hat einen Schatten direkt darunter, alle Schatten passen zur Lichtquelle.
5. **Bauteile sind richtig verbunden.** Türme sind in die Mauer gebaut, der Wehrgang läuft durch einen Torbogen im Turm, am Hang steht der Turm auf ebenem Grund bis zur tieferen Seite.
6. **Hände halten wirklich, was sie halten,** Werkzeug bewegt sich mit der Hand und steckt dort, wo es arbeitet. Schlag: langsam hoch, kurz halten, schnell runter, Treffer am tiefsten Punkt, Ton genau darauf.

## Erzählen
- **Jede Szene zeigt genau den Satz, der gerade gesprochen wird.** Keine zusammenhanglosen Bauteile.
- Pro Bild eine Aussage, das Wichtige groß in der Mitte. Ali: „Man verliert schnell den Überblick.“
- **Details, die erklären, wie es funktioniert, fehlen nie** (der Kessel steht über einer sichtbaren Feuerstelle). Frage pro Szene: Versteht ein Zuschauer, wie es funktioniert?
- Technik, Kraft und Zahlen ein- bis dreimal pro Folge in einer eigenen Erklär-Szene (Schnitt, Pfeile, Maße), danach zurück auf die Baustelle.
- Das Bauwerk wirkt groß und beeindruckend. Arbeiter sind verschieden, tun etwas Sinnvolles und reagieren auf das Geschehen.
- Tempo moderat: etwa alle 2,5 bis 3 s ein neuer Ausschnitt, etwa 3 Wörter pro Sekunde. Zu langsam war Ali langweilig, Schnitte alle 2 s mit schneller Stimme „viel zu schnell“.

## Bild
- Keine einfarbige Fläche, nichts 1:1 kopiert: Steine, Häuser, Bäume und Wolken unterscheiden sich in Größe und Form, Büsche wachsen zu Gruppen zusammen, Kanten sind abgenutzt.
- Weit entfernt = heller, blasser, leicht bläulich.
- Nichts am Bildrand abschneiden: Figuren sind ganz drin oder ganz draußen, auch in Nahaufnahmen. Schilder nie auf Köpfen, Untertiteln oder übereinander.
- Nichts Wichtiges im unteren Fünftel.

## Ton
- 10.12.2026: lautes Rauschen am Ende der Gemini-Stimme stört sehr. Immer abschneiden, letzte 0,5 s messen.
- 10.12.2026: Geräusche deutlich leiser, Stimme passt. Effekte mindestens 13 dB unter der Stimme.
- Stimme nicht monoton, sauber und ohne Rauschen.

## Größen und Proportionen – gilt für ALLE Kanäle (Ali, 10.12.2026)
Alles muss physikalisch und realistisch bleiben, auch bei den Größen.
1. **Echte Proportionen als Maßstab.** Eine Hand ist etwa 2/3 so lang wie ein Schuh. Der Schuhschaft ist nur so weit wie das
   Fußgelenk. Ein Wecker passt in eine Hand. Ein Bett ist etwas länger als die Figur. Ein Fenster ist ungefähr so hoch wie die
   Figur im Sitzen. Tür ≈ 1,1 × Körpergröße, Tisch ≈ Hüfthöhe, Stuhlsitz ≈ Kniehöhe, Kopf ≈ 1/7 bis 1/8 der Körpergröße.
2. **Nahaufnahme heißt nicht, dass ein Objekt größer wird.** Bei einer Nahaufnahme wird alles im Bild gleich stark vergrößert
   (Kamera-Zoom, nicht ein einzelnes Objekt hochskalieren). Sind Hand und Schuh im selben Bild, passen sie zueinander wie in echt.
3. **Prüfschritt vor dem Rendern.** Pro Szene einen Maßstab festlegen (z. B. `PX = Pixel pro cm`) und alle Maße daraus ableiten.
   An den Standbildern jedes Objekt mit dem Körper der Figur vergleichen (Hand, Kopf, Körpergröße): Wäre das in echt so groß?
   Wenn nicht, anpassen, bevor gerendert wird.
