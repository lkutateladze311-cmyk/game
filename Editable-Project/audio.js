/* The sequencer follows the simulation clock. Notes are scheduled just ahead of playback. */
(() => {
  'use strict';
  let ctx,master,fx,music,noise,delay,filter,config,bad=false,idx=-1,last=-1;
  const hz=n=>440*Math.pow(2,(n-69)/12);
  function bus(to,value){
    const v=ctx.createGain();v.gain.value=value;v.connect(to);return v;
  }
  function configure(prefs){
    config=prefs;
    if(!ctx)return;
    master.gain.setTargetAtTime(config.sound?.82:0,ctx.currentTime,.015);
    fx.gain.setTargetAtTime(config.effects/100,ctx.currentTime,.015);
    if(music)music.gain.setTargetAtTime(config.music/100,ctx.currentTime,.015);
  }
  function wake(failed){
    if(!config.sound||bad)return;
    const err=()=>{bad=true;failed();};
    try{
      if(!ctx){
        const AC=window.AudioContext||window.webkitAudioContext;
        ctx=new AC({latencyHint:'interactive'});
        const compressor=ctx.createDynamicsCompressor();
        compressor.threshold.value=-13;compressor.ratio.value=5;compressor.connect(ctx.destination);
        master=bus(compressor,.82);fx=bus(master,config.effects/100);
        noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.25),ctx.sampleRate);
        const data=noise.getChannelData(0);
        for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      }
      if(ctx.state!=='running')ctx.resume().catch(err);
    }catch(_){err();}
  }
  function tone(type,freq,start,dur,vol,out,slide,attack=.006){
    const node=ctx.createOscillator();
    node.type=type;node.frequency.setValueAtTime(freq,start);
    if(slide)node.frequency.exponentialRampToValueAtTime(slide,start+dur*.76);
    envelope(node,start,dur,vol,out,attack);
  }
  function envelope(source,start,dur,vol,out,attack=.003){
    const env=ctx.createGain();
    env.gain.setValueAtTime(.0001,start);
    env.gain.exponentialRampToValueAtTime(vol,start+attack);
    env.gain.exponentialRampToValueAtTime(.0001,start+dur);
    source.connect(env);env.connect(out);source.start(start);source.stop(start+dur+.01);
  }
  function hiss(start,duration,volume,cutoff,out){
    const s=ctx.createBufferSource();s.buffer=noise;
    const f=ctx.createBiquadFilter();f.type='highpass';f.frequency.value=cutoff;f.connect(out);
    envelope(s,start,duration,volume,f);
  }
  function sound(tag,accent=false){
    if(bad||!ctx||!config.sound||!config.effects)return;
    const t=ctx.currentTime+.002;
    const notes=(ns,d,g)=>ns.forEach((n,i)=>tone('triangle',hz(n),t+i*d,g,.125,fx));
    switch(tag){
      case 'jump':tone('sine',accent?392:245,t,.123,.087,fx,accent?890:535);break;
      case 'shard':notes([88,95],.05,.18);break;
      case 'parry':notes([64,76],.04,.17);break;
      case 'secret':case 'star':notes([79,83,86,91],.054,.26);break;
      case 'pad':case 'boost':case 'fly':case 'speed':tone('triangle',185,t,.33,.22,fx,1350);break;
      case 'crash':tone('triangle',225,t,.41,.3,fx,24);hiss(t,.23,.17,650,fx);break;
      case 'done':notes([69,73,76,81,85,88,93],.094,.58);break;
      case 'buy':notes([76,81,88],.068,.27);break;
      case 'checkpoint':notes([66,73],.075,.19);break;
      case 'click':tone('sine',700,t,.085,.096,fx,1130);break;
    }
  }
  function stop(){
    if(music && ctx){
      const old=music;
      old.gain.cancelScheduledValues(ctx.currentTime);old.gain.setTargetAtTime(0,ctx.currentTime,.012);
      setTimeout(()=>old.disconnect(),150);
    }
    music=null;idx=-1;
  }
  function start(level,beat){
    stop();
    music=bus(master,config.music/100);
    filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=1500+level.i*135;
    filter.connect(music);
    delay=ctx.createDelay(1);delay.delayTime.value=.75*60/level.bpm;delay.connect(bus(music,.22));
    idx=Math.ceil(beat*4-.04);last=beat;
  }
  function pattern(l,k,t,training){
    const beat=Math.floor(k/4),bar=Math.floor(beat/4),sub=k%16;
    const delta=60/(l.bpm*l.tempoAt(k/4).rate*training),base=l.root+l.chords[bar%4];
    if(k%4===0 || (bar%4===3&&sub===14)){
      tone('sine',139,t,.22,.54,music,35,.002);
      tone('triangle',72,t,.23,.14,music,44);
    }
    if(sub===4||sub===12){
      hiss(t,.174,.18,1600,music);tone('triangle',205,t,.138,.164,music,115);
      hiss(t+.014,.126,.07,2000,music);
    }
    if(k%2===0||bar%4===3)hiss(t,k%4===2?.088:.046,k%4===2?.081:.039,6700,music);
    if(k%4===2||sub===0||sub===11||sub===15){
      const low=base-12+(sub===15?12:0);
      tone('sawtooth',hz(low),t,.62*delta,.127,filter);
      tone('sine',hz(low),t,.73*delta,.24,music);
    }
    if(sub===0||sub===10){
      const intervals=[0,3,7,14];
      if(l.chords[bar%4]!==0)intervals[1]=4;
      for(const interval of intervals){
        const f=hz(base+interval+12);
        tone('triangle',f,t,delta*(sub===0?3.55:1.55),.069,filter,0,.075);
        tone('sine',f*1.004,t,2*delta,.042,music,0,.055);
      }
    }
    if(sub%2===0 && (bar%4!==0||sub%6!==4)){
      const p=(sub/2+(bar%2)*3)%8,n=l.root+l.melody[p]+12;
      const f=hz(n),v=(sub%4===0?.114:.077),duration=delta*(sub===12?1.6:1);
      tone('triangle',f,t,duration,v,music);
      tone('sine',f*1.002,t,duration*1.3,v*.65,delay);
      if(bar%4===2)tone('square',f/2,t,.53*delta,.021,filter);
    }
  }
  function sync(level,beat,training=1){
    if(bad||!config.sound||!config.music||!ctx||ctx.state!=='running')return;
    if(idx<0||beat<last||beat-last>.5)start(level,beat);
    last=beat;
    const now=ctx.currentTime;
    const nowBeat=level.timeAt(beat);
    while(idx<level.beats*4&&level.timeAt(idx/4)<=nowBeat+.14*training){
      const d=(level.timeAt(idx/4)-nowBeat)/training;
      if(d>-.08)pattern(level,idx,now+.012+Math.max(0,d),training);
      idx++;
    }
  }
  window.Score={sound,stop,sync,wake,configure};
})();
