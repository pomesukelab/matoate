// ================= 作戦 26「山の灯り」：山の主（ヌシ）が目を覚ます =================
// 流れ：山のふもとまで進む → 虫の群れが、こちらに目もくれず山から逃げてくる → 山の灯りがいっせいに 2 回またたき、山が立ち上がる
//       → 南の回収地点まで下がる（行き場をなくした虫が道をふさぐ） → ヘリに乗って離れる。ヌシは虫だけを追い、人は踏まない
// 体の形と動きは part_nushi.js。ここは、場所、段階、虫、無線、足もとの決まり、ヘリ、二人プレイ、セーブ。
// 段階（ph）：0 ふもとへ　1 逃げてくる群れ　2 目を覚ます　3 下がる　4 回収地点で待つ　5 ヘリで離れる
const M26={on:false,D:null,o:null,ld:0,ph:0,t:0,k:0,q:0,men:[],say:0,goal:null,heli:null,ride:0,lt:0,st:0,snd:0,wp:0,sy:0,ev:[]};
const M26C={S:[46,-232,1.05,-1],VP:[-12,-97],LZ:[196,198],HP:[205,207.5],W:[[2,-142],[-4,-50],[34,12],[74,64]],OUT:[[104,170],[66,320],[-70,640]],HY:2.32}; // S 眠る所、VP ふもと、LZ 回収地点（発煙筒）、HP・HY ヘリの下りる所と向き、W 歩く道、OUT 去る道
const M26N={H:'本部',O:'オペレーター',D:'葛城博士',S:'佐伯',M:'マルコ',A:'東',R:'リン',P:'回収ヘリ'};
// 無線。[話し手, 文, 話し手が倒れているときの代わり]。声の番号は cm_25_<組>_<行>
const M26L=[
 [['O','山から、大きな群れ！ まっすぐ、こちらへ来ます！'],['S','…変だ。こっちを、見ていない。'],['A','逃げてる…。何かから、逃げてるみたいです！','S'],['H','無理に撃つな。何から逃げているのか、見きわめろ。']],
 [['O','群れが、通りすぎました。…虫の声が、しません。'],['M','静かすぎる。こういうのが、いちばん嫌いだ。','S']],
 [['R','…いま、灯りが、まばたきした。','O'],['D','離れてください。それは、灯りじゃありません！'],['S','山が…動いてるぞ！','O']],
 [['O','高さ、およそ百三十メートル！ 生き物です…山ごと、生き物です！'],['H','相手にするな！ 全員、南へ走れ！ 回収ヘリを向かわせる！'],['S','前だけ見て走れ！ 道をふさぐ虫だけ、払え！','H']],
 [['O','逃げた虫が、行き場をなくして戻ってきます！']],
 [['A','足音が…近づいてきます！','O'],['D','踏んでいるのは、虫だけ…？ まさか、選んでいるんですか。']],
 [['P','こちら回収ヘリ。発煙筒の煙が見えた。いま向かう。'],['H','ヘリが下りるまで、そこを守れ！']],
 [['P','下りたぞ！ 急いで乗ってくれ！']],
 [['P','全員乗ったな。上がるぞ！'],['A','…こっちを、見てます。','O'],['R','撃たないで。','H']],
 [['M','…行っちまった。','S']],
 [['M','いま、足が…よけなかったか？','S']],
 [['A','山の上に、鳥居と鉄塔が見えます。…ただの山、ですよね？','R'],['S','…そのはずだ。','M']],
];
const m26N=(g)=>Math.max(1,Math.round(g*COUNTMUL*(VR.on?VRC.count:1)*DF.cnt*(NET.on?1.2:1)*(MOB&&!VR.on?.8:1)));
const m26Is=()=>MISSIONS[stageIdx]&&MISSIONS[stageIdx].nu===26;
const m26Keep=(x,z)=>m26Is()&&(Math.hypot(x-M26C.LZ[0],z-M26C.LZ[1])<26||Math.hypot(x-M26C.HP[0],z-M26C.HP[1])<30||Math.hypot(x-M26C.VP[0],z-M26C.VP[1])<20); // 岩と丸太を置かない所
function m26Say(i,now,a,b){if(now)radioQ=radioQ.filter(m=>m.story);const up=s=>{const n=npcs.find(n=>n.name===M26N[s]);return !n||!n.alive?false:true;};
  M26L[i].forEach(([s,t,alt],k)=>{if(k<(a||0)||k>=(b||99))return;let w=s;if('SMAR'.includes(s)&&!up(s)){if(!alt)return;w='SMAR'.includes(alt)&&!up(alt)?'O':alt;}const key=w===s?`cm_25_${i+1}_${k}`:'none',sp=M26N[w];radioQ.push({sp,t,key,hq:!'SMAR'.includes(w),story:true});hostEv('say',sp,t,`cm_25_${i+1}_${k}`);});}
// ---- 用意と片づけ
function m26Pre(){if(M26.ld)return;M26.ld=1;const ph=MOB&&!VR.on&&!QUEST;nuLoad('fp/nu/',{phone:ph}).then(o=>{M26.o=o;M26.ld=2;o.cut=m26Cut(o);m26Bind(o);if(M26.on)m26Show();}).catch(e=>{M26.ld=0;console.warn('山の主',e);});}
function m26Bind(o){o.gy=groundY;o.on=(k,f)=>{if(k==='step'){m26Step(f);if(M26.D&&M26.D.step)M26.D.step(f);}else if(k==='roar')m26Roar();};
  // 人のいる所には、足を下ろさない：運んでいる足の行き先を、まわりの人からずらす
  o.av=(f,w,s)=>{if(s<.74){let x=0,z=0;for(const t of M26.men){const a=w.x+f.ax-t.pos.x,b=w.z+f.az-t.pos.z,d=Math.hypot(a,b)||.1;if(d<21){f.near=1;x+=a/d*(21-d);z+=b/d*(21-d);}}const l=Math.hypot(x,z),k=l>1?1/l:1;f.ax=nuC(f.ax+x*k*.5,-17,17);f.az=nuC(f.az+z*k*.5,-17,17);}w.x+=f.ax;w.z+=f.az;};}
function m26Show(){if(M26.D)return M26.D.show();const o=M26.o,C=M26C;if(!o)return;scene.add(o.g);o.g.visible=true;NU.K.sun.value.copy(SKYU.sunDir.value).normalize();const n=WX==='night';NU.K.glow.value=n?1.5:.35;NU.K.eye.value=n?2.1:.9;NU.K.halo.value=n?.8:.12;if(n){const k=VR.on?2.6:1;NU.K.sky.value.set(.034*k,.047*k,.082*k,.5);} // VR は影の側が沈むので、空の明るさを多めに
  else NU.K.sky.value.set(0,0,0,0);
  if(M26.rs){m26Pose(M26.rs);M26.rs=null;}else if(M26.ph<2)nuSleep(o,C.S[0],C.S[1],C.S[2],C.S[3]);else m26Late();nuStep(o,.001,0);nfxPrint(C.S[0],C.S[1],C.S[2],42,68);m26Trod(M26.tr);nfxTiny(1);nwOn(o,M26.ph>2);}
// 足あと（tr：3 つずつ、X と Z を 4 倍、向きを 50 倍して 2 倍し、前足なら 1 を足した数）。「続きから」と、途中から加わった相方の画面で、付け直す
function m26Trod(L){for(let i=0;i+2<L.length;i+=3){const x=L[i]/4,z=L[i+1]/4,f=L[i+2]&1,y=(L[i+2]-f)/100,R=f?12.5:10.5;if(!isFinite(x+z+y))continue;nfxPrint(x,z,y,R+1);nfxCrush(x,z,R,1);bkNear(x,z,R-1,it=>breakBk(it,null));}}
function m26On(){const M=M26,C=M26C;Object.assign(M,{on:true,ph:0,t:0,k:0,q:0,say:0,s0:0,ride:0,lt:0,wp:0,sy:0,ev:[],rs:null,near:0,spk:0,go:0,br:0,li:0,wt:0,rt:0,fa:0,wa:0,lk:null,heli:null,tr:[],je:0});m26Trees();m26Goal(C.VP[0],C.VP[1],'灯りの見える山のふもと');m26Pre();heliPre();if(M.o)m26Show();P.yaw=Math.atan2(C.VP[0]-P.pos.x,C.VP[1]-P.pos.z)+.10;P.pitch=.02;}
function m26Off(){const M=M26;if(!M.on)return;M.on=false;M.D=null;M.men.length=M.ev.length=0;m26Cine(false);nfxReset();nfxWipe();nwOff();if(M.fpv){FPV=M.fpv[0];M.fpv=null;}M.ride=0;M.goal=null;if(M.o)scene.remove(M.o.g);m26HeliOff();m26Mark(0);m26VrMark(0);if(M26G.m){M26G.k=0;M26G.m.visible=false;}if(M26B.g)M26B.g.visible=false;}
// 見通しと、ヘリの下りる所：木をどけて、伐った跡の空き地にする
function m26Trees(){const C=M26C,S=C.S,sx=Math.sin(S[2]),cx=Math.cos(S[2]);for(const k in BK){if(!/^(conifer|broad|cherry|pine|zelkova|treeS)$/.test(k))continue;for(const t of BK[k].items){if(!t.alive)continue;
    const a=t.x-S[0],b=t.z-S[1],F=a*sx+b*cx,R=a*cx-b*sx; // 体の下
    let cut=F<150&&F>-120&&Math.abs(R)<72;
    if(!cut&&t.z<14&&t.z>S[1]){const u=clamp((14-t.z)/(14-S[1]),0,1),mx=0+(S[0]-6)*u,w=7+u*70;const lx=t.x-mx;cut=Math.abs(lx)<w&&(t.z>-150||Math.abs(lx)<w*.8);if(cut&&u>.12&&u<.5&&((Math.imul(t.x*10|0,73856093)^Math.imul(t.z*10|0,19349663))>>>0)%11===0&&Math.abs(lx)>w*.6)cut=false;}
    if(!cut)cut=Math.hypot(t.x-C.LZ[0],t.z-C.LZ[1])<27||Math.hypot(t.x-C.HP[0],t.z-C.HP[1])<26||NW_P.G.some(g=>Math.hypot(t.x-g[0],t.z-g[1])<8);
    if(cut)breakBk(t,null);}}}
