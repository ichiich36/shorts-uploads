"""Ecken-Schleifer 'EVERY HIT CUTS A CORNER' – Format 7 der Tech-Rotation.
Ein Quadrat fliegt ohne Schwerkraft in einer Box (pymunk). Bei jedem Wandtreffer wird genau die Ecke
abgeschnitten, die getroffen hat; das abgeschnittene Dreieck fliegt als Splitter weg.
Wann ist es rund? Zähler läuft mit.
  python3 ecken.py scan | sim SEED | still t… | frames a b | audio
"""
import sys, os, math, random, pickle, subprocess
HERE=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0,os.path.join(HERE,'..','..','audio')); sys.path.insert(0,HERE)
from common import *
import pymunk
FPS=30; DUR=17.0; SUB=8; PRE=1.0
BX0,BY0,BX1,BY1=80,520,1000,1470
DONE_R=1.06; R0=150; SPEED=1250; CUT=0.45; MINEDGE=7.0
def centroid(v):
    A=cx=cy=0.0
    for i in range(len(v)):
        x0,y0=v[i]; x1,y1=v[(i+1)%len(v)]; cr=x0*y1-x1*y0; A+=cr; cx+=(x0+x1)*cr; cy+=(y0+y1)*cr
    return cx/(3*A),cy/(3*A)
def roundness(v):
    cx,cy=centroid(v); rmax=max(math.hypot(x-cx,y-cy) for x,y in v); rin=1e9
    for i in range(len(v)):
        (x0,y0),(x1,y1)=v[i],v[(i+1)%len(v)]; ex,ey=x1-x0,y1-y0; L=math.hypot(ex,ey)
        if L<1e-9: continue
        rin=min(rin,abs((x0-cx)*ey-(y0-cy)*ex)/L)
    return rmax/rin
def centered(v):
    cx,cy=centroid(v); return [(x-cx,y-cy) for x,y in v],(cx,cy)
