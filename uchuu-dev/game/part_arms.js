// ================= 追加の武器：撃ったときの動きと見え方 =================
// 武器の一覧と数字、もとの流れへのつなぎ方は patch_air.py。支援要請（空爆や砲撃など）は part_air.js。
// 弾を使う銃は、もとの shoot() の流れに乗せて、違う所だけをここで足す。
// 二人プレイ：傷を与える計算は撃った側だけがする。相方の画面には、同じ見た目だけを出す（知らせは 'ar'）
const ARM={spin:0,beam:null,rail:[],zones:[],mines:[],turs:[],thr:[],bt:0,bn:0,nid:0,sl:0,lp:{},ld:0,q:0};
const _am1=new V3(),_am2=new V3(),_am3=new V3(),_am4=new V3(),_am5=new V3(),_am6=new V3(),_amq=new THREE.Quaternion(),_amN=new V3(),_amZ=new V3(0,0,1),_amY=new V3(0,1,0);
const airEv=(...a)=>{if(NET.on){if(NET.host)hostEv('ar',...a);else guestEv('ar',...a);}},rd2=v=>Math.round(v*100)/100;
// ---- 光る帯と輪（光線、衛星の光、曳光、目印）。1 つの形にまとめて、毎コマ作り直す。
// 色は足し算で重ね、最後の数（0〜1）の分だけ後ろを隠す。明るい空の前でも、白く飛ばずに色が見えるように
const ADN=460,AD={n:0,w:3,m:null,p:null,c:null};
function adInit(){const d=new Uint8Array(1024);for(let i=0;i<256;i++){const u=Math.abs((i%64)/63*2-1),v=Math.round(255*(Math.pow(1-u,2)*.5+Math.exp(-u*u*22)*.5*(1-u)));d.set([v,v,v,v],i*4);}
  const t=new THREE.DataTexture(d,64,4,THREE.RGBAFormat);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;const g=new THREE.BufferGeometry(),u=new Float32Array(ADN*8),ix=new Uint16Array(ADN*6);AD.p=new Float32Array(ADN*12);AD.c=new Float32Array(ADN*16);
  for(let i=0;i<ADN;i++){u.set([0,0,1,0,1,1,0,1],i*8);ix.set([0,1,2,0,2,3].map(v=>v+i*4),i*6);}
  g.setAttribute('position',new THREE.BufferAttribute(AD.p,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('color',new THREE.BufferAttribute(AD.c,4).setUsage(THREE.DynamicDrawUsage));g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setIndex(new THREE.BufferAttribute(ix,1));g.setDrawRange(0,0);g.userData.keep=true;
  const m=AD.m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:t,vertexColors:true,transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.frustumCulled=false;m.visible=false;m.renderOrder=5;scene.add(m);}
function adPut(i,x,y,z,r,g,b,a){let o=i*3;AD.p[o]=x;AD.p[o+1]=y;AD.p[o+2]=z;o=i*4;AD.c[o]=r;AD.c[o+1]=g;AD.c[o+2]=b;AD.c[o+3]=a;}
// 目のほうを向く帯。a から b へ、太さ w0→w1、明るさ k0→k1、cv：後ろを隠す強さ
function adLine(a,b,w0,w1,r,g,b_,k0,k1,cv=.6){if(AD.n>=ADN)return;const e=camera.position,dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
  const sd=(p,o)=>{const x=p.x-e.x,y=p.y-e.y,z=p.z-e.z;o.set(dy*z-dz*y,dz*x-dx*z,dx*y-dy*x);const L=o.length();return L>1e-6?(o.divideScalar(L),true):false;};
  const A=sd(a,_am5),B=sd(b,_am6);if(!A&&!B)return;if(!A)_am5.copy(_am6);if(!B)_am6.copy(_am5);if(_am5.dot(_am6)<0)_am6.negate();_am5.multiplyScalar(w0/2);_am6.multiplyScalar(w1/2);
  const o=AD.n++*4,c0=cv*Math.min(1,k0),c1=cv*Math.min(1,k1);adPut(o,a.x-_am5.x,a.y-_am5.y,a.z-_am5.z,r*k0,g*k0,b_*k0,c0);adPut(o+1,a.x+_am5.x,a.y+_am5.y,a.z+_am5.z,r*k0,g*k0,b_*k0,c0);adPut(o+2,b.x+_am6.x,b.y+_am6.y,b.z+_am6.z,r*k1,g*k1,b_*k1,c1);adPut(o+3,b.x-_am6.x,b.y-_am6.y,b.z-_am6.z,r*k1,g*k1,b_*k1,c1);}
// 地面に寝かせた帯。(s0,t0)(s1,t1) は、両端での幅の向き（長さが幅の半分）
function adFlat(x0,y0,z0,x1,y1,z1,s0,t0,s1,t1,r,g,b,cv=.6){if(AD.n>=ADN)return;const o=AD.n++*4;adPut(o,x0-s0,y0,z0-t0,r,g,b,cv);adPut(o+1,x0+s0,y0,z0+t0,r,g,b,cv);adPut(o+2,x1+s1,y1,z1+t1,r,g,b,cv);adPut(o+3,x1-s1,y1,z1-t1,r,g,b,cv);}
function adWall(x0,y0,z0,x1,y1,z1,h,r,g,b,cv=.35){if(AD.n>=ADN)return;const o=AD.n++*4;adPut(o,x0,y0-h,z0,r,g,b,cv);adPut(o+1,x0,y0+h,z0,r,g,b,cv);adPut(o+2,x1,y1+h,z1,r,g,b,cv);adPut(o+3,x1,y1-h,z1,r,g,b,cv);}
function adFlush(){if(!AD.m)return;if(!AD.n&&AD.w>0){AD.w--;AD.p.fill(0,0,12);AD.n=1;}const n=AD.n,m=AD.m,g=m.geometry;m.visible=n>0;AD.n=0;if(!n)return;g.setDrawRange(0,n*6);for(const [k,q] of [['position',12],['color',16]]){const a=g.attributes[k];a.updateRange.offset=0;a.updateRange.count=n*q;a.needsUpdate=true;}}
// ---- 模型：手に持つ形（スマホと PC）と、投げた物、置いた物。形は asset/work/arms_lod.mjs で作る。読み終えるまでは、前からある形で見せる
// 絵は 1 コマに 1 枚ずつ GPU へ送る（まとめて送ると、その間だけ画面が止まる）。ARM.q：読んでいる途中の数
function armModel(k,dir){const M=armModel.m||(armModel.m=new Map()),u='fp/'+(dir||'p/')+(dir?'a_':'')+k;let a=M.get(u);if(a)return a;
  ARM.q++;a=(async()=>{const [b,c,n,m]=await Promise.all([fetch(u+'.bin').then(r=>{if(!r.ok)throw new Error(k);return r.arrayBuffer();}),fpTex(u+'_c.jpg',8),fpTex(u+'_n.jpg',4),fpTex(u+'_m.jpg',2)]),o=vkGeo(b);o.mat=tkMat({c,n,m},6);if(VR.on)VKA.q.push(c,n,m);else for(const t of [c,n,m]){await new Promise(f=>requestAnimationFrame(f));renderer.initTexture(t);}a.o=o;return o;})().catch(e=>{console.warn('武器の模型',k,e);M.delete(u);return null;}).then(o=>{ARM.q--;return o;});M.set(u,a);return a;}
function armGun(w){const o=REALG.variant(w),k=w.series;if(VR.on)return o; // VR では、手に持つ細かい形（fp/）を別に読む
  const g=new THREE.Group(),hand=w.model==='hand';o.visible=true;g.add(o);g.userData.mz=(o.userData.mz||new V3(0,0,.5)).clone();g.userData.vrBk=true;g.visible=false;gunPivot.add(g);
  armModel(k).then(a=>{if(!a||VR.on)return;g.remove(o);const q=new THREE.Group(),s=hand?1.5:1.386,H=a.h.meta;q.scale.setScalar(s);q.position.set(0,hand?-.035:-.10,hand?.18:.131);
    for(const [id,L] of a.parts){const m=new THREE.Mesh(L[0],a.mat);m.castShadow=true;if(id===5&&H.drum){const r=g.userData.rot=new THREE.Group();r.position.set(0,H.drum[1],0);m.position.set(0,-H.drum[1],0);r.add(m);q.add(r);}else q.add(m);}
    g.add(q);if(hand)g.userData.hq=q;const z=H.mz;g.userData.mz.set(z[0]*s,z[1]*s+q.position.y,z[2]*s+q.position.z);});return g;}
const armItem=(k,s)=>{const g=new THREE.Group(),a=(armModel.m&&armModel.m.get('fp/p/'+k)||armModel(k)).o;if(a){const m=new THREE.Mesh(a.parts.get(0)[0],a.mat);m.scale.setScalar(s);g.add(m);}else g.add(new THREE.Mesh(grenadeGeo,WM.accent));return g;};
// ---- 音。1 つのファイルにまとめてある（作り方は asset/snd）。鳴り続ける音は、毎コマ呼んでいる間だけ鳴る
async function armSnd(){if(ARM.sl||!AC)return;ARM.sl=1;try{const b=await fetch('fp/air/snd.bin').then(r=>{if(!r.ok)throw new Error('snd');return r.arrayBuffer();});armUnpack(b,(k,q,L)=>{SFX.buf['a_'+k]=q;const c=q.getChannelData(0);let i=0;for(;i<Math.min(c.length,6000);i++)if(Math.abs(c[i])>.012)break;SFX.off['a_'+k]=Math.max(0,i-6)/q.sampleRate;if(L)ARM.lp[k]=L;});}catch(e){ARM.sl=0;console.warn('武器の音',e);}}
// v：声など、ほどかずにそのまま持つ物を受けとる式（受けとったら true を返す）
function armUnpack(b,f,v){const n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));for(const k in h){const [o,l,L]=h[k],u=b.slice(4+n+o,4+n+o+l);if(!(v&&v(k,u)))AC.decodeAudioData(u,q=>f(k,q,L),()=>{});}}
const ALO=new Map(),ALP={}; // ALP：VR で、同じ場所から鳴る音どうしが、向きの計算（重い）を 1 つですませるための物
function aLoop(id,nm,gain,rate,pos,ref,so,bus){const b=SFX.buf['a_'+nm];if(!b||!AC||G.state==='paused')return;const T=AC.currentTime;let q=ALO.get(id);
  if(!q){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),o=(SFX.off['a_'+nm]||0)+.1;s.buffer=b;s.loop=true;s.loopStart=o;s.loopEnd=o+(ARM.lp[nm]||b.duration-.2);f.type='lowpass';f.frequency.value=18000;g.gain.value=0;s.connect(f);f.connect(g);let p=null;
    if(pos){if(VR.on){p=bus&&ALP[bus];if(!p){p=AC.createPanner();p.panningModel='HRTF';p.rolloffFactor=0;p.connect(sfxBus());if(bus)ALP[bus]=p;}g.connect(p);}else if(AC.createStereoPanner){p=AC.createStereoPanner();g.connect(p);p.connect(sfxBus());}}if(!p)g.connect(sfxBus());s.start(T,o+(so==null?RND$()*.3:so));q={s,f,g,p,d:0};ALO.set(id,q);}
  q.k=true;let a=1,v=0;if(pos){const L=VR.on?camera.position:P.pos,dx=pos.x-L.x,dy=pos.y-L.y,dz=pos.z-L.z,d=Math.hypot(dx,dy,dz);a=1/(1+Math.max(0,d-6)/(ref||30));v=q.d?clamp((d-q.d)/Math.max(.004,T-q.t),-140,140):0;q.v=(q.v||0)+(v-(q.v||0))*.25;q.d=d;q.t=T;q.f.frequency.setTargetAtTime(clamp(18000-d*42,900,18000),T,.06);
    if(q.p)if(q.p.pan)q.p.pan.setTargetAtTime(d>1?clamp((dx*-Math.cos(P.yaw)+dz*Math.sin(P.yaw))/d,-1,1)*.8:0,T,.05);else if(q.p.positionX){q.p.positionX.setTargetAtTime(pos.x,T,.03);q.p.positionY.setTargetAtTime(pos.y,T,.03);q.p.positionZ.setTargetAtTime(pos.z,T,.03);}else q.p.setPosition(pos.x,pos.y,pos.z);}
  q.g.gain.setTargetAtTime(gain*a,T,.05);q.s.playbackRate.setTargetAtTime((rate||1)*343/(343+(q.v||0)),T,.06);} // 近づくと高く、遠ざかると低く聞こえる
