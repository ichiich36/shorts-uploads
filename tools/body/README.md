# How Your Body Works (Body-Serie, ab 01.12.2026)

Kanal: früherer Story-Kanal (ichiichii631@gmail.com) – YouTube „Tiny Tales“ (Make 8829688, channel "story"),
TikTok tinytales.584 (Buffer 6b0866ce8541f09ecbb2852a), Instagram tinytales.584 (Windsor 17841445178149404).
Englisch, Stimme Jessica `cgSgspJ2msm6clMCkdW9`, `eleven_v4`, 1 Take. Nur erklären, wie der Körper funktioniert –
keine medizinischen Ratschläge, keine Gesundheitstipps.

## Serienplan
1 Heart (gepostet 01.12.2026) · 2 Lungs · 3 Brain · 4 Muscles · 5 Bones · 6 Stomach · 7 Eyes · 8 Sleep · 9 Blood ·
10 Immune System · 11 Skin · 12 Kidneys · 13 Ears · 14 Liver · 15 Nerves & Reflexes

## Design (= Auto-Serie tools/cars/, nur Akzentfarbe Rosa/Rot ROSE (251,113,133))
Header „HOW YOUR BODY WORKS“ (rosa) + „PART N: THE …“ (gelb), Fortschrittsbalken rosa, Badges y 395,
Captions y 1460 (4 Wörter, aktives Wort gelb), Follow-Button gelb y 1300, Teaser „PART N+1: …“ y 1180.
Organe als flache Diagramme in `organs.py` (Herz geschlossen/aufgeschnitten mit Gefäßen, Klappen, Blutteilchen,
Lungen + Luftröhre, Körper-Silhouette mit Gefäßen, Faust, Messbecher, Stoppuhr, EKG). Farben: sauerstoffarm blau,
sauerstoffreich rot; Seitenhinweis „YOUR RIGHT / YOUR LEFT“, weil Diagramme gespiegelt sind.

## Ablauf pro Teil (Muster: Teil 1)
1. `script.py`: SEGMENTS (A Hook-Frage + „Part N of How Your Body Works“ … K Teaser + „Follow for part N+1!“),
   ~190 Wörter, ≤ ~1.060 Zeichen (Credits!). `python3 script.py x` zeigt Zeichen/Wörter + Text für ElevenLabs.
2. ElevenLabs: creative_create_flow → creative_generate_speech (Jessica, eleven_v4, generations_count 1) → curl → voice.mp3.
   Teil 1: 1.061 Zeichen = 1.061 Credits → 66,6 s Audio (Jessica ≈ 16 Zeichen/s) → 67,5 s Video.
3. `python3 align.py voice.mp3` → timeline.json. Szenen in `render.py` (Wort-Zeiten via ws(seg, key)), sfx.py anpassen.
4. Arbeitsordner mit timeline.json: `python3 render.py stills t1 t2 …` prüfen, dann 4× `render.py range a b partN.mp4`
   parallel, `python3 sfx.py voice.mp3` → mix.wav, concat + loudnorm (2 Durchgänge, -14 LUFS), > 62 s.

## Gepostet
- Teil 1 Heart (01.12.2026 19:54, 67,5 s): TikTok Buffer-Post 6b0f17c9357211e6081a1b12 (sent, Cover 15,8 s), YouTube k2HptfKc6Zs (Make-Exec a0a9d4fa852e4c95b5815d280c9821d9), Instagram Media 18110094860193503 (Erstkommentar 18205029979386927). ElevenLabs-Flow Qe6Cflb1M4u88A3AR5xF.
- Alte Story-Videos auf YouTube (noch öffentlich, sollen privat): f3l-KyAoiiA (Pig War), -urotO-zV-c (Eiffel Tower), v5IOrJmSbeU (Emu War). Make-Szenario 8920980 „TEMP: alte Story-Videos auf privat (einmalig)“ ist dafür fertig, aber inaktiv (Free-Plan: max. 2 aktive Szenarien).

