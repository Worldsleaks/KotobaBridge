#!/usr/bin/env bash
# Optional independent smoke test; requires Godot 4 and Node on PATH.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
cp "$root/examples/godot_import.gd" "$root/examples/analysis.json" "$tmp/"
node "$root/cli.cjs" --text '🐕𠮷野家。犬' > "$tmp/unicode.json"
node -e 'const fs=require("node:fs");let x=JSON.parse(fs.readFileSync(process.argv[1],"utf8"));x.tokens[0].span.codePointEnd=99;process.stdout.write(JSON.stringify(x));' "$tmp/unicode.json" > "$tmp/bad.json"
node -e 'const fs=require("node:fs");let x=JSON.parse(fs.readFileSync(process.argv[1],"utf8"));x.schemaVersion="2.0.0";process.stdout.write(JSON.stringify(x));' "$tmp/analysis.json" > "$tmp/version.json"
printf 'not json' > "$tmp/invalid.json"
cat > "$tmp/project.godot" <<'GODOT'
config_version=5
[application]
config/name="KotobaBridge Interchange Test"
GODOT
cat > "$tmp/test.gd" <<'GDSCRIPT'
extends SceneTree
const Adapter = preload("res://godot_import.gd")
func _initialize():
	for name in ["analysis", "unicode"]:
		var data = Adapter.load_analysis("res://" + name + ".json")
		if data.is_empty():
			printerr("valid fixture rejected: ", name)
			quit(1)
			return
	for name in ["bad", "version", "invalid", "missing"]:
		if not Adapter.load_analysis("res://" + name + ".json").is_empty():
			printerr("invalid fixture accepted: ", name)
			quit(1)
			return
	print("Godot smoke: 2 accepted, 4 rejected")
	quit(0)
GDSCRIPT
godot --headless --path "$tmp" --script test.gd
