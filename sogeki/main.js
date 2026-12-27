// 狙撃訓練場：進行、弾の動き、操作、画面。数値はすべてゲーム用の架空の物
import * as T from './three.min.js';
import {EYE,BENCH,LANE,H,TEX,loadTex,buildWorld,buildTargets,canvasTex} from './world.js';
import {buildRifle,SY,PIVOT} from './rifle.js';
import * as snd from './sound.js';
import {loadArms,loadTruck} from './arms.js';
const {sin,cos,abs,min,max,PI,hypot,sqrt,exp,floor,round}=Math,$=q=>document.querySelector(q),clamp=(x,a,b)=>min(b,max(a,x)),V=(x,y,z)=>new T.Vector3(x,y,z);

// ==== 調整する値（架空） ====
const U=.0012;                                            // 1 目盛の角度
const drop=d=>{const k=max(0,d/100-1);return .9*k+.22*k*k;};      // その距離で落ちる量（目盛）
const push=(d,w)=>w*d/100*.15;                            // 風で流れる量（目盛）。w は風の強さ -5〜5（右向きが +）
const TV=1/450,TK=6e-7,tof=d=>d*TV+d*d*TK,dist=t=>(-TV+sqrt(TV*TV+4*TK*t))/(2*TK);   // 弾が届くまでの秒数
const ZOOM=[4,6,8,12,16],FOV0=22,MAG=5,BREATH=6;

// ==== 訓練の課程 ====
const S=(k,d,o={})=>({k,d,shots:2,pts:[20,12],...o});
const COURSE=[
 {id:'zero',n:'まとめて当てる',en:'GROUPING',s:'100 m の紙の的に 5 発',rounds:5,max:50,sky:'day',tip:['100 m では、つまみは 0 のままで真ん中に当たります','「息を止める」で揺れが小さくなります。止めすぎると逆に揺れます','真ん中ほど点が高く、1 発 10 点までです'],
  steps:()=>[S('paper',100,{multi:1,shots:5})]},
 {id:'dist',n:'距離に合わせる',en:'KNOWN DISTANCE',s:'200〜600 m の鉄板、風なし',rounds:10,max:100,sky:'day',tip:['遠いほど弾は落ちます。右上の表の数字に「上下」のつまみを合わせます','つまみを回さず、目盛の線でその分だけ上をねらっても当たります','1 発目で当てると 20 点、2 発目は 12 点です'],
  steps:()=>[200,300,400,500,600].map(d=>S('steel',d))},
 {id:'wind',n:'風を読む',en:'WIND CALL',s:'300〜700 m、風が変わる',rounds:10,max:100,sky:'day',tip:['弾は風下へ流れます。表の「風1」の数字に、風の強さを掛けた分だけずらします','風が右へ吹くときは「左右」を左へ回します','赤い旗の上がり方で、風の強さが分かります'],
  steps:()=>[[300,3],[400,-3],[500,2],[600,-4],[700,3]].map(([d,w])=>S('steel',d,{w}))},
 {id:'pop',n:'起き上がる的',en:'POP-UP',s:'出ている間に撃つ。10 枚',rounds:14,max:100,sky:'day',tip:['緑の的が、数秒だけ起き上がります','つまみを回す時間はあまりありません。目盛の線を使ってねらいをずらします','5 発ごとに弾を込め直します。弾の絵を押すと早めに込められます'],
  steps:()=>[100,300,200,400,100,300,500,200,400,300].map((d,i)=>S('pop',d,{shots:9,pts:[10,10],tl:10-i*.25+d/200,w:i<5?0:1.5}))},
 {id:'move',n:'横に動く的',en:'MOVING TARGET',s:'200 m と 300 m を往復する的',rounds:10,max:100,sky:'day',tip:['弾が届くまでに的は動きます。進む先をねらいます','200 m では約 2 目盛、300 m では約 3 目盛、先をねらいます','当たると的が倒れ、また起き上がります。10 発で終わりです'],
  steps:()=>[S('move',200,{multi:1,shots:5,pts:[10],sp:1.1}),S('move',300,{multi:1,shots:5,pts:[10],sp:1.45})]},
 {id:'exam',n:'修了検定',en:'QUALIFICATION',s:'夕方。距離も風も自分で読む',rounds:20,max:100,sky:'eve',tip:['距離は、的のそばの番号板を見て読みます（4 なら 400 m）','風の数字は出ません。旗を見て決めます','1 つの的に 40 秒、2 発まで。1 発目は 10 点、2 発目は 6 点です'],
  steps:()=>[[300,1],[500,2],[200,2],[600,-2],[400,-3],[700,-1],[300,3,'move'],[500,4],[800,1],[600,-4]].map(([d,w,k])=>S(k||'pop',d,{w,tl:40,pts:[10,6],blind:1,sp:1.2}))},
 {id:'free',n:'自由練習',en:'FREE FIRE',s:'弾も時間も制限なし',rounds:Infinity,max:0,sky:'day',tip:['どの的を撃ってもかまいません','風は 40 秒ごとに変わります'],steps:()=>[{k:'free',d:0,shots:Infinity,pts:[0],multi:1}]}];
const GRADE=[[.9,'特級射手','EXPERT'],[.75,'上級射手','SHARPSHOOTER'],[.55,'射手','MARKSMAN'],[0,'不合格','UNQUALIFIED']];
const grade=(p,m)=>GRADE.find(g=>p/m>=g[0]-1e-9);
const store={get:k=>{try{return JSON.parse(localStorage['sgk_'+k]??'null');}catch(e){return null;}},set:(k,v)=>{try{localStorage['sgk_'+k]=JSON.stringify(v);}catch(e){}}};

// ==== 描画の用意 ====
const touch=matchMedia('(pointer:coarse)').matches,quest=/Quest|OculusBrowser/.test(navigator.userAgent),lite=touch||quest;
const renderer=new T.WebGLRenderer({canvas:$('#c'),antialias:true,powerPreference:'high-performance'});
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;renderer.xr.enabled=true;renderer.xr.setReferenceSpaceType('local');renderer.info.autoReset=false;
let dpr=min(devicePixelRatio||1,lite?1.75:2);renderer.setPixelRatio(dpr);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.03,9000),rig=new T.Group();cam.position.copy(EYE);rig.add(cam);scene.add(rig);
await loadTex(renderer);
const W=buildWorld(scene,lite),TG=buildTargets(scene,W);W.setSky('day',renderer);
const rifle=buildRifle(),gun=new T.Group();rifle.position.copy(PIVOT).negate();gun.add(rifle);gun.position.set(0,BENCH+.235+PIVOT.y,.03+PIVOT.z);gun.rotation.order='YXZ';scene.add(gun);

