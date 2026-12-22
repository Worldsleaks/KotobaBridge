'use strict';
const a=require('node:assert/strict'),path=require('node:path'),kb=require('../src/bridge.cjs'),old=require(path.resolve(process.argv[2],'src/bridge.cjs'));
a.ok(['0.19.0','0.19.1','0.20.0','0.20.1','0.21.0'].includes(old.VERSION));a.equal(kb.VERSION,'0.23.1');
const texts=['駅はどこですか。','はい、ここです。','𠮷　カタカナ！？','「これは本です。」','食べませんでした。','大きくて、きれいです。','！？','もう一度お願いします。','水を飲みたいですか。','水を飲みたいです。','海に行くつもりです。','本を読んだり、音楽を聞いたりします。','今日は休みなんです。','休んだほうがいいです。','勉強しなければなりません。','水を飲みたいです。 でも、海に行くつもりです。'];
for(let i=0;i<128;i++){const source={schemaVersion:'1.0.0',passageId:'studio.'+'a'.repeat(48),turns:Array.from({length:1+i%8},(_,j)=>({id:'t'+j,speaker:'s'+(j%2),text:texts[(i+j*7+Math.floor(i/16))%texts.length]}))};a.deepEqual(kb.analyzeEditorialContext(source),old.analyzeEditorialContext(source));}
console.log('128 exact context differential sources outside the bounded reply extension');
