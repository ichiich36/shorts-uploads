# Bewegung: Skelett-Rig + Testclips (Ali 10.12.2026)
Regeln: `channels/howitwasbuilt_stil.md`, Abschnitt 11 (Bewegung, Laufen, Hände).
- `rig.js` (`globalThis.RIG`): Skelett mit festen Knochenlängen (`B`), 2-Knochen-IK (`legIK`: Knie nach vorn, `armIK`: Ellbogen nach hinten,
  nie gestreckt), `walk(t)`: Laufzyklus mit 4 Posen und festen Füßen, `track(keys, t)`: Keyframes mit Easing (`E.inOut/in/out/sine/back`),
  `idle(t)`: Atmen, Blinzeln, Gewicht verlagern, `hand(...)`: die EINE Hand (3 Finger + Daumen) mit festen Posen
  `relaxed | fist | point | grip | open | wave`, gehaltene Objekte über `held` im Hand-Rahmen (Griffpunkt `GRIP`), `draw(ctx, pose)`: Figur seitlich.
- `clips.js`: Testclip A (Laufen 3 s) und B (Hammer aufheben, zweimal schlagen). Muster für Keyframes in Bögen (Polar um die Schulter),
  Ausholen, Easing in den Treffer, Rückprall, Werkzeug fest an der Hand (`handFromGrip`, `BETA`), Treffer genau auf einem Frame.
- Rendern: `node render.js A` → `frames_A/*.png` (Playwright, 30 fps), dann `ffmpeg -framerate 30 -i frames_A/%04d.png -pix_fmt yuv420p test_A.mp4`.
- Ergebnisse: Projektordner `bau-kanal/bewegung-test/` (Clips + Kontaktbögen).

## Prüfskript Fußrutschen / IK
```
node -e "globalThis.U=require('./util.js'); require('./rig.js'); const R=globalThis.RIG; let m=0,p=[0,0];
for(let i=0;i<90;i++){const w=R.walk(i/30);w.feet.forEach((f,k)=>{if(f.planted&&f.ang===0&&p[k]&&p[k].planted&&p[k].ang===0)m=Math.max(m,Math.abs(f.ankle[0]-p[k].ankle[0]));p[k]=f;});}
console.log('Fußrutschen px', m)"
```
