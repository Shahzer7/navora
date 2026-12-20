import {programs} from './majors.mjs?v=catalog8';
export function offered(value) {
  return typeof value === 'string' && value.trim()!=='' && !/^(—|Not listed|Not verified|Not applicable)(?:$|[ —])/i.test(value);
}
const normalized = value => value.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/&/g,'and').replace(/[’']/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const index=new WeakMap();
function searchText(c){
 if(!index.has(c)){
  const names=programs[c.id]?.majors||[];
  index.set(c,normalized([c.college,c.international_funding,c.location?.city,c.location?.state,...names].join(' ')).replace(/\bst\b/g,'saint'));
 }
 return index.get(c);
}
export function evidence(c){
 const x=c.cds;
 return [
  ['SAT',x.sat.composite.p25,x.sat.cohort,x.sat.source_url,x.sat.page],
  ['GPA',x.gpa?.average,x.gpa?.cohort,x.gpa?.source_url,x.gpa?.page],
  ['International aid',x.average_institutional_aid_usd,x.aid_year,x.source_url,x.h6_pages?.[0]]
 ].map(([label,value,year,url,page])=>({label,known:value!=null,year,url,page}));
}
export function selectColleges(colleges, filters, saved) {
  const query=normalized(filters.query).replace(/\bst\b/g,'saint').replace(/\bcs\b/g,'computer science');
  const terms=query.split(' ').filter(Boolean);
  return colleges.filter(c =>
    (!filters.complete || evidence(c).every(m=>m.known)) &&
    (!filters.major || programs[c.id]?.majors.includes(filters.major)) &&
    (!filters.region || c.location?.state===filters.region) &&
    (!filters.aidFloor || c.cds.average_institutional_aid_usd>=Number(filters.aidFloor)) &&
    (!query || terms.every(term=>searchText(c).includes(term))) &&
    (!filters.round || offered(c[filters.round])) &&
    (!filters.merit || c.international_merit_status === filters.merit) &&
    (!filters.city || (filters.city==='pending' ? !c.location?.city : c.location?.city===filters.city)) &&
    (!filters.rank || c.rank <= Number(filters.rank)) &&
    (!filters.review || c.verification_status.startsWith('Review')) &&
    (!filters.cds || c.cds.average_institutional_aid_usd!==null || c.cds.sat.composite.p25!==null) &&
    (!filters.shortlist || saved.has(c.rank))
  ).sort((a,b)=>{
    if(filters.order==='name')return a.college.localeCompare(b.college);
    if(filters.order==='aid')return (b.cds.average_institutional_aid_usd??-1)-(a.cds.average_institutional_aid_usd??-1);
    if(filters.order==='sat')return (a.cds.sat.composite.p25??2000)-(b.cds.sat.composite.p25??2000);
    return 0;
  });
}
export function validateCatalog(data) {
  const keys=['id','verification_status','cycle_evidence','financial_aid_deadline','scholarship_priority_or_supplement_deadline','checked_date','international_merit_status','college','ed_i','ed_ii','ea_i','ea_ii','regular_or_other','international_funding','deadline_source','international_aid_source','notes'];
  if (!data || !Array.isArray(data.colleges) || data.colleges.length !== 200 || new Set(data.colleges.map(c=>c.rank)).size !== 200 || new Set(data.colleges.map(c=>c.id)).size !== 200) throw new Error('Invalid college directory');
  for (const c of data.colleges) {
    for(const metric of evidence(c)){
      if(metric.known&&(!metric.year||!metric.url?.startsWith('https://')))throw new Error('Missing evidence: '+c.id+' '+metric.label);
    }
    if (!Number.isInteger(c.rank) || c.rank < 1 || c.rank > 200 || keys.some(k=>typeof c[k] !== 'string')) throw new Error('Invalid college record');
    if (!/^[a-z0-9-]+$/.test(c.id) || typeof c.ranking_position_only!=='boolean' || !/^\d{4}-\d{2}-\d{2}$/.test(c.checked_date) || !Array.isArray(c.additional_official_sources)) throw new Error('Invalid college metadata');
    for (const key of ['deadline_source','international_aid_source','ranking_source']) if (new URL(c[key]).protocol !== 'https:') throw new Error('Invalid official source');
  }
  if (!data.metadata || !/^\d{4}-\d{2}-\d{2}$/.test(data.metadata.checked_date)) throw new Error('Invalid research metadata');
  for (const c of data.colleges) for (const url of c.additional_official_sources) if (new URL(url).protocol!=='https:') throw new Error('Invalid additional source');
  const outcomes=['current_cycle_supported','partial_cycle_evidence','posted_unversioned','conflict_remains','prior_cycle_only','access_limited'];
  for (const c of data.colleges) if (c.source_review !== undefined) {
    const r=c.source_review;
    if (!r || typeof r.summary!=='string' || !r.summary.trim() || !outcomes.includes(r.outcome) || r.checked_date!==c.checked_date || !Array.isArray(r.sources) || !r.sources.length) throw new Error('Invalid source review');
    for (const url of r.sources) if (typeof url!=='string' || new URL(url).protocol!=='https:') throw new Error('Invalid review source');
  }
  if (data.metadata.follow_up_review) {
    const r=data.metadata.follow_up_review;
    if (r.reviewed_count!==data.colleges.filter(c=>c.source_review).length || r.remaining_review_count!==data.colleges.filter(c=>c.source_review && c.verification_status.startsWith('Review')).length || r.current_cycle_application_supported_count!==data.colleges.filter(c=>c.source_review?.outcome==='current_cycle_supported').length) throw new Error('Invalid research totals');
  }
  if (data.metadata.latest_review) {
    const r=data.metadata.latest_review;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(r.checked_date) || !Array.isArray(r.resolved_ranks) || new Set(r.resolved_ranks).size!==r.resolved_ranks.length || r.resolved_count!==r.resolved_ranks.length || r.reviewed_count!==data.colleges.filter(c=>c.source_review?.checked_date===r.checked_date).length || r.remaining_review_count!==data.metadata.follow_up_review?.remaining_review_count || r.resolved_ranks.some(rank=>!data.colleges.some(c=>c.rank===rank && c.source_review?.checked_date===r.checked_date && c.source_review.outcome==='current_cycle_supported' && !c.verification_status.startsWith('Review')))) throw new Error('Invalid latest review totals');
  }
  const https=url=>typeof url==='string' && new URL(url).protocol==='https:';
  for (const c of data.colleges) {
    const x=c.cds;
    const g=x?.gpa;
    if(g && (!Number.isFinite(g.average)||g.average<=0||g.average>4||!Number.isInteger(g.page)||g.page<1||!https(g.source_url)||!/^Fall 20[0-9]{2}$/.test(g.cohort))) throw new Error('Invalid GPA evidence');
    if (!x || !['not_reviewed','source_located','verified','reported_with_caveat'].includes(x.status) || typeof x.note!=='string' || (x.source_url!==null && !https(x.source_url)) || !Array.isArray(x.h6_pages) || x.h6_pages.some(n=>!Number.isInteger(n)||n<1)) throw new Error('Invalid CDS metadata');
    for (const k of ['aid_recipients','average_institutional_aid_usd','total_institutional_aid_usd']) if (x[k]!==null && (typeof x[k]!=='number'||!Number.isFinite(x[k])||x[k]<0)) throw new Error('Invalid aid figure');
    if (x.average_institutional_aid_usd!==null && (!x.source_url || !x.aid_year || !['Estimated','Final'].includes(x.aid_basis) || !Number.isInteger(x.aid_recipients) || x.aid_recipients<1 || !x.h6_pages.length)) throw new Error('Aid figure lacks cohort evidence');
    const sat=x.sat;
    if (!sat || typeof sat.population!=='string' || !sat.population.includes('Enrolled') || (sat.source_url!==null && !https(sat.source_url))) throw new Error('Invalid SAT evidence');
    for (const key of ['composite','reading_writing','math']) {
      const scores=['p25','p50','p75'].map(k=>sat[key]?.[k]);
      if (scores.some(n=>n!==null && (!Number.isFinite(n)||n<(key==='composite'?400:200)||n>(key==='composite'?1600:800)))) throw new Error('Invalid SAT percentile');
      const known=scores.filter(n=>n!==null);
      if (known.some((n,i)=>i && n<known[i-1]) || (known.length && (!sat.source_url || !sat.cohort || !Number.isInteger(sat.page)||sat.page<1))) throw new Error('Invalid SAT cohort or ordering');
    }
    if (!c.documents || !['not_reviewed','partial','verified'].includes(c.documents.status) || ['admission','financial','visa','source_urls'].some(k=>!Array.isArray(c.documents[k])||c.documents[k].some(v=>typeof v!=='string')) || c.documents.source_urls.some(u=>!https(u))) throw new Error('Invalid document checklist');
    const f=c.financial_planning;
    if (!f || typeof f.note!=='string' || (f.published_contribution_usd!==null && (!Number.isFinite(f.published_contribution_usd)||f.published_contribution_usd<0||!https(f.source_url)))) throw new Error('Invalid financial planning evidence');
  }
  for(const c of data.colleges){
    if(!c.location || (c.location.city!==null && (typeof c.location.city!=='string'||!c.location.city.trim()||!https(c.location.source_url))))throw new Error('Location lacks official evidence');
    if(!c.decision_dates || Object.entries(c.decision_dates).some(([key,v])=>!Object.hasOwn(applicationRounds,key)||typeof v.date!=='string'||!https(v.source_url)||!/^\d{4}-\d{2}-\d{2}$/.test(v.checked_date)))throw new Error('Invalid decision evidence');
  }
  const coverage=data.metadata.cds_research;
  if (data.metadata.directory_count!==data.colleges.length || !coverage || coverage.aid_figures_count!==data.colleges.filter(c=>c.cds.average_institutional_aid_usd!==null).length || coverage.sat_figures_count!==data.colleges.filter(c=>c.cds.sat.composite.p25!==null).length) throw new Error('Invalid directory coverage totals');
  return data.colleges;
}

export function fundingGap(cost, family, other=0) {
  if (![cost,family,other].every(n=>typeof n==='number' && Number.isFinite(n) && n>=0) || cost===0) throw new Error('Enter a positive annual cost and nonnegative funding amounts');
  return Math.max(0,cost-family-other);
}
export function aidMismatch(cds) {
  const {aid_recipients:n,average_institutional_aid_usd:a,total_institutional_aid_usd:t}=cds;
  return n!==null && a!==null && t!==null && Math.abs(n*a-t)>n/2+1;
}

// Only recognized fields enter browser storage; stable college IDs survive ranking changes.
export const applicationTasks=['Transcript','Recommendations','Essays','English test or waiver','Aid forms','Application submitted'];
export const applicationStages=['Planning','Preparing','Submitted','Awaiting decision','Accepted','Waitlisted','Deferred','Declined','Withdrawn'];
export const applicationRounds={ed_i:'ED I',ed_ii:'ED II',ea_i:'EA I',ea_ii:'EA II',regular_or_other:'Regular decision'};
export function cleanApplications(value, ids){
 const entries=value && typeof value==='object' && !Array.isArray(value)?Object.entries(value):[];
 return Object.fromEntries(entries.filter(([id,v])=>ids.has(id) && v && typeof v==='object').map(([id,v])=>[id,{
  stage:applicationStages.includes(v.stage)?v.stage:'Planning',round:Object.hasOwn(applicationRounds,v.round)?v.round:'',
  due:/^\d{4}-\d{2}-\d{2}$/.test(v.due||'') && Number.isFinite(Date.parse(v.due+'T00:00:00Z')) && new Date(v.due+'T00:00:00Z').toISOString().slice(0,10)===v.due?v.due:'',
  tasks:Array.isArray(v.tasks)?applicationTasks.filter(k=>v.tasks.includes(k)):[],
  notes:typeof v.notes==='string'?v.notes.slice(0,500):''
 }]));
}

export function englishTests(c) {
  const e=c.english;
  return [['TOEFL iBT',e?.toefl],['IELTS',e?.ielts],['Duolingo (DET)',e?.duolingo]];
}
