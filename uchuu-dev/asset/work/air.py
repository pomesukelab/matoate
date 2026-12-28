# 支援要請で飛んでくる機体と、落とす物、置いて使うセントリーガン。形は全部作り物（実在の機体には似せない）
# 座標：x=左+, y=上+, z=前+（m）。原点＝機体のまん中。セントリーガンだけは、真下の地面が原点
#   python3 mkw.py air bomber striker gunship cruise bomb sentry → python3 bake_air.py 名前…
from vehlib import *
from gunlib import PARTS
for _i in range(8): PARTS.setdefault(f'i{_i}',_i)
pi=math.pi
def se(hw,hh,n,cx,cy,N,a0=0,a1=2*pi,off=0): # 角の丸い断面（n=2 でだ円、大きいほど四角）
    P=[]; closed=abs(a1-a0-2*pi)<1e-6; M=N if closed else N+1
    for k in range(M):
        a=a0+(a1-a0)*k/N; c,s=math.cos(a),math.sin(a); P.append((cx+(hw+off)*math.copysign(abs(c)**(2/n),c),cy+(hh+off)*math.copysign(abs(s)**(2/n),s)))
    return P
class Skin: # 胴の形：前後の位置ごとの断面（z, 半幅, 半高, 中心の高さ, 角ばり）をなめらかにつなぐ
    def __init__(s,S): s.S=sorted(S,key=lambda q:-q[0])
    def at(s,z):
        S=s.S
        if z>=S[0][0]: return S[0][1:]
        for a,b in zip(S,S[1:]):
            if z>=b[0]:
                i=S.index(a); p=S[max(i-1,0)]; q=S[min(i+2,len(S)-1)]; t=(a[0]-z)/(a[0]-b[0]); o=[]
                for k in range(1,5):
                    m0=(b[k]-p[k])/(p[0]-b[0])*(a[0]-b[0]) if p is not a else b[k]-a[k]; m1=(q[k]-a[k])/(a[0]-q[0])*(a[0]-b[0]) if q is not b else b[k]-a[k]; t2=t*t;t3=t2*t; o.append((2*t3-3*t2+1)*a[k]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*b[k]+(t3-t2)*m1)
                return o
        return S[-1][1:]
    def ring(s,z,N,a0=0,a1=2*pi,off=0): hw,hh,cy,n=s.at(z); return [(x,y,z) for x,y in se(hw,hh,max(n,1.6),0,cy,N,a0,a1,off)]
    def pt(s,z,a,off=0): p=s.ring(z,1,a,a+.001,off)[0]; q=s.ring(z,1,a+.02,a+.021,off)[0]; r=s.ring(z-.05,1,a,a+.001,off)[0]; n=(Vector(q)-Vector(p)).cross(Vector(r)-Vector(p)).normalized(); n=n if n.dot(Vector((p[0],p[1]-s.at(z)[2],0)))>0 else -n; return Vector(p),n
def bm_rings(R,closed=True,cap=True):
    bm=bmesh.new(); V=[[bm.verts.new(p) for p in r] for r in R]; n=len(R[0])
    for a,b in zip(V,V[1:]):
        for k in range(n if closed else n-1): bm.faces.new((a[k],a[(k+1)%n],b[(k+1)%n],b[k]))
    if cap: bm.faces.new(V[0]); bm.faces.new(V[-1])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); return bm
