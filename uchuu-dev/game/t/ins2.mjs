// 1 コマで描いた物を、種類ごとに集計（影・左目・右目を分ける）
import {l,waitPlay} from './lib.mjs';const {ev,S,errs}=X;
const m=+(process.env.M||1);await ev(m=>{__vr.VRstart(m);},m);await waitPlay();if(!process.env.KEEP)await ev(()=>{for(const e of __vr.enemies)e.hp=.01;});await S(3500);
const ys=(process.env.YS||'0').split(',').map(Number);
for(const y of ys){await ev(y=>dev.quaternion.set(0,Math.sin(y/2),0,Math.cos(y/2)),y);await S(2500);
const r=await ev(()=>new Promise(res=>{const v=__vr,R=v.renderer,o=R.renderBufferDirect,L=new Map();
  const nameOf=ob=>{const u=ob.userData||{};if(u.cell)return '区画'+u.cell.t;for(const s of v.VW.sets)if(s.ims.includes(ob))return '束:'+s.name+':L'+s.ims.indexOf(ob);if(v.VW.far&&v.VW.far.m===ob)return '遠くの箱';const par=[];for(let p=ob;p;p=p.parent)par.push(p.name||p.type);return par.slice(0,4).join('<');};
  R.renderBufferDirect=function(c,s,g,mt,ob,gr){const tot=g.index?g.index.count:g.attributes.position.count;const cnt=(gr?gr.count:Math.min(tot,g.drawRange.count===Infinity?tot:g.drawRange.count))/3*(ob.isInstancedMesh?ob.count:1);
    const ps=mt.isMeshDepthMaterial||c.isOrthographicCamera?'影':'目';const k=ps+' '+mt.type.replace('Mesh','').replace('Material','')+(mt.transparent?'透':'')+(mt.alphaTest?'抜':'')+' '+nameOf(ob);const e=L.get(k)||{n:0,t:0};e.n++;e.t+=cnt;L.set(k,e);return o.apply(this,arguments);};
  let c0=v.VR.fn;const f=()=>{if(v.VR.fn>=c0+2){R.renderBufferDirect=o;res([...L].map(([k,e])=>[e.n/2,Math.round(e.t/2),k]).sort((a,b)=>b[1]-a[1]));}else setTimeout(f,5);};
  const w=()=>{if(v.VR.fn>c0){L.clear();c0=v.VR.fn;f();}else setTimeout(w,1);};w();}));
let n1=0,t1=0,n2=0,t2=0;for(const q of r){if(q[2].startsWith('影')){n1+=q[0];t1+=q[1];}else{n2+=q[0];t2+=q[1];}}console.log('向き',y,'影: 回数',n1,'面',t1,' 両目: 回数',n2,'面',t2);for(const q of r.slice(0,+(process.env.TOP||34)))console.log('  ',q[0],q[1],q[2]);}
console.log(errs.filter(e=>!e.includes('ERR_FAILED')).slice(0,3));errs.length=0;
