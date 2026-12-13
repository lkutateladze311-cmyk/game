/* Pixel lettering, cabinet controls, character sprites and course tiles. */
(() => {
  'use strict';
  const {glow,rect,layer,random}=City;
  const ink='#090723',snow='#fffaff',mint='#62ffdb',lilac='#cbc2ff',gold='#ffdc59';
  const skins=[
    ['mint','Harbor Mint',0,'#62ffe2','#09d4c5','#1384ab'],
    ['solar','Solar Flare',6,'#fff46a','#ffa92a','#dc5540'],
    ['orchid','Glass Orchid',12,'#ebb4ff','#bb66ff','#763bd7'],
    ['ion','Ion Pulse',18,'#80f6ff','#2bbbff','#2f55d5'],
    ['cherry','Cherry Pop',26,'#ff9fcb','#ff4b80','#b1256e'],
    ['lime','Acid Lime',36,'#ceff68','#63ec46','#27a84b'],
    ['cloud','Cloud Nine',48,'#fffbff','#d1d1ff','#7975c5'],
    ['nova','Supernova',64,'#ffca75','#ff725b','#ec2ba1']
  ].map(([id,name,cost,light,mid,dark],i)=>({id,name,cost,light,mid,dark,i}));
  for(let i=8;i<60;i++){
    const a=i-8;
    const name=['Arc','Frost','Candy','Sky','Flux','Sun','Echo','Mist','Tidal','Halo','Star','Moon','Warp'][a%13]+' '+['Scout','Pilot','Drifter','Spirit'][Math.floor(a/13)];
    const hue=(v,d,shift)=>'#'+[0,2.094,4.189].map(x=>Math.round(v+d*Math.cos(x+i*2.4+shift)).toString(16).padStart(2,'0')).join('');
    skins.push({id:'prism'+i,name,cost:15+Math.floor(a/4)*8,i,light:hue(183,72,0),mid:hue(132,100,.36),dark:hue(87,67,1.1)});
  }
  skins.forEach(s=>s.tier=['Classic','Rare','Epic','Legend'][s.i<8?0:s.i<24?1:s.i<44?2:3]);
  const glyphs={
    A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],D:[30,17,17,17,17,17,30],
    E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[15,16,16,23,17,17,15],H:[17,17,17,31,17,17,17],
    I:[31,4,4,4,4,4,31],J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],
    M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],
    Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],
    U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,27,17],X:[17,17,10,4,10,17,17],
    Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],
    0:[14,17,17,17,17,17,14],1:[4,12,4,4,4,4,14],2:[30,1,1,14,16,16,31],3:[30,1,1,14,1,1,30],
    4:[18,18,18,31,2,2,2],5:[31,16,16,30,1,1,30],6:[14,16,16,30,17,17,14],7:[31,1,2,4,8,8,8],
    8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,1,14],
    '/':[1,1,2,4,8,16,16],'%':[25,25,2,4,8,19,19],'+':[0,4,4,31,4,4,0],'-':[0,0,0,31,0,0,0],
    '.':[0,0,0,0,0,6,6],':':[0,6,6,0,6,6,0],'!':[4,4,4,4,4,0,4],'?':[14,17,1,2,4,0,4],
    '<':[1,2,4,8,4,2,1],'>':[16,8,4,2,4,8,16],'|':[4,4,4,4,4,4,4],"'":[4,4,8,0,0,0,0]
  };
  const letters={};
  function text(c,str,x,y,size,col=snow,align='center',weight=.23,space=1.55,shadow=false) {
    str=String(str).toUpperCase();
    const len=(str.length*(5+space)-space+weight)*size;
    x-=align==='center'?len/2:align==='right'?len:0;
    const k=str+'_'+weight+'_'+space;
    let path=letters[k];
    if(!path){
      path=[];
      [...str].forEach((ch,i)=>(glyphs[ch]||[]).forEach((v,row)=>{
        for(let j=0;j<5;j++){
          if(v&(16>>j)){
            let end=j+1;while(end<5 && v&(16>>end))end++;
            path.push([(5+space)*i+j,row,end-j+weight]);j=end-1;
          }
        }
      }));
      if(Object.keys(letters).length<500)letters[k]=path;
    }
    function paint(color,off){
      c.beginPath();
      const oy=y-(7+weight)*size/2+off;
      for(const [a,b,d] of path){
        const xx=x+a*size,yy=oy+b*size;
        c.rect(Math.round(xx),Math.round(yy),Math.round(xx+d*size)-Math.round(xx),Math.round(yy+size*(1+weight))-Math.round(yy));
      }
      c.fillStyle=color;c.fill();
    }
    if(shadow){
      c.save();c.shadowColor=ink;c.shadowBlur=4;
      paint(ink,Math.ceil(size));paint(ink,Math.ceil(size));c.restore();
    }
    paint(col,0);
    return len;
  }
  function poly(c,pts,col){
    c.beginPath();c.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    c.closePath();c.fillStyle=col;c.fill();
  }
  function panel(c,x,y,w,h,r,col){
    poly(c,[x+r,y,x+w-r,y,x+w-r,y+r*.5,x+w-r*.5,y+r*.5,x+w-r*.5,y+r,x+w,y+r,x+w,y+h-r,x+w-r*.5,y+h-r,x+w-r*.5,y+h-r*.5,x+w-r,y+h-r*.5,x+w-r,y+h,x+r,y+h,x+r,y+h-r*.5,x+r*.5,y+h-r*.5,x+r*.5,y+h-r,x,y+h-r,x,y+r,x+r*.5,y+r,x+r*.5,y+r*.5,x+r,y+r*.5],col);
  }
  const colors={
    violet:['#3f218f','#966bfa','#6637cc','#ccacff','#ad85ff'],
    indigo:['#1e124e','#49347d','#332361','#9484d7','#654894'],
    mint:['#037885','#62ffce','#14dfaa','#eeffdc','#aaffdc'],
    gold:['#c1592b','#ffe67a','#ffb338','#fffada','#fff9c3'],
    dark:['#110d31','#302258','#22194b','#7f6cc0','#48377d'],
    flat:['#100e29','#211947','#181338','#7463ae','#40346d']
  };
  function button(c,x,y,w,h,type='violet',hover=false,down=false){
    const [under,hi,lo,rim,top]=colors[type];
    const d=Math.max(2,Math.round(Math.min(w,h)*.054)),depth=Math.round(d*1.5);
    let off=down?depth:hover?-2:0;
    const bx=x-w/2,by=y-h/2+off,H=h-off;
    panel(c,bx-d,by-d,w+2*d,H+2*d,3*d,ink);
    panel(c,bx,by,w,H,2*d,under);
    const g=c.createLinearGradient(0,by,0,by+h-depth);
    g.addColorStop(0,hi);g.addColorStop(.48,hi);g.addColorStop(.5,lo);g.addColorStop(1,lo);
    panel(c,bx,by,w,h-depth,2*d,hover?'#fffbee':rim);
    panel(c,bx+d*.8,by+d*.8,w-1.6*d,h-depth-1.6*d,1.6*d,g);
    rect(c,top,bx+2*d,by+d*.83,w-4*d,d*.95);
    rect(c,hover?'white':rim,bx+1.35*d,by+2*d,1.3*d,d);
    rect(c,under+'7f',bx+2*d,by+h-depth-1.76*d,w-4*d,d);
    if(hover)panel(c,bx+d,by+d,w-2*d,h-depth-2*d,d,'#ffffff23');
    return y+off-depth/2;
  }
  const logoGlyphs={
    L:['1110000','1110000','1110000','1110000','1110000','1110000','1110000','1111111','1111111'],
    U:['11100111','11100111','11100111','11100111','11100111','11100111','11100111','11111111','01111110'],
    M:['111000111','111101111','111111111','111111111','111010111','111010111','111000111','111000111','111000111'],
    A:['01111110','11111111','11100111','11100111','11111111','11111111','11100111','11100111','11100111'],
    '/':['000111','000111','001110','001110','001110','011100','011100','111000','111000'],
    I:['1111','1111','1111','1111','1111','1111','1111','1111','1111'],
    N:['11100111','11110111','11110111','11111111','11111111','11101111','11101111','11100111','11100111'],
    E:['1111111','1111111','1110000','1111110','1111110','1110000','1110000','1111111','1111111']
  };
  function makeLogo(){
    const c=layer(885,158);
    let x=30;
    const tiles=[];
    for(const ch of 'LUMA//LINE'){
      const rows=logoGlyphs[ch],slash=ch==='/';
      rows.forEach((row,j)=>{
        for(let i=0;i<row.length;i++)if(row[i]==='1'){
          tiles.push([x+i*10,14+j*12,slash,j,rows[j-1]?.[i]!=='1',rows[j+1]?.[i]!=='1']);
        }
      });
      x+=rows[0].length*10+(slash?(x<450?-9:7):ch==='A'?18:12);
    }
    c.transform(1,0,-.15,1,10,0);
    for(const [color,b,d] of [['#aa62ff',11,17],['#aa62ff',11,0],[ink,9,16],[ink,9,0],['#451a86',3,13],['#7a3bbc',1,10],['#b481ff',0,6]]){
      c.fillStyle=color;
      for(const [xx,y,a] of tiles)rect(c,a&&b<5?'#117880':color,xx-b,y+d-b,11+b*2,13+b*2);
    }
    const white=['#ffffff','#ffffff','#fffaff','#fffaff','#f8efff','#e7d9ff','#d7bcff','#c3a6ff','#bd9bff'];
    const teal=['#befff7','#88ffe8','#64ffec','#4dffdf','#29ffdc','#25fad2','#15efc4','#00e7c4','#02dbbf'];
    for(const [xx,y,a,j,high,low] of tiles){
      rect(c,(a?teal:white)[j],xx,y,11,13);
      if(high)rect(c,a?'#c5fff3':'#ffffff',xx,y,10.85,3);
      if(low)rect(c,a?'#05b8b7':'#a07bf6',xx,y+9,10.85,3);
    }
    const out=layer(x+22,158);
    out.drawImage(c.canvas,0,0);
    return out.canvas;
  }
  const logo=makeLogo();
  function spark(c,x,y,s,col=snow){
    rect(c,col,x-s*.5,y-s*3.5,s,s*7);
    rect(c,col,x-s*2.5,y-s*.5,s*5,s);
    rect(c,col,x-s*1.5,y-s*1.5,s*3,s*3);
    rect(c,'white',x-s*.5,y-s*.5,s,s);
  }
  function sprite(c,x,y,size,skin,angle=0,blink=false,ship=false) {
    const {light,mid,dark,i}=skin;
    c.save();c.translate(x,y);c.rotate(angle);c.scale(size/20,size/20);
    const r=(...a)=>rect(c,...a);
    if(ship){
      poly(c,[-17,-8,-5,-5,0,-2,17,2,0,10,-17,11,-11,3],ink);
      poly(c,[-14,-5,0,0,13,2,-1,8,-14,9,-9,3],mid);
      r(light,-14,2,25,2);r(dark,-11,6,12,2);r(gold,-17,0,4,6);
      c.translate(0,-4);c.scale(.64,.64);
    }
    // Ear fins, metal shell, black visor and two LED eyes.
    panel(c,-10,-9,20,19,4,ink);
    r(ink,-9,-11,5,5);r(ink,4,-11,5,5);
    r(light,-8,-10,3,4);r(light,5,-10,3,4);
    r(dark,-7,-9,2,2);r(dark,5,-9,2,2);
    panel(c,-9,-8,18,17,3,dark);
    panel(c,-9,-8,18,15,3,mid);
    panel(c,-8,-8,16,13,2,light);
    r('#ffffff',-6,-8,11,1);r('#ffffff',-8,-7,3,1);
    r(ink,-10,-4,2,9);r(mid,-9,-3,2,6);
    panel(c,-7,-5,16,12,3,dark);panel(c,-7,-5,16,11,3,ink);
    r('#29204d',-5,-4,12,2);r('#4a4480',-5,-4,4,1);
    if(i>=8){
      if(i%4===0){r(ink,-6,-12,12,4);r(gold,-5,-11,10,2);r(gold,-1,-13,2,3);}
      if(i%4===1){r(light,-12,-3,2,6);r(light,10,-3,2,6);}
      if(i%4===2){r(ink,-1,-14,2,6);r(light,-2,-15,4,3);}
      if(i%4===3){r(light,-6,-13,12,1);r(snow,-4,-13,3,1);}
    }
    if(blink){r(light,-4,1,3,1);r(light,4,1,3,1);}
    else if(i>=8&&i%5===0){r(mid,-5,-1,12,3);r(snow,1,-1,3,3);}
    else if(i%5===1||i===5||i===7){
      for(let d of [-4,4]){r(light,d,-1,3,3);r(light,d+(d<0?-1:1),-2,3,1);}
    }else if(i%5===2||i===6){
      for(let d of [-4,4]){r(light,d,-2,3,2);r(light,d-1,-1,1,3);r(light,d+3,-1,1,3);}
    }else{
      r(light,-4,-2,3,5);r(light,4,-2,3,5);
      r(snow,-4,-2,2,1);r(snow,4,-2,2,1);
    }
    r('#ff799d',-5,3,2,1);r('#ff799d',6,3,2,1);
    r(light,-5,7,10,1);
    c.restore();
  }
  function diamond(c,x,y,s,col=mint){
    c.save();c.translate(x,y);c.scale(s/16,s/16);
    const yellow=col===gold;
    poly(c,[-8,0,0,-10,8,0,0,10],ink);
    poly(c,[-7,0,0,-9,7,0,0,9],yellow?'#ff922b':'#0e9cce');
    poly(c,[-7,0,0,-9,7,0],col);
    poly(c,[-6,0,0,-8,0,7],yellow?'#ffef81':'#97fff4');
    poly(c,[-4,0,0,-5,4,0,0,5],yellow?'#ffaa26':'#0cd4d4');
    poly(c,[-4,0,0,-5,4,0],snow);
    c.restore();
  }
  function star(c,x,y,size,on=true){
    c.save();c.translate(x,y);c.scale(size/20,size/20);
    const p=[-2,-9,2,-9,2,-6,4,-6,4,-3,10,-3,10,0,8,0,8,2,6,2,6,6,7,6,7,9,4,9,4,8,2,8,2,7,-2,7,-2,8,-4,8,-4,9,-7,9,-7,6,-6,6,-6,2,-8,2,-8,0,-10,0,-10,-3,-4,-3,-4,-6,-2,-6];
    poly(c,p,on?'#ef781a':ink);c.strokeStyle=ink;c.lineWidth=1.6;c.stroke();
    c.scale(.83,.83);c.translate(0,-1);
    poly(c,p,on?gold:'#58467f');rect(c,on?'#fffab9':'#7768a6',-7,-3,6,2);
    if(on){rect(c,'#a64b16',-3,-1,2,4);rect(c,'#a64b16',2,-1,2,4);}
    c.restore();
  }
  const icons={
    speaker:['0000010000000','0000110001000','0001110000100','0011110100010','1111110010010','1111110010010','1111110010010','1111110010010','0011110100010','0001110000100','0000110001000','0000010000000'],
    mute:['0000010000000','0000110000000','0001110000000','0011110100010','1111110110110','1111110011100','1111110011100','1111110110110','0011110100010','0001110000000','0000110000000','0000010000000'],
    full:['1111100011111','1111100011111','1100000000011','1100000000011','1100000000011','0000000000000','0000000000000','0000000000000','1100000000011','1100000000011','1100000000011','1111100011111','1111100011111'],
    exit:['0001100011000','0001100011000','0001100011000','1111100011111','1111100011111','0000000000000','0000000000000','0000000000000','1111100011111','1111100011111','0001100011000','0001100011000','0001100011000'],
    gear:['0000011100000','0000011100000','0011111111100','0011111111100','0011100011100','1111000001111','1111000001111','1111000001111','0011100011100','0011111111100','0011111111100','0000011100000','0000011100000'],
    play:['1100000000','1111000000','1111100000','1111111000','1111111100','1111111111','1111111111','1111111100','1111111000','1111100000','1111000000','1100000000'],
    levels:['00000011000000','00001111110000','00111111111100','11111111111111','00111111111100','00001111110000','11000011000011','11110000001111','00111100111100','00001111110000','11000011000011','11110000001111','00111100111100','00001111110000','00000011000000'],
    pause:['11100111','11100111','11100111','11100111','11100111','11100111','11100111','11100111','11100111'],
    close:['110000011','111000111','011101110','001111100','000111000','001111100','011101110','111000111','110000011'],
    back:['00001100000','00011100000','00111000000','01110000000','11111111111','11111111111','01110000000','00111000000','00011100000','00001100000'],
    check:['00000000011','00000000111','00000001110','11000011100','11100111000','01111110000','00111100000','00011000000'],
    lock:['001111100','011000110','011000110','011000110','111111111','111111111','111101111','111101111','111111111','111111111'],
    retry:['00011111000','00111111100','01100001110','11100000110','11000001111','11000000110','11000000000','11100000000','01110001100','00111111100','00011111000'],
    help:['001111100','011111110','111000111','000000111','000001110','000111100','000111000','000000000','000111000','000111000'],
    home:['00000100000','00001110000','00011111000','00111111100','01111111110','11111111111','01110001110','01110001110','01110001110','01110001110']
  };
  function icon(c,id,x,y,width,color=snow){
    const rows=icons[id],p=width/rows[0].length;
    c.fillStyle=color;c.beginPath();
    rows.forEach((row,j)=>[...row].forEach((v,i)=>{
      if(v==='1')c.rect(Math.round(x-width/2+i*p),Math.round(y-rows.length*p/2+j*p),Math.ceil(p),Math.ceil(p));
    }));c.fill();
  }
  function spikes(c,x,y,n,u,height=1){
    for(let i=0;i<n;i++){
      c.save();c.translate(x+i*u,y);c.scale(u/24,height*u/24);
      poly(c,[0,0,12,-24,24,0],ink);
      poly(c,[1.7,-1,12,-21.5,22.3,-1],'#ff418c');
      poly(c,[1.7,-1,12,-21.5,12,-1],'#ff8ac1');
      poly(c,[5,-1,12,-15.5,19,-1],'#91054f');
      poly(c,[7,-1,12,-12,17,-1],'#430b48');
      poly(c,[3,-3,12,-21.5,16,-13,12,-17],'#fff2fa');
      rect(c,'#ff378c',6,-2,12,1);c.restore();
    }
  }
  function block(c,x,y,w,h,col='#9b64ff',edge='#e5c5ff'){
    c.save();c.translate(x,y);c.scale(w/24,h/24);
    rect(c,ink,0,0,24,24);rect(c,col,1,1,22,22);rect(c,'#453283',2,2,20,20);
    poly(c,[2,2,22,2,17,7,7,7],col+'99');
    poly(c,[2,22,22,22,17,17,7,17],'#231748');
    rect(c,'#140e37',5,5,14,14);rect(c,'#26174e',6,6,12,12);
    rect(c,edge,1,1,22,1);rect(c,edge,1,2,1,5);
    rect(c,col,10,10,4,4);
    c.restore();
  }
  function floor(c,w,h,y,u,scroll,holes,id,pulse){
    const t=City.themes[id],col=t[10],edge=id? t[12]:'#ee9cff';
    const tile=u*1.22;
    function run(x,to){
      const span=to-x;
      if(span<=0)return;
      c.save();c.beginPath();c.rect(x,y-16,span,h-y+16);c.clip();
      rect(c,'#0c0829',x,y,span+1,h-y+1);
      let start=Math.floor((scroll+x)/tile);
      for(let j=start;j*tile<to+scroll;j++){
        const left=j*tile-scroll;
        const a=Math.ceil(tile/26);
        rect(c,'#281852',left+1,y+a*3,tile-2,tile*1.6);
        rect(c,'#160f37',left+2*a,y+6*a,tile-4*a,tile*1.55);
        rect(c,'#0e0a29',left+3*a,y+7*a,tile-6*a,tile*1.5);
        for(let i=0;i<2;i++) {
          rect(c,col+'8b',left+(i?tile-a*3:a*2),y+4*a,a,a*2);
          rect(c,'#38226a',left+tile*.34+i*3*a,y+a*8,a,2*a);
        }
        rect(c,col+'44',left+1,y+3*a,tile-3,a);
      }
      const g=c.createLinearGradient(0,y,0,h);
      g.addColorStop(0,col+'60');g.addColorStop(.33,col+'03');g.addColorStop(1,'#080620de');
      rect(c,g,x,y,span+1,h-y);
      const bh=Math.max(2,u*.065);
      rect(c,col,x,y,span+1,bh*2);rect(c,edge,x,y,span+1,bh);
      rect(c,'#fffaff',x,y,span+1,Math.max(1,bh*.5));
      c.globalAlpha=.28+.22*pulse;
      const g2=c.createLinearGradient(0,y-15,0,y);
      g2.addColorStop(0,col+'00');g2.addColorStop(1,edge);
      rect(c,g2,x,y-15,span+1,15);
      c.restore();
    }
    let pos=0;
    for(const [left,right] of holes){
      if(right<0||left>w)continue;
      run(pos,left);pos=right;
      rect(c,'#ff5898',left-2,y,2,h-y);rect(c,'#ff5898',right,y,2,h-y);
    }
    run(pos,w);
  }
  window.Art={ink,snow,mint,lilac,gold,skins,logo,text,icon,star,spark,diamond,sprite,spikes,block,floor,panel,poly,button};
})();
