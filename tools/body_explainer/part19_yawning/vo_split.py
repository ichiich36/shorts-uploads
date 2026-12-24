import numpy as np, wave, sys
def load(p):
    w=wave.open(p); return np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768, w.getframerate()
for part in (1,2):
    x,sr=load(f'raw{part}.wav'); hop=sr//100; n=len(x)//hop
    db=20*np.log10(np.sqrt((x[:n*hop].reshape(n,hop)**2).mean(1))+1e-9)
    sil=db<-40
    # find silent runs
    runs=[];i=0
    while i<n:
        if sil[i]:
            j=i
            while j<n and sil[j]: j+=1
            runs.append((i,j)); i=j
        else: i+=1
    inner=[r for r in runs if r[0]>5 and r[1]<n-5]
    inner.sort(key=lambda r:-(r[1]-r[0])); cuts=sorted(inner[:4])
    print(part,[(round(a/100,2),round((b-a)/100,2)) for a,b in cuts])
    # per 5s levels
    print(' levels',[round(float(np.mean(db[k:k+500][db[k:k+500]>-40])),1) for k in range(0,n,500)])
    bounds=[0]+[ (a+b)//2 for a,b in cuts]+[n]
    for k in range(5):
        seg=x[bounds[k]*hop:bounds[k+1]*hop]
        e=20*np.log10(np.abs(seg)+1e-9); idx=np.where(e>-45)[0]
        seg=seg[max(0,idx[0]-int(.04*sr)):idx[-1]+int(.08*sr)]
        np.save(f'seg{(part-1)*5+k+1}.npy',seg); print('  line',(part-1)*5+k+1, round(len(seg)/sr,2),'s')
