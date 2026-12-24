# Flackern suchen: Flimmern je Bild = |a-2b+c| in Kacheln (Untertitel und Ueberschrift ausgenommen)
import glob,sys,numpy as np
from PIL import Image
from multiprocessing import Pool
def ld(p):
    im=Image.open(p);im.draft('L',(540,960));return np.asarray(im.convert('L').resize((270,480),1),np.int16)
if __name__=='__main__':
    P=sorted(glob.glob('fr/*.jpg'))
    with Pool(2) as q:F=q.map(ld,P,chunksize=20)
    R=[]
    for i in range(1,len(P)-1):
        n=int(P[i][3:8])
        if int(P[i+1][3:8])!=n+1 or int(P[i-1][3:8])!=n-1:continue
        d=abs(F[i-1]-2*F[i]+F[i+1])[140:325];R.append((float((d>40).mean()*100),float(d.mean()),n))
    R=np.array(R);sec={}
    for a,m,n in R:sec.setdefault(int(n//30),[]).append((a,m))
    print(' '.join(f'{k}s:{np.median([x[0] for x in v]):.1f}/{np.median([x[1] for x in v]):.1f}' for k,v in sorted(sec.items())))
