import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
const directory=existsSync(new URL('./dist/index.html',import.meta.url))?'./dist/':'./';
const {selectColleges,validateCatalog,offered,fundingGap,aidMismatch}=await import(new URL(directory+'catalog.mjs',import.meta.url));
const data=JSON.parse(await readFile(new URL(directory+'colleges.json',import.meta.url),'utf8'));
const colleges=validateCatalog(data);
const empty={query:'',round:'',merit:'',rank:'',review:false,shortlist:false};
assert.equal(selectColleges(colleges,empty,new Set()).length,200);
assert.equal(selectColleges(colleges,{...empty,query:'Berea'},new Set())[0].rank,65);
assert.equal(selectColleges(colleges,{...empty,rank:'25'},new Set()).length,25);
assert.deepEqual(selectColleges(colleges,{...empty,shortlist:true},new Set([1,65])).map(c=>c.rank),[1,65]);
assert.equal(selectColleges(colleges,{...empty,query:'no-college-matches-this'},new Set()).length,0);
assert.equal(selectColleges(colleges,{...empty,review:true},new Set()).length,137);
assert.ok(selectColleges(colleges,{...empty,round:'ed_ii'},new Set()).every(c=>offered(c.ed_ii)));
assert.ok(!offered('Not verified')&&!offered('Not applicable')&&!offered('—'));
assert.deepEqual(selectColleges(colleges,{...empty,shortlist:true},new Set([100])).map(c=>c.rank),[100]);
assert.equal(selectColleges(colleges,{...empty,rank:'75'},new Set()).length,75);
assert.throws(()=>validateCatalog({colleges:[]}));
assert.throws(()=>validateCatalog({...data,colleges:colleges.map((c,i)=>i?c:{...c,deadline_source:'javascript:alert(1)'})}));
assert.equal(selectColleges(colleges,{...empty,query:"Saint John's"},new Set())[0].rank,89);
assert.throws(()=>validateCatalog({...data,colleges:colleges.map((c,i)=>i?c:{...c,verification_status:undefined})}));
assert.throws(()=>validateCatalog({...data,colleges:colleges.map((c,i)=>i?c:{...c,additional_official_sources:'invalid'})}));
assert.throws(()=>validateCatalog({...data,colleges:colleges.map((c,i)=>i?c:{...c,id:colleges[1].id})}));
assert.throws(()=>validateCatalog({...data,colleges:colleges.map((c,i)=>i?c:{...c,additional_official_sources:['javascript:alert(1)']})}));
const fallback=await readFile(new URL(directory+'directory.html',import.meta.url),'utf8');
assert.equal((fallback.match(/<article id=/g)||[]).length,200);
for(const name of ['index.html','styles.css','app.mjs','catalog.mjs','colleges.json'])assert.ok((await readFile(new URL(directory+name,import.meta.url))).length);
console.log('Passed: 200 records, filtering, ranking, shortlist, empty states, review notes and source validation.');

const reviewed=colleges.filter(c=>c.source_review);
assert.equal(reviewed.length,41);
assert.equal(reviewed.filter(c=>c.source_review.outcome==='current_cycle_supported').length,6);
assert.equal(colleges.find(c=>c.rank===78).regular_or_other,'May 12 (international materials)');
assert.equal(colleges.find(c=>c.rank===78).ea_ii,'Not verified');
assert.equal(colleges.find(c=>c.rank===83).regular_or_other,'Mar 1 (international)');
assert.equal(colleges.find(c=>c.rank===47).ed_ii,'Not verified');
assert.equal(colleges.find(c=>c.rank===94).regular_or_other,'Not verified');
assert.throws(()=>validateCatalog({...data,colleges:colleges.map(c=>c.rank!==3?c:{...c,source_review:{...c.source_review,sources:['javascript:alert(1)']}})}));
assert.throws(()=>validateCatalog({...data,metadata:{...data.metadata,follow_up_review:{...data.metadata.follow_up_review,remaining_review_count:0}}}));
console.log('Passed: 41 follow-up reviews, evidence totals, international deadline corrections and unresolved-source safeguards.');

