'use strict';
// Run with the pinned previous engine checkout (no network or writes here).
const a=require('node:assert/strict'),path=require('node:path'),kb=require('../src/bridge.cjs');
if(process.argv.length!==3)throw Error('Usage: node test/consolidation-parity.cjs KB-0.11.0');
const old=require(path.resolve(process.argv[2],'src/bridge.cjs'));
a.equal(old.VERSION,'0.11.0');a.equal(kb.VERSION,'0.25.0');
const phrases=['学生です','駅はどこですか','駅はあそこです','本を読んでください','学校に行きます','本を読んで','はい','いいえ','大きいです','よかったです','ありがとう','𠮷'];
const separators=['。','、','から、','が、','。そして、','！？','。？','\n'];
const scrub=({engineVersion,...rest})=>rest;
let cases=0,unchangedDialogue=0,changedDialogue=0;
for(const left of phrases)for(const right of phrases)for(const sep of separators){
 const t=left+sep+right+'。';
 a.deepEqual(scrub(kb.analyzeGrammar(t)),scrub(old.analyzeGrammar(t)),t);
 a.deepEqual(scrub(kb.analyzeGrammarV2(t)),scrub(old.analyzeGrammarV2(t)),t);
 a.deepEqual(kb.contextRequest(t,[]),old.contextRequest(t,[]),t);
 const turns=[{speaker:'a',text:t}],fresh=scrub(kb.analyzeDialogue(turns)),past=scrub(old.analyzeDialogue(turns));
 if(JSON.stringify(fresh)===JSON.stringify(past))unchangedDialogue++;
 else{
  // Only conservative abstentions are permitted in this patch.
  for(const [i,s] of fresh.turns[0].sentences.entries()){
   const before=past.turns[0].sentences[i];
   if(JSON.stringify(s)!==JSON.stringify(before)){
    a.ok(['compound','linked','reply'].includes(before.status),t);
    a.equal(s.status,'unrecognized',t);a.deepEqual(s.span,before.span,t);
    a.deepEqual(s.clauses,[]);a.equal(s.connector,null);
   }
  }
  changedDialogue++;
 }
 cases++;
}
console.log(JSON.stringify({grammarV1:cases,grammarV2:cases,emptyContext:cases,unchangedDialogue,changedDialogue,onlyAbstentions:true}));
