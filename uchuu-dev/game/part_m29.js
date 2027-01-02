// ================= 作戦 29「灯りの下」：森に腰を下ろした山の主のまわりに、測定器を三つ置く =================
// 撃つ作戦ではない。山の主の体の灯りを、虫が村の灯りと間違えて、列になって歩いてくる。こちらは灯りを消して、その間を横切る
// 流れ（SK.ph）：0 近づく（一つめ：右の後ろ足のそば）→ 1 二つめ（脇腹。灯りのすぐ下）→ 2 三つめ（前足とあごの間）→ 3 離れる
// 食事（v.m：始まってからの秒。0 はしていない）：灯りが全部消える → 虫も、その場で止まる → 息を吸う → 首をのばして、地面ごと食べる → のみこむ → 灯りが一つずつもどって、残った虫がまた歩き出す。1 回目は二つめを置いたあと、2 回目は三つめを置いたすぐあと
// 気づかれ方：近づきすぎると、その虫が立ち止まってこちらを向く（e.no がたまる）。止まるか離れれば、また歩き出す。たまりきるか、撃つと、向かってくる。灯りが消えている間は、動く物に気づきやすい
// 音：爆発の音がすると、近くの虫は、しばらくそちらへ曲がる（列をあけるのに使える）。撃つと、近くの虫はこちらへ来る
// 場所は、山の主の体の座標 [前 F, 横 R]（m29W で世界の場所になる）。S 山の主の場所と向き、D 測定器、G 虫が集まる所、GR その広さ、BR 一口で食べる広さ、P 始まり、E 戻る所、V 虫の歩く速さ、L 虫の列の道（はじめの点から G まで）
const M29C={S:[110,-110,.5],D:[[-68,-60],[-2,-52],[110,-47]],G:[176,0],GR:15,BR:22,P:[-96,-14],E:[-8,86],V:3.1,NEED:5,
 L:[[[-262,-104],[-190,-86],[-120,-66],[-54,-58],0,[18,-142],[74,-122],[114,-111],[142,-84],[162,-42]],[[-250,-196],[-170,-182],[-90,-166],0,[-84,-118],[-40,-112],[2,-108],[42,-106],[82,-102],[114,-92],[138,-64],[158,-32]],[[70,284],[86,210],[118,140],[156,92]],[[284,14],[244,34]],[[284,-134],[252,-54],[226,10]]]}; // L の 0 より後ろは、体の座標
const M29L=[];/*M29L*/
const M29B={P:null,men:[{t:null,v:0,x:0,z:0},{t:null,v:0,x:0,z:0}],dark:0},_m29=[0,null,0,0];
const m29W=(F,R)=>{const [x,z,y]=M29C.S,s=Math.sin(y),c=Math.cos(y);return [x+F*s+R*c,z+F*c-R*s];};
const m29F=(x,z)=>{const [X,Z,y]=M29C.S,s=Math.sin(y),c=Math.cos(y),a=x-X,b=z-Z;return [a*s+b*c,a*c-b*s];};
// ---- 虫の列の道：点をなめらかにつないで、2m おきに並べる。最後は、集まる所のまん中
function m29Path(){if(M29B.P)return M29B.P;const G=m29W(...M29C.G);return M29B.P=M29C.L.map(L=>{const h=L.indexOf(0),Q=[...(h<0?L:L.slice(0,h).concat(L.slice(h+1).map(q=>m29W(...q)))),G],n=Q.length,at=i=>Q[Math.max(0,Math.min(n-1,i))],R=[];let px=Q[0][0],pz=Q[0][1];R.push([px,pz]);
  for(let i=0;i<n-1;i++){const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2);for(let k=1;k<=60;k++){const t=k/60,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t),x=f(0),z=f(1);if(Math.hypot(x-px,z-pz)>=2){R.push([x,z]);px=x;pz=z;}}}return R;});}
