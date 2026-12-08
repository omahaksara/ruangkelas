// Provider catalog only. Credentials and live calls belong in a trusted server-side adapter.
export const PROVIDERS = Object.freeze([
  {id:"cloudflare-workers-ai",label:"Cloudflare Workers AI · GLM-4.7-Flash",status:"disabled",secretLocation:"none",supports:["text","json"],paidFallback:false},
  {id:"openai",label:"OpenAI API",status:"disabled",secretLocation:"server",supports:["text","json"],paidFallback:false},
  {id:"anthropic",label:"Anthropic API",status:"disabled",secretLocation:"server",supports:["text","json"],paidFallback:false},
  {id:"local",label:"Local model",status:"planned",secretLocation:"none",supports:["text"],paidFallback:false}
]);
export function getProvider(providerId){return PROVIDERS.find(provider=>provider.id===providerId)||null;}
export function assertProviderEnabled(providerId,enabledIds=[]){
  const provider=getProvider(providerId);
  if(!provider) throw new Error("Penyedia AI tidak dikenal.");
  if(provider.status!=="enabled"&&!enabledIds.includes(providerId)) throw new Error("Penyedia AI belum diaktifkan.");
  return provider;
}
export function chooseProvider(preferredId,enabledIds=[],allowPaid=false){
  const candidates=PROVIDERS.filter(p=>enabledIds.includes(p.id));
  const chosen=candidates.find(p=>p.id===preferredId)||candidates[0]||null;
  if(chosen?.paidFallback&&!allowPaid) return null;
  return chosen;
}
