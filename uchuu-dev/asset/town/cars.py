#!/usr/bin/env python3
# 止まっている車（乗用車・コンパクト・ミニバン・SUV・軽ワゴン・商用バン）の形と絵を作る。Blender はいらない。約 2 分
#   python3 cars.py          → uchuu/fp/x/car.webp（上が色、下が割合）と game/part_cardat.js（形）
#   python3 cars.py sedan    → その車種だけの下見（/tmp/w/car/ に絵を出す）
# やり方：寸法の表から、なめらかな車体（輪切りを並べた面）を作る。横・前・後ろ・上から光線を当てて、絵の 1 点ごとに車体の場所を求め、
#   その場所に、窓・ライト・ドアのすき間などの図（1m 四方の図面に描いた絵）を貼る。窓は、光線を車の中まで通して、座席や反対側の窓を描く。すみの暗さも光線で計算する。
#   ゲームの形は、同じ面を粗く取り直した物（近く・中・遠く）。絵の場所は、面の向きで横・前・後ろ・上を選ぶ。
import sys,os,math,json,base64,time
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from scipy.interpolate import PchipInterpolator
from embreex import rtcore_scene as rtcs
from embreex.mesh_construction import TriangleMesh
HERE=os.path.dirname(os.path.abspath(__file__));OUT=os.path.join(HERE,'../../../uchuu/fp/x/');GAME=os.path.join(HERE,'../../game/')
JG='/usr/share/fonts/opentype/ipafont-gothic/ipagp.ttf'
unit=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def cv(*k):
    k=sorted(k);a=np.array(k,float);f=PchipInterpolator(a[:,0],a[:,1]);lo,hi=a[0,0],a[-1,0];return lambda z:f(np.clip(z,lo,hi))
def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
KEEP=[]
def scene(tri):
    s=rtcs.EmbreeScene();m=TriangleMesh(s,np.ascontiguousarray(tri,np.float32));KEEP.append(m);return s
def cast(s,o,d,ch=400000):
    o=np.ascontiguousarray(o,np.float32);d=np.ascontiguousarray(d,np.float32);r=np.empty(len(o),np.float32)
    for i in range(0,len(o),ch):r[i:i+ch]=s.run(o[i:i+ch],d[i:i+ch],query='DISTANCE')
    return r

# ================= 車種の表。z は前が＋、y は地面から、x は横（右半分だけ書く） =================
# yb 下のはし、yl 横の折れ線、yc 肩（窓の下）、yt いちばん上（ボンネット→前の窓→屋根→後ろの窓→トランク）、w 肩の半分の幅、tb 窓のかたむき
T={}
T['sedan']=dict(L=4.5,W=1.78,H=1.45,wz=(1.38,-1.34),r=.325,tw=.215,
 yb=[(2.25,.28),(2.18,.215),(2.0,.185),(1.0,.175),(-1.0,.175),(-1.9,.20),(-2.15,.25),(-2.25,.36)],
 yl=[(2.25,.50),(1.4,.61),(0,.655),(-1.4,.70),(-2.25,.73)],
 yc=[(2.25,.60),(2.15,.665),(1.9,.735),(1.4,.80),(.85,.86),(0,.90),(-1.2,.945),(-2.0,.965),(-2.2,.94),(-2.25,.88)],
 yt=[(2.25,.615),(2.215,.68),(2.10,.745),(1.7,.825),(1.2,.89),(1.03,.91),(.97,.922),(.22,1.365),(.08,1.418),(-.3,1.447),(-.65,1.438),(-.92,1.395),(-1.05,1.355),(-1.60,1.095),(-1.72,1.07),(-2.10,1.045),(-2.20,1.01),(-2.25,.90)],
 w=[(2.25,.30),(2.236,.47),(2.19,.625),(2.10,.74),(1.95,.82),(1.6,.872),(.5,.888),(-1.0,.888),(-1.8,.862),(-2.06,.81),(-2.175,.71),(-2.234,.56),(-2.25,.40)],tb=.36,
 cowl=(.97,.22),back=(-1.60,-1.05),cz=(1.05,.12,-.95,-1.70))
T['hatch']=dict(L=3.95,W=1.69,H=1.51,wz=(1.23,-1.25),r=.305,tw=.195,
 yb=[(1.975,.28),(1.9,.21),(1.7,.18),(-1.7,.18),(-1.88,.23),(-1.975,.34)],
 yl=[(1.975,.50),(1.2,.62),(0,.68),(-1.3,.75),(-1.975,.79)],
 yc=[(1.975,.63),(1.88,.70),(1.6,.775),(1.2,.84),(.7,.90),(0,.94),(-1.1,.985),(-1.7,1.005),(-1.9,.985),(-1.975,.90)],
 yt=[(1.975,.645),(1.935,.725),(1.80,.80),(1.5,.875),(1.15,.945),(1.06,.962),(1.0,.975),(.25,1.425),(.10,1.475),(-.3,1.508),(-.8,1.503),(-1.3,1.462),(-1.56,1.425),(-1.64,1.385),(-1.875,1.045),(-1.925,1.00),(-1.975,.92)],
 w=[(1.975,.28),(1.96,.45),(1.91,.60),(1.82,.71),(1.66,.79),(1.35,.828),(.3,.843),(-1.2,.843),(-1.65,.822),(-1.83,.775),(-1.92,.70),(-1.962,.60),(-1.975,.50)],tb=.32,
 cowl=(1.0,.25),back=(-1.875,-1.64),cz=(1.05,.14,-.86,-1.55),rearv=1)
T['mini']=dict(L=4.5,W=1.72,H=1.84,wz=(1.42,-1.36),r=.32,tw=.205,
 yb=[(2.25,.30),(2.17,.22),(1.95,.185),(-1.95,.185),(-2.15,.24),(-2.25,.34)],
 yl=[(2.25,.54),(1.4,.66),(0,.70),(-1.4,.73),(-2.25,.76)],
 yc=[(2.25,.70),(2.16,.79),(1.9,.875),(1.5,.945),(.8,.99),(-1.5,1.02),(-2.15,1.03),(-2.25,.95)],
 yt=[(2.25,.72),(2.215,.83),(2.10,.91),(1.90,.975),(1.68,1.035),(1.62,1.055),(1.0,1.655),(.88,1.735),(.6,1.80),(0,1.837),(-1.2,1.835),(-1.9,1.80),(-2.04,1.765),(-2.11,1.68),(-2.185,1.12),(-2.215,1.03),(-2.25,.95)],
 w=[(2.25,.32),(2.235,.49),(2.19,.63),(2.09,.74),(1.92,.81),(1.55,.848),(.5,.858),(-1.5,.858),(-2.0,.842),(-2.15,.79),(-2.225,.68),(-2.25,.55)],tb=.20,
 cowl=(1.62,1.0),back=(-2.185,-2.11),cz=(1.55,.62,-.42,-1.95),rearv=1)
T['suv']=dict(L=4.5,W=1.78,H=1.68,wz=(1.38,-1.34),r=.36,tw=.235,
 yb=[(2.25,.38),(2.17,.29),(1.95,.245),(-1.95,.245),(-2.13,.30),(-2.25,.42)],
 yl=[(2.25,.62),(1.4,.76),(0,.80),(-1.4,.84),(-2.25,.86)],
 yc=[(2.25,.79),(2.15,.875),(1.9,.93),(1.4,.965),(.85,1.0),(0,1.03),(-1.2,1.065),(-2.0,1.09),(-2.2,1.06),(-2.25,.98)],
 yt=[(2.25,.81),(2.215,.92),(2.08,.985),(1.6,1.035),(1.15,1.07),(1.06,1.085),(1.0,1.10),(.32,1.545),(.18,1.60),(-.3,1.645),(-1.2,1.635),(-1.65,1.60),(-1.78,1.565),(-1.86,1.50),(-2.09,1.14),(-2.16,1.09),(-2.25,1.0)],
 w=[(2.25,.34),(2.236,.51),(2.19,.66),(2.09,.765),(1.93,.835),(1.6,.876),(.5,.888),(-1.2,.888),(-1.85,.868),(-2.08,.82),(-2.19,.73),(-2.237,.62),(-2.25,.50)],tb=.30,
 cowl=(1.0,.32),back=(-2.09,-1.86),cz=(1.1,.16,-.90,-1.70),rearv=1)
T['kei']=dict(L=3.4,W=1.48,H=1.80,wz=(1.13,-1.15),r=.275,tw=.165,
 yb=[(1.70,.29),(1.64,.21),(1.5,.18),(-1.5,.18),(-1.63,.23),(-1.70,.32)],
 yl=[(1.70,.54),(1.0,.64),(0,.68),(-1.7,.72)],
 yc=[(1.70,.74),(1.64,.82),(1.45,.90),(1.1,.955),(.6,.985),(-1.2,1.0),(-1.62,1.0),(-1.70,.93)],
 yt=[(1.70,.76),(1.675,.86),(1.58,.93),(1.42,.985),(1.27,1.025),(1.22,1.045),(.80,1.60),(.70,1.68),(.45,1.755),(0,1.793),(-1.1,1.79),(-1.50,1.765),(-1.585,1.72),(-1.625,1.64),(-1.665,1.10),(-1.68,1.02),(-1.70,.94)],
 w=[(1.70,.40),(1.69,.52),(1.655,.62),(1.58,.68),(1.42,.717),(1.1,.735),(.3,.739),(-1.2,.739),(-1.5,.728),(-1.62,.69),(-1.68,.61),(-1.70,.52)],tb=.14,
 cowl=(1.22,.80),back=(-1.665,-1.625),cz=(1.12,.36,-.50,-1.42),rearv=1)
T['hiace']=dict(L=4.5,W=1.70,H=1.98,wz=(1.36,-1.24),r=.32,tw=.205,
 yb=[(2.25,.32),(2.19,.25),(2.0,.215),(-2.0,.215),(-2.17,.26),(-2.25,.35)],
 yl=[(2.25,.60),(1.4,.70),(0,.72),(-2.25,.74)],
 yc=[(2.25,.86),(2.17,.96),(2.0,1.02),(1.6,1.06),(1.0,1.075),(-2.15,1.085),(-2.25,1.02)],
 yt=[(2.25,.88),(2.225,.98),(2.15,1.045),(2.06,1.085),(2.0,1.11),(1.44,1.76),(1.32,1.85),(1.05,1.925),(.6,1.965),(-1.6,1.965),(-2.02,1.94),(-2.13,1.88),(-2.17,1.78),(-2.215,1.16),(-2.23,1.09),(-2.25,1.04)],
 w=[(2.25,.50),(2.236,.64),(2.19,.74),(2.09,.80),(1.9,.835),(1.5,.846),(.5,.849),(-1.7,.849),(-2.05,.842),(-2.19,.80),(-2.24,.72),(-2.25,.62)],tb=.15,
 cowl=(2.0,1.44),back=(-2.215,-2.17),cz=(1.86,1.02,-.10,-2.02),rearv=1)
