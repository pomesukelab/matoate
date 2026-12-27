# 生け垣の面：小さな葉を 1 m 四方の箱に敷き詰めて真上から撮る（端はつながる）。色・法線・高さを 2 枚に分けて出す
import sys,math,numpy as np
sys.path.insert(0,'/home/claude/asset/rooms'); from rt import *
from PIL import Image
rnd=np.random.RandomState(5); T=[];C=[]
cols=[lin(c) for c in('#3f6a24','#4c7a2a','#35591f','#5a8a34','#2d4d1c','#6b9a3e')]
def leaf(x,y,z,az,tilt,roll,L,W,c):
    ax=np.array([math.cos(az),math.sin(az),0]); up=np.array([0,0,1.]); sd=np.cross(up,ax)
    a=ax*math.cos(tilt)+up*math.sin(tilt); n=np.cross(a,sd); s=sd*math.cos(roll)+n*math.sin(roll); n=np.cross(a,s)
    P=lambda u,v,h:(x+a[0]*u*L+s[0]*v*W+n[0]*h*W,y+a[1]*u*L+s[1]*v*W+n[1]*h*W,z+a[2]*u*L+s[2]*v*W+n[2]*h*W)
    m=[P(0,0,0),P(.33,0,-.06),P(.7,0,-.05),P(1,0,-.12)]; l=[P(.30,.5,.16),P(.70,.42,.12)]; r=[P(.30,-.5,.16),P(.70,-.42,.12)]
    for (p,q,t,k) in [(m[0],m[1],l[0],1.05),(m[1],l[1],l[0],1.05),(m[1],m[2],l[1],1.05),(m[2],m[3],l[1],1.05),(m[0],r[0],m[1],.94),(m[1],r[0],r[1],.94),(m[1],r[1],m[2],.94),(m[2],r[1],m[3],.94)]:
        T.append((p,q,t)); C.append(c*k)
N=5200
for i in range(N):
    d=rnd.rand()**.7; z=-.16*d+.0; x,y=rnd.rand(2); c=cols[rnd.randint(6)]*(.75+.5*rnd.rand())*(1.15-.35*d); L=.050+.022*rnd.rand(); a=(rnd.rand()*6.283,rnd.normal(.12,.38),rnd.normal(0,.42))
    for ox in(-1,0,1):
        for oy in(-1,0,1):
            X,Y=x+ox,y+oy
            if -.12<X<1.12 and -.12<Y<1.12: leaf(X,Y,z,*a,L,L*.52,c)
T.append(((-2,-2,-.2),(3,-2,-.2),(3,3,-.2)));C.append(np.array([.012,.012,.006]));T.append(((-2,-2,-.2),(3,3,-.2),(-2,3,-.2)));C.append(np.array([.012,.012,.006]))
T=np.array(T,np.float32);C=np.array(C,np.float32);print(len(T)); sc=scene(T); S=1024
X,Y=np.meshgrid((np.arange(S)+.5)/S,1-(np.arange(S)+.5)/S);O=np.stack([X,Y,np.full_like(X,1.)],-1).reshape(-1,3).astype(np.float32);D=np.tile(np.array([[0,0,-1.]],np.float32),(S*S,1)); r=sc.run(O,D,output=1);q=r['primID'];P=O+D*r['tfar'][:,None]
e1=T[q,1]-T[q,0];e2=T[q,2]-T[q,0];Nn=np.cross(e1,e2);Nn/=np.linalg.norm(Nn,axis=1)[:,None]+1e-9;Nn*=np.where(Nn[:,2:]<0,-1,1);A=C[q]
Po=(P+Nn*.0008).astype(np.float32);t=np.where(np.abs(Nn[:,2:])>.9,np.array([[1.,0,0]]),np.array([[0,0,1.]]));Tn=np.cross(t,Nn);Tn/=np.linalg.norm(Tn,axis=1)[:,None];B=np.cross(Nn,Tn);ao=np.zeros(S*S);na=40
for i in range(na):
    u,v=(i+rnd.rand(S*S))/na,rnd.rand(S*S);rd=np.sqrt(u);ph=2*np.pi*v;d=Tn*(rd*np.cos(ph))[:,None]+B*(rd*np.sin(ph))[:,None]+Nn*np.sqrt(1-u)[:,None];rr=sc.run(Po,d.astype(np.float32),output=1);ao+=np.where(rr['primID']>=0,np.clip(rr['tfar']/.5,0,1)*.6+.05,1.)/na
c=A*(ao**1.25)[:,None]; c=c.reshape(S,S,3); n=Nn.reshape(S,S,3); h=np.clip((P[:,2].reshape(S,S)+.18)/.19,0,1)
f=lambda a:a.reshape(S//2,2,S//2,2,-1).mean((1,3)); c=f(c);n=f(n);n/=np.linalg.norm(n,axis=2)[:,:,None];h=f(h[...,None])
o='/home/claude/asset/work/out/x/'; Image.fromarray((np.clip(np.sqrt(c*2.2),0,1)*255+.5).astype(np.uint8)).save(o+'hdg_c.jpg',quality=88)
Image.fromarray((np.clip(np.concatenate([n[...,:1]*.5+.5,n[...,1:2]*.5+.5,h],-1),0,1)*255+.5).astype(np.uint8)).save(o+'hdg_n.jpg',quality=90)
import os;print(os.path.getsize(o+'hdg_c.jpg')//1024,os.path.getsize(o+'hdg_n.jpg')//1024,c.mean((0,1)))
a=Image.open(o+'hdg_c.jpg');b=Image.open(o+'hdg_n.jpg');w=Image.new('RGB',(1536,512));w.paste(a,(0,0));w.paste(a,(512,0));w.paste(b,(1024,0));w.save('/tmp/hd.jpg',quality=90)
