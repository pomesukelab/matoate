// ================= 支援要請：砲撃、空爆、機銃掃射、ガンシップ、巡航ミサイル、衛星レーザー =================
// 発煙筒を投げた所か、照準器でねらった所を隊に伝える。目印の輪が出て、少しあとに来る。武器の 1 つとして持つので、操作は撃つだけ。
// 次に呼べるまでの時間は、もう片方の武器を使っている間も、車両に乗っている間も進む（bg）。
// 落ちる場所と時刻は、呼んだときの種（seed）から決まる。二人プレイでは、傷は呼んだ側だけが計算し、相方の画面には同じ物が同じ時に見える。
const SUP={kb:{n:'砲撃',c:[2.6,.34,.14],s:[.80,.10,.06],v:['kb0','kb1']},bk:{n:'空爆',c:[2.6,1.5,.10],s:[.92,.58,.05],v:['bk0','bk1'],m:['BOMBER','BOMB']},ks:{n:'機銃掃射',c:[.5,2.3,.5],s:[.10,.62,.20],v:['ks0','ks1'],m:['STRIKER']},
  gs:{n:'ガンシップ',c:[.4,1.7,2.6],v:['gs0','gs1'],m:['GUNSHIP']},ms:{n:'巡航ミサイル',c:[2.6,.8,.2],v:['ms0'],m:['CRUISE']},el:{n:'衛星レーザー',c:[2.6,.5,.35],v:['el0','el1']}};
const AIR={on:[],pl:[],gun:[],no:0,say:-9,vl:0,tg:null,pt:null,bm:null,bn:0,bw:0,rdy:[1,1]};
const airF=yaw=>[Math.sin(yaw),Math.cos(yaw)],aSm=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
async function airVoice(){if(AIR.vl||!AC)return;AIR.vl=1;try{const b=await fetch('fp/air/voice.bin').then(r=>{if(!r.ok)throw new Error('voice');return r.arrayBuffer();});armUnpack(b,(k,q)=>{AUD.buf['v:sup_'+k]=q;});}catch(e){AIR.vl=0;console.warn('支援の声',e);}}
function airSay(L,f){const now=G.time;if(!f&&now<AIR.say)return;AIR.say=now+6;radioQ.unshift({sp:'本部',t:'',key:'sup_'+L[RND$()*L.length|0],hq:true,story:true});}
function airLoad(k){for(const m of SUP[k].m||[]){const a=armModel(m,'air/');if(m==='BOMB')a.then(bombInit);}armSnd();airVoice();}
// ---- 出撃の用意：持っていく武器と支援の模型、絵、音を先に読む。途中で初めて使うときに読むと、出るのが遅れたり、画面が止まったりする
function airPre(){ARM.ld=1;if(!AD.m)adInit();for(const w of W.st){if(!w)continue;if(w.sup)airLoad(w.sup);if(w.th||w.sup&&w.kind==='throw')armModel(w.series);if(w.th==='tg')armModel('SENTRY','air/');if(w.ex||w.spin||w.th||w.kind==='beam'||w.kind==='frost')armSnd();}
  if(VR.on||NET.on)armModel('BOMB','air/').then(bombInit);} // 爆弾をまとめて描く計算式は、相方が呼んだときのためにも用意しておく
// VR の読み込み画面で、見えない大きさで 1 回描いておく（part_warm.js の vwmOn から）
function airWarm(inst,B){if(!ARM.ld)airPre();const m=AD.m;if(!m.visible){B.push([m,0,undefined,null,0,null]);AD.p.fill(0,0,12);AD.c.fill(0,0,16);for(const k of ['position','color'])m.geometry.attributes[k].needsUpdate=true;m.geometry.setDrawRange(0,6);m.visible=true;}if(AIR.bm)inst(AIR.bm);}
// ---- 飛行機とミサイルの形。遠いほど粗い形にする
function planeNew(k){const g=new THREE.Group(),o={k,g,M:[],F:[],l:-1,ok:false,off:false,h:null};g.rotation.order='YXZ';g.visible=false;scene.add(g);AIR.pl.push(o);
  armModel(k,'air/').then(a=>{if(!a||o.off)return;o.h=a.h.meta;for(const [id,L] of a.parts){const m=new THREE.Mesh(L[L.length-1],a.mat);let p=g;const c=o.h.fan&&id>0?o.h.fan[id-1]:null;if(c){p=new THREE.Group();p.position.set(c[0],c[1],c[2]);m.position.set(-c[0],-c[1],-c[2]);o.F.push(p);g.add(p);}p.add(m);o.M.push([m,L]);}o.ok=true;});return o;}
function planeAt(o,x,y,z,yaw,pitch,roll,dt){const g=o.g;g.position.set(x,y,z);g.rotation.set(pitch,yaw,roll);g.visible=o.ok;if(!o.ok)return;const c=camera.position,d=Math.hypot(x-c.x,y-c.y,z-c.z)/(VR.on?1.25:1)*(G.zoom?.4:1),l=d<75?0:d<190?1:2;if(o.l!==l){o.l=l;for(const [m,L] of o.M)m.geometry=L[Math.min(l,L.length-1)];}for(let i=0;i<o.F.length;i++)o.F[i].rotation.y+=dt*(i&1?-46:46);
  let s=o.sh;if(!s){s=o.sh=new THREE.Mesh(pShadow.geometry,pShadow.material);s.rotation.order='YXZ';s.renderOrder=1;scene.add(s);}const tx=x,tz=z,gy=groundY(tx,tz);s.visible=!TERR.on&&!CAVE&&Math.hypot(tx-c.x,tz-c.z)<95;if(s.visible){const r=o.k==='BOMBER'?20:o.k==='GUNSHIP'?11:o.k==='STRIKER'?7:2;s.position.set(tx,gy+.09,tz);s.rotation.set(-Math.PI/2,0,-yaw);s.scale.set(r,r*.72,1);}}