def body(g,S,zs,mat,N=28,cut=None,b=0,part=None,ang=40): g.add(bm_rings([S.ring(z,N) for z in zs]),mat,b=b,ang=ang,cut=cut,part=part,th=46)
def patch(g,S,z0,z1,a0,a1,mat,off=.02,th=.03,nz=4,na=6,b=0,part=None): # 胴の表面に沿った板（窓、帯、点検口）
    zs=[z0+(z1-z0)*k/nz for k in range(nz+1)]; A=[S.ring(z,na,a0,a1,off) for z in zs]; B=[S.ring(z,na,a0,a1,off-th) for z in zs]; bm=bmesh.new(); VA=[[bm.verts.new(p) for p in r] for r in A]; VB=[[bm.verts.new(p) for p in r] for r in B]
    for i in range(nz):
        for k in range(na): bm.faces.new((VA[i][k],VA[i][k+1],VA[i+1][k+1],VA[i+1][k])); bm.faces.new((VB[i][k],VB[i+1][k],VB[i+1][k+1],VB[i][k+1]))
    for i in range(nz): bm.faces.new((VA[i][0],VA[i+1][0],VB[i+1][0],VB[i][0])); bm.faces.new((VA[i][na],VB[i][na],VB[i+1][na],VA[i+1][na]))
    for k in range(na): bm.faces.new((VA[0][k],VB[0][k],VB[0][k+1],VA[0][k+1])); bm.faces.new((VA[nz][k],VA[nz][k+1],VB[nz][k+1],VB[nz][k]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); g.add(bm,mat,b=b,ang=30,part=part,th=46)
def foil(c,t,N=7,cam=0): # 翼の断面（前の縁が 0、後ろの縁が c）
    X=[.5-.5*math.cos(pi*k/N) for k in range(N+1)]; y=lambda x:5*t*(.2969*math.sqrt(x)-.126*x-.3516*x*x+.2843*x**3-.1036*x**4); m=lambda x:cam*4*x*(1-x)
    return [(x*c,(y(x)+m(x))*c) for x in X]+[(x*c,(-y(x)+m(x))*c) for x in X[::-1][1:-1]]
def wing(g,st,mat,s=1,N=7,b=0,part=None,vert=False,tipround=True): # st=[(横の位置, 高さ, 前の縁の z, 長さ, 厚み[, ねじり])…] vert=立った翼（横の位置と高さを入れ替える）
    R=[]
    for q in st:
        x,y,zl,c,t=q[:5]; tw=q[5] if len(q)>5 else 0; r=[]
        for u,v in foil(c,t,N,.012 if not vert else 0): zz,yy=zl-u*math.cos(tw),v-u*math.sin(tw); r.append((s*x,y+yy,zz) if not vert else (s*(x+yy),y,zz))
        R.append(r)
    if tipround: x,y,zl,c,t=st[-1][:5]; d=c*t*.9; R.append([((s*(x+d),y+(p[1]-y)*.35,zl-c*.5+(p[2]-zl+c*.5)*.86) if not vert else (s*x+(p[0]-s*x)*.35,y+d,zl-c*.5+(p[2]-zl+c*.5)*.86)) for p in R[-1]])
    g.add(bm_rings(R),mat,b=b,ang=50,part=part,th=50)
def jet(g,x,y,z0,z1,r,mat='olive',lip='steel',fan=True,part=None,hot=True): # エンジンの筒：z1 が前
    L=z1-z0; ri=r*.80; g.lathe([(ri,z1-.10*L),(ri*1.02,z1-.02*L),(r*.90,z1),(r*.97,z1-.02*L),(r,z1-.10*L),(r*1.03,z1-.35*L),(r*.98,z1-.62*L),(r*.80,z0+.10*L),(r*.76,z0),(r*.68,z0),(r*.70,z0+.12*L),(ri*.9,z0+.3*L)],mat,x,y,0,26,True,part=part); g.lathe([(ri*1.0,z1-.03*L),(r*.90,z1+.012*L),(r*.985,z1-.03*L),(r*.99,z1-.07*L),(ri*1.01,z1-.09*L)],lip,x,y,0,26,True,part=part)
    g.cz(ri*.97,ri*.97,z1-.16*L,z1-.15*L,'black',x,y,24,b=0,part=part)
    if fan:
        for k in range(14): a=k/14*2*pi; g.add(bm_box(r*.13,ri*.72,.02*L),'dark',TRS(x+math.cos(a)*ri*.60,y+math.sin(a)*ri*.60,z1-.135*L,0,0,a-pi/2)@TRS(0,0,0,0,.6),b=0,part=part)
        g.lathe([(0,.10*L),(r*.10,.07*L),(r*.20,0),(0,0)],'steel',x,y,z1-.15*L,16,part=part)
    g.lathe([(r*.70,z0+.02*L),(r*.62,z0+.02*L),(r*.40,z0+.06*L),(r*.16,z0-.10*L),(0,z0-.14*L)],'dark',x,y,0,20,part=part)
    if hot: g.lathe([(r*.68,z0+.05*L),(r*.42,z0+.05*L),(r*.42,z0+.055*L),(r*.68,z0+.055*L)],'hot',x,y,0,22,True,part=part)
def aabomb(g,x,y,z,L=2.2,r=.20,mat='olive',band='warn',part=None,rx=0,seg=10): # 爆弾
    M=TRS(x,y,z,rx); g.add(bm_lathe([(0,L*.50),(r*.35,L*.47),(r*.80,L*.36),(r,L*.22),(r,-L*.12),(r*.72,-L*.30),(r*.42,-L*.40),(0,-L*.40)],seg),mat,M,b=0,ang=40,part=part); g.add(bm_lathe([(r*1.02,L*.20),(r*1.02,L*.15),(r*.9,L*.15),(r*.9,L*.20)],seg,True),band,M,b=0,part=part)
    for k in range(4): g.add(bm_prism([(r*.3,-L*.22),(r*1.35,-L*.38),(r*1.35,-L*.52),(r*.3,-L*.44)],-.012,.012,'xz'),'dark',M@TRS(0,0,0,0,0,k*pi/2+pi/4)@Matrix.Rotation(0,4,'X'),b=0,part=part)
def light(g,x,y,z,mat,r=.09,part=None): g.ball(r,x,y,z,mat,u=8,v=6,part=part)

# ================= 爆撃機 =================
def bomber():
    g=Gun('BOMBER','olive'); g.cur='i0'
    S=Skin([(17.4,.10,.10,-.42,2),(17.1,.62,.50,-.40,2),(16.0,1.20,1.02,-.26,2.1),(14.2,1.66,1.62,-.04,2.2),(11.5,1.86,1.92,.08,2.5),(4,1.90,1.96,.10,2.9),(-5,1.90,1.94,.12,2.9),(-9.5,1.66,1.62,.34,2.6),(-13.5,1.12,1.10,.72,2.3),(-16.4,.62,.62,1.02,2.1),(-17.4,.36,.36,1.10,2)])
    bay=(-4.6,5.6); body(g,S,[17.4,17.25,17.1,16.7,16,15.2,14.2,13,11.5,9,6.8,4,1,-2,-5,-7.3,-9.5,-11.5,-13.5,-15,-16.4,-17.4],'olive',30,cut=[at_(bm_box(2.3,2.6,bay[1]-bay[0]),0,-1.75,sum(bay)/2)])
    # 腹の扉（開いている）と、中の爆弾
    xw,zc,Lz=1.16,sum(bay)/2,bay[1]-bay[0]; g.box(2.28,.06,Lz-.02,0,-.50,zc,'dark',b=0); [g.box(.06,1.3,Lz-.02,s*1.12,-1.15,zc,'dark',b=0) for s in(1,-1)]; [g.box(2.28,1.3,.06,0,-1.15,z,'dark',b=0) for z in(bay[0]+.04,bay[1]-.04)]; [g.box(.10,1.2,.12,s*1.05,-1.10,bay[0]+.6+k*1.5,'olive',b=0) for k in range(7) for s in(1,-1)]
    for s in(1,-1): g.add(bm_box(.07,1.25,Lz-.1),'olive',TRS(s*1.22,-1.82,zc,0,0,s*.16)@TRS(0,-.55,0),b=.02); g.add(bm_box(.02,1.05,Lz-.4),'dark',TRS(s*1.22,-1.82,zc,0,0,s*.16)@TRS(-s*.045,-.55,0),b=0); [g.add(bm_box(.05,1.1,.10),'steel',TRS(s*1.22,-1.82,bay[0]+1.2+k*1.95,0,0,s*.16)@TRS(-s*.07,-.55,0),b=0) for k in range(5)]
    for i in range(4):
        for s in(1,-1): aabomb(g,s*.52,-.92,bay[0]+1.4+i*2.45,2.2,.23,'accent','warn',seg=9)
    # 操縦席の窓、鼻の下の感知器、横の窓
    for a0,a1 in((.36,.70),(.76,1.10),(1.16,1.50),(1.64,1.98),(2.04,2.38),(2.44,2.78)): patch(g,S,14.35,15.75 if .7<a0<2.1 else 15.35,a0,a1,'lens',.03,.05,3,3)
    patch(g,S,14.18,14.32,.30,2.84,'dark',.035,.05,1,14); g.lathe([(0,-.62),(.42,-.55),(.66,-.30),(.72,0),(.72,.12)],'dark',0,-1.78,12.2,20,rx=-pi/2); g.lathe([(0,-.50),(.24,-.44),(.40,-.24)],'lens',0,-1.86,12.45,16,rx=-pi/2-.5)
    for s in(1,-1):
        for k in range(5): patch(g,S,8.2+k*.62,8.55+k*.62,.22 if s>0 else pi-.42,.42 if s>0 else pi-.22,'lens',.02,.04,1,2)
        patch(g,S,6.1,7.4,-.30 if s>0 else pi-.40,.40 if s>0 else pi+.30,'dark',.012,.02,2,5); patch(g,S,6.18,7.32,-.26 if s>0 else pi-.36,.36 if s>0 else pi+.26,'olive',.026,.03,2,5)
    # 主翼：上に付いた、後ろへ傾いた長い翼。前の縁は金属
    W=[(.6,1.42,6.4,8.6,.135,.03),(2.2,1.50,5.6,7.9,.130,.03),(8.4,1.62,2.3,5.2,.115,.01),(20.2,2.02,-4.6,2.35,.10,-.02)]
    for s in(1,-1):
        wing(g,W,'olive',s,8); wing(g,[(20.15,2.02,-4.8,2.0,.10),(20.45,2.9,-5.6,1.2,.09),(20.62,3.6,-6.1,.7,.08)],'warn',s,5); light(g,s*20.35,2.10,-4.6,'red' if s>0 else 'glow',.12)
        g.box(1.0,.5,7.6,s*1.55,1.42,2.4,'olive',b=.2,seg=2)
        for x,y,z1,r in((6.6,.16,5.9,1.06),(13.0,.40,2.2,.98)):
            jet(g,s*x,y,z1-5.0,z1,r); zl=[q for q in(3.2,-.4)][0 if x<10 else 1]; g.ext([(z1-.9,y+r*.86),(z1-4.6,y+r*.70),(z1-5.6,y+r*1.22),(zl-2.0,y+r*1.34),(zl+.4,y+r*1.30)],.34,'olive',s*x,0,0,b=.08); g.torus(r*1.03,.05,'warn',s*x,y,z1-1.5,26,6)
        for x in(9.6,16.0): g.lathe([(0,.9),(.14,.6),(.20,.1),(.16,-1.0),(0,-1.9)],'olive',s*x,1.52 if x<10 else 1.76,-2.4 if x<10 else -4.6,10)
        # 尾翼：水平の板の両端に、立った板
        wing(g,[(.3,1.35,-12.6,3.9,.10),(6.3,1.72,-14.2,2.5,.09)],'olive',s,6); wing(g,[(6.30,.72,-14.6,2.3,.09),(6.30,1.7,-13.7,3.3,.095),(6.36,5.1,-15.4,1.9,.085)],'olive',s,6,vert=True); wing(g,[(6.355,4.55,-15.12,2.10,.10),(6.37,5.2,-15.45,1.85,.092)],'warn',s,6,vert=True); light(g,s*6.36,5.35,-16.4,'hot',.08)
    # 背中のふくらみ、空中線、尾の銃座
    g.lathe([(0,1.6),(.34,1.3),(.52,.5),(.52,-.8),(.30,-2.0),(0,-2.6)],'dark',0,2.02,8.6,18); [g.ext([(z,1.9),(z-.5,1.9),(z-.62,2.75),(z-.36,2.75)],.05,'olive',b=.01) for z in(11.2,-6.4)]; g.ball(.44,0,1.08,-17.5,'dark',u=16,v=10); [g.rod((s*.12,1.08,-17.7),(s*.14,1.02,-18.9),.05,.045,'steel',8) for s in(1,-1)]
    for s in(1,-1): patch(g,S,-7.4,-6.6,.0 if s>0 else pi-.55,.55 if s>0 else pi,'warn',.012,.02,1,4)
    g.meta=dict(part={},bay=[bay[0],bay[1]],span=20.6,eng=[[6.6,.16,.7],[13.0,.40,-3.0]]); return g
def at_(bm,*a): bm.transform(TRS(*a)); return bm

# ================= 攻撃機（前へ傾いた翼、鼻の下の大きな機関砲） =================
def striker():
    g=Gun('STRIKER','olive'); g.cur='i0'
    S=Skin([(8.6,.06,.06,-.10,2),(8.2,.24,.22,-.08,2),(7.0,.50,.52,.0,2.1),(5.2,.72,.86,.14,2.2),(2.8,.86,1.06,.20,2.4),(0,.92,1.02,.16,2.8),(-3.2,.90,.88,.14,3.0),(-6.0,.70,.62,.18,2.8),(-7.8,.42,.36,.22,2.4)])
    body(g,S,[8.6,8.45,8.2,7.6,7,6.1,5.2,4,2.8,1.4,0,-1.6,-3.2,-4.6,-6,-7,-7.8],'olive',24)
    # 風防
    C=Skin([(6.5,.06,.05,.70,2),(6.1,.30,.24,.78,2),(5.0,.50,.62,.86,2),(3.6,.52,.74,.92,2),(2.2,.42,.52,.98,2),(1.0,.18,.16,1.05,2)]); g.add(bm_rings([C.ring(z,18) for z in(6.5,6.35,6.1,5.6,5,4.3,3.6,2.9,2.2,1.6,1.0)]),'lens',b=0,ang=60,th=60); [patch(g,C,z,z+.09,-.1,pi+.1,'olive',.02,.04,1,12) for z in(5.1,3.7,2.35)]; patch(g,C,1.0,6.45,pi/2-.05,pi/2+.05,'olive',.018,.04,10,1) if False else None
    for s in(1,-1):
        # 横の空気取り入れ口とエンジン
        g.add(bm_cvx([(s*x,y,z) for x,y,z in[(.70,-.55,2.6),(1.62,-.45,2.2),(1.66,.55,2.5),(.72,.74,3.1),(.70,-.62,-3.6),(1.66,-.52,-3.6),(1.70,.60,-3.6),(.72,.78,-3.6),(.60,-.40,-6.6),(1.36,-.36,-6.6),(1.40,.52,-6.6),(.60,.60,-6.6)]]),'olive',b=.10,seg=2,ang=16); g.add(bm_cvx([(s*x,y,z) for x,y,z in[(.82,-.44,2.72),(1.54,-.36,2.36),(1.56,.46,2.62),(.84,.62,3.08),(.86,-.40,2.2),(1.50,-.32,1.9),(1.52,.42,2.1),(.88,.58,2.6)]]),'black',b=0,ang=16); g.add(bm_cvx([(s*x,y,z) for x,y,z in[(.70,-.60,2.60),(1.70,-.50,2.18),(1.70,-.40,2.22),(.70,-.50,2.64),(.70,-.62,2.2),(1.70,-.52,1.8),(1.70,-.42,1.84),(.70,-.52,2.24)]]),'steel',b=0)
        g.lathe([(.62,-6.3),(.64,-7.0),(.55,-8.0),(.47,-8.35),(.42,-8.35),(.46,-7.9),(.50,-7.2)],'dark',s*.98,.08,0,20,True); g.cz(.46,.46,-7.42,-7.40,'hot',s*.98,.08,18,b=0); [g.lathe([(.565,z),(.60,z-.03),(.565,z-.06)],'steel',s*.98,.08,0,20,True) for z in(-7.5,)]
        # 前へ傾いた主翼と、小さな前の翼、外へ開いた 2 枚の尾翼
        wing(g,[(1.2,.20,-.4,4.4,.085),(1.9,.22,-.2,4.0,.080),(7.9,.10,2.7,1.45,.065)],'olive',s,7); wing(g,[(7.72,.10,2.62,1.55,.070),(8.0,.10,2.75,1.35,.066)],'warn',s,5,tipround=False); light(g,s*8.05,.10,2.2,'red' if s>0 else 'glow',.07); g.lathe([(0,1.1),(.09,.8),(.11,0),(.08,-1.0),(0,-1.3)],'dark',s*7.95,.10,2.1,10)
        wing(g,[(.66,.42,5.0,1.5,.07),(2.7,.50,4.2,.62,.06)],'olive',s,5)
        M=TRS(s*1.42,.42,0,0,0,-s*.42); h=Gun('x','olive'); wing(h,[(0,0,-4.3,3.0,.07),(0,2.9,-6.2,1.25,.06)],'olive',1,5,vert=True); add_tris(g,h,M,'olive'); h=Gun('x','olive'); wing(h,[(0,2.45,-5.9,1.44,.075),(0,2.95,-6.24,1.20,.068)],'warn',1,5,vert=True,tipround=False); add_tris(g,h,M,'warn')
        # 翼の下：ロケットの筒と小さな爆弾
        for x,z in((3.3,1.0),(5.2,1.9)):
            g.box(.10,.34,1.2,s*x,-.10,z-.6,'olive',b=.02); g.lathe([(.0,.95),(.18,.92),(.25,.80),(.25,-.85),(.20,-.95),(0,-.95)],'accent',s*x,-.48,z-.5,14); [g.cz(.045,.045,z+.41,z+.425,'black',s*x+.13*math.cos(k/6*2*pi),-.48+.13*math.sin(k/6*2*pi),8,b=0) for k in range(6)]
        aabomb(g,s*2.25,-.62,-1.2,1.9,.17,'accent','warn',seg=9); g.box(.08,.36,.8,s*2.25,-.22,-1.2,'olive',b=.02)
    # 鼻の下の機関砲：回る 7 本の銃身と、長い覆い
    g.add(bm_cvx(sym([(.34,-.62,6.4),(.40,-1.18,5.6),(.36,-1.42,3.6),(.30,-1.36,-.6),(.44,-.66,-1.4),(.46,-.60,5.4),(.20,-.72,6.7)])),'dark',b=.05,ang=16); [g.rod((.13*math.cos(k/7*2*pi),-.98+.13*math.sin(k/7*2*pi),5.6),(.13*math.cos(k/7*2*pi),-.98+.13*math.sin(k/7*2*pi),8.2),.042,.038,'steel',8) for k in range(7)]; [g.lathe([(.13,z),(.20,z),(.20,z+.09),(.13,z+.09)],'dark',0,-.98,0,16,True) for z in(6.9,7.9)]
    patch(g,S,-2.6,-1.9,.55,pi-.55,'warn',.012,.02,1,8); g.ext([(-.6,1.1),(-1.4,1.1),(-1.6,1.75),(-1.2,1.75)],.04,'olive',b=.01)
    g.meta=dict(part={},mz=[0,-.98,8.3],span=8.1,eng=[[.98,.08,-8.3]]); return g
def add_tris(g,h,M,mat): # 別に作った形を、傾けて足す
    P=np.array(h.pos).reshape(-1,3); N=np.array(h.nor).reshape(-1,3); R=np.array(M)[:3,:3]; T=np.array(M)[:3,3]; g.pos+=[tuple(p) for p in P@R.T+T]; g.nor+=[tuple(p) for p in N@R.T]; n=len(P)//3; g.mat+=[MI[mat]]*n; g.part+=[PARTS[g.cur]]*n; g.piece+=[g.np]*n; g.np+=1

# ================= ガンシップ（4 つの筒の中の回転翼で浮き、左の横から撃つ） =================
def gunship():
    g=Gun('GUNSHIP','olive'); g.cur='i0'
    S=Skin([(13.4,.30,.26,-.50,2.2),(12.8,1.10,.90,-.42,2.4),(11.2,1.90,1.70,-.16,2.8),(8.5,2.30,2.22,.05,3.4),(2,2.36,2.34,.10,3.8),(-5,2.36,2.30,.14,3.8),(-9,1.96,1.80,.62,3.2),(-12.5,1.20,1.05,1.30,2.6),(-15.2,.56,.52,1.80,2.2)])
    body(g,S,[13.4,13.2,12.8,12.1,11.2,10,8.5,5.5,2,-1.5,-5,-7,-9,-10.8,-12.5,-14,-15.2],'olive',28)
    # 虫の目のような操縦席の窓
    for a0,a1,z0,z1 in((.30,.72,10.3,12.3),(.80,1.18,10.6,12.6),(1.26,1.52,10.6,12.7),(1.62,1.88,10.6,12.7),(1.96,2.34,10.6,12.6),(2.42,2.84,10.3,12.3)): patch(g,S,z0,z1,a0,a1,'lens',.03,.05,4,3)
    for a0,a1 in((-.62,-.22),(pi+.22,pi+.62)): patch(g,S,10.9,12.4,a0,a1,'lens',.03,.05,3,3)
    # 背中のエンジン 2 つと、排気
    for s in(1,-1): g.add(bm_cvx([(s*x,y,z) for x,y,z in[(.30,2.2,5.6),(1.55,2.0,5.6),(1.40,3.0,5.0),(.45,3.1,5.0),(.30,2.2,-3.6),(1.60,2.0,-3.6),(1.40,2.9,-3.2),(.45,3.0,-3.2)]]),'olive',b=.10,seg=2,ang=16); g.box(.86,.62,.10,s*.93,2.58,5.42,'black',b=0,rx=-.6) ; g.lathe([(.40,-.2),(.46,-.9),(.40,-1.7),(.32,-1.7),(.34,-.9)],'dark',s*.93,2.55,-3.2,16,True); g.cz(.33,.33,-4.0,-3.98,'hot',s*.93,2.55,14,b=0); [g.box(.9,.05,.34,s*.93,3.04,3.6-k*.55,'dark',b=0,rx=.5) for k in range(5)]
    # 4 つの筒と腕
    fans=[(7.7,5.6),(-7.7,5.6),(7.7,-6.0),(-7.7,-6.0)]; Rf=3.05; yf=1.15
    for i,(x,z) in enumerate(fans):
        s=1 if x>0 else -1; g.lathe([(Rf,-.62),(Rf+.10,-.70),(Rf+.34,-.45),(Rf+.42,.10),(Rf+.30,.58),(Rf+.12,.72),(Rf-.02,.60),(Rf,.0)],'olive',x,yf,z,40,True,rx=-pi/2); g.lathe([(Rf+.415,-.04),(Rf+.46,.0),(Rf+.46,.18),(Rf+.40,.22)],'warn',x,yf,z,40,True,rx=-pi/2)
        for k in range(3): a=k*2*pi/3+pi/2; g.add(bm_box(.16,.12,Rf-.3),'dark',TRS(x,yf-.42,z,0,a)@TRS(0,0,Rf/2+.12),b=.03)
        g.lathe([(0,-.62),(.34,-.55),(.44,-.30),(.44,.02),(0,.02)],'dark',x,yf,z,18,rx=-pi/2)
        wing(g,[(1.7,yf-.18,z+1.25,2.5,.20),(4.9,yf-.05,z+.95,1.9,.18)],'olive',s,6,tipround=False); g.box(.5,.42,2.2,s*4.7,yf,z,'olive',b=.10,seg=2); light(g,x+s*(Rf+.46),yf+.05,z,'red' if s>0 else 'glow',.10)
        for k in range(5): # 回転翼
            a=k/5*2*pi; bm=bm_rings([[(r,.26*math.sin(tw)*u*c+v*c*.5,.0+u*c*math.cos(tw)) for u,v in((-1,0),(-.3,.10),(.6,.07),(1,0),(.4,-.06),(-.4,-.07))] for r,c,tw in((.36,.26,.7),(1.4,.30,.45),(2.92,.22,.25))]); g.add(bm,'dark',TRS(x,yf+.12,z,0,a),b=0,ang=60,part=f'i{i+1}')
        g.lathe([(.40,-.06),(.40,.18),(.26,.34),(0,.40)],'steel',x,yf+.06,z,16,rx=-pi/2,part=f'i{i+1}'); g.torus(2.93,.035,'warn',x,yf+.12,z,40,5,rx=pi/2,part=f'i{i+1}')
    # 左の横の砲：長い主砲、2 連の機関砲、回る機銃
    def port(z,w,h): g.box(.30,h,w,2.32,-.20,z,'dark',b=.05); g.box(.10,h*.72,w*.74,2.46,-.20,z,'black',b=0)
    port(4.6,1.5,1.5); port(.6,1.9,1.5); port(-3.8,2.2,1.8)
    A=lambda z:TRS(2.35,-.25,z,0,pi/2)@TRS(0,0,0,.30)
    M=A(-3.8); g.add(bm_lathe([(.17,0),(.17,2.4),(.13,2.5),(.12,4.5),(.19,4.52),(.19,4.95),(.13,5.0),(.08,5.0),(.08,4.6)],14),'dark',M,b=0,ang=40); g.add(bm_lathe([(.26,-.3),(.30,0),(.30,1.0),(.22,1.2),(.22,-.3)],16,True),'steel',M,b=0)
    for dx in(-.24,.24): g.add(bm_lathe([(.10,0),(.10,1.5),(.065,1.6),(.06,2.9),(.10,2.92),(.10,3.2),(.05,3.2)],10),'dark',A(.6)@TRS(dx,0,0),b=0,ang=40)
    [g.add(bm_lathe([(.04,0),(.04,2.3),(0,2.3)],7),'steel',A(4.6)@TRS(.12*math.cos(k/6*2*pi),.12*math.sin(k/6*2*pi),0),b=0) for k in range(6)]; [g.add(bm_lathe([(.12,z),(.19,z),(.19,z+.08),(.12,z+.08)],14,True),'dark',A(4.6),b=0) for z in(1.1,2.1)]
    # 腹の砲塔と探照灯、装甲板、尾翼
    g.lathe([(.95,.1),(.95,-.12),(.80,-.55),(.45,-.86),(0,-.95)],'dark',0,-2.12,7.2,20,rx=-pi/2); [g.rod((s*.2,-2.72,7.8),(s*.2,-2.95,9.6),.07,.06,'steel',8) for s in(1,-1)]; g.lathe([(.32,-.1),(.36,.12),(.30,.16),(.26,.10)],'steel',1.2,-2.25,3.0,16,True,rx=pi/2); g.lathe([(0,.10),(.28,.10),(.28,.06),(0,.06)],'glow',1.2,-2.25,3.0,16,rx=pi/2)
    for s in(1,-1):
        [g.box(.10,1.5,2.1,s*2.42,.30 if s<0 or k else 1.5,(4.6,.6,-3.8)[k],'accent',b=.05,seg=1) for k in range(3) if s<0]; patch(g,S,6.4,9.4,(.42 if s>0 else pi-.86),(.86 if s>0 else pi-.42),'accent',.07,.09,3,4,b=.02); wing(g,[(.3,1.9,-12.2,2.6,.10),(4.6,2.3,-13.4,1.6,.09)],'olive',s,5); wing(g,[(4.6,1.4,-13.5,1.6,.09),(4.6,2.3,-13.0,2.2,.09),(4.7,4.6,-14.4,1.2,.08)],'olive',s,5,vert=True); wing(g,[(4.685,4.2,-14.15,1.36,.10),(4.71,4.7,-14.46,1.16,.09)],'warn',s,5,vert=True)
    patch(g,S,-6.2,-5.3,.0,.6,'warn',.012,.02,1,4); patch(g,S,-6.2,-5.3,pi-.6,pi,'warn',.012,.02,1,4); g.rod((0,2.3,7.4),(0,4.0,6.4),.04,.02,'dark',6)
    g.meta=dict(part={},fan=[[x,yf+.12,z] for x,z in fans],mz=[7.0,-1.75,-3.8],mz2=[5.4,-1.2,.6],span=11.2); return g

# ================= 巡航ミサイル、爆弾 =================
def cruise():
    g=Gun('CRUISE','olive'); g.cur='i0'
    g.lathe([(0,3.6),(.10,3.56),(.24,3.30),(.32,2.90),(.34,2.4),(.34,-2.6),(.30,-3.1),(.25,-3.3),(0,-3.3)],'ceram',0,0,0,24); g.lathe([(0,3.64),(.11,3.58),(.25,3.31),(.330,2.90),(.345,2.55),(.33,2.55)],'red',0,0,0,24); [g.lathe([(.338,z),(.350,z+.01),(.350,z+w-.01),(.338,z+w)],m,0,0,0,24,True) for z,w,m in((2.30,.16,'warn'),(1.3,.05,'dark'),(-.9,.05,'dark'),(-2.3,.20,'warn'))]
    for s in(1,-1): wing(g,[(.28,.02,.7,.95,.08),(2.5,.02,-.25,.55,.07)],'accent',s,5)
    for k in range(4): h=Gun('x','olive'); wing(h,[(0,.25,-2.35,.85,.08),(0,.95,-2.75,.5,.07)],'accent',1,5,vert=True); add_tris(g,h,TRS(0,0,0,0,0,k*pi/2+pi/4),'accent')
    g.add(bm_cvx(sym([(.20,-.30,.4),(.24,-.62,.1),(.24,-.60,-1.8),(.20,-.30,-2.4),(.24,-.34,.3)])),'dark',b=.03,ang=16); g.box(.36,.20,.02,0,-.47,.26,'black',b=0,rx=.5); g.lathe([(.20,-3.25),(.24,-3.55),(.19,-3.60),(.16,-3.30)],'dark',0,0,0,18,True); g.cz(.17,.17,-3.42,-3.40,'hot',0,0,16,b=0)
    g.meta=dict(part={},mz=[0,0,-3.6]); return g
def bomb():
    g=Gun('BOMB','olive'); g.cur='i0'; L=2.6; r=.26
    g.lathe([(0,L*.50),(r*.30,L*.485),(r*.62,L*.42),(r*.90,L*.32),(r,L*.20),(r,-L*.10),(r*.84,-L*.24),(r*.52,-L*.38),(r*.40,-L*.44),(0,-L*.44)],'accent',0,0,0,20); g.lathe([(0,L*.53),(r*.18,L*.525),(r*.24,L*.49),(0,L*.48)],'steel',0,0,0,12); [g.lathe([(r*1.0,z),(r*1.02,z),(r*1.02,z+w),(r*1.0,z+w)],m,0,0,0,20,True) for z,w,m in((L*.14,.13,'warn'),(L*.02,.04,'warn'))]; [g.torus(.045,.012,'steel',0,r+.03,z,10,6,0,pi/2) for z in(.38,-.12)]
    for k in range(4): g.add(bm_prism([(r*.35,-L*.24),(r*1.40,-L*.36),(r*1.40,-L*.53),(r*.35,-L*.47)],-.010,.010,'xz'),'dark',TRS(0,0,0,0,0,k*pi/2+pi/4),b=0)
    g.lathe([(r*1.36,-L*.40),(r*1.46,-L*.40),(r*1.46,-L*.53),(r*1.36,-L*.53)],'dark',0,0,0,20,True); g.meta=dict(part={}); return g

# ================= セントリーガン（投げると開く） =================
def sentry():
    g=Gun('SENTRY','olive'); g.cur='i0'
    # 3 本足
    for k in range(3):
        a=k/3*2*pi+pi; T=TRS(0,0,0,0,a); g.add(bm_cvx([(sx*w,y,z) for sx in(1,-1) for w,y,z in((.030,.50,.08),(.030,.42,.06),(.026,.06,.52),(.026,.02,.48))]),'olive',T,b=.006,ang=16); g.add(bm_box(.11,.022,.15),'dark',T@TRS(0,.012,.55),b=.006); g.add(bm_cyl(.022,.022,.10,12),'steel',T@TRS(0,.06,.51,0,pi/2),b=.002); g.rod(tuple(T@Vector((0,.235,.05))),tuple(T@Vector((0,.275,.285))),.014,.014,'steel',9); g.add(bm_cyl(.030,.030,.09,12),'dark',T@TRS(0,.46,.075,0,pi/2),b=.003)
    g.lathe([(0,.18),(.05,.18),(.065,.22),(.065,.40),(.105,.43),(.115,.46),(.115,.52),(.085,.55),(.060,.56),(.060,.60),(0,.60)],'dark',0,0,0,24,rx=-pi/2); g.lathe([(.112,.47),(.121,.475),(.121,.50),(.112,.505)],'warn',0,0,0,24,True,rx=-pi/2)
    # 上で回る銃（部品 1、軸の高さ .72）
    p='i1'; y=.74; g.cy(.075,.090,.60,.64,0,0,'steel',22,.003,part=p); [g.box(.024,.20,.12,s*.105,.70,-.01,'olive',b=.006,part=p) for s in(1,-1)]; [g.cx(.036,s*.118,s*.132,y,-.01,'steel',16,.002,part=p) for s in(1,-1)]
    g.add(bm_cvx(sym([(.070,y-.080,.20),(.088,y+.020,.24),(.060,y+.095,.18),(.088,y-.080,-.16),(.092,y+.050,-.22),(.066,y+.100,-.20),(.070,y-.080,-.22)])),'accent',b=.010,seg=2,ang=14,part=p); g.add(bm_cvx(sym([(.064,y+.092,.12),(.046,y+.130,.06),(.046,y+.130,-.12),(.064,y+.095,-.18)])),'olive',b=.006,ang=14,part=p)
    for s in(1,-1):
        g.add(bm_lathe([(.030,.18),(.030,.30),(.021,.32),(.019,.62),(.027,.625),(.027,.69),(.012,.69),(.012,.60)],14),'dark',TRS(s*.040,y-.010,0),b=0,ang=40,part=p); [g.add(bm_lathe([(.0245,z),(.030,z+.004),(.030,z+.012),(.0245,z+.016)],14,True),'dark',TRS(s*.040,y-.010,0),b=0,part=p) for z in(.34,.38,.42,.46)]
        g.add(bm_cvx([(s*x,q,z) for x,q,z in((.100,y-.12,.20),(.150,y-.10,.10),(.155,y+.10,.08),(.105,y+.13,.19),(.110,y-.12,.17),(.160,y-.10,.07),(.165,y+.10,.05),(.115,y+.13,.16))]),'olive',b=.006,ang=14,part=p)
    g.add(bm_lathe([(0,-.060),(.090,-.060),(.098,-.052),(.098,.052),(.090,.060),(0,.060)],28),'olive',TRS(0,y-.110,-.120,0,pi/2),b=.002,part=p); [g.add(bm_lathe([(0,0),(.070,0),(.070,.006),(.028,.010),(0,.010)],24),'dark',TRS(s*.060,y-.110,-.120,0,s*pi/2),b=0,part=p) for s in(1,-1)]; g.add(bm_lathe([(.0975,-.016),(.1005,-.016),(.1005,.016),(.0975,.016)],28,True),'warn',TRS(0,y-.110,-.120,0,pi/2),b=0,part=p)
    g.box(.060,.050,.090,0,y+.150,.03,'dark',b=.008,part=p); g.lathe([(.020,.075),(.026,.075),(.026,.092),(.020,.092)],'steel',0,y+.152,0,18,True,part=p); g.lathe([(0,.094),(.012,.090),(.0205,.080),(0,.078)],'hot',0,y+.152,0,16,part=p); g.rod((-.030,y+.17,-.01),(-.034,y+.42,-.05),.004,.002,'rubber',7,part=p); g.box(.050,.026,.020,0,y+.040,-.225,'dark',b=.004,part=p); [g.box(.010,.010,.004,-.014+q*.014,y+.040,-.237,'glow' if q else 'hot',b=0,part=p) for q in range(3)]
    g.meta=dict(part={},piv=[0,y,-.01],mz=[.040,y-.010,.70]); return g
