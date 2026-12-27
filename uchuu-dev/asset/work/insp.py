import bpy,sys
bpy.ops.wm.read_factory_settings(use_empty=True)
base='/home/claude/valvesoftware/steamvr_unity_plugin/Assets/SteamVR/'
for f in ['Models/vr_glove_right_model_slim.fbx','InteractionSystem/Samples/Grenade/Grenade.fbx']:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    try:
        bpy.ops.wm.fbx_import(filepath=base+f)
    except Exception as e:
        print('new importer',e); bpy.ops.import_scene.fbx(filepath=base+f)
    print('=====',f)
    for o in bpy.data.objects:
        d=o.data; s=''
        if o.type=='MESH':
            d.calc_loop_triangles(); s=f'v{len(d.vertices)} t{len(d.loop_triangles)} uv{[u.name for u in d.uv_layers]} mats{[m.name if m else None for m in d.materials]} vg{len(o.vertex_groups)}'
        if o.type=='ARMATURE': s='bones '+', '.join(b.name for b in d.bones)
        print(o.name,o.type,'parent',o.parent.name if o.parent else None,'dim',tuple(round(x,3) for x in o.dimensions),'scale',tuple(round(x,3) for x in o.scale),s)
