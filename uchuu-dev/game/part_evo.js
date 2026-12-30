
/* ===== 敵の声と足音 =====
   音は asset/snd/teki_snd.py が計算で作った fp/en/snd.bin。敵の種類ごとに、出てくるときに読みほどく。
   技の声は actBeat（part_act.js）と同じ瞬間に鳴らすので、VR・スマホ・相方の画面のどれでも、動きと音が合う。
   読めなかったときは、写実版の声（cry）に戻る */
const EV={h:null,raw:null,o:0,ld:0,rt:0,got:{},v:{},nx:{},la:{},tk:6,ts:4,tf:3,th:3,id:0,ru:-1,pw:null,air:0,ro:false,ht:0,hg:0,fl:[],na:0,nc:0,st:null,sa:null,sb:null,sw:null};
const EVG={ant:['ant_'],acid:['ant_','acid_'],queen:['queen_'],spider:['spider_','spidL'],wasp:['wasp'],beetle:['beetle'],drone:['drone'],robot:['robot_'],all:['step_','body','twitch','skitL','sol_','hit_','burst','foot_','gear','iron_']};
// v=声の名前、g=大きさ、f=半分の大きさになる距離、r=高さ、al=気づいたときの声
const EVK={ant:{v:'ant',g:1,f:20,r:1,al:'ant_alert'},acid:{v:'ant',g:1,f:20,r:.86,al:'ant_alert'},queen:{v:'queen',g:1.7,f:60,r:1,al:'queen_roar'},spider:{v:'spider',g:.9,f:20,r:1,al:'spider_idle'},wasp:{v:'wasp',g:.9,f:22,r:1},beetle:{v:'beetle',g:1.3,f:34,r:1,al:'beetle_snort'},drone:{v:'drone',g:.85,f:24,r:1},robot:{v:'robot',g:1.4,f:45,r:1,al:'robot_horn'}};
async function evLoad(){if(EV.ld||performance.now()<EV.rt)return;EV.ld=1;EV.rt=performance.now()+20000;try{const q=await fetch('fp/en/snd.bin');if(!q.ok)throw new Error('snd '+q.status);const b=await q.arrayBuffer(),n=new DataView(b).getUint32(0,true);EV.h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));EV.o=4+n;EV.raw=b;}catch(e){EV.ld=0;console.warn('敵の音',e);}}
function evDec(k){const [o,l,L]=EV.h[k];AC.decodeAudioData(EV.raw.slice(EV.o+o,EV.o+o+l),b=>{const c=b.getChannelData(0);let i=0;for(;i<Math.min(c.length,6000);i++)if(Math.abs(c[i])>.012)break;const t=Math.max(0,i-6)/b.sampleRate;
  if(L){SFX.buf['a_e'+k]=b;SFX.off['a_e'+k]=t;ARM.lp['e'+k]=L;return;}SFX.buf['e_'+k]=b;SFX.off['e_'+k]=t;const n=k.replace(/\d+$/,'');(EV.v[n]=EV.v[n]||[]).push('e_'+k);if(n!==k)EV.v[k]=['e_'+k];},()=>{});}
function evNeed(t){if(EV.got[t]||!EV.raw||!AC)return;EV.got[t]=1;for(const p of EVG[t]||[])if(!EV.got['/'+p]){EV.got['/'+p]=1;for(const k in EV.h)if(k.startsWith(p)&&!(AS.h&&(AS.h[k]||p==='foot_')))evDec(k);}} // 足音は、新しい物（part_ashi.js）があれば、そちらを使う
const EVB=['tk','ts','tf','th'],_evp=new V3();
const evEar=()=>VR.on||G.state==='title'?camera.position:P.pos,evR=e=>clamp(Math.sqrt((e.def.scale||1)/(e.s||1)),.7,1.25);
// 種類 nm の音を、場所 p で 1 つ鳴らす。遠くて聞こえない音、同じ音の重なり、鳴らしすぎは省く（遠い音は、余っているときだけ鳴らす。pr=1 は必ず鳴らす）。音がまだ無ければ false
//   鳴らしてよい数は、声、敵の足音、人の足音、弾の当たる音で別々に数える（step=0〜3）
function evS(nm,p,g,f,rate,pr,step){const v=EV.v[nm];if(!v||!AC)return false;const L=evEar(),d=Math.hypot(p.x-L.x,(p.y||0)-L.y,p.z-L.z),T=AC.currentTime,h=g/(1+d/f);if(h<.06||EV.nx[nm]>T)return true;
  if(!pr){const k=EVB[step|0];if(EV[k]<(h<.15?step?2.5:4:1))return true;EV[k]--;}EV.nx[nm]=T+.07;let i=RND$()*v.length|0;if(v.length>1&&i===EV.la[nm])i=(i+1)%v.length;EV.la[nm]=i;playAt(v[i],p,{gain:g,ref:f,rate:(rate||1)*rand(.95,1.06)});return true;}