assert.equal(colleges.filter(c=>c.source_review?.checked_date==='2026-12-15').length,38);
assert.deepEqual(data.metadata.latest_review.resolved_ranks,[32,77,86]);
assert.equal(colleges.find(c=>c.rank===100).ed_ii,'Not verified');
assert.equal(colleges.find(c=>c.rank===3).source_review.outcome,'conflict_remains');
assert.equal(colleges.find(c=>c.rank===20).source_review.outcome,'conflict_remains');
assert.throws(()=>validateCatalog({...data,metadata:{...data.metadata,latest_review:{...data.metadata.latest_review,resolved_ranks:[32,32,86]}}}));
assert.ok(fallback.includes('https://www.transy.edu/1780/2026/10/thinking-about-transy-heres-what-to-know-before-oct-31/'));
console.log('Passed: December 15 evidence, retained source conflicts, international ED II caveat and fallback source parity.');

assert.equal(selectColleges(colleges,{...empty,shortlist:true},new Set([200])).map(c=>c.rank)[0],200);
assert.equal(selectColleges(colleges,{...empty,cds:true},new Set()).length,72);
assert.equal(selectColleges(colleges,{...empty,query:'Knox'},new Set())[0].ea_ii,'Dec 1');
assert.equal(colleges.find(c=>c.rank===128).regular_or_other,'Jan 15; then rolling');
assert.equal(colleges.find(c=>c.rank===104).ea_ii,'Dec 1');
assert.equal(colleges.find(c=>c.rank===161).ea_i,'Nov 1');
assert.equal(colleges.find(c=>c.rank===169).regular_or_other,'Not applicable — closure announced');
assert.equal(colleges.find(c=>c.rank===200).cds.average_institutional_aid_usd,null);
assert.equal(colleges[0].cds.aid_year,'2025–26');
assert.equal(colleges[0].cds.sat.cohort,'Fall 2026');
assert.equal(usdCount(),47);
function usdCount(){return colleges.filter(c=>c.cds.average_institutional_aid_usd!==null).length;}
assert.equal(fundingGap(100000,20000,5000),75000);
assert.equal(fundingGap(50000,60000),0);
assert.throws(()=>fundingGap(0,1000));
assert.throws(()=>fundingGap(100000,-1));
assert.throws(()=>fundingGap(100000,Infinity));
assert.throws(()=>fundingGap(100000,''));
assert.equal(aidMismatch(colleges[0].cds),false);
assert.equal(aidMismatch(colleges.find(c=>c.rank===8).cds),true);
assert.throws(()=>validateCatalog({...data,colleges:colleges.map((c,i)=>i?c:{...c,cds:{...c.cds,source_url:'javascript:alert(1)'}})}));
assert.throws(()=>validateCatalog({...data,colleges:colleges.map((c,i)=>i?c:{...c,cds:{...c.cds,sat:{...c.cds.sat,composite:{p25:1550,p50:1500,p75:1560}}}})}));
assert.throws(()=>validateCatalog({...data,colleges:colleges.map((c,i)=>i?c:{...c,cds:{...c.cds,aid_year:null}})}));
console.log('Passed: 200-listing expansion, SAT cohort boundaries, missing-data states, application/notification distinctions and funding arithmetic.');

assert.equal(colleges.find(c=>c.rank===15).cds.sat.submission_percent,null);
assert.equal(colleges.find(c=>c.rank===19).cds.average_institutional_aid_usd,84952);
assert.ok(colleges.find(c=>c.rank===12).ed_ii.includes("conflict"));
assert.ok(colleges.find(c=>c.rank===19).documents.financial[0].includes("Canadian"));

assert.equal(colleges.find(c=>c.rank===10).cds.sat.page,4);

