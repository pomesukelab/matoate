// 遠い木の板絵と、山をおおう森の絵を、ゲームの木の模型から作る。
//   node trees.mjs && python3 trees.py   → uchuu/fp/x/trees.webp（板絵 8 本）、mori.webp（山をおおう森。左は真上から、右は斜面を横から。どちらもくり返せる）
// 画素の中身：R 明るさ、G 左右の向き、B 上下（森は奥行き）の向き、A 板絵は形、森は木ごとの色のちがい
import {createRequire} from 'module';import fs from 'fs';
const {chromium}=createRequire('/opt/npm-tools/node_modules/')('playwright');
const GD=process.env.G||'/home/claude/uvr2',R=GD+'/t/',rd=f=>fs.readFileSync(R+f),three=fs.readFileSync(GD+'/tv/three-vr.min.js'),cannon=rd('node_modules/cannon/build/cannon.min.js');
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const c=await b.newContext({userAgent:'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36',viewport:{width:480,height:270}});
await c.route('**/*',r=>{const u=r.request().url();
 if(u==='https://game.test/')return r.fulfill({contentType:'text/html; charset=utf-8',body:rd('index.html').toString().replace('window.__vr={','window.__vr={evalIn_:s=>eval(s),')});
 if(u.includes('/fp/'))try{return r.fulfill({contentType:u.endsWith('.webp')?'image/webp':'application/octet-stream',body:rd('fp/'+u.split('/fp/')[1].split('?')[0])});}catch(e){return r.fulfill({status:404,body:''});}
 if(u.includes('three'))return r.fulfill({contentType:'text/javascript',body:three,headers:{'access-control-allow-origin':'*'}});
 if(u.includes('cannon'))return r.fulfill({contentType:'text/javascript',body:cannon,headers:{'access-control-allow-origin':'*'}});
 if(u.includes('meshopt'))return r.fulfill({contentType:'text/javascript',body:rd('meshopt.js')});
 if(u.includes('soldier_glb'))return r.fulfill({contentType:'application/wasm',body:rd('soldier_glb.wasm')});return r.abort();});
const p=await c.newPage();p.on('pageerror',e=>console.log('PE',e.message));await p.goto('https://game.test/',{timeout:120000});
for(let i=0;i<90;i++){await p.waitForTimeout(700);if(await p.evaluate(()=>!!window.__vr&&document.body.classList.contains('ready')))break;}
for(let i=0;i<60;i++){if(await p.evaluate(()=>__vr.evalIn_('LFT.ok>=3')))break;await p.waitForTimeout(500);} // 葉の絵（part_leaf.js）がそろうまで待つ
const OUT=process.env.OUT||'/tmp/w/tree';fs.mkdirSync(OUT,{recursive:true});
const run=async(name,js)=>{const u=await p.evaluate(s=>__vr.evalIn_(s),js);fs.writeFileSync(`${OUT}/${name}.raw`,Buffer.from(u,'base64'));console.log(name);};
const PRE=`(()=>{renderer.setAnimationLoop(null);const S=1024,rt=new THREE.WebGLRenderTarget(S,S,{type:THREE.UnsignedByteType});
 const mat=(map,leaf,top,gn)=>new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{map:{value:map},ti:{value:1}},vertexShader:'attribute vec3 color;uniform float ti;varying vec3 n,c;varying vec2 u;varying float t;void main(){n=mat3(modelMatrix)*normal;c=color;u=uv;t=ti;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform sampler2D map;varying vec3 n,c;varying vec2 u;varying float t;void main(){vec4 q=texture2D(map,u);'+(leaf?'if(q.a<.4)discard;':'')+'float b=dot(sqrt(max(q.rgb*q.rgb*c,0.)),vec3(.3,.6,.1))*'+((leaf?1:.62)*(gn||1)).toFixed(3)+';vec3 m=normalize(n);gl_FragColor=vec4(b,m.x*.5+.5,'+(top===true?'-m.z':'m.y')+'*.5+.5,'+(top?'t':'1.')+');}'});
 const enc=a=>{let s='';for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode.apply(null,a.subarray(i,i+32768));return btoa(s);};
 const sc=new THREE.Scene(),shot=cam=>{const o=renderer.getRenderTarget(),cc=renderer.getClearColor(new THREE.Color()).clone(),ca=renderer.getClearAlpha();renderer.setRenderTarget(rt);renderer.setClearColor(0,0);renderer.clear();const am=renderer.autoClear,xr=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;renderer.render(sc,cam);const a=new Uint8Array(S*S*4);renderer.readRenderTargetPixels(rt,0,0,S,S,a);renderer.setRenderTarget(o);renderer.setClearColor(cc,ca);renderer.shadowMap.autoUpdate=xr;return enc(a);};
 const M=(n,top)=>[mat(BK[n].mat[0].map,false,top),mat(BK[n].mat[1].map,true,top)];`;
