// ================= 山の主が動くときの見せ場：森から飛び立つ白い鳥、くずれ落ちる岩と土、大きな足あと =================
// どれも見た目だけで、当たりも傷もない。二人プレイでは、それぞれの画面が同じ時に出す
const NFX={b:null,r:null,d:null,B:[],R:[],S:[],c:null,bt:0,ph:-1,a:0,sa:0,k:0,sn:0,ov:0,back:0,tn:0,D0:null,D1:null,m:0};
const nfxLow=()=>MOB&&!VR.on;
// 土けむり。夜は月の光が弱く、ふつうの土の色だと黒く沈むので、明るい色にする
function nfxDust(x,y,z,vx,vy,vz,s0,s1,life,k){const n=WX==='night';if(xfOn()){const q=(k||1)*(n?1.5:1)*rand(.85,1.15);return xfAdd({k:1,f0:.02,x,y,z,vx,vy,vz,drag:1.5,rise:.2,s0:s0*1.15,s1:s1*1.1,life:life*1.15,al:VR.on?.71:.62,roll:rand(-3,3),spin:rand(-.3,.3),r:.22*q,g:.195*q,b:.155*q,gy:-1e4});}
  addFX(SMOKE,x,y,z,vx,vy,vz,s0,s1,life,'dust');const f=SMOKE.list[SMOKE.list.length-1];if(n){const q=(k||1)*(VR.on?.8:1.05);f.c=[q,q*.92,q*.80];}return f;} // 煙の絵がまだ読めていないときは、前からの板の煙
// ---- 足あと：地面の絵を決める地図（NXG.D。1 ます 1.4m）に、踏み固めた土を描きこむ。スマホでも VR でも、描く物は増えない
// rz を付けると、足ではなく、だ円のくぼみ（眠っていた跡）
function nfxPrint(x,z,yaw,R,rz){const D=NXG.D,T=NXG.s.value;if(!NXG.on||!D||!T||!T.image||T.image.data!==D)return;if(NFX.D1!==D){NFX.D1=D;NFX.D0=D.slice();}
  const N=NXG.N,S=MAP+60,k=N/(2*S),cx=(x+S)*k,cz=(z+S)*k,q=Math.max(R,rz||0)*1.55*k,x0=Math.max(0,Math.floor(cx-q)),x1=Math.min(N-1,Math.ceil(cx+q)),z0=Math.max(0,Math.floor(cz-q)),z1=Math.min(N-1,Math.ceil(cz+q)),w=x1-x0+1,h=z1-z0+1;if(w<2||h<2)return;
  const s=Math.sin(yaw),c=Math.cos(yaw),o=new Uint8Array(w*h*4);
  for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){const a=(i+.5-cx)/k,b=(j+.5-cz)/k,u=a*c-b*s,v=a*s+b*c,p=(j*N+i)*4;let d;
    if(rz)d=Math.hypot(u/R,v/rz);else{d=Math.hypot(u/(R*.80),(v+R*.16)/(R*.80));for(let t=-1.5;t<2;t++)d=Math.min(d,Math.hypot((u-t*R*.44)/(R*.21),(v-R*(.80-.11*t*t))/(R*.40)));}
    if(d>1.7)continue;const e=d+(gsHash(i,j)-.5)*(rz?.16:.10),n=1-nuS(.80,1.05,e),r=nuS(.86,1.06,e)*(1-nuS(1.14,1.55,e)),l=Math.hypot(a,b)||1,m=nuC((a*-.9+b*.436)/l,0,1); // n 中、r 盛り上がった土、m 月の側（ふちの影が中へ落ちる）
    D[p]=Math.max(D[p],255*Math.min(1,n+r*.80));D[p+1]*=1-Math.max(n,r*.85);D[p+2]=nuC(Math.max(D[p+2]*(1-Math.max(n,r)),255*n*nuC((rz?.34:.58)+.5*m*nuS(.38,.92,e),0,1)),0,255);}
  for(let j=0;j<h;j++){const f=((z0+j)*N+x0)*4;o.set(D.subarray(f,f+w*4),j*w*4);}
  try{const t=new THREE.DataTexture(o,w,h,THREE.RGBAFormat);renderer.copyTextureToTexture({x:x0,y:z0},t,T);t.dispose();}catch(e){T.needsUpdate=true;}nfxTuft(x,z,q/k);nfxFlat(x,z,s,c,R,rz||R);}
