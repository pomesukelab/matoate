
// ================= 作戦の途中のセーブ =================
// 街は「種」（SV.seed）から同じ物をもう一度作れるので、保存するのは変わった所だけ（敵、味方、弾数、壊れた建物、動いた車、置いた地雷など）。
//   m … 自分で押したセーブ　a … 自動（波の始まり、一時停止、画面を閉じたとき）。どちらも作戦ごとに 1 つ
// 1 つの保存は「見出しの JSON ＋ 改行 ＋ 中身の JSON」。一覧では見出しだけを読む。
// SV の中身（patch_save.py で、rs() のそばに作る）
//   seed 一人のときの街の種　vs 階段の作り方（patch_save.py）　K 保存の名前の頭　L 見出しの一覧　res これから再開する中身　cur 再開している中身　busy 街を作っている間（保存しない）
//   run この出撃の番号　due 自動セーブまでの秒　ride 乗り直す車両　rf 増援が着いたか　t0 この画面で始めた時刻（G.time）　bh,p0,rl 作ったばかりの街（建物の体力、車の場所、階段の手すり）
const SVPK=['heal','armor','weapon'];
function svR(v,k){return Math.round(v*k)/k;}
function svHead(h){return h&&h.v===1&&MISSIONS[h.m]&&DIFFS[h.d]?h:null;}
function svList(){ // 作戦の番号 → {m:見出し, a:見出し}
  if(SV.L)return SV.L;const L=SV.L={};
  try{for(let j=0;j<localStorage.length;j++){const k=localStorage.key(j);if(!k||!k.startsWith(SV.K))continue;const s=localStorage.getItem(k);let h=null;try{h=svHead(JSON.parse(s.slice(0,s.indexOf('\n'))));}catch(e){}
    if(h)(L[h.m]=L[h.m]||{})[k.slice(SV.K.length)[0]]=h;}}catch(e){}
  return L;}
// 新しいほうの保存。i を省くと、全部の作戦の中でいちばん新しいもの
function svBest(i){let b=null;const L=svList();for(const m in L){if(i!=null&&+m!==i)continue;for(const k of ['m','a']){const h=L[m][k];if(h&&(!b||h.t>b.h.t))b={k,i:+m,h};}}return b;}
function svLabel(h){return h.x?'敵は全滅、撤収中':`WAVE ${h.w+1}/${h.n}`;}
function svWhen(t){const d=new Date(t),z=n=>String(n).padStart(2,'0');return `${d.getMonth()+1}/${d.getDate()} ${d.getHours()}:${z(d.getMinutes())}`;}
function svDel(k,i){try{localStorage.removeItem(SV.K+k+'.'+i);}catch(e){}const q=svList()[i];if(q){delete q[k];if(!q.m&&!q.a)delete SV.L[i];}}
function svClear(){const L=svList();for(const i of Object.keys(L))for(const k of ['m','a'])svDel(k,i);try{localStorage.removeItem('hf.sv1x');}catch(e){}}
function svEnds(add){ // 終わった出撃の控え {出撃の番号＋種類: 終わった時刻}。端末を引き継ぐときに、もう終わった作戦のセーブが戻ってこないようにする（part_sync.js）
  let X={};try{X=JSON.parse(localStorage.getItem('hf.sv1x'))||{};}catch(e){}if(!add)return X;for(const k in add)if(/^[a-z0-9]{2,17}$/.test(k)&&add[k]>(X[k]||0)&&add[k]<1e14)X[k]=+add[k];
  X=Object.fromEntries(Object.entries(X).sort((a,b)=>b[1]-a[1]).slice(0,80));try{localStorage.setItem('hf.sv1x',JSON.stringify(X));}catch(e){}return X;}
function svRead(k,i){let R=null;try{const s=localStorage.getItem(SV.K+k+'.'+i),j=s.indexOf('\n');R=svHead(JSON.parse(s.slice(0,j)))&&JSON.parse(s.slice(j+1));if(!R||R.m!==i||!R.g||!R.p||!R.w)R=null;}catch(e){R=null;}return R;}

