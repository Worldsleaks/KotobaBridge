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
// Pack API accepts data, not behavior. Snapshot only enumerable own values;
// do not invoke getters, custom iterators, or accept gaps/hidden properties.
function shape(o,keys,label){
 if(!plainObject(o)||Reflect.ownKeys(o).length!==keys.length)throw new TypeError('invalid '+label+' fields');
 const copy=Object.create(null);
 for(const k of keys){
   const d=Object.getOwnPropertyDescriptor(o,k);
   if(!d?.enumerable||!Object.hasOwn(d,'value'))throw new TypeError('invalid '+label+' fields');
   copy[k]=d.value;
 }
 return copy;
}
function dataArray(v,max,label,allowEmpty=false){
 if(!Array.isArray(v)||v.length>max||(!allowEmpty&&!v.length)||Reflect.ownKeys(v).length!==v.length+1)throw new TypeError('invalid '+label);
 const copy=[];
 for(let i=0;i<v.length;i++){
   const d=Object.getOwnPropertyDescriptor(v,String(i));
   if(!d?.enumerable||!Object.hasOwn(d,'value'))throw new TypeError('invalid '+label);
   copy.push(d.value);
 }
 return copy;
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
 const list=dataArray(v,32,name,allowEmpty);
 if(list.some(x=>typeof x!=='string'||!/^[-a-zA-Z0-9]{1,32}$/.test(x))||new Set(list).size!==list.length)throw new TypeError('invalid '+name);
 return list;
}
function usageTags(o){
 const keys=['kanji','kana','misc','field','dialect'];o=shape(o,keys,'usageTags');
 return Object.fromEntries(keys.map(k=>[k,tags(o[k],k,true)]));
}
function validatePack(pack){
 pack=shape(pack,['schemaVersion','source','entries'],'dictionary pack');
 if(pack.schemaVersion!=='1.0.0')throw new TypeError('unsupported dictionary pack schemaVersion');
 const supplied=shape(pack.source,Object.keys(sourceFor('0'.repeat(64),'shape')),'dictionary source');
 const source=sourceFor(supplied.sourceSha256,supplied.version);
 for(const k of Object.keys(source))if(supplied[k]!==source[k])throw new TypeError('dictionary source metadata mismatch: '+k);
 const rawEntries=dataArray(pack.entries,MAX_PACK_ENTRIES,'dictionary pack entries');
 const seen=new Set(), senses=new Map(), entries=[];let textChars=0;
 for(const raw of rawEntries){
   const e=shape(raw,['entryId','senseIndex','form','reading','posTags','glosses','usageTags'],'dictionary entry');
   if(typeof e.entryId!=='string'||!/^[1-9][0-9]{0,11}$/.test(e.entryId)||
      !Number.isSafeInteger(e.senseIndex)||e.senseIndex<1||e.senseIndex>1000||
      !surface(e.form)||!kana(e.reading))
      throw new TypeError('invalid dictionary entry values');
   const glosses=dataArray(e.glosses,16,'dictionary glosses').map(raw=>{
     const g=shape(raw,['lang','text'],'dictionary gloss');
     if(!['spa','eng'].includes(g.lang)||(!goodText(g.text,512)||!g.text.trim()))throw new TypeError('invalid dictionary gloss');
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
module.exports={MAX_PACK_ENTRIES,MAX_SURFACE,sourceFor,validatePack,surface,kana,goodText,plainObject,tags,shape};
