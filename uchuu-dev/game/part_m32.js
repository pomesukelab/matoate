// ================= 作戦 32「生け捕り」 =================
// 地下街の下、のみこまれた駅（15 番の地底の、分かれ道 3）。二百十四人が糸に巻かれて、ホームと、トンネルと、奥の巣に並んでいる。爆発と火は使えない
// 場所は「分かれ道の始まりからの u m、横 l m（奥を向いて左が正）」で書く（m32At）。駅は u 54〜120、トンネルは 180 まで、その先が巣
const M32L=[];/*M32L*/
const M32C={N:214,S0:32,OUT:18.5,IN:47,END:236};
const M32B={A:[],B:[],M:[],up:0,im:null,fr:0,lt:null,cu:[]};
const _m32a={x:0,y:0,z:0,tx:0,tz:0},_m32b={x:0,y:0,z:0,tx:0,tz:0},_m32v=new V3(),_m32w=new V3(),_m32u=new V3();
const m32Is=()=>!!(MISSIONS[stageIdx]&&MISSIONS[stageIdx].sk===32);
function m32At(u,l,o){const q=CW.D.lan[3],f=clamp(u/2,0,q[1]-q[0]-1.001),i=q[0]+(f|0),t=f-(f|0),a=CAVE.smp[i],b=CAVE.smp[i+1];let x=a.tx+(b.tx-a.tx)*t,z=a.tz+(b.tz-a.tz)*t;const n=Math.hypot(x,z)||1;o.tx=x/=n;o.tz=z/=n;o.x=a.x+(b.x-a.x)*t+z*l;o.z=a.z+(b.z-a.z)*t-x*l;o.y=a.y+(b.y-a.y)*t;return o;}
// (x,z) の u と l
function m32Ul(x,z,o){const r=CAVE.near(x,z),q=CW.D.lan[3];if(r.l!==3){o.u=r.s>q[4]?250:0;o.l=0;return o;}o.u=r.u-q[2];m32At(o.u,0,_m32b);o.l=(x-_m32b.x)*_m32b.tz-(z-_m32b.z)*_m32b.tx;return o;}
const m32Fl=(x,z)=>CAVE.y(x,z)+cwObj(x,z);
// 横（l の向き s）の岩まで。y は床からの高さ
function m32Wall(u,s,h,o){m32At(u,0,o);_m32v.set(o.x,CAVE.y(o.x,o.z)+h,o.z);_m32w.set(o.tz*s,0,-o.tx*s);return cwHit(_m32v,_m32w,0,16);}
// 上の岩まで
function m32Top(x,y,z){_m32v.set(x,y,z);return cwHit(_m32v,_cwU,0,24);}
// ---- 光：岩と床と鉄に焼いてある光を、2m 角のますに集めておく。まゆと糸と幕は、近くのますの平均で照らす（向きも、明るい面の向きから出す）
function m32Light(){const D=CW.D,q=D.lan[3],M=new Map();for(const m of D.mats){if(!m.nv||m.m>1&&m.m!==4)continue;for(let t=m.l1[q[8]],e=m.l1[q[9]];t<e;t+=2){const i=m.i[t]*4,w=m.l[i+3]/255,E=w*w*12/255,mx=Math.max(m.l[i],m.l[i+1],m.l[i+2])*E,F=mx>2.4?E*2.4/mx:E,r=m.l[i]*F,g=m.l[i+1]*F,b=m.l[i+2]*F,x=Math.floor((m.p[i]*D.sc+D.c0[0])/2),y=Math.floor((m.p[i+1]*D.sc+D.c0[1])/2),z=Math.floor((m.p[i+2]*D.sc+D.c0[2])/2),k=(x+512)*1048576+(y+512)*1024+z+512,s=(r+g+b)/127;let c=M.get(k);if(!c)M.set(k,c=new Float32Array(7));c[0]+=r;c[1]+=g;c[2]+=b;c[3]+=m.n[i]*s;c[4]+=m.n[i+1]*s;c[5]+=m.n[i+2]*s;c[6]++;}}M32B.lt=M;}
// (x,y,z) の光。[赤, 緑, 青, 向き 3]
function m32Lit(x,y,z){const M=M32B.lt,X=x/2-.5,Y=y/2-.5,Z=z/2-.5,a=Math.floor(X),b=Math.floor(Y),c=Math.floor(Z),S=[0,0,0,0,0,0];let w=0;for(let i=-1;i<=2;i++)for(let j=-1;j<=2;j++)for(let k=-1;k<=2;k++){const q=M.get((a+i+512)*1048576+(b+j+512)*1024+c+k+512);if(!q)continue;const d=(a+i-X)**2+(b+j-Y)**2+(c+k-Z)**2,g=Math.min(q[6],12)/q[6]/(.35+d*d);for(let n=0;n<6;n++)S[n]+=q[n]*g;w+=q[6]*g;}if(w>0){for(let n=0;n<3;n++)S[n]/=w;const k=1/(1+.28*Math.max(S[0],S[1],S[2]));for(let n=0;n<3;n++)S[n]*=k;}const l=Math.hypot(S[3],S[4],S[5])||1;for(let n=3;n<6;n++)S[n]/=l;return S;}
// ================= まゆ =================
// 1 つずつの値（A）：b 束、x y z つま先の場所、yaw 前の向き、hs・ws 背と幅、sd むら、T 糸の先、fy 床、wx wz 助かったあとに待つ所、L 光
// 束（B）：駅に入ってすぐの 6 人、ホームの 6 列（12 人ずつ）、トンネルの 3 列、巣の 10 かたまり（10 人ずつ。壁に 3 段）
function m32Lay(){const B=M32B,A=B.A=[],G=B.B=[],R=mulberry32(3232),o=_m32a;
  const one=(b,x,y,z,yaw,T,fx,fz,w)=>{const ch=R()<.11,c={i:A.length,b,x,y,z,yaw:yaw+(R()-.5)*.34,hs:ch?.60+R()*.18:.90+R()*.13,ws:ch?.66+R()*.1:.90+R()*.20,sd:R(),sh:R()<.66?1:0,ch:ch?1:0,T,fy:0,hx:x,hy:y,hz:z,wx:x+fx*w+(R()-.5)*.7,wz:z+fz*w+(R()-.5)*.7,op:0,sw:0,L:null,vis:0};c.y+=ch?.35+R()*.3:(R()-.5)*.12;c.hy=c.y;c.fy=m32Fl(x,z);c.L=m32Lit(x+fx*.4,c.y+1.1,z+fz*.4);m32Stand(c,fx,fz,w);A.push(c);G[b].a.push(c);return c;};
  const nb=(u,l,k)=>{G.push({i:G.length,u,l,k,a:[],x:0,z:0,p:0});return G.length-1;};
  // 0：駅の入り口。天井から長い糸で、線路の上に 1 列
  {const b=nb(56,.4,0);for(let i=0;i<6;i++){const l=-3.5+i*1.56+(R()-.5)*.3;m32At(56.2+(R()-.5)*.9,l,o);const f=m32Fl(o.x,o.z),y=f+.42+R()*.25,T=[o.x,y+m32Top(o.x,y+2,o.z)+2,o.z];one(b,o.x,y,o.z,Math.atan2(-o.tx,-o.tz),T,-o.tx,-o.tz,1.5);}}
  // 1〜6：ホーム。天井から天井へ渡した太い糸に下がる。線路の方を向く
  for(const [u0,u1,l] of [[62,73.5,8.4],[76.5,88,8.4],[91.5,103,8.4],[65.5,77,-10.8],[84.4,95.6,-8.3],[97.6,108.8,-8.3]]){const b=nb((u0+u1)/2,l,1),s=l>0?1:-1,g=G[b],U=m32Free(u0,u1,l),fl=U.f;g.ry=fl+3.15;g.ro=[u0-1.1,u1+1.1,l];for(let i=0;i<12;i++){const u=U[Math.min(U.length-1,U.length*(i+.5)/12|0)]+(R()-.5)*.1;m32At(u,l+(R()-.5)*.16,o);const f=fl;one(b,o.x,f+.36,o.z,Math.atan2(-o.tz*s,o.tx*s),[o.x,g.ry-.25*Math.sin(Math.PI*(i+.5)/12),o.z],-o.tz*s,o.tx*s,1.5+R()*.7);}}
  // 7〜9：トンネル。鉄の輪に渡した糸に、壁を背にして下がる
  for(const [u0,u1,s] of [[132,143,-1],[148,159,1],[164,175,-1]]){const b=nb((u0+u1)/2,s*7,2),g=G[b];g.ro=[u0-.8,u1+.8,0];g.rs=s;g.ry=3.5;for(let i=0;i<12;i++){const u=u0+(u1-u0)*(i+.5)/12+(R()-.5)*.2,d=m32Near(u,s,Math.min(m32Wall(u,s,1.5,o),m32Wall(u,s,2.6,o))-.5,o);m32At(u,d*s,o);const f=m32Fl(o.x,o.z),e=Math.min(m32Wall(u,s,3.5,_m32b)-.15,d+.3);m32At(u,e*s,_m32b);one(b,o.x,f+.34,o.z,Math.atan2(-o.tz*s,o.tx*s),[_m32b.x,f+3.5-.16*Math.sin(Math.PI*(i+.5)/12),_m32b.z],-o.tz*s,o.tx*s,1.5+R()*.9);}}
  // 10〜19：巣。両側の壁に 3 段
  for(let k=0;k<5;k++)for(const s of [1,-1]){const u0=186+k*4.9,b=nb(u0+2.4,s*6,3);let n=0;for(const [m,h] of [[4,.36],[3,2.55],[3,4.7]])for(let i=0;i<m;i++,n++){const u=u0+.3+(4.5)*(i+.5)/m+(R()-.5)*.24+(h>4?.35:0),d=m32Near(u,s,Math.max(2.2,Math.min(m32Wall(u,s,h+.5,o),m32Wall(u,s,h+1.6,o))-.42),o);m32At(u,d*s,o);const f=m32Fl(o.x,o.z),e=m32Wall(u,s,Math.min(h+2.5,8),_m32b)-.05;m32At(u,Math.max(e,d)*s,_m32b);one(b,o.x,f+h,o.z,Math.atan2(-o.tz*s,o.tx*s),[_m32b.x,f+h+2.5,_m32b.z],-o.tz*s,o.tx*s,h>4?3.2+R()*.8:h>2?2.3+R()*.6:1.3+R()*.5);}}
  for(const g of G){let x=0,z=0;for(const c of g.a){x+=c.x;z+=c.z;}g.x=x/g.a.length;g.z=z/g.a.length;}m32Room();}
