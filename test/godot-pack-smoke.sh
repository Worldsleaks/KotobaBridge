#!/usr/bin/env bash
# Native consumer test: no Node process inside Godot, only build-time fixtures.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
cp "$root/godot/kotobabridge_pack.gd" "$tmp/"
node "$root/scripts/build-game-pack.cjs" --file "$root/examples/game-dialogue.json" > "$tmp/pack.json"
node "$root/scripts/build-game-pack.cjs" --file "$root/examples/game-dialogue-edge.json" > "$tmp/edge.json"
node - "$root" "$tmp" <<'JS'
const [root,tmp]=process.argv.slice(2),fs=require('fs'),path=require('path'),k=require(path.join(root,'src/bridge.cjs'));
const p=JSON.parse(fs.readFileSync(path.join(tmp,'pack.json'),'utf8'));
const vectors=[];
const edge=JSON.parse(fs.readFileSync(path.join(tmp,"edge.json"),"utf8"));
for(const [pack,rows] of [["pack",p.lines],["edge",edge.lines]])for(const l of rows){
 vectors.push({pack,line:l.id,selections:[],expected:k.contextRequest(l.text,[])});
 for(const h of l.hints)for(const [i,c] of h.candidates.entries())if(c.conceptIds.length){
  const selections=[{matchIndex:h.index,candidateIndex:i}];
  vectors.push({pack,line:l.id,selections,expected:k.contextRequest(l.text,selections)});
 }
}
const q=p.lines[0],linked=q.hints.filter(h=>h.candidates.some(c=>c.conceptIds.length));
const multi=linked.map(h=>({matchIndex:h.index,candidateIndex:h.candidates.findIndex(c=>c.conceptIds.length)}));
vectors.push({pack:"pack",line:q.id,selections:multi,expected:k.contextRequest(q.text,multi)});
for (const [i,v] of vectors.entries()){
 const line=(v.pack==='edge'?edge:p).lines.find(l=>l.id===v.line);
 const metadata={requestId:'00000000-0000-4000-8000-'+i.toString(16).padStart(12,'0'),createdAt:1700000000000+i,source:'reader'};
 v.handoff={...k.contextHandoff(line.text,v.selections,metadata),source:'game'};
 require('node:assert/strict').deepEqual(k.parsePracticeHandoff(JSON.stringify(v.handoff)),v.handoff);
 v.metadata={...metadata,source:'game'};
}
fs.writeFileSync(path.join(tmp,'vectors.json'),JSON.stringify(vectors));
const mutations=[
 ['version',a=>a.schemaVersion='2.0.0'],
 ['mapping',a=>a.mappingVersion='2.0.0'],
 ['duplicate-line',a=>a.lines[1].id=a.lines[0].id],
 ['stats',a=>a.stats.candidates++],
 ['utf16-span',a=>a.lines[4].hints[0].span.utf16Start--],
 ['cp-span',a=>a.lines[0].hints[0].span.codePointEnd++],
 ['surface',a=>a.lines[0].hints[0].surface='違う'],
 ['order',a=>{[a.lines[0].hints[0],a.lines[0].hints[1]]=[a.lines[0].hints[1],a.lines[0].hints[0]];}],
 ['overlap',a=>a.lines[0].hints[0].overlaps=!a.lines[0].hints[0].overlaps],
 ['concept',a=>a.lines[0].hints[0].candidates[0].conceptIds=['g1.l99.fake']],
 ['duplicate-candidate',a=>a.lines[0].hints[0].candidates.push(a.lines[0].hints[0].candidates[0])],
 ['candidate-id',a=>a.lines[0].hints[0].candidates[0].id='kb.lex.bad_id'],
 ['privacy',a=>a.lines[0].history=[]],
 ['invalid-number',a=>a.lines[0].hints[0].index=0.5]
];
for(const [name,mutate] of mutations){const a=structuredClone(p);mutate(a);fs.writeFileSync(path.join(tmp,name+'.json'),JSON.stringify(a));}
fs.writeFileSync(path.join(tmp,'oversize.json'),Buffer.alloc(k.GAME_PACK_LIMITS.outputBytes+1,32));
fs.writeFileSync(path.join(tmp,'invalid-utf8.json'),Buffer.from([0xc0,0x80]));
const compact=JSON.stringify(p),write=(name,value)=>fs.writeFileSync(path.join(tmp,name+'.json'),value);
write('pretty',JSON.stringify(p,null,2));
write('escaped',compact.replace('"packId"','"\\u0070ackId"').replace('𠮷','\\uD842\\uDFB7'));
write('duplicate-root',compact.replace('"packId":','"packId":"other","packId":'));
write('duplicate-escaped',compact.replace('"packId":','"\\u0070ackId":"other","packId":'));
write('duplicate-nested',compact.replace('"id":"station.question"','"id":"other","id":"station.question"'));
write('trailing-comma',compact.slice(0,-1)+',}');
write('array-trailing-comma',compact.replace('"conceptIds":[]','"conceptIds":[,]'));
write('raw-control',compact.replace('すみません。','すみません。\n'));
write('invalid-escape',compact.replace('すみません。','すみません。\\x20'));
write('lone-surrogate',compact.replace('すみません。','すみません。\\uD800'));
write('leading-zero',compact.replace('"index":0','"index":00'));
write('extra-document',compact+'{}');
write('deep', '['.repeat(1000)+compact+']'.repeat(1000));

