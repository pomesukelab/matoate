# 車両づくりの道具。座標：x=左+, y=上+, z=前+（m）。原点＝車体の中心の真下の地面
from tank import *
def sym(P): return [tuple(p) for p in P]+[(-p[0],p[1],p[2]) for p in P if abs(p[0])>1e-6]
def bm_cvx(P):
    bm=bmesh.new(); vs=[bm.verts.new(p) for p in P]; r=bmesh.ops.convex_hull(bm,input=vs); dead=set(e for e in r['geom_interior']+r['geom_unused'] if isinstance(e,bmesh.types.BMVert)); bmesh.ops.delete(bm,geom=list(dead),context='VERTS')
    bmesh.ops.dissolve_limit(bm,angle_limit=math.radians(1.2),verts=bm.verts,edges=bm.edges); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); return bm
def cvx(g,P,mat,b=.012,seg=1,cut=None,part=None,ang=20,T=None): g.add(bm_cvx(P),mat,T,b=b,seg=seg,cut=cut,part=part,ang=ang)
def off(pl,t): # 折れ線を法線の向きへ t だけずらす
    n=len(pl); o=[]
    for i in range(n):
        a=pl[max(i-1,0)];b=pl[i];c=pl[min(i+1,n-1)]; d1=(b[0]-a[0],b[1]-a[1]); d2=(c[0]-b[0],c[1]-b[1]); f=lambda d:(lambda l:(-d[1]/l,d[0]/l) if l>1e-9 else None)(math.hypot(*d)); u,v=f(d1),f(d2); u=u or v; v=v or u; m=(u[0]+v[0],u[1]+v[1]); k=(m[0]*u[0]+m[1]*u[1]); o.append((b[0]+m[0]*t/k,b[1]+m[1]*t/k))
    return o
def sheet(g,pl,t,w,mat,x=0,b=.004,part=None,cut=None): g.ext(pl+off(pl,t)[::-1],w,mat,x,0,0,b=b,part=part,cut=cut) # 折り曲げた板（横から見た折れ線、厚み、幅）
def smooth(P,n=6,it=5): # 点を細かくして角を丸める
    Q=[Vector(P[0])]
    for a,b in zip(P,P[1:]): Q+=[Vector(a).lerp(Vector(b),(i+1)/n) for i in range(n)]
    for _ in range(it): Q=[Q[0]]+[(Q[i-1]+Q[i]*2+Q[i+1])/4 for i in range(1,len(Q)-1)]+[Q[-1]]
    return Q
def tube(g,P,r,mat,seg=10,n=5,it=5,part=None): g.pipe(smooth(P,n,it),r,mat,seg,part)
def coil(g,x,y0,y1,z,R,r,turns,mat='dark',part=None): g.pipe([(x+R*math.cos(t*turns*2*PI/ (turns*9)),y0+(y1-y0)*t/(turns*9),z+R*math.sin(t*turns*2*PI/(turns*9))) for t in range(int(turns*9)+1)],r,mat,6,part)
def shackle(g,x,y,z,s=1): g.box(.055,.11,.06,x,y,z,'olive',b=.010); g.torus(.050*s,.014*s,'steel',x,y-.03,z+.055*s,16,8,ry=PI/2); g.cx(.014*s,x-.055*s,x+.055*s,y+.012,z+.020,'steel',10)
def jerry(g,x,y,z,ry=0,mat='olive'): # 携行缶
    M=TRS(x,y,z,0,ry); g.add(bm_prism([(-.17,0),(.17,0),(.17,.36),(.11,.42),(-.17,.42)],-.075,.075,'xy'),mat,M,b=.022,seg=2); [g.add(bm_box(.022,.022,.13),mat,M@TRS(dx,.455,0),b=.005) for dx in(-.10,)]; g.add(bm_box(.17,.020,.018),mat,M@TRS(-.045,.465,-.045),b=.006); g.add(bm_box(.17,.020,.018),mat,M@TRS(-.045,.465,.045),b=.006); g.add(bm_box(.17,.020,.018),mat,M@TRS(-.045,.465,0),b=.006); [g.add(bm_box(.020,.045,.12),mat,M@TRS(dx,.440,0),b=.005) for dx in(-.125,.035)]
    g.add(bm_cyl(.028,.028,.05,14),'dark',M@TRS(.125,.425,0,-PI/2+.0,0,0)@TRS(0,0,0),b=.004)
    for s in(1,-1):
        g.add(bm_prism([(-.12,.05),(.12,.05),(.12,.33),(-.12,.33)],-.004,.004,'xy'),mat,M@TRS(0,0,s*.0765),b=.003); [g.add(bm_box(.31,.012,.010),mat,M@TRS(0,.19,s*.081,0,0,a),b=.003) for a in(.78,-.78)]
