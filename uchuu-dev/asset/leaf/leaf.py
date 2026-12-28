# 木の葉と草の絵（uchuu/fp/x/lfa・lfb・lfc.webp。part_leaf.js が使う）を作る
#   python3 leaf.py pack [出力先] [lfa lfb lfc]   3 枚とも作って約 3 分。出力先を省くと uchuu/fp/x
#   python3 leaf.py 名前…                          その木だけの下見（/tmp/leaf_名前.png）
# embreex と scipy を使う（setup.sh model で入る）
# 札は 2 種類：f は枝先を正面から見た丸い茂み、s は横から見た小枝（根もとは下のまん中）。葉の大きさは、札 1 枚の本当の大きさ M（m）から決める
import sys,math,os,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from leafkit import *
from PIL import Image

def cols(r,n,L,j=.16):
    """色の一覧から選んで、少しずつばらつかせる"""
    C=np.array([lin(c) for c in L])[r.randint(len(L),size=n)];return C*(1+r.normal(0,j,(n,1)))*(1+r.normal(0,.05,(n,3)))
OVAL=[(0,0),(.14,.30),(.34,.50),(.55,.46),(.78,.26),(1,0)]          # くすの木など。まるい葉
LANC=[(0,0),(.12,.36),(.30,.50),(.52,.42),(.76,.20),(1,0)]          # けやき。先が細い
FAN=[(0,.02),(.42,.03),(.50,.10),(.72,.36),(.90,.50),(.985,.36),(1.,.10)]  # いちょう。長い柄と扇
PETAL=[(0,.10),(.3,.34),(.62,.50),(.86,.40),(1,.12)]

def outline(sp,kind):
    """茂みの輪郭：丸や四角に見えないように、でこぼこを付ける"""
    ph=sp.r.rand(4)*6.28
    def f(x,y,g=0.):
        dy=y-(.5 if kind=='f' else .52);th=np.arctan2(dy,x);n=.5+.28*np.sin(2*th+ph[0])+.30*np.sin(3*th+ph[1])+.24*np.sin(5*th+ph[2])+.14*np.sin(9*th+ph[3]);R=.480-.105*np.clip(n,0,1.15)-g
        if kind=='f': return np.hypot(x,dy)<R
        return (np.abs(x)/R)**2.3+(np.abs(dy)/(R+.005))**2.3<1.
    return f
def limbs(sp,kind,nb,spread,ln,sub,wood,rad,grav=.02,z=.8,lead=.80):
    """小枝の骨組み。葉を付ける細い枝の線の一覧を返す"""
    r=sp.r;tw=[];sp.lim=outline(sp,kind)
    def cut(P): # 札からはみ出す所で切る
        o=~sp.lim(P[:,0],P[:,1],.02);o[:2]=False;k=int(np.argmax(o)) if o.any() else len(P);return P[:max(k,2)]
    if kind=='s':
        m=curve((0,0,0),(r.normal(0,.10),1,0),lead,9,.07,r,.03);sp.tube(m,np.linspace(rad*1.5,rad*.5,len(m)),wood,6);tw.append((m,.45))
        for i in range(nb):
            t=.06+.86*(i+r.rand()*.6)/nb;p,d=at(m,t);sg=1 if i%2 else -1
            if not sp.lim(p[0],p[1],.03): continue
            an=spread*(1-.45*t)*sp.U(.8,1.2);ph=sp.U(-1.1,1.1)*z
            v=np.array([sg*math.sin(an)*math.cos(ph),math.cos(an),math.sin(an)*math.sin(ph)]);L=ln*(1.05-.62*t)*(.55+.45*min(1,t/.22))*sp.U(.8,1.2)
            b=cut(curve(p,v,L,9,.09,r,grav));sp.tube(b,np.linspace(rad*.7,rad*.25,len(b)),wood,5);tw.append((b,.14))
            for j in range(sub):
                u=sp.U(.18,.9);p2,d2=at(b,u);s2=1 if j%2 else -1;w=nz(d2+np.array([-d2[1],d2[0],0])*s2*sp.U(.6,1.1)+np.array([0,0,r.normal(0,.5)*z]));c=cut(curve(p2,w,L*sp.U(.32,.55),6,.10,r,grav));sp.tube(c,np.linspace(rad*.35,rad*.16,len(c)),wood,4);tw.append((c,.05))
    else:
        for i in range(nb):
            a=i*2.39996+r.normal(0,.25);q=math.sqrt((i+.5)/nb);p=np.array([math.cos(a)*q*.16,.5+math.sin(a)*q*.16,-.34+.10*q]);v=np.array([math.cos(a)*q*1.05,math.sin(a)*q*1.05,.95-.6*q]);L=(.30+.17*q)*sp.U(.80,1.12)
            b=curve(p,v,L,8,.10,r,0);b[:,2]-=np.linspace(0,1,len(b))**2*.06*q;b=cut(b);sp.tube(b,np.linspace(rad*.8,rad*.25,len(b)),wood,5);tw.append((b,.18))
            for j in range(sub):
                u=sp.U(.3,.95);p2,d2=at(b,u);w=nz(d2+r.normal(0,.75,3));c=cut(curve(p2,w,L*sp.U(.3,.5),6,.1,r,0));sp.tube(c,np.linspace(rad*.35,rad*.16,len(c)),wood,4);tw.append((c,.05))
    return tw
