# 当たり判定を見た目に合わせる（part_atari.js）。patch_post.py のすぐ前に読み込む
r("/* ---------- Collision ---------- */\n",open('part_atari.js',encoding='utf-8').read()+"/* ---------- Collision ---------- */\n") # はじめの画面の街も作るので、ほかの部品より前に置く
r("function clearMap(){","function clearMap(){atClear();")
# 建物：くずれている間は、下がっていく屋上の高さで人を受けとめる（敵と車両と弾は、前のまま通す）。敵と車両は、がれきの、ならした高さに乗る
r("    if(b.state!==0)continue;if(b.y0>0&&pos.y+1.7<b.y0)continue; // raised boxes (railings) do not block anyone passing underneath\n    if(pos.x<b.minX-r-1||pos.x>b.maxX+r+1||pos.z<b.minZ-r-1||pos.z>b.maxZ+r+1)continue;\n    if(pos.y>=b.top-.35){\n      if(pos.x>b.minX-floorR&&pos.x<b.maxX+floorR&&pos.z>b.minZ-floorR&&pos.z<b.maxZ+floorR)floor=Math.max(floor,b.top);",
  "    let bt=b.top;if(b.state!==0){if(b.state!==1||r>=.6||(bt=atSink(b))<.1)continue;}if(b.y0>0&&pos.y+1.7<b.y0)continue; // raised boxes (railings) do not block anyone passing underneath\n    if(pos.x<b.minX-r-1||pos.x>b.maxX+r+1||pos.z<b.minZ-r-1||pos.z>b.maxZ+r+1)continue;\n    if(pos.y>=bt-.35){\n      if(pos.x>b.minX-floorR&&pos.x<b.maxX+floorR&&pos.z>b.minZ-floorR&&pos.z<b.maxZ+floorR)floor=Math.max(floor,bt);")
