# IT-Kanal Format C: „Isometrischer Schnitt“ (hand-drawn editorial cutaway) – Beispiel „Under your street“

Ali, 15.12.2026 06:28: „Das ist auch gut. Vielleicht stelle ich Lit komplett hierauf um“ + Prompt (`PROMPT.md`).
Beispielvideo: `videos/IT_Beispiel_UnderYourStreet_9x16.mp4` (32 s, 9:16, Stimme Gemini Charon). Noch NICHT gepostet,
Umstellung des Kanals ist noch nicht entschieden (Ali sagt Bescheid).

Ablauf im Video: Würfel wird aus der Stadt gehoben → Schichten schweben auseinander → pro Schicht ein Sprechsatz, die Schicht
hüpft kurz, links schreibt sich eine Notiz mit gepunkteter Führungslinie → Schluss-Caption. Fester Look (film.js): Papier #f5efe1,
Ziegel #c0574a, Sand #e3cb8e, Schiefer #8d99a4, Moos #7fa08b, dünne dunkle Tuschelinien (G.shape mit leichtem Wackeln),
flache Füllungen, Aquarell-Papierkorn (G.post paper). Titel DM Serif Display (assets/), Notizen Patrick Hand, Caption Serif.

```
node song.js && node engine/render.js video 4 && node engine/render.js mux under_street   # ~2 min
```
Stimme wie in pcb_tapwater (tts.py, vo/prompt.txt, 6 Zeilen, silencedetect → vo/l1..l6.wav, Längen in score.js `VO_LEN`).
Neues Thema: Ordner kopieren, LAYERS/NOTES/CONTENT (was jede Schicht im Schnitt zeigt) und streetLife (Dinge obendrauf) anpassen,
Zeiten in score.js EV.focus an die Sprechsätze legen.
