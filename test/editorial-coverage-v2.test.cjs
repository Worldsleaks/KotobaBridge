'use strict';
const t=require('node:test'),a=require('node:assert/strict'),kb=require('@worldsleaks/kotobabridge'),{editorialPatterns}=require('../src/editorial-patterns.cjs'),{spawnSync}=require('node:child_process');
const examples=[
 ['g1.l10.comparison','電車より車のほうが安いです。'],
 ['g1.l10.superlative-change','寒くなりました。'],
 ['g1.l10.intention','海に行くつもりです。'],
 ['g1.l11.desire','水を飲みたいです。'],
 ['g1.l11.examples','本を読んだり、泳いだりします。'],
 ['g1.l11.experience','日本に行ったことがあります。'],
 ['g1.l12.explanation','今日は休みなんです。'],
 ['g1.l12.advice','休んだほうがいいです。'],
 ['g1.l12.obligation','勉強しなければなりません。']
];
const make=(examples)=>({schemaVersion:'2.0.0',corpusId:'example',entries:examples.map(([concept,text],i)=>({id:'e'+i,lesson:Number(concept.slice(4,6)),expectedConceptIds:[concept],source:{schemaVersion:'1.0.0',passageId:'studio.'+String(i).padStart(48,'0'),turns:[{id:'a',speaker:'s',text}]}}))});
t('0.18 all nine editorial-only late lesson concepts and version isolation',async()=>{
 const source=make(examples),m=kb.mapEditorialCoverage(source),mapping=kb.editorialCoverageMapping();
 a.equal(m.kind,'editorial-corpus-coverage-v2');a.equal(m.schemaVersion,'2.0.0');a.equal(mapping.conceptIds.length,22);a.equal(kb.courseMapping().conceptIds.length,13);
 a.deepEqual(m.lessons.flatMap(l=>l.concepts.map(c=>c.conceptId)).sort(),mapping.conceptIds);a.ok(m.lessons.every(l=>l.mappingStatus==='mapped'));
 for(const [concept] of examples){const c=m.lessons[Number(concept.slice(4,6))-1].concepts.find(c=>c.conceptId===concept);a.equal(c.matchedExpectedEntries,1);a.equal(c.missingExpectedEntries,0);}
 a.throws(()=>kb.mapCorpusCoverage(source));a.throws(()=>kb.mapEditorialCoverage({...source,schemaVersion:'1.0.0'}));
 a.deepEqual(kb.consumerManifest().mapping,kb.courseMapping());a.equal(kb.analyzeCourse('水を飲みたいです。').links.some(l=>l.conceptIds.includes('g1.l11.desire')),false);
 a.equal((await import('@worldsleaks/kotobabridge')).mapEditorialCoverage,kb.mapEditorialCoverage);
 const q=spawnSync(process.execPath,['scripts/editorial.cjs','--corpus-coverage-v2','--stdin'],{input:JSON.stringify(source),encoding:'utf8'});a.equal(q.status,0,q.stderr);a.deepEqual(JSON.parse(q.stdout),m);
});
t('0.18 conservative clause boundaries and inflection positives, negatives and privacy',()=>{
 for(const [concept,text] of examples)a.ok(editorialPatterns(text).some(x=>x.conceptId===concept),text);
 for(const [concept,text] of [
 ['g1.l10.comparison','ねこは犬より大きいです。'],['g1.l10.superlative-change','静かになりました。'],['g1.l10.superlative-change','一番安いです。'],
 ['g1.l10.intention','買わないつもりです。'],['g1.l11.desire','いきたくないです。'],['g1.l11.desire','来たいです。'],
 ['g1.l11.examples','読んだり泳いだりします。'],['g1.l11.experience','食べたことがありません。'],['g1.l12.explanation','行ったんですか。'],
 ['g1.l12.advice','食べすぎました。'],['g1.l12.advice','行かないほうがいいです。'],['g1.l12.obligation','来なければなりません。'],['g1.l12.obligation','行かなくてもいいです。']
 ])a.ok(editorialPatterns(text).some(x=>x.conceptId===concept),text);
 for(const text of ['冷たいです。','たいです。','よりです。','食べるたいです。','行くことがあります。','休むほうがいいです。','来るなければなりません。','「行くつもりです。」','前置き「行くつもりです。」','食べたいですから。','食べたい。ということ','本を読みました。','休みです。','〇'.repeat(161)+'食べたいです。','行く。つもりです。','読みたりします。','食べたいです余計','電車より車のほうが安いだ。','一番安いでした。','犬は猫より大きいだった。']) {
  if(text==='食べたい。ということ'){a.equal(editorialPatterns(text).length,1);continue;}
  a.deepEqual(editorialPatterns(text),[],text);
 }
 const source=make(examples),out=JSON.stringify(kb.mapEditorialCoverage(source));for(const [,text] of examples)a.ok(!out.includes(text));a.ok(!out.includes('"entryId"'));
});
t('0.19.0 paired actions permit separate authored arguments; refuse malformed tails and embedded fragments',()=>{
 for(const text of ['本を読んだり、音楽を聞いたりします。','本を読んだり音楽を聞いたりします。','ほんをよんだり、お茶をのんだりしました。'])a.ok(editorialPatterns(text).some(x=>x.conceptId==='g1.l11.examples'),text);
 for(const text of ['本を読んだり、音楽を聞きたりします。','本を読んだり、未知語を聞いたりします。','本を読んだり、音楽を聞いたりです。','本を読んだり。音楽を聞いたりします。','本を読んだり、音楽を聞いたりしますから。','「本を読んだり、音楽を聞いたりします。」'])a.deepEqual(editorialPatterns(text),[],text);
});
t('0.19.0 negative mutations of reviewed positive clauses and exact repeats across scope',()=>{
 for(const [concept,text] of examples){
  const clause=text.slice(0,-1);
  for(const bad of ['Ｘ'+clause,clause+'Ｘ','「'+clause+'」','（'+clause+'）','【'+clause+'】',clause+'から',clause+'ですだ'])a.ok(!editorialPatterns(bad).some(x=>x.conceptId===concept),bad);
 }
 const source=make([examples[0],examples[0],examples[0]]);source.entries[2].lesson=11;
 const report=kb.mapEditorialCoverage(source),c=report.lessons[9].concepts.find(x=>x.conceptId===examples[0][0]);
 a.equal(c.candidateEntries,2);a.equal(c.distinctCandidatePassages,1);a.equal(c.otherLessonCandidateEntries,1);a.equal(report.distinctPassages,1);
});
