#!/usr/bin/env python3
"""止まっているトラック（箱・ダンプ・ミキサー車）、軽トラック、路線バスの形と絵を作る。cars.py の道具（輪切りの形、焼き付け、図面）を使う。
出力：uchuu/fp/x/car2.webp（2048×1920。上 2048×1280 が塗装でない所の色、下左が塗装の濃さ、下右がつや）と、game/part_trkdat.js（形）
使い方：python3 trucks.py（約 40 秒）。-g を付けると、焼き付けを飛ばす"""
import sys,os,math,json,time,base64
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import cars as K
from cars import Cv,cv,ss,unit,box,T,DOORS,BLK,PLA,CHR,AMB,RED,WHT,gap,headlamp,taillamp,bars,rp,JG
from PIL import Image,ImageDraw,ImageFont,ImageFilter
OUT,GAME=K.OUT,K.GAME;TMP='/tmp/w/car/'
W2=2048;H2=1280;STR=232                                         # 絵の大きさと、下の帯
def text(C,s,x,y,h,col,g=.6,w=2,paint=False,mirror=False):
    """図面に文字を書く。(x,y) は左下、h は高さ（m）"""
    q=int(h*C.R*4);f=ImageFont.truetype(JG,q);im=Image.new('L',(int(q*len(s)*1.15)+40,int(q*1.5)));ImageDraw.Draw(im).text((20,q*.2),s,font=f,fill=255,stroke_width=w,stroke_fill=255);im=im.crop(im.getbbox())
    if mirror:im=im.transpose(Image.FLIP_LEFT_RIGHT)
    k=h*C.R/im.height;im=im.resize((max(1,int(im.width*k)),max(1,int(im.height*k))),Image.LANCZOS);m=np.zeros((C.H,C.W),np.float32);a=np.asarray(im,np.float32)/255;x0=int((x-C.x0)*C.R);y0=int((C.y1-y-h)*C.R);yy=slice(max(0,y0),min(C.H,y0+a.shape[0]));xx=slice(max(0,x0),min(C.W,x0+a.shape[1]));m[yy,xx]=a[:yy.stop-yy.start,:xx.stop-xx.start]
    if paint:C.a=C.a*(1-m);C.c=C.c*(1-m)[...,None]
    else:C.put(m,col,g)
    return im.width/C.R
# ================= 形の寸法 =================
def reg(k,**t):
    T[k]=t
    for q in('yb','yl','yc','yt','w'):t['f_'+q]=cv(*t[q])
    t['k']=k;t['ar']=t['r']*1.13;t.setdefault('zf',t['L']/2);t.setdefault('zr',-t['L']/2);DOORS[k]=t['door'];return t
def ins_cab(t):
    """運転席の中。計器の台、ハンドルの側の座席 2 つ、うしろの壁"""
    A=[];C=[]
    def add(b,c):A.append(b);C.append(np.tile(np.array(c,np.float32),(len(b),1)))
    W=t['W']/2;zf,zr=t['zf'],t['zr'];yc=float(t['f_yc']((zf+zr)/2));H=t['H'];zs=zr+(zf-zr)*.42
    add(box(-W*.94,yc-.35,zf-.55,W*.94,yc+.05,zf-.20),(.030,.030,.032));add(box(-W*.97,.4,zr+.04,W*.97,yc-.42,zf-.3),(.018,.018,.02));add(box(-W*.96,yc-.4,zr+.03,W*.96,H-.12,zr+.06),(.075,.075,.078))
    for sg in(1,-1):
        x=sg*W*.50;add(box(x-.24,yc-.42,zs-.06,x+.24,yc-.28,zs+.44),(.055,.055,.06));add(box(x-.23,yc-.34,zs-.18,x+.23,yc+.28,zs-.04),(.055,.055,.06));add(box(x-.12,yc+.31,zs-.20,x+.12,yc+.50,zs-.10),(.065,.065,.07))
    add(box(-W*.75,H-.30,zf-.60,-W*.30,H-.17,zf-.55),(.5,.5,.48));return np.concatenate(A),np.concatenate(C)
def ins_bus(t):
    A=[];C=[]
    def add(b,c):A.append(b);C.append(np.tile(np.array(c,np.float32),(len(b),1)))
    add(box(-1.18,.35,-5.1,1.18,.62,5.0),(.05,.05,.052));add(box(-1.18,1.0,4.45,1.18,1.32,4.95),(.03,.03,.032));add(box(-1.10,2.60,-5.0,1.10,2.64,4.7),(.55,.55,.52))
    for i in range(11):
        z=3.05-i*.74
        if -.9<z<.75 and 1:sides=(-1,)
        else:sides=(1,-1)
        for sg in sides:
            for x in(.50,.92):add(box(sg*x-.19,.95,z-.05,sg*x+.19,1.62,z+.02),(.035,.075,.19));add(box(sg*x-.19,.98,z,sg*x+.19,1.10,z+.40),(.035,.075,.19));add(box(sg*x-.16,1.58,z-.05,sg*x+.16,1.64,z+.0),(.62,.50,.05))
    for z in np.arange(4.0,-4.6,-1.48):
        for sg in(1,-1):add(box(sg*.30-.018,.6,z-.018,sg*.30+.018,2.6,z+.018),(.70,.52,.05))
    return np.concatenate(A),np.concatenate(C)
# ---- 図面
def cab_side(t):
    C=K.side({k:v for k,v in t.items() if k!='side'});kei=t['k']=='kcab'
    if not kei:
        C.put(C.poly([(1.55,.36),(1.80,.36),(1.80,.95),(1.55,.95)],.02),PLA,.2)
        for y in(.50,.74):C.dark(C.line([(1.58,y),(1.77,y)],.03),.3)
        C.put(C.poly([(2.98,1.20),(3.08,1.20),(3.08,1.27),(2.98,1.27)],.015),AMB,.8);C.dark(C.poly([(2.94,.36),(3.40,.36),(3.40,.66),(2.94,.66)],.02),.9)
        gap(C,[(2.93,.40),(2.93,.95),(3.34,1.02)],.007)
        text(C,'最大積載量 9500kg',1.66,1.015,.055,(.012,.012,.014),.5)
    return C
def cab_front(t):
    F=Cv(-.03,1.15,.25,2.6,460);yc=float(t['f_yc'](t['zf']))
    F.put(F.poly([(-.4,.93),(.60,.93),(.66,1.03),(.62,1.24),(-.4,1.24)],.03),BLK,.3)
    for y in(.965,1.025,1.085,1.145,1.205):F.put(F.line([(-.05,y),(.60,y)],.026),(.34,.35,.36),.8)
    F.put(F.line([(-.05,1.235),(.62,1.235)],.014),CHR,1.);gap(F,[(-.05,1.29),(.72,1.30),(1.02,1.33)],.009);gap(F,[(.74,.86),(.75,1.29)],.007)
    F.put((F.Y<.83).astype(np.float32),(.55,.56,.56),.45);F.dark(F.line([(-.05,.83),(1.2,.83)],.014),.12);F.put(F.poly([(-.4,.44),(.46,.44),(.50,.50),(.46,.60),(-.4,.60)],.02),BLK,.2)
    for y in(.48,.52,.56):F.put(F.line([(-.05,y),(.45,y)],.012),(.05,.05,.055),.4)
    headlamp(F,[(.58,.60),(.97,.61),(1.05,.66),(1.05,.77),(.97,.80),(.58,.79)],[(.70,.695,.062),(.865,.70,.052)],[([(.60,.775),(.98,.785)],.010)],[(.945,.63),(1.05,.66),(1.05,.77),(.945,.79)])
    F.put(F.circ(.80,.50,.045),BLK,.2);F.put(F.circ(.80,.50,.034),(.72,.74,.76),1.);text(F,'星海',.0,1.05,.0001,CHR) if 0 else None;K.emblem(F,1.09,1);return F
