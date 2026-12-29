#!/usr/bin/env python3
# 止まっている車の形（game/part_cardat.js・part_trkdat.js）と絵（uchuu/fp/x/car*.webp）から、焼き付けで置く車の形 cars.bin を作る
# 三角形ごとに 1 色（塗装でない所の色と、塗装の濃さ、灯り）にして、同じ色の点をまとめる。python3 cars.py
# 形：[数] のあと、1 台ごとに [点の数, 三角形の数, 半分の大きさ x・y・z] [点：場所 3、向き 3、色 3（線形）、塗装の濃さ、灯り] [三角形]
import json,re,base64,struct,os
import numpy as np
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__));G=H+'/../../game/';X=H+'/../../../uchuu/fp/x/'
def rd(f,img):
    s=open(G+f,encoding='utf-8').read();T=json.loads(re.search(r'T:(\{.*?\}\}),?(?:F:|b:|\};)',s)[1] if False else s[s.index('T:')+2:s.index('}}',s.index('T:'))+2]);b=base64.b64decode(re.search(r"b:'([^']+)'",s)[1])
    a=np.asarray(Image.open(X+img).convert('RGB')).astype(float)/255;return T,b,a
A=rd('part_cardat.js','car.webp');B=rd('part_trkdat.js','car2.webp')
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
L=[(A,'sedan',1),(A,'sedan',2),(A,'hatch',1),(A,'kei',1),(A,'mini',1),(A,'mini',2),(A,'hiace',1),(B,'truck',1),(B,'truck',2),(B,'bus',1),(B,'bus',2)]
out=struct.pack('<i',len(L))
for (T,b,im),k,q in L:
    o,n,m=T[k]['q'][q];he=T[k]['he'];P=np.frombuffer(b,np.int16,n*3,o).reshape(-1,3)/6000;U=np.frombuffer(b,np.uint16,n*2,o+n*6).reshape(-1,2)/65535;N=np.frombuffer(b,np.int8,n*3,o+n*10).reshape(-1,3)/127;I=np.frombuffer(b,np.uint16,m*3,o+n*14).reshape(-1,3)
    S=im.shape[1];hh=im.shape[0];TT=hh//3*2;hs=S//2;g=TT//2
    W=np.array([[1/3,1/3,1/3],[.6,.2,.2],[.2,.6,.2],[.2,.2,.6]]);V=[];K={};F=[]
    for t in I:
        uv=W@U[t];x=np.clip((uv[:,0]*S).astype(int),0,S-1);y=np.clip((uv[:,1]*TT).astype(int),0,TT-1);c=lin(im[y,x]).mean(0)
        x2=np.clip((uv[:,0]*hs).astype(int),0,hs-1);y2=np.clip((uv[:,1]*g).astype(int),0,g-1);r=im[TT+y2,x2,0].mean();gl=im[TT+y2,x2+hs,0].mean()
        e=1.0 if gl>.88 else 0.0;key=tuple((np.r_[c,r]*24).round().astype(int))+(e,)
        f=[]
        for v in t:
            kk=(int(v),)+key
            if kk not in K:K[kk]=len(V);V.append([*P[v],*N[v],*c,r,e])
            f.append(K[kk])
        F.append(f)
    V=np.array(V,np.float32);F=np.array(F,np.int32);out+=struct.pack('<iifff',len(V),len(F),*he)+V.tobytes()+F.tobytes();print(k,q,'点',n,'→',len(V),'三角',m)
open(H+'/cars.bin','wb').write(out);print(len(out))
