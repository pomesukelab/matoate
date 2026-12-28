# 支援要請の照準器の画面に、絵を描く：python3 screens.py [GS MS EL]（bake2.py のあと、arms_tex.py gun の前に。何回やっても同じ）
#   画面の 2 面が絵のどこに置かれているかを形のファイルから調べて、そこだけ描きかえる。画面は約 93×61 画素なので、太い線だけの絵にする
import json,struct,sys,os,math,numpy as np,cv2
B=os.environ.get('OUT','out/'); X0,X1,Y0,Y1,Z=.007-.028,.007+.028,.106-.018,.106+.018,-.0827; W,H=896,576
def load(f):
    b=open(f,'rb').read(); n=struct.unpack('<I',b[:4])[0]; h=json.loads(b[4:4+n]); o=4+n; v=h['v']; a=[]
    for t,c in ((np.int16,4),(np.int8,4),(np.int8,4),(np.uint16,2)): q=np.frombuffer(b,t,v*c,o).reshape(v,c); o+=q.nbytes; a.append(q)
    return a[0][:,:3]/32767*h['s']+np.array(h['c']),a[3]/65535,np.frombuffer(b,np.uint32 if h['i32'] else np.uint16,h['i'],o).reshape(-1,3).astype(int)
def pic(k):  # 色は BGR
    bg,ln,hi={'GS':((46,30,6),(255,214,96),(120,255,255)),'MS':((20,22,40),(110,190,255),(70,90,255)),'EL':((42,14,26),(255,170,205),(120,120,255))}[k]
    I=np.zeros((H,W,3),np.uint8); I[:]=bg; yy,xx=np.mgrid[0:H,0:W]; I=np.clip(I*(1.5-1.0*np.hypot((xx-W/2)/W,(yy-H/2)/H))[...,None],0,255).astype(np.uint8); c=(W//2,H//2)
    dim=tuple(int(v*.42+b*.6) for v,b in zip(ln,bg)); A=cv2.LINE_AA
    if k=='GS':  # 上から見た町なみと、ねらいの枠
        for x,y,w,h in ((60,60,200,130),(60,250,130,240),(330,40,150,110),(560,70,250,150),(640,300,190,210),(280,420,230,120)): cv2.rectangle(I,(x,y),(x+w,y+h),dim,-1)
        cv2.circle(I,c,150,ln,18,A); [cv2.line(I,(c[0]+int(math.cos(a)*105),c[1]+int(math.sin(a)*105)),(c[0]+int(math.cos(a)*235),c[1]+int(math.sin(a)*235)),ln,18,A) for a in (0,math.pi/2,math.pi,-math.pi/2)]; cv2.circle(I,c,22,hi,-1,A)
    elif k=='MS':  # 方眼と、まるい的
        for x in range(56,W,130): cv2.line(I,(x,0),(x,H),dim,7,A)
        for y in range(28,H,130): cv2.line(I,(0,y),(W,y),dim,7,A)
        [cv2.circle(I,c,r,hi if r<90 else ln,20,A) for r in (72,160,246)]; cv2.line(I,(c[0]-330,c[1]),(c[0]+330,c[1]),ln,14,A); cv2.line(I,(c[0],0),(c[0],H),ln,14,A)
    else:  # 地球のふちと、落ちる光
        cv2.circle(I,(W//2,H+520),760,dim,-1,A); cv2.circle(I,(W//2,H+520),760,ln,16,A); cv2.line(I,(W//2,60),(W//2,H-170),hi,30,A); cv2.line(I,(W//2,60),(W//2,H-170),(255,255,255),10,A)
        cv2.rectangle(I,(W//2-46,36),(W//2+46,104),ln,-1); [cv2.rectangle(I,(W//2+s*150-80,50),(W//2+s*150+80,90),ln,-1) for s in (-1,1)]
    L=90
    for sx,sy in ((0,0),(1,0),(0,1),(1,1)): x=36 if not sx else W-36; y=36 if not sy else H-36; cv2.line(I,(x,y),(x+(L if not sx else -L),y),ln,14,A); cv2.line(I,(x,y),(x,y+(L if not sy else -L)),ln,14,A)
    return I
for k in (sys.argv[1:] or ['GS','MS','EL']):
    P,U,ix=load(f'{B}{k}.bin'); q=P[ix]; m=(abs(q[:,:,2]-Z)<.0006).all(1)&(q[:,:,0]>X0-.0006).all(1)&(q[:,:,0]<X1+.0006).all(1)&(q[:,:,1]>Y0-.0006).all(1)&(q[:,:,1]<Y1+.0006).all(1); vs=np.unique(ix[m]); assert len(vs)>=4,k
    A=np.linalg.lstsq(np.c_[U[vs],np.ones(len(vs))],P[vs][:,:2],rcond=None)[0]  # 絵の場所 → 画面の横と縦
    im=cv2.imread(f'{B}{k}_c.jpg'); S=im.shape[0]; a=np.floor(U[vs].min(0)*S).astype(int)-2; b=np.ceil(U[vs].max(0)*S).astype(int)+2; n=4  # 4 倍の細かさで取って、ならす
    gx,gy=np.meshgrid((np.arange((b[0]-a[0])*n)+.5)/n+a[0],(np.arange((b[1]-a[1])*n)+.5)/n+a[1]); xy=np.stack([gx/S,gy/S,np.ones_like(gx)],-1)@A
    T=cv2.remap(cv2.GaussianBlur(pic(k),(0,0),2.2),np.clip((X1-xy[...,0])/(X1-X0),0,1).astype(np.float32)*(W-1),np.clip((Y1-xy[...,1])/(Y1-Y0),0,1).astype(np.float32)*(H-1),cv2.INTER_AREA)  # 持つ人から見て、右が −x
    im[a[1]:b[1],a[0]:b[0]]=cv2.resize(T,(b[0]-a[0],b[1]-a[1]),interpolation=cv2.INTER_AREA); cv2.imwrite(f'{B}{k}_c.jpg',im,[cv2.IMWRITE_JPEG_QUALITY,92]); print(k,'画面',b-a,os.path.getsize(f'{B}{k}_c.jpg')//1024,'KB')