// ==== 腕と、止めてある車（あとから読み込む） ====
const HR=new T.Group(),HL=new T.Group();rifle.add(HR,HL);let arms=null;
loadArms().then(a=>{arms=a;HR.add(a.R.g);HL.add(a.L.g);}).catch(e=>console.warn('腕',e));
loadTruck(lite?1:0).then(t=>{const b=t.clone();for(const[g,x,z,ry] of[[t,-18,-72,1.0],[b,-24.5,-75,.85]]){g.position.set(x,H(x,z)+.02,z);g.rotation.y=ry;g.traverse(o=>{o.castShadow=false;});scene.add(g);const s=new T.Mesh(new T.PlaneGeometry(3.4,6.2),new T.MeshBasicMaterial({map:blobT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));s.rotation.set(-PI/2,0,ry);s.position.set(x-.3,H(x,z)+.07,z-.2);scene.add(s);}}).catch(e=>console.warn('車',e));
const blobT=canvasTex(64,64,c=>{const g=c.createRadialGradient(32,32,8,32,32,32);g.addColorStop(0,'rgba(0,0,0,.8)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,64,64);});
// 手の置き場所（銃の座標。z=後ろ +）。[位置, 向き(x,y,z)]
const PL={grip:[[.030,-.075,.105],[-.30,0,0]],bolt:[[.098,-.062,.108],[.22,.30,-.25]],sup:[[-.012,-.085,-.115],[.35,-.1,.0]],bag:[[-.02,-.15,.22],[.2,-.5,0]]};
const pq=(a,p,q)=>{p.set(...a[0]);q.setFromEuler(new T.Euler(...a[1],'YXZ')).multiply(YPI);},YPI=new T.Quaternion(0,1,0,0),p1=new T.Vector3(),p2=new T.Vector3(),q1=new T.Quaternion(),q2=new T.Quaternion(),shd=new T.Vector3(),pol=new T.Vector3(),ez=t=>t*t*(3-2*t);
function armStep(dt){
  if(!arms)return;const show=mode!=='menu'||!vrOn,gr=!vrOn||A.grab;HR.visible=show&&gr&&A.st<1;HL.visible=!vrOn&&A.st<1;if(vrOn){vrHand(arms.L,HL,hands.left,-1,dt);if(!gr)vrHand(arms.R,HR,hands.right,1,dt);}
  const b=bolt,q=(a,c)=>clamp((b-a)/(c-a),0,1);
  if(HR.visible&&gr){const k=ez(q(.24,.42))-ez(q(1.14,1.36));arms.R.pose(k>.5?'hook':'grip',k>.5?null:'trig',A.trg||0,min(1,dt*20));pq(PL.grip,p1,q1);pq(PL.bolt,p2,q2);const bz=rifle.bolt.position.z,up=rifle.bolt.rotation.z;p2.z+=bz;p2.y+=up*.045;p2.x-=up*.012;p1.lerp(p2,k);q1.slerp(q2,k);p1.y+=.02*sin(k*PI);p1.x+=.02*sin(k*PI);arms.R.g.position.copy(p1);arms.R.g.quaternion.copy(q1);
    rifle.updateWorldMatrix(true,false);if(vrOn)headPt(shd,.17);else rifle.localToWorld(shd.set(.21,-.17,.46));arms.R.ik(shd,pol.set(.8,-.75,.1).normalize());}
  if(HL.visible&&!vrOn){arms.L.pose('cup',null,0,1);pq(PL.sup,p1,q1);arms.L.g.position.copy(p1);arms.L.g.quaternion.copy(q1);rifle.updateWorldMatrix(true,false);rifle.localToWorld(shd.set(-.2,-.2,.44));arms.L.ik(shd,pol.set(-.75,-.75,0).normalize());}
}
function vrHand(a,G,h,s,dt){            // VR で何も持っていない手は、コントローラーに付いてくる
  G.visible=!!h?.src&&(s<0||!A.grab);if(!G.visible)return;const t=h.src.gamepad?.buttons[0]?.value||0;a.pose(s>0?'point':'rest',s>0?'trig':'grip',s>0?t*.5:t,min(1,dt*18));
  p1.set(-.03*s,.066*sin(.36),-.066*cos(.36)).applyQuaternion(YPI);h.c.updateWorldMatrix(true,false);h.c.localToWorld(p1);h.c.getWorldQuaternion(q1).multiply(YPI).multiply(q2.setFromAxisAngle(p2.set(1,0,0),.36));
  G.updateWorldMatrix(true,false);G.worldToLocal(p1);a.g.position.copy(p1);a.g.quaternion.copy(G.getWorldQuaternion(q2).invert().multiply(q1));headPt(shd,.17*s);a.ik(shd,pol.set(.7*s,-.8,.1).normalize());}
const headPt=(v,x)=>{cam.getWorldPosition(v);v.y-=.2;v.x+=x;v.z+=.1;return v;};

// ==== スコープ ====
const scCam=new T.PerspectiveCamera(3,1,.6,9000);let RT=null;
const setRT=n=>{if(RT&&RT.width===n)return;RT?.dispose();RT=new T.WebGLRenderTarget(n,n,{type:T.HalfFloatType,samples:4});scU.t.value=RT.texture;};
const rc=document.createElement('canvas');rc.width=rc.height=1024;const rtx=new T.CanvasTexture(rc);rtx.anisotropy=8;let rkey='';
function reticle(z){                                       // 目盛の線。倍率に合わせて描き直す
  const k=[z.toFixed(2),A.el,A.wd,vrOn,W.eve].join();if(k===rkey)return;rkey=k;
  const c=rc.getContext('2d'),u=512*U/Math.tan(FOV0/z*PI/360),X=(x,y,w,h)=>c.fillRect(512+x-w/2,512+y-h/2,w,h);c.clearRect(0,0,1024,1024);c.fillStyle='#07080a';
  const n=floor(500/u),g=min(u*.55,16);
  for(const s of[-1,1]){X(s*(g+(512-g)/2),0,512-g,2.2);X(0,s*(g+(512-g)/2),2.2,512-g);X(s*(max(u*15,330)+150),0,300,7);}X(0,max(u*20,390)+150,7,300);
  c.font='700 21px Arial';c.textBaseline='middle';
  for(let i=1;i<=n;i++)for(const s of[-1,1]){const b=i%5===0,L=b?26:13;if(!b&&u<11&&i%5)continue;X(s*i*u,0,2,L);if(i<=5||s>0||b)X(0,s*i*u,L,2);if(b){c.textAlign='center';c.fillText(i,512+s*i*u,512+30);c.textAlign='left';c.fillText(i,512+20,512+s*i*u);}}
  if(u>=18)for(let y=1;y<=n;y++)for(let x=1;x<=3;x++)if(y%2===0)for(const s of[-1,1])X(s*x*u*2,y*u,3.2,3.2);       // 風の分をずらすための点
  c.fillStyle=W.eve?'#ff3a1c':'#07080a';c.beginPath();c.arc(512,512,3.6,0,7);c.fill();
  if(vrOn){c.fillStyle='rgba(10,11,8,.72)';c.fillRect(352,880,320,44);c.fillStyle='#f0e4c6';c.font='700 27px Arial,sans-serif';c.textAlign='center';c.fillText(`×${ZOOM[A.z]}  上下 ${A.el.toFixed(1)}  ${wdT()}`,512,903);}
  rtx.needsUpdate=true;
}
const scU={t:{value:null},r:{value:rtx},tm:{value:0},hz:{value:.0},off:{value:new T.Vector2()},asp:{value:new T.Vector4(1,1,0,0)},on:{value:1},bg:{value:null},bo:{value:new T.Vector2()}};const BG=new T.WebGLRenderTarget(384,384,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});scU.bg.value=BG.texture;let bgT=0;
const SCF=`uniform sampler2D t,r;uniform float tm,hz,on;
 vec3 view(vec2 q){float l=length(q);vec2 u=q*(1.-.018*l*l);
  float a=sin(u.y*46.-tm*5.+sin(u.x*17.+tm*2.)*1.4)+sin(u.y*83.-tm*8.3+u.x*21.);u+=vec2(a*.35,a*.6)*hz;     // かげろう
  vec2 e=q*.0022*l*l;vec3 c=vec3(texture2D(t,(u+e)*.5+.5).r,texture2D(t,u*.5+.5).g,texture2D(t,(u-e)*.5+.5).b);
  c*=vec3(.97,1.,.985);vec4 m=texture2D(r,q*.5+.5);c=mix(c,m.rgb/max(m.a,.01)*(m.r>.5*m.a?1.6:1.),m.a*.94);return c;}`;
const flatM=new T.ShaderMaterial({uniforms:scU,depthTest:false,depthWrite:false,fog:false,vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:SCF+`uniform vec4 asp;uniform vec2 off,bo;uniform sampler2D bg;varying vec2 v;void main(){vec2 q=(v-asp.zw)*asp.xy;float l=length(q);vec3 c=vec3(0.);
  if(l<1.){c=view(q);c*=smoothstep(1.,.955,l)*(1.-.28*l*l*l);c*=smoothstep(1.28,.98,length(q+off));c+=vec3(.9,.95,1.)*.010*smoothstep(.2,1.,l)*(1.+q.y);}
  else{vec2 b=clamp(q*vec2(.27)+bo+.5,.002,.998);vec3 o=vec3(0.);for(int i=0;i<6;i++){float a=float(i)*1.0472;o+=textureLod(bg,b+vec2(cos(a),sin(a))*.018,3.2).rgb;}o*=.115;                  // 筒の外は、ぼけた景色
    float e=smoothstep(1.13,1.34,l);vec3 rm=vec3(.010,.0105,.012)+vec3(.075,.078,.082)*exp(-pow((l-1.035)*40.,2.))*(.45+.55*(q.y+q.x*.5)/l)+vec3(.03,.031,.034)*exp(-pow((l-1.15)*13.,2.))*(.5+.5*(q.y+q.x*.5)/l);c=mix(rm,o,e);}
  gl_FragColor=vec4(c*on,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
const flat=new T.Mesh(new T.PlaneGeometry(2,2),flatM);flat.frustumCulled=false;const fsc=new T.Scene(),fcam=new T.Camera();fsc.add(flat);
const lensM=new T.ShaderMaterial({uniforms:scU,fog:false,vertexShader:'varying vec2 v;varying vec3 e;void main(){v=position.xy/.0208;e=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:SCF+`varying vec2 v;varying vec3 e;void main(){vec2 o=e.xy/.0208;float z=clamp(abs(e.z-.11)-.05,0.,.4);float l=length(v);
  float s=smoothstep(1.12,.9,length(v+o*1.15)/max(.2,1.25-z*2.6))*smoothstep(1.,.95,l)*step(0.,e.z);vec3 c=view(v)*s*on+vec3(.004,.004,.006);
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
const darkM=new T.MeshStandardMaterial({color:0x0c1218,metalness:.9,roughness:.12});rifle.lens.material=darkM;setRT(1024);

// ==== 状態 ====
const A={yaw:0,pitch:-.012,sy:0,sp:0,el:0,wd:0,z:2,zc:8,scope:false,st:0,br:BREATH,hold:false,over:0,kick:0,kv:0,ky:0,ph:0,t:0};   // ねらい
const wdT=()=>A.wd?(A.wd<0?'左 ':'右 ')+abs(A.wd).toFixed(1):'左右 0.0';
let vrOn=false,mode='menu',R=null,wind=0,windTo=0,windT=0,bolt=9,reloadT=0,mag=MAG,bullets=[],msg='',msgT=0,msgHit=false,now=0,paused=false,late=[];
const after=(s,f)=>late.push([now+s,f]);
function tell(s,o={}){msg=s;msgT=o.t||3.5;msgHit=!!o.hit;if(o.en)snd.say(o.en);}

// ==== 進行 ====
const find=(k,d)=>TG.find(t=>t.kind===k&&t.d===d);
function resetTargets(){for(const t of TG){t.clean();t.want=0;t.sp=0;t.down=0;if(t.kind==='pop'||t.kind==='move')t.up=0;}}
function choose(id){mode='brief';R={c:COURSE.find(c=>c.id===id)};paused=false;W.eve=R.c.sky==='eve';W.setSky(R.c.sky,renderer);renderer.shadowMap.needsUpdate=true;resetTargets();setScope(false);showCard();}
function begin(){snd.start();const c=R.c;R={c,steps:c.steps(),i:-1,left:c.rounds,shots:0,hits:0,score:0,best:store.get(c.id),wait:2.2,cur:null,log:[]};mag=min(MAG,c.rounds);reloadT=0;bolt=9;bullets=[];late=[];A.el=A.wd=0;A.yaw=0;A.pitch=-.012;mode='live';paused=false;windTo=0;
  tell(c.id==='free'?'撃ち方、始め':'用意',{en:c.id==='free'?'The range is hot. Fire at will.':'Shooter, ready.'});showCard();if(vrOn)A.grab=false;}
function next(){
  const o=R.cur;if(o?.T&&(o.k==='pop'||o.k==='move'))o.T.want=0;
  R.i++;const s=R.steps[R.i];if(!s)return finish();
  R.cur=s;s.used=0;s.t=0;s.T=s.k==='free'?null:find(s.k,s.d);if(s.w!==undefined)windTo=s.w;
  if(s.k==='free'){for(const t of TG)if(t.kind==='pop')t.want=1;const m=find('move',300);m.want=1;m.sp=1.3;const n=find('move',200);n.want=1;n.sp=1;return;}
  if(s.k==='pop'||s.k==='move')s.T.want=1;if(s.k==='move')s.T.sp=s.sp;snd.beep(1);
  const side=s.T.g.position.x/s.d,dir=side<-.012?'左寄り':side>.012?'右寄り':'正面';
  tell(s.blind?`的が出た。${dir}`:s.k==='paper'?'100 m、紙の的。5 発':s.k==='move'?`${s.d} m、動く的。5 発`:`${s.d} m、${s.k==='pop'?'起き上がる的':'鉄板'}`,{en:s.blind?'Target up. Find it and engage.':`Target, ${s.d} meters. Send it when ready.`,t:4});
}
function finish(){
  mode='end';A.hold=false;const c=R.c,old=store.get(c.id);R.g=grade(R.score,c.max);R.rec=!old||R.score>old.p;if(R.rec)store.set(c.id,{p:R.score,m:c.max});
  resetTargets();windTo=0;setScope(false);snd.beep(2,760);snd.say(`Cease fire. ${R.g[2]==='UNQUALIFIED'?'You did not qualify. Try again.':'You qualified '+R.g[2].toLowerCase()+'.'}`);document.exitPointerLock?.();showCard();
}
function toMenu(){mode='menu';R=null;bullets=[];late=[];paused=false;resetTargets();windTo=2;W.eve=false;W.setSky('day',renderer);setScope(false);document.exitPointerLock?.();showCard();}
function setPause(p){if(mode!=='live'||paused===p)return;paused=p;A.hold=false;if(p)document.exitPointerLock?.();showCard();}

// ==== 撃つ ====
const dirOf=(y,p)=>V(sin(y)*cos(p),sin(p),-cos(y)*cos(p));
const muzzle=V(0,0,-1.05),tmp=V(0,0,0),tmp2=V(0,0,0);
function fire(){
  if(mode!=='live'||paused||reloadT>0||bolt<1.42)return;
  if(R.wait>0&&R.i<0)return;
  if(mag<=0||R.left<=0){snd.empty();if(R.left>0)reload();return;}
  mag--;R.left--;R.shots++;bolt=0;const s=R.cur;if(s)s.used++;
  const o=gun.localToWorld(V(0,SY,-.3).sub(PIVOT));
  bullets.push({o,y:A.fy,p:A.fp,el:A.el,wd:A.wd,w:wind,t:0,s:0,step:s,n:s?.used||1,pos:o.clone(),trail:0});
  snd.shot();snd.bolt();A.kv+=vrOn?.55:1.25;A.ky+=(Math.random()-.35)*.010;A.kr=(Math.random()-.5)*.05+.02;A.shk=1;A.trg=1;
  rifle.localToWorld(tmp.copy(muzzle));const d=dirOf(A.fy,A.fp);
  flash.position.copy(tmp).addScaledVector(d,.12);flash.material.opacity=1;flash.material.rotation=Math.random()*6;flash.scale.setScalar(.5+Math.random()*.25);
  for(let i=0;i<5;i++)puff(tmp2.copy(tmp).addScaledVector(d,.1+i*.17),{c:0xcfc9bd,a:A.scope?.09:.3,s:.1+i*.03,g:.9,l:.7+Math.random()*.4,v:V(d.x+(Math.random()-.5)*.8,.25,d.z*(1.4-i*.2))});
  for(const e of[-1,1])puff(tmp2.copy(tmp),{c:0xcfc9bd,a:.35,s:.08,g:1.3,l:.45,v:V(e*2.4,.1,.2)});
  for(let i=0;i<4;i++)puff(tmp2.set(tmp.x+(Math.random()-.5)*1.6,H(tmp.x,-2.4)+.25,-2.3-Math.random()*1.2),{c:DUST(),a:.34,s:.4,g:.9,l:1.6,v:V((Math.random()-.5)*.7,.35,-.6)});
  try{navigator.vibrate?.(40);}catch(e){}buzz(.9,90);
  after(.72,()=>{eject();after(.45,snd.brass);});if(mag===0&&R.left>0)after(1.2,reload);
}
function reload(){if(mode!=='live'||reloadT>0||mag>=min(MAG,R.left))return;reloadT=2;snd.reload();}
function posAt(b,s,v){const p=b.p+(b.el-drop(s))*U,y=b.y+(b.wd+push(s,b.w))*U;return v.set(b.o.x+Math.tan(y)*s,b.o.y+Math.tan(p)*s,b.o.z-s);}
const pa=V(0,0,0),pb=V(0,0,0);
function stepBullet(b,dt){
  b.t+=dt;const to=dist(b.t),T0=b.step?.T;
  while(b.s<to&&!b.end){const n=min(to,b.s+3);posAt(b,b.s,pa);posAt(b,n,pb);
    for(const t of TG){if(abs(t.g.position.z-pa.z)>8)continue;const ny=t.g.rotation.y,nx=sin(ny),nz=cos(ny),g=t.g.position,a=(pa.x-g.x)*nx+(pa.z-g.z)*nz,c=(pb.x-g.x)*nx+(pb.z-g.z)*nz;if(!(a>0&&c<=0))continue;
      const f=a/(a-c),hx=pa.x+(pb.x-pa.x)*f,hy=pa.y+(pb.y-pa.y)*f,hz=pa.z+(pb.z-pa.z)*f,lx=(hx-g.x)*nz-(hz-g.z)*nx,ly=hy-g.y-t.face.position.y;
      if(t===T0){b.dx=lx;b.dy=ly-t.cy;}
      if(b.dead||t.up<.75)continue;const h=t.test(lx,ly);if(h){hit(b,t,h,lx,ly,V(hx,hy,hz));b.end=true;return;}}
    if(!b.dead&&pb.y<H(pb.x,pb.z)){b.dead=true;impact(pb);}
    b.s=n;if(b.s>1500||(b.dead&&(!T0||b.s>T0.d+12)))b.end=true;}
  if(!b.dead&&!b.end){posAt(b,b.s,b.pos);while(b.trail<b.s-7){b.trail+=7;if(b.trail>25)puff(posAt(b,b.trail,tmp),{c:0xeef2f6,a:.13,s:.05+b.trail*.00022,g:.18,l:.38,v:V(0,0,0)});}}
}
function impact(p){const d=-p.z,k=.6+d*.0016;for(let i=0;i<9;i++)puff(V(p.x+(Math.random()-.5)*.3,H(p.x,p.z)+.08,p.z),{c:DUST(),a:.62,s:.14*k,g:(.7+Math.random()*.9)*k,l:.9+Math.random()*1.1,v:V((Math.random()-.5)*1.2,1.1+Math.random()*2.3,(Math.random()-.5)*.8),fall:1});after(d/340*.6,()=>snd.thud(d));}
function hit(b,t,h,x,y,p){
  t.mark(x,y);const s=b.step,live=R&&s&&s===R.cur&&mode==='live',d=t.d;
  if(t.kind==='paper')after(.15,snd.paper);else{after(d/340*.6,()=>snd.steel(d));for(let i=0;i<4;i++)puff(p.clone(),{c:0xb9b6ae,a:.5,s:.07,g:.8,l:.5,v:V((Math.random()-.5)*2,(Math.random()-.2)*1.6,.8)});}
  if(t.kind==='steel')t.sv+=3.4;else if(t.kind!=='paper'){t.down=s?.multi?2.2:1e9;t.want=0;}
  if(!live)return;b.scored=true;
  if(s.k==='free'){R.hits++;return tell(`${d} m 命中`+(h.v===2?'（頭）':''),{hit:1,en:'Hit.'});}
  if(s.hit&&!s.multi)return;if(t!==s.T)return tell('別の的に当たった',{en:'Wrong target.'});
  R.hits++;const pt=t.kind==='paper'?h.v:s.pts[min(b.n,s.pts.length)-1];R.score+=pt;s.hit=true;R.log.push(pt);
  tell(t.kind==='paper'?`${h.v} 点（${off(x,y,d)}）`:h.v===2?`頭に命中　+${pt}`:`命中　+${pt}`,{hit:1,en:t.kind==='paper'?(h.v>=9?'Center.':`${h.v}.`):h.v===2?'Head shot. Good hit.':'Hit.'});
}
const off=(x,y,d)=>{const a=round(x/d/U*2)/2,b=round(y/d/U*2)/2;return [a?`${a<0?'左':'右'}へ ${abs(a).toFixed(1)}`:'',b?`${b<0?'下':'上'}へ ${abs(b).toFixed(1)}`:''].filter(Boolean).join('、')||'ほぼ中心';};
function missed(b){const s=b.step;if(!R||mode!=='live'||!s||s!==R.cur||b.scored||s.k==='free')return;R.log.push(0);
  const w=b.dx!==undefined?off(b.dx,b.dy,s.d):'';tell(`外れ　${w==='ほぼ中心'?'わずかにそれた':w}`,{en:'Miss.'+(b.dx===undefined?'':abs(b.dy)>abs(b.dx)?(b.dy>0?' High.':' Low.'):(b.dx>0?' Right.':' Left.')),t:5});}

// ==== 煙、薬きょう ====
const puffT=canvasTex(128,128,(c)=>{const im=c.createImageData(128,128);for(let y=0;y<128;y++)for(let x=0;x<128;x++){const a=x/64-1,b=y/64-1,r=hypot(a,b),n=.5+.5*sin(x*.13+sin(y*.11)*2)*sin(y*.12+sin(x*.09)*2.2),i=(y*128+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=225+25*n-b*22;im.data[i+3]=255*max(0,1-r*(1+.35*n))**1.4;}c.putImageData(im,0,0);});
const PF=[];for(let i=0;i<110;i++){const s=new T.Sprite(new T.SpriteMaterial({map:puffT,transparent:true,depthWrite:false,opacity:0}));s.visible=false;scene.add(s);PF.push(s);}let pi=0;
const DUST=()=>W.eve?0xc99a70:0xcdb391;
function puff(p,o){const s=PF[pi=(pi+1)%PF.length];s.position.copy(p);s.material.color.set(o.c);s.material.rotation=Math.random()*6;s.o=o;s.a=0;s.visible=true;s.scale.setScalar(o.s);s.material.opacity=o.a;}
const flash=new T.Sprite(new T.SpriteMaterial({map:canvasTex(128,128,(c)=>{const im=c.createImageData(128,128);for(let y=0;y<128;y++)for(let x=0;x<128;x++){const u=x/64-1,v=y/64-1,r=hypot(u,v),w=Math.atan2(v,u),l=.34+.13*sin(w*2+.6)+.09*sin(w*5+1.9)+.06*sin(w*9+r*7),e=max(0,1-r)*exp(-Math.pow(r/l,1.7)*1.6),i=(y*128+x)*4;im.data[i]=255*min(1,e*1.5);im.data[i+1]=235*min(1,e*e*1.25+e*.25);im.data[i+2]=190*min(1,e*e*e*1.2);im.data[i+3]=255;}c.putImageData(im,0,0);}),blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:0}));flash.material.color.setScalar(2.2);scene.add(flash);
const CS=[];{const g=new T.LatheGeometry([[0,-.026],[.006,-.026],[.006,-.0245],[.0052,-.024],[.006,-.0225],[.0058,.012],[.0043,.017],[.0043,.026],[.0036,.026],[.0036,.0]].map(p=>new T.Vector2(...p)),14),m=new T.MeshStandardMaterial({color:0xc9963e,metalness:1,roughness:.28});for(let i=0;i<8;i++){const c=new T.Mesh(g,m);c.castShadow=true;c.visible=false;c.v=V(0,0,0);scene.add(c);CS.push(c);}}let ci=0;
function eject(){const c=CS[ci=(ci+1)%CS.length];rifle.localToWorld(c.position.set(.03,.012,-.08));c.v.set(1.1+Math.random()*.4,1.5+Math.random()*.4,.5+Math.random()*.4);c.rotation.set(PI/2,0,Math.random());c.w=12+Math.random()*9;c.visible=true;c.r=0;}
function fxStep(dt){
  for(const s of PF)if(s.visible){const o=s.o;s.a+=dt;const k=s.a/o.l;if(k>=1){s.visible=false;continue;}s.scale.setScalar(o.s+o.g*(1-exp(-2.6*k)));s.material.opacity=o.a*(1-k)*(1-k*.4);const q=exp(-dt*2.4);o.v.multiplyScalar(q);o.v.x+=wind*.5*dt*(o.s>.02?1:0);if(o.fall)o.v.y-=.9*dt;s.position.addScaledVector(o.v,dt);}
  if(flash.material.opacity>0)flash.material.opacity=max(0,flash.material.opacity-dt*12);
  for(const c of CS)if(c.visible&&c.r<3){c.v.y-=9.8*dt;c.position.addScaledVector(c.v,dt);c.rotation.x+=c.w*dt;c.rotation.z+=c.w*.6*dt;const on=abs(c.position.x)<.66&&c.position.z>-.75&&c.position.z<.17,f=on&&c.position.y>BENCH-.1?BENCH+.006:4.9;if(c.position.y<f&&c.v.y<0){c.position.y=f;c.v.y*=-.35;c.v.x*=.55;c.v.z*=.55;c.w*=.4;c.r++;if(c.r===3)c.rotation.set(0,Math.random()*6,PI/2);}}
}

// ==== 毎コマ ====
function setScope(on){A.scope=on;}
function dial(k){if(mode!=='live'&&mode!=='brief')return;const a=k[0],s=k[1]==='+'?1:-1;if(a==='e')A.el=clamp(A.el+s*.5,0,25);if(a==='w')A.wd=clamp(A.wd+s*.5,-8,8);if(a==='z')A.z=clamp(A.z+s,0,ZOOM.length-1);snd.dial();buzz(.25,15);}
let hbT=0;
function aimStep(dt){
  A.t+=dt;const can=mode==='live'&&!paused;
  if(A.hold&&can){if(A.br>0)A.br=max(0,A.br-dt);else A.over=min(1,A.over+dt*.7);}else{A.br=min(BREATH,A.br+dt*1.7);A.over=max(0,A.over-dt*.4);}
  if(A.hold!==A.lh){if(can)snd.breath(!A.hold);A.lh=A.hold;}
  const calm=A.hold&&A.br>0;A.amp=(A.amp??1)+((calm?.14:1+A.over*1.6)-(A.amp??1))*min(1,dt*4);if(!calm)A.ph+=dt;
  hbT-=dt;if(hbT<0){hbT=calm||A.over>.2?.86:1.05;if(can&&A.scope&&(calm||A.over>.2))snd.heart();A.hb=1;}A.hb=(A.hb||0)*exp(-dt*9);
  const k=A.amp*(vrOn?.4:1)*(A.scope||vrOn?1:.6),t=A.t;
  A.sp=k*(.00062*sin(A.ph*1.45)+.00022*sin(t*2.9+1)+.00012*sin(t*6.7))+.00009*A.hb;A.sy=k*(.00034*sin(A.ph*.72+.6)+.00022*sin(t*2.1)+.00012*sin(t*5.9+2));
  A.kv+=(-A.kick*150-A.kv*19)*dt;A.kick+=A.kv*dt;A.ky*=exp(-dt*5);A.kr=(A.kr||0)*exp(-dt*7);A.shk=(A.shk||0)*exp(-dt*11);A.trg=max(0,(A.trg||0)-dt*3.5);
  A.fy=A.yaw+A.sy+A.ky;A.fp=A.pitch+A.sp+max(0,A.kick)*.55+A.shk*.0016*sin(A.t*95);
  gun.rotation.y=-A.fy;gun.rotation.x=A.fp;rifle.position.copy(PIVOT).negate();rifle.position.z+=max(0,A.kick)*.62;rifle.rotation.z=A.kr*(vrOn?.3:1);
  A.zc+=(ZOOM[A.z]-A.zc)*min(1,dt*12);if(abs(A.zc-ZOOM[A.z])<.02)A.zc=ZOOM[A.z];
  bolt+=dt;const b=bolt,q=(a,c)=>clamp((b-a)/(c-a),0,1),back=q(.55,.7)-q(.85,.98),up=q(.4,.52)-q(1.02,1.12);rifle.bolt.position.z=back*.085;rifle.bolt.rotation.z=up*1.05;
  rifle.elev.rotation.y=-A.el*.314;rifle.wind.children.forEach(m=>m.rotation.y=-A.wd*.314);
  armStep(dt);
}
function tgStep(dt){
  for(const t of TG){
    if(t.kind==='steel'){t.sv+=(-t.sw*46-t.sv*1.7)*dt;t.sw+=t.sv*dt;t.face.rotation.x=-t.sw*.3;}
    else if(t.kind!=='paper'){if(t.down>0&&t.down<1e8){t.down-=dt;if(t.down<=0&&(t.kind==='move'?t.sp:1)&&mode==='live')t.want=1;}t.up=clamp(t.up+(t.want?1:-1)*dt*3.2,0,1);t.face.rotation.x=-(1-t.up*t.up*(3-2*t.up))*PI/2*.98;t.face.visible=t.up>0;
      if(t.kind==='move'&&t.sp){t.dr??=1;t.g.position.x+=t.sp*t.dr*dt;if(abs(t.g.position.x-t.c)>t.span)t.dr=-Math.sign(t.g.position.x-t.c);t.g.position.y=H(t.g.position.x,t.g.position.z)+.08;}}}
}
let farT=8;
function play(dt){
  now+=dt;if(msgT>0)msgT-=dt;late=late.filter(l=>l[0]>now||(l[1](),false));
  if(reloadT>0){reloadT-=dt;if(reloadT<=0)mag=min(MAG,R?.left??MAG);}
  if(abs(windTo-wind)>.01)wind+=Math.sign(windTo-wind)*min(abs(windTo-wind),dt*5);W.wv.value=wind;snd.wind(wind);if((farT-=dt)<0){farT=6+Math.random()*16;if(mode==='live')snd.far();}
  for(const b of bullets)stepBullet(b,dt);const done=bullets.filter(b=>b.end);bullets=bullets.filter(b=>!b.end);done.forEach(missed);
  fxStep(dt);tgStep(dt);
  if(mode!=='live')return;const s=R.cur;
  if(R.wait>0){R.wait-=dt;if(R.wait<=0)next();return;}
  if(!s)return;s.t+=dt;
  if(s.k==='free'){windT-=dt;if(windT<=0){windT=40;windTo=round((Math.random()*8-4)*2)/2;}return;}
  const fly=bullets.some(b=>b.step===s),to=s.tl&&s.t>s.tl;
  if(!fly&&((s.hit&&!s.multi)||s.used>=s.shots||to||(R.left<=0))){if(to&&!s.hit&&!s.used)tell('時間切れ',{en:'Time.'});if(R.left<=0)R.i=1e3;R.wait=s.hit?1.7:2.6;R.cur=s;if(s.T.want)s.T.want=s.multi?1:0;if(R.i>=1e3)R.steps=[];}
}
const info=()=>{const s=R?.cur,c=R?.c;return {name:c?.n,step:s&&s.k!=='free'&&R.i<99?`${R.i+1}/${R.steps.length}`:'',score:c?.max?`${R.score} 点`:`命中 ${R?.hits||0}`,d:s?.blind?'距離は番号板で読む':s?.d?`${s.d} m`:'',w:s?.blind?'風は旗で読む':abs(wind)<.25?'風 なし':`風 ${wind<0?'左':'右'}へ ${abs(windTo).toFixed(1)}`,tl:s?.tl&&R.wait<=0?max(0,Math.ceil(s.tl-s.t)):null,left:R?.left};};

// ==== 普通の画面 ====
const hud={k:''};
function ui(){
  const live=mode==='live'&&!vrOn;$('#hud').hidden=!live||paused;if(!live)return;const i=info();
  const k=[JSON.stringify(i),A.el,A.wd,A.z,mag,msgT>0?msg:'',A.scope,reloadT>0].join('|');
  if(k!==hud.k){hud.k=k;$('#stat').innerHTML=`<b>${i.name}</b> ${i.step}<br>${i.score}${i.left<1e9?`　残り ${i.left} 発`:''}<br>${i.d}${i.d?'　':''}${i.w}${i.tl!==null?`<br><b>あと ${i.tl} 秒</b>`:''}`;
    $('#msg').hidden=!(msgT>0);$('#msg').textContent=msg;$('#msg').classList.toggle('hit',msgHit);
    $('#ve').innerHTML=`<small>上下</small>${A.el.toFixed(1)}`;$('#vw').innerHTML=`<small>左右</small>${A.wd?(A.wd<0?'左':'右')+abs(A.wd).toFixed(1):'0.0'}`;$('#vz').textContent='×'+ZOOM[A.z];
    $('#am').innerHTML=reloadT>0?'装てん中':[...Array(MAG)].map((_,j)=>`<i class="${j<mag?'':'no'}"></i>`).join('');$('#sc').textContent=A.scope?'のぞくのをやめる':'スコープ';
    const cd=R.cur?.blind?0:R.cur?.d;$('#tab').innerHTML='<table class="num"><tr><th>距離<th>上下<th>風1</tr>'+Object.keys(LANE).map(d=>`<tr class="${+d===cd?'on':''}"><td>${d}<td>${(round(drop(+d)*2)/2).toFixed(1)}<td>${push(+d,1).toFixed(2)}</tr>`).join('')+'</table>';}
  $('#br i').style.transform=`scaleX(${A.br/BREATH})`;$('#br i').style.background=A.br<=0?'#ef7d2a':'';$('#dot').hidden=A.st>.5;
  // 的の場所の目印
  const s=R.cur,a=$('#arw');let show=s?.T&&R.wait<=0&&!s.hit&&(!s.blind||s.t>9)||(s?.T&&s.multi);if(show){const p=s.T.g.position,yy=Math.atan2(p.x,-(p.z-EYE.z)),pp=Math.atan2(p.y+1.2-EYE.y,hypot(p.x,p.z)),w=innerWidth,h=innerHeight;
    let x,y;if(A.st<=.5){const f=h/2/Math.tan(cam.fov*PI/360);x=(yy-A.fy)*f;y=-(pp-A.fp)*f-22;a.textContent='▼';if(abs(x)>w/2-30){x=Math.sign(x)*(w/2-30);a.textContent=x<0?'◀':'▶';}}
    else{const r=ringR(),f=r/Math.tan(FOV0/A.zc*PI/360);x=(yy-A.fy)*f;y=-(pp-A.fp)*f;const l=hypot(x,y);if(l<r*.85)show=false;else{x*=r*.88/l;y*=r*.88/l;a.textContent=abs(x)>abs(y)?(x<0?'◀':'▶'):(y<0?'▲':'▼');}}
    if(show){a.style.left=w/2+x+'px';a.style.top=h/2*(1-(A.st>.5?scU.asp.value.w:0))+y+'px';}}a.hidden=!show;
}
const ringR=()=>min(innerWidth,innerHeight)*(innerHeight>innerWidth?.5:.485);
function card(html){const c=$('#card');c.hidden=!html;if(html)c.firstElementChild.innerHTML=html;}
function showCard(){
  if(vrOn){card('');$('#menu').hidden=true;return;}
  $('#menu').hidden=mode!=='menu';if(mode==='menu')menu();const c=R?.c;
  card(mode==='brief'?`<h2>${c.n}</h2><ul>${c.tip.map(t=>`<li>${t}</li>`).join('')}</ul>${touch?'':'<ul><li>マウスでねらう、左クリックで撃つ、右クリックでスコープ、ホイールで倍率</li><li>Shift で息を止める、矢印キーでつまみ、R で弾を込める、Esc で一時停止</li></ul>'}<div class="row"><button class="btn go" data-a="begin">始める</button><button class="btn" data-a="menu">課程を選び直す</button></div>`
   :mode==='end'?`<h2>${c.n}　結果</h2><p class="big num">${R.score}<small style="font-size:18px"> / ${c.max} 点</small></p><p class="gr">${R.g[1]}　${R.g[2]}</p><p>${R.shots} 発撃って ${R.hits} 発命中${R.rec?'　自己最高':''}</p><div class="row"><button class="btn go" data-a="begin">もう一度</button><button class="btn" data-a="menu">課程を選ぶ</button></div>`
   :paused?`<h2>一時停止</h2><div class="row"><button class="btn go" data-a="resume">続ける</button><button class="btn" data-a="begin">最初から</button><button class="btn" data-a="menu">課程を選ぶ</button></div>`:'');
}
function menu(){$('#list').innerHTML=COURSE.map((c,i)=>{const b=store.get(c.id);return `<button data-c="${c.id}"><i class="num">${i+1}</i><span><b>${c.n}</b><small>${c.s}</small></span><em>${b&&c.max?`${b.p} / ${c.max}<br>${grade(b.p,c.max)[1]}`:''}</em></button>`;}).join('');$('#vo').textContent='教官の声（英語）：'+(localStorage.sgkVoice==='0'?'なし':'あり');}
const act={begin:()=>{begin();if(!touch&&!vrOn)try{$('#c').requestPointerLock()?.catch?.(()=>{});}catch(e){}},menu:toMenu,resume:()=>setPause(false)};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.c){snd.start();snd.ui();choose(b.dataset.c);}else if(b.dataset.a){snd.ui();act[b.dataset.a]();}});
$('#vo').onclick=()=>{localStorage.sgkVoice=localStorage.sgkVoice==='0'?'1':'0';menu();};$('#pause').onclick=()=>setPause(true);$('#sc').onclick=()=>setScope(!A.scope);$('#am').onclick=reload;
for(const b of document.querySelectorAll('[data-d]')){let t;const stop=()=>clearTimeout(t);b.onpointerdown=e=>{e.preventDefault();const f=n=>{dial(b.dataset.d);t=setTimeout(()=>f(n+1),n?85:360);};f(0);};b.onpointerup=b.onpointercancel=b.onpointerleave=stop;}
{const b=$('#br');b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);A.hold=true;};b.onpointerup=b.onpointercancel=()=>A.hold=false;}
// 画面をなぞってねらう。「撃つ」の上から指を動かしてもねらえる
const drags=new Map(),look=(dx,dy)=>{const k=(A.scope?FOV0/A.zc*PI/180/(ringR()*2)*.8:cam.fov*PI/180/innerHeight*.75);A.yaw=clamp(A.yaw+dx*k,-.3,.3);A.pitch=clamp(A.pitch-dy*k,-.14,.1);};
for(const el of[$('#c'),$('#fire')]){el.addEventListener('pointerdown',e=>{if(mode!=='live'||paused)return;e.preventDefault();if(e.pointerType==='mouse'&&el.id==='c'){if(document.pointerLockElement){if(e.button===0)fire();if(e.button===2)setScope(!A.scope);return;}try{el.requestPointerLock()?.catch?.(()=>{});}catch(e){}if(e.button===2)setScope(!A.scope);}
   el.setPointerCapture(e.pointerId);drags.set(e.pointerId,[e.clientX,e.clientY]);if(el.id==='fire')fire();});
  el.addEventListener('pointermove',e=>{if(document.pointerLockElement)return;const d=drags.get(e.pointerId);if(!d)return;look(e.clientX-d[0],e.clientY-d[1]);d[0]=e.clientX;d[1]=e.clientY;});
  for(const n of['pointerup','pointercancel'])el.addEventListener(n,e=>drags.delete(e.pointerId));}
document.addEventListener('mousemove',e=>{if(document.pointerLockElement&&mode==='live'&&!paused)look(clamp(e.movementX,-200,200),clamp(e.movementY,-200,200));});
let locked=false;document.addEventListener('pointerlockchange',()=>{if(locked&&!document.pointerLockElement)setPause(true);locked=!!document.pointerLockElement;});
addEventListener('contextmenu',e=>e.preventDefault());addEventListener('wheel',e=>{if(mode==='live')dial(e.deltaY<0?'z+':'z-');},{passive:true});
addEventListener('keydown',e=>{const m={ArrowUp:'e+',ArrowDown:'e-',ArrowLeft:'w-',ArrowRight:'w+'}[e.key];if(mode!=='live')return;if(m){dial(m);e.preventDefault();}else if(e.repeat)return;else if(e.key==='Shift')A.hold=true;else if(e.code==='Space'){fire();e.preventDefault();}else if(e.code==='KeyR')reload();else if(e.code==='KeyE')setScope(!A.scope);else if(e.key==='Escape'||e.code==='KeyP')setPause(!paused);});
addEventListener('keyup',e=>{if(e.key==='Shift')A.hold=false;});document.addEventListener('visibilitychange',()=>{if(document.hidden&&!vrOn)setPause(true);});
for(const n of['gesturestart','dblclick','selectstart'])document.addEventListener(n,e=>e.preventDefault());
document.addEventListener('touchmove',e=>{if(!e.target.closest('#menu,#card'))e.preventDefault();},{passive:false});
function size(){if(renderer.xr.isPresenting)return;const w=innerWidth,h=innerHeight,p=h>w;renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);cam.aspect=w/h;const r=ringR();scU.asp.value.set(w/2/r,h/2/r,0,p?.16:0);setRT(clamp(round(r*2*dpr/64)*64,512,lite?1024:1536));}
addEventListener('resize',size);

// ==== VR ====
const pc=document.createElement('canvas');pc.width=1200;pc.height=900;const ptx=new T.CanvasTexture(pc);ptx.colorSpace=T.SRGBColorSpace;ptx.anisotropy=8;
const panel=new T.Mesh(new T.PlaneGeometry(.72,.54),new T.MeshBasicMaterial({map:ptx,toneMapped:false,fog:false}));panel.position.set(-.62,BENCH+.42,-.42);panel.lookAt(EYE);panel.visible=false;scene.add(panel);let btns=[],pkey='',phov=-1;
function drawPanel(){
  const i=mode==='live'?info():{},k=[mode,paused,JSON.stringify(i),A.el,A.wd,A.z,mag,msgT>0?msg:'',phov,A.grab,reloadT>0].join('|');if(k===pkey)return;pkey=k;
  const c=pc.getContext('2d'),F=(s,b=700)=>c.font=`${b} ${s}px "Noto Sans JP","Noto Sans CJK JP",sans-serif`,X=(t,x,y,col='#e6dcc3',al='left')=>{c.fillStyle=col;c.textAlign=al;c.fillText(t,x,y);};btns=[];c.textBaseline='alphabetic';
  c.fillStyle='#1b1c14';c.fillRect(0,0,1200,900);c.fillStyle='#ef7d2a';c.fillRect(0,0,1200,10);
  const B=(t,x,y,w,h,f,go)=>{const n=btns.length;btns.push({x,y,w,h,f});c.fillStyle=phov===n?'#4a4b36':go?'#ef7d2a':'#2a2b1e';c.fillRect(x,y,w,h);F(38);X(t,x+w/2,y+h/2+14,go&&phov!==n?'#1a0e04':'#e6dcc3','center');};
  if(mode==='menu'){F(52,900);X('狙撃訓練場',50,86);F(26,500);X('右手の光を合わせて、引き金で選ぶ',50,128,'#a89f88');
    COURSE.forEach((o,n)=>{const y=152+n*90,b=store.get(o.id),h=btns.length;btns.push({x:50,y,w:1100,h:82,f:()=>choose(o.id)});c.fillStyle=phov===h?'#4a4b36':'#26271b';c.fillRect(50,y,1100,82);F(40,900);X(n+1,74,y+55,'#ef7d2a');F(34);X(o.n,130,y+53);F(25,500);X(o.s,480,y+51,'#a89f88');if(b&&o.max){F(27);X(`${b.p}  ${grade(b.p,o.max)[1]}`,1128,y+52,'#e6dcc3','right');}});
  }else if(mode==='brief'||paused){F(50,900);X(paused?'一時停止':R.c.n,50,90);F(27,500);const L=[...(paused?[]:R.c.tip),'右のグリップ：銃を持つ・放す　右の引き金：撃つ','左の引き金：息を止める　左スティック：つまみ','右スティック上下：倍率　A：弾を込める　B：一時停止','X：座る位置を合わせ直す'];let y=150;
    for(const t of L){let s='';X('・',50,y);for(const ch of t){if(c.measureText(s+ch).width>1060){X(s,82,y);s='';y+=38;}s+=ch;}X(s,82,y);y+=50;}
    B(paused?'続ける':'始める',50,770,480,96,()=>paused?setPause(false):begin(),1);B('課程を選ぶ',560,770,400,96,toMenu);
  }else if(mode==='end'){F(46,900);X(`${R.c.n}　結果`,50,90);F(150,900);X(R.score,50,270);F(46);X(`/ ${R.c.max} 点`,360,266);F(56,900);X(`${R.g[1]}  ${R.g[2]}`,50,370,'#ef7d2a');F(34,500);X(`${R.shots} 発撃って ${R.hits} 発命中${R.rec?'　自己最高':''}`,50,440);B('もう一度',50,770,480,96,begin,1);B('課程を選ぶ',560,770,400,96,toMenu);
  }else{F(38,900);X(`${i.name}  ${i.step}`,50,72);F(32);X(`${i.score}${i.left<1e9?`　残り ${i.left} 発`:''}${i.tl!==null?`　あと ${i.tl} 秒`:''}`,50,122);
    F(64,900);X(i.d||'自由',50,220,'#ef7d2a');F(44);X(i.w,50,290);F(36);X(`上下 ${A.el.toFixed(1)}　${wdT()}　×${ZOOM[A.z]}`,50,360);X(reloadT>0?'装てん中':'弾 '+'▮'.repeat(mag)+'▯'.repeat(MAG-mag),50,420,'#d9a54a');
    c.fillStyle='#26271b';c.fillRect(50,560,640,150);if(msgT>0){F(msg.length>16?30:40,900);X(msg,70,650,msgHit?'#ffb67a':'#e6dcc3');}else if(!A.grab){F(30);X('右のグリップを押して、銃を持つ',70,645);}
    F(30);X('距離',860,72,'#a89f88','right');X('上下',990,72,'#a89f88','right');X('風1',1140,72,'#a89f88','right');F(40);Object.keys(LANE).forEach((d,n)=>{const y=132+n*74,on=+d===R.cur?.d&&!R.cur.blind?'#ef7d2a':'#e6dcc3';X(d,860,y,on,'right');X((round(drop(+d)*2)/2).toFixed(1),990,y,on,'right');X(push(+d,1).toFixed(2),1140,y,on,'right');});
    B('一時停止',50,770,300,96,()=>setPause(true));}
  ptx.needsUpdate=true;
}
const hands={};for(let i=0;i<2;i++){const c=renderer.xr.getController(i),g=renderer.xr.getControllerGrip(i);rig.add(c,g);const l=new T.Line(new T.BufferGeometry().setFromPoints([V(0,0,0),V(0,0,-1)]),new T.LineBasicMaterial({color:0xef7d2a,transparent:true,opacity:.8,fog:false}));l.scale.z=1.5;c.add(l);
  const b=new T.Mesh(new T.CapsuleGeometry(.017,.075,6,14),new T.MeshStandardMaterial({color:0x2a2b2d,roughness:.6}));b.rotation.x=-1;g.add(b);
  const h={c,g,l,b,p:V(0,0,0),pr:{}};c.addEventListener('connected',e=>{h.src=e.data;hands[e.data.handedness]=h;});c.addEventListener('disconnected',()=>{if(hands[h.src?.handedness]===h)delete hands[h.src.handedness];h.src=null;});}
const buzz=(a,ms)=>{if(!vrOn)return;try{hands.right?.src?.gamepad?.hapticActuators?.[0]?.pulse(a,ms);}catch(e){}};
let recal=0;function recenter(fr){const p=fr?.getViewerPose(renderer.xr.getReferenceSpace());if(!p)return false;const o=p.transform.orientation,q=new T.Quaternion(o.x,o.y,o.z,o.w),e=new T.Euler().setFromQuaternion(q,'YXZ'),h=p.transform.position;
  rig.rotation.y=-e.y;const v=V(h.x,h.y,h.z).applyAxisAngle(V(0,1,0),-e.y);rig.position.copy(V(0,BENCH+.235+SY+.07,.33)).sub(v);rig.updateMatrixWorld(true);return true;}
const ray=new T.Raycaster(),hp=V(0,0,0);let rep=0;
function vrStep(dt,fr){
  if(recal&&recenter(fr))recal=0;
  const rh=hands.right,lh=hands.left;phov=-1;const edge=(h,i)=>{const v=h?.src?.gamepad?.buttons[i],n=!!v&&(v.pressed||v.value>.6),o=h?.pr[i];if(h)h.pr[i]=n;return n&&!o;};
  if(rh){rh.g.getWorldPosition(hp);const tr=rh.src?.gamepad?.buttons[0]?.value||0;
    if(edge(rh,1)&&mode==='live'&&!paused){A.grab=!A.grab;rh.p.copy(hp);A.ty=A.yaw;A.tp=A.pitch;snd.dial();buzz(.4,30);}
    if(mode!=='live'||paused)A.grab=false;
    if(A.grab){const near=A.eye<.05;let g=near?.32:.9;if(tr>.12)g*=.3;const L=.62;A.ty=clamp(A.ty-(hp.x-rh.p.x)/L*g,-.3,.3);A.tp=clamp(A.tp-(hp.y-rh.p.y)/L*g,-.14,.1);const s=1-exp(-dt*(near?9:16));A.yaw+=(A.ty-A.yaw)*s;A.pitch+=(A.tp-A.pitch)*s;}
    rh.p.copy(hp);rh.l.visible=!A.grab;rh.b.visible=!A.grab&&!arms;if(lh)lh.b.visible=!arms;
    const T0=edge(rh,0);if(A.grab){if(T0)fire();}else{ray.ray.origin.setFromMatrixPosition(rh.c.matrixWorld);ray.ray.direction.set(0,0,-1).transformDirection(rh.c.matrixWorld);const x=ray.intersectObject(panel)[0];rh.l.scale.z=x?x.distance:1.2;
      if(x){const px=x.uv.x*1200,py=(1-x.uv.y)*900;phov=btns.findIndex(b=>px>b.x&&px<b.x+b.w&&py>b.y&&py<b.y+b.h);if(T0&&phov>=0){const f=btns[phov].f;snd.start();snd.ui();f();phov=-1;}}}
    if(edge(rh,4))reload();if(edge(rh,5))setPause(!paused);}
  if(lh){A.hold=mode==='live'&&!paused&&(lh.src?.gamepad?.buttons[0]?.value||0)>.4;if(edge(lh,4))recal=1;lh.l.visible=false;}
  rep-=dt;const ax=(h,i)=>h?.src?.gamepad?.axes[i]||0,x=ax(lh,2),y=ax(lh,3),z=ax(rh,3);let d='';if(abs(y)>.6&&abs(y)>abs(x))d=y<0?'e+':'e-';else if(abs(x)>.6)d=x<0?'w-':'w+';else if(abs(z)>.7)d=z<0?'z+':'z-';
  if(!d){rep=0;A.rn=0;}else if(rep<=0){dial(d);A.rn=(A.rn||0)+1;rep=d[0]==='z'?.45:A.rn>1?.11:.34;}
  drawPanel();
}
const VB=$('#vr');navigator.xr?.isSessionSupported('immersive-vr').then(o=>{VB.hidden=!o;}).catch(()=>{});
VB.onclick=async()=>{snd.start();try{const s=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','bounded-floor']});await renderer.xr.setSession(s);}catch(e){VB.textContent='VR を始められませんでした';}};
renderer.xr.addEventListener('sessionstart',()=>{vrOn=true;recal=1;renderer.xr.setFoveation?.(.6);panel.visible=true;rifle.lens.material=lensM;setRT(1024);A.scope=false;A.st=0;scU.off.value.set(0,0);showCard();pkey='';});
renderer.xr.addEventListener('sessionend',()=>{vrOn=false;A.hold=A.grab=false;panel.visible=false;rifle.lens.material=darkM;rig.position.set(0,0,0);rig.rotation.y=0;rig.updateMatrixWorld(true);if(mode==='live'){paused=true;}size();showCard();});

function drawScope(){                                        // スコープの中の景色を別の絵に描く
  gun.updateMatrixWorld(true);rifle.localToWorld(scCam.position.set(0,SY,-.36));gun.getWorldQuaternion(scCam.quaternion);scCam.rotateZ(A.kr*.6);scCam.fov=FOV0/A.zc;scCam.updateProjectionMatrix();scCam.updateMatrixWorld();reticle(A.zc);
  scU.tm.value=A.t;scU.hz.value=(W.eve?.0004:.0011)*min(1.6,A.zc/8);const x=renderer.xr.enabled,o=renderer.getRenderTarget(),p=panel.visible;renderer.xr.enabled=false;rifle.visible=panel.visible=false;renderer.setRenderTarget(RT);renderer.render(scene,scCam);renderer.setRenderTarget(o);renderer.xr.enabled=x;rifle.visible=true;panel.visible=p;}
let last=0,slow=0,cnt=0;const eyeL=V(0,0,0);
function step(dt,fr){
  W.wt.value+=dt;renderer.info.reset();if(!paused)play(dt);if(vrOn)vrStep(dt,fr);if(mode==='menu'&&!vrOn){A.yaw=-.02+.03*sin(A.t*.1);A.pitch=-.03;}aimStep(paused?0:dt);
  if(vrOn){gun.updateMatrixWorld(true);const xc=renderer.xr.getCamera();let best=9;for(const c of xc.cameras){rifle.worldToLocal(eyeL.setFromMatrixPosition(c.matrixWorld));if(eyeL.z>0&&eyeL.z<.6)best=min(best,hypot(eyeL.x,eyeL.y-SY));}A.eye=best;if(best<.11&&mode==='live'){scU.on.value=1;drawScope();}else scU.on.value=0;renderer.shadowMap.needsUpdate=true;renderer.render(scene,cam);return;}
  A.st=clamp(A.st+(A.scope?1:-1)*dt*4.5,0,1);const e=ez(A.st),k=max(0,A.kick);
  if(A.st>=1){if(!bgT){bgT=1;cam.fov=50;cam.aspect=1;cam.updateProjectionMatrix();const p=gun.visible;gun.visible=false;cam.rotation.set(A.fp,-A.fy,0);renderer.setRenderTarget(BG);renderer.render(scene,cam);renderer.setRenderTarget(null);gun.visible=p;cam.aspect=innerWidth/innerHeight;A.by=A.fy;A.bp=A.fp;}scU.bo.value.set((A.fy-A.by)*1.07,(A.fp-A.bp)*1.07);if(hypot(A.fy-A.by,A.fp-A.bp)>.12)bgT=0;scU.off.value.set(A.sy*60+A.ky*26,-A.sp*60-k*3.2);scU.on.value=1;drawScope();renderer.render(fsc,fcam);}
  else{bgT=0;const port=innerHeight>innerWidth;gun.updateMatrixWorld(true);gun.localToWorld(cam.position.set((port?-.035:-.075)*(1-e),SY+(port?.15:.125)*(1-e)+A.shk*.004*sin(A.t*80),mode==='menu'?.62:.47-.38*e+k*.12).sub(PIVOT));if(mode==='menu'){cam.position.y+=.13;cam.position.x+=port?0:-.22;}cam.rotation.order='YXZ';cam.rotation.set(A.fp-(mode==='menu'?.1:0)-(port&&mode!=='menu'?.0:0),-A.fy-(mode==='menu'&&!port?-.16:0),A.kr*.35);cam.fov=(port?64:50)*(1-e)+24*e;cam.updateProjectionMatrix();
    renderer.shadowMap.needsUpdate=true;renderer.render(scene,cam);}
  ui();
}
function loop(t,fr){const dt=min(.05,(t-last)/1000||.016),raw=t-last;last=t;step(dt,fr);
  if(!vrOn&&mode==='live'&&!paused&&raw<200){slow+=raw;if(++cnt>=90){const a=slow/cnt;cnt=slow=0;if(a>25&&dpr>1){dpr=max(1,dpr-.25);size();}}}}   // 遅い機種では、画素を減らす
size();toMenu();$('#load').remove();
renderer.compile(scene,cam);drawScope();                        // 計算式を先に作っておく（途中で止まらないように）
if(!window.__noloop)renderer.setAnimationLoop(loop);
window.__sg={redraw(){bgT=0;},puff,get arms(){return arms;},A,W,TG,COURSE,renderer,scene,cam,gun,rifle,step,loop,choose,begin,fire,dial,setScope,setPause,toMenu,drop,push,tof,H,U,EYE,find,PF,panel,hands,ZOOM,get R(){return R;},get mode(){return mode;},get bullets(){return bullets;},get wind(){return wind;},set wind(v){wind=windTo=v;},get btns(){return btns;},get mag(){return mag;},get msg(){return msg;},get paused(){return paused;}};