// 足あとの中の草を消す：下草（part_under.js）の、その升目を作り直させる（地面の絵が土になった所には、草は生えない）
function nfxTuft(x,z,q){const T=UND.T;if(q)for(let i=Math.floor((x-q)/T);i<=(x+q)/T;i++)for(let j=Math.floor((z-q)/T);j<=(z+q)/T;j++)UND.Q.delete(i*4096+j);else UND.Q.clear();UND.x=GSS.x=1e9;}
// 動かない低い茂み・しだ・草の株も、足の下になった分は地面に押しつぶす（街は出撃のたびに作り直すので、もどさなくてよい）
function nfxFlat(x,z,s,c,R,rz){if(NFX.fw!==worldGroup.children[0]){NFX.fw=worldGroup.children[0];NFX.fl=worldGroup.children.filter(o=>{const g=o.geometry;if(!o.isInstancedMesh||o.count<200||(g.index||g.attributes.position).count>330)return false;if(!g.boundingBox)g.computeBoundingBox();return g.boundingBox.max.y<1.8;});}
  const q=Math.max(R,rz);for(const o of NFX.fl){const M=o.instanceMatrix.array;let n=0;for(let i=0;i<o.count*16;i+=16){const a=M[i+12]-x,b=M[i+14]-z;if(a*a+b*b>q*q||Math.hypot((a*c-b*s)/R,(a*s+b*c)/rz)>.95)continue;M[i+4]*=.1;M[i+5]*=.1;M[i+6]*=.1;n++;}if(n)o.instanceMatrix.needsUpdate=true;}}
// 足の下になった大きな岩は、割れて飛び散る（見た目と当たりの両方。二人プレイでは、それぞれの画面で）
function nfxCrush(x,z,R,quiet){for(const b of buildings){const m=b.mesh;if(b.hp!==Infinity||!m||!m.scale.y||m.material!==nxMat(nxMoss()))continue;const X=m.position.x,Z=m.position.z;if(Math.hypot(X-x,Z-z)>R-1)continue;
  const g=groundY(X,Z),t=b.top,q=Math.max(m.scale.x,m.scale.z),n=nfxLow()?6:9;m.scale.set(0,0,0);m.visible=false;m.updateMatrixWorld(true);for(const S of TWS.L)if(S.name==='岩'&&S.hi===m.geometry)for(let i=0;i<S.n;i++)if(Math.abs(S.M[i*16+12]-X)<.01&&Math.abs(S.M[i*16+14]-Z)<.01){S.setMatrixAt(i,m.matrixWorld);TWS.dirty=true;}
  b.top=b.h=g-.1;if(b.body){b.body.position.y-=t-b.top;b.body.aabbNeedsUpdate=true;}if(quiet)continue;
  for(let i=0;i<n;i++){const a=(i+rand(-.3,.3))/n*6.283,v=rand(4,9),u=Math.sin(a),w=Math.cos(a);nfxBit(X+u*q*.7,g+rand(.5,1.6),Z+w*q*.7,u*v,rand(3,8),w*v,q*rand(.12,.30));}}}
function nfxWipe(){NFX.fw=NFX.fl=null;if(NFX.D1&&NXG.D===NFX.D1){NFX.D1.set(NFX.D0);nfxTuft();const T=NXG.s.value;if(T&&T.image&&T.image.data===NFX.D1)T.needsUpdate=true;}NFX.D0=NFX.D1=null;}
// ---- 体の表面の点：骨で動かしたあとの、世界での場所と向き
const _nfp=new THREE.Vector3(),_nfn=new THREE.Vector3(),_nfq=new THREE.Vector3();
function nfxSkin(o,x,y,z,q,w,k,out,dir){const B=o.R.nB.value;let a=0,b=0,c=0;const t=dir?0:1;for(let j=0;j<4;j++){const W=w[k+j]/255;if(!W)continue;const m=q[k+j]*12;a+=W*(B[m]*x+B[m+1]*y+B[m+2]*z+B[m+3]*t);b+=W*(B[m+4]*x+B[m+5]*y+B[m+6]*z+B[m+7]*t);c+=W*(B[m+8]*x+B[m+9]*y+B[m+10]*z+B[m+11]*t);}
  const s=Math.sin(o.yaw),e=Math.cos(o.yaw);out.set(a*e+c*s,b,c*e-a*s);if(!dir){out.x+=o.pos.x;out.z+=o.pos.z;}return out;}
