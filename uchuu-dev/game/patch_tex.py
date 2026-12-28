# 同じ絵を GPU に何枚も置かない。大通りの路面の絵は、帯ごとに写しを作っていたので、都市では 7 枚あり、出撃のたびに増えていた。
# くり返しの数を絵ではなく頂点の側に持たせて、1 枚を全部の帯（と VR の道、地下道の坂、塀の外の道）で使う
r("  ART_M.map.repeat.set(1,n);ART_M.map.needsUpdate=true;\n","")
r("{let g=new THREE.PlaneGeometry(RW,L);g.rotateX(-Math.PI/2);","{let g=new THREE.PlaneGeometry(RW,L);{const u=g.attributes.uv;for(let q=0;q<u.count;q++)u.setY(q,u.getY(q)*n);}g.rotateX(-Math.PI/2);")
r("const mm=ART_M.clone();mm.map=ART_M.map.clone();mm.map.repeat.set(1,1);mm.map.needsUpdate=true;const m=shade(new THREE.Mesh(g,mm),false,true);m.position.set(0,.03,0);","const m=shade(new THREE.Mesh(g,ART_M),false,true);m.position.set(0,.03,0);")
r("const mm=ART_M.clone();mm.map=ART_M.map.clone();mm.map.repeat.set(1,1);mm.map.needsUpdate=true;mm.polygonOffset=false;","const mm=ART_M.clone();mm.polygonOffset=false;")
# 地面の絵：港の写しは 1 回だけ作る。いまの地図で使わない地面の絵は、GPU から下ろす（使うときに、また送られる）
r("t=t.clone();t.needsUpdate=true;t.repeat.set(sx/PITCH,GN+26);","if(!GT.port){GT.port=t.clone();GT.port.needsUpdate=true;}t=GT.port;t.repeat.set(sx/PITCH,GN+26);")
r("farBuild(type);ptlBuild();ruWarm();","farBuild(type);ptlBuild();ruWarm();twOrder();for(const k in GT)if(GT[k]&&GT[k].isTexture&&GT[k]!==groundMesh.material.map)GT[k].dispose();")
# 駐車場の「P」の看板：駐車場ごと、出撃のたびに同じ絵を作っていたのを、1 枚だけにする
r("let PARKMAT_=null;","let PARKMAT_=null,PARKSG_=null;")
r("const sg=(()=>{const [c2,y]=cv(256,384);","const sg=PARKSG_||(PARKSG_=(()=>{const [c2,y]=cv(256,384);")
r("y.fillText('20分 200円',128,354);return tex(c2);})();","y.fillText('20分 200円',128,354);return tex(c2);})());")
# 描く順番：空は、ほかの物を全部描いたあと（part_town.js の twOrder と、VR の空と同じ順番）
r("skyMat);skyMesh.renderOrder=-1;","skyMat);skyMesh.renderOrder=4;")
# 足もとの丸い影：かたいふちの黒い円に、かすみの色が混ざって、暗い所では白っぽい丸に見えていた。ふちをぼかし、かすみは混ぜずに遠くで薄くする
r("const shadowMesh=inst(shadowGeo,new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.32,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),600);","""function softDisc(a){const m=new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:a,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,fog:false});
  m.onBeforeCompile=sh=>{sh.vertexShader='varying vec3 vSd;\\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\\nvSd=vec3(uv*2.-1.,gl_Position.w);');sh.fragmentShader='varying vec3 vSd;\\n'+sh.fragmentShader.replace('#include <map_fragment>','{float q=max(0.,1.-dot(vSd.xy,vSd.xy));diffuseColor.a*=q*sqrt(q)*exp(-vSd.z*.014);}');};m.customProgramCacheKey=()=>'disc';return m;}
const shadowMesh=inst(shadowGeo,softDisc(.62),600);""")
r("new THREE.CircleGeometry(.75,12),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.35,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));","new THREE.CircleGeometry(.85,16),softDisc(.7));")
# VR：足もとの影（隊員と敵）の計算式を、読み込みのうちに作る（遊んでいる途中で作ると、その間だけ止まる）
r("l.frustumCulled=false;g.add(m,l);}","l.frustumCulled=false;const d=new THREE.Mesh(new THREE.CircleGeometry(1,3),softDisc(.7));d.frustumCulled=false;g.add(m,l,d);}")
r("inst(debrisMesh);inst(rebarMesh);inst(VH.c);","inst(debrisMesh);inst(rebarMesh);inst(shadowMesh);inst(VH.c);")
