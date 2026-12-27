# 車両の真下と足もとの、地面の暗さ（接地の影）。ページで、車両の下に敷く
from bake import *
D={'scout':(['SCB'],None,(0,.88,.46,[1.5,-1.5])),'apc':(['APH'],('APT',(0,2.04,.10)),(1,1.17,.565,[2.42,1.12,-.72,-2.02])),'mlrs':(['MLH'],('MLT',(0,1.36,-2.02)),(1,1.02,.565,[2.62,-1.38,-2.68]))}
C=[[0,0,0],[0,0,2]]
def tri(k,p=None):
    d=np.load(f'geo/{k}.npz'); P=d['pos'].reshape(-1,3,3); return P if p is None else P[d['part']==p]
W=[tri('VHW',i)-np.array(C[i],np.float32) for i in (0,1)]; H=(3.2,6.4); N=(160,320) # 半分の幅（m）と画素
for k,(b,t,(wi,wx,wr,wz)) in D.items():
    T=[tri(x) for x in b]
    if t: T.append(tri(t[0])+np.array(t[1],np.float32))
    for z in wz:
        for s in(1,-1): T.append(W[wi]*np.array([s,1,1 if s>0 else -1],np.float32)*1.0+np.array([s*wx,wr,z],np.float32))
    T=np.concatenate(T).astype(np.float32); sc=rays(T); x=(np.arange(N[0])+.5)/N[0]*2*H[0]-H[0]; z=(np.arange(N[1])+.5)/N[1]*2*H[1]-H[1]; X,Z=np.meshgrid(x,z); O=np.stack([X.ravel(),np.full(X.size,.004),Z.ravel()],1).astype(np.float32); n=np.tile(np.array([[0,1,0]],np.float32),(len(O),1)); R=96; rng=np.random.default_rng(3); a=np.zeros(len(O),np.float32)
    for i in range(0,len(O),20000): dd=hemi(n[i:i+20000],R,rng); h=cast(sc,np.repeat(O[i:i+20000],R,0),dd.reshape(-1,3)).reshape(-1,R); a[i:i+20000]=np.where(h<4,np.clip(1-h/4,0,1)**.45,0).mean(1)
    im=a.reshape(N[1],N[0]); im=cv2.GaussianBlur(im,(0,0),1.1); e=np.minimum(ss(0,.5,H[0]-np.abs(X)),ss(0,.6,H[1]-np.abs(Z))); Image.fromarray((np.clip(im*e,0,1)*255).astype(np.uint8)).save(f'/home/claude/veh/page/m/ao_{k}.png'); print(k,'最大の暗さ',im.max().round(2),os.path.getsize(f'/home/claude/veh/page/m/ao_{k}.png')>>10,'KB')
