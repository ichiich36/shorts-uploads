import sys, json, math, random, subprocess, numpy as np, soundfile as sf
_argv=sys.argv[:]; sys.argv=['x','none']
src=open('/home/user/d2/r2d.py').read().split('if __name__')[0].replace("sx,sy=330,-560","sx,sy=-330,-560")
exec(src)
sys.argv=_argv
import cairo
sys.path.insert(0,'/home/user/s2'); import stick2 as S2
# ---------- soft-fade fills for the whole world
def fill_ol(cr,col,lw=7):
    b=hx(col) if isinstance(col,str) else col
    x1,y1,x2,y2=cr.path_extents()
    g=cairo.LinearGradient(x1+(x2-x1)*0.2,y1,x2,y2); g.add_color_stop_rgb(0,*[min(1,c*1.05+0.02) for c in b]); g.add_color_stop_rgb(0.55,*b); g.add_color_stop_rgb(1,*[c*0.8 for c in b])
    cr.set_source(g); cr.fill_preserve(); cr.set_source_rgb(*OL); cr.set_line_width(lw); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.stroke()
def gshadow(cr,x,y,w,h=None,a=0.22):
    h=h or w*0.18; cr.save(); cr.translate(x,y); cr.scale(w,h); rg=cairo.RadialGradient(0,0,0.2,0,0,1); rg.add_color_stop_rgba(0,0.25,0.12,0.02,a); rg.add_color_stop_rgba(1,0.25,0.12,0.02,0)
    cr.new_path(); cr.arc(0,0,1,0,2*math.pi); cr.set_source(rg); cr.fill(); cr.restore()
# ---------- timing
TM=json.load(open('/home/user/f2/timing.json')); WORDS=TM['words']; SENTS=TM['sents']
DUR=SENTS[-1][1]+1.2; NF=int(DUR*FPS)
S=[0]+[SENTS[i][0]-0.15 for i in range(1,12)]+[DUR]; NS=12
def wt(si,word,occ=0):
    k=0
    for w in WORDS:
        if w['s']==si and w['w'].lower().strip(',.?!')==word.lower():
            if k==occ: return w['a']
            k+=1
    raise KeyError(word)
def WE(si,word,occ=0):
    k=0
    for w in WORDS:
        if w['s']==si and w['w'].lower().strip(',.?!')==word.lower():
            if k==occ: return w['b']
            k+=1
EV=dict(machine=wt(0,'machine'),so=wt(0,'so'),tomb=wt(1,'tomb'),marked=wt(2,'marked'),square=WE(2,'square'),north=wt(2,'north'),
        cut=wt(3,'cut'),lime=wt(3,'limestone'),blocks=wt(3,'blocks'),block=wt(4,'block'),two=wt(4,'two'),car=wt(4,'car'),poured=wt(5,'poured'),
        layer=wt(7,'layer'),higher=WE(7,'higher',1),paid=wt(8,'paid'),bread=wt(8,'bread'),onions=wt(8,'onions'),beef=wt(8,'beef'),
        twenty=wt(9,'twenty'),million=wt(9,'million'),capstone=wt(9,'capstone'),m146=wt(10,'146'),y3800=wt(10,'3,800'),follow=wt(11,'follow'))
def shot(t):
    for i in range(NS):
        if S[i]<=t<S[i+1]: return i,(t-S[i])/(S[i+1]-S[i]),t-S[i]
    return NS-1,1.0,t-S[NS-1]
aud,asr=sf.read('/home/user/f2/vo.wav')
def rms(t):
    a=int(t*asr); b=int((t+1/FPS)*asr)
    return float(np.sqrt(np.mean(aud[a:b]**2))) if a<len(aud)-10 else 0.0
R90=np.percentile([r for r in (rms(f/FPS) for f in range(NF)) if r>0],90)
def mouth_open(t): return min(1.0,max(0.0,(rms(t)/R90-0.15)*1.5))
def pop(t,t0,d=0.3): return back((t-t0)/d) if t>t0 else 0.0
# ---------- pyramid state
def rows_at(t):
    i,u,lt=shot(t)
    if i in (0,9,10,11): return 9
    if i==7: return min(9,max(0,(t-EV['layer']+0.2)/(EV['higher']-EV['layer']+0.2)*9.5))
    if i==8: return 9
    return 0
def cap_at(t):
    i,u,lt=shot(t)
    if i in (0,10,11): return 1
    if i==9: return back((t-EV['capstone'])/0.5) if t>EV['capstone'] else 0
    return 0
