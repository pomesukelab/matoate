// ================= スマホと PC の、足もとの地面 =================
// 地面の絵は 56m 四方で 1 枚なので、足もとではぼやけて見える。2.5m 四方の細かなもよう（骨材の粒、草の葉、舗装の板、砂利）を、下の色を見て選んで重ねる。
// 絵は fp/x/gd.webp（作り方は asset/town/ground.py）。4 枚を 1 枚の RGBA に詰めるので、読むのは 1 回だけ。Quest は vwGround が同じ役目をする
const GDS={t:null};
function gdTex(){if(GDS.t)return GDS.t;const t=GDS.t=new THREE.DataTexture(new Uint8Array([128,128,128,128]),1,1,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=Math.min(MOB?2:4,MAXANI);t.needsUpdate=true;
  const im=new Image();im.onload=()=>{try{const n=im.width>>1,[c,x]=cv(n*2,n*2);x.drawImage(im,0,0);const s=x.getImageData(0,0,n*2,n*2).data,d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let i=0;i<n;i++){const o=(y*n+i)*4,a=(y*n*2+i)*4,b=a+n*n*8;d[o]=s[a];d[o+1]=s[a+n*4];d[o+2]=s[b];d[o+3]=s[b+n*4];}cvx(c);t.image={data:d,width:n,height:n};t.needsUpdate=true;if(TXF)t.onUpdate=()=>{t.onUpdate=null;t.image={data:null,width:n,height:n};};}catch(e){}c0(im);};const c0=i=>{i.onload=i.onerror=null;cvx(i);};im.src='fp/x/gd.webp';return t;}
const GDF=`#include <map_fragment>
#ifndef VRLIT
{vec3 al=diffuseColor.rgb;vec4 dt=texture2D(gDt,vGd);float l=dot(al,vec3(.333)),g=smoothstep(.0,.022,al.g*1.02-max(al.r,al.b)+(dt.g-.5)*.016),p=PAINT,a=1.-smoothstep(.115,.16,l+(dt.r-.5)*.05),s=smoothstep(1.45,1.8,al.r/max(al.b,.004))*(1.-p);
 float r=max(a,p),d=mix(mix(PAVE,dt.a,s),dt.r,r);al*=(d*2.+(1.-d*2.)*p*.5)*mix(.86,1.,max(r,s));
 diffuseColor.rgb=mix(al,diffuseColor.g*mix(vec3(.36,.56,.17),vec3(.72,.90,.33),dt.g)*(.32+1.36*dt.g),g);}
#endif`;
// k：0 街の地面（舗装は 0.5m の板）、1 コンクリートの広場（板の目地なし）、2 砂利と土（白線なし）、3 校庭の砂（白線あり）
// 済んだ印は材質の写し（clone）に付いていかない物にする：大通りの東西の板は写しを使うので、userData に付けると写しだけ絵が出なかった
const GDW=new WeakSet();
function gdMat(m,k){if(!m||QUEST||GDW.has(m)||!m.isMeshStandardMaterial)return;GDW.add(m);const F=GDF.replace('PAVE',['dt.b','(dt.r*.5+dt.a*.5)','dt.a','(dt.r*.8+dt.a*.2)'][k|0]).replace('PAINT',k===2?'0.':'smoothstep(.42,.56,max(al.r,al.g)+(dt.r-.5)*.3)');const P0=THREE.Material.prototype,prev=m.onBeforeCompile,pk=m.customProgramCacheKey();if(m.userData.vrPlain===undefined)m.userData.vrPlain=prev===P0.onBeforeCompile;
  m.onBeforeCompile=function(sh,r){if(prev)prev.call(this,sh,r);sh.uniforms.gDt={value:gdTex()};sh.vertexShader='varying vec2 vGd;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvGd=(modelMatrix*q).xz*.4;}');
    sh.fragmentShader='uniform sampler2D gDt;varying vec2 vGd;\n'+sh.fragmentShader.replace('#include <map_fragment>',F);};
  m.customProgramCacheKey=()=>'gd'+(k|0)+'|'+pk;m.needsUpdate=true;}
