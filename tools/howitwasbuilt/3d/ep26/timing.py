"""Wortzeiten: Sprechabschnitte (aus silencedetect) mit ihrem Text, darin nach Silben verteilt. -> timing.json"""
import json, re
SEG=[(0,.02,5.38,"Pour Hoover Dam in one piece, and the concrete would need about 125 years to cool."),
(1,5.86,10.72,"This is Black Canyon on the Colorado River, right on the border of Nevada and Arizona."),
(2,11.41,13.68,"In 1931, the first job was simple:"),(2,13.93,15.28,"get the river out of the way."),
(3,15.61,18.97,"Workers blasted four giant tunnels through the canyon walls,"),(3,19.17,21.17,"each 15 meters across."),
(4,21.47,26.0,"Then two dams of rock and earth pushed the whole river inside, and the riverbed ran dry."),
(5,26.53,31.63,"Next came the high scalers, hanging on ropes, clearing loose rock with jackhammers and dynamite."),
(6,32.03,33.51,"Concrete came from above:"),(6,33.80,37.40,"buckets weighing 20 tons rode steel cables across the canyon."),
(7,37.79,39.93,"But concrete heats up as it hardens."),(7,40.09,43.11,"So instead of one giant pour, they built it in blocks."),
(8,43.46,46.93,"Inside, steel pipes, over 900 kilometers of them,"),(8,47.05,49.38,"carried river water, and then ice-cold water."),
(9,49.75,52.91,"A refrigeration plant on the riverbank chilled that water around the clock."),
(10,53.37,54.37,"When a block was cold,"),(10,54.62,58.62,"the gaps were filled with grout, locking everything into one solid wall."),
(11,58.90,60.78,"221 meters tall,"),(11,61.19,64.78,"it was handed over in 1936, more than two years early."),
(12,65.40,68.91,"Behind it, Lake Mead filled up, the largest reservoir in the United States."),
(13,69.39,72.18,"And tests show the concrete is still slowly getting stronger."),(13,72.75,72.90,"So,"),(13,73.11,75.84,"would you rather hang on a rope, or ride a 20-ton bucket?")]
SAY={'125':7,'1931':5,'1936':5,'15':2,'20':2,'20ton':3,'900':4,'221':8,'refrigeration':5,'kilometers':4,'jackhammers':3,'reservoir':3,'everything':3}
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
json.dump(dict(words=W,starts=S,dur=77.0),open('timing.json','w'));print(S)