// ---- 保存 ----
function svBase(){ // 作ったばかりの街を覚える。あとで、変わった所だけを見つけるため
  SV.bh=Float32Array.from(buildings,b=>b.hp);SV.p0=props.map(p=>{const q=propPos(p);return {p,x:q.x,z:q.z,y:p.mesh.rotation.y};});
  SV.rl=new Set(buildings.flatMap(b=>b.stairs?b.stairs.bx:[]));} // 階段の手すりは、建物といっしょに消えるので保存しない
const svKey=(x,z)=>Math.round(x*10)+','+Math.round(z*10); // 小さな物と車は、作ったときの場所で見分ける。階段の作り方やゲームの版がちがって、並びが少し変わっていても戻せる
function svSnap(){
  const R=svR,V=VEH.cur,x=G.extract>0,al=enemies.filter(e=>!e.dead),et=[...new Set(al.map(e=>e.type))],c=[],b=[],bd=[],s={},on=new Set(props);
  buildings.forEach((q,i)=>{if(SV.rl&&SV.rl.has(q))return;const X=Math.round((q.minX+q.maxX)*5),Z=Math.round((q.minZ+q.maxZ)*5);if(q.state)b.push(i,X,Z);else if(SV.bh&&q.hp<SV.bh[i]-.5)bd.push(i,X,Z,Math.round(q.hp));});
  for(const n in BK){const L=[];for(const it of BK[n].items)if(!it.alive)L.push(Math.round(it.x*10),Math.round(it.z*10));if(L.length)s[n]=L;}
  (SV.p0||[]).forEach(o=>{const p=o.p,i=[Math.round(o.x*10),Math.round(o.z*10)];if(!on.has(p)){c.push([...i,4]);return;}const q=propPos(p),r=propQuat(p),f=(p.burnt?1:0)|(p.sq?2:0);
    if(f||Math.hypot(q.x-o.x,q.z-o.z)>.12||Math.abs(r.x)+Math.abs(r.z)>.06||Math.abs(r.w-Math.cos(o.y/2))>.02&&Math.abs(r.w+Math.cos(o.y/2))>.02)c.push([...i,f,R(q.x,100),R(q.y,100),R(q.z,100),R(r.x,1e3),R(r.y,1e3),R(r.z,1e3),R(r.w,1e3)]);});
  return {v:1,m:stageIdx,d:diffIdx,run:SV.run,seed:NET.seed!=null?NET.seed:SV.seed,vs:svIron(),
    g:{w:G.wave,s:G.siteIdx|0,f:(G.fronts||[]).map(a=>R(a,100)),t:R(G.waveT||0,10),c:G.clearing?1:0,q:G.sudden?1:0,b:R(G.breakT||0,10),r:G.warned?1:0,e:G.cleared?1:0,p:x?[]:G.pending||[],rf:G.reinf?SV.rf?2:1:0,
      x:x?Math.max(0,(G.ext?G.ext.i:1)-1):-1,T:R(G.time,10),k:G.kills,h:Math.round(G.dmgTaken||0),a:G.armorGain||0,n:G.newW||[],o:Object.keys(G.seenT||{})},
    p:[R(P.pos.x,100),R(P.pos.y,100),R(P.pos.z,100),R(P.yaw,1e3),R(P.pitch,1e3),R(P.hp,10)],
    w:{s:W.slots,a:W.ammo,c:W.cur,r:W.reloadT.map(t=>R(Math.max(0,t),10))},
    n:npcs.filter((n,i)=>n.alive||i<NPC_DEFS.length).map(n=>{const h=n.wait?n.home:NPCCMD.hold?n.hold:null;return [n.name,R(n.pos.x,10),R(n.pos.y,10),R(n.pos.z,10),R(n.yaw,100),n.alive?Math.max(1,Math.round(n.hp)):0,n.maxhp,n.grp|0,n.wait?1:0,n.extra?1:0,h?R(h.x,10):0,h?R(h.z,10):0,h?1:0,n.wpn||0];}),
    h:NPCCMD.hold?1:0,sl:squadSlot,
    et,e:al.map(e=>[et.indexOf(e.type),R(e.pos.x,10),R(e.pos.y,10),R(e.pos.z,10),R(e.yaw,100),R(e.hp,10),e.aggro?1:0,e.cs||0]),
    k:pickups.map(q=>[SVPK.indexOf(q.kind),R(q.m.position.x,10),R(q.m.position.y,10),R(q.m.position.z,10),q.big?1:0]),
    V:VEH.list.map(v=>[v.kind,R(v.pos.x,100),R(v.pos.y,100),R(v.pos.z,100),R(v.yaw,1e3),R(v.turYaw,1e3),R(v.pitch,1e3),R(v.hp,10),v.ammo|0,v.mag|0,R(v.rl||0,10),R(v.cd||0,10),v.dead?1:0,v.mgA===undefined?-1:v.mgA,R(Math.max(0,v.mgR||0),10)]),vc:V?VEH.list.indexOf(V):-1,vm:V&&V.mg?1:0,
    b,bd,r:bridges.map((q,i)=>q.alive||q.fixed?null:[i,Math.round(q.c.x*10),Math.round(q.c.z*10)]).filter(Boolean),s,c,arm:armSave()};}
