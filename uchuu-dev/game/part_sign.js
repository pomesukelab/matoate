// ================= 看板と標識（街の中） =================
// 絵は fp/x/signs.webp の 1 枚（作り方は asset/town/signs.mjs。店の名前は全部架空）。無地の色も絵の下の段にあるので、柱や枠も同じ材質で描ける。
// 建物に付く物（袖看板、壁の看板、屋上の広告、ヘリポート）は、建物といっしょにまとめて描き、崩れるときもいっしょに沈む。
// 道ばたの物（案内標識、バス停、掲示板、検問所など）は、街灯と同じ「壊れる物」（BK）として置く。
// 乱数は自前で、場所から決まる。だから街の並びは変わらず、二人プレイでも同じ所に出る
const SGT=(()=>{const c=document.createElement('canvas');c.width=c.height=4;const x=c.getContext('2d');x.fillStyle='#8a8a86';x.fillRect(0,0,4,4);const t=new THREE.Texture(c);t.flipY=false;t.encoding=THREE.sRGBEncoding;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;t.needsUpdate=true;return t;})();
let SGL=false;
function sgLoad(){if(SGL)return;SGL=true;fetch('fp/x/signs.webp').then(r=>{if(!r.ok)throw 0;return r.blob();}).then(b=>createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'})).then(i=>{SGT.dispose();SGT.image=i;SGT.needsUpdate=true;txFree(SGT);}).catch(()=>{});}
// 店の窓の奥の絵（スマホと PC。横は奥・まん中・手前、縦は店の種類）と、それを描く計算。VR は part_win.js
const SGS={value:(()=>{const c=document.createElement('canvas');c.width=c.height=4;const t=new THREE.Texture(c);t.flipY=false;t.encoding=THREE.LinearEncoding;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=2;t.needsUpdate=true;return t;})()};
function sgShopLoad(){if(SGS.ld||QUEST||VR.on)return;SGS.ld=true;fetch('fp/x/shops_s.webp').then(r=>{if(!r.ok)throw 0;return r.blob();}).then(b=>createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'})).then(i=>{const t=SGS.value;t.dispose();t.image=i;t.needsUpdate=true;txFree(t,1);}).catch(()=>{});}
const WNS=`
// X ガラスの上の場所（m）、W 幅、kd 店の種類、d 見る向き（横、縦、奥）、px 1 画素の大きさ、ds 目からの距離、nt 夜の度合い
vec3 wnShop(vec2 X,float W,float kd,vec3 d,float px,float ds,float nt){vec3 lo=vec3(-.15,-.3,-1.),hi=vec3(W+.15,3.1,5.),o=vec3(X,0.),D=mix(vec3(-1.),vec3(1.),step(0.,d))*max(abs(d),vec3(1e-4)),tt=(mix(lo,hi,step(0.,d))-o)/D;float t=min(min(tt.x,tt.y),tt.z);vec3 p=o+D*t,c;
 bool dk=kd==2.||kd==3.||kd==7.;vec2 us=1./vec2(W+.3,3.4);float lp=0.;
 #define WST(X,Y,Z,C) texture2DLodEXT(wSh,vec2((C+clamp((X),.012,.988))*.3330078,(kd+clamp(1.-(Y),.015,.985))*.125),clamp(log2(px*(1.+(Z)/ds)*42.)-.3,0.,5.))
 if(tt.y<tt.x&&tt.y<tt.z){float f=px*2.;if(d.y>0.){c=dk?vec3(.10,.065,.04):vec3(.42);vec2 q=dk?vec2(fract(p.x/1.6)-.5,fract(p.z/1.5)-.5)*1.55:vec2(abs(fract(p.x/2.)-.5)*2.,abs(fract(p.z/1.6+.1)-.5)*1.6);lp=dk?clamp((.09-length(q))/f+.5,0.,1.):clamp((.86-q.x)/f+.5,0.,1.)*clamp((.10-q.y)/f+.5,0.,1.);}
  else{vec2 q=abs(fract(p.xz/.5)-.5);c=(dk?vec3(.09,.065,.05):kd==6.?vec3(.26,.20,.14):vec3(.40,.40,.385))*(1.-.22*smoothstep(.485,.5,max(q.x,q.y))*clamp(1.4-px*60.,0.,1.))*(.55+.45*smoothstep(.0,.7,abs(p.z-2.6)))*(.6+.4*smoothstep(0.,.8,5.-p.z));}}
 else{bool b=tt.z<tt.x;c=WST(b?(p.x+.15)*us.x:.06+p.z*.09,(p.y+.3)*us.y,t,0.).rgb;c*=c*(b?1.:.8);}
 c*=.62;float z=2.55/D.z;vec3 q=o+D*z;if(z<t){vec4 m=WST((q.x+.15)*us.x,(q.y+.3)*us.y,z,1.);m.a=clamp((m.a-.5)*1.6+.5,0.,1.);c=mix(c,m.rgb*m.rgb*.74,m.a);}
 z=.5/D.z;q=o+D*z;if(z<t){vec4 m=WST((q.x+.15)*us.x,(q.y+.3)*us.y,z,2.);m.a=clamp((m.a-.5)*1.6+.5,0.,1.);c=mix(c,m.rgb*m.rgb*.86,m.a);lp*=1.-m.a;}
 return (c*1.9+vec3(1.,.96,.88)*lp*1.5)*mix(vec3(.80),vec3(.92,.84,.72),nt);}
`;
// 上の段（v が .625 より上）は、夜と夕方に自分で光る看板
const sgMat=()=>{const m=new THREE.MeshStandardMaterial({map:SGT,roughness:.52,metalness:.05});
  m.onBeforeCompile=sh=>{sh.uniforms.sgNight={value:REALU.night};sh.fragmentShader='uniform vec4 sgNight;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*(step(vUv.y,.625)*sgNight.x*1.15);');};m.customProgramCacheKey=()=>'sign1';return m;};
const SGM=sgMat(),SGI=sgMat();   // 建物の看板と折れた物 / 並べて描く物（r128 は、同じ材質を両方に使うと毎コマ作り直しになる）
// 絵の区画 [左, 上, 右, 下]
const SGA=(()=>{const R=(x,y,w,h)=>[(x+1)/1024,(y+1)/2048,(x+w-1)/1024,(y+h-1)/2048],C=[];for(let i=0;i<16;i++)C.push([(i*64+32)/1024,2000/2048,(i*64+32)/1024,2000/2048]);
  return {v:i=>R(i%10*102+2,(i/10|0)*384+2,98,380),h:i=>R(i%4*256+2,770+(i/4|0)*128,252,124),b:i=>R(i*512+2,1026,508,252),d:i=>R(i*256+2,1282,252,156),p:i=>R(i*128+2,1442,124,252),hp:R(2,1698,252,252),bus:R(258,1698,124,124),hyd:R(258,1826,124,124),yb:R(386,1698,124,124),ow:R(386,1826,124,124),ck:R(514,1698,252,124),sup:R(514,1826,252,124),ad:i=>R(770,1697+i*64,252,62),c:i=>C[i]};})();
// 形を作る道具。場所は（横, 高さ, 手前）で書き、at で建物の壁などの向きに合わせる
class SgB{
  constructor(){this.P=[];this.N=[];this.U=[];this.I=[];this.at([0,0,0],[1,0],[0,1]);}
  at(o,t,n){this.o=o;this.t=t;this.n=n;return this;}
  w(p){const o=this.o,t=this.t,n=this.n;return [o[0]+t[0]*p[0]+n[0]*p[2],o[1]+p[1],o[2]+t[1]*p[0]+n[1]*p[2]];}
  // 四角 1 枚：左下、右下、右上、左上
  q(a,b,c,d,r){a=this.w(a);b=this.w(b);c=this.w(c);d=this.w(d);const o=this.P.length/3,ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;
    this.P.push(...a,...b,...c,...d);for(let i=0;i<4;i++)this.N.push(x,y,z);this.U.push(r[0],r[3],r[2],r[3],r[2],r[1],r[0],r[1]);this.I.push(o,o+1,o+2,o,o+2,o+3);}
  // 無地の箱。m は描く面（1 右 2 左 4 上 8 下 16 手前 32 奥）
  box(x0,y0,z0,x1,y1,z1,c,m){const r=SGA.c(c);m=m==null?63:m;if(m&1)this.q([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],r);if(m&2)this.q([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],r);if(m&4)this.q([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],r);
    if(m&8)this.q([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],r);if(m&16)this.q([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],r);if(m&32)this.q([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],r);}
  // 絵の板。s=1 手前向き、-1 奥向き
  pan(x,y,z,w,h,r,s){const a=w/2*(s<0?-1:1),b=h/2;this.q([x-a,y-b,z],[x+a,y-b,z],[x+a,y+b,z],[x-a,y+b,z],r);}
  cyl(x,z,y0,y1,r0,r1,n,c,cap){const r=SGA.c(c),o=this.P.length/3,p=(X,Y,Z,nx,ny,nz)=>{const a=this.w([X,Y,Z]),t=this.t,m=this.n;this.P.push(...a);this.N.push(t[0]*nx+m[0]*nz,ny,t[1]*nx+m[1]*nz);this.U.push(r[0],r[1]);};
    for(let k=0;k<=n;k++){const a=k/n*Math.PI*2,s=Math.cos(a),q=Math.sin(a);p(x+s*r0,y0,z+q*r0,s,0,q);p(x+s*r1,y1,z+q*r1,s,0,q);}for(let k=0;k<n;k++){const i=o+k*2;this.I.push(i,i+1,i+2,i+2,i+1,i+3);}
    if(cap){const e=this.P.length/3;p(x,y1,z,0,1,0);for(let k=0;k<=n;k++){const a=k/n*Math.PI*2;p(x+Math.cos(a)*r1,y1,z+Math.sin(a)*r1,0,1,0);}for(let k=0;k<n;k++)this.I.push(e,e+2+k,e+1+k);}}
  // 絵の丸い板
  disc(x,y,z,R,n,r,s){const o=this.P.length/3,uc=(r[0]+r[2])/2,vc=(r[1]+r[3])/2,ur=(r[2]-r[0])/2,vr=(r[3]-r[1])/2,t=this.t,m=this.n,g=s<0?-1:1,p=(a,b)=>{this.P.push(...this.w([x+a*R*g,y+b*R,z]));this.N.push(m[0]*g,0,m[1]*g);this.U.push(uc+a*ur,vc-b*vr);};
    p(0,0);for(let k=0;k<=n;k++){const a=k/n*Math.PI*2;p(Math.cos(a),Math.sin(a));}for(let k=0;k<n;k++)this.I.push(o,o+1+k,o+2+k);}
  // 2 点の間の細い角材
  beam(a,b,w,c){const r=SGA.c(c),d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1,f=d.map(v=>v/l),u=Math.abs(f[1])>.9?[1,0,0]:[0,1,0];let s=[f[1]*u[2]-f[2]*u[1],f[2]*u[0]-f[0]*u[2],f[0]*u[1]-f[1]*u[0]];const k=Math.hypot(...s);s=s.map(v=>v/k*w);const v=[(s[1]*f[2]-s[2]*f[1]),(s[2]*f[0]-s[0]*f[2]),(s[0]*f[1]-s[1]*f[0])],
    c4=p=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([i,j])=>[p[0]+s[0]*i+v[0]*j,p[1]+s[1]*i+v[1]*j,p[2]+s[2]*i+v[2]*j]),A=c4(a),B=c4(b);for(let i=0;i<4;i++){const j=(i+1)%4;this.q(A[i],A[j],B[j],B[i],r);}}
  geo(){const n=this.P.length/3,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(this.P),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(this.N),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(this.U),2));g.setIndex(new THREE.BufferAttribute(n>65535?new Uint32Array(this.I):new Uint16Array(this.I),1));g.computeBoundingSphere();return g;}
}
const sgRnd=(x,z,k)=>mulberry32((Math.round(x*8)*73856093^Math.round(z*8)*19349663^(k||0)*83492791)>>>0);
// ---- 建物に付く物
// 袖看板：壁から突き出した、両面の縦長の看板。a 壁に沿った場所、z0 壁からのすき間
function sgSleeve(g,a,y,w,h,z0,i){const d=.09,r=SGA.v(i),e=SGA.c(3);g.q([a+d,y,z0+w],[a+d,y,z0],[a+d,y+h,z0],[a+d,y+h,z0+w],r);g.q([a-d,y,z0],[a-d,y,z0+w],[a-d,y+h,z0+w],[a-d,y+h,z0],r);
  g.q([a-d,y,z0+w],[a+d,y,z0+w],[a+d,y+h,z0+w],[a-d,y+h,z0+w],e);g.q([a-d,y,z0],[a+d,y,z0],[a+d,y,z0+w],[a-d,y,z0+w],e);g.q([a-d,y+h,z0+w],[a+d,y+h,z0+w],[a+d,y+h,z0],[a-d,y+h,z0],e);
  for(const k of [.16,.84])g.box(a-.03,y+h*k-.045,0,a+.03,y+h*k+.045,z0,2,15);}
