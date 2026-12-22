'use strict';
// An intentionally conservative mapping of authored lexical candidates to the
// stable KanaForge curriculum. A link identifies a related lesson, NOT a parse,
// a selected sense, an exercise answer or evidence of learner proficiency.
const authored=require('./rich-lexicon.cjs');
const formulaIds=new Set(authored.formulaIds);
const {readSelections}=require('./selection.cjs');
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
   // Only exact authored fixed expressions establish a conservative exclusion
   // of strictly contained course hints. Keep the rich candidates/spans intact.
   const ends=new Uint32Array(analysis.base.tokens.length);
   for(const m of analysis.matches)if(m.candidates.some(c=>c.sourceId==='authored:'+authored.version&&formulaIds.has(c.id)))ends[m.tokenStart]=Math.max(ends[m.tokenStart],m.tokenEnd);
   let maxEnd=0;
   for(let i=0;i<ends.length;i++){maxEnd=Math.max(maxEnd,ends[i]);ends[i]=maxEnd;}
   for(const match of analysis.matches)for(const [candidateIndex,candidate] of match.candidates.entries()){
     if(match.tokenEnd<ends[match.tokenStart]||
       (match.tokenEnd===ends[match.tokenStart]&&match.tokenStart>0&&ends[match.tokenStart-1]>=match.tokenEnd))continue;
     const conceptIds=conceptsFor(candidate);
     if(conceptIds.length)links.push({matchIndex:match.index,candidateIndex,conceptIds});
   }
   return {schemaVersion:COURSE_SCHEMA_VERSION,mappingVersion:MAPPING_VERSION,analysis,links,
     limitations:['Candidate-level topic associations only; lexical and overlap ambiguity is not resolved.',
      'Unlinked candidates and unmatched text imply no lack of knowledge.',
      'Links do not record study activity, assess proficiency or modify scheduling.',
      'Course hints inside recognized authored fixed expressions are conservatively suppressed; lexical candidates remain visible.']};
 }
 // The caller must explicitly choose a candidate. Recompute from the original
 // passage instead of trusting arbitrary external concept IDs or copied links.
 function contextRequest(text,selections){
   const request=readSelections(selections);
   const result=analyzeCourse(text);
   return requestFromCourse(result,request,indexCourseLinks(result));
 }
 return {COURSE_SCHEMA_VERSION,analyzeCourse,courseMapping,contextRequest};
}
// Internal projection only; callers validate selection indices against a
// trusted analysis rather than accepting external course associations.
function indexCourseLinks(result){return new Map(result.links.map(l=>[l.matchIndex+':'+l.candidateIndex,l]));}
function requestFromCourse(result,selections,byPair){
   return requestFromCandidates(selections,s=>{
     const link=byPair.get(s.matchIndex+':'+s.candidateIndex);
     return link?{span:result.analysis.matches[link.matchIndex].span,conceptIds:link.conceptIds}:null;
   });
}
function requestFromCandidates(selections,resolve){
   const spans=[],ids=new Set();
   for(const s of selections){
     const link=resolve(s);
     if(!link)throw new RangeError('Selection has no authored course association');
     const {utf16Start:start,utf16End:end}=link.span;
     if(spans.some(x=>x.group===link.group&&x.start<end&&start<x.end))
       throw new RangeError('Selections must not overlap or repeat');
     spans.push({start,end,group:link.group});
     for(const id of link.conceptIds)ids.add(id);
   }
   return {schemaVersion:'1.0.0',mappingVersion:MAPPING_VERSION,selectionCount:spans.length,conceptIds:[...ids].sort(),
     limitations:['Explicit candidate associations only, not a diagnosis of a difficulty.',
       'No text, candidate identity, spans, learner history or practice credit is included.']};
}
module.exports={createCourseAPI,indexCourseLinks,requestFromCourse,requestFromCandidates};
