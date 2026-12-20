"""Laser-Labyrinth 'WHICH GEM LIGHTS UP?' – Format 8 der Tech-Rotation.
Ein Laser wird von drehenden Spiegeln gelenkt (echte Reflexion, Einfallswinkel = Ausfallswinkel).
Die Spiegel drehen sich, rasten nacheinander ein; der letzte bremst langsam ab – wo landet der Strahl?
  python3 laser.py search | still t… | frames a b | audio
"""
import sys, os, math, random, pickle, subprocess, json
HERE=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0,os.path.join(HERE,'..','..','audio')); sys.path.insert(0,HERE)
from common import *
import numpy as np
FPS=30; DUR=16.0
BX0,BY0,BX1,BY1=70,520,1010,1480
ML=58; GR=40
MPOS=[(300,600),(560,640),(820,760),(240,900),(520,980),(800,1100),(320,1240),(640,1340)]
GEMS=[((930,590),'#ff4d6d','A'),((150,1110),'#ffd166','B'),((930,1400),'#06d6a0','C'),((470,1420),'#4cc9f0','D')]
SRC=np.array([BX0+20.0,600.0]); SDIR=np.array([1.0,0.0])
T_SPIN=2.0
def lock_times(): return [4.2+0.55*k for k in range(len(MPOS)-1)]+[4.2+0.55*(len(MPOS)-1)+2.2]
def decel(k): return 2.6 if k==len(MPOS)-1 else 0.7
def angle(P,k,t):
    af,w=P['af'][k],P['w'][k]; T=lock_times()[k]; D=decel(k)
    t=max(t,T_SPIN)
    if t>=T: return af
    if t>=T-D: return af+w*(T-t)**2/(2*D)
    return af+w*D/2+w*(T-D-t)
def seg(m):
    (x,y),a=m; e=np.array([math.cos(a),math.sin(a)])*ML; c=np.array([x,y],float); return c-e,c+e
def trace(mirrors,maxb=14):
    p=SRC.copy(); d=SDIR.copy(); pts=[p.copy()]; hit=None; near=[]
    for _ in range(maxb):
        best=(1e9,None,None)
        for m in mirrors:
            a,b=seg(m); e=b-a; M=np.array([d,-e]).T
            if abs(np.linalg.det(M))<1e-9: continue
            t,u=np.linalg.solve(M,a-p)
            if t>1e-3 and 0<=u<=1 and t<best[0]: best=(t,'m',(a,b))
        for gi,g in enumerate(GEMS):
            q=np.array(g[0],float); f=p-q; B=np.dot(f,d); C=np.dot(f,f)-GR**2; disc=B*B-C
            if disc>0:
                t=-B-math.sqrt(disc)
                if t>1e-3 and t<best[0]: best=(t,'g',gi)
        for t in [(BX0-p[0])/d[0] if d[0] else -1,(BX1-p[0])/d[0] if d[0] else -1,(BY0-p[1])/d[1] if d[1] else -1,(BY1-p[1])/d[1] if d[1] else -1]:
            if t>1e-3 and t<best[0]: best=(t,'w',None)
        t,kind,obj=best; q=p+d*t
        for gi,g in enumerate(GEMS):   # Abstand der Strecke p→q zu jedem Edelstein
            c=np.array(g[0],float); u=np.clip(np.dot(c-p,q-p)/max(1e-9,np.dot(q-p,q-p)),0,1); near.append((np.linalg.norm(p+u*(q-p)-c),gi))
        p=q; pts.append(p.copy())
        if kind=='m':
            a,b=obj; e=(b-a)/np.linalg.norm(b-a); n=np.array([-e[1],e[0]]); d=d-2*np.dot(d,n)*n
        else:
            if kind=='g': hit=obj
            break
    return pts,hit,near
def mirrors_at(P,t): return [(MPOS[k],angle(P,k,t)) for k in range(len(MPOS))]
def design(seq,gi,rest):
    """Spiegelwinkel so setzen, dass der Strahl über die Spiegel in seq zum Edelstein gi läuft."""
    af=list(rest); route=[tuple(SRC)]+[MPOS[k] for k in seq]+[GEMS[gi][0]]
    for j,k in enumerate(seq):
        a=np.array(route[j],float); b=np.array(route[j+1],float); n2=np.array(route[j+2],float)
        din=(b-a)/np.linalg.norm(b-a); dout=(n2-b)/np.linalg.norm(n2-b)
        nrm=dout-din
        if np.linalg.norm(nrm)<1e-6: return None
        nrm/=np.linalg.norm(nrm); af[k]=(math.atan2(nrm[1],nrm[0])+math.pi/2)%math.pi
    return af
