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
# 店の入口：天井と左右の壁の面が裏返しで、すき間から向こう側が見えていた
r("g.quad(0,P_(f,c0,H-1.05,0),P_(f,c1,H-1.05,0),P_(f,c1,H-1.05,-.9),P_(f,c0,H-1.05,-.9),0,-1,0);","g.quad(0,P_(f,c0,H-1.05,-.9),P_(f,c1,H-1.05,-.9),P_(f,c1,H-1.05,0),P_(f,c0,H-1.05,0),0,-1,0);")
r("g.quad(0,P_(f,c0,0,-.9),P_(f,c0,0,0),P_(f,c0,H-1.05,0),P_(f,c0,H-1.05,-.9),f.t[0],0,f.t[2]);g.quad(0,P_(f,c1,0,0),P_(f,c1,0,-.9),P_(f,c1,H-1.05,-.9),P_(f,c1,H-1.05,0),-f.t[0],0,-f.t[2]);","g.quad(0,P_(f,c0,0,0),P_(f,c0,0,-.9),P_(f,c0,H-1.05,-.9),P_(f,c0,H-1.05,0),f.t[0],0,f.t[2]);g.quad(0,P_(f,c1,0,-.9),P_(f,c1,0,0),P_(f,c1,H-1.05,0),P_(f,c1,H-1.05,-.9),-f.t[0],0,-f.t[2]);")
# 階の高さを割り切れるようにする（bdFH）。壁に付いた箱の、壁の側の面は、どこからも見えないので作らない。1 階の柱は看板の下まで（前は看板の横の面と重なって、しま模様が出ていた）
r("FH=type==='office'||type==='glass'?3.9:type==='shed'?h:3.1;","FH=type==='shed'?h:bdFH(h-H0,type==='office'||type==='glass');")
r("Math.max(p0[0],p1[0]),y1,Math.max(p0[2],p1[2]),63,col);}","Math.max(p0[0],p1[0]),y1,Math.max(p0[2],p1[2]),o0===0||o0===-.02?63&~(f.n[0]>.5?2:f.n[0]<-.5?1:f.n[2]>.5?32:16):63,col);}")
r("fbox(g,0,f,a0,c0,0,H,0,.12);fbox(g,0,f,c1,a1,0,H,0,.12);","fbox(g,0,f,a0,c0,0,H-1.05,0,.12);fbox(g,0,f,c1,a1,0,H-1.05,0,.12);")
# となりの建物とくっついて見えない面には、窓・柱・店を作らない（blank・low・tight。決めごとは part_bld.js）
r("""        const front=RB.front?nIs(f,RB.front):(si===0||si===2||f.L>14);
        if(hasShop&&front)shopfront(""","""        const front=RB.front?nIs(f,RB.front):(si===0||si===2||f.L>14),lw=bdLow(RB.low,f,H0,FH),tg=RB.tight&&RB.tight.some(n=>nIs(f,n));
        if(lw)fq(g,0,f,0,f.L,0,lw,0);else if(hasShop&&front)shopfront(""")