function sgFlat(g,a,y,w,h,z,r){g.pan(a,y,z+.13,w,h,r);g.box(a-w/2-.04,y-h/2-.04,z,a+w/2+.04,y+h/2+.04,z+.125,3,15);}
// 屋上の広告：鉄骨の台、裏の桟、点検の足場、上の照明
function sgRoof(G,a,y0,W,r){const H=W*252/508,yb=y0+1.6,zf=-.8,zb=-1,x0=a-W/2,x1=a+W/2,n=Math.max(2,Math.round(W/2.7)),m=Math.max(2,Math.round(W/3.2));G.q([x0,yb,zf],[x1,yb,zf],[x1,yb+H,zf],[x0,yb+H,zf],r);G.box(x0-.07,yb-.07,zb,x1+.07,yb+H+.07,zf-.01,2,47);
  for(let i=0;i<=n;i++){const x=x0+.25+(W-.5)*i/n;G.box(x-.07,y0,zb-.16,x+.07,yb+H,zb-.02,13,35);G.beam([x,y0,zb-1.9-H*.12],[x,yb+H*.74,zb-.1],.05,13);}
  for(const k of [.28,.8])G.box(x0,yb+H*k-.05,zb-.24,x1,yb+H*k+.05,zb-.16,13,44);G.box(x0,yb-.42,zf-.1,x1,yb-.36,zf+.55,2,28);
  for(let i=0;i<m;i++){const x=x0+W*(i+.5)/m;G.beam([x,yb+H,zf-.05],[x,yb+H+.32,zf+.8],.025,3);G.box(x-.24,yb+H+.24,zf+.66,x+.24,yb+H+.36,zf+.94,1);}}
