// ================= 作戦の道具箱（27 番から先の、段階のある作戦がみんなで使う） =================
// 作戦は SKD[番号] に、式の組として登録する（part_m27.js など）。MISSIONS の sk が、その番号
//   on() 出撃の用意、off() 片づけ、go(ph) 段階が始まったとき、waves(dt) 進行（部屋を作った側だけ）、frame(dt) 毎コマ（両方の画面）、pre() 作戦を選んだときの読み込み
//   save()・load(R) 途中のセーブ（途中から加わった相方にも、同じ物で伝わる）、ev(k,a) 相方への合図、gev(k,a) 相方からの合図（部屋を作った側が受ける。part_m32.js）、L 無線、gm 無線に合わせた隊員の身ぶり（part_sq.js の GMN と同じ書き方。組の番号＋1 _ 行 → 身ぶり 見る先。見る先 g は、eye(n) が返す所 {pos,s}）、bgm()、chat(kind) 隊員のおしゃべりを通すか、hit(e) 走りぬける虫に弾が当たったとき、boom(p,R)・calm 気づかれないように進む作戦（part_m29.js）、ko(K,d,o) 大きな物の傷を自分で数える（part_m30.js）、moon 森の夜の月の向き、drop 物資の箱を落とす割合（1 より小さくする）、wait() VR の用意で待つか、tiny(on) VR の用意の間に 1 回描く
// 段階（SK.ph）は、部屋を作った側が skGo で決めて、合図 sk で相方へ伝える。目じるし、発煙筒、無線の出し方は作戦 26 と同じ（part_m26.js）
var SKRS=null; // 街を作り直している間の、作戦の定義（SK.rs と同じ。ページを開いた瞬間に作る街からも読めるように、var にしてある）
const SKD={},SK={D:null,ph:0,t:0,k:0,T:0,v:{},ev:[],end:0,je:0,dark:0,sy:0};
const SKN={B:'防災放送',H:'本部',O:'オペレーター',D:'葛城博士',S:'佐伯',M:'マルコ',A:'東',R:'リン',G:'助けた人',C:'第二船の船長',T:'戸田'};Object.assign(SAY_NAME,SKN); // 始まりと終わりの無線（sayLines）でも、隊員全員が話せるように。G は、そばにいる人（無線ではない）
const skMoon=()=>{const D=skDef();return !!(D&&D.moon);}; // 森の夜で、月を西南西に出す作戦（part_m26.js の mo）
const skDef=i=>{const m=MISSIONS[i==null?stageIdx:i];return m&&m.sk?SKD[m.sk]||null:null;};
// ---- 無線。D.L の i 番目の組。[話し手, 文, 話し手が倒れているときの代わり]。声の番号は cm_<作戦>_<組>_<行>。o.cut：まだ言っていない話を捨てる、o.top：捨てずに、いちばん先に言う（危ないときの知らせ）、o.a〜o.b：その行だけ
// 無線を出すのは、部屋を作った側だけ。相方の画面には、合図 say と、列を片づける合図 q（1 全部、2 話、0 おしゃべりを捨てる。-n は、うしろの n 個を先頭へ）で伝わる
function skCut(k){radioQ=k===1?[]:radioQ.filter(k===2?m=>!m.story:m=>m.story);hostEv('sk','q',k);}
function skTop(n){if(n>0&&n<radioQ.length)radioQ.unshift(...radioQ.splice(radioQ.length-n,n));if(n>0)hostEv('sk','q',-n);}
function skSay(i,o){const D=SK.D;if(!D||!D.L[i]||NET.guest)return;o=o||{};skCut(o.cut?1:0);const n0=radioQ.length,up=c=>{const n=npcs.find(n=>n.name===SKN[c]);return !!(n&&n.alive);};
  D.L[i].forEach(([s,t,alt],k)=>{if(k<(o.a||0)||k>=(o.b||99))return;let w=s;if('SMART'.includes(s)&&!up(s)){if(!alt)return;w='SMART'.includes(alt)&&!up(alt)?'O':alt;}const sp=SKN[w]||w,id=`cm_${stageIdx}_${i+1}_${k}`;radioQ.push({sp,t,key:w===s?id:'none',hq:!'SMARGT'.includes(w),story:true});hostEv('say',sp,t,id);});if(o.top)skTop(radioQ.length-n0);}
