"""Domino-Kettenreaktion 'WILL IT REACH THE GOLD?' – Format 1 der Tech-Rotation.
Echte Kettenmodell-Physik: jeder Stein ist ein Quader, der um seine vordere Unterkante kippt
(θ'' = 3g·sin(θ-α)/(2d)), stößt beim Kontaktwinkel den nächsten an (Drehimpuls-Übertrag) und lehnt
sich dann geometrisch exakt an ihn. Kurz vor dem Ziel ist eine Lücke: der Stoß reicht dort nur knapp.
  python3 domino.py sim | still t… | frames a b | audio
"""
import sys, os, math, random, pickle, subprocess
HERE=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0,os.path.join(HERE,'..','..','audio')); sys.path.insert(0,HERE)
from common import *
from r3d import *
FPS=30; DUR=17.0; SFPS=120; SLOW=0.25
Hd=10.0; Td=2.2; Wd=5.0; SP=5.6         # Höhe, Dicke, Breite, Abstand (cm)
GRAV=981.0; XFER=0.80; PUSH=50.0   # Schub des angelehnten Vorgängers (rad/s²)                  # Anteil des Drehimpulses, der beim Stoß übergeht
ALPHA=math.atan(Td/Hd); DIAG=math.hypot(Td,Hd)
GAP_FROM_END=7
def build_path():
    pts=[]; ang=0.0
    while True:
        r=26+ang*5.2
        if r>118: break
        pts.append((r*math.cos(ang),r*math.sin(ang))); ang+=0.02
    pts=pts[::-1]                      # außen beginnen, innen enden
    # gleichmäßig im Abstand SP abtasten
    out=[pts[0]]; acc=0.0
    for a,b in zip(pts,pts[1:]):
        d=math.dist(a,b); acc+=d
        if acc>=SP: out.append(b); acc=0.0
    return out
PATH=build_path(); ND=len(PATH)
GAP_I=ND-GAP_FROM_END                  # Stein vor der Lücke
def spacing(i):
    return GAP_S if i==GAP_I else SP
def theta_c(s): return math.asin(min(1,(s-Td)/Hd))
def lean_angle(s,tp):
    """Winkel des Steins, dessen Spitze auf der Rückseite des nächsten (Winkel tp) liegt."""
    lo,hi=0.0,math.pi/2
    for _ in range(25):
        th=(lo+hi)/2
        # Spitze relativ zum eigenen Drehpunkt
        x,y=Hd*math.sin(th),Hd*math.cos(th)
        # Abstand der Spitze zur Rückseitenlinie des nächsten (Drehpunkt bei x=s)
        bx,by=s-Td*math.cos(tp),Td*math.sin(tp); dx,dy=math.sin(tp),math.cos(tp)
        cross=(x-bx)*dy-(y-by)*dx       # >0: Spitze liegt hinter der Rückseite (noch nicht berührt)
        if cross<0: lo=th
        else: hi=th
    return lo
def run_chain(gap_s,tmax=15.5,dt=1/3000):
    global GAP_S; GAP_S=gap_s
    th=[0.0]*ND; om=[0.0]*ND; st=[0]*ND   # 0 steht, 1 fällt, 2 lehnt
    st[0]=1; om[0]=4.0; th[0]=0.05
    hits=[]; frames=[]; t=0.0; k=3*GRAV/(2*DIAG); nf=0
    act={0}
    while t<tmax:
        for i in sorted(act):
            lim=math.pi/2
            push=PUSH*math.cos(theta_c(spacing(i-1)))**2 if (i>0 and st[i-1]==2) else 0.0
            om[i]+=(k*math.sin(th[i]-ALPHA)+push)*dt; th[i]+=om[i]*dt
            if th[i]<0: th[i]=0; om[i]=0; st[i]=0; act.discard(i); continue
            if i<ND-1 and st[i+1]==0 and th[i]>=theta_c(spacing(i)):
                w=om[i]*XFER*math.cos(th[i]); om[i+1]=w; st[i+1]=1; st[i]=2; act.discard(i); act.add(i+1); hits.append((t,i+1,w))
            elif i==ND-1 and th[i]>=lim: th[i]=lim; om[i]=0; st[i]=3; act.discard(i); hits.append((t,ND,0))
        if t>=nf/SFPS:
            for i in range(ND-2,-1,-1):
                if st[i]==2: th[i]=max(th[i],lean_angle(spacing(i),th[i+1]))
            frames.append(list(th)); nf+=1
        t+=dt
    return dict(frames=frames,hits=hits,gap=gap_s)
def simulate():
    # Lücke so wählen, dass der Stoß gerade eben reicht (kleinster Abstand, bei dem es scheitert, minus ein Hauch)
    lo,hi=SP,Hd+Td
    for _ in range(24):
        m=(lo+hi)/2; D=run_chain(m,tmax=16,dt=1/3000)
        ok=any(h[1]==ND for h in D['hits'])
        if ok: lo=m
        else: hi=m
    gap=lo-2e-5
    D=run_chain(gap); D['gap']=gap; return D
