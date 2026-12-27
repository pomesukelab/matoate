// 物（動かせる物）の違いを調べる
const {A,B,S,st}=C;
await A.evaluate(()=>{__vr.hostRoom();});for(let i=0;i<20;i++){await S(500);if((await A.evaluate(()=>!!__vr.NET.room)))break;}const code=await A.evaluate(()=>__vr.NET.code);
await B.evaluate(c=>{__vr.joinRoom(c);},code);for(let i=0;i<30;i++){await S(500);if((await st(B)).mate)break;}
await A.evaluate(m=>__vr.VRstart(m),+(process.env.ML||1));for(let i=0;i<120;i++){await S(1000);const a=await st(A),b=await st(B);if(a.s==='playing'&&!a.load&&b.s==='playing'&&b.t>1)break;}
const W=p=>p.evaluate(()=>__vr.props_().map(p=>[p.kind,+p.mesh.position.x.toFixed(1),+p.mesh.position.z.toFixed(1),p.src||''].join()));
const a=await W(A),c=await W(B);const sa=new Set(a),sc=new Set(c);console.log(a.length,c.length,'VRだけ',a.filter(k=>!sc.has(k)).slice(0,20),'スマホだけ',c.filter(k=>!sa.has(k)).slice(0,20));
let i=0;while(i<a.length&&a[i]===c[i])i++;console.log('はじめの違い',i,a.slice(i,i+3),c.slice(i,i+3));
