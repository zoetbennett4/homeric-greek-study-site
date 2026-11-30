import {decodeTransfer,mergeProgress} from './progress-transfer.mjs';
import {CASES,CASE_LABELS,NUMBERS,SYSTEMS,SYSTEM_LABELS,VOICE_LABELS,NOUNS,VERB_STEMS,FORMATIONS,STEM_RULES,PREVERBS,COMPOUND_TYPES,COMPOUNDS,NALA_VOCAB} from './content.mjs';
import {FLASHCARDS,FLASH_GROUPS,flashDeck} from './flashcards.mjs?v=study-20261129';
import {PARADIGMS,PARSE_QUESTIONS,assessParadigm,featureOptions,featureTargets,assessParse,answersMatch,normalizeStem,pendingQueue,reviewCard,resetCards} from './study.mjs';
import {NALA_VERSES,vocabularyFor} from './nala.mjs';

const $=s=>document.querySelector(s),app=$('#app');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cap=s=>String(s).charAt(0).toUpperCase()+String(s).slice(1);
const TYPE=Object.fromEntries(COMPOUND_TYPES.map(t=>[t.id,t]));
const STORAGE='zoe-sanskrit-study-v2';
const defaults={tabs:{sandhi:'cards',paradigms:'fill',roots:'practice',compounds:'cards',nala:'reading'},filters:{sandhi:'all',paradigmKind:'noun',paradigmModel:'all',verbSystem:'all',verbVoice:'all',verbGroup:'all',parseKind:'all',rootGroup:'all',preverbGroup:'all',compoundType:'all'},decks:{},attempts:{},nalaScript:'scan',nalaScanVersion:0,nalaVerse:'all',nalaDrafts:{}};
let state=structuredClone(defaults),storageOK=true,lastInput=null;
try{const old=JSON.parse(localStorage.getItem(STORAGE)||'null');if(old&&typeof old==='object')state={...state,...old,tabs:{...state.tabs,...old.tabs},filters:{...state.filters,...old.filters}};}catch{storageOK=false;}
const transfer=decodeTransfer(location.hash);
if(transfer){state=mergeProgress(state,transfer.state);history.replaceState(null,'',location.pathname+location.search+'#'+transfer.page);}
if(!state.nalaScanVersion){state.nalaScript='scan';state.nalaScanVersion=1;}
function save(){try{localStorage.setItem(STORAGE,JSON.stringify(state));}catch{storageOK=false;}$('#storage-status').textContent=storageOK?'Saved in this browser':'Practice works; browser storage unavailable';}
const pages=['sandhi','paradigms','roots','compounds','nala'];
function page(){const p=location.hash.slice(1);return pages.includes(p)?p:'sandhi';}
function btn(text,action,kind=''){return `<button type="button" class="button ${kind}" data-action="${action}">${text}</button>`;}
function tabs(key,options){return `<div class="tabs" role="group" aria-label="${esc(key)} mode">${options.map(([id,label])=>`<button type="button" data-tab="${id}" data-tab-page="${key}" aria-pressed="${state.tabs[key]===id}">${label}</button>`).join('')}</div>`;}
function select(key,label,options){return `<label class="field">${label}<select data-filter="${key}" aria-label="${label}">${options.map(([id,title])=>`<option value="${esc(id)}"${String(state.filters[key])===String(id)?' selected':''}>${esc(title)}</option>`).join('')}</select></label>`;}
function head(title){return `<header class="page-head"><h1>${title}</h1></header>`;}
function ensureDeck(key,items){const ids=items.map(x=>x.id);const d=state.decks[key]||{learned:[],queue:[]};d.learned=Array.isArray(d.learned)?d.learned:[];d.queue=pendingQueue(ids,d.learned,Array.isArray(d.queue)?d.queue:[]);state.decks[key]=d;return d;}
function session(key,items){const d=ensureDeck(key,items),ids=new Set(items.map(x=>x.id)),learned=d.learned.filter(id=>ids.has(id)).length;return {key,items,d,learned,q:items.find(x=>x.id===d.queue[0])};}
function progress(s){return `<div class="progress-meta"><span>${s.learned} of ${s.items.length} complete</span><span>${s.d.queue.length} remaining</span></div><progress max="${Math.max(s.items.length,1)}" value="${s.learned}" aria-label="Practice progress"></progress>`;}
function complete(s,what='this set'){return `<section class="empty"><p class="eyebrow">SET COMPLETE</p><h2>All done for this round.</h2><p>You completed ${s.items.length} items in ${what}.</p>${btn('Start this set over','reset','primary')}</section>`;}
function attempt(s){const a=state.attempts[s.key];if(!a||a.id!==s.q?.id)state.attempts[s.key]={id:s.q?.id,values:[],selected:{},value:'',checked:false,passed:false,revealed:false};return state.attempts[s.key];}
function keyboard(){return `<div class="keyboard" aria-label="Insert an IAST character">${['ā','ī','ū','ṛ','ṝ','ṅ','ñ','ṭ','ḍ','ṇ','ś','ṣ','ṃ','ḥ'].map(c=>`<button type="button" data-character="${c}" aria-label="Insert ${c}">${c}</button>`).join('')}</div>`;}
function hint(){return '';}
function links(){return '';}
function notation(){return `<details class="notation"><summary>Notation key</summary><dl><dt>X → Y / L __ R</dt><dd>X becomes Y between L and R.</dd><dt># / · / ∥</dt><dd>Word boundary / internal join / pause.</dd><dt>∅</dt><dd>Deletion.</dd><dt>V / C / N / T</dt><dd>Vowel / consonant / nasal / stop.</dd><dt>A / I / U</dt><dd>{a, ā} / {i, ī} / {u, ū}.</dd><dt>D</dt><dd>A vowel or voiced consonant, including nasals, y/r/l/v, and h.</dd><dt>[+long]</dt><dd>The corresponding long vowel; an already long vowel stays long.</dd><dt>X (n → ṇ)</dt><dd>Vowels, velars, labials, y/v/h, or anusvāra. Intervening palatals other than y, retroflexes, and dentals block the change.</dd><dt>pragṛhya</dt><dd>Protected dual ī/ū/e and interjection vowels. These remain separate before a vowel.</dd><dt>Ā*</dt><dd>Preverb ā or the final ā of prohibitive mā.</dd><dt>Hiatus</dt><dd>After deletion of s or an external glide, keep the remaining vowels separate.</dd><dt>Alternatives</dt><dd>Before a nasal, final t → d is also allowed. Before ś, n → ñ ś is also possible. External au → ā is a rare alternative.</dd></dl></details>`;}

