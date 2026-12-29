# 人体（MakeHuman）を、ゲームの骨の長さに合わせて、作業用の姿勢（W）に置く。重さ（どの骨に付いて動くか）も作る
import json,numpy as np, hito as H, rig as R
from rig import nrm,rot,IX,BP
_g=json.load(open(H.D+'rigs/game_engine.mhskel')); _w=json.load(open(H.D+'rigs/default_weights.mhw'))['weights']
def mj(v): # MakeHuman の体での、骨の付け根と先（m）
    J={n:v[np.array(i)].mean(0)*.1 for n,i in _g['joints'].items()}; return {b:J[q['head']] for b,q in _g['bones'].items()},{b:J[q['tail']] for b,q in _g['bones'].items()}
S=['l','r']; FN=['index','middle','ring','pinky','thumb']
# ---- 作業用の姿勢：腕は前の下へ、ひじは 60 度、ひざは少し曲げる（ゲームで銃を持っているときの間）
def frame(a,b): a=nrm(a); b=np.asarray(b,float); b=nrm(b-a*(a@b)); return np.stack([a,b,np.cross(a,b)],1)
UP={'l':nrm([.30,-.72,.62]),'r':nrm([-.30,-.72,.62])}; ELB=np.radians(62)
def workpose(up=UP,elb=ELB,clav=True,knee=.22,spread=.10,fold=.35):
    Q={}
    for s,g in zip(S,(1,-1)):
        if clav: # 肩を、腕を下ろしたときの高さへ
            c=BP[IX['clavicle_'+s]]; Q['clavicle_'+s]=R.swing(BP[IX['upperarm_'+s]]-c,np.array([g*.212,1.386,-.005])-c)
        a=up[s]; fw=np.array([-g*fold,.22,1.]); F0=frame([g,0,0],[0,0,1]); Fu=frame(a,fw); Q['upperarm_'+s]=Fu@F0.T
        h=Fu[:,2]; r=rot(h,elb); Fl=np.stack([r@Fu[:,0],r@Fu[:,1],h],1); Q['lowerarm_'+s]=Fl@F0.T; Q['hand_'+s]=Q['lowerarm_'+s]
        T=rot([0,0,1],g*spread); Q['thigh_'+s]=T@rot([0,1,0],g*.10)@rot([1,0,0],-knee); Q['calf_'+s]=T@rot([0,1,0],g*.10)@rot([1,0,0],knee*.85); Q['foot_'+s]=rot([0,1,0],g*.16)
    return Q
