# 肌の絵を焼く：細かい形（fine=1）へ点を寄せて、向き（法線）・奥まり・色を、絵の座標の上に書く。 python3 bake.py [絵の大きさ]
import sys,time,numpy as np,math,kit,sculpt
from numba import njit,prange
from kit import ND,pn,fbm,ridge,worley,ss
from sculpt import field,NR,disp,weigh,shape,nrm,teeth,mouthin,HD,TE
OUT='/tmp/story/nu/'
@njit(**ND)
def raster(U,I,R): # 絵の点ごとに、三角形の番号と重み
    T=np.full((R,R),-1,np.int32); B=np.zeros((R,R,2),np.float32)
    for t in range(len(I)):
        a=U[I[t,0]]*R; b=U[I[t,1]]*R; c=U[I[t,2]]*R; d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
        if abs(d)<1e-12: continue
        x0=max(int(min(a[0],b[0],c[0])-1),0); x1=min(int(max(a[0],b[0],c[0])+1),R-1); y0=max(int(min(a[1],b[1],c[1])-1),0); y1=min(int(max(a[1],b[1],c[1])+1),R-1)
        for y in range(y0,y1+1):
            for x in range(x0,x1+1):
                px=x+.5; py=y+.5; u=((px-a[0])*(c[1]-a[1])-(py-a[1])*(c[0]-a[0]))/d; v=((b[0]-a[0])*(py-a[1])-(b[1]-a[1])*(px-a[0]))/d; w=1-u-v; m=min(u,v,w)
                if m>=-1e-6 or (T[y,x]<0 and m>-.6): 
                    if m<0: u=min(max(u,0.),1.); v=min(max(v,0.),1.-u)
                    T[y,x]=t; B[y,x,0]=u; B[y,x,1]=v
    return T,B
@njit(**ND)
def mix(c,r,g,b,t):
    c[0]+=(r-c[0])*t; c[1]+=(g-c[1])*t; c[2]+=(b-c[2])*t
@njit(**ND)
def paint(x,y,z,n,w,o,cv,cx,c): # 色（0..255 の sRGB の目もり）。n=細かい向き、o=[ひび,山,段,横]、cv=へこみ、cx=出っぱり
    a=fbm(x/24,y/24,z/24,4,71); b=fbm(x/9,y/9,z/9,3,72); e=fbm(x/3,y/3,z/3,3,73); f=fbm(x/.9,y/.9,z/.9,3,74); up=n[1]; trunk=w[0]+w[1]*.8+w[6]*.7
    c[0]=142.; c[1]=135.; c[2]=123.; mix(c,168,143,113,ss(-.05,.35,a+b*.4)); mix(c,118,125,129,ss(.02,.40,-a+b*.5)*.8)
    # 板ごとの色のちがい、地層の帯
    q,r,h,_,_,_=worley(x/6.2,y/5.3,z/6.2,42); t=((h>>4)&255)/255.-.5; c[0]*=1+t*.24; c[1]*=1+t*.22; c[2]*=1+t*.17
    s=(y+fbm(x/34,y/40,z/34,3,12)*13*1.9+z*.10-x*.07)/12.5; k=math.floor(s*2.3); t=((int(k)*92821+77)&255)/255.; v=(trunk+w[3]*.6)*(1-ss(.6,.9,abs(up)))
    if t<.3: mix(c,166,132,88,v*.50)
    elif t<.5: mix(c,84,80,78,v*.55)
    elif t>.82: mix(c,164,156,140,v*.45)
    # 腹とのどは明るい砂岩、根のすじ
    bl=ss(.15,.75,-up)*(w[0]+w[1]+w[2]*.6)*ss(66,44,y-(z>50)*16); mix(c,156,136,110,bl*.6); rt=1-abs(pn(x/5+a*3,y/14,z/5+b*3,75))*5; mix(c,92,68,46,bl*ss(.45,.9,rt)*.75)
    c[0]*=1+e*.30+f*.42; c[1]*=1+e*.29+f*.40; c[2]*=1+e*.27+f*.38
    # 出っぱりは白っぽくすり切れ、へこみとひびは暗い
    g=1+min(cx*.55,.42); c[0]*=g; c[1]*=g; c[2]*=g; dk=ss(-.35,.30,b+e*.4); mix(c,58,49,39,min(1.,max(o[0]*(.28+.36*dk),cv*.62))) # ひびの濃さは場所で変える
    # 雨だれの黒いすじ
    st=ss(.10,.42,fbm(x/2.6,y/34,z/2.6,3,76)+.10)*(1-ss(.25,.7,abs(up)))*ss(-.1,.25,fbm(x/15,y/22,z/15,2,77)); mix(c,66,62,58,st*.50*(1-w[7]))
    # 地衣（白っぽい緑と、黄土色の丸いしみ）
    q,r,h,_,_,_=worley(x/1.7+f,y/1.7+f,z/1.7+f,78); li=ss(.42,.30,q+f*.35)*ss(.08,.30,fbm(x/11,y/11,z/11,2,79))*(1-w[7]); yl=1. if (h&255)<70 else 0.; mix(c,166+6*yl,172-30*yl,148-76*yl,li*.62)
    # 苔と草：上を向いた所と、ひびの中
    mo=ss(.30,.78,up+b*.55+e*.35)*(trunk*.95+w[1]*.2+w[2]*.80+w[3]*.75+w[4]*.42+w[5]*.40)+o[0]*.35*ss(-.1,.3,b)*(1-w[7]); mo=min(1.,mo*ss(-.42,.12,a+b*.5+o[1]*.5+.12)); t=ss(-.25,.35,e+f*.5)
    mr=72+46*t; mg=88+42*t; mb=40+20*t; mix(c,mr,mg,mb,mo*.90); mix(c,122,114,62,mo*ss(.08,.4,fbm(x/7,y/7,z/7,2,80))*.55)
    # 背中の山：草と土と落ち葉
    so=o[1]*ss(.42,.72,up+b*.25); t=ss(-.2,.3,b+e*.4); mix(c,88+30*t,88+16*t,50+4*t,so*.85); mix(c,86,66,46,so*ss(.0,.35,fbm(x/12,y/12,z/12,3,81)+e*.2)*.8); mix(c,60,72,34,so*ss(.05,.3,f)*.5)
    # 足もとは泥でよごれる
    md=ss(20,3,y+b*9)*(w[4]+w[5]+w[7]*.55); mix(c,84,69,52,md*.62); mix(c,50,42,34,ss(6,0,y+e*3)*(w[5]+w[7]*.5)*.5)
    # 爪：根元は黒く、先へ行くほどすり切れて明るい
    if w[7]>.01: t=ss(-.35,.4,pn(x/.8,y/6,z/6,82)+f*.5); mix(c,58+46*t,50+40*t,42+32*t,w[7]*.94); mix(c,172,156,128,w[7]*ss(.05,.5,e+f*.6+cx*1.0)*.55); mix(c,58,48,38,w[7]*md*.5)
