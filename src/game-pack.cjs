'use strict';
// Trusted original/licensed authored dialogue -> bounded read-only native pack.
// No filesystem, learner history, profiles, external dictionary or runtime game code.
const {ownData}=require('./selection.cjs');
const GAME_PACK_SCHEMA_VERSION='1.0.0';
const GAME_PACK_LIMITS=Object.freeze({inputBytes:262144,outputBytes:4194304,lines:128,lineUtf16:512,totalUtf16:32768,
 hintsPerLine:256,candidatesPerLine:512,hints:4096,candidates:8192,candidatesPerHint:64,idLength:64});
const L=GAME_PACK_LIMITS;
function id(value){return typeof value==='string'&&/^[a-z][a-z0-9._-]{0,63}$/.test(value);}
function dense(value){
 if(!Array.isArray(value)||!value.length||value.length>L.lines||Reflect.ownKeys(value).length!==value.length+1)throw new TypeError('Expected bounded dense dialogue lines');
 const rows=[];
 for(let i=0;i<value.length;i++){
   const d=Object.getOwnPropertyDescriptor(value,String(i));
   if(!d?.enumerable||!Object.hasOwn(d,'value'))throw new TypeError('Expected dialogue line data properties');
   rows.push(d.value);
 }
 return rows;
}
function createGamePackAPI(analyzeCourse,courseMapping,richInfo,version,wellFormed){
 function buildGamePack(input){
   const {schemaVersion,packId,lines}=ownData(input,['schemaVersion','packId','lines']);
   if(schemaVersion!==GAME_PACK_SCHEMA_VERSION||!id(packId))throw new TypeError('Invalid game pack source version or ID');
   const seen=new Set(),rows=[];
   let utf16=0;
   // Validate all source rows and cumulative text budget before analyzing any.
   for(const raw of dense(lines)){
     const {id:lineId,text}=ownData(raw,['id','text']);
     if(!id(lineId)||seen.has(lineId))throw new TypeError('Invalid or duplicate dialogue ID');
     if(typeof text!=='string')throw new TypeError('Invalid dialogue text');
     if(text.length>L.lineUtf16||(utf16+=text.length)>L.totalUtf16)throw new RangeError('Dialogue text exceeds game pack limit');
     if(!text.trim()||!wellFormed(text)||/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\uFEFF]/u.test(text))throw new TypeError('Invalid dialogue text');
     seen.add(lineId);rows.push({id:lineId,text});
   }
   const mapping=courseMapping(),lexicon=richInfo().source.version;
   let hintCount=0,candidateCount=0,bytes=0;
   const result=[],projected=new Map();
   for(const row of rows){
     let entry=projected.get(row.text);
     const repeated=entry!==undefined;
     if(!repeated){
       const course=analyzeCourse(row.text),matches=course.analysis.matches;
       if(matches.length>L.hintsPerLine)throw new RangeError('Game pack hint budget exceeded');
       const byPair=new Map(course.links.map(l=>[l.matchIndex+':'+l.candidateIndex,l.conceptIds]));
       let lineCandidates=0;
       const hints=matches.map(m=>{
         if(m.candidates.length>L.candidatesPerHint||(lineCandidates+=m.candidates.length)>L.candidatesPerLine)throw new RangeError('Game pack candidate budget exceeded');
         return {index:m.index,surface:m.surface,span:{...m.span},overlaps:m.overlapsOtherMatches,candidates:m.candidates.map((c,i)=>({
           id:c.id,lemma:c.lemma,lemmaReading:c.lemmaReading,reading:c.surfaceReading,pos:c.posTags[0],inflection:c.inflection,
           glossEs:c.glosses[0].text,conceptIds:[...(byPair.get(m.index+':'+i)||[])]
         }))};
       });
       entry={hints,candidates:lineCandidates};
       projected.set(row.text,entry);
     }
     // Repeated source dialogue is still charged for every emitted line.
     if((hintCount+=entry.hints.length)>L.hints)throw new RangeError('Game pack hint budget exceeded');
     if((candidateCount+=entry.candidates)>L.candidates)throw new RangeError('Game pack candidate budget exceeded');
     // Keep every line independently mutable, and cache only inside this build.
     const line={...row,hints:repeated?structuredClone(entry.hints):entry.hints};
     bytes+=Buffer.byteLength(JSON.stringify(line),'utf8')+1;
     if(bytes>L.outputBytes)throw new RangeError('Game pack byte budget exceeded');
     result.push(line);
   }
   const pack={schemaVersion:GAME_PACK_SCHEMA_VERSION,packId,engineVersion:version,lexiconVersion:lexicon,
     mappingVersion:mapping.mappingVersion,curriculum:mapping.curriculum,language:'ja',
     runtime:{node:process.versions.node,icu:process.versions.icu,unicode:process.versions.unicode},
     lines:result,stats:{lines:result.length,sourceUtf16:utf16,hints:hintCount,candidates:candidateCount},
     limitations:['Original dialogue text and authored lexical candidates only; not translation, contextual parsing or selected meanings.',
       'Candidate indices and offsets are local to the exact generated line; no practice credit or learner state is included.']};
   if(Buffer.byteLength(JSON.stringify(pack),'utf8')+1>L.outputBytes)throw new RangeError('Game pack byte budget exceeded');
   return pack;
 }
 return {GAME_PACK_SCHEMA_VERSION,GAME_PACK_LIMITS,buildGamePack};
}
module.exports={createGamePackAPI};