def box2(g,w,h,d,x,y,z,mat='olive',b=.012,lid=True,latch=1,axis='z',part=None): # ふたと留め金のある箱
    g.box(w,h,d,x,y,z,mat,b=b,part=part)
    if lid: g.box(w+.018,.018,d+.018,x,y+h/2-.045,z,mat,b=.004,part=part)
    for s in(-1,1):
        if axis=='z': g.box(.035,.055,.012,x+s*w*.30,y+h/2-.055,z+latch*(d/2+.010),'steel',b=.003,part=part)
        else: g.box(.012,.055,.035,x+latch*(w/2+.010),y+h/2-.055,z+s*d*.30,'steel',b=.003,part=part)
def roll(g,x0,x1,r,y,z,mat='tan',st=3): # 巻いた幌と帯
    g.cx(r,x0,x1,y,z,mat,18,r*.16); [g.cx(r*1.035,x0+(x1-x0)*(k+.5)/st-.014,x0+(x1-x0)*(k+.5)/st+.014,y,z,'rubber',18,.002) for k in range(st)]
def lampc(g,x,y,z,r=.075,mat='lens',rim='dark',s=1): g.cz(r*1.16,r*1.16,z-.10*s,z,rim,x,y,24,.006); g.lathe([(0,.022),(r*.55,.017),(r*.9,.004),(r,-.004),(0,-.004)],mat,x,y,z,24,b=0,ry=0 if s>0 else PI)
def smokes(g,x,y,z,s,n=4,rx=-.42,a0=.25,da=.17,dz=.09,part=None): # 発煙弾発射機
    for k in range(n): g.add(bm_lathe([(.044,-.11),(.044,.11),(.035,.11),(.035,.03),(0,.03)],14),'dark',TRS(x+s*.03*k,y+.09*(k%2),z-dz*k,rx,s*(a0+k*da)),b=0,ang=40,part=part)
    g.box(.10,.26,dz*n+.08,x-s*.05,y+.03,z-dz*(n-1)/2,'dark',b=.012,part=part)
def vent(g,x0,x1,z0,z1,y,n=12,mat='dark',frame='olive',part=None): # 上向きの格子
    w=x1-x0;xc=(x0+x1)/2; g.box(w,.020,z1-z0,xc,y,(z0+z1)/2,'black',b=.002,part=part)
    for k in range(n): g.box(w,.034,.026,xc,y+.016,z0+(z1-z0)*(k+.5)/n,mat,b=.003,rx=.62,part=part)
    for s in(-1,1): g.box(.034,.046,z1-z0+.05,xc+s*w/2,y+.014,(z0+z1)/2,frame,b=.005,part=part)
    for z in(z0,z1): g.box(w+.034,.046,.034,xc,y+.014,z,frame,b=.005,part=part)
