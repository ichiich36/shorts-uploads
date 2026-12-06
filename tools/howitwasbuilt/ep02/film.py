# Episode 2: How the Colosseum was built
import sys, os, math, random
EPDIR=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,os.path.dirname(EPDIR))
import engine as E
from engine import *
EP=sys.modules[__name__]
OUTFIT="romeb"
E.load(EP, os.path.join(EPDIR,'timing.json'))
wt=E.wt
EV=dict(held=wt(0,'50,000'),ten=wt(0,'ten'),so=wt(0,'so'),ad70=wt(1,'70'),drained=wt(1,'drained'),nero=wt(1,'nero'),building=wt(1,'building'),
        dug=wt(2,'dug'),filled=wt(2,'filled'),lime=wt(2,'lime'),ash=wt(2,'ash'),rubble=wt(2,'rubble'),
        stone=wt(3,'stone'),m3=wt(3,'100,000'),cut=wt(3,'cut'),tivoli=wt(3,'tivoli'),
        ox=wt(4,'ox'),km=wt(4,'20'),rome=wt(4,'rome'),road=wt(4,'road'),
        lift=wt(5,'lift'),cranes=wt(5,'cranes'),men=wt(5,'men'),wheels=wt(5,'wheels'),
        locked=wt(6,'locked'),clamps=wt(6,'clamps'),t300=wt(6,'300'),
        level=wt(7,'level'),a80=wt(7,'80'),tall=wt(7,'tall',end=True),m48=wt(7,'48'),
        thousands=wt(8,'thousands'),prisoners=wt(8,'prisoners'),
        tunnels=wt(9,'tunnels'),lifts=wt(9,'lifts'),raised=wt(9,'raised'),fight=wt(9,'fight'),
        ad80=wt(10,'80'),titus=wt(10,'titus'),opened=wt(10,'opened'),d100=wt(10,'100'),games=wt(10,'games'),
        y2000=wt(11,'2,000'),standing=wt(11,'standing'),follow=wt(11,'follow'))
S=E.S
# ---------------- camera per shot: ((x,y,zoom) start, end)
CAMS={0:((0,-330,1.62),(0,-300,1.104)),1:((-60,-300,1.2),(60,-300,1.272)),2:((0,-200,1.2),(0,-230,1.296)),3:((0,-380,1.2),(0,-380,1.296)),
      4:((-450,-330,1.2),(450,-330,1.2)),5:((60,-380,1.14),(60,-400,1.236)),6:((0,-300,1.26),(0,-300,1.38)),7:((0,-330,1.14),(0,-340,1.2)),
      8:((-150,-300,1.2),(150,-300,1.248)),9:((0,-100,1.2),(0,-120,1.272)),10:((0,-330,1.14),(0,-330,1.224)),11:((0,-330,1.38),(0,-300,1.08))}
# ---------------- hero (Karim) per shot. x = screen position at the shot's first frame; afterwards he moves with the world.
def stone_toss(cr,t,hand,sc,fl):
    ph=(t*1.1)%1; up=math.sin(math.pi*ph)*260*sc
    cr.save(); cr.translate(hand[0]+6*sc*fl,hand[1]-60*sc-up); cr.rotate(t*5); cr.scale(sc,sc)
    cr.move_to(-38,10); cr.curve_to(-40,-26,-6,-40,20,-30); cr.curve_to(44,-20,44,18,22,30); cr.curve_to(0,40,-36,34,-38,10); cr.close_path()
    fill_ol(cr,"#EFE6CF",9); cr.restore()
def held_block(cr,t,hand,sc,fl):
    cr.save(); cr.translate(hand[0]-150*sc*fl,hand[1]-40*sc); cr.scale(sc,sc)
    rrect(cr,-80,-170,460,170,16); fill_ol(cr,"#EFE6CF",12); cr.restore()
HERO={0:dict(x=0.70,pose="point"),
      1:dict(x=0.24,flip=1,pose="explain",poses=[(EV['drained']-0.2,"point")]),
      2:dict(x=0.74,flip=-1,pose="down",poses=[(EV['lime']-0.3,"explain")]),
      3:dict(x=0.72,flip=-1,pose="toss",after=stone_toss),
      4:dict(x=0.18,flip=1,pose="down",walk=820,walk_dur=5.0,walk_start=0.3),
      5:dict(x=0.24,flip=1,pose="push",step=True,lean=0.10,inscene=lambda t:INSCENE),
      6:dict(x=0.72,flip=-1,pose="explain",poses=[(EV['t300']-0.3,"thumb")]),
      7:dict(x=0.24,flip=1,pose="point"),
      8:dict(x=0.30,flip=1,pose="lift",walk=420,walk_dur=5.2,walk_start=0.1,after=held_block),
      9:dict(x=0.74,flip=-1,pose="explain",poses=[(EV['raised']-0.2,"shrug")]),
      10:dict(x=0.25,flip=1,pose="wave"),
      11:dict(x=0.62,flip=1,pose="explain",poses=[(EV['follow']-0.3,"wave")])}
