// 計算のこわれた点（0 より小さい、数にならない、無限大）が 1 つあっても、にじむ光で大きな玉にならないか（画面の仕上げ patch_post.py・patch_view.py、人の材質を変えたとき）
//   UA=pc BW=960 BH=540 DSF=1 ML=1 SEED=7 LAZY=1 node soloph_run.mjs ./kurotama.mjs      約 40 秒。「全部 ○」なら通過（UA なしでスマホ、PAGE=前の版.html で前の版、SHOT=1 O=絵.jpg で、いちばん大きく出た絵）
// 街は隠して、灰色の板と、こわれた点 1 つだけを、いつもの仕上げ（すき間の影、にじみ、色）に通す
const {p,S}=X,E=process.env,fs=(await import('fs')).default,J=s=>p.evaluate(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s);
await J(`(()=>{renderer.setAnimationLoop(null);for(const o of scene.children)if(!o.isLight)o.visible=false;
 const bg=new THREE.Mesh(new THREE.PlaneBufferGeometry(2,2),new THREE.ShaderMaterial({vertexShader:'void main(){gl_Position=vec4(position.xy,.9,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(vec3(.16+.06*step(.5,fract(gl_FragCoord.x/40.))),1.);}'}));bg.frustumCulled=false;scene.add(bg);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0],3));const m=new THREE.ShaderMaterial({uniforms:{v:{value:0},k:{value:0}},depthTest:false,depthWrite:false,transparent:true,blending:THREE.NoBlending,vertexShader:'uniform float k;void main(){gl_Position=vec4(.11,.13,0.,1.);gl_PointSize=1.;}',fragmentShader:'uniform float v,k;void main(){float z=v-v;gl_FragColor=vec4(vec3(k>.5?(k>1.5?1./z:z/z):v),1.);}'});
 const o=new THREE.Points(g,m);o.frustumCulled=false;o.renderOrder=99;o.visible=false;scene.add(o);const c=document.createElement('canvas'),e=renderer.domElement;c.width=e.width;c.height=e.height;const x=c.getContext('2d',{willReadFrequently:true});
 window.KTS=(v,k)=>{o.visible=v!==null;m.uniforms.v.value=v||0;m.uniforms.k.value=k||0;REALX.render();x.drawImage(e,0,0);return x.getImageData(0,0,c.width,c.height).data;};KTS(null);window.KT0=KTS(null);
 window.KTD=(v,k)=>{const a=KTS(v,k),b=KT0;let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>36)n++;return n;};return 1;})()`);
const V=[-.05,-.3,-.6,-1,-1.4,-1.8,-2.3,-3,-3.7,-4.3,-4.7,-5.2,-6,-7.5,-9,-12,-18,-30,-100,-3e4].map(v=>[v,0]).concat([[0,1],[1,2]]);let ng=0,w=[0,null];const b0=await J('KTD(null)');
for(const [v,k] of V){const n=await J(`KTD(${v},${k})`);if(n>w[0])w=[n,[v,k]];if(n>40)ng++;console.log(n>40?'×':'○',k===1?'数にならない':k===2?'無限大':v,'変わった点',n);}
console.log('何も置かないとき',b0,'明るい点 900：',await J('KTD(900,0)'),'いちばん大きい玉',w[0],w[1]);
if(E.SHOT&&w[1]){const u=await J("(()=>{KTS("+w[1]+");return renderer.domElement.toDataURL('image/jpeg',.9);})()");fs.writeFileSync(E.O||'/tmp/kurotama.jpg',Buffer.from(u.split(',')[1],'base64'));}
console.log(ng?`× ${ng} 件`:'全部 ○');