JS
printf 'not json' > "$tmp/invalid.json"
cat > "$tmp/project.godot" <<'GODOT'
config_version=5
[application]
config/name="KotobaBridge Native Pack Smoke"
GODOT
cat > "$tmp/test.gd" <<'GDSCRIPT'
extends SceneTree
const Adapter=preload("res://kotobabridge_pack.gd")
func _initialize():
	var pack=Adapter.load_pack("res://pack.json")
	if pack.is_empty() or pack.stats.lines != 7:
		printerr("valid pack rejected")
		quit(1)
		return
	for name in ["pretty","escaped"]:
		if Adapter.load_pack("res://"+name+".json").is_empty():
			printerr("valid alternative JSON rejected: ",name)
			quit(1)
			return
	var edge=Adapter.load_pack("res://edge.json")
	if edge.is_empty() or edge.stats.lines != 5:
		quit(1)
		return
	var pack_index=Adapter.index_pack(pack)
	var edge_index=Adapter.index_pack(edge)
	if pack_index==null or edge_index==null:
		quit(1)
		return
	var vectors=JSON.parse_string(FileAccess.get_file_as_string("res://vectors.json"))
	for v in vectors:
		var actual=Adapter.context_request(edge if v.pack == "edge" else pack,v.line,v.selections)
		# Godot JSON parses numeric literals as float; the count is integral.
		v.expected.selectionCount=int(v.expected.selectionCount)
		if actual.is_empty() or JSON.stringify(actual) != JSON.stringify(v.expected):
			printerr("context envelope mismatch: ", v.line, " actual ", JSON.stringify(actual), " expected ", JSON.stringify(v.expected))
			quit(1)
			return
		var indexed=edge_index if v.pack=="edge" else pack_index
		var handoff=Adapter.context_handoff(indexed,v.line,v.selections,v.metadata)
		v.handoff.createdAt=int(v.handoff.createdAt)
		v.handoff.context.selectionCount=int(v.handoff.context.selectionCount)
		if handoff.is_empty() or JSON.stringify(handoff)!=JSON.stringify(v.handoff):
			printerr("handoff mismatch: ",v.line, " ", JSON.stringify(handoff))
			quit(1)
			return
	var good_meta={"requestId":"00000000-0000-4000-8000-000000000001","createdAt":0,"source":"game"}
	for bad_meta in [{},{"requestId":"bad","createdAt":0,"source":"game"},
		{"requestId":good_meta.requestId,"createdAt":-1,"source":"game"},
		{"requestId":good_meta.requestId,"createdAt":0.5,"source":"game"},
		{"requestId":good_meta.requestId,"createdAt":0,"source":"reader"},
		{"requestId":good_meta.requestId,"createdAt":0,"source":"game","history":[]}]:
		if not Adapter.context_handoff(pack_index,"station.question",[],bad_meta).is_empty():
			printerr("invalid handoff metadata accepted")
			quit(1)
			return
	if not Adapter.context_handoff(pack_index,"station.question",[{"matchIndex":999,"candidateIndex":0}],good_meta).is_empty():
		quit(1)
		return
	print("Native handoffs: ",vectors.size()," exact indexed JS parity, 7 invalid metadata/selection cases rejected")
	var bad=["version","mapping","duplicate-line","stats","utf16-span","cp-span","surface",
		"order","overlap","concept","duplicate-candidate","candidate-id","privacy","invalid-number",
		"oversize","invalid-utf8","invalid","missing","duplicate-root","duplicate-escaped","duplicate-nested",
		"trailing-comma","array-trailing-comma","raw-control","invalid-escape","lone-surrogate","leading-zero","extra-document","deep"]
	for name in bad:
		if not Adapter.load_pack("res://"+name+".json").is_empty():
			printerr("invalid pack accepted: ", name)
			quit(1)
			return
	for p in ["user://pack.json","/tmp/pack.json","res://../pack.json","res://./pack.json","https://example.com/pack.json"]:
		if not Adapter.load_pack(p).is_empty():
			printerr("unsafe path accepted: ", p)
			quit(1)
			return
	var detached=Adapter.get_line(pack,"station.question")
	detached.text="modified"
	if Adapter.get_line(pack,"station.question").text == "modified":
		printerr("line aliases pack")
		quit(1)
		return
	for invalid in [[{"matchIndex":999,"candidateIndex":0}],[{"matchIndex":0,"candidateIndex":0}],
		[{"matchIndex":3,"candidateIndex":0},{"matchIndex":3,"candidateIndex":0}],
		[{"matchIndex":3,"candidateIndex":0,"extra":true}]]:
		if not Adapter.context_request(pack,"station.question",invalid).is_empty():
			printerr("invalid selection accepted: ",invalid)
			quit(1)
			return
	if not Adapter.context_request(pack,"unknown.line",[]).is_empty():
		quit(1)
		return
	print("Native game pack: 4 valid pack files, ", vectors.size(), " exact JS context envelopes, ", bad.size(), " rejected files, 5 rejected paths, 5 rejected selections/IDs")
	quit(0)
GDSCRIPT
"${GODOT:-godot}" --headless --path "$tmp" --script test.gd
