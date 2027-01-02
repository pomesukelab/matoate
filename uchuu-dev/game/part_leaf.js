// ================= 木の葉と枝ぶり =================
// 葉の絵は fp/x/lfa.webp・lfb.webp（作り方は asset/leaf/leaf.py。葉を 1 枚ずつ本当の大きさで組んで撮った物）。1 種類につき、枝先を正面から見た絵 f と、横から見た小枝 s の 2 枚。
// 木は「葉のかたまり」をいくつか決めて、幹からそこへ枝を伸ばし、かたまりの表に f、まわりに s を付ける。光の向きと陰は頂点ごとに、かたまりの丸みから決める。
// 遠くの形も同じかたまりから作るので、切りかわっても形が変わらない
// 絵の読み込み：上半分が色、下半分がすけ具合。小さくした絵（ミップ）でも葉の量が変わらないように、すけ具合を 1 枚ずつ直す（直さないと、遠い木が枯れ木のように薄くなる）
const LFT={A:null,B:null,ok:0,n:2};
function lfTex(k,cols){const w=cols*8,h=16,d=new Uint8Array(w*h*4);for(let i=0;i<w*h;i++){d[i*4]=84;d[i*4+1]=104;d[i*4+2]=58;d[i*4+3]=0;}
  const t=new THREE.DataTexture(d,w,h,THREE.RGBAFormat);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.anisotropy=MOB?2:4;t.needsUpdate=true;
  fetch('fp/x/lf'+k+'.webp').then(r=>{if(!r.ok)throw 0;return r.blob();}).then(b=>createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'})).then(im=>{
    const W=im.width,H=im.height/2,[c,x]=lfCv(W,H*2);x.drawImage(im,0,0);const C=x.getImageData(0,0,W,H).data,A=x.getImageData(0,H,W,H).data,D=new Uint8Array(C.buffer);for(let i=0;i<W*H;i++)D[i*4+3]=A[i*4];cvx(im,c);
    t.dispose();t.mipmaps=lfMips(D,W,H,cols);t.image=t.mipmaps[0];t.minFilter=THREE.LinearMipmapLinearFilter;t.needsUpdate=true;if(TXF)t.onUpdate=()=>{t.onUpdate=null;t.mipmaps=[];t.image={data:null,width:W,height:H};};LFT.ok++;}).catch(()=>{});
  return LFT[k.toUpperCase()]=t;}
function lfCv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d',{willReadFrequently:true})];}
function lfMips(d,w,h,cols){const L=[{data:d,width:w,height:h}],T=107,N=cols*2,q=new Float32Array(N); // T: 透けるかどうかの境（alphaTest .42）
  const tile=(D,W,H,n)=>{const tw=W/cols,th=H/2,cx=n%cols,cy=n/cols|0,hs=new Uint32Array(256);for(let y=0;y<th;y++)for(let x=0,o=((cy*th+y)*W+cx*tw)*4+3;x<tw;x++,o+=4)hs[D[o]]++;return hs;};
  for(let n=0;n<N;n++){const hs=tile(d,w,h,n);let s=0;for(let i=T;i<256;i++)s+=hs[i];q[n]=s/(w/cols*h/2);}
  let raw=d;while(w>1||h>1){const W=Math.max(1,w>>1),H=Math.max(1,h>>1),o=new Uint8Array(W*H*4),sx=w>1?4:0,sy=h>1?w*4:0;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const a=(y*(h>1?2:1)*w+x*(w>1?2:1))*4,b=(y*W+x)*4;for(let k=0;k<4;k++)o[b+k]=(raw[a+k]+raw[a+sx+k]+raw[a+sy+k]+raw[a+sx+sy+k]+2)>>2;}
    const D=new Uint8Array(o);if(W/cols>=4&&H/2>=4)for(let n=0;n<N;n++){const hs=tile(o,W,H,n),tot=W/cols*H/2;let s=0,i=255;for(;i>1;i--){s+=hs[i];if(s/tot>=q[n])break;}const k=Math.min(2.6,T/Math.max(i,8)),tw=W/cols,th=H/2,cx=n%cols,cy=n/cols|0;for(let y=0;y<th;y++)for(let x=0,p=((cy*th+y)*W+cx*tw)*4+3;x<tw;x++,p+=4)D[p]=Math.min(255,o[p]*k);}
    else for(let p=3;p<D.length;p+=4)D[p]=Math.min(255,o[p]*1.6);
    L.push({data:D,width:W,height:H});raw=o;w=W;h=H;}
  return L;}
