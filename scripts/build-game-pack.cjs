#!/usr/bin/env node
'use strict';
const {buildGamePack,GAME_PACK_LIMITS}=require('../src/bridge.cjs');
const {readBounded}=require('../src/local-file.cjs');
const {parseGamePackSource}=require('../src/game-pack-json.cjs');
try{
 const args=process.argv.slice(2);
 if(args.length===1&&args[0]==='--help')console.log('Usage: kotobabridge-pack --file PATH | --stdin\nWrites compact UTF-8 JSON to stdout; no automatic file writes.');
 else{
   const path=args.length===1&&args[0]==='--stdin'?'-':args.length===2&&args[0]==='--file'&&args[1]!=='-'?args[1]:null;
   if(path===null)throw new Error('choose exactly one input: --file PATH or --stdin');
   const text=readBounded(path,GAME_PACK_LIMITS.inputBytes);
   let source;try{source=parseGamePackSource(text.replace(/^\uFEFF/,''));}catch{throw new Error('invalid game pack source JSON');}
   const pack=buildGamePack(source);
   console.log(JSON.stringify(pack));
 }
}catch(e){console.error('kotobabridge-pack: '+e.message);process.exitCode=2;}
