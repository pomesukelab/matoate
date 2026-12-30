/* ===== 足回りの音：履帯、エンジン、足音 =====
   音は asset/snd/ashi_snd.py が、だれでも使える録音（CC0）の粒と計算を合わせて作った fp/x/ashi.bin。読めないうちは、前の音（part_tank.js の tkSound、part_evo.js の foot_h など）で鳴る
   履帯は左右 1 本ずつ鳴らす（曲がるときは、外側が速く、内側がおそい）。速さごとの 4 つの音のうち、となり合う 2 つを混ぜる。エンジンも、回り方のちがう 3 つを混ぜる
   人の足音は、足もとの種類（asSurf）で変える。敵の足音（step_s など）は、名前ごと置きかえる */
const AS={h:null,raw:null,o:0,ld:0,rt:0,got:{},v:{},g:{},la:{},q:[],pm:0,ft:0,n:0,t:0};
const ASG={foot:['fa','fs','fg','fw','fk','fl'],iron:['fm'],wild:['fh'],cave:['fr','fg','fw','fs','fa','fm','fk','fl'],ant:['step_s','step_m','skitL'],acid:['step_s','step_m','skitL'],beetle:['step_m','step_l'],queen:['step_l'],robot:['robot_step'],tank:['trk','scrL','grsL','grhL','grwL','eng','turL','tclk','tgo','tstp'],car:['eng','tyrL','grsL','grwL','turL']};
async function asLoad(){if(AS.ld||performance.now()<AS.rt)return;AS.ld=1;AS.rt=performance.now()+20000;try{const q=await fetch('fp/x/ashi.bin');if(!q.ok)throw new Error('ashi '+q.status);const b=await q.arrayBuffer(),n=new DataView(b).getUint32(0,true);AS.h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));AS.o=4+n;AS.raw=b;}catch(e){AS.ld=0;console.warn('足の音',e);}}
// h の中身は [始まり, 長さ, つなぎ目のない音なら秒数, 鳴らすときの倍率, 別のファイルの物ならその中身（part_gare.js）]。読みほどいたあとの片づけ（asFit）は、コマが止まらないように、1 つずつ間をあけてする
function asDec(k){const [o,l,,,R]=AS.h[k],s=R?o:AS.o+o;AS.n++;AC.decodeAudioData((R||AS.raw).slice(s,s+l),b=>{AS.q.push([k,b]);if(!AS.pm){AS.pm=1;asPump();}},()=>{AS.n--;});}
function asPump(){const q=AS.q.shift();if(!q){AS.pm=0;return;}const k=q[0],[,,L,g]=AS.h[k],[b,t]=asFit(k,q[1],L);AS.n--;setTimeout(asPump,14);
  if(L){SFX.buf['a_s'+k]=b;SFX.off['a_s'+k]=t;ARM.lp['s'+k]=L;AS.g['s'+k]=g;if(k==='skitL'){SFX.buf.a_eskitL=b;SFX.off.a_eskitL=t;ARM.lp.eskitL=L;}return;}
  const n=k.replace(/\d+$/,''),nm='s_'+k;SFX.buf[nm]=b;SFX.off[nm]=t;AS.g[nm]=g;(AS.v[n]=AS.v[n]||[]).push(nm);if(EV.v[n]!==AS.v[n]&&/step/.test(n))EV.v[n]=AS.v[n];}
