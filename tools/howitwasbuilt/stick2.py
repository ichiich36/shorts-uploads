import cairo, math
OL=(0.05,0.05,0.07); LW=16
def hx(h): h=h.lstrip('#'); return tuple(int(h[i:i+2],16)/255 for i in (0,2,4))
def dk(h,f=0.78): return tuple(c*f for c in hx(h))
def ell_p(x,y,rx,ry,rot=0):
    def f(cr): cr.save(); cr.translate(x,y); cr.rotate(rot); cr.scale(rx,ry); cr.new_sub_path(); cr.arc(0,0,1,0,2*math.pi); cr.restore()
    return f
def poly_p(pts):
    def f(cr): cr.move_to(*pts[0]); [cr.line_to(*p) for p in pts[1:]]; cr.close_path()
    return f
def rr_p(x,y,w,h,r):
    def f(cr):
        cr.new_sub_path(); cr.arc(x+w-r,y+r,r,-math.pi/2,0); cr.arc(x+w-r,y+h-r,r,0,math.pi/2); cr.arc(x+r,y+h-r,r,math.pi/2,math.pi); cr.arc(x+r,y+r,r,math.pi,1.5*math.pi); cr.close_path()
    return f
SOFT=True
def shape(cr,pf,base,dark=None,sh=(26,20),lw=LW):
    b=hx(base); d=dark if dark is not None else dk(base,0.72)
    cr.new_path(); pf(cr)
    if SOFT:
        x1,y1,x2,y2=cr.path_extents()
        g=cairo.LinearGradient(x1+(x2-x1)*0.25,y1+(y2-y1)*0.1,x2,y2)
        g.add_color_stop_rgb(0,*[min(1,c*1.04+0.03) for c in b]); g.add_color_stop_rgb(0.5,*b); g.add_color_stop_rgb(1,*d)
        cr.set_source(g); cr.fill()
    else:
        cr.set_source_rgb(*d); cr.fill()
        cr.save(); cr.new_path(); pf(cr); cr.clip(); cr.translate(-sh[0],-sh[1]); cr.new_path(); pf(cr); cr.set_source_rgb(*b); cr.fill(); cr.restore()
    if lw: cr.new_path(); pf(cr); cr.set_source_rgb(*OL); cr.set_line_width(lw); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.stroke()
def line(cr,pts,w,col=None,cap=cairo.LINE_CAP_ROUND):
    cr.new_path(); cr.set_source_rgb(*(hx(col) if isinstance(col,str) else (col or OL))); cr.set_line_width(w); cr.set_line_cap(cap); cr.set_line_join(cairo.LINE_JOIN_ROUND)
    cr.move_to(*pts[0]); [cr.line_to(*p) for p in pts[1:]]; cr.stroke()
def sleeve(cr,pts,w,col):
    line(cr,pts,w+LW*2); line(cr,pts,w,dk(col,0.8)); line(cr,pts,w*0.8,dk(col,0.9))
    cr.save(); cr.translate(-5,-5); line(cr,pts,w*0.55,hx(col)); cr.restore()
HY=-940; HR=215; LEG=120
O={"egypt":dict(sl="#F4EEDD",to="#F4EEDD",pa="#F4EEDD",sh="#A8743F"),
   "china":dict(sl="#3A6FB0",to="#3A6FB0",pa="#2B3A55",sh="#2A2A2A"),
   "rome": dict(sl="#C8372D",to="#C8372D",pa="#C8372D",sh="#7A4E2D"),
   "romeb":dict(sl="#D9C7A0",to="#D9C7A0",pa="#D9C7A0",sh="#7A4E2D"),
   "modern":dict(sl="#FF7A1A",to="#FF7A1A",pa="#3F5F8C",sh="#5A3B22")}
_TAN=0.0
def stick(cr,pts,w=None,col=None):
    global _TAN
    # thin black stick limb, smoothly curved through the elbow point
    cr.new_path(); cr.set_source_rgb(*OL); cr.set_line_width(LW+2); cr.set_line_cap(cairo.LINE_CAP_ROUND)
    if len(pts)==3:
        (x0,y0),(x1,y1),(x2,y2)=pts; cx,cy=2*x1-(x0+x2)/2,2*y1-(y0+y2)/2
        c2=(x2+(cx-x2)*2/3,y2+(cy-y2)*2/3)
        cr.move_to(x0,y0); cr.curve_to(x0+(cx-x0)*2/3,y0+(cy-y0)*2/3,c2[0],c2[1],x2,y2)
        _TAN=math.atan2(x2-c2[0],-(y2-c2[1]))
    else:
        cr.move_to(*pts[0]); [cr.line_to(*p) for p in pts[1:]]
        _TAN=math.atan2(pts[-1][0]-pts[-2][0],-(pts[-1][1]-pts[-2][1]))
    cr.stroke()
