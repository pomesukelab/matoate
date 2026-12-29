# 地図ごとの環境音（風、葉ずれ、川、波、鳥、かえる、洞くつのしずく、遠くのサイレンなど）を、計算だけで作る：
#   python3 kankyo_snd.py ../../../uchuu/fp/x/amb.bin
#   録音も、ほかの人の音も使っていない。入れ物と決まりは shien_snd.py と同じ（名前の最後が L の音は、つなぎ目なく繰り返せる）。part_amb.js が読む。
import numpy as np,sys,json,struct,subprocess
import shien_snd as sn
from shien_snd import SR,T,bp,nz,env,put,sat,lpv,cn,ctone,camp,pk,enc,pi
R=sn.R=np.random.default_rng(41)
U=R.uniform
nn=R.standard_normal
def slow(d,ks,p=.5):  # 一周する、ゆっくりした揺れ（だいたい -1〜1）
    t=T(d); x=sum(np.sin(2*pi*k*t/d+R.random()*6.28)/k**p for k in ks); return x/np.abs(x).max()
def wrap(o,d): n=int(SR*d); y=o[:n].copy(); y[:len(o)-n]+=o[n:]; return y  # はみ出した分を頭へ回す
def air(x,d,tail,g,lp=4200,hp=250,pre=.03):  # 屋外や洞くつの、やわらかい響き
    t=T(tail); h=R.standard_normal(len(t))*np.exp(-t/(tail*.26)); h[:int(pre*SR)]=0; h=bp(h,hp,lp); n=int(d*SR); m=n+len(h); X=np.zeros(n); k=min(n,len(x)); X[:k]=x[:k]
    y=np.fft.irfft(np.fft.rfft(X,m)*np.fft.rfft(h,m),m)[:n]; return X+y/(np.abs(y).max()+1e-9)*g*np.abs(X).max()
def voice(d,F,A,H,fm=0,fr=0,rough=0,rr=70):  # 高さ F と大きさ A の折れ線（[秒,値]）で鳴く声。H は倍音の強さ
    t=T(d); f=np.interp(t,*np.array(F,float).T); f=np.convolve(np.pad(f,64,'edge'),np.hanning(129)/np.hanning(129).sum(),'valid')[:len(t)]; f=f+fm*np.sin(2*pi*fr*t) if np.isscalar(fr) else f+fm*np.sin(2*pi*np.cumsum(fr)/SR)
    a=np.interp(t,*np.array(A,float).T); a=np.convolve(np.pad(a,48,'edge'),np.hanning(97)/np.hanning(97).sum(),'valid')[:len(t)]; p=2*pi*np.cumsum(f)/SR; x=sum(h*np.sin((k+1)*p+k*.7) for k,h in enumerate(H) if h)
    return x*a*(1-rough*(.5+.5*np.sin(2*pi*rr*t+2*np.sin(2*pi*11*t))))
# ---- くり返す音
def windL():
    d=8.; g=np.clip(.52+.48*slow(d,range(1,6)),.07,None); return cn(d,lambda f:pk(f,120,.8)+pk(f,330,.6)*.42)*g*.55+cn(d,lambda f:pk(f,760,.45)*.55+pk(f,1700,.45)*.16)*g**2.1*.5
def leafL():
    d=8.; g=np.clip(.46+.5*slow(d,range(1,7),.35),.05,None)**1.7; return cn(d,lambda f:pk(f,3900,.5)+pk(f,7600,.35)*.45+pk(f,1500,.5)*.14)*g*camp(d,10,60,.5)
def rivL():
    d=7.; x=cn(d,lambda f:pk(f,480,.85)+pk(f,1600,.75)*.42+pk(f,4300,.65)*.13)*camp(d,1.5,11,.2); o=np.zeros(int(SR*(d+.4)))
    for _ in range(1700):
        k=U(.004,.021); q=T(k*6); f=np.exp(U(np.log(330),np.log(2500))); put(o,np.sin(2*pi*f*q*(1+U(.02,.22)*q/(k*6)))*np.exp(-q/k)*np.minimum(1,q/.0012),R.random()*d,U(.05,.5)**1.6)
    return x*.36+wrap(o,d)*.62
