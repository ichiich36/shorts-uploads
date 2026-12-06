# How It Was Built - shared render engine (cairo, 1080x1920, 30 fps)
# An episode module sets: TIMING (path), OUTFIT, CAMS{shot:((x,y,z),(x,y,z))}, SCENES{shot:fn(cr,t,lt,u)},
# HERO{shot:dict(x=screen_frac, flip=1/-1, walk=dx_world, pose=..., poses=[(t_abs,pose),..])}, BG(cr,t) and calls engine.run().
import sys, os, json, math, random, subprocess, numpy as np, soundfile as sf, cairo
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
import stick2 as S2, workers as WK
W,H,FPS=1080,1920,30
OL=(0.20,0.13,0.10)
def hx(h): h=h.lstrip('#'); return tuple(int(h[i:i+2],16)/255 for i in (0,2,4))
def ease(x): x=min(max(x,0),1); return x*x*(3-2*x)
def lerp(a,b,x): return a+(b-a)*x
def back(x):
    x=min(max(x,0),1); c=1.7; return 1+(c+1)*(x-1)**3+c*(x-1)**2
def rrect(cr,x,y,w,h,r):
    cr.new_sub_path(); cr.arc(x+w-r,y+r,r,-math.pi/2,0); cr.arc(x+w-r,y+h-r,r,0,math.pi/2)
    cr.arc(x+r,y+h-r,r,math.pi/2,math.pi); cr.arc(x+r,y+r,r,math.pi,1.5*math.pi); cr.close_path()
def poly(cr,pts):
    cr.move_to(*pts[0]); [cr.line_to(*p) for p in pts[1:]]; cr.close_path()
def fill_ol(cr,col,lw=7):
    b=hx(col) if isinstance(col,str) else col
    x1,y1,x2,y2=cr.path_extents()
    g=cairo.LinearGradient(x1+(x2-x1)*0.2,y1,x2,y2); g.add_color_stop_rgb(0,*[min(1,c*1.05+0.02) for c in b]); g.add_color_stop_rgb(0.55,*b); g.add_color_stop_rgb(1,*[c*0.8 for c in b])
    cr.set_source(g); cr.fill_preserve(); cr.set_source_rgb(*OL); cr.set_line_width(lw); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.stroke()
def gshadow(cr,x,y,w,h=None,a=0.22):
    h=h or w*0.18; cr.save(); cr.translate(x,y); cr.scale(w,h); rg=cairo.RadialGradient(0,0,0.2,0,0,1); rg.add_color_stop_rgba(0,0.25,0.12,0.02,a); rg.add_color_stop_rgba(1,0.25,0.12,0.02,0)
    cr.new_path(); cr.arc(0,0,1,0,2*math.pi); cr.set_source(rg); cr.fill(); cr.restore()
def line(cr,pts,w,col=OL):
    cr.set_source_rgb(*(hx(col) if isinstance(col,str) else col)); cr.set_line_width(w); cr.set_line_cap(cairo.LINE_CAP_ROUND); cr.set_line_join(cairo.LINE_JOIN_ROUND)
    cr.move_to(*pts[0]); [cr.line_to(*p) for p in pts[1:]]; cr.stroke()
def label(cr,txt,x,y,sc,col="#FFD23F",size=80):
    if sc<=0: return
    cr.save(); cr.translate(x,y); cr.scale(sc,sc)
    cr.select_font_face("Inter Display",cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD); cr.set_font_size(size); e=cr.text_extents(txt)
    rrect(cr,-e.width/2-30,-size*0.75,e.width+60,size*1.5,24); fill_ol(cr,col,8)
    cr.move_to(-e.width/2-e.x_bearing,size*0.32); cr.set_source_rgb(*OL); cr.show_text(txt); cr.restore()
# ---------- episode state (filled by load())
EP=None; WORDS=SENTS=None; DUR=NF=0; S=[]; NS=0; aud=None; asr=24000; R90=1
def load(ep, timing):
    global EP,WORDS,SENTS,DUR,NF,S,NS,aud,asr,R90
    EP=ep; TM=json.load(open(timing)); WORDS=TM['words']; SENTS=TM['sents']
    DUR=SENTS[-1][1]+1.2; NF=int(DUR*FPS); NS=len(SENTS)
    S=[0]+[SENTS[i][0]-0.15 for i in range(1,NS)]+[DUR]
    aud,asr=sf.read(os.path.join(os.path.dirname(timing),'vo.wav'))
    R90=np.percentile([r for r in (rms(f/FPS) for f in range(0,NF,2)) if r>0],90)
