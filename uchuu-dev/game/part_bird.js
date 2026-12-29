// ================= 鳥 =================
// 街の歩道のハト（近づくか、銃声がすると、いっせいに飛び立つ）、空を回るカラス・ウミネコ・トビ、大きな音で近くの木から飛び出すスズメ。
// 描画は全部で 1 回。羽ばたきと、とまった姿は、頂点の計算。当たり判定はなく、二人プレイでも自分の画面だけの物（街の並びの乱数は使わない）
const BRD={N:36,m:null,L:[],key:'',t:0,loud:-99,flush:0,sx:0,A:null};
// 種類ごと：体長（m）、片方の翼の長さ（体長の何倍か）、羽ばたき（1 秒に何回）、速さ、色（背・腹・頭・翼・翼の先・くちばしと足）
const BRDK=[{n:'ハト',l:.33,w:.98,f:7.5,v:11,c:['#7e858f','#8d939b','#4b5a5c','#9298a0','#3e4249','#b0705f']},{n:'カラス',l:.56,w:.94,f:3.4,v:9,c:['#16171c','#1b1c21','#121317','#191a20','#0f1013','#1d1d20']},
  {n:'ウミネコ',l:.47,w:1.34,f:2.6,v:9.5,c:['#e6e9ea','#f0f2f2','#f1f3f3','#7f8a94','#23262a','#d9b13c']},{n:'トビ',l:.6,w:1.36,f:1.9,v:9,c:['#5b4532','#6b523a','#7b6248','#54402e','#2f241b','#3a3632']},{n:'スズメ',l:.145,w:.82,f:13,v:9,c:['#7c5a3b','#c9bca8','#6b4327','#6e4f34','#3f2d1f','#3a332c']}];