// 使う記憶を減らす：前と後の聞こえない所を切り、高い音の少ない物（ASH）は、標本の数を半分にする。ASF は、半分にするときの重み（鳴らすときに弱まる高い音を、先に少し持ち上げておく。9kHz まで ±0.2dB）
const ASH=/^(trk|eng|scr|tur|tyr|gr|tclk|tgo|tstp|step_[ml]|robot|skit|k[a-z]\d)/,ASF=[.768,.3596,-.1926,-.1504,.0915,.0525,-.0446];
function asFit(k,b,L){const c=b.getChannelData(0),R=b.sampleRate,E=c.length-8;let i=0,e=E,m=0;while(i<Math.min(E,6000)&&Math.abs(c[i])<=.012)i++;i=Math.max(6,i-6);
  if(L)e=Math.min(E,i+Math.ceil((L+.1)*R)+99);else{for(let j=i;j<E;j++){const a=Math.abs(c[j]);if(a>m)m=a;}m*=.004;while(e>i+2000&&Math.abs(c[e])<m)e--;e=Math.min(E,e+400);}
  const h=ASH.test(k),n=h?(e-i)>>1:e-i,[A,B,C,D,F,G,H]=ASF;let q;try{q=AC.createBuffer(1,n,h?R/2:R);}catch(x){return [b,i/R];}const d=q.getChannelData(0);
  if(h)for(let j=0,z=i;j<n;j++,z+=2)d[j]=A*c[z]+B*(c[z-1]+c[z+1])+C*(c[z-2]+c[z+2])+D*(c[z-3]+c[z+3])+F*(c[z-4]+c[z+4])+G*(c[z-5]+c[z+5])+H*(c[z-6]+c[z+6]);else d.set(c.subarray(i,e));
  if(!L)for(let j=0;j<200;j++)d[n-1-j]*=j/200;return [q,0];}
function asNeed(t){if(AS.got[t]||!AS.raw||!AC||t[1]==='_'&&!GR.ok)return;AS.got[t]=1;for(const p of ASG[t])if(!AS.got['/'+p]){AS.got['/'+p]=1;for(const k in AS.h)if(k.startsWith(p))asDec(k);}}
// 毎コマ：要る音だけを読みほどく。敵の足音は、その作戦に出る種類だけ（EV.got）、車両の音は、近くに車両があるときだけ
function asFrame(dt){if(!AC)return;if(!AS.raw){if(EN.ok)asLoad();return;}if((AS.t-=dt)>0)return;AS.t=.5;grTick();asNeed(CAVE?'cave':'foot');for(const t in EV.got)if(ASG[t])asNeed(t);if(!CAVE&&!AS.got.iron&&bridges.some(b=>b.vst))asNeed('iron');if(NXG.on)asNeed('wild');
  for(const v of VEH.list)if(!v.dead&&(v===VEH.cur||v===coMaV()||Math.hypot(v.pos.x-P.pos.x,v.pos.z-P.pos.z)<70))asNeed(v.kind==='tank'?'tank':'car');}
// ---- 足もとの種類（新しい地底は part_cwl.js の cwSurf）：fr 地底の岩、fm 鉄の階段、fg がれき、fw 川、fs 土と草、fa かたい道と屋上
function asSurf(x,y,z){if(CAVE)return CW.D?cwSurf(x,y,z):'fr';const g=groundY(x,z);if(y>g+.16)for(const b of bridges)if(b.vst&&b.alive&&x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ)return 'fm';
  const t=atTop(x,z);if(t>g+.04&&y<t+.45)return 'fg';if(y>g+.3)return 'fa';return vtRiv(x,z)?'fw':evSoft(x,z)||vtSoil(x,z)?'fs':'fa';}
// 足もとのしげみ（part_under.js の升目の一覧）：近くに生えている株の大きさの合計
function asBush(x,z){if(!UND.ok||UND.B)return 0;const i=Math.floor(x/UND.T),j=Math.floor(z/UND.T),L=UND.Q.get(i*4096+j);let k=0;if(L)for(const A of L)for(let o=0;o<A.length;o+=8)if((A[o]-x)**2+(A[o+2]-z)**2<.55)k+=A[o+4];return k;}
function asPlay(n,x,y,z,g,f,rate,pan){const v=AS.v[n];if(!v)return false;let i=Math.random()*v.length|0;if(v.length>1&&i===AS.la[n])i=(i+1)%v.length;AS.la[n]=i;const nm=v[i],G=g*(AS.g[nm]||1),r=(rate||1)*rand(.96,1.05);if(pan!=null&&!VR.on)return playS(nm,{gain:G,rate:r,pan});return playAt(nm,_evp.set(x,y,z),{gain:G,ref:f,rate:r});}
// 1 歩（g＝足の強さ .5〜1、me＝自分）。左右の足で、高さと向きを少し変える。ぬれた道では、水の音を少し足す
function asFoot(x,y,z,g,me){const n=asSurf(x,y,z);if(!AS.v[n]||!AC)return false;const L=evEar(),d=Math.hypot(x-L.x,y-L.y,z-L.z);if(!me){if(d>26||EV.tf<1)return true;EV.tf--;}
  const s=(AS.ft^=1)?1:-1,r=(1+s*.022)*(.93+.07*g),pan=me?s*.09:null,q=g*(me?.36:.32)*(n==='fm'?1.6:1),f=5;asPlay(n,x,y,z,q,f,r,pan);if(n==='fa'&&WETU.value>0&&y<groundY(x,z)+.3)asPlay('fw',x,y,z,q*.42,f,r*1.12,pan);if(CAVE&&CW.D&&CWGW.w>0)asPlay('fw',x,y,z,q*CWGW.w,f,r*.84,pan);
  if(n==='fs'&&d<16){const b=asBush(x,z);if(b>.3)asPlay('fh',x,y+.3,z,q*(.30+.30*Math.min(1,b*.6)),f,r,pan);}
  if(me||d<7)asPlay('fk',x,y+.9,z,(me?.075:.06)*g*g,f,rand(.94,1.08),pan);return true;}
