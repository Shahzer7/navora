// Local evaluation only. Production keeps Firebase JWT verification in ../worker.mjs.
import {model,mentorRequest,formatReply} from '../worker.mjs';
export default {async fetch(request,env){
 if(!['localhost','127.0.0.1','[::1]'].includes(new URL(request.url).hostname))return new Response('Local evaluation only',{status:403});
 if(request.method!=='POST')return new Response('POST required',{status:405});
 const {messages}=await request.json(),prepared=mentorRequest(messages);
 const result=await env.AI.run(model,{messages:prepared.messages,max_tokens:512,temperature:0.2,stream:false});
 return Response.json({text:formatReply(result.response,messages,prepared.reference),urls:prepared.urls,usage:result.usage});
}};
