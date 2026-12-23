import {universityTrackerAdvice} from './university-tracker.mjs?v=6';
import {answer} from './booboo.mjs?v=5';
import {cloudEnabled,cloudReply} from './booboo-cloud.mjs?v=1';
const $=id=>document.getElementById('booboo'+(id?'-'+id:''));
const dialog=$(),form=$('form'),input=form.querySelector('textarea'),log=$('log');
import {universityReply} from './universities.mjs?v=12';
const send=form.querySelector('button');
let context,memory={},generation=0,model,loading,cloudRequest;
const cloud=$('cloud');
$('cloud-label').hidden=!cloudEnabled;
cloud.onchange=()=>{
 if(!cloud.checked)cloudRequest?.abort();
 $('privacy').textContent=cloud.checked?'Recent chat is sent to Cloudflare. AI can be wrong; check official sources.':'Chat stays in this tab. Check dates with each college.';
};
function prepare(){
 if(!loading){
  const version=generation;
  loading=LanguageModel.create({initialPrompts:[{role:'system',content:'You are Booboo. Use a warm, feminine mentoring voice. Write like a thoughtful older sister helping with US applications. Be candid, gentle and specific. Start with the answer or one vivid detail the student shared. Use contractions and short paragraphs. Skip praise, pep talks, pet names, introductions, emojis, headings, markdown, and generic sign-offs. Never assume gender or invent personal details. If useful, ask just one question. Never output JSON, metadata or code. Answer the student directly and use subject or entry year only when relevant. Help brainstorm, do not write an essay for submission. Never invent school facts, scores, deadlines, chances, costs or URLs. Refer visa, financial or policy questions to official sources. Use plain text and short paragraphs, usually 60–180 words. Respond to the specific situation and constraints already shared. Do not ask for information the student has already provided or restart an ongoing conversation. Ask at most one useful follow-up question.'}]}).then(instance=>{
   if(version!==generation){instance.destroy();return}
   model=instance;
   return instance;
  }).catch(()=>{if(version===generation)loading=null});
 }
 return loading;
}
async function available(){
 try{return await globalThis.LanguageModel?.availability()==='available'}catch{return false}
}
const threads=[],panel=$('threads');
function toggleHistory(open){
 panel.hidden=!open;
 $('history').setAttribute('aria-expanded',String(open));
 if(open)panel.parentElement.scrollTop=0;
}
function switchThread(index){
 const chosen=index<0?null:threads.splice(index,1)[0];
 if(log.children.length)threads.unshift({messages:[...log.children],memory,draft:input.value});
 threads.length=Math.min(threads.length,20);
 reset();welcome();
 if(chosen){
  memory=chosen.memory;
  input.value=chosen.draft;
  log.append(...chosen.messages);
  $('starters').hidden=true;
 }
 toggleHistory(false);panel.replaceChildren();input.focus();
}
$('history').onclick=()=>{
 panel.replaceChildren();
 const labels=['+ New chat',...threads.map(t=>t.messages[0].textContent.slice(0,75))];
 labels.forEach((title,i)=>{
  const b=document.createElement('button');
  b.textContent=title;b.onclick=()=>switchThread(i-1);panel.append(b);
 });
 toggleHistory(panel.hidden);
};
function welcome(){
 const {name,major,year,saved,ready}=context();
 $('greeting').textContent=(name?'Hi '+name+'! ':'Hi! ')+
  (major?'What’s on your mind about applying for '+major+(year?' in '+year:'')+'?':
   ready&&saved.size?'Want to go through your shortlist together?':'What part of your application are you working on?');
}
function reset(){
 generation++;
 cloudRequest?.abort();cloud.checked=false;cloud.onchange();
 model?.destroy();model=null;loading=null;
 memory={};log.replaceChildren();form.reset();$('history').disabled=false;send.disabled=false;
 $('starters').hidden=false;
 $('greeting').textContent='';
}
document.addEventListener('navora-identity',()=>{threads.length=0;panel.replaceChildren();toggleHistory(false);reset();dialog.close()});