def _taper(cr,p0,c,p1,w0,w1,n=14):
    # filled stroke along a quadratic curve, tapering from w0 to w1, round tip
    P=[];N=[]
    for i in range(n):
        u=i/(n-1)
        x=(1-u)**2*p0[0]+2*(1-u)*u*c[0]+u*u*p1[0]; y=(1-u)**2*p0[1]+2*(1-u)*u*c[1]+u*u*p1[1]
        dx=2*(1-u)*(c[0]-p0[0])+2*u*(p1[0]-c[0]); dy=2*(1-u)*(c[1]-p0[1])+2*u*(p1[1]-c[1]); L=math.hypot(dx,dy) or 1
        P.append((x,y)); N.append((-dy/L,dx/L))
    W=[(w0+(w1-w0)*i/(n-1))/2 for i in range(n)]
    cr.new_path(); cr.move_to(P[0][0]+N[0][0]*W[0],P[0][1]+N[0][1]*W[0])
    for i in range(1,n): cr.line_to(P[i][0]+N[i][0]*W[i],P[i][1]+N[i][1]*W[i])
    ang=math.atan2(N[-1][1],N[-1][0]); cr.arc_negative(P[-1][0],P[-1][1],W[-1],ang,ang-math.pi)
    for i in range(n-1,-1,-1): cr.line_to(P[i][0]-N[i][0]*W[i],P[i][1]-N[i][1]*W[i])
    cr.close_path(); cr.fill()
def glove(cr,x,y,ang=None,kind="fist",s=1.0):
    # hand with defined, bendable fingers: shaped palm + tapered, curved fingers with gaps
    if ang is None: ang=_TAN
    if kind=="thumb": ang=ang*0.25
    s*=1.75
    cr.save(); cr.translate(x,y); cr.rotate(ang); cr.scale(-s if x>0 else s,s)
    cr.set_source_rgb(*OL)
    # palm grows straight out of the arm: starts exactly at arm width, widens smoothly, no cuff
    hw=(LW+2)/2/s
    cr.new_path(); cr.move_to(-hw,10); cr.line_to(-hw,0); cr.curve_to(-hw,-10,-14,-14,-14,-22); cr.curve_to(-14,-29,-8,-31,0,-31)
    cr.curve_to(8,-31,14,-29,14,-22); cr.curve_to(14,-14,hw,-10,hw,0); cr.line_to(hw,10); cr.close_path(); cr.fill()
    T=_taper
    if kind=="open":   # fingers close together, slight fan, rooted inside the palm
        T(cr,(-9,-22),(-11,-44),(-12,-58),10,7.5); T(cr,(0,-24),(0,-48),(0,-63),10,7.5); T(cr,(9,-22),(11,-44),(12,-57),10,7.5)
        T(cr,(-5,-12),(-23,-15),(-28,-32),12,7.5)
    elif kind=="point":
        T(cr,(-7,-24),(-8,-48),(-7,-68),10,7.5)
        T(cr,(3,-26),(8,-40),(12,-30),10,8); T(cr,(10,-22),(17,-34),(18,-24),10,8)
        T(cr,(-9,-10),(-20,-18),(-14,-28),10,8)
    elif kind=="thumb":
        for bx in (-5,4,12): T(cr,(bx,-24),(bx+4,-38),(bx+7,-28),10,8)
        T(cr,(-9,-16),(-20,-36),(-14,-54),11,8)
    else:  # fist
        for bx in (-9,0,9): T(cr,(bx,-24),(bx+4,-38),(bx+6,-28),10,8)
        T(cr,(-9,-8),(-20,-20),(-9,-24),10,8)
    cr.restore()
