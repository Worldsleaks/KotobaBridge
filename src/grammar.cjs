'use strict';
// Conservative whole-clause templates, deliberately not a Japanese parser.
// Every open slot is grounded in an unambiguous exact authored rich match.
const GRAMMAR_SCHEMA_VERSION='1.0.0',GRAMMAR_V2_SCHEMA_VERSION='2.0.0',GRAMMAR_MAX_UTF16=4000;
const ids=xs=>new Set(xs.split(' ').map(x=>'kb.lex.'+x));
const places=ids('gakkou eki byouin kouen toshokan ie mise daigaku');
const motion=ids('iku kuru kaeru-return');
const transitive=ids('yomu kaku kiku kau miru nomu taberu');
const demonstrative=ids('kore sore are');
const locations=ids('koko soko asoko doko');
const animate=ids('inu neko tomodachi gakusei sensei isha nihonjin');
const inanimate=ids('tsukue hon mizu kuruma tokei jitensha denwa');
const nominal=c=>c.inflection==='dictionary'&&(c.posTags.includes('noun')||c.posTags.includes('pronoun')||demonstrative.has(c.id));
const noun=c=>c.inflection==='dictionary'&&c.posTags.includes('noun');
const polite=c=>['polite-nonpast','polite-negative','polite-past','polite-past-negative'].includes(c.inflection);
const slot=(role,accept)=>({role,accept});
const literal=(role,...forms)=>({role,forms});
const topic=slot('topic-nominal',c=>nominal(c)||(locations.has(c.id)&&c.id!=='kb.lex.doko'&&c.inflection==='dictionary')),nounSlot=slot('noun',noun),
  topicParticle=literal('topic-particle','は','も'),
  place=slot('place',c=>noun(c)&&places.has(c.id)),
  moving=slot('motion-verb',c=>polite(c)&&motion.has(c.id)),
  action=slot('transitive-verb',c=>polite(c)&&transitive.has(c.id)),
  object=slot('object-nominal',noun),
  copula=literal('copula','です','じゃないです','ではないです','じゃありません','ではありません','でした','じゃなかったです','ではなかったです','じゃありませんでした','ではありませんでした'),
  question=literal('question-particle','か');
const templates=[
 ['identity',[topic,topicParticle,slot('predicate-noun',noun),copula]],
 ['identity',[slot('predicate-noun',noun),copula]],
 ['location-identification',[topic,topicParticle,slot('location-word',c=>locations.has(c.id)&&c.id!=='kb.lex.doko'),literal('copula','です')]],
 ['location-question',[topic,topicParticle,slot('location-word',c=>c.id==='kb.lex.doko'),literal('copula','です'),question]],
 ['nominal-link',[topic,topicParticle,slot('modifier-nominal',nominal),literal('noun-link-particle','の'),nounSlot,copula]],
 ['nominal-link',[slot('modifier-nominal',nominal),literal('noun-link-particle','の'),nounSlot,copula]],
 ['i-adjective-noun',[topic,topicParticle,slot('i-adjective',c=>c.inflection==='dictionary'&&c.posTags.includes('i-adjective')),nounSlot,copula]],
 ['na-adjective-noun',[topic,topicParticle,slot('na-adjective',c=>c.inflection==='dictionary'&&c.posTags.includes('na-adjective')),literal('adnominal-na','な'),nounSlot,copula]],
 ['destination',[place,literal('destination-particle','に','へ'),moving]],
 ['destination',[topic,topicParticle,place,literal('destination-particle','に','へ'),moving]],
 ['direct-object',[object,literal('object-particle','を'),action]],
 ['direct-object',[topic,topicParticle,object,literal('object-particle','を'),action]],
 ['action-location',[place,literal('action-location-particle','で'),object,literal('object-particle','を'),action]],
 ['action-location',[topic,topicParticle,place,literal('action-location-particle','で'),object,literal('object-particle','を'),action]],
 ['existence-animate',[place,literal('existence-location-particle','に'),slot('existing-nominal',c=>noun(c)&&animate.has(c.id)),literal('existence-subject-particle','が'),literal('existence-verb','います','いません','いました','いませんでした')]],
 ['existence-inanimate',[place,literal('existence-location-particle','に'),slot('existing-nominal',c=>noun(c)&&inanimate.has(c.id)),literal('existence-subject-particle','が'),literal('existence-verb','あります','ありません','ありました','ありませんでした')]]
];
// Explicit question marker is optional for frames except the wh-question,
// which requires it. Literal particle roles are interpreted only in a
// complete supported template, never from a lone surface or substring.
const patterns=templates.flatMap(([id,parts])=>id==='location-question'?[[id,parts]]:[[id,parts],[id,[...parts,question]]]);
// Opt-in v2: the old method and its closed schema remain frozen. Whole
// surfaces are still exact authored matches, never substrings or inferred
// conjugations. The te-iru frame describes form, not aspect/meaning.
const iPredicate=slot('i-adjective-predicate',c=>c.posTags.includes('i-adjective')&&
 ['dictionary','plain-negative','plain-past','plain-past-negative'].includes(c.inflection));
