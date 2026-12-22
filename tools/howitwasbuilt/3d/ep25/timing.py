"""Wortzeiten: Sprechabschnitte (aus silencedetect) mit ihrem Text, darin nach Silben verteilt. -> timing.json"""
import json, re
SEG=[(0,.05,2.06,"How do you lift a ship over a mountain,"),(0,2.66,3.82,"using nothing but rain?"),
(1,4.39,6.02,"This is the Panama Canal,"),(1,6.33,8.93,"where only 80 kilometers of land split two oceans."),
(2,9.64,13.54,"In 1881, the French tried to dig straight through, all the way down to sea level."),
(3,14.06,15.15,"But mud slid back,"),(3,15.37,18.17,"disease spread, and about 22,000 workers died."),
(4,18.96,20.61,"In 1904, America took over,"),(4,20.82,22.07,"and soon the plan flipped:"),(4,22.30,23.17,"don't lower the land,"),(4,23.45,24.15,"lift the ships."),
(5,24.77,27.17,"First, they fought the mosquitoes that carried yellow fever."),
(6,27.75,31.20,"Then steam shovels ripped through the mountains, and trains hauled the rock away."),
(7,31.67,34.0,"Much of it built a giant dam across the Chagres River,"),(7,34.30,35.36,"and rain filled a lake,"),(7,35.64,37.30,"26 meters above the sea."),
(8,37.95,40.34,"At both ends, they poured giant steps out of concrete."),(8,40.82,43.13,"Each lock chamber is over 300 meters long."),
(9,43.89,44.79,"And here is the trick:"),(9,45.32,46.18,"there are no pumps."),(9,46.62,49.80,"A valve opens, and lake water rushes through tunnels under the floor."),
(10,50.39,51.20,"The water rises,"),(10,51.41,52.45,"the ship rises with it,"),(10,52.72,54.55,"and the gates swing open to the next step."),
(11,55.07,56.65,"Each gate weighs hundreds of tons,"),(11,57.05,58.87,"but it is hollow, so it almost floats."),
(12,59.51,61.27,"In 1914, the canal opened,"),(12,61.63,64.85,"saving ships about 13,000 kilometers around South America."),
(13,65.30,69.41,"But every crossing still drains about 200 million liters of fresh water into the sea."),(13,69.93,70.21,"So,"),(13,70.51,71.85,"what happens when the rain stops?")]
SAY={'1881':6,'1904':5,'1914':4,'80':2,'22000':6,'26':3,'300':3,'13000':5,'200':3,'chagres':2,'liters':2,'mosquitoes':3,'kilometers':4}
def syl(w):
    k=re.sub(r'[^a-z0-9]','',w.lower())
    if k in SAY:return SAY[k]
    n=len(re.findall(r'[aeiouy]+',k));return max(1,n-(k.endswith('e') and n>1))
W=[]
for s,a,b,t in SEG:
    ws=t.split();L=[syl(w)+.35 for w in ws];x=a
    for w,l in zip(ws,L):
        d=(b-a)*l/sum(L);W.append(dict(s=s,w=w,a=round(x,3),b=round(x+d,3)));x+=d
    W[-1]['end']=1
S=[min(q[1] for q in SEG if q[0]==i) for i in range(14)]
json.dump(dict(words=W,starts=S,dur=72.8),open('timing.json','w'));print(S)
