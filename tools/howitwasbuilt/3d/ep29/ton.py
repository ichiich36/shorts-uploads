"""Mischung: Stimme + echte Aufnahmen auf sichtbare Ereignisse, keine Musik (Content-ID). -> mix.wav, -14 LUFS, Effekte mind. 13 dB unter der Stimme"""
import json, subprocess, os, sys, numpy as np
from scipy.ndimage import uniform_filter1d as uf
SR=48000;T=json.load(open('timing.json'));D=T['dur'];N=int(D*SR);B=os.environ.get('SFX','/home/user/shorts-uploads/tools/audio/sfx/')
def load(p):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
vo=load('voice_p.wav');vo=np.pad(vo,(0,max(0,N-len(vo))))[:N];rms=lambda x:np.sqrt(np.mean(x[abs(x)>.02*abs(x).max()]**2)+1e-12);V=rms(vo);fx=np.zeros(N,np.float32)
def put(p,t,db,mx=2.2,fi=.01,fo=.3,st=0):
    x=load(B+p)[int(st*SR):];x=x[:int(mx*SR)];x=x*V*10**(db/20)/rms(x);a=min(len(x),int(fi*SR));x[:a]*=np.linspace(0,1,a);f=min(len(x),int(fo*SR));x[-f:]*=np.linspace(1,0,f);i=int(t*SR);m=min(len(x),N-i)
    if m>0:fx[i:i+m]+=x[:m]
