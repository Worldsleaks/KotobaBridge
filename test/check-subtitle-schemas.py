"""Development-only JSON Schema validation; no network or private input."""
import copy
import json
from pathlib import Path
import subprocess
from jsonschema import Draft202012Validator
from referencing import Registry, Resource

ROOT = Path(__file__).resolve().parents[1]
schemas = {p.name: json.loads(p.read_text()) for p in (ROOT / 'schemas').glob('*.json')}
registry = Registry().with_resources((n, Resource.from_contents(s)) for n, s in schemas.items())

def validator(name):
    schema = schemas[name]
    Draft202012Validator.check_schema(schema)
    return Draft202012Validator(schema, registry=registry)

for compatibility in ('strict', 'common'):
    for fmt in ('srt', 'vtt'):
        for cue in (False, True):
            args = ['node', 'cli.cjs', '--subtitles', fmt, '--file', f'examples/subtitles{"-common" if compatibility == "common" else ""}.{fmt}', '--subtitle-compat', compatibility]
            if cue:
                args += ['--cue', '0', '--furigana', 'unambiguous']
            result = json.loads(subprocess.check_output(args, cwd=ROOT))
            v = validator('subtitle-cue-analysis-v1.schema.json' if cue else 'subtitle-track-v1.schema.json')
            v.validate(result)
            if cue:
                legacy = copy.deepcopy(result)
                source = legacy['analysis']['course']['analysis']['sources'][0]
                for version in ('authored-2', 'authored-3', 'authored-4'):
                    source.update(id='authored:'+version, version=version)
                    v.validate(legacy)
                source['id'] = 'authored:authored-3'
                assert not v.is_valid(legacy), 'mismatched authored source identity'
            print(f'{compatibility} {fmt} {"cue" if cue else "track"}: valid')