function aLoopEnd(all){for(const [id,q] of ALO){if(q.k&&!all){q.k=false;continue;}const T=AC.currentTime;q.g.gain.setTargetAtTime(0,T,.06);try{q.s.stop(T+.4);}catch(e){}ALO.delete(id);}}
const aPlay=(nm,o)=>playS('a_'+nm,o),aPlayAt=(nm,p,o)=>playAt('a_'+nm,p,o);
// ---- 傷を与える：半径の中の敵。小さな爆発では、敵をひっくり返さない
function armHurt(p,R,dmg,force){for(const e of enemies){if(e.dead||p.distanceTo(e.pos)>R+enemyReach(e)+2.5*e.s)continue;const n=enemySpheres(e,sphBuf);let d=1e9;for(let k=0;k<n;k++)d=Math.min(d,Math.max(0,p.distanceTo(sphBuf[k].c)-sphBuf[k].r));if(d>R)continue;
  _am1.set(e.pos.x-p.x,0,e.pos.z-p.z);if(_am1.lengthSq()<1e-4)_am1.set(1,0,0);hurtEnemy(e,dmg*(.45+.55*(1-d/R)),_am1.normalize(),force);G.hitT=.07;}}
function armBurn(e,dps,t){if(e.dead)return;e.burnT=Math.max(e.burnT||0,t);e.burnDps=Math.max(e.burnDps||0,dps);if(NET.guest&&e.remote){const q=NET.dmgQ.get(e.nid)||{d:0,dx:0,dz:0,f:0,b:false,burn:0};q.burn=Math.max(q.burn||0,Math.round(dps*10)/10);NET.dmgQ.set(e.nid,q);}}
function miniBoom(p,R,dmg,own){const now=G.time||0;if(now-ARM.bt>.25||now<ARM.bt){ARM.bt=now;ARM.bn=0;}const n=++ARM.bn,k=R/2.4;
  if(n<=9){addFX(GLOW,p.x,p.y+.3,p.z,0,0,0,R*.9,R*1.9,.10,'flash');if(xfOn())xfAdd({k:0,x:p.x,y:p.y+R*.1,z:p.z,vx:0,vy:R*.4,vz:0,drag:2,s0:R*.95,s1:R*1.25,life:rand(.45,.6),al:.9,heat:.9,roll:rand(-.6,.6),r:.13,g:.12,b:.11,gy:groundY(p.x,p.z)-1});
    else for(let i=0;i<(HQN?4:3);i++)addFX(FIRE,p.x+rand(-.3,.3)*k,p.y+rand(.1,.6)*k,p.z+rand(-.3,.3)*k,rand(-4,4)*k,rand(2,7)*k,rand(-4,4)*k,R*.28,R*rand(.5,.75),rand(.22,.4),'hot');
    for(let i=0;i<5;i++)sparks.emit(p.x,p.y+.2,p.z,rand(-9,9),rand(3,11),rand(-9,9),rand(.15,.35),1,.75,.35);for(let i=0;i<2;i++)smoke.emit(p.x,p.y+.3,p.z,rand(-2,2),rand(1.5,4),rand(-2,2),rand(.5,.9),.44,.41,.36);
    if(n<=3)playAt('boom1',p,{gain:.34,ref:24,rate:rand(1.5,1.95)});}
  if(own)armHurt(p,R,dmg,6);}
