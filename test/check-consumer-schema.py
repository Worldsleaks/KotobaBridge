"""Validate the emitted consumer manifest and reject malformed shape."""
import json,subprocess
from pathlib import Path
from jsonschema import Draft202012Validator
root=Path(__file__).resolve().parents[1]
s=json.loads((root/'schemas/consumer-manifest-v1.schema.json').read_text())
Draft202012Validator.check_schema(s)
v=Draft202012Validator(s)
m=json.loads(subprocess.check_output(['node','cli.cjs','--consumer-manifest'],cwd=root))
v.validate(m)
for extra in ({'schemaVersion':'2.0.0'},{'engineVersion':'0.12.0\n'},{'history':[]},{'kind':'practice-context'},
              {'mapping':{**m['mapping'],'conceptIds':['g1.l01.identity']*2}},
              {'mapping':{**m['mapping'],'conceptIds':['bad\n']}},
              {'contracts':{**m['contracts'],'reader':'1.0.0\n'}},{'limits':{'handoffBytes':0}}):
    assert not v.is_valid({**m,**extra}),extra
# A syntactically valid but incompatible version is represented, not silently
# claimed supported; KanaForge performs actual compatibility checks.
v.validate({**m,'engineVersion':'0.13.0','curriculumVersion':'2.0.0'})
print('consumer manifest: actual payload plus eight malformed variants checked')
