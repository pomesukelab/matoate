// ================= 作戦 31「北へ行くな」 =================
// 朝の住宅地。街のまん中から、避難の人の列が三つ、北・西・南の出口へ歩く。部隊は一つ。どの列を守るか、出口へ先に回るかは、人が決める
// 虫は、人を噛まない。列の先頭を、街の側だけをあけて囲む。助けが来ないと、列は引き返す。引き返す人は追わない（後ろから、ゆっくりついて行くだけ）。引き返した列は、しばらく待ってから、また歩く。3 回引き返すと、街に残る
// 列の進みは SK.v.c（北・西・南の順）：s 先頭の場所（道の始まりからの m）、st 0 歩く・1 囲まれて止まる・2 引き返す・3 待つ・4 街を出た・5 街に残る、h がまんの残り（秒）、b 引き返した回数、w その状態になってからの秒。部屋を作った側が決めて、合図 c で伝える
// 1 人ずつの場所は、列の進みから、それぞれの画面で計算する（part_shimin.js の人の形）。数は 1 列 80 人
// 虫の群れは SK.v.g：{i 番号, c 列, md 0 出口へ走る・1 出口で待つ・2 列を囲む・3 後ろからついて行く}。虫の e.g31 が群れの番号、e.s31 が並びの番号
const M31L=[];/*M31L*/
const M31C={N:80,ROW:1.5,V:[1.75,1.68,1.58],VB:2.1,S0:36,EX:266,BUS:300,HOLD:[40,33,27,23,19],R:7.4,BK:62};
const M31R=[{n:'北',x:10,z:-4,dx:0,dz:-1},{n:'西',x:-4,z:10,dx:-1,dz:0},{n:'南',x:10,z:24,dx:0,dz:1}];
const M31B={Q:[[],[],[]],L:[null,null,null],A:[],ld:0,fr:0,bl:[[],[],[]],im:null,dt:0,sn:0,hw:[0,0,0]};
const _m31=[0,null,0,0],_m31a=[0,0];
// 列 c の道の上の場所。s 始まりからの m、l 進む向きの左への m
function m31At(c,s,l,o){const R=M31R[c];o[0]=R.x+R.dx*s+R.dz*l;o[1]=R.z+R.dz*s-R.dx*l;return o;}
// 歩く速さ。門が近づくと、急ぐ
const m31V=(c,K)=>M31C.V[c]*(K.s>M31C.EX-62?1.32:1);
const m31S=(c,x,z)=>{const R=M31R[c];return (x-R.x)*R.dx+(z-R.z)*R.dz;},m31Lt=(c,x,z)=>{const R=M31R[c];return (x-R.x)*R.dz-(z-R.z)*R.dx;};
const m31Yaw=c=>Math.atan2(M31R[c].dx,M31R[c].dz);
// 道すじ：まん中を歩き、止まっている車と車両は、手前からゆるく曲がってよける（3m ごとの横のずれ）
function m31Path(c){const n=Math.ceil(M31C.BUS/3)+12,K=23,C=[],o=[0,0];for(let i=0;i<n;i++){const q=new Float32Array(K);for(let k=0;k<K;k++){const l=(k-11)*.5;m31At(c,i*3,l,o);let a=l*l*.012;if(Math.abs(o[0])<296&&Math.abs(o[1])<296){bkNear(o[0],o[1],2.25,()=>{a+=26;});if(isBlocked(o[0],o[1],2.1))a+=300;for(const V of VEH.list)if(!V.dead&&Math.hypot(V.pos.x-o[0],V.pos.z-o[1])<5)a+=26;}q[k]=a;}C.push(q);}
  const B=[new Int8Array(K)];for(let i=1;i<n;i++){const b=new Int8Array(K);for(let k=0;k<K;k++){let m=1e9,w=k;for(let j=Math.max(0,k-3);j<=Math.min(K-1,k+3);j++){const q=C[i-1][j]+(j-k)*(j-k)*.55;if(q<m){m=q;w=j;}}C[i][k]+=m;b[k]=w;}B.push(b);}
  let k=0;for(let j=1;j<K;j++)if(C[n-1][j]<C[n-1][k])k=j;let L=new Float32Array(n);for(let i=n-1;i>=0;i--){L[i]=(k-11)*.5;k=B[i][k];}for(let t=0;t<2;t++){const q=L.slice();for(let i=1;i<n-1;i++)q[i]=(L[i-1]+L[i]*2+L[i+1])/4;L=q;}return L;}
const m31Lat=(c,s)=>{const L=M31B.L[c];if(!L)return 0;const u=clamp(s/3,0,L.length-1.01),i=u|0;return L[i]+(L[i+1]-L[i])*(u-i);};
// 列の人たち。前から 4 人ずつ。子供は、大人のすぐ横
function m31Crowd(){const B=M31B,C=M31C;B.A=[];for(let c=0;c<3;c++){const Q=B.Q[c]=[],R=mulberry32(3100+c*17);let r=0,i=0;while(Q.length<C.N){for(let f=0;f<4&&Q.length<C.N;f++){if(R()<.10)continue;const l=(f-1.5)*1.12+(R()-.5)*.36,d=r*C.ROW+(R()-.5)*.6,add=(k,l,d)=>{const q=smNew(c*300+i++,k);q.c=c;q.r=Math.max(0,d);q.l0=l;q.ta=.2+R()*.9;q.dl=R();q.s=0;q.vs=0;q.V=0;q.sg=1;q.ox=q.oz=q.tx=q.tz=0;q.dk=0;q.bt=0;q.nb=99;q.bz=0;q.bc=R()*8;q.ex=i%3;q.ca=R()<.72?1:0;Q.push(q);B.A.push(q);return q;};
       const a=add(0,l,d);if(f<3&&Q.length<C.N&&R()<.26){const k=add(1,l+.50,d+.06);f++;k.r=a.r+.05;k.ta=a.ta;k.dl=a.dl;k.ca=1;k.pa=a;a.ch=k;a.ca=0;}}r++;}}}
