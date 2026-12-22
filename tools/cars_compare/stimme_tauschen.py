"""Neue Stimme auf ein fertiges Bild legen, ohne neu zu rendern: Phrasen per Forced Alignment suchen und in die alten Satzzeiten (SEG in zeiten.py) setzen.\npython3 stimme_tauschen.py <folge> <roh.wav> <folge>/voice.wav"""
import sys,re,subprocess,wave,json,numpy as np
from wortzeiten import sprich
from pocketsphinx import Decoder,Config
e,rawf,out=sys.argv[1:4]
src=open(f'{e}/zeiten.py').read(); ns={}; i=src.index('SEG = ['); exec(src[i:src.index('SAY')],ns); SEG=ns['SEG']; dur=float(re.search(r'dur=([\d.]+)',src).group(1))
norm=sprich
def load(sr): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',rawf,'-ac','1','-ar',str(sr),'-f','s16le','-'],capture_output=True).stdout,np.int16)
d=Decoder(Config(samprate=16000,lm=None,loglevel='FATAL',beam=1e-80,wbeam=1e-60,pbeam=1e-80))
toks=[];
for q,(s,a,b,t) in enumerate(SEG):
    for w in t.split():
        for u in norm(w).split(): toks.append((q,u))
miss=[u for _,u in toks if d.lookup_word(u) is None]
if miss: print('fehlt im Woerterbuch',miss); toks=[(q,u) for q,u in toks if d.lookup_word(u)]
x=load(16000); d.set_align_text(' '.join(u for _,u in toks)); d.start_utt(); d.process_raw(x.tobytes(),full_utt=True); d.end_utt()
W=[(re.sub(r'\(\d\)','',s.word),s.start_frame/100,s.end_frame/100) for s in d.seg() if not s.word.startswith('<') and not s.word.startswith('[')]
assert len(W)==len(toks),(len(W),len(toks))
P={}
for (q,_),(w,a,b) in zip(toks,W): P.setdefault(q,[a,b]); P[q][1]=b
# an Pausen einrasten
y=load(24000).astype(np.float32)/32768; n=240; r=np.array([np.sqrt((y[k:k+n]**2).mean()) for k in range(0,len(y)-n,n)]); L=np.sqrt(np.mean(y[abs(y)>.02]**2)); leise=r<.035*L*1.2
K=len(SEG); cut=[]
for q in range(K-1):
    m=(P[q][1]+P[q+1][0])/2; best=None
    lo,hi=int(max(P[q][1]-.35,(P[q][0]+P[q][1])/2,(cut[-1][1]+.2 if cut else 0))*100),int(min(P[q+1][0]+.35,(P[q+1][0]+P[q+1][1])/2)*100); runs=[];k=lo
    while k<hi:
        if leise[k]:
            j=k
            while j<len(leise) and leise[j]: j+=1
            k0=k
            while k0>0 and leise[k0-1]: k0-=1
            runs.append((k0/100,j/100)); k=j
        k+=1
    if runs: best=max(runs,key=lambda z:z[1]-z[0]-.25*abs((z[0]+z[1])/2-m))
    else: v=r[lo:hi]; c=(lo+int(np.argmin(v)))/100; best=(c,c)
    cut.append(best)
st=[max(0,P[0][0]-.05)]+[c[1] for c in cut]; en=[c[0] for c in cut]
# Ende: letztes Wort bis Stille, Rauschstoss weg
k=int(P[K-1][0]*100)+20
while k<len(leise)-1 and not leise[k:k+6].all(): k+=1
en.append(min(k/100+.02, len(y)/24000))
N=int(dur*24000); o=np.zeros(N+24000,np.float32); rep=[]
def lege(qs,T,ende):
    z=[];p=-9
    for q in qs:
        a=SEG[q][1]; s0=max(a-(.12 if q!=qs[0] else .02),p+.07 if z else -9); s0=max(s0,0) if s0>a-.12 else a
        if q==qs[0]: s0=max(0,a-.02)
        z.append(s0); p=s0+(en[q]-st[q]+.06)/T
    return z,max(s0-SEG[q][1] for s0,q in zip(z,qs)),p
for sc in sorted({g[0] for g in SEG}):
    qs=[q for q in range(K) if SEG[q][0]==sc]; ende=(min(g[1] for g in SEG if g[0]==sc+1)-.16) if any(g[0]==sc+1 for g in SEG) else dur-.35; T=1.0
    while True:
        z,sp,p=lege(qs,T,ende)
        if (sp<=.30 and p<=ende) or T>1.4: break
        T+=.005
    for q,a in zip(qs,z):
        c=y[int(max(0,st[q]-.03)*24000):int((en[q]+.05)*24000)].copy()
        if T>1.004: c=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar','24000','-ac','1','-i','-','-af',f'rubberband=tempo={T:.4f}:formant=preserved:pitchq=quality:transients=smooth','-f','f32le','-'],input=c.tobytes(),capture_output=True).stdout,np.float32).copy()
        g=min(120,len(c)//4); c[:g]*=np.linspace(0,1,g); c[-g*3:]*=np.linspace(1,0,g*3); k=int(max(0,a-.03/T)*24000); c=c[:len(o)-k]; o[k:k+len(c)]+=c; rep.append((round(T,3),round(a-SEG[q][1],2),round(en[q]-st[q],2),round(SEG[q][2]-SEG[q][1],2),SEG[q][3]))
for z in rep: print(*z)
print('schnellster',max(z[0] for z in rep)); o=o[:N]; w=wave.open(out,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes((np.clip(o,-1,1)*32767).astype(np.int16).tobytes())
json.dump(dict(st=st,en=en),open('/tmp/'+e+'_schnitt.json','w'))
