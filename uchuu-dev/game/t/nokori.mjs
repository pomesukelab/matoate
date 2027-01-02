// 建物や高架道路が壊れたあとに、付いていた物が、宙や がれきの中に残らないか：非常階段の看板と鉄、高架道路の階段の看板、建物の壁の中に根もとがある街灯や電柱、壁の弾の跡・ひび・しみ。
// 半分はふつうに崩し、半分は「続きから」や途中参加と同じように静かに消す。「全部 OK」なら通過（約 40 秒）
//   スマホ：NODRAW=1 LAZY=1 SEED=7 ML=1 node soloph_run.mjs ./nokori.mjs（ML=0・1・5・7。ML=21 で夜の街：店の前の明かりも。UA=pc で PC）　VR：NODRAW=1 SEED=7 ML=1 W=480 H=320 node test2.mjs ./nokori.mjs
import {waitPlay} from './lib.mjs';const {ev,S,errs}=X,E=process.env,vr=!!X.btn;let ng=0;const J=s=>ev(s=>{const r=(__vr.ev_||__vr.X_)(s);return r===undefined?null:r;},s),ok=(n,b,m='')=>{if(!b)ng++;console.log(b?'OK':'NG',n,m);};
if(vr){await ev(m=>{__vr.VRstart(m);},+(E.ML||1));await waitPlay();}await ev(()=>{window.__go=1;});await J('SK.D&&MISSIONS[stageIdx].sk===37?(P.pos.set(10,0,-20),1):0');await S(2500); // 37 番は街のはしの門の上から始まる。遠いビルの階段は描かないので、街のまん中へ
await J("(()=>{P.maxhp=P.hp=1e6;P.invuln=1e9;npcShoot=()=>{};window.HOLD=setInterval(()=>{G.pending=[{type:'ant',n:1,t:99999}];for(const e of enemies)if(!e.dead){e.dead=true;e.deathT=0;}},50);return 1;})()");
await J(`(()=>{
 const vis=o=>{for(let q=o;q&&q!==scene;q=q.parent)if(!q.visible)return false;return true;},top=o=>{let q=o;while(q.parent&&q.parent!==scene&&q.parent!==worldGroup)q=q.parent;return q;};
 // 本当に描かれる形か（Quest は、まとめた形と、描く一覧 CULL.live に入った物だけ）
 window.zzDrawn=o=>{if(!vis(o))return false;if(!VR.on||o.parent===CULL.grp)return true;const t=top(o);return o.layers.mask===1&&(t.parent!==worldGroup||CULL.live.includes(t));};
 // 看板（0）と階段の鉄（1、2）の三角形を、全部の描かれる形から集める：f(種類, まん中, 面の向きの y, いちばん高い所)
 window.zzTri=f=>{const M=[VST.sign,VST.mat,VST.rail,...(VR.on?[VWM]:[])],A=new V3(),B=new V3(),C=new V3(),D=new V3();scene.traverse(o=>{if(!o.isMesh||!o.geometry||o.isInstancedMesh||o.isSkinnedMesh)return;const L=[].concat(o.material),k=M.findIndex(m=>L.includes(m));if(k<0||!zzDrawn(o))return;const g=o.geometry,p=g.attributes.position,a=p&&p.array;if(!a)return;o.updateWorldMatrix(true,false);const I=g.index&&g.index.array,n=g.index?g.index.count:p.count;if(g.index&&!I){for(let i=0;i<p.count;i++){A.fromArray(a,i*3);if(!a[i*3]&&!a[i*3+1]&&!a[i*3+2]||A.y<-90)continue;A.applyMatrix4(o.matrixWorld);f(k,A,1,A.y,o);}return;}
   for(let i=0;i<n;i+=3){const [x,y,z]=I?[I[i],I[i+1],I[i+2]]:[i,i+1,i+2];A.fromArray(a,x*3).applyMatrix4(o.matrixWorld);B.fromArray(a,y*3).applyMatrix4(o.matrixWorld);C.fromArray(a,z*3).applyMatrix4(o.matrixWorld);if(A.y<-90||A.distanceToSquared(B)<1e-9)continue;const h=Math.max(A.y,B.y,C.y);D.copy(A).add(B).add(C).divideScalar(3);B.sub(A);C.sub(A);B.cross(C).normalize();f(k,D,B.y,h,o);}});};
 // 非常階段の箱の中に描かれている三角形の数と、看板のいちばん高い所。q：'A' ふつうに崩す、'B' 静かに消す
 window.zzSt=q=>{const n=[0,0,0];let h=-9;zzTri((k,c,y,t)=>{const e=k>2?-.1:.4;if(!ZST.some(s=>s.zq===q&&c.x>s.r[0]-e&&c.x<s.r[1]+e&&c.z>s.r[2]-e&&c.z<s.r[3]+e&&c.y>(k>2?2.6:-.5)))return;n[k>2?1:k]++;if(!k)h=Math.max(h,t);});return [...n,+h.toFixed(2)];};
 window.zzIn=(b,x,z)=>x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ;
 // 壁の跡：弾の跡、Quest のひび、しみ
 window.zzMk=()=>{const L=[],I=(m,n)=>{for(let i=0;i<n;i++){const a=m.instanceMatrix.array;if(Math.abs(a[i*16])+Math.abs(a[i*16+1])+Math.abs(a[i*16+2])>1e-4)L.push(a[i*16+12],a[i*16+13],a[i*16+14]);}};I(DECH.m,DECH.used);if(VH.c){I(VH.c,VH.cn|0);const a=VH.g.geometry.attributes.ip.array;for(let i=0;i<(VH.gn|0);i++)if(a[i*4+1]>-90)L.push(a[i*4],a[i*4+1],a[i*4+2]);}if(SB.sm)for(let i=0;i<STN;i++)if(SB.se[i]>SB.T)L.push(SB.sa[i*20],SB.sa[i*20+1],SB.sa[i*20+2]);
  const c={壁:0,地面:0,例:[]};for(let i=0;i<L.length;i+=3){const [x,y,z]=[L[i],L[i+1],L[i+2]];if(y<.2)c.地面++;else if(ZMB.some(b=>x>b.minX-1.7&&x<b.maxX+1.7&&z>b.minZ-1.7&&z<b.maxZ+1.7)){c.壁++;if(c.例.length<3)c.例.push([x,y,z].map(v=>+v.toFixed(2)).join());}}return c;};
 window.ZST=VST.list.filter(s=>s.b.state===0&&s.b.stairs);ZST.forEach((s,i)=>s.zq=s.b.bt?i%2?'B':'A':(window.zn1=(window.zn1|0)+1)%2?'A':'B'); // 1 棟だけの区画のビル（まとめ方がちがう）も、両方に入れる
 window.ZLB=buildings.filter(b=>{if(b.state||b.ko||b.hp===Infinity||b.stairs||(b.y0||0)>1)return false;let n=0;bkNear((b.minX+b.maxX)/2,(b.minZ+b.maxZ)/2,Math.hypot(b.maxX-b.minX,b.maxZ-b.minZ)/2,it=>{if(it.alive&&zzIn(b,it.x,it.z))n++;});return n>0;}).filter((b,i,L)=>i%Math.ceil(L.length/40)===0);ZLB.forEach((b,i)=>b.zq=i%2?'B':'A');return 1;})()`);
