'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {spawnSync}=require('node:child_process'),k=require('../src/bridge.cjs');
const source=require('../examples/game-dialogue.json'),make=(lines=[{id:'one',text:'駅はどこですか。'}])=>({schemaVersion:'1.0.0',packId:'test-pack',lines});
const cli=path.join(__dirname,'../scripts/build-game-pack.cjs');
test('game pack projects exact authored rich matches, dual offsets and true course links; no private state',()=>{
 const p=k.buildGamePack(source);assert.deepEqual(p,k.buildGamePack(source));assert.equal(p.engineVersion,'0.18.1');assert.equal(p.lexiconVersion,k.richLexiconInfo().source.version);
 assert.equal(p.stats.lines,source.lines.length);let hints=0,candidates=0,units=0;
 for(const [i,line] of p.lines.entries()){
  assert.equal(line.id,source.lines[i].id);assert.equal(line.text,source.lines[i].text);units+=line.text.length;
  const r=k.analyzeCourse(line.text),cp=[...line.text];
  assert.equal(line.hints.length,r.analysis.matches.length);
  for(const [j,h] of line.hints.entries()){
   const m=r.analysis.matches[j],s=h.span;hints++;candidates+=h.candidates.length;
   assert.equal(h.index,j);assert.equal(h.surface,m.surface);assert.deepEqual(h.span,m.span);assert.equal(h.overlaps,m.overlapsOtherMatches);
   assert.equal(line.text.slice(s.utf16Start,s.utf16End),h.surface);assert.equal(cp.slice(s.codePointStart,s.codePointEnd).join(''),h.surface);
   for(const [cIndex,c] of h.candidates.entries()){
    const rc=m.candidates[cIndex],link=r.links.find(l=>l.matchIndex===j&&l.candidateIndex===cIndex);
    assert.deepEqual(c,{id:rc.id,lemma:rc.lemma,lemmaReading:rc.lemmaReading,reading:rc.surfaceReading,pos:rc.posTags[0],inflection:rc.inflection,glossEs:rc.glosses[0].text,conceptIds:link?.conceptIds??[]});
    if(link)assert.deepEqual(k.contextRequest(line.text,[{matchIndex:j,candidateIndex:cIndex}]).conceptIds,c.conceptIds);
   }
  }
 }
 assert.deepEqual(p.stats,{lines:p.lines.length,sourceUtf16:units,hints,candidates});
 assert.ok(!JSON.stringify(p).includes('profileState'));assert.ok(!JSON.stringify(p).includes('history'));
 assert.ok(p.lines.find(l=>l.id==='station.thanks').hints.every(h=>h.candidates.every(c=>!c.conceptIds.length)));
 const amb=p.lines.find(l=>l.id==='reading.ambiguous').hints.find(h=>h.surface==='日本');assert.equal(amb.candidates.length,2);
 p.lines[0].hints[0].candidates[0].glossEs='modified';assert.notEqual(k.buildGamePack(source).lines[0].hints[0].candidates[0].glossEs,'modified');
});
test('source shape, ID, Unicode, duplicate, array and resource boundaries are fail closed',()=>{
 const l=k.GAME_PACK_LIMITS;
 let invoked=false;
 const getter={id:'a',get text(){invoked=true;return '犬';}};
 const array=[{id:'a',text:'駅'}];Object.defineProperty(array,'0',{get(){invoked=true;return {id:'a',text:'犬'};}});
 for(const bad of [null,{},[],{...make(),profile:{}},{...make(),packId:'../x'},{...make(),packId:'UPPER'},{...make(),schemaVersion:'2.0.0'},make([]),make(Array(1)),make(array),make([getter]),make([{id:'a',text:'駅'},{id:'a',text:'犬'}]),make([{id:'a',text:'\ud800'}]),make([{id:'a',text:'a\u0000'}]),make([{id:'a',text:'\ufeff駅'}]),make([{id:'a',text:'　'}]),make([{id:'a\n',text:'駅'}])])assert.throws(()=>k.buildGamePack(bad),TypeError);
 assert.equal(invoked,false);
 assert.throws(()=>k.buildGamePack(make([{id:'a',text:'駅'.repeat(l.lineUtf16+1)}])),RangeError);
 assert.throws(()=>k.buildGamePack(make(Array.from({length:65},(_,i)=>({id:'l'+i,text:'駅'.repeat(512)})))),RangeError);
 assert.throws(()=>k.buildGamePack(make(Array.from({length:129},(_,i)=>({id:'l'+i,text:'駅'})))),TypeError);
 assert.throws(()=>k.buildGamePack(make([{id:'a',text:'駅 '.repeat(256)+'駅'}])),RangeError);
 // High ambiguity creates more candidate rows than source length indicates.
 assert.throws(()=>k.buildGamePack(make([{id:'a',text:'はし '.repeat(170)+'はし'}])),RangeError);
});
test('pack CLI emits one compact JSON document, explicitly local input only',()=>{
 const file=path.join(__dirname,'../examples/game-dialogue.json'),run=(args,input)=>spawnSync(process.execPath,[cli,...args],{encoding:'utf8',input});
 let r=run(['--file',file]);assert.equal(r.status,0,r.stderr);assert.deepEqual(JSON.parse(r.stdout),k.buildGamePack(source));
 r=run(['--stdin'],JSON.stringify(source));assert.equal(r.status,0,r.stderr);
 for(const args of [[],['--file',file,'--stdin'],['--file',path.dirname(file)],['--file','-']])assert.equal(run(args).status,2);
 assert.equal(run(['--stdin'],'{broken').status,2);
 assert.equal(run(['--stdin'],Buffer.from([0xc0,0x80])).status,2);
 assert.equal(run(['--stdin'],' '.repeat(k.GAME_PACK_LIMITS.inputBytes+1)).status,2);
});
test('game pack named ESM/CJS entry points agree',async()=>{
 const esm=await import('../index.js');
 for(const key of ['GAME_PACK_SCHEMA_VERSION','GAME_PACK_LIMITS','buildGamePack'])assert.equal(esm[key],k[key]);
});