const planePt=(o,p,out)=>{o.g.updateMatrixWorld(true);return o.g.localToWorld(out.set(p[0],p[1],p[2]));};
function planeOff(o){o.off=true;scene.remove(o.g);if(o.sh)scene.remove(o.sh);const i=AIR.pl.indexOf(o);if(i>=0)AIR.pl.splice(i,1);}
// 通り道のいちばん高い所より上を飛ぶ
function airHigh(x,z,yaw,a,b,w,h){const [fx,fz]=airF(yaw);let m=-1e3;for(let s=a;s<=b;s+=16)m=Math.max(m,groundY(x+fx*s,z+fz*s));for(const q of buildings){if(q.state!==0)continue;const dx=(q.minX+q.maxX)/2-x,dz=(q.minZ+q.maxZ)/2-z,s=dx*fx+dz*fz,t=Math.abs(dx*fz-dz*fx),hx=(q.maxX-q.minX)/2,hz=(q.maxZ-q.minZ)/2,r=Math.abs(hx*fx)+Math.abs(hz*fz);if(s>a-r&&s<b+r&&t<w+Math.abs(hx*fz)+Math.abs(hz*fx))m=Math.max(m,q.top-h+17);}return Math.max(groundY(x,z),m)+h;}
// ---- 目印。輪か、帯の形の線を、地面の高さに沿わせておく
function mkPath(P_,y){return P_.map(([x,z])=>{const f=floorAt(x,z),g=groundY(x,z);return [x,(Math.abs(f-y)<2.6?f:g)+.16,z];});}
function mkRing(x,y,z,R,n){const L=[];for(let i=0;i<=n;i++){const a=i/n*6.2832;L.push([x+Math.cos(a)*R,z+Math.sin(a)*R]);}return {L:mkPath(L,y),x,y,z};}
function mkBand(L,w,c,k,on){for(let i=1;i<L.length;i++){if(on&&!on(i))continue;const a=L[i-1],b=L[i];if(Math.abs(a[1]-b[1])>2.2||Math.abs(a[1]-camera.position.y)>90)continue;const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1,s=-dz/l*w,t=dx/l*w;adFlat(a[0],a[1],a[2],b[0],b[1],b[2],s,t,s,t,c[0]*k,c[1]*k,c[2]*k);}}
// 線の上に立つ、低い光の壁（目の高さから見ても分かるように。下の半分は地面に隠れる）
function mkWall(L,h,c,k,on){for(let i=1;i<L.length;i++){if(on&&!on(i))continue;const a=L[i-1],b=L[i];if(Math.abs(a[1]-b[1])>2.2)continue;adWall(a[0],a[1],a[2],b[0],b[1],b[2],h,c[0]*k,c[1]*k,c[2]*k);}}
function mkDraw(S,R,p){ // p：来るまでの進み（0〜1）
  const c=SUP[S.k].c,b=(.7+.3*Math.sin(S.t*(5+p*9)))*(VR.on?.62:1),q=S.mk,far=1+clamp((Math.hypot(camera.position.x-S.x,camera.position.z-S.z)-25)/60,0,2);
  mkBand(q.L,.34*far,c,.8*b);mkWall(q.L,1.15*far,c,.42*b);if(q.T)for(const l of q.T)mkBand(l,.6*far,c,.8*b);
  if(!q.T){const r=R*(1-p);if(r>1.2){const n=18,L=[];for(let i=0;i<=n;i++){const a=i/n*6.2832+S.t*.6;L.push([S.x+Math.cos(a)*r,S.y+.16,S.z+Math.sin(a)*r]);}mkBand(L,.42*far,c,.8*b,i=>i%2);}}
  _am1.set(S.x,S.y+.1,S.z);_am2.set(S.x,S.y+22,S.z);adLine(_am1,_am2,1.1*far,.5*far,c[0],c[1],c[2],.55*b,0);}
// 色つきの煙
function supSmoke(S,dt){const c=SUP[S.k].s;if(!c||!((S.sa=(S.sa||0)-dt)<=0))return;S.sa=VR.on?.12:.085;const v=rand(.82,1.15);
  if(VR.on&&XF.ok)xfAdd({k:1,f0:.05,x:S.x,y:S.y+.3,z:S.z,vx:rand(-.4,.4)+.5,vy:rand(3.2,4.6),vz:rand(-.4,.4)+.2,drag:.3,rise:.8,s0:.6,s1:rand(3.8,5.2),life:rand(2.8,3.8),al:.8,roll:rand(-3,3),spin:rand(-.3,.3),r:c[0]*c[0]*v,g:c[1]*c[1]*v,b:c[2]*c[2]*v,gy:-1e4});
  else{addFX(SMOKE,S.x,S.y+.3,S.z,rand(-.3,.3)+.6,rand(3.4,4.8),rand(-.3,.3)+.25,.55,rand(3.8,5.2),rand(2.6,3.6),'trail');SMOKE.list[SMOKE.list.length-1].c=[c[0]*v,c[1]*v,c[2]*v];}}
// ---- 要請する。使えないときは弾を減らさない
function airCan(w){const no=(t,v)=>{if(AIR.no<=G.time){AIR.no=G.time+2.6;toastSafe(t);if(v)airSay(['ng0'],true);else sfx.click();}return false;};
  if(CAVE)return no('地下には届かない。空の見える場所で使おう',true);if(w.kind!=='call')return true;
  const c0=VR.on?0:camOff.dist,o=VR.on?muzzle(new V3()):camera.position.clone(),d=aimDir(new V3()),h=rayAim(o,d,c0*.9,c0+w.range);if(!h.kind)return no('届く場所に照準を合わせよう');AIR.tg=o.addScaledVector(d,h.t);AIR.ty=Math.atan2(d.x,d.z);return true;}
function airPoint(w,m){const p=AIR.tg;if(!p)return;AIR.pt={t:.7,b:p.clone(),c:SUP[w.sup].c};aPlay('call',{gain:.6});airCall(w,p.x,p.y,p.z,AIR.ty,true);}
function airCall(w,x,y,z,yaw,own,seed){const k=w.sup,D=SUP[k];if(!D||CAVE)return;seed=seed||1+(RND$()*1e6|0);airLoad(k);const f=groundY(x,z);if(y<f)y=f;
  if(own){airEv('sc',w.id,rd2(x),rd2(y),rd2(z),rd2(yaw),seed);if(w.kind==='throw')aPlayAt('smk',{x,y,z},{gain:.7,ref:20});}
  if(k==='gs'){gsCall(w,x,y,z,yaw,own);return;}
  const S={k,w,x,y,z,yaw,own,seed,t:0,T0:w.dl,R:srand(seed),pl:[],can:null,mk:null};supMake[k](S);AIR.on.push(S);if(w.kind==='throw'){S.can=armItem(w.series,2.4);S.can.position.set(x,y+.09,z);S.can.rotation.set(Math.PI/2,0,rand(0,6));scene.add(S.can);}
  toastSafe(`${own?'':'相方が'}${D.n}を要請：あと ${Math.round(S.T0)} 秒`);airSay(D.v);}
