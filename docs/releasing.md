# Preparing a release

Use one candidate commit for the Firefox source, console bundle and website. Keep the signed download unavailable while a build is awaiting Mozilla approval. Changing files inside a signed XPI invalidates the signature.

## Check the source

Use Python 3.9 or newer and Node.js 20 or newer. Work from the repository root. A clean checkout should reproduce the console file without a diff.

```sh
python build/build_console.py
git diff --exit-code -- gpt2claude-console.js
node tests/export.test.cjs
python build/release.py --check
```

The offline suite covers pagination, failed and partial records, account and revision changes, download confirmation, storage errors, diagnostics, cancellation and rate limits. Both engines run against invented response data. No ChatGPT session is needed.

## Check the interface

The optional browser suite needs Playwright and a Chromium browser. Install Playwright as a development dependency in a disposable checkout or use an existing installation. Set `BROWSER_PATH` if the executable is outside Playwright’s browser directory.

```sh
node tests/browser.cjs
```

The suite uses an isolated, offline profile and fulfills its test routes locally. Use `--screenshots` to refresh the README images, `console.png` and sharing artwork. Run the Firefox extension through [Mozilla’s development tools](https://extensionworkshop.com/documentation/develop/web-ext-command-reference/) in a separate test profile. A temporary install and offline fixtures cannot prove compatibility with a live account.

Before publication, check the signed add-on on Firefox. On a controlled test account, compare known chat counts, saved and updated memory dates, alternate replies and project chats against the source. Confirm cancelling a download leaves the selection eligible, then confirm a saved file and verify only unchanged chats are skipped. Never commit these files or a real diagnostic log.

## Build and verify

```sh
python build/release.py --out dist/candidate
```

The output directory must be new or empty. The unsigned extension ZIP contains only the 13 listed extension files, with `manifest.json` at the root. The separate site preview preserves the `site/` layout. SHA-256 checksums accompany both files. This command does not sign, publish or change the live website.

After [Mozilla signing](https://extensionworkshop.com/documentation/publish/self-distribution/), compare the returned XPI with the candidate checkout. The comparison ignores signature files and accepts JSON formatting changes in the manifest. Firefox must still verify the signature.

```sh
python build/release.py --check --xpi /path/to/signed.xpi
```

After verifying the Firefox installation, pass the SHA-256 of that exact signed XPI to create the public artifacts. The package includes the unmodified XPI at the site’s versioned path. The digest pins the reviewed file and does not independently check Mozilla’s signature.

```sh
python build/release.py --xpi /path/to/signed.xpi --signed-sha256 VERIFIED_SHA256 --out dist/release
```

## Publish in order

1. Check the signed file’s identity, version and update path. Stage the XPI at the versioned path listed in the homepage’s `data-mirror`. Verify HTTPS, its hash and the `application/x-xpinstall` response type.
2. Check the download button on both hosts. GitHub Pages uses the signed release asset and the main website uses the same file under `/downloads/`. Update the release status in the README and changelog. Keep extension files unchanged. Recheck the signed package and rebuild the web files from the final tree.
3. Test `/viewer`, the standalone `viewer.html`, `/persona`, console copy, screenshots, the 404 page and mobile navigation. Keep existing icons and the separately hosted persona editor. The new viewer supplies its own metadata and navigation. Remove any duplicate injection for this route only. Preserve a rollback copy of the old site and server configuration.
4. GitHub Pages publishes the root of `main`. Merge only once both public destinations can serve the same version. Verify the final tree and tag it. Publish the signed XPI, source link, changelog and checksums with the GitHub release. Verify the public links after caches refresh.