// ---- 目印：画面の三角と、地面の発煙筒
function m26Goal(x,z,k,h){M26.goal=x==null?null:{x,z,k,h};const C=M26C,p=M26.ph;M26.bp=x==null||h?null:p<2?C.VP:C.LZ;} // bp は発煙筒の場所
const _mg=new V3();
function m26Mark(on){let el=M26.el;if(!el){if(!on)return;el=M26.el=document.createElement('div');el.id='goalMark';el.innerHTML='<b></b><span></span>';document.body.appendChild(el);const st=document.createElement('style');st.textContent='#goalMark{position:fixed;left:0;top:0;z-index:7;pointer-events:none;display:flex;flex-direction:column;align-items:center;color:#ffc24a;font:700 12px/1.2 var(--f-jp,system-ui),sans-serif;text-shadow:0 0 3px #000,0 0 6px #000;white-space:nowrap}#goalMark[hidden]{display:none}#goalMark b{width:0;height:0;border:9px solid transparent;border-top:14px solid #ffc24a;border-bottom:0;margin-top:3px;order:2}';document.head.appendChild(st);}
  const g=M26.goal;if(!on||!g||VR.on||G.state!=='playing'||M26.ride||M26.ph<2&&Math.hypot(g.x-P.pos.x,g.z-P.pos.z)<16){if(!el.hidden)el.hidden=true;return;}
  _mg.set(g.x,g.h||(g.y||groundY(g.x,g.z))+3.2,g.z).project(camera);if(g.h&&_mg.z<1&&Math.abs(_mg.x)<.8&&_mg.y>-.9){if(!el.hidden)el.hidden=true;return;}const W_=innerWidth,H_=innerHeight;let x=(_mg.x*.5+.5)*W_,y=(-_mg.y*.5+.5)*H_,a=70,b=W_-70,c=96,d=H_-70;if(MOB){if(W_>H_){a=232;b=W_-204;d=H_-84;}else{a=62;b=W_-62;c=290;d=H_*.57;}} // スマホは、レーダーとボタンと左の輪に重ねない。狙いの真上にも、出ている間の題字にも重ねない
  if(_mg.z>1){x=W_-x;y=H_-60;}const q=x<=a?1:x>=b?2:0;x=clamp(x,a,b);y=clamp(y,c,d);if(!MOB&&x>W_-250&&y<250)y=250;if(y<H_/2+44)y-=clamp(2-Math.abs(x-W_/2)/40,0,1)*Math.max(0,y-H_/2+26);if(M26.mq!==q){M26.mq=q;el.firstChild.style.transform=q?`rotate(${q===1?90:-90}deg)`:'';} // 画面の外にあるときは、三角をその側へ向ける
  if(G.bannerT>0&&y>H_*.2&&y<H_*.56&&Math.abs(x-W_/2)<W_*.36){if(!el.hidden)el.hidden=true;return;}
  if(el.hidden)el.hidden=false;el.style.transform=`translate(${x|0}px,${y|0}px) translate(-50%,-100%)`;setT(el.lastChild,'gm',g.h?g.k:`${g.k} ${Math.round(Math.hypot(g.x-P.pos.x,g.z-P.pos.z))}m`);}
// VR の目あて：その向きの、目の高さより少し上に、名前と遠さを出す（敵の印より上）
function m26VrMark(on){let K=M26.vm;const g=M26.goal;if(!K){if(!on||!VR.on)return;K=M26.vm=vrPanel(384,120,2.5,.781,scene,true);K.m.material.toneMapped=false;try{document.fonts.load('900 40px "Zen Kaku Gothic New"','回収地点ヘリが来るまで守れに乗る灯りの見える山のふもと0123456789m').then(()=>{K.key=null;});}catch(e){}}
  const v=K.m.visible=!!(on&&VR.on&&g&&G.state==='playing'&&!M26.ride&&!VR.loading&&!UI.view);if(!v)return;const dx=g.x-P.pos.x,dz=g.z-P.pos.z;if(M26.ph<2&&Math.hypot(dx,dz)<16||g.h&&Math.cos(Math.atan2(dx,dz)-VR.yaw-vrHeadYaw())>.78){K.m.visible=false;return;}const d=Math.round(Math.hypot(dx,dz)/5)*5,k=g.k+(d>5&&!g.h?' '+d+'m':'');
  if(K.key!==k){K.key=k;const x=K.x;x.clearRect(0,0,384,120);x.lineWidth=8;x.lineJoin='round';x.strokeStyle='rgba(20,17,14,.85)';x.textAlign='center';let z=40;for(;z>22;z-=2){x.font='900 '+z+'px '+VRF;if(x.measureText(k).width<368)break;}x.strokeText(k,192,56);x.fillStyle='#ffc24a';x.fillText(k,192,56);x.beginPath();x.moveTo(166,76);x.lineTo(218,76);x.lineTo(192,110);x.closePath();x.stroke();x.fill();K.t.needsUpdate=true;}
  const a=Math.atan2(dx,dz),r=Math.min(14,Math.max(4,d));K.m.position.set(camera.position.x+Math.sin(a)*r,camera.position.y+.2+.2*r,camera.position.z+Math.cos(a)*r);K.m.scale.setScalar(r/14);K.m.rotation.set(0,a+Math.PI,0);}
// 発煙筒：赤い火と、立ちのぼる煙。遠くからも見える細い光の柱
const M26B={g:null,a:0};
function m26Beacon(dt,time){const g=M26.bp,B=M26B;if(!B.g){if(!g)return;B.g=new THREE.Group();
    const tx=(w,h,f)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d'),d=x.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=f((i+.5)/w*2-1,(j+.5)/h),o=(j*w+i)*4;for(let k=0;k<3;k++)d.data[o+k]=Math.min(255,a[k]*255);d.data[o+3]=255;}x.putImageData(d,0,0);const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return t;};
    const mt=t=>({map:t,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false});
    const pg=new THREE.PlaneGeometry(1,1);pg.translate(0,.5,0);B.m=new THREE.Mesh(pg,new THREE.MeshBasicMaterial(Object.assign(mt(tx(32,64,(x,y)=>{const e=Math.exp(-x*x*9)*(1-x*x)*Math.pow(y,1.5);return [e*.85,e*.17,e*.05];})),{side:THREE.DoubleSide})));B.m.frustumCulled=false;B.g.add(B.m);
    B.s=new THREE.Sprite(new THREE.SpriteMaterial(mt(tx(64,64,(x,y)=>{y=y*2-1;const r=Math.hypot(x,y),q=Math.max(0,1-r),a=Math.pow(q,3)*.55,c=Math.pow(q,14)*2;return [a+c,a*.26+c*.8,a*.07+c*.5];}))));B.g.add(B.s);scene.add(B.g);}
  B.g.visible=!!g&&!M26.ride;if(!B.g.visible)return;const y=groundY(g[0],g[1]),fl=.85+.15*Math.sin(time*23)*Math.sin(time*7.3),c=camera.position;B.g.position.set(g[0],y,g[1]);const d=Math.hypot(c.x-g[0],c.z-g[1]);B.m.scale.set(.5+d*.022,30,1);B.m.rotation.y=Math.atan2(c.x-g[0],c.z-g[1]);B.m.material.opacity=nuC((d-14)/62,.05,.8)*fl;B.s.position.set(0,.42,0);B.s.scale.setScalar(1.5*fl+d*.022);
  if((B.a-=dt)<=0&&d<190&&!(M26.ph<2&&d<28)){ // ふもとに着いたら、山を見るじゃまにならないように、煙は止める（回収地点の煙は、ヘリが見つける目じるしなので出し続ける）
    B.a=MOB?.16:.10;const v=rand(.8,1.1);addFX(SMOKE,g[0],y+.4,g[1],rand(-.3,.3)+.9,rand(3.2,4.4),rand(-.3,.3)+.4,.5,rand(3.6,5.4),rand(2.8,4),'trail');SMOKE.list[SMOKE.list.length-1].c=[.80*v,.24*v,.12*v];}}