r("    if(pos.y>=bt-.35){\n","    if(b.ap&&r<.6&&b.state===0&&atSkip(b,pos))continue;\n    if(pos.y>=bt-.35){\n") # 家と岩：人は、見えている形で当てる
r("pos.y>=pl.top-.62)floor=Math.max(floor,pl.top);}\n  return {floor,hit};","pos.y>=pl.top-.62)floor=Math.max(floor,pl.top);}\n  AT.f=r>=.6?atRough(pos.x,pos.z):-1e9;if(AT.f>floor)floor=AT.f;\n  return {floor,hit};")
# 自分
r("c.floor=Math.max(c.floor,pushFromProps(P.pos,.55,1.5));\n  if(P.pos.y<=c.floor){P.pos.y=c.floor;","c.floor=Math.max(c.floor,pushFromProps(P.pos,.55,1.5));c.floor=Math.max(c.floor,atMan(P.pos,groundY(P.pos.x,P.pos.z),P.vel));\n  if(P.pos.y<=c.floor&&!(P.vel.y>3&&c.floor===AT.ff)||atStick(P,c.floor)){atRise(P.pos,c.floor,P.vel,dt);")
# 隊員
r("c.floor=Math.max(c.floor,pushFromProps(n.pos,.55,1.5));\n    if(c.hit&&n.onGround","c.floor=Math.max(c.floor,pushFromProps(n.pos,.55,1.5));c.floor=Math.max(c.floor,atMan(n.pos,groundY(n.pos.x,n.pos.z),n.vel));\n    if((c.hit||AT.hit&&AT.hh<1.9)&&n.onGround")
r("if(n.pos.y<=c.floor){n.pos.y=c.floor;if(n.vel.y<0)n.vel.y=0;","if(n.pos.y<=c.floor||atStick(n,c.floor)){atRise(n.pos,c.floor,n.vel,dt);if(n.vel.y<0)n.vel.y=0;")
# 倒れた隊員と、力尽きた自分
r("const c=collide(n.pos,.5,.3);n.floor=c.floor;clampB(n.pos,.5);}","const c=collide(n.pos,.5,.3);n.floor=Math.max(c.floor,atMan(n.pos,groundY(n.pos.x,n.pos.z)));clampB(n.pos,.5);}")
r("const c=collide(P.pos,.55,.3);clampB(P.pos,.5);P.floorY=c.floor;if(P.pos.y<=c.floor){","const c=collide(P.pos,.55,.3);c.floor=Math.max(c.floor,atMan(P.pos,groundY(P.pos.x,P.pos.z)));clampB(P.pos,.5);P.floorY=c.floor;if(P.pos.y<=c.floor){")
# 敵：がれきの山を下りるときも、足を付けたまま歩く
r("    const c=collide(e.pos,e.r*.75,e.r*.8);\n","    const c=collide(e.pos,e.r*.75,e.r*.8),rb=AT.f===c.floor;\n")
r("    if(e.pos.y<=c.floor){e.pos.y=c.floor;if(!fly&&!e.onGround","    if(e.pos.y<=c.floor||rb&&!fly&&!e.climb&&atStick(e,c.floor)){e.pos.y=c.floor;if(!fly&&!e.onGround")
r("e.onGround=e.pos.y<=floorAt(e.pos.x,e.pos.z)+.9;","e.onGround=e.pos.y<=atFloorE(e.pos.x,e.pos.z)+.9;")
r("const f=floorAt(e.pos.x+ux*D*k/4,e.pos.z+uz*D*k/4)-e.pos.y;if(f>top)top=f;","const f=atFloorE(e.pos.x+ux*D*k/4,e.pos.z+uz*D*k/4)-e.pos.y;if(f>top)top=f;")
# 落ちた品物、二人プレイの相方と隊員の影、助け起こす輪、投げる道すじ、車両の傾き、倒れた体
r("clampB(m.position,1);const fl=floorAt(m.position.x,m.position.z);","clampB(m.position,1);const fl=atFloor(m.position.x,m.position.z);")
r("pk.chk=.4;const f=floorAt(pk.m.position.x,pk.m.position.z);if(f<pk.fl-.2){","pk.chk=.4;const f=atFloor(pk.m.position.x,pk.m.position.z);if(f>pk.fl+.05&&pk.rest)pk.m.position.y=f+pk.h;if(f<pk.fl-.2){")
r("m.sh.position.set(RP.pos.x,floorAt(RP.pos.x,RP.pos.z)+.04,RP.pos.z);","m.sh.position.set(RP.pos.x,atFloor(RP.pos.x,RP.pos.z)+.04,RP.pos.z);")
r("m.sh.position.set(n.pos.x,floorAt(n.pos.x,n.pos.z)+.04,n.pos.z);","m.sh.position.set(n.pos.x,atFloor(n.pos.x,n.pos.z)+.04,n.pos.z);")
r("const y=floorAt(who.pos.x,who.pos.z)+.08;reviveRing","const y=atFloor(who.pos.x,who.pos.z)+.08;reviveRing")
r("p.addScaledVector(v,h);const f=floorAt(p.x,p.z);","p.addScaledVector(v,h);const f=atFloor(p.x,p.z);")
r("floor(x,z){let f=floorAt(x,z);for(const c of TK.cr)","floor(x,z){let f=atFloorV(x,z,this.v.pos.y+1.3);for(const c of TK.cr)")
r("f=st.fl===undefined?floorAt(x,z):st.fl;R.f0=f;R.gx=R.gz=0;R.fx=x;R.fz=z;","f=st.fl===undefined?atFloor(x,z):st.fl;R.f0=f;R.gx=R.gz=0;R.fx=x;R.fz=z;if(AT.R.length){const a=atRough(x,z);if(a>-1&&Math.abs(a-f)<.6){const g=(u,v)=>Math.max(groundY(u,v),atRough(u,v));R.gx=cl((g(x+.7,z)-g(x-.7,z))/1.4,-.6,.6);R.gz=cl((g(x,z+.7)-g(x,z-.7))/1.4,-.6,.6);}}")
r("let f=groundY(x,z);for(const b of bNear(x,z,.5))if(b.state===0&&r.pos.y>b.top-.8","let f=Math.max(groundY(x,z),atRough(x,z));for(const b of bNear(x,z,.5))if(b.state===0&&r.pos.y>b.top-.8")
# 弾、ロケット、カメラ
r("  if(BKGRID.size){const rb=rayBk(o,d,best,tmin);","  if(AT.R.length){const t=atRay(o,d,tmin,best);if(t<best){best=t;kind='rub';obj=null;}}\n  if(BKGRID.size){const rb=rayBk(o,d,best,tmin);")
r("if(r.pos.y<=groundY(r.pos.x,r.pos.z)+.2||(CAVE","if(r.pos.y<=Math.max(groundY(r.pos.x,r.pos.z),atTop(r.pos.x,r.pos.z))+.2||(CAVE")
r("{const gy=groundY(camera.position.x,camera.position.z)+.4;if(camera.position.y<gy)camera.position.y=gy;}","{const gy=Math.max(groundY(camera.position.x,camera.position.z),atRough(camera.position.x,camera.position.z))+.4;if(camera.position.y<gy)camera.position.y=gy;}",2)
r("case 'wall':return DUC.cave;","case 'wall':return DUC.cave;case 'rub':return DUC.wall;")
# 飛び散ったかけら、倒れた木や電柱、車：止まっている間は、見えている形の高さの地図で当てる（人だけ。敵と車両は前のまま、押しのける）
r("p.src=d.name;\n","p.src=d.name;if(!d.box)p.rr=Math.max(it.rr,.08);\n")
r("  if(!VRB.bp)vrPhysOn();vrPhys(dt);\n","  if(!VRB.bp)vrPhysOn();vrPhys(dt);atPhys(dt);\n")
r("PHYS=new CANNON.World();","PHYS=new CANNON.World();{const f=PHYS.addBody;PHYS.addBody=b=>{if(b.at===undefined){b.at=null;b.bu=b._q=1e-9;b._aw=0;b.mu=1e-9;b.mc=0;b.gt=0;}f.call(PHYS,b);};}") # 箱に覚える値は、はじめに全部作る（あとから足すと、箱ごとに形が変わって、物理の計算が遅くなる）
r("const reach=p.r+r+.4;\n    if(dx0*dx0+dz0*dz0>reach*reach)continue;","const reach=p.r+r+.4;\n    if(dx0*dx0+dz0*dz0>reach*reach||strength===1.5&&(p.kind==='scrap'||p.body&&p.body.at))continue;")
r("const t=rayProp(o,d,p);if(t>tmin&&t<best){best=t;kind='prop';obj=p;}","let t=rayProp(o,d,p);if(t>=0&&p.body&&p.body.at)t=atRayQ(p.body.at,o,d,t);if(t>tmin&&t<best){best=t;kind='prop';obj=p;}")
# 地下道のある街は、地面が平面ではなく箱なので、がれきの山を受けもつ面を足す（part_phys.js の vrRub）
r("if(PHYS){PHYS.remove(PGROUND);const add=","if(PHYS){PHYS.remove(PGROUND);vrRub();const add=")
# 街に置いた飾り（庭、畑、公園、生け垣、神社、給水塔、照明塔、車止め、校庭）
r("function twTake(im,o){if(!twOn()","function twTake(im,o){atDeco(im,o);if(!twOn()")
r("{name:'庭',d1:MOB?80:150,cast:false}","{name:'庭',at:k,d1:MOB?80:150,cast:false}")
r("{name:'公園',d1:MOB?150:260,cast:!MOB}","{name:'公園',at:t,d1:MOB?150:260,cast:!MOB}")
r("const m=shade(new THREE.Mesh(Y.done(),gyMat()),true,true);m.position.set(cx,0,z0+22);worldGroup.add(m);}","const m=shade(new THREE.Mesh(Y.done(),gyMat()),true,true);m.position.set(cx,0,z0+22);worldGroup.add(m);const q=atShape('校庭',m.geometry,AT_DE.校庭);if(q)atAdd(q.put(cx,0,z0+22,0));}")
# 壊れる物：人は、見えている形で当てる（敵と車両は前のまま）。.55 は人（自分と隊員）の呼びだし
r("function collideBk(pos,r){\n","function collideBk(pos,r){if(r===.55)return;\n")
r("function finalizeBks(){\n","function finalizeBks(){finalizeBks0();atBks();}\nfunction finalizeBks0(){\n")
# ビル、家、岩：見えている形で当てる（人、弾、ロケット、カメラ。敵と車両は前のままの箱）
r("batchBuildings();sgDone();vtDip();}","atBlds();batchBuildings();sgDone();vtDip();}")
r("function finalizeIB(){\n  for(const k in IB){const B=IB[k];if(!B.list.length)continue;\n","function finalizeIB(){\n  for(const k in IB){const B=IB[k];if(!B.list.length)continue;atHs(k,B);\n")
r("b.body.position.set(x,yb+hh,z);PHYS.addBody(b.body);}\n  buildings.push(b);return b;","b.body.position.set(x,yb+hh,z);PHYS.addBody(b.body);}\n  atRock(m,b);buildings.push(b);return b;")
r("b.body.addShape(new CANNON.Box(CV(hx,h/2,hx)));b.body.position.set(x,h/2,z);PHYS.addBody(b.body);}\n  buildings.push(b);return b;","b.body.addShape(new CANNON.Box(CV(hx,h/2,hx)));b.body.position.set(x,h/2,z);PHYS.addBody(b.body);}\n  atRock(m,b);buildings.push(b);return b;")
r("  b.top=b.h=g-.1;if(b.body){","  atGone(b);b.top=b.h=g-.1;if(b.body){")
r("  let best=tmax,kind=null,obj=null;\n  for(const e of enemies){\n    if(e.dead){if(e.body){","  let best=tmax,kind=null,obj=null,N=null;\n  for(const e of enemies){\n    if(e.dead){if(e.body){")
r("for(const b of buildings){if(b.state!==0)continue;const t=rayBox(o,d,b);if(t>tmin&&t<best){best=t;kind='bld';obj=b;}}","{const t=atHitB(o,d,tmin,best),q=AH.b;if(q){best=t;kind=q.cv?'wall':'bld';obj=q.cv?null:q.b||q;N=AH.n;}}")
r("  return {t:best,kind,obj};\n}\n","  return {t:best,kind,obj,n:kind==='bld'&&obj.shp?N:null};\n}\n")
r("function hitNormal(hit,hp,out){\n","function hitNormal(hit,hp,out){if(hit.n)return out.set(hit.n[0],hit.n[1],hit.n[2]);\n")
r("let t=L;for(const b of buildings){if(b.state!==0)continue;const h=rayBox(pivot,dir,VEH.cur?sgBox(b):b);if(h>=0&&h<t)t=Math.max(.4,h-.35);}",
  "let t=L,hm=L;for(const b of bNear((pivot.x+desired.x)/2,(pivot.z+desired.z)/2,L/2+1)){if(b.state!==0)continue;const h=b.shp&&!VEH.cur&&(b.ay>1e8||pivot.y<b.top&&pivot.x>b.minX-.6&&pivot.x<b.maxX+.6&&pivot.z>b.minZ-.6&&pivot.z<b.maxZ+.6)?atRayB(b.sl||b,pivot,dir,0,hm):rayBox(pivot,dir,VEH.cur?sgBox(b):b);if(h>=0&&h<hm)hm=h;}if(hm<L)t=Math.max(.4,hm-.35);") # 前は、街の建物を毎コマ全部（700 軒くらい）調べていた