const {cleanApplications,applicationRounds}=await import(new URL(directory+'catalog.mjs',import.meta.url));
assert.equal(selectColleges(colleges,{...empty,city:'Lewiston'},new Set())[0].rank,19);
assert.equal(selectColleges(colleges,{...empty,query:'Walla Walla'},new Set())[0].rank,36);
assert.equal(selectColleges(colleges,{...empty,city:'pending'},new Set()).length,200-data.metadata.interface_review.location_count);
assert.ok(!offered('Not applicable — closure announced'));
assert.ok(!selectColleges(colleges,{...empty,round:'regular_or_other'},new Set()).some(c=>c.rank===169));
const applicationId=colleges[0].id;
const restored=cleanApplications({[applicationId]:{stage:'Submitted',round:'regular_or_other',due:'2027-01-01',notes:'Essay ready'},unknown:{stage:'Accepted'}},new Set([applicationId]));
assert.deepEqual(Object.keys(restored),[applicationId]);
assert.equal(restored[applicationId].notes,'Essay ready');
assert.equal(cleanApplications({[applicationId]:{stage:'invalid',round:'unknown',due:'2027-99-99',notes:'x'.repeat(700)}},new Set([applicationId]))[applicationId].due,'');
assert.equal(cleanApplications({[applicationId]:{due:'2027-02-30'}},new Set([applicationId]))[applicationId].due,'');
assert.equal(cleanApplications([],new Set([applicationId]))[applicationId],undefined);
for(const c of colleges) for(const key of Object.keys(c.decision_dates)) assert.ok(Object.hasOwn(applicationRounds,key));
assert.equal(colleges.find(c=>c.rank===19).decision_dates.ed_ii.date,'By February 6');
assert.equal(colleges.find(c=>c.rank===19).ed_ii,'Jan 10');
const index=await readFile(new URL(directory+'index.html',import.meta.url),'utf8');
assert.ok(!/\bdownload(?:>|\s|=)/i.test(index));
assert.ok(!/\bdownload(?:>|\s|=)/i.test(fallback));
console.log('Passed: verified city filtering, closure exclusion, safe tracker restoration, decision/application separation and no download controls.');

assert.equal(colleges[10].cds.sat.composite.p50,1500);
for(const c of colleges)for(const url of Object.values(c.resources))assert.equal(new URL(url).protocol,'https:');

assert.equal(colleges[40].cds.sat.composite.p25,1352.5);
assert.equal(aidMismatch(colleges[65].cds),true);

const marks=(await Promise.all(['marks.css','marks2.css'].map(file=>readFile(new URL(directory+file,import.meta.url),'utf8')))).join('');
for(const c of colleges) assert.ok(marks.includes('.campus-mark.'+c.id+'{background-image:url(data:image/png;base64,'),c.id);

assert.equal(colleges.filter(c=>Object.keys(c.decision_dates).length).length,data.metadata.interface_review.decision_calendar_count);
assert.equal(colleges.find(c=>c.rank===156).regular_or_other,'Jun 1 (international, fall 2027)');
assert.match(colleges.find(c=>c.rank===85).regular_or_other,/conflict/);
assert.equal(colleges.find(c=>c.rank===86).cds.aid_year,'2024–25');
assert.equal(colleges.find(c=>c.rank===120).decision_dates.ea_ii.date,'By end of February');

const englishProfiles=colleges.filter(c=>c.english);
assert.equal(englishProfiles.length,data.metadata.english_profiles);
for(const {english:e} of englishProfiles){
  assert.equal(new URL(e.url).protocol,'https:');
  for(const value of [e.toefl,e.ielts,e.duolingo,e.policy,e.checked])assert.ok(value?.trim());
}
assert.equal(colleges.find(c=>c.rank===79).english.duolingo,'Not accepted');
assert.equal(colleges.find(c=>c.rank===5).english.policy,'Optional testing');
assert.equal(colleges.find(c=>c.rank===1).english.toefl,'5/6 or 100/120');

assert.equal(englishProfiles.filter(c=>c.english.waiver).length,data.metadata.english_waiver_notes);
for(const c of colleges){
  const e=c.english||c.english_review;
  assert.ok(e.checked && e.url);
  for(const url of [e.url,e.waiver_url,e.additional_url].filter(Boolean))assert.equal(new URL(url).protocol,'https:');
}
assert.equal(colleges.find(c=>c.rank===106).english.duolingo,'Unverified');
assert.equal(colleges.find(c=>c.rank===188).english.duolingo,'105');
assert.match(colleges.find(c=>c.rank===143).english.note,/catalog/);
assert.match(colleges.find(c=>c.rank===183).english.waiver,/Historical/);