def cab_rear(t):
    B=Cv(-.03,1.15,.25,2.6,100);B.put(np.ones_like(B.X),(.05,.05,.052),.15);return B
def cab_top(t):
    C=Cv(t['zr']-.05,t['zf']+.05,-.03,1.15,120)
    for x in(.25,.70):C.dark(C.line([(t['zr']+.1,x),(t['zf']-.45,x)],.03,.006),.75)
    return C
def kcab_front(t):
    F=Cv(-.03,.80,.10,1.9,500);F.put(F.poly([(-.4,.60),(.30,.60),(.33,.66),(.30,.70),(-.4,.70)],.015),BLK,.3);F.put(F.line([(-.05,.65),(.29,.65)],.012),(.40,.41,.42),1.)
    headlamp(F,[(.38,.555),(.63,.555),(.70,.60),(.70,.72),(.64,.745),(.40,.735)],[(.50,.645,.052)],[],[(.60,.575),(.71,.60),(.71,.71),(.60,.73)]);F.put((F.Y<.50).astype(np.float32),PLA,.2);F.dark(F.line([(-.05,.50),(.8,.50)],.010),.2)
    F.put(F.poly([(-.4,.30),(.36,.30),(.38,.34),(.36,.39),(-.4,.39)],.01),BLK,.2);F.put(F.circ(.53,.36,.030),(.70,.72,.75),1.);gap(F,[(-.05,.80),(.60,.81),(.72,.84)],.007);K.emblem(F,.75,1);return F
def kcab_rear(t):
    B=Cv(-.03,.80,.10,1.9,140);B.put(B.poly([(-.3,1.02),(.56,1.02),(.54,1.52),(-.3,1.52)],.03),(.018,.02,.022),1.);return B
def bus_side(t):
    C=Cv(t['zr']-.05,t['zf']+.05,.1,3.12,200);z0,z1=t['zr'],t['zf'];yc=1.22;one=np.ones_like(C.X);C.put(one,(.80,.80,.77),.80)
    # 塗装の帯：腰の太い帯と、後ろへはね上がる帯
    def paint(m):C.a=C.a*(1-m);C.c=C.c*(1-m)[...,None];C.g=C.g*(1-m)+1*m
    paint(C.poly([(5.4,.92),(-1.6,.92),(-3.4,1.20),(-3.4,1.20),(5.4,1.20)],0));paint(C.poly([(-1.9,.92),(-3.2,1.2),(-3.7,2.95),(-5.4,2.95),(-5.4,.30),(-2.6,.30)],0));C.put(C.line([(5.4,.885),(-1.72,.885),(-2.95,1.13)],.022),(.62,.50,.05),.7)
    al=np.zeros((C.H,C.W),np.float32);Z=[4.62,3.62,2.34,1.06,-.22,-1.50,-2.78,-4.06,-5.02];top_=2.44;bot=1.30
    C.put(C.poly([(4.70,1.24),(-5.06,1.24),(-5.06,2.52),(4.70,2.52)],.06),(.014,.014,.016),.7)
    for a,b in zip(Z,Z[1:]):
        w=C.poly([(a-.035,bot),(b+.035,bot),(b+.035,top_),(a-.035,top_)],.05);al=np.maximum(al,w)
    C.gl=al*(1-C.line([(4.7,2.16),(-5.1,2.16)],.020))                                       # 上は、横に開く小さな窓
    C.put(C.line([(4.6,2.16),(-5.0,2.16)],.022),(.05,.05,.055),.5)
    for z in np.arange(4.5,-5.2,-.64):C.dark(C.line([(z,.36),(z,.88)],.005),.55)
    gap(C,[(5.2,.62),(-5.2,.62)],.005);C.dark(C.line([(5.2,.40),(-5.2,.40)],.05,.02),.6)
    for z,w in((1.9,.55),(-.9,.62),(-4.3,.75)):gap(C,[(z-w/2,.42),(z-w/2,.80),(z+w/2,.80),(z+w/2,.42)],.006,True)
    for wz in t['wz']:A=np.hypot(C.X-wz,C.Y-t['r']);C.put(np.clip(1-np.abs(A-t['ar'])/.03,0,1),(.02,.02,.022),.2)
    for z in(4.2,1.4,-1.6,-4.6):C.put(C.poly([(z-.05,.70),(z+.05,.70),(z+.05,.735),(z-.05,.735)],.01),AMB,.8)
    for z in(-3.8,-4.2,-4.6):
        for y in np.arange(.46,.80,.05):C.dark(C.line([(z-.14,y),(z+.14,y)],.018),.25)
    C.dark(C.line([(5.2,2.60),(-5.2,2.60)],.008),.5);return C
def bus_front(t):
    F=Cv(-.03,1.30,.1,3.12,260);F.put(np.ones_like(F.X),(.80,.80,.77),.80)
    def paint(m):F.a=F.a*(1-m);F.c=F.c*(1-m)[...,None];F.g=F.g*(1-m)+1*m
    paint(((F.Y>.92)&(F.Y<1.20)).astype(np.float32));F.put(F.line([(-.05,.885),(1.4,.885)],.022),(.62,.50,.05),.7)
    F.put(F.poly([(-.4,2.42),(1.02,2.42),(1.04,2.84),(-.4,2.84)],.05),(.012,.012,.014),.9)                  # 行き先の表示の黒い所
    headlamp(F,[(.62,.60),(1.06,.62),(1.12,.70),(1.10,.80),(1.02,.83),(.62,.81)],[(.735,.71,.070),(.905,.715,.058)],[([(.65,.80),(1.04,.815)],.012)],[(1.0,.64),(1.12,.70),(1.11,.79),(1.0,.81)])
    bars(F,[(-.4,.62),(.50,.62),(.54,.70),(.50,.80),(-.4,.80)],.02,4,.63,.79,.52,(.06,.06,.065),.012);F.put((F.Y<.56).astype(np.float32),(.10,.10,.105),.25);F.dark(F.line([(-.05,.565),(1.3,.565)],.012),.2)
    F.put(F.poly([(-.4,.36),(.55,.36),(.58,.42),(.55,.50),(-.4,.50)],.02),BLK,.2);F.put(F.circ(.80,.46,.045),(.72,.74,.76),1.);K.emblem(F,1.06,2)
    F.put(F.line([(.05,1.28),(.82,1.36)],.018),(.012,.012,.013),.3);F.put(F.line([(.10,1.255),(.95,1.262)],.014),(.012,.012,.013),.3);return F
