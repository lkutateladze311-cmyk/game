/* Optional private community host. Node 24+, no npm packages required. */
const {createServer}=require('node:http');
const {readFileSync,mkdirSync}=require('node:fs');
const {resolve,extname}=require('node:path');
const {homedir}=require('node:os');
const {DatabaseSync}=require('node:sqlite');
const {randomBytes,createHash}=require('node:crypto');
global.window=global;
require('./levels.js');
const host=process.env.HOST||'127.0.0.1',port=Number(process.env.PORT||8787);
const dir=process.env.LUMA_DATA||resolve(homedir(),'.lumaline');
mkdirSync(dir,{recursive:true,mode:0o700});
const db=new DatabaseSync(resolve(dir,'community.sqlite'));
db.exec(`
CREATE TABLE IF NOT EXISTS player(name TEXT PRIMARY KEY COLLATE NOCASE,secret TEXT UNIQUE,save TEXT,score INTEGER);
CREATE TABLE IF NOT EXISTS course(id INTEGER PRIMARY KEY,name TEXT,body TEXT);
CREATE TABLE IF NOT EXISTS rating(id INTEGER REFERENCES course(id) ON DELETE CASCADE,name TEXT,stars INTEGER,PRIMARY KEY(id,name));
CREATE TABLE IF NOT EXISTS friend(name TEXT,other TEXT,PRIMARY KEY(name,other));
CREATE TABLE IF NOT EXISTS inbox(name TEXT,other TEXT,stage INTEGER,PRIMARY KEY(name,other));`);
const get=(q,...p)=>db.prepare(q).get(...p),run=(q,...p)=>db.prepare(q).run(...p),all=(q,...p)=>db.prepare(q).all(...p);
const hash=k=>createHash('sha256').update(k).digest('hex');
function check(ok,msg='Invalid request'){if(!ok)throw Object.assign(Error(msg),{public:true});}
function handle(op,p,key){
  if(op==='register'){
    check(typeof p.name==='string'&&/^[A-Za-z][A-Za-z0-9_]{2,15}$/.test(p.name),'Use 3 to 16 letters, numbers or underscores. Start with a letter.');
    check(!get('SELECT name FROM player WHERE name=?',p.name),'Name already taken.');
    const token=randomBytes(32).toString('hex');
    run('INSERT INTO player(name,secret) VALUES(?,?)',p.name,hash(token));return {key:token};
  }
  const user=get('SELECT name,save FROM player WHERE secret=?',hash(key));
  check(user,'Invalid account key.');const name=user.name;
  switch(op){
    case 'status':return {name,board:all('SELECT name,score FROM player WHERE score IS NOT NULL ORDER BY score DESC,name LIMIT 100'),
      friends:all('SELECT other AS name FROM friend WHERE name=?',name),
      inbox:all('SELECT other AS name,stage FROM inbox WHERE name=?',name),
      stages:all('SELECT c.id,c.name,c.body,avg(r.stars) AS avg FROM course c LEFT JOIN rating r ON c.id=r.id GROUP BY c.id ORDER BY c.id DESC LIMIT 100').map(({body,...info})=>({...info,level:JSON.parse(body)}))};
    case 'save':check(p.save?.best?.length===100&&p.save.stars?.length===100);run('UPDATE player SET save=? WHERE name=?',JSON.stringify(p.save),name);break;
    case 'restore':check(user.save,'Save a backup first.');return {save:JSON.parse(user.save)};
    case 'rank':check(Number.isInteger(p.score)&&p.score>=0&&p.score<=300);run('UPDATE player SET score=? WHERE name=?',p.score,name);break;
    case 'share':{
      try{Campaign.editor(p.level);}catch{check(false,'Invalid stage.');}
      const {name:title,bpm,cells,theme,color,difficulty}=p.level;
      check(get('SELECT count(*) AS n FROM course WHERE name=?',name).n<10,'Remove a shared stage first.');
      run('INSERT INTO course(name,body) VALUES(?,?)',name,JSON.stringify({name:title,bpm,cells,theme,color,difficulty}));break;
    }
    case 'unshare':run('DELETE FROM course WHERE id=? AND name=?',p.id,name);break;
    case 'rate':{
      const target=get('SELECT name FROM course WHERE id=?',p.id);
      check(target&&target.name!==name&&Number.isInteger(p.stars)&&p.stars>=1&&p.stars<=5);
      run('INSERT OR REPLACE INTO rating VALUES(?,?,?)',p.id,name,p.stars);break;
    }
    case 'follow':case 'challenge':case 'remove':case 'dismiss':{
      const other=get('SELECT name FROM player WHERE name=?',p.name)?.name;
      check(other&&other!==name,'Choose another registered player.');
      if(op==='follow')run('INSERT OR IGNORE INTO friend VALUES(?,?)',name,other);
      if(op==='remove')run('DELETE FROM friend WHERE name=? AND other=?',name,other);
      if(op==='dismiss')run('DELETE FROM inbox WHERE name=? AND other=?',name,other);
      if(op==='challenge'){
        check(Number.isInteger(p.stage)&&p.stage>=0&&p.stage<100);
        check(get('SELECT 1 FROM friend WHERE name=? AND other=?',other,name),'That player needs to add you first.');
        run('INSERT OR REPLACE INTO inbox VALUES(?,?,?)',other,name,p.stage);
      }break;
    }
    default:check(false);
  }
  return {ok:true};
}
const files=new Set('index.html style.css art.js scenery.js levels.js audio.js physics.js scene.js menu.js arcade.js community.js script.js icon.svg icon192.png icon512.png manifest.webmanifest sw.js LumaLine-Cover.webp'.split(' '));
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.webmanifest':'application/manifest+json'};
const limits=new Map();setInterval(()=>limits.clear(),60000).unref();
const app=createServer(async(req,res)=>{
  const path=req.url.split('?')[0].slice(1)||'index.html';
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Cache-Control','no-cache');
  if(req.method==='GET'&&files.has(path)){
    try{const bytes=readFileSync(resolve(__dirname,path));res.setHeader('Content-Type',types[extname(path)]);res.end(bytes);}
    catch{res.writeHead(404);res.end();}return;
  }
  res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');
  try{
    check(req.method==='POST'&&path.startsWith('api/')&&req.headers['content-type']==='application/json');
    const origin=process.env.LUMA_ORIGIN||'http://'+host+':'+port;
    check(!req.headers.origin||req.headers.origin===origin,'Open the address printed by the server.');
    const ip=req.socket.remoteAddress;
    const n=(limits.get(ip)||0)+1;limits.set(ip,n);check(n<=120,'Please wait a minute.');
    let raw='';req.setEncoding('utf8');for await(const part of req){raw+=part;check(raw.length<=60000);}
    res.end(JSON.stringify(handle(path.slice(4),JSON.parse(raw),(req.headers.authorization||'').replace(/^Bearer /,''))));
  }catch(e){res.statusCode=400;res.end(JSON.stringify({error:e.public?e.message:'Invalid request.'}));}
});
app.listen(port,host,()=>console.log('LUMA//LINE at http://'+host+':'+port+'  ·  Ctrl+C to stop'));
