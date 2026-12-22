'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const {spawnSync}=require('node:child_process');
const bridge=require('..');
const {analyze,listLexemes,VERSION,MAX_UTF16}=bridge;
const root=path.join(__dirname,'..');
function verifyInvariants(result){
 const source=result.sourceText, chars=[...source]; let u=0,c=0;
 for(const [index,t] of result.tokens.entries()){
   assert.equal(t.index,index);
   assert.equal(t.span.utf16Start,u);
   assert.equal(t.span.codePointStart,c);
   assert.equal(source.slice(u,t.span.utf16End), t.surface);
   assert.equal(chars.slice(c,t.span.codePointEnd).join(''), t.surface);
   assert.ok(t.span.utf16End>u && t.span.codePointEnd>c);
   assert.equal(t.lookupForm,t.surface.normalize('NFKC'));
   if(t.lexicalStatus==='matched') assert.equal(t.candidates.length,1);
   if(t.lexicalStatus==='ambiguous') assert.ok(t.candidates.length>1);
   if(['unmatched','not-applicable'].includes(t.lexicalStatus)) assert.equal(t.candidates.length,0);
   if(t.lexicalStatus!=='matched') assert.equal(t.profileState,'not-applicable');
   u=t.span.utf16End;c=t.span.codePointEnd;
 }
 assert.equal(u,source.length);assert.equal(c,chars.length);
 assert.equal(result.tokens.map(t=>t.surface).join(''),source);
 const s=result.stats;
 assert.equal(s.total,result.tokens.length);
 assert.equal(s.total,s.japaneseWords+s.otherWords+s.spaces+s.punctuation+s.symbols);
 assert.equal(s.japaneseWords,s.matched+s.ambiguous+s.unmatched);
 assert.equal(s.matched,s.profileKnown+s.profileLearning+s.profileUnspecified);
}
test('version and CommonJS contract',()=>{assert.equal(VERSION,require('../package.json').version);assert.equal(analyze('').schemaVersion,'1.0.0');});
test('ESM export uses identical implementation',async()=>{const m=await import('../index.js');assert.deepEqual(m.analyze('犬'),analyze('犬'));});
test('exact demo coverage and candidate readings',()=>{
 const r=analyze('これは私の新しい自転車です。');
 verifyInvariants(r);
 assert.equal(r.stats.japaneseWords,7);
 assert.equal(r.stats.matched,7);
 assert.equal(r.stats.profileUnspecified,7);
 const bike=r.tokens.find(t=>t.surface==='自転車');
 assert.equal(bike.candidates[0].reading,'じてんしゃ');
});
test('word, punctuation, spaces and unknown content',()=>{
 const r=analyze('犬 🐕\r\nQ42、宇宙船。');
 verifyInvariants(r);
 assert.ok(r.stats.otherWords>0);assert.ok(r.stats.unmatched>0);
 assert.ok(r.stats.spaces>0);assert.ok(r.stats.punctuation>0);
});
test('UTF-16 and code point offsets differ after supplementary character',()=>{
 const r=analyze('🐕犬');
 verifyInvariants(r);const dog=r.tokens.find(t=>t.surface==='犬');
 assert.deepEqual(dog.span,{utf16Start:2,utf16End:3,codePointStart:1,codePointEnd:2});
});
test('normalization only affects lookup, not original',()=>{
 for(const text of ['ｽﾍﾟｲﾝ','か\u3099','A\u0301','\uFEFF日本語','👨‍👩‍👧‍👦犬','𠮷野家']) verifyInvariants(analyze(text));
 const t=analyze('ｽﾍﾟｲﾝ').tokens.find(t=>t.surface==='ｽﾍﾟｲﾝ');
 assert.equal(t.lookupForm,'スペイン');assert.equal(t.candidates[0].id,'kb.lex.supein');
});
test('ambiguous glosses remain candidates, never a resolved learner status',()=>{
 const r=analyze('高い',{profile:{schemaVersion:'1.0.0',knownLexemeIds:['kb.lex.takai-high']}});
 verifyInvariants(r);const t=r.tokens[0];
 assert.equal(t.lexicalStatus,'ambiguous');
 assert.equal(t.profileState,'not-applicable');
 assert.equal(t.candidates.find(c=>c.id==='kb.lex.takai-high').profileState,'known');
 assert.equal(r.stats.ambiguous,1);assert.equal(r.stats.profileKnown,0);
});
test('profile is explicit and distinguishes learning, known, unspecified',()=>{
 const r=analyze('犬。猫。水。',{profile:{schemaVersion:'1.0.0',knownLexemeIds:['kb.lex.inu'],learningLexemeIds:['kb.lex.neko']}});
 verifyInvariants(r);
 assert.equal(r.profileProvided,true);assert.equal(r.stats.profileKnown,1);
 assert.equal(r.stats.profileLearning,1);assert.equal(r.stats.profileUnspecified,1);
 assert.equal(analyze('犬').profileProvided,false);
});
test('profile does not permit unknown, duplicate or contradictory IDs',()=>{
 for(const profile of [
   {schemaVersion:'0.0.0'},
   {schemaVersion:'1.0.0',knownLexemeIds:['kb.lex.no-such-id']},
   {schemaVersion:'1.0.0',knownLexemeIds:['kb.lex.inu','kb.lex.inu']},
   {schemaVersion:'1.0.0',knownLexemeIds:['kb.lex.inu'],learningLexemeIds:['kb.lex.inu']},
   {schemaVersion:'1.0.0',knownLexemeIds:'kb.lex.inu'},
   {schemaVersion:'1.0.0',extra:true}, null
 ]) assert.throws(()=>analyze('犬',{profile}),TypeError);
 assert.throws(()=>analyze('犬',{extra:true}),TypeError);
});
test('matching is exact and outside-lexicon is not learner unknown',()=>{
 const r=analyze('珈琲');
 verifyInvariants(r);assert.equal(r.stats.unmatched,r.stats.japaneseWords);
 assert.equal(r.stats.profileKnown,0);
});
test('new results and lexicon are independent copies',()=>{
 const a=analyze('犬');a.tokens[0].candidates[0].glossEs='modified';
 assert.equal(analyze('犬').tokens[0].candidates[0].glossEs,'perro');
 const l=listLexemes();l[0].glossEs='modified';
 assert.notEqual(listLexemes()[0].glossEs,'modified');
});
test('input validation, length bound and unpaired surrogate handling',()=>{
 assert.throws(()=>analyze(null),TypeError);assert.throws(()=>analyze(10),TypeError);
 assert.throws(()=>analyze('\ud800'),TypeError);assert.throws(()=>analyze('\udc00'),TypeError);
 assert.throws(()=>analyze('あ'.repeat(MAX_UTF16+1)),RangeError);
 assert.equal(analyze('').stats.total,0);
 verifyInvariants(analyze('犬'.repeat(MAX_UTF16)));
});
test('seeded mixed Unicode property check preserves source spans',()=>{
 const alphabet=['あ','ア','犬','𠮷','、','。','\n','\t',' ','a','5','🐕','👩‍💻','\u3099','ｶ','\uFEFF'];
 let seed=2026;
 for(let i=0;i<100;i++){
   let text='';
   for(let j=0;j<40;j++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;text+=alphabet[seed%alphabet.length];}
   verifyInvariants(analyze(text));
 }
});
test('stable authored lexicon IDs, aliases, and unique per-form ID pairs',()=>{
 const l=listLexemes();const seen=new Set(), facts=new Map();
 for(const x of l){
   assert.match(x.id,/^kb\.lex\.[a-z][a-z0-9-]+$/);
   const k=x.form.normalize('NFKC')+'\0'+x.id;assert.ok(!seen.has(k));seen.add(k);
   const fact=[x.reading,x.pos,x.glossEs];if(facts.has(x.id)) assert.deepEqual(facts.get(x.id),fact);else facts.set(x.id,fact);
 }
 assert.equal(new Set(l.map(x=>x.id)).size,51);
});
function cli(args,input){return spawnSync(process.execPath,[path.join(root,'cli.cjs'),...args],{encoding:'utf8',input});}
test('CLI output is parseable for text and stdin and preserves input',()=>{
 for(const [args,input] of [[['--text','犬'],undefined],[['--stdin'],'犬\n']]){
  const r=cli(args,input);assert.equal(r.status,0,r.stderr);verifyInvariants(JSON.parse(r.stdout));
 }
 assert.equal(cli(['--version']).stdout.trim(),VERSION);
});
test('CLI file + profile and invalid UTF-8 / oversized files / bad args',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'kb-test-'));
 try{
   const file=path.join(dir,'sample.txt');
   fs.writeFileSync(file,'\uFEFF犬');const r=cli(['--file',file,'--profile',path.join(root,'examples/profile.json')]);
   assert.equal(r.status,0,r.stderr);assert.equal(JSON.parse(r.stdout).sourceText,'\uFEFF犬');
   fs.writeFileSync(file,Buffer.from([0xff]));assert.equal(cli(['--file',file]).status,2);
   fs.writeFileSync(file,Buffer.alloc(MAX_UTF16*4+1,0x61));assert.equal(cli(['--file',file]).status,2);
   assert.equal(cli(['--text','犬','--stdin']).status,2);
   assert.equal(cli(['--bogus']).status,2);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('checked-in game interchange fixture matches profile analysis and invariants',()=>{
 const fixture=JSON.parse(fs.readFileSync(path.join(root,'examples/analysis.json'),'utf8'));
 const profile=JSON.parse(fs.readFileSync(path.join(root,'examples/profile.json'),'utf8'));
 verifyInvariants(fixture);
 assert.deepEqual({...fixture,engineVersion:VERSION},analyze(fixture.sourceText,{profile}));
});
