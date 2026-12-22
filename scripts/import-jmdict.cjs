#!/usr/bin/env node
'use strict';
// Explicit selected-ID adapter for local JMdict-simplified JSON. No XML/entity,
// decompression, network, automatic license acceptance or dictionary bundling.
const fs=require('node:fs');
const {createHash}=require('node:crypto');
const {TextDecoder}=require('node:util');
const {sourceFor,validatePack,surface,kana,goodText,MAX_PACK_ENTRIES,tags}=require('../src/dictionary.cjs');
const MAX_SOURCE_BYTES=96*1024*1024,MAX_SELECTION=500;
function boundedJson(path,max,expectedSha){
 const fd=fs.openSync(path,fs.constants.O_RDONLY|(fs.constants.O_NONBLOCK||0));
 try{
  const stat=fs.fstatSync(fd);
  if(!stat.isFile()||stat.size>max)throw new Error('expected a bounded regular JSON file');
  const chunks=[];let total=0;
  while(true){
   const b=Buffer.alloc(Math.min(65536,max+1-total));const n=fs.readSync(fd,b,0,b.length,null);
   if(!n)break;
   total+=n;if(total>max)throw new Error('JSON input exceeds byte limit');
   chunks.push(b.subarray(0,n));
  }
  const bytes=Buffer.concat(chunks);
  const sha=createHash('sha256').update(bytes).digest('hex');
  if(expectedSha!==undefined&&sha!==expectedSha)throw new Error('source SHA-256 mismatch; no output written');
  return {value:JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)),sha};
 }finally{fs.closeSync(fd);}
}
function records(v,name,max,allowEmpty=false){
 if(!Array.isArray(v)||(!allowEmpty&&!v.length)||v.length>max)throw new TypeError('invalid '+name);
 return v;
}
function restrictions(v,universe,name,allowEmpty=false){
 const l=records(v,name,128,allowEmpty);
 if(l.includes('*')){if(l.length!==1)throw new TypeError('mixed wildcard restriction');return l;}
 if(l.some(x=>typeof x!=='string'||!universe.has(x))||new Set(l).size!==l.length)throw new TypeError('invalid '+name+' reference');
 return l;
}
function permits(list,value){return list[0]==='*'||list.includes(value);}
function convert(data,selectedIds,source,language='spa'){
 if(!['spa','eng','both'].includes(language))throw new TypeError('language must be spa, eng or both');
 records(selectedIds,'selected IDs',MAX_SELECTION);
 const ids=new Set(selectedIds);
 if(ids.size!==selectedIds.length||selectedIds.some(id=>typeof id!=='string'||!/^[1-9][0-9]{0,11}$/.test(id)))throw new TypeError('invalid or duplicate selected ID');
 if(!data||typeof data!=='object'||!Array.isArray(data.words)||data.words.length>500000)throw new TypeError('unsupported JMdict-simplified root');
 const selected=new Map();
 for(const w of data.words){
   if(w&&ids.has(w.id)){if(selected.has(w.id))throw new TypeError('duplicate selected source word');selected.set(w.id,w);}
 }
 const entries=[],notImportedIds=[];let skippedUnsupportedPairs=0,skippedSensesWithoutGloss=0,skippedBlankGlosses=0;
 for(const id of selectedIds){
   const w=selected.get(id);if(!w)throw new TypeError('selected JMdict ID not found: '+id);
   const kanjiRecords=records(w.kanji,'kanji',128,true);
   const kanji=kanjiRecords.map(k=>{if(!k||!goodText(k.text,256))throw new TypeError('invalid kanji spelling');tags(k.tags,'kanji tags',true);return k.text;});
   const kanjiTags=new Map(kanjiRecords.map(k=>[k.text,k.tags]));
   const kanjiSet=new Set(kanji);if(kanjiSet.size!==kanji.length)throw new TypeError('duplicate kanji spelling');
   const readings=records(w.kana,'kana',128);
   const readingSet=new Set(readings.map(k=>k?.text));
   if(readingSet.size!==readings.length)throw new TypeError('duplicate kana spelling');
   for(const k of readings){if(!k||!goodText(k.text,256))throw new TypeError('invalid kana spelling');restrictions(k.appliesToKanji,kanjiSet,'kana appliesToKanji',true);tags(k.tags,'kana tags',true);}
   const before=entries.length;
   for(const [i,s] of records(w.sense,'senses',1000).entries()){
     if(!s||typeof s!=='object')throw new TypeError('invalid sense');
     const sak=restrictions(s.appliesToKanji,kanjiSet,'sense appliesToKanji');
     const sar=restrictions(s.appliesToKana,readingSet,'sense appliesToKana');
     const pos=tags(s.partOfSpeech,'sense partOfSpeech');
     const senseUsage={misc:tags(s.misc,'misc',true),field:tags(s.field,'field',true),dialect:tags(s.dialect,'dialect',true)};
     const glosses=[];
     for(const g of records(s.gloss,'sense gloss',128,true)){
       if(!g||typeof g.lang!=='string'||typeof g.text!=='string')throw new TypeError('invalid gloss');
       // Upstream may emit an empty translation for an otherwise valid sense.
       // Count and omit blank text; never publish an empty translation.
       if(g.text===''||(goodText(g.text,512)&&!g.text.trim())){skippedBlankGlosses++;continue;}
       if(!goodText(g.text,512))throw new TypeError('invalid gloss');
       if((language==='both'?['spa','eng'].includes(g.lang):g.lang===language)&&!glosses.some(x=>x.lang===g.lang&&x.text===g.text))glosses.push({lang:g.lang,text:g.text});
     }
     if(!glosses.length){skippedSensesWithoutGloss++;continue;}
     // Fail rather than silently dropping a licensed sense beyond pack limits.
     if(glosses.length>16)throw new RangeError('too many glosses in selected sense');
     const add=(form,reading,writingTags,readingTags)=>{
       if(!surface(form)||!kana(reading)){skippedUnsupportedPairs++;return;} // punctuation/mixed unsupported readings outside engine scope
       if(entries.length>=MAX_PACK_ENTRIES)throw new RangeError('selected dictionary pack too large');
       entries.push({entryId:id,senseIndex:i+1,form,reading,posTags:[...pos],glosses:glosses.map(g=>({...g})),usageTags:{kanji:[...writingTags],kana:[...readingTags],...senseUsage}});
     };
     for(const k of readings){
       if(!permits(sar,k.text))continue;
       for(const form of kanji)if(permits(sak,form)&&permits(k.appliesToKanji,form))add(form,k.text,kanjiTags.get(form),k.tags);
       // Kana standalone is conservative: never broaden a kanji-restricted sense.
       if(sak[0]==='*'&&(kanji.length===0||k.appliesToKanji.length===0||kanji.some(form=>permits(k.appliesToKanji,form))))add(k.text,k.text,[],k.tags);
     }
   }
   if(entries.length===before)notImportedIds.push(id);
 }
 const pack=validatePack({schemaVersion:'1.0.0',source,entries});
 return {pack,report:{selectedIds:selectedIds.length,entries:pack.entries.length,notImportedIds,skippedUnsupportedPairs,skippedSensesWithoutGloss,skippedBlankGlosses}};
}
function main(args){
 const allowed=['--input','--ids','--sha256','--version','--out','--language'];
 if(args.length===1&&args[0]==='--help'){console.log('Usage: node scripts/import-jmdict.cjs --input FILE --ids IDS.json --sha256 HASH --version SNAPSHOT --out PACK.json [--language spa|eng|both]');return;}
 const o=Object.create(null);
 for(let i=0;i<args.length;i+=2){
  if(!allowed.includes(args[i])||args[i+1]===undefined||args[i+1].startsWith('--')||Object.hasOwn(o,args[i]))throw new TypeError('invalid or duplicate argument');
  o[args[i]]=args[i+1];
 }
 for(const k of allowed.slice(0,5))if(!o[k])throw new Error('missing '+k);
 if(!/^[a-f0-9]{64}$/.test(o['--sha256']))throw new Error('expected lowercase SHA-256');
 const input=boundedJson(o['--input'],MAX_SOURCE_BYTES,o['--sha256']);
 const {value:ids}=boundedJson(o['--ids'],128000);
 const result=convert(input.value,ids,sourceFor(input.sha,o['--version']),o['--language']);
 // No clobber: never overwrite the selected input or an existing pack.
 const serialized=JSON.stringify(result.pack,null,2)+'\n';
 if(Buffer.byteLength(serialized,'utf8')>32*1024*1024)throw new RangeError('serialized pack exceeds runtime byte limit');
 fs.writeFileSync(o['--out'],serialized,{encoding:'utf8',flag:'wx'});
 console.log(JSON.stringify(result.report));
}
if(require.main===module){try{main(process.argv.slice(2));}catch(e){console.error('import-jmdict: '+e.message);process.exitCode=2;}}
module.exports={convert};