def wt(si,word,occ=0,end=False):
    k=0
    for w in WORDS:
        if w['s']==si and w['w'].lower().strip(',.?!')==word.lower():
            if k==occ: return w['b'] if end else w['a']
            k+=1
    raise KeyError((si,word))
def shot(t):
    for i in range(NS):
        if S[i]<=t<S[i+1]: return i,(t-S[i])/(S[i+1]-S[i]),t-S[i]
    return NS-1,1.0,t-S[NS-1]
def rms(t):
    a=int(t*asr); b=int((t+1/FPS)*asr)
    return float(np.sqrt(np.mean(aud[a:b]**2))) if a<len(aud)-10 else 0.0
def mouth_open(t): return min(1.0,max(0.0,(rms(t)/R90-0.15)*1.5))
def pop(t,t0,d=0.3): return back((t-t0)/d) if t>t0 else 0.0
# ---------- camera
def cam(t):
    i,u,lt=shot(t); a,b=EP.CAMS[i]; e=ease(u)
    c=tuple(lerp(a[k],b[k],e) for k in range(3)); punch=max(0,1-lt/0.18)*0.06 if i>0 else 0
    return (c[0],c[1],c[2]*(1+punch))
def layer(cr,t,p):
    cx,cy,z=cam(t); zz=1+(z-1)*p
    cr.identity_matrix(); cr.translate(W/2,H*0.40); cr.scale(zz,zz); cr.translate(-cx*p,-cy*p)
# ---------- sky, clouds, dust, ground
random.seed(4)
clouds=[(random.uniform(-1400,1400),random.uniform(-1500,-950),random.uniform(0.7,1.3)) for _ in range(6)]
dust=[(random.uniform(0,W),random.uniform(0,H),random.uniform(2,7),random.uniform(20,70)) for _ in range(40)]
def draw_sky(cr,t,sun=(330,-560)):
    g=cairo.LinearGradient(0,0,0,H); g.add_color_stop_rgb(0,*hx("#4FB3F0")); g.add_color_stop_rgb(0.55,*hx("#A9E0FA")); g.add_color_stop_rgb(0.75,*hx("#FFE9B8"))
    cr.identity_matrix(); cr.set_source(g); cr.paint()
    layer(cr,t,0.08); sx,sy=sun
    cr.save(); cr.translate(sx,sy); cr.rotate(t*0.25)
    for i in range(14):
        cr.save(); cr.rotate(i*2*math.pi/14); poly(cr,[(0,-180),(40,-480),(-40,-480)]); cr.set_source_rgba(1,0.95,0.7,0.35); cr.fill(); cr.restore()
    cr.restore(); cr.arc(sx,sy,150,0,2*math.pi); fill_ol(cr,"#FFD54F",8)
    for (x,y,s) in clouds:
        layer(cr,t,0.12); xx=x+t*25*s
        cr.save(); cr.translate(xx,y); cr.scale(s,s); cr.new_path()
        for dx,dy,r in [(-90,10,60),(-20,-30,85),(70,0,65),(0,25,70)]: cr.new_sub_path(); cr.arc(dx,dy,r,0,2*math.pi)
        cr.set_source_rgb(1,1,1); cr.fill(); cr.restore()
def draw_dust(cr,t):
    cr.identity_matrix()
    for x,y,r,v in dust:
        xx=(x-v*t*1.5)%W; yy=y+10*math.sin(t+x); cr.arc(xx,yy,r,0,2*math.pi); cr.set_source_rgba(1,0.93,0.75,0.45); cr.fill()
def ground(cr,t,col="#C9B27A",p=1.0,y0=60,rocks=None):
    layer(cr,t,p); cr.move_to(-3000,y0)
    for x in range(-3000,3100,200): cr.line_to(x,y0+18*math.sin(x/170))
    cr.line_to(3000,1600); cr.line_to(-3000,1600); cr.close_path(); fill_ol(cr,col,7)
    for x,y,r in (rocks or []):
        cr.save(); cr.translate(x,y+y0); cr.scale(1,0.6); cr.arc(0,0,r,math.pi,2*math.pi); cr.close_path(); cr.restore(); fill_ol(cr,"#A88C5A",5)
