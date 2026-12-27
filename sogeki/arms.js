// 腕と車の模型（宇宙防衛軍のために作った物を使う。手袋は SteamVR、BSD 3-Clause。m/LICENSE-glove.txt）
import * as T from './three.min.js';
const img=(u,srgb,an)=>new T.TextureLoader().loadAsync(u).then(t=>{t.flipY=false;t.anisotropy=an||4;if(srgb)t.colorSpace=T.SRGBColorSpace;return t;});
const bin=u=>fetch(u).then(r=>{if(!r.ok)throw new Error(u);return r.arrayBuffer();});
function head(buf){const n=new DataView(buf).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n)));let o=4+n;const v=h.v,P=new Int16Array(buf,o,v*4);o+=v*8;const N=new Int8Array(buf,o,v*4);o+=v*4;const X=new Int8Array(buf,o,v*4);o+=v*4;const U=new Uint16Array(buf,o,v*2);o+=v*4;
  const p=new Float32Array(v*3),q=new Float32Array(v*3);for(let i=0;i<v;i++)for(let k=0;k<3;k++){p[i*3+k]=P[i*4+k]/32767*h.s+h.c[k];q[i*3+k]=N[i*4+k]/127;}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(q,3));g.setAttribute('tangent',new T.BufferAttribute(X,4,true));g.setAttribute('uv',new T.BufferAttribute(U,2,true));return {h,o,g,v};}
// 絵：法線は rg、粗さは n の b、影は m の r、金属は m の g
function mat(c,n,m,o={}){const M=new T.MeshStandardMaterial({map:c,normalMap:n,metalnessMap:m,aoMap:m,metalness:1,roughness:1,...o.p});
  M.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=max(.12,texture2D(normalMap,vNormalMapUv).b);').replace('#include <metalnessmap_fragment>','float metalnessFactor=texture2D(metalnessMap,vMetalnessMapUv).g;')
    .replace('#include <normal_fragment_maps>',`vec2 nxy=texture2D(normalMap,vNormalMapUv).xy*2.-1.00392;${o.mir?'nxy.y=-nxy.y;':''}normal=normalize(tbn*vec3(nxy,sqrt(max(.04,1.-dot(nxy,nxy)))));`)+(o.f||'');};M.customProgramCacheKey=()=>'arm'+(o.mir?1:0);return M;}
// 指の曲げ（度）：[親指3, 人さし指4, 中指4, 薬指4, 小指4]、sp＝開き、tr＝親指の向き
const POSE={rest:{f:[[0,4,6],[0,8,10,6],[0,12,14,8],[0,16,18,10],[0,20,20,12]],sp:[0,0,0,0],tr:[0,0,0]},point:{f:[[8,16,24],[0,2,2,2],[4,64,80,44],[5,66,80,44],[8,68,76,42]],sp:[0,0,0,0],tr:[0,-10,0]},
 grip:{f:[[2,8,14],[0,16,30,14],[4,50,62,30],[5,54,60,28],[8,56,56,26]],sp:[4,0,-1,-2],tr:[0,-6,0]},trig:{f:[[2,8,14],[0,22,46,24],[4,50,62,30],[5,54,60,28],[8,56,56,26]],sp:[4,0,-1,-2],tr:[0,-6,0]},
 cup:{f:[[0,2,4],[2,26,34,16],[2,30,36,18],[2,32,36,18],[4,34,34,18]],sp:[2,0,-1,-3],tr:[0,10,0]},hook:{f:[[0,6,10],[0,28,70,48],[0,30,72,50],[0,32,70,48],[0,34,66,44]],sp:[2,0,0,-2],tr:[0,6,0]}};
