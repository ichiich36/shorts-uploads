"""Bis es bricht 'HOW MANY BALLS UNTIL IT BREAKS?' – Format 10 der Tech-Rotation.
Ein Glasboden aus Gliedern hängt zwischen zwei Kanten (pymunk). Bälle fallen hinein, der Boden biegt
sich durch. Jedes Gelenk hat eine Bruchlast; wird sie überschritten, reißt es – der Boden bricht.
Der Zähler zählt die Bälle bis zum Bruch. Risse zeigen die echte Gelenkkraft im Verhältnis zur Bruchlast.
  python3 bruch.py probe | sim SEED THR | still t… | frames a b | audio
"""
import sys, os, math, random, pickle, subprocess
HERE=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0,os.path.join(HERE,'..','..','audio')); sys.path.insert(0,HERE)
from common import *
import pymunk
FPS=30; DUR=17.0; SUB=8; PRE=1.0
CX=540; G=1250; NSEG=14; SEGW=50; X0=CX-NSEG*SEGW/2; WALLH=620
PAL=[hexc(h) for h in ['#ffd166','#ef476f','#06d6a0','#4cc9f0','#c77dff','#ff9f1c']]
def rate(t): return 14+5.0*t          # Bälle pro Sekunde, steigt an
def simulate(seed,thr=None):
    rng=random.Random(seed)
    sp=pymunk.Space(); sp.gravity=(0,1500); sp.iterations=25
    prev=sp.static_body; anchor=(X0,G); segs=[]; joints=[]
    for i in range(NSEG):
        b=pymunk.Body(2,pymunk.moment_for_box(2,(SEGW,16))); b.position=(X0+SEGW*(i+0.5),G)
        s=pymunk.Poly.create_box(b,(SEGW,16)); s.friction=0.6; s.filter=pymunk.ShapeFilter(group=2); sp.add(b,s); segs.append(b)
        j=pymunk.PivotJoint(prev,b,anchor); sp.add(j); joints.append(j)
        prev=b; anchor=(X0+SEGW*(i+1),G)
    j=pymunk.PivotJoint(prev,sp.static_body,anchor); sp.add(j); joints.append(j)
    lim=[(thr or 1e18)*rng.uniform(0.93,1.07) for _ in joints]
    def seg(a,b,r=6):
        s=pymunk.Segment(sp.static_body,a,b,r); s.friction=0.4; sp.add(s)
    seg((X0-10,G-WALLH),(X0-10,G-10)); seg((X0+NSEG*SEGW+10,G-WALLH),(X0+NSEG*SEGW+10,G-10))
    balls=[]; frames=[]; events=[]; broke=None; acc=0.0; peak=[]; dt=1/(FPS*SUB)
    alive=[True]*len(joints)
    for step in range(int((DUR-PRE)*FPS*SUB)):
        t=step*dt
        if broke is None:
            acc+=rate(t)*dt
            while acc>=1:
                acc-=1; r=rng.uniform(11,15)
                b=pymunk.Body(0.6,pymunk.moment_for_circle(0.6,0,r)); b.position=(CX+rng.uniform(-200,200),G-WALLH-60-rng.uniform(0,60))
                b.velocity=(0,rng.uniform(150,350))
                s=pymunk.Circle(b,r); s.friction=0.4; s.elasticity=0.1; sp.add(b,s); balls.append((b,r,rng.randrange(6),t))
        sp.step(dt)
        f=[(j.impulse/dt if alive[k] else 0) for k,j in enumerate(joints)]
        sk=max(range(len(joints)),key=lambda k:f[k]/lim[k]); stress=f[sk]/lim[sk]
        peak.append((t,len(balls),max(f)))
        if broke is None:
            for k,j in enumerate(joints):
                if alive[k] and f[k]>lim[k]:
                    sp.remove(j); alive[k]=False; broke=t; events.append((t,'break',k))
                    # Nachbargelenk reißt mit, wenn es ebenfalls nah an der Grenze ist
                    for kk in (k-1,k+1):
                        if 0<=kk<len(joints) and alive[kk] and f[kk]>0.8*lim[kk]: sp.remove(joints[kk]); alive[kk]=False
                    break
        if step%SUB==0:
            frames.append(dict(segs=[(b.position.x,b.position.y,b.angle) for b in segs],
                balls=[(b.position.x,b.position.y,r,c) for b,r,c,_ in balls if b.position.y<H+100],
                n=len(balls),stress=min(1.0,stress) if broke is None else 1.0,sk=sk))
    return dict(frames=frames,events=events,broke=broke,nballs=len(balls),peak=peak,seed=seed)
