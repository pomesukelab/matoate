# 住宅地の家（part_house.js）：前の家（壁の箱と切妻の屋根）の代わりに、9 種類の家を並べる
r("\n/* ---------- Loop ---------- */\n","\n"+open('part_house.js',encoding='utf-8').read()+"\n/* ---------- Loop ---------- */\n")
r("function addHouse(cx,cz,v,yaw,roofI,tint){\n","function addHouse(cx,cz,v,yaw,roofI,tint){return hsAdd(cx,cz,v,yaw,roofI,tint);\n")

# 家の庭（part_yard.js）：区画の横の長さと奥行きを覚えて、家を建てる所で 1 つずつ予定に入れ、街ができたあとにまとめて並べる
r("\n/* ---------- Loop ---------- */\n","\n"+open('part_yard.js',encoding='utf-8').read()+"\n/* ---------- Loop ---------- */\n")
r("addHouse(x,z,v,yaw,RND$()*3|0,new THREE.Color(tv*rand(.94,1.04),tv*rand(.94,1.02),tv*rand(.9,1)));","addHouse(x,z,v,yaw,RND$()*3|0,new THREE.Color(tv*rand(.94,1.04),tv*rand(.94,1.02),tv*rand(.9,1)));{const [gx,gz]=P(lc,edge);gyAdd(gx,gz,yaw,lw/12,Math.abs(mid-edge)/GYD);}")
r("genPlants();genCityEdge();","genPlants();gyDone();genCityEdge();")
# 畑の区画：前は 1 枚の板に絵を貼っていた（近くではぼやける）。形のある畑に替える
r("if(q<.22){const g=new THREE.PlaneGeometry(lw-1.2,Math.abs(mid-edge)-1.4);","if(q<.22){const [gx,gz]=P(lc,edge);gyAdd(gx,gz,yaw,lw/12,Math.abs(mid-edge)/GYD,5);continue;const g=new THREE.PlaneGeometry(lw-1.2,Math.abs(mid-edge)-1.4);")
# 公園（part_yard.js の pkGeo）。木、ベンチ、植木鉢は、広場と道をよけて置き直す（数と乱数の順番は前と同じ）
r("if(k<(HQ?11:6))bk(kd,x,z,yw,sc,new THREE.Color(v,v,v));}","if(k<(HQ?11:6)){const [px,pz]=pkOut(x-x0,z-z0,.5);bk(kd,x0+px,z0+pz,yw,sc,new THREE.Color(v,v,v));}}")
r("for(let k=0;k<4;k++){const a=k*Math.PI/2;bk('bench',x0+16+Math.sin(a)*7,z0+16+Math.cos(a)*7,a+Math.PI);}","for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4;bk('bench',x0+PKC[0]+Math.sin(a)*5.1,z0+PKC[1]+Math.cos(a)*5.1,a+Math.PI);}")
r("for(let k=0;k<6;k++)bk('planter',x0+16+rand(-4,4),z0+16+rand(-4,4),rand(0,6));","for(let k=0;k<6;k++){const q=[rand(-4,4),rand(-4,4),rand(0,6)],a=[0,1,2,3][k%4]*Math.PI/2+(k<4?.42:-.42);bk('planter',x0+PKC[0]+Math.sin(a)*5.3,z0+PKC[1]+Math.cos(a)*5.3,a+(q[2]>9?1:0));}")
r("if(p)return [p[0]+rand(1,31),p[1]+rand(1,31)];","if(p){const q=pkOut(rand(1,31),rand(1,31),.2);return [p[0]+q[0],p[1]+q[1]];}")
r("genPlants();gyDone();","genPlants();gyDone();pkDone();")
# 生け垣の向きの直し：道に沿う向きと 90 度ずれていて、くしの歯のように並んでいた
r("hedges.push(side<2?[x0+(side?31.3:.7),z0+a+1.8,0]:[x0+a+1.8,z0+(side>2?31.3:.7),Math.PI/2]);","hedges.push(side<2?[x0+(side?31.3:.7),z0+a+1.8,Math.PI/2]:[x0+a+1.8,z0+(side>2?31.3:.7),0]);")
r("const p=side<2?[x0+(side?31.55:.45),z0+a+1.8,0]:[x0+a+1.8,z0+(side>2?31.55:.45),Math.PI/2];","const p=side<2?[x0+(side?31.55:.45),z0+a+1.8,Math.PI/2]:[x0+a+1.8,z0+(side>2?31.55:.45),0];")
# 生け垣の遠くの形：葉の札 420 枚を、遠くでも全部描いていた（前からある物で、家を足した分より多い三角形）。17m より遠くは、3 枚に 1 枚を大きくして使う
r("g.addGroup(0,nIn,0);g.addGroup(nIn,I_.length-nIn,1);g.computeBoundingSphere();\n    g.userData.keep=true;const ctr=g.clone();ctr.translate(0,-.55,0);ctr.userData.keep=true;\n    BK.hedgeW={name:'hedgeW',base:g,ctr,","g.addGroup(0,nIn,0);g.addGroup(nIn,I_.length-nIn,1);g.computeBoundingSphere();\n    g.userData.keep=true;const ctr=g.clone();ctr.translate(0,-.55,0);ctr.userData.keep=true;\n    BK.hedgeW={name:'hedgeW',base:g,lodT:twOn()?hedgeLo(g,nIn):null,ctr,")
r("\n/* ---------- Loop ---------- */\n","""
function hedgeLo(g,nIn){const A=g.attributes,P=[],N=[],C=[],U=[],I=[],I0=g.index.array;let o=0;const put=(v,p)=>{P.push(...p);N.push(A.normal.getX(v),A.normal.getY(v),A.normal.getZ(v));C.push(A.color.getX(v),A.color.getY(v),A.color.getZ(v));U.push(A.uv.getX(v),A.uv.getY(v));};
  const at=v=>[A.position.getX(v),A.position.getY(v),A.position.getZ(v)];for(let v=0;v<nIn/6*4;v++){put(v,at(v));o++;}for(let i=0;i<nIn;i++)I.push(I0[i]);
  for(let q=nIn/6;q<I0.length/6;q+=3){const V=[0,1,2,3].map(k=>at(q*4+k)),c=[0,1,2].map(a=>(V[0][a]+V[1][a]+V[2][a]+V[3][a])/4);V.forEach((p,k)=>put(q*4+k,p.map((x,a)=>c[a]+(x-c[a])*1.6)));I.push(o,o+1,o+2,o,o+2,o+3);o+=4;}
  const h=new THREE.BufferGeometry();for(const [k,a,n] of [['position',P,3],['normal',N,3],['color',C,3],['uv',U,2]])h.setAttribute(k,new THREE.Float32BufferAttribute(a,n));h.setIndex(I);h.addGroup(0,nIn,0);h.addGroup(nIn,I.length-nIn,1);h.computeBoundingSphere();h.userData.keep=true;return h;}
/* ---------- Loop ---------- */
""")