r("        const yb=H0,yt=h;\n        if(type==='glass')","        const yb=lw||H0,yt=h;\n        if(type==='glass')")
r("else if((type==='concrete'||type==='apart')&&(si===0||si===1)&&f.L>9)balconies(","else if(bdBal(type,si,f.L,tg))balconies(")
r("    const bk=RB.blank,fr=RB.front;return {mesh,far:q=>bdFar(w,d,h,type,hasShop,col,MW,st.wall,bk,fr,q),","    const bk=RB.blank,fr=RB.front,tg_=RB.tight;return {mesh,far:(q,gp)=>bdFar(w,d,h,type,hasShop,col,MW,st.wall,bk,fr,q,tg_,gp),")
r("REALB.blank,REALB.front,helo);","REALB.blank,REALB.front,helo,REALB.tight);")
r("b.fr=REALB.front;b.helo=helo;","b.fr=REALB.front;b.bk=REALB.blank;b.lw=REALB.low;b.tg=REALB.tight;b.helo=helo;")
r("const put=(cx,cz,w,d,h,t,blank,front)=>{if(w<3.6||d<3.6||h<3)return;REALB.blank=blank||null;REALB.front=front||null;addBuilding(cx,cz,w,d,h,t);REALB.blank=null;REALB.front=null;};","const put=(cx,cz,w,d,h,t,blank,front,low,tight)=>{if(w<3.6||d<3.6||h<3)return;REALB.blank=blank||null;REALB.front=front||null;REALB.low=low||null;REALB.tight=tight||null;REALB.noShop=!!low;addBuilding(cx,cz,w,d,h,t);REALB.blank=REALB.front=REALB.low=REALB.tight=null;REALB.noShop=false;};")
r("const lot=(a0,a1,b0,b1,axis,front,h,t,party)=>{","const lot=(a0,a1,b0,b1,axis,front,h,t,party,back)=>{")
r("const box=(u0,u1,v0,v1,hh,isFront)=>{","const rr=nB(bs),tg=back<1.35?[rr]:null,box=(u0,u1,v0,v1,hh,isFront,bk2,lw)=>{const blk=bk2?blank.concat([bk2]):blank;")
r("if(axis==='x')put(ua,va,uw,vd,hh,t,blank,isFront?fr:null);else put(va,ua,vd,uw,hh,t,blank,isFront?fr:null);};","if(axis==='x')put(ua,va,uw,vd,hh,t,blk,isFront?fr:null,lw,tg);else put(va,ua,vd,uw,hh,t,blk,isFront?fr:null,lw,tg);};")
r("box(a0,a1,b0,b0+bs*fd,hf,true);box(a0+rand(0,.8),a1-rand(0,.8),b0+bs*(fd+.05),b1,h,false);}","box(a0,a1,b0,b0+bs*fd,hf,true,rr);box(a0+rand(0,.8),a1-rand(0,.8),b0+bs*(fd+.05),b1,h,false,null,[[...fr,hf]]);}")
r("lot(p0+gap/2,p1-gap/2,b0,bb1,axis,1,Math.min(h,hr?120:60),t,[li>0&&!out[li-1].empty,li<out.length-1&&!out[li+1].empty]);});};","lot(p0+gap/2,p1-gap/2,b0,bb1,axis,1,Math.min(h,hr?120:60),t,[li>0&&!out[li-1].empty,li<out.length-1&&!out[li+1].empty],Math.abs(b1-b0)-dd+.3);});};")
r("put(cx,cz,tw,td,th,t);const g=.15,","put(cx,cz,tw,td,th,t,null,null,[[1,0,ph],[-1,0,ph],[0,1,ph],[0,-1,ph]]);const g=.15,")
r("X1-X0,tz0-g-Z0,ph,'office');put((X0+X1)/2,(tz1+g+Z1)/2,X1-X0,Z1-tz1-g,ph,'office');","X1-X0,tz0-g-Z0,ph,'office',[[0,1]]);put((X0+X1)/2,(tz1+g+Z1)/2,X1-X0,Z1-tz1-g,ph,'office',[[0,-1]]);")
r("put((X0+tx0-g)/2,cz,tx0-g-X0,td,ph,'office');put((tx1+g+X1)/2,cz,X1-tx1-g,td,ph,'office');return;}","put((X0+tx0-g)/2,cz,tx0-g-X0,td,ph,'office',[[1,0],[0,1],[0,-1]]);put((tx1+g+X1)/2,cz,X1-tx1-g,td,ph,'office',[[-1,0],[0,1],[0,-1]]);return;}")
# バルコニーの床と手すりの端が、両はしの壁の外側の面と重なっていた
r("fbox(g,7,f,0,L,y-.18,y,0,dpt);","fbox(g,7,f,.03,L-.03,y-.18,y,0,dpt-.02);")
r("fbox(g,2,f,i*bw,(i+1)*bw,ry+1.05,ry+1.12,dpt-.1,dpt);}","fbox(g,2,f,Math.max(.12,i*bw),Math.min(L-.12,(i+1)*bw),ry+1.05,ry+1.12,dpt-.1,dpt);}")
r("else{fbox(g,7,f,i*bw,(i+1)*bw,ry,ry+1.05,dpt-.12,dpt);}","else{fbox(g,7,f,Math.max(.12,i*bw),Math.min(L-.12,(i+1)*bw),ry,ry+1.05,dpt-.12,dpt);}")
r("if(y<=yb+.1)fbox(g,7,f,0,L,y-.25,y+.02,0,dpt);}}","if(y<=yb+.1)fbox(g,7,f,.03,L-.03,y-.25,y+.02,0,dpt-.02);}}")
# 屋上の水のタンク：塔屋のあるビルでは、塔屋の上に載せる（前は、塔屋の中に半分めり込むことがあった）。大きな設備の箱に重なるときは置かない
i=s.index("    if(RND$()<.6&&w>7&&d>7&&!RB.helo){const x=rand(-hw+2.6,hw-2.6)");j=s.index("    if(h>22&&RND$()<.7&&!RB.helo)",i)
s=s[:i]+"""    if(RND$()<.6&&w>7&&d>7&&!RB.helo){let x=rand(-hw+2.6,hw-2.6),z=rand(-hd+2.6,hd-2.6),y=h;if(rp)if(rp[5]){if(inP(x,z,1.5))y=-1;}else{x=rp[0];z=rp[1];y=h+3.1;}if(y===h&&clr(x-1.4,z-1.4,x+1.4,z+1.4))y=-1;
      if(y>0){for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]])g.box(3,x+a*.95-.06,y,z+b*.95-.06,x+a*.95+.06,y+1.7,z+b*.95+.06,51);
      g.box(3,x-1.05,y+1.6,z-1.05,x+1.05,y+1.72,z+1.05,63);g.cyl(2,x,y+1.72,z,1.25,2.1,16,[.86,.88,.9],true);
      for(let k=0;k<6;k++)g.box(3,x+1.27,y+.3+k*.55,z-.2,x+1.3,y+.33+k*.55,z+.2,63);}}
"""+s[j:]
r("    const n=Math.floor(rand(2,Math.min(9,2+w*d/80)));","    const n=Math.floor(rand(2,Math.min(9,2+w*d/80))),rp=bdSty(w,d,h,type).ph,inP=(x,z,m)=>rp&&Math.abs(x-rp[0])<rp[2]/2+m&&Math.abs(z-rp[1])<rp[3]/2+m,clr=bdClr(RB.gap,w,d);")
r("      if(MOB)continue;g.col=[.88,.88,.85];","      if(MOB||inP(x,z,.6)||clr(x-.5,z-.4,x+.5,z+.4))continue;g.col=[.88,.88,.85];")
r("if(h>22&&RND$()<.7&&!RB.helo){const x=rand(-hw+2,hw-2),z=rand(-hd+2,hd-2);g.cyl(3,x,h,z,.06,7,6);g.cyl(3,x,h+7,z,.12,.18,8,[3.2,.3,.2],true);}","if(h>22&&RND$()<.7&&!RB.helo){const x=rand(-hw+2,hw-2),z=rand(-hd+2,hd-2);if(!clr(x-.2,z-.2,x+.2,z+.2)){g.cyl(3,x,h,z,.06,7,6);g.cyl(3,x,h+7,z,.12,.18,8,[3.2,.3,.2],true);}}")
# ガラスのビル：階ごとの横の桟の端が、角のたての羽と同じ面に重なっていた
r("fbox(g,2,f,0,L,top-.09,top,-.02,.06);continue;}","fbox(g,2,f,.01,L-.01,top-.09,top,-.02,.06);continue;}")
# 歩道橋：横の板の上の面が、床と同じ高さで重なって、ちらついていた。3cm 高くする
r("part(new THREE.BoxGeometry(SL,1,.12),[H,5.7,1.52],null,fas),part(new THREE.BoxGeometry(SL,1,.12),[H,5.7,-1.52],null,fas),","part(new THREE.BoxGeometry(SL,1.06,.12),[H,5.7,1.52],null,fas),part(new THREE.BoxGeometry(SL,1.06,.12),[H,5.7,-1.52],null,fas),")
