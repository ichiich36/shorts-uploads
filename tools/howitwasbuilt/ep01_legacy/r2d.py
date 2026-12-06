import cairo, math, random, json, sys, numpy as np, subprocess, soundfile as sf
W,H,FPS=1080,1920,30
cues=json.load(open("/home/user/d2/cues.json")); DUR=cues[-1][1]+1.0; NF=int(DUR*FPS)
OL=(0.20,0.13,0.10)  # outline color
def hx(h): h=h.lstrip('#'); return tuple(int(h[i:i+2],16)/255 for i in (0,2,4))
def ease(x): x=min(max(x,0),1); return x*x*(3-2*x)
def lerp(a,b,x): return a+(b-a)*x
def back(x):  # ease out back
    x=min(max(x,0),1); c=1.7; return 1+(c+1)*(x-1)**3+c*(x-1)**2
def fill_ol(cr,col,lw=7):
    cr.set_source_rgb(*hx(col) if isinstance(col,str) else col); cr.fill_preserve()
    cr.set_source_rgb(*OL); cr.set_line_width(lw); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.stroke()
def rrect(cr,x,y,w,h,r):
    cr.new_sub_path(); cr.arc(x+w-r,y+r,r,-math.pi/2,0); cr.arc(x+w-r,y+h-r,r,0,math.pi/2)
    cr.arc(x+r,y+h-r,r,math.pi/2,math.pi); cr.arc(x+r,y+r,r,math.pi,1.5*math.pi); cr.close_path()
def poly(cr,pts):
    cr.move_to(*pts[0]); [cr.line_to(*p) for p in pts[1:]]; cr.close_path()
def limb(cr,pts,w,col):
    for lw,c in ((w+12,OL),(w,hx(col))):
        cr.set_source_rgb(*c); cr.set_line_width(lw); cr.set_line_cap(cairo.LINE_CAP_ROUND); cr.set_line_join(cairo.LINE_JOIN_ROUND)
        cr.move_to(*pts[0]); [cr.line_to(*p) for p in pts[1:]]; cr.stroke()

# ---------------- timeline
c1,c2,c3,c4=cues
T2=c2[0]-0.15; T3=c3[0]-0.15; T4=c4[0]-0.15
NROWS=9
def rows_at(t):  # continuous number of rows placed
    if t<T2: return lerp(1,4,ease(t/T2))
    if t<T3: return 4+ (t-T2)/(T3-T2)*1.0
    if t<T4: return 5+(t-T3)/(T4-T3)*4.0
    return 9
def cap_at(t): return back((t-(T4+0.5))/0.45) if t>T4+0.5 else 0
# camera keyframes (x,y,zoom) in world; world: ground y=0, pyramid center x=0, base width 900
def cam(t):
    K=[(0,(0,-380,0.85)),(T2-0.3,(30,-400,0.95)),(T2,(700,-260,1.6)),(T3-0.25,(820,-300,1.7)),
       (T3,(0,-420,1.05)),(T4-0.2,(0,-460,1.12)),(T4+0.15,(0,-520,0.88)),(DUR,(0,-520,0.84))]
    for (ta,a),(tb,b) in zip(K,K[1:]):
        if ta<=t<=tb:
            x=ease((t-ta)/max(tb-ta,1e-3)) if tb-ta>0.4 else ease((t-ta)/max(tb-ta,1e-3))
            return tuple(lerp(a[i],b[i],x) for i in range(3))
    return K[-1][1]
def layer(cr,t,p):
    cx,cy,z=cam(t); zz=1+(z-1)*p
    cr.identity_matrix(); cr.translate(W/2,H*0.40); cr.scale(zz,zz); cr.translate(-cx*p,-cy*p - (1-p)*0)
random.seed(4)
dunes=[]
for k,(col,yy,amp,p) in enumerate([("#F6D28E",-120,60,0.25),("#EDB866",-40,50,0.45)]):
    pts=[(x, yy - amp*(0.5+0.5*math.sin(x/260+k*2))-random.uniform(0,15)) for x in range(-2600,2700,100)]
    dunes.append((col,pts,p))
