import {endpoint} from './booboo-cloud-config.mjs?v=1';
export const cloudEnabled=/^https:\/\/[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev\/chat$/.test(endpoint);
export async function cloudReply(messages,signal){
 if(!cloudEnabled)throw Error('Cloud AI is not connected.');
 const {getChatToken}=await import('./account.mjs?v=sync4');
 const token=await getChatToken();
 if(!token)throw Error('Sign in with Google to use cloud AI.');
 const response=await fetch(endpoint,{
  method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},
  body:JSON.stringify({consent:true,messages}),signal,
  credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'
 });
 if(!response.ok){
  if(response.status===401)throw Error('Please sign in again to use cloud AI.');
  if(response.status===429)throw Error('Booboo is busy. Wait a minute, or turn off cloud AI to use the directory.');
  throw Error('Cloud AI is unavailable or its free allowance is used up. Turn off cloud AI to use the directory.');
 }
 const result=await response.json();
 if(typeof result.text!=='string'||!result.text.trim()||result.text.length>6000)throw Error('No cloud reply arrived. Try again or use the directory.');
 return result.text;
}