function nfxPt(o,i){const g=o.lod[0].attributes,p=g.position.array,n=g.normal.array,q=g.nI.array,w=g.nW.array;nfxSkin(o,p[i*3],p[i*3+1],p[i*3+2],q,w,i*4,_nfp);nfxSkin(o,n[i*4],n[i*4+1],n[i*4+2],q,w,i*4,_nfn,1).normalize();return i;}
// 粗い形の点から、わき腹と背の外側だけを選んでおく
function nfxPick(o){const I=o.lod[3].index.array,n=o.lod[0].attributes.normal.array,p=o.lod[0].attributes.position.array,S=new Set();for(let k=0;k<I.length;k+=2){const i=I[k];if(Math.abs(n[i*4+1])<82&&p[i*3+1]>22)S.add(i);}NFX.c=[...S];}
// ---- 岩：球を、いくつもの平らな面で切った形。材質は森の岩と同じ作り（森の岩の材質そのものは、まとめて描く仕組みが書きかえているので使わない）
function nfxRockGeo(){const g=new THREE.IcosahedronGeometry(1,3),p=g.attributes.position,R=mulberry32(77),C=[],v=new V3();for(let i=0;i<11;i++){const a=R()*6.283,y=R()*2-1,s=Math.sqrt(1-y*y);C.push([new V3(Math.cos(a)*s,y,Math.sin(a)*s),.58+.30*R()]);}
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const f=1+.16*(NAT.fbm(v.x*1.7+3,v.y*1.7,v.z*1.7+8,3)-.5);v.multiplyScalar(f);for(const [n,h] of C){const d=v.dot(n)-h;if(d>0)v.addScaledVector(n,-d*.94);}p.setXYZ(i,v.x*1.15,v.y*.86,v.z);}g.computeVertexNormals();g.deleteAttribute('uv');return g;}
function nfxRock(o,k,big){const n=nfxLow()?30:54;if(NFX.R.length>=n||!NFX.c)return;const c=camera.position;for(let t=0;t<9;t++){nfxPt(o,NFX.c[rand(0,NFX.c.length)|0]);const h=_nfp.y-groundY(_nfp.x,_nfp.z),vx=c.x-_nfp.x,vz=c.z-_nfp.z;if(h<17||_nfn.y<-.25||_nfn.y>.62||(t<7&&_nfn.x*vx+_nfn.z*vz<-.15*Math.hypot(vx,vz)))continue;
    const s=big?rand(2.4,4.2):Math.pow(RND$(),1.8)*2.2+.7,v=k*rand(.6,1.3);nfxBit(_nfp.x+_nfn.x*s*.4,_nfp.y,_nfp.z+_nfn.z*s*.4,_nfn.x*v+rand(-1.5,1.5),rand(-1,1.5)+k*.12,_nfn.z*v+rand(-1.5,1.5),s);
    if(RND$()<.6)nfxDust(_nfp.x,_nfp.y,_nfp.z,_nfn.x*3,-2,_nfn.z*3,s*1.1,s*rand(3,4.4),rand(1.2,2));return;}}
// 岩を 1 つ飛ばす。入れ物がいっぱいのときは、いちばん遠くで止まっている岩を使い回す
function nfxBit(x,y,z,vx,vy,vz,s){const L=NFX.R,c=camera.position;let r=null;if(L.length>=(nfxLow()?30:54)){let D=1600;for(const q of L){const d=(q.x-c.x)**2+(q.z-c.z)**2;if(q.st&&d>D){D=d;r=q;}}if(!r)return;}else L.push(r={});
  Object.assign(r,{x,y,z,vx,vy,vz,s,q:new THREE.Quaternion().setFromEuler(new THREE.Euler(rand(0,6),rand(0,6),rand(0,6))),ax:new V3(rand(-1,1),rand(-1,1),rand(-1,1)).normalize(),w:rand(1,4.5)/Math.sqrt(s),st:0,b:0});}