CAMS={0:((0,-560,1.35),(0,-450,0.95)),1:((60,-420,0.98),(80,-430,1.05)),2:((0,-480,1.0),(0,-500,1.08)),3:((0,-520,1.0),(0,-520,1.08)),
      4:((0,-520,1.0),(0,-520,1.08)),5:((-60,-480,1.0),(60,-480,1.0)),6:((-80,-480,1.0),(80,-480,1.04)),7:((150,-430,0.9),(0,-470,1.0)),
      8:((0,-520,1.0),(40,-520,1.08)),9:((0,-700,1.5),(0,-560,1.2)),10:((0,-470,0.95),(0,-470,0.9)),11:((0,-450,1.0),(0,-460,1.12))}
def cam(t):
    i,u,lt=shot(t); a,b=CAMS[i]; e=ease(u) if i not in (5,6) else u
    c=tuple(lerp(a[k],b[k],e) for k in range(3)); punch=max(0,1-lt/0.18)*0.06 if i>0 else 0
    return (c[0],c[1],c[2]*(1+punch))
_draw_pyr=draw_pyramid
def draw_pyramid(cr,t):
    r=rows_at(t); full=int(r)
    layer(cr,t,0.6)
    if full>0:
        bh=NROWS*BW/2; cr.new_path(); poly(cr,[(0,0),(bh,0),(bh+520,60),(140,60)])
        g=cairo.LinearGradient(bh,0,bh+520,60); g.add_color_stop_rgba(0,0.3,0.15,0.02,0.25); g.add_color_stop_rgba(1,0.3,0.15,0.02,0); cr.set_source(g); cr.fill()
    _draw_pyr(cr,t)
    layer(cr,t,0.6)
    for i in range(min(full,NROWS)):
        n=NROWS-i; half=n*BW/2; y=-(i+1)*BH
        g=cairo.LinearGradient(0,0,half,0); g.add_color_stop_rgba(0,0.25,0.12,0.0,0.0); g.add_color_stop_rgba(1,0.25,0.12,0.0,0.22)
        cr.new_path(); cr.rectangle(0,y+3,half-3,BH-6); cr.set_source(g); cr.fill()
_palm=palm
def palm(cr,x,s,t):
    gshadow(cr,x+60*s,8,140*s,26*s,0.25); _palm(cr,x,s,t)
# ---------- small worker in the new style (soft shading)
import workers as WK
_WH,_WF,_WHAT=WK.make(S2)
def smallman(cr,x,y,s,t,ph,shirt=None,flip=1,pose="walk",band=True,vid=None):
    v=WK.VARS[(vid if vid is not None else int(round(ph*3)))%len(WK.VARS)]; shirt=shirt or v["shirt"]
    gshadow(cr,x+10*s*4,y+4,170*s*1.0,30*s,0.28)
    cr.save(); cr.translate(x,y); cr.scale(s*flip,s)
    k=math.sin(t*9+ph)
    for sg in (-1,1):
        fx=sg*52+(sg*k*40 if pose in("walk","pull") else 0)
        S2.line(cr,[(sg*38,-330-S2.LEG),(fx,-70)],S2.LW+2); S2.shape(cr,S2.rr_p(fx-40+sg*22,-62,84,40,20),"#141416",lw=6)
    cr.translate(0,-S2.LEG)
    _sk=v["skin"]; S2.shape(cr,S2.rr_p(-32,S2.HY+S2.HR*v["sy"]-30,64,(-680)-(S2.HY+S2.HR*v["sy"]-30),14),'#%02x%02x%02x'%tuple(int(c*255) for c in _sk),lw=12)
    S2.shape(cr,lambda c:(c.move_to(-82,-695),c.curve_to(-112,-680,-120,-520,-104,-380),c.line_to(104,-380),c.curve_to(120,-520,112,-680,82,-695),c.close_path()),shirt)
    S2.shape(cr,S2.poly_p([(-106,-382),(106,-382),(124,-250),(-124,-250)]),shirt,lw=13)
    S2.shape(cr,S2.rr_p(-110,-420,220,40,12),v["belt"],lw=11)
    if pose in ("walk","pull"):
        S2.stick(cr,[(88,-655),(220,-560),(320,-560)],70,shirt); S2.glove(cr,330,-560,None,"fist")
    elif pose=="hammer":
        up=(math.sin(t*10+ph)>0)
        if up:
            S2.stick(cr,[(88,-655),(180,-760),(160,-900)],70,shirt); S2.shape(cr,S2.rr_p(100,-1090,130,76,12),"#8B6B4A",lw=12); S2.line(cr,[(160,-1015),(160,-910)],18,"#7A4E2D"); S2.glove(cr,160,-905,None,"fist")
        else:
            S2.stick(cr,[(88,-655),(240,-620),(340,-560)],70,shirt); S2.shape(cr,S2.rr_p(340,-640,130,76,12),"#8B6B4A",lw=12); S2.line(cr,[(345,-565),(400,-578)],18,"#7A4E2D"); S2.glove(cr,345,-560,None,"fist")
    elif pose=="pour":
        S2.stick(cr,[(88,-655),(230,-700),(310,-720)],70,shirt)
        cr.save(); cr.translate(345,-745); cr.rotate(1.2); S2.shape(cr,S2.ell_p(0,0,62,84),"#C8743A",lw=14); cr.restore()
    elif pose=="eat":
        S2.stick(cr,[(88,-655),(220,-640),(250,-760)],70,shirt); S2.glove(cr,255,-780,None,"fist")
    S2.stick(cr,[(-88,-655),(-150,-525),(-162,-400)],70,shirt); S2.glove(cr,-162,-400,None,"fist")
    cr.save()
    _WH(cr,v); _WF(cr,v,"happy" if pose=="eat" else ("effort" if pose in ("pull","hammer") else "neutral")); _WHAT(cr,v)
    cr.restore()
    cr.restore()
