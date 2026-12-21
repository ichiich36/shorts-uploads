"""Writes params.json (word times the 3D pages key on) from ../timeline.json.  python3 params.py"""
import json
import os

D = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(os.path.join(D, '..', 'timeline.json')))


def w(seg, key, n=1):
    hits = [x['start'] for x in d['words'] if x['seg'] == seg and x['key'] == key]
    return hits[n - 1]


P = dict(key=-1.0, click1=-10.0, click2=-10.0, click3=w('A', 'flat'), partA=w('A', 'part'),
         each=w('C', 'each'), sensor=w('C', 'sensor'), valve=w('C', 'valve'), battery=w('C', 'battery'), radios=w('C', 'radios'),
         pressure=w('C', 'pressure'), car=w('C', 'car'),
         short=w('H', 'drive'), trips=w('H', 'miles'), time=w('H', 'still'), took=w('I', 'fill'), I0=w('I', 'fill'))
json.dump(P, open(os.path.join(D, 'params.json'), 'w'), indent=1)
print(P)