// 撃たれた声と、倒れる声（写実版の cry の代わり）。ふだんの声と気づいた声は evFrame が鳴らす
function evCry(e,hurt,p){const K=EVK[e.type];if(!K)return false;if(!EV.v[K.v+'_die']){evNeed(e.type);return false;}if(!hurt||e.hidden)return true;const A=e.A,r=K.r*evR(e);
  if(hurt==='die'){if(A&&!e.def.mech)A.vt=rand(.9,1.5);evS(K.v+'_die',e.pos,K.g*1.05,K.f*1.2,r,1);return true;}
  if(e.dead||e.cryT>G.time||RND$()>(p==null?1:p))return true;e.cryT=G.time+rand(.7,1.5);evS(K.v+'_hurt',e.pos,K.g*.85,K.f,r);return true;}
// 技の声：actBeat のすぐあとに呼ぶ。aAt(x)＝技が始まって x 秒の瞬間。自分がねらわれているときは、少し大きく、必ず鳴らす
function evBeat(e,c,t){if(e.frz>0||e.hidden)return;const K=EVK[e.type],me=e.remote?Math.hypot(e.pos.x-P.pos.x,e.pos.z-P.pos.z)<22:e.tgt===P,m=me?1.15:.75,a=aAt(.0001),s=(n,k,f,pr)=>evS(n,e.pos,K.g*k,K.f*(f||1),K.r*evR(e),pr);
  if(c===5){if(a){if(e.type==='spider')s('spider_land',.45+.6*(e.landA||.4));else s(e.type==='beetle'||e.type==='queen'?'step_l':'step_m',.8);}return;}
  switch(e.type){
  case 'ant':if(c===1&&a)s('ant_wind',1.05*m,.9,me);else if(c===2&&a)s('ant_snap',.85,.9,me);else if(c===3&&Math.floor(t/.62)!==Math.floor(_b0/.62))s('ant_shake',.9*m,.8,me);break;
  case 'acid':if(a)c===1?s('acid_wind',.95*m,1,me):c===2&&s('acid_spit',1*m,1.1,me);break;
  case 'queen':if(a)c===1?s('queen_roar',1,1,1):c===2&&s('queen_spew',.9,.8,1);break;
  case 'spider':if(a)c===1?s('spider_rise',1*m,1,me):c===2?s('spider_throw',.9*m,1,me):c===3&&s('spider_crouch',.6*m,.8);break;
  case 'wasp':if(c===1&&a)s('wasp_wind',1*m,1,me);break;
  case 'beetle':if(c===1){if(a)s('beetle_snort',.9,1,1);if(aAt(.313)||aAt(.63)||aAt(.947))s('beetle_scrape',.75,.8,1);}else if(a)c===2?s('beetle_roar',1.1,1.2,1):c===3&&s('beetle_horn',.9,1,1);break;
  case 'drone':if(c===1&&a)s('drone_aim',.85*m,1,me);break;
  case 'robot':if(a)c===1?s('robot_charge',.8,.8,1):c===3?s('robot_lift',.9,.7,1):c===4&&evS('robot_step',e.pos,2,50,.78,1);break;}}
