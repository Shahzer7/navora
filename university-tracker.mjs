import {observeAccount} from './account.mjs?v=sync3';
import {loadUniversities,deadlines,english,policy,extra,marks} from './universities.mjs?v=12';
import {applicationStages,applicationRounds,applicationTasks,cleanApplications} from './catalog.mjs?v=atelier1';
const key='navora-university-applications',container=document.getElementById('university-tracker');
let schools=[],ids=new Set(),guest={},plans={},current=null,ready=false,message='';
const idFor=u=>'university-'+u.UNITID;
function guestRead(){
 try{return cleanApplications(JSON.parse(localStorage.getItem(key)||'{}'),ids)}
 catch{message='University guest plans could not be restored.';return {}}
}
function storeGuest(){
 try{localStorage.setItem(key,JSON.stringify(guest))}
 catch{message='Guest changes are only available for this visit.'}
}
function emit(){document.dispatchEvent(new Event('navora-university-tracker'))}
function refreshButtons(){
 for(const button of document.querySelectorAll('#uni-list [data-university]')){
  const tracked=!!plans['university-'+button.dataset.university];
  button.textContent=tracked?'View plan':'Track university';button.classList.toggle('tracked',tracked);
  button.setAttribute('aria-label',(tracked?'View plan for ':'Track ')+button.dataset.name);button.disabled=!ready||!!current?.pending;
 }
}
function draw(){
 refreshButtons();
 const visible=location.hash==='#shortlist';
 container.hidden=!visible||(ready&&!Object.keys(plans).length&&!(current&&Object.keys(guest).length)&&!message);
 document.body.classList.toggle('tracker-mode',visible);
 document.body.classList.toggle('has-university-plans',Object.keys(plans).length>0);
 if(container.hidden){container.replaceChildren();return}
 const active=document.activeElement;
 const draft=container.contains(active)&&active.dataset.uniTrack==='notes'?{id:active.dataset.uniId,text:active.value,start:active.selectionStart,end:active.selectionEnd}:null;
 container.replaceChildren();
 const add=(tag,text,parent=container)=>{const e=document.createElement(tag);e.textContent=text;parent.append(e);return e};
 add('h2','Universities').id='university-tracker-title';
 add('p',message||(!ready?'Connecting university tracker…':current?'Synced to your account.':'Guest plans stay in this browser.')).setAttribute('role','status');
 if(current?.failedAction){
  const retry=add('button','Retry university sync');retry.disabled=!!current.pending;
  retry.onclick=()=>write(current,current.failedAction);
 }
 if(current&&ready&&Object.keys(guest).length){
  const move=add('button','Move guest university plans');move.disabled=!!current.pending;
  move.onclick=async()=>{
   if(!confirm('Move guest university plans and notes into your signed-in account? Existing account plans will be preserved.'))return;
   const state=current;
   await write(state,async()=>{
    for(const [id,plan] of Object.entries(guest)){
     if(state!==current)return;
     if(await state.service.add(state.user,id,plan)){delete guest[id];storeGuest()}
    }
   });
  };
 }
 const tracked=schools.filter(u=>plans[idFor(u)]);
 if(!tracked.length){add('p','Track a university from the directory to plan dates and keep notes.');const a=add('a','Explore universities ↗');a.href='#universities';return}
 for(const u of tracked){
  const id=idFor(u),plan=plans[id],card=add('article','');card.className='tracker-card';card.id='plan-'+id;card.tabIndex=-1;
  const head=add('div','',card);head.className='tracker-head';
  if(marks.has(u.UNITID)){const icon=add('img','',head);icon.src='marks/'+u.UNITID+'.webp';icon.alt='';icon.width=48;icon.height=48;icon.loading='lazy'}
  add('h3',u.INSTNM,head);
  add('p',plan.tasks.length+' of '+applicationTasks.length+' tasks done',card).className='muted';
  const remove=add('button','Remove',head);remove.disabled=!ready||!!current?.pending||!!current?.failed;
  remove.onclick=()=>{if(confirm('Remove '+u.INSTNM+' and its application notes'+(current?' on all devices?':' from this browser?')))update(id,null)};
  const fields=add('div','',card);fields.className='tracker-fields';
  for(const [field,label,options] of [['round','Round',applicationRounds],['stage','Progress',Object.fromEntries(applicationStages.map(x=>[x,x]))]]){
   const l=add('label',label,fields),select=add('select','',l);select.dataset.uniTrack=field;select.dataset.uniId=id;
   if(field==='round')select.add(new Option('Choose round',''));
   for(const [v,text] of Object.entries(options))select.add(new Option(text,v));
   select.value=plan[field];select.disabled=!ready||!!current?.pending||!!current?.failed;select.onchange=()=>update(id,{[field]:select.value});
  }
  const label=add('label','My due date',fields),due=add('input','',label);due.type='date';due.value=plan.due;due.disabled=!ready||!!current?.pending||!!current?.failed;due.dataset.uniTrack='due';due.dataset.uniId=id;due.onchange=()=>update(id,{due:due.value});
  add('p','Published dates · '+deadlines(u),card);
  if(extra(u).note)add('p',extra(u).note,card);
  const rea=add('p','REA and other special rounds should be noted below. Personal dates do not replace official deadlines.',card);rea.className='muted';
  const checklist=add('fieldset','',card);checklist.className='picker';add('legend','My checklist',checklist);
  for(const task of applicationTasks){
   const l=add('label','',checklist),box=add('input','',l);box.type='checkbox';box.checked=plan.tasks.includes(task);box.disabled=!ready||!!current?.pending||!!current?.failed;l.append(document.createTextNode(task));
   box.onchange=()=>update(id,{tasks:applicationTasks.filter(t=>t===task?box.checked:plan.tasks.includes(t))});
  }
  const notesLabel=add('label','Notes · saved when you leave the field',card),notes=add('textarea','',notesLabel);notes.value=draft?.id===id?draft.text:plan.notes;notes.maxLength=500;notes.disabled=!ready;notes.readOnly=!!current?.failed;notes.dataset.uniTrack='notes';notes.dataset.uniId=id;
  notes.onchange=()=>update(id,{notes:notes.value});
  if(draft?.id===id){notes.focus({preventScroll:true});notes.setSelectionRange(draft.start,draft.end)}
  for(const [title,text] of [['Funding',extra(u).funding],['English',english(u)]]){
   if(!text)continue;
   const details=add('details','',card);add('summary',title,details);add('p',text,details);
  }
  const link=add('a','Full profile & sources ↗',card);link.href='universities/'+u.UNITID+'/';
 }
}
async function write(state,action){
 if(state!==current)return;
 if(!state.pending)state.latest=null;
 state.pending++;message='Saving university tracker…';draw();
 try{await action();if(state===current){state.failed=false;state.failedAction=null;message=''}}
 catch{if(state===current){state.failed=true;state.failedAction=action;message='University changes did not sync. Keep this tab open and copy unsaved notes.'}}
 finally{state.pending--;if(state===current){if(!state.pending&&!state.failed&&state.latest)plans=cleanApplications(state.latest,ids);draw();emit()}}
}
async function update(id,patch){
 if(!ready||current?.pending||current?.failed||!ids.has(id))return;
 const old=plans[id],state=current;
 if(patch===null)delete plans[id];
 else plans[id]=cleanApplications({[id]:{...old,...patch}},ids)[id];
 if(state){await write(state,()=>patch===null?state.service.drop(state.user,id):old?state.service.edit(state.user,id,patch):state.service.add(state.user,id,plans[id]).then(added=>{if(!added&&state===current){state.stop?.();listen(state)}}));if(state===current&&state.failed&&patch===null){plans[id]=old;draw();emit()}}
 else{guest=plans;storeGuest();draw();emit()}
}
function listen(state){
 state.stop=state.service.watch(state.user,(records,cached)=>{
  if(current!==state||cached)return;
  state.latest=records;
  if(state.pending||state.failed)return;
  ready=true;plans=cleanApplications(records,ids);draw();emit();
 },()=>{if(current===state){ready=false;plans={};message='University tracker unavailable. Reload to reconnect.';draw();emit()}});
}
observeAccount((user,service)=>{
 current?.stop?.();
 const state=user?{user,service,pending:0}:null;
 current=state;plans=user?{}:guest;ready=!user;message='';draw();emit();
 if(state)listen(state);
});
loadUniversities().then(list=>{
 schools=list;ids=new Set(schools.map(idFor));guest=guestRead();
 if(!current){plans=guest;ready=true}
 else{current.stop?.();listen(current)}
 draw();emit();
}).catch(()=>{message='University tracker could not load. Reload to retry.';draw()});
document.addEventListener('navora-track-university',async e=>{
 const u=schools.find(s=>s.UNITID===e.detail);if(!u)return;if(!ready||current?.pending||current?.failed){location.hash='shortlist';draw();return}
 const id=idFor(u);
 if(!plans[id])await update(id,{});
 location.hash='shortlist';draw();document.getElementById('plan-'+id)?.focus();
});
document.addEventListener('navora-render',draw);
document.addEventListener('navora-university-list',refreshButtons);
addEventListener('hashchange',draw);
function unsaved(){const field=container.querySelector('[data-uni-track=notes]');return current?.pending||current?.failed||(field&&field.value!==plans[field.dataset.uniId]?.notes)}
addEventListener('beforeunload',e=>{if(unsaved()){e.preventDefault();e.returnValue=true}});
document.getElementById('account').addEventListener('click',e=>{
 if(unsaved()&&e.target.matches('#logout,#delete-account')&&!confirm('Your university changes have not finished syncing. Continue?')){e.preventDefault();e.stopImmediatePropagation()}
},true);
export function universityTrackerAdvice(q){
 if(!/\b(tracker|tracked|progress|saved|shortlist|upcoming|outstanding|remaining|next steps)\b|^what (?:is|should i do) next\??$|^what['’]s next\??$/i.test(q))return [];
 if(!ready)return [{text:'Your university tracker is still connecting.',urls:[]}];
 return schools.filter(u=>plans[idFor(u)]).sort((a,b)=>(plans[idFor(a)].due||'9999').localeCompare(plans[idFor(b)].due||'9999')).slice(0,5).map(u=>{
  const plan=plans[idFor(u)],remaining=applicationTasks.filter(t=>!plan.tasks.includes(t));
  return {text:[u.INSTNM,plan.stage,plan.due?'Your date · '+plan.due:'Set a personal due date',remaining.length?'Still unchecked · '+remaining.join(', '):'Checklist complete'].join('\n'),urls:[policy(u)[0]?.[1]||'https://'+u.INSTURL.replace(/^https?:\/\//,'')]};
 });
}

export const universityTrackedCount=()=>Object.keys(plans).length;
