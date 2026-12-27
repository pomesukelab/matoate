import bpy,math,numpy as np,sys
from mathutils import Vector,Matrix
from prev import scene,cam
sc=scene(); base='/home/claude/valvesoftware/steamvr_unity_plugin/Assets/SteamVR/Models/'
bpy.ops.wm.fbx_import(filepath=base+'vr_glove_right_model_slim.fbx')
A=bpy.data.objects['Armature'];M=bpy.data.objects['vr_glove_right_slim']
print('A',[list(map(lambda x:round(x,4),r)) for r in A.matrix_world]); print('M',[list(map(lambda x:round(x,4),r)) for r in M.matrix_world])
for b in A.data.bones:
    h=A.matrix_world@b.head_local; t=A.matrix_world@b.tail_local; print(b.name,b.parent.name if b.parent else None,tuple(round(x,4) for x in h),tuple(round(x,4) for x in t))
V=np.array([M.matrix_world@v.co for v in M.data.vertices]); print('min',V.min(0),'max',V.max(0))
m=bpy.data.materials.new('g'); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; ti=nt.nodes.new('ShaderNodeTexImage'); ti.image=bpy.data.images.load(base+'Materials/vr_glove_color.jpg'); nt.links.new(ti.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.6
tn=nt.nodes.new('ShaderNodeTexImage'); tn.image=bpy.data.images.load(base+'Materials/vr_glove_normal.png'); tn.image.colorspace_settings.name='Non-Color'; nm=nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(tn.outputs[0],nm.inputs[1]); nt.links.new(nm.outputs[0],b.inputs['Normal'])
M.data.materials.clear(); M.data.materials.append(m)
c=Vector((V.min(0)+V.max(0))/2)
from PIL import Image
S=Image.new('RGB',(1500,1000)); i=0
for d in ((1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)):
    cam(c+Vector(d)*.5+Vector((0.001,0.001,0)),c,50); sc.render.resolution_x=sc.render.resolution_y=500; sc.render.filepath='/tmp/g.png'; bpy.ops.render.render(write_still=True); S.paste(Image.open('/tmp/g.png').convert('RGB'),((i%3)*500,(i//3)*500)); i+=1
S.save('m.png')