def dress(sp,tw,n,L,W,prof,cf,cb,face,kind,ang=.95,fold=.2,curl=.15,jit=.5,tip=2):
    """細い枝に、葉を互いちがいに付ける。face は葉の表が向く方向"""
    r=sp.r;tot=sum(np.linalg.norm(np.diff(t,axis=0),axis=1).sum()*(1-t0) for t,t0 in tw);B=[];A=[];N=[]
    for t,t0 in tw:
        ln=np.linalg.norm(np.diff(t,axis=0),axis=1).sum()*(1-t0);k=max(3,int(round(n*ln/tot)));u=t0+(1-t0)*(np.arange(k)+r.rand(k)*.7)/k;u[-tip:]=1.;p,d=at(t,u);sg=np.where(np.arange(k)%2,1,-1)[:,None];f=nz(np.array(face)[None]+r.normal(0,jit,(k,3)));s=nz(np.cross(d,f));g=np.where((u>=1)[:,None],.25,1.)
        B.append(p);A.append(nz(d*math.cos(ang)+s*sg*math.sin(ang)*g+r.normal(0,.22,(k,3))));N.append(f)
    B=np.concatenate(B);A=np.concatenate(A);N=np.concatenate(N);k=len(B);l=L*sp.U(.65,1.18,k);w=W*l/L*sp.U(.85,1.15,k);e=B+A*l[:,None]
    ok=sp.lim(e[:,0],e[:,1])&sp.lim(B[:,0],B[:,1])
    B,A,N,l,w=B[ok],A[ok],N[ok],l[ok],w[ok];k=len(B);sp.leaves(B,A,N,l,w,cols(r,k,cf),cols(r,k,cb,.10),prof,fold=r.normal(fold,.08,k),curl=r.normal(curl,.10,k));return k

def zelkova(kind,seed):
    sp=Sprig(seed);M=1.5;tw=limbs(sp,kind,19 if kind=='s' else 40,1.25,.60,7 if kind=='s' else 5,'#5a4a3c',.0055,.03)
    dress(sp,tw,3000,.066/M*1.25,.026/M*1.3,LANC,['#587a37','#648740','#4d6f31','#73923f','#45652c','#7f9c4a'],['#8a9c64','#7e9258'],(0,.45,.8) if kind=='s' else (0,.15,1),kind);return sp
def kusu(kind,seed):
    sp=Sprig(seed);M=1.5;tw=limbs(sp,kind,17 if kind=='s' else 34,1.2,.58,6,'#5c5140',.007,.04)
    dress(sp,tw,1700,.092/M*1.2,.044/M*1.25,OVAL,['#4b6b2c','#567732','#3f5d27','#64863a','#7f9c48','#38532a'],['#8c9c6c','#7f9160'],(0,.5,.75) if kind=='s' else (0,.15,1),kind,ang=.8,fold=.22,curl=.10,tip=4);return sp
