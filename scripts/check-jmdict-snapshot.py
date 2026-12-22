#!/usr/bin/env python3
"""Verify a pinned, separately licensed local archive and run an ephemeral smoke.
No download, archive path extraction, persisted dictionary data or executable payload.
"""
import hashlib
import json
import pathlib
import subprocess
import sys
import tempfile
import zipfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
PIN = json.loads((ROOT / "test/jmdict-snapshot.json").read_text())
MAX_JSON = 96 * 1024 * 1024


def verified_extract(archive, target, pin=PIN):
    if not archive.is_file() or archive.stat().st_size != pin["archiveBytes"]:
        raise ValueError("archive size mismatch")
    with archive.open("rb") as source:
        digest = hashlib.file_digest(source, "sha256").hexdigest()
    if digest != pin["archiveSha256"]:
        raise ValueError("archive SHA-256 mismatch")
    with zipfile.ZipFile(archive) as source:
        files = [entry for entry in source.infolist() if not entry.is_dir()]
        # No extractall; neither a malicious archive name nor symlink is used
        # as a destination. Only one bounded JSON member is accepted.
        if len(files) != 1 or not files[0].filename.endswith(".json"):
            raise ValueError("expected exactly one JSON member")
        member = files[0]
        if not 0 < member.file_size <= MAX_JSON:
            raise ValueError("JSON member exceeded bound")
        total = 0
        h = hashlib.sha256()
        with source.open(member) as stream, target.open("xb") as out:
            while chunk := stream.read(65536):
                total += len(chunk)
                if total > MAX_JSON or total > member.file_size:
                    raise ValueError("JSON exceeded bound")
                h.update(chunk)
                out.write(chunk)
        if total != member.file_size:
            raise ValueError("JSON length mismatch")
        return h.hexdigest()


def main():
    if len(sys.argv) != 2:
        raise SystemExit("usage: python3 scripts/check-jmdict-snapshot.py PINNED_ARCHIVE.zip")
    with tempfile.TemporaryDirectory(prefix="kb-jmdict-") as directory:
        target = pathlib.Path(directory) / "snapshot.json"
        digest = verified_extract(pathlib.Path(sys.argv[1]), target)
        print(json.dumps({"archiveSha256": PIN["archiveSha256"], "archiveVerified": True}), flush=True)
        subprocess.run(["node", str(ROOT / "scripts/check-jmdict-snapshot.cjs"),
                        str(target), digest, PIN["version"]], check=True, cwd=ROOT)


if __name__ == "__main__":
    main()