const supMake={
 kb(S){const w=S.w,R=S.R;S.mr=w.ar;S.mk=mkRing(S.x,S.y,S.z,w.ar,32);S.sh=[];const n=w.n+Math.floor(w.lv/20);for(let i=0;i<n;i++){const a=R()*6.283,r=i?Math.sqrt(R())*w.ar*.94:0;S.sh.push({t:S.T0+i*.25+R()*.14,x:S.x+Math.cos(a)*r,z:S.z+Math.sin(a)*r,j:R(),q:0});}S.end=S.sh[n-1].t+.9;},
 bk(S){const w=S.w,R=S.R,[fx,fz]=airF(S.yaw),v=S.v=70,n=w.n,np=Math.min(3,1+Math.floor(w.lv/38)),sp=7.2,len=sp*(n-1),W=np>1?30:7;S.h=airHigh(S.x,S.z,S.yaw,-150,len+120,W+22,62);S.sh=[];S.L=len;
  for(let p=0;p<np;p++){const o=p?(p===1?-25:25):0,dl=p?.5:0;S.pl.push({o:planeNew('BOMBER'),lat:o,dl,ph:R()*6});for(let i=0;i<n;i++){const s=-7+i*sp+(R()-.5)*2.4,t=o+(R()-.5)*8,x=S.x+fx*s+fz*t,z=S.z+fz*s-fx*t;S.sh.push({t:S.T0+dl+(s+7)/v,x,z,q:0,b:1,s,lat:t,dl});}}
  S.sh.sort((a,b)=>a.t-b.t);S.end=S.T0+len/v+6;S.mk=mkStrip(S,-9,len-3,W);},
 ks(S){const w=S.w,R=S.R,n=w.n+Math.floor(w.lv/12),[fx,fz]=airF(S.yaw),len=62;S.h=airHigh(S.x,S.z,S.yaw,-140,len+130,7.5,27);S.sh=[];S.pl.push({o:planeNew('STRIKER'),lat:0,dl:0,ph:0});for(let i=0;i<n;i++){const s=-5+len*(i+R()*.8)/n,t=(R()-.5)*7;S.sh.push({t:S.T0+(s+5)/72,x:S.x+fx*s+fz*t,z:S.z+fz*s-fx*t,q:0});}S.end=S.T0+5.5;S.mk=mkStrip(S,-6,len-4,4);},
 ms(S){S.mr=S.w.radius;S.mk=mkRing(S.x,S.y,S.z,S.w.radius,40);S.pl.push({o:planeNew('CRUISE')});S.h=airHigh(S.x,S.z,S.yaw,-420,10,12,58);S.end=S.T0+1.2;},
 el(S){S.mr=S.w.radius;S.mk=mkRing(S.x,S.y,S.z,S.w.radius+1.5,24);S.ax=S.x;S.az=S.z;S.end=S.T0+S.w.dur+.5;S.vx=S.vz=0;}};
