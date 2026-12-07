import soundfile as sf, numpy as np, json, re
import os; KDIR=os.environ.get("KOKORO_DIR","/tmp/kok")
from kokoro_onnx import Kokoro
SPEED=float(os.environ.get("SPEED","1.25")); GAP=float(os.environ.get("GAP","0.7"))  # Ali 07.12.: faster pace
k=Kokoro(KDIR+"/kokoro-v1.0.onnx",KDIR+"/voices-v1.0.bin")
import sys; lines=json.load(open(sys.argv[1]))['lines']
sr=24000
def syl(w):
    w=re.sub(r'[^a-z0-9]','',w.lower())
    if w.isdigit(): return {'2560':6,'146':5}.get(w,len(w))
    if w in('3800','2,000','100,000','50,000'): return 5
    n=len(re.findall(r'[aeiouy]+',w)); 
    if w.endswith('e') and n>1: n-=1
    return max(1,n)
out=[np.zeros(int(0.3*sr),np.float32)]; t=0.3; words=[]; sents=[]
for si,l in enumerate(lines):
    clauses=[c.strip() for c in re.split(r'(?<=[,.?!])\s+',l) if c.strip()]
    s0=t
    for ci,c in enumerate(clauses):
        a,_=k.create(c,voice="bm_fable",speed=SPEED,lang="en-gb"); a=a.astype(np.float32)
        # trim silence
        env=np.abs(a)>0.01; idx=np.where(env)[0]; a=a[max(0,idx[0]-240):idx[-1]+480] if len(idx) else a
        d=len(a)/sr
        # word timings by syllable weight + snap to energy minima
        ws=c.split(); wt=np.array([syl(w)+0.6 for w in ws],float); cum=np.concatenate([[0],np.cumsum(wt)])/wt.sum()*d
        fr=int(0.01*sr); e=np.array([np.sqrt(np.mean(a[i:i+fr]**2)) for i in range(0,len(a)-fr,fr)])
        b=cum.copy()
        for j in range(1,len(ws)):
            c0=int(cum[j]/0.01); lo,hi=max(1,c0-12),min(len(e)-1,c0+12)
            if hi>lo: b[j]=(lo+int(np.argmin(e[lo:hi])))*0.01
        for j,w in enumerate(ws): words.append(dict(s=si,w=w,a=round(t+b[j],3),b=round(t+b[j+1],3)))
        out.append(a); t+=d
        g=(0.12 if c.endswith(',') else 0.3)*GAP
        if ci==len(clauses)-1: g=0.38*GAP
        out.append(np.zeros(int(g*sr),np.float32)); t+=g
    sents.append((s0,t-0.38*GAP,l))
sf.write("vo.wav",np.concatenate(out),sr); json.dump(dict(words=words,sents=sents),open("timing.json","w"))
print(round(t,2),len(words)); [print(round(a,2),round(b,2),l[:40]) for a,b,l in sents]