// ---- 列を歩く虫。e.ln 道の番号、e.li 道の始まりからの長さ（2m の番号。e.s は虫の大きさなので使わない）、e.no 気づきかけ（1 で気づく）、e.lu 音のした所と残りの秒、e.gx・e.gz 集まる所での自分の場所
function m29Run(e,dt){const C=M29C,B=M29B,x=e.pos.x,z=e.pos.z,R=B.P[e.ln];let want=0,face=null,dx=0,dz=0,t=null,d=1e9;
  for(const q of B.men)if(q.t){const a=Math.hypot(q.x-x,q.z-z);if(a<d){d=a;t=q;}}
  const r=!t?0:t.v>11?25:B.dark?(t.v>1.6?18:2.5):t.v>1.6?12:6.5;e.no=clamp(e.no+(d<r?dt*(.5+1.2*(1-d/r)):-dt*.4),0,1);
  if(e.no>=1){m29Wake(e,1);_m29[0]=0;_m29[1]=Math.atan2(t.x-x,t.z-z);_m29[2]=0;_m29[3]=1;return _m29;}
  if(e.no>.26){if(!e.nh){e.nh=1;cry(e,false,1);B.near=1;}face=Math.atan2(t.x-x,t.z-z);} // 立ち止まって、こちらを向く
  else{if(e.nh&&e.no<.1)e.nh=0;
   if(!B.dark&&!e.nh){let tx,tz;
    if(e.lu){if((e.lu[2]-=dt)<=0)m29Back(e);else{tx=e.lu[0];tz=e.lu[1];}}
    if(!e.lu){if(e.li<R.length-9){while(e.li<R.length-9&&Math.hypot(R[Math.min(R.length-1,e.li+4)][0]+e.ox-x,R[Math.min(R.length-1,e.li+4)][1]+e.oz-z)<6.5)e.li++;const q=R[Math.min(R.length-1,e.li+4)];tx=q[0]+e.ox;tz=q[1]+e.oz;}else{tx=e.gx;tz=e.gz;}}
    dx=tx-x;dz=tz-z;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
    if(l>2.4){want=C.V*e.wv;for(const n of M26.men){const a=x-n.pos.x,b=z-n.pos.z,h=Math.hypot(a,b);if(h<6&&h>.1){const k=(6-h)/6*1.3,s=a*dz-b*dx>0?1:-1;dx+=dz*s*k;dz-=dx*s*k*.4;}} // 人や岩は、横を通る
      if((e.ut+=dt)>2.4){if(Math.hypot(x-e.ux,z-e.uz)<2.2){if(++e.un>2&&!e.lu)e.li=Math.min(R.length-9,e.li+5);e.ox+=rand(-3,3);e.oz+=rand(-3,3);}else{e.un=0;e.ox*=.7;e.oz*=.7;}e.ut=0;e.ux=x;e.uz=z;}
      const m=Math.hypot(dx,dz)||1;dx/=m;dz/=m;}
    else{const g=B.G;face=e.lu?e.fa:Math.atan2(g[0]-B.mo[0],g[1]-B.mo[1])+Math.PI+e.fa*.35;if((e.ft-=dt)<0){e.ft=rand(2,6);e.fa=rand(-1.6,1.6);if(!e.lu&&RND$()<.4){const a=rand(0,6.283),h=Math.sqrt(RND$())*C.GR;e.gx=g[0]+Math.sin(a)*h;e.gz=g[1]+Math.cos(a)*h;}}}}} // 集まった虫は、あごの前で、灯りを見上げている
  if(!want){const k=Math.max(0,1-dt*7);e.vel.x*=k;e.vel.z*=k;}
  _m29[0]=want;_m29[1]=face;_m29[2]=dx;_m29[3]=dz;return _m29;}
function m29Set(e,ln,s){const g=M29B.G,a=rand(0,6.283),h=Math.sqrt(RND$())*M29C.GR;Object.assign(e,{aggro:false,alertT:0,run:m29Run,ln,li:s,no:0,nh:0,lu:null,ox:rand(-.9,.9),oz:rand(-.9,.9),wv:rand(.96,1.04),gx:g[0]+Math.sin(a)*h,gz:g[1]+Math.cos(a)*h,ft:rand(0,4),fa:rand(-1,1),ut:0,ux:e.pos.x,uz:e.pos.z,un:0,wt:0});return e;}
function m29One(ln,s,type){const R=M29B.P[ln],i=clamp(Math.round(s),0,R.length-2),q=R[i],n=R[i+1],e=spawnEnemy(type||(k=>k<.80?'ant':k<.90?'acid':'beetle')(RND$()),clamp(q[0],-286,286),clamp(q[1],-286,286));e.yaw=Math.atan2(n[0]-q[0],n[1]-q[1]);return m29Set(e,ln,i);}
// 列にもどる：いちばん近い所から
function m29Back(e){const R=M29B.P[e.ln];let b=0,m=1e9;for(let i=0;i<R.length;i+=2){const d=Math.hypot(R[i][0]-e.pos.x,R[i][1]-e.pos.z);if(d<m){m=d;b=i;}}e.lu=null;e.li=Math.min(R.length-9,b+3);}
// 気づいた：向かってくる。すぐそばの虫にも伝わる
function m29Wake(e,by){if(!e.run)return;e.run=null;e.wt=0;aggroOn(e);const v=SK.v;v.w=(v.w|0)+1;for(const q of enemies)if(q.run&&!q.dead&&Math.hypot(q.pos.x-e.pos.x,q.pos.z-e.pos.z)<9)q.no=Math.min(.98,q.no+.42);if(by)M29B.seen=1;}
// 音：撃つと、46m までの虫が気づき、95m までの虫がそちらへ曲がる。爆発は、95m までの虫が曲がるだけ
function m29Noise(x,z,near,far){if(NET.guest||!M29B.P)return;let n=0;for(const e of enemies){if(e.dead||!e.run)continue;const d=Math.hypot(e.pos.x-x,e.pos.z-z);if(d<near*(e.lu?.7:1))m29Wake(e,1);else if(d<far){const a=rand(0,6.283),h=rand(1,8);e.lu=[x+Math.sin(a)*h,z+Math.cos(a)*h,rand(10,16)];e.ft=0;n++;}}if(n>2)M29B.lure=1;}
// ---- 列の続き：道の始まりから、かたまりで出す。v.sp[道]=[次の 1 匹までの長さ, かたまりの残り]
const m29Gap=()=>[50,45,41,37,34][Math.min(diffIdx,4)],m29Gn=ln=>ln<2?4+(RND$()*4|0):2+(RND$()*2|0);
function m29Feed(dt){const v=SK.v,C=M29C,ph=SK.ph,on=[ph<2||ph===3,ph>0&&ph<3,1,ph<3,ph<3];if(M29B.dark)return;let al=0;for(const e of enemies)if(!e.dead)al++;const cap=Math.min(ALIVE_CAP,MOB?70:92);
  for(let i=0;i<C.L.length;i++){const q=v.sp[i]||(v.sp[i]=[rand(0,20),0]);if((q[0]-=C.V*dt)>0)continue;if(!on[i]||al>=cap){q[0]=6;continue;}if(q[1]<=0)q[1]=m29Gn(i);m29One(i,0);al++;q[1]--;q[0]=q[1]>0?rand(5.2,6.6):m29Gap()*rand(.92,1.12)*(i>1?1.6:1);}}
