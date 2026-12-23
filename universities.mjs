import {universityPrograms} from './university-programs.mjs?v=2';
import {policies} from './university-policies.mjs?v=10';
const extra=u=>policies[u.UNITID]||{};
const catalog=u=>universityPrograms[u.UNITID];
const fields='01 Agriculture|03 Natural resources|04 Architecture|05 Area and gender studies|09 Communication|10 Communications technology|11 Computer science and information|12 Culinary and personal services|13 Education|14 Engineering|15 Engineering technologies|16 Languages|19 Family sciences|22 Legal studies|23 English|24 Liberal studies|25 Library science|26 Biology|27 Mathematics|29 Military technology|30 Interdisciplinary studies|31 Recreation and fitness|38 Philosophy and religion|39 Theology|40 Physical sciences|41 Science technologies|42 Psychology|43 Security and justice|44 Public services|45 Social sciences|46 Construction|47 Repair|48 Production|49 Transportation|50 Arts|51 Health|52 Business|54 History'.split('|');
const aliases={'Massachusetts Institute of Technology':'mit','University of California-Los Angeles':'ucla','University of California-Berkeley':'uc berkeley','New York University':'nyu','California Institute of Technology':'caltech','Columbia University in the City of New York':'columbia','University of Pennsylvania':'upenn'};
const searchText=value=>value.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const rounds=['ED I','ED II','EA I','EA II','REA','RD / rolling'];
const $=id=>document.getElementById(id);
const pct=v=>(100*v).toFixed(1)+'%';
const money=v=>v==='NA'?'Unreported':'$'+Number(v).toLocaleString('en-US');
const sat=(u,k)=>[25,50,75].map(i=>u['SAT'+k+i]==='NA'?'—':u['SAT'+k+i]).join(' / ');
const site=u=>'https://'+u.INSTURL.replace(/^https?:\/\//,'');
const grid=u=>'https://content.commonapp.org/Files/ReqGrid.pdf#page='+u.page;
const marks=new Set('186131 166027 215062 130794 198419 147767 166683 217156 152080 227757 182670 190150 144050 190415 234076 211440 131496 110635 139755 168148 162928 170976 110662 216597 179867 221999 134130 243744 199120 139658 167358 199847 123961 168421 164924 110404 240444 164988 228778 139959 186867 163286 231624 193900 217882 201645 122931 160755 197708 204796 110653 145637 110680 233921 134097 215293 110644 228875 235316 214777 129242 236948 213543 174066 199193 228723 243780 186380 110705 135726 129020 195030 181002 111948 228246 131469 223232 126775 100858 196079 198516 204024 166629 231174 122436 165015 191241 230038 196413 202480 171100 194824 151351 132842 232423 239105 228787 179159 117946 218663 130226 121150 130943 122409 212054 137351 132903 102049 133951 167783 196097 183044 130253 153603 178396 165334 212106 131283 153658 110671 201885 131159 221971 207500 221759 126614 195720 127060 169716 174914 110714 100751 131520 143358 120883 214069 196088 216339 217484 140447 185828 146719 173160 190044 196103 157085 199218 155399 219709 216366 168740 156286 206622 145725 107044 212601 104179 188429 106397 219976 167899 209551 153269 236595 209612 186584 195003 110583 155317 176017 171128 229115 152099 154235 210739 207388 181464 184782 207971 195809 166513 176080 208822 136172 110097 186876 199139 159391 163268 152600 110565 216764 193654 445188 126818 209542 238616 145813 175005 227863'.split(' '));
const mit=u=>u.UNITID==='166683';
const uc=u=>u.INSTNM.startsWith('University of California-');
const dates=u=>extra(u).dates|| (mit(u)?['','','Nov 1','','','Jan 4']:uc(u)?['','','','','','Nov 30, 2026']:u.grid);
const english=u=>extra(u).english|| (mit(u)?'Strongly recommended for some non-native speakers. Minimum / recommended scores: TOEFL 5 / 5.5 (before Jan 21, 2026: 90 / 100), IELTS 7 / 7.5, Duolingo 120 / 125.':
 uc(u)?'UC baseline for applicants with non-English schooling and under three years of English instruction. TOEFL 4.5 (previous scale 80), IELTS 6.5 or Duolingo 115. Other routes exist. Check campus expectations.':'');
const policy=u=>[...(extra(u).sources||[]),...(mit(u)?[['MIT dates','https://mitadmissions.org/apply/firstyear/deadlines-requirements/'],['MIT tests','https://mitadmissions.org/apply/firstyear/tests-scores/'],['MIT funding','https://sfs.mit.edu/undergraduate-students/types-of-aid/mit-scholarship/'],['MIT statistics','https://mitadmissions.org/apply/process/stats/']]:
 uc(u)?[['UC dates','https://admission.universityofcalifornia.edu/how-to-apply/applying-as-a-first-year/dates-and-deadlines.html'],['UC English','https://admission.universityofcalifornia.edu/admission-requirements/first-year-requirements/english-language-proficiency.html']]:[])];
const deadlines=u=>rounds.flatMap((r,i)=>dates(u)?.[i]?[(uc(u)?'UC filing deadline':r)+' '+dates(u)[i]]:[]).join(' · ')||'Confirm dates with admissions';
const degrees=u=>fields.filter(f=>u.fields.includes(f.slice(0,2))).map(f=>f.slice(3)).join(', ');
let list,loading,visibleLimit=25;
const filterIds=['uni-search','uni-round','uni-sort','uni-type','uni-limit','uni-state','uni-cap','uni-field','uni-evidence'];
const fundingEligible=u=>(extra(u).funding||'').split(/(?<=[.!?])\s+/).some(sentence=>/aid|scholarship|merit|grant/i.test(sentence)&&!/does not (?:offer|award)|ineligible|unavailable|currently enrolled|confirm other/i.test(sentence));
function shareFilters(){
 if(typeof location==='undefined')return;
 const url=new URL(location.href);
 for(const id of filterIds){const el=$(id);if(!el)continue;const v=el.value;
  if(v&&!(id==='uni-limit'&&v==='200'))url.searchParams.set('u-'+id.slice(4),v);
  else url.searchParams.delete('u-'+id.slice(4));
 }
 history.replaceState(null,'',url);
}

export async function loadUniversities(){
 if(!loading)loading=fetch('universities.json?v=2').then(r=>{if(!r.ok)throw Error('University directory unavailable');return r.json()}).catch(e=>{loading=null;throw e});
 list=await loading;
 return list;
}
export async function universityReply(q,memory){
 const data=await loadUniversities(), text=q.toLowerCase().trim();
 const query=text.replace(/[^a-z0-9]+/g,' ').trim();

 const matches=data.filter(u=>{
  const names=[u.INSTNM,aliases[u.INSTNM]];
  if(!/\bcollege\b/.test(query)&&!/^University of /.test(u.INSTNM))names.push(u.INSTNM.replace(/ University$/,''));
  return names.some(n=>n&&(' '+query+' ').includes(' '+n.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' '));
 });
 if(!matches.length&&/\buniversities\b/.test(query)){
  const field=fields.find(f=>query.includes(f.slice(3).toLowerCase().split(' and ')[0]))||(/\bcs\b/.test(query)&&'11');
  const requested=query.match(/\b(ed|ea|rea|rd) ?(ii|2|i|1)?\b/);
  const round=/early action/.test(query)?2:/early decision/.test(query)?0:requested?({ed:0,ea:2,rea:4,rd:5}[requested[1]]+Number(['ii','2'].includes(requested[2]))):-1;
  if(/scholar|funding|aid/.test(query)){
   const funded=data.filter(x=>fundingEligible(x)&&(!field||x.fields.includes(field.slice(0,2)))&&(round<0||dates(x)?.[round])).slice(0,3);
   return {text:funded.length?'Here’s where I’d check funding first.\n'+funded.map(x=>x.INSTNM+' · '+extra(x).funding).join('\n'):'I couldn’t verify funding for that combination. Which requirement could you adjust?',urls:funded.map(x=>policy(x).find(([label])=>/funding|international/i.test(label))?.[1]||site(x))};
  }
  const picks=data.filter(x=>(!field||x.fields.includes(field.slice(0,2)))&&(round<0||dates(x)?.[round])).slice(0,3);
  return {text:picks.length?'By graduation rate'+(field?' • '+fields.find(f=>f.startsWith(field.slice(0,2))).slice(3):'')+'\n'+picks.map(x=>x.INSTNM+(round>=0?' · '+rounds[round]+' '+dates(x)[round]:'')).join('\n')+'\nWhich one should we look at together?':'I couldn’t verify a match for that round and field.',urls:picks.map(site)};
 }
 if(matches.length>1)return {text:'Which campus do you mean? '+matches.map(u=>u.CITY).join(' or '),urls:[]};
 const followUp=/^(?:and |what about |how about |its |their |when |sat|deadlines?|fees|tuition|aid|english|ielts|toefl|duolingo|mascot|scholarships?|acceptance|international|does it|how much|can i|what is|do they)/.test(text);
 const u=matches[0]||(!/college|university/.test(text)&&followUp&&data.find(x=>x.UNITID===memory.university));
 if(!u){delete memory.university;return}
 memory.university=u.UNITID;
 const info=/average|how much|cds|h6/.test(text)&&/aid|cds|h6|funding/.test(text)?
  (extra(u).aid?extra(u).aid+' This is a historical average among recipients. Your offer will depend on your application.':'I don’t have a verified international aid average here. Check section H6 of the school’s Common Data Set.'):
  /mascot/.test(text)?extra(u).mascot||'I haven’t confirmed the mascot yet.':/funding|scholar|\baid\b|cds/.test(text)&&extra(u).funding?[extra(u).funding,extra(u).aid].filter(Boolean).join(' '):/english|ielts|toefl|duolingo/.test(text)&&english(u)?english(u):
 /international.*(accept|admi)|(accept|admi).*international/.test(text)?mit(u)?'Class of 2030 • 122 of 6,469 international applicants admitted (1.89%).':extra(u).rate||'International admission rate unverified.':
 /funding|scholar|financial aid/.test(text)&&mit(u)?'MIT Scholarship is based on financial need. I haven’t confirmed a CDS international average.':
 /scholar|funding|financial aid|\baid\b|ielts|toefl|visa|duolingo|gpa|essay prompt/.test(text)?'I haven’t verified that policy. Check with international admissions before you apply.':
 /english|ielts|toefl|duolingo/.test(text)?'I haven’t verified the English test policy for this university. Check international admissions for scores and waivers.':
 /sat|scores/.test(text)?'SAT 25th / median / 75th\nReading and writing '+sat(u,'VR')+'\nMath '+sat(u,'MT')+'\nThese are overall figures across citizenships.':
 /tuition|cost|fee/.test(text)?'Published out-of-state tuition and fees • '+money(u.TUITIONFEE_OUT)+(u.grid?'\nInternational application fee • '+u.grid[6]:'')+'\nCheck housing, insurance and aid separately.':
 /major|degree|program/.test(text)?catalog(u)?'Recorded undergraduate majors: '+catalog(u).majors.join(', ')+'. '+catalog(u).coverage+' Checked '+catalog(u).checked+'. '+catalog(u).note:'Recent degree fields include '+degrees(u)+'. Check the catalog for exact majors.':[deadlines(u),extra(u).note].filter(Boolean).join(' ');
 const topic=/mascot/.test(text)?/mascot/i:/english|ielts|toefl|duolingo/.test(text)?/international|tests|english/i:/accept|admi/.test(text)?/C1|statistics/:/aid|cds|funding|scholar/.test(text)?/funding|H6|international/i:/calendar|dates/i;
 const urls=/major|degree|program/.test(text)&&catalog(u)?[catalog(u).source]:policy(u).filter(([label])=>topic.test(label)).map(([,url])=>url);
 if(u.grid&&(info.startsWith('Common App')||info.startsWith(deadlines(u))))urls.push(grid(u));
 return {text:u.INSTNM+'\n'+info,urls:[...urls,site(u)]};
}
function draw(){
 const activeFilters=['uni-state','uni-field','uni-type','uni-cap','uni-evidence'].filter(id=>$(id).value).length+Number($('uni-limit').value!=='200');
 $('uni-advanced-summary').textContent='More filters'+(activeFilters?' ('+activeFilters+')':'');
 const q=searchText($('uni-search').value),round=$('uni-round').value;
 const results=list.filter((u,i)=>
  (!$('uni-evidence').value||($('uni-evidence').value==='programs'?!!catalog(u):$('uni-evidence').value==='aid'?!!extra(u).aid:$('uni-evidence').value==='english'?!!english(u)&&!english(u).startsWith('Common App'):!!extra(u).rate))&&i<+$('uni-limit').value&&
  (!$('uni-type').value||u.CONTROL===$('uni-type').value)&&
  (!$('uni-state').value||u.STABBR===$('uni-state').value)&&
  (!$('uni-field').value||u.fields.includes($('uni-field').value))&&
  (!$('uni-cap').value||+u.TUITIONFEE_OUT<=+$('uni-cap').value)&&
  (!round||dates(u)?.[round])&&(!q||searchText([u.INSTNM,aliases[u.INSTNM]||'',u.CITY,u.STABBR,u.INSTURL,degrees(u),...(catalog(u)?.majors||[])].join(' ')).includes(q)));
 if($('uni-sort').value==='price')results.sort((a,b)=>(+a.TUITIONFEE_OUT||Infinity)-(+b.TUITIONFEE_OUT||Infinity));
 $('uni-count').textContent=results.length+' universities · Showing '+Math.min(results.length,visibleLimit);
 $('uni-more').hidden=results.length<=visibleLimit;
 $('uni-empty').hidden=!!results.length;
 $('uni-more').textContent='Show '+Math.min(25,Math.max(0,results.length-visibleLimit))+' more';

 $('uni-list').replaceChildren(...results.slice(0,visibleLimit).map(u=>{
  const row=document.createElement('details');
  const add=(tag,text,parent=row)=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el};
  const head=add('summary','');
  add('span',String(list.indexOf(u)+1).padStart(2,'0'),head);
  const mark=add('b',u.INSTNM.replace(/^(The )?University of /,'').split(/[- ]/).map(w=>w[0]).join('').slice(0,3),head);
  if(marks.has(u.UNITID)){
   const img=new Image();img.alt='';img.loading='lazy';
   img.onload=()=>{img.style.maxWidth=img.style.maxHeight=Math.min(40,img.naturalWidth)+'px';mark.firstChild?.nodeType===3&&mark.firstChild.remove()};
   img.onerror=()=>img.remove();
   mark.append(img);img.src='marks/'+u.UNITID+'.webp';
  }
  const title=add('strong',u.INSTNM,head);
  add('small',u.CITY+', '+u.STABBR+' · '+(u.CONTROL==='1'?'Public':'Private'),title);
  if(extra(u).admissions_status)add('small',extra(u).admissions_status,title).className='status-note';
  add('span',round?rounds[round]+' '+dates(u)[round]:pct(u.C150_4)+' graduated',head);
  const tracking=add('button','Track university');
  tracking.type='button';tracking.dataset.university=u.UNITID;tracking.dataset.name=u.INSTNM;tracking.setAttribute('aria-label','Track '+u.INSTNM);
  tracking.onclick=()=>document.dispatchEvent(new CustomEvent('navora-track-university',{detail:u.UNITID}));
  head.onclick=()=>{
   head.onclick=null;
   if(extra(u).mascot)add('p','Mascot · '+extra(u).mascot);
  if(u.UNITID==='110714'){
   const mascot=add('a','Sammy the Banana Slug · Campus mascot ↗');
   mascot.href='https://www.ucsc.edu/about/mascot/';
  }
  add('h3','First-year application');
  const calendar=add('dl','');calendar.className='uni-calendar';
  rounds.forEach((round,i)=>{const cell=add('div','',calendar);add('dt',round,cell);add('dd',dates(u)?.[i]||'Not listed',cell)});

  if(extra(u).note)add('p',extra(u).note);
  if(uc(u))add('p','Fall 2027 filing opens October 1, 2026. Check for campus extensions.');
  if(mit(u))add('p','Regular Action uses MIT’s own calendar. Confirm the cycle before applying.');
  if(u.grid){
   const [, , , , , ,fee,essay,teachers,mid,counselor]=u.grid;
   add('p',['International application fee '+fee,essay&&'Personal essay',teachers&&teachers+' teacher evaluation(s)',mid&&'Midyear report',counselor&&'Counselor recommendation'].filter(Boolean).join(' · '));
  }
  add('h3','Admissions');
  add('p',mit(u)?'International · 1.89% (122 of 6,469 applicants, Class of 2030)':'International admission rate · '+(extra(u).rate||'Unverified'));
  add('p','Overall admission rate '+pct(u.ADM_RATE)+' · Out-of-state tuition and fees '+money(u.TUITIONFEE_OUT));
  add('p','SAT percentiles (25 / 50 / 75) across citizenships\nReading and writing   '+sat(u,'VR')+'\nMath   '+sat(u,'MT'));
  add('h3','International funding');
  add('p',mit(u)?'MIT Scholarship is need-based. Aid deadlines • EA Nov 30, Regular Action Feb 15.':extra(u).funding||'International scholarship eligibility unverified.');
  add('p',extra(u).aid||'Average aid · CDS H6 pending verification');
  add('h3','English proficiency');
  add('p',english(u)||'Test scores and waiver rules unverified.');
  add('h3','Academics');
  if(catalog(u)){add('p','Recorded majors · '+catalog(u).majors.join(', '));add('p',catalog(u).coverage+' Checked '+catalog(u).checked+'. '+catalog(u).note)}
  add('p','Degree fields reported • '+degrees(u));
  add('h3','Official sources');
  for(const [label,url] of [...(catalog(u)?[['Undergraduate program selections',catalog(u).source]]:[]),...policy(u),['Full profile','universities/'+u.UNITID+'/'],['University ↗',site(u)],['Scorecard ↗','https://collegescorecard.ed.gov/school/?'+u.UNITID],['Common App ↗',u.grid&&grid(u)]]){
   if(url){const a=add('a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer'}
  }
  };
  return row;
 }));
 document.dispatchEvent(new Event('navora-university-list'));
}
async function route(){
 const active=location.hash==='#universities';
 document.body.classList.toggle('uni-mode',active);
 $('uni').hidden=!active;
 for(const a of $('school-types').children){if((a.hash==='#universities')===active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');}
 if(!active)return;
 try{await loadUniversities();
 $('uni-retry').hidden=true;
  if($('uni-state').length===1){
   for(const state of [...new Set(list.map(u=>u.STABBR))].sort())$('uni-state').add(new Option(state,state));
   for(const f of fields)$('uni-field').add(new Option(f.slice(3),f.slice(0,2)));
  }
  for(const id of filterIds){const el=$(id),v=new URL(location.href).searchParams.get('u-'+id.slice(4));if(v!==null){if(el.tagName!=='SELECT'||[...el.options].some(o=>o.value===v))el.value=v.slice(0,150)}}
  $('uni-advanced').open=['uni-state','uni-field','uni-type','uni-cap','uni-evidence'].some(id=>$(id).value)||$('uni-limit').value!=='200';
  draw()}catch{$('uni-count').textContent='Couldn’t load universities. Try again.';$('uni-retry').hidden=false}
}
export {marks,deadlines,english,policy,site,grid,degrees,extra,sat,money,pct,fundingEligible,catalog};
if(typeof document!=='undefined'){
for(const id of filterIds)$(id).oninput=()=>{visibleLimit=25;shareFilters();if(list)draw()};
$('uni-more').onclick=()=>{visibleLimit+=25;draw()};
$('uni-retry').onclick=route;
window.addEventListener('hashchange',route);
route();
$('uni-reset').onclick=()=>{for(const e of document.querySelectorAll('.uni-tools select'))e.selectedIndex=0;$('uni-search').value='';$('uni-advanced').open=false;visibleLimit=25;shareFilters();if(list)draw()};
}