function nounPool(){return PARADIGMS.filter(p=>p.kind===state.filters.paradigmKind&&(state.filters.paradigmModel==='all'||(p.kind==='noun'?p.lemma===state.filters.paradigmModel:p.stem===state.filters.paradigmModel))&&(p.kind==='noun'||((state.filters.verbSystem==='all'||p.system===state.filters.verbSystem)&&(state.filters.verbVoice==='all'||p.voice===state.filters.verbVoice)&&(state.filters.verbGroup==='all'||p.group===state.filters.verbGroup))));}
function rootPool(){return FORMATIONS.filter(q=>state.filters.rootGroup==='all'||q.group===state.filters.rootGroup);}
function compoundPool(){return COMPOUNDS.filter(q=>state.filters.compoundType==='all'||q.types.includes(state.filters.compoundType));}
function preverbPool(){return PREVERBS.filter(q=>state.filters.preverbGroup==='all'||q.group===state.filters.preverbGroup);}
function currentSession(){const p=page(),t=state.tabs[p];if(p==='sandhi')return session('sandhi',flashDeck(state.filters.sandhi));if(p==='paradigms'&&t==='fill')return session('paradigms-'+state.filters.paradigmKind,nounPool());if(p==='paradigms'&&t==='parse')return session('parse',PARSE_QUESTIONS.filter(q=>state.filters.parseKind==='all'||q.kind===state.filters.parseKind));if(p==='roots'&&t==='practice')return session('roots',rootPool());if(p==='roots'&&t==='preverbs')return session('preverbs',preverbPool());if(p==='compounds'&&t!=='guide')return session('compounds-'+t,compoundPool());if(p==='nala'&&t==='vocabulary')return session('vocabulary',NALA_VOCAB);return null;}
function flash(s,kind){
 if(!s.q)return complete(s);
 const a=attempt(s),q=s.q;
 let face='',label=a.revealed?'ANSWER':'PROMPT';
 if(kind==='sandhi')face=`<span class="formula">${esc(a.revealed?q.back:q.front)}</span>`;
 if(kind==='preverb')face=`<span class="${a.revealed?'meaning':'word'}">${esc(a.revealed?q.meaning:q.form)}</span>`;
 if(kind==='vocabulary')face=`<span class="${a.revealed?'meaning':'word'}">${esc(a.revealed?q.meaning:q.term)}</span>`;
 if(kind==='compound')face=a.revealed?`<div><span class="meaning">${q.types.map(x=>esc(TYPE[x].name)).join(' / ')}</span><p class="compound-split">${esc(q.parts.join(' + '))} → ${esc(q.form)}-</p>${q.base?`<p class="tiny">Underlying base: ${TYPE[q.base].name}</p>`:''}${q.note?`<p class="tiny">${esc(q.note)}</p>`:''}</div>`:`<div><span class="word">${esc(q.form)}-</span><p class="compound-meaning">${esc(q.meaning)}</p></div>`;
 return `${progress(s)}<section class="panel"><div class="panel-head"><p class="eyebrow">${kind==='compound'?`NALA · ${esc(q.location)}`:kind==='sandhi'?FLASH_GROUPS[q.group]:kind==='preverb'?q.group.toUpperCase():'YOUR VOCABULARY HANDOUT'}</p><span class="tag">${label}</span></div><button type="button" class="flash-face" data-action="flip" aria-pressed="${a.revealed}">${face}</button><div class="actions">${a.revealed?btn('Again · 1','again')+btn('Got it · 2','got','primary push'):btn('Reveal answer','flip','primary')}${btn('Skip for now →','skip','subtle push')}</div></section><div class="under-panel">${btn('Start this set over','reset','subtle')}</div>`;
}
function renderSandhi(){
 const s=session('sandhi',flashDeck(state.filters.sandhi));
 return head('Sandhi rules')+tabs('sandhi',[['cards','Flashcards'],['rules','All rules']])+`<div class="toolbar">${select('sandhi','Rule group',Object.entries(FLASH_GROUPS))}</div>`+(state.tabs.sandhi==='rules'?`<div class="table-scroll"><table class="rule-table"><thead><tr><th>Rule</th></tr></thead><tbody>${s.items.map(q=>`<tr><td>${esc(q.back)}</td></tr>`).join('')}</tbody></table></div>`:flash(s,'sandhi'))+notation();
}
function renderFill(){
 const s=session('paradigms-'+state.filters.paradigmKind,nounPool());
 const kind=state.filters.paradigmKind;
 const stems=kind==='noun'?NOUNS.map(n=>[n.stem,`${n.stem}- · ${n.gender}`]):VERB_STEMS.map(v=>[v.stem,`${v.stem}- (√${v.root})`]);
 let toolbar=`<div class="toolbar">${select('paradigmKind','Practice',[['noun','Nouns'],['verb','Verbs']])}${select('paradigmModel','Stem',[['all','Random stem'],...stems])}`;
 if(kind==='verb')toolbar+=select('verbSystem','Tense / mood',[['all','All four'],...SYSTEMS.map(x=>[x,SYSTEM_LABELS[x]])])+select('verbVoice','Voice',[['all','All voices'],...Object.entries(VOICE_LABELS)]);
 toolbar+='</div>';
 if(!s.items.length)return toolbar+`<section class="empty"><h2>No matching paradigms.</h2><p>Choose another voice, tense, or stem.</p>${btn('Clear filters','clear-filters','primary')}</section>`;
 if(!s.q)return toolbar+complete(s,'these paradigms');
 const p=s.q,a=attempt(s),assessment=a.checked?assessParadigm(p,a.values):null;
 const title=kind==='noun'?`${p.stem}-`:`${p.stem}-`;
 const description=kind==='noun'?`${p.gender} · ${p.meaning}`:`√${p.lemma} · ${SYSTEM_LABELS[p.system]} · ${VOICE_LABELS[p.voice]}`;
 const rows=kind==='noun'?CASE_LABELS:['1st person','2nd person','3rd person'];
 return toolbar+progress(s)+`<section class="panel"><div class="panel-head"><p class="eyebrow">FILL THE WHOLE PARADIGM</p><span class="tag">${p.forms.length*3} FORMS</span></div><p class="lemma-line">${esc(title)}</p><p class="lemma-info">${esc(description)}</p><table class="paradigm"><thead><tr><th scope="col">${kind==='noun'?'Case':'Person'}</th>${NUMBERS.map(x=>`<th scope="col">${cap(x)}</th>`).join('')}</tr></thead><tbody>${p.forms.map((row,r)=>`<tr><th scope="row">${rows[r]}</th>${row.map((valid,c)=>{const i=r*3+c,mark=assessment?.cells[i];return `<td><input type="text" data-paradigm-cell="${i}" aria-label="${rows[r]}, ${NUMBERS[c]}" value="${esc(a.values[i]||'')}" class="${mark?(mark.correct?'correct':'wrong'):''}" spellcheck="false" autocomplete="off" autocapitalize="none" aria-invalid="${mark&&!mark.correct?'true':'false'}">${a.revealed?`<span class="cell-answer">${esc(valid.join(' / '))}</span>`:''}</td>`;}).join('')}</tr>`).join('')}</tbody></table>${keyboard()}<p class="tiny">One form per cell; keep final -s.</p>${assessment?`<div class="feedback ${assessment.complete?'good':'bad'}" role="status">${assessment.correct} / ${assessment.total} correct.${assessment.complete?' Whole paradigm complete.':' Correct the highlighted cells and check again.'}</div>`:''}<div class="actions">${btn(a.passed||a.revealed?'Next paradigm →':'Check whole paradigm','check','primary')}${btn('Show answers','reveal','subtle')}${btn('Skip →','skip','subtle push')}</div>${hint()}</section><div class="under-panel">${btn('New round','reset','subtle')}</div>`;
}
function featureLabel(key,value){if(key==='system')return SYSTEM_LABELS[value];if(key==='person')return {'1':'1st','2':'2nd','3':'3rd'}[value];return cap(value);}
function renderParse(){
 const s=session('parse',PARSE_QUESTIONS.filter(q=>state.filters.parseKind==='all'||q.kind===state.filters.parseKind));
 const toolbar=`<div class="toolbar">${select('parseKind','Forms',[['all','Nouns and verbs'],['noun','Nouns'],['verb','Verbs']])}</div>`;
 if(!s.q)return toolbar+complete(s,'parsing');
 const q=s.q,a=attempt(s),result=a.checked?assessParse(q,a.selected):null;
 return toolbar+progress(s)+`<section class="panel"><div class="panel-head"><p class="eyebrow">RANDOM FORM PARSING</p><span class="tag">${q.kind.toUpperCase()}</span></div><p class="parse-form">${esc(q.form)}</p><p class="parse-stem">${q.kind==='noun'?'Stem':'Root'}: ${q.kind==='noun'?'':'√'}${esc(q.lemma)}${q.kind==='noun'?'-':''}</p><p class="center-note">Select all valid features.</p><div class="feature-grid">${Object.entries(featureOptions(q)).map(([key,options])=>{const f=result?.fields.find(x=>x.key===key);return `<fieldset class="${f?(f.correct?'correct':'wrong'):''}"><legend>${key==='system'?'Tense / mood':cap(key)}</legend><div class="check-options">${options.map(value=>`<label><input type="checkbox" data-feature="${key}" value="${value}"${(a.selected[key]||[]).includes(value)?' checked':''}>${featureLabel(key,value)}</label>`).join('')}</div></fieldset>`;}).join('')}</div>${result?`<div class="feedback ${result.correct?'good':'bad'}" role="status">${result.correct?'All valid features identified.':'Some features are missing or do not apply. Try the highlighted groups again.'}</div>`:''}${a.revealed?`<div class="feedback">${q.analyses.map(x=>`<p>${Object.entries(x).map(([k,v])=>featureLabel(k,v)).join(' · ')}</p>`).join('')}</div>`:''}<div class="actions">${btn(a.passed||a.revealed?'Next form →':'Check parsing','check','primary')}${btn('Show analyses','reveal','subtle')}${btn('Skip →','skip','subtle push')}</div>${hint()}</section><div class="under-panel">${btn('New round','reset','subtle')}</div>`;
}
function renderParadigms(){return head('Paradigms')+tabs('paradigms',[['fill','Whole paradigms'],['parse','Random parsing']])+(state.tabs.paradigms==='parse'?renderParse():renderFill());}