@njit(**ND)
def inside(x,y,z,c): # 口の中：ぬれた暗い岩。奥ほど黒く、歯は古い骨の色
    m,dp=mouthin(x,y,z,HD)
    if m<=0: return
    a=fbm(x/3,y/3,z/3,3,73); f=fbm(x/.8,y/.8,z/.8,3,74); g=.78+a*.5+f*.4; r=pn(x/2.1,y/1.1,z/7.,83)
    mix(c,(146-34*dp)*g+16*r,(98-34*dp)*g+9*r,(78-30*dp)*g+7*r,m*.95); t=teeth(x,y,z,HD,TE)
    if t<.35: k=ss(.35,.1,t)*m; mix(c,196*(g*.35+.70),184*(g*.35+.70),150*(g*.35+.70),k*.94); mix(c,92,74,48,k*ss(.0,.5,a+.25)*.55)
@njit(parallel=True,**ND)
def bake(T,B,I,P,N,TG,S,PA,RG,PC,E,G,go,gh,stp):
    R=T.shape[0]; C=np.zeros((R,R,3),np.uint8); M=np.zeros((R,R,3),np.uint8); X=np.zeros((R,R),np.float32)
    for yy in prange(R):
        rd=np.empty(NR); w=np.zeros(NR); nn=np.empty(3); o=np.zeros(4); c=np.zeros(3); g=np.empty(3); q=np.empty(3); m=np.empty(3); tt=np.empty(3)
        for xx in range(R):
            t=T[yy,xx]
            if t<0: continue
            u=B[yy,xx,0]; v=B[yy,xx,1]; a=1-u-v; i,j,k=I[t]; l=0.; l2=0.; sg=S[i]
            for d in range(3): q[d]=P[i,d]*a+P[j,d]*u+P[k,d]*v; m[d]=N[i,d]*a+N[j,d]*u+N[k,d]*v; tt[d]=TG[i,d]*a+TG[j,d]*u+TG[k,d]*v; l+=m[d]*m[d]
            l=math.sqrt(l)+1e-9
            for d in range(3): m[d]/=l
            mv=0.
            for it in range(stp): # 細かい形の表面まで寄せる
                s=field(q[0],q[1],q[2],PA,RG,PC,E,G,go,gh,1,rd,w,nn,o)*.75; s=min(max(s,-1.2),1.2)
                if abs(mv+s)>4: break
                mv+=s
                for d in range(3): q[d]-=m[d]*s
                if abs(s)<.03: break
            h=.14; k1=field(q[0]+h,q[1]-h,q[2]-h,PA,RG,PC,E,G,go,gh,1,rd,w,nn,o); k2=field(q[0]-h,q[1]-h,q[2]+h,PA,RG,PC,E,G,go,gh,1,rd,w,nn,o); k3=field(q[0]-h,q[1]+h,q[2]-h,PA,RG,PC,E,G,go,gh,1,rd,w,nn,o); k4=field(q[0]+h,q[1]+h,q[2]+h,PA,RG,PC,E,G,go,gh,1,rd,w,nn,o); g[0]=k1-k2-k3+k4; g[1]=-k1-k2+k3+k4; g[2]=-k1+k2-k3+k4; l=math.sqrt(g[0]**2+g[1]**2+g[2]**2)+1e-9
            for d in range(3): g[d]/=l
            h=.6; c1=max(0.,1-field(q[0]+g[0]*h,q[1]+g[1]*h,q[2]+g[2]*h,PA,RG,PC,E,G,go,gh,1,rd,w,nn,o)/h); c2=max(0.,1+field(q[0]-g[0]*h,q[1]-g[1]*h,q[2]-g[2]*h,PA,RG,PC,E,G,go,gh,1,rd,w,nn,o)/h); h=2.4; c3=max(0.,1-field(q[0]+g[0]*h,q[1]+g[1]*h,q[2]+g[2]*h,PA,RG,PC,E,G,go,gh,1,rd,w,nn,o)/h); cv=min(1.,c1*.7+c3*.55); field(q[0],q[1],q[2],PA,RG,PC,E,G,go,gh,1,rd,w,nn,o)
            paint(q[0],q[1],q[2],g,w,o,min(1.,c1*.9+c3*.25),min(1.,c2),c); inside(q[0],q[1],q[2],c)
            for d in range(3): C[yy,xx,d]=int(min(max(c[d],0.),255.))
            # 接線の座標で見た向き
            dt=tt[0]*m[0]+tt[1]*m[1]+tt[2]*m[2]; l=0.
            for d in range(3): tt[d]-=m[d]*dt; l+=tt[d]*tt[d]
            l=math.sqrt(l)+1e-9; tt[0]/=l; tt[1]/=l; tt[2]/=l; b0=(m[1]*tt[2]-m[2]*tt[1])*sg; b1=(m[2]*tt[0]-m[0]*tt[2])*sg; b2=(m[0]*tt[1]-m[1]*tt[0])*sg
            na=g[0]*tt[0]+g[1]*tt[1]+g[2]*tt[2]; nb=g[0]*b0+g[1]*b1+g[2]*b2; nc=g[0]*m[0]+g[1]*m[1]+g[2]*m[2]
            if nc<.2: l=math.sqrt(na*na+nb*nb)+1e-9; na*=.979/l; nb*=.979/l
            M[yy,xx,0]=int(na*127+128.5); M[yy,xx,1]=int(nb*127+128.5); M[yy,xx,2]=int(255*(1-cv*.80)); X[yy,xx]=mv
    return C,M,X
