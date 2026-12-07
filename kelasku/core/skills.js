// Declarative skill catalog. Skills are metadata/instructions, never executable code.
export const SKILL_RISK_LEVELS = Object.freeze(["low","medium","high","critical"]);
export const SKILL_LIMITS = Object.freeze({maxSteps:8,maxCalls:4,maxInputChars:20000,maxOutputTokens:2048,maxDeadlineMs:120000});
const ALLOWED_TOOLS = Object.freeze(["workspace.read","workspace.search","workspace.draft","memory.read","artifact.create","research.search","github.read"]);
const schema = (type, maxLength=4000) => Object.freeze({type,maxLength});
export const BUILTIN_SKILLS = Object.freeze([
{id:"skill.coordination",name:"Koordinasi Pekerjaan",version:"1.0.0",description:"Memecah instruksi menjadi tugas terbatas dan mengarahkan ke divisi yang tepat.",capabilityId:"coordination",inputSchema:schema("object"),outputSchema:schema("object"),allowedTools:[],riskLevel:"low",maxSteps:8,maxCalls:0,maxInputChars:12000,maxOutputTokens:1200,maxDeadlineMs:30000,enabled:true,executable:false,trust:"builtin"},
{id:"skill.research",name:"Riset Berbasis Sumber",version:"1.0.0",description:"Menyusun pertanyaan riset, mengumpulkan sumber, dan memisahkan fakta dari inferensi.",capabilityId:"research",inputSchema:schema("object"),outputSchema:schema("object"),allowedTools:["research.search","workspace.draft"],riskLevel:"medium",maxSteps:6,maxCalls:4,maxInputChars:20000,maxOutputTokens:1800,maxDeadlineMs:90000,enabled:true,executable:false,trust:"builtin"},
{id:"skill.writing",name:"Penulisan dan Penyuntingan",version:"1.0.0",description:"Membuat dan menyunting naskah berdasarkan brief dan gaya yang ditentukan.",capabilityId:"writing",inputSchema:schema("object"),outputSchema:schema("object"),allowedTools:["workspace.read","workspace.draft"],riskLevel:"low",maxSteps:5,maxCalls:3,maxInputChars:16000,maxOutputTokens:1800,maxDeadlineMs:60000,enabled:true,executable:false,trust:"builtin"},
{id:"skill.education",name:"Perangkat Kerja Pendidikan",version:"1.0.0",description:"Membantu menyiapkan perangkat ajar tanpa memasukkan data siswa sensitif.",capabilityId:"education",inputSchema:schema("object"),outputSchema:schema("object"),allowedTools:["workspace.read","workspace.draft"],riskLevel:"medium",maxSteps:6,maxCalls:3,maxInputChars:12000,maxOutputTokens:1600,maxDeadlineMs:60000,enabled:true,executable:false,trust:"builtin"},
{id:"skill.software-review",name:"Audit dan Review Kode",version:"1.0.0",description:"Membaca kode, menemukan risiko, dan menyusun usulan perbaikan tanpa menulis ke repo.",capabilityId:"development",inputSchema:schema("object"),outputSchema:schema("object"),allowedTools:["workspace.read","github.read","workspace.draft"],riskLevel:"medium",maxSteps:8,maxCalls:4,maxInputChars:20000,maxOutputTokens:1800,maxDeadlineMs:90000,enabled:true,executable:false,trust:"builtin"},
{id:"skill.quality-review",name:"Pemeriksaan Mutu",version:"1.0.0",description:"Memeriksa kelengkapan, konsistensi, sumber, dan kepatuhan batasan.",capabilityId:"quality",inputSchema:schema("object"),outputSchema:schema("object"),allowedTools:["workspace.read","memory.read"],riskLevel:"low",maxSteps:5,maxCalls:2,maxInputChars:16000,maxOutputTokens:1200,maxDeadlineMs:60000,enabled:true,executable:false,trust:"builtin"},
{id:"skill.knowledge-curation",name:"Kurasi Pengetahuan",version:"1.0.0",description:"Mengelompokkan catatan dan artefak berdasarkan proyek serta asal-usulnya.",capabilityId:"knowledge",inputSchema:schema("object"),outputSchema:schema("object"),allowedTools:["workspace.read","memory.read","artifact.create"],riskLevel:"medium",maxSteps:5,maxCalls:2,maxInputChars:16000,maxOutputTokens:1200,maxDeadlineMs:60000,enabled:true,executable:false,trust:"builtin"}
]);
export function validateSkill(skill,{trustedBuiltin=false}={}) {
 if(!skill||typeof skill!=="object"||Array.isArray(skill)) return {ok:false,error:"INVALID_SKILL"};
 const required=["id","name","version","description","capabilityId","riskLevel","allowedTools"];
 if(required.some(key=>typeof skill[key]!=="string"||!skill[key].trim())||!Array.isArray(skill.allowedTools)) return {ok:false,error:"INVALID_SKILL"};
 if(!/^skill\.[a-z0-9-]+$/.test(skill.id)||!/^\d+\.\d+\.\d+$/.test(skill.version)||!SKILL_RISK_LEVELS.includes(skill.riskLevel)) return {ok:false,error:"INVALID_SKILL"};
 if(skill.allowedTools.some(tool=>!ALLOWED_TOOLS.includes(tool))) return {ok:false,error:"UNKNOWN_TOOL"};
 for(const [key,max] of Object.entries({maxSteps:SKILL_LIMITS.maxSteps,maxCalls:SKILL_LIMITS.maxCalls,maxInputChars:SKILL_LIMITS.maxInputChars,maxOutputTokens:SKILL_LIMITS.maxOutputTokens,maxDeadlineMs:SKILL_LIMITS.maxDeadlineMs})) if(!Number.isInteger(skill[key])||skill[key]<0||skill[key]>max) return {ok:false,error:"LIMIT_EXCEEDED"};
 if(skill.executable===true||skill.code!==undefined||skill.script!==undefined||skill.endpoint!==undefined) return {ok:false,error:"EXECUTABLE_SKILL_FORBIDDEN"};
 if(skill.enabled===true&&!trustedBuiltin) return {ok:false,error:"UNTRUSTED_SKILL_DISABLED"};
 if(skill.trust==="builtin"&&!trustedBuiltin) return {ok:false,error:"BUILTIN_TRUST_FORGED"};
 if(Object.keys(skill).some(key=>/(secret|api.?key|credential|password|access.?token|refresh.?token)/i.test(key))) return {ok:false,error:"SECRET_FIELD_FORBIDDEN"};
 return {ok:true};
}
export function getSkill(id){return BUILTIN_SKILLS.find(skill=>skill.id===id)||null;}
export function getAllowedSkillTools(){return [...ALLOWED_TOOLS];}
