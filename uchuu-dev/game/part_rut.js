// ================= 車両の走った跡：履帯とタイヤ（道と地面に残る、暗い帯） =================
// 左右の帯を、車両の後ろの端が STEP 動くたびに 1 枚ずつ足す。1 つの形に輪のように書きこむので、全部の車両で描画は 1 回。古い所から消える。道の印（part_road.js、高さ .055）より上に出す
// x＝中心から帯まで、w＝帯の幅の半分、z＝付ける所（車体の後ろの車輪、m）、c＝絵の列（0 履帯、2 タイヤ。土の上では +1 の濃い列）
const VTKD={tank:{x:1.47,w:.31,z:-1.9,c:0},scout:{x:.88,w:.13,z:-1.5,c:2},apc:{x:1.17,w:.17,z:-2.02,c:2},mlrs:{x:1.02,w:.17,z:-2.68,c:2}},VTK={n:720,step:.42,len:1.28,i:0,used:0,m:null,L:new Map(),P:null,U:null,K:null};
function vtTex(){const [c,x]=cv(256,256),R=(a,b)=>a+Math.random()*(b-a);
  for(let k=0;k<4;k++){const o=k*64,g=k&1;x.save();x.beginPath();x.rect(o+7,0,50,256);x.clip();
    if(g){x.fillStyle='rgba(38,27,16,.42)';x.fillRect(o+9,0,46,256);} // 土：押されてへこんだ所
    if(k<2)for(let i=0;i<8;i++){const y=i*32;for(const s of [0,1]){x.fillStyle=g?'rgba(24,16,9,.55)':'rgba(17,15,13,.40)';x.fillRect(o+11+s*23,y+5,19,19);}} // 履板のゴム
    else for(let i=0;i<16;i++){const y=i*16;x.strokeStyle=g?'rgba(24,16,9,.60)':'rgba(17,15,13,.30)';x.lineWidth=6;for(const q of [-256,0,256]){x.beginPath();x.moveTo(o+11,y+q);x.lineTo(o+28,y+9+q);x.moveTo(o+53,y+8+q);x.lineTo(o+36,y+17+q);x.stroke();}} // タイヤの溝
    // かすれ：少しずつ消して、はっきりした模様に見えすぎないようにする
    x.globalCompositeOperation='destination-out';for(let i=0;i<90;i++){x.fillStyle=`rgba(0,0,0,${R(.05,g?.22:.40)})`;const w=R(3,16),h=R(2,12),X=o+R(4,58),Y=R(0,256);for(const q of [-256,0,256]){x.beginPath();x.ellipse(X,Y+q,w/2,h/2,R(0,3),0,7);x.fill();}}
    for(const s of [0,1])for(let i=0;i<5;i++){x.fillStyle=`rgba(0,0,0,${.55-i*.11})`;x.fillRect(s?o+56-i:o+7+i,0,1,256);}
    x.restore();}
  const t=new THREE.CanvasTexture(c);t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;t.encoding=THREE.sRGBEncoding;return t;}
function vtMake(){const n=VTK.n,g=new THREE.BufferGeometry(),I=new Uint16Array(n*6),a=(q,k)=>{const b=new THREE.BufferAttribute(q,k);b.setUsage(THREE.DynamicDrawUsage);return b;};VTK.P=new Float32Array(n*12);VTK.U=new Float32Array(n*8);VTK.K=new Float32Array(n*16);for(let i=0;i<n;i++)I.set([0,1,2,2,1,3].map(k=>k+i*4),i*6);
  g.setAttribute('position',a(VTK.P,3));g.setAttribute('uv',a(VTK.U,2));g.setAttribute('color',a(VTK.K,4));g.setIndex(new THREE.BufferAttribute(I,1));g.setDrawRange(0,0);const m=VTK.m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:vtTex(),vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-8}));m.frustumCulled=false;m.renderOrder=1;m.name='rut';scene.add(m);}