// 人を、いまの列の場所へ並べる（始まりと、途中からの再開）
function m31Place(){const B=M31B,v=SK.v;for(let c=0;c<3;c++){B.L[c]=m31Path(c);for(const q of B.Q[c]){q.s=v.c[c].s-q.r;q.vs=q.V=v.c[c].st===0||v.c[c].st===4?m31V(c,v.c[c]):0;q.sg=v.c[c].st===2||v.c[c].st===5?-1:1;q.yaw=m31Yaw(c)+(q.sg<0?Math.PI:0);q.hide=q.s>m31End(q)?1:0;m31Put(q);q.cw=q.cr=v.c[c].st===1&&q.r<14?1:0;q.hk=q.hp=q.cr*q.ca;}}}
const m31End=q=>M31C.BUS+4+q.ex*13.5;
function m31Put(q){const s=q.s,e=s-M31C.EX-6,k=e>0?nuS(0,24,e):0;m31At(q.c,s,(m31Lat(q.c,s)+q.l0)*(1-k)+k*(q.l0*.25+(q.ex===1?-3.3:3.3))+(s>m31End(q)-1.7?(q.ex===1?-1:1)*(s-m31End(q)+1.7)*1.25:0),_m31a);q.x=_m31a[0]+q.ox;q.z=_m31a[1]+q.oz;q.y=(Math.abs(q.x)<MAP_()&&Math.abs(q.z)<MAP_()?groundY(q.x,q.z):0)+(q.yo||0);}
const MAP_=()=>298;
// ---- 1 人ずつの動き（両方の画面で同じ計算。場所の小さなずれは、相方と合わせない）
function m31People(dt){const B=M31B,v=SK.v,C=M31C;B.fr++;for(let c=0;c<3;c++){const K=v.c[c],Q=B.Q[c],W=K.st===0||K.st===4?m31V(c,K):K.st===2||K.st===5&&K.s>K.sb?-C.VB:0,L=B.bl[c];L.length=0;
    // 列の近くの虫
    {const a=K.s-34,b=K.s+34;for(const e of enemies){const s=m31S(c,e.pos.x,e.pos.z);if(s>a&&s<b&&Math.abs(m31Lt(c,e.pos.x,e.pos.z))<32)L.push(e);}}
    for(let i=0;i<Q.length;i++){const q=Q[i];if(q.hide)continue;
      if((B.fr+q.i)%7===0)m31Mind(q,K,L,7/60);
      const du=q.dk>0||q.bt>0,rs=K.st===3&&K.w>2+q.dl*5&&q.dl>.38&&!q.vs;if(q.bt>0)q.bt-=dt;q.cw=(q.cw||0)+((du||rs?1:0)-(q.cw||0))*Math.min(1,dt*(du?6:1.6)/(.3+q.dl));q.cr=clamp(q.cw*1.25-.12,0,1);q.hk=(q.hk||0)+((du?q.ca:0)-(q.hk||0))*Math.min(1,dt*7);q.hp=q.hk*q.cr;
      q.V+=(W-q.V)*Math.min(1,dt/q.ta);const e=K.s-q.r-q.s;let w=q.V+clamp(e*.9,-1.1,1.1);if(Math.abs(q.V)<.12&&Math.abs(e)<.45)w=0;w=clamp(w,-2.9,2.9)*(1-Math.min(1,q.cr*2.2));
      q.vs+=clamp(w-q.vs,-3.2*dt,3.2*dt);if(Math.abs(q.vs)<.05&&w===0)q.vs=0;q.s+=q.vs*dt;if(q.s>m31End(q)){q.hide=1;continue;}
      if(q.ox||q.oz||q.tx||q.tz){const k=Math.min(1,dt*(q.qk||3.2));q.ox+=(q.tx-q.ox)*k;q.oz+=(q.tz-q.oz)*k;if(!q.tx&&!q.tz&&Math.abs(q.ox)+Math.abs(q.oz)<.02)q.ox=q.oz=0;}
      const x=q.x,z=q.z;if(q.yt||q.yo){q.yo=(q.yo||0)+((q.yt||0)-(q.yo||0))*Math.min(1,dt*9);if(!q.yt&&q.yo<.01)q.yo=0;}m31Put(q);const vx=(q.x-x)/Math.max(dt,.001),vz=(q.z-z)/Math.max(dt,.001),sp=Math.hypot(vx,vz);q.v+=(Math.min(4.6,sp)-q.v)*Math.min(1,dt*7);
      if(q.vs>.2)q.sg=1;else if(q.vs<-.2)q.sg=-1;const ty=sp>.35&&q.cr<.5?Math.atan2(vx,vz):m31Yaw(c)+(q.sg<0?Math.PI:0)+(q.cr>.5?(q.dl-.5)*1.8:0);q.hg=q.ch?q.cr:0;let d=(q.ch&&q.cr>.3?Math.atan2(q.ch.x-q.x,q.ch.z-q.z):ty)-q.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));q.yaw+=clamp(d*Math.min(1,dt*5),-3.4*dt,3.4*dt);
      q.lk+=(clamp(q.lt||0,-1.05,1.05)-q.lk)*Math.min(1,dt*3.5);
      if(q.bo>0){q.bo-=dt;q.bow=Math.sin(Math.min(1,(1.15-q.bo)/1.15)*Math.PI);if(q.bo<=0)q.bow=0;}}}}