// ---- 虫：山から逃げてくる群れ。目あての所まで走りぬける。撃たれた虫だけが怒る
function m26Bug(type,x,z,flee){const v=clampB(new V3(x,0,z),6),e=spawnEnemy(type,v.x,v.z);if(flee){e.aggro=false;e.flee={x:clamp(x*1.05+rand(-46,46),-282,282),z:294};e.yaw=Math.atan2(e.flee.x-x,e.flee.z-z);e.spd*=rand(1.08,1.3);e.jumpT=rand(.05,.7);}else e.aggro=true;return e;}
function m26Herd(type,n){const S=M26C.S;for(let i=0;i<n;i++)m26Bug(type,S[0]-20+rand(-96,96),S[1]+rand(44,70),true);}
const _mf=[0,null,0,0];
// 虫を、倒さずに消す。だれかをくわえていたら、先に放す（放さないと、くわえられた人が、その場から動けないままになる）
function m26Gone(i){const e=enemies[i];if(e.grab)releaseGrab(e);enemies.splice(i,1);}
function m26Flee(e,dt){const q=e.flee;let dx=q.x-e.pos.x,dz=q.z-e.pos.z;const l=Math.hypot(dx,dz)||1;if(l<9||e.pos.z>286)e.gone26=1;dx/=l;dz/=l;
  for(const t of M26.men){const x=e.pos.x-t.pos.x,z=e.pos.z-t.pos.z,d=Math.hypot(x,z);if(d<15&&d>.1){const k=(15-d)/15*1.5,s=x*dz-z*dx>0?1:-1;dx+=x/d*k+dz*s*k*.8;dz+=z/d*k-dx*s*k*.3;}}const n=Math.hypot(dx,dz)||1;dx/=n;dz/=n;
  let want=e.spd,face=null;if(e.type==='spider'){want=0;e.jumpT-=dt;face=Math.atan2(dx,dz);if(e.onGround){const k=Math.max(0,1-dt*9);e.vel.x*=k;e.vel.z*=k;if(e.jumpT<=0){spLeap(e,dx,dz,rand(12,21),rand(.30,.42),2,9);e.jumpT=rand(.12,.45);}}}
  _mf[0]=want;_mf[1]=face;_mf[2]=dx;_mf[3]=dz;return _mf;}
// 道をふさぐ虫：いちばん進んだ人から見て、行き先の側に出す
function m26Block(type,n,R,w){const L=m26Lead(),g=M26.goal||{x:M26C.LZ[0],z:M26C.LZ[1]},a0=Math.atan2(g.z-L.pos.z,g.x-L.pos.x),side=RND$()<.5?1:-1;let al=0;for(const e of enemies)if(!e.dead)al++;n=Math.min(n,Math.max(0,ALIVE_CAP-al));for(let i=0;i<n;i++){const a=a0+(w||.7)*side*rand(-.3,1),r=R*rand(.85,1.25);m26Bug(type,L.pos.x+Math.cos(a)*r+rand(-5,5),L.pos.z+Math.sin(a)*r+rand(-5,5),false);}}
function m26Lead(){const g=M26.goal||{x:M26C.LZ[0],z:M26C.LZ[1]};if(NET.on&&RP&&!RP.down&&!P.downed)return Math.hypot(RP.pos.x-g.x,RP.pos.z-g.z)<Math.hypot(P.pos.x-g.x,P.pos.z-g.z)?RP:P;return P.downed&&RP?RP:P;}
const m26D=(x,z)=>{let d=Math.hypot(P.pos.x-x,P.pos.z-z);if(NET.on&&RP&&!RP.down)d=Math.min(d,Math.hypot(RP.pos.x-x,RP.pos.z-z));return d;};
// ---- 段階。二人プレイでは、部屋を作った側が決めて、相方へ伝える
function m26Go(ph,net){const M=M26,o=M.o,C=M26C;M.ph=ph;M.t=0;M.k=0;if(!NET.guest){if(!net)hostEv('nu','g',ph);const w=[0,0,1,2,3,3][ph];if(w!==G.wave){G.wave=w;hostEv('wv',w,1);}SV.due=1.5;}
  if(ph===2){m26Goal(C.S[0]+40,C.S[1]+20,'山の灯り',42);if(o){nuWake(o);}}
  if(ph===3){m26Goal(C.LZ[0],C.LZ[1],'回収地点');banner('回収地点へ走れ','巨大な生き物との交戦は避けること',3.6);if(o&&o.st!=='stand')o.st='stand';M.wp=0;}
  if(ph===4)m26Goal(C.LZ[0],C.LZ[1],'ヘリが来るまで守れ');
  if(ph===5){m26Goal(null);M.ride=1;M.lt=0;radioQ=[];m26RideOn();if(!NET.guest)for(const e of enemies)if(!e.dead&&!e.flee){e.aggro=false;e.alertT=0;e.flee={x:clamp(e.pos.x+rand(-60,60),-282,282),z:294};}}} // 残った虫は、山から逃げていく
const M26H=[[.5,'ant',11],[3,'acid',5],[6,'spider',5],[8,'wasp',5],[10,'ant',9],[14,'beetle',3],[16,'spider',4],[18,'acid',5],[21,'ant',5]];
const M26R=[[2.5,'ant',8,62,.9],[9,'spider',3,58,1.3],[24,'acid',4,72,.8],[32,'ant',6,60,1.3],[46,'beetle',2,70,.6],[54,'wasp',4,74,1.2],[70,'spider',4,60,1.2],[90,'ant',6,60,1.4],[115,'acid',4,66,1.2],[140,'wasp',5,70,1.3]];
const M26Z=[[1,'ant',7,64,3.1],[9,'acid',4,68,3.1],[17,'spider',4,58,3.1],[26,'wasp',5,72,3.1],[34,'ant',6,60,3.1],[44,'beetle',2,66,3.1]];
function m26Waves(dt){const M=M26,C=M26C;M.t+=dt;G.waveT+=dt;const al=enemies.some(e=>!e.dead);
  if(M.ph===0){const d=m26D(C.VP[0],C.VP[1]);if(!M.s0&&M.t>8&&d<110){M.s0=1;m26Say(11);}if((M.s0&&M.t>13&&d<66&&(!radioQ.length&&subT<=.6||M.t>32))||M.t>75){m26Go(1);m26Say(0,1);}} // 山を見上げる間、鳥居と鉄塔の話を聞いてから、群れが来る
  else if(M.ph===1){while(M.k<M26H.length&&M.t>=M26H[M.k][0]){const q=M26H[M.k++];m26Herd(q[1],m26N(q[2]));}
    const L=m26Lead();let fl=0;for(const e of enemies)if(!e.dead&&(e.flee?e.pos.z<L.pos.z+24&&e.pos.z>-190:e.aggro&&m26D(e.pos.x,e.pos.z)<70))fl++;if(M.k>=M26H.length&&M.t>26&&(fl<5||M.t>52)&&M.ld===2){if(!M.say){M.say=1;M.q=0;m26Say(1);}M.q+=dt;if(M.q>7.5||(M.q>5&&!radioQ.length&&subT<=0))m26Go(2);}}
  else if(M.ph===2){if(!M.k&&M.t>1.7){M.k=1;m26Say(2,1);}if(M.t>18.5&&M.k===1){M.k=2;m26Say(3,1);}if(M.t>23.5)m26Go(3);}
  else if(M.ph===3){const L=m26Lead(),d=Math.hypot(L.pos.x-C.LZ[0],L.pos.z-C.LZ[1]);while(M.k<M26R.length&&M.t>=M26R[M.k][0]){const q=M26R[M.k];if(M.k===1)m26Say(4);if(M.k===4)m26Say(5);M.k++;m26Block(q[1],m26N(q[2]),q[3],q[4]);}
    if(d<34)m26Go(4);}
  else if(M.ph===4){if(!M.q||M.q<10){M.q=10;m26Say(6);}while(M.k<M26Z.length&&M.t>=M26Z[M.k][0]){const q=M26Z[M.k++];m26Block(q[1],m26N(q[2]),q[3],q[4]);}
    if(M.t>16&&!M.heli){m26Heli(0);hostEv('nu','h',0);}const H=M.heli;if(H&&H.st===2){if(M.q<11){M.q=11;m26Say(7,1);}if(M26.goal&&M26.goal.k!=='ヘリに乗る')m26Goal(H.x+Math.cos(H.yaw)*2.4,H.z-Math.sin(H.yaw)*2.4,'ヘリに乗る');
      const near=t=>Math.hypot(t.pos.x-H.x,t.pos.z-H.z)<6;if(!P.downed&&near(P)&&(!NET.on||!RP||RP.down||Math.hypot(RP.pos.x-H.x,RP.pos.z-H.z)<17||(M.wt=(M.wt||0)+dt)>25))m26Go(5);else if(NET.on&&RP&&!RP.down&&near(RP)&&!P.downed&&Math.hypot(P.pos.x-H.x,P.pos.z-H.z)<17)m26Go(5);}}
  else if(M.ph===5){if(!M.k){M.k=1;m26Say(8,0,0,1);}if(M.k===1&&M.t>8.6){M.k=1.5;m26Say(8,0,1);}if(M.k===1.5&&M.t>21){M.k=2;m26Say(9);const c=MISSIONS[stageIdx].close;c.forEach(([s,t],k)=>{radioQ.push({sp:SAY_NAME[s],t,key:`cl_${stageIdx}_${k}`,hq:true,story:true});hostEv('say',SAY_NAME[s],t,`cl_${stageIdx}_${k}`);});G.cleared=true;G.extDone=true;}
    if(M.k===2&&(M.t>54||(!radioQ.length&&subT<.4&&M.t>44)))endGame(true);}
  // 足のそばをよけたときの一言（1 回だけ）
  if(M.near&&!M.spk&&M.ph===3){M.spk=1;m26Say(10);}}