def legs(cr,out,step=0.0,t=0.0):
    for sx in (-1,1):
        hx_,hy_=sx*38,-330-LEG; ax,ay=sx*48,-40
        bend=sx*(10+4*math.sin(t*2*math.pi*0.24+sx))
        if step>0:   # walking: feet lift in turn, knees bend outward while lifted
            lift=max(0.0,math.sin(t*2*math.pi*1.5+(0 if sx<0 else math.pi)))*step
            ay-=55*lift; ax+=sx*6*lift; bend+=sx*35*lift
        spline(cr,chain((hx_,hy_),(ax,ay),bend,7),LW+2)
        cr.new_path(); cr.move_to(ax-sx*14,ay-18); cr.curve_to(ax+sx*20,ay-30,ax+sx*62,ay-22,ax+sx*66,ay+4)
        cr.curve_to(ax+sx*66,ay+18,ax+sx*50,ay+22,ax+sx*20,ay+22); cr.curve_to(ax-sx*14,ay+22,ax-sx*22,ay+6,ax-sx*14,ay-18); cr.close_path()
        cr.set_source_rgb(*OL); cr.fill()
_SLV={}
def c_sl(out): return O[out]["to"]
def body(cr,out):
    c=O[out]
    torso=lambda cr:(cr.move_to(-50,-702),cr.curve_to(-92,-702,-116,-680,-116,-635),cr.curve_to(-118,-540,-112,-450,-104,-380),cr.line_to(104,-380),cr.curve_to(112,-450,118,-540,116,-635),cr.curve_to(116,-680,92,-702,50,-702),cr.close_path())
    # tunic + sleeves as ONE shape: sleeves stretch from the shoulder seam to an opening that follows the arm
    def sleeve(sd):
        if sd in _ARMPTS:
            # opening centred on the arm: walk along the arm until the whole opening is clear of the torso edge
            L=64
            while True:
                O,d=_along(_ARMPTS[sd],L); n=(-d[1],d[0])
                inner=min(abs(O[0]+n[0]*30),abs(O[0]-n[0]*30))
                if inner>=126 or L>=110: break
                L+=3
            # face the opening along the VISIBLE arm just outside the sleeve, so it reads as centred
            Q,_=_along(_ARMPTS[sd],L+45); qx,qy=Q[0]-O[0],Q[1]-O[1]; ql=math.hypot(qx,qy) or 1
            d=((d[0]+qx/ql)/2,(d[1]+qy/ql)/2); dl=math.hypot(*d); d=(d[0]/dl,d[1]/dl); n=(-d[1],d[0])
        else: d=(0.3*sd,1.0); O=(sd*124,-600)
        n=(-d[1],d[0])
        A=(O[0]+n[0]*32,O[1]+n[1]*32); B=(O[0]-n[0]*32,O[1]-n[1]*32)
        S1=(sd*62,-702); S2=(sd*115,-590)
        if math.hypot(B[0]-S2[0],B[1]-S2[1])>math.hypot(A[0]-S2[0],A[1]-S2[1]): A,B=B,A   # B = opening point nearest the armpit
        def f(c):
            c.move_to(*S1); c.curve_to(S1[0]+sd*24,S1[1]-4,(S1[0]+A[0])/2+n[0]*0,(S1[1]+A[1])/2-6,*A)
            c.line_to(*B); c.curve_to((B[0]+S2[0])/2,(B[1]+S2[1])/2,S2[0],S2[1]-10,*S2); c.line_to(sd*40,-640); c.close_path()
        return f
    parts=[torso,sleeve(-1),sleeve(1)]
    for pf in parts:   # pass 1: thick outline of every part
        cr.new_path(); pf(cr); cr.set_source_rgb(*OL); cr.set_line_width(2*LW); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.stroke()
    g=cairo.LinearGradient(-110,-700,120,-380); g.add_color_stop_rgb(0,*[min(1,x*1.02) for x in hx(c["to"])]); g.add_color_stop_rgb(1,*dk(c["to"],0.82))
    for pf in parts:   # pass 2: fill on top, hiding the inner lines -> one silhouette
        cr.new_path(); pf(cr); cr.set_source(g); cr.fill()
    if out=="egypt":
        # broad collar: inner edge IS the neckline curve, outer edge a wider U that stays on the chest
        def col(c):
            c.move_to(-50,-702); c.curve_to(-40,-660,40,-660,50,-702)
            c.curve_to(70,-702,84,-698,88,-690); c.curve_to(80,-612,-80,-612,-88,-690); c.curve_to(-84,-698,-70,-702,-50,-702); c.close_path()
        shape(cr,col,"#F2B630",sh=(6,6),lw=10)
        cr.new_path(); cr.move_to(-68,-697); cr.curve_to(-60,-638,60,-638,68,-697); cr.set_source_rgb(*hx("#2FA39A")); cr.set_line_width(11); cr.set_line_cap(cairo.LINE_CAP_ROUND); cr.stroke()
    # neck + neckline as ONE piece of skin: neck sides flow straight into the neckline edge, no seam
    nt=HY+HR-40
    skin=lambda c:(c.move_to(-30,nt),c.line_to(-30,-716),c.curve_to(-30,-704,-40,-702,-50,-702),c.curve_to(-40,-660,40,-660,50,-702),c.curve_to(40,-702,30,-704,30,-716),c.line_to(30,nt),c.close_path())
    cr.new_path(); skin(cr); g=cairo.LinearGradient(-30,0,40,0); g.add_color_stop_rgb(0,1,1,1); g.add_color_stop_rgb(1,*hx("#D3D8E2")); cr.set_source(g); cr.fill()
    cr.new_path(); cr.move_to(-30,nt); cr.line_to(-30,-716); cr.curve_to(-30,-704,-40,-702,-50,-702); cr.curve_to(-40,-660,40,-660,50,-702); cr.curve_to(40,-702,30,-704,30,-716); cr.line_to(30,nt)
    cr.set_source_rgb(*OL); cr.set_line_width(LW-2); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.stroke()
    if out=="egypt":
        shape(cr,rr_p(-110,-420,220,40,12),"#2FA39A",sh=(10,6),lw=11)
        shape(cr,poly_p([(-106,-382),(106,-382),(124,-250),(-124,-250)]),"#F4EEDD",sh=(24,0),lw=13)
        line(cr,[(0,-382),(0,-256)],7)
    if out=="china":
        shape(cr,poly_p([(-40,-648),(60,-430),(92,-442),(22,-650)]),"#DCE6F2",sh=(6,4),lw=12)
        shape(cr,rr_p(-158,-410,316,46,12),"#C8372D",sh=(10,6),lw=12)
        shape(cr,poly_p([(-152,-366),(152,-366),(172,-220),(-172,-220)]),"#3A6FB0",sh=(30,0),lw=14)
    if out=="romeb":   # Roman builder: knee-length wool tunic, rope belt, red clavus stripes
        for sx in (-1,1): line(cr,[(sx*34,-690),(sx*34,-430)],12,hx("#B8452E"))
        shape(cr,poly_p([(-106,-404),(106,-404),(126,-250),(-126,-250)]),"#D9C7A0",sh=(24,0),lw=13)
        for sx in (-1,1): line(cr,[(sx*34,-404),(sx*38,-262)],12,hx("#B8452E"))
        shape(cr,rr_p(-112,-428,224,34,14),"#8A5A33",sh=(8,6),lw=11)
    if out=="rome":
        shape(cr,poly_p([(-142,-632),(142,-632),(152,-470),(-152,-470)]),"#AEB6C0",sh=(30,0),lw=14)
        for y in (-590,-550,-510): line(cr,[(-140,y),(140,y)],8)
        shape(cr,rr_p(-158,-472,316,42,10),"#7A4E2D",sh=(8,6),lw=12)
        for x in range(-132,140,53): shape(cr,rr_p(x,-430,42,112,8),"#7A4E2D",sh=(6,0),lw=10)
    if out=="modern":
        for y in (-560,-470): shape(cr,rr_p(-152,y,304,32,8),"#E8EEF2",sh=(8,4),lw=10)
        line(cr,[(0,-648),(0,-306)],9)