function renderRoots(){
 let html=head('Root formations')+tabs('roots',[['practice','Stem practice'],['preverbs','Preverbs'],['rules','Formation rules']]);
 if(state.tabs.roots==='preverbs'){
  const s=session('preverbs',preverbPool());
  return html+`<div class="toolbar">${select('preverbGroup','Cards',[['all','Preverbs and prefixes'],['preverb','Preverbs only'],['prefix','Noun / adjective prefixes']])}</div>`+flash(s,'preverb')+`<details class="notation"><summary>All preverbs and prefixes</summary><div class="table-scroll"><table class="rule-table"><thead><tr><th>Form</th><th>Common meaning</th></tr></thead><tbody>${PREVERBS.map(x=>`<tr><td>${esc(x.form)}</td><td>${esc(x.meaning)}</td></tr>`).join('')}</tbody></table></div></details>`+links([['Preverbs handout','sources/preverbs.pdf']]);
 }
 html+=`<div class="toolbar">${select('rootGroup','Formation',[['all','Present and passive'],['present','Present'],['passive','Passive']])}</div>`;
 if(state.tabs.roots==='rules')return html+`<div class="table-scroll"><table class="rule-table"><thead><tr><th>Formation rule</th><th>Example</th></tr></thead><tbody>${STEM_RULES.filter(x=>state.filters.rootGroup==='all'||x.group===state.filters.rootGroup).map(x=>`<tr><td>${esc(x.rule)}</td><td>${esc(x.example)}</td></tr>`).join('')}</tbody></table></div><div class="note-block"><strong>Imperfects:</strong> preverb + augment + present stem + ending.<br/><span class="serif">abhi + a + gacchat → abhyagacchat</span><br/><strong>Passive:</strong> form the passive stem from the root, then add middle endings.</div>`;
 const s=session('roots',rootPool());if(!s.q)return html+complete(s,'stem formations');const q=s.q,a=attempt(s);
 return html+progress(s)+`<section class="panel"><div class="panel-head"><p class="eyebrow">${q.group.toUpperCase()} STEM</p><span class="tag">${esc(q.label)}</span></div><div class="root-prompt">√${esc(q.root)}</div><p class="center-note">Include the stem-final vowel.</p><label class="sr-only" for="single-answer">${q.group} stem</label><input id="single-answer" class="single-input" type="text" data-single-answer value="${esc(a.value)}" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Type the stem">${keyboard()}${a.checked?`<div class="feedback ${a.passed?'good':'bad'}" role="status">${a.passed?'Correct stem.':'Not quite. Check the grade, stem suffix, and vowel lengths.'}${a.passed?`<p class="serif">${esc(q.rule)}</p>`:''}</div>`:''}${a.revealed?`<div class="feedback"><span class="serif">${esc(q.root)} → ${esc(q.answers.map(x=>x+'-').join(' / '))}</span><p>${esc(q.rule)}</p></div>`:''}<div class="actions">${btn(a.passed||a.revealed?'Next root →':'Check stem','check','primary')}${btn('Show answer','reveal','subtle')}${btn('Skip →','skip','subtle push')}</div>${hint()}</section><div class="under-panel">${btn('New round','reset','subtle')}</div>`;
}

