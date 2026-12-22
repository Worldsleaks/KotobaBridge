#!/usr/bin/env bash
# Native consumer test: no Node process inside Godot, only build-time fixtures.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
cp "$root/godot/kotobabridge_pack.gd" "$tmp/"
node "$root/scripts/build-game-pack.cjs" --file "$root/examples/game-dialogue.json" > "$tmp/pack.json"
node - "$root" "$tmp" <<'JS'
const [root,tmp]=process.argv.slice(2),fs=require('fs'),path=require('path'),k=require(path.join(root,'src/bridge.cjs'));
const p=JSON.parse(fs.readFileSync(path.join(tmp,'pack.json'),'utf8'));
const vectors=[];
for(const l of p.lines){
 vectors.push({line:l.id,selections:[],expected:k.contextRequest(l.text,[])});
 for(const h of l.hints)for(const [i,c] of h.candidates.entries())if(c.conceptIds.length){
  const selections=[{matchIndex:h.index,candidateIndex:i}];
  vectors.push({line:l.id,selections,expected:k.contextRequest(l.text,selections)});
 }
}
const q=p.lines[0],linked=q.hints.filter(h=>h.candidates.some(c=>c.conceptIds.length));
const multi=linked.map(h=>({matchIndex:h.index,candidateIndex:h.candidates.findIndex(c=>c.conceptIds.length)}));
vectors.push({line:q.id,selections:multi,expected:k.contextRequest(q.text,multi)});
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
	var vectors=JSON.parse_string(FileAccess.get_file_as_string("res://vectors.json"))
	for v in vectors:
		var actual=Adapter.context_request(pack,v.line,v.selections)
		# Godot JSON parses numeric literals as float; the count is integral.
		v.expected.selectionCount=int(v.expected.selectionCount)
		if actual.is_empty() or JSON.stringify(actual) != JSON.stringify(v.expected):
			printerr("context envelope mismatch: ", v.line, " actual ", JSON.stringify(actual), " expected ", JSON.stringify(v.expected))
			quit(1)
			return
	var bad=["version","mapping","duplicate-line","stats","utf16-span","cp-span","surface",
		"order","overlap","concept","duplicate-candidate","candidate-id","privacy","invalid-number",
		"oversize","invalid-utf8","invalid","missing"]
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
	print("Native game pack: 1 valid pack, ", vectors.size(), " exact JS context envelopes, ", bad.size(), " rejected files, 5 rejected paths, 5 rejected selections/IDs")
	quit(0)
GDSCRIPT
"${GODOT:-godot}" --headless --path "$tmp" --script test.gd
