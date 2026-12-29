# 人の体と顔の元の形：MakeHuman の人体（CC0）を、人ごとの数字で変形する。
# 元のデータ（250MB）はここには入れていない。README.md の手順で /tmp/mh に取り出してから使う
import numpy as np,json,os
D=os.environ.get('MHD','/tmp/mh/deb/x/usr/share/makehuman/data/')
_b=np.load(D+'3dobjs/base.npz'); CO=_b['coord'].astype(np.float64); UV=_b['texco'].astype(np.float64); FV=_b['fvert'].astype(np.int64); FU=_b['fuvs'].astype(np.int64); GR=_b['group'].astype(np.int64)
_s=_b['fgstr'].tobytes(); _i=list(_b['fgidx'])+[len(_s)]; GN=[_s[_i[k]:_i[k+1]].strip(b'\0').decode() for k in range(len(_i)-1)]
_t=None
def tg(name):
    global _t
    if _t is None: _t=np.load(D+'targets.npz')
    k='targets/'+name
    return _t[k+'.index'].astype(np.int64),_t[k+'.vector'].astype(np.float64)*1e-3
def has(name):
    global _t
    if _t is None: _t=np.load(D+'targets.npz')
    return 'targets/'+name+'.index' in _t.files
def tri(v): a=max(0,v*2-1); b=max(0,1-v*2); return {'max':a,'min':b,'average':1-a-b}
# c：race={asian,caucasian,african}、sex（1=男）、age（.5=25 歳、1=90 歳）、mus、wei、hei、pro（0〜1）、t={細かい変形の名前:強さ}（左右のある物は l-/r- を書かない）
def shape(c):
    v=CO.copy()
    def add(n,w):
        if abs(w)<1e-4: return
        i,d=tg(n); v[i]+=d*w
    G={'male':c['sex'],'female':1-c['sex']}; o=max(0,c['age']*2-1); A={'old':o,'young':1-o}; M=tri(c['mus']); W=tri(c['wei']); H=tri(c.get('hei',.5)); p=c.get('pro',.8); PR={'ideal':max(0,p*2-1),'uncommon':max(0,1-p*2)}
    for g,wg in G.items():
        for a,wa in A.items():
            for r,wr in c['race'].items(): add(f'macrodetails/{r}-{g}-{a}',wg*wa*wr)
            for m,wm in M.items():
                for w,ww in W.items():
                    k=wg*wa*wm*ww
                    if k<1e-4: continue
                    add(f'macrodetails/universal-{g}-{a}-{m}muscle-{w}weight',k)
                    for h in ('max','min'):
                        if H[h]>0: add(f'macrodetails/height/{g}-{a}-{m}muscle-{w}weight-{h}height',k*H[h])
                    for q in ('ideal','uncommon'):
                        if PR[q]>0: add(f'macrodetails/proportions/{g}-{a}-{m}muscle-{w}weight-{q}proportions',k*PR[q])
    for n,w in c.get('t',{}).items():
        g,b=n.split('/')
        for q in ([f'{g}/{b}'] if has(f'{g}/{b}') else [f'{g}/l-{b}',f'{g}/r-{b}']): add(q,w)
    return v
def unit(race,name): return f'expression/units/{race}/{name}'
# 服や目など：体の面に付いた点として書かれた部品（.mhclo）を、変形したあとの体に合わせる
def clo(path,v):
    L=open(D+path+'.mhclo').read().split('\n'); sc=[None]*3; I=[];W=[];O=[]; on=False
    for l in L:
        s=l.split()
        if not s: continue
        if s[0] in('x_scale','y_scale','z_scale'): sc['xyz'.index(s[0][0])]=(int(s[1]),int(s[2]),float(s[3])); on=False
        elif s[0]=='verts' or l.startswith('# Verts'): on=True
        elif on:
            if s[0]=='delete_verts': on=False
            if not s[0].isdigit(): continue
            if len(s)==1: I.append([int(s[0])]*3); W.append([1,0,0]); O.append([0,0,0])
            else: I.append([int(x) for x in s[:3]]); W.append([float(x) for x in s[3:6]]); O.append([float(x) for x in s[6:9]] if len(s)>=9 else [0,0,0])
    I=np.array(I);W=np.array(W);O=np.array(O); S=np.array([abs(v[q[0],k]-v[q[1],k])/q[2] if q else 1. for k,q in enumerate(sc)])
    P=(v[I]*W[:,:,None]).sum(1)+O*S
    m=np.load(D+path+'.npz'); return P,m['fvert'].astype(np.int64),m['texco'].astype(np.float64),m['fuvs'].astype(np.int64)
