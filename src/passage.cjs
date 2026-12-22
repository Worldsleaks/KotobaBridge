'use strict';
// Separate bounded multi-turn editorial contract; no auto-selection or grade.
const {createHash,timingSafeEqual}=require('node:crypto');
const {validDialogueText}=require('./text-input.cjs');
const {ownData,denseSelections}=require('./selection.cjs');
const {requestFromCandidates}=require('./course.cjs');
const {buildReaderHandoff}=require('./handoff.cjs');
const PASSAGE_SCHEMA_VERSION='1.0.0',PASSAGE_LIMITS=Object.freeze({inputBytes:32768,outputBytes:2097152,turns:8,turnUtf16:512,totalUtf16:3072,selections:12});
const L=PASSAGE_LIMITS,studioId=/^studio\.[0-9a-f]{48}$/u,id=/^[a-z][a-z0-9._-]{0,63}$(?![\s\S])/u,speaker=/^[A-Za-z0-9_-]{1,24}$(?![\s\S])/u,digest=/^[0-9a-f]{64}$/u;
function exact(value,keys){const o=ownData(value,keys);if(Object.keys(o).length!==keys.length)throw new TypeError('Missing passage field');return o;}
function snapshotPassage(raw){
 const s=exact(raw,['schemaVersion','passageId','turns']);
 if(s.schemaVersion!=='1.0.0'||typeof s.passageId!=='string'||s.passageId.length!==55||!studioId.test(s.passageId)||
  !Array.isArray(s.turns)||!s.turns.length||s.turns.length>L.turns||Reflect.ownKeys(s.turns).length!==s.turns.length+1)throw new TypeError('Invalid passage source');
 const rows=[],seen=new Set();let total=0;
 for(let i=0;i<s.turns.length;i++){
  const d=Object.getOwnPropertyDescriptor(s.turns,String(i));if(!d?.enumerable||!Object.hasOwn(d,'value'))throw new TypeError('Expected passage turn data');
  const t=exact(d.value,['id','speaker','text']);
  if(typeof t.id!=='string'||t.id.length>64||!id.test(t.id)||seen.has(t.id)||typeof t.speaker!=='string'||t.speaker.length>24||!speaker.test(t.speaker)||typeof t.text!=='string'||t.text.length>L.turnUtf16||(total+=t.text.length)>L.totalUtf16||!validDialogueText(t.text))throw new TypeError('Invalid passage turn');
  seen.add(t.id);rows.push({id:t.id,speaker:t.speaker,text:t.text});
 }
 return {schemaVersion:s.schemaVersion,passageId:s.passageId,turns:rows};
}
function createPassageAPI(buildGamePack,analyzeDialogue){
 function buildPassagePacket(raw){
  const source=snapshotPassage(raw);
  // All source text/Unicode and pack budgets are validated before grammar.
  const pack=buildGamePack({schemaVersion:'1.0.0',packId:source.passageId,lines:source.turns.map(({id,text})=>({id,text}))});
  const dialogue=analyzeDialogue(source.turns.map(({speaker,text})=>({speaker,text})));
  const review=pack.lines.map((line,i)=>({
   lineId:line.id,linkedHints:line.hints.filter(h=>h.candidates.some(c=>c.conceptIds.length)).length,
   ambiguousHints:line.hints.filter(h=>h.candidates.length>1).length,
   overlappingHints:line.hints.filter(h=>h.overlaps).length,
   unmatchedSentences:dialogue.turns[i].sentences.filter(s=>!['simple','compound','linked','reply'].includes(s.status)).length
  }));
  const body={pack,dialogue,review};
  // Domain separation prevents a single-line packet digest from serving as
  // a passage confirmation. Speaker attribution and order are also bound.
  const packetDigest=createHash('sha256').update('kotobabridge:passage:v1\0','utf8').update(JSON.stringify(body),'utf8').digest('hex');
  const packet={schemaVersion:PASSAGE_SCHEMA_VERSION,kind:'editorial-passage-packet',packetDigest,...body};
  if(Buffer.byteLength(JSON.stringify(packet),'utf8')+1>L.outputBytes)throw new RangeError('Passage packet byte budget exceeded');
  return packet;
 }
 function passageHandoff(raw,confirmation){
  const c=exact(confirmation,['schemaVersion','packetDigest','selections','requestId','createdAt']);
  if(c.schemaVersion!==PASSAGE_SCHEMA_VERSION||typeof c.packetDigest!=='string'||c.packetDigest.length!==64||!digest.test(c.packetDigest))throw new TypeError('Invalid passage confirmation');
  const selections=denseSelections(c.selections).map(raw=>{
   const s=exact(raw,['lineId','matchIndex','candidateIndex']);
   if(typeof s.lineId!=='string'||s.lineId.length>64||!id.test(s.lineId)||!Number.isInteger(s.matchIndex)||s.matchIndex<0||s.matchIndex>255||!Number.isInteger(s.candidateIndex)||s.candidateIndex<0||s.candidateIndex>63)throw new TypeError('Invalid passage selection');
   return s;
  });
  return buildReaderHandoff({requestId:c.requestId,createdAt:c.createdAt,source:'reader'},()=>{
   const p=buildPassagePacket(raw);
   if(!timingSafeEqual(Buffer.from(c.packetDigest,'hex'),Buffer.from(p.packetDigest,'hex')))throw new RangeError('Passage packet is stale or incompatible');
   const lines=new Map(p.pack.lines.map(l=>[l.id,l]));
   return requestFromCandidates(selections,s=>{
    const h=lines.get(s.lineId)?.hints[s.matchIndex],candidate=h?.candidates[s.candidateIndex];
    return candidate?.conceptIds.length?{group:s.lineId,span:h.span,conceptIds:candidate.conceptIds}:null;
   });
  });
 }
 return {PASSAGE_SCHEMA_VERSION,PASSAGE_LIMITS,buildPassagePacket,passageHandoff};
}
module.exports={createPassageAPI,snapshotPassage};