def seaL():
    d=8.; g=np.clip(.5+.42*slow(d,(1,2,3,4,5),.3),.12,None); x=cn(d,lambda f:pk(f,190,.8)+pk(f,620,.7)*.34+pk(f,2300,.6)*.07)*g*.5; o=np.zeros(int(SR*(d+1.4)))
    for _ in range(14):  # 岸壁に当たる、ちゃぷ
        t0=R.random()*d; q=T(U(.35,.8)); e=np.minimum(1,q/U(.03,.09))*np.exp(-q/U(.07,.16)); c=U(420,1100); put(o,bp(nn(len(q)),c*.6,c*2.3)*e,t0,U(.5,1.6))
        for _ in range(R.integers(2,7)): k=U(.006,.022); w=T(k*6); f=U(420,1500); put(o,np.sin(2*pi*f*w*(1+.16*w/(k*6)))*np.exp(-w/k),t0+U(.02,.4),U(.05,.22))
    return x+wrap(o,d)*.55
def bugL():  # 春から夏の夜。くさむらの「ジー」と、土の中の「ビー」
    d=6.; t=T(d); a=np.clip(.75+.25*slow(d,range(1,6)),0,None); x=cn(d,lambda f:pk(f,7300,.045)+pk(f,7900,.03)*.5)*(.62+.38*np.sin(2*pi*96*t))*a*.34
    y=(np.sin(2*pi*round(1660*d)/d*t)+.35*np.sin(2*pi*round(3320*d)/d*t))*np.maximum(0,np.sin(2*pi*62*t))**.7*np.clip(.55+.6*slow(d,(1,2,3)),0,None)*.2; return x+y
def frogL():  # あまがえるの合唱
    d=8.; o=np.zeros(int(SR*(d+.4)))
    for i in range(9):
        fm=U(1650,2350); f0=U(92,128); rt=U(3.1,4.4); g=.95 if i<2 else U(.12,.45); t0=R.random()*d
        for _ in range(R.integers(1,3)):
            for j in range(R.integers(7,17)):
                q=T(U(.085,.115)); x=np.zeros(len(q)); n=int(q[-1]*f0); w=T(.022); r=(np.sin(2*pi*fm*w)+.34*np.sin(2*pi*fm*1.94*w)+.40*np.sin(2*pi*fm*.51*w))*np.exp(-w/.0042)
                for m in range(n): put(x,r,m/f0,1)
                put(o,x*np.sin(pi*np.linspace(0,1,len(q)))**.55,(t0+j/rt+U(-.008,.008))%d,g*(.7+.3*min(1,j/3)))
            t0+=U(3,5.5)
    y=wrap(o,d); h=np.zeros(int(.5*SR)); t=T(.5); h[int(.02*SR):]=(R.standard_normal(len(t))*np.exp(-t/.11))[int(.02*SR):]; h=bp(h,500,4200); r=np.fft.irfft(np.fft.rfft(y)*np.fft.rfft(h,len(y)),len(y)); return y+r/np.abs(r).max()*np.abs(y).max()*.35
def caveL():
    d=8.; g=np.clip(.6+.4*slow(d,range(1,5)),.1,None); x=cn(d,lambda f:pk(f,62,.35)+pk(f,118,.16)*.7+pk(f,205,.12)*.4)*g*.6; return x+cn(d,lambda f:pk(f,430,.5)*.3+pk(f,1300,.5)*.06)*g**2*.5
def rainL():  # 道をたたく雨
    d=7.; x=cn(d,lambda f:pk(f,1500,.9)*.5+pk(f,5200,.75)+pk(f,320,.6)*.22)*camp(d,.5,3,.1); o=np.zeros(int(SR*(d+.1)))
    for _ in range(2600): k=U(.0008,.0042); q=T(k*6); put(o,(nn(len(q))*.5+np.sin(2*pi*U(1800,6800)*q))*np.exp(-q/k),R.random()*d,U(.03,.6)**2.2*2.4)
    return x*.34+wrap(o,d)
# ---- ときどき鳴る音
def ugu(f=1720,k=1.):  # うぐいす
    d=2.7; e=.06+.92; F=[(0,f*.985),(.1,f),(e,f*1.004),(e+.035,f*1.17),(e+.115,f*1.78),(e+.135,f*2.62),(e+.205,f*1.72),(e+.235,f*1.42),(e+.285,f*2.75),(e+.345,f*2.35),(e+.50,f*1.30),(d,f*1.3)]
    A=[(0,0),(.05,.05),(.35,.22),(e-.06,.62*k),(e,.06),(e+.03,.05),(e+.05,.8),(e+.10,.85),(e+.12,.16),(e+.14,.95),(e+.20,.8),(e+.222,.10),(e+.25,.9),(e+.33,1.),(e+.44,.42),(e+.52,0),(d,0)]
    return air(voice(d,F,A,(1,.05,.02)),d,1.3,.16,5200,700)
