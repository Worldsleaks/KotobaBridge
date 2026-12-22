'use strict';
const typedArrayPrototype=Object.getPrototypeOf(Uint8Array.prototype);
const typedArrayTag=Object.getOwnPropertyDescriptor(typedArrayPrototype,Symbol.toStringTag).get;
const typedArrayByteLength=Object.getOwnPropertyDescriptor(typedArrayPrototype,'byteLength').get;
function strictText(input,MAX_UTF16,wellFormed){
   let text;
   if(typeof input==='string')text=input;
   else if(ArrayBuffer.isView(input)&&typedArrayTag.call(input)==='Uint8Array'){
     if(typedArrayByteLength.call(input)>MAX_UTF16*4)throw new RangeError('UTF-8 input exceeds byte limit');
     text=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(input);
   }else throw new TypeError('Expected a string or UTF-8 Uint8Array');
   if(text.length>MAX_UTF16)throw new RangeError('text exceeds '+MAX_UTF16+' UTF-16 code units');
   if(!wellFormed(text))throw new TypeError('text contains unpaired UTF-16 surrogates');
   return text;
}
function wellFormed(s) {
 for (let i=0;i<s.length;i++) {
   const c=s.charCodeAt(i);
   if(c>=0xd800 && c<=0xdbff) {
     const next=s.charCodeAt(++i);
     if (!(next>=0xdc00 && next<=0xdfff)) return false;
   } else if(c>=0xdc00 && c<=0xdfff) return false;
 }
 return true;
}
function validDialogueText(text){
 return typeof text==='string'&&!!text.trim()&&wellFormed(text)&&!/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\uFEFF]/u.test(text);
}
module.exports={strictText,wellFormed,validDialogueText};
