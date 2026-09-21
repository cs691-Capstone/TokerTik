import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import { MongoClient, ObjectId } from 'mongodb';

const port = Number(process.env.PORT || 3000);
const origin = `http://127.0.0.1:${port}`;
const client = new MongoClient(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017', { serverSelectionTimeoutMS: 5000 });
await client.connect();
const db = client.db(process.env.MONGODB_DB || 'tokertik_local_feed');
await Promise.all([
  db.collection('users').createIndex({ usernameKey: 1 }, { unique: true }),
  db.collection('votes').createIndex({ userId: 1, postId: 1 }, { unique: true }),
  db.collection('sessions').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
  db.collection('posts').createIndex({ createdAt: -1 }),
  db.collection('comments').createIndex({ postId: 1, createdAt: 1 }),
  db.collection('reports').createIndex({ userId: 1, postId: 1 }, { unique: true }),
]);
const samples = [
  ['City council votes to add bike lanes on five more streets','ridewell','citynews.org',3,412,86,''],
  ["What's a small habit that made your week less stressful?",'quietmornings','Discussion',5,298,142,"I started prepping lunch the night before and it’s changed my whole week. Curious what works for other people."],
  ['Open-source tool that shows which apps share your location','devnull_','github.com',7,187,39,''],
  ['Local library now lends out telescopes for free','stargazer22','libraryjournal.com',9,121,27,''],
  ['Best free resources for learning SQL?','newtodata','Discussion',2/3,64,8,'Taking a databases class this semester and want some extra practice outside of the textbook.'],
  ['What are you making this weekend?','weekendmaker','Discussion',12,48,12,'A small project counts. Share what you’re working on, or something you’d like to try.'],
  ['The case for repairing things we already own','fixitfirst','Discussion',18,35,6,'What’s something you repaired instead of replacing?'],
  ['Your favorite quiet place to read','papertrail','Discussion',21,24,4,'Libraries, parks, a good chair by a window. Where do you go to get through a few chapters?'],
];
for (const [i, s] of samples.entries()) {
  await db.collection('posts').updateOne({ seedKey: `reference-${i}` }, { $setOnInsert: {
    title:s[0],author:s[1],domain:s[2],createdAt:new Date(Date.now()-s[3]*3600000),baseScore:s[4],baseComments:s[5],body:s[6],url:'',sample:true
  } }, { upsert: true });
}
const hash = s => createHash('sha256').update(s).digest('hex');
const json = (res,status,value) => {res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(value));};
const fail = (status,message) => { const e=new Error(message);e.status=status;throw e; };
const id = value => { if(!/^[a-f\d]{24}$/i.test(value||''))fail(400,'Invalid post.');return new ObjectId(value); };
function field(value,label,min,max) { if(typeof value!=='string'||value.trim().length<min||value.trim().length>max)fail(400,`${label} must be ${min}–${max} characters.`);return value.trim(); }
async function body(req) {
  let text='';for await(const chunk of req){text+=chunk;if(Buffer.byteLength(text)>20000)fail(413,'This request is too large.');}
  try{return JSON.parse(text||'{}');}catch{fail(400,'Invalid request.');}
}
async function userFor(req) {
  const token=(req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith('tokertik_session='))?.slice(17);
  if(!token)return null;
  const session=await db.collection('sessions').findOne({_id:hash(token),expiresAt:{$gt:new Date()}});
  return session ? db.collection('users').findOne({_id:session.userId}) : null;
}
const publicUser=u=>u?{username:u.username}:null;
async function session(res,user) {
  const token=randomBytes(32).toString('hex');
  await db.collection('sessions').insertOne({_id:hash(token),userId:user._id,expiresAt:new Date(Date.now()+604800000)});
  res.setHeader('Set-Cookie',`tokertik_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=604800`);
}
const attempts = new Map();
async function enrich(posts,user) {
  const ids=posts.map(p=>p._id);
  const [votes,counts,mine]=await Promise.all([
    db.collection('votes').aggregate([{$match:{postId:{$in:ids}}},{$group:{_id:'$postId',total:{$sum:'$value'}}}]).toArray(),
    db.collection('comments').aggregate([{$match:{postId:{$in:ids}}},{$group:{_id:'$postId',total:{$sum:1}}}]).toArray(),
    user?db.collection('votes').find({postId:{$in:ids},userId:user._id}).toArray():[]
  ]);
  return posts.map(p=>({...p,score:p.baseScore+(votes.find(v=>v._id.equals(p._id))?.total||0),commentCount:p.baseComments+(counts.find(v=>v._id.equals(p._id))?.total||0),myVote:mine.find(v=>v.postId.equals(p._id))?.value||0}));
}
const staticFiles={'/':['index.html','text/html'],'/styles.css':['styles.css','text/css'],'/app.js':['app.js','text/javascript'],'/favicon.svg':['favicon.svg','image/svg+xml']};
const server=http.createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','same-origin');
  res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; base-uri 'self'; frame-ancestors 'none'; form-action 'self'");
  try {
    if(![`127.0.0.1:${port}`,`localhost:${port}`].includes(req.headers.host))fail(403,'Use the local Tokertik address.');
    const url=new URL(req.url,origin), path=url.pathname;
    if(!path.startsWith('/api/')) {
      if(req.method!=='GET'||!staticFiles[path])fail(404,'Page not found.');
      const [name,type]=staticFiles[path];const data=await readFile(join(fileURLToPath(new URL('./public/',import.meta.url)),name));
      res.writeHead(200,{'Content-Type':`${type}; charset=utf-8`});return res.end(data);
    }
    if(req.method!=='GET'&&![origin,`http://localhost:${port}`].includes(req.headers.origin))fail(403,'Please submit from the Tokertik page.');
    const user=await userFor(req);
    if(path==='/api/health'&&req.method==='GET'){await db.command({ping:1});return json(res,200,{ok:true,app:'tokertik',database:db.databaseName});}
    if(path==='/api/me'&&req.method==='GET')return json(res,200,{user:publicUser(user)});
    if(['/api/signup','/api/login'].includes(path)&&req.method==='POST') {
      const key=req.socket.remoteAddress;const old=attempts.get(key);const a=old&&old.until>Date.now()?old:{count:0,until:Date.now()+60000};attempts.set(key,a);if(++a.count>15)fail(429,'Please wait a minute before trying again.');
      const data=await body(req),username=field(data.username,'Username',3,24),password=field(data.password,'Password',8,128);
      if(!/^[a-zA-Z0-9_]+$/.test(username))fail(400,'Use letters, numbers, or underscores in your username.');
      let account=await db.collection('users').findOne({usernameKey:username.toLowerCase()});
      if(path==='/api/signup') {
        if(account)fail(409,'That username is already taken.');
        const salt=randomBytes(16).toString('hex');
        account={_id:new ObjectId(),username,usernameKey:username.toLowerCase(),salt,passwordHash:scryptSync(password,salt,64).toString('hex'),createdAt:new Date()};
        await db.collection('users').insertOne(account);
      } else {
        const actual=scryptSync(password,account?.salt||'invalid-account',64);
        if(!account||!timingSafeEqual(actual,Buffer.from(account.passwordHash,'hex')))fail(401,'Username or password is incorrect.');
      }
      await session(res,account);return json(res,200,{user:publicUser(account)});
    }
    if(path==='/api/logout'&&req.method==='POST') {
      const token=(req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith('tokertik_session='))?.slice(17);
      if(token)await db.collection('sessions').deleteOne({_id:hash(token)});
      res.setHeader('Set-Cookie','tokertik_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');return json(res,200,{ok:true});
    }
    if(path==='/api/posts'&&req.method==='GET') {
      const q=(url.searchParams.get('q')||'').slice(0,150),sort=url.searchParams.get('sort')||'trending';
      let posts=await enrich(await db.collection('posts').find().sort({createdAt:-1}).limit(1000).toArray(),user);
      if(q)posts=posts.filter(p=>`${p.title} ${p.body} ${p.author} ${p.domain}`.toLowerCase().includes(q.toLowerCase()));
      if(sort==='week')posts=posts.filter(p=>Date.now()-new Date(p.createdAt)<604800000);
      const rank=p=>p.score*Math.pow(2,-Math.max(0,(Date.now()-new Date(p.createdAt))/3600000)/24);
      posts.sort((a,b)=>sort==='latest'?new Date(b.createdAt)-new Date(a.createdAt):sort==='week'?b.score-a.score:rank(b)-rank(a));
      const offset=Math.max(0,Number(url.searchParams.get('offset'))||0);
      return json(res,200,{posts:posts.slice(offset,offset+5),hasMore:offset+5<posts.length,total:posts.length});
    }
    if(path==='/api/posts'&&req.method==='POST') {
      if(!user)fail(401,'Log in to share a post.');const data=await body(req);
      const title=field(data.title,'Title',5,180),text=typeof data.body==='string'?data.body.trim():'';if(text.length>5000)fail(400,'Keep your post under 5,000 characters.');
      let link='',domain='Discussion';if(data.url){try{const u=new URL(data.url);if(!['http:','https:'].includes(u.protocol))throw Error();link=u.href;domain=u.hostname.replace(/^www\./,'');}catch{fail(400,'Enter a valid http or https link.');}}
      const post={title,body:text,url:link,domain,author:user.username,userId:user._id,baseScore:0,baseComments:0,createdAt:new Date(),sample:false};
      const result=await db.collection('posts').insertOne(post);return json(res,201,{id:result.insertedId});
    }
    const match=path.match(/^\/api\/posts\/([a-f\d]{24})(?:\/(vote|comments|report))?$/i);
    if(match) {
      const postId=id(match[1]),action=match[2],post=await db.collection('posts').findOne({_id:postId});if(!post)fail(404,'Post not found.');
      if(!action&&req.method==='GET')return json(res,200,{post:(await enrich([post],user))[0]});
      if(action==='comments'&&req.method==='GET')return json(res,200,{comments:await db.collection('comments').find({postId},{projection:{author:1,body:1,createdAt:1}}).sort({createdAt:1}).limit(200).toArray()});
      if(req.method!=='POST')fail(405,'Method not allowed.');
      if(!user)fail(401,'Log in to join the conversation.');const data=await body(req);
      if(action==='vote') {
        if(![-1,0,1].includes(data.value))fail(400,'Invalid vote.');
        await db.collection('votes').updateOne({userId:user._id,postId},{$set:{value:data.value}},{upsert:true});
        return json(res,200,{post:(await enrich([post],user))[0]});
      }
      if(action==='comments'){await db.collection('comments').insertOne({postId,userId:user._id,author:user.username,body:field(data.body,'Comment',1,2000),createdAt:new Date()});return json(res,201,{ok:true});}
      if(action==='report'){await db.collection('reports').updateOne({postId,userId:user._id},{$set:{reason:field(data.reason,'Reason',3,500),createdAt:new Date()}},{upsert:true});return json(res,201,{ok:true});}
    }
    fail(404,'Not found.');
  }catch(e){if(!e.status)console.error(e);json(res,e.status||500,{error:e.status?e.message:'Something went wrong. Please try again.'});}
});
server.listen(port,'127.0.0.1',()=>console.log(`Tokertik ready: ${origin} | MongoDB: ${db.databaseName}`));
async function stop(){server.close();await client.close();process.exit(0);}process.on('SIGINT',stop);process.on('SIGTERM',stop);
