// 40番：3 つの破る所（fl 0,1,2）で、人の道に、車・物・建物・木などが無いか。隊員の立つ所と、車両の置き場所も
const {p,S}=X,O=s=>p.evaluate(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s);
for(let i=0;i<60&&!(await O('!!(M40B.up&&G.state==="playing")'));i++)await S(500);
for(const fl of [0,1,2]){
 const r=await O(`(()=>{SK.v.fl=${fl};m40Oki();m40Cars(null);const C=M40C,o=[0,0,0,0],hit=new Map(),add=(k,s,q,l,x,z)=>{const a=hit.get(k)||{n:0,s0:1e9,s1:-1e9,x0:1e9,x1:-1e9,z0:1e9,z1:-1e9,q:new Set()};a.n++;a.s0=Math.min(a.s0,s);a.s1=Math.max(a.s1,s);a.x0=Math.min(a.x0,x);a.x1=Math.max(a.x1,x);a.z0=Math.min(a.z0,z);a.z1=Math.max(a.z1,z);a.q.add(q);hit.set(k,a);};
  SK.v.l=SK.v.r=6;const chk=(x,z,s,q,l,t)=>{for(const pr of props){const c=propPos(pr);const d=Math.hypot(c.x-x,c.z-z);if(d<(pr.kind==='car'?2:.5)+.3)add(t+'prop '+pr.kind+' @'+c.x.toFixed(0)+','+c.z.toFixed(0),s,q,l,x,z);}
   bkNear(x,z,.3,it=>{if(it.d&&it.d.name==='guard'){const a=x-it.x,b=z-it.z,c=Math.cos(it.yaw),e=Math.sin(it.yaw);if(Math.abs(a*c-b*e)>2.35||Math.abs(a*e+b*c)>.45)return;}add(t+'bk '+(it.d&&it.d.name)+' @'+it.x.toFixed(1)+','+it.z.toFixed(1),s,q,l,x,z);});
   const v=new V3(x,.05,z);const b=v.clone();collide(v,.3,.3);if(Math.hypot(v.x-b.x,v.z-b.z)>.05)add(t+'壁 @'+(Math.round(x/4)*4)+','+(Math.round(z/4)*4),s,q,l,x,z);
   const f=atMan(new V3(x,.05,z),groundY(x,z));if(f>.45&&f<3)add(t+'高 @'+(Math.round(x/4)*4)+','+(Math.round(z/4)*4)+' '+f.toFixed(1),s,q,l,x,z);};
  for(let q=0;q<4;q++)for(let s=0;s<C.SE;s+=.6)for(let l=-2.6;l<=2.61;l+=.65){if(Math.abs(s-C.SH)<8)continue;m40At(s,l,q,o);chk(o[0],o[2],s,q,l,'');}
  M40N.forEach((g,i)=>g.forEach((Q,j)=>{const q=m40Np(i,j);chk(M40B.X+q[0],q[1],j,i,0,"隊員 ");}));
  M39C.S.forEach((q,j)=>chk(M40B.X+q[0],q[1],j,0,0,'杭 '));
  return [M40B.X,[...hit].map(([k,a])=>k+' n'+a.n+' s'+a.s0.toFixed(0)+'-'+a.s1.toFixed(0)+' q'+[...a.q].join('')+' x'+a.x0.toFixed(1)+'..'+a.x1.toFixed(1)+' z'+a.z0.toFixed(1)+'..'+a.z1.toFixed(1)),VEH.list.map(u=>[u.kind,u.pos.x.toFixed(1),u.pos.y.toFixed(1),u.pos.z.toFixed(1),u.yaw.toFixed(1)].join()),props.length];})()`);
 console.log('破る所',fl,'X',r[0],'件',r[1].length,'車両',r[2].join(' '),'props',r[3]);for(const k of r[1])console.log('   ',k);
}