// ---- 当たった所で足すこと（炸裂弾、火の散弾、レールガン）
function armHit(w,hit,hp,d){
  if(w.ex==='xr')miniBoom(_am4.copy(hp).addScaledVector(d,-.15),w.r2,w.dmg*w.k2,true);
  else if(w.ex==='db'){if(hit.kind==='enemy')armBurn(hit.obj,w.dmg*w.k2,2.4);else if(RND$()<.35)addFX(FIRE,hp.x,hp.y+.1,hp.z,0,rand(.5,1.6),0,.35,rand(.8,1.3),rand(.4,.8),'hot');}
  else if(w.ex==='rg'){addFX(GLOW,hp.x,hp.y,hp.z,0,0,0,1.2,3.4,.14,'flash');for(let i=0;i<12;i++)sparks.emit(hp.x,hp.y,hp.z,rand(-13,13)-d.x*6,rand(-2,13),rand(-13,13)-d.z*6,rand(.18,.45),.6,.82,1);if(hit.kind&&hit.kind!=='enemy')for(let i=0;i<4;i++)smoke.emit(hp.x,hp.y,hp.z,rand(-2,2)-d.x*4,rand(1,4),rand(-2,2)-d.z*4,rand(.7,1.2),.55,.53,.5);}}
// 銃口から出る物
function armFire(w,m,d,hp,pi){
  if(w.ex==='rg'){ARM.rail.push({a:m.clone(),b:hp.clone(),t:0});aPlay('rg',{gain:1.1,rate:rand(.97,1.03)});G.shake=Math.max(G.shake,.24);{const v=VR.on||FPV?1:0,n=v?2:6,k=v*1.8;for(let i=0;i<n;i++)smoke.emit(m.x+d.x*k,m.y+d.y*k,m.z+d.z*k,d.x*rand(2,7)+rand(-1.5,1.5),rand(0,2)-v,d.z*rand(2,7)+rand(-1.5,1.5),rand(.5,.9)*(1-v*.45),.62,.68,.75);}} // VR と一人称では、煙が目の前をふさがないように少なく、先のほうに出す
  else if(w.ex==='db'&&pi<3){const s=rand(20,34);addFX(FIRE,m.x+d.x*.7,m.y+d.y*.7,m.z+d.z*.7,d.x*s,d.y*s+rand(-.5,1),d.z*s,.2,rand(.6,1.1),rand(.16,.28),'hot');}}
// ---- 連射する光（プリズム）と、冷気（ブリザード）
function beamShot(w,o,m,d){const c0=VR.on?0:camOff.dist,hit=rayAim(o,d,c0*.9,c0+w.range),hp=_am4.copy(o).addScaledVector(d,hit.t),L=ARM.beam;
  if(hit.kind==='enemy'){hurtEnemy(hit.obj,w.dmg,d,2);G.hitT=.05;if(RND$()<.35)bleed(hit.obj,hp,d,3,false);}
  else if(hit.kind==='corpse')corpseHit(hit.obj,hp,d,w.dmg,2);else if(hit.kind==='bk')bkShot(hit.obj,hp,d,w.dmg);else if(hit.kind==='prop')hitProp(hit.obj,hp,d,w.dmg,.5);else if(hit.kind==='bld')objShot(hit.obj,w.dmg);
  if(hit.kind){for(let i=0;i<2;i++)sparks.emit(hp.x,hp.y,hp.z,rand(-6,6)-d.x*4,rand(0,8),rand(-6,6)-d.z*4,rand(.12,.3),.55,1,.85);if(RND$()<.3)puff.emit(hp.x,hp.y,hp.z,0,rand(.8,2),0,rand(.4,.7),.5,.5,.5);if(RND$()<.25)bulletHole(hit,hp,false);}
  ARM.beam={t:.085,L:hit.t,hit:!!hit.kind,c:w.glow,own:true,a:L&&L.own?L.a:0};muzzleLight.position.copy(m);muzzleLight.color.setHex(w.glow);muzzleLight.intensity=2.4;G.shake=Math.max(G.shake,.02);}
