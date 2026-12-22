'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const {spawnSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const b=require('..');
const {generate}=require('../src/morphology.cjs');
const {sourceFor,validatePack}=require('../src/dictionary.cjs');
const {convert}=require('../scripts/import-jmdict.cjs');
const root=path.join(__dirname,'..');
function exact(r,s){return r.matches.find(m=>m.surface===s);}
function candidate(r,s,id,form,reading){
 const m=exact(r,s);assert.ok(m,'no full-span match for '+s);
 const c=m.candidates.find(c=>c.id===id&&c.inflection===form&&c.surfaceReading===reading);
 assert.ok(c,'missing candidate: '+JSON.stringify([s,id,form,reading,m.candidates]));
 return c;
}
function invariants(r){
 const {base,matches,stats}=r, text=base.sourceText, cp=[...text];
 assert.equal(r.schemaVersion,'2.0.0');assert.equal(base.schemaVersion,'1.0.0');
 const cover=new Uint32Array(base.tokens.length);
 for(const [i,m] of matches.entries()){
   assert.equal(m.index,i);
   assert.ok(m.tokenStart<m.tokenEnd);
   const ts=base.tokens.slice(m.tokenStart,m.tokenEnd);
   assert.ok(ts.every(t=>['japanese-word','other-word'].includes(t.kind)));
   assert.equal(ts.map(t=>t.surface).join(''),m.surface);
   assert.equal(text.slice(m.span.utf16Start,m.span.utf16End),m.surface);
   assert.equal(cp.slice(m.span.codePointStart,m.span.codePointEnd).join(''),m.surface);
   assert.equal(m.lookupForm,m.surface.normalize('NFKC'));
   assert.equal(m.status,m.candidates.length===1?'candidate':'ambiguous');
   for(const c of m.candidates){assert.ok(r.sources.some(s=>s.id===c.sourceId));assert.ok(!('profileState' in c));}
   for(let j=m.tokenStart;j<m.tokenEnd;j++)cover[j]++;
 }
 for(const m of matches)assert.equal(m.overlapsOtherMatches,[...cover.slice(m.tokenStart,m.tokenEnd)].some(n=>n>1));
 assert.equal(stats.matches,matches.length);
 assert.equal(stats.candidates,matches.reduce((n,m)=>n+m.candidates.length,0));
 assert.equal(stats.ambiguousMatches,matches.filter(m=>m.status==='ambiguous').length);
 assert.equal(stats.overlappingMatches,matches.filter(m=>m.overlapsOtherMatches).length);
 assert.equal(stats.tokensWithAnyMatch,[...cover].filter(x=>x>0).length);
}
test('rich separate v2, base v1 unchanged and ESM exports',async()=>{
 const options={profile:{schemaVersion:'1.0.0',knownLexemeIds:['kb.lex.inu']}};
 const r=b.analyzeRich('犬。食べた。',options);
 assert.deepEqual(r.base,b.analyze('犬。食べた。',options));invariants(r);
 assert.equal(b.listLexemes().length,57);assert.equal(r.base.stats.profileKnown,1);
 const mod=await import('../index.js');
 assert.deepEqual(mod.analyzeRich('犬'),b.analyzeRich('犬'));
});
test('multi-token polite past and negative: exact original spans',()=>{
 const r=b.analyzeRich('🐕𠮷。昨日は学校に行きました。水を飲まなかった。食べませんでした。');
 invariants(r);
 candidate(r,'行きました','kb.lex.iku','polite-past','いきました');
 candidate(r,'飲まなかった','kb.lex.nomu','plain-past-negative','のまなかった');
 candidate(r,'食べませんでした','kb.lex.taberu','polite-past-negative','たべませんでした');
 const shorter=exact(r,'食べません');
 if(shorter){assert.ok(shorter.overlapsOtherMatches);assert.ok(exact(r,'食べませんでした').overlapsOtherMatches);}
});
test('godan all nine endings and exceptional iku: reviewed forms',()=>{
 const pairs=[
 ['買った','kau','plain-past','かった'],['書いて','kaku','te','かいて'],
 ['泳いだ','oyogu','plain-past','およいだ'],['話して','hanasu','te','はなして'],
 ['待った','matsu','plain-past','まった'],['死んで','shinu','te','しんで'],
 ['遊んだ','asobu','plain-past','あそんだ'],['飲んで','nomu','te','のんで'],
 ['帰った','kaeru-return','plain-past','かえった'],['行って','iku','te','いって'],
 ['買わない','kau','plain-negative','かわない'],['書きません','kaku','polite-negative','かきません']
 ];
 for(const [surface,id,form,reading] of pairs)candidate(b.analyzeRich(surface),surface,'kb.lex.'+id,form,reading);
});
test('ichidan, suru, kuru, aru and adjectives include readings',()=>{
 const cases=[
 ['見ました','miru','polite-past','みました'],['食べて','taberu','te','たべて'],
 ['勉強しました','benkyou-suru','polite-past','べんきょうしました'],
 ['来ませんでした','kuru','polite-past-negative','きませんでした'],
 ['来なかった','kuru','plain-past-negative','こなかった'],
 ['来て','kuru','te','きて'],['なかった','aru','plain-past-negative','なかった'],
 ['新しくなかった','atarashii','plain-past-negative','あたらしくなかった'],
 ['よくない','ii','plain-negative','よくない'],['良かった','ii','plain-past','よかった']
 ];
 for(const [surface,id,form,reading] of cases)candidate(b.analyzeRich(surface),surface,'kb.lex.'+id,form,reading);
});
test('incorrect class/irregular forms are not invented',()=>{
 for(const [s,id] of [['行いた','iku'],['買あない','kau'],['帰て','kaeru-return'],['食べります','taberu'],['いくない','ii'],['来きます','kuru'],['きれいかった','kirei']]){
   const m=exact(b.analyzeRich(s),s);assert.ok(!m||!m.candidates.some(c=>c.id==='kb.lex.'+id),s);
 }
 assert.throws(()=>generate('飲む','のむ','ichidan'));
});
test('homographs preserve alternatives and do not assign mastery',()=>{
 let r=b.analyzeRich('高かった。かえる。');
 invariants(r);let m=exact(r,'高かった');assert.equal(m.status,'ambiguous');
 assert.deepEqual(new Set(m.candidates.map(c=>c.id)),new Set(['kb.lex.takai-high','kb.lex.takai-price']));
 m=exact(r,'かえる');assert.equal(m.status,'ambiguous');
 assert.ok(m.candidates.some(c=>c.id==='kb.lex.kaeru-return'));
 assert.ok(m.candidates.some(c=>c.id==='kb.lex.kaeru-change'));
});
test('do not cross whitespace, punctuation or non-word symbols',()=>{
 const r=b.analyzeRich('食べ ました。食べ・ました。食べ🐕ました。');
 invariants(r);assert.ok(!r.matches.some(m=>m.surface.includes('食べ')&&m.surface.includes('ました')));
});
test('rich pack source, counts, result copies and input guards',()=>{
 const info=b.richLexiconInfo();assert.ok(info.entries>=250);assert.ok(info.senseIds>=180);assert.ok(info.lookupForms>=1000);
 info.source.name='edited';assert.notEqual(b.richLexiconInfo().source.name,'edited');
 const a=b.analyzeRich('犬');a.matches[0].candidates[0].glosses[0].text='changed';
 assert.equal(b.analyzeRich('犬').matches[0].candidates[0].glosses[0].text,'perro');
 assert.throws(()=>b.analyzeRich('🐕'.repeat(10001)),RangeError);
 assert.throws(()=>b.analyzeRich('犬。'.repeat(4001)),/result limits/);
 assert.throws(()=>b.createAnalyzer({}));
});
const syntheticSource=sourceFor('a'.repeat(64),'synthetic-test-not-JMdict-data');
const synthetic={
 words:[
  {id:'900000001',kanji:[{text:'甲語',tags:['rare']},{text:'乙語',tags:[]}],kana:[
    {text:'こうご',tags:['rare'],appliesToKanji:['甲語']},{text:'おつご',tags:[],appliesToKanji:['乙語']}],
   sense:[
    {appliesToKanji:['甲語'],appliesToKana:['こうご'],partOfSpeech:['n'],misc:['arch'],field:[],dialect:[],gloss:[{lang:'spa',text:'glosa ficticia A'},{lang:'eng',text:'synthetic gloss A'}]},
    {appliesToKanji:['*'],appliesToKana:['おつご'],partOfSpeech:['n'],misc:['arch'],field:[],dialect:[],gloss:[{lang:'spa',text:'glosa ficticia B'}]}
   ]},
  {id:'900000002',kanji:[],kana:[{text:'ふぉん',tags:[],appliesToKanji:[]}],
   sense:[{appliesToKanji:['*'],appliesToKana:['*'],partOfSpeech:['n'],misc:['arch'],field:[],dialect:[],gloss:[{lang:'eng',text:'synthetic only'}]}]}
 ]
};
test('selected import respects both reading and writing restrictions, exact gloss language',()=>{
 const {pack,report}=convert(synthetic,['900000001','900000002'],syntheticSource,'spa');
 assert.deepEqual(report.notImportedIds,['900000002']);
 assert.equal(pack.entries.length,3);
 assert.deepEqual(pack.entries.map(e=>[e.form,e.reading,e.senseIndex]),[['甲語','こうご',1],['乙語','おつご',2],['おつご','おつご',2]]);
 assert.ok(pack.entries.every(e=>e.glosses.every(g=>g.lang==='spa')));
 const k=b.createAnalyzer({dictionaryPack:pack});
 const r=k.analyzeRich('甲語。乙語。おつご。');
 invariants(r);
 const c=exact(r,'甲語').candidates.find(c=>c.sourceId===syntheticSource.id);
 assert.equal(c.surfaceReading,'こうご');assert.equal(c.glosses[0].text,'glosa ficticia A');
 assert.equal(c.inflection,'dictionary');assert.equal(c.conjugationClass,'unclassified');
 assert.equal(r.sources[1].sourceSha256,'a'.repeat(64));assert.equal(r.sources[1].license,'CC-BY-SA-4.0');
 pack.entries[0].glosses[0].text='changed';
 assert.equal(exact(k.analyzeRich('甲語'),'甲語').candidates[0].glosses[0].text,'glosa ficticia A');
 assert.ok(!exact(b.analyzeRich('甲語'),'甲語'));
});
test('kana-only records and English are retained without translation',()=>{
 const {pack}=convert(synthetic,['900000002'],syntheticSource,'eng');
 assert.equal(pack.entries.length,1);assert.equal(pack.entries[0].form,'ふぉん');assert.equal(pack.entries[0].glosses[0].lang,'eng');
 assert.throws(()=>convert(synthetic,['900000002'],syntheticSource,'spa'));
});
test('malformed selected restriction, duplicate IDs, missing IDs and license refuse',()=>{
 const raw=JSON.parse(JSON.stringify(synthetic));
 raw.words[0].kana[0].appliesToKanji=['*','甲語'];
 assert.throws(()=>convert(raw,['900000001'],syntheticSource));
 assert.throws(()=>convert(synthetic,['900000001','900000001'],syntheticSource));
 assert.throws(()=>convert(synthetic,['900000003'],syntheticSource));
 const {pack}=convert(synthetic,['900000001'],syntheticSource);
 const bad=structuredClone(pack);bad.source.license='MIT';
 assert.throws(()=>validatePack(bad));
 const dup=structuredClone(pack);dup.entries.push(dup.entries[0]);
 assert.throws(()=>validatePack(dup));
 const gloss=structuredClone(pack);gloss.entries[0].glosses[0].lang='fra';
 assert.throws(()=>validatePack(gloss));
});
function cli(script,args,input){return spawnSync(process.execPath,[path.join(root,script),...args],{encoding:'utf8',input});}
test('local import CLI checks exact source bytes and refuses overwrite; runtime CLI opt-in',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'kb-rich-'));
 try{
   const input=path.join(dir,'source.json'),ids=path.join(dir,'ids.json'),pack=path.join(dir,'dict.json');
   fs.writeFileSync(input,JSON.stringify(synthetic));fs.writeFileSync(ids,JSON.stringify(['900000001']));
   const sha=createHash('sha256').update(fs.readFileSync(input)).digest('hex');
   const args=['--input',input,'--ids',ids,'--version','synthetic-test','--out',pack];
   assert.equal(cli('scripts/import-jmdict.cjs',[...args,'--sha256','0'.repeat(64)]).status,2);
   assert.ok(!fs.existsSync(pack));
   const ok=cli('scripts/import-jmdict.cjs',[...args,'--sha256',sha]);assert.equal(ok.status,0,ok.stderr);
   assert.equal(cli('scripts/import-jmdict.cjs',[...args,'--sha256',sha]).status,2);
   const r=cli('cli.cjs',['--rich','--dictionary',pack,'--text','甲語']);
   assert.equal(r.status,0,r.stderr);const analysis=JSON.parse(r.stdout);invariants(analysis);
   assert.equal(analysis.sources[1].sourceSha256,sha);
   assert.equal(cli('cli.cjs',['--dictionary',pack,'--text','甲語']).status,2);
   assert.equal(cli('cli.cjs',['--text','犬']).status,0);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('frozen fixture and base schema compatibility',()=>{
 const fixture=JSON.parse(fs.readFileSync(path.join(root,'examples/rich-analysis.json'),'utf8'));
 invariants(fixture);
 const current=b.analyzeRich(fixture.base.sourceText);invariants(current);
 // A frozen fixture preserves one runtime's boundaries; other ICU builds may differ.
 candidate(current,'行きました','kb.lex.iku','polite-past','いきました');
 candidate(current,'飲まなかった','kb.lex.nomu','plain-past-negative','のまなかった');
 if(JSON.stringify(fixture.base.tokens)===JSON.stringify(current.base.tokens)){
   // The authored snapshot version advances; historical IDs, forms, spans,
   // candidates and every other field in the frozen fixture must still match.
   const expected=structuredClone(fixture),source=b.richLexiconInfo().source;
   const oldId=expected.sources[0].id;
   expected.sources[0]={...expected.sources[0],id:source.id,version:source.version};
   for(const m of expected.matches)for(const c of m.candidates)if(c.sourceId===oldId)c.sourceId=source.id;
   expected.engineVersion=b.VERSION;expected.base.engineVersion=b.VERSION;
   assert.deepEqual(expected,current);
 }
 const schema=JSON.parse(fs.readFileSync(path.join(root,'schemas/rich-analysis-v2.schema.json'),'utf8'));
 const base=JSON.parse(fs.readFileSync(path.join(root,'schemas/analysis-v1.schema.json'),'utf8'));
 delete base.$schema;delete base.title;assert.deepEqual(schema.properties.base,base);
});
test('audit: legacy i-adjective kana aliases and source usage metadata are preserved',()=>{
 candidate(b.analyzeRich('たかかった'),'たかかった','kb.lex.takai-high','plain-past','たかかった');
 const {pack}=convert(synthetic,['900000001'],syntheticSource);
 const r=b.createAnalyzer({dictionaryPack:pack}).analyzeRich('甲語');
 const c=exact(r,'甲語').candidates[0];
 assert.deepEqual(c.usageTags,{kanji:['rare'],kana:['rare'],misc:['arch'],field:[],dialect:[]});
 c.usageTags.misc.push('modified');
 assert.deepEqual(exact(b.createAnalyzer({dictionaryPack:pack}).analyzeRich('甲語'),'甲語').candidates[0].usageTags.misc,['arch']);
});
test('audit: no hidden wildcard bug for kana-only entries and explicit import exclusions',()=>{
 const raw=structuredClone(synthetic);raw.words[1].kana[0].appliesToKanji=['*'];
 const r=convert(raw,['900000002'],syntheticSource,'eng');
 assert.equal(r.pack.entries[0].form,'ふぉん');
 const mixed=convert(raw,['900000001','900000002'],syntheticSource,'spa');
 assert.deepEqual(mixed.report.notImportedIds,['900000002']);
 assert.equal(mixed.report.skippedSensesWithoutGloss,1);
});
test('audit: reject conflicting aliases and NFKC collisions in external packs',()=>{
 const {pack}=convert(synthetic,['900000001'],syntheticSource);
 const inconsistent=structuredClone(pack);
 inconsistent.entries[2].glosses[0].text='conflicting meaning';
 assert.throws(()=>validatePack(inconsistent),/contradictory/);
 const n=structuredClone(pack);
 const variant={...n.entries[0],form:'Ａ甲語'};
 n.entries.push(variant,{...variant,form:'A甲語'});
 assert.throws(()=>validatePack(n),/duplicate/);
 assert.throws(()=>b.createAnalyzer({dictionaryPack:pack,ignored:true}));
 const deceptive=structuredClone(pack);
 deceptive.entries[0]['entryId|form']='joined keys';delete deceptive.entries[0].entryId;delete deceptive.entries[0].form;
 assert.throws(()=>validatePack(deceptive),/fields/);
});
test('audit: large candidate text cannot bypass result budget with small match count',()=>{
 const {pack}=convert(synthetic,['900000001'],syntheticSource);
 const glosses=Array.from({length:16},(_,i)=>({lang:'spa',text:String(i)+('x'.repeat(500))}));
 pack.entries[0].glosses=glosses;
 const a=b.createAnalyzer({dictionaryPack:pack});
 assert.throws(()=>a.analyzeRich('甲語。'.repeat(600)),/result limits/);
});
test('audit: randomized mixed Unicode rich results reconstruct and remain bounded',()=>{
 const pieces=['犬','食べた','高かった','🐕','𠮷','、','\n',' ','A','ｽﾍﾟｲﾝ','か\u3099','。'];
 let seed=7373;
 for(let i=0;i<100;i++){
   let txt='';
   for(let j=0;j<20;j++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;txt+=pieces[seed%pieces.length];}
   invariants(b.analyzeRich(txt));
 }
});
test('audit: old schema profile does not silently accept new rich-only IDs',()=>{
 assert.throws(()=>b.analyzeRich('食べる',{profile:{schemaVersion:'1.0.0',knownLexemeIds:['kb.lex.taberu']}}),/unknown lexeme ID/);
});
test('audit: CLI rejects directory instead of reading it',()=>{
 assert.equal(cli('cli.cjs',['--file',root,'--rich']).status,2);
});

test('dictionary pack data boundary rejects getters, custom iterators, holes and hidden fields without invoking behavior',()=>{
 const {pack}=convert(synthetic,['900000001'],syntheticSource);
 let called=false;
 const mutate=[
   p=>{p.entries[Symbol.iterator]=function*(){called=true;yield* [];};},
   p=>{Object.defineProperty(p.entries,'0',{enumerable:true,get(){called=true;return pack.entries[0];}});},
   p=>{delete p.entries[0];},
   p=>{Object.defineProperty(p.entries[0],'reading',{enumerable:true,get(){called=true;return 'こうご';}});},
   p=>{Object.defineProperty(p.source,'version',{enumerable:true,get(){called=true;return syntheticSource.version;}});},
   p=>{Object.defineProperty(p.entries[0].glosses[0],'text',{enumerable:true,get(){called=true;return 'bad';}});},
   p=>{p.entries[0].posTags[Symbol.iterator]=function*(){called=true;yield 'n';};},
   p=>{Object.defineProperty(p,'hidden',{value:true});},
   p=>{p.entries[0].usageTags.kana.extra=true;},
   p=>{p.entries[0].glosses[0][Symbol('hidden')]=1;}
 ];
 for(const change of mutate){const p=structuredClone(pack);change(p);assert.throws(()=>validatePack(p),TypeError);assert.throws(()=>b.createAnalyzer({dictionaryPack:p}),TypeError);}
 const opts={};Object.defineProperty(opts,'dictionaryPack',{enumerable:true,get(){called=true;return pack;}});assert.throws(()=>b.createAnalyzer(opts),TypeError);assert.equal(called,false);
 assert.deepEqual(validatePack(pack),pack);
});

test('upstream blank glosses are counted and omitted; no blank pack or synthetic translation is emitted',()=>{
 const raw=structuredClone(synthetic);
 raw.words[0].sense[0].gloss.push({lang:'spa',text:''},{lang:'eng',text:'   '});
 const result=convert(raw,['900000001'],syntheticSource,'both');
 assert.equal(result.report.skippedBlankGlosses,2);
 assert.ok(result.pack.entries.every(e=>e.glosses.every(g=>g.text.trim())));
 raw.words[0].sense[0].gloss=[{lang:'spa',text:''}];
 assert.equal(convert(raw,['900000001'],syntheticSource).report.skippedSensesWithoutGloss,1);
 const pack=structuredClone(result.pack);pack.entries[0].glosses[0].text=' ';
 assert.throws(()=>validatePack(pack),/invalid dictionary gloss/);
 raw.words[0].sense[0].gloss=[{lang:'spa',text:'\u0000'}];
 assert.throws(()=>convert(raw,['900000001'],syntheticSource),/invalid gloss/);
});

test('snapshot source-pair auditor detects false sense, false reading and omissions',()=>{
 const {audit}=require('../scripts/check-jmdict-snapshot.cjs');
 const {pack}=convert(synthetic,['900000001'],syntheticSource,'spa'),ids=new Set(['900000001']);
 audit(synthetic,pack,ids);
 for(const mutate of [
  p=>p.entries.pop(),
  p=>{p.entries[0].reading='おつご';},
  p=>{p.entries[0].senseIndex=2;},
  p=>{p.entries[0].glosses[0].text='incorrect';},
  p=>{p.entries[0].posTags=['v1'];}
 ]){const p=structuredClone(pack);mutate(p);assert.throws(()=>audit(synthetic,p,ids));}
});
