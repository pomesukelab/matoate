# 敵の虫の模型。使い方：python3 bugs.py ANT QUEEN …（quick を付けると下書きの速さ、mesh を付けると形だけを書き直す）→ out/en/<名前>.bin と絵
import sys
from bugkit import *
V=lambda *a:np.array(a,float)
def lerp(a,b,t): return a+(b-a)*t
def line(a,b,bow=None): # a→b の線（bow=途中のふくらみ）
    a,b=V(*a),V(*b); bw=V(*bow) if bow is not None else V(0,0,0); return lambda s:a+(b-a)*np.asarray(s)[...,None]+bw*np.sin(np.pi*np.asarray(s))[...,None]
def spine(pts): # 通る点を結ぶなめらかな線（長さでならす）
    p=np.array(pts,float); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]; d/=d[-1]; f=CubicSpline(d,p,axis=0); return lambda s:f(np.clip(s,0,1))
def hexc(x,y): # 六角の升目：中心までの距離（0〜約1）
    a=np.stack([x,y/math.sqrt(3)],0); r=[]
    for o in(0.,.5): q=a-o; q=q-np.round(q); r.append(q[0]**2+3*q[1]**2)
    return np.sqrt(np.minimum(*r))*math.sqrt(3)
# ---- 質感
def chitin(c,base,ro=.40,pore=1.,mot=.16,sc=1.): # 殻：まだら、細かい網目、小さな穴、すり傷
    P=c.P*sc; n1=noise(P,2.2,4,11); n2=noise(P,9,4,23); n3=noise(P,42,3,37); d,i=cells(P,34,5); c.n1,c.n2,c.n3=n1,n2,n3
    c.C[:]=np.asarray(base,np.float32)*(1+mot*2*(n1-.5)+mot*1.3*(n2-.5)+.10*(n3-.5))[...,None]
    c.H+=.0030*(n2-.5)/sc+.0016*(n3-.5)/sc-.0012*pore*ss(.35,.1,d)*(i>.5)/sc; c.C*=(1-.25*pore*ss(.3,.1,d)*(i>.5))[...,None]; c.R[:]=ro+.16*(n2-.5)+.14*(n1-.5); return c
def rugae(c,amp,freq,ph=None,warp=1.6,seed=61,fade=None): # 縦に走る細かいしわ（丸く閉じた端では弱める）
    f=1 if fade is None else fade
    a=(c.u if ph is None else ph)*freq+warp*(noise(c.P,3.1,3,seed)-.5)*2; a=a+.55*(noise(c.P,14,2,seed+1)-.5); r=np.abs((a%1)-.5)*2; r=ss(.05,.95,r); c.H+=amp*f*(r-.5)*(.35+1.3*ss(.3,.7,noise(c.P,2.7,3,seed+5))); c.C*=(1+f*.13*(r-.6))[...,None]; return r
def pile(c,amt,col,seed=3,L=16,gr=1.,turn=.35): # 短い毛なみ（後ろへ流れる）
    a=(noise(c.P,1.7,3,seed+90)-.5)*2*turn; h,w=c.u.shape; t=lic((h,w),np.sin(a),np.cos(a),L,seed,gr=gr); c.H+=amt*.010*(t-.5); c.C[:]=mix(c.C,np.asarray(col)*(.55+.9*t)[...,None],np.clip(amt*ss(.35,.75,t),0,1)); c.Z+=.6*amt; c.R[:]=np.maximum(c.R,.5*amt+c.R*(1-amt)); return t
def groove(c,d,w,dp,dark=.55): g=gs(d,w); c.H-=dp*g; c.C*=(1-dark*g)[...,None]; return g
def rim(c,t,col,amt=1.): c.C[:]=mix(c.C,col,np.clip(t*amt,0,1))
REV=lambda P,N,bk:-bk
def grime(c,y0=.9,col=(.19,.155,.11),k=.55): # 足もとの土ぼこり
    n=noise(c.P,6,4,77); t=np.clip(ss(y0,0,c.P[...,1])*(.35+1.1*n)*k,0,.85); c.C[:]=mix(c.C,np.asarray(col)*(.7+.6*c.n3)[...,None],t); c.R[:]=mix(c.R,.92,t); c.Z*=1-t
def facets(c,rad,n,base=(.012,.010,.012),glow=(.10,.05,.03),ro=.16): # 複眼：六角の粒
    r=c.v*0; w=c.th; rr=(1-c.v)*math.pi/2; x,y=rr*np.cos(w)*n,rr*np.sin(w)*n; d=hexc(x,y); c.H+=rad/n*.34*(1-d*d); c.C[:]=np.asarray(base)*(1+.5*(noise(c.P,5,3,9)-.5))[...,None]; c.C[:]=mix(c.C,glow,.5*ss(.9,.2,d)*ss(.2,.8,noise(c.P,3,3,19))); c.R[:]=ro+.22*ss(.55,.95,d); c.K[:]=.7
# ---- 脚：付け根からかぎ爪まで。J=6 つの関節、R=太さ
def leg(b,pre,L,sz,base,joint,mt,claw=.16,tip=None,seg=5,fem=None,tib=None,spur=.17,dust=.9,ry=1.):
    """L=[dict(id,J=[付け根,基節の先,転節の先,ひざ,足首,足先],ph)]（左側。右は写す）。R は太さ"""
    R=L[0]['R']
    def insts(mk,k,**kw): return [dict(f=mk(q),id=q['id']+(1 if m else 0),k=k,mir=m,**kw) for q in L for m in(False,True)]
    def side(q): d=V(*q['J'][3])-V(*q['J'][0]); return unit(np.cross([0,1,0],[d[0],0,d[2]]))
    for q in L:
        for m in(0,1): s=-1 if m else 1; h,k,f=[V(*q['J'][i])*[s,1,1] for i in(0,3,5)]; b.pivot(q['id']+m,h,k,q['ph']+(math.pi if m else 0),1,f)
    rs=lambda q:q.get('rs',1.)
    def cox(q): j=q['J']; r=rs(q); return Tube(line(j[0],j[1]),curve([(0,R[0]*r*1.05),(.35,R[0]*r*1.0),(.75,R[0]*r*.72),(1,R[1]*r*.92)]),cap=(.35,.35),side=side(q))
    def tro(q): j=q['J']; r=rs(q); d=V(*j[2])-V(*j[1]); return Tube(line(V(*j[1])-d*.25,V(*j[2])+d*.22),curve([(0,R[1]*r*.72),(.5,R[1]*r*.92),(1,R[1]*r*.80)]),cap=(.45,.45),side=side(q))
    fk=fem or [(0,.62),(.12,.86),(.34,1.12),(.6,1.0),(.84,.72),(.95,.74),(1,.70)]; tk=tib or [(0,.72),(.06,.96),(.16,.84),(.5,.92),(.86,1.08),(.97,1.12),(1,.95)]
    def fe(q): j=q['J']; r=rs(q)*R[2]; d=V(*j[3])-V(*j[2]); return Tube(line(j[2],V(*j[3])+unit(d)*R[2]*.35,V(0,.035,0)*np.linalg.norm(d)),curve([(a,x*r) for a,x in fk]),curve([(a,x*r*1.12*ry) for a,x in fk]),cap=(.4,.5),side=side(q))
    def fe2(q): j=q['J']; return fe({**q,'J':[j[0],j[1],V(*j[1])-(V(*j[1])-V(*j[0]))*.25]+list(j[3:])}) # 粗い形では転節を省くので、基節の先から始める
    def ti(q): j=q['J']; r=rs(q)*R[3]; d=V(*j[4])-V(*j[3]); o=unit(np.cross(side(q),d)); return Tube(line(V(*j[3])-unit(d)*r*.3,V(*j[4])+unit(d)*r*.7,o*.018*np.linalg.norm(d)),curve([(a,x*r) for a,x in tk]),curve([(a,x*r*1.1) for a,x in tk]),cap=(.55,.4),side=side(q))
    tl=[.44,.18,.14,.10,.14][:seg]; tl=np.cumsum([0]+tl)/sum(tl); tq=[]; 
    for i in range(seg):
        a,e=tl[i],tl[i+1]; g=(e-a); w=1-.10*i; tq+=[(a+g*.02,.62*w),(a+g*.25,.80*w),(a+g*.80,1.0*w),(a+g*.94,.96*w)]
    tq=[(0,.55)]+tq[1:]+[(1,.5)]; tz=[0]+sum([[tl[i]+(tl[i+1]-tl[i])*x for x in(.25,.86,1.0)] for i in range(seg)],[])
    def ta(q): j=q['J']; r=rs(q)*R[4]; d=V(*j[5])-V(*j[4]); return Tube(line(V(*j[4])-unit(d)*r*1.1,j[5],V(0,.05,0)*np.linalg.norm(d)),curve([(a,x*r) for a,x in tq]),cap=(.4,.4),side=side(q))
    def cl(sg): 
        def g(q):
            j=q['J']; d=unit(V(*j[5])-V(*j[4])); d=unit(d*[1,0,1]); s_=side(q); e=V(*j[5]); p=[e-d*.03+s_*sg*R[4]*.4,e+d*claw*.45+s_*sg*claw*.42+V(0,.035,0),e+d*claw*.95+s_*sg*claw*.50+V(0,-max(e[1]-.0,.0)*.9,0)]; r=R[4]*rs(q); return Tube(spine(p),curve([(0,.55*r),(.5,.42*r),(1,.05*r)]),cap=(.3,0),side=s_)
        return g
    w=lambda x:int(x)
    def m_cox(c): mt(c,'coxa'); rim(c,gs(c.v-1,.10),joint,.7)
    def m_fe(c): mt(c,'femur'); s=c.v; rim(c,ss(.10,.0,s)+ss(.955,.99,s),joint,.75); groove(c,s-.945,.008,.010)
    def m_ti(c): mt(c,'tibia'); s=c.v; rim(c,ss(.05,.0,s),joint,.7); grime(c,dust)
    def m_ta(c):
        mt(c,'tarsus'); s=c.v
        for t in tl[1:-1]: groove(c,s-t,.012,.012,.6); rim(c,gs(s-t,.020),joint,.45)
        grime(c,dust)
    def m_cl(c): chitin(c,tip or (.05,.035,.025),.30); 
    b.add(Part(pre+'cox',cox(L[0]),sz['cox'],[(9,4),(6,[.08,.5,.95]),(4,1),(3,1)],m_cox,inst=insts(cox,0,w=255))) # 脚が取れても残る付け根
    b.add(Part(pre+'tro',tro(L[0]),sz['tro'],[(8,3),(5,1),None,None],m_cox,inst=insts(tro,0)))
    F=b.add(Part(pre+'fem',fe(L[0]),sz['fem'],[(9,[0,.06,.18,.34,.52,.70,.84,.93,1]),(6,[.03,.14,.36,.70,.97]),(4,[.08,.38,.94]),(3,[.05,.5,.95])],m_fe,inst=[{**a,'fl':{2:f2,3:f2}} for a,f2 in zip(insts(fe,0),[fe2(q) for q in L for m in(0,1)])]))
    T=b.add(Part(pre+'tib',ti(L[0]),sz['tib'],[(8,[0,.05,.16,.40,.66,.88,1]),(5,[.02,.14,.55,.98]),(4,[.05,.95]),(3,[.05,.95])],m_ti,inst=insts(ti,1)))
    A=b.add(Part(pre+'tar',ta(L[0]),sz['tar'],[(7,tz),(4,[.06,.42,1]),(3,1),(3,1)],m_ta,inst=insts(ta,1)))
    if claw: b.add(Part(pre+'cla',cl(1)(L[0]),sz['cla'],[(5,3),None,None,None],m_cl,inst=[dict(f=cl(g)(q),id=q['id']+(1 if m else 0),k=1,mir=m) for q in L for m in(False,True) for g in(1,-1)],occ=False))
    if spur:
        def sp(sg):
            def g(q): j=q['J']; s_=side(q); d=unit(V(*j[4])-V(*j[3])); a=V(*j[4])-d*.03+s_*sg*R[3]*.5; return Tube(line(a,a+d*spur+s_*sg*.05-V(0,.02,0)),curve([(0,R[3]*.30),(.6,R[3]*.20),(1,.004)]),cap=(.3,0),side=s_)
            return g
        b.add(Part(pre+'spu',sp(1)(L[0]),(24,32),[(4,2),None,None,None],m_cl,inst=[dict(f=sp(g)(q),id=q['id']+(1 if m else 0),k=1,mir=m) for q in L for m in(False,True) for g in(1,-1)],occ=False))
    return F,T,A
