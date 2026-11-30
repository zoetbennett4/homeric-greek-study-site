// Progress crosses hosts only in the URL fragment, which is never sent to a server.
export const STORAGE_KEY='zoe-sanskrit-study-v2';
const PAGES=['sandhi','paradigms','roots','compounds','nala'];
const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
export function decodeTransfer(hash){
 if(!hash.startsWith('#transfer=')||hash.length>1000000)return null;
 try{
  const x=JSON.parse(decodeURIComponent(hash.slice(10)));
  if(x.key!==STORAGE_KEY||x.version!==1||!object(x.state))return null;
  for(const k of ['tabs','filters','decks','attempts','nalaDrafts'])if(x.state[k]!==undefined&&!object(x.state[k]))return null;
  return {state:x.state,page:PAGES.includes(x.page)?x.page:'sandhi'};
 }catch{return null;}
}
export function mergeProgress(current,incoming){
 const merged={...current};
 for(const k of ['tabs','filters','attempts','nalaDrafts'])merged[k]={...(incoming[k]||{}),...(current[k]||{})};
 merged.decks={...(incoming.decks||{}),...(current.decks||{})};
 for(const [key,d] of Object.entries(incoming.decks||{})){
  const c=current.decks?.[key];
  if(!object(d)||!Array.isArray(d.learned)||!Array.isArray(d.queue))continue;
  merged.decks[key]={learned:[...new Set([...d.learned,...(c?.learned||[])])],queue:c?.queue||d.queue};
 }
 return merged;
}