function vtOff(){if(VTF.n){VTF.a.fill(0);VTF.n=0;}VTK.i=VTK.used=0;VTK.L.clear();if(VTK.m)VTK.m.geometry.setDrawRange(0,0);}
// ---- 通った所の草と下草を倒す：50cm の升目に印を付け、草を並べ直すとき（part_grass.js、part_under.js）に見る。描く量は変わらない。止めてある車両の下も倒しておく
const VTF={a:null,n:0,t:0},vtFlat=(x,z)=>VTF.a[((z+256)*2&1023)*1024+((x+256)*2&1023)];
function vtPress(v,e,hx,hz){const h=VKD[v.kind].hw,n0=VTF.n;if(!VTF.a)VTF.a=new Uint8Array(1048576);for(let s=-h;s<=h;s+=h/4){const k=((v.pos.z-hx*s+hz*e+256)*2&1023)*1024+((v.pos.x+hz*s+hx*e+256)*2&1023);if(!VTF.a[k]){VTF.a[k]=1;VTF.n++;}}
  if(VTF.n!==n0&&v!==VEH.cur&&time-VTF.t>.4){VTF.t=time;UND.x=GSS.x=1e9;}} // 相方の車両を、立ち止まって見ているとき。自分の車両なら、カメラが動くので自然に並べ直される
// 土か舗装か：住宅地は、街区の中と細い道の両わきが芝と土。ほかの街は全部舗装、森と渓谷は全部土
function vtSoil(x,z){if(!GRIDMAP[MAPTYPE])return 1;if(MAPTYPE!=='suburb')return 0;const f=q=>{const i=Math.floor((q-ORG)/PITCH),u=q-ORG-i*PITCH;return u>=RW?1:art(i)||u>=RES.a&&u<=RES.b?0:1;};return f(x)&&f(z);}
const vtRiv=(x,z)=>MAPTYPE==='gorge'&&Math.abs(x-riverX(z))<8.8; // 渓谷の川の中
function vtPut(A,B,D,v,k){const i=VTK.i,P=VTK.P,U=VTK.U,K=VTK.K,g=VTK.m.geometry,c=D.c+vtSoil((A[0]+B[0])/2,(A[2]+B[2])/2),u0=(c*64+6)/256,u1=(c*64+58)/256,v1=v+VTK.step/VTK.len;
  P.set(A,i*12);P.set(B,i*12+6);U.set([u0,v,u1,v,u0,v1,u1,v1],i*8);const q=REALU.night.x>.9?SK.dark?.22:.45:1;for(let j=0;j<4;j++){K.fill(q,(i*4+j)*4,(i*4+j)*4+3);K[(i*4+j)*4+3]=Math.min(1,(k+(j>>1))/4);} // 付きはじめは、だんだん濃く。光の当たらない材質なので、夜は暗くする（しないと、暗い道の上で、だいだい色の線に光って見える）
  VTK.i=(i+1)%VTK.n;VTK.used=Math.max(VTK.used,i+1);g.setDrawRange(0,VTK.used*6);for(const [a,o,n] of [[g.attributes.position,i*12,12],[g.attributes.uv,i*8,8],[g.attributes.color,i*16,16]]){const r=a.updateRange;if(r.count<0){r.offset=o;r.count=n;}else{const e=Math.max(r.offset+r.count,o+n);r.offset=Math.min(r.offset,o);r.count=e-r.offset;}a.needsUpdate=true;}}
function vtTick(v){if(!VTK.m)vtMake();const D=VTKD[v.kind];if(!D||v.dead)return;const cx=v.pos.x-camera.position.x,cz=v.pos.z-camera.position.z;if(cx*cx+cz*cz>14400){VTK.L.delete(v);return;}
  let S=VTK.L.get(v);if(!S)VTK.L.set(v,S=[{},{}]);if(Math.abs(v.spd)<.05&&Math.abs(v.wy||0)<.02&&S[0].x!==undefined)return;const hx=Math.sin(v.yaw),hz=Math.cos(v.yaw),hl=VKD[v.kind].hl;
  if((UND.ok||GSS.ok)&&v.pos.y-groundY(v.pos.x,v.pos.z)<.5){if(S.x===undefined)for(let e=-hl;e<=hl;e+=.45)vtPress(v,e,hx,hz);if(S.x===undefined||Math.hypot(v.pos.x-S.x,v.pos.z-S.z)>.4){vtPress(v,v.spd<0?-hl:hl,hx,hz);S.x=v.pos.x;S.z=v.pos.z;}}
  for(let k=0;k<2;k++){const s=k?-D.x:D.x,x=v.pos.x+hz*s+hx*D.z,z=v.pos.z-hx*s+hz*D.z,q=S[k];if(q.x===undefined){q.x=x;q.z=z;q.v=q.k=0;q.e=null;continue;}
    const ax=x-q.x,az=z-q.z,d=Math.hypot(ax,az);if(d<VTK.step)continue;if(d>3||v.pos.y-groundY(x,z)>.5||vtRiv(x,z)){q.x=x;q.z=z;q.k=0;q.e=null;continue;} // 置き直したとき、高架道路の上、川の中では付けない
    const dx=ax/d,dz=az/d,E=(X,Z)=>{const nx=dz*D.w,nz=-dx*D.w;return [X+nx,groundY(X+nx,Z+nz)+.06,Z+nz,X-nx,groundY(X-nx,Z-nz)+.06,Z-nz];},B=E(x,z);
    vtPut(q.e&&q.dx*dx+q.dz*dz>.5?q.e:E(q.x,q.z),B,D,q.v,q.k++);q.v=(q.v+VTK.step/VTK.len)%1;q.x=x;q.z=z;q.dx=dx;q.dz=dz;q.e=B;}}