def ginkgo(kind,seed):
    sp=Sprig(seed);M=1.3;tw=limbs(sp,kind,15 if kind=='s' else 30,1.05,.58,5,'#6a5c4a',.0075,.05)
    dress(sp,tw,1350,.092/M*1.2,.072/M*1.25,FAN,['#8fa23f','#a0ae45','#7f9638','#b4b348','#94a640','#c2b84e'],['#a3ad68','#98a55e'],(0,.3,.9) if kind=='s' else (0,.1,1),kind,ang=.75,fold=.08,curl=.16,tip=5,jit=.55);return sp
def cherry(kind,seed):
    """ソメイヨシノ：花が 4〜5 個ずつのかたまりで枝に付く。葉はほとんどない"""
    sp=Sprig(seed);r=sp.r;M=1.4;tw=limbs(sp,kind,17 if kind=='s' else 34,1.2,.58,5,'#4a3a34',.0065,.03);pts=[];ax=[]
    tot=sum(len(t) for t,_ in tw)
    for t,t0 in tw:
        ln=np.linalg.norm(np.diff(t,axis=0),axis=1).sum()*(1-t0);k=max(2,int(ln/.030));u=t0+(1-t0)*(np.arange(k)+r.rand(k)*.6)/k;p,d=at(t,u)
        for i in range(k):
            for q in range(r.randint(3,6)): v=nz(r.normal(0,1,3)+np.array([0,-.1,.55]));pts.append(p[i]+v*sp.U(.018,.034));ax.append(nz(v+r.normal(0,.3,3)+np.array([0,.1,.5])))
    pts=np.array(pts);ax=np.array(ax);ok=sp.lim(pts[:,0],pts[:,1],.014)
    pts,ax=pts[ok],ax[ok];n=len(pts);R=.036/M/2*1.30*sp.U(.85,1.15,n);a0=nz(np.cross(ax,r.normal(0,1,(n,3))));b0=np.cross(ax,a0);C=np.array([lin(c) for c in ['#f6dde6','#f3d2de','#f9e8ee','#efc6d5','#f4d8e2']])[r.randint(5,size=n)]
    for j in range(5):
        th=j*2*math.pi/5;d=a0*math.cos(th)+b0*math.sin(th);sp.leaves(pts+d*(R*.10)[:,None],d+ax*.28,ax,R*1.02,R*.92,C*(1+r.normal(0,.04,(n,1))),C*np.array([1.,.94,.96]),PETAL,fold=.10,curl=.10,kind=2)
    d=a0;sp.leaves(pts-a0*(R*.24)[:,None]+ax*(R*.10)[:,None],a0,ax,R*.48,R*.44,np.tile(lin('#c98a7a'),(n,1)),np.tile(lin('#a8606a'),(n,1)),PETAL,fold=0,curl=0,kind=2)
    dress(sp,tw,60,.05/M,.022/M,LANC,['#8a5a3c','#7d6a35','#6f7a38'],['#8a6a50'],(0,.4,.8),kind);return sp
def needles(sp,B,A,n,L,W,cf,cb,open_=(.35,.95),flat=0.):
    """針の葉：点 B から、向き A のまわりへ n 本ずつ開く"""
    r=sp.r;k=len(B);B=np.repeat(B,n,0);A=np.repeat(A,n,0);m=len(B);v=r.normal(0,1,(m,3));v[:,2]*=1-flat;v=nz(v-A*(v*A).sum(1,keepdims=True));th=sp.U(open_[0],open_[1],m)[:,None];d=nz(A*np.cos(th)+v*np.sin(th));l=np.repeat(np.broadcast_to(L,(k,)),n)*sp.U(.75,1.15,m)
    sp.leaves(B,d,r.normal(0,1,(m,3)),l,W,cols(r,m,cf,.14),cols(r,m,cb,.10),[(0,.42),(.7,.40),(1,0)],fold=0,curl=r.normal(.05,.06,m),kind=3)