// 地面や大通りは、1 枚が数百 m の三角形 2 枚だった。低い目の高さから見ると、試験の環境では足もとだけ絵の位置と奥行きの計算がつぶれ、道の上に歩道が食い込んで見えた。
// 平らな板を、左右のそろわない線で切り分ける（となり合う三角形は同じ点で切れるので、すき間はできない）
function gdCut(g,st){const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,I=g.index?g.index.array:Array.from({length:P.count},(_,i)=>i),R=mulberry32(4711);let T=[];g.computeBoundingBox();const b=g.boundingBox;
  for(let i=0;i<I.length;i+=3)T.push([0,1,2].map(k=>{const v=I[i+k];return [P.getX(v),P.getY(v),P.getZ(v),U.getX(v),U.getY(v)];}));
  for(const [a,lo,hi] of [[0,b.min.x,b.max.x],[2,b.min.z,b.max.z]]){const L=[],m=(lo+hi)/2;for(let c=lo+st*(.55+.4*R());c<hi-st*.3;c+=st*(.75+.5*R())*(Math.abs(c-m)>340?3:1))L.push(c);
    const cut=(p,q,c)=>{if(p[a]>q[a])[p,q]=[q,p];const t=(c-p[a])/(q[a]-p[a]),o=p.map((v,k)=>v+(q[k]-v)*t);o[a]=c;return o;},O=[];
    for(let p of T){for(const c of L){let l=0,r=0;for(const v of p){if(v[a]<c)l++;if(v[a]>c)r++;}if(!r)break;if(!l)continue;const A=[],B=[];for(let i=0;i<p.length;i++){const v=p[i],w=p[(i+1)%p.length];if(v[a]<=c)A.push(v);if(v[a]>=c)B.push(v);if((v[a]<c&&w[a]>c)||(v[a]>c&&w[a]<c)){const x=cut(v,w,c);A.push(x);B.push(x);}}O.push(A);p=B;}O.push(p);}T=O;}
  const V=[],W=[],J=[],K=new Map(),at=v=>{const k=v.map(x=>Math.round(x*4096)).join();let i=K.get(k);if(i===undefined){K.set(k,i=V.length/3);V.push(v[0],v[1],v[2]);W.push(v[3],v[4]);}return i;};for(const p of T)for(let i=2;i<p.length;i++)J.push(at(p[0]),at(p[i-1]),at(p[i]));
  const n=V.length/3,h=new THREE.BufferGeometry(),M=new Float32Array(n*3);for(let i=0;i<n;i++){M[i*3]=N.getX(0);M[i*3+1]=N.getY(0);M[i*3+2]=N.getZ(0);}h.setAttribute('position',new THREE.Float32BufferAttribute(V,3));h.setAttribute('normal',new THREE.BufferAttribute(M,3));h.setAttribute('uv',new THREE.Float32BufferAttribute(W,2));h.setIndex(J);return h;}
