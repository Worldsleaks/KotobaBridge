# KotobaBridge read-only build-time dialogue pack v1. Godot 4.
# Use plain Label.text (or RichTextLabel with BBCode disabled).
extends RefCounted

const MAX_BYTES := 4194304
const MAX_LINES := 128
const MAX_LINE_UTF16 := 512
const MAX_SOURCE_UTF16 := 32768
const MAX_HINTS := 4096
const MAX_CANDIDATES := 8192
const MAPPING := ["g1.l01.identity", "g1.l02.demonstratives", "g1.l02.location",
	"g1.l03.polite-verbs", "g1.l04.existence", "g1.l04.past-polite", "g1.l05.i-adjectives",
	"g1.l05.na-adjectives", "g1.l06.te-form", "g1.l07.adjective-link",
	"g1.l08.dictionary", "g1.l08.short-negative", "g1.l09.short-past"]
const POS := ["demonstrative", "interrogative", "pronoun", "particle", "noun", "expression",
	"i-adjective", "proper-noun", "verb", "na-adjective"]
const INFLECTIONS := ["dictionary", "polite-nonpast", "polite-negative", "polite-past",
	"polite-past-negative", "plain-negative", "plain-past-negative", "plain-past", "te"]

# Godot's JSON parser is intentionally permissive (e.g. trailing commas and
# duplicate object members). Guard the bundled wire format before parsing,
# with bounded depth and no ambiguity from escaped keys.
class WireJSON:
	const MAX_DEPTH := 12
	var source: String
	var pos := 0
	var size := 0

	func _init(text: String):
		source = text
		size = text.length()

	func _peek() -> int:
		return source.unicode_at(pos) if pos < size else -1

	func _space():
		while _peek() in [9, 10, 13, 32]:
			pos += 1

	func _take(c: int) -> bool:
		if _peek() != c:
			return false
		pos += 1
		return true

	func _hex() -> int:
		var n := 0
		for i in range(4):
			var c := _peek()
			if c >= 48 and c <= 57:
				n = n * 16 + c - 48
			elif c >= 65 and c <= 70:
				n = n * 16 + c - 55
			elif c >= 97 and c <= 102:
				n = n * 16 + c - 87
			else:
				return -1
			pos += 1
		return n

	func _string() -> bool:
		if not _take(34):
			return false
		while pos < size:
			var c := _peek()
			pos += 1
			if c == 34:
				return true
			if c < 32 or (c >= 55296 and c <= 57343):
				return false
			if c != 92:
				continue
			var escape := _peek()
			pos += 1
			if escape in [34, 47, 92, 98, 102, 110, 114, 116]:
				continue
			if escape != 117:
				return false
			var unit := _hex()
			if unit < 0 or unit == 0 or (unit >= 56320 and unit <= 57343):
				return false
			if unit >= 55296 and unit <= 56319:
				if not _take(92) or not _take(117):
					return false
				var low := _hex()
				if low < 56320 or low > 57343:
					return false
		return false

	func _digit() -> bool:
		var c := _peek()
		return c >= 48 and c <= 57

	func _number() -> bool:
		_take(45)
		if _take(48):
			if _digit():
				return false
		elif _digit():
			while _digit():
				pos += 1
		else:
			return false
		if _take(46):
			if not _digit():
				return false
			while _digit():
				pos += 1
		if _peek() in [69, 101]:
			pos += 1
			if _peek() in [43, 45]:
				pos += 1
			if not _digit():
				return false
			while _digit():
				pos += 1
		return true

	func _literal(word: String) -> bool:
		if source.substr(pos, word.length()) != word:
			return false
		pos += word.length()
		return true

	func _value(depth: int) -> bool:
		if depth > MAX_DEPTH:
			return false
		_space()
		match _peek():
			34:
				return _string()
			123:
				pos += 1
				_space()
				if _take(125):
					return true
				var keys := {}
				while true:
					_space()
					var start := pos
					if not _string() or pos - start > 128 or keys.size() >= 16:
						return false
					# Decode only the already-validated key token. This catches
					# spellings such as "id" and "\u0069d" as the same key.
					var key = JSON.parse_string(source.substr(start, pos - start))
					if not key is String or keys.has(key):
						return false
					keys[key] = true
					_space()
					if not _take(58) or not _value(depth + 1):
						return false
					_space()
					if _take(125):
						return true
					if not _take(44):
						return false
			91:
				pos += 1
				_space()
				if _take(93):
					return true
				var count := 0
				while true:
					count += 1
					if count > 256 or not _value(depth + 1):
						return false
					_space()
					if _take(93):
						return true
					if not _take(44):
						return false
			116:
				return _literal("true")
			102:
				return _literal("false")
			110:
				return _literal("null")
			_:
				return _number()
		return false

	func valid() -> bool:
		if not _value(0):
			return false
		_space()
		return pos == size

