# 高架道路の柱と裏側（part_hwy.js）。前の形（色だけのけたと梁、根元がすぼまった柱）をやめる。見えない当たり判定の箱は、前と同じ順番で作る
i=s.index("function farFrame"); s=s[:i]+open('part_hwy.js',encoding='utf-8').read()+s[i:]
r("""  {const st=mkMat({color:0x6f7478,roughness:.55,metalness:.35});for(const gx of [-.32,0,.32]){const gm=new THREE.Mesh(cbxGeo(1.3,1.5,L,.08),st);gm.position.set(cx+gx*w,H-1.55,(z0+z1)/2);worldGroup.add(shade(gm,true,true));}
    const nd=Math.floor(L/8),dg=new THREE.InstancedMesh(new THREE.BoxGeometry(w*.66,.9,.25),st,nd);for(let i=0;i<nd;i++){_m.makeTranslation(cx,H-1.5,z0+4+i*8);dg.setMatrixAt(i,_m);}dg.frustumCulled=false;worldGroup.add(shade(dg,true,true));}
""","")
r("""pb.mesh.visible=false;  // one pier in the middle of each block span
    const col=new THREE.Mesh(cbxGeo(3.0,H-2.7,2.4,.9),cm);col.position.set(cx,(H-2.7)/2,z);worldGroup.add(shade(col,true,true));
    const cap=new THREE.Mesh(cbxGeo(w-1.6,1.5,3.4,.25),cm);cap.position.set(cx,H-2.55,z);worldGroup.add(shade(cap,true,true));
    for(const sx of [-1,1]){const hn=new THREE.Mesh(cbxGeo((w-1.6)*.32,.9,3.0,.2),cm);hn.position.set(cx+sx*(w-1.6)*.3,H-3.55,z);hn.rotation.z=sx*.32;worldGroup.add(shade(hn,true,true));}
    for(const gx of [-.32,0,.32]){const br=new THREE.Mesh(cbxGeo(1.1,.25,1.1,.04),mkMat({color:0x2a2a2a,roughness:.8}));br.position.set(cx+gx*w,H-2.35+.6,z);worldGroup.add(br);}}
""","""pb.mesh.visible=false;PZ.push(z);}
  hwBuild(xa,xb,H,z0,z1,PZ,GA);
""")
r("  for(let z=ORG+BS+16;z<z1-10;z+=PITCH){const pb=solidBox(","  const PZ=[];for(let z=ORG+BS+16;z<z1-10;z+=PITCH){const pb=solidBox(")
