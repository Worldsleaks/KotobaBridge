'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const kb=require('../src/bridge.cjs');
function candidates(text){
 const result=kb.analyzeCourse(text);
 return result.links.map(l=>({match:result.analysis.matches[l.matchIndex],c:result.analysis.matches[l.matchIndex].candidates[l.candidateIndex],ids:l.conceptIds}));
}
test('course associations reference actual candidates and known curriculum concepts',()=>{
 const result=kb.analyzeCourse('これは新しい自転車です。水を飲みました。食べない。静か。');
 assert.deepEqual(result.analysis,kb.analyzeRich(result.analysis.base.sourceText));
 const known=new Set(kb.courseMapping().conceptIds),seen=new Set();
 assert.equal(result.schemaVersion,'1.0.0');
 for(const l of result.links){
  const m=result.analysis.matches[l.matchIndex];
  assert.ok(m.candidates[l.candidateIndex]);assert.equal(m.index,l.matchIndex);
  assert.ok(l.conceptIds.every(id=>known.has(id)));
  const pair=l.matchIndex+':'+l.candidateIndex;assert.ok(!seen.has(pair));seen.add(pair);
 }
 assert.ok(result.links.length>4);
});
test('reviewed links distinguish candidate inflection, not grammatical context',()=>{
 const fixtures=[['これ','kb.lex.kore','dictionary','g1.l02.demonstratives'],
 ['どこ','kb.lex.doko','dictionary','g1.l02.location'],
 ['飲みました','kb.lex.nomu','polite-past','g1.l04.past-polite'],
 ['食べない','kb.lex.taberu','plain-negative','g1.l08.short-negative'],
 ['行って','kb.lex.iku','te','g1.l06.te-form'],
 ['高くて','kb.lex.takai-high','te','g1.l07.adjective-link'],
 ['静か','kb.lex.shizuka','dictionary','g1.l05.na-adjectives']];
 for(const [text,id,form,concept] of fixtures){
  const c=candidates(text).find(x=>x.match.surface===text&&x.c.id===id&&x.c.inflection===form);
  assert.ok(c,text);assert.ok(c.ids.includes(concept),text);
 }
 assert.deepEqual(kb.analyzeCourse('は の か').links,[]);
 assert.deepEqual(kb.analyzeCourse('😀').links,[]);
});
test('ambiguity, bounds, and caller state remain separate',()=>{
 const source='いる。飲みました。';
 const a=kb.analyzeCourse(source),b=kb.analyzeCourse(source);
 assert.deepEqual(a,b);assert.ok(a.analysis.matches.some(m=>m.overlapsOtherMatches||m.status==='ambiguous'));
 a.links[0].conceptIds.push('bad');assert.notDeepEqual(a,b);
 const map=kb.courseMapping();map.conceptIds.length=0;assert.ok(kb.courseMapping().conceptIds.length>0);
 assert.throws(()=>kb.analyzeCourse('あ'.repeat(kb.MAX_UTF16+1)),RangeError);
 assert.throws(()=>kb.analyzeCourse('\ud800'));
 const p=kb.analyzeCourse('これ',{profile:{schemaVersion:'1.0.0',knownLexemeIds:['kb.lex.kore']}});
 assert.equal(p.analysis.base.tokens[0].profileState,'known');
 assert.deepEqual(p.links,kb.analyzeCourse('これ').links);
});
test('ESM export and CLI course mode, without changing defaults',async()=>{
 const esm=await import('../index.js');
 assert.deepEqual(esm.courseMapping(),kb.courseMapping());
 const {spawnSync}=require('node:child_process');
 const cli=(...args)=>spawnSync(process.execPath,['cli.cjs',...args],{cwd:require('node:path').resolve(__dirname,'..'),encoding:'utf8'});
 assert.deepEqual(JSON.parse(cli('--course','--text','これ').stdout),kb.analyzeCourse('これ'));
 assert.equal(JSON.parse(cli('--text','これ').stdout).schemaVersion,'1.0.0');
 assert.equal(cli('--course','--rich','--text','これ').status,2);
 assert.equal(cli('--course','--dictionary','x','--text','これ').status,2);
});