// 声は、作戦ごとに 1 つのファイル（fp/nu/v27.bin など。作り方は asset/nushi/voice.py）。作戦を選んだときに読んで、鳴らすときにほどく。出たら、ほどいた分を捨てる
// ページの終わり（audiodata）まで読めてから audioData を呼ぶ。先に呼ぶと、声が 1 つも無い物が覚えられて、出撃できなくなる（#m27 のリンクから来たとき、声のファイルの方が早く届くことがある）
const SKV={};
function skVoice(i){const m=MISSIONS[i],n=m&&m.sk;if(!n)return null;const q=SKV[n]||(SKV[n]={ok:0,t:0,K:[]});if(q.ok||q.t>performance.now())return q;q.t=performance.now()+20000;
  fetch('fp/nu/v'+n+'.bin').then(r=>{if(!r.ok)throw new Error('v'+n);return r.arrayBuffer();}).then(b=>document.readyState!=='loading'?b:new Promise(r=>document.addEventListener('DOMContentLoaded',()=>r(b),{once:true}))).then(b=>{const h=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,h))),V=audioData().v;for(const k in H){const o=4+h+H[k][0];V[k]=b.slice(o,o+H[k][1]);q.K.push(k);}q.ok=1;}).catch(e=>{q.ok=-1;setTimeout(()=>{if(q.ok<0){q.ok=0;q.t=0;}},8000);console.warn('無線の声',e);});return q;}
function skVoiceOff(){for(const n in SKV)for(const k of SKV[n].K){delete AUD.buf['v:'+k];delete AUD.pending['v:'+k];}}
const skDrop=()=>{if(!NET.guest)skCut(2);}; // まだ言っていない指示を捨てる（もう済んだことを、あとから言わせない）
const skQuiet=()=>!radioQ.length&&subT<=.4;
// ---- 段階
function skGo(ph,net){const S=SK;S.ph=ph;S.t=0;S.k=0;if(!NET.guest){if(!net)hostEv('sk','g',ph);const w=Math.min(S.D.wave?S.D.wave[ph]:ph,WAVES.length-1);if(w!==G.wave){G.wave=w;hostEv('wv',w,1);}SV.due=1.5;}S.D.go(ph,net);}
function skOn(){const S=SK,D=skDef();if(!D)return;Object.assign(S,{D,ct:{},ph:0,t:0,k:0,T:0,v:{},ev:[],end:0,je:0,jn:0,dark:0,sy:0,kn:null});D.on();}
function skOff(){const S=SK;if(!S.D)return;skVoiceOff();S.D.off();S.D=null;S.ev.length=0;skDark(0);if((S.ey||1)!==1){REALX.grade.ex/=S.ey;S.ey=1;}SKG.L=[];SKG.d=1;SKT.L=[];if(SKT.m)SKT.m.visible=false;M26.goal=M26.bp=null;m26Mark(0);m26VrMark(0);if(M26B.g)M26B.g.visible=false;if(SKG.m)SKG.m.visible=false;}
// 目じるし：画面の三角と地面の名前（part_m26.js の物）。b を付けると、そこに発煙筒
function skGoal(x,z,k,h,b){M26.goal=x==null?null:{x,z,k,h};M26.bp=b||null;}
// 終わりの無線を最後まで聞いて、作戦成功。i を付けると、MISSIONS の close の代わりに、その組を言う（別の終わり方）
function skClose(i){SK.end=.01;if(i!=null){skSay(i,{cut:2});G.cleared=true;G.extDone=true;return;}MISSIONS[stageIdx].close.forEach(([s,t],k)=>{const sp=SKN[s]||s,id=`cl_${stageIdx}_${k}`;radioQ.push({sp,t,key:id,hq:!'SMARGT'.includes(s),story:true});hostEv('say',sp,t,id);});G.cleared=true;G.extDone=true;}
function skWaves(dt){const S=SK;if(NET.guest)return;svTick(dt);if(NET.host&&P.downed&&RP&&RP.down&&G.state==='playing'&&!G.cleared){endGame(false);return;}
  S.t+=dt;S.T+=dt;G.waveT+=dt;if(S.end){S.end+=dt;if(S.end>4&&skQuiet()||S.end>40)endGame(true);return;}S.D.waves(dt);}
