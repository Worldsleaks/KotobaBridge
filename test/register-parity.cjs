'use strict';
const a=require('node:assert/strict'),path=require('node:path'),kb=require('../src/bridge.cjs'),old=require(path.resolve(process.argv[2],'src/bridge.cjs')),inventory=require('../src/grammar-register.cjs').registerInventory(),o=require(path.resolve(process.argv[2],'src/grammar-register.cjs')).registerInventory();
a.equal(old.VERSION,'0.21.0');a.equal(kb.VERSION,'0.22.1');
const newBy=new Map(inventory.map(x=>[x.form.surface,x])),texts=o.map(x=>x.form.surface+'。').concat(['「学生だ。」','未知語です。','𠮷　カタカナ！？','駅はどこですか。','本を読んでください。']);
for(let i=0;i<256;i++){
 const raw={schemaVersion:'1.0.0',passageId:'studio.'+'a'.repeat(48),turns:Array.from({length:1+i%8},(_,j)=>({id:'t'+j,speaker:'s'+(j%2),text:texts[(i+j*7+Math.floor(i/16))%texts.length]}))};
 const prev=old.analyzeGrammarRegister(raw),cur=kb.analyzeGrammarRegister(raw);a.deepEqual(kb.disambiguateContext(raw),old.disambiguateContext(raw));
 for(const [ti,turn] of prev.turns.entries())for(const [si,s] of turn.sentences.entries()){
  const n=cur.turns[ti].sentences[si],surface=raw.turns[ti].text.slice(s.span.utf16Start,s.span.utf16End);
  a.deepEqual(n.span,s.span);if(s.status==='matched'){a.deepEqual(n.form,s.form);a.ok(s.alternatives.every(x=>n.alternatives.some(y=>JSON.stringify(y)===JSON.stringify(x))));const expected=newBy.get(surface);if(expected&&!n.form.questionMarked)a.deepEqual(n.alternatives,expected.alternatives);}
  else if(surface!=='駅はどこですか')a.deepEqual(n,s);else a.equal(n.form.questionMarked,true);
 }
}
console.log('256 register differential passages: old classifications retained, new reviewed alternatives monotonic; legacy disambiguation exact');
