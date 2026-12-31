"""Package a verified, self-contained static tree with no machine-specific metadata."""
import hashlib
import json
from pathlib import Path
import re
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

dist = Path("dist")
expected = {str(f.relative_to("public")) for f in Path("public").rglob("*")
            if f.is_file() and f.name != ".DS_Store"}
expected.update({"studio.wasm", "blood-dom.js", "BLOOD-WEB-LICENSE.txt"})
actual = {str(f.relative_to(dist)) for f in dist.rglob("*")
          if f.is_file() and f.name != ".DS_Store"}
if actual != expected:
    raise SystemExit(f"Unexpected or missing static files: {actual ^ expected}")
if (dist / "studio.wasm").read_bytes()[:8] != b"\0asm\x01\0\0\0":
    raise SystemExit("Build the release Wasm before packaging")
sw = (dist / "sw.js").read_text()
shell = json.loads(re.search(r"^const shell=(.+)$", sw, re.M)[1])
if shell.keys() != {p for p in expected if p != "sw.js" and not p.endswith(".txt")}:
    raise SystemExit("Incorrect offline file list")
for name, digest in shell.items():
    if hashlib.sha256((dist / name).read_bytes()).hexdigest() != digest:
        raise SystemExit("Out of date offline digest for " + name)
    if name in ("studio.wasm", "blood-dom.js"):
        continue
    if (Path("public") / name).read_bytes() != (dist / name).read_bytes():
        raise SystemExit("Out of date static file " + name)

out = Path("release")
out.mkdir(exist_ok=True)
artifact = out / "changes-static.zip"
with ZipFile(artifact, "w") as z:
    for name in sorted(expected):
        meta = ZipInfo(name)
        meta.create_system = 3
        meta.external_attr = 0o100644 << 16
        z.writestr(meta, (dist / name).read_bytes(), ZIP_DEFLATED, compresslevel=9)
with ZipFile(artifact) as z:
    assert z.testzip() is None and set(z.namelist()) == expected
    for name in sorted(expected):
        assert z.read(name) == (dist / name).read_bytes()
digest = hashlib.sha256(artifact.read_bytes()).hexdigest()
(artifact.parent / "SHA256SUMS").write_text(f"{digest}  {artifact.name}\n")
print(f"{artifact} contains {len(expected)} files matching dist, {artifact.stat().st_size} bytes")
print(digest)
