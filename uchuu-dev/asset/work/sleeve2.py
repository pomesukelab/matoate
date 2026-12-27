# 袖（2回目）：最初から曲がった腕にかぶせ、布の丈を 14% 余らせて、しわを寄せる
import bpy,math,numpy as np,time,sys
from mathutils import Vector
LF=.262; LU=.270; NU=88; NV=230; BEND=math.radians(72); RC=.050
S1=LF+LU
def path(s):  # 手首からの道のり s → 位置, 向き（手の座標。ひじで親指側（上）へ曲がる）
    tl=RC*math.tan(BEND/2); a0=LF-tl; La=RC*BEND
    if s<a0: return np.array([0,0,-s]),np.array([0,0,-1.])
    if s<a0+La: t=(s-a0)/RC; return np.array([0,RC*(1-math.cos(t)),-a0-RC*math.sin(t)]),np.array([0,math.sin(t),-math.cos(t)])
    d=np.array([0,math.sin(BEND),-math.cos(BEND)]); return np.array([0,RC*(1-math.cos(BEND)),-a0-RC*math.sin(BEND)])+d*(s-a0-La),d
def interp(k,s): a=np.array(k); return [float(np.interp(s,a[:,0],a[:,i])) for i in range(1,a.shape[1])]
CORE=[(-.03,.0215,.0290),(.0,.0220,.0290),(.06,.0290,.0330),(.12,.0370,.0385),(.18,.0410,.0420),(.24,.0410,.0430),(.30,.0420,.0440),(.38,.0465,.0480),(.60,.0500,.0520)]
CLOTH=[(-.03,.0290,.0360),(.0,.0292,.0362),(.02,.0330,.0385),(.06,.0420,.0445),(.12,.0485,.0500),(.18,.0520,.0535),(.24,.0540,.0560),(.30,.0565,.0585),(.38,.0600,.0620),(.60,.0640,.0660)]
def tube(nu,nv,s0,s1,R,kx=1):
    V=[]
    for j in range(nv):
        s=s0+(s1-s0)*j/(nv-1); p,d=path(s); rx,ry=interp(R,s); u=np.array([0,-d[2],d[1]])  # 断面の上
        for i in range(nu): a=2*math.pi*i/nu; V.append(p+np.array([1,0,0])*math.cos(a)*rx*kx+u*math.sin(a)*ry*kx)
    return np.array(V),[(j*nu+i,(j+1)*nu+i,(j+1)*nu+(i+1)%nu,j*nu+(i+1)%nu) for j in range(nv-1) for i in range(nu)]
B=lambda V:np.stack([V[:,0],-V[:,2],V[:,1]],1); g=lambda a:np.stack([a[...,0],a[...,2],-a[...,1]],-1)
def mk(name,V,F): me=bpy.data.meshes.new(name); me.from_pydata(B(V).tolist(),[],F); me.update(); o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); return o
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; T=time.time(); rng=np.random.default_rng(3)
core=mk('core',*tube(40,70,-.03,S1+.05,CORE)); core.modifiers.new('c','COLLISION'); core.collision.thickness_outer=.001; core.collision.cloth_friction=14
V,F=tube(NU,NV,-.006,S1,CLOTH); V+=rng.normal(size=V.shape)*.0004; sl=mk('sleeve',V,F)
# 休んだ形：まっすぐで、丈が長く、少し太い筒
sl.shape_key_add(name='Basis'); rk=sl.shape_key_add(name='rest'); k=0
for j in range(NV):
    s=-.006+(S1+.006)*j/(NV-1); rx,ry=interp(CLOTH,s); w=min(1,max(0,(s-.02)/.05)); q=1+.045*w
    for i in range(NU): a=2*math.pi*i/NU; rk.data[k].co=(math.cos(a)*rx*q,s*float(sys.argv[2]),math.sin(a)*ry*q); k+=1
rk.value=0
pin=sl.vertex_groups.new(name='pin')
for v in sl.data.vertices:
    j=v.index//NU
    if j<=7: pin.add([v.index],1.0,'REPLACE')
    elif j>=NV-3: pin.add([v.index],1.0,'REPLACE')
c=sl.modifiers.new('cloth','CLOTH'); s=c.settings; s.quality=6; s.mass=.25; s.tension_stiffness=26; s.compression_stiffness=26; s.shear_stiffness=8; s.bending_model='ANGULAR'; s.bending_stiffness=float(sys.argv[3]); s.tension_damping=8; s.compression_damping=8; s.shear_damping=6; s.bending_damping=.6; s.air_damping=2.5; s.vertex_group_mass='pin'; s.effector_weights.gravity=.45; s.rest_shape_key=rk; s.use_pressure=True; s.uniform_pressure_force=float(sys.argv[1])
c.collision_settings.collision_quality=2; c.collision_settings.distance_min=.001; c.collision_settings.use_self_collision=False; c.point_cache.frame_start=1; c.point_cache.frame_end=60
for fr in range(1,49):
    sc.frame_set(fr)
    if fr%12==0:
        dg=bpy.context.evaluated_depsgraph_get(); e=sl.evaluated_get(dg); me=e.to_mesh(); W=np.array([v.co for v in me.vertices]); N=np.array([v.normal for v in me.vertices]); np.savez('sleeve.npz',V=g(W).reshape(NV,NU,3),N=g(N).reshape(NV,NU,3)); e.to_mesh_clear(); print('frame',fr,'%.0fs'%(time.time()-T),flush=True)
