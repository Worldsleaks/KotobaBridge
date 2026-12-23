'use strict';
const t=require('node:test'),a=require('node:assert/strict'),kb=require('@worldsleaks/kotobabridge'),{variantInventory}=require('../src/discourse-variants.cjs'),{spawnSync}=require('node:child_process');
const source=(...turns)=>({schemaVersion:'1.0.0',passageId:'studio.'+'a'.repeat(48),turns:turns.map(([text,speaker],i)=>({id:'s'+i,speaker,text}))});
const run=(...rows)=>kb.analyzeDiscourseVariants(source(...rows));
t('0.26 exhaustive closed templates and explicit Unicode spans, no inferred spelling correction',()=>{
 const inv=variantInventory();a.equal(inv.single.length,1550);a.equal(inv.composite.length,4);
 for(const {surface,frame} of inv.single){const r=run(['𠮷。'+surface+'。','a']),u=r.units.at(-1);a.equal(u.status,'reviewed',surface);a.deepEqual(u.frame,frame);a.equal(u.refs[0].span.utf16Start-u.refs[0].span.codePointStart,1);}
 for(const {surfaces,frame} of inv.composite){const r=run([surfaces.join('。')+'。','a']);a.equal(r.units.length,1);a.deepEqual(r.units[0].frame,frame);a.equal(r.units[0].refs.length,2);}
});
t('0.26 independent semantic goldens and eight-turn integrated discourse',async()=>{
 const raw=source(['この店は高いです。このみせはたかい。','a'],['この店は高くありません。この店は高くなかった。','a'],
 ['この部屋は静かです。このへやはしずかだ。','a'],['私はお茶が好きです。わたしはおちゃが好きだ。','a'],
 ['バスより電車のほうが速いです。電車のほうがバスより速いです。電車よりバスのほうが速いです。','a'],
 ['雨が降っているので、家にいます。雨が降っています。だから、家にいます。','a'],
 ['この店は高いです。','b'],['この店は高くない。','a']);
 const r=kb.analyzeDiscourseVariants(raw),statuses=r.comparisons.map(q=>q.status);
 a.deepEqual(statuses,['same-reviewed-content','polarity-change','tense-change','same-reviewed-content','same-reviewed-content','same-reviewed-content','reversed-direction','same-reviewed-content']);
 a.deepEqual(r.comparisons[0].formChanges,['register']);a.equal(r.comparisons[5].formChanges[0],'construction');a.deepEqual(r.comparisons[6].differences,['direction']);
 a.ok(r.units.every(q=>q.status==='reviewed'));a.equal(r.units.find(q=>q.frame?.construction==='two-sentence').refs.length,2);
 const esm=await import('@worldsleaks/kotobabridge');a.equal(esm.analyzeDiscourseVariants,kb.analyzeDiscourseVariants);a.equal(esm.default.analyzeDiscourseVariants,kb.analyzeDiscourseVariants);
 const wire=spawnSync(process.execPath,['scripts/editorial.cjs','--passage-variants','--stdin'],{input:JSON.stringify(raw),encoding:'utf8'});a.equal(wire.status,0,wire.stderr);a.deepEqual(JSON.parse(wire.stdout),r);
});
t('0.26 abstains on questions, unknowns, quote, soft fragments and unrelated topics',()=>{
 const cases=['この店は高いです？','この店は高いですか','未知この店は高いです','この店は高いですと思います','「この店は高いです」','もし\nこの店は高いです','この店は高いです。？','この店は高いでした','この店は便利なです','この本はいいかった','私はお茶は好きです'];
 for(const text of cases)a.ok(run([text,'a']).units.every(q=>q.status!=='reviewed'),text);
 for(const text of ['この店は高いです。未知語。この店は高い。','この店は高いです。この部屋は静かです。'])a.equal(run([text,'a']).comparisons.length,0);
 a.equal(run(['この店は高いです。','a'],['この店は高い。','b']).comparisons.length,0);
 a.throws(()=>run(['あ。'.repeat(65),'a']),/budget/);a.throws(()=>run(['\ud800','a']));
});
module.exports={source,run};
t('0.26.1 malformed boundary mutations and skipped turns cannot connect reviewed blocks',()=>{
 const inv=variantInventory();
 for(const {surface} of inv.single)for(const text of ['？'+surface+'。',surface+'！？','「'+surface+'」',surface+'と思います。'])
  a.ok(run([text,'a']).units.every(q=>q.status!=='reviewed'),text);
 for(const {surfaces:[left,right]} of inv.composite){
  for(const rows of [[[left+'。','a'],['。','a'],[right+'。','a']],[[left+'？','a'],[right+'。','a']],[[left+'。','a'],['？'+right+'。','a']]])
   a.ok(run(...rows).units.every(q=>q.refs.length===1));
 }
 for(const rows of [[['この店は高いです。','a'],['。','a'],['この店は高い。','a']],[['？この店は高いです。','a'],['この店は高い。','a']],[['この店は高いです','a'],['この店は高い。','a']]])
  a.equal(run(...rows).comparisons.length,0);
 a.equal(run(['この店は高いです。','a'],['この店は高くなかった。','a']).comparisons[0].status,'multiple-differences');
 a.equal(run(['未知？この店は高いです。','a'],['この店は高い。','a']).comparisons.length,1);
});
