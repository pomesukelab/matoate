# 雲がどの向きにもほどよくあって、太陽が隠れない「種」を探す：pick2.py 太陽の高さ 狙いの割合 個数 "設定" "設定" …
import subprocess,sys,math,numpy as np
el,tg,N=float(sys.argv[1]),float(sys.argv[2]),int(sys.argv[3]);W,H=256,40;e=math.radians(el);s=np.array([-math.cos(e)*.8944272,math.sin(e),-math.cos(e)*.4472136])
Y,X=np.mgrid[0:H,0:W];ph=(math.pi/2)*(1-(Y+.5)/H)**1.5;th=((X+.5)/W-.5)*2*math.pi;d=np.stack([np.sin(th)*np.cos(ph),np.sin(ph),np.cos(th)*np.cos(ph)],-1)@s
near=d>math.cos(math.radians(6));deg=np.degrees(ph);band=(deg>9)&(deg<46);w=np.cos(ph)*band;sec=(X*12//W)
for a in sys.argv[4:]:
    L=[]
    for k in range(N):
        sd=k*7+3;subprocess.run(['./cloud',str(W),str(H),*a.split(),*map(str,s),str(sd),'/tmp/p2.raw'],stderr=subprocess.DEVNULL);A=np.fromfile('/tmp/p2.raw',np.float32).reshape(H,W,3)[...,2]
        q=np.array([(A*w)[sec==i].sum()/w[sec==i].sum() for i in range(12)]);m=float((A*w).sum()/w.sum());n=float(A[near].mean());top=float(A[deg>55].mean())
        L.append((abs(m-tg)+.7*q.std()+1.2*n+.8*max(0,tg*.35-q.min())+.3*max(0,top-tg),sd,round(m,2),round(float(q.min()),2),round(float(q.max()),2),round(n,2),round(top,2)))
    L.sort();print(a,'→ 点,種,割合,最小の向き,最大の向き,太陽,真上');[print('   ',(round(x[0],3),)+x[1:]) for x in L[:4]]
