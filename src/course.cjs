'use strict';
// An intentionally conservative mapping of authored lexical candidates to the
// stable KanaForge curriculum. A link identifies a related lesson, NOT a parse,
// a selected sense, an exercise answer or evidence of learner proficiency.
const authored=require('./rich-lexicon.cjs');
const COURSE_SCHEMA_VERSION='1.0.0', MAPPING_VERSION='1.0.0';
const verbClasses=new Set(['godan','ichidan','suru','kuru','iku','aru']);
const verbForms=new Map([
 ['dictionary','g1.l08.dictionary'],['polite-nonpast','g1.l03.polite-verbs'],
 ['polite-negative','g1.l03.polite-verbs'],['polite-past','g1.l04.past-polite'],
 ['polite-past-negative','g1.l04.past-polite'],['te','g1.l06.te-form'],
 ['plain-negative','g1.l08.short-negative'],['plain-past','g1.l09.short-past'],
 ['plain-past-negative','g1.l09.short-past']]);
const lexical=new Map([
 ...['kore','sore','are','dore'].map(id=>['kb.lex.'+id,'g1.l02.demonstratives']),
 ...['koko','soko','asoko','doko'].map(id=>['kb.lex.'+id,'g1.l02.location']),
 ['kb.lex.desu','g1.l01.identity'],['kb.lex.aru','g1.l04.existence'],
 ['kb.lex.iru-exist','g1.l04.existence']]);
const adjective=['g1.l05.i-adjectives','g1.l07.adjective-link','g1.l05.na-adjectives'];
const conceptIds=Object.freeze([...new Set([...verbForms.values(),...lexical.values(),...adjective])].sort());
function courseMapping(){
 return {mappingVersion:MAPPING_VERSION,curriculum:'kanaforge-genki-aligned-g1',conceptIds:[...conceptIds]};
}
function conceptsFor(c){
 if(c.sourceId!=='authored:'+authored.version)return [];
 const ids=new Set();
 if(lexical.has(c.id))ids.add(lexical.get(c.id));
 if(verbClasses.has(c.conjugationClass)&&verbForms.has(c.inflection))ids.add(verbForms.get(c.inflection));
 if(['i-adjective','ii'].includes(c.conjugationClass)){
   ids.add(c.inflection==='te'?adjective[1]:adjective[0]);
 }
 if(c.inflection==='dictionary'&&c.posTags.includes('na-adjective'))ids.add(adjective[2]);
 return [...ids].sort();
}
function createCourseAPI(analyzeRich){
 function analyzeCourse(text,options){
   const analysis=analyzeRich(text,options),links=[];
   for(const match of analysis.matches)for(const [candidateIndex,candidate] of match.candidates.entries()){
     const conceptIds=conceptsFor(candidate);
     if(conceptIds.length)links.push({matchIndex:match.index,candidateIndex,conceptIds});
   }
   return {schemaVersion:COURSE_SCHEMA_VERSION,mappingVersion:MAPPING_VERSION,analysis,links,
     limitations:['Candidate-level topic associations only; lexical and overlap ambiguity is not resolved.',
      'Unlinked candidates and unmatched text imply no lack of knowledge.',
      'Links do not record study activity, assess proficiency or modify scheduling.']};
 }
 return {COURSE_SCHEMA_VERSION,analyzeCourse,courseMapping};
}
module.exports={createCourseAPI};