def ease(x): x=max(0,min(1,x)); return x*x*(3-2*x)
def render(D,i,path):
    ts=i/FPS-PRE; fr=D['frames'][min(max(0,int(round(ts*FPS))),len(D['frames'])-1)]
    br=D['broke'] if D['broke'] is not None else 99
    rv=ease((ts-br-1.0)/0.6)
    scene,c=surf(); bg(c,(0.07,0.08,0.14),(0.02,0.02,0.04))
    xr=X0+NSEG*SEGW+10
    c.set_source_rgba(0.22,0.24,0.32,1); c.rectangle(0,G-8,X0-10,H); c.fill(); c.rectangle(xr,G-8,W,H); c.fill()
    c.set_source_rgba(0.45,0.5,0.65,1); c.rectangle(0,G-8,X0-10,6); c.fill(); c.rectangle(xr,G-8,W,6); c.fill()
    c.set_source_rgba(0.7,0.9,1,0.5); c.set_line_width(10)
    for xx in (X0-10,xr): c.move_to(xx,G-WALLH); c.line_to(xx,G-10); c.stroke()
    for x,y,r,ci in fr['balls']: ball(c,x,y,r,PAL[ci])
    st=fr['stress']
    for x,y,a in fr['segs']:
        c.save(); c.translate(x,y); c.rotate(a)
        c.rectangle(-SEGW/2,-8,SEGW,16); c.set_source_rgba(0.6+0.4*st**3,0.9-0.5*st**3,1-0.6*st**3,0.9); c.fill()
        c.restore()
    # Risse: wachsen mit der echten Last
    if st>0.55 and ts<br+0.05:
        rng=random.Random(5); k=(st-0.55)/0.45
        k_=fr['sk']; mid=(X0+SEGW*k_, G) if k_ in (0,NSEG) else (fr['segs'][k_-1][0]+SEGW/2*math.cos(fr['segs'][k_-1][2]), fr['segs'][k_-1][1]+SEGW/2*math.sin(fr['segs'][k_-1][2]))
        c.set_source_rgba(1,1,1,0.9); c.set_line_width(2.5)
        for q in range(7):
            a=rng.uniform(0,2*math.pi); x,y=mid[0],mid[1]; c.move_to(x,y)
            for s_ in range(4):
                L=rng.uniform(15,30)*k; x+=math.cos(a)*L; y+=math.sin(a)*L*0.45; a+=rng.uniform(-0.6,0.6); c.line_to(x,y)
            c.stroke()
    ov,o=overlay()
    ta=1-ease((ts-br-0.6)/0.35)
    if ta>0:
        text(o,"HOW MANY BALLS",W/2,250,96,(1,1,1,ta),shadow=ta>0.97); text(o,"UNTIL IT BREAKS?",W/2,360,90,(0.6,0.9,1,ta),shadow=ta>0.97)
    n=fr['n']
    pill(o,W/2-210,1660,420,100,50,(1,1,1,0.95)); text(o,f"BALLS: {n}",W/2,1730,58,(0.1,0.1,0.15,1),shadow=False)
    if rv>0:
        text(o,f"{D['nballs']} BALLS!",W/2,270,120,(0.6,0.9,1,rv),shadow=rv>0.97)
        text(o,"Did you guess right?",W/2,385,50,(1,1,1,rv),shadow=False)
    finalize(scene,ov,path,radius=10,strength=0.5)
def audio(D,out):
    import numpy as np, sfxlib as A, wave
    SR=A.SR; n=int(DUR*SR); buf=np.zeros(n)
    def lp(x,a):
        y=np.empty_like(x); s=0.0
        for _ in range(2):
            for i in range(len(x)): s+=a*(x[i]-s); y[i]=s
            x=y.copy()
        return y
    rng=np.random.default_rng(4); tt=np.arange(n)/SR
    # leises Prasseln, Dichte folgt der Ballrate bis zum Bruch
    br=D['broke'] if D['broke'] is not None else DUR
    pat=lp(rng.normal(0,1,n),0.05); pat/=np.abs(pat).max()
    dens=np.clip((tt-PRE)/2,0,1)*(tt<br+PRE)*(0.5+0.5*np.clip((tt-PRE)/br,0,1))
    buf+=pat*dens*0.04
    if D['broke'] is not None:
        crack=lp(A.sfx('rocks',k=1)[:int(0.5*SR)],0.2); A.place(buf,crack,D['broke']+PRE,0.18)
        A.place(buf,lp(A.sfx('ui/ding',k=0),0.3),D['broke']+PRE+1.0,0.1)
    f=int(0.6*SR); buf[-f:]*=np.linspace(1,0,f)
    x=np.clip(buf/(np.abs(buf).max()+1e-9)*0.5,-1,1); raw='/tmp/bruch_raw.wav'
    with wave.open(raw,'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',raw,'-af','loudnorm=I=-20:TP=-3:LRA=7','-ar','48000',out],check=True)
if __name__=='__main__':
    cmd=sys.argv[1]
    if cmd=='probe':
        D=simulate(1)
        for t,nb,f in D['peak'][::FPS*SUB]: print(round(t,1),nb,int(f))
    elif cmd=='sim':
        D=simulate(int(sys.argv[2]),float(sys.argv[3])); pickle.dump(D,open('/tmp/bruch.pkl','wb')); print('broke',D['broke'],'balls',D['nballs'],D['events'])
    elif cmd=='still':
        D=pickle.load(open('/tmp/bruch.pkl','rb'))
        for s in sys.argv[2:]: render(D,int(float(s)*FPS),f'/tmp/bstill_{s}.jpg')
    elif cmd=='frames':
        D=pickle.load(open('/tmp/bruch.pkl','rb')); os.makedirs('/tmp/bf',exist_ok=True)
        for i in range(int(sys.argv[2]),min(int(DUR*FPS),int(sys.argv[3]))): render(D,i,f'/tmp/bf/{i:04d}.jpg')
    elif cmd=='audio':
        D=pickle.load(open('/tmp/bruch.pkl','rb')); audio(D,'/tmp/bruch_audio.wav')
