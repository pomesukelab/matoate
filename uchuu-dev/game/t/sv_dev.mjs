// 端末や遊び方がちがっても、同じ種から同じ街ができるか（引き継いで続きから遊ぶため）。使い方: node sv_dev.mjs（MAPS=city,port で地図、SEED=1）
// 端末ごとに自分をもう一度動かして形の指紋を集め、Quest の VR と比べる。引き継ぎでは階段の数の数え方のほか全部、1 人で始めたときは「本物の建物」「本物の橋」「地面」が同じなら通過（PC の森は、遊べる範囲の外の木だけが多い）
import fs from 'fs';import {spawn} from 'child_process';import {open,HASH} from './svlib.mjs';
const SEED=+(process.env.SEED||12345),KIND={vr:['q',0,1],スマホ一人:['ph',0,0],スマホ引き継ぎ:['ph',26,0],PC一人:['pc',0,0],PC引き継ぎ:['pc',26,0]};
if(process.env.ONE){const [k,vs,vr]=KIND[process.env.ONE],T=await open(k);await T.boot();const maps=await T.X('MISSIONS.map(m=>m.map)'),idx={};maps.forEach((m,i)=>{if(idx[m]==null)idx[m]=i;});const out={};
  await T.X(`(()=>{const o=svBegin;svBegin=function(){o();SV.seed=${SEED};SV.vs=${vs};};for(let i=0;i<MISSIONS.length;i++)save.cleared['1:'+i]=true;})()`);
  if(vr){await T.ev(()=>document.getElementById('vrBtn').click());await T.until('VR.on&&VR.lobby',60000);}
  for(const n of (process.env.MAPS||Object.keys(idx).join()).split(',')){if(vr){await T.X(`vrStart(${idx[n]})`);await T.until("G.state==='playing'&&!VR.loading&&stageIdx==="+idx[n],90000);}else await T.X(`(startGame(${idx[n]}),0)`);
    out[n]=await T.X(HASH.replace('return o;})()',`o.階段の数=buildings.filter(b=>b.stairs).length+'';o.本物=H(buildings.filter(b=>b.lod).map(b=>[f(b.minX),f(b.maxX),f(b.minZ),f(b.maxZ),f(b.top||0)].join()));o.本物の橋=H(bridges.filter(b=>!b.fixed).map(b=>[f(b.c.x),f(b.c.z)].join()));return o;})()`));if(vr)await T.X('vrLobby()');}
  fs.writeFileSync('/tmp/svdev_'+process.env.ONE+'.json',JSON.stringify({out,err:[...new Set(T.errs)].slice(0,3)}));await T.close();process.exit(0);}
const run=k=>new Promise(r=>{const c=spawn('node',['sv_dev.mjs'],{env:{...process.env,ONE:k},stdio:['ignore','ignore','inherit']});c.on('close',r);}),ks=Object.keys(KIND);await Promise.all([run(ks[0]),run(ks[1])]);await Promise.all([run(ks[2]),run(ks[3])]);await run(ks[4]);
const R=Object.fromEntries(ks.map(k=>[k,JSON.parse(fs.readFileSync('/tmp/svdev_'+k+'.json'))]));let ng=0;
for(const n in R.vr.out)for(const k of ks.slice(1)){const a=R.vr.out[n],b=R[k].out[n],D=Object.keys(a).filter(q=>a[q]!==b[q]),need=['本物','本物の橋','地面'],bad=D.filter(q=>!(n==='forest'&&/^PC/.test(k)&&(q==='broad'||q==='conifer'))&&(need.includes(q)||/引き継ぎ/.test(k)&&!['階段の数'].includes(q)));if(bad.length)ng++;console.log((bad.length?'× ':'○ ')+n,k,'違い',D.map(q=>q+' '+a[q].split(':')[0]+'/'+b[q].split(':')[0]).join(', ')||'なし');}
console.log(ng?`× ${ng} 件`:'全部 ○','エラー',ks.flatMap(k=>R[k].err).slice(0,3));process.exit(ng?1:0);