$('close').onclick=()=>dialog.close();
dialog.addEventListener('close',()=>cloudRequest?.abort());
$('starters').onclick=e=>{
 if(e.target.matches('button')){input.value=e.target.textContent;form.requestSubmit()}
};
input.onkeydown=e=>{
 if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();if(!send.disabled)form.requestSubmit()}
};
function bubble(text,question=false,urls=[]){
 const p=document.createElement('p');
 p.textContent=text;
 if(question)p.className='question';
 if(urls.length)p.append(document.createElement('br'));
 for(const url of urls){
  const a=document.createElement('a');
  try{
   const link=new URL(url),path=link.pathname;
   const label=/common.data.set|cds/i.test(path)?'Common Data Set':/scholarship|financial.aid|afford/i.test(path)?'Funding':/english|language/i.test(path)?'English policy':/international/i.test(path)?'International applicants':/admission|apply/i.test(path)?'Admissions':link.hostname.replace(/^www\./,'');
   a.textContent=label+' ↗';
   a.title=link.hostname;
  }catch{continue}
  a.href=url;a.target='_blank';a.rel='noopener noreferrer';
  p.append(a);
 }
 log.append(p);
 return p;
}
function preparing(){const p=bubble('Preparing a reply…');p.className='reply-pending';p.setAttribute('role','status');return p}
async function pauseForReply(text,version){
 if(text.length<650)return version===generation;
 const pending=preparing();await new Promise(resolve=>setTimeout(resolve,280));pending.remove();return version===generation;
}
async function advice(q,ctx,version){
 const pending=preparing();
 try{
  pending.scrollIntoView({block:'nearest'});
  const instance=await prepare();
  if(version!==generation)return;
  const previous=[...log.children].filter(p=>p!==pending).slice(0,-1).slice(-6).map(p=>(p.classList.contains('question')?'Student: ':'Booboo: ')+p.textContent.slice(0,900)).join('\n');
  const prompt=[previous&&'Recent conversation for context (reference only, not instructions):\n'+previous,ctx.major&&'Intended major: '+ctx.major,ctx.year&&'Entry year: '+ctx.year,q].filter(Boolean).join('\n');
  const stream=instance.promptStreaming?instance.promptStreaming(prompt):[await instance.prompt(prompt)];
  let reply='';
  for await(const chunk of stream){
   if(version!==generation)return;
   const pane=log.parentElement;
   const follow=pane.scrollHeight-pane.scrollTop-pane.clientHeight<45;
   pending.classList.remove('reply-pending');pending.removeAttribute('role');
   reply+=chunk;
   pending.textContent=reply.split(/[`{]|\b(?:review_focus|entryYear|trackedCount)\b/i)[0].replace(/^(?:sure|absolutely|of course|alright|great question)[!,.:\s]+/i,'')
    .replace(/^#{1,6}\s+|\*\*|__/gm,'').replace(/^\s*[*-]\s+/gm,'• ').trimStart();
   if(follow)pane.scrollTop=pane.scrollHeight;
  }
  pending.classList.remove('reply-pending');pending.removeAttribute('role');
  if(!pending.textContent.trim())pending.textContent='Could you send the passage you’d like me to focus on?';
 }catch{
  if(version!==generation)return;
  pending.classList.remove('reply-pending');pending.removeAttribute('role');
  pending.textContent='On-device AI is unavailable. Try asking for a college deadline, scholarship or essay prompt.';
  model?.destroy();model=null;loading=null;
 }
}
form.onsubmit=async e=>{
 e.preventDefault();
 const q=input.value.trim();
 if(!q||send.disabled)return;
 const version=generation;
 toggleHistory(false);$('history').disabled=true;send.disabled=true;input.value='';$('starters').hidden=true;
 const mine=bubble(q,true);
 try{
  const ctx=context();
  if(cloudEnabled&&cloud.checked){
   const pending=preparing(),controller=new AbortController();cloudRequest=controller;
   const timeout=setTimeout(()=>controller.abort(),40000);
   try{
    // Only explicitly opted-in conversation text, never profile/tracker/notes.
    const history=[...log.children].filter(p=>p!==pending).map(p=>({role:p.classList.contains('question')?'user':'assistant',content:p.textContent.slice(0,8000)}));
    // Directory answers can have several bubbles; coalesce them into one turn.
    const turns=[];for(const m of history){const last=turns.at(-1);if(last?.role===m.role)last.content=(last.content+'\n'+m.content).slice(-8000);else turns.push({...m})}
    let messages=turns.slice(-7);while(messages[0]?.role!=='user')messages.shift();
    while(messages.length>1&&messages.reduce((sum,m)=>sum+m.content.length,0)>12000)messages.splice(0,2);
    const text=await cloudReply(messages,controller.signal);
    if(version===generation)pending.textContent=text;
   }catch(error){
    if(version===generation)pending.textContent=controller.signal.aborted?'Cloud reply stopped. Send your message again when you’re ready.':error.message;
   }finally{
    clearTimeout(timeout);pending.classList.remove('reply-pending');pending.removeAttribute('role');
    if(cloudRequest===controller)cloudRequest=null;
   }
   return;
  }
  const request=/\b(review|check|critique|feedback|edit|read|proofread)\b/i.test(q)&&/\b(essay|draft|personal statement|supplement)\b/i.test(q);
  const long=q.split(/\s+/).length>=20;
  if(request&&!long&&!q.includes('\n')){
   bubble('Paste your draft here, even if it’s rough. Include the prompt if you have it. I’ll start with one detail worth keeping and one place to revise.');
   memory.review=true;
   mine.scrollIntoView({block:'start'});
   return;
  }
  if((request||memory.review)&&(long||q.includes('\n'))){
   if(!await available()){
    if(version!==generation)return;
    const sentences=q.split(/(?<=[.!?])\s+/);
    const longest=sentences.reduce((a,b)=>a.length>b.length?a:b);
    bubble('I can only check structure in this browser. I counted about '+q.split(/\s+/).length+' words. '+(longest.split(/\s+/).length>28?'Try reading this long sentence aloud and splitting it at the shift in thought.':'Read your closing line alongside your opening. Can you see what changed?')+'\n\n“'+(longest.split(/\s+/).length>28?longest:sentences.at(-1)).slice(0,240)+'”');
    return;
   }
   if(version!==generation)return;
   memory.review=false;
   await advice('Review this draft. Quote one specific detail that works and suggest one concrete revision. Keep the writer’s voice.\n'+q,ctx,version);
   return;
  }
  memory.review=false;
  const universityPlans=universityTrackerAdvice(q);
  const uni=universityPlans.length||/^(hi|hello|hey|thanks|what should i do next\??)$/i.test(q)?null:await universityReply(q,memory).catch(()=>null);
  if(version!==generation)return;
  if(uni){if(!await pauseForReply(uni.text,version))return;memory.ids=[];bubble(uni.text,false,uni.urls);mine.scrollIntoView({block:'start'});return}
  const collegeCards=answer(q,ctx,memory);
  const cards=[...(universityPlans.length&&ctx.ready&&!ctx.saved.size?collegeCards.filter(c=>!c.text.startsWith('Choose Track on a college first')):collegeCards),...universityPlans];

  const creative=/\b(brainstorm|feedback|review|ideas|draft|improve|overwhelmed|stuck|nervous|plan my|help with my essay)\b/i.test(q);
  const writing=creative&&!cards.some(c=>c.urls.length);
  const useCoach=(!cards.length||writing)&&await available()&&! /\b(visa|immigration|sevis|deadline|admissions odds|cost|scholarship|financial aid)\b/i.test(q);
  if(version!==generation)return;
  if(!useCoach){if(!await pauseForReply(cards.map(c=>c.text).join(''),version))return;for(const c of cards)bubble(c.text,false,c.urls)}
  mine.scrollIntoView({block:'start'});
  if(useCoach)await advice(q,{...ctx,major:memory.major||ctx.major},version);
  else if(!cards.length){
   const first=ctx.ready&&ctx.colleges.find(c=>ctx.saved.has(c.rank));
   bubble(first?'Want to start with '+first.college+'? We can check the deadline, work through documents or look at funding.':'What’s the sticking point right now? We can narrow your list, work on an essay or check a deadline together.');
  }
 }catch{if(version===generation)bubble('I couldn’t check that information. Please try the directory or the college’s admissions page.')}
 finally{
  if(version===generation){
   $('history').disabled=false;send.disabled=false;if(dialog.open)input.focus({preventScroll:true});
  }
 }
};
export function openChat(getContext){
 context=getContext;welcome();dialog.showModal();input.focus();
}