// 助かった人が待つ所（wx,wz）：床の高さがまゆの下と近く、壁や物に当たらない所まで、前へずらす
function m32Stand(c,fx,fz,w){const X=c.wx-c.x-fx*w,Z=c.wz-c.z-fz*w;for(let k=0;k<22;k++){const d=w+(k&1?-1:1)*((k+1)>>1)*.28;if(d<.95)continue;const x=c.x+fx*d+X,z=c.z+fz*d+Z;if(cwW(x,z)<.55||Math.abs(m32Fl(x,z)-c.fy)>.32+.16*d)continue;c.wx=x;c.wz=z;return;}c.wx=c.x+fx*1.1;c.wz=c.z+fz*1.1;}
// 待つ所が近すぎる人どうしを、1m 近くまで離す（しゃがんでも、体が重ならない）
function m32Room(){const A=M32B.A,ok=(c,x,z)=>cwW(x,z)>.5&&Math.abs(m32Fl(x,z)-c.fy)<.75;for(let n=0;n<24;n++){let mv=0;for(let i=0;i<A.length;i++){const a=A[i];for(let j=i+1;j<A.length;j++){const b=A[j];let x=b.wx-a.wx,z=b.wz-a.wz,d=x*x+z*z;if(d>.9)continue;d=Math.sqrt(d);if(d<.02){x=.01*(1+j%3);z=.01;d=Math.hypot(x,z);}const k=(.98-d)*.5/d;x*=k;z*=k;if(ok(a,a.wx-x,a.wz-z)){a.wx-=x;a.wz-=z;mv++;}if(ok(b,b.wx+x,b.wz+z)){b.wx+=x;b.wz+=z;mv++;}}}if(!mv)break;}}
// 壁ぎわの列：下に大きな物や段がある所では、物の手前まで、壁から離す
function m32Near(u,s,d,o){for(let k=0;k<22;k++,d-=.25){m32At(u,d*s,o);const y=m32Fl(o.x,o.z);m32At(u,Math.max(0,d-2.2)*s,_m32b);if(d<2.4||cwW(o.x,o.z)>-.35&&y-m32Fl(_m32b.x,_m32b.z)<1.0)break;}return d;}
// ホームの列（u0〜u1、横 l）で、まゆを下げられる所の u の一覧：床が平らで、柱、いす、落ちた岩に当たらない所だけ。f：ホームの床の高さ
function m32Free(u0,u1,l){const o=_m32b,H=[],L=[];for(let u=u0;u<=u1;u+=.1){m32At(u,l,o);H.push(m32Fl(o.x,o.z));}const f=H.slice().sort((a,b)=>a-b)[H.length>>1];for(let u=u0;u<=u1;u+=.1){let k=1;for(let a=-.45;a<.5&&k;a+=.225)for(let b=-.45;b<.5&&k;b+=.225){m32At(u+a,l+b,o);if(Math.abs(m32Fl(o.x,o.z)-f)>.16)k=0;}if(k)L.push(u);}if(!L.length)L.push((u0+u1)/2);L.f=f;return L;}
// 形：前（+z）に合わせ目がある、人の形をした筒。足の先から、くつが出ている
// aS：[合わせ目からの向き（−1〜1）, 高さ（0〜1）, 中の人のかげ, 0 糸・1 くつ]
function m32Geo(nt,nh,sh){const P=[[.07,.060,.070,-.01],[.13,.112,.112,0],[.34,.138,.132,0],[.55,.150,.148,.01],[.80,.184,.164,0],[.96,.214,.178,-.005],[1.10,.212,.166,0],[1.25,.243,.174,0],[1.39,.256,.170,0],[1.49,.214,.152,.005],[1.56,.156,.138,.01],[1.64,.132,.142,.015],[1.72,.126,.140,.01],[1.80,.098,.108,.005],[1.88,.046,.050,0],[1.99,.013,.013,0]];
  const at=y=>{let i=0;while(i<P.length-2&&y>P[i+1][0])i++;const a=P[i],b=P[i+1],t=clamp((y-a[0])/(b[0]-a[0]),0,1),m=t*t*(3-2*t)*.55+t*.45;return [a[1]+(b[1]-a[1])*m,a[2]+(b[2]-a[2])*m,a[3]+(b[3]-a[3])*m];};
  const pt=(s,t)=>{const y=.07+1.92*t,q=at(y),a=s*Math.PI,S=Math.sin(a),C=Math.cos(a),k=Math.pow(Math.pow(Math.abs(S),2.4)+Math.pow(Math.abs(C),2.4),-1/2.4);return [S*k*q[0],y,C*k*q[1]+q[2]];};
  const hf=nt>>1,cs=[];for(let i=0;i<=hf;i++)cs.push(i<hf?i/hf-1:-1e-4);for(let i=0;i<=hf;i++)cs.push(i?i/hf:1e-4);
  const p=[],n=[],S=[],I=[];for(let j=0;j<=nh;j++){const t=j/nh;for(const s of cs){const e=.004,a=pt(s,t),b=pt(s+e,t),c=pt(s-e,t),d=pt(s,Math.min(1,t+e)),f=pt(s,Math.max(0,t-e)),ux=b[0]-c[0],uy=b[1]-c[1],uz=b[2]-c[2],vx=d[0]-f[0],vy=d[1]-f[1],vz=d[2]-f[2];let x=vy*uz-vz*uy,y=vz*ux-vx*uz,z=vx*uy-vy*ux;const l=-(Math.hypot(x,y,z)||1);p.push(...a);n.push(x/l,y/l,z/l);
      // かげ：頭と、腕と胴のあいだ、脚のあいだ
      const Y=a[1],hd=Math.exp(-(((Y-1.66)/.13)**2)),bd=Math.exp(-(((Y-1.12)/.34)**2))*(.55+.45*Math.cos(s*Math.PI*2)),lg=Math.exp(-(((Y-.48)/.30)**2))*(.5+.5*Math.cos(s*Math.PI*4));S.push(s,t,Math.min(1,hd+bd*.8+lg*.6),0);}}
  const w=cs.length;for(let j=0;j<nh;j++)for(let i=0;i<w-1;i++){if(i===hf)continue;const a=j*w+i;I.push(a,a+1,a+w,a+1,a+w+1,a+w);}
  // くつ：つま先を下へ向けて、はだかの足ではなく、ふつうのくつ
  if(sh)for(const k of [-1,1]){const X=k*.062,L=[[.145,-.045,.032,.036],[.10,-.055,.036,.046],[.055,-.035,.038,.046],[.012,.010,.037,.040],[-.022,.048,.028,.026],[-.036,.066,.012,.010]],m=sh>1?8:5,b=p.length/3;L.forEach(([y,z,a,c],j)=>{for(let i=0;i<m;i++){const g=i/m*6.28318,sx=Math.sin(g),cz=Math.cos(g);p.push(X+sx*a,y+cz*c*.45,z+cz*c);n.push(sx,.35*cz,.9*cz);S.push(0,0,j/5,1);}});for(let j=0;j<L.length-1;j++)for(let i=0;i<m;i++){const a=b+j*m+i,c=b+j*m+(i+1)%m;I.push(a,a+m,c,c,a+m,c+m);}}
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('aS',new THREE.Float32BufferAttribute(S,4));g.setIndex(I);g.boundingSphere=new THREE.Sphere(new V3(),1e5);g.instanceCount=0;return g;}
const M32T={i:{value:null},m:{value:null}};
function m32Tex(k,f){if(M32T[k].value)return;const t=M32T[k].value=new THREE.Texture();t.wrapS=t.wrapT=k==='i'?THREE.RepeatWrapping:THREE.MirroredRepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;const im=new Image();im.onload=()=>{t.image=im;t.needsUpdate=true;txFree(t,1);};im.src='fp/nu/'+f;}
// m0：場所と向き、m1：背・幅・開いた割合・むら、m2：光と、くつの色（0 なら、くつは出ない）、m3：光の向きと、たおれた角度、m4：ゆれ、弱っている、0、0
const M32V=`attribute vec4 aS,m0,m1,m2,m3,m4;uniform vec4 nTm;varying vec4 vS,vU;varying vec3 vL,vD,vRW,vWN,vT;varying vec2 vO;varying float mSd;vec3 mP,mN;
vec2 mR(vec2 q,float a){float c=cos(a),s=sin(a);return vec2(c*q.x-s*q.y,s*q.x+c*q.y);}
void mayu(){vec3 p=position,n=normal;float t=aS.y,s=aS.x,sd=m1.w,op=m1.z,T=nTm.x;
 if(aS.w<.5){float eg=smoothstep(.30,.0,abs(s)),w=op*1.45*smoothstep(.01,.24,t)*smoothstep(1.,.74,t)*(1.-eg*(.16+.16*sin(t*31.+sd*60.+(s<0.?2.:0.))*sin(t*13.+sd*20.))),g=(s<0.?-1.:1.)*w*(1.-abs(s));p.xz=mR(p.xz,-g);n.xz=mR(n.xz,-g);
  float r=1.+.055*sin(t*11.+sd*40.+2.*sin(s*6.283+sd*9.))+.030*sin(s*9.425+sd*70.+t*7.)+op*(.10+.16*smoothstep(.45,0.,abs(s))*smoothstep(.1,.5,t)*smoothstep(1.,.6,t));
  float br=.5+.5*sin(T*1.5708-(m0.x+m0.z)*.55);r+=(1.-op)*(.034*br*br)*smoothstep(.46,.62,t)*smoothstep(.86,.72,t);p.xz*=r;p.z-=op*.05;{float lo=op*smoothstep(.55,.0,t),mi=op*smoothstep(.0,.35,t)*smoothstep(1.,.6,t);p.x*=1.-.20*mi;p.z*=1.-.34*mi;p.x+=lo*.07*sin(sd*80.)+op*.03*sin(t*9.+sd*33.);p.z-=lo*.06*sd;}}
 else if(m2.w<.5||op>.25)p=vec3(0.,.6,0.);
 vU=vec4(s,p.y*m1.x*1.54+sd*7.,s*.5+sd*3.,p.y*.72*m1.x+sd*5.);
 p.y*=m1.x;p.xz*=m1.y;
 {float H=1.99*m1.x,a=.010*sin(T*.83+sd*31.)+m4.x*sin(T*4.6+sd*9.),b=.012*sin(T*.71+sd*53.)+m4.x*.7*sin(T*4.1+sd*17.);p.y-=H;p.yz=mR(p.yz,a);p.xy=mR(p.xy,b);p.y+=H;}
 if(m3.w!=0.){p.yz=mR(p.yz,-m3.w);n.yz=mR(n.yz,-m3.w);}
 p.zx=mR(p.zx,m0.w);n.zx=mR(n.zx,m0.w);mN=n;mP=p+m0.xyz;vS=aS;vS.w=aS.w*m2.w;vO=vec2(op,m4.y);mSd=sd;}
`;
function m32Mat(){if(M32B.mt)return M32B.mt;m32Tex('i','ito.jpg');m32Tex('m','maku.jpg');const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.6,metalness:0,side:THREE.DoubleSide,envMapIntensity:.3});m.userData.vrPlain=false;m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{iT:M32T.i,nTm:NXG.t,cwX:CWX});
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float cwX;\n'+M32V).replace('#include <beginnormal_vertex>','mayu();vec3 objectNormal=mN;').replace('#include <begin_vertex>','vec3 transformed=mP;vRW=mP;vWN=mN;vL=m2.rgb*(CWVL/12.*cwX);vD=m3.xyz;{float a=atan(mN.x,mN.z);vT=vec3(cos(a),0.,-sin(a));}');
    sh.fragmentShader=`#define CWNR
uniform sampler2D iT;varying vec4 vS,vU;varying vec3 vL,vD,vRW,vWN,vT;varying vec2 vO;varying float mSd;vec3 mN;float mTh;\n`+sh.fragmentShader.replace('#include <map_fragment>',`{float bk=gl_FrontFacing?1.:0.;mN=normalize(vWN)*(bk*2.-1.);
 if(vS.w>.5){vec3 c=vS.w<1.5?vec3(.030,.030,.034):vS.w<2.5?vec3(.50,.49,.46):vS.w<3.5?vec3(.085,.045,.025):vS.w<4.5?vec3(.05,.07,.13):vec3(.30,.05,.06);diffuseColor.rgb=mix(c,vec3(.55),smoothstep(.72,.9,vS.z)*step(1.5,vS.w)*.5);mTh=0.;}
 else{vec3 a=texture2D(iT,vU.xy).rgb,b=texture2D(iT,vU.zw).rgb;float h=a.b,H=b.b;vec2 q=(a.rg-.5)*1.7+(b.rg-.5)*2.2;mN=normalize(mN+vT*q.x+vec3(0.,1.,0.)*q.y);
  float z1=fract(mSd*7.31),z2=fract(mSd*17.7),th=clamp(h*.75+(H-.72)*2.2+.20-.24*z1,0.,1.);mTh=1.-th;
  vec3 c=mix(vec3(.090,.078,.058),vec3(.40,.380,.335),smoothstep(.25,.95,h*.55+H*.5));c*=mix(vec3(.50,.43,.35),vec3(1.),smoothstep(.0,.05+.30*z2,vS.y+.10*(H-.7)))*mix(vec3(.66,.60,.51),vec3(1.04),z2);
  float in_=vS.z*(1.-smoothstep(.34,.98,th))*(1.-vO.x);c=mix(c,vec3(.026,.022,.020),in_*.86);
  float e=smoothstep(.10,.0,abs(vS.x))*vO.x;c=mix(c,vec3(.52,.50,.45),e*.5);
  c=mix(c,c*vec3(1.05,.62,.55),vO.y*.55);if(bk<.5)c*=mix(.34,.13+.22*smoothstep(.45,.0,abs(vS.x)),vO.x);diffuseColor.rgb=c;}}`).replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(mN,0.)).xyz);')
     .replace('#include <emissivemap_fragment>',`{vec3 V=normalize(cameraPosition-vRW);float w=dot(mN,vD),f=.26+.74*smoothstep(-.75,1.,w),tr=pow(clamp(dot(V,-vD)*.5+.5,0.,1.),2.5),rm=pow(1.-clamp(dot(mN,V),0.,1.),2.2);
  totalEmissiveRadiance+=vL*(diffuseColor.rgb*(f+tr*.55*(1.-vS.w))+vec3(.40,.36,.28)*((rm*.30+.05*mTh)*(.35+.9*tr)*(1.-min(vS.w,1.))*(gl_FrontFacing?1.:.5-.38*vO.x)));}`)
     .replace('#include <roughnessmap_fragment>','float roughnessFactor=.62-.18*mTh;').replace('#include <lights_fragment_begin>',cwLF(1));};
  m.customProgramCacheKey=()=>'mayu32';return M32B.mt=m;}
const M32K=['m0','m1','m2','m3','m4'];
function m32Inst(g,n){const A=[];for(const k of M32K){const a=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);A.push(a);}return A;}
function m32Put(Q,c){const o=Q.n++*4,[a,b,d,e,f]=Q.A,X=a.array,Y=b.array,Z=d.array,W=e.array,V=f.array,L=c.L;X[o]=c.x;X[o+1]=c.y;X[o+2]=c.z;X[o+3]=c.yaw;Y[o]=c.hs;Y[o+1]=c.ws;Y[o+2]=c.op;Y[o+3]=c.sd;Z[o]=L[0];Z[o+1]=L[1];Z[o+2]=L[2];Z[o+3]=c.sh?1+(c.i*7%5):0;W[o]=L[3];W[o+1]=L[4];W[o+2]=L[5];W[o+3]=c.pt||0;V[o]=c.sw;V[o+1]=c.wk||0;V[o+2]=0;V[o+3]=0;}
function m32Make(){const B=M32B,mt=m32Mat();B.Q=[m32Geo(18,20,2),m32Geo(9,9,1)].map((g,k)=>{const n=k?M32C.N:44,A=m32Inst(g,n),m=new THREE.Mesh(g,mt);m.frustumCulled=false;m.matrixAutoUpdate=false;m.name='mayu';m.raycast=()=>{};m.userData.keep=true;scene.add(m);B.M.push(m);return {m,A,N:n,n:0};});
  // 足もとの暗さ
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,-1,1,0,-1,1,0,1,-1,0,1],3));g.setIndex([0,2,1,0,3,2]);const a=new THREE.InstancedBufferAttribute(new Float32Array(M32C.N*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute('q',a);g.instanceCount=0;const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-8,vertexShader:'attribute vec4 q;varying vec3 v;void main(){v=vec3(position.xz,q.w<0.?1.:0.);gl_Position=projectionMatrix*viewMatrix*vec4(q.xyz+position*abs(q.w),1.);}',fragmentShader:'varying vec3 v;void main(){float d=dot(v.xy,v.xy);if(d>1.)discard;gl_FragColor=vec4(0.,0.,0.,mix(.46,.6,v.z)*(1.-d)*(1.-d));}'}));m.frustumCulled=false;m.renderOrder=5;m.name='mayuFl';m.raycast=()=>{};scene.add(m);B.M.push(m);B.F={m,a};}
// 描く。見えている物だけを、近く・遠くの 2 つの形に分けて並べる
function m32Draw(){const B=M32B,Q=B.Q;if(!Q)return;const c=camera.position,e=camera.matrixWorld.elements,fx=-e[8],fy=-e[9],fz=-e[10],tn=Math.tan(Math.min(1.45,(VR.on?52:camera.fov*.5*Math.max(1,camera.aspect)+6)*Math.PI/180)),zk=clamp(camera.projectionMatrix.elements[5]/1.73,1,3),d0=(VR.on?9:MOB?13:20)*zk,far=scene.fog.far*1.3,F=B.F.a.array;Q[0].n=Q[1].n=0;let nf=0;
  for(const a of B.A){if(a.hd)continue;const dx=a.x-c.x,dy=a.y+1-c.y,dz=a.z-c.z,d=Math.hypot(dx,dy,dz);if(d>far)continue;const f=dx*fx+dy*fy+dz*fz;if(d>4&&(f<0||Math.hypot(dx-fx*f,dy-fy*f,dz-fz*f)>f*tn*1.1+2.4))continue;const k=d<d0&&Q[0].n<Q[0].N?0:1;m32Put(Q[k],a);if(d<(MOB?34:60)&&a.y-a.fy<1.4){const o=nf++*4;F[o]=a.x;F[o+1]=a.fy+.03;F[o+2]=a.z;F[o+3]=a.pt?-.62:.50*a.ws;}}
  const w=VR.warm>0&&B.A.length;for(const q of Q){if(w&&!q.n){const a=B.A[0],y=a.y;a.y-=90;m32Put(q,a);a.y=y;}q.m.geometry.instanceCount=q.n;q.m.visible=q.n>0;if(q.n)for(const A of q.A){A.updateRange.offset=0;A.updateRange.count=q.n*4;A.needsUpdate=true;}}
  if(w&&!nf){F[0]=c.x;F[1]=-900;F[2]=c.z;F[3]=1;nf=1;}B.F.m.geometry.instanceCount=nf;B.F.m.visible=nf>0;B.F.a.updateRange.offset=0;B.F.a.updateRange.count=nf*4;B.F.a.needsUpdate=nf>0;}
