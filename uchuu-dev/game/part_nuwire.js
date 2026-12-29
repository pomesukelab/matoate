// ================= ただの山だと思って、背中に建てられた送電鉄塔 =================
// 鉄塔 3 本（山の上に 1 本、ふもとに 2 本）と電線 14 本。山が起き上がると電線が張りつめ、火花を散らして切れる。山の上の鉄塔は、切れた電線をぶら下げたまま、背中に付いて歩く
// 見た目だけで、当たりはない。電線は、点を短い棒でつないだひも（16 点）。ふだんは、たるみの式で置くだけで計算しない
const NW={T:null,G:null,L:null,C:[],on:0,st:0,t:0,w:[0,0],wv:[0,0],a:0,av:0,n:0,k0:0,b:0},NWN=16;
const NW_P={x:3,y:126.4,z:26,ry:-2.347,s:.94,b:'chest',T:[69,-221],E:[.27,.96],G:[[-95,-120],[200,-220]],gs:1.18}; // 山の上の鉄塔（体の座標。眠っているときの場所が T、腕の向きが E）と、ふもとの鉄塔
const NW_A=[[17,5.2],[20.4,4.4],[23.8,3.6]]; // 腕の高さと長さ
function nwGeo(){const P=[],N=[],C=[],I=[],S=[.42,.46,.50],B=[.54,.49,.42];
  const bar=(a,b,w,c)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d);for(let i=0;i<3;i++)d[i]/=l;let u=Math.abs(d[1])<.9?[d[2],0,-d[0]]:[1,0,0];const k=u[0]*d[0]+u[1]*d[1]+u[2]*d[2];u=u.map((q,i)=>q-d[i]*k);const m=Math.hypot(...u);u=u.map(q=>q/m);const v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],h=w*.5;
    for(const [n,t] of [[u,v],[v,u.map(q=>-q)],[u.map(q=>-q),v.map(q=>-q)],[v.map(q=>-q),u]]){const o=P.length/3;for(const [p,s] of [[a,-1],[a,1],[b,-1],[b,1]]){P.push(p[0]+(n[0]+t[0]*s)*h,p[1]+(n[1]+t[1]*s)*h,p[2]+(n[2]+t[2]*s)*h);N.push(...n);C.push(...c);}I.push(o,o+1,o+2,o+2,o+1,o+3);}};
  const hw=y=>y<15?2.9+(1.05-2.9)*y/15:1.05+(.5-1.05)*(y-15)/11,Y=[-6,0,4.4,8,10.9,13.2,15.2,17,18.7,20.4,22.1,23.8,25.4],q=(y,i)=>{const h=hw(y);return [[h,-h,-h,h][i&3],y,[h,h,-h,-h][i&3]];};
  for(let j=0;j<Y.length-1;j++)for(let i=0;i<4;i++){const a=Y[j],b=Y[j+1];bar(q(a,i),q(b,i),a<15?.34:.24,S);if(j){bar(q(a,i),q(b,i+1),.13,S);bar(q(a,i+1),q(b,i),.13,S);}if(j&&j%2)bar(q(b,i),q(b,i+1),.15,S);}
  for(let i=0;i<4;i++)bar(q(25.4,i),[0,28,0],.18,S);
  for(const [y,L] of NW_A)for(const s of [1,-1]){const h=hw(y),e=[s*L,y+.15,0];for(const z of [h,-h]){bar([s*h,y,z],e,.17,S);bar([s*h,y+1.6,z],e,.13,S);bar([s*(h+(L-h)*.5),y+.08,z*.5],[s*h,y+1.6,z],.09,S);}bar([s*(h+(L-h)*.5),y+.08,h*.5],[s*(h+(L-h)*.5),y+.08,-h*.5],.10,S);bar([s*L,y+.1,0],[s*L,y-1.25,0],.22,B);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);return g;}
