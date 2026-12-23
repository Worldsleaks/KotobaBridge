'use strict';
// Editorial packet stays local. A confirmed transfer contains only the
// bounded focus and possible-exposure concept sets; no source or answers.
const {createHash,timingSafeEqual}=require('node:crypto');
const {snapshotPassage}=require('./passage.cjs'),{ownData,denseSelections}=require('./selection.cjs');
const {analyzeCompoundSyntax}=require('./compound-syntax.cjs'),{analyzeDiscourseVariants}=require('./discourse-variants.cjs');
const extra=[
 'g1.l01.questions','g1.l01.possession','g1.l02.negation','g1.l05.likes','g1.l06.permission','g1.l06.sequence-reason','g1.l07.progressive',
 'g1.l10.comparison','g1.l10.superlative-change','g1.l10.intention','g1.l11.desire','g1.l11.examples','g1.l11.experience','g1.l12.explanation','g1.l12.advice','g1.l12.obligation'
];
// Exact full clauses, authored for review. These are associations, not
// a parser or generated learner assessments. Keep the question controls
// distinct from the indicative forms and require explicit whole clauses.
const clauses=new Map();
for(const [concept,rule,forms] of [
 ['l01.questions','copular-question',['田中さんは学生ですか','これは何ですか','あの人はだれですか','これは日本語の本ですか','これはなんですか','あのひとはだれですか']],
 ['l01.possession','nominal-possession',['これは私の本です','それは田中さんの電話です','あれは母の車です','これは先生のかばんです','これはわたしのほんです','それはたなかさんのでんわです']],
 ['l02.negation','copular-negation',['私は学生じゃないです','これは電話ではありません','田中さんは医者ではないです','あれは学校じゃないです','わたしはがくせいじゃないです','これはでんわではありません']],
 ['l02.negation','additive-mo',['私も学生です','田中さんも日本人です','これも私の本です','わたしもがくせいです','これもわたしのほんです']],
 ['l06.permission','permission-request',['ここで写真を撮ってもいいですか','ここに座ってもいいですか','窓を開けてもいいですか','ここでしゃしんをとってもいいですか','ここにすわってもいいですか']],
 ['l06.permission','polite-request',['ここに名前を書いてください','少し待ってください','ドアを閉めてください','すこしまってください','ドアをしめてください']],
 ['l06.sequence-reason','sequence-reason',['朝ご飯を食べて、学校へ行きます','雨が降っているから、家にいます','寒いから、窓を閉めます','あさごはんをたべて、がっこうへいきます','さむいから、まどをしめます']],
 ['l07.progressive','ongoing-action',['今、本を読んでいます','今、音楽を聞いています','今、ご飯を食べています','今、手紙を書いています','いま、ほんをよんでいます','いま、おんがくをきいています']],
 ['l10.superlative-change','rank-change',['この中で電車が一番速いです','この店が一番安いです','部屋が静かになりました','今日は暑くなりました','このみせがいちばんやすいです','へやがしずかになりました']],
 ['l10.intention','intention',['明日、本を読むつもりです','来年、日本へ行くつもりです','今日はテレビを見ないつもりです','今晩、家で勉強するつもりです','あした、ほんをよむつもりです','らいねん、にほんへいくつもりです']],
 ['l11.desire','desire',['日本へ行きたいです','お茶を飲みたいです','今日は出かけたくないです','もっと勉強したいです','にほんへいきたいです','おちゃをのみたいです']],
 ['l11.examples','nonexhaustive-examples',['本を読んだり、音楽を聞いたりします','映画を見たり、散歩したりします','料理を作ったり、部屋を掃除したりしました','ほんをよんだり、おんがくをきいたりします','えいがをみたり、さんぽしたりします']],
 ['l11.experience','prior-experience',['日本へ行ったことがあります','すしを食べたことがあります','富士山に登ったことがありません','日本語の本を読んだことがあります','にほんへいったことがあります','すしをたべたことがあります']],
 ['l12.explanation','explanation',['明日は休みなんです','今日は忙しいんです','頭が痛いんです','駅へ行くんです','あしたはやすみなんです','きょうはいそがしいんです']],
 ['l12.advice','advice-excess',['早く寝たほうがいいです','水を飲んだほうがいいです','今日は出かけないほうがいいです','コーヒーを飲みすぎました','はやくねたほうがいいです','みずをのんだほうがいいです']],
 ['l12.obligation','obligation-no-need',['明日、学校へ行かなければなりません','薬を飲まなくてはいけません','今日は働かなくてもいいです','急がなくてもいいです','くすりをのまなくてはいけません','きょうははたらかなくてもいいです']]
])for(const form of forms){const entries=clauses.get(form)??[];entries.push({conceptId:'g1.'+concept,rule});clauses.set(form,entries);}
const variantConcept={'i-adjective':'g1.l05.i-adjectives','na-adjective':'g1.l05.na-adjectives','preference':'g1.l05.likes','comparison':'g1.l10.comparison'};
const digestPattern=/^[0-9a-f]{64}$/u,uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u;
const LIMITS=Object.freeze({candidates:2048,selections:12,packetBytes:2097152,handoffBytes:4096});
const exact=(v,keys)=>{const s=ownData(v,keys);if(Object.keys(s).length!==keys.length)throw TypeError('Missing integrated learning field');return s;};
const gap=text=>text.replace(/[ \t\r\n\u3000]/gu,'');
function createIntegratedLearning(buildPassagePacket,courseMapping,version){
 const mapping=Object.freeze([...new Set([...courseMapping().conceptIds,...extra])].sort()),allowed=new Set(mapping);
 function integratedManifest(){return {schemaVersion:'1.0.0',kind:'integrated-learning-manifest',engine:'kotobabridge',engineVersion:version,curriculum:'kanaforge-genki-aligned-g1',curriculumVersion:'1.0.0',mappingVersion:'3.0.0',conceptIds:[...mapping],limits:{selections:12,handoffBytes:4096}};}
 function buildLearningPacket(raw){
  const source=snapshotPassage(raw),packet=buildPassagePacket(source),syntax=analyzeCompoundSyntax(source),variants=analyzeDiscourseVariants(source),candidates=[],seen=new Set();
  function add(row){if(!allowed.has(row.conceptId))throw Error('Unknown integrated concept');const key=JSON.stringify(row);if(seen.has(key))return;seen.add(key);if(candidates.length>=LIMITS.candidates)throw RangeError('Learning candidate budget exceeded');candidates.push({index:candidates.length,...row});}
  // Lexical candidates preserve ambiguity as separate choices, never
  // selecting a word sense automatically. Every candidate has one concept.
  for(const [turnIndex,line] of packet.pack.lines.entries())for(const h of line.hints)for(const c of h.candidates)for(const conceptId of c.conceptIds)
   add({turnIndex,span:h.span,source:'lexical',conceptId,rule:c.id,label:c.glossEs});
  for(const t of syntax.turns){const text=source.turns[t.turnIndex].text;
   for(const [i,s] of t.sentences.entries()){
    if(s.status==='quarantined')continue;
    const {utf16Start:a,utf16End:b}=s.span,surface=text.slice(a,b),prefix=gap(text.slice(i?t.sentences[i-1].span.utf16End:0,a)),suffix=gap(text.slice(b,t.sentences[i+1]?.span.utf16Start??text.length));
    if(i?!/^[。！？!?]$/u.test(prefix):prefix!=='')continue;
    if(!['','。'].includes(suffix)&&!((surface.endsWith('か'))&&['？','?'].includes(suffix)))continue;
    for(const entry of clauses.get(surface)??[])add({turnIndex:t.turnIndex,span:s.span,source:'reviewed-clause',conceptId:entry.conceptId,rule:entry.rule,label:entry.rule});
   }
  }
  for(const u of variants.units)if(u.status==='reviewed'&&u.refs.length===1&&variantConcept[u.frame.kind]){
   const ref=u.refs[0];add({turnIndex:ref.turnIndex,span:ref.span,source:'reviewed-variant',conceptId:variantConcept[u.frame.kind],rule:u.frame.kind,label:u.frame.kind});
  }
  const exposedConceptIds=[...new Set(candidates.map(x=>x.conceptId))].sort(),body={passageDigest:packet.packetDigest,manifest:integratedManifest(),candidates,exposedConceptIds};
  // Bind speaker, source order, exact candidate index, engine and mapping.
  const digest=createHash('sha256').update('kotobabridge:integrated-learning:v1\0').update(JSON.stringify(body)).digest('hex');
  const result={schemaVersion:'1.0.0',kind:'integrated-learning-packet',packetDigest:digest,...body};
  if(Buffer.byteLength(JSON.stringify(result),'utf8')+1>LIMITS.packetBytes)throw RangeError('Learning packet byte budget exceeded');
  return result;
 }
 function learningHandoff(raw,confirmation){
  const c=exact(confirmation,['schemaVersion','packetDigest','candidateIndices','requestId','createdAt']);
  if(c.schemaVersion!=='1.0.0'||typeof c.packetDigest!=='string'||c.packetDigest.length!==64||!digestPattern.test(c.packetDigest)||typeof c.requestId!=='string'||c.requestId.length!==36||!uuid.test(c.requestId)||!Number.isSafeInteger(c.createdAt)||c.createdAt<0)throw TypeError('Invalid integrated confirmation');
  const ids=denseSelections(c.candidateIndices);if(!ids.length||new Set(ids).size!==ids.length||ids.some(i=>!Number.isInteger(i)||i<0||i>=LIMITS.candidates))throw TypeError('Invalid integrated selections');
  const p=buildLearningPacket(raw);if(!timingSafeEqual(Buffer.from(c.packetDigest,'hex'),Buffer.from(p.packetDigest,'hex')))throw RangeError('Learning packet stale or incompatible');
  const selected=ids.map(i=>{if(!p.candidates[i])throw RangeError('Unknown learning candidate');return p.candidates[i];});
  // Different concept associations from the same structural span are allowed;
  // conflicting lexical readings or overlapping token choices are not.
  for(const [i,s] of selected.entries())for(const t of selected.slice(i+1))if(s.source==='lexical'&&t.source==='lexical'&&s.turnIndex===t.turnIndex&&s.span.utf16Start<t.span.utf16End&&t.span.utf16Start<s.span.utf16End&&s.rule!==t.rule)throw RangeError('Conflicting lexical selections');
  const result={schemaVersion:'1.0.0',kind:'integrated-reading-context',engineVersion:version,curriculum:'kanaforge-genki-aligned-g1',curriculumVersion:'1.0.0',mappingVersion:'3.0.0',requestId:c.requestId,createdAt:c.createdAt,focusConceptIds:[...new Set(selected.map(s=>s.conceptId))].sort(),exposedConceptIds:p.exposedConceptIds};
  if(Buffer.byteLength(JSON.stringify(result),'utf8')>LIMITS.handoffBytes)throw RangeError('Learning handoff byte budget exceeded');return result;
 }
 return {INTEGRATED_LEARNING_LIMITS:LIMITS,integratedManifest,buildLearningPacket,learningHandoff};
}
module.exports={createIntegratedLearning,clauseInventory:()=>[...clauses].flatMap(([surface,entries])=>entries.map(e=>({surface,...e})))};
