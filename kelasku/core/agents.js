// Organization chart for the owner's AI team. The owner is the sole highest authority.
import {BUILTIN_SKILLS} from "./skills.js";
import {getProvider} from "./providers.js";
export const OWNER_AUTHORITY=Object.freeze({id:"owner",title:"Pemilik / Pemegang Saham Tertinggi",isHuman:true,finalDecision:true,approvalRequiredFor:["repository.write","file.delete","external.access","cross_project.read","publish","message.send","billing.change","secret.manage"]});
export const AGENT_STATUSES=Object.freeze(["catalog_only","enabled","paused"]);
export const PERMISSION_PROFILES=Object.freeze(["deny_by_default","read_only","draft_only","approval_required"]);
const skillIds=new Set(BUILTIN_SKILLS.map(skill=>skill.id));
export const BUILTIN_AGENTS=Object.freeze([
{id:"agent.ceo",name:"Direktur Utama",title:"CEO / Koordinator Utama",reportsTo:null,studioIds:["all"],skillIds:["skill.coordination","skill.quality-review"],providerId:"cloudflare-workers-ai",permissionProfile:"deny_by_default",status:"catalog_only",canApprove:false,canGrantPermissions:false},
{id:"agent.education",name:"Direktur Pendidikan",title:"Kepala Divisi Pendidikan",reportsTo:"agent.ceo",studioIds:["education"],skillIds:["skill.education","skill.writing","skill.quality-review"],providerId:"cloudflare-workers-ai",permissionProfile:"draft_only",status:"catalog_only",canApprove:false,canGrantPermissions:false},
{id:"agent.research",name:"Direktur Riset",title:"Kepala Divisi Riset",reportsTo:"agent.ceo",studioIds:["research"],skillIds:["skill.research","skill.knowledge-curation"],providerId:"cloudflare-workers-ai",permissionProfile:"read_only",status:"catalog_only",canApprove:false,canGrantPermissions:false},
{id:"agent.editor",name:"Direktur Editorial",title:"Kepala Divisi Penulisan",reportsTo:"agent.ceo",studioIds:["writing","content"],skillIds:["skill.writing","skill.quality-review"],providerId:"cloudflare-workers-ai",permissionProfile:"draft_only",status:"catalog_only",canApprove:false,canGrantPermissions:false},
{id:"agent.engineering",name:"Direktur Teknologi",title:"Kepala Divisi Pengembangan",reportsTo:"agent.ceo",studioIds:["development"],skillIds:["skill.software-review","skill.quality-review"],providerId:"cloudflare-workers-ai",permissionProfile:"read_only",status:"catalog_only",canApprove:false,canGrantPermissions:false},
{id:"agent.business",name:"Direktur Operasional",title:"Kepala Divisi Bisnis",reportsTo:"agent.ceo",studioIds:["business"],skillIds:["skill.research","skill.writing","skill.quality-review"],providerId:"cloudflare-workers-ai",permissionProfile:"draft_only",status:"catalog_only",canApprove:false,canGrantPermissions:false},
{id:"agent.librarian",name:"Sekretaris Perusahaan",title:"Kepala Arsip dan Pengetahuan",reportsTo:"agent.ceo",studioIds:["knowledge"],skillIds:["skill.knowledge-curation","skill.quality-review"],providerId:"cloudflare-workers-ai",permissionProfile:"read_only",status:"catalog_only",canApprove:false,canGrantPermissions:false},
{id:"agent.auditor",name:"Auditor Internal",title:"Kepala Audit dan Mutu",reportsTo:"agent.ceo",studioIds:["all"],skillIds:["skill.quality-review","skill.software-review"],providerId:"cloudflare-workers-ai",permissionProfile:"read_only",status:"catalog_only",canApprove:false,canGrantPermissions:false}
]);
export function validateAgent(agent){
 if(!agent||typeof agent!=="object"||Array.isArray(agent)) return {ok:false,error:"INVALID_AGENT"};
 if(!/^agent\.[a-z0-9-]+$/.test(agent.id||"")||typeof agent.name!=="string"||!agent.name.trim()) return {ok:false,error:"INVALID_AGENT"};
 if(!AGENT_STATUSES.includes(agent.status)||!PERMISSION_PROFILES.includes(agent.permissionProfile)) return {ok:false,error:"INVALID_AGENT_POLICY"};
 if(!Array.isArray(agent.skillIds)||agent.skillIds.some(id=>!skillIds.has(id))) return {ok:false,error:"UNKNOWN_SKILL"};
 if(!Array.isArray(agent.studioIds)||!agent.studioIds.length) return {ok:false,error:"INVALID_STUDIO_SCOPE"};
 if(agent.providerId&&!getProvider(agent.providerId)) return {ok:false,error:"UNKNOWN_PROVIDER"};
 if(agent.canApprove===true||agent.canGrantPermissions===true||agent.isOwner===true) return {ok:false,error:"OWNER_AUTHORITY_RESERVED"};
 if(Object.keys(agent).some(key=>/(secret|api.?key|credential|password|access.?token|refresh.?token)/i.test(key))) return {ok:false,error:"SECRET_FIELD_FORBIDDEN"};
 return {ok:true};
}
export function validateAgentRegistry(list=BUILTIN_AGENTS){
 if(!Array.isArray(list)||list.length>50) return {ok:false,error:"INVALID_REGISTRY"};
 const ids=new Set();
 for(const agent of list){if(ids.has(agent.id))return {ok:false,error:"DUPLICATE_AGENT"};ids.add(agent.id);const result=validateAgent(agent);if(!result.ok)return result;}
 for(const agent of list)if(agent.reportsTo&&!ids.has(agent.reportsTo))return {ok:false,error:"UNKNOWN_MANAGER"};
 if(list.some(agent=>agent.reportsTo===agent.id))return {ok:false,error:"REPORTING_CYCLE"};
 return {ok:true};
}
export function getAgent(id){return BUILTIN_AGENTS.find(agent=>agent.id===id)||null;}