r("let blocked=false;for(const b of buildings){if(b.state!==0)continue;const t=rayBox(m,c.clone().divideScalar(L||1),b);if(t>=0&&t<L-e.r){blocked=true;break;}}","const blocked=atHitB(m,c.clone().divideScalar(L||1),-1e-9,L)<L-e.r;")
r("if(b.state!==0)continue;const t=rayBox(m,c,b);if(t>=0&&t<L-e.r){bl=true;break;}}","if(b.state!==0)continue;const t=atRayB(b,m,c,0,L);if(t>=0&&t<L-e.r){bl=true;break;}}")
r("r.pos.y<b.top-.3&&r.pos.y>(b.y0||0)-.2){if(r.impact)boom=true;","r.pos.y<b.top-.3&&r.pos.y>(b.y0||0)-.2&&(!b.shp||atSeg(b,r.pos,r.vel,dt/steps)&&(r.impact||Math.abs(AT_N[1])<.6))){if(r.impact)boom=true;")
r("r.pos.y<b.top&&r.pos.y>(b.y0||0)-.2){boom=true;break;}}","r.pos.y<b.top&&r.pos.y>(b.y0||0)-.2&&(!b.shp||atSeg(b,r.pos,r.vel,dt/steps))){boom=true;break;}}")
r("w.pos.z<b.maxZ&&w.pos.y<b.top){gone=true;break;}}","w.pos.z<b.maxZ&&w.pos.y<b.top&&(!b.shp||atSeg(b,w.pos,w.vel,dt))){gone=true;break;}}")
r("g.pos.z<b.maxZ&&g.pos.y<b.top){gone=true;break;}}","g.pos.z<b.maxZ&&g.pos.y<b.top&&(!b.shp||atSeg(b,g.pos,g.vel,dt))){gone=true;break;}}")
r("function floorAt(x,z){let f=groundY(x,z);for(const b of bNear(x,z,.5))if(b.state===0&&x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ)f=Math.max(f,b.top);return f;}","function floorAt(x,z){let f=groundY(x,z);for(const b of bNear(x,z,.5))if(b.state===0&&x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ)f=Math.max(f,atRoof(b,x,z));return f;}")
r("if(b.state===0&&r.pos.y>b.top-.8&&x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ)f=Math.max(f,b.top);return f;}","if(b.state===0&&x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ){const t=atRoof(b,x,z);if(r.pos.y>t-.8)f=Math.max(f,t);}return f;}")
r("function tossWall(r,b){const x=","function tossWall(r,b){if(b.shp){const n=AT_N,v=r.vel,q=v.x*n[0]+v.y*n[1]+v.z*n[2];if(q<0){v.x-=1.42*q*n[0];v.y-=1.42*q*n[1];v.z-=1.42*q*n[2];}return;}const x=")

