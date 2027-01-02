// ================= 港：コンテナ =================
// 前は 512×128 の絵を貼った箱だった。枠・波板・とびらの棒を形にして、会社のちがう 4 種類の横の面と 3 種類の とびらを、1 枚の絵から使い分ける
// 絵 fp/x/ctr.webp の作り方は asset/port/ctr.py。上半分が色、下半分が「コンテナの色で染める割合」（会社の文字、さび、金具は染めない）
// 波板のでこぼこの光は、形ではなく計算で付ける。1 つの材質なので、描く回数は前（面ごとに 6 回）より少ない
let CTM=null;const CTU=(x,y)=>[x/1024,y/1024];
function ptTex(u,rs,a0=255){ // 色と割合を 1 枚の絵（RGBA）にする。a0 は、絵が届くまでの割合（0 なら、届くまで描かない）
  const t=new THREE.DataTexture(new Uint8Array([176,176,174,a0]),1,1,THREE.RGBAFormat);t.encoding=THREE.sRGBEncoding;t.flipY=false;t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;
  fetch(u).then(r=>{if(!r.ok)throw 0;return r.blob();}).then(b=>createImageBitmap(b,{colorSpaceConversion:'none'})).then(i=>{const W=i.width,H=i.height/2,c=document.createElement('canvas');c.width=W;c.height=H*2;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);const a=x.getImageData(0,0,W,H).data,m=x.getImageData(0,H,W,H).data,o=new Uint8Array(W*H*4);
    for(let k=0;k<o.length;k+=4){o[k]=a[k];o[k+1]=a[k+1];o[k+2]=a[k+2];o[k+3]=m[k];}cvx(i,c);t.dispose();t.image={data:o,width:W,height:H};t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.wrapS=rs?THREE.RepeatWrapping:THREE.ClampToEdgeWrapping;t.wrapT=THREE.ClampToEdgeWrapping;t.anisotropy=MOB?4:8;t.needsUpdate=true;t.onUpdate=()=>{t.onUpdate=null;if(MOB)t.image={data:null,width:W,height:H};};}).catch(()=>{});return t;}
function ctrMat(){if(CTM)return CTM;const m=CTM=new THREE.MeshStandardMaterial({map:ptTex('fp/x/ctr.webp'),roughness:.52,metalness:.18,envMapIntensity:.7});
  m.onBeforeCompile=sh=>{
    sh.vertexShader='attribute vec2 aS;attribute vec4 aC;varying vec3 vCt;varying float vCp;\n'+sh.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\nvColor.xyz=pow(vColor.xyz,vec3(1.45));\n#endif').replace('#include <uv_vertex>',`#include <uv_vertex>
#ifdef USE_INSTANCING_COLOR
 {float h=fract(dot(instanceColor,vec3(127.1,311.7,74.7))),g=fract(h*17.31);vUv+=vec2(aS.y*.1875*floor(g*3.),aS.x*.19921875*floor(h*4.));}
#endif`).replace('#include <defaultnormal_vertex>',`#include <defaultnormal_vertex>
 {vec3 q=aC.xyz;
#ifdef USE_INSTANCING
 q=mat3(instanceMatrix)*q;
#endif
 vCt=normalMatrix*q;vCp=aC.w;}`);
    sh.fragmentShader='varying vec3 vCt;varying float vCp;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nfloat ctM=diffuseColor.a;diffuseColor.a=1.;')
      .replace('#include <color_fragment>','#if defined(USE_COLOR)||defined(USE_INSTANCING_COLOR)\ndiffuseColor.rgb*=mix(vec3(1.),vColor,ctM);\n#endif')
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {float q=vCp/.278,w=fwidth(q),a=fract(q);normal=normalize(normal+vCt*((step(.25,a)-step(.5,a)-step(.75,a))*.72*(1.-smoothstep(.13,.36,w))));}`);};
  return m;}