function renderCompoundGuide(){return `<div class="note-block"><strong>Three families:</strong> copulative, determinative, and possessive. Determinatives divide into dependent tatpuruṣas and descriptive karmadhārayas.</div><div class="guide-grid">${COMPOUND_TYPES.map(t=>`<article class="guide-card"><span class="family">${t.family}</span><h2>${t.name}</h2><div class="relation">${esc(t.relation)}</div><p>${esc(t.formation)}</p><div class="example">${esc(t.example)}<p>${esc(t.meaning)}</p></div></article>`).join('')}</div><h2 class="section-title">Build, then interpret</h2><div class="note-block"><strong>1.</strong> Combine the member stems and apply sandhi.<br/><strong>2.</strong> Inflect the whole compound. Usually only the last member takes the external case ending.<br/><strong>3.</strong> Decide whether the compound names its final head or describes an outside possessor. Classical stem shapes alone do not identify the type.<br/><br/>A bahuvrīhi can be based on a determinative: <span class="serif">saṃyata-indriya-</span> has a karmadhāraya base; <span class="serif">prajā-kāma-</span> has a tatpuruṣa base.<br/><br/>For nested compounds, start at the end and work backwards: <span class="serif">manu-ja-indra-</span>; <span class="serif">jarā-maraṇa-mokṣa-</span>, “freedom from old age and death,” has a dvandva inside a tatpuruṣa.</div><h2 class="section-title">Nala examples</h2><input class="search" type="search" data-search="compounds" placeholder="Find a compound, meaning, or type" aria-label="Search compound examples"><div class="table-scroll" style="margin-top:15px"><table class="rule-table"><thead><tr><th>Compound</th><th>Meaning and type</th></tr></thead><tbody id="compound-reference">${compoundRows(COMPOUNDS)}</tbody></table></div>`;}
function compoundRows(list){return list.map(q=>`<tr><td>${esc(q.form)}-<small>${esc(q.parts.join(' + '))}</small></td><td>${esc(q.meaning)}<small>${q.types.map(x=>TYPE[x].name).join(' / ')} · Nala ${esc(q.location)}${q.base?` · base: ${TYPE[q.base].name}`:''}</small></td></tr>`).join('');}
function renderCompounds(){
 let html=head('Compound formation')+tabs('compounds',[['cards','Flashcards'],['classify','Classify'],['build','Build'],['guide','Formation guide']]);
 if(state.tabs.compounds==='guide')return html+renderCompoundGuide()+compoundLinks();
 html+=`<div class="toolbar">${select('compoundType','Compound type',[['all','All types'],...COMPOUND_TYPES.map(t=>[t.id,t.name])])}</div>`;
 const s=session('compounds-'+state.tabs.compounds,compoundPool());
 if(state.tabs.compounds==='cards')return html+flash(s,'compound')+compoundLinks();
 if(!s.q)return html+complete(s,'compounds')+compoundLinks();
 const q=s.q,a=attempt(s),build=state.tabs.compounds==='build';
 return html+progress(s)+`<section class="panel"><div class="panel-head"><p class="eyebrow">${build?'FORM THE COMPOUND':'IDENTIFY THE COMPOUND'}</p><span class="tag">NALA ${esc(q.location)}</span></div><p class="compound-prompt">${esc(build?q.parts.join(' + '):q.form+'-')}</p><p class="compound-meaning">${esc(q.meaning)}</p>${build?`<label class="sr-only" for="single-answer">Completed compound stem</label><input id="single-answer" class="single-input" type="text" data-single-answer value="${esc(a.value)}" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Type the compound stem">${keyboard()}<p class="tiny">Stem only; final hyphen optional.</p>`:`<div class="type-options">${COMPOUND_TYPES.map(t=>`<label class="type-option"><input type="radio" name="compound-type" data-compound-type value="${t.id}"${a.value===t.id?' checked':''}><span><strong>${t.name}</strong><small>${t.family}</small></span></label>`).join('')}</div>`}${a.checked?`<div class="feedback ${a.passed?'good':'bad'}" role="status">${a.passed?'Correct.':build?'Not quite. Check the join and any change to the final member.':'That type does not match the meaning given in your handout.'}</div>`:''}${a.revealed||a.passed?`<div class="feedback"><p class="serif">${esc(q.form)}- · ${q.types.map(x=>TYPE[x].name).join(' / ')}</p><p>${esc(q.parts.join(' + '))}${q.base?` · underlying ${TYPE[q.base].name}`:''}</p>${q.note?`<p>${esc(q.note)}</p>`:''}</div>`:''}<div class="actions">${btn(a.passed||a.revealed?'Next compound →':'Check answer','check','primary')}${btn('Show answer','reveal','subtle')}${btn('Skip →','skip','subtle push')}</div>${hint()}</section><div class="under-panel">${btn('New round','reset','subtle')}</div>`+compoundLinks();
}
function compoundLinks(){return links([['Compound formation handout','sources/compounds.pdf'],['Nala compound examples','sources/nala-compounds.pdf']]);}