const Q0=new T.Quaternion(),V=Array.from({length:10},()=>new T.Vector3()),M0=new T.Matrix4(),M1=new T.Matrix4();
class Arm{
 constructor(h,g,mt,side){const B=h.bones,b=this.b=B.map(()=>new T.Bone());this.h=h;this.side=side;B.forEach((q,i)=>{const p=q.p<0?[0,0,0]:B[q.p].x;b[i].position.set(q.x[0]-p[0],q.x[1]-p[1],q.x[2]-p[2]);if(q.p>=0)b[q.p].add(b[i]);});
  const m=this.m=new T.SkinnedMesh(g,mt);m.add(b[0]);m.bind(new T.Skeleton(b,B.map(q=>new T.Matrix4().makeTranslation(-q.x[0],-q.x[1],-q.x[2]))),new T.Matrix4());m.frustumCulled=false;m.castShadow=m.receiveShadow=true;this.g=new T.Group();this.g.add(m);this.g.scale.x=side;
  this.ax=B.map(q=>new T.Vector3(...q.a));this.cur=new Float32Array(23);this.to=new Float32Array(23);this.tq=0;this.pose('rest',null,0,1);}
 enc(p,o){let k=0;for(const f of p.f)for(const v of f)o[k++]=v;for(const v of p.sp)o[k++]=v;return o;}
 pose(a,b,t,s){const A=POSE[a];this.enc(A,this.to);if(b&&t>0){const q=this.enc(POSE[b],new Float32Array(23));for(let i=0;i<23;i++)this.to[i]+=(q[i]-this.to[i])*t;}const c=this.cur,k=Math.PI/180;for(let i=0;i<23;i++)c[i]+=(this.to[i]-c[i])*s;
  const S=(i,d,sp)=>{const q=this.b[i].quaternion;q.setFromAxisAngle(this.ax[i],d*k);if(sp)q.premultiply(Q0.setFromAxisAngle(V[9].set(1,0,0),sp*k));};
  this.tq+=(A.tr[1]-this.tq)*s;S(1,c[0]);this.b[1].quaternion.premultiply(Q0.setFromAxisAngle(V[9].set(0,1,0),this.tq*k));S(2,c[1]);S(3,c[2]);for(let f=0;f<4;f++){const j=4+f*4,o=3+f*4;S(j,c[o]);S(j+1,c[o+1],c[19+f]);S(j+2,c[o+2]);S(j+3,c[o+3]);}}
 ik(sh,pole){const g=this.g;g.updateWorldMatrix(true,true);const M=M0.copy(this.m.matrixWorld).invert(),S=V[0].copy(sh).applyMatrix4(M),L=this.h.LF,U=this.h.LU+.03;let d=S.length();const mx=L+U-.004,mn=.16;if(d>mx){S.multiplyScalar(mx/d);d=mx;}else if(d<mn){S.multiplyScalar(mn/Math.max(d,1e-4));d=mn;}
  const n=V[1].copy(S).divideScalar(d),a=(L*L-U*U+d*d)/(2*d),r=Math.sqrt(Math.max(0,L*L-a*a)),po=V[2].copy(pole).transformDirection(M);po.addScaledVector(n,-po.dot(n)).normalize();const st=V[3].set(0,0,-1);st.addScaledVector(n,-st.dot(n));po.multiplyScalar(.55).add(st);if(po.lengthSq()<1e-5)po.copy(pole);po.addScaledVector(n,-po.dot(n)).normalize();
  const E=V[4].copy(n).multiplyScalar(a).addScaledVector(po,r),f=V[5].copy(E).normalize(),u=V[6].copy(S).sub(E).normalize();
  this.b[20].quaternion.setFromUnitVectors(V[7].set(0,0,-1),f);const Z=V[7].copy(f).negate(),Y=V[8].copy(u).addScaledVector(f,-u.dot(f)),yl=Y.length();if(yl<.12)Y.addScaledVector(V[9].copy(po).negate(),.12);Y.normalize();const X=V[9].crossVectors(Y,Z).normalize();Y.crossVectors(Z,X);
  const k=this.b;k[23].position.copy(E);k[23].quaternion.setFromRotationMatrix(M1.makeBasis(X,Y,Z));k[21].quaternion.copy(k[20].quaternion).slerp(k[23].quaternion,1/3);k[22].quaternion.copy(k[20].quaternion).slerp(k[23].quaternion,2/3);k[24].quaternion.setFromAxisAngle(V[2].set(1,0,0),Math.atan2(u.dot(Y),u.dot(f))-this.h.bend);}
}
export async function loadArms(){
  const [b,c,n,m]=await Promise.all([bin('./m/arm.bin'),img('./tex/arm_c.jpg',1,8),img('./tex/arm_n.jpg'),img('./tex/arm_m.jpg')]),{h,o,g,v}=head(b);let p=o;
  g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(b,p,v*4),4));p+=v*4;g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(b,p,v*4),4,true));p+=v*4;g.setIndex(new T.BufferAttribute(new Uint16Array(b,p,h.i),1));
  return {R:new Arm(h,g,mat(c,n,m),1),L:new Arm(h,g,mat(c,n,m,{mir:1}),-1)};}
// 偵察車（止めてある車）
export async function loadTruck(lod){
  const one=async k=>{const [b,c,n,m]=await Promise.all([bin(`./m/v_${k}.bin`),img(`./m/v_${k}_c.jpg`,1,8),img(`./m/v_${k}_n.jpg`),img(`./m/v_${k}_m.jpg`)]),{h,o,g}=head(b),I=new Uint16Array(b,o,h.i),mt=mat(c,n,m,{p:{color:new T.Color(1.75,1.6,1.3)}});
    return {h,parts:h.parts.map(q=>{const s=new T.BufferGeometry();for(const a in g.attributes)s.setAttribute(a,g.attributes[a]);const l=q.l[lod];s.setIndex(new T.BufferAttribute(I.slice(l[0],l[0]+l[1]),1));return new T.Mesh(s,mt);}),id:h.parts.map(q=>q.id)};};
  const [B,W]=await Promise.all([one('SCB'),one('VHW')]),G=new T.Group();B.parts.forEach(p=>{p.castShadow=p.receiveShadow=true;G.add(p);});
  for(const z of[1.5,-1.5])for(const s of[1,-1]){const w=W.parts[0].clone();w.position.set(s*.88,.46,z);if(s<0)w.rotation.y=Math.PI;w.castShadow=true;G.add(w);}return G;}
