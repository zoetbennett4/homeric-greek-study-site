import {NALA_VOCAB} from './content.mjs';
export const NALA_VERSES=[
 {n:1,lines:['āsīd rājā nalo nāma vīrasenasuto balī','upapanno guṇair iṣṭai rūpavān aśvakovidaḥ'],deva:['आसीद्राजा नलो नाम वीरसेनसुतो बली ।','उपपन्नो गुणैरिष्टै रूपवानश्वकोविदः ॥१॥'],translation:'There was a king named Nala, Vīrasena’s strong son, endowed with desirable qualities, beautiful, and very skilled in horses.'},
 {n:2,lines:['atiṣṭhan manujendrāṇāṃ mūrdhni devapatir yathā','upary upari sarveṣām āditya iva tejasā'],deva:['अतिष्ठन्मनुजेन्द्राणां मूर्ध्नि देवपतिर्यथा ।','उपर्युपरि सर्वेषामादित्य इव तेजसा ॥२॥'],translation:'He stood at the head of the princes of men, like the lord of the gods, far above them all, like the sun in splendour.'},
 {n:3,lines:['brahmaṇyo vedavic chūro niṣadheṣu mahīpatiḥ','akṣapriyaḥ satyavādī mahān akṣauhiṇīpatiḥ'],deva:['ब्रह्मण्यो वेदविच्छूरो निषधेषु महीपतिः ।','अक्षप्रियः सत्यवादी महानक्षौहिणीपतिः ॥३॥'],translation:'Friendly to Brahmins, knowing the Veda, and mighty, he was lord of the earth among the Niṣadhas, beloved of the dice, truth-speaking, great, and master of a complete army.'},
 {n:4,lines:['īpsito naranārīṇām udāraḥ saṃyatendriyaḥ','rakṣitā dhanvināṃ śreṣṭhaḥ sākṣād iva manuḥ svayam'],deva:['ईप्सितो नरनारीणामुदारः संयतेन्द्रियः ।','रक्षिता धन्विनां श्रेष्ठः साक्षादिव मनुः स्वयम् ॥४॥'],translation:'Desired by men and women, excellent and having controlled senses, he was a protector, the best of bowmen, like Manu himself in person.'},
 {n:5,lines:['tathaivāsīd vidarbheṣu bhīmo bhīmaparākramaḥ','śūraḥ sarvaguṇair yuktaḥ prajākāmaḥ sa cāprajaḥ'],deva:['तथैवासीद्विदर्भेषु भीमो भीमपराक्रमः ।','शूरः सर्वगुणैर्युक्तः प्रजाकामः स चाप्रजः ॥५॥'],translation:'Likewise, among the Vidarbhas there was Bhīma, having terrible strength, mighty and joined with all good qualities. He desired offspring, but had none.'},
 {n:6,lines:['sa prajārthe paraṃ yatnam akarot susamāhitaḥ','tam abhyagacchad brahmarṣir damano nāma bhārata'],deva:['स प्रजार्थे परं यत्नमकरोत्सुसमाहितः ।','तमभ्यगच्छद्ब्रह्मर्षिर्दमनो नाम भारत ॥६॥'],translation:'Very intent, he made the greatest effort for the sake of offspring. A priestly sage named Damana came to him, O descendant of Bharata.'},
 {n:7,lines:['taṃ sa bhīmaḥ prajākāmas toṣayām āsa dharmavit','mahiṣyā saha rājendra satkāreṇa suvarcasam'],deva:['तं स भीमः प्रजाकामस्तोषयामास धर्मवित् ।','महिष्या सह राजेन्द्र सत्कारेण सुवर्चसम् ॥७॥'],translation:'That Bhīma, desiring offspring and knowing dharma, together with his chief wife satisfied the radiant sage through hospitality, O best of kings.'}
];
export function vocabKey(t){return t.normalize('NFC').replace(/^√/,'').split(' (')[0].replace(/[-\s]/g,'').toLowerCase();}
const VOCAB_BY_KEY=new Map(NALA_VOCAB.map(x=>[vocabKey(x.term),x]));
const ALIASES={
 'āsīd':['āsīt'],'rājā':['rājā'],'nalo':['nala'],'nāma':['nāma'],'vīrasenasuto':['vīrasenasuta'],'balī':['balī'],
 'upapanno':['upapanna'],'guṇair':['guṇa'],'iṣṭai':['iṣṭa'],'rūpavān':['rūpavān'],'aśvakovidaḥ':['aśvakovida'],
 'atiṣṭhan':['sthā'],'manujendrāṇāṃ':['manujendra'],'mūrdhni':['mūrdhni'],'devapatir':['devapati'],'yathā':['yathā'],
 'upary':['uparyupari'],'upari':['uparyupari'],'sarveṣām':['sarveṣām'],'āditya':['āditya'],'iva':['iva'],'tejasā':['tejasā'],
 'brahmaṇyo':['brahmaṇya'],'vedavic':['vedavid'],'chūro':['śūra'],'niṣadheṣu':['niṣadha'],'mahīpatiḥ':['mahīpati'],
 'akṣapriyaḥ':['akṣapriya'],'satyavādī':['satyavādī'],'mahān':['mahān'],'akṣauhiṇīpatiḥ':['akṣauhiṇīpati'],
 'īpsito':['īpsita'],'naranārīṇām':['naranārī'],'udāraḥ':['udāra'],'saṃyatendriyaḥ':['saṃyatendriya'],
 'rakṣitā':['rakṣitar'],'dhanvināṃ':['dhanvinām'],'śreṣṭhaḥ':['śreṣṭha'],'sākṣād':['sākṣāt'],'manuḥ':['manu'],'svayam':['svayam'],
 'tathaivāsīd':['tathaiva','āsīt'],'vidarbheṣu':['vidarbha'],'bhīmo':['bhīma'],'bhīmaparākramaḥ':['bhīmaparākrama'],
 'śūraḥ':['śūra'],'sarvaguṇair':['sarvaguṇa'],'yuktaḥ':['yukta'],'prajākāmaḥ':['prajākāma'],'sa':['sa'],'cāprajaḥ':['ca','apraja'],
 'prajārthe':['prajārthe'],'paraṃ':['para'],'yatnam':['yatna'],'akarot':['akarot'],'susamāhitaḥ':['susamāhita'],
 'tam':['tam'],'abhyagacchad':['gam'],'brahmarṣir':['brahmarṣi'],'damano':['damana'],'bhārata':['bhārata'],
 'taṃ':['tam'],'bhīmaḥ':['bhīma'],'prajākāmas':['prajākāma'],'toṣayām':['toṣayāmāsa'],'āsa':['toṣayāmāsa'],
 'dharmavit':['dharmavid'],'mahiṣyā':['mahiṣī'],'saha':['saha'],'rājendra':['rājendra'],'satkāreṇa':['satkāra'],'suvarcasam':['suvarcasam']
};
export function vocabularyFor(token){const keys=ALIASES[token]||[vocabKey(token)];return keys.map(k=>VOCAB_BY_KEY.get(k)).filter(Boolean);}