function asLand(x,y,z,k){if(!AS.v.fl)return false;const n=asSurf(x,y,z);asPlay('fl',x,y,z,.24*k,6,1,0);asPlay(n,x,y,z,.20*k,6,.88,0);return true;}
// ---- 車両 1 台（乗っている車両か、相方の車両）
const ASE=[38,78,122],ASV=[1.5,3.2,6,10.5],ASN={e:['seng0L','seng1L','seng2L'],t:['strk0L','strk1L','strk2L','strk3L']},ASK={tank:1,scout:1.42,apc:1.10,mlrs:1.05};
const _asP=[new V3(),new V3(),new V3()],asG=n=>AS.g[n]||1;
// となり合う 2 つを混ぜる。e＝音の高さを、速さにどれだけ合わせるか（1 でぴったり）
function asMix(id,N,R,f,g,p,ref,e,k,so){let i=0;while(i<N.length-2&&f>R[i+1])i++;const t=clamp((f-R[i])/(R[i+1]-R[i]),0,1)*1.5708,a=Math.cos(t),b=Math.sin(t);if(a>.03)aLoop(id+i,N[i],g*a,k*Math.pow(Math.max(.05,f/R[i]),e),p,ref,so,id);if(b>.03)aLoop(id+(i+1),N[i+1],g*b,k*Math.pow(f/R[i+1],e),p,ref,so,id);}
// 新しい音の用意ができているか。できていれば、前の音を消して、こちらに替える
function asOn(on){if(!AS.got.tank&&!AS.got.car||!SFX.buf.a_seng2L||!SFX.buf.a_sgrwL)return false;let S=TK.snd;if(S&&S.out){const T=AC.currentTime;S.out.gain.setTargetAtTime(0,T,.12);for(const o of [...S.O.map(q=>q[0]),S.nb,S.kn,S.tb,S.ts,S.mo])try{o.stop(T+1);}catch(e){}TK.snd=S=null;}
  if(!on)TK.snd=null;else if(!S)TK.snd=asNew();return true;}
