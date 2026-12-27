// 骨の計算（指を曲げる・腰をひねる）の、直す前と後の答えが同じか。node skchk.cjs 前の版.html index.html
const fs=require('fs'),THREE=require('/home/claude/uvr2/tv/three-vr.js'),V3=THREE.Vector3;
const load=f=>{const s=fs.readFileSync(f,'utf8'),a=s.indexOf('const wp=(o)=>new V3()'),b=s.indexOf('const GEAR_COL=',a),i=s.indexOf('    rotWorld(b.pelvis'),j=s.indexOf('    rotLite(b.pelvis'),k=i<0?j:i,tw=s.slice(k,s.indexOf('\n',k)).replace(/\}$/,'');
 return new Function('THREE','V3',s.slice(a,b)+';const _yq=new THREE.Quaternion(),_Y=new V3(0,1,0);return {curl,orientHand,ik2,twist:(sk,b)=>{'+tw+'}};')(THREE,V3);};
const A=load(process.argv[2]),B=load(process.argv[3]);let sd=7;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647*2-1;};
const bone=(p,x,y,z)=>{const b=new THREE.Bone();b.position.set(x,y,z);b.quaternion.set(R()*.3,R()*.3,R()*.3,1).normalize();p.add(b);return b;};
const make=s0=>{sd=s0;const g=new THREE.Group();g.position.set(R()*200,R()*9,R()*200);g.rotation.y=R()*3;const b={pelvis:bone(g,0,1,0)};b.spine_01=bone(b.pelvis,0,.1,0);b.spine_02=bone(b.spine_01,0,.1,0);b.spine_03=bone(b.spine_02,0,.1,0);const u=bone(b.spine_03,.2,.2,0),l=bone(u,.28,0,0),h=bone(l,.26,0,0),fi=[];
 for(let f=0;f<5;f++){const c=[];let p=h;for(let k=0;k<3;k++){p=bone(p,k?.035:.08,k?0:.01,k?0:(f-2)*.02);c.push(p);}bone(p,.02,0,0);fi.push(c);}g.updateMatrixWorld(true);return {g,b,u,l,h,fi};};
let mx=0,mw=0,n=0;for(let t=1;t<400;t++){const r=[A,B].map(F=>{const m=make(t*7919);F.twist({tw:.7*Math.sin(t)},m.b);m.g.updateMatrixWorld(true);const p=v=>new V3().setFromMatrixPosition(v.matrixWorld);F.ik2(m.u,m.l,m.h,p(m.u).add(new V3(.2,-.1,.2)),new V3(0,-1,.3));F.orientHand(m.h,m.fi,1,new V3(1,.2,.3),new V3(0,-1,.1));F.curl(m.fi,t%2?1:-1,1.3);const o=[],w=[];m.g.traverse(x=>{o.push(...x.quaternion.toArray());w.push(...x.matrixWorld.elements);});return [o,w];});
 r[0][0].forEach((v,i)=>{mx=Math.max(mx,Math.abs(v-r[1][0][i]));n++;});r[0][1].forEach((v,i)=>mw=Math.max(mw,Math.abs(v-r[1][1][i])));}
console.log('比べた数',n,'向きの違い 最大',mx,'位置の違い 最大',mw);
