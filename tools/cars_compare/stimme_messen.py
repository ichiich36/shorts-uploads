"""Misst Tonhoehe, Knarren (Prozent der Zeit) und Klarheit (HNR) einer Sprachaufnahme: python3 stimme_messen.py a.wav b.wav"""
import subprocess,numpy as np,sys
def an(p,a=None):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar','24000','-f','f32le','-'],capture_output=True).stdout,np.float32); x=x[:len(x)-6000]
    N=1440;F=[];H=[];n=0;T=[]
    r=np.sqrt(np.mean(x[abs(x)>.02]**2)); lo,hi=60,600   # 400..40 Hz
    for k in range(0,len(x)-N,240):
        s=x[k:k+N]; e=np.sqrt((s**2).mean())
        if e<.12*r: continue
        n+=1; s=s-s.mean(); X=np.fft.rfft(s,4096); ac=np.fft.irfft(abs(X)**2)[:hi+1]; w=1-np.arange(hi+1)/N; ac=ac/ac[0]/w; i=lo+int(np.argmax(ac[lo:hi])); v=ac[i]
        j=[q for q in range(lo,i) if ac[q]>.85*v and ac[q]>=ac[q-1] and ac[q]>=ac[q+1]]; i=j[0] if j else i
        z=np.sum(abs(np.fft.rfft(s*np.hanning(N)))**2*(np.fft.rfftfreq(N,1/24000)>2500))/np.sum(abs(np.fft.rfft(s*np.hanning(N)))**2)
        if z>.35: continue
        F.append(24000/i);H.append(v)
    F,H=np.array(F),np.array(H); g=H>.5
    return dict(dur=round(len(x)/24000,1),f0=round(float(np.median(F[g]))),f10=round(float(np.percentile(F[g],10))),knarren=round(100*float(((F<75)|(H<.5)).mean()),1),hnr=round(float(np.median(H)),2))
if __name__=='__main__':
    for p in sys.argv[1:]: print(p,an(p))