console.log('地図',E.ML||1,'非常階段',await J("ZST.length"),'（1 棟だけの区画',await J("ZST.filter(s=>!s.b.bt).length")+'）','壁の中に街灯などがある建物',await J("ZLB.length"));
// 壁と地面に跡を付ける
const mk=JSON.parse(await J(`(()=>{window.ZMB=[];const o=new V3(),d=new V3(),h=new V3();for(const b of [...ZLB.slice(0,8),...ZST.slice(0,8).map(s=>s.b)]){let k=0;for(const [x,z,u,v] of [[b.minX-4,0,1,0],[b.maxX+4,0,-1,0],[0,b.minZ-4,0,1],[0,b.maxZ+4,0,-1]])for(const f of [.3,.5,.7]){o.set(x||b.minX+(b.maxX-b.minX)*f,1.7+f*2,z||b.minZ+(b.maxZ-b.minZ)*f);d.set(u,0,v);const r=rayWorld(o,d,.05,9,new Set());if(r.kind!=='bld'||r.obj!==b)continue;h.copy(o).addScaledVector(d,r.t);bulletHole(r,h,false);if(f===.5&&k<2){const n=new V3(-u,0,-v);stAdd(h.x,h.y,h.z,n.z,0,-n.x,n,1.5,6,SBK.ant,0,.1,60);}k++;}if(k)ZMB.push(b);}
 for(const b of ZMB.slice(0,6)){h.set(b.minX-2.2,.0,(b.minZ+b.maxZ)/2);stAdd(h.x,h.y,h.z,1,0,0,new V3(0,1,0),1.5,6,SBK.ant,0,.1,60);}return JSON.stringify(zzMk());})()`));