def draw_ramp_workers(cr,t):
    layer(cr,t,0.6)
    full=int(rows_at(t)); rh=min(full,8)*BH; RX=(NROWS-min(full,8))*BW/2-10
    if rh<=0 or shot(t)[0]!=7: return
    slope=math.atan2(rh-6,1560)
    for b in range(2):
        u=((t*0.07+b*0.5)%1.0); x=RX+40+1560*(1-u); y=-6-(rh-6)*u
        cr.save(); cr.translate(x,y); cr.rotate(-slope)
        rrect(cr,-10,-14,190,18,8); fill_ol(cr,"#9C6436",5); rrect(cr,10,-104,150,92,12); fill_ol(cr,"#EBC277",6); cr.restore()
        for w in range(2):
            d=80+w*90; smallman(cr,x-d*math.cos(slope),y-d*math.sin(slope),0.13,t,w+b,flip=-1,pose="pull",vid=w+b*2)
def label(cr,txt,x,y,sc,col="#FFD23F",size=80):
    if sc<=0: return
    cr.save(); cr.translate(x,y); cr.scale(sc,sc)
    cr.select_font_face("Inter Display",cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD); cr.set_font_size(size); e=cr.text_extents(txt)
    rrect(cr,-e.width/2-30,-size*0.75,e.width+60,size*1.5,24); fill_ol(cr,col,8)
    cr.move_to(-e.width/2-e.x_bearing,size*0.32); cr.set_source_rgb(*OL); cr.show_text(txt); cr.restore()
def nomachine(cr,t):
    sc=pop(t,EV['machine']-0.3)
    if sc<=0: return
    cr.save(); cr.identity_matrix(); cr.translate(250,420); cr.scale(sc,sc); cr.rotate(t*0.8)
    for k in range(8):
        cr.save(); cr.rotate(k*math.pi/4); rrect(cr,-22,-125,44,50,8); fill_ol(cr,"#9AA3AD",6); cr.restore()
    cr.arc(0,0,95,0,2*math.pi); fill_ol(cr,"#9AA3AD",8); cr.arc(0,0,35,0,2*math.pi); fill_ol(cr,"#E8EEF2",6)
    cr.rotate(-t*0.8); cr.arc(0,0,150,0,2*math.pi); cr.set_source_rgb(*hx("#E53935")); cr.set_line_width(26); cr.stroke(); cr.move_to(-106,-106); cr.line_to(106,106); cr.stroke(); cr.restore()