const _acol=new THREE.Color();
function beamDraw(a,b,c,k,hit){_acol.setHex(c);const f=1+Math.sin(G.time*71)*.10+Math.sin(G.time*113)*.07,r=_acol.r,g=_acol.g,q=_acol.b;const v=VR.on?.3:1;adLine(a,b,.34*f*v,.42*f,r,g,q,1.3*k,1.1*k);adLine(a,b,.09*v,.11,.7+r*.3,.7+g*.3,.7+q*.3,5*k,4.2*k); // VR は銃口が目の近くにあるので、手元を細くする
  if(hit){const s=.9*f;adLine(_am1.copy(b).addScaledVector(_amY,-s),_am2.copy(b).addScaledVector(_amY,s),s*2,s*2,r,g,q,1.1*k,1.1*k);}}
function frostShot(w,m,d,vis){
  for(let i=0;i<(HQN?4:3);i++){const s=rand(19,30),c=rand(.82,1);smoke.emit(m.x+d.x*.5,m.y+d.y*.5,m.z+d.z*.5,d.x*s+rand(-2.2,2.2),d.y*s+rand(-1.4,1.8),d.z*s+rand(-2.2,2.2),rand(.45,.7),.74*c,.90*c,c);}
  for(let i=0;i<2;i++){const s=rand(20,34);sparks.emit(m.x+d.x*.6,m.y+d.y*.6,m.z+d.z*.6,d.x*s+rand(-3,3),d.y*s+rand(-1,4),d.z*s+rand(-3,3),rand(.3,.6),.45,.75,1);}
  if(vis)return;osuJet(m,d,w.range,.9,w.rof);muzzleLight.position.copy(m);muzzleLight.color.setRGB(.55,.8,1);muzzleLight.intensity=1.8;const cosA=Math.cos(.26);
  for(const e of enemies){if(e.dead)continue;const c=_am1.set(e.pos.x,e.pos.y+1.2*e.s,e.pos.z).sub(m),L=c.length();if(L>w.range+e.r)continue;const q=c.dot(d)/(L||1);if(q<cosA&&L*Math.sqrt(Math.max(0,1-q*q))>e.r*.7+1)continue;
    c.divideScalar(L||1);let bl=false;for(const b of bNear((m.x+e.pos.x)/2,(m.z+e.pos.z)/2,L/2+2)){if(b.state!==0)continue;const t=rayBox(m,c,b);if(t>=0&&t<L-e.r){bl=true;break;}}if(bl)continue;hurtEnemy(e,w.dmg*(e.frz>0?1.6:1),d,1);G.hitT=.05;armFrost(e);}}
// ---- 凍る：冷気を浴び続けた敵は、しばらく動けなくなる。女王とロボットは凍らず、少しのあいだ遅くなる
const FRZN={beetle:24,acid:15};
function armFrost(e){if(e.dead||e.frz>0||e.tum)return;const now=G.time;if(now-(e.fr0||0)>.7)e.frq=0;e.fr0=now;if(e.type==='queen'||e.type==='robot'){e.stag=Math.max(e.stag,.3);return;}if(e.frN>now)return;e.frq=(e.frq||0)+1;if(e.frq>=(FRZN[e.type]||10)){e.frq=0;if(NET.guest){guestEv('ar','fz',e.nid,3);e.frN=now+1;}else freeze(e,3);}}
function freeze(e,t){if(e.dead)return;if(!(e.frz>0)){e.tint0=e.tint;const q=e.tint||e.def.tint,v=(q[0]+q[1]+q[2])/3;e.tint=[v*.95,v*1.75,v*2.5];aPlayAt('ice',e.pos,{gain:.7,ref:24,rate:rand(.92,1.1)});for(let i=0;i<10;i++)sparks.emit(e.pos.x+rand(-1,1)*e.r*.6,e.pos.y+rand(.4,2.6)*e.s,e.pos.z+rand(-1,1)*e.r*.6,rand(-2,2),rand(1,4),rand(-2,2),rand(.4,.8),.5,.8,1);}
  e.frz=t;if(e.grab&&!e.remote)releaseGrab(e,false);if(NET.host)hostEv('ar','fz',e.nid,t);}
function frzTick(e,dt){e.frz-=dt;e.moving=0;if(RND$()<dt*3)smoke.emit(e.pos.x+rand(-1,1)*e.r*.5,e.pos.y+rand(.3,1.6)*e.s,e.pos.z+rand(-1,1)*e.r*.5,rand(-.5,.5),-.4,rand(-.5,.5),rand(.6,1),.75,.88,1);if(e.frz<=0||e.dead){e.frz=0;e.tint=e.tint0;e.frN=G.time+2.2;if(!e.dead)aPlayAt('shat',e.pos,{gain:.3,ref:18,rate:1.3});}}
function frzStep(e,dt){frzTick(e,dt);if(!(e.frz>0)||e.tum)return false; // 凍っている間は、考えるのも攻撃もしない。飛んでいた敵は落ちる
  e.stag=Math.max(e.stag,.12);e.cd=Math.max(e.cd,.35);e.wind=e.bwind=e.wwind=e.jwind=e.cwind=e.qwind=e.dwind=e.rwind=e.swind=e.hopW=e.charging=e.burst=0;const k=Math.max(0,1-dt*8);e.vel.x*=k;e.vel.z*=k;e.vel.y-=30*dt;e.pos.addScaledVector(e.vel,dt);
  const c=collide(e.pos,e.r*.75,e.r*.8);e.floor=c.floor;if(e.pos.y<=c.floor){if(e.vel.y<-13&&e.def.fly){hurtEnemy(e,e.maxhp*.25,_amY,3);aPlayAt('shat',e.pos,{gain:.6,ref:24});if(e.dead)return true;}e.pos.y=c.floor;e.vel.y=0;e.onGround=!e.def.fly;}clampB(e.pos);return true;}