CAM=Cam(eye=(-40,-250,150),target=(0,0,-12),fov=44,cy=H*0.52)
PAL=[hexc(h) for h in ['#ff4d6d','#ffb703','#3ddc97','#4cc9f0','#9b5de5','#f15bb5']]
def slow_window(D):
    hs={h[1]:h[0] for h in D['hits']}
    return hs.get(GAP_I,10)-0.15, hs.get(GAP_I+2,11)+0.1
def v2s(D,tv):
    s0,s1=slow_window(D)
    if tv<s0: return tv
    if tv<s0+(s1-s0)/SLOW: return s0+(tv-s0)*SLOW
    return s1+(tv-s0-(s1-s0)/SLOW)
def s2v(D,ts):
    s0,s1=slow_window(D)
    if ts<s0: return ts
    if ts<s1: return s0+(ts-s0)/SLOW
    return s0+(s1-s0)/SLOW+(ts-s1)
def ease(x): x=max(0,min(1,x)); return x*x*(3-2*x)
_TRACK=None
def cam_track(D):
    global _TRACK
    if _TRACK is not None: return _TRACK
    s0,_=slow_window(D); g=[h[0] for h in D['hits'] if h[1]==ND][0]
    v0=s2v(D,s0); vg=s2v(D,g)
    gx,gy=PATH[GAP_I]; tr=[]; tx,ty=0.0,0.0
    for i in range(int(DUR*FPS)):
        tv=i/FPS; t=v2s(D,tv); fr=D['frames'][min(int(round(t*SFPS)),len(D['frames'])-1)]
        f=sum(1 for v in fr if v>0.3); fx,fy=PATH[min(f,ND-1)]
        zin=ease((tv-(v0-1.0))/1.0)*(1-ease((tv-(vg+0.6))/1.2))
        wx,wy=(0.35*fx*(1-zin)+gx*0.6*zin, 0.35*fy*(1-zin)+gy*0.6*zin)
        if i==0: tx,ty=wx,wy
        tx+=(wx-tx)*0.08; ty+=(wy-ty)*0.08
        dist=0.78-0.26*zin
        tr.append((tx,ty,dist,zin))
    _TRACK=tr; return tr