# ---- rubber-hose limbs: a chain of points, drawn as one smooth spline
SH=(110,-668)
_ARMPTS={}
def _along(pts,L):
    # point + unit tangent at arc length L along a polyline
    acc=0.0
    for i in range(len(pts)-1):
        (x0,y0),(x1,y1)=pts[i],pts[i+1]; seg=math.hypot(x1-x0,y1-y0) or 1e-6
        if acc+seg>=L:
            u=(L-acc)/seg; return (x0+(x1-x0)*u,y0+(y1-y0)*u),((x1-x0)/seg,(y1-y0)/seg)
        acc+=seg
    (x0,y0),(x1,y1)=pts[-2],pts[-1]; seg=math.hypot(x1-x0,y1-y0) or 1e-6
    return (x1,y1),((x1-x0)/seg,(y1-y0)/seg)
def _wave(t): return math.sin(t*7)*0.25
ARMP={  # pose -> side -> (end_x, end_y, bend, hand)
 "down":   {-1:(-168,-400,-22,"fist"), 1:(168,-400,22,"fist")},
 "point":  {-1:(-168,-400,-22,"fist"), 1:(250,-930,-20,"point")},
 "wave":   {-1:(-168,-400,-22,"fist"), 1:("wave",)},
 "thumb":  {-1:(-168,-400,-22,"fist"), 1:(265,-690,-60,"thumb")},
 "explain":{-1:(-168,-400,-22,"fist"), 1:("explain",)},
 "shrug":  {-1:(-265,-730,55,"open"), 1:(265,-730,-55,"open")},
 "toss":   {-1:(-168,-400,-22,"fist"), 1:("toss",)},
 "lift":   {-1:(-150,-1240,30,"open"), 1:(150,-1240,-30,"open")},
 "push":   {-1:(215,-650,25,"open"), 1:(265,-650,-15,"open")},
}
def arm_target(pose,side,t):
    p=ARMP[pose][side]
    if p[0]=="wave": a=_wave(t); return (265+60*a,-950,-22,"open")
    if p[0]=="toss": ph=(t*1.1)%1; return (230,-690+26*(1-math.sin(math.pi*ph))**3,-45,"open")
    if p[0]=="explain": a=math.sin(t*2.6)*16; return (295,-690+a,-60,"open")
    return p
