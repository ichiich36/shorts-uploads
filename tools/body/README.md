# How Your Body Works (Body-Serie, ab 01.12.2026)

Kanal: früherer Story-Kanal (ichiichii631@gmail.com) – YouTube „Tiny Tales“ (Make 8829688, channel "story"),
TikTok tinytales.584 (Buffer 6b0866ce8541f09ecbb2852a), Instagram tinytales.584 (Windsor 17841445178149404).
Englisch, Stimme Jessica `cgSgspJ2msm6clMCkdW9`, `eleven_v4`, 1 Take. Nur erklären, wie der Körper funktioniert –
keine medizinischen Ratschläge, keine Gesundheitstipps.

## Serienplan
1 Heart (gepostet 01.12.2026) · 2 Lungs (gepostet 03.12.2026) · 3 Brain (gepostet 05.12.2026) · 4 Muscles (gepostet 08.12.2026) · 5 Bones · 6 Stomach · 7 Eyes · 8 Sleep · 9 Blood ·
10 Immune System · 11 Skin · 12 Kidneys · 13 Ears · 14 Liver · 15 Nerves & Reflexes

## Design (= Auto-Serie tools/cars/, nur Akzentfarbe Rosa/Rot ROSE (251,113,133))
Header „HOW YOUR BODY WORKS“ (rosa) + „PART N: THE …“ (gelb), Fortschrittsbalken rosa, Badges y 395,
Captions y 1460 (4 Wörter, aktives Wort gelb), Follow-Button gelb y 1300, Teaser „PART N+1: …“ y 1180.
Organe als flache Diagramme in `organs.py` (Herz geschlossen/aufgeschnitten mit Gefäßen, Klappen, Blutteilchen,
Lungen + Luftröhre, Körper-Silhouette mit Gefäßen, Faust, Messbecher, Stoppuhr, EKG). Farben: sauerstoffarm blau,
sauerstoffreich rot; Seitenhinweis „YOUR RIGHT / YOUR LEFT“, weil Diagramme gespiegelt sind.

Neu in `organs.py` (Teil 2): `draw_chest` (Lungen + Luftröhre, Zwerchfell-Kuppel `flat` 0..1, Rippen `lift` 0..1 als
halbtransparente Ebene), `AIRTREE`/`draw_airtree` (Bronchialbaum, Generation für Generation), `SACS`/`draw_sacs` (Alveolen +
Kapillaren blau→rot), `draw_brain` (Gehirn seitlich mit Hirnstamm, `NEURONS`/`SYN` für Funken) → für Teil 3 wiederverwenden;
außerdem Manometer `draw_gauge`, Balken `draw_meter`, Mond, Baum-Symbol.

Neu in `render.py` (Teil 3, bei Bedarf übernehmen): `pie()` (Kreisdiagramm), Nervenzelle (`DEND`, `AXON_P`, `MYELIN`, `TERM_BR`,
`draw_cell`, Pulse entlang `P_AXON`), Synapse (`PRE`/`POST`, Vesikel, Rezeptoren, Botenstoffe), Netzwerk (`build_net`, periodisch
gekachelt → nahtloses Herauszoomen), `draw_brain_regions` (Lappen per Maske: Frontal/Parietal/Temporal/Okzipital + Kleinhirn/Hirnstamm),
Icons (Checkliste, Auge, Waage), Rückansicht-Figur mit winkendem Arm, Arm mit Bizeps (Teaser Muskeln), Signalweg-Kette (`draw_chain`
wie Auto-Serie), Kommentar-Karten + `OUTRO` (1,4 s nach der Stimme).

Neu in `render.py` (Teil 4): Röntgen-Arm `arm()`/`draw_arm` (Knochen, Bizeps/Trizeps mit Querstreifen, werden beim Verkürzen dicker),
`muscle_arrows` (Zug/Druck), Person seitlich + Tür `draw_person`/`draw_door`, Sarkomer mit Köpfchen-Ruderschlag (`head_state`, `STROKES`),
Muskelquerschnitt mit Fasern (`FIB_P`), Körper mit Wärme/Thermometer/Schnee, Darm mit Peristaltik `draw_gut`, Knochen `draw_bone` (für Teil 5).

