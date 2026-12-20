"""Turm-Abriss 'HOW MANY HITS TO FALL?' – Format 4 der Tech-Rotation.
Turm aus Holz, Glas und Stein (pymunk), eine Abrissbirne am Seil schwingt immer wieder dagegen.
Glas zerspringt bei starkem Stoß, Holz und Stein fliegen. Zähler zählt die Treffer bis der Turm fällt.
  python3 turm.py scan | sim SEED | still t… | frames a b | audio
"""
import sys, os, math, random, pickle, subprocess
HERE=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0,os.path.join(HERE,'..','..','audio')); sys.path.insert(0,HERE)
from common import *
import pymunk
FPS=30; DUR=17.0; SUB=8
G=1450; BW,BH=92,38; ROWS=15; CX=660; NW=4
MATS={'wood':((0.78,0.55,0.32),1.0,None),'glass':((0.55,0.85,1.0),0.6,2600.0),'stone':((0.62,0.62,0.66),2.2,None)}
PIV=(CX-170,700); ROPE=560; BR=62; BM=8.0; PRE=1.0
def layout(seed):
    rng=random.Random(seed); out=[]
    pattern=['stone','stone','wood','glass','wood','glass','wood','wood','glass','stone','wood','glass','wood','glass','glass']
    for row in range(ROWS):
        mat=pattern[row]; n=NW if row%2==0 else NW-1
        for k in range(n): out.append((CX+(k-(n-1)/2)*BW, G-BH/2-row*BH, mat))
    return out
H0=ROWS*BH
def simulate(seed, amp=62, gscale=2200):
    rng=random.Random(seed)
    sp=pymunk.Space(); sp.gravity=(0,gscale); sp.iterations=30
    gr=pymunk.Segment(sp.static_body,(-600,G+5),(1700,G+5),5); gr.friction=0.9; sp.add(gr)
    blocks=[]
    for x,y,mat in layout(seed):
        m=MATS[mat][1]
        b=pymunk.Body(m,pymunk.moment_for_box(m,(BW-2,BH))); b.position=(x,y)
        s=pymunk.Poly.create_box(b,(BW-2,BH),1); s.friction=0.75; s.elasticity=0.05; s.collision_type=3
        sp.add(b,s); blocks.append(dict(b=b,s=s,mat=mat,alive=True))
    ball=pymunk.Body(BM,pymunk.moment_for_circle(BM,0,BR)); a0=math.radians(-amp)
    ball.position=(PIV[0]+ROPE*math.sin(a0),PIV[1]+ROPE*math.cos(a0))
    bs=pymunk.Circle(ball,BR); bs.friction=0.4; bs.elasticity=0.2; bs.collision_type=1; sp.add(ball,bs)
    sp.add(pymunk.PinJoint(sp.static_body,ball,PIV,(0,0)))
    shards=[]; events=[]; hits=[]; t=[0.0]; state=dict(swing_hit=False)
    def ball_block(arb,space,data):
        imp=arb.total_impulse.length
        if arb.is_first_contact and imp>150:
            if not state['swing_hit'] and (not hits or t[0]-hits[-1]>0.8): state['swing_hit']=True; hits.append(t[0])
            events.append((t[0],'hit',imp))
    def block_any(arb,space,data):
        imp=arb.total_impulse.length
        if arb.is_first_contact and imp>260: events.append((t[0],'knock',imp))
        for s in arb.shapes:
            for bl in blocks:
                if bl['s'] is s and bl['alive'] and MATS[bl['mat']][2] and imp>MATS[bl['mat']][2]:
                    bl['pending']=True
    sp.on_collision(3,3,post_solve=block_any); sp.on_collision(1,3,post_solve=lambda a,s_,d:(ball_block(a,s_,d),block_any(a,s_,d)))
    frames=[]; fell=None; prev_vx=0.0
    for step in range(int(DUR*FPS*SUB)):
        t[0]=step/(FPS*SUB); sp.step(1/(FPS*SUB))
        # Glas zerspringt
        for bl in blocks:
            if bl.get('pending') and bl['alive']:
                bl['alive']=False; bl['pending']=False; b=bl['b']; sp.remove(b,bl['s']); events.append((t[0],'glass',0))
                for k in range(6):
                    sb=pymunk.Body(0.08,pymunk.moment_for_box(0.08,(16,10))); off=pymunk.Vec2d(rng.uniform(-36,36),rng.uniform(-12,12)).rotated(b.angle)
                    sb.position=b.position+off; sb.velocity=b.velocity+(rng.uniform(-260,260),rng.uniform(-320,60)); sb.angular_velocity=rng.uniform(-12,12)
                    ss=pymunk.Poly.create_box(sb,(rng.uniform(10,20),rng.uniform(6,12))); ss.friction=0.6; ss.filter=pymunk.ShapeFilter(group=9); sp.add(sb,ss); shards.append(sb)
        # Kran zieht die Birne am hinteren Umkehrpunkt wieder auf die gleiche Auslenkung
        vx=ball.velocity.x
        if prev_vx<0<=vx or (prev_vx<0 and abs(vx)<1e-6):
            rel=ball.position-PIV; ang=math.atan2(rel.x,rel.y)
            if ang<0:
                state['swing_hit']=False
                need=math.sqrt(max(0,2*gscale*ROPE*(math.cos(ang)-math.cos(math.radians(-amp)))))
                tang=pymunk.Vec2d(math.cos(ang),-math.sin(ang))
                ball.velocity=tang*need
        prev_vx=ball.velocity.x
        topy=[bl['b'].position.y for bl in blocks[-(2*NW-1):] if bl['alive']]
        top=sum(topy)/len(topy) if topy else G
        if fell is None and top>G-H0+BH/2+0.45*H0: fell=t[0]
        
        if step%SUB==0:
            frames.append(dict(ball=(ball.position.x,ball.position.y),
                blocks=[(bl['b'].position.x,bl['b'].position.y,bl['b'].angle,bl['mat'],bl['alive']) for bl in blocks],
                shards=[(s.position.x,s.position.y,s.angle) for s in shards]))
    nh=len([h for h in hits if fell is None or h<=fell+0.05])
    return dict(frames=frames,events=events,hits=hits,fell=fell,nhits=nh,seed=seed)
