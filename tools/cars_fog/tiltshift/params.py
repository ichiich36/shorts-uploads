"""Writes params.json (word times the 3D pages key on) from ../timeline.json.  python3 params.py
Part 19 (why windows fog up): hook = 4 people get in, windshield fogs; C-E = cel glass section; H = screen clears, car leaves."""
import json
import os

D = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(os.path.join(D, '..', 'timeline.json')))


def w(seg, key, n=1):
    hits = [x['start'] for x in d['words'] if x['seg'] == seg and x['key'] == key]
    return hits[n - 1]


def seg0(s):
    return [x['start'] for x in d['words'] if x['seg'] == s][0]


P = dict(people=w('A', 'people'), get=w('A', 'get'), minute=w('A', 'minute'), white=w('A', 'white'), partA=w('A', 'part'),
         C=seg0('C'), warm=w('C', 'warm'), vapor=w('C', 'vapor'), cold=w('C', 'cold'), five=w('C', '5'),
         D=seg0('D'), touching=w('D', 'touching'), dew=w('D', 'dew'), twelve=w('D', '12'), droplets=w('D', 'droplets'),
         E=seg0('E'), scatter=w('E', 'scatter'), frosted=w('E', 'frosted'), haze=w('E', 'haze'), inside=w('E', 'inside'), F=seg0('F'),
         H=seg0('H'), clear=w('H', 'clear'), go=w('H', 'go'), bonus=w('H', 'bonus'), I=seg0('I'))
json.dump(P, open(os.path.join(D, 'params.json'), 'w'), indent=1)
print(P)
