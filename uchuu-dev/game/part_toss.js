// ================= 投げる：トリガーを引いたまま腕を振り、離すと、振った向きと強さで飛ぶ =================
// 手榴弾など、投げる武器（kind:'throw'）を選んでいるときだけ。トリガーを引くとピンが抜け、離したときに手から飛び出す
// 腕を振らずに離したときは、これまでと同じく、手を向けた方へ決まった強さで投げる。そのときに落ちる所は、点線と輪で見せる
const TOSS={h:Array.from({length:24},()=>({t:0,p:new V3()})),n:0,T:0,arm:false,wait:false,pk:0,go:false,v:new V3(),p:new V3(),spd:0,sl:new V3(),ss:0,st:-9,sv:new V3(),sw:false,open:0,pin:0,k:0,hint:false,th:null},
  TSV=Array.from({length:6},()=>new V3()),TOSQ=new Q(),TOSS_MIN=1.25; // これより遅ければ「振っていない」とみなす（m/s）
function tossW(){const w=W.st[W.cur];return w&&w.kind==='throw'&&!VEH.cur?w:null;}
// ---- 手の動きを、少しの間だけ覚えておく。指の先のほうの点で測るので、手首の返しも速さに入る
function tossHand(p,q,raw){const H=TOSS.h,N=H.length,s=H[TOSS.n%N],dt=clamp(raw||0,.001,.5);TOSS.T+=dt;s.t=TOSS.T;s.p.set(0,0,-.08).applyQuaternion(TOSQ.set(q.x,q.y,q.z,q.w));s.p.x+=p.x;s.p.y+=p.y;s.p.z+=p.z;
  if(TOSS.n>1){const a=H[(TOSS.n-1)%N],b=H[(TOSS.n-2)%N],e=TSV[1].copy(b.p).sub(a.p).multiplyScalar(dt/(a.t-b.t)).add(s.p).sub(a.p);if(e.length()>.02+150*dt*dt)for(const o of H)if(o!==s)o.p.add(e);} // 頭の後ろなどで手を見失い、戻ったときに場所が飛んだ分は、腕の速さに入れない（覚えている動きのほうをずらす）
  TOSS.n++;TOSS.spd=tossSlope(TOSS.n-1,TOSS.sl).length();}
// i 番目から 0.05 秒前までを、まっすぐな動きに当てはめたときの速さ
function tossSlope(i,o){const H=TOSS.h,N=H.length,a=H[i%N];let m=0,st=0,sx=0,sy=0,sz=0;for(let j=i;j>=0&&j>TOSS.n-N&&(m<2||a.t-H[j%N].t<=.055);j--){const s=H[j%N];m++;st+=s.t;sx+=s.p.x;sy+=s.p.y;sz+=s.p.z;}o.set(0,0,0);if(m<2)return o;st/=m;sx/=m;sy/=m;sz/=m;let d=0;
  for(let j=i;j>i-m;j--){const s=H[j%N],q=s.t-st;d+=q*q;o.x+=q*(s.p.x-sx);o.y+=q*(s.p.y-sy);o.z+=q*(s.p.z-sz);}return d>1e-8?o.multiplyScalar(1/d):o.set(0,0,0);}
