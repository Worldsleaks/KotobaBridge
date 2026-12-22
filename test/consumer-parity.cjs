'use strict';
const a=require('node:assert/strict'),path=require('node:path'),kb=require('../src/bridge.cjs');
if(process.argv.length!==3)throw Error('Usage: node test/consumer-parity.cjs KB-0.11.1-or-0.12.0-or-0.12.1-or-0.13.0');
const old=require(path.resolve(process.argv[2],'src','bridge.cjs')),scrub=({engineVersion,...rest})=>rest;
a.ok(['0.11.1','0.12.0','0.12.1','0.13.0','0.13.1','0.14.0','0.14.1','0.15.0','0.15.1'].includes(old.VERSION));a.equal(kb.VERSION,'0.22.1');
const phrases=['学生です','駅はどこですか','駅はあそこです','本を読んでください','学校に行きます','本を読んで','はい','いいえ','大きいです','よかったです','ありがとう','𠮷'];
const separators=['。','、','から、','が、','。そして、','！？','。？','\n'];let count=0;
for(const left of phrases)for(const right of phrases)for(const sep of separators){
 const t=left+sep+right+'。',turns=[{speaker:'a',text:t}];
 for(const fn of ['analyzeGrammar','analyzeGrammarV2'])a.deepEqual(scrub(kb[fn](t)),scrub(old[fn](t)),t);
 a.deepEqual(scrub(kb.analyzeDialogue(turns)),scrub(old.analyzeDialogue(turns)),t);
 a.deepEqual(kb.contextRequest(t,[]),old.contextRequest(t,[]),t);count++;
}
if(old.VERSION!=='0.11.1')a.deepEqual(scrub(kb.consumerManifest()),scrub(old.consumerManifest()));
let handoffs=0;
for(const text of ['駅はどこですか。','本を読んで、学校に行きます。','学校に行きます。','大きいです。']){
 const c=kb.analyzeCourse(text),options={requestId:'00000000-0000-4000-8000-000000000001',createdAt:0,source:'reader'};
 for(const selections of [[],...c.links.map(({matchIndex,candidateIndex})=>[{matchIndex,candidateIndex}])]){
  a.deepEqual(kb.contextHandoff(text,selections,options),old.contextHandoff(text,selections,options));handoffs++;
 }
}
console.log(JSON.stringify({grammarV1:count,grammarV2:count,dialogue:count,emptyContext:count,explicitAndEmptyHandoffs:handoffs}));