# ---------------- background: Roman countryside
random.seed(7)
ROCKS=[(random.uniform(-1800,1800),random.uniform(30,700),random.uniform(20,50)) for _ in range(16)]
HILLS=[]
for k,(col,yy,amp,p) in enumerate([("#9CC77A",-140,90,0.25),("#7FB565",-50,60,0.45)]):
    HILLS.append((col,[(x,yy-amp*(0.5+0.5*math.sin(x/300+k*2))) for x in range(-2600,2700,100)],p))
def cypress(cr,x,y,s):
    cr.save(); cr.translate(x,y); cr.scale(s,s)
    rrect(cr,-8,-40,16,40,4); fill_ol(cr,"#7A4E2D",5)
    cr.move_to(0,-330); cr.curve_to(55,-250,50,-80,0,-40); cr.curve_to(-50,-80,-55,-250,0,-330); cr.close_path(); fill_ol(cr,"#3F7D3A",6); cr.restore()
def BG(cr,t):
    draw_sky(cr,t)
    for col,pts,p in HILLS:
        layer(cr,t,p); cr.move_to(pts[0][0],600); [cr.line_to(*q) for q in pts]; cr.line_to(pts[-1][0],600); cr.close_path(); fill_ol(cr,col,6)
    layer(cr,t,0.5)
    for x in (-1250,-1120,1150,1300,-600): cypress(cr,x,-30,0.8)
    i=shot(t)[0]
    if i==9: return   # cross-section scene draws its own ground
    ground(cr,t,"#D8C08A",1.0,60,ROCKS)
# ---------------- the Colosseum
ARCH_N=11; CW=1700; TH=150
def colosseum(cr,t,levels=4.0,ruin=False,flags=0.0,crowd=0.0,x0=0,sc=1.0):
    layer(cr,t,0.6); cr.translate(x0,0); cr.scale(sc,sc)
    gshadow(cr,120,10,1100,70,0.3)
    hw=CW/2; top=-(3*TH+110)
    # far rim (back of the oval) seen over the front wall
    if levels>=3.6 and not ruin:
        cr.move_to(-hw+40,top+10); cr.curve_to(-hw+200,top-90,hw-200,top-90,hw-40,top+10); cr.line_to(hw-40,top+30); cr.line_to(-hw+40,top+30); cr.close_path(); fill_ol(cr,"#D9C9A3",6)
        for k in range(18):
            x=-hw+120+k*(CW-240)/17; cr.arc(x,top-30-45*math.sin(math.pi*(k/17)),9,0,6.3); cr.set_source_rgba(0.45,0.35,0.25,0.5); cr.fill()
        if crowd>0:
            rnd=random.Random(3)
            for k in range(60):
                x=-hw+140+rnd.uniform(0,CW-280); u=(x+hw)/CW; y=top-20-50*math.sin(math.pi*u)+rnd.uniform(-10,10)+math.sin(t*9+k)*4*crowd
                cr.arc(x,y,13,0,6.3); cr.set_source_rgb(*rnd.choice([hx("#E07A5F"),hx("#3D5A80"),hx("#F2CC8F"),hx("#81B29A"),hx("#FFFFFF")])); cr.fill_preserve(); cr.set_source_rgb(*OL); cr.set_line_width(3); cr.stroke()
    # tiers (bottom up), each grows in
    for k in range(4):
        f=min(1.0,max(0.0,levels-k))
        if f<=0: break
        y1=-k*TH; h=(TH if k<3 else 110); yt=y1-h*f
        cr.save()
        if ruin and k>=2: cr.move_to(-hw,y1+2); cr.line_to(hw*0.15,y1+2); cr.line_to(hw*0.15+60*(k-1),yt-5); cr.line_to(-hw,yt-5); cr.close_path(); cr.clip()
        cr.rectangle(-hw,yt,CW,y1-yt); fill_ol(cr,"#EADBB8" if k%2==0 else "#E3D2AC",7)
        if f>0.98:
            if k<3:
                for a in range(ARCH_N):
                    ax=-hw+CW*(a+0.5)/ARCH_N; aw=CW/ARCH_N*0.56; ay=y1-12
                    cr.move_to(ax-aw/2,ay); cr.line_to(ax-aw/2,ay-h*0.5); cr.arc(ax,ay-h*0.5,aw/2,math.pi,2*math.pi); cr.line_to(ax+aw/2,ay); cr.close_path(); fill_ol(cr,"#6E5A45",5)
                    cx_=ax+CW/ARCH_N/2
                    if a<ARCH_N-1: rrect(cr,cx_-9,yt+8,18,h-20,4); fill_ol(cr,"#F3E8CC",4)
            else:
                for a in range(ARCH_N):
                    ax=-hw+CW*(a+0.5)/ARCH_N; rrect(cr,ax-22,yt+38,44,34,4); fill_ol(cr,"#6E5A45",4)
            line(cr,[(-hw,yt),(hw,yt)],12,"#F6EEDA"); line(cr,[(-hw,yt+6),(hw,yt+6)],5,OL)
        cr.restore()
    if ruin:   # broken jagged edge where the outer ring is missing
        cr.move_to(hw*0.15,-2*TH); cr.line_to(hw*0.2,-2*TH-60); cr.line_to(hw*0.3,-2*TH-20); cr.line_to(hw*0.38,-2*TH-90); cr.set_source_rgb(*OL); cr.set_line_width(7); cr.stroke()
    if flags>0:
        for a in range(-4,5):
            x=a*190; y=top-20 if abs(a)<4 else top+40
            line(cr,[(x,y),(x,y-140*flags)],8,"#7A4E2D")
            w_=math.sin(t*6+a)*12
            poly(cr,[(x,y-140*flags),(x+90,y-120*flags+w_),(x,y-90*flags)]); fill_ol(cr,"#C8372D" if a%2 else "#F2B630",5)
