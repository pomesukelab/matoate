
/* ===== 建物が崩れる音と、瓦礫が落ちる音 =====
   「瓦礫の音がカランカランおかしいです」「落ちる音です」の直し。前は、爆発の音（boom1）をゆっくり鳴らすだけで、その終わりに入っている軽い小石のような音が 25 個ほど、カランカランと聞こえた
   ① 建物が崩れる音（grFall）：ビル kz、木の家 ki、倉庫とコンテナ ks。沈みきって地面に着く 2.6 秒に、音のいちばん大きい所を合わせる
   ② 飛び散ったかけらが、地面や山に当たった瞬間の音（grHit）：コンクリートの塊 kc と大きな板 kd、木 kw、かわら kt、鉄板 kp
   ③ 爆発で吹き上がった土と砂利が落ちてくる音（grBoom）：ka
   ④ 爆発の音から、軽い小石のような音を消す（grClean）
   音は asset/snd/gare_snd.py が作る fp/x/gare.bin。読みほどき方と片づけは、足回りの音（part_ashi.js の AS）の道具を使う。その街にある建物の種類の分だけを読みほどく */
const GR={ok:0,ld:0,rt:0,b:null,n:0,tk:5,bt:0,bn:0,on:[],f:0,h:0,k:0};
Object.assign(ASG,{g_any:['ka','kc'],g_rc:['kz','kd'],g_house:['ki','kw','kt'],g_shed:['ks','kp','kd'],g_ctr:['ks','kp','kw']});
async function grLoad(){if(GR.ld||performance.now()<GR.rt)return;GR.ld=1;GR.rt=performance.now()+20000;try{const q=await fetch('fp/x/gare.bin');if(!q.ok)throw new Error('gare '+q.status);const b=await q.arrayBuffer(),n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));for(const k in h){const e=h[k];e[0]+=4+n;e[4]=b;AS.h[k]=e;}GR.ok=1;}catch(e){GR.ld=0;console.warn('瓦礫の音',e);}}
function grTick(){if(!GR.ok){if(EN.ok)grLoad();return;}asNeed('g_any');if(bridges.length)asNeed('g_rc');if(GR.b===buildings&&GR.n===buildings.length)return;GR.b=buildings;GR.n=buildings.length;for(const b of buildings)if(b.hp!==Infinity)asNeed('g_'+ruKind(b));}
// 建物 b が崩れ始めた（歩道橋は plats がある）。大きい建物ほど、低く、大きく、遠くまで。音を読めていないときは false
function grFall(x,z,b){const br=!!b.plats,kd=br?'rc':ruKind(b),n=kd==='rc'?'kz':kd==='house'?'ki':'ks',v=AS.v[n];if(!v||!AC)return false;
  const L=evEar(),t=AC.currentTime,H=br?5:Math.max(b.h,3),w=b.maxX-b.minX,d=b.maxZ-b.minZ,s=clamp(Math.log10(Math.max(20,w*d*H)/900),-.7,1.4),px=x+(clamp(L.x,b.minX,b.maxX)-x)*.6,pz=z+(clamp(L.z,b.minZ,b.maxZ)-z)*.6,D=Math.hypot(px-L.x,pz-L.z);
  AMB.loud=t;GR.on=GR.on.filter(q=>q>t&&q<t+5);const m=GR.on.length;if(m>5||m>2&&D>70)return true;GR.on.push(t+4);GR.f++;
  const r=clamp(1.02-.06*s,.93,.985)*rand(.985,1.015),nm=v[Math.random()*v.length|0],T=br?.85:2.6;SFX.off[nm]=Math.max(0,2.6-T*r); // 高さは 1 倍まで（それより速いと、着く前に鳴り終わる）。頭を少し飛ばして、地面に着く時刻をそろえる
  playAt(nm,_evp.set(px,Math.min(H*.35,9),pz),{gain:GRK.f*(AS.g[nm]||1)*(br?.6:1+.2*s)/(1+.22*m),ref:62+16*s,rate:r});return true;}
const GRK={f:1.0,h:.6,b:.55};
// かけら d が、速さ v（m/s）で落ちてきて、何かに当たった。続けて鳴らす数には限りがある（1 秒に 10 個まで、つづけて 5 個まで）
function grHit(d,p,v){if(GR.tk<1||!AC)return;const L=evEar(),D=Math.hypot(p.x-L.x,p.y-L.y,p.z-L.z),A=Math.max(d.s.x,d.s.z),k=d.pl,n=k===4?'kw':k===6?'kp':k===8?'kt':k||A<1.35?'kc':'kd';if(!AS.v[n]||D>80)return;
  const g=GRK.h*Math.min(1.3,Math.pow(v/12,.8))*(n==='kd'?.55+.2*Math.min(A,3.2):n==='kc'?k?.42:.4+.3*A:.7),f=n==='kd'?26:16;if(g/(1+D/f)<.03)return;GR.tk--;GR.h++;if(!CAVE&&p.y<.6&&seaAt(p.x)&&AS.v.fw){asPlay('fw',p.x,p.y,p.z,g*1.2,f,.55);return;} // 海に落ちた物は、水の音
  asPlay(n,p.x,p.y,p.z,g,f,(n==='kd'||n==='kc')?clamp(1.12-.05*A,.92,1.08):1);}
// 爆発のあとに降ってくる土と砂利。空中と水の上では鳴らさない
function grBoom(p,k){if(!AS.v.ka||!AC)return;const t=AC.currentTime;if(Math.abs(t-GR.bt)>.8){GR.bt=t;GR.bn=0;}if(++GR.bn>2||p.y>floorAt(p.x,p.z)+6||!CAVE&&(seaAt(p.x)||vtRiv(p.x,p.z)))return;GR.k++;asPlay('ka',p.x,p.y,p.z,GRK.b*k,34,rand(.94,1.06));}
// 爆発の音の、はじめの .15 秒はそのまま。そのあとは 1kHz より上を消していく：入っていた軽い小石の音は 2kHz より上なので、低いとどろきだけが残る
function grClean(b){const R=b.sampleRate,s=R*.15|0,m=R*.2,a=1-Math.exp(-6.2832*1000/R);for(let c=0;c<b.numberOfChannels;c++){const d=b.getChannelData(c);let u=0,v=0,w=0;for(let i=0;i<d.length;i++){u+=(d[i]-u)*a;v+=(u-v)*a;w+=(v-w)*a;if(i>s){const k=Math.min(1,(i-s)/m);d[i]+=(w*1.12-d[i])*k;}}}return b;}
