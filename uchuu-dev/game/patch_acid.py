# 敵が飛ばす物（part_acid.js）をゲームにつなぐ。patch_dust.py のあとに読み込む
r("const globMesh=inst(new THREE.SphereGeometry(.38,7,5),new THREE.MeshBasicMaterial({color:0xffffff}),MAXG);\n","")
i=s.index("  let gi=0;\n  for(const g of globs){");j=s.index("globMesh.instanceColor.needsUpdate=true;\n",i);assert j-i<1300;s=s[:i]+s[j+len("globMesh.instanceColor.needsUpdate=true;\n"):]
r("const du=duDraw();if(!n&&!q&&!du)return;","const du=duDraw()+acDraw();if(!n&&!q&&!du)return;")
r("if(g.needle)for(let k=0;k<4;k++)sparks.emit(g.pos.x,g.pos.y,g.pos.z,rand(-3,3),rand(1,3),rand(-3,3),rand(.1,.25),1,.8,.3);\n      else{for(let k=0;k<7;k++)goo.emit(g.pos.x,g.pos.y+.2,g.pos.z,rand(-3,3),rand(1,4),rand(-3,3),rand(.3,.6),.7,1,.25);if(splashT<=0)","acHit(g);if(!g.needle){if(splashT<=0)")
r("  sfx.spit();\n}","  acSpit(src,globs[globs.length-1].vel,big);sfx.spit();\n}")
r("playAt('shing',new V3(+e[2],+e[3],+e[4]),{gain:.7,ref:20});else sfx.spit();}","playAt('shing',new V3(+e[2],+e[3],+e[4]),{gain:.7,ref:20});else{const g=globs[globs.length-1];if(!g.shell)acSpit(g.pos,g.vel,g.big);sfx.spit();}}")
r("for(let k=0;k<10;k++)goo.emit(x,e.pos.y+.5,z,rand(-5,5),rand(5,12),rand(-5,5),rand(.6,1.1),.32,.24,.16);}","acDig(x,z);}")
# 使わなくなった、丸い点の集まり
r("const goo=new PSys(900,{size:.85,grav:24,drag:.8});\n","")
r("goo.update(dt);","");r("goo.clear();","")
