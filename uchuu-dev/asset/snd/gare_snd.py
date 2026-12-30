# 建物が崩れる音と、瓦礫が落ちる音。python3 gare_snd.py 出力.bin [確かめる絵.png [名前の始まり…]]
#   録音（cc0/。すべて CC0）の、地面をたたく音・氷が割れる音・ごう音を低くした物と、計算で作った重い塊の音を合わせる。道具と並べ方は ashi_snd.py と同じで、part_gare.js が読む
#   本人の「瓦礫の音がカランカランおかしいです」（落ちる音のこと）で作った。だから、かたくて軽い音（高い音だけの粒）と、長く鳴る音（金属や茶わんのような響き）を入れない。
#   コンクリートは、たたいてもすぐ止まる（響きは、数回ゆれたら聞こえなくなる。knock の Q）。重さは、低い音と、くだける音で出す
import numpy as np,sys,json,struct,zlib
from concurrent.futures import ThreadPoolExecutor
import ashi_snd as A
from ashi_snd import SR,pi,HERE,N,T,nz,rms,rd,bp,put,sat,fade,pit,nrm,cut,air,cn,pk
class _R: # 乱数は、ashi_snd の道具と同じ列を使う（音ごとに種を決める）
    def __getattr__(s,k): return getattr(A.R,k)
R=_R();res=lambda *a:A.res(*a);thump=lambda *a:A.thump(*a)
U=lambda a,b:R.uniform(a,b)
LU=lambda a,b:float(np.exp(R.uniform(np.log(a),np.log(b))))
def lfo(d,lo,hi): n=N(d)+SR;f=np.fft.rfftfreq(n,1/SR);x=np.fft.irfft(((f>=lo)&(f<=hi))*np.exp(2j*pi*R.random(len(f))),n)[:N(d)];return x/(x.std()+1e-9) # ゆらぎ（大きさ 1）
def cv(d,*p): # 折れ線（なめらか）：(秒, 値) を並べる
    t=T(d);x=np.array([a for a,_ in p],float);y=np.array([b for _,b in p],float);i=np.clip(np.searchsorted(x,t,side='right')-1,0,len(x)-2);w=np.clip((t-x[i])/np.maximum(x[i+1]-x[i],1e-9),0,1);w=w*w*(3-2*w);return y[i]+(y[i+1]-y[i])*w
tilt=lambda x,f1,f2,lo=.45:(lambda y:y+lo*bp(y,None,120,1))(bp(bp(x,None,f2,2),None,f1,1)) # 離れた所の、ほこりごしの音：高い音ほど弱く、低い音を少し強く
# ---- 録音の切れはし。低くして使うと、石やコンクリートがくだける音になる
CR=lambda:[rd('ice-2')[N(.36):N(1.2)],rd('ice-4')[N(.12):N(.75)],rd('ground_slam-5'),rd('ground_slam-1')]
def crush(L,d): # 大きさ L（m）の塊が当たって、角がくだける
    X=CR();x=X[R.integers(len(X))];r=float(np.clip(.74*(.35/L)**.30*U(.85,1.18),.26,.92));n=int(N(d)*r)+8;i=R.integers(0,max(1,len(x)-n));y=pit(x[i:i+n],r)[:N(d)];y=bp(y,70,float(np.clip(1500*(.5/L)**.3,900,2100)),1);t=np.arange(len(y))/SR;y=y*np.minimum(1,t/.0012)*np.exp(-t/(d*.30));return nrm(y,d)
def crunch(r,d,lp=4200): # 割れてくだける音「バリッ、メキメキ」：録音を r 倍の高さで、長めに。ビルがつぶれる間、たくさん重ねる
    X=CR();x=X[R.integers(len(X))];n=int(N(d)*r)+8;i=R.integers(0,max(1,len(x)-n));y=pit(x[i:i+n],r)[:N(d)];m=len(y);t=np.arange(m)/SR;return nrm(bp(y,90,lp,2)*np.minimum(1,t/.003)*np.exp(-t/(d*.42))*np.minimum(1,(m/SR-t)/.03),d)
