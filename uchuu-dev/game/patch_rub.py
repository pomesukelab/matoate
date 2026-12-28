# がれき（part_rub.js）
i=s.index("function addRubble(b){if(b.w<4||b.d<4||!b.h||b.h<5)return;");j=s.index("function damageBuilding(b,dmg){",i);s=s[:i]+s[j:]
r("b.mesh.position.y=b.h/2-(b.h-1.4)*e;","b.mesh.position.y=b.h/2-(Math.max(b.h,b.top||0)+.2)*e;if(b.rubble)ruGrow(b,p);")   # 前は 1.4m だけ残して消していた。地面の下まで沈めて、がれきと入れかえる
i=s.index("function spawnDebris(b){");j=s.index("// a static heap of broken slabs",i);s=s[:i]+s[j:]
i=s.index("function chunkGeo(){");j=s.index("const debrisMesh=inst(chunkGeo(),concMat(),MAXD);",i);s=s[:i]+open('part_rub.js',encoding='utf-8').read()+s[j:]
r("const debrisMesh=inst(chunkGeo(),concMat(),MAXD);","const debrisMesh=inst(ruChunk(),RUI,MAXD);")
r("const rebarMesh=inst(new THREE.CylinderGeometry(.035,.035,1,5),","const rebarMesh=inst(ruBars(),")
r("const b=new CANNON.Body({mass:Math.max(.5,sx*sy*sz*.35)});b.addShape(new CANNON.Box(CV(sx/2,sy/2,sz/2)));\n  b.position.set(x,y,z);","const b=new CANNON.Body({mass:Math.max(.5,sx*sy*sz*.35)});b.addShape(new CANNON.Box(CV(sx/2,Math.max(sy,.12)/2,Math.max(sz,.12)/2)));\n  b.position.set(x,y,z);")
r("life:rand(38,50),mass:b.mass,rb:null};","life:rand(38,50),mass:b.mass,rb:null};if(plain>1)d.col.r=Math.min(d.col.r,3.9)+4*plain;")   # plain：絵の番号（part_rub.js）
i=s.index("// a static heap of broken slabs and wall pieces left on the footprint after a collapse");j=s.index("function clearDebris(){",i);s=s[:i]+s[j:]
# VR：崩れる前に計算式を用意しておく
r("if(!RUBM){RUBM=concMat().clone();RUBM.vertexColors=true;RUBM.color=new THREE.Color(1,1,1);}vrRub(RUBM,true);debrisMesh.material=vrRub(debrisMesh.material.clone(),false);const m=new THREE.Mesh(q,RUBM);m.frustumCulled=false;","ruProto();const m=new THREE.Mesh(q,RUM),md=new THREE.Mesh(q,RUD);m.frustumCulled=md.frustumCulled=false;g.add(md);")
i=s.index("function vrRub(m,st){");j=s.index("// ================= 2 台をつなぐ通信",i);s=s[:i]+s[j:]
r("if(NXG.on)nxSplat();nxFlush();twMerge();farBuild(type);\n}","if(NXG.on)nxSplat();nxFlush();twMerge();farBuild(type);ruWarm();\n}")