// 離す直前の 0.13 秒の中で、いちばん速かった所の動き。指を離すのは、腕がいちばん速いときより少し遅れるので
function tossPeak(o){let b=0;o.set(0,0,0);for(let i=TOSS.n-1;i>=0&&i>TOSS.n-TOSS.h.length+4;i--){if(i<TOSS.n-1&&TOSS.T-TOSS.h[i%TOSS.h.length].t>.13)break;const v=tossSlope(i,TSV[2]),l=v.length();if(l>b){b=l;o.copy(v);}}return b;}
// 腕を前へ振った動きは、いちばん速い所を、手が止まってから 0.35 秒まで覚えておく。振り終わってから離しても、その向きと強さで飛ぶ（そのころには手の先が下を向いていて、足もとに落ちてしまうので）。後ろへ引いたら、振り直しとみなして忘れる
const TOSS_KEEP=.35,tossKept=()=>TOSS.T-TOSS.st<TOSS_KEEP;
function tossKeep(){const v=TOSS.sl,l=TOSS.spd,f=Math.hypot(v.x,v.z)*Math.cos(Math.atan2(v.x,v.z)+VR.yaw-P.yaw),k=tossKept();if(l>1.5&&f<-l*.6)TOSS.st=-9;else if(l>1.8&&f>l*.5&&(!k||l>=TOSS.ss)){TOSS.ss=l;TOSS.st=TOSS.T;TOSS.sv.copy(v);}else if(k&&l>.9)TOSS.st=TOSS.T;}
// 手の速さ（m/s）→ 飛ばす強さ（その武器の決まった強さに対する割合）
const tossPow=s=>clamp(.45+.15*(s-1.2),.42,1.35);
// 振った向きの上下（度）→ 飛ばす向きの上下。腕は弧をえがくので、まっすぐ前に振ったつもりでも下を向きやすい。水平で 20 度上へ
const TOSS_EL=[[-90,-90],[-55,-55],[-35,-15],[-20,8],[0,20],[20,29],[38,38],[60,52],[90,84]];
function tossEl(a){const E=TOSS_EL;for(let i=1;i<E.length;i++)if(a<=E[i][0]){const p=E[i-1],q=E[i];return p[1]+(q[1]-p[1])*(a-p[0])/(q[0]-p[0]);}return 84;}
// 手の動き v（rig の中）→ 飛び出す速さ o（世界）。左右は、見ている方へ少し寄せる（大きく外れているときは、わざと横へ投げたとみなして寄せない）
function tossAim(v,w,o){const s=v.length(),D=Math.PI/180,el=tossEl(Math.asin(clamp(v.y/s,-1,1))/D)*D,az=Math.atan2(v.x,v.z)+VR.yaw,d=wrapPi(az-P.yaw),flat=Math.hypot(v.x,v.z)/s,z=az-d*Math.max(.5*adsFall(Math.abs(d),.35,1.0),1-clamp(flat/.35,0,1)),V=w.speed*tossPow(s);return o.set(Math.sin(z)*Math.cos(el)*V,Math.sin(el)*V,Math.cos(z)*Math.cos(el)*V);}
// 向けて投げるときの速さ（これまでと同じ）
const tossFlat=(w,d,o)=>{o.copy(d);o.y+=.32;return o.normalize().multiplyScalar(w.speed);};
function tossBuzz(v,ms){vrBuzz('gun',v,ms);}
function tossPin(){TOSS.arm=true;TOSS.pin=0;TOSS.sw=false;TOSS.st=-9;tossBuzz(.5,22);if(!playS('swAR',{gain:.35,rate:2.3}))sfx.click();nz({f:4200,f2:2600,type:'bandpass',q:5,vol:.10,dur:.05});}
// 手の中の手榴弾の場所。壁にめり込んでいるときは、体の側へ戻す
function tossFrom(o){FPR.gun.getWorldPosition(o);const c=camera.position;for(const b of bNear(o.x,o.z,1))if(b.state===0&&o.x>b.minX-.1&&o.x<b.maxX+.1&&o.z>b.minZ-.1&&o.z<b.maxZ+.1&&o.y<b.top&&o.y>(b.y0||0)-.1){o.set(c.x,Math.min(o.y,c.y),c.z);break;}return o;}
// ---- 毎コマ：トリガーを見る（g＝銃の手のボタン）。投げる武器のときは、引いただけでは投げない
function tossTick(raw,play,g){
  const w=tossW(),b=g&&g.buttons[0],on=!!(b&&b.pressed),val=b?b.value:0;if(TOSS.open>0)TOSS.open-=raw;
  if(!w){TOSS.arm=false;TOSS.wait=on;return;}
  input.fire=false;if(!on)TOSS.wait=false;
  if(!play||VR.wait||P.downT>0||P.downed||P.rollT>0){TOSS.arm=false;if(on)TOSS.wait=true;return;}
  if(TOSS.arm&&TOSS.th!==w){TOSS.arm=false;TOSS.wait=on;} // 持ち替えたら、やめる
  if(!TOSS.arm){if(on&&!TOSS.wait&&W.fireCd<=0&&W.ammo[W.cur]>0&&!(W.reloadT[W.cur]>0)){TOSS.th=w;TOSS.pk=val;tossPin();}return;}
  TOSS.pin=Math.min(1,TOSS.pin+raw*7);TOSS.pk=Math.max(TOSS.pk,val);
  const sw=TOSS.spd>1.8;if(sw&&!TOSS.sw)tossBuzz(.25,14);TOSS.sw=sw;tossKeep();
  if(on&&(TOSS.pk<.6||val>TOSS.pk*.4))return; // 指をゆるめ始めたら、離したとみなす（完全に離すまで待つと遅れる）
  TOSS.arm=false;TOSS.wait=on;let s=tossPeak(TSV[3]);if(tossKept()&&TOSS.ss>s*1.15){s=TOSS.ss;TSV[3].copy(TOSS.sv);}tossFrom(TOSS.p);
  if(s>=TOSS_MIN)tossAim(TSV[3],w,TOSS.v);else tossFlat(w,VR.aim,TOSS.v);
  TOSS.go=true;const n=NET.fireN;try{fire();}finally{TOSS.go=false;}if(NET.fireN!==n){TOSS.open=.42;tossBuzz(.55,30);const L=w.th||w.sup?ARM.thr:rockets,r=L[L.length-1];if(r&&r.vm){TTR.r=r;TTR.n=0;}}
}
// ---- 飛んでいく物。VR では手に持っているのと同じ形を使い、遠くでも見えるように、離れるほど少し大きく見せる
function tossMesh(w){const c=FPR.cur;if(!c||!c.h.meta.throw||FPR.key!==fpKey(w))return null; // 途中セーブから戻した物は、手に持っている物とちがうことがある
  const m=new THREE.Mesh(c.m.geometry,c.mat);m.frustumCulled=false;m.layers.mask=7;m.quaternion.copy(FPR.gun.getWorldQuaternion(TOSQ));
  tossMake();const h=new THREE.Mesh(TTR.hg,TTR.hw);h.layers.mask=6;h.frustumCulled=false;h.renderOrder=48;m.add(h);m.userData.h=h;return m;}
