import json,re,subprocess
L=json.load(open('vo/script.json'))['lines']
B=[(0.30,6.55),(7.39,11.74),(12.65,17.16),(17.97,22.83),(23.47,26.93),(27.93,33.40),(33.89,38.74),(39.38,44.57),(44.93,49.77),(50.28,55.16),(55.91,59.92),(60.95,66.23),(67.03,71.26),(71.97,77.15)]
out=subprocess.run(['ffmpeg','-hide_banner','-i','vo/vo.wav','-af','silencedetect=noise=-38dB:d=0.25','-f','null','-'],capture_output=True,text=True).stderr
P=[];s=None
for ln in out.splitlines():
    m=re.search(r'silence_start: ([\d.]+)',ln)
    if m: s=float(m.group(1))
    m=re.search(r'silence_end: ([\d.]+)',ln)
    if m and s is not None: P.append((s,float(m.group(1))))
def syl(w):
    w=re.sub('[^a-z]','',w.lower()) or 'x'
    return max(1,len(re.findall('[aeiouy]+',w)))+0.3
words=[];sents=[]
for si,(l,(a,b)) in enumerate(zip(L,B)):
    ws=l.split()
    inner=[p for p in P if p[0]>a+0.2 and p[1]<b-0.2]
    # punctuation split points
    cuts=[i for i,w in enumerate(ws[:-1]) if re.search(r'[,.:?!]$',w)]
    # match: pick as many inner pauses as cuts, in order, choose by syllable proportion
    segs=[];start=0
    tot=sum(syl(w) for w in ws)
    used=[]
    for c in cuts:
        frac=sum(syl(w) for w in ws[:c+1])/tot
        guess=a+(b-a)*frac
        cand=[p for p in inner if p not in used and abs(p[0]-guess)<1.0]
        if cand:
            p=min(cand,key=lambda p:abs(p[0]-guess)); used.append(p)
    used.sort()
    bounds=[a]+[x for p in used for x in p]+[b]
    # assign segments: split words at the cuts that got a pause (nearest by fraction)
    ucuts=[]
    for p in used:
        best=min(cuts,key=lambda c:abs(a+(b-a)*sum(syl(w) for w in ws[:c+1])/tot-p[0]))
        ucuts.append(best)
    ucuts=sorted(set(ucuts))
    groups=[];st=0
    for c in ucuts: groups.append(ws[st:c+1]); st=c+1
    groups.append(ws[st:])
    for gi,g in enumerate(groups):
        t0,t1=bounds[2*gi],bounds[2*gi+1]
        S=sum(syl(w) for w in g);t=t0
        for w in g:
            d=(t1-t0)*syl(w)/S; words.append(dict(s=si,w=w,a=round(t,3),b=round(t+d,3))); t+=d
    sents.append((a,b,l))
    print(si,len(ws)/(b-a), [ ' '.join(g[-1:]) for g in groups])
json.dump(dict(words=words,sents=sents),open('vo/timing.json','w'))
# Ep24: in sentence 8 Gemini pauses before the last word ("... a frame of — steel."), not at the comma
import re as _re
_d=json.load(open('vo/timing.json')); _ws=[w for w in _d['words'] if w['s']==7]
_a,_b=39.38,43.20; _sy=[syl(w['w']) for w in _ws[:-1]]; _tot=sum(_sy); _x=_a
for w,s_ in zip(_ws[:-1],_sy): w['a']=round(_x,3); _x+= (_b-_a)*s_/_tot; w['b']=round(_x,3)
_ws[-1]['a'],_ws[-1]['b']=44.12,44.57
json.dump(_d,open('vo/timing.json','w'))