const BRD_VS=`attribute vec3 pF,nF;attribute vec4 aW,iP,iD,iK;uniform vec3 bC[30];uniform float bW[5];varying vec3 vC,vN;varying float vA,vS;uniform vec3 fSun;
#include <fog_pars_vertex>
void main(){int sp=int(iK.x+.5);float m=iK.z,ph=iD.w;vec3 p=position,n=normal;
 if(aW.x!=0.){ // 翼：付け根から先へ、少し遅れて曲がる
  float s=aW.y,h=bW[sp],a=m*sin(ph)*.9+.10,b=a+m*sin(ph-1.15)*.75-.16,L=min(s,.42)*h,K=max(s-.42,0.)*h;
  p=vec3(aW.x*(.045+cos(a)*L+cos(b)*K),.022+sin(a)*L+sin(b)*K,p.z-K*.34*m*max(0.,sin(ph+1.2)));float e=s<.42?a:b;n=vec3(-aW.x*sin(e),cos(e),0.);}
 else p.y-=.045*m*sin(ph-.35);
 if(iK.y>0.){vec3 q=pF,w=nF;if(aW.w<.5){float c=cos(m),s=sin(m);q=vec3(q.x,c*q.y-s*q.z,s*q.y+c*q.z);w=vec3(w.x,c*w.y-s*w.z,s*w.y+c*w.z);}p=mix(p,q,iK.y);n=mix(n,w,iK.y);}
 vec3 c=cos(iD.xyz),s=sin(iD.xyz);
 #define TURN(v) v=vec3(c.z*v.x-s.z*v.y,s.z*v.x+c.z*v.y,v.z);v=vec3(v.x,c.y*v.y+s.y*v.z,-s.y*v.y+c.y*v.z);v=vec3(c.x*v.x+s.x*v.z,v.y,-s.x*v.x+c.x*v.z);
 TURN(p) TURN(n)
 vN=n;vC=bC[sp*6+int(aW.z+.5)]*(.9+.2*fract(iK.w));vS=iK.w<1.?1.:.0;vA=1.;p=iP.xyz+p*iP.w;
 if(aW.w>1.5){ // とまっている鳥の足もとの影。日の光と反対へずらす
  vec2 u=-fSun.xz/max(fSun.y,.4)*vS,q=vec2(c.x*position.x*.15+s.x*position.z*.3,-s.x*position.x*.15+c.x*position.z*.3);q+=u*(.16+.6*max(0.,dot(q,u)));p=iP.xyz;if(iK.y>.01)p+=vec3(q.x,-.222,q.y)*iP.w;vA=iK.y*aW.y*(.55+.45*vS);}
 vec4 mvPosition=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;if(aW.w>1.5)gl_Position.z-=.0004*gl_Position.w;
#include <fog_vertex>
}`,BRD_FS=`${FAR_LIT}varying vec3 vC,vN;varying float vA,vS;
#include <fog_pars_fragment>
void main(){vec3 n=normalize(vN);float a=dot(n,fSun);gl_FragColor=vec4(fLin(vC)*(F_SC*vS*(max(a,0.)+.3*max(-a,0.))*.85+mix(F_GD,F_SK,n.y*.5+.5)),1.);if(vA<.999)gl_FragColor=vec4(0.,0.,0.,vA);
#include <fog_fragment>
}`;
function brdGeo(){const P=[],N=[],Q=[],M=[],W=[],I=[],V=(p,n,q,m,w)=>{P.push(...p);N.push(...n);Q.push(...q);M.push(...m);W.push(...w);return P.length/3-1;};
  // 足もとの影（いちばん先に描く）
  {const m=V([0,0,0],[0,1,0],[0,0,0],[0,1,0],[0,.62,0,2]);for(let k=0;k<20;k++){const t=(k%10)/10*6.2832,q=k<10?.62:1;V([Math.cos(t)*q,0,Math.sin(t)*q],[0,1,0],[0,0,0],[0,1,0],[0,k<10?.5:0,0,2]);}for(let k=0;k<10;k++){const a=m+1+k,b=m+1+(k+1)%10;I.push(m,b,a,a,b,a+10,b,b+10,a+10);}}
  // 胴：[前後, 高さ, 横の太さ, 縦の太さ, 色（背側）, 色（腹側）, とまったときの前後, 高さ]
  const R=[[.5,.010,.002,.002,5,5,.352,.262],[.432,.014,.015,.015,5,5,.290,.270],[.424,.016,.031,.033,2,2,.282,.271],[.372,.022,.052,.056,2,2,.236,.276],[.31,.018,.054,.058,2,2,.192,.248],[.24,.004,.060,.064,2,2,.168,.186],[.15,-.010,.100,.104,2,1,.136,.080],[.03,-.012,.114,.112,0,1,.046,.000],[-.1,-.002,.092,.084,0,1,-.074,-.052],[-.21,.012,.052,.044,0,1,-.180,-.086],[-.29,.018,.024,.012,0,1,-.255,-.108]],K=8,o0=P.length/3;
  R.forEach((r,i)=>{const a=R[Math.max(0,i-1)],b=R[Math.min(R.length-1,i+1)],D=(k,y)=>{const z=a[k]-b[k],e=a[y]-b[y],l=Math.hypot(z,e)||1;return [z/l,e/l];},[z0,y0]=D(0,1),[z1,y1]=D(6,7),sl=(b[2]-a[2])/Math.max(.02,Math.hypot(a[0]-b[0],a[1]-b[1]));
    for(let k=0;k<K;k++){const t=k/K*6.2832,x=Math.cos(t),y=Math.sin(t),X=x*r[2],Y=y*r[3];V([X,r[1]+Y*z0,r[0]-Y*y0],[x,y*z0+sl*y0,-y*y0+sl*z0],[X,r[7]+Y*z1,r[6]-Y*y1],[x,y*z1+sl*y1,-y*y1+sl*z1],[0,0,y>-.2?r[4]:r[5],0]);
      if(i){const c=o0+(i-1)*K+k,d=o0+(i-1)*K+(k+1)%K;I.push(c,c+K,d,d,c+K,d+K);}}});
  // 目
  for(const s of [-1,1]){const o=[];for(const [y,z] of [[.012,0],[0,.013],[-.012,0],[0,-.013]])o.push(V([s*.0525,.034+y,.378+z],[s,.2,.2],[s*.0525,.288+y,.242+z],[s,.2,.2],[0,0,4,0]));I.push(o[0],o[1],o[2],o[0],o[2],o[3]);}
  // 尾
  {const o=[[-.022,-.26,.018,-.022,-.235,-.098,0],[.022,-.26,.018,.022,-.235,-.098,0],[.088,-.475,.012,.040,-.455,-.172,4],[0,-.5,.016,0,-.478,-.176,4],[-.088,-.475,.012,-.040,-.455,-.172,4]].map(q=>V([q[0],q[2],q[1]],[0,1,0],[q[3],q[5],q[4]],[0,.95,-.3],[0,0,q[6],0]));I.push(o[0],o[1],o[3],o[1],o[2],o[3],o[0],o[3],o[4]);}
  // 翼：前のふち・真ん中・後ろのふち。たたんだときは、体の横に沿う
  const S=[0,.22,.42,.7,1],A=[.125,.195,.215,.115,-.105],B=[-.105,-.130,-.125,-.150,-.165],ca=Math.cos(.42),sa=Math.sin(.42);
  for(const s of [-1,1]){const b=P.length/3;S.forEach((u,i)=>[0,.62,1].forEach((c,j)=>{const z=A[i]+(B[i]-A[i])*c,fz=.15-u*.50-c*.05,fy=.052-c*.105*(1-.72*u),fx=s*(.112-.075*u*u-.012*Math.abs(c-.5));V([s*u,0,z],[0,1,0],[fx,fy*ca+fz*sa+.004,-fy*sa+fz*ca],[s*.93,.36,0],[s,u,i>3||j>1?4:3,0]);}));
    for(let i=0;i<4;i++)for(let j=0;j<2;j++){const a=b+i*3+j,c=a+3;I.push(a,a+1,c,c,a+1,c+1);}}
  // 足：飛んでいる間は、たたんで見えない
  for(const s of [-1,1]){const o=(x,y,z)=>V([s*.02,-.04,-.1],[0,0,1],[s*.036+x,y,z],[0,.3,1],[0,0,5,1]),a=o(-.010,-.07,.0),b=o(.010,-.07,.0),c=o(.009,-.235,.012),d=o(-.009,-.235,.012),e=o(.03,-.236,.07),f=o(-.03,-.236,.07);I.push(a,d,b,b,d,c,d,f,c,c,f,e);}
  const g=new THREE.InstancedBufferGeometry(),F=(k,a,n)=>g.setAttribute(k,new THREE.Float32BufferAttribute(a,n));F('position',P,3);F('normal',N,3);F('pF',Q,3);F('nF',M,3);F('aW',W,4);g.setIndex(I);return g;}
