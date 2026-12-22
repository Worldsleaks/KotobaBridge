#!/usr/bin/env bash
# Deterministic maximum-budget fixture; timings are diagnostic, not CI gates.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
cp "$root/godot/kotobabridge_pack.gd" "$tmp/"
node - "$root" "$tmp" <<'JS'
const [root,tmp]=process.argv.slice(2),fs=require('fs'),path=require('path'),k=require(path.join(root,'src/bridge.cjs'));
const p=k.buildGamePack({schemaVersion:'1.0.0',packId:'stress',lines:Array.from({length:128},(_,i)=>({id:'line-'+i,text:'はし '.repeat(16)}))});
if(p.stats.hints!==4096||p.stats.candidates!==8192)throw Error('fixture budget drift');
fs.writeFileSync(path.join(tmp,'stress.json'),JSON.stringify(p));
fs.writeFileSync(path.join(tmp,'small.json'),JSON.stringify(k.buildGamePack({schemaVersion:'1.0.0',packId:'small',lines:[{id:'one',text:'駅はどこですか。'}]})));
const invalid=structuredClone(p);invalid.lines[127].id=invalid.lines[0].id;fs.writeFileSync(path.join(tmp,'bad.json'),JSON.stringify(invalid));
console.log('Stress fixture bytes:',fs.statSync(path.join(tmp,'stress.json')).size);
JS
printf '[application]\nconfig/name="KotobaBridge Pack Load"\n' > "$tmp/project.godot"
cat > "$tmp/test.gd" <<'GDSCRIPT'
extends SceneTree
const Adapter=preload("res://kotobabridge_pack.gd")
func fail(message: String):
	printerr(message)
	quit(1)
func _initialize():
	var t := Time.get_ticks_usec()
	var pack := Adapter.load_pack("res://stress.json")
	var load_ms := (Time.get_ticks_usec()-t)/1000.0
	if pack.is_empty() or pack.stats.hints != 4096 or pack.stats.candidates != 8192:
		fail("bounded stress pack rejected")
		return
	t=Time.get_ticks_usec()
	var idx=Adapter.index_pack(pack)
	var index_ms := (Time.get_ticks_usec()-t)/1000.0
	if idx == null or idx.size()!=128 or Adapter.open_pack("res://bad.json")!=null or Adapter.open_pack("res://missing.json")!=null:
		fail("index validation failed")
		return
	# All 128 rows match originals, independent of lookup order.
	t=Time.get_ticks_usec()
	for i in range(128):
		var id="line-"+str((i*37)%128)
		var indexed=Adapter.get_line(idx,id)
		if indexed.is_empty() or indexed.hints.size()!=32 or indexed.text!=pack.lines[(i*37)%128].text:
			fail("indexed lookup discrepancy")
			return
	var indexed_ms := (Time.get_ticks_usec()-t)/1000.0
	var legacy_rows: Array[Dictionary] = []
	t=Time.get_ticks_usec()
	for i in range(5):
		legacy_rows.append(Adapter.get_line(pack,"line-"+str(i*25)))
	var legacy_ms := (Time.get_ticks_usec()-t)/1000.0
	for i in range(5):
		var indexed=Adapter.get_line(idx,"line-"+str(i*25))
		if JSON.stringify(legacy_rows[i])!=JSON.stringify(indexed):
			fail("legacy/index parity failed")
			return
	# Snapshot is independent of original input and returned nested data.
	pack.lines[0].text="mutated"
	var detached=Adapter.get_line(idx,"line-0")
	detached.hints[0].candidates[0].glossEs="mutated"
	detached.text="mutated"
	if Adapter.get_line(idx,"line-0").text=="mutated" or Adapter.get_line(idx,"line-0").hints[0].candidates[0].glossEs=="mutated":
		fail("snapshot aliases caller state")
		return
	if Adapter.index_pack(pack)!=null or not Adapter.get_line(idx,"missing").is_empty():
		fail("invalid memory pack or ID succeeded")
		return
	var small=Adapter.load_pack("res://small.json")
	var small_idx=Adapter.open_pack("res://small.json")
	if small_idx==null:
		fail("open_pack rejected valid fixture")
		return
	for h in small.lines[0].hints:
		for i in range(h.candidates.size()):
			var selected=[{"matchIndex":h.index,"candidateIndex":i}]
			if Adapter.context_request(small,"one",selected)!=Adapter.context_request(small_idx,"one",selected):
				fail("indexed context request differs")
				return
	print("Native load: 128 lines, 4096 hints, 8192 candidates; 128 indexed lookups, 5 full-pack parity checks; isolation and invalid packs OK")
	print("Timing ms: load=",load_ms," index=",index_ms," 128 indexed=",indexed_ms," 5 legacy=",legacy_ms)
	quit(0)
GDSCRIPT
"${GODOT:-godot}" --headless --path "$tmp" --script test.gd