const _nfr=new THREE.Quaternion(),_nfs=new THREE.Vector3(),_nfm=new THREE.Matrix4();
function nfxRocks(dt){const L=NFX.R,m=NFX.r;if(!m)return;let d=0;for(let i=0;i<L.length;i++){const r=L[i];if(r.st)continue;d=1;r.vy-=9.8*dt;r.x+=r.vx*dt;r.y+=r.vy*dt;r.z+=r.vz*dt;const g=groundY(r.x,r.z)+r.s*.42;
    if(r.y<g){r.y=g;const v=-r.vy;if(v>2.6&&r.b<3){if(v>8){const n=r.s>1.9?(nfxLow()?4:6):2;for(let j=0;j<n;j++){const a=rand(0,6.283),q=rand(3,7)*Math.sqrt(r.s);nfxDust(r.x+Math.sin(a)*r.s,g,r.z+Math.cos(a)*r.s,Math.sin(a)*q,rand(.8,3),Math.cos(a)*q,r.s*1.1,r.s*rand(3.2,4.8),rand(1.4,2.4));}
          if(r.s>1.3&&NFX.sn<=0){NFX.sn=.16;m26Snd('step',r.x,r.y,r.z,Math.min(.36,.05+.075*r.s),110,rand(1.55,2.1));}}
        r.vy=v*rand(.14,.26);r.vx=r.vx*.55+rand(-1,1);r.vz=r.vz*.55+rand(-1,1);r.w*=.6;r.b++;}else r.st=1;}
    r.q.premultiply(_nfr.setFromAxisAngle(r.ax,r.w*dt));_nfm.compose(_nfp.set(r.x,r.y,r.z),r.q,_nfs.setScalar(r.s));m.setMatrixAt(i,_nfm);}
  if(d||m.count!==L.length){m.count=L.length;m.instanceMatrix.needsUpdate=true;}m.visible=L.length>0||NFX.tn>0;}
// ---- 土けむり：体の外側から、すじになって落ちる
function nfxSoil(o,k){if(!NFX.c)return;const c=camera.position;for(let t=0;t<7;t++){nfxPt(o,NFX.c[rand(0,NFX.c.length)|0]);const h=_nfp.y-groundY(_nfp.x,_nfp.z),vx=c.x-_nfp.x,vz=c.z-_nfp.z;if(h<9||_nfn.y>.55||_nfn.x*vx+_nfn.z*vz<0)continue;const q=rand(.8,1.25),n=nfxLow()?1:2;
    for(let j=0;j<n;j++){const f=nfxDust(_nfp.x+_nfn.x*3,_nfp.y-j*rand(3,6),_nfp.z+_nfn.z*3,_nfn.x*k*rand(.7,1.2),-rand(8,17),_nfn.z*k*rand(.7,1.2),rand(6,9),rand(17,25),rand(2,3.2),q*1.1);f.al=.26;}
    for(let j=0;j<(nfxLow()?5:9);j++)nfxClod(_nfp.x+_nfn.x+rand(-2.5,2.5),_nfp.y+rand(-3,2),_nfp.z+_nfn.z+rand(-2.5,2.5),_nfn.x*k*rand(.5,1.4),-rand(0,5),_nfn.z*k*rand(.5,1.4),rand(.22,.75));return;}}
// 土くれを 1 つ飛ばす（体から落ちる土と、足もとではねる土）
function nfxClod(x,y,z,vx,vy,vz,s){const L=NFX.S;let i=L.findIndex(r=>!r.on);if(i<0){if(L.length>=(nfxLow()?70:140))return;i=L.length;L.push({});}Object.assign(L[i],{on:1,x,y,z,vx,vy,vz,s,a:rand(0,6),w:rand(-6,6)});}
function nfxClods(dt){const L=NFX.S,m=NFX.d;if(!m)return;let any=0;for(let i=0;i<L.length;i++){const r=L[i];if(r.on){any=1;r.vy-=9.8*dt;r.x+=r.vx*dt;r.y+=r.vy*dt;r.z+=r.vz*dt;r.a+=r.w*dt;if(r.y<groundY(r.x,r.z)-r.s)r.on=0;}const s=r.on?r.s:0;_nfm.compose(_nfq.set(r.x,r.y,r.z),_nfr.setFromEuler(_nfe.set(r.a,r.a*.7,0)),_nfs.set(s,s*.8,s*1.1));m.setMatrixAt(i,_nfm);}
  if(any||m.count){m.count=any?L.length:0;m.instanceMatrix.needsUpdate=true;}m.visible=any>0||NFX.tn>0;if(!any)L.length=0;}
