# 回収ヘリの色と影を焼く（asset/work の道具を使う）。 python3 bake_heli.py 出力の場所
import sys,numpy as np
import bake_air as BA,bake_veh as BV
from bake import ss
from gunlib import MI
from bake_air import text,emblem,stamp,line,every,WHITE,DARK
ORG=(.40,.115,.012); WHITE=tuple(q*.72 for q in WHITE)
def hook(k,D):
    X,N,C,H=D['X'],D['N'],D['C'],D['H']; x,y,z=X[:,0],X[:,1],X[:,2]; ax=np.abs(x); ol=D['mt']==MI['olive']; w=max(.016,D['tx']*1.25); n1,n2=D['n1'],D['n2']; f=ol&(ax<1.45)&(D['pt']==0); L=np.zeros(len(x),np.float32)
    low=ss(.10,-.25,N[:,1]+(n1-.5)*.10)*ol; C[:]=C*(1-low[:,None])+np.array([.092,.106,.110],np.float32)*(.86+.28*n1[:,None])*low[:,None]
    def pl(s,d,a=1): L[s]=np.maximum(L[s],line(d[s],w)*a)
    b=f&(z<-3.0)&(y<3.45); pl(b,every(z,.92,.3)); pl(b&(np.abs(N[:,0])>.3),y-2.75,.7); c=f&(z>1.3)&(y<3.2); pl(c,every(z,.78,.1)); pl(c&(np.abs(N[:,0])>.3),y-1.18,.7); pl(f&(y>3.15),every(z,.62,.2),.8); pl(f&(N[:,1]<-.5),every(ax,.62,.31),.7)
    # 尾の帯：白とだいだい（救助の印）
    t=ol&(ax<.75)&(z<-6.35)&(z>-7.15)&(y<3.4); s=t&(z<-6.45)&(z>-7.05); C[t]=np.array(WHITE)*.62*(.8+.3*n2[t][:,None]); C[s]=np.array(ORG)*(.8+.35*n2[s][:,None])
    q=ol&(ax>1.38)&(ax<1.56)&(np.abs(N[:,0])>.5)&(y>1.50)&(y<1.62); C[q]=np.array(ORG)*(.8+.35*n2[q][:,None]) # 扉の帯
    E=emblem()
    for q in(1,-1):
        v=f&(N[:,0]*q>.35); T=text('宇宙防衛軍'); stamp(D,T,v&(z<-7.2),(-7.35-z)/1.75 if q>0 else (z+9.10)/1.75,(3.08-y)/.30,WHITE); stamp(D,text('回収'),v&(z<-3.6)&(z>-6.3),(-4.05-z)/1.15 if q>0 else (z+5.20)/1.15,(2.92-y)/.55,WHITE); stamp(D,E,v&(z>1.3),(-(z-2.02)*q+.27)/.54,(1.58-y)/.54,WHITE)
        d=ol&(ax>1.38)&(ax<1.5)&(np.abs(N[:,0])>.5)&(z<-1.0); stamp(D,text('K-11'),d&(x*q>0),(-2.62-z)/.62 if q>0 else (z+3.22)/.62,(1.42-y)/.24,WHITE)
        for ez in(-1.9,): s=ol&(x*q>0); r=np.exp(-((ax-1.05)**2+(y-3.42)**2)/.10)*ss(-1.7,-2.3,z)*ss(-4.2,-2.6,z); C[s]*=(1-.7*np.clip(r[s],0,1))[:,None] # 排気のすす
    C*=(1-.55*L)[:,None]; H-=L*.55; D['Ro']+=.1*L
    s=D['mt']==MI['glow']; D['Ro'][s]=.4
    # 機内の赤い灯の明かり（影の絵の青に書く。part_heli.js が色を付ける）
    LP=np.array([0,2.84,.23],np.float32); v=LP-X; d=np.linalg.norm(v,axis=1); q=(ax<1.27)&(y>.90)&(y<3.0)&(z>-2.22)&(z<2.12)&(D['Em']<.5); e=np.maximum(0,(N*v).sum(1)/np.maximum(d,.05))*.85+.15; D['Em'][q]=(.62*e/(1+(d/1.0)**2)*(.35+.65*D['AO']))[q]
BV.CF['HELI']=dict(kind='air',camo=0,sc=.4,paint=('accent','warn'),mat=dict(olive=((.038,.050,.052),.62,.0),accent=((.056,.062,.060),.62,.0),tan=((.046,.049,.046),.90,.0)),fade=(.070,.078,.078),hook=hook)
if __name__=='__main__': BV.run('HELI',2048,sys.argv[1])