clouds=[(random.uniform(-1400,1400),random.uniform(-1500,-950),random.uniform(0.7,1.3)) for _ in range(6)]
palms=[(-900,0.85),(-1080,1.0),(1150,0.9),(1350,0.75),(-1500,0.8)]
rocks=[(random.uniform(-1800,1800),random.uniform(30,700),random.uniform(20,55)) for _ in range(18)]
def draw_sky(cr,t):
    g=cairo.LinearGradient(0,0,0,H); g.add_color_stop_rgb(0,*hx("#4FB3F0")); g.add_color_stop_rgb(0.55,*hx("#A9E0FA")); g.add_color_stop_rgb(0.75,*hx("#FFE9B8"))
    cr.identity_matrix(); cr.set_source(g); cr.paint()
    # sun with rays
    layer(cr,t,0.08); sx,sy=330,-560
    cr.save(); cr.translate(sx,sy); cr.rotate(t*0.25)
    for i in range(14):
        cr.save(); cr.rotate(i*2*math.pi/14); poly(cr,[(0,-180),(40,-480),(-40,-480)]); cr.set_source_rgba(1,0.95,0.7,0.35); cr.fill(); cr.restore()
    cr.restore()
    cr.arc(sx,sy,150,0,2*math.pi); fill_ol(cr,"#FFD54F",8)
    for (x,y,s) in clouds:
        layer(cr,t,0.12); xx=x+t*25*s
        cr.save(); cr.translate(xx,y); cr.scale(s,s)
        cr.new_path()
        for dx,dy,r in [(-90,10,60),(-20,-30,85),(70,0,65),(0,25,70)]: cr.new_sub_path(); cr.arc(dx,dy,r,0,2*math.pi)
        cr.set_source_rgb(1,1,1); cr.fill_preserve(); cr.restore()
def draw_dunes(cr,t):
    for col,pts,p in dunes:
        layer(cr,t,p); cr.move_to(pts[0][0],600); [cr.line_to(*q) for q in pts]; cr.line_to(pts[-1][0],600); cr.close_path(); fill_ol(cr,col,6)
    # distant pyramids
    layer(cr,t,0.35)
    for (x,s,col) in [(-820,0.9,"#E8B25E"),(-520,0.55,"#E2A852"),(900,0.7,"#E8B25E")]:
        poly(cr,[(x-260*s,-60),(x,-60-330*s),(x+260*s,-60)]); fill_ol(cr,col,6)
        poly(cr,[(x,-60-330*s),(x+260*s,-60),(x+40*s,-60)]); cr.set_source_rgba(0,0,0,0.12); cr.fill()
def palm(cr,x,s,t):
    cr.save(); cr.translate(x,0); cr.scale(s,s)
    sw=math.sin(t*1.8+x)*0.04
    cr.move_to(-18,0); cr.curve_to(-10,-150,10+sw*300,-300,25+sw*500,-420); cr.line_to(50+sw*500,-410); cr.curve_to(35,-300,20,-150,18,0); cr.close_path(); fill_ol(cr,"#B0753A",7)
    tx,ty=37+sw*500,-420
    for i,a in enumerate([-160,-120,-60,-20,-95]):
        a=math.radians(a)+sw*2; L=200
        ex,ey=tx+math.cos(a)*L,ty+math.sin(a)*L*0.55+60
        cr.move_to(tx,ty); cr.curve_to(tx+math.cos(a)*L*0.5,ty-80,ex,ey-40,ex,ey+30); cr.curve_to(ex-10,ey-10,tx+math.cos(a)*L*0.4,ty-30,tx,ty+15); cr.close_path()
        fill_ol(cr,"#4CAF50" if i%2 else "#3E9B47",6)
    cr.restore()