// 道に落ちた物（ひっくり返った車、倒れた木、大きなかけら）の、その場所での高さ
function m31Ob(x,z,y){const L=atCell(x,z);let f=0;if(L)for(const o of L)if(atOn(o)&&o.y<y+1.6&&x>o.x0-.1&&x<o.x1+.1&&z>o.z0-.1&&z<o.z1+.1){const h=atH(o,x,z)-y;if(h>f)f=h;}return f;}
// 横へ l ずれた道の先（進む向き g の 3.2m 先まで）があいているか
function m31Open(q,l,g){const o=_m31;for(let i=0;i<4;i++){const s=q.s+g*(i*1.0-.1);for(let w=-.28;w<.3;w+=.56){m31At(q.c,s,m31Lat(q.c,s)+q.l0+l+w,o);if(m31Ob(o[0],o[1],q.y-(q.yo||0))>.46)return false;}}return true;}
function m31Yoke(q,K){const g=K.st===2||K.st===5?-1:1;if(q.s>M31C.EX)return q.av=0;const a=q.av||0;if(a&&m31Open(q,0,g)&&m31Open(q,0,-g))return q.av=0;if(m31Open(q,a,g))return a;const u=q.l0+a>0?1:-1;for(let k=.55;k<5;k+=.55)for(const h of [u,-u]){const l=a+h*k;if(Math.abs(q.l0+l)<6.5&&m31Open(q,l,g))return q.av=l;}return a;}
// 考えること（7 コマに 1 回）：近くの虫でしゃがむ、人と車両と死がいをよける、そばを通る人に会釈する、気になる方を見る
function m31Mind(q,K,L,dt){let n=99,bx=0,bz=0,tx=0,tz=0,f=3.2;for(const e of L){const x=q.x-q.ox-e.pos.x,z=q.z-q.oz-e.pos.z,d=Math.hypot(x,z);if(e.dead||e.gone26){const R=e.r*.95+.55;if(d<R&&e.pos.y<2.5&&d>.05){const k=(R-d)*1.05;tx+=x/d*k;tz+=z/d*k;}continue;}if(d<n){n=d;bx=-x;bz=-z;}}
  q.nb=n;q.dk=K.st===4?0:n<(K.st===2||K.st===5?6:q.dk>0?17:13.5)?1:0;
  const near=(x,z,R,k)=>{const a=q.x-q.ox-x,b=q.z-q.oz-z,d=Math.hypot(a,b);if(d<R&&d>.02){tx+=a/d*(R-d)*k;tz+=b/d*(R-d)*k;}return d;};
  let pd=99;for(const t of M26.men){if(t===P&&VEH.cur)continue;const d=near(t.pos.x,t.pos.z,1.05,1);if(t===P||t===RP)pd=Math.min(pd,d);}
  for(const V of VEH.list){if(V.dead)continue;const a=q.x-q.ox-V.pos.x,b=q.z-q.oz-V.pos.z;if(a*a+b*b>70)continue;const D=vkD(V),s=Math.sin(V.yaw),c=Math.cos(V.yaw),u=a*c-b*s,w=a*s+b*c,M=Math.abs(V.spd)>2?1.7:.75,X=D.hw+M-Math.abs(u),Z=D.hl+M+Math.max(0,V.spd*Math.sign(w))*.35-Math.abs(w);if(X>0&&Z>0){const g=u<0?-1:1;tx+=c*g*X;tz-=s*g*X;f=8;}}
  {const a=m31Yoke(q,K);if(a){const R=M31R[q.c];tx+=R.dz*a;tz-=R.dx*a;if(!q.dk)f=Math.min(f,2.2);}q.yt=m31Ob(q.x,q.z,q.y-(q.yo||0));if(q.yt>.46)q.yt=0;}
  if(q.pa&&q.dk){tx+=(q.pa.x-q.x)*.42;tz+=(q.pa.z-q.z)*.42;}
  const l=Math.hypot(tx,tz);if(l>5.5){tx*=5.5/l;tz*=5.5/l;}q.tx=tx;q.tz=tz;q.qk=f;
  // 見る先
  let g=0;q.bc-=dt;if(n<46&&!q.dk)g=Math.atan2(bx,bz)-q.yaw;else if(pd<5.5&&VEH.cur===null||pd<4)g=Math.atan2(P.pos.x-q.x,P.pos.z-q.z)-q.yaw;else if((q.lkN-=dt)<0){q.lkN=1.6+q.dl*4+Math.random()*3;q.lw=Math.random()<.5?0:(Math.random()-.5)*1.5;}
  if(g){g=Math.atan2(Math.sin(g),Math.cos(g));q.lt=Math.abs(g)<2.2?g:0;}else q.lt=q.lw||0;
  if(pd<2.9&&!q.dk&&q.cr<.1&&q.bc<0&&!(q.bo>0)){q.bc=26;if(q.dl<.62)q.bo=1.15;}}
// ---- 虫の群れ。e.run に入れると、人には目もくれない。弾が当たるか、近づきすぎると外れて、ふつうの虫になる
const m31G=i=>SK.v.g.find(g=>g.i===i);
function m31Mine(g){const A=[];for(const e of enemies)if(!e.dead&&!e.gone26&&e.run===m31Run&&e.g31===g.i)A.push(e);return A;}
function m31Set(e,g,s){e.aggro=true;e.alertT=0;e.g31=g.i;e.s31=s;e.run=m31Run;e.w31=0;e.bt=rand(1,5);e.bwind=0;e.u31=0;e.x31=e.pos.x;e.z31=e.pos.z;if(!e.rs){e.rs=rand(1.2,1.4);}return e;}
// 出口のそばの外まわりの道から、群れを出す。sd ＋1・−1：出口のどちら側から来るか
function m31Group(c,T,sd,dr){const v=SK.v,R=M31R[c];let g=v.g.find(g=>g.c===c);if(!g){g={i:++v.gi,c,md:0,n:0,dr:dr?1:0};v.g.push(g);}let al=0,tn=0;for(const e of enemies)if(!e.dead)al++;for(const [t,n0] of T)tn+=skN(n0);const h_=m31Mine(g).length,f=h_?clamp((skN(17)-h_)/tn,.25,1):1;let k=0;const o=[0,0];for(const [t,n0] of T){const n=Math.min(Math.max(1,Math.round(skN(n0)*f)),Math.max(0,Math.min(ALIVE_CAP,MOB?64:84)-al));for(let i=0;i<n;i++,k++){m31At(c,M31C.EX+rand(-3,9),sd*(104+k*3.1+rand(-3,3)),o);const e=spawnEnemy(t,clamp(o[0],-288,288),clamp(o[1],-288,288));e.yaw=Math.atan2(R.dz*-sd,-R.dx*-sd);m31Set(e,g,g.n++);}al+=n;}return g;}
const M31W=[[10.5,-3.9],[10.5,3.9],[3.5,-9.4],[3.5,9.4],[-4,-9.5],[-4,9.5],[-11.5,-9.5],[-11.5,9.5]];
// 並ぶ場所：[x, z]、向く先は街の側。n は群れの数、k は何番目
function m31Slot(g,k,n,o){const K=SK.v.c[g.c],C=M31C;if(g.md===2){if(k<8){const q=M31W[k];return m31At(g.c,K.s+q[0],q[1]?q[1]:0,o);}k-=8;const r=k/3|0;return m31At(g.c,K.s+19.5+r*8.4,((k%3)-1)*6.6+(r&1?1.6:-1.6),o);}
  if(g.md===3){const r=k/3|0;return m31At(g.c,K.s+13+r*8.2,((k%3)-1)*6.2+(r&1?1.5:-1.5),o);}
  const r=k>>2;return m31At(g.c,(g.dr?Math.min(K.s+16,C.EX-8):C.EX-8)-(g.dr?-r:r)*7.6,((k&3)-1.5)*5.9+(r&1?1.2:-1.2),o);}