const naPredicate=slot('na-adjective-predicate',c=>c.posTags.includes('na-adjective')&&c.inflection==='dictionary');
const teActions=ids('yomu kaku kiku kau miru nomu taberu hanasu benkyou-suru matsu yasumu aruku hashiru');
const teAction=slot('te-verb',c=>c.inflection==='te'&&transitive.has(c.id));
const teBare=slot('te-verb',c=>c.inflection==='te'&&(teActions.has(c.id)||motion.has(c.id)));
const teAt=slot('te-verb',c=>c.inflection==='te'&&teActions.has(c.id));
const teMotion=slot('te-verb',c=>c.inflection==='te'&&motion.has(c.id));
const actionPlace=slot('place',c=>c.inflection==='dictionary'&&(places.has(c.id)||locations.has(c.id)&&c.id!=='kb.lex.doko'));
const de=literal('action-location-particle','で'),wo=literal('object-particle','を');
const requestStem=[[teBare],[object,wo,teAction],[actionPlace,de,teAt],[actionPlace,de,object,wo,teAction],
 [place,literal('destination-particle','に','へ'),teMotion]];
const aspectStem=requestStem; // Includes reviewed destination + motion te form, without claiming aspect.
const nowWord=slot('time-word',c=>c.id==='kb.lex.ima'&&c.inflection==='dictionary');
const v2Templates=[
 ['i-adjective-predicate',[topic,topicParticle,iPredicate,literal('polite-ending','です')],true],
 ['i-adjective-predicate',[iPredicate,literal('polite-ending','です')],true],
 ['na-adjective-predicate',[topic,topicParticle,naPredicate,copula],true],
 ['na-adjective-predicate',[naPredicate,copula],true],
 ...requestStem.flatMap(parts=>[
  ['te-request',[...parts,literal('request-ending','ください')],false],
  ['te-permission',[...parts,literal('permission-ending','もいいです')],true],
  ['te-permission',[topic,topicParticle,...parts,literal('permission-ending','もいいです')],true],
  ['te-prohibition',[...parts,literal('prohibition-ending','はいけません')],true],
  ['te-prohibition',[topic,topicParticle,...parts,literal('prohibition-ending','はいけません')],true]
 ]),
 ...aspectStem.flatMap(parts=>{
  const ending=literal('te-iru-ending','います','いません','いました','いませんでした');
  return [[...parts,ending],[nowWord,...parts,ending],[topic,topicParticle,...parts,ending],
    [topic,topicParticle,nowWord,...parts,ending]].map(p=>['te-iru',p,true]);
 })
];
const teSuffixes=['いませんでした','いません','いました','います','ください','もいいです','はいけません'];
const v2Patterns=[...patterns,...v2Templates.flatMap(([id,parts,questionAllowed])=>questionAllowed?[[id,parts],[id,[...parts,question]]]:[[id,parts]])];