function svCan(){return (G.state==='playing'||G.state==='paused')&&!SV.busy&&!VR.loading&&NET.role!=='guest'&&(!P.downed&&P.hp>0||isWon());}
function svPut(k){ // 保存する。できたら見出しを返す
  if(!svCan())return null;let s,h;
  try{const o=svSnap();h={v:1,t:Date.now(),m:o.m,d:o.d,w:o.g.w,n:WAVES.length,x:o.g.x>=0?1:0,vr:VR.on?1:0,run:o.run};s=JSON.stringify(h)+'\n'+JSON.stringify(o);}catch(e){console.warn('セーブ',e);return null;}
  const K=SV.K+k+'.'+h.m,put=()=>{try{localStorage.setItem(K,s);return true;}catch(e){return false;}};
  let ok=put();while(!ok){let q=null;const L=svList();for(const m in L)if(L[m].a&&+m!==h.m&&(!q||L[m].a.t<q.t))q=L[m].a;if(!q)break;svDel('a',q.m);ok=put();} // いっぱいなら、ほかの作戦の自動セーブを古い順に消す
  if(!ok)return null;const L=svList();(L[h.m]=L[h.m]||{})[k]=h;return h;}
function svAuto(){SV.due=0;if(svCan()&&(G.wave>0||G.kills>0||G.time>20)&&G.time-SV.t0>3)svPut('a');}
function svManual(){const h=svPut('m');if(h)try{if(navigator.storage&&navigator.storage.persist&&!/Firefox/.test(navigator.userAgent))navigator.storage.persist().catch(()=>{});}catch(e){} // 勝手に消さないよう、ブラウザに頼む
  return h;}
function svEnd(win){ // 勝ったら、この作戦の続きは要らない。負けたら自動セーブだけを消す（自分で押したセーブからは、やり直せる）
  if(NET.role==='guest')return;SV.due=0;SV.ride=null;const q=Object.assign({},svList()[stageIdx]);
  const X={[SV.run+'a']:Date.now()};if(win)X[SV.run+'m']=Date.now();
  for(const k of ['a','m'])if(q[k]&&(q[k].run===SV.run?win||k==='a':win&&q[k].d===diffIdx)){X[q[k].run+k]=Date.now();svDel(k,stageIdx);}
  svEnds(X);}

// ---- 再開 ----
function svBegin(){ // startGame の始め
  syLeave();const R=SV.cur=SV.res;SV.res=null;SV.ride=null;SV.due=0;SV.rf=0;SV.t0=0;SV.busy=true;SV.run=R?R.run:Math.random().toString(36).slice(2,9);SV.seed=NET.seed!=null?null:R?R.seed:(Math.random()*1e9)|0;SV.vs=R?R.vs|0:0;}
function svFlow(){ // startWave(0) の代わり
  const R=SV.cur;if(!R){startWave(0);SV.busy=false;return;}
  try{svState(R);}catch(e){svBroken(R,e);}
  if(!VR.on)svFinish();}
