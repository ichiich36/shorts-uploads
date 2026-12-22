"""Wortzeiten: Sprechabschnitte aus silencedetect, innerhalb nach Silben verteilt. s = Satz/Szene."""
import json, re
SEG = [(0, .02, 3.05, "This engine decides how far its own valves open."), (0, 3.46, 4.24, "This one can't."), (0, 4.85, 7.32, "And both of them are from a BMW 3 Series."),
 (1, 7.81, 9.55, "On the left, 1975."), (1, 10.04, 11.16, "On the right, today."),
 (2, 12.13, 16.73, "The old one is only 4.35 meters long, and weighs a bit over 1,000 kilos."), (2, 17.25, 19.58, "The new one is 36 centimeters longer,"), (2, 19.74, 21.56, "and more than 400 kilos heavier."),
 (3, 22.32, 23.98, "Let's open the hood of the 1975."), (3, 24.54, 25.31, "It opens to the front."), (3, 26.07, 26.92, "A 2 liter engine,"), (3, 27.15, 28.80, "with 125 horsepower."),
 (4, 29.36, 31.68, "A chain drives one single camshaft on top."), (4, 32.40, 34.24, "Small rocker arms push the valves open."), (4, 34.69, 35.77, "Only 2 per cylinder."),
 (5, 36.43, 37.83, "And no computer controls the fuel."), (5, 38.49, 39.51, "The air lifts this plate."), (5, 40.25, 43.85, "The plate pushes up a small piston, and more fuel flows to the cylinders."),
 (6, 44.62, 45.32, "Now the new one."), (6, 45.88, 46.79, "Still 2 liters."), (6, 47.34, 48.80, "But 184 horsepower."),
 (7, 49.46, 49.91, "First trick:"), (7, 50.33, 50.74, "the turbo."), (7, 51.48, 54.02, "The exhaust from cylinders 1 and 4 goes one way."), (7, 54.56, 55.77, "2 and 3 go another way."), (7, 56.09, 58.77, "So they don't disturb each other, and the turbo reacts faster."),
 (8, 59.47, 60.02, "Second trick:"), (8, 60.48, 62.78, "a small electric motor turns this shaft."), (8, 63.33, 66.14, "That moves the blue levers, and now the valves open wider."), (8, 66.81, 68.12, "From 0.2 millimeters,"), (8, 68.41, 69.26, "to almost 10."),
 (9, 70.02, 70.46, "The result:"), (9, 70.91, 73.45, "the same size, but almost 50 percent more power."), (10, 74.12, 76.02, "But one thing still looks like 1975:"), (10, 76.61, 78.13, "this small kink in the rear window."),
 (11, 78.76, 80.37, "Same idea, 50 years later."), (11, 81.18, 81.93, "Which one would you drive?")]
SAY = {'bmw': 5, '1975': 5, '4.35': 5, '1000': 3, '36': 3, '400': 3, '125': 5, '184': 5, '50': 2, '0.2': 4, 'exhaust': 2, 'horsepower': 3, 'series': 2}
def syl(w):
    k = re.sub(r'[^a-z0-9.]', '', w.lower()).strip('.')
    if k in SAY: return SAY[k]
    n = len(re.findall('[aeiouy]+', k)); return max(1, n-(k.endswith('e') and n > 1))
W = []
for s, a, b, t in SEG:
    ws = t.split(); L = [syl(w)+.35 for w in ws]; x = a
    for w, l in zip(ws, L): d = (b-a)*l/sum(L); W.append(dict(s=s, w=w, a=round(x, 3), b=round(x+d, 3))); x += d
    W[-1]['end'] = 1
json.dump(dict(words=W, starts=[min(q[1] for q in SEG if q[0] == i) for i in range(12)], dur=83.2), open('bmw/zeiten.json', 'w'))