def joint(v,n): g=GN.index('joint-'+n); return v[np.unique(FV[GR==g])].mean(0)
def tris(F,U,sel=None):
    if sel is not None: F,U=F[sel],U[sel]
    q=F.shape[1]==4
    if not q: return F,U
    a=np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]]); b=np.concatenate([U[:,[0,1,2]],U[:,[0,2,3]]]); k=(a[:,0]!=a[:,1])&(a[:,1]!=a[:,2])&(a[:,0]!=a[:,2]); return a[k],b[k]
# ---- 登場人物。mk マスクの色（sRGB）、gl=1 色の濃いめがね。tone 肌の色（sRGB）、stub そった跡、beard 短いひげ、wr しわ、ex ふだんの表情
WHO={
 'saeki':dict(ja='佐伯',mk=(74,78,56),gl=('slim',(17,18,20),(26,26,25)),race={'asian':.86,'caucasian':.14},sex=1,age=.62,mus=.70,wei=.52,hei=.55,pro=.7,skin='middleage_lightskinned_male_diffuse2',eye='brown',brow='eyebrow009',tone=(196,146,112),stub=.42,wr=.9,bag=.20,hair=(34,31,30),bs=1.35,ruddy=1.1,
    t={'chin/chin-width-incr':.35,'chin/chin-bones-incr':.55,'cheek/cheek-bones-incr':.45,'eyes/eye-height2-decr':.30,'head/head-rectangular':.40,'nose/nose-scale-horiz-incr':.12,'nose/nose-scale-depth-incr':.25,'head/head-fat-decr':.40,'forehead/forehead-temple-decr':.2,'neck/neck-scale-horiz-incr':.25,'eyebrows/eyebrows-angle-down':.55,'eyebrows/eyebrows-trans-down':.35,'mouth/mouth-lowerlip-volume-decr':.3,'mouth/mouth-upperlip-volume-decr':.35},ex={'eyebrows-left-down':.30,'eyebrows-right-down':.30}),
 'marco':dict(ja='マルコ',mk=(112,96,68),gl=('sport',(29,20,13),(22,22,21)),race={'caucasian':.88,'african':.12},sex=1,age=.56,mus=.82,wei=.60,hei=.68,pro=.7,skin='young_lightskinned_male_diffuse2',eye='brownlight',brow='eyebrow010',tone=(206,152,120),stub=.30,beard=.95,wr=.35,bag=.12,hair=(46,30,22),bs=1.5,ruddy=1.4,
    t={'nose/nose-scale-depth-incr':.30,'nose/nose-hump-incr':.35,'nose/nose-scale-vert-incr':.15,'chin/chin-width-incr':.50,'chin/chin-prominent-incr':.30,'mouth/mouth-scale-horiz-incr':.35,'mouth/mouth-angles-up':.30,'head/head-square':.35,'neck/neck-scale-horiz-incr':.35,'eyebrows/eyebrows-trans-down':.45,'eyes/eye-height2-decr':.15}),
 'azuma':dict(ja='東',mk=(84,90,78),gl=('goggle',(20,24,27),(60,58,44)),race={'asian':.95,'caucasian':.05},sex=1,age=.50,mus=.52,wei=.42,hei=.50,pro=.7,skin='young_lightskinned_male_diffuse',eye='brown',brow='eyebrow001',tone=(212,164,132),stub=.12,wr=0.,bag=.08,hair=(26,22,21),bs=1.7,ruddy=1.2,
    t={'head/head-oval':.3,'eyes/eye-scale-incr':.18,'chin/chin-width-decr':.2,'eyebrows/eyebrows-angle-up':.15,'nose/nose-scale-horiz-decr':.1,'mouth/mouth-upperlip-volume-decr':.2}),
 'lin':dict(ja='リン',mk=(76,80,86),gl=('sport',(17,21,33),(24,24,26)),race={'asian':.88,'caucasian':.12},sex=0,age=.52,mus=.56,wei=.42,hei=.50,pro=.8,skin='young_lightskinned_female_diffuse2',eye='brown',brow='eyebrow004',tone=(216,168,136),stub=0.,wr=0.,bag=.06,hair=(24,20,20),long=1.,vol=.0045,bs=1.5,ruddy=.7,lip=[.98,.66,.66],lash=1.,dirt=.12,
    t={'cheek/cheek-bones-incr':.40,'chin/chin-width-decr':.30,'eyes/eye-corner2-up':.16,'nose/nose-scale-horiz-decr':.2,'head/head-oval':.35,'head/head-fat-decr':.25}),
 # 自分（顔は、うしろ姿とのぞき穴から少し見えるだけ）
 'me':dict(ja='自分',mk=(84,86,80),gl=('sport',(18,19,21),(24,24,23)),race={'asian':.80,'caucasian':.20},sex=1,age=.54,mus=.66,wei=.44,hei=.55,pro=.8,skin='young_lightskinned_male_diffuse2',eye='brown',brow='eyebrow012',tone=(204,154,120),stub=.26,wr=.25,bag=.10,hair=(28,24,22),bs=1.4,ruddy=1.1,
    t={'chin/chin-width-incr':.20,'cheek/cheek-bones-incr':.30,'nose/nose-scale-depth-incr':.20,'nose/nose-hump-incr':.10,'eyebrows/eyebrows-trans-down':.30,'head/head-fat-decr':.30,'eyes/eye-height2-decr':.10}),
 # ほかの分隊と増援
 'g1':dict(ja='隊員 1',mk=(84,80,58),gl=('goggle',(27,20,13),(42,43,37)),race={'asian':.90,'caucasian':.10},sex=1,age=.66,mus=.60,wei=.60,hei=.50,pro=.6,skin='middleage_lightskinned_male_diffuse2',eye='brown',brow='eyebrow010',tone=(190,140,106),stub=.30,mous=.95,wr=.8,bag=.18,hair=(44,41,40),bs=1.5,ruddy=1.2,
    t={'head/head-round':.45,'nose/nose-scale-horiz-incr':.35,'chin/chin-width-incr':.30,'cheek/cheek-volume-incr':.30,'mouth/mouth-scale-horiz-incr':.20,'eyebrows/eyebrows-trans-down':.25}),
 'g2':dict(ja='隊員 2',mk=(74,76,58),gl=('sport',(20,23,20),(22,22,21)),race={'african':.86,'caucasian':.14},sex=1,age=.53,mus=.74,wei=.46,hei=.60,pro=.8,skin='young_darkskinned_male_diffuse',eye='brown',brow='eyebrow012',tone=(128,88,64),stub=.22,wr=.15,bag=.06,hair=(18,15,14),bs=1.2,ruddy=.5,lip=[1.,.90,.88],
    t={'chin/chin-width-incr':.25,'cheek/cheek-bones-incr':.30,'head/head-rectangular':.25,'eyebrows/eyebrows-trans-down':.15}),
 'g3':dict(ja='隊員 3',mk=(100,88,66),gl=('slim',(24,21,19),(26,26,25)),race={'caucasian':.80,'asian':.20},sex=0,age=.54,mus=.58,wei=.46,hei=.55,pro=.8,skin='young_lightskinned_female_diffuse',eye='brownlight',brow='eyebrow001',tone=(212,160,130),stub=0.,wr=.05,bag=.08,hair=(70,46,30),long=1.,vol=.0045,bs=1.3,ruddy=1.0,lip=[.98,.70,.68],lash=.95,dirt=.15,
    t={'cheek/cheek-bones-incr':.25,'chin/chin-prominent-incr':.20,'nose/nose-scale-vert-incr':.10,'eyes/eye-scale-incr':.10,'head/head-rectangular':.20}),
}
