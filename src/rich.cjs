'use strict';
const authored=require('./rich-lexicon.cjs');
const legacy=require('./lexicon.cjs');
const {generate}=require('./morphology.cjs');
const {validatePack,MAX_SURFACE,plainObject}=require('./dictionary.cjs');
const RICH_SCHEMA_VERSION='2.0.0', MAX_TOKENS_PER_MATCH=16,MAX_MATCHES=4000,MAX_CANDIDATES=12000,MAX_SURFACE_CANDIDATES=64, MAX_RESULT_CANDIDATE_CHARS=4_000_000;
function emptyUsage(){return {kanji:[],kana:[],misc:[],field:[],dialect:[]};}
const SOURCE=Object.freeze({
 id:'authored:'+authored.version,name:'KotobaBridge original reference lexicon',
 version:authored.version,license:'MIT',sourceUrl:'https://github.com/Worldsleaks/KotobaBridge',
 attribution:'Worldsleaks; independently written Spanish glosses and rule-generated candidate forms'
});
const legacyCanonical=new Map();
for(const e of legacy.entries)if(!legacyCanonical.has(e.id))legacyCanonical.set(e.id,e.form);
function addIndexed(index,form,candidate){
 const k=form.normalize('NFKC');
 if(!k||k.length>MAX_SURFACE)throw new RangeError('indexed form outside supported bounds');
 let bucket=index.get(k);
 if(!bucket){bucket=new Map();index.set(k,bucket);}
 // Aliases can generate the same reading and inflection: preserve distinct
 // senses but deduplicate equivalent candidates within each surface.
 const key=JSON.stringify([candidate.id,candidate.lemma,candidate.lemmaReading,candidate.surfaceReading,candidate.inflection]);
 if(!bucket.has(key)){
   if(bucket.size>=MAX_SURFACE_CANDIDATES)throw new RangeError('too many candidates for one normalized surface');
   bucket.set(key,candidate);
 }
}
function compile(pack){
 const index=new Map(),sources=[SOURCE];
 for(const e of authored.entries){
   const lemma=legacyCanonical.get(e.id)||e.lemma;
   const candidate={id:e.id,sourceId:SOURCE.id,entryId:e.id,senseIndex:null,
     lemma,lemmaReading:e.reading,surfaceReading:e.reading,
     posTags:[e.pos],conjugationClass:e.cls,inflection:'dictionary',
     glosses:[{lang:'spa',text:e.glossEs}],usageTags:emptyUsage()};
   addIndexed(index,e.form,candidate);
   if(e.cls!=='none'){
     for(const f of generate(e.form,e.reading,e.cls)) addIndexed(index,f.form,{...candidate,surfaceReading:f.reading,inflection:f.inflection});
   }
 }
 if(pack!==undefined){
   const validated=validatePack(pack);sources.push(validated.source);
   for(const e of validated.entries){
     addIndexed(index,e.form,{
       id:validated.source.id+':'+e.entryId+':'+e.senseIndex,sourceId:validated.source.id,
       entryId:e.entryId,senseIndex:e.senseIndex,lemma:e.form,
       lemmaReading:e.reading,surfaceReading:e.reading,posTags:e.posTags,
       conjugationClass:'unclassified',inflection:'dictionary',glosses:e.glosses,usageTags:e.usageTags
     });
   }
 }
 const bucketCosts=new Map();
 for(const [form,bucket] of index)bucketCosts.set(form,JSON.stringify([...bucket.values()]).length);
 return {index,sources,bucketCosts};
}
function cloneCandidate(c){return {...c,posTags:[...c.posTags],glosses:c.glosses.map(g=>({...g})),usageTags:Object.fromEntries(Object.entries(c.usageTags).map(([k,v])=>[k,[...v]]))};}
function createRichAPI(analyze){
 let baseCompiled;
 function run(text,options,compiled){
   // Legacy analyzer validates input and preserves original source spans.
   const base=analyze(text,options);
   const {tokens}=base;
   const matches=[], coverage=new Uint32Array(tokens.length);let candidateCount=0,candidateChars=0;
   for(let i=0;i<tokens.length;i++){
     if(!['japanese-word','other-word'].includes(tokens[i].kind))continue;
     let original='';
     for(let j=i;j<tokens.length&&j<i+MAX_TOKENS_PER_MATCH;j++){
       if(!['japanese-word','other-word'].includes(tokens[j].kind))break;
       original+=tokens[j].surface;
       if(original.length>MAX_SURFACE)break;
       const lookupForm=original.normalize('NFKC');
       const bucket=compiled.index.get(lookupForm);
       if(!bucket)continue;
       const cost=compiled.bucketCosts.get(lookupForm);
       if(matches.length>=MAX_MATCHES||candidateCount+bucket.size>MAX_CANDIDATES||candidateChars+cost>MAX_RESULT_CANDIDATE_CHARS)
         throw new RangeError('rich analysis exceeds result limits; split source text into smaller passages');
       const first=tokens[i],last=tokens[j];
       const candidates=[...bucket.values()].map(cloneCandidate);
       const match={index:matches.length,surface:original,lookupForm,
          tokenStart:i,tokenEnd:j+1,span:{utf16Start:first.span.utf16Start,utf16End:last.span.utf16End,
           codePointStart:first.span.codePointStart,codePointEnd:last.span.codePointEnd},
          status:candidates.length===1?'candidate':'ambiguous',
          overlapsOtherMatches:false,candidates};
       matches.push(match);candidateCount+=candidates.length;candidateChars+=cost;
       for(let k=i;k<=j;k++)coverage[k]++;
     }
   }
   for(const m of matches)for(let k=m.tokenStart;k<m.tokenEnd;k++){
     if(coverage[k]>1){m.overlapsOtherMatches=true;break;}
   }
   return {schemaVersion:RICH_SCHEMA_VERSION,engineVersion:base.engineVersion,base,
     sources:compiled.sources.map(s=>({...s})),matches,
     stats:{matches:matches.length,candidates:candidateCount,
       ambiguousMatches:matches.filter(m=>m.status==='ambiguous').length,
       overlappingMatches:matches.filter(m=>m.overlapsOtherMatches).length,
       tokensWithAnyMatch:coverage.reduce((n,x)=>n+(x>0?1:0),0)},
     limitations:[
       'Whole ICU word-token boundaries only; no contextual morphological parser.',
       'Overlapping dictionary and inflection candidates are not a selected segmentation or resolved meaning.',
       'Conjugation candidates are limited to explicitly classified authored lemmas; external dictionary candidates are exact-form only.',
       'Rich matches carry no learner credit, mastery estimate or automatic course mapping.',
       'Imported source SHA-256 is recorded provenance, not upstream authenticity verification.'
     ]};
 }
 function analyzeRich(text,options){
   if(!baseCompiled)baseCompiled=compile();
   return run(text,options,baseCompiled);
 }
 function createAnalyzer(options){
   if(!plainObject(options)||Object.keys(options).length!==1||!Object.hasOwn(options,'dictionaryPack'))throw new TypeError('expected only dictionaryPack option');
   const {dictionaryPack}=options;
   if(dictionaryPack===undefined)throw new TypeError('dictionaryPack is required; use analyzeRich for the authored lexicon');
   const compiled=compile(dictionaryPack);
   return Object.freeze({analyzeRich:(text,options)=>run(text,options,compiled)});
 }
 function richLexiconInfo(){
   if(!baseCompiled)baseCompiled=compile();
   return {source:{...SOURCE},entries:authored.entries.length,
      senseIds:new Set(authored.entries.map(e=>e.id)).size,
      lookupForms:baseCompiled.index.size,
      indexedCandidates:[...baseCompiled.index.values()].reduce((n,b)=>n+b.size,0)};
 }
 return {RICH_SCHEMA_VERSION,analyzeRich,createAnalyzer,richLexiconInfo};
}
module.exports={createRichAPI};
