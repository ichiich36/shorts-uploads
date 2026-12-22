"""Wortzeiten: Sprechabschnitte (aus silencedetect) mit ihrem Text, darin nach Silben verteilt. -> timing.json"""
import json, re
SEG=[(0,.02,2.70,"Why is the Golden Gate Bridge never finished being painted?"),(0,3.18,6.16,"Salty fog attacks its steel every single day."),
(1,6.59,9.60,"In 1933, crews set out to bridge this strait,"),(1,10.0,11.78,"where the Pacific meets San Francisco Bay."),
(2,12.16,16.25,"The south tower had to stand in open water, 1,100 feet from shore."),
(3,16.62,18.31,"A freighter rammed the access trestle,"),(3,18.55,20.24,"then a storm tore half of it away."),
(4,20.65,25.87,"So they poured a giant concrete ring underwater and pumped out 9 million gallons of sea:"),(4,26.29,27.33,"a bathtub in the ocean."),
(5,27.71,33.44,"Divers blasted rock over 100 feet down, in tide windows as short as 75 minutes."),
(6,33.90,37.68,"Then two steel towers climbed 746 feet above the water."),
(7,38.02,43.70,"Spinning wheels shuttled back and forth across the gap, laying pencil-thin wire, one loop at a time."),
(8,44.09,47.17,"Each main cable holds over 27,000 wires."),(8,47.62,47.94,"Together,"),(8,48.24,50.00,"enough to circle the Earth three times."),
(9,50.40,54.56,"Hydraulic presses squeezed them into cables 3 feet thick, in just six months."),
(10,54.91,56.72,"Under the deck hung a safety net."),(10,57.12,60.35,"It caught 19 men, who called themselves the Halfway to Hell Club."),
(11,60.79,64.96,"In May 1937, it opened with the longest main span on Earth:"),(11,65.35,66.78,"4,200 feet."),
(12,67.15,67.60,"And the paint?"),(12,68.02,70.51,"28 painters still fight rust,"),(12,70.75,71.21,"spot by spot."),(12,71.62,72.33,"Not end to end,"),(12,72.81,73.26,"but forever."),
(13,73.64,77.85,"So, would you rather dive under the tower, or paint the cable 700 feet up?")]
SAY={'1933':5,'1100':4,'9':1,'100':2,'75':5,'746':8,'27000':5,'3':1,'19':2,'1937':5,'4200':4,'28':3,'700':4,'hydraulic':3,'themselves':2}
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
json.dump(dict(words=W,starts=S,dur=78.3),open('timing.json','w'));print(S)