// 体の下と、足を下ろした所から、地面をはって広がる大きな土けむり
function nfxCloud(o,n,v){const c=camera.position;for(let i=0;i<n;i++){const s=Math.sin(o.yaw),e=Math.cos(o.yaw),t=rand(0,6.283),a=Math.sin(t)*58,b=Math.cos(t)*88+8,x=o.pos.x+a*e+b*s,z=o.pos.z-a*s+b*e,dx=x-o.pos.x,dz=z-o.pos.z,l=Math.hypot(dx,dz)||1;if(dx*(c.x-o.pos.x)+dz*(c.z-o.pos.z)<-l*30)continue;const f=nfxDust(x,groundY(x,z)+rand(2,7),z,dx/l*v*rand(.6,1.3),rand(.5,3),dz/l*v*rand(.6,1.3),rand(8,13),rand(24,38),rand(3.4,5.4),rand(1.35,1.75));f.al=.60;f.spin*=.3;}}
// ---- 鳥：背中の森をねぐらにしている白いサギ。首をたたみ、黒い脚を後ろへ伸ばして飛ぶ。羽ばたきは頂点の計算（aW：左右、付け根 0〜ひじ 1〜先 2）
function nfxBirdGeo(){const P=[],N=[],W=[],C=[],I=[],v=(p,n,c,a,b)=>{P.push(...p);N.push(...n);C.push(...c);W.push(a||0,b||0);return P.length/3-1;},w=[.95,.96,.97],y=[.86,.58,.12],k=[.035,.035,.04];
  // 体：くちばしの先から尾まで [前後, 上下, 横の半径, 縦の半径, 色]
  const B=[[.68,.03,.004,.004,y],[.475,.045,.019,.022,y],[.465,.05,.033,.040,w],[.40,.06,.050,.056,w],[.315,.035,.046,.066,w],[.215,-.022,.070,.112,w],[.09,-.012,.112,.122,w],[-.08,0,.106,.098,w],[-.25,.014,.070,.054,w],[-.33,.02,.076,.022,w],[-.47,.02,.090,.007,[.84,.86,.90]]];
  const S=6;B.forEach(([z,h,rx,ry,c],i)=>{const p=B[Math.max(0,i-1)],q=B[Math.min(B.length-1,i+1)],g=((q[2]+q[3])-(p[2]+p[3]))/2/Math.max(.02,p[0]-q[0]);for(let j=0;j<S;j++){const a=(j+.5)/S*6.2832,x=Math.cos(a),e=Math.sin(a),n=[x/Math.max(rx,.02),e/Math.max(ry,.02)],l=Math.hypot(n[0],n[1]),m=Math.hypot(1,g);v([x*rx,h+e*ry,z],[n[0]/l/m,n[1]/l/m,g/m],c);}
    if(i)for(let j=0;j<S;j++){const a=(i-1)*S+j,b=(i-1)*S+(j+1)%S;I.push(a,a+S,b,b,a+S,b+S);}});
  for(const [x,h] of [[.024,0],[0,.010]]){const o=v([x,-.030+h,-.27],[0,1,0],k),z=-.80;v([-x,-.030-h,-.27],[0,1,0],k);v([x*1.1,-.050+h*1.4,z],[0,1,0],k);v([-x*1.1,-.050-h*1.4,z],[0,1,0],k);I.push(o,o+1,o+2,o+2,o+1,o+3);} // 脚
  // 羽：[付け根からの割合, 前のふち, 後ろのふち]。先のほうの後ろのふちは、羽の数だけ波うつ
  const G=[[0,.13,-.20],[.35,.185,-.25],[.7,.225,-.265],[1,.24,-.255],[1.16,.235,-.222],[1.3,.222,-.262],[1.46,.20,-.215],[1.6,.165,-.250],[1.76,.115,-.190],[1.9,.045,-.200],[2,-.045,-.135]];
  for(const s of [1,-1]){const o=P.length/3;G.forEach(([d,l,t],i)=>{const u=l+(t-l)*.33,h=.034*(1-d*.42),f=i>3?(i&1?.90:.74):.88;v([0,.05,l],[0,.90,.44],w,s,d);v([0,.05+h,u],[0,1,0],w,s,d);v([0,.05-.012,t],[0,.97,-.24],[w[0]*f,w[1]*f,w[2]*(f+.03)],s,d);if(i)for(let j=0;j<2;j++){const a=o+(i-1)*3+j;I.push(a,a+1,a+3,a+3,a+1,a+4);}});}
  const g=new THREE.BufferGeometry(),A=(k,a,n)=>g.setAttribute(k,new THREE.Float32BufferAttribute(a,n));A('position',P,3);A('normal',N,3);A('color',C,3);A('aW',W,2);g.setIndex(I);return g;}
