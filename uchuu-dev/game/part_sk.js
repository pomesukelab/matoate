// ================= 作戦の道具箱（27 番から先の、段階のある作戦がみんなで使う） =================
// 作戦は SKD[番号] に、式の組として登録する（part_m27.js など）。MISSIONS の sk が、その番号
//   on() 出撃の用意、off() 片づけ、go(ph) 段階が始まったとき、waves(dt) 進行（部屋を作った側だけ）、frame(dt) 毎コマ（両方の画面）、pre() 作戦を選んだときの読み込み
//   save()・load(R) 途中のセーブ（途中から加わった相方にも、同じ物で伝わる）、ev(k,a) 相方への合図、L 無線、gm 無線に合わせた隊員の身ぶり（part_sq.js の GMN と同じ書き方。組_行 → 身ぶり 見る先）、bgm()、chat(kind) 隊員のおしゃべりを通すか、hit(e)・boom(p,R)・calm 気づかれないように進む作戦（part_m29.js）、moon 森の夜の月の向き、drop 物資の箱を落とす割合（1 より小さくする）、wait() VR の用意で待つか、tiny(on) VR の用意の間に 1 回描く
// 段階（SK.ph）は、部屋を作った側が skGo で決めて、合図 sk で相方へ伝える。目じるし、発煙筒、無線の出し方は作戦 26 と同じ（part_m26.js）
const SKD={},SK={D:null,ph:0,t:0,k:0,T:0,v:{},ev:[],end:0,je:0,dark:0,sy:0};
const SKN={H:'本部',O:'オペレーター',D:'葛城博士',S:'佐伯',M:'マルコ',A:'東',R:'リン'};Object.assign(SAY_NAME,SKN); // 始まりと終わりの無線（sayLines）でも、隊員全員が話せるように
const skMoon=()=>{const D=skDef();return !!(D&&D.moon);}; // 森の夜で、月を西南西に出す作戦（part_m26.js の mo）
const skDef=i=>{const m=MISSIONS[i==null?stageIdx:i];return m&&m.sk?SKD[m.sk]||null:null;};
// ---- 無線。D.L の i 番目の組。[話し手, 文, 話し手が倒れているときの代わり]。声の番号は cm_<作戦>_<組>_<行>。o.cut：まだ言っていない話を捨てる、o.a〜o.b：その行だけ
// 無線を出すのは、部屋を作った側だけ。相方の画面には、合図 say と、列を片づける合図 q（1 全部、2 話、0 おしゃべり）で伝わる
function skCut(k){radioQ=k===1?[]:radioQ.filter(k===2?m=>!m.story:m=>m.story);hostEv('sk','q',k);}
function skSay(i,o){const D=SK.D;if(!D||!D.L[i]||NET.guest)return;o=o||{};skCut(o.cut?1:0);const up=c=>{const n=npcs.find(n=>n.name===SKN[c]);return !!(n&&n.alive);};
  D.L[i].forEach(([s,t,alt],k)=>{if(k<(o.a||0)||k>=(o.b||99))return;let w=s;if('SMAR'.includes(s)&&!up(s)){if(!alt)return;w='SMAR'.includes(alt)&&!up(alt)?'O':alt;}const sp=SKN[w]||w,id=`cm_${stageIdx}_${i+1}_${k}`;radioQ.push({sp,t,key:w===s?id:'none',hq:!'SMAR'.includes(w),story:true});hostEv('say',sp,t,id);});}
// 声は、作戦ごとに 1 つのファイル（fp/nu/v27.bin など。作り方は asset/nushi/voice.py）。作戦を選んだときに読んで、鳴らすときにほどく。出たら、ほどいた分を捨てる
// ページの終わり（audiodata）まで読めてから audioData を呼ぶ。先に呼ぶと、声が 1 つも無い物が覚えられて、出撃できなくなる（#m27 のリンクから来たとき、声のファイルの方が早く届くことがある）
const SKV={};
function skVoice(i){const m=MISSIONS[i],n=m&&m.sk;if(!n)return null;const q=SKV[n]||(SKV[n]={ok:0,t:0,K:[]});if(q.ok||q.t>performance.now())return q;q.t=performance.now()+20000;
  fetch('fp/nu/v'+n+'.bin').then(r=>{if(!r.ok)throw new Error('v'+n);return r.arrayBuffer();}).then(b=>document.readyState!=='loading'?b:new Promise(r=>document.addEventListener('DOMContentLoaded',()=>r(b),{once:true}))).then(b=>{const h=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,h))),V=audioData().v;for(const k in H){const u=new Uint8Array(b,4+h+H[k][0],H[k][1]);let s='';for(let j=0;j<u.length;j+=8192)s+=String.fromCharCode.apply(null,u.subarray(j,j+8192));V[k]=btoa(s);q.K.push(k);}q.ok=1;}).catch(e=>{q.ok=-1;setTimeout(()=>{if(q.ok<0){q.ok=0;q.t=0;}},8000);console.warn('無線の声',e);});return q;}
