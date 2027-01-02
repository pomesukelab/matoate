// ページが使っている記憶の内わけを数える前置き：GPU に置いた絵と形（大きさの計算）、音、キャンバス、画像
(()=>{const K=window.__K={tex:new Map(),buf:new Map(),rb:new Map(),aud:new Map(),cv:new Map(),im:new Map(),n:0,pk:{},peakT:0,peakB:0,at:0,ab:0,ar:0};
const P=WebGL2RenderingContext.prototype,G=WebGL2RenderingContext;
const bpt=(f,t)=>{ // 内側の形 → 1 画素のバイト
 const M={[G.RGBA8]:4,[G.SRGB8_ALPHA8]:4,[G.RGB8]:4,[G.SRGB8]:4,[G.RGBA]:4,[G.RGB]:4,[G.R8]:1,[G.RG8]:2,[G.LUMINANCE]:1,[G.LUMINANCE_ALPHA]:2,[G.ALPHA]:1,[G.RED]:1,[G.RG]:2,[G.R16F]:2,[G.RG16F]:4,[G.RGBA16F]:8,[G.RGB16F]:8,[G.R32F]:4,[G.RG32F]:8,[G.RGBA32F]:16,[G.RGB32F]:16,[G.R11F_G11F_B10F]:4,[G.RGB10_A2]:4,[G.DEPTH_COMPONENT16]:2,[G.DEPTH_COMPONENT24]:4,[G.DEPTH_COMPONENT32F]:4,[G.DEPTH24_STENCIL8]:4,[G.DEPTH_COMPONENT]:4,[G.DEPTH_STENCIL]:4,[G.RGB565]:2,[G.RGBA4]:2,[G.R16UI]:2,[G.R32UI]:4,[G.RGBA8UI]:4,[G.R8UI]:1};
 let b=M[f]||4;if(t===G.FLOAT&&b<=4)b*=4;if(t===G.HALF_FLOAT&&b<=4)b*=2;return b;};
const tb=new Map();let unit=0;const wrap=(n,f)=>{const o=P[n];if(!o)return;P[n]=function(...a){const r=o.apply(this,a);try{f.call(this,a,r);}catch(e){}return r;};};
const key=t=>t===G.TEXTURE_2D?0:t===G.TEXTURE_3D?2:t===G.TEXTURE_2D_ARRAY?3:1;
const upd=(m,o,b,w)=>{const q=m.get(o);const d=b-(q?q.b:0);m.set(o,{b,w,t:q?q.t:performance.now()});return d;};
wrap('activeTexture',a=>{unit=a[0]-G.TEXTURE0;});wrap('bindTexture',a=>{tb.set(unit*4+key(a[0]),a[1]);});const cur=t=>tb.get(unit*4+key(t));
const mb=(w,h,l)=>{let s=0;for(let i=0;i<l;i++){s+=Math.max(1,w>>i)*Math.max(1,h>>i);}return s;};
const setT=(o,b,w)=>{if(!o)return;K.at+=upd(K.tex,o,b,w);if(K.at>K.peakT){K.peakT=K.at;}};
wrap('texStorage2D',a=>{const [t,l,f,w,h]=a,o=cur(t);setT(o,mb(w,h,l)*bpt(f)*(t===G.TEXTURE_CUBE_MAP?6:1),w+'x'+h+(l>1?' mip':'')+' f'+f.toString(16)+(t===G.TEXTURE_CUBE_MAP?' cube':''));});
wrap('texStorage3D',a=>{const [t,l,f,w,h,d]=a,o=cur(t);setT(o,mb(w,h,l)*bpt(f)*d,w+'x'+h+'x'+d+' f'+f.toString(16));});
wrap('texImage2D',a=>{const t=a[0],lv=a[1],f=a[2];let w,h,ty;if(a.length>=9){w=a[3];h=a[4];ty=a[7];}else{const s=a[5]||{};w=s.width||s.videoWidth||0;h=s.height||0;ty=a[4];}const o=cur(t);if(!o)return;const q=K.tex.get(o);const b=w*h*bpt(f,ty);
 if(lv===0){const cube=t!==G.TEXTURE_2D;setT(o,cube?(((q&&q.w.includes('cube'))?q.b:0)+b):b,w+'x'+h+' f'+f.toString(16)+(cube?' cube':''));}else setT(o,(q?q.b:0)+b,q?q.w:'?');});
wrap('texImage3D',a=>{const [t,lv,f,w,h,d]=a;if(lv===0)setT(cur(t),w*h*d*bpt(f,a[8]),w+'x'+h+'x'+d);});
wrap('generateMipmap',a=>{const o=cur(a[0]),q=o&&K.tex.get(o);if(q&&!q.w.includes('mip'))setT(o,q.b*4/3,q.w+' mip');});
wrap('deleteTexture',a=>{const q=K.tex.get(a[0]);if(q){K.at-=q.b;K.tex.delete(a[0]);}});
const bb={};wrap('bindBuffer',a=>{bb[a[0]]=a[1];});wrap('bufferData',a=>{const o=bb[a[0]];if(!o)return;const s=a[1],n=typeof s==='number'?s:s?(a[4]?a[4]*(s.BYTES_PER_ELEMENT||1):s.byteLength):0;K.ab+=upd(K.buf,o,n,a[0]===G.ELEMENT_ARRAY_BUFFER?'index':'vertex');if(K.ab>K.peakB)K.peakB=K.ab;});wrap('deleteBuffer',a=>{const q=K.buf.get(a[0]);if(q){K.ab-=q.b;K.buf.delete(a[0]);}});
let rb=null;wrap('bindRenderbuffer',a=>{rb=a[1];});wrap('renderbufferStorage',a=>{if(rb)K.ar+=upd(K.rb,rb,a[2]*a[3]*bpt(a[1]),a[2]+'x'+a[3]+' f'+a[1].toString(16));});wrap('renderbufferStorageMultisample',a=>{if(rb)K.ar+=upd(K.rb,rb,a[3]*a[4]*bpt(a[2])*Math.max(1,a[1]),a[3]+'x'+a[4]+' x'+a[1]+' f'+a[2].toString(16));});wrap('deleteRenderbuffer',a=>{const q=K.rb.get(a[0]);if(q){K.ar-=q.b;K.rb.delete(a[0]);}});
// 音・キャンバス・画像は、片づけられたら引く
const fr=new FinalizationRegistry(([m,id])=>{K[m].delete(id);});const add=(m,o,b,w)=>{const id=++K.n;K[m].set(id,{b,w,r:new WeakRef(o)});fr.register(o,[m,id]);return id;};
const AC=window.BaseAudioContext&&BaseAudioContext.prototype;if(AC){const d=AC.decodeAudioData,c=AC.createBuffer;const pr=d;AC.decodeAudioData=function(a,ok,ng){const n=a.byteLength,f=b=>{add('aud',b,b.length*b.numberOfChannels*4,'mp3 '+b.duration.toFixed(1)+'s@'+b.sampleRate+' ('+(n>>10)+'KB)');return b;};const r=pr.call(this,a,ok?b=>{f(b);ok(b);}:undefined,ng);return ok?r:r.then(f);};AC.createBuffer=function(ch,l,s){const b=c.call(this,ch,l,s);add('aud',b,ch*l*4,'buf '+(l/s).toFixed(1)+'s@'+s);return b;};}
const ce=Document.prototype.createElement;Document.prototype.createElement=function(t,...a){const e=ce.call(this,t,...a);if(String(t).toLowerCase()==='canvas')add('cv',e,0,'canvas');return e;};
const OI=window.Image;window.Image=function(...a){const i=new OI(...a);add('im',i,0,'img');return i;};window.Image.prototype=OI.prototype;
const cb=window.createImageBitmap;if(cb)window.createImageBitmap=function(...a){return cb.apply(window,a).then(b=>{const id=add('im',b,b.width*b.height*4,'bmp '+b.width+'x'+b.height);const c=b.close.bind(b);b.close=()=>{K.im.delete(id);c();};return b;});};
K.sum=(top=12)=>{const M=x=>+(x/1048576).toFixed(1),S=(m,f)=>{let s=0,n=0;for(const q of m.values()){const b=f?f(q):q.b;if(b){s+=b;n++;}}return [n,M(s)];},cvb=q=>{const o=q.r.deref();return o?o.width*o.height*4:0;},imb=q=>{const o=q.r.deref();return !o?0:q.b||((o.naturalWidth||0)*(o.naturalHeight||0)*4);};
 const T=[...K.tex.values()].sort((a,b)=>b.b-a.b),by={};for(const q of T){const k=q.w;(by[k]=by[k]||[0,0]);by[k][0]++;by[k][1]+=q.b;}
 return {絵:S(K.tex),絵の最大:M(K.peakT),形:S(K.buf),形の最大:M(K.peakB),描画先:S(K.rb),音:S(K.aud),キャンバス:S(K.cv,cvb),画像:S(K.im,imb),大きい絵:Object.entries(by).sort((a,b)=>b[1][1]-a[1][1]).slice(0,top).map(([k,v])=>k+' ×'+v[0]+' '+M(v[1])+'MB')};};
})();
