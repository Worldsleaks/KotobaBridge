'use strict';
const a=require('node:assert/strict'),path=require('node:path'),kb=require('../src/bridge.cjs'),old=require(path.resolve(process.argv[2],'src/bridge.cjs')),{semanticInventory}=require('../src/semantic-scope.cjs');
a.equal(old.VERSION,'0.22.1');
const forms=semanticInventory().map(r=>r.surface).concat(['本を読みます','はしを渡ります','「例。','寒くありません','学生ですか','未知語。','」']);
for(let i=0;i<192;i++){
 const raw={schemaVersion:'1.0.0',passageId:'studio.'+'a'.repeat(48),turns:Array.from({length:i%8+1},(_,j)=>({id:'t'+j,speaker:'s'+(j%2),text:forms[(i+j*13)%forms.length]+'。'}))};
 for(const fn of ['analyzeCompoundSyntax','analyzeGrammarRegister','disambiguateContext','analyzeEditorialContext'])a.deepEqual(kb[fn](raw),old[fn](raw));
}
console.log('192 exact legacy syntax/register/context/disambiguation differential passages');
