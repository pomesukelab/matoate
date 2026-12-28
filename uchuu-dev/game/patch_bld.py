# ビル（part_bld.js）
i=s.index("const facMats={};\n");j=s.index("function roofTex(){",i);s=s[:i]+open('part_bld.js',encoding='utf-8').read()+"const facMats={};for(const t in TINTS)facMats[t]=[BFM];\n"+s[j:]   # 前の「遠くの壁の絵」（7 種類×色ちがい）は作らない
r("  for(const m of [...Object.values(facMats).flat(),...shopMats])m.emissiveIntensity=m.userData.e0*w.em;","  for(const m of shopMats)m.emissiveIntensity=m.userData.e0*w.em;BFU.e.value.set(w.em,w.night?1:name==='dusk'?.45:0);")
r("for(const m of [...Object.values(facMats).flat(),...shopMats])m.userData.e0=m.emissiveIntensity;","for(const m of shopMats)m.userData.e0=m.emissiveIntensity;")
# 遠くの形
i=s.index("  {const fm=facMats[type][RND$()*facMats[type].length|0];");j=s.index("  mesh.add(lod);worldGroup.add(mesh);rs(rsHash(cx,cz));",i)
s=s[:i]+"""  {RND$();const lg=RBm.far?RBm.far(helo):bdFar(w,d,h,type,shopOK,[.9,.9,.9],REALB.mats.MW,type==='shed'?'corr':'conc',REALB.blank,REALB.front,helo);
    const lm=shade(new THREE.Mesh(lg,BFM),true,true);lod.addLevel(lm,LITE2?0:(h<30?150:h<60?200:240));}
"""+s[j:]
r("    return {mesh,col:new THREE.Color(col[0],col[1],col[2])","    const bk=RB.blank,fr=RB.front;return {mesh,far:q=>bdFar(w,d,h,type,hasShop,col,MW,st.wall,bk,fr,q),col:new THREE.Color(col[0],col[1],col[2])")
# 近くの形
r("(type==='concrete'||type==='apart')&&(si===0||si===1)&&f.L>9)balconies(g,f,yb,yt,FH,type==='concrete'&&RND$()<.6,col);","(type==='concrete'||type==='apart')&&(si===0||si===1)&&f.L>9)balconies(g,f,yb,yt,FH,type==='concrete'&&bdSty(w,d,h,type).gl,col);")
r("      roofTop(g,w,d,h,type);drainpipes(g,w,d,h);\n    }\n    const geo","      bdTrim(g,{SS,P_,fq,RB},w,d,h,type,{H0,FH,shop:hasShop});roofTop(g,w,d,h,type);drainpipes(g,w,d,h);\n    }\n    const geo")
i=s.index("    if(w>9&&d>9){const x=rand(-hw+3,hw-3),z=rand(-hd+3,hd-3);g.col=[.82,.8,.76];");j=s.index("    if(RND$()<.6&&w>7&&d>7",i);s=s[:i]+s[j:]   # 屋上の塔屋は bdTrim で作る
# 円い塔のホテル
r("const uv=g.attributes.uv;for(let q=0;q<uv.count;q++)uv.setXY(q,uv.getX(q)*5,uv.getY(q)*H/(FLOOR_H*4));","const uv=g.attributes.uv,nq=uv.count,ax=new Float32Array(nq*4),cc=new Float32Array(nq*3);for(let q=0;q<nq;q++){uv.setXY(q,uv.getX(q)*48/64,-uv.getY(q)*18/8);ax.set([1,64,7.5,.45],q*4);cc.set([.86,.84,.78],q*3);}g.setAttribute('aux',new THREE.BufferAttribute(ax,4));g.setAttribute('color',new THREE.BufferAttribute(cc,3));")
# VR：遠くの形は、この材質のまま 1 つにまとめる
r("ax=k==='G'?new Float32Array(NV*4):null","ax=k==='G'||E[0].K.m&&E[0].K.m.userData.vwAux?new Float32Array(NV*4):null")
r("const m=vwMerge(farE,'W',VWM);m.frustumCulled=false;","const m=vwMerge(farE,'A',BFM);m.frustumCulled=false;")
# 壁のつぎ足しを減らす（見た目は同じ）：窓と窓の間は 1 枚、上下の階の間も 1 枚
r("""    for(let y=yb;y<yt-.01;y+=fh){const y0=y+sill,y1=Math.min(y0+wh,y+fh-.25);
      fq(g,0,f,0,L,y,y0,0);fq(g,0,f,0,L,y1,Math.min(y+fh,yt),0);
      for(let i=0;i<nb;i++){const c=(i+.5)*bw,a0=c-ww/2,a1=c+ww/2;fq(g,0,f,i*bw,a0,y0,y1,0);fq(g,0,f,a1,(i+1)*bw,y0,y1,0);windowAt(g,f,a0,a1,y0,y1,dp);}}}""","""    let yp=yb;for(let y=yb;y<yt-.01;y+=fh){const y0=y+sill,y1=Math.min(y0+wh,y+fh-.25);
      fq(g,0,f,0,L,yp,y0,0);yp=y1;let ap=0;
      for(let i=0;i<nb;i++){const c=(i+.5)*bw,a0=c-ww/2,a1=c+ww/2;fq(g,0,f,ap,a0,y0,y1,0);ap=a1;windowAt(g,f,a0,a1,y0,y1,dp);}fq(g,0,f,ap,L,y0,y1,0);}
    if(yt>yp)fq(g,0,f,0,L,yp,yt,0);}""")
