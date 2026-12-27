# 住宅地の家（part_house.js）：前の家（壁の箱と切妻の屋根）の代わりに、9 種類の家を並べる
r("\n/* ---------- Loop ---------- */\n","\n"+open('part_house.js',encoding='utf-8').read()+"\n/* ---------- Loop ---------- */\n")
r("function addHouse(cx,cz,v,yaw,roofI,tint){\n","function addHouse(cx,cz,v,yaw,roofI,tint){return hsAdd(cx,cz,v,yaw,roofI,tint);\n")

# 家の庭（part_yard.js）：区画の横の長さと奥行きを覚えて、家を建てる所で 1 つずつ予定に入れ、街ができたあとにまとめて並べる
r("\n/* ---------- Loop ---------- */\n","\n"+open('part_yard.js',encoding='utf-8').read()+"\n/* ---------- Loop ---------- */\n")
r("addHouse(x,z,v,yaw,RND$()*3|0,new THREE.Color(tv*rand(.94,1.04),tv*rand(.94,1.02),tv*rand(.9,1)));","addHouse(x,z,v,yaw,RND$()*3|0,new THREE.Color(tv*rand(.94,1.04),tv*rand(.94,1.02),tv*rand(.9,1)));{const [gx,gz]=P(lc,edge);gyAdd(gx,gz,yaw,lw/12,Math.abs(mid-edge)/GYD);}")
r("genPlants();genCityEdge();","genPlants();gyDone();genCityEdge();")
# 畑の区画：前は 1 枚の板に絵を貼っていた（近くではぼやける）。形のある畑に替える
r("if(q<.22){const g=new THREE.PlaneGeometry(lw-1.2,Math.abs(mid-edge)-1.4);","if(q<.22){const [gx,gz]=P(lc,edge);gyAdd(gx,gz,yaw,lw/12,Math.abs(mid-edge)/GYD,5);continue;const g=new THREE.PlaneGeometry(lw-1.2,Math.abs(mid-edge)-1.4);")
