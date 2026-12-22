'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),kb=require('../src/bridge.cjs');
const golden=[
 ['私は学生です。','identity','は','topic-particle'],['私も日本人です。','identity','も','additive-particle'],
 ['学生ではありません。','identity','ではありません','copula'],['私は学生でした。','identity','でした','copula'],
 ['これは私の電話です。','nominal-link','の','noun-link-particle'],['私の時計です。','nominal-link','の','noun-link-particle'],
 ['駅はどこですか。','location-question','か','question-particle'],['駅はここです。','location-identification','は','topic-particle'],
 ['学校に行きます。','destination','に','destination-particle'],['学校へ行きました。','destination','へ','destination-particle'],
 ['私は学校に行きません。','destination','に','destination-particle'],['図書館で本を読みます。','action-location','で','action-location-particle'],
 ['お茶を飲みます。','direct-object','を','object-particle'],['私は水を飲みません。','direct-object','を','object-particle'],
 ['これは新しい自転車です。','i-adjective-noun','新しい','i-adjective'],
 ['これはきれいな花です。','na-adjective-noun','な','adnominal-na'],
 ['公園に犬がいます。','existence-animate','が','existence-subject-particle'],
 ['公園に机があります。','existence-inanimate','に','existence-location-particle']
];
test('0.9 complete N5 grammar frames, exact role and surface spans',async()=>{
 for(const [text,frame,particle,role] of golden){
   const r=kb.analyzeGrammar(text);assert.equal(r.sentences.length,1,text);const row=r.sentences[0];
   assert.equal(row.status,'matched',text);assert.equal(row.frame.id,frame,text);
   assert.ok(row.frame.roles.some(x=>x.surface===particle&&x.role===role),text);
   for(const x of row.frame.roles){
     assert.equal(text.slice(x.span.utf16Start,x.span.utf16End),x.surface);
     assert.equal([...text].slice(x.span.codePointStart,x.span.codePointEnd).join(''),x.surface);
   }
 }
 assert.equal((await import('../index.js')).analyzeGrammar,kb.analyzeGrammar);
});
test('0.9 abstains on ambiguous nouns, incomplete or unsupported clauses and opaque text',()=>{
 for(const text of ['はしを食べます。','ありがとう。','学校を行きます。','図書館に本を読みます。','駅はどこです。','公園に犬があります。','公園に机がいます。','学校に行きますよ。','私は学生ですと書きます。','「私は学生です」','emoji🍵私は学生です。','私は、学生です。','は。','の。','田中さんは医者ですか。','私は静かなです。']){
   const rows=kb.analyzeGrammar(text).sentences;assert.ok(rows.every(x=>x.status!=='matched'&&x.frame===null),text);
 }
});
test('0.9 supplementary Unicode offsets, spaced study text, empty and length budgets',()=>{
 const t='𠮷。\r\n 私 は 学生 です。\n駅はどこですか？';const r=kb.analyzeGrammar(t);
 assert.deepEqual(r.sentences.map(x=>x.status),['unrecognized','matched','matched']);
 for(const row of r.sentences)if(row.frame)for(const x of row.frame.roles)
   assert.equal([...t].slice(x.span.codePointStart,x.span.codePointEnd).join(''),x.surface);
 assert.deepEqual(kb.analyzeGrammar(' \n。').sentences,[]);
 assert.throws(()=>kb.analyzeGrammar('あ'.repeat(4001)),TypeError);assert.throws(()=>kb.analyzeGrammar('\ud800'),TypeError);
 assert.equal(kb.analyzeGrammar('あ'.repeat(4000)).sentences[0].status,'unrecognized');
});
test('0.9 grammar matches do not create or alter context links or handoff evidence',()=>{
 const t='私は学生です。';const before=kb.contextRequest(t,[]);
 assert.equal(kb.analyzeGrammar(t).sentences[0].status,'matched');
 assert.deepEqual(kb.contextRequest(t,[]),before);assert.deepEqual(before.conceptIds,[]);
 assert.equal(kb.courseMapping().conceptIds.length,13);
});
test('0.9.1 quotation, bracket and malformed scope suppress interior fragments across sentence boundaries',()=>{
 const bad=['「説明。私は学生です。終わり」','『例。駅はどこですか。』','（例。学校に行きます。補足）',
  '"example. 学校に行きます。end"','「説明\n私は学生です\n','【例。『説明。駅はどこですか。』終】',
  '（例。私は学生です。』学校に行きます。','[例。私は学生です。]','「説明。私は学生です。','「文。私は学生です。』'];
 for(const text of bad)assert.ok(kb.analyzeGrammar(text).sentences.every(r=>r.status==='unrecognized'&&r.frame===null),text);
 const mixed='「説明。私は学生です。終わり」。駅はどこですか。';
 assert.deepEqual(kb.analyzeGrammar(mixed).sentences.map(r=>r.status),['unrecognized','unrecognized','unrecognized','matched']);
});
test('0.9.1 reviewed Genki-aligned copula alternatives and location topic do not expand mapping',()=>{
 for(const t of ['私は学生じゃありません。','私は学生ではないです。','私は学生じゃなかったです。',
  '私は学生ではなかったです。','私は学生じゃありませんでした。','ここは学校です。','そこは病院です。','あそこは駅です。']){
  const r=kb.analyzeGrammar(t).sentences[0];assert.equal(r.frame?.id,'identity',t);
  assert.deepEqual(kb.contextRequest(t,[]).conceptIds,[]);
 }
 for(const t of ['どこは学校です。','ここを食べます。','ここのでんわです。','私は学生ではありませんじゃないです。']){
  assert.equal(kb.analyzeGrammar(t).sentences[0].status,'unrecognized',t);
 }
});
test('0.9.1 deterministic quote corpus and span boundaries after supplementary text',()=>{
 const pairs=[['「','」'],['『','』'],['“','”'],['（','）'],['(',')'],['【','】'],['〔','〕'],['〈','〉'],['《','》'],['[',']'],['{','}'],['"','"']];
 const phrases=golden.map(x=>x[0]);let n=0;
 for(const [l,r] of pairs)for(const p of phrases){
  const text='𠮷。'+l+'例。'+p+'終'+r+'。'+p;
  const rows=kb.analyzeGrammar(text).sentences;assert.equal(rows.filter(x=>x.status==='matched').length,1,text);
  const last=rows.at(-1);assert.equal(last.status,'matched');
  for(const x of last.frame.roles){
   assert.equal(text.slice(x.span.utf16Start,x.span.utf16End),x.surface);
   assert.equal([...text].slice(x.span.codePointStart,x.span.codePointEnd).join(''),x.surface);
  }
  n++;
 }
 assert.equal(n,216);
});