const skN=g=>m26N(g); // 敵の数に、難しさ・人数・端末の差をかける
// ---- 敵を出す。a：目じるしの向きからの角度（ラジアン）、r：遠さ
function skFoe(type,n,a,r,o){const L=m26Lead(),g=M26.goal||{x:0,z:0},b=Math.atan2(g.x-L.pos.x,g.z-L.pos.z);let al=0;for(const e of enemies)if(!e.dead)al++;n=Math.min(n,Math.max(0,ALIVE_CAP-al));const R=[];for(let i=0;i<n;i++){const q=b+a+rand(-.3,.3),d=r*rand(.85,1.25),v=clampB(new V3(L.pos.x+Math.sin(q)*d+rand(-5,5),0,L.pos.z+Math.cos(q)*d+rand(-5,5)),6),e=spawnEnemy(type,v.x,v.z);e.aggro=true;R.push(e);}return R;}
// ---- 山の主（part_nushi.js）を、作戦 26 のしくみの上に出す。D：この作戦の式の組。q：保存した場所 [x,z,向き,足の運び]、a：始まりの場所
function skGiant(D){Object.assign(M26,{on:true,D,ph:3,t:0,k:0,q:0,say:0,s0:0,ride:0,lt:0,wp:0,sy:0,ev:[],rs:null,near:0,spk:0,go:0,br:0,li:0,wt:0,rt:0,fa:0,wa:0,lk:null,heli:null,tr:[],je:0});m26Pre();}
function skGiantShow(q,a){const o=M26.o;if(!o)return;scene.add(o.g);o.g.visible=true;nuNight();if(Array.isArray(q)&&q.length>3&&q.every(isFinite))a=q;o.tr={};o.evq=null;o.roar=o.jaw=o.shake=o.ly=o.lp=o.tw=0;o.bk=1;o.look=null;nuPlace(o,a[0],a[1],a[2],0);o.ph=a[3];o.goal=[0,0];o.side_=1;o.wk=1;o.st='stand';nuEyesOn(o,1);for(const b of o.blink)b.g=1;nuTower(o);nuStep(o,.001,0);nfxTiny(1);}
function skGiantAt(){const o=M26.o,r=x=>Math.round(x*100)/100;return o?[r(o.pos.x),r(o.pos.z),r(o.yaw),r(o.ph%1)]:null;}
// ---- 灯り：にじむ光の点と、床に落ちる光。1 回で描く。{x,y,z,s 大きさ（負なら、床に寝かせた光）,c 色,a 強さ,on,k いまの明るさ}
const SKG={m:null,L:[],d:0,N:192};
function skgMake(){const q=skgNew(SKG.N,'skg');SKG.m=q.m;SKG.A=q.A;SKG.C=q.C;}
// 灯りの板の組を作る。A：場所と大きさ、C：色と強さ。たくさんの灯りが毎コマ動く作戦（part_m30.js）は、自分の組を持つ
function skgNew(N,name){const R={},g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);
  for(const k of ['A','C']){const a=R[k]=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute('i'+k,a);}g.instanceCount=0;
  const m=R.m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{uH:{value:new V3()}},
    vertexShader:`attribute vec4 iA,iC;uniform vec3 uH;varying vec3 vU,vC;
void main(){vec3 E=uH-iA.xyz;float d=length(E);E/=max(d,.01);vec3 P;float f=iC.a;
 if(iA.w<0.){P=iA.xyz+vec3(position.x,0.,position.y)*-iA.w;f*=exp(-d*.006);vU=vec3(position.xy,1.);}
 else{vec3 X=normalize(vec3(E.z+.0001,0.,-E.x)),Y=cross(E,X);P=iA.xyz+E*.35+(X*position.x+Y*position.y)*iA.w*(1.+d*.010);f*=exp(-d*.0015);vU=vec3(position.xy,0.);}
 vC=iC.rgb*f;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
    fragmentShader:`varying vec3 vU,vC;void main(){float r=length(vU.xy),h=max(0.,1.-r),a=vU.z>.5?h*h*(1.4-.4*h):exp(-r*r*70.)*1.6+h*h*h*.20;if(a<.002)discard;gl_FragColor=vec4(vC*a,1.);}`}));
  m.frustumCulled=false;m.renderOrder=6.9;m.name=name;scene.add(m);return R;}
function skgFrame(dt){const S=SKG;if(!S.m){if(!S.L.length)return;skgMake();}for(const q of S.L){const t=q.on?1:0;if(q.k===t)continue;if(q.w>0){q.w-=dt;continue;}q.k=t>q.k?Math.min(t,q.k+dt*3):Math.max(t,q.k-dt*7);S.d=1;}
  if(S.d){S.d=0;let n=0;for(const q of S.L){if(q.k<=0||n>=S.N)continue;S.A.array.set([q.x,q.y,q.z,q.s],n*4);S.C.array.set([q.c[0],q.c[1],q.c[2],q.a*q.k*(VR.on?.6:1)],n*4);n++;}S.m.geometry.instanceCount=n;S.A.needsUpdate=S.C.needsUpdate=true;}
  if(!S.m.geometry.instanceCount&&VR.warm>0){S.A.array.set([0,-80,0,1],0);S.C.array.fill(0,0,4);S.m.geometry.instanceCount=1;S.A.needsUpdate=S.C.needsUpdate=true;S.d=1;} // 灯りが全部消えた所から始まる作戦でも、VR の用意の間に計算式を作る
  S.m.visible=S.m.geometry.instanceCount>0;S.m.material.uniforms.uH.value.copy(camera.position);}
// ---- 札：物のそばに浮かぶ、名前と、残りの強さの棒。1 回で描く。{x,y,z,t 名前,v 棒（0〜1。負なら棒なし）,hot 1 なら赤く点めつ,a 濃さ}。壁ごしにも見える
const SKT={m:null,L:[],N:8,T:[]};
function sktMake(){const S=SKT,N=S.N,g=new THREE.InstancedBufferGeometry(),c=S.c=document.createElement('canvas');c.width=512;c.height=64*N;S.x=c.getContext('2d');g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);
  for(const k of ['P','V']){const a=S[k]=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute('i'+k,a);}g.instanceCount=0;const t=S.t=new THREE.CanvasTexture(c);t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;
  const m=S.m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,fog:false,side:THREE.DoubleSide,uniforms:{uH:{value:new V3()},uS:{value:VR.on?.062:MOB?.105:.074},tT:{value:t}},
    vertexShader:`attribute vec4 iP,iV;uniform vec3 uH;uniform float uS;varying vec2 vU;varying vec3 vV;