// ---- 夜・夕方・雨の、街灯と店の明かり（スマホと PC）
// 前は道の上に 11m 四方の板を重ねて明るくしていただけで、暗い道は暗いまま、壁や車には当たらなかった。1m ごとの明るさの絵（赤＝街灯、緑＝店の明かり）を 1 枚作り、
// 光の計算（lights_fragment_begin）で、地面から 8.6m までの物の全部に足す。昼は読まない。GLP.z は、日かげの道が黒くつぶれないように足す、空からの弱い光。街灯が壊れたら、その分だけ引く。VR は vlLamps が同じことをする
const GLS={E:null,S:512,R:21,K:null,P:new Map()};
function glKern(){if(GLS.K)return GLS.K;const n=GLS.R*2+1,K=GLS.K=new Float32Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const d2=(i-GLS.R)**2+(j-GLS.R)**2;K[j*n+i]=Math.pow(1+d2/49,-1.35)*Math.max(0,1-Math.sqrt(d2)/GLS.R);}return K;}
function glPut(cx,cz,k){const S=GLS.S,R=GLS.R,n=R*2+1,K=glKern(),E=GLS.E,D=GLT.image.data;for(let j=0;j<n;j++){const z=cz+j-R;if(z<0||z>=S)continue;for(let i=0;i<n;i++){const x=cx+i-R,w=K[j*n+i];if(x<0||x>=S||w===0)continue;const o=z*S+x;E[o]+=w*k;D[o*4]=Math.min(255,Math.sqrt(Math.max(0,E[o])/1.4)*255);}}}
function glOff(it){const p=GLS.P.get(it);if(!p||!GLP.w)return;GLS.P.delete(it);glPut(p[0],p[1],-1);GLT.needsUpdate=true;}
function glOn(w){GLQ.x=.5;GLP.w=0;GLS.P.clear();if(QUEST||VR.on||!w.pools||!GRIDMAP[MAPTYPE]||!BK.lamp)return false;const S=GLS.S,W=S/2;if(!GLS.E){GLS.E=new Float32Array(S*S);GLT.image={data:new Uint8Array(S*S*4),width:S,height:S};}const D=GLT.image.data;GLS.E.fill(0);D.fill(0);
  for(const it of BK.lamp.items)if(it.alive){const p=[Math.floor(it.x+Math.sin(it.yaw)*1.55+W),Math.floor(it.z+Math.cos(it.yaw)*1.55+W)];GLS.P.set(it,p);glPut(p[0],p[1],1);}
  for(const b of buildings)glShop(b);
  GLT.needsUpdate=true;const n=REALU.night.x,k=(w.night?.8:n>.4?1.3:1)*Math.PI;GLP.x=k;GLP.y=(w.night?.34:.42)*Math.PI;GLP.z=w.night?.10:n>.4?.30:.12;GLP.w=8.6;return true;}
// 店の前の明かり：間口の幅で、歩道へ 5m ほど。R：書いてよい範囲（ます。無ければ全部）
function glShop(b,R){if(!b.sp||b.state||b.ty==='shed'||b.ty==='house')return;const S=GLS.S,W=S/2,D=GLT.image.data;{const cx=(b.minX+b.maxX)/2,cz=(b.minZ+b.maxZ)/2,hw=b.w/2,hd=b.d/2;for(const [nx,nz,L,o] of [[0,1,hw,hd],[0,-1,hw,hd],[1,0,hd,hw],[-1,0,hd,hw]]){if(b.fr?(b.fr[0]!==nx||b.fr[1]!==nz):(nx&&hd*2<=14))continue;
    const A=Math.ceil(L+2);for(let u=-A;u<=A;u++)for(let v=0;v<7;v++){const x=Math.round(cx+W-.5+nx*(o+v+.5)+(nx?0:u)),z=Math.round(cz+W-.5+nz*(o+v+.5)+(nx?u:0));if(x<0||z<0||x>=S||z>=S||R&&(x<R[0]||x>R[1]||z<R[2]||z>R[3]))continue;const e=clamp((L+1.2-Math.abs(u))/2.4,0,1)*Math.pow(1-v/7,1.5),q=(z*S+x)*4+1;D[q]=Math.max(D[q],Math.sqrt(e)*255);}}}}
// 店が崩れたら、その前の道の明かりも消す（bdLeft から）。となりの店の分は書き直す
function glShopOff(b){if(!GLP.w||!b.sp)return;const S=GLS.S,W=S/2,D=GLT.image.data,R=[b.minX-8,b.maxX+8,b.minZ-8,b.maxZ+8].map(v=>clamp(Math.round(v+W),0,S-1));for(let z=R[2];z<=R[3];z++)for(let x=R[0];x<=R[1];x++)D[(z*S+x)*4+1]=0;for(const o of buildings)if(o!==b&&o.minX<b.maxX+16&&o.maxX>b.minX-16&&o.minZ<b.maxZ+16&&o.maxZ>b.minZ-16)glShop(o,R);GLT.needsUpdate=true;}