function m31Run(e,dt){const g=m31G(e.g31);_m31[0]=0;_m31[1]=null;_m31[2]=_m31[3]=0;if(!g){m31Off(e);return _m31;}
  const c=g.c,K=SK.v.c[c],R=M31R[c],x=e.pos.x,z=e.pos.z,s=m31S(c,x,z),l=m31Lt(c,x,z),C=M31C;let ax,az,want=e.spd*e.rs,tr=0;
  if(Math.abs(l)>12&&s>C.EX-26){m31At(c,C.EX+2+(e.s31%4-1.5)*2.6,(e.s31%5-2)*2.4,_m31a);ax=_m31a[0];az=_m31a[1];tr=1;} // 外まわりの道を、出口の角まで
  else{m31Slot(g,e.k31||0,e.n31||1,_m31a);ax=_m31a[0];az=_m31a[1];
    if(g.md===2){const ts=m31S(c,ax,az),tl=m31Lt(c,ax,az);if(ts<K.s+6&&s>K.s+3.5&&Math.abs(l)<8){m31At(c,Math.max(s-4,K.s+8),(tl<0?-1:1)*9.6,_m31a);ax=_m31a[0];az=_m31a[1];tr=1;}want*=.95;} // 人の中を通らずに、横へまわりこむ
    else if(g.md===3)want=Math.min(want,C.VB*1.05+1.2);}
  const dx=ax-x,dz=az-z,d=Math.hypot(dx,dz)||1;if(tr){_m31[0]=want;_m31[2]=dx/d;_m31[3]=dz/d;}
  else if(d>(e.w31?2.2:1.1)){e.w31=0;_m31[0]=Math.min(want,1.5+d*1.9);_m31[2]=dx/d;_m31[3]=dz/d;}
  else{e.w31=1;const q=Math.max(0,1-dt*8);e.vel.x*=q;e.vel.z*=q;if(g.md===2){m31At(c,K.s-4.5,m31Lat(c,K.s),_m31a);_m31[1]=Math.atan2(_m31a[0]-x,_m31a[1]-z);if(e.bwind>0){if((e.bwind-=dt)<=0)e.lunge=.55;}else if((e.bt-=dt)<=0){e.bt=rand(2.2,6);e.bwind=BITE_WIND;}}else _m31[1]=Math.atan2(-R.dx,-R.dz)+Math.sin(G.time*.6+e.s31)*.25;}
  if(!e.w31&&(e.u31+=dt)>3.2){if(Math.hypot(x-e.x31,z-e.z31)<2&&d>6){e.n32=(e.n32||0)+1;if(e.n32>2)m31Off(e);}else e.n32=0;e.u31=0;e.x31=x;e.z31=z;} // つかえて進めない虫は、ふつうの虫にもどす
  return _m31;}
function m31Off(e){e.run=null;e.bwind=0;e.aggro=true;e.alertT=0;e.retgt=0;}
// 群れの考え（部屋を作った側）
function m31Groups(dt){const v=SK.v,C=M31C;for(let i=v.g.length-1;i>=0;i--){const g=v.g[i],A=m31Mine(g),K=v.c[g.c];if(!A.length){v.g.splice(i,1);continue;}A.sort((a,b)=>a.s31-b.s31);A.forEach((e,k)=>{e.k31=k;e.n31=A.length;});g.w=(g.w||0)+dt;let hd=1e9,nr=0;for(const e of A){const d=m31S(g.c,e.pos.x,e.pos.z)-K.s;if(Math.abs(m31Lt(g.c,e.pos.x,e.pos.z))<14)hd=Math.min(hd,d);if(e.w31)nr++;}
   const go=m=>{if(g.md!==m){g.md=m;g.w=0;for(const e of A)e.w31=0;}};
   if(g.md<2){if((K.st===0||K.st===1)&&hd<40&&hd>-12)go(2);else if(g.md===0&&nr>A.length*.5)go(1);else if(g.md===1&&g.w>1&&nr<A.length*.3)go(0);if(g.dr&&K.st>1)g.dr=0;}
   else if(g.md===2){if(K.st===2||K.st===5)go(3);else if(K.st>2||hd>60)go(0);}
   else if(K.st!==2&&!(K.st===5&&K.s>K.sb)&&g.w>6)go(0);
   g.nr=nr;
   // 近づきすぎた人に、気づく
   for(const e of A){const R=g.md===1||g.md===0?21:8.5;for(const t of M26.men){if(t!==P&&t!==RP)continue;const d=Math.hypot(t.pos.x-e.pos.x,t.pos.z-e.pos.z);if(d<R*(VEH.cur&&t===P?1.25:1)){this_(e,g);break;}}}}
  function this_(e,g){if(e.run)m31Wake(e,g.md<2?16:7,g.md<2?.8:.5);}}
// 1 匹が気づくと、まわりの何匹かも気づく
function m31Wake(e,R,k){m31Off(e);for(const q of enemies)if(!q.dead&&q.run===m31Run&&Math.hypot(q.pos.x-e.pos.x,q.pos.z-e.pos.z)<R&&RND$()<k)m31Off(q);const g=m31G(e.g31);if(g&&!g.hl){g.hl=1;const v=SK.v;if(v.f&32&&SK.ph>0)SK.ev.push([rand(6,10),()=>{if(SK.D===SKD[31]&&!SK.end)skFoe(RND$()<.5?'spider':'wasp',skN(3),rand(-1.2,1.2),58);}]);}}
// ---- 列の考え（部屋を作った側）
function m31Cols(dt){const v=SK.v,C=M31C,H=C.HOLD[Math.min(diffIdx,4)];for(let c=0;c<3;c++){const K=v.c[c];K.w+=dt;let nr=0,ne=0;m31At(c,K.s-3,0,_m31a);const hx=_m31a[0],hz=_m31a[1];for(const e of enemies){if(e.dead||e.gone26)continue;const d=Math.hypot(e.pos.x-hx,e.pos.z-hz);if(d<30&&e.run===m31Run&&m31G(e.g31)&&m31G(e.g31).md===2)nr++;if(d<(e.def.fly?16:21))ne++;}
   const st=n=>{K.st=n;K.w=0;v.cd=1;};
   if(K.st===0){K.s+=m31V(c,K)*dt;if(nr>2&&ne>0||ne>1){K.h=Math.min(K.h,H);st(1);if(!(v.f&1<<(8+c))){v.f|=1<<(8+c);if(c&&K.b===0)K.h=Math.min(K.h,c===1?15:24);}else if(SK.ph>0&&skQuiet()&&!(v.sa>SK.T)){v.sa=SK.T+50;skSay(10);}}if(K.s>C.EX+4){st(4);v.ok++;S_(5+c);}}
   else if(K.st===1){if(nr>2){K.h-=dt;if(K.h<=0){K.b++;K.sb=Math.max(20,K.s-C.BK);if(K.b>=3){K.sb=6;st(5);v.no++;S_(12);}else{st(2);if(!(v.f&1)){v.f|=1;v.rv=c;S_(1+(c===1?0:c===0?13:14),1);}}}}else if(ne)K.w=0;if(!ne&&!nr&&K.w>2.4){K.h=Math.min(H,K.h+H*.55);st(0);}}
   else if(K.st===2){K.s-=C.VB*dt;if(K.s<=K.sb)st(3);}
   else if(K.st===3){const g=v.g.find(g=>g.c===c),far=!g||g.md<2;if(far&&!ne&&(K.w>9&&!g||K.w>20)){K.h=H;st(0);if(!(v.f&2)){v.f|=2;S_(8);}}}
   else if(K.st===4)K.s+=m31V(c,K)*dt;else if(K.s>K.sb)K.s-=C.VB*dt;}
  function S_(i,cut){skSay(i,{cut:cut?1:0});}}
