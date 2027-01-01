import ctypes as C,numpy as np
from PIL import Image
import os,subprocess
def so(n): # 計算の部品（C）を、はじめて使うときに作る
    p=os.path.dirname(os.path.abspath(__file__))+'/'+n
    if not os.path.exists(p+'.so'): subprocess.check_call(['gcc','-O3','-march=native','-ffast-math','-shared','-fPIC','-o',p+'.so',p+'.c','-lm'])
    return C.CDLL(p+'.so')
_L=so('ras')
def draw(P,N,T,col,yaw=0,pitch=0,W=420,H=760,cen=(0,.9,0),span=1.95,bk=(1,0,1),bm=.75,ss=2,sun=(.45,.75,.5)):
    a,b=np.radians(yaw),np.radians(pitch); R=np.array([[np.cos(a),0,-np.sin(a)],[0,1,0],[np.sin(a),0,np.cos(a)]]); Q=np.array([[1,0,0],[0,np.cos(b),-np.sin(b)],[0,np.sin(b),np.cos(b)]]); M=Q@R
    p=(P-np.array(cen))@M.T; n=N@M.T; w,h=W*ss,H*ss; s=h/span; V=np.stack([p[:,0]*s+w/2,h/2-p[:,1]*s,p[:,2]],1).astype(np.float32)
    l=np.array(sun)/np.linalg.norm(sun); d=np.clip(n@l,0,1); c=col*(.34+.22*(n[:,1:2]*.5+.5)+.62*d[:,None]); c=np.ascontiguousarray(c,np.float32); I=np.full((h*w*3),.62,np.float32); Z=np.full(h*w,-1e9,np.float32); T=np.ascontiguousarray(T,np.int32)
    f=lambda a:a.ctypes.data_as(C.POINTER(C.c_float)); k=np.array(bk,np.float32)
    _L.ras(len(V),f(V),f(c),len(T),T.ctypes.data_as(C.POINTER(C.c_int)),w,h,f(I),f(Z),f(k),C.c_float(bm)); I=np.clip(I.reshape(h,w,3),0,1)**(1/1.0); return Image.fromarray((I*255).astype(np.uint8)).resize((W,H),Image.LANCZOS)
def sheet(L,f,cols=None):
    cols=cols or len(L); w,h=L[0].size; r=-(-len(L)//cols); o=Image.new('RGB',(w*cols,h*r))
    for i,q in enumerate(L): o.paste(q,((i%cols)*w,(i//cols)*h))
    o.save(f,quality=92)