def pine(kind,seed):
    """クロマツ：枝先の芽から針が放射状に開いた丸いかたまり"""
    sp=Sprig(seed);r=sp.r;M=1.25;tw=limbs(sp,kind,14 if kind=='s' else 26,1.25,.54,3,'#5b4a3a',.0085,.08);B=[];A=[]
    for t,t0 in tw:
        for u in ([1.,.86,.72,.56] if t0>.1 else [1.,.8,.55]):
            p,d=at(t,u);p=p+r.normal(0,.004,3)
            if sp.lim(p[0],p[1],.06): B.append(p);A.append(nz(d+np.array([0,.45,.25]) if kind=='s' else d+np.array([0,0,.7])))
    needles(sp,np.array(B),np.array(A),95,.115/M,.0030/M*1.5,['#3f5f30','#4d6f38','#35522a','#5b7d40','#688a48'],['#46653a','#557548'],(.25,1.25))
    needles(sp,np.array(B),np.array(A),14,.07/M,.0036/M*1.4,['#8a7a4a','#a08c58'],['#8a7a4a'],(.9,1.7));return sp
def sugi(kind,seed):
    """スギ：鎌の形の短い葉がびっしり付いた、縄のような細い枝の集まり。f は枝先のふさを外から見た所（まるく盛り上がり、両はしが垂れる）、s は横へ伸びる枝"""
    sp=Sprig(seed);r=sp.r;M=1.5;S=[]
    if kind=='f':
        sp.lim=outline(sp,'f');nb=56
        def cut(P): o=~sp.lim(P[:,0],P[:,1],.03);o[:2]=False;k=int(np.argmax(o)) if o.any() else len(P);return P[:max(k,2)]
        sag=lambda P:P-np.stack([P[:,0]*0,.55*P[:,0]**2-.03,P[:,0]*0],1)          # 両はしを垂らす
        for i in range(nb):                                                        # 奥の 16 本は、すき間からのぞく暗い枝。手前の 40 本は、まん中ほどこちらを向く
            k=i<16;n=16 if k else nb-16;h=i if k else i-16;a=h*2.39996+r.normal(0,.3);q=math.sqrt((h+.5)/n);c,s_=math.cos(a),math.sin(a);p=np.array([c*q*.20,.50+s_*q*.20,(-.52 if k else -.36)-.05*q]);v=np.array([c*q*(1.5 if k else 1.0),s_*q*(1.4 if k else .95),.5 if k else 1.-.62*q]);L=((.26 if k else .17)+.20*q)*sp.U(.78,1.15)
            b=curve(p,v,L,8,.11,r,-.03);b=cut(b);sp.tube(sag(b),np.linspace(.0045,.0018,len(b)),'#4a4a2c',5);S.append((b,.0))
            for j in range(12):
                u=sp.U(.05,.97);p2,d2=at(b,u);w=nz(d2*1.0+r.normal(0,.60,3)+np.array([0,-.10,.15]));S.append((cut(curve(p2,w,sp.U(.08,.17)*(1-.25*u),5,.10,r,-.02)),0.))
        S=[(sag(t),t0) for t,t0 in S]
    else:
        m=curve((0,0,0),(r.normal(0,.05),1,0),.90,11,.05,r,0);sp.tube(m,np.linspace(.011,.004,len(m)),'#4b392a',6);S=[(m,.45)];nb=30
        for i in range(nb):
            t=.05+.90*(i+r.rand()*.5)/nb;p,d=at(m,t);sg=1 if i%2 else -1;an=sp.U(.60,1.15)*(1-.35*t);L=.46*(1.02-.80*t)*(.5+.5*min(1,t/.2))*sp.U(.70,1.25);v=np.array([sg*math.sin(an),math.cos(an),r.normal(0,.45)])
            b=curve(p,v,L,7,.10,r,.05);sp.tube(b,np.linspace(.0055,.0022,len(b)),'#564a30',5);S.append((b,.10))
            for j in range(int(6+L*30)):
                u=sp.U(.10,.98);p2,d2=at(b,u);s2=1 if j%2 else -1;w=nz(d2*1.1+np.array([-d2[1],d2[0],0])*s2*sp.U(.45,1.0)+np.array([0,.12,r.normal(0,.6)]));S.append((curve(p2,w,sp.U(.07,.17)*(1-.3*u),5,.10,r,.04),0.))
    B=[];A=[];E=[]
    for t,t0 in S:
        ln=np.linalg.norm(np.diff(t,axis=0),axis=1).sum()*(1-t0);k=max(3,int(ln/.0062));u=t0+(1-t0)*(np.arange(k)+.5)/k;p,d=at(t,u);B.append(p);A.append(d);E.append(u if t0==0. else u*0)
    B=np.concatenate(B);A=np.concatenate(A);E=np.concatenate(E);ok=(np.abs(B[:,0])<.47)&(B[:,1]<.965)&(B[:,1]>.02);B,A,E=B[ok],A[ok],E[ok];new=E>.62                       # 枝先の新しい葉は、明るい黄緑
    needles(sp,B[~new],A[~new],7,.030/M*1.15,.0040/M*1.5,['#4a6236','#506838','#3e552d','#566f3c'],['#50663a','#5b7243'],(.35,.85))
    needles(sp,B[new],A[new],7,.028/M*1.15,.0040/M*1.5,['#637c42','#6c8446','#737f42','#5a7440'],['#5f7844','#6a8048'],(.30,.80))
    return sp
