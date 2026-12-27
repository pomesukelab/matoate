# 近くで見たときの細かな質感 8 種（継ぎ目なし 1024px）。R,G=凹凸の向き B=明るさの倍率（0.5 が等倍）
import numpy as np,cv2,sys
from scipy.spatial import cKDTree
S=1024; rng=np.random.default_rng(11); yy,xx=np.mgrid[0:S,0:S]/S
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def noise(f0,beta=1.6,seed=0,ax=1,ay=1,hi=400):  # 繰り返し模様になる雑音（周波数で作る）
    r=np.random.default_rng(seed); w=np.fft.fft2(r.normal(size=(S,S))); fy=np.fft.fftfreq(S)[:,None]*S*ay; fx=np.fft.fftfreq(S)[None]*S*ax; f=np.hypot(fx,fy); a=np.where(f<f0*.5,0,1/np.maximum(f,1)**beta)*np.exp(-(f/hi)**2); n=np.real(np.fft.ifft2(w*a)); n-=n.mean(); return n/n.std()
def cells(n,seed,jit=1.0,minr=None):  # 繰り返しのある粒。距離1, 距離2, 番号
    r=np.random.default_rng(seed); g=int(np.sqrt(n)); p=(np.stack(np.meshgrid(np.arange(g),np.arange(g)),-1).reshape(-1,2)+.5+(r.random((g*g,2))-.5)*jit)/g; q=np.concatenate([p+np.array([i,j]) for i in(-1,0,1) for j in(-1,0,1)]); t=cKDTree(q); d,i=t.query(np.stack([xx,yy],-1).reshape(-1,2),k=2,workers=-1); return d[:,0].reshape(S,S)*g,d[:,1].reshape(S,S)*g,(i[:,0]%(g*g)).reshape(S,S),g*g
def blur(a,s): return cv2.GaussianBlur(np.pad(a,64,mode='wrap').astype(np.float32),(0,0),s)[64:-64,64:-64]
def out(k,h,alb,mm):  # h: 高さ(mm)、mm: 1 画素の大きさ(mm)
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))/2/mm; dy=(np.roll(h,-1,0)-np.roll(h,1,0))/2/mm; l=1/np.sqrt(1+dx*dx+dy*dy); im=np.stack([-dx*l*.5+.5,-dy*l*.5+.5,np.clip(alb*.5,0,1)],-1); cv2.imwrite(f'd{k}.jpg',(np.clip(im,0,1)*255+.5).astype(np.uint8)[...,::-1],[cv2.IMWRITE_JPEG_QUALITY,90,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444]); print(k,'傾き',np.hypot(dx,dy).mean().round(3),'明るさ',alb.mean().round(3),alb.std().round(3))
# 0 アスファルト（1.6m）：大小の石と、黒いつなぎ
mm=1600/S; r=np.random.default_rng(1); d1,d2,i,n=cells(26000,2,1.0); tone=r.random(n)[i]; sz=(.55+.45*r.random(n))[i]; e=ss(.02,.20,(d2-d1))*ss(1.15*sz,.55*sz,d1); d3,d4,j,m=cells(5200,3,1.0); big=(r.random(m)<.42)[j]; eb=ss(.03,.16,d4-d3)*ss(.62,.38,d3)*big; tb=r.random(m)[j]; ex=ss(-.6,.9,noise(3,1.4,4))
h=e*.55*(.5+tone*.5)+eb*1.15+noise(40,1.0,5)*.05; alb=.74+e*(.10+.42*tone*ex)+eb*(.12+.55*tb*ex)+noise(2,1.7,6)*.05; alb/=alb.mean(); out(0,blur(h,.7),alb,mm)
# 1 コンクリート（2m）：小さな穴、しみ、こて跡
mm=2000/S; p=np.zeros((S,S)); r=np.random.default_rng(2)
for _ in range(1500): x,y=r.random(2)*S; q=r.gamma(2,.55)+.5; [cv2.circle(p,(int(x+a),int(y+b)),int(q),float(r.uniform(.4,1)),-1,cv2.LINE_AA) for a in(-S,0,S) for b in(-S,0,S)]
h=-blur(p,.8)*.7+noise(14,1.5,7)*.10+noise(150,.8,8)*.035; alb=1+noise(2,1.9,9)*.055+noise(60,1.1,10)*.035-blur(p,.9)*.30; alb/=alb.mean(); out(1,h,alb,mm)
# 2 芝生（1.2m）：細い葉の重なり
mm=1200/S; r=np.random.default_rng(3); H=np.zeros((S,S),np.float32); A=np.full((S,S),.62,np.float32)
for q in range(15000):
    x,y=r.random(2)*S; a=r.normal(-np.pi/2,.75); L=r.uniform(24,62); w=int(r.integers(2,5)); z=q/15000; c=.62+.62*z*r.uniform(.6,1.15); mx,my=x+np.cos(a)*L*.5+r.normal(0,4),y+np.sin(a)*L*.5; ex_,ey=x+np.cos(a+r.normal(0,.3))*L,y+np.sin(a)*L
    for i in(-S,0,S):
        for j in(-S,0,S):
            if min(x,ex_)+i>S+8 or max(x,ex_)+i<-8 or min(y,ey)+j>S+8 or max(y,ey)+j<-8: continue
            P=np.array([[x+i,y+j],[mx+i,my+j],[ex_+i,ey+j]],np.int32); cv2.polylines(H,[P],False,float(z*9+.6),w,cv2.LINE_AA); cv2.polylines(A,[P],False,float(c),w,cv2.LINE_AA)
