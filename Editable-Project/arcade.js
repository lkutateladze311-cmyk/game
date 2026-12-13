(() => {
  'use strict';
  const dialog=document.getElementById('hub'),levels=LUMALineLevels;
  const dayIndex=()=>Math.floor(Date.now()/86400000);
  function make(parent,tag,txt='',cls=''){
    const el=document.createElement(tag);el.textContent=txt;el.className=cls;parent.append(el);return el;
  }
  function button(parent,txt,fn,cls=''){
    const el=make(parent,'button',txt,cls);el.type='button';
    el.onclick=async()=>{try{await fn();}catch(e){message(e.message||'Could not finish');}};
    return el;
  }
  function field(parent,txt,val,choices){
    const title=make(parent,'label',txt);
    const el=make(title,choices?'select':'input');
    if(choices)choices.forEach(([id,name])=>make(el,'option',name).value=id);
    el.value=val;return el;
  }
  function download(name,data){
    const a=document.createElement('a');
    a.download=name+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  }
  function upload(fn){
    const f=document.createElement('input');f.type='file';f.accept='.json,application/json';
    f.onchange=async()=>{
      try{
        const file=f.files[0];if(!file)return;
        if(file.size>100000)throw Error('File too large');
        fn(JSON.parse(await file.text()));
      }catch(e){message('Check the JSON file. '+e.message);}
    };f.click();
  }
  let output;
  function message(txt){output.textContent=txt;output.scrollIntoView?.({block:'nearest'});}
  function open(m,api){
    const s=m.save,stats=s.stats,draftKey=api.key+'-draft';
    try{const old=localStorage.getItem(draftKey.replace('v4','v3'));if(old&&!localStorage.getItem(draftKey))localStorage.setItem(draftKey,old);}catch{}
    function run(...args){dialog.close();api.launch(...args);api.paint();}
    function screen(tab){
      dialog.replaceChildren();
      const bar=make(dialog,'header');make(bar,'h1','Arcade // LV '+(1+Math.floor(s.xp/250)));
      button(bar,'Close',()=>dialog.close());
      const nav=make(dialog,'nav');
      for(const name of ['Modes','Profile','Badges','Effects','Editor','Community']){
        button(nav,name,()=>screen(name)).setAttribute('aria-pressed',name===tab);
      }
      const page=make(dialog,'div');output=make(dialog,'output');output.setAttribute('role','status');
      const stageList=levels.map(l=>[l.i,(l.i+1)+' · '+l.name]);
      const row=p=>make(p,'div','','row'),grid=p=>make(p,'div','','grid');
      const say=(p,t)=>make(p,'p',t);
      const choose=(field,key)=>{field.onchange=()=>{s[key]=field.value;api.store();};};
      if(tab==='Modes'){
        const day=levels[(dayIndex()*37+13)%100];
        const top=row(page),stage=field(top,'Ghost, trial or classic stage',s.selected,stageList);
        const speed=field(top,'Trial speed',1.1,[[1,'100%'],[1.1,'110%'],[1.25,'125%'],[1.5,'150%']]);
        const ch=field(top,'Hardcore chapter',Math.floor(s.selected/10),Campaign.chapters.map((v,i)=>[i,(i+1)+' · '+v.name]));
        const cards=make(page,'div','','grid modes');
        function card(title,desc,cta,color,fn){
          const el=make(cards,'section');el.style.setProperty('--tone',color);
          make(el,'strong',title);say(el,desc);button(el,cta,fn);return el;
        }
        card('Daily run',day.name+(s.daily===api.today()?' · Reward collected':' · Clear for 30 shards and 100 XP. Resets at midnight UTC.'),'Play daily','#ffda61',()=>run('Daily',day));
        card('Endless','Keep going through faster rounds. Best distance is '+stats.survival+' beats.','Start run','#64ffdc',()=>run('Endless',levels[0]));
        card('Hardcore','Ten stages. Three lives. Restarting costs a life. Finish for 200 extra XP.','Start chapter','#ff829e',()=>run('Hardcore',levels[Number(ch.value)*10]));
        const trial=card('Time trial','Set a faster record by increasing the speed.','Race clock','#6fd6ff',()=>run('Trial',levels[stage.value],Number(speed.value)));
        const ghost=card('Ghost','Chase your last attempt.','Run with ghost','#caa2ff',()=>run('Ghost',levels[stage.value]));
        stage.onchange=()=>{
          const best=s.times[stage.value];
          trial.querySelector('p').textContent='Increase speed for a faster time. '+(best?'Best '+(best/1000).toFixed(2)+'s.':'No record yet.');
          let available=false;try{available=!!localStorage.getItem(api.key+'-ghost-'+stage.value);}catch{}
          ghost.querySelector('p').textContent=available?'Compare jumps with your last run on this stage.':'Set your first ghost. Finish or crash, then retry to see it.';
        };stage.onchange();
        card('Classic','Play the original version 3 layout for the selected stage. Campaign progress stays separate.','Original course','#ffe395',()=>run('Classic',Campaign.legacy[stage.value]));
        card('Workshop','Place obstacles on the beat and test your own course.','Open editor','#ffb878',()=>screen('Editor'));
        say(page,'Arcade runs keep their own records. Play from Stages to earn campaign stars.');
      }
      if(tab==='Profile'){
        const top=row(page),name=field(top,'Player name',s.name);name.maxLength=16;
        button(top,'Rename',()=>{const v=name.value.trim();if(!/^[a-z0-9 -]{1,16}$/i.test(v))return message('Use letters A to Z, numbers, spaces or hyphens.');s.name=v;api.store();message('Name saved.');});
        for(let n=0;n<3;n++)button(top,'Slot '+(n+1),()=>{if(n===m.slot)return;api.store();localStorage.setItem('luma-active',n);location.reload();},n===m.slot?'go':'');
        make(page,'h2',s.xp+' XP · '+(250-s.xp%250)+' to next level');
        const p=make(page,'progress');p.max=250;p.value=s.xp%250;
        const cards=grid(page);
        const record=(title,body)=>{const el=make(cards,'section');make(el,'strong',title);say(el,body);return el;};
        const claim=record('Daily gift',s.streak+' day streak · 10 shards and 25 XP per day');
        button(claim,s.claim===api.today()?'Collected':'Collect',()=>{
          if(s.claim===api.today())return;
          s.streak=s.claim===new Date((dayIndex()-1)*86400000).toISOString().slice(0,10)?s.streak+1:1;
          s.claim=api.today();s.xp+=25;s.currency+=10;api.store();screen(tab);
        },'gold').disabled=s.claim===api.today();
        record('Perfect clears',s.crowns.filter(Boolean).length+' / 100 crowns. Hit every jump and ring on time and collect all three stars and every regular shard in a single campaign run.');
        record('Campaign',s.best.filter(n=>n===100).length+' stages · '+Campaign.stars(s)+' stars · '+s.attempts.reduce((a,b)=>a+b,0)+' attempts');
        record('Lifetime',Math.floor(stats.seconds/60)+' min · '+stats.jumps+' jumps · '+stats.perfect+' on beat · '+stats.deaths+' crashes');
        record('Arcade',stats.daily+' daily clears · '+stats.hardcore+' hardcore chapters · '+stats.survival+' endless beats');
        record('Collection',stats.shards+' shards gathered · '+stats.secrets+' secret gems · '+s.owned.length+' skins');
        const actions=row(page);
        button(actions,'Export save',()=>download('LumaLine-save',s),'go');button(actions,'Restore save',()=>upload(api.backup));
        say(page,'Each slot saves on this device. Export before moving the game or clearing browser data. Ghost runs and editor drafts stay separate.');
      }
      if(tab==='Badges'){
        const goals=[
          ['Stage clears',s.best.filter(v=>v===100).length,[1,10,25,50,100]],
          ['Stars',Campaign.stars(s),[3,30,75,150,300]],
          ['Boss clears',s.best.filter((v,i)=>i%5===4&&v===100).length,[1,3,5,10,20]],
          ['Jumps',stats.jumps,[10,100,500,2000,5000]],
          ['On beat',stats.perfect,[5,25,150,500,1500]],
          ['Secrets',stats.secrets,[1,3,5,10,25]],
          ['Skins',s.owned.length,[2,8,15,30,60]],
          ['Daily runs',stats.daily,[1,3,7,14,30]],
          ['Endless beats',stats.survival,[32,80,240,480,800]],
          ['Hardcore clears',stats.hardcore,[1,2,3,5,10]]
        ];
        make(page,'h2',goals.reduce((n,[,v,steps])=>n+steps.filter(t=>v>=t).length,0)+' / 50 earned');
        const box=grid(page);
        for(const [label,v,steps] of goals){
          const el=make(box,'section');make(el,'strong',label+' · '+v);
          for(const target of steps){const line=make(el,'p',(v>=target?'★  ':'☆  ')+label+' × '+target);if(v>=target)line.style.color='#ffda61';}
        }
      }
      if(tab==='Effects'){
        const top=row(page);
        const trails=[['auto','Automatic'],['pixel','Pixel'],['stars','Stardust'],['sun','Sunset'],['ice','Glacier']];
        if(Campaign.stars(s)>=18)trails.push(['rainbow','Rainbow']);
        choose(field(top,'Trail',s.trail,trails),'trail');
        choose(field(top,'Crash effect',s.burst,[['pixels','Pixels'],['nova','Supernova'],['rings','Ripples']]),'burst');
        say(page,'Rainbow unlocks at 18 stars. Reduced motion disables particles, screen shake and weather.');
        const extra=row(page);
        button(extra,s.lite?'Full graphics':'Battery saver',()=>{s.lite=!s.lite;api.store();screen(tab);},s.lite?'go':'');
        if(window.navigator?.vibrate)button(extra,s.buzz?'Haptics on':'Haptics off',()=>{s.buzz=!s.buzz;if(s.buzz)navigator.vibrate(12);api.store();screen(tab);},s.buzz?'go':'');
        say(page,s.lite?'Battery saver is on. Weather is paused and resolution is reduced.':'Battery saver reduces particle count and graphics resolution.');
        button(page,s.quiet?'Enable motion':'Reduce motion',()=>{s.quiet=!s.quiet;api.store();screen(tab);});
      }
      if(tab==='Editor')editor(page,run,draftKey);
      if(tab==='Community')Community.show({page,make,button,field,message,row,grid,say,run,api,s,draftKey,refresh:()=>screen(tab)});
      dialog.scrollTop=0;
    }
    screen('Modes');dialog.showModal();
  }
  function editor(page,run,key){
    let data={name:'First Light',bpm:110,theme:0,color:'#7a42ff',cells:'a.bxg.vmp.t.rlal',difficulty:'Normal'};
    try{const d=JSON.parse(localStorage.getItem(key));Campaign.editor(d);data=d;}catch{}
    page.replaceChildren();
    const top=make(page,'div','','row');
    const name=field(top,'Title',data.name);name.maxLength=18;
    const bpm=field(top,'BPM',data.bpm);bpm.type='number';bpm.min=80;bpm.max=180;bpm.style.width='95px';
    const theme=field(top,'Skyline',data.theme,levels.slice(0,25).map(l=>[l.i,l.name]));
    const tint=field(top,'Tint','');tint.type='color';tint.value=data.color;
    const rank=field(top,'Difficulty',data.difficulty||'Normal',['Easy','Normal','Hard','Expert'].map(t=>[t,t]));
    const intro=make(page,'p','Pick a tile and tap a slot, or drag it into place. Slots land four beats apart. Gold stars appear in slots 4, 8 and 14.');
    const tools=make(page,'div','','row tools'),board=make(page,'div','','beat');
    const tiles={a:['▲','Spike'],b:['▲▲','Double'],t:['▲³','Triple'],x:['✹','Saw'],g:['∪','Gap'],r:['◎','Ring'],l:['▟','Ledge'],p:['↑','Pad'],m:['↕','Lift'],v:['◆','Secret'],'.':['·','Erase']};
    let tool='a',cells=[...data.cells],history=[];
    function current(){
      const d={name:name.value.trim(),bpm:Number(bpm.value),color:tint.value,theme:Number(theme.value),difficulty:rank.value,cells:cells.join('')};
      Campaign.editor(d);return d;
    }
    function store(){
      try{localStorage.setItem(key,JSON.stringify(current()));intro.style.color='';output.textContent='';}
      catch{intro.style.color='#ffa698';message('Draft unsaved. Use a short title with letters A to Z, numbers or hyphens and 80 to 180 BPM.');}
    }
    for(const el of [name,bpm,tint,theme,rank])el.onchange=store;
    function select(k){tool=k;for(const el of tools.children)el.setAttribute('aria-pressed',el.dataset.tool===k);}
    for(const [k,[symbol,title]] of Object.entries(tiles)){
      const el=button(tools,symbol+' '+title,()=>select(k));el.draggable=true;el.dataset.tool=k;
      el.ondragstart=e=>{select(k);e.dataTransfer.setData('text/plain',k);};
    }
    select(tool);
    function place(j,k){
      if(!Object.hasOwn(tiles,k)||cells[j]===k)return;
      history.push(cells.slice());cells[j]=k;render();store();board.children[j].focus();
    }
    function render(){
      board.replaceChildren();cells.forEach((k,j)=>{
        const el=button(board,'',()=>place(j,tool));
        make(el,'small',String(j+1)+([3,7,13].includes(j)?' ★':''));
        make(el,'span',tiles[k][0]);el.title='Beat '+(j*4+3)+' · '+tiles[k][1];
        el.setAttribute('aria-label','Slot '+(j+1)+' '+tiles[k][1]);
        el.ondragover=e=>e.preventDefault();el.ondrop=e=>{e.preventDefault();place(j,e.dataTransfer.getData('text/plain'));};
      });
    }
    render();store();
    const actions=make(page,'div','','row');
    button(actions,'Playtest',()=>{const d=current();store();run('Editor',Campaign.editor(d));},'go');
    button(actions,'Undo',()=>{if(history.length){cells=history.pop();render();store();}});
    button(actions,'Clear',()=>{history.push(cells);cells=Array(16).fill('.');render();store();});
    button(actions,'Export stage',()=>download('LumaLine-stage',current()));
    button(actions,'Import stage',()=>upload(d=>{
      Campaign.editor(d);if(!confirm('Replace this draft with '+d.name+'?'))return;
      localStorage.setItem(key,JSON.stringify(d));editor(page,run,key);
    }));
    make(page,'p','Your draft saves here automatically. Export a copy before switching devices. Playtests give no campaign rewards.');
  }
  window.Hub={open};
})();
