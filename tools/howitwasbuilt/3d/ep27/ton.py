"""Mischung: Stimme + echte Aufnahmen auf sichtbare Ereignisse, keine Musik (Content-ID). -> mix.wav, -14 LUFS, Effekte mind. 13 dB unter der Stimme"""
import json, subprocess, os, sys, numpy as np
from scipy.ndimage import uniform_filter1d as uf
SR=48000;T=json.load(open('timing.json'));D=T['dur'];N=int(D*SR);B=os.environ.get('SFX','/home/user/shorts-uploads/tools/audio/sfx/')
def load(p):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
vo=load('voice.wav');vo=np.pad(vo,(0,max(0,N-len(vo))))[:N];rms=lambda x:np.sqrt(np.mean(x[abs(x)>.02*abs(x).max()]**2)+1e-12);V=rms(vo);fx=np.zeros(N,np.float32)
def put(p,t,db,mx=2.2,fi=.01,fo=.3,st=0):
    x=load(B+p)[int(st*SR):];x=x[:int(mx*SR)];x=x*V*10**(db/20)/rms(x);a=min(len(x),int(fi*SR));x[:a]*=np.linspace(0,1,a);f=min(len(x),int(fo*SR));x[-f:]*=np.linspace(1,0,f);i=int(t*SR);m=min(len(x),N-i)
    if m>0:fx[i:i+m]+=x[:m]
