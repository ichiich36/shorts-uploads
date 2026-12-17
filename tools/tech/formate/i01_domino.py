from common import *
from r3d import *
random.seed(3)
# Pfad: Schlangenlinie + Spirale auf dem Boden (x,y in cm)
path=[]
t=0
ang=0.0; r=22.0
while r<125:
    path.append((r*math.cos(ang), r*math.sin(ang)))
    ang+=7.0/r; r=22+ang*6.2
path=path[::-1]
cam=Cam(eye=(-60,-235,135),target=(0,10,-10),fov=46,cy=H*0.50)
scene,c=surf(); bg(c,(0.13,0.11,0.16),(0.03,0.03,0.05))
# Boden-Gitter
c.set_line_width(1.2)
for g in range(-260,261,20):
    for a,b in [((g,-260,0),(g,260,0)),((-260,g,0),(260,g,0))]:
        (x1,y1),_=cam.proj(np.array(a));(x2,y2),_=cam.proj(np.array(b))
        c.set_source_rgba(1,1,1,0.05); c.move_to(x1,y1); c.line_to(x2,y2); c.stroke()
pal=[hexc(h) for h in ['#ff4d6d','#ffb703','#3ddc97','#4cc9f0','#9b5de5','#f15bb5']]
n=len(path); front=int(n*0.42)
polys=[]
D=(5,2.2,10)  # breite, dicke, höhe
for i in range(n-1):
    x,y=path[i]; x2,y2=path[i+1]
    yaw=math.atan2(y2-y,x2-x)
    # fallen progress
    d=i-front
    tilt=0 if d>0 else (math.radians(78) if d<-3 else math.radians(78)*min(1,(-d+0.5)/3.5))
    R=rotz(yaw)@rot([0,1,0],tilt)@rotz(math.pi/2)
    # pivot at front-bottom edge
    piv=np.array([x,y,0])+rotz(yaw)@np.array([D[1]/2,0,0])
    loc=np.array([[-D[1]/2,0,D[2]/2]])  # center relative to pivot in domino frame before tilt (thickness along x)
    Rd=rotz(yaw)@rot([0,1,0],tilt)
    center=piv+(Rd@np.array([-D[1]/2,0,D[2]/2]))
    corners=box_corners((D[1],D[0],D[2]),Rd,center)
    col=pal[(i//22)%6]
    collect_box(polys,cam,corners,col,emit=0.15 if abs(d)<2 else 0)
# Ziel-Pokal in der Mitte: goldener Würfel
collect_box(polys,cam,box_corners((14,14,14),rotz(0.6),np.array([0,0,7])),(1,0.8,0.2),emit=0.3)
draw_polys(c,polys,edge=(0,0,0,0.35))
ov,o=overlay()
header(o,1,"DOMINO-KETTENREAKTION","WILL IT REACH\nTHE GOLD?")
footer(o,["Tausende Dominos: Spirale, Brücken, Treppen, Abzweige",
          "Sound: echtes Klackern, das immer schneller wird",
          "Spannung: eine Lücke kurz vor dem Ziel",
          "Finale: die umgefallenen Steine ergeben ein Bild"])
finalize(scene,ov,"out/01_domino.jpg",radius=10,strength=0.5)