function brdInit(){const g=brdGeo(),C=[],hx=c=>new THREE.Vector3(...[1,3,5].map(i=>parseInt(c.substr(i,2),16)/255));BRD.A={};for(const k of ['iP','iD','iK'])g.setAttribute(k,BRD.A[k]=new THREE.InstancedBufferAttribute(new Float32Array(BRD.N*4),4).setUsage(THREE.DynamicDrawUsage));g.instanceCount=0;
  for(const k of BRDK)for(const c of k.c)C.push(hx(c));const m=BRD.m=new THREE.Mesh(g,farMat(BRD_VS,BRD_FS,{u:{bC:{value:C},bW:{value:BRDK.map(k=>k.w)}},p:{side:THREE.DoubleSide,transparent:true}}));m.frustumCulled=false;m.name='鳥';m.visible=false;scene.add(m);}
// k 種類、st 0 とまる・1 空を回る・2 逃げる
function brdAdd(k,st,x,y,z,yaw){if(BRD.L.length>=BRD.N)return null;const R=Math.random,b={k,st,x,y,z,yaw,sh:0,pit:0,rol:0,ph:R()*6.28,m:0,am:0,vx:0,vy:0,vz:0,t:R()*3,w:R(),s:BRDK[k].l*(.93+R()*.14),fo:st?0:1,a:R()*6.28,r:0,h:0,c:null,g:0,wk:0};BRD.L.push(b);return b;}
const brdOpen=(x,z)=>x>BOUNDS.x0+2&&x<BOUNDS.x1-2&&z>BOUNDS.z0+2&&z<BOUNDS.z1-2&&!isBlocked(x,z,1.1)&&!(YX0!=null&&x>YX0-3)&&Math.abs(groundY(x,z))<.03&&floorAt(x,z)<.05;
// ハトの群れを、歩いて行けそうな開けた所に置く
function brdFlock(a,b){for(let i=0;i<26;i++){const an=Math.random()*6.283,d=a+Math.random()*(b-a),x=P.pos.x+Math.sin(an)*d,z=P.pos.z+Math.cos(an)*d;if(!brdOpen(x,z)||trArt(x,z,.5)>0&&i<18)continue;
    let n=0;const w=6+Math.random()*4|0;for(let j=0;j<w*3&&n<w;j++){const e=Math.random()*6.283,r=.4+Math.sqrt(Math.random())*2.7,X=x+Math.cos(e)*r,Z=z+Math.sin(e)*r;if(!brdOpen(X,Z)||props.some(p=>Math.hypot(p.mesh.position.x-X,p.mesh.position.z-Z)<p.r+.3)||BRD.L.some(q=>!q.st&&Math.hypot(q.x-X,q.z-Z)<.38))continue;const q=brdAdd(0,0,X,groundY(X,Z),Z,Math.random()*6.283);if(q){q.g=1;q.sh=brdShade(X,q.y+.1,Z);n++;}}
    return true;}return false;}