// 高いビルの屋上のヘリポート
function sgHelo(cx,cz,w,d,h,type){return (type==='office'||type==='glass')&&h>=42&&Math.min(w,d)>=17&&sgRnd(cx,cz,5)()<.5;}
function sgHeli(G,w,d,h){const s=Math.min(9.5,Math.min(w,d)/2-.5),y=h+4.1,t=y+.32,e=s+1.15;G.q([-s,t,s],[s,t,s],[s,t,-s],[-s,t,-s],SGA.hp);G.box(-s,y,-s,s,t-.01,s,2,59);
  for(const [a,b,c,f] of [[[-s,s],[s,s],[e,e],[-e,e]],[[s,s],[s,-s],[e,-e],[e,e]],[[s,-s],[-s,-s],[-e,-e],[e,-e]],[[-s,-s],[-s,s],[-e,e],[-e,-e]]]){const A=[a[0],y+.12,a[1]],B=[b[0],y+.12,b[1]],C=[c[0],y+.3,c[1]],D=[f[0],y+.3,f[1]];G.q(D,C,B,A,SGA.c(1));G.q(A,B,C,D,SGA.c(3));}
  for(const x of [-.74,0,.74])for(const z of [-.74,0,.74])G.box(x*s-.15,h,z*s-.15,x*s+.15,y,z*s+.15,1,51);
  for(const k of [-1,1]){G.beam([-.74*s,h+.2,k*.74*s],[0,y-.1,k*.74*s],.07,1);G.beam([.74*s,h+.2,k*.74*s],[0,y-.1,k*.74*s],.07,1);G.beam([k*.74*s,h+.2,-.74*s],[k*.74*s,y-.1,0],.07,1);G.beam([k*.74*s,h+.2,.74*s],[k*.74*s,y-.1,0],.07,1);}
  for(const x of [-1,1])for(const z of [-1,1])G.box(x*(s-.35)-.12,t,z*(s-.35)-.12,x*(s-.35)+.12,t+.22,z*(s-.35)+.12,6,55);}
// 看板を出してよい場所か：ほかの建物、空中の通路、非常階段、高架の柱などに重ならない
function sgFree(x,z,r,b){const I=(a,c,d,e)=>x>a-r&&x<c+r&&z>d-r&&z<e+r;for(const o of buildings)if(o!==b&&I(o.minX,o.maxX,o.minZ,o.maxZ))return false;for(const o of bridges)if(I(o.minX,o.maxX,o.minZ,o.maxZ))return false;
  if(VR.on||NET.seed!=null)for(const q of VST.list)if(q.p&&(I(...q.p.r)||I(...q.p.gr)))return false;for(const o of blocked){const w=o[1]-o[0],d=o[3]-o[2];if(w<1&&d>200||d<1&&w>200)continue;if(I(...o))return false;}return true;}