// ---- ヌシを動かす
function m26Late(){const o=M26.o,C=M26C;nuPlace(o,C.S[0],C.S[1],C.S[2],0);o.goal=[0,0];o.side_=C.S[3];o.wk=1;o.st='stand';nuEyesOn(o,1);}
function m26Walk(dt){const M=M26,o=M.o,C=M26C;if(M.ph<2||o.st!=='stand'){return;}const L=m26Lead();
  if(M.ph>=5&&M.t>16.5&&!M.go){M.go=1;M.wp=0;}const W=M.go?C.OUT:C.W;let w=W[Math.min(M.wp,W.length-1)],dx=w[0]-o.pos.x,dz=w[1]-o.pos.z,d=Math.hypot(dx,dz);while(M.wp<W.length-1){const n=W[M.wp+1],a=Math.atan2(dx,dz)-o.yaw,past=Math.hypot(n[0]-o.pos.x,n[1]-o.pos.z)<Math.hypot(n[0]-w[0],n[1]-w[1])||d<48&&Math.cos(a)<.4; // もう通りすぎた所へは、戻らない
    if(d>=(M.go?34:22)&&!past)break;w=W[++M.wp];dx=w[0]-o.pos.x;dz=w[1]-o.pos.z;d=Math.hypot(dx,dz);}
  const last=M.wp>=W.length-1&&!M.go;if(d>14||M.go)o.tyaw=Math.atan2(dx,dz);
  // 速さ：先を行く人に少しずつ近づく。回収地点の手前で止まって、足もとの虫を追う
  let rem=d;for(let i=M.wp+1;i<W.length;i++)rem+=Math.hypot(W[i][0]-W[i-1][0],W[i][1]-W[i-1][1]);const h=Math.hypot(L.pos.x-o.pos.x,L.pos.z-o.pos.z);
  let v=M.go?8.5:h>190?10.6:h>150?9.3:h>112?7.8:h>70?6.2:5;if(M.ph===3&&M.t<3)v=0;if(last)v=d<4?0:Math.min(v,1.2+d*.16);if(Math.abs(Math.atan2(Math.sin(o.tyaw-o.yaw),Math.cos(o.tyaw-o.yaw)))>.8)v*=.35;o.tv=v;
  if(last&&d<14)o.tyaw=Math.atan2(C.LZ[0]-o.pos.x,C.LZ[1]-o.pos.z);
  // 見る相手：起きたときは人の灯り、歩くときは行く手、ヘリが上がるとヘリ
  const H=M.heli;if(M.ph===5&&!M.go&&H)M26.lk={x:H.x,y:H.y+1.5,z:H.z};else if(M.ph===3&&M.t<7)M26.lk={x:L.pos.x,y:L.pos.y+2,z:L.pos.z};else if(M.ph===4&&(M.t%19)<8)M26.lk={x:C.LZ[0],y:4,z:C.LZ[1]};else{const s=Math.sin(o.tyaw+Math.sin(M.t*.21)*.3),c=Math.cos(o.tyaw+Math.sin(M.t*.21)*.3);M26.lk={x:o.pos.x+s*240,y:26+12*Math.sin(M.t*.17),z:o.pos.z+c*240};}
  o.look=M26.lk;o.lookK=M.ph===5?1.2:.55;}
function m26Pt(x,y,z){return {x,y,z};}
function m26Step(f){if(!M26.on)return;const x=f.w.x,z=f.w.z,y=f.gy||0,c=camera.position,d=Math.hypot(x-c.x,z-c.z),R=f.f?12.5:10.5;if(!M26.ride){const k=clamp(1-d/240,0,1);G.shake=Math.max(G.shake,k*k*k*.62);}
  m26Snd('step',x,y+3,z,1,200,rand(.92,1.08));nfxPrint(x,z,f.y,R+1);if(M26.tr.length<360)M26.tr.push(Math.round(x*4),Math.round(z*4),Math.round(f.y*50)*2+(f.f?1:0));
  // 着地の地響き：VR では両手のコントローラーに、車両では車体のばねに伝える
  if(!M26.ride){const k=clamp(1-d/200,0,1);if(VR.on&&k>.05){vrBuzz('gun',.2+.8*k*k,60+260*k);vrBuzz('sup',.2+.8*k*k,60+260*k);}for(const [v,T] of VTanks){const a=v.pos.x-x,b=v.pos.z-z,l=Math.hypot(a,b)||1,q=clamp(1-l/150,0,1);if(v.dead||q<=0||T.hv===undefined)continue;const u=(a*Math.sin(v.yaw)+b*Math.cos(v.yaw))/l,w=(a*Math.cos(v.yaw)-b*Math.sin(v.yaw))/l;T.hv+=1.5*q*q;T.pv-=.9*q*q*u;T.rv+=.7*q*q*w;}}
  // 土けむり：足のまわりへ低く広がる
  if(d<260){const n=MOB?14:26,s=d>120?1.5:1;for(let i=0;i<n;i++){const a=i/n*6.283+rand(-.1,.1),q=R*rand(.75,1.0),v=rand(7,13);nfxDust(x+Math.sin(a)*q,y+rand(.4,1.4),z+Math.cos(a)*q,Math.sin(a)*v,rand(1,3.2),Math.cos(a)*v,rand(2,3)*s,rand(8,13)*s,rand(1.8,3));}
    for(let i=0;i<(MOB?8:18);i++){const a=rand(0,6.283),v=rand(3,10);nfxClod(x+Math.sin(a)*R,y+.4,z+Math.cos(a)*R,Math.sin(a)*v,rand(5,13),Math.cos(a)*v,rand(.14,.5));}}
  bkNear(x,z,R-1,it=>breakBk(it,(it.x-x)*.5,3,(it.z-z)*.5));nfxCrush(x,z,R);
  // 近くに立っていると、着地の風と揺れでよろける（傷は受けない）。相方は、相方の画面で決める
  for(const t of NET.guest?[P]:[P,...npcs]){if(t===P?(P.downed||VEH.cur||M26.ride||P.invuln>0):!t.alive)continue;const a=t.pos.x-x,b=t.pos.z-z,l=Math.hypot(a,b)||1;if(l<R+9&&t.pos.y<y+8)knockTarget(t,new V3(a/l,0,b/l),7,3.2);}
  if(NET.guest)return;
  if(f.near&&f.near26===undefined)M26.near=1;
  for(const e of enemies)if(!e.dead){const a=e.pos.x-x,b=e.pos.z-z,l=Math.hypot(a,b);if(l<R+e.r*.35&&e.pos.y<y+14){const k0=G.kills;killEnemy(e,new V3(a/(l||1),0,b/(l||1)),l<R*.8?4:16);G.kills=k0;}}
  for(const b of buildings)if(b.state===0&&b.hp!==Infinity&&x>b.minX-R+2&&x<b.maxX+R-2&&z>b.minZ-R+2&&z<b.maxZ+R-2)damageBuilding(b,1e5);}
function m26Roar(){const o=M26.o;if(!M26.on||!o)return;M26.rt=.01;M26.ev.push([1.9,()=>m26Snd('roar',o.pos.x+Math.sin(o.yaw)*110,72,o.pos.z+Math.cos(o.yaw)*110,1,320,1)]);}
// ほえ声の風：木の葉が散り、土ぼこりが流れてくる
function m26Wind(dt){const M=M26,o=M.o;if(!M.rt||!o)return;M.rt+=dt;const u=M.rt-2;if(u>3.6){M.rt=0;return;}if(u<0)return;const c=camera.position,dx=c.x-o.pos.x,dz=c.z-o.pos.z,l=Math.hypot(dx,dz)||1,fx=dx/l,fz=dz/l;if(!M.ride)G.shake=Math.max(G.shake,(VR.on?.05:.11)*(1-u/3.6));
  M.wa=(M.wa||0)-dt;if(M.wa>0)return;M.wa=MOB?.09:.05;for(let i=0;i<2;i++){const r=rand(12,60),s=rand(-34,34),x=c.x-fx*r-fz*s,z=c.z-fz*r+fx*s,y=groundY(x,z);nfxDust(x,y+rand(.5,3),z,fx*rand(20,30),rand(.5,2),fz*rand(20,30),rand(1.4,2.4),rand(5,8),rand(1.2,2));}
  if(RND$()<.5){const x=c.x+rand(-30,30),z=c.z+rand(-30,30);bkNear(x,z,9,it=>{if(RND$()<.4&&it.d.name!=='conifer')ptlBurst(it,fx*9,2,fz*9);});}}
// 足の柱：人も虫も通りぬけない
function m26Push(p,r){const o=M26.o;if(!o||M26.ph<2)return;for(const f of o.F){if(f.lift>6)continue;const R=(f.f?10.5:8.8)+r,a=p.x-f.w.x,b=p.z-f.w.z,l=Math.hypot(a,b);if(l<R&&l>.01&&p.y<(f.gy||0)+22){p.x=f.w.x+a/l*R;p.z=f.w.z+b/l*R;}}}
// 地面に下りたヘリの胴（尾から鼻先まで）
function m26Hull(p,r,H){const s=Math.sin(H.yaw),c=Math.cos(H.yaw),a=p.x-H.x,b=p.z-H.z,f=nuC(a*s+b*c,-10,4.6),q=f<-3?.7:1.5,x=a-s*f,z=b-c*f,l=Math.hypot(x,z),R=q+r;if(l<R&&p.y<H.y+3.4){const k=l>.01?R/l:0;p.x=H.x+s*f+(k?x*k:c*R);p.z=H.z+c*f+(k?z*k:-s*R);}}
// ---- 弾の当たり：いちばん粗い形（6,000 三角形）を、骨と場所で 20m ほどの固まりに分けておく。線が固まりを包む球に触れたときだけ、その固まりの点を骨の動きに合わせて動かし、三角形を調べる。見えている岩の表面で、そのまま止まる。傷は付かず、かけらが散るだけ
const _ma=new V3(),_mb=new V3(),_mh=new V3();
function m26Cut(N){const g=N.lod[3],p=g.attributes.position.array,q=g.attributes.nI.array,w=g.attributes.nW.array,I=g.index.array,C=new Map(),F=new Uint16Array(32);
  for(let k=0;k<I.length;k+=3){const f=j=>Math.floor((p[I[k]*3+j]+p[I[k+1]*3+j]+p[I[k+2]*3+j])/60)+32;let b=0;F.fill(0);for(let e=0;e<12;e++){const i=I[k+(e>>2)]*4+(e&3),n=q[i];F[n]+=w[i];if(F[n]>F[b])b=n;}
    const n=((b*64+f(0))*64+f(1))*64+f(2);let o=C.get(n);if(!o)C.set(n,o={m:new Map(),T:[]});for(let e=0;e<3;e++){const i=I[k+e];if(!o.m.has(i))o.m.set(i,o.m.size*3);o.T.push(o.m.get(i));}}
  return [...C.values()].map(o=>{const V=Uint32Array.from(o.m.keys()),n=V.length,W=new Map(),x=[0,0,0];for(const i of V){for(let j=0;j<4;j++)if(w[i*4+j])W.set(q[i*4+j]*12,(W.get(q[i*4+j]*12)||0)+w[i*4+j]);for(let j=0;j<3;j++)x[j]+=p[i*3+j]/n;}
    let r=0,t=0;for(const v of W.values())t+=v;for(const i of V)r=Math.max(r,Math.hypot(p[i*3]-x[0],p[i*3+1]-x[1],p[i*3+2]-x[2]));return {V,T:Uint16Array.from(o.T),P:new Float32Array(n*3),x,W:[...W].map(([b,v])=>[b,v/t]),r:r*1.12+1,k:-1,ck:-1,c:new V3()};});}
