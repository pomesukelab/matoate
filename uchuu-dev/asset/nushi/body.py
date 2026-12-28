# 山の主の骨と、体の部品。座標：x=左+, y=上+, z=前+。立ち姿（4 本の足を地面に付けた、ふつうの姿）で作る。大きさはメートル
import numpy as np, math
from kit import rot
B={}; BN=[]; BP=[]; BC=[]
def bone(n,par,c,pair=False):
    if pair:
        for s,x in (('L',1),('R',-1)): B[n+s]=len(BN); BN.append(n+s); BP.append(B[par+s] if par+s in B else B[par]); BC.append([c[0]*x,c[1],c[2]])
    else: B[n]=len(BN); BN.append(n); BP.append(-1 if par is None else B[par]); BC.append(list(c))
bone('hip',None,(0,66,-58)); bone('sp1','hip',(0,71,-32)); bone('sp2','sp1',(0,76,-4)); bone('chest','sp2',(0,79,24)); bone('nk1','chest',(0,77,54)); bone('nk2','nk1',(0,70,74)); bone('head','nk2',(0,61,92)); bone('jaw','head',(0,50,99))
bone('tl1','hip',(0,58,-84)); bone('tl2','tl1',(0,42,-112)); bone('tl3','tl2',(0,23,-142)); bone('tl4','tl3',(0,10,-170))
bone('sc','chest',(20,94,38),True); bone('ua','sc',(33,73,44),True); bone('fa','ua',(43,42,28),True); bone('hd','fa',(42,15,42),True); bone('ht','hd',(42,8,58),True)
bone('th','hip',(25,62,-54),True); bone('sh','th',(38,37,-34),True); bone('ft','sh',(37,14,-62),True); bone('tt','ft',(37,6,-44),True)
NB=len(BN); BC=np.array(BC,float)
PR=[]
def _add(t,k,b,mir,q): PR.append([t,k,B[b+'L'] if b+'L' in B else B[b],mir]+list(q)+[0]*(16-len(q)))
def cone(b,a,c,r1,r2,k=8,mir=None): _add(0,k,b,(1 if b+'L' in B else 0) if mir is None else mir,[*a,*c,r1,r2])
def ell(b,c,r,R=None,k=8,mir=None): R=np.eye(3) if R is None else R; _add(1,k,b,(1 if b+'L' in B else 0) if mir is None else mir,[*c,*r,*R.ravel()])
def box(b,c,h,rd,R=None,k=6,mir=None): R=np.eye(3) if R is None else R; _add(2,k,b,(1 if b+'L' in B else 0) if mir is None else mir,[*c,*h,*R.ravel(),rd])
CL=[] # 爪だけの一覧（岩のひびを付けない）
def claw(b,o,d,L,r): # 根元 o から向き d へ、先が下がる爪
    p=[o+d*(L*(t-.10*t*t))+[0,L*(.20*math.sin(t*2.6)-.46*t*t),0] for t in (0,.25,.5,.75,1.)]; w=[r,r*.90,r*.70,r*.42,r*.10]
    for i in range(4): cone(b,p[i],p[i+1],w[i],w[i+1],1.0 if i==0 else .6); CL.append(len(PR)-1)
# ---- 頭の座標：首の付け根が原点、z=鼻先の向き（少し下を向く）
HC=np.array([0,61,92.]); _t=math.radians(13); HM=np.array([[1,0,0],[0,math.cos(_t),-math.sin(_t)],[0,math.sin(_t),math.cos(_t)]]).T # 列が頭の軸
HM=np.stack([[1,0,0],[0,math.cos(_t),math.sin(_t)],[0,-math.sin(_t),math.cos(_t)]],1)
def hw(l): return HC+HM@np.asarray(l,float)
def hR(R=None): return (np.eye(3) if R is None else R)@HM.T
def hell(c,r,R=None,k=6,mir=0,b='head'): ell(b,hw(c),r,hR(R),k,mir)
def hbox(c,h,rd,R=None,k=6,mir=0,b='head'): box(b,hw(c),h,rd,hR(R),k,mir)
def hcone(a,c,r1,r2,k=5,mir=0,b='head'): cone(b,hw(a),hw(c),r1,r2,k,mir)

