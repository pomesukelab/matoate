import sys,os,struct,json,math
os.chdir('/home/claude/asset/work'); sys.path.insert(0,'/home/claude/asset/work')
import numpy as np
from PIL import Image
from embreex import rtcore_scene as rtcs
from embreex.mesh_construction import TriangleMesh
d=open('/home/claude/asset/work/out/x/hg.bin','rb').read(); n=struct.unpack('<I',d[:4])[0]; h=json.loads(d[4:4+n]); v=np.frombuffer(d,np.float32,h['nv']*10,4+n).reshape(-1,10); ix=np.frombuffer(d,np.uint32 if h['i32'] else np.uint16,h['ni'],4+n+h['nv']*40).reshape(-1,3)
T=(np.asarray(Image.open('/home/claude/asset/work/out/x/hg.webp').convert('RGB')).astype(np.float32)/255)**2*4
S=2048; sc=rtcs.EmbreeScene(); m=TriangleMesh(sc,v[ix][:,:,:3].astype(np.float32)); W,H=int(sys.argv[1]),int(sys.argv[2])
def shot(p,yaw,pit,fov):
    t=math.tan(math.radians(fov/2)); x,y=np.meshgrid((np.arange(W)+.5)/W*2-1,1-(np.arange(H)+.5)/H*2); D=np.stack([x*t,y*t*H/W,-np.ones_like(x)],-1).reshape(-1,3); D/=np.linalg.norm(D,axis=1)[:,None]
    c,s=math.cos(pit),math.sin(pit); D=np.stack([D[:,0],D[:,1]*c-D[:,2]*s,D[:,1]*s+D[:,2]*c],1); c,s=math.cos(yaw),math.sin(yaw); D=np.stack([D[:,0]*c+D[:,2]*s,D[:,1],-D[:,0]*s+D[:,2]*c],1).astype(np.float32)
    O=np.tile(np.array(p,np.float32),(len(D),1)); r=sc.run(O,D,output=1); q=r['primID']; ok=q>=0; C=np.tile(np.array([1.5,1.9,2.5],np.float32),(len(D),1)); a=v[ix[q[ok]]]; X=O[ok]+D[ok]*r['tfar'][ok][:,None]
    e1=a[:,1,:3]-a[:,0,:3];e2=a[:,2,:3]-a[:,0,:3];w=X-a[:,0,:3];d11=(e1*e1).sum(1);d12=(e1*e2).sum(1);d22=(e2*e2).sum(1);a1=(w*e1).sum(1);a2=(w*e2).sum(1);dn=d11*d22-d12*d12;b1=(d22*a1-d12*a2)/dn;b2=(d11*a2-d12*a1)/dn
    uv=a[:,0,6:8]*(1-b1-b2)[:,None]+a[:,1,6:8]*b1[:,None]+a[:,2,6:8]*b2[:,None]; C[ok]=T[np.clip((uv[:,1]*S).astype(int),0,S-1),np.clip((uv[:,0]*S).astype(int),0,S-1)]
    c=C*.9/.6; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); return (np.clip(c,0,1)**(1/2.2)*255).reshape(H,W,3).astype(np.uint8)
A=[((0,1.6,0),0,0,100),((0,1.6,0),.9,-.05,100),((0,1.6,0),-.9,-.05,100),((0,1.6,0),3.14,-.05,100)]
I=[shot(*q) for q in A]; Image.fromarray(np.concatenate([np.concatenate(I[:2],1),np.concatenate(I[2:],1)],0)).save('/tmp/s.jpg',quality=88)
