# 救急ポーチの布のしるし（砂色の布に、暗い赤の十字）。bake_h.py が焼く絵はここの cross()
# しるしだけを変えるとき：下の色（NU 布、JU 十字）か cross() を直して python3 shirushi.py   できあがった絵 uchuu/fp/hito/(p/)fuku_c.jpg の、しるしの所だけを塗り直す（約 2 秒。jpegtran が要る：apt-get install libjpeg-turbo-progs）
#   しるしのある 8×8 の区画だけを入れかえるので、ほかの点は 1 つも変わらない。形や絵の並びを作り直したら、使わずに make.sh で焼く
import os,subprocess,sys,tempfile,numpy as np
from PIL import Image,ImageDraw
NU,JU=(150,132,98),(112,30,26) # 布、十字。服になじむように、回復の箱の白と赤より、くすんだ色
def cross(): im=Image.new('RGB',(320,320),NU); d=ImageDraw.Draw(im); d.rectangle([125,50,195,270],fill=JU); d.rectangle([50,125,270,195],fill=JU); return im
BOX=(1836.2,733.9,1862.7,762.5) # 2048 の絵の中の、布の四角（左、上、右、下）
lin=lambda c:(np.asarray(c,float)/255.)**2.2; srgb=lambda c:np.clip(c,0,1)**(1/2.2)*255.
NUNO=lin((0x8d,0x7a,0x57)) # ポーチの布の色
def blur(a,s): # ガウスぼかし
    r=int(3*s)+1; k=np.exp(-.5*(np.arange(-r,r+1)/s)**2); k/=k.sum(); p=np.pad(a,r,mode='edge'); p=np.apply_along_axis(lambda v:np.convolve(v,k,'valid'),0,p); return np.apply_along_axis(lambda v:np.convolve(v,k,'valid'),1,p)
def paint(a): # a：2048 の絵（sRGB、0〜255）。明るさのむらは、しるしのまわりの、ポーチの布から読む（何回塗り直しても同じ）
    x0,y0,x1,y1=BOX; X,Y,W,H=int(x0)-16,int(y0)-16,64,64; c=a[Y:Y+H,X:X+W].astype(float); n=8; u=((np.arange(W*n)+.5)/n+X-x0)/(x1-x0); v=((np.arange(H*n)+.5)/n+Y-y0)/(y1-y0); U,V=np.meshgrid(u,v); ins=(U>0)&(U<1)&(V>0)&(V<1); im=lin(cross()); k=im.shape[0]
    av=lambda z:z.reshape(H,n,W,n,-1).mean((1,3)); al=av(ins.astype(float)); col=av(im[np.clip((V*k).astype(int),0,k-1),np.clip((U*k).astype(int),0,k-1)]*ins[...,None]) # 1 点を 8×8 に分けた平均
    q=np.arange(W)+.5+X; r=np.arange(H)+.5+Y; dx=np.maximum(x0-q,q-x1)[None]; dy=np.maximum(y0-r,r-y1)[:,None]; d=np.maximum(dx,dy); w=((d>2)&(d<8)).astype(float); sh=blur(lin(c).mean(2)*w,6)/np.maximum(blur(w,6),1e-6)/NUNO.mean()
    return X,Y,np.where(al>0,srgb((NUNO*(1-al)+col)*sh[...,None]),c)
def put(f,A,X,Y): # 絵 f の、(X,Y) からの所を A にする。変わる区画だけを jpegtran で入れかえる
    im=Image.open(f); o=np.asarray(im.convert('RGB')); h,w=A.shape[:2]; d=np.abs(A-o[Y:Y+h,X:X+w]).max(2)>.6; ys,xs=np.nonzero(d); a,b=(X+xs.min())//8*8,(Y+ys.min())//8*8; c,e=-(-(X+xs.max()+1)//8)*8,-(-(Y+ys.max()+1)//8)*8
    n=o.copy().astype(float); n[Y:Y+h,X:X+w]=np.where(d[...,None],A,n[Y:Y+h,X:X+w]); t=tempfile.mkdtemp(); Image.fromarray(np.clip(np.round(n[b:e,a:c]),0,255).astype(np.uint8)).save(t+'/s.jpg',qtables=im.quantization,subsampling=0)
    subprocess.run(['jpegtran','-copy','all','-optimize','-drop',f'+{a}+{b}',t+'/s.jpg','-outfile',t+'/o.jpg',f],check=True); r=np.asarray(Image.open(t+'/o.jpg').convert('RGB')); m=np.ones(o.shape[:2],bool); m[b:e,a:c]=0
    assert r.shape==o.shape and (r[m]==o[m]).all(),'ほかの点が変わった'; z=open(t+'/o.jpg','rb').read(); open(f,'wb').write(z); print(f,'入れかえた所',(a,b,c-a,e-b),'大きさ',len(z))
if __name__=='__main__':
    D=sys.argv[1] if len(sys.argv)>1 else os.path.dirname(os.path.abspath(__file__))+'/../../../uchuu/fp/hito/'
    X,Y,A=paint(np.asarray(Image.open(D+'fuku_c.jpg').convert('RGB'))); put(D+'fuku_c.jpg',A,X,Y); h=A.reshape(A.shape[0]//2,2,A.shape[1]//2,2,3).mean((1,3)); g=D+'p/fuku_c.jpg'; o=np.asarray(Image.open(g).convert('RGB'))[Y//2:Y//2+32,X//2:X//2+32].astype(float)
    x0,y0,x1,y1=(v/2 for v in BOX); q=(np.arange(32)+.5); m=(q+X//2>x0-.5)&(q+X//2<x1+.5); k=(q+Y//2>y0-.5)&(q+Y//2<y1+.5); put(g,np.where((m[None]&k[:,None])[...,None],h,o),X//2,Y//2)
