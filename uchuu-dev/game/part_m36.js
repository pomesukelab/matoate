// ================= 作戦 36「黒い杭」 =================
// 夕方の高層ビル街。街を囲む直径 6km の円の上に、高さ 60m の黒い杭が 12 本立った。弾が通るのは、頭の継ぎ目だけ。「歌」の操作が「誘導」になり、継ぎ目を照らし続けると、巡航ミサイル（3 発）がそこへ飛ぶ
// 1 本目は目の前の大通り。倒れる先は、照らした人から見て向こう側なので、避難のバスのない向きへ回りこむ。そのあと非常階段で屋上へ上がると、円の上に並んだほかの杭が見える。どの町の杭を倒すかは、自分で決める
const M36L=[];/*M36L*/
// K 目の前の杭（大通りの交差点）、R 円の半径（まん中は南）、S 始まりの場所、B 屋上へ上がるビル [x,z,幅,奥行き,高さ]、H 杭の高さ、Y0・Y1 継ぎ目の下と上、N ミサイルの数、TC 継ぎ目が閉じるまでの秒、HP 継ぎ目の強さ、LK 照らす秒、RL 撃ってから次の弾の用意ができるまでの秒（屋上を守る時間になる）、FS 遠くの杭を描く大きさ（本当の大きさだと、屋上から見て小さすぎる）、BUS 避難のバスのある向き（北）の、左右の広さ
const M36C={K:[-46,-46],R:3000,S:[-46,64],B:[-17,95,27,25,47.6],H:60,Y0:52.9,Y1:53.7,N:3,TC:[280,250,220,200,180],HP:[5200,6500,8000,9500,11000],LK:4,RL:40,FS:1.6,BUS:.58,NU:[.75,.9,1,.9,.95]};
// 見える杭：[円の上の番号（0 は目の前、1 つは 30 度）, 町の名前, 札の字, 残っている人]
const M36T=[[0,'中央町','継ぎ目',14000],[-1,'白鷺町','白鷺町・病院 2.1万人',21000],[1,'学園町','学園町・学校 2.6万人',26000],[-2,'機関区','機関区・駅 3.3万人',33000],[2,'工場町','工場町・工場 1.2万人',12000]];
const M36B={up:0,fr:0,K:null,st:null,far:[],on:0,tg:-1,ok:0,mi:[],see:[0,0,0,0,0]};
function m36Is(){const m=MISSIONS[stageIdx];return !!(m&&m.sk===36);}
const _m36a=new V3(),_m36b=new V3(),_m36c=new V3(),_m36d=new V3();
// i 番目の杭の足もと
function m36P(i,o){const C=M36C,a=M36T[i][0]*Math.PI/6;return o.set(C.K[0]+C.R*Math.sin(a),0,C.K[1]+C.R-C.R*Math.cos(a));}
// 継ぎ目のまん中の高さ
const m36Sy=i=>(M36C.Y0+M36C.Y1)/2*(i?M36C.FS:1);
// ---- 街：屋上から杭の見える向き（東と西の、少し南より）のビルは、低くする。目の前の杭の後ろ（北）も低くして、杭が空を背にして立つようにする
const m36V=(x,z,k)=>20+Math.abs(Math.round(x*7.3+z*13.7))%5*k;
function m36Low(cx,cz,w,d,h){const C=M36C,x=cx-C.B[0],z=cz-C.B[1],L=Math.hypot(x,z),r=Math.hypot(w,d)/2;if(h<34||L<22)return h;
  const a=Math.atan2(z,Math.abs(x))*57.3,q=Math.atan2(r,L)*57.3;if(a>-q&&a<38+q)return m36V(cx,cz,3.4);
  if(Math.abs(cx-C.K[0])<46&&cz<C.K[1]-20)return m36V(cx,cz,4);
  // 杭の倒れる所のまわりは、高すぎないビルにする（倒れた杭が、上の階に引っかからないように）
  return Math.hypot(cx-C.K[0],cz-C.K[1])<74?Math.min(h,m36V(cx,cz,3.4)+4):h;}
// 遊べる範囲の外の街も同じ
function m36FarH(x,z,h){if(h<30)return h;const a=Math.atan2(z-60,Math.abs(x))*57.3,d=Math.hypot(x,z);if(a>-3&&a<37&&d<2900)return m36V(x,z,3.2);if(z<-200&&Math.abs(x-M36C.K[0])<70+.12*-z)return m36V(x,z,4.5);return h;}
// ---- 杭の形。l：0 近く（絵と、面ごとの向き）、1 遠く
const M36R=y=>y<M36C.Y0?3.3-.75*Math.max(0,y)/M36C.Y0:3.0;
function m36Geo(l){const P=[],N=[],U=[],C=[],I=[],n=12,cs=i=>Math.cos(i/n*6.283185),sn=i=>Math.sin(i/n*6.283185);
  const q=(a,b,c,d,nx,ny,nz,u,k)=>{const o=P.length/3;P.push(...a,...b,...c,...d);for(let i=0;i<4;i++){N.push(nx,ny,nz);const e=k[i<2?0:1];C.push(e,e,e);}U.push(u[0],u[1],u[2],u[1],u[2],u[3],u[0],u[3]);I.push(o,o+2,o+1,o,o+3,o+2);};
  const band=(y0,y1,r0,r1,k0,k1)=>{for(let i=0;i<n;i++){const j=i+1,m=i+.5,sl=(r0-r1)/(y1-y0),L=Math.hypot(1,sl);q([cs(i)*r0,y0,sn(i)*r0],[cs(j)*r0,y0,sn(j)*r0],[cs(j)*r1,y1,sn(j)*r1],[cs(i)*r1,y1,sn(i)*r1],cs(m)/L,sl/L,sn(m)/L,[i/4,y0/15,j/4,y1/15],[k0,k1]);}};
  const ring=(y,r0,r1,up,k)=>{for(let i=0;i<n;i++){const j=i+1,o=P.length/3;for(const [r,t] of [[r0,i],[r0,j],[r1,j],[r1,i]]){P.push(cs(t)*r,y,sn(t)*r);N.push(0,up,0);C.push(k,k,k);U.push(.02,.02);}if(up>0)I.push(o,o+2,o+1,o,o+3,o+2);else I.push(o,o+1,o+2,o,o+2,o+3);}};
  const Y=l?[-1,M36C.Y0]:[-1,1.2,4.2,9.6,18,27,36,45,M36C.Y0],K=y=>1+2.6*Math.pow(Math.max(0,1-Math.max(0,y)/7),2);for(let i=0;i+1<Y.length;i++)band(Y[i],Y[i+1],M36R(Y[i]),M36R(Y[i+1]),K(Y[i]),K(Y[i+1]));
  const a=M36C.Y0,b=M36C.Y1;ring(a,M36R(a-.01),2.0,1,.8);band(a,b,2.0,2.0,.4,.4);ring(b,3.0,2.0,-1,.5);band(b,b+.5,3.0,3.25,1,1);band(b+.5,58.9,3.25,3.05,1,1);band(58.9,M36C.H,3.05,2.2,1,1);ring(M36C.H,2.2,.02,1,1);
  const g=new THREE.BufferGeometry();for(const [k,A,s] of [['position',P,3],['normal',N,3],['uv',U,2],['color',C,3]])g.setAttribute(k,new THREE.Float32BufferAttribute(A,s));g.setIndex(I);g.computeBoundingSphere();return g;}
// 絵：ほとんど黒。面のかどと、7.5m ごとの継ぎ目だけが、かすかに光を返す。横 4 面分、縦 15m 分
function m36Mat(){return m36Mat.m||(m36Mat.m=(()=>{const S=512,[c,x]=cv(S,S),R=mulberry32(3636);x.fillStyle='#1b1c20';x.fillRect(0,0,S,S);
  for(let f=0;f<4;f++){const X=f*128;for(const [y,h] of [[0,256],[256,256]]){const v=24+R()*9|0;x.fillStyle=`rgb(${v},${v},${v+4})`;x.fillRect(X,y,128,h);}for(let i=0;i<9;i++){x.fillStyle=`rgba(0,0,0,${.10+.16*R()})`;x.fillRect(X+10+i*12+R()*3,0,1.6,S);}}
  for(let i=0;i<260;i++){const v=R()<.5?255:0;x.fillStyle=`rgba(${v},${v},${v},${.012+.03*R()})`;const w=2+R()*26,h=8+R()*120;x.fillRect(R()*S,R()*S,w*.25,h);}
  for(const y of [0,256]){x.fillStyle='rgba(0,0,0,.85)';x.fillRect(0,y,S,3);x.fillStyle='rgba(150,156,170,.30)';x.fillRect(0,y+3,S,1.4);}
  for(let f=0;f<4;f++){const g=x.createLinearGradient(f*128-5,0,f*128+5,0);g.addColorStop(0,'rgba(150,158,176,0)');g.addColorStop(.5,'rgba(150,158,176,.55)');g.addColorStop(1,'rgba(150,158,176,0)');x.fillStyle=g;x.fillRect(f*128-5,0,10,S);}
  {const g=x.createLinearGradient(S-5,0,S,0);g.addColorStop(0,'rgba(150,158,176,0)');g.addColorStop(1,'rgba(150,158,176,.55)');x.fillStyle=g;x.fillRect(S-5,0,5,S);}
  const t=tex(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;const m=new THREE.MeshStandardMaterial({map:t,vertexColors:true,roughness:.44,metalness:.2,envMapIntensity:.75});m.userData.vrPlain=false;return m;})());}
// ---- 街の中の物。杭の交差点と、北の大通り（バスが止まっている所）には、ほかの車や街灯を置かない
const _m36q=new THREE.Quaternion(),_m36m=new THREE.Matrix4();
function m36Land(){LAND['4,6']='m36b';const [x,z]=M36C.K;M36B.zn=[[x-13,x+13,z-13,z+13],[x-10.5,x+10.5,-172,z-10],[x-10,x+10,z+10,z+44]];}
function m36Zone(){for(const q of M36B.zn)blocked.push(q);}
// 歩道橋は、杭のまわりと、その先の大通りには置かない（見通しと、倒れる所）
const m36Hashi=(x,z)=>{const [a,b]=M36C.K;return Math.abs(x-a)<16&&z<84&&z>-190||Math.hypot(x-a,z-b)<74;};
function m36Gen(){const B=M36B,C=M36C,[kx,kz]=C.K,R=mulberry32(3600),r=(a,b)=>a+R()*(b-a);
  {const [x,z,w,d,h]=C.B;addBuilding(x,z,w,d,h,'office');B.b=buildings[buildings.length-1];B.b.m36=1;}
  // 杭。当たりは見えない箱（角柱なので、少し細くする）
  const geo=m36Geo(0),pm=m36Mat(),m=B.pm=shade(new THREE.Mesh(geo,pm),true,true);m.position.set(kx,0,kz);m.name='kui36';worldGroup.add(m);
  const bx=[[5.7,C.Y0+.01,-1],[5.4,C.H-C.Y1,C.Y1]].map(([w,h,y])=>{const b=solidBox(kx,kz,w,w,h,pm,y);b.mesh.visible=false;return b;});
  const gl=B.gl=new THREE.Mesh(new THREE.CylinderGeometry(2.14,2.14,C.Y1-C.Y0-.04,24,1,true),B.gm=new THREE.MeshBasicMaterial({color:new THREE.Color(1,1,1),fog:false}));gl.position.set(kx,(C.Y0+C.Y1)/2,kz);gl.name='tsugime36';worldGroup.add(gl);
  // 根もと：割れて持ち上がった道路の板と、がれき
  {const q={minX:kx-6.5,maxX:kx+6.5,minZ:kz-6.5,maxZ:kz+6.5,w:13,d:13,h:12,ty:'rc',kd:'rc',hm:1.7,ex:2.2,col:new THREE.Color(.40,.39,.37),state:2,t:0};rubbleMound(q);ruGrow(q,1);B.md=q;}
  {const P_=[],n=11;for(let i=0;i<n;i++){const a=(i+r(-.25,.25))/n*6.283,d=r(7.2,9.4),w=r(2.2,3.9),l=r(2.0,3.4),t=r(.16,.5),x=Math.cos(a)*d,z=Math.sin(a)*d,y=l*.5*Math.sin(t)+r(-.05,.1),c=r(.16,.24);P_.push(part(new THREE.BoxGeometry(w,.26,l),[x,y,z],null,[c,c,c*1.02],[-t,Math.PI/2-a,0]),part(new THREE.BoxGeometry(w*.96,.34,l*.96),[x,y-.28,z],null,[c*1.9,c*1.75,c*1.5],[-t,Math.PI/2-a,0]));}
   const g=merge(P_),s=shade(new THREE.Mesh(g,concMat()),true,true);{const k=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95});s.material=k;}s.position.set(kx,0,kz);s.name='ware36';worldGroup.add(s);const a=atShape('ware36',g,.2,{y:0});if(a)atAdd(a.put(kx,0,kz,0));}
  // ひっくり返った車
  B.kr=[];[['sedan',0,9.6,11.4,.6,Math.PI,0],['hiace',0,-12.2,8.2,2.2,Math.PI/2,0],['suv',1,12.6,-4.2,-.9,Math.PI,.12],['van',2,-10.8,-5.6,1.1,-Math.PI/2,0],['sedan',3,3.6,15.4,2.9,.0,.16]].forEach(([k,pi,dx,dz,yaw,roll,pt],i)=>{const c=REALP.car(k,pi,MOB?1:0),g=c.geo.clone();g.applyMatrix4(_m36m.makeRotationFromEuler(new THREE.Euler(pt,0,roll,'YXZ')));g.computeBoundingBox();const y=-g.boundingBox.min.y-.1;g.translate(0,y,0);const o=shade(new THREE.Mesh(g,c.mat),true,true);o.position.set(kx+dx,0,kz+dz);o.rotation.y=yaw;o.name='kuruma36';worldGroup.add(o);B.kr.push(o);const a=atShape('kuruma36'+i,g,.16,{y:0});if(a)atAdd(a.put(kx+dx,0,kz+dz,yaw));});
  // 北の先は、くずれたビルで ふさがっている
  {const q={minX:kx-7.8,maxX:kx+7.8,minZ:-176,maxZ:-164,w:15.6,d:12,h:24,ty:'rc',kd:'rc',hm:4.2,ex:2.3,col:new THREE.Color(.58,.56,.52),state:2,t:0};rubbleMound(q);ruGrow(q,1);}
  m36Init();
  B.K=koUnit({ty:'m36',x:kx,z:kz,r:78,y1:34,hp:C.HP[Math.min(4,diffIdx)],kd:'rc',hm:3,crush:1,src:[{o:m}],bx,bb:[[kx-3.3,kx+3.3,C.Y0-.5,C.Y1+.5,kz-3.3,kz+3.3]],gone:()=>{B.gl.visible=false;},flag:m36Flag,plan:m36Plan});KO().L.forEach((K,i)=>K.i=i);}
