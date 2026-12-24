# Northbound 307 – Horror-POV-Serie (Lit Within)

Ali, 24.12.2026: IT-Kanal doch auf die Horror-Serie umstellen, auf Englisch, Look wie sein Beispielvideo
(stilisierte 3D-Figuren ohne Gesichtszüge, schwarze Umrisslinien, Ich-Perspektive, schnelle Schnitte,
Untertitel mit Sprechername und einem grünen Wort, Auswahlkarte am Ende). Geschichte und Prompts: Claude Doc „Northbound 307“.

Folge 1 (Entwurf, noch nicht freigegeben, nicht eingeplant): 64,5 s, 1080x1920, 30 fps.

| Datei | Inhalt |
|---|---|
| `lines.json` | 17 Sätze, Sprecher YOU / CONDUCTOR / GIRL / SPEAKER / NARRATOR |
| `tts2.py` | Gemini-TTS, eine Aufnahme pro Sprecher (Mehrsprecher geht bei gemini-3.8-flash-tts nicht). Gemini liest die Anweisung mit: erste ~7 s verwerfen |
| `seg.py`, `cut.py` | Pausen finden + pocketsphinx-Abschrift, Sätze schneiden, Lautsprecher-Filter, `timeline.json` |
| `ep1.js` | three.js-Szene: Wagen 3, Bahnsteig Hollow Vale, Schaffner, Mädchen, Fahrgäste, POV-Hände; Umrisse als Inverted Hull; Einstellungen in `SHOTS` an den Satzanfängen |
| `frames.js` | Bilder rendern (`node frames.js fr 0 968` und `968 1935` parallel, ~6 min) |
| `mix.py` | Stimme + synthetische Geräusche (Rattern, Bremse, Gong, Türen, Herzschlag, Drone) -> mix.wav |
| `post.py` | Overlays (PART 1, Titel, Untertitel, Auswahlkarte) + Ton -> mp4 |

    python3 -m http.server 8772 &   # in diesem Ordner, node_modules mit three@0.170.0
    NODE_PATH=$(npm root -g) node stills.js st 5 20 40 && python3 sheet.py st sheet.jpg
    python3 mix.py && python3 post.py fr out.mp4

Gelernt: Kamera nie in eine Sitzlehne stellen (Inverted Hull macht dann alles schwarz); Hochformat ist schmal, Dinge in Kameranähe höchstens ±0,1 m seitlich.

## 24.12. Ali: eigener Stil, Gesichter erkennbar, Rauschen weg
- **Rauschen:** Gemini hängt ans Ende jeder Aufnahme einen lauten Rauschstoß. Bei einer Aufnahme pro Sprecher trifft das den letzten Satz jedes Sprechers. `strip_tail()` (tools/cars_fogin/vo.py) auf jede Rohaufnahme, dann in `cut.py` Reste nach der letzten Pause nur bei den Sätzen am Aufnahmeende entfernen. Prüfen: `tools/rauschen_pruefen.py voice/v*.wav`.
- **Look 2** (`look2/`): Figuren aus „Low Poly Characters: Rigged & Animated“ von Kayque Rotondo (CC0, github.com/kayquer/low-poly-characters-rigged-animated), Gesichter mit Mimik (Morphs boca, sorriso, sobrancelha, franze) und 10 Bewegungen (andar, sentar, acenar, apontar ...). Kleidung mit `recolor.py` umgefärbt, Mütze und Laterne an Knochen Cabeca/Mao_D. Eigenes Licht: warme Lampen, kalter Mond, Schatten, Bloom, Körnung. Modelle liegen nicht im Repo: `git clone --depth 1 https://github.com/kayquer/low-poly-characters-rigged-animated` und als `models/` verlinken.
