/* Deterministic simulation. Vertical position is the height of the runner's feet.
   One tick is 1/120 beat, independent of the display refresh rate. */
(() => {
  'use strict';
  const D=window.LumaDistance, HZ=120,dt=1/HZ,G=8*2.26/(1.32**2),V=G*.66;
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const sawHeight=(o,b)=>o.y+o.amp*Math.sin(Math.PI*(b-o.b));
  const lift=(o,b)=>o.h+.28*Math.sin((b-o.b)*3);
  function create(level,start=0){
    return {level,size:1,landed:-5,tick:Math.round(start*HZ),beat:start,y:0,vy:0,angle:0,flight:null,mode:'run',started:-10,exited:-10,fromRoof:false,ballTop:false,switched:-10,
      grace:0,buffer:0,grounded:true,used:new Set(),taken:new Set(),shards:0,stars:0,
      checkpoint:start,perfect:0,lastHit:-1,state:'live',pressed:false,held:false,events:[]};
  }
  function center(s){
    const v=s.y+.47*s.size;
    if(s.mode==='reverse'){
      const t=clamp((s.beat-s.started)/.65,0,1);
      return v+(7.6-2*v)*(1-Math.cos(t*Math.PI))*.5;
    }
    if(s.fromRoof&&s.beat-s.exited<.65){
      const t=(s.beat-s.exited)/.65;
      return v+(7.6-2*v)*(1+Math.cos(t*Math.PI))*.5;
    }
    return v;
  }
  function press(s){s.held=true;s.pressed=true;}
  function release(s){s.held=false;}
  function step(s){
    if(s.state!=='live')return;
    const lvl=s.level,prev=s.beat,prevY=s.y;
    s.beat=(++s.tick)/HZ;
    const b=s.beat,ease=lvl.assist||0,dx=o=>(o.b-b)*D;
    const emit=(kind,extra={})=>s.events.push({kind,b,y:center(s)-.47,...extra});
    // Score only a matching action near an actual takeoff or ring cue.
    function onCue(kind){
      const windowBeats=.135+.09*ease;
      const hit=lvl.targets?.find(q=>q.kind===kind&&q.b>s.lastHit&&Math.abs(q.b-b)<=windowBeats);
      if(!hit)return false;
      s.lastHit=hit.b;s.perfect++;return true;
    }
    function crash(reason){s.state='dead';s.reason=reason;emit('crash');}
    if(s.pressed)s.buffer=(.105+.055*ease)*lvl.bpm/60;
    s.pressed=false;
    for(const region of lvl.sections){
      if(prev<region.start && b>=region.start){
        s.mode=region.mode;s.started=b;s.ballTop=false;s.switched=-10;
        s.y=s.vy=s.angle=s.buffer=s.grace=0;s.grounded=true;
        emit('fly');
      }
      if(prev<region.end && b>=region.end){
        s.exited=b;s.fromRoof=s.mode==='reverse'||s.mode==='ball'&&s.ballTop;
        s.mode='run';s.y=s.vy=s.angle=s.buffer=s.grace=0;s.grounded=true;
        emit('land');
      }
    }
    for(const point of lvl.tempos){
      if(prev<point.b&&b>=point.b)emit('speed',{rate:point.rate});
    }
    for(const f of lvl.flights){
      if(prev<f.start && b>=f.start){
        s.mode=f.mode;s.flight=f;s.vy=0;s.grounded=false;s.grace=s.buffer=0;s.angle=0;emit('fly');
      }
      if(prev<f.end && b>=f.end){
        s.mode='run';s.flight=null;s.y=2.85;s.vy=0;s.angle=0;s.buffer=0;emit('land');
      }
    }
    if(s.flight){
      const f=s.flight;
      if(b-f.start<.88){
        s.y=3.3*Math.sin((b-f.start)/.88*Math.PI/2);
      }else{
        if(f.mode==='wave')s.vy=s.held?3.15:-3.15;
        else s.vy+=((s.held?4.6:-4.6)-s.vy)*(1-Math.exp(-dt*6.8));
        s.y+=s.vy*dt;
        if((s.y<.19||s.y>6.49) && b<f.end-.2)return crash('Hold to rise / release to dive');
      }
      s.angle=f.mode==='wave'?-Math.atan(s.vy/D):-s.vy*.088;
      for(const o of lvl.objects){
        if(o.type!=='wall'||Math.abs(dx(o))>o.w/2+.27)continue;
        if(o.top?s.y+.76-.16*ease>o.y:s.y+.13+.16*ease<o.h)return crash('Fly between the towers');
      }
    }else if(s.mode==='ball'){
      // Reverse the ball's gravity on a fresh press. Let it rebound on contact.
      if(s.buffer>0&&b-s.switched>.8){
        s.ballTop=!s.ballTop;s.switched=b;s.buffer=0;
        const perfect=onCue('tap');
        emit('jump',{perfect});
      }
      s.buffer=Math.max(0,s.buffer-dt);
      const f=(b-s.switched)/.78,span=7.6-.94;
      const h=f<1?span*f*f:span-.3*Math.max(0,Math.sin((f-1)*Math.PI*2))*Math.exp((1-f)*3);
      s.y=s.ballTop?h:span-h;s.angle+=dt*5.3*(s.ballTop?-1:1);
      for(const o of lvl.objects){
        if(o.type!=='spikes'||Math.abs(dx(o))>=o.w/2+.22)continue;
        if((o.roof?span-s.y:s.y)<o.h-.12)return crash('Tap to switch sides');
      }
    }else{
      let orb=false;
      if(s.buffer>0){
        for(const o of lvl.objects){
          if(o.type!=='orb'||s.used.has(o))continue;
          if(Math.abs(dx(o))<1.04+.19*ease&&Math.abs(s.y+.46-o.y)<1.06+.24*ease){
            s.used.add(o);s.vy=6.07;s.buffer=s.grace=0;s.grounded=false;orb=true;emit('boost',{perfect:onCue('ring')});break;
          }
        }
      }
      if(!orb&&(s.buffer>0||s.held)&&(s.grounded||s.grace>0)){
        const perfect=onCue('tap');
        s.vy=V;s.grounded=false;s.grace=s.buffer=0;emit('jump',{perfect});
      }
      s.buffer=Math.max(0,s.buffer-dt);s.grace=Math.max(0,s.grace-dt);
      let base=0;
      for(const o of lvl.objects){
        if(o.type==='pit'&&Math.abs(dx(o))<o.w/2-.19)base=-100;
      }
      if(prevY<-.06&&base===0)return crash('Clear the gap');
      s.y+=s.vy*dt-G*dt*dt/2;
      s.vy-=G*dt;
      for(const o of lvl.objects){
        const x=dx(o);
        if(Math.abs(x)>o.w/2+.56)continue;
        if(o.type==='size'&&prev<o.b&&b>=o.b){s.size=o.size;emit('fly');}
        if(o.type==='pulse'){
          if(Math.abs(x)<.74&&(o.high?s.y+.84>1.81:s.y<1.25-.34*ease))return crash(o.high?'Stay low under violet':'Jump over red');
          if(x<-.74&&!s.used.has(o)){s.used.add(o);emit('parry');}
        }
        if(o.type==='secret'&&!s.used.has(o)&&x*x+(center(s)-o.y)**2<.64){s.used.add(o);emit('secret',{item:o});}
        if((o.type==='lift'||o.type==='bridge')&&Math.abs(x)<o.w/2+.23){
          const h=o.type==='lift'?lift(o,b):o.h;
          if(prevY>=h-.045&&s.vy<0)base=Math.max(base,h);
          else if(o.type==='lift'&&prevY<h-.045)return crash('Land on the lift');
        }
        if(o.type==='block'&&Math.abs(x)<o.w/2+.31){
          if(prevY<o.h-.045&&s.y<o.h-.045)return crash('Land on top of blocks');
          base=Math.max(base,o.h);
        }
        if(o.type==='spikes'){
          for(let i=0;i<o.n;i++){
            const offset=x+o.w*((i+.5)/o.n-.5);
            const d=Math.max(0,Math.abs(offset)-(.297-.085*ease)*s.size);
            const tip=o.y+o.h*(1-d/(o.w/o.n*.47));
            if(tip>o.y&&s.y+.103+.16*ease<tip && s.y+.79*s.size>o.y)return crash('Jump before the spikes');
          }
        }
        if(o.type==='saw'){
          const u=Math.max(0,Math.abs(x)-.31*s.size),v=Math.max(0,Math.abs(s.y+.47*s.size-sawHeight(o,b))-.32*s.size);
          if(u*u+v*v<(o.w*(.43-.06*ease))**2)return crash(o.y>2?'Stay low under high saws':'Jump over low saws');
        }
        if(o.type==='pad' && !s.used.has(o)&&x<=0 && x>-.76&&s.y<=.22&&s.vy<0){
          s.y=0;s.vy=8.99;s.grounded=false;s.grace=s.buffer=0;s.used.add(o);emit('pad');
        }
      }
      if(s.y< -1.03)return crash('Clear the gap');
      if(s.y<=base&&s.vy<0){
        if(!s.grounded&&s.vy<-2){s.landed=b;emit('land');}
        s.y=base;s.vy=0;s.angle=0;s.grounded=true;
      }else{
        if(s.grounded)s.grace=.085+.09*ease;
        s.grounded=false;
        s.angle=(s.angle+dt*2*Math.PI/1.32)%(2*Math.PI);
      }
    }
    for(const o of lvl.loot){
      if(s.taken.has(o.id)||Math.abs(dx(o))>1.09)continue;
      if(dx(o)**2+((o.roof&&s.mode!=='ball'?7.6-s.y-.47:s.y+.47)-o.y)**2<((o.star?.84:.77)+.24*ease)**2){
        s.taken.add(o.id);
        if(o.star)s.stars|=o.bit;else s.shards++;
        emit(o.star?'star':'shard',{item:o});
      }
    }
    for(const cp of lvl.checkpoints){
      if(prev<cp&&b>=cp){s.checkpoint=cp;emit('checkpoint');}
    }
    if(b>=lvl.beats){s.state='done';s.flawless=s.perfect===lvl.targets?.length&&s.taken.size===lvl.loot.length;emit('done');}
  }
  window.Runner={HZ,D,lift,create,step,press,release,sawHeight,clamp,center};
})();