def knock(L,Q=6.5,n=5): # 塊そのものの鳴り。大きいほど低い。Q が小さいので、すぐ止まる。小さい塊でも 620Hz より高くしない（高いと「カッ」「カラッ」になる）
    f=min(620,440*(.6/L)**.8)*U(.84,1.16);d=min(.4,.05+Q*4/(pi*f));m=[(f,1.)];k=1.
    for j in range(1,n): k+=U(.45,.95);m.append((f*k,U(.35,.95)*k**-.55))
    return res(d,[(a,Q*U(.75,1.2)/(pi*a),b) for a,b in m if a<3400])
def boulder(L,g=1.,hard=1.,tail=1.,kn=.26): # コンクリートの塊が 1 つ落ちる。L＝大きさ（m）、kn＝塊そのものの鳴りの強さ（強くすると、木魚やひづめのような「コッ」になる）
    s=(L/.6)**.5;d=.30+.42*s+.25*tail;o=np.zeros(N(d))
    put(o,thump(min(.9,.34*s),132/s,46/s**.7,.036*s,.7,.012*s),0,1.25*s**.55)
    put(o,knock(L),.0006,kn*hard);put(o,crush(L,.13*s),.0,.95);put(o,crush(L*.6,.09*s),U(.006,.020)*s,.6)
    put(o,bp(nz(.03),300,1700,1)*np.exp(-T(.03)/.0032),0,.55*hard)
    if tail: crumbs(o,int(5+9*s),.03,.10*s+.05,d,.17*tail,L)
    return o*g
def crumbs(o,n,t0,tm,d,g,L=.6): # 当たったあと、小さなかけらがくずれて転がる。こもった音だけ（高い音の粒を立てると、カラカラと軽くなる）
    for _ in range(n):
        t=t0+R.exponential(tm)
        if t>d-.05: continue
        l=LU(.05,.20)*L**.3;f=LU(300,900)*(.1/l)**.25;q=U(3.,5.)/(pi*f);y=res(.05,[(f,q,1.),(f*U(1.5,2.1),q*.6,.5)])+bp(nz(.05),200,1300,1)*np.exp(-T(.05)/U(.004,.009))*1.2;put(o,bp(y,120,1700,1),t,g*U(.25,1.)*np.exp(-(t-t0)/(tm*3)))
    return o
def bounce(o,L,t,g,n): # はね返って、2 度 3 度当たる。重いので、低く短く、すぐ止まる
    dt=U(.12,.19)*(L/.6)**.2
    for k in range(n): put(o,boulder(L*U(.8,1.),g,.8,.7),t);t+=dt;dt*=U(.45,.62);g*=U(.22,.40)
    return o
# ================= 塊が 1 つ落ちる音 =================
def kc(i): L=(.34,.42,.30,.50,.38)[i];o=np.zeros(N(.62));bounce(o,L,0,1.,(1,2,1,2,1)[i]);u=T(.34);put(o,slide(.34,60,1.,.16)*np.exp(-u/.10),.02,.30);return air(fade(tilt(sat(o*.55,1.2),1300,3600,.2),.0005,.10),.13,.30,1700) # 小さい塊：「ゴトッ」
def kd(i): L=(1.2,1.6,1.0,2.1)[i];o=np.zeros(N(1.15));put(o,boulder(L,1.,1.,1.),0);put(o,boulder(L*.55,.42,.8,.6),U(.05,.09));put(o,boulder(L*.7,.34,.8,.6),U(.15,.24));t=T(.9);put(o,bp(nz(.9),150,1300,1)*np.exp(-t/.17)*np.minimum(1,t/.02)*(1+.4*np.clip(lfo(.9,8,40),-1,2)),.01,.20);return air(fade(tilt(sat(o*.6,1.4),1600,3800,.3),.0006,.2),.16,.55,1600) # 大きな板や柱：「ドゴォッ」
def kw(i): # 家の柱や板：「ガタッ、ゴトッ」
    o=np.zeros(N(.72));put(o,cut(pit(rd(f'impactPlank_medium_00{i%5}'),U(1.,1.2)),.34,.34),0,1.);put(o,cut(pit(rd(f'impactWood_heavy_00{(i*2+1)%5}'),U(.95,1.15)),.30,.34),.002,.7);t=U(.09,.15);put(o,cut(pit(rd(f'impactPlank_medium_00{(i+2)%5}'),U(1.05,1.3)),.2,.40),t,.42);put(o,cut(pit(rd(f'impactWood_heavy_00{(i+3)%5}'),U(1.1,1.35)),.16,.40),t+U(.07,.12),.24)
    o=bp(o/np.abs(o).max(),230,2400,2);o/=np.abs(o).max();put(o,thump(.3,130,58,.035,.5,.012),0,.30);return air(fade(sat(o,1.1),.0005,.12),.12,.3,2200)
