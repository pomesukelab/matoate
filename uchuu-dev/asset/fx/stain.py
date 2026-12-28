# 体液のしみの絵（fp/x/stain.webp）。白黒 1 枚：明るさ＝液の厚み。256×256 が 8 枚（横 4、縦 2）
#   上の段：0・1 真上から落ちたしみ（まん中のかたまりと、まわりに散った粒）、2・3 横から飛んできたしみ（右へ細長く散る）
#   下の段：4・5 水たまり（厚みは、まん中ほど高い。うすい所から順にかくすと、広がるように見える）、6・7 壁のしみ（下へたれる筋）
# 使い方：python3 stain.py [出す先]
import sys,math,random
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
T=256;K=4;S=T*K;OUT=sys.argv[1] if len(sys.argv)>1 else '../../../uchuu/fp/x/stain.webp'
R=random.Random(20)
def new():
    im=Image.new('L',(S,S),0);return im,ImageDraw.Draw(im)
def blob(d,x,y,r,k=.22,n=40,el=1,a=0): # ゆがんだ丸。el：a の向きへの伸び
    ph=[R.random()*6.283 for _ in range(5)];am=[R.random()*k/(i+1) for i in range(5)];P=[]
    for i in range(n):
        t=i/n*6.283;q=r*(1+sum(am[j]*math.sin((j+2)*t+ph[j]) for j in range(5)));u,v=q*math.cos(t)*el,q*math.sin(t);P.append((x+u*math.cos(a)-v*math.sin(a),y+u*math.sin(a)+v*math.cos(a)))
    d.polygon(P,fill=255)
def ray(d,x,y,a,l,w): # 根もとが太く、先が細い筋。先に粒
    P=[];n=10;b=R.uniform(-.12,.12)
    for s in (1,-1):
        L=[]
        for i in range(n+1):
            t=i/n;q=w*(1-t)**1.6*(.8+.4*math.sin(t*9+x))+.8;L.append((x+math.cos(a+b*t)*l*t-math.sin(a)*q*s,y+math.sin(a+b*t)*l*t+math.cos(a)*q*s))
        P+=L if s>0 else L[::-1]
    d.polygon(P,fill=255);e=l
    for i in range(R.randint(1,4)):
        e+=R.uniform(.05,.22)*l+6;r=R.uniform(.25,.8)*w*(1-.18*i)+1.5;blob(d,x+math.cos(a+b)*e,y+math.sin(a+b)*e,r,.12,20,R.uniform(1.1,2.4),a)
def lim(x,y,r):return r+4<x<S-r-4 and r+4<y<S-r-4
def fall(): # 真上から
    im,d=new();c=S/2;blob(d,c,c,S*R.uniform(.085,.11),.5)
    for i in range(6):a=R.random()*6.283;q=S*R.uniform(.05,.11);blob(d,c+math.cos(a)*q,c+math.sin(a)*q,S*R.uniform(.03,.06),.4)
    m=R.randint(15,20)
    for i in range(m):a=(i+R.uniform(-.4,.4))/m*6.283;ray(d,c+math.cos(a)*S*.06,c+math.sin(a)*S*.06,a,S*R.uniform(.08,.27)*R.uniform(.7,1),S*R.uniform(.006,.020))
    for i in range(70):
        a=R.random()*6.283;q=S*(.12+.36*R.random()**.8);r=S*.0135*R.random()**2.2+2;x,y=c+math.cos(a)*q,c+math.sin(a)*q
        if lim(x,y,r*2):blob(d,x,y,r,.15,18,R.uniform(1,1.9),a)
    return im
def side(): # 横から
    im,d=new();c=S/2;x0=S*.17
    for i in range(9):blob(d,x0+S*R.uniform(0,.17),c+S*R.gauss(0,.035),S*R.uniform(.022,.055),.4,40,R.uniform(1,1.8),R.gauss(0,.2))
    for i in range(19):a=R.gauss(0,.27);ray(d,x0+S*R.uniform(.02,.14),c+S*R.gauss(0,.03),a,S*R.uniform(.10,.36),S*R.uniform(.005,.017))
    for i in range(105):
        t=R.random()**.8;a=R.gauss(0,.24);q=S*(.08+.68*t);x,y=x0+math.cos(a)*q,c+math.sin(a)*q;r=S*(.0125*(1-.55*t))*R.random()**1.8+1.8
        if lim(x,y,r*3):blob(d,x,y,r,.12,18,1.2+R.random()*2.6*t,a)
    return im
