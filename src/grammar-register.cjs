'use strict';
// Exact authored whole-clause contrasts; no productive inflection, free
// rewriting, social inference, or modification of legacy grammar APIs.
const {snapshotPassage}=require('./passage.cjs'),{scanSentences}=require('./grammar.cjs');
const REGISTER_LIMITS=Object.freeze({sentences:128,perTurn:64,sentenceUtf16:160,outputBytes:524288});
const inventory=new Map();
const f=(surface,register,variant='standard')=>({surface,register,variant});
function group(construction,tense,polarity,forms,questionOnly=false){
 for(const form of forms){
  const entry={construction,tense,polarity,form,questionOnly,alternatives:forms.filter(x=>x.surface!==form.surface)};
  if(inventory.has(form.surface))throw Error('Duplicate register form: '+form.surface);
  inventory.set(form.surface,Object.freeze(entry));
 }
}
for(const stem of ['学生','がくせい','先生','せんせい','静か','しずか']){
 const c=['静か','しずか'].includes(stem)?'na-adjective':'nominal';
 for(const [tense,polarity,forms] of [
  ['nonpast','affirmative',[f('だ','plain'),f('です','polite')]],
  ['past','affirmative',[f('だった','plain'),f('でした','polite')]],
  ['nonpast','negative',[f('ではない','plain'),f('じゃない','plain','contracted'),f('ではありません','polite'),f('じゃありません','polite','contracted'),f('ではないです','polite'),f('じゃないです','polite','contracted')]],
  ['past','negative',[f('ではなかった','plain'),f('じゃなかった','plain','contracted'),f('ではありませんでした','polite'),f('じゃありませんでした','polite','contracted'),f('ではなかったです','polite'),f('じゃなかったです','polite','contracted')]]
 ])group(c,tense,polarity,forms.map(x=>({...x,surface:stem+x.surface})));
}
for(const stem of ['寒','さむ','高','たか','おいし']){
 for(const [tense,polarity,p,q] of [
  ['nonpast','affirmative','い','いです'],
  ['past','affirmative','かった','かったです'],
  ['nonpast','negative','くない','くないです'],
  ['past','negative','くなかった','くなかったです']
 ])group('i-adjective',tense,polarity,[f(stem+p,'plain'),f(stem+q,'polite'),...(polarity==='negative'?[f(stem+(tense==='past'?'くありませんでした':'くありません'),'polite')]:[])]);
}
for(const [prefix,forms] of [
 ['本を',['読む','読みます','読んだ','読みました','読まない','読みません','読まなかった','読みませんでした']],
 ['ほんを',['よむ','よみます','よんだ','よみました','よまない','よみません','よまなかった','よみませんでした']],
 ['水を',['飲む','飲みます','飲んだ','飲みました','飲まない','飲みません','飲まなかった','飲みませんでした']],
 ['みずを',['のむ','のみます','のんだ','のみました','のまない','のみません','のまなかった','のみませんでした']],
 ['学校に',['行く','行きます','行った','行きました','行かない','行きません','行かなかった','行きませんでした']],
 ['がっこうに',['いく','いきます','いった','いきました','いかない','いきません','いかなかった','いきませんでした']]
 ])for(const [i,t,p] of [[0,'nonpast','affirmative'],[2,'past','affirmative'],[4,'nonpast','negative'],[6,'past','negative']])group('verb',t,p,[f(prefix+forms[i],'plain'),f(prefix+forms[i+1],'polite')]);
for(const stem of ['本を読んで','ほんをよんで','水を飲んで','みずをのんで']){
 for(const [t,p,a,b] of [['nonpast','affirmative','いる','います'],['past','affirmative','いた','いました'],['nonpast','negative','いない','いません'],['past','negative','いなかった','いませんでした']])group('te-iru',t,p,[f(stem+a,'plain'),f(stem+b,'polite')]);
 group('request','unspecified','affirmative',[f(stem+'ください','polite')]);
}
for(const [surface,register,construction] of [
 ['先生がいらっしゃいます','honorific-form','honorific'],['せんせいがいらっしゃいます','honorific-form','honorific'],
 ['私が参ります','humble-form','humble'],['わたしがまいります','humble-form','humble'],
 ['先生がお帰りになります','honorific-form','honorific'],['せんせいがおかえりになります','honorific-form','honorific']
 ])group(construction,'nonpast','affirmative',[f(surface,register)]);
