// 引き継ぎの画面を撮る。使い方: V=phl|php|pc|q node sv_syui.mjs → syui_<V>_*.png
import {createRequire} from 'module';import {open,PORT} from './svlib.mjs';const {PeerServer}=createRequire('/home/claude/net/node_modules/')('peer');
const VP={phl:['ph',844,390],php:['ph',390,844],pc:['pc',1280,720],q:['q',1024,640],hd:['pc',1920,1080]},V=process.env.V||'phl',[K,w,h]=VP[V];
PeerServer({port:PORT,host:'127.0.0.1',path:'/'});const mk=async(k,W,H,x={})=>{const T=await open(k,{net:true,lite:true,art:true,fonts:true,ctx:{viewport:{width:W,height:H},...x}});await T.boot();return T;};
const A=await mk(K,w,h,process.env.DPR?{deviceScaleFactor:+process.env.DPR}:{}),B=await mk('ph',844,390);
await B.X("(()=>{for(const k of ['1:0','1:1','1:2','2:0','1:3','1:4'])save.cleared[k]=true;save.armor=660;save.owned=ARSENAL.slice(0,31).map(w=>w.id);persist();const h={v:1,t:Date.now()-36e5,m:5,d:1,w:2,n:5,x:0,vr:0,run:'abcdefg'};localStorage.setItem('hf.sv1.m.5',JSON.stringify(h)+'\\n'+JSON.stringify({v:1,m:5,d:1,run:'abcdefg',seed:5,g:{},p:[0,0,0],w:{},e:[],n:[],k:[],V:[],b:[],c:[]}));SV.L=null;renderMissions();})()");
await A.X("(()=>{save.cleared['1:0']=true;save.armor=120;persist();renderMissions();})()");
const sh=async(n,T=A)=>{await T.S(700);await T.shot(`syui_${V}_${n}`);};
await sh('0title');await A.X("(setTitleView('brief'),0)");await sh('1brief');await A.X("$('syBtn').click()");await A.until("SY.st==='wait'",9000,100);await A.S(300);await sh('2wait');const c=await A.X('SY.code');
await B.X("$('syBtnT').click()");await B.until("SY.st==='wait'",9000,100);await A.X("syJoin('1000')");await A.until('SY.ng',9000,100);await sh('3wrong');
await B.ev(c=>{const e=document.getElementById('syCode');e.value=c;e.dispatchEvent(new Event('input',{bubbles:true}));},c);await A.until("SY.st==='ask'",9000,100);await sh('4ask');if(V==='phl')await sh('4guest',B);await A.X("$('syOk').click()");await A.until("SY.st==='done'",9000,100);await sh('5done');if(V==='phl')await sh('5guest',B);await A.X('closePanels(null)');await sh('6after');
console.log('エラー',A.errs,B.errs);await A.close();await B.close();process.exit(0);