def ease(x): x=max(0,min(1,x)); return x*x*(3-2*x)
def render(D,i,path):
    fr=D['frames'][min(max(0,i-int(PRE*FPS)),len(D['frames'])-1)]; t=max(0,i/FPS-PRE); fell=D['fell'] or 99
    nh=len([h for h in D['hits'] if h<=t and h<=fell+0.05])
    scene,c=surf(); bg(c,(0.16,0.2,0.3),(0.05,0.06,0.09))
    c.set_source_rgba(0.12,0.12,0.15,1); c.rectangle(0,G,W,H-G); c.fill()
    c.set_source_rgba(1,1,1,0.15); c.rectangle(0,G,W,3); c.fill()
    # Kran-Ausleger
    c.set_source_rgba(0.95,0.75,0.2,1); c.rectangle(-20,PIV[1]-24,PIV[0]+60,22); c.fill()
    c.set_source_rgba(0.2,0.2,0.25,1); c.arc(*PIV,10,0,6.3); c.fill()
    bx,by=fr['ball']
    c.set_source_rgba(0.75,0.75,0.8,1); c.set_line_width(6); c.move_to(*PIV); c.line_to(bx,by); c.stroke()
    for x,y,a,mat,alive in fr['blocks']:
        if not alive: continue
        col=MATS[mat][0]
        c.save(); c.translate(x,y); c.rotate(a)
        al=0.6 if mat=='glass' else 1
        c.rectangle(-BW/2+1,-BH/2,BW-2,BH); c.set_source_rgba(*col,al); c.fill_preserve()
        c.set_source_rgba(0,0,0,0.35); c.set_line_width(2); c.stroke()
        if mat=='wood':
            c.set_source_rgba(0.5,0.32,0.15,0.5); c.set_line_width(1.5)
            for yy in (-8,2,10): c.move_to(-BW/2+6,yy); c.line_to(BW/2-6,yy); c.stroke()
        if mat=='glass':
            c.set_source_rgba(1,1,1,0.6); c.set_line_width(3); c.move_to(-BW/2+8,-BH/2+6); c.line_to(-BW/2+28,-BH/2+6); c.stroke()
        if mat=='stone':
            c.set_source_rgba(0.4,0.4,0.45,0.6); c.arc(-20,-4,4,0,6.3); c.fill(); c.arc(18,6,3,0,6.3); c.fill()
        c.restore()
    for x,y,a in fr['shards']:
        c.save(); c.translate(x,y); c.rotate(a); c.move_to(-9,-5); c.line_to(9,-3); c.line_to(2,6); c.close_path()
        c.set_source_rgba(0.7,0.92,1,0.85); c.fill(); c.restore()
    from common import ball as drawball
    drawball(c,bx,by,BR,(0.25,0.25,0.28))
    ov,o=overlay()
    rv=ease((t-fell-0.8)/0.6)
    ta=1-ease((t-fell-0.4)/0.35)
    if ta>0: text(o,"HOW MANY HITS",W/2,250,96,(1,1,1,ta),shadow=ta>0.97); text(o,"TO FALL?",W/2,360,96,(1,0.85,0.2,ta),shadow=ta>0.97)
    pill(o,W/2-130,1560,260,84,42,(1,0.85,0.2,1)); text(o,f"HIT {nh}",W/2,1618,54,(0.1,0.1,0.1,1),shadow=False)
    if rv>0:
        text(o,f"{D['nhits']} HITS!",W/2,300,120,(1,0.85,0.2,rv),shadow=rv>0.97)
        text(o,"Did you guess right?",W/2,410,50,(1,1,1,rv),shadow=False)
    finalize(scene,ov,path,radius=12,strength=0.45)