// 絵の場所：[列, 列の数]。葉の色 lf は、絵の色にかける
const LFS={
  treeS:  {t:[0,4],K:9, rk:.50,low:-.45,lf:[1.05,1.08,.98]},
  broad:  {t:[0,4],K:14,rk:.42,low:-.40,lf:[.92,.98,.92]},
  zelkova:{t:[1,4],K:14,rk:.42,low:-.35,lf:[1,1,1]},
  ginkgo: {t:[2,4],K:10,rk:.62,low:-.80,lf:[1,1,1]},
  cherry: {t:[3,4],K:13,rk:.42,low:-.42,lf:[1.02,.965,.99],flat:.75},
  pine:   {t:[0,2],K:9, rk:.46,low:-.35,lf:[1,1,1],pad:true},
  conifer:{t:[1,2],K:44,lf:[1,1,1]}};
// q: 0 近く（スマホ・VR）、1 近く（PC）、2 遠く、3 もっと遠く（VR）、4 影を落とすだけの形（ふさ 1 つに、上を向いた札が 1 枚）
function lfTree(name,sp,q){const S=LFS[name],rnd=mulberry32(name.length*7919+name.charCodeAt(0)*131+name.charCodeAt(2)),R=(a,b)=>a+rnd()*(b-a),Y=new V3(0,1,0),far=q>=2;
  const P=[],N=[],U=[],C=[],IB=[],IL=[],add=(p,n,u,v,c)=>{P.push(p.x,p.y,p.z);N.push(n.x,n.y,n.z);U.push(u,v);C.push(c[0],c[1],c[2]);return P.length/3-1;};
  const bark=(sp.bark||[.62,.56,.5]).map(v=>v*1.45),tA=new V3();
  const tube=(pts,rad,seg)=>{const base=P.length/3;let vl=0;for(let i=0;i<pts.length;i++){const p=pts[i],d=(i<pts.length-1?tA.copy(pts[i+1]).sub(p):tA.copy(p).sub(pts[i-1])).normalize(),ax=new V3().crossVectors(d,Math.abs(d.y)>.95?new V3(1,0,0):Y).normalize(),ay=new V3().crossVectors(d,ax);if(i>0)vl+=p.distanceTo(pts[i-1]);const ru=Math.max(1,Math.round(rad[0]*10));
      for(let j=0;j<=seg;j++){const a=j/seg*Math.PI*2,n=new V3().addScaledVector(ax,Math.cos(a)).addScaledVector(ay,Math.sin(a));add(new V3().copy(p).addScaledVector(n,rad[i]),n,j/seg*ru,vl*.6,bark);}}
    for(let i=0;i<pts.length-1;i++)for(let j=0;j<seg;j++){const a=base+i*(seg+1)+j,b=a+seg+1;IB.push(a,a+1,b,a+1,b+1,b);}};
  const [tc,tn]=S.t,uv=(row,u,v)=>[(tc+u)/tn,(row+1-v)/2]; // u: 0〜1、v: 0 が根もと
  // 札 1 枚。o 根もと（s）か中心（f）、d 伸びる向き、w 横の向き、L 長さ、W 幅、nf(点)=光の向き、cf(点)=色、uw 絵の横を使う幅、bend 先の垂れ
  const card=(row,o,d,w,L,W,nf,cf,uw,bend,mir)=>{const c=row?0:.5,a=[],hs=bend?3:2;for(let i=0;i<hs;i++){const v=i/(hs-1);for(const s of [-1,1]){const p=o.clone().addScaledVector(d,(v-c)*L).addScaledVector(w,s*W*.5);if(bend)p.y-=bend*L*v*v;const [uu,vv]=uv(row,.5+s*.5*(uw||1)*(mir?-1:1),v);a.push(add(p,nf(p),uu,vv,cf(p)));}}
    for(let i=0;i<hs-1;i++){const k=i*2;IL.push(a[k],a[k+1],a[k+3],a[k],a[k+3],a[k+2]);}};
  // 幹：根もとが広がり、少し曲がりながら細くなる
  const nT=q===1?8:far?3:5,wob=(sp.wob||.05)*sp.h*.32,ph=R(0,6),bx=R(-1,1)*wob,bz=R(-1,1)*wob,top=sp.cone?sp.h*1.02:Math.min(sp.h+.35,sp.cy+(S.pad?0:.2)),trunk=t=>new V3(Math.sin(t*2.6+ph)*wob*t+bx*t,-.2+(top+.2)*t,Math.cos(t*2.2+ph)*wob*t+bz*t),x0=trunk(0);
  {const p=[],r=[];for(let i=0;i<=nT;i++){const t=i/nT,v=trunk(t);v.x-=x0.x*(1-t);v.z-=x0.z*(1-t);p.push(v);r.push(sp.r*(sp.cone?1-.95*t:1-.52*t)*(i===0?1.38:1));}tube(p,r,q===1?10:far?4:7);}
  const tp=t=>{const v=trunk(t);v.x-=x0.x*(1-t);v.z-=x0.z*(1-t);return v;};
  const lc=S.lf,out=new V3(),tmp=new V3();
  if(sp.cone){ // 杉：円すいの面に、葉のふさをらせんに並べる。ふさの場所は、近くの形も遠くの形も同じ。外向きの札は、近くではまん中を盛り上げて、板に見えないようにする
    const RM=sp.crown[0]*.84,y0=sp.h*.155,K=S.K,cl=[],h_=new V3();
    for(let i=0;i<K;i++){const t=(i+R(.25,.75))/K,rt=RM*Math.pow(1-t,.80)*Math.min(1,.60+t*3.4)+.12,az=i*2.39996+R(-.30,.30),y=y0+(top-.45-y0)*t,q_=rt*R(.80,1.12),o=new V3(Math.cos(az),0,Math.sin(az)),r=(.24*rt+.46)*R(.88,1.14),a=tp((y+.2)/(top+.2));
      cl.push({t,o,a,r,L:q_,c:a.clone().addScaledVector(o,Math.max(.05,q_-r*.42)).addScaledVector(Y,q_*(-.12+.38*t)),v:R(.84,1.14)});}
    // 光の向き：ふさの丸みと、木全体の丸みを混ぜる。陰：ふさの下がわと、幹の近くを暗く
    const nfc=k=>p=>{h_.set(p.x-k.a.x,0,p.z-k.a.z).normalize();return new V3((p.x-k.c.x)/k.r*.70+h_.x*.62,(p.y-k.c.y)/k.r*.70+.26,(p.z-k.c.z)/k.r*.70+h_.z*.62).normalize();};
    const cfc=(k,m)=>p=>{const h=clamp((p.y-k.c.y)/k.r*.42+.5,0,1),e=clamp(Math.hypot(p.x-k.a.x,p.z-k.a.z)/(k.L+k.r*.35),0,1),a=k.v*m*(.74+.36*h)*(.56+.48*e)*(.90+.10*k.t);return [lc[0]*a*1.02,lc[1]*a,lc[2]*a*(1.03-.08*h)];};
    // 外向きの札。b まん中を盛り上げる高さ（0 なら平ら）
    const puff=(k,o,n,g,s,b,nf,cf,mir)=>{const u0=Y.clone().addScaledVector(n,-n.y).normalize(),w0=new V3().crossVectors(u0,n),d=u0.clone().multiplyScalar(Math.cos(g)).addScaledVector(w0,Math.sin(g)),w=new V3().crossVectors(n,d);
      if(!b)return card(0,o,d,w,s,s,nf,cf,1,0,mir);
      const a=[];for(const [x,v] of [[-1,0],[1,0],[1,1],[-1,1],[0,.5]]){const p=o.clone().addScaledVector(d,(v-.5)*s).addScaledVector(w,x*s*.5).addScaledVector(n,x?-b:b*.7),[uu,vv]=uv(0,.5+x*.5*(mir?-1:1),v);a.push(add(p,nf(p),uu,vv,cf(p)));}
      for(let i=0;i<4;i++)IL.push(a[i],a[(i+1)&3],a[4]);};
    // 横へ出る小枝
    const twig=(k,az,el,L,W,at_,nf,cf,mir)=>{const h=k.o.clone().applyAxisAngle(Y,az),d=h.clone().multiplyScalar(Math.cos(el)).addScaledVector(Y,Math.sin(el)),w0=new V3(-h.z,0,h.x),u=new V3().crossVectors(w0,d).normalize(),g=R(-.75,.75);card(1,k.c.clone().addScaledVector(d,-L*at_),d,w0.multiplyScalar(Math.cos(g)).addScaledVector(u,Math.sin(g)),L,W,nf,cf,.74,0,mir);};
    cl.forEach((k,i)=>{const big=q===3?1.42:q===4?1.15:1,nf=nfc(k),c1=cfc(k,1),c2=cfc(k,.74),tl=.40+.25*k.t,nn=e=>k.o.clone().multiplyScalar(Math.cos(e)).addScaledVector(Y,Math.sin(e));if(q>=3&&i&1)return;
      if(!far&&k.t<.55)tube([k.a,k.c.clone().addScaledVector(k.o,-k.r*.2)],[sp.r*.17*(1-k.t*.6),.018],3);
      const s=k.r*2.45*big;puff(k,k.c.clone().addScaledVector(k.o,k.r*.10),nn(tl+R(-.14,.14)),R(-.30,.30),s*R(.93,1.08),far?0:k.r*.26,nf,c1,i&1);
      if(!far){puff(k,k.c.clone().addScaledVector(k.o,-k.r*.42).addScaledVector(Y,k.r*.34),nn(tl+.55),R(-.5,.5),s*.92,0,nf,c2,!(i&1));
        for(const e of q===1?[-.62,.05,.70]:[-.46,.50])twig(k,e+R(-.15,.15),-.22+.75*k.t+R(-.16,.16),k.r*R(1.75,2.05),k.r*1.42,.42,nf,c1,rnd()<.5);
        if(q===1)for(const e of [-1,1]){const w=new V3(-k.o.z,0,k.o.x),o=k.c.clone().addScaledVector(w,e*k.r*.58).addScaledVector(Y,-k.r*.22);puff(k,o,nn(tl-.25).addScaledVector(w,e*.55).normalize(),R(-.4,.4),s*.62,k.r*.16,nf,c1,e>0);}}
      else if(q===2?i%2===0:q===3&&i%4===0)twig(k,R(-.3,.3),-.20+.75*k.t+R(-.14,.14),k.r*2.15*big,k.r*1.55*big,.42,nf,c1,i&2);});
    const o=tp(1),nf=p=>new V3(p.x-o.x,.9,p.z-o.z).normalize(),cf=()=>lc;for(let k=0;k<(far?2:3);k++){const a=k*Math.PI/(far?2:3)+.3;card(1,new V3(o.x,o.y-1.5,o.z),Y,new V3(Math.cos(a),0,Math.sin(a)),2.5,1.35,nf,cf,.74,0,k&1);}
  }else{
    const [ax,ay,az]=sp.crown,cc=new V3(tp(1).x*.6,sp.cy,tp(1).z*.6),K=S.K,cl=[],rb=Math.min(ax,ay*(S.pad?1.6:1.15));
    for(let i=0;i<K;i++){const y=1-(i+.5)/K*(1-S.low),th=i*2.39996+R(-.35,.35),s=Math.sqrt(Math.max(0,1-y*y)),r=R(.60,.74)*(i%4===3?.82:1);cl.push({c:new V3(Math.cos(th)*s*ax*r,y*ay*r*(S.flat||1),Math.sin(th)*s*az*r).add(cc),r:rb*S.rk*R(.90,1.14),v:R(.88,1.10)});}
    // 光の向き：かたまりの丸みと、木全体の丸みを混ぜる。陰：かたまりの下と、木の内がわを暗く
    const nfc=(k,up)=>p=>{out.set(p.x-cc.x,(p.y-cc.y)*1.1,p.z-cc.z).normalize();return new V3((p.x-k.c.x)/k.r*.75+out.x*.55,(p.y-k.c.y)/k.r*.75+out.y*.55+up,(p.z-k.c.z)/k.r*.75+out.z*.55).normalize();};
    const cfc=(k,m)=>p=>{const h=clamp((p.y-k.c.y)/k.r*.5+.5,0,1),e=clamp(Math.hypot((p.x-cc.x)/ax,(p.y-cc.y)/(ay*1.05),(p.z-cc.z)/az),0,1),g=clamp((p.y-cc.y)/ay*.5+.5,0,1),a=k.v*(m||1)*(.68+.32*h)*(.50+.50*Math.pow(e,1.4))*(.84+.16*g);return [lc[0]*a*1.02,lc[1]*a,lc[2]*a*(1.04-.08*h)];};
    cl.forEach((k,i)=>{const o_=k.c.clone().sub(cc),dl=o_.length();o_.normalize();
      // 枝：幹の途中から、かたまりのまん中へ
      if(!far||i<(q===2?6:q===4?0:3)){const t0=clamp(sp.b0+(sp.b1-sp.b0)*clamp((k.c.y-(sp.cy-ay*.6))/(ay*1.5),0,1)+R(-.04,.04),.2,.97),p0=tp(t0),L=p0.distanceTo(k.c),m=p0.clone().lerp(k.c,.45);m.y+=L*(S.pad?-.02:.10)-(k.c.y<p0.y?0:L*.05);const r0=sp.r*R(.34,.46)*(1-t0*.25),e=k.c.clone().addScaledVector(o_,k.r*.35);
        const pt=t=>{const a=p0.clone().lerp(m,t),b=m.clone().lerp(e,t);return a.lerp(b,t);},n=far?1:q===1?5:3,L_=[],r=[];for(let j=0;j<=n;j++){L_.push(pt(j/n));r.push(r0*(1-j/n*.80));}tube(L_,r,far?3:q===1?6:4);}
      const nU=S.pad?.55:.12,nf=nfc(k,nU),cf=cfc(k),cD=cfc(k,.72);
      const dirs=(n,off,lo)=>{const D=[];for(let j=0;j<n;j++){const y=1-(j+.5)/n*(1-lo),a=j*2.39996+off,s=Math.sqrt(Math.max(0,1-y*y)),v=new V3(Math.cos(a)*s,y,Math.sin(a)*s);D.push(v);}return D;};
      if(S.pad){ // 松：横に広がる棚。上から見た札を 2 段と、まわりへ伸びる小枝
        for(let j=0;j<(far?1:q===1?3:2);j++){const a=R(0,6.283),d=new V3(Math.cos(a),R(-.12,.12),Math.sin(a)).normalize(),w=new V3(-Math.sin(a),R(-.12,.12),Math.cos(a)).normalize(),o=k.c.clone();o.y+=(j-.5)*k.r*.24;card(0,o,d,w,k.r*2.1*(1-j*.12),k.r*2.1*(1-j*.12),nf,j?cD:cf,1,0,rnd()<.5);}
        const n=q===4?0:far?3:q===1?8:5,a0=R(0,6.283);for(let j=0;j<n;j++){const a=a0+j/n*6.283+R(-.2,.2),el=R(.10,.55),d=new V3(Math.cos(a)*Math.cos(el),Math.sin(el),Math.sin(a)*Math.cos(el)),h=new V3(-Math.sin(a),0,Math.cos(a)),u=new V3().crossVectors(h,d).normalize(),g=R(.5,1.25)*(j&1?1:-1),w=h.multiplyScalar(Math.cos(g)).addScaledVector(u,Math.sin(g));card(1,k.c.clone().addScaledVector(d,-k.r*.12),d,w,k.r*1.30,k.r*1.30,nf,cf,1,0,rnd()<.5);}}
      else if(q===4){const v=o_.clone().multiplyScalar(.55).addScaledVector(Y,.9).normalize(),a=R(0,6.283),h=new V3().crossVectors(v,Math.abs(v.y)>.9?new V3(1,0,0):Y).normalize(),u=new V3().crossVectors(v,h),d=h.clone().multiplyScalar(Math.cos(a)).addScaledVector(u,Math.sin(a)),s=k.r*2.25;card(0,k.c,d,new V3().crossVectors(v,d),s,s,nf,cf,1,0,i&1);}
      else{const nF=far?(q===2?2:1):q===1?6:3,nS=far?(q===2?3:1):q===1?9:5,big=far?(q===2?1.16:1.42):1;
        // 表の札：かたまりの外がわを向く
        for(const v of dirs(nF,R(0,6.283),-.25)){v.addScaledVector(o_,.9).addScaledVector(Y,.10).normalize();const a=R(0,6.283),h=new V3().crossVectors(v,Math.abs(v.y)>.9?new V3(1,0,0):Y).normalize(),u=new V3().crossVectors(v,h),d=h.clone().multiplyScalar(Math.cos(a)).addScaledVector(u,Math.sin(a)),w=new V3().crossVectors(v,d),s=k.r*R(1.55,1.90)*big;card(0,k.c.clone().addScaledVector(v,k.r*R(.34,.62)),d,w,s,s,nf,cf,1,0,rnd()<.5);}
        // まわりの小枝：かたまりのまん中から、四方へ伸びる
        for(const v of dirs(nS,R(0,6.283),-.62)){v.addScaledVector(o_,.55).normalize();const h=new V3().crossVectors(v,Math.abs(v.y)>.9?new V3(1,0,0):Y).normalize(),u=new V3().crossVectors(v,h),a=R(-1.2,1.2),w=h.multiplyScalar(Math.cos(a)).addScaledVector(u,Math.sin(a)),s=k.r*R(1.30,1.62)*big;card(1,k.c.clone().addScaledVector(v,-k.r*.18),v,w,s,s,nf,cf,1,0,rnd()<.5);}}});
    // 奥：まん中に暗い葉を置いて、向こうが透けすぎないようにする
    if(q===4){const s=Math.min(ax,az)*1.5;if(!S.pad)card(0,cc,new V3(1,0,.2).normalize(),new V3(-.2,0,1).normalize(),s,s,nfc({c:cc,r:rb},.1),()=>lc,1,0,false);}
    else if(!S.pad){const n=far?(q===2?3:2):4,k={c:cc,r:rb,v:.62};for(let j=0;j<n;j++){const a=j/n*Math.PI+.4,d=new V3(R(-.2,.2),1,R(-.2,.2)).normalize(),w=new V3(Math.cos(a),0,Math.sin(a)),s=Math.min(ax,ay)*1.45;card(0,cc.clone().addScaledVector(Y,ay*R(-.1,.15)),d,w,s,s*ax/Math.min(ax,ay)*.95,nfc(k,.1),cfc(k),1,0,j&1);}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
  g.setIndex([...IB,...IL]);g.addGroup(0,IB.length,0);g.addGroup(IB.length,IL.length,1);g.computeBoundingSphere();return g;}
// ---- 低い草木（lfc.webp）。場所は [列, 段]：生け垣 00、しだ 10、草 20、葦 30、野の花 01、笹 11、花だけ 21、生け垣の小枝 31
const LFC={hedge:[0,0],fern:[1,0],grass:[2,0],reed:[3,0],flower:[0,1],sasa:[1,1],bloom:[2,1],twig:[3,1]};
const lfR=(k,u,v)=>[(LFC[k][0]+.008+u*.984)/4,(LFC[k][1]+1-(.004+v*.99))/2];
// 札を足していく入れ物。q(絵, まん中か根もと, 縦の向き, 横の向き, 高さ, 幅, 光の向き, 色, 根もとか)
function lfNew(){const P=[],N=[],U=[],C=[],I=[];const L={P,N,U,C,I,q(k,o,d,w,h,W,n,c,root,mir){const b=P.length/3,r=root?0:.5;for(const [s,t] of [[-1,0],[1,0],[1,1],[-1,1]]){P.push(o.x+d.x*(t-r)*h+w.x*s*W*.5,o.y+d.y*(t-r)*h+w.y*s*W*.5,o.z+d.z*(t-r)*h+w.z*s*W*.5);const m=typeof n==='function'?n(P.length/3-1):n;N.push(m.x,m.y,m.z);U.push(...lfR(k,.5+(mir?-.5:.5)*s,t));const e=c.length>3?c[3]+(1-c[3])*t:1;C.push(c[0]*e,c[1]*e,c[2]*e);}I.push(b,b+1,b+2,b,b+2,b+3);},
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeBoundingSphere();return g;}};return L;}
// 刈りこんだ生け垣：中の箱（葉を敷き詰めた絵）に、葉の札を面にそって付け、上のふちから小枝を少し出す。L 長さ、H 高さ、D 厚み
function lfHedge(L,H,D,n,seed){const G=lfNew(),rnd=mulberry32(seed),R=(a,b)=>a+rnd()*(b-a),x=L/2,z=D/2-.02,y=H-.02,ic=[.09,.15,.06],Y=new V3(0,1,0);
  const f=(a,b,c,d,m)=>{const o=G.P.length/3;for(const v of [a,b,c,d]){G.P.push(...v);G.N.push(...m);G.U.push(0,0);const e=.55+.45*Math.min(1,v[1]/H*1.4);G.C.push(ic[0]*e,ic[1]*e,ic[2]*e);}G.I.push(o,o+1,o+2,o,o+2,o+3);};
  f([-x,0,z],[x,0,z],[x,y,z],[-x,y,z],[0,0,1]);f([x,0,-z],[-x,0,-z],[-x,y,-z],[x,y,-z],[0,0,-1]);f([-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z],[0,1,0]);f([x,0,z],[x,0,-z],[x,y,-z],[x,y,z],[1,0,0]);f([-x,0,-z],[-x,0,z],[-x,y,z],[-x,y,-z],[-1,0,0]);const nIn=G.I.length;
  const A=[L*H,L*H,L*D*1.3,H*D,H*D],T=A.reduce((a,b)=>a+b);let e=0;for(let s=0;s<5;s++){const m=Math.round(n*A[s]/T);for(let i=0;i<m;i++){const S=R(.44,.60),u=(i+R(.1,.9))/m*2-1,v=(i*.618+R(0,.2))%1,hy=S*.42+(H-S*.62)*v;let c,k;
      if(s<2){k=new V3(0,0,s?-1:1);c=new V3(u*(x-.12),hy,(z+.035)*k.z);}else if(s===2){k=new V3(0,1,0);c=new V3(u*(x-.10),y+.035,(v-.5)*D*.7);}else{k=new V3(s===3?1:-1,0,0);c=new V3((x+.03)*k.x,hy,u*z*.5);}
      const g=new V3(k.x+R(-.26,.26),k.y+R(-.10,.34),k.z+R(-.26,.26)).normalize(),a=R(0,6.283),h=new V3().crossVectors(g,Math.abs(g.y)>.9?new V3(1,0,0):Y).normalize(),w=new V3().crossVectors(g,h),d=h.clone().multiplyScalar(Math.cos(a)).addScaledVector(w,Math.sin(a)),q=new V3().crossVectors(g,d),b=R(.82,1.10)*(.66+.34*Math.min(1,c.y/H*1.25));
      G.q('hedge',c,d,q,S,S,new V3(k.x,k.y+.30,k.z).normalize(),[b,b,b],false,rnd()<.5);e++;}}
  const m=Math.round(L*3.2);for(let i=0;i<m;i++){const a=R(-.7,.7),s=R(.20,.36),b=R(.95,1.2);G.q('twig',new V3(((i+R(0,1))/m-.5)*(L-.1),y-s*.42,R(-.8,.8)*z),new V3(R(-.22,.22),1,R(-.22,.22)).normalize(),new V3(Math.cos(a),0,Math.sin(a)),s,s,new V3(R(-.5,.5),.75,R(-.7,.7)).normalize(),[b*.74,b*.76,b*.68],true,i&1);}
  const g=G.geo();g.addGroup(0,nIn,0);g.addGroup(nIn,G.I.length-nIn,1);return g;}
// 低い木（森と渓谷）：地面から盛り上がる丸い茂み。半分は笹
function lfBush(R0,sasa){const G=lfNew(),rnd=mulberry32(sasa?977:431),R=(a,b)=>a+rnd()*(b-a),Y=new V3(0,1,0);
  if(sasa){for(let i=0;i<15;i++){const a=i*2.39996,r=Math.sqrt((i+.4)/15)*R0*1.05,o=new V3(Math.cos(a)*r,-.04,Math.sin(a)*r),b=R(0,3.14),h=R0*R(.72,.95)*(1-.25*r/R0),c=R(.85,1.1);G.q('sasa',o,new V3(R(-.12,.12),1,R(-.12,.12)).normalize(),new V3(Math.cos(b),0,Math.sin(b)),h,h*1.15,new V3(o.x*.35/R0,1,o.z*.35/R0).normalize(),[c,c,c,.45],true,i&1);}return G.geo();}
  for(let i=0;i<34;i++){const t=(i+.5)/34,y=1-t*1.02,a=i*2.39996+R(-.3,.3),s=Math.sqrt(Math.max(0,1-y*y)),k=new V3(Math.cos(a)*s,Math.max(.05,y),Math.sin(a)*s).normalize(),bump=1+.16*Math.sin(a*3+1)+.10*Math.sin(a*5+y*4),c=new V3(k.x*R0*.86*bump,.08+k.y*R0*.72*bump,k.z*R0*.86*bump),g=k.clone().add(new V3(R(-.35,.35),R(-.15,.35),R(-.35,.35))).normalize(),q=R(0,6.283),h=new V3().crossVectors(g,Math.abs(g.y)>.9?new V3(1,0,0):Y).normalize(),w=new V3().crossVectors(g,h),d=h.clone().multiplyScalar(Math.cos(q)).addScaledVector(w,Math.sin(q)),S=R0*R(.62,.86),b=R(.80,1.12)*(.52+.48*Math.min(1,c.y/(R0*.75)));
    G.q('hedge',c,d,new V3().crossVectors(g,d),S,S,new V3(k.x,k.y+.25,k.z).normalize(),[b*1.02,b*1.04,b*.9],false,i&1);}
  for(let i=0;i<14;i++){const a=i*2.39996+R(-.2,.2),el=.30+1.15*i/13,d=new V3(Math.cos(a)*Math.cos(el),Math.sin(el),Math.sin(a)*Math.cos(el)),g=R(-1,1),h=new V3(-Math.sin(a),0,Math.cos(a)),u=new V3().crossVectors(h,d),b=R(.9,1.15),S=R0*R(.62,.85);G.q('twig',d.clone().multiplyScalar(R0*.42).setY(Math.sin(el)*R0*.38),d,h.multiplyScalar(Math.cos(g)).addScaledVector(u,Math.sin(g)),S,S,new V3(d.x,d.y+.4,d.z).normalize(),[b,b,b*.9],true,i&1);}
  return G.geo();}
// しだ：葉がまわりへ弧をえがいて広がる。葉 1 枚は、折れ曲がる帯
function lfFern(R0,n){const G=lfNew(),rnd=mulberry32(613),R=(a,b)=>a+rnd()*(b-a);for(let f=0;f<n;f++){const a=f/n*6.2832+R(-.25,.25),L=R0*R(.72,1.0),lift=R(.55,.95),d=new V3(Math.cos(a),0,Math.sin(a)),w=new V3(-d.z,R(-.18,.18),d.x),S=4,b=G.P.length/3,W=L*.62,k=R(.82,1.1);
    for(let i=0;i<=S;i++){const t=i/S,r=L*(t*.92),y=L*lift*(Math.sin(t*2.35)*.62)-.02;for(const s of [-1,1]){G.P.push(d.x*r+w.x*s*W*.5,y+w.y*s*W*.5,d.z*r+w.z*s*W*.5);G.N.push(d.x*.35,.94,d.z*.35);G.U.push(...lfR('fern',.5+.5*s,t));const e=k*(.45+.55*Math.min(1,t*1.8));G.C.push(e,e,e);}}
    for(let i=0;i<S;i++){const q=b+i*2;G.I.push(q,q+1,q+3,q,q+3,q+2);}}
  return G.geo();}
// 草の株、葦、野の花：まん中で交わる札
function lfTuft(k,w,h,n){const G=lfNew();for(let a=0;a<n;a++){const q=a*Math.PI/n+.2;G.q(k,new V3(0,-.03,0),new V3(Math.sin(a*2.1)*.10,1,Math.cos(a*2.1)*.10).normalize(),new V3(Math.cos(q),0,Math.sin(q)),h,w,new V3(0,1,0),[1,1,1,.72],true,a&1);}return G.geo();}