def bed(p,a,b,db,f=.35):
    x=load(B+p);L=int((b-a)*SR);x=np.tile(x,L//len(x)+1)[:L];x=np.clip(x,-6*rms(x),6*rms(x));x*=V*10**(db/20)/rms(x);k=min(L//2,int(f*SR));x[:k]*=np.linspace(0,1,k);x[-k:]*=np.linspace(1,0,k);i=int(a*SR);L=min(L,N-i);fx[i:i+L]+=x[:L]
w=lambda s,k,n=0:[q for q in T['words'] if q['s']==s and ''.join(c for c in q['w'].lower() if c.isalnum())==k][n]['a']
st=T['starts'];C=[0]+[x-.15 for x in st[1:]]+[D];J=w(0,'and')-.1;DO=w(2,'donations')-.25;CR=w(2,'so')-.12;HIT=39.3;FEU=w(6,'ten')-.08;BUM=w(6,'smashed')-.12;MIL=w(8,'machines')-.25;SO=w(9,'so')-.12;HA=w(9,'that')-.1;HG=w(11,'1725')-.35;E=D-.2
for i,c in enumerate(sorted(C[1:-1]+[J,DO,CR,FEU,MIL,SO,HG])):put(['whoosh/02_simple_whoosh.mp3','whoosh/05_swoosh_014.mp3','whoosh/06_swoosh_015.mp3'][i%3],c-.16,-16,.9)
WI='ambience/wind/02_soft_wind.mp3';BA='ambience/construction/01_construction_site.mp3';BB='ambience/construction/02_construction_soundscape.mp3';CH='chisel/01_sculpture_work_ambience_chiseling_stone.mp3';CW='ambience/crowd/01_crowd_ambience.mp3';FI='ambience/fire/01_fire_crackling_sound.mp3'
bed(WI,0,C[3],-27);bed(BB,J,C[1],-24);bed(CH,C[2],w(2,'no'),-20);bed(CH,C[3],C[4],-22);bed(CW,C[5],C[6],-27);bed(CW,C[6],FEU,-24);bed(FI,FEU,C[7],-19);bed(BB,MIL,C[9],-22);bed(WI,C[9],SO,-24);bed(BA,SO,C[10],-23);bed(BA,C[10],C[11],-22);bed(WI,C[11],E,-23);bed(CW,C[13],E,-27)
put('gong/02_gong.mp3',.05,-20,1.8,fo=.9);put('ui/ding/02_ding.mp3',7.95,-19,1.1,fo=.5)
for t in (12.5,12.8,13.1,13.35):put('ui/ding/01_ding.mp3',t,-22,.5,fo=.25)
put('cartoon/slide_down/01_whistle_slide_down.mp3',CR+.35,-22,1.2,fo=.3)
put('impact/stone/04_heavy_boulder_thud.mp3',w(3,'one'),-19,.7,fo=.3)
put('rope/01_rope_creak_01.mp3',w(4,'strings')-.1,-20,1.4,fo=.4);put('rope/02_rope_creak.mp3',w(4,'flip'),-18,1.2,fo=.4);put('ui/sparkle/01_twinkle_sparkle.mp3',w(4,'arches'),-20,1.2,fo=.5)
put('ui/sparkle/02_magic_spell_02.mp3',w(5,'branch'),-22,1.6,fi=.2,fo=.7)
put('footsteps/02_footsteps_on_gravel_1.mp3',36.9,-20,2.2,fo=.4)
for t in (38.0,38.35):put('ui/ding/03_ding_sfx.mp3',t,-20,.6,fo=.3)
put('impact/metal/04_deep_metal_clang.mp3',38.7,-20,1.2,fi=.1,fo=.5);put('subdrop/02_deep_sub_drop.mp3',HIT,-17,1.0,fo=.5);put('paper/01_turn_a_page.mp3',39.75,-20,.6,fo=.2)
put('impact/stone/01_boulder_impact.mp3',BUM,-15,1.0,fo=.5);put('rocks/01_stones_falling.mp3',BUM+.12,-17,1.2,fo=.4)
for i in range(9):put('ui/pop/01_pop.mp3',46.2+i*.3,-22,.25,fo=.08)
put('impact/stone/02_impact_stone.mp3',48.85,-19,.6,fo=.3)
put('typing/01_keyboard_typing_sound_effect.mp3',C[8]+.2,-20,2.0,fo=.4);put('water/01_water_splash_02.mp3',MIL+.1,-21,1.2,fi=.05,fo=.3)
put('impact/stone/04_heavy_boulder_thud.mp3',C[9]+2.15,-15,1.0,fo=.5);put('rocks/03_tumbling_rocks.mp3',C[9]+2.35,-18,1.4,fo=.5)
put('rope/03_rope_pull_stress_creak.mp3',w(9,'squeezed')-.05,-18,1.2,fo=.4);put('impact/metal/04_deep_metal_clang.mp3',w(9,'squeezed')+.75,-18,.9,fo=.5);put('ui/success/01_success.mp3',w(9,'half')-.05,-21,1.0,fo=.4)
put('rope/02_rope_creak.mp3',62.7,-20,1.2,fo=.4);put('impact/stone/02_impact_stone.mp3',w(10,'on')-.12,-17,.7,fo=.3)
for t in (62.9,63.7,65.3,65.9):put('clock/02_clock_ticking_sfx.mp3',t,-22,.6,fo=.15)
put('gong/02_gong.mp3',w(11,'cross')-.08,-20,1.6,fo=.8);put('ui/pop/02_pop.mp3',w(11,'just')+.5,-18,.4,fo=.1)
put('riser/03_dreamy_cinematic_riser.mp3',w(12,'the')-.3,-21,1.5,fo=.5);put('ui/sparkle/01_twinkle_sparkle.mp3',w(12,'entrance'),-20,1.2,fo=.5);put('subdrop/01_sub_bass_boom_1.mp3',w(12,'two')-.05,-18,1.0,fo=.5)
P='ui/pop/01_pop.mp3'
for t in (w(0,'tallest')-.1,w(0,'still')-.1,w(3,'one')+.1,w(4,'little')-.1,w(5,'no')-.1,w(7,'broken')-.1,w(9,'steel')-.1,HA+.45,C[10]+.5,w(11,'hill')-.5):put(P,t,-17,.4,fo=.1)
k=int(.4*SR);lv=lambda x:20*np.log10(np.sqrt(np.maximum(uf(x.astype(np.float64)**2,k)[::k//4],0)).max()+1e-9);pk=lv(fx);vl=20*np.log10(V);cap=vl-14.2
if pk>cap:  # lauteste Stellen sanft begrenzen
    e=np.sqrt(np.maximum(uf(fx.astype(np.float64)**2,k),0))+1e-9;g=np.minimum(1,10**(cap/20)/e);g=uf(g,k//4);fx*=g
print('Stimme %.1f dB, lautester Effekt %.1f -> %.1f dB'%(vl,pk,lv(fx)))
m=vo+fx;f=int(.35*SR);m[-f:]*=np.linspace(1,0,f);m*=.8/max(1e-9,abs(m).max());raw=m.astype(np.float32).tobytes()
I=['ffmpeg','-hide_banner','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-'];j=subprocess.run(I+['-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],input=raw,capture_output=True).stderr.decode();j=json.loads(j[j.rindex('{'):j.rindex('}')+1])
subprocess.run(I+['-af',f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true",'-ar',str(SR),'-ac','2','mix0.wav'],input=raw,capture_output=True,check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i','mix0.wav','-af','volume=0.9dB,alimiter=limit=-1.5dB:level=false','mix.wav'],check=True)