for k,t in T.items():
    for q in ('yb','yl','yc','yt','w'):t['f_'+q]=cv(*t[q])
    t['zf']=t['L']/2;t['zr']=-t['L']/2;t['k']=k;t['ar']=t['r']*1.13
SHO=lambda t:t.get('sh',(.972,.940,.905))      # 肩の 3 点の、内への寄り（車体の幅の何倍か）。トラックとバスは、ほとんど寄らない
NK=14   # 輪切りの点（下のまん中から上のまん中まで、右半分）
def section(t,z,K=None):
    """z（配列）での輪切り。返り値 (len(z),NK,2) の (x,y)。車輪の所は下のはしが丸く上がる"""
    z=np.asarray(z,float);w=t['f_w'](z);yb0=t['f_yb'](z);yl=t['f_yl'](z);yc=t['f_yc'](z);yt=t['f_yt'](z);yb=yb0.copy()
    for wz in t['wz']:
        d=np.abs(z-wz);yb=np.where(d<t['ar'],np.maximum(yb,t['r']+np.sqrt(np.maximum(t['ar']**2-d*d,0))-.0),yb)
    fl=sum(np.exp(-((z-wz)/(t['ar']*1.05))**2) for wz in t['wz']);wl=w+.012*fl          # 車輪のまわりのふくらみ
    yb=np.minimum(yb,yl-.02);c=ss(.10,.30,yt-yc)
    P=np.zeros(z.shape+(NK,2));h=yl-yb
    def S(i,x,y):P[...,i,0]=x;P[...,i,1]=y
    lo=np.clip((yb-yb0)/.2,0,1)                                                         # 車輪の所では、下の丸みをなくす
    S(0,0*z,yb0);S(1,wl*(.86+.09*lo),yb);S(2,wl*(.955+.03*lo),yb+np.minimum(.035,h*.2));S(3,wl*(.985+.01*lo),yb+np.minimum(.13,h*.5));S(4,wl,yl-.012);S(5,w*.990,yl+.018)
    h6,h7,h8=SHO(t);S(6,w*h6,yc-.055);S(7,w*h7,yc-.006);S(8,w*h8,yc+.006)
    xs=lambda y:w*(h8-.005)-t['tb']*(y-yc)-.055*np.maximum(y-yc,0)**2
    yr=np.maximum(yt-.060,yc+.008);xr=xs(yr)
    A=lambda th,e:(w*h8*np.cos(th),yc+.006+(yt-yc-.006)*np.sin(th)**e)                # 屋根のない所：肩からまん中まで、なだらかな丸み
    for i,(hx,hy,th) in {9:(xs(yc+.5*(yr-yc)),yc+.5*(yr-yc),.18),10:(xr,yr,.42),11:(xr-.050,yt-.014,.75),12:((xr-.05)*.52,yt-.003,1.15)}.items():
        ax,ay=A(th,.85);S(i,ax*(1-c)+hx*c,ay*(1-c)+hy*c)
    S(13,0*z,yt+.004);return P
def grid(t,z):
    P=section(t,z);return np.stack([P[...,0],P[...,1],np.broadcast_to(np.asarray(z)[:,None],P.shape[:2])],-1)     # (nz,NK,3)
def dens(P,m):
    """点の間を m 等分して、なめらかにする（折れる所：4-5 と 7-8 は直線のまま）"""
    k=np.arange(NK);q=np.unique(np.r_[np.linspace(0,NK-1,(NK-1)*m+1)]);out=np.empty((P.shape[0],len(q),3));
    seg=[(0,1),(1,4),(4,5),(5,8),(8,10),(10,NK-1)]
    from scipy.interpolate import CubicHermiteSpline
    for a,b in seg:
        i=(q>=a-1e-9)&(q<=b+1e-9);kk=np.arange(a,b+1)
        out[:,i]=PchipInterpolator(kk,P[:,a:b+1],axis=1)(q[i]) if b-a>1 else P[:,[a]]+(P[:,[b]]-P[:,[a]])*(q[i]-a)[None,:,None]
    return out
def tris(G,flip=False):
    a,b,c,d=G[:-1,:-1],G[1:,:-1],G[1:,1:],G[:-1,1:];t=np.concatenate([np.stack([a,b,c],-2).reshape(-1,3,3),np.stack([a,c,d],-2).reshape(-1,3,3)]);return t[:,::-1] if flip else t
def zdense(t,n=520):
    u=np.linspace(0,1,n);z=t['zf']-(t['zf']-t['zr'])*u
    e=np.r_[0,.003,.008,.015,.025,.04,.06];z=np.r_[z,t['zf']-e,t['zr']+e]
    for wz in t['wz']:z=np.r_[z,wz+t['ar']*np.cos(np.linspace(0,math.pi,60))]
    return np.unique(z)[::-1]
def box(x0,y0,z0,x1,y1,z1):
    v=np.array([[x,y,z] for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)],float);F=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)];return np.array([[v[a],v[b],v[c]] for f in F for a,b,c in ((f[0],f[1],f[2]),(f[0],f[2],f[3]))])
def cyl(x0,x1,y,z,r,n=40):
    a=np.linspace(0,2*math.pi,n+1);p=lambda x,rr:np.stack([np.full(n+1,x),y+np.sin(a)*rr,z+np.cos(a)*rr],-1);G=np.stack([p(x0,0),p(x0,r),p(x1,r),p(x1,0)]);return tris(G)

# ================= 絵 =================
# ---- 図面（1 枚は、横 x か z、たて y か z。1m ＝ R 点）。部品を、形の一覧で描き重ねる
def rp(pts,r=0,n=6):
    """角を丸めた多角形"""
    if r<=0:return [tuple(p) for p in pts]
    P=np.array(pts,float);m=len(P);o=[]
    for i in range(m):
        a,b,c=P[i-1],P[i],P[(i+1)%m];u,v=a-b,c-b;lu,lv=np.linalg.norm(u),np.linalg.norm(v);q=min(r,lu*.48,lv*.48);p0,p1=b+u/lu*q,b+v/lv*q
        for t in np.linspace(0,1,n):o.append(tuple((1-t)**2*p0+2*t*(1-t)*b+t*t*p1))
    return o
class Cv:
    def __init__(s,x0,x1,y0,y1,R=400):
        s.x0,s.x1,s.y0,s.y1,s.R=x0,x1,y0,y1,R;s.W=int((x1-x0)*R);s.H=int((y1-y0)*R);z=lambda v=0.:np.full((s.H,s.W),v,np.float32)
        s.c=np.zeros((s.H,s.W,3),np.float32);s.a=z();s.g=z();s.l=z();s.sh=z(1.);s.gl=z()
        yy,xx=np.mgrid[0:s.H,0:s.W];s.X=(x0+(xx+.5)/R).astype(np.float32);s.Y=(y1-(yy+.5)/R).astype(np.float32)
    def pt(s,p):return [((x-s.x0)*s.R*2,(s.y1-y)*s.R*2) for x,y in p]
    def m(s,f,blur=0):
        im=Image.new('L',(s.W*2,s.H*2));f(ImageDraw.Draw(im));im=im.resize((s.W,s.H),Image.BOX)
        if blur:im=im.filter(ImageFilter.GaussianBlur(blur*s.R))
        return np.asarray(im,np.float32)/255
    def poly(s,p,r=0,blur=0):return s.m(lambda d:d.polygon(s.pt(rp(p,r)),fill=255),blur)
    def line(s,p,w,blur=0,close=False):
        def f(d):
            q=s.pt(p+[p[0]] if close else p);k=w*s.R*2;d.line(q,fill=255,width=max(1,int(round(k))),joint='curve')
            for x,y in q:d.ellipse((x-k/2,y-k/2,x+k/2,y+k/2),fill=255)
        return s.m(f,blur)
    def circ(s,x,y,r,ry=None,blur=0):
        ry=ry or r;return s.m(lambda d:d.ellipse([v for p in s.pt([(x-r,y+ry),(x+r,y-ry)]) for v in p],fill=255),blur)
    def put(s,m,col,g=.25,l=0.):
        col=np.asarray(col,np.float32);a=m[...,None];s.c=s.c*(1-a)+col*a;s.a=s.a+(1-s.a)*m;s.g=s.g*(1-m)+g*m;s.l=s.l*(1-m)+l*m
    def dark(s,m,k):s.sh=s.sh*(1-m*(1-k));s.c=s.c*(1-m*(1-k))[...,None]          # 塗装の上の、くらい線
    def at(s,A,x,y):
        """場所 (x,y)m の値。なめらかに読む"""
        u=np.clip((x-s.x0)*s.R-.5,0,s.W-1.001);v=np.clip((s.y1-y)*s.R-.5,0,s.H-1.001);i=u.astype(int);j=v.astype(int);a=u-i;b=v-j
        if A.ndim==3:a=a[...,None];b=b[...,None]
        return (A[j,i]*(1-a)+A[j,i+1]*a)*(1-b)+(A[j+1,i]*(1-a)+A[j+1,i+1]*a)*b
BLK=(.012,.012,.014);PLA=(.035,.036,.038);CHR=(.62,.64,.66);AMB=(.80,.30,.03);RED=(.45,.008,.006);WHT=(.80,.81,.80)
def headlamp(F,pts,pj,drl,amb,r=.02,dark=0):
    """前のライト。pj 丸いレンズ [(x,y,半径)]、drl 光る帯 [(点の列,太さ)]、amb オレンジの所"""
    F.put(F.poly(pts,r+.006,0) if 0 else np.clip(F.poly(pts,r,.004)*2.2,0,1),BLK,.1);m=F.poly(pts,r)
    cx=np.mean([p[0] for p in pts]);cy=np.mean([p[1] for p in pts]);ref=.17+.20*np.clip((F.Y-cy)/.05,-1,1)+.10*np.sin(F.X*95)*np.cos(F.Y*70)
    col=np.stack([ref*.95,ref,ref*1.06],-1)*(.45 if dark else 1);a=m[...,None];F.c=F.c*(1-a)+col*a;F.a=np.maximum(F.a,m);F.g=F.g*(1-m)+.95*m;F.l*=1-m
    if amb is not None:F.put(F.poly(amb,.008)*m,AMB,.8,.0)
    for x,y,q in pj:
        F.put(F.circ(x,y,q*1.22)*m,(.05,.05,.055),.6);F.put(F.circ(x,y,q)*m,(.66,.68,.70),1.,1.);F.put(F.circ(x,y,q*.80)*m,(.22,.24,.27),1.,1.);F.put(F.circ(x-q*.2,y+q*.25,q*.36,None,.003)*m,(.85,.88,.92),1.,1.)
    for p,w in drl:F.put(F.line(p,w)*m,(.90,.92,.95),1.,.8)
def taillamp(F,pts,rows,rev=None,amb=None,r=.02):
    F.put(np.clip(F.poly(pts,r,.004)*2.2,0,1),BLK,.1);m=F.poly(pts,r);F.put(m,(.16,.006,.006),1.,.12)
    for p,w in rows:F.put(F.line(p,w)*m,(.62,.02,.012),1.,1.)
    if amb is not None:F.put(F.poly(amb,.006)*m,(.55,.20,.03),1.,0.)
    if rev is not None:F.put(F.poly(rev,.006)*m,(.60,.61,.62),1.,0.)
    F.put((F.line(rp(pts,r),.004,close=True))*m,(.30,.012,.01),1.,.1)
