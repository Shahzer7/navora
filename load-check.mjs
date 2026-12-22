// Loopback-only static asset benchmark. No requests to hosting or authentication services.
import http from 'node:http';
import {gzipSync} from 'node:zlib';
import {readFileSync} from 'node:fs';
const assets=['index.html','app.mjs','styles.css','colleges.json','universities.json','universities.mjs','booboo-chat.mjs'];
const cache=new Map(assets.map(f=>['/'+f,gzipSync(readFileSync(f))]));
const server=http.createServer((req,res)=>{
 const data=cache.get(req.url);
 if(!data){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Encoding':'gzip','Content-Length':data.length});res.end(data);
});
await new Promise(done=>server.listen(0,'127.0.0.1',2048,done));
let completed=0;
function download(file,agent){
 return new Promise((resolve,reject)=>{
  http.get({host:'127.0.0.1',port:server.address().port,path:'/'+file,agent},res=>{
   let n=0;
   res.on('data',chunk=>n+=chunk.length).on('error',reject).on('end',()=>{
    if(res.statusCode!==200||n!==cache.get('/'+file).length)return reject(Error(file));
    completed++;resolve();
   });
  }).on('error',reject).setTimeout(20000,function(){this.destroy(Error('timeout'))});
 });
}
const sessions=await Promise.allSettled(Array.from({length:1000},async()=>{
 const start=performance.now(),agent=new http.Agent({keepAlive:true,maxSockets:1});
 try{for(const file of assets)await download(file,agent);return performance.now()-start}
 finally{agent.destroy()}
}));
server.close();
const times=sessions.filter(s=>s.status==='fulfilled').map(s=>s.value).sort((a,b)=>a-b);
console.log({sessions:times.length,completed,p95ms:Math.round(times[Math.ceil(.95*times.length)-1])});
if(times.length!==1000){console.error(sessions.find(s=>s.reason).reason);process.exitCode=1}
