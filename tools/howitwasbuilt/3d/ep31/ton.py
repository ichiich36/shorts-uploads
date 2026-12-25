"""Mischung: Stimme + echte Aufnahmen auf sichtbare Ereignisse, keine Musik (Content-ID). -> mix.wav, -14 LUFS, Effekte mind. 13 dB unter der Stimme"""
import json, subprocess, os, sys, numpy as np
from scipy.ndimage import uniform_filter1d as uf
SR=48000;T=json.load(open('timing.json'));D=T['dur'];N=int(D*SR);B=os.environ.get('SFX','/home/user/shorts-uploads/tools/audio/sfx/')
def load(p):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
vo=load('voice_p.wav');vo=np.pad(vo,(0,max(0,N-len(vo))))[:N];rms=lambda x:np.sqrt(np.mean(x[abs(x)>.02*abs(x).max()]**2)+1e-12);V=rms(vo);fx=np.zeros(N,np.float32)
def put(p,t,db,mx=2.2,fi=.01,fo=.3,st=0):
    x=load(B+p)[int(st*SR):];on=0 if 'whoosh' in p or 'riser' in p else max(0,int(np.argmax(abs(x)>.3*abs(x).max()))-int(.02*SR));x=x[on:on+int(mx*SR)]  # Stille am Anfang der Aufnahme weg, damit der Schlag genau sitzt
    x=x*V*10**(db/20)/rms(x);a=min(len(x),int(fi*SR));x[:a]*=np.linspace(0,1,a);f=min(len(x),int(fo*SR));x[-f:]*=np.linspace(1,0,f);i=int(t*SR);m=min(len(x),N-i)
    if m>0:fx[i:i+m]+=x[:m]