// ---- 見えている変化：群れの土けむり（遠くからも、家の屋根ごしに見える）
function m31Fx(dt){const B=M31B,c=camera.position;if((B.dt-=dt)<=0){B.dt=nfxLow()?.16:.09;let n=0,pk=null;for(const e of enemies){if(e.dead||e.def.fly||e.run!==m31Run&&!(e.g31&&NET.guest))continue;const s=Math.hypot(e.vel.x,e.vel.z);if(s>4&&Math.random()*++n<1)pk=e;}
   if(pk){const d=Math.hypot(pk.pos.x-c.x,pk.pos.z-c.z),k=d>90?1.45:d>40?1:.6,q=rand(.9,1.1);if(xfOn())xfAdd({k:1,f0:.02,x:pk.pos.x+rand(-2,2),y:rand(1,3)*k,z:pk.pos.z+rand(-2,2),vx:-pk.vel.x*.12+rand(-1,1),vy:rand(1.2,2.6)*k,vz:-pk.vel.z*.12+rand(-1,1),drag:.7,rise:.35,s0:3*k,s1:rand(8,12)*k,life:rand(2.6,3.8),al:d>90?.52:.34,roll:rand(-3,3),spin:rand(-.2,.2),r:.44*q,g:.40*q,b:.33*q,gy:-1e4});else nfxDust(pk.pos.x,1.4,pk.pos.z,0,2,0,3*k,9*k,2.6,1);}}}
// ---- 街を囲む塀の、三つの大通りの突き当たりを、門にする（街を作るとき genCityEdge から。この作戦だけ）
function m31Is(){const m=MISSIONS[stageIdx];return !!(m&&m.sk===31);}
function m31Edge(x0,z0,x1,z1,h,mat,th,y){const ns=z0===z1,A=ns?x0:z0,B=ns?x1:z1,w=7.6;for(const [a,b] of [[A,10-w],[10+w,B]]){const m=ns?edgeWall(a,z0,b,z0,h,mat,th):edgeWall(x0,a,x0,b,h,mat,th),u=m.geometry.attributes.uv,k=(b-a)/(B-A),o=(a-A)/(B-A);for(let i=0;i<u.count;i++)u.setX(i,o+u.getX(i)*k);if(y){m.position.y=y;m.castShadow=false;}}}
function m31Gates(){const g=new SgB(),w=7.6,cv_=document.createElement('canvas');cv_.width=1024;cv_.height=480;const x=cv_.getContext('2d'),F='"Zen Kaku Gothic New","Hiragino Sans","Noto Sans CJK JP",sans-serif';x.fillStyle='#0c5e38';x.fillRect(0,0,1024,480);x.textBaseline='middle';
  [['北口','NORTH GATE'],['西口','WEST GATE'],['南口','SOUTH GATE']].forEach(([a,b],i)=>{const y=i*160;x.strokeStyle='#e8ece6';x.lineWidth=6;x.strokeRect(9,y+9,1006,142);x.fillStyle='#eef1ea';x.textAlign='left';x.font='900 92px '+F;x.fillText('避難路　'+a,48,y+84);x.textAlign='right';x.font='700 30px '+F;x.fillText('EVACUATION',976,y+56);x.fillText(b,976,y+104);});
  const R=mulberry32(31);for(let i=0;i<260;i++){x.fillStyle=`rgba(20,30,24,${R()*.16})`;x.fillRect(R()*1024,R()*480,1+R()*3,6+R()*50);}
  const o=[0,0],sg=new SgB(),beam=(...a)=>g.beam(...a);for(let c=0;c<3;c++){const Q=M31R[c],n=[-Q.dx,-Q.dz],t=[n[1],-n[0]];m31At(c,276.6,0,o);g.at([o[0],0,o[1]],t,n);sg.at([o[0],0,o[1]],t,n);
    for(const k of [-1,1]){const q=(a,b)=>k<0?[-b,-a]:[a,b],[p0,p1]=q(w-.2,w+.5),[h0,h1]=q(w+.1,w+7.9);g.box(p0,0,-.5,p1,7.9,.5,3);g.pan((p0+p1)/2,1.1,.515,.64,1.9,SGA.yb,1);g.box(p0-.12,0,-.62,p1+.12,.22,.62,14);
      g.box(h0,.16,.58,h1,3.95,.66,12);for(let i=0;i<=6;i++){const u=h0+(h1-h0)*i/6;g.box(u-.06,.16,.66,u+.06,3.95,.76,3);}g.box(h0,3.85,.56,h1,4.02,.80,3);g.box(h0,.10,.56,h1,.26,.80,3);for(let i=0;i<6;i++){const u=h0+(h1-h0)*(i+.5)/6;g.pan(u,1.02,.775,(h1-h0)/6-.12,.42,SGA.yb,1);}
      g.cyl((p0+p1)/2,0,7.9,8.2,.15,.12,8,11,1);}
    g.box(-w-.5,6.0,-.42,w+.5,6.22,.42,3);g.box(-w-.5,7.68,-.42,w+.5,7.9,.42,3);for(const z of [-.34,.34])for(let i=0;i<10;i++){const a=-w+w*2*i/10,b=-w+w*2*(i+1)/10;beam([a,i&1?7.7:6.2,z],[b,i&1?6.2:7.7,z],.05,3);}
    g.box(-w-7.9,0,.60,w+7.9,.035,.76,2);g.box(-5.1,6.18,.40,5.1,7.72,.47,2);sg.pan(0,6.95,.485,10,1.5,[.002,(c*160+2)/480,.998,(c*160+158)/480],1);}
  const m=shade(new THREE.Mesh(g.geo(),SGM),true,true);worldGroup.add(m);const T=new THREE.Texture(cv_);T.flipY=false;T.encoding=THREE.sRGBEncoding;T.anisotropy=8;T.minFilter=THREE.LinearMipmapLinearFilter;T.needsUpdate=true;const b=shade(new THREE.Mesh(sg.geo(),mkMat({map:T,roughness:.55})),false,true);worldGroup.add(b);}