def shard(d=.10): # 割れたかわら：焼き物だが、かけらは厚くて土が付いているので、鳴りは短い
    f=LU(850,2100);q=U(7,11)/(pi*f);return res(d,[(f,q,1.),(f*U(1.4,1.8),q*.7,.8),(f*U(2.1,2.9),q*.45,.5)])*.6+crush(.16,d)*.6
def kt(i): # かわらが落ちて割れる：「ガシャッ」
    o=np.zeros(N(.62));put(o,cut(pit(rd(('ground_slam-4','ground_slam-2','ground_slam-4')[i]),(.62,.55,.72)[i]),.26,.34),0,.75);[put(o,shard(),U(0,.05)+k*U(.004,.02),U(.3,.9)*.9**k) for k in range(7)];put(o,thump(.2,150,64,.022,.6,.01),0,.5);return air(fade(sat(bp(o/np.abs(o).max(),None,3300,1),1.2),.0005,.12),.10,.28,2400)
def panel(f,d,Q=8): # 波板や鉄骨：大きくて薄いので低く鳴り、ほかの物に押さえられてすぐ止まる
    m=[];k=1.
    for j in range(9): m.append((f*k*U(.98,1.02),Q*U(.7,1.3)/(pi*f*k**.6),U(.4,1.)*k**-.45));k+=U(.35,.8)
    return res(d,m)
def kp(i): # 鉄板が落ちる：「ドガッ、バン」
    o=np.zeros(N(.95));f=(118,96,140)[i];put(o,panel(f,.5),0,.62);put(o,cut(pit(bp(rd(f'impactPlate_heavy_00{i*2}'),None,2200,2),(.60,.54,.66)[i]),.30,.24),0,.9);put(o,crush(.7,.16),0,.7);put(o,thump(.5,112,42,.05,.7,.014),0,.9);t=U(.12,.18);put(o,panel(f*1.25,.3),t,.24);put(o,cut(pit(bp(rd(f'impactPlate_heavy_00{i*2+1 if i<2 else 0}'),None,2200,2),U(.62,.74)),.22,.24),t,.36);return air(fade(sat(bp(o/np.abs(o).max(),None,2500,1),1.3),.0006,.2),.14,.45,1800)
# ================= 建物が崩れる音 =================
# ゲームの建物は、2.6 秒で地面へ沈む（はじめゆっくり、だんだん速く。updateBuildings の e=p*p）。階が 1 つずつ地面に着く時刻 2.6√(k/階の数) に合わせて、つぶれる音を並べる
T0=2.6
def env(d,a,q,p=1.6,s=.06): t=T(d);return np.where(t<T0,s+(1-s)*(np.minimum(t,T0)/T0)**p,np.exp(-np.maximum(t-T0,0)/q))*np.minimum(1,t/a)
def roar(d,k=1.): # たくさんの塊がぶつかり合う、低いとどろき。つぶつぶしたゆれを入れて、ただの雑音（風や波）に聞こえないようにする
    g=lambda lo,hi,m:np.maximum(.08,1+m*np.clip(lfo(d,lo,hi),-1.6,2.6));return bp(nz(d),30,125)*env(d,.12,.62,1.7)*g(3,9,.30)*2.5+bp(nz(d),110,420)*env(d,.08,.46)*g(7,24,.62)*1.30*k+bp(nz(d),380,1250,1)*env(d,.06,.32,1.5)*g(12,42,.85)*.42*k+bp(nz(d),1100,3000,1)*env(d,.06,.20,1.9)*g(18,60,.95)*.11*k
def slam(g=1.): # 最後に、全部の重さが地面に着く
    d=2.4;o=np.zeros(N(d));put(o,thump(1.8,66,23,.36,.9,.05),0,2.3);put(o,thump(1.1,122,40,.13,.8,.02),0,1.5);put(o,cut(pit(rd('lowFrequency_explosion_000'),.55),2.2,.30),0,1.3);put(o,cut(pit(bp(rd('explosionCrunch_001'),60,2600,1),.55),1.9,.24),.0,1.7);put(o,cut(pit(bp(rd('explosionCrunch_003'),60,2200,1),.48),1.7,.22),.05,1.1)
    for _ in range(7): put(o,boulder(U(1.4,2.8),1.,.9,.5),abs(R.normal(0,.07)),U(.45,.9))
    return o*g