def bus_rear(t):
    B=Cv(-.03,1.30,.1,3.12,240);B.c+=0;                                                                 # 後ろは塗装の色
    B.put(B.poly([(-.4,2.42),(.72,2.42),(.74,2.72),(-.4,2.72)],.03),(.012,.012,.014),.9);B.put(B.poly([(-.4,1.66),(.98,1.66),(.94,2.34),(-.4,2.34)],.07),(.016,.018,.020),1.);B.put(B.poly([(-.4,1.72),(.92,1.72),(.90,2.28),(-.4,2.28)],.05),(.030,.036,.040),1.);B.put(B.poly([(.2,1.72),(.55,1.72),(.90,2.28),(.55,2.28)],.01),(.044,.052,.057),1.)
    taillamp(B,[(.94,.92),(1.14,.92),(1.15,1.62),(.95,1.62)],[([(1.045,1.42),(1.045,1.56)],.13),([(1.045,.98),(1.045,1.08)],.13)],[(.965,1.14),(1.125,1.14),(1.125,1.20),(.965,1.20)],[(.965,1.24),(1.125,1.24),(1.125,1.37),(.965,1.37)])
    B.put((B.Y<.50).astype(np.float32),(.10,.10,.105),.25);gap(B,[(.86,.56),(.86,1.52),(-.05,1.52)],.008);gap(B,[(-.05,.54),(1.2,.54)],.007)
    for y in np.arange(.66,.95,.045):B.dark(B.line([(.05,y),(.74,y)],.020),.22)
    B.put(B.line([(-.05,1.555),(.90,1.555)],.018),(.62,.50,.05),.7);B.put(B.circ(.80,.42,.030),RED,.9);K.emblem(B,1.40,2);return B
def bus_top(t):
    C=Cv(t['zr']-.05,t['zf']+.05,-.03,1.30,80);C.put(np.ones_like(C.X),(.74,.74,.71),.5)
    for z in np.arange(4.4,-4.8,-1.15):C.dark(C.line([(z,-.05),(z,1.1)],.02,.006),.6)
    C.dark(C.line([(-5,1.0),(5,1.0)],.02,.008),.6);return C
reg('cab',L=1.88,W=2.2,H=2.50,zf=3.30,zr=1.42,wz=(2.35,),r=.45,tw=.28,sh=(.997,.990,.978),tb=.075,cowl=(3.27,3.12),back=(1.44,1.43),cz=(3.0,2.2,None,1.5),vf=2.28,nobk=1,frd=(.30,.10),wheel=0,mirror=1,inside=ins_cab,front=cab_front,rear=cab_rear,top=cab_top,side=cab_side,SC=dict(side=185,front=215,rear=50,top=70),
 yb=[(3.30,.42),(3.27,.36),(3.1,.34),(1.6,.40),(1.42,.42)],yl=[(3.3,.93),(1.42,.97)],yc=[(3.30,1.38),(3.26,1.42),(1.42,1.45)],
 yt=[(3.30,1.40),(3.285,1.47),(3.27,1.52),(3.13,2.26),(3.04,2.41),(2.75,2.485),(1.9,2.50),(1.52,2.47),(1.45,2.40),(1.42,2.32)],w=[(3.30,.99),(3.285,1.035),(3.24,1.075),(3.1,1.095),(1.6,1.10),(1.45,1.095),(1.42,1.08)],
 door=dict(z=(2.98,1.72,None,None),front=2.92,rear=1.84,hd=(1.98,),hy=.10))
DOORS['cab']['side']=0
reg('kcab',L=1.28,W=1.48,H=1.78,zf=1.70,zr=.42,wz=(1.10,),r=.27,tw=.165,sh=(.990,.972,.950),tb=.10,cowl=(1.66,1.36),back=(.44,.43),cz=(1.4,.9,None,.5),vf=1.56,nobk=1,frd=(.24,.08),wheel=2,mirror=1,inside=ins_cab,front=kcab_front,rear=kcab_rear,top=cab_top,side=cab_side,SC=dict(side=190,front=235,rear=110,top=70),
 yb=[(1.70,.27),(1.67,.21),(1.5,.19),(.5,.20),(.42,.22)],yl=[(1.70,.56),(.42,.60)],yc=[(1.70,.86),(1.66,.90),(1.3,.93),(.42,.95)],
 yt=[(1.70,.88),(1.685,.94),(1.66,.99),(1.42,1.56),(1.33,1.66),(1.15,1.73),(.8,1.765),(.52,1.75),(.45,1.70),(.42,1.62)],w=[(1.70,.62),(1.685,.67),(1.64,.71),(1.5,.733),(.55,.74),(.45,.735),(.42,.72)],
 door=dict(z=(1.42,.62,None,None),front=1.38,rear=.60,hd=(.74,)))
reg('bus',L=10.5,W=2.5,H=2.98,wz=(3.2,-3.0),r=.5,tw=.30,sh=(1.0,.998,.990),tb=.045,cowl=(5.22,5.10),back=(-5.235,-5.19),cz=(4.8,3.9,2.4,-5.0),rearv=1,nobk=1,vf=2.40,fy=1.9,frd=(.40,.30),wheel=1,mirror=1,inside=ins_bus,front=bus_front,rear=bus_rear,top=bus_top,side=bus_side,SC=dict(side=122,front=152,rear=130,top=40),
 yb=[(5.25,.42),(5.2,.36),(5.0,.33),(-5.0,.35),(-5.2,.40),(-5.25,.46)],yl=[(5.25,.90),(-5.25,.90)],yc=[(5.25,1.16),(5.2,1.20),(5.0,1.22),(-5.0,1.22),(-5.25,1.18)],
 yt=[(5.25,1.18),(5.235,1.26),(5.13,2.52),(5.05,2.80),(4.88,2.92),(4.5,2.97),(-4.75,2.97),(-5.02,2.93),(-5.13,2.84),(-5.19,2.62),(-5.24,1.28),(-5.25,1.20)],w=[(5.25,1.04),(5.235,1.13),(5.18,1.205),(5.03,1.245),(-5.03,1.245),(-5.18,1.21),(-5.25,1.10)],
 door=dict(z=(4.6,-5.0,None,None),front=4.6,rear=-5.0,hd=()))
# ================= 平らな板の絵（箱、荷台、扉、表示） =================
def flat6(C,k=1.):
    """図面を、色 3・塗装・つや・光の 6 枚にする"""
    return np.concatenate([C.c*k,((1-C.a)*C.sh*k)[...,None],(1-C.a+C.g)[...,None],C.l[...,None]],-1)
def noise(h,w,sx,sy,seed=1):
    from scipy.ndimage import gaussian_filter
    a=gaussian_filter(np.random.default_rng(seed).standard_normal((h,w)).astype(np.float32),(sy,sx),mode='wrap');return a/(a.std()+1e-6)