function frzDie(e){aPlayAt('shat',e.pos,{gain:.9,ref:30,rate:rand(.9,1.1)});for(let i=0;i<22;i++)sparks.emit(e.pos.x+rand(-1,1)*e.r*.5,e.pos.y+rand(.3,2.6)*e.s,e.pos.z+rand(-1,1)*e.r*.5,rand(-9,9),rand(2,11),rand(-9,9),rand(.4,.9),.55,.85,1);for(let i=0;i<5;i++)smoke.emit(e.pos.x,e.pos.y+1.2*e.s,e.pos.z,rand(-4,4),rand(0,3),rand(-4,4),rand(.7,1.1),.78,.9,1);e.tint=e.tint0;e.frz=0;}
// ---- 飛んでいく弾の、終わりに足すこと（ナパーム、クラスター）と、上へ打ち上げるミサイル
// クラスターの子弾。飛ぶ向きと時間は種（sd）から決めるので、相方の画面でも同じ所へ飛ぶ。vis は見えるだけの弾（爆発は、撃った側からの知らせで出る）
function cbBits(x,y,z,n,sd,R,dmg,vis){const q=srand(sd),u=(a,b)=>a+(b-a)*q();for(let k=0;k<n;k++){const a=k/n*6.283+u(-.4,.4),s=u(6,11.5),m=new THREE.Mesh(grenadeGeo,WM.accent);m.scale.setScalar(.75);m.position.set(x,y,z);scene.add(m);
  rockets.push({mesh:m,pos:new V3(x,y,z),vel:new V3(Math.cos(a)*s,u(8,13.5),Math.sin(a)*s),life:u(.75,1.4),R,dmg,grav:24,throw:true,bounce:true,impact:false,smoke:false,spin:u(-14,14),vis});}}
function armEnd(r){const w=r.w;
  if(w.ex==='cb'){const x=rd2(r.pos.x-r.vel.x*.012),y=rd2(r.pos.y+.5),z=rd2(r.pos.z-r.vel.z*.012),sd=1+(RND$()*1e6|0);cbBits(x,y,z,w.nc,sd,w.r2,w.dmg*w.k2,false);airEv('cb',x,y,z,w.nc,sd);}
  else if(w.ex==='np'){const y=floorAt(r.pos.x,r.pos.z);if(r.pos.y-y<7){zoneAdd(r.pos.x,Math.min(r.pos.y,y),r.pos.z,w.r2,w.zt,w.dmg*w.k2,true);airEv('np',rd2(r.pos.x),rd2(y),rd2(r.pos.z),rd2(w.r2),w.zt);}}}
const armSky=m=>!CAVE&&!rayWorld(m,_amY,.6,42).kind; // 上が開いているか（橋の下や建物の中では、ふつうのミサイルとして飛ぶ）
function armUp(r,dt){const t=r.ut=(r.ut||0)+dt;if(t<.55){r.vel.setLength(Math.min(r.spd*1.15,r.vel.length()+130*dt));return;}
  if(r.tgt&&r.tgt.dead)r.tgt=armNear(r.ap,24);const T=r.tgt;if(T)_am1.set(T.pos.x,T.pos.y+1.2*T.s,T.pos.z);else _am1.copy(r.ap);_am1.sub(r.pos).normalize().multiplyScalar(r.spd*1.6);r.vel.lerp(_am1,Math.min(1,dt*(t<.95?4.2:9)));r.vel.setLength(Math.min(r.spd*1.6,Math.max(r.spd*.6,r.vel.length()+90*dt)));}
function armNear(p,R,skip){let b=null,bd=R*R;for(const e of enemies){if(e.dead||e.hidden||e===skip)continue;const d=e.pos.distanceToSquared(p);if(d<bd){bd=d;b=e;}}return b;}
// ---- 燃え続ける地面
function zoneAdd(x,y,z,R,T,dps,own){if(ARM.zones.length>=6)ARM.zones.shift();ARM.zones.push({x,y,z,R,t:T,T,dps,own,a:0,f:0});splat(x,y,z,R*1.15,[.05,.045,.04],T+14);aPlayAt('nap',{x,y,z},{gain:.9,ref:32});}
function zoneStep(Z,dt){Z.t-=dt;const k=Math.min(1,Z.t/1.2);if((Z.f+=dt*(HQN?26:17)*k*Math.min(1.4,Z.R/6))>1){const n=Z.f|0;Z.f-=n;for(let i=0;i<n;i++){const a=rand(0,6.283),r=Z.R*Math.sqrt(RND$())*.94,x=Z.x+Math.cos(a)*r,z=Z.z+Math.sin(a)*r,y=Math.min(floorAt(x,z),Z.y+2.5),e=1-r/Z.R*.45;addFX(FIRE,x,y+.15,z,rand(-.5,.5),rand(1.6,4.2)*e,rand(-.5,.5),rand(.6,1)*e,rand(1.7,2.9)*e,rand(.45,.8),'hot');if(RND$()<.16)addFX(SMOKE,x,y+1.8,z,rand(-.6,.6),rand(2,4),rand(-.6,.6),1.1,4,rand(1.6,2.6),'soot');}}
  if(RND$()<dt*5)addFX(GLOW,Z.x+rand(-.5,.5)*Z.R,Z.y+1,Z.z+rand(-.5,.5)*Z.R,0,0,0,Z.R*.7,Z.R*1.1,.3,'glow');
  if(Z.own&&(Z.a-=dt)<=0){Z.a=.25;for(const e of enemies){if(e.dead)continue;const dx=e.pos.x-Z.x,dz=e.pos.z-Z.z;if(dx*dx+dz*dz>(Z.R+e.r*.45)**2||e.pos.y>Z.y+4||e.pos.y<Z.y-4)continue;hurtEnemy(e,Z.dps*.25,_am1.set(dx,0,dz).normalize(),.5);armBurn(e,Z.dps*.35,1.3);}}
  return Z.t>0;}