def chain(p0,p1,bend,n=9):
    mx,my=(p0[0]+p1[0])/2,(p0[1]+p1[1])/2; dx,dy=p1[0]-p0[0],p1[1]-p0[1]; L=math.hypot(dx,dy) or 1
    cx,cy=mx+dy/L*bend*2,my-dx/L*bend*2
    return [((1-u)**2*p0[0]+2*(1-u)*u*cx+u*u*p1[0],(1-u)**2*p0[1]+2*(1-u)*u*cy+u*u*p1[1]) for u in [i/(n-1) for i in range(n)]]
def spline(cr,pts,w):
    cr.new_path(); cr.move_to(*pts[0])
    for i in range(len(pts)-1):
        p0=pts[max(i-1,0)]; p1=pts[i]; p2=pts[i+1]; p3=pts[min(i+2,len(pts)-1)]
        cr.curve_to(p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6,p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6,p2[0],p2[1])
    cr.set_source_rgb(*OL); cr.set_line_width(w); cr.set_line_cap(cairo.LINE_CAP_ROUND); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.stroke()
def rope_arm(cr,side,target_at,t,lag=0.10,n=9):
    """target_at(t') -> (ex,ey,bend,hand). Points further down the arm follow the pose slightly later (drag / follow-through)."""
    global _TAN
    sh=(side*SH[0],SH[1]); pts=[]
    for i in range(n):
        u=i/(n-1); ex,ey,bd,_=target_at(t-lag*u)
        pts.append(chain(sh,(ex,ey),bd,n)[i])
    dx,dy=pts[-1][0]-pts[0][0],pts[-1][1]-pts[0][1]; _SLV[side]=math.atan2(-dx,dy); _ARMPTS[side]=pts
    spline(cr,pts,LW+2)
    _TAN=math.atan2(pts[-1][0]-pts[-2][0],-(pts[-1][1]-pts[-2][1]))
    hand=target_at(t)[3]
    glove(cr,pts[-1][0],pts[-1][1],None,hand)
def arms(cr,out,pose,t=0,posefn=None):
    # posefn(t') -> (old_pose,new_pose,k) for smooth, eased pose changes
    for side in (-1,1):
        def tgt(tt,side=side):
            if posefn is None: return arm_target(pose,side,tt)
            a,b_,k=posefn(tt); A=arm_target(a,side,tt); B=arm_target(b_,side,tt)
            return (lerp_(A[0],B[0],k),lerp_(A[1],B[1],k),lerp_(A[2],B[2],k),B[3] if k>0.5 else A[3])
        rope_arm(cr,side,tgt,t)
