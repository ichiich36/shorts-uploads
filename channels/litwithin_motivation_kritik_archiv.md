# Lit From Within – Animations-Standard und Alis Kritik

Gilt für alle Videos von **Lit From Within** (litwithin.daily). Vor jedem Video komplett lesen und jeden Punkt an den
Standbildern prüfen. Neue Kritik von Ali sofort hier ergänzen.

Referenz (von Ali am 10.12.2026 als neuer Standard abgenommen): `tools/litwithin/` (`lib.py`, `szene09.py`, `szene13.py`),
Test-Renderings im Projektordner `motivation-kanal/animation-feedback/test-v2/`.

## Grundlook – bleibt
- Leuchtende Figuren und Objekte im Dunkeln, Untertitel weiß (Inter Display Black) mit **roten Schlüsselwörtern**, Wort-für-Wort-Pop.
- **Nicht** den Stil der Bau-Videos (How It Was Built) übernehmen.

## Regeln
1. **Figur groß, Bild voll.** Figur oder Hauptobjekt füllt einen großen Teil des Bildes. Keine fast schwarzen Bilder mit winziger Figur
   (alte Szenen 3, 7, 10, 16 sind Negativbeispiele). Muss auf dem Handy beim Scrollen sofort lesbar sein.
2. **Wechselnde Kameraeinstellungen.** Nicht jede Szene als Totale. Nahaufnahmen (Hand am Wecker, Füße auf der Treppe, Hände beim
   Schuhebinden, Gesicht im Profil), Halbtotalen, Untersicht, Aufsicht. Pro Satz gern 2–3 Schnitte. Leichte Kamerafahrt (Push-in) statt Stillstand.
3. **Figur mit Volumen und Emotion.** Keine Strichmännchen aus dünnen Linien. Gefüllte Silhouette mit Rundung, Randlicht von der Lichtseite
   und Glow (`solid()` in `lib.py`). Haltung erzählt: müde und hängend am Anfang, angespannt beim Kämpfen, aufrecht und stark am Ende.
4. **Bild zeigt genau den Text.** „Laces your shoes“ → Schuhe und Schnürsenkel. „No alarm needed“ → Wecker. Wer schläft, liegt in einem Bett.
5. **Abwechslung bei Orten.** Nicht immer Fenster + Couch + Gitterboden. Verschiedene Orte im selben Leucht-Stil: Schlafzimmer mit Bett,
   Straße beim Joggen, Gym, Regen, Treppe, Berg, Flur/Haustür. **Kein Gitterboden.**
6. **„Lit From Within“ als Entwicklung.** Figur am Anfang dunkel/grau (lit ≈ 0.15–0.3), mit jeder Entscheidung für Disziplin heller,
   am Ende voll strahlend. Farben: Anfang kaltes Blau (`COLD`), Ende warmes Gold wie Sonnenaufgang (`GOLD`), Mitte gemischt.
7. **Starker Einstieg.** In der ersten Sekunde passiert etwas: z. B. bildfüllender Wecker springt auf 5:00 und klingelt, oder Figur
   leuchtet plötzlich aus dem Dunkeln auf. Kein ruhiges erstes Bild.
8. **Physik.** Figuren liegen in einem Bett, stehen wirklich auf Boden/Treppe/Gipfel (Füße berühren die Fläche), nichts schwebt.
9. **Einheitlicher Objektstil.** **Alle** Objekte (Wecker, Bett, Fenster, Möbel, Schuhe, Boden) als gefüllte, schattierte Flächen
   plus leuchtende Kanten, wie der Schuh. Keine reinen Drahtgitter-Linien, keine Neon-Umrisse ohne Füllung. Linien nur als Details
   auf einer Fläche (Nähte, Falten). Leuchten darf nur, was selbst leuchtet (Wecker-Display, Fensterlicht, Sonne).
10. **Objekte sind deckend.** Nichts ist durchsichtig: Was vorne ist, verdeckt was dahinter liegt (z. B. keine Bettkanten durch die
    Matratze). Von hinten nach vorne zeichnen; `solid()` deckt automatisch ab.
11. **Text nie über dem Wichtigsten.** Untertitel immer in einen freien Bereich, nie über Figuren, Gesichter oder die Hauptaktion.
    Szene so bauen bzw. Kamera so setzen, dass der Textbereich (oben, ca. y 230–600) frei bleibt, sonst Text nach unten setzen.
    An den Standbildern prüfen.
12. **Körperteile klar erkennbar.** Arme mit Ober- und Unterarm, Ellbogen, Ärmel; Beine mit Knie und Hose. Keine langen dünnen Linien,
    die wie Marionettenfäden wirken. Schnürsenkel/Seile kurz und am Objekt.
13. **Hände und Haut hell genug.** Hände nie dunkelgrau auf Schwarz: mehr Licht, warmer Ton und leuchtender Rand, deutlich heller als Kleidung.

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

## Ablauf
- Erst Standbilder (pro Szene 2–3 Frames) prüfen, dann rendern. Jede Regel oben an den Standbildern abhaken.
- Sound passend zum Bild (Weckerpiepen, Schlag, Schnürsenkel-Zug), Stimme bleibt wie gehabt.

## Ältere Kritik (gilt weiter, soweit oben nichts anderes steht)
### 08.12.2026 (zu Video 02/03)
- **Stimme ist 1a.** Gemini Aoede so beibehalten.
- **Mehr Kreativität: Metaphern und Symbole.** Jede Szene soll den Satz als Bild erzählen, nicht nur die Figur zeigen.
  Beispiele von Ali: eine Treppe, die die Figur Stufe für Stufe hochsteigt; Berge (Gipfel erklimmen); Tiefs und Hochs als
  Wellen- oder Berglinie, auf der die Figur läuft. Weitere passende Bilder: Kette, die reißt; Samen, der zum Baum wächst;
  Mauer, die die Figur Stein für Stein baut; Weg mit Abzweigung; Gewicht, das leichter wird; Licht im Dunkeln, das wächst.
- **Die Fenster-Szene wurde zu oft benutzt.** Eine Szene darf nur dann mehrmals vorkommen, wenn die Geschichte es braucht
  (z. B. Anfang und Ende als Klammer). Sonst jede Szene neu.
- Vor dem Rendern im Raster prüfen: Ist jede Szene ein anderes Bild? Trägt jede Szene eine Metapher?

### 08.12.2026 abends (gilt für alle Kanäle)
- **Echte Soundeffekte und echte Musik statt Synth-Sounds** (Sinus/Rauschen klingt künstlich). Ab Video 04 immer `tools/audio` (sfxlib) nutzen, Vorlage `tools/litwithin/ton_real.py`. 02 und 03 bleiben wie sie sind.