def bars(F,pts,r,n,y0,y1,x1,col=(.07,.07,.075),w=.006,frame=None,mesh=0):
    m=F.poly(pts,r);F.put(m,BLK,.15)
    if mesh:
        k=(np.abs(np.sin((F.X+F.Y*.577)*math.pi/.026))*np.abs(np.sin((F.X-F.Y*.577)*math.pi/.026))<.10);F.put(m*k,col,.4)
    else:
        for i in range(n):y=y0+(y1-y0)*(i+.5)/n;F.put(F.line([(-.05,y),(x1,y)],w)*m,col,.6)
    if frame:F.put(F.line(rp(pts,r),frame[1],close=True),frame[0],1.)
def emblem(F,y,k):
    if k==0:F.put(F.circ(0,y,.052,.036),CHR,1.);F.put(F.circ(0,y,.041,.026),(.04,.04,.045),.8);F.put(F.line([(0,y+.028),(0,y-.028)],.010),CHR,1.)
    if k==1:F.put(F.poly([(-.05,y+.012),(0,y+.034),(.05,y+.012),(0,y-.034)],.006),CHR,1.);F.put(F.poly([(-.026,y+.006),(0,y+.018),(.026,y+.006),(0,y-.018)],.003),(.05,.05,.055),.8)
    if k==2:F.put(F.circ(0,y,.040),CHR,1.);F.put(F.circ(0,y,.030),(.05,.05,.055),.8);F.put(F.line([(.0,y-.02),(.0,y+.02)],.008),CHR,1.);F.put(F.line([(0,y+.016),(.018,y+.004)],.007),CHR,1.)
def gap(C,p,w=.008,close=False):
    C.dark(C.line(p,w,close=close),.10);C.sh=np.minimum(C.sh,1.)
def seam(C,p,w=.007):gap(C,p,w)
# ---- 横の図面：窓とドア。zA 前の窓の前の角、zB まん中の柱、zC 後ろのドアの後ろ、zD いちばん後ろの窓の終わり
def side(t):
    if 'side' in t:return t['side'](t)
    C=Cv(t['zr']-.05,t['zf']+.05,.0,2.05,300);k=t['k'];yc=lambda z:float(t['f_yc'](z));yt=lambda z:float(t['f_yt'](z));yb=lambda z:float(t['f_yb'](z));cw,ro=t['cowl'];b0,b1=t['back'];top=lambda z:yt(z)-.085;bot=lambda z:yc(z)+.028
    D=DOORS[k];zA,zB,zC,zD=D['z'];
    def win(z1,z0,lean1=0,lean0=0,n=14):                       # z1（前）から z0（後ろ）までの窓。上は屋根の下、下は肩の上
        zs=np.linspace(z1,z0,n);up=[(z,top(z)) for z in zs];dn=[(z,bot(z)) for z in zs[::-1]];return [p for p in up if p[1]>bot(p[0])+.004]+dn
    W=[win(zA,zB+.045)]
    if zC is not None:W.append(win(zB-.045,zC+.03))
    if zD is not None:W.append(win((zC if zC is not None else zB)-.03,zD))
    al=np.zeros((C.H,C.W),np.float32)
    for w in W:al=np.maximum(al,C.poly(w,.0))
    if zD is None and zC is None:zD=zB+.045
    # 窓のまわりの黒いゴムと、柱（ドアの柱は黒）
    lo=[(z,bot(z)) for z in np.linspace(zA,(zD if zD is not None else zC),20)];hi=[(z,top(z)) for z in np.linspace(zA,(zD if zD is not None else zC),20)]
    frame=C.poly([p for p in hi if p[1]>bot(p[0])]+lo[::-1],.0);C.put(np.clip(np.asarray(Image.fromarray((frame*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9)),np.float32)/255,0,1),(.018,.018,.020),.35)
    for w in W:C.gl=np.maximum(C.gl,C.poly(rp(w,.03) if 0 else w,.0))
    if D.get('chr'):C.put(C.line([(z,bot(z)-.016) for z in np.linspace(zA+.05,(zD if zD is not None else zC)+.0,24)],.011),CHR,1.)
    C.gl*=1-C.line([(zA-.36,bot(zA-.36)),(zA-.36+.02,top(zA-.36))],.016) if D.get('tri') else 1
    # ドアのすき間
    y0=yb(0)+.055;f=D['front'];gap(C,[(f,yc(f)-.02),(f+.012,yc(f)-.20),(f-.02,.42),(f-.045,y0)]);gap(C,[(zB,yc(zB)+.02),(zB,y0)])
    q=D['rear'];cz_,ra=t['wz'][-1],t['ar']+.035;dq=q-cz_           # 後ろのドアの後ろのすき間：まっすぐ下りて、車輪のまわりに沿う
    if abs(dq)<ra:
        a0=math.acos(dq/ra);a1=math.asin(max(-.6,(y0+.03-t['r'])/ra));P_=[(q,yc(q)+.02)]+[(cz_+ra*math.cos(a),t['r']+ra*math.sin(a)) for a in np.linspace(a0,a1,12)]+[(cz_+ra*math.cos(a1)+.03,y0)]
    else:P_=[(q,yc(q)+.02),(q,y0)]
    gap(C,P_);gap(C,[(f-.045,y0),(P_[-1][0],y0)],.007)
    if D.get('slide'):C.put(C.line([(q+.02,yc(q)-.075),(t['zr']+.24,yc(q)-.075)],.018),(.02,.02,.022),.3)
    for z in D['hd']:                                          # 取っ手
        y=float(t['f_yl'](z))+D.get('hy',.075);C.dark(C.poly([(z-.115,y-.030),(z+.115,y-.030),(z+.115,y+.026),(z-.115,y+.026)],.022,.007),.45);C.sh=np.maximum(C.sh,C.poly([(z-.10,y-.012),(z+.10,y-.012),(z+.10,y+.013),(z-.10,y+.013)],.012)*1.0)
        if D.get('hc'):C.put(C.poly([(z-.10,y-.011),(z+.10,y-.011),(z+.10,y+.012),(z-.10,y+.012)],.011),CHR,1.)
    z={'kei':.66,'hiace':1.80}.get(k,t['wz'][0]-.46);y=float(t['f_yl'](z))+.05;C.put(C.poly([(z-.035,y-.012),(z+.035,y-.012),(z+.035,y+.012),(z-.035,y+.012)],.008),AMB,.8)     # 横の合図灯
    # 車輪のまわりの縁、下の黒い帯
    for wz in t['wz']:
        A=np.hypot(C.X-wz,C.Y-t['r']);C.dark(np.clip(1-np.abs(A-t['ar'])/.012,0,1),.35)
        if D.get('clad'):C.put(((A<t['ar']+.075)&(C.Y>.1)).astype(np.float32),PLA,.12)
    if D.get('clad'):C.put(((C.Y<yb(0)+D['clad'])&(np.abs(C.X)<2.4)).astype(np.float32),PLA,.12);C.dark(C.line([(-2.3,yb(0)+D['clad']),(2.3,yb(0)+D['clad'])],.006),.4)
    else:C.put((C.Y<yb(0)+.045).astype(np.float32),(.02,.02,.022),.12)
    if D.get('mold'):m=C.poly([(f-.05,D['mold']-.022),(D['rear']+.1,D['mold']-.022),(D['rear']+.1,D['mold']+.022),(f-.05,D['mold']+.022)],.01);C.put(m,PLA,.2)
    if D.get('rail'):pass
    return C
DOORS={ # z：窓の前・まん中の柱・後ろのドアの後ろ・いちばん後ろの窓。front/rear：ドアの前と後ろのすき間。hd：取っ手
 'sedan':dict(z=(.80,-.20,-1.06,-1.30),front=1.0,rear=-1.10,hd=(-.06,-.98),chr=1),
 'hatch':dict(z=(.78,-.18,-.98,-1.40),front=.98,rear=-1.02,hd=(-.04,-.90)),
 'mini':dict(z=(1.34,.30,-.92,-2.02),front=1.20,rear=-.96,hd=(.44,.14),slide=1,chr=1,tri=0),
 'suv':dict(z=(.82,-.16,-1.05,-1.72),front=1.0,rear=-1.08,hd=(-.02,-.96),clad=.16,hc=0),
 'kei':dict(z=(1.02,.10,-.86,-1.50),front=.86,rear=-.88,hd=(.24,-.08),slide=1),
 'hiace':dict(z=(1.72,.72,-.62,-2.05),front=1.56,rear=-.66,hd=(.86,.56),slide=1,mold=.52)}

