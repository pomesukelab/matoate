// ---- メニューの板。手から出る光線で指して、トリガーで選ぶ
const UI={get panel(){return VRui;},view:null,tab:'m',slot:0,cat:'ar',ms:0,ws:0,hits:[],hov:-1,dirty:true,ptr:'R',rep:0,yaw:0,off:0,t:0};
const VRui=vrPanel(1280,820,2.05,1.313,VR.rig,true);VRui.m.renderOrder=61;VRui.m.visible=false;
const vrFlat=(geo,col,op,ord)=>{const m=vrOnly(new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op,depthTest:false,depthWrite:false,fog:false,side:THREE.DoubleSide})));m.renderOrder=ord;m.visible=false;m.frustumCulled=false;return m;};
const VRhov=vrFlat(new THREE.PlaneGeometry(1,1),0xffe39a,.24,62),VRcur=vrFlat(new THREE.CircleGeometry(.011,20),0xffffff,.95,64),VRray=vrFlat(new THREE.CylinderGeometry(.0013,.0022,1,8,1,true).rotateX(Math.PI/2).translate(0,0,-.5),0xffe39a,.55,63);
VRui.m.add(VRhov,VRcur);VR.rig.add(VRray);
function uB(x,X0,Y0,w,h,s,o,fn){o=o||{};const sz=o.sz||30;
  x.fillStyle=o.on?UC.hz:o.dis?'rgba(239,230,210,.04)':'rgba(239,230,210,.11)';x.fillRect(X0,Y0,w,h);
  if(!o.on){x.strokeStyle=o.dis?'rgba(239,230,210,.1)':'rgba(239,230,210,.34)';x.lineWidth=2;x.strokeRect(X0+1,Y0+1,w-2,h-2);}
  if(s)uT(x,s,o.al==='left'?X0+18:X0+w/2,Y0+h/2+sz*.36,sz,o.on?UC.ink:o.dis?'rgba(239,230,210,.32)':UC.tx,o.al||'center',o.wt||700,w-20);
  if(fn&&!o.dis)UI.hits.push({x:X0,y:Y0,w,h,fn,s:o.id||s});}
const uSet=f=>()=>{f();UI.dirty=true;};
function uList(x,X0,Y0,H_,n,vis,off,set){if(n<=vis)return;const bh=Math.floor((H_-20)/2)-60,go=d=>uSet(()=>set(clamp(off+d,0,n-vis))); // 送りボタンと、今どこを見ているか
  uB(x,X0,Y0,56,150,'▲',{sz:28,dis:off<=0},go(-vis+1));uB(x,X0,Y0+H_-150,56,150,'▼',{sz:28,dis:off>=n-vis},go(vis-1));
  const t=Y0+166,h=H_-332;if(h>40){x.fillStyle='rgba(239,230,210,.12)';x.fillRect(X0+24,t,8,h);x.fillStyle=UC.hz;x.fillRect(X0+24,t+h*off/n,8,h*vis/n);}}