def suz(n=4):  # すずめ
    d=.24*n+.7; o=np.zeros(int(SR*d)); t0=.02
    for i in range(n):
        q=U(.055,.095); f=U(3500,4300); put(o,voice(q+.02,[(0,f*.92),(q*.3,f*U(1.3,1.5)),(q,f*U(.72,.9)),(q+.02,f*.8)],[(0,0),(q*.18,1),(q*.6,.75),(q,0),(q+.02,0)],(1,.22,.08)),t0,U(.6,1)); t0+=U(.13,.27)
    return air(o,d,.7,.12,8000,1500)
def hiyo():  # ひよどり
    d=2.3; o=np.zeros(int(SR*d)); t0=.02
    for i,g in enumerate((1,.85,.7)):
        f=U(2750,2950); put(o,voice(.46,[(0,f),(.05,f*1.42),(.23,f*1.34),(.40,f*.86),(.46,f*.8)],[(0,0),(.03,.8),(.2,1),(.33,.55),(.42,0),(.46,0)],(1,.42,.16,.06),rough=.22,rr=120),t0,g); t0+=U(.55,.66)
    return air(o,d,1.,.16,7000,1200)
def kara(f=505,n=3):  # からす
    d=.78*n+.9; o=np.zeros(int(SR*d)); t0=.02
    for i in range(n):
        q=U(.38,.46); g=f*U(.97,1.03); x=voice(q+.04,[(0,g*.86),(.06,g*1.06),(q*.6,g),(q,g*.84),(q+.04,g*.8)],[(0,0),(.03,.9),(q*.55,1),(q*.85,.5),(q,0),(q+.04,0)],[1/(1+((g*(k+1)-1350)/760)**2)+.10/(1+k*.25) for k in range(15)],rough=.55,rr=U(66,84))
        put(o,x+bp(nn(len(x)),900,3400)*np.abs(x)*.55,t0,U(.85,1)); t0+=U(.70,.80)
    return air(sat(o/np.abs(o).max(),1.4),d,1.6,.2,2600,300)
def tobi():  # とび
    d=3.6; F=[(0,2150),(.12,2700),(.55,3180),(.72,3080),(.9,3000),(2.5,2180),(d,2100)]; t=T(d); fr=np.interp(t,[0,.7,1.,2.6,d],[0,0,8.6,12.2,12]); q=2*pi*np.cumsum(fr)/SR; w=np.interp(t,[0,.7,.95,2.4,d],[0,0,1,.8,0])
    f=np.interp(t,*np.array(F,float).T)+330*w*np.sin(q); a=np.interp(t,[0,.06,.5,.72,.95,1.8,2.5,2.65,d],[0,.35,1,.8,.9,.62,.12,0,0])*(1-.55*w*(.5-.5*np.sin(q+.6))); p=2*pi*np.cumsum(f)/SR
    return air((np.sin(p)+.11*np.sin(2*p)+.04*np.sin(3*p))*a,d,1.9,.28,5200,900)
def umi(n=3):  # うみねこ
    d=.62*n+1.; o=np.zeros(int(SR*d)); t0=.02
    for i in range(n):
        f=U(700,790); q=U(.44,.56); put(o,voice(q+.03,[(0,f*.9),(q*.3,f*1.55),(q*.55,f*1.5),(q,f*1.02),(q+.03,f)],[(0,0),(.05,.6),(q*.35,1),(q*.75,.6),(q,0),(q+.03,0)],(.55,1,.75,.42,.28,.16,.1),rough=.3,rr=58),t0,1-.16*i); t0+=q+U(.05,.12)
    return air(bp(sat(o,1.2),420,None),d,1.3,.2,5000,500)
def owl():  # あおばずく
    d=3.9; o=np.zeros(int(SR*d))
    for i in range(3):
        for j,(t0,g) in enumerate(((0,.8),(.33,1))): put(o,voice(.30,[(0,630),(.05,690),(.2,655),(.30,600)],[(0,0),(.05,.9),(.14,1),(.23,.3),(.28,0),(.30,0)],(1,.09,.03)),.03+i*1.02+t0,g*(1-.12*i))
    return air(o,d,1.8,.3,1800,300)
def wng():  # 鳥がいっせいに飛び立つ羽音
    d=2.3; o=np.zeros(int(SR*d))
    for i in range(8):
        t0=.01+U(0,.32)*(i>0); f=U(7.4,9.6); g=U(.45,1); c=U(.8,1.25)
        for j in range(R.integers(8,15)): q=int(SR*U(.055,.085)); put(o,bp(nn(q),330*c,2500*c)*np.sin(pi*np.linspace(0,1,q))**1.5,t0+j/f+U(-.006,.006),g*np.exp(-j/6.5))
    return air(o,d,.7,.1,3000,300)
