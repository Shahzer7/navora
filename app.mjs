import {universityTrackedCount} from './university-tracker.mjs?v=6';
import {observeAccount} from './account.mjs?v=sync4';
import {comparisons} from './profile.mjs?v=explore1';
import {programs} from './majors.mjs?v=catalog8';
import {applicationTasks,evidence,englishTests, offered, selectColleges, validateCatalog, fundingGap, aidMismatch, cleanApplications, applicationStages, applicationRounds} from './catalog.mjs?v=atelier1';

const $ = id => document.getElementById(id);
const esc = value => String(value).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sourceLink = (url,label) => { try { return new URL(url).protocol==='https:' ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>` : ''; } catch { return ''; } };
const rounds=Object.entries(applicationRounds);
const shortDate=value=>['Not listed','Not verified'].includes(value)?'Check':value;
const compactDate=value=>value.length>19 && value!=='Not verified'?'See details':shortDate(value);
const roundOff=`<span class="round-off" role="img" aria-label="Round not offered" title="Round not offered"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path fill="#eee6fa" d="M4 7Q4 5 6 5H18Q20 5 20 7V18Q20 20 18 20H6Q4 20 4 18Z"/><path d="M8 3V7M16 3V7M4 10H20M9 15H15"/></svg></span>`;
const dateCell=value=>value==='—'?roundOff:esc(shortDate(value));
const roundKey=`<p class="round-key">${roundOff} Not offered · Check = unverified · RD = regular or other</p>`;
const motifs = {
 colleges:'M2 9 12 3l10 6H2Zm3 3v6m5-6v6m4-6v6m5-6v6M3 21h18',
 deadlines:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM8 3v4m8-4v4M3 10h18m-12 5 2 2 4-4',
 funding:'M3 9V7q0-2 2-2l12-2v5M3 8h16q2 0 2 2v9q0 2-2 2H5q-2 0-2-2ZM21 12h-4a2.5 2.5 0 0 0 0 5h4',
 data:'M4 4v16h17M8 16v-4m5 4V5m5 11V9',
 shortlist:'M7 5H5q-1 0-1 2v13q0 1 1 1h14q1 0 1-1V7q0-2-2-2h-1M8 3h8v4H8zM8 14l3 3 5-6',
 english:'M3 6q0-3 3-3h12q3 0 3 3v10q0 2-3 2h-7l-6 4v-4q-2 0-2-3ZM9 14l3-7 3 7m-5-2h4',
 essay:'M4 16 16 4q2-2 4 0t0 4L8 20l-5 1ZM14 6l4 4M4 16l4 4m5 1h8',
 visa:'M5 3h13q2 0 2 2v14q0 2-2 2H5ZM8 3v18m2-11a4 4 0 1 0 8 0 4 4 0 1 0-8 0Zm0 0h8m-4-4q-3 4 0 8 3-4 0-8Zm-3 11h6',
 merit:'M12 16a6.5 6.5 0 1 0 0-13 6.5 6.5 0 1 0 0 13ZM8 15l-2 6 6-3 6 3-2-6M9 9l2 2 4-4',
 city:'M12 22S4 14 4 10a8 8 0 1 1 16 0c0 4-8 12-8 12Zm0-9a3 3 0 1 0 0-6 3 3 0 1 0 0 6Z',
 program:'M2 7l10-4 10 4-10 5ZM6 10v6q6 6 12 0v-6m4-3v8',
 source:'M9 15l6-6M7 11l-2 2a4.25 4.25 0 0 0 6 6l2-2m-2-10 2-2a4.25 4.25 0 0 1 6 6l-2 2',
 cost:'M6 3h12q2 0 2 2v14q0 2-2 2H6q-2 0-2-2V5q0-2 2-2ZM8 7h8M8 12h1m3 0h1m3 0h.1M8 16h1m3 0h1m3 0h.1',
 file:'M5 3h9l5 5v13H5Zm9 0v6h5M9 13h6m-6 4h4'
};
function icon(key){
 return `<svg class="motif" aria-hidden="true" viewBox="0 0 24 24"><circle cx="15" cy="9" r="8" fill="#dac2ff" opacity=".62"/><path d="${motifs[key]}" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
document.querySelectorAll('.masthead nav a').forEach(a=>a.insertAdjacentHTML('afterbegin',icon(a.hash.slice(1))));
for(const [id,key] of Object.entries({round:'deadlines',merit:'merit',rank:'data',city:'city'})){
 document.querySelector(`label[for="${id}"]`).insertAdjacentHTML('afterbegin',icon(key));
}
function englishPanel(c){
 const e=c.english, review=e||c.english_review;
 const links=[sourceLink(review.url,review.current_policy_unconfirmed?(e?'Historical source ↗':'Admissions ↗'):'English policy ↗')];
 if(e?.waiver_url)links.push(sourceLink(e.waiver_url,'Waiver rules ↗'));
 if(e?.additional_url)links.push(sourceLink(e.additional_url,'Additional source ↗'));
 return `<details class="plan-english"><summary>${icon('english')}English proficiency · ${esc(review.current_policy_unconfirmed?'Current policy unconfirmed':e.policy)}</summary>
 <table class="round-table"><tbody>${englishTests(c).map(([label,value])=>`<tr><th scope="row">${label}</th><td>${esc(value||'Unverified')}</td></tr>`).join('')}</tbody></table>
 ${review.note?`<p>${esc(review.note)}</p>`:''}
 <p class="language-waiver"><strong>Waivers & eligibility</strong> ${esc(e?.waiver||'Unverified. Ask admissions before skipping a test.')}</p>
 <p class="detail-caption">${links.join(' · ')} · Reviewed ${esc(review.checked)}</p></details>`;
}
function writing(c){
 const w=c.writing;
 return w?`<strong>${esc(w.status)}</strong><p>${esc(w.summary)}</p>${sourceLink(w.url,'Writing instructions ↗')} · Checked ${esc(w.checked)}`:
 `<p>Supplement requirements unverified. Check the writing section in your application and any separate scholarship prompts.</p>${sourceLink(c.deadline_source,'Admissions instructions ↗')}`;
}

const comparing=new Set();
const loadedMarks=new Set([0]);
function loadMarks(c){
 const batch=Math.floor((c.rank-1)/25);
 if(loadedMarks.has(batch))return;
 const link=document.createElement('link');
 link.rel='stylesheet';link.href='logos-'+batch+'.css?v=clear2';
 link.onerror=()=>loadedMarks.delete(batch);
 document.head.append(link);loadedMarks.add(batch);
}
function activeFilters(){
 const chips=[];
 for(const id of ['round','merit','rank','city','major','region','aidFloor','review','cds-only','complete']){
  const el=$(id),check=el.type==='checkbox';
  if(check?!el.checked:!el.value)continue;
  const label=check?el.parentElement.textContent.trim():el.selectedOptions[0].textContent;
  chips.push('<button data-clear="'+id+'" aria-label="Remove '+esc(label)+'">'+esc(label)+' ×</button>');
 }
 $('applied').innerHTML=chips.join('');
}
let colleges = [], page = 1;
let saved = new Set(), storedIds = null, applications = {};
try { applications=JSON.parse(localStorage.getItem('navora-applications')||'{}'); } catch { notice('Your tracker could not be restored. You can track applications during this visit.'); }
try {
  const current=localStorage.getItem('navora-shortlist');
  if(current!==null){const ids=JSON.parse(current);if(!Array.isArray(ids))throw new Error('Invalid shortlist');storedIds=ids.filter(id=>typeof id==='string');}
  else{const legacy=JSON.parse(localStorage.getItem('atlas-shortlist')||'[]');if(Array.isArray(legacy))saved=new Set(legacy.filter(n=>Number.isInteger(n)&&n>=1&&n<=200));}
} catch { notice('Your saved colleges could not be restored. You can still make a shortlist during this visit.'); }
function persistSaved(ranks=saved){
  try{localStorage.setItem('navora-shortlist',JSON.stringify(colleges.filter(c=>ranks.has(c.rank)).map(c=>c.id)));}
  catch{notice('Your shortlist could not be saved to this browser. Changes will last for this visit only.');}
}

function notice(message){$('storage-notice').textContent=message;$('storage-notice').hidden=false;}
function view(){const key=location.hash.slice(1);return ['deadlines','funding','data','shortlist'].includes(key)?key:'colleges';}
function filters(){return {order:$('order').value,query:$('search').value,round:$('round').value,merit:$('merit').value,rank:$('rank').value,city:$('city').value,major:$('major').value,region:$('region').value,aidFloor:$('aidFloor').value,review:$('review').checked,complete:$('complete').checked,cds:$('cds-only').checked,shortlist:view()==='shortlist'};}
function restoreFilters(){
  $('subject-search').value='';$('subject-search').oninput?.();
  const params=new URL(location.href).searchParams;
  $('search').value=(params.get('q')||'').slice(0,150);
  for(const id of ['order','round','merit','rank','city','major','region','aidFloor']){const value=params.get(id)||'';$(id).value=[...$(id).options].some(option=>option.value===value)?value:'';}
  $('complete').checked=params.get('complete')==='1';$('review').checked=params.get('review')==='1';$('cds-only').checked=params.get('cds')==='1';
}
function syncFilterUrl(){
  const url=new URL(location.href),values={order:$('order').value,q:$('search').value,round:$('round').value,merit:$('merit').value,rank:$('rank').value,city:$('city').value,major:$('major').value,region:$('region').value,aidFloor:$('aidFloor').value,review:$('review').checked?'1':'',complete:$('complete').checked?'1':'',cds:$('cds-only').checked?'1':''};
  for(const [key,value] of Object.entries(values)){if(value)url.searchParams.set(key,value);else url.searchParams.delete(key);}
  history.replaceState(null,'',url);
}
function saveButton(c,remove=false){
 const label=remove?'Remove':saved.has(c.rank)?'Tracking':'Track';
 return `<button class="save-button ${saved.has(c.rank)?'saved':''}" data-save="${c.rank}" ${ready?"":"disabled"} ${remove?'data-remove':''} aria-label="${label} ${esc(c.college)}">${label}</button>`;
}
const locationLabel=c=>c.location?.city?`${c.location.city}, ${c.location.state}`:'Location not verified';
function cdsLink(c){return c.resources['CDS index']&&!c.cds.source_url?sourceLink(c.resources['CDS index'],'CDS index ↗'):c.cds.source_url?sourceLink(c.cds.source_url,'Common Data Set ↗'):c.cds.sat.source_url?sourceLink(c.cds.sat.source_url,'Common Data Set ↗'):'<span class="muted">CDS not yet located</span>';}
function decision(c,round){return c.decision_dates?.[round]?.date||'Not verified';}
function trackerCard(c){
 const t=applications[c.id]||{stage:'Planning',round:'',due:'',notes:''};
 return `<article class="tracker-card" id="plan-${c.id}" tabindex="-1"><div class="tracker-head"><div class="college-name">${titleCell(c)}</div>${saveButton(c,true)}</div><div class="tracker-fields"><label>Application round<select data-track="round" data-id="${c.id}"><option value="">Choose round</option>${Object.entries(applicationRounds).filter(([key])=>offered(c[key])||t.round===key).map(([key,label])=>`<option value="${key}" ${t.round===key?'selected':''}>${label}</option>`).join('')}</select></label><label>Progress<select data-track="stage" data-id="${c.id}">${applicationStages.map(stage=>`<option ${stage===t.stage?'selected':''}>${stage}</option>`).join('')}</select></label><label>My due date<input type="date" data-track="due" data-id="${c.id}" value="${esc(t.due)}"></label></div><div class="tracker-dates"><p><span>Application deadline</span><strong>${t.round?esc(shortDate(c[t.round])):'Choose a round'}</strong></p><p><span>Decision expected</span><strong>${t.round?esc(decision(c,t.round)):'Choose a round'}</strong></p></div>${englishPanel(c)}
<details class="plan-writing"><summary>Supplemental essays</summary>${writing(c)}</details><fieldset class="picker"><legend>My checklist · mark complete or waived</legend>${applicationTasks.map(task=>`<label><input type="checkbox" data-id="${c.id}" data-track="tasks" value="${task}" ${t.tasks?.includes(task)?'checked':''}>${task}</label>`).join('')}</fieldset><label class="tracker-notes">My notes<textarea data-track="notes" data-id="${c.id}" maxlength="500" rows="2" placeholder="Essays, recommendations, questions…">${esc(t.notes)}</textarea></label><div class="tracker-links">${sourceLink(c.deadline_source,'Official requirements ↗')}${cdsLink(c)}</div></article>`;
}
const usd=value=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(value);
const score=value=>value===null?'<span aria-label="Unverified" title="Unverified">—</span>':String(value);
const pdfLink=(url,page,label)=>url?sourceLink(url.split('#')[0]+(page?'#page='+page:''),label):'';
function aidCell(c){const x=c.cds;return x.average_institutional_aid_usd===null?'<span class="muted">Unverified</span>':`<strong>${usd(x.average_institutional_aid_usd)}</strong><small class="data-caption">${esc(x.aid_year)} · ${esc(x.aid_basis)}${x.status==='reported_with_caveat'?' · See caveat':''}</small>`;}
function cdsDetails(c){
 const x=c.cds,s=x.sat,f=c.financial_planning;
 return `<h3>Common Data Set: international aid</h3><p>${aidCell(c)}</p><p class="detail-caption">H6: institutional aid per aided nonresident undergraduate, across class years. This is not the average for every international applicant or a promised first-year award.</p>${x.average_institutional_aid_usd!==null?`<dl class="detail-list"><div><dt>CDS report</dt><dd>${esc(x.report_year)}</dd></div><div><dt>Aid recipients</dt><dd>${x.aid_recipients}</dd></div><div><dt>Total institutional aid reported</dt><dd>${x.total_institutional_aid_usd===null?'Unverified':usd(x.total_institutional_aid_usd)}</dd></div></dl>`:''}<p>${esc(x.note)}</p>${x.checked_date?`<p class="detail-caption">CDS evidence checked ${esc(x.checked_date)}.</p>`:''}${aidMismatch(x)?'<p class="data-warning">Reported count, mean and total do not reconcile within normal rounding. Values are shown as published; confirm with the college.</p>':''}${pdfLink(x.source_url,x.h6_pages[0],'Official CDS / H6 source')}${x.additional_h6?`<p>${esc(x.additional_h6.note)} ${pdfLink(x.additional_h6.url,x.additional_h6.page,'Additional H6 report')}</p>`:''}<h3>Average high school GPA</h3><p>${x.gpa?esc(x.gpa.average)+' · '+esc(x.gpa.cohort)+' · Enrolled first-year GPA submitters. '+pdfLink(x.gpa.source_url,x.gpa.page,'CDS C12 ↗'):'No verified average'}</p><h3>SAT percentiles</h3><p class="detail-caption">${esc(s.cohort||'Cohort not transcribed')} · ${esc(s.population)}. These are not international-only accepted-student scores or minimum requirements.</p><div class="sat-scores">${['p25','p50','p75'].map((p,i)=>`<div><span>${[25,50,75][i]}th percentile</span><strong>${score(s.composite[p])}</strong></div>`).join('')}</div>${s.composite.p25!==null?`<p>Reading & writing: ${score(s.reading_writing.p25)} / ${score(s.reading_writing.p50)} / ${score(s.reading_writing.p75)}<br>Math: ${score(s.math.p25)} / ${score(s.math.p50)} / ${score(s.math.p75)}</p>`:''}${s.submission_percent!==null?`<p class="detail-caption">${s.submission_percent}% of the entering cohort submitted SAT scores.</p>`:''}${pdfLink(s.source_url,s.page,'Official C9 SAT source')}<h3>Family contribution & affordability</h3><p>${esc(f.note)}</p>${f.published_contribution_usd!==null?`<p><strong>${usd(f.published_contribution_usd)} annually</strong> — ${esc(f.contribution_basis)}.</p>${sourceLink(f.source_url,'Published financial expectation')}`:''}<p class="detail-caption">Use your actual resources and the college’s current cost of attendance. Historical H6 averages do not establish your net cost or an admissions-safe contribution.</p>`;
}
function documentDetails(c){const x=c.documents;return `<p class="detail-caption">${x.status==='not_reviewed'?'College-specific checklist not yet transcribed':x.status==='partial'?'Partial official checklist':'Official checklist reviewed'}</p><p>${esc(x.note)}</p>${x.checked_date?`<p class="detail-caption">CDS evidence checked ${esc(x.checked_date)}.</p>`:''}${x.source_urls.map((url,i)=>sourceLink(url,`Official checklist ${i+1}`)).join(' · ')}${['admission','financial'].map(k=>x[k].length?`<h4>${({admission:'Admission materials',financial:'Financial aid / finances',visa:'Immigration documents'})[k]}</h4><ul>${x[k].map(item=>`<li>${esc(item)}</li>`).join('')}</ul>`:'').join('')}`;}

let profile={};
const personal=$('my-profile');
personal.onsubmit=e=>{
 e.preventDefault();
 profile={strict:personal.elements.strict.checked};
 for(const key of ['sat','gpa','need','ielts','det']){
   const field=personal.elements[key];
   if(field.value!=='')profile[key]=field.valueAsNumber;
 }
 page=1;render();
};
personal.onreset=()=>{profile={};page=1;render();};
function matchText(c){
 return comparisons(c,profile).map(r=>'<small class="benchmark">'+(r.value?sourceLink(r.url,r.label+' · '+r.value):r.label+' · No data')+'</small>').join('');
}
function programLine(c){
 const p=programs[c.id],major=$('major').value;
 return major&&p?.majors.includes(major)?'<small class="benchmark">'+sourceLink(p.links?.[major]||p.source,major+' ↗')+'</small>':'';
}
function programDetails(c){
 const p=programs[c.id];
 if(!p)return '';
 const heading=p.structure==='individualized'?'Individualized curriculum':p.structure==='integrated'?'Integrated curriculum':p.majors.length?'Selected programs':'College status';
 const links=p.majors.map(field=>sourceLink(p.links?.[field]||p.source,field)).join(' · ');
 return '<div class="programs"><strong>'+heading+'</strong><br>'+(links||sourceLink(p.source,'Closure information ↗'))+(p.note?'<p>'+esc(p.note)+'</p>':'')+'</div>';
}
function reviewLabel(c){
 const status=c.verification_status;
 if(!status.startsWith('Review'))return '';
 const issue=status.includes('conflicting')?'Conflicting dates or instructions':
  status.includes('earlier-cycle')?'Earlier application cycle':
  status.includes('entry year')?'Entry year unconfirmed':
  status.includes('unavailable')?'Unavailable for this intake':
  status.includes('eligibility')?'Check eligibility':
  status.includes('income year')?'Check aid documents':
  status.includes('funding / documents')?'Check funding and documents':'Partial information';
 return '<small class="review-label" title="'+esc(status)+'">'+issue+'</small>';
}
function titleCell(c){return `<span class="rank">${String(c.rank).padStart(2,'0')}</span><div><button class="college-title" data-college="${c.rank}"><span class="campus-mark ${c.id}" aria-hidden="true"></span>${esc(c.college)}</button>${programLine(c)}${matchText(c)}${c.location.city?'<small class="college-location">'+esc(locationLabel(c))+'</small>':''}${reviewLabel(c)}</div>`;}
function compare(list){
  if(list.length<2)return '';
  const group=list.filter(c=>comparing.has(c.id));
 const picker='<fieldset class="picker"><legend>Compare up to five tracked colleges</legend>'+list.map(c=>'<label><input type="checkbox" data-compare="'+c.id+'" '+(comparing.has(c.id)?'checked':comparing.size>=5?'disabled':'')+'>'+esc(c.college)+'</label>').join('')+'</fieldset>';
 if(group.length<2)return picker;
  const rows=[
    ['Location',locationLabel],
    ['Indexed majors',c=>programs[c.id]?.majors.join(', ')||programs[c.id]?.note],
    ['Application cycle',c=>c.verification_status],
    ['Aid deadline',c=>c.financial_aid_deadline],
    ['English policy',c=>c.english?.policy],
    ['Merit aid',c=>c.international_merit_status],
    ['Average aid',c=>c.cds.average_institutional_aid_usd==null?'':usd(c.cds.average_institutional_aid_usd)+' · '+c.cds.aid_year],
    ['Average GPA',c=>c.cds.gpa?c.cds.gpa.average+' · '+c.cds.gpa.cohort:''],
    ['SAT middle 50%',c=>{const x=c.cds.sat.composite;return x.p25&&x.p75?x.p25+'–'+x.p75+' · '+c.cds.sat.cohort:''}],
    ...['ed_i','ed_ii','ea_i','ea_ii','regular_or_other'].map((key,i)=>[['ED I','ED II','EA I','EA II','Regular / other'][i],c=>c[key]])
  ];
  return picker+`<details open class="match-table"><summary>Compare ${group.length} tracked colleges</summary>
  <p>Use filters to narrow the list. Aid covers aided nonresident undergraduates. SAT covers enrolled score submitters of all nationalities.</p>
  <div tabindex="0" role="region" aria-label="College comparison"><table><thead><tr><th>College</th>${group.map(c=>'<th scope="col">'+esc(c.college)+'</th>').join('')}</tr></thead>
  <tbody>${rows.map(([label,get])=>'<tr><th scope="row">'+label+'</th>'+group.map(c=>'<td>'+esc(get(c)||'Unknown')+'</td>').join('')+'</tr>').join('')}</tbody></table></div></details>`;
}
function render(){
  if(!colleges.length)return;
  const current=view(), pool=selectColleges(colleges,filters(),saved);
  const active=comparisons(colleges[0],profile).length>0;
  const passed=active?pool.filter(c=>comparisons(c,profile).every(r=>r.meets===true)):[];
  const covered=active?pool.filter(c=>comparisons(c,profile).every(r=>r.meets!==null)).length:0;
  const matches=active&&profile.strict?passed:pool;
  if(current==='shortlist')for(const id of comparing)if(!matches.some(c=>c.id===id))comparing.delete(id);
  $('match-count').textContent=active?passed.length+' meet all benchmarks · '+covered+' of '+pool.length+' have all requested figures. Profile stays on this page.':'';
  const pages=Math.max(1,Math.ceil(matches.length/25));
  const {major,aidFloor,region}=filters();
  const extraCount=[major,region,aidFloor].filter(Boolean).length;
  $('finder-count').textContent=extraCount?' ('+extraCount+')':'';
  $('profile-state').textContent=active?' •':'';
  $('coverage').textContent=[
    major ? major+' · '+colleges.filter(c=>programs[c.id]?.majors.includes(major)).length+' colleges before other filters.' : 'Programs indexed at '+Object.values(programs).filter(p=>p.majors.length).length+' colleges.',
    'Some catalogs are incomplete. Check the college website if a major is missing.',
    aidFloor ? 'Historical averages for aided nonresident undergraduates. Missing averages excluded. Individual awards vary.' : '',
    region ? 'Only confirmed state matches appear.' : ''
  ].join(' ');
  page=Math.min(page,pages);
  const shown=matches.slice((page-1)*25,page*25);
  shown.forEach(loadMarks);activeFilters();
  const titles={
    colleges:'Liberal arts <em>colleges</em>',
    deadlines:'Application <em>deadlines</em>',
    funding:'International <em>funding</em>',
    data:'SAT scores <em>&amp; aid</em>',
    shortlist:'My <em>applications</em>'
  };
  if($('page-title').dataset.view!==current){
    $('page-title').innerHTML=titles[current];
    $('page-title').dataset.view=current;
  }
  document.querySelector('main').classList.toggle('empty-tracker',current==='shortlist'&&!saved.size);
  $('spread').hidden=current!=='colleges'||matches.length<2;
  $('view-kicker').textContent=current==='colleges'&&!$('order').value?'Niche 2027 ranking':'';
  $('directory-title').textContent=matches.length+(current==='shortlist'?(matches.length===1?' liberal arts college':' liberal arts colleges'):matches.length===1?' college':' colleges');
  $('view-description').textContent=current==='data'?'SAT scores include enrolled test takers of all nationalities. Aid averages cover nonresident recipients across all years.':current==='shortlist'?(session?'Private to your account.':ready?'Guest plans stay in this browser.':'Connecting…'):'';
  const count=['round','merit','rank','city'].filter(id=>$(id).value).length+Number($('review').checked)+Number($('cds-only').checked)+Number($('complete').checked);
  $('filter-label').textContent=count?'Filters ('+count+')':'Filters';
  $('apply-filters').dataset.count=matches.length;resultsAction();
  $('saved-count').textContent=(saved.size+universityTrackedCount())||'';
  $('order').closest('label').title='Missing values appear last. Aid is historical and covers aided nonresident undergraduates.';
  document.querySelectorAll('nav a').forEach(a=>{if(a.hash==='#'+current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  let result='';
  if(!matches.length) result=`<div class="empty"><h3>${current==='shortlist'&&!saved.size?'No tracked applications yet':'No colleges match these filters.'}</h3><p>${current==='shortlist'&&!saved.size?'Track a college or university to plan dates and keep notes.':'Try another keyword or reset your filters.'}</p><button data-empty-reset type="button">${current==='shortlist'&&!saved.size?'Browse colleges':'Reset filters'}</button>${current==='shortlist'&&!saved.size?'<a class="empty-universities" href="#universities">Browse universities</a>':''}</div>`;
  else if(current==='shortlist') {
    const completed=matches.filter(c=>['Submitted','Awaiting decision','Accepted','Waitlisted','Deferred','Declined'].includes(applications[c.id]?.stage)).length;
    const now=new Date();
    const today=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
    const upcoming=matches.filter(c=>applications[c.id]?.due>=today && ['Planning','Preparing'].includes(applications[c.id].stage)).sort((a,b)=>applications[a.id].due.localeCompare(applications[b.id].due))[0];
    result=`${compare(matches)}<div class="tracker-summary"><span><strong>${matches.length}</strong> tracked</span><span><strong>${completed}</strong> submitted / results</span><span>Next personal due date <strong>${upcoming?esc(applications[upcoming.id].due):'Not set'}</strong></span></div><div class="tracker-list">${shown.map(trackerCard).join('')}</div>`;
  }
  else if(current==='data') result='<div class="table-scroll" role="region" aria-label="CDS aid and SAT comparison" tabindex="0"><table role="table" class="cds-table"><thead><tr><th scope="col">College</th><th scope="col">Avg international aid <span>Aided undergraduates</span></th><th scope="col">SAT 25th</th><th scope="col">SAT 50th</th><th scope="col">SAT 75th</th><th scope="col">Entering class</th><th scope="col"><span class="sr-only">Shortlist</span></th></tr></thead><tbody>'+shown.map(c=>`<tr role="row"><th scope="row" role="rowheader"><div class="college-name">${titleCell(c)}</div></th><td role="cell" data-label="Average international aid">${aidCell(c)}</td>${['p25','p50','p75'].map((p,i)=>`<td role="cell" data-label="SAT ${[25,50,75][i]}th">${score(c.cds.sat.composite[p])}</td>`).join('')}<td role="cell" data-label="SAT cohort">${esc(c.cds.sat.cohort||'SAT unverified')}</td><td role="cell" class="save-cell">${saveButton(c)}</td></tr>`).join('')+'</tbody></table></div>';
  else if(current==='colleges'){
    const fields=Object.keys(applicationRounds);
    result=roundKey+`<div class="college-grid"><div class="column-head" aria-hidden="true"><span>College</span><span>ED I</span><span>ED II</span><span>EA I</span><span>EA II</span><span>RD</span><span>Source</span><span class="plan-column">Plan</span></div>`+shown.map(c=>{
      const merit=c.international_merit_status;
      return `<article class="college-card"><div class="college-name">${titleCell(c)}</div>
        <dl class="card-dates">${fields.map(key=>`<div class="${key===$('round').value?'chosen':''}"><dt>${key==='regular_or_other'?'RD':applicationRounds[key]}</dt><dd>${dateCell(compactDate(c[key]))}</dd></div>`).join('')}</dl>
        <p class="card-merit">${c.operating_status.startsWith('Closure')?esc(c.operating_status):merit==='Available'?'Merit scholarships':merit==='Not offered (general merit)'?'No general merit aid':'Merit aid unconfirmed'}</p>
        <div class="card-bottom">${c.cds.source_url||c.cds.sat.source_url||c.resources['CDS index']?cdsLink(c).replace('Common Data Set ↗','CDS ↗'):'<span class="muted">Pending</span>'}</div>${saveButton(c)}</article>`;
    }).join('')+'</div>';
  }
  else if(current==='funding') result='<div class="funding-list">'+shown.map(c=>`<article class="funding-row"><div class="college-name">${titleCell(c)}</div><div class="funding-copy"><p>${esc(c.international_funding)}</p><p class="aid-note"><strong>Average international aid</strong> · ${aidCell(c)}</p><p class="aid-note"><strong>Scholarship timing:</strong> ${esc(c.scholarship_priority_or_supplement_deadline)}</p><button class="details-link" data-college="${c.rank}">Funding details ↗</button></div>${saveButton(c)}</article>`).join('')+'</div>';
  else {
    const key=$('round').value||'regular_or_other';
    result=roundKey+`<div class="table-scroll" tabindex="0"><table class="deadlines-table"><thead><tr><th>College</th>${rounds.map(([,label])=>`<th>${label}</th>`).join('')}<th>${key==='regular_or_other'?'RD':applicationRounds[key]} result</th><th>Sources</th><th>Plan</th></tr></thead><tbody>${shown.map(c=>`<tr><th scope="row"><div class="college-name">${titleCell(c)}</div></th>${rounds.map(([k,label])=>`<td data-label="${label}">${dateCell(c[k])}</td>`).join('')}<td data-label="${applicationRounds[key]} result">${c[key]==='—'?roundOff:esc(decision(c,key))}</td><td data-label="Sources">${cdsLink(c).replace('Common Data Set ↗','CDS ↗')}</td><td class="save-cell">${saveButton(c)}</td></tr>`).join('')}</tbody></table></div>`;
  }
  $('results').innerHTML=result;$('results').setAttribute('aria-busy','false');
  document.dispatchEvent(new Event('navora-render'));
  $('pagination').hidden=!matches.length;$('previous').disabled=page===1;$('next').disabled=page===pages;
  $('range').textContent=matches.length?`${(page-1)*25+1}–${Math.min(page*25,matches.length)} of ${matches.length} colleges`:'';
  $('page-number').textContent=`${page} / ${pages}`;$('result-status').textContent=`${matches.length} colleges found`;
}
function reset(){personal.reset();$('subject-search').value='';$('subject-search').oninput?.();for(const id of ['order','search','round','merit','rank','city','major','region','aidFloor'])$(id).value='';$('complete').checked=false;$('review').checked=false;$('cds-only').checked=false;page=1;syncFilterUrl();render();}
let guest,session,ready=false,accountInitialized=false;
const moveGuest=$('move-guest');
$('account').addEventListener('click',event=>{
 if(session?.pending&&event.target.matches('#logout,#delete-account')&&!confirm('Your tracker is still saving. Unsynced changes could be lost. Continue?')){
  event.stopPropagation();
 }
},true);
function syncMessage(text){
 $('sync-state').textContent=text;
 $('sync-state').hidden=!text;
}
function refreshTracker(){
 render();
 const button=$('college-dialog').querySelector('[data-save]');
 if(button)button.outerHTML=saveButton(colleges.find(c=>c.rank===Number(button.dataset.save)));
}
function switchTracker(user,service){
 // Resolving the initial guest session is not an identity change.
 if(accountInitialized||user)document.dispatchEvent(new Event('navora-identity'));
 accountInitialized=true;
 clearTimeout(notesTimer);notesTimer=null;
 session?.stop();
 comparing.clear();
 moveGuest.hidden=true;
 ready=!user;
 saved=user?new Set():guest.saved;
 applications=user?{}:guest.applications;
 session=null;
 syncMessage(user?'Loading your tracker…':'');
 refreshTracker();
 if(!user)return;
 const current=session={user,service,pending:0};
 const ids=new Set(colleges.map(c=>c.id));
 current.stop=service.watch(user,(records,cached)=>{
  if(session!==current)return;
  if(cached){syncMessage('Waiting for a connection…');return}
  if(!current.pending&&!current.failed)syncMessage('');
  moveGuest.hidden=!guest.saved.size;
  const next=cleanApplications(records,ids);
  if(ready&&JSON.stringify(next)===JSON.stringify(applications))return;
  ready=true;
  const active=document.activeElement;
  const draft=active.dataset.track==='notes'&&active.value!==applications[active.dataset.id]?.notes;
  applications=next;
  saved=new Set(colleges.filter(c=>Object.hasOwn(next,c.id)).map(c=>c.rank));
  refreshTracker();
  if(draft){
   const area=$('plan-'+active.dataset.id)?.querySelector('textarea');
   if(area){
    area.value=active.value;
    area.focus({preventScroll:true});
    area.setSelectionRange(active.selectionStart,active.selectionEnd);
    area.dispatchEvent(new Event('input',{bubbles:true}));
   }
  }
 },()=>{
  if(session!==current)return;
  ready=false;moveGuest.hidden=true;
  saved.clear();applications={};refreshTracker();
  syncMessage('Tracker unavailable. Reload to reconnect.');
 });
}
async function write(current,action){
 current.pending++;
 syncMessage('Saving…');
 try{
  await action();
  return session===current;
 }catch{
  current.failed=true;
  return false;
 }finally{
  current.pending--;
  if(session===current&&!current.pending)syncMessage(current.failed?'Some changes did not sync. Copy unsaved notes before reloading.':'');
 }
}
window.addEventListener('beforeunload',event=>{
 if(session?.pending||notesTimer){event.preventDefault();event.returnValue=true}
});
function initialPlan(id){
 return cleanApplications({[id]:{}},new Set([id]))[id];
}
moveGuest.onclick=async()=>{
 const current=session;
 if(!current||!ready||!confirm('Move guest colleges and their notes into your account? Only do this on your own device. Existing account plans will be skipped and kept in guest storage.'))return;
 moveGuest.disabled=true;
 const ok=await write(current,async()=>{
  for(const c of colleges){
   if(current!==session)return;
   if(!guest.saved.has(c.rank))continue;
   if(!await current.service.add(current.user,c.id,guest.applications[c.id]||initialPlan(c.id)))continue;
   if(current!==session)return;
   guest.saved.delete(c.rank);
   delete guest.applications[c.id];
   localStorage.setItem('navora-applications',JSON.stringify(guest.applications));
   persistSaved(guest.saved);
  }
 });
 moveGuest.disabled=false;
 if(session!==current)return;
 moveGuest.hidden=!guest.saved.size;
 $('account-status').textContent=!ok?'Move incomplete. Check your tracker.':guest.saved.size?'Duplicates stayed in guest storage.':'Guest plans moved.';
};
async function track(rank,remove){
 if(!ready)return;
 const current=session;
 const c=colleges.find(c=>c.rank===rank);
 if(remove){
  if((current||applications[c.id])&&!confirm('Remove '+c.college+' and delete its checklist, dates and notes '+(current?'on all devices?':'from this browser?')))return;
  if(current){
   await write(current,()=>current.service.drop(current.user,c.id));
   return;
  }
  delete applications[c.id];
  try{localStorage.setItem('navora-applications',JSON.stringify(applications));}catch{notice('Could not erase the saved application. Check browser storage.');return;}
  comparing.delete(c.id);saved.delete(rank);persistSaved();render();$('directory-title').focus();return;}
 if(current){
  if(!saved.has(rank)&&!await write(current,()=>current.service.add(current.user,c.id,initialPlan(c.id))))return;
  saved.add(rank);
 }else{saved.add(rank);persistSaved();}
 if($('college-dialog').open)$('college-dialog').close();
 const destination=new URL(location.href);destination.searchParams.delete('college');destination.hash='shortlist';
 if(view()!=='shortlist')history.pushState(null,'',destination);
 const list=selectColleges(colleges,filters(),saved).filter(c=>!profile.strict||comparisons(c,profile).every(r=>r.meets===true));
 page=Math.max(1,1+Math.floor(list.indexOf(c)/25));
 render();
 const plan=$('plan-'+c.id);
 if(!plan){notice('Tracked. Reset filters to see this application.');return;}
 plan.focus({preventScroll:true});plan.scrollIntoView({block:'center'});
}
let notesTimer;
document.addEventListener('input',event=>{
 const area=event.target;
 if(!session||area.dataset.track!=='notes')return;
 clearTimeout(notesTimer);notesTimer=null;
 const current=session;
 notesTimer=setTimeout(()=>{
  notesTimer=null;
  if(current===session&&area.isConnected)area.dispatchEvent(new Event('change',{bubbles:true}));
 },500);
});
document.addEventListener('change',event=>{
 const compareId=event.target.dataset.compare;
 if(compareId){
  if(event.target.checked&&comparing.size<5)comparing.add(compareId);else comparing.delete(compareId);
  render();document.querySelector('[data-compare="'+compareId+'"]')?.focus({preventScroll:true});return;
 }
 const target=event.target.closest('[data-track]');if(!target)return;
 const c=colleges.find(c=>c.id===target.dataset.id);if(!c||!saved.has(c.rank))return;
 if(target.dataset.track==='notes'){
  clearTimeout(notesTimer);notesTimer=null;
  if(applications[c.id]?.notes===target.value)return;
 }
 const fieldValue=target.dataset.track==='tasks'?[...target.closest('fieldset').querySelectorAll(':checked')].map(input=>input.value):target.value;
 const value={...(applications[c.id]||{}),[target.dataset.track]:fieldValue};
 applications[c.id]=cleanApplications({[c.id]:value},new Set([c.id]))[c.id];
 if(session){
  const current=session,field=target.dataset.track;
  const patch={[field]:applications[c.id][field]};
  write(current,()=>current.service.edit(current.user,c.id,patch));
 }else try{localStorage.setItem('navora-applications',JSON.stringify(applications));}catch{notice('Tracker changes could not be saved to this browser. They remain available during this visit.');}
 if(target.dataset.track==='round'||target.dataset.track==='due'||target.dataset.track==='stage'){
  const field=target.dataset.track;render();document.querySelector(`[data-id="${c.id}"][data-track="${field}"]`)?.focus({preventScroll:true});
 }
});
const originalTitle=document.title;
function restoreCollege(){
 const id=new URL(location.href).searchParams.get('college');
 const c=colleges.find(c=>c.id===id);
 if(c)showCollege(c.rank);
 else if($('college-dialog').open)$('college-dialog').close();
}
$('college-dialog').addEventListener('close',()=>{
 if($('college-dialog').open)return;
 $('college-content').replaceChildren();
 document.title=originalTitle;
 const url=new URL(location.href);url.searchParams.delete('college');
 history.replaceState(null,'',url);
});
function showCollege(rank,open=true){
  const c=colleges.find(c=>c.rank===rank);if(!c)return;
  loadMarks(c);
  document.title=c.college+' · Navora';
  const permalink=new URL('colleges/'+c.id+'/',location.href);
  const metrics=evidence(c);
  const facts=metrics.filter(m=>m.known).map(m=>{
    const value=m.label==='SAT'?c.cds.sat.composite.p25+'–'+c.cds.sat.composite.p75:m.label==='GPA'?c.cds.gpa?.average:usd(c.cds.average_institutional_aid_usd);
    return '<div><dt>'+esc(m.label)+'</dt><dd>'+esc(value)+'<small>'+pdfLink(m.url,m.page,m.year+' ↗')+'</small></dd></div>';
  }).join('');
  $('dialog-rank').textContent=`Niche 2027 · ${c.ranking_position_only?'List position':'Rank'} ${c.rank}`;
  const missing=metrics.filter(m=>!m.known).map(m=>m.label).join(', ');
  const sourceStatus=c.verification_status.startsWith('Review')?reviewLabel(c):'';
  $('college-content').innerHTML=`<h2 id="dialog-title"><span class="campus-mark ${c.id}" aria-hidden="true"></span>${esc(c.college)}</h2>
  <p class="profile-place">${esc(locationLabel(c))}</p>${programLine(c)}
  <div class="detail-actions">${saveButton(c)}<a href="${esc(permalink.href)}" target="_blank" rel="noopener">Full profile ↗</a>${sourceLink(c.deadline_source,'Admissions ↗')}${cdsLink(c)}</div>
  <nav class="profile-jumps" aria-label="College profile sections">${['Dates','Funding','English','Documents','CDS','Sources'].map(label=>'<button type="button" data-profile-jump="'+label+'">'+label+'</button>').join('')}</nav>
  ${facts?'<dl class="facts">'+facts+'</dl><p class="detail-caption">SAT middle 50% and GPA refer to enrolled students. Aid averages cover nonresident recipients.</p>':''}
  ${missing?'<p class="missing-data">Unverified: '+esc(missing)+'</p>':''}
  <section class="funding-focus"><h3>International funding</h3>
<p>${esc(c.international_funding)}</p>
${sourceLink(c.international_aid_source,'Funding requirements ↗')}</section>
<div class="applicant-guide"><details open><summary>${icon('deadlines')}Deadlines & decisions</summary>
<p class="detail-caption">${sourceStatus||'Fall 2027 entry'} · Confirm dates with admissions.</p>
<table class="round-table"><thead><tr><th>Round</th><th>Apply by</th><th>Decision</th></tr></thead><tbody>
${rounds.map(([k,label])=>`<tr><th scope="row">${label}</th><td>${dateCell(c[k])}</td><td>${c.decision_dates[k]?sourceLink(c.decision_dates[k].source_url,decision(c,k)):c[k]==='—'?roundOff:'Check'}</td></tr>`).join('')}</tbody></table>
${roundKey}${sourceLink(c.deadline_source,'Official application calendar ↗')}</details>
${englishPanel(c)}
<details class="plan-writing"><summary>${icon('essay')}Essays · ${esc(c.writing?.status||'Check requirements')}</summary>${writing(c)}</details>

<details><summary>${icon('cost')}Estimate family costs</summary>
<form id="family-cost"><label>Annual cost of attendance (USD)<input name="cost" type="number" min="1" required></label>
<label>Confirmed grants and scholarships (USD)<input name="grants" type="number" min="0" required></label>
<label>Available family funds (USD)<input name="family" type="number" min="0" value="0" required></label>
<label>Other annual expenses outside the total (USD)<input name="extra" type="number" min="0" value="0" required></label>
<button class="save-button" type="submit">Calculate</button><output aria-live="polite"></output></form>
<p>Each college calculates your family contribution separately. Average aid includes other students’ awards.</p></details>
<details><summary>${icon('merit')}Aid & scholarship deadlines</summary><dl class="detail-list"><div><dt>Financial aid deadline</dt><dd>${esc(c.financial_aid_deadline)}</dd></div><div><dt>Scholarship timing</dt><dd>${esc(c.scholarship_priority_or_supplement_deadline)}</dd></div></dl></details>
<details><summary>${icon('program')}Programs & eligibility · ${programs[c.id]?.majors.length||0} indexed</summary>
${programDetails(c)}
<p>${c.operating_status.startsWith('Closure')?esc(c.operating_status):'Check that your intended major is offered and open to international first-year applicants for fall 2027.'}</p>
${sourceLink(c.deadline_source,'Admissions requirements ↗')} ${Object.entries(c.resources).filter(([k])=>!['Costs','CDS index'].includes(k)).map(([k,u])=>sourceLink(u,k+' ↗')).join(' · ')}</details>
<details><summary>${icon('funding')}Annual cost & funding gap</summary>
<p>${esc(c.cost_note||"Annual cost pending verification.")} ${sourceLink(c.resources.Costs,"Official costs ↗")}</p>
<p>Confirm tuition, fees, housing, meals, health insurance, books and travel for your entry year. Subtract confirmed grants and available funds. Check which awards renew each year.</p>
<p>${sourceLink(c.international_aid_source,'College funding page ↗')} · <a href="#budget" id="open-budget">Estimate my funding gap</a></p></details>
<details class="detail-section"><summary>${icon('file')}Documents · ${c.documents.status==="partial"?"Partial checklist":c.documents.status==="verified"?"Reviewed":"Check with college"}</summary>${documentDetails(c)}</details><details><summary>${icon('visa')}Visa & I-20</summary><p>Ask the international office which financial documents it needs for your I-20 and when they’re due.</p>${c.documents.visa.map(item=>`<p>${esc(item)}</p>`).join('')}<p>${sourceLink(c.deadline_source,'Admissions ↗')}</p></details></div><details class="detail-section"><summary>${icon('data')}Common Data Set · aid & SAT</summary>${cdsDetails(c)}</details><details class="detail-section"><summary>${icon('source')}Sources & notes</summary><section class="source-note"><h3>What to confirm</h3><p>${esc(c.verification_status)}</p><p>${esc(c.notes)}</p><p class="detail-caption">${esc(c.cycle_evidence)}. Admission/funding source check: ${esc(c.checked_date)}.</p></section><h3>Go to the source</h3><div class="source-links">${sourceLink(c.location?.source_url,'Location')}${sourceLink(c.resources['CDS index'],'All CDS reports')}${sourceLink(c.deadline_source,'Admissions & deadlines')}${sourceLink(c.international_aid_source,'International funding')}${(c.additional_official_sources||[]).map((u,i)=>sourceLink(u,`Additional official source ${i+1}`)).join('')}${sourceLink(c.ranking_source,'Niche ranking')}</div></details>`;
  const sections={'Dates':'.applicant-guide>details','Funding':'.funding-focus','English':'.plan-english','Documents':'.applicant-guide>.detail-section','CDS':'#college-content>details.detail-section','Sources':'#college-content>details.detail-section:last-child'};
  for(const button of $('college-content').querySelectorAll('[data-profile-jump]'))button.onclick=()=>{
   const target=$('college-content').querySelector(sections[button.dataset.profileJump]);
   if(target.tagName==='DETAILS')target.open=true;
   const heading=target.querySelector('summary,h3');if(heading.tagName!=='SUMMARY')heading.tabIndex=-1;heading.focus({preventScroll:true});
   target.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
  };
  $('family-cost').onsubmit=event=>{
    event.preventDefault();
    const form=event.currentTarget;
    const {cost,grants,extra,family}=form.elements;
    const net=fundingGap(cost.valueAsNumber+extra.valueAsNumber,grants.valueAsNumber);
    form.querySelector('output').textContent='After grants: '+usd(net)+' per year · Remaining gap: '+usd(Math.max(0,net-family.valueAsNumber));
  };
  $('family-cost').oninput=event=>event.currentTarget.querySelector('output').textContent='';
  $('open-budget').onclick=()=>{$('college-dialog').close();$('annual-cost').focus();};
  if(open){if(!$('college-dialog').open)$('college-dialog').showModal();$('college-dialog').scrollTop=0;}
}
document.addEventListener('click',event=>{
  const detail=event.target.closest('[data-college]'),save=event.target.closest('[data-save]');
  const card=event.target.closest('.college-card');
  const clear=event.target.closest('[data-clear]');
  if(clear){
    const input=$(clear.dataset.clear);
    if(input.type==='checkbox')input.checked=false;else input.value='';
    input.dispatchEvent(new Event('change'));$('directory-title').focus();return;
  }
  if(detail){
    const c=colleges.find(c=>c.rank===Number(detail.dataset.college));
    const url=new URL(location.href);url.searchParams.set('college',c.id);
    history.pushState(null,'',url);showCollege(c.rank);
  }
  else if(card&&!event.target.closest('button,a')&&!window.getSelection().toString())card.querySelector('[data-college]').click();
  if(save)track(Number(save.dataset.save),save.hasAttribute('data-remove'));
  if(event.target.closest('[data-empty-reset]')){reset();if(view()==='shortlist'&&!saved.size)location.hash='colleges';}
});
for(const id of ['order','search','round','merit','rank','city','major','region','aidFloor','review','cds-only','complete'])$(id).addEventListener(id==='search'?'input':'change',()=>{page=1;syncFilterUrl();render();});
$('shortcut').textContent=/Mac|iPhone|iPad/.test(navigator.platform)?'⌘ K':'Ctrl K';
document.addEventListener('keydown',event=>{
 if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'&&!document.querySelector('dialog[open]')){
  event.preventDefault();
  const field=$(location.hash==='#universities'?'uni-search':'search');field.focus();field.select();
 }
});
$('spread').onclick=event=>{
 const button=event.currentTarget;
 button.setAttribute('aria-pressed',String(button.getAttribute('aria-pressed')!=='true'));
};
function resultsAction(){
 const action=$('apply-filters'),count=Number(action.dataset.count||0);
 action.textContent=!$('profile-panel').hidden?'Apply & show results':'Show '+count+' '+(count===1?'college':'colleges');
}
const controls=document.querySelectorAll('.toolbar [aria-controls]');
for(const button of controls)button.onclick=()=>{
  const opening=button.getAttribute('aria-expanded')==='false';
  for(const control of controls){
    const expanded=opening&&control===button;
    control.setAttribute('aria-expanded',String(expanded));
    $(control.getAttribute('aria-controls')).hidden=!expanded;
  }
  resultsAction();
};
$('apply-filters').onclick=()=>{
 if(!$('profile-panel').hidden){if(!personal.reportValidity())return;personal.requestSubmit()}
 for(const control of controls){control.setAttribute('aria-expanded','false');$(control.getAttribute('aria-controls')).hidden=true}
 resultsAction();$('directory-title').focus({preventScroll:true});$('directory-title').scrollIntoView({block:'start'});
};
$('reset').addEventListener('click',reset);
$('show-review').addEventListener('click',()=>{$('review').checked=true;page=1;syncFilterUrl();render();$('directory-title').focus({preventScroll:true});});
$('previous').addEventListener('click',()=>{page--;render();$('directory-title').scrollIntoView({block:'start'});});
$('next').addEventListener('click',()=>{page++;render();$('directory-title').scrollIntoView({block:'start'});});
$('close-dialog').addEventListener('click',()=>$('college-dialog').close());
$('college-dialog').addEventListener('click',event=>{if(event.target===$('college-dialog')){const b=event.target.getBoundingClientRect();if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)event.target.close();}});
window.addEventListener('hashchange',()=>{page=1;render();});
window.addEventListener('popstate',()=>{restoreFilters();page=1;render();restoreCollege();});
async function load(){
  try {const response=await fetch('colleges.json?v=catalog8');if(!response.ok)throw new Error('Directory unavailable');const data=await response.json();colleges=validateCatalog(data);if(storedIds){saved=new Set(colleges.filter(c=>storedIds.includes(c.id)).map(c=>c.rank));storedIds=null;}applications=cleanApplications(applications,new Set(colleges.map(c=>c.id)));
  for(const [id,values] of [['major',Object.values(programs).flatMap(p=>p.majors)],['region',colleges.map(c=>c.location?.state).filter(Boolean)]]){
    const select=$(id);
    select.length=1;
    const counts=new Map();
    for(const v of values)counts.set(v,(counts.get(v)||0)+1);
    for(const value of [...counts.keys()].sort()){
      const label=id==='major'?value+' ('+counts.get(value)+')':value;
      select.add(new Option(label,value));
    }
  }
  const citySelect=$('city');citySelect.innerHTML='<option value="">All cities</option>'+[...new Set(colleges.map(c=>c.location?.city).filter(Boolean))].sort().map(city=>`<option value="${esc(city)}">${esc(city)}</option>`).join('')+'<option value="pending">Location not verified</option>';
  const subjectKey=value=>value.toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'').replace(/&/g,' and ').replace(/[^a-z0-9]+/g,' ').trim();
  const majorOptions=[...$('major').options].slice(1);
  $('subject-search').oninput=()=>{
    const term=subjectKey($('subject-search').value);
    const selected=$('major').value;
    const available=majorOptions.filter(o=>subjectKey(o.value).includes(term));
    const visible=selected&&!available.some(o=>o.value===selected)?[majorOptions.find(o=>o.value===selected),...available]:available;
    $('major').replaceChildren($('major').options[0],...visible);
    $('major').value=selected;
    $('subject-count').textContent=term?(available.length?available.length+' matching subjects. Choose a major below.':'No indexed subject matches. Try a shorter search.'):'';
  };
  $('city-coverage').textContent=`${colleges.filter(c=>c.location?.city).length} of 200 locations verified`;restoreFilters();persistSaved();
  guest={saved,applications};
  saved=new Set();applications={};
  observeAccount(switchTracker);$('research-checked').textContent=data.metadata.checked_date;$('research-checked').dateTime=data.metadata.checked_date;const rows=colleges.map(evidence);
  $('coverage-note').textContent=rows.filter(row=>row.every(m=>m.known)).length+' colleges have all three figures. Years vary.';
  $('metric-coverage').innerHTML=rows[0].map((metric,i)=>{
    const n=rows.filter(row=>row[i].known).length;
    return '<label>'+metric.label+'<progress max="'+rows.length+'" value="'+n+'"></progress><span>'+n+' / '+rows.length+'</span></label>';
  }).join('');
  $('review-count').textContent=colleges.filter(c=>c.verification_status.startsWith('Review')).length;render();restoreCollege();}
  catch {$('results').innerHTML='<div class="empty" role="alert"><h3>The directory could not load.</h3><p>Check your connection and try again.</p><button id="retry" type="button">Retry loading</button></div>';$('results').setAttribute('aria-busy','false');$('retry').addEventListener('click',()=>{$('results').setAttribute('aria-busy','true');load();});}
}
restoreFilters();
load();

// Native, once-only entrances; content stays visible if observation is unavailable.
if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
 const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('revealed');observer.unobserve(entry.target);}},{threshold:.08});
 document.querySelectorAll('.section-rule,.filters,.guide').forEach(element=>{element.classList.add('reveal-pending');observer.observe(element);});
}