void main(){vec3 E=iP.xyz-uH;float d=max(length(E),.01),q=min(d,14.),s=uS*q/projectionMatrix[1][1];E/=d;vec3 X=normalize(vec3(-E.z,0.,E.x)),Y=cross(X,E);vec3 P=uH+E*q+X*position.x*s*4.+Y*(position.y+1.)*s;
 vU=vec2(position.x*.5+.5,position.y);vV=vec3(iV.xy,iV.z+iP.w*2.);gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
    fragmentShader:`uniform sampler2D tT;varying vec2 vU;varying vec3 vV;void main(){float row=floor(vV.z*.5+.01),a=vV.z-row*2.;vec3 c=mix(vec3(1.,.72,.24),vec3(1.,.16,.08),vV.y);vec4 o;
 if(vU.y>0.){vec4 t=texture2D(tT,vec2(vU.x,1.-(row+1.-vU.y)/${N}.));o=vec4(mix(vec3(0.),c,t.r),t.a);}
 else{if(vV.x<0.)discard;vec2 p=vec2((vU.x-.5)*8.,vU.y+.30),q=abs(p)-vec2(1.5,.17);if(max(q.x,q.y)>0.)discard;float e=step(-.05,max(q.x,q.y)),f=step(p.x,-1.45+2.9*vV.x);o=vec4(mix(mix(vec3(.05),c,f),vec3(0.),e),mix(mix(.55,1.,f),.85,e));}
 if(o.a*a<.02)discard;gl_FragColor=vec4(o.rgb,o.a*a);}`}));
  m.frustumCulled=false;m.renderOrder=30;m.name='skt';m.visible=false;scene.add(m);}
