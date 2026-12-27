import bpy,numpy as np,sys,math,time
from mathutils import Vector
from gunlib import MATS
COL=dict(dark=(.045,.046,.05,.5,.5),steel=(.16,.16,.17,.35,.9),grip=(.03,.031,.033,.75,0),accent=(.11,.12,.075,.55,0),rubber=(.018,.018,.018,.9,0),brass=(.7,.45,.15,.3,1),shell=(.3,.02,.015,.4,0),warn=(.7,.4,.02,.5,0),olive=(.1,.11,.05,.6,0),tan=(.33,.25,.15,.6,0),ceram=(.6,.58,.52,.35,0),copper=(.6,.28,.15,.3,1),glow=(.3,.6,1,.3,0),hot=(1,.3,.05,.4,0),black=(.004,.004,.004,.9,0),wood=(.17,.07,.03,.45,0),case=(.3,.26,.22,.35,.9),glass=(.2,.3,.3,.02,0),lens=(.01,.02,.04,.03,.6),red=(.4,.02,.02,.4,0),alu=(.6,.6,.6,.35,1))
def scene():
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=24; sc.cycles.use_denoising=True; sc.cycles.max_bounces=4; sc.view_settings.view_transform='AgX'
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; n=w.node_tree.nodes; bg=n.get('Background') or n.new('ShaderNodeBackground'); bg.inputs[0].default_value=(.55,.68,.9,1); bg.inputs[1].default_value=.9
    l=bpy.data.lights.new('s','SUN'); l.energy=4; l.angle=.02; o=bpy.data.objects.new('s',l); o.rotation_euler=(.7,.5,.3); sc.collection.objects.link(o); return sc
def load(k):
    d=np.load(f'geo/{k}.npz'); P=d['pos']; n=len(P)//3; me=bpy.data.meshes.new(k); Q=np.stack([P[:,0],-P[:,2],P[:,1]],1)  # z前→-y、y上→z
    me.from_pydata(Q.tolist(),[],np.arange(n*3).reshape(-1,3).tolist())
    for m in MATS:
        c=COL[m]; mt=bpy.data.materials.new(m); mt.use_nodes=True; b=mt.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c[:3],1); b.inputs['Roughness'].default_value=c[3]; b.inputs['Metallic'].default_value=c[4]
        if m in('glow','hot'): b.inputs['Emission Color'].default_value=(*c[:3],1); b.inputs['Emission Strength'].default_value=2
        if m=='glass': b.inputs['Alpha'].default_value=.15
        me.materials.append(mt)
    me.polygons.foreach_set('material_index',d['mat'].astype(np.int32)); N=d['nor']; N=np.stack([N[:,0],-N[:,2],N[:,1]],1); me.polygons.foreach_set('use_smooth',np.ones(n,bool)); me.normals_split_custom_set(N.tolist()); o=bpy.data.objects.new(k,me); bpy.context.scene.collection.objects.link(o); return o,Q
def cam(loc,tgt,lens=50):
    c=bpy.data.cameras.new('c'); c.lens=lens; c.clip_start=.01; o=bpy.data.objects.new('c',c); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera=o; return o
if __name__=='__main__':
    ks=sys.argv[2:]; mode=sys.argv[1]
    for k in ks:
        t=time.time(); sc=scene(); o,Q=load(k); mid=(Q.min(0)+Q.max(0))/2; L=(Q.max(0)-Q.min(0)).max()
        V={'fp':((.02,.33,.24),(.0,-.25,.05),24),'left':((mid[0]+L*1.55,mid[1],mid[2]+.06),mid,46),'right':((mid[0]-L*1.55,mid[1],mid[2]+.10),mid,46),'q':((mid[0]+L*.75,mid[1]+L*.95,mid[2]+L*.45),mid,46)}
        for v in mode.split(','):
            cam(*V[v]); sc.render.resolution_x,sc.render.resolution_y=(900,700) if v=='fp' else (1100,480); sc.render.filepath=f'/home/claude/asset/work/pv_{k}_{v}.png'; bpy.ops.render.render(write_still=True)
        print(k,'%.1fs'%(time.time()-t))
