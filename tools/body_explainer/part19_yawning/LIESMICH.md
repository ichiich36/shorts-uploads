# Teil 19 Yawning (fertig 24.12.)

film.js = head.js + detail.js + scenes.js + tail.js (zusammenkopieren: `cat head.js detail.js scenes.js tail.js > film.js`).
detail.js ist der neue Detail-Baukasten (person2 mit Strähnen-Haaren, Poren, Iris, Wimpern, Strickpullover; bedroom, livingRoom, cutHead, dog, Tiere).
Stimme fehlt noch (Gemini-Kontingent am 23.12. leer): vo/l1..l10.wav, dann caps.js, Ereigniszeiten in score.js auf Wortzeiten, song.js Szenen-Sounds.

Stimme 24.12.: Zephyr in 2 Aufrufen (Sätze 1–5, 6–10; vo_tts.py), strip_tail, an den längsten Pausen geteilt (vo_split.py), Pausen auf 0,25 s gekürzt, Pegel angeglichen, Sätze 6–8 mit atempo ≤1,1 auf ≤6 s (vo_fin.py). Pegel je 5 s gleichmäßig (-20…-24 dB). Ereigniszeiten in score.js stehen auf Wortzeiten aus caps.js.
