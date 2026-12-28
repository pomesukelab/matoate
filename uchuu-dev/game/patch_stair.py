# 高架道路と歩道橋の階段：登りきった所が、柵や壁でふさがっていた（建物の非常階段は part_stair.js）
# 一人用のスマホと PC で使っていたコンクリートの外階段（extStairs）は、もう使わない（理由は patch_save.py）
i=s.index("// open stair tower with switchback flights, floor landings");j=s.index("// the stair tower comes down with its building",i);s=s[:i]+s[j:]
# ---- 高架道路：左側の高欄・防音壁・支柱が 1 本につながっていて、3 か所の階段の踊り場が行き止まりだった。踊り場の前だけ開け、入り口の看板を付ける
r("  solidBox(xa+.22,(z0+z1)/2,.45,L,1.05,cm,H);solidBox(xb-.22,(z0+z1)/2,.45,L,1.05,cm,H); // deck parapets (solid)\n",
"""  const ZS=[2,5,8].map(k=>ORG+PITCH*k+BS+4).filter(z=>z+16<=z1),GA=[];{let a=z0;for(const z of ZS){GA.push([a,z+16.05]);a=z+18.5;}GA.push([a,z1]);} // ZS 階段の上り口、GA 左の高欄がある所
  {const k=blocked.length;for(const [a,b] of GA)solidBox(xa+.22,(a+b)/2,.45,b-a,1.05,cm,H);blocked.length=k;blocked.push([xa-.005,xa+.445,z0,z1]);} // 下の道の物の置き場所は、前と同じに決める
  solidBox(xb-.22,(z0+z1)/2,.45,L,1.05,cm,H); // deck parapets (solid)
""")
r("for(const xx of [xa+.22,xb-.22]){const pg=new THREE.PlaneGeometry(L,1.9);pg.rotateY(Math.PI/2);const pm=new THREE.Mesh(pg,pnl);pm.position.set(xx,H+1.05+.95,(z0+z1)/2);worldGroup.add(pm);\n",
"""for(const xx of [xa+.22,xb-.22]){const SG=xx<cx?GA:[[z0,z1]],pp=[],pn=[],pu=[],pi=[];SG.forEach(([a,b],k)=>{for(const [z,y,u] of [[b,0,0],[a,0,1],[a,1.9,1],[b,1.9,0]]){pp.push(0,y,z);pn.push(1,0,0);pu.push(u,y?1:0);}k*=4;pi.push(k,k+1,k+2,k,k+2,k+3);});
      const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));pg.setAttribute('normal',new THREE.Float32BufferAttribute(pn,3));pg.setAttribute('uv',new THREE.Float32BufferAttribute(pu,2));pg.setIndex(pi);const pm=new THREE.Mesh(pg,pnl);pm.position.set(xx,H+1.05,0);worldGroup.add(pm);
""")
r("const np=Math.floor(L/2.5),po=new THREE.InstancedMesh(new THREE.BoxGeometry(.14,2.0,.14),fr,np);for(let i=0;i<np;i++){_m.makeTranslation(xx,H+1.05+1.0,z0+1.25+i*2.5);po.setMatrixAt(i,_m);}",
"""const np=Math.floor(L/2.5),po=new THREE.InstancedMesh(new THREE.BoxGeometry(.14,2.0,.14),fr,np);let ni=0;for(let i=0;i<np;i++){const z=z0+1.25+i*2.5;if(xx<cx&&ZS.some(q=>z>q+15.6&&z<q+18.95))continue;_m.makeTranslation(xx,H+1.05+1.0,z);po.setMatrixAt(ni++,_m);}po.count=ni;
      if(xx<cx)for(const q of ZS)for(const z of [q+15.94,q+18.61]){const e=new THREE.Mesh(new THREE.BoxGeometry(.2,3.05,.2),fr);e.position.set(xx,H+1.52,z);worldGroup.add(shade(e,true,true));} // 入り口の柱
      if(xx<cx)for(const q of ZS)for(const [w,h,d,x,y,z] of [[.2,.92,2.5,xx,H+2.55,q+17.275],[.12,3.4,.12,R0+.3,1.7,q-.1],[.12,3.4,.12,R0+3.1,1.7,q-.1],[2.7,.94,.12,R0+1.7,2.85,q-.1]]){const e=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),fr);e.position.set(x,y,z);worldGroup.add(shade(e,true,true));} // 看板の板（入り口の上）と、上り口の門
""")
r("  for(const zs of [ORG+PITCH*2+BS+4,ORG+PITCH*5+BS+4,ORG+PITCH*8+BS+4]){if(zs+16>z1)continue;stairs(R0+.5,R0+2.9,zs,1,H,cm);\n","  for(const zs of ZS){stairs(R0+.5,R0+2.9,zs,1,H,cm);\n")
r("    const bb=solidBox(R0+1.7,zs+18.6,3,.16,1.1,railMat(),H);}\n","""    const bb=solidBox(R0+1.7,zs+18.6,3,.16,1.1,railMat(),H);
    const k=blocked.length;solidBox(R0+.3,zs+17.27,.16,2.5,1.1,railMat(),H);blocked.length=k;} // 踊り場の外側の柵（前は、ここから落ちた）
""")
# 踊り場の床：階段のいちばん上の段と、高架の床に重なって、ちらついていた
r("    slab(R0+1.7+(xa-R0-1.4)/2-.3,zs+16.85,xa-R0+.2,3.3,H,cm,false);}\n","""    slab(R0+1.7,zs+17.09,3,3.18,H,cm,false);}
  if(VR.st)vstDeck(ZS,R0,xa,H);
""")
# ---- 歩道橋：床の横の柵が、階段の上もふさいでいた。階段の幅だけ開け、床の両はしに柵を足す（前は、はしから落ちた）
r("part(new THREE.BoxGeometry(SL,.08,.08),[H,7.25,1.45],null,rail),","part(new THREE.BoxGeometry(RW+.2,.08,.08),[H,7.25,1.45],null,rail),")
r("part(new THREE.BoxGeometry(SL,.9,.03),[H,6.75,1.45],null,[.38,.44,.5]),part(new THREE.BoxGeometry(SL,.9,.03),[H,6.75,-1.45],null,[.38,.44,.5])];",
"""part(new THREE.BoxGeometry(RW+.2,.9,.03),[H,6.75,1.45],null,[.38,.44,.5]),part(new THREE.BoxGeometry(SL,.9,.03),[H,6.75,-1.45],null,[.38,.44,.5])];
    for(const x of [-1.76,RW+1.76])P_.push(part(new THREE.BoxGeometry(.08,.08,2.98),[x,7.25,0],null,rail),part(new THREE.BoxGeometry(.03,.9,2.9),[x,6.75,0],null,[.38,.44,.5]));
    for(const [x,z] of [[-.1,1.45],[RW+.1,1.45],[-1.76,1.45],[RW+1.76,1.45],[-1.76,-1.45],[RW+1.76,-1.45]])P_.push(part(new THREE.BoxGeometry(.1,1.12,.1),[x,6.76,z],null,rail));""")
