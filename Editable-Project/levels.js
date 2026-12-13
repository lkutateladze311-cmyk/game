/* Coordinates are music beats horizontally, tiles vertically. Each phrase starts on a safe stretch. */
(() => {
  'use strict';
  const DIST=4.3,levels=[];
  function register(...args){levels.push(district(...args));}
  function district(name,bpm,beats,difficulty,root,chords,melody,build){
    const objects=[],loot=[],checkpoints=[],flights=[],hints=[],cues=[],sections=[],tempos=[],roofCues=new Set();
    const put=(type,b,w,h=1,y=0,extra={})=>objects.push({type,b,w,h,y,...extra});
    const spike=(b,n=1,y=0)=>put('spikes',b,n*.94,.96,y,{n});
    const block=(start,end,h=1)=>put('block',(start+end)/2,(end-start)*DIST,h);
    const gap=(start,end)=>put('pit',(start+end)/2,(end-start)*DIST);
    const gem=(b,y=2.68,star=false)=>loot.push({b,y,star});
    const hint=(b,msg)=>hints.push({b,msg});
    const checkpoint=b=>checkpoints.push(b);
    const cue=b=>cues.push(b);
    function leap(b,kind=1,prize=false){
      cue(b);
      if(typeof kind==='number')spike(b+.66,kind);
      else if(kind==='pit')gap(b+.32,b+1);
      else if(kind==='step')block(b+.48,b+1.57);
      else if(kind==='lift')put('lift',b+.99,4.25,1);
      else if(kind==='crate')block(b+.46,b+.9);
      else if(kind==='saw')put('saw',b+.66,1.44,1.44,.85,{amp:.17});
      else if(kind==='tower')block(b+.46,b+.87,1.58);
      if(prize)gem(b+.66,2.71,prize===2);
    }
    function ledge(b,prize=1){
      cue(b);cue(b+1.5);
      block(b+.5,b+2.72);
      spike(b+2.16,2,1);gem(b+2.16,3.68,prize===2);
    }
    function stairs(b,prize=1){
      cue(b);cue(b+1.5);cue(b+3);
      block(b+.47,b+2,1);block(b+2,b+3.61,2);
      gap(b+3.61,b+4.17);gem(b+2.16,3.64);gem(b+3.66,4.68,prize===2);
    }
    function pad(b,prize=1){
      put('pad',b,1.5,.25);gap(b+.39,b+1.68);
      gem(b+.65,3.97);gem(b+1,4.4,prize===2);gem(b+1.35,3.97);
    }
    function orb(b,prize=1){
      cue(b);spike(b+.56);put('orb',b+.9,1.6,1.6,2.35);
      gap(b+.71,b+1.79);gem(b+1.52,4.04,prize===2);
    }
    function bonus(b,prize){
      // Jump again from the floating ledge to follow its upper route.
      leap(b,1,prize);put('bridge',b+1.53,3.65,1.22);
      put('secret',b+2.32,.74,.74,3.91);
    }
    function drone(b){put('saw',b,1.38,1.38,2.35,{amp:.22});gem(b,.49);}
    function fly(start,path,space,bonus,mode='ship'){
      const end=start+path.length*2+2;
      flights.push({start,end,mode});
      put('portal',start,1.33,3.8,0,{entry:true,mode});
      put('portal',end,1.33,7.4,0,{entry:false,mode});
      hint(start-1,mode==='wave'?'WAVE / HOLD UP / LET GO DOWN':'HOLD TO RISE / RELEASE TO DIVE');
      path.forEach((y,i)=>{
        const b=start+2+i*2;
        const bottom=Math.max(.18,y-space/2),top=Math.max(.18,7.6-y-space/2);
        const width=mode==='wave'?1.03:1.6;put('wall',b,width,bottom);put('wall',b,width,top,7.6-top,{top:true});
        gem(b,y,i===bonus);
      });
      return end;
    }
    // A chapter is written as 16-beat phrases with a safe restart at each boundary.
    // Asterisk marks a star. Other marked beats award shards.
    function phrase(start,line){
      if(start)checkpoint(start);
      let score=line;
      if(score.startsWith('+')){
        const rate=Number(score.split(' ')[0].slice(1))/100;
        tempos.push({b:start+1,rate},{b:start+15,rate:1});
        put('speed',start+1,1.2,3,0,{rate});put('speed',start+15,1.2,3,0,{rate:1});
        hint(start,'Speed up / '+Math.round(rate*100)+'%');
        score=score.slice(score.indexOf(' ')+1);
      }
      if(score[0]==='!'||score[0]==='?'){
        const size=score[0]==='!'?.64:1.32;
        put('size',start+1,1,3,0,{size});put('size',start+15,1,3,0,{size:1});
        hint(start,size<1?'Mini portal':'Giant portal');score=score.slice(1);
      }
      const mark=score[0];
      const mode=({'^':'reverse','=':'dual','o':'ball','~':'wave','@':'ship'})[mark];
      if(mode==='ship'||mode==='wave'){
        const [space,prize,...path]=score.slice(1).split(' ').map(Number);
        if(path.length!==6)throw Error(name+' needs six gates');
        fly(start+1,path,space,prize,mode);
        return;
      }
      const phase=mode?{start:start+1,end:start+15,mode}:null;
      if(mode){
        sections.push(phase);
        put('portal',phase.start,1.33,7.6,0,{entry:true,mode});
        put('portal',phase.end,1.33,7.6,0,{entry:false,mode});
        hint(start,({ball:'Ball / Tap to switch sides',dual:'Twins / Jump both together',reverse:'Gravity / Jump from the roof'})[mode]);
        score=score.slice(1);
      }
      let top=false;
      for(const note of score.trim().split(/ +/)){
        const match=note.match(/^(\d+(?:\.\d+)?)([a-zA-Z])([*]?)$/);
        if(!match)throw Error(name+' / '+note);
        const b=start+Number(match[1]),token=match[2],k=token.toLowerCase();
        const prize=match[3]?2:1,roof=mode==='reverse'||(mode==='dual'&&k!==token)||mode==='ball'&&top;
        const first=objects.length,from=loot.length;
        if(mode==='ball'){
          cue(b);
          spike(b+.91,k==='t'?3:2);
          gem(b+.91,7.01,prize===2);
          top=!top;
        }else if(k==='v')bonus(b,prize);
        else if(k==='m')leap(b,'lift',prize);
        else if(k==='l')ledge(b,prize);
        else if(k==='p')pad(b,prize);
        else if(k==='r')orb(b,prize);
        else if(k==='s')stairs(b,prize);
        else if(k==='d')drone(b);
        else {
          const kind=({a:1,b:2,t:3,c:'crate',g:'pit',h:'step',w:'tower',x:'saw'})[k];
          if(!kind)throw Error('Unknown beat '+token);
          leap(b,kind,prize);
        }
        if(roof){
          for(const o of objects.slice(first))o.roof=true;
          for(const o of loot.slice(from)){o.roof=true;o.y=7.6-o.y;}
          roofCues.add(b);
        }
      }
    }
    if(Array.isArray(build))build.forEach((line,j)=>phrase(j*16,line));
    else build({leap,gem,ledge,stairs,pad,orb,drone,fly,checkpoint,hint,bonus});
    // In-game time, musical beat and portal speed all use the same tempo map.
    let last=0,seconds=0,rate=1;
    for(const change of tempos){
      seconds+=(change.b-last)*60/(bpm*rate);
      change.seconds=seconds;last=change.b;rate=change.rate;
    }
    function tempoAt(b){
      for(let n=tempos.length-1;n>=0;n--)if(b>=tempos[n].b)return tempos[n];
      return initial;
    }
    const initial={b:0,seconds:0,rate:1};
    function timeAt(b){
      const point=tempoAt(b);
      return point.seconds+(b-point.b)*60/(bpm*point.rate);
    }

    let count=0;
    loot.sort((a,b)=>a.b-b.b).forEach((o,i)=>{o.id=i;if(o.star)o.bit=1<<count++;});
    if(count!==3)throw Error(name+' needs three stars');
    objects.sort((a,b)=>a.b-b.b);
    return {i:levels.length,name,bpm,beats,difficulty,root,chords,melody,objects,loot,checkpoints,flights,hints,cues,sections,tempos,tempoAt,timeAt,roofCues};
  }
  register('Neon Harbor',96,48,'Easy',45,[0,-5,-2,-7],[12,7,15,19,14,12,7,10],
    ({leap:j,gem,checkpoint:cp,pad,hint})=>{
      hint(0,'TAP OR PRESS SPACE TO JUMP');hint(2.55,'JUMP AT THE MINT ARROWS');
      j(4,1,1);j(7,1);j(10,2,2);
      cp(12);hint(13,'LAND ON TOP OF BLOCKS');
      j(15,'step',1);j(18,1,1);j(20,'crate');j(22,2,1);
      cp(24);hint(24.2,'RELEASE BEFORE GOLD PADS');
      pad(27,2);j(31,'pit',1);j(34,2);
      cp(36);j(38,'step',1);j(41,1);j(43,2,2);j(45,2,1);gem(47,.51);
    });
  register('Glass Garden',112,56,'Normal',50,[0,-2,-4,-7],[7,12,15,14,7,10,12,19],
    ({leap:j,checkpoint:cp,ledge,stairs,pad,hint})=>{
      j(4,2,1);j(6,'crate');j(8,1);j(10,'pit',1);
      cp(12);hint(12.4,'HOLD TO KEEP JUMPING');
      ledge(15,2);j(19,'step',1);j(21.5,2);pad(24);
      cp(27);stairs(29,2);j(35,2,1);j(37,'tower');j(39,2);
      cp(41);ledge(43);pad(47,2);j(50,'pit',1);j(52,2,1);j(54,1);
    });
  register('High Voltage',128,64,'Normal',42,[0,3,-2,-5],[12,19,15,22,19,17,15,10],
    ({leap:j,checkpoint:cp,drone,fly,ledge,pad,hint})=>{
      j(4,'saw',1);j(6,2);drone(8);j(10,'saw',2);pad(13);
      cp(16);fly(19,[3.8,4.9,3.3,2.5,3.8],4.55,3);
      cp(33);j(35,2,1);j(37,'tower');drone(39);ledge(41);j(45,2);j(47,'saw');
      cp(49);pad(51);j(54,'step',1);j(56.5,'pit',2);j(59,2,1);j(61,3);
    });
  register('Cinderworks',136,72,'Hard',40,[0,-4,3,-2],[12,7,12,14,15,10,19,15],
    ({leap:j,checkpoint:cp,drone,orb,stairs,ledge,pad,hint})=>{
      j(3,2,1);j(5,'saw');j(7,2);ledge(9,2);pad(13);
      cp(16);hint(16.4,'TAP AGAIN IN THE PINK RING');
      orb(20);j(24,2,1);orb(26,2);j(30,'tower',1);
      cp(32);stairs(34);j(39.5,'saw');drone(41.5);j(43,3,1);orb(45);
      cp(48);j(50,'pit');j(51.75,2);j(53.5,'crate');pad(56);
      cp(59);orb(61,2);ledge(64);j(67.5,'saw',1);j(69.5,3);
    });
  register('Tidal Archive',144,80,'Hard',47,[0,-5,3,-2],[15,19,24,22,19,14,17,12],
    ({leap:j,checkpoint:cp,drone,orb,stairs,fly,pad})=>{
      j(3,'tower',1);j(5,2);j(7,'saw');orb(9,2);pad(12);
      cp(15);fly(17,[3.4,5.05,3.8,2.25,4.3,5.05,3.2],3.95,5);
      cp(34.5);stairs(37);j(42.5,3);orb(44.5);drone(47.7);
      cp(49);j(51,2);j(52.5,2);j(54,2);pad(56);j(59,'pit',1);
      cp(61);fly(63,[4.8,2.3,3.2,5.25,3.8],3.8,1);j(77,'saw',1);
    });
  register('Aurora Relay',152,96,'Expert',49,[0,3,-5,-2],[19,22,24,19,15,17,14,10],
    ({leap:j,checkpoint:cp,drone,orb,stairs,ledge,fly,pad})=>{
      j(3,2);j(4.5,2,1);j(6,2);j(8,'tower');ledge(10,2);
      cp(14);orb(16);j(19,'saw');pad(21);stairs(24);j(29,3,1);
      cp(31);fly(33,[4.8,3.7,2.3,4.8,2.35,4,5.1,2.8],3.5,4);
      cp(53);j(55,'pit',1);j(56.5,'saw');orb(58);j(61,3);drone(63);orb(65);
      cp(68);ledge(70);j(73.5,2);j(75,2);j(76.5,2);pad(79,2);
      cp(82);stairs(84);orb(89);j(92,3);j(93.5,3,1);
    });
  // New chapters. The numbers in each run mark local takeoff beats.
  // ^ ceiling   o bouncing ball   ~ wave   @ ship   = mirror twins   + tempo
  // a/b/t spikes, c/h/w blocks, g gap, x saw, d high saw, p pad, r orb, l ledge, s stairs.
  // Capital letters in a twin phrase place hazards in the upper lane.
  function track(name,bpm,difficulty,root,chords,melody,score){
    register(name,bpm,score.length*16,difficulty,root,chords,melody,score);
  }
  track('Skyfall',112,'Normal',46,[0,-5,3,-2],[7,12,10,7,15,14,10,19],[
    '4b 7x 10c 13b',
    '^3a 6b* 9a 12b',
    '2g 4x 7p 11w 13b',
    '^3b 5x 8b 11t* 13b',
    '2l 6x 8b 11p* 14a'
  ]);
  track('Pinball Bay',116,'Normal',48,[0,5,-2,3],[12,15,19,24,22,15,7,12],[
    '3a 5b 7x 10w 13b',
    'o3b 6b* 9b 12b',
    '2p 5b 7h 10r 14b',
    'o3b 5b 7t* 10b 12b',
    '2s* 8x 10g 12.5t'
  ]);
  track('Laser Reef',120,'Normal',43,[0,3,-2,-5],[19,14,12,10,12,19,22,17],[
    '3b 6c 8x 10p 14b',
    '~4.9 2 4.6 2.8 4.6 2.8 4.6 3.3',
    '2r 5w 7b 10l* 14a',
    '~4.5 4 2.8 4.7 3.8 2.8 4.9 3.2',
    '2t 5p 8g 10d 12h 14a'
  ]);
  track('Mirror Park',124,'Normal',45,[0,-2,-7,3],[12,15,10,19,19,10,15,12],[
    '3x 6b 8w 10t 13a',
    '=3a 6B 9x* 12B',
    '^3b 5x 7b 10t 13a',
    '=3B 5x 7T 9b* 11X 13b',
    '2l 6x 8r* 12p'
  ]);
  track('Afterburn',126,'Hard',42,[0,3,-4,-2],[7,12,19,15,7,12,14,22],[
    '3t 5x 8r 12g 14x',
    '+115 3b 5a 7b* 10x 12.5t',
    'o3b 5t 7b 9b 11t 13b',
    '~4.4 1 2.6 4.8 3.2 5 3.6 2.8',
    '=3x 5T 7b 9X 11b 13T',
    '+120 2b 4g 6h 8.5b 11p*'
  ]);
  track('Sea of Glass',130,'Hard',50,[0,5,3,-2],[22,19,14,12,17,15,12,7],[
    '3p 6x 8g 10l* 14b',
    '@4.3 -1 4.3 3.2 2.7 4.8 5.1 3.5',
    '^3t 5x 7b 8.75b 11x 13t',
    '2s 7.5r* 11h 13.5x',
    '~4.15 3 2.9 4.6 3 5.1 2.7 4.2',
    '2b 4c 6t 8x 10p 13.5t'
  ]);
  track('Iris Engine',132,'Hard',43,[0,-4,-2,-5],[12,7,15,12,19,24,22,15],[
    '3x 5r 9l 13t',
    'o3b 5t 7b 8.5b* 10t 12b',
    '+115 3w 5.5b 7x 9r 12.5t',
    '=3T 5b 7X 9t 11B 13x*',
    'o3t 4.5b 6t 8b 10t 11.5b 13t',
    '2g 4b 6s* 11.5r'
  ]);
  track('Cloud Nine',136,'Hard',47,[0,3,5,-5],[12,10,7,10,15,17,19,24],[
    '3h 5.5b 7.5x 10p 13w',
    '^3b 4.5b 6b 8X 10b* 12t',
    '@4 -1 3.2 5.2 4.6 2.5 4.1 3.3',
    '~4 4 4.8 2.6 4.7 3.8 2.6 4.7',
    '^3x 5t 7b 9x 11t 13b',
    '+112 3r* 6.5x 8t 10l'
  ]);
  track('Double Time',138,'Hard',40,[0,-2,3,-5],[12,15,17,22,19,10,7,10],[
    '3t 5x 7b 9h 11.5r',
    '=3b 4.5B 6b 8X* 10b 11.5B 13t',
    'o3t 5b 6.5t 8b 10b 12t',
    '+120 2g 4l* 8x 10b 12t',
    '=3X 5x 7B 9t 10.5T 12b',
    '2p 5t 7r 10.5r* 14b'
  ]);
  track('Solar Forge',142,'Expert',45,[0,-5,5,3],[7,15,19,22,24,19,15,10],[
    '3r 7s 12.5t',
    '+118 3x 5b 7g 9p* 12.5w',
    '~3.85 -1 3 5.1 2.6 4.5 3.4 5',
    '^3b 4.5x 6b 8t 10x 12t*',
    'o3t 4.5b 6b 7.5t 9b 10.5t 12b',
    '=3t 5B 6.5x 8T 10b 11.5X 13b',
    '+120 2t 4r* 7.5l 11.5t 13x'
  ]);
  track('Ghost Ship',132,'Hard',41,[0,3,-2,-7],[15,12,7,10,19,17,14,12],[
    '3l 7t 9c 11r',
    '@3.85 1 3.3 2.4 4 5.3 2.8 4.6',
    '2h 4.5g 6x 8w 10.5t 12p',
    '=3b 5B 7t 8.5X* 10b 12T',
    '@3.75 -1 4.9 2.8 4.2 2.5 4.7 3.4',
    '2x 4s* 9.5l 13.5b'
  ]);
  track('Lunar Fault',144,'Expert',48,[0,-2,5,3],[12,19,22,19,10,17,15,14],[
    '3g 5x 7r 10t 12.5b',
    '^3t 5x 7b 9x* 10.5x 12t',
    '+114 2l 6b 7.5b 9t 11p',
    'o3b 4.5b 6t 8b* 9.5b 11t 13b',
    '~3.85 -1 2.6 5 3.5 2.5 4.9 3.5',
    '^3b 4.5t 6b 8.5x 10b 12t',
    '2r 5.5r 9s*'
  ]);
  track('Spectrum Run',146,'Expert',44,[0,-7,-2,3],[19,17,12,7,10,12,19,22],[
    '3p 6l 10r 13.5x',
    '~3.7 0 5 2.5 4.9 2.5 4.9 2.5',
    'o3t 5b 7t 8.5b 10t 12t',
    '~3.7 -1 3.8 2.4 4.8 4.2 2.5 3.8',
    '+116 2s* 7.5b 9b 10.5x 12t',
    '=3X 4.5b 6T 8x 9.5B 11x 13T',
    '~3.6 4 2.6 4.5 5.1 2.5 4.4 3.2'
  ]);
  track('Polar Bloom',148,'Expert',49,[0,5,3,-5],[7,12,14,19,17,22,19,15],[
    '3x 5b 7p 10.5b 12x 14b',
    'o3t 4.5t 6b 8t 9.5b 11t* 12.5b',
    '@3.7 -1 2.7 5.1 3.2 4.9 2.4 3.9',
    '^3x 4.5b 6t 7.5b 9x 11b 12.5x',
    '2r 5.5s* 11.5t 13.5t',
    'o3b 4.5t 6t 7.5b 9b 10.5t 12t',
    '+115 2b 3.5b 5r* 8.5x 10t 12.5b'
  ]);
  track('Night Shift',152,'Expert',42,[0,-2,-5,3],[10,12,19,17,15,19,10,7],[
    '3b 4.5t 6x 8s 13.5b',
    '=3T 4.5b 6B 7.5x* 9X 10.5b 12T',
    '+115 2h 4.5l 8.5p 12t',
    '~3.55 -1 3 4.9 2.6 4.7 3.5 2.5',
    'o3t 4.5b 6b 8t* 9.5t 11b 12.5b',
    '^3b 4.5x 6t 8b 9.5b 11x 12.5t',
    '=3B 5t 6.5T 8x 9.5B 11t 12.5X',
    '+118 2r 5.5r* 9t 10.5x 12b'
  ]);
  track('Hyperdrive',146,'Expert',46,[0,3,5,-2],[12,15,22,24,19,7,12,14],[
    '3t 5r 8.5l 12.5x',
    '+121 2s 7.5r* 11b 12.5x',
    '@3.6 -1 3.2 5.2 2.7 5.2 3.4 2.4',
    '=3x 5B 6.5t 8X 10b 11.5T 13b',
    '+123 2b 3.5b 5x 7p 10.5t* 12b',
    '~3.5 3 4.9 2.6 4.9 2.5 3.7 5',
    '+125 2g 3.5b 5t 7l 11t 12.5x'
  ]);
  track('Star Fracture',152,'Master',44,[0,-4,3,-2],[15,12,22,17,14,19,12,7],[
    '3x 4.5x 6b 7.5b 9r 12.5t',
    'o3t 4.5b 6t 7.5t* 9b 10.5b 12t',
    '~3.5 -1 2.4 4.7 2.4 4.5 5.2 2.6',
    '^3b 5t 6.5b 8x 9.5t 11b 12.5x',
    '2s* 7.5l 11.5r',
    '@3.5 -1 5.1 2.5 3.5 5.1 2.6 4.8',
    '=3B 4.5t 6x 7.5T 9b 10.5B 12x*',
    '+116 2r 5b 6.5b 8x 10p 13b'
  ]);
  track('Final Orbit',156,'Master',47,[0,-5,-2,5],[19,12,17,22,24,15,10,14],[
    '3s 8.5p 12t 13.5x',
    '~3.45 4 4.7 3.3 5.1 2.4 4.8 2.8',
    'o3b 4.5t 6t 7.5b 9b 10.5t 12t',
    '+118 2t 4l 8b 9.5x 11r*',
    '^3x 4.5t 6b 7.5x 9t 10.5b 12x',
    '=3T 4.5x 6X 7.5b 9t 10.5B 12x',
    '@3.45 2 2.6 5.1 3.8 2.4 5.2 3.4',
    '2r 5.5s 11t 12.5b 14x'
  ]);
  track('Luma Rising',160,'Master',45,[0,-5,-2,-7],[12,7,15,19,22,24,19,10],[
    '3b 4.5t 6x 8r 11.5p',
    '^3t 4.5b 6x 7.5b 9t 10.5x 12b',
    '~3.45 2 2.45 5.1 2.55 4.95 3.25 5.1',
    '2s 7.5r 11t 12.5t 14b',
    '@3.45 -1 5.1 3.3 2.5 5.1 2.5 4.9',
    'o3t 4.5t 6b 7.5b 9t* 10.5b 12t',
    '+115 2g 3.5x 5b 6.5t 8r 11.5b 13x',
    '=3B 4.5t 6X 7.5x 9B 10.5t 12T',
    '2r 5.5r 9l 13t*'
  ]);
  // Original sequencer patterns. Each score is built once from a fixed seed.
  const titles=[
    'Subway Drift','Plasma Pier','Cloud Signal','Voltage Rush','Redline',
    'Ivory Gate','Echo Delta','Air Parade','Night Train','Star Eater','Twin Tides','Ice Prism','Wind Spinner','Dead Air','Ion Crown',
    'Sugar Rush','Gold Step','Jet Bloom','Polar Shift','Jade Core','Sidewinder','Ultraviolet','Flux Ferry','Steel Skies','Snow Queen',
    'Borealis','Dust Signal','Devil Dive','Mint Mirage','Deep End','Heat Sink','Zero Sun','Red Velvet','Warp Grid','Hex Moon',
    'Fire Trail','Quiet Sky','City Sprint','Sea Spark','Arc King','Wild Orbit','Wildflower','Gear Shift','Power Line','Burnout',
    'Moon Walk','Crystal Bay','Lava Sky','Vapor Wave','Nova Storm','Dreamscape','Pink Comet','Rising Tide','Blind Spot','Dark Matter',
    'Ion Drive','Pixel Reef','Blue Flame','Eclipse','Night Owl','Quasar','Fault Line','Cobalt Dash','In Transit','Sonic Bloom',
    'Stardust','Sky Rift','Mirror Maze','Pulse Peak','Thunderhead','Deep Space','Last Light','Glass Comet','Event Horizon','Luma Prime'
  ];
  const chapterNames=['Neon City','Prism Coast','Supernova','Frost Line','Velvet Sky','Midnight Sea','Solar City','Drift Zone','Cosmic Reef','Final Signal'];
  const chapters=chapterNames.map((name,j)=>({name,first:j*10,last:j*10+9}));
  const bosses=['Undertow','Echo Bat','Sun Lord','Orbital','Fathom','Red Eye','Gemini','Ice Fang','Honeycomb','Snow Queen','Kraken','Dark Star','Coil','Furnace','Cyclone','Phantom','Watcher','Thunder','Void','Emperor'];
  function random(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
  function sequence(seed,count,tier,feature=0){
    const rand=random(seed),pick=a=>a[Math.floor(rand()*a.length)];
    const scores=[], rhythm=[[3,5,7,10,12],[3,6,8,10,13],[3,5,7,9,11,13],[3,4.5,6,8,10,12.5],[3,5,6.5,8,10,11.5,13],[3,4.5,6,7.5,9,10.5,12]];
    const catalog=['','^','=','o','~','@','!','?','+','l','s','r','v'];
    const decks=['m!^~om?=+','@~!^v?ol=','vlo=m!r@?','?=@^!m~+s','rvo@+=^m~','~^!o=+v?@','+!?v=m^~r','@=~?s+o^!','vo?~+@=^!','o=+!~^@?v'];
    for(let n=0;n<count;n++){
      const prize=n===1||n===Math.floor(count/2)||n===count-1;
      const idx=(seed+n*5)%9;
      const mode=n===0?(seed===3216?'m':['m','l','v','s','r','?','!','^','=','o','@','~','+',''][seed%14]):n===1?['!','?','v','m','^','o','~','=','@','+'][seed%10]:n%3===0?pick(catalog):decks[feature][idx];
      if(mode==='~'||mode==='@'){
        const path=Array.from({length:6},(_,j)=>pick((j+seed)%2?[2.6,3,3.5,4]:[4,4.6,5,5.15]));
        scores.push(mode+[4.55-tier*.16,prize?Math.floor(rand()*6):-1,...path].join(' '));continue;
      }
      let notes,pre='';
      if(['l','s','r','v','m'].includes(mode)){
        notes=pick({
          l:['2l 6b 8l 12t','3x 5l 9g 11l','3l 7m 10l 14b'],
          s:['2s 8t 10r 13.5x','3p 6s 12b 14x','2s 8s'],
          r:['3r 6.5b 8.5r 12m','3x 5r 8.5p 12r','2r 5.5r 9l 13x'],
          v:['2b 5v 10m 13t','2m 5v 11r','3r 7v 12x 14b'],
          m:['3m 6b 8x 10m 13t','3x 5m 8g 10m 13x','3m 6r 10t 12m']
        }[mode]).split(' ');
        notes=notes.map(t=>/[bxt]$/.test(t)?t.slice(0,-1)+pick('axtbgc'):t);
      }else{
        pre=mode==='+'?'+'+(108+Math.floor(rand()*13))+' ':mode;
        const pattern=pick(rhythm.slice(Math.min(3,Math.floor(tier/3)),Math.min(6,3+Math.floor(tier/2))));
        notes=pattern.map((b,j)=>{
          const token=mode==='o'?pick('bt'):pick(mode==='?'?'bax':mode==='='||mode==='^'?'abxt':'bctxg');
          return b+(mode==='='&&(j+n)%2?token.toUpperCase():token);
        });
      }
      if(prize)notes[Math.floor(rand()*notes.length)]+='*';
      scores.push(pre+notes.join(' '));
    }
    return scores;
  }
  function synth(name,bpm,score,seed,rank){
    const rand=random(seed*13),scale=[7,10,12,14,15,17,19,22,24];
    const melody=Array.from({length:8},()=>scale[Math.floor(rand()*scale.length)]);
    return district(name,bpm,score.length*16,rank,41+seed%11,[[0,-5,-2,3],[0,3,5,-2],[0,-2,-7,3],[0,5,3,-5]][seed%4],melody,score);
  }
  for(let i=25;i<100;i++){
    const chapter=Math.floor(i/10),tier=Math.min(8,Math.floor((i-25)/12)+(i%5>=3?2:0));
    const score=sequence(i*127+41,6+Math.floor(tier/3),tier,chapter);
    levels.push(synth(titles[i-25],116+6*tier+(i*7%9),score,i,['Normal','Normal','Hard','Hard','Hard','Expert','Expert','Master','Master'][tier]));
  }
  // The first chapter teaches one action at a time. Each line is a complete
  // fixed chart. A slash separates 16-beat phrases and * marks a star.
  const lessons=[
    '4a 9a* 13a/3a 7a 11a*/3a 7a 10a 13a*',
    '4a 8a* 12a/3b 7a 11b*/3a 6b 10a* 13b',
    '4a 8g* 12a/3b 7g* 11b 14a/3g 6a 9b 12g*',
    '4a 8c* 12a/3h 7b* 10c 13a/3g 6b 10h* 13b',
    '4b 8g 12c*/3a 6h* 9g 12a/3b 6b 9c 12g*',
    '4a 8p* 13a/3b 6p 10b* 13g/3c 6a 9p* 13b',
    '4a 7x* 11a 14b/3x 6b 9g 12x*/3p 7x 10b* 13a',
    '4b 7h* 10a 13x/3a 6l* 11b 14a/3l 8p 12g*/2x 5b 8l 13b',
    '4a 7m* 11b 14g/3x 6m 10p* 14b/3l 8x 11m*/3m 7g 10l 14a',
    '4m 8x 11g* 14b/3p 7l* 12x/3a 6m 10b 13g*/3l 7x 10p 14a',
    '4a 7v* 12b/3m 7v* 12g/3l 7b 10v*/3p 7v 12x 14b',
    '4a 7x* 10g 13b/3b 6s* 12a/3s 9m 13b*/3v 8s 14x',
    '4a 7r* 12a/3b 6r* 11h 14x/3r 8l 13b*/3p 7r 12g 14b',
    '4v 9t* 13g/3t 6r 10m* 14x/3l 7t 10p* 14b/3r 7x 10t 13c',
    '4t 7l* 12x 14g/3v 8r* 12t/3m 7s* 13b/3p 7x 10g 13t',
    '4a 7b 10g 13x/^3a 6a* 9a 12b/3v 8p* 12b 14a/^3b 6x 9b* 12a',
    '3r 7v 12m/^3b 6x* 9a 12b/3l 7m 11t*/^3x 6b 9x 12t*',
    '3b 6g 9t 12x/o3b 6b* 9b 12b/3s 9b 12r*/o3b 6t 9b* 12t',
    '3m 7x 10g 13b/o3b 6t* 9b 12t/^3x 6b 9t* 12x/3v 8r 12t* 14g',
    '3b 6l 10m 14x/^3a 6b 9x* 12t/3r 7s* 13b/o3t 6b 9t 12b*',
    '3v 7a 10b 13x/@5.8 3 3.8 4 4.3 3.8 3.3 3.8/3g 6v* 11t 14c/3p 7b 10m* 14t',
    '3p 7m 11b 13x/@5.5 4 3.8 4.5 4 3.5 3 4/3v 8l* 12t 14g/@5.4 2 3.8 3 4 5 4 3',
    '3x 6b 9g 12m/=3a 6B* 9a 12B/3r 7p 11x* 14t/=3B 6x 9T* 12b',
    '3l 7t 10g 13x/=3a 6B 9t* 12X/@5.2 3 4 3.3 4.1 4.8 4.5 3.1/o3t 6b* 9t 12b',
    '3t 6r 10m 14b/@5.1 3 4.2 4.8 3.1 3.5 4.5 4.1/^3x 6b 9t* 12x/=3B 6t 9X 12b*',
    '3g 6m 10t 13b/!3b 6g 9x* 12t/3s 9p 13b*/?3a 6b 9x* 12a/3r 7v 12m',
    '3l 7x 10m 14g/~5.2 4 3.8 4.2 3.5 3.2 3.8 4/3v 8b 10r*/~5.1 2 3 4 4.8 4 3.1 4/3s 9m 13t',
    '3v 7t 9x 11b 13c/+105 3a 6g 9x* 12t/=3T 6b 9X* 12t/+106 3t 5b* 8x 10g 13t/3r 7s 13x',
    '3r 7v 12x 14b/~5 4 4 3.3 4.6 3.6 3 4.5/?3b 5x 8a* 10b 13x/o3b 5t 8b 10b* 13t/!3x 5g 8b 10a 13t',
    '3s 9t 12m/@4.9 2 4.7 3.2 4.3 3 4 5/=3T 6b 8X* 10a 13T/~4.9 3 3.1 4 4.6 3.4 4.7 3.5/+106 3b 5t 8g 10b 13x'
  ];
  const bands=[
    ['Easy',1,15,'#66ffda'],['Normal',16,30,'#6bdbff'],['Hard',31,50,'#ffc35b'],
    ['Expert',51,70,'#ff8c6b'],['Insane',71,90,'#ff79c8'],['Impossible',91,100,'#ff4f73']
  ].map(([name,start,end,color],tier)=>({name,start,end,color,tier}));
  // Final chapter scores. Each character selects the next phrase.
  const finals=['l^o=r~+v@','@m+^o~r=!','?@o=r^+~s','s=~^rm@o+','r+@!so~^=',
    'o~^+@=r!sl','m+~o^=@sr+','r@=+?~o^!s','~o+@^r=s+!','s^o!@=r?~+'];
  function climb(i){
    if(i<30)return lessons[i].split('/');
    const chapter=Math.floor(i/10),rand=random(1894+7919*i),pick=a=>a[Math.floor(rand()*a.length)];
    const total=chapter<4?5:chapter<6?6:chapter===6?7:chapter<9?8:finals[i-90].length;
    const sequences=['l!m^ov@r=?~+s','s=^r?@m+lv~!o','@ro~^?l+msv=!','v?=o~+^rms@!l','^s+r@o=~l!vm?','r~o=+@^!smv?l'];
    const list=sequences[chapter-3];
    const patterns=[
      [[3,5,8,10,13],[3,6,8,11,13]],
      [[3,5,7,10,12],[3,5,7,9,11,13]],
      [[3,5,7,9,11,13],[3,5,6.5,9,11,13]],
      [[3,4.5,6,8,10,12.5],[3,5,6.5,8,10,11.5,13]],
      [[3,4.5,6,8,10,11.5,13],[3,5,6.5,8,9.5,11,13]],
      [[3,4.5,6,7.5,9,10.5,12,13.5],[2.5,4,5.5,7.5,9,10.5,12.5]],
      [[2.5,4,5.5,7,8.5,10,11.5,13],[2,3.5,5,7,8.5,10,11.5,13]]
    ];
    const motifs={
      l:['2l 6b 8l 12t','3x 5l 9g 11l','3l 7m 10l 14b'],
      m:['3m 6b 8x 10m 13t','3x 5m 8g 10m 13x','3m 6r 10t 12m'],
      v:['2b 5v 10m 13t','2m 5v 11r','3r 7v 12x 14b'],
      s:['2s 8t 10r 13.5x','3p 6s 12b 14x','2s 8s'],
      r:['3r 6.5b 8.5r 12m','3x 5r 8.5p 12r','2r 5.5r 9l 13x']
    };
    const tight={
      l:['2l 5.5x 7l 10.5b 12t 13.5g','2x 3.5l 7t 8.5l 12t 13.5x'],
      m:['2m 4.5t 6x 7.5g 9m 11.5t 13b','2b 3.5m 6x 7.5m 10t 11.5x 13g'],
      v:['2v 6t 7.5x 9m 11.5g 13t','2t 3.5x 5v 9t 10.5g 12x 13.5t'],
      s:['2s 7.5t 9x 10.5t 12g 13.5b','2t 3.5g 5s 10.5t 12x 13.5t'],
      r:['2r 5b 6.5r 9.5x 11r 14b','2b 3.5r 6.5g 8r 11x 12.5t 14b']
    };
    return Array.from({length:total},(_,n)=>{
      const star=n===1||n===Math.floor(total/2)||n===total-1;
      let mode=chapter===9?finals[i-90][n]:list[(i*7+n*5)%list.length];
      if(chapter>=6&&n===0&&'smvrl'.includes(mode))mode=pick('^=+o');
      if(mode==='~'||mode==='@'){
        const path=Array.from({length:6},(_,j)=>pick((j+i)%2?[2.55,3.2,3.6,4]:[4,4.55,5.1]));
        return mode+[(4.85-(i-30)*.032).toFixed(2),star?Math.floor(rand()*6):-1,...path].join(' ');
      }
      let notes,prefix='';
      if(motifs[mode]){
        notes=pick((chapter>=7?tight:motifs)[mode]).split(' ');
      }else{
        prefix=mode==='+'?'+'+(103+chapter)+' ':mode;
        notes=pick(patterns[chapter-3]).map((beat,j)=>{
          const types=mode==='o'?'bt':mode==='?'?'bax':mode==='='||mode==='^'?'abxtt':chapter>=7?'tgxtb':'bcxtg';
          const ch=pick(types);
          return beat+(mode==='='&&(j+n)%2?ch.toUpperCase():ch);
        });
      }
      if(star)notes[Math.floor(rand()*notes.length)]+='*';
      return prefix+notes.join(' ');
    });
  }
  const legacy=levels.splice(0);
  for(const old of legacy){
    const i=old.i,band=bands.find(b=>i<b.end);
    const bpm=84+i+Math.floor(i/15);
    const lines=climb(i);
    const l=district(old.name,bpm,lines.length*16,band.name,old.root,old.chords,old.melody,lines);
    l.band=band;l.chapter=Math.floor(i/10);l.assist=Math.max(0,(30-i)/30);
    levels.push(l);
  }
  // Hints coincide with the first appearance of a mechanic.
  const tips={
    1:[[0,'Tap to jump'],[2.6,'Tap at the mint arrows'],[15,'One tap per arrow']],
    2:[[15.5,'Clear two spikes in one jump']],
    3:[[5,'Jump across the gap']],4:[[5,'Land on top of blocks']],
    6:[[5,'Gold pads bounce you / Let go']],7:[[4,'Jump over the saw']],
    8:[[20,'Jump again from the ledge']],9:[[4,'Land on the moving lift']],
    11:[[4,'Jump from gold for a secret']],12:[[20,'Tap up the steps']],
    13:[[5,'Tap again inside pink rings']],14:[[5,'One jump clears all three']]
  };
  for(const [n,hints] of Object.entries(tips))for(const [b,msg] of hints)levels[n-1].hints.push({b,msg});

  function editor(data){
    if(!data||(data.difficulty!==undefined&&!['Easy','Normal','Hard','Expert'].includes(data.difficulty))||typeof data.color!=='string'||typeof data.name!=='string'||!/^[a-zA-Z0-9 -]{1,18}$/.test(data.name)||!Number.isInteger(data.bpm)||data.bpm<80||data.bpm>180||!Number.isInteger(data.theme)||data.theme<0||data.theme>=25||typeof data.cells!=='string'||!/^[.abtxgrlpmv]{16}$/.test(data.cells)||!/^#[0-9a-f]{6}$/i.test(data.color))throw Error('Invalid course');
    const l=district(data.name,data.bpm,68,data.difficulty||'Custom',45,[0,-5,3,-2],[12,19,15,10,17,14,7,12],({leap,orb,ledge,pad,checkpoint,gem,bonus})=>{
      [...data.cells].forEach((k,j)=>{
        const t=3+4*j;
        if(j&&j%4===0)checkpoint(t-2);
        const prize=[3,7,13].includes(j)?2:1;
        if(k==='.')gem(t,.5,prize===2);
        else if(k==='v')bonus(t,prize);
        else if(k==='r')orb(t,prize);
        else if(k==='l')ledge(t,prize);
        else if(k==='p')pad(t,prize);
        else leap(t,({a:1,b:2,t:3,x:'saw',g:'pit',m:'lift'})[k],prize);
      });
    });
    l.i=data.theme;l.tint=data.color;l.custom=true;return l;
  }
  function endless(round,seed){
    const l=synth('Endless '+round,Math.min(180,95+round*6),sequence(seed+round*7919,5,Math.min(8,round-1),round%10),round,'Endless');
    l.i=(round*17)%100;return l;
  }
  for(const l of [...legacy,...levels]){
    l.chapter=Math.floor(l.i/10);
    if(l.i%5!==4)continue;
    const number=(l.i+1)/5,start=l.beats;
    const pattern=[
      'JDJJJ','JJDJJD','DJJJDJ','JDJDJJJ','JJDJJDJ',
      'JDDJJDJ','DJDJJJD','JJJDDJJ','DDJJDJJ','JDJJDJDJ',
      'DJJDJDJJ','JDDJDJJJ','JJDJJDDJ','DDJJJDJJ','JJDDJDJJJ',
      'DJJJDJJDJ','JDJJDDJJJ','JDJDJJDJJ','JJJDJDJDJ','DJJDJJJDDJJ'
    ][number-1];
    const hits=[...pattern].map((type,j)=>{
      const interval=l.band?(number<=3?3:number<=6?2.5:number<=10?2.25:number<=14?2:number<=18?1.75:1.5):(number<7?2.5:number<14?2:1.75);
      const tap=start+3+j*interval;
      if(type==='J')l.cues.push(tap);
      const hit={type:'pulse',b:tap+.66,w:1.16,h:1.16,y:type==='J'?.79:2.29,high:type==='D'};
      l.objects.push(hit);return hit;
    });
    l.checkpoints.push(start);l.beats=Math.ceil(hits.at(-1).b+3);
    l.boss={number,start,hits,name:bosses[number-1]};
    l.hints.push({b:start,msg:'Jump red / Stay low for violet'});
  }
  // The timing guide uses the same score as collision detection.
  function signals(l){
    const marks=l.cues.map(b=>({b,kind:'tap'}));
    for(const o of l.objects){
      if(o.type==='orb')marks.push({b:o.b,kind:'ring'});
      if(o.type==='pad')marks.push({b:o.b,kind:'pad'});
      if(o.type==='pulse'&&o.high)marks.push({b:o.b-.66,kind:'low'});
    }
    l.signals=marks.sort((a,b)=>a.b-b.b);
    l.targets=l.signals.filter(o=>o.kind==='tap'||o.kind==='ring');
    return l;
  }
  [...levels,...legacy].forEach(signals);
  function playable(save,i){
    return i>=0&&i<levels.length&&(i<save.unlocked||i%5===0||[6,11,16,21].includes(i)||save.best[i-1]===100||save.best[i]===100);
  }
  window.Campaign={legacy,bands,editor:d=>signals(editor(d)),endless:(r,seed)=>signals(endless(r,seed)),chapters,playable,totalStars:levels.length*3,
    stars:save=>save.stars.reduce((n,v)=>n+[0,1,1,2,1,2,2,3][v],0)};
  window.LUMALineLevels=levels;
  window.LumaDistance=DIST;
})();