const asNew=()=>({nw:1,rpm:0,on:0,mv:0,gs:0,gh:0,gw:0,tr:0,ck:1,sf:'fa',st:0,ls:0,th:0,q:0});
// 自分も車両に乗っているときに、そばを走る相方の車両
function asMate(dt){const v=VEH.cur&&coMaV();if(!v||v===VEH.cur||v.dead||Math.hypot(v.pos.x-P.pos.x,v.pos.z-P.pos.z)>120){AS.s2=null;return;}asVeh(v,dt,0,AS.s2=AS.s2||asNew(),'b');}
// id＝鳴らす音の名前の頭（a は 1 台目、b は、自分も乗っているときの相方の車両）
function asVeh(v,dt,tr,S,id){const own=v===VEH.cur,D=vkD(v),tk=v.kind==='tank',sp=Math.abs(v.spd),wy=v.wy||0,aw=Math.abs(wy),th=Math.abs(v.thr||0),load=clamp(th*.55+sp/(D.spd||11)*.55+aw*(tk?.35:.05),0,1.15);
  S.rpm+=(load-S.rpm)*Math.min(1,dt*(load>S.rpm?1.6:1.1));S.on=Math.min(1,S.on+dt*2.2);S.th+=(th-S.th)*Math.min(1,dt*5);const m=S.on*(own?1:.9),ref=22,far=!own&&(id==='b'||Math.hypot(v.pos.x-P.pos.x,v.pos.z-P.pos.z)>30);
  const hx=Math.sin(v.yaw),hz=Math.cos(v.yaw),up=own&&!VR.on,at=(o,x,y,z)=>o.set(v.pos.x+hz*x+hx*z,up?P.pos.y+3.2:v.pos.y+y,v.pos.z-hx*x+hz*z),one=(n,g,r)=>own&&!VR.on?asPlay(n,0,0,0,g,20,r,0):asPlay(n,v.pos.x,v.pos.y+.6,v.pos.z,g,24,r);
  // エンジン
  asMix(id+'e',ASN.e,ASE,38+S.rpm*73,m*(.35+.11*S.rpm+.06*S.th),own&&!VR.on?null:at(_asP[2],0,1,tk?-2.6:1.2),ref,1,ASK[v.kind]||1);
  if(tr>S.tr)S.tr=tr;else S.tr+=(tr-S.tr)*Math.min(1,dt*7);if(S.tr>.05&&SFX.buf.a_sturL)aLoop(id+'tu','sturL',m*asG('sturL')*clamp(S.tr*.34,0,.15),.78+Math.min(1,S.tr)*.4,own?null:_asP[2],ref);
  // 地面の種類
  if((S.st-=dt)<=0){S.st=.25;S.sf=asSurf(v.pos.x,v.pos.y,v.pos.z);}const s=Math.min(1,sp/9),w=S.sf==='fw',o=S.sf==='fs'||S.sf==='fg',j=Math.min(1,dt*4),G=(k,q)=>S[k]+=(q-S[k])*j;G('gw',w?.42*Math.pow(s,.6):0);G('gs',o?.30*Math.pow(s,.8)+(tk?aw*.22:0):0);G('gh',!w&&!o&&tk?.16*Math.pow(s,.8)+aw*.08:0);
  if(!far){if(S.gw>.015)aLoop(id+'gw','sgrwL',m*S.gw,.85+s*.3,own?null:_asP[2],ref);if(S.gs>.015)aLoop(id+'gs','sgrsL',m*S.gs,.75+s*.4,own?null:_asP[2],ref);if(S.gh>.015&&SFX.buf.a_sgrhL)aLoop(id+'gh','sgrhL',m*S.gh,.75+s*.45,own?null:_asP[2],ref);}
  if(!tk){if(sp>.6&&SFX.buf.a_styrL)aLoop(id+'ty','styrL',m*.44*Math.pow(Math.min(1,sp/18),.8),.72+.5*Math.min(1,sp/20),own?null:_asP[2],ref);return;}
  // 履帯：左と右
  const lv=[Math.abs(v.spd-wy*1.47),Math.abs(v.spd+wy*1.47)],mv=Math.max(lv[0],lv[1]);if(far)lv[0]=lv[1]=(lv[0]+lv[1])/2;
  for(let i=0;i<(far?1:2);i++){const q=lv[i];if(q<.06)continue;asMix(id+'t'+i,ASN.t,ASV,q,m*(far?1.3:1)*Math.min(1,q/.55)*(.17+.33*Math.pow(Math.min(1,q/11),.7)),at(_asP[i],far?0:i?-1.47:1.47,.5,0),ref,.6,i?1.012:1,i?1.31:.12);}
  if(aw>.04&&SFX.buf.a_sscrL)aLoop(id+'sc','sscrL',m*asG('sscrL')*Math.pow(Math.min(1,aw/.55),1.4)*(.24-.17*Math.min(1,sp/8)),.85+aw*.3,own?null:_asP[2],ref);
  // 動き出し、止まりぎわ、ときどき大きく鳴る板
  if(S.mv<.2&&mv>.35&&time-S.q>1.2)one('tgo',.34,1);if(mv>.35)S.mv=1;else if(mv<.12)S.mv=0;if(mv>.35)S.q=time;
  if(S.ls>=2.05&&sp<2.05&&th<.08&&aw<.3)one('tstp',.36,1);S.ls=sp;
  if((S.ck-=dt*Math.min(1.4,mv/3))<=0){S.ck=rand(.5,2.4);one('tclk',rand(.10,.30)*(.6+.4*Math.min(1,mv/8)),rand(.9,1.12));}}