function ctrGeo(q){ // q=0：近く（枠、へこんだ波板、とびらの棒）、q=1：遠く（箱）
  const L=12.2,H=2.59,D=2.44,P=[],N=[],U=[],S=[],C=[],I=[],K=78.8;
  const quad=(p,n,u,s,c)=>{const b=P.length/3;for(let k=0;k<4;k++){P.push(...p[k]);N.push(...n);U.push(...CTU(u[k][0],u[k][1]));S.push(...(s||[0,0]));C.push(...(c?[c[0],c[1],c[2],c[3+k]]:[0,0,0,0]));}I.push(b,b+1,b+2,b,b+2,b+3);};
  // 1 つの面：f(a,y,o)=面の上の a、高さ y、外への出っぱり o の場所。W 幅、u0・v0 絵の左上、s 種類の動かし方、e へこみ
  const face=(f,n,t,W,u0,v0,s,fr,top,bot,e,wave)=>{const uv=(a,y)=>[u0+.5+a*(K*W-1)/W,v0+1+(H-y)*(202/H)],Q=(a0,a1,y0,y1,o,c)=>quad([f(a0,y0,o),f(a1,y0,o),f(a1,y1,o),f(a0,y1,o)],n,[uv(a0,y0),uv(a1,y0),uv(a1,y1),uv(a0,y1)],s,c),wv=(a0,a1)=>wave?[t[0],t[1],t[2],a0-fr,a1-fr,a1-fr,a0-fr]:null;
    if(q){Q(0,W,0,H,0,wv(0,W));return;}
    Q(0,fr,0,H,0);Q(W-fr,W,0,H,0);Q(fr,W-fr,H-top,H,0);Q(fr,W-fr,0,bot,0);Q(fr,W-fr,bot,H-top,-e,wv(fr,W-fr));
    const lip=(a0,y0,a1,y1,m)=>{const g=[uv(a0,y0),uv(a1,y1)];quad([f(a0,y0,0),f(a1,y1,0),f(a1,y1,-e),f(a0,y0,-e)],m,[g[0],g[1],g[1],g[0]],s);};
    lip(fr,bot,W-fr,bot,[0,1,0]);lip(W-fr,H-top,fr,H-top,[0,-1,0]);lip(fr,H-top,fr,bot,t);lip(W-fr,bot,W-fr,H-top,[-t[0],0,-t[2]]);};
  const h=H/2,l=L/2,d=D/2;
  face((a,y,o)=>[a-l,y-h,d+o],[0,0,1],[1,0,0],L,0,0,[1,0],.16,.11,.17,.045,true);face((a,y,o)=>[l-a,y-h,-d-o],[0,0,-1],[-1,0,0],L,0,0,[1,0],.16,.11,.17,.045,true);
  face((a,y,o)=>[-l-o,y-h,a-d],[-1,0,0],[0,0,1],D,576,816,[0,0],.16,.11,.17,.045,true);
  const df=(a,y,o)=>[l+o,y-h,d-a];face(df,[1,0,0],[0,0,-1],D,0,816,[0,1],.11,.11,.15,.035,false);
  if(!q){const uv=(a,y)=>[.5+a*(K*D-1)/D,817+(H-y)*(202/H)];for(const a of [.46,.93,D-.93,D-.46]){const r=.017,y0=.08,y1=H-.05,b=(a0,o0,a1,o1,n)=>quad([df(a0,y0,o0),df(a1,y0,o1),df(a1,y1,o1),df(a0,y1,o0)],n,[uv(a0,y0),uv(a1,y0),uv(a1,y1),uv(a0,y1)],[0,1]);b(a-r,.012,a+r,.012,[1,0,0]);b(a-r,-.03,a-r,.012,[0,0,1]);b(a+r,.012,a+r,-.03,[0,0,-1]);}
    for(const [a,y] of [[.46,1.118],[D-.93,1.118],[.53,.998],[D-.86,.998]]){const x=a+.40,g=(y0,o0,y1,o1,n)=>quad([df(a,y0,o0),df(x,y0,o0),df(x,y1,o1),df(a,y1,o1)],n,[uv(a,y),uv(x,y),uv(x,y+.01),uv(a,y+.01)],[0,1]);g(y-.018,.045,y+.018,.045,[1,0,0]);g(y+.018,.045,y+.018,.01,[0,1,0]);g(y-.018,.01,y-.018,.045,[0,-1,0]);}}
  const T=[[770,818],[958,818],[958,1018],[770,1018]];quad([[-l,h,d],[l,h,d],[l,h,-d],[-l,h,-d]],[0,1,0],T,null,[.8,0,0,0,L,L,0]);
  const B=[[980,420],[1010,420],[1010,480],[980,480]];quad([[-l,-h,-d],[l,-h,-d],[l,-h,d],[-l,-h,d]],[0,-1,0],B);
  for(let i=1;i<P.length;i+=3)if(P[i]<-h+.001)P[i]-=.012;                                                       // 積んだ箱のすき間（1cm）が、遠くで白い点々にならないように
  const g=new THREE.BufferGeometry();for(const [k,a,n] of [['position',P,3],['normal',N,3],['uv',U,2],['aS',S,2],['aC',C,4]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,n));g.setIndex(I);g.computeBoundingSphere();g.userData.keep=true;return g;}