r("      box(-1.8,RW+1.8,1.45,1.6,6.2,1.1);box(-1.8,RW+1.8,-1.6,-1.45,6.2,1.1);\n","      box(-.1,RW+.1,1.45,1.6,6.2,1.1);box(-1.8,RW+1.8,-1.6,-1.45,6.2,1.1);box(-1.95,-1.8,-1.6,1.6,6.2,1.1);box(RW+1.8,RW+1.95,-1.6,1.6,6.2,1.1);\n")
# 東西の道をまたぐ歩道橋は、階段が区画の角の外まで伸びて、階段の途中に信号の柱が立っていた。反対の向き（区画の真ん中の方）に下ろす
r("const L2W=vert?(lx,lz)=>[R0+lx,A0+lz]:(lx,lz)=>[A0-lz,R0+lx];","const L2W=vert?(lx,lz)=>[R0+lx,A0+lz]:(lx,lz)=>[A0+lz,R0+RW-lx];")
r("else{mesh.position.set(A0,0,R0);mesh.rotation.y=-Math.PI/2;}","else{mesh.position.set(A0,0,R0+RW);mesh.rotation.y=Math.PI/2;}")
# 階段は、ビルの壁にぴったり付いて、柱や玄関のひさしが突き抜けていた。1.35m ずつ道の側へ寄せ（床は 2.7m 短くなる）、ビルとの間を歩けるようにする
r("function genBridges(){\n","function genBridges(RW=17.3){ // 道の幅 20m の、内側 1.35m ずつ\n")
# 歩道橋をかけるのは広い道だけ。前は細い道にもかけていて、床と階段が、道の近くまで建つビルにめり込んでいた。高架道路の真下（頭がつかえる）、掘り下げた道の上（階段の下に土どめの壁がある）、ドームなどの大きな建物の前も避ける。
# 区画の中のどこにかけるかは、玄関のひさしに階段が重ならない所を選ぶ
r("    const R0=ORG+PITCH*ri,A0=ORG+PITCH*t+BS+8,H=RW/2,SL=RW+3.6;\n    if(Math.hypot((vert?R0+H:A0)-SPAWN.x,(vert?A0:R0+H)-SPAWN.z)<25)continue;\n",
"""    if(!art(ri)||vert&&ri===2||[ri-1,ri].some(k=>LAND[vert?k+','+t:t+','+k]))continue;
    const R0=ORG+PITCH*ri+1.35,H=RW/2,SL=RW+3.6,B0=ORG+PITCH*t+BS,PO=buildings.flatMap(b=>(vert?Math.abs((b.minX+b.maxX)/2-R0-H)<40&&b.maxZ>B0&&b.minZ<B0+32:Math.abs((b.minZ+b.maxZ)/2-R0-H)<40&&b.maxX>B0&&b.minX<B0+32)?bdPorch(b):[]).map(p=>vert?[p[0]-R0,p[1]-R0,p[2],p[3]]:[R0+RW-p[3],R0+RW-p[2],p[0],p[1]]);
    const A0=[8,2.4,18.4,5,14.5].map(o=>B0+o).find(a=>!PO.some(p=>(p[0]<.1&&p[1]>-2||p[1]>RW-.1&&p[0]<RW+2)&&p[2]<a+9.4&&p[3]>a-1.7)&&!DIPS.some(D=>vert?R0<D.x1&&R0+RW>D.x0&&a+12>D.z0&&a-2<D.z1:R0<D.z1&&R0+RW>D.z0&&a+12>D.x0&&a-2<D.x1)&&Math.hypot((vert?R0+H:a)-SPAWN.x,(vert?a:R0+H)-SPAWN.z)>=25);if(A0==null)continue;
""")
# 床の下と階段の前には、街灯や案内標識を立てない（柱が床を突き抜けていた）
r("    const steel=[.42,.5,.56],","    for(const [x0,x1,z0,z1] of [[-1.8,RW+1.8,-1.6,1.6],[-1.9,-.1,11,13.4],[RW+.1,RW+1.9,11,13.4]]){const [ax,az]=L2W(x0,z0),[bx,bz]=L2W(x1,z1);const q=[Math.min(ax,bx),Math.max(ax,bx),Math.min(az,bz),Math.max(az,bz)];blocked.push(q);if(z0>9)VST.free.push(q);}\n    const steel=[.42,.5,.56],")
# 店の前の屋根（アーケード）が、歩道橋の階段に重なっていた
r("const x0=ORG+PITCH*i+BS,z0b=ORG+PITCH*j+BS,side=RND$()<.5;\n","const x0=ORG+PITCH*i+BS,z0b=ORG+PITCH*j+BS,side=RND$()<.5,q=side?[x0,x0+32,z0b-3,z0b+1]:[x0-3,x0+1,z0b,z0b+32];if(bridges.some(b=>b.rails&&b.maxX-1>q[0]&&b.minX+1<q[1]&&b.maxZ-1>q[2]&&b.minZ+1<q[3]))continue;\n")
# 高架道路の階段の前には、街灯を立てない。住宅地では、階段が家と塀に重なっていたので、階段のある 3 区画の敷地を 5m 引っこめる
r("  for(const zs of ZS){stairs(R0+.5,R0+2.9,zs,1,H,cm);\n","  for(const zs of ZS){blocked.push([R0+.2,R0+3.3,zs-2.8,zs]);if(VR.st)VST.free.push([R0+.2,R0+3.3,zs-2.8,zs+18.7]);stairs(R0+.5,R0+2.9,zs,1,H,cm);\n")
r("X1=resi(i+1)?ORG+PITCH*(i+1)+RES.a-.35:x0+32.2,Z0=resi(j)?ORG+PITCH*j+RES.b+.35:z0+.6,Z1=resi(j+1)?ORG+PITCH*(j+1)+RES.a-.35:z0+32.2;\n  const WK=","X1=i===1&&(j===2||j===5||j===8)?ORG+PITCH*2-.4:resi(i+1)?ORG+PITCH*(i+1)+RES.a-.35:x0+32.2,Z0=resi(j)?ORG+PITCH*j+RES.b+.35:z0+.6,Z1=resi(j+1)?ORG+PITCH*(j+1)+RES.a-.35:z0+32.2;\n  const WK=")
# 電線：非常階段の中を通る所には張らない
r("const span=Math.hypot(b.x-a.x,b.z-a.z);if(span>60)continue;","const span=Math.hypot(b.x-a.x,b.z-a.z);if(span>60||VR.st&&vstCross(a.x,a.z,b.x,b.z))continue;")
# 店の日よけ：非常階段のある面には付けない
r("      if(RND$()<.45){const col=pk_([[.62,.12,.1]","      if(RND$()<.45&&!bdSide(RB.gap&&RB.gap.n,f)){const col=pk_([[.62,.12,.1]")
# 草の株と生け垣：階段と上り口の前には植えない
r("if(GRIDMAP[MAPTYPE]&&trRoad(x,z))continue;im.setMatrixAt(k++,_m);}","if(GRIDMAP[MAPTYPE]&&(trRoad(x,z)||VR.st&&vstAt(x,z,.9)))continue;im.setMatrixAt(k++,_m);}")
r("if(!buildings.some(b=>p[0]>b.minX-.5&&p[0]<b.maxX+.5&&p[1]>b.minZ-.5&&p[1]<b.maxZ+.5))hedges.push(p);}}","if(!buildings.some(b=>p[0]>b.minX-.5&&p[0]<b.maxX+.5&&p[1]>b.minZ-.5&&p[1]<b.maxZ+.5)&&!(VR.st&&vstAt(p[0],p[1],p[2]?.4:1.95,p[2]?1.95:.4)))hedges.push(p);}}")
# 道ばたの物の当たり判定に、高さがなかった。階段や歩道橋の上でも、下の塀や木に足を止められていた
r("  bkNear(pos.x,pos.z,r,(it,dx,dz)=>{if(!it.d.solid)return;\n","  bkNear(pos.x,pos.z,r,(it,dx,dz)=>{if(!it.d.solid||pos.y>(it.gy==null?(it.gy=groundY(it.x,it.z)):it.gy)+it.d.he[1]*2*it.s-.05)return;\n")