const pendingEnglish=colleges.filter(c=>(c.english||c.english_review).current_policy_unconfirmed);
assert.deepEqual(pendingEnglish.map(c=>c.rank),[35,183,186,189,194]);
for(const c of pendingEnglish)for(const test of ['toefl','ielts','duolingo']){
  assert.equal(c.english?.[test]??'Unverified','Unverified');
}
for(const rank of [13,30])assert.equal(colleges.find(c=>c.rank===rank).english.policy,'Optional testing');
const medgar=colleges.find(c=>c.rank===164).english;
assert.deepEqual([medgar.toefl,medgar.ielts,medgar.duolingo],['3.5/6 or 52/120','5.5','80']);
assert.equal(colleges.find(c=>c.rank===163).english.policy,'Competitive benchmark');
const {programs}=await import(new URL(directory+'majors.mjs',import.meta.url));
for(const [id,record] of Object.entries(programs)){
  assert.ok(colleges.some(c=>c.id===id));
  assert.equal(new URL(record.source).protocol,'https:');
}
const finder=extra=>selectColleges(colleges,{...empty,...extra},new Set());
assert.deepEqual(finder({major:'Computer Science',region:'California',rank:'2'}).map(c=>c.id),['harvey-mudd-college','pomona-college']);
assert.equal(finder({major:'Unknown field'}).length,0);
assert.ok(finder({aidFloor:'60000'}).length>0);
assert.ok(finder({aidFloor:'60000'}).every(c=>c.cds.average_institutional_aid_usd>=60000));
const {comparisons}=await import(new URL(directory+'profile.mjs',import.meta.url));
const matched=p=>colleges.filter(c=>comparisons(c,p).every(r=>r.meets===true));
assert.equal(matched({gpa:4}).length,37);
assert.equal(matched({sat:1600}).length,68);
assert.equal(matched({need:0}).length,47);
assert.equal(matched({gpa:0}).length,0);
assert.equal(matched({sat:400}).length,0);
assert.equal(matched({need:999999}).length,0);
assert.equal(matched({}).length,200);
for(const c of colleges)for(const r of comparisons(c,{gpa:3,sat:1200,need:20000}))if(r.value)assert.ok(r.url?.startsWith('https://'));
assert.equal(Object.keys(programs).length,200);
for(const c of colleges){
 const record=programs[c.id];
 assert.ok(record, c.college);
 assert.equal(record.majors.length===0,c.operating_status.startsWith('Closure'),c.id);
 assert.equal(record.majors.length,new Set(record.majors).size,c.id);
 for(const [subject,url] of Object.entries(record.links||{})){
  assert.ok(record.majors.includes(subject));
  assert.equal(new URL(url).protocol,'https:');
 }
 for(const subject of record.majors)assert.ok(finder({major:subject}).includes(c));
}
assert.ok(!finder({major:'Computer Science'}).some(c=>c.id==='claremont-mckenna-college'));
assert.deepEqual(finder({major:'Human Ecology'}).map(c=>c.id),['college-of-the-atlantic']);
for(const [id,field] of [['berea-college','Neuroscience'],['centenary-college-of-louisiana','Computer Science'],['albright-college','Political Science']]){
 assert.ok(!programs[id].majors.includes(field));
}
assert.equal(data.metadata.cds_research.gpa_figures_count,colleges.filter(c=>c.cds.gpa).length);
assert.equal(colleges[27].cds.gpa.average,3.58);
assert.equal(colleges[27].cds.aid_basis,'Estimated');
assert.equal(colleges[62].cds.sat.composite.p50,null);
assert.equal(colleges[20].cds.average_institutional_aid_usd,84407);
assert.equal(comparisons(colleges[106],{gpa:3.56})[0].meets,true);
assert.ok(finder({major:'Statistics'}).some(c=>c.id==='middlebury-college'));
assert.ok(!finder({major:'Correlate Sequences'}).length);
assert.equal(colleges[19].cds.gpa.cohort,'Fall 2024');
assert.match(comparisons(colleges[19],{gpa:3.85})[0].value,/Fall 2024/);
assert.ok(!programs['colgate-university'].majors.includes('Architecture'));
assert.ok(programs['colgate-university'].majors.includes('Applied Mathematics'));
assert.ok(!programs['centenary-college-of-louisiana'].majors.includes('Computer Science'));
for(const p of Object.values(programs))for(const m of p.majors)assert.ok(m.trim()===m && m.length>1 && !/[|{}]|Crawled:|not offered after/.test(m),m);
assert.equal(colleges[21].cds.sat.composite.p50,null);
assert.equal(colleges[21].cds.sat.cohort,'Fall 2019');
assert.equal(colleges[20].cds.aid_year,'2023–24');
assert.ok(aidMismatch(colleges[20].cds));
assert.ok(colleges[20].cds.additional_h6.url.startsWith('https://'));
assert.equal(colleges[99].cds.average_institutional_aid_usd,47203.98);
assert.ok(!programs['hillsdale-college'].majors.includes('Computer Science'));
assert.ok(!programs['pitzer-college'].majors.includes('Portuguese'));
assert.ok(programs['carleton-college'].majors.length===33);
assert.ok(Object.values(programs).every(p=>p.majors.length!==1||['integrated','individualized'].includes(p.structure)));

