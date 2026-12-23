'use strict';
const a=require('node:assert/strict'),path=require('node:path'),kb=require('../src/bridge.cjs'),old=require(path.resolve(process.argv[2],'src/bridge.cjs')),{variantInventory}=require('../src/discourse-variants.cjs');
const forms=variantInventory().single.map(x=>x.surface);
a.equal(kb.VERSION,'0.27.0');a.equal(old.VERSION,'0.26.0');
for(let i=0;i<256;i++){
 const raw={schemaVersion:'1.0.0',passageId:'studio.'+'a'.repeat(48),turns:Array.from({length:8},(_,j)=>({id:'s'+j,speaker:'s'+(j%3),text:forms[(i*17+j*31)%forms.length]+'。'+forms[(i*17+j*31+1)%forms.length]+'。'}))};
 const strip=({limitations,...r})=>r;a.deepEqual(strip(kb.analyzeDiscourseVariants(raw)),strip(old.analyzeDiscourseVariants(raw)));
}
console.log('256 exact variant differential passages over trusted boundaries');
