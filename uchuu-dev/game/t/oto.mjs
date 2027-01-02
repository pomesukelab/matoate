// 作戦 27 から先の、作戦だけの音（uchuu/fp/nu/snd28.bin など）が、本当に鳴る名前で読めているか。t/ で ML=作戦の番号-1 を付けて soloph_run.mjs から動かす
//   ML=35 NODRAW=1 LAZY=1 SEED=7 node soloph_run.mjs ./oto.mjs      その作戦の part_mNN.js（NN は作戦の番号）が使う音の名前を全部しらべ、読めていない名前があれば NG
import fs from 'fs';const {p,ev,S}=X,N=+(process.env.ML||0)+1,J=s=>p.evaluate(s=>__vr.ev_(s),s);let ng=0;const ok=(k,v,d='')=>{if(!v)ng++;console.log(v?'OK':'NG',k,d);};
const src=fs.readFileSync(`../part_m${N}.js`,'utf8'),us=new Set();
for(const m of src.matchAll(/'(?:a_)?(nu_[A-Za-z0-9_]*[A-Za-z0-9])'/g))us.add(m[1]);
if(new RegExp(`function m${N}Snd\\(k,p,o\\)`).test(src))for(const m of src.matchAll(new RegExp(`\\bm${N}Snd\\((?:[^'()]*\\?)?'([A-Za-z0-9_]+)'(?::'([A-Za-z0-9_]+)')?`,'g'))){us.add('nu_'+m[1]);if(m[2])us.add('nu_'+m[2]);}
for(const m of src.matchAll(/\bm26Snd\('([A-Za-z0-9_]+)'/g))us.add('nu_'+m[1]);
us.delete(N===34?'nu_zabu':''); // 34 番の「川へ落ちる音」は、まだ無い（無いときは、爆発の音に替わる）
ok('音の出口がある',await J('!!AC'),await J('AC?AC.state:""'));await ev(()=>__vr.ev_('for(let i=0;i<40;i++)frame(lastT+1000/30)'));
let L=[];for(let i=0;i<40;i++){L=await J(`JSON.stringify(${JSON.stringify([...us])}.filter(k=>!SFX.buf['a_'+k]))`).then(JSON.parse);if(!L.length)break;await S(250);await ev(()=>__vr.ev_('frame(lastT+1000/30)'));}
ok(`作戦 ${N} が使う音 ${us.size} 個が読めている`,!L.length&&us.size>0,L.length?'無い: '+L.join():[...us].join());
const W=await J(`JSON.stringify(Object.keys(SFX.buf).filter(k=>/^a_nu_nu_/.test(k)))`).then(JSON.parse);ok('名前がまちがっていない',!W.length,W.join());
const lp=await J(`JSON.stringify(${JSON.stringify([...us].filter(k=>/L$/.test(k)))}.filter(k=>SFX.buf['a_'+k]&&!ARM.lp[k]))`).then(JSON.parse);ok('くり返す音の長さがある',!lp.length,lp.join());
console.log(ng?`NG ${ng} 件`:'全部 OK');
