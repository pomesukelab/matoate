const CANNON=require('/home/claude/uvr/t/node_modules/cannon/build/cannon.js'),fs=require('fs');
let debris=[],GIBS=[],props=[],enemies=[];const mk=()=>{const w=new CANNON.World();w.gravity.set(0,-26,0);w.allowSleep=true;w.solver.iterations=6;w.defaultContactMaterial.friction=.45;w.defaultContactMaterial.restitution=.12;
 const gb=new CANNON.Body({mass:0});gb.addShape(new CANNON.Plane());gb.quaternion.setFromAxisAngle(new CANNON.Vec3(1,0,0),-Math.PI/2);w.addBody(gb);return w;};
let PHYS=mk();const vwPropPos=()=>{};const src=fs.readFileSync('/home/claude/uvr2/part_phys.js','utf8');const F=eval(src.replace(/const VRB=/,'var VRB=')+';({vrBoxBox,vrPlaneBox,vrPhysOn,vrPhys,vrPairs,VRB})');
const R=(a,b)=>a+Math.random()*(b-a);
// 1) 1 組ずつ比べる
let same=0,diffHit=0,badN=0,badD=0,tot=0;const N0=new CANNON.Narrowphase(PHYS);PHYS.dt=1/36;
for(let k=0;k<40000;k++){const A=new CANNON.Body({mass:1}),B=new CANNON.Body({mass:1});A.addShape(new CANNON.Box(new CANNON.Vec3(R(.2,2),R(.2,2),R(.2,2))));B.addShape(new CANNON.Box(new CANNON.Vec3(R(.2,2),R(.2,2),R(.2,2))));
 A.position.set(R(-1,1),R(-1,1),R(-1,1));B.position.set(R(-2.2,2.2),R(-2.2,2.2),R(-2.2,2.2));for(const b of [A,B]){b.quaternion.setFromEuler(k%3?R(-3,3):0,R(-3,3),k%3?R(-3,3):0);}
 const run=f=>{N0.result=[];N0.frictionResult=[];N0.contactPointPool=[];N0.frictionEquationPool=[];N0.currentContactMaterial=PHYS.defaultContactMaterial;f.call(N0,A.shapes[0],B.shapes[0],A.position,B.position,A.quaternion,B.quaternion,A,B);return N0.result;};
 const a=run(CANNON.Narrowphase.prototype.boxBox),b=run(F.vrBoxBox);tot++;if(!!a.length!==!!b.length){diffHit++;continue;}if(!a.length){same++;continue;}
 const d=a[0].ni.dot(b[0].ni);const dep=r=>Math.min(...r.map(c=>{const x=c.ri.vadd(A.position),y=c.rj.vadd(B.position);return y.vsub(x).dot(c.ni);}));
 if(d<.9)badN++;else{same++;if(Math.abs(dep(a)-dep(b))>.02)badD++;}}
console.log({tot,same,diffHit,badN,badD});
// 2) 山積みの動き：時間と、床をすり抜けないか
for(const mode of ['old','new','old','new','old','new']){PHYS=mk();let seed=7;const rr=(a,b)=>{seed=(seed*16807)%2147483647;return a+seed/2147483647*(b-a);};
 const S=new CANNON.Body({mass:0});S.addShape(new CANNON.Box(new CANNON.Vec3(10,6,10)));S.position.set(16,6,0);PHYS.addBody(S);const L=[];
 for(let i=0;i<70;i++){const b=new CANNON.Body({mass:i%2?8:3});b.addShape(i%2?new CANNON.Box(new CANNON.Vec3(1.25,.75,2.3)):new CANNON.Box(new CANNON.Vec3(rr(.2,1.4),rr(.2,.6),rr(.2,1.4))));b.position.set(rr(-8,14),rr(2,16),rr(-8,8));b.quaternion.setFromEuler(rr(0,3),rr(0,3),rr(0,3));b.velocity.set(rr(-6,6),rr(0,8),rr(-6,6));b.linearDamping=.08;b.angularDamping=.3;b.sleepSpeedLimit=.3;b.vk=i%2?1:2;PHYS.addBody(b);L.push(b);}
 if(mode==='new'){F.VRB.bp=null;F.vrPhysOn();debris=L.map(b=>({body:b}));}else PHYS.broadphase=new CANNON.SAPBroadphase(PHYS);
 const t=process.hrtime.bigint();let mx=0;for(let k=0;k<36*6;k++){const a=process.hrtime.bigint();if(mode==='new')F.vrPhys(1/36);else PHYS.step(1/36);mx=Math.max(mx,Number(process.hrtime.bigint()-a)/1e6);}const ms=Number(process.hrtime.bigint()-t)/1e6;
 console.log(mode,'平均',(ms/216).toFixed(2),'ms 最大',mx.toFixed(1),'ms 起きている',L.filter(b=>b.sleepState!==2).length,'最低の高さ',Math.min(...L.map(b=>b.position.y)).toFixed(2),'変',L.filter(b=>!(Math.abs(b.position.x)<80&&b.position.y<30)).length);}