def boxside():
    C=Cv(0,4.6,0,1.8,138);C.put(np.ones_like(C.X),(.70,.705,.70),.55);p=(C.X/.1150)%1;C.c*=(1+.10*np.sin(p*2*math.pi)-.34*np.exp(-((p-.5)/.045)**2)+.14*np.exp(-((p-.60)/.04)**2))[...,None]
    def paint(m,k=1.):C.a=C.a*(1-m);C.c=C.c*(1-m)[...,None];C.g=C.g*(1-m)+.7*m;C.sh=C.sh*(1-m*(1-k))
    rib=1-.30*np.exp(-((p-.5)/.05)**2)
    paint(C.poly([(0,.34),(3.2,.34),(3.45,.50),(0,.50)]));paint(C.poly([(3.56,.34),(4.6,.34),(4.6,.50),(3.81,.50)]));w=text(C,'星海運輸',1.32,.78,.46,None,paint=True,w=6);text(C,'HOSHIMI UNYU',1.36,.60,.105,None,paint=True,w=3);C.sh*=np.where(C.a<.5,rib,1)
    m=C.circ(.86,.99,.25);paint(m);C.put(C.circ(.86,.99,.205),(.72,.72,.71),.55);paint(C.poly([(.86,1.16),(.905,1.035),(1.03,1.03),(.93,.955),(.965,.83),(.86,.905),(.755,.83),(.79,.955),(.69,1.03),(.815,1.035)]))
    for y0,y1 in((0,.085),(1.72,1.8)):
        C.put(((C.Y>=y0)&(C.Y<=y1)).astype(np.float32),(.44,.45,.46),.8)
        for x in np.arange(.05,4.6,.115):C.put(C.circ(x,(y0+y1)/2,.010),(.20,.20,.21),.6)
    for x0 in(0,4.54):C.put(((C.X>=x0)&(C.X<=x0+.06)).astype(np.float32),(.46,.47,.48),.8)
    for x in np.arange(.25,4.5,.82):C.put(C.poly([(x-.06,.115),(x+.06,.115),(x+.06,.145),(x-.06,.145)]),(.62,.03,.02),1.)
    n=noise(C.H,C.W,2.2,60,3);C.c*=(1-.07*np.clip(n,0,2)*ss(0,.4,C.Y))[...,None];d=(1-.30*ss(.30,.0,C.Y)*(1+.3*n))*(1-.22*ss(1.60,1.74,C.Y)*(C.Y<1.72));C.c*=d[...,None]*np.array([1,.985,.96])**ss(.6,0,C.Y)[...,None];C.sh*=d;return flat6(C)
def boxrear():
    C=Cv(-1.07,1.07,0,1.8,150);C.put(np.ones_like(C.X),(.70,.705,.70),.5);X=np.abs(C.X);f=lambda b:b.astype(np.float32)
    C.put(f((X>1.0)|(C.Y<.075)|(C.Y>1.735)),(.42,.43,.44),.8);C.put(f(((X>.985)&(X<1.0))|((np.abs(C.Y-.083)<.008)|(np.abs(C.Y-1.727)<.008))&(X<1)),(.012,.012,.013),.1);C.put(f(X<.012),(.012,.012,.013),.1)
    for s in(1,-1):
        for x in(.20,.60):
            C.dark(C.line([(s*x+.02,.05),(s*x+.02,1.75)],.045,.008),.7);C.put(C.line([(s*x,.04),(s*x,1.76)],.032),(.46,.47,.48),1.)
            for y in(.12,.62,1.12,1.68):C.put(C.poly([(s*x-.045,y-.03),(s*x+.045,y-.03),(s*x+.045,y+.03),(s*x-.045,y+.03)],.008),(.30,.31,.32),.7)
            C.put(C.line([(s*x,.52),(s*x-s*.17,.50)],.030),(.10,.10,.105),.5);C.put(C.poly([(s*x-s*.13-.03,.46),(s*x-s*.13+.03,.46),(s*x-s*.13+.03,.56),(s*x-s*.13-.03,.56)],.01),(.5,.5,.5),.8)
        for y in(.22,.66,1.10,1.55):C.put(C.poly([(s*.90,y-.03),(s*1.03,y-.03),(s*1.03,y+.03),(s*.90,y+.03)],.01),(.40,.41,.42),.8)
    def paint(m):C.a=C.a*(1-m);C.c=C.c*(1-m)[...,None];C.g=C.g*(1-m)+.7*m
    text(C,'星海',-.52,1.22,.24,None,paint=True,w=5);text(C,'運輸',.26,1.22,.24,None,paint=True,w=5);C.put(C.poly([(.70,.80),(.88,.80),(.88,.98),(.70,.98)],.01),(.75,.62,.05),.5);text(C,'安全第一',.712,.86,.036,(.02,.02,.02),.3,1)
    n=noise(C.H,C.W,2.5,40,5);d=(1-.34*ss(.45,.0,C.Y)*(1+.3*n))*(1-.05*np.clip(n,0,2));C.c*=d[...,None];C.sh*=d;return flat6(C)
def lampbar():
    C=Cv(-1.05,1.05,0,.20,190);C.put(np.ones_like(C.X),(.05,.05,.052),.3)
    for s in(1,-1):
        x=s*.80;C.put(C.poly([(x-.20,.03),(x+.20,.03),(x+.20,.17),(x-.20,.17)],.02),(.012,.012,.013),.6)
        for q,c,l in((s*.93,(.50,.012,.008),1.),(s*.80,(.60,.24,.03),.3),(s*.67,(.55,.56,.57),0.)):C.put(C.poly([(q-.055,.045),(q+.055,.045),(q+.055,.155),(q-.055,.155)],.012),c,1.,l);C.put(C.line([(q-.05,.10),(q+.05,.10)],.006),tuple(v*.5 for v in c),1.,l)
    return flat6(C)
def drum():
    """ミキサーの筒。横が 1 周、たてが前から後ろ。塗装の色は、らせんの帯だけ"""
    w,h=288,190;yy,xx=np.mgrid[0:h,0:w];u=(xx+.5)/w;v=(yy+.5)/h;s=np.abs(((u+v*1.55)*2)%1-.5)*2;m=ss(.66,.72,s);c=np.ones((h,w,3),np.float32)*np.array([.66,.665,.655]);n=noise(h,w,12,6,9);d=1-.10*np.clip(n,0,2)-.25*ss(.86,1.,v)-.1*np.exp(-((v-.33)/.004)**2)*3-.1*np.exp(-((v-.66)/.004)**2)*3
    c=c*(1-m)[...,None]*d[...,None];o=np.zeros((h,w,6),np.float32);o[...,:3]=c;o[...,3]=m*d;o[...,4]=.55;return o
def dumpside(w,seed):
    C=Cv(0,w,0,1.,110);f=lambda b:b.astype(np.float32);n=noise(C.H,C.W,14,9,seed);C.dark(f((C.Y>.90)&(C.Y<.915)),.4);C.dark(f((C.Y>.085)&(C.Y<.10)),.4)
    C.sh*=(1-.18*ss(.5,0,C.Y))*(1-.06*np.clip(n,0,2));k=ss(1.2,2.1,n+1.1*ss(.45,0,C.Y));C.put(k*.75,(.11,.075,.05),.1);C.put(np.clip(ss(.10,.0,C.Y),0,1)*.6,(.13,.105,.08),.1);return flat6(C)*np.array([1,1,1,1,.8,1])