function m26Ray(o,d,t0,t1){const N=M26.o,p=N.pos,s=Math.sin(N.yaw),c=Math.cos(N.yaw),ox=o.x-p.x,oz=o.z-p.z,O=_ma.set(ox*c-oz*s,o.y,ox*s+oz*c),D=_mb.set(d.x*c-d.z*s,d.y,d.x*s+d.z*c);
  {const y=O.y-60,z=O.z+30,b=O.x*D.x+y*D.y+z*D.z,h=b*b-(O.x*O.x+y*y+z*z-200*200);if(h<0||-b+Math.sqrt(h)<t0||-b-Math.sqrt(h)>t1)return t1;}
  const R=N.R,B=R.nB.value,K=R.k,g=N.lod[3].attributes,A=g.position.array,Q=g.nI.array,U=g.nW.array;let best=t1,H=null,hi=0;if(!N.cut)N.cut=m26Cut(N);
  for(const e of N.cut){if(e.ck!==K){e.ck=K;let x=0,y=0,z=0;const a=e.x;for(const [m,v] of e.W){x+=v*(B[m]*a[0]+B[m+1]*a[1]+B[m+2]*a[2]+B[m+3]);y+=v*(B[m+4]*a[0]+B[m+5]*a[1]+B[m+6]*a[2]+B[m+7]);z+=v*(B[m+8]*a[0]+B[m+9]*a[1]+B[m+10]*a[2]+B[m+11]);}e.c.set(x,y,z);}
    const x=e.c.x-O.x,y=e.c.y-O.y,z=e.c.z-O.z,b=x*D.x+y*D.y+z*D.z;if(x*x+y*y+z*z-b*b>e.r*e.r||b+e.r<t0||b-e.r>best)continue;
    const P=e.P,T=e.T,V=e.V;if(e.k!==K){e.k=K;for(let i=0;i<V.length;i++){const j=V[i]*3,l=V[i]*4,ax=A[j],ay=A[j+1],az=A[j+2];let X=0,Y=0,Z=0;for(let h=0;h<4;h++){const v=U[l+h]/255;if(!v)continue;const m=Q[l+h]*12;X+=v*(B[m]*ax+B[m+1]*ay+B[m+2]*az+B[m+3]);Y+=v*(B[m+4]*ax+B[m+5]*ay+B[m+6]*az+B[m+7]);Z+=v*(B[m+8]*ax+B[m+9]*ay+B[m+10]*az+B[m+11]);}P[i*3]=X;P[i*3+1]=Y;P[i*3+2]=Z;}}
    for(let i=0;i<T.length;i+=3){const a=T[i],j=T[i+1],l=T[i+2],ax=P[a],ay=P[a+1],az=P[a+2],ex=P[j]-ax,ey=P[j+1]-ay,ez=P[j+2]-az,fx=P[l]-ax,fy=P[l+1]-ay,fz=P[l+2]-az,px=D.y*fz-D.z*fy,py=D.z*fx-D.x*fz,pz=D.x*fy-D.y*fx,de=ex*px+ey*py+ez*pz;if(de<1e-7)continue;
      const tx=O.x-ax,ty=O.y-ay,tz=O.z-az,u=tx*px+ty*py+tz*pz;if(u<0||u>de)continue;const qx=ty*ez-tz*ey,qy=tz*ex-tx*ez,qz=tx*ey-ty*ex,v=D.x*qx+D.y*qy+D.z*qz;if(v<0||u+v>de)continue;const t=(fx*qx+fy*qy+fz*qz)/de;if(t>t0&&t<best){best=t;H=P;hi=i;_mh.set(ey*fz-ez*fy,ez*fx-ex*fz,ex*fy-ey*fx);}}}
  if(H){const x=_mh.x,z=_mh.z;_mh.set(x*c+z*s,_mh.y,z*c-x*s).normalize();}return best;} // _mh は、当たった面の向き
// ロケット、砲弾、投げた物も、山の表面で止まる。その場で爆発して、岩のかけらが散る。時限の手榴弾は、はね返る。脚が動いて、飛んでいる物を追いこすことがあるので、少し後ろから調べる
const _mrk=new V3();
function m26Shell(r,dt){const L=r.vel.length(),e=L*dt+.4,v=_mrk.copy(r.vel);if(L<1)return;v.divideScalar(L);const t=m26Ray(r.pos,v,-2.5,e);if(t>=e)return;
  const p=r.pos,n=_mh;p.addScaledVector(v,t-.3).addScaledVector(n,.3);if(r.throw&&!r.impact){r.vel.addScaledVector(n,-1.35*Math.min(0,r.vel.dot(n))).multiplyScalar(.6);return;}
  for(let i=0;i<(nfxLow()?5:10);i++){const k=rand(3,11);nfxClod(p.x,p.y,p.z,n.x*k+rand(-5,5),n.y*k+rand(0,7),n.z*k+rand(-5,5),rand(.2,.6));}for(let i=0;i<2;i++){const k=rand(3,8);nfxBit(p.x,p.y,p.z,n.x*k+rand(-3,3),n.y*k+rand(1,5),n.z*k+rand(-3,3),rand(.4,.9));}
  r.path=null;r.home=false;r.grav=r.up=0;r.vel.copy(v).multiplyScalar(.01);r.life=0;} // updateRockets が、この場所で爆発させる
// ---- 音。1 つのファイルにまとめてある（作り方は asset/nushi/snd.py）
const M26S={ld:0,lp:{}};
async function m26SndLoad(){if(M26S.ld||!AC)return;M26S.ld=1;nuSnd(()=>M26S.ld=0);try{const b=await fetch('fp/nu/snd.bin').then(r=>{if(!r.ok)throw new Error('snd');return r.arrayBuffer();});armUnpack(b,(k,q,L)=>{SFX.buf['a_'+k]=q;SFX.off['a_'+k]=0;if(L)ARM.lp[k]=L;},(k,u)=>{if(!k.startsWith('v:'))return false;audioData().v[k.slice(2)]=u;return true;});}catch(e){console.warn('山の主の音',e);}}
function m26Snd(k,x,y,z,g,ref,rate){const n='a_nu_'+k;if(SFX.buf[n])playAt(n,new V3(x,y,z),{gain:g,ref,rate});else if(k==='step'){nz({f:120,f2:34,vol:.5,dur:1.1,att:.01});}else if(k==='roar')sfx.roar();}
// ---- 毎コマ
function m26Men(){const L=M26.men;L.length=0;if(!M26.ride){if(!P.downed)L.push(P);if(NET.on&&RP&&!RP.down)L.push(RP);for(const n of npcs)if(n.alive)L.push(n);}return L;}
// ヘリに乗っている間は、照準、残弾、レーダー、操作ボタンを消して、山を見せる（一時停止のボタンは残す）
function m26Cine(on){if(M26.cine===on)return;M26.cine=on;if(!M26.cst){const s=M26.cst=document.createElement('style'),q=['hudTL','radarWrap','armor','weapon','reloadC','cross','mateMark','joyBase','bFire','bJump','bSwap','bReload','bZoom','bSing','bVeh'].map(i=>'body.m26r #'+i).join(',');s.textContent=q+'{opacity:0!important;visibility:hidden;pointer-events:none!important;transition:opacity 1.2s,visibility 0s 1.2s}';document.head.appendChild(s);}document.body.classList.toggle('m26r',on);}
function m26Frame(dt){const M=M26,o=M.o;if(!M.on)return;m26Cine(!!M.ride&&!VR.on&&(G.state==='playing'||G.state==='paused'||G.state==='win'));m26Men();m26SndLoad();if(G.state==='playing'){if(NET.guest)M.t+=dt;m26Mark(1);m26VrMark(1);}else{m26Mark(0);m26VrMark(0);}
  for(let i=M.ev.length-1;i>=0;i--)if((M.ev[i][0]-=dt)<=0)M.ev.splice(i,1)[0][1]();
  m26Beacon(dt,G.time);if(!(M.ride&&G.state==='playing')){m26HeliStep(dt);if(M.ride&&G.state==='win')m26Ride(dt);}m26Glow(dt);if(!o||!o.g.parent)return;
  for(let i=enemies.length-1;i>=0;i--)if(enemies[i].gone26&&!enemies[i].dead)m26Gone(i);
  if(dt>0){m26Walk(dt);NU.t+=dt;nuStep(o,dt,NU.t);m26Wind(dt);nfxStep(M,o,dt);nwPx();nwStep(o,dt);}
  if(M.ph>=2&&!M.ride){if(!VEH.cur)m26Push(P.pos,.6);for(const n of npcs)if(n.alive)m26Push(n.pos,.6);for(const v of VEH.list)if(!v.dead)m26Push(v.pos,2.4);for(const e of enemies)if(!e.dead&&!e.def.fly)m26Push(e.pos,e.r*.5);}
  {const H=M.heli;if(H&&!M.ride&&H.y-groundY(H.x,H.z)<9)for(const v of VEH.list){if(Math.hypot(v.pos.x-H.x,v.pos.z-H.z)>18)continue;const q=_mg.copy(v.pos);q.y=H.y;m26Hull(q,2.6,H);const a=q.x-v.pos.x,b=q.z-v.pos.z,l=Math.hypot(a,b);if(l>.01){const k=Math.min(1,dt*4/l);v.pos.x+=a*k;v.pos.z+=b*k;}} // 下りる所にある車両は、わきへ寄せる
    if(H&&H.st===2&&!M.ride){for(const e of enemies)if(!e.dead&&!e.def.fly&&Math.abs(e.pos.x-H.x)<18&&Math.abs(e.pos.z-H.z)<18)m26Hull(e.pos,e.r*.5,H);for(const n of npcs)if(n.alive)m26Hull(n.pos,.35,H);}}
  // 細かさ：カメラから体までの遠さで 4 段。スマホは、いちばん細かい段を使わない
  const c=camera.position,dx=c.x-o.pos.x,dz=c.z-o.pos.z,d=Math.max(0,Math.hypot(dx,dz)-60)*(G.zoom?.4:1),P0=MOB&&!VR.on,l=P0?(d<150?1:d<300?2:3):(d<85?0:d<210?1:d<400?2:3);if(o.lv!==l){o.lv=l;o.body.forEach((b,i)=>b.visible=i===l);}
  o.sh.visible=d<130;
  m26Breath(dt);
  // 地鳴り：立ち上がる間
  const r=M.ph===2?nuS(3.2,5,M.t)*(1-nuS(17,20,M.t)):0;if(r>.01){if(!M.ride)stqShake(r*(.05+.06*(1+Math.sin(M.t*1.7)*Math.sin(M.t*4.1)))+(o.shake>.3?.07:0),dt);aLoop('nur','nu_rumL',r*.9,1,m26Pt(o.pos.x,20,o.pos.z),260);
  }}
