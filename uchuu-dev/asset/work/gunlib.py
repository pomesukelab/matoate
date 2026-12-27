# 銃の形を作る道具。座標：x=左+, y=上+, z=前+（m）。原点＝握りの中心（手のひら）
import bpy, bmesh, math, numpy as np
from mathutils import Vector, Matrix, Euler
MATS = ['dark','steel','grip','accent','rubber','brass','shell','warn','olive','tan','ceram','copper','glow','hot','black','wood','case','glass','lens','red','alu']
MI = {m:i for i,m in enumerate(MATS)}
PARTS = {'body':0,'bolt':1,'trigger':2,'mag':3,'pump':4,'drum':5,'pin':6}

def _obj(bm):
    me = bpy.data.meshes.new('t'); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('t', me); bpy.context.scene.collection.objects.link(o); return o
def _del(o):
    me = o.data; bpy.data.objects.remove(o, do_unlink=True); bpy.data.meshes.remove(me)

def TRS(x=0,y=0,z=0,rx=0,ry=0,rz=0):
    return Matrix.Translation((x,y,z)) @ Euler((rx,ry,rz),'XYZ').to_matrix().to_4x4()

# ---- 元になる形（bmesh を返す） ----
def bm_box(w,h,d):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0); bmesh.ops.scale(bm, vec=(w,h,d), verts=bm.verts); return bm
def bm_prism(pts, a0, a1, plane):  # pts: 2D。plane 'zy' は x 方向に、'xy' は z 方向に、'xz' は y 方向に押し出す
    bm = bmesh.new()
    def P(p,t):
        if plane=='zy': return (t,p[1],p[0])
        if plane=='xy': return (p[0],p[1],t)
        return (p[0],t,p[1])
    A=[bm.verts.new(P(p,a0)) for p in pts]; B=[bm.verts.new(P(p,a1)) for p in pts]; n=len(pts)
    bm.faces.new(A); bm.faces.new(B[::-1])
    for i in range(n): bm.faces.new((A[(i+1)%n],A[i],B[i],B[(i+1)%n]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return bm
def bm_lathe(prof, seg, closed=False):  # prof: [(r,z)...]。closed は断面が輪になっている（筒の肉）
    bm = bmesh.new(); rings=[]
    for r,z in prof:
        if r<=1e-5: rings.append([bm.verts.new((0,0,z))])
        else: rings.append([bm.verts.new((r*math.cos(2*math.pi*k/seg), r*math.sin(2*math.pi*k/seg), z)) for k in range(seg)])
    m=len(prof); rng = range(m) if closed else range(m-1)
    for i in rng:
        a,b=rings[i],rings[(i+1)%m]
        for k in range(seg):
            q=(k+1)%seg
            if len(a)==1 and len(b)==1: continue
            if len(a)==1: bm.faces.new((a[0],b[q],b[k]))
            elif len(b)==1: bm.faces.new((a[k],a[q],b[0]))
            else: bm.faces.new((a[k],a[q],b[q],b[k]))
    if not closed:
        for rr in (rings[0],rings[-1]):
            if len(rr)>1: bm.faces.new(rr)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return bm
def bm_cyl(r0,r1,L,seg): return bm_lathe([(r0,-L/2),(r1,L/2)], seg)
def bm_sweep(path, sect, scale=None, up=(0,1,0), closed=False):  # path: 3D 点列、sect: 断面(2D)
    bm=bmesh.new(); P=[Vector(p) for p in path]; n=len(P); rings=[]; upv=Vector(up)
    for i in range(n):
        t=(P[min(i+1,n-1)]-P[max(i-1,0)]).normalized(); s=upv.cross(t)
        if s.length<1e-4: s=Vector((1,0,0)).cross(t)
        s.normalize(); u=t.cross(s).normalized(); k=scale[i] if scale else 1.0
        rings.append([bm.verts.new(P[i]+s*(c[0]*k)+u*(c[1]*k)) for c in sect])
    m=len(sect)
    for i in range(n-1):
        for k in range(m): bm.faces.new((rings[i][k],rings[i][(k+1)%m],rings[i+1][(k+1)%m],rings[i+1][k]))
    bm.faces.new(rings[0]); bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return bm
def circ(r,n=10): return [(r*math.cos(2*math.pi*k/n), r*math.sin(2*math.pi*k/n)) for k in range(n)]
def rrect(w,h,r,n=4):  # 角の丸い四角
    o=[]
    for cx,cy,a0 in ((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for k in range(n+1): a=math.radians(a0+90*k/n); o.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    return o
def arc(p0,p1,c,n=6):  # 2次ベジェ
    return [((1-t)**2*p0[0]+2*t*(1-t)*c[0]+t*t*p1[0],(1-t)**2*p0[1]+2*t*(1-t)*c[1]+t*t*p1[1]) for t in [i/n for i in range(n+1)]]

class Gun:
    def __init__(s,name,accent):
        s.name=name; s.accent=accent; s.pos=[];s.nor=[];s.mat=[];s.part=[];s.piece=[];s.edge=[];s.np=0;s.decals=[];s.meta={'part':{}}; s.cur='body'
    # 仕上げ：くり抜き→角の丸め→面積で重みづけした法線→三角形
    def add(s,bm,mat,T=None,b=.0007,seg=1,ang=32,cut=None,part=None,th=52,wear=True):
        if cut:
            o=_obj(bm); cs=[]
            for c in cut:
                co=_obj(c); cs.append(co); m=o.modifiers.new('b','BOOLEAN'); m.operation='DIFFERENCE'; m.object=co; m.solver='EXACT'
            dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bm=bmesh.new(); bm.from_mesh(me); bpy.data.meshes.remove(me)
            _del(o); [_del(c) for c in cs]
            bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-6); bmesh.ops.dissolve_degenerate(bm, dist=1e-6, edges=bm.edges)
            bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(1.0), verts=bm.verts, edges=bm.edges)
        if T is not None: bm.transform(T)
        if T is not None and T.determinant()<0: bmesh.ops.reverse_faces(bm, faces=bm.faces)
        bm.normal_update()
        sh=[e for e in bm.edges if len(e.link_faces)==2 and e.calc_face_angle(0)>math.radians(ang)]
        if wear:
            for e in sh:
                if e.calc_face_angle_signed(0)>0: s.edge.append((s.np,*e.verts[0].co,*e.verts[1].co))
        if b and sh:
            try: bmesh.ops.bevel(bm, geom=sh, offset=b, offset_type='OFFSET', segments=seg, profile=.6, affect='EDGES', clamp_overlap=True)
            except Exception as ex: print('bevel',ex)
        bm.normal_update(); lay=bm.loops.layers.float_vector.new('n'); ct=math.cos(math.radians(th))
        for f in bm.faces:
            fn=f.normal
            for l in f.loops:
                n=Vector((0,0,0))
                for g in l.vert.link_faces:
                    if g.normal.dot(fn)>ct: n+=g.normal*g.calc_area()
                l[lay]=n.normalized() if n.length>1e-12 else fn
        bmesh.ops.triangulate(bm, faces=bm.faces, quad_method='BEAUTY', ngon_method='BEAUTY'); lay=bm.loops.layers.float_vector['n']
        pi=PARTS[part or s.cur]; mi=MI[mat]
        for f in bm.faces:
            if f.calc_area()<1e-12: continue
            for l in f.loops: s.pos.append(tuple(l.vert.co)); s.nor.append(tuple(l[lay]))
            s.mat.append(mi); s.part.append(pi); s.piece.append(s.np)
        bm.free(); s.np+=1
    # ---- 部品 ----
    def box(s,w,h,d,x,y,z,mat,b=None,rx=0,ry=0,rz=0,seg=1,cut=None,part=None): s.add(bm_box(w,h,d),mat,TRS(x,y,z,rx,ry,rz),b=min(w,h,d)*.12 if b is None else b,seg=seg,cut=cut,part=part)
    def cz(s,r0,r1,z0,z1,mat,x=0,y=0,seg=20,b=.0006,part=None,cut=None): s.add(bm_cyl(r0,r1,z1-z0,seg),mat,TRS(x,y,(z0+z1)/2),b=b,ang=44 if seg>=9 else 20,part=part,cut=cut)
    def cx(s,r,x0,x1,y,z,mat,seg=16,b=.0004,part=None,r1=None): s.add(bm_cyl(r,r if r1 is None else r1,abs(x1-x0),seg),mat,TRS((x0+x1)/2,y,z,0,math.pi/2 if x1>x0 else -math.pi/2),b=b,ang=44 if seg>=9 else 20,part=part)
    def cy(s,r0,r1,y0,y1,x,z,mat,seg=16,b=.0005,rx=0,rz=0,part=None): s.add(bm_cyl(r0,r1,y1-y0,seg),mat,TRS(x,(y0+y1)/2,z,rx,0,rz)@TRS(0,0,0,-math.pi/2),b=b,ang=44 if seg>=9 else 20,part=part)
    def lathe(s,prof,mat,x=0,y=0,z=0,seg=24,closed=False,b=0,part=None,cut=None,rx=0,ry=0): s.add(bm_lathe(prof,seg,closed),mat,TRS(x,y,z,rx,ry),b=b,ang=40,cut=cut,part=part,th=42)
    def ext(s,pts,w,mat,x=0,y=0,z=0,b=.0012,seg=1,cut=None,part=None,ang=28,rx=0): s.add(bm_prism(pts,-w/2,w/2,'zy'),mat,TRS(x,y,z,rx),b=b,seg=seg,ang=ang,cut=cut,part=part)
    def extz(s,pts,z0,z1,mat,x=0,y=0,b=.0008,seg=1,cut=None,part=None,ang=28): s.add(bm_prism(pts,z0,z1,'xy'),mat,TRS(x,y,0),b=b,seg=seg,ang=ang,cut=cut,part=part)
    def rod(s,a,b_,r0,r1,mat,seg=10,b=0,part=None):
        a=Vector(a);c=Vector(b_);d=c-a;q=d.to_track_quat('Z','Y').to_matrix().to_4x4(); s.add(bm_cyl(r0,r1,d.length,seg),mat,Matrix.Translation((a+c)/2)@q,b=b,ang=50,part=part)
    def pipe(s,path,r,mat,seg=8,part=None): s.add(bm_sweep(path,circ(r,seg)),mat,b=0,ang=60,part=part,wear=False)
    def ball(s,r,x,y,z,mat,sx=1,sy=1,sz=1,u=16,v=10,part=None):
        bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=u,v_segments=v,radius=r); s.add(bm,mat,Matrix.Translation((x,y,z))@Matrix.Diagonal((sx,sy,sz,1)),b=0,ang=80,part=part)
    def torus(s,R,r,mat,x,y,z,seg=24,q=8,rx=0,ry=0,part=None): s.add(bm_lathe([(R+r*math.cos(2*math.pi*k/q),r*math.sin(2*math.pi*k/q)) for k in range(q)],seg,True),mat,TRS(x,y,z,rx,ry),b=0,ang=80,part=part)
    # ねじ・ピン：頭に六角の穴
    def screw(s,r,x,y,z,axis='x',side=1,mat='steel',h=.0012,part=None):
        bm=bm_lathe([(0,0),(r*.5,0),(r*.5,h*.9),(r*.9,h),(r,h*.7),(r,-.001),(0,-.001)][::-1],12)
        T={'x':TRS(x,y,z,0,math.pi/2*side),'y':TRS(x,y,z,-math.pi/2*side),'z':TRS(x,y,z,0,0 if side>0 else math.pi)}[axis]; s.add(bm,mat,T,b=0,ang=40,part=part,th=40)
    # ピカティニーレール（10mm 間隔の歯）
    def rail(s,z0,z1,y,mat='dark',x=0,rz=0,pitch=.010):
        L=z1-z0; T=TRS(x,y,0,0,0,rz)
        s.add(bm_prism([(-.0078,-.001),(.0078,-.001),(.0078,.0032),(-.0078,.0032)],z0,z1,'xy'),mat,T,b=.0003)
        n=int((L+.0052)/pitch)
        for k in range(n):
            a=z0+.0004+k*pitch; s.add(bm_prism([(-.0078,.0014),(.0078,.0014),(.0106,.0040),(.0106,.0049),(.0094,.0060),(-.0094,.0060),(-.0106,.0049),(-.0106,.0040)],a,min(a+.0048,z1),'xy'),mat,T,b=0,ang=20,th=30)
    def decal(s,kind,text,x,y,z,w,h,face,**k): s.decals.append(dict(kind=kind,text=text,x=x,y=y,z=z,w=w,h=h,face=face,**k))
    def out(s,path):
        np.savez_compressed(path,pos=np.array(s.pos,np.float32),nor=np.array(s.nor,np.float32),mat=np.array(s.mat,np.uint8),part=np.array(s.part,np.uint8),piece=np.array(s.piece,np.int32),edge=np.array(s.edge,np.float32))
        import json; json.dump(dict(name=s.name,accent=s.accent,decals=s.decals,meta=s.meta,tris=len(s.mat)),open(path+'.json','w'),ensure_ascii=False)
        return len(s.mat)