def search(n=6000):
    rng=random.Random(20); best=None
    for it in range(n):
        L=rng.randint(4,7); seq=[0]+rng.sample(range(1,len(MPOS)),L-1); gi=rng.randrange(4)
        rest=[rng.uniform(0,math.pi) for _ in MPOS]
        af=design(seq,gi,rest)
        if af is None: continue
        P=dict(af=af,w=[rng.choice([-1,1])*rng.uniform(2.2,3.4) for _ in MPOS])
        pts,hit,near=trace(mirrors_at(P,99))
        if hit!=gi or len(pts)-2!=L: continue
        nb=L
        miss=min([d for d,g in near if g!=hit]+[999])
        T=lock_times()[-1]; seen=[]
        for s in np.linspace(T-2.6,T,50):
            _,h,_=trace(mirrors_at(P,s))
            if h is not None and (not seen or seen[-1]!=h): seen.append(h)
        score=nb*1.0+(3 if 50<miss<80 else 0)+1.5*min(4,len(set(seen)))+(2 if len(seen)>=3 else 0)
        if best is None or score>best[0]: best=(score,P,hit,nb,miss,seen)
    return best
def ease(x): x=max(0,min(1,x)); return x*x*(3-2*x)
def gem_path(c,x,y,s=1.0):
    c.move_to(x,y-42*s); c.line_to(x+36*s,y-10*s); c.line_to(x+22*s,y+38*s); c.line_to(x-22*s,y+38*s); c.line_to(x-36*s,y-10*s); c.close_path()
def render(P,i,path):
    t=i/FPS; TL=lock_times()[-1]
    M=mirrors_at(P,t); on=t>=1.0
    pts,hit,_=trace(M)
    final=t>=TL; rv=ease((t-TL-0.5)/0.6)
    scene,c=surf(); bg(c,(0.05,0.02,0.08),(0.01,0.0,0.02))
    for x in range(BX0,BX1+1,60):
        for y in range(BY0,BY1+1,60):
            c.set_source_rgba(1,1,1,0.07); c.arc(x,y,2,0,6.3); c.fill()
    c.set_source_rgba(0.6,0.4,1,0.6); c.set_line_width(4); c.rectangle(BX0,BY0,BX1-BX0,BY1-BY0); c.stroke()
    if on:
        fl=ease((t-1.0)/0.25)
        for w,a in [(26,0.12),(13,0.3),(5,1)]:
            if w>5: c.set_source_rgba(1,0.2,0.35,a*fl)
            else: c.set_source_rgba(1,0.85,0.9,fl)
            c.set_line_width(w); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND)
            c.move_to(*pts[0]); [c.line_to(*q) for q in pts[1:]]; c.stroke()
        for q in pts[1:-1]:
            c.set_source_rgba(1,0.6,0.7,0.35*fl); c.arc(*q,16,0,6.3); c.fill()
    locks=lock_times()
    for k,m in enumerate(M):
        a,b=seg(m); locked=t>=locks[k]
        c.set_source_rgba(0.75,0.8,1,1) if locked else c.set_source_rgba(0.55,0.6,0.85,1)
        c.set_line_width(10); c.set_line_cap(cairo.LINE_CAP_ROUND); c.move_to(*a); c.line_to(*b); c.stroke()
        c.set_source_rgba(0.3,0.3,0.45,1); c.arc(*m[0],9,0,6.3); c.fill()
        if locked:
            fa=1-ease((t-locks[k])/0.5)
            if fa>0: c.set_source_rgba(1,1,1,0.5*fa); c.set_line_width(3); c.arc(*m[0],ML+12+20*(1-fa),0,6.3); c.stroke()
    pill(c,BX0-40,570,90,60,14,(0.35,0.35,0.5,1)); c.set_source_rgba(1,0.3,0.4,1); c.arc(BX0+40,600,9,0,6.3); c.fill()
    for gi,((x,y),col,lab) in enumerate(GEMS):
        cc=hexc(col); lit=(hit==gi and on)
        glow=(1.0 if final else 0.55) if lit else 0.0
        if glow>0:
            for r_ in range(5): c.set_source_rgba(*cc[:3],0.07*glow*(5-r_)); c.arc(x,y,48+16*r_+(30*rv if final else 0),0,6.3); c.fill()
        gem_path(c,x,y); c.set_source_rgba(*cc[:3],0.35+0.65*glow); c.fill_preserve()
        c.set_source_rgba(1,1,1,0.3+0.6*glow); c.set_line_width(3); c.stroke()
    ov,o=overlay()
    for gi,((x,y),col,lab) in enumerate(GEMS):
        cc=hexc(col); dx=-80 if x>800 else (80 if x<200 else 0); dy=0 if dx else 0
        if dx==0: text(o,lab,x,y-70,42,(*cc[:3],1),shadow=False)
        else: text(o,lab,x+dx,y+14,42,(*cc[:3],1),shadow=False)
    al=1-rv
    text(o,"WHICH GEM",W/2,250,100,(1,1,1,al)); text(o,"LIGHTS UP?",W/2,365,100,(1,1,1,al))
    if T_SPIN<=t<TL:
        n=sum(1 for L in locks if t>=L)
        text(o,f"MIRRORS LOCKED  {n} / {len(MPOS)}",W/2,1600,40,(1,1,1,0.7),shadow=False)
    if rv>0:
        (x,y),col,lab=GEMS[hit]; cc=hexc(col)
        o.set_source_rgba(0.02,0.0,0.04,0.55*rv); o.rectangle(0,0,W,H); o.fill()
        gem_path(o,W/2,330,2.4); o.set_source_rgba(*cc[:3],rv); o.fill_preserve(); o.set_source_rgba(1,1,1,0.9*rv); o.set_line_width(5); o.stroke()
        text(o,f"GEM {lab}!",W/2,1620,110,(*cc[:3],rv))
        text(o,"Did you guess right?",W/2,1720,48,(1,1,1,0.9*rv),shadow=False)
    finalize(scene,ov,path,radius=14,strength=0.8)