const uiTab={
  m(x){ // 作戦を選ぶ
    MISSIONS.slice(UI.ms,UI.ms+8).forEach((M,q)=>{const i=UI.ms+q,y=120+q*84,on=i===selMission;
      uB(x,40,y,560,76,'',{on,id:'mis'+i},uSet(()=>{selMission=i;}));const c=on?UC.ink:UC.tx;
      uT(x,String(i+1).padStart(2,'0'),58,y+50,34,on?UC.ink:UC.hz,'left',400,0,VRD);uT(x,M.name,124,y+36,29,c,'left',900,330);uT(x,MAPNAME[M.map]+'　'+M.area,124,y+65,20,on?UC.ink:UC.dim,'left',700,330);
      DIFFS.forEach((_,d)=>{x.fillStyle=save.cleared[d+':'+i]?(on?UC.ink:UC.ok):on?'rgba(20,17,14,.22)':'rgba(239,230,210,.16)';x.fillRect(472+d*22,y+30,16,16);});});
    uList(x,608,120,664,MISSIONS.length,8,UI.ms,v=>{UI.ms=v;});
    const i=selMission,{M,types,cnt,tot}=missionInfo(i);
    uT(x,'MISSION '+String(i+1).padStart(2,'0'),700,146,27,UC.hz,'left',400,0,VRD);{const q=kiNow(i,'最高');if(q)uT(x,q,1240,146,22,UC.dim,'right',700,360);}uT(x,M.name,700,202,46,UC.tx,'left',900,540);uT(x,MAPNAME[M.map]+'　'+M.area,700,240,24,UC.dim,'left',700,540);
    let y=uWrap(x,M.brief,700,286,540,26,37,5,UC.tx,500);y=uWrap(x,'敵：'+types.map(t=>TYPENAME[t]).join('、'),700,y+10,540,23,33,2,UC.dim,700);
    uWrap(x,`約${Math.round(tot*COUNTMUL*VRC.count*DIFFS[diffIdx].cnt)}体　${M.map==='underground'?'地下':WEATHER[MISSION_WEATHER[i]].name}${save.best[diffIdx+':'+i]?'　最短 '+fmtTime(save.best[diffIdx+':'+i]):''}`,700,y+2,540,23,33,1,UC.dim,700);
    DIFFS.forEach((d,k)=>uB(x,700+k*109,582,104,60,d.name,{on:k===diffIdx,sz:22},uSet(()=>{diffIdx=k;DF=DIFFS[k];save.diff=k;persist();})));
    uB(x,700,660,540,124,NET.role==='host'&&NET.matePeer?'二人で出撃':'出撃',{on:true,sz:56,wt:900},()=>vrStart(i));},
  c(x){ // 二人プレイ：部屋を作り、番号を相手に伝える
    uiCoop(x);},
  w(x){ // 武器を選ぶ
    ensureOwned();const own=new Set(save.owned);
    for(let k=0;k<2;k++){const w=WBYID[save.loadout[k]];uB(x,40+k*314,120,304,84,'',{on:UI.slot===k,id:'slot'+k},uSet(()=>{UI.slot=k;UI.cat=w.cat;UI.ws=0;vrHold(k);}));const on=UI.slot===k;uT(x,'武器'+(k+1),58+k*314,150,21,on?UC.ink:UC.dim);uT(x,w.name,58+k*314,188,30,on?UC.ink:UC.tx,'left',900,270);}
    const SN={ar:'突撃銃',sg:'散弾銃',sr:'狙撃銃',rl:'ロケット',ml:'ミサイル',gr:'擲弾',sp:'特殊'};
    WCAT_ORDER.forEach((c,q)=>uB(x,40+(q%4)*157,216+(q>3?58:0),149,50,SN[c],{on:UI.cat===c,sz:23,id:'cat_'+c},uSet(()=>{UI.cat=c;UI.ws=0;})));
    const L=ARSENAL.filter(w=>w.cat===UI.cat&&own.has(w.id));
    L.slice(UI.ws,UI.ws+6).forEach((w,q)=>{const y=340+q*74,on=save.loadout[UI.slot]===w.id,ot=save.loadout[1-UI.slot]===w.id;uB(x,40,y,560,66,'',{on,id:w.id},uSet(()=>{const k=UI.slot;if(ot)save.loadout[1-k]=save.loadout[k];save.loadout[k]=w.id;persist();vrHold(k);}));
      uT(x,w.name,58,y+44,30,on?UC.ink:UC.tx,'left',900,380);uT(x,(ot?'武器'+(2-UI.slot)+'で使用中　':'')+'Lv'+w.lv,584,y+43,23,on?UC.ink:UC.dim,'right');});
    if(!L.length)uT(x,'まだ持っていません。緑の箱から出ます。',58,384,26,UC.dim);
    uList(x,608,340,440,L.length,6,UI.ws,v=>{UI.ws=v;});
    const w=wstat(save.loadout[UI.slot]);uT(x,WCAT[w.cat],700,146,25,UC.hz);uT(x,w.name,700,204,46,UC.tx,'left',900,540);uT(x,'Lv'+w.lv,700,242,25,UC.dim);
    let y=uWrap(x,w.desc,700,290,540,26,37,3,UC.tx,500)+22;
    for(const [k,v] of [['威力',Math.round(w.dmg)+(w.pellets>1?' × '+w.pellets:'')+(w.count>1?' × '+w.count:'')],['連射',w.rof.toFixed(1)+' 発／秒'],['弾数',w.mag],['リロード',w.reload.toFixed(1)+' 秒'],['射程',w.range+' m'],['爆発',w.radius?w.radius+' m':null],['貫通',w.pierce||null]]){if(v==null)continue;uT(x,k,700,y,26,UC.dim);uT(x,String(v),1240,y,28,UC.tx,'right');x.fillStyle='rgba(239,230,210,.14)';x.fillRect(700,y+12,540,2);y+=46;}
    uT(x,'手に持って確かめられます',700,776,23,UC.dim);},
  s(x){ // 設定
    const R=[['向きの変え方','turn',[['30度ずつ',30],['45度ずつ',45],['なめらか',0]]],['移動中に視野の端を暗く','vig',[['強く',2],['弱く',1],['しない',0]]],['歩く速さ','spd',[['ゆっくり',0],['ふつう',1],['速い',2]]],['敵の数','cnt',[['少なめ',0],['ふつう',1],['多め',2]]],['遠くの小物','det',[['減らす',0],['ふつう',1],['増やす',2]]],['銃を持つ手','lefty',[['右手',false],['左手',true]]],['レーダーの大きさ','rad',[['小さい',0],['ふつう',1],['大きい',2]]],['手元の操作説明','help',[['出す',true],['出さない',false]]],['画面に重さの数字（fps など）','fps',[['出す',true],['出さない',false]]]];
    R.forEach(([n,k,O],q)=>{const y=116+q*66;uT(x,n,44,y+40,28,UC.tx,'left',700,400);O.forEach(([t,v],j)=>uB(x,470+j*184,y,176,56,t,{on:VRS[k]===v,sz:26,id:k+j},uSet(()=>{VRS[k]=v;vrApply(true);if(k==='lefty')vrHands();if(k==='rad')vrRadPos();})));});
    uT(x,'いま '+Math.round(VR.fps)+' fps',1240,152,26,UC.dim,'right');
    {const y=650;uT(x,'音',44,y+40,28);uB(x,470,y,176,56,'BGM '+(save.bgm?'ON':'OFF'),{on:!!save.bgm,sz:24},uSet(()=>$('bgmBtn').click()));uB(x,654,y,176,56,'隊員の声 '+(save.voice?'ON':'OFF'),{on:!!save.voice,sz:22},uSet(()=>$('voiceBtn').click()));uB(x,838,y,236,56,'声の音量 '+Math.round(vvol()*100)+'%',{sz:24},uSet(vvolNext));}
    {const y=722;uT(x,'目の高さ',44,y+40,28);uB(x,470,y,300,56,'いまの姿勢に合わせる',{sz:25},uSet(()=>{VR.cal=false;}));uT(x,'座っていても、立った高さで見えます',790,y+38,23,UC.dim,'left',700,450);}}};
