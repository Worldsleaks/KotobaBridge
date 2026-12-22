'use strict';
// Independently implemented regular paradigms and explicit exceptions.
// See docs/LINGUISTIC-SOURCES.md for references and scope.
const GODAN=Object.freeze({
 'う':['わ','い','って'], 'く':['か','き','いて'],
 'ぐ':['が','ぎ','いで'], 'す':['さ','し','して'],
 'つ':['た','ち','って'], 'ぬ':['な','に','んで'],
 'ぶ':['ば','び','んで'], 'む':['ま','み','んで'],
 'る':['ら','り','って']
});
function verbForms(word, verbClass){
 if (verbClass==='suru') {
   if(!word.endsWith('する')) throw new Error('invalid suru lemma');
   const b=word.slice(0,-2);
   return makeVerb(b+'し',b+'し',b+'して');
 }
 if(verbClass==='kuru'){
   if(word==='来る')return makeVerb('来','来','来て');
   if(word==='くる') return makeVerb('き','こ','きて');
   throw new Error('invalid kuru lemma');
 }
 if(verbClass==='aru'){
   if(word!=='ある')throw new Error('invalid aru lemma');
   return {...makeVerb('あり','','あって'),'plain-negative':'ない','plain-past-negative':'なかった'};
 }
 const last=word.slice(-1), stem=word.slice(0,-1);
 if(verbClass==='ichidan'){
   if(last!=='る')throw new Error('invalid ichidan lemma');
   return makeVerb(stem,stem,stem+'て');
 }
 if(verbClass==='godan'||verbClass==='iku'){
   const shifts=GODAN[last];
   if(!shifts || (verbClass==='iku' && !['行く','いく'].includes(word))) throw new Error('invalid godan lemma');
   return makeVerb(stem+shifts[1],stem+shifts[0],stem+(verbClass==='iku'?'って':shifts[2]));
 }
 throw new Error('unsupported verb class');
}
function makeVerb(masuStem, naiStem, te){
 return {
  'polite-nonpast':masuStem+'ます','polite-negative':masuStem+'ません',
  'polite-past':masuStem+'ました','polite-past-negative':masuStem+'ませんでした',
  'plain-negative':naiStem+'ない','plain-past-negative':naiStem+'なかった',
  'plain-past':te.slice(0,-1)+(te.endsWith('で')?'だ':'た'),'te':te
 };
}
function adjectiveForms(word,cls){
 if(cls==='ii'){
   if(!['いい','よい','良い'].includes(word))throw new Error('invalid ii lemma');
   word=word==='良い'?'良い':'よい';
 }
 if(!word.endsWith('い'))throw new Error('invalid i-adjective');
 const b=word.slice(0,-1);
 return {'plain-negative':b+'くない','plain-past-negative':b+'くなかった',
    'plain-past':b+'かった','te':b+'くて'};
}
function generate(lemma,reading,cls){
 const a=cls==='i-adjective'||cls==='ii'?adjectiveForms:verbForms;
 const forms=a(lemma,cls),readings=a(reading,cls);
 return Object.entries(forms).map(([inflection,form])=>({inflection,form,reading:readings[inflection]}));
}
module.exports={generate};
