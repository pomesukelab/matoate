# 止まっている車（道と駐車場の乗用車、ワゴン車、トラック、バス）
# 1. 窓：前は、窓の始まりと終わりの位置（za・zc）が輪切りの一覧に入っていなかったので、横の窓が車体の色で塗られ、代わりに屋根がガラスになっていた（ワゴン車とバス）。乗用車は、前の窓が車体の色だった
r("for(const q of GH.extra||[])if(!GZ.includes(q))GZ.push(q);","for(const q of [GH.za,GH.zc].concat(LQ<2&&GH.extra||[]))if(!GZ.includes(q))GZ.push(q);")
# 2. 遠くの形（LQ＝1 は 11m から、2 は 32m から）：前は、近くの形を機械で間引いていて、ドアに黒い三角が出たり、車輪が角ばったりしていた。同じ寸法の表から、輪切りの数を減らして作る
r("  function vehicle(V){const g=GB(),p=V.paint,H=V.H,","  function vehicle(V){const LQ=V.q||0,g=GB(),p=V.paint,H=V.H,")
r("const zs=new Set();for(let z=V.zf;z>=V.zr-1e-6;z-=V.dz)zs.add(+z.toFixed(4));\n    for(const q of V.extraZ||[])zs.add(q);for(const [a,b] of V.gaps||[]){zs.add(a);zs.add(b);}",
  "const zs=new Set();if(LQ){for(const q of LQ<2?V.top.concat(V.hw):V.top)zs.add(q[0]);for(const [e,k] of [[V.zf,-1],[V.zr,1]])if(![...zs].some(z=>z!==e&&Math.abs(z-e)<.2))zs.add(+(e+k*.05).toFixed(4));}else for(let z=V.zf;z>=V.zr-1e-6;z-=V.dz)zs.add(+z.toFixed(4));\n    if(!LQ){for(const q of V.extraZ||[])zs.add(q);for(const [a,b] of V.gaps||[]){zs.add(a);zs.add(b);}}")