// 電線の付け根（鉄塔の座標）。6 本と、てっぺんの 1 本
const NW_H=[];for(const [y,L] of NW_A)for(const s of [1,-1])NW_H.push([s*L,y-1.25,0]);NW_H.push([0,28,0]);
function nwMake(o){if(NW.T)return;const g=nwGeo(),m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.58,metalness:.1,envMapIntensity:1,emissive:0x05070a});
  const T=NW.T=new THREE.Mesh(g,m);T.matrixAutoUpdate=false;T.frustumCulled=false;T.receiveShadow=false;o.g.add(T);NW.bi=o.R.ix[NW_P.b];
  const G=NW.G=new THREE.InstancedMesh(g,m,2);G.frustumCulled=false;
  const n=NW_H.length*2,V=n*NWN*2,I=[];NW.p=new Float32Array(V*3);NW.d=new Float32Array(V*4);const N=new Float32Array(V*3);for(let i=1;i<N.length;i+=3)N[i]=1;
  for(let c=0;c<n;c++)for(let i=0;i<NWN-1;i++){const a=(c*NWN+i)*2;I.push(a,a+1,a+2,a+2,a+1,a+3);}
  const L=new THREE.BufferGeometry();L.setAttribute('position',new THREE.BufferAttribute(NW.p,3).setUsage(THREE.DynamicDrawUsage));L.setAttribute('normal',new THREE.BufferAttribute(N,3));L.setAttribute('aD',new THREE.BufferAttribute(NW.d,4).setUsage(THREE.DynamicDrawUsage));L.setIndex(new THREE.BufferAttribute(new Uint16Array(I),1));NW.I0=new Uint16Array(I);
  // 電線の太さは、遠くでも 1 画素より細くならないように（ちらつき止め）。細くなる分は、うすくする
  const M=new THREE.MeshStandardMaterial({color:0,emissive:0xffffff,roughness:1,metalness:0,envMapIntensity:0,side:THREE.DoubleSide});NW.u={px:{value:.0015},col:{value:new THREE.Color(.05,.058,.07)}};
  M.onBeforeCompile=s=>{s.uniforms.nwP=NW.u.px;s.uniforms.nwC=NW.u.col;s.vertexShader='attribute vec4 aD;uniform float nwP;varying float vNw;\n'+s.vertexShader.replace('#include <project_vertex>','vec4 mvPosition=modelViewMatrix*vec4(transformed,1.);{vec3 t=normalize((modelViewMatrix*vec4(aD.xyz,0.)).xyz),w=normalize(cross(t,mvPosition.xyz)+vec3(1e-6,0.,0.));float z=max(-mvPosition.z,.1)*nwP,r=max(.045,z);vNw=clamp(.045/r,.45,1.);mvPosition.xyz+=w*aD.w*r;}gl_Position=projectionMatrix*mvPosition;');
    s.fragmentShader='uniform vec3 nwC;varying float vNw;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance=nwC*vNw;');};
  M.customProgramCacheKey=()=>'nwL';const W=NW.L=new THREE.Mesh(L,M);W.frustumCulled=false;}
const _nwm=new THREE.Matrix4(),_nwv=new THREE.Vector3(),_nwq=new THREE.Quaternion(),_nwe=new THREE.Euler(),_nws=new THREE.Vector3();
// ふもとの鉄塔 k の行列。w は、電線に引かれて傾く角度
function nwG(k,w){const P=NW_P,[x,z]=P.G[k],r=Math.atan2(P.T[0]-x,P.T[1]-z),f=Math.cos(r)*P.E[0]-Math.sin(r)*P.E[1]<0?-1:1;return _nwm.compose(_nwv.set(x,groundY(x,z),z),_nwq.setFromEuler(_nwe.set(f*w,f<0?r+Math.PI:r,0,'YXZ')),_nws.setScalar(P.gs));}
// 山の上の鉄塔：胸の骨に付ける。a は、電線が切れたあとの傾き
function nwT(o){const B=o.R.nB.value,k=NW.bi*12,P=NW_P;NW.T.matrix.set(B[k],B[k+1],B[k+2],B[k+3],B[k+4],B[k+5],B[k+6],B[k+7],B[k+8],B[k+9],B[k+10],B[k+11],0,0,0,1).multiply(_nwm.compose(_nwv.set(P.x,P.y,P.z),_nwq.setFromEuler(_nwe.set(NW.a*.45,P.ry,NW.a,'XYZ')),_nws.setScalar(P.s)));NW.T.matrixWorldNeedsUpdate=true;NW.T.updateMatrixWorld(true);}
function nwOn(o,cut){nwMake(o);if(NW.T.parent!==o.g)o.g.add(NW.T);scene.add(NW.G);scene.add(NW.L);NW.on=1;NW.st=0;NW.t=0;NW.b=-9;NW.n=0;NW.w=[0,0];NW.wv=[0,0];NW.a=NW.av=0;NW.L.geometry.index.array.set(NW.I0);NW.L.geometry.index.needsUpdate=true;const night=WX==='night';NW.u.col.value.setRGB(night?.040:.10,night?.047:.11,night?.060:.12);
  nwT(o);for(let k=0;k<2;k++)NW.G.setMatrixAt(k,nwG(k,0));NW.G.instanceMatrix.needsUpdate=true;NW.G.count=2;
  // 電線：k＝ふもとの鉄塔、h＝付け根。0 番の点がふもと、最後の点が山の上
  NW.C=[];const R=mulberry32(26);for(let k=0;k<2;k++)for(let h=0;h<NW_H.length;h++){const A=new V3(...NW_H[h]).applyMatrix4(nwG(k,0)),B=new V3(...NW_H[h]).applyMatrix4(NW.T.matrixWorld),c=A.distanceTo(B),s=h===6?2.6:4.2+.5*R();NW.C.push({k,h,A,B:B.clone(),L:c+8*s*s/(3*c),lim:1.012+.030*R(),brk:0,p:null,q:null,slp:0,zap:0});}
  for(let c=0;c<NW.C.length;c++)nwSag(NW.C[c],c);nwBuf();if(cut)nwLate(o);}