def audio(P,out):
    import sfxlib as A, wave
    SR=A.SR; n=int(DUR*SR); buf=np.zeros(n)
    def lp(x,a):
        y=np.empty_like(x); s=0.0
        for _ in range(2):
            for i in range(len(x)): s+=a*(x[i]-s); y[i]=s
            x=y.copy()
        return y
    rng=np.random.default_rng(3); tt=np.arange(n)/SR
    hum=lp(rng.normal(0,1,n),0.006); hum/=np.abs(hum).max()
    env=np.clip((tt-1.0)/0.3,0,1)*(1-0.5*np.clip((tt-lock_times()[-1]-1)/2,0,1))
    buf+=hum*env*0.05
    click=lp(A.sfx('ui/click',k=0)[:int(0.08*SR)],0.2)
    for L in lock_times()[:-1]: A.place(buf,click,L,0.06)
    A.place(buf,lp(A.sfx('ui/click',k=1)[:int(0.1*SR)],0.2),lock_times()[-1],0.08)
    A.place(buf,lp(A.sfx('ui/ding',k=1),0.25),lock_times()[-1]+0.05,0.14)
    f=int(0.6*SR); buf[-f:]*=np.linspace(1,0,f)
    x=np.clip(buf/(np.abs(buf).max()+1e-9)*0.5,-1,1); raw='/tmp/laser_raw.wav'
    with wave.open(raw,'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',raw,'-af','loudnorm=I=-20:TP=-3:LRA=7','-ar','48000',out],check=True)
if __name__=='__main__':
    cmd=sys.argv[1]
    if cmd=='search':
        b=search(int(sys.argv[2]) if len(sys.argv)>2 else 3000); sc,P,hit,nb,miss,seen=b
        print('score',round(sc,1),'hit',GEMS[hit][2],'bounces',nb,'miss',round(miss),'sweep',[GEMS[s][2] for s in seen])
        pickle.dump(P,open('/tmp/laser.pkl','wb'))
    elif cmd=='still':
        P=pickle.load(open('/tmp/laser.pkl','rb'))
        for s in sys.argv[2:]: render(P,int(float(s)*FPS),f'/tmp/lstill_{s}.jpg')
    elif cmd=='frames':
        P=pickle.load(open('/tmp/laser.pkl','rb')); os.makedirs('/tmp/lf',exist_ok=True)
        for i in range(int(sys.argv[2]),min(int(DUR*FPS),int(sys.argv[3]))): render(P,i,f'/tmp/lf/{i:04d}.jpg')
    elif cmd=='audio':
        P=pickle.load(open('/tmp/laser.pkl','rb')); audio(P,'/tmp/laser_audio.wav')