function nfxMake(){if(NFX.b)return;const n=64,g=nfxBirdGeo(),F=NFX.F=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);F.setUsage(THREE.DynamicDrawUsage);g.setAttribute('aF',F);
  const m=new THREE.MeshStandardMaterial({color:0xd6d8dc,vertexColors:true,roughness:.85,metalness:0,side:THREE.DoubleSide,envMapIntensity:.8,emissive:0x090b0f});m.userData.vrPlain=false;NFX.u={value:0};
  m.onBeforeCompile=sh=>{sh.uniforms.bT=NFX.u;sh.vertexShader='attribute vec2 aW;attribute vec4 aF;uniform float bT;\n'+sh.vertexShader // aF：位相、速さ、強さ、滑空する割合
    .replace('#include <beginnormal_vertex>','float fA=aF.z*mix(1.,smoothstep(-.5,.1,sin(bT*.7+aF.x*7.)),aF.w),fp=bT*aF.y+aF.x,fa=fA*(sin(fp)*.80+.10)+.10,fb=fa+fA*.55*sin(fp-1.1)-.10;vec3 objectNormal=normal;if(abs(aW.x)>.5){float q=aW.y>1.5?fb:aW.y>.5?.5*(fa+fb):fa;objectNormal=vec3(-aW.x*sin(q)*normal.y,cos(q)*normal.y,normal.z);}')
    .replace('#include <begin_vertex>','vec3 transformed=position;if(abs(aW.x)>.5){float d1=min(aW.y,1.),d2=max(aW.y-1.,0.);transformed.x=aW.x*(.05+.50*d1*cos(fa)+.62*d2*cos(fb));transformed.y+=.50*d1*sin(fa)+.62*d2*sin(fb);}else transformed.y-=fA*sin(fp)*.07;');};
  m.customProgramCacheKey=()=>'nfbird';const b=NFX.b=new THREE.InstancedMesh(g,m,n);b.instanceMatrix.setUsage(THREE.DynamicDrawUsage);b.frustumCulled=false;b.count=0;b.visible=false;scene.add(b);
  const r=NFX.r=new THREE.InstancedMesh(nfxRockGeo(),nxRock(.55),54);r.frustumCulled=false;for(let i=0;i<54;i++){const v=rand(1.02,1.42),w=rand(-.04,.04);r.setColorAt(i,_col.setRGB(v*(1+w),v,v*(1-w)));}r.count=0;r.visible=false;r.receiveShadow=true;scene.add(r);
  const d=NFX.d=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1,0).deleteAttribute('uv'),r.material,140);d.frustumCulled=false;for(let i=0;i<140;i++){const v=rand(.55,1);d.setColorAt(i,_col.setRGB(v*1.1,v*.92,v*.7));}d.count=0;d.visible=false;scene.add(d);}