// 始まりの列：道の a から b（m）まで、同じかたまりで並べておく
function m29Fill(ln,a,b){let s=b,n=m29Gn(ln);while(s>a){m29One(ln,s/2);s-=--n>0?rand(5.2,6.6):(n=m29Gn(ln),m29Gap()*rand(.92,1.12)*(ln>1?1.6:1));}}
// ---- 音（fp/nu/snd29.bin）：虫のざわめき、息を吸う音、かみつく音、のみこむ音、測定器の合図。作り方は asset/nushi/snd29.py
async function m29SndLoad(){if(M29B.ld||!AC)return;M29B.ld=1;nuSnd(()=>M29B.ld=0);try{const b=await fetch('fp/nu/snd29.bin').then(r=>{if(!r.ok)throw new Error('snd29');return r.arrayBuffer();});armUnpack(b,(k,q,L)=>{SFX.buf['a_'+k]=q;SFX.off['a_'+k]=0;if(L)ARM.lp[k]=L;});}catch(e){console.warn('灯りの下の音',e);}}
// 虫のざわめき：近くを歩いている虫の数で大きくなる。灯りが消えると、いっせいに止まる
function m29Buzz(dt){const B=M29B,c=camera.position;let w=0,sx=0,sz=0;for(const e of enemies)if(!e.dead&&!e.def.fly&&Math.abs(e.vel.x)+Math.abs(e.vel.z)>1){const d=Math.hypot(e.pos.x-c.x,e.pos.z-c.z),k=1/(1+d*d/900);w+=k;sx+=e.pos.x*k;sz+=e.pos.z*k;}
  B.bz=(B.bz||0)+((w>0?Math.min(1,w*.17):0)-(B.bz||0))*Math.min(1,dt*(B.dark?7:2));if(B.bz<.015)return;if(w>0){B.bx=sx/w;B.bzz=sz/w;}aLoop('m29','nu_zawaL',B.bz*.8,1,new V3(B.bx,1,B.bzz),34);}
// ---- 体の形：眠った姿の、地面に近い所（高さ 7m まで）を上から見た地図。人も虫も車両も、体の中へは入れない。d は、いちばん近い体のふちまでの長さ（中は負）
const M29M={N:172,c:2,d:null};
function m29Mask(o){const N=M29M.N,c=M29M.c,g=o.lod[3].attributes,I=o.lod[3].index.array,p=g.position.array,q=g.nI.array,w=g.nW.array,V=new Float32Array(p.length),t=new V3(),K=new Uint8Array(N*N),H=N*c/2;
  for(let i=0;i<p.length/3;i++){nfxSkin(o,p[i*3],p[i*3+1],p[i*3+2],q,w,i*4,t);const [F,R]=m29F(t.x,t.z);V[i*3]=R+H;V[i*3+1]=t.y-groundY(t.x,t.z);V[i*3+2]=F+H-20;}
  for(let k=0;k<I.length;k+=3){const a=I[k]*3,b=I[k+1]*3,e=I[k+2]*3;if(Math.min(V[a+1],V[b+1],V[e+1])>7)continue;const L=Math.max(Math.hypot(V[a]-V[b],V[a+2]-V[b+2],V[a+1]-V[b+1]),Math.hypot(V[a]-V[e],V[a+2]-V[e+2],V[a+1]-V[e+1])),n=Math.max(1,Math.ceil(L/1.6));
    for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const u=i/n,s=j/n,r=1-u-s;if(V[a+1]*r+V[b+1]*u+V[e+1]*s>7)continue;const x=(V[a]*r+V[b]*u+V[e]*s)/c|0,z=(V[a+2]*r+V[b+2]*u+V[e+2]*s)/c|0;if(x>=0&&z>=0&&x<N&&z<N)K[z*N+x]=1;}}
  // 外側から塗って、とどかない所は体の中
  const S=[0];K[0]=2;while(S.length){const i=S.pop(),x=i%N,z=i/N|0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Z=z+b;if(X>=0&&Z>=0&&X<N&&Z<N&&!K[Z*N+X]){K[Z*N+X]=2;S.push(Z*N+X);}}}
  // ふちまでの長さ（2 回のなぞりで、だいたいの長さ）
  const ds=A=>{const D=new Float32Array(N*N);for(let i=0;i<N*N;i++)D[i]=A(K[i])?0:1e4;const f=(i,j,l)=>{if(D[j]+l<D[i])D[i]=D[j]+l;};for(let z=1;z<N-1;z++)for(let x=1;x<N-1;x++){const i=z*N+x;f(i,i-1,1);f(i,i-N,1);f(i,i-N-1,1.414);f(i,i-N+1,1.414);}for(let z=N-2;z>0;z--)for(let x=N-2;x>0;x--){const i=z*N+x;f(i,i+1,1);f(i,i+N,1);f(i,i+N+1,1.414);f(i,i+N-1,1.414);}return D;};
  const O=ds(k=>k!==2),J=ds(k=>k===2),D=M29M.d=new Float32Array(N*N);for(let i=0;i<N*N;i++)D[i]=(K[i]===2?O[i]-.5:.5-J[i])*c;}
