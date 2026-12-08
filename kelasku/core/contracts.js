export const JOB_STATES = Object.freeze(["draft","queued","planning","awaiting_approval","running","paused","succeeded","failed","cancelled"]);
const TRANSITIONS = Object.freeze({
  draft:["queued","cancelled"],
  queued:["planning","cancelled"],
  planning:["awaiting_approval","running","paused","failed","cancelled"],
  awaiting_approval:["running","paused","cancelled"],
  running:["awaiting_approval","paused","succeeded","failed","cancelled"],
  paused:["queued","cancelled"],
  succeeded:[], failed:["queued"], cancelled:[]
});
export const ERROR_CODES = Object.freeze(["AUTH_REQUIRED","FORBIDDEN","INVALID_INPUT","RATE_LIMITED","QUOTA_EXHAUSTED","PROVIDER_UNAVAILABLE","TIMEOUT","INTERNAL_ERROR"]);
export function canTransition(from,to){return Boolean(TRANSITIONS[from]?.includes(to));}
export function transitionJob(job,next,now=new Date().toISOString()){
  if(!job||typeof job!=="object"||!JOB_STATES.includes(job.status)) throw new TypeError("Status pekerjaan tidak valid.");
  if(!canTransition(job.status,next)) throw new Error(`Transisi pekerjaan tidak diizinkan: ${job.status} → ${next}`);
  return {...job,status:next,updatedAt:now,history:[...(Array.isArray(job.history)?job.history:[]),{from:job.status,to:next,at:now}]};
}
export function validateGenerateRequest(input){
  if(!input||typeof input!=="object"||Array.isArray(input)) return {ok:false,error:"INVALID_INPUT"};
  const tasks=["chat","plan","research","write","code","review","summarize"];
  if(typeof input.requestId!=="string"||!input.requestId.trim()||!tasks.includes(input.task)) return {ok:false,error:"INVALID_INPUT"};
  if(!Array.isArray(input.messages)||input.messages.length<1||input.messages.length>40) return {ok:false,error:"INVALID_INPUT"};
  let total=0;
  for(const message of input.messages){
    if(!message||!["system","user","assistant"].includes(message.role)||typeof message.content!=="string") return {ok:false,error:"INVALID_INPUT"};
    total+=message.content.length;
  }
  if(total>50000) return {ok:false,error:"INVALID_INPUT"};
  if(input.maxOutputTokens!==undefined&&(!Number.isInteger(input.maxOutputTokens)||input.maxOutputTokens<1||input.maxOutputTokens>8192)) return {ok:false,error:"INVALID_INPUT"};
  if(input.providerPolicy?.allowPaid===true) return {ok:false,error:"FORBIDDEN"};
  return {ok:true};
}
export function createRequestId(){
  if(globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  throw new Error("Secure random UUID is unavailable in this environment.");
}
