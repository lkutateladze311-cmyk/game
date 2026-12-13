(() => {
  'use strict';
  const {ink,snow,mint,lilac,gold,star,diamond,spark,sprite,spikes,block,floor,poly,panel,icon,text}=Art;
  const {rect,glow}=City;
  const {clamp,D,sawHeight}=Runner;
  function circle(c,x,y,r,col,stroke=0){
    c.beginPath();c.arc(x,y,r,0,2*Math.PI);
    if(stroke){c.lineWidth=stroke;c.strokeStyle=col;c.stroke();}
    else {c.fillStyle=col;c.fill();}
  }
  function saw(c,x,y,u,t){
    c.save();c.translate(x,y);c.rotate(t*2.8);c.scale(u/30,u/30);
    for(let j=0;j<9;j++){
      c.rotate(Math.PI*2/9);
      poly(c,[-5,-8,-6,-15,5,-9],ink);
      poly(c,[-4,-7,-5,-13,3,-9],'#ff6f9f');
    }
    circle(c,0,0,11,ink);circle(c,0,0,9,'#ff4180');circle(c,0,0,7,ink);
    circle(c,0,0,4,'#ffb5be');circle(c,0,0,2,'#ff1a70');
    c.restore();
  }
  function portal(c,x,gy,u,h,b,entry,mode){
    const colors={wave:'#74fd78',ball:'#ffa24a',dual:'#ff8ffb',reverse:'#98b5ff',ship:'#40ffec'};
    const y=gy-u*h/2,col=entry?colors[mode]||mint:gold;
    c.save();c.translate(x,y);c.scale(u/24,u*h/102);
    const ring=(r,col,weight)=>{c.beginPath();c.ellipse(0,0,r,51,0,0,2*Math.PI);c.lineWidth=weight;c.strokeStyle=col;c.stroke();};
    ring(14,ink,7);ring(14,col,4);ring(14,'white',1);
    c.setLineDash([9,5]);c.lineDashOffset=-b*15;ring(19,col,2);c.setLineDash([]);
    for(let j=-1;j<=1;j++)icon(c,'play',0,j*22,10,col);
    c.restore();
    if(entry){
      const str=({mini:'Mini',giant:'Giant',reset:'Base',wave:'Wave',ball:'Ball',reverse:'Flip',dual:'Twins',ship:'Fly'})[mode]||'Fly';
      const z=Math.max(1.35,u*.041);
      panel(c,x-z*19,y-z*6,38*z,12*z,z*2,ink);
      text(c,str,x,y,z,col,'center',.32);
    }
  }
  function avatar(c,x,y,u,skin,s,inverted=false){
    c.save();c.translate(x,y);
    if(inverted)c.scale(1,-1);
    glow(c,0,0,u,skin.light,.4);
    if(s.mode==='ball'){
      c.rotate(s.angle);circle(c,0,0,u*.53,ink);
      circle(c,0,0,u*.47,skin.mid);circle(c,0,0,u*.41,ink);
      for(let n=0;n<6;n++){
        c.rotate(Math.PI/3);rect(c,skin.light,-u*.1,-u*.49,u*.2,u*.14);
      }
      sprite(c,0,0,u*.61,skin);
    }else if(s.mode==='wave'){
      c.rotate(s.angle);c.scale(u/22,u/22);
      poly(c,[-14,-11,16,0,-14,11,-9,0],ink);
      poly(c,[-11,-8,11,0,-11,8,-6,0],skin.light);
      poly(c,[-11,8,-6,0,11,0],skin.dark);
      poly(c,[-6,-3,5,0,-6,3,-4,0],ink);
      rect(c,snow,-3,-1,3,2);
    }else{
      sprite(c,0,0,u*.99,skin,s.angle,false,s.mode==='ship');
    }
    c.restore();
  }
  // The sentinel loses a segment after every successful dodge.
  function sentinel(c,s,w,u,Y,calm,pulse){
    const boss=s.level.boss,b=s.beat;
    if(!boss||b<boss.start)return;
    const {hits,number,name}=boss,remaining=hits.filter(o=>!s.used.has(o)),left=remaining.length;
    const time=calm?0:b,x=w*.72,y=Y(5.43+.18*Math.cos(time*3));
    const hit=b-(hits[hits.length-left-1]?.b??-10)-.17;
    const theme=Art.skins[8+number*2],tint=remaining[0]?.high?'#b18cff':'#ff5484';
    if(!left){
      if(hit<1.5){
        if(!calm)for(let j=0;j<30;j++){
          const r=u*(.6+hit*(1+j%4));
          spark(c,x+Math.sin(j*8)*r,y+Math.cos(j*8)*r,u*.07*(1.5-hit),j%2?gold:theme.light);
        }
        text(c,'CLEAR',x,y,u*.11,gold,'center',.55,2,true);
      }
      return;
    }
    const cue=remaining[0],col=hit<.24&&!calm?snow:theme.light;
    if(cue.b-b<1.45){
      rect(c,tint+'36',0,Y(cue.y+.5),w,u);
      rect(c,tint+'99',0,Y(cue.y),w,Math.max(1,.028*u));
    }
    glow(c,x,y,u*3.8,theme.mid,.45+pulse*.15);
    c.save();c.translate(x,y);c.scale(u/8,u/8);
    const box=(a,b,w,h,color)=>rect(c,color,a,b,w,h);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      for(let j=0;j<3+(number%3);j++){
        const top=-6-j*1.6+Math.cos(time*4+j)*1.3;
        box(9+j*2,top,4,12-j,ink);box(10+j*2,top+1,2,9-j,j%2?theme.dark:theme.mid);
        box(10+j*2,top+1,2,2,col);
      }
      box(0,-9,10,16,ink);box(0,-8,9,14,theme.dark);
      box(0,-8,9,9,theme.mid);box(0,-8,9,2,col);
      box(5,-11,5,5,ink);box(6,-10,3,4,col);
      box(0,-5,8,8,ink);box(3,-3,4,3,tint);box(2,-2,3,3,tint);box(3,-2,2,2,snow);
      box(1,5,5,3,ink);box(2,5,2,2,col);c.restore();
    }
    if(number%2)diamond(c,0,-8,5,gold);
    c.restore();
    const z=Math.max(1.25,u*.044);
    text(c,name,x,Y(8),z,snow,'center',.35,1.7,true);
    for(let j=0;j<hits.length;j++){
      const a=x+u*.59*(j-hits.length/2);
      rect(c,ink,a,Y(7.62),u*.59,u*.31);rect(c,j<left?tint:'#45365a',a+u*.04,Y(7.56),u*.5,u*.18);
    }
  }
  function draw(c,w,h,m){
    const {sim:s,level:l,skin,save,trail,particles}=m;
    const b=s.beat,t=l.timeAt(b),calm=save.quiet;
    const u=Math.min(h/(w/h<.93?21:12.65),w/(w/h<.93?15.6:19.35));
    const gy=Math.round(h*(w/h<.93?.655:.834)),px=w*(w/h<.93?.165:.218);
    const X=beat=>px+u*(beat-b)*D,Y=v=>gy-v*u,scroll=b*D*u;
    const pulse=calm?0:Math.max(0,1-(b%1)*3.7);
    const id=l.i,accent=City.themes[id][12],col=City.themes[id][10];
    City.render(c,w,w/h<.93?h*.79:h,id,calm?0:scroll,t,false,calm||save.lite);
    c.save();
    if(s.state==='dead'&&!calm&&m.deadAge<.18){
      const a=(1-m.deadAge/.18)*u*.1;
      c.translate(a*Math.sin(m.deadAge*108),a*Math.cos(m.deadAge*77));
    }
    if(l.tint)rect(c,l.tint+'49',0,0,w,h);
    if(!calm){
      if(!save.lite&&(id%4===2||id%4===3)){
        const rain=id%4===3;
        for(let j=0;j<58;j++){
          const a=w*((j*.618+10-(t*(rain?.09:.014))%1)%1),v=h*((j*.341+t*(rain?.91:.08))%.83);
          rect(c,rain?'#80d5ff5e':'#fffaff9e',a+Math.sin(t+j)*u*.25,v,u*.045,rain?u*.48:u*.06);
        }
      }
      const surge=l.tempoAt(b).rate>1;
      c.globalAlpha=.035+pulse*.05;
      const light=c.createLinearGradient(0,h*.32,0,h*.86);
      light.addColorStop(0,accent+'00');light.addColorStop(1,accent);
      c.fillStyle=light;c.fillRect(0,0,w,h);
      if(surge){
        c.globalAlpha=.39;
        for(let j=0;j<17;j++){
          const dx=w*(1-(j*.619+b*.58)%1);
          rect(c,accent,dx,h*(.21+.55*((j*.487)%1)),u*(.45+j%4*.4),1);
        }
      }
      c.globalAlpha=1;
    }
    sentinel(c,s,w,u,Y,calm,pulse);
    const holes=l.objects.filter(o=>o.type==='pit').map(o=>[X(o.b)-o.w*u/2,X(o.b)+o.w*u/2]);
    floor(c,w,h,gy,u,scroll,holes,id,pulse);
    for(const region of l.sections){
      const x1=X(region.start),x2=X(region.end),y=Y(7.6);
      if(x1>w||x2<0)continue;
      const edge=region.mode==='ball'?gold:region.mode==='dual'?'#f69eff':'#9be2ff';
      rect(c,'#130938',x1,y-u*.4,x2-x1,u*.4);
      rect(c,edge,x1,y-u*.078,x2-x1,u*.078);
      for(let x=x1;x<x2-u;x+=1.1*u)if(x>-u&&x<w){
        rect(c,edge+'65',x,y-u*.26,u*.68,u*.06);
      }
    }
    for(const f of l.flights){
      let x1=X(f.start+.85),x2=X(f.end-.12);
      if(x1>w||x2<0)continue;
      const y=Y(7.6);
      rect(c,ink,x1,y-u*.38,x2-x1,u*.38);
      rect(c,accent,x1,y-u*.067,x2-x1,u*.067);
      for(let x=x1;x<x2;x+=u*.54){
        if(x<-u||x>w)continue;
        poly(c,[x,y,x+u*.25,y+u*.19,x+u*.5,y],'#ff4680');
        poly(c,[x,gy,x+u*.25,gy-u*.19,x+u*.5,gy],'#ff4680');
      }
    }
    // A short line of runway lights leads into the first jump.
    if(b<3.4)for(let j=0;j<3;j++){
      const x=X(1.2+j*.41),y=Y(1.13);
      c.globalAlpha=.29+.25*pulse;
      for(let k=0;k<2;k++){
        const r=x+k*u*.3;
        poly(c,[r,y-u*.37,r+u*.19,y-u*.37,r+u*.46,y,r+u*.19,y+u*.37,r,y+u*.37,r+u*.26,y],mint);
      }
      c.globalAlpha=1;
    }
    const fx=X(l.beats);
    if(fx<w+u){
      glow(c,fx,Y(3.8),u*4,mint,.32);
      rect(c,mint,fx-u*.34,gy-u*7.8,.69*u,7.8*u);
      for(let j=0;j<23;j++)rect(c,ink,fx-u*.34+j%2*u*.34,gy-.34*(j+1)*u,.35*u,.35*u);
      text(c,'FINISH',fx,Y(8.34),u*.044,snow,'center',.33,1.6,true);
    }
    if(m.practice)for(const cp of l.checkpoints){
      const x=X(cp);if(x<-u||x>w+u)continue;
      rect(c,ink,x-2,Y(1.92),5,1.92*u);rect(c,mint,x-1,Y(1.92),2,1.92*u);
      poly(c,[x,Y(1.93),x+u,Y(1.93),x+u*.79,Y(1.63),x+u,Y(1.35),x,Y(1.35)],mint);
    }
    const guide=save.guide;
    if(guide)for(const cue of l.cues){
      const x=X(cue);
      if(x<-u||x>w+u)continue;
      let base=0;
      for(const o of l.objects)if(o.type==='block'&&Math.abs(o.b-cue)*D<o.w/2)base=o.h;
      const upper=l.roofCues.has(cue);
      if(upper){c.save();c.translate(0,gy+Y(7.6));c.scale(1,-1);}
      let y=Y(base)-u*.09;
      glow(c,x,y,u*.59,mint,.28);
      for(let j=0;j<2;j++){
        const a=y-j*.17*u;
        poly(c,[x-u*.22,a,x,a-u*.16,x+u*.22,a,x+u*.22,a-u*.109,x,a-u*.28,x-u*.22,a-u*.109],mint);
      }
      if(upper)c.restore();
    }
    for(const o of l.objects){
      const x=X(o.b),a=u*o.w,y=Y(o.y),height=o.h*u;
      if(x+a/2<-u||x-a/2>w+u)continue;
      if(o.roof){c.save();c.translate(0,gy+Y(7.6));c.scale(1,-1);}
      switch(o.type){
        case 'pulse':{
          if(s.used.has(o))break;
          const tone=o.high?'#b28aff':'#ff456b';
          glow(c,x,y,u*1.44,tone,.81);
          circle(c,x,y,u*.63,ink);circle(c,x,y,u*.54,tone);circle(c,x,y,u*.42,ink);
          c.save();c.translate(x,y);c.rotate(o.high?Math.PI/2:-Math.PI/2);
          icon(c,'play',0,0,u*.5,snow);c.restore();
          if(guide)text(c,o.high?'LOW':'JUMP',x,y-u*.94,Math.max(1.2,u*.04),snow,'center',.24,1.6,true);
          break;
        }
        case 'secret':if(!s.used.has(o)){glow(c,x,y,u,gold,.5);diamond(c,x,y,u*.77,gold);spark(c,x-u*.29,y-u*.33,u*.06,gold);}break;
        case 'bridge':case 'lift':{
          const lift=o.type==='lift',z=Y(lift?Runner.lift(o,b):o.h),tone=lift?mint:gold;
          if(lift)for(let j=-1;j<=1;j++){
            rect(c,ink,x+u*j-u*.17,z,u*.34,gy-z);
            rect(c,col,x+u*j-u*.08,z,u*.16,gy-z);
          }
          panel(c,x-a/2,z,a,u*.38,u*.11,ink);
          rect(c,tone,x-a/2,z,a,u*.075);
          for(let j=-3;j<=3;j++)rect(c,tone,x+u*j*.43-u*.13,z+u*.17,u*.27,u*.085);
          break;
        }
        case 'size':portal(c,x,gy,u,3,calm?0:b,true,o.size===1?'reset':o.size<1?'mini':'giant');break;
        case 'block':case 'wall':{
          const n=Math.max(1,Math.round(o.w)),rows=Math.max(1,Math.round(o.h));
          for(let j=0;j<n;j++)for(let k=0;k<rows;k++)
            block(c,x-a/2+j*a/n,y-height+k*height/rows,a/n+.3,height/rows+.3,col,lilac);
          const edge=o.top?y-u*.054:y-height;
          rect(c,o.type==='wall'?'#ff5080':mint,x-a/2,edge,a,u*.058);
          if(o.type==='wall'){
            const mid=y-height*.5;
            panel(c,x-u*.37,mid-u*.21,u*.74,u*.42,u*.08,ink);
            for(let i=-1;i<=1;i++)rect(c,'#ff6196',x+(i*.204-.064)*u,mid-u*.11,u*.128,u*.22);
          }
          break;
        }
        case 'spikes':spikes(c,x-a/2,y,o.n,a/o.n,o.h*o.n/o.w);break;
        case 'saw':saw(c,x,Y(sawHeight(o,b)),a,calm?0:t);break;
        case 'pad':
          glow(c,x,gy,u*1.4,gold,.49);
          panel(c,x-a/2,gy-u*.28,a,u*.28,u*.13,ink);
          rect(c,gold,x-a*.44,gy-u*.22,a*.88,u*.14);
          for(let j=0;j<2;j++){
            c.save();c.translate(x,gy-u*(.52+.31*j+pulse*.12));c.rotate(-Math.PI/2);
            icon(c,'play',0,0,u*.21,gold);c.restore();
          }
          break;
        case 'orb':
          if(s.used.has(o))break;
          glow(c,x,y,u*1.4,'#ff3de1',.82);
          circle(c,x,y,u*.68,ink);circle(c,x,y,u*.58,'#ff48bc');circle(c,x,y,u*.48,ink);
          circle(c,x,y,u*(.83+.13*pulse),snow,u*.046);circle(c,x,y,u*.32,'#ff73e7');
          spark(c,x,y,u*.066,snow);
          if(guide)text(c,'TAP',x,y-1.27*u,Math.max(1.5,u*.042),snow,'center',.22,1.7,true);
          break;
        case 'portal':portal(c,x,gy,u,o.h,calm?0:b,o.entry,o.mode);break;
        case 'speed':{
          const color=o.rate>1?'#ffbf48':mint;
          const z=Math.max(1.35,u*.04);
          glow(c,x,Y(1.2),u*1.33,color,.42);
          panel(c,x-z*17,Y(2.62)-z*6,34*z,12*z,z*2,ink);
          text(c,Math.round(o.rate*100)+'%',x,Y(2.62),z,color);
          for(let j=-1;j<=1;j++){
            const a=x+u*j*.48;
            poly(c,[a-u*.45,Y(2),a-u*.14,Y(2),a+u*.36,Y(1.13),a-u*.14,Y(.26),a-u*.45,Y(.26),a+u*.05,Y(1.13)],color);
          }
          break;
        }
      }
      if(o.roof)c.restore();
    }
    for(const o of l.loot){
      const x=X(o.b),y=Y(o.y)+(calm?0:Math.sin(t*4+o.id)*.058*u);
      if(x<-u||x>w+u||s.taken.has(o.id))continue;
      glow(c,x,y,u*(o.star?.84:.52),o.star?gold:mint,.53);
      if(o.star){star(c,x,y,u*.87);spark(c,x-u*.46,y-u*.26,u*.06,gold);}
      else diamond(c,x,y,u*.49);
    }
    if(!calm){
      for(let i=0;i<trail.length;i++){
        const p=trail[i],life=Math.max(0,1-(b-p.b)*1.56);
        c.globalAlpha=life*.69;
        const d=u*.43*life;
        const color=save.trail==='sun'?(i%2?gold:'#ff6161'):save.trail==='ice'?mint:(save.trail==='rainbow'||m.rainbow&&save.trail!=='pixel')?['#ff4b92','#ff975c','#fff47d','#52fbd3','#30b9ff','#b076ff'][Math.min(5,Math.floor(life*6))]:i%3?skin.light:skin.mid;
        if(save.trail==='stars')spark(c,X(p.b),Y(p.y),u*.08*life,color);
        else if(p.mode==='wave'&&i){
          c.strokeStyle=color;c.lineWidth=u*(.1+.14*life);c.lineCap='round';c.beginPath();
          c.moveTo(X(trail[i-1].b),Y(trail[i-1].y));c.lineTo(X(p.b),Y(p.y));c.stroke();
        }else{
          rect(c,color,X(p.b)-d*.5,Y(p.y)-d*.5,d+1,d);
          if(p.mode==='dual')rect(c,'#ffb5fc',X(p.b)-d*.5,Y(7.6-p.y)-d*.5,d+1,d);
        }
      }
      c.globalAlpha=1;
    }
    if(s.state!=='dead'){
      const center=Runner.center(s);
      if(m.ghost&&m.ghost[Math.floor(s.tick/6)]!=null){
        c.globalAlpha=.43;
        sprite(c,px-u*.19,Y(m.ghost[Math.floor(s.tick/6)]/100),u*.97,Art.skins[6]);
        c.globalAlpha=1;
      }
      const stretch=calm||!s.grounded?0:Math.max(0,1-(b-s.landed)*5)*.17;
      c.save();c.translate(px,Y(center));c.scale(1+stretch,1-stretch);
      avatar(c,0,stretch*u*.45,u*s.size,skin,s,s.mode==='reverse');c.restore();
      if(s.mode==='dual'){
        const alt=Art.skins[skin.i===2?0:2];
        if(!calm){
          c.strokeStyle='#ecc6ff68';c.lineWidth=2;c.setLineDash([3,7]);
          c.beginPath();c.moveTo(px,Y(center+.52));c.lineTo(px,Y(7.08-center));c.stroke();c.setLineDash([]);
        }
        avatar(c,px,Y(7.6-center),u,alt,s,true);
      }
    }
    for(const p of particles){
      const life=clamp(1-p.age/p.life,0,1),x=X(p.b)+p.vx*p.age*u,py=Y(p.y+p.vy*p.age-p.age*p.age*4.5);
      c.globalAlpha=life;
      if(p.ring)circle(c,x,py,u*(.4+(1-life)*1.14),p.color,u*.06);
      else if(p.star)spark(c,x,py,u*p.size*.55,p.color);
      else rect(c,p.color,x,py,u*p.size,u*p.size);
    }
    c.globalAlpha=1;c.restore();
  }
  window.drawScene=draw;
})();
