# 服の仕上げ：いちばん細かい網（3mm）にして小さなしわを足し、型紙（UV）、ポケットのふくらみ、測る座標を付ける → h_jacket.npz、h_pants.npz
import sys,os,time,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import mesh as X, uvs as U, seams as SM, rig as R, body as B, hito as H, wear as WE
from kit import nrm
O='/home/claude/hito/'
sst=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def rrect(c,s,a,b,r): # 角の丸い四角までの距離（中がマイナス）
    qx=np.abs(c)-a+r; qy=np.abs(s)-b+r; return np.minimum(np.maximum(qx,qy),0)+np.hypot(np.maximum(qx,0),np.maximum(qy,0))-r
def limbco(P,W,pa): # 腕と脚の表面の座標：c（まわり、外側の中央が 0、前がプラス、m）、s（付け根からの長さ、m）、半径
    n=len(P); c=np.zeros(n); s=np.zeros(n); part=np.zeros(n,int); ix=R.IX
    for k,sg,(a,b,d) in((1,1,('upperarm_l','lowerarm_l','hand_l')),(2,-1,('upperarm_r','lowerarm_r','hand_r')),(3,1,('thigh_l','calf_l','foot_l')),(4,-1,('thigh_r','calf_r','foot_r'))):
        i=np.nonzero(W[:,[ix[a],ix[b],ix[d]]].sum(1)>.5)[0]
        if not len(i): continue
        q=P[i]; L1=np.linalg.norm(pa[b]-pa[a]); L2=np.linalg.norm(pa[d]-pa[b]); x1=nrm(pa[b]-pa[a]); x2=nrm(pa[d]-pa[b]); t=sst(-.05,.05,(q-pa[b])@nrm(x1+x2))[:,None]; ax=nrm(x1*(1-t)+x2*t); o=np.where(t<.5,pa[a]+x1*((q-pa[a])@x1)[:,None],pa[b]+x2*((q-pa[b])@x2)[:,None]); s[i]=np.where(t[:,0]<.5,(q-pa[a])@x1,L1+(q-pa[b])@x2)
        out=np.array([sg,0,0.]) if k>2 else nrm(np.array([sg*.75,.66,0.])); out=nrm(out-ax*(ax@out)[:,None]); fw=np.cross(ax,out)*-sg if k<3 else np.cross(ax,out)*-sg; fw=np.where((fw[:,2:3]<0),-fw,fw); d_=q-o; r=np.linalg.norm(d_,axis=1); c[i]=np.arctan2((d_*fw).sum(1),(d_*out).sum(1)); part[i]=k
    return c,s,part
def run(kind):
    t0=time.time(); d=np.load(O+f'w_{kind}2.npz'); Fk,Pk=d['Fk'],d['Pk']; nk=len(Pk); D0=d['D'][:nk]; cs=SM.cuts(kind,Pk,Fk); FU,UV,lab=U.unwrap(Pk,Fk,cs,D0)
    # 細かさ 2 の網の上で、型紙も 2 段細かくする。そのあと両方をもう 1 段
    F=Fk; n=nk; FUl=FU; nu=len(UV); 
    for _ in range(2): F,S=X.cc(F,n); n=S.shape[0]; FUl,Su=U.lin(FUl,nu); UV=Su@UV; nu=len(UV)
    assert (F==d['F']).all(); lab=np.tile(lab,16)
    P2,PW2=d['P'],d['PW']; F3,S3=X.cc(F,n); P=S3@P2; PA=None
    q={k:S3@d[k].astype(float) for k in('W','y','along','fore','arm','neck','leg','D','pin')}; FU3,Su=U.lin(FUl,nu); UV=Su@UV; lab=np.tile(lab,4)
    # 元の形（腕を開いた姿勢）での場所：模様と、縫い目やポケットの位置決めに使う
    S=X.sub(Fk,nk,3)[1]; PA=S@Pk; PWs=S3@d['PW']
    # 小さなしわ：布をほんの少し大きくして、短い時間だけ動かす
    if os.environ.get('SIM3','1')=='1':
        pin=np.clip(q['pin'],0,1); Tb=X.tri(d['bodyF']); D=q['D']; g=np.ones(len(P)); P,bad=WE.sim([PA,P],F3,pin,(D,g*(1.085 if kind=='pants' else 1.075),g*1.035),[d['body']]*2,Tb,T=.01,tset=.16,h=1/1800.,start=P,grav=4.,bend=6e-6,selfr=.0022,damp=6.,th=.003); print(kind,'細かいしわ',len(P),'点','おかしな点',bad,round(time.time()-t0,1),flush=True)
    v=H.shape(WE.who()); Q=WE.poses(); pa=B.fit(v,Q[0],WE.SC)[3]; W=q['W']; c,s,part=limbco(PA,W,pa)
    rad=np.zeros(len(P)); 
    for k in(1,2,3,4):
        i=part==k; 
        if i.any(): b=np.round(s[i]*50).astype(int); b-=b.min(); m=np.bincount(b); ax=np.zeros(len(m)); 
        else: continue
        # まわりの長さから、その高さでの半径
        ab=np.sort(c[i]); rr=np.interp(s[i],[0,.12,.27,.40,.55] if k<3 else [0,.1,.2,.4,.6,.83],[.080,.070,.060,.055,.045] if k<3 else [.115,.105,.095,.075,.068,.060]); rad[i]=rr
    c=c*rad; N=X.vnorm(P,F3)
    if kind=='pants': # もものポケットのふくらみ
        for k in(3,4):
            i=part==k; dd=rrect(c+.004,s-.285,.088,.098,.012); m=np.where(i,sst(.004,-.004,dd),0); bul=.004+.011*np.clip(1-((c+.004)/.09)**2,0,1)*np.clip(1-((s-.300)/.11)**4,0,1); fl=np.where(i,sst(.003,-.003,rrect(c+.004,s-.215,.091,.034,.008)),0); P=P+N*(m*bul+fl*.003)[:,None]
    else:
        for k in(1,2):
            i=part==k; dd=rrect(c-.004,s-.150,.062,.068,.010); m=np.where(i,sst(.004,-.004,dd),0); bul=.003+.005*np.clip(1-((c-.004)/.065)**2,0,1)*np.clip(1-((s-.155)/.075)**4,0,1); fl=np.where(i,sst(.003,-.003,rrect(c-.004,s-.100,.064,.024,.006)),0); P=P+N*(m*bul+fl*.0028)[:,None]
            cu=np.where((q['along']>.885)&i,sst(.885,.90,q['along']),0); P=P+N*(cu*.0025)[:,None]
    N=X.vnorm(P,F3); Ps=X.smooth(P,F3,90,.6); Ns=X.vnorm(Ps,F3)
    np.savez(O+f'h_{kind}.npz',P=P.astype(np.float32),F=F3.astype(np.int32),FU=FU3.astype(np.int32),UV=UV.astype(np.float32),lab=lab,W=W.astype(np.float32),N=N.astype(np.float32),Ns=Ns.astype(np.float32),PA=PA.astype(np.float32),c=c.astype(np.float32),s=s.astype(np.float32),part=part,along=q['along'].astype(np.float32),y=q['y'].astype(np.float32),pin=q['pin'].astype(np.float32),D=q['D'].astype(np.float32)); print(kind,'できた',len(P),'点',round(time.time()-t0,1))
if __name__=='__main__': run(sys.argv[1])
