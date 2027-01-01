// Quest で、地底の形が読めないとき：作戦 32 のように新しい地下でしか遊べない作戦は、始めずに作戦室で知らせ、もう一度押すと始まるか。作戦 15 は、前の洞くつで始まるか
//   NODRAW=1 W=480 H=320 SEED=7 node test2.mjs ./chikangvr.mjs（約 40 秒。「全部 OK」なら通過。SHOT=1 で知らせの絵 /tmp/sh/yomi_ng_vr.jpg。NODRAW は付けない）
import fs from 'fs';const {p,S}=X,E=process.env,J=s=>p.evaluate(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s);let ng=0;const ok=(k,v,d='')=>{if(!v)ng++;console.log(v?'OK':'NG',k,typeof d==='string'?d:JSON.stringify(d));};
const till=async(s,ms)=>{const t=Date.now();for(;;){if(await J(s))return true;if(Date.now()-t>ms)return false;await S(200);}};
await p.evaluate(()=>{const f=window.fetch;window.fetch=function(u,o){if(window.NOCV&&String(u).includes('fp/cv/'))return Promise.reject(new Error('電波なし'));return f.call(this,u,o);};window.NOCV=1;});
await J('CW.d={};CW.b={};CW.no={};CW.ld={};selMission=31;UI.dirty=true;1');
const q=`({s:G.state,load:VR.loading,view:UI.view,ng:CW.ng>performance.now(),sk:!!SK.D,lobby:VR.lobby})`;
await J('vrStart(31);1');ok('作戦 32：読めないと、始めずに作戦室で知らせる',await till('CW.ng>performance.now()&&!VR.loading',6000),await J(q));await S(700);{const v=await J(q);ok('作戦室の板が出たまま',v.view==='lobby'&&v.lobby&&!v.sk&&!v.load,v);}
if(E.SHOT){await S(1500);fs.mkdirSync('/tmp/sh',{recursive:true});await p.screenshot({path:'/tmp/sh/yomi_ng_vr.jpg',type:'jpeg',quality:88});}
await J('CW.ng=1;1');await p.evaluate(()=>{window.NOCV=0;});await J('vrStart(31);1');ok('もう一度押すと、読み直して始まる',await till("G.state==='playing'&&!VR.loading&&!!CW.D&&M32B.up===1",60000),await J(q));
await J("toTitle();1").catch(()=>{});await S(2500);await p.evaluate(()=>{window.NOCV=1;});await J('CW.d={};CW.b={};CW.no={};CW.ld={};1');await J('vrStart(14);1');ok('作戦 15：読めないときは、前の洞くつで始まる',await till("G.state==='playing'&&!VR.loading&&!CW.D",60000),await J(q));
console.log(ng?'NG '+ng:'全部 OK');
