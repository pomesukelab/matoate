// 絵を撮るときに、実機と同じ字の形（Google Fonts の Rajdhani、Orbitron など）で出す。FONT=1 のときだけ。1 回取ったら /tmp/uvr-fonts に置いておく
import fs from 'fs';import {execFileSync} from 'child_process';import {createHash} from 'crypto';
const D='/tmp/uvr-fonts/',UA='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
export const isFont=u=>!!process.env.FONT&&/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(u);
export function font(r,u){const f=D+createHash('md5').update(u).digest('hex');if(!fs.existsSync(f)){fs.mkdirSync(D,{recursive:true});try{execFileSync('curl',['-sSf','-m','30','-o',f,'-A',UA,u]);}catch(e){return r.abort();}}
  return r.fulfill({contentType:u.includes('googleapis')?'text/css; charset=utf-8':'font/woff2',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync(f)});}
