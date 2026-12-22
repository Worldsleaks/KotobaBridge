'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const kb=require('..');
const {entries}=require('../src/rich-lexicon.cjs');
const {generate}=require('../src/morphology.cjs');
const kana=/^[\p{Script=Hiragana}\p{Script=Katakana}ー]+$/u;
test('authored readings are atomic, classified and distinct',()=>{
 const seen=new Set();
 for(const e of entries){
  assert.match(e.id,/^kb\.lex\.[a-z0-9-]+$/);assert.match(e.reading,kana);
  assert.ok(e.glossEs.length);const key=JSON.stringify([e.id,e.form,e.reading]);
  assert.ok(!seen.has(key),key);seen.add(key);
  if(e.cls!=='none')for(const v of generate(e.form,e.reading,e.cls))assert.match(v.reading,kana);
 }
 assert.equal(new Set(entries.map(e=>e.id)).size,197);
});
test('alternate readings retain one sense ID, no automatic ruby, explicit ruby works',()=>{
 for(const [surface,id,readings] of [['何','nani',['なに','なん']],['日本','nihon',['にほん','にっぽん']]]){
  const m=kb.analyzeRich(surface).matches.find(x=>x.surface===surface);
  assert.equal(m.status,'ambiguous');
  assert.deepEqual(new Set(m.candidates.map(c=>c.id)),new Set(['kb.lex.'+id]));
  assert.deepEqual(new Set(m.candidates.map(c=>c.lemmaReading)),new Set(readings));
  assert.deepEqual(new Set(m.candidates.map(c=>c.surfaceReading)),new Set(readings));
  assert.ok(kb.analyzeReader(surface,{furigana:'unambiguous'}).segments.every(x=>!x.annotation));
  for(const [i,c] of m.candidates.entries()){
   const r=kb.analyzeReader(surface,{furigana:'selected',selections:[{matchIndex:m.index,candidateIndex:i}]});
   assert.equal(r.segments[0].annotation.reading,c.surfaceReading);
  }
 }
 const legacy=kb.listLexemes().find(e=>e.id==='kb.lex.nani');
 assert.equal(legacy.reading,'なに／なん');
 for(const s of ['なに','なん'])assert.ok(kb.analyzeRich(s).matches.some(m=>m.surface===s&&m.candidates.some(c=>c.id==='kb.lex.nani'&&c.surfaceReading===s)));
});
// Original independently specified expectations (not generated from production).
// Ordered by te, plain past, plain negative, plain past negative, polite
// nonpast, polite negative, polite past, polite past negative.
const kinds=['te','plain-past','plain-negative','plain-past-negative','polite-nonpast','polite-negative','polite-past','polite-past-negative'];
const fixtures=[
 ['kau','かう','かって かった かわない かわなかった かいます かいません かいました かいませんでした'],
 ['kaku','かく','かいて かいた かかない かかなかった かきます かきません かきました かきませんでした'],
 ['oyogu','およぐ','およいで およいだ およがない およがなかった およぎます およぎません およぎました およぎませんでした'],
 ['hanasu','はなす','はなして はなした はなさない はなさなかった はなします はなしません はなしました はなしませんでした'],
 ['matsu','まつ','まって まった またない またなかった まちます まちません まちました まちませんでした'],
 ['shinu','しぬ','しんで しんだ しなない しななかった しにます しにません しにました しにませんでした'],
 ['asobu','あそぶ','あそんで あそんだ あそばない あそばなかった あそびます あそびません あそびました あそびませんでした'],
 ['nomu','のむ','のんで のんだ のまない のまなかった のみます のみません のみました のみませんでした'],
 ['kaeru-return','かえる','かえって かえった かえらない かえらなかった かえります かえりません かえりました かえりませんでした'],
 ['kaeru-change','かえる','かえて かえた かえない かえなかった かえます かえません かえました かえませんでした'],
 ['taberu','たべる','たべて たべた たべない たべなかった たべます たべません たべました たべませんでした'],
 ['suru','する','して した しない しなかった します しません しました しませんでした'],
 ['kuru','くる','きて きた こない こなかった きます きません きました きませんでした'],
 ['iku','いく','いって いった いかない いかなかった いきます いきません いきました いきませんでした'],
 ['aru','ある','あって あった ない なかった あります ありません ありました ありませんでした'],
 ['iru-exist','いる','いて いた いない いなかった います いません いました いませんでした'],
 ['iru-need','いる','いって いった いらない いらなかった いります いりません いりました いりませんでした']
];
for(const [id,lemma,expected] of fixtures)test('independent paradigm: '+id,()=>{
 const forms=expected.split(' ');assert.equal(forms.length,kinds.length);
 const entry=entries.find(x=>x.id==='kb.lex.'+id&&x.form===lemma);assert.ok(entry);
 for(const [i,form] of forms.entries()){
  assert.ok(generate(entry.form,entry.reading,entry.cls).some(f=>f.inflection===kinds[i]&&f.form===form&&f.reading===form),form);
  assert.ok(kb.analyzeRich(form).matches.some(m=>m.surface===form&&m.candidates.some(c=>c.id===entry.id&&c.inflection===kinds[i]&&c.surfaceReading===form)),form);
 }
});
test('course context rejects accessor, iterator, sparse and oversized input without executing callbacks',()=>{
 const text='です';const p={matchIndex:0,candidateIndex:0};assert.ok(kb.contextRequest(text,[p]).conceptIds.includes('g1.l01.identity'));
 let called=false;const custom=[p];custom[Symbol.iterator]=function*(){called=true;yield p;};
 const getter=[];Object.defineProperty(getter,'0',{enumerable:true,get(){called=true;return p;}});
 const field={matchIndex:0};Object.defineProperty(field,'candidateIndex',{enumerable:true,get(){called=true;return 0;}});
 for(const input of [custom,getter,[field],Array(1),Array(13).fill(p),[Object.assign(Object.create({}),p)]])assert.throws(()=>kb.contextRequest(text,input),TypeError);
 assert.equal(called,false);
});

