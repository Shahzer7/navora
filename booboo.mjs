import {offered,applicationTasks,applicationRounds} from './catalog.mjs?v=atelier1';
import {programs} from './majors.mjs?v=catalog8';
import {comparisons} from './profile.mjs?v=explore1';

const normalize=s=>s.toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'').replace(/&/g,' and ').replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const includes=(text,phrase)=>(' '+text+' ').includes(' '+phrase+' ');
// A small nearest-example classifier. IDF gives distinctive terms more weight.
const examples={
 aid:'international scholarships funding financial aid need based merit awards grants cost tuition afford full ride css profile efc budget money',
 dates:'deadline dates when due apply application rounds early decision action ed ed1 ed2 ea ea1 ea2 regular rd notification results',
 english:'english proficiency ept ielts toefl duolingo det waiver language',
 essay:'essays essay writing personal statement supplement supplemental prompts brainstorm story',
 docs:'documents requirements required transcript recommendations letters counselor forms checklist materials',
 stats:'sat gpa scores stats chances admission academics average percentile competitive',
 major:'major majors degree programs study courses subjects',
 plan:'tracker tracked saved shortlist upcoming tasks next steps plans progress outstanding remaining',
 match:'recommend suggest find best fit match colleges options schools universities list'
};
const words=s=>new Set(normalize(s).split(' ').filter(Boolean).map(w=>w.replace(/s$/,'')));
const training=Object.entries(examples).map(([key,s])=>[key,words(s)]);
const weight=w=>Math.log(1+training.length/training.filter(([,set])=>set.has(w)).length);
function classify(q){
 const tokens=words(q);
 return training.map(([key,set])=>[key,[...set].reduce((n,w)=>n+(tokens.has(w)?weight(w):0),0)])
  .filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1]).map(([key])=>key);
}
const namesByCollege=new WeakMap();
function mentioned(q,colleges){
 const matches=colleges.flatMap(c=>{
  if(!namesByCollege.has(c)){
   const full=normalize(c.college);
   namesByCollege.set(c,{full,short:full.replace(/ (college|university)( |$).*/, '')});
  }
  const {full,short}=namesByCollege.get(c);
  if(includes(q,full))return [{c,key:full}];
  if(['hope','centre','central','washington','georgetown','cornell','union','colorado','illinois','connecticut','austin','trinity','new','holy cross','westminster','concordia','franklin','lane'].includes(short))return [];
  return short.length>=4&&includes(q,short)&&!includes(q,short+' university')?[{c,key:short}]:[];
 });
 return matches.filter(m=>!matches.some(n=>m!==n&&includes(n.key,m.key))).map(m=>m.c);
}
const card=(text,...urls)=>({text,urls:[...new Set(urls.filter(u=>typeof u==='string'&&u.startsWith('https://')))]});
const money=n=>'$'+Math.round(n).toLocaleString('en-US');
const guides={
 dates:'Build a calendar with separate dates for admission, financial aid and scholarships. Ask about a specific college to see its published rounds.',
 aid:'Start with what your family can pay each year, including travel and insurance. Check whether international students can request need-based aid, which forms are required and whether merit scholarships need a separate application.',
 docs:'Start with your transcript, school report, recommendations, essay and English testing policy. Financial aid forms have separate requirements. Which college should we check?',
 english:'Check whether your school’s teaching language qualifies you for a waiver. Name a college to see its TOEFL, IELTS and Duolingo policy.',
 stats:'Enter your scores in the matching form, apply them, then ask about a college. Published ranges describe enrolled students and cannot predict admission.',
 essay:'Pick a moment when you made a difficult choice. What did you do, what changed, and which detail would only you remember? Start with that detail. Name a college to check its supplemental prompts.'
};
function facts(c,topic,ctx){
 const e=c.english||{},d=c.documents,x=c.cds,p=programs[c.id],w=c.writing;
 if(c.operating_status.startsWith('Closure'))return card(c.operating_status,c.deadline_source);
 const rows=comparisons(c,ctx.profile);
 switch(topic){
 case 'aid':{
  const average=x.average_institutional_aid_usd;
  const amount=/\b(average|much|amount|cost|afford|budget)\b/.test(ctx.q)||ctx.profile.need!=null;
  const policy=c.international_funding.replace('Meets full demonstrated need of admitted international students','Meets the full demonstrated need of admitted international students').replace(/^Meets /,c.college+' meets ').replace(/; no merit or athletic scholarships\.?$/,'. It doesn’t offer merit or athletic scholarships.');
  const lines=[policy];
  if(amount){
   if(average==null)lines.push('I couldn’t confirm an average award for international students.');
   else{
    lines.push('In '+x.aid_year+', international students who received institutional aid averaged '+money(average)+'. Your offer could be different.');
    if(ctx.profile.need!=null&&ctx.profile.need>average)lines.push('That’s '+money(ctx.profile.need-average)+' below the amount you said you’d need.');
    if(x.status==='reported_with_caveat'&&x.note)lines.push(x.note);
   }
  }
  if(/\b(deadline|when|due|priority|date)\b/.test(ctx.q)){
   for(const [label,value] of [['Financial aid',c.financial_aid_deadline],['Scholarships',c.scholarship_priority_or_supplement_deadline]]){
    if(value&&!/not separately transcribed|^see individual award rules|^not verified/i.test(value))lines.push(label+' · '+value);
   }
   if(!lines.some(l=>l.includes(' · ')))lines.push('I couldn’t confirm a separate aid deadline. Check the college’s aid page before you apply.');
  }
  return card(lines.join('\n\n'),c.international_aid_source||c.deadline_source,amount&&x.source_url);
 }
 case 'english':{
  const tests={ielts:'IELTS',toefl:'TOEFL',duolingo:'Duolingo'};
  const asked=Object.keys(tests).filter(k=>includes(ctx.q,k)||(k==='duolingo'&&includes(ctx.q,'det')));
  const lines=[];
  for(const k of asked.length?asked:Object.keys(tests)){
   const score=e[k],label=tests[k];
   const level={'Minimum scores':'minimum','Recommended scores':'recommended','Typical scores':'typical','Competitive scores':'competitive'}[e.policy];
   if(!score||/^(?:not verified|unverified|—)$/i.test(score))lines.push('I couldn’t confirm the '+label+' score.');
   else if(asked.length===1&&level&&/^\d+(\.\d+)?$/.test(score)){
    lines.push(c.college+' lists '+score+' as its '+level+' '+label+' score.');
    const yours=ctx.profile[k==='duolingo'?'det':k];
    if(yours!=null&&level==='minimum')lines.push('Your '+yours+(yours>=Number(score)?' meets that minimum.':' falls below that minimum.'));
   }else lines.push(label+' · '+score);
  }
  if(e.policy&&lines.some(l=>l.includes(' · ')))lines.unshift(e.policy);
  return card([...lines,e.waiver,e.note].filter(Boolean).join('\n'),e.url||c.deadline_source);
 }
 case 'essay':return card(w?.summary||'Supplemental prompts unverified. Check the current application.',w?.url||c.deadline_source);
 case 'docs':{
  const items=[...d.admission,...d.financial];
  if(!items.length)return card('I don’t have the full checklist for '+c.college+'. Start with the admissions page and check whether international applicants need extra forms.',c.deadline_source,...d.source_urls);
  return card([...items,d.note||'Confirm the full list with admissions.'].join('\n'),...d.source_urls,c.deadline_source);
 }
 case 'major':return card(ctx.major?(p?.majors.some(m=>normalize(m)===normalize(ctx.major))?c.college+' offers '+ctx.major+'.':'I couldn’t confirm '+ctx.major+' here. The department may use a different name.'):p?.majors.length?'Indexed majors include '+p.majors.slice(0,10).join(', ')+'. Check the catalog for the full list.':'Check the academic catalog for available programs.',p?.source);
 case 'stats':{
  const sat=x.sat.composite;
  return card([sat.p25?'SAT middle 50% — '+sat.p25+'–'+sat.p75+' ('+x.sat.cohort+')':'SAT range unverified.',x.gpa?.average?'Average GPA — '+x.gpa.average:'Average GPA unverified.',...rows.filter(r=>['SAT','GPA'].includes(r.label)&&r.value).map(r=>r.label+' '+r.value),'These are enrollment figures, not international admission odds.'].join('\n'),x.sat.source_url,x.gpa?.source_url);
 }
 default:{
  const round=/\b(ed|ea|early decision|early action) ?(ii|2|i|1)?\b/.exec(ctx.q);
  const key=round?((round[1]==='ea'||round[1]==='early action')?'ea':'ed')+(round[2]==='ii'||round[2]==='2'?'_ii':'_i'):/\b(regular|rd)\b/.test(ctx.q)?'regular_or_other':'';
  if(round?.[2]||key==='regular_or_other'){
   const date=c.decision_dates?.[key];
   const label=applicationRounds[key];
   const line=c[key]==='—'?c.college+' doesn’t offer '+label+'.':!c[key]||/^Not /.test(c[key])?'I couldn’t confirm the '+label+' deadline.':label+' applications are due '+c[key]+'.';
   return card([line,date?.date?'Decision timing · '+date.date:'','Check the dates for your entry year before submitting.'].filter(Boolean).join('\n'),c.deadline_source,date?.source_url);
  }
  return card([...Object.entries(applicationRounds).map(([key,label])=>{
  const date=c.decision_dates?.[key]?.date;
  return label+' — '+(c[key]==='—'?'Not offered':c[key]||'Unverified')+(date?' · decision '+date:'');
 }).filter((_,i)=>!round||Object.keys(applicationRounds)[i].startsWith(key.slice(0,2))), 'Confirm dates for your entry year before applying.'].join('\n'),c.deadline_source);
 }
 }
}
const subjects=[...new Set(Object.values(programs).flatMap(p=>p.majors))].sort((a,b)=>b.length-a.length).map(name=>({name,key:normalize(name)}));
export function answer(question,ctx,memory){
 const q=normalize(question),names=mentioned(q,ctx.colleges),topics=classify(q);
 const subject=includes(q,'cs')?'Computer Science':subjects.find(m=>m.name.length>=4&&includes(q,m.key))?.name;
 if(subject)memory.major=subject;
 const major=memory.major||ctx.major;
 // Only remember explicit, labelled scores in this chat.
 memory.scores??={};
 for(const [key,label,min,max] of [['sat','sat',400,1600],['gpa','gpa',0,4],['ielts','ielts',0,9],['det','det|duolingo',10,160]]){
  const number='([0-9]+(?:[.][0-9]+)?)';
  const pattern=new RegExp('\\b(?:'+label+')\\s*(?:score )?(?:of|is a|is|:|=|was)?\\s*'+number+'\\b|\\b'+number+'\\s+(?:'+label+')\\b','i');
  const found=pattern.exec(question);
  if(!found)continue;
  const value=Number(found[1]||found[2]);
  if(value>=min&&value<=max)memory.scores[key]=value;
 }
 ctx={...ctx,profile:{...ctx.profile,...memory.scores}};
 const scoreLine=Object.entries(memory.scores).map(([k,v])=>k.toUpperCase()+' '+v).join(', ');
 const merit=includes(q,'merit');
 const funding=topics.includes('aid')&&!merit;
 const suggestions=subject||/\b(recommend|suggest|find|best|fit|match|options|colleges|schools|universities|my major|college recommendations)\b/.test(q);
 if(/^(hi|hello|hey|hey there|hi booboo|hello booboo)$/.test(q))return [card(ctx.name?'Hi '+ctx.name+'! What’s on your mind?':'Hey! How’s your application going?')];
 if(/^(thanks|thank you|thank you so much|thanks booboo)$/.test(q))return [card(ctx.name?'You’re welcome, '+ctx.name+'.':'You’re welcome!')];
 const detail=topics.filter(k=>!['match','plan'].includes(k));
 if(detail.includes('english')&&!/\b(gpa|sat|transcript|documents)\b/.test(q)){
  for(const key of ['stats','docs'])if(detail.includes(key))detail.splice(detail.indexOf(key),1);
 }
 if(detail.includes('aid')&&detail.includes('dates')&&!/\b(admission|application|ed|ea|rd)\b/.test(q))detail.splice(detail.indexOf('dates'),1);
 if(/\b(visa|sevis|immigration|i 20)\b/.test(q))return [card('For visa or I-20 questions, contact the college’s international student office and check the official student visa instructions.','https://travel.state.gov/content/travel/en/us-visas/study/student-visa.html')];
 if(!names.length&&/\b(what is|meaning|explain|difference|what does|should i apply)\b/.test(q)&&/\b(ed|ed1|ed2|ea|ea1|ea2|early action|early decision|rd)\b/.test(q)){
  return [card('Early Decision (ED I or II) is a binding commitment. ED II is the later round. Early Action (EA) usually lets you compare offers, though some colleges restrict other early applications. Regular Decision (RD) follows the standard timeline. If comparing aid packages matters to you, review the ED agreement before committing.','https://bigfuture.collegeboard.org/plan-for-college/apply-to-college/early-decision-and-early-action-calendar-faq')];
 }
 if(!names.length&&/\b(i am from|im from|international applicant|international student)\b/.test(q)&&!detail.length&&!suggestions)return [card('Which subject and entry year are you considering? I can help you compare international funding, English test waivers and document requirements. Try “Find colleges for Biology” or “Amherst IELTS”.')];
 if(!names.length&&/\b(common app|commonapp|how do i apply|where do i start|how to apply|start applying)\b/.test(q))return [card('Pick an entry term and a subject. Track three colleges, compare their aid policies, then choose a round for each one. Request transcripts and references early. Check the separate application and aid deadlines before you submit.','https://www.commonapp.org/apply/first-year-students')];
 if(names.length)memory.ids=names.map(c=>c.id);
 if(!names.length&&topics.includes('plan')){
  memory.ids=[];
  if(!ctx.ready)return [card('Your tracker is still connecting. Try again when it finishes.')];
  const plans=ctx.colleges.filter(c=>ctx.saved.has(c.rank)).map(c=>({c,p:ctx.applications[c.id]||{}})).sort((a,b)=>(a.p.due||'9999').localeCompare(b.p.due||'9999'));
  if(!plans.length)return [card('Choose Track on a college first. Add your round and personal due date, then ask me what’s next.')];
  return [card(plans.length===1?'Here’s where you left off.':'I’d start with the dates you set. Here are the first '+Math.min(5,plans.length)+'.'),...plans.slice(0,5).map(({c,p})=>{
   const tasks=applicationTasks.filter(t=>!p.tasks?.includes(t));
   return card([c.college,p.stage||'Planning',p.due?'Your date — '+p.due:'Set a personal due date',p.round?applicationRounds[p.round]+' — '+c[p.round]:'Choose an application round',tasks.length?'Unchecked — '+tasks.join(', '):'Checklist complete'].join('\n'),c.deadline_source);
  })];
 }
 if(!names.length&&suggestions){
  const early=/\b(ea|early action|ed|early decision) ?(ii|2|i|1)?\b/.exec(q);
  const family=early&&['ea','early action'].includes(early[1])?'ea':'ed';
  const rounds=early?Object.keys(applicationRounds).filter(k=>k.startsWith(family)&&(!early[2]||k===family+(['ii','2'].includes(early[2])?'_ii':'_i'))):[];
  const available=c=>rounds.filter(k=>offered(c[k])&&c.deadline_source);
  if(!early&&!major&&/\b(colleges|schools|universities) for /.test(q)&&!topics.includes('aid'))return [card('I couldn’t match that subject. Try a name from the major finder.')];
  if(!major&&q.includes('my major'))return [card('Which subject interests you? Try “Find colleges for Economics” or add your major to your account.')];
  const pool=ctx.colleges.filter(c=>(!early||available(c).length)&&c.operating_status==='Not independently verified'&&(!major||programs[c.id]?.majors.some(m=>normalize(m)===normalize(major))));
  const ranked=pool.map(c=>{
   const rows=comparisons(c,ctx.profile);
   return {c,rows,score:rows.reduce((s,r)=>s+(r.meets===true?1:r.meets===false?-1:0),0)};
  }).filter(({c})=>merit?c.international_merit_status==='Available':!funding||c.cds.average_institutional_aid_usd>0).sort((a,b)=>b.score-a.score).slice(0,3);
  memory.ids=ranked.map(r=>r.c.id);
  if(!ranked.length)return [card('I couldn’t verify a match. Try the full subject name from the major finder or broaden your filters.')];
  if(early)return [card('These colleges offer '+(family==='ea'?'Early Action':'Early Decision')+(major?' for students interested in '+major:'')+'. Check the dates for your entry year.'),...ranked.map(({c})=>card([c.college,...available(c).map(k=>applicationRounds[k]+' · '+c[k]),merit||funding?c.international_funding:''].filter(Boolean).join('\n'),c.deadline_source,(merit||funding)&&c.international_aid_source))];
  return [card('I’d look at these colleges first'+(major?' for '+major:'')+(merit?' with listed merit awards':funding?' with reported international aid':'')+'. '+(scoreLine?'Using '+scoreLine+'. ':'')+'I used your preferences, then directory rank. This won’t predict admission.'),...ranked.map(({c,rows})=>card([c.college,...rows.map(r=>r.label+' — '+(r.value||'Unverified')),c.international_funding].join('\n'),programs[c.id]?.source,c.international_aid_source,...rows.map(r=>r.url)))];
 }
 if(!names.length&&/\b(brainstorm|feedback|review my|improve my|essay ideas|help with my essay)\b/.test(q))return [card(guides.essay)];
 if(!names.length&&/\b(at|about) [a-z]+/.test(q)&&!/(about|for) (its|their|the|my|me|international|financial|scholarships|aid|ed|ea|rd|ielts|sat|english|deadlines|essays|duolingo|toefl|documents|gpa)\b/.test(q)){
  return [card('I couldn’t identify that college. Please use its full name from the Shavora directory.')];
 }
 const prior=ctx.colleges.filter(c=>memory.ids?.includes(c.id));
 const targets=names.length?names:detail.length&&!/\b(college|university)\b/.test(q)?prior:[];
 if(targets.length){
  if(subject&&!detail.includes('major'))detail.unshift('major');
  const keys=detail.length?detail.slice(0,2):[memory.topic||'dates'];
  memory.topic=keys[0];
  return targets.slice(0,3).flatMap(c=>[card(c.college+' · '+c.target_entry_term),...keys.map(k=>facts(c,k,{...ctx,major,q}))]);
 }
 if(scoreLine&&/\b(sat|gpa|ielts|det|duolingo)\b/.test(q))return [card('For this chat I’ll use '+scoreLine+'. Which major or college would you like to explore?')];
 if(guides[detail[0]]){memory.topic=detail[0];return [card(guides[detail[0]])]}
 return [];
}