// ================= 糸 =================
// まゆを下げる糸、ホームの柱から柱へ渡した太い綱、天井へ張った糸、段のあいだの細い糸。くもの巣の材質（cwWeb）で、全部を 1 回で描く
function m32Ito(){const B=M32B,P=[],N=[],C=[],K=[],L=[],W=[],I=[],R=mulberry32(77),o=_m32a;
  // a から b へ。w 太さの半分（m）、sg たるみ、n 区切り、sw ゆれ。戻り値は [点の始まり, 数]
  const ln=(a,b,w,sg,n,sw,lv)=>{const v0=P.length/3,d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],q=m32Lit((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),m=Math.max(q[0],q[1],q[2],1e-4),al=Math.sqrt(Math.min(1,m/12)),s=R(),k=.43*(lv||1);for(let i=0;i<=n;i++){const t=i/n,y=-sg*4*t*(1-t),ty=-sg*4*(1-2*t),l=Math.hypot(d[0],d[1]+ty,d[2])||1;for(let e=0;e<2;e++){P.push(a[0]+d[0]*t,a[1]+d[1]*t+y,a[2]+d[2]*t);N.push(d[0]/l,(d[1]+ty)/l,d[2]/l);C.push(k,k*.97,k*.89);K.push(Math.min(1,w/.25),e,s,0);L.push(q[0]/m,q[1]/m,q[2]/m,al);W.push(sw*4*t*(1-t),0,0);}if(i<n){const j=v0+i*2;I.push(j,j+1,j+2,j+1,j+3,j+2);}}return [v0,P.length/3-v0];};
  B.S=[];for(const c of B.A){const h=1.95*c.hs,t=[c.x,c.y+h,c.z],q=ln(t,c.T,.011+.004*R(),0,1,0),z=[q];if(c.b===0){z.push(ln([c.x,c.y+h-.06,c.z],[c.T[0]+(R()-.5)*3,c.T[1],c.T[2]+(R()-.5)*3],.006,0,1,0));}else for(let k=0;k<2;k++)z.push(ln([c.x,c.y+h-.10,c.z],[c.T[0]+(R()-.5)*1.5,c.T[1]+(R()-.3)*.25,c.T[2]+(R()-.5)*1.5],.005,0,1,0));if(c.b&&R()<.6)z.push(ln([c.x,c.y+.25,c.z],[c.x+(R()-.5)*.9,c.fy,c.z+(R()-.5)*.9],.004,0,1,0));B.S.push(z);}
  for(const g of B.B){if(g.k===1){const [u0,u1,l]=g.ro;m32At(u0,l,o);const a=[o.x,g.ry,o.z];m32At(u1,l,o);const b=[o.x,g.ry,o.z];for(let k=0;k<5;k++)ln([a[0]+(R()-.5)*.1,a[1]+(R()-.5)*.14,a[2]+(R()-.5)*.1],[b[0]+(R()-.5)*.1,b[1]+(R()-.5)*.14,b[2]+(R()-.5)*.1],k<2?.017:.008,.25+(R()-.5)*.06,10,0,.55);
      for(const [q,w] of [[a,-1],[b,1]]){const X=q[0]+(b[0]-a[0])*w*.2,Z=q[2]+(b[2]-a[2])*w*.2,h=Math.min(9,m32Top(X,q[1]+.3,Z)+.3);for(let k=0;k<4;k++)ln([q[0],q[1]+(R()-.5)*.1,q[2]],[X+(R()-.5)*.8,q[1]+h,Z+(R()-.5)*.8],k<2?.016:.008,-.12,4,0,.55);}
      for(let k=0;k<26;k++){const t=R(),x=a[0]+(b[0]-a[0])*t,z=a[2]+(b[2]-a[2])*t,y=g.ry-.25*4*t*(1-t),X=x+(R()-.5)*3,Z=z+(R()-.5)*3,h=m32Top(X,y+.4,Z)+.4;if(h<16)ln([x,y,z],[X,y+h,Z],.005+.006*R(),0,1,0);}
      for(let k=0;k<10;k++){const t=R(),x=a[0]+(b[0]-a[0])*t,z=a[2]+(b[2]-a[2])*t;ln([x,g.ry-.2,z],[x+(R()-.5)*1.4,g.ry-3.1+R()*2,z+(R()-.5)*1.4],.0035,0,1,.1);}}
    else if(g.k===2){const s=g.rs,Q=[];for(let i=0;i<=10;i++){const u=g.ro[0]+(g.ro[1]-g.ro[0])*i/10,d=m32Wall(u,s,3.5,o)-.15;m32At(u,d*s,o);Q.push([o.x,CAVE.y(o.x,o.z)+3.5-.16*Math.sin(Math.PI*i/10),o.z]);}for(let i=0;i<10;i++)for(let k=0;k<3;k++)ln(Q[i],Q[i+1],k?.008:.017,(R()-.3)*.05,1,0,.6);for(let k=0;k<22;k++){const q=Q[R()*11|0],r=Q[R()*11|0],X=(q[0]+r[0])/2+(R()-.5),Z=(q[2]+r[2])/2+(R()-.5);ln(q,[X,q[1]+Math.min(5,m32Top(X,q[1]+.3,Z)+.3),Z],.006,0,1,0);}}
    else if(g.k===3){const A=g.a;for(let k=0;k<30;k++){const a=A[R()*A.length|0],b=A[R()*A.length|0];if(a===b)continue;ln([a.T[0],a.T[1],a.T[2]],[b.T[0]+(R()-.5),b.T[1]+(R()-.5)*.8,b.T[2]+(R()-.5)],.004+.008*R(),.05+.1*R(),3,0);}for(let k=0;k<9;k++){const a=A[R()*A.length|0];ln([a.T[0],a.T[1],a.T[2]],[a.T[0]+(R()-.5)*3,a.T[1]+1+R()*3,a.T[2]+(R()-.5)*3],.012,0,1,0);}}}
  const g=new THREE.BufferGeometry();const at=(k,a,s)=>g.setAttribute(k,new THREE.Float32BufferAttribute(a,s));at('position',P,3);at('normal',N,3);at('color',C,3);at('aK',K,4);at('aL',L,4);at('aD',W,3);g.setIndex(I);const m=new THREE.Mesh(g,cwMat(3));m.frustumCulled=false;m.renderOrder=3;m.name='ito32';m.userData.vrGlow=true;m.raycast=()=>{};scene.add(m);B.M.push(m);B.sg=g;}
// まゆ c の糸を消す（切って開いたとき、運ばれたとき）
function m32Cut(c){const B=M32B,z=B.S&&B.S[c.i];if(!z)return;const P=B.sg.attributes.position;for(const [v,n] of z)for(let i=v;i<v+n;i++)P.setY(i,-900);P.needsUpdate=true;B.S[c.i]=null;}
// ================= 糸の幕 =================
// 坑道をふさぐ。k：0 出口（切れ目から、外の白い光）、1 駅の入り口（切ると、左右へ開く）、2 いちばん奥
function m32MakMat(){const U={tM:M32T.m,iT:M32T.i,f:CWF.f,r:CWF.r,cwX:CWX,nTm:NXG.t,uF:{value:0},uA:{value:new V3()},uB:{value:new V3()},uS:{value:Array.from({length:6},()=>new THREE.Vector4(0,-99,0,0))},uG:{value:0},uT:{value:new THREE.Vector4(0,0,1,0)}};
  return new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide,uniforms:U,vertexShader:`uniform vec4 nTm;uniform float uF,uG;varying vec2 vU,vP;varying vec3 vN;varying vec2 vZ;
void main(){vec3 p=position;float x0=.35*sin(p.y*.9+1.)+.12*sin(p.y*3.1),s=p.x<x0?-1.:1.,d=abs(p.x-x0),W=11.,h=clamp(p.y/9.,0.,1.),k=max(uF,uG*smoothstep(7.5,2.,p.y))*(1.-.55*h*h);float e=mix(d,W*(.66+.34*d/W),k);float x=x0+s*e;
 float t=nTm.x,b=.10*sin(t*.7+p.x*.5+p.y*.3)+.05*sin(t*1.3+p.x*1.1);vec3 q=vec3(x,p.y-k*.35*(1.-h)*max(0.,1.-d/W),p.z+b*(1.-h*.6)+k*(.34*sin(d*5.2)+.16*sin(d*11.+p.y*.4))*(1.-h*.5));
 vU=vec2(p.x/15.+.5,p.y/15.);vP=vec2(q.x,q.y);vec4 m=modelViewMatrix*vec4(q,1.);vN=normalize((modelMatrix*vec4(k*1.2*cos(d*5.2)*s,0.,1.,0.)).xyz);vZ=vec2(-m.z,s);gl_Position=projectionMatrix*m;}`,
  fragmentShader:`uniform sampler2D tM,iT;uniform vec3 f,r,uA,uB;uniform float uG;uniform vec4 uS[6],uT;uniform float cwX,uF;varying vec2 vU,vP;varying vec3 vN;varying vec2 vZ;
void main(){vec3 m=texture2D(tM,vU).rgb,n=texture2D(tM,vU*3.7+.31).rgb,w=texture2D(iT,vU*9.+vec2(0.,m.g*.2)).rgb;float a=clamp(.50+m.r*.42+n.r*.16*m.b+.10*(w.b-.7),0.,.985),g=m.g*.75+n.g*.50-.18+.5*(w.b-.72);
 a=mix(a,min(.992,.90+.10*a),uT.y);
 // 幕の向こうに下がっている人のかげ（足もと y、頭の上 z）
 float sh=0.;for(int i=0;i<6;i++){vec4 q=uS[i];float t=(vP.y-q.y)/(q.z-q.y),x=abs(vP.x-q.x-.03*sin(vP.y*2.+q.x)),b=.080+.070*smoothstep(.02,.26,t)+.082*smoothstep(.36,.64,t)-.110*smoothstep(.70,.80,t)+.026*smoothstep(.79,.86,t)-.14*smoothstep(.90,.985,t);b=max(b,.010)*1.10;float e=.035+.045*n.g;sh=max(sh,(1.-smoothstep(b-e*.5,b+e,x))*smoothstep(-.03,.03,t)*q.w);}
 // すけて来る光：まん中が明るく、はしは暗い
 float gl=uT.x*exp(-dot((vP-vec2(0.,3.6))*vec2(.135,.21),(vP-vec2(0.,3.6))*vec2(.135,.21)))+1.-uT.x;
 vec3 c=uA*cwX*(.30+.70*g)*vec3(.36,.345,.31)*uT.z+uB*gl*(.16+1.05*g*(1.-.45*a))*vec3(1.,.97,.90)*(1.-.97*sh*(1.-smoothstep(.0,.3,uF)))*(1.+uG*(5.*exp(-abs(vP.x)*1.3)*smoothstep(7.5,2.,vP.y)+1.0*exp(-length(vec2(vP.x,(vP.y-2.5)*.8))*.3)));
 float fg=1.-(1.-smoothstep(r.x,r.y,vZ.x))*exp(-r.z*max(vZ.x-4.,0.));gl_FragColor=vec4(mix(c,f,fg),a*(1.-fg*.5)*smoothstep(.25+.5*uF,.9+2.8*uF,vZ.x)*mix(1.,smoothstep(.86,.97,abs(vZ.y)),smoothstep(.0,.06,uF+uG)));}`});}