r("for(const [wz,r] of V.wheels){const ar=r*1.13;for(let t=0;t<=8;t++){const th=t/8*Math.PI;","if(LQ<2)for(const [wz,r] of V.wheels){const ar=r*1.13,NA=LQ?4:8;for(let t=0;t<=NA;t++){const th=t/NA*Math.PI;")
r("const yb=z=>{let y=pw(V.bot,z);for(const [wz,r] of V.wheels){","const HK=LQ?[0,1,3,4,6,8]:null,GH_=LQ?[0,2,3,5]:null,yb=z=>{let y=pw(V.bot,z);if(LQ<2)for(const [wz,r] of V.wheels){")
r("const inGap=z=>(V.gaps||[]).some(","const inGap=z=>!LQ&&(V.gaps||[]).some(")
r("      const R=[[0,b],[hw*.9,b],[hw*.975,b+.05],[hw,lerp(b,sh,.55)],[hw,sh],[hw*.975,lerp(sh,t,.6)],[hw*.9,t-.01],[hw*.5,t+.012],[0,t+.02]];","      let R=[[0,b],[hw*.9,b],[hw*.975,b+.05],[hw,lerp(b,sh,.55)],[hw,sh],[hw*.975,lerp(sh,t,.6)],[hw*.9,t-.01],[hw*.5,t+.012],[0,t+.02]];if(HK)R=HK.map(i=>R[i]);")
r("const side=k=>{const kk=k<8?k:15-k;return kk;};","const side=k=>{const m=K/2,kk=k<m?k:K-1-k;return HK?HK[kk+1]-1:kk;};")
r("      const Q=(slot,x0,y0,x1,y1,col)=>{if(sg>0)","      const Q=(slot,x0,y0,x1,y1,col)=>{if(LQ>1&&slot!==4)return;if(sg>0)")
r("        const R=[[hw,0],[hw-.01,.03],[lerp(hw,rw,.55),h*.82],[rw,h*.97],[rw*.55,h],[0,h+.008]];","        let R=[[hw,0],[hw-.01,.03],[lerp(hw,rw,.55),h*.82],[rw,h*.97],[rw*.55,h],[0,h+.008]];if(GH_)R=GH_.map(i=>R[i]);")
r("const inPil=zm=>(GH.pillars||[]).some(","const inPil=zm=>LQ<2&&(GH.pillars||[]).some(")
r("loft(g,GR,(i,k)=>{const s=k<5?k:GK-2-k;","loft(g,GR,(i,k)=>{const n_=(GK-1)/2,k_=k<n_?k:GK-2-k,s=GH_?GH_[k_+1]-1:k_;")
r("for(const [z,r,dual] of V.wheels)for(const sx of [1,-1]){const hw=pw(V.hw,z),tw=(V.tyreW||.22)*r/.33,x=sx*(hw-tw/2-.035),cy=g0+r;","for(const [z,r,dual] of V.wheels)for(const sx of [1,-1]){const hw=pw(V.hw,z),tw=(V.tyreW||.22)*r/.33,x=sx*(hw-tw/2-.035),cy=g0+r;if(LQ){crWheel(g,LQ,sx,hw,tw,cy,z,r,V.rim||[.7,.71,.73]);continue;}")
r("    if(V.mirror){const [mz,my]=V.mirror;","    if(V.mirror&&LQ===1){const [mz,my]=V.mirror;for(const sx of [1,-1]){const hw=pw(V.hw,mz);crBox(g,6,sx>0?hw-.02:-hw-.17,g0+my,mz-.09,sx>0?hw+.17:-hw+.02,g0+my+.13,mz+.03,p);}}\n    if(V.mirror&&!LQ){const [mz,my]=V.mirror;")
r("    for(const [hz,hy] of V.handles||[])for(const sx","    if(!LQ)for(const [hz,hy] of V.handles||[])for(const sx")
r("    if(V.extra)V.extra(g,g0);","    if(V.extra)V.extra(g,g0,LQ);")
r("  RP.vehicle=vehicle;","""  // 遠くの形に使う、面の少ない箱と車輪
  function crBox(g,s,x0,y0,z0,x1,y1,z1,c){g.quad(s,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],c);g.quad(s,[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],c);g.quad(s,[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],c);g.quad(s,[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],c);g.quad(s,[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],c);}
  function crWheel(g,q,sx,hw,tw,cy,z,r,rim){const T=[.035,.035,.038];if(q>1){g.disc(5,[sx*(hw+.012),cy,z],[sx,0,0],r*1.02,9,T);g.disc(0,[sx*(hw+.020),cy,z],[sx,0,0],r*.56,6,rim.map(v=>v*.55));return;} // いちばん遠く：車体の横に貼る円
    const xo=sx*(hw-.035);g.latheX(5,[[r*.58,0],[r*.96,0],[r,-sx*tw*.2],[r,-sx*tw]],12,xo,cy,z,T);g.disc(0,[xo-sx*.03,cy,z],[sx,0,0],r*.6,12,[.06,.06,.065]);
    for(let k=0;k<5;k++){const a=k/5*6.2832,b0=.42,b1=.16,ri=r*.12,ro=r*.57,p=(b,l)=>[xo-sx*.012,cy+Math.sin(a+b)*l,z+Math.cos(a+b)*l];g.quad(0,p(-b0,ri),p(b0,ri),p(b1,ro),p(-b1,ro),rim);}}
  function crTruck(g,g0,q,BOX,TAIL){const y0=g0+.95,y1=g0+2.75,x=1.07,G=[.75,.76,.77];crBox(g,1,-x,y0,-3.3,x,y1,1.3,BOX);
    if(q<2){for(let k=0;k<=12;k++){const z=1.25-k*.375;for(const s of [1,-1])g.quad(0,[s*(x+.012),y0+.05,z+.03],[s*(x+.012),y0+.05,z-.03],[s*(x+.012),y1-.05,z-.03],[s*(x+.012),y1-.05,z+.03],G);}
      for(const yy of [y0,y1-.06])for(const s of [1,-1])g.quad(0,[s*(x+.02),yy,1.3],[s*(x+.02),yy,-3.3],[s*(x+.02),yy+.06,-3.3],[s*(x+.02),yy+.06,1.3],[.6,.61,.62]);
      g.quad(0,[x-.05,y0+.1,-3.312],[-x+.05,y0+.1,-3.312],[-x+.05,y1-.1,-3.312],[x-.05,y1-.1,-3.312],[.8,.8,.78]);for(const [a,w,c] of [[0,.015,.2],[-.55,.022,.5],[-.25,.022,.5],[.25,.022,.5],[.55,.022,.5]])g.quad(0,[a+w,y0+.12,-3.325],[a-w,y0+.12,-3.325],[a-w,y1-.12,-3.325],[a+w,y1-.12,-3.325],[c,c,c*1.02]);
      g.latheX(0,[[.001,-.5],[.25,-.5],[.25,.5],[.001,.5]],7,-.75,g0+.75,.4,[.55,.56,.58]);crBox(g,0,-1.0,g0+.45,-3.38,1.0,g0+.55,-3.3,[.15,.15,.16]);}
    crBox(g,0,-.7,g0+.6,-3.3,.7,g0+.95,1.4,[.08,.08,.09]);for(const s of [1,-1]){g.quad(4,[s*.95,g0+.62,-3.335],[s*.75,g0+.62,-3.335],[s*.75,g0+.8,-3.335],[s*.95,g0+.8,-3.335],TAIL);for(const z of [-1.15,-2.35])crWheel(g,q,s,1.1,.35,g0+.45,z,.45,[.55,.56,.58]);if(q<2)crBox(g,0,s>0?.95:-1.1,g0+.9,-2.95,s>0?1.1:-.95,g0+.96,-.55,[.1,.1,.11]);}}
  function crBus(g,g0,q){const t=1.28+g0,top=t+1.72;g.quad(3,[-.95,top-.28,5.075],[.95,top-.28,5.075],[.95,top-.08,5.075],[-.95,top-.08,5.075],[2.6,1.4,.25]);for(const [z0,z1] of [[4.85,4.1],[.6,-.15]])g.quad(2,[1.262,g0+.45,z0],[1.262,g0+.45,z1],[1.262,t,z1],[1.262,t,z0]);crBox(g,0,-.9,top+.01,-2.5,.9,top+.28,-.6,[.82,.82,.8]);}
  RP.vehicle=vehicle;""")
