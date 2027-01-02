// 作戦を終えて、作戦を選ぶ画面（題字）にもどったあとに、戦場の音が残らないか：敵の声、足音、炎、崩れる音、警報、雨、環境音、車両、作戦だけの音、無線の声、歌（音の鳴らし方、題字の画面、作戦の終わり方、作戦だけの音を変えたとき）
//   NODRAW=1 LAZY=1 SEED=7 node soloph_run.mjs ./nokorioto.mjs（約 80 秒。「全部 OK」なら通過。UA=pc で PC、K=成功,中止 で道すじを選ぶ、K=作戦の音 MS=39 でほかの作戦（番号より 1 小さい数）、PAGE=前の版.html で前の版、V=1 で鳴った音の名前を全部）
//   道すじごとに、①作戦の中では音が鳴っている ②もどったあとの 10 秒間に、新しく鳴らした音が 0 ③曲を外した出口の音の大きさが、もどって 3 秒たつと 0 ④鳴り続ける物が残っていない、を見る。次の道すじの①が、もう一度出撃したときに音がもどることも兼ねる
import {J,init,step,gun} from './alib.mjs';
const {S}=X,E=process.env,K=(E.K||'成功,失敗,中止,戦車,炎と支援,地下,山の主,作戦の音,声,歌').split(',');let ng=0;const ok=(n,b,m='')=>{if(!b)ng++;console.log(b?'OK':'NG',n,m);};
await init();
await J(`(()=>{if(!AC)initAudio();loadSfx();save.voice=true;bgmStart();BGM.g.disconnect(); // 曲は題字でも鳴るのが正しいので、外してから測る
 window.PL=[];const a=playS;playS=function(n,q){const r=a(n,q);if(r)PL.push(n);return r;};const b=nz;nz=function(q){PL.push('(ザー)');return b(q);};const c=tn;tn=function(q){PL.push('(ピー)');return c(q);};
 const d=aLoop;aLoop=function(id,...q){const k=ALO.has(id);d(id,...q);if(!k&&ALO.has(id))PL.push('続く音 '+id);};
 const an=AC.createAnalyser();an.fftSize=16384;master.connect(an);const B=new Float32Array(an.fftSize);window.LV=()=>{an.getFloatTimeDomainData(B);let m=0;for(const v of B)m=Math.max(m,Math.abs(v));return +m.toFixed(5);};return 1;})()`);
const cnt=async()=>{const r={};for(const n of JSON.parse(await J('JSON.stringify(PL)'))){const k=E.V?n:n.replace(/\d+$/,'');r[k]=(r[k]||0)+1;}const L=Object.entries(r).sort((a,b)=>b[1]-a[1]);return [L.reduce((s,q)=>s+q[1],0),L.slice(0,E.V?99:7).map(q=>q.join(' ')).join('、')];};
const left=()=>J(`[...[...ALO.keys()].map(k=>'続く音 '+k),...Object.keys(AMB.L).map(k=>'環境音 '+k),rainSrc?'雨':'',TK.snd?'車両':'',G.song?'歌':'',AUD.cur?'無線':''].filter(Boolean).join('、')`);
const start=async m=>{await J(`(()=>{startGame(${m});return 1;})()`);for(let i=0;i<60&&await J("G.state!=='playing'");i++)await S(200);
 await J("(()=>{P.maxhp=P.hp=1e6;P.invuln=1e9;G.pending=[{type:'ant',n:1,t:1e9}];G.spawnT=1e9;window.SU=PL.slice();PL.length=0;evNeed('all');return 1;})()");
 for(let i=0;i<40;i++){await step(6);await S(120);if(await J('EV.raw&&!!EV.v.ant_die&&AS.raw&&!AS.n'))break;}};
