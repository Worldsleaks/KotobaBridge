'use strict';
const a=require('node:assert/strict'),path=require('node:path'),kb=require('../src/bridge.cjs'),old=require(path.resolve(process.argv[2],'src/bridge.cjs'));
a.ok(['0.18.0','0.18.1','0.19.0','0.19.1','0.20.0','0.20.1','0.21.0'].includes(old.VERSION));
const texts=['電車より車の方が安いです。','静かになりました。','海に行くつもりです。','水を飲みたいです。','本を読んだり泳いだりします。','日本に行ったことがあります。','今日は休みなんです。','休んだほうがいいです。','勉強しなければなりません。','冷たいです。','「行くつもりです。」','一番安いでした。'];
for(let i=0;i<64;i++){
 const entries=Array.from({length:1+i%8},(_,j)=>({id:'e'+j,lesson:1+(i+j)%12,expectedConceptIds:kb.editorialCoverageMapping().conceptIds.filter((c,k)=>(i+j+k)%5===0),source:{schemaVersion:'1.0.0',passageId:'studio.'+String(j).padStart(48,'0'),turns:[{id:'a',speaker:'s',text:texts[(i+j)%12]},{id:'b',speaker:'t',text:texts[(i+2*j)%12]}]}}));
 const source={schemaVersion:'2.0.0',corpusId:'parity',entries};a.deepEqual(kb.mapEditorialCoverage(source),old.mapEditorialCoverage(source));
}
console.log('64 exact editorial v2 differential corpora (unchanged reviewed scope)');