// n 羽。mode 0：山から飛び立ち、人の頭の上を越えて南へ　1：歩いていく山の、背中の上へ戻って舞う
function nfxBirds(o,n,mode,t0,t1){const T=o.h.trees,L=NFX.B;for(let i=0;i<n&&L.length<64;i++){const k=L.length,g=k%4;L.push({m:mode,t:-rand(t0,t1)-(mode?0:g*.5),tr:T[rand(0,T.length)|0],p:new V3(),v:new V3(),s:rand(1.25,1.6),on:0,h:rand(-7,9)+g*5,lx:rand(-14,14)+(g-1.5)*17,sp:rand(13,16.5),r:rand(26,62),g,w:rand(0,6.283),rl:0,yw:0});NFX.F.setXYZW(k,rand(0,6.283),rand(17,21),1,0);}NFX.F.needsUpdate=true;}
function nfxFly(o,dt){const L=NFX.B,m=NFX.b;if(!m)return;if(!L.length){m.visible=NFX.tn>0;return;}NFX.u.value=NFX.bt=(NFX.bt+dt)%4000;const c=camera.position;let any=0,fd=0;
  for(let i=0;i<L.length;i++){const b=L[i];b.t+=dt;if(b.t<0||b.on===2){_nfm.makeScale(0,0,0);m.setMatrixAt(i,_nfm);if(b.on!==2)any=1;continue;}any=1;const p=b.p,v=b.v;
    if(!b.on){b.on=1;if(b.m){const a=o.yaw+rand(-.9,.9)+3.14,q=rand(150,190);p.set(o.pos.x-Math.sin(a)*q,rand(120,165),o.pos.z-Math.cos(a)*q);v.set(0,0,0);NFX.F.setW(i,1);fd=1;}
      else{const t=b.tr,H=NU_HT[t[4]]*t[3]*.8;nfxSkin(o,t[0],t[1]+H,t[2],t.slice(6,10),t.slice(10,14),0,p);const a=Math.atan2(p.x-o.pos.x,p.z-o.pos.z)+rand(-.7,.7);v.set(Math.sin(a)*rand(3,6),rand(5,8),Math.cos(a)*rand(3,6));}b.yw=Math.atan2(v.x,v.z);}
    let dx,dy,dz,sp=b.sp,K=1.1;
    if(b.m){const cx=o.pos.x-Math.sin(o.yaw)*12,cz=o.pos.z-Math.cos(o.yaw)*12,ax=p.x-cx,az=p.z-cz,l=Math.hypot(ax,az)||1,e=nuC((l-b.r)*.03,-1,1.6);dx=az/l-ax/l*e+Math.sin(o.yaw)*o.v*.06;dz=-ax/l-az/l*e+Math.cos(o.yaw)*o.v*.06;dy=nuC((142+b.h*1.3+5*Math.sin(b.t*.5+b.w)-p.y)*.05,-.4,.4);sp*=.86;}
    else{const u=nuS(1.2,3.6,b.t),tx=P.pos.x+b.lx-p.x,tz=P.pos.z+b.lx*.35-p.z,l=Math.hypot(tx,tz)||1;if(!b.ps&&l<34)b.ps=1;const q=b.ps?1:0,ex=q?b.lx*.012:tx/l,ez=q?1:tz/l,a=Math.sin(b.t*.9+b.w)*.22;dx=(v.x/(Math.hypot(v.x,v.z)||1))*(1-u)+(ex+ez*a)*u;dz=(v.z/(Math.hypot(v.x,v.z)||1))*(1-u)+(ez-ex*a)*u;const gy=groundY(p.x,p.z),ty=gy+(b.ps?46:27)+b.h;dy=nuL(.62,nuC((ty-p.y)*.022,-.42,.30),nuS(1.6,4.2,b.t));sp*=nuL(.55,1,nuS(0,3,b.t));K=nuL(2.2,1.2,u);
      const w=nuS(4,8,b.t)*.8;if(Math.abs(w-NFX.F.getW(i))>.04){NFX.F.setW(i,w);fd=1;}}
    const n=Math.hypot(dx,dy,dz)||1,f=1-Math.exp(-dt*K);v.x+=(dx/n*sp-v.x)*f;v.y+=(dy/n*sp-v.y)*f;v.z+=(dz/n*sp-v.z)*f;p.addScaledVector(v,dt);
    const y=Math.atan2(v.x,v.z),r=Math.atan2(Math.sin(y-b.yw),Math.cos(y-b.yw))/Math.max(dt,1e-3);b.yw=y;b.rl+=(nuC(-r*.8,-.8,.8)-b.rl)*Math.min(1,dt*3);const cd=p.distanceTo(c);if(!b.m&&(b.t>34||b.t>9&&cd>330))b.on=2;if(!b.m&&!NFX.ov&&b.t>4&&cd<48){NFX.ov=1;m26Snd('birds',p.x,p.y,p.z,.5,42,1.12);}
    _nfm.compose(p,_nfr.setFromEuler(_nfe.set(-Math.atan2(v.y,Math.hypot(v.x,v.z))*.8,y,b.rl)),_nfs.setScalar(b.s));m.setMatrixAt(i,_nfm);}
  if(!any)L.length=0;m.count=L.length;m.visible=L.length>0||NFX.tn>0;m.instanceMatrix.needsUpdate=true;if(fd)NFX.F.needsUpdate=true;}
