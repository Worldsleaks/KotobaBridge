'use strict';
const a=require('node:assert/strict'),path=require('node:path'),kb=require('../src/bridge.cjs'),old=require(path.resolve(process.argv[2],'src/bridge.cjs')),inventory=require(path.resolve(process.argv[2],'src/compound-syntax.cjs')).syntaxInventory();
a.equal(old.VERSION,'0.22.0');a.equal(kb.VERSION,'0.27.0');
const forms=inventory.map(r=>r.surface).concat(['未知語','先生が来ます','「例。','」','駅から家まで','𠮷　']);
for(let i=0;i<256;i++){
 const raw={schemaVersion:'1.0.0',passageId:'studio.'+'a'.repeat(48),turns:Array.from({length:i%8+1},(_,j)=>({id:'t'+j,speaker:'s'+(j%2),text:forms[(i+j*13)%forms.length]+'。 '+forms[(i+j*17+2)%forms.length]+'。'}))};
 a.deepEqual(kb.analyzeCompoundSyntax(raw),old.analyzeCompoundSyntax(raw));for(const fn of ['analyzeGrammarRegister','disambiguateContext','analyzeEditorialContext'])a.deepEqual(kb[fn](raw),old[fn](raw));
}
console.log('256 exact syntax and legacy differential passages outside reviewed additions/soft-line quarantine');
