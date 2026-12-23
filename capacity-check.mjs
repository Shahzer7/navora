// Local-only HTTP virtual users and mocked Worker pressure. Never targets a hosted service.
import assert from 'node:assert/strict';
import {createServer,request,Agent} from 'node:http';
import {readFile,writeFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {performance} from 'node:perf_hooks';
import {handle} from './cloudflare/worker.mjs';

const users=1000,rounds=2;
// Representative cold browsing session: entry, styles/modules, fonts, records and two profiles.
// These are HTTP sessions, not 1,000 JavaScript-rendering browsers or signed-in accounts.
const paths=['index.html','styles.css','neutral.css','booboo.css','logos.css','tulip.css',
 'app.mjs','catalog.mjs','universities.mjs','university-tracker.mjs','booboo-chat.mjs',
 'navora-body.ttf','navora-body-semibold.ttf','colleges.json','universities.json',
 'booboo-avatar.webp','booboo-sleeping.webp','universities/186131/index.html','colleges/pomona-college/index.html'];
const root=existsSync(new URL('dist/index.html',import.meta.url))?new URL('dist/',import.meta.url):new URL('./',import.meta.url);
const files=new Map(await Promise.all(paths.map(async path=>[path,gzipSync(await readFile(new URL(path,root)))])));
let received=0,bytes=0,active=0,peak=0;
const server=createServer((req,res)=>{
 const body=files.get(req.url.slice(1));if(!body){res.writeHead(404).end();return}
 received++;bytes+=body.length;res.writeHead(200,{'Content-Encoding':'gzip','Content-Length':body.length});res.end(body);
});
server.listen(0,'127.0.0.1');await new Promise(resolve=>server.once('listening',resolve));
const port=server.address().port,agent=new Agent({keepAlive:true,maxSockets:users,maxFreeSockets:users});
const samples=[],sessions=[],statuses={};
function get(path){
 const start=performance.now();active++;peak=Math.max(peak,active);
 return new Promise((resolve,reject)=>{
  const req=request({host:'127.0.0.1',port,path:'/'+path,agent,timeout:15000},res=>{
   let size=0;res.on('data',chunk=>size+=chunk.length);res.on('end',()=>{
    active--;samples.push(performance.now()-start);statuses[res.statusCode]=(statuses[res.statusCode]||0)+1;
    try{assert.equal(res.statusCode,200);assert.equal(size,files.get(path).length);resolve()}catch(e){reject(e)}
   });res.on('error',reject);
  });req.on('timeout',()=>req.destroy(Error('Local load-test timeout')));req.on('error',reject);req.end();
 });
}
let http;
try{
 const start=performance.now();
 // All 1,000 virtual sessions start together; each fetches its assets sequentially, twice.
 await Promise.all(Array.from({length:users},async()=>{const start=performance.now();for(let round=0;round<rounds;round++)for(const path of paths)await get(path);sessions.push(performance.now()-start)}));
 const duration=performance.now()-start;
 const quantile=(values,q)=>values.toSorted((a,b)=>a-b)[Math.ceil(values.length*q)-1];
 assert.equal(received,users*rounds*paths.length);assert.equal(peak,users);
 http={virtualUsers:users,rounds,pathsPerRound:paths.length,requests:received,peakInFlightClientRequests:peak,statuses,
  durationMs:Math.round(duration),requestsPerSecond:Math.round(received/(duration/1000)),gzipMiB:Number((bytes/1024**2).toFixed(2)),
  requestP50Ms:Math.round(quantile(samples,.5)),requestP95Ms:Math.round(quantile(samples,.95)),requestP99Ms:Math.round(quantile(samples,.99)),sessionP95Ms:Math.round(quantile(sessions,.95))};
}finally{agent.destroy();await new Promise(resolve=>server.close(resolve))}

// Simulate a single location's configured admission gate. Auth, provider and rate-limit bindings
// are test doubles: this measures rejection behavior, NOT Google's/Cloudflare's capacity.
let admitted=0,inferenceCalls=0;
const env={ENABLED:'true',USER_LIMIT:{limit:async()=>({success:true})},SITE_LIMIT:{limit:async()=>({success:++admitted<=20})},
 AI:{run:async()=>{inferenceCalls++;await new Promise(r=>setTimeout(r,10));return {response:'Compare total cost with confirmed aid before committing.'}}}};
const body=JSON.stringify({consent:true,messages:[{role:'user',content:'Help me plan my application.'}]});
const start=performance.now();
const responses=await Promise.all(Array.from({length:users},(_,i)=>handle(new Request('https://local.invalid/chat',{
 method:'POST',headers:{Origin:'https://shahzer7.github.io',Authorization:'Bearer synthetic.'+i,'Content-Type':'application/json'},body
}),env,async token=>'student-'+token)));
const worker={requests:users,statuses:{},inferenceCalls,durationMs:Math.round(performance.now()-start),bindings:'mocked; single-location 20-request gate'};
for(const res of responses){worker.statuses[res.status]=(worker.statuses[res.status]||0)+1;assert.equal(res.headers.get('Cache-Control'),'no-store');if(res.status===429)assert.equal(res.headers.get('Retry-After'),'60')}
assert.deepEqual(worker.statuses,{200:20,429:980});assert.equal(inferenceCalls,20);
const report={test:'local-only-capacity',node:process.version,date:new Date().toISOString(),http,worker,
 limits:['In-memory local HTTP fixture, gzip prepared before timing; not the GitHub Pages CDN.',
 'HTTP virtual users do not execute JavaScript. Browser interaction is checked separately.',
 'No production load, authentication traffic, Firestore operations or live inference. No paid services.',
 'A 1,000-user production guarantee cannot be inferred. 1,000 concurrent AI requests are deliberately not supported.']};
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
