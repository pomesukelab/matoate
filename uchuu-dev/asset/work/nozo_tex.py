# のぞいたときの銃の絵を、見える所だけ 1 枚に詰め直す：python3 nozo_tex.py 名前…（先に node nozo.mjs 名前…）
import json,os,sys
import numpy as np
from PIL import Image,ImageFilter
B=os.environ.get('OUT',os.path.join(os.path.dirname(os.path.abspath(__file__)),'out/')); G=5
C=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'nozo.json')))
# 散弾銃の木の銃床は、目のすぐ前で空を映して、白っぽく、まだらに光って見える。木の所だけ、つやを消す（法線の絵の青＝ざらつき）
def wood(d):
    r,g,b=[np.asarray(x).astype(float) for x in d.split()]; w=((r>1.35*b)&(g>1.15*b)&(r<190)&(r>24)).astype('uint8')*255
    return np.asarray(Image.fromarray(w).filter(ImageFilter.GaussianBlur(2.2))).astype(float)/255
def matte(d,w):
    a=np.asarray(d).astype(float); w=np.clip(w*1.6-.3,0,1); a[...,2]=a[...,2]*(1-w)+(214+(a[...,2]-122)*.22)*w; return Image.fromarray(np.clip(a+.5,0,255).astype('uint8'))
for k in sys.argv[1:]:
    J=json.load(open(f'/tmp/nozo/{k}.json')); T=J['tx']; tot=0
    for e,size,q in (('c',T,84),('n',T,84),('m',T//2,80)):
        s=Image.open(f'{B}{k}_{e}.jpg').convert('RGB'); W=s.size[0]; d=Image.new('RGB',(T,T),(128,128,255) if e=='n' else (90,90,90))
        for x0,y0,x1,y1,dx,dy,r in J['rects']:
            w=int((x1-x0)*r)+1; h=int((y1-y0)*r)+1  # 置く先での大きさ。まわりに G 点ずつ、となりの絵もいっしょに写す（ふちがにじまないように）
            d.paste(s.transform((w+2*G,h+2*G),Image.AFFINE,(W/r,0,x0*W-G*W/r,0,W/r,y0*W-G*W/r),Image.BICUBIC) if W/r<1.5 else s.resize((w+2*G,h+2*G),Image.LANCZOS,(max(0,x0*W-G*W/r),max(0,y0*W-G*W/r),min(W,x0*W+(w+G)*W/r),min(W,y0*W+(h+G)*W/r))),(dx-G,dy-G))
        if e=='c': ki=wood(d) if 'bead' in C[k] else None
        elif e=='n' and ki is not None: d=matte(d,ki)
        if size!=T: d=d.resize((size,size),Image.LANCZOS)
        f=f'{B}nz/{k}_{e}.jpg'; d.save(f,quality=q,subsampling=2 if e=='c' else 0); tot+=os.path.getsize(f)
    print(k,tot//1024,'KB')
