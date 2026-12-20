import {answer} from './booboo.mjs?v=1';
const $=id=>document.getElementById('booboo'+(id?'-'+id:''));
const dialog=$(),form=$('form'),input=form.querySelector('textarea'),log=$('log');
const coach=$('coach').querySelector('input'),send=form.querySelector('button');
let context,memory={},generation=0,model,loading;
function prepare(){
 if(!loading){
  const version=generation;
  loading=LanguageModel.create({initialPrompts:[{role:'system',content:'You are Booboo. Coach US college applicants in concise English. Give a concrete next step. Help brainstorm, do not write an essay for submission. Never invent school facts, scores, deadlines, chances, costs or URLs. Refer visa, financial or policy questions to official sources. Use plain text under 65 words.'}]}).then(instance=>{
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
  (major?'Let’s explore '+major+(year?' for '+year:'')+'. ':'I’m Booboo, your US college application guide. ')+
  (ready&&saved.size?'You’re tracking '+saved.size+' '+(saved.size===1?'college.':'colleges.'):'Ask about deadlines, funding or application requirements.');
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
  try{a.textContent=new URL(url).hostname.replace(/^www\./,'')+' ↗'}catch{continue}
  a.href=url;a.target='_blank';a.rel='noopener noreferrer';
  p.append(a);
 }
 log.append(p);
 return p;
}
async function advice(q,ctx,version){
 const pending=bubble('Thinking on this device…');
 try{
  pending.scrollIntoView({block:'nearest'});
  const instance=await prepare();
  if(version!==generation)return;
  const prompt=JSON.stringify({question:q,subject:ctx.major,entryYear:ctx.year,trackedCount:ctx.saved.size});
  const stream=instance.promptStreaming?instance.promptStreaming(prompt):[await instance.prompt(prompt)];
  let reply='';
  for await(const chunk of stream){
   if(version!==generation)return;
   const pane=log.parentElement;
   const follow=pane.scrollHeight-pane.scrollTop-pane.clientHeight<45;
   reply+=chunk;
   pending.textContent='On-device AI · '+reply;
   if(follow)pane.scrollTop=pane.scrollHeight;
  }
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
  const cards=answer(q,ctx,memory);
  for(const c of cards)bubble(c.text,false,c.urls);
  const creative=/\b(brainstorm|feedback|review|ideas|draft|improve|plan my|help with my essay)\b/i.test(q);
  mine.scrollIntoView({block:'start'});
  if(coach.checked&&(!cards.length||creative)&&!/\b(visa|immigration|sevis|deadline|admissions odds|cost|scholarship|financial aid)\b/i.test(q))await advice(q,{...ctx,major:memory.major||ctx.major},version);
  else if(!cards.length)bubble('Could you name a college and the detail you need? Try “Bowdoin application documents” or “Find colleges for Biology”.');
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