// ---- 街の外で待っているバス
function m31Bus(){const B=M31B;if(B.im&&B.im[0].parent===scene)return;B.im=[];const o=[0,0],M=new THREE.Matrix4(),q=new THREE.Quaternion(),p=new V3(),s=new V3(1,1,1),up=new V3(0,1,0);const c=REALP.car('bus',0,1),m=new THREE.InstancedMesh(c.geo,c.mat,9);let n=0;for(let k=0;k<3;k++)for(let i=0;i<3;i++){m31At(k,M31C.BUS+6+i*13.5,i===1?-5.2:5.2,o);q.setFromAxisAngle(up,m31Yaw(k));p.set(o[0],c.he[1]+.02,o[1]);m.setMatrixAt(n++,M.compose(p,q,s));}
  m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(27).fill(1),3);m.frustumCulled=false;m.matrixAutoUpdate=false;m.receiveShadow=true;m.name='mukae';m.raycast=()=>{};scene.add(m);B.im.push(m);B.go=[0,0,0];}
// 全員が乗った列のバスは、山の方へ走り出す（場所は、列の進みから決める）
function m31BusGo(){const B=M31B,v=SK.v,m=B.im&&B.im[0];if(!m)return;let ch=0;for(let c=0;c<3;c++){const K=v.c[c],t=K.st===4?Math.max(0,(K.s-M31C.BUS-64)/m31V(c,K)):0;if(!t&&!B.go[c]||t>75)continue;if(!B.go[c]){B.go[c]=1;if(t<2){m31At(c,M31C.BUS+10,0,_m31a);m26Snd('bashu',_m31a[0],1.5,_m31a[1],.8,34,1);}}const o=[0,0],F=m.instanceMatrix.array;for(let i=0;i<3;i++){const u=Math.max(0,t-(2-i)*2.6),d=u<12?u*u*.45:64.8+(u-12)*10.8;m31At(c,M31C.BUS+6+i*13.5+d,(i===1?-5.2:5.2)+(i===1?1.9:-1.9)*nuS(0,40,d),o);const k=(c*3+i)*16;F[k+12]=o[0];F[k+14]=o[1];}ch=1;}if(ch)m.instanceMatrix.needsUpdate=true;}
// ---- 音：大ぜいの足音、車輪つきかばん、しゃがんだ人のささやき、街の防災放送、走り出すバス（fp/nu/snd31.bin。作り方は asset/nushi/snd31.py）
async function m31SndLoad(){const B=M31B;if(B.sl||!AC)return;B.sl=1;nuSnd(()=>B.sl=0);try{const b=await fetch('fp/nu/snd31.bin').then(r=>{if(!r.ok)throw new Error('snd31');return r.arrayBuffer();});armUnpack(b,(k,q,L)=>{SFX.buf['a_'+k]=q;SFX.off['a_'+k]=0;if(L)ARM.lp[k]=L;});}catch(e){console.warn('避難の列の音',e);}}
const _m31p=new V3();
function m31Snd(dt){const B=M31B,c=VR.on?camera.position:P.pos,S=B.S||(B.S=[0,1,2].map(()=>({w:0,r:1,c:0,x:0,z:0,g:0,gx:0,gz:0})));if((B.fr&3)===0)for(let k=0;k<3;k++){const q=S[k];let w=0,v=0,u=0,m=1e9,gm=1e9;q.g=0;for(const a of B.Q[k]){if(a.hide)continue;const X=a.x-c.x,Z=a.z-c.z,d2=X*X+Z*Z+2;if(d2>6400)continue;const g=1/(1+d2/42),s=Math.min(1,a.v/1.1);w+=g*s;v+=g*a.v;u+=g*a.cr*(a.dk||a.bt>0?1:0);if(d2<m){m=d2;q.x=a.x;q.z=a.z;}if(a.bits&3072&&a.v>.3&&d2<gm){gm=d2;q.g=Math.min(1,a.v/1.3);q.gx=a.x;q.gz=a.z;}}q.w=w;q.r=w>.01?v/w:1;q.c=u;}
  for(let k=0;k<3;k++){const q=S[k];if(q.w>.06)aLoop('m31h'+k,'nu_hitoL',Math.min(.85,.13*Math.pow(q.w,.75)),clamp(.80+.20*q.r/1.7,.8,1.25),_m31p.set(q.x,.3,q.z),11);if(q.c>.06)aLoop('m31s'+k,'nu_sasaL',Math.min(.6,.11*Math.pow(q.c,.8)),1,_m31p.set(q.x,.9,q.z),9);if(q.g)aLoop('m31g'+k,'nu_garaL',.30*q.g,.75+.3*q.g,_m31p.set(q.gx,.2,q.gz),4);}
  // 街の防災放送：始まりと、途中にもう 1 回。最後の文だけ、字も出す
  const T=SK.T;for(const [b,t] of [[1,.5],[2,205]])if(!(B.ho&b)&&T>=t){B.ho|=b;if(T<t+3)m26Snd('hoso',P.pos.x+46,16,P.pos.z-40,.62,74,1);}}