def draw_pharaoh_scene(cr,t,lt):
    layer(cr,t,0.6)
    for x in (-560,560):
        gshadow(cr,x+20,2,40,8); rrect(cr,x-8,-90,16,90,4); fill_ol(cr,"#9C6436",4)
    cr.move_to(-560,-70); cr.line_to(560,-70); cr.set_source_rgb(*hx("#B5452E")); cr.set_line_width(5); cr.set_dash([18,10]); cr.stroke(); cr.set_dash([])
    gshadow(cr,-120,40,300,40,0.3)
    cr.save(); cr.translate(-180,40)
    rrect(cr,-210,-650,420,650,34); fill_ol(cr,"#F4C430",8); rrect(cr,-172,-612,344,300,24); fill_ol(cr,"#3C6FD1",6)
    cr.restore()
    cr.save(); cr.translate(-180,-50); cr.scale(0.56,0.56)
    S2.body(cr,"egypt")
    up=t>EV['tomb']-0.8
    S2.stick(cr,[(-88,-655),(-150,-525),(-162,-400)],70,"#F4EEDD"); S2.glove(cr,-162,-400,None,"fist")
    if up:
        S2.stick(cr,[(88,-655),(220,-720),(330,-850)],70,"#F4EEDD")
        cr.save(); cr.translate(440,-900); cr.rotate(-0.08+0.03*math.sin(t*3)); sc_=pop(t,EV['tomb']-0.8); cr.scale(sc_,sc_)
        rrect(cr,-150,-120,300,220,10); fill_ol(cr,"#1F4E8C",8)
        cr.set_source_rgb(0.9,0.95,1); cr.set_line_width(5); poly(cr,[(-90,60),(0,-70),(90,60)]); cr.stroke()
        for k in range(1,4): cr.move_to(-90+k*22,60-k*32); cr.line_to(90-k*22,60-k*32); cr.stroke()
        cr.restore(); S2.glove(cr,330,-850,None,"fist")
    else:
        S2.stick(cr,[(88,-655),(150,-525),(162,-400)],70,"#F4EEDD"); S2.glove(cr,162,-400,None,"fist")
    S2.head(cr); S2.face(cr,"cool",blink=True)
    HY=S2.HY
    S2.shape(cr,lambda c:(c.move_to(-215,HY+150),c.line_to(-232,HY-60),c.curve_to(-200,HY-262,200,HY-262,232,HY-60),c.line_to(215,HY+150),c.line_to(160,HY+150),c.line_to(170,HY-60),c.curve_to(100,HY-150,-100,HY-150,-170,HY-60),c.line_to(-160,HY+150),c.close_path()),"#F4C430")
    for k in range(4):
        for sg in (-1,1): S2.line(cr,[(sg*(225-k*4),HY-30+k*45),(sg*(168+k*2),HY-30+k*45)],16,"#3C6FD1")
    S2.shape(cr,S2.ell_p(0,HY-210,22,34),"#F4C430",lw=10)
    S2.shape(cr,S2.rr_p(-22,HY+215,44,100,14),"#3C6FD1",lw=10)
    cr.restore()
    rrect(cr,-180-240,-225,480,90,24); fill_ol(cr,"#E0A93A",8)
    rrect(cr,-180-215,-145,430,185,20); fill_ol(cr,"#F4C430",8)
    cr.move_to(-180-180,-110); cr.line_to(-180+180,-110); cr.set_source_rgb(*hx("#3C6FD1")); cr.set_line_width(14); cr.stroke()
def draw_survey(cr,t,lt):
    layer(cr,t,0.6); cr.scale(0.95,0.95)
    k=min(max((t-EV['marked'])/(EV['square']-EV['marked']+0.01),0),1); pts=[(-520,40),(-320,-130),(320,-130),(520,40)]
    corners=pts+[pts[0]]; tot=4*k
    for i in range(4):
        if tot<=i: break
        a,b=corners[i],corners[i+1]; f_=min(tot-i,1)
        cr.move_to(*a); cr.line_to(lerp(a[0],b[0],f_),lerp(a[1],b[1],f_)); cr.set_source_rgb(*hx("#B5452E")); cr.set_line_width(7); cr.set_dash([20,10]); cr.stroke(); cr.set_dash([])
    for (x,y) in pts:
        gshadow(cr,x+18,y+2,36,8); rrect(cr,x-9,y-80,18,80,4); fill_ol(cr,"#9C6436",4)
    smallman(cr,-640,60,0.28,t,0,flip=1,pose="pull",vid=0); smallman(cr,640,60,0.28,t,1,flip=-1,pose="pull",vid=3)
    sc_=pop(t,EV['north']-0.2)
    if sc_>0:
        cr.save(); cr.translate(0,-560); cr.scale(sc_,sc_); cr.rotate(0.05*math.sin(t*2)); cr.arc(0,0,110,0,2*math.pi); fill_ol(cr,"#FFFFFF",8)
        poly(cr,[(0,-90),(30,0),(0,20),(-30,0)]); fill_ol(cr,"#E53935",6); poly(cr,[(0,90),(30,0),(0,-20),(-30,0)]); fill_ol(cr,"#9AA3AD",6)
        cr.select_font_face("Inter Display",cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD); cr.set_font_size(70); cr.move_to(-25,-125); cr.set_source_rgb(*OL); cr.show_text("N"); cr.restore()
def draw_quarry(cr,t,lt):
    layer(cr,t,0.6); cr.scale(0.85,0.85)
    poly(cr,[(-900,0),(-900,-560),(-600,-640),(-250,-590),(100,-660),(400,-600),(900,-650),(900,0)]); fill_ol(cr,"#E7DCC3",8)
    for (x,y,w,h) in [(-760,-470,230,150),(-480,-500,220,160),(200,-500,230,160),(480,-470,250,150)]:
        rrect(cr,x,y,w,h,8); cr.set_source_rgba(0.55,0.45,0.3,0.35); cr.fill()
    rnd=random.Random(int(t*30))
    for k,ts in enumerate([EV['cut'],EV['lime'],EV['blocks']]):
        ts-=0.25
        if t>ts:
            p=min((t-ts)/0.45,1); x=-330+k*230; y=lerp(-330,0,back(p))
            gshadow(cr,x+120,6,130*p,18,0.3)
            rrect(cr,x,y-130,210,130,10); fill_ol(cr,"#F3E7CB",8)
            if p<1:
                for d in range(6): cr.arc(x+105+rnd.uniform(-110,110),y-50+rnd.uniform(-60,30),rnd.uniform(12,26),0,2*math.pi); cr.set_source_rgba(1,0.97,0.88,0.85); cr.fill()
    for k,x in enumerate([-560,520]): smallman(cr,x,30,0.32,t,k*1.7,flip=1 if k==0 else -1,pose="hammer",vid=2+k*2)