def fill(A,ok): # 絵のない所を、近い色で埋める
    from scipy.ndimage import distance_transform_edt as dt
    i=dt(~ok,return_distances=False,return_indices=True); return A[i[0],i[1]]
def calm(C,T,B,P,I,at=(-.6,67.2,142.8),R=5.): # 見つめ合いの場面の真ん中に来る鼻すじ：岩の角の明るい線が、短く切れて白い印に見えるので、まわりの明るさにそろえる
    k=T>=0; t=T[k]; u=B[k][:,0:1]; v=B[k][:,1:2]; q=P[I[t,0]]*(1-u-v)+P[I[t,1]]*u+P[I[t,2]]*v; d=np.linalg.norm(q-np.array(at),axis=1); w=np.clip((R-d)/(R*.4),0,1); c=C[k].astype(np.float32); L=c@np.array([.3,.6,.1],np.float32)+1; m=np.median(L[d<R]); g=np.minimum(L,m*1.12+np.maximum(0,L-m*1.12)*.12)/L; c*=(1+(g-1)*w)[:,None]; C[k]=c.astype(np.uint8); return C
if __name__=='__main__':
    t0=time.time(); R=int(sys.argv[1]) if len(sys.argv)>1 else 1024; D=np.load(OUT+'lo.npz'); f=sculpt.Form(); T,B=raster(D['U'],D['I'].astype(np.int64),R); print('点',(T>=0).mean().round(3),round(time.time()-t0,1),flush=True)
    C,M,X=bake(T,B,D['I'].astype(np.int64),D['P'],D['N'],D['T'],D['S'],*f.args(),7); print('焼き',round(time.time()-t0,1),'寄せ',np.percentile(np.abs(X[T>=0]),[50,95,99]).round(2),flush=True)
    ok=T>=0; C=fill(calm(C,T,B,D['P'],D['I'].astype(np.int64)),ok); M=fill(M,ok); np.savez(OUT+f'tex{R}.npz',C=C,M=M); print(round(time.time()-t0,1))
    from PIL import Image
    Image.fromarray(np.concatenate([C[::R//1024,::R//1024],M[::R//1024,::R//1024]],1)).save('/tmp/story/tex.jpg',quality=85)
