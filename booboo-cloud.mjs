import {endpoint} from './booboo-cloud-config.mjs?v=1';
export const cloudEnabled=/^https:\/\/[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev\/chat$/.test(endpoint);
export async function cloudReply(messages,signal){
 if(!cloudEnabled)throw Error('Booboo is not connected.');
 const {getChatToken}=await import('./account.mjs?v=sync4');
 const token=await getChatToken();
 if(!token)throw Error('Sign in with Google to chat with Booboo.');
 const response=await fetch(endpoint,{
  method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},
  body:JSON.stringify({consent:true,messages}),signal,
  credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'
 });
 if(!response.ok){
  if(response.status===401)throw Error('Please sign in again to chat with Booboo.');
  if(response.status===429)throw Error('Booboo is busy. Try again in a minute.');
  throw Error('Booboo is unavailable or the free daily allowance is used up. You can still browse the directory.');
 }
 const result=await response.json();
 if(typeof result.text!=='string'||!result.text.trim()||result.text.length>6000)throw Error('No reply arrived. Try again or use the directory.');
 return {text:result.text,urls:Array.isArray(result.urls)?result.urls.filter(url=>typeof url==='string'&&url.startsWith('https://')).slice(0,4):[]};
}
