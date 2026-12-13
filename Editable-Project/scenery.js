/* LUMA//LINE • procedural skyline, drawn once per layer and scrolled at different speeds. */
(() => {
  'use strict';
  const themes = [
    ['#0c0934','#251364','#6c2ab4','#e245bc','#ff8275','#ffd279','#ff5f82','#361455','#25134f','#120d35','#9d50ff','#ff49b9','#31f5fa'],
    ['#061731','#112c61','#225590','#29b39f','#97eca8','#fff4b2','#7fffd0','#104753','#143260','#071435','#54c3f6','#e69bff','#55ffd2'],
    ['#100836','#34146a','#8227c6','#bd36d1','#ff4d8b','#fffb73','#ff6789','#4f197e','#271154','#130931','#a545ff','#ff35a8','#ffe745'],
    ['#1c092c','#460e46','#92205a','#ee485c','#ffa135','#fff5a6','#ff714a','#692144','#451138','#210e29','#ec4751','#ff9234','#ffbd7a'],
    ['#061747','#102977','#1b6fb5','#04b6d2','#53fce2','#fffbce','#55f1ff','#144681','#152c62','#081632','#4485ff','#36ffdf','#ff93d5'],
    ['#100a35','#232559','#433992','#835bd3','#fe86bf','#cefff1','#ba75ff','#342356','#251343','#110c32','#9660ff','#ff7dcb','#79ffeb']
  ];
  // Horizon, sky, sun, architecture and beacon colors for each new course.
  const swatches=[
    '4332ca 25a8ff ed92ff fffbc3 967aff 5deaff',
    '4824aa ed489c ffa75f fff48d f94fa9 8bfff7',
    '164a85 01bbbd a3f89e fffbc6 35dcff ff7bf7',
    '65378a b83dd2 fa76ca ffd9ec b276ff 90fff9',
    '81235f f24476 ffb45c ffeca3 ff689b ffed82',
    '205a94 28acde 71ffdd cbffec 619dff 52fff0',
    '4c238e ae4191 ff9365 fff6ac dc6be6 feee97',
    '42289e 7180f9 f1c3ff ffead2 957cff 6bffed',
    '371ea3 4a79fa 60e9f7 feffce 9274ff ff99db',
    '911d45 ff6232 ffce63 fff9b7 ff614a ffd884',
    '102b6b 5146a9 87a0fa dcfff9 7081ea a8f7ff',
    '281e75 7146e1 e494fe eee8ff 9858ec e5a8ff',
    '331993 be299b ff956a fff899 ee62fc 5fe5ff',
    '0c4a79 23ad98 97eed5 ffcde8 4cd9c9 f2a2ff',
    '20165a 5338ae 9957c4 ffcce8 9e7afe ff87ea',
    '50159c bb32e1 fb5f95 ffe695 b263ff 35f8ff',
    '2a247f da397d ff9773 fff8c2 de59bf ffe4ac',
    '253697 228ee6 76e5ea fffada 70a0f6 cb94ff',
    '612099 ef4d90 ffb45c fff8b0 eb73dc 6affe3'
  ];
  function shade(col,brightness){
    return '#'+col.slice(1).match(/../g).map(v=>Math.round(parseInt(v,16)*brightness).toString(16).padStart(2,'0')).join('');
  }
  for(const line of swatches){
    const [a,b,d,s,f,k]=line.split(' ').map(x=>'#'+x);
    themes.push(['#08062b',shade(a,.6),a,b,d,s,d,shade(a,.68),shade(a,.41),'#0e0b2a',f,d,k]);
  }
  for(let i=25;i<100;i++){
    const base=themes[i%25],accent=themes[(i*3+Math.floor(i/25)*7)%25];
    themes.push(base.map((color,j)=>j>=10?accent[j]:[2,3,4,5,6].includes(j)?'#'+color.slice(1).match(/../g).map((v,k)=>Math.round(.55*parseInt(v,16)+.45*parseInt(accent[j].slice(k*2+1,k*2+3),16)).toString(16).padStart(2,'0')).join(''):color));
  }
  function horizon(c,w,id,t,rand){
    if(id<6)return;
    const star=t[12];
    function pixelPlanet(x,y,r,color){
      glow(c,x,y,r*2.8,color,.28);
      for(let dy=-r;dy<=r;dy++){
        const len=Math.floor(Math.sqrt(r*r-dy*dy));
        rect(c,color,x-len,y+dy,2*len,1);
        rect(c,t[1]+'af',x-len,y+dy,Math.floor(len*(1.38+dy/r*.48)),1);
        if(rand()<.22)rect(c,t[5]+'5b',x-len,y+dy,2*len,1);
      }
    }
    if(id>=21||id===17){
      pixelPlanet(w*.187,109,24,star);pixelPlanet(w*.25,93,7,t[4]);
      for(let j=0;j<5;j++){
        const x=rand()*w,y=rand()*105+27;
        for(let k=0;k<45;k++){
          rect(c,t[5]+'6a',x+k,y-k*.46,1,1);
        }
      }
    }
    if(id>=6&&id<=10){
      // Floating lanterns over the sky circuit.
      for(let j=0;j<w/30;j++){
        const x=rand()*w,y=85+rand()*123,d=1+Math.floor(rand()*2);
        glow(c,x,y,8*d,t[5],.32);
        rect(c,t[4],x-d,y-2*d,d*2,d*4);
        rect(c,t[5],x-d,y,d*2,d);rect(c,t[5],x,y+d*3,1,3);
      }
    }
    if(id>=11&&id<=15){
      for(let k=0;k<9;k++){
        const x=w*rand(),y=110+rand()*60,r=rand()*10+2;
        for(let j=-Math.floor(r);j<r;j++){
          const size=(r-Math.abs(j))*.57;
          rect(c,t[12]+'68',x-size,y+j,size,1);rect(c,t[5]+'b3',x,y+j,size,1);
        }
        glow(c,x,y,2*r,star,.21);
      }
    }
  }
  function random(seed) {
    return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
  }
  function layer(w,h) {
    const c=document.createElement('canvas'); c.width=w;c.height=h;return c.getContext('2d');
  }
  function rect(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
  function glow(c,x,y,r,color,opacity=1) {
    const a=c.globalAlpha;c.globalAlpha=a*opacity;
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(.5,color+'55');g.addColorStop(1,color+'00');
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.globalAlpha=a;
  }
  function sky(w,id,menu) {
    const c=layer(w,360),t=themes[id],rand=random(420+id),g=c.createLinearGradient(0,0,0,247);
    [0,.29,.54,.78,1].forEach((n,i)=>g.addColorStop(n,t[i]));
    c.fillStyle=g;c.fillRect(0,0,w,360);
    const sx=Math.floor(w*(w<360?.78:.766)),sy=192,R=Math.min(52,Math.floor(w*.122));
    glow(c,w*.47,147,147,t[10],.27);glow(c,sx,sy,157,t[4],.66);
    if([1,5,19,20,24].includes(id%25)) {
      for(let x=0;x<w;x++) {
        const y=95+26*Math.sin(x*.012)+9*Math.cos(x*.037);
        const a=c.createLinearGradient(x,y-75,x,y+32);
        a.addColorStop(0,t[12]+'00');a.addColorStop(.74,t[12]+'75');a.addColorStop(1,t[12]+'00');
        rect(c,a,x,y-75,1,107);
      }
    }
    for(let i=0;i<w*.59;i++){
      const x=rand()*w,y=rand()*202,b=rand();
      const col=rand()>.5?'#ffcaff':'#a2cbff';
      c.globalAlpha=.3+rand()*.7;
      if(b>.92){glow(c,x,y,5,col,.5);rect(c,col,x-1,y,3,1);rect(c,col,x,y-1,1,3);}
      rect(c,b>.8?'#ffffff':col,x,y,1,1);
    }
    c.globalAlpha=1;
    for(let i=0;i<3;i++) {
      const x=Math.round(w*[.088,.786,.56][i]),y=[96,50,25][i],len=[34,49,18][i];
      for(let j=0;j<len;j++){c.globalAlpha=(1-j/len)**1.7;rect(c,'#ffc2ff',x+j,y-j*.46,1,j<4?2:1);}
      c.globalAlpha=1;glow(c,x,y,6,'#ff92fb',.6);rect(c,'white',x,y,2,1);
    }
    // A stepped cloud silhouette with a lit lower edge and broken wisps.
    function cloud(x,y,width,height,col,light){
      let top=0,bottom=0;
      for(let j=0;j<width;j+=2) {
        const p=j/width;
        const k=Math.sin(p*Math.PI);
        if(rand()<.55)top=Math.floor((.62+.32*Math.sin(j*.135)+.19*Math.cos(j*.29)+.16*rand())*k*height);
        if(rand()<.32)bottom=Math.floor((.15+.15*rand())*k*height);
        rect(c,col,x+j,y-top,2,top+bottom+1);
        if(rand()>.22)rect(c,light,x+j,y+bottom,2,1+Math.floor(rand()*2));
      }
      for(let u=0;u<width/5;u++)rect(c,rand()>.4?col:light,x+rand()*width-12,y+3+rand()*7,2+rand()*23,1);
    }
    c.globalAlpha=.46;
    cloud(-40,119,w*.3+30,18,t[1],t[10]);cloud(w*.82,113,w*.25,15,t[1],t[10]);
    cloud(w*.12,165,w*.32,13,t[2],t[3]);cloud(w*.56,172,w*.27,10,t[2],t[3]);
    c.globalAlpha=1;
    glow(c,sx,sy,R*1.92,t[5],.48);glow(c,sx,sy,R*1.28,t[5],.5);
    const s=c.createLinearGradient(0,sy-R,0,sy+R);
    s.addColorStop(0,'#fffcd0');s.addColorStop(.32,t[5]);s.addColorStop(.94,t[6]);
    for(let y=-R;y<=R;y++){
      let d=Math.round(Math.sqrt(R*R-y*y));
      if(y>-.32*R && (y+R)%7 < (y/R+.4)*3.8)continue;
      rect(c,s,sx-d,sy+y,2*d,1);
    }
    if([5,16,23,24].includes(id%25)){
      for(let j=0;j<5;j++){
        c.beginPath();c.ellipse(sx,sy,R*1.72+j*2,R*.26+j*.6,-.3,0,Math.PI*2);
        c.strokeStyle=j%2?'#ffffffff':'#91ffe9a8';c.stroke();
      }
    }
    horizon(c,w,id<25?id:[6,13,22,9,17,12,23,7,15,21][Math.floor(id/10)],t,rand);
    c.globalAlpha=.68;
    cloud(-10,160,Math.round(w*.29),17,t[2],t[3]);cloud(w*.83,158,Math.round(w*.23),19,t[2],t[3]);
    for(let i=0;i<24;i++){
      const x=rand()*w,y=170+rand()*68;
      rect(c,rand()>.5?t[5]:t[3],x,y,3+rand()*43,1);
    }
    c.globalAlpha=1;
    // Distant hills.
    for(let l=0;l<2;l++){
      let v=0;c.globalAlpha=.35+l*.24;
      for(let x=0;x<w;x++){
        v=v*.93+rand()*2-1;
        const h=215+l*16+11*Math.sin(x*.021+l)+5*Math.sin(.068*x)+v;
        rect(c,t[7],x,h,1,268-h);
      }
    }
    c.globalAlpha=1;
    // Harbor below the towers.
    const sea=c.createLinearGradient(0,260,0,332);
    sea.addColorStop(0,t[3]);sea.addColorStop(.44,t[2]);sea.addColorStop(1,t[1]);
    rect(c,sea,0,260,w,100);
    for(let i=0;i<w*1.9;i++){
      const y=260+rand()*80;
      c.globalAlpha=rand()*.63;
      rect(c,rand()>.3?t[7]:t[3],rand()*w,y,2+rand()*19,1);
    }
    for(let i=0;i<245;i++){
      const y=260+rand()*68;
      c.globalAlpha=rand()*(330-y)/70;
      rect(c,i%3?t[5]:'#fff0ee',sx+(rand()-.5)*(y-205)-7,y,2+rand()*15,1);
    }
    c.globalAlpha=1;
    return c.canvas;
  }
  // Each skyline has its own silhouette and beacon colors.
  function landmark(c,w,t,id,rand){
    const box=(...a)=>rect(c,...a);
    const line=(col,x0,y0,x1,y1,z=1)=>{
      const len=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));
      for(let j=0;j<=len;j++)box(col,x0+(x1-x0)*j/len,y0+(y1-y0)*j/len,z,z);
    };
    if(id===1){
      for(let i=0;i<19;i++){
        const x=rand()*w,y=180+rand()*54,R=4+Math.floor(rand()*11),h=R*3.4;
        for(let k=0;k<h*1.35;k++){
          const q=k<h*.42?k/(h*.42):Math.max(0,1-(k-h*.42)/(.93*h));
          box(t[8],x-R*q,y+k-h,R*q,1);
          box(t[7],x,y+k-h,R*q,1);
        }
        line(t[12],x-R,y-h*.58,x,y-h);
        line(t[12]+'80',x,y-h,x+R,y-h*.58);
        line(t[12]+'92',x,y-h,x-1,y-.18*h);
        glow(c,x,y-h,R*1.6,t[12],.52);
      }
    }
    if(id===2){
      for(let j=0;j<4;j++){
        const x=w*(.12+j*.269),y=120+rand()*46;
        for(let k=0;k<3;k++){
          const d=k*11+6;
          box(t[8],x-d,y+18+k*22,d*2,3);
          box(t[12],x-d,y+18+k*22,d*2,1);
          for(const side of [-1,1]){
            line(t[8],x+side*3,y+10,x+side*15,261,2);
            line(t[8],x+side*(d-4),y+18+k*22,x-side*(d*.42),y+40+k*22,2);
          }
        }
        if(j!==3)for(let n=0;n<2;n++)for(let k=0;k<w*.269;k++){
          box(t[8],x+20+k,y+40+n*22+20*Math.sin(Math.PI*k/(w*.269)),1,1);
        }
        box(t[8],x-1,y-3,3,106);glow(c,x,y,14,t[12],.8);box('#fffcd7',x-1,y-1,3,3);
      }
    }
    if(id===3){
      for(let i=0;i<13;i++){
        const x=rand()*w,y=145+rand()*62,W=6+Math.floor(rand()*7);
        box(t[8],x,y,W,255-y);
        for(let j=0;j<3;j++){
          box(t[7],x-1,y+2+j*10,W+2,5);
          box(t[11],x-1,y+3+j*10,W+2,1);
        }
        glow(c,x+W/2,y,23,t[11],.49);
        for(let j=0;j<15;j++){
          const d=j*2.7;box(t[7]+'31',x-W/4+d*.76-rand()*6,y-5-d,rand()*W+j,rand()*9);
          box(t[5],x+rand()*W+d*.8,y-6-d,1,1);
        }
      }
    }
    if(id===4){
      for(let j=0;j<4;j++){
        const x=w*(.108+j*.267),y=220-j%2*31,R=Math.min(38,w*.073);
        for(let dx=-R;dx<=R;dx++){
          const dy=Math.sqrt(R**2-dx*dx);
          box(t[7],x+dx,y-dy,1,dy+28);
          box(t[12],x+dx,y-dy,1,1);
          box(t[11]+'80',x+dx,y-dy+3,1,1);
        }
        for(let k=-1;k<2;k++)box(t[8],x+k*R*.65-1,y-R*.72,2,R*1.4);
        for(let k=-1;k<2;k++)box(t[10],x-R,y+k*8,2*R,2);
        box(t[8],x-1,y-R-9,3,11);glow(c,x,y-R-9,12,t[11],.8);
      }
    }
  }
  function buildings(w,id,depth){
    const c=layer(w,360),t=themes[id],rand=random(87+depth*313+id*15),base=260+depth*5;
    const box=(...args)=>rect(c,...args);
    const dark=t[7+depth],light=t[10],hot=t[11],ice=t[12];
    function aerial(x,y,h) {
      box(dark,x-1,y-h*.38,3,h*.4);box(dark,x,y-h,1,h);
      glow(c,x,y-h,5,hot,.85);box('#ffcbff',x,y-h,1,1);
    }
    function tower(x,b,wid,h,variant=0){
      let y=b-h;
      if(variant===1) {
        box(dark,x+4,y-9,wid-8,10);box(dark,x+6,y-15,wid-12,8);
        aerial(x+Math.floor(wid/2),y-14,22);
        box(ice,x+5,y-8,wid-10,1);
        box(hot,x+7,y-13,wid-14,1);
      }
      if(variant===2) {
        for(let i=0;i<wid;i+=2)box(dark,x+i,y-i*.65,2,i*.65+1);
        aerial(x+wid-3,y-6,30);aerial(x+wid-6,y-6,21);
      }
      if(rand()>.4)box(dark,x+wid*.12,y-3,wid*.44,4);
      if(rand()>.54)aerial(x+Math.floor(rand()*wid),y,5+Math.floor(rand()*14));
      box(dark,x,y,wid,h);
      box(light+'44',x,y,Math.ceil(wid*.26),h);
      box(light+'88',x,y,1,h);
      if(depth>0){
        let sign=rand()>.68?hot:rand()>.68?ice:light;
        if(rand()>.55)box(sign,x,y+1,wid,1);
        if(rand()>.64)box(sign,x+wid-3,y+2,1,h*.48);
        let kind=rand();
        for(let j=y+5;j<b-2;j+=depth===2?5:4) {
          if(rand()<.13) continue;
          let col=rand()>.88?sign:light;
          c.globalAlpha=.19+rand()*.55;
          if(kind>.45)box(col,x+2,j,Math.floor(wid*(rand()*.32+.38)),1);
          else for(let i=x+2;i<x+wid-2;i+=3)if(rand()>.46)box(col,i,j,1,2);
        }
        c.globalAlpha=1;
        if(wid>=17 && h>60){
          box(dark,x+wid-9,y+7,7,h-13);
          const length=Math.floor(h*.47);
          box(sign,x+wid-8,y+9,2,length);
          box(sign+'90',x+wid-5,y+9,1,length);
          glow(c,x+wid-7,y+9+length*.45,12,sign,.33);
        }
      } else {
        for(let j=0;j<h/3;j++)box(t[4]+'88',x+2+rand()*(wid-4),y+2+rand()*(h-3),1,1);
      }
      for(let i=0;i<15;i++){
        c.globalAlpha=rand()*.77;
        box(i%4?dark:hot,x+(rand()-.5)*8,b+rand()*29,wid*.56,1);
      }
      c.globalAlpha=1;
    }
    if(depth===0 && id>0)landmark(c,w,t,id<6?id:1+(id*3)%4,rand);
    if(depth<2) {
      for(let x=0;x<w;){
        let wid=Math.floor(5+rand()*(depth?17:9));
        let h=6+Math.floor(rand()*(depth?41:29));
        if(depth) h+=Math.floor(10*Math.cos(x*.033));
        if(rand()<.09)h+=19;
        tower(x,base,wid,Math.max(8,h));
        x+=wid+Math.floor(rand()*(depth?6:2));
      }
      box(dark,0,base-2,w,3);
    }else{
      for(const side of [0,1]){
        c.save();if(side){c.translate(w,0);c.scale(-1,1);}
        const a=Math.min(w/620,1.35), s=Math.min(1,w/455);
        // Tiered silhouettes frame the play field.
        const skyline=side?[[0,30,164],[22,28,118,2],[43,24,91],[66,17,72],[81,19,43],[97,22,24]]:
          [[0,34,123],[27,15,95],[40,30,144,1],[68,17,100],[82,24,70,2],[104,15,50],[116,27,31]];
        for(const [x,m,h,v] of skyline) tower(Math.floor(x*a),296,Math.max(8,Math.ceil(m*a)),Math.floor(h*s),a>.65?v:0);
        if(a>.6){
          const x=Math.floor((side?15:47)*a),y=side?198:186;
          box('#100931',x-2,y-2,15,36);
          box(hot,x-1,y-1,13,34);box(t[8],x,y,11,32);
          for(let i=0;i<3;i++)for(let j=0;j<5;j++){
            box(hot,x+1+j,y+5+i*9+Math.floor(j*.8),2,2);
            box('#ffd5fc',x+5+j,y+8+i*9-Math.floor(j*.8),1,2);
          }
          glow(c,x+4,y+16,26,hot,.34);
        }
        for(let i=0;i<5;i++)tower(Math.floor(i*32*a),328,Math.ceil(33*a),Math.round((74-9*i)*s+rand()*27));
        if(a>.58){
          const leftY=side?140:166;
          for(let x=0;x<96*a;x++){
            const f=x/(96*a);
            const y=leftY+f*(221-leftY)+Math.sin(f*Math.PI)*24;
            box(dark,x,y,1,1);box(dark,x,y+Math.sin(f*Math.PI)*10+3,1,1);
          }
        }
        c.restore();
      }
      // Broken piers and harbor lamps.
      for(let i=0;i<23;i++){
        const x=rand()*w,y=292+rand()*8;
        box(dark,x,y,11,2);box(ice,x+2,y-1,2,1);
      }
    }
    return c.canvas;
  }
  let cache;
  function render(c,w,h,id,scroll,time,menu,quiet){
    const W=Math.ceil(w/h*360);
    if(!cache||cache.W!==W||cache.id!==id||cache.menu!==menu){
      cache={id,menu,W,sky:sky(W,id,menu),strips:[0,1,2].map(d=>buildings(W,id,d))};
    }
    c.save();c.imageSmoothingEnabled=false;
    c.drawImage(cache.sky,0,0,w,h);
    if(!quiet){
      const rand=random(265);
      for(let i=0;i<Math.round(W/9);i++){
        const x=rand()*w,y=rand()*h*.49,v=1+Math.sin(time*(1+rand()*2)+i*7);
        c.globalAlpha=v*.49;
        const size=h/450*(i%5?1:2);
        rect(c,'#fffbee',x-size,y,3*size,size);rect(c,'#fffbee',x,y-size,size,3*size);
      }
    }
    cache.strips.forEach((strip,i)=>{
      const x=-Math.floor((scroll*[.045,.105,.215][i])%w);
      c.globalAlpha=(menu?[.51,.88,1]:[.37,.74,.9])[i];
      c.drawImage(strip,x,0,w,h);
      if(x!==0)c.drawImage(strip,x+w,0,w,h);
    });
    c.globalAlpha=1;
    if(id&& !quiet) {
      const fg=random(135);
      for(let j=0;j<Math.min(70,W*.12);j++){
        const x=(fg()*w+time*(j%7-3)*3+w)%w;
        const y=h*(.86-(fg()*.6+time*(.013+fg()*.024))%.6);
        c.globalAlpha=.17+.43*Math.sin(j*.6+time)**2;
        const d=h/360;
        if(id===4||id===8||id===11||id===16) {
          c.strokeStyle='#b9ffff';c.beginPath();c.arc(x,y,(2+j%5)*d,0,Math.PI*2);c.stroke();
          rect(c,'#cefff6',x-d,y-d*(j%5+2),2*d,d);
        }else rect(c,themes[id][5],x,y,d,d*(id===3?2:1));
      }
      c.globalAlpha=1;
    }
    if(!menu){
      const shade=c.createLinearGradient(0,0,0,h);
      shade.addColorStop(0,'#05042370');shade.addColorStop(.27,'#0907380a');shade.addColorStop(.85,'#08043194');
      rect(c,shade,0,0,w,h);
    }
    c.restore();
  }
  window.City={render,glow,random,layer,rect,themes};
})();