function svFinish(){ // 街を、保存したときの姿にする。VR では、街の形をまとめたあとで呼ぶ
  const R=SV.cur;if(!R)return;SV.quiet=true;try{svWorld(R);}catch(e){console.warn('セーブの街',e);}SV.quiet=false;clearDebris();try{armLoad(R.arm);}catch(e){console.warn('セーブの支援',e);}SV.cur=null;SV.busy=false;
  const q=R.V&&R.V[R.vc],v=q&&VEH.list.find(v=>v.kind===q[0]);
  if(v&&!v.dead&&!q[12]){vkExit(v,-1);SV.ride={v,t:20,mg:R.vm};}else svFree();
  P.invuln=3.5;if(NET.role==='host'&&NET.matePeer&&NET.seed!=null)coRejoin();
  banner('作戦再開',`${ST.name}　${svLabel({x:G.extract>0?1:0,w:G.wave,n:WAVES.length})}`,3.2);setTimeout(()=>{if(G.state==='playing')chatter('start',null,true);},2600);}
function svBroken(R,e){ // 中身を戻せなかったら、同じ波を始めからにする
  console.warn('セーブの再開',e);if(PHYS)for(const q of enemies)if(q.body)PHYS.remove(q.body);enemies=[];G.cleared=false;G.seenT={};G.kt=[];G.extract=0;G.ext=null;G.extDone=false;G.reinf=true;SV.rf=1;
  if(!npcs.length){spawnSquad();}P.pos.copy(SPAWN);P.hp=P.maxhp;startWave(clamp(R.g.w|0,0,WAVES.length-1));G.time=+R.g.T||0;SV.t0=G.time;}
function svState(R){
  const g=R.g,p=R.p,w=R.w;
  G.cleared=!!g.e;G.bannerT=0;G.seenT={};for(const k of g.o)G.seenT[k]=1;for(const k in chCd)delete chCd[k];G.kt=[];G.extract=0;G.ext=null;G.extDone=false;
  G.wave=clamp(g.w|0,0,WAVES.length-1);G.siteIdx=g.s;G.fronts=g.f.length?g.f:[P.yaw];G.waveT=g.t;G.clearing=!!g.c;G.sudden=!!g.q;G.breakT=g.b;G.warned=!!g.r;G.pending=g.p.filter(q=>q&&TYPES[q.type]);
  G.reinf=g.rf>0;SV.rf=g.rf===2?1:0;if(g.rf===1)svReinf();
  G.time=SV.t0=g.T;G.kills=g.k;G.dmgTaken=g.h;G.armorGain=g.a;G.newW=g.n.filter(id=>WBYID[id]);
  P.pos.set(p[0],p[1],p[2]);P.yaw=p[3];P.pitch=p[4];P.maxhp=BASE_HP+save.armor+G.armorGain;P.hp=clamp(p[5],1,P.maxhp);
  W.slots=w.s.map((id,k)=>WBYID[id]?id:save.loadout[k]);W.st=W.slots.map(wstat);W.ammo=W.st.map((q,k)=>clamp(w.a[k]|0,0,q.mag));W.reloadT=W.st.map((q,k)=>clamp(+w.r[k]||0,0,q.reload));W.cur=w.c?1:0;AIR.rdy=[1,1]; // 待ち時間が終わっている支援の「準備よし」を、再開のときには鳴らさない
  showWeaponModel(W.st[W.cur]);H.w0.textContent=WBYID[W.slots[0]].name;H.w1.textContent=WBYID[W.slots[1]].name;for(const k in last)delete last[k];
  removeSquad();squadSlot=R.sl|0;NPCCMD.hold=!!R.h;if($('bCmd'))$('bCmd').textContent=R.h?'待機中':'追従';
  for(const q of R.n){const m=makeSoldier(),al=q[5]>0,at=q[12]?new V3(q[10],q[2],q[11]):null;
    const n={name:q[0],off:[0,-4],m,pos:new V3(q[1],q[2],q[3]),vel:new V3(),hp:q[5],maxhp:q[6],alive:al,yaw:q[4],onGround:true,downT:0,fireCd:rand(.2,1),burst:0,tgt:null,retgt:0,walk:rand(0,6),deadT:0,floor:0,warned:false};
    if(q[7])n.grp=q[7];if(q[9])n.extra=true;if(q[8]){n.wait=true;n.home=at||n.pos.clone();}else if(at)n.hold=at;if(q[13])n.wpn=q[13];if(!al)m.root.visible=m.sh.visible=false;npcs.push(n);}
  for(const q of R.e){const t=R.et[q[0]];if(!TYPES[t])continue;const e=spawnEnemy(t,q[1],q[3]);e.pos.set(q[1],q[2],q[3]);e.yaw=q[4];e.hp=Math.min(e.maxhp,q[5]);e.aggro=!!q[6];e.cs=q[7]|0;}
  for(const q of R.k){if(!SVPK[q[0]])continue;dropPickup(q[1],q[3],SVPK[q[0]],!!q[4]);const k=pickups[pickups.length-1];k.m.position.y=q[2];k.vy=0;}
  if(g.x>=0){startExtract();G.ext.i=clamp(g.x,0,Math.max(0,G.ext.steps.length-1));G.cleared=true;}}