BW,BH=124,76
def draw_pyramid(cr,t):
    layer(cr,t,0.6)
    r=rows_at(t); full=int(r); frac=r-full
    rows=[]
    for i in range(NROWS):
        n=NROWS-i; rows.append(n)
    # ramp (straight, right side)
    rh=min(full,8)*BH; RX=(NROWS-min(full,8))*BW/2-10
    if rh>0:
        poly(cr,[(430,0),(430+rh*2.6,0),(430,-rh)] if False else [(RX-200,0),(RX+1600,0),(RX+1600,-6),(RX+40,-rh),(RX-200,-rh)])
        fill_ol(cr,"#D99A4E",7)
        for k in range(1,12):
            x=RX+k*140 
            if x<RX+1600: cr.move_to(x,0); cr.line_to(x, -6-(rh-6)*(1-(x-RX-40)/1560) if x>RX+40 else -rh); cr.set_source_rgba(*OL,0.25); cr.set_line_width(3); cr.stroke()
    for i in range(NROWS):
        n=NROWS-i; y=-(i+1)*BH; x0=-n*BW/2
        if i<full: drop=0; alpha=1
        elif i==full and frac>0: drop=(1-back(frac*1.3))*-500 if frac*1.3<1 else 0; 
        else: continue
        for j in range(n):
            col="#F3D08A" if (i+j)%2 else "#EBC277"
            rrect(cr,x0+j*BW+3,y+drop+3,BW-6,BH-6,10); fill_ol(cr,col,6)
            cr.move_to(x0+j*BW+16,y+drop+16); cr.line_to(x0+j*BW+BW-30,y+drop+16); cr.set_source_rgba(1,1,1,0.45); cr.set_line_width(5); cr.stroke()
    cp=cap_at(t)
    if cp>0:
        y=-(NROWS)*BH; d=(1-cp)*-700
        poly(cr,[(-60,y+d),(0,y-90+d),(60,y+d)]); fill_ol(cr,"#FFC928",7)
        poly(cr,[(0,y-90+d),(60,y+d),(15,y+d)]); cr.set_source_rgba(1,1,1,0.35); cr.fill()
        if cp>=0.99:
            k=min((t-(T4+0.95))/0.6,1)
            for i in range(10):
                a=i*2*math.pi/10+t; rr=80+180*k
                cr.save(); cr.translate(math.cos(a)*rr, y-50+math.sin(a)*rr); cr.rotate(t*3)
                poly(cr,[(0,-22),(6,-6),(22,0),(6,6),(0,22),(-6,6),(-22,0),(-6,-6)]); cr.set_source_rgba(1,0.93,0.4,max(0,1-k*0.7)); cr.fill(); cr.restore()
def worker(cr,x,y,t,ph,shirt,ang=0,flip=1):
    cr.save(); cr.translate(x,y); cr.rotate(ang); cr.scale(flip,1)
    s=math.sin(t*9+ph)
    limb(cr,[(0,-60),(-14+16*s,-10),(-24+26*s,0)],14,"#C47A45")
    limb(cr,[(0,-60),(14-16*s,-10),(24-26*s,0)],14,"#C47A45")
    rrect(cr,-26,-125,52,72,16); fill_ol(cr,shirt,6)
    limb(cr,[(4,-108),(40,-95),(70,-100)],12,"#C47A45")
    cr.arc(0,-150,28,0,2*math.pi); fill_ol(cr,"#C47A45",6)
    cr.arc(-6,-160,28,math.pi*1.05,math.pi*1.95); cr.close_path(); fill_ol(cr,"#2B2018",5)
    cr.arc(10,-152,4,0,2*math.pi); cr.set_source_rgb(*OL); cr.fill()
    cr.restore()