function tossFly(r){r.mesh.scale.setScalar(clamp(r.pos.distanceTo(camera.position)*.24,1,4));if(r.vel.lengthSq()<.5)r.spin=0;const h=r.mesh.userData.h;h.quaternion.copy(r.mesh.quaternion).conjugate().multiply(camera.quaternion);h.position.set(0,.012,0);h.material=!r.impact&&r.life<.9&&(r.life*7%1)<.55?TTR.hr:TTR.hw;} // 暗い景色でも見えるように、細い光の輪で囲む。爆発の直前は赤く点滅する
// 飛んでいるときの細い尾。投げた物を目で追いやすくする（いちばん新しい 1 個だけ）
const TTR={r:null,m:null,n:0,P:Array.from({length:16},()=>new V3())};
const tossFlatM=(g,c,o,n)=>{const m=vrFlat(g,c,o,n);m.material.toneMapped=false;return m;}; // 目印の白い点などと同じ計算式になるように
function tossMake(){ // 光の輪と尾を作っておく
  if(TTR.m)return;TTR.hg=new THREE.RingGeometry(.046,.060,24);const f=c=>{const q=tossFlatM(TTR.hg,c,.6,48).material;q.depthTest=true;return q;};TTR.hw=f(0xfff4e0);TTR.hr=f(0xff4b3a);
  const N=TTR.P.length,g=new THREE.BufferGeometry(),I=[];for(let i=0;i<N-1;i++){const k=i*2;I.push(k,k+1,k+3,k,k+3,k+2);}g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*6),3));g.setIndex(I);const m=TTR.m=tossFlatM(g,0xfff4e0,.5,48);m.material.depthTest=true;scene.add(m);}
