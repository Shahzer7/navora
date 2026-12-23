// Local evaluation only. Production keeps Firebase JWT verification in ../worker.mjs.
import {mentorAnswer} from '../worker.mjs';
export default {async fetch(request,env){
 if(!['localhost','127.0.0.1','[::1]'].includes(new URL(request.url).hostname))return new Response('Local evaluation only',{status:403});
 if(request.method!=='POST')return new Response('POST required',{status:405});
 const {messages}=await request.json();return Response.json(await mentorAnswer(messages,env.AI));
}};