# ---------- 低い草木（lfc.webp）----------
def hedge(kind,seed):
    """刈りこんだ生け垣・庭木（マサキ、ツゲ）：3cm ほどの葉がびっしり。先に明るい新芽"""
    sp=Sprig(seed);M=.62;tw=limbs(sp,kind,16 if kind=='s' else 60,1.0,.48,5 if kind=='s' else 4,'#5a4d3a',.0055,.05)
    dress(sp,tw,1100 if kind=='s' else 2300,.036/M,.019/M*1.1,OVAL,['#41602a','#4b6d2f','#375225','#577c36','#6c9340','#2f4720'],['#7f9160','#73875a'],(0,.5,.75) if kind=='s' else (0,.12,1),kind,ang=.85,fold=.16,curl=.10,tip=4);return sp
def fern(kind,seed):
    """しだの葉 1 枚を上から：まん中の軸から羽のように分かれ、その 1 本ずつにも細かい葉が並ぶ"""
    sp=Sprig(seed);r=sp.r;m=curve((0,0,0),(.03,1,0),.985,16,.018,r,0);sp.tube(m,np.linspace(.006,.0018,len(m)),'#7c7a3e',5);B=[];A=[];L=[];n=34
    for i in range(n):
        t=.10+.89*(i/n);p,d=at(m,t);W=.33*math.sin(math.pi*min(1,(.16+.90*t))**.80)**.9+.012
        for sg in (1,-1):
            v=nz(np.array([sg*math.cos(.38+.25*t),math.sin(.38+.25*t),r.normal(-.05,.06)]));c=curve(p,v,W*sp.U(.93,1.05),7,.02,r,.012);k=max(3,int(W/.0125));u=(np.arange(k)+.4)/k;q,e=at(c,u);w=.050*(1-.80*u)*(W/.33)**.45
            sp.tube(c,np.linspace(.0022,.0008,len(c)),'#7f8a42',3)
            for s2 in (1,-1): B.append(q);A.append(nz(np.stack([-e[:,1]*s2,e[:,0]*s2,np.zeros(k)],1)+e*.45));L.append(w)
    B=np.concatenate(B);A=np.concatenate(A);L=np.concatenate(L);k=len(B);sp.leaves(B,A,np.array([[0,0,1.]])+r.normal(0,.22,(k,3)),L,L*.40,cols(r,k,['#5f8a38','#6b9740','#527c31','#78a34a'],.10),cols(r,k,['#7f9a58'],.1),[(0,.42),(.4,.50),(.8,.30),(1,0)],fold=.10,curl=.18);return sp
