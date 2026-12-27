// 街の中身（元の物）を材質ごとに集計
const {ev,S,errs}=X;
const m=+(process.env.M||1);
const r=await ev(async m=>{const v=__vr;v.VR.dump=true;v.VRstart(m);for(let i=0;i<400;i++){await new Promise(r=>setTimeout(r,200));if(v.G.state==='playing'&&!v.VR.loading)break;}
  const L=new Map(),W=v.worldGroup;let nm=0;
  const cls=o=>{for(let p=o.parent;p&&p!==W;p=p.parent)if(p.isLOD){const lv=p.levels.findIndex(l=>{let f=false;l.object.traverse(q=>{if(q===o)f=true;});return f;});return 'LOD'+lv+'@'+p.levels.map(l=>l.distance).join('/');}return o.parent===W?'直下':'子';};
  W.traverse(o=>{if(!(o.isMesh||o.isLine||o.isPoints||o.isSprite))return;nm++;const g=o.geometry;if(!g||!g.attributes.position)return;const ms=[].concat(o.material);const tot=g.index?g.index.count:g.attributes.position.count;
    const grs=ms.length>1&&g.groups.length?g.groups:[{start:0,count:tot,materialIndex:0}];
    for(const q of grs){const t=ms[q.materialIndex]||ms[0];if(!t)continue;
      const k=[t.id,t.type.replace('Mesh','').replace('Material',''),t.transparent?'透':'',t.alphaTest?'抜'+t.alphaTest:'',t.vertexColors?'vc':'',t.map?'map'+(t.map.image?t.map.image.width+'x'+t.map.image.height:'')+'*'+t.map.repeat.x:'',t.emissiveMap?'em':'','r'+t.roughness+'m'+t.metalness,t.color?'#'+t.color.getHexString():'',t.side===2?'両':'',t.customProgramCacheKey&&t.onBeforeCompile.toString().length>60?t.customProgramCacheKey().slice(0,24).replace(/\s+/g,' '):'',o.isInstancedMesh?'束':'',cls(o)].filter(Boolean).join(' ');
      let e=L.get(k);if(!e)L.set(k,e={n:0,i:0,t:0,g:new Set(),at:Object.keys(g.attributes).join('/'),vis:0});e.n++;e.i+=o.isInstancedMesh?o.count:1;e.t+=Math.min(q.count,tot)/3*(o.isInstancedMesh?o.count:1);e.g.add(g.uuid);if(o.visible)e.vis++;}});
  return {nm,top:W.children.length,type:v.MAPTYPE,L:[...L].map(([k,e])=>[Math.round(e.t),e.n,e.i,e.g.size,k,e.at,e.vis]).sort((a,b)=>b[0]-a[0])};},m);
console.log(r.type,'物',r.nm,'直下',r.top);let T=0;for(const q of r.L)T+=q[0];console.log('面の合計',T);for(const q of r.L.slice(0,+(process.env.TOP||90)))console.log(`面${q[0]} 物${q[1]}(見${q[6]}) 個${q[2]} 形${q[3]} | ${q[4]} | ${q[5]}`);console.log(errs.filter(e=>!e.includes('ERR_FAILED')).slice(0,5));