# ---------- background workers (unique faces/clothes from workers.py)
_WH,_WF,_WHAT=WK.make(S2)
def smallman(cr,x,y,s,t,ph,shirt=None,flip=1,pose="walk",vid=None,carry=None):
    v=WK.VARS[(vid if vid is not None else int(round(ph*3)))%len(WK.VARS)]; shirt=shirt or v["shirt"]
    gshadow(cr,x+40*s,y+4,170*s,30*s,0.28)
    cr.save(); cr.translate(x,y); cr.scale(s*flip,s)
    k=math.sin(t*9+ph)
    for sg in (-1,1):
        fx=sg*52+(sg*k*40 if pose in("walk","pull","carry") else 0)
        S2.line(cr,[(sg*38,-330-S2.LEG),(fx,-70)],S2.LW+2); S2.shape(cr,S2.rr_p(fx-40+sg*22,-62,84,40,20),"#141416",lw=6)
    cr.translate(0,-S2.LEG)
    _sk=v["skin"]; S2.shape(cr,S2.rr_p(-32,S2.HY+S2.HR*v["sy"]-30,64,(-680)-(S2.HY+S2.HR*v["sy"]-30),14),'#%02x%02x%02x'%tuple(int(c*255) for c in _sk),lw=12)
    S2.shape(cr,lambda c:(c.move_to(-82,-695),c.curve_to(-112,-680,-120,-520,-104,-380),c.line_to(104,-380),c.curve_to(120,-520,112,-680,82,-695),c.close_path()),shirt)
    S2.shape(cr,S2.poly_p([(-106,-382),(106,-382),(124,-250),(-124,-250)]),shirt,lw=13)
    S2.shape(cr,S2.rr_p(-110,-420,220,40,12),v["belt"],lw=11)
    if pose in ("walk","pull"):
        S2.stick(cr,[(88,-655),(220,-560),(320,-560)],70,shirt); S2.glove(cr,330,-560,None,"fist")
    elif pose=="carry":   # block on the shoulder
        S2.stick(cr,[(88,-655),(150,-760),(90,-850)],70,shirt); S2.glove(cr,90,-860,None,"fist")
        S2.shape(cr,S2.rr_p(-60,-1000,300,150,14),carry or "#EFE6CF",lw=12)
    elif pose=="hammer":
        if math.sin(t*10+ph)>0:
            S2.stick(cr,[(88,-655),(180,-760),(160,-900)],70,shirt); S2.shape(cr,S2.rr_p(100,-1090,130,76,12),"#8B6B4A",lw=12); S2.line(cr,[(160,-1015),(160,-910)],18,"#7A4E2D"); S2.glove(cr,160,-905,None,"fist")
        else:
            S2.stick(cr,[(88,-655),(240,-620),(340,-560)],70,shirt); S2.shape(cr,S2.rr_p(340,-640,130,76,12),"#8B6B4A",lw=12); S2.line(cr,[(345,-565),(400,-578)],18,"#7A4E2D"); S2.glove(cr,345,-560,None,"fist")
    elif pose=="cheer":
        a=math.sin(t*8+ph)*30
        S2.stick(cr,[(88,-655),(200,-800),(230,-960+a)],70,shirt); S2.glove(cr,230,-970+a,None,"open")
    S2.stick(cr,[(-88,-655),(-150,-525),(-162,-400)],70,shirt); S2.glove(cr,-162,-400,None,"fist")
    cr.save(); _WH(cr,v); _WF(cr,v,"happy" if pose=="cheer" else ("effort" if pose in ("pull","hammer","carry") else "neutral")); _WHAT(cr,v); cr.restore()
    cr.restore()
# ---------- hero (Karim): lives in the world at parallax HERO_P, so camera moves/zooms carry him along naturally
HERO_P=0.85; HERO_SC=0.70; NEUTRAL="neutral"
def hero_pose(t):
    i=shot(t)[0]; h=EP.HERO.get(i,{}); p=h.get("pose","down")
    for ta,pp in h.get("poses",[]):
        if t>=ta: p=pp
    return p
_PC=None
def pose_changes():
    global _PC
    if _PC is None:
        _PC=[]; pp_=hero_pose(0)
        for f in range(1,NF):
            p=hero_pose(f/FPS)
            if p!=pp_: _PC.append((f/FPS,pp_,p)); pp_=p
    return _PC
def posefn(tt):
    p=hero_pose(tt)
    for tc,a,b in pose_changes():
        if 0<=tt-tc<0.45:
            x=(tt-tc)/0.45; c1=1.3; c3=c1+1; return (a,b,1+c3*(x-1)**3+c1*(x-1)**2)
    return (p,p,1.0)
def hero_world(t):
    """world anchor of the hero for this shot: chosen so that at the shot's first frame he stands at screen x = h['x']*W,
    feet at H-40; afterwards he is a world object (follows pan/zoom) and can walk h['walk'] world units."""
    i,u,lt=shot(t); h=EP.HERO.get(i,{}); t0=S[i]
    cx,cy,z=cam(t0+0.2); zz=1+(z-1)*HERO_P
    wx=((h.get("x",0.63)*W-W/2)/zz+cx*HERO_P)/HERO_P; wy=((H-40-H*0.40)/zz+cy*HERO_P)/HERO_P
    walk=h.get("walk",0.0); wd=h.get("walk_dur",1.6); ws=h.get("walk_start",0.0)
    k=ease((lt-ws)/wd) if walk else 0.0
    moving=walk and 0<(lt-ws)<wd
    return wx+walk*k, wy, zz, moving
