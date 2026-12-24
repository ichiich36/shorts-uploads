"""GLB einlesen (nur Punkte und Dreiecke, ohne Fremdcode)"""
import json,struct,numpy as np
def lade(f):
    b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; J=json.loads(b[20:20+n]); B=b[20+n+8:]
    def acc(i):
        a=J['accessors'][i]; v=J['bufferViews'][a['bufferView']]; t={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']]; c={'SCALAR':1,'VEC3':3,'VEC2':2,'VEC4':4}[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); s=v.get('byteStride') or 0; w=np.dtype(t).itemsize*c
        if s and s!=w: return np.stack([np.frombuffer(B,t,c,o+k*s) for k in range(a['count'])])
        return np.frombuffer(B,t,c*a['count'],o).reshape(-1,c)
    V=[];F=[];N=[];off=0
    def mat(nd):
        if 'matrix' in nd: return np.array(nd['matrix'],float).reshape(4,4).T
        M=np.eye(4); x,y,z,w=nd.get('rotation',[0,0,0,1]); R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]); M[:3,:3]=R*np.array(nd.get('scale',[1,1,1])); M[:3,3]=nd.get('translation',[0,0,0]); return M
    def go(i,P):
        nonlocal off
        nd=J['nodes'][i]; M=P@mat(nd)
        if 'mesh' in nd:
            for p in [p for p in J['meshes'][nd['mesh']]['primitives'] if p.get('mode',4)==4]:
                v=acc(p['attributes']['POSITION'])@M[:3,:3].T+M[:3,3]; f=acc(p['indices']).reshape(-1,3).astype(int) if 'indices' in p else np.arange(len(v)).reshape(-1,3)
                V.append(v);F.append(f+off);N.append((nd.get('name'),off,len(v)));off+=len(v)
        for c in nd.get('children',[]): go(c,M)
    for r in J['scenes'][J.get('scene',0)]['nodes']: go(r,np.eye(4))
    return np.concatenate(V),np.concatenate(F),N