# ---- 前の図面（x は 0 から外へ、左右で同じ）
def front(t):
    if 'front' in t:return t['front'](t)
    F=Cv(-.03,1.0,.1,2.02,500);k=t['k']
    if k=='sedan':
        bars(F,[(-.4,.475),(.33,.475),(.40,.545),(.36,.612),(-.4,.612)],.02,5,.485,.605,.40,(.30,.31,.32),.007,(CHR,.012))
        headlamp(F,[(.415,.560),(.62,.548),(.86,.600),(.90,.672),(.80,.690),(.60,.650),(.40,.632)],[(.56,.600,.030),(.665,.612,.026)],[([(.43,.572),(.62,.560),(.80,.598)],.010)],[(.78,.60),(.90,.62),(.90,.68),(.80,.68)])
        bars(F,[(-.4,.245),(.50,.245),(.56,.30),(.50,.365),(-.4,.365)],.02,3,.25,.36,.56,(.05,.05,.055),.008)
        F.put(F.poly([(.60,.27),(.74,.285),(.74,.37),(.63,.355)],.02),BLK,.2);F.put(F.circ(.675,.322,.030),(.55,.57,.60),1.,.0);F.put(F.circ(.675,.322,.018),(.80,.82,.85),1.)
        gap(F,[(-.05,.628),(.38,.640),(.60,.662),(.80,.70)],.007);gap(F,[(.40,.43),(.60,.44),(.86,.50)],.004);emblem(F,.545,0)
    if k=='hatch':
        bars(F,[(-.4,.565),(.30,.565),(.34,.60),(-.4,.615)],.01,2,.57,.61,.34,(.05,.05,.055),.006,(CHR,.007))
        headlamp(F,[(.36,.590),(.52,.555),(.74,.590),(.83,.70),(.80,.765),(.66,.735),(.48,.655),(.36,.630)],[(.53,.605,.034),(.65,.650,.030)],[([(.40,.612),(.55,.655),(.70,.72)],.009)],[(.72,.655),(.84,.70),(.82,.78),(.73,.74)])
        bars(F,[(-.4,.255),(.52,.255),(.58,.32),(.50,.44),(-.4,.455)],.03,5,.26,.45,.56,(.05,.05,.055),.008)
        F.put(F.poly([(.60,.29),(.73,.31),(.74,.41),(.62,.385)],.03),BLK,.2);F.put(F.circ(.675,.35,.030),(.70,.72,.75),1.)
        gap(F,[(-.05,.645),(.34,.655),(.50,.68),(.70,.765)],.007);emblem(F,.590,1)
    if k=='mini':
        F.put(F.poly([(-.4,.60),(.42,.60),(.46,.66),(.44,.79),(-.4,.79)],.015),BLK,.3)
        for y in (.625,.665,.705,.745):F.put(F.line([(-.05,y),(.43,y)],.020),(.58,.60,.62),1.)
        F.put(F.line([(-.05,.78),(.44,.78)],.014),CHR,1.)
        headlamp(F,[(.455,.665),(.74,.665),(.84,.70),(.86,.80),(.74,.815),(.455,.79)],[(.53,.727,.034),(.635,.730,.034)],[([(.47,.780),(.72,.792),(.84,.785)],.012)],[(.745,.68),(.86,.70),(.86,.76),(.745,.75)])
        bars(F,[(-.4,.30),(.50,.30),(.56,.36),(.52,.50),(-.4,.50)],.02,4,.31,.49,.56,(.05,.05,.055),.008);F.put(F.line([(.60,.36),(.60,.52),(.73,.56)],.012),CHR,1.)
        F.put(F.poly([(.62,.36),(.73,.38),(.73,.50),(.62,.49)],.02),BLK,.2);F.put(F.circ(.675,.425,.030),(.70,.72,.75),1.);gap(F,[(-.05,.815),(.45,.822),(.74,.845)],.007);emblem(F,.700,0)
    if k=='suv':
        F.put((F.Y<.47).astype(np.float32),PLA,.12);bars(F,[(-.4,.60),(.36,.60),(.42,.68),(.38,.775),(-.4,.775)],.02,3,.61,.77,.42,(.33,.34,.35),.018,(CHR,.012))
        headlamp(F,[(.43,.680),(.66,.670),(.84,.715),(.89,.80),(.78,.825),(.42,.785)],[(.53,.735,.036),(.655,.745,.032)],[([(.45,.694),(.66,.684),(.82,.722)],.011)],[(.78,.72),(.90,.76),(.89,.82),(.79,.82)])
        F.put(F.poly([(-.4,.385),(.46,.385),(.52,.44),(.46,.52),(-.4,.52)],.02),BLK,.15);F.put(F.poly([(-.4,.30),(.42,.30),(.46,.345),(-.4,.355)],.01),(.42,.43,.44),.6)
        F.put(F.poly([(.60,.43),(.74,.44),(.74,.56),(.64,.55)],.03),BLK,.2);F.put(F.circ(.68,.497,.036),(.70,.72,.75),1.);gap(F,[(-.05,.80),(.42,.808),(.78,.845)],.007);emblem(F,.690,2)
    if k=='kei':
        F.put(F.poly([(-.4,.655),(.33,.655),(.33,.725),(-.4,.725)],.01),BLK,.3);F.put(F.line([(-.05,.69),(.33,.69)],.012),(.40,.41,.42),1.);F.put(F.line([(-.05,.722),(.33,.722)],.007),CHR,1.)
        headlamp(F,[(.345,.620),(.60,.620),(.69,.66),(.72,.80),(.62,.825),(.42,.80),(.345,.735)],[(.485,.705,.052)],[([(.485+.072*math.cos(a),.705+.072*math.sin(a)) for a in np.linspace(0,6.283,24)],.011)],[(.60,.65),(.74,.68),(.72,.79),(.61,.78)])
        bars(F,[(-.4,.285),(.42,.285),(.46,.34),(.42,.42),(-.4,.42)],.03,3,.29,.41,.46,(.05,.05,.055),.008);F.put(F.circ(.565,.36,.045),BLK,.2);F.put(F.circ(.565,.36,.030),(.70,.72,.75),1.)
        gap(F,[(-.05,.755),(.33,.765),(.60,.845)],.007);gap(F,[(-.05,.56),(.34,.57),(.72,.60)],.005);emblem(F,.690,1)
    if k=='hiace':
        F.put(F.poly([(-.4,.735),(.44,.735),(.46,.79),(.44,.845),(-.4,.845)],.01),BLK,.3)
        for y in (.765,.805):F.put(F.line([(-.05,y),(.44,y)],.018),(.45,.46,.47),.9)
        headlamp(F,[(.465,.690),(.74,.690),(.83,.73),(.85,.905),(.72,.925),(.50,.880),(.465,.85)],[(.60,.79,.062)],[],[(.71,.71),(.86,.74),(.85,.90),(.73,.905)])
        F.put(F.poly([(-.4,.315),(.55,.315),(.60,.36),(.55,.46),(-.4,.46)],.02),BLK,.15);gap(F,[(-.05,.655),(.46,.66),(.84,.68)],.007);F.put(F.poly([(.62,.36),(.75,.37),(.75,.46),(.64,.45)],.02),BLK,.2);gap(F,[(-.05,.885),(.48,.90),(.72,.95)],.007);emblem(F,.790,2)
    return F
def rear(t):
    if 'rear' in t:return t['rear'](t)
    B=Cv(-.03,1.0,.1,2.02,500);k=t['k'];blk=lambda y0,y1,x:B.put(B.poly([(-.4,y0),(x,y0),(x+.05,(y0+y1)/2),(x,y1),(-.4,y1)],.02),PLA,.15)
    if k=='sedan':
        taillamp(B,[(.40,.735),(.62,.720),(.88,.735),(.90,.845),(.78,.880),(.40,.865)],[([(.42,.835),(.62,.845),(.86,.835)],.018),([(.42,.765),(.62,.755),(.86,.765)],.018)],[(.42,.785),(.555,.785),(.555,.815),(.42,.815)],[(.60,.785),(.80,.785),(.80,.815),(.60,.815)])
        gap(B,[(.565,.985),(.565,.66),(.52,.585),(-.05,.585)],.008);B.put(B.line([(-.05,.865),(.39,.865)],.018),CHR,1.);B.dark(B.poly([(-.3,.63),(.24,.63),(.24,.80),(-.3,.80)],.02,.008),.55)
        blk(.27,.36,.62);gap(B,[(-.05,.555),(.60,.555),(.86,.58)],.007);B.put(B.poly([(.62,.40),(.78,.41),(.78,.435),(.62,.425)],.005),RED,.9);emblem(B,.92,0);B.put(B.poly([(.42,.27),(.56,.27),(.56,.315),(.42,.315)],.015),(.45,.46,.48),1.)
    if k=='hatch':
        taillamp(B,[(.60,.70),(.80,.70),(.84,.86),(.80,1.02),(.70,1.03),(.655,.90)],[([(.665,.90),(.715,1.00),(.79,1.00)],.018),([(.63,.735),(.79,.735)],.016),([(.80,.76),(.815,.88),(.79,.98)],.016)],[(.665,.80),(.78,.80),(.78,.84),(.665,.84)],[(.675,.86),(.79,.86),(.79,.90),(.675,.90)])
        gap(B,[(.74,1.10),(.655,.93),(.60,.70),(.56,.60),(-.05,.60)],.008);B.dark(B.poly([(-.3,.63),(.22,.63),(.22,.78),(-.3,.78)],.02,.008),.55);blk(.26,.36,.60);gap(B,[(-.05,.565),(.60,.565),(.82,.62)],.007);B.put(B.poly([(.60,.42),(.75,.43),(.75,.455),(.60,.445)],.005),RED,.9);emblem(B,.90,1);B.put(B.line([(-.05,.815),(.20,.815)],.016),CHR,1.)
    if k=='mini':
        taillamp(B,[(.70,.80),(.84,.80),(.86,1.30),(.80,1.46),(.735,1.46),(.71,1.10)],[([(.78,.86),(.79,1.38)],.030),([(.835,.86),(.835,1.36)],.012)],[(.72,.82),(.755,.82),(.755,.90),(.72,.90)],[(.72,.93),(.755,.93),(.755,1.04),(.72,1.04)])
        gap(B,[(.725,1.76),(.70,1.10),(.69,.80),(.66,.56),(-.05,.56)],.008);B.dark(B.poly([(-.3,.80),(.24,.80),(.24,.95),(-.3,.95)],.02,.008),.55);B.put(B.line([(-.05,.975),(.45,.975)],.022),CHR,1.);blk(.27,.36,.62);gap(B,[(-.05,.53),(.66,.53),(.84,.60)],.007);B.put(B.poly([(.64,.40),(.78,.41),(.78,.435),(.64,.425)],.005),RED,.9);emblem(B,1.04,0)
    if k=='suv':
        B.put((B.Y<.52).astype(np.float32),PLA,.12);B.put(B.poly([(-.4,.32),(.44,.32),(.48,.40),(-.4,.40)],.01),(.42,.43,.44),.6)
        taillamp(B,[(.50,.90),(.86,.885),(.90,1.03),(.80,1.075),(.50,1.03)],[([(.52,1.00),(.70,1.02),(.86,1.02)],.018),([(.52,.925),(.70,.915),(.86,.915)],.018)],[(.53,.95),(.63,.95),(.63,.98),(.53,.98)],[(.67,.95),(.82,.95),(.82,.985),(.67,.985)])
        gap(B,[(.76,1.14),(.70,1.02),(.70,.70),(.64,.62),(-.05,.62)],.008);B.dark(B.poly([(-.3,.70),(.24,.70),(.24,.86),(-.3,.86)],.02,.008),.55);B.put(B.line([(-.05,.885),(.42,.885)],.020),CHR,1.);B.put(B.poly([(.62,.455),(.80,.465),(.80,.495),(.62,.485)],.005),RED,.9);emblem(B,.98,2)
    if k=='kei':
        taillamp(B,[(.60,.66),(.72,.66),(.735,1.0),(.70,1.06),(.62,1.05)],[([(.665,.70),(.67,.98)],.030),([(.71,.72),(.71,.98)],.010)],[(.615,.68),(.64,.68),(.64,.77),(.615,.77)],[(.615,.80),(.64,.80),(.64,.90),(.615,.90)])
        gap(B,[(.635,1.72),(.595,1.05),(.595,.66),(.57,.50),(-.05,.50)],.008);B.dark(B.poly([(-.3,.62),(.22,.62),(.22,.77),(-.3,.77)],.02,.008),.55);B.put(B.poly([(.24,.72),(.34,.72),(.34,.76),(.24,.76)],.01),BLK,.4);blk(.24,.33,.52);gap(B,[(-.05,.475),(.58,.475),(.72,.54)],.007);B.put(B.poly([(.56,.36),(.67,.37),(.67,.395),(.56,.385)],.005),RED,.9);emblem(B,.92,1)
    if k=='hiace':
        taillamp(B,[(.735,.70),(.85,.70),(.855,1.10),(.735,1.10)],[([(.755,.99),(.84,.99)],.055),([(.755,1.055),(.84,1.055)],.045)],[(.75,.72),(.845,.72),(.845,.78),(.75,.78)],[(.75,.81),(.845,.81),(.845,.91),(.75,.91)])
        gap(B,[(.745,1.90),(.725,1.10),(.72,.60),(-.05,.60)],.008);B.put(B.poly([(-.4,.36),(.74,.36),(.80,.42),(.78,.56),(-.4,.56)],.02),PLA,.15);B.dark(B.poly([(-.3,.66),(.24,.66),(.24,.82),(-.3,.82)],.02,.008),.6);B.put(B.poly([(-.3,.86),(.30,.86),(.30,.90),(-.3,.90)],.01),BLK,.3);B.put(B.poly([(.66,.44),(.77,.45),(.77,.475),(.66,.465)],.005),RED,.9);emblem(B,1.02,2)
    return B