function nwOff(){if(!NW.on)return;NW.on=0;scene.remove(NW.G);scene.remove(NW.L);}
// つながっている間：たるみの式（両はしの間が、電線の長さに近づくほど、まっすぐになる）
function nwSag(q,c){const A=q.A,B=q.B,l=A.distanceTo(B),s=Math.sqrt(Math.max(0,.375*l*(q.L-l)));for(let i=0;i<NWN;i++){const t=i/(NWN-1);nwPut(c,i,A.x+(B.x-A.x)*t,A.y+(B.y-A.y)*t-s*4*t*(1-t),A.z+(B.z-A.z)*t);}nwDir(c);}
function nwPut(c,i,x,y,z){const p=NW.p,j=(c*NWN+i)*6;p[j]=p[j+3]=x;p[j+1]=p[j+4]=y;p[j+2]=p[j+5]=z;}
function nwDir(c){const p=NW.p,d=NW.d,b=NW.C[c].brk;for(let i=0;i<NWN;i++){let a=i>0&&i!==b?i-1:i,e=i<NWN-1&&i+1!==b?i+1:i;const u=(c*NWN+a)*6,v=(c*NWN+e)*6,j=(c*NWN+i)*8;for(let s=0;s<2;s++){d[j+s*4]=p[v]-p[u];d[j+s*4+1]=p[v+1]-p[u+1]+1e-4;d[j+s*4+2]=p[v+2]-p[u+2];d[j+s*4+3]=s?1:-1;}}}
function nwBuf(){const g=NW.L.geometry;g.attributes.position.needsUpdate=true;g.attributes.aD.needsUpdate=true;}
// 切る：b 番の点の手前で離す。ふもと側はむちのように戻り、山の側は鉄塔からぶら下がる
function nwCut(c,quiet){const q=NW.C[c],b=NWN-6,p=NW.p,S=p.slice(c*NWN*6,(c+1)*NWN*6),u=(q.h===6?15:20+13*((c*5%7)/7+(c%3)*.33))/q.L;q.brk=b;q.p=new Float32Array(NWN*3);q.q=new Float32Array(NWN*3);q.s0=q.L*(1-u)/(b-1);q.s1=q.L*u/(NWN-1-b);
  for(let i=0;i<NWN;i++){const t=(i<b?(1-u)*i/(b-1):1-u*(NWN-1-i)/(NWN-1-b))*(NWN-1),a=Math.min(NWN-2,t|0),f=t-a;nwPut(c,i,S[a*6]+(S[a*6+6]-S[a*6])*f,S[a*6+1]+(S[a*6+7]-S[a*6+1])*f,S[a*6+2]+(S[a*6+8]-S[a*6+2])*f);} // 点を置き直す：山の側は短い棒を細かく
  const dx=q.A.x-q.B.x,dy=q.A.y-q.B.y,dz=q.A.z-q.B.z,l=Math.hypot(dx,dy,dz)||1,v=quiet?6:rand(20,30),r=quiet?1:rand(-1,1);
  for(let i=0;i<NWN;i++){const j=(c*NWN+i)*6,w=i<b?Math.pow(i/b,1.5)*v:-v*.35*(NWN-1-i)/(NWN-b),e=i<b?i/b:0;for(let a=0;a<3;a++)q.p[i*3+a]=p[j+a];q.q[i*3]=q.p[i*3]-dx/l*w/60;q.q[i*3+1]=q.p[i*3+1]-(dy/l*w+e*e*7)/60;q.q[i*3+2]=q.p[i*3+2]-(dz/l*w+r*e*e*9)/60;}
  const I=NW.L.geometry.index,e=(c*(NWN-1)+b-1)*6;for(let i=0;i<6;i++)I.array[e+i]=c*NWN*2;I.needsUpdate=true;q.t=0;q.slp=0;NW.n++;NW.st=1;
  if(quiet)return;q.zap=rand(.7,1.5);const j=(b-1)*3,x=q.p[j],y=q.p[j+1],z=q.p[j+2];nwZap(x,y,z,1);nwZap(q.p[b*3],q.p[b*3+1],q.p[b*3+2],.6);if(NW.n%3===1)m26Snd('wire',x,y,z,nuC(.95-NW.n*.03,.4,.95),130,rand(.86,1.16));NW.wv[q.k]-=.55;NW.av+=(q.k?-1:1)*rand(.10,.22);}