def simulate(seed):
    rng=random.Random(seed)
    sp=pymunk.Space(); sp.gravity=(0,0); sp.iterations=20
    for a,b in [((BX0,BY0),(BX1,BY0)),((BX1,BY0),(BX1,BY1)),((BX1,BY1),(BX0,BY1)),((BX0,BY1),(BX0,BY0))]:
        s=pymunk.Segment(sp.static_body,a,b,4); s.elasticity=1.0; s.friction=0.25; s.collision_type=2; sp.add(s)
    verts=[(-R0,-R0),(R0,-R0),(R0,R0),(-R0,R0)]
    body=pymunk.Body(1,pymunk.moment_for_poly(1,verts)); body.position=((BX0+BX1)/2,(BY0+BY1)/2)
    ang=rng.uniform(0,2*math.pi); body.velocity=(SPEED*math.cos(ang),SPEED*math.sin(ang)); body.angular_velocity=rng.uniform(-3,3)
    shape=pymunk.Poly(body,verts); shape.elasticity=1.0; shape.friction=0.25; shape.collision_type=1; sp.add(body,shape)
    st=dict(shape=shape,verts=verts,pending=None,done=None); hits=[]; shards=[]; t=[0.0]
    def post(arb,space,data):
        if not arb.is_first_contact or st['pending'] is not None or st['done'] is not None: return
        p=arb.contact_point_set.points[0].point_a
        st['pending']=body.world_to_local(p)
    sp.on_collision(1,2,post_solve=post)
    frames=[]
    for step in range(int((DUR-PRE)*FPS*SUB)):
        t[0]=step/(FPS*SUB); sp.step(1/(FPS*SUB))
        if st['pending'] is not None:
            lp=st['pending']; st['pending']=None; v=st['verts']; n=len(v)
            k=min(range(n),key=lambda i:(v[i][0]-lp.x)**2+(v[i][1]-lp.y)**2)
            L_=math.hypot(lp.x,lp.y); hx,hy=lp.x/L_,lp.y/L_
            cand=[q for q in range(n) if (v[q][0]*hx+v[q][1]*hy)/max(1e-9,math.hypot(*v[q]))>math.cos(math.radians(35))] or [k]
            k=max(cand,key=lambda q:math.hypot(*v[q])); b=v[k]; rv_=math.hypot(*b); nx,ny=b[0]/rv_,b[1]/rv_
            rin=rv_/roundness(v); lim=rv_-max(1.5,CUT*(rv_-rin))
            def side(p): return p[0]*nx+p[1]*ny-lim
            nv=[]; cut=[]
            for q in range(n):
                P=v[q]; Q=v[(q+1)%n]; sP=side(P); sQ=side(Q)
                if sP<=0: nv.append(P)
                else: cut.append(P)
                if (sP<=0)!=(sQ<=0):
                    u=sP/(sP-sQ); X=(P[0]+(Q[0]-P[0])*u,P[1]+(Q[1]-P[1])*u); nv.append(X); cut.append(X)
            if len(cut)>=3 and min(math.dist(nv[q],nv[(q+1)%len(nv)]) for q in range(len(nv)))>1.5:
                tri=cut; tc=(sum(p[0] for p in tri)/len(tri),sum(p[1] for p in tri)/len(tri))
                wpos=body.local_to_world(tc)
                rel=[(x-tc[0],y-tc[1]) for x,y in tri]
                try:
                    sb=pymunk.Body(0.05,pymunk.moment_for_poly(0.05,rel))
                    sb.position=wpos; sb.angle=body.angle
                    outw=(wpos-body.position).normalized()
                    sb.velocity=body.velocity*0.3+outw*rng.uniform(250,450)+(rng.uniform(-80,80),rng.uniform(-80,80)); sb.angular_velocity=rng.uniform(-10,10)
                    ss=pymunk.Poly(sb,rel); ss.elasticity=0.5; ss.friction=0.4; ss.filter=pymunk.ShapeFilter(group=7)
                    sp.add(sb,ss); shards.append((sb,tri,tc,t[0]))
                except Exception: pass
                # Körper neu: Schwerpunkt neu zentrieren, Geschwindigkeit halten
                cv,(cx,cy)=centered(nv); vel=body.velocity; av=body.angular_velocity
                newpos=body.local_to_world((cx,cy))
                sp.remove(st['shape']); body.position=newpos
                body.moment=pymunk.moment_for_poly(1,cv)
                shp=pymunk.Poly(body,cv); shp.elasticity=1.0; shp.friction=0.25; shp.collision_type=1; shp.filter=pymunk.ShapeFilter(group=7); sp.add(shp)
                body.velocity=vel; body.angular_velocity=av
                st['shape']=shp; st['verts']=cv; hits.append((t[0],len(cv),roundness(cv)))
                if roundness(cv)<DONE_R and st['done'] is None: st['done']=t[0]
        # Tempo konstant halten (keine Reibungsverluste über die Zeit)
        sv=body.velocity.length
        if sv>1: body.velocity=body.velocity*(SPEED/sv)
        for sb,_,_,_ in shards: sb.velocity=sb.velocity*0.996; sb.angular_velocity*=0.996
        if step%SUB==0:
            frames.append(dict(pos=(body.position.x,body.position.y),ang=body.angle,verts=list(st['verts']),
                shards=[(sb.position.x,sb.position.y,sb.angle,[(x-tc[0],y-tc[1]) for x,y in tri],t0) for sb,tri,tc,t0 in shards]))
    return dict(frames=frames,hits=hits,done=st['done'],seed=seed)
def ease(x): x=max(0,min(1,x)); return x*x*(3-2*x)
def hsv(h,s,v):
    import colorsys; return colorsys.hsv_to_rgb(h%1,s,v)