document.querySelectorAll('.path-card').forEach(link=>link.addEventListener('click',()=>requestAnimationFrame(()=>$('directory').scrollIntoView({block:'start'}))));

$('budget-form').addEventListener('submit',event=>{event.preventDefault();try{const cost=Number($('annual-cost').value),family=Number($('family-budget').value),other=Number($('other-funding').value);const gap=fundingGap(cost,family,other);$('budget-result').textContent=`Annual gap: ${usd(gap)}. This is not an aid offer.`;}catch{$('budget-result').textContent='Enter a positive annual cost and nonnegative funding amounts.';}});

const ask=$('ask-booboo');
ask.hidden=false;
$('perch-booboo').hidden=false;
const openBooboo=async()=>{
 try{
  const {openChat}=await import('./booboo-chat.mjs?v=21');
  openChat(()=>{
   const fields=$('student-profile');
   const value=key=>session&&!fields.hidden?fields.elements[key].value.trim():'';
   return {colleges,saved,applications,profile,ready,name:value('name'),year:value('year'),major:$('major').value||value('major')};
  });
 }catch{notice('Booboo could not load. Check your connection and try again.')}
};

for(const id of ['ask-booboo','perch-booboo','booboo-nudge-open'])$(id).onclick=openBooboo;

document.addEventListener('navora-university-tracker',()=>{$('saved-count').textContent=(saved.size+universityTrackedCount())||'';});
