'use strict';
const t=require('node:test'),a=require('node:assert/strict'),kb=require('@worldsleaks/kotobabridge'),{spawnSync}=require('node:child_process');
const entry=(id,text,lesson,expectedConceptIds=[])=>({id,lesson,expectedConceptIds,source:{schemaVersion:'1.0.0',passageId:'studio.'+'a'.repeat(48),turns:[{id:'a',speaker:'s',text}]}});
const loc='g1.l02.location',identity='g1.l01.identity';
const source={schemaVersion:'1.0.0',corpusId:'example',entries:[entry('a','駅はどこですか。',1,[loc]),entry('b','駅はどこですか。',2,[loc]),entry('c','駅はどこですか。',2,[loc]),entry('d','これは本です。',2,[loc]),entry('e','！？',12,[])]};
t('0.17 map separates declared scope, repeated passages, expected absences, cross-lesson candidates and unmapped lessons',async()=>{
 const p=kb.mapCorpusCoverage(source);a.equal((await import('@worldsleaks/kotobabridge')).mapCorpusCoverage,kb.mapCorpusCoverage);
 a.equal(p.entries,5);a.equal(p.distinctPassages,3);a.equal(p.lessons.length,12);
 const l=p.lessons[1],c=l.concepts.find(c=>c.conceptId===loc);
 a.equal(l.entries,3);a.equal(l.distinctPassages,2);a.deepEqual(c,{conceptId:loc,expectedEntries:3,candidateEntries:2,distinctCandidatePassages:1,matchedExpectedEntries:2,missingExpectedEntries:1,otherLessonExpectedEntries:1,otherLessonCandidateEntries:1});
 a.equal(p.lessons[11].mappingStatus,'unmapped');a.equal(p.lessons[11].entries,1);a.deepEqual(p.lessons[11].concepts,[]);
 a.equal(p.lessons[0].concepts.find(c=>c.conceptId===identity).otherLessonCandidateEntries,3);
 a.deepEqual(p.lessons.flatMap(l=>l.concepts.map(c=>c.conceptId)).sort(),kb.courseMapping().conceptIds);
 a.equal(p.lessons.reduce((n,l)=>n+l.entries,0),p.entries);
 a.deepEqual(p,kb.mapCorpusCoverage(source));
 const wire=JSON.stringify(p);for(const raw of ['駅','これは','"speaker"','"passageId"','"entryId"','"packetDigest"'])a.ok(!wire.includes(raw));
});
t('0.17 coverage CLI source-only, strict bounded source and no partial report',()=>{
 const run=input=>spawnSync(process.execPath,['scripts/editorial.cjs','--corpus-coverage','--stdin'],{input,encoding:'utf8'});
 const r=run(JSON.stringify(source));a.equal(r.status,0,r.stderr);a.deepEqual(JSON.parse(r.stdout),kb.mapCorpusCoverage(source));
 for(const bad of [kb.auditCorpus(source),{...source,entries:[...source.entries,entry('bad','\ud800',1)]},{...source,entries:[]}]){
  a.throws(()=>kb.mapCorpusCoverage(bad));const q=run(JSON.stringify(bad));a.equal(q.status,2);a.equal(q.stdout,'');
 }
});