# ---- 上の図面（横 z、たて x）。ボンネットとトランクのすき間、前の窓の下の黒い所、ワイパー
def top(t):
    if 'top' in t:return t['top'](t)
    C=Cv(t['zr']-.05,t['zf']+.05,-.03,1.0,300);k=t['k'];zf=t['zf'];cw,ro=t['cowl'];b0,b1=t['back'];wd=lambda z:float(t['f_w'](z))
    if k!='hiace':gap(C,[(cw+.05,-.05),(cw+.05,wd(cw)*.80),(cw+.35,wd(cw+.35)*.84),(zf-.42,wd(zf-.42)*.86),(zf-.20,wd(zf-.20)*.80)],.008)
    else:gap(C,[(cw+.07,-.05),(cw+.07,.72)],.008)
    C.put(C.poly([(cw+.045,-.1),(cw+.045,wd(cw)*.78),(cw-.04,wd(cw)*.76),(cw-.04,-.1)],.01),(.016,.016,.018),.2)
    for x0,x1 in ((.02,.52),):C.put(C.line([(cw-.02,x1),(cw-.10,x0)],.012),(.012,.012,.013),.3)
    if k=='sedan':gap(C,[(b0-.05,-.05),(b0-.05,.56),(b0-.12,.60),(t['zr']+.05,.565)],.008)
    if k=='suv':
        for x in (.545,):C.put(C.line([(.0,x),(-1.62,x)],.030),(.03,.03,.032),.4);C.dark(C.line([(.0,x-.03),(-1.62,x-.03)],.02,.006),.6)
    if k in('hatch','suv','mini','kei'):gap(C,[(b1+.10,-.05),(b1+.10,.60)],.007)
    if k=='hiace':
        for z in np.arange(.6,-1.9,-.42):C.dark(C.line([(z,-.05),(z,.60)],.020,.004),.72)
    return C

# ================= 焼き付け =================
SC=dict(side=190,front=250,rear=250,top=150);MG=.03          # 絵の細かさ（1m の点の数）と、ふちの余白 m
S0=2048;STRIP=240                                             # 絵 1 枚の大きさと、下の帯（車輪、ナンバー、単色）
def shell(t,m=5):
    z=zdense(t);G=dens(grid(t,z),m);L=G*np.array([-1,1,1]);A=[tris(G,True),tris(L)]
    for i,f in ((0,False),(-1,True)):A.append(tris(np.stack([G[i],L[i]]),f))
    return np.concatenate(A)
def inside(t):
    """車の中の物（三角形と色）"""
    if 'inside' in t:return t['inside'](t)
    d,f,r,e=t['cz'];cw,ro=t['cowl'];W=t['W']/2;yc=float(t['f_yc'](f));H=float(t['f_yt'](f));A=[];C=[]
    def add(b,c):A.append(b);C.append(np.tile(np.array(c,np.float32),(len(b),1)))
    st=(.050,.050,.054);hd=(.062,.062,.066);yb=yc-.42;tall=H-yc>.6
    add(box(-W*.86,yc-.36,d-.42,W*.86,yc+.015,d+.02),(.030,.030,.032));add(box(-W*.95,.25,t['zr']+.1,W*.95,yc-.40,t['zf']-.5),(.018,.018,.02))
    top_=yc+(.20 if tall else .14);rows=[(f,.22,.36)]
    if r is not None:rows.append((r,.25,.36))
    if t['k'] in('mini',):rows.append((r-.72,.22,.34))
    for z,w,x in rows:
        for sg in(1,-1):
            k=w*.80;v=box(-1,0,-.13,1,1,0);yy=v[...,1:2];v=np.concatenate([sg*x+v[...,:1]*(w+(k-w)*yy**2),yb+(top_-yb)*yy,z+v[...,2:]-.17*yy],-1);add(v,st)
            add(box(sg*x-.125,top_+.03,z-.30,sg*x+.125,top_+.20,z-.20),hd);add(box(sg*x-.03,top_-.02,z-.27,sg*x+.03,top_+.05,z-.24),(.12,.12,.12));add(box(sg*x-w,yb-.10,z-.02,sg*x+w,yb+.08,z+.48),st)
    add(box(-.10,H-.17,ro-.10 if ro<cw else 0,.10,H-.115,ro-.07),(.02,.02,.02))                  # 中のミラー
    return np.concatenate(A),np.concatenate(C)
def bake(t):
    k=t['k'];sh=shell(t);Ssh=scene(sh);ia,ic=inside(t);Sin=scene(ia);Nin=unit(np.cross(ia[:,1]-ia[:,0],ia[:,2]-ia[:,0]))
    wh=np.concatenate([cyl(q*(t['W']/2-t['tw']-.05),q*(t['W']/2-.05),t['r'],z,t['r'],28) for z in t['wz'] for q in(1,-1)]);Sao=scene(np.concatenate([sh,wh]));Cs,Cf,Cb,Ct=side(t),front(t),rear(t),top(t)
    cw,ro=t['cowl'];b0,b1=t['back'];zf,zr=t['zf'],t['zr'];rng=np.random.default_rng(5);rv=t.get('rearv');q9=SHO(t)[2]-.005;vf=t.get('vf');fd,rd=t['frd'] if 'frd' in t else {'sedan':(.36,.42),'hatch':(.44,.40),'mini':(.34,.26),'suv':(.36,.36),'kei':(.30,.20),'hiace':(.26,.16)}[k]
    def paneAt(P):                                            # その場所が窓か。横の窓、前の窓、後ろの窓
        x,y,z=np.abs(P[:,0]),P[:,1],P[:,2];w=t['f_w'](z);yc=t['f_yc'](z);yt=t['f_yt'](z);yr=np.maximum(yt-.060,yc+.008);xt=w*q9-t['tb']*(yr-yc)-.055*(yr-yc)**2;xs=w*q9-t['tb']*(y-yc)-.055*np.maximum(y-yc,0)**2
        sd=Cs.at(Cs.gl,z,y)*(x>xs-.03);xa=xt-.045;gy=lambda a,b:ss(a,a+.012,b)
        fr=np.where((z<cw-.045)&(z>ro+.035)&(x<=xs-.012),gy(0,xa-.012-x),0)*(y>yc+.02) if not vf else np.where((z>ro-.03)&(x<=xs-.012),gy(0,xa-.03-x),0)*ss(yc+.045,yc+.06,y)*(1-ss(vf-.012,vf,y))   # vf：立った前の窓の、上のふちの高さ
        zz=(z>b0+.02)&(z<b1-.02) if not rv else (z<b1+.03)&(y>float(t['f_yc'](b0))+(.075 if k!='hatch' else .07))&(y<float(t['f_yt'](b1))-(.075 if k!='hatch' else .03));bk=np.where(zz&(x<=xs-.0),gy(0,(xa-(.03 if not rv else .035))-x),0)*(0 if t.get('nobk') else 1)
        return sd,fr,bk
    def shade(P,N,dv):
        """車体の 1 点ごとの色。P 場所、N 向き、dv 窓の中を見る向き"""
        n=len(P);x,y,z=np.abs(P[:,0]),P[:,1],P[:,2];nx,ny,nz=np.abs(N[:,0]),N[:,1],N[:,2];npc=np.zeros((n,3),np.float32);psh=np.ones(n,np.float32);pa=np.ones(n,np.float32);gl=np.full(n,1.,np.float32);lm=np.zeros(n,np.float32)
        def lay(C,u,v,w):                                      # 図面を重ねる（w：かかる所）
            nonlocal npc,psh,pa,gl,lm
            a=C.at(C.a,u,v)*w;c=C.at(C.c,u,v)/np.maximum(C.at(C.a,u,v),1e-3)[:,None];g=C.at(C.g,u,v)/np.maximum(C.at(C.a,u,v),1e-3);l=C.at(C.l,u,v)/np.maximum(C.at(C.a,u,v),1e-3);h=1-(1-C.at(C.sh,u,v))*w
            pn=1-pa;tot=pa*(1-a);nw=pn*(1-a)+a;psh=psh*h;npc=(npc*(pn*h*(1-a))[:,None]+c*a[:,None])/np.maximum(nw,1e-4)[:,None];pa=tot;gl=gl*(1-a)+g*a;lm=lm*(1-a)+l*a
        yt=t['f_yt'](z);yc=t['f_yc'](z);w=t['f_w'](z)
        lay(Ct,z,x,ss(.55,.75,ny)*(y>yc-.06));lay(Cs,z,y,ss(.45,.62,np.maximum(nx,np.where(y>yc+.03,0,nx)))*(x>w*.80 if 0 else 1)*np.where((y>yc+.02)&(x<w*q9-t['tb']*(y-yc)-.055*np.maximum(y-yc,0)**2-.035),0,1))
        lay(Cf,x,y,(z>zf-fd)*ss(-.12,.03,nz)*(y<=yc+t.get('fy',.10)));lay(Cb,x,y,(z<zr+rd)*ss(-.12,.03,-nz))
        # 窓
        sd,fr,bk=paneAt(P);rim=np.zeros(n,np.float32);g=np.maximum(sd,np.maximum(fr,bk));i=np.nonzero(g>.01)[0]
        # 前と後ろの窓のふちの黒い帯
        for m_,zz in((fr,(z<cw-.02)&(z>ro+.01) if not vf else (z>ro-.04)&(y>yc+.02)&(y<vf+.03)),(bk,np.zeros(n,bool) if t.get('nobk') else ((z>b0-.005)&(z<b1+.005)) if not rv else (z<b1+.06)&(y>float(t['f_yc'](b0))+.045)&(y<float(t['f_yt'](b1))-.05))):
            yr=np.maximum(yt-.060,yc+.008);xt=w*q9-t['tb']*(yr-yc)-.055*(yr-yc)**2-.045;e=ss(-.004,.004,xt+.012-x)*zz*(np.maximum(ny,np.abs(nz))>.3)*(y>yc+.01);rim=np.maximum(rim,e)
        nw=(1-pa)*(1-rim)+rim;npc=(npc*((1-pa)*(1-rim))[:,None]+np.array(BLK)*rim[:,None])/np.maximum(nw,1e-4)[:,None];pa=pa*(1-rim);gl=gl*(1-rim)+.6*rim
        if len(i):
            q=P[i];d=np.where((np.maximum(fr,bk)[i]>sd[i])[:,None],np.where((fr[i]>bk[i])[:,None],unit(np.array([0,-.20,-1.])),unit(np.array([0,-.20,1.]))),np.array([-1,-.16,0])/math.hypot(1,.16));d=np.where((N[i]*d).sum(1,keepdims=True)<0,d,dv)
            o=q+d*.03;Di=cast(Sin,o,d);Ds=cast(Ssh,o,d);pid=np.maximum(Sin.run(np.ascontiguousarray(o,np.float32),np.ascontiguousarray(d,np.float32),query='INTERSECT'),0);hit=Di<Ds
            up=np.abs(Nin[pid][:,1])*.7+.5;ci=ic[pid]*up[:,None];q2=o+d*Ds[:,None];a,b,c=paneAt(q2);th=np.maximum(a,np.maximum(b,c));far=np.array([.17,.19,.20])*th[:,None]+np.array([.020,.020,.022])*(1-th)[:,None];far=np.where((Ds>50)[:,None],np.array([.1,.11,.12]),far)
            c0=np.where(hit[:,None],ci,far)*.92+np.array([.006,.009,.009])
            if k in('mini','suv','kei','hiace'):c0*=np.where((z[i]<DOORS[k]['z'][1])&(k!='hiace'),.38,1.)[:,None]     # 後ろの席の濃い窓
            if (bk[i]>.5).any() and k!='hiace':c0=np.where((bk[i]>.5)[:,None]&((np.abs((y[i]/.028)%1-.5)<.07)[:,None]),c0*.4+.012,c0)                                                               # 後ろの窓の熱線
            G=g[i];nw=(1-pa[i])*(1-G)+G;npc[i]=(npc[i]*((1-pa[i])*(1-G))[:,None]+c0*G[:,None])/np.maximum(nw,1e-4)[:,None];pa[i]*=1-G;gl[i]=gl[i]*(1-g[i])+g[i]
        # すみの暗さ（車体と車輪と地面から）
        K=40;ao=np.zeros(n,np.float32);u1=rng.random((n,K));u2=rng.random((n,K))*2*math.pi;ta=unit(np.cross(N,np.where(np.abs(N[:,1:2])>.9,np.array([1.,0,0]),np.array([0,1.,0]))));bi=np.cross(N,ta)
        for j in range(K):
            r_=np.sqrt(u1[:,j]);dd=ta*(r_*np.cos(u2[:,j]))[:,None]+bi*(r_*np.sin(u2[:,j]))[:,None]+N*np.sqrt(1-u1[:,j])[:,None];oo=P+N*.006;D=cast(Sao,oo,dd);ao+=np.where(D<1.2,1-np.clip(D/1.2,0,1)**.7*.6,0);gd=np.where(dd[:,1]<-.02,-oo[:,1]/np.minimum(dd[:,1],-.02),1e9);ao+=np.where((D>gd)&(gd<1.6),.45*(1-gd/1.6),0)
        ao=1-.8*np.clip(ao/K,0,1);ao=np.where(g>.5,1,ao)
        dirt=1-.16*ss(.62,.22,y)*(1-g)                         # 下のほうの、うすいよごれ
        sh_=ao*dirt;return npc*((1-pa)*sh_)[:,None],pa*sh_*psh,gl,lm
    V={}
    ymax=t['H']+.02;ymin=.14
    for v in('side','front','rear','top'):
        R=t.get('SC',SC)[v]
        if v=='side':a0,a1,b0_,b1_=zr-MG,zf+MG,ymin,ymax
        elif v=='top':a0,a1,b0_,b1_=zr-MG,zf+MG,-MG,t['W']/2+MG
        else:a0,a1,b0_,b1_=-MG,t['W']/2+MG,ymin,ymax
        w_,h_=int(round((a1-a0)*R)),int(round((b1_-b0_)*R));SS=2;yy,xx=np.mgrid[0:h_*SS,0:w_*SS];A=a0+(xx+.5)/(R*SS);B=b1_-(yy+.5)/(R*SS);A=A.ravel();B=B.ravel();Z=np.zeros_like(A)
        if v=='side':o,d=np.stack([Z+4,B,A],-1),np.array([-1.,0,0])
        elif v=='top':o,d=np.stack([B,Z+4,A],-1),np.array([0,-1.,0])
        elif v=='front':o,d=np.stack([A,B,Z+6],-1),np.array([0,0,-1.])
        else:o,d=np.stack([A,B,Z-6],-1),np.array([0,0,1.])
        d=np.broadcast_to(d,o.shape);D=cast(Ssh,o,d);pid=Ssh.run(np.ascontiguousarray(o,np.float32),np.ascontiguousarray(d,np.float32),query='INTERSECT');ok=(pid>=0)&(D<50);P=o+d*D[:,None];Nt=unit(np.cross(sh[:,1]-sh[:,0],sh[:,2]-sh[:,0]))[np.maximum(pid,0)];Nt=np.where((Nt*d).sum(1,keepdims=True)>0,-Nt,Nt)
        ii=np.nonzero(ok)[0];im=np.zeros((len(A),7),np.float32);c,pa,gl,lm=shade(P[ii],Nt[ii],d[0]);im[ii]=np.concatenate([c,pa[:,None],gl[:,None],lm[:,None],np.ones((len(ii),1))],1);im=im.reshape(h_*SS,w_*SS,7)
        im=im.reshape(h_,SS,w_,SS,7).mean((1,3));a=im[...,6:];q=im[...,:6]/np.maximum(a,1e-3);ms=a[...,0]>.45
        from scipy.ndimage import distance_transform_edt as edt
        ix=edt(~ms,return_distances=False,return_indices=True);q=q[ix[0],ix[1]]          # 形の外は、いちばん近い所の色でうめる
        V[v]=(q,(a0,a1,b0_,b1_))
    return V
