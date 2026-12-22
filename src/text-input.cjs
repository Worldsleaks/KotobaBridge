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
module.exports={strictText};
