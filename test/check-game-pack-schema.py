"""Development-only actual generated output schema smoke."""
import json
from pathlib import Path
import subprocess
from jsonschema import Draft202012Validator

ROOT = Path(__file__).resolve().parents[1]
def validator(name):
    schema = json.loads((ROOT / "schemas" / name).read_text())
    Draft202012Validator.check_schema(schema)
    return Draft202012Validator(schema)
source = json.loads((ROOT / "examples/game-dialogue.json").read_text())
validator("game-pack-source-v1.schema.json").validate(source)
pack = json.loads(subprocess.check_output(
    ["node", "scripts/build-game-pack.cjs", "--file", "examples/game-dialogue.json"], cwd=ROOT))
v = validator("game-pack-v1.schema.json")
v.validate(pack)
assert not v.is_valid({**pack, "history": []})
print("Original source and generated game pack: schema valid")
