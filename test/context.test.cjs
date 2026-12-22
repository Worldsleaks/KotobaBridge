'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const kb=require('../src/bridge.cjs');
const pair=l=>({matchIndex:l.matchIndex,candidateIndex:l.candidateIndex});
test('explicit context request minimizes source data and deduplicates topics',()=>{
 const text='これは新しい自転車です。これ。';
 const a=kb.analyzeCourse(text), picks=a.links.filter(l=>a.analysis.matches[l.matchIndex].surface==='これ').map(pair);
 assert.equal(picks.length,2);
 const req=kb.contextRequest(text,picks);
 assert.deepEqual(req.conceptIds,['g1.l02.demonstratives']);
 assert.equal(req.selectionCount,2);assert.ok(!JSON.stringify(req).includes(text));
 assert.deepEqual(Object.keys(req).sort(),['conceptIds','limitations','mappingVersion','schemaVersion','selectionCount']);
 assert.deepEqual(kb.contextRequest(text,[]).conceptIds,[]);
 assert.deepEqual(req,kb.contextRequest(text,[...picks].reverse()));
});
test('invalid, unlinked, duplicate, overlapping and sparse selections fail closed',()=>{
 const text='水を飲みました。',a=kb.analyzeCourse(text);
 const first=a.links.find(l=>a.analysis.matches[l.matchIndex].surface==='飲みました');
 assert.ok(first);const p=pair(first);
 const other=a.links.find(l=>l.matchIndex!==first.matchIndex&&a.analysis.matches[l.matchIndex].span.utf16Start<a.analysis.matches[first.matchIndex].span.utf16End&&a.analysis.matches[first.matchIndex].span.utf16Start<a.analysis.matches[l.matchIndex].span.utf16End);
 assert.ok(other);
 for(const selections of [[p,p],[p,pair(other)],[{matchIndex:999,candidateIndex:0}],[{matchIndex:p.matchIndex,candidateIndex:999}],[{...p,conceptIds:['g1.l01.identity']}],Array(1),Array(13).fill(p),[{matchIndex:-1,candidateIndex:0}]])
   assert.throws(()=>kb.contextRequest(text,selections));
 assert.throws(()=>kb.contextRequest('は',[{matchIndex:0,candidateIndex:0}]));
});
test('ESM export, fresh results and limits',async()=>{
 const esm=await import('../index.js');
 assert.equal(esm.VERSION,'0.10.0');
 const first=kb.analyzeCourse('これ').links[0],p=[pair(first)];
 const a=esm.contextRequest('これ',p),b=kb.contextRequest('これ',p);
 assert.deepEqual(a,b);a.conceptIds.length=0;assert.equal(b.conceptIds.length,1);
 assert.throws(()=>kb.contextRequest('あ'.repeat(kb.MAX_UTF16+1),[]),RangeError);
});