// 空を回る鳥。c は、みんなで回る中心
function brdSoar(k,n,r,h){const c={x:P.pos.x+(Math.random()-.5)*50,z:P.pos.z+(Math.random()-.5)*50,off:0};for(let i=0;i<n;i++){const q=brdAdd(k,1,c.x,h,c.z,0);if(!q)return;q.c=c;q.r=r*(.6+Math.random()*.9);q.h=h*(.75+Math.random()*.6);q.d=Math.random()<.5?-1:1;if(k===3||k===1&&n>4)q.d=1;q.x=c.x+Math.cos(q.a)*q.r;q.z=c.z+Math.sin(q.a)*q.r;q.y=Math.max(0,brdGy(q.x,q.z))+q.h;}}
const brdGy=(x,z)=>TERR.on?TERR.f(clamp(x,-MAP,MAP),clamp(z,-MAP,MAP)):0;
function brdFly(b,ax,az,up){const v=BRDK[b.k].v*(.85+Math.random()*.4),l=Math.hypot(ax,az)||1,e=(Math.random()-.5)*1.1,c=Math.cos(e),s=Math.sin(e),x=ax/l,z=az/l;b.st=2;b.t=0;b.wk=Math.random()*(b.k===4?.5:.28);b.tx=(x*c-z*s)*v;b.tz=(x*s+z*c)*v;b.ty=up*(.8+Math.random()*.5);}
// 大きな音がしたとき：とまっている鳥は飛び立ち、近くの木からスズメが飛び出し、空の鳥は遠くへよける
function brdScare(){const w=BRD.key.split('/')[1];for(const b of BRD.L){if(!b.st)brdFly(b,b.x-P.pos.x,b.z-P.pos.z,4.2);else if(b.c)b.c.off=26;}
  if(w==='night'||w==='rain'||BRD.t<BRD.flush)return;let T=null,S=-1;const fx=Math.sin(P.yaw),fz=Math.cos(P.yaw);bkNear(P.pos.x,P.pos.z,46,(it,dx,dz)=>{const k=it.d.cr;if(!k)return;const d=Math.hypot(dx,dz);if(d<13)return;const q=(dx*fx+dz*fz)/d+Math.random()*.35;if(q>S){S=q;T=it;}});
  if(!T)return;BRD.flush=BRD.t+45;const c=T.d.cr,gy=groundY(T.x,T.z),n=9+Math.random()*6|0;for(let i=0;i<n;i++){const a=Math.random()*6.283,r=c[1]*T.s*.8,b=brdAdd(4,2,T.x+Math.cos(a)*r,gy+c[0]*T.s+(Math.random()-.2)*r,T.z+Math.sin(a)*r,a);if(b){brdFly(b,T.x-P.pos.x+Math.cos(a)*9,T.z-P.pos.z+Math.sin(a)*9,3.4);b.y0=1;}}
  ambBird(T.x,gy+c[0]*T.s,T.z,.8);}
