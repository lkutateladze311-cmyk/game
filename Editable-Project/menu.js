(() => {
  'use strict';
  const {ink,snow,mint,lilac,gold,skins,logo,text,icon,star,spark,diamond,sprite,spikes,block,floor,poly,panel,button}=Art;
  const {glow,rect,random}=City;
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  const stamps=new Map();
  function postcard(id){
    if(stamps.has(id))return stamps.get(id);
    const c=City.layer(60,60),p=City.themes[id],rand=random(320+id*23);
    const bg=c.createLinearGradient(0,0,0,56);
    bg.addColorStop(0,p[0]);bg.addColorStop(.39,p[2]);bg.addColorStop(.8,p[4]);bg.addColorStop(1,p[3]);
    rect(c,bg,0,0,60,60);
    for(let j=0;j<30;j++)rect(c,snow+'a4',rand()*60,rand()*34,1,1);
    const x=10+Math.round(rand()*39),y=30,r=9+id%5;
    glow(c,x,y,19,p[5],.64);
    for(let k=-r;k<=r;k++){
      const width=Math.round(Math.sqrt(r*r-k*k));
      if(k<0||k%3!==0)rect(c,k<0?p[5]:p[6],x-width,y+k,width*2,1);
    }
    for(let l=0;l<2;l++)for(let k=0;k<60;k+=4){
      const y0=32+Math.floor(rand()*14)+l*8;
      rect(c,p[l+7],k,y0,5,60-y0);
      for(let j=y0+1;j<60;j+=3)if(rand()<.63)rect(c,rand()<.5?p[12]:p[11],k+1,j,1,1);
    }
    rect(c,p[9],0,54,60,6);
    stamps.set(id,c.canvas);return c.canvas;
  }
  function stage(c,w,h,t,skin,id,pocket=false){
    const u=pocket?Math.min(h*.102,w*.092):Math.min(h*.074,w*.072),gy=Math.round(h*.882),x=w*(pocket?.262:.229),y=gy-u*(2.22+.16*Math.sin(t*2.6));
    floor(c,w,h,gy,u,0,[],id,.5);
    const rainbow=['#fe527b','#ff955c','#fff47d','#52fbd3','#30b9ff','#a062ff'];
    const path=p=>gy-u*.48+(y-gy+u*.48)*Math.sin(p*Math.PI*.58);
    const rand=random(887);
    for(let i=0;i<64;i++){
      const p=i/64,xx=x-u*3.84*(1-p);
      c.globalAlpha=Math.min(1,p*1.65)*.95;
      for(let j=0;j<6;j++)rect(c,rainbow[j],xx,path(p)+(j-3)*u*.096,Math.max(2,u*.068),u*.099);
    }
    c.globalAlpha=1;
    for(let i=0;i<63;i++){
      const p=(rand()+t*.32)%1,xx=x-u*4.5*p;
      const yy=path(Math.max(0,1-p*1.18))+(rand()-.5)*u*(p+1.1);
      c.globalAlpha=(1-p)*.95;
      const d=2+rand()*u*.083;
      rect(c,i%5?rainbow[i%6]:snow,xx,yy,d,d);
    }
    c.globalAlpha=1;
    glow(c,x,y,u,skin.light,.45);
    sprite(c,x,y,u*1.15,skin,.24+Math.cos(t*2.6)*.12,t%4>3.86);
    spikes(c,x-u*.72,gy,2,u*.88);
    for(let j=0;j<3;j++){
      let dx=x+u*(1.2+j*.84),dy=gy-u*(1.91-j*.4+.055*Math.sin(t*3+j));
      glow(c,dx,dy,u*.44,mint,.48);diamond(c,dx,dy,u*.37);
      if(j!==1)spark(c,dx-u*.23,dy-u*.16,Math.max(1,u*.038));
    }
    const bx=w*(pocket?.746:w<h?.765:.815),bu=u*.97;
    spikes(c,bx-bu*1.85,gy,2,bu*.84);
    for(let j=0;j<3;j++) for(let k=0;k<(j===1?2:1);k++)block(c,bx+bu*j,gy-bu*(k+1),bu,bu);
    const dy=gy-bu*(2.83+.065*Math.sin(t*3.5)),dx=bx+bu*1.5;
    glow(c,dx,dy,bu*.8,gold,.46);star(c,dx,dy,bu*.72);
    spark(c,dx-bu*.42,dy-bu*.24,bu*.05,gold);spark(c,dx+bu*.43,dy+bu*.13,bu*.035);
  }
  function makeUI(c,w,h,m,time,hit){
    const {save,screen,level,skin,practice}=m;
    const t=save.quiet?0:time;
    const narrow=w/h<.92,phone=w/h<.93;
    const unit=clamp(Math.min(w/1150,h/745),.62,1.52);
    const dim=Math.round(clamp(Math.min(h*.066,w*.108),44,68));
    const margin=Math.round(clamp(w*.026,13,58)),top=Math.round(clamp(h*.036,14,42))+dim/2;
    const mid=w/2;
    function btn(id,label,x,y,bw,bh,type,fn){
      const state=hit(id,label,x,y,bw,bh);
      const cy=button(c,x,y,bw,bh,type,state>0,state===2);
      fn(x,cy,state);
    }
    function tool(id,label,x,y,im,size=dim,color='dark'){
      btn(id,label,x,y,size,size,color,(xx,yy)=>icon(c,im,xx,yy,Math.round(size*.435)));
    }
    function wallet(x,y,s,stars=true){
      const num=save.currency;
      const count=save.stars.reduce((v,n)=>v+((n&1)>0)+((n&2)>0)+((n&4)>0),0);
      const bw=s*(1.57+Math.max(0,String(num).length-1)*.27);
      const plate=(at,width)=>{
        panel(c,at,y-s*.404,width,s*.81,s*.15,'#6551a8');
        panel(c,at+2,y-s*.404+2,width-4,s*.81-4,s*.13,'#100c32');
      };
      plate(x,bw);diamond(c,x+.43*s,y,s*.47);text(c,num,x+.62*s+(bw-.62*s)/2,y,s*.037,snow,'center',.35);
      if(stars){
        const at=x+bw+s*.22;
        plate(at,s*2.22);star(c,at+s*.45,y,s*.52);
        text(c,count+'/'+Campaign.totalStars,at+s*1.43,y,s*.029,snow,'center',.3,1.15);
      }
    }
    const utilities=(audio=true)=>{
      const a=w-margin-dim/2,d=dim*1.24;
      let off=0;
      if(m.fullAllowed) {tool('full',m.full?'Exit full screen':'Full screen',a,top,m.full?'exit':'full');off+=d;}
      tool('settings','Settings',a-off,top,'gear');off+=d;
      if(audio)tool('sound',save.sound?'Mute':'Turn sound on',a-off,top,save.sound?'speaker':'mute');
    };
    // On a phone, keep the skyline in the top half and the main actions in
    // thumb reach. All distances are CSS pixels, independent of canvas DPR.
    function pocketTitle(){
      const base=h*.51,scale=Math.min(w/390,h/775,1.6);
      const fs=clamp(scale*1.96,1.47,2.95),band=level.band||Campaign.bands[0];
      stage(c,w,base/.882,t,skin,level.i,true);
      const right=w-margin-dim/2;
      tool('settings','Settings',right,top,'gear');
      tool('sound',save.sound?'Mute':'Turn sound on',right-dim-10,top,save.sound?'speaker':'mute');
      if(m.fullAllowed&&w>370)tool('full',m.full?'Exit full screen':'Full screen',right-(dim+10)*2,top,m.full?'exit':'full');
      wallet(margin,top,Math.min(45,(w-margin*2-(m.fullAllowed&&w>370?3:2)*(dim+10))/(save.currency>999?5.9:4.48)),true);
      const lw=Math.min(w*.925,h*.55),lh=lw*logo.height/logo.width;
      const ly=Math.max(top+dim*.68+lh/2,h*.199)+Math.sin(t*1.4)*1.5;
      c.drawImage(logo,mid-lw/2,ly-lh/2,lw,lh);
      for(const [r,dy,size,color] of [[-.42,-.54,.08,snow],[.296,-.6,.1,gold],[-.31,.61,.09,mint],[.475,.31,.09,snow]]){
        spark(c,mid+r*lw,ly+dy*lh,fs*size*10*(.85+.15*Math.sin(t*3+r*9)),color);
      }
      const bg=c.createLinearGradient(0,base,0,h);
      bg.addColorStop(0,'#221559');bg.addColorStop(.14,'#150e3e');bg.addColorStop(1,'#0b0925');
      rect(c,bg,0,base+5,w,h-base);
      for(let a=0;a<2;a++)for(let j=0;j<10;j++){
        const xx=(a?w:w*0)+(a?-1:1)*j*fs*3;
        rect(c,'#503f992b',xx,h*.56,fs*1.5,h*.114);
      }
      const full=Math.min(w*.88,h*.54);
      const track=hit('track','Change stage, '+level.name,mid,h*.618,full,h*.16);
      const x=mid-full/2;
      text(c,'STAGE '+String(level.i+1).padStart(2,'0')+' / 100',x,h*.565,fs*.91,lilac,'left',.28,1.4);
      const bw=fs*(band.name.length*5.94+13);
      panel(c,x+full-bw,h*.565-fs*6.4,bw,fs*12.8,fs*2,band.color);
      text(c,band.name,x+full-bw*.5,h*.565,fs*.9,ink,'center',.48,1.36);
      text(c,level.name,x,h*.62,Math.min(fs*1.68,full*.68/(level.name.length*6.55)),track?mint:snow,'left',.42,1.3);
      trio(x+full-full*.136,h*.62,Math.min(full*.073,h*.04),save.stars[level.i]);
      bar(x,h*.674,full*.63,Math.round(h*.011),save.best[level.i]);
      text(c,'BEST',x+full*.679,h*.674,fs*.8,lilac,'left',.23);
      text(c,save.best[level.i]+'%',x+full,h*.674,fs*.85,mint,'right',.29);
      const playHeight=Math.min(h*.106,full*.29);
      btn('play','Play '+level.name,mid,h*.77,full,playHeight,'mint',(x,y)=>{
        icon(c,'play',x-playHeight*.88,y,playHeight*.32,'#102541');
        text(c,'PLAY',x+playHeight*.22,y,playHeight*.056,'#0c2941','center',.78,2);
      });
      const side=Math.min(full*.208,h*.095),offset=(full-side)/3;
      const nav=[['levels','Stages','levels'],['skins','Skins','skin'],['arcade','Arcade','arcade'],['help','Help','help']];
      nav.forEach(([id,caption,im],j)=>{
        const cx=x+side/2+j*offset,cy=h*.897;
        btn(id,caption,cx,cy,side,side*.86,id==='arcade'?'gold':'violet',(xx,yy)=>{
          if(im==='skin')sprite(c,xx,yy,side*.49,skin);
          else if(im==='arcade'){
            const r=side*.035;panel(c,xx-8*r,yy-4*r,r*16,r*9,r*2,ink);
            rect(c,gold,xx-r*6,yy-r,r*5,r*1.6);rect(c,gold,xx-4.4*r,yy-2.6*r,r*1.6,r*5);
            rect(c,snow,xx+2*r,yy+.5*r,r*1.7,r*1.7);rect(c,snow,xx+4.5*r,yy-1.7*r,r*1.7,r*1.7);
          }else icon(c,im,xx,yy,side*.39);
        });
        text(c,caption,cx,h*.968,Math.min(fs*.9,offset/50),id==='arcade'?gold:snow,'center',.31);
      });
    }
    function pocketRun(){
      const s=m.sim,b=s.beat,stat=level.band?.color||mint;
      const z=clamp(Math.min(w/204,h/371),1.52,3),left=margin,right=w-margin;
      const padH=clamp(h*.121,55,120),pw=w-2*margin;
      const py=h*.899,dead=s.state==='dead';
      const topBG=c.createLinearGradient(0,0,0,h*.24);
      topBG.addColorStop(0,'#090626fa');topBG.addColorStop(1,'#100a3400');
      rect(c,topBG,0,0,w,h*.24);
      tool('pause','Pause',right-dim/2,top,'pause',dim,'indigo');
      const perc=Math.min(100,Math.floor(b/level.beats*100));
      const title=level.name;
      text(c,title,left,top-z*4.8,Math.min(z*1.32,(w-margin*2-dim-19)/(6.6*title.length)),snow,'left',.39);
      const extra=practice?'PRACTICE '+Math.round(save.training*100)+'%':m.mode?m.mode==='Hardcore'?'LIVES '+m.lives:m.mode==='Trial'?(level.timeAt(b)/m.speed).toFixed(2)+' SEC':m.mode==='Endless'?'ROUND '+m.round:m.mode:level.difficulty;
      text(c,extra+' / TRY '+m.attempt,left,top+z*6.5,z*.88,stat,'left',.24);
      const length=pw-z*34;
      bar(left,top+dim/2+14,length,z*4.6,perc);
      text(c,perc+'%',right,top+dim/2+14,z,mint,'right',.34);
      const row=h*.711;
      const lower=c.createLinearGradient(0,h*.66,0,h);
      lower.addColorStop(0,'#10082d40');lower.addColorStop(.21,'#100c32');lower.addColorStop(1,'#0b0823');
      rect(c,lower,0,h*.655,w,h*.345);
      if(!practice){
        diamond(c,left+z*6,row,z*10);text(c,s.shards,left+z*15,row,z,snow,'left',.28);
        trio(mid,row,z*11.4,s.stars);
        text(c,m.mode?level.bpm+' BPM':'BEST '+save.best[level.i]+'%',right,row,z*.85,lilac,'right',.28);
      }else{
        text(c,'FLAG '+Math.floor((m.mark?.beat??s.checkpoint)*100/level.beats)+'%',left,row,z*.92,mint,'left',.27);
        btn('flag',m.mark?'Clear flag':'Set flag',right-pw*.178,row,pw*.356,Math.min(45,h*.071),'indigo',(x,y)=>text(c,m.mark?'Clear flag':'Set flag',x,y,z*.88,snow));
      }
      const cue=level.signals.find(o=>o.b>=b-(o.kind==='low'?.75:.12));
      const phase=save.quiet?0:Math.max(0,1-b%1*3.8);
      const held=s.held||m.tapTime>0;
      const target=left+pw*.165,lane=h*.79,dx=pw*.147;
      const flying=!!s.flight,ring=cue?.kind==='ring'&&cue.b-b<.54;
      const stay=cue?.kind==='low'&&cue.b-b<.79;
      let command=s.mode==='ball'?'TAP TO FLIP':flying?(s.held?'RELEASE TO DIVE':'HOLD TO RISE'):save.guide&&ring?'TAP RING':save.guide&&stay?'STAY LOW':'TAP TO JUMP';
      let tone=ring?'#ff83df':stay?'#c7a5ff':mint;
      if(!save.guide){command=flying?'HOLD TO RISE':s.mode==='ball'?'TAP TO FLIP':'TAP TO JUMP';tone=mint;}
      if(dead){command='TAP TO RETRY';tone=gold;}
      if(save.guide&&!flying&&!dead){
        rect(c,'#524491',left,lane-1,pw,2);
        for(let j=Math.floor(b);j<b+5.6;j++){
          const x=target+(j-b)*dx;
          rect(c,lilac,x-1,lane-z*1.8,2,z*3.6);
        }
        const r=z*6;
        panel(c,target-r,lane-r,r*2,r*2,z*2,held?snow:mint);
        panel(c,target-r+2,lane-r+2,r*2-4,r*2-4,z*1.6,held?'#228b8a':'#181046');
        for(const o of level.signals){
          if(o.b<b-.9)continue;if(o.b>b+5.32)break;
          const x=target+(o.b-b)*dx;
          const d=z*3.5;
          if(o.kind==='pad')rect(c,gold,x-d,lane-d*.36,d*2,d*.72);
          else if(o.kind==='ring'){diamond(c,x,lane,d*2.1);rect(c,'#f747bc',x-d*.56,lane-d*.56,d*1.12,d*1.12);}
          else{
            c.save();c.translate(x,lane);c.rotate(o.kind==='low'?Math.PI/2:-Math.PI/2);
            icon(c,'play',0,0,d*1.8,o.kind==='low'?'#c6a1ff':mint);c.restore();
          }
        }
      }else text(c,dead?s.reason:flying?'FOLLOW THE GEMS':level.bpm+' BPM',mid,lane,Math.min(z,pw/198),dead?gold:lilac);
      const y=py+(held?3:0),rim=held?snow:tone;
      panel(c,left,y-padH/2+4,pw,padH,z*6,'#312160');
      panel(c,left,y-padH/2,pw,padH,z*6,rim);
      panel(c,left+3,y-padH/2+3,pw-6,padH-6,z*5,held?'#352375':'#1d1749');
      rect(c,tone+'36',left+z*7,y+padH*.34,pw-z*14,2);
      for(const k of [-1,1])for(let j=0;j<3;j++){
        const x=mid+k*(pw*.44-j*z*3.6),ht=z*(4+(j===1?4:0)+phase*4);
        rect(c,rim,x-z,y-ht/2,z*2,ht);
      }
      text(c,command,mid,y,Math.min(z*1.46,pw*.69/(command.length*6.6)),rim,'center',.47,1.9);
      let msg=dead?(m.record?'NEW BEST  ':'')+perc+'%':m.noteTime>0?m.note:save.guide?level.hints.find(o=>b>=o.b&&b<o.b+2.55)?.msg:'';
      if(msg&&m.count<=0){
        const size=Math.min(z*1.11,pw/(msg.length*6.7+18)),sw=size*(msg.length*6.65+17),sy=clamp(h*.232,top+dim/2+53,h*.31);
        panel(c,mid-sw/2,sy-size*8,sw,size*16,8,'#0d0a2df5');
        text(c,msg,mid,sy,size,dead?gold:snow,'center',.25);
      }
    }
    function title(){
      if(phone){pocketTitle();return;}
      stage(c,w,h,t,skin,level.i);
      wallet(margin,top,Math.min(dim,(w-margin*2-3.55*dim)/(save.currency>999?5.6:4.4)),w>360);
      utilities();
      const lw=Math.min(w*(narrow?.92:.625),h*1.115),lh=lw*logo.height/logo.width;
      const cy=h*(narrow?.297:.268)+Math.sin(t*1.6)*h*.003;
      c.drawImage(logo,mid-lw/2,cy-lh/2,lw,lh);
      for(const [ox,oy,z,col] of [[-.514,-.22,1,mint],[.512,.2,.72,snow],[.346,-.56,.82,snow],[-.283,.52,.6,gold]]){
        const dx=mid+ox*lw,dy=cy+oy*lh,r=lw*.005*z*(1+.12*Math.sin(t*3+ox*4));
        glow(c,dx,dy,r*6,col,.34);spark(c,dx,dy,r,col);
      }
      const s=Math.min(w/6.15,h/7.32,154),y=h*(narrow?.49:.513);
      const playWidth=s*2.66,side=s*.87,gap=s*.39,offset=playWidth/2+side/2+gap;
      btn('play','Play '+level.name,mid,y,playWidth,s,'mint',(x,v)=>{
        icon(c,'play',x-s*.851,v,s*.267,'#0a2641');
        text(c,'PLAY',x+s*.224,v,s*.057,'#0a2641','center',.89,2);
      });
      btn('levels','Choose stage',mid-offset,y,side,side,'violet',(x,v)=>icon(c,'levels',x,v,side*.5));
      btn('skins','Skins',mid+offset,y,side,side,'violet',(x,v)=>sprite(c,x,v,side*.58,skin));
      const fs=Math.max(1.56,s*.0195);
      text(c,'STAGES',mid-offset,y+side*.785,fs,snow,'center',.44,1.5,true);
      text(c,'SKINS',mid+offset,y+side*.785,fs,snow,'center',.44,1.5,true);
      const fy=Math.min(h-24,gyFooter(h)),q=clamp(Math.min(w/900,h/540),.86,1.36);
      const over=hit('help','How to play',margin+q*73,fy,q*154,Math.max(38,42*q));
      panel(c,margin,fy-13*q,26*q,26*q,5*q,over?mint:lilac);
      panel(c,margin+2*q,fy-11*q,22*q,22*q,4*q,ink);
      icon(c,'help',margin+13*q,fy,12*q,over?mint:snow);
      text(c,'HOW TO PLAY',margin+37*q,fy,1.52*q,over?mint:snow,'left',.21,1.65);
      const smallFooter=w<660&&h>406;
      const aw=smallFooter?Math.min(142,w*.34):Math.min(w*.245,Math.max(138,162*q));
      btn('arcade','Arcade, profile and editor',mid,smallFooter?y+s*.5+29:fy,aw,smallFooter?37:Math.max(36,41*q),'gold',(x,v)=>{
        text(c,'ARCADE',x,v,Math.min(aw/53,2.2*q),ink,'center',.52,2);
      });
      if(!smallFooter)text(c,String(level.i+1).padStart(2,'0')+' / '+level.difficulty,mid,y+side*.79,Math.min(s*.029,w*.00415,2.1,s*2.5/(level.difficulty.length*6.5+34)),level.band?.color||mint,'center',.23,1.3,true);
      const title=level.name,fs2=Math.min(q*1.59,(w*(smallFooter?.48:.33)-40)/(title.length*6.5));
      const from=w-margin-title.length*6.5*fs2;
      const overTitle=hit('track','Choose stage, '+title,(from-38*q+w-margin)/2,fy,w-margin-from+38*q,Math.max(38,42*q));
      for(let j=0;j<5;j++){
        const ht=q*(6+Math.abs(Math.sin(j*4.1+t*4))*10);
        rect(c,mint,from-q*37+j*q*5,fy-ht/2,3*q,ht);
      }
      text(c,title,w-margin,fy,fs2,overTitle?mint:lilac,'right',.21);
    }
    function gyFooter(h){return h*.945;}
    if(screen==='home'){title();return;}
    const i=level.i,s=m.sim;
    const percent=s?Math.min(100,Math.floor(s.beat/level.beats*100)):0;
    function trio(x,y,z,bits){
      for(let j=0;j<3;j++)star(c,x+(j-1)*z*1.23,y,z,!!(bits&(1<<j)));
    }
    function bar(x,y,bw,bh,pct){
      panel(c,x-3,y-bh/2-3,bw+6,bh+6,5,ink);
      rect(c,'#544085',x,y-bh/2,bw,bh);
      rect(c,'#2c1c54',x,y-bh/2+1,bw,bh*.4);
      if(pct>0){
        rect(c,'#17ccaa',x,y-bh/2,bw*pct/100,bh);
        rect(c,mint,x,y-bh/2,bw*pct/100,bh*.53);
      }
    }
    if(screen==='run'){
      if(phone){pocketRun();return;}
      const q=Math.max(1.5,unit*2.02);
      const compact=w<710;
      if(!compact){
        text(c,level.name,margin,top-11*unit,q,snow,'left',.3,1.55,true);
        text(c,m.mode==='Hardcore'?'LIVES '+m.lives:(practice?'PRACTICE ':'ATTEMPT ')+m.attempt,margin,top+13*unit,q*.8,practice?gold:lilac,'left',.18,1.55,true);
      }else{
        text(c,m.mode==='Hardcore'?'L'+m.lives:(practice?'P':'A')+m.attempt,margin,top,q,snow,'left',.27);
      }
      const bw=compact?w*.33:w*.314,px=mid-bw/2-q*(compact?15:8);
      bar(px,top,bw,Math.max(7,12*unit),s.beat/level.beats*100);
      text(c,percent+'%',px+bw+q*6,top,q,snow,'left',.34,1.6,true);
      tool('pause','Pause',w-margin-dim*.5,top,'pause');
      if(!compact)tool('retry','Retry',w-margin-dim*1.76,top,'retry');
      const foot=h*(w/h<.85?.774:.928);
      if(!practice){
        diamond(c,margin+q*6,foot,q*12);text(c,s.shards,margin+q*17,foot,q,snow,'left',.25,1.4,true);
        trio(margin+q*56,foot,q*13,s.stars);
      }else text(c,'FLAG '+Math.floor((m.mark?.beat??s.checkpoint)/level.beats*100)+'% / '+Math.round(save.training*100)+'%',margin,foot,q*.93,mint,'left',.22,1.45,true);
      text(c,m.mode?(m.mode==='Trial'?(level.timeAt(s.beat)/m.speed).toFixed(2)+' SEC':m.mode==='Endless'?'ROUND '+m.round:m.mode):'BEST '+save.best[i]+'%',w-margin,foot,q,lilac,'right',.18,1.4,true);
      if(w/h<.85)text(c,s.flight?'HOLD TO RISE':s.mode==='ball'?'TAP TO FLIP':'TAP TO JUMP',mid,h*.9,2,lilac,'center',.27,2);
      if(w>590){
        const rate=level.tempoAt(s.beat).rate;
        const badge=(rate===1?({wave:'WAVE',dual:'TWINS',ball:'BALL',ship:'FLIGHT',reverse:'INVERTED'})[s.mode]:Math.round(rate*100)+'% SPEED');
        if(badge)text(c,badge,mid,foot,q*.91,gold,'center',.28,1.5,true);
      }
      let msg='';
      if(s.state==='dead'){
        msg=(m.record?'NEW BEST  ':'')+percent+'%';
        if(s.reason)text(c,s.reason,mid,h*.332,Math.min(q*1.02,(w-42)/(s.reason.length*6.6)),snow,'center',.3,1.5,true);
      }else if(m.noteTime>0)msg=m.note;
      else if(s.beat-m.start<1.55&&m.attempt>1)msg='ATTEMPT '+m.attempt;
      else if(save.guide)msg=level.hints.find(o=>s.beat>=o.b&&s.beat<o.b+2.55)?.msg||'';
      if(msg){
        const fs=Math.min((w-58)/(msg.length*6.6),q*(s.state==='dead'?2.2:1.14));
        const tw=msg.length*6.6*fs;
        const my=h*(w/h<.89?.238:.155);
        panel(c,mid-tw/2-14,my-8*fs,tw+28,16*fs,8,'#100c34da');
        text(c,msg,mid,my,fs,s.state==='dead'?gold:snow,'center',.33,1.55);
      }
      return;
    }
    const compact=w<620&&w<h*1.28;
    const short=h<510;
    const wide=screen==='skins'||screen==='levels'||screen==='ranks';
    const bw=Math.min(w-28,h*(wide?1.68:1.39),wide?894:720);
    const bh=Math.min(h-(short?22:54),compact?Math.min(w*1.45,655):bw*(wide?.674:.792),630);
    const left=mid-bw/2,y0=(h-bh)/2,sc=Math.min(bw/620,bh/495);
    const X=p=>left+p*bw,Y=p=>y0+p*bh;
    const fit=(str,mx,fs)=>Math.min(fs,mx/(str.length*6.6));
    function label(str,x,y,fs,col=snow,max=.84,align='center',bold=.21){
      text(c,str,X(x),Y(y),fit(str,bw*max,fs),col,align,bold,1.55);
    }
    const normal=Math.max(1.66,2.12*sc),small=Math.max(1.5,1.75*sc);
    const menuTitle=Math.max(2.5,3.95*sc);
    rect(c,'#08042085',0,0,w,h);
    const r=Math.max(9,16*sc);
    panel(c,left-6,y0-6,bw+12,bh+17,r+6,ink);
    panel(c,left-2,y0-2,bw+4,bh+8,r+3,'#9369eb');
    panel(c,left+1,y0+1,bw-2,bh,r,'#2e1d65');
    panel(c,left+5,y0+5,bw-10,bh-11,r,'#15103a');
    const backSize=Math.max(39,sc*47);
    function head(str){
      label(str,.5,.102,menuTitle,snow,.59,'center',.57);
      tool('back','Back',X(.915),Y(.1),'close',backSize,'indigo');
      rect(c,'#41306e',X(.055),Y(.184),bw*.89,2);
    }
    function action(id,str,x,y,width,height,type='violet'){
      btn(id,str,X(x),Y(y),bw*width,bh*height,type,(xx,yy)=>{
        const fs=fit(str,bw*width*.81,Math.max(1.52,Math.min(normal*1.21,bh*height*.044)));
        text(c,str,xx,yy,fs,type==='mint'||type==='gold'?ink:snow,'center',.38,1.52);
      });
    }
    if(screen==='ranks'){
      head('Difficulty');
      const cols=bh>bw?1:2,rows=6/cols,side=bw*.89/cols,step=bh*.765/rows;
      Campaign.bands.forEach((band,n)=>{
        const cx=X(.055)+side*((n%cols)+.5),cy=Y(.205)+step*(Math.floor(n/cols)+.5);
        const cleared=save.best.slice(band.start-1,band.end).filter(v=>v===100).length;
        const gw=side*.954,gh=step*.848;
        const important=level.band===band;
        btn('band'+n,band.name+' stages '+band.start+' to '+band.end,cx,cy,gw,gh,important?'indigo':'flat',(x,y)=>{
          const f=Math.min(gw/144,gh/29,3.1);
          const color=band.color,xx=x-gw*.42;
          for(let j=0;j<6;j++){
            const bar=f*(3+j*1.45);
            rect(c,j<=n?color:'#554a77',xx+j*f*2.8,y+f*6-bar,2*f,bar);
          }
          text(c,band.name,x-gw*.27,y-gh*.155,f*1.03,color,'left',.36);
          text(c,band.start+' - '+band.end,x-gw*.27,y+gh*.185,f*.86,lilac,'left',.21);
          text(c,cleared+'/'+(band.end-band.start+1),x+gw*.33,y+gh*.19,f*.83,snow,'right',.23);
          text(c,'>',x+gw*.41,y,f*1.19,color,'center',.4);
        });
      });
      return;
    }
    if(screen==='levels'){
      const {chapters,playable}=Campaign;
      const ch=chapters[level.chapter],num=5,first=Math.floor(i/5)*5;
      const locked=!playable(save,i);
      label('Stages',.5,.088,menuTitle,snow,.54,'center',.57);
      tool('back','Back',X(.919),Y(.093),'close',backSize,'indigo');
      action('ranks','Ranks',.161,.09,.218,.098,'indigo');
      rect(c,'#41306e',X(.055),Y(.158),bw*.89,2);
      const switcher=Math.min(bw*.117,Math.max(34,bh*.09));
      for(const side of [-1,1]){
        const dir=side===1?'Next':'Previous';
        btn(side===1?'chapNext':'chapPrev',dir+' page',X(.5+side*.393),Y(.243),switcher,switcher,'violet',(x,y)=>{
          text(c,side===1?'>':'<',x,y,switcher*.049,snow,'center',.54);
        });
      }
      label(ch.name+' / '+(i%10<5?1:2),.5,.242,normal*1.42,mint,.61,'center',.42);
      const slot=Math.min(bw*.89/num,bw*.189),cw=slot*.875,hh=Math.min(cw*1.54,bh*.198);
      for(let j=0;j<num;j++){
        const at=first+j;
        const xx=mid+(j-(num-1)*.5)*slot,yy=Y(.432);
        const stage=LUMALineLevels[at],active=at===i,open=playable(save,at);
        const state=hit('level'+at,'Stage '+(at+1)+' '+stage.name+(open?'':', practice only'),xx,yy,cw,hh);
        const y=yy+(state===2?2:active?-2:state?-3:0);
        const x=xx-cw*.5,top=y-hh*.5;
        panel(c,x-3,top-3,cw+6,hh+9,8,ink);
        panel(c,x-1,top-1,cw+2,hh+4,6,active?mint:state?snow:'#6954a7');
        const pic=postcard(at);
        c.save();c.imageSmoothingEnabled=false;
        c.drawImage(pic,x+3,top+3,cw-6,hh-6);
        if(!open)rect(c,'#120c3266',x+3,top+3,cw-6,hh-6);
        c.restore();
        const size=Math.min(cw*(at===99?.045:.059),hh*.046);
        text(c,String(at+1).padStart(2,'0'),xx,y+hh*.056,size,ink,'center',.8);
        text(c,String(at+1).padStart(2,'0'),xx,y+hh*.028,size,stage.boss?gold:snow,'center',.57,1.65,true);
        if(!open)icon(c,'lock',x+cw*.765,top+hh*.172,Math.min(cw*.21,hh*.154),gold);
        if(save.crowns?.[at]){
          const k=Math.min(cw,hh)*.0166;
          c.save();c.translate(xx,y+hh*.307);c.scale(k,k);
          poly(c,[-11,-6,-5,-2,0,-9,5,-2,11,-6,9,6,-9,6],gold);
          rect(c,snow,-7,2,14,1.6);c.restore();
        }else if(save.best[at]===100)icon(c,'check',xx,y+hh*.304,Math.min(cw*.28,hh*.196),mint);
        if(active)poly(c,[xx-6,y+hh*.5+2,xx+6,y+hh*.5+2,xx,y+hh*.5+8],mint);
      }
      label((level.boss?"Boss / ":"")+level.name,.5,.61,menuTitle*.94,snow,.9,'center',.5);
      label(level.difficulty+' / '+level.bpm+' BPM / '+Math.round(level.timeAt(level.beats))+' SEC',.5,.685,small*1.06,level.band.color);
      if(locked)label('Clear '+LUMALineLevels[i-1].name+' to unlock',.5,.765,small,gold);
      else{
        trio(X(.368),Y(.766),Math.min(sc*29,bw*.069),save.stars[i]||0);
        label('BEST '+(save.best[i]||0)+'%',.649,.766,small,mint,.311);
      }
      action('practice','Practice',.295,.895,.37,.12,'violet');
      if(locked){
        icon(c,'lock',X(.594),Y(.891),normal*10,lilac);
        label('Locked',.738,.89,normal,lilac,.22);
      }else action('play','Play',.704,.895,.37,.12,'mint');
      return;
    }
    if(screen==='skins'){
      const page=Math.floor(m.preview/8);head('Skins '+(page+1)+'/8');
      wallet(X(.061),Y(.099),Math.min(bw*(save.currency<1000?.098:.075),bh*.104),false);
      skins.forEach((sk,j)=>{
        if(Math.floor(j/8)!==page)return;
        const xx=.188+(j%4)*.208,yy=page===7?.44:.327+Math.floor(j%8/4)*.242;
        const owned=save.owned.includes(sk.id),choose=m.preview===j;
        btn('skin'+j,sk.name+(owned?' owned':' costs '+sk.cost),X(xx),Y(yy),bw*.173,bh*.196,choose?'violet':'flat',(x,y)=>{
          const size=Math.min(bh*.118,bw*.115);
          sprite(c,x,y-size*.128,size,sk);
          const yy=y+bh*.063;
          if(owned)text(c,sk.id===skin.id?'ON':'OWNED',x,yy,Math.min(small*.95,bw*.0043),mint);
          else{
            diamond(c,x-small*6,yy,small*7.8);
            text(c,sk.cost,x+small*4,yy,small,snow);
          }
        });
      });
      const sk=skins[m.preview],have=save.owned.includes(sk.id);
      action('skinPrev','<',.116,.75,.11,.091,'indigo');
      action('skinNext','>',.884,.75,.11,.091,'indigo');
      label(sk.tier+' / '+sk.name,.5,.749,normal*1.12,sk.light,.62,'center',.42);
      if(sk.id===skin.id)action('backDone','Done',.5,.889,.49,.12,'indigo');
      else if(have||save.currency>=sk.cost)
        action('equip',have?'Equip':'Buy for '+sk.cost,.5,.887,compact?.68:.45,.125,'mint');
      else label('Need '+(sk.cost-save.currency)+' more shards',.5,.89,normal,lilac);
      return;
    }
    if(screen==='settings'){
      head('Settings');
      const lines=[['music','Music'],['effects','Sound FX'],['sound','Sound'],['auto','Auto retry'],['guide','Jump guides'],['quiet','Reduce motion']];
      if(bh<385){
        lines.forEach(([id,str],j)=>{
          const x=j%2?.728:.272,y=.364+Math.floor(j/2)*.228;
          label(str,x,y-.099,small,snow,.406);
          if(j>1)action(id,save[id]?'ON':'OFF',x,y+.025,.32,.138,save[id]?'mint':'indigo');
          else{
            action(id+'-','-',x-.132,y+.025,.109,.138,'indigo');
            action(id+'+','+',x+.132,y+.025,.109,.138,'indigo');
            label(save[id]+'%',x,y+.025,small,mint,.134);
          }
        });return;
      }
      lines.forEach(([id,str],j)=>{
        const y=.252+.121*j;
        label(str,.094,y,normal,snow,.46,'left');
        if(j>1)action(id,save[id]?'ON':'OFF',.784,y,.22,.081,save[id]?'mint':'indigo');
        else{
          action(id+'-', '-',.636,y,.105,.082,'indigo');
          action(id+'+', '+',.868,y,.105,.082,'indigo');
          label(save[id]+'%',.752,y,small,mint,.116);
        }
      });
      label(m.noSave?'Saving unavailable':m.audioFailed?'Audio unavailable':'Saves on this device',.5,.932,small,m.noSave||m.audioFailed?gold:lilac);
      return;
    }
    if(screen==='help'){
      head('How to play');
      const rows=m.helpPage===3?[
        ['Ranks','Stages / Ranks','Choose a difficulty'],
        ['Swipe','Slide left or right','Browse stages or skins'],
        ['Cue box','Tap as mint enters','Pink means tap again'],
        ['Crown','Time every jump and ring','Take all stars and shards'],
        ['Effects','Arcade / Effects','Battery saver and trails']
      ]:m.helpPage===2?[
        ['Boss','Jump red pulses','Stay low for violet'],
        ['Lifts','Land on moving tops','Jump at mint arrows'],
        ['Secrets','Look for gold ledges','Jump again for a gem'],
        ['Size','Mini and giant gates','Change your hitbox'],
        ['Arcade','Try the five modes','Make your own stage']
      ]:m.helpPage?[
        ['Twins','One tap jumps both','Watch both lanes'],
        ['Wave','Hold for a straight rise','Release to drop'],
        ['Flip','Run on the ceiling','Jump downward'],
        ['Ball','Tap to swap sides','Tap before each hazard'],
        ['Speed','See the gold arrows','Follow the faster beat']
      ]:[
        ['Jump','Tap anywhere to jump','Hold to repeat'],
        ['Timing','Jump at mint arrows','Match arrows to the box'],
        ['Boost','Gold pads launch you','Tap inside pink rings'],
        ['Flight','Hold to rise','Release to dive'],
        ['Practice','Pause for speed','Set flags to retry here']
      ];
      rows.forEach(([a,b,d],j)=>{
        const y=.265+j*.126;
        label(a,.062,y,small,mint,.238,'left',.33);
        label(b,.337,y-.023,normal,snow,.616,'left');
        label(d,.337,y+.024,small,lilac,.614,'left');
      });
      action('helpFlip',['New modes','Bosses','Mobile tips','Basics'][m.helpPage||0],.5,.91,.49,.096,'violet');
      return;
    }
    if(screen==='pause'||screen==='dead'||screen==='done'){
      const win=screen==='done',pause=screen==='pause',next=!m.mode&&!practice&&i<LUMALineLevels.length-1;
      if(win&&m.celebrate>0){
        const a=2.5-m.celebrate,rand=random(9604);
        c.save();
        for(let j=0;j<96;j++){
          const p=a-rand()*.65,dir=j%2?1:-1;
          const x=mid+dir*((.44-rand()*.15)*bw+rand()*h*.28*p);
          const y=Y(.48)-h*(.58+.49*rand())*p+h*.56*p*p;
          const d=2+rand()*5;
          if(p<0)continue;
          c.globalAlpha=Math.min(1,m.celebrate*2);
          rect(c,[mint,snow,gold,'#f862ca','#bf89ff'][j%5],x,y,d,d*(1.2+Math.sin(p*10)));
        }
        c.restore();
      }
      label(pause?'Paused':win?(practice?'Practice clear':!m.mode&&s.flawless?'Perfect!':'Stage clear!'):'Try again',.5,.137,menuTitle*1.2,win?gold:snow,.88,'center',.55);
      label((practice?'Practice / ':'')+level.name,.5,.259,normal*1.1,lilac);
      bar(X(.14),Y(.36),bw*.6,bh*.025,percent);
      label(percent+'%',.833,.36,normal,mint,.16);
      if(!practice){
        trio(X(.37),Y(.483),Math.min(bh*.081,bw*.116),s.stars);
        diamond(c,X(.666),Y(.483),Math.min(bh*.057,bw*.076));
        label((m.mode==='Editor'?'':'+' )+s.shards,.778,.483,normal,mint,.14);
      }else if(pause){
        action('rate','Speed '+Math.round(save.training*100)+'%',.292,.475,.38,.093,'indigo');
        action('flag',m.mark?'Clear flag':'Set flag',.708,.475,.38,.093,'indigo');
      }else label('Checkpoints / no rewards',.5,.48,small,gold);
      const sub=m.mode?(pause?m.mode+' / Attempt '+m.attempt:win?m.summary||'Clear':s.reason):pause?'Attempt '+m.attempt+' / Best '+save.best[i]+'%':
        win?(!practice&&save.crowns?.every(Boolean)?'100 crowns / Perfect campaign':!practice&&s.flawless?'Gold crown / All cues on time':!practice&&Campaign.stars(save)===Campaign.totalStars?'300 stars / Complete set':m.justUnlocked&&!practice?'Rainbow trail unlocked':!practice&&save.best.every(v=>v===100)?'All 100 stages clear!':!practice&&Campaign.chapters[level.chapter].last===i?'Chapter clear!':m.attempt+(m.attempt===1?' attempt / ':' attempts / ')+s.perfect+'/'+level.targets.length+' on time'):s.reason;
      label(sub,.5,.587,small,lilac);
      const primary=pause?'resume':win&&next?'next':'retry';
      action(primary,pause?'Resume':win&&next?'Next stage':'Retry',.5,.729,.64,.123,'mint');
      const options=pause?['home','levels','retry','settings']:['home','levels',...(win&&next?['retry']:[]),practice?'settings':'skins'];
      options.forEach((id,j)=>{
        const x=X(.5+.194*(j-(options.length-1)/2));
        const size=Math.min(bw*.14,bh*.103);
        if(id==='skins')btn('skins','Skins',x,Y(.892),size,size,'indigo',(x,y)=>sprite(c,x,y,size*.62,skin));
        else tool(id,id,x,Y(.892),id==='settings'?'gear':id,size,'indigo');
      });
    }

  }
  window.GameUI=makeUI;
})();