static func _keys(value: Variant, keys: Array) -> bool:
	if not value is Dictionary or value.size() != keys.size():
		return false
	for key in keys:
		if not value.has(key):
			return false
	return true

static func _integer(value: Variant, low: int, high: int) -> bool:
	return (value is int or value is float) and is_finite(float(value)) and value >= low and value <= high and float(value) == floor(float(value))

static func _ascii_id(value: Variant, max_len: int = 64) -> bool:
	if not value is String or value.is_empty() or value.length() > max_len:
		return false
	var first: int = value.unicode_at(0)
	if first < 97 or first > 122:
		return false
	for i in range(value.length()):
		var c: int = value.unicode_at(i)
		if not ((c >= 97 and c <= 122) or (c >= 48 and c <= 57) or c in [45, 46, 95]):
			return false
	return true

static func _text(value: Variant, max_len: int) -> bool:
	if not value is String or value.is_empty() or value.length() > max_len:
		return false
	var nonspace := false
	var units := 0
	for i in range(value.length()):
		var c: int = value.unicode_at(i)
		if c == 127 or c == 65279 or c > 1114111 or (c >= 55296 and c <= 57343) or (c < 32 and not c in [9, 10, 13]):
			return false
		units += 2 if c > 65535 else 1
		if not (c in [9, 10, 13, 32, 160, 5760, 8232, 8233, 8239, 8287, 12288] or (c >= 8192 and c <= 8202)):
			nonspace = true
	return units <= max_len and nonspace

static func _prefix(text: String) -> PackedInt32Array:
	var result := PackedInt32Array([0])
	var n := 0
	for i in range(text.length()):
		n += 2 if text.unicode_at(i) > 65535 else 1
		result.append(n)
	return result

static func _lexical_id(value: Variant) -> bool:
	if not value is String or not value.begins_with("kb.lex.") or value.length() <= 7 or value.length() > 100:
		return false
	for i in range(7, value.length()):
		var c: int = value.unicode_at(i)
		if not ((c >= 97 and c <= 122) or (c >= 48 and c <= 57) or c == 45):
			return false
	return true

static func _candidate(c: Variant) -> bool:
	if not _keys(c, ["id", "lemma", "lemmaReading", "reading", "pos", "inflection", "glossEs", "conceptIds"]):
		return false
	if not _lexical_id(c.id):
		return false
	if not _text(c.lemma, 128) or not _text(c.lemmaReading, 128) or not _text(c.reading, 128) or not _text(c.glossEs, 256):
		return false
	if not c.pos in POS or not c.inflection in INFLECTIONS or not c.conceptIds is Array or c.conceptIds.size() > 2:
		return false
	var previous := ""
	for concept in c.conceptIds:
		if not concept is String or not concept in MAPPING or concept <= previous:
			return false
		previous = concept
	return true

# Returns actual counts or empty on failure. No normalization/reconstruction
# from glosses; original source is the only text rendered.
static func _line(line: Variant) -> Dictionary:
	if not _keys(line, ["id", "text", "hints"]) or not _ascii_id(line.id) or not _text(line.text, MAX_LINE_UTF16):
		return {}
	if not line.hints is Array or line.hints.size() > 256:
		return {}
	var text: String = line.text
	var prefix := _prefix(text)
	var starts: Array[int] = []
	var ends: Array[int] = []
	var count := 0
	var last_start := -1
	var last_end := -1
	for i in range(line.hints.size()):
		var h = line.hints[i]
		if not _keys(h, ["index", "surface", "span", "overlaps", "candidates"]):
			return {}
		if not _integer(h.index, i, i) or not _text(h.surface, MAX_LINE_UTF16) or not h.overlaps is bool:
			return {}
		var s = h.span
		if not _keys(s, ["utf16Start", "utf16End", "codePointStart", "codePointEnd"]):
			return {}
		if not _integer(s.codePointStart, 0, text.length()) or not _integer(s.codePointEnd, 0, text.length()):
			return {}
		var a := int(s.codePointStart)
		var b := int(s.codePointEnd)
		if b <= a or a < last_start or (a == last_start and b <= last_end) or text.substr(a, b - a) != h.surface:
			return {}
		if not _integer(s.utf16Start, prefix[a], prefix[a]) or not _integer(s.utf16End, prefix[b], prefix[b]):
			return {}
		last_start = a
		last_end = b
		starts.append(a)
		ends.append(b)
		if not h.candidates is Array or h.candidates.is_empty() or h.candidates.size() > 64:
			return {}
		count += h.candidates.size()
		if count > 512:
			return {}
		var seen := {}
		for c in h.candidates:
			if not _candidate(c):
				return {}
			var key := JSON.stringify([c.id, c.lemma, c.lemmaReading, c.reading, c.inflection])
			if seen.has(key):
				return {}
			seen[key] = true
	var max_end := -1
	for i in range(starts.size()):
		var overlaps := max_end > starts[i] or (i + 1 < starts.size() and starts[i + 1] < ends[i])
		if line.hints[i].overlaps != overlaps:
			return {}
		max_end = maxi(max_end, ends[i])
	return {"sourceUtf16": prefix[-1], "hints": starts.size(), "candidates": count}