// ---- 投げて置く物（発煙筒、センサーマイン、セントリーガン）。壁や敵では跳ね返り、地面や屋根で止まる。地雷は、当たった面に付く
const THK={ca:'KB',mn:'MN',tg:'TG'};
function armThrow(w,m,d){const v=d.clone();v.y+=.32;v.normalize().multiplyScalar(w.speed);airEv('th',w.series,rd2(m.x),rd2(m.y),rd2(m.z),rd2(v.x),rd2(v.y),rd2(v.z));v.x+=P.vel.x*.5;v.z+=P.vel.z*.5;armThrown(w,m,v,true);aPlay('thr',{gain:.5,rate:rand(.95,1.05)});}
function armThrown(w,m,v,own){const g=armItem(w.series,w.series==='TG'?2:2.4);g.position.copy(m);scene.add(g);ARM.thr.push({w,g,pos:m.clone(),vel:v,own,t:0,a:rand(0,6),s:rand(9,14),yaw:Math.atan2(v.x,v.z)});}
// 当たるのは、地面、建物、橋、洞くつの壁だけ（電線や信号、車、敵には引っかからない）。答えは {t,n}
function thrRay(o,d,L){let t=L,n=null,q=null;const box=b=>{const h=rayBox(o,d,b);if(h>=0&&h<t){t=h;q=b;}},mx=o.x+d.x*L/2,mz=o.z+d.z*L/2;for(const b of bNear(mx,mz,L/2+1))if(b.state===0)box(b);for(const b of SLABS)box(b);
  if(q){const p=_am2.copy(o).addScaledVector(d,t);n=_amN;const e=[[Math.abs(p.x-q.minX),-1,0,0],[Math.abs(p.x-q.maxX),1,0,0],[Math.abs(p.z-q.minZ),0,0,-1],[Math.abs(p.z-q.maxZ),0,0,1],[Math.abs(p.y-q.top),0,1,0],[Math.abs(p.y-(q.y0||-1e3)),0,-1,0]].sort((a,b)=>a[0]-b[0])[0];n.set(e[1],e[2],e[3]);}
  const ex=o.x+d.x*t,ez=o.z+d.z*t,g=groundY(ex,ez);if(o.y+d.y*t<g+.04){const a=o.y-groundY(o.x,o.z),b=g-(o.y+d.y*t);t*=clamp(a/Math.max(a+b,1e-4),0,1);n=_amN.set(0,1,0);}
  if(!n&&CAVE&&caveOut(ex,o.y+d.y*t,ez)){t=0;n=_amN.copy(d).negate();n.y=Math.max(n.y,-.2);n.normalize();}return n?{t,n}:null;}
function thrStep(o,dt){o.t+=dt;o.vel.y-=(o.w.grav||24)*dt;const L=o.vel.length()*dt;if(L<1e-5)return true;const d=_am1.copy(o.vel).normalize(),h=thrRay(o.pos,d,L);o.a+=o.s*dt;_amq.setFromAxisAngle(_amY,o.yaw);o.g.quaternion.copy(_amq).multiply(_amq.setFromAxisAngle(_am3.set(1,0,0),o.a));
  if(!h){o.pos.addScaledVector(d,L);o.g.position.copy(o.pos);return o.t<9&&!outB(o.pos,60);}
  const n=h.n,stick=o.w.th==='mn';o.pos.addScaledVector(d,Math.max(0,h.t-.02));o.g.position.copy(o.pos);if(stick||n.y>.6||o.t>6){thrLand(o,stick?n:_amY);return false;}
  const q=o.vel.dot(n);o.vel.addScaledVector(n,-1.45*q).multiplyScalar(.42);o.pos.addScaledVector(n,.1);if(o.vel.lengthSq()>9)playAt('boom1',o.pos,{gain:.05,rate:3.4,ref:8});return true;}
function thrLand(o,n){if(!o.own)return;const w=o.w,p=o.pos;if(w.sup){airCall(w,p.x,p.y,p.z,o.yaw,true);return;}
  if(w.th==='mn'){const id=(NET.guest?1e5:0)+ ++ARM.nid;mineAdd(id,p.x,p.y,p.z,n.x,n.y,n.z,w,true);airEv('mn',id,rd2(p.x),rd2(p.y),rd2(p.z),n.x,n.y,n.z);}
  else{turAdd(p.x,p.y,p.z,o.yaw,w,true);airEv('tg',w.id,rd2(p.x),rd2(p.y),rd2(p.z),rd2(o.yaw));}}
// ---- センサーマイン：敵が近づくと爆発する
function mineAdd(id,x,y,z,nx,ny,nz,w,own){const g=armItem('MN',3.4);g.position.set(x+nx*.05,y+ny*.05,z+nz*.05);g.quaternion.setFromUnitVectors(_amY,_am1.set(nx,ny,nz).normalize());g.rotateY(rand(0,6));scene.add(g);ARM.mines.push({id,x,y,z,n:new V3(nx,ny,nz),g,w,own,t:0,c:0});
  const L=ARM.mines.filter(m=>m.own===own);if(L.length>10)mineOff(L[0]);aPlayAt('bip',{x,y,z},{gain:.5,ref:14});}
function mineOff(m){scene.remove(m.g);const i=ARM.mines.indexOf(m);if(i>=0)ARM.mines.splice(i,1);}
function mineStep(m,dt){m.t+=dt;const on=m.t>.8,b=(m.t%(on?1.1:.22))<.09;if(b){const s=on?.20:.12;_am1.set(m.x,m.y,m.z).addScaledVector(m.n,.13);adLine(_am2.copy(_am1).addScaledVector(_amY,-s),_am3.copy(_am1).addScaledVector(_amY,s),s*2,s*2,1,on?.12:.6,.08,2.2,2.2);}
  if(!m.own||!on)return;if((m.c-=dt)<=0){m.c=.1;for(const e of enemies){if(e.dead||e.hidden)continue;const dx=e.pos.x-m.x,dy=e.pos.y+1.2*e.s-m.y,dz=e.pos.z-m.z,R=4.2+e.r*.5;if(dx*dx+dy*dy+dz*dz<R*R){mineBoom(m);return;}}}if(m.t>90){airEv('mx',m.id);mineOff(m);}}
function mineBoom(m){airEv('mx',m.id);mineOff(m);explode(new V3(m.x,m.y,m.z).addScaledVector(m.n,.35),m.w.radius,m.w.dmg,m.sr);}
// ---- セントリーガン：置くと立ち上がり、近くの敵を自動で撃つ
const TURS=1.3; // 大きさ
function turAdd(x,y,z,yaw,w,own){const T={x,y,z,yaw,hy:yaw,hp:0,w,own,t:w.life,k:0,cd:.6,rt:0,tgt:null,fl:0,kk:0,g:new THREE.Group(),h:null};T.g.position.set(x,y,z);T.g.rotation.y=yaw;T.g.visible=false;scene.add(T.g);ARM.turs.push(T);const L=ARM.turs.filter(q=>q.own===own);if(L.length>w.mag)turOff(L[0]);
  armModel('SENTRY','air/').then(a=>{if(!a)return;const pv=a.h.meta.piv||[0,.74,0],b=new THREE.Mesh(a.parts.get(0)[0],a.mat),h=T.h=new THREE.Group(),q=new THREE.Mesh(a.parts.get(1)[0],a.mat);b.castShadow=q.castShadow=true;h.position.set(...pv);q.position.set(-pv[0],-pv[1],-pv[2]);h.rotation.order='YXZ';h.add(q);T.g.add(b,h);T.lo=[[b,a.parts.get(0)],[q,a.parts.get(1)]];T.g.scale.setScalar(.01);T.g.visible=true;});aPlayAt('tdep',{x,y,z},{gain:.8,ref:18});}
