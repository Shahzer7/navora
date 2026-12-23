import records from './knowledge.json' with {type:'json'};
const normalize=text=>text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const aliases={'Massachusetts Institute of Technology':['mit'],'California Institute of Technology':['caltech'],'New York University':['nyu'],'University of California-Los Angeles':['ucla'],'University of California-Berkeley':['uc berkeley'],'University of Pennsylvania':['upenn'],'University of Chicago':['uchicago'],'Columbia University in the City of New York':['columbia'],'Claremont McKenna College':['cmc']};
const index=records.map(r=>({record:r,names:[normalize(r.name),normalize(r.name).replace(/\s+(college|university)$/,''),...(aliases[r.name]||[])].filter(n=>n.length>2)}));
export function referenceUrls(reference){
 const urls=reference.split('\n').filter(Boolean).flatMap(line=>{
  const r=JSON.parse(line);
  return [r.dates?.source,r.funding?.source,r.aid?.source,r.english?.url,...(r.documents?.source_urls||[]),...(r.sources||[]).map(([,url])=>url),r.website];
 });
 return [...new Set(urls.filter(url=>typeof url==='string'&&url.startsWith('https://')))].slice(0,3);
}
export function referenceFor(messages){
 const users=messages.filter(m=>m.role==='user');
 const query=users.map(m=>normalize(m.content)).reverse();
 const matches=[];
 for(const text of query){
  for(const item of index)if(!matches.includes(item.record)&&item.names.some(n=>(' '+text+' ').includes(' '+n+' ')))matches.push(item.record);
  if(matches.length)break; // Most recent named schools take priority in follow-ups.
 }
 const topic=users.at(-1)?.content||'';
 return matches.slice(0,2).map(r=>{
  const facts={name:r.name,type:r.type,verification:r.verification,checked:r.checked,cycle:r.cycle,cycle_evidence:r.cycle_evidence,notes:r.notes,website:r.website,sources:r.sources?.filter(([label])=>!/mascot|brand|logo/i.test(label))};
  if(/deadline|\bed\b|\bea\b|ed1|ed2|ea1|ea2|decision|round|apply|application|when/i.test(topic))facts.dates=r.dates;
  if(/fund|aid|scholar|afford|cost|budget|contribution/i.test(topic)){facts.funding=r.funding;facts.aid=r.aid}
  if(/english|toefl|ielts|duolingo|waiver/i.test(topic))facts.english=r.english;
  if(/document|transcript|recommend|require|checklist/i.test(topic))facts.documents=r.documents;
  if(!facts.dates&&!facts.funding&&!facts.english&&!facts.documents){facts.dates=r.dates;facts.funding=r.funding}
  return JSON.stringify(facts);
 }).join('\n');
}
