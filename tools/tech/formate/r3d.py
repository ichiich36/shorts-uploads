# Mini-3D: Quader mit flacher Beleuchtung, Maler-Sortierung, Perspektive
import numpy as np, math, cairo
from common import W,H
class Cam:
    def __init__(s,eye,target,fov=40,cx=W/2,cy=H/2):
        s.eye=np.array(eye,float); t=np.array(target,float)
        f=t-s.eye; f/=np.linalg.norm(f); up=np.array([0,0,1.0])
        r=np.cross(f,up); r/=np.linalg.norm(r); u=np.cross(r,f)
        s.R=np.stack([r,u,f]); s.foc=(W/2)/math.tan(math.radians(fov/2)); s.cx,s.cy=cx,cy
    def cam(s,p): return (np.asarray(p)-s.eye)@s.R.T
    def proj(s,p):
        q=s.cam(p); z=np.maximum(q[...,2],1e-3)
        return np.stack([s.cx+s.foc*q[...,0]/z, s.cy-s.foc*q[...,1]/z],-1), q[...,2]
LIGHT=np.array([-0.4,-0.6,0.8]); LIGHT/=np.linalg.norm(LIGHT)
def box_corners(size,R,pos):
    sx,sy,sz=np.array(size)/2
    c=np.array([[x,y,z] for x in(-sx,sx) for y in(-sy,sy) for z in(-sz,sz)])
    return c@R.T+pos
FACES=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
def rot(axis,ang):
    a=np.asarray(axis,float); a/=np.linalg.norm(a); x,y,z=a; c,s=math.cos(ang),math.sin(ang); C=1-c
    return np.array([[c+x*x*C,x*y*C-z*s,x*z*C+y*s],[y*x*C+z*s,c+y*y*C,y*z*C-x*s],[z*x*C-y*s,z*y*C+x*s,c+z*z*C]])
def rotz(a): return rot([0,0,1],a)
def collect_box(polys,cam,corners,col,emit=0.0,alpha=1.0):
    center=corners.mean(0)
    for f in FACES:
        p=corners[list(f)]
        n=np.cross(p[1]-p[0],p[2]-p[0]); nn=np.linalg.norm(n)
        if nn==0: continue
        n/=nn
        if np.dot(n,p.mean(0)-center)<0: n=-n
        if np.dot(n,cam.eye-p.mean(0))<=0: continue
        sh=0.35+0.65*max(0,np.dot(n,LIGHT))
        sh=min(1.2,sh+emit)
        xy,z=cam.proj(p)
        polys.append((z.mean(),xy,tuple(min(1,ch*sh) for ch in col[:3]),alpha))
def draw_polys(c,polys,edge=None):
    polys.sort(key=lambda t:-t[0])
    for z,xy,col,a in polys:
        c.move_to(*xy[0])
        for q in xy[1:]: c.line_to(*q)
        c.close_path(); c.set_source_rgba(*col,a)
        if edge: c.fill_preserve(); c.set_source_rgba(*edge); c.set_line_width(1); c.stroke()
        else: c.fill()