const s0=[JSON.parse(await J("JSON.stringify(zzSt('A'))")),JSON.parse(await J("JSON.stringify(zzSt('B'))"))];ok('こわす前に、階段と看板が見えている',s0.every(q=>q[0]>0&&q[1]>0),s0.map(q=>q.join(' ')).join(' / '));ok('こわす前に、壁と地面に跡がある',mk.壁>10&&mk.地面>3,`壁 ${mk.壁}、地面 ${mk.地面}`);
await J("(()=>{for(const s of ZST)(s.zq==='A'?damageBuilding(s.b,1e9):coGone(s.b));for(const b of ZLB)(b.zq==='A'?damageBuilding(b,1e9):coGone(b));window.ZT0=G.time;return 1;})()");
// 崩れている間は、階段と看板が、建物といっしょに沈む
let sink=[];for(let i=0;i<60;i++){await S(60);const q=JSON.parse(await J("JSON.stringify([G.time-ZT0,Math.max(...ZST.filter(s=>s.zq==='A').map(s=>s.b.t)),zzSt('A')])"));if(q[1]>=2.6)break;sink.push([+q[1].toFixed(2),...q[2]]);}
{const a=sink.find(q=>q[0]<1.2),b=[...sink].reverse().find(q=>q[0]>a?.[0]);console.log('   崩れ始めてからの秒、看板・鉄・手すりの三角形、看板の高さ：',sink.filter((_,i)=>i%Math.ceil(sink.length/5)===0).map(q=>q.join(' ')).join(' / '));ok('崩れている間、階段と看板が、建物といっしょに沈む',!!a&&!!b&&a[1]>0&&a[2]>0&&b[4]<a[4]-.15,a&&b?`${a[4]} → ${b[4]} m`:'コマが足りない');}
ok('静かに消した建物の階段と看板は、すぐに消える',JSON.parse(await J("JSON.stringify(zzSt('B'))")).slice(0,3).every(n=>!n),await J("JSON.stringify(zzSt('B'))"));
for(let i=0;i<60&&await J("[...ZST.map(s=>s.b),...ZLB].some(b=>b.state!==2)");i++)await S(200);await S(700);
for(const [q,n] of [['A','崩れた'],['B','静かに消した']]){const r=JSON.parse(await J(`JSON.stringify(zzSt('${q}'))`));ok(n+'あと、非常階段の看板・鉄・手すりが残っていない',!r[0]&&!r[1]&&!r[2],r.slice(0,3).join(' '));}
ok('沈んだ階段の形を片づけた',!(await J("ZST.filter(s=>s.b.vsq&&s.b.vsq.length||s.b.mesh.children.some(m=>m.material===VST.mat)).length")));
{const r=JSON.parse(await J("JSON.stringify(zzMk())"));ok('壁の弾の跡・ひび・しみが、宙に残っていない',!r.壁,r.壁?r.壁+'：'+r.例.join(' / '):'');ok('地面のしみは、残っている',r.地面>=mk.地面-1,r.地面);}
// 建物の壁の中に根もとがあった物
ok('がれきの中に、街灯や電柱が立ったまま残っていない',!(await J("(()=>{let n=0;for(const b of [...ZST.map(s=>s.b),...ZLB])if(!((b.y0||0)>1))bkNear((b.minX+b.maxX)/2,(b.minZ+b.maxZ)/2,Math.hypot(b.maxX-b.minX,b.maxZ-b.minZ)/2,it=>{if(it.alive&&zzIn(b,it.x,it.z))n++;});return n;})()")));
const st=async()=>JSON.parse(await J("JSON.stringify((()=>{const L=[],u=new V3();for(const p of props)if(p.kind==='scrap'&&p.he.y>1.3&&[...ZST.map(s=>s.b),...ZLB].some(b=>{const o=propPos(p);return o.x>b.minX-6&&o.x<b.maxX+6&&o.z>b.minZ-6&&o.z<b.maxZ+6;})){u.set(0,1,0).applyQuaternion(propQuat(p));if(u.y>.82){const o=propPos(p);L.push([p.src,o.x.toFixed(1),o.y.toFixed(1),o.z.toFixed(1),'かたむき'+Math.round(Math.acos(Math.min(1,u.y))*57.3),'速さ'+(p.body?p.body.velocity.norm().toFixed(1)+' '+p.body.angularVelocity.norm().toFixed(1)+' s'+p.body.sleepState:'-'),(G.time-p.t0).toFixed(1)+'秒'].join(' '));}}return L;})())"));
{let n=[1];for(let i=0;i<20&&n.length;i++){n=await st();if(n.length)await S(300);}ok('折れた街灯や電柱が、倒れて寝ている',!n.length,n.slice(0,4).join(' / '));}
// 夜・夕方・雨の作戦（スマホと PC）：道の明るさの絵が、いま立っている街灯と店だけで作り直した物と同じか
if(await J("SK.D&&SK.D.dim?1:0"))console.log('－ 停電の作戦は、道の明るさの絵を自分で塗るので、店と街灯の明かりは見ない');else if(await J("GLP.w>0?1:0")){const r=JSON.parse(await J("(()=>{const D=GLT.image.data.slice(),S=GLS.S,q={店の前の明るいます:0,街灯のちがい:0,店のちがい:0};glOn(WEATHER[WX]);const E=GLT.image.data;for(let i=0;i<S*S;i++){if(E[i*4+1])q.店の前の明るいます++;if(Math.abs(D[i*4]-E[i*4])>3)q.街灯のちがい++;if(D[i*4+1]!==E[i*4+1])q.店のちがい++;}return JSON.stringify(q);})()"));ok('崩れた店と、倒れた街灯の前の道が、明るいまま残っていない',!r.街灯のちがい&&!r.店のちがい,JSON.stringify(r));}
// 高架道路の階段：1 か所は壊し、ほかは静かに消す
if(await J("KO().L.some(K=>K.zs!==undefined)")){
 await J("(()=>{window.ZH=KO().L.filter(K=>K.zs!==undefined);window.zzH=()=>{let up=0,all=0;const L=[];zzTri((k,c,y,t,o)=>{if(k||c.y<-.5)return;const K=ZH.find(K=>c.z>K.zs-5&&c.z<K.zs+20&&c.x>K.h.xa-8&&c.x<K.h.xb+8);if(!K)return;all++;if(Math.abs(y)<.6){up++;L.push(K.i);}});return [all,up,[...new Set(L)].join()];};return 1;})()");
 const a=JSON.parse(await J("JSON.stringify(zzH())"));ok('高架道路の階段：こわす前は、看板が立っている',a[1]>=6,a.join(' '));
 await J("(()=>{ZH.forEach((K,i)=>i%2?koBreak(K,[60,10,0,0],1):koHit(K,1e6,new V3(K.x-20,2,K.zs)));return 1;})()");for(let i=0;i<100&&await J("ZH.some(K=>K.st!==2)||KO().B.length||KO().F.length");i++)await S(250);await S(1200);
 const b=JSON.parse(await J("JSON.stringify(zzH())"));ok('高架道路の階段：壊れたあと、看板が立ったまま残っていない',await J("ZH.every(K=>K.st===2)")&&!b[1],b.join(' '));}
ok('動作のエラーなし',!(await J('frame.err?1:0')),await J('frame.err?String(frame.err.stack).slice(0,300):""'));console.log(ng?`NG ${ng} 件`:'全部 OK','エラー',errs.filter(e=>!e.includes('ERR_FAILED')).slice(0,3));
