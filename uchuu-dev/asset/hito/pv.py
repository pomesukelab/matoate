# 下見：作った形を Blender（Cycles）で撮る。python3 pv.py 出力.jpg "角度,高さ,距離,見る高さ,焦点" … -- 部品.npz[:r,g,b] …
import sys,os,time,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy,prevface as PF; from mathutils import Vector; from PIL import Image
def load(f): d=np.load(f,allow_pickle=True); return d['P'],d['F']
def shots(out,cams,parts,px=(420,640),spp=12,cols=None):
    sc=PF.scene(px,spp); sc.cycles.max_bounces=2
    for name,P,F,col,sub,ro in parts:
        me=bpy.data.meshes.new(name); me.from_pydata(np.stack([P[:,0],-P[:,2],P[:,1]],1).tolist(),[],[list(dict.fromkeys(f)) for f in np.asarray(F).tolist()]); me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool)); me.materials.append(PF.mat(name,col=col,rough=ro)); o=bpy.data.objects.new(name,me); sc.collection.objects.link(o)
        if sub: q=o.modifiers.new('s','SUBSURF'); q.levels=q.render_levels=sub
    g=bpy.data.meshes.new('g'); g.from_pydata([(-4,-4,0),(4,-4,0),(4,4,0),(-4,4,0)],[],[(0,1,2,3)]); g.materials.append(PF.mat('g',col=(.3,.3,.3),rough=.9)); sc.collection.objects.link(bpy.data.objects.new('g',g)); I=[]
    for k,c in enumerate(cams):
        an,el,di,hy,fo=c; t=Vector((0,0,hy)); PF.cam(t+Vector((np.sin(an)*np.cos(el)*di,-np.cos(an)*np.cos(el)*di,np.sin(el)*di)),t,fo); sc.render.filepath=f'/tmp/pv{os.getpid()}.png'; bpy.ops.render.render(write_still=True); I.append(Image.open(sc.render.filepath).convert('RGB'))
    n=cols or len(I); W=Image.new('RGB',(px[0]*n,px[1]*((len(I)+n-1)//n))); [W.paste(m,((k%n)*px[0],(k//n)*px[1])) for k,m in enumerate(I)]; W.save(out,quality=90)
if __name__=='__main__':
    a=sys.argv[2:]; i=a.index('--'); cams=[tuple(float(x) for x in c.split(',')) for c in a[:i]]; pr=[]
    for q in a[i+1:]:
        f,_,o=q.partition(':'); c=[float(x) for x in o.split(',')] if o else [.2,.23,.14]; P,F=load(f); pr.append((os.path.basename(f),P,F,c[:3],int(os.environ.get('SUB','0')),.85))
    shots(sys.argv[1],cams,pr,spp=int(os.environ.get('SPP','12')),px=tuple(int(x) for x in os.environ.get('PX','420,640').split(',')))
