// ================= 作戦 28「通り道」：山の主に追い出された虫の群れが、渓谷を下って町へ走る =================
// 倒しつくす作戦ではない。虫はこちらを見ないで走りぬける（ぶつかると傷を受ける）。町の側へ抜けた数が LIM になったら失敗
// 流れ（SK.ph）：0 谷の口（静か。地面がふるえる）→ 1 素通り（谷の奥から鳥が逃げてきて、そのあとを虫が追いこしていく。三つの筋に分かれて、自分の両わきを走りぬける）→ 2 足もと（山の主が来る。虫の道が、脚の間だけに細くなる。いっしょに歩く）
//   → 3 水を飲む（山の主が止まって、川に頭を下げる。行き場をなくした虫が、向かってくる）→ 4 谷の出口（最後の群れ。山の主は、町の手前で谷を上がる）
// 山の主の体と音は、作戦 27 と同じ物（part_nushi.js・part_nufx.js・part_m26.js・part_nuop.js）
// S 自分の始まる z、Z0 山の主の始まる z、V 速さ、DZ 水を飲む所（体のまん中の z）、UP ここを過ぎたら谷を上がる、SP 虫の出る z（AH：先頭の人から、これより遠い所に出す）、LINE ここを越えたら「抜けた」、END ここで消える、W 広い所での、筋の左右の広がり、LIM 抜けてよい数（難しさごと）、N・Q 段階ごとの、走りぬける虫の数と、1 秒に出す数
const M28C={S:70,Z0:-500,V:4.7,DZ:34,UP:150,SP:-236,AH:212,LINE:198,END:268,LIM:[160,120,100,90,80],W:62,N:[0,190,150,0,92],Q:[0,3.7,2.5,0,4]};
const m28Lim=()=>M28C.LIM[Math.min(diffIdx,4)];
const M28L=[];/*M28L*/
const M28K={hurt:1,low:1,knock:1,webbed:1,bitten:1,ammo:1,reload:1,down:1,revive:1,phurt:1,pbitten:1,pwebbed:1};
const m28X=z=>75+38*Math.sin(z/85),M28B={}; // 川のまん中（小さな曲がりは入れない）
// ---- 走りぬける虫。e.run に入れると、気づいていても、こちらへは来ないで走る（隊員は撃つ）。e.ln 川からの左右のずれ（-1.25〜1.25）
const _m28=[0,null,0,0];
function m28Run(e,dt){const S=SK,o=M26.o,x=e.pos.x,z=e.pos.z,ph=S.ph,zt=z+30;if(z>M28C.END)e.gone26=1;
  if((e.ut=(e.ut||0)+dt)>2.6){if(z<e.uz+5){e.ln=clamp(e.ln+(e.ln>0?-1:1)*rand(.2,.6),-1.1,1.1);if(++e.un>3&&M26.men.every(t=>Math.hypot(t.pos.x-x,t.pos.z-z)>50))e.gone26=1;}else e.un=0;e.ut=0;e.uz=z;} // つかえたら、ほかの筋へ。それでも進めなければ、見えない所で片づける
  // 山の主のそばほど、脚の間に集まる
  let k=0;if(o&&ph>=2&&ph<5){const a=z-o.pos.z;k=a>0?1-nuS(70,135,a):1-nuS(60,120,-a);}
  const tx=m28X(zt)+e.ln*nuL(M28C.W,21,k);let dx=tx-x,dz=30,l=Math.hypot(dx,dz);dx/=l;dz/=l;
  // 地面に付いている足は、よけて通る
  if(k>.05)for(const f of o.F){const a=x-f.w.x,b=z-f.w.z,d=Math.hypot(a,b);if(d<26&&d>.1&&b<8){const q=(26-d)/26*2.2,s=a*dz-b*dx>0?1:-1;dx+=dz*s*q;dz-=dx*s*q*.25;}}
  // 人は、ぶつかる寸前によける（自分は、後ろのカメラの分も広く）。よけきれないと、ひかれる
  e.tc=(e.tc||0)-dt;for(const t of M26.men){const a=x-t.pos.x,b=z-t.pos.z,d=Math.hypot(a,b),R=e.r*.42+1.1;const w=t===P?13:8;if(d<w&&d>.1&&b<4){const q=(w-d)/w*(t===P?2.1:1.5),s=a*dz-b*dx>0?1:-1;dx+=dz*s*q;}
    if(d<R&&e.tc<=0&&Math.abs(e.pos.y-t.pos.y)<2.6&&!(t===P&&(P.invuln>0||P.rollT>0||VEH.cur))){e.tc=1.6;hurtTarget(t,e.def.dmg*DF.dmg*.45);knockTarget(t,new V3(-a/d*.5+dx*.8,0,-b/d*.5+dz*.8).normalize(),e.type==='beetle'?11:7,3.4);}}
  l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;let want=e.spd,face=null;
  if(e.type==='spider'){want=0;e.jumpT-=dt;face=Math.atan2(dx,dz);if(e.onGround){const q=Math.max(0,1-dt*9);e.vel.x*=q;e.vel.z*=q;if(e.jumpT<=0){spLeap(e,dx,dz,rand(12,21),rand(.30,.42),2,9);e.jumpT=rand(.10,.4);}}}
  _m28[0]=want;_m28[1]=face;_m28[2]=dx;_m28[3]=dz;return _m28;}
