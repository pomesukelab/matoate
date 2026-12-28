// 出撃前の画面（スマホと PC）で、武器の選択と説明、図鑑を撮る：NODRAW=1 LAZY=1 LO=KB0,BK0 node soloph_run.mjs ./wsel.mjs（絵は SH、はじめは /tmp/sh/）
import fs from 'fs';const {p,ev,S}=X,SH=process.env.SH||'/tmp/sh/';fs.mkdirSync(SH,{recursive:true});const J=s=>p.evaluate(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s),pic=n=>p.screenshot({path:SH+n+'.jpg',type:'jpeg',quality:88,timeout:120000});
await J("(()=>{renderer.setAnimationLoop(null);toTitle();return 1;})()");await S(800);
for(const [i,pr] of (process.env.LO||'KB0,BK0').split('/').entries()){await J(`(()=>{save.loadout=${JSON.stringify(pr.split(','))};ensureOwned();TVIEW='brief';selMission=0;renderMissions();return 1;})()`);
 await ev(()=>{const e=document.getElementById('ld0');e&&e.scrollIntoView({block:'start'});});await S(400);await pic('wsel_'+i);console.log(await J(`$('ldNote').textContent+' ／ '+$('ldOwn').textContent`));}
console.log('選べる物',await J(`JSON.stringify([...$('ld0').querySelectorAll('optgroup')].map(g=>g.label+'：'+[...g.children].map(o=>o.textContent).join('、')))`));
await J("(()=>{codexOpen('w');return 1;})()");await S(300);await ev(()=>{const h=[...document.querySelectorAll('#codexBody h4')].pop();h&&h.scrollIntoView({block:'start'});});await S(300);await pic('wsel_codex');