# ---------------- scenes
def sc0(cr,t,lt,u):
    colosseum(cr,t,4.0,crowd=1.0)
    for k in range(5):   # little crowd walking in
        smallman(cr,-700+((t*70+k*240)%1400),60,0.20,t,k,flip=1,vid=k)
    cr.identity_matrix()
    label(cr,"50,000 PEOPLE",540,330,pop(t,EV['held']-0.1),"#FFFFFF",68)
    label(cr,"< 10 YEARS",540,450,pop(t,EV['ten']-0.1),"#FFD23F",68)
def sc1(cr,t,lt,u):
    layer(cr,t,0.6)
    k=ease((t-EV['drained'])/2.2)
    cr.save(); cr.translate(0,40); cr.scale(1,0.22); cr.arc(0,0,900,0,2*math.pi); cr.restore(); fill_ol(cr,"#8C6A45",7)   # muddy lake bed
    r=900*(1-0.85*k)
    if r>20:
        cr.save(); cr.translate(0,40); cr.scale(1,0.22); cr.arc(0,0,r,0,2*math.pi); cr.restore(); fill_ol(cr,"#4FA9DE",6)
        for j in range(6):
            x=(-600+j*240+t*40)%1200-600
            if abs(x)<r*0.8: line(cr,[(x,30+(j%3)*30),(x+70,30+(j%3)*30)],6,"#FFFFFF")
    for x in (-1050,-980,1000,1080): cypress(cr,x,40,0.9)
    # Nero's little villa
    rrect(cr,700,-260,330,260,10); fill_ol(cr,"#F2D7A6",7); poly(cr,[(680,-260),(865,-360),(1050,-260)]); fill_ol(cr,"#C8553D",7)
    for x in (740,820,900,980): rrect(cr,x,-200,40,150,6); fill_ol(cr,"#FFFFFF",4)
    if t>EV['building']-0.2:   # first stakes on the dry ground
        for j in range(5):
            p=pop(t,EV['building']-0.2+j*0.12)
            if p>0: x=-480+j*240; line(cr,[(x,60),(x,60-110*p)],14,"#8B5A2B")
    cr.identity_matrix()
    label(cr,"70 AD",540,330,pop(t,EV['ad70']-0.1),"#FFD23F",72)
    label(cr,"NERO'S LAKE",540,450,pop(t,EV['nero']-0.1),"#FFFFFF",56)
