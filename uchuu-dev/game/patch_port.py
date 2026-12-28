# 港（part_port.js）
r("let CTRM=null;\n",open('part_port.js',encoding='utf-8').read()+"let CTRM=null;\n")
r("function ctrMats(){if(CTRM)return CTRM;const sideT=containerTex(false),endT=containerTex(true);\n  return CTRM=[mkMat({map:sideT,normalMap:nrm(sideT,2.5),roughness:.55,metalness:.35}),mkMat({map:endT,normalMap:nrm(endT,2),roughness:.55,metalness:.35})];}","function ctrMats(){if(CTRM)return CTRM;return CTRM=[ctrMat(),ctrMat()];}")
r("  ibDef('ctr',(()=>{const g=new THREE.BoxGeometry(12.2,2.59,2.44);g.userData.keep=true;return g;})(),[em,em,sm,sm,sm,sm]);","  ibDef('ctr',ctrGeos()[0],sm);")
# 船に積んだコンテナ：岸からは 10m より近づけないので、遠くの形
r("  {const [sm,em]=ctrMats();const g=new THREE.BoxGeometry(2.44,2.59,12.2);\n    const im=new THREE.InstancedMesh(g,[sm,sm,sm,sm,em,em],cl.length);im.frustumCulled=false;","  {const im=new THREE.InstancedMesh(ctrGeos()[1],ctrMat(),cl.length);im.frustumCulled=false;")
r("cl.forEach((c,i)=>{_m.makeTranslation(c[0],c[1],c[2]);","cl.forEach((c,i)=>{_m.makeRotationY(i&1?Math.PI/2:-Math.PI/2).setPosition(c[0],c[1],c[2]);")
r("name:k,cast:HQ,d0:MOB?48:110,","name:k,cast:HQ,lo:B.geo.userData.lo||null,d0:B.geo.userData.d0||(MOB?48:110),")
r("U=g.userData.vr||{},geos=[[g,1e9]];","U=g.userData.vr||{},geos=U.lo?[[g,U.d0],[U.lo,1e9]]:[[g,1e9]];")
r("  if(tr>260&&!tp&&mats.every(m=>!m.alphaTest)){","  if(!U.lo&&tr>260&&!tp&&mats.every(m=>!m.alphaTest)){")
# 置き場の地面と線
r("  const yt=yardTex();const yw=B-YX0,yd=Z1-Z0;","  const yt=ptYard();const yw=B-YX0,yd=Z1-Z0;")
r("mkMat({map:yt,normalMap:nrm(yt,1.6),roughness:.92,color:0xa8a6a2,envMapIntensity:.45})),false,true);","mkMat({map:yt,roughness:.92,color:0xa8a6a2,envMapIntensity:.45})),false,true);ym.material.userData.vrPlain=false;if(QUEST)vwGround(ym.material,2);")
r("  genShip(B);genRTG(B);\n}","  genShip(B);genRTG(B);ptMarks(B,Z0,Z1);\n}")
# 倉庫
r("function GB(){const sl=[];for(let i=0;i<8;i++)","function GB(){const sl=[];for(let i=0;i<9;i++)")
i=s.index("    }else if(type==='shed'){\n");j=s.index("    }else{\n      const nIs=(f,n)=>",i);s=s[:i]+"    }else if(type==='shed'){ptShed(g,{SS,P_,fq,fbox},w,d,h);\n"+s[j:]
r("type==='glass'||type==='office'?MW.trimG||MW.granite:MW.trim||MW.conc];","type==='glass'||type==='office'?MW.trimG||MW.granite:MW.trim||MW.conc];if(type==='shed')mats.push(ptShedMat());")
# ヤードの照明塔：はしごの段 64 本が、かどを落とした箱（1 本 44 三角形）で、1 本 3552 三角形の塔 12 本を、いつも全部描いていた。段は前と上の面だけにし、見えている分だけを描く。遠くは粗い形
r("g.cbox(0,-.18,y,.48-k*.0078,.18,y+.03,.52-k*.0078,.005,D);}g.tube(0,[[-.18,1.2,.5]","const z=.52-k*.0078;g.quad(0,[-.18,y,z],[.18,y,z],[.18,y+.03,z],[-.18,y+.03,z],D);g.quad(0,[-.18,y+.03,z],[.18,y+.03,z],[.18,y+.03,z-.04],[-.18,y+.03,z-.04],D);}g.tube(0,[[-.18,1.2,.5]")
r("lim.setMatrixAt(i,_m);});worldGroup.add(shade(lim,true,false));","lim.setMatrixAt(i,_m);});shade(lim,true,false);if(twTake(lim,{name:'照明塔',d0:MOB?40:120,tr:.4,te:.012}))worldGroup.add(lim);")
