// スマホ 1 人（通信なし）の戦車が、これまでどおりか
import {createRequire} from 'module';import fs from 'fs';
let src=fs.readFileSync('./solo.mjs','utf8');
src=src.replace(/await ev\(async ml=>\{[\s\S]*?\},\+\(process\.env\.ML\|\|1\)\);/,"await ev(ml=>{document.querySelector('#title').hidden=true;__vr.startGame(ml);},+(process.env.ML||1));");
fs.writeFileSync('./soloph_run.mjs',src);