function mkStrip(S,a,b,w){const [fx,fz]=airF(S.yaw),P_=(s,t)=>[S.x+fx*s+fz*t,S.z+fz*s-fx*t],L=[],n=Math.ceil((b-a)/6),T=[];for(let i=0;i<=n;i++)L.push(P_(a+(b-a)*i/n,-w));for(let i=n;i>=0;i--)L.push(P_(a+(b-a)*i/n,w));L.push(P_(a,-w));for(let s=a+8;s<b-4;s+=14)T.push(mkPath([P_(s,-Math.min(3,w*.6)),P_(s+3.4,0),P_(s,Math.min(3,w*.6))],S.y));return {L:mkPath(L,S.y),T};}
// ---- 進める
const supStep={
 kb(S,dt){const w=S.w;for(const s of S.sh){if(s.q>2)continue;const u=S.t-s.t;if(s.q===0&&u>-1.05){s.q=1;if(s.j<.6)aPlayAt('wis',{x:s.x,y:S.y+4,z:s.z},{gain:.5,ref:42,rate:.92+s.j*.4});}
   if(s.q===1&&u>-.5){s.q=2;const [fx,fz]=airF(S.yaw+(s.j-.5)*.3),d=s.d=new V3(fx*.42,-.907,fz*.42),b=new V3(s.x,S.y,s.z),o=b.clone().addScaledVector(d,-130),h=rayWorld(o,d,0,150);s.b=h.kind?o.addScaledVector(d,h.t):b;}
   if(s.q===2){if(u>=0){s.q=3;if(S.own)explode(s.b.clone(),w.radius,w.dmg);supDust(s.b,w.radius);}else{_am3.copy(s.b).addScaledVector(s.d,u*230);_am4.copy(_am3).addScaledVector(s.d,-17);adLine(_am4,_am3,.10,.8,1.5,.55,.10,0,1.5,.95);adLine(_am4,_am3,.04,.28,1,.86,.55,0,4,1);}}}
  return S.sh[S.sh.length-1].t;},
 bk(S,dt){const [fx,fz]=airF(S.yaw),w=S.w,v=S.v,G_=26;for(let k=0;k<S.pl.length;k++){const p=S.pl[k],s=-7+(S.t-S.T0-p.dl)*v+24,x=S.x+fx*s+fz*p.lat,z=S.z+fz*s-fx*p.lat,y=S.h+Math.sin(S.t*.9+p.ph)*.7+(p.dl?3:0)+Math.max(0,s-S.L-60)*.05;planeAt(p.o,x,y,z,S.yaw,-.012+Math.sin(S.t*.7+p.ph)*.008,Math.sin(S.t*.8+p.ph)*.03,dt);p.p={x,y,z};if(k<2)aLoop('bm'+S.seed+k,'bomL',1.5,1,p.p,75);}
  for(const s of S.sh){if(s.q>2)continue;if(s.q===0){s.y=floorAt(s.x,s.z);s.tf=Math.sqrt(2*Math.max(4,S.h-s.y)/G_);s.q=1;}const u=(S.t-s.t)/s.tf+1;if(u<0)continue;if(s.q===1){s.q=2;s.y=floorAt(s.x,s.z);if(RND$()<.34)aPlayAt('wis',{x:s.x,y:s.y+6,z:s.z},{gain:.55,ref:46,rate:rand(.7,.9)});}
   if(u>=1){s.q=3;const b=new V3(s.x,s.y+.3,s.z);if(S.own)explode(b,w.radius,w.dmg);supDust(b,w.radius);continue;}
   // 落ちる間は、飛行機の速さのまま前へ進みながら、下へ加速する
   const r=v*s.tf-24,k=(1-u)*r;_am3.set(s.x-fx*k,S.h-1.6-(S.h-1.6-s.y)*u*u,s.z-fz*k);_am4.set(fx*r,-2*(S.h-s.y)*u,fz*r).normalize();bombPut(_am3,_am4);}
  return S.T0+S.L/v+.6;},
 ks(S,dt){const [fx,fz]=airF(S.yaw),p=S.pl[0],v=122,s=(S.t-S.T0)*v-118,f=s<-60?aSm((-s-60)/330):0,c=s>30?(s-30)/170:0,y=S.h+f*92+c*c*62,x=S.x+fx*s,z=S.z+fz*s;planeAt(p.o,x,y,z,S.yaw,s<30?.26*Math.sin(Math.PI*clamp((-s-40)/360,0,1))+.05:-.42*aSm(c*1.6),s>30?-.95*aSm(c*1.2):Math.sin(S.t*2)*.05,dt);p.p={x,y,z};aLoop('st'+S.seed,'jetL',1.5,1,p.p,70);
  if(p.o.ok&&p.o.h.eng)for(const q of p.o.h.eng)for(const g of [-1,1]){planePt(p.o,[q[0]*g,q[1],q[2]-.4],_am3);addFX(GLOW,_am3.x,_am3.y,_am3.z,0,0,0,1.5,.8,.05,'glow');}
  if(!S.gs&&S.t>S.T0-.28){S.gs=1;aPlayAt('gau',{x:x+fx*60,y:S.y+14,z:z+fz*60},{gain:1.3,ref:80});}
  for(const q of S.sh){if(q.q>2)continue;const u=S.t-q.t;if(q.q===0&&u>-.24){q.q=1;const m=p.o.ok?planePt(p.o,p.o.h.mz,new V3()):new V3(x,y,z),b=new V3(q.x,floorAt(q.x,q.z),q.z),d=b.clone().sub(m),L=d.length();d.divideScalar(L);const h=rayWorld(m,d,2,L+4);q.m=m;q.d=d;q.L=h.kind?h.t:L;}
   if(q.q===1){if(u>=0){q.q=3;const b=_am4.copy(q.m).addScaledVector(q.d,q.L).clone();miniBoom(b,S.w.radius,S.w.dmg,S.own);if(q.t*37%1<.5)addFX(SMOKE,b.x,b.y+.2,b.z,rand(-1,1),rand(4,8),rand(-1,1),.8,rand(2.4,3.6),rand(.7,1.1),'kick');if(S.own)bkNear(b.x,b.z,1.2,(it,dx,dz)=>breakBk(it,q.d.x*7,4,q.d.z*7));}
    else{const e=1+u/.24,a=q.L*Math.max(0,e-.16),b=q.L*Math.min(1,e);_am3.copy(q.m).addScaledVector(q.d,a);_am4.copy(q.m).addScaledVector(q.d,b);adLine(_am3,_am4,.16,.5,1.6,.62,.10,.35,1.5,.95);adLine(_am3,_am4,.05,.16,1,.86,.5,.4,3.4,1);}}}
  return S.T0+1;},
 ms(S,dt){const [fx,fz]=airF(S.yaw),p=S.pl[0],T=S.T0,b=T-.95;if(S.done)return T;const at=(t,o)=>{if(t<b){const s=-92-(b-t)*122;o.set(S.x+fx*s,S.h+aSm((t-b+.8)/.8)*9,S.z+fz*s);}else{const u=clamp((t-b)/.95,0,1),i=1-u,h=S.h+9,a=i*i,c=2*i*u,s=a*-92+c*-34;o.set(S.x+fx*s,a*h+c*(h+30)+u*u*S.y,S.z+fz*s);}return o;};
  const q=at(S.t,_am3),d=at(S.t+.02,_am4).sub(q);if(S.t<T){const l=Math.hypot(d.x,d.z);planeAt(p.o,q.x,q.y,q.z,S.yaw,-Math.atan2(d.y,l||1e-3),0,dt);p.p={x:q.x,y:q.y,z:q.z};d.normalize();aLoop('ms'+S.seed,'jetL',1.5,.86,p.p,64);const n=VR.on?1:2;for(let i=0;i<n;i++){const k=3.9+i*1.1;addFX(SMOKE,q.x-d.x*k,q.y-d.y*k,q.z-d.z*k,rand(-.5,.5),rand(-.3,.5),rand(-.5,.5),1.1,4.2,rand(1.6,2.4),'trail');}
    addFX(GLOW,q.x-d.x*3.9,q.y-d.y*3.9,q.z-d.z*3.9,0,0,0,2.4,1.2,.06,'glow');adLine(_am1.copy(q).addScaledVector(d,-3.6),_am2.copy(q).addScaledVector(d,-8.5),.75,.1,1,.55,.2,4,0);if(!S.s1&&S.t>T-1.3){S.s1=1;aPlayAt('wis',{x:S.x,y:S.y+10,z:S.z},{gain:.9,ref:60,rate:.62});}}
  else{S.done=true;planeOff(p.o);S.pl.length=0;const c=new V3(S.x,S.y+.5,S.z);if(S.own)explode(c.clone(),S.w.radius,S.w.dmg);bigBoom(c,S.w.radius);}
  return T;},
 el(S,dt){const w=S.w,T=S.T0,b=S.t-T,R=w.radius;if(!S.s0){S.s0=1;aPlayAt('satC',{x:S.x,y:S.y+3,z:S.z},{gain:1,ref:60});}
  // 照準器を持っている間、光はねらった所へゆっくり動く
  if(S.own&&(S.at=(S.at||0)-dt)<=0){S.at=.15;const c=W.st[W.cur];if(c&&c.id===w.id&&!VEH.cur&&P.downT<=0&&!P.downed){const c0=VR.on?0:camOff.dist,o=VR.on?muzzle(_am3):camera.position,d=aimDir(_am4),h=rayAim(o,d,c0*.9,c0+w.range);if(h.kind){S.ax=o.x+d.x*h.t;S.az=o.z+d.z*h.t;if(NET.on&&(S.et=(S.et||0)-1)<0){S.et=1;airEv('em',S.seed,rd2(S.ax),rd2(S.az));}}}}
  const mv=b<0?3:9,dx=S.ax-S.x,dz=S.az-S.z,L=Math.hypot(dx,dz),k=L>.05?Math.min(1,mv*dt/L):0;S.x+=dx*k;S.z+=dz*k;const y=S.y=floorAt(S.x,S.z);_am3.set(S.x,y-.2,S.z);_am4.set(S.x-34,y+330,S.z-52);
  if(b<0){const u=1+b/T;S.mk=mkRing(S.x,y,S.z,(R+1.5)*(2.4-1.4*u),28);adLine(_am3,_am4,.16+.3*u,.16+.3*u,1,.25,.12,(.6+1.6*u*u)*(.7+.3*Math.sin(S.t*60)),.6*u);return T;}
  if(b>w.dur){const e=1-(b-w.dur)/.5;if(e>0)adLine(_am3,_am4,2.4*e,2.4*e,1,.4,.2,2*e,e);return T+w.dur;}
  const e=Math.min(1,b*7)*Math.min(1,(w.dur-b)*5),f=1+Math.sin(S.t*83)*.06+Math.sin(S.t*47)*.05;adLine(_am3,_am4,R*1.9*f,R*1.9*f,1,.22,.08,.75*e,.5*e);adLine(_am3,_am4,R*.8*f,R*.8*f,1,.48,.2,2.6*e,2*e);adLine(_am3,_am4,R*.30,R*.30,1,.92,.8,8*e,8*e);
  addFX(GLOW,S.x,y+1.2,S.z,0,0,0,R*1.9,R*2.4,.07,'flash');for(let i=0;i<3;i++){const a=rand(0,6.283),s=rand(8,20);sparks.emit(S.x+Math.cos(a)*R*.3,y+.4,S.z+Math.sin(a)*R*.3,Math.cos(a)*s,rand(4,15),Math.sin(a)*s,rand(.3,.7),1,.6,.25);}
  if((S.f=(S.f||0)-dt)<=0){S.f=.09;const a=rand(0,6.283);addFX(FIRE,S.x+Math.cos(a)*R*.5,y+.3,S.z+Math.sin(a)*R*.5,Math.cos(a)*6,rand(3,8),Math.sin(a)*6,1.1,rand(2.6,4),rand(.4,.7),'hot');addFX(SMOKE,S.x+Math.cos(a)*R*.7,y+.6,S.z+Math.sin(a)*R*.7,Math.cos(a)*5,rand(3,7),Math.sin(a)*5,1.5,6,rand(1.8,2.8),'soot');}
  if((S.g=(S.g||0)-dt)<=0){S.g=.22;splat(S.x,y,S.z,R*rand(.8,1.1),[.05,.04,.035],16);}flashLight.position.set(S.x,y+4,S.z);flashLight.intensity=Math.max(flashLight.intensity,6*e);aLoop('el'+S.seed,'satL',1.15*e,1,{x:S.x,y:y+4,z:S.z},55);{const q=Math.hypot(P.pos.x-S.x,P.pos.z-S.z);G.shake=Math.max(G.shake,.18*clamp(1-q/70,0,1));}
  if(S.own&&(S.a=(S.a||0)-dt)<=0){S.a=.1;for(const q of enemies){if(q.dead)continue;const x=q.pos.x-S.x,z=q.pos.z-S.z,l=Math.hypot(x,z);if(l>R+q.r*.55)continue;hurtEnemy(q,w.dmg*.1,_am1.set(x,0,z).normalize(),2);armBurn(q,w.dmg*.12,1.6);G.hitT=.06;}
   S.n=(S.n|0)+1;if(S.n%3===0){elGround(S.x,S.z,R*.7,w.dmg*.18);if(NET.guest)airEv('eb',rd2(S.x),rd2(S.z),rd2(R*.7),Math.round(w.dmg*.18));const q=Math.hypot(P.pos.x-S.x,P.pos.z-S.z);if(q<R&&P.pos.y<y+12)hurtPlayer(Math.max(1,Math.round(w.dmg*.05*DF.self)));}}
  return T+w.dur;}};