def blades(sp,n,x,h,w,cf,lean=.55,arch=.5,cb=None,seg=9,base=0.):
    """草の葉：根もとから立って、先が弧をえがいて垂れる"""
    r=sp.r;a=r.rand(n)*2*math.pi;out=np.stack([np.cos(a),np.zeros(n),np.sin(a)],1);H=sp.U(h[0],h[1],n);ln=np.abs(r.normal(0,lean,n))+.05;ar=np.abs(r.normal(arch,.22,n));P0=np.stack([r.normal(0,x,n),np.full(n,base),r.normal(0,x,n)],1)+out*x*.6
    t=np.linspace(0,1,seg)[None,:,None];up=np.array([0,1.,0]);C=P0[:,None]+up*(H[:,None,None]*(t-.42*ar[:,None,None]*t**2.6))+out[:,None]*(H*ln)[:,None,None]*(t*.5+t**2*ar[:,None,None]*.9)
    d=nz(np.gradient(C,axis=1));s=nz(np.cross(d,out[:,None]+np.array([0,.3,.8])));W=(sp.U(w[0],w[1],n)[:,None]*np.clip(np.minimum(.55+3*t[...,0],1)*(1-t[...,0]**2.2),.02,1))[...,None];l=C+s*W/2;q=C-s*W/2;c=cols(r,n,cf,.13);cb=c*.92 if cb is None else cols(r,n,cb,.1)
    for i in range(seg-1):
        for T in (np.stack([q[:,i],l[:,i],l[:,i+1]],1),np.stack([q[:,i],l[:,i+1],q[:,i+1]],1)):
            sp.T.append(T);k=.62+.38*min(1,i/(seg-1)*2.2);sp.CF.append(c*k);sp.CB.append(cb*k);sp.UV.append(np.broadcast_to(np.array([[.5,.6]]*3),(n,3,2)));sp.K.append(np.full(n,1))
    return C
GRN=['#5f7c35','#6d8a3c','#54702f','#7d9845','#8a9a4c']
def grass(kind,seed):
    """道ばたや野原の草の株。穂も少し"""
    sp=Sprig(seed);r=sp.r;blades(sp,150,.075,(.35,.82),(.008,.017),GRN+['#a39a5c'],.42,.62);blades(sp,60,.11,(.18,.42),(.008,.016),['#8f8a55','#a59c64','#6f7f3e'],.7,.7)
    C=blades(sp,13,.06,(.80,.99),(.0035,.0045),['#8d9450','#a39c5e'],.26,.22)
    for c in C: k=26;p,d=at(c,np.linspace(.74,1.,k));sp.leaves(p,nz(d+r.normal(0,.42,(k,3))),r.normal(0,1,(k,3)),.026,.007,cols(r,k,['#b7a86c','#a5975a','#c4b67c']),cols(r,k,['#a5975a']),[(0,.3),(.4,.5),(1,0)])
    return sp
def reed(kind,seed):
    """葦：細い茎に長い葉、先に茶色い穂"""
    sp=Sprig(seed);r=sp.r;blades(sp,46,.17,(.25,.60),(.010,.018),GRN+['#9a9550'],.32,.55)
    for i in range(24):
        c=curve((r.normal(0,.17),0,r.normal(0,.10)),(r.normal(0,.10),1,0),sp.U(.62,.93),10,.03,r,0);sp.tube(c,np.linspace(.0045,.002,len(c)),'#8c9150',5);k=8;u=sp.U(.12,.86,k);p,d=at(c,u);a=r.choice([-1,1],k);v=nz(np.stack([a*sp.U(.6,1.0,k),sp.U(.4,1.0,k),r.normal(0,.4,k)],1))
        sp.leaves(p,v,np.array([[0,.3,1.]])+r.normal(0,.3,(k,3)),sp.U(.20,.34,k),.016,cols(r,k,GRN+['#9a9550']),cols(r,k,['#8a9a5c']),[(0,.5),(.2,.5),(.6,.32),(1,0)],curl=r.normal(.45,.15,k))
        if i<17: k=70;q,e=at(c,np.linspace(.86,1.,k));sp.leaves(q,nz(e+r.normal(0,.45,(k,3))+np.array([.25,0,0])),r.normal(0,1,(k,3)),sp.U(.028,.060,k),.0055,cols(r,k,['#a58a63','#8c7050','#b9a27a']),cols(r,k,['#8c7050']),[(0,.4),(.5,.5),(1,0)],curl=.3)
    return sp