def draw_ramp_workers(cr,t):
    layer(cr,t,0.6)
    full=int(rows_at(t)); rh=min(full,8)*BH; RX=(NROWS-min(full,8))*BW/2-10
    if rh<=0: return
    slope=math.atan2(rh-6,1560)
    for b in range(3):
        u=((t*0.06+b*0.33)%1.0)   # position along ramp 0 bottom .. 1 top
        x=RX+40+1560*(1-u); y=-6-(rh-6)*u
        cr.save(); cr.translate(x,y); cr.rotate(-slope)
        rrect(cr,-10,-14,190,18,8); fill_ol(cr,"#9C6436",5)
        rrect(cr,10,-104,150,92,12); fill_ol(cr,"#EBC277",6)
        for w in range(3):
            wx=-70-w*85
            cr.move_to(10,-60); cr.line_to(wx,-100); cr.set_source_rgb(*hx("#7A5230")); cr.set_line_width(5); cr.stroke()
        cr.restore()
        for w in range(3):
            wx=x-(70+w*85)*math.cos(slope); wy=y-(70+w*85)*math.sin(slope)
            worker(cr,wx,wy,t,w*1.3+b,["#FFFFFF","#4FA3D9","#FFFFFF"][w],-slope*0.5,-1)
    # ground workers dragging toward ramp
    for w in range(2):
        wx=RX+1650+((-t*60+w*400)%800); worker(cr,wx,40,t,w,"#FFFFFF",0,-1)
def draw_fore(cr,t):
    for x,s in palms: layer(cr,t,0.75); palm(cr,x,s,t)
    layer(cr,t,1.0)
    cr.move_to(-3000,60); 
    for x in range(-3000,3100,200): cr.line_to(x,60+18*math.sin(x/170))
    cr.line_to(3000,1600); cr.line_to(-3000,1600); cr.close_path(); fill_ol(cr,"#F2B95E",7)
    for x,y,r in rocks:
        cr.save(); cr.translate(x,y+60); cr.scale(1,0.6); cr.arc(0,0,r,math.pi,2*math.pi); cr.close_path(); cr.restore(); fill_ol(cr,"#C98B47",5)
# ---------------- character "Nefi"
aud,asr=sf.read("/home/user/d2/vo.wav")
def rms(t):
    a=int(t*asr); b=int((t+1/FPS)*asr)
    return float(np.sqrt(np.mean(aud[a:b]**2))) if a<len(aud)-10 else 0.0