function m29D(F,R){const N=M29M.N,c=M29M.c,D=M29M.d,x=(R+N*c/2)/c-.5,z=(F-20+N*c/2)/c-.5;if(!D||!(x>1&&z>1&&x<N-3&&z<N-3))return 99;const i=x|0,j=z|0,u=x-i,v=z-j,k=j*N+i;return (D[k]*(1-u)+D[k+1]*u)*(1-v)+(D[k+N]*(1-u)+D[k+N+1]*u)*v;}
function m29Push(p,r){const [F,R]=m29F(p.x,p.z),d=m29D(F,R);if(d>=r)return;let a=m29D(F+1,R)-m29D(F-1,R),b=m29D(F,R+1)-m29D(F,R-1);const l=Math.hypot(a,b);if(l<.01)return;a/=l;b/=l;const k=Math.min(3,r-d),q=m29W(F+a*k,R+b*k);p.x=q[0];p.z=q[1];}
// ---- 用意：体の下と、見通しと、虫の道の木をどける
function m29Trees(){const C=M29C,[sx,sz]=C.P,m=m29W(10,-40),G=M29B.G;for(const k in BK){if(!/^(conifer|broad|cherry|pine|zelkova|treeS)$/.test(k))continue;for(const t of BK[k].items){if(!t.alive)continue;const [F,R]=m29F(t.x,t.z);
    let cut=F<150&&F>-120&&Math.abs(R)<74||F>70&&F<172&&R<0&&R>-100||Math.hypot(t.x-G[0],t.z-G[1])<34||C.D.some(q=>Math.hypot(F-q[0],R-q[1])<13)||Math.hypot(t.x-sx,t.z-sz)<6||Math.hypot(t.x-C.E[0],t.z-C.E[1])<9;
    if(!cut){const a=m[0]-sx,b=m[1]-sz,l=a*a+b*b,u=((t.x-sx)*a+(t.z-sz)*b)/l;if(u>0&&u<1){const w=5+u*46,h=Math.abs((t.x-sx)*b-(t.z-sz)*a)/Math.sqrt(l);cut=h<w;if(cut&&h>w*.45&&((Math.imul(t.x*10|0,73856093)^Math.imul(t.z*10|0,19349663))>>>0)%5===0)cut=false;}}
    if(cut)breakBk(t,null);}}
  for(const R of M29B.P)for(let i=0;i<R.length;i+=2)bkNear(R[i][0],R[i][1],2.6,it=>breakBk(it,null));}
// ---- 測定器：三脚の上の小さな箱と、緑の点めつ
function m29Dev(){const B=M29B,v=SK.v;if(!B.m){if(!v.n&&!(VR.warm>0))return;const Q=[],bx=(w,h,d,x,y,z,a,b)=>{const g=new THREE.BoxGeometry(w,h,d);if(a)g.rotateX(a);if(b)g.rotateY(b);g.translate(x,y,z);Q.push(g);};
    bx(.46,.30,.32,0,.86,0);bx(.50,.05,.36,0,1.03,0);bx(.14,.14,.10,0,.86,.20);bx(.025,.62,.025,.17,1.34,-.1);for(let i=0;i<3;i++){const a=i*2.0944;bx(.045,.86,.045,Math.sin(a)*.20,.38,Math.cos(a)*.20,-.42,a);}
    B.m=shade(new THREE.InstancedMesh(mergeGeos(Q),mkMat({color:0x4a4f45,roughness:.7}),3),true,true);B.m.frustumCulled=false;B.k=-1;scene.add(B.m);}
  const k=VR.warm>0?9:v.n;B.m.visible=k>0;if(k!==B.k){B.k=k;for(let i=0;i<3;i++){const q=m29W(...M29C.D[i]),s=i<k?1:0;B.m.setMatrixAt(i,_m27m.makeScale(s,s,s).setPosition(q[0],groundY(q[0],q[1])-.02,q[1]));}B.m.instanceMatrix.needsUpdate=true;}
  for(let i=0;i<3;i++){const l=B.led&&B.led[i],a=i<v.n&&((G.time+i*.4)%1.6)<.16?1.5:0;if(l&&l.a!==a){l.a=a;SKG.d=1;}}}
// ---- 体の灯りが、足もとの地面を照らす（部品は part_sk.js の SKG）。目が閉じると、いっしょに消える
function m29Pools(o){const E=o.h.eyes,L=[];E.forEach((e,i)=>{if(e[10])return;const g=o.lod[0].attributes,t=new V3(),q=new Uint8Array(e.slice(11,15)),w=new Uint8Array(e.slice(15,19));nfxSkin(o,e[0]+e[3]*2,e[1]+e[4]*2,e[2]+e[5]*2,q,w,0,t);const y=t.y-groundY(t.x,t.z),c=Math.cos(o.yaw),s=Math.sin(o.yaw),n=[e[3]*c+e[5]*s,e[5]*c-e[3]*s];if(y>34||y<1)return;const k=Math.max(3,y*.55+4),x=t.x+n[0]*k,z=t.z+n[1]*k;L.push([y,{x,y:groundY(x,z)+.10,z,s:-(5+y*.45),c:[1,.60,.27],a:.42/(1+y*.05),on:1,k:1,ei:i}]);});
  L.sort((a,b)=>a[0]-b[0]);SKG.L=L.slice(0,nfxLow()?46:80).map(q=>q[1]);M29B.led=M29C.D.map(q=>{const [x,z]=m29W(...q);return {x:x,y:groundY(x,z)+1.09,z,s:.32,c:[.25,1,.42],a:0,on:1,k:1};});SKG.L.push(...M29B.led);SKG.d=1;}