let CTG=null;function ctrGeos(){if(!CTG){CTG=[ctrGeo(0),ctrGeo(1)];CTG[0].userData.lo=CTG[1];CTG[0].userData.d0=MOB?26:60;CTG[0].userData.vr={d0:28,lo:CTG[1]};}return CTG;}
// ---- 色だけの絵（読めるまでは無地）
function ptImg(u,c0){const c=document.createElement('canvas');c.width=c.height=4;const x=c.getContext('2d');x.fillStyle=c0;x.fillRect(0,0,4,4);const t=new THREE.Texture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.minFilter=THREE.LinearMipmapLinearFilter;t.flipY=false;t.anisotropy=MOB?4:8;t.needsUpdate=true;
  fetch(u).then(r=>{if(!r.ok)throw 0;return r.blob();}).then(b=>createImageBitmap(b,{colorSpaceConversion:'none'})).then(i=>{t.dispose();t.image=i;t.needsUpdate=true;txFree(t,1);}).catch(()=>{});return t;}
// ================= 港：置き場の地面と、ぬった線 =================
// 地面は 24m 四方のコンクリートの絵（asset/port/yard.py）。線は絵に入れず、コンテナの並びに合わせて別の形で重ねる（asset/port/mark.py）：区画の白線と番号、荷役の車が通る黄線と矢印、岸のクレーンのレール
let PTY=null,PTMK=null;function ptYard(){return PTY||(PTY=ptImg('fp/x/yard.webp','#8b8882'));}
function ptMarks(B,Z0,Z1){if(!PTMK){const t=ptTex('fp/x/mark.webp',1,0);PTMK=new THREE.MeshStandardMaterial({map:t,roughness:.86,metalness:0,envMapIntensity:.45,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});}
  const P=[],U=[],I=[],q=(p,u)=>{const b=P.length/3;for(let k=0;k<4;k++){P.push(p[k][0],.034,p[k][1]);U.push(u[k][0]/512,u[k][1]/512);}I.push(b,b+1,b+2,b,b+2,b+3);};
  const lx=(a,b,z,w,v,h)=>q([[a,z+w/2],[b,z+w/2],[b,z-w/2],[a,z-w/2]],[[a*64,v+h],[b*64,v+h],[b*64,v],[a*64,v]]),lz=(a,b,x,w,v,h)=>q([[x-w/2,b],[x+w/2,b],[x+w/2,a],[x-w/2,a]],[[b*64,v],[b*64,v+h],[a*64,v+h],[a*64,v]]);
  const cell=(cx,cz,w,h,u0,v0,u1,v1,r)=>{const c=[[-w/2,h/2],[w/2,h/2],[w/2,-h/2],[-w/2,-h/2]].map(([a,b])=>r===1?[cx-b,cz+a]:r===2?[cx-a,cz-b]:r===3?[cx+b,cz-a]:[cx+a,cz+b]);q(c,[[u0,v1],[u1,v1],[u1,v0],[u0,v0]]);},num=(n,cx,cz,h)=>cell(cx,cz,h*.665,h,n*42.6,192,n*42.6+42.6,256,0),W=[1,30],Y=[33,30];
  [YX0+14,YX0+82].forEach((bx,b)=>{let n=0;for(let z=ORG+64;z<B-60;z+=26){n++;const a=bx-.4,e=bx+51.6;lx(a,e,z-.4,.16,...W);lx(a,e,z+8.35,.16,...W);for(let k=0;k<5;k++)lz(z-.4,z+8.35,bx+k*13-.4,.16,...W);lx(a-1,e+1,z+9.5,.16,...Y);lx(a-1,e+1,z+12.4,.16,...Y);lx(a-1,e+1,z+14.5,.16,...Y);lx(a-1,e+1,z+24.4,.16,...Y);
      for(let k=0;k<2;k++)cell(bx+13+k*26,z+10.95,2.0,2.7,250,258,350,384,n&1?1:3);num(10+b,bx-4.5,z+3.9,2.1);num(n/10|0,bx-3.05,z+3.9,2.1);num(n%10,bx-1.65,z+3.9,2.1);}});
  for(let z=ORG+90,k=0;z<B-70;z+=52,k++)cell(YX0+(k&1?72.4:76.6),z,4.6,2.6,0,258,256,382,k&1?2:0);
  for(const s of [-8,8])lz(Z0,Z1,B-12+s,.95,65,62);lz(Z0,Z1,B-2.1,.8,129,62);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);const m=shade(new THREE.Mesh(g,PTMK),false,true);m.renderOrder=1;worldGroup.add(m);}
