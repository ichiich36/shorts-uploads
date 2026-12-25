# pegel.py: gleicht aus, dass die KI-Stimme in langen Aufnahmen leiser wird. Hebt jeden Satz auf den gleichen Pegel, Laenge bleibt gleich.
# python3 pegel.py ein.wav aus.wav   (Schnitte C = Satzgrenzen aus film.js)
import sys,wave,numpy as np
C=[0, 6.78, 12.17, 17.8, 23.38, 29.65, 32.57, 37.9, 43.09, 47.88, 52.47, 60.45, 64.43, 69.6, 99]
w=wave.open(sys.argv[1]);sr=w.getframerate();ch=w.getnchannels();x=np.frombuffer(w.readframes(-1),np.int16).astype(float).reshape(-1,ch)/32768
n=int(.05*sr);m=x[:,0];hnr=[]
def db(a):
    f=a[:len(a)//n*n].reshape(-1,n);r=(f**2).mean(1);return 10*np.log10(r[r>r.max()*.01].mean())
def harm(a):
    f=a[:len(a)//n*n].reshape(-1,n);r=(f**2).mean(1);o=[]
    for v in f[r>r.max()*.1]:
        v=v-v.mean();c=np.correlate(v,v,'full')[n-1:];o.append((c[int(sr/350):int(sr/70)]/c[0]*n/(n-np.arange(int(sr/350),int(sr/70)))).max())
    return np.median(o)
P=[(m[int(a*sr):int(b*sr)]) for a,b in zip(C,C[1:])];L=[db(p) for p in P];Z=max(np.median(L[:5]),-19)
G=np.array([np.clip(Z-l,-1.5,3.5) for l in L]);t=np.arange(len(m))/sr
g=G[np.searchsorted(C,t,side='right')-1];k=int(.08*sr);g=np.convolve(np.pad(g,(k,k),'edge'),np.ones(2*k+1)/(2*k+1),'valid')
y=x*(10**(g/20))[:,None];pk=.97;y=np.where(abs(y)>.8,np.sign(y)*(.8+(pk-.8)*np.tanh((abs(y)-.8)/(pk-.8))),y)
o=wave.open(sys.argv[2],'wb');o.setnchannels(ch);o.setsampwidth(2);o.setframerate(sr);o.writeframes((y*32767).astype(np.int16).tobytes())
for i,p in enumerate(P):print(i,'%.1f dB'%L[i],'-> %.1f'%db(y[int(C[i]*sr):int(C[i+1]*sr),0]),'klar %.2f'%harm(p))