def tyre2(g,R,W,rim,part,lugs=22,x0=0,z0=0,heavy=False):
    # 溝の深い不整地用タイヤと鉄の輪。車軸＝x、外側＝+x
    M=TRS(x0,0,z0,0,PI/2); w=W/2; h=.020*R/.46; Rb=R-h; sh=R-.085*R/.46
    prof=[(rim-.004,-w+.050),(rim+.012,-w+.022),(rim+.050,-w+.004),((rim+sh)/2+.02,-w-.010),(sh,-w-.002),(Rb-.018,-w+.018),(Rb-.002,-w+.045),(Rb,-w*.35),(Rb,w*.35),(Rb-.002,w-.045),(Rb-.018,w-.018),(sh,w+.002),((rim+sh)/2+.02,w+.010),(rim+.050,w-.004),(rim+.012,w-.022),(rim-.004,w-.050)]
    g.add(bm_lathe(prof,48,True),'rubber',M,b=0,ang=60,part=part,th=48,wear=False)
    for k,rr in enumerate((rim+.040,rim+.062)): g.add(bm_lathe([(rr-.004,-.002),(rr,.005),(rr+.004,-.002)],48,True),'rubber',M@TRS(0,0,w-.004+.002*k),b=0,ang=80,part=part,wear=False)
    # 溝の山（くの字に並ぶ）
    p=2*PI/lugs; q=Rb*p
    def lug(poly,r0,r1): # poly: (x, 弧の長さ)
        bm=bmesh.new(); A=[];B=[]
        for x,s in poly: a=s/Rb; dn=max(0,abs(x)-(w-.030))*1.25; A.append(bm.verts.new((x0+x,(r0-dn)*math.cos(a),z0+(r0-dn)*math.sin(a)))); B.append(bm.verts.new((x0+x*.985,(r1-dn)*math.cos(a),z0+(r1-dn)*math.sin(a))))
        n=len(poly); bm.faces.new(A); bm.faces.new(B[::-1]); [bm.faces.new((A[(i+1)%n],A[i],B[i],B[(i+1)%n])) for i in range(n)]
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces); g.add(bm,'rubber',None,b=.0045,part=part,ang=30)
    for k in range(lugs):
        for s in(1,-1):
            c=(k+(0 if s>0 else .5))*q; t=q*.27; lug([(s*.004,c-t*1.05),(s*w*.40,c-t*.60),(s*(w+.004),c-t*.10),(s*(w+.004),c+t*1.45),(s*w*.44,c+t*1.10),(s*.004,c+t*.62)],Rb-.010,R)
            lug([(s*w*.62,c+q*.5-t*.02),(s*(w+.002),c+q*.5+t*.22),(s*(w+.002),c+q*.5+t*1.00),(s*w*.62,c+q*.5+t*.70)],Rb-.010,R-.006)
    # 鉄の輪
    d=W*.10 if heavy else W*.04; g.add(bm_lathe([(rim-.012,-w+.050),(rim+.016,-w+.030),(rim+.016,-w+.020),(rim-.026,-w+.044),(rim-.034,-w*.2),(rim-.034,w*.45),(rim-.022,w-.050),(rim+.018,w-.022),(rim+.018,w-.012),(rim-.012,w-.050)],48,True),'olive',M,b=0,ang=36,part=part)
    g.add(bm_lathe([(rim-.030,-.01+d),(rim-.030,.02+d),(rim-.055,.030+d),(rim*.60,.055+d),(rim*.52,.050+d),(rim*.46,.020+d),(0,.020+d),(0,-.01+d)],40),'olive',M,b=0,ang=30,part=part)
    nh=10 if heavy else 8
    for k in range(nh): # 飾り穴
        a=(k+.5)/nh*2*PI; r=rim*.76; g.add(bm_cyl(.022*R/.46,.022*R/.46,.004,14),'black',M@TRS(r*math.cos(a),r*math.sin(a),.046+d,.0),b=0,part=part,wear=False)
    for k in range(nh): a=k/nh*2*PI; r=rim*.36; g.add(bm_lathe([(0,.020),(.011,.020),(.014,.014),(.014,-.002),(0,-.002)],6),'steel',M@TRS(r*math.cos(a),r*math.sin(a),.020+d),b=0,ang=30,part=part)
    if heavy: # 減速機の入った大きなハブ
        g.add(bm_lathe([(rim*.27,.0),(rim*.27,.075),(rim*.24,.092),(rim*.15,.098),(rim*.13,.120),(0,.124),(0,0)],28),'olive',M@TRS(0,0,.018+d),b=0,ang=34,part=part); [g.add(bm_lathe([(0,.010),(.008,.010),(.010,.006),(.010,-.002),(0,-.002)],6),'dark',M@TRS(rim*.215*math.cos(k/8*2*PI),rim*.215*math.sin(k/8*2*PI),.112+d),b=0,ang=30,part=part) for k in range(8)]
        g.pipe([(x0+.13+d,rim*.10,z0),(x0+.150+d,rim*.32,z0),(x0+.135+d,rim*.62,z0),(x0+.090+d,rim*.90,z0)],.006,'dark',6,part)
    else: g.add(bm_lathe([(rim*.24,.0),(rim*.24,.030),(rim*.20,.052),(rim*.10,.060),(0,.060),(0,0)],24),'dark',M@TRS(0,0,.018+d),b=0,ang=34,part=part)
    g.add(bm_lathe([(0,-.05),(rim*.40,-.05),(rim*.62,-.02),(rim*.62,.0),(0,.0)],24),'dark',M@TRS(0,0,-w*.35),b=0,ang=34,part=part) # 内側のブレーキ
def wheels4():
    g=Gun('VHW',0x55603c); tyre2(g,.46,.31,.225,'body',22,0,0); tyre2(g,.565,.38,.285,'bolt',24,0,2,True); g.meta=dict(part={},centers=[[0,0,0],[0,0,2]],r=[.46,.565]); return g