def hero(cr,t):
    i,u,lt=shot(t); h=EP.HERO.get(i,{})
    if h.get("hide"): return
    pose=hero_pose(t); fl=h.get("flip",1)
    wx,wy,zz0,moving=hero_world(t)
    cx,cy,z=cam(t); zz=1+(z-1)*HERO_P
    sx=W/2+zz*(wx-cx)*HERO_P; sy=H*0.40+zz*(wy-cy)*HERO_P
    pp=ease(min(1,t/0.4)); sc=HERO_SC*zz/zz0*(0.92+0.08*pp)
    if h.get("inscene") and h["inscene"](t):   # Karim steps INTO the scene (scaled to it) to help
        sx,sy,sc=h["inscene"](t); sy-=0; pp=1
    dip=0.0
    for tc,a,b in pose_changes():
        if 0<=t-tc<0.5: dip=math.sin(math.pi*(t-tc)/0.5)*5
    breath=(math.sin(t*2*math.pi*0.24)*3+dip)*(0 if moving else 1)
    bob=abs(math.sin(t*2*math.pi*1.5))*-10 if moving else 0
    surf=cairo.ImageSurface(cairo.FORMAT_ARGB32,W,H); c=cairo.Context(surf)
    c.translate(sx,sy+breath+bob+(1-pp)*120); c.scale(sc*fl,sc*(1+0.004*math.sin(t*2*math.pi*0.24)))
    c.rotate(h.get("lean",0)+(0.05 if moving else 0)+0.006*math.sin(t*2*math.pi*0.13))
    mo=mouth_open(t); blink=(t%3.4)<0.1
    S2.legs(c,EP.OUTFIT,1.0 if (moving or h.get("step")) else 0.0,t=t); c.translate(0,-S2.LEG)
    S2.arms(c,EP.OUTFIT,pose,t,posefn=posefn)
    hand=c.user_to_device(*S2._ARMPTS[1][-1])
    S2.body(c,EP.OUTFIT); S2.head(c); S2.face(c,h.get("face",NEUTRAL),mo if mo>0.08 else None,blink); S2.hat(c,EP.OUTFIT)
    cr.identity_matrix(); cr.save(); cr.translate(26,14); cr.set_source_rgba(0.2,0.1,0.02,0.2); cr.mask_surface(surf,0,0); cr.restore()
    cr.set_source_surface(surf,0,0); cr.paint()
    if h.get("after"): h["after"](cr,t,hand,sc,fl)
def render_frame(t):
    i,u,lt=shot(t)
    surf=cairo.ImageSurface(cairo.FORMAT_RGB24,W,H); cr=cairo.Context(surf)
    EP.BG(cr,t)
    EP.SCENES.get(i,lambda cr,t,lt,u:None)(cr,t,lt,u)
    draw_dust(cr,t); hero(cr,t)
    if hasattr(EP,"OVER"): EP.OVER(cr,t)
    cr.identity_matrix(); g=cairo.RadialGradient(W/2,H/2,H*0.35,W/2,H/2,H*0.78); g.add_color_stop_rgba(0,0,0,0,0); g.add_color_stop_rgba(1,0,0,0,0.25); cr.set_source(g); cr.paint()
    return np.ndarray((H,W,4),np.uint8,surf.get_data()).copy()
def run(outdir):
    cmd=sys.argv[1] if len(sys.argv)>1 else "full"
    if cmd=="ev": print([round(x,2) for x in S]); return
    if cmd=="test":
        from PIL import Image
        for t in map(float,sys.argv[2:]): Image.fromarray(render_frame(t)[:,:,[2,1,0]]).save(f"{outdir}/t_{t}.png")
        return
    a,b=(int(sys.argv[2]),int(sys.argv[3])) if cmd=="part" else (0,NF)
    out=f"{outdir}/part_{a}.mp4" if cmd=="part" else f"{outdir}/silent.mp4"
    ff=subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","rawvideo","-pix_fmt","bgra","-s",f"{W}x{H}","-r",str(FPS),"-i","-",
        "-c:v","libx264","-crf","19","-preset","medium","-pix_fmt","yuv420p",out],stdin=subprocess.PIPE)
    for f in range(a,b): ff.stdin.write(render_frame(f/FPS).tobytes())
    ff.stdin.close(); ff.wait(); print("done",out)