function elGround(x,z,R,dmg){if(!NET.guest)for(const b of bNear(x,z,R+1))if(b.state===0&&x>b.minX-R&&x<b.maxX+R&&z>b.minZ-R&&z<b.maxZ+R)damageBuilding(b,dmg);bkNear(x,z,R,(it,dx,dz)=>breakBk(it,dx*2,4,dz*2));}
// 着弾の土煙（爆発の絵に足す）。描きすぎないように、混み合うときは減らす
function supDust(p,R){if(VR.on)return;const n=EXG.n>9?2:4;for(let i=0;i<n;i++){const a=rand(0,6.283),s=rand(3,8);addFX(SMOKE,p.x+Math.cos(a)*R*.25,p.y+.5,p.z+Math.sin(a)*R*.25,Math.cos(a)*s,rand(5,13),Math.sin(a)*s,R*.18,R*rand(.5,.8),rand(1.1,1.9),'kick');}}
// ---- 落ちていく爆弾（まとめて描く）
function bombInit(a){if(!a||AIR.bm)return;const L=a.parts.get(0),m=AIR.bm=new THREE.InstancedMesh(L[Math.min(1,L.length-1)],a.mat,48);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;m.count=0;m.visible=false;scene.add(m);AIR.bw=VR.on?0:3;}
function bombPut(p,d){const m=AIR.bm;if(!m||AIR.bn>=48)return;_amq.setFromUnitVectors(_amZ,d);_m.compose(p,_amq,_s.setScalar(1.25));m.setMatrixAt(AIR.bn++,_m);}
// ---- とても大きな爆発（巡航ミサイル）
function bigBoom(p,R){aPlayAt('big',p,{gain:1.5,ref:110});G.shake=Math.max(G.shake,clamp(1.15-p.distanceTo(P.pos)/170,0,1)*.95);flashLight.position.set(p.x,p.y+7,p.z);flashLight.intensity=16;const gy=floorAt(p.x,p.z);splat(p.x,gy,p.z,R*1.1,[.045,.04,.036],40);AIR.wave={x:p.x,y:gy,z:p.z,R:R*2.1,t:0};
  if(xfOn()){const l=VR.on?1:.7;for(let i=0;i<8;i++){const a=i/8*6.283,c=rand(.09,.15);xfAdd({k:1,f0:0,x:p.x+Math.cos(a)*R*.3,y:gy+R*.06,z:p.z+Math.sin(a)*R*.3,vx:Math.cos(a)*R*1.1,vy:rand(.5,2),vz:Math.sin(a)*R*1.1,drag:1.9,s0:R*.3,s1:R*rand(.8,1.1),life:rand(2,3)*l,al:.6,roll:rand(-.6,.6),r:.30,g:.265,b:.21,gy});if(i<5)xfAdd({k:1,f0:.1,delay:.15+i*.12,x:p.x+rand(-.15,.15)*R,y:p.y+R*(.4+i*.22),z:p.z+rand(-.15,.15)*R,vx:0,vy:R*.34,vz:0,drag:.4,rise:.6,s0:R*.8,s1:R*1.5,life:rand(4,6)*l,al:VR.on?.85:.7,roll:rand(-3,3),spin:rand(-.1,.1),r:c,g:c*.95,b:c*.9,gy:gy-9});}return;}
  const h=HQN?1:.6;for(let i=0;i<26*h;i++){const a=rand(0,6.283),s=rand(.2,1)*R*.8;addFX(FIRE,p.x+Math.cos(a)*s*.35,p.y+rand(0,.5)*R,p.z+Math.sin(a)*s*.35,Math.cos(a)*s*1.2,rand(6,26),Math.sin(a)*s*1.2,R*.34,R*rand(.6,.9),rand(.9,1.7),'hot');}
  for(let i=0;i<24*h;i++){const a=i/(24*h)*6.283;addFX(SMOKE,p.x+Math.cos(a)*R*.4,gy+1,p.z+Math.sin(a)*R*.4,Math.cos(a)*R*1.5,rand(1,4),Math.sin(a)*R*1.5,R*.16,R*rand(.42,.6),rand(1.8,3),'dust');}
  for(let i=0;i<18*h;i++)addFX(SMOKE,p.x+rand(-.2,.2)*R,p.y+rand(.2,.9)*R,p.z+rand(-.2,.2)*R,rand(-3,3),rand(10,24),rand(-3,3),R*.3,R*rand(.6,.95),rand(3.4,5.4),'soot');addFX(GLOW,p.x,p.y+R*.3,p.z,0,0,0,R*2.6,R*4,.3,'flash');}