# れんがの色（だいだい色が強すぎたので、落ち着いた赤茶にする）
r("brick:{wall:'brick',tint:()=>pk_([[1,1,1],[.9,.85,.82],[1.05,.95,.9]])}","brick:{wall:'brick',tint:()=>pk_([[.72,.76,.80],[.62,.66,.70],[.80,.80,.80]])}")
# たてどい：金属の材質だと VR で表面がざらざらに光るので、壁の材質にする
r("g.cyl(2,x,0,z,.06,h,6,[.75,.75,.72]);","g.cyl(7,x,0,z,.06,h,6,[.80,.80,.77]);")
# 近くの屋上：だ円のしみと細かい格子をやめ、3m ごとの目地と、やわらかいむらのあるコンクリートにする。遠くの屋上と同じ建物は、同じ緑の防水にする
i=s.index("function roofTex(){");j=s.index("const roofMat=",i)
s=s[:i]+"""function roofTex(){const N=512,[c,x]=cv(N,N);x.fillStyle='#87857f';x.fillRect(0,0,N,N);x.imageSmoothingQuality='high'; // 6m 四方
  for(const [n,a] of [[3,.20],[7,.17],[17,.13],[46,.11],[128,.12]]){const [q,y]=cv(n+1,n+1),I=y.createImageData(n+1,n+1),R=Array.from({length:n*n},()=>RND$());for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const k=(j*(n+1)+i)*4,v=R[(j%n)*n+i%n]-.5;I.data[k]=I.data[k+1]=v<0?20:235;I.data[k+2]=v<0?16:222;I.data[k+3]=Math.abs(v)*510*a;}y.putImageData(I,0,0);x.drawImage(q,.5,.5,n,n,0,0,N,N);}
  speckle(x,0,0,N,N,2600,.10);for(const p of [0,N/2,N])for(const [w,a] of [[34,.05],[18,.07],[5,.42]]){x.fillStyle=`rgba(34,31,26,${a})`;x.fillRect(p-w/2,0,w,N);x.fillRect(0,p-w/2,N,w);}
  return tex(c);}
"""+s[j:]
r("[(-hw)/6,(hd)/6,hw/6,hd/6,hw/6,-hd/6,-hw/6,-hd/6]);\n    // parapet","[(-hw)/6,(hd)/6,hw/6,hd/6,hw/6,-hd/6,-hw/6,-hd/6],bdSty(w,d,h,type).r[9]<.62?[1,1,1]:[.70,.85,.75]);\n    // parapet")
