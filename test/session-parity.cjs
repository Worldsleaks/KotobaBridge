'use strict';
const a=require('node:assert/strict'),path=require('node:path'),kb=require('../src/bridge.cjs');
const old=require(path.resolve(process.argv[2],'src','bridge.cjs'));
a.ok(['0.13.0','0.13.1','0.14.0','0.14.1','0.15.0','0.15.1'].includes(old.VERSION));a.equal(kb.VERSION,'0.21.0');
const normalize=o=>JSON.parse(JSON.stringify(o),(k,v)=>k==='engineVersion'?'version':v);
const phrases=['学生です','駅はどこですか','駅はあそこです','本を読んでください','学校に行きます','本を読んで','はい','いいえ','大きいです','よかったです','ありがとう','𠮷'];
const metadata={requestId:'00000000-0000-4000-8000-000000000001',createdAt:0,source:'reader'};let views=0,choices=0;
for(const left of phrases)for(const right of phrases)for(const sep of ['。','、','から、','が、','。そして、','！？','。？','\n']){
 const text=left+sep+right+'。',s=kb.createReaderSession(text),o=old.createReaderSession(text);
 a.deepEqual(normalize(s.view),normalize(o.view));a.deepEqual(s.choices,o.choices);views++;
 for(let i=0;i<s.choices.length;i++){
  a.deepEqual(normalize(s.annotate([s.choices[i]])),normalize(o.annotate([o.choices[i]])));
  a.deepEqual(s.handoff([s.choices[i]],metadata),o.handoff([o.choices[i]],metadata));choices++;
 }
 a.deepEqual(s.handoff([],metadata),o.handoff([],metadata));s.close();
 a.throws(()=>s.handoff([],metadata),TypeError);
}
console.log(JSON.stringify({views,individualChoices:choices}));
