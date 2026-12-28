// 同じ種から、同じ街ができるか（開き直した直後と、ほかの地図を作ったあと）
import {open,HASH,diff} from './svlib.mjs';
const K=process.env.K||'ph',ms=(process.env.ML||'0,1,2,3,4,5,6').split(',').map(Number);
const T=await open(K);await T.boot();
const maps=await T.X('MISSIONS.map(m=>m.map)');const idx={};maps.forEach((m,i)=>{if(idx[m]==null)idx[m]=i;});console.log('地図',JSON.stringify(idx));
const only=(process.env.MAPS||Object.keys(idx).join()).split(',');
const build=async m=>{await T.ev(m=>{document.querySelector('#title').hidden=true;if(!window.SD_)window.SD_=__vr.X_('(()=>{const o=svBegin;svBegin=function(){o();SV.seed=12345;};return 1;})()');__vr.startGame(m);},m);await T.S(300);return T.X(HASH);};
const A={},t0=Date.now();
for(const n of only){A[n]=await build(idx[n]);const B=await build(idx[n]);console.log(n,'続けて2回',diff(A[n],B));}
await T.boot();
for(const n of only.slice().reverse()){const B=await build(idx[n]);console.log(n,'開き直して逆順',diff(A[n],B));}
console.log('秒',(Date.now()-t0)/1000|0,'エラー',[...new Set(T.errs)].slice(0,4));await T.close();