// 倒れて届く所のビル（番号の順）。倒れたときに、どれが立っていたかを par の 4 つめに入れて、途中から加わった相方とセーブでも、同じ形にする
function m36Near(){const C=M36C;return buildings.filter(b=>b.obj&&b.vt&&b.hp!==Infinity&&Math.hypot((b.minX+b.maxX)/2-C.K[0],(b.minZ+b.maxZ)/2-C.K[1])<82).slice(0,15);}
function m36Flag(){let f=0;(M36B.nb||(M36B.nb=m36Near())).forEach((b,i)=>{if(b.state===0)f|=1<<i;});return f;}
// 杭の倒れ方。par の向きへ、根もとの上（4.6m）で折れて倒れる。まん中より上は、少しおくれて折れる。頭は、先に飛ぶ。
// 始まりの速さ w0 が小さすぎる（.125）と、途中で折れた上半分が、まっすぐ立ったまま残る。いちばん先が地面に着くのは、倒れ始めてから 5.5 秒
function m36Plan(K,par,R,r){const C=[],J=[],L=Math.hypot(par[0],par[1])||1,ux=par[0]/L,uz=par[1]/L,Y=[-1,4.6,15,27,39.5,53.3,60],q=(y,s,t)=>{const a=M36R(Math.min(y,52))*.80;return [(ux*s-uz*t)*a,y,(uz*s+ux*t)*a];};
  for(let c=0;c<6;c++){const p=[];for(let k=0;k<8;k++)p.push(q(Y[c+(k&2?1:0)],k&1?1:-1,k&4?1:-1));const X=p.map(v=>v[0]),Z=p.map(v=>v[2]);C.push({b:[Math.min(...X),Math.max(...X),Y[c],Y[c+1],Math.min(...Z),Math.max(...Z)],p,g:[0,0,0,0,0,0,0,0],fix:c===0,w:c===0?0:undefined,cr:1.1,hit:c&&c<5?(x,z,K)=>m36Dosa(K,c):undefined});}
  const v=(c,k,top)=>[ux*k,0,uz*k,top],w0=.24;
  for(let c=1;c<5;c++){J.push([c,2,c,2,.02,v(c,w0*(Y[c]-4.6),0)],[c,6,c,6,.02,v(c,w0*(Y[c+1]-Y[c]),1)]);}
  J.push([0,2,1,0,.14],[0,6,1,4,.14],[0,3,1,1,3.0],[0,7,1,5,3.0]);J.push([1,2,2,0,-.05],[1,6,2,4,-.05],[1,3,2,1,-.12],[1,7,2,5,-.12]);J.push([2,2,3,0,3.2],[2,6,3,4,3.2],[2,3,3,1,-.06],[2,7,3,5,-.06]);J.push([3,2,4,0,-.05],[3,6,4,4,-.05],[3,3,4,1,-.10],[3,7,4,5,-.10]);
  for(const [a,b] of [[2,0],[6,4],[3,1],[7,5]])J.push([4,a,5,b,.01]);J.push([5,2,5,2,.02,[ux*8.5+uz*r(-1,1),5.2,uz*8.5-ux*r(-1,1),0]],[5,6,5,6,.03,[ux*5,0,uz*5,1]]);
  // 床の高さ：道の上は、道路にめりこむ。ビルの上に来たら、そのビルが沈む高さで受ける
  const bs=C.map(()=>[0,0,0,0,0,0,0,0].map(()=>r(.05,.5))),F=par[3]|0,N=(M36B.nb||(M36B.nb=m36Near())).filter((b,i)=>F>>i&1).map(b=>[b.minX,b.maxX,b.minZ,b.maxZ,b.top||b.h,-1]);
  const gt=S=>{const {p,g}=S,t=S.k/60;for(let c=1;c<S.n;c++)for(let i=0;i<8;i++){const o=(c*8+i)*3,x=p[o],y=p[o+1],z=p[o+2];let h=bs[c][i];for(const q of N){if(x<q[0]-.4||x>q[1]+.4||z<q[2]-.4||z>q[3]+.4)continue;if(q[5]<0){if(y>q[4]+.5)continue;q[5]=t;q[4]=Math.min(q[4],y+.2);}const e=Math.min(1,(t-q[5])/2.5),u=q[4]*(1-e*e);h=Math.max(h,u>1.5?u:1.5+.2*bs[c][i]);}g[c*8+i]=h;}};
  // 割る木（下から順に、水平な割れ目）
  const cut=(y,a,s)=>koPl([0,1,0],[0,y,0],[1,0,0],a,s,Math.round(y)),T1=cut(4.6,.7,1.6),T2=cut(15,.35,1.9),T3=cut(27,.6,1.7),T4=cut(39.5,.35,1.9),T5=cut(53.3,0,1);T3.A=T5;T3.B=T1;T5.A=5;T5.B=T4;T4.A=4;T4.B=3;T1.A=T2;T1.B=0;T2.A=2;T2.B=1;
  const sol=[4.6,15,27,39.5].map(y=>[koDisc(M36R(y)-.02,y-1.4,y+1.4,12),1,0]),deb=[],puff=[];for(let i=0;i<(MOB?8:16);i++){const a=r(0,6.28),k=r(.06,.12);deb.push([Math.cos(a)*2.4,C0(r),Math.sin(a)*2.4,r(.4,1.4),r(.15,.5),r(.4,1.2),Math.cos(a)*r(2,7)+ux*3,r(1,7),Math.sin(a)*r(2,7)+uz*3,new THREE.Color(k,k,k*1.1)]);}
  for(let i=0;i<5;i++)puff.push([r(-2,2),r(3.5,7),r(-2,2)]);
  const e=66,mp=[Math.min(-7,ux*e-7),Math.max(7,ux*e+7),Math.min(-7,uz*e-7),Math.max(7,uz*e+7)];
  return koAt({C,J,H:[],T:T3,sol,ends:[],crumb:[],deb,puff,tm:6.4,lt:5.6,gt,map:mp},K.x,K.z,0);function C0(r){return r(51,55);}}
// 倒れた軸が地面に着いた所：軸の長さにそって、両わきへ吹き出す土ぼこり
function m36Dosa(K,c){const S=K.S,t=S.ct[c],T=koPose(S,c,t),b=S.C[c].b,h=(b[3]-b[2])/2,ax=T[6],az=T[8],L=Math.hypot(ax,az)||1,nx=-az/L,nz=ax/L,V=VR.on,N=xfN(MOB?4:7);if(!xfOn())return;for(let i=0;i<N;i++){const u=((i+rand(.1,.9))/N*2-1)*h,w=i&1?1:-1,x=T[0]+ax*u+nx*w*2,z=T[2]+az*u+nz*w*2,a=rand(4,9),l=rand(.30,.38),q=rand(.9,1.25);
   xfAdd({k:1,f0:.02,delay:rand(0,.16),x,y:1.5,z,vx:nx*w*a+rand(-1.5,1.5),vy:rand(1.2,3.4),vz:nz*w*a+rand(-1.5,1.5),drag:.85,rise:.35,s0:4.2*q,s1:(V?15:13)*q,life:rand(4.2,6.6)*(V?1:.85),al:V?.82:.74,roll:rand(-3,3),spin:rand(-.08,.08),r:l,g:l*.94,b:l*.85,gy:0});}
  G.shake=Math.max(G.shake,.5*clamp(1.2-Math.hypot(P.pos.x-T[0],P.pos.z-T[2])/110,0,1));}
