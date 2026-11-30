// Browser-independent review queue. Correct cards leave the queue until reset.
export function pendingQueue(ids,learned=[],previous=[],random=Math.random){
 const known=new Set(learned),allowed=new Set(ids.filter(id=>!known.has(id))),seen=new Set();
 const queue=previous.filter(id=>allowed.has(id)&&!seen.has(id)&&seen.add(id));
 const extra=[...allowed].filter(id=>!seen.has(id));
 for(let i=extra.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[extra[i],extra[j]]=[extra[j],extra[i]];}
 return [...queue,...extra];
}
export function reviewCard(queue,learned=[],correct=false){
 if(!queue.length)return {queue:[],learned:[...new Set(learned)]};
 const [id,...remaining]=queue,known=new Set(learned);
 if(correct)known.add(id);else remaining.push(id);
 return {queue:remaining.filter(id=>!known.has(id)),learned:[...known]};
}
export function resetCards(ids,learned=[]){const reset=new Set(ids);return learned.filter(id=>!reset.has(id));}
