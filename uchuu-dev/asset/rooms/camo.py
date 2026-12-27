# 隊員の服：袖と同じ 4 色の迷彩（1 m 四方、つながる絵）と、布のしわの高さ
import numpy as np,cv2,os
from PIL import Image
rg=np.random.RandomState(3); S=1024
def lin(c): c=np.asarray(c,np.float32); return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
hx=lambda h:lin([(h>>16&255)/255,(h>>8&255)/255,(h&255)/255])
def pn(fx,fy,S=S):
    a=rg.rand(fy,fx).astype(np.float32); p=4; b=np.pad(a,p,mode='wrap'); X=(np.arange(S)+.5)/S*fx-.5+p; Y=(np.arange(S)+.5)/S*fy-.5+p; mx,my=np.meshgrid(X.astype(np.float32),Y.astype(np.float32)); return cv2.remap(b,mx,my,cv2.INTER_CUBIC)
def fbm(fx,fy,o=3,g=.5,S=S):
    s=0;w=1;t=0
    for i in range(o): s=s+w*pn(fx<<i,fy<<i,S);t+=w;w*=g
    return s/t
def warp(a,dx,dy):
    X,Y=np.meshgrid(np.arange(S),np.arange(S)); return cv2.remap(np.pad(a,64,mode='wrap').astype(np.float32),((X+dx)%S+64).astype(np.float32),((Y+dy)%S+64).astype(np.float32),cv2.INTER_LINEAR)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
dx=(fbm(40,40)-.5)*34; dy=(fbm(40,40)-.5)*34
F=lambda fx,fy:warp(fbm(fx,fy),dx,dy)
def e(a,cover,w=.016): t=np.quantile(a,1-cover); return ss(t-w,t+w,a)[...,None]
col=np.ones((S,S,3),np.float32)*hx(0x5c6046)
for c,cv,f in((0x77704e,.36,(9,14)),(0x3e4530,.30,(11,17)),(0x4a4032,.20,(13,21)),(0x2c2e24,.09,(15,28))): m=e(F(*f),cv); col=col*(1-m)+hx(c)*m
g=fbm(180,180,2); f2=fbm(6,6); col*=(.86+.28*g+.16*(f2-.5))[...,None]
srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,1e-6,1)**(1/2.4)-.055)
o='/home/claude/asset/work/out/x/'; Image.fromarray((np.clip(srgb(col*1.15),0,1)*255+.5).astype(np.uint8)).save(o+'camo.jpg',quality=84)
# しわ：伸びた方向をもつ、細長い山の重なり
S2=512; H=np.zeros((S2,S2),np.float32); X,Y=np.meshgrid(np.arange(S2),np.arange(S2))
for i in range(230):
    cx,cy=rg.rand(2)*S2; a=(0 if rg.rand()<.62 else np.pi/2)+rg.normal(0,.42); L=22+70*rg.rand()**1.6; w=3.2+7*rg.rand(); k=(.35+.65*rg.rand())*(1 if rg.rand()<.62 else -.8); b=rg.normal(0,.012)
    dx=(X-cx+S2/2)%S2-S2/2; dy=(Y-cy+S2/2)%S2-S2/2; u=dx*np.cos(a)+dy*np.sin(a); v=-dx*np.sin(a)+dy*np.cos(a)+b*u*u*.35; q=np.exp(-(u/L)**2)*np.exp(-(v/w)**2); H+=k*q*(w/7)
H+=.5*(fbm(7,7,2,S=S2)-.5); H=(H-np.quantile(H,.002))/(np.quantile(H,.998)-np.quantile(H,.002)); Image.fromarray((np.clip(H,0,1)*255+.5).astype(np.uint8)).save(o+'cloth.jpg',quality=88)
print(os.path.getsize(o+'camo.jpg')//1024,os.path.getsize(o+'cloth.jpg')//1024,col.mean((0,1)))
a=Image.open(o+'camo.jpg').resize((512,512));b=Image.open(o+'cloth.jpg').convert('RGB');w=Image.new('RGB',(1536,512));w.paste(a,(0,0));w.paste(a,(512,0));w.paste(b,(1024,0));w.save('/tmp/cm.jpg',quality=90)
