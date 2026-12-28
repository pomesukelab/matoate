// ================= 遠くまで届く影（スマホと PC） =================
// ふつうの影の絵が届くのは、カメラの前の 100 m 四方（PC はもう少し広い）だけ。その外は、ビルの谷間の道も、日の当たらない壁も、全部が日なたになっていた。
// 「この場所では、高さ H より下が日かげ」という地図（640 m 四方、1.25 m 刻み）を、作戦の始めに 1 回だけ作り、ふつうの影の外の画素で 1 回だけ読む（計算式は patch_fkg.py）。
// 作り方：上から見た高さの絵を描き、太陽と反対の向きへ 1、2、4、8… マスずらしながら、下げた高さと比べて高い方を残す（9 回で 640 m 先まで届く）。
// 建物がこわれたら、くずれ終わったころに作り直す。VR は、地図の全部の影の絵（part_lit.js）があるので使わない
const FKG={N:512,S:640,b:null,cam:null,sc:null,top:null,sw:null,qs:null,qc:null,tr:null,trk:null,dirty:true,key:'',nb:0,chk:0,at:0,last:0};
function fkInit(){const F=FKG;if(F.cam)return;const S=F.S/2,o={type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,stencilBuffer:false,generateMipmaps:false};
  GHT.setSize(F.N,F.N);F.b=new THREE.WebGLRenderTarget(F.N,F.N,o);F.cam=new THREE.OrthographicCamera(-S,S,S,-S,1,900);F.cam.position.set(0,500,0);F.cam.up.set(0,0,-1);F.cam.lookAt(0,0,0);F.cam.updateMatrixWorld(true);
  F.top=new THREE.ShaderMaterial({side:THREE.DoubleSide,fog:false,toneMapped:false,vertexShader:'varying float vY;void main(){vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\np=modelMatrix*p;vY=p.y;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:'varying float vY;void main(){gl_FragColor=vec4(vY,0.,0.,1.);}'});
  F.sw=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,fog:false,toneMapped:false,uniforms:{t:{value:null},d:{value:new THREE.Vector3()}},vertexShader:'varying vec2 q;void main(){q=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D t;uniform vec3 d;varying vec2 q;void main(){gl_FragColor=vec4(max(texture2D(t,q).r,texture2D(t,q+d.xy).r-d.z),0.,0.,1.);}'});
  F.sc=new THREE.Scene();F.sc.overrideMaterial=F.top;F.qs=new THREE.Scene();const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),F.sw);m.frustumCulled=false;F.qs.add(m);F.qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);}
// 起伏のある地面（森と渓谷）は、4 m 刻みの粗い形で描く
function fkTerr(){const F=FKG;if(!TERR.on)return null;if(F.trk!==TERR.grid){const g=F.tr?F.tr.geometry:new THREE.PlaneGeometry(F.S,F.S,160,160).rotateX(-Math.PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,TERR.f(p.getX(i),p.getZ(i)));p.needsUpdate=true;if(!F.tr){F.tr=new THREE.Mesh(g,F.top);F.tr.frustumCulled=false;}F.trk=TERR.grid;}return F.tr;}
function fkBake(dx,dz,sl){const F=FKG,R=renderer,rt=R.getRenderTarget(),cc=R.getClearColor(new THREE.Color()).clone(),ca=R.getClearAlpha(),ac=R.autoClear,L=[],n=Math.min(9,Math.max(1,Math.ceil(Math.log2(170/sl/(F.S/F.N)))));
  // 影を落とす形だけを残す。並べて描く物（木、家、電柱など）は、画面に入る物だけでなく、全部を並べる
  const walk=(o,c)=>{c=c||o.isLOD;if((o.isMesh||o.isLine||o.isPoints||o.isSprite)&&(!(o.castShadow||c)||o===groundMesh||(o.material&&o.material.transparent))){L.push([o,o.layers.mask]);o.layers.mask=0;}for(const q of o.children)walk(q,c);};walk(worldGroup,false); // 距離で形を変える物は、粗い形（影の印がない）でもよい
  for(const S of TWS.L){const A=S.b||S.a,u=S.cast&&S.br>1.6;S.a.visible=false;if(S.b)S.b.visible=false;if(!u)continue;const m=A.instanceMatrix;m.array.set(S.M);m.updateRange.count=S.n*16;m.needsUpdate=true;A.count=S.n;A.visible=true;}
  const T=fkTerr();F.sc.children=[worldGroup,TWS.g];if(T)F.sc.children.push(T);
  let a=n&1?F.b:GHT,b=n&1?GHT:F.b;
  try{R.autoClear=false;R.setClearColor(0x000000,1);
    R.setRenderTarget(a);R.setClearColor(new THREE.Color(-60,0,0),1);R.clear(true,true,false);R.render(F.sc,F.cam);
    for(let k=0;k<n;k++){const l=F.S/F.N*(1<<k);F.sw.uniforms.t.value=a.texture;F.sw.uniforms.d.value.set(dx*l/F.S,-dz*l/F.S,sl*l);R.setRenderTarget(b);R.render(F.qs,F.qc);const q=a;a=b;b=q;}
  }finally{for(const [o,m] of L)o.layers.mask=m;F.sc.children=[];TWS.dirty=true;R.setRenderTarget(rt);R.setClearColor(cc,ca);R.autoClear=ac;}}
// 毎コマ、影の場所を決めたあとに呼ぶ
function fkFrame(){const F=FKG;if(VR.on||QUEST||CAVE||!sun.castShadow||!worldGroup.children.length){GHP.w=0;F.key='';return;}
  const h=Math.hypot(SUN_OFF.x,SUN_OFF.z),t=performance.now(),k=[SUN_OFF.x,SUN_OFF.y,SUN_OFF.z].map(v=>v.toFixed(2)).join();if(h<1e-3){GHP.w=0;return;}
  if(t>F.chk){F.chk=t+700;let n=0;for(const b of buildings)if(b.state)n++;if(n!==F.nb){if(n>F.nb)F.at=t+3200;F.nb=n;}}
  if(F.at&&t>F.at&&t>F.last+6000){F.at=0;F.dirty=true;}
  if(!F.dirty&&k===F.key)return;F.dirty=false;F.key=k;F.last=t;fkInit();const sl=Math.max(.12,SUN_OFF.y/h);fkBake(SUN_OFF.x/h,SUN_OFF.z/h,sl);GHP.x=SUN_OFF.x/h;GHP.y=SUN_OFF.z/h;GHP.z=sl;GHP.w=1/F.S;}
{const f=gsFn;if(!QUEST)gsFn=()=>{if(f)f();FKG.dirty=true;FKG.nb=0;FKG.at=0;};} // 街を作り終えたとき
renderer.domElement.addEventListener('webglcontextrestored',()=>{FKG.dirty=true;}); // 画面が作り直されたとき（iPhone でほかのアプリから戻ったときなど）は、地図の中身も消えている
