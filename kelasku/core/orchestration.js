import {BUILTIN_AGENTS,getAgent} from "./agents.js";
const SPECIALIST_BY_STUDIO=Object.freeze({education:"agent.education",research:"agent.research",writing:"agent.editor",content:"agent.editor",development:"agent.engineering",business:"agent.business",knowledge:"agent.librarian"});
export const RUN_STATES=Object.freeze(["draft","queued","planning","running","reviewing","succeeded","failed","cancelled"]);
const RUN_TRANSITIONS=Object.freeze({draft:["queued","cancelled"],queued:["planning","cancelled"],planning:["running","failed","cancelled"],running:["reviewing","failed","cancelled"],reviewing:["succeeded","failed","cancelled"],succeeded:[],failed:["queued"],cancelled:[]});
export function assignWork(job){
 if(!job||typeof job.id!=="string"||!job.id) throw new TypeError("Pekerjaan tidak valid.");
 const specialistId=SPECIALIST_BY_STUDIO[job.studioId]||"agent.ceo";
 const specialist=getAgent(specialistId);
 return {id:"assignment-"+job.id,jobId:job.id,assignedBy:"agent.ceo",agentId:specialist.id,agentName:specialist.name,role:specialist.title,reviewerId:"agent.auditor",reviewerName:getAgent("agent.auditor").name,projectId:job.projectId||null,studioId:job.studioId||null,status:"assigned",createdAt:new Date().toISOString(),scope:{projectId:job.projectId||null,studioId:job.studioId||null,tools:"deny_by_default"}};
}
export function createWorkRun(job,now=new Date().toISOString()){
 if(!job||typeof job.id!=="string"||!job.id) throw new TypeError("Pekerjaan tidak valid.");
 return {id:"run-"+job.id,jobId:job.id,attempt:1,status:"draft",createdAt:now,updatedAt:now,steps:[
 {id:"step-"+job.id+"-1",kind:"coordination",agentId:"agent.ceo",label:"CEO menyusun mandat",status:"pending"},
 {id:"step-"+job.id+"-2",kind:"production",agentId:SPECIALIST_BY_STUDIO[job.studioId]||"agent.ceo",label:"Spesialis mengerjakan tugas",status:"pending"},
 {id:"step-"+job.id+"-3",kind:"quality_review",agentId:"agent.auditor",label:"Auditor memeriksa hasil",status:"pending"}
 ],note:"Metadata alur kerja lokal. Belum merupakan delegasi otonom atau worker persisten."};
}
export function transitionRun(run,next,now=new Date().toISOString()){
 if(!run||!RUN_STATES.includes(run.status)||!RUN_TRANSITIONS[run.status]?.includes(next)) throw new Error("Transisi run tidak diizinkan.");
 return {...run,status:next,updatedAt:now,history:[...(run.history||[]),{from:run.status,to:next,at:now}]};
}
export function setRunStep(run,stepId,status,now=new Date().toISOString()){
 if(!run||!["pending","running","succeeded","failed","skipped"].includes(status)||!run.steps?.some(step=>step.id===stepId)) throw new Error("Pembaruan langkah tidak valid.");
 return {...run,updatedAt:now,steps:run.steps.map(step=>step.id===stepId?{...step,status,updatedAt:now}:step)};
}
export function validateWorkRun(run){
 if(!run||typeof run.id!=="string"||!RUN_STATES.includes(run.status)||!Array.isArray(run.steps)||run.steps.length!==3) return {ok:false,error:"INVALID_RUN"};
 if(new Set(run.steps.map(step=>step.id)).size!==run.steps.length||run.steps.some(step=>!step.id||!step.agentId||!["pending","running","succeeded","failed","skipped"].includes(step.status))) return {ok:false,error:"INVALID_RUN_STEP"};
 if(run.steps.some(step=>!BUILTIN_AGENTS.some(agent=>agent.id===step.agentId))) return {ok:false,error:"UNKNOWN_RUN_AGENT"};
 return {ok:true};
}
