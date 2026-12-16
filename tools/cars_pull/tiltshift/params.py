"""Writes params.json (word times the 3D pages key on) from ../timeline.json.  python3 params.py
Part 20 (pull to one side): hook = hands-off drift, D/E = highway drift + counter-steer, F/G = cel cutaway sticking caliper."""
import json
import os

D = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(os.path.join(D, '..', 'timeline.json')))


def w(seg, key, n=1):
    hits = [x['start'] for x in d['words'] if x['seg'] == seg and x['key'] == key]
    return hits[n - 1]


def seg0(s):
    return [x['start'] for x in d['words'] if x['seg'] == s][0]


P = dict(let=w('A', 'let'), drifts=w('A', 'drifts'), itself=w('A', 'itself'), partA=w('A', 'part'),
         now=seg0('D'), hands=w('D', 'hands'), four=w('D', '4'), lane=w('D', 'lane'),
         hold=w('E', 'hold'), degrees=w('E', 'degrees'), wear=w('E', 'wear'), edges=w('E', 'edges'),
         why=seg0('F'), braking=w('F', 'piston'), twists=w('G', 'twists'), center=w('G', 'center'),
         paddle=w('G', 'paddle'), canoe=w('G', 'canoe'), H=seg0('H'))
json.dump(P, open(os.path.join(D, 'params.json'), 'w'), indent=1)
print(P)
