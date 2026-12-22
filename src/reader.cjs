'use strict';
// A presentation projection, not a morphological parser. Return data, never HTML.
const {ownData,readSelections}=require('./selection.cjs');
const READER_SCHEMA_VERSION='1.0.0';
const HAN=/\p{Script=Han}/u;
const READING=/^[\p{Script=Hiragana}\p{Script=Katakana}ー]+$/u;
const {strictText}=require('./text-input.cjs');
function createReaderAPI(analyzeCourse,MAX_UTF16,wellFormed){
 function importText(input){return strictText(input,MAX_UTF16,wellFormed);}
 function analyzeReader(input,options={}){
   const text=importText(input);
   const {furigana='off',selections,profile}=ownData(options,['furigana','selections','profile']);
   if(!['off','unambiguous','selected'].includes(furigana))throw new TypeError('Unknown furigana mode');
   if(furigana!=='selected'&&selections!==undefined)throw new TypeError('Selections require selected furigana mode');
   const explicit=furigana==='selected'?readSelections(selections):[];
   const course=analyzeCourse(text,profile===undefined?undefined:{profile});
   return projectReader(text,course,furigana,explicit);
 }
 return {READER_SCHEMA_VERSION,importText,analyzeReader};
}
// Internal trusted projection: sessions reuse their own immutable analysis.
function projectReader(text,course,furigana,explicit){
   const matches=course.analysis.matches;
   const selected=[];
   if(furigana==='selected'){
     for(const s of explicit){
       const match=matches[s.matchIndex],candidate=match?.candidates[s.candidateIndex];
       if(!candidate)throw new RangeError('Selection does not refer to an existing candidate');
       selected.push({match,candidateIndex:s.candidateIndex});
     }
   }else if(furigana==='unambiguous'){
     for(const match of matches){
       // Even a single candidate is NOT proof of meaning. Do not automatically
       // annotate overlapping spans, kana-only forms or uncertain readings.
       if(match.candidates.length===1&&!match.overlapsOtherMatches&&HAN.test(match.surface)&&READING.test(match.candidates[0].surfaceReading))
         selected.push({match,candidateIndex:0});
     }
   }
   selected.sort((a,b)=>a.match.span.utf16Start-b.match.span.utf16Start||a.match.span.utf16End-b.match.span.utf16End);
   const segments=[];let cursor=0,cp=0;
   function append(end,annotation=null){
     if(end===cursor)return;
     const surface=text.slice(cursor,end),cpEnd=cp+[...surface].length;
     segments.push({surface,span:{utf16Start:cursor,utf16End:end,codePointStart:cp,codePointEnd:cpEnd},annotation});
     cursor=end;cp=cpEnd;
   }
   for(const {match,candidateIndex} of selected){
     const {utf16Start,utf16End}=match.span;
     if(utf16Start<cursor)throw new RangeError('Reader selections must not overlap or repeat');
     append(utf16Start);
     const reading=match.candidates[candidateIndex].surfaceReading;
     append(utf16End,{matchIndex:match.index,candidateIndex,
       reading:HAN.test(match.surface)&&READING.test(reading)?reading:null,
       provenance:furigana==='selected'?'explicit':'single-nonoverlapping-candidate'});
   }
   append(text.length);
   return {schemaVersion:READER_SCHEMA_VERSION,furigana,course,segments,
     limitations:['Reading suggestions are whole-span candidates, not per-kanji readings, resolved senses or learner evidence.',
       'Automatic annotations exclude ambiguous and overlapping matches. Explicit selections are relative to the exact current text.',
       'Unmatched text is preserved verbatim. Consumers must render source and readings as text, never executable HTML.']};
}
module.exports={createReaderAPI,projectReader};
