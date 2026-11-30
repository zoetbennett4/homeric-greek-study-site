import { NOUN_BASE, SOURCE_ROWS } from './reference-data.mjs';
export {COMPOUNDS,PREVERBS,NALA_VOCAB} from './handout-data.mjs';
export const CASES=['nominative','accusative','instrumental','dative','ablative','genitive','locative','vocative'];
export const CASE_LABELS=['Nominative','Accusative','Instrumental','Dative','Ablative','Genitive','Locative','Vocative'];
export const NUMBERS=['singular','dual','plural'];
export const SYSTEMS=['present','imperfect','imperative','optative'];
export const SYSTEM_LABELS={present:'Present indicative',imperfect:'Imperfect indicative',imperative:'Imperative',optative:'Optative'};
export const VOICE_LABELS={active:'Active',middle:'Middle',passive:'Passive'};
export const NOUNS=NOUN_BASE.map(n=>({...n,kind:'noun'}));
function nounFrom(id,base,oldPrefix,newPrefix,opts={}){
 const b=NOUNS.find(n=>n.id===base);
 const n={...b,...opts,id,stem:id,forms:b.forms.map(row=>row.map(answers=>answers.map(x=>x.replaceAll(oldPrefix,newPrefix))))};
 if(opts.gender==='feminine'&&b.gender!=='feminine')n.forms[1][2]=n.forms[1][2].map(x=>x.replace(/ṝn$/,'ṝs'));
 NOUNS.push(n);
}
nounFrom('bhartṛ','kartṛ','kar','bhar',{meaning:'husband; supporter'});
nounFrom('dātṛ','kartṛ','kar','dā',{meaning:'giver'});
nounFrom('netṛ','kartṛ','kar','ne',{meaning:'leader'});
nounFrom('rakṣitṛ','kartṛ','kart','rakṣit',{meaning:'protector'});
nounFrom('bhrātṛ','pitṛ','pit','bhrāt',{meaning:'brother'});
nounFrom('duhitṛ','pitṛ','pit','duhit',{meaning:'daughter',gender:'feminine'});
nounFrom('svasṛ','kartṛ','kart','svas',{meaning:'sister',gender:'feminine'});
// Perry permits -us and -ur here; keep -us as the displayed model answer.
for(const n of NOUNS.filter(x=>x.group.startsWith('ṛ')))for(const r of [4,5])for(const form of [...n.forms[r][0]])if(form.endsWith('us'))n.forms[r][0].push(form.slice(0,-1)+'r');
export const VERB_ENDINGS={
 present:{active:[['āmi','āvas','āmas'],['asi','athas','atha'],['ati','atas','anti']],middle:[['e','āvahe','āmahe'],['ase','ethe','adhve'],['ate','ete','ante']]},
 imperfect:{active:[['am','āva','āma'],['as','atam','ata'],['at','atām','an']],middle:[['e','āvahi','āmahi'],['athās','ethām','adhvam'],['ata','etām','anta']]},
 imperative:{active:[['āni','āva','āma'],['a','atam','ata'],['atu','atām','antu']],middle:[['ai','āvahai','āmahai'],['asva','ethām','adhvam'],['atām','etām','antām']]},
 optative:{active:[['eyam','eva','ema'],['es','etam','eta'],['et','etām','eyus']],middle:[['eya','evahi','emahi'],['ethās','eyāthām','edhvam'],['eta','eyātām','eran']]}
};
export const VERB_STEMS=[
 {id:'vad',root:'vad',stem:'vada',group:'a',voices:['active'],meaning:'speak'},
 {id:'bhū',root:'bhū',stem:'bhava',group:'a',voices:['active'],meaning:'be, become'},
 {id:'gam',root:'gam',stem:'gaccha',group:'a',voices:['active'],meaning:'go'},
 {id:'kṣip',root:'kṣip',stem:'kṣipa',group:'a',voices:['active'],meaning:'throw'},
 {id:'iṣ',root:'iṣ',stem:'iccha',group:'a',voices:['active'],meaning:'wish'},
 {id:'labh',root:'labh',stem:'labha',group:'a',voices:['middle'],meaning:'obtain'},
 {id:'sev',root:'sev',stem:'seva',group:'a',voices:['middle'],meaning:'serve'},
 {id:'ram',root:'ram',stem:'rama',group:'a',voices:['middle'],meaning:'enjoy oneself'},
 {id:'tuṣ',root:'tuṣ',stem:'tuṣya',group:'ya',voices:['active'],meaning:'be pleased'},
 {id:'div',root:'div',stem:'dīvya',group:'ya',voices:['active'],meaning:'play'},
 {id:'yudh',root:'yudh',stem:'yudhya',group:'ya',voices:['middle'],meaning:'fight'},
 {id:'cur',root:'cur',stem:'coraya',group:'aya',voices:['active','middle'],meaning:'steal'},
 {id:'kṛ-passive',root:'kṛ',stem:'kriya',group:'passive',voices:['passive'],meaning:'be made'},
 {id:'gam-passive',root:'gam',stem:'gamya',group:'passive',voices:['passive'],meaning:'be gone to'},
 {id:'nī-passive',root:'nī',stem:'nīya',group:'passive',voices:['passive'],meaning:'be led'},
 {id:'labh-passive',root:'labh',stem:'labhya',group:'passive',voices:['passive'],meaning:'be obtained'},
 {id:'bandh-passive',root:'bandh',stem:'badhya',group:'passive',voices:['passive'],meaning:'be bound'}
];
export const STEM_RULES=SOURCE_ROWS.FORMATION.slice(3).map(([rule,example],i)=>({id:`formation-${i}`,rule,example,group:i<6?'present':'passive'}));
const formations=[];
function roots(group,label,rule,pairs){for(const [root,...answers] of pairs)formations.push({id:`${group}-${label}-${root}`,group,label,root,answers,rule});}
roots('present','I','R[guṇa, where possible] + a',[
 ['bhū','bhava'],['nī','naya'],['ji','jaya'],['smṛ','smara'],['budh','bodha'],['vad','vada'],['jīv','jīva'],['nind','ninda']]);
