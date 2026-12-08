export const APPROVAL_STATES = Object.freeze(["pending","approved","rejected","cancelled"]);
const TRANSITIONS = Object.freeze({ pending:["approved","rejected","cancelled"], approved:[], rejected:[], cancelled:[] });
export function canTransitionApproval(from,to){return Boolean(TRANSITIONS[from]?.includes(to));}
export function transitionApproval(request,next,decidedBy="owner",now=new Date().toISOString()){
  if(!request||typeof request!=="object"||!APPROVAL_STATES.includes(request.status)) throw new TypeError("Status persetujuan tidak valid.");
  if(!canTransitionApproval(request.status,next)) throw new Error("Perubahan status persetujuan tidak diizinkan.");
  if(next!=="approved"&&next!=="rejected"&&next!=="cancelled") throw new Error("Keputusan tidak valid.");
  return {...request,status:next,updatedAt:now,decidedAt:now,decidedBy:next==="cancelled"?"owner":decidedBy};
}
export function validateApprovalRequest(input){
  if(!input||typeof input!=="object"||Array.isArray(input)) return {ok:false};
  const allowed=["repository_change","file_create","file_update","file_delete","external_access","cross_project","other"];
  if(!allowed.includes(input.actionType)) return {ok:false};
  for(const key of ["title","description","impact"]){
    if(typeof input[key]!=="string"||!input[key].trim()||input[key].length>(key==="title"?120:2000)) return {ok:false};
  }
  if(typeof input.projectId!=="string"||!input.projectId.trim()) return {ok:false};
  return {ok:true};
}
