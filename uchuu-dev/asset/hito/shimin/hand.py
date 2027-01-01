import sys,numpy as np,base,rig as R,load as L,view as V
from rig import rot,IX,BP
d=L.load('fuku.bin'); P,N=d['P'][0],d['N'][0]; T=d['L'][0]; W=np.zeros((len(P),65)); np.add.at(W,(np.arange(len(P))[:,None].repeat(4,1),d['j'].astype(int)),d['w']); W/=W.sum(1,keepdims=True)
S=[]
src=open('base.py',encoding='utf-8').read()
for tw in (-.35,-1.0,-1.5,.6,1.2):
    ns={}; exec(compile(src.replace("rot([0,1,0],-g*.35)","rot([0,1,0],g*(%f))"%tw).replace("if __name__=='__main__': run()",""),'b','exec'),ns)
    M=R.pose(ns['workpose']([.11,-.985,.07],.22)); p=R.skin(P,W,M); A=np.einsum('ij,jkl->ikl',W,M)[:,:3,:3]; n=np.einsum('ikl,il->ik',A,N); col=np.tile([.55,.5,.42],(len(P),1))
    for yaw in(0,90): S.append(V.draw(p,n,T,col,yaw=yaw,W=260,H=330,cen=(.25 if yaw==0 else 0,.86,0),span=.62))
V.sheet(S,'hand.jpg',10)
