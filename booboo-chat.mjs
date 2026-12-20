import {answer} from './booboo.mjs?v=4';
const $=id=>document.getElementById('booboo'+(id?'-'+id:''));
const dialog=$(),form=$('form'),input=form.querySelector('textarea'),log=$('log');
const coach=$('coach').querySelector('input'),send=form.querySelector('button');
let context,memory={},generation=0,model,loading;
function prepare(){
 if(!loading){
  const version=generation;
  loading=LanguageModel.create({initialPrompts:[{role:'system',content:'You are Booboo. Use a warm, feminine mentoring voice. Write like a thoughtful older sister helping with US applications. Be candid, gentle and specific. Start with the answer or one vivid detail the student shared. Use contractions and short paragraphs. Skip praise, pep talks, pet names, introductions, emojis, headings, markdown, and generic sign-offs. Never assume gender or invent personal details. If useful, ask just one question. Never output JSON, metadata or code. Answer the student directly and use subject or entry year only when relevant. Help brainstorm, do not write an essay for submission. Never invent school facts, scores, deadlines, chances, costs or URLs. Refer visa, financial or policy questions to official sources. Use plain text under 65 words.'}]}).then(instance=>{
   if(version!==generation){instance.destroy();return}
   model=instance;
   return instance;
  }).catch(()=>{if(version===generation)loading=null});
 }
 return loading;
}
coach.onchange=()=>{if(coach.checked)prepare()};
function welcome(){
 const {name,major,year,saved,ready}=context();
 $('greeting').textContent=(name?'Hi '+name+'! ':'Hi! ')+
  (major?'What’s on your mind about applying for '+major+(year?' in '+year:'')+'?':
   ready&&saved.size?'Want to go through your shortlist together?':'What part of your application are you working on?');
}
function reset(){
 generation++;
 model?.destroy();model=null;loading=null;
 memory={};log.replaceChildren();form.reset();send.disabled=false;
 $('starters').hidden=false;
 $('greeting').textContent='';
}
document.addEventListener('navora-identity',()=>{reset();dialog.close()});
$('clear').onclick=()=>{reset();welcome();input.focus()};
$('close').onclick=()=>dialog.close();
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
async function advice(q,ctx,version){
 const pending=bubble('…');
 try{
  pending.scrollIntoView({block:'nearest'});
  const instance=await prepare();
  if(version!==generation)return;
  const prompt=[ctx.major&&'Intended major: '+ctx.major,ctx.year&&'Entry year: '+ctx.year,q].filter(Boolean).join('\n');
  const stream=instance.promptStreaming?instance.promptStreaming(prompt):[await instance.prompt(prompt)];
  let reply='';
  for await(const chunk of stream){
   if(version!==generation)return;
   const pane=log.parentElement;
   const follow=pane.scrollHeight-pane.scrollTop-pane.clientHeight<45;
   reply+=chunk;
   pending.textContent=reply.split(/[`{]|\b(?:review_focus|entryYear|trackedCount)\b/i)[0].replace(/^(?:sure|absolutely|of course|alright|great question)[!,.:\s]+/i,'')
    .replace(/^#{1,6}\s+|\*\*|__/gm,'').replace(/^\s*[*-]\s+/gm,'• ').trimStart();
   if(follow)pane.scrollTop=pane.scrollHeight;
  }
  if(!pending.textContent.trim())pending.textContent='Could you send the passage you’d like me to focus on?';
 }catch{
  if(version!==generation)return;
  pending.textContent='On-device AI is unavailable. Try asking for a college deadline, scholarship or essay prompt.';
  coach.checked=false;model?.destroy();model=null;loading=null;
 }
}
form.onsubmit=async e=>{
 e.preventDefault();
 const q=input.value.trim();
 if(!q||send.disabled)return;
 const version=generation;
 send.disabled=true;input.value='';$('starters').hidden=true;
 const mine=bubble(q,true);
 try{
  const ctx=context();
  const request=/\b(review|check|critique|feedback|edit|read|proofread)\b/i.test(q)&&/\b(essay|draft|personal statement|supplement)\b/i.test(q);
  const long=q.split(/\s+/).length>=20;
  if(request&&!long&&!q.includes('\n')){
   if(!coach.checked){
    bubble($('coach').hidden?'Essay review needs on-device AI. This browser doesn’t have it available.':'Turn on the writing option below, then paste your draft here.');
   }else bubble('Paste your draft here. If you have the prompt, include it too. I’ll point out what stands out and where you could be more specific.');
   memory.review=true;
   mine.scrollIntoView({block:'start'});
   return;
  }
  if((request||memory.review)&&(long||q.includes('\n'))){
   if(!coach.checked){bubble('Turn on the writing option before sending your draft.');return}
   memory.review=false;
   await advice('Review this draft. Quote one specific detail that works and suggest one concrete revision. Keep the writer’s voice.\n'+q,ctx,version);
   return;
  }
  memory.review=false;
  const cards=answer(q,ctx,memory);

  const creative=/\b(brainstorm|feedback|review|ideas|draft|improve|plan my|help with my essay)\b/i.test(q);
  const writing=creative&&!cards.some(c=>c.urls.length);
  const useCoach=coach.checked&&(!cards.length||writing)&&! /\b(visa|immigration|sevis|deadline|admissions odds|cost|scholarship|financial aid)\b/i.test(q);
  if(!useCoach)for(const c of cards)bubble(c.text,false,c.urls);
  mine.scrollIntoView({block:'start'});
  if(useCoach)await advice(q,{...ctx,major:memory.major||ctx.major},version);
  else if(!cards.length)bubble('Which college are you thinking of? You can ask me something like “Does Bowdoin require IELTS?”');
 }catch{bubble('I couldn’t check that information. Please try the directory or the college’s admissions page.')}
 finally{
  if(version===generation){
   send.disabled=false;if(dialog.open)input.focus({preventScroll:true});
  }
 }
};
export function openChat(getContext){
 context=getContext;welcome();dialog.showModal();input.focus();
 if(globalThis.LanguageModel?.availability)LanguageModel.availability().then(state=>{
  $('coach').hidden=!['available','downloadable'].includes(state);
  $('coach').lastChild.textContent=state==='downloadable'?' Allow a large AI model download for writing help':' Use on-device AI for writing and planning';
 }).catch(()=>{});
}