static func validate_pack(pack: Variant) -> bool:
	if not _keys(pack, ["schemaVersion", "packId", "engineVersion", "lexiconVersion", "mappingVersion",
		"curriculum", "language", "runtime", "lines", "stats", "limitations"]):
		return false
	if pack.schemaVersion != "1.0.0" or pack.mappingVersion != "1.0.0" or pack.curriculum != "kanaforge-genki-aligned-g1" or pack.language != "ja":
		return false
	if not _ascii_id(pack.packId) or not _text(pack.engineVersion, 32) or not _ascii_id(pack.lexiconVersion, 32):
		return false
	if not _keys(pack.runtime, ["node", "icu", "unicode"]):
		return false
	for key in ["node", "icu", "unicode"]:
		if not _text(pack.runtime[key], 32):
			return false
	if not pack.limitations is Array or pack.limitations.size() != 2:
		return false
	for note in pack.limitations:
		if not _text(note, 256):
			return false
	if not pack.lines is Array or pack.lines.is_empty() or pack.lines.size() > MAX_LINES:
		return false
	var seen := {}
	var units := 0
	var hints := 0
	var candidates := 0
	for line in pack.lines:
		var counts := _line(line)
		if counts.is_empty() or seen.has(line.id):
			return false
		seen[line.id] = true
		units += int(counts.sourceUtf16)
		hints += int(counts.hints)
		candidates += int(counts.candidates)
		if units > MAX_SOURCE_UTF16 or hints > MAX_HINTS or candidates > MAX_CANDIDATES:
			return false
	var stats = pack.stats
	return _keys(stats, ["lines", "sourceUtf16", "hints", "candidates"]) and _integer(stats.lines, pack.lines.size(), pack.lines.size()) and _integer(stats.sourceUtf16, units, units) and _integer(stats.hints, hints, hints) and _integer(stats.candidates, candidates, candidates)

# Only explicit bundled res:// JSON assets. No URLs, OS paths or save files.
static func load_pack(path: String) -> Dictionary:
	if not path.begins_with("res://") or not path.ends_with(".json") or path.length() > 256 or path.contains("\\") or path.substr(6).contains(":"):
		return {}
	for part in path.substr(6).split("/"):
		if part.is_empty() or part == "." or part == ".." or part.length() > 100:
			return {}
		for i in range(part.length()):
			var c: int = part.unicode_at(i)
			if not ((c >= 65 and c <= 90) or (c >= 97 and c <= 122) or (c >= 48 and c <= 57) or c in [45, 46, 95]):
				return {}
	var file := FileAccess.open(path, FileAccess.READ)
	if file == null:
		return {}
	var size := file.get_length()
	if size <= 0 or size > MAX_BYTES:
		return {}
	var raw := file.get_buffer(size)
	if raw.size() != size:
		return {}
	var decoded := raw.get_string_from_utf8()
	if decoded.to_utf8_buffer() != raw or not WireJSON.new(decoded).valid():
		return {}
	var parser := JSON.new()
	if parser.parse(decoded) != OK or not validate_pack(parser.data):
		return {}
	return parser.data

# Opt-in snapshot for repeated gameplay lookups. The full pack is validated
# once before indexing; no global cache or shared mutable source dictionary.
# GDScript fields are not a security boundary: do not modify internals.
class PackIndex:
	extends RefCounted
	var _by_id: Dictionary = {}
	func size() -> int:
		return _by_id.size()