test('source CLI rejects duplicate decoded JSON members, including nested aliases',()=>{
 const run=input=>spawnSync(process.execPath,[cli,'--stdin'],{encoding:'utf8',input});
 for(const input of [
  '{"schemaVersion":"9","schemaVersion":"1.0.0","packId":"test","lines":[{"id":"a","text":"駅"}]}',
  '{"schemaVersion":"1.0.0","packId":"test","lines":[{"id":"a","text":"犬","\\u0074ext":"駅"}]}',
  '{"schemaVersion":"1.0.0","packId":"test","lines":[{"id":"a","text":"駅"}],"extra":'+ '['.repeat(32)+'0'+']'.repeat(32)+'}'
 ])assert.equal(run(input).status,2,input);
 const ok=run('{"schemaVersion":"1.0.0","packId":"test","lines":[{"\\u0069d":"a","text":"\\uD842\\uDFB7 駅"}]}');
 assert.equal(ok.status,0,ok.stderr);assert.equal(JSON.parse(ok.stdout).lines[0].text,'𠮷 駅');
});
test('0.7.1 original linguistic golden vectors preserve inflection, ambiguity and dual spans',()=>{
 const p=k.buildGamePack(require('../examples/game-dialogue-edge.json'));
 for(const [id,surface,reading,inflection,concept] of [
  ['library.past','読みませんでした','よみませんでした','polite-past-negative','g1.l04.past-polite'],
  ['tea.request','飲んで','のんで','te','g1.l06.te-form'],
  ['school.past','行きました','いきました','polite-past','g1.l04.past-polite']
 ]){
  const line=p.lines.find(l=>l.id===id),h=line.hints.find(h=>h.surface===surface),c=h.candidates[0];
  assert.equal(c.reading,reading);assert.equal(c.inflection,inflection);assert.deepEqual(c.conceptIds,[concept]);
  assert.deepEqual(k.contextRequest(line.text,[{matchIndex:h.index,candidateIndex:0}]).conceptIds,[concept]);
 }
 const a=p.lines[3].hints.find(h=>h.surface==='はし');assert.deepEqual(a.candidates.map(c=>c.lemma).sort(),['橋','箸','端'].sort());assert.ok(a.candidates.every(c=>!c.conceptIds.length));
 const u=p.lines[4].hints.find(h=>h.surface==='病院');assert.deepEqual(u.span,{utf16Start:3,utf16End:5,codePointStart:2,codePointEnd:4});
 assert.deepEqual(p.lines[4].hints.find(h=>h.surface==='日本').candidates.map(c=>c.reading).sort(),['にほん','にっぽん'].sort());
});
test('0.7.2 maximum simultaneous line/hint/candidate budget counts repeated dialogue independently',()=>{
 const rows=Array.from({length:128},(_,i)=>({id:'line-'+i,text:'はし '.repeat(16)}));
 const p=k.buildGamePack(make(rows));
 assert.deepEqual(p.stats,{lines:128,sourceUtf16:6144,hints:4096,candidates:8192});
 const expected=k.buildGamePack(make([rows[0]])).lines[0].hints;
 for(const l of p.lines)assert.deepEqual(l.hints,expected);
 p.lines[0].hints[0].span.utf16Start=999;
 p.lines[0].hints[1].candidates[0].glossEs='tampered';
 p.lines[0].hints[1].candidates[0].conceptIds.push('fake');
 assert.deepEqual(p.lines[1].hints,expected);
 assert.throws(()=>k.buildGamePack(make(rows.map(r=>({...r,text:'はし '.repeat(17)})))),RangeError);
});
