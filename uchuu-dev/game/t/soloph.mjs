// スマホ 1 人（通信なし）の戦車が、これまでどおりか
import {createRequire} from 'module';import fs from 'fs';
let src=fs.readFileSync('./solo.mjs','utf8');
src=src.replace(/await ev\(async ml=>\{[\s\S]*?\},\+\(process\.env\.ML\|\|1\)\);/,()=>"await ev(([ml,same])=>{document.querySelector('#title').hidden=true;if(same&&window.RSEED)RSEED();__vr.startGame(ml);},[+(process.env.ML||1),!!process.env.SAME]); // SAME=1 で、出撃の時刻がずれても同じ街（SEED といっしょに使う。前の版と見くらべるとき）");
fs.writeFileSync('./soloph_run.mjs',src);