roots('present','VI','R + a; no regular guṇa',[['kṣip','kṣipa'],['likh','likha'],['tud','tuda']]);
roots('present','IV','R + ya; observe the lexical stem',[
 ['tuṣ','tuṣya'],['lubh','lubhya'],['div','dīvya'],['yudh','yudhya'],['tam','tāmya'],['mad','mādya'],['śam','śāmya'],['śram','śrāmya'],['vyadh','vidhya']]);
roots('present','aya','Strengthened root + aya',[
 ['cur','coraya'],['vid','vedaya'],['dhṛ','dhāraya'],['bhū','bhāvaya'],['bhī','bhāyaya'],['kṣal','kṣālaya'],['jan','janaya'],['pīḍ','pīḍaya']]);
roots('present','special','Learn this present stem',[
 ['gam','gaccha'],['yam','yaccha'],['sad','sīda'],['guh','gūha'],['sthā','tiṣṭha'],['pā','piba'],['ghrā','jighra'],['iṣ','iccha'],['ṛ','ṛccha'],['prach','pṛccha'],['sic','siñca'],['muc','muñca'],['kṛt','kṛnta'],['lip','limpa'],['lup','lumpa'],['dṛś','paśya'],['mṛ','mriya'],['jan','jāya']]);
roots('passive','passive','Weak root + ya; use middle endings',[
 ['labh','labhya'],['gam','gamya'],['dṛś','dṛśya'],['likh','likhya'],['bandh','badhya'],['vac','ucya'],['vad','udya'],['vap','upya'],['vas','uṣya'],['vah','uhya'],['svap','supya'],['yaj','ijya'],['grah','gṛhya'],['prach','pṛcchya'],['śās','śiṣya'],['ji','jīya'],['su','sūya'],['nī','nīya'],['kṛ','kriya'],['hṛ','hriya'],['smṛ','smarya'],['tṝ','tīrya'],['kṝ','kīrya'],['pṝ','pūrya'],['dā','dīya'],['dhā','dhīya'],['mā','mīya'],['dhyā','dhyāya'],['tan','tāya','tanya'],['khan','khāya','khanya']]);
roots('passive','aya → ya','Replace -aya- with -ya- in the strengthened stem',[['coraya','corya'],['gaṇaya','gaṇya'],['bhāvaya','bhāvya']]);
export const FORMATIONS=formations;
export const COMPOUND_TYPES=[
 {id:'dvandva',name:'Dvandva',family:'Copulative',relation:'X and Y',formation:'Join coordinated noun stems. Inflect in the dual or plural, taking gender and declension from the last member; or use a neuter singular collective.',example:'nara + nārī → naranārī-',meaning:'men and women'},
 {id:'tatpurusa',name:'Tatpuruṣa',family:'Determinative · dependent',relation:'Y of / by / for / in X',formation:'The first member stands in a case relation to the last. With a passive participle, the first member often names the agent.',example:'vīrasena + suta → vīrasenasuta-',meaning:'son of Vīrasena'},
 {id:'karmadharaya',name:'Karmadhāraya',family:'Determinative · descriptive',relation:'X describes Y',formation:'An adjective or noun used adjectivally describes the last member. Outside the compound the two would agree in case. An adverb can instead modify an adjective.',example:'sarva + guṇa → sarvaguṇa-',meaning:'all qualities'},
 {id:'bahuvrihi',name:'Bahuvrīhi',family:'Possessive',relation:'someone / something having X-Y',formation:'The whole is an adjective describing an outside possessor. The final member may change its gender or stem form to allow agreement.',example:'saṃyata + indriya → saṃyatendriya-',meaning:'having controlled senses'}
];
