'use strict';
const a=require('node:assert/strict'),path=require('node:path'),kb=require('../src/bridge.cjs'),old=require(path.resolve(process.argv[2],'src/bridge.cjs'));
a.ok(['0.20.0','0.20.1','0.21.0'].includes(old.VERSION));a.equal(kb.VERSION,'0.27.0');
const texts=['写真をとります。','服をきます。','紙をきる。','色をかえる。','ここにいる。','お金がいる。','おちゃがあついです。','家にかえる。','はしです。','きる。','写真をとりますか。','未知語をとる。','「写真をとる。」','𠮷　カタカナ！？','駅はどこですか。','はい、ここです。'];
for(let i=0;i<256;i++){
 const raw={schemaVersion:'1.0.0',passageId:'studio.'+'a'.repeat(48),turns:Array.from({length:1+i%8},(_,j)=>({id:'t'+j,speaker:'s'+(j%2),text:texts[(i+j*7+Math.floor(i/16))%texts.length]}))};
 const r=kb.disambiguateContext(raw);a.deepEqual(r,old.disambiguateContext(raw));a.deepEqual(kb.analyzeEditorialContext(raw),old.analyzeEditorialContext(raw));
 for(const [ti,turn] of r.turns.entries())for(const s of turn.sentences)for(const h of s.reviews){const text=raw.turns[ti].text;a.ok(h.span.utf16Start>=s.span.utf16Start&&h.span.utf16End<=s.span.utf16End);a.equal([...text.slice(0,h.span.utf16Start)].length,h.span.codePointStart);a.equal([...text.slice(0,h.span.utf16End)].length,h.span.codePointEnd);if(h.preferredId)a.ok(h.candidateIds.includes(h.preferredId));}
}
console.log('256 exact disambiguation/context differential sources outside cross-turn quotation fixes');