// ---- 遠くの杭。軸と頭を、それぞれ 1 回で描く。もやの中の、黒い影
const M36T0=[-1,-1,-1,-1,-1]; // 当たってからの秒（-1 は、まだ立っている）
function m36Init(){const B=M36B,C=M36C;if(!B.fm)B.fm=farMat(`varying vec3 vN;varying float vY;
#include <fog_pars_vertex>
void main(){vec4 w=instanceMatrix*vec4(position,1.);vN=mat3(instanceMatrix)*normal;vY=position.y;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,`${FAR_LIT}varying vec3 vN;varying float vY;
#include <fog_pars_fragment>
void main(){vec3 n=normalize(vN);vec3 c=mix(vec3(.060,.056,.050),vec3(.012,.012,.014),smoothstep(0.,9.,vY))*(F_SC*max(dot(n,fSun),0.)+mix(F_GD,F_SK,n.y*.5+.5));gl_FragColor=vec4(c,1.);
#include <fog_fragment>
}`,{d:{FARFOGK:'mix(1.,.97-.73*smoothstep(4.,34.,vY),smoothstep(300.,1300.,rfD))',VRFOGK:'mix(1.,.97-.73*smoothstep(4.,34.,vY),smoothstep(300.,1300.,D))'}});
  const cut=(y0,y1)=>{const g=m36Geo(1),p=g.attributes.position,I=g.index.array,o=[];for(let i=0;i<I.length;i+=3){const y=(p.getY(I[i])+p.getY(I[i+1])+p.getY(I[i+2]))/3;if(y>y0&&y<y1)o.push(I[i],I[i+1],I[i+2]);}g.setIndex(o);return g;};
  B.fs=new THREE.InstancedMesh(cut(-9,C.Y0+.3),B.fm,4);B.fh=new THREE.InstancedMesh(cut(C.Y0+.3,99),B.fm,4);for(const m of [B.fs,B.fh]){m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;m.matrixAutoUpdate=false;m.castShadow=m.receiveShadow=false;m.name='kui36t';m.raycast=()=>{};worldGroup.add(m);}B.fd=1;
  m36Puffs();}
// 煙：遠くの杭の、継ぎ目の爆発と、倒れた所の土ぼこり。杭 1 本に 24 枚
function m36Puffs(){const B=M36B,g=new THREE.InstancedBufferGeometry(),R=mulberry32(363),A=[],Q=[];g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);
  for(let k=0;k<4;k++){for(let i=0;i<8;i++){A.push(k,0,R(),R());Q.push(.02+i*.09*R(),i<4?3.2+2*R():9+6*R(),R(),R());}for(let i=0;i<16;i++){A.push(k,1,i<5?.02+.1*R():(i-4)/12,R());Q.push((i<5?.4:4.9)+.8*R(),30+20*R(),R(),R());}}
  g.setAttribute('ia',new THREE.InstancedBufferAttribute(new Float32Array(A),4));g.setAttribute('ib',new THREE.InstancedBufferAttribute(new Float32Array(Q),4));g.instanceCount=96;
  if(!B.km)B.km=farMat(`attribute vec4 ia,ib;uniform float uT[4];uniform vec4 uD[4];varying vec2 vU,vO;varying float vA,vF0;varying vec3 vR,vF;
#include <fog_pars_vertex>
void main(){float T=0.;vec4 D=vec4(0.);for(int k=0;k<4;k++)if(abs(ia.x-float(k))<.5){T=uT[k];D=uD[k];}float t=T-ib.x,e=clamp(t/ib.y,0.,1.),a=ia.w*6.283,r;vec3 w;
 if(ia.y<.5){vec3 h=vec3(cos(a),.3+.9*ib.z,sin(a));w=vec3(D.x,${(53.5*M36C.FS).toFixed(1)},D.y)+h*(4.+13.*(1.-exp(-t*3.)))+vec3(.9,1.6,.4)*t*1.7;r=3.+13.*(1.-exp(-t*2.6))+t*1.5;vF0=ib.y<6.?exp(-t*2.6):exp(-t*5.);}
 else{float s=ia.z*${(60*M36C.FS).toFixed(1)};w=vec3(D.x+D.z*s,0.,D.y+D.w*s)+vec3(cos(a),0.,sin(a))*(5.+22.*(1.-exp(-t*.8)));r=7.+21.*(1.-exp(-t*.7))+t*.7;w.y=r*.55+(3.+19.*ib.w)*(1.-exp(-t*.35));w.xz+=vec2(.9,.4)*t*.9;vF0=0.;}
 vec3 f=normalize(w-cameraPosition),R=normalize(cross(f,vec3(0.,1.,0.))),U=cross(R,f);float q=ib.z*6.28+t*.05,c=cos(q),n=sin(q);vec2 o=vec2(position.x*c-position.y*n,position.x*n+position.y*c);w+=(R*o.x+U*o.y)*(t>0.&&e<1.?r:0.);
 vR=R;vF=f;vU=vec2((position.x*.5+.5)*.5+step(.5,ib.w)*.5,position.y*.5+.5);vO=vec2(c,n);vA=smoothstep(0.,.06,e)*pow(1.-e,1.3)*(ia.y<.5?.9:.72);
 vec4 mvPosition=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,`${FAR_LIT}uniform sampler2D map;varying vec2 vU,vO;varying float vA,vF0;varying vec3 vR,vF;
#include <fog_pars_fragment>
void main(){vec4 q=texture2D(map,vU);vec2 m=q.xy*2.-1.;m=vec2(m.x*vO.x-m.y*vO.y,m.x*vO.y+m.y*vO.x);vec3 U=cross(vR,vF),n=normalize(vR*m.x+U*m.y-vF*sqrt(max(.05,1.-dot(m,m))));float a=q.a*clamp(vA,0.,1.);if(a<.01)discard;
 vec3 al=mix(vec3(.24,.225,.20),vec3(.03,.028,.026),clamp(vF0*3.,0.,1.));vec3 c=al*(F_SC*(max(dot(n,fSun),0.)*.8+.12)+mix(F_GD,F_SK,n.y*.5+.5)*(.5+.6*q.b));c+=vec3(4.2,1.5,.35)*vF0*q.b;gl_FragColor=vec4(c,a);
#include <fog_fragment>
}`,{u:{map:{value:puffTex()},uT:{value:[-1,-1,-1,-1]},uD:{value:[0,1,2,3].map(()=>new THREE.Vector4())}},d:{FARFOGK:'.62',VRFOGK:'.62'},p:{transparent:true,depthWrite:false}});
  const m=B.kem=new THREE.Mesh(g,B.km);m.frustumCulled=false;m.matrixAutoUpdate=false;m.renderOrder=3.9;m.visible=false;m.name='kemuri36';m.raycast=()=>{};worldGroup.add(m);}
// 遠くの杭の傾き。当たってから u 秒（頭が先に落ち、軸がゆっくり倒れて、5.7 秒で地面に着く）
const m36Th=u=>(u/=1.22)<=0?0:u>=4.7?1.571:Math.min(1.571,.088*(Math.exp(.62*u)-Math.exp(-.62*u))*.5*1.94);
function m36FarPut(){const B=M36B,F=M36C.FS;if(!B.fs||!B.fd)return;B.fd=0;let run=0;for(let k=0;k<4;k++){const i=k+1,p=m36P(i,_m36a),u=M36T0[i],D=B.km.uniforms.uD.value[k],ax=_m36b.set(D.w,0,-D.z);
    if(u>=0&&u<10)run=1;_m36q.setFromAxisAngle(ax.lengthSq()<.01?ax.set(1,0,0):ax,m36Th(u));B.fs.setMatrixAt(k,_m36m.compose(_m36c.set(p.x,0,p.z),_m36q,_m36d.setScalar(F)));
    // 頭：はじけて、回りながら落ちる
    const t=Math.max(0,u),y=Math.max(-50.2*F,11*t-5.2*t*t);_m36q.setFromAxisAngle(ax,Math.min(2.3,t*.95));const o=_m36c.set(0,-53.3*F,0).applyQuaternion(_m36q);o.x+=p.x+D.z*11*Math.min(t,5.1);o.z+=p.z+D.w*11*Math.min(t,5.1);o.y+=53.3*F+y;B.fh.setMatrixAt(k,_m36m.compose(o,_m36q,_m36d.setScalar(F)));}
  B.fs.instanceMatrix.needsUpdate=B.fh.instanceMatrix.needsUpdate=true;if(run)B.fd=1;}
// i 番目（1〜4）が倒れ始める。dx,dz：倒れる向き。q：音も煙も無し（途中から加わったとき）
function m36Fall(i,dx,dz,q){const B=M36B;if(!B.km)return;const p=m36P(i,_m36a);B.km.uniforms.uD.value[i-1].set(p.x,p.z,dx,dz);M36T0[i]=q?99:0;B.fd=1;if(q)return;const d=Math.hypot(p.x-P.pos.x,p.z-P.pos.z);SK.ev.push([d/340,()=>m36Snd('kui_toi',null,{gain:clamp(1500/d,.4,1)})],[d/340+5.4,()=>m36Snd('kui_doo',null,{gain:clamp(1500/d,.45,1)})]);}
// 遠くの杭は、向きの横へ倒れて見えるようにする（奥へまっすぐ倒れると、縮むだけに見える）
function m36FarDir(i,ex,ez){const p=m36P(i,_m36a),a=Math.atan2(p.x-ex,p.z-ez)+(M36T[i][0]<0?-1.05:1.05);return [Math.sin(a),Math.cos(a)];}
// ---- 継ぎ目の光。地面の下を走る光が、杭から杭へ順に渡っていく（となりまで 3 秒）。閉じるにつれて、細く、暗くなる
const m36Puls=(n,t)=>{const u=((t/3-n)%6+6)%6*3;return u<3.4?Math.exp(-u*.95):u>17.8?(u-17.8)/.2:0;};
function m36Glow(dt){const B=M36B,v=SK.v,G_=B.sg,c=camera.position;if(!G_)return;const sh=1-.93*clamp((v.cl||0),0,1),A=G_.A.array,Q=G_.C.array;let n=0;const put=(x,y,z,s,r,g,b,a)=>{const k=n++*4;A[k]=x;A[k+1]=y;A[k+2]=z;A[k+3]=s;Q[k]=r;Q[k+1]=g;Q[k+2]=b;Q[k+3]=a;};
  for(let i=0;i<5;i++){if(v.dn>>i&1||i===0&&B.K&&B.K.st)continue;const b=(.34+1.3*m36Puls(M36T[i][0],G.time))*sh*(SK.ph>3&&v.n>0?.75:1),p=m36P(i,_m36a),y=m36Sy(i),d=Math.hypot(p.x-c.x,y-c.y,p.z-c.z);if(i===0){B.gm.color.setRGB(2.3*b,2.7*b,3.1*b);B.gl.scale.y=.1+.9*sh;put(p.x,y,p.z,2.2,.80,.93,1,.62*b);}else put(p.x,y,p.z,VR.on?.42:.50,.80,.93,1,Math.min(140,1.15*b*Math.exp(d*.0015)));}
  const m=B.ms;if(m&&m.u>0){const d=Math.hypot(m.x-c.x,m.y-c.y,m.z-c.z);put(m.x,m.y,m.z,d<60?1.5:.45,1,.66,.34,Math.min(120,(d<60?1.1:1.9)*Math.exp(d*.0015)));}
  const f=B.fl;if(f&&(f.t+=dt)<.9){const d=Math.hypot(f.x-c.x,f.y-c.y,f.z-c.z),k=Math.exp(-f.t*4.2);put(f.x,f.y,f.z,d<400?9:2.4,1,.74,.42,Math.min(200,3.4*k*Math.exp(d*.0015)));}
  if(!n){A.set([0,-80,0,1],0);Q.fill(0,0,4);n=1;}G_.m.geometry.instanceCount=n;G_.A.needsUpdate=G_.C.needsUpdate=true;G_.m.material.uniforms.uH.value.copy(c);G_.m.visible=true;}
// ---- 照準の板：合わせる広さの輪（進みが時計まわりにたまる）と、いま向いている所の十字。スマホ、PC、Quest で同じ物
function m36Ring(){const B=M36B;if(B.rg)return;const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);
  for(const k of ['iP','iV'])g.setAttribute(k,B[k]=new THREE.InstancedBufferAttribute(new Float32Array(8),4).setUsage(THREE.DynamicDrawUsage));g.instanceCount=2;
  B.rg=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,fog:false,side:THREE.DoubleSide,uniforms:{uH:{value:new V3()}},vertexShader:`attribute vec4 iP,iV;uniform vec3 uH;varying vec2 vU;varying vec4 vV;
void main(){vec3 E=iP.xyz-uH;float d=max(length(E),.01),q=min(d,12.);E/=d;vec3 X=normalize(vec3(-E.z,0.,E.x)),Y=cross(X,E);vec3 P=uH+E*q+(X*position.x+Y*position.y)*iP.w*q;vU=position.xy;vV=iV;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
  fragmentShader:`varying vec2 vU;varying vec4 vV;void main(){float r=length(vU),w=fwidth(r)*1.2;vec3 c=mix(vec3(1.,.72,.24),vec3(.55,1.,.72),vV.y);float a=0.,k=0.;
 if(vV.x>-.5){float an=atan(vU.x,vU.y)/6.28318;an=an<0.?an+1.:an;float R=.80,t=.035;k=1.-smoothstep(t,t+w,abs(r-R));float o=1.-smoothstep(t*2.1,t*2.1+w,abs(r-R));float f=step(an,vV.x);a=max(o*.55,k*mix(.42,1.,f));c=mix(mix(vec3(1.),c,.35)*.8,c,f)*step(.001,k);
  float h=max(abs(vU.x),abs(vU.y)),l=min(abs(vU.x),abs(vU.y));float e=(1.-smoothstep(.02,.02+w,l))*step(.90,h)*step(h,.995);a=max(a,e);c=mix(c,vec3(1.),e);}
 else{float h=max(abs(vU.x),abs(vU.y)),l=min(abs(vU.x),abs(vU.y));k=(1.-smoothstep(.055,.055+w,l))*step(.34,h)*step(h,.98);float o=(1.-smoothstep(.13,.13+w,l))*step(.26,h);float p=1.-smoothstep(.10,.10+w,r);a=max(max(k,p),o*.5);c=c*max(k,p);}
 a*=vV.z;if(a<.02)discard;gl_FragColor=vec4(c,a);}`,extensions:{derivatives:true}}));B.rg.frustumCulled=false;B.rg.renderOrder=31;B.rg.name='shojun36';B.rg.visible=false;B.rg.raycast=()=>{};scene.add(B.rg);}
// ---- 誘導。v.gs 0 なし、1 照準、2 発射、3 着弾のあと（少しの間、のぞいたまま見届ける）
const M36Z=[34,11,11,8,8],M36G=[2.2,.9,.9,.8,.8],M36F=[8,11,11,14.5,14.5],M36W=[150,235,235,275,275]; // のぞく広さ、合わせる広さ（度）、届くまでの秒、速さ
const m36Tol=i=>VR.on?i?1.35:2.4:M36G[i]*(inputMode==='touch'?1.15:1);
function m36Seam(i,o){m36P(i,o);o.y=m36Sy(i);return o;}
// 狙いの線。スマホと PC は目から、Quest は手から
function m36Ray(o,d){if(VR.on){VR.R.getWorldPosition(o);d.copy(VR.aim);return;}const cp=Math.cos(P.pitch);d.set(Math.sin(P.yaw)*cp,Math.sin(P.pitch),Math.cos(P.yaw)*cp);o.set(P.pos.x,P.pos.y+FP.eye,P.pos.z);if(!SK.zf&&!FP.on)o.copy(camera.position);}
// 見通し。ビルにさえぎられていないか
function m36Los(o,i){const s=m36Seam(i,_m36c),D=s.distanceTo(o),d=_m36d.copy(s).sub(o).divideScalar(D);for(const b of buildings){if(b.state!==0||b.ko===M36B.K)continue;if(Math.max(b.minX-o.x,o.x-b.maxX,b.minZ-o.z,o.z-b.maxZ)>D)continue;const t=rayBox(o,d,b);if(t>0&&t<D-4)return false;}return true;}
const m36Alive=i=>!(SK.v.dn>>i&1)&&(i>0||!(M36B.K&&M36B.K.st));
// 目の前の杭の倒れる向き：照らす人から見て、向こう側。まっすぐ奥だと、縮むだけに見えるので、バスのある北から遠い方へ、少し（28 度）それる。[dx,dz,バスの方か]
function m36Muki(x,z){const C=M36C,a=Math.atan2(C.K[0]-x,z-C.K[1]),b=a+(a<0?-.5:.5);return [Math.sin(b),-Math.cos(b),Math.abs(a)<C.BUS];}
// 誘導できる杭：向いている方の、見えている 1 本
function m36Pick(){const o=_m36a,d=_m36b;let bi=-1,ba=VR.on?.24:.30;const R=new V3(),D=new V3();m36Ray(R,D);for(let i=0;i<5;i++){if(!m36Alive(i))continue;const s=m36Seam(i,o).sub(R).normalize(),a=Math.acos(clamp(s.dot(D),-1,1));if(a<ba&&m36Los(R,i)){ba=a;bi=i;}}return bi;}
function m36Can(){const v=SK.v;if(!M36B.up||SK.ph>3||P.downed||P.downT>0)return 'no';if(v.gs===1||v.gs===2)return v.gb===(NET.guest?1:0)?'me':'busy';if(M36B.on)return 'me';if(v.m<=0)return 'none';if(v.rl>0)return 'wait';if(VEH.cur)return 'car';return 'ok';}
function m36Btn(){const b=$('bSing'),B=M36B;if(!b)return;const on=B.up&&SK.D===SKD[36];if(!on){if(B.bt){B.bt=0;b.textContent='歌';b.setAttribute('aria-label','歌う');b.style.cssText='';}return;}const k=m36Can(),t=k==='me'?'やめる':k==='wait'?Math.ceil(SK.v.rl)+'秒':'誘導',hot=k==='ok'&&B.pk>=0,q=t+k+(hot?1:0);if(B.bt===q)return;B.bt=q;b.textContent=t;b.setAttribute('aria-label',k==='wait'?'次のミサイルの用意を待つ':t==='誘導'?'ミサイルを誘導する':'誘導をやめる');b.style.fontSize=k==='me'?'12px':'15px';b.style.opacity=k==='ok'||k==='me'?'':k==='wait'?'.62':'.38';b.style.background=hot?'rgba(255,150,40,.85)':'';b.style.color=hot?'#1a1206':'';}
// のぞき始める、やめる（自分の画面だけ）。のぞいている間は、使えない操作ボタンを消す（そこを触ると、視点を動かせる）
function m36Css(on){if(!m36Css.s&&on){m36Css.s=document.createElement('style');m36Css.s.textContent='body.nf36 #bFire,body.nf36 #bSwap,body.nf36 #bReload,body.nf36 #bZoom,body.nf36 #bVeh,body.nf36 #weapon{opacity:0!important;pointer-events:none!important}';document.head.appendChild(m36Css.s);}document.body.classList.toggle('nf36',!!on);}
function m36Enter(i){const B=M36B;B.on=1;B.tg=i;B.ok=0;B.lk=0;B.of=0;B.og=0;B.ow=0;B.los=1;B.cz=0;SK.nf=1;if(!VR.on){m36Css(1);SK.zf=M36Z[i];H.cross.style.visibility='hidden';}input.fire=false;m36Snd('kui_lock',null,{gain:.5});}
function m36Leave(){const B=M36B;if(!B.on)return;m36Mae();if(!VR.on){m36Css(0);if(B.cz>0)P.pitch=.06;}B.on=0;B.tg=-1;SK.nf=0;SK.zf=0;if(!VR.on)H.cross.style.visibility='';if(B.rg)B.rg.visible=false;}
// 毎コマ：合っているか、たまり具合
function m36Aim(dt){const B=M36B,v=SK.v;if(!B.on)return;if(P.downed||P.downT>0||VEH.cur||G.state!=='playing'){if(v.gs<2){if(NET.guest)guestEv('sk','n');else m36Cancel(0);}m36Leave();return;}
  const i=B.tg,o=_m36a,d=_m36b;m36Ray(o,d);const s=m36Seam(i,new V3()),q=s.clone().sub(o).normalize(),a=Math.acos(clamp(q.dot(d),-1,1))*57.296;if((B.lw=(B.lw||0)-dt)<=0){B.lw=.2;B.los=m36Los(o,i)?1:0;}
  const ok=a<m36Tol(i)*.92&&B.los&&m36Alive(i)?1:0;if(ok&&!B.ok&&v.gs<3)m36Snd('kui_pip',null,{gain:.35,rate:1.2});B.ok=ok;
  if(v.gs===1){if(ok){B.lk=Math.min(M36C.LK,B.lk+dt);B.of=0;}else B.of+=dt;}else if(v.gs===2){const r=v.T-v.gt;if(r<4){B.ow+=dt;if(ok)B.og+=dt;}}
  if(NET.guest&&(B.gs=(B.gs||0)-dt)<=0){B.gs=.22;guestEv('sk','a',Math.round(B.lk*100),Math.round(B.of*10),Math.round(B.og*100),Math.round(B.ow*100));}
  const P_=B.iP.array,V_=B.iV.array,t=Math.tan(m36Tol(i)/57.296)/.80,pr=v.gs===1?B.lk/M36C.LK:v.gs===2?1-clamp((v.T-v.gt)/v.T,0,1):1;P_.set([s.x,s.y,s.z,t],0);V_.set([pr,ok,v.gs>2?.35:1,0],0);_m36c.copy(o).addScaledVector(d,1500);if(!VR.on)_m36c.copy(camera.position).addScaledVector(d,1500);P_.set([_m36c.x,_m36c.y,_m36c.z,t*.17],4);V_.set([-1,ok,v.gs>2?.5:1,0],4);B.iP.needsUpdate=B.iV.needsUpdate=true;B.rg.material.uniforms.uH.value.copy(camera.position);B.rg.visible=!(v.gs===3&&v.gt>.7);
  // 照らしている間の、細かい音
  if(v.gs<3&&ok&&(B.pt=(B.pt||0)-dt)<=0){B.pt=v.gs===2?.25:.5-.3*B.lk/M36C.LK;m36Snd('kui_pip',null,{gain:.13,rate:v.gs===2?1.5:1});}}
// 頭の上の、あいている高さ（見届けるカメラが、橋やひさしにもぐらないように）
function m36Ten(){const o=_m36c.set(P.pos.x,P.pos.y+1.7,P.pos.z),d=_m36d.set(0,1,0);let h=14;for(const b of bNear(o.x,o.z,1.2)){if(b.state!==0)continue;const t=rayBox(o,d,b);if(t>=0&&t<h)h=t;}for(const q of SLABS)if(q.y0>o.y&&o.x>q.minX-1&&o.x<q.maxX+1&&o.z>q.minZ-1&&o.z<q.maxZ+1)h=Math.min(h,q.y0-o.y);return clamp(h-1.5,0,12);}
// 見届け終わったか。一本目は、倒れきって土ぼこりが立つまで（倒れ始める時刻は、端末の計算の速さで 1〜2 秒ちがう）。外れたときは、早く次をねらえるようにする
function m36Mita(q){const v=SK.v,K=M36B.K,g=v.gt-q;return v.dn>>Math.max(0,v.tg)&1?v.tg?g>8.5:g>6&&(!K||!K.st||K.t>7.1||g>12):g>3;}
// のぞいている先に立った隊員は、その間だけ描かない（照準が、背中でふさがれる）
function m36Mae(f){const L=M36B.hd||(M36B.hd=[]);for(const n of L)n.m.root.visible=true;L.length=0;if(!f)return;const c=camera.position;for(const n of npcs){if(!n.alive||!n.m||!n.m.root.visible)continue;const x=n.pos.x-c.x,y=n.pos.y+1-c.y,z=n.pos.z-c.z,a=x*f.x+y*f.y+z*f.z;if(a>-.6&&a<11&&x*x+y*y+z*z-a*a<4+a*a*.05){n.m.root.visible=false;L.push(n);}}}
// のぞいている間のカメラ：自分の目の高さから
function m36Cam(dt){const B=M36B;if(!SK.zf||VR.on||!B.up||VEH.cur)return false;const f=aimDir(_m36a),v=SK.v;camera.position.set(P.pos.x,P.pos.y+FP.eye+.02,P.pos.z);let z=SK.zf;
  if(v.gs===3&&v.tg===0&&B.K&&B.K.st){if(!B.cz)B.ch=m36Ten();B.cz=Math.min(1,B.cz+dt/1.3);const e=nuS(0,1,B.cz),t=clamp(B.K.t/5.2,0,1);camera.position.y+=B.ch*e;const k=_m36c.set(M36C.K[0]+v.dx*(4+24*t),27-17*t*t,M36C.K[1]+v.dz*(4+24*t)).sub(camera.position).normalize();f.lerp(k,e).normalize();z+=(62-z)*e;P.invuln=Math.max(P.invuln,.3);}const sh=G.shake*.25;if(sh>0)camera.position.y+=rand(-sh,sh)*.2;camera.lookAt(_m36b.copy(camera.position).add(f));camOff.dist=.3;player.visible=false;if(typeof fpHold!=='undefined')fpHold.visible=false;m36Mae(f);const q=z*(camera.aspect<1?1.25:1);if(Math.abs(camera.fov-q)>.02){camera.fov+=(q-camera.fov)*Math.min(1,dt*9);camera.updateProjectionMatrix();}return true;}
// ---- 部屋を作った側が決める：照準の始まり、発射、命中、外れ
function m36Send(){const v=SK.v;hostEv('sk','d',v.gs,v.tg,v.gb,v.m,v.dn,Math.round(v.T*100),Math.round(v.dx*1000),Math.round(v.dz*1000),Math.round(v.gt*100),Math.round(v.rl*10));}
function m36Press(who,i,ex,ez){const v=SK.v,B=M36B,C=M36C;if(NET.guest||SK.end||SK.ph>3||v.m<=0||v.rl>0||v.gs===1||v.gs===2||i<0||i>4||!m36Alive(i))return;let [fx,fz,ng]=i?[...m36FarDir(i,ex,ez),0]:m36Muki(ex,ez);
  if(ng){skSay(1,{top:1});skTellAll('その向きに倒すと、バスの上に落ちる。横の通りへ回りこむ');hostEv('sk','d',0,-1,0,v.m,v.dn,0,0,0,0);if(!who)m36Leave();return;}
  Object.assign(v,{gs:1,tg:i,gb:who,gt:0,T:M36F[i],dx:fx,dz:fz});B.ga=[0,0,0,0];m36Send();if(!who)m36Enter(i);}
function m36Cancel(say){const v=SK.v;if(NET.guest||v.gs!==1)return;v.gs=0;v.tg=-1;v.gt=0;m36Send();if(say)skSay(24,{top:1});m36Leave();}
function m36Launch(){const v=SK.v;v.gs=2;v.gt=0;v.m--;v.sh++;v.rl=v.m>0?M36C.RL:0;m36Send();m36Fly();m36Drop();skSay(2,{top:1});}
// まだ言っていない話を捨てる。倒した杭の街の人の声（組 22）だけは、あとで言えるように、v.th へもどす（+10 は、その前の「倒れました」はもう言った印）
function m36Drop(){const L=[],K=radioQ.map(m=>m.key||'');for(const k of K){const a=/^cm_\d+_23_(\d)$/.exec(k);if(a)L.push(+a[1]+1+(K.some(q=>/^cm_\d+_13_/.test(q)&&q.endsWith('_'+a[1]))?0:10));}skDrop();if(L.length)SK.v.th.unshift(...L);}
function m36Hit(){const v=SK.v,B=M36B,i=v.tg;v.gs=3;v.gt=0;v.dn|=1<<i;v.n=m36Num();v.hits++;m36Send();hostEv('sk','h',i,Math.round(v.dx*1000),Math.round(v.dz*1000));m36Bomb(i,1);if(i===0){const p=[Math.round(v.dx*100),Math.round(v.dz*100),0,m36Flag()];koBreak(B.K,p);m36Drop();skSay(4,{top:1});}else{m36Fall(i,v.dx,v.dz);SK.ev.push([1.1,()=>skSay(11,{top:1})],[6.5,()=>{if(SK.v.th)SK.v.th.push(i);}]);}}
function m36Miss(){const v=SK.v;v.gs=3;v.gt=0;v.ms++;m36Send();hostEv('sk','x',v.tg);m36Bomb(v.tg,0);skSay(3,{top:1});}
const m36Num=()=>{let n=0;for(let i=0;i<5;i++)n+=SK.v.dn>>i&1;return n;};
// ---- 巡航ミサイル。照らしている人の後ろから来て、頭の上を通り、継ぎ目へ
function m36MsAt(u,o){const v=SK.v,i=v.tg,s=M36W[i]*Math.max(0,u),p=m36P(i,o),Y=m36Sy(i),a=i?Math.atan2(p.x-v.ex,p.z-v.ez):Math.atan2(v.dx,v.dz),L=Math.sin(u*.55)*Math.min(1,u*.22)*5;return o.set(p.x-Math.sin(a)*s+Math.cos(a)*L,Y+46*nuS(0,360,s),p.z-Math.cos(a)*s-Math.sin(a)*L);}
function m36Fly(){const B=M36B;m36Down();B.ms={o:planeNew('CRUISE'),u:M36F[SK.v.tg],x:0,y:-90,z:0,w:0,n:0};}
function m36Down(){const B=M36B;if(B.ms){planeOff(B.ms.o);B.ms=null;}}
function m36Missile(dt){const B=M36B,v=SK.v;if(v.gs!==2){if(B.ms)m36Down();return;}if(!B.ms)m36Fly();const m=B.ms,u=m.u=Math.max(0,v.T-v.gt),q=m36MsAt(u,_m36a),w=m36MsAt(Math.max(0,u-.03),_m36b),dx=w.x-q.x,dy=w.y-q.y,dz=w.z-q.z,l=Math.hypot(dx,dz)||1e-3;if(u>0){m.yaw=Math.atan2(dx,dz);m.pt=-Math.atan2(dy,l);}m.x=q.x;m.y=q.y;m.z=q.z;planeAt(m.o,q.x,q.y,q.z,m.yaw||0,m.pt||0,Math.sin(u*1.4)*.05,dt);
  const c=camera.position,d=Math.hypot(q.x-c.x,q.y-c.y,q.z-c.z);aLoop('m36j','jetL',1.6,.86,m,d<300?62:110);if(dt>0){const k=1/Math.max(1e-3,Math.hypot(dx,dy,dz)),s=M36W[v.tg];m.P=m.P||new V3();m.V=m.V||new V3();m.P.set(q.x-dx*k*3.6,q.y-dy*k*3.6,q.z-dz*k*3.6);m.V.set(dx*k*s,dy*k*s,dz*k*s);if(typeof RKT!=='undefined')RKT.x.push([{pos:m.P,vel:m.V,spd:s},d<400?1.25:2.6,d<400?3.2:6,.62]);}}
// 着弾。hit 0：それて、杭の先へ落ちる
function m36Bomb(i,hit){const B=M36B,v=SK.v,s=m36Seam(i,new V3());m36Down();const a=i?Math.atan2(s.x-v.ex,s.z-v.ez):Math.atan2(v.dx,v.dz);if(!hit){s.x+=Math.sin(a)*rand(30,46)+rand(-14,14);s.z+=Math.cos(a)*rand(30,46)+rand(-14,14);s.y=i?6:floorAt(s.x,s.z)+1;}
  B.fl={x:s.x,y:s.y,z:s.z,t:0};if(i===0){explode(s,hit?9:13,hit?300:420,'x');bigBoom(s,hit?15:20);if(hit)for(let k=0;k<(MOB?26:48);k++)sparks.emit(s.x,s.y,s.z,rand(-16,16),rand(-6,14),rand(-16,16),rand(.5,1.3),.8,.9,1);}else if(!hit){const d=Math.hypot(s.x-P.pos.x,s.z-P.pos.z);SK.ev.push([d/340,()=>m36Snd('kui_toi',null,{gain:clamp(1200/d,.35,.9)})]);}}
// 倒れてくる軸の下じきになった敵と人。地面に着いた瞬間に 1 回だけ
function m36Press2(){const K=M36B.K,S=K&&K.S;if(!S||!S.rec||K.st!==1)return;const H=M36B.hp||(M36B.hp=[]);for(let c=1;c<S.n;c++){const t=S.ct[c];if(H[c]||t<0||K.t<t-.03)continue;H[c]=1;const T=koPose(S,c,t),b=S.C[c].b,h=(b[3]-b[2])/2+.8,q=(x,y,z)=>{const dx=x-T[0],dy=y-T[1],dz=z-T[2],a=dx*T[6]+dy*T[7]+dz*T[8],r=Math.hypot(dx-a*T[6],dy-a*T[7],dz-a*T[8]);return Math.abs(a)<h&&r<3.6;};
    if(!NET.guest)for(const e of enemies)if(!e.dead&&q(e.pos.x,e.pos.y+1,e.pos.z))hurtEnemy(e,4000,_m36c.set(0,1,0),8,1);if(q(P.pos.x,P.pos.y+1,P.pos.z)&&P.invuln<=0){hurtPlayer(P.maxhp*.42);knockPlayer(_m36c.set(P.pos.x-T[0],0,P.pos.z-T[2]).normalize(),11,6);}}}
// ---- 避難のバス。杭が立っている間は、電気が止まって動けない。倒れると灯りが点き、外の人を乗せて、北の通りを東へ抜ける
const M36BN=8,m36BusS=k=>-82-(k>>1)*14.6-(k&1?5:0),m36BusX=k=>k&1?-48.4:-52.6;
function m36BusAt(k,s,o){const x=m36BusX(k),z0=m36BusS(k),zc=-152.5+(k&1?0:-4.2),r=6.5,L=z0-(zc+r);if(s<L){o[0]=x;o[1]=z0-s;o[2]=Math.PI;return o;}const a=(s-L)/r;if(a<1.5708){o[0]=x+r-r*Math.cos(a);o[1]=zc+r-r*Math.sin(a);o[2]=Math.PI-a;return o;}o[0]=x+r+(s-L-r*1.5708);o[1]=zc;o[2]=Math.PI/2;return o;}
function m36Bus(){const B=M36B,c=REALP.car('bus',0,1),m=B.bus=new THREE.InstancedMesh(c.geo,c.mat,M36BN);B.by=c.he[1]+.02;m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(M36BN*3).fill(1),3);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;m.matrixAutoUpdate=false;m.castShadow=m.receiveShadow=true;m.name='bus36';m.userData.vrOwn=true;m.raycast=()=>{};scene.add(m);B.bs=Array(M36BN).fill(0);B.ba=[];for(let k=0;k<M36BN;k++){const a=atShape('bus36',c.geo,.16,{y:-c.he[1]});if(a){const p=atAdd(a.put(m36BusX(k),0,m36BusS(k),Math.PI));p.r=.34;B.ba.push(p);}}m36BusPut();
  B.pp=[];if(SM.ok&&smStart()){B.sm=1;for(let i=0;i<18;i++){const q=smNew(1200+i),k=i%M36BN,s=k&1?1:-1;q.x=m36BusX(k)+s*(1.9+1.1*((i*7%5)/5));q.z=m36BusS(k)+((i*13%9)/9-.5)*7;q.x0=q.x;q.z0=q.z;q.y=0;q.yaw=(i*2.39)%6.28;q.cr=1;q.v=0;q.hide=0;q.bk=k;q.tw=.4+(i%6)*.5;B.pp.push(q);}}}
function m36BusPut(){const B=M36B,m=B.bus,o=[0,0,0];if(!m)return;for(let k=0;k<M36BN;k++){m36BusAt(k,B.bs[k],o);if(o[0]>58){m.setMatrixAt(k,_m36m.makeScale(0,0,0));continue;}_m36q.setFromAxisAngle(_m36c.set(0,1,0),o[2]);m.setMatrixAt(k,_m36m.compose(_m36d.set(o[0],B.by,o[1]),_m36q,_m36c.set(1,1,1)));}m.instanceMatrix.needsUpdate=true;}
// go：杭が倒れてからの秒
function m36BusGo(dt){const B=M36B,v=SK.v;if(!B.bus)return;const g=v.bg||0;if(g>0&&B.ba.length){for(const a of B.ba)atDel(a);B.ba=[];}if(g>10.5&&B.bs[7]<260){for(let k=0;k<M36BN;k++){const w=10.5+(3-(k>>1))*1.5+(k&1?.7:0),t=g-w;B.bs[k]=t<=0?0:t<5?.9*t*t:22.5+9*(t-5);}m36BusPut();}
  for(const q of B.pp){if(q.hide)continue;if(g<=.01){q.cr=Math.min(1,(q.cr||0)+dt);continue;}if(g<q.tw+1.6){q.cr=Math.max(0,q.cr-dt*1.4);continue;}const k=q.bk,X=m36BusX(k)+(k&1?1.5:-1.5),Z=m36BusS(k)-3.2,a=X-q.x,b=Z-q.z,d=Math.hypot(a,b);if(d<.5||g>13){q.hide=1;q.v=0;continue;}q.v+=(3.1-q.v)*Math.min(1,dt*4);q.yaw=Math.atan2(a,b);q.x+=a/d*q.v*dt;q.z+=b/d*q.v*dt;}}
// ---- 屋上
const m36Top=b=>b.top||b.h;
// 階段で上がれる屋上のうち、倒していない杭が見える所。多く見える順、近い順
function m36Yane(x,z){const o=new V3(),L=[];for(const q of VST.list){const b=q.b;if(!b||b.state!==0||m36Top(b)<22)continue;let n=0;for(const [u,w] of [[.5,.5],[.15,.5],[.85,.5]]){o.set(b.minX+(b.maxX-b.minX)*u,m36Top(b)+1.7,b.minZ+(b.maxZ-b.minZ)*w);let m=0;for(let i=1;i<5;i++)if(m36Alive(i)&&m36Los(o,i))m++;n=Math.max(n,m);}if(n)L.push([n*40-Math.hypot(q.gate.x-x,q.gate.z-z),q,b]);}L.sort((a,b)=>b[0]-a[0]);return L;}
// 人の立っている屋上のビル（階段の途中は入れない）
const m36Ue=(p,m)=>p.y>20&&bNear(p.x,p.z,3).find(b=>b.state===0&&!b.ko&&p.x>b.minX-m&&p.x<b.maxX+m&&p.z>b.minZ-m&&p.z<b.maxZ+m&&Math.abs(m36Top(b)-p.y)<4)||null;
// いま、人（自分か相方）が屋上にいて、遠くの杭が見えるか
function m36Up(t){return t&&(t!==P||!VEH.cur)&&!!m36Ue(t.pos,-.2)&&[1,2,3,4].some(i=>m36Los(_m36a.set(t.pos.x,t.pos.y+1.6,t.pos.z),i));}
// 飛ばされて倒れている間は、屋上のふちで止める（地上まで落ちると、登り直すだけで終わってしまう。自分で飛び下りるのは、前のまま）
function m36Fuchi(){const B=M36B,p=P.pos;if(P.onGround){if(B.fr%4===0)B.rf=m36Ue(p,.3);return;}
  const b=B.rf;if(!b||b.state!==0||P.downT<=0||p.y<m36Top(b)-2)return;const m=.75,x=clamp(p.x,b.minX+m,b.maxX-m),z=clamp(p.z,b.minZ+m,b.maxZ-m);if(x!==p.x){p.x=x;P.vel.x=0;}if(z!==p.z){p.z=z;P.vel.z=0;}}
// 隊員を屋上へ。人のいる屋上の、出口のそばへ
function m36Squad(b,x,z){let k=0;const H=m36Top(b);for(const n of npcs){if(!n.alive||Math.abs(n.pos.y-H)<3)continue;for(let w=0;w<40;w++){const a=w*2.4+k,r=2.6+w*.28,X=clamp(x+Math.cos(a)*r,b.minX+1.4,b.maxX-1.4),Z=clamp(z+Math.sin(a)*r,b.minZ+1.4,b.maxZ-1.4);if(Math.abs(atFloor(X,Z)-H)>1.2||Math.hypot(X-x,Z-z)<1.9)continue;n.pos.set(X,atFloor(X,Z)+.05,Z);n.vel.set(0,0,0);n.onGround=true;break;}k++;}}
// ---- 虫と機械
// 通りの交差点のうち、人から r0〜r1 の所（見えにくい、ビルの向こうを先に）
function m36Kado(r0,r1,hide){const q=P.pos,L=[],o=new V3(q.x,q.y+1.6,q.z),d=new V3();for(let i=0;i<=GN;i++)for(let j=0;j<=GN;j++){const x=ORG+PITCH*i+RW/2,z=ORG+PITCH*j+RW/2,D=Math.hypot(x-q.x,z-q.z);if(D<r0||D>r1||Math.abs(x)>186||Math.abs(z)>186||Math.hypot(x-M36C.K[0],z-M36C.K[1])<20)continue;let v=0;if(hide){d.set(x-o.x,2-o.y,z-o.z);const l=d.length();d.divideScalar(l);v=bNear((x+q.x)/2,(z+q.z)/2,l/2).some(b=>{if(b.state!==0)return false;const t=rayBox(o,d,b);return t>0&&t<l-3;})?0:1;}L.push([v+Math.random()*.5,x,z]);}L.sort((a,b)=>a[0]-b[0]);return L[0]?[L[0][1],L[0][2]]:null;}
function m36Deru(type,n,c,o){let al=0;for(const e of enemies)if(!e.dead)al++;n=Math.min(n,(MOB?50:70)-al);const q=c||m36Kado(62,124,1);if(!q)return 0;for(let i=0;i<n;i++){const a=rand(0,6.28),r=Math.sqrt(Math.random())*(n>6?8.5:6),v=clampB(new V3(q[0]+Math.cos(a)*r,0,q[1]+Math.sin(a)*r),5),e=spawnEnemy(type,v.x,v.z);e.aggro=!(o&&o.calm);if(o&&o.y&&e.def.fly){e.alt=o.y-e.floor;e.pos.y=o.y;}e.yaw=Math.atan2(P.pos.x-v.x,P.pos.z-v.z);}return n;}
// 杭の番をする虫と機械。撃たれるか、近づかれるか、ミサイルが来ると向かってくる。機械は、杭の頭のまわりを回る。虫は、交差点の道の上だけを歩き、番をしている間は壁を登らない（登ると、屋根のふちで止まって、宙に浮いて見えた）
const _m36r=[0,null,0,0];
function m36Ban(e,dt){const o=_m36r,C=M36C;o[0]=0;o[1]=null;o[2]=o[3]=0;const x=e.pos.x-C.K[0],z=e.pos.z-C.K[1],d=Math.hypot(x,z)||1;
  if(e.def.fly){const a=Math.atan2(x,z)+e.s36*.34,r=12+e.r36*9,X=Math.sin(a)*r,Z=Math.cos(a)*r,u=X-x,w=Z-z,l=Math.hypot(u,w)||1,Y=49+e.r36*9;e.alt+=clamp(Y-e.floor-e.alt,-12*dt,12*dt);o[0]=Math.min(e.spd*.8,2+l*1.1);o[2]=u/l;o[3]=w/l;o[1]=Math.atan2(u,w);return o;}
  if((e.t36-=dt)<=0){e.t36=rand(2,6);const D=e.d36=rand(10.5,24);e.g36=Math.random()<.55?(Math.round(Math.atan2(x,z)/1.5708)+(Math.random()*3|0)-1)*1.5708+rand(-1,1)*Math.asin(6.5/D):null;}if(e.g36==null){const q=Math.max(0,1-dt*8);e.vel.x*=q;e.vel.z*=q;o[1]=Math.atan2(x,z)+Math.sin(G.time*.5+e.r36*30)*.5;return o;}const X=Math.sin(e.g36)*e.d36,Z=Math.cos(e.g36)*e.d36,u=X-x,w=Z-z,l=Math.hypot(u,w);if(l<1.4){e.g36=null;return o;}o[0]=Math.min(e.spd*.42,l);o[2]=u/l;o[3]=w/l;return o;}
function m36BanSet(e){e.run=m36Ban;e.r36=Math.random();e.s36=Math.random()<.5?1:-1;e.t36=rand(0,4);e.g36=null;e.d36=14;e.aggro=false;e.alertT=0;e.nc=1;}
function m36Okoru(R,x,z){for(const e of enemies)if(!e.dead&&e.run===m36Ban&&(R==null||Math.hypot(e.pos.x-x,e.pos.z-z)<R)){e.run=null;e.nc=0;e.aggro=true;e.alertT=0;if(e.def.fly)e.alt=rand(13,22);}}
// ---- 目じるしと札
// 札が、画面の左上（体力）や右上（レーダー）の板にかかるときは 0。w：札の半分の幅（画面の点）
function m36Sumi(x,y,z,w){if(VR.on||!MOB)return 1;const q=_m36d.set(x,y,z).project(camera);if(q.z>1)return 0;const X=(q.x*.5+.5)*innerWidth,Y=(.5-q.y*.5)*innerHeight;return Y<200&&X-w<246||Y<215&&X+w>innerWidth-150?0:1;}
// 屋上へ登るビルは、爆発では こわれない（隊員のロケット弾が、階段に集まったアリを撃って、登っている途中で くずれた）。こわすのは、歩行兵器のしくみ（waves）だけ
const m36Mori=(b,d)=>{const q=d<1e8&&SK.v&&SK.v.yg>=0&&VST.list[SK.v.yg];return !!q&&q.b===b;};
function m36Goal(){const S=SK,v=S.v,B=M36B;let g=null;if((S.ph===1||S.ph===2||S.ph===3)&&v.yg>=0){const q=VST.list[v.yg];if(q&&q.b.state===0)g=Math.hypot(P.pos.x-q.gate.x,P.pos.z-q.gate.z)<4||P.pos.y>6&&P.pos.x>q.b.minX-5&&P.pos.x<q.b.maxX+5&&P.pos.z>q.b.minZ-5&&P.pos.z<q.b.maxZ+5?null:[q.gate.x,q.gate.z,'非常階段',3];}
  const k=g?g.join():'';if(B.gk===k)return;B.gk=k;if(g)skGoal(...g);else skGoal(null);}
function m36Fuda(){const S=SK,v=S.v,B=M36B,L=[];if(S.ph<4&&!S.end){const o=_m36a.set(P.pos.x,P.pos.y+1.6,P.pos.z);if((B.fw=(B.fw||0)-1)<=0){B.fw=12;for(let i=0;i<5;i++)B.see[i]=m36Alive(i)&&(i>0||S.ph===0)&&m36Los(o,i)?1:0;}
   if(B.on){const i=B.tg,s=m36Seam(i,_m36b);let t;if(v.gs===1)t=B.los?B.ok?'照準中':'継ぎ目に合わせる':'さえぎられている';else if(v.gs===2)t='着弾まで '+Math.max(0,Math.ceil(v.T-v.gt))+' 秒'+(B.ok?'':'　照らし続ける');else t=v.dn>>v.lt&1&&v.lt===i?M36T[i][1]+'の杭　命中':'外れた';const d=s.distanceTo(o),h=Math.tan(m36Tol(i)/57.296)*d*1.5;if(v.gs!==3||v.gt<1.6)L.push({x:s.x,y:s.y+h,z:s.z,t,v:v.gs===1?B.lk/M36C.LK:null,hot:v.gs===2&&!B.ok?1:0,a:1});}
   else for(let i=0;i<5;i++){if(!B.see[i])continue;const s=m36Seam(i,_m36b),d=s.distanceTo(o);const y=s.y+(i?d*(Math.abs(M36T[i][0])>1?.062:.024):5.5),f=!i||B.pk===i;L.push({x:s.x,y,z:s.z,t:f?M36T[i][2]:M36T[i][1],hot:0,a:i?m36Sumi(s.x,y,s.z,f?88:34):clamp((150-d)/20,.0,1)*(S.T>9?1:0)});}}
  SKT.L=L;}
// レーダー：杭の所の黒い丸、倒れる先の線、バスの止まっている所
function m36Radar(c,toR,x,z,R){const B=M36B,K=B.K;if(!K||K.st||SK.ph>0)return;c.save();c.beginPath();c.arc(c.canvas.width/2,c.canvas.width/2,c.canvas.width/2-6,0,7);c.clip();const C=M36C,[ux,uz,ng]=m36Muki(x,z);
  c.lineWidth=12;c.strokeStyle='rgba(255,176,40,.55)';c.beginPath();c.moveTo(...toR(C.K[0],C.K[1]-28));c.lineTo(...toR(C.K[0],C.K[1]-92));c.stroke();
  c.lineWidth=5;c.setLineDash([9,7]);c.strokeStyle=ng?'rgba(255,70,50,.95)':'rgba(215,235,255,.9)';c.beginPath();c.moveTo(...toR(C.K[0]+ux*5,C.K[1]+uz*5));c.lineTo(...toR(C.K[0]+ux*60,C.K[1]+uz*60));c.stroke();c.setLineDash([]);
  const [a,b]=toR(C.K[0],C.K[1]);c.fillStyle='#07080a';c.strokeStyle='rgba(220,240,255,.95)';c.lineWidth=3;c.beginPath();c.arc(a,b,8,0,7);c.fill();c.stroke();c.restore();}
SKD[36]={L:M36L,gm:{'0_0':'pt e','0_2':'- P','1_0':'pt e','4_0':'go P','7_0':'pt e','8_0':'pt e','14_0':'pt e','15_0':'go P','25_0':'pt e'},wave:[0,1,2,3,4],calm:false,sgBtn:1,drop:.5,
 eye(n){const B=M36B,i=SK.ph===0?0:SK.v.tg>0?SK.v.tg:n&1?1:2;m36Seam(i,_m32e.pos);return _m32e;},
 cnt(){const v=SK.v,C=M36C;if(SK.ph<2)return ['巡航ミサイル',(v.m|0)+' 発'];const s=Math.max(0,Math.ceil(this.tc()-(v.tl||0)));return ['ミサイル　閉じるまで '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0'),(v.m|0)+' 発'+(v.rl>0&&v.m>0&&(VR.on||!PHONE)?'（あと'+Math.ceil(v.rl)+'秒）':'')];},
 tc:()=>M36C.TC[Math.min(4,diffIdx)],
 pre(){smLoad();},wait:()=>!!(SM.ld&&!SM.ok&&!SM.bad),
 st:()=>({f:0,m:M36C.N,dn:0,n:0,gs:0,tg:-1,gb:0,gt:0,T:0,dx:0,dz:-1,ex:0,ez:0,sh:0,hits:0,ms:0,lt:-1,tl:0,cl:0,t0:0,go:0,wa:14,wk:0,bg:0,hand:0,yg:-1,on:0,bh:1,rb:0,fin:0,ak:0,rl:0,th:[]}),
 on(){const S=SK,B=M36B,C=M36C;S.v=this.st();Object.assign(M26,{on:true,D:this,ph:3,t:0,k:0,q:0,say:0,s0:0,ride:0,ev:[],heli:null,tr:[],je:0});Object.assign(B,{up:0,fr:0,on:0,tg:-1,ok:0,lk:0,of:0,og:0,ow:0,pk:-1,ms:null,fl:null,hp:null,gk:'x',bt:0,kn:0,rf:null,sm:0,fw:0,ga:[0,0,0,0],see:[0,0,0,0,0],nb:null,pp:[]});if(!B.K)return;for(let i=0;i<5;i++)M36T0[i]=-1;B.fd=1;smLoad();airLoad('ms');m36Ring();if(!B.sg)B.sg=skgNew(12,'m36g');m36Bus();B.up=1;
  P.pos.set(C.S[0],0,C.S[1]);P.pos.y=groundY(C.S[0],C.S[1]);P.vel.set(0,0,0);P.yaw=Math.PI;P.pitch=.12;let k=0;for(const n of npcs){n.pos.set(C.S[0]+(k&1?3.1:-3.1)*(1+(k>>1)*.55),0,C.S[1]+2.2+(k>>1)*2.6);n.pos.y=groundY(n.pos.x,n.pos.z);n.vel.set(0,0,0);n.yaw=Math.PI;k++;}
  const q=VST.list.findIndex(q=>q.b===B.b&&q.b.state===0);S.v.yg=q;m36Btn();},
 off(){m26Off();const B=M36B;m36Leave();SK.nf=0;SK.zf=0;m36Down();smHide();smStop();for(const k of ['bus','rg'])if(B[k]){scene.remove(B[k]);if(k==='rg'){B[k].geometry.dispose();B[k].material.dispose();}B[k]=null;}if(B.sg){scene.remove(B.sg.m);B.sg.m.geometry.dispose();B.sg.m.material.dispose();B.sg=null;}B.up=0;B.K=B.b=B.pm=B.gl=B.fs=B.fh=B.kem=B.nb=null;B.pp=[];B.ba=[];m36Btn();},
 go(ph,net){const S=SK,v=S.v,B=M36B;if(ph===1)skSay(7);if(ph===2){skSay(8,{top:1});if(!NET.guest){const t=m36Up(P)?P:RP&&m36Up(RP)?RP:null;const b=t&&m36Ue(t.pos,0);if(b)m36Squad(b,t.pos.x,t.pos.z);}}if(ph===4){if(!NET.guest)m36Drop();m36Leave();}},
 waves(dt){const S=SK,v=S.v,B=M36B,C=M36C;if(!B.up)return;const f=(b,t,g)=>{if(!(v.f&b)&&t){v.f|=b;g();}},D=Math.min(4,diffIdx),N=(x)=>Math.max(1,Math.round(skN(x)*C.NU[D]));
  // 始めの虫と機械：杭の番
  if(!v.go){v.go=1;const n=skN(7),m=skN(2);for(let i=0;i<n;i++){const a=i/n*6.28,r=rand(11,22),e=spawnEnemy('ant',C.K[0]+Math.sin(a)*r,C.K[1]+Math.cos(a)*r);m36BanSet(e);}for(let i=0;i<m;i++){const a=i/m*6.28,e=spawnEnemy('drone',C.K[0]+Math.sin(a)*15,C.K[1]+Math.cos(a)*15);m36BanSet(e);e.alt=50-e.floor;e.pos.y=50;}}
  const fell=B.K.st>0;if(S.ph<1)v.t0+=dt;if(S.ph>1&&S.ph<4){v.tl+=dt;v.cl=nuS(this.tc()*.35,this.tc(),v.tl);}
  if(S.ph<1)for(const t of M26.men)if((t===P||t===RP)&&Math.hypot(t.pos.x-C.K[0],t.pos.z-C.K[1])<34)m36Okoru();if(v.gs===2&&v.tg===0&&v.gt>1)m36Okoru();
  // 誘導の進み
  if(v.gs===1){v.gt+=dt;const a=v.gb?B.ga:[B.lk,B.of];if(a[0]>=C.LK-.02)m36Launch();else if(a[1]>6)m36Cancel(1);else if(v.gb&&!(NET.host&&RP))m36Cancel(0);}
  else if(v.gs===2){v.gt+=dt;if(v.gt>=v.T){const a=v.gb?[B.ga[2],B.ga[3]]:[B.og,B.ow];v.lt=v.tg;if(a[0]>=2&&m36Alive(v.tg))m36Hit();else m36Miss();}}
  else if(v.gs===3){v.gt+=dt;if(m36Mita(0)){v.gs=0;v.tg=-1;m36Send();if(!v.gb)m36Leave();}}
  // 自分の武器で倒した
  if(fell&&!(v.dn&1)){v.dn|=1;v.hand=1;v.n=m36Num();m36Send();m36Drop();skSay(4,{top:1});if(v.gs===1&&v.tg===0)m36Cancel(0);}
  if(fell){v.bg+=dt;if(v.bg<.1)m36Okoru();}
  // 段階
  if(S.ph===0){if(fell&&(B.K.t>7.3||v.bg>12))skGo(1);else if(!fell&&v.t0>360&&v.gs!==2){v.fin=2;skGo(4);}}
  else if(S.ph===1){const u=[P,RP].some(t=>t&&M26.men.includes(t)&&m36Up(t));v.up=u?(v.up||0)+dt:0;if(v.up>.7||S.t>190)skGo(2);}
  else if(S.ph<4){const left=[1,2,3,4].some(m36Alive);if(S.ph===2&&v.gs===0&&(v.sh>(v.hand?0:1)&&S.t>14||v.tl>this.tc()*.42))skGo(3);if(v.gs!==2&&v.gs!==3&&(v.tl>=this.tc()||v.m<=0||!left)||v.gs===3&&v.gt>7&&v.m<=0)skGo(4);}
  // 無線
  f(1,S.T>3.5,()=>skSay(0));f(2,S.T>24&&skQuiet()&&S.ph===0&&!fell&&v.gs===0,()=>skSay(23));f(4,fell&&(B.K.t>5.7||v.bg>10),()=>{m36Drop();skSay(v.hand&&v.m===C.N?17:5,{top:1});skSay(6);});
  if(v.th.length&&skQuiet()){const i=v.th.shift(),k=i%10;if(i<10)skSay(12,{a:k-1,b:k});skSay(22,{a:k-1,b:k});}
  f(16,(S.ph===2&&S.t>8||S.ph===3)&&v.gs===0&&skQuiet(),()=>{if(!(v.dn&6))skSay(9);});f(512,S.ph>1&&S.ph<4&&v.gs===0&&v.rl>9&&v.m>0&&skQuiet()&&!v.th.length,()=>skSay(27));f(32,S.ph>1&&S.ph<4&&v.tl>this.tc()*.35&&skQuiet(),()=>skSay(10));f(64,S.ph>1&&S.ph<4&&v.m===1&&v.gs===0&&skQuiet(),()=>skSay(13));
  f(128,S.ph===0&&!fell&&B.K.hp<B.K.hp0*.72&&v.sh===0,()=>skSay(25,{top:1}));
  // 虫。一本目は通りから、屋上では、羽のある物と、壁を登る物
  if(S.ph<4&&!v.fin&&(v.wa-=dt)<=0){let al=0,fl=0;for(const e of enemies)if(!e.dead&&!e.run){al++;if(e.def.fly)fl++;}const cap=N(S.ph>1?15:9);if(al>=cap)v.wa=3;else{const k=v.wk++;v.wa=(S.ph===0?17:S.ph===1?19:v.rl>0?8.5:14)*rand(.85,1.15); // 撃ったあと、次の弾の用意ができるまでは、群れが続けて登って来る
     if(S.ph<2)m36Deru(k%4===3?'spider':k%4===1&&S.ph===0?'drone':'ant',k%4===3?N(2):k%4===1&&S.ph===0?N(2):N(4.5));
     else{const w=k%5;if(w===0||w===3)m36Deru('wasp',N(S.ph>2?4:3.4));else if(w===1)m36Deru('ant',N(5.5),m36Kado(34,84,0));else if(w===2)m36Deru('drone',N(2.2));else m36Deru('spider',N(3),m36Kado(40,90,0));}}}
  // 歩行兵器。人のいるビルへ向かい、そばまで来ると、ビルを壊す
  if(S.ph===3){if(!v.rb&&S.t>3){v.rb=1;const n=D>2?2:1;for(let i=0;i<n;i++)m36Deru('robot',1,m36Kado(96,170,1));skSay(14,{top:1});}
   const b=this.biru();if(b){let q=0;for(const e of enemies)if(!e.dead&&e.type==='robot'&&Math.hypot(e.pos.x-clamp(e.pos.x,b.minX,b.maxX),e.pos.z-clamp(e.pos.z,b.minZ,b.maxZ))<74)q++;if(q){v.bh-=dt*q/[120,95,78,66,56][D];if((v.sk=(v.sk||0)-dt)<0){v.sk=rand(1.6,3.2)*(.4+.6*v.bh);G.shake=Math.max(G.shake,.16+.2*(1-v.bh));hostEv('sk','q5');this.yure(b);}}
     f(256,v.bh<.3,()=>skSay(15,{top:1}));if(v.bh<=0&&b.state===0){b.hp=Math.min(b.hp,1);damageBuilding(b,1e9);v.bh=1;}}}
  // 使うはずの屋上のビルがくずれた：少し待って、次の屋上へ
  if(S.ph>0&&S.ph<4&&v.yg>=0&&(!VST.list[v.yg]||VST.list[v.yg].b.state!==0)){v.yg=-1;S.ev.push([4,()=>{if(SK.D===this&&S.ph<4)this.tsugi();}]);}
  // 終わり
  if(S.ph===4&&!v.fin&&S.t>1.5){v.fin=v.n>0?1:2;}
  if(v.fin===2&&!v.ak){v.ak=1;skSay(18,{cut:1});skSay(19);S.ev.push([13,()=>{if(SK.D===this&&G.state==='playing'&&!SK.end)endGame(false);}]);}
  if(v.fin===1&&!v.ak){v.ak=1;if(v.tl>=this.tc()-.1)skSay(18,{cut:1});}
  if(v.fin===1&&v.ak===1&&S.t>2&&skQuiet()&&!v.th.length){v.ak=2;const k=clamp(v.n,1,4)-1;skSay(20,{a:k,b:k+1});skSay(21);}
  if(v.fin===1&&v.ak===2&&S.t>5&&skQuiet()){v.ak=3;skClose();}
  if((B.tr=(B.tr||0)-dt)<=0){B.tr=1;if(NET.host)hostEv('sk','r',Math.round(v.tl*10),Math.round(v.cl*100),Math.round(v.bg*10),v.yg,Math.round(v.rl*10),v.fin);}},
 // 人のいる屋上のビル
 biru(){for(const t of [P,RP])if(t&&M26.men.includes(t)&&t.pos.y>18){const b=buildings.find(b=>b.state===0&&!b.ko&&b.vt&&t.pos.x>b.minX-4&&t.pos.x<b.maxX+4&&t.pos.z>b.minZ-4&&t.pos.z<b.maxZ+4);if(b)return b;}return null;},
 yure(b){const n=MOB?3:6;for(let i=0;i<n;i++){const s=Math.random()<.5,x=s?(Math.random()<.5?b.minX:b.maxX):rand(b.minX,b.maxX),z=s?rand(b.minZ,b.maxZ):(Math.random()<.5?b.minZ:b.maxZ);addFX(SMOKE,x,m36Top(b)*rand(.5,1),z,rand(-1,1),rand(-2,.5),rand(-1,1),1.2,5,rand(1.4,2.2),'trail');}m36Snd('kui_kishi',{x:(b.minX+b.maxX)/2,y:20,z:(b.minZ+b.maxZ)/2},{gain:.7});},
 // ビルがくずれたあと：次の屋上
 tsugi(){const v=SK.v,L=m36Yane(P.pos.x,P.pos.z);if(L.length){v.yg=VST.list.indexOf(L[0][1]);skSay(16,{top:1});}else v.tl=Math.max(v.tl,this.tc()-4);},
 hit(e){if(e.run===m36Ban)m36Okoru(26,e.pos.x,e.pos.z);},
 boom(p,R){if(SK.ph===0)m36Okoru(R+30,p.x,p.z);},
 // 大通りの北（バスの上）へは倒さない。自分の武器で壊したときは、いちばん近い、よい向きへずらす
 par(K,x,z){if(K.ty!=='m36')return null;const a=Math.atan2(x,-z),B=M36C.BUS+.06;if(Math.abs(a)>=B)return null;const q=(a<0?-1:1)*B;return [Math.round(Math.sin(q)*100),Math.round(-Math.cos(q)*100)];},
 sing(){const B=M36B,v=SK.v;if(G.state!=='playing'||!B.up)return;const n=performance.now();if(n-(B.ck||0)<350)return;B.ck=n;const me=NET.guest?1:0;
  if(B.on){if(v.gs===1){if(NET.guest)guestEv('sk','n');else m36Cancel(0);}m36Leave();return;}if(v.gs===2&&v.gb===me){m36Enter(v.tg);B.ow=Math.min(B.ow,0);return;}
  const k=m36Can();if(k!=='ok'){if(SK.ph<4)toastSafe(k==='busy'?'相方が誘導している':k==='none'?'ミサイルは、もう無い':k==='wait'?'次のミサイルの用意ができるまで、あと '+Math.ceil(v.rl)+' 秒':k==='car'?'車両から降りて誘導する':'いまは誘導できない');return;}
  const i=m36Pick();if(i<0){toastSafe(SK.ph===0?'杭の頭の、光る継ぎ目の方を向く':SK.ph===1?'ここからは見えない。屋上へ上がる':'光っている継ぎ目の方を向く');return;}if(NET.guest)guestEv('sk','b',i,Math.round(P.pos.x*10),Math.round(P.pos.z*10));else{v.ex=P.pos.x;v.ez=P.pos.z;m36Press(0,i,P.pos.x,P.pos.z);}},
 bgm(){const S=SK;if(S.ph===1||S.ph===4||S.v.fin)return 'silence';if(S.ph===2&&S.t<26)return 'silence';let n=0;for(const e of enemies)if(!e.dead&&!e.run)n++;return n>2?(S.ph===3?'crisis':'battle'):'silence';},
 chat:k=>!!M36K[k],
 frame(dt){const B=M36B,S=SK,v=S.v,on=G.state==='playing'||G.state==='win';if(!B.up)return;B.fr++;m26SndLoad();m36SndLoad();if(!B.sm&&SM.ok&&B.bus&&smStart()){const o=B.bus;scene.remove(o);for(const a of B.ba)atDel(a);m36Bus();}
  if(dt>0&&on){if(v.rl>0&&(v.rl-=dt)<=0){v.rl=0;if(v.m>0&&S.ph<4&&!v.fin){m36Snd('kui_lock',null,{gain:.6});toastSafe('次のミサイル、用意よし（残り '+v.m+' 発）');if(!NET.guest&&skQuiet())skSay(26);}}if(NET.guest){if(v.gs)v.gt+=dt;if(S.ph>1&&S.ph<4)v.tl+=dt;if(B.K.st)v.bg+=dt;if(v.gs===3&&m36Mita(.3))m36Leave();}m36Fuchi();m36Aim(dt);m36Missile(dt);m36Press2();m36BusGo(dt);for(let i=1;i<5;i++)if(M36T0[i]>=0)M36T0[i]+=dt;if(B.fr%5===0){B.pk=B.on||m36Can()!=='ok'?-1:m36Pick();m36Btn();}m36Oto(dt);}
  else if(B.on&&G.state!=='paused')m36Leave();
  m36FarPut();{const U=B.km.uniforms.uT.value;let a=0;for(let k=0;k<4;k++){U[k]=M36T0[k+1]<90?M36T0[k+1]:-1;if(U[k]>=0&&U[k]<56)a=1;}if(VR.warm>0)a=1;B.kem.visible=!!a;}
  m36Glow(dt);if(VR.warm>0&&B.rg){B.rg.visible=true;B.iP.array.set([P.pos.x,-60,P.pos.z-5,.01],0);B.iV.array.set([.5,1,.02,0],0);B.iP.needsUpdate=true;}else if(!B.on&&B.rg)B.rg.visible=false;
  if(B.sm)smDraw(B.pp,on?dt:0);if(G.state==='playing'){m36Goal();m36Fuda();}else SKT.L=[];
  if(!B.gt&&S.T>19&&G.state==='playing'&&!B.on&&!v.sh&&!v.gs){B.gt=1;toastSafe(VR.on?'継ぎ目に銃を向けて、左スティックを押し込むと、誘導が始まる':MOB?'継ぎ目の方を向いて「誘導」を押す':'継ぎ目の方を向いて G キー：誘導');}},
 gev(k,a){const v=SK.v,B=M36B;if(k==='b'){const x=a[1]/10,z=a[2]/10;if(!Number.isFinite(x+z))return;if(v.gs!==1&&v.gs!==2){v.ex=x;v.ez=z;}m36Press(1,a[0]|0,x,z);}else if(k==='a'&&v.gb)B.ga=[clamp(a[0]/100,0,M36C.LK),clamp(a[1]/10,0,60),clamp(a[2]/100,0,9),clamp(a[3]/100,0,9)];else if(k==='n'&&v.gb&&v.gs===1)m36Cancel(0);},
 ev(k,a){const v=SK.v,B=M36B;if(k==='d'){const g=v.gs;Object.assign(v,{gs:a[0]|0,tg:a[1]|0,gb:a[2]|0,m:a[3]|0,dn:a[4]|0,T:a[5]/100,dx:a[6]/1000,dz:a[7]/1000,gt:a[8]/100,rl:(a[9]||0)/10});v.n=m36Num();if(v.gb===1&&v.gs===1&&!B.on&&g!==1){v.ex=P.pos.x;v.ez=P.pos.z;m36Enter(v.tg);}else if(v.gs===1&&!v.gb&&RP){v.ex=RP.pos.x;v.ez=RP.pos.z;}if(v.gs===0||v.gb!==1&&v.gs<3)m36Leave();if(v.gs===2&&g!==2)m36Fly();}
  else if(k==='h'){const i=a[0]|0;v.lt=i;v.dx=a[1]/1000;v.dz=a[2]/1000;m36Bomb(i,1);if(i)m36Fall(i,v.dx,v.dz);}else if(k==='x'){v.lt=a[0]|0;m36Bomb(a[0]|0,0);}else if(k==='r'){v.tl=a[0]/10;v.cl=a[1]/100;if(Math.abs(v.bg-a[2]/10)>1)v.bg=a[2]/10;v.yg=a[3]|0;if(Math.abs(v.rl-(a[4]||0)/10)>1)v.rl=(a[4]||0)/10;v.fin=a[5]|0;}else if(k==='q5'){const b=this.biru();if(b)this.yure(b);G.shake=Math.max(G.shake,.18);}},
 save(){return {ru:enemies.filter(e=>!e.dead).map(e=>e.run===m36Ban?1:0)};},
 load(R,nt){const S=SK,B=M36B,v=S.v=Object.assign(this.st(),S.v&&typeof S.v==='object'?S.v:{});if(!B.up)return;v.go=1;m36Leave();m36Down();if(v.gs===2&&!nt){v.m=Math.min(M36C.N,v.m+1);v.rl=0;}if(!nt||v.gs!==2){if(v.gs<2||!nt){v.gs=0;v.tg=-1;}}for(let i=1;i<5;i++){M36T0[i]=-1;if(v.dn>>i&1)m36Fall(i,...m36FarDir(i,M36C.B[0],M36C.B[1]),1);}B.fd=1;B.gk='x';for(const q of B.pp){q.x=q.x0;q.z=q.z0;q.v=0;q.hide=v.bg>q.tw+3.4?1:0;q.cr=v.bg>.01?0:1;}
  if(!NET.guest&&Array.isArray(R.ru)){const E=enemies.filter(e=>!e.dead);R.ru.forEach((q,i)=>{if(q&&E[i])m36BanSet(E[i]);});}
  if(!Array.isArray(v.th))v.th=[];if(v.fin===1&&v.ak>2&&!nt)S.ev.push([4,()=>{if(SK.D===this&&G.state==='playing'&&!SK.end)skClose();}]);if(v.fin===2&&!nt)S.ev.push([3,()=>{if(SK.D===this&&G.state==='playing')endGame(false);}]);m36Btn();}};
// ---- 音
const M36SN={ld:0};
function m36SndLoad(){if(M36SN.ld||!AC)return;M36SN.ld=1;nuSnd(()=>M36SN.ld=0);fetch('fp/nu/snd36.bin').then(r=>{if(!r.ok)throw new Error('snd36');return r.arrayBuffer();}).then(b=>armUnpack(b,(k,q,L)=>{SFX.buf['a_'+k]=q;SFX.off['a_'+k]=0;if(L)ARM.lp[k]=L;})).catch(e=>{M36SN.ld=0;console.warn('音36',e);});}
function m36Snd(k,p,o){if(!SFX.buf['a_nu_'+k])return;if(p)aPlayAt('nu_'+k,p,Object.assign({gain:1,ref:40},o));else playS('a_nu_'+k,o||{});}
function m36Oto(dt){const B=M36B,c=VR.on?camera.position:P.pos;if(B.K&&!B.K.st){const d=Math.hypot(c.x-M36C.K[0],c.z-M36C.K[1]);if(d<130)aLoop('m36u','nu_kuiL',.55/(1+d/38),1,_m36c.set(M36C.K[0],12,M36C.K[1]),30);}{const g=SK.v.bg||0;if(g>8.2&&B.bs&&B.bs[7]<255){const n=B.kn|0;if(n<8&&g>8.3+n*.32){B.kn=n+1;if(g<14)m36Snd('kakaru',_m36c.set(m36BusX(n),1,m36BusS(n)),{gain:.8,ref:26});}if(g>10.4){const o=m36BusAt(3,Math.max(B.bs[3],B.bs[0]),[0,0,0]);aLoop('m36b','nu_busL',.9*Math.min(1,(g-10.4)*.6),1+.28*Math.min(1,Math.max(0,g-11)/5),_m36c.set(o[0],1,o[1]),30);}}}if(SK.ph>1&&P.pos.y>24)aLoop('m36k','nu_kazeL',.42,1,_m36c.set(c.x+9,c.y+3,c.z-7),30);}
// 鳴らしてよい隊員の声（ほかの軽口は出さない）
const M36K={bigboom:1,down:1,revive:1,hurt:1,veh:1,save:1,low:1};
