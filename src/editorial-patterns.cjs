'use strict';
// Editorial-only whole-clause candidates. Never add portable learner handoffs.
const authored=require('./rich-lexicon.cjs'),{generate}=require('./morphology.cjs'),{scanSentences}=require('./grammar.cjs');
const set=()=>new Set(),noun=set(),adj=set(),na=set(),change=set(),verb=set(),past=set(),negative=set(),stem=set(),naiStem=set(),tari=set(),plain=set();
for(const e of authored.entries){
 if(e.pos==='noun'||e.pos==='pronoun')for(const v of [e.form,e.reading])noun.add(v);
 if(e.pos==='na-adjective')for(const v of [e.form,e.reading]){na.add(v);change.add(v+'に');}
 if(['i-adjective','ii'].includes(e.cls)){
  for(const v of [e.form,e.reading]){adj.add(v);plain.add(v);change.add(e.cls==='ii'?(v==='良い'?'良く':'よく'):v.slice(0,-1)+'く');}
  for(const f of generate(e.form,e.reading,e.cls)){for(const v of [f.form,f.reading])if(['plain-negative','plain-past','plain-past-negative'].includes(f.inflection))plain.add(v);}
 }
 if(e.pos!=='verb')continue;
 for(const v of [e.form,e.reading]){verb.add(v);plain.add(v);}
 for(const f of generate(e.form,e.reading,e.cls))for(const v of [f.form,f.reading]){
  if(f.inflection==='plain-past'){past.add(v);tari.add(v+'り');plain.add(v);}
  if(f.inflection==='plain-negative'){negative.add(v);plain.add(v);if(e.cls!=='aru')naiStem.add(v.slice(0,-2));}
  if(f.inflection==='plain-past-negative')plain.add(v);
  if(f.inflection==='polite-nonpast'&&e.cls!=='aru')stem.add(v.slice(0,-2));
 }
}
const literal=(...xs)=>new Set(xs),combine=(...xs)=>new Set(xs.flatMap(x=>[...x]));
const topic=[noun,literal('は','が')],argument=[noun,literal('を','に','へ','で')],cop=literal('です','でした','ですか','だ','だった');
const plainVerb=combine(verb,negative);
const patterns=[];
function add(concept,rule,parts,prefixes=[[]]){for(const prefix of prefixes)patterns.push({conceptId:'g1.'+concept,rule,parts:[...prefix,...parts]});}
const actionPrefixes=[[],argument,topic,[...topic,...argument]];
// I-adjective present predicates do not accept nominal da/datta/deshita.
for(const [predicate,ending] of [[adj,literal('です','ですか')],[na,cop]]){
 add('l10.comparison','comparative-yori-hou',[noun,literal('より'),noun,literal('のほうが','の方が'),predicate,ending]);
 add('l10.comparison','comparative-topic-yori',[noun,literal('は'),noun,literal('より'),predicate,ending]);
 add('l10.superlative-change','superlative',[literal('一番','いちばん'),predicate,ending],[[],[noun,literal('が')],[noun,literal('の中で','のなかで'),noun,literal('が')]]);
}
add('l10.superlative-change','adjective-change',[change,literal('なる','なった','なります','なりました','なりません')],[[],topic]);
add('l10.intention','intention-tsumori',[plainVerb,literal('つもりです','つもりでした','つもりはありません','つもりですか','つもりだ')],actionPrefixes);
add('l11.desire','desire-tai',[stem,literal('たい','たいです','たくない','たくないです','たかった','たかったです','たくなかったです','たいですか')],actionPrefixes);
add('l11.examples','example-tari',[tari,literal('、'),tari,literal('する','します','しました','しません','しますか')],actionPrefixes);
add('l11.examples','example-tari-pair',[tari,tari,literal('する','します','しました','しません','しますか')],actionPrefixes);
add('l11.examples','example-tari-two-arguments',[tari,literal('、'),...argument,tari,literal('する','します','しました','しません','しますか')],actionPrefixes);
add('l11.examples','example-tari-two-arguments-pair',[tari,...argument,tari,literal('する','します','しました','しません','しますか')],actionPrefixes);
add('l11.experience','experience-koto',[past,literal('ことがあります','ことがある','ことがありません','ことがない','ことがありますか')],actionPrefixes);
add('l12.explanation','explanation-plain',[plain,literal('んです','んですか','のです','のですか','んだ')],actionPrefixes);
add('l12.explanation','explanation-nominal',[combine(noun,na),literal('なんです','なんですか','なのです','なのですか','なんだ')],[[],topic]);
add('l12.advice','advice-hou',[combine(past,negative),literal('ほうがいいです','方がいいです','ほうがいい','方がいい')],actionPrefixes);
add('l12.advice','excess-sugi',[combine(stem,new Set([...adj].filter(x=>!['いい','良い','よい'].includes(x)).map(x=>x.slice(0,-1))),na),literal('すぎる','すぎます','すぎました','すぎた','すぎません')],actionPrefixes);
add('l12.obligation','obligation-negative',[naiStem,literal('なければなりません','なければならない','なくてはいけません','なくてはいけない','なくちゃいけない','なくてもいいです','なくてもいい')],actionPrefixes);
const EDITORIAL_PATTERN_CONCEPTS=Object.freeze([...new Set(patterns.map(p=>p.conceptId))].sort());
const whitespace=/[ \t\u3000]/u,MAX=160;
function skip(text,i){while(i<text.length&&whitespace.test(text[i]))i++;return i;}
function accepts(text,parts){
 let positions=new Set([0]);
 for(const forms of parts){
  const next=new Set();
  for(const pos of positions){const i=skip(text,pos);for(const word of forms)if(text.startsWith(word,i))next.add(i+word.length);}
  if(!next.size)return false;positions=next;
 }
 return [...positions].some(i=>skip(text,i)===text.length);
}
// Inputs are already snapshotted bounded source turns. The scanner
// quarantines all quoted/bracketed clauses, including across punctuation.
function editorialPatterns(text){
 const matches=[];
 scanSentences(text,(start,end,blocked)=>{
  if(blocked||end-start>MAX)return;
  const clause=text.slice(start,end);if(!clause.trim())return;
  const found=new Map();
  for(const p of patterns)if(accepts(clause,p.parts))found.set(p.conceptId+'|'+p.rule,p);
  for(const p of found.values())matches.push({conceptId:p.conceptId,rule:p.rule,utf16Start:start,utf16End:end});
 });
 return matches;
}
module.exports={EDITORIAL_PATTERN_CONCEPTS,editorialPatterns};
