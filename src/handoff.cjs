'use strict';
// Explicit context transfer, not a grade, learner identity or authenticated
// message. A host supplies an opaque random request ID and creation time.
const {ownData}=require('./selection.cjs');
const HANDOFF_SCHEMA_VERSION='1.0.0';
const UUID_V4=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
function createHandoffAPI(contextRequest){
 function contextHandoff(text,selections,metadata){
   const {requestId,createdAt,source}=ownData(metadata,['requestId','createdAt','source']);
   if(typeof requestId!=='string'||requestId.length!==36||!UUID_V4.test(requestId)||
      !Number.isSafeInteger(createdAt)||createdAt<0||source!=='reader')throw new TypeError('Invalid reader handoff metadata');
   return {schemaVersion:HANDOFF_SCHEMA_VERSION,kind:'practice-context',requestId,createdAt,source,
     curriculum:'kanaforge-genki-aligned-g1',curriculumVersion:'1.0.0',context:contextRequest(text,selections)};
 }
 return {HANDOFF_SCHEMA_VERSION,contextHandoff};
}
module.exports={createHandoffAPI};
