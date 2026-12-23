'use strict';
const a=require('node:assert/strict'),path=require('node:path'),k=require('../src/bridge.cjs'),old=require(path.resolve(process.argv[2],'src/bridge.cjs'));
a.equal(old.VERSION,'0.25.0');a.equal(k.VERSION,'0.26.0');
const forms=['雨が降っています。だから、家にいます。','この店は高いです。でも、便利です。','昨日、田中さんと山田さんに会いました。その人は先生です。','私は図書館に行きました。そこで本を読みました。','田中さんは学生ですか？','はい、そうです。','何を飲みましたか？','お茶です。','𠮷。','未知語。','昨日買った本を読みました。'];
for(let i=0;i<256;i++){
 const raw={schemaVersion:'1.0.0',passageId:'studio.'+'a'.repeat(48),turns:Array.from({length:i%8+1},(_,j)=>({id:'t'+j,speaker:'s'+(j%2),text:forms[(i+j*13)%forms.length]+' '+forms[(i+j*17+2)%forms.length]}))};
 for(const fn of ['analyzeDiscourseContext','analyzePredicateHypotheses','analyzeSemanticScope','analyzeCompoundSyntax','analyzeGrammarRegister','disambiguateContext','analyzeEditorialContext'])a.deepEqual(k[fn](raw),old[fn](raw));
}
console.log('256 exact differential discourse/legacy passages outside audited fixes');