// 火花：青白い光は一瞬だけ、赤い粒が長く落ちる
{const f=fireCol;fireCol=function(t,k){return k==='arc'?_fc.setRGB(.62,.80,1.25):f(t,k);};}
function nwZap(x,y,z,k){addFX(GLOW,x,y,z,0,0,0,15*k,5*k,.17,'arc');const f=GLOW.list[GLOW.list.length-1];f.vy=-.5;const n=Math.round((nfxLow()?14:32)*k);for(let i=0;i<n;i++){const a=rand(0,6.283),u=rand(-1,1),s=Math.sqrt(1-u*u),v=24*Math.pow(RND$(),.8)*Math.sqrt(k)+2;addSpark(x,y,z,Math.cos(a)*s*v,u*v+2,Math.sin(a)*s*v,rand(1,2.7),.63,1);const L=STREAK.list,e=L[L.length-1];e.cool=rand(1.8,3);e.ml=.11;}}
const _nwb=[['chest',0,-2,0,49],['sp2',0,-2,0,46],['sp1',0,-2,0,42],['nk1',0,-2,0,37]];
function nwRope(o,c,dt){const q=NW.C[c],p=q.p,v=q.q,b=q.brk,n=NWN,w=NW.wB;q.t+=dt;const f=q.t>9?1:0,i0=f?b:1;if(f&&!q.slp){q.slp=1;} // 9 秒たったら、ふもと側は止める
  const g=9.8*dt*dt,D=.992;for(let i=i0;i<n-1;i++){const j=i*3;for(let a=0;a<3;a++){const x=p[j+a],u=(x-v[j+a])*D;v[j+a]=x;p[j+a]=x+u-(a===1?g:0);}}
  p[0]=q.A.x;p[1]=q.A.y;p[2]=q.A.z;const e=(n-1)*3;p[e]=q.B.x;p[e+1]=q.B.y;p[e+2]=q.B.z;
  for(let it=0;it<10;it++)for(let i=f?b:0;i<n-1;i++){if(i===b-1)continue;const j=i*3,k=j+3,x=p[k]-p[j],y=p[k+1]-p[j+1],z=p[k+2]-p[j+2],d=Math.hypot(x,y,z)||1e-3,a=i===0,h=i===n-2,l=i<b?q.s0:q.s1;if(d<=l)continue;const s=(d-l)/d*(a||h?1:.5);if(!a){p[j]+=x*s;p[j+1]+=y*s;p[j+2]+=z*s;}if(!h){p[k]-=x*s;p[k+1]-=y*s;p[k+2]-=z*s;}}
  for(let i=i0;i<n-1;i++){const j=i*3,y=groundY(p[j],p[j+2])+.08;if(p[j+1]<y){p[j+1]=y;v[j]+=(p[j]-v[j])*.6;v[j+2]+=(p[j+2]-v[j+2])*.6;v[j+1]=y;}
    if(i>=b)for(const s of w){const x=p[j]-s[0],y=p[j+1]-s[1],z=p[j+2]-s[2],d=Math.hypot(x,y,z);if(d<s[3]&&d>1){const k=s[3]/d;p[j]=s[0]+x*k;p[j+1]=s[1]+y*k;p[j+2]=s[2]+z*k;v[j]+=(p[j]-v[j])*.25;v[j+1]=p[j+1];v[j+2]+=(p[j+2]-v[j+2])*.25;}}}
  if(q.zap>0){q.zap-=dt;if(RND$()<dt*7){const j=(b-1)*3;nwZap(p[j],p[j+1],p[j+2],.45);}}
  for(let i=f?b:0;i<n;i++){const j=i*3;nwPut(c,i,p[j],p[j+1],p[j+2]);}nwDir(c);}
