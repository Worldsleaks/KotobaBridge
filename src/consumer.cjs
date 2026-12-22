'use strict';
const {strictText}=require('./text-input.cjs');
const {parseGamePackSource}=require('./game-pack-json.cjs');
const {ownData}=require('./selection.cjs');
const CONSUMER_MANIFEST_MAX_BYTES=8192;
const contractKeys=['course','contextRequest','practiceHandoff','reader','gamePack','grammarV1','grammarV2','dialogue'];
const isVersion=x=>typeof x==='string'&&x.length<=20&&!/[^0-9.]/u.test(x)&&/^[0-9]{1,6}\.[0-9]{1,6}\.[0-9]{1,6}$/u.test(x);
const isId=x=>typeof x==='string'&&x.length>=1&&x.length<=80&&!/[^a-z0-9.-]/u.test(x)&&/^[a-z0-9]/u.test(x);
function exact(value,keys){
 const obj=ownData(value,keys);
 if(Object.keys(obj).length!==keys.length)throw new TypeError('Missing manifest field');
 return obj;
}
// Descriptive compatibility metadata, not artifact authentication, consent,
// learner evidence or a runtime guarantee for a particular host.
function createConsumerAPI({version,courseMapping,courseVersion,contextVersion,readerVersion,handoffVersion,handoffBytes,packVersion,grammarVersion,grammarV2Version,dialogueVersion,wellFormed}){
 const CONSUMER_MANIFEST_VERSION='1.0.0';
 function consumerManifest(){
  return {schemaVersion:CONSUMER_MANIFEST_VERSION,kind:'bridge-consumer-manifest',engine:'kotobabridge',engineVersion:version,
   curriculumVersion:'1.0.0',mapping:courseMapping(),
   contracts:{course:courseVersion,contextRequest:contextVersion,practiceHandoff:handoffVersion,reader:readerVersion,gamePack:packVersion,grammarV1:grammarVersion,grammarV2:grammarV2Version,dialogue:dialogueVersion},
   limits:{handoffBytes}};
 }
 function parseConsumerManifest(input){
  const text=strictText(input,CONSUMER_MANIFEST_MAX_BYTES,wellFormed);
  if(Buffer.byteLength(text,'utf8')>CONSUMER_MANIFEST_MAX_BYTES)throw new RangeError('Manifest exceeds UTF-8 byte limit');
  const m=exact(parseGamePackSource(text),['schemaVersion','kind','engine','engineVersion','curriculumVersion','mapping','contracts','limits']);
  if(m.schemaVersion!==CONSUMER_MANIFEST_VERSION||m.kind!=='bridge-consumer-manifest'||m.engine!=='kotobabridge'||!isVersion(m.engineVersion)||!isVersion(m.curriculumVersion))throw new TypeError('Unsupported bridge manifest');
  const map=exact(m.mapping,['mappingVersion','curriculum','conceptIds']),contracts=exact(m.contracts,contractKeys),limits=exact(m.limits,['handoffBytes']);
  if(!isVersion(map.mappingVersion)||!isId(map.curriculum)||!Array.isArray(map.conceptIds)||map.conceptIds.length<1||map.conceptIds.length>64||!map.conceptIds.every(isId)||new Set(map.conceptIds).size!==map.conceptIds.length||!contractKeys.every(k=>isVersion(contracts[k]))||!Number.isSafeInteger(limits.handoffBytes)||limits.handoffBytes<1||limits.handoffBytes>1048576)throw new TypeError('Invalid bridge manifest metadata');
  return {...m,mapping:{...map,conceptIds:[...map.conceptIds]},contracts:{...contracts},limits:{...limits}};
 }
 return {CONSUMER_MANIFEST_VERSION,CONSUMER_MANIFEST_MAX_BYTES,consumerManifest,parseConsumerManifest};
}
module.exports={createConsumerAPI};