SKD[31]={L:M31L,gm:{'2_1':'- e','3_0':'pt e','4_0':'- P','10_1':'go P','15_1':'- e','16_1':'- e'},wave:[0,1,2],
 cnt(){return ['街を出た人',this.out()+'/'+M31C.N*3];},
 out(){let n=0;const v=SK.v;if(v.c)for(let c=0;c<3;c++)for(const q of M31B.Q[c])if(v.c[c].s-q.r>M31C.EX)n++;return n;},
 pre(){smLoad();},wait:()=>!!(SM.ld&&!SM.ok&&!SM.bad),
 st:()=>({c:[0,1,2].map(c=>({s:M31C.S0,st:0,h:M31C.HOLD[Math.min(diffIdx,4)],b:0,w:0,sb:0})),g:[],gi:0,f:0,ok:0,no:0,x:[0,0,0]}),
 on(){const S=SK,B=M31B;S.v=this.st();Object.assign(M26,{on:true,D:this,ph:3,t:0,k:0,q:0,say:0,s0:0,ride:0,ev:[],heli:null,tr:[],je:0});smLoad();m31Crowd();m31Place();B.up=0;B.ho=0;B.S=null;P.pos.set(10,0,13);P.vel.set(0,0,0);P.yaw=Math.PI;P.pitch=0;},
 off(){m26Off();smHide();smStop();const B=M31B;if(B.im)for(const m of B.im)scene.remove(m);B.im=null;SKT.L=[];B.Q=[[],[],[]];B.A=[];},
 go(ph){const S=SK,v=S.v;S.k=0;if(ph===1&&v.f&1)skSay(3);if(ph===2)skSay(9,{cut:1});},
 // 虫：時間と、列の進みで出す
 waves(dt){const S=SK,v=S.v,C=M31C,f=(b,t,g)=>{if(!(v.f&b)&&t){v.f|=b;g();}};if(S.end)return;m31Groups(dt);m31Cols(dt);
  if(!(v.f&2048)&&S.T>14.8){v.f|=2048;if(S.T<20)skTell('B','お戻りになれる日は、こちらから、お知らせします。');}
  f(4,S.T>6,()=>m31Group(0,[['ant',9],['acid',1]],1,1));f(8,S.T>15,()=>m31Group(1,[['ant',8]],-1,1));f(16,S.T>32,()=>m31Group(2,[['ant',8]],1,1));
  f(64,S.T>20.5,()=>skSay(0));
  if(!(v.f&128)&&skQuiet())for(let c=0;c<3;c++){const K=v.c[c];if(K.st!==1||K.w<2.5)continue;m31At(c,K.s-4,0,_m31a);let d=1e9;for(const t of M26.men)if(t===P||t===RP)d=Math.min(d,Math.hypot(t.pos.x-_m31a[0],t.pos.z-_m31a[1]));if(d<58){v.f|=128;skSay(2);break;}}
  if(S.ph===0&&(v.f&1&&!v.g.some(g=>g.c===0)&&v.c[0].st===0||S.T>100||v.ok+v.no>0))skGo(1);
  // どの列も、出口で 1 回は待ちぶせに合う
  for(let c=0;c<3;c++){const K=v.c[c],g=v.g.find(g=>g.c===c);if(v.x[c]||S.T<60)continue;if(g&&K.st===3){v.x[c]=1;m31Group(c,[['ant',4],['acid',1]],c&1?1:-1);}else if(!g&&K.st===0&&(c===0?S.ph>0:K.s>90)){v.x[c]=1;v.f|=32;m31Group(c,c===0?[['ant',8],['acid',2],['beetle',1]]:[['ant',9],['acid',2]],c&1?-1:1);}}
  if(S.ph>0)v.f|=32;
  if(S.ph<2&&v.ok+v.no===2&&v.no<2&&(v.q2=(v.q2||0)+dt)>3.2){const c=[0,1,2].find(c=>v.c[c].st<4);if(c!==undefined){skGo(2);m31Group(c,[['ant',10],['acid',3],['beetle',2]],1);}}
  if(v.no>=2&&!v.fin){v.fin=1;S.ev.push([6,()=>{if(SK.D&&G.state==='playing')endGame(false);}]);}
  if(v.ok+v.no>=3&&!v.fin){let n=0;for(let c=0;c<3;c++)if(v.c[c].st===4&&v.c[c].s-C.N/3.6*C.ROW<C.EX-6)n++;if(!n){v.fin=1;if(v.ok>=3){skSay(4,{cut:2});S.ev.push([4,()=>skClose()]);}else{skSay(11,{cut:2});S.ev.push([5.5,()=>skClose()]);}}}
  if(NET.host){if((v.sn=(v.sn||0)-dt)<=0||v.cd){v.sn=1;v.cd=0;hostEv('sk','c',v.c.map(K=>[Math.round(K.s*10)/10,K.st,Math.round(K.h*10)/10,K.b,K.sb|0]),v.ok,v.no,v.g.filter(g=>g.md===1).map(g=>[g.c,m31Mine(g).length]),v.f&255,(q=>q?q.c:-1)(v.g.find(g=>g.dr&&g.md!==3&&v.c[g.c].st===0)));}}v.cd=0;},
 hit(e){if(e.run===m31Run)m31Wake(e,9,.55);},
 noRk(p){const v=SK.v;for(let c=0;c<3;c++){const K=v.c[c];if(K.st===4&&K.s>M31C.EX+40)continue;const s=m31S(c,p.x,p.z);if(s>K.s-46&&s<K.s+34&&Math.abs(m31Lt(c,p.x,p.z))<20)return true;}return false;},
 // 列のそばの爆発：人がしゃがんで、がまんが減る
 boom(p,R){const v=SK.v;let b=-1;for(let c=0;c<3;c++){const K=v.c[c];if(K.st===4)continue;for(let s=K.s;s>K.s-30;s-=6){m31At(c,s,0,_m31a);if(Math.hypot(p.x-_m31a[0],p.z-_m31a[1])<R+7){b=c;break;}}}if(b<0)return;const K=v.c[b];if(K.st===1)K.h-=2.5;for(const q of M31B.Q[b])if(Math.hypot(q.x-p.x,q.z-p.z)<26)q.bt=1.2+q.dl*1.6;if(!(v.bt>SK.T)){v.bt=SK.T+40;skSay(13,{cut:0});}},
 frame(dt){const S=SK,v=S.v,B=M31B,on=G.state==='playing'||G.state==='win';m26SndLoad();m31SndLoad();if(SM.ok&&!B.up&&smStart()){B.up=1;m31Bus();}
  if(dt>0&&on){if(NET.guest)this.pull(dt);else if(S.end||G.state==='win')for(let c=0;c<3;c++)if(v.c[c].st===4)v.c[c].s+=m31V(c,v.c[c])*dt;m31People(dt);m31Fx(dt);m31BusGo();m31Snd(dt);}
  if(B.up)smDraw(B.A,on?dt:0);if(G.state==='playing'){this.goal();this.tags();}else SKT.L=[];},
 pull(dt){const v=SK.v,C=M31C;for(let c=0;c<3;c++){const K=v.c[c];K.w+=dt;const V=K.st===0||K.st===4?m31V(c,K):K.st===2||K.st===5&&K.s>K.sb?-C.VB:0;K.s+=V*dt;if(K.st===1)K.h=Math.max(0,K.h-dt*.5);if(K.e){const m=K.e*Math.min(1,dt*1.5);K.s+=m;K.e-=m;}}},
 goal(){const S=SK,v=S.v,C=M31C,o=[0,0];let g=null,b=-1;if(!S.end&&!v.fin){let m=1e9;for(let c=0;c<3;c++){const K=v.c[c];if(K.st===1&&K.h<m){m=K.h;b=c;}}if(b>=0){m31At(b,v.c[b].s+1,0,o);g=[o[0],o[1],M31R[b].n+'の列を助けろ'];}
   else if(S.ph===0&&v.f&64){const c=NET.guest?v.w0:(q=>q?q.c:-1)(v.g.find(g=>g.dr&&g.md!==3&&v.c[g.c].st===0));if(c>=0&&v.c[c]){b=c;m31At(c,v.c[c].s+1,0,o);g=[o[0],o[1],M31R[c].n+'の列を守れ'];}}
   else if(S.ph>0){m=1e9;const W=NET.guest?v.w1||[]:v.g.filter(g=>g.md<2).map(g=>[g.c,1]);for(const [c] of W){const K=v.c[c],t=(C.EX-K.s)/C.V[c]+(K.st>1?20:0);if(K.st<4&&t<m){m=t;b=c;}}if(b>=0){m31At(b,C.EX-24,0,o);g=[o[0],o[1],M31R[b].n+'の出口へ先に回れ'];}
    else{m=-1;for(let c=0;c<3;c++)if(v.c[c].st<4&&v.c[c].s>m){m=v.c[c].s;b=c;}if(b>=0){m31At(b,v.c[b].s+2,0,o);g=[o[0],o[1],M31R[b].n+'の列に付け'];}}}}
  M31B.gc=g?b:-1;if(!g){if(M26.goal)skGoal(null);return;}if(!M26.goal)skGoal(0,0,'');Object.assign(M26.goal,{x:g[0],z:g[1],k:g[2],y:0});},
 // 名前の札は、狙いの印にも、目じるしの三角にも重ねない（目じるしの列の札は、三角の上。ほかは、地平線のすぐ上）
 tags(){const S=SK,v=S.v,L=SKT.L,o=[0,0],H=M31C.HOLD[Math.min(diffIdx,4)],c_=camera.position,px=VR.on?0:2/innerHeight/camera.projectionMatrix.elements[5],gc=M31B.gc,G_=M26.goal;let n=0,gx=9;if(!VR.on&&G_&&G_.k){_mg.set(G_.x,2,G_.z).project(camera);if(_mg.z<1)gx=_mg.x;}const put=(x,y,z,t,q,hot,g)=>{const a=L[n]||(L[n]={}),d=Math.hypot(x-c_.x,z-c_.z);let k=14,A=1;n++;if(!VR.on){_mg.set(x,2,z).project(camera);const near=_mg.z<1&&Math.abs(_mg.x-gx)*innerWidth<250;if(g)k=66;else if(near){if(hot)k=112;else A=0;}}a.x=x;a.y=Math.max(y,c_.y+d*(VR.on?.065:k*px));a.z=z;a.t=t;a.v=q;a.hot=hot;a.a=1;if(!VR.on){_mg.set(x,a.y,z).project(camera);const e=MOB?innerWidth>innerHeight?.40:.62:.80;a.a=_mg.z>1?0:A*(1-nuS(e,e+.14,Math.abs(_mg.x)));}};
  if(!S.end)for(let c=0;c<3;c++){const K=v.c[c];if(K.st===4||K.st===5)continue;m31At(c,K.s-2,0,o);const g=c===gc;put(o[0],3.6,o[1],K.st===1?(g?'引き返すまで':M31R[c].n+'の列　囲まれた'):g&&K.st===2?'引き返しています':M31R[c].n+'の列'+(K.st===2?'　引き返す':K.st===3?'　待機':''),K.st===1?K.h/H:-1,K.st===1,g);}
  if(!S.end&&S.ph>0){const W=NET.guest?v.w1||[]:v.g.filter(g=>g.md===1).map(g=>[g.c,m31Mine(g).length]);for(const [c,k] of W){m31At(c,M31C.EX-12,0,o);put(o[0],6,o[1],M31R[c].n+'の出口　虫'+k,-1,0,c===gc);}}L.length=n;},
 save(){const v=JSON.parse(JSON.stringify(SK.v));for(const K of v.c)K.s=Math.round(K.s*10)/10;delete v.sn;return {v,ru:enemies.filter(e=>!e.dead).map(e=>e.run===m31Run?[e.g31,e.s31]:null)};},
 load(R,nt){const S=SK,d=this.st();S.v=Object.assign(d,S.v);const v=S.v;if(!Array.isArray(v.c)||v.c.length!==3)v.c=this.st().c;if(!Array.isArray(v.g))v.g=[];if(!M31B.Q[0].length)m31Crowd();m31Place();const L=Array.isArray(R.ru)?R.ru:[];let i=0;if(!NET.guest)for(const e of enemies)if(!e.dead){const q=L[i++];if(Array.isArray(q)){const g=m31G(q[0]|0);if(g)m31Set(e,g,q[1]|0);}}},
 ev(k,a){const v=SK.v;if(k==='c'&&Array.isArray(a[0])){let far=0;a[0].forEach((q,c)=>{const K=v.c[c];if(!K)return;const d=q[0]-K.s;if(Math.abs(d)>14){K.s=q[0];K.e=0;if(Math.abs(d)>40)far=1;}else K.e=d;if(K.st!==q[1])K.w=0;K.st=q[1];K.h=q[2];K.b=q[3];K.sb=q[4];});if(far&&M31B.Q[0].length)m31Place();v.ok=a[1]|0;v.no=a[2]|0;v.w1=a[3]||[];v.f=a[4]|0;v.w0=a[5];}},
 bgm(){const S=SK,v=S.v;if(S.T<12||v.fin)return 'silence';return S.ph===2?'battle':v.c.some(K=>K.st===1)||v.g.some(g=>g.md===2)?'crisis':'silence';},
 drop:.5,
 chat:k=>!!M28K[k]};
