// 使い方: node shot.mjs 出力.png "銃:視点,視点" ...   視点 = fp / left / right / close / top
import {createServer} from 'http';import {readFileSync} from 'fs';import {createRequire} from 'module';const rq=createRequire('/home/claude/uvr/t/');let pw;try{pw=rq('playwright');}catch(e){pw=createRequire(process.execPath.replace('/bin/node','/lib/node_modules/'))('playwright');}
const T={html:'text/html',js:'text/javascript',jpg:'image/jpeg',bin:'application/octet-stream',png:'image/png'};
const sv=createServer((q,s)=>{const p='/home/claude/asset/work'+decodeURIComponent(q.url.split('?')[0]);try{const d=readFileSync(p);s.writeHead(200,{'content-type':T[p.split('.').pop()]||'application/octet-stream'});s.end(d);}catch(e){s.writeHead(404);s.end();}}).listen(0);await new Promise(r=>sv.once('listening',r));
const b=await pw.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1280,height:800}});p.on('console',m=>{if(!/GPU stall|swiftshader/i.test(m.text()))console.log('>',m.text().slice(0,900));});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(`http://localhost:${sv.address().port}/view/${process.env.PAGE||'view.html'}`);await p.waitForFunction('window.ready');
const V={s1:[[-.42,.12,-.24],[0,.04,-.24],40],s2:[[.40,.12,-.26],[0,.04,-.24],40],s3:[[-.10,.46,-.12],[0,.04,-.22],42],s4:[[-.05,-.40,-.20],[0,.05,-.24],40],h1:[[-.30,.10,.12],[0,.02,-.02],40],h2:[[.30,.10,.10],[0,.02,-.02],40],h3:[[-.06,.34,.12],[0,.02,-.03],40],h4:[[-.12,.02,-.30],[0,.02,-.02],40],eye:[[-.07,.24,.26],[.0,.02,-.12],58],fp:[[-.045,.215,.30],[0,.06,-.5],62],left:[[-1.15,.18,-.12],[0,.05,-.12],40],right:[[1.15,.18,-.12],[0,.05,-.12],40],close:[[-.26,.24,.10],[.0,.08,-.09],46],top:[[-.10,.42,.24],[0,.08,-.12],50],front:[[-.35,.2,-.85],[0,.06,-.2],44],rclose:[[.28,.22,.06],[0,.08,-.09],46]};
const out=process.argv[2],W=+process.env.W||1000,H=+process.env.H||640;let i=0;
for(const a of process.argv.slice(3)){const [k,vs]=a.split(':');await p.evaluate(async k=>{if(k.includes('+')){const [n,po,b,t]=k.split('+');await hold(n,po,b||null,+(t||0),window.HO);}else{await gun(k);FPG.rotation.y=Math.PI;FPG.updateMatrixWorld(true);}},k);for(const v of (vs||'fp').split(',')){const d=await p.evaluate(([v,W,H])=>{view(v[0],v[1],v[2],W,H);return R.domElement.toDataURL('image/png');},[V[v],W,H]);const {writeFileSync}=await import('fs');writeFileSync(`/tmp/sh${i++}.png`,Buffer.from(d.split(',')[1],'base64'));}}
await b.close();sv.close();
const {execSync}=await import('child_process');execSync(`python3 -c "
from PIL import Image
n=${i};c=${process.env.COLS||1};W,H=${W},${H};S=Image.new('RGB',(W*c,H*((n+c-1)//c)))
for i in range(n): S.paste(Image.open(f'/tmp/sh{i}.png').convert('RGB'),((i%c)*W,(i//c)*H))
S.save('${out}')"`);