const _nfe=new THREE.Euler(0,0,0,'YXZ');
// ---- 毎コマ。M：part_m26.js の状態
function nfxReset(){NFX.B.length=NFX.R.length=NFX.S.length=0;NFX.ca=0;NFX.ph=-1;NFX.a=NFX.sa=NFX.k=NFX.sn=NFX.ov=NFX.back=0;if(NFX.b)for(const m of [NFX.b,NFX.r,NFX.d]){m.count=0;m.visible=false;}}
function nfxStep(M,o,dt){if(!NFX.b)nfxMake();if(!NFX.c)nfxPick(o);NFX.sn-=dt;if(NFX.ph!==M.ph){NFX.ph=M.ph;NFX.k=0;}const t=M.t;
  if(M.ph===2){const low=nfxLow();if(!NFX.k&&t>2.7){NFX.k=1;nfxBirds(o,low?30:44,0,0,1.6);nfxBirds(o,low?10:20,0,4,7);m26Snd('birds',o.pos.x+Math.sin(o.yaw)*40,60,o.pos.z+Math.cos(o.yaw)*40,.95,150,1);}
    const sk=nuS(13.8,14.1,t)*(1-nuS(15.4,16.0,t)),r=nuS(3.4,4.4,t)*(1-nuS(11.5,13.4,t)),p=Math.max(0,1-Math.abs(t-5.4)/.5,1-Math.abs(t-7.2)/.5,1-Math.abs(t-9.4)/.5,1-Math.abs(t-10.8)/.5); // sk 身ぶるい、r 起き上がり、p 足を下ろした所
    NFX.a+=dt*(r*(low?1.1:1.9)+p*2+sk*(low?6:10));while(NFX.a>1){NFX.a--;nfxRock(o,sk>.3?rand(9,16):rand(2.5,5.5),RND$()<.16);}
    NFX.sa+=dt*(r*(low?6:11)+sk*(low?12:24));while(NFX.sa>1){NFX.sa--;nfxSoil(o,sk>.3?12:3);}
    NFX.ca=(NFX.ca||0)+dt*(r*(low?2.4:4.5)+p*(low?7:14)+sk*3);while(NFX.ca>1){NFX.ca--;nfxCloud(o,1,p>0?13:7);}}
  if(M.ph===5&&M.go&&!NFX.back){NFX.back=1;NFX.B.length=0;nfxBirds(o,nfxLow()?20:32,1,0,5);}
  nfxRocks(dt);nfxClods(dt);nfxFly(o,dt);if(NFX.tn>0&&--NFX.tn===0)nfxTiny(0);}
// 読み込み画面のうちに一度描いて、計算式を作っておく
function nfxTiny(on){if(!NFX.b)nfxMake();if(NFX.B.length||NFX.R.length)return;NFX.tn=on?3:0;for(const m of [NFX.b,NFX.r,NFX.d]){if(on){_nfm.makeScale(1e-5,1e-5,1e-5).setPosition(camera.position);m.setMatrixAt(0,_nfm);m.instanceMatrix.needsUpdate=true;m.count=1;m.visible=true;}else{m.count=0;m.visible=false;}}}
