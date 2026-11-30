import {NOUNS,VERB_STEMS,VERB_ENDINGS,CASES,NUMBERS,SYSTEMS} from './content.mjs';
export {pendingQueue,reviewCard,resetCards} from './flash-review.mjs';
export function normalize(value){return String(value??'').normalize('NFC').trim().toLocaleLowerCase().replace(/[‐‑–—−]/g,'-').replace(/\s+/g,' ');}
export function normalizeStem(value){return normalize(value).replace(/[-\s]+/g,'').replace(/^√/,'');}
export function answersMatch(value,answers,stem=false){const fn=stem?normalizeStem:normalize;return !!fn(value)&&answers.some(a=>fn(a)===fn(value));}
export function augment(base){
 if(/^[aā]/u.test(base))return 'ā'+base.slice(1);
 if(/^[iīe]/u.test(base))return 'ai'+base.slice(1);
 if(/^[uūo]/u.test(base))return 'au'+base.slice(1);
 if(/^[ṛṝ]/u.test(base))return 'ār'+base.slice(1);
 return 'a'+base;
}
export function verbParadigm(model,system,voice){
 const b=model.stem.slice(0,-1),base=system==='imperfect'?augment(b):b;
 return {id:`v-${model.id}-${system}-${voice}`,kind:'verb',lemma:model.root,stem:model.stem,meaning:model.meaning,group:model.group,voice,system,forms:VERB_ENDINGS[system][voice==='passive'?'middle':voice].map(row=>row.map(x=>[base+x]))};
}
export const PARADIGMS=[...NOUNS.map(n=>({...n,id:`n-${n.id}`,lemma:n.stem})),...VERB_STEMS.flatMap(v=>SYSTEMS.flatMap(s=>v.voices.map(voice=>verbParadigm(v,s,voice))))];
export function assessParadigm(p,answers){
 const cells=p.forms.flatMap((row,r)=>row.map((valid,c)=>({row:r,col:c,answers:valid,value:answers[r*3+c]||'',correct:answersMatch(answers[r*3+c],valid)})));
 return {cells,total:cells.length,correct:cells.filter(x=>x.correct).length,complete:cells.every(x=>x.correct)};
}
export function parseIndex(paradigms=PARADIGMS){
 const index=new Map();
 for(const p of paradigms)for(let r=0;r<p.forms.length;r++)for(let c=0;c<3;c++)for(const form of p.forms[r][c]){
  const id=`${p.kind}|${p.lemma}|${normalize(form)}`;
  if(!index.has(id))index.set(id,{id,kind:p.kind,lemma:p.lemma,form,analyses:[]});
  const a=p.kind==='noun'?{case:CASES[r],number:NUMBERS[c],gender:p.gender}:{person:String(r+1),number:NUMBERS[c],system:p.system,voice:p.voice};
  const q=index.get(id);if(!q.analyses.some(x=>JSON.stringify(x)===JSON.stringify(a)))q.analyses.push(a);
 }
 return [...index.values()];
}
export const PARSE_QUESTIONS=parseIndex();
export function featureOptions(q){return q.kind==='noun'?{case:CASES,number:NUMBERS,gender:['masculine','feminine','neuter']}:{person:['1','2','3'],number:NUMBERS,system:SYSTEMS,voice:['active','middle','passive']};}
export function featureTargets(q){return Object.fromEntries(Object.keys(featureOptions(q)).map(k=>[k,[...new Set(q.analyses.map(a=>a[k]))]]));}
export function assessParse(q,selected){
 const target=featureTargets(q);const fields=Object.entries(target).map(([key,wanted])=>({key,wanted,correct:[...new Set(selected[key]||[])].sort().join('|')===[...wanted].sort().join('|')}));
 return {correct:fields.every(f=>f.correct),fields,target};
}
export function shuffled(items,random=Math.random){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