function svWorld(R){ // 1 つ戻せなくても、残りは戻す
  const T=f=>{try{f();}catch(e){console.warn('セーブの街',e);}},at=(L,f)=>(i,X,Z)=>{const n=(q,d)=>{const c=f(q);return Math.abs(c[0]-X)<d&&Math.abs(c[1]-Z)<d;};return L[i]&&n(L[i],3)?L[i]:L.find(q=>n(q,6))||null;},B=at(buildings,b=>[(b.minX+b.maxX)*5,(b.minZ+b.maxZ)*5]),D=at(bridges,b=>[b.c.x*10,b.c.z*10]);
  for(const q of R.r)T(()=>{const b=D(q[0],q[1],q[2]);if(b&&b.alive&&!b.fixed){b.hp=0;b.alive=false;if(b.mesh)b.mesh.visible=false;dropRails(b);}}); // 橋が先。手すりは橋といっしょに消すので、がれきにならない
  for(let i=0;i<R.b.length;i+=3)T(()=>{const b=B(R.b[i],R.b[i+1],R.b[i+2]);if(b&&b.state===0)coGone(b);});
  for(let i=0;i<R.bd.length;i+=4){const b=B(R.bd[i],R.bd[i+1],R.bd[i+2]);if(b&&b.state===0&&b.hp!==Infinity)b.hp=Math.min(b.hp,Math.max(1,R.bd[i+3]));}
  const M=(L,x,z)=>{const m=new Map();for(const q of L){const k=svKey(x(q),z(q)),o=m.get(k);if(o)o.push(q);else m.set(k,[q]);}return m;},pop=(m,x,z)=>{const L=m.get(x+','+z);return L?L.pop():null;};
  for(const n in R.s)if(BK[n]){const m=M(BK[n].items,q=>q.x,q=>q.z),L=R.s[n];for(let i=0;i<L.length;i+=2){const it=pop(m,L[i],L[i+1]);if(it)T(()=>breakBk(it,null));}}
  const cm=M(SV.p0||[],o=>o.x,o=>o.z);for(const [x0,z0,f,...q] of R.c)T(()=>{const o=pop(cm,x0,z0),p=o&&o.p;if(!p)return;if(f&4){removeProp(props.indexOf(p));return;}
    const y=f&2?groundY(q[0],q[2])+p.he.y:q[1],b=p.body;p.mesh.position.set(q[0],y,q[2]);p.mesh.quaternion.set(q[3],q[4],q[5],q[6]).normalize();
    if(b){const u=p.mesh.quaternion;b.position.set(q[0],y,q[2]);b.quaternion.set(u.x,u.y,u.z,u.w);b.velocity.set(0,0,0);b.angularVelocity.set(0,0,0);b.aabbNeedsUpdate=true;if(!(f&2))b.wakeUp();}
    if(f&1){p.burnt=true;p.mesh.material=burntMat;p.fireT=0;}if(f&2&&b){p.sq=1;p.hy0=p.he.y;}});
  for(const q of R.V)T(()=>{const v=VEH.list.find(v=>v.kind===q[0]);if(!v)return;const [,x,y,z]=q;
    if(!svIn(x,y,z,1)){v.pos.set(x,y,z);v.yaw=q[4];v.turYaw=q[5];v.pitch=q[6];}
    v.hp=Math.min(v.maxhp,q[7]);v.ammo=q[8];v.mag=q[9];v.rl=q[10];v.cd=q[11];if(q[13]>=0){v.mgA=q[13];v.mgR=q[14];}
    if(q[12]){v.dead=true;v.hp=0;v.g.root.traverse(o=>{if(o.isMesh)o.material=burntMat;});}placeVeh(v);});}