def bed(p,a,b,db,f=.35):
    x=load(B+p);L=int((b-a)*SR);x=np.tile(x,L//len(x)+1)[:L];x=np.clip(x,-6*rms(x),6*rms(x));x*=V*10**(db/20)/rms(x);k=min(L//2,int(f*SR));x[:k]*=np.linspace(0,1,k);x[-k:]*=np.linspace(1,0,k);i=int(a*SR);L=min(L,N-i);fx[i:i+L]+=x[:L]
w=lambda s,k,n=0:[q for q in T['words'] if q['s']==s and ''.join(c for c in q['w'].lower() if c.isalnum())==k][n]['a']
st=T['starts'];C=[0]+[x-.15 for x in st[1:]]+[D];E=D-.2;MIS=w(0,'they')-.1;EA=w(3,'easy')-.1;ROCK=w(4,'into')-.1;SO6=w(6,'so')-.1;GOT=w(7,'and',1)-.1;LA=w(8,'so')-.12;OUT=w(9,'it')-.1;SO10=w(10,'so')-.12;AN10=w(10,'and')-.1;EV=w(11,'the')-.1;BRO=w(12,'broke');SH=w(12,'and')-.05;AN13=w(13,'and')-.12
def tief(p,a,b,db,v=.45,f=.35):  # Aufnahme langsamer abgespielt = tiefes Maschinen-Grollen
    x=load(B+p);x=np.interp(np.arange(0,len(x)-1,v),np.arange(len(x)),x).astype(np.float32);L=int((b-a)*SR);x=np.tile(x,L//len(x)+1)[:L];x=np.clip(x,-6*rms(x),6*rms(x));x*=V*10**(db/20)/rms(x);k=min(L//2,int(f*SR));x[:k]*=np.linspace(0,1,k);x[-k:]*=np.linspace(1,0,k);i=int(a*SR);L=min(L,N-i);fx[i:i+L]+=x[:L]
for i,c in enumerate(sorted(C[1:-1]+[MIS,ROCK,LA])):put(['whoosh/02_simple_whoosh.mp3','whoosh/05_swoosh_014.mp3','whoosh/06_swoosh_015.mp3'][i%3],c-.16,-16,.9)
WI='ambience/wind/02_soft_wind.mp3';HW='ambience/wind/03_harsh_wind.mp3';BA='ambience/construction/01_construction_site.mp3';BB='ambience/construction/02_construction_soundscape.mp3';CW='ambience/crowd/01_crowd_ambience.mp3';RA='ambience/rain/01_gentle_rain_07.mp3'
# Raeume: unter Tage tiefes Grollen, draussen Wind und Wasser, im Zug leises Stimmengewirr
tief(BB,0,C[1],-20);bed(WI,C[1],C[2],-24);tief(HW,C[2],C[3],-23);bed(WI,C[3],C[4],-25);bed(RA,C[3],C[4],-28);tief(BB,C[4],C[5],-19);bed(BA,C[4],C[5],-24);bed(BA,C[5],C[6],-22);tief(BB,C[5],C[6],-23)
bed(RA,C[6],C[7],-20);tief(BB,C[6],C[7],-23);bed(WI,C[7],GOT,-22);bed(BB,C[7],GOT,-24);bed(WI,GOT,C[8],-23);bed(CW,GOT,C[8],-27);tief(HW,C[8],C[9],-23);tief(BB,C[9],C[10],-24);tief(BB,C[10],AN10,-19);tief(HW,AN10,C[12],-23);bed(BA,C[12],BRO+.4,-21);bed(CW,SH,C[13],-26);tief(HW,C[13],E,-21,.6);bed(CW,C[13],E,-28)
put('boom/02_boom_impact.mp3',.03,-19,1.3,fo=.7);put('riser/01_riser_7.mp3',w(0,'to')-.1,-22,MIS-w(0,'to')+.1,fi=.3,fo=.15);put('impact/metal/04_deep_metal_clang.mp3',MIS+.12,-17,1.1,fo=.5);put('cartoon/boing/02_funny_boing_flexatone_wobble.mp3',w(0,'14')+.05,-21,.9,fo=.4)
put('whoosh/03_whoosh_cinematic.mp3',C[1]+.4,-19,2.0,fi=.2,fo=.6);put('ui/pop/01_pop.mp3',w(1,'folkestone'),-17,.4,fo=.1);put('ui/pop/01_pop.mp3',w(1,'calais'),-17,.4,fo=.1);put('ui/sparkle/02_magic_spell_02.mp3',w(1,'calais')-.9,-23,1.0,fi=.1,fo=.4)
put('whoosh/03_whoosh_cinematic.mp3',w(2,'two')-.05,-18,1.2,fi=.15,fo=.5);put('ui/ding/02_ding.mp3',w(2,'small')+.3,-22,.8,fo=.4)
put('rocks/01_stones_falling.mp3',w(3,'cut')-.05,-19,.9,fo=.4);put('water/01_water_splash_02.mp3',w(3,'waterproof')-.1,-21,.9,fi=.03,fo=.4);put('whoosh/06_swoosh_015.mp3',C[3]+.4,-21,1.0,fi=.1,fo=.5)
for i in range(11):put('ui/pop/01_pop.mp3',C[4]+.12+i*.11,-21,.1,fo=.04)
for t in (w(4,'pushed'),w(4,'wheel')):put('rocks/03_tumbling_rocks.mp3',t,-19,1.0,fi=.05,fo=.4)
put('sword/01_sword_clash.mp3',w(4,'steel'),-20,.8,fo=.4);put('rocks/02_dropping_rocks.mp3',w(4,'into'),-17,1.0,fo=.4)
for j in range(4):put(['impact/metal/02_metal_clang.mp3','impact/stone/04_heavy_boulder_thud.mp3'][j%2],C[5]+(C[6]-C[5])*((j+.75)/4-.01)/.98,-17,.55,fo=.25)
for i,t in enumerate((C[6]+.5,C[6]+1.2,C[6]+1.9,C[6]+2.5)):put('ui/pop/0%d_bubble_pop_0%d.mp3'%((3,6) if i%2 else (4,8)),t,-20,.3,fo=.1)
put('water/02_water_splash.mp3',w(6,'cracked')+.1,-20,1.1,fi=.03,fo=.5);put('impact/metal/04_deep_metal_clang.mp3',w(6,'sealed')+.05,-16,1.2,fo=.6);put('ui/ding/03_ding_sfx.mp3',w(6,'submarines')+.1,-22,.9,fo=.5)
put('rocks/03_tumbling_rocks.mp3',C[7]+.3,-19,1.3,fo=.5);put('rocks/01_stones_falling.mp3',w(7,'tipped'),-17,1.1,fo=.4);put('water/03_water_splash_effect.mp3',w(7,'sea')-.05,-17,1.1,fo=.5);put('ui/sparkle/02_magic_spell_02.mp3',GOT+.05,-20,1.3,fi=.05,fo=.6)
put('alarm/01_alarm_clock_short.mp3',w(8,'gps')+.3,-24,.5,fo=.1);put('cartoon/fail/01_fail_trombone.mp3',w(8,'work')+.1,-22,.8,fo=.3);put('sword/02_sword_clash_hit.mp3',LA+.25,-23,.7,fi=.05,fo=.4);put('ui/ding/01_ding.mp3',w(8,'machine'),-21,.7,fo=.4)
bed(BA,w(9,'pushed')-.1,OUT+.45,-18,.15);put('rocks/02_dropping_rocks.mp3',OUT+.4,-17,.9,fo=.4);put('ui/success/01_success.mp3',w(9,'french')+.1,-21,.9,fo=.4)
put('punch/03_classic_punch_impact.mp3',w(10,'cant')-.02,-19,.6,fo=.3);put('rope/03_rope_pull_stress_creak.mp3',w(10,'turned')-.1,-19,1.1,fo=.4);put('rocks/03_tumbling_rocks.mp3',w(10,'dug')-.1,-18,1.4,fo=.5);put('gong/02_gong.mp3',w(10,'grave'),-20,1.0,fo=.5)
put('water/03_water_splash_effect.mp3',AN10+.15,-18,1.2,fi=.1,fo=.5);put('impact/stone/04_heavy_boulder_thud.mp3',w(10,'concrete')+.25,-17,.7,fo=.3)
put('impact/metal/01_hammer_steel_impact.mp3',w(11,'there')-.05,-21,.6,fo=.3);put('sword/01_sword_clash.mp3',EV+.15,-20,.7,fi=.02,fo=.4);put('thunder/02_thunder_strike.mp3',w(11,'electrical'),-22,1.0,fo=.5)
for i in range(int((BRO-.1-C[12])/.09)):put('impact/stone/02_impact_stone.mp3',C[12]+.1+i*.09,-22,.09,fo=.03)
put('impact/stone/01_boulder_impact.mp3',BRO,-15,1.0,fo=.5);put('rocks/03_tumbling_rocks.mp3',BRO+.15,-16,1.5,fo=.6);put('crowd/cheer/02_crowd_cheer.mp3',SH+.1,-18,1.6,fi=.1,fo=.8)
put('whoosh/03_whoosh_cinematic.mp3',C[13]+.1,-19,1.6,fi=.15,fo=.6);put('ui/ding/02_ding.mp3',w(13,'35'),-20,.9,fo=.5);put('cartoon/drumhit/01_comedy_drum_hit.mp3',w(13,'terrible')+.55,-19,1.0,fo=.4)
k=int(.4*SR);lv=lambda x:20*np.log10(np.sqrt(np.maximum(uf(x.astype(np.float64)**2,k)[::k//4],0)).max()+1e-9);pk=lv(fx);vl=20*np.log10(V);cap=vl-14.2
if pk>cap:  # lauteste Stellen sanft begrenzen
    e=np.sqrt(np.maximum(uf(fx.astype(np.float64)**2,k),0))+1e-9;g=np.minimum(1,10**(cap/20)/e);g=uf(g,k//4);fx*=g
print('Stimme %.1f dB, lautester Effekt %.1f -> %.1f dB'%(vl,pk,lv(fx)))
m=vo+fx;f=int(.35*SR);m[-f:]*=np.linspace(1,0,f);m*=.8/max(1e-9,abs(m).max());raw=m.astype(np.float32).tobytes()
I=['ffmpeg','-hide_banner','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-'];j=subprocess.run(I+['-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],input=raw,capture_output=True).stderr.decode();j=json.loads(j[j.rindex('{'):j.rindex('}')+1])
subprocess.run(I+['-af',f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true",'-ar',str(SR),'-ac','2','mix0.wav'],input=raw,capture_output=True,check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i','mix0.wav','-af','volume=0.9dB,alimiter=limit=-1.5dB:level=false','mix.wav'],check=True)
