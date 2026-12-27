import bpy,sys,time
from prev import scene,load,cam
sc=scene(); sc.cycles.samples=16
a,_=load('TKT'); b,_=load('TKM'); b.location=(0,0,2.22)
if len(sys.argv)>2: b.rotation_euler=(0,0,float(sys.argv[2]))
V={'eye':((0,.04,3.05),(0,-1.1,2.55),20,900,900),'left':((1.5,-.9,3.0),(.0,-.95,2.60),42,1100,620),'right':((-1.3,.05,3.1),(-.02,-.75,2.62),38,1100,620),'back':((.05,.35,2.95),(0,-.6,2.60),35,900,700),'top':((0,-.5,6.2),(0,-.501,2.2),60,900,700),'far':((3.2,-4.2,3.9),(0,-.3,2.3),42,1100,620)}
for v in sys.argv[1].split(','):
    L=V[v]; cam(L[0],L[1],L[2]); sc.render.resolution_x,sc.render.resolution_y=L[3],L[4]; sc.render.filepath=f'/tmp/mg_{v}.png'; t=time.time(); bpy.ops.render.render(write_still=True); print(v,'%.0fs'%(time.time()-t))