function waveDraw(dt){const q=AIR.wave;if(!q)return;q.t+=dt/.55;if(q.t>=1){AIR.wave=null;return;}const r=q.R*Math.sqrt(q.t),k=(1-q.t)*1.5,n=44,w=1.2+q.t*2.2;let px=q.x+r,pz=q.z;for(let i=1;i<=n;i++){const a=i/n*6.2832,x=q.x+Math.cos(a)*r,z=q.z+Math.sin(a)*r,c0=Math.cos(a-6.2832/n)*w,s0=Math.sin(a-6.2832/n)*w,c1=Math.cos(a)*w,s1=Math.sin(a)*w;adFlat(px,q.y+.5,pz,x,q.y+.5,z,c0,s0,c1,s1,k,k*.82,k*.6,.6*(1-q.t));px=x;pz=z;}} // 光が弱くなるのといっしょに、下地をかくす強さも弱める（そのままだと、終わりぎわに茶色い暗い帯が残る）
// ---- ガンシップ：上空を左へ回りながら、照準器で指した所を撃つ。呼んでから 25 秒いて、その間は、近くの敵も小さい砲で撃つ
function gsCall(w,x,y,z,yaw,own){let g=AIR.gun.find(q=>q.own===own&&!q.go);const D=SUP.gs;if(!g){const [fx,fz]=airF(yaw);g={w,own,o:planeNew('GUNSHIP'),x,y,z,cx:x,cz:z,th:Math.atan2(-fz,-fx)+.9,t:0,go:0,sh:[],a:0,ac:0,lx:0,lz:0,h:airHigh(x,z,yaw,-80,80,80,56),ya:yaw};AIR.gun.push(g);toastSafe(`${own?'':'相方が'}${D.n}を要請`);airSay(['gs0']);}else if(RND$()<.45)airSay(RND$()<.5?['gs1']:['gs2']);
  g.w=w;g.x=x;g.y=y;g.z=z;g.life=g.t+25;const at=Math.max(g.t,3.1)+.55+Math.max(0,g.sh.length*.45);g.sh.push({t:at,x,y,z,q:0,mk:mkRing(x,y,z,w.radius,28)});}
