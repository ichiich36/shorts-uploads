"""Writes params.json (word times the 3D pages key on) from ../timeline.json.  python3 params.py"""
import json
import os

D = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(os.path.join(D, '..', 'timeline.json')))


def w(seg, key, n=1):
    hits = [x['start'] for x in d['words'] if x['seg'] == seg and x['key'] == key]
    return hits[n - 1]


P = dict(red=w('A', 'red'), lightA=w('A', 'light'), squealA=w('A', 'squeal'), brakesA=w('A', 'brakes'), fine=w('A', 'fine'),
         partA=w('A', 'part'),
         now=w('D', 'now'), stop=w('D', 'stop'), lightD=w('D', 'light'), press=w('D', 'press'), pedal=w('D', 'pedal'),
         line=w('D', 'line'), jumps=w('D', 'jumps'), psi=w('D', 'psi'),
         rotorE=w('E', 'rotor'), ring=w('E', 'ring'), between=w('E', 'between'), k2=w('E', '2'), k12=w('E', '12'),
         khz=w('E', 'kilohertz'), hearing=w('E', 'hearing'), sharpest=w('E', 'sharpest'),
         inside=w('F', 'inside'), caliper=w('F', 'caliper'), piston=w('F', 'piston'), pushes=w('F', 'pushes'), padF=w('F', 'pad'),
         shim=w('F', 'shim'), grease=w('F', 'grease'), back=w('F', 'back'), soak=w('F', 'soak'), vibration=w('F', 'vibration'),
         squealG=w('G', 'squeal'), purpose=w('G', 'purpose'), small=w('G', 'small'), tab=w('G', 'tab'), touches=w('G', 'touches'),
         rotorG=w('G', 'rotor'), only=w('G', 'only'), mm3=w('G', '3'), left=w('G', 'left'), wear=w('G', 'wear'), warning=w('G', 'warning'))
json.dump(P, open(os.path.join(D, 'params.json'), 'w'), indent=1)
print(P)