def look(t,V):
    """下見：4 つの絵を 1 枚に"""
    ims=[]
    for v in('side','front','rear','top'):
        q=V[v][0];c=q[...,:3]+q[...,3:4]*np.array([.62,.05,.05]);im=(np.clip(c,0,1)**(1/2.2)*255).astype(np.uint8)
        if v in('side','top'):im=im[:,::-1]
        if v in('front','rear'):h=int(MG*t.get('SC',SC)[v]);im=np.concatenate([im[:,h:][:,::-1],im[:,h:]],1)
        ims.append(Image.fromarray(im))
    W=ims[0].width+ims[1].width*2+20;H=max(ims[1].height,ims[0].height+ims[3].height+10);o=Image.new('RGB',(W,H),(90,110,130));o.paste(ims[0],(0,0));o.paste(ims[3],(0,ims[0].height+10));o.paste(ims[1],(ims[0].width+10,0));o.paste(ims[2],(ims[0].width+ims[1].width+20,0));return o
# ---- 下の帯：車輪 5 種類（232 点四方）、ナンバー、単色のます
def wheel(j,n=232):
    C=Cv(-1.02,1.02,-1.02,1.02,int(n*2/2.04)+1);R=np.hypot(C.X,C.Y);A=np.arctan2(C.Y,C.X);f=lambda b:b.astype(np.float32);C.put(np.ones_like(R),(.020,.020,.021),.10)
    C.put(f((np.abs(R-.80)<.012)|(np.abs(R-.93)<.008)),(.032,.032,.033),.1);C.put(f((R>.945)&(np.abs(np.sin(A*32))>.72)),(.010,.010,.011),.05);C.put(f((np.abs(R-.86)<.028)&(np.abs(np.sin(A*2))>.86)&(np.sin(A*70)>-.2)),(.045,.045,.046),.1)
    lip=ss(.665,.655,R);C.put(lip,(.010,.010,.011),.2);sil={0:(.50,.51,.53),1:(.40,.41,.43),2:(.46,.47,.49),3:(.52,.53,.53),4:(.17,.175,.18)}[j];li=.80+.28*np.sin(A*1+.9)
    C.put(ss(.645,.635,R)*ss(.590,.600,R),np.array(sil)*1.05,.85)
    def spoke(N,w0,w1,r1=.61,tw=0.):
        k=2*math.pi/N;a=(A+tw*R+k/2)%k-k/2;d=np.abs(np.sin(a))*R;w=w0+(w1-w0)*np.clip(R/r1,0,1);return ss(w+.008,w-.008,d)*(np.cos(a)>0)*ss(r1+.02,r1,R)*ss(.05,.09,R)
    if j<2 or j==4:
        N,w0,w1={0:(5,.150,.085),1:(10,.030,.036),4:(6,.125,.070)}[j];m=spoke(N,w0,w1);C.put(np.clip(np.asarray(Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7)),np.float32)/255,0,1),(.05,.05,.052),.5)
        a=m[...,None];C.c=C.c*(1-a)+np.stack([sil[i]*li for i in range(3)],-1)*a;C.g=C.g*(1-m)+.8*m
        if j==0:C.put(spoke(5,.05,.028)*.55,(.16,.165,.17),.6)
        C.put(ss(.16,.15,R),np.array(sil)*.92,.8);C.put(ss(.085,.075,R),(.05,.05,.055),.7)
    if j==2:                                                   # 樹脂のカバー
        C.put(ss(.60,.59,R),np.array(sil),.6);k=2*math.pi/14;a=(A+k/2)%k-k/2;C.put(ss(.050,.040,np.abs(np.sin(a))*R)*ss(.30,.33,R)*ss(.55,.52,R),(.03,.03,.032),.2);C.put(ss(.012,.0,np.abs(R-.24)),(.22,.225,.23),.5);C.put(ss(.10,.09,R),(.30,.31,.32),.8)
    if j==3:                                                   # 鉄の車輪
        C.put(ss(.60,.59,R),np.array(sil)*.80,.5);k=2*math.pi/8;a=(A+k/2)%k-k/2;C.put(ss(.055,.045,np.hypot(np.sin(a)*R,(np.cos(a)*R-.44)*.75)),(.02,.02,.022),.2);C.put(ss(.27,.26,R),np.array(sil)*.62,.5);k=2*math.pi/5;a=(A+k/2)%k-k/2;C.put(ss(.035,.028,np.hypot(np.sin(a)*R,np.cos(a)*R-.18)),(.10,.10,.105),.5);C.put(ss(.11,.10,R),(.13,.13,.135),.5)
    q=np.concatenate([C.c,np.zeros((C.H,C.W,1)),C.g[...,None],C.l[...,None]],-1);im=np.stack([np.asarray(Image.fromarray(q[...,i].astype(np.float32)).resize((n,n),Image.BOX)) for i in range(6)],-1);return im
