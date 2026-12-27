import bpy,numpy as np
from prev import scene,cam
from PIL import Image
d=np.load('sleeve.npz');V=d['V'];NV,NU=V.shape[:2]; sc=scene(); me=bpy.data.meshes.new('s'); F=[(j*NU+i,j*NU+(i+1)%NU,(j+1)*NU+(i+1)%NU,(j+1)*NU+i) for j in range(NV-1) for i in range(NU)]; P=V.reshape(-1,3); Q=np.stack([P[:,0],-P[:,2],P[:,1]],1); me.from_pydata(Q.tolist(),[],F); me.polygons.foreach_set('use_smooth',np.ones(len(F),bool)); o=bpy.data.objects.new('s',me); sc.collection.objects.link(o); mt=bpy.data.materials.new('m'); mt.use_nodes=True; b=mt.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(.16,.17,.10,1); b.inputs['Roughness'].default_value=.85; me.materials.append(mt)
c=(Q.min(0)+Q.max(0))/2; S=Image.new('RGB',(1500,1000))
for i,dv in enumerate(((0,0,1),(0,0,-1),(1,0,.2),(-1,.2,.2),(.6,-.7,.6),(-.5,.8,.4))):
    dv=np.array(dv,float);dv/=np.linalg.norm(dv); cam(tuple(c+dv*.95+np.array([1e-3,1e-3,0])),tuple(c),46); sc.render.resolution_x=sc.render.resolution_y=500; sc.render.filepath='/tmp/g.png'; bpy.ops.render.render(write_still=True); S.paste(Image.open('/tmp/g.png').convert('RGB'),((i%3)*500,(i//3)*500))
S.save('m.png')