function sktFrame(){const S=SKT,w=VR.warm>0;if(!S.m){if(!S.L.length&&!w)return;sktMake();}const on=(G.state==='playing'||G.state==='paused')&&!(SK.end>2);let n=0,up=0;if(on)for(const q of S.L){if(n>=S.N||!(q.a>0))continue;if(S.T[n]!==q.t){S.T[n]=q.t;up=1;const x=S.x,y=n*64;x.clearRect(0,y,512,64);x.font='700 42px '+(VR.on?VRF:'system-ui,sans-serif');x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=9;x.strokeStyle='#000';x.strokeText(q.t,256,y+33);x.fillStyle='#fff';x.fillText(q.t,256,y+33);}
    S.P.array.set([q.x,q.y,q.z,n],n*4);S.V.array.set([q.v==null?-1:q.v,q.hot?.5+.5*Math.sin(G.time*9):0,Math.min(1,q.a),0],n*4);n++;}
  if(w&&!n){S.P.array.set([0,-50,0,0],0);S.V.array.set([1,0,.5,0],0);n=1;}S.m.geometry.instanceCount=n;S.m.visible=n>0;if(!n)return;S.P.needsUpdate=S.V.needsUpdate=true;if(up)S.t.needsUpdate=true;const U=S.m.material.uniforms;U.uH.value.copy(camera.position);if(!VR.on)U.uS.value=(MOB?.105:.074)*Math.min(1,camera.aspect*1.28);} // 縦に持ったスマホでは、字が 2 倍に見えるので、小さくする
