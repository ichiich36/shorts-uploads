"""Writes params.json (word times the 3D pages key on) from ../timeline.json.  python3 params.py"""
import json
import os

D = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(os.path.join(D, '..', 'timeline.json')))


def w(seg, key, n=1):
    hits = [x['start'] for x in d['words'] if x['seg'] == seg and x['key'] == key]
    return hits[n - 1]


P = dict(now=w('D', 'now'), truck=w('D', 'truck'), drifts=w('D', 'drifts'), lane=w('D', 'lane'), left=w('D', 'left'),
         right=w('D', 'right'), steps=w('E', 'steps'), rotates=w('E', 'rotates'), steering=w('E', 'steering'),
         oversteer=w('E', 'oversteer'), brakes=w('F', 'brakes'), cuts=w('F', 'cuts'), drags=w('F', 'drags'),
         line=w('F', 'line'), why=w('G', 'why'), wheelG=w('G', 'wheel'), braking=w('G', 'braking'), twists=w('G', 'twists'),
         center=w('G', 'center'), swerve=w('A', 'swerve'), front=w('A', 'front'), partA=w('A', 'part'), paddle=w('G', 'paddle'), canoe=w('G', 'canoe'), H=w('H', 'in'))
P['slow0'] = P['right'] + 0.35
P['slow1'] = P['steps']
json.dump(P, open(os.path.join(D, 'params.json'), 'w'), indent=1)
print(P)