const uiV={
  lobby(x){[['m','作戦'],['w','装備'],['c','二人'],['s','設定']].forEach(([k,s],i)=>uB(x,40+i*158,34,150,62,s,{on:UI.tab===k,sz:32,wt:900,id:'tab_'+k},uSet(()=>{UI.tab=k;if(k==='w'){UI.cat=WBYID[save.loadout[UI.slot]].cat;UI.ws=0;vrHold(UI.slot);}})));
    uT(x,'最大アーマー',700,58,21,UC.dim);uT(x,String(BASE_HP+save.armor),700,94,32,UC.tx,'left',400,0,VRD);uT(x,'クリア',870,58,21,UC.dim);uT(x,MISSIONS.filter((_,i)=>DIFFS.some((_,d)=>save.cleared[d+':'+i])).length+'/'+MISSIONS.length,870,94,32,UC.tx,'left',400,0,VRD);
    uB(x,1050,34,190,62,'VRを終わる',{sz:26},()=>VR.s.end());if(NET.role==='host'&&NET.room){x.fillStyle=NET.matePeer?UC.ok:UC.hz;x.beginPath();x.arc(494,46,9,0,7);x.fill();}uiTab[UI.tab](x);},
  pause(x){uT(x,NET.on?'メニュー':'一時停止',40,112,68,UC.tx,'left',900);if(NET.on)uT(x,'二人プレイ中は、作戦は止まりません',600,160,25,UC.hz,'left',700,640);uT(x,`MISSION ${String(stageIdx+1).padStart(2,'0')}　${ST.name}　${DF.name}`,44,162,27,UC.dim,'left',700,560);
    uB(x,40,200,540,130,'再開',{on:true,sz:56,wt:900},()=>vrResume());uB(x,40,350,540,92,'設定',{sz:34},uSet(()=>{UI.view='pset';}));uB(x,40,462,540,92,'作戦を中止して作戦室へ',{sz:34},()=>vrLobby());uB(x,40,574,540,92,'VRを終わる',{sz:34},()=>VR.s.end());
    uT(x,`残り ${H.leftN.textContent||0}体　撃破 ${G.kills}　時間 ${fmtTime(G.time)}`,44,730,28,UC.tx,'left',700,560);
    const [A,B,X,Y]=VRS.lefty?['X','Y','A','B']:['A','B','X','Y'],gh=VRS.lefty?'左':'右',sh=VRS.lefty?'右':'左';uT(x,'操作',640,112,34,UC.hz,'left',900);
    [[gh+'トリガー','射撃'],[gh+'グリップ','リロード'],[gh+'スティック','向きを変える'],[A,'ジャンプ'],[B,NET.on?'武器を替える。戦車では主砲と機銃、二人なら席替え':'武器を替える。戦車では主砲と機銃'],[sh+'スティック','移動（押し込むと隊員と歌う）'],[sh+'グリップ','銃を両手で支える'],[X,'よける。戦車のそばでは乗り降り'],[Y,'一時停止']].forEach(([k,v],i)=>{uT(x,k,640,166+i*58,28,UC.dim);uT(x,v,850,166+i*58,28,UC.tx,'left',700,400);x.fillStyle='rgba(239,230,210,.12)';x.fillRect(640,182+i*58,600,2);});rdLegend(x);},
  pset(x){uB(x,40,30,240,66,'← 戻る',{sz:30},uSet(()=>{UI.view='pause';}));uT(x,'設定',320,78,40,UC.tx,'left',900);uiTab.s(x);},
  result(x){const win=G.state==='win',nx=win&&stageIdx+1<MISSIONS.length;uT(x,win?'作戦成功':'作戦失敗',640,150,104,win?UC.hz:UC.ng,'center',900);uT(x,$('resSub').textContent,640,206,28,UC.dim,'center',700,1200);
    [['撃破数',$('resKills').textContent],['進行度',$('resWave').textContent],['作戦時間',$('resTime').textContent],['アーマー獲得',$('resArmor').textContent]].forEach(([k,v],i)=>{const X0=70+i*290;x.fillStyle='rgba(239,230,210,.07)';x.fillRect(X0,250,270,130);uT(x,k,X0+135,290,24,UC.dim,'center');uT(x,v,X0+135,356,50,UC.tx,'center',400,250,VRD);});
    uWrap(x,$('resNote').textContent,80,436,1120,28,42,4,UC.tx,500);
    if(nx)uB(x,70,630,440,130,'次の作戦へ',{on:true,sz:46,wt:900},()=>vrStart(stageIdx+1));uB(x,nx?530:70,630,nx?340:560,130,'もう一度',{on:!nx,sz:nx?36:46,wt:900},()=>vrStart(stageIdx));uB(x,nx?890:650,630,nx?320:560,130,'作戦室へ',{sz:36,wt:900},()=>vrLobby());}};
