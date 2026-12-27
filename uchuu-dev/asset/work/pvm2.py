import bpy,sys,time
from prev import scene,load,cam
sc=scene(); sc.cycles.samples=12
a,_=load('TKT'); b,_=load('TKM'); b.location=(0,0,2.22); b.rotation_euler=(0,0,1.2)
c,_=load('TKM'); c.location=(-.80,.86,2.22); c.scale=(.75,.75,.75); c.rotation_euler=(0,0,float(sys.argv[2]) if len(sys.argv)>2 else -.35)
V={'eye':((.05,-.02,3.10),(-.80,.95,2.50),62,1000,800),'side':((-2.9,1.4,3.4),(-.5,.5,2.4),40,1100,700),'top':((-.4,.3,5.6),(-.4,.301,2.2),42,900,800)}
for v in sys.argv[1].split(','):
    L=V[v]; cam(L[0],L[1],L[2]); sc.render.resolution_x,sc.render.resolution_y=L[3],L[4]; sc.render.filepath=f'/tmp/mg2_{v}.png'; t=time.time(); bpy.ops.render.render(write_still=True); print(v,'%.0fs'%(time.time()-t))