function gsStep(g,dt){g.t+=dt;const w=g.w,m=Math.min(1,dt*.7);g.cx+=(g.x-g.cx)*m;g.cz+=(g.z-g.cz)*m;if(!g.go&&g.t>g.life)g.go=1e-3;if(g.go)g.go+=dt/4.5;const i=aSm(g.t/3),R=76+360*(1-i)+(g.go?g.go*g.go*420:0);g.th-=dt*(g.go?.42*76/R*1.6:.42*Math.min(1,.45+76/R));
  const x=g.cx+Math.cos(g.th)*R,z=g.cz+Math.sin(g.th)*R,y=g.h+46*(1-i)+(g.go?g.go*g.go*70:0),vx=(x-g.lx)/Math.max(dt,1e-3),vz=(z-g.lz)/Math.max(dt,1e-3);if(g.lx&&dt>1e-4){const q=Math.atan2(vx,vz);g.ya=wrapPi(g.ya+clamp(wrapPi(q-g.ya),-dt*2.2,dt*2.2));}g.lx=x;g.lz=z;planeAt(g.o,x,y,z,g.ya,Math.sin(g.t*.7)*.015,-.17*i+Math.sin(g.t*1.1)*.012,dt);const p=g.p={x,y,z};aLoop('gs'+(g.own?1:0),'fanL',1.35,1,p,62);if(g.go>=1)return false;
  for(let k=g.sh.length-1;k>=0;k--){const s=g.sh[k],u=g.t-s.t;if(s.q===0){const S={k:'gs',t:g.t,x:s.x,y:s.y,z:s.z,mk:s.mk};mkDraw(S,w.radius,clamp(1+u/1.4,0,1));if(u<0)continue;s.q=1;const a=s.a=g.o.ok?planePt(g.o,g.o.h.mz,new V3()):new V3(x,y,z);s.b=new V3(s.x,s.y+.2,s.z);const d=s.b.clone().sub(a),L=d.length();d.divideScalar(L);const h=rayWorld(a,d,3,L+3);if(h.kind)s.b=a.clone().addScaledVector(d,h.t);s.L=a.distanceTo(s.b);s.d=d;aPlayAt('gsh',a,{gain:1.3,ref:90});addFX(GLOW,a.x,a.y,a.z,0,0,0,4,7,.09,'flash');for(let j=0;j<5;j++)smoke.emit(a.x,a.y,a.z,d.x*rand(4,12)+rand(-2,2),d.y*8,d.z*rand(4,12)+rand(-2,2),rand(.6,1.1),.7,.68,.64);}
    const e=(g.t-s.t)/.34;if(e>=1){g.sh.splice(k,1);if(g.own)explode(s.b.clone(),w.radius,w.dmg);supDust(s.b,w.radius);continue;}_am3.copy(s.a).addScaledVector(s.d,s.L*Math.max(0,e-.22));_am4.copy(s.a).addScaledVector(s.d,s.L*e);adLine(_am3,_am4,.2,.9,1.6,.55,.12,0,1.6,.95);adLine(_am3,_am4,.08,.3,1,.88,.6,0,5,1);}
  // 小さい砲
  if(g.t>3.4&&!g.go){if((g.ac-=dt)<=0){g.ac=.4;let c=null,bd=40*40;for(const e of enemies){if(e.dead||e.hidden)continue;const d=(e.pos.x-g.x)**2+(e.pos.z-g.z)**2;if(d<bd){bd=d;c=e;}}g.e=c;}
   const e=g.e;if(e&&!e.dead&&(g.t%2.6)<1.5){aLoop('gg'+(g.own?1:0),'vcL',.5,.82,p,60);if((g.a-=dt)<=0){g.a=.1;const a=g.o.ok?planePt(g.o,g.o.h.mz2,_am3):_am3.set(x,y,z),d=_am2.set(e.pos.x+rand(-1.3,1.3),e.pos.y+1.1*e.s+rand(-.6,.6),e.pos.z+rand(-1.3,1.3)).sub(a).normalize(),h=rayWorld(a,d,3,220),b=_am4.copy(a).addScaledVector(d,h.t);AIR.tr.push({a:a.clone(),d:d.clone(),L:h.t,t:0});if(h.kind==='enemy'){if(g.own){hurtEnemy(h.obj,w.dmg*.05,d,3);if(RND$()<.4)bleed(h.obj,b,d,4,false);}}else if(h.kind){for(let j=0;j<3;j++)sparks.emit(b.x,b.y,b.z,rand(-5,5),rand(2,8),rand(-5,5),rand(.12,.3),1,.75,.4);if(RND$()<.5)puff.emit(b.x,b.y,b.z,rand(-1,1),rand(1,3),rand(-1,1),.5,.5,.46,.4);}}}}
  return true;}
AIR.tr=[];
// ---- 毎コマ（part_arms.js の armFrame から）
function airFrame(dt){AIR.bn=0;bgReload(dt);
  if(AIR.pt){const q=AIR.pt;if((q.t-=dt)<=0)AIR.pt=null;else{const a=muzzle(_am3),k=Math.min(1,q.t*3)*(.7+.3*Math.sin(G.time*50)),c=q.c;adLine(a,q.b,.05,.09,c[0],c[1],c[2],1.6*k,1.6*k);}}
  for(let i=AIR.on.length-1;i>=0;i--){const S=AIR.on[i];S.t+=dt;const e=supStep[S.k](S,dt);if(S.t<S.T0)mkDraw(S,S.mr||4,S.t/S.T0);if(S.can&&S.t<e)supSmoke(S,dt);if(S.can&&S.t>e+4){scene.remove(S.can);S.can=null;}if(S.t>S.end&&!S.can){supOff(S);AIR.on.splice(i,1);}}
  for(let i=AIR.gun.length-1;i>=0;i--)if(!gsStep(AIR.gun[i],dt)){planeOff(AIR.gun[i].o);AIR.gun.splice(i,1);}
  for(let i=AIR.tr.length-1;i>=0;i--){const r=AIR.tr[i];r.t+=dt*420;if(r.t>r.L){AIR.tr.splice(i,1);continue;}_am3.copy(r.a).addScaledVector(r.d,Math.max(0,r.t-16));_am4.copy(r.a).addScaledVector(r.d,r.t);adLine(_am3,_am4,.08,.3,1.7,.42,.10,0,1.7,.95);}
  waveDraw(dt);const m=AIR.bm;if(m){if(!AIR.bn&&AIR.bw>0){AIR.bw--;m.setMatrixAt(AIR.bn++,VWU.z);}m.visible=AIR.bn>0;m.count=AIR.bn;if(AIR.bn)m.instanceMatrix.needsUpdate=true;}}
