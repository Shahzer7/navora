import {firebaseConfig} from './firebase-config.mjs?v=2';
const byId=id=>document.getElementById(id);
const launch=byId('account-launch'), dialog=byId('account'), form=byId('student-profile');
const message=byId('account-status'), google=byId('google-login'), logout=byId('logout');
let service,user;
export async function getChatToken(){return user?.emailVerified?user.getIdToken():null}
const observers=new Set();
export function observeAccount(callback){
 observers.add(callback);
 if(user!==undefined)callback(user,service);
 return ()=>observers.delete(callback);
}

function busy(value){
 for(const button of dialog.querySelectorAll('button:not([data-close])'))button.disabled=value;
}
function failure(error){
 const cancelled=['auth/popup-closed-by-user','auth/cancelled-popup-request'].includes(error.code);
 message.textContent=cancelled?'Sign-in canceled.':error.code==='auth/popup-blocked'?'Allow pop-ups for Shavora and try again.':'Unable to complete this request. Check your connection and try again.';
}
async function loadProfile(next){
 if(user!==next)for(const callback of observers)callback(next,service);
 user=next;
 form.reset();
 form.hidden=true;
 byId('account-email').textContent=next?.email||'';
 launch.textContent=next?'Account':'Sign in';
 if(!next){const mark=document.createElement('img');mark.src='google-mark.svg';mark.alt='';mark.width=18;mark.height=18;launch.prepend(mark)}
 google.hidden=!!next;
 byId('login-copy').hidden=!!next;
 logout.hidden=!next;
 byId('retry-profile').hidden=true;
 byId('account-title').textContent=next?'Your profile':'Sign in to Shavora';
 message.textContent='';
 if(!next){busy(false);return}
 busy(true);
 message.textContent='Loading your profile…';
 try{
  const data=await service.read(next);
  if(user!==next)return;
  for(const key of ['name','country','major','year'])form.elements[key].value=data?.[key]??(key==='name'?next.displayName||'':'');
  byId('account-title').textContent=data?'Your profile':'Complete your profile';
  message.textContent='';
  form.hidden=false;
  if(!data&&!dialog.open&&!document.querySelector('dialog[open]'))dialog.showModal();
 }catch{
  if(user===next){
   message.textContent='Profile unavailable. Check your connection and retry.';
   byId('retry-profile').hidden=false;
  }
 }finally{if(user===next)busy(false)}
}
async function run(action,success=''){
 busy(true);message.textContent='';
 try{
  await action();
  if(success)message.textContent=success;
 }catch(error){failure(error)}
 finally{busy(false)}
}
launch.onclick=()=>dialog.showModal();
byId('account-close').onclick=()=>dialog.close();
byId('retry-profile').onclick=()=>loadProfile(user);
google.onclick=()=>run(()=>service.login());
logout.onclick=()=>run(()=>service.logout());
form.onsubmit=event=>{
 event.preventDefault();
 const fields=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));
 if(!fields.name){message.textContent='Enter your preferred name.';form.elements.name.focus();return}
 run(async()=>{
  await service.save(user,fields);
  byId('account-title').textContent='Your profile';
 },'Profile saved.');
};
byId('delete-account').onclick=()=>{
 if(confirm('Permanently delete your profile, saved colleges, notes and application tracker on all devices? Your Google account and guest tracker will stay unchanged.'))run(()=>service.remove(user));
};
async function start(){
 if(!firebaseConfig)return loadProfile(null);
 launch.hidden=false;
 busy(true);
 message.textContent='Connecting…';
 try{
  const {connect}=await import('./firebase-account.mjs?v=sync1');
  service=connect(firebaseConfig);
  service.observe(loadProfile);
 }catch{await loadProfile(null);google.disabled=true;message.textContent='Sign-in unavailable. Reload the page to retry.'}
}

start();
