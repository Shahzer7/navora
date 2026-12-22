const fields='01 Agriculture|03 Natural resources|04 Architecture|05 Area and gender studies|09 Communication|10 Communications technology|11 Computer science and information|12 Culinary and personal services|13 Education|14 Engineering|15 Engineering technologies|16 Languages|19 Family sciences|22 Legal studies|23 English|24 Liberal studies|25 Library science|26 Biology|27 Mathematics|29 Military technology|30 Interdisciplinary studies|31 Recreation and fitness|38 Philosophy and religion|39 Theology|40 Physical sciences|41 Science technologies|42 Psychology|43 Security and justice|44 Public services|45 Social sciences|46 Construction|47 Repair|48 Production|49 Transportation|50 Arts|51 Health|52 Business|54 History'.split('|');
const rounds=['ED I','ED II','EA I','EA II','REA','RD / rolling'];
const $=id=>document.getElementById(id);
const pct=v=>(100*v).toFixed(1)+'%';
const money=v=>v==='NA'?'Unreported':'$'+Number(v).toLocaleString('en-US');
const sat=(u,k)=>[25,50,75].map(i=>u['SAT'+k+i]==='NA'?'—':u['SAT'+k+i]).join(' / ');
const site=u=>'https://'+u.INSTURL.replace(/^https?:\/\//,'');
const grid=u=>'https://content.commonapp.org/Files/ReqGrid.pdf#page='+u.page;
const deadlines=u=>rounds.flatMap((r,i)=>u.grid?.[i]?[r+' '+u.grid[i]]:[]).join(' · ')||'Confirm dates with admissions';
const degrees=u=>fields.filter(f=>u.fields.includes(f.slice(0,2))).map(f=>f.slice(3)).join(', ');
let list,loading;
async function load(){
 if(!loading)loading=fetch('universities.json?v=1').then(r=>r.json()).catch(e=>{loading=null;throw e});
 list=await loading;
 return list;
}
export async function universityReply(q,memory){
 const data=await load(), text=q.toLowerCase();
 const query=text.replace(/[^a-z0-9]+/g,' ').trim();
 const aliases={'Massachusetts Institute of Technology':'mit','University of California-Los Angeles':'ucla','University of California-Berkeley':'uc berkeley','New York University':'nyu','California Institute of Technology':'caltech','Columbia University in the City of New York':'columbia','University of Pennsylvania':'upenn'};
 const matches=data.filter(u=>{
  const names=[u.INSTNM,aliases[u.INSTNM]];
  if(!/\bcollege\b/.test(query)&&!/^University of /.test(u.INSTNM))names.push(u.INSTNM.replace(/ University$/,''));
  return names.some(n=>n&&(' '+query+' ').includes(' '+n.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' '));
 });
 if(!matches.length&&/\buniversities\b/.test(query)){
  const field=fields.find(f=>query.includes(f.slice(3).toLowerCase().split(' and ')[0]))||(/\bcs\b/.test(query)&&'11');
  const requested=query.match(/\b(ed|ea|rea|rd) ?(ii|2|i|1)?\b/);
  const round=/early action/.test(query)?2:/early decision/.test(query)?0:requested?({ed:0,ea:2,rea:4,rd:5}[requested[1]]+Number(['ii','2'].includes(requested[2]))):-1;
  if(/scholar|funding|aid/.test(query))return {text:'I don’t have verified international awards for universities yet. Which school are you considering? I can help you frame a question for its aid office.',urls:[]};
  const picks=data.filter(x=>(!field||x.fields.includes(field.slice(0,2)))&&(round<0||x.grid?.[round])).slice(0,3);
  return {text:picks.length?'By graduation rate'+(field?' • '+fields.find(f=>f.startsWith(field.slice(0,2))).slice(3):'')+'\n'+picks.map(x=>x.INSTNM+(round>=0?' · '+rounds[round]+' '+x.grid[round]:'')).join('\n')+'\nWhich one should we look at together?':'I couldn’t verify a match for that round and field.',urls:picks.map(site)};
 }
 if(matches.length>1)return {text:'Which campus do you mean? '+matches.map(u=>u.CITY).join(' or '),urls:[]};
 const u=matches[0]||(!/college|university/.test(text)&&/^(and |what about |how about |its |their |when |sat|deadline|fees|tuition|aid)/.test(text)&&data.find(x=>x.UNITID===memory.university));
 if(!u){delete memory.university;return}
 memory.university=u.UNITID;
 const info=/scholar|funding|financial aid|\baid\b|ielts|toefl|visa|duolingo|gpa|essay prompt/.test(text)?'I haven’t verified that policy. Check with international admissions before you apply.':
 /sat|scores/.test(text)?'SAT 25th / median / 75th\nReading and writing '+sat(u,'VR')+'\nMath '+sat(u,'MT')+'\nThese are overall figures across citizenships.':
 /tuition|cost|fee/.test(text)?'Published out-of-state tuition and fees • '+money(u.TUITIONFEE_OUT)+(u.grid?'\nInternational application fee • '+u.grid[6]:'')+'\nCheck housing, insurance and aid separately.':
 /major|degree/.test(text)?'Recent degree fields include '+degrees(u)+'. Check the catalog for exact majors.':deadlines(u);
 return {text:u.INSTNM+'\n'+info,urls:[site(u),...u.grid?[grid(u)]:[]]};
}
function draw(){
 const q=$('uni-search').value.toLowerCase().trim(),round=$('uni-round').value;
 const results=list.filter(u=>(!round||u.grid?.[round])&&(!q||[u.INSTNM,u.CITY,u.STABBR,u.INSTURL,degrees(u)].join(' ').toLowerCase().includes(q)));
 if($('uni-sort').value==='price')results.sort((a,b)=>(+a.TUITIONFEE_OUT||Infinity)-(+b.TUITIONFEE_OUT||Infinity));
 $('uni-count').textContent=results.length+' of 200 universities';
 $('uni-list').replaceChildren(...results.map(u=>{
  const row=document.createElement('details');
  const add=(tag,text,parent=row)=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el};
  const head=add('summary','');
  add('span',String(list.indexOf(u)+1).padStart(2,'0'),head);
  const title=add('strong',u.INSTNM,head);
  add('small',u.CITY+', '+u.STABBR+' · '+(u.CONTROL==='1'?'Public':'Private'),title);
  add('span',round?rounds[round]+' '+u.grid[round]:pct(u.C150_4)+' graduated',head);
  add('p',deadlines(u));
  if(u.grid){
   const [, , , , , ,fee,essay,teachers,mid,counselor]=u.grid;
   add('p',['International application fee '+fee,essay&&'Personal essay',teachers&&teachers+' teacher evaluation(s)',mid&&'Midyear report',counselor&&'Counselor recommendation'].filter(Boolean).join(' · '));
  }
  add('p','Admission rate '+pct(u.ADM_RATE)+' · Out-of-state tuition and fees '+money(u.TUITIONFEE_OUT));
  add('p','SAT percentiles (25 / 50 / 75) across citizenships\nReading and writing   '+sat(u,'VR')+'\nMath   '+sat(u,'MT'));
  add('p','Degree fields reported • '+degrees(u));
  add('p','Confirm current majors, international aid, English tests, supplements and decision dates with admissions. Missing items are unverified.');
  for(const [label,url] of [['University ↗',site(u)],['Scorecard ↗','https://collegescorecard.ed.gov/school/?'+u.UNITID],['Common App ↗',u.grid&&grid(u)]]){
   if(url){const a=add('a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer'}
  }
  return row;
 }));
}
async function route(){
 const active=location.hash==='#universities';
 document.body.classList.toggle('uni-mode',active);
 $('uni').hidden=!active;
 for(const a of $('school-types').children)a.setAttribute('aria-pressed',String((a.hash==='#universities')===active));
 if(!active)return;
 try{await load();draw()}catch{$('uni-count').textContent='Couldn’t load universities. Reload to retry.'}
}
for(const id of ['uni-search','uni-round','uni-sort'])$(id).oninput=()=>{if(list)draw()};
window.addEventListener('hashchange',route);
route();