def build():
    PR.clear(); CL.clear()
    # ---- 胴
    ell('chest',(0,71,24),(35,38,46),k=0); ell('sp1',(0,64,-18),(34,31,46),k=16); ell('hip',(0,64,-56),(32,33,34),k=16)
    ell('chest',(0,96,34),(23,25,38),rot(-8),k=20); cone('sp2',(0,95,14),(0,90,-22),21,19,16); cone('hip',(0,90,-22),(0,86,-58),19,20,16); cone('hip',(0,84,-60),(0,68,-88),19,20,14) # 背の尾根
    ell('sp2',(0,48,2),(25,17,40),k=16) # 腹
    ell('chest',(0,86,24),(47,24,44),rot(-6),k=9); ell('sp1',(0,80,-24),(44,22,48),rot(6),k=12); ell('hip',(0,72,-64),(35,20,32),rot(14),k=11) # 背中の山のすそ（張り出し）
    for b,a,c,r1,r2 in [('chest',(-3,92,35),(-5,119,32),25,8),('chest',(12,88,18),(17,106,15),17,6),('sp2',(3,88,-2),(5,107,-4),22,8),('sp1',(-5,82,-29),(-8,102,-31),21,7.5),('hip',(4,80,-56),(6,96,-58),20,7),('tl1',(0,68,-82),(0,78,-86),17,7)]: cone(b,a,c,r1,r2,12,0) # 峰
    # ---- 肩と前脚
    ell('sc',(25,86,40),(14,25,23),rot(12,0,-14),k=14); cone('ua',(33,75,43),(42,46,31),23,17,14); ell('ua',(39,62,30),(15,21,15),rot(-14,0,6),k=8)
    cone('fa',(42,44,29),(42,19,40),17.5,14.5,9); ell('fa',(44,33,35),(17,18,17),rot(-20),k=8); cone('hd',(42,18,42),(42,11,53),15,14.5,8)
    F=[(-47,.80),(-22,1.),(0,1.05),(22,1.),(48,.82)] # 前足の指：向きと長さ（内から外へ）
    for i,(a,l) in enumerate(F):
        a=math.radians(a); d=np.array([math.sin(a),0,math.cos(a)]); o=np.array([42,0,51.]); p=o+d*7+[0,9.5,0]; q=o+d*(17*l)+[0,8.8,0]; e=o+d*(26*l)+[0,5.2,0]
        cone('hd',p,q,8.2,7.8,5); cone('ht',q,e,7.9,6.2,4); claw('ht',e+d*2.0+[0,2.4,0],d,19*l,4.5)
    # ---- 腰と後ろ脚
    ell('th',(29,59,-52),(20,30,26),rot(20,0,8),k=12); cone('th',(29,60,-52),(37,40,-37),22,15.5,12); cone('sh',(38,39,-36),(37.5,17,-59),15.5,10.5,8); ell('sh',(39,31,-46),(12,16,13),rot(40),k=7); cone('ft',(37.5,15,-62),(37,9,-48),11.5,11.5,8)
    F=[(-34,.86),(-10,1.),(13,1.),(38,.84)]
    for i,(a,l) in enumerate(F):
        a=math.radians(a); d=np.array([math.sin(a),0,math.cos(a)]); o=np.array([37,0,-50.]); p=o+d*6+[0,8.6,0]; q=o+d*(15*l)+[0,7.8,0]; e=o+d*(23*l)+[0,4.8,0]
        cone('ft',p,q,7.6,7.2,5); cone('tt',q,e,7.2,5.6,4); claw('tt',e+d*1.6+[0,1.9,0],d,14*l,3.8)
    # ---- 尾
    cone('tl1',(0,60,-78),(0,43,-112),25,18.5,14); cone('tl2',(0,43,-112),(0,24,-142),18.5,13.5,8); cone('tl3',(0,24,-142),(0,11,-170),13.5,8.8,6); cone('tl4',(0,11,-170),(0,4.6,-202),8.8,3.2,5)
    # ---- 首
    cone('nk1',(0,80,48),(0,71,76),31,27,18); cone('nk2',(0,71,76),(0,62,94),27,23,12); ell('nk1',(0,46,70),(12,15,24),rot(24),k=16); cone('nk1',(0,97,56),(0,82,80),17,13,14)
    # ---- 頭
    hell((0,3,12),(26,20,25),k=12); hbox((0,-2.6,36),(10.5,3.0,13),11.5,rot(0),k=10); hell((0,5.2,51),(14,8.2,9.5),k=6); hell((19.5,-7.5,18),(10,12,18),k=8,mir=2) # 頭がい、鼻づら、鼻の丘、ほお
    hcone((0,16,26),(0,11.5,48),7.5,5.0,8) # 鼻すじ
    hbox((0,-17.5,31),(12.5,1.8,17),6.8,rot(2),k=3,b='jaw'); hell((0,-22,39),(11,7,13),k=6,b='jaw'); hell((18,-14,12),(8.5,10,13),k=7,mir=2,b='jaw') # 下あご
    hcone((4,21,32),(18,19.6,31),6.6,7.0,5,2); hcone((18,19.6,31),(30,12.5,17.5),7.0,5.4,5,2); hcone((30,12.5,17.5),(33,6,6),5.4,3.6,5,2) # まゆのひさし
    hcone((29.5,-1.0,19),(21.5,-3.2,41),4.4,3.6,6,2) # ほお骨
    hell((22.6,5.2,25.5),(8.4,7.6,9.0),k=5,mir=2) # 目のまわりのふくらみ
    hcone((0,25,4),(0,21,26),12,7,10); hcone((13,22,-2),(12,23,16),8,5,7,2) # 頭の上の岩山
    from sculpt import lip
    X=[(23.5,10),(24.5,24),(22.5,38),(17.0,50),(9.0,58),(0,61.5)] # 上くちびると下くちびる
    L=[(x,lip(x,z)+3.6,z) for x,z in X]
    for a,c in zip(L[:-1],L[1:]): hcone(a,c,3.6,3.6,4,2)
    L=[(x*.95,lip(x,z)-3.4,z-(z>45)*2.2) for x,z in X]
    for a,c in zip(L[:-1],L[1:]): hcone(a,c,3.2,3.2,4,2,b='jaw')
    # けずる所：口のすき間、鼻の穴、目のくぼみ
    hell((7,6.4,59.5),(3.3,2.6,5.8),rot(0,20,0),k=-1.8,mir=2)
    for e in EYES: hell(e['c']+e['d']*e['r']*.30,(e['r']*1.10,)*3,k=-1.2,mir=2)
    Q=np.array(PR,float); return Q[Q[:,1]>=0],Q[Q[:,1]<0]
def U(v): v=np.asarray(v,float); return v/np.linalg.norm(v)
# 頭の目：中心（頭の座標、左）、向き、半径
EYES=[dict(c=np.array([24.6,5.4,28.6]),d=U((.84,.02,.54)),r=4.2),dict(c=np.array([15.4,8.2,42.6]),d=U((.76,.42,.50)),r=2.0),dict(c=np.array([29.6,2.6,13.6]),d=U((.97,.04,.14)),r=2.7),dict(c=np.array([28.4,-1.8,1.6]),d=U((.98,.0,-.12)),r=2.2)]
