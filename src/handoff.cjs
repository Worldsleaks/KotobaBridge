'use strict';
// Explicit context transfer, not a grade, learner identity or authenticated
// message. A host supplies an opaque random request ID and creation time.
const {ownData}=require('./selection.cjs');
const {parseGamePackSource}=require('./game-pack-json.cjs');
const {strictText}=require('./text-input.cjs');
const HANDOFF_MAX_BYTES=4096;
const HANDOFF_SCHEMA_VERSION='1.0.0';
const UUID_V4=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
function createHandoffAPI(contextRequest,courseMapping,wellFormed){
 const concepts=new Set(courseMapping().conceptIds);
 const limitations=['Explicit candidate associations only, not a diagnosis of a difficulty.',
   'No text, candidate identity, spans, learner history or practice credit is included.'];
 function parsePracticeHandoff(input){
   // The wire boundary accepts bytes or text only, not executable JS objects.
   // Cap before decoding; shared text helper rejects malformed UTF-8/UTF-16.
   let text;
   try{
     if(typeof input!=='string'&&(!ArrayBuffer.isView(input)||Object.getOwnPropertyDescriptor(Object.getPrototypeOf(Uint8Array.prototype),'byteLength').get.call(input)>HANDOFF_MAX_BYTES))throw new TypeError();
     text=strictText(input,HANDOFF_MAX_BYTES,wellFormed);
     if(Buffer.byteLength(text,'utf8')>HANDOFF_MAX_BYTES)throw new TypeError();
   }catch{throw new TypeError('Invalid or oversized handoff wire input');}
   let value;
   try{value=parseGamePackSource(text);}catch{throw new TypeError('Invalid handoff JSON');}
   const e=ownData(value,['schemaVersion','kind','requestId','createdAt','source','curriculum','curriculumVersion','context']);
   if(Object.keys(e).length!==8||e.schemaVersion!=='1.0.0'||e.kind!=='practice-context'||e.curriculum!=='kanaforge-genki-aligned-g1'||e.curriculumVersion!=='1.0.0'||
      typeof e.requestId!=='string'||e.requestId.length!==36||!UUID_V4.test(e.requestId)||!Number.isSafeInteger(e.createdAt)||e.createdAt<0||!['reader','game'].includes(e.source))
     throw new TypeError('Invalid handoff envelope');
   const c=ownData(e.context,['schemaVersion','mappingVersion','selectionCount','conceptIds','limitations']);
   if(Object.keys(c).length!==5||c.schemaVersion!=='1.0.0'||c.mappingVersion!=='1.0.0'||!Number.isInteger(c.selectionCount)||c.selectionCount<0||c.selectionCount>12||
     !Array.isArray(c.conceptIds)||c.conceptIds.length>Math.min(13,2*c.selectionCount)||(c.selectionCount>0&&c.conceptIds.length===0)||
     new Set(c.conceptIds).size!==c.conceptIds.length||!c.conceptIds.every(id=>concepts.has(id))||
     !Array.isArray(c.limitations)||c.limitations.length!==2||!limitations.every((x,i)=>c.limitations[i]===x))
     throw new TypeError('Invalid handoff context');
   return {schemaVersion:'1.0.0',kind:'practice-context',requestId:e.requestId,createdAt:e.createdAt===0?0:e.createdAt,
     source:e.source,curriculum:e.curriculum,curriculumVersion:'1.0.0',
     context:{schemaVersion:'1.0.0',mappingVersion:'1.0.0',selectionCount:c.selectionCount===0?0:c.selectionCount,conceptIds:[...c.conceptIds].sort(),limitations:[...limitations]}};
 }
 function contextHandoff(text,selections,metadata){
   return buildReaderHandoff(metadata,()=>contextRequest(text,selections));
 }
 return {HANDOFF_SCHEMA_VERSION,HANDOFF_MAX_BYTES,contextHandoff,parsePracticeHandoff};
}
// Internal constructor, always accepts a trusted context producer.
function buildReaderHandoff(metadata,buildContext){
   const {requestId,createdAt,source}=ownData(metadata,['requestId','createdAt','source']);
   if(typeof requestId!=='string'||requestId.length!==36||!UUID_V4.test(requestId)||
      !Number.isSafeInteger(createdAt)||createdAt<0||source!=='reader')throw new TypeError('Invalid reader handoff metadata');
   return {schemaVersion:HANDOFF_SCHEMA_VERSION,kind:'practice-context',requestId,createdAt:createdAt===0?0:createdAt,source,
     curriculum:'kanaforge-genki-aligned-g1',curriculumVersion:'1.0.0',context:buildContext()};
}
module.exports={createHandoffAPI,buildReaderHandoff};
