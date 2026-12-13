/* Private Wi-Fi preview. Serves a single in-memory copy of the game.
   The QR code is generated locally and has no external dependencies. */
'use strict';
const http=require('node:http'),os=require('node:os'),fs=require('node:fs'),path=require('node:path');
function qr(url){
  // QR version 2-L, byte mode, mask 0. 34 data bytes and 10 parity bytes.
  const bytes=Buffer.from(url,'ascii');
  if(bytes.length>32)throw Error('Address too long');
  const bits=[],push=(v,n)=>{for(let b=n-1;b>=0;b--)bits.push((v>>b)&1);};
  push(4,4);push(bytes.length,8);for(const x of bytes)push(x,8);push(0,4);
  for(let i=0;bits.length<272;i++)push(i%2?17:236,8);
  const data=[];
  for(let i=0;i<272;i+=8)data.push(bits.slice(i,i+8).reduce((a,b)=>2*a+b,0));
  const mul=(a,b)=>{let p=0;while(b){if(b&1)p^=a;b>>=1;a=(a<<1)^((a&128)?285:0);}return p;};
  let divisor=[1];
  for(let i=0;i<10;i++){
    const factor=Array(i).fill(2).reduce(mul,1);
    const prev=divisor;divisor=Array(prev.length+1).fill(0);
    prev.forEach((x,j)=>{divisor[j]^=x;divisor[j+1]^=mul(x,factor);});
  }
  const ec=Array(10).fill(0);
  for(const x of data){
    const a=x^ec.shift();ec.push(0);
    for(let j=0;j<10;j++)ec[j]^=mul(divisor[j+1],a);
  }
  for(const x of ec)push(x,8);
  const grid=Array.from({length:25},()=>Array(25).fill(null));
  const put=(x,y,v)=>{if(x>=0&&y>=0&&x<25&&y<25)grid[y][x]=Number(v);};
  for(const [cx,cy] of [[3,3],[21,3],[3,21],[18,18]]){
    const align=cx===18,n=align?2:4;
    for(let x=-n;x<=n;x++)for(let y=-n;y<=n;y++){
      const d=Math.max(Math.abs(x),Math.abs(y));
      put(cx+x,cy+y,align?d!==1:d!==2&&d!==4);
    }
  }
  for(let i=8;i<17;i++){put(i,6,1-i%2);put(6,i,1-i%2);}
  for(let i=0;i<15;i++){
    const v=(0x77c4>>i)&1;
    put(8,i<6?i:i<8?i+1:i+10,v);
    put(i<8?24-i:i===8?7:14-i,8,v);
  }
  put(8,17,1);
  let idx=0,up=true;
  for(let right=24;right>0;right-=2){
    if(right===6)right--;
    for(let j=0;j<25;j++){
      const y=up?24-j:j;
      for(const x of [right,right-1])if(grid[y][x]===null)put(x,y,(bits[idx++]||0)^Number((x+y)%2===0));
    }
    up=!up;
  }
  return grid;
}
function svg(url){
  const modules=qr(url).map((row,y)=>row.map((v,x)=>v?'M'+(x+4)+' '+(y+4)+'h1v1h-1z':'').join('')).join('');
  return '<svg viewBox="0 0 33 33" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg"><rect width="33" height="33" fill="white"/><path fill="#07031e" d="'+modules+'"/></svg>';
}
function isPrivate(ip){return /^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.)/.test(ip);}
function host(){
  let interfaces={};
  try{interfaces=os.networkInterfaces();}catch{console.warn('Automatic address detection unavailable. Enter your Wi-Fi IPv4 address on the local QR page.');}
  const ips=[...new Set(Object.values(interfaces).flat().filter(a=>!a.internal&&a.family==='IPv4'&&isPrivate(a.address)).map(a=>a.address))];
  const file=fs.readFileSync(path.join(__dirname,'index.html'));
  const port=8790;
  if(!ips.length)console.warn('No private IPv4 Wi-Fi address found. Connect this computer to Wi-Fi and restart the launcher.');
  const urls=ips.map(ip=>'http://'+ip+':'+port+'/');
  const page=links=>'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Luma Line • Play on a phone</title>'+
  '<style>body{margin:0;padding:5vh 4vw;background:radial-gradient(ellipse at top,#35206c,#090627 75%);min-height:90vh;color:white;text-align:center;font:17px/1.55 system-ui}h1{font:900 clamp(32px,6vw,60px) monospace;letter-spacing:-.06em;margin:10px 0}i,a{color:#6ffff1}svg{display:block;margin:0 auto 15px;width:min(320px,70vw);border-radius:9px}section{display:inline-block;padding:22px;margin:8px;border:1px solid #765fc3;border-radius:19px;background:#17103a}p{margin:12px auto 26px;max-width:600px}small{display:block;margin-top:16px;color:#c4bdf7}</style>'+
  '<h1>LUMA<i>//</i>LINE</h1><p>Connect your phone to the same Wi-Fi as this computer. Scan a code with the phone camera or enter the address in the browser.</p>'+
  (links.map(url=>'<section>'+svg(url)+'<a href="'+url+'">'+url+'</a></section>').join('')||'<p>No private Wi-Fi address detected. Enter this computer’s private Wi-Fi IPv4 address from its network settings.</p>')+
  '<details><summary>Enter a different Wi-Fi address</summary><form action="/phone" method="get"><label>PC IPv4 address <input name="ip" inputmode="decimal" placeholder="192.168.1.5" required></label> <button>Create QR code</button></form></details>'+
  '<small>Keep the terminal open while connecting. Press Ctrl+C there to stop sharing.</small><small>Use a trusted network. Only the game is shared. Saves stay on each device.</small></html>';
  const server=http.createServer((req,res)=>{
    const addr=req.socket.remoteAddress;
    const local=addr==='127.0.0.1';
    if(req.method!=='GET'||(!local&&!isPrivate(addr))){res.writeHead(403);res.end();return;}
    res.setHeader('Cache-Control','no-store');
    res.setHeader('Content-Type','text/html; charset=utf-8');
    if(local&&(req.url==='/phone'||req.url.startsWith('/phone?'))){
      const ip=new URLSearchParams(req.url.split('?')[1]).get('ip');
      const manual=ip&&require('node:net').isIPv4(ip)&&isPrivate(ip);
      res.end(page(manual?['http://'+ip+':'+port+'/']:urls));return;
    }
    if(req.url==='/'||req.url==='/index.html'){res.end(file);return;}
    res.writeHead(404);res.end();
  });
  server.on('error',()=>{console.error('Cannot start the phone preview. Close any earlier launcher using port 8790.');process.exitCode=1;});
  server.listen(port,'0.0.0.0',()=>{
    console.log('QR page on this computer   http://127.0.0.1:8790/phone');
    urls.forEach(url=>console.log('Phone link   '+url));
    console.log('On a trusted private network only. Press Ctrl+C to stop.');
    if(process.platform==='win32')require('node:child_process').execFile('cmd.exe',['/d','/c','start','','http://127.0.0.1:8790/phone']);
  });
}
module.exports={qr,host};
if(require.main===module)host();