def audio(D,out):
    import numpy as np, sfxlib as A, wave
    SR=A.SR; n=int(DUR*SR); buf=np.zeros(n)
    def lp(x,a):
        y=np.empty_like(x); s=0.0
        for _ in range(2):
            for i in range(len(x)): s+=a*(x[i]-s); y[i]=s
            x=y.copy()
        return y
    woods=[lp(A.sfx('impact/wood',k=k)[:int(0.35*SR)],0.12) for k in range(3)]
    stone=[lp(A.sfx('impact/stone',k=k)[:int(0.4*SR)],0.1) for k in range(2)]
    glass=[lp(A.sfx('rocks',k=k)[:int(0.3*SR)],0.25) for k in range(2)]
    rng=random.Random(2); last={}
    for te,kind,imp in sorted(D['events']):
        te+=PRE
        if te>=DUR: continue
        b=(round(te*20),kind)
        if last.get(b,0)>=(1 if kind!='knock' else 2): continue
        last[b]=last.get(b,0)+1
        if kind=='hit': A.place(buf,rng.choice(stone),te,0.16)
        elif kind=='glass': A.place(buf,rng.choice(glass),te,0.07)
        else: A.place(buf,rng.choice(woods),te,min(1,imp/3000)*0.06)
    if D['fell']: A.place(buf,lp(A.sfx('ui/ding',k=0),0.3),D['fell']+0.8+PRE,0.12)
    f=int(0.6*SR); buf[-f:]*=np.linspace(1,0,f)
    x=np.clip(buf/(np.abs(buf).max()+1e-9)*0.5,-1,1); raw='/tmp/turm_raw.wav'
    with wave.open(raw,'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',raw,'-af','loudnorm=I=-20:TP=-3:LRA=7','-ar','48000',out],check=True)
if __name__=='__main__':
    cmd=sys.argv[1]
    if cmd=='scan':
        for amp in (40,50,60):
            D=simulate(1,amp=amp); print('amp',amp,'hits',[round(h,1) for h in D['hits']],'fell',D['fell'] and round(D['fell'],1),'n',D['nhits'])
    elif cmd=='sim':
        D=simulate(int(sys.argv[2]),amp=float(sys.argv[3])); pickle.dump(D,open('/tmp/turm.pkl','wb')); print('hits',[round(h,1) for h in D['hits']],'fell',D['fell'],'n',D['nhits'])
    elif cmd=='still':
        D=pickle.load(open('/tmp/turm.pkl','rb'))
        for s in sys.argv[2:]: render(D,int(float(s)*FPS),f'/tmp/tstill_{s}.jpg')
    elif cmd=='frames':
        D=pickle.load(open('/tmp/turm.pkl','rb')); os.makedirs('/tmp/tf',exist_ok=True)
        for i in range(int(sys.argv[2]),min(int(DUR*FPS),int(sys.argv[3]))): render(D,i,f'/tmp/tf/{i:04d}.jpg')
    elif cmd=='audio':
        D=pickle.load(open('/tmp/turm.pkl','rb')); audio(D,'/tmp/turm_audio.wav')