// ---- 回収ヘリ（part_heli.js があれば、その模型で描く）
function m26Heli(t){const C=M26C;M26.heli={x:C.LZ[0]-46,y:120,z:C.LZ[1]+430,yaw:Math.PI,st:0,t:t||0,pit:0,rol:0,rpm:1};}
function m26HeliOff(){const H=M26.heli;if(H&&H.g)scene.remove(H.g);M26.heli=null;}
function m26HeliStep(dt){const M=M26,H=M.heli,C=M26C;if(!H)return;if(!H.g){H.g=heliNew();H.g.rotation.order='YXZ';scene.add(H.g);}
  const X=C.HP[0],Z=C.HP[1],gy=groundY(X,Z);if(G.state==='playing'||G.state==='win')H.t+=dt;const T=H.t,s=(a,b)=>nuS(a,b,T);
  if(H.st<=1){ // 南から来て、向きを変えながら下りる（18 秒）
    const u=Math.min(1,T/12),e=1-Math.pow(1-u,2.2),ox=H.px,oz=H.pz;H.x=nuL(X-46,X,e);H.z=nuL(Z+430,Z,e);H.y=gy+nuL(74,17,nuS(0,1,u))-17*s(12,17);const vz=(H.z-(oz==null?H.z:oz))/Math.max(dt,1e-3);H.px=H.x;H.pz=H.z;H.yaw=nuL(Math.PI-.1,C.HY,s(9,15));H.pit=nuC(vz*.004,-.16,.12)+.10*s(8,11)*(1-s(12,14.5));H.rol=.09*Math.sin(s(9,15)*3.14);H.st=T>17?2:1;if(H.y-gy<16)m26Wash(dt,H,gy);}
  else if(H.st===2){H.x=X;H.z=Z;H.y=gy;H.yaw=C.HY;H.pit=H.rol=0;m26Wash(dt,H,gy);if(M.ride){H.st=3;H.t=0;}}
  else{ // 離れる：まっすぐ上がり、顔の高さで止まる。山が歩き出したら、左の扉を山へ向けたまま、後ろへ大きく回りこむ
    const a=nuS(1.2,12.5,T),b=nuS(16.5,21,T),q=m26Path(T),o=M.o,oy=H.yaw;H.y=gy+70*a+q[2]+Math.sin(T*.9)*.5*a;H.x=q[0]-3*Math.sin(T*.5)*a*(1-b);H.z=q[1]+3*Math.sin(T*.5)*a*(1-b);
    let yw=C.HY+.10*Math.sin(T*.33)*a;if(o&&b>0){const s=Math.sin(o.yaw)*34,c=Math.cos(o.yaw)*34,t=Math.atan2(o.pos.x+s-H.x,o.pos.z+c-H.z)-1.5708;yw+=Math.atan2(Math.sin(t-yw),Math.cos(t-yw))*b;}H.yaw=yw;
    const r=(yw-oy)/Math.max(dt,1e-3);H.wr=(H.wr||0)+((Math.abs(r)<1?r:0)-(H.wr||0))*Math.min(1,dt*1.5);H.pit=.02*Math.sin(T*.7)*a-.03*b;H.rol=.03*Math.sin(T*.53)*a-.35*H.wr*b;if(M.ride&&H.t0){const w=Math.atan2(Math.sin(yw-oy),Math.cos(yw-oy));P.yaw+=w;if(VR.on)VR.yaw+=w;}H.t0=1;if(H.y-gy<20)m26Wash(dt,H,gy);}
  H.g.position.set(H.x,H.y,H.z);H.g.rotation.set(H.pit,H.yaw,H.rol);H.g.updateMatrixWorld(true);heliStep(H,dt);aLoop('nuh','nu_heliL',.85,1,m26Pt(H.x,H.y+2,H.z),60);}
// 飛び立ったあとの道すじ（秒、X、Z、足す高さ）
const M26P=[[0,205,207.5,0],[17,205,207.5,0],[24,250,172,8],[32,256,92,15],[40,218,18,20],[49,160,-24,24],[60,120,-30,26]];
function m26Path(T){const L=M26P;let i=0;while(i<L.length-2&&T>L[i+1][0])i++;const a=L[Math.max(0,i-1)],b=L[i],c=L[i+1],d=L[Math.min(L.length-1,i+2)],u=nuC((T-b[0])/(c[0]-b[0]),0,1),h=c[0]-b[0],o=[];for(let k=1;k<4;k++){const m=i<1?0:(c[k]-a[k])/(c[0]-a[0])*h,n=(d[k]-b[k])/(d[0]-b[0]||1)*h,q=u*u,w=q*u;o.push((2*w-3*q+1)*b[k]+(w-2*q+u)*m+(3*q-2*w)*c[k]+(w-q)*n);}return o;}
function m26Wash(dt,H,gy){if((H.wa=(H.wa||0)-dt)>0)return;H.wa=MOB?.07:.035;const a=rand(0,6.283),k=nuC(1-(H.y-gy)/18,.15,1),r=rand(3,7),v=rand(9,15)*k;nfxDust(H.x+Math.sin(a)*r,gy+rand(.2,.7),H.z+Math.cos(a)*r,Math.sin(a)*v,rand(.4,1.6),Math.cos(a)*v,rand(.8,1.4),rand(3.5,6)*k+1,rand(.9,1.6));}
// 乗っている間：床に立ったまま、見回せて、撃てる
function m26Leave(){if(NET.on){if(CO.h||CO.g){coSeats(0,0,CO.hv,CO.gv);if(NET.host)hostEv('ts',0,0,CO.hv,CO.gv);}}else if(VEH.cur){const v=VEH.cur;VEH.cur=null;vkExit(v,-1);if(VR.on)vrHands();else{v.mg=false;coHud();}}G.zoom=false;} // 車両で来たときは、降りてから乗る
function m26RideOn(){m26Leave();if(VR.on&&M26.heli){vkBlink();VR.yaw=M26.heli.yaw+1.5708-vrHeadYaw();P.yaw=M26.heli.yaw+1.5708;}if(P.downed)reviveSelf();P.downT=0;P.rollT=0;P.vel.set(0,0,0);P.heldBy=null;for(const o of LAMPS)o.b.visible=false;if(!VR.on){M26.fpv=[FPV,headlamp.intensity];FPV=true;headlamp.intensity*=.62;}}
function m26Ride(dt){const H=M26.heli;const sens=inputMode==='touch'?(G.zoom?.0012:.0024):(G.zoom?.0011:.0023);if(!VR.on){P.yaw-=look.dx*sens;P.pitch=clamp(P.pitch-look.dy*sens,-.85,1.15);}if(!VR.on&&M26.o){ // 手を離していれば、扉の外の山へ、ゆっくり目を向ける
    M26.li=look.dx||look.dy?0:(M26.li||0)+dt;const o=M26.o,k=nuS(.6,2.2,M26.li)*(1-Math.exp(-dt*1.5)),b=nuS(16,21,M26.t),h=o.R.p[o.R.ix.head],s=Math.sin(o.yaw),c=Math.cos(o.yaw),hz=nuL(h.z,10,b),hx=nuL(h.x,0,b),x=o.pos.x+hx*c+hz*s-P.pos.x,z=o.pos.z-hx*s+hz*c-P.pos.z,y=nuL(h.y,66,b)-P.pos.y-1.6,a=Math.atan2(x,z)-P.yaw;P.yaw+=Math.atan2(Math.sin(a),Math.cos(a))*k;P.pitch+=(clamp(Math.atan2(y,Math.hypot(x,z)),-.6,.6)-P.pitch)*k;}
  look.dx=look.dy=0;P.vel.set(0,0,0);P.onGround=true;P.rollT=0;P.downT=0;P.invuln=1;if(H&&H.g){heliSeat(H,NET.guest?1:0,_mg,VR.on?1:.75);P.pos.lerp(_mg,H.t<1&&!VR.on?Math.min(1,dt*6):1);P.floorY=P.pos.y;if(VR.on)VR.y=P.pos.y;}}