def pool(mk,n): return [mk() for _ in range(n)]
def swarm(o,X,rate,gain,t0,t1,al=1.5,cap=5.): # t0〜t1 秒に、毎秒 rate(t) 個、X の音をでたらめに並べる。大きさは、たまにとびぬけて大きい物が混ざる（al が小さいほど極端）
    t=t0
    while True:
        t+=R.exponential(1/max(.5,rate(t)))
        if t>=t1: return o
        x=X[R.integers(len(X))];put(o,x,t,gain(t)*min(cap,R.pareto(al)+.35)*.5)
ramp=lambda a,b,p=1.6:(lambda t:a+(b-a)*(min(t,T0)/T0)**p) # 沈む間、だんだん増える
fall=lambda a,q,b=0.,w=1.:(lambda t:a*np.exp(-(t-T0)/q)+b*np.exp(-(t-T0)/w)) # 着いたあと、だんだん減る
def dust(d,t0,lo,hi,q,g): t=T(d);u=np.maximum(0,t-t0);return bp(nz(d),lo,hi,1)*np.minimum(1,u/.35)**1.5*np.exp(-u/q)*g*(1+.22*np.clip(lfo(d,.7,4),-2,2)) # 砂ぼこりが、まわりへ押し出される「ドォー」
def pebble(): f=LU(300,1250);m=N(.04);u=np.arange(m)/SR;return bp((np.sin(2*pi*f*u+U(0,6.28))*.8+R.standard_normal(m))*np.exp(-u/(U(3,6)/(pi*f)))*np.minimum(1,u/.0006),140,2100,1)*U(.3,1.) # 砂利の 1 粒。こもっていて、鳴らない
def slide(d,n,g=1.,w=.13): # 砂利がひとかたまり流れ落ちる「ザラザラ…」：1 つずつは聞き分けられない数にする
    o=np.zeros(N(d))
    for _ in range(n): put(o,pebble(),R.gamma(1.8,d*w),g)
    return o
def settle(o,mk,ts,g,q,n=420): # 崩れたあと、残った塊が、砂利をまきこんですべり落ちる「ザザッ、ドサッ」。だんだん弱くなる。塊だけをぽつぽつ鳴らすと、ひづめの音のように聞こえるので、砂利の流れを主にする
    for t in ts: k=g*np.exp(-(t-T0)/q);put(o,mk(),t+U(.10,.26),k*U(.18,.40));y=slide(1.1,n,1.,.17);u=T(1.1)[:len(y)];put(o,y*np.minimum(1,u/.12),t,k*.60)
    return o
def kz(i): # 鉄筋コンクリートのビル
    d=6.8;o=roar(d)*.55;nf=(7,5)[i];S=pool(lambda:boulder(LU(.14,.42),1.,.7,.2),46);M=pool(lambda:boulder(LU(.45,1.2),1.,.8,.3),34);B=pool(lambda:boulder(LU(1.2,2.6),1.,.9,.5),16);C=pool(lambda:crunch(LU(.40,.85),U(.12,.42),5200),30)
    put(o,thump(1.1,(84,76)[i],30,.17,.8,.03),0,1.3);[put(o,crush(U(1.2,2.6),.30),U(0,.04)+k*U(.05,.12),U(.8,1.2)*.88**k) for k in range(6)];put(o,B[0],.01,.8) # 柱が折れる
    for k in range(1,nf): # 階がつぶれる
        t=T0*np.sqrt(k/nf)+R.normal(0,.02);g=.35+.55*(k/nf);put(o,thump(1.,U(84,98),30,.13,.9,.025),t,1.4*g);[put(o,B[R.integers(16)],t+abs(R.normal(0,.04)),g*U(.4,.7)) for _ in range(3)];put(o,cut(pit(bp(rd('explosionCrunch_000'),70,2400,1),U(.5,.62)),.8,.26),t,g*1.1)
    put(o,slam(2.0),T0,1.);swarm(o,S,ramp(12,46),ramp(.10,.40),.1,T0,1.1,7);swarm(o,M,ramp(6,26),ramp(.16,.66),.12,T0,1.15,6);swarm(o,B,ramp(1.6,8),ramp(.26,.72),.3,T0,1.5);swarm(o,C,ramp(3.5,9),ramp(.55,1.6),.05,T0-.12,1.7,3)
    swarm(o,S,fall(60,.6,26,1.2),fall(.46,1.4),T0,d-.8,1.1,7);swarm(o,M,fall(26,.55,2,1.),fall(.80,1.2),T0,d-1.6,1.15,6);swarm(o,B,fall(10,.35),fall(.75,.8),T0,T0+1.3);swarm(o,C,fall(12,.5,3,1.2),fall(2.2,.95),T0,d-1.2,1.7,3)
    settle(o,lambda:boulder(LU(.9,1.9),1.,.5,.8,.06),T0+.75+np.cumsum([0]+[U(.34,.82) for _ in range(4)]),.80,2.0);o+=dust(d,T0-.12,110,950,1.25,.34);put(o,slide(d-T0,2300,1.,.20),T0,.17)
    return air(fade(tilt(sat(o*.12,1.2),3000,6000,.35),.004,.6),.22,1.1,1500)
