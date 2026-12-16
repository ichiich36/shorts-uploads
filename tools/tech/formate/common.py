import cairo, math, random, numpy as np
from PIL import Image, ImageFilter
W,H=1080,1920
FONT="Inter Display"
def surf():
    s=cairo.ImageSurface(cairo.FORMAT_ARGB32,W,H); return s,cairo.Context(s)
def bg(c,top,bot):
    g=cairo.LinearGradient(0,0,0,H); g.add_color_stop_rgb(0,*top); g.add_color_stop_rgb(1,*bot)
    c.set_source(g); c.paint()
    v=cairo.RadialGradient(W/2,H*0.45,W*0.3,W/2,H*0.45,H*0.75)
    v.add_color_stop_rgba(0,0,0,0,0); v.add_color_stop_rgba(1,0,0,0,0.55); c.set_source(v); c.paint()
def hexc(h,a=1):
    h=h.lstrip('#'); return tuple(int(h[i:i+2],16)/255 for i in (0,2,4))+(a,)
def text(c,s,x,y,size,col=(1,1,1,1),weight=cairo.FONT_WEIGHT_BOLD,anchor='c',shadow=True):
    c.select_font_face(FONT,cairo.FONT_SLANT_NORMAL,weight); c.set_font_size(size)
    e=c.text_extents(s); tx={'c':x-e.width/2-e.x_bearing,'l':x,'r':x-e.width}[anchor]
    if shadow:
        c.set_source_rgba(0,0,0,0.6); c.move_to(tx+4,y+5); c.show_text(s)
    c.set_source_rgba(*col); c.move_to(tx,y); c.show_text(s)
def pill(c,x,y,w,h,r,col):
    c.new_sub_path(); c.arc(x+w-r,y+r,r,-math.pi/2,0); c.arc(x+w-r,y+h-r,r,0,math.pi/2)
    c.arc(x+r,y+h-r,r,math.pi/2,math.pi); c.arc(x+r,y+r,r,math.pi,1.5*math.pi); c.close_path()
    c.set_source_rgba(*col); c.fill()
def ball(c,x,y,r,col,shine=True):
    g=cairo.RadialGradient(x-r*0.35,y-r*0.4,r*0.1,x,y,r)
    cr,cg,cb=col[:3]
    g.add_color_stop_rgb(0,min(1,cr+0.45),min(1,cg+0.45),min(1,cb+0.45))
    g.add_color_stop_rgb(0.55,cr,cg,cb); g.add_color_stop_rgb(1,cr*0.45,cg*0.45,cb*0.45)
    c.set_source(g); c.arc(x,y,r,0,2*math.pi); c.fill()
def glowify(s,radius=18,strength=1.0):
    """add bloom of bright parts"""
    buf=s.get_data(); a=np.ndarray((H,W,4),np.uint8,buf).copy()
    img=Image.fromarray(a[:,:,[2,1,0]])
    arr=np.asarray(img).astype(np.float32)
    lum=arr.max(axis=2,keepdims=True)
    bright=np.clip((lum-150)/105,0,1)*arr
    b=Image.fromarray(bright.astype(np.uint8)).filter(ImageFilter.GaussianBlur(radius))
    b2=Image.fromarray(bright.astype(np.uint8)).filter(ImageFilter.GaussianBlur(radius*3))
    out=arr+strength*(np.asarray(b).astype(np.float32)*0.9+np.asarray(b2).astype(np.float32)*0.6)
    return Image.fromarray(np.clip(out,0,255).astype(np.uint8))
def header(c,nr,title,hook,accent=(1,0.85,0.2,1)):
    text(c,f"IDEE {nr} · {title}",W/2,150,40,accent,shadow=True)
    y=250
    for line in hook.split('\n'):
        text(c,line,W/2,y,92,(1,1,1,1)); y+=105
def footer(c,lines,y0=1560):
    pill(c,60,y0-70,W-120,len(lines)*58+60,28,(0,0,0,0.55))
    y=y0
    for l in lines:
        text(c,l,W/2,y,38,(0.92,0.92,0.95,1),weight=cairo.FONT_WEIGHT_NORMAL,shadow=False); y+=58
def save(s,path,glow=True,radius=16,strength=0.9):
    img=glowify(s,radius,strength) if glow else Image.fromarray(np.ndarray((H,W,4),np.uint8,s.get_data())[:,:,[2,1,0]].copy())
    img.save(path,quality=92); return path
def overlay():
    s=cairo.ImageSurface(cairo.FORMAT_ARGB32,W,H); return s,cairo.Context(s)
def finalize(scene,ov,path,glow=True,radius=16,strength=0.9):
    base=glowify(scene,radius,strength) if glow else Image.fromarray(np.ndarray((H,W,4),np.uint8,scene.get_data())[:,:,[2,1,0]].copy())
    o=np.ndarray((H,W,4),np.uint8,ov.get_data()).copy()
    a=o[:,:,3:4].astype(np.float32)/255
    rgb=o[:,:,[2,1,0]].astype(np.float32)  # premultiplied
    out=np.asarray(base).astype(np.float32)*(1-a)+rgb
    Image.fromarray(np.clip(out,0,255).astype(np.uint8)).save(path,quality=92)
    return path