def bedside(w):
    C=Cv(0,w,0,.29,190);p=(C.X/.10)%1;C.sh*=1-.10*np.sin(p*2*math.pi)*((C.Y>.05)&(C.Y<.24));C.dark(((np.abs(C.Y-.25)<.006)|(np.abs(C.Y-.045)<.006)).astype(np.float32),.45);n=noise(C.H,C.W,8,5,4);C.put(ss(1.3,2.2,n)*.5,(.12,.075,.05),.1)
    for x in(.18,w-.18):C.put(C.poly([(x-.05,.20),(x+.05,.20),(x+.05,.27),(x-.05,.27)],.008),(.10,.10,.105),.4)
    return flat6(C)
def busdoor(mid):
    w=1.22 if mid else .98;C=Cv(0,w,0,2.16,150);C.put(np.ones_like(C.X),(.80,.80,.77),.8);m=C.poly([(0,.34),(w,.34),(w,.62),(0,.62)]);C.a=C.a*(1-m);C.c=C.c*(1-m)[...,None];C.g=C.g*(1-m)+m
    C.put(C.poly([(.02,.02),(w-.02,.02),(w-.02,2.14),(.02,2.14)],.05),(.02,.02,.022),.4)
    for a,b in(((.06,w/2-.03),(w/2+.03,w-.06)) if not mid else ((.06,w-.06),)):
        C.put(C.poly([(a,.10),(b,.10),(b,2.08),(a,2.08)],.03),(.62,.62,.60),.7);C.put(C.poly([(a+.05,.42),(b-.05,.42),(b-.05,2.02),(a+.05,2.02)],.05),(.035,.042,.046),1.);C.put(C.poly([(a+.05,1.5),(b-.05,1.7),(b-.05,2.02),(a+.05,2.02)],.05),(.055,.065,.07),1.)
        C.put(C.line([(b-.10,.75),(b-.10,1.25)],.025),(.62,.50,.05),.8)
    text(C,'出口' if mid else '入口',w/2-.10,1.78,.09,(.78,.78,.75),.5,2);return flat6(C)
def led(s,w,h,R=170):
    """行き先の表示（橙の点）"""
    W,H=int(w*R),int(h*R);n=30;q=int(n*W/H);im=Image.new('L',(q*4,n*4));f=ImageFont.truetype(JG,int(n*4*.80));ImageDraw.Draw(im).text((q*2,n*2),s,font=f,fill=255,anchor='mm',stroke_width=3,stroke_fill=255);a=np.asarray(im.resize((q,n),Image.BOX),np.float32)/255;a=np.clip(a*1.5,0,1)
    yy,xx=np.mgrid[0:H,0:W];i=(xx*q//W);j=(yy*n//H);dx=(xx*q/W)%1-.5;dy=(yy*n/H)%1-.5;v=a[j,i];d=ss(.52,.30,np.hypot(dx,dy));o=np.zeros((H,W,6),np.float32);o[...,:3]=np.array([.012,.012,.014])+v[...,None]*(.45+.55*d)[...,None]*np.array([1.,.42,.05]);o[...,4]=.6;o[...,5]=(v>.35)*1.;return o
FL=K.FLAT[:4]+[((.105,.098,.088),0,.2,0),((.55,.012,.008),0,1.,1.),((0,0,0),.60,.8,0),((.74,.74,.71),0,.5,0),((.20,.205,.21),0,.7,0)]          # 黒・樹脂・塗装・めっき・荷台の鉄・赤い灯り・かげの塗装・白・灰の鉄
PL2=[K.PL[6],('青葉 130','き','・4-05',2),('みなと 200','あ','・230',2),('東ヶ丘 480','ふ','71-26',1)]
IM=dict(bs=boxside,br=boxrear,lb=lampbar,dr=drum,ds=lambda:dumpside(4.5,2),de=lambda:dumpside(2.12,6),ks=lambda:bedside(2.1),ke=lambda:bedside(1.44),bd=lambda:busdoor(0),bm=lambda:busdoor(1),l1=lambda:led('12  青葉台団地',1.72,.30),l2=lambda:led('12 青葉台',.86,.26,150))
# ================= ゲームの形 =================
class Geo:
    def __init__(s,uv,k=None,q=0):
        s.uv=uv;s.P,s.N,s.U,s.F,s.I=[],[],[],[],[]
        if k:P,N,U,F,I=K.model(k,q,uv);s.P,s.N,s.U,s.F,s.I=list(P),list(N),list(U),[0 if f==1 else f for f in F],list(I.ravel())      # 1 は、荷台の文字と帯の色に使う
    def v(s,p,n,u,f=2):s.P.append(p);s.N.append(unit(np.array(n,float)));s.U.append(u);s.F.append(f);return len(s.P)-1
    def quad(s,a,b,c,d,uv,f=2,n=None):
        a,b,c,d=(np.array(x,float) for x in(a,b,c,d));n=np.cross(b-a,d-a) if n is None else n
        if isinstance(uv,int):w=s.uv('','flat',uv);uv=[w]*4
        elif isinstance(uv,str):x0,y0,x1,y1=s.uv('','im',uv);uv=[(x0,y1),(x1,y1),(x1,y0),(x0,y0)]
        i=[s.v(p,n,u,f) for p,u in zip((a,b,c,d),uv)];s.I+= [i[0],i[1],i[2],i[0],i[2],i[3]]
    def box(s,x0,y0,z0,x1,y1,z1,uv,f=2,skip=''):
        for k,q in dict(r=((x1,y0,z1),(x1,y0,z0),(x1,y1,z0),(x1,y1,z1)),l=((x0,y0,z0),(x0,y0,z1),(x0,y1,z1),(x0,y1,z0)),t=((x0,y1,z1),(x1,y1,z1),(x1,y1,z0),(x0,y1,z0)),b=((x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1)),f=((x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)),k=((x1,y0,z0),(x0,y0,z0),(x0,y1,z0),(x1,y1,z0))).items():
            if k not in skip:s.quad(*q,uv.get(k,uv['*']) if isinstance(uv,dict) else uv,f)
    def ring(s,rows,n,at,uv,f=2,flip=False):
        """回した形。rows=[(進む長さ,半径,向き(進む,外))]、at(d,r,a)=場所と向き"""
        R=[]
        for i,(d,r,m) in enumerate(rows):
            row=[]
            for j in range(n+1):a=j/n*2*math.pi;p,nn=at(d,r,m,a);row.append(s.v(p,nn,uv(i,j/n),f))
            R.append(row)
        for a,b in zip(R,R[1:]):
            for j in range(n):t=[a[j],a[j+1],b[j+1],a[j],b[j+1],b[j]];s.I+=t[::-1] if flip else t
    def wheel(s,x,z,r,tw,q,inset=.10,rin=.60):
        """後ろの車輪（右と左）。外の面が奥まっている。tw は外の輪の幅"""
        n=[16,9,6][q]
        for g in(1,-1):
            wu=lambda k,a:s.uv('','wheel',0,k*math.cos(a),k*math.sin(a));rows=([(-tw,1.,(0,1)),(-.03,1.,(.3,.95)),(0,.90,(.95,.3)),(-.012,.66,(1,0)),(-inset,.60,(.8,-.6)),(-inset-.01,.0,(1,0))] if q==0 else [(.0,1.,(.8,.6)),(-.02,.0,(1,0))]);R=[]
            for d,k,(nx,nr) in rows:
                R.append([s.v([g*(x+d),r+math.sin(a)*k*r,z+math.cos(a)*k*r],(g*nx,nr*math.sin(a),nr*math.cos(a)),wu(k if k>.62 or k==0 else .62,a*g)) for a in(2*math.pi*i/n for i in range(n))][:1 if k==0 else None])
            for a,b in zip(R,R[1:]):
                for i in range(n):
                    j=(i+1)%n;t=[a[i],a[j],b[0]] if len(b)==1 else [a[i],a[j],b[j],a[i],b[j],b[i]]
                    if g>0:t=[w for k in range(0,len(t),3) for w in(t[k],t[k+2],t[k+1])]
                    s.I+=t
    def plate(s,j,y,z,nz,w=.165,h=.0825,x=0):
        U=[s.uv('','plate',j,a,b) for a,b in((0,1),(1,1),(1,0),(0,0))];s.quad((x-w*nz,y-h,z),(x+w*nz,y-h,z),(x+w*nz,y+h,z),(x-w*nz,y+h,z),U,2,(0,0,nz))
    def done(s):
        a=lambda v:np.array(v,float).reshape(-1,3);P,N,U,F,I=a(s.P),a(s.N),np.array(s.U,float),np.array(s.F),np.array(s.I).reshape(-1,3);e=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);return P,N,U,F,I[np.linalg.norm(e,axis=1)>1e-6]