// ---- 走ったときの砂ぼこり（雨の日と川の中は水しぶき）と排気。スマホと PC は、日の光が当たる煙の絵を、小さく薄く、地面に乗せる（f.fi は、濃くなるまでの割合。出た直後の小さいうちは薄くして、玉に見せない）。前は、光の当たらない直径 4m の平らな玉で、道にできた茶色のしみに見えた
function vtPuff(x,g,z,vx,vz,s0,s1,life,al,c){if(VR.on&&XF.ok){const L=v=>Math.pow(v,2.1)*.8;if(RND$()<.42)xfAdd({k:1,f0:.25,x,y:g+s0*.4,z,vx,vy:(s1-s0)*.3,vz,drag:1.5,rise:.1,s0:s0*1.3,s1:s1*1.35,life:life*1.3,al:Math.min(.5,al*1.2),roll:rand(-3,3),spin:rand(-.3,.3),r:L(c[0])*.8,g:L(c[1])*.8,b:L(c[2])*.8,gy:g-.2});return;}
  addFX(SMOKE,x,g+.08+s0*.32,z,vx,(s1-s0)*.52/(1-Math.exp(-1.5*life)),vz,s0,s1,life,'veh');const f=SMOKE.list[SMOKE.list.length-1];f.kind='dust';f.al=al;f.fi=.3;f.c=c;} // 足すときの種類を 'dust' にすると、addFX が流れの計算の煙（part_fx.js の XFP）に置きかえる。車両のほこりには濃すぎて、跡がかくれる
function vtDust(x,y,z,vx,vz,k){const g=groundY(x,z);if(y-g>.5)return;const w=rainMesh.visible||vtRiv(x,z),s=vtSoil(x,z);vx+=rand(-.7,.7);vz+=rand(-.7,.7);
  if(w)vtPuff(x,g,z,vx,vz,.6*k,rand(1.2,1.8)*k,rand(.35,.6),.40,[.74,.77,.80]);else if(s)vtPuff(x,g,z,vx,vz,1.1*k,rand(2.8,4)*k,rand(1.3,2.2),.80,[.68,.58,.45]);else vtPuff(x,g,z,vx,vz,1.3*k,rand(2.6,3.6)*k,rand(.8,1.3),.12,[.70,.68,.64]);}
function vtExh(x,y,z,vx,vy,vz,r){if(VR.on&&XF.ok){if(RND$()<.45)xfAdd({k:1,f0:.42,x,y,z,vx,vy,vz,drag:1.6,rise:.6,s0:.5,s1:rand(1.5,2.2),life:rand(.7,1.1),al:.10+.10*r,roll:rand(-3,3),spin:rand(-.3,.3),r:.13,g:.125,b:.12,gy:-1e4});return;} // Quest も、前は直径 4m の黒い玉だった
  addFX(SMOKE,x,y,z,vx,vy,vz,.16,rand(.6,1),rand(.45,.8),'gun');const f=SMOKE.list[SMOKE.list.length-1];f.al=.18+.22*r;f.fi=.2;f.c=[.34,.335,.33];}
// ---- 地下道の両わきの壁。前は、壁が大通りの上まで続いていて（高さ 70cm）、車両が通れなかった。いまは、大通りが上を通る所をあける。箱の番号がずれないように、街を作り終えてから足す
function vtDip(){for(const D of DIPS){const a=D.R0-1.75,b=D.R0+RW+1.75;for(const z of [D.z0-.6,D.z1+.6]){solidBox((D.x0+a)/2,z,a-D.x0,1.2,.73,concMat(),-.03);solidBox((b+D.x1)/2,z,D.x1-b,1.2,.73,concMat(),-.03);}}}