# 目印の建物と、港のクレーン
r("cx=x0+16,cz=z0+16,k=LAND[key];","cx=x0+16,cz=z0+16,k=LAND[key],n0_=buildings.length,m0_=worldGroup.children.length;")
r("      }\n  }\n}\nfunction addFlatBuilding(","      }\n    atLand(k,cx,cz,n0_,m0_);}\n}\nfunction addFlatBuilding(")
r("b.body.position.set(x,17,z);PHYS.addBody(b.body);}buildings.push(b);}}\n","b.body.position.set(x,17,z);PHYS.addBody(b.body);}buildings.push(b);}atLook('crane',buildings.slice(-4),[[cg]],B-12,cz,.12);}\n")
r("add(cx,cz+sz*hs,wb+1.6,1.15,.55);}\n","add(cx,cz+sz*hs,wb+1.6,1.15,.55);}atLook('rtg',buildings.slice(-6),[[g]],cx,cz,.12);\n")
for v,n in (("r",2),("w",1),("g",1)):r("for(const b of buildings){if(b.state===0&&%s.pos.x>b.minX"%v,"for(const b of atPt(%s.pos.x,%s.pos.z)){if(b.state===0&&%s.pos.x>b.minX"%(v,v,v),n)
r("finalizeAO();bgBuild();","finalizeAO();bgBuild();atIdx();")
# 「続きから」の置き場所：見えている形の外（玄関先など）なら、そのまま
r("return buildings.some(b=>b.state===0&&x>b.minX-r&&x<b.maxX+r&&z>b.minZ-r&&z<b.maxZ+r&&y<b.top-.4&&y>(b.y0||0)-1.6);}","return buildings.some(b=>b.state===0&&x>b.minX-r&&x<b.maxX+r&&z>b.minZ-r&&z<b.maxZ+r&&y<b.top-.4&&y>(b.y0||0)-1.6&&!(r<.5&&b.ap&&b.ap.length&&atSkip(b,{x,y,z})));}")
r("_m.makeTranslation(B-1.1,0,Z0+9+i*18);bm.setMatrixAt(i,_m);}worldGroup.add(shade(bm,true,false));","_m.makeTranslation(B-1.1,0,Z0+9+i*18);bm.setMatrixAt(i,_m);}worldGroup.add(shade(bm,true,false));atIn('係船柱',bm,.06);")
# 歩道橋の階段と柱、橋に当たる弾
r("      br.rails=rb;}\n    bridges.push(br);n++;","      br.rails=rb;}\n    atBridge(br,wp,[[-.9,-1],[-.9,1],[RW+.9,-1],[RW+.9,1]].map(q=>L2W(...q)));bridges.push(br);n++;")
r("function dropRails(br){if(!br.rails)return;","function dropRails(br){if(br.at)br.at.state=2;if(!br.rails)return;")
r("  rsEnd();if(NXG.on)nxSplat();","  atFree();rsEnd();if(NXG.on)nxSplat();")
# 二人プレイ：相方と隊員の足もとを、自分の画面のがれきに合わせる
r("  m.root.position.copy(RP.pos);m.root.rotation.y=RP.sy;","  m.root.position.copy(RP.pos);m.root.position.y+=atShow(RP,RP.pos,dt);m.root.rotation.y=RP.sy;")
r("n.yaw=angLerp(n.yaw,n.tyaw||0,k);m.root.position.copy(n.pos);m.root.rotation.y=n.yaw;","n.yaw=angLerp(n.yaw,n.tyaw||0,k);m.root.position.copy(n.pos);m.root.position.y+=atShow(n,n.pos,dt);m.root.rotation.y=n.yaw;")
# 地底の壁と床のはし
r("  C.y=(x,z)=>C.near(x,z).y+C.bump(x,z);","  C.y=(x,z)=>{const r=C.near(x,z);return r.y+C.bump(x,z)+atRim(r.d/(r.w+3));};")
r("cvPast(x,y,z,pad)||r.d>r.w+1.8-(pad||0)||y>r.y+r.h*.9-(pad||0)||y<r.y-.6;}","cvPast(x,y,z,pad)||y<r.y-.6||atOut(r,x,y,z,pad);}")
r("function caveClamp(v,m){const r=CAVE.near(v.x,v.z),lim=r.w-m;","function caveClamp(v,m){const r=CAVE.near(v.x,v.z),lim=Math.max(.5,atWide(r,v.x,v.z)-m);")
r("if(al<-2){v.x-=A.tx*(al+2);v.z-=A.tz*(al+2);}","if(al<0){const M=-atTipAt(CAVE.wf,A,v,m,AT_FR);if(al<M){v.x-=A.tx*(al-M);v.z-=A.tz*(al-M);}}")
r("if(al>2){v.x-=B.tx*(al-2);v.z-=B.tz*(al-2);}}return v;}","if(al>0){const M=atTipAt(CAVE.wb,B,v,m,60);if(al>M){v.x-=B.tx*(al-M);v.z-=B.tz*(al-M);}}}return v;}")
r("C.wallL.push([p.x-p.tz*p.w,p.z+p.tx*p.w]);C.wallR.push([p.x+p.tz*p.w,p.z-p.tx*p.w]);","const a=C.wd[0][i],b=C.wd[1][i];C.wallL.push([p.x-p.tz*a,p.z+p.tx*a]);C.wallR.push([p.x+p.tz*b,p.z-p.tx*b]);")
r("  const FN=cvNorm(FP,FI),WN=cvNorm(WP,WI);","  atCave(C,WP,J,WW,WI);const FN=cvNorm(FP,FI),WN=cvNorm(WP,WI);")
# 地底の岩、石の柱、水晶、きのこ、卵、作業灯、鉄の支え。糸と電線（-1）には当てない
r("  // 岩：人が通る所は小さく、壁ぎわは大きく\n","  atCvL=[]; // 岩：人が通る所は小さく、壁ぎわは大きく\n")
for a in ("function cvPut(G,g,x,y,z,q,sx,sy,sz,c,k0,k1){","function cvCone(G,x,y,z,h,r,s,c,k0,R,col){","function cvCryst(G,x,y,z,dir,h,r,c,R){","function cvShroom(G,x,y,z,h,c,R){","function cvEgg(G,x,y,z,r,q,c,R){"):r(a,a+"atCv(G);")
r("function cvWeb(G,a,b,r,c){","function cvWeb(G,a,b,r,c){atCv(G,-1);")
r("const m=put(at(i).m,x,y,z,fx,fz);for(const [a,b] of","const m=atCv(put(at(i).m,x,y,z,fx,fz));atCv(at(i).g);for(const [a,b] of")
r("const m=at(i).m.at([0,0,0],[1,0],[0,1]),P_=k=>{","const m=atCv(at(i).m.at([0,0,0],[1,0],[0,1]),-1),P_=k=>{")
r("m=at(i).m.at([0,0,0],[1,0],[0,1]),P_=a=>{","m=atCv(at(i).m.at([0,0,0],[1,0],[0,1])),P_=a=>{")
r("  // 明るさを計算して、区画ごとの形にする\n","  atCvDeco(C,ch); // 明るさを計算して、区画ごとの形にする\n")
# ---- ロケット弾：筒のすぐ先だけがふさがっているときは、少しずらした所から飛ばす（atMz）。飛んでいる間に当たる物の決まりは、atRkt にまとめた
r("    const tgts=w.home?lkTake(w):[];","    const tgts=w.home?lkTake(w):[],mz=atMz(w,o,m,d0,tgts.length);")
r("const dir=hp.clone().sub(m).normalize();if(w.grav)dir.y+=.08;","const dir=hp.clone().sub(mz).normalize();if(w.grav)dir.y+=.08;")
r("const mesh=makeRocket();mesh.position.copy(m);if(w.rk!=='rl'||cnt>1)","const mesh=makeRocket();mesh.position.copy(mz);if(w.rk!=='rl'||cnt>1)")
r("rockets.push({mesh,pos:m.clone().addScaledVector(d,k*.2)","rockets.push({mesh,pos:mz.clone().addScaledVector(d,k*.2)")
r("const a=[+m.x.toFixed(2),+m.y.toFixed(2),+m.z.toFixed(2),+dir.x.toFixed(2),+dir.y.toFixed(2),+dir.z.toFixed(2),w.rk||'rl'","const a=[+mz.x.toFixed(2),+mz.y.toFixed(2),+mz.z.toFixed(2),+dir.x.toFixed(2),+dir.y.toFixed(2),+dir.z.toFixed(2),w.rk||'rl'")
i=s.index("      if(r.pos.y<=Math.max(groundY(r.pos.x,r.pos.z),atTop(r.pos.x,r.pos.z))+.2||(CAVE"); j=s.index("      if(!boom)for(const e of enemies){",i); assert j-i<1200,j-i
s=s[:i]+"      if(atRkt(r.pos,r.vel,dt/steps,props))boom=true;\n"+s[j:]
# ---- 地底の狙い：三人称では、計算を始める所（自分の横）がもう岩の中なら、そこで当たる
r("  if(CAVE){const t=caveRayLimit(o,d,best);if(t>tmin&&t<best)","  if(CAVE){const t=tmin>.5?atCaveT(o,d,tmin,best):caveRayLimit(o,d,best);if(t>tmin&&t<best)")
# ---- カメラが壁に押されて近づいたら、狙いの計算を始める所も近づける（atCam）
r("  camOff.dist+=(tgtDist-camOff.dist)*Math.min(1,dt*10);\n","  atCamW().w+=(tgtDist-camOff.w)*Math.min(1,dt*10);\n")
r("const pivot=tmpA.set(P.pos.x,P.pos.y+2.6+SQ.step(dt),P.pos.z);","const pivot=tmpA.set(P.pos.x,P.pos.y+atHead(dt)+SQ.step(dt),P.pos.z);")
r("const desired=tmpB.copy(pivot).addScaledVector(f,-camOff.dist).addScaledVector(tmpR,side);desired.y+=lift;","const desired=tmpB.copy(pivot).addScaledVector(f,-camOff.w).addScaledVector(tmpR,side);desired.y+=lift;")
r("  if(CAVE){const h=caveRayLimit(pivot,dir,t+2);if(h<t+1.2)","  if(CAVE){const h=atCaveT(pivot,dir,0,t+2);if(h<t+1.2)") # 前は 2m おきに調べていて、うすい出っぱりがあったりなかったりして、カメラが行き来していた
r("  camera.position.copy(pivot).addScaledVector(dir,t);if(VEH.cur&&t<8)","  t=atCamT(pivot,dir,f,t,L,dt);\n  camera.position.copy(pivot).addScaledVector(dir,t);if(VEH.cur&&t<8)")
i=s.index("// keep the camera inside the perimeter wall\n"); j=s.index("  const sh=reduceMotion?",i); assert j-i<330,j-i
s=s[:j]+"  atCam(pivot,f,lift);\n"+s[j:]
# ---- 待ちぶせの場所決め：近くに合う場所がないとき、別の出方に変える行が const への代入で止まり、そのコマが飛んでいた（写実版からの間違い）
_a="const kind=opts[RND$()*opts.length|0],back="
if _a in s: r(_a,"let"+_a[5:]) # 射程の直し（patch_ally.py）が入ったら、そちらが先に直すので、ここは消してよい