const {evidence,applicationTasks}=await import(new URL(directory+'catalog.mjs',import.meta.url));
assert.ok(finder({query:'CS Pomona'}).some(c=>c.rank===2));
assert.ok(finder({query:'Saint Olaf'}).some(c=>c.college==='St. Olaf College'));
assert.ok(finder({query:'Illinois Wheaton'}).every(c=>!c.college.includes('Massachusetts')));
assert.equal(finder({order:'aid'}).at(-1).cds.average_institutional_aid_usd,null);
assert.equal(finder({order:'sat'}).at(-1).cds.sat.composite.p25,null);
assert.deepEqual(comparisons(colleges[0],{ielts:7,det:130}).map(m=>m.meets),[false,true]);
assert.equal(comparisons({cds:colleges[0].cds,english:{policy:'Recommended scores',ielts:'7'}},{ielts:8})[0].meets,null);
assert.deepEqual(cleanApplications({x:{tasks:['bogus',applicationTasks[0]]}},new Set(['x'])).x.tasks,[applicationTasks[0]]);
for(let i=0;i<8;i++){
 const shard=await readFile(new URL(directory+'logos-'+i+'.css',import.meta.url),'utf8');
 assert.ok(shard.length<300000);
 for(const c of colleges.slice(i*25,i*25+25)){
  assert.ok(shard.includes('.campus-mark.'+c.id+'{background-image:url("marks/'+c.id+'.webp")'));
  assert.equal(evidence(c).length,3);
 }
}
console.log('Passed: logo batches, search aliases, sorting, source evidence, English comparisons and checklist validation.');
const combinedLogos=await readFile(new URL(directory+'logos.css',import.meta.url),'utf8');
assert.equal(combinedLogos,(await Promise.all(Array.from({length:8},(_,i)=>readFile(new URL(directory+'logos-'+i+'.css',import.meta.url),'utf8')))).join(''),'Combined logo stylesheet must include every batch');
for(const c of colleges){
 const profilePage=await readFile(new URL(directory+'colleges/'+c.id+'/index.html',import.meta.url),'utf8');
 assert.ok(profilePage.includes('?college='+c.id+'"'));
 assert.ok(profilePage.includes('<h1>')&&profilePage.includes('Official admissions')&&profilePage.includes(c.checked_date));
 assert.ok(!profilePage.includes('href="undefined"'));
}
console.log('Passed: all 200 standalone college profiles.');
assert.equal(finder({complete:true}).length,17);
assert.ok(finder({complete:true}).every(c=>evidence(c).every(m=>m.known)));

// Detect accidental credential commits without printing matching content or personal data.
if(process.env.GITHUB_ACTIONS==='true' && process.env.GITHUB_REPOSITORY?.toLowerCase()==='shahzer7/navora' && process.env.GITHUB_EVENT_NAME==='push'){
 const {execFileSync}=await import('node:child_process');
 const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:64*1024*1024});
 if(git('rev-parse','--is-shallow-repository').trim()==='true')git('fetch','--quiet','--unshallow','origin');
 const pattern=/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|gh[pousr]_[a-z0-9]{36}|github_pat_[a-z0-9_]{40,}|ya29\.[\w-]{20,}|GOCSPX-[\w-]{20,}|["'](?:private_key|client_secret|refresh_token)["']\s*:\s*["'][^"']{8,}|[\w.+-]+@(?:gmail|hotmail|outlook|yahoo)\.com\b/i;
 const history=git('log','--all','--format=','-G','BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----|gh[pousr]_[a-zA-Z0-9]{36}|github_pat_[a-zA-Z0-9_]{40,}|ya29[.][a-zA-Z0-9_-]{20,}|GOCSPX-[a-zA-Z0-9_-]{20,}|AKIA[0-9A-Z]{16}|[[:alnum:]._%+-]+@(gmail|hotmail|outlook|yahoo)[.]com|"(private_key|client_secret|refresh_token)"[[:space:]]*:', '--name-only');
 const current=git('ls-files','-z').split('\0').filter(Boolean);
 const hits=[];
 for(const file of current){
   const body=await readFile(file,'utf8');
   if(pattern.test(body)||/\bAKIA[0-9A-Z]{16}\b/.test(body)||(/AIza[\w-]{35}/.test(body)&&file!=='firebase-config.mjs'))hits.push(file);
 }
 const authors=git('log','--all','--format=%ae %ce').trim().split('\n');
 const mail=/@(gmail|outlook|hotmail|yahoo)\.com\b/i;
 console.log('Commits with personal author/committer domain:',authors.filter(line=>mail.test(line)).length,'latest:',mail.test(authors[0]),'email in messages:',mail.test(git('log','--all','--format=%B')));
 console.log('Privacy scan:',current.length,'files,',git('rev-list','--count','--all').trim(),'commits. Current flags:',hits.length,'history flags:',!!history.trim(),'personal email in metadata:',authors.some(line=>mail.test(line)));
 assert.equal(hits.length,0,'Possible credential or personal email in tracked files');
}