// The interrogative nominal drops だ; do not generate *学生だか.
for(const surface of ['学生か','がくせいか','先生か','せんせいか'])group('nominal','nonpast','affirmative',[f(surface,'plain')],true);
for(const surface of ['駅はどこですか','えきはどこですか','ここはどこですか','これは何ですか','これはなんですか','お名前は何ですか','おなまえはなんですか','お名前は何でしょうか','おなまえはなんでしょうか'])group('question','nonpast','affirmative',[f(surface,'polite')],true);
const limitations=[
 'Exact authored whole-clause forms only; no general register, grammaticality, translation or social-appropriateness verdict.',
 'Alternatives preserve the reviewed construction, tense and polarity, but are not interchangeable in every social context. Requests, honorific/humble forms and marked questions have no proposed rewrite.',
 'Only local source spans and authored alternative phrases are returned. Quotes, long clauses and unsupported constructions are not interpreted; no learning handoff or credit.'
];
const spaces=/[ \t\u3000]/u,marks=/[ \t\u3000\r\n。！？!?]/u;
function analyzeGrammarRegister(raw){
 const source=snapshotPassage(raw),offsets=[];let pos=0,total=0;
 for(const t of source.turns){offsets.push(pos);pos+=t.text.length+1;}
 const blocked=[];scanSentences(source.turns.map(t=>t.text).join('\n'),(a,b,q)=>{if(q&&b>a)blocked.push([a,b]);});
 const turns=source.turns.map((turn,ti)=>{
  const sentences=[],text=turn.text,cp=new Uint32Array(text.length+1);let at=0,n=0;for(const ch of text){cp[at]=n;at+=ch.length;cp[at]=++n;}
  scanSentences(text,(start,end,inside)=>{
   while(start<end&&spaces.test(text[start]))start++;while(end>start&&spaces.test(text[end-1]))end--;
   if(start===end)return;
   if(++total>REGISTER_LIMITS.sentences||sentences.length>=REGISTER_LIMITS.perTurn)throw new RangeError('Register sentence budget exceeded');
   const span={utf16Start:start,utf16End:end,codePointStart:cp[start],codePointEnd:cp[end]};
   const quarantine=inside||end-start>REGISTER_LIMITS.sentenceUtf16||blocked.some(([a,b])=>a<offsets[ti]+end&&b>offsets[ti]+start);
   if(quarantine){sentences.push({span,status:'quarantined',form:null,alternatives:[]});return;}
   const surface=text.slice(start,end);let entry=inventory.get(surface),question=entry?.questionOnly===true;
   if(!entry&&surface.endsWith('か')){const q=inventory.get(surface.slice(0,-1));if(q&&!q.questionOnly&&['polite','honorific-form','humble-form'].includes(q.form.register)&&q.construction!=='request'){entry=q;question=true;}}
   for(let p=end;p<text.length&&marks.test(text[p]);p++)if(text[p]==='?'||text[p]==='？')question=true;
   if(!entry){sentences.push({span,status:'unrecognized',form:null,alternatives:[]});return;}
   const {construction,tense,polarity,form,alternatives}=entry;
   sentences.push({span,status:'matched',form:{construction,tense,polarity,register:form.register,variant:form.variant,questionMarked:question},alternatives:question?[]:alternatives.map(x=>({...x}))});
  });
  return {turnIndex:ti,sentences};
 });
 const result={schemaVersion:'1.0.0',kind:'editorial-grammar-register-review',turns,limitations:[...limitations]};
 if(Buffer.byteLength(JSON.stringify(result),'utf8')+1>REGISTER_LIMITS.outputBytes)throw new RangeError('Register output budget exceeded');
 return result;
}
module.exports={REGISTER_LIMITS,analyzeGrammarRegister,registerInventory:()=>[...inventory.values()].map(e=>({...e,form:{...e.form},alternatives:e.alternatives.map(x=>({...x}))}))};