test('0.6.1 independently authored formulae and beginner noun aliases match exact spans',()=>{
 const vectors=[
 ['すみません','sumimasen'],['ありがとうございます','arigatou-gozaimasu'],['おはようございます','ohayou-gozaimasu'],
 ['どうぞ','douzo'],['はい','hai'],['いいえ','iie'],['ください','kudasai'],['お願いします','onegaishimasu'],['おねがいします','onegaishimasu'],['いってきます','ittekimasu'],['ただいま','tadaima'],
 ['駅','eki'],['えき','eki'],['学校','gakkou'],['がっこう','gakkou'],['おちゃ','ocha'],['図書館','toshokan'],['としょかん','toshokan'],['おんがく','ongaku'],['いま','ima']
 ];
 for(const [text,id] of vectors){
  const r=kb.analyzeRich('🍵'+text+'。'),m=r.matches.find(x=>x.surface===text);
  assert.ok(m?.candidates.some(c=>c.id==='kb.lex.'+id),text);assert.equal(m.span.utf16Start,2);assert.equal(m.span.codePointStart,1);
 }
 const info=kb.richLexiconInfo();assert.deepEqual([info.entries,info.senseIds,info.lookupForms,info.indexedCandidates],[286,197,1119,1174]);
 assert.equal(require('node:crypto').createHash('sha256').update(JSON.stringify(entries.slice(0,265))).digest('hex'),'c910435541d4a3d38d2c800b28f6621593ca09fd697ecb3ff197fa93b988aaaa');
});
test('deep scan: do not propose grammar for a submatch inside a fixed formula; preserve genuine neighbouring associations',()=>{
 for(const [formula,falseSurface] of [['ありがとうございます','います'],['おはようございます','います'],['お願いします','します']]){
  const sentence='ここにいます。'+formula+'。学校に行きます。',r=kb.analyzeCourse(sentence);
  const fixed=r.analysis.matches.find(m=>m.surface===formula),inside=r.analysis.matches.find(m=>m.surface===falseSurface&&m.span.utf16Start>=fixed.span.utf16Start);
  assert.ok(fixed&&inside);assert.ok(inside.candidates.length);assert.equal(inside.overlapsOtherMatches,true);
  assert.ok(!r.links.some(l=>l.matchIndex===inside.index));assert.throws(()=>kb.contextRequest(sentence,[{matchIndex:inside.index,candidateIndex:0}]),/no authored course association/);
  const linked=r.links.map(l=>r.analysis.matches[l.matchIndex].surface);assert.ok(linked.includes('います'));assert.ok(linked.includes('行きます'));
 }
});