function svIn(x,y,z,r){return buildings.some(b=>b.state===0&&x>b.minX-r&&x<b.maxX+r&&z>b.minZ-r&&z<b.maxZ+r&&y<b.top-.4&&y>(b.y0||0)-1.6);}
function svFree(){ // ゲームが新しくなって街が変わると、建物の中から始まることがある。近くの空いた所へ出す
  const p=P.pos;if(!svIn(p.x,p.y,p.z,.2)){p.y=Math.max(p.y,groundY(p.x,p.z));return;}
  for(let r=2;r<60;r+=2)for(let k=0,n=Math.ceil(r*2);k<n;k++){const v=clampB(new V3(p.x+Math.sin(k/n*6.2832)*r,0,p.z+Math.cos(k/n*6.2832)*r),3),y=groundY(v.x,v.z);if(!svIn(v.x,y,v.z,.8)&&!isBlocked(v.x,v.z,.8)){p.set(v.x,y,v.z);return;}}
  p.copy(SPAWN);}
function svReinf(){const r=SV.run,f=()=>{if(SV.run!==r||SV.rf||SV.busy)return;if(G.state==='paused'){setTimeout(f,1000);return;}if(G.state!=='playing')return;SV.rf=1;spawnReinforcements(DF.reinf);};SV.rf=0;setTimeout(f,5000);} // 増援。前は、この 5 秒の間に一時停止すると来なかった
function svTick(dt){ // 作戦中の毎コマ（ホストと一人のとき）
  if(SV.due>0&&(SV.due-=dt)<=0){if(svCan()&&G.time-SV.t0>3)svAuto();else SV.due=1;} // 再開した直後や、倒れている間は、あとでもう一度
  const r=SV.ride;if(!r)return;const v=r.v;r.t-=dt;
  if(VEH.cur||v.dead||P.downed||r.t<=0||Math.hypot(v.pos.x-P.pos.x,v.pos.z-P.pos.z)>8)SV.ride=null;
  else if(VTanks.has(v)){SV.ride=null;VEH.near=v;vehToggle();if(VEH.cur===v&&!!v.mg!==!!r.mg&&!(NET.on&&coMate()))tkSeat();}}

// ---- 画面 ----
function svPlay(i,k){ // 続きから始める
  const R=svRead(k,i);if(!R){svDel(k,i);SV.go=null;if(VR.on)UI.dirty=true;else{renderMissions();svUI();}return false;}
  diffIdx=R.d;DF=DIFFS[diffIdx];SV.res=R;if(VR.on)vrStart(i);else startGame(i);return true;}
function svGo(q){ // タイトルと作戦の画面の「続きから」。VR で保存した物は、VR に入ってから再開する
  if(!q||NET.role==='guest')return;if(q.h.vr&&!VR.on&&!$('vrBtn').hidden){SV.go=q;vrEnter();}else svPlay(q.i,q.k);}
function svLobby(){syLeave();const q=SV.go;SV.go=null;if(q)svPlay(q.i,q.k);}
function svHas(){const q=svList()[stageIdx]||{};return NET.role!=='guest'&&['a','m'].some(k=>q[k]&&q[k].run===SV.run);} // この出撃の保存があるか
function svPause(done){ // 一時停止の画面
  const g=NET.role==='guest',b=$('saveBtn'),on=svHas();b.hidden=g;$('quitBtn').textContent=on?'作戦選択へ':'作戦を中止';
  if(done===undefined){b.textContent='セーブ';$('saveNote').textContent=on?'進み具合は自動でも残ります。「作戦選択へ」で抜けても、続きから遊べます。':'';return;}
  b.textContent=done?'セーブしました':'セーブ';$('saveNote').textContent=done?`${svWhen(done.t)}　${svLabel(done)} をセーブしました。やられても、ここからやり直せます。`:P.downed?'倒れている間は、セーブできません。':'セーブできませんでした。ブラウザの空き容量か、プライベートブラウズの設定を確かめてください。';}