def render(D,i,path):
    global CAM
    tx,ty,dist,zin=cam_track(D)[min(i,int(DUR*FPS)-1)]
    CAM=Cam(eye=(tx-40*dist,ty-250*dist*(1-0.45*zin),(150+110*zin)*dist),target=(tx,ty,-12*dist),fov=44,cy=H*(0.52-0.06*zin))
    tv=i/FPS; t=v2s(D,tv); fr=D['frames'][min(int(round(t*SFPS)),len(D['frames'])-1)]
    s0,s1=slow_window(D); slow=s0<=t<s1
    done=[h for h in D['hits'] if h[1]==ND]; tw=done[0][0] if done else 99
    gold_t=[h[0] for h in D['hits'] if h[1]==ND]
    scene,c=surf(); bg(c,(0.13,0.11,0.16),(0.03,0.03,0.05))
    c.set_line_width(1.2)
    for g in range(-180,181,20):
        for a,b in [((g,-180,0),(g,180,0)),((-180,g,0),(180,g,0))]:
            (x1,y1),_=CAM.proj(np.array(a));(x2,y2),_=CAM.proj(np.array(b))
            c.set_source_rgba(1,1,1,0.05); c.move_to(x1,y1); c.line_to(x2,y2); c.stroke()
    polys=[]
    for k in range(ND):
        x,y=PATH[k]; nx,ny=PATH[k+1] if k<ND-1 else (2*x-PATH[k-1][0],2*y-PATH[k-1][1])
        yaw=math.atan2(ny-y,nx-x); tilt=fr[k]
        Rd=rotz(yaw)@rot([0,1,0],tilt)
        piv=np.array([x,y,0])+rotz(yaw)@np.array([Td/2,0,0])
        center=piv+(Rd@np.array([-Td/2,0,Hd/2]))
        moving=0<tilt<1.2 and (k==ND-1 or fr[k+1]<0.02 or tilt<0.5)
        col=PAL[(k//18)%6]
        collect_box(polys,CAM,box_corners((Td,Wd,Hd),Rd,center),col,emit=0.25 if (moving and tilt>0.01) else 0)
    gl=ease((t-tw)/0.5)
    gcol=(1,0.8+0.15*gl,0.2+0.4*gl)
    collect_box(polys,CAM,box_corners((13,13,13),rotz(0.6),np.array([0,0,6.5])),gcol,emit=0.3+0.5*gl)
    draw_polys(c,polys,edge=(0,0,0,0.35))
    if gl>0:
        (gx,gy),_=CAM.proj(np.array([0,0,10.0]))
        for r_ in range(6):
            c.set_source_rgba(1,0.85,0.3,0.06*gl*(6-r_)/6); c.arc(gx,gy,40+30*r_+60*gl,0,6.3); c.fill()
    ov,o=overlay()
    fallen=sum(1 for v in fr if v>0.3)
    a=1-ease((t-tw-0.5)/0.5)
    text(o,"WILL IT REACH",W/2,250,96,(1,1,1,1)); text(o,"THE GOLD?",W/2,360,96,(1,0.82,0.25,1))
    a=1-ease((t-tw)/0.3)
    text(o,f"{fallen} / {ND}",W/2,1640,64,(1,1,1,0.9*a)); text(o,"FALLEN",W/2,1705,30,(1,1,1,0.55*a),shadow=False)
    # Lücke: kleiner Hinweis, wenn die Welle sich nähert
    hit_gap=[h for h in D['hits'] if h[1]==GAP_I+1]
    tg=hit_gap[0][0] if hit_gap else 99
    tgo=[h[0] for h in D['hits'] if h[1]==GAP_I][:1]
    if tgo and tgo[0]-0.6<t<tg+1.8 and t<tw:
        x,y=PATH[GAP_I]; (px,py),_=CAM.proj(np.array([x,y,Hd+8]))
        al=ease((t-tgo[0]+0.6)/0.4)
        o.set_source_rgba(1,1,1,0.85*al); o.set_line_width(4); o.move_to(px,py-110); o.line_to(px,py-40); o.stroke()
        o.move_to(px-14,py-58); o.line_to(px,py-38); o.line_to(px+14,py-58); o.stroke()
        text(o,"THE GAP",px,max(py-140,540),44,(1,1,1,al))
    if slow:
        sa=min(ease((t-s0)/0.08),ease((s1-t)/0.08))
        text(o,"SLOW-MO",W/2,470,40,(1,1,1,0.7*sa),shadow=False)
    if t>tw:
        b=ease((t-tw-0.4)/0.6)
        text(o,"IT MADE IT!",W/2,1560,104,(1,0.82,0.25,b),shadow=b>0.97)
        text(o,"Did you think it would?",W/2,1660,48,(1,1,1,0.85*b),shadow=False)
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
    clicks=[lp(A.sfx('ui/click',k=k)[:int(0.08*SR)],0.25) for k in range(2)]+[lp(A.sfx('impact/wood',k=0)[:int(0.12*SR)],0.2)]
    def pitch(x,f):
        idx=np.arange(0,len(x)-1,f); return np.interp(idx,np.arange(len(x)),x)
    rng=random.Random(1); last=-1
    for te,k,w in D['hits']:
        te=s2v(D,te)
        if te>=DUR: continue
        if k==ND: continue
        if te-last<0.025 and k not in (GAP_I+1,GAP_I+2): continue
        last=te; A.place(buf,pitch(clicks[k%3],rng.uniform(0.9,1.15)),te,0.05 if k!=GAP_I+1 else 0.03)
    g=[h[0] for h in D['hits'] if h[1]==ND]
    if g: A.place(buf,lp(A.sfx('ui/ding',k=0),0.3),s2v(D,g[0]),0.14)
    f=int(0.6*SR); buf[-f:]*=np.linspace(1,0,f)
    x=np.clip(buf/(np.abs(buf).max()+1e-9)*0.5,-1,1); raw='/tmp/domino_raw.wav'
    with wave.open(raw,'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',raw,'-af','loudnorm=I=-20:TP=-3:LRA=7','-ar','48000',out],check=True)
if __name__=='__main__':
    cmd=sys.argv[1]
    if cmd=='sim':
        D=simulate(); pickle.dump(D,open('/tmp/domino.pkl','wb'))
        hs=D['hits']; print('ND',ND,'gap',round(D['gap'],3),'hits',len(hs))
        for h in hs:
            if h[1] in (1,ND//2,GAP_I,GAP_I+1,GAP_I+2,ND): print(' t=%.2f stein %d w=%.2f'%h)
    elif cmd=='still':
        D=pickle.load(open('/tmp/domino.pkl','rb'))
        for s in sys.argv[2:]: render(D,int(float(s)*FPS),f'/tmp/dstill_{s}.jpg')
    elif cmd=='frames':
        D=pickle.load(open('/tmp/domino.pkl','rb')); os.makedirs('/tmp/df',exist_ok=True)
        for i in range(int(sys.argv[2]),min(int(DUR*FPS),int(sys.argv[3]))): render(D,i,f'/tmp/df/{i:04d}.jpg')
    elif cmd=='audio':
        D=pickle.load(open('/tmp/domino.pkl','rb')); audio(D,'/tmp/domino_audio.wav')