def bed(p,a,b,db,f=.35):
    x=load(B+p);L=int((b-a)*SR);x=np.tile(x,L//len(x)+1)[:L];x=np.clip(x,-6*rms(x),6*rms(x));x*=V*10**(db/20)/rms(x);k=min(L//2,int(f*SR));x[:k]*=np.linspace(0,1,k);x[-k:]*=np.linspace(1,0,k);i=int(a*SR);L=min(L,N-i);fx[i:i+L]+=x[:L]
w=lambda s,k,n=0:[q for q in T['words'] if q['s']==s and ''.join(c for c in q['w'].lower() if c.isalnum())==k][n]['a']
C=[6.44,12.01,16.47,20.50,27.56,33.75,37.87,43.94,50.25,54.76,60.64,67.00,73.49]
for i,c in enumerate(C):put(['whoosh/02_simple_whoosh.mp3','whoosh/05_swoosh_014.mp3','whoosh/06_swoosh_015.mp3'][i%3],c-.16,-16,.9)
WI='ambience/wind/02_soft_wind.mp3';WH='ambience/wind/03_harsh_wind.mp3';WA='water/01_water_splash_02.mp3';RA='ambience/rain/01_gentle_rain_07.mp3';BA='ambience/construction/01_construction_site.mp3';BB='ambience/construction/02_construction_soundscape.mp3'
st=w(3,'then')-.12
bed(WI,0,78.0,-27);bed(WH,0,6.5,-23);bed(WA,0,6.5,-28);bed(WA,12.0,st,-25);bed(RA,st,20.5,-19);bed(WH,st,20.5,-22);bed(BB,20.5,27.5,-24);bed(BA,33.8,37.9,-23);bed(WH,37.9,43.9,-25);bed(WI,54.8,60.6,-23);bed(WA,60.6,67.0,-27);bed(WA,73.5,78.0,-27)
put('impact/wood/02_hit_by_a_wood.mp3',w(3,'rammed')+.15,-14,1.0,fo=.5);put('impact/metal/04_deep_metal_clang.mp3',w(3,'rammed')+.2,-18,1.0,fo=.5);put('water/03_water_splash_effect.mp3',w(3,'rammed')+.25,-19,1.2,fi=.1,fo=.5)
put('thunder/01_thunder_clap.mp3',w(3,'storm')-.05,-15,1.8,fo=.8);put('impact/wood/03_hitting_wood.mp3',19.4,-19,.8,fo=.4)
put('impact/stone/04_heavy_boulder_thud.mp3',w(4,'concrete'),-17,.9);put('water/02_water_splash.mp3',w(4,'pumped'),-20,1.4,fi=.2,fo=.6);put('water/03_water_splash_effect.mp3',w(4,'gallons'),-21,1.2,fi=.2,fo=.5)
for k,t in enumerate((28.0,28.9,30.3,31.4,32.6,33.2)):put('ui/pop/03_bubble_pop_06.mp3' if k%2 else 'ui/pop/04_bubble_pop_08.mp3',t,-23,.4,fo=.1)
put('subdrop/02_deep_sub_drop.mp3',w(5,'blasted')+.1,-15,1.6,fo=.8);put('rocks/03_tumbling_rocks.mp3',w(5,'blasted')+.35,-19,1.3,fo=.5)
for t in (34.2,34.9,35.5,36.2,36.8,37.4):put('impact/metal/01_hammer_steel_impact.mp3',t,-20,.5,fo=.2)
put('rope/03_rope_pull_stress_creak.mp3',38.3,-19,1.8,fo=.5);put('rope/02_rope_creak.mp3',41.2,-19,1.2,fo=.4)
put('ui/sparkle/01_twinkle_sparkle.mp3',w(8,'enough')-.1,-20,1.4,fo=.5);put('ui/ding/02_ding.mp3',w(8,'times')-.05,-20,1.0,fo=.5)
put('rope/03_rope_pull_stress_creak.mp3',50.8,-19,2.0,fo=.5);put('impact/metal/04_deep_metal_clang.mp3',53.9,-18,1.0,fo=.5)
fa=w(10,'caught')-.6;put('rope/01_rope_creak_01.mp3',fa+.5,-17,1.0,fo=.4);put('impact/wood/01_wood_hit.mp3',fa+.52,-20,.6,fo=.3)
put('crowd/cheer/02_crowd_cheer.mp3',w(11,'opened')-.1,-21,2.6,fi=.3,fo=1.0);put('gong/02_gong.mp3',w(11,'4200'),-21,1.8,fo=.9)
put('clock/01_slow_cinematic_clock_ticking.mp3',w(12,'not')-.1,-21,2.0,fo=.6)
P='ui/pop/01_pop.mp3'
for t in (w(0,'salty')-.1,w(1,'1933')-.1,10.5,w(2,'1100')-.2,w(2,'tower')-.2,w(4,'9')-.1,w(5,'100')-.2,w(5,'75')-.1,w(6,'746')-.2,w(8,'holds')-.3,w(9,'six')-.1,w(9,'3')-.2,w(10,'19')-.1,w(11,'may')-.1,w(12,'28')-.1,w(13,'dive')-.15,w(13,'paint')-.15):put(P,t,-17,.4,fo=.1)
k=int(.4*SR);lv=lambda x:20*np.log10(np.sqrt(np.maximum(uf(x.astype(np.float64)**2,k)[::k//4],0)).max()+1e-9);pk=lv(fx);vl=20*np.log10(V);cap=vl-14.2
if pk>cap:  # lauteste Stellen sanft begrenzen
    e=np.sqrt(np.maximum(uf(fx.astype(np.float64)**2,k),0))+1e-9;g=np.minimum(1,10**(cap/20)/e);g=uf(g,k//4);fx*=g
print('Stimme %.1f dB, lautester Effekt %.1f -> %.1f dB'%(vl,pk,lv(fx)))
m=vo+fx;f=int(.35*SR);m[-f:]*=np.linspace(1,0,f);m*=.8/max(1e-9,abs(m).max());raw=m.astype(np.float32).tobytes()
I=['ffmpeg','-hide_banner','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-'];j=subprocess.run(I+['-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],input=raw,capture_output=True).stderr.decode();j=json.loads(j[j.rindex('{'):j.rindex('}')+1])
subprocess.run(I+['-af',f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true",'-ar',str(SR),'-ac','2','mix0.wav'],input=raw,capture_output=True,check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i','mix0.wav','-af','volume=0.9dB,alimiter=limit=-1.5dB:level=false','mix.wav'],check=True)
