'use strict';
const a=require('node:assert/strict'),path=require('node:path'),kb=require('../src/bridge.cjs'),old=require(path.resolve(process.argv[2],'src/bridge.cjs'));
a.ok(['0.17.0','0.17.1','0.18.0','0.18.1','0.19.0','0.19.1','0.20.0','0.20.1','0.21.0'].includes(old.VERSION));
const texts=['駅はどこですか。','はい、ここです。','𠮷　カタカナ！？','「これは本です。」','食べませんでした。','大きくて、きれいです。','！？','もう一度お願いします。'];
for(let i=0;i<64;i++){
 const entries=Array.from({length:1+i%8},(_,j)=>({id:'e'+j,lesson:1+(i+j)%12,expectedConceptIds:kb.courseMapping().conceptIds.filter((c,k)=>(i+j+k)%5===0),source:{schemaVersion:'1.0.0',passageId:'studio.'+String(j).padStart(48,'0'),turns:[{id:'a',speaker:'s',text:texts[(i+j)%8]},{id:'b',speaker:'t',text:texts[(i+2*j)%8]}]}}));
 const source={schemaVersion:'1.0.0',corpusId:'parity',entries},map=kb.mapCorpusCoverage(source),audit=kb.auditCorpus(source);
 a.deepEqual(map,old.mapCorpusCoverage(source));a.deepEqual(audit,old.auditCorpus(source));
 a.equal(map.entries,audit.entries.length);a.equal(map.lessons.reduce((n,l)=>n+l.entries,0),map.entries);
 a.equal(map.distinctPassages,new Set(audit.entries.map(e=>e.duplicateOf??e.entryId)).size);
 for(const l of map.lessons)for(const c of l.concepts){a.ok(c.distinctCandidatePassages<=l.distinctPassages);a.ok(c.otherLessonCandidateEntries<=map.entries-l.entries);a.equal(c.matchedExpectedEntries+c.missingExpectedEntries,c.expectedEntries);}
}
console.log('64 exact coverage and audit differential corpora');
