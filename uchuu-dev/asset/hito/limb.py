# くつと手袋：人体の足と手の形をもとに、外へふくらませて、底や縫い目を足す → limb.pkl
import sys,os,pickle,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import hito as H, rig as R, body as B, mesh as X, kit as K, wear
from kit import nrm,TR,frameT,resample,Wrap
from scipy.spatial import ConvexHull,cKDTree
O='/home/claude/hito/'
def build():
    g=K.Kit(); v=H.shape(wear.who()); P,W,M,pw=B.fit(v,wear.poses(2)[-1],1.07); ix=R.IX; fr={n:M[k][:3,:3] for n,k in ix.items()}
    gt=H.GN.index('helper-tights')
    for s,sg in(('l',1),): # 右は、あとで左右を返して作る
        # ---- くつ
        w=W[:,ix['foot_'+s]]+W[:,ix['ball_'+s]]; F=H.FV[H.GR==gt]; an=pw['foot_'+s]; gy=an[1]-R.BP[ix['foot_l']][1]; sel=((w[F].mean(1)>.35)|((W[F][:,:,ix['calf_'+s]].mean(1)>.5)&(P[F][:,:,1].mean(1)<gy+.250))); u,f=X.used(F[sel]); p=P[u]; wf=W[u]
        f,S=X.cc(f,len(u)); p=X.smooth(S@p,f,3); wf=S@wf; n=X.vnorm(p,f); fw=fr['foot_'+s]@[0,0,1.]; rt=np.cross([0,1.,0],fw); L=np.stack([(p-an)@rt*sg,p[:,1]-gy,(p-an)@fw],1) # くつの座標：x は外、y は底から、z はつま先
        e=.0065+.004*np.clip((L[:,2]-.10)/.06,0,1)+.0025*np.clip((L[:,1]-.10)/.05,0,1)+.0025*np.clip((L[:,1]-.225)/.012,0,1); p=p+n*e[:,None]; L=np.stack([(p-an)@rt*sg,p[:,1]-gy,(p-an)@fw],1)
        # つま先を丸く、すねは前へ少し、底は平ら
        z0,z1=L[:,2].min(),L[:,2].max(); t=np.clip((L[:,2]-(z1-.07))/.07,0,1); cap=.052+.0*t; L[:,1]=np.where((t>0)&(L[:,1]<.055)&(L[:,1]>.016),L[:,1]+(cap-L[:,1])*.35*t*np.clip((L[:,1]-.016)/.02,0,1),L[:,1]); L[:,1]=np.maximum(L[:,1],.014)
        zt=np.linspace(z1-.105,z1-.002,16); lo_=L[:,1]<.075; mid=np.array([np.interp(z_,[z1-.105,z1],[0,0]) for z_ in zt]); xx=[]; hw=[]
        for z_ in zt: i=lo_&(np.abs(L[:,2]-z_)<.008); xx.append((L[i,0].max()+L[i,0].min())/2 if i.sum()>2 else (xx[-1] if xx else 0)); hw.append((L[i,0].max()-L[i,0].min())/2 if i.sum()>2 else .012)
        xx=np.array(xx); hw=np.maximum(np.array(hw),.006); xc=xx[0]+(xx-xx[0])*.62; u_=(zt-zt[0])/(z1-zt[0]); wt=np.maximum(hw,hw[0]*(1-u_**2.9)**(1/2.5)*(1-.04*u_)); i=(L[:,2]>zt[0])&(L[:,1]<.12); k_=np.clip((L[i,2]-zt[0])/.03,0,1); r_=np.interp(L[i,2],zt,wt/hw); c0,c1=np.interp(L[i,2],zt,xx),np.interp(L[i,2],zt,xc); L[i,0]=L[i,0]*(1-k_)+(c1+(L[i,0]-c0)*r_)*k_
        back=lambda L:an+rt*(L[:,:1]*sg)+np.array([0,1.,0])*(L[:,1:2])+[0,gy-an[1],0]+fw*L[:,2:3]
        q=back(L); q=X.smooth(q,f,2); q[:,1]=np.maximum(q[:,1],gy+.014); tb=np.clip((L[:,2]-.115)/.05,0,1)*np.clip((.13-L[:,1])/.03,0,1); cf=np.clip(wf[:,ix['calf_'+s]],0,1)*np.clip((L[:,1]-.085)/.05,0,1); cf=np.maximum(cf,np.clip((L[:,1]-.125)/.05,0,1)); wf=np.zeros_like(wf); wf[:,ix['calf_'+s]]=cf; wf[:,ix['ball_'+s]]=(1-cf)*tb; wf[:,ix['foot_'+s]]=(1-cf)*(1-tb); g.add(q,f,'suede',('W',wf),st=np.stack([L[:,2],L[:,1]],1),name='boot_'+s,flip=vol_out(q,f),dens=.9)
        # 底：足の裏の形を外へ 4mm 広げ、厚さ 3cm。かかとは少し高い
        b=L[L[:,1]<.045][:,[0,2]]; h=b[ConvexHull(b).vertices]; c=h.mean(0); a=np.linspace(0,2*np.pi,56,endpoint=False); d=np.stack([np.sin(a),np.cos(a)],1); r=(d@(h-c).T).max(1); rd=np.gradient(np.r_[r[-2:],r,r[:2]],a[1])[2:-2]; rim=c+d*r[:,None]+np.stack([np.cos(a),-np.sin(a)],1)*rd[:,None]
        # 土踏まずで細くする
        zz=(rim[:,1]-rim[:,1].min())/np.ptp(rim[:,1]); rim[:,0]=c[0]+(rim[:,0]-c[0])*(1-.13*np.exp(-((zz-.40)/.14)**2)); 
        lv=[(.55,.0,0),(.96,.0,0),(1.0,.004,0),(1.012,.012,0),(1.012,.021,0),(1.0,.028,0),(.93,.030,0)]; toe=np.clip((zz-.80)/.2,0,1)**2*.010; V=[]
        for k,hh,_ in lv: q2=c+(rim-c)*k; V.append(np.stack([q2[:,0],np.full(56,hh)+toe*(1 if hh<.02 else .5)+(.0025*np.sign(np.sin(a*28)) if False else 0),q2[:,1]],1))
        V=np.concatenate(V); Fs=K.gridF(56,len(lv),True); m=len(V); V=np.vstack([V,[c[0],.0,c[1]]]); Fs=np.concatenate([Fs,np.array([[(i+1)%56,i,m,m] for i in range(56)])]); q=back(V); wb=np.zeros((len(V),65)); z=V[:,2]; tb=np.clip((z-.115)/.05,0,1); wb[:,ix['ball_'+s]]=tb; wb[:,ix['foot_'+s]]=1-tb; g.add(q,Fs,'sole',('W',wb),st=V[:,[0,2]],name='sole_'+s,flip=vol_out(q,Fs),dens=.7)
        # くつひも：前の合わせ目に、左右交互。鳩目と舌
        wp=Wrap(q0:=back(L)*0+g.L[-2]['P'],f); 
        def on(x,y_,out=.003,side=0): # すねの前の表面（x は左右、y_ は高さ）
            o=an+rt*(x*sg)+fw*.3; o=np.array([o[0],gy+y_,o[2]]); h=wp.cast(o,-fw)[0]; 
            if np.isnan(h[0]): h=an+rt*x*sg+fw*.05; h[1]=gy+y_
            return h+fw*out
        def inst(x,z_,out=.003): o=an+rt*(x*sg)+fw*z_; o=np.array([o[0],gy+.3,o[2]]); h=wp.cast(o,[0,-1.,0])[0]; h=h if not np.isnan(h[0]) else o-[0,.22,0]; return h+np.array([0,out,0])
        rows=[('i',.128),('i',.105),('i',.082),('s',.118),('s',.137),('s',.156),('s',.175),('s',.194),('s',.213)]; pt=lambda r,x,o:(inst(x,r[1],o) if r[0]=='i' else on(x,r[1],o)); wl=('W',None)
        for k,r in enumerate(rows):
            hw=.017 if r[0]=='i' else .019; q=np.array([pt(r,x,.0035+.0035*np.cos(x/hw*1.4)) for x in np.linspace(-hw,hw,7)]); g.tube(q,.0021,'lace',('near',s),seg=6,ns=14,lo=0,name='lace')
            if k+1<len(rows): r2=rows[k+1]; [g.tube(np.array([pt(r,-hw*sd,.004),(pt(r,-hw*.3*sd,.007)+pt(r2,hw*.3*sd,.007))/2+(sd>0)*fw*.002,pt(r2,hw*sd,.004)]),.0021,'lace',('near',s),seg=6,ns=14,lo=0,name='lace') for sd in(1,-1)]
            for sd in(1,-1): h=pt(r,hw*sd*1.08,.001); nn=np.array([0,1.,0]) if r[0]=='i' else fw; T=frameT(h,rt,np.cross(nn,rt),nn); g.lathe([(0,.003),(.0035,.003),(.005,.0015),(.005,-.002)],T,'metal',('near',s),seg=10,lo=0,name='eye')
        # ---- 手袋：手の面を外へ 1.6mm、つめなどの細かいでこぼこはならす
        hb=[k for n_,k in ix.items() if n_.endswith('_'+s) and n_.split('_')[0] in('hand','index','middle','ring','pinky','thumb')]; wh=W[:,hb].sum(1); F=H.FV[H.GR==0]; wr,el=pw['hand_'+s],pw['lowerarm_'+s]; ax=nrm(wr-el); tt=(P-wr)@ax
        sel=(wh[F].mean(1)>.5)|((W[F][:,:,ix['lowerarm_'+s]].mean(1)>.3)&(tt[F].mean(1)>-.055)&(np.linalg.norm(P[F].mean(1)-wr,axis=1)<.09)); u,f=X.used(F[sel]); p=P[u]; wf=W[u]; p=X.smooth(p,f,3,.35); n=X.vnorm(p,f); tu=tt[u]
        p=p+n*(.0022+.0030*np.clip((-tu-.01)/.03,0,1)+.0010*np.clip(tu/.05,0,1))[:,None]; f,S=X.cc(f,len(u)); p=S@p; wf=S@wf; g.add(p,f,'glove',('W',wf),st=np.stack([(p-wr)@nrm(np.cross([0,1.,0],ax)),(p-wr)@ax],1),name='glove_'+s,flip=vol_out(p,f),dens=1.25)
        # 手首の帯、こぶしの当て物
        hd=fr['hand_'+s]; up=hd@[0,1.,0]; fwh=ax; sd=np.cross(up,fwh); q,nn=ringpts(p[np.abs((p-wr)@ax+.022)<.012],wr-ax*.022,ax,36,.002); g.band(q,nn,.026,.0028,'webk',('hand',s),closed=True,name='wrist'); b=g.L[-1]; b['w']=('W',wf[cKDTree(p).query(b['P'],k=10)[1]].mean(1)) # 手首の帯は、すぐ下の手袋と同じ骨で動かす（別の重さにすると、手首を曲げたときに輪が浮く）
        kn=[pw[k+'_01_'+s] for k in('index','middle','ring','pinky')]; wp2=Wrap(p,f)
        c=np.mean(kn,0); xs=np.linspace(-.036,.036,17); ys=np.linspace(-.016,.013,7); a_=nrm(kn[0]-kn[3]); Bp=[]
        A,V=np.meshgrid(xs,ys); o=c+a_*A[...,None]+fwh*V[...,None]+up*.08; h=wp2.cast(o.reshape(-1,3),-up).reshape(o.shape); bad=np.isnan(h[...,0]); h[bad]=(o-up*.066)[bad]; dep=(h-c)@up; from_=K.gaussian_filter(dep,1.0); h=h+up*(from_-dep)[...,None]
        ed=np.clip(1-np.abs(A/.037)**4-np.abs((V+.0015)/.0155)**4,0,1); kk=np.abs(np.sin((A+.036)/.072*np.pi*4)); T=.0015+(.0035+.0030*kk)*np.sqrt(np.clip(ed*2,0,1)); g.slab(h,np.broadcast_to(up,h.shape).copy(),T,'rubb',('hand',s),st=np.stack([A,V],2),name='knuck',dens=1.2)
    pickle.dump(g.L,open(O+'limb.pkl','wb')); return g
def ringpts(q,c,ax,n,off): 
    u=nrm(np.cross(ax,[0,1.,.1])); v=np.cross(ax,u); L=np.stack([(q-c)@u,(q-c)@v],1); H_=L[ConvexHull(L).vertices]; m=H_.mean(0); a=np.linspace(0,2*np.pi,n,endpoint=False); d=np.stack([np.cos(a),np.sin(a)],1); r=(d@(H_-m).T).max(1); rd=np.gradient(np.r_[r[-2:],r,r[:2]],a[1])[2:-2]; pt=m+d*r[:,None]+np.stack([-np.sin(a),np.cos(a)],1)*rd[:,None]; N=u*d[:,:1]+v*d[:,1:]; return c+u*pt[:,:1]+v*pt[:,1:]+N*off,N
def vol_out(P,F): return K.vol(P-P.mean(0),F)<0
if __name__=='__main__':
    g=build(); print('部品',len(g.L),'三角形',sum(len(X.tri(q['F'])) for q in g.L),'粗い形に使う分',sum(len(X.tri(q['F'])) for q in g.L if q['lo']))