function supOff(S){for(const p of S.pl)planeOff(p.o);S.pl.length=0;if(S.can)scene.remove(S.can);}
function airClear(){for(const S of AIR.on)supOff(S);for(const g of AIR.gun)planeOff(g.o);for(const o of AIR.pl.slice())planeOff(o);AIR.on.length=AIR.gun.length=AIR.tr.length=0;AIR.pt=AIR.wave=null;AIR.say=-9;AIR.no=0;if(AIR.bm){AIR.bm.visible=false;AIR.bm.count=0;}}
// ---- 途中セーブ用：作戦中に変わる値を、数字・文字・配列だけの 1 つの物にして返す／戻す（弾と待ち時間は、ほかの武器と同じ W.ammo と W.reloadT）
//   on＝来る途中か落ちている途中の支援、gun＝上空のガンシップ、mine＝地雷、tur＝自動の銃、zone＝燃えている地面、thr＝投げて、まだ飛んでいる物。戻すのは自分の分だけ
function armSave(){const q=rd2,o={v:1,on:[],gun:[],mine:[],tur:[],zone:[],thr:[]};for(const t of ARM.thr)if(t.own)o.thr.push([t.w.id,q(t.pos.x),q(t.pos.y),q(t.pos.z),q(t.vel.x),q(t.vel.y),q(t.vel.z)]);for(const S of AIR.on)if(S.own&&!S.done)o.on.push([S.w.id,q(S.x),q(S.y),q(S.z),q(S.yaw),S.seed,q(S.t)]);for(const g of AIR.gun)if(g.own&&!g.go)o.gun.push([g.w.id,q(g.x),q(g.y),q(g.z),q(g.ya),q(g.life-g.t)]);
  for(const m of ARM.mines)if(m.own)o.mine.push([m.w.id,q(m.x),q(m.y),q(m.z),q(m.n.x),q(m.n.y),q(m.n.z),q(m.t)]);for(const T of ARM.turs)if(T.own)o.tur.push([T.w.id,q(T.x),q(T.y),q(T.z),q(T.yaw),q(T.t)]);for(const Z of ARM.zones)if(Z.own)o.zone.push([q(Z.x),q(Z.y),q(Z.z),Z.R,q(Z.t),q(Z.dps)]);return o;}
function armLoad(o){if(!o||o.v!==1)return;armSnd();const w=id=>WBYID[id]?wstat(id):null;
  for(const [id,x,y,z,a,b,c] of o.thr||[]){const q=w(id);if(q&&(q.th||q.sup))armThrown(q,new V3(x,y,z),new V3(a,b,c),true);}
  for(const [id,x,y,z,a,sd,t] of o.on||[]){const q=w(id);if(!q||!q.sup)continue;airCall(q,x,y,z,a,true,sd);const S=AIR.on[AIR.on.length-1];if(!S)continue;S.t=t;for(const s of S.sh||[])if(s.t<=t)s.q=3;}
  for(const [id,x,y,z,a,l] of o.gun||[]){const q=w(id);if(!q)continue;gsCall(q,x,y,z,a,true);const g=AIR.gun[AIR.gun.length-1];g.sh.length=0;g.t=3.2;g.life=g.t+l;}
  for(const [id,x,y,z,nx,ny,nz_,t] of o.mine||[]){const q=w(id);if(q){mineAdd((NET.guest?1e5:0)+ ++ARM.nid,x,y,z,nx,ny,nz_,q,true);ARM.mines[ARM.mines.length-1].t=t;}}
  for(const [id,x,y,z,a,t] of o.tur||[]){const q=w(id);if(q){turAdd(x,y,z,a,q,true);const T=ARM.turs[ARM.turs.length-1];T.t=t;}}for(const [x,y,z,R,t,d] of o.zone||[])zoneAdd(x,y,z,R,t,d,true);}
// 支援の「次に呼べるまで」は、ほかの武器や車両を使っている間も進む
function bgReload(dt){if(G.state!=='playing')return;for(let k=0;k<2;k++){const w=W.st[k];if(!w||!w.bg)continue;const held=k===W.cur&&!VEH.cur;if(!held){if(W.reloadT[k]>0){W.reloadT[k]-=dt;if(W.reloadT[k]<=0){W.reloadT[k]=0;W.ammo[k]=w.mag;}}else if(W.ammo[k]<=0)W.reloadT[k]=w.reload;}
  const rd=W.ammo[k]>0;if(rd&&!AIR.rdy[k]&&G.time>1){aPlay('bip',{gain:.55});if(!held)toastSafe(`${w.sup?SUP[w.sup].n+'の要請':w.name}：準備よし`);}AIR.rdy[k]=rd;}}
// ---- レーダーの印
function airRadar(plot){for(const S of AIR.on){const s=.5+.5*Math.sin(G.time*8);if(S.t<S.T0+2)plot(S.x,S.z,s>.4?'#ff9a3a':'#ffe2a0',9,true);for(const p of S.pl)if(p.p)plot(p.p.x,p.p.z,'#7fe0ff',7);}for(const g of AIR.gun)if(g.p)plot(g.p.x,g.p.z,'#7fe0ff',8);for(const T of ARM.turs)plot(T.x,T.z,'#7dff9a',6);for(const m of ARM.mines)plot(m.x,m.z,'#ff7a6a',4);}
function supNet(a){const k=a[0];if(k==='sc'){const w=WBYID[a[1]]&&wstat(a[1]);if(w&&w.sup)airCall(w,+a[2]||0,+a[3]||0,+a[4]||0,+a[5]||0,false,a[6]|0||1);}
  else if(k==='em'){const S=AIR.on.find(q=>q.seed===a[1]&&!q.own);if(S){S.ax=+a[2]||0;S.az=+a[3]||0;}}
  else if(k==='eb')elGround(+a[1]||0,+a[2]||0,clamp(+a[3]||0,0,8),clamp(+a[4]||0,0,6000));}
// ---- 出撃前の画面に出す数字
function supStat(w){const n=v=>String(Math.round(v)),L=[];if(w.sup==='kb')L.push(['威力',n(w.dmg)+' × '+(w.n+Math.floor(w.lv/20))+' 発'],['爆発',w.radius+' m（半径 '+w.ar+' m に落ちる）']);else if(w.sup==='bk')L.push(['威力',n(w.dmg)+' × '+w.n*Math.min(3,1+Math.floor(w.lv/38))+' 発'],['爆撃機',Math.min(3,1+Math.floor(w.lv/38))+' 機'],['爆発',w.radius+' m']);else if(w.sup==='ks')L.push(['威力',n(w.dmg)+' × '+(w.n+Math.floor(w.lv/12))+' 発'],['範囲','幅 8 m、長さ 62 m']);
  else if(w.sup==='gs')L.push(['威力',n(w.dmg)+' × '+w.mag+' 発'],['爆発',w.radius+' m'],['上空にいる時間','25 秒']);else if(w.sup==='ms')L.push(['威力',n(w.dmg)],['爆発',w.radius+' m']);else L.push(['威力',n(w.dmg)+'／秒を '+w.dur+' 秒'],['範囲','半径 '+w.radius+' m']);
  if(w.sup!=='gs')L.push(['届くまで',w.dl+' 秒']);if(w.sup!=='gs'&&w.mag>1)L.push(['続けて呼べる数',w.mag+' 回']);L.push(['次に呼べるまで',w.reload.toFixed(0)+' 秒']);return L;}