function turOff(T){scene.remove(T.g);const i=ARM.turs.indexOf(T);if(i>=0)ARM.turs.splice(i,1);for(let k=0;k<6;k++)smoke.emit(T.x,T.y+.8,T.z,rand(-1.5,1.5),rand(.5,2.5),rand(-1.5,1.5),rand(.5,.9),.5,.5,.5);for(let k=0;k<8;k++)sparks.emit(T.x,T.y+.9,T.z,rand(-5,5),rand(2,7),rand(-5,5),rand(.2,.4),1,.8,.4);}
function turStep(T,dt){T.t-=dt;T.k=Math.min(1,T.k+dt*2.4);const w=T.w;if(T.t<=0){turOff(T);return;}if(!T.h)return;const s=T.k<1?TURS*(1-Math.pow(1-T.k,3))*(1+.12*Math.sin(T.k*Math.PI)):TURS;if(T.sc!==s){T.sc=s;T.g.scale.setScalar(s);}
  const cd=Math.hypot(camera.position.x-T.x,camera.position.z-T.z),l=cd<14?0:cd<34?1:2;if(T.l!==l){T.l=l;for(const [m,L] of T.lo)m.geometry=L[Math.min(l,L.length-1)];}
  const ox=T.x,oy=T.y+.74*TURS,oz=T.z;if((T.rt-=dt)<=0||T.tgt&&(T.tgt.dead||T.tgt.hidden)){T.rt=.3;let c=[];for(const e of enemies){if(e.dead||e.hidden)continue;const d=Math.hypot(e.pos.x-ox,e.pos.y-oy,e.pos.z-oz);if(d<w.range)c.push([d-(e===T.tgt?4:0),e]);}c.sort((a,b)=>a[0]-b[0]);T.tgt=null;for(const [d,e] of c.slice(0,4)){_am1.set(ox,oy,oz);_am2.set(e.pos.x-ox,e.pos.y+1.3*e.s-oy,e.pos.z-oz).normalize();const h=rayWorld(_am1,_am2,.6,w.range+6);if(h.kind==='enemy'||h.t>=d-e.r){T.tgt=e;break;}}}
  let ty=T.yaw+Math.sin(T.t*.9)*.9,tp=0;if(T.tgt){const e=T.tgt;ty=Math.atan2(e.pos.x-ox,e.pos.z-oz);tp=Math.atan2(e.pos.y+1.3*e.s-oy,Math.hypot(e.pos.x-ox,e.pos.z-oz));}
  const dy=wrapPi(ty-T.hy),mx=dt*(T.tgt?8:1.2);T.hy=wrapPi(T.hy+clamp(dy,-mx,mx));T.hp+=clamp(tp-T.hp,-dt*5,dt*5);T.kk=Math.max(0,T.kk-dt*9);T.h.rotation.set(-T.hp,T.hy-T.yaw,0);T.h.position.z=-.01-.035*T.kk;
  if(T.k<1||!T.tgt||Math.abs(dy)>.16)return;if((T.cd-=dt)<=0){T.cd=Math.max(T.cd,-.05)+1/w.tr;T.fl^=1;T.kk=1;T.g.updateMatrixWorld(true);const m=T.h.localToWorld(_am3.set(T.fl?.04:-.04,-.01,.71)),e=T.tgt,q=_am2.set(e.pos.x+rand(-.5,.5)*e.s,e.pos.y+rand(.8,1.7)*e.s,e.pos.z+rand(-.5,.5)*e.s).sub(m).normalize(),h=rayWorld(m,q,.2,w.range+12),p=_am4.copy(m).addScaledVector(q,h.t);
    addTracer(m,p);addFX(GLOW,m.x,m.y,m.z,0,0,0,.5,.9,.05,'ex');const n=ARM.turs.length;if(n<3||T.fl)playAt('ar'+(RND$()*4|0),m,{gain:n<3?.42:.34,ref:15,rate:rand(1.36,1.5)});
    if(T.own&&h.kind==='enemy'){hurtEnemy(h.obj,w.dmg,q,3);if(RND$()<.3)bleed(h.obj,p,q,4,false);}}
  if(T.t<4&&(T.t%.5)<.1)adLine(_am1.set(ox,oy+.35,oz),_am2.set(ox,oy+.6,oz),.25,.25,1,.1,.05,2,2);}
// ---- 毎コマ
function armFrame(dt){if(!AD.m)adInit();const w=W.st[W.cur],pl=G.state==='playing';
  if(pl&&!ARM.ld)airPre();
  // 投げる物は、一人称では画面の下に隠れてしまうので、少し上へ出して持つ
  {const g=w&&!VR.on&&w.model==='hand'&&WVAR[w.series],q=g&&g.userData.hq;if(q){const f=FP.on?1:0;if(g.userData.hf!==f){g.userData.hf=f;q.position.set(.03*f,-.035+.05*f,.18);}}}
  // 回る銃身（バルカン）
  {const on=pl&&w&&w.spin&&input.fire&&!VEH.cur&&W.ammo[W.cur]>0&&!(W.reloadT[W.cur]>0)&&P.downT<=0&&P.rollT<=0&&!P.downed,s0=ARM.spin;if(on&&!ARM.son){aPlay('vcS',{gain:.7});}if(!on&&ARM.son&&s0>.4)aPlay('vcE',{gain:.6});ARM.son=on;ARM.spin=clamp(s0+dt*(on?1/w.spin:-.9),0,1);const v=ARM.spin*ARM.spin*dt*34;if(v>0){ARM.ang=(ARM.ang||0)+v;const g=WVAR.VC;if(g&&g.userData.rot)g.userData.rot.rotation.z=ARM.ang;if(typeof FPR!=='undefined'&&w&&w.spin)FPR.drum+=v/(Math.PI/3);}
    if(on&&ARM.spin>=.9)aLoop('vc','vcL',.95,1+(w.lv||0)*.0012);}
  // 光線
  const B=ARM.beam;if(B&&(B.t-=dt)>0&&w&&w.kind==='beam'&&!VEH.cur){const a=muzzle(_am3),o=VR.on?a:camera.position,d=aimDir(_am2);beamDraw(_am3,_am4.copy(o).addScaledVector(d,B.L),B.c,1,B.hit);aLoop('lz','lzL',.6,1);}else if(B&&B.t<=0)ARM.beam=null;
  const Q=ARM.rp;if(Q){if((Q.t-=dt)>0){beamDraw(Q.a,Q.b,0x5affc8,1,Q.hit);aLoop('lz2','lzL',.5,1,Q.a,16);}else ARM.rp=null;}
  if(pl&&w&&w.kind==='frost'&&input.fire&&W.ammo[W.cur]>0&&!(W.reloadT[W.cur]>0)&&!VEH.cur)aLoop('fz','fzL',.7,1);
  for(let i=ARM.rail.length-1;i>=0;i--){const r=ARM.rail[i],k=1-(r.t+=dt)/.42;if(k<=0){ARM.rail.splice(i,1);continue;}adLine(r.a,r.b,(.30+r.t*1.1)*(VR.on?.35:1),.4+r.t*1.6,.18,.42,1,1.7*k*k,1.2*k*k);if(r.t<.16)adLine(r.a,r.b,VR.on?.03:.10,.14,.75,.9,1,6*(1-r.t/.16),5*(1-r.t/.16));
    _am1.copy(r.b).sub(r.a);const L=Math.min(46,_am1.length());_am1.normalize();_am2.set(-_am1.z,0,_am1.x).normalize();const u=_am4.crossVectors(_am1,_am2),R=.12+r.t*.9,n=26;let px=0,py=0,pz=0;for(let j=0;j<=n;j++){const s=j/n,a=s*24+r.t*7,c=Math.cos(a)*R,q=Math.sin(a)*R,x=r.a.x+_am1.x*L*s+_am2.x*c+u.x*q,y=r.a.y+_am1.y*L*s+_am2.y*c+u.y*q,z=r.a.z+_am1.z*L*s+_am2.z*c+u.z*q;if(j)adLine({x:px,y:py,z:pz},{x,y,z},.07,.07,.3,.6,1,2.2*k*k*(1-s*.8),2.2*k*k*(1-s*.8));px=x;py=y;pz=z;}}
  for(let i=ARM.thr.length-1;i>=0;i--){const o=ARM.thr[i];if(!thrStep(o,dt)){scene.remove(o.g);ARM.thr.splice(i,1);}}
  for(let i=ARM.zones.length-1;i>=0;i--)if(!zoneStep(ARM.zones[i],dt))ARM.zones.splice(i,1);
  if(ARM.zones.length){let b=null,bd=1e9;for(const Z of ARM.zones){const d=(Z.x-P.pos.x)**2+(Z.z-P.pos.z)**2;if(d<bd){bd=d;b=Z;}}aLoop('fire','fireL',.75*Math.min(1,b.t),1,b,22);}
  for(let i=ARM.mines.length-1;i>=0;i--)mineStep(ARM.mines[i],dt);for(let i=ARM.turs.length-1;i>=0;i--)turStep(ARM.turs[i],dt);
  airFrame(dt);if(AC)aLoopEnd(false);adFlush();}