R90=np.percentile([rms(f/FPS) for f in range(NF) if rms(f/FPS)>0],90)
def mouth_open(t): return min(1.0, max(0.0,(rms(t)/R90-0.15)*1.4))
def draw_char(cr,t,f):
    cr.identity_matrix()
    pop=back(t/0.35)
    bob=math.sin(t*2*math.pi*1.2)*8; sq=1+0.015*math.sin(t*2*math.pi*2.4)
    cx,by=W*0.5,H+40
    cr.translate(cx,by+bob); cr.scale(pop*0.7,pop*0.7*sq); cr.translate(0,0)
    # arms behind? pointing arm logic
    point = 1 if (c3[0]-0.1<=t<=c3[1]+0.2) or (t>c4[0]) else 0
    wave = c1[0]<t<c1[0]+1.2
    # body
    cr.move_to(-230,0); cr.curve_to(-230,-300,-170,-430,0,-440); cr.curve_to(170,-430,230,-300,230,0); cr.close_path(); fill_ol(cr,"#FFFFFF",9)
    cr.move_to(-40,-430); cr.line_to(0,-330); cr.line_to(40,-430); cr.set_source_rgb(*OL); cr.set_line_width(6); cr.stroke()
    # belt
    rrect(cr,-215,-150,430,46,14); fill_ol(cr,"#2FA39A",7)
    # collar necklace
    for k,col in enumerate(["#2FA39A","#F4C430","#3C6FD1"]):
        r1=175-k*38
        cr.new_path(); cr.arc(0,-455,r1,0.15*math.pi,0.85*math.pi); cr.arc_negative(0,-455,r1-38,0.85*math.pi,0.15*math.pi); cr.close_path(); fill_ol(cr,col,6)
    # left arm (viewer left) rests / waves
    if wave:
        a=math.sin(t*14)*0.35
        limb(cr,[(-200,-360),(-310,-480),(-330+60*a,-640)],48,"#E0A46E")
        cr.arc(-330+60*a,-660,40,0,2*math.pi); fill_ol(cr,"#E0A46E",8)
    else:
        limb(cr,[(-200,-360),(-270,-230),(-230,-120)],48,"#E0A46E")
    # right arm pointing up to pyramid
    if point:
        k=ease((t-(c3[0]-0.1))/0.25) if t<c4[0] else ease((t-c4[0])/0.25)
        hx_=lerp(240,330,k); hy=lerp(-140,-760,k)
        limb(cr,[(200,-360),(lerp(280,320,k),lerp(-250,-560,k)),(hx_,hy)],48,"#E0A46E")
        cr.arc(hx_,hy,40,0,2*math.pi); fill_ol(cr,"#E0A46E",8)
        limb(cr,[(hx_+5,hy-20),(hx_+5,hy-80)],20,"#E0A46E")
    else:
        limb(cr,[(200,-360),(270,-230),(230,-120)],48,"#E0A46E")
    # neck & head
    cr.save(); cr.translate(0,-500); cr.rotate(0.04*math.sin(t*2.2))
    rrect(cr,-45,-60,90,90,30); fill_ol(cr,"#E0A46E",8)
    hy=-260
    # hair back
    cr.new_path(); cr.arc(0,hy-20,275,math.pi,2*math.pi); cr.line_to(275,hy+150); cr.line_to(-275,hy+150); cr.close_path(); fill_ol(cr,"#1E1A2B",9)
    # face
    cr.arc(0,hy+20,235,0,2*math.pi); fill_ol(cr,"#E0A46E",9)
    # ears
    for s in (-1,1):
        cr.save(); cr.translate(s*235,hy+30); cr.scale(0.6,1); cr.arc(0,0,45,0,2*math.pi); cr.restore(); fill_ol(cr,"#E0A46E",8)
        cr.arc(s*240,hy+95,14,0,2*math.pi); fill_ol(cr,"#F4C430",5)  # earring
    # bangs
    cr.move_to(-260,hy-20); cr.curve_to(-250,hy-300,250,hy-300,260,hy-20); cr.line_to(200,hy-60)
    for i in range(6): cr.line_to(150-i*70,hy-100+ (25 if i%2 else 0))
    cr.line_to(-230,hy-40); cr.close_path(); fill_ol(cr,"#1E1A2B",9)
    # headband with gem
    cr.move_to(-250,hy-110); cr.curve_to(-120,hy-175,120,hy-175,250,hy-110); cr.set_source_rgb(*OL); cr.set_line_width(40); cr.set_line_cap(cairo.LINE_CAP_ROUND); cr.stroke()
    cr.move_to(-250,hy-110); cr.curve_to(-120,hy-175,120,hy-175,250,hy-110); cr.set_source_rgb(*hx("#F4C430")); cr.set_line_width(26); cr.stroke()
    poly(cr,[(0,hy-200),(34,hy-158),(0,hy-116),(-34,hy-158)]); fill_ol(cr,"#3C6FD1",6)
    # eyes
    blink = (t%3.1)<0.12
    look=8 if point else 0
    for s in (-1,1):
        ex,ey=s*92,hy+15
        if blink:
            cr.move_to(ex-45,ey); cr.curve_to(ex-20,ey+22,ex+20,ey+22,ex+45,ey); cr.set_source_rgb(*OL); cr.set_line_width(9); cr.stroke()
        else:
            cr.save(); cr.translate(ex,ey); cr.scale(1,1.25); cr.arc(0,0,50,0,2*math.pi); cr.restore(); fill_ol(cr,"#FFFFFF",8)
            cr.arc(ex+8,ey+8-look*2,26,0,2*math.pi); cr.set_source_rgb(*hx("#2B1B12")); cr.fill()
            cr.arc(ex+16,ey-2-look*2,9,0,2*math.pi); cr.set_source_rgb(1,1,1); cr.fill()
        # brows
        lift=-18 if (c1[0]<t<c1[0]+0.8 or t>c4[0]) else 0
        cr.move_to(ex-40,ey-85+lift+ (s*6)); cr.line_to(ex+40,ey-85+lift-(s*6)); cr.set_source_rgb(*hx("#1E1A2B")); cr.set_line_width(16); cr.set_line_cap(cairo.LINE_CAP_ROUND); cr.stroke()
    # cheeks
    for s in (-1,1):
        cr.save(); cr.translate(s*150,hy+100); cr.scale(1,0.6); cr.arc(0,0,34,0,2*math.pi); cr.restore(); cr.set_source_rgba(*hx("#F27B6B"),0.55); cr.fill()
    # nose
    cr.move_to(-6,hy+70); cr.curve_to(4,hy+90,4,hy+95,-10,hy+100); cr.set_source_rgb(*OL); cr.set_line_width(7); cr.stroke()
    # mouth
    mo=mouth_open(t); my=hy+150
    if mo<0.08:
        cr.move_to(-50,my); cr.curve_to(-20,my+28,20,my+28,50,my); cr.set_source_rgb(*OL); cr.set_line_width(9); cr.stroke()
    else:
        h=20+70*mo; w=50+18*mo
        cr.move_to(-w,my-5); cr.curve_to(-w,my+h,w,my+h,w,my-5); cr.close_path(); fill_ol(cr,"#7A1F2B",9)
        cr.save(); cr.move_to(-w,my-5); cr.curve_to(-w,my+h,w,my+h,w,my-5); cr.close_path(); cr.clip()
        cr.arc(0,my+h*0.75,w*0.6,0,2*math.pi); cr.set_source_rgb(*hx("#F06A6A")); cr.fill()
        rrect(cr,-w*0.7,my-12,w*1.4,18,6); cr.set_source_rgb(1,1,1); cr.fill(); cr.restore()
    cr.restore()
