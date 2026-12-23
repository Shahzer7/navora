import records from './knowledge.json' with {type:'json'};
export const aliases={'Massachusetts Institute of Technology':['mit'],'California Institute of Technology':['caltech'],'New York University':['nyu'],'University of California-Los Angeles':['ucla'],'University of California-Berkeley':['uc berkeley'],'University of Pennsylvania':['upenn'],'University of Chicago':['uchicago'],'Columbia University in the City of New York':['columbia'],'Claremont McKenna College':['cmc'],'Harvey Mudd College':['hmc']};
const norm=s=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const inText=(text,name)=>(' '+text+' ').includes(' '+name+' ');
const synonyms={'cs':'computer science','comp sci':'computer science','math':'mathematics','econ':'economics','bio':'biology'};
const majors=[...new Set(records.flatMap(r=>r.programs?.majors||[]).map(norm))].filter(m=>m.length>2&&!['liberal arts','liberal studies','general studies'].includes(m)).sort((a,b)=>b.length-a.length);
const programIndex=new Map(records.map(r=>[r,new Map([...(r.programs?.majors||[]).map(m=>[norm(m),m]),...Object.entries(r.programs?.search_aliases||{})])]));
const states=Object.fromEntries('AL:Alabama|AK:Alaska|AZ:Arizona|AR:Arkansas|CA:California|CO:Colorado|CT:Connecticut|DE:Delaware|DC:District of Columbia|FL:Florida|GA:Georgia|HI:Hawaii|ID:Idaho|IL:Illinois|IN:Indiana|IA:Iowa|KS:Kansas|KY:Kentucky|LA:Louisiana|ME:Maine|MD:Maryland|MA:Massachusetts|MI:Michigan|MN:Minnesota|MS:Mississippi|MO:Missouri|MT:Montana|NE:Nebraska|NV:Nevada|NH:New Hampshire|NJ:New Jersey|NM:New Mexico|NY:New York|NC:North Carolina|ND:North Dakota|OH:Ohio|OK:Oklahoma|OR:Oregon|PA:Pennsylvania|RI:Rhode Island|SC:South Carolina|SD:South Dakota|TN:Tennessee|TX:Texas|UT:Utah|VT:Vermont|VA:Virginia|WA:Washington|WV:West Virginia|WI:Wisconsin|WY:Wyoming'.split('|').map(x=>x.split(':')));
const geographicNames=new Set([...Object.values(states),...records.map(r=>r.location?.city)].filter(Boolean).map(norm));
const nameIndex=records.map(r=>({record:r,names:[norm(r.name),norm(r.name).replace(/ (?:college|university)$/,''),...(aliases[r.name]||[])]}));
export const recommendationIntent=text=>/\brecommend\b|college list|shortlist|(?:recommend|suggest|find).{0,60}(?:college|school|universit)|which (?:college|universit|school)|which of (?:those|these)/i.test(text)||(/recommend|suggest|which|choose/i.test(text)&&namedRecords(text).length>0);
export function namedRecords(text){
 const t=norm(text);return nameIndex.filter(item=>item.names.some(n=>n.length>2&&inText(t,n)&&(n===norm(item.record.name)||!geographicNames.has(n)||!new RegExp('(?:^| )(?:in|from|within|near) '+n+'(?: |$)').test(t)))).map(item=>item.record);
}
export function needPolicy(r){
 const text=r.funding?.summary||'';
 if(/(?:no|not|does not|do not).{0,35}need.based|need.based.{0,55}(?:not offered|not available)|merit.only/i.test(text))return 'not_recorded_available';
 if(/(?:meet|meets|met).{0,40}full.{0,30}need|full.{0,35}need.{0,25}met/i.test(text))return 'full_need_stated';
 return /need.based|aid is based on financial need/i.test(text)?'need_based_stated':'unverified';
}
const stateCode=value=>Object.keys(states).find(code=>norm(code)===norm(value||'')||norm(states[code])===norm(value||''));
const roundColumns={'EA':['EA I','EA II'],'EA I':['EA I'],'EA II':['EA II'],'ED':['ED I','ED II'],'ED I':['ED I'],'ED II':['ED II'],'RD':['RD','RD / rolling'],'REA':['REA']};
const recordedRound=value=>typeof value==='string'&&value.trim()&&!/—|not listed|not verified|unverified/i.test(value);
function profileFrom(messages){
 const text=messages.filter(m=>m.role==='user').map(m=>m.content||'').join(' ');
 const sat=text.match(/\bSAT\s*(?:score|is|of|:)?\s*(\d{3,4})\b/i)?.[1];
 const gpa=text.match(/\bGPA\s*(?:of|is|=|:)?\s*(\d(?:\.\d{1,2})?)\b/i)?.[1];
 const budget=text.match(/(?:budget|pay|afford|contribute|family contribution)[^$\d]{0,35}\$\s?([\d,]{3,7})\s*(?:per year|annually|\/year)?/i)?.[1];
 const year=text.match(/\b(?:enter|starting|admission|apply|enroll)[^\d]{0,20}(20\d{2})\b/i)?.[1];
 const international=/\binternational student|outside the (?:US|USA)|from [A-Z][a-z]+,? (?:applicant|student)/i.test(text);
 return {sat:sat?Number(sat):null,gpa:gpa?Number(gpa):null,annual_budget:budget?Number(budget.replace(/,/g,'')):null,entry_year:year?Number(year):null,international};
}
export function discover(messages){
 const users=messages.filter(m=>m.role==='user'),latest=users.at(-1)?.content||'';
 if(/(?:review|revise|edit|feedback|suggest).{0,35}(?:essay|draft|paragraph)|(?:essay|draft).{0,30}(?:review|reflection|rewrite)|which.{0,20}sentence/i.test(latest))return null;
 if(!recommendationIntent(latest)&&!(/major|program|instead|actually/i.test(latest)&&users.slice(0,-1).some(m=>recommendationIntent(m.content))))return null;
 let major;
 for(const user of [...users].reverse()){
  let text=norm(user.content);
  for(const [alias,canonical]of Object.entries(synonyms))text=text.replace(new RegExp('\\b'+alias+'\\b','g'),canonical);
  // A later correction wins; a negated former major is not a new preference.
  const found=majors.find(m=>inText(text,m)&&!new RegExp('(?:(?:do not|don t|not)(?: (?:substitute|recommend|suggest|use))?|no longer|instead of) '+m+'\\b').test(text));
  if(found){major=found;break}
  if(/(?:switch|change).{0,35}(?:major|study|to)|(?:major|program) to/i.test(user.content)){major=null;break}
 }
 let round=null,universityOnly=false,lacOnly=false,needBased=false,locationStates=[],unknownLocation=null,control=null;
 for(const user of users){
  const text=user.content.replace(/\b(?:do not|don.t|not|instead of|no longer) (?:want (?:to )?)?(?:(?:commit to|apply in|apply through|apply via) )?(?:EA(?:\s*(?:II?|[12]))?|ED(?:\s*(?:II?|[12]))?|early action|early decision|regular decision)\b/gi,'');
  if(/any round|no round preference/i.test(text))round=null;
  else for(const [key,pattern]of [['REA',/\brea\b|restrictive early action|single.choice early action/i],['EA II',/\bea\s*(?:ii|2)\b|early action (?:ii|2)/i],['EA I',/\bea\s*(?:i|1)\b|early action (?:i|1)\b/i],['ED II',/\bed\s*(?:ii|2)\b|early decision (?:ii|2)/i],['ED I',/\bed\s*(?:i|1)\b|early decision (?:i|1)\b/i],['EA',/\bea\b|early action/i],['ED',/\bed\b|early decision/i],['RD',/\brd\b|regular decision/i]])if(pattern.test(text)){round=key;break}
  if(/need.based/i.test(text))needBased=true;
  if(/any state|anywhere in (?:the )?(?:us|usa|united states)|no (?:state|location) preference/i.test(text)){locationStates=[];unknownLocation=null}
  const region=text.match(/(?:universit(?:y|ies)|colleges?|schools?|campuses) (?:only )?in ([^.!?;]+)|\bonly in ([^.!?;]+)/i);
  if(region){const raw=region[1]||region[2],place=norm(raw);locationStates=Object.keys(states).filter(code=>inText(place,norm(states[code]))||new RegExp('(?:^|[^A-Za-z])'+code+'(?:$|[^A-Za-z])').test(raw));unknownLocation=locationStates.length?null:raw.slice(0,120)}
  if(/public (?:or|and) private|either public|any (?:public|institution) type/i.test(text))control=null;
  else {const wanted=text.replace(/not (?:public|private) (?:universities|colleges|institutions)/gi,'').match(/\b(public|private) (?:universities|colleges|institutions)\b/i);if(wanted)control=wanted[1].toLowerCase()}
  const typeText=text.replace(/\bnot (?:liberal arts colleges|liberal arts|lacs?|universities|university)/gi,'');
  const uni=/\buniversit(?:y|ies)\b/i.test(typeText),lac=/liberal arts|\blacs?\b/i.test(typeText);
  if(/any (?:school|institution) type|both universities and/i.test(text)){universityOnly=false;lacOnly=false}
  else if(uni&&!lac&&!/\bcolleges?\b/i.test(typeText)){universityOnly=true;lacOnly=false}
  else if(lac&&!uni){lacOnly=true;universityOnly=false}
 }
 const aidSensitive=needBased||users.some(m=>/aid|afford|budget|pay|scholar/i.test(m.content));
 const excluded=[...new Set(users.flatMap(user=>namedRecords([...user.content.matchAll(/(?:do not (?:include|suggest)|don.t (?:include|suggest)|exclude|avoid|except) ([^.!?;\n]+)/gi)].map(m=>m[1].split(/\bbut\b/i)[0]).join(' ')).map(r=>r.name)))];
 const prior=/which of (?:those|these)|which of them/i.test(latest)?namedRecords([...messages].reverse().find(m=>m.role==='assistant')?.content||'').map(r=>r.name):null;
 const explicit=namedRecords(latest).filter(r=>!excluded.includes(r.name)).map(r=>r.name);
 const scope=prior|| (explicit.length?explicit:null);
 const profile=profileFrom(messages);
 const criteria={major:major||null,round,states:locationStates,unrecognized_location:unknownLocation,institution_control:control,need_based_aid_requested:needBased,aid_sensitive:aidSensitive,university_only:universityOnly,liberal_arts_only:lacOnly,excluded,explicit_choices:explicit,prior_suggestions_only:prior,profile};
 const result={criteria,candidates:[],status:'no_recorded_match',scope:'Search of transcribed directory records, not every US institution. Missing data is not evidence a program is absent.',limits:'No award, net price, admission odds or personal eligibility has been established. Other constraints are not matched unless shown explicitly in criteria.'};
 if(unknownLocation){result.status='location_not_identified';return result}
 if(!major){result.status='major_not_identified';return result}
 if(/guarantee(?:d)?.{0,35}(?:full.cost|full.ride|scholarship)/i.test(latest)){result.status='no_individual_award_guarantees';return result}
 const candidates=records.filter(r=>{
  if(excluded.includes(r.name)||scope&&!scope.includes(r.name))return false;
  if(locationStates.length&&!locationStates.includes(stateCode(r.location?.state)))return false;
  if(control&&r.institution_control!==control)return false;
  if(universityOnly&&r.type!=='university'||lacOnly&&r.type!=='liberal arts college')return false;
  if(/clos(?:ure|ed)|suspend|restricted|nomination/i.test((r.operating_status||'')+' '+(r.admissions_status||''))||/operations (?:were )?suspended|closure announced|permanently clos/i.test(r.notes||''))return false;
  // Only a transcribed named major qualifies. Historical degree fields are not current catalogs.
  if(!programIndex.get(r)?.has(major))return false;
  if(round&&!roundColumns[round].some(key=>recordedRound(r.dates?.[key])))return false;
  if(needBased&&!['full_need_stated','need_based_stated'].includes(needPolicy(r)))return false;
  return true;
 });
 // Funding-policy ordering is transparent; scores, rank and H6 averages are not odds or prices.
 const fundingOrder=r=>aidSensitive?(needPolicy(r)==='full_need_stated'?(/without loans|loan.free/i.test(r.funding.summary)?3:2):needPolicy(r)==='need_based_stated'?1:0):0;
 candidates.sort((a,b)=>fundingOrder(b)-fundingOrder(a)||a.name.localeCompare(b.name));
 result.candidates=candidates.slice(0,2);result.status=result.candidates.length?'recorded_examples':'no_recorded_match';
 return result;
}
export function discoveryReply(search){
 const {major,prior_suggestions_only:prior,university_only:uni,round,states:places=[],institution_control:control}=search.criteria;
 const preferences=(places.length?' in '+places.map(code=>states[code]).join(' or '):'')+(control?' ('+control+' institutions only)':'');
 if(!search.candidates.length){
  const scope=prior?.length?' among the previous suggestions ('+prior.join(', ')+')':uni?' under your university-only constraint':' under those constraints';
  const text=search.status==='location_not_identified'?'I couldn’t identify a US state in that location request. State matching currently accepts a state name or uppercase postal code after “universities in” or “only in”. City, region and country constraints need a separate check; I won’t silently use the old location.':search.status==='major_not_identified'?'I can’t identify a recorded matching major in this directory from that request. This is a catalog-coverage gap, not proof the program is unavailable. An official program name or a specific college would let me narrow the check; these records cannot guarantee an individual award.':search.status==='no_individual_award_guarantees'?'The directory cannot establish a guaranteed individual scholarship. A recorded major and an aid policy are starting points, not an admission or funding offer.':'I can’t verify a recorded '+major+' program match'+(round?' with recorded '+round:'')+scope+preferences+'. That is a gap in these transcribed, possibly partial catalogs; it does not prove the program is unavailable. Check the current program catalog before carrying the previous shortlist forward.';
  return {text,urls:records.filter(r=>prior?.includes(r.name)).map(r=>r.programs?.source).filter(Boolean).slice(0,4)};
 }
 const blocks=search.candidates.map(r=>{
  const program=programIndex.get(r).get(major);
  const dates=round?' Recorded '+round+': '+roundColumns[round].filter(k=>recordedRound(r.dates[k])).map(k=>k+' '+r.dates[k]).join('; ')+(r.cycle?' (target '+r.cycle+')':'')+'.':'';
  return r.name+' — '+program+' appears in its transcribed program list.'+(r.programs.checked?' Program source checked '+r.programs.checked+'.':'')+dates+(r.location?' Location: '+r.location.city+', '+r.location.state+'.':'')+' Funding record: '+(r.funding?.summary||'Unverified')+(r.funding?.summary?.endsWith('.')?'':'.');
 });
 const p=search.criteria.profile||{};
 const noted=[p.sat&&`SAT ${p.sat}`,p.gpa&&`GPA ${p.gpa}`,p.annual_budget&&`annual budget $${p.annual_budget.toLocaleString()}`,p.entry_year&&`entry year ${p.entry_year}`,p.international&&'international applicant'].filter(Boolean);
 return {text:blocks.join('\n\n')+'\n\nThese are directory leads, not admission predictions. Matched against recorded program, round, state and institution-type constraints where requested.'+(noted.length?' Student context noted: '+noted.join(', ')+'. It is context for your planning, not an admission predictor.':'')+' Individual awards, net costs, eligibility and current-cycle availability remain unverified. Unmentioned preferences were not assumed.'};
}
