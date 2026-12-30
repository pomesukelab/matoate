#!/usr/bin/env python3
# 溶岩の面の絵（つながる 512 角）を作る。python3 yogan.py 出力の入れ物 [下見.jpg]   → yogan.webp（約 5 秒）
# 赤＝割れ目からの遠さ（0 が割れ目のまん中、1 が固まった皮のまん中）、緑＝皮のしわと凹凸（.5 が平ら）、青＝大きなむら（熱い所と冷めた所）
# 色と流れは、ゲームの計算（game/part_cw.js の cwLava）で付ける
import sys,os,numpy as np
from scipy.ndimage import gaussian_filter,map_coordinates
from PIL import Image
M=1024;N=512;out=sys.argv[1];rng=np.random.default_rng(23)
yy,xx=np.mgrid[0:M,0:M].astype(np.float32)/M;fx=np.fft.fftfreq(M)*M
def noise(lo,hi,b):
    f=np.sqrt(fx[None]**2+fx[:,None]**2);w=np.where((f>=lo)&(f<=hi),1/np.maximum(f,1)**b,0);v=np.fft.ifft2(np.fft.fft2(rng.standard_normal((M,M)))*w).real;return ((v-v.mean())/v.std()).astype(np.float32)
def cells(n,sep,wx,wy): # 皮の割れ方：いちばん近い点と、2 番目に近い点との差
    P=[]
    for _ in range(20000):
        if len(P)==n:break
        p=rng.random(2)
        if all(np.hypot((p[0]-a+.5)%1-.5,(p[1]-b+.5)%1-.5)>sep for a,b in P):P.append(p)
    a=np.full((M,M),9.,np.float32);b=a.copy();u=xx+wx;v=yy+wy
    for px,py in P:
        dx=(u-px+.5)%1-.5;dy=(v-py+.5)%1-.5;d=np.sqrt(dx*dx+dy*dy);s=d<a;b=np.where(s,a,np.minimum(b,d));a=np.where(s,d,a)
    return b-a
w1=noise(2,9,1.3)*.020;w2=noise(2,9,1.3)*.020;f1=noise(12,60,1.1)*.0042;f2=noise(12,60,1.1)*.0042
D=cells(34,.105,w1+f1,w2+f2);E=cells(150,.050,w1*1.3+f2,w2*1.3+f1)
hot=noise(1,4,1.2)
big=np.clip(D/.085,0,1);sml=np.clip(E/.034,0,1);R=np.minimum(big,.34+.66*sml+.10*np.clip(-hot,0,1))**.85
# しわ：割れ目のふちに平行な、よれた線。平らな所には細かいぶつぶつ
wr=np.sin(D*150+noise(3,14,1.2)*1.3)*np.exp(-((D-.040)/.030)**2);G=.5+.17*wr*np.clip(.6+.5*noise(2,8,1.),0,1.4)+.075*noise(20,120,.8)+.085*noise(4,18,1.)
B=.5+.17*hot
im=np.stack([R,G,B],-1).clip(0,1).reshape(N,2,N,2,3).mean((1,3))
os.makedirs(out,exist_ok=True);Image.fromarray((im*255+.5).astype(np.uint8)).save(out+'/yogan.webp',quality=82,method=6);print('yogan.webp',os.path.getsize(out+'/yogan.webp'),im.mean((0,1)).round(3),im.std((0,1)).round(3))
if len(sys.argv)>2:
    # 下見：ゲームの式と同じ色付け。左＝川の面 30m 角、右＝流れ落ちる壁
    T=lambda u,v:np.stack([map_coordinates(im[...,i],[(v%1)*N,(u%1)*N],order=1,mode='wrap') for i in range(3)],-1);ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));P=[]
    for up,heat in ((1,.55),(1,.80),(0,.85)):
        S=640;v,u=np.mgrid[0:S,0:S]/S*30
        if up:q=np.stack([u,v],-1)
        else:q=np.stack([u,v*.30],-1)
        q=q+.5*np.sin(q[...,::-1]*.31);a=T(q[...,0]*.075,q[...,1]*.075);l=T(q[...,0]*.019+.3,q[...,1]*.019+.7)[...,2]
        t=(heat-.5)*1.5+(l-.5)*2.2+(a[...,2]-.5)*.8+(0 if up else .35);wd=.05+.42*ss(-.7,1.1,t);x=a[...,0]/wd;h=np.exp(-x*x*.9)*(.62+.38*ss(-.4,.9,t))+.10*np.exp(-a[...,0]*2.2)*ss(-.6,.6,t);h=h*(1+(a[...,1]-.5)*.7)
        c=np.stack([ss(.02,.42,h)*(1+1.5*h),ss(.22,1.05,h)*.95*(1+.8*h),ss(.72,1.35,h)*.7],-1)+np.array([.030,.024,.022])*((a[...,1]-.5)*3.2+1)[...,None]*(1+3*np.array([1,.3,.1])*(h[...,None]+.12))
        P.append((np.clip(c/(1+.35*c),0,1)**(1/2.2)*255).astype(np.uint8))
    Image.fromarray(np.concatenate(P,1)).save(sys.argv[2],quality=90)