A=A/A.mean()*(1+noise(3,1.6,12)*.07); out(2,blur(H,.8)*.55,A/A.mean(),mm)
# 3 土と小石（2m）
mm=2000/S; r=np.random.default_rng(4); d1,d2,i,n=cells(2600,5,1.0); on=(r.random(n)<.55)[i]; sz=(.25+.42*r.random(n))[i]; t=r.random(n)[i]; e=on*np.sqrt(np.clip(1-(d1/sz)**2,0,1)); h=e*sz*13+noise(10,1.5,13)*.9+noise(80,1.0,14)*.25; alb=.86+on*(d1<sz)*(.10+.42*t)+noise(3,1.7,15)*.08+noise(90,1,16)*.05-.25*ss(1.25,1.0,d1/sz)*ss(.9,1.0,d1/sz)*on; alb/=alb.mean(); out(3,blur(h,1.0),alb,mm)
# 4 塗り壁（1.6m）：細かなざらつきと雨だれ
mm=1600/S; h=noise(55,1.1,17)*.16+noise(200,.7,18)*.04; dr=noise(4,1.5,19,1,14)*.5; alb=1+noise(3,1.8,20)*.04+dr*.045+noise(120,.8,21)*.025; alb/=alb.mean(); out(4,h,alb,mm)
# 5 塗装した鉄板（1m）：ゆず肌、引っかき傷、へこみ
mm=1000/S; r=np.random.default_rng(5); sc=np.zeros((S,S),np.float32)
for _ in range(420):
    x,y=r.random(2)*S; a=r.random()*6.28; L=r.gamma(2,26); [cv2.line(sc,(int(x+i),int(y+j)),(int(x+i+np.cos(a)*L),int(y+j+np.sin(a)*L)),float(r.uniform(.2,1)),1,cv2.LINE_AA) for i in(-S,0,S) for j in(-S,0,S)]
h=noise(26,1.6,22)*.05+noise(2.5,2.4,23)*.45-sc*.07; alb=1+noise(4,1.7,24)*.035+sc*.20; alb/=alb.mean(); out(5,h,alb,mm)
# 6 布（0.4m）：綾織り
mm=400/S; u=(xx+yy)*200; w=np.sin(u*np.pi*2/2)*.5+.5; g=np.maximum(np.exp(-((xx*50%1-.5)/.09)**2),np.exp(-((yy*50%1-.5)/.09)**2)); h=w*.10+g*.16+noise(8,1.6,25)*.25; alb=1+(w-.5)*.10+g*.06+noise(5,1.6,26)*.05+noise(200,.6,27)*.03; alb/=alb.mean(); out(6,h,alb,mm)
# 7 葉の茂み（1.4m）：重なった葉
mm=1400/S; r=np.random.default_rng(7); H=np.zeros((S,S),np.float32); A=np.full((S,S),.22,np.float32); N=5200
for q in range(N):
    x,y=r.random(2)*S; a=r.random()*6.28; L=r.uniform(20,40); w=L*r.uniform(.30,.44); z=q/N; t=np.linspace(-1,1,9); pr=np.sqrt(np.clip(1-t*t,0,1))*(1-.25*t); ca,sa=np.cos(a),np.sin(a); up=np.stack([t*L*.5,pr*w*.5],1); dn=np.stack([t[::-1]*L*.5,-pr[::-1]*w*.5],1); po=np.concatenate([up,dn]); po=np.stack([po[:,0]*ca-po[:,1]*sa+x,po[:,0]*sa+po[:,1]*ca+y],1); c=.30+1.05*z*r.uniform(.72,1.12)
    for i in(-S,0,S):
        for j in(-S,0,S):
            if x+i<-30 or x+i>S+30 or y+j<-30 or y+j>S+30: continue
            P=(po+np.array([i,j])).astype(np.int32); cv2.fillPoly(H,[P],float(z*30+1),cv2.LINE_AA); cv2.fillPoly(A,[P],float(c),cv2.LINE_AA); cv2.line(A,(int(x+i-ca*L*.45),int(y+j-sa*L*.45)),(int(x+i+ca*L*.45),int(y+j+sa*L*.45)),float(c*1.22),1,cv2.LINE_AA)
out(7,blur(H,1.1)*.55,A/A.mean(),mm)
W=np.concatenate([np.concatenate([cv2.resize(cv2.imread(f'd{k}.jpg'),(380,380)) for k in range(r_*4,r_*4+4)],1) for r_ in(0,1)]); cv2.imwrite('m.png',W)
