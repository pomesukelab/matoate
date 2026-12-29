# 穴さがし：外から見て、面の裏側が最初に当たる所（桃色。ゲームでは暗い裏地に見える）を、部品ごとに数える。部品の形を変えたあとに見る（約 3 秒）
# python3 ana.py [絵の出力先]　ベルトや帯の裏、そで口は少し出てよい。平らな広い桃色は、面の向きが逆か、ふたの付け忘れ
import sys,numpy as np,trimesh; from PIL import Image
O='/home/claude/hito/'; out=sys.argv[1] if len(sys.argv)>1 else O+'ana.jpg'; d=np.load(O+'low.npz',allow_pickle=True); k=np.load(O+'kao.npz',allow_pickle=True); P,T,pid=d['P'].astype(float),d['T'],d['pid']; T=T[d['opt'][T[:,0]]==0]; nm=[str(x) for x in d['names']]+['頭']
A=np.concatenate([P,k['P'][0].astype(float)]); F=np.concatenate([T,k['T']+len(P)]); lab=np.r_[pid[T[:,0]],np.full(len(k['T']),len(nm)-1)]; m=trimesh.Trimesh(A,F,process=False); fn=np.cross(A[F[:,1]]-A[F[:,0]],A[F[:,2]]-A[F[:,0]]); fn/=np.maximum(1e-12,np.linalg.norm(fn,axis=1,keepdims=True)); c=(A.max(0)+A.min(0))/2; px,W,H=.0035,330,560; tot={}; ims=[]
for yaw,el in[(0,0),(.8,.1),(1.57,0),(2.4,.1),(3.14,0),(-2.4,.1),(-1.57,0),(-.8,.1),(0,1.2),(3.14,.8),(.5,-.8),(3.14,-.8),(3.14,-.35),(1.57,-.6)]:
    f=np.array([np.sin(yaw)*np.cos(el),np.sin(el),np.cos(yaw)*np.cos(el)]); r=np.cross([0,1.,0],f); r/=np.linalg.norm(r); u=np.cross(f,r); x,y=np.meshgrid((np.arange(W)+.5-W/2)*px,(H/2-np.arange(H)-.5)*px); o=c+f*3+x.reshape(-1,1)*r+y.reshape(-1,1)*u
    h=m.ray.intersects_first(o,np.broadcast_to(-f,o.shape)); I=np.full((W*H,3),.3); ok=h>=0; n=fn[h[ok]]; b=(n@f)<0; col=np.repeat((np.clip(n@np.array([.4,.75,.5]),0,1)*.65+.2)[:,None],3,1); col[b]=[1,.2,.7]; I[ok]=col; ims.append(I.reshape(H,W,3))
    for a,ct in zip(*np.unique(lab[h[ok]][b],return_counts=True)): tot.setdefault(nm[a],[]).append(ct*px*px*1e4)
Image.fromarray((np.clip(np.concatenate([np.concatenate(ims[:7],1),np.concatenate(ims[7:],1)],0),0,1)*255).astype(np.uint8)).save(out,quality=88); print(out,'　裏が見える広さ cm2（いちばん広い向き）:','、'.join(f'{a} {max(l):.1f}' for a,l in sorted(tot.items(),key=lambda t:-max(t[1])) if max(l)>=1))