def pool(): # 水たまり
    im,d=new();c=S/2;blob(d,c,c,S*.25,.45,80)
    for i in range(9):a=R.random()*6.283;q=S*R.uniform(.14,.27);blob(d,c+math.cos(a)*q,c+math.sin(a)*q,S*R.uniform(.05,.115),.4,50)
    im=im.filter(ImageFilter.GaussianBlur(S*.013)).point(lambda v:255 if v>118 else 0);d=ImageDraw.Draw(im) # つなぎ目をなめらかに
    for i in range(26):
        a=R.random()*6.283;q=S*R.uniform(.33,.47);r=S*.011*R.random()**1.8+2;x,y=c+math.cos(a)*q,c+math.sin(a)*q
        if lim(x,y,r*2):blob(d,x,y,r,.15,18,R.uniform(1,1.5),a)
    return im
def wall(): # 壁。上のほうに当たって、下へたれる
    im,d=new();c=S/2;y0=S*.24;blob(d,c,y0,S*.075,.5)
    for i in range(6):a=R.random()*6.283;q=S*R.uniform(.03,.10);blob(d,c+math.cos(a)*q*1.4,y0+math.sin(a)*q,S*R.uniform(.02,.05),.4)
    m=14
    for i in range(m):a=(i+R.uniform(-.4,.4))/m*6.283;ray(d,c+math.cos(a)*S*.05,y0+math.sin(a)*S*.05,a,S*R.uniform(.05,.16),S*R.uniform(.005,.014))
    for i in range(60):
        a=R.random()*6.283;q=S*(.09+.27*R.random());r=S*.011*R.random()**2+2;x,y=c+math.cos(a)*q*1.35,y0+math.sin(a)*q
        if lim(x,y,r*2):blob(d,x,y,r,.15,18,R.uniform(1,1.8),a)
    for i in range(11): # たれる筋：先が丸くふくらむ
        x=c+S*R.gauss(0,.085);y=y0+S*R.uniform(-.02,.06);l=S*(.10+.52*R.random()**1.5);w=S*R.uniform(.0045,.0095);P=[];n=26;ph=R.random()*6
        for s in (1,-1):
            L=[(x+math.sin(t/n*4+ph)*S*.004+s*w*(1.3-.75*t/n),y+l*t/n) for t in range(n+1)];P+=L if s>0 else L[::-1]
        d.polygon(P,fill=255);blob(d,x+math.sin(4+ph)*S*.004,y+l,w*1.35,.08,20,1.5,1.571)
    return im
def thick(im,big): # 形から、丸みのある厚みを作る：ぼかしの大きさを変えて、かたまりほど厚く
    m=np.asarray(im,np.float32)/255;h=np.zeros_like(m);W=0
    for s,w in ((.0025,.30),(.006,.24),(.014,.20),(.034,.16))+(((.075,.55),) if big else ((.075,.10),)):
        b=np.asarray(im.filter(ImageFilter.GaussianBlur(S*s)),np.float32)/255;h+=w*np.clip(b*2-1,0,1)**.8;W+=w
    h=h/W*m;a=Image.fromarray((np.clip(m*.16+h*.84,0,1)*255).astype(np.uint8)).resize((T,T),Image.LANCZOS);return a
o=Image.new('L',(T*4,T*2),0)
for i,(f,b) in enumerate([(fall,0),(fall,0),(side,0),(side,0),(pool,1),(pool,1),(wall,0),(wall,0)]):
    im=thick(f(),b);e=Image.new('L',(T,T),0);e.paste(im.crop((3,3,T-3,T-3)),(3,3));o.paste(e,((i%4)*T,(i//4)*T)) # ふちは必ず 0（となりの絵がにじまない）
o.save(OUT,quality=80,method=6) if OUT.endswith('webp') else o.save(OUT);print(OUT,o.size)