function tossTrail(){
  const r=TTR.r,N=TTR.P.length;if(!r)return;
  const fly=rockets.includes(r)||!!r.w&&ARM.thr.includes(r);if(fly&&r.vel.lengthSq()>6){const o=TTR.P.pop();o.copy(r.pos);TTR.P.unshift(o);TTR.n=Math.min(N,TTR.n+1);}else TTR.n-=2;
  const n=TTR.n;TTR.m.visible=n>2;if(n<=2){if(!fly||n<=0){TTR.r=null;TTR.n=0;TTR.m.visible=false;}return;}
  const A=TTR.m.geometry.attributes.position,a=A.array,c=camera.position,d=TSV[0],e=TSV[1],w=.030*r.mesh.scale.x;for(let i=0;i<N;i++){const p=TTR.P[Math.min(i,n-1)],q=TTR.P[Math.min(Math.max(i,1),n-1)],b=TTR.P[Math.min(Math.max(i,1),n-1)-1];d.copy(b).sub(q);e.copy(p).sub(c).cross(d);const l=e.length(),s=l>1e-6?w*Math.max(0,1-i/(n-1))/l:0,j=i*6;a[j]=p.x+e.x*s;a[j+1]=p.y+e.y*s;a[j+2]=p.z+e.z*s;a[j+3]=p.x-e.x*s;a[j+4]=p.y-e.y*s;a[j+5]=p.z-e.z*s;}A.needsUpdate=true;
}
// 投げて置く物（part_arms.js の thrStep から毎コマ）
function tossThr(o){o.mesh=o.g;o.impact=true;tossFly(o);}
function tossClink(r){if(r.vel.lengthSq()>12)playAt('swAR',r.pos,{gain:.5,rate:2.5,ref:9});}
// 足もとの高さ：地面か、上から落ちてきた建物の屋上
function tossGY(r){const x=r.pos.x,z=r.pos.z;let f=groundY(x,z);for(const b of bNear(x,z,.5))if(b.state===0&&r.pos.y>b.top-.8&&x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ)f=Math.max(f,b.top);return f;}
// 壁ではね返る。r.pos は、ぶつかる直前の場所。はね返る速さには上限を付ける（強く投げても、投げた人の足もとまで戻ってこないように）
const tossBk=v=>-Math.sign(v)*Math.min(Math.abs(v)*.35,3);
function tossWall(r,b){const x=r.pos.x>b.minX&&r.pos.x<b.maxX,z=r.pos.z>b.minZ&&r.pos.z<b.maxZ,v=r.vel;if(x===z){v.x=tossBk(v.x);v.z=tossBk(v.z);}else if(x){v.z=tossBk(v.z);v.x*=.7;}else{v.x=tossBk(v.x);v.z*=.7;}}
// ---- 振らずに投げるときの、飛ぶ道すじ。白い点の列と、落ちる所の輪。爆発が敵に届きそうなら黄色
const TARC={n:18,m:null,r:null,q:Array.from({length:18},()=>new V3()),end:new V3(),t:0,hit:false};
function tossArcMake(){if(TARC.m)return;const g=new THREE.BufferGeometry(),I=[];for(let i=0;i<TARC.n;i++){const k=i*4;I.push(k,k+1,k+2,k,k+2,k+3);}g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(TARC.n*12),3));g.setIndex(I);TARC.m=tossFlatM(g,0xffffff,.9,49);TARC.r=tossFlatM(new THREE.RingGeometry(.8,1,32),0xffffff,.9,49);TARC.r.scale.setScalar(1e-5);scene.add(TARC.m,TARC.r);}
function tossSim(w){ // 点線の道すじを計算する
  const p=TSV[4],v=TSV[5],h=.05;tossFrom(p);tossFlat(w,VR.aim,v);v.x+=P.vel.x*.5;v.z+=P.vel.z*.5;const L=TARC.q,T=[];let t=0;TARC.path=T;T.push(p.x,p.y,p.z);const g=w.grav||24;
  for(;t<2.6;t+=h){v.y-=g*h;p.addScaledVector(v,h);const f=floorAt(p.x,p.z);if(p.y<=f+.05){if(p.y<f-1.2)p.addScaledVector(v,-h);else p.y=f+.05;T.push(p.x,p.y,p.z);break;}T.push(p.x,p.y,p.z);if(CAVE&&caveOut(p.x,p.y,p.z)||SLABS.length&&inSlab(p,.1)||outB(p,40))break;}
  const n=T.length/3-1;for(let i=0;i<TARC.n;i++){const u=(i+1)/TARC.n*n,a=Math.min(n-1,Math.floor(u)),k=u-a,j=a*3;L[i].set(T[j]+(T[j+3]-T[j])*k,T[j+1]+(T[j+4]-T[j+1])*k,T[j+2]+(T[j+5]-T[j+2])*k);}
  TARC.end.copy(p);TARC.hit=false;const R=(w.radius||4)*.75;for(const e of enemies)if(!e.dead&&Math.hypot(e.pos.x-p.x,e.pos.z-p.z)<R+(e.r||1)&&Math.abs(e.pos.y-p.y)<R+2){TARC.hit=true;break;}}