def sc2(cr,t,lt,u):
    layer(cr,t,1.0)
    # cut-away trench
    dg=ease((t-EV['dug'])/0.8); fl=ease((t-EV['filled']-0.2)/2.4)
    D=420*dg
    cr.rectangle(-560,60,1120,520); cr.set_source_rgb(*hx("#B8925C")); cr.fill()
    for y in range(120,580,70): line(cr,[(-560,y),(560,y)],4,"#A27C4A")
    if D>0:
        cr.rectangle(-420,60,840,D); cr.set_source_rgb(*hx("#5B4330")); cr.fill()
        h=D*fl
        if h>0:
            cr.rectangle(-420,60+D-h,840,h); fill_ol(cr,"#9EA3A8",6)
            rnd=random.Random(2)
            for j in range(40):
                x=rnd.uniform(-400,400); y=60+D-rnd.uniform(0,h)
                cr.arc(x,y,rnd.uniform(8,20),0,6.3); cr.set_source_rgb(*hx("#7D8288")); cr.fill()
        cr.rectangle(-420,60,840,D); cr.set_source_rgb(*OL); cr.set_line_width(7); cr.stroke()
    for k in range(3):
        x=-650+k*1300; smallman(cr,x if k==0 else 650,60,0.28,t,k,flip=1 if k==0 else -1,pose="hammer",vid=k+1)
    # ingredient icons
    cr.identity_matrix()
    items=[("lime","LIME","#FFFFFF"),("ash","VOLCANIC ASH","#9A9EA3"),("rubble","RUBBLE","#C9A06B")]
    for j,(k_,txt,col) in enumerate(items):
        p=pop(t,EV[k_]-0.1)
        if p<=0: continue
        x=200+j*340; y=560
        cr.save(); cr.translate(x,y); cr.scale(p,p)
        cr.arc(0,0,92,0,6.3); fill_ol(cr,col,8)
        if k_=="rubble":
            for (dx,dy,r) in [(-30,10,26),(20,-10,30),(25,30,20),(-15,-35,18)]: cr.arc(dx,dy,r,0,6.3); fill_ol(cr,"#8E6A44",4)
        cr.select_font_face("Inter Display",0,1); cr.set_font_size(40); e=cr.text_extents(txt)
        cr.move_to(-e.width/2,150); cr.text_path(txt); cr.set_source_rgb(*OL); cr.set_line_width(10); cr.stroke_preserve(); cr.set_source_rgb(1,1,1); cr.fill()
        cr.restore()
        if j<2 and pop(t,EV[items[j+1][0]]-0.1)>0:
            cr.select_font_face("Inter Display",0,1); cr.set_font_size(70); cr.move_to(x+150,y+25); cr.text_path("+"); cr.set_source_rgb(*OL); cr.set_line_width(10); cr.stroke_preserve(); cr.set_source_rgb(1,1,1); cr.fill()
def sc3(cr,t,lt,u):
    layer(cr,t,0.6); cr.scale(0.85,0.85)
    poly(cr,[(-900,0),(-900,-560),(-600,-640),(-250,-590),(100,-660),(400,-600),(900,-650),(900,0)]); fill_ol(cr,"#F1EAD8",8)
    for (x,y,w,h) in [(-760,-470,230,150),(-480,-500,220,160),(200,-500,230,160),(480,-470,250,150)]:
        rrect(cr,x,y,w,h,8); cr.set_source_rgba(0.6,0.55,0.4,0.3); cr.fill()
    for y in (-180,-330,-470): line(cr,[(-880,y),(880,y+20)],4,"#D6CCB2")
    rnd=random.Random(int(t*30))
    for k,ts in enumerate([EV['stone'],EV['cut'],EV['tivoli']]):
        ts-=0.25
        if t>ts:
            p=min((t-ts)/0.45,1); x=-330+k*230; y=lerp(-330,0,back(p))
            gshadow(cr,x+120,6,130*p,18,0.3); rrect(cr,x,y-130,210,130,10); fill_ol(cr,"#F6F0DF",8)
            for d in range(4): line(cr,[(x+20,y-100+d*25),(x+190,y-95+d*25)],3,"#D8CDB0")
            if p<1:
                for d in range(6): cr.arc(x+105+rnd.uniform(-110,110),y-50+rnd.uniform(-60,30),rnd.uniform(12,26),0,2*math.pi); cr.set_source_rgba(1,0.98,0.92,0.85); cr.fill()
    for k,x in enumerate([-560,560]): smallman(cr,x,30,0.32,t,k*1.7,flip=1 if k==0 else -1,pose="hammer",vid=3+k)
    # signpost TIVOLI
    sp=pop(t,EV['tivoli']-0.2)
    if sp>0:
        cr.save(); cr.translate(-820,0); cr.scale(sp,sp); line(cr,[(0,0),(0,-260)],16,"#7A4E2D")
        poly(cr,[(-20,-260),(200,-260),(240,-215),(200,-170),(-20,-170)]); fill_ol(cr,"#C98B47",7)
        cr.select_font_face("Inter Display",0,1); cr.set_font_size(46); cr.move_to(0,-200); cr.set_source_rgb(*OL); cr.show_text("TIVOLI"); cr.restore()
    cr.identity_matrix(); label(cr,"100,000 m³",540,330,pop(t,EV['m3']-0.1),"#FFD23F",72)