// 体の丸み（ぶら下がった電線が、体の中へ入らないように）
function nwBody(o){const s=Math.sin(o.yaw),c=Math.cos(o.yaw);NW.wB=_nwb.map(([k,x,y,z,r])=>{const p=o.R.p[o.R.ix[k]];return [(p.x+x)*c+(p.z+z)*s+o.pos.x,p.y+y,(p.z+z)*c-(p.x+x)*s+o.pos.z,r];});}
// 作戦の途中から始めたとき（セーブ、途中参加）：切れて落ちたあとの形まで、まとめて進める
function nwLate(o){nwT(o);nwBody(o);for(let c=0;c<NW.C.length;c++){const q=NW.C[c];q.B.set(...NW_H[q.h]).applyMatrix4(NW.T.matrixWorld);nwSag(q,c);nwCut(c,1);}NW.a=.13;nwT(o);for(const q of NW.C)q.B.set(...NW_H[q.h]).applyMatrix4(NW.T.matrixWorld);for(let i=0;i<300;i++)for(let c=0;c<NW.C.length;c++)nwRope(o,c,1/30);NW.n=NW.C.length;nwBuf();}
// 眠っている間は切れない（続きから始めた最初のコマは、息で胸がずれていて、ふもとの鉄塔が引かれて傾く前なので、張りすぎに見える）
function nwStep(o,dt){if(!NW.on||!o)return;dt=Math.min(dt,.05);NW.t+=dt;
  if(NW.n){NW.av+=(-46*(NW.a-.13*Math.min(1,NW.n/8))-2.1*NW.av)*dt;NW.a+=NW.av*dt;}
  nwT(o);let mv=0,ten=[0,0];for(const q of NW.C){_nwv.set(...NW_H[q.h]).applyMatrix4(NW.T.matrixWorld);if(_nwv.distanceToSquared(q.B)>1e-5){q.B.copy(_nwv);mv=1;}if(!q.brk)ten[q.k]=Math.max(ten[q.k],nuC((q.A.distanceTo(q.B)/q.L-.985)/.03,0,1));}
  if(!mv&&!NW.n)return;
  // ふもとの鉄塔：電線に引かれて傾き、切れるとはね返って揺れる
  let gw=0;for(let k=0;k<2;k++){const T=ten[k]*.075;NW.wv[k]+=((T-NW.w[k])*60-NW.wv[k]*1.9)*dt;NW.w[k]+=NW.wv[k]*dt;if(Math.abs(NW.wv[k])>2e-4||Math.abs(T-NW.w[k])>2e-4){gw=1;NW.G.setMatrixAt(k,nwG(k,NW.w[k]));for(const q of NW.C)if(q.k===k)q.A.set(...NW_H[q.h]).applyMatrix4(_nwm);}}
  if(gw)NW.G.instanceMatrix.needsUpdate=true;if(NW.n)nwBody(o);
  for(let c=0;c<NW.C.length;c++){const q=NW.C[c];if(q.brk)nwRope(o,c,dt);else{nwSag(q,c);if(o.st!=='sleep'&&NW.t-NW.b>.09&&(q.A.distanceTo(q.B)>q.L*q.lim||M26.ph===2&&M26.t>13.95&&NW.t-NW.b>.2)){NW.b=NW.t;nwCut(c);}}}
  nwBuf();}
// 線の太さの基準（1 m 先で、1 画素の半分の幅）
function nwPx(){NW.u.px.value=VR.on?.0006:Math.tan(camera.fov*Math.PI/360)/(innerHeight*Math.min(2,renderer.getPixelRatio()))*(MOB?1.15:1);}
