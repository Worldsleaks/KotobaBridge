'use strict';
// Runtime pack validator. Never executes data or downloads dictionaries.
// A source SHA-256 is recorded provenance, not proof of authenticity.
const MAX_PACK_ENTRIES=10000;
const MAX_PACK_TEXT_CHARS=8_000_000;
const MAX_SURFACE=64;
const SOURCE_NAME='JMdict (EDRDG)';
const SOURCE_URL='https://www.edrdg.org/jmdict/j_jmdict.html';
const LICENSE_URL='https://creativecommons.org/licenses/by-sa/4.0/';
const LICENSE_STATEMENT='https://www.edrdg.org/edrdg/newlic.html';
const CONVERTER_URL='https://github.com/scriptin/jmdict-simplified';
const ATTRIBUTION='JMdict, James William Breen and the Electronic Dictionary Research and Development Group (EDRDG); converted from JMdict-simplified JSON. Adaptation: explicitly selected entries, permitted writing/reading pairs and glosses; omitted other fields and senses without selected languages.';
const JAPANESE=/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
function plainObject(o){return o!==null && typeof o==='object'&&!Array.isArray(o)&&(Object.getPrototypeOf(o)===Object.prototype||Object.getPrototypeOf(o)===null);}
function shape(o,keys,label){
 if(!plainObject(o)||Object.keys(o).length!==keys.length||keys.some(k=>!Object.hasOwn(o,k))) throw new TypeError('invalid '+label+' fields');
}
function goodText(s,max){
 if(typeof s!=='string'||!s.length||s.length>max||/[\u0000-\u001f\u007f]/u.test(s))return false;
 for(const ch of s){const cp=ch.codePointAt(0);if(cp>=0xd800&&cp<=0xdfff)return false;}
 return true;
}
function surface(s){if(!goodText(s,MAX_SURFACE))return false;const n=s.normalize('NFKC');return n.length<=MAX_SURFACE&&JAPANESE.test(n)&&!/[\s\p{P}\p{S}]/u.test(s)&&!/[\s\p{P}\p{S}]/u.test(n);}
function kana(s){return surface(s)&&/^[\p{Script=Hiragana}\p{Script=Katakana}ー\u3099\u309a]+$/u.test(s.normalize('NFKC'));}
function sourceFor(sha,version){
 if(typeof sha!=='string'||!/^([a-f0-9]{64})$/.test(sha)||!goodText(version,128)) throw new TypeError('invalid source hash or version');
 return {id:'jmdict:'+sha,name:SOURCE_NAME,version,sourceSha256:sha,
  sourceUrl:SOURCE_URL,converterUrl:CONVERTER_URL,license:'CC-BY-SA-4.0',
  licenseUrl:LICENSE_URL,licenseStatementUrl:LICENSE_STATEMENT,attribution:ATTRIBUTION};
}
function tags(v,name,allowEmpty=false){
 if(!Array.isArray(v)||(!allowEmpty&&!v.length)||v.length>32||v.some(x=>typeof x!=='string'||!/^[-a-zA-Z0-9]{1,32}$/.test(x))||new Set(v).size!==v.length)throw new TypeError('invalid '+name);
 return [...v];
}
function usageTags(o){
 const keys=['kanji','kana','misc','field','dialect'];shape(o,keys,'usageTags');
 return Object.fromEntries(keys.map(k=>[k,tags(o[k],k,true)]));
}
function validatePack(pack){
 shape(pack,['schemaVersion','source','entries'],'dictionary pack');
 if(pack.schemaVersion!=='1.0.0')throw new TypeError('unsupported dictionary pack schemaVersion');
 if(!plainObject(pack.source))throw new TypeError('invalid dictionary source');
 const source=sourceFor(pack.source.sourceSha256,pack.source.version);
 shape(pack.source,Object.keys(source),'dictionary source');
 for(const k of Object.keys(source))if(pack.source[k]!==source[k])throw new TypeError('dictionary source metadata mismatch: '+k);
 if(!Array.isArray(pack.entries)||!pack.entries.length||pack.entries.length>MAX_PACK_ENTRIES)throw new TypeError('dictionary pack entries outside supported bounds');
 const seen=new Set(), senses=new Map(), entries=[];let textChars=0;
 for(const e of pack.entries){
   shape(e,['entryId','senseIndex','form','reading','posTags','glosses','usageTags'],'dictionary entry');
   if(typeof e.entryId!=='string'||!/^[1-9][0-9]{0,11}$/.test(e.entryId)||
      !Number.isSafeInteger(e.senseIndex)||e.senseIndex<1||e.senseIndex>1000||
      !surface(e.form)||!kana(e.reading)||!Array.isArray(e.glosses)||!e.glosses.length||e.glosses.length>16)
      throw new TypeError('invalid dictionary entry values');
   const glosses=e.glosses.map(g=>{
     shape(g,['lang','text'],'dictionary gloss');
     if(!['spa','eng'].includes(g.lang)||!goodText(g.text,512))throw new TypeError('invalid dictionary gloss');
     return {lang:g.lang,text:g.text};
   });
   if(new Set(glosses.map(g=>g.lang+'\0'+g.text)).size!==glosses.length)throw new TypeError('duplicate dictionary gloss');
   const posTags=tags(e.posTags,'posTags'), usage=usageTags(e.usageTags);
   const senseKey=JSON.stringify([e.entryId,e.senseIndex]);
   const signature=JSON.stringify([posTags,glosses,usage.misc,usage.field,usage.dialect]);
   if(senses.has(senseKey)&&senses.get(senseKey)!==signature)throw new TypeError('contradictory dictionary sense metadata');
   senses.set(senseKey,signature);
   const key=JSON.stringify([e.entryId,e.senseIndex,e.form.normalize('NFKC'),e.reading.normalize('NFKC')]);
   if(seen.has(key))throw new TypeError('duplicate dictionary form/reading pair');
   seen.add(key);
   const row={entryId:e.entryId,senseIndex:e.senseIndex,form:e.form,reading:e.reading,posTags,glosses,usageTags:usage};
   textChars+=JSON.stringify(row).length;
   if(textChars>MAX_PACK_TEXT_CHARS)throw new RangeError('dictionary pack exceeds validated text budget');
   entries.push(row);
 }
 return {schemaVersion:'1.0.0',source,entries};
}
module.exports={MAX_PACK_ENTRIES,MAX_SURFACE,sourceFor,validatePack,surface,kana,goodText,plainObject,tags};