def flower(kind,seed):
    """野の花：草の中に、白・黄・紫の小さな花"""
    sp=Sprig(seed);r=sp.r;blades(sp,120,.16,(.25,.66),(.007,.014),GRN,.42,.55)
    for i in range(34):
        c=curve((r.normal(0,.16),0,r.normal(0,.10)),(r.normal(0,.28),1,r.normal(0,.2)),sp.U(.45,.86),8,.05,r,0);sp.tube(c,np.linspace(.0035,.002,len(c)),'#6b8a3c',4);col=['#efeae0','#e8c63c','#a884d0','#efeae0','#e58fb0'][r.randint(5)];R=sp.U(.026,.042);ax=nz(np.array([r.normal(0,.4),.55,.75]));a0=nz(np.cross(ax,r.normal(0,1,3)));b0=np.cross(ax,a0);m=r.randint(6,10);th=np.arange(m)/m*2*math.pi
        D=a0[None]*np.cos(th)[:,None]+b0[None]*np.sin(th)[:,None];sp.leaves(np.tile(c[-1],(m,1)),D+ax*.2,np.tile(ax,(m,1)),R,R*.55,cols(r,m,[col],.05),cols(r,m,[col],.05),PETAL,fold=.05,curl=.1,kind=2);sp.leaves(c[-1][None]-a0[None]*R*.3+ax*R*.15,a0[None],ax[None],R*.6,R*.6,lin('#d99a28')[None],lin('#d99a28')[None],PETAL,fold=0,curl=0,kind=2)
        k=4;p,d=at(c,sp.U(.1,.7,k));sp.leaves(p,nz(d+r.normal(0,.8,(k,3))),np.array([[0,.4,.9]]).repeat(k,0),.10,.026,cols(r,k,GRN),cols(r,k,GRN),LANC)
    return sp
def sasa(kind,seed):
    """クマザサ：森の下に生える、幅の広い笹。ふちが白く枯れる"""
    sp=Sprig(seed);r=sp.r
    for i in range(34):
        c=curve((r.normal(0,.20),0,r.normal(0,.14)),(r.normal(0,.35),1,r.normal(0,.3)),sp.U(.35,.80),8,.05,r,0);sp.tube(c,np.linspace(.005,.003,len(c)),'#7d8a4a',4);k=r.randint(5,8);u=np.concatenate([sp.U(.45,.95,k-2),[1.,1.]]);p,d=at(c,u);a=r.rand(k)*6.28;v=nz(np.stack([np.cos(a),sp.U(-.1,.7,k),np.sin(a)*.8],1));L=sp.U(.17,.27,k);ok=(np.abs(p[:,0]+v[:,0]*L)<.48)&(p[:,1]+v[:,1]*L<.97)&(p[:,1]+v[:,1]*L>.02)
        if not ok.any(): continue
        p,v,L=p[ok],v[ok],L[ok];k=len(p);f=np.array([[0,.75,.6]])+r.normal(0,.2,(k,3));cu=r.normal(.28,.1,k);sp.leaves(p,v,f,L,L*.25,cols(r,k,['#4d7034','#5a7f3b','#43632d','#668a44']),cols(r,k,['#7f9660']),LANC,fold=.08,curl=cu,kind=4)
    return sp
def bloom(kind,seed):
    """花だけ（白）。庭の花の株に、色をかけて使う"""
    sp=Sprig(seed);r=sp.r;sp.lim=outline(sp,'f');P=[]
    for _ in range(2600):
        q=np.array([r.uniform(-.47,.47),r.uniform(.03,.97)]);R=.052*r.uniform(.8,1.2)
        if sp.lim(q[0],q[1],.03) and all((q[0]-a[0])**2+(q[1]-a[1])**2>(.080 if r.rand()<.7 else .055)**2 for a in P): P.append((q[0],q[1],R))
    for x,y,R in P:
        ax=nz(np.array([x*.8+r.normal(0,.25),(y-.5)*.8+r.normal(0,.25)+.1,1.]));a0=nz(np.cross(ax,r.normal(0,1,3)));b0=np.cross(ax,a0);th=np.arange(5)/5*2*math.pi;D=a0[None]*np.cos(th)[:,None]+b0[None]*np.sin(th)[:,None];c=np.tile([[x,y,r.uniform(0,.05)]],(5,1));v=r.uniform(.72,1.);sp.leaves(c,D+ax*.35,np.tile(ax,(5,1)),R,R*.95,np.full((5,3),.80*v),np.full((5,3),.70*v),PETAL,fold=.10,curl=.12,kind=2)
        sp.leaves(c[:1]-a0[None]*R*.22+ax[None]*R*.14,a0[None],ax[None],R*.44,R*.40,np.array([[.62,.50,.22]]),np.array([[.6,.5,.2]]),PETAL,fold=0,curl=0,kind=2)
    return sp
