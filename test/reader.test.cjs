'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawnSync}=require('node:child_process');
const kb=require('../src/bridge.cjs');
const cli=(...args)=>spawnSync(process.execPath,[path.join(__dirname,'../cli.cjs'),...args],{encoding:'utf8'});
function validate(text,r){
 assert.equal(r.course.analysis.base.sourceText,text);assert.equal(r.segments.map(s=>s.surface).join(''),text);
 let u=0,c=0;
 for(const s of r.segments){
  assert.ok(s.surface.length);assert.equal(s.span.utf16Start,u);assert.equal(s.span.codePointStart,c);
  u+=s.surface.length;c+=[...s.surface].length;
  assert.equal(s.span.utf16End,u);assert.equal(s.span.codePointEnd,c);
  assert.equal(text.slice(s.span.utf16Start,s.span.utf16End),s.surface);
  if(s.annotation){const m=r.course.analysis.matches[s.annotation.matchIndex];assert.deepEqual(m.span,s.span);assert.equal(m.surface,s.surface);assert.ok(m.candidates[s.annotation.candidateIndex]);
   if(s.annotation.reading!==null)assert.equal(s.annotation.reading,m.candidates[s.annotation.candidateIndex].surfaceReading);
  }
 }
 assert.equal(u,text.length);assert.equal(c,[...text].length);
}
test('UTF-8 import preserves BOM, CRLF, emoji, supplementary kanji, and normalization',()=>{
 const s='\ufeff𠮷　自転車🍵\r\nｶﾞか\u3099\t<script>。';
 assert.equal(kb.importText(Buffer.from(s)),s);assert.equal(kb.importText(new Uint8Array(Buffer.from(s))),s);assert.equal(kb.importText(s),s);
 for(const bad of [Buffer.from([0xc0,0x80]),Buffer.from([0xed,0xa0,0x80]),Buffer.from([0xe3,0x81]),'\ud800','\udc00',{},new Uint16Array(2),new ArrayBuffer(8),null])assert.throws(()=>kb.importText(bad),TypeError);
 assert.equal(kb.importText('あ'.repeat(kb.MAX_UTF16)).length,kb.MAX_UTF16);
 assert.throws(()=>kb.importText('あ'.repeat(kb.MAX_UTF16+1)),RangeError);
 assert.throws(()=>kb.importText(new Uint8Array(kb.MAX_UTF16*4+1)),RangeError);
});
test('default off, exact source and whole-span conservative furigana',()=>{
 const s='\ufeff𠮷これは私の新しい自転車です。🍵\r\n<ruby>あ</ruby>';
 const off=kb.analyzeReader(s),on=kb.analyzeReader(Buffer.from(s),{furigana:'unambiguous'});
 validate(s,off);validate(s,on);assert.equal(off.furigana,'off');assert.ok(off.segments.every(s=>s.annotation===null));
 assert.deepEqual(on.segments.filter(s=>s.annotation).map(s=>[s.surface,s.annotation.reading]),[['私','わたし'],['新しい','あたらしい'],['自転車','じてんしゃ']]);
 assert.deepEqual(off.course,on.course);assert.deepEqual(on.course,kb.analyzeCourse(s));
 for(const a of on.segments.filter(x=>x.annotation)){const m=on.course.analysis.matches[a.annotation.matchIndex];assert.equal(m.candidates.length,1);assert.equal(m.overlapsOtherMatches,false);assert.equal(a.annotation.provenance,'single-nonoverlapping-candidate');}
 assert.deepEqual(kb.analyzeReader('').segments,[]);
});
test('overlap and ambiguity remain unresolved; explicit user-selected candidate is retained',()=>{
 const s='水を飲みました。はし。',a=kb.analyzeReader(s,{furigana:'unambiguous'}),matches=a.course.analysis.matches;
 assert.ok(!a.segments.some(x=>x.annotation&&x.surface==='飲みました'));
 assert.ok(matches.find(x=>x.surface==='はし').candidates.length>1);
 const drink=matches.find(x=>x.surface==='飲みました'),hashi=matches.find(x=>x.surface==='はし');
 const selections=[{matchIndex:hashi.index,candidateIndex:1},{matchIndex:drink.index,candidateIndex:0}];
 const r=kb.analyzeReader(s,{furigana:'selected',selections});validate(s,r);
 assert.deepEqual(r.segments.filter(x=>x.annotation).map(x=>[x.surface,x.annotation.reading,x.annotation.provenance]),[['飲みました','のみました','explicit'],['はし',null,'explicit']]);
 assert.deepEqual(r,kb.analyzeReader(s,{furigana:'selected',selections:[...selections].reverse()}));
 assert.deepEqual(r.course,kb.analyzeCourse(s));
 const other=matches.find(x=>x.index!==drink.index&&x.span.utf16Start<drink.span.utf16End&&drink.span.utf16Start<x.span.utf16End);
 const p=selections[1];for(const bad of [[p,p],[p,{matchIndex:other.index,candidateIndex:0}],Array(1),Array(13).fill(p),[{matchIndex:-1,candidateIndex:0}],[{matchIndex:0,candidateIndex:64}],[{matchIndex:0,candidateIndex:0,reading:'bad'}]])assert.throws(()=>kb.analyzeReader(s,{furigana:'selected',selections:bad}));
 for(const options of [null,[],{furigana:'yes'},{furigana:'selected'},{furigana:'off',selections:[]},{selections:[]},{unknown:true},new Date()])assert.throws(()=>kb.analyzeReader(s,options),TypeError);
 assert.deepEqual(kb.analyzeReader(s,{furigana:'selected',selections:[]}).segments.map(x=>x.annotation),[null]);
});
test('reader respects caller profiles and returns new independent data',async()=>{
 const esm=await import('../index.js');assert.equal(esm.VERSION,'0.13.0');assert.equal(esm.READER_SCHEMA_VERSION,'1.0.0');assert.equal(esm.importText('病院'),'病院');
 const s='自転車',options={furigana:'unambiguous',profile:{schemaVersion:'1.0.0',knownLexemeIds:['kb.lex.jitensha']}};
 const r=esm.analyzeReader(s,options),copy=kb.analyzeReader(s,options);assert.deepEqual(r,copy);assert.equal(r.course.analysis.base.tokens[0].profileState,'known');
 r.segments[0].annotation.reading='invalid';r.course.analysis.matches[0].candidates[0].surfaceReading='invalid';assert.notEqual(copy.segments[0].annotation.reading,'invalid');assert.deepEqual(copy,kb.analyzeReader(s,options));
});
test('CLI reader file/stdin/text; invalid flags and UTF-8 rejected',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'kb-reader-'));
 try{
  const s='\ufeff病院🍵\r\n水。',f=path.join(dir,'reading.txt'),p=path.join(dir,'selections.json');fs.writeFileSync(f,s);fs.writeFileSync(p,'[{"matchIndex":0,"candidateIndex":0}]');
  const r=cli('--reader','--furigana','unambiguous','--file',f);assert.equal(r.status,0,r.stderr);assert.deepEqual(JSON.parse(r.stdout),kb.analyzeReader(s,{furigana:'unambiguous'}));
  assert.deepEqual(JSON.parse(cli('--reader','--text',s).stdout),kb.analyzeReader(s));
  const stdin=spawnSync(process.execPath,[path.join(__dirname,'../cli.cjs'),'--reader','--stdin'],{input:Buffer.from(s),encoding:'utf8'});assert.equal(stdin.status,0,stdin.stderr);assert.deepEqual(JSON.parse(stdin.stdout),kb.analyzeReader(s));
  assert.equal(cli('--reader','--furigana','selected','--selections',p,'--file',f).status,0);
  for(const flags of [['--reader','--course'],['--reader','--rich'],['--reader','--dictionary',f],['--furigana','off'],['--reader','--reader'],['--reader','--furigana','selected'],['--reader','--selections',p],['--reader','--furigana','unexpected']])assert.equal(cli(...flags,'--text','病院').status,2);
  fs.writeFileSync(f,Buffer.from([0xff]));assert.equal(cli('--reader','--file',f).status,2);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('deterministic mixed Unicode regressions preserve every span and never synthesize source',()=>{
 const parts=['これは','自転車','私','飲みました','はし','𠮷','🍵','か\u3099','ｶﾞ','\ufeff','\r\n','<>&"','　','、','病院','水'];let seed=20261222;
 for(let i=0;i<120;i++){let s='';for(let j=0;j<i%37;j++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;s+=parts[seed%parts.length];}for(const furigana of ['off','unambiguous'])validate(s,kb.analyzeReader(s,{furigana}));}
 assert.throws(()=>kb.analyzeReader('水。'.repeat(5000),{furigana:'unambiguous'}),RangeError);
});

test('deep scan: customized arrays, getters and spoofed byte lengths cannot bypass reader limits',()=>{
 let invoked=false;const chosen={matchIndex:0,candidateIndex:0};const iterator=[chosen];iterator[Symbol.iterator]=function*(){invoked=true;for(let i=0;i<1000;i++)yield chosen;};
 const getter=[];Object.defineProperty(getter,'0',{enumerable:true,get(){invoked=true;return chosen;}});
 const wrapped={...chosen};Object.defineProperty(wrapped,'candidateIndex',{enumerable:true,get(){invoked=true;return 0;}});
 const opt={};Object.defineProperty(opt,'furigana',{enumerable:true,get(){invoked=true;return 'off';}});
 const hidden={...chosen};Object.defineProperty(hidden,'source',{value:'private'});
 for(const selections of [iterator,getter,[wrapped],[hidden],Object.assign([chosen],{source:'private'})])assert.throws(()=>kb.analyzeReader('水',{furigana:'selected',selections}),TypeError);
 assert.throws(()=>kb.analyzeReader('水',opt),TypeError);assert.equal(invoked,false);
 const large=new Uint8Array(kb.MAX_UTF16*4+1);Object.defineProperty(large,'byteLength',{value:1});assert.throws(()=>kb.importText(large),RangeError);
 const spoof=new Uint16Array(1);Object.defineProperty(spoof,Symbol.toStringTag,{value:'Uint8Array'});assert.throws(()=>kb.importText(spoof),TypeError);
});
