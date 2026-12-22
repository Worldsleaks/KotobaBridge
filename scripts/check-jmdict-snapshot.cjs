'use strict';
// Real-data smoke for a caller-supplied, already archive-verified JSON member.
// This script never downloads/bundles dictionary entries; output is aggregate only.
const fs=require('node:fs');
const {createHash}=require('node:crypto');
const {TextDecoder}=require('node:util');
const assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const os=require('node:os');
const path=require('node:path');
const kb=require('..');
const {surface,kana,validatePack}=require('../src/dictionary.cjs');
const MAX=96*1024*1024;
const targets=['水','犬','猫','病院','学校','学生','食べる','飲む','行く','来る','何','日本','橋','箸','高い','寒い','冷たい','どこ','きれい'];
function permits(list,value){return list.includes('*')||list.includes(value);}
function audit(raw,pack,selected){
 const rows=new Map(raw.words.filter(w=>selected.has(w.id)).map(w=>[w.id,w]));
 const expected=new Map();
 // Reconstruct source allowed pairs per sense from each source spelling.
 // Compare exact tuple sets, not just totals or a candidate label.
 for(const [id,w] of rows){
   for(const [i,s] of w.sense.entries()){
     const glosses=Array.from(new Set(s.gloss.filter(g=>g.lang==='spa'&&g.text.trim()).map(g=>g.text)));
     if(glosses.length===0)continue;
     for(const r of w.kana.filter(r=>permits(s.appliesToKana,r.text)&&kana(r.text))){
       const spellings=w.kanji.filter(k=>permits(s.appliesToKanji,k.text)&&permits(r.appliesToKanji,k.text));
       for(const k of spellings)if(surface(k.text))expected.set(JSON.stringify([id,i+1,k.text,r.text]),glosses);
       if(s.appliesToKanji.includes('*')&&(w.kanji.length===0||r.appliesToKanji.length===0||w.kanji.some(k=>permits(r.appliesToKanji,k.text))))
         expected.set(JSON.stringify([id,i+1,r.text,r.text]),glosses);
     }
   }
 }
 assert.equal(pack.entries.length,expected.size);
 for(const e of pack.entries){
   const key=JSON.stringify([e.entryId,e.senseIndex,e.form,e.reading]);
   assert.deepEqual(e.glosses.map(g=>{assert.equal(g.lang,'spa');return g.text;}),expected.get(key),'source reading/meaning pair mismatch');
   expected.delete(key);
   const sense=rows.get(e.entryId).sense[e.senseIndex-1];
   assert.deepEqual(e.posTags,sense.partOfSpeech);
   for(const field of ['misc','field','dialect'])assert.deepEqual(e.usageTags[field],sense[field]);
 }
 assert.equal(expected.size,0);
}
function main([file,sha,version]){
 assert.ok(file&&/^[a-f0-9]{64}$/.test(sha||'')&&version);
 const stat=fs.statSync(file);assert.ok(stat.isFile()&&stat.size<=MAX);
 const bytes=fs.readFileSync(file);assert.ok(bytes.length<=MAX);assert.equal(createHash('sha256').update(bytes).digest('hex'),sha);
 const raw=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
 assert.ok(Array.isArray(raw.words)&&raw.words.length>10000&&raw.words.length<=500000);
 const wanted=new Set(targets),hits=new Map();
 // Prefer a common explicitly matching spelling, then lowest numeric ID.
 for(const w of raw.words)for(const v of [...w.kanji,...w.kana]){
   if(!wanted.has(v.text))continue;
   const prev=hits.get(v.text);
   if(!prev||(v.common===true&&prev.common!==true)||(v.common===prev.common&&Number(w.id)<Number(prev.id)))hits.set(v.text,{id:w.id,common:v.common});
 }
 assert.ok(hits.size>=12,'too few sample targets in Spanish snapshot');
 const ids=[...new Set(targets.filter(t=>hits.has(t)).map(t=>hits.get(t).id))];
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'kb-jmdict-cli-'));
 try{
   const idsPath=path.join(temp,'ids.json'),packPath=path.join(temp,'selected.dictionary.json');
   fs.writeFileSync(idsPath,JSON.stringify(ids));
   const child=spawnSync(process.execPath,[path.join(__dirname,'import-jmdict.cjs'),'--input',file,'--ids',idsPath,'--sha256',sha,'--version',version,'--language','spa','--out',packPath],{encoding:'utf8',timeout:120000});
   assert.equal(child.status,0,child.stderr);const report=JSON.parse(child.stdout);
   const pack=validatePack(JSON.parse(fs.readFileSync(packPath,'utf8')));
   assert.equal(pack.source.sourceSha256,sha);assert.equal(pack.source.version,version);assert.equal(pack.source.license,'CC-BY-SA-4.0');
   audit(raw,pack,new Set(ids));
   const analyzer=kb.createAnalyzer({dictionaryPack:pack});let exactTargets=0,checkedRows=0;
   // Check every distinct indexed surface, not just the first hit. ICU can
   // split words, but isolated selected forms should still match as spans.
   const byForm=new Map();
   for(const e of pack.entries){const forms=byForm.get(e.form)||[];forms.push(e);byForm.set(e.form,forms);}
   for(const [form,entries] of byForm){
     const result=analyzer.analyzeRich(form);
     const exact=result.matches.find(m=>m.surface===form);
     if(!exact)continue; // a real tokenizer coverage limitation; report it.
     for(const e of entries){
       assert.ok(exact.candidates.some(c=>c.sourceId===pack.source.id&&c.entryId===e.entryId&&c.senseIndex===e.senseIndex&&c.surfaceReading===e.reading&&c.inflection==='dictionary'&&c.conjugationClass==='unclassified'));
       checkedRows++;
     }
     if(hits.has(form)&&entries.some(e=>e.entryId===hits.get(form).id))exactTargets++;
   }
   assert.ok(exactTargets>=12,'too few exact target lookups');assert.ok(checkedRows>0);
   console.log(JSON.stringify({version,sourceSha256:sha,sourceWords:raw.words.length,selectedIds:ids.length,matchedTargets:hits.size,exactTargets,packRows:pack.entries.length,checkedRows,unmatchedRows:pack.entries.length-checkedRows,skippedUnsupportedPairs:report.skippedUnsupportedPairs,skippedSensesWithoutGloss:report.skippedSensesWithoutGloss,skippedBlankGlosses:report.skippedBlankGlosses,notImportedCount:report.notImportedIds.length,license:pack.source.license}));
 }finally{fs.rmSync(temp,{recursive:true,force:true});}
}
if(require.main===module)main(process.argv.slice(2));
module.exports={audit};