PL=[('青葉 301','あ','12-34',0),('東ヶ丘 502','さ','58-06',0),('青葉 330','す','・7-21',0),('みなと 501','ね','35-90',0),('東ヶ丘 580','つ','46-13',1),('青葉 400','ち','・・82',0),('みなと 100','か','20-17',2),('青葉 480','り','63-55',1)]
def plate(t,n=(128,64)):
    a,b,c,kd=t;W,H=n[0]*4,n[1]*4;bg,fg=[((226,228,224),(14,74,48)),((236,190,24),(16,16,16)),((22,92,58),(238,240,236))][kd];im=Image.new('RGB',(W,H),bg);d=ImageDraw.Draw(im);d.rounded_rectangle((3,3,W-4,H-4),14,outline=tuple(int(v*.8) for v in bg),width=4)
    f=ImageFont.truetype(JG,66);d.text((W/2,42),a,font=f,fill=fg,anchor='mm',stroke_width=1,stroke_fill=fg);f=ImageFont.truetype(JG,58);d.text((48,162),b,font=f,fill=fg,anchor='mm',stroke_width=1,stroke_fill=fg)
    f=ImageFont.truetype(JG,190);q=Image.new('L',(900,220));ImageDraw.Draw(q).text((450,110),c,font=f,fill=255,anchor='mm',stroke_width=5,stroke_fill=255);q=q.crop(q.getbbox()).resize((390,140));im.paste(fg,(98,90),q)
    for x in(120,392):d.ellipse((x-9,20,x+9,38),fill=(150,150,146))
    c=(np.asarray(im.resize(n,Image.LANCZOS),np.float32)/255)**2.2*.92;return np.concatenate([c,np.zeros(c.shape[:2]+(1,)),np.full(c.shape[:2]+(1,),.35),np.zeros(c.shape[:2]+(1,))],-1)
FLAT=[((.012,.012,.014),0,.1,0),((.035,.036,.038),0,.25,0),((0,0,0),1.,1.,0),((.62,.64,.66),0,1.,0),((.90,.86,.62),0,.6,1.),((.62,.02,.015),0,1.,1.),((.70,.03,.03),0,.5,0),((.80,.80,.78),0,.5,0)]   # 黒・樹脂・塗装・めっき・行灯・赤い灯り・赤い帯・白
def word(t,col,w,h,lit=0):
    """文字の札。地は塗装の色（lit なら光る地）"""
    im=Image.new('L',(w*4,h*4));f=ImageFont.truetype(JG,int(h*4*.86));d=ImageDraw.Draw(im);d.text((w*2,h*2),t,font=f,fill=255,anchor='mm',stroke_width=5,stroke_fill=255);m=np.asarray(im.resize((w,h),Image.LANCZOS),np.float32)/255;o=np.zeros((h,w,6),np.float32)
    o[...,:3]=np.array(col)*m[...,None]+(np.array([.90,.86,.62])*(1-m)[...,None] if lit else 0);o[...,3]=0 if lit else 1-m;o[...,4]=.75;o[...,5]=(1-m) if lit else 0;return o
WORD=[('POLICE',(.012,.012,.014),200,44,0),('救急車',(.62,.02,.015),200,44,0),('TAXI',(.012,.012,.014),104,40,1)]
def pack(L,W,H):
    """横に長い物から順に、すき間がいちばん小さくなる所へ置く"""
    free=[(0,0,W,H)];pos={}
    for k,(w,h) in sorted(L.items(),key=lambda q:(-q[1][0],-q[1][1])):
        c=[(min(fw-w,fh-h),max(fw-w,fh-h),x,y) for x,y,fw,fh in free if fw>=w and fh>=h]
        if not c:raise SystemExit(f'絵に入らない {k} {w}x{h}')
        _,_,x,y=min(c);pos[k]=(x,y);nf=[]
        for fx,fy,fw,fh in free:
            if x>=fx+fw or x+w<=fx or y>=fy+fh or y+h<=fy:nf.append((fx,fy,fw,fh));continue
            if x>fx:nf.append((fx,fy,x-fx,fh))
            if x+w<fx+fw:nf.append((x+w,fy,fx+fw-x-w,fh))
            if y>fy:nf.append((fx,fy,fw,y-fy))
            if y+h<fy+fh:nf.append((fx,y+h,fw,fy+fh-y-h))
        free=[a for i,a in enumerate(nf) if not any(j!=i and b[0]<=a[0] and b[1]<=a[1] and b[0]+b[2]>=a[0]+a[2] and b[1]+b[3]>=a[1]+a[3] and (b!=a or j<i) for j,b in enumerate(nf))]
    return pos
def job(k):
    V=bake(T[k]);np.savez('/tmp/w/car/v_%s.npz'%k,**{v:V[v][0].astype(np.float16) for v in V},**{'r_'+v:np.array(V[v][1]) for v in V});look(T[k],V).save(f'/tmp/w/car/b_{k}.png');return k
# ================= ゲームの形 =================
KS={0:list(range(NK)),1:[0,1,3,4,6,8,10,11,13],2:[1,4,7,10,13]}
def stations(t,q):
    zf,zr=t['zf'],t['zr'];cw,ro=t['cowl'];b0,b1=t['back'];wh=lambda A:[wz+t['ar']*math.cos(math.radians(a)) for wz in t['wz'] for a in A]
    if q==0:z=[zf,zf-.014,zf-.06,zf-.15,zf-.30,cw+.22,cw,cw+(ro-cw)*.5,ro,ro-.16,(ro+b1)/2-.05,b1+.12,b1,(b0+b1)/2,b0,zr+.30,zr+.17,zr+.065,zr+.015,zr]+wh((0,.5,18,42,66,90,114,138,162,179.5,180))
    elif q==1:z=[zf,zf-.06,zf-.22,cw,ro,(ro+b1)/2,b1,b0,zr+.20,zr+.05,zr]+wh((0,40,90,140,180))
    else:z=[zf,zf-.10,cw,ro,b1,b0,zr+.10,zr]
    z=sorted(set(round(v,4) for v in z if zr<=v<=zf),reverse=True);o=[z[0]]
    for v in z[1:]:
        if o[-1]-v>(.0015 if q==0 else .02) or v==zr:o.append(v)
    return np.array(o)
def model(k,q,uvof):
    """1 つの車種の、細かさ q の形。返り値：場所・向き・絵の場所・塗り分け・番号"""
    t=T[k];zs=stations(t,q);K=KS[q];NZ=len(zs);P,N,U,F,I=[],[],[],[],[];key={};W=t['W']/2
    if q==2:                                                   # いちばん遠く：車輪の切りかきはなし
        sv=t['ar'];t['ar']=1e-6;G=grid(t,zs);t['ar']=sv
    else:G=grid(t,zs)
    M=8
    def fine(z):return dens(grid(t,np.array(z)),M)
    zp=np.clip(zs[:,None]+np.array([-.006,0,.006])[None],t['zr'],t['zf']);FG=fine(np.sort(zp.ravel())[::-1]) if 0 else np.stack([fine(zp[:,i]) if q<2 or 1 else None for i in range(3)],0)   # (3,NZ,(NK-1)*M+1,3)
    CR={4,5,7,8}
    def nrm(i,k,side):                                         # 向き：細かい面から。折れる所は、その面の側だけで計算する
        a=k*M;lo,hi=(max(0,a-3),min((NK-1)*M,a+3));
        if k in CR:lo,hi=((a,a+3) if side>0 else (a-3,a))
        du=FG[1,i,hi]-FG[1,i,lo];dv=FG[0,i,min(max(a+(1 if side>0 else -1)*(1 if k in CR else 0),0),(NK-1)*M)]-FG[2,i,min(max(a+(1 if side>0 else -1)*(1 if k in CR else 0),0),(NK-1)*M)]
        n=np.cross(dv,du);l=np.linalg.norm(n)
        if l<1e-9:return np.array([0,1.,0])
        n=n/l
        if k in(0,):n=np.array([0,-1.,0])
        if k==NK-1:n[0]=0;n/=np.linalg.norm(n)
        return n
    def vert(p,n,uv,f,kk=None):
        if kk is not None and kk in key:return key[kk]
        P.append(p);N.append(n);U.append(uv);F.append(f);
        if kk is not None:key[kk]=len(P)-1
        return len(P)-1
    def tri(a,b,c):I.extend((a,b,c))
    def view(n,y,z):
        ax,ay,az=abs(n[0]),max(0,n[1])*.90,abs(n[2])*1.12
        if az>=ax and az>=ay:return 'front' if n[2]>0 else 'rear'
        return 'top' if ay>ax else 'side'
    def puv(v,p):
        x=abs(p[0]);return uvof(k,v,*( (p[2],p[1]) if v=='side' else (p[2],x) if v=='top' else (x,p[1])))
    for i in range(NZ-1):
        for j in range(len(K)-1):
            k0,k1=K[j],K[j+1];c=[(i,k0),(i+1,k0),(i+1,k1),(i,k1)];p=[G[a,b] for a,b in c];n=np.cross(p[1]-p[0],p[2]-p[0])+np.cross(p[2]-p[0],p[3]-p[0]);l=np.linalg.norm(n)
            if l<1e-7:continue
            n=n/l
            if n[0]<0 and k0>0 or (k0==0 and n[1]>0):n=-n
            dark=k0==0;v='flat' if dark else view(n,p[0][1],p[0][2]);tone=1 if k0<4 else 0
            for sg in(1,-1):
                id_=[]
                for (a,b),pp,sd in zip(c,p,(1,1,-1,-1)):
                    nn=nrm(a,b,sd);id_.append(vert(pp*np.array([sg,1,1]),nn*np.array([sg,1,1]),uvof(k,'flat',0) if dark else puv(v,pp),tone,(a,b,v,tone,sg,(sd if b in CR else 0))))
                # 重なった点（つぶれた面）は飛ばす
                A,B,C_,D=id_;q_=[A,B,C_,D] if sg>0 else [D,C_,B,A]
                for tr in((q_[0],q_[1],q_[2]),(q_[0],q_[2],q_[3])):
                    e=np.cross(np.array(P[tr[1]])-P[tr[0]],np.array(P[tr[2]])-P[tr[0]])
                    if np.linalg.norm(e)>2e-6:tri(*tr)
    for i,v,nz in((0,'front',1.),(NZ-1,'rear',-1.)):           # 前と後ろのふた
        kk=[b for b in K if 0<b];tn=[int(kk[a]<4) for a in range(len(kk)-1)]                 # 折れ線より下は、塗り分けの下の色
        mk=lambda sg:{(b,f):vert(G[i,b]*np.array([sg,1,1]),[0,0,nz],puv(v,G[i,b]*np.array([abs(sg),1,1])),f) for a,f in enumerate(tn) for b in kk[a:a+2]};L_,M_,R_0=mk(1),mk(0),mk(-1)     # まん中にも点を置く（絵は左右で同じ所を使うので）
        for A_,B_ in((L_,M_),(M_,R_0)):
            for a in range(len(kk)-1):
                L,R=({a:D_[kk[a],tn[a]],a+1:D_[kk[a+1],tn[a]]} for D_ in (A_,B_))
                for tr in((L[a],R[a],R[a+1]),(L[a],R[a+1],L[a+1])):
                    e=np.cross(np.array(P[tr[1]])-P[tr[0]],np.array(P[tr[2]])-P[tr[0]])
                    if np.linalg.norm(e)>1e-6:tri(*(tr if e[2]*nz>0 else (tr[0],tr[2],tr[1])))
    # 車輪：外側の面（みぞ・横・輪・まん中のくぼみ）
    wd=t.get('wheel',WHEEL.get(k));r=t['r'];xo=W-.045
    for wz in t['wz']:
        for sg in(1,-1):
            n=[16,9,6][q];wu=lambda rr,a:uvof(k,'wheel',wd,rr*math.cos(a),rr*math.sin(a));an=[2*math.pi*i/n+(.3 if q else 0) for i in range(n)]
            R_=[(1.0,-t['tw'],1.0,(0,1)),(1.0,-.022,.985,(.35,.94)),(.90,0,.90,(.94,.34)),(.655,-.004,.655,(1,0)),(.56,-.036,.56,(.9,-.43)),(0,-.022,0,(1,0))] if q==0 else [(1.0,-.012,1.0,(.8,.6)),(0,-.012,0,(1,0))]
            if q==2:R_=[(1.02,.036,1.0,(1,0)),(0,.036,0,(1,0))]
            rows=[]
            for rr,dx,tr_,(nx,nr) in R_:
                row=[]
                for a in an:
                    row.append(vert([sg*(xo+dx),r+math.sin(a)*rr*r,wz+math.cos(a)*rr*r],unit(np.array([sg*nx,nr*math.sin(a),nr*math.cos(a)])),wu(tr_,a*sg),2))
                    if rr==0:break
                rows.append(row)
            for a,b in zip(rows,rows[1:]):
                for i in range(n):
                    j=(i+1)%n;f=(lambda x,y,z:tri(x,z,y)) if sg>0 else tri
                    if len(b)==1:f(a[i],a[j],b[0])
                    else:f(a[i],a[j],b[j]);f(a[i],b[j],b[i])
    def bx(x0,y0,z0,x1,y1,z1,uv,f=2,skip=()):                  # 小さな箱
        c=[((1,0,0),[(x1,y0,z1),(x1,y0,z0),(x1,y1,z0),(x1,y1,z1)]),((-1,0,0),[(x0,y0,z0),(x0,y0,z1),(x0,y1,z1),(x0,y1,z0)]),((0,1,0),[(x0,y1,z1),(x1,y1,z1),(x1,y1,z0),(x0,y1,z0)]),((0,-1,0),[(x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1)]),((0,0,1),[(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)]),((0,0,-1),[(x1,y0,z0),(x0,y0,z0),(x0,y1,z0),(x1,y1,z0)])]
        for n_,(nn,pp) in enumerate(c):
            if n_ in skip:continue
            id_=[vert(a,nn,uv(n_) if callable(uv) else uv,f) for a in pp];tri(id_[0],id_[1],id_[2]);tri(id_[0],id_[2],id_[3])
    if 'mirror' in t or 'plates' in t:a=lambda v:np.array(v,float).reshape(-1,3);return a(P),unit(a(N)),np.array(U,float),np.array(F),np.array(I).reshape(-1,3)       # トラックとバスは、あとを trucks.py が足す
    zA=DOORS[k]['z'][0];mz=zA-.02 if k not in('hiace','mini') else zA+.02;my=float(t['f_yc'](mz))+.075;mx=float(t['f_w'](mz))*.95
    if q<2:                                                    # ドアミラー。丸みのある箱
        h,d,l=(.075,.055,.20) if k!='hiace' else (.11,.05,.17)
        for sg in(1,-1):
            ring=[];m_=8 if q==0 else 4
            for x_,s_ in(((0,.45),(.045,.92),(l*.75,1.),(l,.62)) if q==0 else ((0,.8),(l,.8))):
                ring.append([vert([sg*(mx+x_),my+math.sin(a)*h*s_,mz+math.cos(a)*d*s_*(1 if math.cos(a)>0 else .45)],unit(np.array([sg*(.3 if x_>l*.5 else -.1),math.sin(a),math.cos(a)])),uvof(k,'flat',2 if math.cos(a)>-.5 else 3),0) for a in np.linspace(0,2*math.pi,m_,endpoint=False)+math.pi/m_])
            for a,b in zip(ring,ring[1:]):
                for i in range(m_):
                    j=(i+1)%m_;f=tri if sg>0 else (lambda x,y,z:tri(x,z,y));f(a[i],b[i],b[j]);f(a[i],b[j],a[j])
            f=tri if sg>0 else (lambda x,y,z:tri(x,z,y))
            for i in range(1,m_-1):f(ring[-1][0],ring[-1][i],ring[-1][i+1])
    # ナンバー
    pf,pr=PLATE[k];kd=PLK[k]
    if q<2:
        for (y,dz),nz in((pf,1),(pr,-1)):
            zz=(t['zf']+.012 if nz>0 else t['zr']-.012)+dz;w,h=.165,.0825;id_=[vert([x*nz,y+yy,zz],[0,0,nz],uvof(k,'plate',kd[0 if nz>0 else 0],(x+w)/(2*w),(h-yy)/(2*h)),2) for x,yy in((-w,-h),(w,-h),(w,h),(-w,h))];tri(id_[0],id_[1],id_[2]);tri(id_[0],id_[2],id_[3])
    a=lambda v:np.array(v,float).reshape(-1,3);return a(P),unit(a(N)),np.array(U,float),np.array(F),np.array(I).reshape(-1,3)