def car(cr,x,y,s):
    cr.save(); cr.translate(x,y); cr.scale(s,s)
    cr.move_to(-200,-60); cr.line_to(-190,-130); cr.line_to(-90,-140); cr.line_to(-40,-220); cr.line_to(90,-220); cr.line_to(150,-140); cr.line_to(210,-120); cr.line_to(210,-60); cr.close_path(); fill_ol(cr,"#E53935",10)
    poly(cr,[(-30,-205),(70,-205),(120,-145),(-75,-145)]); fill_ol(cr,"#BFE6FA",7)
    for wx in (-110,120):
        cr.arc(wx,-55,48,0,2*math.pi); fill_ol(cr,"#333333",10); cr.arc(wx,-55,18,0,2*math.pi); fill_ol(cr,"#BBBBBB",6)
    cr.restore()
def draw_weight(cr,t,lt):
    layer(cr,t,0.6); cr.scale(0.85,0.85)
    tb,tc=EV['block']-0.2,EV['car']-0.25
    if t<tc: tilt=-0.16*min(max((t-tb)/0.4,0),1)
    else: tilt=-0.16*math.exp(-(t-tc)*2.5)*math.cos((t-tc)*9)
    gshadow(cr,40,6,220,30,0.3)
    poly(cr,[(-60,0),(60,0),(20,-420),(-20,-420)]); fill_ol(cr,"#9C6436",8)
    cr.save(); cr.translate(0,-430); cr.rotate(tilt)
    rrect(cr,-560,-20,1120,40,14); fill_ol(cr,"#C98B47",8)
    for sx in (-1,1):
        cr.move_to(sx*480,0); cr.line_to(sx*400,170); cr.move_to(sx*480,0); cr.line_to(sx*560,170); cr.set_source_rgb(*OL); cr.set_line_width(6); cr.stroke()
        rrect(cr,sx*480-130,170,260,30,10); fill_ol(cr,"#C98B47",7)
    cr.restore()
    lx,ly=-480*math.cos(tilt),-430-480*math.sin(tilt)+170
    if t>tb:
        d=(1-min((t-tb)/0.3,1))*-500; cr.save(); cr.translate(lx,ly+d); rrect(cr,-110,-180,220,180,10); fill_ol(cr,"#F3E7CB",8); cr.restore()
    rx,ry=480*math.cos(tilt),-430+480*math.sin(tilt)+172
    if t>tc:
        d=(1-min((t-tc)/0.3,1))*-600; car(cr,rx,ry+d,0.55)
    label(cr,"2.5 t",0,-760,pop(t,EV['two']-0.1))
    if t>tc: label(cr,"= 1 car",0,-610,pop(t,tc+0.2),"#FFFFFF",60)
SLED=None
def draw_sled(cr,t,lt,u):
    layer(cr,t,0.6); cr.scale(0.8,0.8)
    x0=-560+u*420
    wet=t>EV['poured']-0.3
    if wet:
        cr.save(); cr.translate(x0+600,20); cr.scale(1,0.2); cr.arc(0,0,200,0,2*math.pi); cr.restore(); cr.set_source_rgba(0.55,0.35,0.15,0.35); cr.fill()
    gshadow(cr,x0+40,8,300,36,0.3)
    rrect(cr,x0-230,-36,460,36,14); fill_ol(cr,"#9C6436",7); rrect(cr,x0-180,-280,360,244,14); fill_ol(cr,"#F3E7CB",8)
    global SLED; SLED=(cr.user_to_device(x0-180,-150),cr.user_to_device(x0-180,20))
    for k in range(3):
        wx=x0+300+k*120; smallman(cr,wx,20,0.3,t,k*1.3,flip=1,pose="pull",vid=k)
        cr.move_to(x0+180,-150); cr.line_to(wx+90,20-170); cr.set_source_rgb(*hx("#7A5230")); cr.set_line_width(6); cr.stroke()
    px=x0+780; smallman(cr,px,20,0.3,t,2,flip=-1,pose="pour" if wet else "walk",vid=5)
    if wet:
        for d in range(8):
            ph=((t*2.2+d/8)%1); cr.arc(px-105-ph*50,-215+ph*230,10,0,2*math.pi); cr.set_source_rgb(*hx("#5BC0F0")); cr.fill_preserve(); cr.set_source_rgb(*OL); cr.set_line_width(3); cr.stroke()
