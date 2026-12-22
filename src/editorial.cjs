'use strict';
// Stateless, local authoring transport. Never accept candidate claims from
// imported packets; rebuild from the host's current exact source.
const {createHash,timingSafeEqual}=require('node:crypto');
const {ownData,readSelections}=require('./selection.cjs');
const {requestFromCandidates}=require('./course.cjs');
const {buildReaderHandoff}=require('./handoff.cjs');
const EDITORIAL_SCHEMA_VERSION='1.0.0',EDITORIAL_INPUT_MAX_BYTES=16384;
const digest=/^[0-9a-f]{64}$/u,studioId=/^studio\.[0-9a-f]{48}$/u;
function exact(value,keys){const o=ownData(value,keys);if(Object.keys(o).length!==keys.length)throw new TypeError('Missing editorial field');return o;}
function createEditorialAPI(buildGamePack){
 function snapshot(raw){
  const s=exact(raw,['schemaVersion','packId','lines']);
  if(s.schemaVersion!=='1.0.0'||typeof s.packId!=='string'||s.packId.length!==55||!studioId.test(s.packId)||
    !Array.isArray(s.lines)||s.lines.length!==1||Reflect.ownKeys(s.lines).length!==2)throw new TypeError('Expected a single Studio source line');
  const d=Object.getOwnPropertyDescriptor(s.lines,'0');
  if(!d?.enumerable||!Object.hasOwn(d,'value'))throw new TypeError('Expected a source data property');
  const l=exact(d.value,['id','text']);if(l.id!=='line'||typeof l.text!=='string'||l.text.length>512)throw new TypeError('Invalid single Studio line');
  // buildGamePack validates exact content, Unicode and all output budgets.
  return {schemaVersion:s.schemaVersion,packId:s.packId,lines:[{id:l.id,text:l.text}]};
 }
 function buildEditorialPacket(raw){
  const pack=buildGamePack(snapshot(raw));
  // Digest includes the engine, runtime, exact text, correlation token, all
  // hints and candidate order. It is not a signature or authorization.
  const packetDigest=createHash('sha256').update(JSON.stringify(pack),'utf8').digest('hex');
  return {schemaVersion:EDITORIAL_SCHEMA_VERSION,kind:'editorial-candidate-packet',packetDigest,pack};
 }
 function editorialHandoff(raw,confirmation){
  const c=exact(confirmation,['schemaVersion','packetDigest','selections','requestId','createdAt']);
  if(c.schemaVersion!==EDITORIAL_SCHEMA_VERSION||typeof c.packetDigest!=='string'||c.packetDigest.length!==64||!digest.test(c.packetDigest))throw new TypeError('Invalid editorial confirmation');
  const selections=readSelections(c.selections);
  return buildReaderHandoff({requestId:c.requestId,createdAt:c.createdAt,source:'reader'},()=>{
   const packet=buildEditorialPacket(raw);
   if(!timingSafeEqual(Buffer.from(c.packetDigest,'hex'),Buffer.from(packet.packetDigest,'hex')))throw new RangeError('Editorial packet is stale or incompatible');
   // Project only from the same regenerated, digest-checked pack. Do not
   // re-analyze the text or accept externally supplied candidate claims.
   const line=packet.pack.lines[0];
   return requestFromCandidates(selections,s=>{
    const h=line.hints[s.matchIndex],candidate=h?.candidates[s.candidateIndex];
    return candidate?.conceptIds.length?{span:h.span,conceptIds:candidate.conceptIds}:null;
   });
  });
 }
 return {EDITORIAL_SCHEMA_VERSION,EDITORIAL_INPUT_MAX_BYTES,buildEditorialPacket,editorialHandoff};
}
module.exports={createEditorialAPI};