## Ablauf pro Teil (Muster: Teil 3; Teil 1 in `part1/`, Teil 2 in `part2/`)
1. `script.py`: SEGMENTS (A Hook-Frage + „Part N of How Your Body Works“ … K Teaser + „Follow for part N+1!“),
   ~190 Wörter, ≤ ~1.060 Zeichen (Credits!). `python3 script.py x` zeigt Zeichen/Wörter + Text für ElevenLabs.
2. ElevenLabs: creative_create_flow → creative_generate_speech (Jessica, eleven_v4, generations_count 1) → curl → voice.mp3.
   Teil 1: 1.061 Zeichen = 1.061 Credits → 66,6 s Audio (Jessica ≈ 16 Zeichen/s) → 67,5 s Video.
   Teil 2: 995 Zeichen = 995 Credits → 66,1 s Audio (≈ 15,1 Zeichen/s) → 67,0 s Video. ~1.000 Zeichen reichen.
   Zahlen als Ziffern schreiben (spart Credits); Silben dafür in script.py NUM_SYL eintragen.
3. `python3 align.py voice.mp3` → timeline.json. Szenen in `render.py` (Wort-Zeiten via ws(seg, key)), sfx.py anpassen.
4. Arbeitsordner mit timeline.json: `python3 render.py stills t1 t2 …` prüfen, dann 4× `render.py range a b partN.mp4`
   parallel, `python3 sfx.py voice.mp3` → mix.wav, concat + loudnorm (2 Durchgänge, -14 LUFS), > 62 s.

## Gepostet
- Teil 1 Heart (01.12.2026 19:54, 67,5 s): TikTok Buffer-Post 6b0f17c9357211e6081a1b12 (sent, Cover 15,8 s), YouTube k2HptfKc6Zs (Make-Exec a0a9d4fa852e4c95b5815d280c9821d9), Instagram Media 18110094860193503 (Erstkommentar 18205029979386927). ElevenLabs-Flow Qe6Cflb1M4u88A3AR5xF.
- Teil 2 Lungs (03.12.2026 19:58, 67,0 s): TikTok Buffer-Post 6b11bbbb146db81b641e39af (sent, Video 7715154001083337997, Cover 14,0 s), YouTube Make-Exec 61ef6bdcd56a48978ce232d0bef53260 (SUCCESS), Instagram Media 17961092376258086 (Cover 14,0 s). ElevenLabs-Flow 6V6Dynfxh6q7S08dERtZ.
- Teil 3 Brain (05.12.2026 19:54, 67,7 s): TikTok Buffer-Post 6b145db01c202fc1dc135b94 (sent, Video 7715895000365665549, Cover 14,0 s), YouTube Make-Exec ee54d5e13ae84278b340b379b29f10dc (Status 1 = success), Instagram Media 17924665284241146 (Cover 14,0 s, AI-Label). ElevenLabs-Flow Awo9Z2Fr9mwayusREUtL.
- Teil 4 Muscles (08.12.2026 20:00, 70,1 s): TikTok Buffer-Post 6b1853cf7c0d254cb124b78a (Cover 10,6 s), YouTube K156MP1xa1w (Make-Exec ce3d41fa21814fee8aa6159a268dfbf0), Instagram Media 18168678814540800 (Cover 10,6 s). ElevenLabs-Flow uUN7MBd4TxxWVSKQ7oKs (Stimme vom Vormittag wiederverwendet, 0 neue Credits).
- Alte Story-Videos auf YouTube (Stand 05.12. weiterhin öffentlich, sollen privat): f3l-KyAoiiA (Pig War), -urotO-zV-c (Eiffel Tower), v5IOrJmSbeU (Emu War). Make-Szenario 8920980 „TEMP: alte Story-Videos auf privat (einmalig)“ ist dafür fertig, aber inaktiv (Free-Plan: max. 2 aktive Szenarien).

