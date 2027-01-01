# 作戦 35 の、植えたばかりの稲の絵。1 枚に 4 段：上の 2 段は 1 列に 10 株（1.8m）、下の 2 段は 6 株（横から見た列）。高さはどれも .30m
#   python3 ine35.py 出す所   → ine.webp（512×344、透明つき）
import sys,os,math,random
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
S=4;W=512;H=86
def leaf(d,x,y,a,L,w,c,k):
    # 細い葉を 1 枚。根もと (x,y) から、角度 a に伸びて、先が k だけ垂れる
    n=14;p=[];
    for i in range(n+1):
        t=i/n;b=a+k*t*t;x+=math.sin(b)*L/n;y-=math.cos(b)*L/n;p.append((x,y,w*(1-t)**.7*(.55+.9*t if t<.5 else 1)))
    l=[(q[0]-q[2],q[1]) for q in p];r=[(q[0]+q[2],q[1]) for q in p][::-1];d.polygon(l+r,fill=c)
def row(n,seed):
    R=random.Random(seed);im=Image.new('RGBA',(W*S,H*S),(0,0,0,0));d=ImageDraw.Draw(im);px=W*S/1.8
    for i in range(n):
        cx=(i+.5)/n*W*S+R.uniform(-.018,.018)*px;h=R.uniform(.19,.27)*px;L=[]
        for j in range(R.randint(6,9)):
            a=R.uniform(-.34,.34);L.append((abs(a),a))
        for _,a in sorted(L,reverse=True):
            g=R.uniform(.72,1.12);c=(int(62*g),int(104*g),int(40*g*R.uniform(.8,1.1)),255)
            leaf(d,cx+R.uniform(-.012,.012)*px,H*S-1,a,h*R.uniform(.72,1.12),.0042*px,c,R.uniform(.2,1.2)*(1 if a>0 else -1))
    return im
im=Image.new('RGBA',(W*S,H*S*4));
for i,(n,s) in enumerate([(10,5),(10,17),(6,23),(6,41)]):im.paste(row(n,s),(0,H*S*i))
im=im.resize((W,H*4),Image.LANCZOS);a=np.asarray(im).astype(float)
# 透明な所の色を、葉の色でうめる（ふちが黒くならないように）。根もとは暗く
al=a[...,3:]/255;b=Image.fromarray(np.uint8(np.clip(a[...,:3]*al,0,255))).filter(ImageFilter.GaussianBlur(6));w=Image.fromarray(np.uint8(al[...,0]*255)).filter(ImageFilter.GaussianBlur(6));w=np.asarray(w)[...,None]/255
f=np.where(w>.004,np.asarray(b)/np.maximum(w,.004),[62,100,40]);c=np.where(al>.02,a[...,:3],np.clip(f,0,255))
y=(np.arange(H*4)%H)/H;c*=(.50+.62*(1-y)**.8)[:,None,None]
o=np.dstack([np.clip(c,0,255),np.clip(a[...,3]*1.25,0,255)]).astype(np.uint8);d=sys.argv[1];os.makedirs(d,exist_ok=True);Image.fromarray(o).save(os.path.join(d,'ine.webp'),quality=82,alpha_quality=80,method=6)
bg=Image.new('RGB',(W,H*4),(20,24,26));bg.paste(Image.fromarray(o),(0,0),Image.fromarray(o));bg.resize((W*2,H*8)).save('/tmp/m35/ine_mihon.png');print(os.path.getsize(os.path.join(d,'ine.webp')))