// 南の空の、街の灯りの明るみ。山なみの後ろに、うすく広がる（だれも住まない山と、灯りの戻った街）
const M26G={m:null,k:0};
function m26Glow(dt){const n=M26.on&&WX==='night',G_=M26G;if(!G_.m){if(!n)return;const P_=[],U=[],I=[],nx=24,ny=8;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const a=(i/nx*2-1)*1.25,e=-.06+Math.pow(j/ny,1.4)*.86;P_.push(Math.sin(a)*Math.cos(e)*500,Math.sin(e)*500,Math.cos(a)*Math.cos(e)*500);U.push(a,e);if(i<nx&&j<ny){const o=j*(nx+1)+i;I.push(o,o+1,o+nx+1,o+1,o+nx+2,o+nx+1);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P_,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);
    G_.m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{k:{value:0},v:{value:0}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false,toneMapped:false,
      vertexShader:`uniform float v;varying vec2 q;void main(){q=uv;vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=vec4(p.xy,p.w*(v>.5?.99999:.9999998),p.w);}`,
      fragmentShader:`uniform float k,v;varying vec2 q;void main(){float e=max(q.y,0.),a=q.x+.24,w=exp(-a*a*4.2),n=exp(-(a-.16)*(a-.16)*42.)*.5+exp(-(a+.21)*(a+.21)*60.)*.42;vec3 c=vec3(1.,.56,.24)*(w*.62+n)*exp(-e*9.)+vec3(.80,.36,.20)*w*.34*exp(-e*3.6);c*=smoothstep(1.25,.85,abs(q.x))*smoothstep(.80,.45,e);c*=k;if(v>.5)c=pow(c,vec3(.6));gl_FragColor=vec4(c,1.);}`}));
    G_.m.frustumCulled=false;G_.m.renderOrder=4.3;scene.add(G_.m);}
  G_.k+=((n?(M26.ride?1:.62):0)-G_.k)*Math.min(1,dt*.5+(n?0:1));G_.m.visible=G_.k>.01&&!VR.lobby;{const u=G_.m.material.uniforms;u.v.value=VR.on?1:0;u.k.value=G_.k*(VR.on?.25:.105);}}
// ---- 二人プレイ：相方の画面でも同じ流れ
function m26Ev(e){const k=e[2],M=M26,o=M.o;if(!M.on)return;if(k==='g')m26Go(e[3]|0,true);else if(k==='j'){if(e[3]&&typeof e[3]==='object')m26Load(e[3],1);}else if(k==='h')m26Heli(+e[3]||0);else if(k==='p'&&o){const a=e.slice(3).map(Number);if(a.some(x=>!isFinite(x)))return;const f=Math.hypot(a[0]-o.pos.x,a[1]-o.pos.z);if(f>40)m26Pose({o:a});else{o.sx=a[0]-o.pos.x;o.sz=a[1]-o.pos.z;o.syw=Math.atan2(Math.sin(a[2]-o.yaw),Math.cos(a[2]-o.yaw));o.ph+=Math.atan2(Math.sin((a[3]-o.ph)*6.28319),Math.cos((a[3]-o.ph)*6.28319))/6.28319*.5;}M.wp=a[4]|0;M.go=a[5]|0;}}
// 見つめ合う間の、ゆっくりした息。相方の画面でも鳴る
function m26Breath(dt){const M=M26,o=M.o,n=M.ph===5?(M.t>10?1:0)+(M.t>15.4?1:0):0;if(n>(M.br||0)){M.br=n;const s=Math.sin(o.yaw),c=Math.cos(o.yaw);m26Snd('breath',o.pos.x+s*104,70,o.pos.z+c*104,n===1?.95:.8,150,n===1?1:.93);M.bt=1.25;}else if(!n)M.br=0;if(M.bt>0)m26Mist(dt);
  // 歩き出す前に、全部の目で、ゆっくり 2 回まばたきする（人はまだ、それが返事だと知らない）
  o.nb=M.ph===5&&M.t>5&&M.t<18;if(M.ph!==5||M.t<13)M.bl=0;else if(!M.bl){M.bl=1;if(M.t<14.5)nuBlink(o,2,.3,1.15);}}
// 鼻の穴から出る白い息。前の下へ流れて、うすく消える
function m26Mist(dt){const M=M26,o=M.o,i=o.R.ix.head;M.bt-=dt;if((M.bw=(M.bw||0)-dt)>0)return;M.bw=nfxLow()?.11:.06;const c=Math.cos(o.yaw),s=Math.sin(o.yaw),k=Math.min(1,M.bt*1.6)*Math.min(1,(1.25-M.bt)*5+.3);
  for(const x of [-9.6,9.6]){const p=_mg.set(x,52,152.4).sub(o.R.c[i]).applyQuaternion(o.R.w[i]).add(o.R.p[i]),X=o.pos.x+p.x*c+p.z*s,Y=(o.pos.y||0)+p.y,Z=o.pos.z-p.x*s+p.z*c;p.set(x*.022+rand(-.07,.07),-.40+rand(-.07,.05),.90).applyQuaternion(o.R.w[i]);const v=rand(15,22)*k;
    const f=nfxDust(X,Y,Z,(p.x*c+p.z*s)*v,p.y*v,(-p.x*s+p.z*c)*v,rand(2.2,3.2),rand(11,17),rand(2.2,3.6),1);if(WX==='night')f.c=VR.on?[.9,.98,1.08]:[1.3,1.4,1.55];f.al=.46*k;}}
function m26Net(dt){const M=M26,o=M.o;if(!o)return;if(NET.guest&&o.sx!=null){const k=Math.min(1,dt*1.1);o.pos.x+=o.sx*k;o.pos.z+=o.sz*k;o.yaw+=o.syw*k;o.sx*=1-k;o.sz*=1-k;o.syw*=1-k;}
  // 途中から加わった相方の画面に街ができたら、いまの場面を 1 回伝える（読み込みに 10 秒ほどかかるので、加わった瞬間に送ると古くなる）
  if(NET.host&&NET.startMsg&&NET.startMsg.mid&&NET.guestSeed===NET.seed&&M.je!==NET.ep){M.je=NET.ep;hostEv('nu','j',m26Save(1));}
  if(NET.host&&M.ph>=3&&(M.sy-=dt)<=0){M.sy=1.2;hostEv('nu','p',+o.pos.x.toFixed(1),+o.pos.z.toFixed(1),+o.yaw.toFixed(3),+(o.ph%1).toFixed(3),M.wp,M.go?1:0);}}
// ---- セーブ
const C_LAST=M26C.W.length-1;
function m26Save(nt){const M=M26,o=M.o,r=x=>Math.round(x*100)/100;if(M.ph>=5&&!nt)return {tr:M.tr,ph:4,t:60,k:M26Z.length,q:11,say:1,wp:C_LAST,spk:1,o:[M26C.W[C_LAST][0],M26C.W[C_LAST][1],.73,0],st:'stand',h:17.5}; // 乗ったあとのセーブは、ヘリが待っている所から
  return {ph:M.ph,t:r(M.t),k:M.k,q:M.q,say:M.say,s0:M.s0,wp:M.wp,spk:M.spk?1:0,o:o?[r(o.pos.x),r(o.pos.z),r(o.yaw),r(o.ph%1)]:null,st:o?o.st:'',h:M.heli?r(M.heli.t):-1,go:M.go?1:0,v:nt&&o?r(o.v):0,tr:M.tr};}
// nt＝二人プレイで、途中から加わった相方の画面を、部屋を作った側のいまの場面に合わせる
function m26Load(R,nt){const M=M26,C=M26C;if(!R)return;nfxReset();M.ph=clamp(R.ph|0,0,nt?5:4);M.t=+R.t||0;M.k=R.k|0;M.q=+R.q||0;M.say=R.say|0;M.s0=R.s0|0;M.wp=R.wp|0;M.spk=R.spk|0;M.go=R.go|0;M.tr=(Array.isArray(R.tr)?R.tr:[]).slice(0,360);if(M.ph===2&&!nt){M.t=0;M.k=0;} // 起き上がる所は、はじめから
  if(M.ph===0||M.ph===1)m26Goal(C.VP[0],C.VP[1],'灯りの見える山のふもと');else if(M.ph===2)m26Goal(C.S[0]+40,C.S[1]+20,'山の灯り',42);else if(M.ph===5)m26Goal(null);else m26Goal(C.LZ[0],C.LZ[1],M.ph===3?'回収地点':'ヘリが来るまで守れ');
  if(!nt&&M.ph>=1&&M.ph<=4)for(const e of enemies)if(!e.dead&&!e.aggro)e.flee={x:clamp(e.pos.x+rand(-30,30),-282,282),z:294};
  if(R.h>=0&&M.ph>=4)m26Heli(+R.h);if(M.ph===5&&M.heli){M.heli.st=3;M.ride=1;m26RideOn();}M.rs=R;if(M.o)m26Show();}
