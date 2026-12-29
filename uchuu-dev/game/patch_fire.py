# 大きな炎（part_fire.js）をゲームにつなぐ。patch_flame.py のあとで読み込む
r("  xfUpdate(dt);flUpdate(dt);\n","  xfUpdate(dt);flUpdate(dt);fgUpdate(dt);\n")
r("function clearFX(){xfClear();flClear();","function clearFX(){xfClear();flClear();fgClear();")
# ---- 火炎放射器（自分と相方）
r("  if(FL.ok)flJet(m,d,0);else for(","  if(FG.ok&&FL.ok)fgJet(m,d,0,w.range,w.dmg);else if(FL.ok)flJet(m,d,0);else for(")
r("else if(RP.wk==='flame'){if(FL.ok)flJet(o,d,1);","else if(RP.wk==='flame'){if(FG.ok&&FL.ok)fgJet(o,d,1);else if(FL.ok)flJet(o,d,1);")
# ---- 燃えている敵：体ごと包む大きな炎。小さい炎は、大きい炎が足りないときだけ
r("if(FL.ok)flBurn(e,dt);else if(RND$()<dt*12)addFX(FIRE,","if(FG.ok&&fgBurn(e));else if(FL.ok)flBurn(e,dt);else if(RND$()<dt*12)addFX(FIRE,")
r("  if(e.burnT>0&&FL.ok)flBurn(e,dt);","  if(e.burnT>0&&FG.ok&&fgBurn(e));else if(e.burnT>0&&FL.ok)flBurn(e,dt);")
# ---- インフェルノ：火の海と、落ちた瞬間の火の玉（ふつうの爆発の、灰色の煙の玉は出さない）
r("function zoneAdd(x,y,z,R,T,dps,own){","function zoneAdd(x,y,z,R,T,dps,own){FG.np={x,z,R,t:G.time};")
r("function zoneStep(Z,dt){Z.t-=dt;const k=Math.min(1,Z.t/1.2);if((Z.f+=","function zoneStep(Z,dt){Z.t-=dt;const k=Math.min(1,Z.t/1.2);if(FG.ok&&!Z.fg){Z.fg=1;fgSea(Z.x,Z.y,Z.z,Z.R,Z.t);}if(!Z.fg&&(Z.f+=")
r("function boomFX(p,R){if(R>1&&R<3){popFX(p,R);return;}","function boomFX(p,R){if(R>1&&R<3){popFX(p,R);return;}if(FG.np&&FG.ok){const q=FG.np;FG.np=null;if(Math.hypot(p.x-q.x,p.z-q.z)<3&&Math.abs(G.time-q.t)<.4){fgNapalm(p,Math.max(R,q.R*.85));return;}}")
# ---- ドラゴン
r("  else if(w.ex==='db'&&pi<3){","  else if(w.ex==='db'&&FG.ok){if(!pi)fgDragon(m,d);}else if(w.ex==='db'&&pi<3){")
r("armBurn(hit.obj,w.dmg*w.k2,2.4);else if(RND$()<.35)addFX(FIRE,","armBurn(hit.obj,w.dmg*w.k2,2.4);else if(FG.ok&&hit.kind){if(Math.random()<.55)fgGround(hp.x-d.x*.4,hit.kind==='ground'?hp.y:Math.max(floorAt(hp.x-d.x,hp.z-d.z),hp.y-1),hp.z-d.z*.4,flR(2.6,4),flR(1.3,2.2));}else if(RND$()<.35)addFX(FIRE,")
# ---- 出撃前：絵が読めるまで待つ（VR。戦っている途中で、計算式と絵を作らないように）
r("if(VR.warm===1&&performance.now()<VWU.t&&!W.st.every(","if(VR.warm===1&&performance.now()<VWU.t&&FG.t===1)return;if(VR.warm===1&&performance.now()<VWU.t&&!W.st.every(")
r("const d=(Z.x-P.pos.x)**2+(Z.z-P.pos.z)**2;if(d<bd){bd=d;b=Z;}}aLoop('fire','fireL',","const d=(Z.x-P.pos.x)**2+(Z.z-P.pos.z)**2;if(d<bd){bd=d;b=Z;}}if(!b.fg)aLoop('fire','fireL',") # 燃える音は fgAround が鳴らす
# ---- 衛星レーザー：光が通った所の地面も、しばらく燃える
r("addFX(FIRE,S.x+Math.cos(a)*R*.5,y+.3,","if(FG.ok)fgGround(S.x+Math.cos(a)*R*.7,y,S.z+Math.sin(a)*R*.7,flR(6,9),flR(2.2,3.2));else addFX(FIRE,S.x+Math.cos(a)*R*.5,y+.3,")
# ---- ひとつ前のコマの奥行き（すき間の影の絵）を、炎に渡す
r("    if(!rtS)alloc();adapt();\n    renderer.setRenderTarget(rtS);","    if(!rtS)alloc();adapt();fgDepth(rtA,rtS);\n    renderer.setRenderTarget(rtS);")
# ---- 焼けた跡の絵：爆発のこげ跡（放射状）の横に、ふちのぼけたすすの絵を並べる。aK が 1 の物は、右の絵を使う
r("const splatMesh=(()=>{const N=192,[c,x]=cv(N,N),d=x.createImageData(N,N),","const splatMesh=(()=>{const N=192,[c,x]=cv(N*2,N),d=x.createImageData(N,N),")
r("  x.putImageData(d,0,0);\n  const g=new THREE.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);\n  const a=","  x.putImageData(d,0,0);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const X=(i+.5)/N*2-1,Y=(j+.5)/N*2-1,r=Math.hypot(X,Y),B=n(X*2.6+31,Y*2.6+31)*.6+n(X*6+53,Y*6+53)*.4,F=n(X*15+70,Y*15+70)*.55+n(X*34+90,Y*34+90)*.45,e=clamp((1-r*(.92+.7*(B-.5)))/.85,0,1),o=(j*N+i)*4;d.data[o+3]=255*f(e)*(.62+.38*F)*clamp((1-r)*5,0,1);}\n  x.putImageData(d,N,0);\n  const g=new THREE.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);{const k=new THREE.InstancedBufferAttribute(new Float32Array(SPLATN),1);k.setUsage(THREE.DynamicDrawUsage);g.setAttribute('aK',k);}\n  const a=")
r("sh.vertexShader='attribute float aA;varying float vAA;\\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\\nvAA=aA;');","sh.vertexShader='attribute float aA,aK;varying float vAA;\\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\\nvAA=aA;vUv.x=(vUv.x*.98+.01+aK)*.5;');")
r("splatMesh.geometry.attributes.aA.needsUpdate=true;_q.setFromAxisAngle(","splatMesh.geometry.attributes.aA.needsUpdate=true;{const k=splatMesh.geometry.attributes.aK,v=splat.k||0;if(k.array[splatI]!==v){k.array[splatI]=v;k.needsUpdate=true;}}_q.setFromAxisAngle(")
# ---- 武器の数字と説明（12/30 の「燃える広さも広げる」）
r("ex:'np',dmg:80,k2:.75,r2:6,zt:7,","ex:'np',dmg:80,k2:.75,r2:10,zt:7,")
r("'火炎放射。敵を燃やし続ける'","'火炎放射。敵と地面を燃やし続ける'")
