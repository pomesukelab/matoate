// 1 コマで実際に描かれた物の一覧（材質ごと）
import {l,clk,waitPlay} from './lib.mjs';const {ev,S,st,shot,errs}=X;
const m=+(process.env.M||1);await ev(m=>{__vr.VRstart(m);},m);await waitPlay();await ev(()=>{for(const e of __vr.enemies)e.hp=.01;});await S(2500);
const r=await ev(()=>new Promise(res=>{const v=__vr,R=v.renderer,o=R.renderBufferDirect,L=new Map();let cam=null,n=0;
  R.renderBufferDirect=function(c,s,g,mt,ob,gr){const ix=g.index?g.index.count:g.attributes.position?g.attributes.position.count:0;const cnt=(gr?gr.count:Math.min(ix,g.drawRange.count===Infinity?ix:g.drawRange.count))/3*(ob.isInstancedMesh?ob.count:1);
    const par=[];for(let p=ob.parent;p;p=p.parent)par.push(p.name||p.type);const at=Object.keys(g.attributes).join('/');
    const k=[mt.type.replace('Mesh','').replace('Material',''),mt.transparent?'T':'',mt.alphaTest?'A':'',mt.map?'map'+(mt.map.image?mt.map.image.width:''):'',mt.normalMap?'nm':'',mt.roughnessMap?'rm':'',mt.emissiveMap?'em':'',mt.onBeforeCompile&&mt.onBeforeCompile.toString().length>60?'inj:'+mt.onBeforeCompile.toString().slice(0,60).replace(/\s+/g,' '):'',ob.isInstancedMesh?'inst':'',ob.isSkinnedMesh?'skin':'',s&&s.isScene?'':'?',c.isArrayCamera?'arr':'',par.slice(0,3).join('<')].filter(Boolean).join(' ');
    const e=L.get(k)||{n:0,t:0,at,ids:new Set()};e.n++;e.t+=cnt;e.ids.add(mt.id);L.set(k,e);return o.apply(this,arguments);};
  requestAnimationFrame(()=>{});let c0=v.VR.fn,done=()=>{if(v.VR.fn>c0+1){R.renderBufferDirect=o;res([...L].map(([k,e])=>[e.n,Math.round(e.t),e.ids.size,k,e.at]).sort((a,b)=>b[1]-a[1]));}else setTimeout(done,20);};L.clear();c0=v.VR.fn;done();}));
let T=0,N=0;for(const q of r){T+=q[1];N+=q[0];}console.log('合計 描画',N,'面',T,'(2 コマぶんくらい)');for(const q of r.slice(0,60))console.log(q[0],q[1],'材質',q[2],q[3].slice(0,190),'|',q[4].slice(0,70));