function m26Pose(R){const M=M26,o=M.o,C=M26C;if(!o)return;if(M.ph<2){nuSleep(o,C.S[0],C.S[1],C.S[2],C.S[3]);return;}
  if(M.ph===2){nuSleep(o,C.S[0],C.S[1],C.S[2],C.S[3]);nuWake(o);const f=o.on;o.on=null;for(let t=0;t<Math.min(M.t,23);t+=1/30)nuStep(o,1/30,0);o.on=f;return;}
  const a=Array.isArray(R.o)&&R.o.length>2&&R.o.every(isFinite)?R.o:[C.S[0],C.S[1],C.S[2],0];nuPlace(o,a[0],a[1],a[2],0);o.v=o.tv=clamp(+R.v||0,0,12);o.goal=[0,0];o.side_=C.S[3];o.wk=1;o.ph=a[3]||0;o.st='stand';nuEyesOn(o,1);for(const b of o.blink)b.g=1;}
// ================= ゲームへのつなぎ（ほかのファイルの関数を、作戦 26 のときだけ包む） =================
// 二人プレイで、相方のページが前の版（作戦の数が足りない）なら、出撃しないで、読み直してもらう
function m26Old(i){return NET.role==='host'&&!!NET.matePeer&&i>=(NET.mateMn||25);}
function m26OldSay(){const t=`${NET.mateNick||'相方'} のページが前の版なので、この作戦には出撃できません。相方にページを読み直してもらってください。`;SV.res=null;toastSafe(t);coopMsg(t);}
{const w=(f,g)=>g(f);
 startGame=w(startGame,f=>function(i,net){if(!net&&m26Old(i))return m26OldSay();return f(i,net);});
 vrStart=w(vrStart,f=>function(i){if(m26Old(i))return m26OldSay();return f(i);});
 coRejoin=w(coRejoin,f=>function(){if(m26Old(stageIdx))return m26OldSay();return f();});
 coGo=w(coGo,f=>function(){f();const b=$('goBtn');if(b&&m26Old(selMission)){b.disabled=true;b.className='go';b.innerHTML='出撃できません<small>相方のページが前の版です。読み直してもらってください</small>';}});
 // 月は西南西。ヌシの影が、下がる道（南東）に落ちて真っ暗にならないように。体の下でも足もとが見えるよう、空の明るさも少し上げる
 const mo=k=>m34Is()?_sunAz.set(.96,0,-.28).normalize():k?_sunAz.set(-.9,0,.436).normalize():_sunAz.set(-120,0,-60).normalize();
 buildWorld=w(buildWorld,f=>function(t){mo(t==='forest'&&(m26Is()||skMoon()));f(t);});
 setWeather=w(setWeather,f=>function(n){const k=MAPTYPE==='forest'&&n==='night'&&(m26Is()||skMoon());mo(k);f(n);if(k)hemi.intensity*=12;});
 resetGame=w(resetGame,f=>function(){m26Off();f();if(m26Is())m26On();});
 clearWorld=w(clearWorld,f=>function(){m26Off();f();});
 updateWaves=w(updateWaves,f=>function(dt){if(!M26.on||M26.D)return f(dt);if(NET.guest)return;svTick(dt);if(NET.host&&P.downed&&RP&&RP.down&&G.state==='playing'){endGame(false);return;}m26Waves(dt);});
 missionInfo=w(missionInfo,f=>function(i){if(MISSIONS[i]&&MISSIONS[i].nu===26&&unlocked(i)){m26Pre();heliPre();}return f(i);});
 startWave=w(startWave,f=>function(i){f(i);if(M26.on)G.pending=[];});
 updatePlayer=w(updatePlayer,f=>function(dt){if(M26.ride){m26HeliStep(dt);m26Ride(dt);}else f(dt);}); // 乗っている間は、先にヘリを動かしてから、人を床に立たせる
 animRP=w(animRP,f=>function(dt){const H=M26.heli,on=M26.ride&&RP&&H&&H.g;if(on){heliSeat(H,NET.guest?0:1,RP.tp);RP.pos.copy(RP.tp);RP.vel.set(0,0,0);RP.down=false;}f(dt);if(on)RP.m.sh.visible=false;}); // 相方も、それぞれの画面のヘリの床に合わせる
 vehToggle=w(vehToggle,f=>function(){if(!M26.ride)f();});
 vrHud=w(vrHud,f=>function(dt){f(dt);if(M26.ride)VRhd.visible=false;}); // 乗っている間は、VR でも表示と照準を消して、山を見せる
 vrReticle=w(vrReticle,f=>function(dt){if(M26.ride){sgOff();VRdot.visible=VRarc.visible=VRthr.visible=VRmk.m.visible=false;return;}f(dt);});
 vrMode=w(vrMode,f=>function(m){f(M26.ride?'seat':m);}); // 乗っている間は、頭だけが動く（床に立ったまま、のぞきこめる）
 updateHeadlamp=w(updateHeadlamp,f=>function(){f();if(M26.ride&&headlamp.intensity)headlamp.position.add(aimDir(_mg).multiplyScalar(3.4));}); // 頭の灯りが、扉の枠を白く照らさないように、外へ出す
 updateNPCs=w(updateNPCs,f=>function(dt){if(M26.ride&&M26.heli&&M26.heli.g){M26.heli.g.updateMatrixWorld(true);heliCrew(M26.heli,dt);return;}f(dt);});
 armFrame=w(armFrame,f=>function(dt){f(dt);if(M26.on&&!M26.D){m26Net(dt);m26Frame(dt);}});
 airHigh=w(airHigh,f=>function(x,z,yaw,a,b,q,h){const y=f(x,z,yaw,a,b,q,h),o=M26.o;if(!M26.on||!o||!o.g.parent)return y;const [fx,fz]=airF(yaw),dx=o.pos.x-x,dz=o.pos.z-z,s=dx*fx+dz*fz;return s>a-120&&s<b+120&&Math.abs(dx*fz-dz*fx)<q+80?Math.max(y,M26.ph<1||M26.ph===1&&!M26.say?116:184):y;}); // 空爆などの飛行機は、山より上を飛ぶ
 rayWorld=w(rayWorld,f=>function(o,d,a,b,s){const h=f(o,d,a,b,s);if(M26.on&&M26.o&&M26.o.g.parent&&h.t>1){const t=m26Ray(o,d,a,h.t);if(t<h.t){h.t=t;h.kind='nu';h.obj=null;h.n=_mh.clone();}}return h;});
 hitNormal=w(hitNormal,f=>function(h,p,n){return h.kind==='nu'?n.copy(h.n):f(h,p,n);});
 updateRockets=w(updateRockets,f=>function(dt){if(M26.on&&M26.o&&M26.o.g.parent)for(const r of rockets)m26Shell(r,dt);f(dt);});
 bulletHole=w(bulletHole,f=>function(h,p,b){if(h.kind!=='nu')f(h,p,b);});
 duSurf=w(duSurf,f=>function(h,p){return h.kind==='nu'?DUC.rock:f(h,p);}); // 弾が体に当たった所は、岩に当たったときの粉とかけら（part_dust.js）
 alSee=w(alSee,f=>function(e,d){return !e.flee&&f(e,d);});
 aggroOn=w(aggroOn,f=>function(e){if(!M26.on)return f(e);const L=[];for(const o of enemies)if(!o.dead&&o.flee&&o!==e&&o.alertT<=0){o.alertT=1e9;L.push(o);}f(e);for(const o of L)o.alertT=0;if(e.flee){e.flee=null;let k=0;for(const o of L)if(k<2&&Math.hypot(o.pos.x-e.pos.x,o.pos.z-e.pos.z)<16&&RND$()<.3){o.alertT=rand(.3,.9);k++;}}});
 // 隊員のおしゃべり：山が起きるまでの静けさと、ヘリの中では黙る。下がっている間は、のんびりした話をしない
 // VR：山の主とヘリも、読み込み画面のうちに用意する
 vwmCars=w(vwmCars,f=>function(){return M26.on&&M26.ld===1||f();});
 vwmOn=w(vwmOn,f=>function(){f();if(M26.on&&!M26.heli){if(!M26.D)heliTiny(1);nfxTiny(1);}});
 vwmOff=w(vwmOff,f=>function(){f();if(M26.on&&!M26.heli){if(!M26.D)heliTiny(0);nfxTiny(0);}});
 chatter=w(chatter,f=>function(kind,who,force){if(M26.on&&!M26.D&&!force){const p=M26.ph;if(p===5||((p===1||p===2)&&kind!=='down'&&kind!=='revive')||(p>=3&&{idle:1,hold:1,clear:1,mclear:1,spot:1,cave:1}[kind]))return false;}return f(kind,who,force);});
 svSnap=w(svSnap,f=>function(){const o=f();if(M26.on&&!M26.D)o.nu=m26Save();return o;});
 svState=w(svState,f=>function(R){f(R);if(M26.on&&!M26.D)m26Load(R.nu);});
 bgmChoose=w(bgmChoose,f=>function(){if(M26.on&&!M26.D&&(G.state==='playing'||G.state==='paused')&&!G.cleared){if(M26.ph===2||M26.ph===1&&M26.say)return 'silence';if(M26.ph===5)return 'silence';if(M26.ph>=3)return 'boss';}return f();});
}
