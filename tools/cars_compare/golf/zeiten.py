"""Wortzeiten: Sprechabschnitte aus silencedetect, innerhalb nach Silben verteilt. s = Satz/Szene."""
import json, re
SEG = [(0, .02, 3.15, "This engine can turn off half of its cylinders while you drive."), (0, 3.94, 4.63, "This one can't."), (0, 5.15, 7.02, "And both of them are from a VW Golf."),
 (1, 7.75, 9.41, "On the left, 1974."), (1, 9.93, 10.84, "On the right, today."),
 (2, 12.06, 16.39, "The old one is only 3.72 meters long, and weighs about 800 kilos."), (2, 17.36, 19.66, "The new one is 56 centimeters longer,"), (2, 19.86, 21.98, "and more than 450 kilos heavier."),
 (3, 23.09, 24.90, "Let's open the hood of the 1974."), (3, 26.00, 27.35, "A 1.5 liter engine,"), (3, 27.56, 28.63, "with 70 horsepower."),
 (4, 29.63, 32.22, "A toothed belt drives one single camshaft on top."), (4, 33.10, 34.50, "It pushes the valves straight down."), (4, 35.11, 36.09, "Only 2 per cylinder."),
 (5, 36.92, 37.51, "And look at this:"), (5, 38.06, 39.15, "the air comes in here,"), (5, 39.46, 41.31, "and the exhaust goes out on the same side."),
 (6, 42.22, 42.86, "Now the new one."), (6, 43.73, 45.04, "Still 1.5 liters."), (6, 45.79, 47.28, "But 150 horsepower."),
 (7, 48.11, 48.58, "First trick:"), (7, 48.85, 49.34, "the turbo."), (7, 50.17, 51.85, "Small vanes around the wheel can turn."), (7, 52.66, 53.26, "When they close,"), (7, 53.63, 55.33, "the exhaust gas hits the wheel faster."),
 (8, 56.28, 56.80, "Second trick:"), (8, 57.26, 58.11, "in easy driving,"), (8, 58.37, 59.76, "the cams slide to the side."), (8, 60.66, 63.13, "Now the valves of cylinders 2 and 3 stay closed,"), (8, 63.45, 64.18, "and they get no fuel."), (8, 65.08, 66.78, "Press the gas, and all 4 are back."),
 (9, 67.70, 68.11, "The result:"), (9, 68.57, 69.30, "the same size,"), (9, 69.60, 70.81, "but more than twice the power."), (10, 71.83, 73.85, "But one thing still looks like 1974:"), (10, 74.63, 75.85, "this wide pillar at the back."),
 (11, 76.61, 77.18, "Same idea,"), (11, 77.51, 78.22, "50 years later."), (11, 79.18, 80.02, "Which one would you drive?")]
SAY = {'vw': 3, '1974': 5, '3.72': 5, '800': 3, '56': 3, '450': 5, '1.5': 3, '70': 3, '150': 5, '50': 2, 'exhaust': 2, 'horsepower': 3}
def syl(w):
    k = re.sub(r'[^a-z0-9.]', '', w.lower()).strip('.')
    if k in SAY: return SAY[k]
    n = len(re.findall('[aeiouy]+', k)); return max(1, n-(k.endswith('e') and n > 1))
W = []
for s, a, b, t in SEG:
    ws = t.split(); L = [syl(w)+.35 for w in ws]; x = a
    for w, l in zip(ws, L): d = (b-a)*l/sum(L); W.append(dict(s=s, w=w, a=round(x, 3), b=round(x+d, 3))); x += d
    W[-1]['end'] = 1
json.dump(dict(words=W, starts=[min(q[1] for q in SEG if q[0] == i) for i in range(12)], dur=81.3), open('zeiten.json', 'w'))
