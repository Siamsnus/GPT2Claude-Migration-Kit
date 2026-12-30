"""Check a candidate or assemble deterministic review archives. Never signs or uploads."""
import argparse
import hashlib
import json
from pathlib import Path
import re
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
EXT = ROOT / "extension"
PAYLOAD = (
    "background.js", "manifest.json", "content/engine.js", "content/panel.js",
    "content/panel.css", "help/help.html", "icons/icon-16.png", "icons/icon-32.png",
    "icons/icon-48.png", "icons/icon-128.png", "popup/popup.html", "popup/popup.css",
    "popup/popup.js",
)
SITE = ("index.html", "viewer.html", "404.html", "og-image.png",
        "docs/img/viewer.png", "gpt2claude-console.js")
VERSION = json.loads((EXT / "manifest.json").read_bytes())["version"]
STEM = "gpt2claude-migration-kit-" + VERSION


def require(condition, message):
    if not condition:
        raise SystemExit(message)


def text(name):
    return (ROOT / name).read_text(encoding="utf-8")


def check_sources():
    require(re.fullmatch(r"\d+\.\d+\.\d+", VERSION), "Expected a numeric release version")
    actual = {p.relative_to(EXT).as_posix() for p in EXT.rglob("*") if p.is_file()}
    require(actual == set(PAYLOAD), f"Review changes to extension files: {actual ^ set(PAYLOAD)}")
    for name in (*SITE, *("extension/" + p for p in PAYLOAD)):
        file = ROOT / name
        require(file.is_file() and not file.is_symlink(), f"Missing or linked asset: {name}")
    for name in ("extension/background.js", "extension/content/engine.js", "extension/content/panel.js",
                 "extension/popup/popup.html", "extension/help/help.html", "viewer.html", "gpt2claude-console.js"):
        require("v" + VERSION in text(name), f"Version mismatch in {name}")
    require(("badge/version-" + VERSION + "-") in text("README.md"), "Update the README badge")
    require(text("CHANGELOG.md").startswith("# v" + VERSION + " "), "Update the changelog")
    page = text("index.html")
    graph = json.loads(page.split('<script type="application/ld+json">')[1].split("</script>")[0])
    require(graph["@graph"][0]["softwareVersion"] == VERSION, "Check structured metadata")
    require("Migration Kit v" + VERSION + " " in page, "Check homepage version")
    require("/downloads/" + STEM + ".xpi" in page, "Check planned XPI location")
    require(page.count("gpt2claude-console.js?v=" + VERSION) == 2, "Check console source and copy URLs")
    require("og-image.png?v=" + VERSION in page and "docs/img/viewer.png?v=" + VERSION in page,
            "Check the image versions")
    anchors = set(re.findall(r'id="([^"]+)"', page))
    panel = text("extension/content/panel.js")
    for name in re.findall(r'https://gpt2claude\.com/#([\w-]+)', panel):
        require(name in anchors, f"Broken homepage anchor: {name}")
    js = text("gpt2claude-console.js")
    require(panel in js and text("extension/content/engine.js") in js, "Rebuild console from current sources")
    print("Source and site checks passed for", VERSION)


def compare_xpi(path):
    # Mozilla can reformat manifest JSON. Only signature entries are outside the code comparison.
    with ZipFile(path) as z:
        names = [f.filename for f in z.infolist() if not f.is_dir()]
        require(len(names) == len(set(names)), "Repeated XPI entries")
        require(set(n for n in names if not n.startswith("META-INF/")) == set(PAYLOAD), "Unexpected XPI files")
        for name in PAYLOAD:
            expected = (EXT / name).read_bytes()
            require(z.getinfo(name).file_size <= len(expected) + 8192, f"Unexpected file size for {name}")
            found = z.read(name)
            if name == "manifest.json":
                expected, found = json.loads(expected), json.loads(found)
            require(expected == found, "XPI differs from source in " + name)
    print("Payload matches. Verify signing and installation separately in Firefox.")


def archive(out, items):
    with ZipFile(out, "x") as z:
        for name, source in sorted(items):
            entry = ZipInfo(name, date_time=(1980, 1, 1, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            entry.compress_type = ZIP_DEFLATED
            z.writestr(entry, source.read_bytes())
    return hashlib.sha256(out.read_bytes()).hexdigest() + "  " + out.name


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Check without packaging")
    parser.add_argument("--xpi", type=Path, help="Compare an existing package to source")
    parser.add_argument("--out", type=Path, help="New or empty output directory for review ZIPs")
    args = parser.parse_args()
    check_sources()
    if args.xpi:
        compare_xpi(args.xpi)
    if args.check or not args.out:
        return
    out = args.out.resolve()
    require(not out.is_relative_to(EXT), "Choose an output folder outside extension/")
    out.mkdir(parents=True, exist_ok=True)
    require(not any(out.iterdir()), "Choose an empty output directory")
    unsigned = out / (STEM + "-unsigned.zip")
    site = out / (STEM + "-site-preview.zip")
    hashes = [archive(unsigned, [(name, EXT / name) for name in PAYLOAD]),
              archive(site, [("site/" + name, ROOT / name) for name in SITE])]
    compare_xpi(unsigned)
    with ZipFile(site) as z:
        for name in SITE:
            require(z.read("site/" + name) == (ROOT / name).read_bytes(), "Site differs: " + name)
    (out / "SHA256SUMS.txt").write_bytes(("\n".join(hashes) + "\n").encode("ascii"))
    print("\n".join(hashes))


if __name__ == "__main__":
    main()
