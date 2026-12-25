# straff.py <ein> <aus> <band-tempo>: Pausen kuerzen, wie ein Tonband schneller abspielen (Tempo und Hoehe zusammen)
import sys,wave,subprocess,numpy as np
w=wave.open(sys.argv[1]);x=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.;n=240;k=len(x)//n;x=x[:k*n]
db=20*np.log10(np.sqrt((x.reshape(k,n)**2).mean(1))+1e-9);db=np.convolve(db,np.ones(3)/3,'same');top=np.percentile(db,95)
leise=db<top-32;L=[];i=0
while i<k:
    j=i
    while j<k and leise[j]==leise[i]: j+=1
    s=x[i*n:j*n].copy()
    if leise[i] and j-i>14: h=7*n; f=np.linspace(1,0,n); s=np.r_[s[:h-n],s[h-n:h]*f,s[-h:]*np.r_[f[::-1],np.ones(h-n)]]
    L.append(s);i=j
y=np.concatenate(L).astype(np.float32);t=float(sys.argv[3])
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar','24000','-ac','1','-i','-','-af',f'asetrate={int(24000*t)},aresample=48000:resampler=soxr,highpass=f=80,loudnorm=I=-15:TP=-2',sys.argv[2]] if False else ['ffmpeg','-y','-v','error','-f','f32le','-ar','24000','-ac','1','-i','-','-af',f'asetrate={int(24000*t)},aresample=48000,highpass=f=80,loudnorm=I=-15:TP=-2','-ar','48000',sys.argv[2]],input=y.tobytes(),check=True)