const SGQ={city:.9,highrise:.62,port:.6,suburb:.75};
function sgTown(){if(!GRIDMAP[MAPTYPE])return;sgLoad();sgShopLoad();const D=SGQ[MAPTYPE]||.6;let nb=0;
  for(const b of buildings){if(!b.ty||b.ty==='shed'||b.ty==='house'||b.state!==0||b.hp===Infinity||b.h<6.5)continue;
    const cx=(b.minX+b.maxX)/2,cz=(b.minZ+b.maxZ)/2,i=Math.floor((cx-ORG)/PITCH),j=Math.floor((cz-ORG)/PITCH),x0=ORG+PITCH*i+BS,z0=ORG+PITCH*j+BS,R=sgRnd(cx,cz),g=new SgB(),G=new SgB(),hw=b.w/2,hd=b.d/2,h=b.h,shop=b.sp,pt=!!YX0&&cx>YX0;if(pt)continue;
    // 道に面した壁：[原点, 横の向き, 手前の向き, 長さ, 道までの近さ, 道の番号, 番号]
    const S=[[[-hw,0,hd],[1,0],[0,1],b.w,z0+32-b.maxZ,j+1,0],[[hw,0,-hd],[-1,0],[0,-1],b.w,b.minZ-z0,j,1],[[hw,0,hd],[0,-1],[1,0],b.d,x0+32-b.maxX,i+1,2],[[-hw,0,-hd],[0,1],[-1,0],b.d,b.minX-x0,i,3]].filter(s=>s[4]<3.6&&s[5]>=0&&s[5]<=GN);
    const W=(s,a,z)=>[cx+s[0][0]+s[1][0]*a+s[2][0]*z,cz+s[0][2]+s[1][1]*a+s[2][1]*z],free=(s,a,z,r)=>{const p=W(s,a,z);return sgFree(p[0],p[1],r,b);};
    const vg=s=>b.vg&&Math.abs(b.vg.n[0]-s[2][0])+Math.abs(b.vg.n[1]-s[2][1])<.01; // 非常階段のある面
    let k=R()*20|0;const nx=()=>{k=(k+1+(R()*6|0))%20;return k;},corner=new Set();
    for(const s of S){const L=s[3],bal=(b.ty==='concrete'||b.ty==='apart')&&s[6]<2&&L>9,z=bal?1.34:.26;g.at(s[0],s[1],s[2]);if(L<4)continue;
      if(R()<(shop?(b.ty==='office'||b.ty==='glass'?.55:.96):.3)*D){const two=L>11&&R()<.45,e0=R()<.5;
        for(const e of two?[e0,!e0]:[e0]){const a=e?.75:L-.75,c=W(s,e?0:L,0).map(v=>Math.round(v)).join();if(corner.has(c)||!free(s,a,1,.5))continue;corner.add(c);
          let y=shop?4.72:3.5,w=(.86+.36*R())*(h>20&&R()<.35?1.4:1)*(bal?.86:1),n=1+(R()*2.8|0);if(y+w*3.88>h-.2)w=(h-.2-y)/3.88;if(w<.55)continue;
          for(let q=0;q<n;q++){const H=w*380/98;if(y+H>h-.15)break;sgSleeve(g,a,y,w,H,z,nx());y+=H+.12;}}}
      if(shop&&R()<.5*D){const a=1.6+R()*Math.max(0,L-3.2);if(free(s,a,.4,.3))sgFlat(g,a,4.98,bal?2.1:1.76,bal?1.0:.86,bal?1.26:.02,SGA.h(R()*7|0));}
      if(h>15&&!bal&&L>7&&R()<.26*D&&!vg(s)){const w=Math.min(L*.62,3.4+h*.09),H=w*124/252;G.at(s[0],s[1],s[2]);sgFlat(G,L/2+(R()-.5)*(L-w)*.8,h-H/2-.3,w,H,.02,SGA.h([1,2,3,4,5,6][R()*6|0]));}}
    const A=S.filter(s=>s[3]>8&&!vg(s)).sort((p,q)=>(art(q[5])?1:0)-(art(p[5])?1:0)||q[3]-p[3])[0];
    if(A&&!b.helo&&b.ty!=='glass'&&h>8&&h<48&&nb<44&&R()<.36*D){const L=A[3],w=Math.min(L-1,7.4+R()*4.4),r=R()<.42?SGA.b(R()*2|0):SGA.h([0,1,2,3,5,6][R()*6|0]);nb++;G.at(A[0],A[1],A[2]);sgRoof(G,L/2+(R()-.5)*(L-w)*.7,h,w,r);}
    if(b.helo){G.at([0,0,0],[1,0],[0,1]);sgHeli(G,b.w,b.d,h);}
    if(g.I.length){const m=b.sg=new THREE.Mesh(g.geo(),SGM);m.position.y=-h/2;b.mesh.add(m);}
    if(G.I.length){const o=G.geo(),m=new THREE.Mesh(o,SGM);
      // VR では、大きな看板は離れても消えないように、建物の区画とは別の「いつも描く」区画へ入れる（part_world.js は半径 9m より大きい物をそうする）
      if(VR.on){o.boundingSphere.radius=Math.max(9.6,o.boundingSphere.radius);m.position.set(cx,0,cz);m.castShadow=m.receiveShadow=true;worldGroup.add(m);b.sgW=[m];}else{m.position.y=-h/2;b.mesh.add(m);b.sgB=m;}}}}
