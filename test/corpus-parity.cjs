'use strict';
const a=require('node:assert/strict'),path=require('node:path'),kb=require('../src/bridge.cjs'),old=require(path.resolve(process.argv[2],'src/bridge.cjs'));
a.ok(['0.16.0','0.16.1'].includes(old.VERSION));
const texts=['これは本です。','駅はどこですか。','はい、ここです。','食べませんでした。','𠮷　カタカナ！？','大きくて、きれいです。','！？','もう一度お願いします。'];
for(let i=0;i<64;i++){
 const entries=Array.from({length:1+i%8},(_,j)=>({id:'e'+j,lesson:1+(i+j)%12,expectedConceptIds:kb.courseMapping().conceptIds.filter((c,k)=>(i+j+k)%5===0),source:{schemaVersion:'1.0.0',passageId:'studio.'+String(j).padStart(48,'0'),turns:[{id:'a',speaker:'s',text:texts[(i+j)%8]},{id:'b',speaker:'t',text:texts[(i+2*j)%8]}]}}));
 const source={schemaVersion:'1.0.0',corpusId:'parity',entries};a.deepEqual(kb.auditCorpus(source),old.auditCorpus(source));
}
console.log('64 exact corpus audit regressions passed');
