"""Writes params.json (word times the 3D pages key on) from ../timeline.json.  python3 params.py"""
import json
import os

D = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(os.path.join(D, '..', 'timeline.json')))


def w(seg, key, n=1):
    hits = [x['start'] for x in d['words'] if x['seg'] == seg and x['key'] == key]
    return hits[n - 1]


P = dict(mph55=w('A', '55'), water=w('A', 'water'), lift=w('A', 'lift'), road=w('A', 'road'), partA=w('A', 'part'),
         now=w('D', 'now'), wet=w('D', 'wet'), piles=w('D', 'piles'), wedge=w('D', 'wedge'), front2=w('D', 'front', 2),
         faster=w('E', 'faster'), slides=w('E', 'slides'), under=w('E', 'under'), contact=w('E', 'contact'),
         zero=w('E', 'zero'), steering=w('E', 'steering'), light=w('E', 'light'), sliding=w('E', 'sliding'),
         straight=w('E', 'straight'), inside=w('F', 'inside'), grooves=w('F', 'grooves'), pumps=w('F', 'pumps'),
         mm8=w('F', '8'), shoots=w('F', 'shoots'), sides=w('F', 'sides'), legal=w('G', 'legal'), mm16=w('G', '16'),
         fill=w('G', 'fill'), floats=w('G', 'floats'), many=w('G', 'many'))
json.dump(P, open(os.path.join(D, 'params.json'), 'w'), indent=1)
print(P)