function armClear(){for(const o of ARM.thr)scene.remove(o.g);for(const m of ARM.mines)scene.remove(m.g);for(const T of ARM.turs)scene.remove(T.g);ARM.thr.length=ARM.mines.length=ARM.turs.length=ARM.zones.length=ARM.rail.length=0;ARM.beam=ARM.rp=null;ARM.spin=0;ARM.son=false;ARM.ld=0;ARM.bt=0;if(AC)aLoopEnd(true);AD.n=0;if(AD.m)AD.m.visible=false;airClear();}
// ---- 相方が撃ったときの見た目
function rpArm(k,o,d){if(k==='beam'){const h=rayAim(o,d,.3,120);ARM.rp={t:.12,a:o.clone(),b:o.clone().addScaledVector(d,h.t),hit:!!h.kind};}else if(k==='frost'){frostShot(null,o,d,true);}else if(k==='rail'){const h=rayAim(o,d,.3,400);ARM.rail.push({a:o.clone(),b:o.clone().addScaledVector(d,h.t),t:0});aPlayAt('rg',o,{gain:.9,ref:40});}else return false;return true;}
// 相方からの知らせ
function airNet(a){const k=a[0],w=x=>WBYID[x]?wstat(x):null;
  if(k==='fz'){const e=NET.guest?NET.emap&&NET.emap.get(a[1]):enemies.find(x=>x.nid===a[1]);if(e)freeze(e,clamp(+a[2]||0,0,4));}
  else if(k==='np')zoneAdd(+a[1],+a[2],+a[3],clamp(+a[4],1,14),clamp(+a[5],1,12),0,false);
  else if(k==='th'){const q=ARSENAL.find(x=>x.series===a[1]);if(q&&(q.th||q.sup))armThrown(q,new V3(+a[2],+a[3],+a[4]),new V3(+a[5],+a[6],+a[7]),false);}
  else if(k==='cb')cbBits(+a[1],+a[2],+a[3],clamp(a[4]|0,1,12),+a[5],0,0,true);
  else if(k==='mn'){const q=wstat('MN0');mineAdd(a[1],+a[2],+a[3],+a[4],+a[5],+a[6],+a[7],q,false);}
  else if(k==='mx'){const m=ARM.mines.find(x=>x.id===a[1]&&!x.own);if(m)mineOff(m);}
  else if(k==='tg'){const q=w(a[1]);if(q&&q.th==='tg')turAdd(+a[2],+a[3],+a[4],+a[5],q,false);}
  else supNet(a);armSnd();}
// ---- 出撃前の画面に出す数字。[名前, 値] の並び
function armStat(w){const n=v=>Math.round(v);if(w.sup)return supStat(w);
  if(w.ex==='xr')return[['威力',n(w.dmg)+' ＋ 爆発 '+n(w.dmg*w.k2)],['連射',w.rof.toFixed(1)+' 発／秒'],['弾数',w.mag],['リロード',w.reload.toFixed(1)+' 秒'],['射程',w.range+' m'],['爆発',w.r2+' m']];
  if(w.ex==='np')return[['威力',n(w.dmg)+' ＋ 炎 '+n(w.dmg*w.k2)+'／秒'],['弾数',w.mag],['リロード',w.reload.toFixed(1)+' 秒'],['射程',w.range+' m'],['炎',w.r2+' m を '+w.zt+' 秒']];
  if(w.ex==='cb')return[['威力',n(w.dmg)+' ＋ 子弾 '+n(w.dmg*w.k2)+' × '+w.nc],['弾数',w.mag],['リロード',w.reload.toFixed(1)+' 秒'],['爆発',w.radius+' m、子弾 '+w.r2+' m']];
  if(w.th==='mn')return[['威力',n(w.dmg)],['弾数',w.mag],['リロード',w.reload.toFixed(1)+' 秒'],['爆発',w.radius+' m'],['置ける数','10 個、90 秒']];
  if(w.th==='tg')return[['威力',n(w.dmg)],['連射',w.tr+' 発／秒'],['射程',w.range+' m'],['働く時間',w.life+' 秒'],['置ける数',w.mag+' 台'],['次を置くまで',w.reload.toFixed(0)+' 秒']];
  return null;}
