"""Check source consistency and assemble unsigned candidates or a verified release."""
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
BROWSERS = ("firefox", "chrome", "edge", "brave", "safari")
GUIDE_SHOTS = ("firefox", "panel", "export", "files", "review", "check")
SITE = ("index.html", "viewer.html", "404.html", "og-image.png",
        "docs/img/viewer.png", "gpt2claude-console.js",
        *(f"docs/img/viewer-{width}.webp" for width in (448, 576, 672, 1120)),
        *(f"docs/img/browsers/{name}.webp" for name in BROWSERS),
        *(f"docs/img/start/{name}.png" for name in GUIDE_SHOTS),
        *(f"docs/img/browsers/{name}.png" for name in BROWSERS))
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
    if 'id="firefox-download"' in page:
        asset = f"https://github.com/Siamsnus/GPT2Claude-Migration-Kit/releases/download/v{VERSION}/{STEM}.xpi"
        button = re.search(r'<a\b[^>]*\bid="firefox-download"[^>]*>', page)
        require(button and f'href="{asset}"' in button.group(), "Link Firefox to the GitHub release")
        require(graph["@graph"][0].get("downloadUrl") == asset and asset in text("README.md"),
                "Check Firefox download metadata and README")
    require(f'id="script-source" href="gpt2claude-console.js?v={VERSION}"' in page,
            "Check the shared console source and copy URL")
    for name in BROWSERS:
        require(f'id="install-{name}"' in page and f'id="steps-{name}"' in page and
                f'src="docs/img/browsers/{name}.png"' in page, f"Check the {name} guide")
    require("og-image.png?v=" + VERSION in page and "docs/img/viewer.png?v=" + VERSION in page,
            "Check the image versions")
    for asset in SITE:
        if asset.endswith(".webp"):
            require(asset in page and (ROOT / asset).is_file(), f"Missing responsive image: {asset}")
    anchors = set(re.findall(r'id="([^"]+)"', page))
    for target in re.findall(r'href="#([\w-]+)"', page):
        require(target in anchors, f"Missing homepage target: {target}")
    for name in GUIDE_SHOTS:
        require(f'src="docs/img/start/{name}.png"' in page, f"Missing walkthrough image: {name}")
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
    parser.add_argument("--out", type=Path, help="New or empty output directory")
    parser.add_argument("--signed-sha256", help="Package the exact XPI already verified in Firefox")
    args = parser.parse_args()
    check_sources()
    if args.xpi:
        compare_xpi(args.xpi)
    if args.signed_sha256:
        require(args.xpi, "Provide the verified --xpi as well")
        require(hashlib.sha256(args.xpi.read_bytes()).hexdigest() == args.signed_sha256.lower(),
                "Signed file digest mismatch")
        with ZipFile(args.xpi) as z:
            require({"META-INF/mozilla.rsa", "META-INF/cose.sig"}.issubset(z.namelist()),
                    "Missing signing metadata")
        require('id="firefox-download"' in text("index.html"), "Enable the signed download first")
    if args.check or not args.out:
        return
    out = args.out.resolve()
    require(not out.is_relative_to(EXT), "Choose an output folder outside extension/")
    out.mkdir(parents=True, exist_ok=True)
    require(not any(out.iterdir()), "Choose an empty output directory")
    items = [("site/" + name, ROOT / name) for name in SITE]
    hashes = []
    if args.signed_sha256:
        for dest, src in ((STEM + ".xpi", args.xpi), ("gpt2claude-console.js", ROOT / "gpt2claude-console.js"),
                          ("viewer.html", ROOT / "viewer.html")):
            data = src.read_bytes()
            digest = hashlib.sha256(data).hexdigest()
            if dest.endswith(".xpi"):
                require(digest == args.signed_sha256.lower(), "XPI changed during packaging")
            (out / dest).write_bytes(data)
            hashes.append(digest + "  " + dest)
        site = out / (STEM + "-site.zip")
    else:
        unsigned = out / (STEM + "-unsigned.zip")
        hashes.append(archive(unsigned, [(name, EXT / name) for name in PAYLOAD]))
        compare_xpi(unsigned)
        site = out / (STEM + "-site-preview.zip")
    hashes.append(archive(site, items))
    with ZipFile(site) as z:
        for name, path in items:
            require(z.read(name) == path.read_bytes(), "Site differs: " + name)
    (out / "SHA256SUMS.txt").write_bytes(("\n".join(hashes) + "\n").encode("ascii"))
    print("\n".join(hashes))


if __name__ == "__main__":
    main()