// ---- 食事。両方の画面で、同じ表のとおりに動く。[秒]：息を吸う、首を引く、のびる、かむ、のみこむ、灯りがもどる、終わり
const M29T={suu:1.75,bite:4.2,goku:8.2,on:11.2,end:15};
function m29Meal(net){const v=SK.v,o=M26.o,B=M29B;if(!o||v.m>0)return;v.m=1e-3;v.mc=(v.mc|0)+1;B.bt=B.sk=B.gk=0;if(!NET.guest&&!net)hostEv('sk','m',v.mc);
  // 食べる動き：首と胸を起こしながら口を開けて（のどの奥だけが光る）、体ごと前へ飛びこんで、地面の上で口を閉じる。wk 首を起こす、c0 胸の高さ、roar 首をそらす、lz 体を前へ、nk 首をのばす
  o.look=null;nuPlay(o,{wk:[[.9,0],[2.3,1],[10,1],[13.4,0]],c0:[[1,0],[3,.42],[3.4,.42],[4.25,.2],[5.3,.2],[7.8,.34],[9.6,.34],[13.4,0]],roar:[[1.2,0],[3,.95],[3.35,.95],[4.25,.1],[5.3,.06],[7.4,.45],[9.6,.4],[13.2,0]],jaw:[[1.8,0],[3.1,1],[3.9,1.1],[4.22,.03],[5.4,.03],[5.9,.2],[6.3,.05],[6.8,.16],[7.2,.04],[8,.04]],lz:[[1.4,0],[3.1,-10],[3.25,-10],[4.15,26],[5.3,26],[9.6,8],[13.2,0]],nk:[[1.4,0],[3.1,-5],[3.25,-5],[4.1,14],[5.3,14],[8.4,4],[12,0]]});
  const E=o.h.eyes;let a=1e9,b=-1e9;for(const e of E){a=Math.min(a,e[2]);b=Math.max(b,e[2]);}E.forEach((e,i)=>{if(e[10])o.blink[i].on=0;else{const u=(e[2]-a)/(b-a);o.evq=(o.evq||[]).concat([{t:.05+u*.55,f:()=>{o.blink[i].on=0;}},{t:M29T.on+nuH(i*5.3)*2.8,f:()=>{o.blink[i].on=1;}}]);}});}
function m29Eat(dt){const S=SK,v=S.v,o=M26.o,B=M29B,g=B.G;if(!(v.m>0)){B.dark=0;return;}const p=v.m;v.m+=dt;const t=v.m,at=q=>p<q&&t>=q;B.dark=t>.35&&t<M29T.on+1.2?1:0;const y=groundY(g[0],g[1]);
  o.gl=.42;o.cr[0]=1-(o.c0||0);o.cv[0]=0;o.look=t<3.3?{x:g[0],y:26,z:g[1]}:t<5.2?{x:g[0],y:16,z:g[1]}:t<9.6?{x:g[0],y:70,z:g[1]}:null;o.lookK=t<3.3?1.6:t<5.2?2.6:1;
  if(at(M29T.suu))m26Snd('suu',B.mo[0],14,B.mo[1],1,170,1);
  // 息を吸う間、草の葉と土が、口の方へ流れる
  if(t>M29T.suu+.1&&t<3.6&&(B.sk=(B.sk||0)-dt)<=0){B.sk=nfxLow()?.10:.05;const a=rand(0,6.283),r=rand(14,34),x=g[0]+Math.sin(a)*r,z=g[1]+Math.cos(a)*r,q=(t-M29T.suu)/1.6,k=rand(.5,.9)*q;nfxDust(x,groundY(x,z)+rand(.3,2),z,(B.mo[0]-x)*k,rand(3,8)*q,(B.mo[1]-z)*k,1.6,rand(4,7),rand(1,1.6),.7);if(Math.random()<.6)nfxClod(x,groundY(x,z)+.4,z,(B.mo[0]-x)*k*.8,rand(5,10),(B.mo[1]-z)*k*.8,rand(.08,.24));}
  if(at(M29T.bite))m29Bite(y);if(at(M29T.goku))m26Snd('goku',B.mo[0],40,B.mo[1],.9,150,1);
  // かんでいる間、口のはしから土がこぼれる
  if(t>5.3&&t<8.2&&(B.gk=(B.gk||0)-dt)<=0){B.gk=nfxLow()?.09:.05;const h=m27Head(),x=h.x+rand(-9,9),z=h.z+rand(-9,9);nfxClod(x,Math.max(6,h.y-8),z,rand(-2,2),rand(-1,2),rand(-2,2),rand(.12,.5));if(Math.random()<.4)nfxDust(x,Math.max(5,h.y-9),z,rand(-1,1),-3,rand(-1,1),1.4,rand(4,6),1.8,.6);}
  if(t>=M29T.end){v.m=0;v.mt=S.T;o.look=null;o.c0=o.nk=0;o.gl=1;}}