// 体が地面に落ちた音（actFall）。大きい敵は、前からある地ひびきも重ねる（false を返す）
function evBody(e,q){if(!EV.v.body)return false;const p=e.cp,s=e.s;if(e.type==='robot'){evS('robot_step',p,1.7,50,.72,1);return false;}if(e.type==='drone')evS('drone_hurt',p,.6,18,.72);
  evS('body',p,Math.min(1.7,.45+.5*q),16+s*5,clamp(1.55/Math.sqrt(s),.55,1.25),s>2.2);return s<4;}
// 弾が当たった音：虫の殻、甲虫のかたい甲、機械の金属。自分の弾は、遠くでも手ごたえが分かるように鳴らす
//   炎・光線・冷気（force<3）は、それぞれの音が鳴り続けるので、ここでは鳴らさない。車両でひいたとき（毎コマ当たる）は、重い音を間をあけて鳴らす
function evHit(e,force,blast,ric){if(blast||force<3||e.hidden||!EV.v.hit_c)return;if(VEH.cur&&force%1){const A=e.A||actNew(e);if(!(A.rm>G.time)){A.rm=G.time+.4;evS('body',e.pos,.7,20,clamp(1.5/Math.sqrt(e.s),.6,1.2),1);}return;}const me=force>=4,n=e.def.mech?'hit_m':e.type==='beetle'?'hit_a':'hit_c';evS(n,_evp.set(e.pos.x,e.pos.y+e.s*.9,e.pos.z),(me?.5:.26)*(n==='hit_a'&&!ric?.6:1),me?34:12,evR(e)*(n==='hit_a'&&!ric?.8:1),0,3);}
// 倒れるとき、体液が飛び散る音
function evBurst(e,p){if(!EV.v.burst)return false;evS('burst',p,.34+.16*Math.min(2.2,e.s),16+e.s*5,clamp(1.5/Math.sqrt(e.s),.55,1.15));return true;}
// 人の足音：かたい地面と、草や土で使い分ける（me=自分）
function evSoft(x,z){if(CAVE)return false;if(MAPTYPE==='forest'||MAPTYPE==='gorge')return true;for(const q of parks)if(x>q[0]&&x<q[0]+32&&z>q[1]&&z<q[1]+32)return true;return false;}
function evFoot(x,y,z,g,me){if(asFoot(x,y,z,g,me))return;if(EV.v.foot_h)evS(evSoft(x,z)?'foot_g':'foot_h',_evp.set(x,y,z),g*(me?.16:.24),me?8:4,1,me,2);}
// 自分の音：一人称と VR の足音（三人称は part_sq.js が、足の着く時に鳴らす）、着地、転がる、弾の入れかえ（手の動きと同じ時に）
function evMe(dt){const V=VEH.cur,p=P.pos;
  if(!V&&!P.downed){const hs=Math.hypot(P.vel.x,P.vel.z);if((VR.on||FP.on)&&P.onGround&&P.rollT<=0&&P.downT<=0&&hs>1.2){const n=Math.floor(P.walk*.2387-.5);if(n!==EV.pw){if(EV.pw!=null)evFoot(p.x,p.y,p.z,.6+.4*Math.min(1,hs/8),1);EV.pw=n;}}
    if(!P.onGround)EV.air+=dt;else{if(EV.air>.3&&P.downT<=0){if(!asLand(p.x,p.y,p.z,Math.min(2.2,1.1+EV.air)))evFoot(p.x,p.y,p.z,Math.min(2.2,1.1+EV.air),1);evS('gear',p,.2,8,1,1,2);}EV.air=0;}
    if(P.rollT>0!==EV.ro){EV.ro=P.rollT>0;if(EV.ro){evS('gear',p,.4,8,1,1,2);asPlay('fk',p.x,p.y+.5,p.z,.2,6,.88,0);}}}
  const w=W.st[W.cur],T=w&&!V&&w.reload>0&&w.kind!=='call'?W.reloadT[W.cur]:0,u=T>0?1-T/w.reload:-1,a=EV.ru;if(u>=0&&a>=0&&a<u)for(const [t,n,r] of SQ.RS(w.model))if(a<t&&u>=t)evS(n,VR.on?_evp.copy(camera.position):p,.5,8,r,1,2);EV.ru=u;}