// ================= 港：倉庫 =================
// 前は、とびらの絵を貼った箱だった。奥へ引っこんだシャッター（閉じた物 2 種類と、中の荷物が見える開いた物）、荷さばきのひさし、明かり窓、折板の屋根、換気の筒、番号と看板を付ける
// 絵 fp/x/shed.webp の作り方は asset/port/shed.py。横につながる帯は、長さに合わせてくり返す。大きさと当たり判定は前と同じ
let PTS=null;function ptShedMat(){if(!PTS){PTS=new THREE.MeshStandardMaterial({map:ptImg('fp/x/shed.webp','#9da2a4'),vertexColors:true,roughness:.72,metalness:.08,envMapIntensity:.6});PTS.userData.vrPlain=false;}return PTS;}
function ptShed(g,T,w,d,h){const {SS,P_,fq,fbox}=T,WH=[1,1,1],lx=w>=d,FR=lx?[SS[0],SS[1]]:[SS[2],SS[3]],GA=lx?[SS[2],SS[3]]:[SS[0],SS[1]],R=mulberry32(Math.round(w*971+d*577+h*131)),A=(u0,v0,u1,v1)=>[u0,v1,u1,v1,u1,v0,u0,v0].map(v=>v/1024);
  const q=(f,a0,a1,y0,y1,o,u0,v0,u1,v1,c)=>fq(g,8,f,a0,a1,y0,y1,o,A(u0,v0,u1,v1),c||WH),st=(f,a0,a1,y0,y1,o,v0,v1,m,c)=>q(f,a0,a1,y0,y1,o,a0/m*1024,v0,a1/m*1024,v1,c),GY=[.30,.32,.34],YE=[.72,.46,.05],BL=[.36,.42,.47];
  const base=(f,a,b)=>st(f,a,b,0,1.1,.03,833,895,16),dh=Math.min(4.8,h-3.6),yc=dh+1.32,rise=.55,bi=R()*2|0;let no=0;
  for(const f of FR){const L=f.L,n=Math.max(2,Math.floor(L/9.2)),dw=Math.min(5,L/n-2.6),C=Array.from({length:n},(_,i)=>(i+.5)*L/n);let a=0;
    for(let i=0;i<=n;i++){const b=i<n?C[i]-dw/2:L;base(f,a,b);fq(g,0,f,a,b,1.1,dh,0);a=i<n?C[i]+dw/2:L;}fq(g,0,f,0,L,dh,h,0);
    C.forEach((c,i)=>{const a0=c-dw/2,a1=c+dw/2,r=R(),k=r<.5?0:r<.76?1:2,e=-.32,m=(320-dw*61.5)/2,S=[.12,.94],js=[S[0],S[1],S[0],S[1],S[0],S[1],S[0],S[1]];q(f,a0,a1,0,dh,e,k*320+m,320-dh*61.5,k*320+320-m,k===2?320:318,k===2?[.92,.92,.92]:WH);
      g.quad(8,P_(f,a0,0,0),P_(f,a0,0,e),P_(f,a0,dh,e),P_(f,a0,dh,0),f.t[0],0,f.t[2],js,GY);g.quad(8,P_(f,a1,0,e),P_(f,a1,0,0),P_(f,a1,dh,0),P_(f,a1,dh,e),-f.t[0],0,-f.t[2],js,GY);g.quad(8,P_(f,a0,dh,e),P_(f,a1,dh,e),P_(f,a1,dh,0),P_(f,a0,dh,0),0,-1,0,js,GY);
      fbox(g,5,f,a0-.16,a0,0,dh+.16,0,.10,[.42,.45,.47]);fbox(g,5,f,a1,a1+.16,0,dh+.16,0,.10,[.42,.45,.47]);fbox(g,5,f,a0,a1,dh,dh+.16,0,.10,[.42,.45,.47]);
      for(const x of [a0-.16,a1]){g.quad(8,P_(f,x,.05,.112),P_(f,x+.16,.05,.112),P_(f,x+.16,1.25,.112),P_(f,x,1.25,.112),f.n[0],0,f.n[2],[.0,.752,.0,.810,.30,.810,.30,.752],WH);}
      q(f,c-.44,c+.44,dh+.27,dh+1.15,.04,no%8*64+1,321,no%8*64+63,383);no++;
      if(!MOB||!(i&1))for(const x of [a0-.42,a1+.42]){const p=P_(f,x,0,.62);g.cyl(5,p[0],0,p[2],.075,.95,6,YE,true);}});
    for(let i=0;i+1<n;i++){const c=(C[i]+C[i+1])/2;if(i%2===0){q(f,c-.95,c-.02,0,2.18,.045,961,1,1023,149);q(f,c+.16,c+1.06,1.35,1.8,.045,...(k=>[512+k*128,320,640+k*128,384])(R()*4|0));}}
    // ひさし：板、先のふち、つり棒
    fbox(g,5,f,.25,L-.25,yc,yc+.14,.0,2.6,BL);st(f,.25,L-.25,yc-.10,yc+.24,2.615,705,767,16);for(let i=0;i<=n;i++){const x=clamp(i*L/n,.5,L-.5);g.quad(5,P_(f,x-.04,yc+1.35,.02),P_(f,x+.04,yc+1.35,.02),P_(f,x+.04,yc+.14,2.35),P_(f,x-.04,yc+.14,2.35),f.n[0]*.5,.86,f.n[2]*.5,null,GY);fbox(g,5,f,x-.05,x+.05,yc-.16,yc,0,2.5,GY);}
    if(h-1.75>yc+.5)st(f,.5,L-.5,h-1.65,h-.75,.03,513,575,16);
    st(f,0,L,h-.24,h+.12,.235,705,767,16);fbox(g,5,f,0,L,h-.24,h+.11,0,.225,GY);for(const x of [.35,L-.35]){const p=P_(f,x,0,.12);g.cyl(5,p[0],.1,p[2],.06,h-.3,6,[.5,.52,.53]);}}
  for(const f of GA){const L=f.L;base(f,0,L);fq(g,0,f,0,L,1.1,h,0);const y1=Math.min(h-1.0,8.6);q(f,L/2-4.4,L/2+4.4,y1-2.2,y1,.06,bi*512,384,bi*512+512,512);q(f,1.2,2.13,0,2.18,.045,961,1,1023,149);q(f,2.4,3.3,1.35,1.8,.045,512,320,640,384);for(const s of [.18,.82])q(f,L*s-.6,L*s+.6,h-1.9,h-.9,.05,961,161,1023,223);
    if(L>17){const c=L/2,a0=c-2.2,a1=c+2.2;q(f,a0,a1,0,4.4,.03,24,49,296,318);for(const x of [a0-.16,a1])fbox(g,5,f,x,x+.16,0,4.55,0,.14,[.42,.45,.47]);fbox(g,5,f,a0,a1,4.4,4.55,0,.14,[.42,.45,.47]);}
    // 三角の妻：屋根の山に合わせる
    const m=P_(f,L/2,h+.06+rise,0);g.quad(0,P_(f,0,h,0),P_(f,L,h,0),m,m,f.n[0],0,f.n[2]);}
  // 折板の屋根：なだらかな山形。すじは、むねから軒へ下る向き
  const hw=(lx?w:d)/2+.12,hd=(lx?d:w)/2+.22,ye=h+.05,yr=h+.06+rise,pt=(a,y,b)=>lx?[a,y,b]:[b,y,-a],nn=b=>lx?[0,.998,b]:[b,.998,0],uL=hw/5,rc=[.92,.94,.96];
  for(const s of [1,-1]){const n=nn(s*.06);g.quad(8,pt(-hw*s,ye,hd*s),pt(hw*s,ye,hd*s),pt(hw*s,yr,0),pt(-hw*s,yr,0),...n,[0,.686,uL,.686,uL,.564,0,.564],rc);}
  {const c=[.70,.73,.75],a=pt(-hw,yr+.02,-.28),b=pt(hw,yr+.10,.28);g.box(5,Math.min(a[0],b[0]),yr-.03,Math.min(a[2],b[2]),Math.max(a[0],b[0]),yr+.07,Math.max(a[2],b[2]),63,c);const n=Math.min(MOB?3:6,Math.floor(hw*2/7));for(let i=0;i<n;i++){const p=pt(-hw+(i+.5)*hw*2/n,0,0);g.cyl(5,p[0],yr,p[2],.30,.42,8,[.62,.65,.67]);g.cyl(5,p[0],yr+.42,p[2],.42,.34,8,[.70,.73,.75],true);}}}