WHEEL=dict(sedan=0,hatch=2,mini=1,suv=4,kei=2,hiace=3)
PLATE=dict(sedan=((.415,-.0),(.715,.0)),hatch=((.505,-.0),(.705,-.0)),mini=((.555,-.0),(.875,.0)),suv=((.560,-.0),(.780,.0)),kei=((.480,-.0),(.695,.0)),hiace=((.585,-.0),(.740,.0)))
PLK=dict(sedan=(0,),hatch=(1,),mini=(2,),suv=(3,),kei=(4,),hiace=(5,))
def build(ks):
    """絵を 1 枚にまとめ、形を書き出す"""
    V={k:np.load('/tmp/w/car/v_%s.npz'%k) for k in ks};B={(k,v):V[k][v].shape[1::-1] for k in ks for v in SC};pos=pack({q:(w+4,h+4) for q,(w,h) in B.items()},S0,S0-STRIP);im=np.zeros((S0,S0,6),np.float32);use=0
    for (k,v),(x,y) in pos.items():
        q=V[k][v].astype(np.float32);h,w=q.shape[:2];q=np.pad(q,((0,4),(0,4),(0,0)),mode='edge');im[y:y+h+4,x:x+w+4]=q;use+=(h+4)*(w+4)
    print('絵のうまり',round(use/S0/(S0-STRIP)*100),'%')
    n=232;y0=S0-STRIP+4
    for j in range(5):im[y0:y0+n,j*(n+4):j*(n+4)+n]=wheel(j,n)
    px=5*(n+4)+4
    for j,q in enumerate(PL):x,y=px+(j%4)*136,y0+(j//4)*72;a=np.pad(plate(q),((2,2),(2,2),(0,0)),mode='edge');im[y:y+68,x:x+132]=a
    for j,(c,p,g,l) in enumerate(FLAT):x,y=px+j*48,y0+160;im[y:y+44,x:x+44]=[*c,p,g,l]
    wd={}
    for j,(t_,c,w,h,l) in enumerate(WORD):x,y=px+4*136+4,y0+j*52;im[y:y+h,x:x+w]=word(t_,c,w,h,l);wd[t_]=[round(v/S0,5) for v in(x+1,y+1,x+w-1,y+h-1)]
    def uvof(k,v,*a):
        if v=='flat':return((px+a[0]*48+22)/S0,(y0+160+22)/S0)
        if v=='wheel':j,x,y=a;return((j*(n+4)+n/2+x*n*.488)/S0,(y0+n/2-y*n*.488)/S0)
        if v=='plate':j,x,y=a;return((px+(j%4)*136+2+x*128)/S0,(y0+(j//4)*72+2+y*64)/S0)
        A0,A1,B0,B1=V[k]['r_'+v];x,y=pos[(k,v)];R=SC[v];return((x+(a[0]-A0)*R)/S0,(y+(B1-a[1])*R)/S0)
    sheet(im,OUT+'car.webp');export({k:(lambda q,k=k:model(k,q,uvof),T[k]['W']/2,T[k]['H']/2,T[k]['L']/2) for k in ks},'CBD',GAME+'part_cardat.js','cars.py',',F:'+json.dumps([[round(v,5) for v in uvof('', 'flat', j)] for j in range(len(FLAT))],separators=(',',':'))+',W:'+json.dumps(list(wd.values()),separators=(',',':')))
def sheet(im,path):
    """6 枚の絵（色 3・塗装・つや・光）を 1 枚の webp に。上が色、下の左が塗装の濃さ、下の右がつや（.8 から上は光る所）"""
    H,W=im.shape[:2];rgb=(np.clip(im[...,:3],0,1)**(1/2.2)*255+.5).astype(np.uint8);d=lambda a:np.asarray(Image.fromarray(np.clip(a*255+.5,0,255).astype(np.uint8)).resize((W//2,H//2),Image.BOX));g=np.where(im[...,5]>.3,.80+.20*im[...,5],im[...,4]*.75)
    o=np.zeros((H+H//2,W,3),np.uint8);o[:H]=rgb;o[H:,:W//2]=d(im[...,3])[...,None];o[H:,W//2:]=d(g)[...,None];Image.fromarray(o).save(path,quality=88,method=6);print(os.path.basename(path),o.shape,os.path.getsize(path)//1024,'KB')
def export(M,name,path,by,ex=''):
    """形を書き出す。M[車種]=(細かさ→形, 幅/2, 高さ/2, 長さ/2)"""
    D={};raw=b''
    for k,(f,w,h,l) in M.items():
        D[k]=dict(he=[w,h,l],q=[]);c=[]
        for q in range(3):
            P,N,U,F,I=f(q);nv=len(P);P=P-np.array([0,h,0]);assert np.abs(P).max()*6000<32767,k;b=(np.round(P*6000).astype('<i2').tobytes()+np.round(np.clip(U,0,1)*65535).astype('<u2').tobytes()+np.round(N*127).astype('i1').tobytes()+F.astype('u1').tobytes()+(b'\0' if (nv*4)%2 else b'')+I.astype('<u2').tobytes())
            D[k]['q'].append([len(raw),nv,len(I)]);raw+=b+b'\0'*(-len(b)%4);c.append(len(I))
        print(k,'面',*c)
    js='// 車の形（asset/town/'+by+' が書き出した物。手で直さない）\nconst '+name+'={T:'+json.dumps(D,separators=(',',':'))+ex+",b:'"+base64.b64encode(raw).decode()+"'};\n";open(path,'w',encoding='utf-8').write(js);print(os.path.basename(path),len(js)//1024,'KB')
if __name__=='__main__':
    from multiprocessing import Pool
    os.makedirs('/tmp/w/car',exist_ok=True);a=time.time();ks=[k for k in sys.argv[1:] if k in T] or list(T)
    if '-g' not in sys.argv:                                   # -g：絵の焼き付けを飛ばして、形とまとめだけ作り直す
        with Pool(min(4,len(ks))) as q:
            for k in q.imap_unordered(job,ks):print(k,round(time.time()-a,1),'秒',flush=True)
    if all(os.path.exists('/tmp/w/car/v_%s.npz'%k) for k in T):build(list(T))