function svUI(){ // タイトルの「続きから」
  const q=NET.role==='guest'?null:svBest(),b=$('contBtn');b.hidden=!q;if(q)b.innerHTML=`続きから<small>${String(q.i+1).padStart(2,'0')} ${MISSIONS[q.i].name}　${svLabel(q.h)}</small>`;}
function svDetail(i){ // 作戦の説明の下のボタン
  const q=NET.role==='guest'?null:svBest(i),b=$('resBtn');b.hidden=!q;$('goBtn').className=q?'ghost':'go';if(!q)return;
  b.innerHTML=`続きから<small>${DIFFS[q.h.d].name}　${svLabel(q.h)}<i>　${svWhen(q.h.t)}</i></small>`;$('goBtn').innerHTML=`最初から<small>${DIFFS[diffIdx].name}</small>`;}
function svResult(win){const q=(svList()[stageIdx]||{}).m,on=!win&&NET.role!=='guest'&&!!q&&q.run===SV.run;$('loadBtn').hidden=!on;if(on)$('retryBtn').className='ghost';return on;}
$('contBtn').addEventListener('click',e=>{e.stopPropagation();svGo(svBest());});
$('resBtn').addEventListener('click',()=>svGo(svBest(selMission)));
$('saveBtn').addEventListener('click',()=>svPause(svManual()));
$('loadBtn').addEventListener('click',()=>{const h=(svList()[stageIdx]||{}).m;if(h)svGo({i:stageIdx,k:'m',h});});
addEventListener('pagehide',()=>{if(G.state==='playing')svAuto();});
svUI();svDetail(selMission);

// ---- 画面の中身が消えたとき ----
// iPhone で別のアプリから戻ったあとなどに、まれに、描くための中身（WebGL）が全部消える。形の元は送ったあとに捨てているので、その場では描き直せない。ここまでを保存して、ページを開き直す
// 開き直したら、続きの始め方を知らせる。二人プレイの途中だったときは、二人プレイの画面を開く（番号は入ったまま。coLast）。すぐにまた消えたときは、自動では開き直さない（くり返さないように）
let GLLOST=0;
function glCard(t,b,fn){const d=document.createElement('div'),p=document.createElement('p');d.id='glCard';d.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:200;width:min(420px,calc(100vw - 48px));padding:20px 22px;border-radius:14px;border:2px solid rgba(58,214,255,.8);background:rgba(4,14,27,.95);color:#fff;font:700 16px/1.7 var(--f-jp);text-align:center';
  p.textContent=t;p.style.margin='0 0 14px';d.appendChild(p);const q=document.createElement('button');q.type='button';q.className='go';q.textContent=b;q.addEventListener('click',e=>{e.stopPropagation();fn(d);});d.appendChild(q);document.body.appendChild(d);return d;}
renderer.domElement.addEventListener('webglcontextlost',()=>{if(VR.on||GLLOST)return;GLLOST=1;const play=G.state==='playing'||G.state==='paused',sv=play&&!!svPut('a'),n=Date.now();let old=0;
  try{old=(JSON.parse(sessionStorage.getItem('hf.gl')||'{}').t)||0;sessionStorage.setItem('hf.gl',JSON.stringify({t:n,sv:sv?1:0,co:NET.role||''}));}catch(e){}
  const go=()=>location.reload(),auto=n-old>120000;glCard('画面の中身が消えました。'+(sv?'ここまでを保存したので、':'')+'ページを開き直します。','開き直す',go);if(!auto)return;
  const t=()=>{if(document.hidden)return;document.removeEventListener('visibilitychange',t);setTimeout(go,1200);};document.addEventListener('visibilitychange',t);t();});
function glBack(){let q=null;try{q=JSON.parse(sessionStorage.getItem('hf.gl')||'null');}catch(e){}if(!q||q.done||Date.now()-q.t>180000)return;q.done=1;try{sessionStorage.setItem('hf.gl',JSON.stringify(q));}catch(e){}
  if(q.co&&!NET.role)coOpen(1);if(q.co==='guest')return;if(q.sv)glCard('画面の中身が消えたので、ページを開き直しました。'+(q.co?'「部屋を作る」で同じ番号の部屋を作り直してから、「続きから」を押すと、二人で続きができます。':'「続きから」を押すと、さっきの所から始まります。'),'OK',d=>d.remove());}
