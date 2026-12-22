# Optional selected dictionary packs

The MIT engine does not bundle third-party dictionaries. If you have obtained
a licensed **uncompressed JMdict-simplified JSON** snapshot, explicitly select
up to 500 entry IDs in a JSON array of decimal ID strings; no automatic
download, full import, XML parser, archive extraction or sense guess is used.

```bash
# Replace these paths, hash, and declared snapshot version with real values.
node scripts/import-jmdict.cjs \
  --input snapshot.jmdict.json --ids selection.json \
  --sha256 EXPECTED_LOWERCASE_SHA256 --version SNAPSHOT_VERSION \
  --language spa --out selected.dictionary.json
node cli.cjs --rich --dictionary selected.dictionary.json --text "確認したい文章"
```

The importer hashes exact file bytes before parsing, checks the independently
obtained expected hash, uses strict UTF-8 and writes only a new output file.
Input must be a regular file <=96 MiB (larger snapshots must be reduced to an
authorized, explicitly attributed JSON extract first, with its own hash).
Selections are capped and the output reports IDs not imported, unsupported
form/reading pairs and senses without a selected language. Only Spanish
(`spa`) and English (`eng`) glosses are supported; `both` preserves both,
never converts English glosses to Spanish. All-empty selection fails rather
than creating a misleading dictionary. Original writing/reading and sense
restrictions are applied together. Kana-only forms with explicitly
kanji-restricted senses are not broadened. Original pos/usage tags are retained,
but other source fields (relations, gloss qualifiers, dialect explanations,
examples, and so on) are not imported. Unsupported spelling/reading forms
are excluded and counted. Blank upstream glosses are omitted and counted;
blank runtime glosses are rejected. Source entry and sense index are snapshot-specific;
do not persist them as immutable course anchors.

```js
import { createAnalyzer } from '@worldsleaks/kotobabridge';
// Load the separately attributed selected pack using your own local file API.
const reader = createAnalyzer({ dictionaryPack: pack });
const result = reader.analyzeRich('確認したい文章');
```

The runtime validates schema version, fixed attribution/URLs/license, source
hash syntax, ID membership shape, restrictions already represented in data,
sense consistency, NFKC form/reading collisions, bounded unique tags and glosses.
Pack size is limited to 10,000 rows, 8 million compact serialized row UTF-16
units, and 32 MiB for CLI file reading. A pack with over 64 candidates for an
individual normalized surface fails compilation. Imported entries are exact
forms only; no automatic inference of conjugation class from external tags.
This validation is not digital signature verification or cryptographic proof
that a pack came from EDRDG. Retain the source and redo the conversion to audit it.

The run-time pack and result source metadata include license and attribution.
If distributing a derived dictionary pack or incorporating it into an app,
retain required upstream copyright, documentation and CC BY-SA 4.0 notices,
and check the [EDRDG license statement](https://www.edrdg.org/edrdg/newlic.html).
See [methodology and licensing](LINGUISTIC-SOURCES.md).

## Reproduce the pinned Spanish real-data smoke (development checkout)

The separately licensed archive and SHA-256 are pinned in
[`test/jmdict-snapshot.json`](../test/jmdict-snapshot.json). Obtain the
specified archive from its release URL. From a repository checkout run:

```bash
python3 scripts/check-jmdict-snapshot.py /path/to/jmdict-spa-pinned.json.zip
```

The Python verifier checks the archive's published size and SHA-256 before
opening its single bounded JSON member into a temporary directory. Node
checks the extracted bytes, selects a small set of beginner words, invokes
the actual import CLI, compares permitted source spelling/reading/sense
tuples and checks exact-form candidates. Only counts, hashes and license
metadata are reported; the extract and pack are deleted. The separate CI
job obtains the exact pinned archive; normal runtime and npm tests stay
offline. Pin refresh must be deliberate. The digest does not replace
publisher authenticity review or a human linguistic review.
