'use strict';
// Local editorial candidate coverage audit, never approval or learner evidence.
const {ownData}=require('./selection.cjs');
const CORPUS_SCHEMA_VERSION='1.0.0',CORPUS_LIMITS=Object.freeze({inputBytes:131072,outputBytes:131072,entries:16,turns:32,totalUtf16:8192,expectedConcepts:13});
const L=CORPUS_LIMITS,id=/^[a-z][a-z0-9._-]{0,63}$(?![\s\S])/u;
function exact(value,keys){const o=ownData(value,keys);if(Object.keys(o).length!==keys.length)throw new TypeError('Missing corpus field');return o;}
function dense(value,max,min=0){
 if(!Array.isArray(value)||value.length<min||value.length>max||Reflect.ownKeys(value).length!==value.length+1)throw new TypeError('Invalid corpus array');
 const rows=[];for(let i=0;i<value.length;i++){const d=Object.getOwnPropertyDescriptor(value,String(i));if(!d?.enumerable||!Object.hasOwn(d,'value'))throw new TypeError('Expected corpus data properties');rows.push(d.value);}return rows;
}
function validId(x){return typeof x==='string'&&x.length<=64&&id.test(x);}
function createCorpusAPI(buildPassagePacket,courseMapping){
 const supported=new Set(courseMapping().conceptIds);
 function auditCorpus(raw){
  const c=exact(raw,['schemaVersion','corpusId','entries']);
  if(c.schemaVersion!=='1.0.0'||!validId(c.corpusId))throw new TypeError('Invalid corpus ID or version');
  let turns=0,utf16=0;const ids=new Set(),entries=[];
  // Snapshot and enforce corpus-wide bounds before doing linguistic work.
  for(const entry of dense(c.entries,L.entries,1)){
   const e=exact(entry,['id','lesson','expectedConceptIds','source']);
   if(!validId(e.id)||ids.has(e.id)||!Number.isInteger(e.lesson)||e.lesson<1||e.lesson>12)throw new TypeError('Invalid corpus entry');
   const expected=dense(e.expectedConceptIds,L.expectedConcepts);
   if(expected.some(x=>typeof x!=='string'||!supported.has(x))||new Set(expected).size!==expected.length)throw new TypeError('Invalid expected concepts');
   const p=exact(e.source,['schemaVersion','passageId','turns']);
   if(p.schemaVersion!=='1.0.0'||typeof p.passageId!=='string'||p.passageId.length!==55||!/^studio\.[0-9a-f]{48}$/u.test(p.passageId))throw new TypeError('Invalid corpus passage');
   const rows=dense(p.turns,8,1).map(r=>{
    const t=exact(r,['id','speaker','text']);
    if(!validId(t.id)||typeof t.speaker!=='string'||t.speaker.length>24||!/^[A-Za-z0-9_-]{1,24}$(?![\s\S])/u.test(t.speaker)||typeof t.text!=='string'||t.text.length>512)throw new TypeError('Invalid corpus turn');
    if(++turns>L.turns||(utf16+=t.text.length)>L.totalUtf16)throw new RangeError('Corpus budget exceeded');
    return {id:t.id,speaker:t.speaker,text:t.text};
   });
   ids.add(e.id);entries.push({id:e.id,lesson:e.lesson,expected:[...expected].sort(),source:{schemaVersion:p.schemaVersion,passageId:p.passageId,turns:rows}});
  }
  const seen=new Map(),reports=[],uniqueConcepts=new Set();
  for(const e of entries){
   const packet=buildPassagePacket(e.source),concepts=new Set();
   for(const l of packet.pack.lines)for(const h of l.hints)for(const candidate of h.candidates)for(const concept of candidate.conceptIds)concepts.add(concept);
   const candidateConceptIds=[...concepts].sort();for(const id of concepts)uniqueConcepts.add(id);
   const absentExpectedConceptIds=e.expected.filter(id=>!concepts.has(id));
   const laterLessonCandidateIds=candidateConceptIds.filter(id=>Number(id.slice(4,6))>e.lesson);
   const sum=k=>packet.review.reduce((n,r)=>n+r[k],0);
   const counts={turns:packet.pack.stats.lines,sourceUtf16:packet.pack.stats.sourceUtf16,hints:packet.pack.stats.hints,candidates:packet.pack.stats.candidates,linkedHints:sum('linkedHints'),ambiguousHints:sum('ambiguousHints'),overlappingHints:sum('overlappingHints'),sentences:packet.dialogue.turns.reduce((n,t)=>n+t.sentences.length,0),unmatchedSentences:sum('unmatchedSentences'),exchanges:packet.dialogue.exchanges.length};
   // Exact ordered source text only, not normalization or guessed semantic similarity.
   // The key is ephemeral and never returned, hashed or persisted.
   const key=JSON.stringify(e.source.turns.map(t=>t.text)),duplicateOf=seen.get(key)??null;if(duplicateOf===null)seen.set(key,e.id);
   const flags=[];
   if(!counts.linkedHints)flags.push('no-linked-hints');
   if(counts.ambiguousHints)flags.push('lexical-ambiguity');
   if(counts.overlappingHints)flags.push('overlapping-hints');
   if(counts.unmatchedSentences)flags.push('unmatched-sentences');
   if(!counts.sentences)flags.push('no-analyzed-sentences');
   if(absentExpectedConceptIds.length)flags.push('expected-concept-not-candidate');
   if(laterLessonCandidateIds.length)flags.push('later-lesson-candidate');
   if(duplicateOf!==null)flags.push('repeated-passage');
   reports.push({entryId:e.id,lesson:e.lesson,counts,expectedConceptIds:e.expected,candidateConceptIds,absentExpectedConceptIds,laterLessonCandidateIds,duplicateOf,flags});
  }
  const allCounts=Object.keys(reports[0].counts);
  const totals={entries:reports.length,entriesWithReviewFlags:reports.filter(r=>r.flags.length).length,...Object.fromEntries(allCounts.map(k=>[k,reports.reduce((n,r)=>n+r.counts[k],0)]))};
  const out={schemaVersion:CORPUS_SCHEMA_VERSION,kind:'editorial-corpus-audit',corpusId:c.corpusId,totals,candidateConceptIds:[...uniqueConcepts].sort(),entries:reports,
   limitations:['Candidate associations and bounded grammar patterns only; flags request human review and do not establish language errors or approve content.',
    'Expected concepts and lesson scope are supplied by the editor; later-lesson candidates may be intentional. Repeated original text can be deliberate practice.',
    'No text, candidate surfaces, digests, learner data, automatic grades, approval or handoffs are returned.']};
  if(Buffer.byteLength(JSON.stringify(out),'utf8')+1>L.outputBytes)throw new RangeError('Corpus report byte budget exceeded');
  return out;
 }
 return {CORPUS_SCHEMA_VERSION,CORPUS_LIMITS,auditCorpus};
}
module.exports={createCorpusAPI};
