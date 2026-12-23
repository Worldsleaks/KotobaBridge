#!/usr/bin/env node
'use strict';
const {buildEditorialPacket,editorialHandoff,EDITORIAL_INPUT_MAX_BYTES,buildPassagePacket,passageHandoff,PASSAGE_LIMITS,auditCorpus,mapCorpusCoverage,mapEditorialCoverage,analyzeEditorialContext,disambiguateContext,analyzeGrammarRegister,analyzeCompoundSyntax,analyzeSemanticScope,analyzePredicateHypotheses,analyzeDiscourseContext,analyzeDiscourseVariants,buildLearningPacket,learningHandoff,CORPUS_LIMITS}=require('../src/bridge.cjs');
const {readBounded}=require('../src/local-file.cjs');
const {parseGamePackSource}=require('../src/game-pack-json.cjs');
const {ownData}=require('../src/selection.cjs');
try{
 const args=process.argv.slice(2);
 if(args.length===1&&args[0]==='--help')console.log('Usage: kotobabridge-editorial --packet|--handoff|--passage-packet|--passage-handoff|--corpus-audit|--corpus-coverage|--corpus-coverage-v2|--passage-context|--passage-disambiguation|--passage-register|--passage-syntax|--passage-semantics|--passage-hypotheses|--passage-discourse|--passage-variants|--passage-learning-packet|--passage-learning-handoff --file PATH|--stdin\nPacket: current Studio source JSON. Handoff: {source,confirmation}. Writes compact JSON only.');
 else{
  const mode=args[0],path=args.length===2&&args[1]==='--stdin'?'-':args.length===3&&args[1]==='--file'&&args[2]!=='-'?args[2]:null;
  if(!['--packet','--handoff','--passage-packet','--passage-handoff','--corpus-audit','--corpus-coverage','--corpus-coverage-v2','--passage-context','--passage-disambiguation','--passage-register','--passage-syntax','--passage-semantics','--passage-hypotheses','--passage-discourse','--passage-variants','--passage-learning-packet','--passage-learning-handoff'].includes(mode)||!path)throw Error('choose exactly one mode and input');
  let input;
  try{input=parseGamePackSource(readBounded(path,mode.startsWith('--corpus-')?CORPUS_LIMITS.inputBytes:mode.startsWith('--passage-')?PASSAGE_LIMITS.inputBytes:EDITORIAL_INPUT_MAX_BYTES),true);}catch{throw Error('invalid or oversized editorial JSON');}
  const out=mode==='--packet'?buildEditorialPacket(input):mode==='--passage-packet'?buildPassagePacket(input):mode==='--corpus-audit'?auditCorpus(input):mode==='--corpus-coverage'?mapCorpusCoverage(input):mode==='--corpus-coverage-v2'?mapEditorialCoverage(input):mode==='--passage-context'?analyzeEditorialContext(input):mode==='--passage-disambiguation'?disambiguateContext(input):mode==='--passage-register'?analyzeGrammarRegister(input):mode==='--passage-syntax'?analyzeCompoundSyntax(input):mode==='--passage-semantics'?analyzeSemanticScope(input):mode==='--passage-hypotheses'?analyzePredicateHypotheses(input):mode==='--passage-discourse'?analyzeDiscourseContext(input):mode==='--passage-variants'?analyzeDiscourseVariants(input):mode==='--passage-learning-packet'?buildLearningPacket(input):(()=>{const e=ownData(input,['source','confirmation']);if(Object.keys(e).length!==2)throw Error('expected source and confirmation');return (mode==='--passage-handoff'?passageHandoff:mode==='--passage-learning-handoff'?learningHandoff:editorialHandoff)(e.source,e.confirmation);})();
  console.log(JSON.stringify(out));
 }
}catch(e){console.error('kotobabridge-editorial: '+e.message);process.exitCode=2;}