function m28One(type,ln,z){const x=m28X(z)+ln*M28C.W,e=spawnEnemy(type,clamp(x,-288,288),z);e.yaw=0;m28Set(e,ln);return e;}
function m28Set(e,ln){e.aggro=true;e.alertT=0;e.ln=ln;e.run=m28Run;e.flee={x:e.pos.x,z:294};if(!e.rs){e.rs=1;e.spd*=rand(1.22,1.46);}e.jumpT=rand(.05,.6);e.ut=0;e.uz=e.pos.z;e.un=0;e.gt=e.pos.z>M28C.LINE?1:0;}
// 1 つの群れ：同じ筋を、かたまって走る
function m28Herd(n,ph){const r=RND$(),c=ph===2?rand(-.9,.9):r<.42?-.74:r<.68?.03:.80,z0=Math.max(M28C.SP,m27Lead().pos.z-M28C.AH);for(let i=0;i<n;i++){const q=RND$(),t=ph===4&&i===0&&SK.v.n%24<n?'beetle':q<.74?'ant':q<.90?'spider':'acid';m28One(t,c+rand(-.27,.27),z0+rand(-24,16));}}
// 群れが来る前に、谷の奥の森から鳥が飛び立って、頭の上を越えていく（part_nufx.js の鳥。飛び立つ所だけを、山の主の背中から、森へ変える）
function m28Birds(n){const L=NFX.B,k=L.length;nfxBirds(M26.o,n,0,0,2.6);for(let i=k;i<L.length;i++){const b=L[i],z=rand(-168,-112),x=m28X(z)+rand(-90,70);b.on=1;b.p.set(x,groundY(x,z)+rand(7,16),z);b.v.set(rand(-3,3),rand(4,7),rand(1,5));b.yw=Math.atan2(b.v.x,b.v.z);}m26Snd('birds',m28X(-140),20,-140,.9,150,1);}
// ---- 音（fp/nu/snd28.bin）：群れの地響き、飲む音、口から落ちる水。作り方は asset/nushi/snd28.py
async function m28SndLoad(){if(M28B.ld||!AC)return;M28B.ld=1;nuSnd(()=>M28B.ld=0);try{const b=await fetch('fp/nu/snd28.bin').then(r=>{if(!r.ok)throw new Error('snd28');return r.arrayBuffer();});armUnpack(b,(k,q,L)=>{SFX.buf['a_'+k]=q;SFX.off['a_'+k]=0;if(L)ARM.lp[k]=L;});}catch(e){console.warn('通り道の音',e);}}
// 高い水柱（川に足が下りた所、口から落ちた水が川に当たる所）：弾が水に当たったときの絵（part_dust.js）を、山の主の大きさで使う
const M28J={k:4,d:[.46,.50,.52],c:[.45,.52,.56],a:.92,z:1,t:1.7};
function m28Jet(x,z,nx,nz,S,t,a){M28J.t=t;duAdd(x,.1,z,nx,1,nz,S,M28J,a);}
// 口から落ちる水：下くちびるの線（模型の点 19 個を毎コマ動かした所）から川の水面までの、たれ幕 1 枚（描画 1 回）。もようは「くちびるを離れた時刻」で流すので、落ちるほど縦にのびて、ちぎれる。t は水が出始めてからの秒
const M28F={m:null,I:null,A:Array.from({length:19},()=>new V3()),B:Array.from({length:19},()=>new V3())};
function m28Lips(o){const g=o.lod[1].attributes,p=g.position.array,q=g.nI.array,w=g.nW.array,F=M28F,N=19;if(!F.I){const J=o.R.ix.jaw,L=[],m=new Float32Array(N).fill(-1e9);let zf=-1e9;for(let i=0;i<p.length/3;i++)if(q[i*4]===J&&w[i*4]>128){L.push(i);if(Math.abs(p[i*3])<9)zf=Math.max(zf,p[i*3+2]);}F.I=new Int32Array(N).fill(-1);
   for(const i of L){const x=p[i*3],z=p[i*3+2]-zf+17,a=Math.atan2(x,z)/1.75*9+9,k=Math.hypot(x,z)*.7+p[i*3+1];for(let c=Math.max(0,Math.ceil(a-1));c<=Math.min(N-1,a+1);c++)if(k>m[c]){m[c]=k;F.I[c]=i;}}for(let c=1;c<N;c++)if(F.I[c]<0)F.I[c]=F.I[c-1];} // あごの先から左右へ、ふちを一回りする点（100 度ずつ）
  const T=F.B;for(let c=0;c<N;c++){const i=Math.max(0,F.I[c]);nfxSkin(o,p[i*3],p[i*3+1],p[i*3+2],q,w,i*4,T[c]);}for(let c=0;c<N;c++)F.A[c].copy(T[c]).multiplyScalar(2).add(T[Math.max(0,c-1)]).add(T[Math.min(N-1,c+1)]).multiplyScalar(.25);return F.A;}