SPEC=dict(hedge=(hedge,71),fern=(fern,83),grass=(grass,97),reed=(reed,101),flower=(flower,113),sasa=(sasa,127),bloom=(bloom,131),kusu=(kusu,11),zelkova=(zelkova,23),ginkgo=(ginkgo,31),cherry=(cherry,43),pine=(pine,53),sugi=(sugi,61))
def tile(name,kind,S=512,ss=3,na=5):
    f,sd=SPEC[name];sp=f(kind,sd+(kind=='s')*100);kw=dict(cherry=dict(trans=.6,amb=.70,sun=.50,aod=.10,vein=0),pine=dict(aod=.12),sugi=dict(aod=.12),bloom=dict(trans=.6,amb=.75,sun=.45,aod=.06,vein=0),fern=dict(aod=.08)).get(name,{})
    c,a,n=shoot(sp,S,ss,na,**kw);return c,a,n
# 絵の並び。lfa は くす・けやき・いちょう・桜、lfb は 松・杉（上の段が f、下の段が s）。lfc は低い草木（生け垣、しだ、草、葦、野の花、笹、花だけ、生け垣の小枝）
SHEET=[('lfa',512,[[(n,k) for n in ('kusu','zelkova','ginkgo','cherry')] for k in 'fs']),('lfb',512,[[(n,k) for n in ('pine','sugi')] for k in 'fs']),
       ('lfc',384,[[('hedge','f'),('fern','s'),('grass','s'),('reed','s')],[('flower','s'),('sasa','s'),('bloom','f'),('hedge','s')]])]
GAIN=dict(kusu=1.60,zelkova=1.45,ginkgo=1.0,cherry=1.10,pine=2.3,sugi=1.55,hedge=1.5,fern=.95,grass=1.25,reed=1.1,flower=1.1,sasa=1.0,bloom=1.25)   # 種類どうしの明るさをそろえる
def pack(out,only=None):
    from concurrent.futures import ProcessPoolExecutor
    SH=[h for h in SHEET if not only or h[0] in only];jobs=sorted({(n,k,S) for _,S,G in SH for L in G for n,k in L})
    with ProcessPoolExecutor(3) as ex: R=dict(zip(jobs,ex.map(_tile,jobs)))
    for f,S,G in SH:
        C=np.zeros((2*S,S*len(G[0]),3));A=np.zeros((2*S,S*len(G[0])))
        for j,L in enumerate(G):
            for i,(n,k) in enumerate(L): c,a=R[(n,k,S)];C[j*S:j*S+S,i*S:i*S+S]=c*GAIN[n];A[j*S:j*S+S,i*S:i*S+S]=a
        # 上半分が色、下半分がすけ具合（透明な絵のままだと、読みこむときに縁の色が消える機種がある）
        im=np.concatenate([srgb(C),np.repeat(A[...,None],3,-1)],0);Image.fromarray((np.clip(im,0,1)*255+.5).astype(np.uint8)).save(f'{out}/{f}.webp',quality=80,method=6);print(f,os.path.getsize(f'{out}/{f}.webp')//1024,'KB')
def _tile(a): c,al,_=tile(a[0],a[1],a[2],4,6);return c,al
if __name__=='__main__':
    import time
    if sys.argv[1:2]==['pack']: a=sys.argv[2:];o=a.pop(0) if a and not a[0].startswith('lf') else os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../uchuu/fp/x');pack(o,a);sys.exit()
    for nm in sys.argv[1:] or SPEC:
        t0=time.time();o=[]
        for k in 'fs':
            c,a,n=tile(nm,k,512,2,3);bg=np.array([.42,.55,.72]);im=c*a[...,None]*1.0+bg*(1-a[...,None]);o.append(srgb(im))
            m=a>.5;print(nm,k,'覆う割合',round(float(a.mean()),3),'明るさ',(c[m].mean(0)).round(3),'秒',round(time.time()-t0,1))
        Image.fromarray((np.concatenate(o,1)*255).astype(np.uint8)).save(f'/tmp/leaf_{nm}.png')