static func _freeze(value: Variant) -> void:
	if value is Dictionary:
		for key in value:
			_freeze(value[key])
		value.make_read_only()
	elif value is Array:
		for item in value:
			_freeze(item)
		value.make_read_only()

static func _make_index(pack: Dictionary) -> PackIndex:
	var index := PackIndex.new()
	for line in pack.lines:
		var snapshot: Dictionary = line.duplicate(true)
		_freeze(snapshot)
		index._by_id[line.id] = snapshot
	index._by_id.make_read_only()
	return index

# Explicit trust boundary for in-memory objects. Return null on invalid pack.
static func index_pack(pack: Variant) -> PackIndex:
	if not validate_pack(pack):
		return null
	return _make_index(pack)

# A loaded path is fully validated by the existing loader, once.
static func open_pack(path: String) -> PackIndex:
	var pack := load_pack(path)
	if pack.is_empty():
		return null
	return _make_index(pack)

# Returned line is detached from the caller's pack; validate on access.
# Explicit UI actions only, not per-frame.
static func get_line(pack: Variant, line_id: String) -> Dictionary:
	if not _ascii_id(line_id):
		return {}
	if pack is PackIndex:
		var snapshot = pack._by_id.get(line_id)
		# Defend accidental replacement of the internal field, not hostile
		# same-process code. Only selected line is revalidated.
		if not snapshot is Dictionary or _line(snapshot).is_empty() or snapshot.id != line_id:
			return {}
		return snapshot.duplicate(true)
	if not validate_pack(pack):
		return {}
	for line in pack.lines:
		if line.id == line_id:
			return line.duplicate(true)
	return {}

# Same minimal envelope as JS contextRequest. Trusted build-time associations
# are used after explicit selection; no claim that the game resolved a sense.
static func context_request(pack: Variant, line_id: String, selections: Array) -> Dictionary:
	if selections.size() > 12:
		return {}
	var line := get_line(pack, line_id)
	if line.is_empty():
		return {}
	var used: Array[Vector2i] = []
	var concepts: Array[String] = []
	for s in selections:
		if not _keys(s, ["matchIndex", "candidateIndex"]) or not _integer(s.matchIndex, 0, line.hints.size() - 1):
			return {}
		var h = line.hints[int(s.matchIndex)]
		if not _integer(s.candidateIndex, 0, h.candidates.size() - 1):
			return {}
		var c = h.candidates[int(s.candidateIndex)]
		if c.conceptIds.is_empty():
			return {}
		var span := Vector2i(int(h.span.codePointStart), int(h.span.codePointEnd))
		for prev in used:
			if prev.x < span.y and span.x < prev.y:
				return {}
		used.append(span)
		for concept in c.conceptIds:
			if not concept in concepts:
				concepts.append(concept)
	concepts.sort()
	return {"schemaVersion": "1.0.0", "mappingVersion": "1.0.0",
		"selectionCount": used.size(), "conceptIds": concepts,
		"limitations": ["Explicit candidate associations only, not a diagnosis of a difficulty.",
			"No text, candidate identity, spans, learner history or practice credit is included."]}

# Explicit offline handoff (v1): metadata describes a request, never proof
# of learning, user identity or authorization. The host generates its UUID.
static func _uuid_v4(value: Variant) -> bool:
	if not value is String or value.length() != 36:
		return false
	for i in range(36):
		var c: int = value.unicode_at(i)
		if i in [8, 13, 18, 23]:
			if c != 45:
				return false
		elif not ((c >= 48 and c <= 57) or (c >= 97 and c <= 102)):
			return false
	return value[14] == "4" and value[19] in ["8","9","a","b"]

static func context_handoff(pack: Variant, line_id: String, selections: Array, metadata: Variant) -> Dictionary:
	if not _keys(metadata, ["requestId", "createdAt", "source"]):
		return {}
	if not _uuid_v4(metadata.requestId) or not _integer(metadata.createdAt, 0, 9007199254740991) or metadata.source != "game":
		return {}
	var context := context_request(pack,line_id,selections)
	if context.is_empty():
		return {}
	return {"schemaVersion":"1.0.0","kind":"practice-context","requestId":metadata.requestId,
		"createdAt":int(metadata.createdAt),"source":"game","curriculum":"kanaforge-genki-aligned-g1",
		"curriculumVersion":"1.0.0","context":context}