def ki(i): # 木の家：柱が折れ、かわらが流れ落ちて、土壁といっしょにつぶれる
    d=5.4;o=roar(d,.8)*.34;W=pool(lambda:cut(pit(rd(f'impactPlank_medium_00{R.integers(5)}') if R.random()<.55 else rd(f'impactWood_heavy_00{R.integers(5)}'),U(.5,.95)),.30,.34)*.10,40);S=pool(lambda:shard()*.5,40);E=pool(lambda:boulder(LU(.10,.45),1.,.6,.2),40)
    snap=lambda:cut(pit(rd(f'wood_chop-{R.integers(3,6)}'),U(.42,.70)),.26,.30)*.11
    put(o,thump(.8,104,40,.10,.7,.02),0,1.9);[put(o,snap(),k*U(.05,.11),U(3.4,5.)*.90**k) for k in range(9)];[put(o,crush(U(.5,1.1),.24),U(0,.05)+k*U(.06,.12),U(1.1,1.6)*.85**k) for k in range(5)]
    swarm(o,pool(snap,14),ramp(7,20),ramp(.6,1.1),.2,2.4,2.);swarm(o,W,ramp(14,70),ramp(.5,1.1),.1,T0,2.);swarm(o,S,ramp(10,130),ramp(.05,.20),.5,T0);swarm(o,E,ramp(16,110),ramp(.17,.38),.2,T0)
    put(o,slam(1.0),T0,1.);swarm(o,W,fall(60,.42,3,.7),fall(1.0,.8),T0,d-1.6,2.);swarm(o,S,fall(120,.28,5,.6),fall(.20,.8),T0,d-1.2);swarm(o,E,fall(110,.45,18,1.1),fall(.36,1.3),T0,d-.8)
    settle(o,lambda:W[R.integers(40)]*1.3,T0+np.cumsum(R.exponential(.36,5))+.6,.8,1.3);o+=dust(d,T0-.1,150,1400,.9,.26);put(o,slide(d-T0,1200,1.,.17),T0,.14)
    return air(fade(tilt(sat(o*.15,1.2),2700,5600,.35),.004,.5),.17,.7,1900)
