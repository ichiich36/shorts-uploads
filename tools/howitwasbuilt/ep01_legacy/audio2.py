import numpy as np, soundfile as sf, sys
sys.argv=['x','none']; sys.path.insert(0,'/home/user/f2')
import film5 as F
EV,S,DUR=F.EV,F.S,F.DUR
src=open('/home/user/f1/audio.py').read()
pre=src.split('# music')[0].replace("cues=json.load(open('cues.json')); DUR=cues[-1][1]+0.9\n","").replace("S=[0]+[cues[i][0]-0.2 for i in range(1,12)]\n","").replace("sf.read('vo.wav')","sf.read('/home/user/f2/vo.wav')")
exec(pre)
mus=src.split('# music')[1].split('for s in S[1:]')[0]
exec(mus)
for s in S[1:-1]: add(whoosh(),s-0.12,0.10)
def pop(): return tone(1200,0.12,30,(1,0.4))
for k in ('machine','tomb','two','car','paid','twenty','million','m146','y3800'): add(pop(),EV[k]-0.05,0.10)
add(noise(0.3,10)*0.3,EV['machine'],0.15)                      # cross-out scratch
add(tone(700,0.15,20),EV['marked'],0.1); add(tone(900,0.15,20),EV['square'],0.1); add(tone(1400,0.3,10),EV['north'],0.12)
for k in np.arange(EV['cut']-0.6,S[4]-0.2,0.33): add(tone(2400,0.08,40,(1,0.6)),k,0.07)   # chisel clinks
for k in (EV['cut'],EV['lime'],EV['blocks']): add(noise(0.15,40)*0.6+tone(1800,0.15,30),k+0.1,0.18)
add(thud(),EV['block']+0.15,0.35); add(thud(),EV['car']+0.25,0.5); add(tone(500,0.4,6),EV['car']+0.35,0.12)
for k in range(8): add(noise(0.18,25)*np.linspace(1,0,int(0.18*sr)),EV['poured']+k*0.6,0.05)
for k in range(1,10): add(thud(),EV['layer']-0.2+k/9.5*(EV['higher']-EV['layer']+0.2),0.28)
add(tone(2000,0.1,30),EV['paid'],0.08); add(tone(2600,0.1,30),EV['paid']+0.12,0.08)
for k in ('bread','onions','beef'): add(pop(),EV[k],0.08)
add(thud(),EV['capstone']+0.4,0.45); add(sum(tone(f,1.2,3,(1,)) for f in (1318,1760,2637)),EV['capstone']+0.45,0.08)
out/=max(1,np.abs(out).max()/0.95); sf.write('/home/user/f2/mix.wav',out,sr); print("ok",DUR)
