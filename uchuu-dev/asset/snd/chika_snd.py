# 地下の作戦 13〜15 だけで使う、つづけて鳴る音（滝、溶岩、巣の壁）を、計算だけで作る：
#   python3 chika_snd.py ../../../uchuu/fp/cv/oto.bin
#   録音は使っていない。入れ物は kankyo_snd.py と同じ。part_amb.js が、地下の作戦のときだけ読む（場所は part_cw.js の cwAmb）。
import numpy as np,sys,json,struct
import kankyo_snd as kk,shien_snd as sn
from shien_snd import SR,T,bp,nz,put,cn,camp,pk,pi
R=kk.R=sn.R=np.random.default_rng(77);U=R.uniform;slow=kk.slow;wrap=kk.wrap
def takiL():  # 滝つぼに落ちる水：低いとどろきと、しぶきの「ザー」
    d=7.; x=cn(d,lambda f:pk(f,150,.6)*.8+pk(f,620,1.0)+pk(f,2300,.8)*.55+pk(f,5400,.6)*.20)*camp(d,2,16,.16); o=np.zeros(int(SR*(d+.4)))
    for _ in range(900):
        k=U(.003,.012); q=T(k*6); f=np.exp(U(np.log(500),np.log(3600))); put(o,np.sin(2*pi*f*q*(1+U(.02,.2)*q/(k*6)))*np.exp(-q/k)*np.minimum(1,q/.001),R.random()*d,U(.05,.4)**1.6)
    return x*.7+wrap(o,d)*.35
def yogL():  # 溶岩：地の底のうなり、どろりとした泡、皮の割れる小さなはぜ音
    d=9.; g=np.clip(.62+.38*slow(d,(1,2,3,4)),.15,None); x=cn(d,lambda f:pk(f,46,.45)+pk(f,92,.35)*.8+pk(f,190,.4)*.38)*g*.62+cn(d,lambda f:pk(f,2600,.7)+pk(f,700,.6)*.6)*g*.035; o=np.zeros(int(SR*(d+1.2)))
    for _ in range(26):  # 泡：低い所から、すこし上がって切れる
        t0=R.random()*d; k=U(.05,.13); q=T(k*5); f=U(62,150); e=np.minimum(1,q/.012)*np.exp(-q/k); put(o,np.sin(2*pi*f*np.cumsum(1+U(.3,1.1)*q/(k*5))/SR)*e+bp(nz(len(q)/SR),180,900)[:len(q)]*e*.25,t0,U(.18,.62))
        for _ in range(R.integers(0,4)): w=T(.03); put(o,bp(nz(.03),900,5200)[:len(w)]*np.exp(-w/U(.0016,.005)),t0+U(0,.3),U(.05,.20))
    for _ in range(46): w=T(.02); put(o,bp(nz(.02),1800,8000)[:len(w)]*np.exp(-w/U(.0009,.003)),R.random()*d,U(.03,.16))
    return x+wrap(o,d)*.62
def suL():  # 巣の壁：ゆっくりした脈と、ぬれた物がこすれる音
    d=7.2; o=np.zeros(int(SR*(d+1.2))); x=cn(d,lambda f:pk(f,85,.5)+pk(f,260,.5)*.35)*np.clip(.5+.5*slow(d,(1,2,3)),.05,None)*.30
    for i in range(4):  # 二つ一組の、にぶい打つ音
        for a,g in ((0,1.),(.30,.62)):
            q=T(.42); put(o,np.sin(2*pi*(58-14*np.minimum(1,q/.2))*q)*np.minimum(1,q/.018)*np.exp(-q/.10),i*1.8+.1+a+U(-.02,.02),g*U(.8,1.))
            w=T(U(.16,.30)); c=U(240,520); e=np.sin(pi*np.linspace(0,1,len(w)))**1.4; y=bp(nz(len(w)/SR),c,c*3.2)[:len(w)]*e; y=y*(.55+.45*np.sin(2*pi*np.cumsum(U(18,34)*(1+.6*w/w[-1]))/SR)); put(o,y,i*1.8+.16+a+U(0,.08),g*U(.10,.24))
    for _ in range(9): w=T(U(.05,.12)); c=U(500,1500); put(o,bp(nz(len(w)/SR),c,c*2.2)[:len(w)]*np.sin(pi*np.linspace(0,1,len(w)))**2,R.random()*d,U(.04,.12))
    return x+wrap(o,d)*.8