def drip(f=1250,dbl=False):  # 洞くつのしずく
    d=1.9; o=np.zeros(int(SR*d))
    for t0,g,h in (((.01,1,1),(.105,.55,1.27)) if dbl else ((.01,1,1),)):
        q=T(.2); put(o,np.sin(2*pi*f*h*np.cumsum(1+.42*(1-np.exp(-q/.02)))/SR)*np.exp(-q/.032)*np.minimum(1,q/.0009),t0,g); put(o,bp(nz(.012),1500,9000)*np.exp(-T(.012)/.0018),max(0,t0-.004),g*.18)
    return air(o,d,1.8,.42,3600,350,.018)
def horn():  # 沖の船の汽笛
    d=6.4; t=T(d); a=np.interp(t,[0,.12,.6,2.6,3.2,d],[0,.35,1,.95,0,0]); s=sum(np.sin(2*pi*f*h*t+h*c)*(1/h**1.15) for f,c in ((92,0),(92.5,1.3),(138.6,2.1)) for h in range(1,9)); return air(bp(s*a,60,720),d,3.,.55,600,60)
def pipo():  # 遠くの救急車
    d=9.6; t=T(d); hi=(t%1.3)<.65; k=np.convolve(np.pad(hi.astype(float),160,'edge'),np.ones(321)/321,'valid')[:len(t)]; f=(770+190*k)*(1.012-.024*t/d); p=2*pi*np.cumsum(f)/SR; a=np.interp(t,[0,1.6,4.4,7.2,8.7,d],[0,.5,1,.6,0,0])
    return air(bp((np.sin(p)+.3*np.sin(2*p)+.22*np.sin(3*p))*a,300,1900),d,2.2,.6,1500,300)
def siren():  # 町のサイレン（モーターで鳴る昔ながらの物）
    d=12.; t=T(d); o=np.zeros(len(t))
    for t0,det,g in ((0,1,1),(1.5,.985,.42)):
        q=np.maximum(0,t-t0); f=np.where(q<5,95+345*(1-np.exp(-q/1.3)),433*np.exp(-(q-5)/3.1))*det; p=2*pi*np.cumsum(f)/SR; o+=(np.sin(p)+.42*np.sin(2*p+.5)+.30*np.sin(3*p)+.12*np.sin(5*p))*np.minimum(1,q/.8)*np.clip(f/440,0,1)**1.6*np.interp(q,[0,5,7.8,9.6,99],[1,1,.55,0,0])*g
    return air(bp(o,120,1500),d,3.,.5,1200,120)
def far(n=3):  # 遠くの戦線の砲声
    d=5.; o=np.zeros(int(SR*d)); t0=.05
    for i in range(n): x=lpv(nz(1.6),70+520*np.exp(-T(1.6)/.16)); put(o,x/np.abs(x).max()*env(1.6,.02,.34),t0,U(.45,1)); t0+=U(.18,.75)
    return air(o,d,3.2,.7,420,45)
CL=dict(windL=windL,leafL=leafL,rivL=rivL,seaL=seaL,bugL=bugL,frogL=frogL,caveL=caveL,rainL=rainL,ug1=lambda:ugu(1720),ug2=lambda:ugu(2050,.9),sz1=lambda:suz(4),sz2=lambda:suz(2),hyo=hiyo,ka1=lambda:kara(505,3),ka2=lambda:kara(455,2),tob=tobi,um1=umi,um2=lambda:umi(2),owl=owl,wng=wng,dr1=lambda:drip(1250),dr2=lambda:drip(1720,True),dr3=lambda:drip(860),horn=horn,pipo=pipo,siren=siren,far=far)
LOW={'windL','caveL','seaL','horn','far','siren','pipo','owl'} # 4kHz より上がない音は、半分の細かさで入れる
BR=dict(leafL='56k',rainL='56k')
def pack(k,x):
    b,x=enc(k,x,.8,BR.get(k,'48k'))
    if k in LOW: b=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR//2),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','24k','-f','mp3','-'],input=bp(x,None,6500,4)[::2].astype(np.float32).tobytes(),capture_output=True,check=True).stdout
    return b,x
if __name__=='__main__':
    H={};B=b'';q=0
    for k,f in CL.items():
        b,x=pack(k,f()); d=len(x)/SR; H[k]=[len(B),len(b)]+([round(d-.25,4)] if k.endswith('L') else []); B+=b; q+=d
    h=json.dumps(H).encode(); h+=b' '*((-len(h)-4)%4); open(sys.argv[1],'wb').write(struct.pack('<I',len(h))+h+B); print(len(H),'個',len(B)//1024,'KB',round(q,1),'秒')