function brdSet(key){BRD.key=key;BRD.L.length=0;BRD.flush=0;BRD.sx=0;BRD.loud=AMB.loud;if(!key)return;const [m,w]=key.split('/'),d=w==='dusk';if(w==='night'||w==='rain')return;
  if(m==='suburb'){brdSoar(1,d?7:3,d?36:26,d?40:26);brdFlock(14,30);}else if(m==='city'||m==='highrise'){brdSoar(1,d?6:4,34,m==='highrise'?58:40);brdFlock(12,26);brdFlock(28,50);}else if(m==='port'){brdSoar(2,8,24,17);brdSoar(3,1,40,52);brdFlock(16,34);}else if(m==='gorge'){brdSoar(3,3,38,46);}else if(m==='forest'){brdSoar(3,1,40,58);brdSoar(1,2,30,38);}}
function brdFrame(dt){const on=!CAVE&&G.state!=='title'&&!(VR.on&&VR.lobby);if(!on){if(BRD.m)BRD.m.visible=false;if(BRD.key&&G.state==='title')brdSet('');return;}
  if(!BRD.m)brdInit();const key=MAPTYPE+'/'+(MISSION_WEATHER[stageIdx]||'clear')+'/'+stageIdx;if(key!==BRD.key||G.time<BRD.sx){brdSet(key);}BRD.sx=G.time;if(G.state==='paused')return;dt=Math.min(dt,.05);BRD.t+=dt;
  if(AMB.loud>BRD.loud+.01){if(AMB.loud>BRD.loud+1.5||BRD.loud<0)brdScare();BRD.loud=AMB.loud;}
  const L=BRD.L,px=P.pos.x,pz=P.pos.z,A=BRD.A;
  // ハトは、しばらく静かなら、また少し先に降りている
  if((BRD.ck=(BRD.ck||0)-dt)<0){BRD.ck=2.5;if(GRIDMAP[MAPTYPE]&&AMB.q>.95&&G.time>20&&!/night|rain/.test(key)){let n=0;for(const b of L)if(!b.st){n++;if(Math.hypot(b.x-px,b.z-pz)>95)b.st=9;}if(n<4&&L.length<BRD.N-9)brdFlock(38,72);}}
  let n=0;for(let i=0;i<L.length;i++){const b=L[i],K=BRDK[b.k];let am=0,fr=K.f,yw=b.yaw;
    if(b.st===0){ // とまっている：歩く、つつく
      b.t-=dt;if(b.t<0){b.g=Math.random()<.45?2:Math.random()<.5?1:0;b.t=b.g===2?.5+Math.random()*1.1:.6+Math.random()*2.4;if(b.g===2)b.ty=b.yaw+(Math.random()-.5)*2.4;}
      if(b.g===2){yw=b.ty;const v=.34*dt,X=b.x+Math.sin(b.yaw)*v,Z=b.z+Math.cos(b.yaw)*v;if(brdOpen(X,Z)){b.x=X;b.z=Z;}else b.t=0;}am=b.g===1?.55+.45*Math.sin(b.t*15):.06*Math.sin(b.t*9);b.y=groundY(b.x,b.z);b.fo=1;b.pit=b.rol=0;
      const d=Math.hypot(b.x-px,b.z-pz);if(d<5.2+b.w*1.6||(BRD.ck<dt&&enemies.some(e=>!e.dead&&Math.abs(e.pos.x-b.x)+Math.abs(e.pos.z-b.z)<16))){for(const q of L)if(!q.st&&Math.hypot(q.x-b.x,q.z-b.z)<7)brdFly(q,q.x-px,q.z-pz,3.8);ambBird(b.x,1,b.z,1);}
      b.am+=(am-b.am)*Math.min(1,dt*9);}
    else if(b.st===1){ // 空を回る。大きな音がした後は、しばらく遠くを回る
      const c=b.c;if(i===0||L[i-1].c!==c){if(c.off>0)c.off-=dt;const dx=px-c.x,dz=pz-c.z,d=Math.hypot(dx,dz)||1,w=c.off>0?95:38,v=(d-w)*.12*dt;c.x+=dx/d*v;c.z+=dz/d*v;}
      const R=b.r*(c.off>0?1.3:1),dx=b.x-c.x,dz=b.z-c.z,d=Math.hypot(dx,dz)||1,e=clamp((R-d)/R,-1,1)*.9,tx=(-dz*b.d+dx*e)/d,tz=(dx*b.d+dz*e)/d,ty=clamp((brdGy(b.x,b.z)+b.h+(c.off>0?16:0)+4*Math.sin(BRD.t*.13+b.w*9)-b.y)*.2,-1.6,1.9);
      b.t-=dt;if(b.t<0){b.g=b.g?0:1;b.t=b.g?(b.k===3?.7:b.k===1?2.2+Math.random()*2.4:1.1+Math.random()*1.3):(b.k===3?7+Math.random()*7:b.k===1?1.2+Math.random()*2:2.4+Math.random()*3.4);}am=b.g||ty>1.2||c.off>14?.62:.045;yw=Math.atan2(tx,tz);b.vy+=(ty-b.vy)*Math.min(1,dt*1.5);b.fo=0;brdMove(b,yw,K.v*(c.off>14?1.35:1),dt,1.5);}
    else if(b.st===2){ // 飛び立つ
      b.t+=dt;if(b.wk>0){b.wk-=dt;if(b.wk>0&&b.fo){b.t=0;am=.1;b.am=.1;}}
      if(!(b.wk>0&&b.fo)){b.fo=Math.max(0,b.fo-dt*7);const u=Math.min(1,b.t*1.6),v=Math.hypot(b.tx,b.tz);am=b.t<2.2?1:.72;b.vy+=((b.t<3.2?b.ty:.8)-b.vy)*Math.min(1,dt*6);yw=Math.atan2(b.tx,b.tz)+Math.sin(b.t*1.3+b.w*6)*.3;brdMove(b,yw,v*(.25+.75*u),dt,b.t<.5?9:2.6);
        const gy=floorAt(b.x,b.z);if(b.y<gy+1.2&&b.t>.8)b.vy=Math.max(b.vy,5);}
      if(b.t>7&&Math.hypot(b.x-px,b.z-pz)>85||b.t>16)b.st=9;}
    if(b.st===9){L[i]=L[L.length-1];L.pop();i--;continue;}
    if(b.st){b.am+=(am-b.am)*Math.min(1,dt*(b.st===2?14:3.5));b.ph+=dt*fr*6.283*(.75+.35*Math.min(1,b.am));if(b.ph>6283)b.ph-=6283.185;}else{let e=yw-b.yaw;e-=Math.round(e/6.2832)*6.2832;b.yaw+=e*Math.min(1,dt*7);}
    A.iP.setXYZW(n,b.x,b.y+(b.fo>0?.235*b.s*b.fo:0),b.z,b.s);A.iD.setXYZW(n,b.yaw,b.pit,b.rol,b.ph);A.iK.setXYZW(n,b.k,b.fo,b.am,b.w*.98+(b.st?0:b.sh));n++;}
  BRD.m.geometry.instanceCount=n;BRD.m.visible=n>0;if(n)for(const k in A)A[k].needsUpdate=true;}
