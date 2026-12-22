'use strict';
// JSON.parse supplies strict syntax. The bounded second pass rejects duplicate
// decoded object keys (including escaped aliases) and excessive nesting.
// Used only for bounded game pack source and consumer manifest JSON.
function parseGamePackSource(text,canonicalIntegers=false) {
  const value=JSON.parse(text);
  let i=0;
  const ws=()=>{while(i<text.length&&/[ \t\r\n]/.test(text[i]))i++;};
  function string(){
    const start=i++;
    while(i<text.length){
      if(text[i++]==='"')return JSON.parse(text.slice(start,i));
      if(text[i-1]==='\\')i++;
    }
    throw new SyntaxError('unterminated string');
  }
  function visit(depth){
    if(depth>12)throw new SyntaxError('game pack source depth exceeded');
    ws();
    if(text[i]==='{'){
      i++;ws();const keys=new Set();
      if(text[i]==='}'){i++;return;}
      do{
        ws();const key=string();
        if(keys.has(key))throw new SyntaxError('duplicate JSON member');
        keys.add(key);ws();i++;visit(depth+1);ws();
        if(text[i]!==',')break;
        i++;
      }while(true);
      i++;
    }else if(text[i]==='['){
      i++;ws();if(text[i]===']'){i++;return;}
      do{visit(depth+1);ws();if(text[i]!==',')break;i++;}while(true);
      i++;
    }else if(text[i]==='"')string();
    else{
      const start=i;
      while(i<text.length&&!/[ \t\r\n,\]}]/.test(text[i]))i++;
      if(canonicalIntegers&&/[-0-9]/.test(text[start])){
        const token=text.slice(start,i);
        if(!/^(0|[1-9][0-9]{0,15})$/.test(token)||!Number.isSafeInteger(Number(token)))throw new SyntaxError('noncanonical integer');
      }
    }
  }
  visit(0);
  return value;
}
module.exports={parseGamePackSource};