def draw_boat(cr,t,lt,u):
    layer(cr,t,0.6)
    cr.rectangle(-3000,-40,6000,260); cr.set_source_rgb(*hx("#3FA7E0")); cr.fill()
    for k in range(14):
        x=(-1400+k*220+t*40)%2800-1400; cr.move_to(x,30+(k%3)*60); cr.curve_to(x+30,10+(k%3)*60,x+60,10+(k%3)*60,x+90,30+(k%3)*60); cr.set_source_rgb(1,1,1); cr.set_line_width(6); cr.stroke()
    cr.move_to(-3000,-40); cr.line_to(3000,-40); cr.set_source_rgb(*OL); cr.set_line_width(10); cr.stroke()
    bx=-500+u*900; by=60+8*math.sin(t*3)
    cr.save(); cr.translate(bx+40,by+40); cr.scale(340,40); cr.arc(0,0,1,0,2*math.pi); cr.restore(); cr.set_source_rgba(0,0.2,0.4,0.3); cr.fill()
    cr.save(); cr.translate(bx,by); cr.rotate(0.03*math.sin(t*2.5))
    cr.move_to(-330,-60); cr.curve_to(-250,40,250,40,330,-60); cr.close_path(); fill_ol(cr,"#9C6436",9)
    rrect(cr,-8,-460,16,400,6); fill_ol(cr,"#7A4E2D",6); poly(cr,[(10,-440),(10,-120),(230,-150)]); fill_ol(cr,"#FFFFFF",8)
    rrect(cr,-250,-200,200,140,10); fill_ol(cr,"#FFFFFF",8); cr.restore()
    smallman(cr,bx+260,by-40,0.22,t,1,flip=-1,pose="pull",vid=4)
def house(cr,x,y,w,h):
    gshadow(cr,x+w*0.75,y+4,w*0.7,24,0.3)
    rrect(cr,x,y-h,w,h,10); fill_ol(cr,"#D9A66B",8); rrect(cr,x+w*0.38,y-h*0.55,w*0.24,h*0.55,10); fill_ol(cr,"#6B4226",6)
    rrect(cr,x+12,y-h*0.8,w*0.22,w*0.18,6); fill_ol(cr,"#3A2A20",5)
def draw_village(cr,t,lt):
    layer(cr,t,0.6); cr.scale(0.85,0.85)
    for (x,w,h) in [(-900,300,230),(-560,260,200),(560,300,240),(900,240,190)]: house(cr,x-w/2,-20,w,h)
    gshadow(cr,30,4,380,30,0.3)
    rrect(cr,-330,-160,660,40,12); fill_ol(cr,"#9C6436",8)
    for lx in (-280,260): rrect(cr,lx,-120,30,120,6); fill_ol(cr,"#7A4E2D",6)
    sc_=pop(t,EV['bread']-0.15)
    if sc_>0: cr.save(); cr.translate(-200,-185); cr.scale(sc_,sc_); cr.save(); cr.scale(70,38); cr.arc(0,0,1,0,2*math.pi); cr.restore(); fill_ol(cr,"#E0A15A",7); cr.restore()
    for k in range(3):
        sc_=pop(t,EV['onions']-0.15+k*0.08)
        if sc_>0: cr.save(); cr.translate(-40+k*45,-185); cr.scale(sc_,sc_); cr.arc(0,0,27,0,2*math.pi); fill_ol(cr,"#C9A0DC" if k%2 else "#E8D9C0",6); cr.restore()
    sc_=pop(t,EV['beef']-0.15)
    if sc_>0:
        cr.save(); cr.translate(170,-190); cr.scale(sc_,sc_); cr.rotate(-0.3); cr.save(); cr.scale(85,40); cr.arc(0,0,1,0,2*math.pi); cr.restore(); fill_ol(cr,"#B5452E",7); cr.move_to(70,0); cr.line_to(130,0); cr.set_source_rgb(*OL); cr.set_line_width(28); cr.stroke(); cr.move_to(70,0); cr.line_to(130,0); cr.set_source_rgb(1,1,1); cr.set_line_width(16); cr.stroke(); cr.restore()
    for k,x in enumerate([-470,470]): smallman(cr,x,40,0.3,t,k,flip=1 if k==0 else -1,pose="eat" if t>EV['beef'] else "pull",vid=1+k*2)
    if t>EV['paid']-0.2:
        for k in range(3):
            sc_=pop(t,EV['paid']-0.2+k*0.1); y=-460-k*50+8*math.sin(t*4+k)
            if sc_>0: cr.save(); cr.translate(-60+k*60,y); cr.scale(sc_,sc_); cr.arc(0,0,34,0,2*math.pi); fill_ol(cr,"#FFD23F",6); cr.restore()