def mirrors(g,x,y,z,h,q,sm=.09):
    if q>1:return
    for s in(1,-1):
        x0,x1=sorted((s*(x+.10),s*(x+.27)));g.box(x0,y,z-.045,x1,y+h,z+.045,{'*':1,'k':3})
        if q==0:g.box(*sorted((s*(x-.03),s*(x+.14))),0,0,0,0) if 0 else None;a,b=sorted((s*(x-.04),s*(x+.12)));g.box(a,y+h-.05,z-.015,b,y+h-.02,z+.015,0);g.box(a,y+.03,z-.015,b,y+.06,z+.015,0)
def chassis(g,q,z0=-3.28,z1=1.42):
    """車わく、燃料の筒、横の守りの棒、後ろの灯り、後ろの車輪 2 列"""
    for s in(1,-1):a,b=sorted((s*.36,s*.46));g.box(a,.62,z0,b,.86,z1,1,skip='fb' if q else 'f')
    for z in(-1.15,-2.35):g.wheel(1.08,z,.45,.52,q)
    if q>1:return
    g.box(-1.02,.47,z0-.07,1.02,.58,z0+.03,{'*':8});g.quad((1.05,.62,z0-.03),(-1.05,.62,z0-.03),(-1.05,.82,z0-.03),(1.05,.82,z0-.03),'lb',2,(0,0,-1));g.box(-1.04,.62,z0-.02,1.04,.82,z0+.04,0,skip='kb')
    for s in(1,-1):
        a,b=sorted((s*.99,s*1.03))
        for y in(.50,.72):g.box(a,y,-.62,b,y+.10,.95 if s<0 else -.02,8,skip='b')
        if q==0:
            for z in(-.5,.75 if s<0 else -.15):g.box(*sorted((s*.95,s*.99))[:1],.50,z,sorted((s*.95,s*.99))[1],.92,z+.05,1,skip='b')
            c,d=sorted((s*.62,s*1.06));g.box(c,.30,-2.90,d,.92,-2.88,0,skip='bt');g.box(c,.34,1.72,d,.80,1.74,0,skip='bt') if 0 else None
    n=12 if q==0 else 7;g.ring([(0,0,(1,0)),(0,.27,(1,0)),(0,.27,(0,1)),(.92,.27,(0,1)),(.92,.27,(1,0)),(.92,0,(1,0))][2:4] if q else [(0,.0,(-1,0)),(0,.27,(-1,0)),(0,.27,(0,1)),(.92,.27,(0,1)),(.92,.27,(1,0)),(.92,.0,(1,0))],n,lambda d,r,m,a:((.77+math.cos(a)*r,.66+math.sin(a)*r,.10+d),(math.cos(a)*m[1],math.sin(a)*m[1],m[0])),lambda i,u:g.uv('','flat',3))
    g.box(-1.0,.42,.98,-.62,.86,1.36,1,skip='b') if q==0 else None;g.plate(0,.50,z0-.075,-1,x=.55)
def truck(uv,q):
    g=Geo(uv,'cab',q);mirrors(g,1.10,1.55,3.06,.42,q);g.plate(0,.52,3.315,1) if q<2 else None;chassis(g,q);x,y0,y1,z0,z1=1.07,.95,2.75,-3.30,1.30
    g.quad((x,y0,z1),(x,y0,z0),(x,y1,z0),(x,y1,z1),'bs',1);g.quad((-x,y0,z0),(-x,y0,z1),(-x,y1,z1),(-x,y1,z0),'bs',1);g.quad((x,y0,z0),(-x,y0,z0),(-x,y1,z0),(x,y1,z0),'br',1);g.quad((-x,y0,z1),(x,y0,z1),(x,y1,z1),(-x,y1,z1),7);g.quad((-x,y1,z1),(x,y1,z1),(x,y1,z0),(-x,y1,z0),7);g.quad((-x,y0,z0),(x,y0,z0),(x,y0,z1),(-x,y0,z1),0)
    if q<2:                                                    # 角の柱と、上下のふち
        for s in(1,-1):
            a,b=sorted((s*1.055,s*1.095));g.box(a,y1-.07,z0-.01,b,y1+.0,z1+.01,3);g.box(a,y0-.02,z0-.01,b,y0+.06,z1+.01,3)
            if q==0:
                for z in(z0-.015,z1-.04):g.box(a,y0,z,b,y1,z+.055,3)
        for z in np.arange(1.0,-3.2,-.72):g.box(-1.0,.86,z-.03,1.0,.95,z+.03,1,skip='tb') if q==0 else None
    return g.done()
