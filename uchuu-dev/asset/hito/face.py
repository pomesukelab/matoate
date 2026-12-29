# 顔：人ごとに、形（MakeHuman の変形）、肌の絵（そばかす、ひげ、日焼け、まゆ、髪の生えぎわ）、目を作る。python3 face.py 名前… → face_名前.npz、face_名前_c/n/m.png
import sys,os,time,pickle,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import hito as H, rig as R, body as B, mesh as X, wear as WE, low as LW, trimesh
from kit import nrm
from bake_h import raster,fbm,worley,sst,gs,lin,srgb,hexc,samp,_L,fp,f32
from scipy.ndimage import gaussian_filter,map_coordinates
from PIL import Image,ImageDraw
O='/home/claude/hito/'; U0,U1,V0,V1=.6295,.9995,.1305,.8305; CW,CH=758,1434 # MakeHuman の絵（2048）から切り出す範囲
TW,TH=512,1024
def poly(pts,sym=True,blur=6): # 切り出した絵の画素で書いた形 → ぼかした濃さ。y=712 が顔のまん中
    im=Image.new('L',(CW,CH),0); d=ImageDraw.Draw(im); d.polygon(pts,fill=255)
    if sym: d.polygon([(x,1424-y) for x,y in pts],fill=255)
    return gaussian_filter(np.asarray(im)/255.,blur)
