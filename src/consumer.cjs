'use strict';
// Descriptive compatibility metadata, not artifact authentication, consent,
// learner evidence or a runtime guarantee for a particular host.
function createConsumerAPI({version,courseMapping,courseVersion,contextVersion,readerVersion,handoffVersion,handoffBytes,packVersion,grammarVersion,grammarV2Version,dialogueVersion}){
 const CONSUMER_MANIFEST_VERSION='1.0.0';
 function consumerManifest(){
  return {schemaVersion:CONSUMER_MANIFEST_VERSION,kind:'bridge-consumer-manifest',engine:'kotobabridge',engineVersion:version,
   curriculumVersion:'1.0.0',mapping:courseMapping(),
   contracts:{course:courseVersion,contextRequest:contextVersion,practiceHandoff:handoffVersion,reader:readerVersion,gamePack:packVersion,grammarV1:grammarVersion,grammarV2:grammarV2Version,dialogue:dialogueVersion},
   limits:{handoffBytes}};
 }
 return {CONSUMER_MANIFEST_VERSION,consumerManifest};
}
module.exports={createConsumerAPI};