def denL():  # 切れかけた灯りと配電の箱：100Hz のうなりと、かすかなジジジという音
    d=6.; q=T(d); x=sum(np.sin(2*pi*100*k*q+U(0,6))*g for k,g in ((1,.50),(2,.34),(3,.10),(4,.16),(6,.07)))*.5; b=cn(d,lambda f:pk(f,3400,.4)+pk(f,5200,.3)*.5)*(.5+.5*np.sin(2*pi*100*q))**3*np.clip(.35+.65*slow(d,(1,2,3,5)),.05,None); o=np.zeros(int(SR*(d+.4)))
    for _ in range(26): w=T(.03); put(o,bp(nz(.03),1500,7500)[:len(w)]*np.exp(-w/U(.001,.006)),R.random()*d,U(.05,.34)**1.4)
    return x*.55+b*.5+wrap(o,d)*.6
def ekiL():  # のみこまれた駅の、こわれた放送：音程のゆれる、短い合図（この曲だけのために作った 6 音）と、さあっという雑音。あとは静か
    d=17.; o=np.zeros(int(SR*(d+3.)))
    def bell(f,l,g,t0,sl=0.):
        q=T(l); v=1+.007*np.sin(2*pi*5.1*q+t0)+.004*np.sin(2*pi*.7*q+t0*2)+sl*(q/l)**2; p=2*pi*np.cumsum(f*v)/SR; put(o,(np.sin(p+1.3*np.exp(-q/.25)*np.sin(p*2.))+.35*np.sin(p*3.01)*np.exp(-q/.18)+.2*np.sin(p*.5))*np.minimum(1,q/.006)*np.exp(-q/.55),t0,g)
    t=1.0
    for n,l,g in ((62,.46,.8),(69,.46,.8),(67,.46,.75),(71,.70,.9),(66,.46,.7),(64,1.1,.8)): bell(440*2**((n-69)/12)*.985,1.9,g,t,-.055 if n==64 else 0.); t+=l
    for _ in range(3): w=T(U(.03,.09)); put(o,nz(len(w)/SR)[:len(w)],U(1,5),.25)
    x=bp(wrap(o,d),420,3100); x=np.tanh(x*1.7)*.6; e=x.copy()
    for a,g in ((.19,.34),(.41,.22),(.73,.14)): e+=np.roll(x,int(a*SR))*g
    q=T(d); return e+cn(d,lambda f:pk(f,1700,.9))*.035*np.clip(1.3-np.abs(q-3.)/3.4,.12,1)
def koum():  # コウモリの群れが飛び立つ：たくさんの羽音と、高い鳴き声
    d=2.9; o=np.zeros(int(SR*(d+.3)))
    for _ in range(150):
        t0=d*.86*R.beta(1.25,2.3); l=U(.022,.05); w=T(l); put(o,bp(nz(l),140,U(700,2100))[:len(w)]*np.sin(pi*np.linspace(0,1,len(w)))**1.3,t0,U(.20,.85)*(1-.55*t0/d))
    for _ in range(52):
        t0=d*.85*R.beta(1.2,2.0); l=U(.018,.055); w=T(l); f0=U(5600,8800); p=2*pi*np.cumsum(f0*(1-U(.18,.45)*w/l))/SR; put(o,(np.sin(p)+.3*np.sin(2*p))*np.sin(pi*np.linspace(0,1,len(w)))**.8,t0,U(.05,.26))
    q=np.arange(len(o))/SR; return (o*np.minimum(1,q/.02)*np.clip((d+.2-q)/.6,0,1))[:int(SR*d)]
CL=dict(takiL=takiL,yogL=yogL,suL=suL,denL=denL,ekiL=ekiL,koum=koum)
if __name__=='__main__':
    H={};B=b'';q=0
    for k,f in CL.items():
        b,x=kk.pack(k,f()); d=len(x)/SR; H[k]=[len(B),len(b),round(d-.25,4)]; B+=b; q+=d
    h=json.dumps(H).encode(); h+=b' '*((-len(h)-4)%4); open(sys.argv[1],'wb').write(struct.pack('<I',len(h))+h+B); print(len(H),'個',len(B)//1024,'KB',round(q,1),'秒')