function glossaryRows(list){return list.map(v=>`<article class="gloss-entry"><h3>${esc(v.term)}</h3><p>${esc(v.meaning)}</p></article>`).join('');}
function renderNala(){
 let html=head('Nala 1–7')+tabs('nala',[['reading','Reading'],['vocabulary','Vocabulary cards'],['glossary','Vocabulary list']]);
 if(state.tabs.nala==='vocabulary')return html+flash(session('vocabulary',NALA_VOCAB),'vocabulary')+nalaLinks();
 if(state.tabs.nala==='glossary')return html+`<input type="search" class="search" data-search="vocabulary" placeholder="Find a form or meaning" aria-label="Search Nala vocabulary"><div id="vocabulary-list" class="gloss-list" style="margin-top:20px">${glossaryRows(NALA_VOCAB)}</div>`+nalaLinks();
 html+=`<div class="verse-toolbar"><label class="field">Verse<select id="nala-verse" aria-label="Nala verse"><option value="all">All seven verses</option>${NALA_VERSES.map(v=>`<option value="${v.n}"${String(state.nalaVerse)===String(v.n)?' selected':''}>Verse ${v.n}</option>`).join('')}</select></label><label class="field">Display<select id="nala-script" aria-label="Reading display">${[['scan','Original print'],['both','Original print + IAST'],['iast','IAST']].map(([v,l])=>`<option value="${v}"${state.nalaScript===v?' selected':''}>${l}</option>`).join('')}</select></label></div>`;
 html+=NALA_VERSES.filter(v=>state.nalaVerse==='all'||String(v.n)===String(state.nalaVerse)).map(v=>`<article class="verse" id="verse-${v.n}"><div class="verse-top"><span class="verse-number">${String(v.n).padStart(2,'0')}</span><span class="tag">NALA I.${v.n}</span></div>${state.nalaScript!=='iast'?`<img class="verse-scan" src="images/nala/verse-${v.n}.webp" alt="${esc(v.deva.join(' '))}" lang="sa" width="1240" height="232" decoding="async">`:''}${state.nalaScript!=='scan'?`<div class="iast" lang="sa-Latn">${v.lines.map(line=>line.split(' ').map(t=>`<button type="button" class="word-button" data-vocab-word="${esc(t)}" aria-label="Vocabulary for ${esc(t)}">${esc(t)}</button>`).join(' ')).join('<br>')}</div>`:`<div class="verse-vocab">${btn('Vocabulary for this verse','verse-vocab-'+v.n,'subtle')}</div>`}<details class="translation-practice"><summary>Translation</summary><label class="sr-only" for="translation-${v.n}">Your translation of verse ${v.n}</label><textarea id="translation-${v.n}" data-translation="${v.n}" placeholder="Your translation…">${esc(state.nalaDrafts[v.n]||'')}</textarea><details><summary>Suggested translation</summary><p class="model-translation">${esc(v.translation)}</p></details></details></article>`).join('');
 return html+nalaLinks();
}
function nalaLinks(){return links([['Assigned Nala reading','sources/nala-reading.pdf'],['Vocabulary prep sheet','sources/nala-vocabulary.pdf'],['Devanāgarī writing reference','sources/devanagari-writing.pdf']]);}