function uiDraw(){UI.dirty=false;UI.hits=[];UI.hov=-1;const x=VRui.x;x.clearRect(0,0,1280,820);x.fillStyle='rgba(20,17,14,.95)';x.fillRect(0,0,1280,820);uStripe(x,0,1280,14);uStripe(x,806,1280,14);uiV[UI.view](x);VRui.t.needsUpdate=true;}
function uiPlace(){const y=UI.yaw=vrHeadYaw();UI.off=0;VRui.m.position.set(VR.hx+Math.sin(y)*1.9,VR.hy-.05,VR.hz+Math.cos(y)*1.9);VRui.m.rotation.set(0,y+Math.PI,0);}
function uiOpen(v,tab){UI.view=v;if(tab)UI.tab=tab;UI.dirty=true;UI.t=0;if(v==='lobby')UI.ms=clamp(selMission-3,0,Math.max(0,MISSIONS.length-8));uiPlace();}
function uiClose(){UI.view=null;VRui.m.visible=false;VR.wait=true;}
function uiTick(dt){
  const on=!!UI.view&&!VR.loading&&VR.noPad<=1.5;VRui.m.visible=on;VRray.visible=VRcur.visible=VRhov.visible=false;if(!on)return;
  if((UI.t+=dt)>1&&(UI.view==='pset'||(UI.view==='lobby'&&UI.tab==='s'))){UI.t=0;UI.dirty=true;} // fps の表示を更新
  if(UI.dirty)uiDraw();
  if(!VR.cal){uiPlace();return;}UI.off=Math.abs(wrapPi(vrHeadYaw()-UI.yaw))>1.15?UI.off+dt:0;if(UI.off>.7)uiPlace(); // 横を向いたままなら、板を正面に持ってくる
  if(VR.eL)UI.ptr='L';if(VR.eR)UI.ptr='R';const h=UI.ptr==='L'&&VR.L.visible?VR.L:VR.R;if(!h.visible)return;
  VRui.m.updateMatrix();_vm.copy(VRui.m.matrix).invert();_vo.copy(h.position).applyMatrix4(_vm);_vd.set(0,0,-1).applyQuaternion(h.quaternion).transformDirection(_vm);
  let px=-1,py=-1,t=2.2;if(_vd.z<-1e-3){const k=-_vo.z/_vd.z;px=((_vo.x+_vd.x*k)/VRui.W+.5)*VRui.w;py=(.5-(_vo.y+_vd.y*k)/VRui.H)*VRui.h;if(px>=0&&px<VRui.w&&py>=0&&py<VRui.h){t=k;VRcur.visible=true;VRcur.position.set((px/VRui.w-.5)*VRui.W,(.5-py/VRui.h)*VRui.H,.004);}else px=-1;}
  VRray.visible=true;VRray.position.copy(h.position);VRray.quaternion.copy(h.quaternion);VRray.scale.set(1,1,t);
  let hv=-1;if(px>=0)for(let i=UI.hits.length-1;i>=0;i--){const b=UI.hits[i];if(px>=b.x&&px<b.x+b.w&&py>=b.y&&py<b.y+b.h){hv=i;break;}}
  if(hv!==UI.hov){UI.hov=hv;if(hv>=0)vrBuzz(h===VR.L?'sup':'gun',.2,12);}
  if(hv>=0){const b=UI.hits[hv];VRhov.visible=true;VRhov.position.set(((b.x+b.w/2)/VRui.w-.5)*VRui.W,(.5-(b.y+b.h/2)/VRui.h)*VRui.H,.002);VRhov.scale.set(b.w/VRui.w*VRui.W,b.h/VRui.h*VRui.H,1);if(h===VR.L?VR.eL:VR.eR)uiClick(b);}
  const v=Math.abs(VR.sy)>Math.abs(VR.ry)?VR.sy:VR.ry;UI.rep-=dt;if(Math.abs(v)<.5)UI.rep=0;else if(UI.rep<=0&&UI.view==='lobby'){UI.rep=.16;const d=Math.sign(v);
    if(UI.tab==='m'){const n=clamp(UI.ms+d,0,Math.max(0,MISSIONS.length-8));if(n!==UI.ms){UI.ms=n;UI.dirty=true;}}else if(UI.tab==='w'){const L=ARSENAL.filter(w=>w.cat===UI.cat&&save.owned.includes(w.id)).length,n=clamp(UI.ws+d,0,Math.max(0,L-6));if(n!==UI.ws){UI.ws=n;UI.dirty=true;}}}
}
function uiClick(b){vrBuzz(UI.ptr==='L'?'sup':'gun',.6,25);try{sfx.click();}catch(e){}b.fn();}
// ---- 「二人」の画面
function uiCoop(x){const host=NET.role==='host',ok=host&&NET.room;
  uT(x,'二人プレイ',40,176,46,UC.tx,'left',900);uT(x,'もう一人は、スマホや PC で参加します',40,218,26,UC.dim);
  const url=(location.host+location.pathname).replace(/index\.html$/,'');let y=276;
  for(const [n,a,b] of [['1','相手の端末で、このページを開く',url],['2','「二人プレイ」を押し、4桁の番号を入れる','名前は、入れなくても参加できます'],['3','ここで作戦を選んで出撃する','相手も同じ戦場に出ます。出撃したあとからでも入れます']]){x.fillStyle=UC.hz;x.beginPath();x.arc(66,y-10,24,0,7);x.fill();uT(x,n,66,y,30,UC.ink,'center',900);uT(x,a,108,y,28,UC.tx,'left',700,500);uT(x,b,108,y+38,23,n==='1'?UC.hz:UC.dim,'left',700,500);y+=112;}
  y=uWrap(x,'戦車には二人で乗れます。先に乗った人が運転と主砲、あとの人が機銃。B で席を替われます。',40,y,570,23,32,2,UC.tx,700);uWrap(x,'体力が0になると戦闘不能。相方がそばに3秒いると、起き上がれます。二人とも倒れると作戦失敗です。',40,y+6,570,23,32,2,UC.dim,700);
  x.fillStyle='rgba(239,230,210,.06)';x.fillRect(660,130,580,420);
  if(ok){uT(x,'部屋番号',950,190,28,UC.dim,'center');uT(x,String(NET.code).split('').join(' '),950,340,150,UC.hz,'center',400,560,VRD);
    if(NET.matePeer){uT(x,(NET.mateNick||'相方')+' が参加しました',950,430,36,UC.ok,'center',900,540);uT(x,'「作戦」を選んで出撃してください',950,480,26,UC.tx,'center');}
    else if(/^相手/.test(NET.msg||''))uWrap(x,NET.msg,700,410,500,26,38,4,UC.hz,700); // 番号を入れた相手と、つながりかけている・つながらなかった
    else{uT(x,'相手を待っています…',950,430,34,UC.tx,'center',900);uT(x,'この番号を相手に伝えてください',950,480,26,UC.dim,'center');}
    uB(x,660,574,580,84,'作戦を選ぶ',{on:!!NET.matePeer,sz:36,wt:900},uSet(()=>{UI.tab='m';}));uB(x,660,680,580,76,'部屋を閉じる',{sz:28},uSet(()=>{leaveRoom();}));}
  else if(host){uT(x,'部屋を準備しています…',950,340,36,UC.tx,'center',900);}
  else{uWrap(x,NET.ok?(NET.msg||'部屋を作ると、ここに4桁の番号が出ます。'):'このブラウザでは通信が使えません。',700,220,500,28,42,6,NET.msg?UC.hz:UC.tx,700);uB(x,660,574,580,110,'部屋を作る',{on:true,sz:46,wt:900,dis:!NET.ok},uSet(()=>{hostRoom();}));}
}
