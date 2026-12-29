# 顔だけを、粘土の色ですばやく下見する（1 回 10 秒）。 python3 face.py 出す絵.jpg [升目の大きさ .6] [向き fqstlw]
# 向き：f 正面、q ななめ前、s 横、t 右目の近く、l 下から、w 左の口もとの近く
import sys,time,numpy as np
import kit,body,sculpt
from PIL import Image
t=time.time(); f=sculpt.Form(); h=float(sys.argv[2]) if len(sys.argv)>2 else .6; hw=body.hw
V,F,N=f.mesh(h,op=0,lo=(-44,26,78),hi=(44,104,162)); F=np.asarray(F); print('面',len(V),round(time.time()-t,1),flush=True)
# 目の玉を足す
def ball(c,r,n=14):
    a=np.linspace(0,np.pi,n); b=np.linspace(0,2*np.pi,2*n+1)[:-1]; P=np.array([[np.sin(u)*np.cos(v),np.cos(u),np.sin(u)*np.sin(v)] for u in a for v in b])*r+c; m=2*n; I=[]
    for i in range(n-1):
        for j in range(m): p,q=i*m+j,i*m+(j+1)%m; I+=[[p,q,p+m],[q,q+m,p+m]]
    return P,np.array(I)
C=np.full((len(V),3),.42); Vs,Fs,Cs=[V],[F],[C]; k=len(V)
for e in body.EYES:
    for sx in (1,-1):
        P,I=ball(hw(e['c']*[sx,1,1]),e['r']*.93); Vs.append(P); Fs.append(I+k); Cs.append(np.tile([2.6,1.9,.9],(len(P),1))); k+=len(P)
V=np.concatenate(Vs); F=np.concatenate(Fs); C=np.concatenate(Cs); R=kit.Ray(V,F)
cams=dict(f=((0,20,132),(0,2,40),42),q=((58,18,112),(2,4,34),40),s=((112,8,40),(0,2,36),36),l=((0,-30,120),(0,2,40),42),w=((-30,30,96),(4,5,36),40),t=((22,26,84),(12,12,34),34))
ims=[]
for c in (sys.argv[3] if len(sys.argv)>3 else 'fqs'):
    e,a,v=cams[c]; ims.append(kit.look(R,tuple(hw(e)),tuple(hw(a)),W=640,H=560,fov=v,col=C,gnd=False,sun=(-.55,.62,.55)))
w=min(3,len(ims)); ims+= [np.zeros_like(ims[0])]*((-len(ims))%w); Image.fromarray(np.concatenate([np.concatenate(ims[i:i+w],1) for i in range(0,len(ims),w)],0)).save(sys.argv[1],quality=88); print('絵',round(time.time()-t,1))
