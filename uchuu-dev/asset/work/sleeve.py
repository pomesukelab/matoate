# 袖：腕の形をした芯にかぶせた布を、ひじを曲げながら計算して本物のしわを作る
# 手の座標（x=左+（手のひら側）, y=上+（親指側）, z=前+（指先））。手首=0、ひじ=z -LF
import bpy,bmesh,math,numpy as np,time,sys
from mathutils import Vector,Matrix,Euler
LF=.262; LU=.285; NU=96; NV=300; BEND=math.radians(78)
def rad(s):  # 芯の太さ（手首からの距離 s[m] で）
    k=[(-.03,.0230,.0300),(.0,.0235,.0305),(.05,.0285,.0330),(.11,.0375,.0385),(.17,.0420,.0415),(.23,.0410,.0420),(.262,.0410,.0430),(.31,.0420,.0435),(.38,.0460,.0470),(.47,.0480,.0500),(.60,.0480,.0510)]
    s=np.clip(s,-.03,.60); a=np.array(k); return np.interp(s,a[:,0],a[:,1]),np.interp(s,a[:,0],a[:,2])
def tube(nu,nv,s0,s1,off,surplus=0):
    V=[];F=[]
    for j in range(nv):
        s=s0+(s1-s0)*j/(nv-1); rx,ry=rad(np.array(s)); rx=float(rx)+(off(s) if callable(off) else off); ry=float(ry)+(off(s) if callable(off) else off)
        for i in range(nu): a=2*math.pi*i/nu; V.append((math.cos(a)*rx,math.sin(a)*ry,-s))
    for j in range(nv-1):
        for i in range(nu): V0=j*nu+i;V1=j*nu+(i+1)%nu; F.append((V0,V1,V1+nu,V0+nu))
    return V,F
def mk(name,V,F): me=bpy.data.meshes.new(name); me.from_pydata([(x,-z,y) for x,y,z in V],[],F); me.update(); o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); return o
def main():
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; T=time.time()
    core=mk('core',*tube(48,90,-.035,.60,0)); 
    loose=lambda s: .0045+.0075*min(1,max(0,(s-.02)/.10))+.0035*min(1,max(0,(s-.30)/.1))
    sl=mk('sleeve',*tube(NU,NV,-.004,LF+LU,loose))
    # 骨：前腕と上腕。ひじで曲げる
    arm=bpy.data.armatures.new('a'); ao=bpy.data.objects.new('a',arm); sc.collection.objects.link(ao); bpy.context.view_layer.objects.active=ao; bpy.ops.object.mode_set(mode='EDIT')
    f=arm.edit_bones.new('fore'); f.head=(0,LF,0); f.tail=(0,0,0); u=arm.edit_bones.new('upper'); u.head=(0,LF,0); u.tail=(0,LF+LU,0); bpy.ops.object.mode_set(mode='OBJECT')
    for o,wid in ((core,.030),(sl,.030)):
        g1=o.vertex_groups.new(name='fore'); g2=o.vertex_groups.new(name='upper')
        for v in o.data.vertices:
            t=min(1,max(0,(v.co.y-LF)/wid*.5+.5)); t=t*t*(3-2*t); g1.add([v.index],1-t,'REPLACE'); g2.add([v.index],t,'REPLACE')
        m=o.modifiers.new('arm','ARMATURE'); m.object=ao
    pin=sl.vertex_groups.new(name='pin')
    for v in sl.data.vertices:
        j=v.index//NU; w=1.0 if j<=6 or j>=NV-5 else (.0); 
        if w: pin.add([v.index],w,'REPLACE')
    # 袖口をひじ側へ少し寄せて、布を余らせる
    pb=ao.pose.bones['upper']; pb.rotation_mode='XYZ'
    sl.shape_key_add(name='Basis'); sk=sl.shape_key_add(name='slack')
    for v in sl.data.vertices:
        j=v.index//NU
        if j<=6: sk.data[v.index].co=v.co+Vector((0,.012,0))
        elif j>=NV-5: sk.data[v.index].co=v.co+Vector((0,-.030,0))
    sk.value=0; sk.keyframe_insert('value',frame=1); sk.value=1; sk.keyframe_insert('value',frame=26)
    bpy.context.view_layer.update()
    ax=pb.bone.matrix_local.to_3x3().inverted()@Vector((0,0,1))  # 曲げの軸（手の上下方向）
    for fr,a in ((1,0),(12,0),(52,BEND)): pb.rotation_mode='QUATERNION'; from mathutils import Quaternion; pb.rotation_quaternion=Quaternion(ax,-a); pb.keyframe_insert('rotation_quaternion',frame=fr)
    cm=core.modifiers.new('col','COLLISION'); core.collision.thickness_outer=.0012; core.collision.cloth_friction=9
    c=sl.modifiers.new('cloth','CLOTH'); s=c.settings; s.quality=7; s.mass=.22; s.tension_stiffness=30; s.compression_stiffness=22; s.shear_stiffness=7; s.bending_model='ANGULAR'; s.bending_stiffness=.10; s.tension_damping=6; s.compression_damping=6; s.shear_damping=4; s.bending_damping=.5; s.air_damping=1.5; s.vertex_group_mass='pin'; s.effector_weights.gravity=.35
    cs=c.collision_settings; cs.collision_quality=3; cs.distance_min=.0012; cs.use_self_collision=True; cs.self_distance_min=.0011; c.point_cache.frame_start=1; c.point_cache.frame_end=70
    for fr in range(1,71):
        sc.frame_set(fr)
        if fr%10==0: print('frame',fr,'%.0fs'%(time.time()-T),flush=True)
    dg=bpy.context.evaluated_depsgraph_get(); me=sl.evaluated_get(dg).to_mesh(); V=np.array([v.co for v in me.vertices]); N=np.array([v.normal for v in me.vertices]); q=ao.evaluated_get(dg).pose.bones['upper']; H=np.array(q.head); Tl=np.array(q.tail)
    g=lambda a:np.stack([a[...,0],a[...,2],-a[...,1]],-1)  # Blender → 手の座標
    np.savez('sleeve.npz',V=g(V).reshape(NV,NU,3),N=g(N).reshape(NV,NU,3),elbow=g(H),shoulder=g(Tl)); print('elbow',g(H),'shoulder',g(Tl),'%.0fs'%(time.time()-T))
main()
