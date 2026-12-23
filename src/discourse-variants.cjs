'use strict';
// Compositional but closed editorial templates: only reviewed lexeme/slot
// combinations and surface forms, never an open grammatical rewrite.
const {snapshotPassage}=require('./passage.cjs');
const {analyzeCompoundSyntax,SYNTAX_LIMITS}=require('./compound-syntax.cjs');
const one=new Map(),two=new Map();
const frame=(kind,topic,feature,polarity='affirmative',tense='nonpast',direction=null,register='plain',construction='predicate')=>({kind,topic,feature,polarity,tense,direction,register,construction});
function add(s,f){if(one.has(s))throw Error('Duplicate variant '+s);one.set(s,Object.freeze(f));}
function pair(a,b,f){const key=a+'\0'+b;if(two.has(key))throw Error('Duplicate composite variant');two.set(key,Object.freeze(f));}
const iLex={
 expensive:['高い','たかい'],cheap:['安い','やすい'],large:['大きい','おおきい'],small:['小さい','ちいさい'],
 new:['新しい','あたらしい'],old:['古い','ふるい'],fast:['速い','はやい'],cold:['寒い','さむい'],warm:['暖かい','あたたかい'],
 delicious:['おいしい'],good:['いい']
};
const naLex={convenient:['便利','べんり'],quiet:['静か','しずか'],lively:['にぎやか'],clean:['きれい'],famous:['有名','ゆうめい'],kind:['親切','しんせつ']};
const topics=[
 ['shop',['この店','このみせ'],['expensive','cheap','convenient','famous','lively']],
 ['room',['この部屋','このへや'],['large','small','quiet','clean']],
 ['book',['この本','このほん'],['new','old','expensive','good']],
 ['train',['この電車','このでんしゃ'],['fast','convenient']],
 ['food',['この料理','このりょうり'],['delicious','good']],
 ['person',['田中さん'],['kind','famous']],
 ['today',['今日は'].map(x=>x.slice(0,-1)),['cold','warm']]
];
for(const [topic,surfaces,features] of topics)for(const feature of features)for(const noun of surfaces){
 const isI=Object.hasOwn(iLex,feature);
 for(const word of (isI?iLex:naLex)[feature]){
  const stem=feature==='good'?'よ':word.slice(0,-1);
  const variants=isI?[
   [word,'affirmative','nonpast','plain'],[word+'です','affirmative','nonpast','polite'],
   [stem+'くない','negative','nonpast','plain'],[stem+'くないです','negative','nonpast','polite'],[stem+'くありません','negative','nonpast','polite'],
   [stem+'かった','affirmative','past','plain'],[stem+'かったです','affirmative','past','polite'],
   [stem+'くなかった','negative','past','plain'],[stem+'くなかったです','negative','past','polite'],[stem+'くありませんでした','negative','past','polite']
  ]:[
   [word+'だ','affirmative','nonpast','plain'],[word+'です','affirmative','nonpast','polite'],
   [word+'ではない','negative','nonpast','plain'],[word+'じゃない','negative','nonpast','plain'],[word+'ではありません','negative','nonpast','polite'],[word+'じゃないです','negative','nonpast','polite'],
   [word+'だった','affirmative','past','plain'],[word+'でした','affirmative','past','polite'],
   [word+'ではなかった','negative','past','plain'],[word+'ではありませんでした','negative','past','polite']
  ];
  for(const [ending,polarity,tense,reg] of variants)for(const comma of ['','、'])add(noun+'は'+comma+ending,frame(isI?'i-adjective':'na-adjective',topic,feature,polarity,tense,null,reg,'predicate'));
 }
}
const objects=[['tea',['お茶','おちゃ']],['coffee',['コーヒー']],['music',['音楽','おんがく']],['cat',['猫','ねこ']],['film',['映画','えいが']],['sushi',['すし','寿司']]];
for(const [topic,words] of objects)for(const word of words)for(const subject of ['私は','わたしは'])for(const [ending,p,r] of [
 ['好きだ','affirmative','plain'],['好きです','affirmative','polite'],['好きではない','negative','plain'],['好きじゃない','negative','plain'],['好きではありません','negative','polite'],['好きじゃないです','negative','polite'],
 ['すきです','affirmative','polite'],['すきじゃないです','negative','polite']
])add(subject+word+'が'+ending,frame('preference','speaker',topic,p,'nonpast',null,r,'explicit-preference'));
const comparative=[
 ['transport','バス','電車','fast','速い',''],
 ['seasons','冬','春','warm','暖かい',''],
 ['price','この本','その本','expensive','高い',''],
 ['drinks','水','お茶','liked','好き','私は'],
 ['landscape','海','山','liked','好き','私は']
];
for(const [topic,a,b,feature,adj,subject] of comparative)for(const [low,high,direction] of [[a,b,'b'],[b,a,'a']]){
 for(const [ending,reg] of [[adj+(subject?'だ':''),'plain'],[adj+'です','polite']])for(const [surface,construction] of [
 [subject+low+'より'+high+'のほうが'+ending,'comparison-standard-first'],
 [subject+high+'のほうが'+low+'より'+ending,'comparison-focus-first']
 ])add(surface,frame('comparison',topic,feature,'affirmative','nonpast',direction,reg,construction));
}
// Compact and two-sentence forms preserve a reviewed relation, not inferred
// causality, temporal fact or exact pragmatic equivalence.
for(const [topic,feature,leftPlain,leftPolite,right,marker,connectors] of [
 ['rain-home','reason','雨が降っている','雨が降っています','家にいます','だから',['から','ので']],
 ['cold-window','reason','寒い','寒いです','窓を閉めます','だから',['から','ので']],
 ['shop-price','contrast','この店は高い','この店は高いです','この店は便利です','でも',['けれど','けれども']],
 ['station-ticket','sequence','駅に着いた','駅に着きました','切符を買いました','それから',['後で']]
]){
 for(const c of connectors)for(const comma of ['','、'])add(leftPlain+c+comma+right,frame('discourse-relation',topic,feature,'affirmative',feature==='sequence'?'past':'nonpast',null,'mixed','compound'));
 pair(leftPolite,marker+'、'+right,frame('discourse-relation',topic,feature,'affirmative',feature==='sequence'?'past':'nonpast',null,'polite','two-sentence'));
}
const limitations=[
 'Finite reviewed templates and lexeme combinations; matching frames describe explicit surface content, never open-ended paraphrase, actual truth, real-world identity, causation or register equivalence.',
 'Comparisons link the nearest matching frame in an uninterrupted same-speaker reviewed block, at most three preceding units; skipped turns and missing cross-turn stops break comparisons. Matching topics do not resolve demonstrative referents.',
 'Unknown, quoted, marked-question or inconsistent punctuation units abstain. No automatic translation, practice handoff, learning credit or mastery.'
];
function analyzeDiscourseVariants(raw){
 const source=snapshotPassage(raw),syntax=analyzeCompoundSyntax(source),sentences=[];
 const marks=text=>/^[ \t\u3000\r\n。！？!?]*/u.exec(text)[0].replace(/[ \t\u3000\r\n]/gu,'');
 for(const t of syntax.turns){const text=source.turns[t.turnIndex].text;
  for(const [si,s] of t.sentences.entries()){
   const start=s.span.utf16Start,end=s.span.utf16End,terminal=marks(text.slice(end));
   const prefix=text.slice(si?t.sentences[si-1].span.utf16End:0,start).replace(/[ \t\u3000\r\n]/gu,'');
   const validPrefix=si?/^[。！？!?]$/u.test(prefix):prefix==='';
   sentences.push({turnIndex:t.turnIndex,sentenceIndex:si,span:s.span,speaker:source.turns[t.turnIndex].speaker,
    surface:text.slice(s.span.utf16Start,end),terminal,blocked:!validPrefix||s.status==='quarantined'||!['','。'].includes(terminal)});
  }
 }
 const ref=s=>({turnIndex:s.turnIndex,sentenceIndex:s.sentenceIndex,span:s.span}),units=[],comparisons=[],previous=new Map();
 let lastSpeaker=null,lastSentence=null;
 for(let i=0;i<sentences.length;i++){
  const a=sentences[i],b=sentences[i+1];let f=a.blocked?null:one.get(a.surface),refs=[ref(a)];
  if(!a.blocked&&b&&!b.blocked&&a.speaker===b.speaker&&a.terminal==='。'&&b.turnIndex-a.turnIndex<=1){
   const composite=two.get(a.surface+'\0'+b.surface);if(composite){f=composite;refs.push(ref(b));i++;}
  }
  if(a.speaker!==lastSpeaker||!f||lastSentence&&(a.turnIndex-lastSentence.turnIndex>1||a.turnIndex!==lastSentence.turnIndex&&lastSentence.terminal!=='。'))previous.clear();
  lastSpeaker=a.speaker;lastSentence=refs.length===2?b:a;
  const index=units.length;
  units.push({refs,status:f?'reviewed':a.blocked?'quarantined':'unrecognized',frame:f?{...f}:null});
  if(!f)continue;
  const key=[f.kind,f.topic,f.feature].join('|'),prior=previous.get(key);
  if(prior!==undefined&&index-prior<=3){
   const old=units[prior].frame,differences=['polarity','tense','direction'].filter(k=>old[k]!==f[k]),formChanges=['register','construction'].filter(k=>old[k]!==f[k]);
   comparisons.push({from:prior,to:index,status:differences.length===0?'same-reviewed-content':differences.length===1?({polarity:'polarity-change',tense:'tense-change',direction:'reversed-direction'})[differences[0]]:'multiple-differences',differences,formChanges});
  }
  previous.set(key,index);
 }
 const result={schemaVersion:'1.0.0',kind:'editorial-discourse-variants-review',units,comparisons,limitations:[...limitations]};
 if(Buffer.byteLength(JSON.stringify(result),'utf8')+1>SYNTAX_LIMITS.outputBytes)throw new RangeError('Variant output budget exceeded');
 return result;
}
module.exports={analyzeDiscourseVariants,variantInventory:()=>({single:[...one].map(([surface,f])=>({surface,frame:{...f}})),composite:[...two].map(([key,f])=>({surfaces:key.split('\0'),frame:{...f}}))})};
