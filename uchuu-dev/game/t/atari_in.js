// 当たり判定と見た目のずれを測る（ページの中で動く側。使い方は atari.mjs）
(CF=>{const T0=performance.now(),CELL=CF.cell||.2,LO=-.4,SL=.1,V=(x,y,z)=>new V3(x,y,z);
  for(const e of enemies)e.pos.y=-500;P.invuln=1e9;
  // 範囲
  const bb=[1e9,-1e9,1e9,-1e9],pp=V(0,0,0);for(let x=-420;x<=420;x+=2)for(let z=-420;z<=420;z+=2){pp.set(x,0,z);if(!outB(pp,0)){bb[0]=Math.min(bb[0],x-2);bb[1]=Math.max(bb[1],x+2);bb[2]=Math.min(bb[2],z-2);bb[3]=Math.max(bb[3],z+2);}}
  if(CF.box){bb[0]=CF.box[0];bb[1]=CF.box[1];bb[2]=CF.box[2];bb[3]=CF.box[3];}
  const NX=Math.ceil((bb[1]-bb[0])/CELL),NZ=Math.ceil((bb[3]-bb[2])/CELL),N=NX*NZ,GY=new Float32Array(N).fill(NaN),MASK=new Int32Array(N),SRC=new Uint16Array(N*8),names=['?'],nid=new Map();
  // 上のほうの床（非常階段で登れる屋上など）を調べるときは、地面のかわりに、その高さを使う
  const base=CF.level==='roof'?(()=>{const G=new Map();for(const b of buildings)if(b.state===0&&b.vst)G.set(b,1);return (x,z)=>{for(const b of bNear(x,z,.5))if(b.state===0&&x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ&&(b.stair||b.st||b.vst))return b.top;return -999;};})():groundY;
  const gy=(i,k)=>{const q=k*NX+i;let g=GY[q];if(g!==g)g=GY[q]=base(bb[0]+(i+.5)*CELL,bb[2]+(k+.5)*CELL);return g;};
  const sid=n=>{let i=nid.get(n);if(i===undefined){i=names.length;names.push(n);nid.set(n,i);}return i;};
  const nmat=q=>{if(!q)return'-';for(const k in REALB.mats)if(REALB.mats[k]===q)return k;for(const k in REALB.mats.MW)if(REALB.mats.MW[k]===q)return 'MW.'+k;for(const k in REALB.mats)if(Array.isArray(REALB.mats[k])&&REALB.mats[k].includes(q))return k;
    if(typeof RUM!=='undefined'&&q===RUM)return'がれき';if(q===REALP.M)return'REALP';return q===SGM?'看板':q===VST.mat||q===VST.rail||q===VST.sign?'階段':q===bridgeMat?'歩道橋':q.name||(q.type.replace('Material','')+(q.color?'#'+q.color.getHexString():'')+(q.map?'+絵':''));};
  const isLeaf=m=>m&&(TREEX.leafMats.includes(m)||(m.alphaTest>0&&m!==REALP.M&&!/fence|網/.test(m.name||'')));
  if(typeof atPhys==='function'){AT.t=0;atPhys(0);vwPropPos();} // 止まっている車やかけらの地図を作る。VR の、物の場所の控えも新しくする
  // 形を集める
  worldGroup.updateMatrixWorld(true);const src=[],skip=new Map();
  const vis=(o,top)=>{let q=o;while(q&&q!==top){if(!q.visible)return false;q=q.parent;}return true;};
  const lodSkip=o=>{for(let q=o;q&&q!==worldGroup;q=q.parent)if(q.parent&&q.parent.isLOD&&q.parent.levels.length>1&&q.parent.levels[0].object!==q)return true;return false;};
  worldGroup.traverse(o=>{if(!o.isMesh||o===groundMesh||!vis(o,worldGroup)||lodSkip(o))return;const p=o.geometry.attributes.position;if(!p||!p.array&&!p.data)return;src.push({o,geometry:o.geometry,material:o.material,n:''});});
  for(const S of TWS.L)src.push({tw:S,geometry:S.hi,material:S.mat,n:S.name||'TW'});
  for(const p of props){p.mesh.updateMatrixWorld(true);p.mesh.traverse(o=>{if(o.isMesh&&o.geometry.attributes.position&&(o.geometry.attributes.position.array||o.geometry.attributes.position.data))src.push({o,geometry:o.geometry,material:o.material,n:'物:'+p.kind+(p.src?':'+p.src:'')});});}
  if(debrisMesh.count){scene.updateMatrixWorld();src.push({o:debrisMesh,geometry:debrisMesh.geometry,material:debrisMesh.material,n:'かけら'});if(rebarMesh.count)src.push({o:rebarMesh,geometry:rebarMesh.geometry,material:rebarMesh.material,n:'かけらの鉄筋'});}
  const M4=new THREE.Matrix4(),W=new THREE.Matrix4(),bs=new THREE.Sphere();let nt=0,ns=0;
  const mark=(x,y,z,id)=>{const i=(x-bb[0])/CELL|0,k=(z-bb[2])/CELL|0;if(i<0||k<0||i>=NX||k>=NZ)return;const q=k*NX+i,s=Math.floor((y-gy(i,k)-LO)/SL);if(s<0||s>31)return;MASK[q]|=1<<s;SRC[q*8+(s>>2)]=id;ns++;};
  const samp=(ax,ay,az,bx,by,bz,cx,cy,cz,id)=>{ // 三角形を、.09m おきの点にする
    let ab=(bx-ax)**2+(by-ay)**2+(bz-az)**2,bc=(cx-bx)**2+(cy-by)**2+(cz-bz)**2,ca=(ax-cx)**2+(ay-cy)**2+(az-cz)**2,t;
    if(bc>=ab&&bc>=ca){t=ax;ax=bx;bx=cx;cx=t;t=ay;ay=by;by=cy;cy=t;t=az;az=bz;bz=cz;cz=t;ab=bc;}else if(ca>ab&&ca>bc){t=cx;cx=bx;bx=ax;ax=t;t=cy;cy=by;by=ay;ay=t;t=cz;cz=bz;bz=az;az=t;ab=ca;}
    const L=Math.sqrt(ab);if(L<1e-6)return;const ux=(bx-ax)/L,uy=(by-ay)/L,uz=(bz-az)/L,wx=cx-ax,wy=cy-ay,wz=cz-az,d=wx*ux+wy*uy+wz*uz,h=Math.sqrt(Math.max(0,wx*wx+wy*wy+wz*wz-d*d)),nh=Math.ceil(h/.09);
    for(let r=0;r<=nh;r++){const v=nh?r/nh:0,x0=ax+(cx-ax)*v,y0=ay+(cy-ay)*v,z0=az+(cz-az)*v,x1=bx+(cx-bx)*v,y1=by+(cy-by)*v,z1=bz+(cz-bz)*v,l=L*(1-v),n=Math.ceil(l/.09);for(let e=0;e<=n;e++){const u=n?e/n:0;mark(x0+(x1-x0)*u,y0+(y1-y0)*u,z0+(z1-z0)*u,id);}}};
  const PB=[],tri=(ax,ay,az,bx,by,bz,cx,cy,cz,id)=>{const mxy=Math.max(ay,by,cy),mny=Math.min(ay,by,cy);
    const x0=Math.min(ax,bx,cx),x1=Math.max(ax,bx,cx),z0=Math.min(az,bz,cz),z1=Math.max(az,bz,cz);if(x1<bb[0]||x0>bb[1]||z1<bb[2]||z0>bb[3])return;
    const ga=base(ax,az),gb=base(bx,bz),gc=base(cx,cz),g0=Math.min(ga,gb,gc),g1=Math.max(ga,gb,gc);if(mxy<g0+LO||mny>g1+LO+3.2+(TERR.on||CAVE?2:0))return;
    if(ay-ga<.1&&by-gb<.1&&cy-gc<.1)return; // 地面に置いた板
    nt++;const lo=g0+LO-(TERR.on||CAVE?1.5:0),hi=g1+LO+3.2+(TERR.on||CAVE?1.5:0);if(mny>=lo&&mxy<=hi){samp(ax,ay,az,bx,by,bz,cx,cy,cz,id);return;}
    let P_=[[ax,ay,az],[bx,by,bz],[cx,cy,cz]];for(const [s,h] of [[1,lo],[-1,hi]]){const O=[];for(let i=0;i<P_.length;i++){const a=P_[i],b=P_[(i+1)%P_.length],da=(a[1]-h)*s,db=(b[1]-h)*s;if(da>=0)O.push(a);if(da>=0!==db>=0){const t=da/(da-db);O.push([a[0]+(b[0]-a[0])*t,h,a[2]+(b[2]-a[2])*t]);}}P_=O;if(P_.length<3)return;}
    for(let i=2;i<P_.length;i++)samp(...P_[0],...P_[i-1],...P_[i],id);};
  let vb=new Float32Array(3*65536);const gmax=TERR.on||CAVE?60:4;
  for(const s of src){const g=s.geometry,p=g.attributes.position,ix=g.index;if(!g.boundingSphere)g.computeBoundingSphere();const n=s.tw?s.tw.n:s.o.isInstancedMesh?s.o.count:1,ms=[].concat(s.material),G=g.groups.length&&Array.isArray(s.material)?g.groups:[{start:0,count:1e9,materialIndex:0}];
    const gi=G.map(q=>{const m=ms[q.materialIndex||0];let nm=(s.n?s.n+'/':'')+nmat(m);if(!s.n&&s.o&&s.o.isInstancedMesh)nm+='×'+s.o.count;if(!m||m.visible===false)return 0;let why='';if(isLeaf(m))why='葉';else if(m.transparent&&m.opacity<.999)why='すける';else if(m.transparent&&m.depthWrite===false)why='すける絵';else if(m.isShaderMaterial||m.isLineBasicMaterial)why='特別';else if(CF.skip&&new RegExp(CF.skip).test(nm))why='指定';if(why){const k=why+' '+nm;skip.set(k,(skip.get(k)||0)+1);return 0;}return sid(nm);});
    if(!gi.some(Boolean))continue;const nv=p.count;if(vb.length<nv*3)vb=new Float32Array(nv*3);const dr=g.drawRange;
    for(let q=0;q<n;q++){if(s.tw){if(s.tw.B[q*4+3]<=0)continue;W.fromArray(s.tw.M,q*16);}else if(s.o.isInstancedMesh){s.o.getMatrixAt(q,M4);W.multiplyMatrices(s.o.matrixWorld,M4);}else W.copy(s.o.matrixWorld);
      bs.copy(g.boundingSphere).applyMatrix4(W);if(bs.center.x+bs.radius<bb[0]||bs.center.x-bs.radius>bb[1]||bs.center.z+bs.radius<bb[2]||bs.center.z-bs.radius>bb[3])continue;if(CF.level!=='roof'&&(bs.center.y-bs.radius>gmax||bs.center.y+bs.radius<-30))continue;
      const e=W.elements;if(p.isInterleavedBufferAttribute||p.normalized||!(p.array instanceof Float32Array)){for(let i=0;i<nv;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);vb[i*3]=e[0]*x+e[4]*y+e[8]*z+e[12];vb[i*3+1]=e[1]*x+e[5]*y+e[9]*z+e[13];vb[i*3+2]=e[2]*x+e[6]*y+e[10]*z+e[14];}}
      else{const a=p.array;for(let i=0,j=0;i<nv;i++,j+=3){const x=a[j],y=a[j+1],z=a[j+2];vb[j]=e[0]*x+e[4]*y+e[8]*z+e[12];vb[j+1]=e[1]*x+e[5]*y+e[9]*z+e[13];vb[j+2]=e[2]*x+e[6]*y+e[10]*z+e[14];}}
      G.forEach((q,c)=>{const id=gi[c];if(!id)return;const tot=ix?ix.count:nv,b=Math.max(q.start,dr.start),z=Math.min(q.start+q.count,tot,dr.start+dr.count);for(let k=b;k+2<z;k+=3){const A=(ix?ix.array[k]:k)*3,B=(ix?ix.array[k+1]:k+1)*3,C=(ix?ix.array[k+2]:k+2)*3;tri(vb[A],vb[A+1],vb[A+2],vb[B],vb[B+1],vb[B+2],vb[C],vb[C+1],vb[C+2],id);}});}}
  const T1=performance.now();
  if(CF.list){const C=new Map(),A=new Map();for(let q=0;q<N;q++){const m=MASK[q];if(!m)continue;for(let g=1;g<8;g++)if(m>>>(g*4)&15&(g===1?12:15)){const n=names[SRC[q*8+g]];if(g<=5)C.set(n,(C.get(n)||0)+1);else A.set(n,(A.get(n)||0)+1);}}
    const I=new Map();for(const s of src){const ms=[].concat(s.material),g=s.geometry,n=s.tw?s.tw.n:s.o.isInstancedMesh?s.o.count:1;for(const m of new Set(ms)){if(!m)continue;let nm=(s.n?s.n+'/':'')+nmat(m);if(!s.n&&s.o&&s.o.isInstancedMesh)nm+='×'+s.o.count;let r=I.get(nm);if(!r)I.set(nm,r={k:0,n:0,t:0,R:0,par:new Set()});r.k++;r.n+=n;r.t+=(g.index?g.index.count:g.attributes.position.count)/3;r.R=Math.max(r.R,g.boundingSphere?g.boundingSphere.radius:0);if(s.o)r.par.add(s.o.parent===worldGroup?'W':s.o.parent&&s.o.parent.parent===worldGroup?'W1':buildings.some(b=>b.mesh===s.o.parent||b.rb===s.o||b.rb===s.o.parent)?'B':'?');}}
    return JSON.stringify([...I].map(([n,r])=>[n,r.k,r.n,Math.round(r.t),+r.R.toFixed(1),[...r.par].join(''),C.get(n)||0,A.get(n)||0]).sort((a,b)=>b[6]+b[7]-a[6]-a[7]));}
  // ---- 体を置いてみる
  const st=CF.step||.4,W_=Math.floor((bb[1]-bb[0])/st),H_=Math.floor((bb[3]-bb[2])/st),IMG=new Uint8Array(W_*H_),res={body:new Map(),foot:new Map(),air:new Map(),wall:new Map()},cnt={all:0,free:0,block:0};
  const add=(m,n,x,z,y,d)=>{let r=m.get(n);if(!r)m.set(n,r={n:0,ex:[]});r.n++;const e=r.ex;if(e.length<400)e.push([x,z,y,d]);else if(Math.random()<.02)e[Math.random()*400|0]=[x,z,y,d];};
  const bits=(a,b)=>{const s0=Math.max(0,Math.round((a-LO)/SL)),s1=Math.min(31,Math.round((b-LO)/SL)-1);let m=0;for(let s=s0;s<=s1;s++)m|=1<<s;return m;};
  const pos=V(0,0,0),who={};
  const settle=(x,y,z)=>{ // 自分と同じ順番で押し出す。何が押したかも残す
    pos.set(x,y,z);who.n='';let fl=-1e9;for(let it=0;it<3;it++){const X=pos.x,Z=pos.z;let a=pos.x,b=pos.z;const w=n=>{if(Math.abs(pos.x-a)+Math.abs(pos.z-b)>.02&&!who.n)who.n=n;a=pos.x;b=pos.z;};
      if(VST.list.length)vstWalls(pos,.55);w('階段');const c=collide(pos,VST.on?.36:.55,.3);w(c.hit?'建物:'+(c.hit.kd||c.hit.ty||(c.hit.obj?'物':c.hit.insts?'家':c.hit.vt||'箱')):'橋');collideBk(pos,.55);w('街の物');vkWalls(pos,.42);w('車両');const f=pushFromProps(pos,.55,1.5);w('動く物');fl=Math.max(c.floor,f);if(typeof atMan==='function'){fl=Math.max(fl,atMan(pos,groundY(pos.x,pos.z)));w('高さの地図');}clampB(pos,.5);w('地図のふち');if(Math.abs(pos.x-X)+Math.abs(pos.z-Z)<.004)break;}
    return fl;};
  const near=(i,k,R,m)=>{for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++){const u=i+a,v=k+b;if(u<0||v<0||u>=NX||v>=NZ||a*a+b*b>R*R+1)continue;const q=v*NX+u;if(MASK[q]&m)return q;}return -1;};
  // 点 (x,z) から rad の中に、高さ m の所がますの一部でもかかるか
  const near2=(x,z,rad,m)=>{const i0=Math.max(0,Math.floor((x-rad-bb[0])/CELL)),i1=Math.min(NX-1,Math.floor((x+rad-bb[0])/CELL)),k0=Math.max(0,Math.floor((z-rad-bb[2])/CELL)),k1=Math.min(NZ-1,Math.floor((z+rad-bb[2])/CELL));let b=-1,bd=rad*rad;for(let k=k0;k<=k1;k++)for(let i=i0;i<=i1;i++){if(!(MASK[k*NX+i]&m))continue;const ax=bb[0]+(i+.5)*CELL,az=bb[2]+(k+.5)*CELL,dx=ax-x,dz=az-z,d=dx*dx+dz*dz;if(d<bd){bd=d;b=k*NX+i;}}return b;};
  const nameAt=(q,m)=>{for(let s=31;s>=0;s--)if(MASK[q]&m&(1<<s))return names[SRC[q*8+(s>>2)]];return'?';};
  const FL=new Float32Array(W_*H_).fill(NaN),RCH=new Uint8Array(W_*H_),REC=[];
  for(let k=0;k<H_;k++)for(let i=0;i<W_;i++){const x=bb[0]+(i+.5)*st,z=bb[2]+(k+.5)*st;pp.set(x,0,z);if(outB(pp,-.5))continue;const ci=(x-bb[0])/CELL|0,ck=(z-bb[2])/CELL|0,g=gy(ci,ck);if(g<-900)continue;cnt.all++;
    // 1 地面から
    let y=g,seen=false;for(const up of CF.level==='roof'?[0]:[0,1.9]){const fl=settle(x,g+up,z),mv=Math.hypot(pos.x-x,pos.z-z);
      if(mv>.05){if(!up){cnt.block++;if(!IMG[k*W_+i])IMG[k*W_+i]=1;if(mv>.12&&mv<.54&&near2(x,z,.8,bits(.3,1.75))<0){REC.push([res.wall,who.n,x,z,g,mv,k*W_+i]);IMG[k*W_+i]=4;}}continue;}
      let f=Math.max(fl,CF.level==='roof'?g:-1e9);if(up&&f<=y+.05)continue; // 同じ床
      if(up){f=Math.max(f,settle(x,f,z));if(Math.hypot(pos.x-x,pos.z-z)>.05)continue;} // 上から下りて、その高さに立ったとき、横の物に押されるなら、そこには立てない
      if(!up){cnt.free++;FL[k*W_+i]=f;}y=f;const h=f-g;if(h>2.2)continue;
      const mb=bits(h+.45,Math.min(2.7,h+1.5)),qb=near2(x,z,CF.rad||.24,mb);if(qb>=0){REC.push([res.body,nameAt(qb,mb),x,z,f,h,k*W_+i]);IMG[k*W_+i]=up?6:2;continue;}
      const mf=bits(h+.13,h+.45),qf=ck*NX+ci;if(MASK[qf]&mf){let t=0;for(let s=31;s>=0;s--)if(MASK[qf]&mf&(1<<s)){t=(s+1)*SL+LO-h;break;}REC.push([res.foot,nameAt(qf,mf),x,z,f,t,k*W_+i]);if(IMG[k*W_+i]!==2)IMG[k*W_+i]=up?7:3;continue;}
      if(h>.15){const ma=bits(h-.25,h+.12);if(near2(x,z,.28,ma)<0){REC.push([res.air,'高さ'+(Math.round(h*5)/5).toFixed(1),x,z,f,h,k*W_+i]);IMG[k*W_+i]=5;}}}}
  {const Q=new Int32Array(W_*H_);let a=0,b=0;const go=q=>{if(!RCH[q]&&FL[q]===FL[q]){RCH[q]=1;Q[b++]=q;}};const sp=CF.spawn||[SPAWN.x,SPAWN.z],si=(sp[0]-bb[0])/st|0,sk=(sp[1]-bb[2])/st|0;for(let d=0;d<30&&!b;d++)for(let v=-d;v<=d;v++)for(let u=-d;u<=d;u++)if(si+u>=0&&si+u<W_&&sk+v>=0&&sk+v<H_&&!b)go((sk+v)*W_+si+u);if(!b){for(let i=0;i<W_;i++){go(i);go((H_-1)*W_+i);}for(let k=0;k<H_;k++){go(k*W_);go(k*W_+W_-1);}} // BOX が出発地点から遠いときは、ふちから
    while(a<b){const q=Q[a++],i=q%W_,f=FL[q];for(const n of [i?q-1:-1,i<W_-1?q+1:-1,q-W_,q+W_])if(n>=0&&n<RCH.length&&!RCH[n]&&FL[n]-f<1.95)go(n);}cnt.reach=b;}
  const ok=q=>{if(RCH[q])return true;const i=q%W_,k=q/W_|0;for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++){const a=i+u,b=k+v;if(a>=0&&b>=0&&a<W_&&b<H_&&RCH[b*W_+a])return true;}return false;};
  const edge=(x,z)=>{let d=1e9;for(const b of bNear(x,z,3))if(b.state===0){const u=Math.max(b.minX-x,x-b.maxX),v=Math.max(b.minZ-z,z-b.maxZ),e=u>0&&v>0?Math.hypot(u,v):Math.max(u,v);d=Math.min(d,e);}return d;};
  let far=0;for(const r of REC){if(!ok(r[6])){far++;IMG[r[6]]=8;continue;}const e=r[0]===res.wall?9:edge(r[2],r[3]);add(r[0],r[1]+(e<2.5?' [建物から'+(e<.6?'.6':e<1.2?'1.2':'2.5')+'m以内]':''),r[2],r[3],r[4],r[5]);}cnt.far=far;
  const T2=performance.now(),out={map:MAPTYPE,bb,W:W_,H:H_,st,cnt,ms:[T1-T0,T2-T1].map(Math.round),tris:nt,pts:ns,src:src.length,skip:[...skip].sort((a,b)=>b[1]-a[1]).slice(0,40)};
  for(const k in res)out[k]=[...res[k]].map(([n,r])=>({n,m2:+(r.n*st*st).toFixed(1),ex:r.ex.sort(()=>Math.random()-.5).slice(0,CF.ex||3).map(e=>e.map(v=>+v.toFixed(2)))})).sort((a,b)=>b.m2-a.m2);
  if(CF.pts){out.pt=REC.filter(r=>ok(r[6])&&r[1].includes(CF.pts)).map(r=>{let L='';if(CF.pts==='階段'){let bd=9;for(const st of VST.list){const p=st.p,s=(p.ax==='x'?r[3]:r[2])-p.s,t=((p.ax==='x'?r[2]:r[3])-p.wall)*p.sg,d=Math.max(0,-s,s-ST_S)+Math.max(0,-t,t-ST_T);if(d<bd){bd=d;L=(p.flip?'逆 ':'順 ')+s.toFixed(2)+' '+t.toFixed(2);}}}return [r[0]===res.body?'体':r[0]===res.foot?'足':r[0]===res.air?'浮':'壁',+r[2].toFixed(2),+r[3].toFixed(2),+r[5].toFixed(2),L];});}
  if(CF.img){let s='';for(let i=0;i<IMG.length;i+=8192)s+=String.fromCharCode.apply(null,IMG.subarray(i,i+8192));out.img=btoa(s);}
  return JSON.stringify(out);})
