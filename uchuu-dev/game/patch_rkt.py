# ロケットとミサイルの煙と炎（part_rkt.js）をゲームにつなぐ。patch_acid.py のあとに読み込む
r("const du=duDraw()+acDraw();","const du=duDraw()+acDraw()+rkDraw();")
r("    if(r.smoke!==false&&(HQ||RND$()<.5))addFX(SMOKE,r.pos.x,r.pos.y,r.pos.z,rand(-.4,.4),rand(0,.5),rand(-.4,.4),.45,2.6,rand(1.2,1.9),'trail');\n    addFX(GLOW,r.pos.x-r.vel.x*.012,r.pos.y-r.vel.y*.012,r.pos.z-r.vel.z*.012,0,0,0,.9,.25,.07,'ex');\n    sparks.emit(r.pos.x,r.pos.y,r.pos.z,-r.vel.x*.05,-r.vel.y*.05,-r.vel.z*.05,.12,1,.6,.2);\n","")
# 撃った人の前に出ていた、ぼけた煙の玉（的がかくれる）をやめて、砲口の左右へ薄く流す
r("    for(let i=0;i<8;i++)smoke.emit(m.x,m.y,m.z,rand(-2,2)-d0.x*.1,rand(0,2),rand(-2,2)-d0.z*.1,rand(.5,1),.6,.56,.5);\n","    cannonSmoke(m,d0);cannonSmoke(m,d0);\n")
# 巡航ミサイルの煙
r("const n=VR.on?1:2;for(let i=0;i<n;i++){const k=3.9+i*1.1;addFX(SMOKE,q.x-d.x*k,q.y-d.y*k,q.z-d.z*k,rand(-.5,.5),rand(-.3,.5),rand(-.5,.5),1.1,4.2,rand(1.6,2.4),'trail');}","const f=S.rk||(S.rk={pos:new V3(),vel:new V3(),spd:122});f.pos.copy(q).addScaledVector(d,-2.7);f.vel.copy(d).multiplyScalar(122);RKT.x.push([f,3,2.6,.62]);")
