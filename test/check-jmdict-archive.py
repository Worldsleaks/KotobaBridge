"""Offline adversarial tests of the QA-only archive verifier (fictional data)."""
import hashlib
import pathlib
import runpy
import tempfile
import unittest
import zipfile

VERIFY = runpy.run_path(str(pathlib.Path(__file__).resolve().parents[1] / "scripts/check-jmdict-snapshot.py"))["verified_extract"]


class ArchiveChecks(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = pathlib.Path(self.temp.name)
        self.archive = self.root / "sample.zip"
        self.output = self.root / "output.json"

    def tearDown(self):
        self.temp.cleanup()

    def create(self, files):
        with zipfile.ZipFile(self.archive, "w") as archive:
            for name, content in files:
                archive.writestr(name, content)
        payload = self.archive.read_bytes()
        return {"archiveBytes": len(payload), "archiveSha256": hashlib.sha256(payload).hexdigest()}

    def test_extract_exact_bytes_to_fixed_path(self):
        blob = b'{"words":[]}'
        pin = self.create([("../../escape.json", blob)])
        self.assertEqual(VERIFY(self.archive, self.output, pin), hashlib.sha256(blob).hexdigest())
        self.assertEqual(self.output.read_bytes(), blob)
        self.assertEqual(sorted(p.name for p in self.root.iterdir()), ["output.json", "sample.zip"])

    def test_reject_wrong_digest_or_size(self):
        pin = self.create([("dict.json", b"{}")])
        for bad in [dict(pin, archiveSha256="0"*64), dict(pin, archiveBytes=1)]:
            with self.assertRaises(ValueError):
                VERIFY(self.archive, self.output, bad)
        self.assertFalse(self.output.exists())

    def test_reject_extra_or_invalid_member(self):
        for files in [[("dict.json", b"{}"), ("extra.json", b"{}")], [("program.sh", b"{}")], [("dict.json", b"")]]:
            with self.assertRaises(ValueError):
                VERIFY(self.archive, self.output, self.create(files))
            self.assertFalse(self.output.exists())


if __name__ == "__main__":
    unittest.main()