function tossArc(dt){
  const w=tossW(),on=!!(w&&TOSS.arm&&G.state==='playing'&&!UI.view&&TOSS.spd<(TOSS.k>.5?1.1:.7)&&!tossKept());TOSS.k=clamp(TOSS.k+(on?dt*6:-dt*9),0,1);const k=TOSS.k;if(!TARC.m){if(!on)return;tossArcMake();}
  TARC.m.visible=TARC.r.visible=k>.02;if(k<=.02)return;if(on&&(TARC.t^=1))tossSim(w);
  const c=camera.position,A=TARC.m.geometry.attributes.position,a=A.array,r=TSV[0].set(1,0,0).applyQuaternion(camera.quaternion),u=TSV[1].set(0,1,0).applyQuaternion(camera.quaternion);
  for(let i=0;i<TARC.n;i++){const p=TARC.q[i],s=Math.max(.006,p.distanceTo(c)*.0055)*(i<1?0:1),j=i*12,X=[-1,1,1,-1],Y=[-1,-1,1,1];for(let q=0;q<4;q++){a[j+q*3]=p.x+(r.x*X[q]+u.x*Y[q])*s;a[j+q*3+1]=p.y+(r.y*X[q]+u.y*Y[q])*s;a[j+q*3+2]=p.z+(r.z*X[q]+u.z*Y[q])*s;}}A.needsUpdate=true;
  {const e=TARC.end,x=c.x-e.x,z=c.z-e.z,f=Math.hypot(x,z)||1,t=Math.max(0,.42-Math.atan2(Math.max(0,c.y-e.y),f));TARC.r.scale.setScalar(Math.max(.35,e.distanceTo(c)*.034));TARC.r.position.copy(e);TARC.r.position.y+=.06+TARC.r.scale.x*Math.sin(t);u.copy(TARC.r.position);u.x+=x/f*Math.sin(t);u.y+=Math.cos(t);u.z+=z/f*Math.sin(t);TARC.r.lookAt(u);}for(const m of [TARC.m,TARC.r]){m.material.opacity=.9*k;m.material.color.setHex(TARC.hit?0xffc21a:0xffffff);}
}
// 出撃前の用意（part_warm.js）で 1 回描いておく。初めて投げたときに、画面が止まらないように
function tossWarm(show){tossMake();tossArcMake();show(TTR.m);show(TARC.m);show(TARC.r);}
// ---- 手の中の形：ピンを抜く、投げたあとは手を開き、少しして次の 1 個を持つ
function tossParts(c,am){const U=c.mat.uniforms.uPart.value,k=TOSS.arm?TOSS.pin:0;c.g.visible=am>0&&TOSS.open<=0;if(k>=1)U[6].makeScale(0,0,0);else U[6].makeTranslation(-.05*k,.02*k,.01*k);}
function tossFrame(dt){ // vrAfter から
  const w=tossW(),k=!!w;if(k!==!!TOSS.was){TOSS.was=k;vrHands();}
  if(k&&!TOSS.hint&&G.state==='playing'&&!VR.lobby&&!(G.bannerT>0)&&!(G.toastT>0)){TOSS.hint=true;toast('トリガーを引いたまま腕を振り、離すと投げる');G.toastT=5;} // 初めて持ったときに 1 回だけ
  tossArc(dt);tossTrail();
}