// Shared exact scope scanner: the dialogue layer must not reinterpret a
// sentence that the original grammar scanner has quarantined as quoted.
function scanSentences(text,emit){
   // A punctuation/newline inside a quote or bracket does not establish a
   // safe independent clause. Carry scope across all boundaries, even when
   // the opening and closing delimiters are in other sentences.
   const pairs=new Map([['「','」'],['『','』'],['｢','｣'],['“','”'],['‘','’'],['〝','〞'],
     ['«','»'],['‹','›'],['（','）'],['(',')'],['【','】'],['〔','〕'],['〈','〉'],['《','》'],
     ['〖','〗'],['〘','〙'],['〚','〛'],['[',']'],['［','］'],['{','}'],['｛','｝'],['＜','＞'],['｟','｠']]);
   const closers=new Set(pairs.values()),symmetric=new Set(['"',"'",'＂','＇']),scope=[];
   let start=0,blocked=false,backslashes=0;
   for(let i=0;i<text.length;i++){
     // 〟 is an alternative closing double-prime mark. Interpret only
     // delimiter identity; never normalize source text or role offsets.
     const ch=text[i]==='〟'?'〞':text[i],escaped=backslashes%2===1;
     backslashes=ch==='\\'?backslashes+1:0;
     if(symmetric.has(ch)){
       blocked=true;
       // An escaped symmetric quote within a quoted/bracketed fragment
       // cannot close (or open) that fragment. Odd/even runs are distinct.
       if(!(escaped&&scope.length)){
         if(scope.at(-1)===ch)scope.pop();else scope.push(ch);
       }
     }
     else if(pairs.has(ch)){blocked=true;scope.push(pairs.get(ch));}
     else if(closers.has(ch)){blocked=true;if(scope.at(-1)===ch)scope.pop();}
     if(scope.length)blocked=true;
     if('。！？!?\r\n'.includes(ch)){
       emit(start,i,blocked);start=i+1;blocked=scope.length>0;
     }
   }
   emit(start,text.length,blocked);
}
const dependentPatterns=requestStem.flatMap(parts=>[['te-dependent',parts],['te-dependent',[topic,topicParticle,...parts]]]);
function createGrammarAPI(analyzeRich,version,wellFormed){
 function analyze(text,extended,dependent=false){
   if(typeof text!=='string'||text.length>GRAMMAR_MAX_UTF16||!wellFormed(text))throw new TypeError('Expected bounded well-formed Japanese text');
   const a=analyzeRich(text),starts=new Map(),cp=new Uint32Array(text.length+1);
   let pos=0,point=0;for(const ch of text){cp[pos]=point;pos+=ch.length;cp[pos]=++point;}
   const span=(start,end)=>({utf16Start:start,utf16End:end,codePointStart:cp[start],codePointEnd:cp[end]});
   function indexMatches(analysis,offset=0,allowIiAliases=false){
     const result=new Map();
     for(const m of analysis.matches){
       if(!m.candidates.length)continue;
       const c=m.candidates[0];if(!c.sourceId.startsWith('authored:'))continue;
       // いい and 良い (よい) generate the same kana inflections. In the
       // opt-in i-adjective predicate only, aliases of this one reviewed
       // irregular adjective have identical form, sense and grammar.
       // Do not collapse different senses or change rich candidate results.
       if(m.candidates.length!==1&&!(allowIiAliases&&c.id==='kb.lex.ii'&&
          c.conjugationClass==='ii'&&['plain-negative','plain-past','plain-past-negative'].includes(c.inflection)&&
          m.candidates.every(x=>x.id===c.id&&x.sourceId===c.sourceId&&x.inflection===c.inflection&&
            x.conjugationClass===c.conjugationClass&&x.surfaceReading===c.surfaceReading&&
            x.posTags.length===1&&x.posTags[0]==='i-adjective'&&JSON.stringify(x.glosses)===JSON.stringify(c.glosses))))continue;
       const begin=offset+m.span.utf16Start,list=result.get(begin)??[];
       list.push({end:offset+m.span.utf16End,c});result.set(begin,list);
     }
     return result;
   }
   for(const [key,value] of indexMatches(a))starts.set(key,value);
   const iStarts=extended?indexMatches(a,0,true):starts;
   const sentences=[];
   // Only sentence boundaries; quotations, comma clauses, emoji, unknown
   // slot words and unexplained trailing text cannot be silently skipped.
   const white=/[ \t\u3000]/u,trim=(i,end)=>{while(i<end&&white.test(text[i]))i++;return i;};
   function clause(start,end,blocked){
     start=trim(start,end);while(end>start&&white.test(text[end-1]))end--;
     if(start===end)return;
     // Bound pathological ambiguous/path search and exceptionally long clauses.
     if(blocked||end-start>160){sentences.push({span:span(start,end),status:'unrecognized',frame:null});return;}
     // The general lexical view intentionally does not split all fused
     // auxiliaries. For a v2 te frame only, an explicit fixed clause-final
     // ending establishes a bounded lexical prefix. Analyze that prefix
     // once, with exact original source offsets and candidate ambiguity.
     // No arbitrary substrings or changes to v1 / the normal rich view.
     let teStarts=null;
     if(extended){
       let before=end;
       if(text[before-1]==='か'){before--;while(before>start&&white.test(text[before-1]))before--;}
       const suffix=teSuffixes.find(f=>before-start>f.length&&text.slice(before-f.length,before)===f);
       if(suffix)teStarts=indexMatches(analyzeRich(text.slice(start,before-suffix.length)),start);
     }
     const found=new Map();let visited=0,exhausted=false;
     for(const [id,parts] of (dependent?dependentPatterns:extended?v2Patterns:patterns)){
       const lexical=id==='te-dependent'?starts:id.startsWith('te-')?teStarts:id==='i-adjective-predicate'?iStarts:starts;if(!lexical)continue;
       function walk(n,i,roles){
         if(exhausted||++visited>4096){exhausted=true;return;}
         if(n===parts.length){
           if(i===end){const frame={id,roles};found.set(JSON.stringify(frame),frame);}return;
         }
         i=trim(i,end);const p=parts[n];const choices=p.forms?p.forms.filter(f=>text.startsWith(f,i)).map(f=>i+f.length):
           (lexical.get(i)??[]).filter(m=>p.accept(m.c)).map(m=>m.end);
         for(const stop of new Set(choices))if(!exhausted&&stop<=end&&stop>i)walk(n+1,stop,[...roles,{role:p.role==='topic-particle'&&text.slice(i,stop)==='も'?'additive-particle':p.role,surface:text.slice(i,stop),span:span(i,stop)}]);
       }
       walk(0,start,[]);
       if(exhausted)break;
     }
     const single=!exhausted&&found.size===1;
     sentences.push({span:span(start,end),status:single?'matched':found.size>1||exhausted?'ambiguous':'unrecognized',frame:single?[...found.values()][0]:null});
   }
   scanSentences(text,clause);
   return {schemaVersion:extended?GRAMMAR_V2_SCHEMA_VERSION:GRAMMAR_SCHEMA_VERSION,engineVersion:version,sourceText:text,sentences,
     limitations:['Conservative complete-clause templates using exact authored lexical slots; not a full syntactic or semantic parse.',
       'Unrecognized or ambiguous clauses do not imply incorrect Japanese or learner difficulty.',
       'Local spans only; no curriculum mapping changes, context handoff, learning credit or storage.']};
 }
 return {GRAMMAR_SCHEMA_VERSION,GRAMMAR_V2_SCHEMA_VERSION,GRAMMAR_MAX_UTF16,analyzeGrammar:text=>analyze(text,false),analyzeGrammarV2:text=>analyze(text,true),analyzeDependent:text=>analyze(text,true,true)};
}
module.exports={createGrammarAPI,scanSentences};