# dust
dust=[(random.uniform(0,W),random.uniform(0,H),random.uniform(2,7),random.uniform(20,70)) for _ in range(40)]
def draw_dust(cr,t):
    cr.identity_matrix()
    for x,y,r,v in dust:
        xx=(x-v*t*1.5)%W; yy=y+10*math.sin(t+x)
        cr.arc(xx,yy,r,0,2*math.pi); cr.set_source_rgba(1,0.93,0.75,0.55); cr.fill()
def render(t,f):
    surf=cairo.ImageSurface(cairo.FORMAT_RGB24,W,H); cr=cairo.Context(surf)
    draw_sky(cr,t); draw_dunes(cr,t); draw_pyramid(cr,t); draw_ramp_workers(cr,t); draw_fore(cr,t); draw_dust(cr,t); draw_char(cr,t,f)
    # vignette
    cr.identity_matrix(); g=cairo.RadialGradient(W/2,H/2,H*0.35,W/2,H/2,H*0.75); g.add_color_stop_rgba(0,0,0,0,0); g.add_color_stop_rgba(1,0,0,0,0.25); cr.set_source(g); cr.paint()
    return surf
if __name__=="__main__":
    if sys.argv[1]=="test":
        for t in map(float,sys.argv[2:]): render(t,int(t*FPS)).write_to_png(f"/home/user/d2/t_{t}.png")
    else:
        ff=subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","rawvideo","-pix_fmt","bgra","-s",f"{W}x{H}","-r",str(FPS),"-i","-",
          "-i","/home/user/d2/mix.wav","-filter_complex",f"[0:v]ass=/home/user/d2/subs.ass,format=yuv420p[v];[1:a]apad=whole_dur={DUR},aformat=sample_rates=48000[a]",
          "-map","[v]","-map","[a]","-c:v","libx264","-crf","18","-preset","slow","-c:a","aac","-b:a","192k","-movflags","+faststart","/home/user/d2/out.mp4"],stdin=subprocess.PIPE)
        for f in range(NF):
            s=render(f/FPS,f); ff.stdin.write(bytes(s.get_data()))
        ff.stdin.close(); ff.wait(); print("done",ff.returncode,NF)
