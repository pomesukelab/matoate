# 顔の下見（Blender の Cycles）。python3 prevface.py 出力.jpg 名前…
import sys,os,numpy as np,math; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy; from mathutils import Vector
import hito as H
from PIL import Image
def scene(px,spp=24):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=spp; sc.cycles.use_denoising=True; sc.cycles.max_bounces=4; sc.view_settings.view_transform='AgX'; sc.render.resolution_x,sc.render.resolution_y=px
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value=(.62,.72,.9,1); bg.inputs[1].default_value=.55
    for rot,e,a in (((.85,.1,.75),3.4,.05),((1.2,0,-2.2),.8,.3)): l=bpy.data.lights.new('s','SUN'); l.energy=e; l.angle=a; o=bpy.data.objects.new('s',l); o.rotation_euler=rot; sc.collection.objects.link(o)
    return sc
def mat(name,tex=None,col=(.5,.5,.5),rough=.5,sss=0,alpha=False,spec=.5):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=rough; b.inputs['Base Color'].default_value=(*col,1); b.inputs['Specular IOR Level'].default_value=spec
    if sss: b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(1,.35,.2); b.inputs['Subsurface Scale'].default_value=.006
    if tex: i=nt.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(tex); nt.links.new(i.outputs[0],b.inputs['Base Color']); 
    if tex and alpha: nt.links.new(i.outputs[1],b.inputs['Alpha'])
    return m
def obj(name,P,F,UVc,FUv,m,sub=0,scale=.1):
    P=np.asarray(P)*scale; me=bpy.data.meshes.new(name); me.from_pydata(np.stack([P[:,0],-P[:,2],P[:,1]],1).tolist(),[],[list(dict.fromkeys(f)) for f in F.tolist()]); ok=[i for i,f in enumerate(F.tolist())]
    ul=me.uv_layers.new(name='u'); k=0
    for i,f in enumerate(F.tolist()):
        s=[]; 
        for a,b in zip(f,FUv[i].tolist()):
            if a not in s: s.append(a); ul.data[k].uv=UVc[b]; k+=1
    me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool)); me.materials.append(m); o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o)
    if sub: q=o.modifiers.new('s','SUBSURF'); q.levels=q.render_levels=sub
    return o
def cam(loc,tgt,lens):
    c=bpy.data.cameras.new('c'); c.lens=lens; c.clip_start=.01; o=bpy.data.objects.new('c',c); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera=o
def head(c):
    v=H.shape(c); ey=(H.joint(v,'l-eye')+H.joint(v,'r-eye'))/2; body=H.GN.index('body'); cen=v[H.FV].mean(1); sel=(H.GR==body)&(cen[:,1]>ey[1]-2.6)&(np.abs(cen[:,0])<2.2)
    obj('head',v,H.FV[sel],H.UV,H.FU[sel],mat('skin',H.D+'skins/textures/'+c['skin']+'.png',rough=.52,sss=.25),1)
    P,F,U,FU=H.clo('eyes/high-poly/high-poly',v); obj('eye',P,F,U,FU,mat('eye',H.D+f'eyes/materials/{c["eye"]}_eye.png',rough=.12,alpha=True),0)
    P,F,U,FU=H.clo(f'eyebrows/{c["brow"]}/{c["brow"]}',v); obj('brow',P,F,U,FU,mat('brow',H.D+f'eyebrows/{c["brow"]}/{c["brow"]}.png',rough=.8,alpha=True),0)
    P,F,U,FU=H.clo('eyelashes/eyelashes02/eyelashes02',v); obj('lash',P,F,U,FU,mat('lash',H.D+'eyelashes/eyelashes02/eyelashes02.png',rough=.8,alpha=True),0)
    return ey*.1
if __name__=='__main__':
    out=sys.argv[1]; rows=[]
    for k in sys.argv[2:]:
        row=[]
        for ang in (0.0,.75):
            sc=scene((440,520)); e=head(H.WHO[k]); t=Vector((e[0],-e[2]+.05,e[1]-.02)); cam(t+Vector((math.sin(ang)*1.0,-math.cos(ang)*1.0,.02)),t,110); sc.render.filepath='/tmp/pf%d.png'%os.getpid()+''; bpy.ops.render.render(write_still=True); row.append(Image.open('/tmp/pf%d.png'%os.getpid()+'').convert('RGB'))
        rows.append(row)
    W=Image.new('RGB',(440*2*min(2,len(rows)),520*((len(rows)+1)//2)))
    for i,r in enumerate(rows):
        for j,m in enumerate(r): W.paste(m,(((i%2)*2+j)*440,(i//2)*520))
    W.save(out,quality=90)
def headW(k,Q,SC=1.07): # 作業用の姿勢に置いた頭と首（肌の絵つき）
    import body as B; c=H.WHO[k]; v=H.shape(c); B._W=None; P,W,M,pw=B.fit(v,Q,SC); body=H.GN.index('body'); cen=P[H.FV].mean(1); arm=W[H.FV][:,:,[B.IX[b+s] for b in('upperarm_','lowerarm_','hand_') for s in 'lr']].sum(2).mean(1); sel=(H.GR==body)&(cen[:,1]>1.42)&(arm<.2)
    obj('head',P,H.FV[sel],H.UV,H.FU[sel],mat('skin',H.D+'skins/textures/'+c['skin']+'.png',rough=.52,sss=.2),1,1.)
    V=P/ .1
    for path,m in (('eyes/high-poly/high-poly',mat('eye',H.D+f'eyes/materials/{c["eye"]}_eye.png',rough=.12,alpha=True)),(f'eyebrows/{c["brow"]}/{c["brow"]}',mat('brow',H.D+f'eyebrows/{c["brow"]}/{c["brow"]}.png',rough=.8,alpha=True)),('eyelashes/eyelashes02/eyelashes02',mat('lash',H.D+'eyelashes/eyelashes02/eyelashes02.png',rough=.8,alpha=True))):
        p,F,U,FU=H.clo(path,V); obj('x',p,F,U,FU,m,0)