const {answer}=await import(new URL(directory+'booboo.mjs',import.meta.url));
const chatContext={colleges,ready:true,profile:{sat:1440},saved:new Set([2]),applications:{[colleges[1].id]:{notes:'DO NOT INCLUDE',due:'2027-01-04'}}};
for(const c of colleges){
 const result=answer(c.college+' deadlines',chatContext,{});
 assert.equal(result[0].text,c.college+' · '+c.target_entry_term);
 assert.ok(result.length>=2);
}
const chatMemory={};
answer('Pomona deadlines',chatContext,chatMemory);
assert.ok(answer('What about IELTS?',chatContext,chatMemory)[1].text.includes(colleges[1].english.ielts+' as its minimum IELTS score'));
const taskResult=JSON.stringify(answer('What should I do next?',chatContext,{}));
assert.match(taskResult,/2027-01-04/);
assert.doesNotMatch(taskResult,/DO NOT INCLUDE/);
assert.match(answer('Find colleges for my major',{...chatContext,major:'Biology'},{} )[0].text,/Biology/);
assert.match(answer('Find colleges for CS',chatContext,{} )[0].text,/Computer Science/);
console.log('Passed Booboo college lookup, follow-ups, matching and tracker privacy.');
const scoreMemory={};
answer('I have a 1450 SAT and GPA of 3.8',chatContext,scoreMemory);
assert.match(answer('Find colleges for Biology',chatContext,scoreMemory)[0].text,/SAT 1450, GPA 3.8/);
assert.match(answer('Find colleges with financial aid',chatContext,{})[0].text,/reported international aid/);
assert.match(answer('What is ED2?',chatContext,{})[0].text,/binding/);

const personalChat={...chatContext,profile:{ielts:7.5}};
assert.match(answer('Pomona IELTS',personalChat,{})[1].text,/Your 7.5 meets that minimum/);
const recommendation=answer('Davidson IELTS',personalChat,{})[1].text;
assert.match(recommendation,/recommended/);
assert.doesNotMatch(recommendation,/meets that minimum/);
assert.doesNotMatch(answer('Pomona scholarships',personalChat,{})[1].text,/CDS index|H6|not separately transcribed/);
assert.doesNotMatch(answer('Pomona ED2 deadline',personalChat,{})[1].text,/EA I|Regular decision/);
assert.equal(answer('Brainstorm essay ideas',personalChat,chatMemory)[0].urls.length,0);
for(const [question,keys] of [['best college for EA',['ea_i','ea_ii']],['best colleges for EA2',['ea_ii']],['best colleges for early decision II',['ed_ii']]]){
 const choices=answer(question,chatContext,{}).slice(1);
 assert.ok(choices.length);
 for(const choice of choices){
  const c=colleges.find(c=>choice.text.startsWith(c.college+'\n'));
  assert.ok(keys.some(key=>offered(c[key])&&choice.text.includes(c[key])));
  assert.ok(choice.urls.includes(c.deadline_source));
 }
}

