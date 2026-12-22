'use strict';
// A presentation projection, not a morphological parser. Return data, never HTML.
const {plainObject}=require('./dictionary.cjs');
const READER_SCHEMA_VERSION='1.0.0',MAX_READER_SELECTIONS=12;
const HAN=/\p{Script=Han}/u;
const READING=/^[\p{Script=Hiragana}\p{Script=Katakana}ー]+$/u;
const typedArrayPrototype=Object.getPrototypeOf(Uint8Array.prototype);
const typedArrayTag=Object.getOwnPropertyDescriptor(typedArrayPrototype,Symbol.toStringTag).get;
const typedArrayByteLength=Object.getOwnPropertyDescriptor(typedArrayPrototype,'byteLength').get;
function ownData(value,allowed){
 if(!plainObject(value))throw new TypeError('Expected reader data object');
 const result=Object.create(null);
 for(const k of Reflect.ownKeys(value)){
   const d=Object.getOwnPropertyDescriptor(value,k);
   if(typeof k!=='string'||!allowed.includes(k)||!d?.enumerable||!Object.hasOwn(d,'value'))throw new TypeError('Invalid reader data field');
   result[k]=d.value;
 }
 return result;
}
function denseSelections(value){
 if(!Array.isArray(value)||value.length>MAX_READER_SELECTIONS||Reflect.ownKeys(value).length!==value.length+1)throw new TypeError('Expected bounded dense selection array');
 const result=[];
 for(let i=0;i<value.length;i++){
   const d=Object.getOwnPropertyDescriptor(value,String(i));
   if(!d?.enumerable||!Object.hasOwn(d,'value'))throw new TypeError('Expected selection data properties');
   result.push(d.value);
 }
 return result;
}
function createReaderAPI(analyzeCourse,MAX_UTF16,wellFormed){
 // Preserve every code unit, including a leading BOM and CRLF. A decoder error
 // is not a request to guess an encoding. No implicit URL/path interpretation.
 function importText(input){
   let text;
   if(typeof input==='string')text=input;
   else if(ArrayBuffer.isView(input)&&typedArrayTag.call(input)==='Uint8Array'){
     if(typedArrayByteLength.call(input)>MAX_UTF16*4)throw new RangeError('UTF-8 input exceeds byte limit');
     text=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(input);
   }else throw new TypeError('Expected a string or UTF-8 Uint8Array');
   if(text.length>MAX_UTF16)throw new RangeError('text exceeds '+MAX_UTF16+' UTF-16 code units');
   if(!wellFormed(text))throw new TypeError('text contains unpaired UTF-16 surrogates');
   return text;
 }
 function analyzeReader(input,options={}){
   const text=importText(input);
   const {furigana='off',selections,profile}=ownData(options,['furigana','selections','profile']);
   if(!['off','unambiguous','selected'].includes(furigana))throw new TypeError('Unknown furigana mode');
   if(furigana!=='selected'&&selections!==undefined)throw new TypeError('Selections require selected furigana mode');
   const explicit=furigana==='selected'?denseSelections(selections):[];
   const course=analyzeCourse(text,profile===undefined?undefined:{profile});
   const matches=course.analysis.matches;
   const selected=[];
   if(furigana==='selected'){
     for(const raw of explicit){
       const s=ownData(raw,['matchIndex','candidateIndex']);
       if(Object.keys(s).length!==2||
          !Number.isInteger(s.matchIndex)||s.matchIndex<0||!Number.isInteger(s.candidateIndex)||s.candidateIndex<0)
         throw new TypeError('Invalid reader selection');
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
 return {READER_SCHEMA_VERSION,importText,analyzeReader};
}
module.exports={createReaderAPI};