// ---- 消灯：自分と隊員の頭の灯り、車両の前照灯（SK.dark）
function skDark(on){if(!!SK.dark===!!on)return;SK.dark=on?1:0;const n=WX==='night'||CAVE;if(n){headlamp.intensity=on?0:CAVE?3.2:2.8;setLamps(!on);}}
// 目が慣れる：灯りを消した暗い所で、だんだん見えてくる。q はふだんの何倍の明るさか（スマホ、PC、VR とも同じ値を見る）
function skEye(q,dt){const a=SK.ey||1,k=Math.abs(q-a)<.004?q:a+(q-a)*Math.min(1,dt*(q>a?.32:1.6));if(k===a)return;REALX.grade.ex*=k/a;SK.ey=k;}
// ---- 毎コマ
function skFrame(dt){const S=SK,D=S.D;if(!D)return;if(VR.warm>0&&S.dark&&!S.wl){S.wl=1;setLamps(true);}else if(S.wl&&!(VR.warm>0)){S.wl=0;setLamps(!S.dark);}if(G.state==='playing'&&NET.guest){S.t+=dt;S.T+=dt;}{const q=skVoice(stageIdx);if(q&&!q.ok&&S.T<9&&radioQ.length&&subT<.3)subT=.3;}m26Men(); // 声がまだ届いていないうちは、始まりの無線を待たせる
  if(G.state==='playing'){m26Mark(1);m26VrMark(1);}else{m26Mark(0);m26VrMark(0);}
  for(let i=S.ev.length-1;i>=0;i--)if((S.ev[i][0]-=dt)<=0)S.ev.splice(i,1)[0][1]();
  const bw=VR.warm&&!M26.bp;if(bw){M26.bp=[P.pos.x,P.pos.z-6];M26B.a=9;}m26Beacon(dt,G.time);if(bw){M26.bp=null;M26B.a=0;} // 発煙筒の光は、途中で初めて出る作戦がある。Quest で一瞬止まらないように、出撃の用意の間に 1 回描いておく
  D.frame(dt);skgFrame(dt);sktFrame();for(let i=enemies.length-1;i>=0;i--){const e=enemies[i];if(e.dead)continue;if(e.gone26)m26Gone(i);else if(e.hidden&&NET.guest&&performance.now()-(e.seen||0)>6000){enemies.splice(i,1);if(NET.emap&&NET.emap.get(e.nid)===e)NET.emap.delete(e.nid);}} // 相方の画面では、部屋を作った側で走り去った虫は、合図が来なくなる。見えなくなってから少しあとに片づける
  if(S.jn&&NET.guest&&RP&&RP.seenAt&&RP.tp.lengthSq()>1){S.jn=0;const q=RP.tp,w=KO().hw;let x=q.x-Math.cos(RP.yaw)*1.7;if(w&&q.y>w.H-1.4&&Math.abs(q.x-w.cx)<9)x=clamp(x,w.xa+1.3,w.xb-1.3);P.pos.set(x,q.y+.12,q.z+Math.sin(RP.yaw)*1.7);P.vel.set(0,0,0);P.yaw=RP.yaw;P.invuln=Math.max(P.invuln,2.5);} // 途中から加わった相方は、部屋を作った人のすぐ横から（始まりの場所は、もう落ちているかもしれない）
  if(NET.host&&NET.startMsg&&NET.startMsg.mid&&NET.guestSeed===NET.seed&&S.je!==NET.ep){S.je=NET.ep;hostEv('sk','j',skSave());}}
