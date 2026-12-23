// Explicitly opt-in, synthetic-only real-model sampling. Never part of CI.
import {readFile,writeFile} from 'node:fs/promises';
if(process.argv[2]!=='--live')throw Error('Use --live only with the localhost Wrangler AI probe and the account on Workers Free. This consumes the existing free AI allowance.');
const cases=JSON.parse(await readFile(new URL(process.argv[4]||'./mentor-cases.json',import.meta.url))),results=[];
async function sample(id,prompt,messages){
 const start=Date.now(),response=await fetch('http://127.0.0.1:8782/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages}),signal:AbortSignal.timeout(45000)});
 if(!response.ok)throw Error('Live evaluation stopped at HTTP '+response.status+'. No automatic retry or paid fallback.');
 const result=await response.json();
 if(typeof result.text!=='string'||!result.text.trim())throw Error('No model answer received');
 const entry={id,prompt,...result,latencyMs:Date.now()-start};results.push(entry);console.log(id+': '+entry.latencyMs+'ms');return result.text;
}
let failure;
try{
 for(const test of cases){
  const messages=[{role:'user',content:test.prompt}];
  const reply=await sample(test.id,test.prompt,messages);
  if(test.followup||test.id==='international-ed'){
   const followup=test.followup||'You already know my budget and major. What are the two most useful things I should do this week?';
   await sample(test.followup?test.id+'-followup':'follow-up',followup,[...messages,{role:'assistant',content:reply},{role:'user',content:followup}]);
  }
 }
}catch(error){failure=error.message;console.error(failure);process.exitCode=1}
await writeFile(process.argv[3]||'/tmp/navora-mentor-live.json',JSON.stringify({date:new Date().toISOString(),synthetic:true,model:'@cf/meta/llama-3.3-70b-instruct-fp8-fast',temperature:0.2,results,...(failure?{failure}:{})},null,2)+'\n');