# ---- 触角（ひじのある形）
def antenna(b,ids,base,elbow,pts,r0,sz,n,mt,club=1.5,lod3=False,ph=1.6):
    for m,i in enumerate(ids): s=-1 if m else 1; b.pivot(i,V(*base)*[s,1,1],V(*elbow)*[s,1,1],ph*m,2)
    I=lambda:[dict(id=i,mir=bool(m)) for m,i in enumerate(ids)]; d=V(*elbow)-V(*base); sd=unit(np.cross([0,1,0],d)); sc=Tube(line(base,elbow,V(0,.03,0)),curve([(0,r0*1.25),(.05,r0*1.3),(.10,r0*.72),(.4,r0*.86),(.9,r0*1.08),(1,r0*.9)]),cap=(.4,.5),side=sd)
    b.add(Part('scape',sc,sz['sca'],[(8,[0,.05,.10,.3,.6,.9,1]),(5,2),(3,1),None],lambda c:mt(c,'scape'),inst=I()))
    k=[]; vl=[0]
    for q in range(n): a,e=q/n,(q+1)/n; w=lerp(.70,.62*club,ss(.45,.95,a)); k+=[(a+.002,w*.66),(a+.30/n,w*.92),(a+.8/n,w*1.0),(e-.012/n,w*.72)]; vl+=[a+.3/n,a+.82/n,e]
    k[0]=(0,k[0][1]); k[-1]=(1,.30); fu=Tube(spine([elbow]+list(pts)),curve([(a,x*r0) for a,x in k]),cap=(.4,.5),side=sd)
    def mf(c):
        mt(c,'fun')
        for q in range(1,n): groove(c,c.v-q/n,.004,.008,.5)
    b.add(Part('funic',fu,sz['fun'],[(7,vl),(4,[0,.3,.65,.88,1]),(3,2),(3,1) if lod3 else None],mf,inst=[dict(id=i,mir=bool(m),k=1) for m,i in enumerate(ids)]))
def eye(b,name,c0,out,r,up,sz,n,lod,**kw): # 複眼：外向きの軸 out、半径 r=(横,縦,高さ)
    c0,out=V(*c0),unit(V(*out)); sd=unit(np.cross(up,out)); return b.add(Part(name,Tube(line(c0,c0+out*r[2]),curve([(0,r[0]),(1,r[0])]),curve([(0,r[1]),(1,r[1])]),cap=(0,1),side=sd),sz,lod,lambda c:facets(c,r[0],n,**kw),inst=[dict(),dict(mir=True)]))

