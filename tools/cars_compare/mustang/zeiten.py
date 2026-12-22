"""Wortzeiten: Sprechabschnitte aus silencedetect, innerhalb nach Silben verteilt. s = Satz/Szene."""
import json, re
SEG = [(0, .02, 1.71, "This V8 has 1 camshaft."), (0, 2.20, 2.82, "This one"), (0, 3.38, 3.95, "has 4."), (0, 4.67, 5.35, "And both of them"), (0, 5.94, 6.83, "are Ford Mustangs."),
 (1, 7.76, 8.24, "On the left,"), (1, 8.71, 9.73, "1965."), (1, 10.32, 10.78, "On the right,"), (1, 11.35, 11.64, "today."),
 (2, 12.52, 17.32, "The old one is only 4.61 meters long, and weighs about 1,250 kilos."), (2, 18.26, 18.75, "The new one"), (2, 19.16, 20.66, "is just 20 centimeters longer,"), (2, 21.20, 23.03, "but more than 400 kilos heavier."),
 (3, 24.10, 25.81, "Let's open the hood of the 1965."), (3, 26.63, 28.02, "A 4.7 liter V8,"), (3, 28.38, 29.91, "with 225 horsepower."),
 (4, 30.60, 31.84, "One single camshaft"), (4, 32.10, 33.37, "sits right in the middle of the V."), (4, 34.21, 35.98, "It pushes long metal rods up,"), (4, 36.34, 37.58, "and the rods open the valves."), (4, 38.03, 39.00, "Only 2 per cylinder."),
 (5, 39.88, 41.20, "The fuel comes from a carburetor."), (5, 42.00, 42.82, "The air rushes through,"), (5, 43.13, 44.32, "and pulls the fuel in with it."),
 (6, 45.35, 45.93, "Now the new one."), (6, 46.80, 47.38, "5 liters,"), (6, 47.79, 48.71, "so almost the same size."), (6, 49.49, 51.12, "But 480 horsepower."),
 (7, 51.92, 53.18, "The long rods are gone."), (7, 53.73, 54.18, "Instead,"), (7, 54.56, 55.96, "4 camshafts sit on top,"), (7, 56.41, 57.24, "driven by chains,"), (7, 57.93, 59.64, "and every cylinder gets 4 valves."),
 (8, 60.39, 61.87, "And every cylinder has 2 injectors:"), (8, 62.50, 64.21, "one sprays the fuel into the intake port,"), (8, 64.70, 65.17, "the other one"), (8, 65.43, 66.38, "straight into the cylinder."),
 (9, 67.28, 67.69, "The result:"), (9, 68.36, 70.77, "more than twice the power, from almost the same size."), (10, 71.44, 73.72, "But one thing still looks like 1965:"), (10, 74.41, 75.83, "the 3 bars in each tail light."),
 (11, 76.43, 77.42, "Same V8 idea,"), (11, 77.79, 78.77, "59 years later."), (11, 79.55, 80.34, "Which one would you drive?")]
SAY = {'v8': 2, '1965': 5, '4.61': 5, '1250': 8, '4.7': 4, '225': 7, '20': 2, '400': 3, '480': 5, '59': 3}
def syl(w):
    k = re.sub(r'[^a-z0-9.]', '', w.lower()).strip('.')
    if k in SAY: return SAY[k]
    n = len(re.findall('[aeiouy]+', k)); return max(1, n-(k.endswith('e') and n > 1))
W = []
for s, a, b, t in SEG:
    ws = t.split(); L = [syl(w)+.35 for w in ws]; x = a
    for w, l in zip(ws, L): d = (b-a)*l/sum(L); W.append(dict(s=s, w=w, a=round(x, 3), b=round(x+d, 3))); x += d
    W[-1]['end'] = 1
json.dump(dict(words=W, starts=[min(q[1] for q in SEG if q[0] == i) for i in range(12)], dur=81.6), open('zeiten.json', 'w'))