def render(D,i,path):
    ts=i/FPS-PRE; fr=D['frames'][min(max(0,int(round(ts*FPS))),len(D['frames'])-1)]
    done=D['done'] if D['done'] is not None else 99
    nh=len([h for h in D['hits'] if h[0]<=ts]); nv=len(fr['verts'])
    rv=ease((ts-done-0.5)/0.6)
    scene,c=surf(); bg(c,(0.03,0.07,0.08),(0.01,0.02,0.03))
    c.set_source_rgba(0.3,1,0.85,1); c.set_line_width(8); c.rectangle(BX0,BY0,BX1-BX0,BY1-BY0); c.stroke()
    for x,y,a,poly,t0 in fr['shards']:
        al=max(0.25,1-(ts-t0)/6)
        c.save(); c.translate(x,y); c.rotate(a); c.move_to(*poly[0]); [c.line_to(*q) for q in poly[1:]]; c.close_path()
        c.set_source_rgba(1,0.85,0.3,al); c.fill(); c.restore()
    x,y=fr['pos']; col=hsv(0.5-0.5*min(1,nh/32),0.75,1.0)
    c.save(); c.translate(x,y); c.rotate(fr['ang'])
    v=fr['verts']; c.move_to(*v[0]); [c.line_to(*q) for q in v[1:]]; c.close_path()
    c.set_source_rgba(*col,0.85); c.fill_preserve(); c.set_source_rgba(1,1,1,1); c.set_line_width(5); c.set_line_join(cairo.LINE_JOIN_ROUND); c.stroke()
    c.restore()
    # Treffer-Blitz
    last=[h for h in D['hits'] if 0<=ts-h[0]<0.15]
    if last:
        c.set_source_rgba(1,1,1,0.07*(1-(ts-last[-1][0])/0.15)); c.rectangle(BX0,BY0,BX1-BX0,BY1-BY0); c.fill()
    ov,o=overlay()
    ta=1-ease((ts-done-0.2)/0.35)
    if ta>0:
        text(o,"EVERY HIT CUTS",W/2,250,96,(1,1,1,ta),shadow=ta>0.97); text(o,"A CORNER",W/2,360,96,(0.3,1,0.85,ta),shadow=ta>0.97)
    text(o,f"HITS {nh}",W/2-220,1580,56,(1,1,1,0.95)); text(o,f"CORNERS {nv}",W/2+200,1580,56,(0.3,1,0.85,0.95))
    if ts<0:
        text(o,"When does it become a circle?",W/2,1690,46,(1,1,1,0.8),shadow=False)
    if rv>0:
        text(o,"IT'S A CIRCLE!",W/2,270,110,(0.3,1,0.85,rv),shadow=rv>0.97)
        text(o,f"after {len([h for h in D['hits'] if h[0]<=done])} hits",W/2,385,56,(1,1,1,rv),shadow=False)
    finalize(scene,ov,path,radius=14,strength=0.7)
def audio(D,out):
    import numpy as np, sfxlib as A, wave
    SR=A.SR; n=int(DUR*SR); buf=np.zeros(n)
    def lp(x,a):
        y=np.empty_like(x); s=0.0
        for _ in range(2):
            for i in range(len(x)): s+=a*(x[i]-s); y[i]=s
            x=y.copy()
        return y
    def pitch(x,f):
        idx=np.arange(0,len(x)-1,f); return np.interp(idx,np.arange(len(x)),x)
    tick=lp(A.sfx('impact/metal',k=1)[:int(0.25*SR)],0.12)
    chip=lp(A.sfx('rocks',k=0)[:int(0.15*SR)],0.2)
    done=D['done'] if D['done'] is not None else 99
    for k,(te,nv,r) in enumerate(D['hits']):
        if te>done+0.01: break
        A.place(buf,pitch(tick,1.0+0.012*k),te+PRE,0.07); A.place(buf,chip,te+PRE,0.03)
    if D['done'] is not None: A.place(buf,lp(A.sfx('ui/ding',k=2),0.3),D['done']+PRE+0.4,0.13)
    f=int(0.6*SR); buf[-f:]*=np.linspace(1,0,f)
    x=np.clip(buf/(np.abs(buf).max()+1e-9)*0.5,-1,1); raw='/tmp/ecken_raw.wav'
    with wave.open(raw,'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',raw,'-af','loudnorm=I=-20:TP=-3:LRA=7','-ar','48000',out],check=True)
if __name__=='__main__':
    cmd=sys.argv[1]
    if cmd=='scan':
        for s in range(1,13):
            D=simulate(s); print(s,'hits',len(D['hits']),'done',D['done'] and round(D['done'],1),'verts',D['hits'][-1][1] if D['hits'] else 4,'round',round(D['hits'][-1][2],3) if D['hits'] else 0)
    elif cmd=='sim':
        D=simulate(int(sys.argv[2])); pickle.dump(D,open('/tmp/ecken.pkl','wb')); print('hits',len(D['hits']),'done',D['done'])
    elif cmd=='still':
        D=pickle.load(open('/tmp/ecken.pkl','rb'))
        for s in sys.argv[2:]: render(D,int(float(s)*FPS),f'/tmp/estill_{s}.jpg')
    elif cmd=='frames':
        D=pickle.load(open('/tmp/ecken.pkl','rb')); os.makedirs('/tmp/ef',exist_ok=True)
        for i in range(int(sys.argv[2]),min(int(DUR*FPS),int(sys.argv[3]))): render(D,i,f'/tmp/ef/{i:04d}.jpg')
    elif cmd=='audio':
        D=pickle.load(open('/tmp/ecken.pkl','rb')); audio(D,'/tmp/ecken_audio.wav')