def lerp_(a,b,k): return a+(b-a)*k
def head(cr):
    cr.new_path(); cr.arc(0,HY,HR,0,2*math.pi)
    g=cairo.RadialGradient(-70,HY-80,10,10,HY+10,HR*1.12)
    g.add_color_stop_rgb(0,1,1,1); g.add_color_stop_rgb(0.45,0.97,0.975,0.985); g.add_color_stop_rgb(0.8,0.86,0.88,0.92); g.add_color_stop_rgb(1,0.74,0.77,0.83)
    cr.set_source(g); cr.fill_preserve(); cr.set_source_rgb(*OL); cr.set_line_width(LW+2); cr.stroke()
    # soft cheek blush
    for s in (-1,1):
        rg=cairo.RadialGradient(s*120,HY+70,2,s*120,HY+70,55); rg.add_color_stop_rgba(0,1,0.55,0.55,0.35); rg.add_color_stop_rgba(1,1,0.55,0.55,0)
        cr.new_path(); cr.arc(s*120,HY+70,55,0,2*math.pi); cr.set_source(rg); cr.fill()
EXPR={"cool":dict(br=(0.0,0.0),eye="lid",mouth="smirk"),
      "happy":dict(br=(-0.25,-0.25),eye="open",mouth="grin"),
      "angry":dict(br=(0.45,0.45),eye="open",mouth="shout"),
      "surprised":dict(br=(-0.4,-0.4),eye="wide",mouth="o"),
      "talk":dict(br=(0.05,-0.15),eye="lid",mouth="talk"),
      "neutral":dict(br=(0.0,0.0),eye="open",mouth="neutral",flatbr=True),
      "think":dict(br=(0.2,-0.35),eye="side",mouth="flat")}
def face(cr,e="cool",mo=None,blink=False):
    p=EXPR[e]; ey=HY+5
    for i,s in enumerate((-1,1)):
        ex=s*72
        if blink: line(cr,[(ex-30,ey+12),(ex+30,ey+12)],12)
        elif p["eye"]=="lid":
            cr.save(); cr.new_path(); cr.rectangle(ex-60,ey-2,120,80); cr.clip(); shape(cr,ell_p(ex,ey,26,42),"#111111",hx("#111111"),(0,0),0); cr.restore()
            line(cr,[(ex-34,ey-2),(ex+34,ey-2)],12)
            cr.new_path(); cr.arc(ex+9,ey+14,7,0,2*math.pi); cr.set_source_rgb(1,1,1); cr.fill()
        else:
            rx,ry=(26,42) if p["eye"]!="wide" else (32,52)
            dx=12 if p["eye"]=="side" else 0
            cr.new_path(); cr.save(); cr.translate(ex+dx,ey); cr.scale(rx,ry); cr.arc(0,0,1,0,2*math.pi); cr.restore(); cr.set_source_rgb(*OL); cr.fill()
            cr.new_path(); cr.arc(ex+dx+9,ey-16,8,0,2*math.pi); cr.set_source_rgb(1,1,1); cr.fill()
        a=p["br"][i]*s*-1 if True else 0
        by=ey-72; cr.save(); cr.translate(ex,by); cr.rotate(-p["br"][i]*s); 
        if p.get("flatbr"): cr.new_path(); cr.move_to(-40,10); cr.curve_to(-14,-2,14,-2,40,10); cr.set_source_rgb(*OL); cr.set_line_width(17); cr.set_line_cap(cairo.LINE_CAP_ROUND); cr.stroke()
        else: cr.new_path(); cr.move_to(-44,8); cr.line_to(40,-10); cr.line_to(44,10); cr.line_to(-40,24); cr.close_path(); cr.set_source_rgb(*OL); cr.fill()
        cr.restore()
    m=p["mouth"] if mo is None else ("talk" if mo>0.08 else p["mouth"])
    my=HY+95
    def mshape(pf):
        cr.new_path(); pf(cr); cr.set_source_rgb(*hx("#6E1423")); cr.fill_preserve(); cr.save(); cr.clip(); cr.new_path(); cr.arc(10,my+70,48,0,2*math.pi); cr.set_source_rgb(*hx("#E0565B")); cr.fill(); cr.restore()
        cr.new_path(); pf(cr); cr.set_source_rgb(*OL); cr.set_line_width(12); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.stroke()
    if m=="smirk": line(cr,[(-48,my+8),(0,my+30),(62,my-14)],13)
    elif m=="neutral":
        cr.new_path(); cr.move_to(-42,my+14); cr.curve_to(-14,my+24,16,my+24,46,my+12); cr.set_source_rgb(*OL); cr.set_line_width(13); cr.set_line_cap(cairo.LINE_CAP_ROUND); cr.stroke()
    elif m=="flat": line(cr,[(-30,my+16),(36,my+10)],13)
    elif m=="grin": mshape(lambda cr:(cr.move_to(-80,my-10),cr.curve_to(-60,my+95,70,my+95,85,my-10),cr.close_path()))
    elif m=="o": mshape(ell_p(5,my+20,34,44))
    elif m=="shout": mshape(poly_p([(-62,my-2),(66,my-18),(48,my+78),(-44,my+70)]))
    elif m=="talk":
        h=30+60*(mo if mo is not None else 0.7); mshape(lambda cr:(cr.move_to(-55,my),cr.curve_to(-50,my+h,55,my+h,62,my-6),cr.close_path()))
