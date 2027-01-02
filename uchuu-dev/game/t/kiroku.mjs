// 作戦ごとの記録（part_sk.js の kiOf）：作戦成功で数が残るか、少ない数で上書きされないか、失敗では残らないか、結果の画面と作戦を選ぶ画面に出るか、引き継ぎで多いほうが残るか
//   ML=32 NODRAW=1 LAZY=1 SEED=7 node soloph_run.mjs ./kiroku.mjs（ML は 27 番から先の作戦の番号より 1 小さい数。「全部 OK」なら通過。約 20 秒）
const {p,ev,S,errs}=X,J=s=>p.evaluate(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s);let ng=0;const ok=(k,v,d='')=>{if(!v)ng++;console.log(v?'OK':'× NG',k,typeof d==='string'?d:JSON.stringify(d));};
await J('(()=>{renderer.setAnimationLoop(null);for(let i=0;i<6;i++)frame(lastT+33);return 1;})()');
const n=await J('MISSIONS[stageIdx].sk'),T=await J('JSON.stringify((kiOf(MISSIONS[stageIdx].sk)||[]).slice(0,2))').then(JSON.parse);console.log('作戦',n,T);
ok('この作戦に記録がある',T.length===2,T);
ok('はじめは空',await J('Object.keys(save.hito||{}).length===0&&kiNow(stageIdx)===""'));
// 数を決めた式に替えて、終わらせる
const end=async(v,win)=>{await J(`(()=>{const k=MISSIONS[stageIdx].sk;kiOf(k)[2]=()=>${v};G.state='playing';endGame(${win});return 1;})()`);await S(2600);return await J("JSON.stringify([save.hito,$('resSub').textContent,(JSON.parse(localStorage.getItem(SAVE_KEY)||'{}')).hito])").then(JSON.parse);};
let r=await end(40,false);ok('失敗では残らない',!r[0][n]&&!r[1].includes(T[0]),r);
r=await end(40,true);ok('成功で残る',r[0][n]===40&&r[1].includes(T[0]+' 40 '+T[1])&&!r[1].includes('最高')&&r[2]&&r[2][n]===40,r);
r=await end(25,true);ok('少ない数では上書きしない',r[0][n]===40&&r[1].includes(T[0]+' 25 '+T[1]+'（最高 40）'),r);
r=await end(1234,true);ok('多い数で新しくなる',r[0][n]===1234&&r[1].includes(T[0]+' 1,234 '+T[1])&&!r[1].includes('最高'),r);
const d=await J("(()=>{G.state='title';selMission=stageIdx;renderDetail();return JSON.stringify([$('dHito').hidden,$('dHito').textContent]);})()").then(JSON.parse);ok('選ぶ画面に出る',!d[0]&&d[1].includes(T[0]+' 1,234 '+T[1]),d);
const e=await J("(()=>{selMission=0;renderDetail();return $('dHito').hidden;})()");ok('記録の無い作戦では出さない',e===true);
// 引き継ぎ：多いほうが残る。おかしな値は捨てる
const m=await J(`(()=>{const c=syClean({hito:{'${n}':900,'33':5000,'34':'x','abc':4,'35':-3,'36':2.4,'30':1e9}});mergeSave(c);return JSON.stringify([c.hito,save.hito]);})()`).then(JSON.parse);
ok('おかしな値を捨てる',!('abc'in m[0])&&!('34'in m[0])&&!('35'in m[0])&&!('30'in m[0])&&m[0]['36']===2,m[0]);ok('多いほうが残る',m[1][n]===(String(n)==='33'?5000:1234)&&m[1]['33']===5000,m[1]);
ok('送る物に入っている',await J('!!syPack&&JSON.stringify(syPack()).includes("hito")').catch(()=>null)!==false);
console.log(ng?'× NG '+ng+' 件':'全部 OK');
const er=[...new Set(errs)].filter(e=>!/ERR_FAILED/.test(e));console.log('エラー',er.slice(0,4));
