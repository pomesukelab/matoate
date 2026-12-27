import sys,numpy as np,math
from PIL import Image
W,H=int(sys.argv[2]),int(sys.argv[3]); A=np.fromfile(sys.argv[1],np.float32).reshape(H,W,3); cs=np.array(eval(sys.argv[4]));ca=np.array(eval(sys.argv[5]));sk0=np.array(eval(sys.argv[6]));sk1=np.array(eval(sys.argv[7])); sun=np.array(eval(sys.argv[8]))
# 見え方の確認：4 方向（横 90 度）
def view(yaw,pit,w=700,h=460,f=95):
    t=math.tan(math.radians(f/2)); x,y=np.meshgrid((np.arange(w)+.5)/w*2-1,1-(np.arange(h)+.5)/h*2); d=np.stack([x*t,y*t*h/w,np.ones_like(x)],-1); d/=np.linalg.norm(d,axis=2)[:,:,None]; c,s=math.cos(pit),math.sin(pit); d=np.stack([d[...,0],d[...,1]*c+d[...,2]*s,-d[...,1]*s+d[...,2]*c],-1); c,s=math.cos(yaw),math.sin(yaw); d=np.stack([d[...,0]*c+d[...,2]*s,d[...,1],-d[...,0]*s+d[...,2]*c],-1)
    ph=np.arcsin(np.clip(d[...,1],0,1)); v=(1-(ph/(math.pi/2))**(1/1.5))*H-.5; u=(np.arctan2(d[...,0],d[...,2])/(2*math.pi)+.5)*W-.5; x0=np.floor(u).astype(int);y0=np.clip(np.floor(v).astype(int),0,H-2);fx=(u-x0)[...,None];fy=np.clip(v-y0,0,1)[...,None]; g=lambda a,b:A[np.clip(b,0,H-1),a%W]; q=(g(x0,y0)*(1-fx)+g(x0+1,y0)*fx)*(1-fy)+(g(x0,y0+1)*(1-fx)+g(x0+1,y0+1)*fx)*fy
    k=np.clip(d[...,1],0,1)[...,None]**.45; sky=sk1*(1-k)+sk0*k; cc=np.maximum((d*sun).sum(-1),0)[...,None]; sky=sky+cs*(.25*cc**20+8*(cc>.9995)); col=sky*(1-q[...,2:])+cs*q[...,:1]+ca*q[...,1:2]*.9; col=np.where(d[...,1:2]<0,.12,col)*.62; col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14); return (np.clip(col,0,1)**(1/2.2)*255).astype(np.uint8)
sy=math.atan2(sun[0],sun[2]); I=[view(sy,.35),view(sy+1.6,.35),view(sy+3.14,.35),view(sy+.8,1.0)]; Image.fromarray(np.concatenate([np.concatenate(I[:2],1),np.concatenate(I[2:],1)],0)).save('/tmp/sky.jpg',quality=88)