function m28Fall(o,t){const F=M28F;let m=F.m;if(!m){const g=new THREE.BufferGeometry(),P=[],I=[],A=18,B=14;for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){P.push(i/A*2-1,j/B,i);if(i&&j){const k=P.length/3-1;I.push(k-A-2,k-1,k-A-1,k-A-1,k-1,k);}}g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.userData.keep=true;
   m=F.m=new THREE.Mesh(g,farMat(`uniform vec3 uL[19];uniform vec3 uF;varying vec3 vP;
#include <fog_pars_vertex>
void main(){vec3 l=uL[int(position.z+.5)];float s=position.x,h=max(.5,l.y+.5),d=h*position.y;vP=vec3(s,d,h);vec3 p=l+uF*(.25+.42*sqrt(d))+vec3(0.,.5-d,0.);vec4 mvPosition=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,`${FAR_LIT}uniform sampler2D cl;uniform float uT;varying vec3 vP;
#include <fog_pars_fragment>
void main(){float s=vP.x,d=max(vP.y,0.),r=uT-sqrt(d*.204);if(r<0.)discard; // r：この水が、くちびるを離れた時刻
 float x=s*25.,a=texture2D(cl,vec2(x*.040+.13,r*.15)).r,b=texture2D(cl,vec2(x*.15+.61,r*.32+.2)).r,c=texture2D(cl,vec2(x*.50+.27,r*.55)).r,e=texture2D(cl,vec2(x*1.35+.4,r*1.0+.5)).r;
 float f=smoothstep(0.,.5,r-a*.5)*(1.-smoothstep(2.2,6.4,r+abs(s)*1.9)),k=a*.42+b*.34+c*.26+e*.16,g=smoothstep(0.,26.,d),th=mix(1.04,.43,f)+g*.07+.30*smoothstep(.50,1.,abs(s)),al=smoothstep(th,th+mix(.06,.18,g),k);
 al*=mix(.86,.50+.40*e,g)*smoothstep(0.,1.3,d)*smoothstep(0.,.6,vP.z-d);if(al<.02)discard;
 vec3 q=mix(vec3(.25,.32,.34),vec3(.84,.89,.91),smoothstep(th,th+.34,k)*.72+.28*e);gl_FragColor=vec4(q*(F_SC*.24+F_SK*.70),al);
#include <fog_fragment>
}`,{u:{cl:FTX.cl,uL:{value:F.A},uF:{value:new V3()},uT:{value:0}},d:{FARFOGK:FKP,VRFOGK:FKV},p:{transparent:true,depthWrite:false,side:THREE.DoubleSide}}));m.frustumCulled=false;m.matrixAutoUpdate=false;m.renderOrder=3.9;m.name='nomu';m.visible=false;scene.add(m);}
  const v=t>=0&&t<8;m.visible=v||VR.warm>0;if(!m.visible)return;m28Lips(o);const u=m.material.uniforms,y=o.yaw+(o.ly||0);u.uT.value=v?t:0;u.uF.value.set(Math.sin(y),0,Math.cos(y));}
// 水のもや（しぶきのまわりに、うすく残る）
function m28Spray(x,y,z,vx,vy,vz,s0,s1,life,q){if(!xfOn())return;const k=(q||1)*rand(.85,1.15)*(WX==='night'?.5:1);xfAdd({k:1,f0:.02,x,y,z,vx,vy,vz,drag:1.1,rise:-1.2,s0,s1,life,al:.5,roll:rand(-3,3),spin:rand(-.4,.4),r:.36*k,g:.39*k,b:.42*k,gy:-1e4});}
function m28Mist(x,y,z,vx,vy,vz,s0,s1,life,al){if(!xfOn())return;const k=rand(.9,1.1)*(WX==='night'?.4:1);xfAdd({k:1,f0:.02,x,y,z,vx,vy,vz,drag:1.2,rise:-.3,s0,s1,life,al,roll:rand(-3,3),spin:rand(-.3,.3),r:.50*k,g:.56*k,b:.60*k,gy:-1e4});}
// 群れの砂けむり：夕日を受けて明るい土の色。大きく、うすく
function m28Puff(x,z,vx,vz,s,al){if(!xfOn())return nfxDust(x,groundY(x,z)+.6,z,vx,rand(.6,1.6),vz,2*s,7*s,2.2,.95);const q=rand(.85,1.15)*(WX==='night'?.4:1);xfAdd({k:1,f0:.02,x,y:groundY(x,z)+rand(.8,2)*s,z,vx,vy:rand(.5,1.3)*s,vz,drag:.9,rise:.25,s0:3.4*s,s1:rand(8,11)*s,life:rand(2.4,3.4)*(.7+.3*s),al,roll:rand(-3,3),spin:rand(-.2,.2),r:.60*q,g:.46*q,b:.31*q,gy:-1e4});}
const m28Wet=(x,z)=>Math.abs(x-riverX(z))<10;
// 走る群れ：地響き（近くにいる数で大きくなる）と、砂けむり
function m28Rush(dt){let n=0,sx=0,sz=0,w=0,c=camera.position,pk=null,m=0;for(const e of enemies){if(e.dead||e.aggro===false&&!e.flee||Math.abs(e.vel.x)+Math.abs(e.vel.z)<4)continue;const d=Math.hypot(e.pos.x-c.x,e.pos.z-c.z),k=1/(1+d/26);n++;w+=k;sx+=e.pos.x*k;sz+=e.pos.z*k;if(d<190&&d>12&&Math.random()*++m<1)pk=e;}
  M28B.g=(M28B.g||0)+((w>0?Math.min(1.25,w*.34):0)-(M28B.g||0))*Math.min(1,dt*2.2);if(M28B.g>.02){if(w>0){M28B.x=sx/w;M28B.z=sz/w;}aLoop('m28','nu_tsuL',M28B.g,.96,new V3(M28B.x,2,M28B.z),90);}
  if((M28B.t=(M28B.t||0)-dt)<=0&&pk){M28B.t=nfxLow()?.13:.08;const e=pk,k=Math.min(1,Math.hypot(e.pos.x-c.x,e.pos.z-c.z)/120),s=rand(.85,1.15)*(.7+1.5*k);if(m28Wet(e.pos.x,e.pos.z)&&k<.6){for(let i=0;i<2;i++)m28Spray(e.pos.x+rand(-1,1),e.pos.y+.4,e.pos.z+rand(-1,1),e.vel.x*.3+rand(-2,2),rand(2,4),e.vel.z*.3+rand(-2,2),1,rand(3,4.6),.9);}else m28Puff(e.pos.x+rand(-3,3),e.pos.z-rand(1,5),e.vel.x*.35,e.vel.z*.35,s,.26+.20*k);}}
SKD[28]={L:M28L,gm:{'2_0':'- e','4_1':'pt n','4_2':'pt n','4_3':'- P','6_1':'go n'},wave:[0,1,2,3,4],
 pre(){m26Pre();},wait:()=>M26.ld===1,
 cnt(){return ['町へ抜けた',(SK.v.p|0)+'/'+m28Lim()];}, // 左上の「残敵」の代わりに出す
 on(){const S=SK,C=M28C;M28B.bd=0;M28B.wa=M28B.nm=0;S.v={p:0,n:0,q:0,s:0,d:0,o:null};skGiant(this);if(M26.o)this.show();
  const z=C.S,x=m28X(z)-23;P.pos.set(x,groundY(x,z)+.05,z);P.yaw=Math.atan2(m28X(z-120)-x,-120);P.pitch=.03;if(!NET.guest)npcs.forEach((n,i)=>{if(n.wait)return;const a=[-4.4,4.6,-7,7.4][i%4]+(i>3?rand(-3,3):0),b=[-2.2,-1.4,3.4,4][i%4]+(i>3?rand(3,8):0);n.pos.set(x+a,groundY(x+a,z+b)+.05,z+b);n.vel.set(0,0,0);n.yaw=Math.PI;});
  skGoal(m28X(-70),-70,'群れの来る方');},
 off(){m26Off();if(M28F.m)M28F.m.visible=false;},
 show(){const v=SK.v,z=M28C.Z0;skGiantShow(v.o,[m28X(z),z,0,0]);if(SK.ph===3)M26.o.goal=[.19,.03];},
 go(ph){const S=SK,v=S.v;v.n=0;v.q=0;v.s=0;
  if(ph===1){skGoal(null);if(!NET.guest)v.q=30;} // 始めは、いっぺんに来る
  if(ph===2){skSay(3,{cut:1});skSay(4);}
  if(ph===3){v.d=0;skGoal(null);skSay(5,{cut:1});if(!NET.guest)for(const e of enemies)if(!e.dead&&e.run){e.run=null;e.flee=null;e.aggro=true;e.spd/=1.34;}} // 走っていた虫が、行き場をなくして向かってくる
  if(ph===4)skSay(6,{cut:1});},
 // 段階 3 で向かってくる虫：[秒, 種類, 数, 遠さ, 角度]
 W3:[[3,'ant',5,56,.5],[8,'spider',3,54,-.7],[13,'acid',2,60,.2],[17,'ant',5,58,-.4],[22,'beetle',1,70,.1],[26,'spider',4,54,.8],[31,'ant',4,58,-.9]],
 herd(dt){const v=SK.v,ph=SK.ph,N=M28C.N[ph];if(v.n>=N)return;v.q=Math.min(v.q+dt*M28C.Q[ph],N*.2);const n=Math.min(N-v.n,ph===4?8:ph===2?5:7);if(v.q<n)return;let al=0;for(const e of enemies)if(!e.dead&&!e.gt)al++;if(al+n>Math.min(ALIVE_CAP,MOB?84:110))return;v.q-=n;v.n+=n;m28Herd(n,ph);},
 waves(dt){const S=SK,v=S.v,o=M26.o,C=M28C;if(M26.ld!==2||!o){S.t=S.T=Math.min(S.T,2);return;}const hz=m27Head().z;
  // 町の側へ抜けた数
  for(const e of enemies)if(!e.dead&&e.run&&!e.gt&&e.pos.z>C.LINE){e.gt=1;v.p++;}
  if(v.p>=m28Lim())return this.fail();
  if(S.ph===0){if(!S.k&&S.t>5){S.k=1;skSay(0);}if(S.t>13)skGo(1);}
  else if(S.ph===1){this.herd(dt);if(!v.s&&S.t>13){v.s=1;skSay(1);}if(v.s===1&&(v.p>=12||S.t>36)&&skQuiet()){v.s=2;skSay(2);}if(hz>-120)skGo(2);}
  else if(S.ph===2){this.herd(dt);if(o.pos.z>C.DZ-3&&Math.abs(o.v)<.25)skGo(3);}
  else if(S.ph===3){while(S.k<this.W3.length&&S.t>=this.W3[S.k][0]){const [,k,n,r,a]=this.W3[S.k++];skFoe(k,skN(n),a,r);}let al=0;for(const e of enemies)if(!e.dead)al++;if(v.d<1&&S.k>=this.W3.length&&(S.t>40&&al<4||S.t>58)){v.d=1;v.dt=S.t;}if(v.d&&S.t>v.dt+4.5)skGo(4);}
  else if(S.ph===4){this.herd(dt);if(v.n>=C.N[4]&&S.t>20&&(S.t>78||!enemies.some(e=>!e.dead&&e.run&&!e.gt)))skClose();}
  if(NET.host&&(v.sn=(v.sn||0)-dt)<=0){v.sn=.4;const q=[v.p,v.d];if(String(q)!==v.sq){v.sq=String(q);hostEv('sk','v',...q);}}},
 fail(){if(SK.v.lose)return;SK.v.lose=1;radioQ=[];skSay(7);SK.ev.push([5,()=>{if(SK.D&&G.state==='playing')endGame(false);}]);},
 // 歩かせる（部屋を作った側）
 walk(){const S=SK,v=S.v,o=M26.o,C=M28C,z=o.pos.z;let sp=C.V,ty=Math.atan2(m28X(z+80)-o.pos.x,80),k=.5;const fwd=(r,y,a)=>{const q=o.yaw+(a||0);return {x:o.pos.x+Math.sin(q)*r,y,z:o.pos.z+Math.cos(q)*r};};let lk=fwd(230,24);o.goal=[0,0];
  const riv=()=>Math.atan2(riverX(z+124)-o.pos.x,124);if(S.ph<3){const e=C.DZ-z;if(e<30)ty=riv();if(e<26)sp=Math.max(0,Math.min(sp,e*.24));if(e<1.2)sp=0;if(S.ph===2&&S.t%19>11){const L=m27Lead();lk={x:L.pos.x,y:2,z:L.pos.z};}}
  else if(S.ph===3){sp=0;ty=riv();if(!v.d){o.goal=[.19,.03];lk=fwd(162,13);k=.8;}else lk=fwd(230,44);} // 口の先（体のまん中から 124m 前）が、ちょうど川に入る
  else{sp=6.2;if(z>C.UP)ty=-1.35;lk=fwd(230,z>C.UP?52:30);}
  o.tv=sp;o.tyaw=ty;o.look=lk;o.lookK=k;},
 // 川に下りた足：水柱が輪になって上がり、もやが残る
 step(f){const x=f.w.x,z=f.w.z,R=f.f?12.5:10.5;if(!m28Wet(x,z)&&!m28Wet(x+7,z)&&!m28Wet(x-7,z))return;const n=nfxLow()?10:16;for(let i=0;i<n;i++){const a=(i+rand(-.3,.3))/n*6.283,s=Math.sin(a),c=Math.cos(a);m28Jet(x+s*R*.86,z+c*R*.86,s*.75,c*.75,rand(5.6,9.6),rand(1.4,2.),1);if(i%2)m28Mist(x+s*R,1,z+c*R,s*rand(5,9),rand(2,5),c*rand(5,9),3,rand(8,12),rand(1.6,2.4),.30);}},
 frame(dt){const o=M26.o;m26SndLoad();m28SndLoad();if(G.state==='playing')this.mark();if(dt>0)m28Rush(dt);if(!o||!o.g.parent)return;if(SK.ph===0&&SK.t>8.6&&!M28B.bd&&NFX.b){M28B.bd=1;m28Birds(nfxLow()?26:44);}
  if(dt>0){if(!NET.guest&&G.state==='playing')this.walk(dt);else if(G.state!=='playing')o.tv=0;NU.t+=dt;nuStep(o,dt,NU.t);m26Wind(dt);nfxStep({ph:9,t:0},o,dt);nuTower(o);nuSync(dt);this.drink(dt);}
  nuBody(o);this.fall(o);},
 // 川の水を飲む：口の先が水に入ったら、あごがゆっくり開いて閉じる。頭を上げると、口から水が滝のように落ちる
 lip(o){const g=o.lod[1].attributes,p=g.position.array,q=g.nI.array,w=g.nW.array;if(M28B.li==null){let m=-1e9,k=0;for(let i=0;i<p.length/3;i++)if(q[i*4]===o.R.ix.jaw&&w[i*4]>128&&Math.abs(p[i*3])<9&&p[i*3+2]+p[i*3+1]*.8>m){m=p[i*3+2]+p[i*3+1]*.8;k=i;}M28B.li=k;}const i=M28B.li;return nfxSkin(o,p[i*3],p[i*3+1],p[i*3+2],q,w,i*4,M28B.lv||(M28B.lv=new V3()));}, // 下のくちびるの先
 drink(dt){const S=SK,v=S.v,o=M26.o,B=M28B;if(S.ph!==3){B.nm=0;if(!(B.wa>0)){if(o.jaw>.01&&!(o.tr&&o.tr.jaw))o.jaw*=Math.exp(-dt*1.5);return;}}
  const L=this.lip(o),x=L.x,z=L.z,low=nfxLow();if(S.ph===3&&!v.d){const a=nuS(6,9,S.t);o.jaw+=((.16+.15*Math.sin(S.t*1.96))*a-o.jaw)*Math.min(1,dt*2);if(S.t>7.5+(B.nm|0)*12&&(B.nm|0)<4){B.nm=(B.nm|0)+1;m26Snd('nomu',x,4,z,1,110,1);}
    if(a>.4&&(B.sp=(B.sp||0)-dt)<=0){B.sp=low?.16:.09;const r=rand(0,6.283);m28Spray(x+Math.sin(r)*rand(5,15),.5,z+Math.cos(r)*rand(4,11),Math.sin(r)*rand(1,4),rand(1,4),Math.cos(r)*rand(1,4),1.6,rand(5,8),1.3,.9);}B.wa=S.t>12?7.6:0;return;}
  if(B.wa>0){if(B.wa===7.6){B.tk=0;m26Snd('taki',x,4,z,1,120,1);}B.wa-=dt;o.jaw+=(.24-o.jaw)*Math.min(1,dt*2);if(L.y>2.2)B.tk+=dt; // 口が水から上がった時から数える
    const h=B.tk-Math.sqrt(L.y*.204)-.2;if(h>0&&h<5&&(B.sp=(B.sp||0)-dt)<=0){B.sp=low?.10:.06;const q=1-h/5,y=o.yaw+(o.ly||0),u=rand(-9,9)*(.35+.65*q),s=Math.sin(y),c=Math.cos(y),k=1.8-u*u*.07;m28Jet(x+c*u+s*(k+rand(-1,1)),z-s*u+c*(k+rand(-1,1)),rand(-.6,.6),rand(-.6,.6),rand(1.4,2.3)+1.5*q*Math.random(),rand(.6,.95),.45+.4*q);if(Math.random()<.4)m28Mist(x+c*u,.6,z-s*u,rand(-4,4),rand(1,3)*q,rand(-4,4),2.2,rand(6,9),1.7,.26*q+.06);}}},
 // 口から落ちる水の幕（頭の動きが決まったあと、毎コマ）
 fall(o){const B=M28B,on=B.wa>0&&B.wa<7.6;if(M28F.m||on||VR.warm>0)m28Fall(o,on&&B.tk>0?B.tk:-1);},
 mark(){const S=SK,o=M26.o;if(S.ph===2&&o){const d=Math.hypot(P.pos.x-o.pos.x,P.pos.z-o.pos.z);if(d>36)Object.assign(M26.goal||(skGoal(0,0,''),M26.goal),{x:o.pos.x,z:o.pos.z,k:'山の主の足もと',y:0});else if(M26.goal)skGoal(null);}},
 save(){return {v:Object.assign(JSON.parse(JSON.stringify(SK.v)),{o:skGiantAt()}),tr:M26.tr,ru:enemies.filter(e=>!e.dead).map(e=>e.run?Math.round(e.ln*100):null)};},
 load(R){const S=SK;S.v=Object.assign({p:0,n:0,q:0,s:0,d:0,o:null},S.v);if(M26.o)this.show();const L=Array.isArray(R.ru)?R.ru:[];let i=0;if(!NET.guest)for(const e of enemies)if(!e.dead){const q=L[i++];if(q!=null&&isFinite(q))m28Set(e,q/100);}if(S.ph>0){skGoal(null);M28B.bd=1;}},
 ev(k,a){const v=SK.v;if(k==='v')[v.p,v.d]=a;else if(k==='p')nuGot(a.map(Number));},
 bgm(){const p=SK.ph;return p===0?'silence':p===2?'boss':p===3?'battle':'crisis';},
 drop:.35, // 数が多いので、物資の箱を落とす割合を下げる（下げないと、谷じゅうが箱だらけになる）
 chat:k=>!!M28K[k]}; // 自慢や軽口は言わない（27番と同じ）
