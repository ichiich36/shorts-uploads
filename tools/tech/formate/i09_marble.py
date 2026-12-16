from common import *
random.seed(9)
scene,c=surf()
g=cairo.LinearGradient(0,0,0,H); g.add_color_stop_rgb(0,0.45,0.75,1); g.add_color_stop_rgb(1,0.85,0.95,1); c.set_source(g); c.paint()
# Hügel
c.set_source_rgba(0.45,0.8,0.45,1); c.move_to(0,1480); c.curve_to(300,1400,700,1520,W,1430); c.line_to(W,H); c.line_to(0,H); c.close_path(); c.fill()
# Bahn als Polyline aus Bezier-Stücken samplen
def bez(p0,p1,p2,p3,n=60):
    return [((1-t)**3*p0[0]+3*(1-t)**2*t*p1[0]+3*(1-t)*t*t*p2[0]+t**3*p3[0],(1-t)**3*p0[1]+3*(1-t)**2*t*p1[1]+3*(1-t)*t*t*p2[1]+t**3*p3[1]) for t in [i/n for i in range(n+1)]]
P=[]
P+=bez((60,520),(400,540),(700,560),(950,700))
P+=bez((950,700),(1060,780),(1000,900),(820,900))
P+=bez((820,900),(500,900),(300,880),(200,1000))
# Looping
P+=bez((200,1000),(170,1120),(300,1200),(420,1200))
lc=(430,1100); R=100
for k in range(1,73):
    a=math.pi/2-k*2*math.pi/72
    P.append((lc[0]+k*0.35+R*math.cos(a), lc[1]+R*math.sin(a)))
P+=bez(P[-1],(650,1210),(800,1250),(1000,1300))
def stroke_path(pts,w,col):
    c.set_line_width(w); c.set_source_rgba(*col); c.set_line_join(cairo.LINE_JOIN_ROUND); c.set_line_cap(cairo.LINE_CAP_ROUND)
    c.move_to(*pts[0]); [c.line_to(*p) for p in pts[1:]]; c.stroke()
# Stützen
for i in range(0,len(P),35):
    x,y=P[i]; c.set_source_rgba(0.55,0.45,0.35,0.8); c.rectangle(x-4,y,8,1500-y); c.fill()
stroke_path(P,44,(0.2,0.25,0.35,0.25))
stroke_path(P,36,(0.98,0.98,1,0.75))
stroke_path(P,6,(0.9,0.3,0.4,1))
# Ziel
c.set_source_rgba(0.1,0.1,0.1,1)
for k in range(6):
    for j in range(2):
        if (k+j)%2==0: c.rectangle(940+j*18,1180+k*18,18,18); c.fill()
names=[('SKY','#4cc9f0'),('SUNNY','#ffd166'),('MINTY','#06d6a0'),('PINKY','#ff7eb6'),('GRAPE','#9b5de5'),('TANGY','#ff9f1c')]
idx=[len(P)-60,len(P)-110,int(len(P)*0.55),int(len(P)*0.5),int(len(P)*0.36),int(len(P)*0.12)]
for (nm,col),i in zip(names,idx):
    x,y=P[i]; x2,y2=P[i+1]; nx,ny=-(y2-y),(x2-x); L=math.hypot(nx,ny) or 1; nx/=L; ny/=L
    bx,by=x+nx*-26,y+ny*-26
    if ny*-1>0: bx,by=x-nx*-26,y-ny*-26
    bx,by=x,y-26 if True else y
    cc=hexc(col)
    # Spur
    for k in range(1,6):
        px,py=P[max(0,i-k*5)]; c.set_source_rgba(*cc[:3],0.15); c.arc(px,py-26,24,0,6.3); c.fill()
    ball(c,bx,by,26,cc)
    c.set_source_rgba(0.1,0.1,0.15,1); c.arc(bx-8,by-4,4,0,6.3); c.fill(); c.arc(bx+8,by-4,4,0,6.3); c.fill()
# Rangliste
pill(c,40,1385,1000,70,35,(0,0,0,0.5))
xx=70
for r,(nm,col) in enumerate(names):
    t=f"{r+1}.{nm}"; text(c,t,xx,1432,30,hexc(col),anchor='l',shadow=False)
    c.select_font_face(FONT,cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD); c.set_font_size(30); xx+=c.text_extents(t).x_advance+26
ov,o=overlay()
text(o,"IDEE 9 · MURMEL-MEISTERSCHAFT",W/2,150,40,(0.1,0.15,0.35,1),shadow=False)
text(o,"WHO WINS",W/2,250,92,(0.05,0.08,0.2,1),shadow=False); text(o,"THE CUP?",W/2,355,92,(0.05,0.08,0.2,1),shadow=False)
footer(o,["Eure 6 Bälle bleiben, aber als Murmelbahn-Rennen",
          "Looping, Trichter, Weiche, Aufzug; Kamera fährt mit",
          "Sound: Rollen auf Holz/Metall, Klacken, Jubel im Ziel",
          "Saison-Tabelle wie Murmel-Ligen mit Millionen Fans"],y0=1600)
finalize(scene,ov,"out/09_murmel.jpg",glow=False)