def draw_capstone_extras(cr,t,lt):
    cr.identity_matrix()
    label(cr,"20 YEARS",300,560,pop(t,EV['twenty']-0.1),"#FFFFFF",64)
    label(cr,"2,300,000 BLOCKS",540,700,pop(t,EV['million']-0.3),"#FFD23F",60)
def draw_measure(cr,t,lt):
    t0=EV['m146']-0.5
    if t<t0: return
    layer(cr,t,0.6); k=min((t-t0)/0.5,1); top=-NROWS*BH-90; x=0
    cr.move_to(x,0); cr.line_to(x,lerp(0,top,k)); cr.set_source_rgb(*OL); cr.set_line_width(14); cr.stroke(); cr.move_to(x,0); cr.line_to(x,lerp(0,top,k)); cr.set_source_rgb(1,1,1); cr.set_line_width(6); cr.stroke()
    label(cr,"146 m",x+170,top/2,pop(t,EV['m146']))
    cr.identity_matrix(); label(cr,"Tallest for ~3,800 years",540,520,pop(t,EV['y3800']-0.2),"#FFFFFF",50)
# ---------- hero
def hero_state(t):
    # Karim stays happy/smiling; the face only changes where the story needs it (the "= 1 car" surprise)
    i,u,lt=shot(t)
    if i==0: return ("neutral","point") if t<EV['so']-0.1 else ("neutral","shrug")
    if i==1: return ("neutral","explain")
    if i==2: return ("neutral","down") if t<EV['north']-0.3 else ("neutral","point")
    if i==3: return ("neutral","toss")
    if i==4: return ("neutral","explain") if t<EV['car']-0.3 else (("neutral","shrug") if t<EV['car']+1.6 else ("neutral","shrug"))
    if i==5: return ("neutral","push")
    if i==6: return ("neutral","wave")
    if i==7: return ("neutral","point")
    if i==8: return ("neutral","down") if t<EV['paid']-0.3 else ("neutral","thumb")
    if i==9: return ("neutral","point") if t<EV['capstone'] else ("neutral","shrug")
    if i==10: return ("neutral","point")
    return ("neutral","wave")
HPOS={0:(0.63,1),1:(0.74,-1),2:(0.30,1),3:(0.70,-1),4:(0.26,1),6:(0.30,1),7:(0.72,-1),8:(0.32,1),9:(0.63,1),10:(0.74,-1),11:(0.50,1)}
_CH=None
def changes():
    global _CH
    if _CH is None:
        _CH=[]; pe=hero_state(0)[0]
        for f in range(1,NF):
            e=hero_state(f/FPS)[0]
            if e!=pe: _CH.append((f/FPS,pe,e)); pe=e
    return _CH
def expr_at(t):
    ex=hero_state(t)[0]; blink=False
    for tc,a,b in changes():
        if abs(t-tc)<0.07: blink=True
        if 0<=t-tc<0.3:
            k=ease((t-tc)/0.3); pa,pb=S2.EXPR[a]["br"],S2.EXPR[b]["br"]
            S2.EXPR["_x"]=dict(S2.EXPR[b],br=(lerp(pa[0],pb[0],k),lerp(pa[1],pb[1],k))); ex="_x"
    return ex,blink
_PC=None
def pose_changes():
    global _PC
    if _PC is None:
        _PC=[]; pp_=hero_state(0)[1]
        for f in range(1,NF):
            p=hero_state(f/FPS)[1]
            if p!=pp_: _PC.append((f/FPS,pp_,p)); pp_=p
    return _PC
def posefn(tt):
    # eased pose change with a small overshoot, so limbs swing into place
    p=hero_state(tt)[1]
    for tc,a,b in pose_changes():
        if 0<=tt-tc<0.45:
            x=(tt-tc)/0.45; c1=1.3; c3=c1+1; k=1+c3*(x-1)**3+c1*(x-1)**2
            return (a,b,k)
    return (p,p,1.0)
