# 車両の下見：python3 pvv.py 出力 見る向き… -- 部品名@x,y,z[,ry]…
import bpy,sys,time,math
from prev import scene,load,cam
from PIL import Image
i=sys.argv.index('--'); out=sys.argv[1]; views=sys.argv[2:i]; items=sys.argv[i+1:]
sc=scene(); sc.cycles.samples=10; sc.cycles.max_bounces=2; cache={}
def part(k): # 名前:部品番号 → その部品だけを、中心を原点へ動かして読む
    import numpy as np,json
    n,p=k.split(':'); d=dict(np.load(f'geo/{n}.npz')); c=json.load(open(f'geo/{n}.json'))['meta'].get('centers',[[0,0,0]]*9)[int(p)]; m=d['part']==int(p); q=np.repeat(m,3); d2=dict(pos=d['pos'][q]-np.array(c,np.float32),nor=d['nor'][q],mat=d['mat'][m],part=d['part'][m],piece=d['piece'][m],edge=d['edge']); np.savez(f'/tmp/_{n}_{p}.npz',**d2); import os; os.makedirs('geo/_t',exist_ok=True); os.replace(f'/tmp/_{n}_{p}.npz',f'geo/_t/{n}_{p}.npz'); return f'_t/{n}_{p}'
def put(k,x=0,y=0,z=0,ry=0):
    if k not in cache: cache[k]=load(part(k) if ':' in k else k)[0]; o=cache[k]
    else: o=bpy.data.objects.new(k,cache[k].data); sc.collection.objects.link(o)
    o.location=(x,-z,y); o.rotation_euler=(0,0,ry); return o
for it in items:
    k,p=it.split('@') if '@' in it else (it,'0,0,0')
    if p.startswith('W'): # W車輪の左右位置,半径,前後位置…：左右の車輪をまとめて置く
        w,r,*Z=[float(q) for q in p[1:].split(',')]; [put(k,s*w,r,z,0 if s>0 else math.pi) for z in Z for s in(1,-1)]
    else: v=[float(q) for q in p.split(',')]; put(k,*v)
pl=bpy.data.meshes.new('g'); pl.from_pydata([(-40,-40,0),(40,-40,0),(40,40,0),(-40,40,0)],[],[(0,1,2,3)]); o=bpy.data.objects.new('g',pl); sc.collection.objects.link(o); m=bpy.data.materials.new('g'); m.use_nodes=True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.22,.21,.20,1); pl.materials.append(m)
V={'fl':((5.2,-6.2,2.6),(0,0,1.0),42),'fr':((-5.2,-6.2,2.6),(0,0,1.0),42),'bl':((5.2,6.2,3.2),(0,0,1.0),42),'br':((-5.2,6.2,3.2),(0,0,1.0),42),'l':((9.5,0,1.5),(0,0,1.1),46),'r':((-9.5,0,1.5),(0,0,1.1),46),'f':((0,-9,1.6),(0,0,1.1),50),'b':((0,9,1.8),(0,0,1.1),50),'t':((.01,.01,11),(0,0,0),46)}
W,H=760,480; ims=[]
for v in views:
    if '/' in v: a,b,l=v.split('/'); L=(tuple(map(float,a.split(','))),tuple(map(float,b.split(','))),float(l))
    else: L=V[v]
    cam(*L); sc.render.resolution_x,sc.render.resolution_y=W,H; sc.render.filepath='/tmp/pv.png'; bpy.ops.render.render(write_still=True); ims.append(Image.open('/tmp/pv.png').convert('RGB'))
c=2 if len(ims)>1 else 1; S=Image.new('RGB',(W*c,H*((len(ims)+c-1)//c)))
for n,im in enumerate(ims): S.paste(im,((n%c)*W,(n//c)*H))
S.save(out,quality=90)