BEARD=[(531,712),(529,680),(538,660),(556,652),(566,640),(560,600),(548,556),(520,500),(478,462),(425,446),(372,440),(370,428),(425,430),(480,424),(540,436),(600,470),(660,540),(705,620),(722,712)]
MUST=[(530,712),(527,684),(536,662),(556,650),(560,664),(552,690),(553,712)]
GOAT=[(560,652),(566,640),(600,640),(650,660),(672,712),(597,712),(596,690),(585,668)]
HAIR=[(286,712),(290,640),(298,580),(322,530),(352,500),(372,470),(398,452),(428,447),(430,437),(404,428),(402,392),(420,360),(462,352),(492,330),(520,290),(545,220),(560,140),(566,20),(0,0),(0,712)]
def build(k,save=True):
    t0=time.time(); c=H.WHO[k]; v=H.shape(c); 
    for n,w in c.get('ex',{}).items(): # ふだんの表情（少しだけ）
        r=max(c['race'],key=c['race'].get); i,d=H.tg(f'expression/units/{r}/{n}') if H.has(f'expression/units/{r}/{n}') else H.tg(f'expression/units/caucasian/{n}'); v[i]+=d*w
    Q=WE.poses(2)[-1]; sc=1.07*c.get('hs',1.); B._W=None; P,W,M,pw=B.fit(v,Q,1.07)
    F=H.FV; FU=H.FU; cen=P[F].mean(1); u=H.UV[FU].mean(1); main=(H.GR==0)&(u[:,0]>.641)&(u[:,1]>.149)&(u[:,1]<.818)&(cen[:,1]>1.44); arm=W[F][:,:,[R.IX[q+s] for q in('upperarm_','lowerarm_','hand_') for s in 'lr']].sum(2).mean(1); neck=(H.GR==0)&(u[:,1]>.853)&(u[:,1]<.975)&(u[:,0]>.23)&(u[:,0]<.53)&(cen[:,1]>1.44)&(arm<.05); sock=(H.GR==0)&(u[:,0]<.152)&(u[:,1]>.546)&(u[:,1]<.634)&(cen[:,1]>1.5)
    # ---- 細かい形：1 段なめらかにする
    Fh=F[main]; FUh=FU[main]; vv,Fh=X.used(Fh); uu,FUh=X.used(FUh); import uvs as UV_; Fh,S1=X.cc(Fh,len(vv)); FUh,Su=UV_.lin(FUh,len(uu)); Ph=S1@P[vv]; UVh=Su@H.UV[uu]; Nh=X.vnorm(Ph,Fh); T=X.tri(Fh); TU=X.tri(FUh); px=(UVh-[U0,V0])/[U1-U0,V1-V0]; px[:,1]=1-px[:,1]
    tri,bc=raster(px[TU].astype(np.float32),CW,CH); ii=np.nonzero(tri>=0)[0]; tt=tri[ii]; b=np.c_[1-bc[ii].sum(1),bc[ii]].astype(float); Vh=T[tt]; it=lambda a:(a[Vh]*b[:,:,None]).sum(1); p=it(Ph); nn=nrm(it(Nh)); full=lambda a,fill=0.:(lambda z:(z.__setitem__(ii,a),z.reshape((CH,CW)+a.shape[1:]))[1])(np.full((CW*CH,)+a.shape[1:],fill,float))
    yy,xx=np.mgrid[0:CH,0:CW]; im=np.asarray(Image.open(H.D+'skins/textures/'+c['skin']+'.png').convert('RGB'))/255.; N0=im.shape[0]; X0=int(round(U0*N0)); Y0=int(round((1-V1)*N0)); sk=lin(im[Y0:Y0+CH,X0:X0+CW]); 
    # ---- 肌：色あい、日焼け、むら、毛穴
    Lm=sk@[.25,.6,.15]; base=gaussian_filter(Lm,14)[...,None]; det=sk/np.maximum(.02,gaussian_filter(sk,(14,14,0))); tone=lin(np.array(c['tone'])/255.); mean=lin(np.array([226,178,146])/255.); sk=sk*(tone/mean); P3=full(p); q=P3.reshape(-1,3)
    n1=(fbm(q,34,4,11)-.5).reshape(CH,CW); n2=(fbm(q,150,3,12)-.5).reshape(CH,CW); w1,_=worley(q,900,5); por=np.clip(.55-w1,0,1).reshape(CH,CW); 
    G=lambda x,y,a,b:np.exp(-(((xx-x)/a)**2+((np.abs(yy-712)-abs(y))/b)**2)); red=.9*G(505,0,34,26)+.55*G(505,95,55,45)+.5*G(445,290,30,24); sk=sk*(1+.10*n1+.10*n2)[...,None]; sk=sk*(1+red[...,None]*np.array([.10,-.09,-.10])*c.get('ruddy',1.)); sun=np.clip(full(nn)[...,1]*.5+.35,0,1); sk=sk*(1-.10*sun[...,None]*[.6,1.,1.2]*c.get('tan',1.)); sk=sk*(1-.09*por[...,None])
    ub=G(447,72,13,34); sk=sk*(1-c.get('bag',.12)*ub[...,None]*[.8,1.,.9]); H_=np.zeros((CH,CW)); H_-=.00020*por; H_+=.00010*n2
    # しわ：額、まゆの間、目じり、ほうれい線
    ag=c.get('wr',0.); 
    if ag:
        for x,amp in((318,1.),(338,1.),(358,.8)): d_=np.abs(xx-x-5*np.cos((yy-712)/60.)-3*n1*6); H_-=ag*.0007*amp*np.exp(-(d_/3.2)**2)*np.exp(-((yy-712)/95.)**4); sk*=(1-.16*ag*amp*np.exp(-(d_/3.)**2)*np.exp(-((yy-712)/95.)**4))[...,None]
        for y in(11,): d_=np.abs(np.abs(yy-712)-y-(xx-405)*.05); w_=np.exp(-((xx-398)/16.)**2); H_-=ag*.0008*np.exp(-(d_/2.4)**2)*w_; sk*=(1-.20*ag*np.exp(-(d_/2.4)**2)*w_)[...,None]
        for a_ in(-.35,0,.35): d_=np.abs((xx-430)-a_*(np.abs(yy-712)-105)); w_=np.exp(-((np.abs(yy-712)-122)/15.)**2); H_-=ag*.0005*np.exp(-(d_/1.8)**2)*w_; sk*=(1-.14*ag*np.exp(-(d_/1.8)**2)*w_)[...,None]
    # くちびる
    lip=np.exp(-(((xx-573)/15.)**2+((yy-712)/50.)**4)); L_=c.get('lip',[.96,.80,.78]); sk=sk*(1-lip[...,None]*(1-np.array(L_)))
    # ひげ：そった跡、または短いひげ
    hc=lin(np.array(c.get('hair',(30,25,22)))/255.); grain=(fbm(np.stack([xx.ravel()*.55,yy.ravel()*.55,0*xx.ravel()],1),1,2,21)-.5).reshape(CH,CW); gr2=(fbm(np.stack([xx.ravel()*.9,yy.ravel()*.32,0*xx.ravel()],1),1,2,22)-.5).reshape(CH,CW)
    st_=poly(BEARD,blur=11)*(1-np.clip(lip*1.6,0,1)); mu=poly(MUST,blur=5)*(1-np.clip(lip*1.3,0,1)); go=poly(GOAT,blur=9)*(1-np.clip(lip*1.6,0,1)); a=c.get('stub',0.)
    if a: m=np.clip(st_+mu*.6,0,1)*np.clip(.62+1.5*grain,0,1)*a; sk=sk*(1-m[...,None])+(hc*.8+sk*.25)*m[...,None]; 
    a=c.get('beard',0.)
    if a: m=np.clip(np.clip(st_*1.1+mu+go,0,1)*1.9-.55+1.1*gr2,0,1)*a; sk=sk*(1-m[...,None])+hc*(1+.9*gr2)[...,None]*m[...,None]; H_+=m*(.0011+.0022*gr2)
    # 髪：そり上げた横と、えり足
    hm=np.clip(poly(HAIR,blur=5)*2.0-.5+1.3*gr2,0,1)*c.get('side',.92); sk=sk*(1-hm[...,None])+hc*(1+1.0*gr2+.4*n2)[...,None]*hm[...,None]; H_+=hm*(.0008+.0020*gr2)
    # まゆ：MakeHuman のまゆの板を、肌へ写す
    bp,bf,bu,bfu=H.clo(f'eyebrows/{c["brow"]}/{c["brow"]}',P/.1); bp=bp*.1; bf,bfu=H.tris(bf,bfu); ms=trimesh.Trimesh(bp,bf,process=False); r_=np.nonzero((np.abs(p[:,1]-(pw['Head'][1]+.062))<.05)&(p[:,2]>.05))[0]; o=p[r_]+nn[r_]*.012; l,i,tf=ms.ray.intersects_location(o,-nn[r_],multiple_hits=False); ok=np.linalg.norm(l-o[i],axis=1)<.03; l,i,tf=l[ok],i[ok],tf[ok]; w=np.nan_to_num(trimesh.triangles.points_to_barycentric(bp[bf[tf]],l),nan=.33); st=(bu[bfu[tf]]*w[:,:,None]).sum(1); bi=np.asarray(Image.open(H.D+f'eyebrows/{c["brow"]}/{c["brow"]}.png').convert('RGBA'))/255.; s4=samp(bi,st[:,0],st[:,1]); al=np.zeros(CW*CH); al[ii[r_[i]]]=s4[:,3]; al=al.reshape(CH,CW); al=np.clip(al*c.get('bs',1.25),0,1); sk=sk*(1-al[...,None])+hc*(1.0+.6*gr2)[...,None]*al[...,None]; H_+=al*.0006
    # まつ毛のきわ：目の玉のすぐ上のまぶたのふちを濃く
    ey={s:P[np.unique(H.FV[H.GR==H.GN.index(f'joint-{s}-eye')])].mean(0) for s in 'lr'}; ep,ef,eu,efu=H.clo('eyes/high-poly/high-poly',P/.1); ep=ep*.1; er={s:np.linalg.norm(ep[ep[:,0]*(1 if s=='l' else -1)>0]-ey[s],axis=1).mean() for s in 'lr'}; dl=np.min([np.linalg.norm(p-ey[s],axis=1)-er[s] for s in 'lr'],0); upl=np.max([(p[:,1]-ey[s][1]) for s in 'lr'],0); ln=np.exp(-np.clip(dl-.0010,0,1)/.0012)*np.where(upl>.0005,1.,.45); ln=full(ln*c.get('lash',.75)); sk=sk*(1-ln[...,None])+lin(np.array([26,18,15])/255.)*ln[...,None]
    # 汚れ
    dt=c.get('dirt',.22)*np.clip((fbm(q,20,4,55).reshape(CH,CW)-.52)*5,0,1); sk=sk*(1-dt[...,None])+lin(np.array([92,74,54])/255.)*dt[...,None]*.8
    rough=.56+.10*n2-.10*G(500,0,60,30)-.06*G(330,0,40,90)+.25*np.clip(hm+al,0,1)-.14*lip+.12*dt; rough=np.clip(rough,.30,.95)
    # ---- 向きの絵の材料：細かい高さ
    dx=np.gradient(H_,axis=1); dy=np.gradient(H_,axis=0)
    np.savez(O+f'face_{k}.npz',P=P,W=W.astype(np.float32),main=main,neck=neck,sock=sock,ey=np.array([ey['l'],ey['r']]),er=np.array([er['l'],er['r']]),v=v); 
    full_=dict(c=sk,r=rough,h=H_,ii=ii,p=p,n=nn); 
    if save: Image.fromarray((srgb(np.clip(sk,0,1))*255).astype(np.uint8)).save(O+f'face_{k}_raw.png'); np.savez(O+f'face_{k}_raw.npz',h=H_.astype(np.float32),r=rough.astype(np.float32))
    print(k,'顔の絵',round(time.time()-t0,1),'目の半径',np.round(er['l'],4)); return full_
if __name__=='__main__':
    for k in sys.argv[1:]: build(k)