def ks(i): # 倉庫、コンテナ：鉄の骨と波板が、曲がってつぶれる
    d=5.2;o=roar(d,.8)*.36;Pn=pool(lambda:panel(LU(70,190),.5,10)*U(.4,1.)*.5,20);X=pool(lambda:cut(pit(bp(rd(f'car_crash-{R.integers(1,3)}'),70,2400,1),U(.40,.60)),.9,.32)*.22,12);Y=pool(lambda:cut(pit(rd(f'impactPlate_heavy_00{R.integers(5)}'),U(.34,.56)),.45,.32)*.13,24);E=pool(lambda:boulder(LU(.12,.6),1.,.7,.2),36)
    put(o,X[0],0,5.);put(o,X[3],.16,3.);put(o,thump(.8,96,36,.11,.7,.02),0,2.);[put(o,crush(U(.7,1.4),.26),U(0,.05)+k*U(.06,.12),U(1.1,1.6)*.85**k) for k in range(5)];swarm(o,Pn,ramp(4,14),ramp(.3,.7),.1,T0,2.2);swarm(o,Y,ramp(7,40),ramp(.42,.95),.1,T0,2.);swarm(o,X,ramp(1.5,6),ramp(.7,1.3),.4,T0,2.5);swarm(o,E,ramp(16,90),ramp(.20,.40),.2,T0)
    put(o,slam(1.15),T0,1.);[put(o,x[R.integers(len(x))],T0+abs(R.normal(0,.05)),U(1.2,1.9)) for x in (X,X,Pn,Y,Y,Y)];swarm(o,Y,fall(34,.34,3,.8),fall(1.1,.8),T0,d-1.,2.);swarm(o,E,fall(90,.45,12,.9),fall(.36,.9),T0,d-.8)
    settle(o,lambda:Y[R.integers(24)]*1.2,T0+np.cumsum(R.exponential(.4,4))+.7,.7,1.3);o+=dust(d,T0-.1,130,1300,.9,.28);put(o,slide(d-T0,1000,1.,.17),T0,.14)
    return air(fade(tilt(sat(o*.15,1.2),2400,5200,.35),.004,.5),.18,.8,1700)
# ================= 爆発のあとに降ってくる、土とコンクリートのかけら =================
def ka(i): # 「ザザーッ、ドサドサッ」。前の爆発の音には、軽い小石のような音が入っていて、カランカランと聞こえた。土と砂利の流れを主にして、塊は、にぶい音で少しだけ混ぜる
    d=2.7;o=np.zeros(N(d));M=pool(lambda:boulder(LU(.16,.42),1.,.5,.1),18);f=lambda a,q:(lambda t:a*np.exp(-max(0,t-.45)/q)*min(1,max(.05,(t-.12)/.3)))
    e=lambda y,a,q:y*np.minimum(1,np.maximum(0,T(d)[:len(y)]-.10)/a)**1.4*np.exp(-np.maximum(0,T(d)[:len(y)]-.10-a)/q);put(o,e(slide(d,2600,1.,.16),.34,.62),0,.34);swarm(o,M,f(13,.42),f(.62,.9),.24,d-.9,1.6,3)
    o+=e(bp(nz(d),160,1300,1)*(1+.55*np.clip(lfo(d,9,40),-1.6,2)),.30,.40)*.42;return air(fade(tilt(sat(o*.4,1.1),1500,4200),.01,.4),.12,.4,1900)
L_=lambda f,n:[(f.__name__+str(i),(lambda i=i:f(i))) for i in range(n)]
ALL=[*L_(kz,2),*L_(ki,1),*L_(ks,1),*L_(kc,5),*L_(kd,4),*L_(kw,4),*L_(kt,3),*L_(kp,3),*L_(ka,2)]
def make(nm,f): A.R=np.random.default_rng(zlib.crc32(nm.encode()));x=np.asarray(f(),float);x=bp(x,28,None,1);x=x*.20/A.loud(x);p=np.abs(x).max();A.GN[nm]=max(1.,p/.9);return x/A.GN[nm]
if __name__=='__main__':
    pre=sys.argv[3:];it=[(n,make(n,f)) for n,f in ALL if not pre or any(n.startswith(p) for p in pre)]
    if len(sys.argv)>2 and sys.argv[2]!='-':
        import importlib.util;q=importlib.util.spec_from_file_location('kiku',HERE+'/kiku.py');k=importlib.util.module_from_spec(q);q.loader.exec_module(k);k.sheet(it,sys.argv[2],SR)
        if len(sys.argv)>3 and __import__('os').environ.get('TOP'):
            for n,x in it: print(n,'｜',k.top(x,SR,7))
    if sys.argv[1]!='-':
        with ThreadPoolExecutor(4) as ex: E_=list(ex.map(A.enc,it))
        H={};D=b''
        for (nm,x),b in zip(it,E_): H[nm]=[len(D),len(b),round(len(x)/SR,5) if nm.endswith('L') else 0,round(A.GN[nm],2)];D+=b
        h=json.dumps(H,separators=(',',':')).encode();open(sys.argv[1],'wb').write(struct.pack('<I',len(h))+h+D);print(len(H),'個',len(D)//1024,'KB',round(sum(len(x) for _,x in it)/SR,1),'秒')
