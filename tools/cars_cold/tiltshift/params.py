"""Writes params.json (word times the 3D pages key on) from ../timeline.json.  python3 params.py"""
import json
import os

D = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(os.path.join(D, '..', 'timeline.json')))


def w(seg, key, n=1):
    hits = [x['start'] for x in d['words'] if x['seg'] == seg and x['key'] == key]
    return hits[n - 1]


P = dict(key=w('A', 'key'), click1=w('A', 'click', 1), click2=w('A', 'click', 2), click3=w('A', 'click', 3), partA=w('A', 'part'),
         current=w('C', 'current'), chemical=w('C', 'chemical'), reaction=w('C', 'reaction'), plates=w('C', 'plates'), acid=w('C', 'acid'),
         cold=w('C', 'cold'), slows=w('C', 'slows'), down=w('C', 'down'), D0=w('D', 'at'),
         short=w('H', 'short'), trips=w('H', 'trips'), worse=w('H', 'worse'), alternator=w('H', 'alternator'), time=w('H', 'time'),
         back=w('H', 'back'), start=w('H', 'start'), took=w('H', 'took'), I0=w('I', 'winter'))
json.dump(P, open(os.path.join(D, 'params.json'), 'w'), indent=1)
print(P)