function render(focus=false){
 document.querySelectorAll('[data-page]').forEach(x=>{if(x.dataset.page===page())x.setAttribute('aria-current','page');else x.removeAttribute('aria-current');});
 app.innerHTML=({sandhi:renderSandhi,paradigms:renderParadigms,roots:renderRoots,compounds:renderCompounds,nala:renderNala})[page()]();
 document.title=({sandhi:'Sandhi rules',paradigms:'Paradigms',roots:'Root formations',compounds:'Compounds',nala:'Nala 1–7'})[page()]+' · Sanskrit study';
 save();
 if(focus){const first=app.querySelector('input[type=text]');if(first){first.focus({preventScroll:true});lastInput=first;}}
}
function advance(correct=false){const s=currentSession();if(!s?.q)return;Object.assign(s.d,reviewCard(s.d.queue,s.d.learned,correct));delete state.attempts[s.key];render(true);}
function check(){
 const s=currentSession();if(!s?.q)return;const a=attempt(s);if(a.passed||a.revealed)return advance(a.passed);
 a.checked=true;
 if(page()==='paradigms'&&state.tabs.paradigms==='fill')a.passed=assessParadigm(s.q,a.values).complete;
 else if(page()==='paradigms')a.passed=assessParse(s.q,a.selected).correct;
 else if(page()==='roots')a.passed=answersMatch(a.value,s.q.answers,true);
 else if(page()==='compounds')a.passed=state.tabs.compounds==='build'?answersMatch(a.value,[s.q.form],true):s.q.types.includes(a.value);
 render();
 const wrong=app.querySelector('input.wrong, fieldset.wrong input');if(wrong){wrong.focus({preventScroll:true});lastInput=wrong;}else if(!a.passed){const one=$('#single-answer');one?.focus({preventScroll:true});lastInput=one;}
}
function isFlash(){return (page()==='sandhi'&&state.tabs.sandhi==='cards')||(page()==='roots'&&state.tabs.roots==='preverbs')||(page()==='compounds'&&state.tabs.compounds==='cards')||(page()==='nala'&&state.tabs.nala==='vocabulary');}
function flip(){const s=currentSession();if(!s?.q)return;const a=attempt(s);a.revealed=!a.revealed;render();}
function reset(){const s=currentSession();if(!s)return;const ids=s.items.map(x=>x.id);s.d.learned=resetCards(ids,s.d.learned);s.d.queue=[];delete state.attempts[s.key];render(true);}
function showGloss(entries,title='Vocabulary'){$('#vocab-title').textContent=title;$('#vocab-content').innerHTML=glossaryRows(entries);$('#vocab-dialog').showModal();}
app.addEventListener('click',e=>{
 const tab=e.target.closest('[data-tab]');if(tab){state.tabs[tab.dataset.tabPage]=tab.dataset.tab;render();return;}
 const character=e.target.closest('[data-character]');if(character){const input=lastInput?.isConnected?lastInput:app.querySelector('input[type=text]');if(input&&typeof input.setRangeText==='function'){input.focus({preventScroll:true});input.setRangeText(character.dataset.character,input.selectionStart,input.selectionEnd,'end');input.dispatchEvent(new Event('input',{bubbles:true}));}return;}
 const word=e.target.closest('[data-vocab-word]');if(word){showGloss(vocabularyFor(word.dataset.vocabWord),word.dataset.vocabWord);return;}
 const button=e.target.closest('[data-action]');if(!button)return;const action=button.dataset.action;
 if(action.startsWith('verse-vocab-')){const n=Number(action.split('-').at(-1)),v=NALA_VERSES.find(x=>x.n===n);const unique=[...new Map(v.lines.flatMap(l=>l.split(' ').flatMap(vocabularyFor)).map(x=>[x.id,x])).values()];showGloss(unique,`Verse ${n} vocabulary`);return;}
 if(action==='flip')flip();if(action==='got')advance(true);if(action==='again'||action==='skip')advance(false);if(action==='reset')reset();if(action==='check')check();
 if(action==='reveal'){const s=currentSession();if(s?.q){attempt(s).revealed=true;render();}}
 if(action==='clear-filters'){state.filters.paradigmModel='all';state.filters.verbSystem='all';state.filters.verbVoice='all';state.filters.verbGroup='all';render();}
});
app.addEventListener('change',e=>{
 const t=e.target;if(t.dataset.filter){state.filters[t.dataset.filter]=t.value;if(t.dataset.filter==='paradigmKind')state.filters.paradigmModel='all';render();return;}
 if(t.dataset.feature){const s=currentSession();if(!s?.q)return;const a=attempt(s),k=t.dataset.feature,values=new Set(a.selected[k]||[]);t.checked?values.add(t.value):values.delete(t.value);a.selected[k]=[...values];a.passed=false;a.checked=false;save();}
 if(t.dataset.compoundType!==undefined){const s=currentSession();if(s?.q){const a=attempt(s);a.value=t.value;a.passed=false;a.checked=false;save();}}
 if(t.id==='nala-script'){state.nalaScript=t.value;render();}if(t.id==='nala-verse'){state.nalaVerse=t.value;render();}
});
app.addEventListener('focusin',e=>{if(e.target.matches('input[type=text]'))lastInput=e.target;});
app.addEventListener('input',e=>{
 const t=e.target;if(t.dataset.paradigmCell!==undefined){const s=currentSession();if(s?.q){const a=attempt(s);a.values[Number(t.dataset.paradigmCell)]=t.value;a.passed=false;save();}}
 if(t.dataset.singleAnswer!==undefined){const s=currentSession();if(s?.q){const a=attempt(s);a.value=t.value;a.passed=false;save();}}
 if(t.dataset.translation){state.nalaDrafts[t.dataset.translation]=t.value;save();}
 if(t.dataset.search==='compounds'){const v=t.value.toLocaleLowerCase();$('#compound-reference').innerHTML=compoundRows(COMPOUNDS.filter(q=>[q.form,q.meaning,...q.types.map(x=>TYPE[x].name)].join(' ').toLocaleLowerCase().includes(v)));}
 if(t.dataset.search==='vocabulary'){const v=t.value.toLocaleLowerCase();$('#vocabulary-list').innerHTML=glossaryRows(NALA_VOCAB.filter(q=>(q.term+' '+q.meaning).toLocaleLowerCase().includes(v)));}
});
$('#close-vocab').addEventListener('click',()=>$('#vocab-dialog').close());
$('.skip-link').addEventListener('click',e=>{e.preventDefault();$('#main-content').focus();});
document.addEventListener('keydown',e=>{
 if($('#vocab-dialog').open||e.isComposing)return;
 if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();if(currentSession())advance(false);return;}
 const editable=e.target.matches('input[type=text],input[type=search],textarea,select');
 if(isFlash()&&!editable){if([' ','Enter'].includes(e.key)&&e.target.tagName!=='BUTTON'){e.preventDefault();flip();}if(e.key==='1'){e.preventDefault();const s=currentSession();if(s?.q&&attempt(s).revealed)advance(false);}if(e.key==='2'){e.preventDefault();const s=currentSession();if(s?.q&&attempt(s).revealed)advance(true);}if(e.key==='ArrowRight'){e.preventDefault();advance(false);}}
 else if(e.key==='Enter'&&!e.shiftKey&&!e.target.matches('textarea,select,input[type=search],button')&&currentSession()){e.preventDefault();check();}
});
window.addEventListener('hashchange',()=>{render();window.scrollTo({top:0,behavior:'instant'});});
render();