const universities=JSON.parse((await import('node:fs')).readFileSync(new URL(directory+'universities.json',import.meta.url)));
assert.equal(new Set(universities.map(u=>u.UNITID)).size,200);
assert.equal(universities.length,200);
const linked=universities.filter(u=>u.grid);
assert.equal(linked.length,177);
assert.equal(new Set(linked.map(u=>u.member)).size,linked.length);
for(const [index,u] of universities.entries()){
 assert.ok(+u.ADM_RATE>=0&&+u.ADM_RATE<=1);
 assert.ok(+u.C150_4>=0&&+u.C150_4<=1);
 if(index)assert.ok(+universities[index-1].C150_4>=+u.C150_4);
 for(const k of ['SATMT','SATVR']){
  const scores=[25,50,75].map(n=>u[k+n]).filter(v=>v!=='NA').map(Number);
  assert.ok(scores.every((v,i)=>v>=200&&v<=800&&(!i||v>=scores[i-1])));
 }
 if(u.grid){
  assert.equal(u.grid.length,11);
  for(const date of u.grid.slice(0,6))assert.match(date,/^(?:Rolling|\d{1,2}\/\d{1,2}\/202[67])?$/);
 }
}
console.log('Passed 200 university records and 177 Common App grid checks.');

const {readFileSync:readUniversityFile}=await import('node:fs');
for(const u of universities){
 const getFile=path=>readUniversityFile(new URL(directory+'universities/'+path,import.meta.url),'utf8');
 const record=JSON.parse(getFile(u.UNITID+'/sources.json'));
 assert.equal(record.id,u.UNITID);
 assert.equal(record.name,u.INSTNM);
 assert.equal(record.state,u.STABBR);
 assert.ok(getFile(u.STABBR+'/index.html').includes('../'+u.UNITID+'/'));
 const page=getFile(u.UNITID+'/index.html');
 assert.ok(page.includes(record.application));
 for(const [,url] of record.sources)assert.equal(new URL(url).protocol,'https:');
 assert.ok(record.timing||!record.application.startsWith('Confirm'));
}
console.log('Passed 200 university profiles, source records and state links.');

const universityModule=await import(new URL(directory+'universities.mjs',import.meta.url));
const originalFetch=globalThis.fetch;
try{
 globalThis.fetch=async()=>({ok:true,json:async()=>universities});
 const thread={};
 const ask=async q=>(await universityModule.universityReply(q,thread))?.text||'';
 assert.match(await ask('Cornell University international acceptance rate'),/664 of 18,566/);
 assert.match(await ask('How much aid on average?'),/88,263/);
 assert.match(await ask('What about its mascot?'),/Touchdown/);
 assert.match(await ask('Dartmouth College financial aid'),/87,562/);
 assert.match(await ask('What about its international acceptance rate?'),/unverified/);
 assert.match(await ask('Yale University mascot'),/Handsome Dan/);
 assert.match(await ask('MIT English tests'),/TOEFL/);
}finally{globalThis.fetch=originalFetch}
for(const u of universities){
 const id=u.UNITID;
 assert.ok(universityModule.marks.has(id),'University logo missing from the asset index: '+u.INSTNM);
 assert.ok(readUniversityFile(new URL(directory+'marks/'+id+'.webp',import.meta.url)).length);
}
for(const c of colleges)assert.ok(readUniversityFile(new URL(directory+'marks/'+c.id+'.webp',import.meta.url)).length);
console.log('Passed Booboo follow-ups, unknown data handling and campus icon checks.');

for(const u of universities){
 const evidence=JSON.parse(readUniversityFile(new URL(directory+'universities/'+u.UNITID+'/sources.json',import.meta.url)));
 if(evidence.averageAid){
  assert.ok(evidence.sources.some(([label])=>label==='CDS H6'),u.INSTNM);
  assert.match(evidence.averageAid,/\d{4}–\d{4} CDS H6/);
 }
 const counts=evidence.internationalAdmission?.match(/([\d.]+)% \(([\d,]+) of ([\d,]+)/);
 if(counts){
  const [,reported,n,d]=counts;
  assert.equal((100*Number(n.replaceAll(',',''))/Number(d.replaceAll(',',''))).toFixed(2),reported,u.INSTNM);
  assert.ok(evidence.sources.some(([label])=>label==='CDS C1'),u.INSTNM);
 }
}
console.log('Passed international admission arithmetic and CDS source checks.');

assert.equal(universityModule.fundingEligible(universities.find(u=>u.UNITID==='211440')),false);
assert.equal(universityModule.fundingEligible(universities.find(u=>u.UNITID==='214777')),false);
assert.equal(universityModule.fundingEligible(universities.find(u=>u.UNITID==='186131')),true);
for(const id of ['127060','131469','162928','167358','215062'])assert.equal(universityModule.fundingEligible(universities.find(u=>u.UNITID===id)),true,'Do not exclude an eligible aid route because a separate route is restricted: '+id);
console.log('Passed first-year international funding recommendation safeguards.');
