"""Wortzeiten: Sprechabschnitte (aus silencedetect abgelesen) mit ihrem Text; innerhalb eines Abschnitts nach Silben verteilt."""
import json, re
SEG = [(0, .10, 2.00, "These 2 cars share the same name."), (0, 2.42, 4.61, "But they are 64 years apart."), (1, 5.39, 8.47, "This is the Toyota Land Cruiser: 1960 versus today."),
 (2, 9.33, 10.63, "The old one is the FJ40."), (2, 10.95, 14.38, "Just 3.84 meters long, flat steel, and round headlights."), (3, 14.90, 19.01, "Under the hood sits a 3.9 liter straight six with 125 horsepower,"), (3, 19.34, 20.24, "and only 3 gears."),
 (4, 21.29, 25.63, "It was so tough that it became the best-selling Toyota in America, until 1965."), (5, 26.90, 27.92, "Now park the new one next to it."), (5, 28.46, 29.80, "It is over a meter longer,"), (5, 30.19, 33.20, "30 centimeters wider, and about 800 kilos heavier."),
 (6, 33.87, 35.08, "But its engine is smaller."), (6, 35.79, 38.86, "Only 2.4 liters, and 4 cylinders instead of 6."), (7, 39.69, 40.10, "The trick:"), (7, 40.43, 41.00, "a turbo,"), (7, 41.34, 42.37, "plus an electric motor."), (7, 42.95, 45.18, "Together they make 326 horsepower."), (7, 45.60, 47.44, "That is 2.6 times the power."),
 (8, 48.36, 51.01, "Zero to 60 miles per hour takes 7.7 seconds."), (9, 51.80, 53.55, "The old one rides on simple leaf springs."), (9, 54.04, 55.43, "The new one uses coil springs,"), (9, 55.90, 58.90, "and at the push of a button, it can disconnect its front stabilizer bar,"), (9, 59.23, 60.48, "so the wheels move more freely."),
 (10, 61.32, 62.04, "And look at the face:"), (10, 62.40, 64.58, "round headlights, with the word Toyota in between."), (10, 65.16, 66.23, "They brought it back on purpose."), (11, 66.83, 68.95, "Same idea, 64 years later."), (11, 69.68, 70.85, "Which one would you take off-road?")]
SAY = {'1960': 5, '1965': 6, '64': 3, '3.84': 5, '3.9': 3, '125': 6, 'fj40': 4, '30': 2, '800': 3, '2.4': 4, '326': 6, '2.6': 4, '60': 2, '7.7': 4}
def syl(w):
    k = re.sub(r'[^a-z0-9.]', '', w.lower()).strip('.')
    if k in SAY: return SAY[k]
    if k.isdigit(): return 1
    n = len(re.findall(r'[aeiouy]+', k)); return max(1, n-(k.endswith('e') and n > 1))
W = []; 
for s, a, b, t in SEG:
    ws = t.split(); L = [syl(w)+.35 for w in ws]; x = a
    for w, l in zip(ws, L): d = (b-a)*l/sum(L); W.append(dict(s=s, w=w, a=round(x, 3), b=round(x+d, 3))); x += d
    W[-1]['end'] = 1
S = [min(q[1] for q in SEG if q[0] == i) for i in range(12)]
json.dump(dict(words=W, starts=S, dur=72.3), open('timing.json', 'w')); print(S)