// 地面ごと、一口。中の虫は消える。中に人がいたら、はね飛ばされて大けがをする
function m29Bite(y){const C=M29C,B=M29B,[x,z]=B.G,o=M26.o,c=camera.position,d=Math.hypot(c.x-x,c.z-z),low=nfxLow(),q=clamp(1-d/300,0,1);m26Snd('gabu',x,6,z,1,230,1);G.shake=Math.max(G.shake,1.1*q*q);if(VR.on&&q>.1){vrBuzz('gun',.3+.7*q,260);vrBuzz('sup',.3+.7*q,260);}
  for(let i=0,n=low?24:44;i<n;i++){const a=i/n*6.283+rand(-.1,.1),s=Math.sin(a),k=Math.cos(a),v=rand(9,19);nfxDust(x+s*15,y+rand(.6,3),z+k*15,s*v,rand(2,8),k*v,rand(3,5),rand(12,19),rand(2.4,4.2),1.05);}
  for(let i=0,n=low?7:12;i<n;i++)nfxDust(x+rand(-9,9),y+rand(1,5),z+rand(-9,9),rand(-3,3),rand(9,17),rand(-3,3),5,rand(13,18),rand(3,4.6),1.05);
  for(let i=0,n=low?26:60;i<n;i++){const a=rand(0,6.283),v=rand(4,15);nfxClod(x+Math.sin(a)*13,y+1,z+Math.cos(a)*13,Math.sin(a)*v,rand(9,24),Math.cos(a)*v,rand(.2,.8));}
  nfxPrint(x,z,o.yaw,17);nfxCrush(x,z,17,1);bkNear(x,z,20,it=>breakBk(it,(it.x-x)*.4,5,(it.z-z)*.4));if(NUOP.wind!==undefined)NUOP.wind=1;
  let n=0;for(const e of enemies)if(!e.dead&&Math.hypot(e.pos.x-x,e.pos.z-z)<C.BR){e.gone26=1;n++;}if(!NET.guest)SK.v.e=(SK.v.e|0)+n;
  for(const t of NET.guest?[P]:[P,...npcs]){if(t===P?(P.downed||VEH.cur||P.invuln>0):!t.alive)continue;const a=t.pos.x-x,b=t.pos.z-z,l=Math.hypot(a,b)||1;if(l<C.BR){hurtTarget(t,(t.maxhp||100)*.55);knockTarget(t,new V3(a/l,0,b/l),24,11);}else if(l<C.BR+16)knockTarget(t,new V3(a/l,0,b/l),9,4);}}