def hframe(w,ix,pk,md,g): a=nrm(md-w); n=np.cross(ix-w,pk-w); return frame(a,np.cross(n,a)*g)  # 手：中指の付け根の向きと、甲の向き
def fit(v,Q,sc,girth=1.):
    """v：MakeHuman の点（dm）。sc：体の太さの倍率。→ W の姿勢の点（m）と重さ (n,65)"""
    hd,tl=mj(v); x=v*.1; M=R.pose(Q); W=weights(v)
    # 骨ごとの置き場所の計算：元の骨の枠 → W の骨の枠。長さだけゲームの骨に合わせる
    A={}
    def put(n,Fs,ps,Fd,pd,l): D=Fd@np.diag([l,sc*girth,sc*girth])@Fs.T; A[n]=(D,pd-D@ps)
    pw={n:(M[k]@np.append(BP[k],1))[:3] for n,k in IX.items()}; Rw={n:M[k][:3,:3] for n,k in IX.items()}
    for s,g in zip(S,(1,-1)):
        sh,el,wr=hd['upperarm_'+s],hd['lowerarm_'+s],hd['hand_'+s]; pl=wr-el
        a1=nrm(el-sh); b=pl-a1*(pl@a1); Fs=frame(a1,b); Fd=frame(pw['lowerarm_'+s]-pw['upperarm_'+s],Rw['upperarm_'+s]@[0,0,1.])
        put('upperarm_'+s,Fs,sh,Fd,pw['upperarm_'+s],np.linalg.norm(pw['lowerarm_'+s]-pw['upperarm_'+s])/np.linalg.norm(el-sh))
        h=Fs[:,2]; a2=nrm(wr-el); Fs=np.stack([a2,np.cross(h,a2),h],1); Fd=frame(pw['hand_'+s]-pw['lowerarm_'+s],Rw['lowerarm_'+s]@[0,0,1.])
        put('lowerarm_'+s,Fs,el,Fd,pw['lowerarm_'+s],np.linalg.norm(pw['hand_'+s]-pw['lowerarm_'+s])/np.linalg.norm(wr-el)); fa=(Fs,Fd,el,wr)
        Fs=hframe(wr,hd['index_01_'+s],hd['pinky_01_'+s],hd['middle_01_'+s],g); B=lambda n:BP[IX[n+'_'+s]]; Fd=Rw['hand_'+s]@hframe(B('hand'),B('index_01'),B('pinky_01'),B('middle_01'),g)
        put('hand_'+s,Fs,wr,Fd,pw['hand_'+s],np.linalg.norm(B('middle_01')-B('hand'))/np.linalg.norm(hd['middle_01_'+s]-wr)); HF=(Fs,Fd)
        # 前腕のねじれ：手首へ近いほど、手の向きに合わせる
        rel=fa[1]@fa[0].T; want=HF[1]@HF[0].T; d=want@rel.T; ax=fa[1][:,0]; tw=np.arctan2(sum(ax[i]*(d-d.T)[(i+2)%3,(i+1)%3] for i in range(3)),np.trace(d)-ax@d@ax); A['tw_'+s]=(fa[2],fa[3],ax,tw,pw['lowerarm_'+s])
        for f in FN:
            for k in (1,2,3):
                n=f'{f}_0{k}_{s}'; e=hd[f'{f}_0{k+1}_{s}'] if k<3 else tl[n]; bd=BP[IX[f'{f}_0{k+1}_{s}' if k<3 else f'{f}_04_leaf_{s}']]-BP[IX[n]]
                a=nrm(e-hd[n]); up=Fs[:,2]; fd=Rw['hand_'+s]@bd; put(n,frame(a,np.cross(up,a)),hd[n],frame(fd,np.cross(HF[1][:,2],fd)),pw[n],np.linalg.norm(bd)/np.linalg.norm(e-hd[n]))
        hp,kn,an,ba=hd['thigh_'+s],hd['calf_'+s],hd['foot_'+s],hd['ball_'+s]
        put('thigh_'+s,frame(kn-hp,[g*.12,0,1]),hp,frame(pw['calf_'+s]-pw['thigh_'+s],Rw['thigh_'+s]@[0,0,1.]),pw['thigh_'+s],np.linalg.norm(pw['calf_'+s]-pw['thigh_'+s])/np.linalg.norm(kn-hp))
        put('calf_'+s,frame(an-kn,[g*.12,0,1]),kn,frame(pw['foot_'+s]-pw['calf_'+s],Rw['calf_'+s]@[0,0,1.]),pw['calf_'+s],np.linalg.norm(pw['foot_'+s]-pw['calf_'+s])/np.linalg.norm(an-kn))
        # 足：つま先の向きを水平に見て合わせる。足首の高さ（地面から）もゲームの骨に合わせる
        t=nrm((ba-an)*[1,0,1]); gy=x[H.FV[H.GR==0]].reshape(-1,3)[:,1].min(); fw=nrm((Rw['foot_'+s]@(BP[IX['ball_'+s]]-BP[IX['foot_'+s]]))*[1,0,1]); up=np.array([0,1.,0]); ky=(BP[IX['foot_'+s]][1])/(an[1]-gy)
        D=np.stack([fw,up,np.cross(fw,up)],1)@np.diag([sc*1.02,ky,sc])@np.stack([t,up,np.cross(t,up)],1).T
        for n in ('foot_','ball_'): A[n+s]=(D,pw['foot_'+s]-D@an)
        c=hd['clavicle_'+s]; put('clavicle_'+s,frame(sh-c,[0,0,1]),c,frame(pw['upperarm_'+s]-pw['clavicle_'+s],[0,0,1]),pw['clavicle_'+s],np.linalg.norm(pw['upperarm_'+s]-pw['clavicle_'+s])/np.linalg.norm(sh-c))
    hip=(hd['thigh_l']+hd['thigh_r'])/2; hw=(pw['thigh_l']+pw['thigh_r'])/2; nk,he=hd['neck_01'],hd['head']
    ys=np.array([hip[1]-.3*sc,hip[1],nk[1],he[1],he[1]+1]); yd=np.array([hw[1]-.3*sc*sc,hw[1],pw['neck_01'][1],pw['Head'][1],pw['Head'][1]+sc]); zs=np.array([hw[2]-hip[2]*sc]*2+[pw['neck_01'][2]-nk[2]*sc+.004,pw['Head'][2]-he[2]*sc+.020,pw['Head'][2]-he[2]*sc+.020])
    tor=np.stack([x[:,0]*sc,np.interp(x[:,1],ys,yd),x[:,2]*sc+np.interp(x[:,1],ys,zs)],1)
    out=np.zeros_like(x); lim=np.zeros(len(x))
    for n,(D) in A.items():
        if n.startswith('tw_'): continue
        w=W[:,IX[n]]; i=w>1e-5; q=x[i]
        y=q@D[0].T+D[1]
        if n.startswith('lowerarm'): el,wr,ax,tw,pe=A['tw_'+n[-1]]; t=np.clip(((q-el)@nrm(wr-el))/np.linalg.norm(wr-el),0,1); c,s_=np.cos(tw*t)[:,None],np.sin(tw*t)[:,None]; d=y-pe; y=pe+d*c+np.cross(ax,d)*s_+ax*(d@ax)[:,None]*(1-c)
        out[i]+=y*w[i][:,None]; lim[i]+=w[i]
    out+=tor*(1-lim)[:,None]
    return out,W,M,pw
_W=None
def weights(v):
    """MakeHuman の重さを、ゲームの骨にまとめる。胴は高さで背骨 3 本と腰に分ける"""
    global _W
    if _W is not None: return _W
    n=len(H.CO); W=np.zeros((n,65)); own={}
    for b,q in _g['bones'].items():
        for r in (q.get('weights_reference') or q.get('reference') or []): own[r]=b
    tor=np.zeros(n)
    for b,L in _w.items():
        if not len(L): continue
        L=np.array(L); i=L[:,0].astype(int); o=own.get(b)
        if o is None: o='foot_'+b[-1].lower() if b.startswith('toe') else 'head'
        if o in('pelvis','spine_01','spine_02','spine_03','Root'): np.add.at(tor,i,L[:,1])
        else: np.add.at(W,(i,IX['Head' if o=='head' else o]),L[:,1])
    # 胴
    y=v[:,1]*.1; hd,_=mj(v); hip=(hd['thigh_l'][1]+hd['thigh_r'][1])/2; nk=hd['neck_01'][1]; h=.932+(y-hip)/(nk-hip)*(1.488-.932)
    c=[.985,1.112,1.245,1.39]; T=np.stack([np.interp(h,c,[float(i==k) for i in range(4)]) for k in range(4)],1)
    for k,b in enumerate(('pelvis','spine_01','spine_02','spine_03')): W[:,IX[b]]+=tor*T[:,k]
    s=W.sum(1); W[s<1e-6,IX['Head']]=1; W/=W.sum(1,keepdims=True); _W=W; return W
