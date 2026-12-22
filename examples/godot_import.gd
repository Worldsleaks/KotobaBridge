# Example adapter, not yet integrated in Nihongo Life.
# Precompute analysis JSON at content-build time; no Node process in the game.
extends RefCounted

static func load_analysis(path: String) -> Dictionary:
	var file = FileAccess.open(path, FileAccess.READ)
	if file == null or file.get_length() > 16 * 1024 * 1024:
		return {}
	var json = JSON.new()
	if json.parse(file.get_as_text()) != OK:
		return {}
	var data = json.data
	if not data is Dictionary or data.get("schemaVersion") != "1.0.0":
		return {}
	var source = data.get("sourceText")
	var tokens = data.get("tokens")
	if not source is String or not tokens is Array:
		return {}
	if source.length() > 20000 or tokens.size() > 20000:
		return {}
	var cursor := 0
	for token in tokens:
		if not token is Dictionary:
			return {}
		var span = token.get("span")
		var surface = token.get("surface")
		if not span is Dictionary or not surface is String or surface.is_empty():
			return {}
		var start = span.get("codePointStart")
		var end = span.get("codePointEnd")
		if not (start is float or start is int) or not (end is float or end is int):
			return {}
		if start != int(start) or end != int(end) or int(start) != cursor:
			return {}
		if end <= start or end > source.length() or source.substr(int(start), int(end - start)) != surface:
			return {}
		cursor = int(end)
	if cursor != source.length():
		return {}
	return data