def hat(cr,out):
    if out=="egypt":
        for w,c in ((50,OL),(26,hx("#F2B630"))):
            cr.new_path(); cr.move_to(-212,HY-120); cr.curve_to(-100,HY-205,100,HY-205,212,HY-120); cr.set_source_rgb(*c); cr.set_line_width(w); cr.set_line_cap(cairo.LINE_CAP_ROUND); cr.stroke()
        shape(cr,poly_p([(0,HY-225),(32,HY-183),(0,HY-141),(-32,HY-183)]),"#3C6FD1",sh=(8,6),lw=12)
    elif out=="china":
        shape(cr,poly_p([(-340,HY-150),(0,HY-420),(340,HY-150),(305,HY-124),(-305,HY-124)]),"#E3C16F",sh=(60,0),lw=LW)
        for k in range(1,6): line(cr,[(0,HY-412),(-340+k*113,HY-146)],5,"#B8913F")
    elif out=="romeb":   # laurel wreath
        cr.new_path(); cr.move_to(-205,HY-110); cr.curve_to(-100,HY-190,100,HY-190,205,HY-110); cr.set_source_rgb(*OL); cr.set_line_width(16); cr.stroke()
        for k in range(-5,6):
            if k==0: continue
            u=(k+5.5)/11; x=-205+410*u; y=HY-110-80*math.sin(math.pi*u); a=(u-0.5)*2.2
            cr.save(); cr.translate(x,y); cr.rotate(a+(0.6 if k<0 else -0.6)); shape(cr,ell_p(0,-18,15,30),"#5FA84B",sh=(4,0),lw=7); cr.restore()
    elif out=="rome":
        shape(cr,lambda cr:(cr.move_to(-150,HY-250),cr.curve_to(-120,HY-450,120,HY-450,150,HY-250),cr.curve_to(80,HY-330,-80,HY-330,-150,HY-250),cr.close_path()),"#D63A2F",sh=(20,0))
        shape(cr,lambda cr:(cr.new_sub_path(),cr.arc(0,HY-125,212,math.pi*1.02,math.pi*1.98),cr.close_path()),"#AEB6C0",sh=(50,0))
        shape(cr,rr_p(-232,HY-160,464,44,14),"#8B949E",sh=(20,0),lw=14)
    elif out=="modern":
        shape(cr,lambda cr:(cr.new_sub_path(),cr.arc(0,HY-135,208,math.pi,2*math.pi),cr.close_path()),"#FFC928",sh=(50,0))
        shape(cr,rr_p(-258,HY-158,516,44,20),"#F2B400",sh=(20,0),lw=14); shape(cr,rr_p(-28,HY-335,56,190,18),"#FFD95A",sh=(10,0),lw=12)
def figure(cr,out="egypt",pose="point",expr="cool",t=0,mo=None,blink=False):
    legs(cr,out); cr.save(); cr.translate(0,-LEG)
    arms(cr,out,pose,t); body(cr,out); head(cr); face(cr,expr,mo,blink); hat(cr,out); cr.restore()
