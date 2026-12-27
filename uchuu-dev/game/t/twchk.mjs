// スマホ：「見えている分だけ描く」並び（part_town.js の TWS）が、画面と影に入る物を落としていないか。NODRAW=1 node soloph_run.mjs ./twchk.mjs
const {ev,S}=X;await S(4000);
const chk=n=>ev(n=>{const v=__vr,T=v.THREE_,sc=v.worldGroup_.parent,TW=v.TWS_;return new Promise(ok=>{const R=v.renderer_,ren=R.render;R.render=function(s,c){ren.call(this,s,c);if(s!==sc)return;R.render=ren;try{
 const F=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)),sh=v.sun_.shadow.camera,G=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(sh.projectionMatrix,sh.matrixWorldInverse));
 const key=(a,p)=>a[p+12].toFixed(3)+','+a[p+13].toFixed(3)+','+a[p+14].toFixed(3)+','+a[p].toFixed(4)+','+a[p+2].toFixed(4),sp=new T.Sphere(),list=m=>{const q=new Set();if(m)for(let i=0;i<m.count;i++)q.add(key(m.instanceMatrix.array,i*16));return q;};
 let n0=0,need=0,miss=0,draw=0,sneed=0,smiss=0,sd=0,dead=0,wrong=0,over=0;const L=[];
 for(const s of TW.L){const A=list(s.a),B=list(s.b),H=list(s.s);draw+=A.size+B.size;sd+=H.size;for(let i=0;i<s.n;i++){const j=i*4;n0++;const k=key(s.M,i*16);if(s.B[j+3]<=0){if(A.has(k)||B.has(k)||H.has(k))dead++;continue;}sp.center.set(s.B[j],s.B[j+1],s.B[j+2]);sp.radius=s.B[j+3];const d=sp.center.distanceTo(c.position);
   if(d<s.d1-2&&F.intersectsSphere(sp)){need++;if(!A.has(k)&&!B.has(k)){miss++;if(L.length<4)L.push(s.name+' '+d.toFixed(0)+'m');}}if(A.has(k)&&B.has(k))over++;
   if(s.s&&v.sun_.castShadow&&G.intersectsSphere(sp)){sneed++;if(!H.has(k)){smiss++;if(L.length<4)L.push('影 '+s.name+' '+d.toFixed(0)+'m');}}}}
 for(const k in v.BK_)for(const it of v.BK_[k].items)if(it.im&&it.im.B&&it.alive!==(it.im.B[it.j*4+3]>0))dead++;
 const m=new T.Matrix4();for(const b of v.buildings_())if(b.insts)for(const q of b.insts){if(!q[0]||!q[0].M)continue;if(!b.mesh.visible){if(q[0].B[q[1]*4+3]>0)wrong++;continue;}m.multiplyMatrices(b.mesh.matrix,q[2]);for(let e=0;e<16;e++)if(Math.abs(m.elements[e]-q[0].M[q[1]*16+e])>1e-3){wrong++;break;}}
 ok(n+'：種類 '+TW.L.length+' 個数 '+n0+' 画面に要る '+need+' 描いた '+draw+' 落とした '+miss+' 重なり '+over+'／影に要る '+sneed+' 描いた '+sd+' 落とした '+smiss+'／壊れた物が残る '+dead+' 家の位置の違い '+wrong+' '+L.join(' '));}catch(e){ok(n+' 失敗 '+e.stack);}};});},n);
const M=+(process.env.ML||0);
console.log(await chk('立ち止まる'));await ev(()=>{__vr.P.invuln=1e9;__vr.joy_.vy=-1;});await S(1200);console.log(await chk('走る'));
for(let i=0;i<4;i++){await ev(i=>{__vr.P.yaw=(__vr.P.yaw||0)+.9+i*.3;if(__vr.camera)__vr.camera.updateMatrixWorld();},i);await S(120);console.log(await chk('向きを変える'+i));}
await ev(()=>{const v=__vr,p=v.P.pos;for(const k in v.BK_)for(const it of v.BK_[k].items)if(it.alive&&Math.hypot(it.x-p.x,it.z-p.z)<26)v.breakBk_(it,1,2,1);});await S(150);console.log(await chk('近くの物を壊す'));
await ev(()=>{const v=__vr,p=v.P.pos;for(const b of v.buildings_())if(b.state===0&&b.hp!==Infinity&&Math.hypot((b.minX+b.maxX)/2-p.x,(b.minZ+b.maxZ)/2-p.z)<60)v.damageBuilding_(b,1e7);});for(let i=0;i<3;i++){await S(450);console.log(await chk('建物が崩れる'+i));}
await S(2600);console.log(await chk('崩れた後'));await ev(()=>{const p=__vr.P.pos;p.set(-120,0,150);});await S(700);console.log(await chk('遠くへ移る'));