SKD[29]={L:M29L,gm:{'1_0':'- e','3_1':'low n','4_0':'- n','6_0':'stop P','7_0':'stop P','8_1':'go','9_0':'pt e','10_0':'pt n','10_1':'stop P'},wave:[0,1,2,2],moon:1,calm:1,
 pre(){m26Pre();},wait:()=>M26.ld===1,
 cnt(){return ['測定器',(SK.v.n|0)+'/3'];},
 st:()=>({n:0,b:0,m:0,mc:0,mt:0,w:0,e:0,f:0,s:0,sp:[],wt:0,o:0}),
 on(){const S=SK,C=M29C,B=M29B;m29Path();B.G=m29W(...C.G);B.mo=m29W(150,0);B.dark=B.near=B.seen=B.lure=B.sg=0;B.f=NET.fireN|0;B.fr=RP?RP.fire|0:0;S.v=this.st();skGiant(this);m29Trees();if(M26.o)this.show();skDark(1);
  const [x,z]=C.P,q=m29W(0,-30),y0=Math.atan2(q[0]-x,q[1]-z),s=Math.sin(y0),c=Math.cos(y0);P.pos.set(x,groundY(x,z)+.05,z);P.yaw=y0;P.pitch=.04;
  if(!NET.guest){npcs.forEach((n,i)=>{if(n.wait)return;const a=[-3.4,3.6,-5.4,5.6][i%4]+(i>3?rand(-3,3):0),b=[-2.4,-3.2,-6,-6.6][i%4]-(i>3?rand(3,8):0),X=x+c*a+s*b,Z=z-s*a+c*b;n.pos.set(X,groundY(X,Z)+.05,Z);n.vel.set(0,0,0);n.yaw=y0;});}
  this.goal();},
 off(){m26Off();if(M29B.m)M29B.m.visible=false;M29B.k=-1;NU.K.gaze.value.w=0;const o=M26.o;if(o){o.evq=null;o.tr={};}},
 show(){const o=M26.o,C=M29C;if(!o)return;scene.add(o.g);o.g.visible=true;nuNight();nuSleep(o,C.S[0],C.S[1],C.S[2],.02);o.lz=0;nuTower(o);for(let i=0;i<4;i++)nuStep(o,.02,0);nfxPrint(C.S[0],C.S[1],C.S[2],42,68);nfxTiny(1);m29Mask(o);m29Pools(o);},
 go(ph){const S=SK,v=S.v;v.b=0;v.wt=0;if(ph===1)skSay(1);if(ph===2){}if(ph===3)skSay(5,{cut:1});this.goal();},
 goal(){const S=SK,v=S.v,C=M29C,n=v.n|0;if(n<3){const q=m29W(...C.D[n]);skGoal(q[0],q[1],v.b>0?'測定器を置いている '+Math.min(99,v.b/C.NEED*100|0)+'%':['一つめを置く所','二つめを置く所','三つめを置く所'][n]);}else if(S.ph===3)skGoal(C.E[0],C.E[1],'森の外へ戻る',0,C.E);else skGoal(null);},
 waves(dt){const S=SK,v=S.v,o=M26.o,C=M29C,B=M29B;if(!v.f){v.f=1;m29Fill(0,0,232);m29Fill(1,0,120);m29Fill(2,60,190);m29Fill(3,30,70);m29Fill(4,20,120);} // 始まりの列。「続きから」では、保存した虫だけにする
  if(M26.ld!==2||!o){S.t=S.T=Math.min(S.T,2);return;}
  m29Feed(dt);this.noise();
  // 測定器：置く所に NEED 秒いる
  const n=v.n|0;if(n<3){const q=m29W(...C.D[n]);let at=false;for(const m of B.men)if(m.t&&Math.hypot(m.x-q[0],m.z-q[1])<3.6&&m.v<9)at=true;if(at&&!(v.m>0)){v.b+=dt;if(v.b>=C.NEED){v.b=0;v.n=n+1;m26Snd('pi',q[0],1,q[1],.7,12,1);this.placed(v.n);}}else if(v.b>0)v.b=Math.max(0,v.b-dt*1.5);}
  // 話：列を見た、気づかれそう、気づかれた、列が曲がった
  if(!v.s0&&S.T>7){const L=m27Lead();if(enemies.some(e=>!e.dead&&e.run&&Math.hypot(e.pos.x-L.pos.x,e.pos.z-L.pos.z)<58)&&skQuiet()){v.s0=1;skSay(0);}}
  if(B.near){B.near=0;if(!v.s1&&skQuiet()){v.s1=1;skSay(6);}}if(B.seen){B.seen=0;if(!v.s2){v.s2=1;skSay(7,{cut:1});}}if(B.lure){B.lure=0;if(!v.s3&&!v.s2&&skQuiet()){v.s3=1;skSay(8);}}
  // 食事：一回目は、二つめを置いて、前足のかげから出たとき（それより後ろだと、前足にかくれて頭が見えない）。集まりすぎても始まる
  let g=0;for(const e of enemies)if(!e.dead&&e.run&&Math.hypot(e.pos.x-B.G[0],e.pos.z-B.G[1])<C.GR+4)g++;v.g=g;
  if(!(v.m>0)){if(S.ph===2&&v.n===2&&!v.mc){v.wt+=dt;const L=m27Lead(),[F]=m29F(L.pos.x,L.pos.z);if(v.wt>4&&F>86||v.wt>50)m29Meal();}else if(v.n===3&&S.ph===2){v.wt+=dt;if(!v.fin&&v.wt>1.6){v.fin=1;m29Meal();}}else if(g>=34&&S.T-v.mt>50&&!(v.b>0))m29Meal();}
  else{if(v.mc===1){if(!v.s4&&v.m>1){v.s4=1;skSay(2,{cut:1});}if(v.s4===1&&v.m>7.6){v.s4=2;skSay(3);skSay(4);}}if(v.fin&&S.ph===2&&v.m>9.6)skGo(3);}
  if(S.ph===2&&v.n===2&&!v.o){const L=m27Lead(),q=m29W(...C.D[2]);if(Math.hypot(L.pos.x-q[0],L.pos.z-q[1])<17&&!(v.m>0)){v.o=1;this.eye(1);hostEv('sk','e',1);skSay(9);}}
  if(S.ph===3&&B.men.some(m=>m.t&&Math.hypot(m.x-C.E[0],m.z-C.E[1])<9))skClose();
  for(const e of enemies)if(!e.dead&&!e.run&&e.ln!==undefined&&!(v.m>0)){const d=B.men.reduce((a,m)=>m.t?Math.min(a,Math.hypot(m.x-e.pos.x,m.z-e.pos.z)):a,1e9);e.wt=d>70?(e.wt||0)+dt:0;if(e.wt>5){m29Set(e,e.ln,0);m29Back(e);}} // 走って振りきると、灯りの方へもどる
  this.goal();
  if(NET.host&&(v.sn=(v.sn||0)-dt)<=0){v.sn=.35;const q=[v.n,+v.b.toFixed(1),v.o,v.w|0,this.near()];if(String(q)!==v.sq){v.sq=String(q);hostEv('sk','v',...q);}}},
 placed(n){if(n===1)skGo(1);else if(n===2)skGo(2);},
 // 撃った音（自分と相方）。投げる物と、置く物は音がしない
 noise(){const B=M29B,f=NET.fireN|0,w=W.st[W.cur]||{};if(f!==B.f){B.f=f;if(!/throw|call|viewer/.test(w.kind||''))m29Noise(P.pos.x,P.pos.z,VEH.cur?60:46,95);}if(NET.on&&RP){const r=RP.fire|0;if(r!==B.fr){B.fr=r;if(!/throw|call|viewer/.test(RP.wk||''))m29Noise(RP.pos.x,RP.pos.z,46,95);}}},
 boom(p,R){m29Noise(p.x,p.z,0,60+R*4);},
 hit(e){m29Wake(e);},
 // 頭の目が一つだけ開いて、こちらを見ている（あごのそば）
 eye(on){const o=M26.o;if(!o)return;let k=-1,m=1e9;o.h.eyes.forEach((e,i)=>{if(e[10]&&e[0]<0&&e[1]<m){m=e[1];k=i;}});M29B.ey=k;if(k>=0)o.blink[k].on=on;if(on)m26Snd('breath',M29B.mo[0],10,M29B.mo[1],.55,60,.8);},
 // ひとの速さ。車両は、走っていなくても音がする
 men(dt){const L=M29B.men,set=(q,t,veh)=>{if(!t){q.t=null;return;}const x=t.pos.x,z=t.pos.z;if(q.t!==t){q.t=t;q.x=x;q.z=z;q.v=0;}if(dt>0){const u=Math.hypot(x-q.x,z-q.z)/dt;q.v+=((veh?Math.max(12,u):Math.min(u,10))-q.v)*Math.min(1,dt*9);}q.x=x;q.z=z;};set(L[0],P.downed?null:P,!!VEH.cur);set(L[1],NET.on&&RP&&!RP.down?RP:null,!!(RP&&RP.vk));},
 frame(dt){const o=M26.o,S=SK,v=S.v,B=M29B,C=M29C;m26SndLoad();m29SndLoad();m29Dev();this.men(dt);if(dt>0)m29Buzz(dt);if(!o||!o.g.parent)return;
  if(dt>0){m29Eat(dt);o.tv=0;o.goal=[1,1];const s=Math.sin(C.S[2]),c=Math.cos(C.S[2]),k=o.lz||0;o.pos.x=C.S[0]+s*k;o.pos.z=C.S[1]+c*k;NU.t+=dt;nuStep(o,dt,NU.t);nfxStep({ph:9,t:0},o,dt);nuTower(o);
   for(const q of SKG.L)if(q.ei!==undefined)q.on=o.blink[q.ei].on;
   nuSkyK(B.dark?(VR.on?1.2:1.7):1,dt);skEye(SK.dark?(VR.on?1.25:1.7)*(B.dark?.78:1):1,dt);
   const L=B.men[0].t?P:RP&&NET.on?RP:P,z=NU.K.gaze.value,[F,R]=m29F(L.pos.x,L.pos.z);z.set(R,L.pos.y+1.4,F-k,v.o?1:0);this.sky(dt);}
  if(!M26.ride){const J=(p,r)=>m29Push(p,r);if(!VEH.cur)J(P.pos,2.6);for(const n of npcs)if(n.alive)J(n.pos,2.2);for(const q of VEH.list)if(!q.dead)J(q.pos,4);for(const e of enemies)if(!e.dead&&!e.def.fly)J(e.pos,e.r*.6);}
  nuBody(o);},
 // 食事の間：手を離していれば、頭の方へゆっくり目を向ける（スマホと PC）
 sky(dt){const S=SK,v=S.v;if(VR.on||VEH.cur||P.downed||!(v.m>.6&&v.m<9.5)){S.li=0;return;}if(look.dx||look.dy||input.fire)S.li=0;else S.li=(S.li||0)+dt;if(S.li<.7)return;const h=m27Head(),t=v.m,g=M29B.G,q=t<3.3?.3:t<5.4?.75:.45,x=nuL(h.x,g[0],q),z=nuL(h.z,g[1],q),d=Math.hypot(x-P.pos.x,z-P.pos.z),W=a=>Math.atan2(Math.sin(a),Math.cos(a)),pt=clamp(Math.atan2((t<3.4?h.y*.72:t<5.4?16:h.y*.7)-2,Math.max(d,10)),.02,.62),k=nuS(.7,2,S.li)*(1-Math.exp(-dt*1.9));P.yaw+=clamp(W(Math.atan2(x-P.pos.x,z-P.pos.z)-P.yaw),-1.2,1.2)*k;P.pitch+=(pt-P.pitch)*k;},
 save(){const v=JSON.parse(JSON.stringify(SK.v));if(v.m>0&&v.m<M29T.bite){v.mc--;v.fin=0;v.wt=0;if(v.mc<1)v.s4=0;}v.m=0;return {v,m:SK.v.m,ru:enemies.filter(e=>!e.dead).map(e=>e.ln===undefined?null:[e.ln,e.li,e.run?1:0])};},
 load(R,nt){const S=SK,B=M29B;S.v=Object.assign(this.st(),S.v);if(!Array.isArray(S.v.sp))S.v.sp=[];const L=Array.isArray(R.ru)?R.ru:[];let i=0;if(!NET.guest)for(const e of enemies)if(!e.dead){const q=L[i++];if(Array.isArray(q)&&B.P[q[0]]){m29Set(e,q[0]|0,clamp(q[1]|0,0,B.P[q[0]].length-2));if(!q[2]){e.run=null;e.aggro=true;}}}
  skDark(1);if(S.v.o&&!S.v.fin)this.eye(1);B.f=NET.fireN|0;this.goal();},
 ev(k,a){const v=SK.v;if(k==='v')[v.n,v.b,v.o,v.w,v.a]=a;else if(k==='m'){v.mc=(a[0]|0)-1;m29Meal(1);}else if(k==='e')this.eye(1);this.goal();},
 // 気づいて向かってくる虫が、だれかの近くに 2 匹いれば、曲が鳴る。相方の画面では、虫が気づいているか分からないので、部屋を作った側から伝える
 near(){let n=0;for(const e of enemies)if(!e.dead&&e.aggro&&!e.run)for(const m of M29B.men)if(m.t&&Math.hypot(e.pos.x-m.x,e.pos.z-m.z)<70){n++;break;}return n>1?1:0;},
 bgm(){return (NET.guest?SK.v.a:this.near())?'crisis':'silence';},
 tiny(on){if(!on)return;m29Dev();},
 drop:.01,
 chat:k=>!!M28K[k]};