// 板絵：高さ 15m（針葉樹）か 12m の四角に収める
const T=[['conifer',0,15],['conifer',1.3,15],['conifer',2.7,15],['pine',.4,12],['broad',0,12],['broad',2.1,12],['zelkova',.6,13],['zelkova',2.6,13]];
if(!process.env.CANOPY)for(let i=0;i<T.length;i++)await run('t'+i,`${PRE}const m=new THREE.Mesh(BK['${T[i][0]}'].base,M('${T[i][0]}'));m.rotation.y=${T[i][1]};sc.add(m);const H=${T[i][2]},cam=new THREE.OrthographicCamera(-H/2,H/2,H,0,1,200);cam.position.set(0,5,60);cam.lookAt(0,0,0);cam.position.y=5;cam.updateMatrixWorld();return shot(cam);})()`);
// 山をおおう森：真上から見た絵（canopy）と、斜面を横から見た絵（slope）。どちらも 48m 四方で、端はくり返す。A は 針葉樹 .50〜.72、広葉樹 .78〜1（木ごとに少しずつちがう）
// もう 1 枚（_d）は、でっぱりの大きさ（m）。くぼみを暗くするのに使う（trees.py）
const FOR=`${PRE}let q=7;const r=()=>(q=q*16807%2147483647)/2147483647,W=48;
 const G=(L,k)=>[mat(BK[L].mat[0].map,false,TOP||2,k),mat(BK[L].mat[1].map,true,TOP||2,k)],mc=G('conifer',1),mb=G('broad',1);
 const dm=(map,leaf)=>new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{map:{value:map}},vertexShader:'varying vec2 u;varying vec3 w;void main(){u=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:'uniform sampler2D map;varying vec2 u;varying vec3 w;void main(){'+(leaf?'if(texture2D(map,u).a<.4)discard;':'')+'float h=clamp(('+(TOP?'w.y':'w.z+w.y*'+(1/TAN).toFixed(4))+'+8.)/32.,0.,.999)*255.;gl_FragColor=vec4(floor(h)/255.,fract(h),0.,1.);}'});
 const D=L=>[dm(BK[L].mat[0].map,false),dm(BK[L].mat[1].map,true)],dc=D('conifer'),db=D('broad');
 const DZ=TOP?W:W/TAN,L=[],n=Math.round(W*DZ/14);for(let k=0;k<n*30&&L.length<n;k++){const x=r()*W,z=r()*DZ;let ok=true;for(const o of L){let dx=Math.abs(o[0]-x),dz=Math.abs(o[1]-z);dx=Math.min(dx,W-dx);dz=Math.min(dz,DZ-dz);if(dx*dx+dz*dz<7.2)ok=false;}if(ok)L.push([x,z,r(),r(),r()]);}
 const all=[];for(const [x,z,a,s,t] of L)for(const i of [-1,0,1])for(const j of [-1,0,1]){const X=x+i*W,Z=z+j*DZ,Y=TOP?0:Z*TAN;if(X<-6||X>W+6||(TOP?(Z<-6||Z>W+6):(Y<-14||Y>W+2)))continue;const co=a<.55,m=new THREE.Mesh(BK[co?'conifer':'broad'].base,(co?mc:mb).map(o=>{const n=o.clone();n.uniforms.map.value=o.uniforms.map.value;n.uniforms.ti.value=co?.5+.22*t:.78+.22*t;return n;}));m.userData.c=co;m.position.set(X,Y,TOP?Z:-Z);m.rotation.y=a*40;m.scale.setScalar(.8+.45*s);sc.add(m);all.push(m);}
 let cam;if(TOP){cam=new THREE.OrthographicCamera(0,W,0,-W,1,100);cam.position.set(0,50,0);cam.rotation.x=-Math.PI/2;}else{cam=new THREE.OrthographicCamera(0,W,W,0,1,600);cam.position.set(0,0,200);}cam.updateMatrixWorld();if(DEP)for(const m of all)m.material=m.userData.c?dc:db;return shot(cam);})()`;
for(const [n,top] of [['canopy',1],['slope',0]].filter(o=>!process.env.ONE||process.env.ONE===o[0]))for(const d of [0,1])await run(n+(d?'_d':''),FOR.replace('(()=>{',`(()=>{const TOP=${!!top},DEP=${!!d},TAN=.62;`));
await b.close();
