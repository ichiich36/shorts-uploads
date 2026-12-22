"""Wortzeiten der Zusatzszenen (Abschnitte aus silencedetect). a/b in Sekunden der voice_raw.wav; Szene = Block A (0) oder B (1)."""
import json, re
SEG = [(0, .05, .69, "Look inside."), (0, 1.25, 4.08, "One single camshaft sits low in the block."), (0, 4.58, 6.46, "It pushes long metal rods up,"), (0, 7.00, 8.37, "and the rods open the valves."), (0, 8.70, 9.69, "Only 2 per cylinder."),
 (0, 10.61, 12.19, "The fuel comes from a carburetor."), (0, 12.73, 15.71, "The air rushes through, and pulls the fuel in with it."),
 (1, 16.88, 17.74, "Now look inside this one."), (1, 18.48, 19.51, "The long rods are gone."), (1, 20.13, 22.07, "2 camshafts sit right on top,"), (1, 22.40, 24.24, "and every cylinder gets 4 valves."),
 (1, 25.15, 26.77, "The exhaust gas spins the turbo,"), (1, 27.14, 29.53, "and the turbo presses extra air into the engine."), (1, 30.37, 32.50, "The fuel is sprayed straight into the cylinder."),
 (1, 33.57, 34.16, "Side by side:"), (1, 34.86, 35.79, "6 big cylinders"), (1, 36.15, 37.27, "against 4 small ones."), (1, 38.12, 39.02, "And the small one wins.")]
def syl(w): k = re.sub('[^a-z]', '', w.lower()); return max(1, len(re.findall('[aeiouy]+', k))-(k.endswith('e') and len(re.findall('[aeiouy]+', k)) > 1))
W = []
for s, a, b, t in SEG:
    ws = t.split(); L = [syl(w)+.35 for w in ws]; x = a
    for w, l in zip(ws, L): d = (b-a)*l/sum(L); W.append(dict(s=s, w=w, a=round(x, 3), b=round(x+d, 3))); x += d
    W[-1]['end'] = 1
json.dump(dict(words=W, A=[0, 16.2], B=[16.6, 39.7]), open('zeiten.json', 'w'))