// 建物をまとめ終わったら、1 つずつの形は外しておく（崩れるときに戻す）
function sgDone(){for(const b of buildings){for(const k of ['sg','sgB']){const m=b[k];if(!m)continue;if(b.bt)b.mesh.remove(m);else if(VR.on){b.mesh.remove(m);m.position.set((b.minX+b.maxX)/2,0,(b.minZ+b.maxZ)/2);worldGroup.add(m);(b.sgW=b.sgW||[]).push(m);b[k]=null;}}}}
function sgFall(b){if(!b)return;if(VR.on){if(b.sgW)for(const m of b.sgW)b.mesh.attach(m);b.sgW=null;return;}for(const k of ['sg','sgB'])if(b[k]&&b[k].parent!==b.mesh)b.mesh.add(b[k]);}
// ---- 道ばたの物（壊れる）
function sgDefs(){if(BK.gsA)return;
  const def=(name,g,he,mass,o)=>{const b=g.geo();b.userData.keep=true;const ctr=b.clone();ctr.translate(0,-he[1],0);ctr.userData.keep=true;BK[name]=Object.assign({name,base:b,ctr,he,mass,mat:SGI,smat:SGM,solid:true,items:[],inst:null,chunk:160},o||{});},G=f=>{const g=new SgB();f(g);return g;};
  // 案内標識：車道の上へ腕を伸ばす（腕は右、板は手前向き）
  ['gsA','gsB','gsC'].forEach((n,i)=>def(n,G(g=>{g.box(-.24,0,-.24,.24,.16,.24,5,55);g.cyl(0,0,.1,6.95,.125,.09,10,1,1);for(const y of [6.5,5.52])g.box(0,y,-.055,4.15,y+.11,.055,1,63);g.beam([.08,4.9,0],[.75,5.5,0],.035,1);
    g.pan(2.45,6.02,.1,3.34,2.06,SGA.d(i),1);g.box(.78,4.99,.056,4.12,7.05,.095,2,47);for(const x of [1.3,3.6])g.box(x-.04,5.1,.03,x+.04,6.95,.056,3,35);}),[.2,3.45,.2],2,{hb:[[-.2,0,-.2,.2,7,.2],[.78,5,-.08,4.12,7.05,.14]]}));
  // バス停の標識（丸い板と時刻表）
  def('bstop',G(g=>{g.cyl(0,0,0,.13,.27,.25,12,5,1);g.cyl(0,0,.1,2.5,.032,.032,6,2);g.disc(0,2.36,.03,.27,18,SGA.bus,1);g.disc(0,2.36,-.03,.27,18,SGA.bus,-1);g.pan(0,1.5,.045,.45,.92,SGA.p(4),1);g.pan(0,1.5,-.045,.45,.92,SGA.p(4),-1);g.box(-.25,1.01,-.04,.25,1.99,.04,3,15);}),[.2,1.3,.2],.7,{solid:true});
  // バス停の屋根つき待合所。右の板は広告
  [['bshA',0,3],['bshB',1,2]].forEach(([n,p,q])=>def(n,G(g=>{for(const x of [-1.72,1.72])for(const z of [-.62,.6])g.box(x-.045,0,z-.045,x+.045,2.36,z+.045,3,51);g.box(-1.95,2.36,-.82,1.95,2.45,.98,1,63);g.box(-1.95,2.27,.95,1.95,2.5,1.0,7,63);g.box(-1.95,2.3,-.84,1.95,2.5,-.8,2,63);
    g.box(-1.7,.34,-.64,.62,2.05,-.6,1,63);for(const x of [-.95,-.2])g.box(x-.02,.3,-.6,x+.02,2.1,-.58,3,19);g.box(-1.7,2.05,-.65,.62,2.1,-.59,3,63);g.box(-1.7,.28,-.65,.62,.34,-.59,3,63);
    g.pan(1.18,1.23,-.5,.98,2.0,SGA.p(p),1);g.pan(1.18,1.23,-.72,.98,2.0,SGA.p(q),-1);g.box(.65,.18,-.715,1.71,2.27,-.505,3,15);
    g.box(-1.5,.42,-.46,.35,.47,-.08,10,63);for(const x of [-1.3,-.55,.15])g.box(x-.03,0,-.4,x+.03,.42,-.14,3,51);g.box(-1.5,.62,-.55,.35,.86,-.52,10,63);}),[1.8,1.25,.72],4,{box:true}));
  // 消火栓の標識
  def('hydr',G(g=>{g.cyl(0,0,0,3.0,.045,.04,8,6,1);g.disc(0,2.72,.05,.31,18,SGA.hyd,1);g.disc(0,2.72,-.05,.31,18,SGA.hyd,-1);g.pan(0,2.08,.05,.94,.46,SGA.h(6),1);g.pan(0,2.08,-.05,.94,.46,SGA.h(4),-1);g.box(-.49,1.83,-.045,.49,2.33,.045,2,15);}),[.15,1.5,.15],.6);
  // 掲示板（お知らせと警報の貼り紙）、小さな屋根つき
  def('nboard',G(g=>{for(const x of [-1.12,1.12])g.box(x-.05,0,-.05,x+.05,2.72,.05,10,55);g.box(-1.1,.72,-.05,1.1,2.66,.03,10,63);g.pan(-.53,1.69,.04,.92,1.86,SGA.p(6),1);g.pan(.53,1.69,.04,.92,1.86,SGA.p(2),1);
    g.q([-1.3,2.68,.42],[1.3,2.68,.42],[1.3,2.92,0],[-1.3,2.92,0],SGA.c(3));g.q([1.3,2.68,-.3],[-1.3,2.68,-.3],[-1.3,2.92,0],[1.3,2.92,0],SGA.c(3));g.q([-1.3,2.68,-.3],[1.3,2.68,-.3],[1.3,2.68,.42],[-1.3,2.68,.42],SGA.c(10));}),[1.15,1.35,.15],1.6,{box:true});
  // 避難場所の標識
  def('evac',G(g=>{for(const x of [-.36,.36])g.cyl(x,0,0,2.72,.03,.03,6,2,1);g.pan(0,1.78,.05,.9,1.83,SGA.p(5),1);g.pan(0,1.78,-.05,.9,1.83,SGA.p(5),-1);g.box(-.47,.84,-.045,.47,2.72,.045,2,15);}),[.45,1.38,.12],.9,{box:true});
  // しま模様の柵
  def('barr',G(g=>{const s=SGA.yb,u=[s[0],s[1],s[2],s[1]+(s[3]-s[1])*.3];for(const x of [-.66,.66])for(const z of [-.34,.34])g.beam([x,0,z],[x,1.0,z*.12],.025,9);for(const [y,w] of [[.82,.2],[.42,.16]]){g.pan(0,y,.12+(.82-y)*.3,1.6,w,u,1);g.pan(0,y,-.12-(.82-y)*.3,1.6,w,u,-1);for(const k of [1,-1])g.box(-.8,y-w/2,k>0?.09+(.82-y)*.3:-.115-(.82-y)*.3,.8,y+w/2,k>0?.115+(.82-y)*.3:-.09-(.82-y)*.3,1,k>0?47:31);}
    for(const x of [-.6,.6])g.cyl(x,0,1.0,1.16,.06,.05,8,11,1);}),[.8,.5,.3],.6,{box:true});
  // 三角の柱 3 つ
  def('cone3',G(g=>{for(const [x,z] of [[0,0],[1.15,.3],[-1.05,-.22]]){g.box(x-.19,0,z-.19,x+.19,.035,z+.19,4,55);for(const [a,b,c] of [[0,.26,11],[.26,.42,0],[.42,.54,11],[.54,.6,0],[.6,.7,11]])g.cyl(x,z,.03+a,.03+b,.142-a*.155,.142-b*.155,10,c,b>.65);}}),[.3,.35,.3],.4,{solid:false});
  // 土のうの壁
  def('sbag',G(g=>{const R=mulberry32(7),bag=(x,y,z,a)=>{const c=Math.cos(a),s=Math.sin(a),st=[[-.285,.45],[-.2,.92],[0,1],[.2,.92],[.285,.45]],n=6,r=SGA.c(14),k0=g.P.length/3,T=1+(R()-.5)*.16;
      for(const [u,k] of st)for(let i=0;i<n;i++){const t=i/n*6.2832,p=Math.cos(t)*.165*k*T,q=Math.sin(t)*.098*k+(Math.abs(u)>.25?-.012:0),X=x+u*c-p*s,Z=z+u*s+p*c;g.P.push(X,y+q,Z);const nx=Math.cos(t)*.6,ny=Math.sin(t),e=Math.abs(u)>.25?Math.sign(u)*.7:0,X2=e*c-nx*s,Z2=e*s+nx*c,l=Math.hypot(X2,ny,Z2);g.N.push(X2/l,ny/l,Z2/l);g.U.push(r[0],r[1]);}
      for(let j=0;j<st.length-1;j++)for(let i=0;i<n;i++){const a=k0+j*n+i,b=k0+j*n+(i+1)%n,d=a+n,e=b+n;g.I.push(a,d,b,b,d,e);}};
    for(let r=0;r<5;r++){const n=r&1?4:5;for(let i=0;i<n;i++)bag((i-(n-1)/2)*.54+(R()-.5)*.05,.095+r*.168,(R()-.5)*.05,(R()-.5)*.14);}for(let r=0;r<3;r++)for(const k of [-1,1])bag(k*1.36,.095+r*.168,.24+(r&1)*.05,1.45*k+(R()-.5)*.2);}),[1.35,.45,.25],8,{box:true});
  // 検問所の詰め所
  def('ckhut',G(g=>{g.box(-1.2,.1,-1.1,1.2,2.5,1.1,12,51);g.box(-1.3,0,-1.2,1.3,.12,1.2,5,55);g.box(-1.42,2.5,-1.32,1.42,2.62,1.42,2,63);g.box(-.98,1.15,1.1,.28,2.05,1.13,4,16);g.box(-1.04,1.05,1.1,.34,1.15,1.24,2,63);for(const x of [-.36])g.box(x-.03,1.15,1.12,x+.03,2.05,1.15,2,19);g.box(.45,.12,1.1,1.05,2.1,1.13,3,17);g.box(.92,1.05,1.13,.98,1.18,1.17,1,31);
    for(const k of [-1,1]){const x=k*1.2,a=k>0?.031:-.031;g.q(k>0?[x+a,1.2,.55]:[x+a,1.2,-.55],k>0?[x+a,1.2,-.55]:[x+a,1.2,.55],k>0?[x+a,2.05,-.55]:[x+a,2.05,.55],k>0?[x+a,2.05,.55]:[x+a,2.05,-.55],SGA.c(4));}
    const s=SGA.yb,u=[s[0],s[1],s[2],s[1]+(s[3]-s[1])*.2];g.pan(-.36,.45,1.115,1.5,.3,u,1);g.pan(0,3.22,1.36,2.44,1.18,SGA.ck,1);g.box(-1.26,2.6,1.26,1.26,3.84,1.35,3,47);for(const x of [-.9,.9])g.beam([x,3.5,1.26],[x,2.62,.5],.03,3);
    g.pan(0,2.3,-1.12,1.5,.37,SGA.ad(3),-1);g.cyl(-.95,-.8,2.6,3.9,.02,.015,5,3);g.cyl(.8,-.7,2.62,2.95,.16,.14,10,1,1);}),[1.25,1.35,1.2],14,{box:true,hb:[[-1.2,0,-1.1,1.2,2.6,1.1],[-1.26,2.6,1.2,1.26,3.84,1.4]]});
  // 緊急物資の山
  def('sup',G(g=>{for(let i=-1;i<=1;i++)g.box(-.98,0,i*.42-.06,.98,.1,i*.42+.06,10,51);g.box(-1,.1,-.52,1,.14,.52,10,63);g.box(-.95,.14,-.48,.03,.94,.48,12,55);g.box(.07,.14,-.46,.95,.8,.46,10,55);g.box(.14,.8,-.4,.86,1.28,.38,12,55);g.box(-.86,.94,-.4,-.1,1.42,.4,14,55);
    g.pan(-.46,.56,.492,.86,.42,SGA.sup,1);g.pan(-.48,1.18,.412,.66,.33,SGA.sup,1);g.pan(.5,.47,-.472,.8,.39,SGA.sup,-1);for(const x of [-.72,-.2])g.box(x-.02,.14,-.488,x+.02,.945,.488,3,55);}),[1,.7,.52],5,{box:true});
  // 避難所のテント
  def('tent',G(g=>{const W=2.0,D=1.5,h=2.1,t=2.95;for(const x of [-W,W])for(const z of [-D,D])g.box(x-.03,0,z-.03,x+.03,h,z+.03,1,51);const A=[-W-.1,h,D+.1],B=[W+.1,h,D+.1],C=[W+.1,t,0],E=[-W-.1,t,0],F=[-W-.1,h,-D-.1],H=[W+.1,h,-D-.1],w=SGA.c(0),v=SGA.c(1);
    g.q(A,B,C,E,w);g.q(H,F,E,C,w);g.q(E,C,B,A,v);g.q(C,E,F,H,v);g.q(B,H,C,C,w);g.q(F,A,E,E,w);g.q(H,B,C,C,v);g.q(A,F,E,E,v);for(const [a,b,s] of [[D+.1,D+.1,1],[-D-.1,-D-.1,-1]]){g.box(-W-.1,h-.26,a-.012,W+.1,h+.01,a+.012,0,63);}
    g.pan(0,h-.42,D+.13,1.5,.74,SGA.sup,1);g.box(-1.5,.68,-.5,1.5,.73,.2,1,63);for(const x of [-1.4,1.4])for(const z of [-.42,.12])g.box(x-.02,0,z-.02,x+.02,.68,z+.02,2,51);g.box(-1.2,.73,-.4,-.62,1.05,.05,10,55);g.box(-.4,.73,-.35,.05,1.0,.0,12,55);g.box(.5,.73,-.3,.95,.98,.08,14,55);}),[2.05,1.2,1.55],6,{box:true,solid:false});
  // 自動販売機 2 色
  [['vendA',6],['vendB',0]].forEach(([n,c])=>def(n,G(g=>{const R=mulberry32(c+3);g.box(-.52,.06,-.38,.52,1.85,.36,c,63);g.box(-.48,0,-.34,.48,.06,.33,4,51);g.box(-.45,.86,.36,.45,1.68,.375,0,31);for(let r=0;r<3;r++){for(let i=0;i<8;i++){const x=-.395+i*.113,y=.92+r*.26;g.box(x-.038,y,.375,x+.038,y+.155,.4,[6,7,8,9,10,11,3,7][R()*8|0],21);}g.box(-.44,.895+r*.26,.375,.44,.915+r*.26,.41,2,20);}
    g.box(-.52,1.7,.36,.52,1.83,.385,c?0:7,31);g.box(-.34,.18,.36,.3,.42,.372,4,16);g.box(.33,.5,.36,.45,.78,.375,1,31);}),[.52,.93,.4],6,{box:true}));
  // 道のかどの鏡（住宅地）。鏡の面だけは、空を映すつるつるの材質にする
  {const g=REALP.GB();g.lathe(0,[[.05,0],[.045,2.85],[0,2.87]],8,0,0,[.86,.36,.06]);g.lathe(1,[[.13,0],[.13,.12],[0,.12]],10,0,0,[.6,.58,.55]);for(const s of [-.34]){g.disc(0,[0,2.5,.12],[0,0,1],.43,20,[.86,.36,.06]);g.disc(0,[0,2.5,.09],[0,0,-1],.43,20,[.5,.5,.5]);g.disc(1,[0,2.5,.135],[0,0,1],.38,20,[.71,.72,.73]);}g.cbox(0,-.05,2.46,-.02,.05,2.54,.1,.01,[.5,.5,.5]);
    const b=g.build(),C=b.attributes.color,rm=b.attributes.rm,P=b.attributes.position,N=b.attributes.normal;for(let i=0;i<C.count;i++)if(Math.abs(C.getX(i)-.71)<.01&&Math.abs(C.getY(i)-.72)<.01){rm.setXY(i,.04,1);const x=P.getX(i),y=P.getY(i)-2.5,l=Math.hypot(x,y,.75);N.setXYZ(i,x/l,y/l,.75/l);}
    b.userData.keep=true;const ctr=b.clone();ctr.translate(0,-1.45,0);ctr.userData.keep=true;BK.mirr={name:'mirr',base:b,ctr,he:[.15,1.45,.15],mass:.7,mat:REALP.M,solid:true,items:[],inst:null,chunk:160};}
  Object.assign(BK_SHOT,{gsA:200,gsB:200,gsC:200,bstop:40,bshA:140,bshB:140,hydr:50,nboard:90,evac:70,barr:40,cone3:20,sbag:220,ckhut:320,sup:120,tent:120,vendA:160,vendB:160,mirr:60});
}
// 置く場所を決める
function sgStreet(){if(!GRIDMAP[MAPTYPE])return;sgDefs();const T=MAPTYPE,sub=T==='suburb',R=mulberry32(4300+Object.keys(SGQ).indexOf(T)*17),H=new Map(),K=(x,z)=>Math.floor(x/4)*4096+Math.floor(z/4),reg=it=>{const k=K(it.x,it.z);let L=H.get(k);if(!L)H.set(k,L=[]);L.push(it);};
  for(const n in BK)for(const it of BK[n].items)reg(it);
  const TR=new Set(['treeS','broad','conifer','ginkgo','zelkova','cherry','pine']),near=(x,z,r,f)=>{const m=Math.ceil((r+2.5)/4),cx=Math.floor(x/4),cz=Math.floor(z/4);for(let i=-m;i<=m;i++)for(let j=-m;j<=m;j++){const L=H.get((cx+i)*4096+cz+j);if(L)for(const it of L)if(!it.gone&&f(it,Math.hypot(it.x-x,it.z-z)))return true;}return false;},
    solid=(x,z,r)=>{for(const b of buildings)if(x>b.minX-r&&x<b.maxX+r&&z>b.minZ-r&&z<b.maxZ+r)return true;return false;},
    ok=(x,z,r)=>!(Math.abs(x)>BX_-1.4||z>BX_-1.4||x<ORG+.9||z<ORG+.9||YX0!=null&&x>YX0-1)&&Math.hypot(x-SPAWN.x,z-SPAWN.z)>7&&!isBlocked(x,z,r)&&!solid(x,z,r*.8)&&!near(x,z,r+1.3,(it,d)=>d<r+Math.min(it.rr,1.4)*.8+.1),
    put=(n,x,z,yaw,r)=>{if(!ok(x,z,r))return null;const it=bk(n,x,z,yaw);reg(it);return it;},cut=new Set(),
    trees=(x,z,r)=>near(x,z,r,(it,d)=>{if(d<r&&TR.has(it.d.name)){it.gone=true;cut.add(it.d.name);}return false;});
  // 場所の書き方：u 道の左端から、a 道に沿って
  for(let ri=0;ri<=GN;ri++){const A=art(ri),R0=ORG+PITCH*ri;for(let t=0;t<GN;t++)for(const vert of [true,false])for(const sd of [-1,1]){
    const T0=ORG+PITCH*t,W=(u,a)=>{const w=R0+(sd<0?u:RW-u);return vert?[w,T0+a]:[T0+a,w];},toRoad=vert?(sd<0?Math.PI/2:-Math.PI/2):(sd<0?0:Math.PI),r=R(),q=R(),s=R(),along=vert?0:Math.PI/2;if(ri===0&&sd<0||ri===GN&&sd>0)continue;
    // 左側通行：縦の道は、左端が北へ、右端が南へ走る車。横の道は、上の端が東へ、下の端が西へ
    if(A&&r<(sub?.10:.15)){const [x,z]=W(1.15,vert===(sd<0)?BS+24.6:BS+7.4),yaw=vert?(sd<0?0:Math.PI):(sd<0?-Math.PI/2:Math.PI/2),e=W(3.6,vert===(sd<0)?BS+24.6:BS+7.4);if(ok(x,z,.35)){trees(e[0],e[1],4.4);put(q<.4?'gsA':q<.75?'gsB':'gsC',x,z,yaw,.35);}}
    else if(A&&r<(sub?.24:.30)){const a=BS+15.6,[x,z]=W(.35,a),[px,pz]=W(1.35,a-3.1);if(!isBlocked(x,z,1.7)&&!solid(x,z,.8)){trees(x,z,3);const it=ok(px,pz,.25)&&put(q<.5?'bshA':'bshB',x,z,toRoad,.9);if(it)put('bstop',px,pz,along,.25);}}
    // 細い道は、端から 5m が建物と庭、その先 1.5m が歩道（RES）
    if(s<.13){const [x,z]=W(A?.75:RES.a+.32,BS+18.4);put('hydr',x,z,along,.25);}
    if(!A&&!sub&&q>.86){const [x,z]=W(RES.a+.28,BS+12);put('nboard',x,z,toRoad,.5);}
    // 住宅地のかどの鏡
    if(sub&&!A&&q>.62){const [x,z]=W(RES.a+.34,art(t)?21.1:RES.b+.75),c=vert?[R0+10,T0+10]:[T0+10,R0+10];put('mirr',x,z,Math.atan2(c[0]-x,c[1]-z),.2);}}}
  // 公園：避難場所の標識、掲示板、テントと物資
  parks.forEach(([x0,z0],k)=>{put('evac',x0+11.8,z0-.7,Math.PI,.5);if(k%2===0)put('nboard',x0+20.4,z0+32.7,0,1);if(k%3===0){let ty=0;for(const [a,b] of [[8,23],[24,9],[23,23],[8,9]]){if(ty)break;const x=x0+a,z=z0+b;trees(x,z,3.4);if(ok(x,z,2)){put('tent',x,z,b>16?Math.PI:0,2);put('sup',x+(a>16?-3.4:3.4),z+.4,b>16?Math.PI:0,.9);put('sup',x+(a>16?-3.2:3.2),z-1.3,.3,.8);ty=1;}}}});
  // 塀ぎわの検問所：大通りの突き当たり
  const E=[[0,1,0],[0,-1,Math.PI],[1,1,Math.PI/2],[1,-1,-Math.PI/2]];
  for(let ri=1;ri<GN;ri++){if(!art(ri))continue;for(const [ax,s,yaw] of E){const g=R(),c=ORG+PITCH*ri+RW/2,o=s>0?ORG-.6:BX_+.6,P=(u,d)=>ax?[o+s*d,c+u]:[c+u,o+s*d];if(YX0!=null&&(ax&&s<0||c>YX0-12))continue;
    const pp=(n,u,d,dy,r)=>{const [x,z]=P(u,d);return put(n,x,z,yaw+(dy||0),r);};
    if(g<.62){pp('ckhut',-6.2,2.7,0,1.3);pp('sbag',-2.6,3.7,0,.9);pp('sbag',.9,3.7,0,.9);pp('barr',3.4,3.6,0,.5);pp('barr',5.4,3.5,.1,.5);pp('sup',7.9,2.3,.2,.8);pp('sup',-9.2,2.2,-.15,.8);pp('cone3',2.6,5.3,.3,.6);}
    else{for(let i=-2;i<=2;i++)pp('barr',i*2.1,2.6+(i&1)*.25,(i%2)*.09,.6);pp('cone3',-6.4,3.1,0,.6);pp('cone3',6.6,3.2,2,.6);if(g>.8)pp('sup',8.9,2.2,.1,.8);}}}
  // 店の前の自動販売機
  for(const b of buildings){if(!b.sp||b.state!==0)continue;const cx=(b.minX+b.maxX)/2,cz=(b.minZ+b.maxZ)/2,q=sgRnd(cx,cz,9);if(q()>.34)continue;const i=Math.floor((cx-ORG)/PITCH),j=Math.floor((cz-ORG)/PITCH),x0=ORG+PITCH*i+BS,z0=ORG+PITCH*j+BS;if(i<0||j<0||i>=GN||j>=GN)continue;
    const F=[[b.maxZ<z0+32.3&&z0+32-b.maxZ<3,b.minX,b.w,b.maxZ,1,0],[b.minZ-z0<3,b.minX,b.w,b.minZ,-1,Math.PI],[x0+32-b.maxX<3,b.minZ,b.d,b.maxX,1,Math.PI/2],[b.minX-x0<3,b.minZ,b.d,b.minX,-1,-Math.PI/2]],k=F.findIndex(f=>f[0]);if(k<0)continue;
    const [,a0,L,w,s,yaw]=F[k],a=a0+(q()<.5?1.1:L-1.1),n=q()<.55?'vendA':'vendB',o=w+s*.58;for(let m=0;m<(q()<.4?2:1);m++){const u=a+(a<a0+L/2?1:-1)*m*1.08,x=k<2?u:o,z=k<2?o:u;if(Math.hypot(x-SPAWN.x,z-SPAWN.z)<7||isBlocked(x,z,.7)||near(x,z,1.6,(it,d)=>d<1.02))continue;reg(bk(m?(n==='vendA'?'vendB':'vendA'):n,x,z,yaw));}}
  for(const n of cut){const D=BK[n];D.items=D.items.filter(it=>!it.gone);D.items.forEach((it,i)=>{it.i=i;});}}