const foe=(n=8,r=15)=>J(`(()=>{for(let i=0;i<${n};i++){const a=i*.8,e=spawnEnemy(i%4?'ant':'spider',P.pos.x+Math.sin(a)*${r},P.pos.z+Math.cos(a)*${r});if(e)e.aggro=true;}return 1;})()`);
const fall=()=>J(`(()=>{const L=buildings.filter(b=>b.state===0&&b.hp<1e6&&b.h>5);L.sort((a,b)=>Math.hypot(a.minX-P.pos.x,a.minZ-P.pos.z)-Math.hypot(b.minX-P.pos.x,b.minZ-P.pos.z));damageBuilding(L[0],1e9);return 1;})()`);
const sir=()=>J("(()=>{if(SFX.buf.m_siren)playS('m_siren',{gain:.5});return 1;})()"); // 12 秒の警報
const result=async w=>{await J(`(()=>{endGame(${w});return 1;})()`);for(let i=0;i<40&&await J("$('result').hidden");i++){await step(4);await S(100);}await step(6);await J("(()=>{$('titleBtn').click();PL.length=0;return 1;})()");};
const quit=async()=>{await J('(()=>{pause();return 1;})()');await S(150);const q=await J('G.state');await J("(()=>{$('quitBtn').click();PL.length=0;return 1;})()");return q;};
const R={
 成功:[1,async()=>{await foe();await step(90);await fall();await sir();await step(20);},()=>result(true)],
 失敗:[0,async()=>{await foe();await step(150);await fall();},()=>result(false)],
 中止:[1,async()=>{await foe();await sir();await step(120);await fall();await step(8);},quit],
 戦車:[3,async()=>{for(let i=0;i<60&&!await J('VTanks.size');i++){await step(10);await S(200);}await foe();await J("(()=>{const v=VEH.list.find(q=>q.kind==='tank');v.maxhp=v.hp=1e6;P.pos.set(v.pos.x+vkD(v).hw+1,v.pos.y,v.pos.z);P.vel.set(0,0,0);return 1;})()");await step(3);await J('(()=>{if(!VEH.cur)vehToggle();coStick=()=>[.2,1];input.fire=true;return 1;})()');await step(150);console.log('   乗っている',await J('VEH.cur?VEH.cur.kind:"-"'),'雨',await J('!!rainSrc'));},quit],
 炎と支援:[1,async()=>{await foe(8,22);await gun('GS0');await step(4);await J('(()=>{P.pitch=-.1;input.fire=true;return 1;})()');await step(3);await J('(()=>{input.fire=false;return 1;})()');await step(200);await gun('FL0');await step(4);await J('(()=>{input.fire=true;return 1;})()');await step(60);console.log('   支援',await J('AIR.on.length+AIR.gun.length'),'炎の音',await J("[...ALO.keys()].join(' ')"));},quit],
 地下:[12,async()=>{await foe(6,10);await step(120);},quit],
 山の主:[25,async()=>{for(let i=0;i<40&&!await J('!!SFX.buf.a_nu_roar');i++){await step(4);await S(200);}await foe();await step(60);await J("(()=>{playS('a_nu_roar',{gain:.8});return 1;})()");await step(4);},quit],
 作戦の音:[+(E.MS||29),async()=>{for(let i=0;i<40&&!await J("Object.keys(SFX.buf).some(k=>k.startsWith('a_nu_')&&k.endsWith('L'))");i++){await step(4);await S(200);}await step(240);console.log('   続く音',await J("[...ALO.keys()].join(' ')"),'雨',await J('!!rainSrc'));},quit],
 声:[1,async()=>{await foe();await step(60);},()=>J("(()=>{for(const k in AUD.buf)delete AUD.buf[k];playClip('q_start_S_0');pause();$('quitBtn').click();PL.length=0;return 1;})()")], // 無線の声をほどき終わる前にもどる
 歌:[1,async()=>{await foe();await J('(()=>{startSong(0,false);return 1;})()');for(let i=0;i<40&&await J('!G.song||!!G.song.pending');i++){await step(3);await S(150);}await step(20);console.log('   歌',await J('!!G.song&&!G.song.pending'));},quit],
};
for(const k of K){if(!R[k]){console.log('道すじなし',k);ng++;continue;}const [m,f,out]=R[k],t0=Date.now();await start(m);await f();await S(250);const [n0,s0]=await cnt(),l0=await J('LV()');
 await out();const t1=Date.now();await J('(()=>{input.fire=false;return 1;})()');const st=await J('G.state');
 for(let i=0;i<8;i++){await step(75);await S(60);}await S(Math.max(0,3200-(Date.now()-t1)));let l1=0;for(let i=0;i<3;i++){l1=Math.max(l1,await J('LV()'));await step(5);await S(260);} // 環境音は 2.4 秒かけて小さくなって消えるので、3.2 秒たってから、1 秒の間を測る
 const lf=await left(),[n1,s1]=await cnt();
 ok(k+'：作戦の中では鳴る',n0>2&&l0>.003,`${n0} 個、大きさ ${l0}`+(E.V?' '+s0:''));
 ok(k+'：もどったあと、鳴らした音',st==='title'&&n1===0,`${n1} 個 ${s1}`);ok(k+'：もどって 3 秒たったときの大きさ',l1<.0001,`${l1}`);ok(k+'：残っている物',!lf,lf);if(E.V)console.log('   ',((Date.now()-t0)/1000).toFixed(1)+' 秒');}
if(K.includes('作戦の音')){await J('(()=>{armSnd();return 1;})()');for(let i=0;i<60&&!await J('!!SFX.buf.a_tdep');i++){await step(4);await S(150);}await J('(()=>{PL.length=0;return 1;})()');await start(36);const s=await J("SU.filter(n=>n==='a_tdep').length");ok('出撃の用意の間の音は鳴る（作戦 37 の、始めから置いてある自動の銃）',s>0,s+' 個');}
const er=await J('frame.err?String(frame.err.stack).slice(0,300):""');ok('動作のエラーなし',!er,er);
console.log(ng?`NG ${ng} 件`:'全部 OK');