function skVoiceOff(){for(const n in SKV)for(const k of SKV[n].K){delete AUD.buf['v:'+k];delete AUD.pending['v:'+k];}}
const skDrop=()=>{if(!NET.guest)skCut(2);}; // まだ言っていない指示を捨てる（もう済んだことを、あとから言わせない）
const skQuiet=()=>!radioQ.length&&subT<=.4;
// ---- 段階
function skGo(ph,net){const S=SK;S.ph=ph;S.t=0;S.k=0;if(!NET.guest){if(!net)hostEv('sk','g',ph);const w=Math.min(S.D.wave?S.D.wave[ph]:ph,WAVES.length-1);if(w!==G.wave){G.wave=w;hostEv('wv',w,1);}SV.due=1.5;}S.D.go(ph,net);}
function skOn(){const S=SK,D=skDef();if(!D)return;Object.assign(S,{D,ph:0,t:0,k:0,T:0,v:{},ev:[],end:0,je:0,jn:0,dark:0,sy:0});D.on();}
function skOff(){const S=SK;if(!S.D)return;skVoiceOff();S.D.off();S.D=null;S.ev.length=0;skDark(0);if((S.ey||1)!==1){REALX.grade.ex/=S.ey;S.ey=1;}SKG.L=[];SKG.d=1;M26.goal=M26.bp=null;m26Mark(0);m26VrMark(0);if(M26B.g)M26B.g.visible=false;if(SKG.m)SKG.m.visible=false;}
// 目じるし：画面の三角と地面の名前（part_m26.js の物）。b を付けると、そこに発煙筒
function skGoal(x,z,k,h,b){M26.goal=x==null?null:{x,z,k,h};M26.bp=b||null;}
// 終わりの無線を最後まで聞いて、作戦成功
function skClose(){SK.end=.01;MISSIONS[stageIdx].close.forEach(([s,t],k)=>{const sp=SKN[s]||s,id=`cl_${stageIdx}_${k}`;radioQ.push({sp,t,key:id,hq:!'SMAR'.includes(s),story:true});hostEv('say',sp,t,id);});G.cleared=true;G.extDone=true;}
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
function skgMake(){const N=SKG.N,g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);
  for(const k of ['A','C']){const a=SKG[k]=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute('i'+k,a);}g.instanceCount=0;
  const m=SKG.m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{uH:{value:new V3()}},
    vertexShader:`attribute vec4 iA,iC;uniform vec3 uH;varying vec3 vU,vC;
void main(){vec3 E=uH-iA.xyz;float d=length(E);E/=max(d,.01);vec3 P;float f=iC.a;
 if(iA.w<0.){P=iA.xyz+vec3(position.x,0.,position.y)*-iA.w;f*=exp(-d*.006);vU=vec3(position.xy,1.);}
 else{vec3 X=normalize(vec3(E.z+.0001,0.,-E.x)),Y=cross(E,X);P=iA.xyz+E*.35+(X*position.x+Y*position.y)*iA.w*(1.+d*.010);f*=exp(-d*.0015);vU=vec3(position.xy,0.);}
 vC=iC.rgb*f;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
    fragmentShader:`varying vec3 vU,vC;void main(){float r=length(vU.xy),h=max(0.,1.-r),a=vU.z>.5?h*h*(1.4-.4*h):exp(-r*r*70.)*1.6+h*h*h*.20;if(a<.002)discard;gl_FragColor=vec4(vC*a,1.);}`}));
  m.frustumCulled=false;m.renderOrder=6.9;m.name='skg';scene.add(m);}
function skgFrame(dt){const S=SKG;if(!S.m){if(!S.L.length)return;skgMake();}for(const q of S.L){const t=q.on?1:0;if(q.k===t)continue;if(q.w>0){q.w-=dt;continue;}q.k=t>q.k?Math.min(t,q.k+dt*3):Math.max(t,q.k-dt*7);S.d=1;}
  if(S.d){S.d=0;let n=0;for(const q of S.L){if(q.k<=0||n>=S.N)continue;S.A.array.set([q.x,q.y,q.z,q.s],n*4);S.C.array.set([q.c[0],q.c[1],q.c[2],q.a*q.k*(VR.on?.6:1)],n*4);n++;}S.m.geometry.instanceCount=n;S.A.needsUpdate=S.C.needsUpdate=true;}
  S.m.visible=S.m.geometry.instanceCount>0;S.m.material.uniforms.uH.value.copy(camera.position);}
// ---- 消灯：自分と隊員の頭の灯り、車両の前照灯（SK.dark）
function skDark(on){if(!!SK.dark===!!on)return;SK.dark=on?1:0;const n=WX==='night'||CAVE;if(n){headlamp.intensity=on?0:CAVE?3.2:2.8;setLamps(!on);}}
// 目が慣れる：灯りを消した暗い所で、だんだん見えてくる。q はふだんの何倍の明るさか（スマホ、PC、VR とも同じ値を見る）
function skEye(q,dt){const a=SK.ey||1,k=Math.abs(q-a)<.004?q:a+(q-a)*Math.min(1,dt*(q>a?.32:1.6));if(k===a)return;REALX.grade.ex*=k/a;SK.ey=k;}
// ---- 毎コマ
function skFrame(dt){const S=SK,D=S.D;if(!D)return;if(G.state==='playing'&&NET.guest){S.t+=dt;S.T+=dt;}{const q=skVoice(stageIdx);if(q&&!q.ok&&S.T<9&&radioQ.length&&subT<.3)subT=.3;}m26Men(); // 声がまだ届いていないうちは、始まりの無線を待たせる
  if(G.state==='playing'){m26Mark(1);m26VrMark(1);}else{m26Mark(0);m26VrMark(0);}
  for(let i=S.ev.length-1;i>=0;i--)if((S.ev[i][0]-=dt)<=0)S.ev.splice(i,1)[0][1]();
  const bw=VR.warm&&!M26.bp;if(bw){M26.bp=[P.pos.x,P.pos.z-6];M26B.a=9;}m26Beacon(dt,G.time);if(bw){M26.bp=null;M26B.a=0;} // 発煙筒の光は、途中で初めて出る作戦がある。Quest で一瞬止まらないように、出撃の用意の間に 1 回描いておく
  D.frame(dt);skgFrame(dt);for(let i=enemies.length-1;i>=0;i--){const e=enemies[i];if(e.dead)continue;if(e.gone26)enemies.splice(i,1);else if(e.hidden&&NET.guest&&performance.now()-(e.seen||0)>6000){enemies.splice(i,1);if(NET.emap&&NET.emap.get(e.nid)===e)NET.emap.delete(e.nid);}} // 相方の画面では、部屋を作った側で走り去った虫は、合図が来なくなる。見えなくなってから少しあとに片づける
  if(S.jn&&NET.guest&&RP&&RP.seenAt&&RP.tp.lengthSq()>1){S.jn=0;const q=RP.tp,w=KO().hw;let x=q.x-Math.cos(RP.yaw)*1.7;if(w&&q.y>w.H-1.4&&Math.abs(q.x-w.cx)<9)x=clamp(x,w.xa+1.3,w.xb-1.3);P.pos.set(x,q.y+.12,q.z+Math.sin(RP.yaw)*1.7);P.vel.set(0,0,0);P.yaw=RP.yaw;P.invuln=Math.max(P.invuln,2.5);} // 途中から加わった相方は、部屋を作った人のすぐ横から（始まりの場所は、もう落ちているかもしれない）
  if(NET.host&&NET.startMsg&&NET.startMsg.mid&&NET.guestSeed===NET.seed&&S.je!==NET.ep){S.je=NET.ep;hostEv('sk','j',skSave());}}
// ---- セーブと、相方への合図
function skSave(){const S=SK,r=x=>Math.round(x*100)/100;return Object.assign({ph:S.ph,t:r(S.t),T:r(S.T),k:S.k,v:JSON.parse(JSON.stringify(S.v))},S.D.save?S.D.save():{});}
function skLoad(R,nt){const S=SK;if(!R||typeof R!=='object')return;S.jn=nt?1:0;S.ph=clamp(R.ph|0,0,9);S.t=+R.t||0;S.T=+R.T||0;S.k=R.k|0;S.v=R.v&&typeof R.v==='object'?R.v:{};S.D.load(R,nt);}
function skEv(e){const S=SK,k=e[2];if(!S.D)return;if(k==='g')skGo(e[3]|0,true);else if(k==='j')skLoad(e[3],1);else if(k==='q')skCut(e[3]|0);else if(S.D.ev)S.D.ev(k,e.slice(3));}
function skTell(c,t){const sp=SKN[c]||c;radioQ.push({sp,t,key:'none',hq:!'SMAR'.includes(c),story:true});hostEv('say',sp,t,'none');}
// ================= ゲームへのつなぎ =================
{const w=(f,g)=>g(f);
 resetGame=w(resetGame,f=>function(){skOff();SK.rs=skDef();try{f();}finally{SK.rs=null;}skOn();});
 clearWorld=w(clearWorld,f=>function(){skOff();f();});
 // dim：[窓の明るさ, 街灯が点くか]。人のいなくなった町は、夜でも暗い
 setWeather=w(setWeather,f=>function(n){const D=SK.rs,W=WEATHER[n];REALU.night.y=0;if(!D||!D.dim||!W)return f(n);const e=W.em,p=W.pools;W.em=D.dim[0];W.pools=D.dim[1];try{f(n);}finally{W.em=e;W.pools=p;}REALU.night.y=1;BFU.e.value.y=-1;FU.fEm.value=0;});
 // 隊員のロケット弾で、作戦の大事な物（自分の立っている高架など）がこわれないように。D.keep(K) が真の物は、味方の爆発では傷まない
 explode=w(explode,f=>function(p,R,d,src){if(SK.D&&SK.D.boom&&d>0&&!NET.guest)SK.D.boom(p,R);if(src!=='ally'||!SK.D||!SK.D.keep)return f(p,R,d,src);SK.al=1;try{return f(p,R,d,src);}finally{SK.al=0;}});
 koHit=w(koHit,f=>function(K,d,o){if(SK.al&&SK.D&&SK.D.keep(K))return;return f(K,d,o);});
 // 「全員、消灯。伏せろ」：灯りを消している間、隊員はひざをついて、山の主の方を見ている
 {const T=SQ.tick,F=SQ.face;SQ.tick=(n,dt,lk)=>{T(n,dt,lk);if(SK.dark&&n.onGround&&n.downT<=0&&Math.hypot(n.vel.x,n.vel.z)<.6)n.kn=1;};
  SQ.face=(n,dt)=>{const o=SK.dark&&M26.o;if(!o)return F(n,dt);const x=o.pos.x-n.pos.x,z=o.pos.z-n.pos.z;return Math.hypot(x,z)>45?Math.atan2(x,z):n.yaw;};}
 // 気づかれないように進む作戦：hit(e) 弾や爆発が当たった虫、boom(p,R) 爆発の音がした所、calm が真なら、隊員は気づいていない虫を避けて離れない（そばを静かについて来る）
 hurtEnemy=w(hurtEnemy,f=>function(e,dmg,dir,force,blast){if(e.run&&!NET.guest&&SK.D&&SK.D.hit&&!e.dead)SK.D.hit(e);return f(e,dmg,dir,force,blast);});
 alOff=w(alOff,f=>function(n){if(SK.D&&SK.D.calm)return;f(n);});
 alPick=w(alPick,f=>function(n){f(n);if(SK.D&&SK.D.calm)n.wat=null;});
 aggroOn=w(aggroOn,f=>function(e){if(e.run&&SK.D)return;f(e);}); // 走りぬける虫（e.run）は、撃たれても、こちらへ来ない
 updateWaves=w(updateWaves,f=>function(dt){if(SK.D)skWaves(dt);else f(dt);});
 startWave=w(startWave,f=>function(i){f(i);if(SK.D)G.pending=[];});
 isWon=w(isWon,f=>function(){return SK.D?(G.state==='playing'||G.state==='paused')&&!!G.cleared:f();});
 armFrame=w(armFrame,f=>function(dt){f(dt);skFrame(dt);});
 missionInfo=w(missionInfo,f=>function(i){const D=skDef(i);if(D&&unlocked(i)){if(D.pre)D.pre();skVoice(i);}return f(i);});
 vhlFrame=w(vhlFrame,f=>function(dt){const W=WEATHER[WX];if(!SK.dark||!W)return f(dt);const p=W.pools;W.pools=false;f(dt);W.pools=p;});
 vwmCars=w(vwmCars,f=>function(){return !!(SK.D&&SK.D.wait&&SK.D.wait())||f();});
 vwmOn=w(vwmOn,f=>function(){f();if(SK.D&&SK.D.tiny)SK.D.tiny(1);});
 vwmOff=w(vwmOff,f=>function(){f();if(SK.D&&SK.D.tiny)SK.D.tiny(0);});
 chatter=w(chatter,f=>function(kind,who,force){if(SK.D&&SK.D.chat&&!SK.D.chat(kind))return false;return f(kind,who,force);});
 dropFrom=w(dropFrom,f=>function(e){if(SK.D&&SK.D.drop&&RND$()>SK.D.drop)return;return f(e);});
 svSnap=w(svSnap,f=>function(){const o=f();if(SK.D)o.sk=skSave();return o;});
 svState=w(svState,f=>function(R){f(R);if(SK.D)skLoad(R.sk);});
 bgmChoose=w(bgmChoose,f=>function(){if(SK.D&&SK.D.bgm&&(G.state==='playing'||G.state==='paused')&&!G.cleared){const b=SK.D.bgm();if(b)return b;}return f();});
}