# ================= アリ =================
def ant(name='ANT',q=0.): # q=1 で女王（腹と胸を大きく）
    b=Bug(name); RD=V(.56,.47,.40); DK=V(.115,.125,.135); JT=V(.62,.50,.34); BKC=V(.045,.040,.040); HR0,HR1=(.34,.28,.20),(.95,.85,.62); b.swatch('毛',HR0,HR1)
    ff=lambda x,y,z:V(x,y,z)
    # 腹：重なり合う 5 枚の殻（前の殻の後ろの縁が、次の殻にかぶさる）
    gz=[-.86,-1.18,-1.72,-2.32,-2.90,-3.62]; big=1+.42*q; back=1+.42*q
    gzf=lambda z:(z+.86)*back-.86
    prof=curve([(.80,.10),(.86,.24),(.98,.52),(1.18,.80),(1.5,1.02),(1.95,1.13),(2.4,1.09),(2.85,.88),(3.2,.60),(3.45,.36),(3.62,.17)]); cy=curve([(.8,2.0),(1.5,1.96),(2.4,1.86),(3.62,1.62)])
    ov=[0,.20,.24,.24,.22]; plates=[]
    for i in range(5):
        a,e=-gz[i]-ov[i],-gz[i+1]; last=i==4
        def mk(a=a,e=e,last=last,i=i):
            z=lambda s:lerp(a,e,s); roll=lambda s:(1-.030*(1-s) if i else 1)+.022*ss(.1,.93,s)-(0 if last else .055*ss(.955,1.,s)); R=lambda s:(prof(z(s))[...,0])*roll(s)*big; pa=lambda s:np.stack([0*np.asarray(s),cy(z(s))[...,0]+(big-1)*.42,gzf(-z(s))],-1); return Tube(pa,R,lambda s:R(s)*.92,lambda s:R(s)*.86,cap=(.55 if i==0 else 0,1 if last else 0),pw=2.12)
        def md(c,i=i,last=last):
            chitin(c,DK*(1.0+.06*i),.30,.7); s=c.v; x=c.cs; lat=(c.sn+.45); g=groove(c,lat+9*(np.abs(x)<=.3),.035,.014,.5); below=ss(-.40,-.52,c.sn); c.C[:]=mix(c.C,DK*1.25,below*.6)
            if q: c.C[:]=mix(c.C,V(.62,.47,.33)*(.8+.4*c.n2)[...,None],.0)
            t=pile(c,.09,(.26,.26,.25),7+i,10,1.0,.25); c.R[:]=.30+.14*(c.n1-.5)+.16*(t-.5); c.Z[:]=.22
            if not last: e_=ss(.80,.97,s); rim(c,e_,(.46,.40,.30),.50); c.X+=.55*e_; groove(c,s-.80,.02,.004,.10)
            c.C*=(1-.45*ss(.22,.0,s)*(i>0))[...,None]
        v0=[0,.10,.22,.42,.66,.86,.965,1] if i==0 else [0,.22,.46,.72,.93,1] if not last else [0,.25,.5,.72,.88,1]
        vv=[[.0,.5,.93],[.2,.9]]; n1=[0,.3,.93,1][:4] if i==0 else [.12,.93] if not last else [.12,.6,1]; n2=[0,.45,.95] if i==0 else [0,.95] if not last else [0,.5,1]
        plates.append(b.add(Part(f'gas{i}',mk(),[(720,150),(900,190),(900,200),(800,190),(560,220)][i],[(26,v0),(14,n1),(9,n2),(5,n2)],md,inst=[dict(id=13)])))
    b.add(Part('acid',Tube(line((0,cy(3.58)[0]+(big-1)*.42-.02,gzf(-3.50)),(0,cy(3.62)[0]+(big-1)*.42-.10,gzf(-3.74))),curve([(0,.15),(.7,.085),(1,.06)]),cap=(0,.25)),(64,48),[(8,2),None,None,None],lambda c:chitin(c,DK*.6,.4),inst=[dict(id=13)])); b.pivot(13,(0,1.93,-.80),(-1,0,0),0,4)
    # 腹柄（立ったうろこ状の節）
    def pdm(c): chitin(c,RD*.92,.38); rugae(c,.006,26)
    b.add(Part('pet',Tube(spine([(0,1.86,-1.02),(0,1.93,-.80),(0,1.96,-.62),(0,1.94,-.34)]),curve([(0,.15),(.32,.19),(.55,.24),(.8,.17),(1,.16)]),curve([(0,.12),(.30,.30),(.50,.56),(.70,.30),(1,.15)]),curve([(0,.14),(.5,.20),(1,.15)]),cap=(0,0)),(224,150),[(12,[0,.2,.38,.5,.62,.8,1]),(8,[0,.38,.52,.75,1]),(5,[0,.5,1]),(4,[0,.5,1])],pdm))
    # 胸：前胸・中胸・前伸腹節を 1 つの面で。くびれと縫い目を入れる
    m=1+.16*q; tw=curve([(0,.26),(.10,.40),(.24,.47),(.38,.44),(.47,.40),(.56,.50),(.70,.585),(.84,.55),(.94,.38),(1,.26)]); tt=curve([(0,.18),(.10,.36),(.22,.45),(.36,.41),(.455,.33),(.54,.46),(.68,.56),(.82,.50),(.93,.32),(1,.2)]); tb=curve([(0,.24),(.2,.42),(.5,.46),(.75,.44),(.92,.32),(1,.2)])
    tp=spine([(0,1.92,-.50),(0,2.03,-.12),(0,2.09,.30),(0,2.18,.70),(0,2.16,1.10),(0,2.10,1.42)])
    def thd(c): s=c.v_; return -.018*gs(s-.655,.012)*ss(-.6,-.2,c.sn)-.020*gs(s-.465,.018)-.014*gs(c.sn+.35+.4*(s-.5),.10)*ss(.12,.3,s)*ss(.92,.8,s)
    thT=Tube(tp,lambda s:tw(s)[...,0]*m,lambda s:tt(s)[...,0]*m,lambda s:tb(s)[...,0]*m,cap=(.35,.35),pw=2.25)
    def vs(c): c.v_=thT.S(c.v)[0]; return c
    def tdisp(c): return thd(vs(c))
    def tm(c):
        chitin(c,RD,.36); s=vs(c).v_; k=ss(.5,.3,s); rugae(c,.0034,76,c.u+.05*np.sin(s*14),1.1,61,np.sin(c.v*math.pi)**.5); dk=ss(.42,.75,c.sn+.5*(c.n1-.5))*ss(.50,.66,s); c.C[:]=mix(c.C,DK*1.2,dk*.72); d,_=cells(c.P,13,8); c.H-=.006*ss(.42,.1,d)*(1-.4*k)
        for a,w in((.655,.006),(.465,.008),(.285,.005)): groove(c,s-a-.02*np.abs(c.cs),w,.014,.5)
        groove(c,(c.sn+.30+.35*(s-.5))*.5,.012,.012,.5); y=c.P[...,1]; z=c.P[...,2]
        for zz,yy in((.0,2.18),(.86,2.02)): # 気門
            r=np.hypot((z-zz)/.045,(y-yy)/.075); a=np.abs(c.P[...,0])>.2; c.H+=(.012*gs(r-1.15,.28)-.03*ss(1,.5,r))*a; c.C*=(1-.8*ss(1.05,.6,r)*a)[...,None]
        c.C*=(.80+.2*ss(-.7,.2,c.sn))[...,None]; c.Z+=.10
    TH=b.add(Part('meso',thT,(760,520),[(22,[0,.10,.18,.26,.33,.39,.43,.47,.51,.56,.62,.67,.74,.82,.91,1]),(13,[0,.16,.30,.45,.58,.76,1]),(8,[0,.2,.45,.7,1]),(5,[0,.07,.45,.93,1])],tm,tdisp))
    b.add(Part('neck',Tube(line((0,2.08,1.34),(0,2.20,1.72)),curve([(0,.17),(.5,.15),(1,.19)]),cap=(0,0)),(128,48),[(9,2),(6,1),None,None],lambda c:chitin(c,JT*.7,.6)))
    # 頭
    hw=curve([(0,.66),(.14,.80),(.34,.885),(.55,.87),(.74,.76),(.90,.60),(1,.50)]); ht=curve([(0,.46),(.2,.60),(.45,.63),(.7,.50),(.88,.36),(1,.26)]); hb=curve([(0,.44),(.3,.56),(.6,.48),(.85,.33),(1,.22)])
    hp=spine([(0,2.36,1.50),(0,2.385,1.86),(0,2.34,2.26),(0,2.22,2.62),(0,2.12,2.86)]); hT=Tube(hp,lambda s:hw(s)[...,0],lambda s:ht(s)[...,0],lambda s:hb(s)[...,0],cap=(.52,.42),pw=2.35)
    def hs(c): c.v_=hT.S(c.v)[0]; c.x=c.P[...,0]; c.z=c.P[...,2]; return c
    def hd(c): s=hs(c).v_; x=np.abs(c.x); top=ss(.0,.5,c.sn); return -.115*gs(c.x,.26)*ss(.30,.02,s)*ss(-.6,.3,c.sn)+.034*gs(x-.20-.05*(s-.6),.035)*top*ss(.52,.66,s)*ss(.90,.80,s)-.030*gs(np.hypot(x-.33,c.z-2.50),.085)*top+.018*gs(np.hypot((c.P[...,1]-2.47)/.33,(c.z-2.06)/.33)-1,.14)*ss(.3,.7,np.abs(c.cs))-.012*gs(c.x,.02)*top*ss(.22,.35,s)*ss(.75,.62,s)
    def hm(c):
        chitin(c,RD*1.02,.33); s=hs(c).v_; x=np.abs(c.x); top=ss(.0,.5,c.sn); r=rugae(c,.0024,104,c.u+.03*np.sin(s*6),1.0,61,ss(0,.6,np.sin(c.v*math.pi))); dk=ss(.30,.72,c.sn+.6*(c.n1-.5))*ss(.80,.45,s); c.C[:]=mix(c.C,DK*1.25,dk*.72)
        g=gs(c.x,.012)*top*ss(.2,.35,s)*ss(.70,.6,s); c.H-=.014*g; c.C*=(1-.4*g)[...,None]
        cl=.835+.22*np.clip(x,0,.6)**1.3-.03*gs(x,.10); groove(c,(s-cl)*top+(1-top),.010,.016,.55); fr=ss(cl,cl+.02,s)*top; c.C[:]=mix(c.C,RD*.80,fr*.6); c.H-=.004*fr*r
        rr=np.hypot(x-.33,c.z-2.50); groove(c,rr-.095,.016,.02,.6); c.C*=(1-.6*ss(.085,.05,rr)*top)[...,None]
        e=np.hypot((c.P[...,1]-2.47)/.265,(c.z-2.06)/.275); a=np.abs(c.cs)>.55; c.C*=(1-.93*ss(1.0,.88,e)*a)[...,None]; groove(c,(e-1.10)*np.where(a,1,9),.05,.014,.5)
        c.C*=(.84+.16*ss(-.8,.1,c.sn))[...,None]; c.C[:]=mix(c.C,RD*.62,.5*ss(.25,.0,s)); rim(c,ss(.93,1.,s),BKC,.7)
    HD=b.add(Part('head',hT,(1000,560),[(26,[0,.09,.16,.23,.30,.37,.44,.51,.58,.64,.70,.76,.82,.89,1]),(15,[0,.14,.28,.44,.60,.76,1]),(9,[0,.2,.45,.75,1]),(6,[0,.07,.4,.94,1])],hm,hd))
    eye(b,'eye',(.700,2.47,2.06),(1,.16,.10),(.262,.250,.20),(0,1,0),(200,110),11,[(16,6),(9,3),(6,1),None])
    for i,(x,z) in enumerate(((0,1.98),(.125,1.84))): # 単眼
        b.add(Part(f'oc{i}',Tube(line((x,2.93 if i==0 else 2.915,z),(x*1.05,3.045 if i==0 else 3.02,z-.01)),curve([(0,.055),(1,.055)]),cap=(0,1),up=(0,0,1)),(32,20),[(8,3),None,None,None],lambda c:(chitin(c,(.10,.05,.02),.12,0)),inst=[dict()] if i==0 else [dict(),dict(mir=True)],occ=False))
    # 頭楯の下の唇と、あごひげ（小あごひげ）
    b.add(Part('labr',Tube(line((0,2.07,2.70),(0,1.99,2.98)),curve([(0,.33),(.6,.30),(1,.20)]),curve([(0,.11),(1,.045)]),cap=(0,.4),pw=2.6),(160,64),[(12,3),(7,[0,.85]),None,None],lambda c:(chitin(c,RD*.72,.36),rim(c,ss(.8,1,c.v),BKC,.6))))
    b.add(Part('chin',Tube(line((0,1.90,2.05),(0,1.88,2.74)),curve([(0,.25),(.5,.30),(1,.15)]),curve([(0,.12),(1,.08)]),cap=(.6,.6)),(128,72),[(9,4),None,None,None],lambda c:chitin(c,JT*.75,.5)))
    b.add(Part('palp',Tube(spine([(.17,1.87,2.52),(.24,1.66,2.76),(.20,1.50,2.98),(.12,1.46,3.16)]),curve([(0,.040),(.3,.034),(.33,.024),(.6,.034),(.64,.022),(.9,.028),(1,.012)]),cap=(.4,.5),side=(1,0,.3)),(40,110),[(5,8),None,None,None],lambda c:chitin(c,JT,.5),inst=[dict(id=9),dict(id=10,mir=True)],occ=False))
    # 大あご：平たく曲がった刃と、内側の歯
    mp=spine([(.33,2.00,2.70),(.47,1.95,3.00),(.45,1.90,3.30),(.27,1.86,3.58),(.04,1.83,3.76)]); mw=curve([(0,.14),(.15,.165),(.42,.20),(.68,.165),(.9,.075),(1,.010)]); mh=curve([(0,.14),(.2,.115),(.6,.075),(1,.012)])
    tk=[.40,.52,.63,.735,.83,.91]; teeth=lambda s:np.max([.115*(1-.45*i/5)*np.clip(1-np.abs(s-t)/.047,0,1) for i,t in enumerate(tk)],0)
    mdT=Tube(mp,lambda s:mw(s)[...,0],lambda s:mh(s)[...,0],cap=(.4,0),up=(0,1,0)); inner=lambda c:ss(.72,.985,-c.cs) # 内側（中心を向く側）
    mg=(1+.10*q)
    def mdd(c): return teeth(c.v)*inner(c)
    def mdm(c): chitin(c,RD*.86,.34); s=c.v; a=c.sn*7+c.v*5+.8*(c.n1-.5); r=ss(.15,.9,np.abs((a*1.6%1)-.5)*2); c.H+=.0028*(r-.5); c.C*=(.95+.07*r)[...,None]; k=np.clip(ss(.55,.95,s)+inner(c)*ss(.28,.42,s)*1.0,0,1); c.C[:]=mix(c.C,BKC,k*.94); c.R-=.10*k
    vs_=[0,.10,.22,.33]+sorted(tk+[t+.05 for t in tk[:-1]]+[.36,.955,1.])
    b.add(Part('mand',mdT,(300,300),[(12,vs_),(7,[.04,.2,.45,.7,1]),(4,[.08,.45,1]),(3,[.1,1])],mdm,mdd,inst=[dict(id=11),dict(id=12,mir=True)])); 
    for m_,i in enumerate((11,12)): b.pivot(i,V(-.36 if m_ else .36,2.0,2.72),None,0 if not m_ else 0,3)
    # 触角
    def am(c,k): chitin(c,RD*(.86 if k=='scape' else .74),.44,.5,sc=1.6); c.Z+=.18; k=='fun' and pile(c,.30,(.5,.36,.22),31,10)
    antenna(b,(9,10),(.33,2.80,2.52),(1.12,3.34,2.86),[(1.34,3.26,3.28),(1.50,2.92,3.74),(1.56,2.46,4.14),(1.52,2.05,4.44)],.078,dict(sca=(96,200),fun=(96,420)),11,am,1.45,False)
    # 脚
    def lm(c,k): kk=dict(coxa=.86,femur=.72,tibia=.70,tarsus=.62)[k]; chitin(c,RD*kk,.30,.7,sc=1.3); (k=='femur' and c.C.__imul__((1-.42*ss(.25,.6,c.v+.25*(c.n1-.5))*ss(.98,.8,c.v))[...,None])); (rugae(c,.0020,22,None,.8) if k in('coxa','femur') else pile(c,.22,(.62,.46,.28),41,14)); c.Z+=.12; None
    LG=[]
    for i,(z,kz,fz,ph) in enumerate(((.86,1.15,3.0,0),(.20,.15,.62,math.pi),(-.34,-1.0,-2.66,0))):
        s_=[1,.98,1.10][i]; o=.10*q; LG.append(dict(id=1+i*2,ph=ph,J=[V(.27+o,1.92,z),V(.56+o,1.46,z+kz*.12),V(.78+o,1.50,z+kz*.20),V(2.72*s_+o,2.98,z+kz*.66),V(3.92*s_+o,.60,z+fz*.90),V(4.72*s_+o,.035,z+fz*1.08)],R=[.225,.135,.150,.100,.064],rs=(1.0,.96,1.05)[i]*(1+.18*q)))
    F,Tb,Ta=leg(b,'l',LG,dict(cox=(150,96),tro=(96,56),fem=(230,420),tib=(170,420),tar=(110,260),cla=(24,40)),RD,JT,lm)
    # 毛
    up=lambda c:ss(-.5,.3,c.sn); [b.hair(p,[26,34,34,30,26][i],.26*(1+.3*q),.0085,0,.75,up,(1,.3,0,0),20+i,dirf=REV) for i,p in enumerate(plates)]
    b.hair(HD,60,.22,.0075,0,.35,lambda c:ss(-.3,.4,c.sn)+.3,(1,.3,0,0),31); b.hair(TH,52,.24,.0075,0,.4,up,(1,.3,0,0),32); b.hair(Tb,16,.12,.006,0,.5,None,(1,0,0,0),33,dirf=REV); b.hair(F,8,.13,.006,0,.5,None,(1,0,0,0),34,dirf=REV)
    b.meta=dict(mouth=[0,1.95,3.5]); return b