r("  RP.car=(type,pi)=>{","  RP.car=(type,pi,LQ)=>{")
r("return vehicle({L:4.5,","return vehicle({q:LQ,L:4.5,");r("return vehicle({L:3.4,","return vehicle({q:LQ,L:3.4,");r("return vehicle({L:6.6,","return vehicle({q:LQ,L:6.6,");r("return vehicle({L:10.5,","return vehicle({q:LQ,L:10.5,")
r("extra:(g,g0)=>{const y0=g0+.95,","extra:(g,g0,q)=>{if(q)return crTruck(g,g0,q,BOX,TAIL);const y0=g0+.95,")
r("extra:(g,g0)=>{const t=1.28+g0,","extra:(g,g0,q)=>{if(q)return crBus(g,g0,q);const t=1.28+g0,")
r("g.geo.userData.keep=true;g.geo.userData.vkey=type;","g.geo.userData.keep=true;g.geo.userData.vkey=type;g.geo.userData.lods=[1,2].map(q=>{const h=REALP.car(type,pi,q).geo;h.userData.keep=true;return h;});")
r("function vwSimp(g,ratio,err){","function vwSimp(g,ratio,err){const LD=g.userData.lods;if(LD)return LD[ratio>.1?0:1]; // 遠くの形を自分で持っている物（車）\n  ")
r("phSim=(g,k,e)=>{if(!VSM.has(","phSim=(g,k,e)=>{if(!g.userData.lods&&!VSM.has(")