// 重い足が地面に付いた：いま着いた足の場所（模型の脚と、足並みから計算する）、足のまわりへ押し出される土ぼこり、近いときの地ひびき（VR では画面をゆらさない）
// EVU は [足 1 本の粒の数、広がる速さ、始めと終わりの大きさ、濃さ]
const EVU={robot:[10,5.2,1.2,3.4,1],queen:[6,3.8,1.0,2.8,.95],beetle:[3,2.4,.5,1.5,.85]},EVFT={},_evf=[new V3(),new V3(),new V3()];
function evFeet(e,n){const t=e.type,k=t==='queen'?6:3,F=EVFT[t]||(EVFT[t]=t==='robot'?[[[.9,2.05]],[[-.9,2.05]]]:[0,1].map(o=>EN.h[k].piv.filter(q=>q&&q.m===1&&q.f&&(Math.round(q.ph/Math.PI)&1)===o).map(q=>[q.f[0],q.f[2]])));
  const s=e.s,S=Math.sin(e.yaw),C=Math.cos(e.yaw),st=t==='robot'?0:ENS[k].st*(e.ea>0?e.ea:.8),L=F[n&1];let c=0;for(const [a,b0] of L){const b=b0+st,x=e.pos.x+s*(a*C+b*S),z=e.pos.z+s*(b*C-a*S);_evf[c++].set(x,groundY(x,z),z);}return c;}
function evDust(x,y,z,u,wet){const [N,v,s0,s1,al]=u,h=evSoft(x,z),V=xfOn(),n=V?Math.ceil(N*.6):N,a0=rand(0,6.283),A=(wet?.45:h?.8:1)*al;
  for(let i=0;i<n;i++){const a=a0+(i+rand(-.3,.3))/n*6.283,q=v*rand(.75,1.25),X=x+Math.cos(a)*s0*.6,Z=z+Math.sin(a)*s0*.6,t=rand(.85,1.35);
    if(V)xfAdd({k:1,f0:0,x:X,y,z:Z,vx:Math.cos(a)*q*1.3,vy:rand(.1,.4),vz:Math.sin(a)*q*1.3,drag:2.2,s0:s0*1.5,s1:s1*1.6,life:t*(VR.on?1.2:1),al:A*.5,roll:rand(-.6,.6),r:wet?.36:h?.26:.32,g:wet?.38:h?.22:.30,b:wet?.40:h?.16:.27,gy:y-.3});
    else{addFX(SMOKE,X,y+s0*.25,Z,Math.cos(a)*q,rand(.2,.6),Math.sin(a)*q,s0,s1*rand(.85,1.15),t,'dust');const f=SMOKE.list[SMOKE.list.length-1];f.al=A;f.c=EVD[wet?2:h?1:0];}}}
const EVD=[[.80,.76,.69],[.70,.62,.48],[.76,.79,.82]]; // 固い地面、草や土、ぬれた道
// 戻り値は、いちばん近くに着いた足の場所（足音をそこから鳴らす）
function evStomp(e,n,d2,k,L){const c=evFeet(e,n);let q=e.pos,m=1e9;for(let i=0;i<c;i++){const f=_evf[i],d=f.distanceToSquared(L);if(d<m){m=d;q=f;}if(d2<6400&&Math.abs(f.y-e.pos.y)<3)evDust(f.x,f.y+.1,f.z,EVU[e.type],WETU.value>0);}
  if(k&&!VR.on&&d2<2025)G.shake=Math.max(G.shake||0,k*(1-Math.sqrt(d2)/45));return q;}
