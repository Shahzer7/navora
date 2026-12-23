import {discover,recommendationIntent,aliases} from './recommend.mjs';
import records from './knowledge.json' with {type:'json'};
const normalize=text=>text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const index=records.map(r=>({record:r,names:[normalize(r.name),normalize(r.name).replace(/\s+(college|university)$/,''),...(aliases[r.name]||[])].filter(n=>n.length>2)}));
function roundFacts(dates){
 if(!dates)return undefined;
 const names={'ED I':'Early Decision I','ED II':'Early Decision II','EA I':'Early Action I','EA II':'Early Action II',REA:'Restrictive Early Action',RD:'Regular decision','RD / rolling':'Regular decision / rolling'};
 const pairs=Array.isArray(dates.rounds)?dates.rounds.map((name,i)=>[name,dates.values?.[i]]):Object.entries(dates).filter(([name])=>name!=='source');
 return {applicant_type:'first-year',source:dates.source,rounds:pairs.map(([round,value])=>({round:round+' ('+(names[round]||round)+')',status:value==='—'?'not_offered':!value||/not listed|not verified|unverified/i.test(value)?'unverified':'recorded',application_deadline:value==='—'||!value?null:value}))};
}
export function referenceUrls(reference){
 const groups=reference.split('\n').filter(Boolean).map(line=>{
  const r=JSON.parse(line);
  return [...new Set([r.dates?.source,r.funding?.source,r.aid?.source,r.english?.url,r.programs?.source,r.academic?.sat?.source_url,...(r.documents?.source_urls||[]),...(r.sources||[]).map(([,url])=>url),r.website].filter(url=>typeof url==='string'&&url.startsWith('https://')))];
 });
 // Each compared school gets a primary source before one school's secondary links.
 const urls=[];
 for(let i=0;i<Math.max(0,...groups.map(g=>g.length));i++)for(const group of groups)if(group[i]&&!urls.includes(group[i]))urls.push(group[i]);
 return urls.slice(0,4);
}
export function referenceFor(messages,discovery=discover(messages)){
 const users=messages.filter(m=>m.role==='user');
 const query=users.map(m=>normalize(m.content)).reverse();
 const latest=users.at(-1)?.content||'';
 const matches=[];
 for(const text of query){
  for(const item of index)if(!matches.includes(item.record)&&item.names.some(n=>(' '+text+' ').includes(' '+n+' ')))matches.push(item.record);
  if(matches.length)break; // Most recent named schools take priority in follow-ups.
 }
 const topic=latest;
 const useDiscovery=!!discovery&&!discovery.criteria.explicit_choices.length&&(recommendationIntent(latest)||!matches.length);
 const selected=useDiscovery?discovery.candidates:matches;
 return selected.slice(0,2).map(r=>{
  const facts={name:r.name,type:r.type,verification:r.verification,checked:r.checked,cycle:r.cycle,cycle_evidence:r.cycle_evidence,notes:r.notes,website:r.website,sources:r.sources?.filter(([label])=>!/mascot|brand|logo/i.test(label))};
  if(/deadline|\bed\b|\bea\b|ed1|ed2|ea1|ea2|decision|round|apply|application|when/i.test(topic))facts.dates=roundFacts(r.dates);
  if(useDiscovery||/fund|aid|scholar|afford|cost|budget|contribution/i.test(topic)){facts.funding=r.funding;if(!useDiscovery||/CDS|average/i.test(topic))facts.aid=r.aid}
  if(/english|toefl|ielts|duolingo|waiver/i.test(topic)){
   facts.english=r.english;
   const stated=[...users.map(m=>m.content).join('\n').matchAll(/\bIELTS(?:\s+(?:score|is|of))*\s*[:=]?\s*(\d+(?:\.\d+)?)/gi)].at(-1);
   const minimum=r.english?.policy==='Minimum scores'&&/^\d+(?:\.\d+)?$/.test(r.english.ielts)?Number(r.english.ielts):null;
   if(stated&&Number(stated[1])>=0&&Number(stated[1])<=9&&minimum>0&&minimum<=9)facts.english_score_check={test:'IELTS',student_score:Number(stated[1]),recorded_minimum:minimum,comparison:Number(stated[1])<minimum?'below_minimum':'meets_recorded_score_only',waiver_eligibility:'not_determined; confirm applicability with the college'};
  }
  if(!useDiscovery&&/document|transcript|recommend|require|checklist/i.test(topic))facts.documents=r.documents;
  if(useDiscovery||/major|program|study|physics|computer science|engineering/i.test(topic))facts.programs=r.programs;
  if(useDiscovery){facts.operating_status=r.operating_status;facts.match={major:discovery.criteria.major,program_evidence:'Transcribed major; catalog may be partial',round:discovery.criteria.round,net_cost_for_student:'unknown',individual_award:'unknown',eligibility:'not established'};}
  if(/sat|gpa|score|academic|chance/i.test(topic))facts.academic=r.academic;
  if(!facts.dates&&!facts.funding&&!facts.english&&!facts.documents){facts.dates=roundFacts(r.dates);facts.funding=r.funding}
  return JSON.stringify(facts);
 }).join('\n');
}