// ---- セーブと、相方への合図
function skSave(){const S=SK,r=x=>Math.round(x*100)/100;return Object.assign({ph:S.ph,t:r(S.t),T:r(S.T),k:S.k,v:JSON.parse(JSON.stringify(S.v))},S.D.save?S.D.save():{});}
function skLoad(R,nt){const S=SK;if(!R||typeof R!=='object')return;S.jn=nt?1:0;S.ph=clamp(R.ph|0,0,9);S.t=+R.t||0;S.T=+R.T||0;S.k=R.k|0;S.v=R.v&&typeof R.v==='object'?R.v:{};S.D.load(R,nt);}
function skEv(e){const S=SK,k=e[2];if(!S.D)return;if(k==='g')skGo(e[3]|0,true);else if(k==='j')skLoad(e[3],1);else if(k==='q')(e[3]|0)<0?skTop(-(e[3]|0)):skCut(e[3]|0);else if(S.D.ev)S.D.ev(k,e.slice(3));}
function skTell(c,t){const sp=SKN[c]||c;radioQ.push({sp,t,key:'none',hq:!'SMARGT'.includes(c),story:true});hostEv('say',sp,t,'none');}
// ================= ゲームへのつなぎ =================
{const w=(f,g)=>g(f);
 resetGame=w(resetGame,f=>function(){skOff();SKRS=SK.rs=skDef();try{f();}finally{SKRS=SK.rs=null;}skOn();});
 clearWorld=w(clearWorld,f=>function(){skOff();f();});
 // dim：[窓の明るさ, 街灯が点くか]。人のいなくなった町は、夜でも暗い
 setWeather=w(setWeather,f=>function(n){const D=SK.rs,W=WEATHER[n];REALU.night.y=0;if(!D||!D.dim||!W)return f(n);const e=W.em,p=W.pools;W.em=D.dim[0];W.pools=D.dim[1];try{f(n);}finally{W.em=e;W.pools=p;}REALU.night.y=1;BFU.e.value.y=-1;FU.fEm.value=0;});
 // 隊員のロケット弾で、作戦の大事な物（自分の立っている高架など）がこわれないように。D.keep(K) が真の物は、味方の爆発では傷まない
 explode=w(explode,f=>function(p,R,d,src){if(SK.D&&SK.D.boom&&d>0&&!NET.guest)SK.D.boom(p,R,src);if(src!=='ally'||!SK.D||!SK.D.keep)return f(p,R,d,src);SK.al=1;try{return f(p,R,d,src);}finally{SK.al=0;}});
 // D.ko(K,d,o) が真を返した傷は、作戦の方で数える（30 番の橋脚）
 koHit=w(koHit,f=>function(K,d,o){if(SK.al&&SK.D&&SK.D.keep(K))return;if(SK.D&&SK.D.ko&&!NET.guest&&SK.D.ko(K,d,o))return;return f(K,d,o);});
 // 「全員、消灯。伏せろ」：灯りを消している間、隊員はひざをついて、山の主の方を見ている
 {const T=SQ.tick,F=SQ.face;SQ.tick=(n,dt,lk)=>{T(n,dt,lk);if(SK.dark&&n.onGround&&n.downT<=0&&Math.hypot(n.vel.x,n.vel.z)<.6)n.kn=1;};
  SQ.face=(n,dt)=>{const o=SK.dark&&M26.o;if(!o)return F(n,dt);const x=o.pos.x-n.pos.x,z=o.pos.z-n.pos.z;return Math.hypot(x,z)>45?Math.atan2(x,z):n.yaw;};}
 // 気づかれないように進む作戦：hit(e) 弾や爆発が当たった虫、boom(p,R) 爆発の音がした所、calm が真なら、隊員は気づいていない虫を避けて離れない（そばを静かについて来る）
 hurtEnemy=w(hurtEnemy,f=>function(e,dmg,dir,force,blast){if(e.run&&!NET.guest&&SK.D&&SK.D.hit&&!e.dead)SK.D.hit(e);return f(e,dmg,dir,force,blast);});
 alHold=w(alHold,f=>function(o,c){return !!(SK.D&&SK.D.noRk&&SK.D.noRk(c))||f(o,c);}); // 隊員のロケット弾を、人のそばの虫には撃たない（31 番）
 alOff=w(alOff,f=>function(n){if(SK.D&&SK.D.calm)return;f(n);});
 alPick=w(alPick,f=>function(n){f(n);if(SK.D&&SK.D.calm)n.wat=null;});
 aggroOn=w(aggroOn,f=>function(e){if(e.run&&SK.D)return;f(e);}); // 走りぬける虫（e.run）は、撃たれても、こちらへ来ない
 sing=w(sing,f=>function(){if(SK.D&&SK.D.sing)SK.D.sing();else f();}); // 「歌」の操作を、作戦のスイッチに使う（33 番の港の灯り）
 vlLamps=w(vlLamps,f=>function(D,S,W){f(D,S,W);if(SK.D&&SK.D.paint)SK.D.paint(D,2,S);}); // Quest の地面の明るさの絵に、作戦の灯りを塗る
 updateWaves=w(updateWaves,f=>function(dt){if(SK.D)skWaves(dt);else f(dt);});
 startWave=w(startWave,f=>function(i){f(i);if(SK.D)G.pending=[];});
 isWon=w(isWon,f=>function(){return SK.D?(G.state==='playing'||G.state==='paused')&&!!G.cleared:f();});
 armFrame=w(armFrame,f=>function(dt){f(dt);skFrame(dt);});
 missionInfo=w(missionInfo,f=>function(i){const D=skDef(i);if(D&&unlocked(i)){if(D.pre)D.pre();skVoice(i);}return f(i);});
 vhlFrame=w(vhlFrame,f=>function(dt){const W=WEATHER[WX];if(!SK.dark||!W)return f(dt);const p=W.pools;W.pools=false;f(dt);W.pools=p;});
 vwmCars=w(vwmCars,f=>function(){return !!(SK.D&&SK.D.wait&&SK.D.wait())||f();});
 vwmOn=w(vwmOn,f=>function(){f();if(SK.D&&SK.D.tiny)SK.D.tiny(1);});
 vwmOff=w(vwmOff,f=>function(){f();if(SK.D&&SK.D.tiny)SK.D.tiny(0);});
 chatter=w(chatter,f=>function(kind,who,force){if(!SK.D)return f(kind,who,force);if(SK.D.chat&&!SK.D.chat(kind))return false;const k=kind+(who||''),C=SK.ct||(SK.ct={}),t=C[k];if(t<=SK.T&&SK.T-t<70)return false;const r=f(kind,who,force);if(r)C[k]=SK.T;return r;}); // 同じ人の同じおしゃべりは、70 秒に 1 回まで
 dropFrom=w(dropFrom,f=>function(e){if(SK.D&&SK.D.drop&&RND$()>SK.D.drop)return;return f(e);});
 svSnap=w(svSnap,f=>function(){const o=f();if(SK.D)o.sk=skSave();return o;});
 svState=w(svState,f=>function(R){f(R);if(SK.D)skLoad(R.sk);});
 bgmChoose=w(bgmChoose,f=>function(){if(SK.D&&SK.D.bgm&&(G.state==='playing'||G.state==='paused')&&!G.cleared){const b=SK.D.bgm();if(b)return b;}return f();});
}
// ---- 作戦ごとの記録：通した人、埋めた所など、いちばん多かった数を残す（save.hito。鍵は作戦の番号で、難しさによらず 1 つ）。作戦成功のときだけ数える。ほかの端末への引き継ぎでは、多いほうが残る（mergeSave、part_sync.js の syClean）
// 作戦を足したら、［見出し, 単位, 数を返す式］を足す。数の無い作戦は、足さなくてよい
function kiOf(k){return(kiOf.t||(kiOf.t={30:['通した車','台',v=>v.p],31:['街を出た人','人',()=>SKD[31].out()],32:['外へ出た人','人',()=>SKD[32].out()],33:['乗せた人','人',v=>v.n],34:['橋を渡った人','人',v=>v.n],35:['埋めた所','か所',v=>v.n],36:['倒した杭','本',v=>v.n],37:['門を通った人','人',v=>v.n],38:['着いた車','台',v=>v.n],40:['外へ出た人','人',v=>v.n]}))[k];}
function kiTx(K,n){return K[0]+' '+n.toLocaleString('en-US')+' '+K[1];}
// 作戦の終わり：記録を更新して、結果の画面に出す字を返す。二人プレイの数は、部屋を作った側の数（合図 end の 3 番目、SK.kn）にそろえる
function kiNum(){const K=kiOf(MISSIONS[stageIdx].sk);let n=0;if(K&&SK.v)try{n=Math.max(0,Math.round(+K[2](SK.v)||0));}catch(e){}return n;}
function kiEnd(win){const k=MISSIONS[stageIdx].sk,K=kiOf(k);if(!win||!K||!SK.v)return '';const n=NET.guest&&typeof SK.kn==='number'?SK.kn:kiNum(),o=save.hito[k]|0;if(n>o)save.hito[k]=n;return '　'+kiTx(K,n)+(o>n?'（最高 '+o.toLocaleString('en-US')+'）':'');}
// 作戦を選ぶ画面に出す字（記録が無ければ空。t は見出し：Quest の板は、場所がせまいので短い）
function kiNow(i,t){const k=MISSIONS[i]&&MISSIONS[i].sk,K=kiOf(k),b=K?save.hito[k]|0:0;return b?(t||'いちばん多い記録')+'　'+kiTx(K,b):'';}
