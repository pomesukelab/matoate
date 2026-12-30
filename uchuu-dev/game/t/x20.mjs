// 建物が崩れるときに、計算式が作られないか（作られると、そのコマが止まる）と、がれきが残るかを確かめる。「計算式の合計」が 0 なら通過
// VR: node test2.mjs ./x20.mjs   スマホ: node soloph_run.mjs ./x20.mjs   ML=作戦（都市 1、住宅地 0、港 7）
import {waitPlay} from './lib.mjs';const {ev,S,errs}=X,vr=!!X.btn;
await ev(()=>{const v=__vr,g=(v.renderer||v.renderer_).getContext();window.LP=0;const o=g.linkProgram;g.linkProgram=function(p){LP++;return o.call(this,p);};
 window.BL=()=>v.buildings||v.buildings_();window.DB=(b,d)=>(v.damageBuilding||v.damageBuilding_)(b,d);window.PG=new Set();window.WHO=()=>{const R=v.renderer||v.renderer_,nw=R.info.programs.filter(p=>!PG.has(p)),w=[];PG=new Set(R.info.programs);if(nw.length)(v.scene||v.worldGroup_.parent).traverse(x=>{for(const m of [].concat(x.material||[],x.customDepthMaterial||[])){const q=R.properties.get(m);nw.forEach((p,i)=>{if(q.currentProgram===p||(q.programs&&[...q.programs.values()].includes(p)))w.push(i+':'+m.type+' '+x.type+' 頂'+x.geometry.attributes.position.count+' ['+Object.keys(x.geometry.attributes)+'] 影'+x.castShadow+x.receiveShadow+' 透'+m.transparent+' '+(m.customProgramCacheKey?m.customProgramCacheKey().slice(0,24):''));});}});return [...new Set(w)].slice(0,8).concat(nw.map(p=>p.name+' '+p.cacheKey.replace(/\s+/g,' ').slice(-160)));};
 window.KD=b=>b.insts?(b.obj?'コンテナ':'家'):b.ty==='shed'?'倉庫':'ビル';});
if(vr){await ev(m=>{__vr.VRstart(m);},+(process.env.ML||1));await waitPlay();}
await ev(()=>{const v=__vr,G=v.G||v.G_;if(v.VRS)v.VRS.help=false;for(const e of v.enemies||[])e.pos.x+=600;v.P.maxhp=v.P.hp=1e6;v.P.invuln=1e9;G.pending=[{type:'ant',n:1,t:99999}];});await S(2500);
for(let i=0,q=-1,n=0;i<20&&n<3;i++){const c=await ev(()=>LP);n=c===q?n+1:0;q=c;await S(1000);} // 敵などの用意が終わるまで待つ
let sum=0;const W=async(f,n)=>{for(let i=0;i<n;i++){if(await ev(f))return true;await S(500);}return false;};
for(const k of ['ビル','家','倉庫','コンテナ']){
 const r=await ev(k=>{const P=__vr.P,L=BL().filter(b=>b.state===0&&b.hp!==Infinity&&KD(b)===k&&b.w>2&&b.d>2).map(b=>{const x=(b.minX+b.maxX)/2,z=(b.minZ+b.maxZ)/2;return [Math.hypot(x-P.pos.x,z-P.pos.z)+(b.h>60?200:0),b,x,z];}).sort((a,b)=>a[0]-b[0])[0];if(!L)return null;const b=window.TB=L[1],e=b.d/2+16;P.pos.set(L[2],P.pos.y,L[3]+e);P.vel.set(0,0,0);if(__vr.VR&&__vr.VR.on)__vr.VR.yaw=0;P.yaw=0;P.pitch=.05;return b.w.toFixed(0)+'×'+b.d.toFixed(0)+'×'+b.h.toFixed(0);},k);
 if(!r){console.log(k,'なし');continue;}
 await S(2500);const a=await ev(()=>{WHO();return LP;});await ev(()=>{DB(TB,1e9);});const ok=await W(()=>TB.state===2,60);await S(1500);
 const n=await ev(()=>{const c=(__vr.renderer||__vr.renderer_).info.render.calls;return [LP,c,TB.rubble&&!TB.rubble.geometry?'まとめ済み':!!TB.rubble&&TB.rubble.visible&&TB.rubble.scale.y,TB.rubble&&TB.rubble.geometry?TB.rubble.geometry.index.count/3:0];});sum+=n[0]-a;if(n[0]>a)console.log('  作られた計算式',(await ev(()=>WHO())).map(x=>'\n    '+x).join(''));console.log(k,r,'崩れた',ok,'計算式',n[0]-a,'がれきの高さの倍率',n[2],'面',n[3]);if(process.env.SHOT)await X.shot('x20_'+(vr?'vr_':'')+k);}
console.log('計算式の合計',sum,'エラー',errs.filter(e=>!e.includes('ERR_FAILED')).slice(0,3));