// 建物の日かげか（ハトが降りる所で 1 回だけ調べる）
function brdShade(x,y,z){const d=FU.fSun.value;if(d.y<.05)return 1;for(const q of buildings){if(q.state!==0)continue;const a=(q.minX-x)/d.x,b=(q.maxX-x)/d.x,c=(q.minZ-z)/d.z,e=(q.maxZ-z)/d.z,t0=Math.max(Math.min(a,b),Math.min(c,e),0),t1=Math.min(Math.max(a,b),Math.max(c,e));if(t0<t1&&y+d.y*t0<q.top)return 1;}return 0;}
// 向きをゆっくり変えながら進む。曲がるときは、内側へ傾く
function brdMove(b,yw,v,dt,k){let e=yw-b.yaw;e-=Math.round(e/6.2832)*6.2832;const w=clamp(e*k,-2.6,2.6);b.yaw+=w*dt;b.rol+=(clamp(-w*.75,-.95,.95)-b.rol)*Math.min(1,dt*3.2);b.pit+=(clamp(b.vy/Math.max(4,v)*.8,-.6,.75)-b.pit)*Math.min(1,dt*5);b.x+=Math.sin(b.yaw)*v*dt;b.z+=Math.cos(b.yaw)*v*dt;b.y+=b.vy*dt;}