function evFrame(dt){if(!AC)return;asFrame(dt);if(!EV.raw){if(EN.ok)evLoad();return;}const S=G.state;if(S!=='playing'&&S!=='win'&&S!=='over')return;
  if(EV.st!==WAVES){EV.st=WAVES;EV.sa=EV.sb=EV.sw=null;const s=JSON.stringify(WAVES);evNeed('all');for(const t in EVK)if(s.includes('"'+t+'"'))evNeed(t);}
  EV.tk=Math.min(8,EV.tk+dt*13);EV.ts=Math.min(4,EV.ts+dt*9);EV.tf=Math.min(3,EV.tf+dt*9);EV.th=Math.min(3,EV.th+dt*13);if(S==='playing')evMe(dt);const L=evEar(),F=EV.fl,nE=enemies.length;F.length=0;let a=0,ax=0,ay=0,az=0,b=0,bx=0,by=0,bz=0,w=0,wx=0,wy=0,wz=0,wn=0,nc=0,ch=0;
  for(const e of enemies){const A=e.A,t=e.type,K=EVK[t];if(!A||!K||e.hidden)continue;if(!EV.got[t])evNeed(t);const p=e.pos,dx=p.x-L.x,dy=p.y-L.y,dz=p.z-L.z,d2=dx*dx+dy*dy+dz*dz;
    if(e.dead){if(A.vt>0&&A.td>A.vt){A.vt=A.vt<1.8&&RND$()<.5?rand(2.6,4.4):0;if(d2<625&&!(e.gone>0))evS('twitch',e.cq?e.cp:p,.5,8,clamp(1.5/Math.sqrt(e.s),.6,1.2));}continue;}
    if(e.frz>0)continue;const c=A.c,busy=c||e.stag>.1||e.down>0||e.tum;
    // 気づいた声、ふだんの声（群れが大きいほど、1 匹あたりは減らす）
    if(A.vi==null){A.vi=rand(.5,9);A.vg=e.aggro;}else if(e.aggro&&!A.vg){A.vg=true;if(K.al&&(K.g>1.2||RND$()<.55))evS(K.al,p,K.g*.95,K.f*1.2,K.r*evR(e),K.g>1.2);A.vi=rand(3,8);}
    if((A.vi-=dt)<=0){A.vi=rand(4,11)*(e.aggro?1:1.7)*(1+nE/22);if(!busy&&d2<8100&&EV.v[K.v+'_idle'])evS(K.v+'_idle',p,K.g*(e.aggro?.55:.38),K.f*.8,K.r*evR(e));}
    if(e.def.fly){if(d2<14400){w+=1/(1+d2/900);const q=1/(1+d2/900);wx+=p.x*q;wy+=p.y*q;wz+=p.z*q;wn++;const y=d2*(A.vl?.6:1);let i=F.length;if(i<3||y<F[2].y){while(i>0&&F[i-1].y>y)i--;F.splice(i,0,{y,e,t});if(F.length>3)F.pop();}}A.vl=0;continue;}
    const gnd=e.onGround&&!e.climb&&!(e.down>0)&&!e.tum,fly=!e.onGround&&(e.tum||e.down>0);if(!fly&&A.vu&&e.onGround)evS('body',p,.75*Math.min(1.6,e.s/1.8),14+e.s*4,clamp(1.6/Math.sqrt(e.s),.6,1.25));A.vu=fly; // 爆発で飛ばされて、落ちた
    if(t==='spider'){const air=!e.onGround&&!e.climb&&!(e.down>0);if(air&&!A.va&&(e.remote?e.nvy||0:e.vel.y)>4)evS('spider_leap',p,.85,20,evR(e));A.va=air;if(gnd&&d2<1600){const q=(.25+Math.min(1,A.tr||0))/(1+d2/64);b+=q;bx+=p.x*q;by+=p.y*q;bz+=p.z*q;}continue;}
    if(t==='beetle'&&c===2&&d2<8100&&ch<2){ch++;aLoop('eb'+(A.id||(A.id=++EV.id)),'ebeetleL',1.05,1,p,24);}
    // 足音：足が付く時（足並みが半周するたび）に合わせる
    const g=(e.gait||0)*ENS[t==='queen'?6:e.def.mesh].K+(A.gp||0)+(e.phase||0),n=Math.floor((t==='robot'?g-1.571:g)/Math.PI),o=A.vs;
    if(t==='ant'||t==='acid'){if(gnd&&e.moving>.08&&d2<3600){const q=e.moving/(1+d2/144);a+=q;ax+=p.x*q;ay+=p.y*q;az+=p.z*q;}if(d2<196)nc++;}
    if(n!==o){A.vs=n;if(o!=null&&gnd&&Math.abs(n-o)<3&&e.moving>.1){if(t==='robot')evS('robot_step',evStomp(e,n,d2,.10,L),1.45,42,1,1);else if(t==='queen')evS('step_l',evStomp(e,n,d2,.12,L),1.45,42,1,1);else if(t==='beetle'){if(c!==2)evS('step_m',evStomp(e,n,d2,0,L),1,20,1,0,1);}else if(d2<36||d2<196&&EV.nc<4)evS('step_s',p,.50,7,evR(e)*(t==='acid'?.92:1.05),0,1);}}
    if(t==='robot'){const h=Math.floor(g/Math.PI);if(h!==A.vh){if(A.vh!=null&&gnd&&e.moving>.1)evS('robot_servo',p,.42,16,1);A.vh=h;}}}
  EV.nc=nc;
  // 羽の音：近い 3 匹は 1 匹ずつ、残りは群れとしてまとめて 1 つ
  for(const {e,t} of F){const A=e.A;A.vl=1;const dr=t==='drone',up=clamp((e.vel.y||0)*.012,-.10,.12)+(A.c===1?.10*(A.u||0):0);aLoop('ef'+(A.id||(A.id=++EV.id)),dr?'edroneL':'ewaspL',dr?.40:.50,(1+up)*evR(e)*(.94+.12*((e.phase||0)*3.7%1)),e.pos,dr?13:11);}
  const mix=(k,x,y,z,q,g,nm)=>{const o=EV[k]||(q>0?EV[k]={p:new V3(x/q,y/q,z/q),g:0}:null);if(!o)return;const h=Math.min(1,dt*2.2);if(q>0){o.p.x+=(x/q-o.p.x)*h;o.p.y+=(y/q-o.p.y)*h;o.p.z+=(z/q-o.p.z)*h;}o.g+=((q>0?g:0)-o.g)*Math.min(1,dt*4);if(o.g>.012)aLoop('em'+k,nm,o.g,1,o.p,1e5);};
  mix('sa',ax,ay,az,a,Math.min(.5,Math.sqrt(a)*.22)*(AS.g.sskitL||1),'eskitL');mix('sb',bx,by,bz,b,Math.min(.35,Math.sqrt(b)*.16),'espidL');
  mix('sw',wx,wy,wz,wn>3?w:0,Math.min(.34,Math.sqrt(Math.max(0,wn-3))*.075*w/Math.max(1,wn)*2),EV.got.wasp?'ewaspL':'edroneL');}
// 前からある電子音（向きも距離も無い）は、新しい音があるときは鳴らさない
{const q=sfx.spit,r=sfx.roar,h=sfx.hurt,l=sfx.reload;
 sfx.hurt=d=>{if(!EV.v.sol_hit||!AC)return h.call(sfx);const T=AC.currentTime,g=clamp((d||8)/P.maxhp*9,.2,1);if(EV.ht>T&&g<=EV.hg)return;EV.ht=T+.18;EV.hg=g;playS(EV.v.sol_hit[RND$()*EV.v.sol_hit.length|0],{gain:.3+.6*g,rate:rand(.94,1.06)});};
 sfx.reload=()=>{if(!EV.v.sol_mag0)l.call(sfx);}; // 手の動きに合わせて evMe が鳴らす
 sfx.spit=()=>{if(!EV.v.acid_spit&&!EV.v.queen_spew)q.call(sfx);};
 sfx.roar=()=>{if(EV.v.queen_roar){if(!enemies.some(e=>e.type==='queen'&&e.dead&&e.deathT>13))playS(EV.v.queen_roar[0],{gain:.6,rate:.82,lp:2400});}else r.call(sfx);};}
