'use strict';
const a=require('node:assert/strict'),path=require('node:path'),k=require('../src/bridge.cjs'),old=require(path.resolve(process.argv[2],'src/bridge.cjs')),{clauseInventory}=require('../src/integrated-learning.cjs');
a.equal(old.VERSION,'0.26.1');a.equal(k.VERSION,'0.27.0');a.deepEqual(k.courseMapping(),old.courseMapping());a.deepEqual(k.editorialCoverageMapping(),old.editorialCoverageMapping());
const forms=[...clauseInventory().map(q=>q.surface+'。'),'未知語。','𠮷。','この店は高い。','この店は高くない。','？この店は高いです。','雨が降っています。だから、家にいます。'];
for(let i=0;i<256;i++){
 const raw={schemaVersion:'1.0.0',passageId:'studio.'+'a'.repeat(48),turns:Array.from({length:i%8+1},(_,j)=>({id:'s'+j,speaker:'a'+j%3,text:forms[(i+j*17)%forms.length]+forms[(i*3+j*13)%forms.length]}))};
 for(const fn of ['analyzeDiscourseVariants','analyzeDiscourseContext','analyzePredicateHypotheses','analyzeSemanticScope','analyzeCompoundSyntax','analyzeGrammarRegister','disambiguateContext','analyzeEditorialContext'])a.deepEqual(k[fn](raw),old[fn](raw));
 const p=k.buildPassagePacket(raw),q=old.buildPassagePacket(raw);a.deepEqual(p.review,q.review);a.deepEqual(p.pack.lines,q.pack.lines);a.notEqual(p.packetDigest,q.packetDigest);
}
console.log('256 exact differential passages across legacy analysis, review and candidate lines; new version pins change packet digest');
