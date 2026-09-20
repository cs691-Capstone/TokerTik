import { spawn } from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {dirname,join,resolve} from 'node:path';
import {mkdir,readdir,access,writeFile} from 'node:fs/promises';
import {openSync,closeSync} from 'node:fs';
import {MongoClient} from 'mongodb';
const root=dirname(fileURLToPath(import.meta.url));
const port=Number(process.env.PORT||3000),database=process.env.MONGODB_DB||'tokertik_local_feed';
const uri=process.env.MONGODB_URI||'mongodb://127.0.0.1:27017';
const address=`http://127.0.0.1:${port}`;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function exists(path){try{await access(path);return true;}catch{return false;}}
async function health(){try{const r=await fetch(address+'/api/health',{signal:AbortSignal.timeout(1200)});const d=await r.json();if(!d.ok||d.database!==database)return false;if(d.app==='tokertik')return true;if(d.app)return false;const page=await fetch(address+'/',{signal:AbortSignal.timeout(1200)});return (await page.text()).includes('<title>tokertik — One feed, the same for everyone.</title>');}catch{return false;}}
async function mongoReady(){const c=new MongoClient(uri,{serverSelectionTimeoutMS:1000});try{await c.connect();await c.db(database).command({ping:1});return true;}catch{return false;}finally{await c.close();}}
async function findMongo(){
  if(process.env.MONGOD_PATH&&await exists(process.env.MONGOD_PATH))return process.env.MONGOD_PATH;
  for(const prefix of [process.env.ProgramW6432,process.env.ProgramFiles,'C:\\Program Files'].filter(Boolean)){
    const base=join(prefix,'MongoDB','Server');let versions;try{versions=await readdir(base);}catch{continue;}
    versions.sort((a,b)=>b.localeCompare(a,undefined,{numeric:true}));
    for(const version of versions){const path=join(base,version,'bin','mongod.exe');if(await exists(path))return path;}
  }
  for(const entry of (process.env.PATH||'').split(';')){const path=join(entry,'mongod.exe');if(await exists(path))return path;}
  return null;
}
async function launch(exe,args,log){
  const fd=openSync(join(root,'.local',log),'a');
  try{const child=spawn(exe,args,{cwd:root,env:process.env,detached:true,windowsHide:true,stdio:['ignore',fd,fd]});await new Promise((ok,no)=>{child.once('spawn',ok);child.once('error',no);});child.unref();return child.pid;}finally{closeSync(fd);}
}
async function main(){
  await mkdir(join(root,'.local'),{recursive:true});
  if(await health()){console.log(`Tokertik is already ready at ${address}`);return;}
  console.log('Checking MongoDB...');
  if(!await mongoReady()){
    if(process.env.MONGODB_URI)throw Error('Cannot reach MONGODB_URI. Start your MongoDB server or check the connection string.');
    const exe=await findMongo();
    if(!exe)throw Error('MongoDB Community Server was not found. Compass alone is not the server. Install Community Server, start it, and try again. For a custom install, set MONGOD_PATH to your mongod.exe.');
    const data=join(root,'.local','mongo-data');await mkdir(data,{recursive:true});
    console.log('Starting your installed MongoDB server with project-local data...');
    await launch(exe,['--dbpath',data,'--bind_ip','127.0.0.1','--port','27017','--logpath',join(root,'.local','mongod.log'),'--logappend'],'mongo-startup.log');
    for(let n=0;n<20&&!await mongoReady();n++)await wait(500);
    if(!await mongoReady())throw Error('MongoDB could not start. See .local/mongod.log and .local/mongo-startup.log.');
  }
  console.log('Starting the website...');
  const pid=await launch(process.execPath,[join(root,'server.mjs')],'server.log');
  await writeFile(join(root,'.local','server.pid'),String(pid));
  for(let n=0;n<30;n++){if(await health()){console.log(`Ready! Open ${address}`);return;}await wait(500);}
  throw Error(`The website could not start. Check .local/server.log. If port ${port} is busy, set PORT to another number.`);
}
await main().catch(e=>{console.error('\n'+e.message);process.exitCode=1;});
