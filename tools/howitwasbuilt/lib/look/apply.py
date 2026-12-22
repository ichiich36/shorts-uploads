# builds film.js of an older 2D episode in the new look: python3 apply.py <episode dir> (needs look.js of that episode there)
import re,sys,shutil,os
d=sys.argv[1]; here=os.path.dirname(os.path.abspath(__file__))
src=os.path.join(d,'film_v1.js')
if not os.path.exists(src): shutil.copy(os.path.join(d,'film.js'),src)
s=open(src).read(); up=open(here+'/upgrade.js').read(); dr=open(here+'/driver.js').read(); look=open(d+'/look.js').read()
s,n=re.subn(r"const K = \(ctx, o\) => Karim\.draw\(",r"const K = (ctx, o) => globalThis.L.K(",s); assert n==1
i=s.index("  SH.hook = "); s=s[:i]+up+look+"\n"+s[i:]
nx=re.search(r"label\(ctx, '(next: [^']+)'",s).group(1)
a=s.index("    draw(ctx, t) {",s.index("Studio.film({")); b=s.index("    post:",a)
s=s[:a]+dr.replace('NEXT','%r'%nx)+s[b:]
e=os.path.join(d,'edits.py')
if os.path.exists(e): g={'s':s}; exec(open(e).read(),g); s=g['s']
open(d+'/film.js','w').write(s)
h=open(d+'/index.html').read()
if 'lib.js' not in h: h=h.replace('<script src="film.js">','<script src="lib.js"></script>\n<script src="film.js">'); open(d+'/index.html','w').write(h)
shutil.copy(here+'/lib.js',d+'/lib.js')