def oxcart(cr,x,y,s,t):
    cr.save(); cr.translate(x,y); cr.scale(s,s)
    k=math.sin(t*6)
    # cart
    rrect(cr,-420,-190,330,40,10); fill_ol(cr,"#9C6436",7); rrect(cr,-400,-330,290,140,12); fill_ol(cr,"#F6F0DF",8)
    for wx in (-370,-140):
        cr.save(); cr.translate(wx,-70); cr.rotate(t*3)
        cr.arc(0,0,72,0,6.3); fill_ol(cr,"#8B5A2B",8)
        for a in range(4): cr.rotate(math.pi/4); line(cr,[(-60,0),(60,0)],8,"#5E3B1C")
        cr.restore()
    line(cr,[(-90,-170),(60,-190)],10,"#7A4E2D")
    # ox
    for j,ox in enumerate((150,330)):
        rrect(cr,ox-80,-260,200,110,48); fill_ol(cr,"#A07050" if j else "#8A5C3E",7)
        for lx in (ox-50,ox-10,ox+60,ox+95):
            lk=k*18*(1 if (lx//40)%2 else -1); line(cr,[(lx,-170),(lx+lk,-20)],16,"#5E3B1C")
        rrect(cr,ox+100,-290,90,80,30); fill_ol(cr,"#A07050" if j else "#8A5C3E",6)
        line(cr,[(ox+120,-285),(ox+100,-325)],8,"#F3E8CC"); line(cr,[(ox+170,-285),(ox+195,-325)],8,"#F3E8CC")
        cr.arc(ox+160,-255,7,0,6.3); cr.set_source_rgb(*OL); cr.fill()
    line(cr,[(60,-190),(470,-200)],10,"#7A4E2D")
    cr.restore()
def sc4(cr,t,lt,u):
    layer(cr,t,1.0)
    cr.move_to(-2400,90); cr.line_to(2400,90); cr.line_to(2400,170); cr.line_to(-2400,170); cr.close_path(); fill_ol(cr,"#B9A27A",6)
    for x in range(-2400,2400,120): rrect(cr,x+6,96,104,66,8); fill_ol(cr,"#CDB88F",3)
    for x in (-1700,-1000,1000,1700): cypress(cr,x,60,0.9)
    x=lerp(-950,1150,u); oxcart(cr,x,90,0.62,t); gshadow(cr,x,96,320,30,0.3)
    # Rome gate at the end of the road
    gp=pop(t,EV['rome']-0.2)
    if gp>0:
        cr.save(); cr.translate(1650,90); cr.scale(gp,gp); rrect(cr,-220,-520,440,520,10); fill_ol(cr,"#E3D2AC",8)
        cr.move_to(-90,0); cr.line_to(-90,-240); cr.arc(0,-240,90,math.pi,0); cr.line_to(90,0); cr.close_path(); fill_ol(cr,"#6E5A45",6)
        cr.select_font_face("Inter Display",0,1); cr.set_font_size(60); cr.move_to(-100,-420); cr.set_source_rgb(*OL); cr.show_text("ROMA"); cr.restore()
    cr.identity_matrix()
    km=min(20,max(0,(t-EV['ox'])/(EV['rome']-EV['ox'])*20))
    label(cr,f"{km:4.1f} km" if km<20 else "20 km",540,330,pop(t,EV['km']-0.6),"#FFD23F",72)
def crane(cr,t,u):
    # treadwheel crane: wheel turns, rope winds, block rises
    turn=(t-S[5])*1.2; rise=ease((t-EV['lift']-0.2)/4.5)
    cr.save(); cr.translate(250,0)
    # A-frame boom
    line(cr,[(-160,0),(120,-820)],34,"#7A4E2D"); line(cr,[(-160,0),(120,-820)],22,"#9C6436")
    line(cr,[(40,0),(120,-820)],26,"#7A4E2D"); line(cr,[(40,0),(120,-820)],14,"#9C6436")
    line(cr,[(120,-820),(520,-760)],10,"#5E3B1C")
    cr.arc(120,-820,22,0,6.3); fill_ol(cr,"#5E3B1C",5)
    by=lerp(-40,-640,rise)
    line(cr,[(520,-760),(520,by-150)],6,"#5E3B1C"); line(cr,[(120,-820),(-260,-330)],6,"#5E3B1C")
    gshadow(cr,520,6,200*(1-rise*0.6),20,0.3)
    rrect(cr,420,by-150,200,150,10); fill_ol(cr,"#F6F0DF",8); line(cr,[(440,by-160),(520,by-150),(600,by-160)],6,"#5E3B1C")
    # wheel
    cr.save(); cr.translate(-260,-330); cr.arc(0,0,330,0,6.3); cr.set_source_rgb(*hx("#C98B47")); cr.set_line_width(46); cr.stroke()
    cr.arc(0,0,330,0,6.3); cr.set_source_rgb(*OL); cr.set_line_width(6); cr.stroke(); cr.arc(0,0,307,0,6.3); cr.stroke(); cr.arc(0,0,353,0,6.3); cr.stroke()
    cr.rotate(turn)
    for a in range(8):
        cr.rotate(math.pi/8); line(cr,[(-305,0),(305,0)],14,"#9C6436")
    cr.arc(0,0,30,0,6.3); fill_ol(cr,"#5E3B1C",5); cr.restore()
    line(cr,[(-260,-330),(-360,0)],20,"#7A4E2D"); line(cr,[(-260,-330),(-160,0)],20,"#7A4E2D")
    cr.restore()
    # man walking inside the wheel (stays at the bottom, legs moving)
    smallman(cr,40,-30,0.30,t,1,flip=-1,pose="walk",vid=2)
INSCENE=None
def sc5(cr,t,lt,u):
    global INSCENE
    layer(cr,t,0.85); cr.translate(-60,0); cr.scale(0.62,0.62); crane(cr,t,u)
    fx,fy=cr.user_to_device(-580,0); s_=cr.user_to_device_distance(1,0)[0]
    INSCENE=(fx,fy,0.43*s_)
    cr.identity_matrix()
    label(cr,"HUMAN-POWERED CRANE",540,330,pop(t,EV['cranes']-0.1),"#FFD23F",54)
def sc6(cr,t,lt,u):
    layer(cr,t,0.9)
    gshadow(cr,0,6,700,50,0.3)
    for bx in (-470,10):
        rrect(cr,bx,-330,460,330,12); fill_ol(cr,"#F6F0DF",9)
        for d in range(5): line(cr,[(bx+20,-290+d*60),(bx+440,-284+d*60)],3,"#D8CDB0")
    # dovetail slot + clamp dropping in
    poly(cr,[(-70,-330),(-40,-300),(40,-300),(70,-330)]); cr.set_source_rgb(*hx("#B9AF97")); cr.fill()
    p=min(1,max(0,(t-EV['clamps']+0.4)/0.45)); y=lerp(-760,-330,back(p))
    cr.save(); cr.translate(0,y)
    poly(cr,[(-130,-40),(-60,-40),(-40,0),(40,0),(60,-40),(130,-40),(130,30),(-130,30)]); fill_ol(cr,"#6F7A85",8)
    cr.restore()
    if 0<t-EV['clamps']-0.05<0.25:
        for a in range(10):
            ang=a*0.63; r=60+(t-EV['clamps'])*500; cr.arc(math.cos(ang)*r,-320+math.sin(ang)*r*0.4,7,0,6.3); cr.set_source_rgb(*hx("#FFD23F")); cr.fill()
    smallman(cr,-760,0,0.32,t,1,flip=1,pose="hammer",vid=4)
    cr.identity_matrix()
    label(cr,"IRON CLAMP",540,330,pop(t,EV['clamps']-0.1),"#FFFFFF",64)
    label(cr,"300 t OF IRON",540,450,pop(t,EV['t300']-0.1),"#FFD23F",64)
def sc7(cr,t,lt,u):
    lv=0.3+3.7*ease((t-EV['level']+0.2)/(EV['tall']-EV['level']-0.5))
    colosseum(cr,t,lv)
    # scaffolding + workers on top edge
    layer(cr,t,0.6)
    yt=-min(lv,3)*TH-max(0,lv-3)*110
    for k in range(3): smallman(cr,-500+k*420+30*math.sin(t+k),yt,0.16,t,k,flip=1,pose="hammer",vid=k)
    arches=min(80,int(80*min(1,max(0,(t-EV['a80']+0.6)/1.2))))
    cr.identity_matrix()
    label(cr,f"{arches} ARCHES",540,330,pop(t,EV['a80']-0.4),"#FFFFFF",64)
    mp=min(1,max(0,(t-EV['m48']+0.4)/0.5))
    if mp>0:
        layer(cr,t,0.6); X=-CW/2-90; top=-(3*TH+110)
        line(cr,[(X,0),(X,lerp(0,top,mp))],14,OL); line(cr,[(X,0),(X,lerp(0,top,mp))],6,"#FFFFFF")
        cr.identity_matrix(); label(cr,"48 m",540,450,pop(t,EV['m48']),"#FFD23F",72)
def sc8(cr,t,lt,u):
    colosseum(cr,t,2.4,x0=200,sc=0.8)
    layer(cr,t,1.0)
    for k in range(7):
        x=-1400+((t*110+k*330)%2800); smallman(cr,x,60,0.27,t,k,flip=1,pose="carry",vid=k)
    cr.identity_matrix()
    label(cr,"THOUSANDS OF WORKERS",540,330,pop(t,EV['thousands']-0.1),"#FFFFFF",56)
    label(cr,"PRISONERS OF WAR",540,450,pop(t,EV['prisoners']-0.1),"#FFD23F",56)
def lion(cr,x,y,s):
    cr.save(); cr.translate(x,y); cr.scale(s,s)
    rrect(cr,-150,-150,260,110,50); fill_ol(cr,"#E0A84E",7)
    for lx in (-120,-70,40,80): line(cr,[(lx,-60),(lx,0)],22,"#C98B3A")
    line(cr,[(-150,-110),(-210,-170),(-200,-200)],10,"#C98B3A")
    cr.arc(130,-160,85,0,6.3); fill_ol(cr,"#9C5A2A",7); cr.arc(140,-155,52,0,6.3); fill_ol(cr,"#E0A84E",6)
    cr.arc(125,-170,7,0,6.3); cr.arc(160,-170,7,0,6.3); cr.set_source_rgb(*OL); cr.fill()
    poly(cr,[(132,-145),(152,-145),(142,-132)]); cr.set_source_rgb(*OL); cr.fill()
    cr.restore()
def sc9(cr,t,lt,u):
    layer(cr,t,1.0)
    # arena floor (sand) on top, underground rooms below
    cr.rectangle(-2400,-40,4800,100); fill_ol(cr,"#E9D3A0",7)
    cr.rectangle(-2400,60,4800,1400); cr.set_source_rgb(*hx("#8A6A4A")); cr.fill()
    for k,x in enumerate(range(-1200,1300,400)):
        rrect(cr,x+20,160,340,300,24); fill_ol(cr,"#5A4433",6)
        cr.move_to(x+60,460); cr.line_to(x+60,250); cr.arc(x+190,250,130,math.pi,0); cr.line_to(x+320,460); cr.set_source_rgba(0,0,0,0.25); cr.fill()
    # lift shaft in the middle
    rp=ease((t-EV['raised']+0.1)/1.3)
    cr.rectangle(-150,60,300,400); cr.set_source_rgb(*hx("#4A3628")); cr.fill()
    py=lerp(440,-40,rp)
    line(cr,[(-140,60),(-140,460)],8,"#7A4E2D"); line(cr,[(140,60),(140,460)],8,"#7A4E2D")
    # trapdoor opens
    op=min(1,max(0,(t-EV['raised']+0.4)/0.4))
    cr.save(); cr.translate(-150,-40); cr.rotate(-1.3*op); rrect(cr,0,0,150,22,4); fill_ol(cr,"#9C6436",5); cr.restore()
    cr.save(); cr.translate(150,-40); cr.rotate(1.3*op); rrect(cr,-150,0,150,22,4); fill_ol(cr,"#9C6436",5); cr.restore()
    rrect(cr,-140,py,280,24,6); fill_ol(cr,"#9C6436",6)
    lion(cr,-10,py,0.72)
    # rope + workers turning the winch
    for k,x in enumerate((-520,520)): smallman(cr,x,460,0.28,t,k,flip=1 if x<0 else -1,pose="pull",vid=k+2)
    cr.identity_matrix()
    label(cr,"TUNNELS",540,330,pop(t,EV['tunnels']-0.1),"#FFFFFF",64)
    label(cr,"LIFTS",540,450,pop(t,EV['lifts']-0.1),"#FFD23F",64)
def sc10(cr,t,lt,u):
    colosseum(cr,t,4.0,flags=pop(t,EV['opened']-0.3),crowd=1.0)
    layer(cr,t,1.0)
    for k in range(5): smallman(cr,-900+k*420,60,0.24,t,k,flip=1 if k%2 else -1,pose="cheer",vid=k)
    if t>EV['opened']:
        rnd=random.Random(5); cr.identity_matrix()
        for k in range(70):
            x=rnd.uniform(0,W); v=rnd.uniform(120,260); y=-50+((t-EV['opened'])*v+rnd.uniform(0,900))%1300
            cr.save(); cr.translate(x,y); cr.rotate(t*3+k); cr.rectangle(-9,-5,18,10); cr.set_source_rgb(*rnd.choice([hx("#E53935"),hx("#FFD23F"),hx("#4FC3F7"),hx("#81C784")])); cr.fill(); cr.restore()
    cr.identity_matrix()
    label(cr,"80 AD",540,330,pop(t,EV['ad80']-0.1),"#FFD23F",72)
    label(cr,"100 DAYS OF GAMES",540,450,pop(t,EV['d100']-0.1),"#FFFFFF",60)
def sc11(cr,t,lt,u):
    colosseum(cr,t,4.0,ruin=True)
    layer(cr,t,1.0)
    for k in range(3): smallman(cr,-700+((t*60+k*300)%1200),60,0.22,t,k,flip=1,pose="walk",vid=k+3,shirt=["#4FA3D9","#E57373","#81C784"][k])
    cr.identity_matrix()
    label(cr,"~2,000 YEARS",540,330,pop(t,EV['y2000']-0.1),"#FFD23F",72)
    label(cr,"STILL STANDING",540,450,pop(t,EV['standing']-0.1),"#FFFFFF",60)
SCALE=[146.83,164.81,174.61,196.0,220.0,246.94,261.63,293.66]   # D dorian: Roman feel
def SFX(add,L):
    tone,noise,thud,pop,clink,chime=L['tone'],L['noise'],L['thud'],L['pop'],L['clink'],L['chime']
    for k in ('held','ten','ad70','nero','m3','km','cranes','clamps','t300','a80','m48','thousands','prisoners','tunnels','lifts','ad80','d100','y2000','standing'): add(pop(),EV[k]-0.05,0.10)
    for k in range(10): add(noise(0.25,12)*0.4,EV['drained']+k*0.22,0.05)                  # water draining
    for k in range(5): add(clink(),EV['building']-0.2+k*0.12,0.08)                            # stakes
    add(thud(),EV['dug'],0.3); add(noise(0.6,5)*0.3,EV['filled'],0.12)                        # concrete pour
    for k in ('lime','ash','rubble'): add(pop(),EV[k]-0.05,0.10)
    for k in range(int((S[4]-S[3])*3)): add(clink(),S[3]+k/3,0.06)                           # chisels
    for k in ('stone','cut','tivoli'): add(noise(0.15,40)*0.6+tone(1800,0.15,30),EV[k]+0.2,0.16)
    for k in range(int((S[5]-S[4])*2)): add(thud()*0.5,S[4]+0.25+k*0.5,0.12)                  # hooves
    for k in range(int((S[6]-S[5])*1.5)): add(tone(180,0.25,8,(1,0.5)),S[5]+0.3+k/1.5,0.08)   # wheel creak
    add(thud(),EV['clamps']+0.05,0.45); add(tone(2600,0.4,8),EV['clamps']+0.08,0.12)        # clamp lands
    for k in range(8): add(thud(),EV['level']+k*(EV['tall']-EV['level'])/8,0.25)
    add(tone(300,0.5,4)+tone(450,0.5,4),EV['raised'],0.12); add(tone(140,0.8,3,(1,0.7,0.5))*0.8,EV['fight']-0.2,0.25)  # lift + roar
    add(chime(),EV['opened'],0.10)
    for k in range(12): add(noise(0.3,6)*0.25,EV['opened']+0.2+k*0.25,0.06)                 # crowd
SCENES={0:sc0,1:sc1,2:sc2,3:sc3,4:sc4,5:sc5,6:sc6,7:sc7,8:sc8,9:sc9,10:sc10,11:sc11}
if __name__=="__main__": E.run(EPDIR)
