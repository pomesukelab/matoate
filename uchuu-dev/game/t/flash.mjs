// スマホの絵に、とびぬけて明るい点（まわりが白くにじんで光る）や、0 より小さい点（にじむと、黒いふちの白い玉になる）が出ていないかを調べ、出ていたら、どの物が描いているかを探す
//   LAZY=1 W=BS0 N=120 node soloph_run.mjs ./flash.mjs     N：調べるコマ数　W：撃つ銃（NOFIRE=1 で撃たない）　ML：地図　LIM=100：この明るさを超えた点を数える　PAGE=前の版.html
import {J,init,step,gun,look,foes} from './alib.mjs';const {p}=X,N=+(process.env.N||120),LIM=+(process.env.LIM||100),FD=+(process.env.FD||45);
await init();await p.addStyleTag({content:'.hud,#hud,#touchUI,#vignette{display:none!important}'});
await J(`(()=>{const q=window.FF={rt:null,s:new THREE.Scene(),c:new THREE.OrthographicCamera(-1,1,1,-1,0,1),f:null};
 const o=renderer.setRenderTarget.bind(renderer);renderer.setRenderTarget=(t,...a)=>{if(t&&t.depthTexture)q.rt=t;return o(t,...a);};
 q.m=new THREE.ShaderMaterial({uniforms:{t:{value:null}},depthTest:false,depthWrite:false,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'uniform sampler2D t;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb;float m=max(c.r,max(c.g,c.b));bool b=isnan(c.r)||isnan(c.g)||isnan(c.b)||isinf(c.r)||isinf(c.g)||isinf(c.b);bool n=min(c.r,min(c.g,c.b))<-.02;gl_FragColor=vec4(b?1.:n?.6:0.,b||n||m>${LIM.toFixed(1)}?1.:0.,clamp((n?-min(c.r,min(c.g,c.b)):m)/1000.,0.,1.),1.);}'});
 const g=new THREE.Mesh(new THREE.PlaneBufferGeometry(2,2),q.m);g.frustumCulled=false;q.s.add(g);
 // いま rt にある絵から、明るすぎる点を集める [x,y,種類,明るさ/1000]
 q.scan=()=>{const W=q.rt.width,H=q.rt.height;if(!q.f||q.f.width!==W)q.f=new THREE.WebGLRenderTarget(W,H,{type:THREE.UnsignedByteType,format:THREE.RGBAFormat});q.m.uniforms.t.value=q.rt.texture;o(q.f);const au=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;renderer.render(q.s,q.c);renderer.shadowMap.autoUpdate=au;const b=new Uint8Array(W*H*4);renderer.readRenderTargetPixels(q.f,0,0,W,H,b);o(null);const r=[];for(let i=0;i<W*H;i++)if(b[i*4+1]>127)r.push([i%W,i/W|0,b[i*4]>200?'無限大':b[i*4]>127?'マイナス':'明るい',+(b[i*4+2]/255).toFixed(2)]);return r;};
 q.draw=()=>{o(q.rt);renderer.render(scene,camera);return q.scan();};
 // どの物が描いているか：見えている物を半分ずつ隠して、その点が消えるかを見る
 q.who=pt=>{const L=[];scene.traverseVisible(x=>{if(x.isMesh||x.isPoints||x.isLine||x.isSprite)L.push(x);});const au=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;const has=()=>q.draw().some(r=>Math.abs(r[0]-pt[0])<2&&Math.abs(r[1]-pt[1])<2);
  let A=L;const hide=(x,v)=>{for(const e of x){if(v){e.__lm=e.layers.mask;e.layers.mask=0;}else e.layers.mask=e.__lm;}};if(!has()){renderer.shadowMap.autoUpdate=au;return '描き直すと消える（'+L.length+' 個）';}
  while(A.length>1){const h=A.slice(0,A.length>>1);hide(h,1);const g=has();hide(h,0);A=g?A.slice(A.length>>1):h;}
  hide(A,1);const g=has();hide(A,0);renderer.shadowMap.autoUpdate=au;const e=A[0],m=[].concat(e.material)[0],P=[];for(let u=e;u&&u!==scene;u=u.parent)P.push(u.name||u.type);
  return (g?'特定できない ':'')+JSON.stringify({道:P.join('<'),材質:m.type,名前:m.name||'',数:e.count,頂点:e.geometry.attributes.position&&e.geometry.attributes.position.count,属性:Object.keys(e.geometry.attributes).join(),粗さ:m.roughness,金属:m.metalness,印:Object.keys(m.userData||{}).join(),番:scene.children.indexOf(e)});};return 1;})()`);
if(process.env.NONPC)await J('(()=>{for(const n of npcs){n.fireCd=1e9;n.pos.set(n.pos.x-60,0,n.pos.z-60);}return 1;})()');
let hit=0,done=0;for(const id of (process.env.W||'BS0').split(',')){await look(+(process.env.YAW||0),+(process.env.PT||-.03));await gun(id);await step(4);await X.S(700);await step(20);if(process.env.NF!=='0')await foes(process.env.FO||'ant',+(process.env.NF||5),FD,6);await step(2);
 await J(`(()=>{for(const e of enemies)e.hp=e.maxhp=1e6;input.fire=${!process.env.NOFIRE};return 1;})()`);
 const SW=+(process.env.SW||0);for(let i=0;i<N;i++){const r=await J('(()=>{window.__draw=true;P.yaw+='+SW+';frame(lastT+16.667);W.ammo[0]=Math.max(2,W.ammo[0]);return FF.scan();})()');if(!r.length)continue;hit++;
  const w=done<+(process.env.WHO||6)?await J(`FF.who(${JSON.stringify(r[0])})`):'';if(w)done++;console.log(id,'コマ',i,'点',r.length,JSON.stringify(r[0]),w);}
 await J('(()=>{input.fire=false;for(const e of enemies)e.dead||(e.dead=true,e.deathT=0);enemies=[];return 1;})()');await step(3);}
console.log('明るすぎる点が出たコマ',hit,'／',N*(process.env.W||'BS0').split(',').length);
