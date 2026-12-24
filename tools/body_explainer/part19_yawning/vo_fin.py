import numpy as np, wave, subprocess, os
sr=24000; out='/tmp/b19/vo'; os.makedirs(out,exist_ok=True)
rms_all=[]
segs={}
for k in range(1,11):
    x=np.load(f'seg{k}.npy'); hop=sr//100; n=len(x)//hop
    db=20*np.log10(np.sqrt((x[:n*hop].reshape(n,hop)**2).mean(1))+1e-9)
    keep=[];i=0
    while i<n:
        if db[i]<-40:
            j=i
            while j<n and db[j]<-40: j+=1
            L=j-i; keep.append(x[i*hop:(i+min(L,25))*hop] if 0<i and j<n else x[i*hop:j*hop]); i=j
        else:
            j=i
            while j<n and db[j]>=-40: j+=1
            keep.append(x[i*hop:j*hop]); i=j
    y=np.concatenate(keep+[x[n*hop:]]); segs[k]=y
for k,y in segs.items():
    loud=y[np.abs(y)>0.01]; g=10**(-20/20)/np.sqrt((loud**2).mean()); y=np.clip(y*g,-0.98,0.98)
    p=f'/tmp/b19vo/t{k}.wav'; w=wave.open(p,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((y*32767).astype(np.int16).tobytes()); w.close()
    d=len(y)/sr; tempo=1.0
    if d>6.0: tempo=min(1.1,d/5.95)
    subprocess.run(['ffmpeg','-nostdin','-y','-loglevel','error','-i',p,'-af',f'atempo={tempo:.3f}','-ar','24000','-ac','1',f'{out}/l{k}.wav'])
    d2=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'{out}/l{k}.wav']))
    print(k, round(d,2),'->',round(d2,2), 'tempo',round(tempo,3))
