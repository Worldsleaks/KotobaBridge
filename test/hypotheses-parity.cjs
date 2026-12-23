'use strict';
const a=require('node:assert/strict'),path=require('node:path'),k=require('../src/bridge.cjs'),old=require(path.resolve(process.argv[2],'src/bridge.cjs')),inventory=require('../src/semantic-scope.cjs').semanticInventory();
a.equal(old.VERSION,'0.24.0');a.equal(k.VERSION,'0.26.0');
const forms=inventory.map(q=>q.surface).concat(['昨日買った本を読みました','昨日来た友達に会いました','母が作った料理を食べました','先生が来ると母が言いました','音楽を聞いて勉強しました','雨が降って出かけませんでした','未知語','先生が来ます','「例。','」','駅から家まで','𠮷　']);
for(let i=0;i<256;i++){
 const raw={schemaVersion:'1.0.0',passageId:'studio.'+'a'.repeat(48),turns:Array.from({length:i%8+1},(_,j)=>({id:'t'+j,speaker:'s'+(j%2),text:forms[(i+j*13)%forms.length]+'。 '+forms[(i+j*17+2)%forms.length]+'。'}))};
 for(const fn of ['analyzePredicateHypotheses','analyzeSemanticScope','analyzeCompoundSyntax','analyzeGrammarRegister','disambiguateContext','analyzeEditorialContext'])a.deepEqual(k[fn](raw),old[fn](raw));
}
console.log('256 exact differential passages across hypothesis and legacy reports');
