# 太陽が雲に隠れない配置（乱数の種）を探す
import subprocess,sys,numpy as np,math
name,args,sun,rng=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]); W,H=256,40; s=np.array([float(v) for v in sun.split()]); el=math.asin(s[1]); az=math.atan2(s[0],s[2]); best=[]
Y,X=np.mgrid[0:H,0:W]; ph=(math.pi/2)*(1-(Y+.5)/H)**1.5; th=((X+.5)/W-.5)*2*math.pi; d=np.stack([np.sin(th)*np.cos(ph),np.sin(ph),np.cos(th)*np.cos(ph)],-1)@s; near=d>math.cos(math.radians(9)); ring=(d>math.cos(math.radians(40)))&~near; w=np.cos(ph)*(1-(Y+.5)/H)**.5
for k in range(rng):
    subprocess.run(['./cloud',str(W),str(H),*args.split(),*sun.split(),str(k*7),f'/tmp/p_{name}.raw'],stderr=subprocess.DEVNULL); a=np.fromfile(f'/tmp/p_{name}.raw',np.float32).reshape(H,W,3)[...,2]; best.append((a[near].mean()*3+abs((a*w).sum()/w.sum()-float(sys.argv[5]))-.25*a[ring].mean(),k*7,round(float(a[near].mean()),3),round(float((a*w).sum()/w.sum()),3)))
best.sort(); print(name,best[:4])
