'use strict';
// Reviewed whole-sentence structures, not a productive parser. A particle
// alone is never evidence of a relation. Exact UTF-16/code-point partitions.
const {snapshotPassage}=require('./passage.cjs'),{scanSentences}=require('./grammar.cjs');
const SYNTAX_LIMITS=Object.freeze({sentences:128,perTurn:64,sentenceUtf16:192,outputBytes:524288});
const inventory=new Map();
const add=(relation,left,marker,right,kind='subordination',comma=true)=>{
 for(const separator of comma?['','、']:['']){
  const surface=left+marker+separator+right;
  if(inventory.has(surface))throw Error('Duplicate syntax example');
  inventory.set(surface,Object.freeze({surface,kind,relation,left,marker,separator,right}));
 }
};
for(const [left,marker,right] of [
 ['雨が降っている','から','家にいます'],['あめがふっている','から','いえにいます'],
 ['時間がない','から','急ぎます'],['寒い','から','窓を閉めます'],
 ['忙しい','ので','明日行きます'],['いそがしい','ので','あしたいきます'],
 ['雨が降っている','ので','出かけません'],['静か','なので','ここで勉強します'],
 ['学生','なので','お金がありません']
])add('reason',left,marker,right);
for(const [left,marker,right] of [
 ['雨が降っ','たら','家にいます'],['あめがふっ','たら','いえにいます'],
 ['時間があっ','たら','本を読みます'],['駅に着い','たら','電話します'],
 ['春になる','と','花が咲きます'],['このボタンを押す','と','ドアが開きます']
])add('condition',left,marker,right);
for(const [left,marker,right] of [
 ['高いです','が','買います'],['たかいです','が','かいます'],
 ['忙しい','けれども','勉強します'],['寒い','けれど','散歩します'],
 ['おいしいです','が','少し高いです']
])add('contrast',left,marker,right,'coordination');
for(const [left,marker,right] of [
 ['音楽を聞き','ながら','勉強します'],['おんがくをきき','ながら','べんきょうします'],
 ['歩き','ながら','話します'],['テレビを見','ながら','ご飯を食べます']
])add('simultaneous',left,marker,right);
for(const [relation,left,marker,right] of [
 ['before','寝る','前に','歯を磨きます'],['before','ねる','まえに','はをみがきます'],
 ['before','学校に行く','前に','朝ご飯を食べます'],
 ['after','ご飯を食べた','後で','勉強します'],['after','ごはんをたべた','あとで','べんきょうします'],
 ['after','宿題をした','後で','テレビを見ます']
])add(relation,left,marker,right);
for(const [left,marker,right] of [
 ['朝ご飯を食べ','て','学校に行きます'],['あさごはんをたべ','て','がっこうにいきます'],
 ['本を読ん','で','寝ます'],['駅に行っ','て','切符を買います']
])add('sequence',left,marker,right,'coordination');
for(const [left,right] of [
 ['昨日買った','本を読みます'],['きのうかった','ほんをよみます'],
 ['日本語を勉強している','学生です'],['にほんごをべんきょうしている','がくせいです'],
 ['駅の近くに住んでいる','友達に会います'],['母が作った','料理を食べます']
])add('noun-modification',left,'',right,'relative',false);
// Distinguish temporal てから from reason から without splitting a
// homographic particle anywhere in the input. Additional exact examples.
for(const [relation,left,marker,right,kind] of [
 ['after','手を洗っ','てから','ご飯を食べます','subordination'],
 ['after','てをあらっ','てから','ごはんをたべます','subordination'],
 ['after','宿題をし','てから','遊びます','subordination'],
 ['reason','電車が遅れた','ので','遅刻しました','subordination'],
 ['condition','安かっ','たら','買います','subordination'],
 ['condition','右に曲がる','と','駅があります','subordination'],
 ['contrast','小さいです','が','便利です','coordination'],
 ['simultaneous','コーヒーを飲み','ながら','本を読みます','subordination'],
 ['before','出かける','前に','電話します','subordination']
])add(relation,left,marker,right,kind);
for(const [left,right] of [
 ['私が撮った','写真を見ます'],['わたしがとった','しゃしんをみます'],
 ['明日来る','人は田中さんです'],['日本で働いている','友達がいます']
])add('noun-modification',left,'',right,'relative',false);
const limitations=[
 'Only exact authored whole sentences and local spans; no general dependency tree, grammaticality verdict, translation or inferred subject.',
 'Segments are surface regions, including bound verb stems and markers; relative examples identify the modifier and following noun phrase/predicate, not a complete matrix tree.',
 'Unreviewed, mixed, quoted and long structures are not interpreted. No learning handoff, automatic credit or legacy API changes.'
];
function analyzeCompoundSyntax(raw){
 const source=snapshotPassage(raw),offsets=[];let pos=0,total=0;
 for(const t of source.turns){offsets.push(pos);pos+=t.text.length+1;}
 const blocked=[];scanSentences(source.turns.map(t=>t.text).join('\n'),(a,b,q)=>{if(q&&b>a)blocked.push([a,b]);});
 const turns=source.turns.map(({text},ti)=>{
  const cp=new Uint32Array(text.length+1);let at=0,n=0;for(const ch of text){cp[at]=n;at+=ch.length;cp[at]=++n;}
  const span=(a,b)=>({utf16Start:a,utf16End:b,codePointStart:cp[a],codePointEnd:cp[b]});
  const sentences=[],softEdges=new Set();
  // A line break without terminal punctuation is not a trusted clause
  // boundary. Quarantine both adjacent fragments, not just the suffix.
  for(const m of text.matchAll(/[ \t\u3000\r\n]+/gu)){
   const a=m.index,b=a+m[0].length;
   if(a>0&&b<text.length&&/[\r\n]/u.test(m[0])&&!/[。！？!?]/u.test(text[a-1])&&!/[。！？!?]/u.test(text[b])){softEdges.add(a);softEdges.add(b);}
  }
  scanSentences(text,(start,end,inside)=>{
   while(start<end&&/[ \t\u3000]/u.test(text[start]))start++;
   while(end>start&&/[ \t\u3000]/u.test(text[end-1]))end--;
   if(start===end)return;
   if(++total>SYNTAX_LIMITS.sentences||sentences.length>=SYNTAX_LIMITS.perTurn)throw new RangeError('Syntax sentence budget exceeded');
   const outer=span(start,end),quarantine=inside||softEdges.has(start)||softEdges.has(end)||end-start>SYNTAX_LIMITS.sentenceUtf16||blocked.some(([a,b])=>a<offsets[ti]+end&&b>offsets[ti]+start);
   const entry=quarantine?null:inventory.get(text.slice(start,end));
   if(!entry){sentences.push({span:outer,status:quarantine?'quarantined':'unrecognized',structure:null});return;}
   const a=start+entry.left.length,b=a+entry.marker.length,c=b+entry.separator.length;
   sentences.push({span:outer,status:'matched',structure:{kind:entry.kind,relation:entry.relation,left:span(start,a),marker:a===b?null:span(a,b),separator:b===c?null:span(b,c),right:span(c,end)}});
  });
  return {turnIndex:ti,sentences};
 });
 const result={schemaVersion:'1.0.0',kind:'editorial-compound-syntax-review',turns,limitations:[...limitations]};
 if(Buffer.byteLength(JSON.stringify(result),'utf8')+1>SYNTAX_LIMITS.outputBytes)throw new RangeError('Syntax output budget exceeded');
 return result;
}
module.exports={SYNTAX_LIMITS,analyzeCompoundSyntax,syntaxInventory:()=>[...inventory.values()].map(x=>({...x}))};
