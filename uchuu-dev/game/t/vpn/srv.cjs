// net.sh が動かす。server＝引き合わせ（PeerServer）と STUN、forward＝各端末の 127.0.0.1:9000 から引き合わせへの橋（https のページから ws を許すため）
const H='192.0.2.10',net=require('net');
if(process.argv[2]==='forward')net.createServer(c=>{const s=net.connect(9000,H);c.pipe(s);s.pipe(c);c.on('error',()=>s.destroy());s.on('error',()=>c.destroy());}).listen(9000,'127.0.0.1');
else{const {PeerServer}=require('/home/claude/net/node_modules/peer');PeerServer({port:9000,host:H,path:'/'});
  const s=require('dgram').createSocket('udp4');s.on('message',(d,r)=>{if(d.length<20||d.readUInt16BE(0)!==1)return;const o=Buffer.alloc(32);o.writeUInt16BE(0x101,0);o.writeUInt16BE(12,2);d.copy(o,4,4,20);o.writeUInt16BE(0x20,20);o.writeUInt16BE(8,22);o[25]=1;o.writeUInt16BE(r.port^0x2112,26);
    const c=[0x21,0x12,0xa4,0x42];r.address.split('.').forEach((v,i)=>{o[28+i]=v^c[i];});s.send(o,r.port,r.address);});s.bind(3478,H);}
