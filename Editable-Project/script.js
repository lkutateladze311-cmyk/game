/* LUMA//LINE • input, sessions, saves and rendering */
(() => {
  'use strict';
  const canvas=document.getElementById('game'),c=canvas.getContext('2d',{alpha:false});
  const controls=document.getElementById('controls'),cabinet=document.getElementById('cabinet');
  const status=document.getElementById('status');
  const levels=window.LUMALineLevels,skins=Art.skins,{clamp,HZ}=Runner;
  let slot=0;
  try{slot=[0,1,2][Number(localStorage.getItem('luma-active'))]||0;}catch{}
  const suffix=slot?'-'+slot:'',key='luma-line-v4'+suffix;
  const today=()=>new Date().toISOString().slice(0,10);
  const integer=(n,max=9999999,fallback=0)=>Number.isFinite(+n)?clamp(Math.floor(+n),0,max):fallback;
  const flag=(v,fallback)=>typeof v==='boolean'?v:fallback;
  let noSave=false;
  function read(input){
    let old={};
    try{
      const json=input||localStorage.getItem(key)||localStorage.getItem('luma-line-v3'+suffix)||(!slot&&(localStorage.getItem('luma-line-v2')||localStorage.getItem('luma-line-v1')||localStorage.getItem('luma-line-save')));
      if(json)old=JSON.parse(json)||{};
    }catch(e){noSave=true;}
    const valid=Array.isArray(old.owned)?old.owned:Array.isArray(old.ownedSkins)?old.ownedSkins:[];
    const owned=skins.filter(k=>!k.cost||valid.includes(k.id)).map(k=>k.id);
    const selectedSkin=old.skin||old.selectedSkin;
    const best=levels.map((l,i)=>Array.isArray(old.cleared)&&old.cleared.includes(i)?100:integer((old.best||old.bestProgress||{})[i],100));
    // The old build unlocked one continuous line. Chapter entries now also stand alone.
    let unlocked=clamp(integer(old.unlocked),1,levels.length);
    while(unlocked<levels.length&&best[unlocked-1]===100)unlocked++;
    const selected=integer(old.selected,levels.length-1);
    const safe=(v,set)=>set.includes(v)?v:set[0];
    const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)?v:'';
    return {
      version:4,buzz:flag(old.buzz,false),lite:flag(old.lite,false),name:typeof old.name==='string'&&/^[a-z0-9 -]{1,16}$/i.test(old.name)?old.name:'Player '+(slot+1),
      xp:integer(old.xp),claim:date(old.claim),daily:date(old.daily),streak:integer(old.streak),
      trail:safe(old.trail,['auto','pixel','stars','sun','ice','rainbow']),burst:safe(old.burst,['pixels','nova','rings']),
      stats:Object.fromEntries(['jumps','deaths','perfect','secrets','daily','survival','seconds','hardcore','wins','shards'].map(k=>[k,integer(old.stats?.[k])])),
      times:levels.map((_,j)=>old.version===4?integer(old.times?.[j]):0),
      unlocked,best,crowns:levels.map((l,i)=>old.crowns?.[i]===true),stars:levels.map((l,i)=>integer((old.stars||[])[i],7)),
      selected:Campaign.playable({best,unlocked},selected)?selected:0,training:[.25,.4,.6,.8,1].includes(old.training)?old.training:1,owned,skin:owned.includes(selectedSkin)?selectedSkin:'mint',
      currency:integer(old.currency),attempts:levels.map((l,i)=>integer((old.attempts||[])[i])),
      sound:flag(old.sound,true),music:integer(old.music,100,70),effects:integer(old.effects,100,80),
      auto:flag(old.auto,true),guide:flag(old.guide,true),quiet:flag(old.quiet,window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false)
    };
  }
  const save=read();
  const m={slot,mode:"",speed:1,count:0,save,noSave,mark:null,helpPage:0,rainbow:Campaign.stars(save)>=18,celebrate:0,screen:'home',level:levels[save.selected],skin:skins.find(k=>k.id===save.skin),preview:0,
    fullAllowed:!!(document.fullscreenEnabled||document.webkitFullscreenEnabled),full:false,trail:[],particles:[],
    sim:null,attempt:0,practice:false,start:0,note:'',noteTime:0,record:false,deadAge:0,audioFailed:false};
  let w=1,h=1,time=0,last=0,acc=0,hover='',pressed='',back='home',dirty=true,lastPaint=0;
  let buttons=new Map(),active=new Set(),toast='',toastTime=0;
  const held=new Set();
  function notice(str){toast=str;toastTime=2;status.textContent=str;dirty=true;}
  let previousLite=save.lite;
  function store(){
    if(previousLite!==save.lite){previousLite=save.lite;resize();}
    dirty=true;
    if(m.noSave)return;
    try{localStorage.setItem(key,JSON.stringify(save));}
    catch(e){m.noSave=true;notice('Progress cannot be saved');}
  }
  function resize(){
    const r=cabinet.getBoundingClientRect();
    const nw=Math.max(1,Math.round(r.width)),nh=Math.max(1,Math.round(r.height));
    if(w>1&&h>1&&nw>1&&nh>1&&(w<h)!==(nw<nh)&&m.screen==='run')pause();
    w=nw;h=nh;
    const ratio=Math.min(window.devicePixelRatio||1,save.lite?1.25:2,Math.sqrt((save.lite?780000:Math.min(w,h)<600?1450000:2800000)/(w*h)));
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    dirty=true;
  }
  function wake(){
    Score.wake(()=>{m.audioFailed=true;save.sound=false;notice('Audio unavailable');});
  }
  function clearInput(){
    held.clear();if(m.sim){Runner.release(m.sim);m.sim.pressed=false;m.sim.buffer=0;}
  }
  function screen(to){
    m.screen=to;clearInput();pressed='';hover='';dirty=true;
    if(to!=='run')Score.stop();
    if(to!=='done')m.celebrate=0;
    if(to==='home'||to==='levels'){m.mode='';m.count=0;m.ghost=null;if(m.level.custom||!levels.includes(m.level))m.level=levels[save.selected];}
    if(to==='home'){m.level=levels[save.selected];m.sim=null;m.practice=false;m.attempt=0;}
    status.textContent=to==='run'?m.level.name+', attempt '+m.attempt:to==='done'?'Level complete':to==='dead'?'Try again':to;
    if(document.activeElement!==canvas)canvas.focus({preventScroll:true});
  }
  function progress(){
    if(!m.sim||m.practice||m.mode)return;
    const i=m.level.i,p=Math.min(m.sim.state==='done'?100:99,Math.floor(m.sim.beat/m.level.beats*100));
    save.best[i]=Math.max(save.best[i],p);
  }
  function begin(practice=false,retry=false,checkpoint=0){
    if(!practice&&!m.mode&&!Campaign.playable(save,m.level.i))return;
    if(!practice&&!m.mode)save.selected=m.level.i;
    if(!retry||!practice||m.sim?.state==='done')m.mark=null;
    m.practice=practice;
    m.attempt=retry?m.attempt+1:1;
    m.tapTime=0;
    if(!practice&&!m.mode)save.attempts[m.level.i]++;
    m.count=0;m.fade=save.quiet?0:.29;m.summary='';m.justUnlocked=false;
    m.track=[];m.ghost=null;
    if(m.mode==='Ghost')try{
      const g=JSON.parse(localStorage.getItem(key+'-ghost-'+m.level.i));
      if(Array.isArray(g))m.ghost=g;
    }catch{}
    m.record=false;m.deadAge=0;m.noteTime=0;m.trail=[];m.particles=[];
    m.sim=m.mark?copyRun(m.mark):Runner.create(m.level,checkpoint);
    m.start=m.sim.beat;
    m.before=save.best[m.level.i];
    acc=m.level.timeAt(m.sim.beat);last=0;
    Score.stop();screen('run');store();
  }
  function copyRun(s){
    return {...s,used:new Set(s.used),taken:new Set(s.taken),events:[],pressed:false,held:false,buffer:0};
  }
  function flagPoint(){
    if(!m.practice||!m.sim||m.sim.state!=='live')return;
    m.mark=m.mark?null:copyRun(m.sim);
    m.note=m.mark?'Flag set':'Flag cleared';m.noteTime=.7;status.textContent=m.note;
    Score.sound('checkpoint');
  }
  function launch(mode,level,speed=1){
    wake();m.level=level;m.mode=mode;m.speed=speed;m.lives=3;m.first=level.i;m.round=1;m.seed=Math.floor(Math.random()*1e7);
    if(mode==='Endless')m.level=Campaign.endless(1,m.seed);
    begin();
  }
  function backup(data){
    if(!data||!Array.isArray(data.stars)||!Array.isArray(data.best)||!Array.isArray(data.owned))throw Error('Use a Luma Line save file');
    const clean=read(JSON.stringify(data));
    if(!confirm('Replace this profile with '+clean.name+'?'))return;
    localStorage.setItem(key,JSON.stringify(clean));location.reload();
  }
  function restart(){
    if(m.mode==='Hardcore'){
      if(m.screen==='done'||m.lives<=0){launch('Hardcore',levels[m.first]);return;}
      if(m.sim.state==='live'&&--m.lives<=0){launch('Hardcore',levels[m.first]);return;}
    }
    if(m.mode==='Endless'){launch('Endless',levels[0]);return;}
    progress();begin(m.practice,true,m.practice&&m.sim.state!=='done'?m.sim.checkpoint:0);
  }
  function pause(){
    if(m.screen!=='run')return;
    progress();store();screen(m.sim.state==='dead'?'dead':'pause');
  }
  function resume(){
    if(m.screen==='pause'){m.count=3;last=0;screen('run');}
  }
  function fullscreen(){
    const el=document.documentElement;
    const failed=()=>notice('Full screen unavailable');
    try{
      const p=m.full?(document.exitFullscreen||document.webkitExitFullscreen).call(document):
        (el.requestFullscreen||el.webkitRequestFullscreen).call(el);
      p?.catch(failed);
    }catch(e){failed();}
  }
  function fullChanged(){
    m.full=!!(document.fullscreenElement||document.webkitFullscreenElement);resize();
  }
  function choose(i){
    m.level=levels[(i+levels.length)%levels.length];
    if(Campaign.playable(save,m.level.i)){save.selected=m.level.i;store();}
    status.textContent=m.level.name+(!Campaign.playable(save,m.level.i)?', locked. Practice available.':', best '+save.best[m.level.i]+' percent.');
    dirty=true;
  }
  function action(id){
    dirty=true;wake();
    if(id!=='sound')Score.sound('click');
    switch(id){
      case 'ranks':screen('ranks');break;
      case 'arcade':Hub.open(m,{store,launch,backup,key,today,notice,paint});break;
      case 'skinNext':case 'skinPrev':m.preview=((Math.floor(m.preview/8)+(id==='skinNext'?1:7))%8)*8;break;
      case 'home':screen('home');break;
      case 'track':case 'levels':
        m.sim=null;m.practice=false;screen('levels');break;
      case 'chapPrev':case 'chapNext':{
        choose(5*Math.floor(m.level.i/5)+(id==='chapPrev'?-5:5));
        break;
      }
      case 'flag':flagPoint();break;
      case 'rate':
        const rates=[1,.8,.6,.4,.25];save.training=rates[(rates.indexOf(save.training)+1)%5];
        store();break;
      case 'helpFlip':m.helpPage=(m.helpPage+1)%4;break;
      case 'settings':case 'help':case 'skins':
        m.helpPage=0;
        back=m.screen;m.preview=m.skin.i;screen(id);break;
      case 'backDone':case 'back':screen(m.screen==='ranks'?'levels':m.screen==='levels'?'home':back);break;
      case 'pause':pause();break;
      case 'resume':resume();break;
      case 'retry':restart();break;
      case 'practice':begin(true);break;
      case 'play':begin();break;
      case 'next':
        if(Campaign.playable(save,m.level.i+1)){choose(m.level.i+1);begin();}break;
      case 'equip':{
        const sk=skins[m.preview];
        if(!save.owned.includes(sk.id)){
          if(save.currency<sk.cost)return;
          save.currency-=sk.cost;save.owned.push(sk.id);
        }
        m.skin=sk;save.skin=sk.id;store();Score.sound('buy');
        status.textContent=sk.name+' equipped';break;
      }
      case 'full':fullscreen();break;
      case 'sound':case 'guide':case 'quiet':case 'auto':
        save[id]=!save[id];
        Score.configure(save);
        if(id==='sound'){wake();if(!save.sound)Score.stop();else Score.sound('click');}
        store();break;
      default:
        if(/^band[0-5]$/.test(id)){
          const band=Campaign.bands[Number(id.slice(4))];choose(band.start-1);screen('levels');
        }else if(/^level[0-9]+$/.test(id))choose(+id.slice(5));
        else if(/^skin[0-9]+$/.test(id)){
          m.preview=+id.slice(4);status.textContent=skins[m.preview].name;
        }else if(/^(music|effects)[+-]$/.test(id)){
          const setting=id.slice(0,-1);
          save[setting]=clamp(save[setting]+(id.endsWith('+')?10:-10),0,100);
          Score.configure(save);store();
        }
    }
    paint();
  }
  function jump(source){
    if(m.screen!=='run'||m.count>0)return;
    if(m.sim.state==='dead'){
      if(m.deadAge>.17)restart();
      return;
    }
    held.add(source);Runner.press(m.sim);m.tapTime=.094;rumble(9);
  }
  function up(source){held.delete(source);if(!held.size&&m.sim)Runner.release(m.sim);}
  const jumps=['Space','ArrowUp','KeyW'];
  window.addEventListener('keydown',e=>{
    if(document.getElementById("hub")?.open)return;
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    const k=e.code;
    if(k==='Tab')return;
    if(k==='Escape'&&m.full)return;
    if((k==='Space'||k==='Enter')&&e.target?.tagName==='BUTTON')return;
    if(![...jumps,'Escape','KeyP','KeyR','KeyM','KeyF','ArrowLeft','ArrowRight','KeyC','PageUp','PageDown','Enter'].includes(k))return;
    e.preventDefault();
    if(e.repeat)return;
    const cur=m.screen;
    if(k==='KeyC'&&m.practice&&['run','pause'].includes(cur))action('flag');
    else if(cur==='levels'&&['PageUp','PageDown'].includes(k))action(k==='PageUp'?'chapPrev':'chapNext');
    else if(k==='KeyM')action('sound');
    else if(k==='KeyF'&&m.fullAllowed)action('full');
    else if(k==='Escape'||k==='KeyP'){
      if(cur==='run')action('pause');
      else if(cur==='pause')action('resume');
      else if(k==='Escape'&&cur!=='home')action(['done','dead'].includes(cur)?'home':'back');
    }else if(k==='KeyR'&&['pause','dead','done','run'].includes(cur))action('retry');
    else if(cur==='levels'&&['ArrowLeft','ArrowRight'].includes(k))choose(m.level.i+(k==='ArrowLeft'?-1:1));
    else if(jumps.includes(k)||k==='Enter'){
      if(cur==='home')action('play');
      else if(cur==='run')jump(k);
      else if(cur==='levels')action(!Campaign.playable(save,m.level.i)?'practice':'play');
      else if(cur==='pause')action('resume');
      else if(cur==='dead'||cur==='done')action(cur==='done'&&!m.mode&&!m.practice&&m.level.i+1<levels.length?'next':'retry');
    }
  });
  window.addEventListener('keyup',e=>up(e.code));
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    e.preventDefault();m.touch=e.pointerType==='touch'||e.pointerType==='pen';wake();
    canvas.focus({preventScroll:true});
    try{canvas.setPointerCapture?.(e.pointerId);}catch{}
    jump(e.pointerId);
  });
  for(const type of ['pointerup','pointercancel'])window.addEventListener(type,e=>{pressed='';dirty=true;up(e.pointerId);});
  // Swipes starting on a native button must not fire it on release.
  let swipe=null,skipClick=false;
  cabinet.addEventListener('pointerdown',e=>{
    skipClick=false;
    if(e.pointerType==='mouse'||!['levels','skins'].includes(m.screen))return;
    swipe={x:e.clientX,y:e.clientY,id:e.pointerId,screen:m.screen};
  },true);
  window.addEventListener('pointerup',e=>{
    if(!swipe||swipe.id!==e.pointerId)return;
    const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y,where=swipe.screen;
    swipe=null;
    if(m.screen!==where||Math.abs(dx)<Math.max(40,Math.min(w*.13,88))||Math.abs(dx)<Math.abs(dy)*1.5)return;
    skipClick=true;
    action((where==='levels'?'chap':'skin')+(dx<0?'Next':'Prev'));
  },true);
  window.addEventListener('pointercancel',()=>{swipe=null;});
  cabinet.addEventListener('click',e=>{
    if(skipClick&&e.detail!==0){e.preventDefault();e.stopPropagation();skipClick=false;}
  },true);
  canvas.addEventListener('lostpointercapture',e=>up(e.pointerId));
  window.visualViewport?.addEventListener('resize',resize);
  function rumble(ms){
    if(m.touch&&save.buzz&&!save.quiet)try{window.navigator?.vibrate?.(ms);}catch{}
  }
  window.addEventListener('blur',()=>{clearInput();pause();});
  window.addEventListener('pagehide',()=>{clearInput();pause();progress();store();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();last=0;dirty=true;});
  document.addEventListener('fullscreenchange',fullChanged);
  document.addEventListener('webkitfullscreenchange',fullChanged);
  window.addEventListener('resize',resize);
  if(window.ResizeObserver)new ResizeObserver(resize).observe(cabinet);

  // Native buttons give the canvas keyboard focus, assistive labels and touch hit targets.
  function hit(id,label,x,y,width,height){
    active.add(id);
    let b=buttons.get(id);
    if(!b){
      b=document.createElement('button');b.type='button';b.id='ui-'+id;
      b.addEventListener('click',()=>{if(active.has(id))action(id);});
      b.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')hover=id;dirty=true;});
      b.addEventListener('pointerleave',()=>{if(hover===id)hover='';pressed='';dirty=true;});
      b.addEventListener('pointerdown',()=>{pressed=id;dirty=true;});
      b.addEventListener('focus',()=>{dirty=true;});b.addEventListener('blur',()=>{dirty=true;});
      buttons.set(id,b);controls.append(b);
    }
    const name=/^(music|effects)[+-]$/.test(id)?(id.endsWith('+')?'Increase ':'Decrease ')+id.slice(0,-1)+' '+save[id.slice(0,-1)]+'%':
      ['auto','sound','quiet','guide'].includes(id)&&m.screen==='settings'?({auto:'Auto retry',sound:'Sound',quiet:'Reduce motion',guide:'Jump guides'})[id]+' '+label:label;
    if(b.getAttribute('aria-label')!==name)b.setAttribute('aria-label',name);
    const min=h<298?36:h<340?40:44,ww=Math.max(width,min),hh=Math.max(height,min);
    const pos=[x-ww/2,y-hh/2,ww,hh].map(n=>Math.round(n*10)/10);
    if(b.dataset.layout!==pos.join()){
      ['left','top','width','height'].forEach((k,i)=>b.style[k]=pos[i]+'px');
      b.dataset.layout=pos.join();
    }
    return pressed===id?2:hover===id||document.activeElement===b?1:0;
  }
  function burst(e,color){
    if(save.quiet)return;
    const death=e.kind==='crash',count=save.lite?(death?18:4):death?55:e.kind==='land'?5:11;
    const y=e.item?e.item.y:e.y+(death?.45:.09),b=e.item?e.item.b:e.b;
    for(let i=0;i<count;i++){
      const angle=Math.random()*6.283,speed=(death?8:3.5)*(.25+Math.random());
      m.particles.push({y,b,age:0,life:death?.38+Math.random()*.36:.18+Math.random()*.2,vx:Math.cos(angle)*speed,
        vy:Math.sin(angle)*speed+.7,star:death&&save.burst==="nova",ring:death&&save.burst==="rings"&&i%6===0,color:death&&save.burst==="nova"?Art.skins[i%60].light:i%4?color:Art.snow,size:.047+Math.random()*(death?.22:.1)});
    }
    if(e.perfect||death||e.kind==='boost'||e.kind==='star')m.particles.push({y,b,age:0,life:.28,vx:0,vy:0,color,ring:true});
  }
  function events(){
    const s=m.sim,i=m.level.i;
    for(const e of s.events){
      if(e.kind==='checkpoint'){
        if(m.practice){m.mark=null;Score.sound('checkpoint');m.note='Checkpoint';m.noteTime=.63;}
        continue;
      }
      if(e.kind==='speed'){m.note=Math.round(e.rate*100)+'% speed';m.noteTime=.51;}
      Score.sound(e.kind,e.perfect);
      burst(e,e.perfect||e.kind==='star'||e.kind==='pad'?Art.gold:e.kind==='boost'?'#ff51cb':m.skin.light);
      if(!m.practice&&m.mode!=='Editor'){
        const stats=save.stats;
        if(e.kind==='jump')stats.jumps++;if(e.perfect)stats.perfect++;
        if(e.kind==='secret'){stats.secrets++;save.currency+=8;save.xp+=10;m.note='Secret / +8 shards';m.noteTime=.85;store();}
        if(e.kind==='shard')stats.shards++;
        if(e.kind==='crash'){stats.deaths++;if(m.mode==='Hardcore')m.lives--;}
        if(e.kind==='done'){stats.wins++;save.xp+=25+s.perfect;}
        if(e.kind==='crash'||e.kind==='done'){
          if(!m.mode||m.mode==='Ghost')try{localStorage.setItem(key+'-ghost-'+i,JSON.stringify(m.track));}catch{}
          if(m.mode==='Endless')stats.survival=Math.max(stats.survival,Math.floor((m.round-1)*80+s.beat));
        }
      }
      if(!m.practice&&m.mode!=='Editor'&&e.kind==='shard'){save.currency=integer(save.currency+1);store();}
      if(e.kind==='crash'){
        rumble(44);
        if(s.mode==='dual')burst({...e,y:7.6-e.y-.94},'#ff91ef');
        m.record=!m.mode&&!m.practice&&Math.floor(s.beat/m.level.beats*100)>m.before;
        progress();store();Score.stop();m.deadAge=0;m.trail=[];
      }
      if(e.kind==='done'){
        if(m.mode){
          m.summary=m.mode+' clear';
          if(m.mode==='Daily'&&save.daily!==today()){
            save.daily=today();save.stats.daily++;save.xp+=100;save.currency+=30;m.summary='Daily / +30 shards / +100 XP';
          }
          if(m.mode==='Trial'){
            const ms=Math.round(m.level.timeAt(m.level.beats)/m.speed*1000);
            const best=!save.times[i]||ms<save.times[i];if(best)save.times[i]=ms;
            m.summary=(best?'New record / ':'Time / ')+(ms/1000).toFixed(2)+' sec';
          }
          if(m.mode==='Hardcore'){
            if(i<m.first+9){m.level=levels[i+1];begin();return;}
            save.stats.hardcore++;save.xp+=200;m.summary='Chapter clear / +200 XP';
          }
          if(m.mode==='Endless'){m.level=Campaign.endless(++m.round,m.seed);begin();return;}
          store();
        }else if(!m.practice){
          progress();
          save.stars[i]|=s.stars;
          if(s.flawless&&!save.crowns[i]){save.crowns[i]=true;save.xp+=100;}
          m.justUnlocked=!m.rainbow&&Campaign.stars(save)>=18;
          m.rainbow=Campaign.stars(save)>=18;
          while(save.unlocked<levels.length&&save.best[save.unlocked-1]===100)save.unlocked++;
          save.selected=Math.min(i+1,levels.length-1);store();
        }
        m.celebrate=save.quiet?0:2.5;
        screen('done');
      }
    }
    s.events.length=0;
  }
  function advance(dt){
    const s=m.sim;
    if(m.count>0){m.count=Math.max(0,m.count-dt);return;}
    m.fade=Math.max(0,m.fade-dt);
    m.noteTime-=dt;m.tapTime=Math.max(0,m.tapTime-dt);
    for(const p of m.particles)p.age+=dt;
    m.particles=m.particles.filter(p=>p.age<p.life);
    if(s.state==='dead'){
      m.deadAge+=dt;
      if(m.deadAge>.78){
        if(save.auto&&m.mode!=='Endless'&&(m.mode!=='Hardcore'||m.lives>0))restart();else screen('dead');
      }
      return;
    }
    m.seconds=(m.seconds||0)+dt;
    if(m.seconds>=1){save.stats.seconds++;m.seconds--;}
    const rate=m.practice?save.training:m.mode?m.speed:1;
    acc+=dt*rate;
    while(s.state==='live'&&acc+1e-9>=m.level.timeAt((s.tick+1)/HZ)){
      Runner.step(s);
      if(!m.practice&&(!m.mode||m.mode==='Ghost')&&s.tick%6===0)m.track[s.tick/6]=Math.round(Runner.center(s)*100);
      if(!save.quiet&&s.tick%(save.lite?6:3)===0){
        m.trail.push({b:s.beat,y:Runner.center(s),mode:s.mode});if(m.trail.length>25)m.trail.shift();
      }
      if(s.events.length)events();
    }
    if(s.state==='live')Score.sync(m.level,s.beat,rate);
  }
  function paint(){
    active.clear();
    if(m.sim)drawScene(c,w,h,m);
    else City.render(c,w,w/h<.93&&m.screen==='home'?h*.578:h,m.level.i,0,time,true,save.quiet||save.lite);
    if(m.screen==='run'&&m.fade>0)City.rect(c,Art.ink,0,0,w*(m.fade/.29)**2,h);
    GameUI(c,w,h,m,time,hit);
    if(m.screen==='run'&&m.count>0){
      const z=Math.min(w,h)*.024;
      Art.panel(c,w/2-z*7,h/2-z*7,z*14,z*14,z*3,'#100936ed');
      Art.text(c,Math.ceil(m.count),w/2,h/2,z,Art.mint);
    }
    for(const [id,b] of buttons)if(!active.has(id)){b.remove();buttons.delete(id);}
    if(toastTime>0){
      const z=Math.min(2,(w-60)/(toast.length*6.6));
      const length=z*6.6*toast.length+22;
      Art.panel(c,(w-length)/2,h*.83-16,length,32,6,Art.ink);
      Art.text(c,toast,w/2,h*.83,z,Art.gold);
    }
    dirty=false;
  }
  function loop(now){
    if(!document.hidden&&!document.getElementById('hub')?.open){
      const dt=last?Math.max(0,Math.min((now-last)/1000,.1)):0;
      last=now;time+=dt;
      if(toastTime>0){toastTime-=dt;dirty=true;}
      if(m.screen==='run'){advance(dt);dirty=true;}
      if(m.screen==='done'&&m.celebrate>0){m.celebrate=Math.max(0,m.celebrate-dt);dirty=true;}
      if(dirty||(!save.quiet&&!m.sim&&now-lastPaint>=32)){paint();lastPaint=now;}
    }
    requestAnimationFrame(loop);
  }
  document.getElementById('hub')?.addEventListener('close',()=>{dirty=true;last=0;});
  Score.configure(save);resize();if(m.noSave)notice('Progress cannot be saved');
  paint();requestAnimationFrame(loop);
})();
if(window.location?.protocol!=='file:'&&window.navigator?.serviceWorker){
  navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
