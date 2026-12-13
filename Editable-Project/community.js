// Optional self-hosted community. File play never makes a network request.
(() => {
  let token='';
  async function show({page,make,button,field,message,row,grid,say,run,api,s,draftKey,refresh}){
    if(location.protocol==='file:'||document.getElementById("standalone")){
      make(page,'h2','Offline play');
      say(page,'You can share stages using Export stage in the editor. For the community hub, start server.cjs with Node.js 24 and open the local address shown in the terminal. See README.txt.');
      return;
    }
    const request=async(op,body={},key=token)=>{
      const res=await fetch('./api/'+op,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+key},body:JSON.stringify(body),cache:'no-store'});
      if(!res.headers.get('content-type')?.includes('application/json'))throw Error('Community server unavailable. See README.txt.');
      const data=await res.json();if(!res.ok)throw Error(data.error);return data;
    };
    if(!token){
      make(page,'h2','Join this server');
      say(page,'Choose a unique name, or paste your account key to sign in. Keep your key private. It grants access to your saved game on this server.');
      const top=row(page),name=field(top,'New username','');name.maxLength=16;
      button(top,'Create account',async()=>{
        const result=await request('register',{name:name.value.trim()});token=result.key;refresh();
      },'go');
      const sign=row(make(page,'section')),key=field(sign,'Account key','');key.type='password';key.autocomplete='off';
      button(sign,'Sign in',async()=>{const k=key.value.trim();await request('status',{},k);token=k;refresh();});
      say(page,'Accounts belong to this server only. Scores are reported by players. Nothing is uploaded automatically.');
      return;
    }
    try{
      const d=await request('status');
      if(!page.isConnected)return;
      make(page,'h2',d.name+' · Private account key');
      const details=make(page,'details');make(details,'summary','Reveal key · Save it before leaving');
      const secret=field(details,'Copy and store this key privately',token);secret.readOnly=true;secret.onclick=()=>secret.select();
      say(page,'Sign-in lasts until this page closes. Server saves replace the previous backup. Rankings show submitted star counts.');
      const top=row(page);
      button(top,'Save to server',async()=>{if(confirm('Replace your server backup with this profile?')){await request('save',{save:s});message('Backup saved.');}});
      button(top,'Restore',async()=>api.backup((await request('restore')).save));
      button(top,'Submit stars',async()=>{await request('rank',{score:Campaign.stars(s)});refresh();});
      button(top,'Sign out',()=>{token='';refresh();});
      const cards=grid(page),board=make(cards,'section'),friends=make(cards,'section');
      make(board,'strong','Server ranking');
      d.board.forEach((u,j)=>say(board,(j+1)+'. '+u.name+' · '+u.score+' ★'));
      if(!d.board.length)say(board,'No scores yet.');
      make(friends,'strong','Friends');
      const who=field(friends,'Follow a username','');
      button(friends,'Add friend',async()=>{await request('follow',{name:who.value.trim()});refresh();});
      d.friends.forEach(u=>{
        const r=row(friends);button(r,'Challenge '+u.name,async()=>{
          if(confirm('Challenge '+u.name+' to '+LUMALineLevels[s.selected].name+'?')){
            await request('challenge',{name:u.name,stage:s.selected});message('Challenge sent.');
          }
        });button(r,'Remove',async()=>{await request('remove',{name:u.name});refresh();});
      });
      if(d.inbox.length)make(page,'h2','Stage challenges');
      for(const item of d.inbox){
        const r=row(page);button(r,item.name+' · '+LUMALineLevels[item.stage].name,()=>run('Ghost',LUMALineLevels[item.stage]));
        button(r,'Dismiss',async()=>{await request('dismiss',{name:item.name});refresh();});
      }
      make(page,'h2','Community stages');
      button(page,'Share editor draft',async()=>{
        const level=JSON.parse(localStorage.getItem(draftKey));Campaign.editor(level);
        if(confirm('Share '+level.name+' with this server?')){await request('share',{level});refresh();}
      },'go');
      const shelf=grid(page);
      for(const course of d.stages){
        const box=make(shelf,'section');make(box,'strong',course.level.name);
        say(box,course.name+' · '+course.level.bpm+' BPM · '+(course.avg?course.avg.toFixed(1)+' ★':'Unrated'));
        const r=row(box);button(r,'Play',()=>run('Editor',Campaign.editor(course.level)));
        if(course.name!==d.name){
          const val=field(r,'Stars',5,[1,2,3,4,5].map(n=>[n,n]));
          button(r,'Rate',async()=>{await request('rate',{id:course.id,stars:+val.value});refresh();});
        }else button(r,'Unshare',async()=>{if(confirm('Remove this stage from the server?')){await request('unshare',{id:course.id});refresh();}});
      }
    }catch(e){token='';message(e.message);button(page,'Return to sign in',refresh);}
  }
  window.Community={show};
})();
