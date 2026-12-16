"""Writes params.json (word times the 3D pages key on) from ../timeline.json.  python3 params.py
Part 18 (why a manual car stalls): hook = stall at the green light, C-E = cel clutch cutaway, H = clean start at the bite point."""
import json
import os

D = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(os.path.join(D, '..', 'timeline.json')))


def w(seg, key, n=1):
    hits = [x['start'] for x in d['words'] if x['seg'] == seg and x['key'] == key]
    return hits[n - 1]


def seg0(s):
    return [x['start'] for x in d['words'] if x['seg'] == s][0]


P = dict(green=w('A', 'green'), lift=w('A', 'lift'), jerks=w('A', 'jerks'), dies=w('A', 'dies'), partA=w('A', 'part'),
         C=seg0('C'), clutch=w('C', 'clutch'), gap=w('C', 'gap'), spring=w('C', 'diaphragm'), clamps=w('C', 'clamps'), disc=w('C', 'friction'),
         fly=w('C', 'flywheel'), plate=w('C', 'pressure'),
         D=seg0('D'), pedal=w('D', 'pedal'), back=w('D', 'back'), free=w('D', 'free'), slowly=w('D', 'slowly'), slips=w('D', 'slips'),
         matching=w('D', 'matching'), bit2=w('D', 'bit', 2),
         E=seg0('E'), dump=w('E', 'dump'), kg=w('E', '1300'), zero=w('E', 'zero'), instant=w('E', 'instant'), F=seg0('F'),
         H=seg0('H'), throttle=w('H', 'throttle'), r1200=w('H', '1200'), bite=w('H', 'bite'), I=seg0('I'))
json.dump(P, open(os.path.join(D, 'params.json'), 'w'), indent=1)
print(P)