def dump(uv,q):
    g=Geo(uv,'cab',q);mirrors(g,1.10,1.55,3.06,.42,q);g.plate(1,.52,3.315,1) if q<2 else None;chassis(g,q);x,y0,y1,z0,z1=1.06,1.00,2.00,-3.25,1.25
    for s in(1,-1):
        a=[(s*x,y0,z1),(s*x,y0,z0),(s*x,y1,z0),(s*x,y1,z1)] if s>0 else [(s*x,y0,z0),(s*x,y0,z1),(s*x,y1,z1),(s*x,y1,z0)];g.quad(*a,'ds',0);i=s*(x-.05);a=[(i,y0+.05,z0),(i,y0+.05,z1),(i,y1,z1),(i,y1,z0)] if s>0 else [(i,y0+.05,z1),(i,y0+.05,z0),(i,y1,z0),(i,y1,z1)];g.quad(*a,4)
        c,d=sorted((s*(x-.06),s*(x+.055)));g.box(c,y1-.06,z0,d,y1+.03,z1+.02,2,0)
        if q<2:
            for z in np.linspace(z0+.08,z1-.10,7 if q==0 else 4):e,f=sorted((s*x,s*(x+.05)));g.box(e,y0+.02,z-.04,f,y1-.06,z+.04,{'*':2,'f':6,'k':6},0,skip='tb')
            c,d=sorted((s*(x-.02),s*(x+.045)));g.box(c,y0-.06,z0,d,y0+.05,z1,{'*':6},0,skip='t')
    g.quad((x,y0,z0),(-x,y0,z0),(-x,y1,z0),(x,y1,z0),'de',0);g.quad((-x,y0,z0+.05),(x,y0,z0+.05),(x,y1,z0+.05),(-x,y1,z0+.05),4);g.quad((-x,y0+.05,z1),(x,y0+.05,z1),(x,y0+.05,z0),(-x,y0+.05,z0),4);g.quad((-x,y0,z0),(x,y0,z0),(x,y0,z1),(-x,y0,z1),0)
    g.box(-x,y0,z1-.05,x,2.50,z1+.03,{'*':2,'k':4},0,skip='b');a=[(-x,2.50,z1+.03),(x,2.50,z1+.03),(x*.96,2.62,2.02),(-x*.96,2.62,2.02)];g.quad(a[3],a[2],a[1],a[0],2,0);g.quad(a[0],a[1],a[2],a[3],6,0);g.box(-x*.96,2.56,1.98,x*.96,2.63,2.03,2,0)                                       # 前の壁と、運転席の上のひさし
    if q==0:
        for z in(z0-.05,):
            for xx in(-.7,0,.7):g.box(xx-.04,y0+.05,z,xx+.04,y1-.05,z0,{'*':2,'l':6,'r':6},0,skip='f')
        g.box(-x-.03,y1-.02,z0-.06,x+.03,y1+.05,z0+.06,2,0)
        for s in(1,-1):g.box(*[v for v in(min(s*.18,s*.26),.86,-2.6)],max(s*.18,s*.26),1.0,.9,1,skip='tb')
    return g.done()
def mixer(uv,q):
    g=Geo(uv,'cab',q);mirrors(g,1.10,1.55,3.06,.42,q);g.plate(1,.52,3.315,1) if q<2 else None;chassis(g,q);n=[22,12,8][q];a=math.radians(11);ca,sa=math.cos(a),math.sin(a);cz,cy=-.85,1.86
    rows=[(1.86,.22),(1.80,.50),(1.05,.86),(.45,1.03),(-.30,1.08),(-.95,.98),(-1.90,.60),(-2.12,.56)] if q<2 else [(1.80,.45),(.45,1.03),(-.30,1.08),(-2.1,.56)];L=[]
    for i,(d,r) in enumerate(rows):
        d0,r0=rows[max(0,i-1)];d1,r1=rows[min(len(rows)-1,i+1)];m=unit(np.array([-(r1-r0),d1-d0],float));m=m if m[1]>0 else -m;L.append((d,r,(m[0],m[1])))
    def at(d,r,m,t):
        x,y=math.cos(t),math.sin(t);p=(x*r,y*r,d);n_=(x*m[1],y*m[1],m[0]);R=lambda q_:(q_[0],q_[1]*ca-q_[2]*sa*(1),q_[1]*sa+q_[2]*ca);p=R(p);return (p[0],cy+p[1],cz+p[2]),R(n_)
    x0,y0,x1,y1=uv('','im','dr');D=[d for d,_ in rows];g.ring(L,n,at,lambda i,u:(x0+(x1-x0)*u,y0+(y1-y0)*(D[0]-D[i])/(D[0]-D[-1])),1,True);c0,_=at(rows[-1][0]+.02,0,(0,1),0);ii=[at(rows[-1][0]+.02,.55,(-1,0),k/n*2*math.pi)[0] for k in range(n)]
    c=g.v(c0,(0,0,-1),uv('','flat',0));e=[g.v(p,(0,0,-1),uv('','flat',0)) for p in ii]
    for k in range(n):g.I+=[c,e[(k+1)%n],e[k]]
    if q<2:                                                    # 支えの台、投げ入れ口、流し口、はしご、水の筒
        for s in(1,-1):
            a_,b_=sorted((s*.46,s*.56));g.box(a_,.86,-2.72,b_,2.02,-2.58,2,0,skip='b');a_,b_=sorted((s*.40,s*.56));g.box(a_,.86,.72,b_,1.62,.90,2,0,skip='b');a_,b_=sorted((s*1.0,s*1.06));g.box(a_,.90,-2.95,b_,.98,.95,2,0) if q==0 else None
        g.box(-.62,1.92,-2.76,.62,2.04,-2.56,2,0);g.quad((.42,2.98,-2.70),(-.42,2.98,-2.70),(-.26,2.42,-2.86),(.26,2.42,-2.86),6,0,(0,.4,.9)) if 0 else None
        hp=[(-.46,3.04,-3.12),(.46,3.04,-3.12),(.46,3.04,-2.52),(-.46,3.04,-2.52)];hq=[(-.20,2.40,-3.00),(.20,2.40,-3.00),(.20,2.40,-2.70),(-.20,2.40,-2.70)]
        for i in range(4):j=(i+1)%4;g.quad(hq[j],hq[i],hp[i],hp[j],8);g.quad(hq[i],hq[j],hp[j],hp[i],0)
        g.quad((-.17,2.05,-2.80),(.17,2.05,-2.80),(.13,1.12,-3.36),(-.13,1.12,-3.36),8);g.quad((-.13,1.12,-3.36),(.13,1.12,-3.36),(.17,2.05,-2.80),(-.17,2.05,-2.80),8)
        if q==0:
            for xx in(.62,.90):g.box(xx,1.0,-2.98,xx+.03,2.5,-2.95,3)
            for y in np.arange(1.1,2.5,.27):g.box(.62,y,-2.98,.92,y+.025,-2.955,3)
            g.box(-1.02,1.0,.92,1.02,1.42,1.30,{'*':7},skip='b')
    return g.done()
