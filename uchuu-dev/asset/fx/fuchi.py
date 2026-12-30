# 爆発と煙の絵の「ふち」の式（part_fx.js の XF_VS の E）が、絵を切っていないか確かめる。python3 fuchi.py （約 5 秒。最後の「はみ出し」が 10 画素より少なければよい）
# 板は四角ではなく八角形で、コマごとに、その絵がちょうど入る大きさにしてある（四角の半分以上は、すけていて何も無い。描く画素が約 4 割へる）
# 絵を作り直したら（pack.py、pack_p.py）動かし、はみ出したら、下の E と XF_VS の数字を、同じに直す
import os
import numpy as np
from PIL import Image
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../uchuu/fp/x/');ex=np.exp
P=np.clip(np.asarray(Image.open(D+'fxp_b.webp').convert('RGB')).astype(float)[...,1]/255*1.04-.02,0,1) # スマホと PC（すけ具合は緑）
V=np.asarray(Image.open(D+'fx_a.webp').convert('RGBA')).astype(float)[...,3]/255 # VR
def E(y): # 幅、上、下、ななめ（どれも、絵のまん中から）
    if y<36:return np.array([.428-.228*ex(-y*.22),.533-.515*ex(-y*.072),.486-.003*max(y-10,0)-.13*ex(-y*.5),.672-.232*ex(-y*.33)])
    k=y-36;return np.array([.441-.1*ex(-k*.9),.39-.145*ex(-k*.5),.466-.035*ex(-k*1.5),.668-.1*ex(-k*.75)])
def area(e): # 八角形の広さ
    A,t,b,d=e;v=[(A,min(t,d-A)),(min(A,d-t),t),(-min(A,d-t),t),(-A,min(t,d-A)),(-A,-min(b,d-A)),(-min(A,d-b),-b),(min(A,d-b),-b),(A,-min(b,d-A))]
    return sum(v[i][0]*v[(i+1)%8][1]-v[(i+1)%8][0]*v[i][1] for i in range(8))/2
def cell(T,f):
    h,w=T.shape[0]//6,T.shape[1]//8;r,c=divmod(f,8);return T[r*h:(r+1)*h,c*w:(c+1)*w]
for nm,T,thr in(('スマホと PC',P,.006),('VR',V,.004)):
    lost=0;S={0:[],1:[]}
    for y in np.arange(0,47.01,.25): # コマとコマのつなぎの途中も
        f=int(y);h=min(f+1,35 if y<36 else 47);m=cell(T,f)*(1-y+f)+cell(T,h)*(y-f);n=m.shape[0];ys,xs=np.nonzero(m>thr);X=np.abs((xs+.5)/n-.5);Y=.5-(ys+.5)/n;e=E(y)
        o=np.maximum.reduce([X-e[0],Y-e[1],-Y-e[2],X+np.abs(Y)-e[3]]);k=o>0;S[int(y>=36)].append((area(e),len(xs)/n/n))
        if k.any():lost+=int(k.sum());print('  %s コマ %.2f：%d 画素（いちばん遠い %.3f、いちばん濃い %.3f）'%(nm,y,k.sum(),o.max(),m[ys[k],xs[k]].max()))
    print(nm,'｜'.join('%s：八角形 %.2f（絵のある所 %.2f、四角は 1）'%(q,*np.mean(S[i],0)) for i,q in enumerate(('火','煙'))),'はみ出し',lost,'画素')
# 火の板の明るさの平均（スマホと PC。火の板は、光の向きの絵を読まずに、この平均を使う。XF_VS の「iB.w>0.」の行の数字と、だいたい同じならよい）
G=np.asarray(Image.open(D+'fxp_a.webp').convert('RGB')).astype(float)/255;H=np.asarray(Image.open(D+'fxp_b.webp').convert('RGB')).astype(float)/255;L=[]
for f in range(8,36):
    a,b=cell(G,f).reshape(-1,3),cell(H,f).reshape(-1,3);m=(b[:,1]*1.04-.02>.8)&(b[:,0]**2*2<.25);L.append(np.c_[a[m],b[m]])
r,t,l,_,al,h=np.concatenate(L).mean(0);y=(r+l)/2;k=.95/h
print('火の板の明るさ：横 %.2f、上 %.2f、下 %.2f、手前 %.2f、向こう %.2f、まわりの光 %.2f'%(y*k,t*k,.2*k,h*k,y*(1-.6*al)*k,(.46*t+.2*h)/h))
