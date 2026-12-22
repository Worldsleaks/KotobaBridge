'use strict';
// Reviewed whole-clause preferences, not general WSD or a grammar parser.
// No lexicon ordering, scores, guessed coreference or portable handoff changes.
const {snapshotPassage}=require('./passage.cjs'),{scanSentences}=require('./grammar.cjs');
const DISAMBIGUATION_LIMITS=Object.freeze({reviews:256,outputBytes:524288});
const rules=[];
function add(rule,subjects,particle,forms,preferred,alternatives,construction){
 for(const subject of subjects)for(const form of forms)rules.push(Object.freeze({rule,text:subject+particle+form,start:subject.length+particle.length,end:subject.length+particle.length+form.length,preferred:'kb.lex.'+preferred,candidates:[preferred,...alternatives].map(x=>'kb.lex.'+x).sort(),construction}));
}
add('photograph-toru',['写真','しゃしん'],'を',['とる','とります'],'toru-photo',['toru-take'],'object-verb');
add('wear-kiru',['服','ふく'],'を',['きる'],'kiru-wear',['kiru-cut'],'object-verb');
add('wear-polite-kiru',['服','ふく'],'を',['きます'],'kiru-wear',['kuru'],'object-verb');
add('cut-kiru',['紙','かみ','野菜','やさい'],'を',['きる'],'kiru-cut',['kiru-wear'],'object-verb');
add('change-kaeru',['色','いろ'],'を',['かえる'],'kaeru-change',['kaeru-return'],'object-verb');
add('return-kaeru',['家','うち','学校','がっこう'],'に',['かえる'],'kaeru-return',['kaeru-change'],'destination-verb');
add('presence-iru',['ここ','部屋','へや'],'に',['いる'],'iru-exist',['iru-need'],'location-existence');
add('need-iru',['お金','おかね'],'が',['いる'],'iru-need',['iru-exist'],'subject-need');
// Weather and touch  (暑い/熱い) remain ambiguous unless the exact physical object
// is authored. The ambiguous token is only the adjective, not its copula.
for(const subject of ['お茶','おちゃ','水','みず'])rules.push(Object.freeze({rule:'physical-temperature',text:subject+'があついです',start:subject.length+1,end:subject.length+4,preferred:'kb.lex.atsui-touch',candidates:['kb.lex.atsui-hot','kb.lex.atsui-touch'],construction:'subject-adjective'}));
const byText=new Map(rules.map(r=>[r.text,r]));
if(byText.size!==rules.length)throw Error('Duplicate disambiguation clause');
const equal=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
function createContextDisambiguationAPI(buildPassagePacket,analyzeEditorialContext){
 function disambiguateContext(raw){
  const source=snapshotPassage(raw),context=analyzeEditorialContext(source),packet=buildPassagePacket(source),turns=[];let total=0;
  // A passage can split a quotation across turns. Use the same scanner on
  // a newline-separated virtual view solely for conservative quarantine.
  // Never use virtual offsets as output or infer cross-turn speaker intent.
  const offsets=[];let pos=0;for(const turn of source.turns){offsets.push(pos);pos+=turn.text.length+1;}
  const blocked=[];scanSentences(source.turns.map(t=>t.text).join('\n'),(start,end,inside)=>{if(inside&&end>start)blocked.push([start,end]);});
  for(const [ti,turn] of context.turns.entries()){
   const sentences=[];
   for(const [si,s] of turn.sentences.entries()){
    if(s.status==='quarantined'||blocked.some(([start,end])=>start<offsets[ti]+s.span.utf16End&&end>offsets[ti]+s.span.utf16Start)){sentences.push({sentenceIndex:si,span:{...s.span},status:'quarantined',reviews:[]});continue;}
    const sentenceText=source.turns[ti].text.slice(s.span.utf16Start,s.span.utf16End),rule=byText.get(sentenceText),reviews=[];
    for(const h of packet.pack.lines[ti].hints){
     if(h.candidates.length<2||h.span.utf16Start<s.span.utf16Start||h.span.utf16End>s.span.utf16End)continue;
     const candidateIds=[...new Set(h.candidates.map(c=>c.id))].sort();
     if(candidateIds.length<2)continue;
     const match=s.status!=='ambiguous'&&!!rule&&!h.overlaps&&h.span.utf16Start===s.span.utf16Start+rule.start&&h.span.utf16End===s.span.utf16Start+rule.end&&equal(candidateIds,rule.candidates);
     reviews.push({span:{...h.span},candidateIds,status:match?'preferred':h.overlaps?'overlapping':'unresolved',preferredId:match?rule.preferred:null,rule:match?rule.rule:null,construction:match?rule.construction:null});
     if(++total>DISAMBIGUATION_LIMITS.reviews)throw new RangeError('Disambiguation review budget exceeded');
    }
    const status=s.status==='ambiguous'?'grammar-ambiguous':reviews.some(r=>r.status==='preferred')?'contextual-preference':reviews.length?'unresolved':'no-ambiguous-hints';
    sentences.push({sentenceIndex:si,span:{...s.span},status,reviews});
   }
   turns.push({turnIndex:ti,sentences});
  }
  const result={schemaVersion:'1.0.0',kind:'editorial-context-disambiguation',turns,limitations:[
   'Preferences are authored whole-clause collocations, not a proof of meaning, translation, segmentation or general semantic resolution.',
   'Unreviewed, overlapping and grammatically ambiguous candidates are not resolved; quotations and long clauses are quarantined. No cross-turn coreference.',
   'Source-local offsets and candidate identifiers only. No raw text, speaker identities, learner evidence, portable handoffs or automatic credit.'
  ]};
  if(Buffer.byteLength(JSON.stringify(result),'utf8')+1>DISAMBIGUATION_LIMITS.outputBytes)throw new RangeError('Disambiguation output budget exceeded');
  return result;
 }
 return {DISAMBIGUATION_LIMITS,disambiguateContext};
}
module.exports={createContextDisambiguationAPI,reviewedRuleInventory:()=>[...new Map(rules.map(r=>[r.rule,{rule:r.rule,preferredId:r.preferred,candidateIds:[...r.candidates],construction:r.construction}])).values()]};