def loft(st,cap=(0,0),pw=2.,**k): # [(y,z,横,上,下)] を通る胴
    a=np.array(st,float); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(a[:,:2],axis=0),axis=1))]; d/=d[-1]; f=[PchipInterpolator(d,a[:,i]) for i in range(5)]; g=lambda i:(lambda s:f[i](np.clip(s,0,1)))
    return Tube(lambda s:np.stack([0*np.asarray(s,float),g(0)(s),g(1)(s)],-1),g(2),g(3),g(4),pw=pw,cap=cap,**k)
# ================= クモ（ハエトリグモ） =================
def spider():
    b=Bug('SPIDER'); BR=V(.125,.072,.038); DK=V(.034,.024,.017); TN=V(.40,.27,.15); WH=V(.56,.48,.37); b.swatch('暗い毛',(.05,.036,.026),(.24,.17,.11)); b.swatch('白い毛',(.40,.34,.26),(.92,.86,.74)); b.swatch('橙の毛',(.36,.15,.05),(.95,.52,.20))
    # 頭胸部：前が角ばった箱形
    ct=loft([(1.42,-.62,.42,.34,.36),(1.44,-.35,.80,.56,.44),(1.47,.05,1.02,.74,.48),(1.52,.55,1.10,.82,.50),(1.55,1.05,1.09,.80,.50),(1.55,1.45,1.03,.72,.48),(1.54,1.72,.92,.58,.44),(1.54,1.86,.80,.44,.40)],(.5,.42),2.9)
    def cs(c): c.s=ct.S(c.v)[0]; c.x=c.P[...,0]; c.y=c.P[...,1]; c.z=c.P[...,2]; return c
    def cd(c): cs(c); e=lambda x,y,z,r,h:h*gs(np.sqrt((np.abs(c.x)-x)**2+(c.y-y)**2+(c.z-z)**2)/r,1); return e(.86,2.16,.98,.17,.07)+e(.80,2.20,.38,.20,.08)-.05*gs(c.x,.10)*gs(c.z-.10,.35)*ss(.3,.8,c.sn)-.035*gs(c.z-.42-.25*np.abs(c.x),.10)*ss(.2,.7,c.sn)
    def cm(c):
        chitin(c,DK*1.2,.42); cs(c); t=pile(c,.92,BR*1.15,3,10,.85,.6); n=c.n1-.5
        band=ss(.33,.18,np.abs(np.abs(c.x)-.66-.10*c.s+.08*n))*ss(-.05,.4,c.sn)*ss(1.40,1.10,c.z); c.C[:]=mix(c.C,TN*(.6+.8*t)[...,None],.75*band) # 両わきの明るい帯
        mid=gs(c.x,.13)*ss(.3,.7,c.sn)*ss(1.3,.7,c.z); c.C[:]=mix(c.C,WH*(.55+.8*t)[...,None],.62*mid)
        low=ss(-.05,-.35,c.sn)*ss(-.75,-.5,c.sn); c.C[:]=mix(c.C,WH*(.55+.8*t)[...,None],.55*low); fr=ss(1.52,1.72,c.z)*ss(1.95,1.62,c.y); c.C[:]=mix(c.C,V(.52,.24,.09)*(.5+.9*t)[...,None],.75*fr); c.C*=(.55+.45*ss(-1,-.2,c.sn))[...,None]
    CA=b.add(Part('car',ct,(980,620),[(26,[0,.10,.2,.3,.4,.5,.6,.68,.76,.83,.90,.95,1]),(16,[0,.16,.34,.52,.7,.85,1]),(9,[0,.06,.3,.62,.88,1]),(6,[0,.08,.5,.93,1])],cm,cd))
    # 目：前の大きな 2 つと、まわりの小さな目
    def em(c): r=(1-c.v); c.C[:]=mix(V(.004,.006,.006),V(.010,.034,.026),(ss(.75,.45,r)*ss(.12,.40,r)*(.6+.8*noise(c.P,7,3,4)))); c.C[:]=mix(c.C,V(.10,.035,.012),.6*gs(r-.80,.09)); c.R[:]=.045; c.K[:]=0
    def sk(c): chitin(c,DK,.5); pile(c,.9,V(.60,.27,.09),12,8); rim(c,ss(.86,.97,c.v),DK*.6,.9)
    def eyep(n,c0,o,rr,sz,l,l2):
        c0,o=V(*c0),unit(V(*o)); sd=unit(np.cross([0,1,0],o)); I=lambda:[dict(),dict(mir=True)]
        b.add(Part('es'+n,Tube(line(c0-o*rr*.9,c0+o*rr*.18),curve([(0,rr*1.18),(.55,rr*1.20),(.88,rr*1.13),(1,rr*.95)]),cap=(0,0),side=sd),(sz[0],max(16,sz[1]//2)),l2,sk,inst=I(),occ=False)); b.add(Part('ey'+n,Tube(line(c0,c0+o*rr*.92),curve([(0,rr),(1,rr)]),cap=(0,1),side=sd),sz,l,em,inst=I()))
    eyep('a',(.395,1.66,1.80),(.10,.02,1),.375,(220,130),[(20,8),(12,4),(7,2),(5,1)],[(20,4),(10,1),None,None]); eyep('b',(.875,1.78,1.60),(.55,.10,.85),.185,(96,56),[(14,5),(8,3),(5,1),None],[(14,3),(8,1),None,None])
    eyep('c',(.90,2.17,.98),(.75,.62,.25),.10,(48,28),[(10,4),None,None,None],[(10,2),None,None,None]); eyep('d',(.83,2.22,.36),(.75,.66,-.2),.135,(56,32),[(12,4),(7,2),None,None],[(12,2),None,None,None])
    # 上あご：金属のような緑と、牙
    ch=lambda:Tube(spine([(.28,1.42,1.62),(.31,1.16,1.92),(.33,.84,2.02),(.31,.60,1.98)]),curve([(0,.20),(.35,.265),(.7,.25),(1,.17)]),cap=(.4,.5),pw=2.3,side=(1,0,0))
    def chm(c): chitin(c,(.03,.12,.09),.24,.8); k=ss(.25,.75,noise(c.P,2.3,3,44)+.35*(c.v-.5)); c.C[:]=mix(V(.018,.085,.062),V(.055,.026,.075),k)*(.7+.6*c.n2)[...,None]; rugae(c,.006,20); c.R[:]=.22+.1*(c.n2-.5); rim(c,ss(.85,1,c.v),DK,.8)
    CH=b.add(Part('che',ch(),(260,220),[(14,8),(8,4),(6,[.1,.5,.95]),(4,[.1,.9])],chm,inst=[dict(),dict(mir=True)])); fg=Tube(spine([(.30,.66,2.02),(.27,.48,2.10),(.20,.34,2.08),(.12,.27,1.99)]),curve([(0,.085),(.5,.055),(1,.006)]),cap=(.4,0),side=(1,0,0)); b.add(Part('fan',fg,(48,90),[(7,5),(4,2),None,None],lambda c:(chitin(c,(.05,.018,.012),.14,0),rim(c,ss(.6,1,c.v),V(.012,.01,.01))),inst=[dict(),dict(mir=True)]))
    # 触肢：白っぽい毛のふさ
    PB=(.60,1.15,1.62); pa=Tube(spine([PB,(.80,1.24,2.02),(.80,1.06,2.42),(.66,.62,2.60),(.56,.30,2.66)]),curve([(0,.12),(.2,.125),(.42,.13),(.46,.11),(.65,.145),(.70,.12),(.88,.175),(1,.09)]),cap=(.4,.5),side=(1,0,0))
    def pm(c): chitin(c,BR,.5); t=pile(c,.95,TN,8,8,.75); k=ss(.45,.65,c.v); c.C[:]=mix(c.C,WH*1.1*(.5+.8*t)[...,None],.8*k); [groove(c,c.v-g,.012,.016,.5) for g in(.44,.68)]
    PL=b.add(Part('pal',pa,(120,360),[(9,[0,.1,.25,.42,.46,.56,.66,.70,.8,.9,1]),(6,[0,.25,.45,.7,.88,1]),(4,[.05,.5,.95]),None],pm,inst=[dict(id=9),dict(id=10,mir=True)]))
    for m,i in enumerate((9,10)): b.pivot(i,V(*PB)*[-1 if m else 1,1,1],None,1.6*m,2)
    b.add(Part('ped',Tube(line((0,1.50,-.45),(0,1.60,-.85)),curve([(0,.26),(.5,.20),(1,.26)]),cap=(0,0)),(100,40),[(10,2),(6,1),None,None],lambda c:chitin(c,DK,.6)))
    # 腹：毛におおわれ、山形の模様
    at=loft([(1.62,-.66,.55,.50,.46),(1.70,-.95,1.06,.92,.80),(1.76,-1.45,1.34,1.10,.98),(1.76,-1.95,1.36,1.10,.98),(1.70,-2.45,1.14,.92,.84),(1.60,-2.90,.72,.60,.56),(1.54,-3.16,.36,.30,.30)],(.5,.55),2.1)
    def am(c):
        s=at.S(c.v)[0]; chitin(c,DK,.6); x=np.abs(c.P[...,0]); z=-c.P[...,2]; t=pile(c,.95,BR*1.05,21,11,.85,.6); w=.10*(c.n1-.5); top=ss(-.25,.15,c.sn); p=0*x
        for zz,ww,ex in((1.22,.085,.95),(1.66,.095,1.05),(2.08,.09,.90),(2.46,.075,.65)): p=np.maximum(p,gs(z-zz-.50*x+w,ww)*ss(ex,ex-.25,x))
        p=np.maximum(p,gs(z-.86-.18*x*x+w,.12)*.95); c.C[:]=mix(c.C,WH*(.45+.85*t)[...,None],.85*np.clip(p,0,1)*top); dk=gs(x-.42-.1*np.sin(z*3),.16)*ss(1.0,1.5,z)*top*(1-p); c.C[:]=mix(c.C,DK*(.6+.8*t)[...,None],.72*dk)
        sd=ss(.05,-.25,c.sn)*ss(.25,.55,noise(c.P,2.6,3,71)); c.C[:]=mix(c.C,TN*(.45+.8*t)[...,None],.55*sd); c.C*=(.6+.4*ss(-1,-.3,c.sn))[...,None]
    AB=b.add(Part('abd',at,(1080,560),[(28,[0,.09,.17,.26,.35,.44,.53,.62,.71,.80,.89,1]),(16,[0,.16,.33,.5,.67,.84,1]),(9,[0,.28,.55,.8,1]),(6,[0,.06,.4,.75,1])],am,lambda c:.02*(noise(c.P,1.8,2,5)-.5),inst=[dict(id=13)])); b.pivot(13,(0,1.55,-.6),(-.6,0,0),0,4)
    b.add(Part('spn',Tube(line((.10,1.48,-3.08),(.13,1.42,-3.36)),curve([(0,.075),(.8,.055),(1,.03)]),cap=(0,.4)),(40,40),[(7,2),None,None,None],lambda c:(chitin(c,DK,.6),pile(c,.6,BR)),inst=[dict(id=13),dict(id=13,mir=True)],occ=False))
    # 脚 8 本：前脚は太く長い。しま模様と毛
    def lm(c,k):
        chitin(c,DK*1.3,.5); t=pile(c,.92,BR*1.2,51,8,.75,.5); v=c.v; w=.06*(c.n1-.5)
        if k=='femur': q=gs(v-.86+w,.07)*.8+gs(v-.42+w,.06)*.5
        elif k=='tibia': q=gs(v-.05,.05)*.6+gs(v-.42+w,.06)*.85+gs(v-.80+w,.05)*.7; [groove(c,v-g,.010,.022,.6) for g in(.27,.985)]
        elif k=='tarsus': q=gs(v-.22,.10)*.8+gs(v-.68,.08)*.6; groove(c,v-.50,.014,.016,.6)
        else: q=0*v
        c.C[:]=mix(c.C,WH*(.45+.85*t)[...,None],np.clip(q,0,1)*.8)
    LG=[]
    for i,(z,kz,fz,ph,ln,th) in enumerate(((1.15,1.6,2.6,0,1.12,1.25),(.70,.6,1.1,math.pi,1,1.),(.25,-.5,-.9,0,.95,.98),(-.18,-1.4,-2.7,math.pi,1.05,1.05))):
        LG.append(dict(id=1+i*2,ph=ph,J=[V(.58,1.18,z),V(.90,1.20,z+kz*.13),V(1.06,1.30,z+kz*.2),V(2.25*ln,2.52,z+kz*.72),V(3.30*ln,1.16,z+fz*.90),V(3.98*ln,.045,z+fz*1.06)],R=[.25,.21,.185,.150,.085],rs=th))
    F,Tb,Ta=leg(b,'l',LG,dict(cox=(140,80),tro=(110,56),fem=(230,400),tib=(210,440),tar=(130,260),cla=(24,36)),BR*.8,DK*1.5,lm,claw=.11,seg=2,spur=0,dust=.5,fem=[(0,.80),(.12,1.0),(.4,1.18),(.75,1.0),(.93,.86),(1,.82)],tib=[(0,.95),(.08,1.12),(.18,1.16),(.255,.98),(.285,.92),(.45,1.0),(.8,.82),(.96,.72),(1,.62)])
    up=lambda c:ss(-.7,.1,c.sn)
    b.hair(AB,520,.27,.0085,0,.7,up,(1,.3,0,0),1,dirf=REV); b.hair(AB,150,.33,.008,1,.6,up,(1,.3,0,0),2,dirf=REV); b.hair(CA,260,.21,.008,0,.6,up,(1,.3,0,0),3); b.hair(CA,70,.26,.009,2,.2,lambda c:ss(1.2,1.55,c.P[...,2])*ss(-.6,0,c.sn),(1,.35,0,0),4); b.hair(CA,40,.24,.009,1,.4,up,(1,.3,0,0),5)
    b.hair(F,46,.18,.0085,0,.8,None,(1,.25,0,0),6,dirf=REV); b.hair(Tb,50,.19,.0085,0,.7,None,(1,.25,0,0),7,dirf=REV); b.hair(Tb,12,.24,.009,1,.4,None,(1,.25,0,0),8,dirf=REV); b.hair(Ta,20,.13,.008,0,.5,None,(1,0,0,0),9,dirf=REV); b.hair(PL,90,.20,.009,1,.5,lambda c:.2+ss(.3,.7,c.v),(1,.35,0,0),10,dirf=REV); b.hair(CH,16,.16,.007,1,.5,None,(1,0,0,0),11,dirf=REV)
    return b
# ================= スズメバチ =================
def wasp():
    b=Bug('WASP'); OR=V(.66,.27,.035); YL=V(.68,.32,.045); DK=V(.050,.026,.016); BN=V(.17,.065,.022); b.swatch('毛',(.20,.11,.05),(.78,.55,.27))
    ht=loft([(1.38,.74,.40,.40,.44),(1.39,.92,.62,.52,.62),(1.37,1.12,.68,.52,.70),(1.32,1.32,.62,.46,.68),(1.26,1.48,.46,.36,.56),(1.20,1.56,.32,.26,.42)],(.45,.5),2.35)
    xx=lambda c:np.abs(c.P[...,0])
    def hd(c): x=xx(c); y,z=c.P[...,1],c.P[...,2]; f=ss(1.2,1.45,z); return -.035*gs(x-.17,.075)*gs(y-1.52,.12)*f+.03*gs(np.hypot(x/.30,(y-1.02)/.24)-.6,.4)*f-.02*gs(x,.02)*ss(1.5,1.7,y)
    def hm(c):
        chitin(c,OR,.30,.5,.26); x=xx(c); y,z=c.P[...,1],c.P[...,2]; f=ss(1.15,1.4,z); cl=np.hypot(x/.31,(y-1.00)/.27); groove(c,(cl-1)*np.where(z>1.25,1,9),.05,.014,.5); c.C[:]=mix(c.C,YL,.75*ss(1,.9,cl)*f); d,_=cells(c.P,30,8); c.H-=.0022*ss(.4,.1,d); groove(c,x+9*(y<1.30)+9*(y>1.72),.010,.012,.5); sk_=gs(np.hypot((x-.17)/.10,(y-1.56)/.10),.9)*f; c.C[:]=mix(c.C,DK,.75*sk_); c.C[:]=mix(c.C,BN,.6*ss(1.0,.8,z)); oc=gs(np.hypot(x-.02,z-1.18)/.20,1)*ss(1.6,1.8,y); c.C[:]=mix(c.C,DK,.8*oc); c.Z+=.15
    HD=b.add(Part('head',ht,(760,430),[(24,[0,.12,.24,.36,.48,.6,.7,.8,.9,1]),(14,[0,.2,.42,.64,.84,1]),(8,[0,.3,.65,1]),(6,[0,.07,.5,.93,1])],hm,hd))
    # 腎臓形の複眼
    ep=Tube(spine([(.53,1.80,1.12),(.575,1.60,1.24),(.60,1.36,1.24),(.565,1.12,1.17),(.50,.96,1.08)]),curve([(0,.12),(.3,.15),(.6,.17),(1,.12)]),curve([(0,.17),(.25,.22),(.5,.235),(.8,.22),(1,.15)]),cap=(.5,.5),up=(0,0,1))
    def em(c): d=hexc(c.v*46,c.u*34); c.H+=.004*(1-d*d); c.C[:]=mix(V(.035,.014,.008),V(.11,.038,.014),ss(.3,.75,noise(c.P,2.8,3,2))); c.R[:]=.15+.2*ss(.55,.95,d); c.K[:]=.6
    b.add(Part('eye',ep,(220,240),[(14,9),(9,5),(6,2),(4,2)],em,inst=[dict(),dict(mir=True)]))
    for i,(x,z) in enumerate(((0,1.22),(.10,1.12))): b.add(Part(f'oc{i}',Tube(line((x,1.87,z),(x*1.05,1.915,z)),curve([(0,.05),(1,.05)]),cap=(0,1),up=(0,0,1)),(32,20),[(8,3),None,None,None],lambda c:chitin(c,(.09,.03,.01),.1,0),inst=[dict()] if i==0 else [dict(),dict(mir=True)],occ=False))
    mp=Tube(spine([(.27,.84,1.30),(.31,.70,1.50),(.22,.58,1.68),(.04,.53,1.78)]),curve([(0,.13),(.5,.13),(1,.05)]),curve([(0,.10),(1,.04)]),cap=(.4,.3),up=(0,0,1)); b.add(Part('mand',mp,(150,150),[(10,6),(6,3),(4,1),None],lambda c:(chitin(c,OR*.7,.3),rim(c,ss(.45,.9,c.v),DK*.7)),lambda c:.05*np.clip(np.abs((c.v*7%1)-.5)*2-.3,0,1)*ss(.45,.6,c.v)*ss(.5,.9,-c.cs),inst=[dict(id=11),dict(id=12,mir=True)]))
    for m,i in enumerate((11,12)): b.pivot(i,((-1)**m*.27,.86,1.28),None,0,3)
    antenna(b,(9,10),(.16,1.56,1.46),(.36,1.98,1.78),[(.54,2.00,2.10),(.72,1.86,2.48),(.86,1.60,2.76)],.060,dict(sca=(80,130),fun=(80,300)),11,lambda c,k:(chitin(c,OR*.8 if k=='scape' else BN,.45,.4),k=='fun' and rim(c,ss(.5,1,c.v),DK,.6)),1.25)
    # 胸：毛におおわれ、黒に茶色のすじ
    tt=loft([(1.22,-.60,.24,.22,.24),(1.27,-.42,.46,.42,.44),(1.32,-.12,.62,.60,.58),(1.36,.22,.66,.66,.60),(1.35,.50,.58,.56,.54),(1.33,.74,.38,.36,.38),(1.34,.88,.24,.22,.24)],(.45,.4),2.2)
    def td(c): z=c.P[...,2]; return -.028*gs(z-.42-.10*np.abs(c.cs),.022)-.034*gs(z+.12,.020)*ss(0,.4,c.sn)-.034*gs(z+.30,.020)*ss(-.2,.3,c.sn)+.045*gs((z+.21)/.09,1)*ss(.4,.8,c.sn)
    def tm(c): chitin(c,DK,.45,1.); z=c.P[...,2]; x=xx(c); t=pile(c,.55,V(.12,.060,.026),31,16,1.1); [groove(c,z-g,.014,.016,.5) for g in(-.12,-.30)]; sc=ss(-.32,-.28,z)*ss(-.10,-.14,z)*ss(.45,.65,c.sn); c.C[:]=mix(c.C,OR*(.7+.5*t)[...,None],.85*sc); k=gs(z-.55,.10)*ss(-.1,.3,c.sn); c.C[:]=mix(c.C,BN*1.3,.7*k); tg=gs(np.hypot(x-.60,(z-.26)*.8)/.13,1)*ss(.1,.4,c.sn); c.C[:]=mix(c.C,OR,.7*tg); c.Z+=.2
    TH=b.add(Part('tho',tt,(720,470),[(22,[0,.10,.18,.26,.32,.36,.46,.58,.68,.78,.9,1]),(13,[0,.18,.32,.5,.7,1]),(8,[0,.3,.65,1]),(5,[0,.07,.5,.93,1])],tm,td))
    b.add(Part('pet',Tube(line((0,1.24,-.50),(0,1.17,-.86)),curve([(0,.14),(.4,.10),(1,.20)]),cap=(0,0)),(90,60),[(9,3),(6,1),None,None],lambda c:chitin(c,BN*.7,.4),inst=[dict(id=13)])); b.pivot(13,(0,1.23,-.55),(-1,0,0),0,4)
    # 腹：黄と黒のしま。縁が波打つ
    prof=curve([(.72,.12),(.80,.30),(.95,.52),(1.25,.66),(1.6,.67),(1.95,.59),(2.3,.44),(2.6,.27),(2.86,.10)]); gy=curve([(.72,1.18),(1.3,1.12),(2.0,1.00),(2.86,.76)]); E=[.74,1.10,1.52,1.92,2.28,2.58,2.88]; pl=[]
    for i in range(6):
        a,e=E[i]-(.12 if i else 0),E[i+1]; last=i==5
        def mk(a=a,e=e,last=last,i=i):
            z=lambda s:lerp(a,e,s); R=lambda s:prof(z(s))[...,0]*((1-.035*(1-s) if i else 1)+.025*ss(.1,.93,s)-(0 if last else .05*ss(.95,1,s))); return Tube(lambda s:np.stack([0*np.asarray(s,float),gy(z(s))[...,0],-z(s)],-1),R,lambda s:R(s)*.96,lambda s:R(s)*.90,cap=(.35 if i==0 else 0,1 if last else 0),pw=2.1)
        def md(c,i=i,last=last):
            s=c.v; x=np.abs(c.cs); chitin(c,YL,.24,.6,.24); e_=.60+.10*np.cos(c.th*2+math.pi)-.13*gs(c.cs,.16)*(c.sn>0)-.07*gs(x-.62,.10)+.05*(c.n1-.5); 
            if last: e_=e_*0-1
            if i==0: e_=e_+.05
            dk=ss(e_+.03,e_-.03,s); c.C[:]=mix(mix(c.C,OR*1.05,.45*ss(.75,1,s)),DK*.75,dk); sp=ss(1.15,.85,np.hypot((x-.60)/.10,(s-.66)/.11))*(c.sn>.1)*0; c.C[:]=mix(c.C,DK,.85*sp); c.R[:]=.22+.14*(c.n2-.5); rugae(c,.0012,90,c.v*1.0,.5) if False else None; groove(c,s-.90,.02,.004,.12); c.C*=(1-.5*ss(.20,.0,s)*(i>0))[...,None]; c.X+=.35*ss(.8,1,s)
        v0=[0,.12,.3,.55,.8,.95,1] if i==0 else [0,.25,.5,.75,.94,1] if not last else [0,.3,.55,.78,.92,1]; pl.append(b.add(Part(f'g{i}',mk(),[(420,130),(640,170),(640,160),(580,150),(420,130),(280,120)][i],[(24,v0),(13,[0,.12,.45,.94] if i==0 else [0,.45,.94] if not last else [.1,.6,1]),(8,[0,.2,.95] if i==0 else [0,.5,.95] if not last else [0,.5,1]),(6,[0,.3,.95] if i==0 else [0,.95] if not last else [0,1])],md,inst=[dict(id=13)])))
    b.add(Part('sting',Tube(spine([(0,.78,-2.82),(0,.71,-3.02),(0,.60,-3.22)]),curve([(0,.055),(.5,.034),(1,.004)]),cap=(.3,0)),(40,70),[(7,4),(4,1),None,None],lambda c:chitin(c,DK*.5,.14,0),inst=[dict(id=13)]))
    def lm(c,k): chitin(c,dict(coxa=DK*1.3,femur=BN*.8,tibia=OR*.85,tarsus=OR)[k],.34,.6,sc=1.6); k in('femur',) and rim(c,ss(.6,.95,c.v),OR,.8); c.Z+=.1
    LG=[dict(id=1+i*2,ph=p,J=[V(.32,1.02,z),V(.52,.84,z+.03),V(.62,.80,z+.05),V(1.12,.66,z+k),V(1.20,-.10,z+k-.42),V(1.16,-.62,z+k-.86)],R=[.13,.09,.085,.062,.038],rs=1+.08*i) for i,(z,k,p) in enumerate(((.48,.42,0),(.12,.10,2),(-.22,-.22,4)))]
    F,Tb,Ta=leg(b,'l',LG,dict(cox=(90,60),tro=(60,40),fem=(140,220),tib=(110,230),tar=(80,190),cla=(20,30)),OR,YL*.9,lm,claw=.09,dust=0)
    up=lambda c:ss(-.6,.2,c.sn); b.hair(TH,190,.17,.0075,0,.6,up,(1,.3,0,0),1); b.hair(HD,60,.12,.0055,0,.4,None,(1,0,0,0),2); [b.hair(p,18,.11,.005,0,.7,up,(1,0,0,0),3+i,dirf=REV) for i,p in enumerate(pl)]; b.hair(Tb,12,.10,.005,0,.5,None,(1,0,0,0),12,dirf=REV)
    return b
# ================= カブトムシ =================
def beetle():
    b=Bug('BEETLE'); SH=V(.060,.0175,.0075); BK=V(.017,.0115,.0085); RD=V(.13,.045,.017); b.swatch('毛',(.26,.12,.04),(.80,.50,.20))
    JT=V(.20,.12,.06); X=lambda c:np.abs(c.P[...,0]); up=lambda c:ss(.05,.3,c.sn)
    # 上ばね：つやのある丸い殻、合わせ目と点の列
    et=loft([(1.40,.92,1.28,.62,.50),(1.42,.70,1.62,.96,.50),(1.44,.20,1.84,1.26,.42),(1.44,-.50,1.93,1.38,.38),(1.42,-1.20,1.84,1.32,.38),(1.36,-1.85,1.52,1.06,.38),(1.28,-2.40,1.02,.68,.34),(1.22,-2.72,.58,.36,.26)],(.35,.55),2.15)
    def ed(c): x=X(c); s=et.S(c.v)[0]; return -.040*gs(x,.030)*up(c)*ss(.06,.14,s)+.026*gs(x-.075,.045)*up(c)-.020*gs(c.sn-.03,.04)+.05*gs(np.hypot((np.abs(c.cs)-.72)/.16,(s-.10)/.09),1)*up(c)+.03*gs(np.hypot((np.abs(c.cs)-.55)/.2,(s-.86)/.07),1)*up(c)
    def em(c):
        chitin(c,SH,.17,.35,.14); s=et.S(c.v)[0]; x=X(c); groove(c,x+9*(c.sn<.05)+9*(s<.07),.010,.03,.8); t=ss(.65,.05,c.sn); c.C[:]=mix(c.C,BK*1.3,.55*t); c.C*=(1+.5*ss(.5,.8,noise(c.P,1.1,3,14))*ss(.2,.7,c.sn))[...,None]
        a=np.arctan2(c.P[...,1]-1.35,c.P[...,0])/math.pi*30; r=np.abs((a%1)-.5); L=-c.P[...,2]*9.; q=np.hypot(((a+.5)%1)-.5,((L+np.floor(a+.5)*.37)%1-.5)*.8); pit=ss(.20,.08,q)*ss(.18,.35,c.sn)*ss(.05,.12,s)*ss(.97,.88,s); c.H-=.009*pit; c.C*=(1-.35*pit)[...,None]; lo=ss(.0,-.06,c.sn); c.C[:]=mix(c.C,BK,lo); c.R[:]=np.clip(c.R+.12*(c.n2-.5)+.25*lo,.08,1)
        sc=ss(.30,.27,x+(s-.02)*2.2)*up(c)*ss(.16,.13,s); c.H-=.010*gs(x+(s-.02)*2.2-.29,.018)*up(c); c.C[:]=mix(c.C,BK*2,.6*sc)
    EL=b.add(Part('ely',et,(1300,660),[(34,[0,.08,.15,.23,.31,.39,.47,.55,.63,.71,.79,.87,.94,1]),(19,[0,.14,.28,.44,.6,.76,.9,1]),(11,[0,.10,.32,.55,.78,.94,1]),(7,[0,.12,.4,.75,.95,1])],em,ed))
    # 腹の下側：節
    ut=loft([(1.18,.95,1.05,.3,.36),(1.12,.2,1.50,.4,.52),(1.12,-.9,1.52,.4,.52),(1.14,-1.9,1.12,.4,.42),(1.14,-2.50,.50,.3,.26)],(.4,.5),2.2)
    def um(c): chitin(c,BK*2.4,.36); z=c.P[...,2]; [groove(c,z-g,.03,.03,.5) for g in(-.5,-.95,-1.35,-1.72,-2.05,.35)]; pile(c,.25,RD,5,10)
    UN=b.add(Part('und',ut,(620,260),[(20,8),(12,[0,.3,.7,1]),(7,[0,.07,.5,.93,1]),(5,[0,.1,.9,1])],um))
    # 前胸：盾の形と、短い角
    pt=loft([(1.46,.72,.86,.50,.46),(1.50,.94,1.34,.84,.58),(1.50,1.30,1.50,.98,.62),(1.44,1.70,1.34,.82,.56),(1.36,2.02,.92,.54,.46),(1.30,2.18,.62,.34,.36)],(.4,.45),2.3)
    def pd(c): z=c.P[...,2]; x=X(c); return .04*gs(z-.86,.05)*up(c)-.05*gs(z-.97,.05)*up(c)+.035*gs(z-2.02,.05)*up(c)+.10*gs(np.hypot(x/.30,(z-1.62)/.34),1)*up(c)-.05*gs(np.hypot((x-.80)/.14,(z-1.42)/.18),1)*up(c)
    def pmm(c): chitin(c,SH*.72,.18,.5,.14); d,i=cells(c.P,9,3); pit=ss(.30,.12,d)*ss(.35,.75,np.abs(c.cs)); c.H-=.010*pit; c.C*=(1-.3*pit)[...,None]; c.C[:]=mix(c.C,BK,.6*ss(.4,-.1,c.sn)); c.R[:]=c.R+.1*(c.n2-.5)
    b.add(Part('pro',pt,(980,420),[(30,[0,.09,.17,.24,.32,.42,.52,.63,.75,.87,.94,1]),(17,[0,.14,.3,.5,.75,1]),(10,[0,.12,.4,.72,.93,1]),(7,[0,.12,.5,.92,1])],pmm,pd))
    hm_=lambda c:(chitin(c,SH*.95,.22,.6,.2,1.4),rugae(c,.003,18,None,1.))
    def horn(nm,pts,r,sz,l,inst=None,cap=(.2,.6),up_=(0,1,0),tb=None): b.add(Part(nm,Tube(spine(pts),curve(r),curve(tb or [(a,x*1.12) for a,x in r]),cap=cap,side=(1,0,0)),sz,l,hm_,inst=inst))
    M=lambda:[dict(),dict(mir=True)]
    horn('th',[(0,2.28,1.42),(0,2.50,1.78),(0,2.60,2.16),(0,2.58,2.44)],[(0,.40),(.18,.24),(.5,.150),(.85,.125),(1,.10)],(200,220),[(12,7),(8,4),(5,2),(4,1)]); horn('tf',[(0,2.59,2.26),(.10,2.60,2.52),(.26,2.66,2.72)],[(0,.10),(.5,.075),(1,.03)],(60,60),[(8,4),(5,2),(3,1),None],M(),(.3,.7))
    # 頭と、枝分かれした長い角
    ht=loft([(1.26,1.94,.50,.34,.32),(1.24,2.16,.72,.42,.38),(1.18,2.42,.70,.36,.36),(1.12,2.64,.52,.24,.28),(1.08,2.76,.38,.14,.18)],(.4,.4),2.5); b.add(Part('head',ht,(460,230),[(20,9),(12,[0,.25,.5,.75,1]),(7,[0,.07,.5,.93,1]),(5,[0,.1,.9,1])],lambda c:(chitin(c,BK*1.8,.28,1.),c.H.__isub__(.008*ss(.35,.1,cells(c.P,14,5)[0]))),lambda c:.05*gs(X(c)-.52,.12)*gs(c.P[...,2]-2.2,.14)))
    horn('h0',[(0,1.34,2.44),(0,1.52,2.98),(0,1.86,3.48),(0,2.38,3.84),(0,2.86,3.92)],[(0,.40),(.10,.30),(.3,.215),(.6,.165),(.85,.155),(1,.13)],(260,480),[(14,14),(9,7),(6,4),(4,[.05,.5,.95])],tb=[(0,.34),(.1,.28),(.3,.235),(.6,.185),(1,.12)])
    horn('h1',[(-.02,2.66,3.93),(.10,2.88,3.94),(.27,3.06,3.86),(.44,3.24,3.72)],[(0,.10),(.3,.115),(.55,.095),(.8,.078),(1,.045)],(110,140),[(9,8),(6,4),(4,1),(3,1)],M(),(.2,.6)); horn('h2',[(.33,3.06,3.84),(.40,3.28,3.76),(.36,3.48,3.64)],[(0,.085),(.6,.055),(1,.02)],(60,60),[(7,4),(4,2),None,None],M(),(.3,.7)); horn('h3',[(.30,3.10,3.82),(.52,3.27,3.62),(.68,3.32,3.42)],[(0,.085),(.6,.055),(1,.02)],(60,60),[(7,4),(4,2),None,None],M(),(.3,.7))
    eye(b,'eye',(.64,1.24,2.26),(1,.12,.25),(.16,.18,.14),(0,1,0),(110,60),9,[(12,5),(7,2),(5,1),None],glow=(.05,.03,.02))
    b.add(Part('max',Tube(spine([(.30,.98,2.56),(.36,.90,2.80),(.30,.86,2.98)]),curve([(0,.13),(.6,.10),(1,.04)]),cap=(.4,.5),side=(1,0,0)),(90,70),[(8,4),(5,1),None,None],lambda c:(chitin(c,RD,.4),pile(c,.6,RD*2.4,9,8)),inst=M()))
    AI=lambda:[dict(id=9),dict(id=10,mir=True)]; AB_=(.58,1.12,2.46); [b.pivot(i,V(*AB_)*[(-1)**m,1,1],None,1.6*m,2) for m,i in enumerate((9,10))]; b.add(Part('ant',Tube(spine([AB_,(.84,1.20,2.66),(1.00,1.30,2.92),(1.08,1.36,3.14)]),curve([(0,.06),(.3,.045),(.8,.04),(1,.05)]),cap=(.4,.4),side=(1,0,0)),(48,120),[(6,6),(4,2),None,None],lambda c:chitin(c,RD*.8,.4),inst=AI()))
    b.add(Part('lam',Tube(line((1.07,1.36,3.08),(1.16,1.42,3.42)),curve([(0,.05),(.4,.10),(.8,.095),(1,.05)]),curve([(0,.05),(.5,.06),(1,.03)]),cap=(.5,.5),side=(.4,.9,0)),(60,60),[(9,4),(5,2),None,None],lambda c:(chitin(c,RD,.45),[groove(c,((c.u*2)%1)-g,.02,.02,.6) for g in(.35,.65)]),inst=AI()))
    # 脚：太く、すねに歯
    def lm(c,k): chitin(c,BK*(2.6 if k!='tarsus' else 2.0)+RD*.12,.24,.8,sc=1.1); k=='femur' and (rugae(c,.004,16,None,1.)); k=='tibia' and (rugae(c,.007,9,None,.8)); c.H-=.006*ss(.32,.12,cells(c.P,11,6)[0])
    LG=[]
    for i,(z,kz,fz,ph) in enumerate(((1.02,.75,1.75,0),(.10,-.05,-.10,math.pi),(-.80,-.75,-1.85,0))): LG.append(dict(id=1+i*2,ph=ph,J=[V(.98,1.02,z),V(1.38,.96,z+kz*.15),V(1.56,1.02,z+kz*.22),V(2.50,1.66,z+kz),V(3.10,.42,z+fz*.92),V(3.72,.04,z+fz*1.12)],R=[.36,.28,.27,.175,.075],rs=(1.04,.96,1.05)[i]))
    F,Tb,Ta=leg(b,'l',LG,dict(cox=(200,110),tro=(140,64),fem=(330,330),tib=(260,360),tar=(120,280),cla=(36,60)),RD,JT,lm,claw=.24,spur=.26,dust=.8,fem=[(0,.72),(.12,1.0),(.42,1.16),(.75,1.0),(.94,.78),(1,.72)],tib=[(0,.72),(.08,.92),(.18,.78),(.5,.95),(.85,1.35),(.97,1.42),(1,1.2)])
    sg=lambda t,k,o:(lambda q:(lambda j,s_:Tube(line(j[3]+(j[4]-j[3])*t+s_*o*.06,j[3]+(j[4]-j[3])*(t+.10)+s_*o*k),curve([(0,.105),(.6,.06),(1,.006)]),cap=(.3,0),side=unit(j[4]-j[3])))(q['J'],unit(np.cross([0,1,0],[*(q['J'][3]-q['J'][0])*[1,0,1]]))*(1 if q['J'][5][2]>0 else -1)))
    b.add(Part('tth',sg(.4,.3,1)(LG[0]),(40,48),[(6,3),(4,1),None,None],lambda c:chitin(c,BK*1.6,.25),inst=[dict(f=sg(t,k,o)(q),id=q['id']+m,k=1,mir=bool(m)) for q in LG for m in(0,1) for t,k,o in((.34,.24,1),(.58,.29,1),(.80,.32,1))],occ=False))
    b.hair(UN,120,.20,.009,0,.5,lambda c:ss(.25,-.1,c.sn),(1,.3,0,0),1); b.hair(F,14,.16,.007,0,.5,None,(1,0,0,0),2,dirf=REV); b.hair(Tb,16,.15,.007,0,.5,None,(1,0,0,0),3,dirf=REV)
    return b
# ================= ハチの羽 =================
def wing(out='out/en',W=512,H=256,k=4):
    """前羽（上半分）と後ろ羽（下半分）。左が付け根、上が前の縁。R=すじの濃さ、G=不透明さ、B=厚み（色むら）"""
    import cv2; h=H//2; A=np.zeros((H*k,W*k),np.float32); Vn=A.copy(); Th=A.copy()
    def sp(p,n=60): p=np.array(p,float); t=np.linspace(0,1,len(p)); return np.stack([np.interp(np.linspace(0,1,n),t,p[:,i]) for i in(0,1)],1) if len(p)<3 else np.array(spine([(x,y,0) for x,y in p])(np.linspace(0,1,n)))[:,:2]
    def one(y0,out_,vs,st):
        m=lambda p:(np.array(p)*[W*k*.965,h*k*.90]+[W*k*.012,y0*k+h*k*.05]); P=m(sp(out_+[out_[0]],240)).astype(np.int32); a=np.zeros_like(A); cv2.fillPoly(a,[P],1.); np.maximum(A,a,out=A); cv2.polylines(Vn,[P],True,.55,int(1.5*k))
        for r,p in vs: Q=m(sp(p,80)); cv2.polylines(Vn,[Q.astype(np.int32)],False,1.,max(1,int(r*k)))
        if st: Q=m(sp(st,30)).astype(np.int32); cv2.polylines(Vn,[Q],False,1.,int(7*k))
        yy,xx=np.mgrid[0:H*k,0:W*k]; Th[:]=np.maximum(Th,a*(1-np.clip((yy-(y0*k+h*k*.05))/(h*k*.9),0,1)))
    one(0,[(0,.30),(.10,.15),(.35,.07),(.66,.03),(.86,.07),(.97,.24),(1,.44),(.95,.66),(.80,.90),(.60,1.0),(.40,.93),(.20,.70),(.05,.48)],
        [(5,[(0,.31),(.10,.17),(.35,.09),(.66,.05)]),(3,[(.02,.35),(.20,.24),(.44,.15),(.62,.10)]),(2.6,[(.70,.10),(.80,.25),(.90,.24),(.955,.17)]),(3,[(.02,.38),(.22,.42),(.42,.46)]),(2.6,[(.42,.46),(.45,.30),(.46,.14)]),(2.4,[(.22,.42),(.36,.62),(.52,.68),(.68,.72)]),(2.2,[(.48,.15),(.55,.31),(.72,.36),(.84,.26)]),(2.2,[(.42,.46),(.58,.47),(.78,.54),(.93,.55)]),(2,[(.60,.33),(.61,.47)]),(2,[(.70,.36),(.72,.52)]),(2,[(.57,.47),(.55,.68)]),(2,[(.74,.53),(.70,.72)]),(2.4,[(.03,.42),(.24,.66),(.48,.88)]),(2,[(.30,.55),(.32,.72)]),(1.8,[(.68,.72),(.76,.90)])],[(.66,.075),(.70,.085),(.735,.085)])
    one(h,[(0,.26),(.12,.12),(.40,.06),(.72,.12),(.93,.32),(1,.52),(.90,.80),(.68,.98),(.42,.94),(.18,.66),(.04,.42)],[(3.6,[(0,.28),(.12,.14),(.42,.09)]),(2.6,[(.02,.32),(.28,.28),(.52,.30),(.80,.42)]),(2.2,[(.42,.09),(.52,.30)]),(2.2,[(.02,.36),(.26,.52),(.50,.66),(.74,.74)]),(2,[(.52,.30),(.50,.66)]),(2,[(.26,.52),(.40,.82)])],None)
    n=noise(np.stack([*np.meshgrid(np.linspace(0,8,W*k//4),np.linspace(0,4,H*k//4)),np.zeros((H*k//4,W*k//4))],-1),1.,3,3); n=cv2.resize(n.astype(np.float32),(W*k,H*k)); g=lambda a:cv2.resize(a,(W,H),interpolation=cv2.INTER_AREA)
    a=cv2.GaussianBlur(A,(0,0),k*.6); v=np.clip(Vn,0,1)*(A>0); op=A*np.clip(.20+.16*Th+.10*(n-.5)+.70*v,0,1); im=np.stack([g(v),g(op),g(np.clip(.35+.55*Th+.5*(n-.5),0,1))],-1)
    cv2.imwrite(out+'/WING.jpg',(np.clip(im[...,::-1],0,1)*255+.5).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,90,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444]); print('WING',os.path.getsize(out+'/WING.jpg'))
B={'ANT':lambda:ant(),'QUEEN':lambda:ant('QUEEN',1.),'SPIDER':spider,'WASP':wasp,'BEETLE':beetle}
if __name__=='__main__':
    a=[x for x in sys.argv[1:] if x not in('quick','mesh')]
    for k in a:
        if k=='WING': wing()
        elif k=='QUEEN' or 'mesh' in sys.argv: b=B[k](); b.pack(); print(k,b.mesh('out/en')) # 女王は形だけ。絵はアリと同じ物を使う
        else: B[k]().bake('out/en','quick' in sys.argv)
