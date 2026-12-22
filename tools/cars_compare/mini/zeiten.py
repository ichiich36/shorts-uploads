"""Wortzeiten: Sprechabschnitte aus silencedetect, innerhalb nach Silben verteilt. s = Satz/Szene."""
import json, re
SEG = [(0, .02, 2.20, "This engine has one cylinder less than this one."), (0, 2.49, 4.35, "But it makes more than 4 times the power."), (0, 4.88, 6.10, "And both of them are from a Mini."),
 (1, 6.65, 7.97, "On the left, 1959."), (1, 8.05, 8.94, "On the right, today."),
 (2, 9.85, 11.98, "The old one is only 3.05 meters long,"), (2, 11.98, 13.53, "and weighs about 600 kilos."), (2, 13.90, 15.78, "The new one is 82 centimeters longer,"), (2, 15.99, 17.28, "and weighs more than twice as much."),
 (3, 18.33, 19.88, "Let's open the hood of the 1959."), (3, 20.82, 22.74, "A tiny 0.85 liter engine,"), (3, 22.87, 23.70, "turned sideways,"), (3, 23.80, 25.07, "with 34 horsepower."),
 (4, 25.54, 27.05, "The camshaft sits low in the block."), (4, 27.32, 28.41, "So long rods push up,"), (4, 28.49, 30.27, "and small rocker arms open the valves."),
 (5, 30.96, 32.11, "But the real trick is down here:"), (5, 32.45, 34.40, "the gearbox sits inside the oil pan."), (5, 34.73, 36.69, "So the engine and the gears share the same oil,"), (5, 36.80, 37.94, "and that saves a lot of space."),
 (6, 38.84, 39.38, "Now the new one."), (6, 39.75, 41.66, "Only 3 cylinders, and 1.5 liters."), (6, 41.81, 43.27, "But 156 horsepower."),
 (7, 44.01, 44.45, "First trick:"), (7, 44.55, 45.94, "the turbo sits right at the engine."), (7, 46.19, 49.29, "The exhaust hits the wheel after just a few centimeters, so it reacts faster."),
 (8, 50.10, 50.53, "Second trick:"), (8, 50.86, 52.80, "3 cylinders make the engine rock back and forth."), (8, 53.04, 56.11, "So this green shaft spins the other way, and its weights cancel the shaking."),
 (9, 56.71, 57.14, "The result:"), (9, 57.33, 58.17, "one cylinder less,"), (9, 58.25, 59.58, "but more than 4 times the power."),
 (10, 60.25, 62.24, "But one thing still looks like 1959:"), (10, 62.64, 63.80, "these big round headlights."),
 (11, 64.14, 66.05, "Same idea, more than 60 years later."), (11, 66.66, 67.45, "Which one would you drive?")]
SAY = {'1959': 4, '3.05': 4, '0.85': 5, '600': 3, '82': 3, '34': 3, '156': 5, '1.5': 3, '60': 2, 'exhaust': 2, 'horsepower': 3, 'mini': 2, 'sideways': 2, 'camshaft': 2, 'centimeters': 4}
def syl(w):
    k = re.sub(r'[^a-z0-9.]', '', w.lower()).strip('.')
    if k in SAY: return SAY[k]
    n = len(re.findall('[aeiouy]+', k)); return max(1, n-(k.endswith('e') and n > 1))
W = []
for s, a, b, t in SEG:
    ws = t.split(); L = [syl(w)+.35 for w in ws]; x = a
    for w, l in zip(ws, L): d = (b-a)*l/sum(L); W.append(dict(s=s, w=w, a=round(x, 3), b=round(x+d, 3))); x += d
    W[-1]['end'] = 1
json.dump(dict(words=W, starts=[min(q[1] for q in SEG if q[0] == i) for i in range(12)], dur=68.6), open('mini/zeiten.json', 'w'))