def hero(cr,t):
    pose=hero_state(t)[1]; ex,cblink=expr_at(t)
    old=None; k=1.0; dip=0.0
    for tc,a,b in pose_changes():
        if 0<=t-tc<0.22: old=a; k=ease((t-tc)/0.22)
        if 0<=t-tc<0.5: dip=math.sin(math.pi*(t-tc)/0.5)*5
    pp=ease(min(1,t/0.4)); sc=0.70*(0.92+0.08*pp)
    breath=math.sin(t*2*math.pi*0.24)*3+dip
    surf=cairo.ImageSurface(cairo.FORMAT_ARGB32,W,H); c=cairo.Context(surf)
    i=shot(t)[0]; hx_,fl=HPOS.get(i,(0.63,1)); step=0.0; lean=0.0; gy=H-40
    if i==5 and SLED:   # step INTO the scene and push the sled block
        (bx,by),(gx,gyy)=SLED; sc=(gyy-by)/(650+S2.LEG); gy=gyy; hx_=(bx-268*sc)/W; step=1.0; lean=0.10; fl=1; breath=0
    c.translate(W*hx_,gy+breath+(1-pp)*120); c.scale(sc*fl,sc*(1+0.004*math.sin(t*2*math.pi*0.24))); c.rotate(lean+0.006*math.sin(t*2*math.pi*0.13))
    mo=mouth_open(t); blink=(t%3.4)<0.1 or cblink
    S2.legs(c,"egypt",step,t=t); c.translate(0,-S2.LEG)
    S2.arms(c,"egypt",pose,t,posefn=posefn)
    hand=c.user_to_device(*S2._ARMPTS[1][-1]); hs=sc
    S2.body(c,"egypt")
    S2.head(c); S2.face(c,ex,mo if mo>0.08 else None,blink); S2.hat(c,"egypt")
    cr.identity_matrix(); cr.save(); cr.translate(26,14); cr.set_source_rgba(0.2,0.1,0.02,0.2); cr.mask_surface(surf,0,0); cr.restore()
    cr.set_source_surface(surf,0,0); cr.paint()
    if pose=="toss" and i==3:   # small stone tossed up and caught again
        ph=(t*1.1)%1; up=math.sin(math.pi*ph)*260*hs
        cr.save(); cr.translate(hand[0]+6*hs*fl,hand[1]-60*hs-up); cr.rotate(t*5); cr.scale(hs,hs)
        cr.move_to(-38,10); cr.curve_to(-40,-26,-6,-40,20,-30); cr.curve_to(44,-20,44,18,22,30); cr.curve_to(0,40,-36,34,-38,10); cr.close_path()
        fill_ol(cr,"#D9C9A3",9); cr.restore()
def render_frame(t):
    i,u,lt=shot(t)
    surf=cairo.ImageSurface(cairo.FORMAT_RGB24,W,H); cr=cairo.Context(surf)
    draw_sky(cr,t); draw_dunes(cr,t)
    if i in (0,7,8,9,10,11): draw_pyramid(cr,t); draw_ramp_workers(cr,t)
    draw_fore(cr,t)
    {1:lambda:draw_pharaoh_scene(cr,t,lt),2:lambda:draw_survey(cr,t,lt),3:lambda:draw_quarry(cr,t,lt),4:lambda:draw_weight(cr,t,lt),
     5:lambda:draw_sled(cr,t,lt,u),6:lambda:draw_boat(cr,t,lt,u),8:lambda:draw_village(cr,t,lt),9:lambda:draw_capstone_extras(cr,t,lt),10:lambda:draw_measure(cr,t,lt)}.get(i,lambda:None)()
    if i==0: nomachine(cr,t)
    draw_dust(cr,t); hero(cr,t)
    cr.identity_matrix(); g=cairo.RadialGradient(W/2,H/2,H*0.35,W/2,H/2,H*0.78); g.add_color_stop_rgba(0,0,0,0,0); g.add_color_stop_rgba(1,0,0,0,0.25); cr.set_source(g); cr.paint()
    return np.ndarray((H,W,4),np.uint8,surf.get_data()).copy()
if __name__=="__main__":
    if sys.argv[1]=="test":
        from PIL import Image
        for t in map(float,sys.argv[2:]): Image.fromarray(render_frame(t)[:,:,[2,1,0]]).save(f"/home/user/f2/t_{t}.png")
    elif sys.argv[1]=="ev": print({k:round(v,2) for k,v in EV.items()}); print([round(x,2) for x in S])
    else:
        ff=subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","rawvideo","-pix_fmt","bgra","-s",f"{W}x{H}","-r",str(FPS),"-i","-",
          "-i","/home/user/f2/mix.wav","-filter_complex",f"[0:v]ass=/home/user/f2/subs.ass,format=yuv420p[v];[1:a]apad=whole_dur={DUR},aformat=sample_rates=48000[a]",
          "-map","[v]","-map","[a]","-t",str(DUR),"-c:v","libx264","-crf","19","-preset","medium","-c:a","aac","-b:a","192k","-movflags","+faststart","/home/user/f2/out.mp4"],stdin=subprocess.PIPE)
        for f in range(NF): ff.stdin.write(render_frame(f/FPS).tobytes())
        ff.stdin.close(); ff.wait(); print("done",ff.returncode,NF)
