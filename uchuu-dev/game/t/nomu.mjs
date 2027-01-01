// 山の主が川の水を飲む姿勢を決めるための下調べ（試作だけ）：しゃがみ具合と首の傾きごとに、頭とあごのいちばん低い点の高さを出す
//   ML=27 LAZY=1 NODRAW=1 node soloph_run.mjs ./nomu.mjs
import fs from 'fs';const {p,S,errs}=X,E=process.env;
const J=s=>p.evaluate(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s),O=s=>J(`JSON.stringify(${s})`).then(JSON.parse);
await J('renderer.setAnimationLoop(null);1');for(let i=0;i<60;i++){if(await J('M26.ld===2'))break;await S(500);}
await J(`(()=>{if(!M26.o)return;window.NM=(cf,cb,lp,yaw)=>{const o=M26.o,R=o.R,ix=R.ix;nuPlace(o,90,34,.29,0);o.goal=[cf,cb];o.cr=[cf,cb];o.cv=[0,0];o.v=o.tv=0;o.tr={};o.wk=1;o.lookK=1e3;
  const s=Math.sin(o.yaw),c=Math.cos(o.yaw);o.look=null;o.ly=0;o.lp=lp;o.lookK=0;o.jaw=0;for(let i=0;i<3;i++){o.lp=lp;o.ly=yaw||0;nuStep(o,1e-4,0);}
  const g=o.lod[1].attributes,pp=g.position.array,q=g.nI.array,w=g.nW.array,v=new V3();let lo=[1e9,0,0],hi=-1e9,ju=[1e9,0,0];const H=ix.head,JW=ix.jaw;
  for(let i=0;i<pp.length/3;i++){let b=-1,bw=0;for(let j=0;j<4;j++)if(w[i*4+j]>bw){bw=w[i*4+j];b=q[i*4+j];}if(b!==H&&b!==JW)continue;nfxSkin(o,pp[i*3],pp[i*3+1],pp[i*3+2],q,w,i*4,v);if(v.y<lo[0])lo=[v.y,v.x,v.z];if(b===JW&&v.y<ju[0])ju=[v.y,v.x,v.z];if(v.y>hi)hi=v.y;}
  let tl=1e9,th=-1e9,tz=0;for(const i of TIP){nfxSkin(o,pp[i*3],pp[i*3+1],pp[i*3+2],q,w,i*4,v);tl=Math.min(tl,v.y);th=Math.max(th,v.y);tz=v.z;}const h=m27Head();return {cf,lp,先:[Math.round(tl),Math.round(th),Math.round(tz)],頭:[h.x,h.y,h.z].map(Math.round),低:lo.map(Math.round),あご:ju.map(Math.round),高:Math.round(hi),胸:Math.round(R.p[3].y),川:Math.round(riverX(lo[2])),地:+groundY(lo[1],lo[2]).toFixed(1)};};return 1;})()`);
console.log(await J(`(()=>{const o=M26.o,g=o.lod[1].attributes,pp=g.position.array,q=g.nI.array,w=g.nW.array,H=o.R.ix.head,JW=o.R.ix.jaw,L=[];window.TIP=[];let zm=-1e9;
 for(let i=0;i<pp.length/3;i++){let b=-1,bw=0;for(let j=0;j<4;j++)if(w[i*4+j]>bw){bw=w[i*4+j];b=q[i*4+j];}if(b!==H&&b!==JW)continue;L.push([i,b,pp[i*3],pp[i*3+1],pp[i*3+2]]);}
 const c=o.R.c[H];const o2={};for(const [i,b,x,y,z] of L){const k=(b===JW?'あご':'頭')+' z'+(Math.floor((z-c.z)/8)*8);const r=o2[k]=o2[k]||[1e9,-1e9,0];r[0]=Math.min(r[0],y-c.y);r[1]=Math.max(r[1],y-c.y);r[2]++;if(z>zm){zm=z;}}
 for(const [i,b,x,y,z] of L)if(z>zm-7)TIP.push(i);
 return Object.entries(o2).sort((a,b)=>a[0]<b[0]?-1:1).map(([k,r])=>k+' 低'+r[0].toFixed(0)+' 高'+r[1].toFixed(0)+' 数'+r[2]).join(' / ')+' 先の点 '+TIP.length+' 関節 '+c.y.toFixed(0)+','+c.z.toFixed(0);})()`));
for(const cf of [.2,.3,.36,.42,.48,.54,.62])for(const lp of [.1,.35,.62])console.log(JSON.stringify(await O(`NM(${cf},.06,${lp})`)));
console.log(JSON.stringify(await O('NM(1,1,0)')));console.log(errs.slice(0,3));