function m32Maku(){const B=M32B;B.cu=[];for(let k=0;k<3;k++){const u=[M32C.OUT,M32C.IN,M32C.END][k],o=m32At(u,0,_m32a),nx=40,ny=16,P=[],I=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=(i/nx*2-1)*11,y=-1.5+j/ny*14;P.push(x,y,(k===1?-.5:.5)*(1-(x/11)**2)*(1-Math.max(0,(y-2)/11)**2));if(i<nx&&j<ny){const a=j*(nx+1)+i;I.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);const m=new THREE.Mesh(g,m32MakMat());m.position.set(o.x,CAVE.y(o.x,o.z),o.z);m.rotation.y=Math.atan2(o.tx,o.tz);m.frustumCulled=false;m.renderOrder=3.2;m.name='maku32';m.userData.vrGlow=true;m.raycast=()=>{};m.updateMatrix();m.matrixAutoUpdate=false;m.updateMatrixWorld(true);scene.add(m);B.M.push(m);const U=m.material.uniforms;
    // 手前の光（切る側から見た面）と、向こうからすけて来る光
    const f=k===1?-1:k?-1:1,A=m32At(u+f*2.5,0,_m32a),L=m32Lit(A.x,CAVE.y(A.x,A.z)+2,A.z),q=m32At(u-f*6,0,_m32a),T=m32Lit(q.x,CAVE.y(q.x,q.z)+3,q.z);U.uA.value.set(L[0],L[1],L[2]);U.uB.value.set(T[0],T[1],T[2]).multiplyScalar(.05);if(k===0){U.uB.value.set(.62,.60,.54);U.uG.value=.34;}else if(k===1){U.uB.value.set(.215,.265,.290);U.uT.value.set(1,1,.10,0);}else U.uT.value.set(0,1,.5,0);
    B.cu.push({m,U,u,f:0});}
  // 駅の入り口の幕には、すぐ後ろに下がっている 6 人のかげが映る
  const U=B.cu[1].U.uS.value,y0=B.cu[1].m.position.y;m32At(M32C.IN,0,_m32a);const X=_m32a;for(let i=0;i<6;i++){const c=B.A[i],l=(c.x-X.x)*X.tz-(c.z-X.z)*X.tx;U[i].set(l*1.05,.62+(c.y-y0)*.4,.62+(c.y-y0)*.4+2.25*c.hs,1);}
  // 出口の切れ目の後ろの、白い光
  {const o=m32At(M32C.OUT-1.7,0,_m32a),g=new THREE.PlaneGeometry(30,22),m=new THREE.Mesh(g,new THREE.ShaderMaterial({fog:false,side:THREE.DoubleSide,vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){float d=length((v+vec2(0.,.18))*vec2(1.7,1.5));gl_FragColor=vec4(mix(vec3(1.05,1.10,1.16),vec3(4.2,4.1,3.8),smoothstep(1.25,.1,d)),1.);}'}));m.position.set(o.x,CAVE.y(o.x,o.z)+5,o.z);m.rotation.y=Math.atan2(o.tx,o.tz);m.frustumCulled=false;m.name='soto32';m.userData.vrGlow=true;m.raycast=()=>{};scene.add(m);B.M.push(m);}}
// ================= 進み方 =================
// 人の状態 v.s[i]：0 下がっている、1 床に落ちたまゆ、2 運ばれている、3 助かって、中にいる、4 幕の奥へ連れて行かれた、5 地上へ出た、6 間に合わなかった
// 段階 SK.ph：0 駅をふさぐ幕、1 駅、2 トンネル、3 巣、4 来た道を、出口まで送る。部屋を作った側が決めて、合図 s（状態の全部）と u（帰りの列の場所）で伝える
// 運び屋 v.c：{n 虫の番号, b 束（-1 は帰りの列の人）, st 0 行く・1 巻く・2 引いて行く, m まゆの番号, t その状態の秒}
const M32R=[0,null,0,0],_m32c={u:0,l:0},_m32d={u:0,l:0},_m32q=new V3(),M32W=[46,36,29,24,20];
const m32Sv=()=>{let n=0;const s=SK.v.s;for(let i=0;i<s.length;i++)if(s[i]===3||s[i]===5)n++;return n;};
const m32Lost=()=>{let n=0;const s=SK.v.s;for(let i=0;i<s.length;i++)if(s[i]===4||s[i]===6)n++;return n;};
const m32En=n=>{if(NET.guest)return NET.emap&&NET.emap.get(n)||null;for(const e of enemies)if(e.nid===n)return e;return null;};
const m32Men=()=>{const L=[];if(!P.downed)L.push(P);if(NET.on&&RP&&!RP.down)L.push(RP);return L;};
// 帰る道すじ：床の平らな所のまん中（2m ごとの、横の場所）
function m32Path(){const o=_m32a,K=31,n=112,C=[],B=[];for(let i=0;i<n;i++){const q=new Float32Array(K);for(let k=0;k<K;k++){const l=(k-15)*.5;let a=l*l*.012;for(const w of [-1.9,-1,0,1,1.9]){m32At(14+i*2,l+w,o);if(cwW(o.x,o.z)<.5)a+=30;else if(cwObj(o.x,o.z)>.4)a+=16;}q[k]=a;}C.push(q);}
  B.push(null);for(let i=1;i<n;i++){const b=new Int8Array(K);for(let k=0;k<K;k++){let m=1e9,w=k;for(let j=Math.max(0,k-2);j<=Math.min(K-1,k+2);j++){const q=C[i-1][j]+(j-k)*(j-k)*.8;if(q<m){m=q;w=j;}}C[i][k]+=m;b[k]=w;}B.push(b);}
  let k=0;for(let j=1;j<K;j++)if(C[n-1][j]<C[n-1][k])k=j;let L=new Float32Array(n);for(let i=n-1;i>=0;i--){L[i]=(k-15)*.5;if(i)k=B[i][k];}for(let t=0;t<3;t++){const q=L.slice();for(let i=1;i<n-1;i++)q[i]=(L[i-1]+L[i]*2+L[i+1])/4;L=q;}
  // まん中から左右へ、岩や物に当たるまで（2.4m まで）。列の幅（4 つの並び）を、そのすきまに合わせる
  const A=new Float32Array(n),Z=new Float32Array(n),fr=(u,l)=>{m32At(u,l,o);return cwW(o.x,o.z)>.42&&cwObj(o.x,o.z)<.38;};for(let i=0;i<n;i++)for(const [R,s] of [[A,-1],[Z,1]]){let d=0;while(d<2.4&&fr(14+i*2,L[i]+s*(d+.2))&&fr(15+i*2,L[i]+s*(d+.2)))d+=.2;R[i]=d;}
  const a=A.slice(),z=Z.slice();for(let i=0;i<n;i++)for(const j of [i-1,i+1])if(j>=0&&j<n){a[i]=Math.min(a[i],A[j]+.5);z[i]=Math.min(z[i],Z[j]+.5);}const W=M32B.W=new Float32Array(n);for(let i=0;i<n;i++){L[i]+=(z[i]-a[i])/2;W[i]=clamp(((z[i]+a[i])/2-.1)/1.95,.3,1);}for(const q of [L,W]){const t=q.slice();for(let i=1;i<n-1;i++)q[i]=(t[i-1]+t[i]*2+t[i+1])/4;}return L;}
function m32Wid(u){const L=M32B.W;if(!L)return 1;const f=clamp((u-14)/2,0,L.length-1.01),i=f|0;return L[i]+(L[i+1]-L[i])*(f-i);}
function m32Lat(u){const L=M32B.L;if(!L)return 0;const f=clamp((u-14)/2,0,L.length-1.01),i=f|0;return L[i]+(L[i+1]-L[i])*(f-i);}
// 出口（u 19.4）と、いちばん奥（u 235）で、歩ける所を切る。人も虫も、ここから先へは出ない（奥へ引いて行く虫だけは、合図で消える）。レーダーの線と道案内も、切った地図から作る
function m32Map(D,on){if(!on){if(D.W0){D.W=D.W0;D.E=D.E0;D.W0=D.E0=null;}return;}if(!D.W0){D.W0=D.W;D.E0=D.E;}D.W=D.W0.slice();D.E=D.E0.slice();const [w,h,gx,gz,gc]=D.wg,o={};for(const [u,s] of [[19.4,1],[235,-1]]){m32At(u,0,o);const i0=Math.max(0,Math.floor((o.x-22-gx)/gc)),i1=Math.min(w-1,Math.ceil((o.x+22-gx)/gc)),j0=Math.max(0,Math.floor((o.z-22-gz)/gc)),j1=Math.min(h-1,Math.ceil((o.z+22-gz)/gc));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=gx+i*gc-o.x,z=gz+j*gc-o.z,d=(x*o.tx+z*o.tz)*s,l=x*o.tz-z*o.tx;if(d<-9||d>12||Math.abs(l)>15)continue;const v=Math.round(d*10),k=j*w+i;if(D.W[k]>v)D.W[k]=Math.max(-90,v);if(D.E[k]>v)D.E[k]=Math.max(-90,v);}}
  // 駅：ホームの上も、虫が歩ける所にする（もとの地図は、線路の上だけ）
  {m32At(87,0,o);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=gx+i*gc-o.x,z=gz+j*gc-o.z;if(Math.abs(x*o.tx+z*o.tz)>35||Math.abs(x*o.tz-z*o.tx)>16)continue;const k=j*w+i,v=D.W[k]-7;if(v>D.E[k])D.E[k]=v;}}}
// ホームの高さ。虫の床は、置いた物を数えないので、ホームの中に沈んでいた。まわり 1.1m の平均で、のり上がる坂にする
const M32PF=[[0,0],[1.1,0],[-1.1,0],[0,1.1],[0,-1.1]];
function m32Pf(x,z){let s=0;for(const [a,b] of M32PF){const h=cwObj(x+a,z+b);if(h>.75)s+=h<1.4?h:1.1;}return s>.6?s/5:0;}
// ---- 状態を変える。両方の画面で、ここを通る
function m32Set(i,s,quick){const B=M32B,c=B.A[i],q=c.q,a=c.s;if(a===s)return;c.s=s;SK.v.s[i]=s;B.dt=1;c.t=0;
  if(s===0){Object.assign(c,{x:c.hx,y:c.hy,z:c.hz,yaw:c.hw,pt:0,op:0,hd:0,wk:0});q.hide=1;}
  else if(s===3){if(a===0||a===1||a===2){m32Cut(c);c.y0=c.y;c.f0=c.pt?c.y-.17:m32Fl(c.x,c.z);c.m=0;c.wk=0;q.hide=1;if(a&&c.pt)c.m=3;if(!quick)m32Zip(c);if(quick){c.op=1;c.y=Math.min(c.y,c.fy+.34);c.m=2;q.hide=0;q.x=c.wx;q.z=c.wz;q.y=m32Fl(q.x,q.z);q.v=0;q.cr=0;q.yaw=c.yaw+Math.PI;}}B.so=1;}
  else if(s===2){m32Cut(c);if(a===3){c.x=q.x;c.z=q.z;c.y=q.y+.1;c.yaw=q.yaw;c.fy=q.y;}q.hide=1;c.op=0;c.hd=0;c.f0=c.y;}
  else if(s===1){m32Cut(c);q.hide=1;c.op=0;c.hd=0;c.fy=m32Fl(c.x,c.z);c.vy=0;if(quick||c.y<c.fy+.5){c.pt=-1.5708;c.y=c.fy+.17;}else B.fl.push(c);}
  else if(s===4){c.hd=1;q.hide=1;}else if(s===5){q.hide=1;}else if(s===6){c.wk=2;q.hide=1;}}
// 糸を切った音と、ちぎれた糸のくず
function m32Zip(c){const y=c.y+1.6*c.hs;m32Snd('kiru',c.x,y,c.z,.5,9,.92+c.sd*.2);if(smoke)for(let k=0;k<3;k++)smoke.emit(c.x+rand(-.3,.3),y+rand(-.9,.3),c.z+rand(-.3,.3),rand(-.5,.5),rand(-.2,.5),rand(-.5,.5),rand(.6,1.1),.35,.62,.60);}
function m32Snd(k,x,y,z,g,ref,rate){const n='a_nu_'+k;if(SFX.buf[n])playAt(n,_m32q.set(x,y,z).clone(),{gain:g,ref,rate:rate||1});}
// ================= 助かった人 =================
// 糸がほどけると、下りてきて、割れた所から前へくずれ、手をついてせきをしてから立つ。立ったら、その場で待つ。帰りは、出口に近い人から、4 人ずつの列で歩く
function m32Up(c,q,dt){const a0=c.y0-c.f0-.34,T1=c.m===3?0:a0>.5?.35+.24*a0:0,lie=c.m===3;let a=c.t-T1;
  if(a<0){const k=c.t/T1;c.y=c.y0-(a0)*(k*k*(3-2*k));c.sw=.06*(1-k);return;}if(!lie)c.y=Math.min(c.y0,c.f0+.34);c.op=nuS(0,.62,a);if(a<.2)return;
  const s=Math.sin(c.yaw),n=Math.cos(c.yaw),f=.80*nuS(.45,1.2,a);if(q.hide){q.hide=0;q.yaw=c.yaw;q.v=0;q.cr=lie?1:0;q.bow=0;q.hp=0;}q.x=c.x+s*f*(lie?-1:1);q.z=c.z+n*f*(lie?-1:1);const g=m32Fl(q.x,q.z),b=Math.max(0,a-.35);q.y=Math.max(g,(lie?g:c.y-.02)-5*b*b);
  q.cr=lie?1:nuS(.55,1.0,a);q.v=0;const T=2.3+q.dl*2.6,ck=Math.max(0,Math.sin(a*8.6+q.i))*(Math.sin(a*1.7+q.i*2)>-.2?1:0);q.bow=a>1?ck*.75*(1-nuS(T-.5,T,a)):0;if(ck>.96&&a>1&&a<T&&!c.ck){c.ck=1;m32Snd(q.sc<.85||q.i&1?'seki2':'seki',q.x,q.y+.6,q.z,.34+.2*q.dl,7,q.sc<.85?1.26:.88+.22*q.dl);}if(ck<.3)c.ck=0;
  if(a>T){c.m=2;q.bow=0;q.u=-1;M32B.so=1;if(lie){c.wx=q.x;c.wz=q.z;c.gd=1;}}}
// まわりを見る：近くの虫でしゃがむ、そばの人に道をあける、会釈する
function m32Mind(c,q,E,dt){let n=99,bx=0,bz=0,tx=0,tz=0;for(const e of E){const x=q.x-e.pos.x,z=q.z-e.pos.z,d=Math.hypot(x,z);if(d<n){n=d;bx=-x;bz=-z;}}q.nb=n;const R=SK.ph===4?9:10;q.dk=n<(q.dk?R+3:R)?1:0;
  let pd=99;for(const t of M26.men){const a=q.x-q.ox-t.pos.x,b=q.z-q.oz-t.pos.z,d=Math.hypot(a,b);if(d<1.05&&d>.02){tx+=a/d*(1.05-d);tz+=b/d*(1.05-d);}if(t===P||t===RP)pd=Math.min(pd,d);}q.tx=tx;q.tz=tz;
  let g=0;q.bc-=dt;if(n<30&&!q.dk)g=Math.atan2(bx,bz)-q.yaw;else if(pd<5)g=Math.atan2(P.pos.x-q.x,P.pos.z-q.z)-q.yaw;else if((q.lkN-=dt)<0){q.lkN=1.6+q.dl*4+Math.random()*3;q.lw=Math.random()<.5?0:(Math.random()-.5)*1.6;}
  if(g){g=Math.atan2(Math.sin(g),Math.cos(g));q.lt=Math.abs(g)<2.2?g:0;}else q.lt=q.lw||0;if(pd<2.9&&!q.dk&&q.cr<.1&&q.bc<0&&!(q.bo>0)){q.bc=30;if(q.dl<.55)q.bo=1.15;}
  // 歩く先に、柱や岩があれば、横へよける
  if(q.u>0&&SK.ph===4){const L=m32Lat(q.u-1.4)+q.l0*q.nr,ok=a=>{for(const f of [.5,1.3,2.2]){m32At(q.u-f,(q.la+(L+a-q.la)*Math.min(1,f*.45)),_m32b);if(cwW(_m32b.x,_m32b.z)<.3||m32Fl(_m32b.x,_m32b.z)>q.y+.5)return false;}return true;};if(!ok(q.av)){for(let k=.5;k<6;k+=.5){const s=q.l0+q.av>0?1:-1;if(ok(k*s)){q.av=k*s;break;}if(ok(-k*s)){q.av=-k*s;break;}}}else if(q.av&&ok(0))q.av=0;}}
function m32Folk(dt){const B=M32B,v=SK.v,mv=SK.ph===4,E=[];B.fr++;for(const e of enemies)if(!e.dead&&!e.gone26&&(e.aggro||e.run)&&Math.abs(wrapPi(e.roll))<2.2)E.push(e);
  if(mv){if(B.so||!B.O){B.so=0;B.O=B.A.filter(c=>c.s===3);for(const c of B.O){const q=c.q;if(!(q.u>0)&&c.m===2)m32Join(c,q);}B.st=0;}if((B.st=(B.st||0)-dt)<=0){B.st=.4;B.O.sort((a,b)=>(a.q.u>0?a.q.u:999)-(b.q.u>0?b.q.u:999));}v.mt=(v.mt||0)+dt;}
  const L=mv?B.O:B.A;let hd=999,tl=0,cn=0;
  for(let ci=0;ci<L.length;ci++){const c=L[ci];if(c.s!==3)continue;const q=c.q;c.t+=dt;if(c.m!==2){m32Up(c,q,dt);continue;}if((B.fr+c.i)%6===0)m32Mind(c,q,E,.1);
    const du=q.dk>0;q.cr+=((du?1:0)-q.cr)*Math.min(1,dt*(du?6:2.2)/(.4+q.dl));if(q.cr<.01&&!du)q.cr=0;q.hk+=((du?1:0)-q.hk)*Math.min(1,dt*7);q.hp=q.hk*q.cr;
    const k=Math.min(1,dt*3.2);q.ox+=(q.tx-q.ox)*k;q.oz+=(q.tz-q.oz)*k;const x0=q.x,z0=q.z;let ty=null;
    if(mv&&q.u>0){ // 帰りの列
      let V=v.mt>q.sd&&q.cr<.3&&!du?q.sp:0;let pu=0;for(let k=ci-1;k>=0&&k>ci-9;k--){const o=L[k];if(o.s!==3||!(o.q.u>0))continue;const g=q.u-o.q.u,b=q.la-o.q.la,a=Math.abs(b);if(g>1.5)break;if(a<.24+.2*q.nr)V=Math.min(V,v.mt>o.q.sd?Math.max(0,(g-.8)*3.4):Math.max(.8,(g-.5)*3));{const r=.3+.45*q.nr;if(a<r&&g<.8)pu+=(b||q.l0-o.q.l0||.1)>0?r-a:a-r;}}q.vs+=clamp(V-q.vs,-4*dt,2.2*dt);if(q.vs<.02)q.vs=0;q.u-=q.vs*dt;if(q.e){const m=q.e*Math.min(1,dt*1.4);q.u+=m;q.e-=m;}
      q.nr=m32Wid(q.u-.8);const t=m32Lat(q.u-.8)+q.l0*q.nr+q.av;q.la+=clamp(t-q.la,-1.25*dt,1.25*dt)*Math.min(1,Math.max(q.vs,v.mt>q.sd&&!du?.5:0)*1.5)+clamp(pu,-.8,.8)*1.8*dt;m32At(q.u,q.la,_m32a);q.x=_m32a.x+q.ox;q.z=_m32a.z+q.oz;if(q.u>25)cwClampS(q);hd=Math.min(hd,q.u);tl=Math.max(tl,q.u);cn++;
      if(q.u<18.6){if(NET.guest){if(q.u<17)q.hide=1;}else m32Set(c.i,5);}if(q.vs<.2)ty=Math.atan2(-_m32a.tx,-_m32a.tz);}
    else{const a=c.wx+q.ox-q.x,b=c.wz+q.oz-q.z,d=Math.hypot(a,b),w=du?0:d>.12?Math.min(1.05,.25+d*.9):0;q.vs+=clamp(w-q.vs,-4*dt,1.8*dt);if(d>.02){const s=Math.min(d,q.vs*dt)/d;q.x+=a*s;q.z+=b*s;}if(q.vs<.15){const o=m32At(m32Ul(q.x,q.z,_m32c).u,0,_m32a);ty=P.pos&&Math.hypot(P.pos.x-q.x,P.pos.z-q.z)<7?Math.atan2(P.pos.x-q.x,P.pos.z-q.z):Math.atan2(-o.tx,-o.tz)+(q.dl-.5)*1.4;}}
    const g=m32Fl(q.x,q.z);if(g<q.y-.04){q.vy=(q.vy||0)+14*dt;q.y=Math.max(g,q.y-q.vy*dt);}else{q.vy=0;q.y+=Math.min(g-q.y,2.6*dt);}
    const vx=(q.x-x0)/Math.max(dt,.001),vz=(q.z-z0)/Math.max(dt,.001),sp=Math.hypot(vx,vz);q.v+=(Math.min(3.2,sp)-q.v)*Math.min(1,dt*7);if(q.v<.03)q.v=0;if(sp>.3&&q.cr<.5)ty=Math.atan2(vx,vz);if(ty!==null){const d=wrapPi(ty-q.yaw);q.yaw+=clamp(d*Math.min(1,dt*4.5),-3*dt,3*dt);}
    q.lk+=(clamp(q.lt||0,-1.05,1.05)-q.lk)*Math.min(1,dt*3.5);if(q.bo>0){q.bo-=dt;q.bow=Math.sin(Math.min(1,(1.15-q.bo)/1.15)*Math.PI);if(q.bo<=0)q.bow=0;}}
  B.hd=hd;B.tl=tl;B.cn=cn;}
function cwClampS(q){const d=cwW(q.x,q.z);if(d>=.3)return;_m32q.set(q.x,0,q.z);cwPut(CW.D.W,_m32q,.35);q.x=_m32q.x;q.z=_m32q.z;}
// 帰りの列に入る。la：道のまん中からの横の場所（q.l は、人の描き方の細かさ part_shimin.js。重ねない）、j：4 つの並びのどれか、sd：歩き出すまでの秒（出口に近い人から）
function m32Join(c,q){m32Ul(q.x,q.z,_m32c);q.u=clamp(_m32c.u,20,234);q.la=_m32c.l;q.j=c.i*7%4;q.l0=(q.j-1.5)*1.16+(q.dl-.5)*.4;q.sp=1.95+.2*((c.i*13%10)/10);q.av=0;q.nr=1;q.vs=0;q.e=0;q.sd=SK.v.mt>1?0:99;m32At(q.u,q.la,_m32a);q.ox=q.x-_m32a.x;q.oz=q.z-_m32a.z;}
function m32March(){const B=M32B,v=SK.v,A=B.A.filter(c=>c.s===3);for(const c of A){if(c.m!==2){c.m=2;c.q.hide=0;c.op=1;c.q.bow=0;}m32Join(c,c.q);}A.sort((a,b)=>a.q.u-b.q.u);const n=A.length-1,tl=n<0?0:A[n].q.u;for(let k=0;k<=n;k+=4)A.slice(k,k+4).sort((a,b)=>a.q.la-b.q.la).forEach((c,j)=>{c.q.j=j;});A.forEach((c,k)=>{c.q.sd=.5+c.q.dl*.8+Math.max(0,(tl-c.q.u-(n-k)*.33)/2.04);c.q.l0=(c.q.j-1.5)*1.16+(c.q.dl-.5)*.4;});v.mt=0;B.so=1;}
// ================= 切る =================
// いちばん近いまゆのそばにいる間、そのまゆと同じ束を、近い順に切っていく。隊員や相方がそばにいると、速い
function m32Knife(T,K,dt,act){const B=M32B;let b=null,bd=17;for(const c of B.A){if(c.s>1)continue;const x=c.x-T.pos.x,z=c.z-T.pos.z,d=x*x+z*z;if(d<bd&&Math.abs(c.fy-T.pos.y)<3.4){bd=d;b=c;}}
  if(!b){if((K.o=(K.o||0)+dt)>.8){K.g=-1;K.t=K.n=0;}return;}K.o=0;const g=b.s===1?100:b.b;if(g!==K.g){K.g=g;K.t=0;K.n=0;}let w=1;for(const n of npcs)if(n.alive&&Math.hypot(n.pos.x-T.pos.x,n.pos.z-T.pos.z)<11)w+=.3;K.t+=dt*w;K.c=b.i;
  const sm=c=>b.s===1?c.s===1&&Math.hypot(c.x-T.pos.x,c.z-T.pos.z)<4.6:c.s===0&&c.b===b.b;let n=0;for(const c of B.A)if(sm(c))n++;K.l=n;K.a=K.n+n;const need=(K.n?.62:1.5)*(g===100?.8:1);K.q=(K.n+Math.min(1,K.t/need))/Math.max(1,K.a);if(K.t<need)return;if(!act){K.t=need;return;}
  let m=null,md=1e9;for(const c of B.A){if(!sm(c))continue;const d=(c.x-T.pos.x)**2+(c.z-T.pos.z)**2-(c.wk?400:0)+(c.y-c.fy)*3;if(d<md){md=d;m=c;}}K.t=0;K.n++;if(m)m32Free1(m);}
function m32Free1(c){const v=SK.v;delete v.w[c.i];delete v.q[c.i];m32Set(c.i,3);const n=m32Sv(),f=(b,i,o)=>{if(!(v.f&b)){v.f|=b;skSay(i,o);}};
  if(n===1)f(4,0,{top:1});if(c.b===1||c.b===4||c.b===2){if(!(v.f&32)&&B32(c.b)>=3){v.f|=32;SK.ev.push([2.2,()=>{if(SK.D===SKD[32]&&!SK.end)skSay(18);}]);}}if(n>=107)f(128,13);
  function B32(b){let k=0;for(const a of M32B.B[b].a)if(a.s===3)k++;return k;}}
// ---- まゆに弾が当たった
function m32Ray(o,d,a,b){const B=M32B;B.hi=-1;for(const g of B.B){const x=g.x-o.x,z=g.z-o.z,t=x*d.x+z*d.z,r=x*x+z*z-t*t;if(g.R&&r>g.R*g.R&&(d.x*d.x+d.z*d.z)>.5)continue;for(const c of g.a){if(c.s>2||c.hd)continue;const lie=c.pt?1:0,R=.27*c.ws;let ax=c.x,ay=c.y+.3*c.hs,az=c.z,bx=c.x,by=c.y+1.66*c.hs,bz=c.z;if(lie){const k=1.5*c.hs*Math.sign(-c.pt||1);ay=by=c.y+.1;bx=c.x-Math.sin(c.yaw)*k;bz=c.z-Math.cos(c.yaw)*k;}
     const t=m32Cap(o,d,ax,ay,az,bx,by,bz,R);if(t>a&&t<b){b=t;B.hi=c.i;}}}return b;}
// 線と、太さ R の棒（a〜b）
function m32Cap(o,d,ax,ay,az,bx,by,bz,R){const ux=bx-ax,uy=by-ay,uz=bz-az,wx=ax-o.x,wy=ay-o.y,wz=az-o.z,uu=ux*ux+uy*uy+uz*uz,ud=ux*d.x+uy*d.y+uz*d.z,uw=ux*wx+uy*wy+uz*wz,dw=d.x*wx+d.y*wy+d.z*wz,D=uu-ud*ud;let s=D>1e-6?clamp((ud*dw-uw)/D,0,1):0;const t=dw+ud*s,x=wx+ux*s-d.x*t,y=wy+uy*s-d.y*t,z=wz+uz*s-d.z*t,q=x*x+y*y+z*z;return q<R*R&&t>0?Math.max(.01,t-Math.sqrt(R*R-q)):-1;}
const m32Pow=w=>!w?.34:w.model==='sr'||w.snd==='sr'||w.kind==='beam'||w.series==='SL'?1:w.pellets>1?.34:.34;
function m32Hurt(i,a){const v=SK.v,c=M32B.A[i];if(!c||c.s>2||v.w[i])return;if(NET.guest){guestEv('sk','m',i,Math.round(a*100)/100);return;}v.h[i]=(v.h[i]||0)+a;if(v.h[i]<.99){if(!(v.f&512)){v.f|=512;skSay(6,{top:1});}return;}v.w[i]=30;c.wk=1;M32B.dt=1;if(!(v.f&512)){v.f|=512;skSay(6,{top:1});}else if(!(v.f&1024)){v.f|=1024;skSay(7,{top:1});}}
function m32Weak(dt){const v=SK.v;for(const i in v.w){if((v.w[i]-=dt)>0)continue;delete v.w[i];m32Set(+i,6);for(const K of v.c)K.m=K.m.filter(k=>k!==+i);}}
// ================= 虫 =================
// ---- 天井のクモ：さかさまにはい回る。12m まで近づくか、撃たれるか、そばで銃声がすると、気づいて落ちて来る
function m32Hang0(u,l,r){m32At(u,l,_m32a);const e=spawnEnemy('spider',_m32a.x,_m32a.z);e.aggro=false;e.alertT=0;e.hg32={u,l,tu:u,tl:l,r:r||9,w:rand(0,3),k:0,y:0,c:rand(0,.3)};e.pos.set(_m32a.x,0,_m32a.z);m32Roof(e,1);e.roll=Math.PI;e.yaw=rand(0,6.28);e.pitch=0;return e;}
function m32Roof(e,now){const h=e.hg32,y=CAVE.y(e.pos.x,e.pos.z)+2.6;h.y=y+Math.min(18,m32Top(e.pos.x,y,e.pos.z))-2.32*e.s;if(now)e.pos.y=h.y;}
function m32Hang(e,dt){const h=e.hg32;if(h.cl)return m32Nobo(e,dt);if(h.ot!==undefined)return m32Tobi(e,dt);if(e.aggro||e.tum||e.down>0||e.stag>.12||e.burnT>0){m32Let(e);return false;}if(e.stag>0)e.stag-=dt;if(e.rec>0)e.rec=Math.max(0,e.rec-dt*4.5);
  if(e.alertT>0){e.alertT-=dt;if(e.alertT<=0){aggroOn(e);m32Let(e);return false;}}else if((h.c-=dt)<=0){h.c=.2;for(const T of m32Men()){const x=T.pos.x-e.pos.x,z=T.pos.z-e.pos.z;if(x*x+z*z<150&&T.pos.y<e.pos.y){const y=T.pos.y+1.4-e.pos.y-e.s,L=Math.hypot(x,y,z);_m32v.copy(e.pos);_m32v.y+=e.s;_m32w.set(x/L,y/L,z/L);if(cwHit(_m32v,_m32w,0,L-1)>=L-1){e.alertT=rand(.35,.9);break;}}}}
  h.w-=dt;if(h.w<=0){h.w=rand(1.4,5);if(RND$()<.6){h.tu=clamp(h.u+rand(-h.r,h.r),54,231);h.tl=clamp(h.l+rand(-4,4),-6.5,6.5);}else{h.tu=-1;}}
  let v=0;if(h.tu>0){const o=m32At(h.tu,h.tl,_m32a),x=o.x-e.pos.x,z=o.z-e.pos.z,d=Math.hypot(x,z);if(d<.6)h.tu=-1;else{const a=Math.atan2(x,z);e.yaw=angLerp(e.yaw,a,Math.min(1,dt*3));v=2.5*Math.max(0,Math.cos(wrapPi(a-e.yaw)));e.pos.x+=Math.sin(e.yaw)*v*dt;e.pos.z+=Math.cos(e.yaw)*v*dt;}}
  if((h.k-=dt)<=0){h.k=.12;m32Roof(e);}e.pos.y+=(h.y-e.pos.y)*Math.min(1,dt*6);e.vel.set(0,0,0);e.roll=Math.PI;e.pitch+=(0-e.pitch)*Math.min(1,dt*6);e.floor=CAVE.y(e.pos.x,e.pos.z);e.onGround=true;e.climb=false;e.moving=clamp(v/5,0,1);e.gait=(e.gait||0)+v*dt*e.def.legSpeed*.75/e.def.speed*1.6;e.vp=0;e.crouch=(e.crouch||0)+((e.alertT>0?.6:.25)-(e.crouch||0))*Math.min(1,dt*5);spPose(e,dt,0);return true;}
function m32Let(e){e.hg32=null;e.aggro=true;e.alertT=0;e.onGround=false;e.vel.set(rand(-1,1),-2.5,rand(-1,1));e.jumpT=rand(.5,1.5);e.webCd=rand(1.2,3);e.retgt=0;if(!NET.guest&&!(SK.v.f&16)){SK.v.f|=16;skSay(14,{top:1});SK.ev.push([3.4,()=>{if(SK.D===SKD[32]&&!SK.end)skSay(2);}]);}}
function m32Noise(p,R,k){for(const e of enemies)if(e.hg32&&!(e.alertT>0)){const x=e.pos.x-p.x,z=e.pos.z-p.z;if(x*x+z*z<R*R&&RND$()<k)e.alertT=rand(.3,1);}}
// ---- ふつうに襲ってくるクモ。n 匹を、道の u から
function m32Foe(n,u,sp){let al=0;for(const e of enemies)if(!e.dead)al++;n=Math.min(n,Math.max(0,ALIVE_CAP-al));const R=[];for(let i=0;i<n;i++){const l=m32Lat(u)+rand(-3,3);m32At(clamp(u+rand(-3,3),22,233),l,_m32a);const e=spawnEnemy('spider',_m32a.x,_m32a.z);e.aggro=true;cwPut(CW.D.E,e.pos,1);R.push(e);}return R;}
// 駅の壁の、内側から光る巣穴 [道の長さ, 壁の面までの横, 床からの高さ]。形のデータ（asset/cave/b15.h の「駅の巣」の膜）と同じ所。ここから飛び出し、運び屋は、ここへ引きこむ
const M32H=[[65.1,14.8,4.6],[84.8,-13.8,5.2],[78.9,15,6.4],[102.1,-15.2,6],[103.4,13.9,3.4]];
// 世界の場所と、壁の奥への向き。虫の足もとの高さにしてある（穴のまん中より .95 低い）
const m32An=()=>M32B.H||(M32B.H=M32H.map(([u,l,y])=>{const s=Math.sign(l),a=m32At(u,l-s*2.1,{}),b=m32At(u,l,{});return {x:b.x,y:CAVE.y(a.x,a.z)+y-.95,z:b.z,nx:(b.x-a.x)/2.1,nz:(b.z-a.z)/2.1};}));
const _m32h={x:0,y:0,z:0},m32Kuchi=(h,q)=>{const H=m32An()[h];_m32h.x=H.x+H.nx*q;_m32h.y=H.y;_m32h.z=H.z+H.nz*q;return _m32h;};
// 穴のそばでは、足をちぢめて、小さくなる（せまい穴を通りぬけて見えるように）。両方の画面で同じ計算
function m32Semai(){const H=m32An();for(const e of enemies){if(e.dead||e.type!=='spider')continue;let k=1,n=null,w=0;for(const h of H){const x=e.pos.x-h.x,z=e.pos.z-h.z,q=x*h.nx+z*h.nz;if(q<-1.8||q>6)continue;const a=x-q*h.nx,b=z-q*h.nz,c=e.pos.y-h.y;if(a*a+b*b+c*c<9){const t=1-.56*clamp((q+1.8)/2.4,0,1);if(t<k){k=t;n=h;w=q;}}}
  if(n){if(!e.s32){e.s32=e.s;e.q32=w>.5?1:-1;if(w>.5)m32Snd('kiru',n.x,n.y+1,n.z,.7,11,1);}else if(e.q32<0&&w>0){e.q32=1;m32Snd('kiru',n.x,n.y+1,n.z,.6,11,.75);}e.s=e.s32*k;}else if(e.s32){e.s=e.s32;e.s32=0;}}}
function m32Out(h){const H=m32An()[h],[u,l]=M32H[h],s=Math.sign(l),p=m32At(u+rand(-3,3),s*rand(1.5,3.2),_m32b),o=m32Kuchi(h,2.6),e=spawnEnemy('spider',o.x,o.z);e.pos.set(o.x,o.y,o.z);e.onGround=false;e.vel.set(0,0,0);e.yaw=Math.atan2(p.x-o.x,p.z-o.z);e.jumpT=rand(1,2);e.hg32={ot:-rand(0,.35),T:rand(1.05,1.25),x:o.x,y:o.y,z:o.z,X:p.x,Y:CAVE.y(p.x,p.z),Z:p.z,u,l};return e;}
// 跳んでいる間（両はしを結ぶ弧）
function m32Tobi(e,dt){const h=e.hg32,t=(h.ot+=dt)/h.T;if(t>=1||e.tum){e.hg32=null;e.pos.y=Math.max(e.pos.y,h.Y+.2);e.vel.set((h.X-h.x)/h.T*.6,-7,(h.Z-h.z)/h.T*.6);e.onGround=false;return false;}const k=Math.max(0,t),y0=e.pos.y;e.pos.set(h.x+(h.X-h.x)*k,h.y+(h.Y-h.y)*k*k+2.2*k*(1-k),h.z+(h.Z-h.z)*k);e.vel.set(0,0,0);e.onGround=false;e.climb=false;e.roll=0;e.floor=CAVE.y(e.pos.x,e.pos.z);e.moving=0;spPose(e,dt,k>0?(e.pos.y-y0)/Math.max(dt,.001):6);return true;}
function m32Hole(n){for(let i=0;i<n;i++)m32Out((RND$()*M32H.length)|0).aggro=true;}
// 道の長さ u、横 l に近い巣穴
function m32Ana(u,l){let b=0,bd=1e9;M32H.forEach((H,i)=>{const d=Math.abs(H[0]-u)+(H[1]*l<0?5:0);if(d<bd){bd=d;b=i;}});return b;}
// ---- 運び屋：こちらを見ない。隊員は、起きた人のそばを守っていて、自分か相方が撃ち始めるまで（hit → e.b33 の秒）、9m より近くに来た物しか撃たない（隊員だけで全部たおすと、自分のすることが無くなる）。まゆを 3 つまで糸でつないで、奥の幕（K.h が -1）か、駅の壁の巣穴（K.h が番号）へ引いて行く。帰りは、列の人をねらう。g：0 奥から来てまゆを、3 巣穴から出てまゆを、1 奥から来て人を、2 巣穴から出て人を
function m32Haul(g){const v=SK.v,B=M32B,M=m32Men();let pu=0,b=-1,h=-1,bd=1e9;for(const T of M)pu=Math.max(pu,m32Ul(T.pos.x,T.pos.z,_m32c).u);
  if(g!==1&&g!==2){for(const G of B.B){if(G.k<1)continue;let n=0;for(const c of G.a)if(c.s===0&&c.y-c.fy<3)n++;if(n<1||v.c.some(K=>K.b===G.i))continue;const d=G.u-pu;if(g===3&&(G.u>116||d<16))continue;const q=d>=20?Math.abs(d-42):d>=7?120-d:500-d;if(q<bd){bd=q;b=G.i;}}if(b<0||bd>480)return g===3?m32Haul(0):null;if(g===3){const o=m32Ul(B.B[b].x,B.B[b].z,_m32c);h=m32Ana(o.u,o.l);}}
  if(g===2){let m=2;M32H.forEach((H,i)=>{let n=0;for(const c of B.A)if(c.s===3&&c.m===2&&Math.abs(c.q.u-H[0])<14)n++;for(const T of M)if(Math.abs(m32Ul(T.pos.x,T.pos.z,_m32c).u-H[0])<13)n*=.3;n*=rand(.6,1.4);if(n>m){m=n;h=i;}});if(h<0)return null;}
  let al=0;for(const e of enemies)if(!e.dead)al++;const e=h>=0?al<ALIVE_CAP?m32Out(h):null:m32Foe(1,232)[0];if(!e)return null;e.hp=e.maxhp=e.maxhp*1.5;e.run=m32Car;e.aggro=false;e.o32=rand(-1.5,1.5);e.nc=1;v.c.push({n:e.nid,b,h,st:0,m:[],t:0});B.dt=1;return e;}
// 運び終わった：まゆも、クモも、消える
function m32Gone(K,e){const v=SK.v;for(const i of K.m){delete v.w[i];m32Set(i,4);}v.c.splice(v.c.indexOf(K),1);e.gone26=1;M32B.dt=1;if(K.m.length&&!(v.f&2048)){v.f|=2048;skSay(9,{top:1});}}
// 残りの道のり（1〜0）。K.L は、あと何 m か
function m32Left(K,e){const o=m32Ul(e.pos.x,e.pos.z,_m32c);if(K.h>=0){const H=M32H[K.h];K.L=Math.abs(o.u-H[0])+Math.abs(o.l-H[1])*1.3;}else K.L=Math.max(0,232-o.u);K.L0=Math.max(K.L0||8,K.L);return clamp(K.L/K.L0,0,1);}
// 糸をつたって、ホームの上をななめに登り、巣穴へ入る。まゆは、ぶら下がって、ついて行く。落とすと、まゆも下へ落ちる
function m32Nobo(e,dt){const K=SK.v.c.find(k=>k.n===e.nid);if(!K||K.st!==3){e.hg32=null;e.climb=false;e.onGround=false;e.vel.set(0,0,0);return false;}if(e.stag>0)e.stag-=dt;if(e.rec>0)e.rec=Math.max(0,e.rec-dt*4.5);
  const H=m32An()[K.h],q=(e.pos.x-H.x)*H.nx+(e.pos.z-H.z)*H.nz,hi=q>-2.3&&Math.abs(e.pos.y-H.y)<.7||q>-1.2,p=m32Kuchi(K.h,hi?3.2:-1.9),x=p.x-e.pos.x,y=p.y-e.pos.y,z=p.z-e.pos.z,L=Math.hypot(x,y,z)||1,V=Math.min(1,Math.max(0,K.t-.5)*1.6)*[1.0,1.15,1.3,1.5,1.7][Math.min(4,diffIdx)]*(hi?1.35:1)*(e.stag>.15?.25:1);K.t+=dt;e.pos.x+=x/L*V*dt;e.pos.y+=y/L*V*dt;e.pos.z+=z/L*V*dt;e.yaw=angLerp(e.yaw,Math.atan2(x,z),Math.min(1,dt*5));
  e.vel.set(0,0,0);e.climb=true;e.onGround=true;e.roll=angLerp(e.roll,0,Math.min(1,dt*6));e.pitch+=(-.62-e.pitch)*Math.min(1,dt*4);e.floor=CAVE.y(e.pos.x,e.pos.z);e.moving=1;e.gait=(e.gait||0)+dt*e.def.legSpeed*(.1+.3*V);e.vp=0;e.crouch=(e.crouch||0)*Math.exp(-dt*6);if((e.a33=(e.a33||0)-dt)<0){e.a33=.3;e.b33=Math.max(0,(e.b33||0)-.3);e.aggro=e.b33>0;}spPose(e,dt,0);if(hi&&L<.35)m32Gone(K,e);return true;}
function m32Go(e,u,l,sp){const o=m32Ul(e.pos.x,e.pos.z,_m32d),du=u-o.u;let tu=u,tl=l;if(Math.abs(du)>6){tu=o.u+Math.sign(du)*6;tl=m32Lat(tu)+(e.o32||0);}const q=m32At(tu,tl,_m32a),x=q.x-e.pos.x,z=q.z-e.pos.z,d=Math.hypot(x,z)||1;M32R[0]=sp*Math.min(1,.25+d*.4);M32R[1]=null;M32R[2]=x/d;M32R[3]=z/d;return d;}
function m32Car(e,dt){const v=SK.v,K=v.c.find(k=>k.n===e.nid);M32R[0]=0;M32R[1]=null;M32R[2]=M32R[3]=0;if(!K){m32Quit(e);return M32R;}K.t+=dt;if((e.a33=(e.a33||0)-dt)<0){e.a33=.3;e.b33=Math.max(0,(e.b33||0)-.3);let m=1e9;for(const t of M26.men)m=Math.min(m,Math.hypot(t.pos.x-e.pos.x,t.pos.z-e.pos.z));e.aggro=m<(e.b33?26:9);}const B=M32B,V=[2.3,2.5,2.7,2.9,3.1][Math.min(4,diffIdx)];
  if((e.u32=(e.u32||0)+dt)>2){e.u32=0;const d=Math.hypot(e.pos.x-(e.x32||0),e.pos.z-(e.z32||0));if(K.st!==1&&d<1.2){e.o32=rand(-3.4,3.4);if((e.n33=(e.n33||0)+1)>2&&K.h>=0&&K.st===2&&(K.hx=(K.hx||0)+1)<4){K.h=(K.h+1)%M32H.length;K.L0=0;e.n33=0;B.dt=1;}else if(e.n33>5){m32Quit(e);return M32R;}}else e.n33=0;e.x32=e.pos.x;e.z32=e.pos.z;}
  if(K.st===0){let c=null,bd=1e9;if(K.b>=0){for(const a of B.B[K.b].a)if(a.s===0&&a.y-a.fy<3){const d=Math.hypot(a.x-e.pos.x,a.z-e.pos.z);if(d<bd){bd=d;c=a;}}if(!c){K.b=-1;K.t=0;const n=B.B.find(G=>G.k&&G.a.some(a=>a.s===0)&&!v.c.some(k=>k!==K&&k.b===G.i));if(n)K.b=n.i;else m32Quit(e);return M32R;}}
    else{for(const a of B.A){if(a.s!==3||a.m!==2||a.q.u<30)continue;let d=Math.hypot(a.q.x-e.pos.x,a.q.z-e.pos.z);for(const T of m32Men())if(Math.hypot(a.q.x-T.pos.x,a.q.z-T.pos.z)<9)d+=30;if(d<bd){bd=d;c=a;}}if(!c){if(K.m.length){K.st=2;K.t=0;}else m32Quit(e);return M32R;}}
    const x=K.b>=0?c.x:c.q.x,z=K.b>=0?c.z:c.q.z,d=Math.hypot(x-e.pos.x,z-e.pos.z);if(d<3.3){K.st=1;K.t=0;K.w=c.i;return M32R;}const o=m32Ul(x,z,_m32c);m32Go(e,o.u,o.l,K.b>=0?5.6:6.4);return M32R;}
  if(K.st===1){const c=B.A[K.w],x=(c.s===3?c.q.x:c.x)-e.pos.x,z=(c.s===3?c.q.z:c.z)-e.pos.z;M32R[1]=Math.atan2(x,z);e.crouch=.5+.3*Math.sin(K.t*13);e.vel.x*=.8;e.vel.z*=.8;const nd=K.b>=0?2.3:1.15;if(K.t<nd)return M32R;
    const L=(K.b>=0?B.B[K.b].a.filter(a=>a.s===0&&a.y-a.fy<3):B.A.filter(a=>a.s===3&&a.m===2&&Math.hypot(a.q.x-e.pos.x,a.q.z-e.pos.z)<4.2)).sort((a,b)=>m32D2(a,e)-m32D2(b,e)).slice(0,K.b>=0?3:1);for(const a of L){m32Set(a.i,2);K.m.push(a.i);}
    const mr=K.b<0&&K.m.length<3&&B.A.some(a=>a.s===3&&a.m===2&&Math.hypot(a.q.x-e.pos.x,a.q.z-e.pos.z)<8);K.st=mr?0:K.m.length?2:0;K.t=0;B.dt=1;if(K.h>=0){const o=m32Ul(e.pos.x,e.pos.z,_m32c);K.h=m32Ana(o.u,o.l);}if(K.m.length){if(K.b>=0&&!(v.f&256)){v.f|=256;skSay(5,{top:1});}else if(K.b<0&&!(v.f&32768)){v.f|=32768;skSay(16,{top:1});}}return M32R;}
  const sp=V*(1-.06*K.m.length);if(K.h>=0){const H=M32H[K.h],o=m32Ul(e.pos.x,e.pos.z,_m32c),l=Math.sign(H[1])*clamp(o.l*Math.sign(H[1]),4,6.3);m32Go(e,H[0],l,sp);if(Math.hypot(o.u-H[0],o.l-l)<1.5){K.st=3;K.t=0;B.dt=1;e.hg32={cl:1,u:H[0],l,tu:-1,tl:0,r:0,w:0,k:0,y:0,c:0};}return M32R;}
  if(m32Ul(e.pos.x,e.pos.z,_m32c).u>231.5){m32Gone(K,e);return M32R;}
  m32Go(e,240,m32Lat(234),sp);return M32R;}
const m32D2=(a,e)=>{const x=(a.s===3?a.q.x:a.x)-e.pos.x,z=(a.s===3?a.q.z:a.z)-e.pos.z;return x*x+z*z;};
function m32Quit(e){const v=SK.v,i=v.c.findIndex(k=>k.n===e.nid);if(i>=0){m32Drop(v.c[i]);v.c.splice(i,1);}e.run=null;e.nc=0;e.aggro=true;e.retgt=0;}
function m32Drop(K){const v=SK.v;for(const i of K.m){const c=M32B.A[i];if(c.s!==2)continue;if(K.st===3){const o=m32Ul(c.x,c.z,_m32c);if(Math.abs(o.l)>11.4){const p=m32At(o.u,Math.sign(o.l)*11.4,_m32a);c.x=p.x;c.z=p.z;}}m32Set(i,1);v.q[i]=[Math.round(c.x*100)/100,Math.round(c.z*100)/100,Math.round(c.yaw*100)/100];}K.m=[];M32B.dt=1;}
// 引かれているまゆ：綱の長さより離れた分だけ、引き寄せられる。壁を登るとき（st 3）は、ぶら下がる（両方の画面で同じ計算）
function m32Drag(dt){const B=M32B,v=SK.v;let n=0;for(const K of v.c){if(!K.m.length)continue;const e=m32En(K.n);if(!e||e.dead)continue;K.m.forEach((i,k)=>{const c=B.A[i];if(!c||c.s!==2)return;c.t+=dt;if(K.st===3){const H=m32An()[K.h],hq=clamp(((e.pos.x-H.x)*H.nx+(e.pos.z-H.z)*H.nz+2.6)/3,0,1);if(!k){const p=m32Kuchi(K.h,.4);B.R.push([p.x,p.y+.9,p.z,e.pos.x+Math.sin(e.yaw)*1.1,e.pos.y+1.5,e.pos.z+Math.cos(e.yaw)*1.1]);}const g=(k-1)*.7*(1-.72*hq),w=.16*Math.sin(c.t*1.7+k*2),x=e.pos.x-Math.sin(e.yaw)*(.7+w)+Math.cos(e.yaw)*g,z=e.pos.z-Math.cos(e.yaw)*(.7+w)-Math.sin(e.yaw)*g,f=m32Fl(c.x,c.z),T=e.pos.y+.1-(k===1?.8:0)*(1-hq)+1.75*hq,up=clamp((T-f-.35)/(1.93*c.hs),0,1),q=Math.min(1,dt*6);c.x+=(x-c.x)*Math.min(1,dt*3.5);c.z+=(z-c.z)*Math.min(1,dt*3.5);c.fy=f;c.y+=(Math.max(f+.17*(1-up),T-1.93*c.hs)-c.y)*q;c.pt+=(-1.5708*(1-up)-c.pt)*q;B.R.push([e.pos.x-Math.sin(e.yaw)*.7,e.pos.y+1,e.pos.z-Math.cos(e.yaw)*.7,c.x,c.y+.16+1.77*c.hs*up,c.z]);n++;return;}const a=e.yaw+(k-1)*.34,px=e.pos.x-Math.sin(a)*1.4*e.s*.7,pz=e.pos.z-Math.cos(a)*1.4*e.s*.7,L=2.5+(k===1?.9:0);let x=c.x-px,z=c.z-pz,d=Math.hypot(x,z)||1;if(d>L){const s=L+(d-L)*Math.exp(-dt*9);c.x=px+x/d*s;c.z=pz+z/d*s;}
     c.yaw=angLerp(c.yaw,Math.atan2(c.x-px,c.z-pz),Math.min(1,dt*5));c.pt+=(-1.5708-c.pt)*Math.min(1,dt*6);const f=m32Fl(c.x,c.z);c.fy=f;c.y+=(f+.17-c.y)*Math.min(1,dt*7);c.L=c.t%1<dt*2?m32Lit(c.x,c.y+.6,c.z):c.L;B.R.push([px,e.pos.y+1.1*e.s*.8,pz,c.x-Math.sin(c.yaw)*0,c.y+.16,c.z]);n++;});}return n;}
// ---- 引いている糸。[x,y,z, x,y,z] を B.R に入れると、その 1 コマだけ描く
function m32RopeMk(){const B=M32B,N=48,g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,-1,0,1,-1,0,1,1,0,0,1,0],3));g.setIndex([0,1,2,0,2,3]);const A=['iA','iB'].map(k=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(N*3),3);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);return a;});g.instanceCount=0;
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide,uniforms:{f:CWF.f,r:CWF.r},vertexShader:`attribute vec3 iA,iB;varying vec3 v;
void main(){vec3 p=mix(iA,iB,position.x),D=normalize(iB-iA+1e-5),E=cameraPosition-p;float d=length(E),w=max(.011,d*.0012);p+=normalize(cross(D,E)+1e-5)*position.y*w;v=vec3(position.y,d,min(1.,.011/(d*.0012)));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:`uniform vec3 f,r;varying vec3 v;void main(){float g=1.-(1.-smoothstep(r.x,r.y,v.y))*exp(-r.z*max(v.y-4.,0.));gl_FragColor=vec4(mix(vec3(.30,.285,.25)*(1.-.5*v.x*v.x),f,g),(.35+.55*v.z)*(1.-g));}`}));
  m.frustumCulled=false;m.renderOrder=3.05;m.name='tsuna32';m.userData.vrGlow=true;m.raycast=()=>{};m.visible=false;scene.add(m);B.M.push(m);B.rp={m,A,N};}
function m32Rope(){const q=M32B.rp,R=M32B.R;if(!q)return;let n=0;const w=VR.warm>0;if(w&&!R.length)R.push([P.pos.x,-900,P.pos.z,P.pos.x+1,-900,P.pos.z]);for(const r of R){if(n>=q.N)break;q.A[0].array.set([r[0],r[1],r[2]],n*3);q.A[1].array.set([r[3],r[4],r[5]],n*3);n++;}q.m.geometry.instanceCount=n;q.m.visible=n>0;if(n)for(const a of q.A){a.updateRange.offset=0;a.updateRange.count=n*3;a.needsUpdate=true;}}
// ---- 爆発する武器と火の武器は、ここでは使えない。持っていたら、同じ強さの撃つ武器に替える（1 つめはスラッグ、2 つめは狙撃銃）
const m32Ok=w=>!!w&&/^(gun|arc|beam|frost)$/.test(w.kind)&&!/^(xr|db|np|cb)$/.test(w.ex||'')&&!w.sup;
function m32Arms(){const nm=[],L=W.slots.map(id=>WBYID[id]||WBYID.HR0);if(L.every(m32Ok))return;L.forEach((w,k)=>{if(m32Ok(w))return;const o=L[1-k],s=o.series==='SL'?'LS':'SL',A=ARSENAL.filter(q=>q.series===s).sort((a,b)=>Math.abs(a.lv-w.lv)-Math.abs(b.lv-w.lv));L[k]=A[0];nm.push(A[0].name);});W.slots=L.map(w=>w.id);W.st=W.slots.map(wstat);W.ammo=W.st.map(w=>w.mag);W.reloadT=[0,0];M32B.nm=nm;showWeaponModel(W.st[W.cur]);H.w0.textContent=WBYID[W.slots[0]].name;H.w1.textContent=WBYID[W.slots[1]].name;}
// ================= 札と目じるし =================
function m32Goal(){const S=SK,v=S.v,B=M32B;let g=null,bd=1e9;const pu=m32Ul(P.pos.x,P.pos.z,_m32d).u,at=(u,l)=>m32At(u,l,_m32a),set=(x,z,k)=>{g=[x,z,k];};B.gb=-1;
  if(!S.end&&!v.fin){if(S.ph===0){const o=at(M32C.IN,0);set(o.x,o.z,'糸の幕を切れ');}
   else{for(const K of v.c)if(K.m.length){const e=m32En(K.n);if(!e||e.dead)continue;m32Left(K,e);if(K.L<bd){bd=K.L;set(e.pos.x,e.pos.z,'まゆを引くクモを落とせ');}}
    if(!g){bd=1e9;for(const c of B.A)if(c.s<2&&(c.wk||c.s===1)){const d=Math.hypot(c.x-P.pos.x,c.z-P.pos.z)-(c.wk?60:0);if(d<bd){bd=d;set(c.x,c.z,c.wk?'急いで切れ':'まゆを切れ');}}}
    if(!g){bd=1e9;for(const G of B.B){let n=0;for(const c of G.a)if(c.s===0)n++;if(!n)continue;const q=m32Ul(G.x,G.z,_m32c).u-pu,d=q<-12?-q*.6:Math.hypot(G.x-P.pos.x,G.z-P.pos.z);if(d<bd){bd=d;B.gb=G.i;}}if(B.gb>=0){let m=1e9;for(const c of B.B[B.gb].a)if(c.s===0){const d=Math.hypot(c.x-P.pos.x,c.z-P.pos.z);if(d<m){m=d;set(c.x,c.z,'まゆを切れ');}}}}
    if(!g&&S.ph===4&&B.cn){const o=at(M32C.OUT+2,0);set(o.x,o.z,'出口まで送れ');}}}
  {const K=B.K[0];if(g&&g[2].endsWith('切れ')&&(S.ph===0?B.cn0>0&&Math.abs(pu-M32C.IN)<4.2:K.g>=0&&K.l>0&&!K.o))g=null;}
  if(!g){if(M26.goal)skGoal(null);return;}if(!M26.goal)skGoal(0,0,'');Object.assign(M26.goal,{x:g[0],z:g[1],k:g[2]});}
function m32Tags(){const S=SK,v=S.v,B=M32B,L=SKT.L;let n=0;const put=(x,y,z,t,q,hot,a)=>{if(n>=8)return;const o=L[n]||(L[n]={});n++;o.x=x;o.y=y;o.z=z;o.t=t;o.v=q;o.hot=hot;o.a=a==null?1:a;};
  if(!S.end){const K=B.K[0];if(S.ph===0&&B.cn0>0)put(..._m32p3(M32C.IN-.4,0,3.0),'糸の幕を切っている',Math.min(1,v.cu||0),0);
   if(K.g>=0&&K.l>0&&!K.o){const c=B.A[K.c];if(c)put(c.x,Math.max(c.y+2.25*c.hs,camera.position.y+.55),c.z,`まゆを切っている　${K.n}/${K.a}`,K.q,0);}
   for(const q of v.c)if(q.m.length){const e=m32En(q.n);if(e&&!e.dead)put(e.pos.x,e.pos.y+2.9*e.s,e.pos.z,q.b<0?'人を引いている':'まゆを引いている',m32Left(q,e),1);}
   let k=0;for(const c of B.A)if(c.wk===1&&v.w[c.i]>0&&k<3){k++;put(c.x,c.y+(c.pt?1.4:2.3*c.hs),c.z,`あと ${Math.ceil(v.w[c.i])} 秒`,v.w[c.i]/30,1);}}
  L.length=n;}
function _m32p3(u,l,h){const o=m32At(u,l,_m32a);return [o.x,CAVE.y(o.x,o.z)+h,o.z];}
// ================= 音（fp/nu/snd32.bin。作り方は asset/nushi/snd32.py）=================
async function m32SndLoad(){const B=M32B;if(B.sl||!AC)return;B.sl=1;nuSnd(()=>B.sl=0);try{const b=await fetch('fp/nu/snd32.bin').then(r=>{if(!r.ok)throw new Error('snd32');return r.arrayBuffer();});armUnpack(b,(k,q,L)=>{SFX.buf['a_'+k]=q;SFX.off['a_'+k]=0;if(L)ARM.lp[k]=L;});}catch(e){console.warn('まゆの音',e);}}
const _m32o=new V3();
function m32Snds(dt){const B=M32B,c=VR.on?camera.position:P.pos,S=B.S0;if((B.fr&3)===1){let w=0,m=1e9,q=0,m2=1e9,m3=1e9,rt=0,h=0;for(const a of B.A){const s=a.s,x=(s===3?a.q.x:a.x)-c.x,z=(s===3?a.q.z:a.z)-c.z,d=x*x+z*z+1.5;if(d>3600)continue;const g=1/(1+d/22);if(s<3&&a.b){w+=g;if(d<m){m=d;S.x=a.x;S.y=a.y+1.5*a.hs;S.z=a.z;}}else if(s===3&&a.m===2){const k=Math.min(1,a.q.v/1.1);q+=g*k;rt+=g*a.q.v;if(k>.2&&d<m2){m2=d;S.X=a.q.x;S.Y=a.q.y;S.Z=a.q.z;}if(!a.q.dk){h+=g*(1-.7*k);if(d<m3){m3=d;S.p=a.q.x;S.h=a.q.y;S.q=a.q.z;}}}}S.w=w;S.s=q;S.r=q>.01?rt/q:1;S.k=h;}
  if(S.w>.03)aLoop('m32i','nu_ikiL',Math.min(.5,.10*Math.pow(S.w,.7)),1,_m32o.set(S.x,S.y,S.z),7);if(S.s>.05)aLoop('m32a','nu_ayumiL',Math.min(.8,.14*Math.pow(S.s,.75)),clamp(.80+.2*S.r/1.7,.8,1.25),_m32o.set(S.X,S.Y+.2,S.Z),10);if(S.k>.08)aLoop('m32v','nu_koeL',Math.min(.34,.11*Math.pow(S.k,.6)),1,_m32o.set(S.p,S.h+1.4,S.q),7);
  for(const K of SK.v.c){const e=m32En(K.n);if(!e||e.dead)continue;if(K.st>1&&K.m.length)aLoop('m32h'+K.n,'nu_hikuL',.55,1,_m32o.set(e.pos.x,e.pos.y+.4,e.pos.z),11);else if(K.st===1)aLoop('m32m'+K.n,'nu_makuL',.5,1,_m32o.set(e.pos.x,e.pos.y+1,e.pos.z),10);}
  const K=B.K[0];if(K.g>=0&&K.l>0&&!K.o||SK.ph===0&&B.cn0>0)aLoop('m32k','nu_kiriL',.34,1,_m32o.set(P.pos.x,P.pos.y+1.3,P.pos.z),6);}
// ================= 相方への合図 =================
// s：[状態の並び, 床のまゆ [番号,x,z,向き]…, 運び屋 [虫, 束, 状態, まゆ…]…, 弱ったまゆ [番号, 秒]…, 印, 帰りの秒, 幕]、u：帰りの列の場所（0.25m ごと、1 人 2 文字）
function m32Send(dt){const v=SK.v,B=M32B;if(!NET.host)return;B.tx=(B.tx||0)-dt;B.tu=(B.tu||0)-dt;if(B.dt||B.tx<=0){B.dt=0;B.tx=1.6;const q=[];for(const i in v.q)if(q.length<110)q.push([+i,...v.q[i]]);hostEv('sk','s',v.s.join(''),q,v.c.map(K=>[K.n,K.b,K.st+10*(K.h+1),...K.m]),Object.keys(v.w).map(i=>[+i,Math.ceil(v.w[i])]),v.f&0xffffff,Math.round((v.mt||0)*10)/10,Math.round((v.cu||0)*100)/100);}
  if(SK.ph===4&&B.tu<=0){B.tu=1.3;hostEv('sk','u',m32Us());}}
// 起き上がっている途中の人は、いまの所（無いと、「続きから」で、もとのまゆの所まで戻ってしまう）
const m32Us=()=>{let s='';for(const c of M32B.A){const u=c.s!==3?0:c.m===2?c.q.u:clamp(m32Ul(c.x,c.z,_m32c).u,20,230);s+=u>0?Math.round(u*4).toString(36).padStart(2,'0'):'--';}return s;};
function m32Pull(a){const v=SK.v,B=M32B;if(typeof a[0]!=='string'||a[0].length!==B.A.length)return;const q=new Map();for(const r of a[1]||[])q.set(r[0],r);v.c=(a[2]||[]).map(r=>{const o=v.c.find(k=>k.n===r[0]);return {n:r[0],b:r[1],st:r[2]%10,h:(r[2]/10|0)-1,m:r.slice(3),t:0,L0:o&&o.L0};});v.w={};for(const [i,s] of a[3]||[])v.w[i]=s;
  for(const c of B.A){const s=+a[0][c.i];if(s!==c.s){if(s===1){const r=q.get(c.i);if(r){c.x=r[1];c.z=r[2];c.yaw=r[3];}}m32Set(c.i,s);}else if(s===1){const r=q.get(c.i);if(r&&Math.hypot(c.x-r[1],c.z-r[2])>.3){c.x=r[1];c.z=r[2];c.yaw=r[3];c.fy=m32Fl(c.x,c.z);c.y=c.fy+.17;}}c.wk=c.s===6?2:v.w[c.i]>0?1:0;}
  v.f=a[4]|0;if(Math.abs((v.mt||0)-a[5])>1.5)v.mt=+a[5]||0;v.cu=Math.max(v.cu||0,+a[6]||0);}
// 一人ずつの、道の上の長さ。now：「続きから」と、途中から加わったとき（待っていた所から、歩いた長さの分だけ、列へ寄った所に置く）
function m32Upos(s,now){const B=M32B;if(typeof s!=='string'||s.length!==B.A.length*2)return;for(const c of B.A){const k=s.substr(c.i*2,2);if(k==='--'||c.s!==3)continue;const u=parseInt(k,36)/4,q=c.q;if(!(u>0))continue;if(c.m!==2){if(!now)continue;c.m=2;c.op=1;q.hide=0;}if(!(q.u>0))m32Join(c,q);const d=u-q.u;if(now&&Math.abs(d)<.9&&SK.v.mt<q.sd)continue;if(now||Math.abs(d)>7){const L=m32Lat(u)+q.l0*.9,w=Math.max(0,-d)*.61;q.la=now?q.la+clamp(L-q.la,-w,w):L;q.u=u;q.e=0;q.ox=q.oz=0;m32At(q.u,q.la,_m32a);q.x=_m32a.x;q.z=_m32a.z;q.y=m32Fl(q.x,q.z);q.sd=0;}else q.e=d;}}
// ================= 作戦の式 =================
SKD[32]={L:M32L,gm:{'1_0':'- g','2_0':'- P','3_0':'- g','6_1':'pt e','6_2':'go P','9_0':'go P','13_0':'pt g','13_1':'here P','15_0':'pt e','16_0':'pt e','19_1':'- g'},wave:[0,1,2,3,4],calm:true,
 eye(n){let b=null,bd=400;if(SK.ph===0){m32At(M32C.IN,0,_m32d);_m32e.pos.set(_m32d.x,CAVE.y(_m32d.x,_m32d.z)+1.7,_m32d.z);return _m32e;}for(const c of M32B.A)if(c.s===3||c.s===0){const q=c.s===3?c.q:c,d=(q.x-n.pos.x)**2+(q.z-n.pos.z)**2+(c.s===3?0:60);if(d<bd){bd=d;b=c;}}if(!b)return null;const q=b.s===3?b.q:b;_m32e.pos.set(q.x,b.s===3?q.y+(q.cr>.5?.8:1.45):b.y+1.2,q.z);return _m32e;},
 cnt(){return SK.ph===4?['外へ出た人',this.out()+'/'+M32C.N]:['助けた人',(SK.v.s?m32Sv():0)+'/'+M32C.N];},
 out(){let n=0;for(const s of SK.v.s||[])if(s===5)n++;return n;},
 pre(){smLoad();m32Mat();},wait:()=>!!(SM.ld&&!SM.ok&&!SM.bad),
 st:()=>({s:Array(M32C.N).fill(0),q:{},w:{},h:{},g:{},c:[],f:0,cu:0,mt:0,ht:20}),
 on(){const S=SK,B=M32B;S.v=this.st();Object.assign(M26,{on:true,D:this,ph:3,t:0,k:0,q:0,say:0,s0:0,ride:0,ev:[],heli:null,tr:[],je:0});Object.assign(B,{up:0,M:[],R:[],fl:[],K:[{g:-1,t:0,n:0,c:0,l:0,a:0,q:0,o:9},{g:-1,t:0,n:0,c:0,l:0,a:0,q:0,o:9}],O:null,so:1,dt:1,hd:999,tl:0,cn:0,cn0:0,la:null,S0:{x:0,y:0,z:0,X:0,Y:0,Z:0,w:0,s:0,r:1},rp:null,f:NET.fireN|0,fr2:null,nr:0,nt:0,sm:0,nm:null,hi:-1});if(!CW.D)return;
  smLoad();m32Light();m32Lay();for(const c of B.A){Object.assign(c,{s:0,t:0,m:0,y0:0,f0:0,ck:0,pt:0,wk:0,hd:0,gd:0,hw:c.yaw});const q=c.q=smNew(3200+c.i,c.ch);q.bits&=~(SMP.cart|SMP.stroller);if(q.arm===2||q.arm===3)q.arm=0;Object.assign(q,{dl:mulberry32(c.i*77+5)(),ox:0,oz:0,tx:0,tz:0,av:0,nr:1,vs:0,e:0,u:-1,la:0,j:0,l0:0,sp:2,sd:0,bc:0,bo:0,lt:0,lw:0,nb:99,dk:0,hk:0,vy:0,hide:1,pdt:0});}
  B.P=B.A.map(c=>c.q);m32Make();m32Ito();m32Maku();m32RopeMk();B.L=m32Path();B.up=1;m32Arms();
  const o=m32At(M32C.S0,0,_m32a),yw=Math.atan2(o.tx,o.tz);P.pos.set(o.x,m32Fl(o.x,o.z),o.z);P.vel.set(0,0,0);P.yaw=yw;P.pitch=0;let k=0;for(const n of npcs){m32At(M32C.S0-1.6-(k>>1)*1.5,(k&1?-1:1)*(1.7+(k>>1)*.5),_m32a);n.pos.set(_m32a.x,m32Fl(_m32a.x,_m32a.z),_m32a.z);n.vel.set(0,0,0);n.yaw=yw;if(n.wpn==='rl')n.wpn='ar';k++;}cwFlood(CW.S.F[0],cwNode(P.pos.x,P.pos.z));},
 off(){m26Off();smHide();smStop();const B=M32B;for(const m of B.M){scene.remove(m);m.geometry.dispose();}B.M=[];B.Q=null;B.A=[];B.B=[];B.P=[];B.S=null;B.lt=null;B.cu=[];B.up=0;B.rp=null;B.O=null;B.H=null;SKT.L=[];},
 go(ph){const B=M32B;if(ph>0&&B.cu[1]&&!B.cu[1].on){B.cu[1].on=1;const o=m32At(M32C.IN,0,_m32a);m32Snd('maku',o.x,CAVE.y(o.x,o.z)+2,o.z,.9,14,1);}if(ph===1)skSay(1);if(ph===3)skSay(3);if(ph===4){m32March();skSay(8,{cut:1});}},
 waves(dt){const S=SK,v=S.v,B=M32B;if(!B.up)return;const M=m32Men(),f=(b,t,g)=>{if(!(v.f&b)&&t){v.f|=b;g();}};let mu=0;for(const T of M)mu=Math.max(mu,m32Ul(T.pos.x,T.pos.z,_m32c).u);
  // 始めから天井にいるクモ（ここで出す。on で出すと、「続きから」で、保存した分と重なる）
  f(524288,1,()=>{for(const [n,a,b,w] of [[5,66,112,6.5],[3,134,176,3.5],[5,190,228,3.2]])for(let i=0,N=skN(n);i<N;i++)m32Hang0(a+(b-a)*(i+.5)/N+rand(-2,2),rand(-w,w),9);});
  if(S.ph===0){B.cn0=0;for(const T of M){const d=Math.abs(m32Ul(T.pos.x,T.pos.z,_m32c).u-M32C.IN);if(d<4.2)B.cn0++;if(d<12.5)f(1,1,()=>skSay(12));}if(B.cn0){v.cu+=dt/2.2*(.7+.3*B.cn0);if(v.cu>=1){v.cu=1;B.cn0=0;skDrop();skGo(1);B.dt=1;}}}
  if(!P.downed)m32Knife(P,B.K[0],dt,1);if(NET.on&&RP&&!RP.down)m32Knife(RP,B.K[1],dt,1);
  const sv=m32Sv(),ls=m32Lost();let cl=0;for(const s of v.s)if(s<3)cl++;
  if(S.ph===1&&mu>123)skGo(2);if(S.ph===2&&mu>181)skGo(3);if(S.ph===1&&mu>181)skGo(3);
  this.noise();m32Weak(dt);
  // 運び屋
  if(S.ph>0&&S.ph<4&&sv&&cl){v.ht-=dt*(v.c.length?.5:1);if(v.ht<=0){v.ht=M32W[Math.min(4,diffIdx)]*rand(.85,1.15);if(v.c.length<(diffIdx>2?3:2)){const e=m32Haul(S.ph===1&&(v.hn|0)%3>0?3:0);if(e)v.hn=(v.hn|0)+1;else v.ht=6;}}}
  for(let i=v.c.length-1;i>=0;i--){const K=v.c[i],e=m32En(K.n);if(!e||e.dead||e.gone26&&!K.m.length){m32Drop(K);v.c.splice(i,1);B.dt=1;}}
  // 巣：半分を切ると、奥から来る
  if(S.ph===3){let n=0;for(const c of B.A)if(c.b>9&&c.s===3)n++;f(8,n>=40,()=>m32Foe(skN(3),231));}
  if(S.ph>0&&S.ph<4&&!cl){v.z=(v.z||0)+dt;if(v.z>3.4)skGo(4);}else if(S.ph<4)v.z=0;
  if(S.ph===4){const h=B.hd;const q=B.tl;f(4096,S.t>9||q<186,()=>{m32Foe(skN(3),231);m32Haul(1);S.ev.push([1.5,()=>{if(SK.D===this&&!SK.end)skSay(15,{top:1});}]);});f(8192,q<152&&B.cn>20,()=>{for(let i=0,n=diffIdx>1?3:2;i<n;i++)m32Haul(2);});f(131072,q<124&&B.cn>10,()=>{m32Hole(skN(4));S.ev.push([7,()=>{if(SK.D===this&&!SK.end&&M32B.cn>10)m32Hole(skN(3));}]);});f(262144,q<108&&B.cn>20,()=>{for(let i=0,n=diffIdx>1?3:2;i<n;i++)m32Haul(2);m32Foe(skN(2),clamp(q+44,130,200));});f(16384,h<23,()=>skSay(17));f(65536,B.cn<56&&B.cn>24&&v.f&16384&&S.t>40,()=>skSay(4));
   if(!B.cn&&!cl&&!B.A.some(c=>c.s===3)&&S.t>4&&!v.fin){v.fin=1;m32Away();S.ev.push([1.6,()=>{if(SK.D===this&&G.state==='playing')skClose(m32Lost()?10:null);}]);}}
  if(!v.fin&&M32C.N-ls<150){v.fin=1;skSay(11,{cut:1});S.ev.push([6.5,()=>{if(SK.D===this&&G.state==='playing'&&!SK.end)endGame(false);}]);}
  m32Send(dt);},
 noise(){const B=M32B,f=NET.fireN|0;if(f!==B.f){B.f=f;m32Noise(P.pos,17,.10);}if(NET.on&&RP){const r=RP.fire|0;if(B.fr2===null)B.fr2=r;if(r!==B.fr2){B.fr2=r;m32Noise(RP.pos,17,.10);}}},
 hit(e){if(e.run===m32Car)e.b33=8;},
 boom(p,R){for(const c of M32B.A)if(c.s<3&&Math.hypot(c.x-p.x,c.y+1-p.y,c.z-p.z)<R+.6)m32Hurt(c.i,.55);m32Noise(p,40,.8);},
 near(){const B=M32B;if((B.nt-=1)<0){B.nt=20;let n=0;for(const e of enemies)if(!e.dead&&!e.gone26&&(NET.guest?Math.abs(wrapPi(e.roll))<2.2:e.aggro)&&!e.run&&Math.hypot(e.pos.x-P.pos.x,e.pos.z-P.pos.z)<48)n++;B.nr=n;}return B.nr;},
 bgm(){const S=SK,v=S.v;if(S.ph===0||v.fin)return 'silence';const n=this.near();if(S.ph===4)return n>1||v.c.length?'battle':'silence';return n||v.c.some(K=>K.m.length)?'crisis':'silence';},
 chat:k=>!!M28K[k],
 frame(dt){const S=SK,v=S.v,B=M32B,on=G.state==='playing'||G.state==='win';if(!B.up)return;m26SndLoad();m32SndLoad();if(SM.ok&&!B.sm&&smStart())B.sm=1;B.R.length=0;
  if(B.nm&&B.nm.length&&S.T>6.5){toastSafe(B.nm.join('、')+' に替えました');B.nm=null;}
  if(dt>0&&on){ // 入り口の幕は、切れるまで通れない
   if(S.ph===0||S.ph===1&&B.cu[1].f<.6){const q=T=>{const o=m32Ul(T.pos.x,T.pos.z,_m32c);if(o.u>M32C.IN-1.5&&o.u<M32C.IN+5){const k=o.u-M32C.IN+1.5;m32At(o.u,0,_m32a);T.pos.x-=_m32a.tx*k;T.pos.z-=_m32a.tz*k;}};q(P);if(!NET.guest)for(const n of npcs)q(n);if(NET.guest&&S.ph===0){B.cn0=Math.abs(m32Ul(P.pos.x,P.pos.z,_m32c).u-M32C.IN)<4.2?1:0;if(B.cn0)v.cu=Math.min(.97,v.cu+dt/2.2);}}else B.cn0=0;
   const C=B.cu;if(C[1].on&&C[1].f<1){C[1].f=Math.min(1,C[1].f+dt/1.3);C[1].U.uF.value=nuS(0,1,C[1].f);}if(S.ph===4&&B.cn&&B.hd<34&&C[0].f<1){C[0].f=Math.min(1,C[0].f+dt/5);C[0].U.uF.value=.62*nuS(0,1,C[0].f);}
   if(NET.guest){if(!P.downed)m32Knife(P,B.K[0],dt,0);for(const i in v.w)v.w[i]=Math.max(.1,v.w[i]-dt);}
   m32Folk(dt);m32Semai();m32Drag(dt);for(let i=B.fl.length-1;i>=0;i--){const c=B.fl[i];if(c.s!==1){B.fl.splice(i,1);continue;}c.vy+=15*dt;c.y-=c.vy*dt;c.pt+=(-1.5708-c.pt)*Math.min(1,dt*7);if(c.y<=c.fy+.17){c.y=c.fy+.17;if(Math.abs(c.pt+1.5708)<.03){c.pt=-1.5708;B.fl.splice(i,1);}c.vy=0;}}for(const c of B.A)if(c.s===3&&c.m!==2&&!c.pt&&c.y>c.f0+.5)B.R.push([c.T[0],c.T[1],c.T[2],c.x,c.y+1.93*c.hs,c.z]);m32Snds(dt);}
  if(B.sm)smDraw(B.P,on?dt:0);m32Draw();m32Rope();if(G.state==='playing'){m32Goal();m32Tags();}else SKT.L=[];},
 gev(k,a){if(k==='m')m32Hurt(a[0]|0,clamp(+a[1]||0,0,1));},
 ev(k,a){if(!M32B.up)return;if(k==='s')m32Pull(a);else if(k==='u')m32Upos(a[0],0);},
 // 虫の印：[1, u, l] 天井、[2, 何番目の運び屋]
 save(){const S=SK,B=M32B,v=JSON.parse(JSON.stringify(S.v));v.s=S.v.s.join('');v.mt=Math.round((v.mt||0)*10)/10;const r=x=>Math.round(x*100)/100;v.q={};v.g={};for(const c of B.A)if(c.s===1||c.s===2)v.q[c.i]=[r(c.x),r(c.z),r(c.yaw)];else if(c.s===3&&c.gd&&S.ph<4)v.g[c.i]=[r(c.wx),r(c.wz)];for(const i in v.w)v.w[i]=Math.ceil(v.w[i]);v.h={};v.c=v.c.map(K=>({n:K.n,b:K.b,h:K.h,st:K.st===1?0:K.st===3?2:K.st,m:K.m,t:0,L0:K.L0&&Math.round(K.L0)}));
  return {v,u:S.ph===4?m32Us():0,ru:enemies.filter(e=>!e.dead).map(e=>{if(e.hg32&&e.hg32.tu!==undefined&&!e.hg32.cl)return [1,Math.round(e.hg32.u),Math.round(e.hg32.l)];const k=S.v.c.findIndex(K=>K.n===e.nid);return k>=0?[2,k]:0;})};},
 load(R,nt){const S=SK,B=M32B,w=S.v,v=S.v=Object.assign(this.st(),w);const s=typeof w.s==='string'&&w.s.length===M32C.N?w.s:'0'.repeat(M32C.N);v.s=Array(M32C.N).fill(0);for(const k of ['q','w','h','g'])if(!v[k]||typeof v[k]!=='object'||Array.isArray(v[k]))v[k]={};if(!Array.isArray(v.c))v.c=[];if(!B.up)return;
  const L=Array.isArray(R.ru)?R.ru:[];let i=0;const ok=new Set();if(!NET.guest){for(const e of enemies)if(!e.dead){const q=L[i++];if(!Array.isArray(q))continue;if(q[0]===1){e.aggro=false;e.hg32={u:q[1],l:q[2],tu:-1,tl:0,r:9,w:rand(0,3),k:0,y:0,c:.3};m32Roof(e,1);e.roll=Math.PI;e.pitch=0;}else if(q[0]===2&&v.c[q[1]]){const K=v.c[q[1]];if(!(K.h>=0&&K.h<M32H.length))K.h=-1;K.n=e.nid;ok.add(K);e.run=m32Car;e.nc=1;e.o32=rand(-1.5,1.5);}}v.c=v.c.filter(K=>ok.has(K));}
  const hv=new Set();for(const K of v.c)for(const k of K.m)hv.add(k);for(const c of B.A)if(c.s)m32Set(c.i,0,1); // 途中から加わった相方には、まゆの様子 s が先に届いて、起き上がる途中のことがある。はじめから並べ直す
  for(const c of B.A){let t=clamp(+s[c.i]||0,0,6);if(t===2&&!hv.has(c.i))t=1;v.s[c.i]=t;{const g=t===3&&v.g[c.i];if(Array.isArray(g)){c.wx=+g[0]||c.wx;c.wz=+g[1]||c.wz;c.gd=1;}}if(c.s===t)continue;if(t===1||t===2){const q=v.q[c.i];if(Array.isArray(q)){c.x=q[0];c.z=q[1];c.yaw=q[2];}c.fy=m32Fl(c.x,c.z);c.y=c.fy+.17;c.pt=-1.5708;}m32Set(c.i,t,1);if(t===2){c.pt=-1.5708;}c.L=m32Lit(c.x,c.y+.8,c.z);}for(const c of B.A)c.wk=c.s===6?2:v.w[c.i]>0?1:0;for(const k in v.q)if(v.s[k]!==1)delete v.q[k];
  if(S.ph>0&&B.cu[1]){B.cu[1].on=1;B.cu[1].f=1;B.cu[1].U.uF.value=1;}if(S.ph===4){const m=v.mt;m32March();v.mt=Math.max(m,.01);for(const c of B.A)if(c.s===3)c.q.sd=Math.min(c.q.sd,99);m32Upos(R.u,1);}B.f=NET.fireN|0;B.dt=1;},
};
// 終わり：残ったクモは、奥へ引き上げる
function m32Away(){for(const e of enemies)if(!e.dead&&!e.hg32){e.run=m32Back;e.nc=1;}}
function m32Back(e,dt){const o=m32Ul(e.pos.x,e.pos.z,_m32d),u=o.u;m32Go(e,Math.min(240,u+8),m32Lat(u+8),e.spd*1.1);if(u>226||Math.hypot(e.pos.x-P.pos.x,e.pos.z-P.pos.z)>75)e.gone26=1;return M32R;}
// ================= ゲームへのつなぎ =================
const _m32e={pos:new V3(),s:.1};
const M32DU=Object.assign({},DUC.cloth,{d:[.42,.40,.35],c:[.50,.48,.43],a:.5,z:.7}),m32On=()=>M32B.up&&SK.D===SKD[32];
{const w=(f,g)=>g(f);
 cwSetup=w(cwSetup,f=>function(D){m32Map(D,m32Is());f(D);});
 // Quest では、駅のタイルが白くとんで、まゆが見分けにくい（画面の仕上げの式を通らないため）。この作戦だけ、焼いた光を弱くする
 cwEye=w(cwEye,f=>function(r){const x=f(r);if(!VR.on||r.l!==3||!m32On())return x;const u=r.u-CW.D.lan[3][2];return x*(.72-.38*clamp(Math.min((u-46)/8,(126-u)/8),0,1));});
 atRough=w(atRough,f=>function(x,z){const a=f(x,z);if(!m32On()||!CW.D)return a;const p=m32Pf(x,z);return p>.02?Math.max(a,CAVE.y(x,z)+p):a;});
 duSurf=w(duSurf,f=>function(hit,p){return hit.kind==='mayu'?M32DU:f(hit,p);});
 bulletHole=w(bulletHole,f=>function(hit,hp,big){if(hit.kind==='mayu'){m32Hurt(hit.obj,m32Pow(W.st[W.cur]));return;}return f(hit,hp,big);});
 // 1 匹が気づいても、地底の奥の群れまでは起こさない
 aggroOn=w(aggroOn,f=>function(e){if(!m32On()||e.aggro)return f(e);const F=[];for(const q of enemies)if(!q.aggro&&q!==e&&(q.pos.x-e.pos.x)**2+(q.pos.z-e.pos.z)**2>144){q.aggro=true;F.push(q);}try{f(e);}finally{for(const q of F)q.aggro=false;}});
 // 相方の画面：天井のクモは、さかさまのまま、足を付けてはう
 netEnemyStep=w(netEnemyStep,f=>function(e,dt){f(e,dt);if(m32On()&&e.type==='spider'&&Math.abs(wrapPi(e.trol||0))>2.4){e.onGround=true;e.airT=0;e.gait=(e.gait||0)+Math.hypot(e.vel.x,e.vel.z)*dt*e.def.legSpeed*.75/e.def.speed*1.6;spPose(e,dt,0);}});
 rdM26=w(rdM26,f=>function(){if(m32On()){const x=RD.x,B=M32B;x.fillStyle='#bfe9d2';for(const c of B.A)if(c.s===3&&(c.i&1)){rdAt(c.q.x,c.q.z,6);if(!RD.far)x.fillRect(RD.u-1.3,RD.v-1.3,2.6,2.6);}for(const g of B.B){let n=0;for(const c of g.a)if(c.s===0)n++;if(!n)continue;rdAt(g.x,g.z,8);if(RD.L<RD.R*1.7)rdDot(g.x,g.z,'#7dff9a',8,true);}for(const c of B.A)if(c.s===1||c.s===2)rdDot(c.x,c.z,c.wk||c.s===2?'#ffb04a':'#7dff9a',6);}f();});
}