def ktruck(uv,q):
    g=Geo(uv,'kcab',q);x,z0,z1=.735,-1.70,.40
    if q<2:
        for s in(1,-1):a,b=sorted((s*.75,s*.90));g.box(a,.98,1.33,b,1.16,1.40,{'*':1,'k':3},skip='b')
    if q<2:g.plate(3,.42,1.712,1);g.plate(3,.46,z0-.012,-1)
    for s in(1,-1):
        a=[(s*x,.60,z1),(s*x,.60,z0),(s*x,.89,z0),(s*x,.89,z1)] if s>0 else [(s*x,.60,z0),(s*x,.60,z1),(s*x,.89,z1),(s*x,.89,z0)];g.quad(*a,'ks',0);i=s*(x-.03);a=[(i,.64,z0),(i,.64,z1),(i,.89,z1),(i,.89,z0)] if s>0 else [(i,.64,z1),(i,.64,z0),(i,.89,z0),(i,.89,z1)];g.quad(*a,6,0)
        if q<2:c,d=sorted((s*(x-.03),s*x));g.quad((c,.89,z1),(d,.89,z1),(d,.89,z0),(c,.89,z0),2,0)
        a,b=sorted((s*.30,s*.36));g.box(a,.34,z0+.05,b,.52,z1,1,skip='tb');c,d=sorted((s*.44,s*.71));g.box(c,.26,-.66,d,.29,-.64,0) if 0 else None
        if q<2:c,d=sorted((s*.52,s*.71));g.box(c,.40,z0-.02,d,.54,z0+.02,{'*':0,'k':5});g.box(c,.10+.10,-1.50,d,.56,-1.485,0,skip='tb')
    g.quad((x,.60,z0),(-x,.60,z0),(-x,.89,z0),(x,.89,z0),'ke',0);g.quad((-x,.64,z0+.03),(x,.64,z0+.03),(x,.89,z0+.03),(-x,.89,z0+.03),6,0);g.quad((-x,.645,z1),(x,.645,z1),(x,.645,z0),(-x,.645,z0),4);g.box(-x,.54,z0,x,.60,z1,1,skip='t');g.wheel(.72,-1.15,.27,.165,q,.05)
    if q<2:                                                    # 運転席の後ろの、鳥居のような枠
        for s in(1,-1):a,b=sorted((s*.60,s*.645));g.box(a,.64,.33,b,1.56,.375,2,0,skip='b')
        for y in(1.52,1.24,.96):g.box(-.62,y,.335,.62,y+.035,.37,2,0)
        if q==0:g.box(-.62,.33,-.35,-.28,.52,.15,1);g.box(.30,.30,-.45,.62,.50,.05,1)
    return g.done()
def bus(uv,q):
    g=Geo(uv,'bus',q);x=1.2475
    if q<2:
        g.plate(2,.47,5.262,1);g.plate(2,.64,-5.262,-1);g.quad((x+.004,.36,4.52),(x+.004,.36,3.72-.02),(x+.004,2.50,3.70),(x+.004,2.50,4.52),'bd',0,(1,0,0));g.quad((x+.004,.36,.42),(x+.004,.36,-.78),(x+.004,2.50,-.78),(x+.004,2.50,.42),'bm',0,(1,0,0))
        y0,y1=2.47,2.77;zf=lambda y:5.135-(y-2.52)*.286+.022;g.quad((-.86,y0,zf(y0)),(.86,y0,zf(y0)),(.86,y1,zf(y1)),(-.86,y1,zf(y1)),'l1',2);g.quad((.60,2.44,-5.225),(-.60,2.44,-5.225),(-.60,2.70,-5.200),(.60,2.70,-5.200),'l2',2);g.quad((x+.006,2.50,3.50),(x+.006,2.50,2.62),(x+.0,2.76,2.62),(x+.0,2.76,3.50),'l2',2,(1,0,0))
        for s in(1,-1):
            a,b=sorted((s*1.22,s*1.42));g.box(a,1.62,5.28,b,2.02,5.36,{'*':1,'k':3});a,b=sorted((s*1.18,s*1.34));g.box(a,2.06,5.08,b,2.10,5.34,1) if q==0 else None
    g.box(-.86,2.94,-.6,.86,3.10,2.2,7,skip='b')
    if q==0:
        for z in(3.6,-2.6):g.box(-.32,2.94,z-.32,.32,3.03,z+.32,7,skip='b')
        for z in np.arange(-.4,2.1,.32):g.box(-.87,2.99,z,.87,3.06,z+.10,8,skip='tb')
    return g.done()
MODEL=dict(truck=(truck,2.75,2.2,6.6),dump=(dump,2.75,2.2,6.6),mixer=(mixer,3.06,2.2,6.6),ktruck=(ktruck,1.78,1.48,3.4),bus=(bus,3.10,2.5,10.5))
def job(k):
    V=K.bake(T[k]);np.savez(TMP+'v_%s.npz'%k,**{v:V[v][0].astype(np.float16) for v in V},**{'r_'+v:np.array(V[v][1]) for v in V});K.look(T[k],V).save(TMP+f'b_{k}.png');return k
def build():
    ks=['cab','kcab','bus'];V={k:np.load(TMP+'v_%s.npz'%k) for k in ks};A={(k,v):V[k][v].astype(np.float32) for k in ks for v in('side','front','rear','top')};A.update({('im',n):np.asarray(f(),np.float32) for n,f in IM.items()})
    pos=K.pack({q:(a.shape[1]+4,a.shape[0]+4) for q,a in A.items()},W2,H2-STR);im=np.zeros((H2,W2,6),np.float32);use=0
    for q,(x,y) in pos.items():a=np.pad(A[q],((0,4),(0,4),(0,0)),mode='edge');im[y:y+a.shape[0],x:x+a.shape[1]]=a;use+=a.shape[0]*a.shape[1]
    print('絵のうまり',round(use/W2/(H2-STR)*100),'%');n=224;y0=H2-STR+4;im[y0:y0+n,0:n]=K.wheel(3,n);px=n+4
    for j,q in enumerate(PL2):x=px+j*136;im[y0:y0+68,x:x+132]=np.pad(K.plate(q),((2,2),(2,2),(0,0)),mode='edge')
    for j,(c,p,g,l) in enumerate(FL):x=px+j*48;im[y0+80:y0+124,x:x+44]=[*c,p,g,l]
    def uvof(k,v,*a):
        if v=='flat':return((px+a[0]*48+22)/W2,(y0+80+22)/H2)
        if v=='wheel':_,x,y=a;return((n/2+x*n*.488)/W2,(y0+n/2-y*n*.488)/H2)
        if v=='plate':j,x,y=a;return((px+j*136+2+x*128)/W2,(y0+2+y*64)/H2)
        if v=='im':x,y=pos[('im',a[0])];h,w=A[('im',a[0])].shape[:2];return((x+.7)/W2,(y+.7)/H2,(x+w-.7)/W2,(y+h-.7)/H2)
        A0,A1,B0,B1=V[k]['r_'+v];x,y=pos[(k,v)];R=T[k]['SC'][v];return((x+(a[0]-A0)*R)/W2,(y+(B1-a[1])*R)/H2)
    K.sheet(im,OUT+'car2.webp');K.export({k:(lambda q,f=f:f(uvof,q),w/2,h/2,l/2) for k,(f,h,w,l) in MODEL.items()},'CBE',GAME+'part_trkdat.js','trucks.py')
if __name__=='__main__':
    from multiprocessing import Pool
    os.makedirs(TMP,exist_ok=True);a=time.time()
    if '-g' not in sys.argv:
        with Pool(3) as p:
            for k in p.imap_unordered(job,['bus','cab','kcab']):print(k,round(time.time()-a,1),'秒',flush=True)
    build()
